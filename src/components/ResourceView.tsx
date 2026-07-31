import React, { useState } from 'react';
import { ClassContext, SavedDocument, ResourceType, ViewType, User } from '../types';
import { WorksheetView } from './WorksheetView';
import { 
  FileText, 
  BookOpenCheck, 
  HelpCircle, 
  Home, 
  CheckSquare, 
  GraduationCap, 
  FlaskConical, 
  Bookmark,
  Loader2,
  AlertCircle
} from 'lucide-react';

interface ResourceViewProps {
  context: ClassContext;
  lastPlan: SavedDocument | null;
  onNavigate: (view: ViewType) => void;
  onSaveDoc: (doc: SavedDocument) => void;
  onUpdateDoc?: (doc: SavedDocument) => void;
  currentUser?: User;
}

interface ResourcePreset {
  type: ResourceType;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  prompt: string;
}

export const ResourceView: React.FC<ResourceViewProps> = ({
  context,
  lastPlan,
  onNavigate,
  onSaveDoc,
  onUpdateDoc,
  currentUser,
}) => {
  const [loadingType, setLoadingType] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err' | 'info'; text: string } | null>(null);
  const [currentResourceDoc, setCurrentResourceDoc] = useState<SavedDocument | null>(null);
  const [savedInLibrary, setSavedInLibrary] = useState(false);

  const activeTopic = context.topic === '__other__' ? (context.customTopic || '').trim() : context.topic;

  const presets: ResourcePreset[] = [
    {
      type: 'Student notes',
      title: 'Student notes',
      desc: 'Simplified notes for learners',
      icon: FileText,
      prompt: 'Write clear, simplified student notes on this topic, suitable for photocopying or reading directly. Use short sections with headings, and include a 3-question quick check at the end.',
    },
    {
      type: 'Teacher notes',
      title: 'Teacher notes',
      desc: 'Deeper content + misconceptions',
      icon: BookOpenCheck,
      prompt: 'Write detailed teacher notes on this topic: full content explanation, common learner misconceptions, and suggested explanations/analogies for difficult parts.',
    },
    {
      type: 'Worksheet',
      title: 'Worksheet',
      desc: 'Practice questions + answer key',
      icon: CheckSquare,
      prompt: 'Create a learner worksheet with a mix of short-answer, fill-in-the-blank, and one application question on this topic. Include an answer key at the end labelled Answer key.',
    },
    {
      type: 'Homework',
      title: 'Homework',
      desc: '5 questions + answer key',
      icon: Home,
      prompt: 'Create a short homework assignment (5 questions) on this topic, appropriate for independent completion at home, with an answer key at the end.',
    },
    {
      type: 'Quiz',
      title: 'Quiz',
      desc: '10 questions + marking scheme',
      icon: HelpCircle,
      prompt: 'Create a 10-question quiz on this topic (mix of multiple choice and short answer) with a marking scheme at the end labelled Marking scheme.',
    },
    {
      type: 'Exam questions',
      title: 'Exam questions',
      desc: 'KCSE-style + marking scheme',
      icon: GraduationCap,
      prompt: 'Write 5 KCSE-style exam questions on this topic with mark allocations shown, followed by a marking scheme.',
    },
    {
      type: 'Practical / experiment',
      title: 'Practical / experiment',
      desc: 'Hands-on classroom activity',
      icon: FlaskConical,
      prompt: 'Describe one classroom-appropriate practical activity or experiment for this topic, using materials realistically available in a Kenyan public school, with clear steps and safety notes.',
    },
    {
      type: 'Revision summary',
      title: 'Revision summary',
      desc: 'Key facts + exam traps',
      icon: Bookmark,
      prompt: 'Write a one-page revision summary of this topic: key facts, formulae or definitions, and 3 common exam traps to avoid.',
    },
  ];

  const handleGenerateResource = async (preset: ResourcePreset) => {
    if (!activeTopic) {
      setStatusMsg({
        type: 'err',
        text: 'Set a subject, form and topic in the Lesson planner tab first.',
      });
      return;
    }

    setLoadingType(preset.type);
    setStatusMsg({ type: 'info', text: `Generating ${preset.title.toLowerCase()}...` });
    setSavedInLibrary(false);

    try {
      const res = await fetch('/api/generate-resource', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: preset.type,
          instruction: preset.prompt,
          subject: context.subject,
          form: context.form,
          topic: activeTopic,
          lessonPlanText: lastPlan && lastPlan.topic === activeTopic ? lastPlan.text : undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }

      const data = await res.json();
      const newDoc: SavedDocument = {
        id: 'res_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        type: preset.type,
        subject: context.subject,
        form: context.form,
        topic: activeTopic,
        text: data.text,
        createdAt: Date.now(),
        authorId: currentUser?.id,
        authorName: currentUser?.name,
      };

      setCurrentResourceDoc(newDoc);
      setStatusMsg({ type: 'ok', text: `${preset.title} generated successfully!` });
    } catch (err: any) {
      console.error(err);
      setStatusMsg({ type: 'err', text: err.message || 'Failed to generate resource.' });
    } finally {
      setLoadingType(null);
    }
  };

  const handleSaveToLibrary = () => {
    if (!currentResourceDoc) return;
    onSaveDoc(currentResourceDoc);
    setSavedInLibrary(true);
  };

  return (
    <section id="view-resources" className="flex flex-col gap-5">
      <div id="resources-header" className="viewhead">
        <p className="font-mono-custom text-xs tracking-widest uppercase text-sky-600 mb-1.5 font-semibold">
          From one lesson, many resources
        </p>
        <h1 className="font-heading font-bold text-2xl md:text-3xl text-sky-950 mb-1.5 tracking-tight">
          Resource generator
        </h1>
        <p className="sub text-sky-800/80 text-sm max-w-xl">
          Generate supporting teaching materials using the active class context from your lesson planner.
        </p>
      </div>

      {/* Context banner */}
      <div id="resource-context-summary" className="context-summary bg-white border border-sky-200/80 rounded-xl px-4 py-3 font-mono-custom text-xs text-sky-800 shadow-sm">
        {activeTopic ? (
          <div>
            Generating for: <b className="text-sky-950 font-semibold">{context.subject}</b> ·{' '}
            <b className="text-sky-950 font-semibold">{context.form}</b> · <b className="text-sky-950 font-semibold">{activeTopic}</b>
            {lastPlan && lastPlan.topic === activeTopic && (
              <span className="text-sky-700 ml-2">— using prepared lesson plan for coherence.</span>
            )}
          </div>
        ) : (
          <div>
            No context set yet — pick a subject, form and topic in the{' '}
            <button
              onClick={() => onNavigate('planner')}
              className="text-sky-600 underline hover:text-sky-800 font-semibold cursor-pointer"
            >
              Lesson planner
            </button>{' '}
            first.
          </div>
        )}
      </div>

      {/* Resource cards grid (Light Ocean Bento grid) */}
      <div id="resource-grid-card" className="card bg-white border border-sky-200/80 rounded-2xl p-6 flex flex-col gap-4 shadow-md shadow-sky-900/5">
        <h3 className="font-heading font-semibold text-base text-sky-950 border-b border-sky-100 pb-3">Select resource type</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {presets.map((preset) => {
            const Icon = preset.icon;
            const isLoadingThis = loadingType === preset.type;
            return (
              <button
                key={preset.type}
                id={`btn-resource-${preset.type.replace(/[^a-z0-9]/gi, '_').toLowerCase()}`}
                onClick={() => handleGenerateResource(preset)}
                disabled={!activeTopic || !!loadingType}
                className="resource-btn bg-sky-50/50 border border-sky-200/80 rounded-xl p-4 text-left hover:border-sky-400 hover:bg-sky-100/50 transition-all disabled:opacity-40 disabled:cursor-not-allowed group flex flex-col gap-2 shadow-sm cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="title font-heading text-sm font-semibold text-sky-950 group-hover:text-sky-700 transition-colors">
                    {preset.title}
                  </div>
                  {isLoadingThis ? (
                    <Loader2 className="w-4 h-4 text-sky-600 animate-spin shrink-0" />
                  ) : (
                    <div className="p-1.5 rounded-lg bg-sky-100 text-sky-700 border border-sky-200 group-hover:bg-sky-200/80">
                      <Icon className="w-4 h-4 shrink-0" />
                    </div>
                  )}
                </div>
                <div className="desc text-xs text-sky-800/80 group-hover:text-sky-950">{preset.desc}</div>
              </button>
            );
          })}
        </div>

        {statusMsg && (
          <div
            id="resource-status"
            className={`status font-mono-custom text-xs flex items-center gap-2 mt-1 p-3 rounded-xl border ${
              statusMsg.type === 'err'
                ? 'text-rose-600 bg-rose-50 border-rose-200'
                : statusMsg.type === 'ok'
                ? 'text-sky-800 bg-sky-50 border-sky-200'
                : 'text-sky-800 bg-sky-50 border-sky-200'
            }`}
          >
            {statusMsg.type === 'err' && <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{statusMsg.text}</span>
          </div>
        )}
      </div>

      {/* Generated resource output */}
      {currentResourceDoc && (
        <WorksheetView
          doc={currentResourceDoc}
          stampText={currentResourceDoc.type}
          onSave={handleSaveToLibrary}
          onUpdateDoc={onUpdateDoc}
          isSaved={savedInLibrary}
        />
      )}
    </section>
  );
};
