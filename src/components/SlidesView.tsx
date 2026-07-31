import React, { useState, useEffect } from 'react';
import { SlideItem } from '../types';
import { googleSignIn, initAuth, getAccessToken } from '../lib/googleAuth';
import {
  Presentation,
  ExternalLink,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Copy,
  FileCode,
  Layout,
  Pencil,
  Check,
  ShieldCheck,
  X
} from 'lucide-react';

const INITIAL_PITCH_SLIDES: SlideItem[] = [
  {
    id: 'slide-1',
    category: 'title',
    title: 'Kenya CBC Secondary Teaching Workspace & AI Resource Hub',
    subtitle: 'Transforming CBC Secondary Education in Kenya',
    bullets: [
      'Empowering Kenyan secondary school teachers with instant CBC-aligned lesson planning.',
      'AI-driven learning resource generator (worksheets, quizzes, practicals, notes).',
      'Unified class progress, student score tracking, and automated teacher reporting.',
      'Designed specifically for Forms 1-4 across Physics, Math, Chemistry, Biology, Kiswahili & Humanities.'
    ],
    speakerNotes: 'Welcome everyone. Today I am presenting our dedicated Kenya CBC Secondary Teaching Workspace—a unified platform solving lesson planning, resource creation, and teacher administrative burdens.'
  },
  {
    id: 'slide-2',
    category: 'problem',
    title: 'The Problem: Key Challenges Facing Kenyan Teachers',
    subtitle: 'Why Traditional Teaching Workflows Are Overwhelming',
    bullets: [
      'Time-Consuming CBC Alignment: Creating competency-based lesson plans requires 4+ hours of manual formatting per week.',
      'Scarcity of Localized Resources: Limited access to practical experiment guides and localized contextual analogies for Kenyan learners.',
      'Fragmented Class Administration: Student attendance, marks, and termly reports are managed across scattered books and spreadsheets.',
      'Teacher Burnout: High teaching workloads leave little time for individual remedial support for struggling learners.'
    ],
    speakerNotes: 'Kenyan secondary school teachers face intense demands under the new Competency-Based Curriculum framework. Manual planning takes away valuable classroom interaction time.'
  },
  {
    id: 'slide-3',
    category: 'solution',
    title: 'The Solution: An Integrated AI-Powered CBC Workspace',
    subtitle: 'Streamlined Planning, Resource Generation & Guidance',
    bullets: [
      'Instant CBC Lesson Generator: Creates classroom-ready lesson plans with local materials and inquiry-based activities in under 30 seconds.',
      'Multi-Format Resource Engine: Generates student notes, revision summaries, worksheets, and practical lab instructions with 1 click.',
      'Remedial & AI Teaching Assistant: Conversational AI to help teachers address misconceptions and support struggling students.',
      'One-Click Class Adaptation: Easily duplicate and adapt resources for parallel streams or different Form grades.'
    ],
    speakerNotes: 'Our solution provides an all-in-one digital hub built specifically for the Kenyan curriculum structure, placing AI tools directly into teachers hands.'
  },
  {
    id: 'slide-4',
    category: 'features',
    title: 'Core Platform Capabilities & Modules',
    subtitle: 'Built for Teachers, Head Teachers & School Administrators',
    bullets: [
      'Subject Coverage: Physics, Mathematics, Chemistry, Biology, English, Kiswahili, Geography, History.',
      'Teacher Library: Per-teacher saved storage to organize, search, filter, edit, and duplicate teaching documents.',
      'Admissions & Score Analytics: Live student performance tracking, form grade distribution, and grading statistics.',
      'Official Report Generation & Export: Instant teacher termly reports exportable directly to Google Docs, PDF, and Google Slides.'
    ],
    speakerNotes: 'The platform spans both instructional design and administrative management, creating an unbroken workflow from lesson setup to termly report submission.'
  },
  {
    id: 'slide-5',
    category: 'impact',
    title: 'Why We Built It & Educational Impact',
    subtitle: 'Empowering Educators and Improving Student Outcomes',
    bullets: [
      'Saves 5+ Hours Weekly Per Teacher: Reclaims time so teachers can focus on direct student mentorship.',
      'Standardizes Quality Education: Ensures high CBC lesson standards across both urban and rural Kenyan secondary schools.',
      'Fosters Interactive Inquiry: Equips learners with hands-on activities, real-life analogies, and critical thinking skills.',
      'Data-Driven School Management: Enables school leaders to track syllabus coverage and teacher productivity effortlessly.'
    ],
    speakerNotes: 'By reducing administrative friction, we elevate teaching quality and empower students across Kenya to achieve academic excellence.'
  },
  {
    id: 'slide-6',
    category: 'next-steps',
    title: 'Vision & Future Roadmap',
    subtitle: 'Scaling Digital Transformation in Kenyan Schools',
    bullets: [
      'Expansion across all KNEC / KICD approved subject syllabus strands.',
      'Offline sync mode for remote secondary schools with limited internet bandwidth.',
      'Integration with Google Workspace, Google Drive, and Google Classroom.',
      'Empowering every teacher in Kenya with accessible, high-impact AI tools.'
    ],
    speakerNotes: 'Thank you for your time. Let us partner to modernize secondary education and support our hardworking teachers.'
  }
];

