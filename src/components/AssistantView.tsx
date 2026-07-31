import React, { useState, useRef, useEffect } from 'react';
import { ClassContext, ChatMessage, ViewType, SavedDocument, User as UserType } from '../types';
import {
  Send,
  Loader2,
  Bot,
  User,
  Sparkles,
  Trash2,
  Download,
  FileText,
  Printer,
  Copy,
  Check,
  BookmarkPlus,
  BookOpen,
  HelpCircle,
  FileCheck,
  CheckCircle2
} from 'lucide-react';
import { escapeHtml } from '../utils/download';

interface AssistantViewProps {
  context: ClassContext;
  onNavigate: (view: ViewType) => void;
  onSaveDoc?: (doc: SavedDocument) => void;
  currentUser?: UserType | null;
}

export const AssistantView: React.FC<AssistantViewProps> = ({
  context,
  onNavigate,
  onSaveDoc,
  currentUser,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'student' | 'lesson' | 'report'>('all');

  const chatEndRef = useRef<HTMLDivElement>(null);

  const activeTopic = context.topic === '__other__' ? (context.customTopic || '').trim() : context.topic;

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Categorized teacher helper prompt templates
  const categoryPrompts = {
    student: [
      activeTopic
        ? `How can I help a student struggling to understand ${activeTopic}?`
        : `How can I help a student struggling with basic physics calculations?`,
      `What are common misconceptions learners have about ${activeTopic || 'this topic'} and how do I correct them?`,
      `Give me 3 remedial support techniques for slower learners in Form 1.`,
      `How do I motivate a student who has lost interest in science subjects?`,
    ],
    lesson: [
      activeTopic
        ? `Give me a simple real-life Kenyan analogy to explain ${activeTopic}.`
        : `Give me a simple real-life analogy for Newton's third law of motion.`,
      `Suggest a 45-minute interactive lesson outline with CBC competencies for ${activeTopic || 'this lesson'}.`,
      `What practical hands-on low-cost activity can I use to demonstrate ${activeTopic || 'this topic'}?`,
      `Suggest 3 quick formative assessment questions to check student understanding.`,
    ],
    report: [
      `Help me draft a professional termly teacher report summarizing class performance and attendance.`,
      `Draft a constructive progress comment for a student with declining academic performance.`,
      `Write an encouraging teacher report comment for an exemplary, top-performing student.`,
      `Create a structured lesson completion report for school management review.`,
    ],
  };

  const getFilteredPrompts = () => {
    if (selectedCategory === 'student') return categoryPrompts.student;
    if (selectedCategory === 'lesson') return categoryPrompts.lesson;
    if (selectedCategory === 'report') return categoryPrompts.report;
    return [
      categoryPrompts.student[0],
      categoryPrompts.lesson[0],
      categoryPrompts.report[0],
      categoryPrompts.student[1],
    ];
  };

  const handleSend = async (textToSend?: string) => {
    const prompt = (textToSend || input).trim();
    if (!prompt || loading) return;

    const userMsg: ChatMessage = {
      id: 'msg_' + Date.now() + '_user',
      role: 'user',
      content: prompt,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);
    setErrorMsg(null);

    try {
      const historyPayload = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          history: historyPayload,
          context: {
            subject: context.subject,
            form: context.form,
            topic: activeTopic,
          },
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Server error: ${res.status}`);
      }

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: 'msg_' + Date.now() + '_assistant',
        role: 'assistant',
        content: data.reply || '(No content returned)',
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to get answer from assistant.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setErrorMsg(null);
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Export full transcript or assistant message to Word (.doc) format
  const handleExportDoc = (contentToExport?: string) => {
    const bodyText = contentToExport || messages
      .map((m) => `[${m.role.toUpperCase()}]:\n${m.content}\n`)
      .join('\n---\n\n');

    if (!bodyText.trim()) return;

    const bodyHtml = bodyText
      .split('\n')
      .map((line) => `<p style="margin:0 0 8px;font-family:Calibri,Arial,sans-serif;font-size:11pt;">${escapeHtml(line) || '&nbsp;'}</p>`)
      .join('');

    const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>AI Assistant Dialogue & Report</title></head>
<body>
<h1 style="font-family:Calibri,Arial,sans-serif;font-size:16pt;color:#1e3a8a;">AI Teacher Assistant Report & Guidance</h1>
<p style="font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#475569;">
  Subject: ${escapeHtml(context.subject)} &nbsp;|&nbsp; Grade: ${escapeHtml(context.form)} &nbsp;|&nbsp; Topic: ${escapeHtml(activeTopic || 'General Guidance')}
</p>
<hr style="border: 0; border-top: 1px solid #cbd5e1; margin: 12px 0;" />
${bodyHtml}
</body>
</html>`;

    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `teacher_ai_guidance_${Date.now()}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Export to PDF via clean Print window
  const handleExportPDF = () => {
    if (messages.length === 0) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const messagesHtml = messages
      .map(
        (m) => `
        <div style="margin-bottom: 16px; padding: 12px 16px; border-radius: 8px; background: ${m.role === 'user' ? '#f0f9ff' : '#ffffff'}; border: 1px solid #cbd5e1;">
          <strong style="color: ${m.role === 'user' ? '#0369a1' : '#4338ca'}; text-transform: uppercase; font-size: 11px;">
            ${m.role === 'user' ? 'Teacher Request' : 'AI Assistant Recommendation'}
          </strong>
          <div style="margin-top: 6px; font-size: 13px; line-height: 1.6; white-space: pre-wrap; font-family: sans-serif; color: #0f172a;">
            ${escapeHtml(m.content)}
          </div>
        </div>
      `
      )
      .join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Teacher AI Assistant Guidance Report</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 30px; color: #0f172a; }
            h1 { font-size: 20px; color: #0f172a; margin-bottom: 4px; }
            .meta { font-size: 12px; color: #64748b; margin-bottom: 20px; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <h1>CBC Teacher AI Assistant Guidance & Report</h1>
          <div class="meta">
            Subject: ${escapeHtml(context.subject)} | Grade: ${escapeHtml(context.form)} | Topic: ${escapeHtml(activeTopic || 'General')} | Date: ${new Date().toLocaleDateString()}
          </div>
          ${messagesHtml}
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Save Assistant Response directly into Teacher's Library
  const handleSaveToLibrary = (msgContent: string, title?: string) => {
    if (!onSaveDoc) return;
    const newDoc: SavedDocument = {
      id: `doc-${Date.now()}`,
      subject: context.subject,
      form: context.form,
      topic: activeTopic || title || 'AI Teacher Guidance & Report',
      type: 'Teacher Report',
      text: msgContent,
      createdAt: Date.now(),
      authorId: currentUser?.id,
      authorName: currentUser?.name,
    };
    onSaveDoc(newDoc);
    setSaveNotice('Saved AI advice/report directly to your Library!');
    setTimeout(() => setSaveNotice(null), 4000);
  };

  return (
    <section id="view-assistant" className="flex flex-col gap-5">
      {/* Header */}
      <div id="assistant-header" className="viewhead flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <p className="font-mono-custom text-xs tracking-widest uppercase text-sky-600 mb-1.5 font-semibold">
            Teacher & Student Support Hub
          </p>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-sky-950 mb-1.5 tracking-tight">
            AI Teaching & Report Assistant
          </h1>
          <p className="sub text-sky-800/80 text-sm max-w-xl">
            Converse with AI to solve student learning challenges, refine lesson plans, or generate formal teacher reports for submission (exportable as DOCS or PDF).
          </p>
        </div>

        {messages.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <button
              id="btn-export-doc"
              onClick={() => handleExportDoc()}
              className="flex items-center gap-1.5 text-xs text-sky-900 hover:text-sky-950 border border-sky-300 px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 transition-colors shadow-xs font-semibold cursor-pointer"
              title="Download full dialogue as Word Document (.doc)"
            >
              <FileText className="w-3.5 h-3.5 text-sky-600" />
              <span>Export DOCS</span>
            </button>

            <button
              id="btn-export-pdf"
              onClick={handleExportPDF}
              className="flex items-center gap-1.5 text-xs text-indigo-900 hover:text-indigo-950 border border-indigo-200 px-3 py-1.5 rounded-xl bg-indigo-50/70 hover:bg-indigo-100 transition-colors shadow-xs font-semibold cursor-pointer"
              title="Print or Save dialogue as PDF"
            >
              <Printer className="w-3.5 h-3.5 text-indigo-600" />
              <span>Export PDF / Print</span>
            </button>

            <button
              id="btn-clear-chat"
              onClick={handleClearChat}
              className="flex items-center gap-1.5 text-xs text-rose-600 hover:bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl bg-white transition-colors cursor-pointer font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        )}
      </div>

      {saveNotice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono-custom flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveNotice}</span>
        </div>
      )}

      {/* Context banner */}
      <div id="assistant-context-summary" className="context-summary bg-white border border-sky-200/80 rounded-xl px-4 py-3 font-mono-custom text-xs text-sky-800 shadow-xs flex items-center justify-between flex-wrap gap-2">
        {activeTopic ? (
          <div>
            Current Subject Context: <b className="text-sky-950 font-semibold">{context.subject}</b> ·{' '}
            <b className="text-sky-950 font-semibold">{context.form}</b> · <b className="text-sky-950 font-semibold">{activeTopic}</b>
          </div>
        ) : (
          <div>
            No specific subject selected — set a topic in the{' '}
            <button
              onClick={() => onNavigate('planner')}
              className="text-sky-600 underline hover:text-sky-800 font-semibold cursor-pointer"
            >
              Lesson planner
            </button>{' '}
            for tailored answers, or ask any teaching question below.
          </div>
        )}
      </div>

      {/* Category Tabs & Quick Prompts */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-mono-custom uppercase text-sky-700 font-bold shrink-0">Focus:</span>
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors border ${
              selectedCategory === 'all'
                ? 'bg-sky-600 text-white border-sky-600 shadow-2xs'
                : 'bg-white text-sky-800 border-sky-200 hover:bg-sky-50'
            }`}
          >
            All Suggestions
          </button>
          <button
            onClick={() => setSelectedCategory('student')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors border ${
              selectedCategory === 'student'
                ? 'bg-sky-600 text-white border-sky-600 shadow-2xs'
                : 'bg-white text-sky-800 border-sky-200 hover:bg-sky-50'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Student Support & Remedial</span>
          </button>
          <button
            onClick={() => setSelectedCategory('lesson')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors border ${
              selectedCategory === 'lesson'
                ? 'bg-sky-600 text-white border-sky-600 shadow-2xs'
                : 'bg-white text-sky-800 border-sky-200 hover:bg-sky-50'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Lesson Planning & Analogies</span>
          </button>
          <button
            onClick={() => setSelectedCategory('report')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors border ${
              selectedCategory === 'report'
                ? 'bg-sky-600 text-white border-sky-600 shadow-2xs'
                : 'bg-white text-sky-800 border-sky-200 hover:bg-sky-50'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span>Report Writing</span>
          </button>
        </div>

        {/* Suggestion Chips */}
        <div id="assistant-quick-prompts" className="flex flex-wrap gap-2">
          {getFilteredPrompts().map((q, idx) => (
            <button
              key={idx}
              id={`prompt-chip-${idx}`}
              onClick={() => handleSend(q)}
              disabled={loading}
              className="flex items-center gap-2 text-xs bg-white text-sky-900 hover:bg-sky-50 border border-sky-200 hover:border-sky-400 rounded-full px-3.5 py-1.5 text-left transition-all cursor-pointer shadow-2xs font-medium"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span className="truncate max-w-[320px] md:max-w-none">{q}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Box */}
      <div id="assistant-chat-card" className="card bg-white border border-sky-200/80 rounded-2xl p-4 md:p-5 flex flex-col gap-4 shadow-md shadow-sky-900/5">
        <div id="chatlog" className="chatlog flex flex-col gap-4 min-h-[320px] max-h-[500px] overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <div className="text-center my-auto py-12 text-sky-800/80 text-sm flex flex-col items-center gap-2">
              <div className="p-3.5 rounded-2xl bg-sky-100 text-sky-700 border border-sky-200 mb-1">
                <Bot className="w-8 h-8" />
              </div>
              <p className="font-heading text-lg text-sky-950 font-bold">How can I assist your teaching or report writing today?</p>
              <p className="text-xs max-w-md text-sky-800/80 leading-relaxed">
                Converse with AI to solve student learning difficulties, prepare lesson activities, or draft formal teacher report summaries for doc/pdf submission.
              </p>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`msg flex flex-col gap-2 p-4 rounded-xl text-xs md:text-sm leading-relaxed max-w-[92%] shadow-2xs ${
                  m.role === 'user'
                    ? 'self-end bg-sky-600 text-white font-sans-custom font-medium ml-auto border border-sky-500/30'
                    : 'self-start bg-sky-50/80 text-sky-950 border border-sky-200/80 font-mono-custom whitespace-pre-wrap'
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-current/10 pb-1.5 mb-1">
                  <div className="flex items-center gap-2">
                    {m.role === 'user' ? (
                      <User className="w-4 h-4 text-sky-100" />
                    ) : (
                      <Bot className="w-4 h-4 text-sky-600" />
                    )}
                    <span className="font-bold uppercase text-[10px] tracking-wider">
                      {m.role === 'user' ? (currentUser?.name || 'Teacher') : 'AI Assistant'}
                    </span>
                  </div>

                  {m.role === 'assistant' && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleCopyText(m.content, m.id)}
                        className="p-1 rounded text-sky-700 hover:bg-sky-200/60 transition-colors cursor-pointer"
                        title="Copy text"
                      >
                        {copiedId === m.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => handleExportDoc(m.content)}
                        className="p-1 rounded text-sky-700 hover:bg-sky-200/60 transition-colors cursor-pointer"
                        title="Export this response as Word Document (.doc)"
                      >
                        <Download className="w-3.5 h-3.5 text-sky-700" />
                      </button>

                      {onSaveDoc && (
                        <button
                          onClick={() => handleSaveToLibrary(m.content, 'AI Guidance')}
                          className="p-1 rounded text-sky-700 hover:bg-sky-200/60 transition-colors cursor-pointer"
                          title="Save this advice directly to your Library"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5 text-sky-700" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex-1 break-words">{m.content}</div>
              </div>
            ))
          )}

          {loading && (
            <div className="self-start bg-sky-50 text-sky-800 border border-sky-200 rounded-xl p-3.5 text-xs flex items-center gap-2.5 font-mono-custom">
              <Loader2 className="w-4 h-4 animate-spin text-sky-600 shrink-0" />
              <span>Thinking and structuring tailored teaching guidance...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {errorMsg && (
          <div className="text-xs text-rose-600 font-mono-custom bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
            {errorMsg}
          </div>
        )}

        {/* Chat input form */}
        <div className="chat-input-row flex gap-2.5">
          <textarea
            id="chatInput"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI how to help a student, structure a lesson, or draft a teacher report..."
            className="flex-1 bg-white border border-sky-200 rounded-xl p-3 text-xs md:text-sm text-sky-950 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 min-h-[50px] max-h-[140px] resize-y font-sans-custom transition-colors placeholder:text-sky-400"
          />
          <button
            id="chatSendBtn"
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="bg-sky-600 hover:bg-sky-500 text-white disabled:opacity-40 font-bold px-5 py-2.5 rounded-xl text-sm transition-all shrink-0 flex items-center justify-center cursor-pointer shadow-md shadow-sky-600/20 border border-sky-500"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
