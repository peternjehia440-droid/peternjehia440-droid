import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client safely
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiConfigured: !!process.env.GEMINI_API_KEY });
});

// API endpoint for Lesson Plan Generation
app.post("/api/generate-plan", async (req, res) => {
  try {
    const { subject, form, duration, topic } = req.body;
    if (!subject || !form || !topic) {
      return res.status(400).json({ error: "Subject, form, and topic are required." });
    }

    const ai = getAiClient();
    const systemInstruction = `You are an experienced Kenyan secondary school teacher writing lesson plans aligned to the Competency-Based Curriculum (CBC/CBE). Write clear, classroom-ready lesson plans a teacher could use directly. Use plain text with simple headings (no markdown symbols like # or **). Keep it concrete: real materials available in a typical Kenyan public school, specific timings, and specific CBC competencies.`;

    const userPrompt = `Create a ${duration || '40 minutes'} lesson plan for ${subject}, ${form}, on the topic: "${topic}".

Include these sections:
1. Learning outcomes (CBC competency-based, 2-3 outcomes)
2. Key inquiry question
3. Materials/resources needed (locally available)
4. Introduction (with timing)
5. Lesson development (step by step, with timing, including at least one hands-on or inquiry-based activity)
6. Conclusion/summary (with timing)
7. Assessment (formative, tied to outcomes)
8. Extension/homework`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text || "" });
  } catch (error: any) {
    console.error("Error generating lesson plan:", error);
    res.status(500).json({ error: error.message || "Failed to generate lesson plan" });
  }
});

// API endpoint for Resource Generation
app.post("/api/generate-resource", async (req, res) => {
  try {
    const { type, instruction, subject, form, topic, lessonPlanText } = req.body;
    if (!type || !instruction || !subject || !topic) {
      return res.status(400).json({ error: "Resource type, instruction, subject, and topic are required." });
    }

    const ai = getAiClient();
    const systemInstruction = `You are an experienced Kenyan secondary school teacher creating classroom resources aligned to the Competency-Based Curriculum (CBC/CBE). Write clear, classroom-ready material a teacher could use directly. Use plain text with simple headings (no markdown symbols like # or **).`;

    let userPrompt = `Subject: ${subject}\nForm/grade: ${form}\nTopic: ${topic}\nResource Type: ${type}\n\nTask: ${instruction}`;
    if (lessonPlanText) {
      userPrompt += `\n\nFor context, here is the lesson plan already prepared for this topic:\n${lessonPlanText}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text || "" });
  } catch (error: any) {
    console.error("Error generating resource:", error);
    res.status(500).json({ error: error.message || "Failed to generate resource" });
  }
});

// API endpoint for AI Teaching Assistant Chat
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, context } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const ai = getAiClient();
    let contextStr = "";
    if (context && context.topic) {
      contextStr = ` The teacher is currently working on: ${context.subject}, ${context.form}, topic "${context.topic}".`;
    }

    const systemInstruction = `You are an experienced Kenyan secondary school teaching assistant, helping a fellow teacher plan lessons and understand content aligned to the CBC/CBE curriculum.${contextStr} Give practical, classroom-ready answers in simple, clear English. Use plain text, no markdown symbols like # or **.`;

    const chatMessages: Array<{ role: string; parts: Array<{ text: string }> }> = [];
    if (Array.isArray(history)) {
      history.forEach((h: { role: string; content: string }) => {
        chatMessages.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.content }],
        });
      });
    }

    // Append latest prompt
    chatMessages.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: chatMessages,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ reply: response.text || "" });
  } catch (error: any) {
    console.error("Error in AI assistant chat:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI assistant reply" });
  }
});