export const SlidesView: React.FC = () => {
  const [slides, setSlides] = useState<SlideItem[]>(INITIAL_PITCH_SLIDES);
  const [activeIndex, setActiveIndex] = useState(0);

  // Auth & Transfer State
  const [isAuth, setIsAuth] = useState(false);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportResult, setExportResult] = useState<{ url: string; title: string } | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  // Editing slide state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editBulletsText, setEditBulletsText] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const activeSlide = slides[activeIndex] || slides[0];

  useEffect(() => {
    // Check initial auth token
    const token = getAccessToken();
    if (token) {
      setUserToken(token);
      setIsAuth(true);
    }

    const unsubscribe = initAuth(
      (user, tok) => {
        setIsAuth(true);
        setUserToken(tok);
        setUserEmail(user.email);
      },
      () => {
        setIsAuth(false);
        setUserToken(null);
        setUserEmail(null);
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  const handleStartEdit = () => {
    if (!activeSlide) return;
    setEditTitle(activeSlide.title);
    setEditBulletsText(activeSlide.bullets.join('\n'));
    setEditNotes(activeSlide.speakerNotes || '');
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    if (!activeSlide) return;
    const updatedBullets = editBulletsText
      .split('\n')
      .map((b) => b.trim())
      .filter((b) => b.length > 0);

    const updated = slides.map((s, idx) =>
      idx === activeIndex
        ? {
            ...s,
            title: editTitle,
            bullets: updatedBullets,
            speakerNotes: editNotes,
          }
        : s
    );
    setSlides(updated);
    setIsEditing(false);
  };

  const handleAddSlide = () => {
    const newSlide: SlideItem = {
      id: `slide-${Date.now()}`,
      category: 'features',
      title: 'New Slide Title',
      bullets: ['Key point 1', 'Key point 2', 'Key point 3'],
      speakerNotes: 'Add speaker notes here...',
    };
    setSlides([...slides, newSlide]);
    setActiveIndex(slides.length);
  };

  const handleDeleteSlide = (idxToDelete: number) => {
    if (slides.length <= 1) return;
    const filtered = slides.filter((_, i) => i !== idxToDelete);
    setSlides(filtered);
    if (activeIndex >= filtered.length) {
      setActiveIndex(filtered.length - 1);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setExportError(null);
      const res = await googleSignIn();
      if (res) {
        setIsAuth(true);
        setUserToken(res.accessToken);
        setUserEmail(res.user.email);
        setShowConfirmModal(true);
      }
    } catch (err: any) {
      console.error('Sign-in failed:', err);
      setExportError(err.message || 'Google Sign-In failed. Please try again.');
    }
  };

  const handleExportToGoogleSlides = async () => {
    const token = userToken || getAccessToken();
    if (!token) {
      handleGoogleSignIn();
      return;
    }

    setShowConfirmModal(false);
    setExporting(true);
    setExportError(null);

    try {
      const targetDestEmail = userEmail || 'petergichia440@gmail.com';
      const res = await fetch('/api/export-slides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessToken: token,
          title: 'Kenya CBC Secondary Workspace - Platform Presentation',
          slides: slides,
          targetEmail: targetDestEmail,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to export presentation to Google Slides.');
      }

      setExportResult({
        url: data.presentationUrl,
        title: data.title,
      });
    } catch (err: any) {
      console.error('Export error:', err);
      setExportError(err.message || 'An error occurred while creating Google Slides presentation.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <section id="view-slides" className="flex flex-col gap-6">
      {/* View Header */}
      <div id="slides-header" className="viewhead flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="font-mono-custom text-xs tracking-widest uppercase text-sky-600 mb-1.5 font-semibold">
            Google Workspace Presentation Hub
          </p>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-sky-950 mb-1.5 tracking-tight flex items-center gap-2.5">
            <Presentation className="w-7 h-7 text-sky-600 shrink-0" />
            <span>Platform Presentation & Google Slides</span>
          </h1>
          <p className="sub text-sky-800/80 text-sm max-w-2xl">
            Preview, customize, and transfer high-impact presentation slides explaining what this CBC Teaching Workspace solves directly into your <b>Google Slides</b> account.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {isAuth ? (
            <button
              id="btn-transfer-google-slides"
              onClick={() => setShowConfirmModal(true)}
              disabled={exporting}
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs md:text-sm font-sans-custom uppercase tracking-wider shadow-md shadow-purple-600/20 border border-purple-500 cursor-pointer flex items-center gap-2 transition-all"
            >
              {exporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Transferring to Google Slides...</span>
                </>
              ) : (
                <>
                  <ExternalLink className="w-4 h-4" />
                  <span>Transfer to Google Slides</span>
                </>
              )}
            </button>
          ) : (
            <button
              id="btn-connect-google-slides"
              onClick={handleGoogleSignIn}
              className="gsi-material-button bg-white border border-sky-300 hover:border-sky-400 text-sky-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2.5 shadow-sm cursor-pointer"
            >
              <div className="gsi-material-button-icon shrink-0">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4 block">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                </svg>
              </div>
              <span className="font-sans-custom font-semibold">Sign in to Export Google Slides</span>
            </button>
          )}
        </div>
      </div>

      {/* Export Success Notification */}
      {exportResult && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fadeIn">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-heading font-bold text-emerald-950 text-base">
                Presentation Successfully Transferred!
              </h3>
              <p className="text-xs text-emerald-800 font-sans-custom mt-0.5">
                Created <b>"{exportResult.title}"</b> in your Google Drive. You can now present or share it directly with colleagues.
              </p>
            </div>
          </div>
          <a
            href={exportResult.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open in Google Slides</span>
          </a>
        </div>
      )}

      {/* Export Error Banner */}
      {exportError && (
        <div className="bg-rose-50 border border-rose-300 rounded-2xl p-4 flex items-center gap-3 text-rose-900 text-xs font-mono-custom">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <div className="flex-1">{exportError}</div>
          <button
            onClick={() => setExportError(null)}
            className="text-rose-600 hover:text-rose-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Workspace Layout: Slide Carousel Navigator + Main Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Thumbnails List (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <span className="font-mono-custom text-xs uppercase tracking-wider font-bold text-sky-800">
              Slide Deck Structure ({slides.length} Slides)
            </span>
            <button
              onClick={handleAddSlide}
              className="flex items-center gap-1 text-xs font-mono-custom text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-2.5 py-1 rounded-lg cursor-pointer font-bold"
              title="Add a new slide"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Slide</span>
            </button>
          </div>

          <div className="flex flex-col gap-2.5 max-h-[560px] overflow-y-auto pr-1">
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                onClick={() => {
                  setActiveIndex(idx);
                  setIsEditing(false);
                }}
                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col gap-1.5 ${
                  activeIndex === idx
                    ? 'bg-sky-600 text-white border-sky-600 shadow-md ring-2 ring-sky-300'
                    : 'bg-white text-sky-950 border-sky-200 hover:border-sky-400 hover:bg-sky-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono-custom text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${
                      activeIndex === idx
                        ? 'bg-sky-700 text-sky-100'
                        : 'bg-sky-100 text-sky-700'
                    }`}
                  >
                    Slide {idx + 1} · {slide.category}
                  </span>

                  {slides.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSlide(idx);
                      }}
                      className={`p-1 rounded cursor-pointer transition-colors ${
                        activeIndex === idx
                          ? 'text-sky-200 hover:text-white hover:bg-sky-700'
                          : 'text-sky-400 hover:text-rose-600 hover:bg-rose-50'
                      }`}
                      title="Delete Slide"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <h4 className="font-heading font-bold text-xs line-clamp-2">
                  {slide.title}
                </h4>

                <p
                  className={`text-[11px] line-clamp-1 ${
                    activeIndex === idx ? 'text-sky-100' : 'text-sky-700/80'
                  }`}
                >
                  {slide.bullets[0] || 'No content bullet points'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Stage & Slide Inspector (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Navigation Controls Bar */}
          <div className="bg-white border border-sky-200/80 rounded-2xl p-3 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setActiveIndex(Math.max(0, activeIndex - 1));
                  setIsEditing(false);
                }}
                disabled={activeIndex === 0}
                className="p-2 rounded-xl border border-sky-200 text-sky-800 disabled:opacity-30 hover:bg-sky-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono-custom text-xs font-bold text-sky-900 px-2">
                Slide {activeIndex + 1} of {slides.length}
              </span>
              <button
                onClick={() => {
                  setActiveIndex(Math.min(slides.length - 1, activeIndex + 1));
                  setIsEditing(false);
                }}
                disabled={activeIndex === slides.length - 1}
                className="p-2 rounded-xl border border-sky-200 text-sky-800 disabled:opacity-30 hover:bg-sky-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {!isEditing ? (
                <button
                  onClick={handleStartEdit}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-custom text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl font-semibold cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-sky-600" />
                  <span>Edit Slide Content</span>
                </button>
              ) : (
                <button
                  onClick={handleSaveEdit}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-mono-custom text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold cursor-pointer shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Done Editing</span>
                </button>
              )}
            </div>
          </div>

          {/* Presentation Slide Stage (Styled standard 16:9 Slide Canvas) */}
          <div className="card bg-white border border-sky-300/80 rounded-2xl p-6 md:p-8 shadow-xl shadow-sky-950/5 min-h-[380px] flex flex-col justify-between relative overflow-hidden">
            {/* Top Slide Header/Category Accent */}
            <div className="flex items-center justify-between border-b border-sky-100 pb-3 mb-4">
              <span className="font-mono-custom text-xs uppercase font-bold text-sky-600 tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                <span>{activeSlide.category}</span>
              </span>
              <span className="font-mono-custom text-[11px] text-sky-400">
                Kenya CBC Secondary Workspace
              </span>
            </div>

            {/* Slide Body Content */}
            {!isEditing ? (
              <div className="flex flex-col gap-4 my-auto">
                <h2 className="font-heading font-bold text-xl md:text-2xl text-sky-950 leading-tight">
                  {activeSlide.title}
                </h2>

                {activeSlide.subtitle && (
                  <p className="text-xs md:text-sm font-sans-custom text-sky-700 font-medium">
                    {activeSlide.subtitle}
                  </p>
                )}

                <ul className="flex flex-col gap-3 mt-2">
                  {activeSlide.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs md:text-sm text-sky-900 leading-relaxed font-sans-custom">
                      <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0 mt-1.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              /* Inline Slide Editor Form */
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-700 font-bold">
                    Slide Headline Title
                  </label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-white border border-sky-300 rounded-xl p-2.5 text-sm font-heading font-bold text-sky-950 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-700 font-bold">
                    Bullet Points (1 per line)
                  </label>
                  <textarea
                    rows={6}
                    value={editBulletsText}
                    onChange={(e) => setEditBulletsText(e.target.value)}
                    className="w-full bg-white border border-sky-300 rounded-xl p-3 text-xs text-sky-950 font-sans-custom focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-700 font-bold">
                    Speaker Script / Notes
                  </label>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="w-full bg-white border border-sky-300 rounded-xl p-2.5 text-xs text-sky-800 font-sans-custom focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>
            )}

            {/* Slide Footer */}
            <div className="border-t border-sky-100 pt-3 mt-6 flex items-center justify-between text-[11px] font-mono-custom text-sky-500">
              <span>CBC Education Innovation</span>
              <span>Slide {activeIndex + 1}</span>
            </div>
          </div>

          {/* Speaker Notes Box */}
          {activeSlide.speakerNotes && !isEditing && (
            <div className="bg-amber-50/70 border border-amber-200/90 rounded-2xl p-4 flex flex-col gap-1 text-xs font-sans-custom">
              <span className="font-mono-custom text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                Speaker Notes Script
              </span>
              <p className="text-amber-950 leading-relaxed font-sans-custom italic">
                "{activeSlide.speakerNotes}"
              </p>
            </div>
          )}
        </div>
      </div>

      {/* CONFIRMATION DIALOG FOR GOOGLE SLIDES EXPORT (Mandatory as per skill instructions) */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-lg p-6 flex flex-col gap-5 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700 border border-purple-200">
                  <Presentation className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-sky-950">
                    Create Presentation in Google Slides?
                  </h3>
                  <p className="text-xs text-sky-800/80">
                    Transfer this pitch deck directly to your Google Workspace account.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="text-sky-400 hover:text-sky-800 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 text-xs text-sky-900 font-sans-custom flex flex-col gap-2">
              <div className="flex items-center gap-2 font-bold text-sky-950">
                <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
                <span>Google Workspace Integration Notice</span>
              </div>
              <p>
                This action will create a new Google Presentation file titled <b>"Kenya CBC Secondary Workspace - Platform Presentation"</b> with {slides.length} custom slides in your Google Drive.
              </p>
              {userEmail && (
                <span className="font-mono-custom text-[11px] text-sky-700">
                  Connected Account: <b>{userEmail}</b>
                </span>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-sky-100 pt-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 text-xs font-mono-custom text-sky-800 hover:text-sky-950 cursor-pointer font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExportToGoogleSlides}
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md shadow-purple-600/20 border border-purple-500 cursor-pointer flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Confirm & Create Google Presentation</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
