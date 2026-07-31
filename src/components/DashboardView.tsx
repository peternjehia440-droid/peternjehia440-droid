import React, { useState } from 'react';
import { SavedDocument, ViewType, User } from '../types';
import { timeAgo } from '../utils/download';
import { 
  ArrowRight, 
  FileCheck2, 
  BookOpen, 
  Layers, 
  Library, 
  Sparkles, 
  HelpCircle, 
  UserCheck, 
  ShieldCheck, 
  FileText, 
  Bot, 
  FolderCheck,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface DashboardViewProps {
  documents: SavedDocument[];
  onNavigate: (view: ViewType) => void;
  onOpenDoc: (doc: SavedDocument) => void;
  currentUser: User;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  documents,
  onNavigate,
  onOpenDoc,
  currentUser,
}) => {
  const [showGuide, setShowGuide] = useState(true);

  const isTeacher = currentUser.role === 'teacher';
  const userDocs = isTeacher
    ? documents.filter((d) => (d.authorId ? d.authorId === currentUser.id : currentUser.id === 'user-teacher-1'))
    : documents;

  const total = userDocs.length;
  const plans = userDocs.filter((d) => d.type === 'Lesson plan').length;
  const resources = total - plans;
  const subjects = new Set(userDocs.map((d) => d.subject)).size;

  const recentDocs = userDocs.slice(0, 6);

  const assignedFormsDisplay = currentUser.assignedForms && currentUser.assignedForms.length > 0
    ? currentUser.assignedForms.join(', ')
    : 'All Forms (Form 1 - Form 4)';

  return (
    <section id="view-dashboard" className="flex flex-col gap-6">
      
      {/* Personalized Welcome Banner */}
      <div id="dashboard-header" className="viewhead bg-gradient-to-r from-sky-900 via-sky-800 to-sky-950 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 border border-sky-800">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="font-mono-custom text-xs uppercase tracking-widest text-sky-200 font-bold bg-white/10 px-2.5 py-0.5 rounded-full border border-white/20">
              Kenya Secondary CBC Workspace
            </span>
            {currentUser.role === 'admin' ? (
              <span className="font-mono-custom text-xs bg-purple-500/30 text-purple-200 border border-purple-400/40 px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Admin Portal
              </span>
            ) : (
              <span className="font-mono-custom text-xs bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" /> Assigned Teacher
              </span>
            )}
          </div>

          <h1 className="font-heading font-bold text-2xl md:text-3xl text-white tracking-tight">
            Welcome back, {currentUser.name}! 👋
          </h1>
          
          <p className="sub text-sky-100/90 text-sm max-w-2xl leading-relaxed">
            {currentUser.role === 'admin' 
              ? 'System Administrator dashboard — manage teacher accounts, view overall CBC teaching materials, and configure subject assignments.' 
              : `Assigned Subject: ${currentUser.subjectSpecialty || 'General'} · Assigned Classes: ${assignedFormsDisplay}`}
          </p>
        </div>

        <button
          onClick={() => setShowGuide(!showGuide)}
          className="flex items-center gap-1.5 self-start md:self-center bg-white/10 hover:bg-white/20 text-white border border-white/20 px-3.5 py-2 rounded-xl font-mono-custom text-xs font-semibold cursor-pointer transition-colors shrink-0"
        >
          <HelpCircle className="w-4 h-4 text-sky-300" />
          <span>{showGuide ? 'Hide Platform Guide' : 'How Platform Works'}</span>
          {showGuide ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}
        </button>
      </div>

      {/* Structured Platform Explanation Card */}
      {showGuide && (
        <div id="platform-explanation-card" className="bg-white border border-sky-200/80 rounded-2xl p-6 shadow-md shadow-sky-900/5 flex flex-col gap-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-sky-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
                <Sparkles className="w-5 h-5 text-sky-600" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-base text-sky-950">How the CBC Teaching Workspace Works</h3>
                <p className="text-xs text-sky-800/80">A quick guide to using your lesson planner, resource generator, and document library.</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Step 1 */}
            <div className="p-4 rounded-xl bg-sky-50/60 border border-sky-100 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sky-900 font-bold font-heading text-sm">
                <div className="w-6 h-6 rounded-full bg-sky-600 text-white font-mono-custom text-xs flex items-center justify-center font-bold shrink-0">1</div>
                <span>Assigned Classes</span>
              </div>
              <p className="text-xs text-sky-900/80 leading-relaxed font-sans-custom">
                {currentUser.role === 'teacher'
                  ? `Your admin has assigned you to teach ${assignedFormsDisplay}. Only your assigned forms appear in dropdowns.`
                  : 'As Administrator, you can assign specific form grades and subject specialties to each teacher under Teacher Admin.'}
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-xl bg-sky-50/60 border border-sky-100 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sky-900 font-bold font-heading text-sm">
                <div className="w-6 h-6 rounded-full bg-sky-600 text-white font-mono-custom text-xs flex items-center justify-center font-bold shrink-0">2</div>
                <span>Lesson Planner</span>
              </div>
              <p className="text-xs text-sky-900/80 leading-relaxed font-sans-custom">
                Select your subject, form grade, duration, and topic. The AI generator creates a complete CBC lesson plan with Learning Outcomes, Inquiry Questions, and Lesson Stages.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-xl bg-sky-50/60 border border-sky-100 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sky-900 font-bold font-heading text-sm">
                <div className="w-6 h-6 rounded-full bg-sky-600 text-white font-mono-custom text-xs flex items-center justify-center font-bold shrink-0">3</div>
                <span>Resource Generator</span>
              </div>
              <p className="text-xs text-sky-900/80 leading-relaxed font-sans-custom">
                From any active lesson topic, generate student Worksheets, Quiz Cards, Revision Sheets, and Practical Lab Guides in one click.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-4 rounded-xl bg-sky-50/60 border border-sky-100 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sky-900 font-bold font-heading text-sm">
                <div className="w-6 h-6 rounded-full bg-sky-600 text-white font-mono-custom text-xs flex items-center justify-center font-bold shrink-0">4</div>
                <span>Library & Export</span>
              </div>
              <p className="text-xs text-sky-900/80 leading-relaxed font-sans-custom">
                Save generated plans to your Workspace Library, edit text anytime, copy content, or export formatted Word (.doc) files ready for printing.
              </p>
            </div>

          </div>
        </div>
      )}

      {/* Stat grid (Light Ocean Bento style) */}
      <div id="dashboard-stats" className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div id="stat-card-total" className="stat bg-white border border-sky-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-md shadow-sky-900/5 hover:border-sky-400 transition-all">
          <div className="flex items-center justify-between text-sky-800">
            <span className="font-mono-custom text-[10px] font-bold uppercase tracking-widest text-sky-700">Documents saved</span>
            <div className="p-2 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="font-heading text-3xl font-bold text-sky-950 mt-3 tracking-tight">{total}</div>
        </div>

        <div id="stat-card-plans" className="stat bg-white border border-sky-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-md shadow-sky-900/5 hover:border-sky-400 transition-all">
          <div className="flex items-center justify-between text-sky-800">
            <span className="font-mono-custom text-[10px] font-bold uppercase tracking-widest text-sky-700">Lesson plans</span>
            <div className="p-2 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="font-heading text-3xl font-bold text-sky-950 mt-3 tracking-tight">{plans}</div>
        </div>

        <div id="stat-card-resources" className="stat bg-white border border-sky-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-md shadow-sky-900/5 hover:border-sky-400 transition-all">
          <div className="flex items-center justify-between text-sky-800">
            <span className="font-mono-custom text-[10px] font-bold uppercase tracking-widest text-sky-700">Other resources</span>
            <div className="p-2 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="font-heading text-3xl font-bold text-sky-950 mt-3 tracking-tight">{resources}</div>
        </div>

        <div id="stat-card-subjects" className="stat bg-white border border-sky-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-md shadow-sky-900/5 hover:border-sky-400 transition-all">
          <div className="flex items-center justify-between text-sky-800">
            <span className="font-mono-custom text-[10px] font-bold uppercase tracking-widest text-sky-700">Subjects touched</span>
            <div className="p-2 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
              <Library className="w-4 h-4" />
            </div>
          </div>
          <div className="font-heading text-3xl font-bold text-sky-950 mt-3 tracking-tight">{subjects}</div>
        </div>
      </div>

      {/* Quick generate card */}
      <div id="dashboard-quick-gen" className="card bg-white border border-sky-200/80 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md shadow-sky-900/5">
        <div>
          <h3 className="font-heading font-semibold text-base text-sky-950 mb-1">Quick generate</h3>
          <p className="text-sky-800/80 text-xs md:text-sm">
            Select a subject, form, duration, and topic to build a CBC-aligned lesson plan in seconds.
          </p>
        </div>
        <button
          id="btn-goto-planner"
          onClick={() => onNavigate('planner')}
          className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs md:text-sm font-sans-custom transition-all shrink-0 uppercase tracking-wider shadow-md shadow-sky-600/20 border border-sky-500 cursor-pointer"
        >
          <span>Go to lesson planner</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Recently saved list */}
      <div id="dashboard-recent" className="card bg-white border border-sky-200/80 rounded-2xl p-6 flex flex-col gap-4 shadow-md shadow-sky-900/5">
        <div className="flex items-center justify-between border-b border-sky-100 pb-3">
          <h3 className="font-heading font-semibold text-base text-sky-950">Recently saved</h3>
          {recentDocs.length > 0 && (
            <button
              id="btn-view-all-library"
              onClick={() => onNavigate('library')}
              className="text-xs text-sky-700 hover:text-sky-900 hover:underline font-mono-custom flex items-center gap-1 font-semibold"
            >
              View all ({total}) →
            </button>
          )}
        </div>

        {recentDocs.length === 0 ? (
          <div className="empty text-sky-700/70 text-xs md:text-sm italic p-8 text-center border border-dashed border-sky-200 rounded-xl bg-sky-50/40">
            Nothing saved yet — generate and save a document to see it here.
          </div>
        ) : (
          <div className="doclist flex flex-col gap-2.5">
            {recentDocs.map((doc) => (
              <div
                key={doc.id}
                id={`recent-doc-${doc.id}`}
                onClick={() => {
                  onNavigate('library');
                  onOpenDoc(doc);
                }}
                className="docrow flex items-center gap-3 p-3.5 bg-sky-50/50 border border-sky-100 rounded-xl cursor-pointer hover:border-sky-300 hover:bg-sky-100/50 transition-all group"
              >
                <span className="doctype font-mono-custom text-[10px] uppercase tracking-wider text-sky-700 bg-sky-100 border border-sky-200 px-2.5 py-0.5 rounded-full font-bold shrink-0">
                  {doc.type}
                </span>
                <span className="doctitle flex-1 min-w-0 font-sans-custom text-xs md:text-sm text-sky-950 group-hover:text-sky-900 truncate font-medium">
                  {doc.subject} · {doc.form} · {doc.topic}
                </span>
                <span className="docmeta text-sky-700/70 text-xs shrink-0 font-mono-custom">
                  {timeAgo(doc.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