// API endpoint for Google Slides Export
app.post("/api/export-slides", async (req, res) => {
  try {
    const { accessToken, title, slides } = req.body;
    if (!accessToken) {
      return res.status(401).json({ error: "Missing Google OAuth Access Token. Please sign in with Google." });
    }
    if (!slides || !Array.isArray(slides) || slides.length === 0) {
      return res.status(400).json({ error: "Slides array is required." });
    }

    const presentationTitle = title || "Kenya CBC Secondary Teaching Workspace - Pitch Deck";

    // 1. Create a new Google Presentation via REST API
    const createRes = await fetch("https://slides.googleapis.com/v1/presentations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title: presentationTitle }),
    });

    if (!createRes.ok) {
      const errData = await createRes.json().catch(() => ({}));
      console.error("Google Slides API create error:", errData);
      return res.status(createRes.status).json({
        error: errData.error?.message || "Failed to create presentation in Google Slides.",
      });
    }

    const presentationData = await createRes.json();
    const presentationId = presentationData.presentationId;

    // 2. Build requests for adding custom styled slides with rich color theme
    const requests: any[] = [];
    const timestamp = Date.now();

    slides.forEach((slide: any, idx: number) => {
      const slideId = `slide_${idx}_${timestamp}`;
      const titleId = `title_${idx}_${timestamp}`;
      const subtitleId = `sub_${idx}_${timestamp}`;
      const bodyId = `body_${idx}_${timestamp}`;
      const topBannerId = `topbanner_${idx}_${timestamp}`;
      const accentBarId = `accent_${idx}_${timestamp}`;
      const cardId = `card_${idx}_${timestamp}`;
      const footerId = `footer_${idx}_${timestamp}`;

      const isCover = idx === 0;

      // Create slide with BLANK layout
      requests.push({
        createSlide: {
          objectId: slideId,
          insertionIndex: idx,
          slideLayoutReference: { predefinedLayout: "BLANK" },
        },
      });

      if (isCover) {
        // --- COVER SLIDE (Dark Premium Theme) ---
        // 1. Page Background: Dark Navy (#0B132B)
        requests.push({
          updatePageProperties: {
            objectId: slideId,
            pageProperties: {
              pageBackgroundFill: {
                solidFill: {
                  color: { rgbColor: { red: 0.04, green: 0.07, blue: 0.17 } },
                },
              },
            },
            fields: "pageBackgroundFill.solidFill.color",
          },
        });

        // 2. Vertical Accent Bar (Cyan)
        requests.push({
          createShape: {
            objectId: accentBarId,
            shapeType: "RECTANGLE",
            elementProperties: {
              pageObjectId: slideId,
              size: { width: { magnitude: 6, unit: "PT" }, height: { magnitude: 260, unit: "PT" } },
              transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 45, translateY: 60, unit: "PT" },
            },
          },
        });
        requests.push({
          updateShapeProperties: {
            objectId: accentBarId,
            shapeProperties: {
              shapeBackgroundFill: {
                solidFill: { color: { rgbColor: { red: 0.0, green: 0.77, blue: 0.93 } } },
              },
              outline: {
                outlineFill: { solidFill: { color: { rgbColor: { red: 0.0, green: 0.77, blue: 0.93 } } } },
                weight: { magnitude: 1, unit: "PT" },
              },
            },
            fields: "shapeBackgroundFill.solidFill.color,outline",
          },
        });

        // 3. Kicker / Subtitle Badge
        requests.push({
          createShape: {
            objectId: subtitleId,
            shapeType: "TEXT_BOX",
            elementProperties: {
              pageObjectId: slideId,
              size: { width: { magnitude: 580, unit: "PT" }, height: { magnitude: 25, unit: "PT" } },
              transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 65, translateY: 60, unit: "PT" },
            },
          },
        });
        requests.push({
          insertText: {
            objectId: subtitleId,
            insertionIndex: 0,
            text: (slide.category || "KENYA CBC SECONDARY WORKSPACE").toUpperCase(),
          },
        });
        requests.push({
          updateTextStyle: {
            objectId: subtitleId,
            textRange: { type: "ALL" },
            style: {
              fontSize: { magnitude: 11, unit: "PT" },
              bold: true,
              foregroundColor: { opaqueColor: { rgbColor: { red: 0.0, green: 0.77, blue: 0.93 } } },
              fontFamily: "Arial",
            },
            fields: "fontSize,bold,foregroundColor,fontFamily",
          },
        });

        // 4. Main Cover Title
        requests.push({
          createShape: {
            objectId: titleId,
            shapeType: "TEXT_BOX",
            elementProperties: {
              pageObjectId: slideId,
              size: { width: { magnitude: 580, unit: "PT" }, height: { magnitude: 110, unit: "PT" } },
              transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 65, translateY: 88, unit: "PT" },
            },
          },
        });
        requests.push({
          insertText: {
            objectId: titleId,
            insertionIndex: 0,
            text: slide.title || "Kenya CBC Teaching Workspace Presentation",
          },
        });
        requests.push({
          updateTextStyle: {
            objectId: titleId,
            textRange: { type: "ALL" },
            style: {
              fontSize: { magnitude: 26, unit: "PT" },
              bold: true,
              foregroundColor: { opaqueColor: { rgbColor: { red: 1.0, green: 1.0, blue: 1.0 } } },
              fontFamily: "Arial",
            },
            fields: "fontSize,bold,foregroundColor,fontFamily",
          },
        });

        // 5. Card Container for Subtitle Bullets
        if (slide.bullets && slide.bullets.length > 0) {
          const bulletText = slide.bullets.map((b: string) => `• ${b}`).join("\n\n");
          requests.push({
            createShape: {
              objectId: cardId,
              shapeType: "ROUND_RECTANGLE",
              elementProperties: {
                pageObjectId: slideId,
                size: { width: { magnitude: 580, unit: "PT" }, height: { magnitude: 135, unit: "PT" } },
                transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 65, translateY: 205, unit: "PT" },
              },
            },
          });
          requests.push({
            updateShapeProperties: {
              objectId: cardId,
              shapeProperties: {
                shapeBackgroundFill: {
                  solidFill: { color: { rgbColor: { red: 0.08, green: 0.13, blue: 0.26 } } },
                },
                outline: {
                  outlineFill: { solidFill: { color: { rgbColor: { red: 0.15, green: 0.3, blue: 0.48 } } } },
                  weight: { magnitude: 1, unit: "PT" },
                },
              },
              fields: "shapeBackgroundFill.solidFill.color,outline",
            },
          });

          // Text inside Card
          requests.push({
            createShape: {
              objectId: bodyId,
              shapeType: "TEXT_BOX",
              elementProperties: {
                pageObjectId: slideId,
                size: { width: { magnitude: 550, unit: "PT" }, height: { magnitude: 115, unit: "PT" } },
                transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 80, translateY: 215, unit: "PT" },
              },
            },
          });
          requests.push({
            insertText: {
              objectId: bodyId,
              insertionIndex: 0,
              text: bulletText,
            },
          });
          requests.push({
            updateTextStyle: {
              objectId: bodyId,
              textRange: { type: "ALL" },
              style: {
                fontSize: { magnitude: 12, unit: "PT" },
                foregroundColor: { opaqueColor: { rgbColor: { red: 0.88, green: 0.93, blue: 0.98 } } },
                fontFamily: "Arial",
              },
              fields: "fontSize,foregroundColor,fontFamily",
            },
          });
        }

        // Cover Footer
        requests.push({
          createShape: {
            objectId: footerId,
            shapeType: "TEXT_BOX",
            elementProperties: {
              pageObjectId: slideId,
              size: { width: { magnitude: 580, unit: "PT" }, height: { magnitude: 20, unit: "PT" } },
              transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 65, translateY: 360, unit: "PT" },
            },
          },
        });
        requests.push({
          insertText: {
            objectId: footerId,
            insertionIndex: 0,
            text: "Kenya CBC Secondary Workspace • Official AI Platform Overview Deck",
          },
        });
        requests.push({
          updateTextStyle: {
            objectId: footerId,
            textRange: { type: "ALL" },
            style: {
              fontSize: { magnitude: 10, unit: "PT" },
              foregroundColor: { opaqueColor: { rgbColor: { red: 0.45, green: 0.55, blue: 0.68 } } },
              fontFamily: "Arial",
            },
            fields: "fontSize,foregroundColor,fontFamily",
          },
        });

      } else {
        // --- CONTENT SLIDES (Clean Light Theme with Color Accents) ---
        // 1. Page Background: Soft Light Tint (#F4F7FB)
        requests.push({
          updatePageProperties: {
            objectId: slideId,
            pageProperties: {
              pageBackgroundFill: {
                solidFill: {
                  color: { rgbColor: { red: 0.95, green: 0.97, blue: 0.99 } },
                },
              },
            },
            fields: "pageBackgroundFill.solidFill.color",
          },
        });

        // 2. Top Banner Bar (Sky Blue)
        requests.push({
          createShape: {
            objectId: topBannerId,
            shapeType: "RECTANGLE",
            elementProperties: {
              pageObjectId: slideId,
              size: { width: { magnitude: 720, unit: "PT" }, height: { magnitude: 8, unit: "PT" } },
              transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 0, translateY: 0, unit: "PT" },
            },
          },
        });
        requests.push({
          updateShapeProperties: {
            objectId: topBannerId,
            shapeProperties: {
              shapeBackgroundFill: {
                solidFill: { color: { rgbColor: { red: 0.01, green: 0.52, blue: 0.78 } } },
              },
              outline: {
                outlineFill: { solidFill: { color: { rgbColor: { red: 0.01, green: 0.52, blue: 0.78 } } } },
                weight: { magnitude: 1, unit: "PT" },
              },
            },
            fields: "shapeBackgroundFill.solidFill.color,outline",
          },
        });

        // 3. Left Title Accent Bar (Teal)
        requests.push({
          createShape: {
            objectId: accentBarId,
            shapeType: "RECTANGLE",
            elementProperties: {
              pageObjectId: slideId,
              size: { width: { magnitude: 5, unit: "PT" }, height: { magnitude: 58, unit: "PT" } },
              transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 35, translateY: 26, unit: "PT" },
            },
          },
        });
        requests.push({
          updateShapeProperties: {
            objectId: accentBarId,
            shapeProperties: {
              shapeBackgroundFill: {
                solidFill: { color: { rgbColor: { red: 0.05, green: 0.58, blue: 0.53 } } },
              },
              outline: {
                outlineFill: { solidFill: { color: { rgbColor: { red: 0.05, green: 0.58, blue: 0.53 } } } },
                weight: { magnitude: 1, unit: "PT" },
              },
            },
            fields: "shapeBackgroundFill.solidFill.color,outline",
          },
        });

        // 4. Category Badge
        requests.push({
          createShape: {
            objectId: subtitleId,
            shapeType: "TEXT_BOX",
            elementProperties: {
              pageObjectId: slideId,
              size: { width: { magnitude: 630, unit: "PT" }, height: { magnitude: 20, unit: "PT" } },
              transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 50, translateY: 24, unit: "PT" },
            },
          },
        });
        requests.push({
          insertText: {
            objectId: subtitleId,
            insertionIndex: 0,
            text: (slide.category || "OVERVIEW").toUpperCase(),
          },
        });
        requests.push({
          updateTextStyle: {
            objectId: subtitleId,
            textRange: { type: "ALL" },
            style: {
              fontSize: { magnitude: 10, unit: "PT" },
              bold: true,
              foregroundColor: { opaqueColor: { rgbColor: { red: 0.01, green: 0.52, blue: 0.78 } } },
              fontFamily: "Arial",
            },
            fields: "fontSize,bold,foregroundColor,fontFamily",
          },
        });

        // 5. Main Slide Title
        requests.push({
          createShape: {
            objectId: titleId,
            shapeType: "TEXT_BOX",
            elementProperties: {
              pageObjectId: slideId,
              size: { width: { magnitude: 630, unit: "PT" }, height: { magnitude: 48, unit: "PT" } },
              transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 50, translateY: 44, unit: "PT" },
            },
          },
        });
        requests.push({
          insertText: {
            objectId: titleId,
            insertionIndex: 0,
            text: slide.title || "Untitled Slide",
          },
        });
        requests.push({
          updateTextStyle: {
            objectId: titleId,
            textRange: { type: "ALL" },
            style: {
              fontSize: { magnitude: 20, unit: "PT" },
              bold: true,
              foregroundColor: { opaqueColor: { rgbColor: { red: 0.06, green: 0.09, blue: 0.16 } } },
              fontFamily: "Arial",
            },
            fields: "fontSize,bold,foregroundColor,fontFamily",
          },
        });

        // 6. Content Card Shape (White Rounded Box with Border)
        if (slide.bullets && slide.bullets.length > 0) {
          const bulletText = slide.bullets.map((b: string) => `• ${b}`).join("\n\n");
          requests.push({
            createShape: {
              objectId: cardId,
              shapeType: "ROUND_RECTANGLE",
              elementProperties: {
                pageObjectId: slideId,
                size: { width: { magnitude: 650, unit: "PT" }, height: { magnitude: 255, unit: "PT" } },
                transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 35, translateY: 102, unit: "PT" },
              },
            },
          });
          requests.push({
            updateShapeProperties: {
              objectId: cardId,
              shapeProperties: {
                shapeBackgroundFill: {
                  solidFill: { color: { rgbColor: { red: 1.0, green: 1.0, blue: 1.0 } } },
                },
                outline: {
                  outlineFill: { solidFill: { color: { rgbColor: { red: 0.88, green: 0.91, blue: 0.94 } } } },
                  weight: { magnitude: 1, unit: "PT" },
                },
              },
              fields: "shapeBackgroundFill.solidFill.color,outline",
            },
          });

          // Text inside Content Card
          requests.push({
            createShape: {
              objectId: bodyId,
              shapeType: "TEXT_BOX",
              elementProperties: {
                pageObjectId: slideId,
                size: { width: { magnitude: 610, unit: "PT" }, height: { magnitude: 230, unit: "PT" } },
                transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 55, translateY: 116, unit: "PT" },
              },
            },
          });
          requests.push({
            insertText: {
              objectId: bodyId,
              insertionIndex: 0,
              text: bulletText,
            },
          });
          requests.push({
            updateTextStyle: {
              objectId: bodyId,
              textRange: { type: "ALL" },
              style: {
                fontSize: { magnitude: 12, unit: "PT" },
                foregroundColor: { opaqueColor: { rgbColor: { red: 0.12, green: 0.16, blue: 0.23 } } },
                fontFamily: "Arial",
              },
              fields: "fontSize,foregroundColor,fontFamily",
            },
          });
        }

        // 7. Footer text
        requests.push({
          createShape: {
            objectId: footerId,
            shapeType: "TEXT_BOX",
            elementProperties: {
              pageObjectId: slideId,
              size: { width: { magnitude: 650, unit: "PT" }, height: { magnitude: 20, unit: "PT" } },
              transform: { scaleX: 1, scaleY: 1, shearX: 0, shearY: 0, translateX: 35, translateY: 372, unit: "PT" },
            },
          },
        });
        requests.push({
          insertText: {
            objectId: footerId,
            insertionIndex: 0,
            text: "Kenya CBC Secondary Teaching Workspace & AI Resource Hub",
          },
        });
        requests.push({
          updateTextStyle: {
            objectId: footerId,
            textRange: { type: "ALL" },
            style: {
              fontSize: { magnitude: 9, unit: "PT" },
              foregroundColor: { opaqueColor: { rgbColor: { red: 0.39, green: 0.45, blue: 0.55 } } },
              fontFamily: "Arial",
            },
            fields: "fontSize,foregroundColor,fontFamily",
          },
        });
      }
    });

    // Remove the initial default blank slide if present
    if (presentationData.slides && presentationData.slides.length > 0) {
      requests.push({
        deleteObject: {
          objectId: presentationData.slides[0].objectId,
        },
      });
    }

    // Send batchUpdate request
    if (requests.length > 0) {
      const batchRes = await fetch(
        `https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ requests }),
        }
      );

      if (!batchRes.ok) {
        const batchErr = await batchRes.json().catch(() => ({}));
        console.error("Google Slides API batchUpdate error:", batchErr);
        return res.status(400).json({
          error: batchErr.error?.message || "Failed to format slides in Google Slides presentation.",
        });
      }
    }

    const presentationUrl = `https://docs.google.com/presentation/d/${presentationId}/edit`;

    // 3. Optional: Share file and send notification email via Google Drive Permissions API
    if (req.body.targetEmail) {
      try {
        await fetch(
          `https://www.googleapis.com/drive/v3/files/${presentationId}/permissions?sendNotificationEmail=true`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              role: "writer",
              type: "user",
              emailAddress: req.body.targetEmail,
            }),
          }
        );
      } catch (permErr) {
        console.error("Drive permission email error:", permErr);
      }
    }

    res.json({
      success: true,
      presentationId,
      presentationUrl,
      title: presentationTitle,
      emailedTo: req.body.targetEmail || null,
    });
  } catch (error: any) {
    console.error("Error exporting to Google Slides:", error);
    res.status(500).json({ error: error.message || "Failed to export presentation to Google Slides" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
