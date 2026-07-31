import React, { useState, useEffect } from 'react';
import { SubjectName, FormGrade, ClassContext, SavedDocument, User } from '../types';
import { TOPICS_DATA } from '../data/topics';
import { WorksheetView } from './WorksheetView';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';

interface PlannerViewProps {
  context: ClassContext;
  onUpdateContext: (newCtx: Partial<ClassContext>) => void;
  onSaveDoc: (doc: SavedDocument) => void;
  lastPlan: SavedDocument | null;
  onSetLastPlan: (doc: SavedDocument | null) => void;
  onUpdateDoc?: (doc: SavedDocument) => void;
  currentUser?: User;
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  context,
  onUpdateContext,
  onSaveDoc,
  lastPlan,
  onSetLastPlan,
  onUpdateDoc,
  currentUser,
}) => {
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err' | 'info'; text: string } | null>(null);
  const [savedInLibrary, setSavedInLibrary] = useState(false);

  const ALL_SUBJECTS: SubjectName[] = [
    'Physics',
    'Mathematics',
    'Chemistry',
    'Biology',
    'English',
    'Kiswahili',
    'Geography',
    'History and Government',
  ];

  const allForms: FormGrade[] = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];
  
  // Filter subjects and forms based on teacher assignment (Admin gets all)
  const isTeacher = currentUser && currentUser.role === 'teacher';
  
  const assignedSubjectsList = isTeacher
    ? (currentUser?.assignedSubjects && currentUser.assignedSubjects.length > 0 
        ? currentUser.assignedSubjects 
        : (currentUser?.subjectSpecialty ? [currentUser.subjectSpecialty as SubjectName] : ALL_SUBJECTS))
    : ALL_SUBJECTS;

  const subjects: SubjectName[] = isTeacher 
    ? ALL_SUBJECTS.filter((s) => assignedSubjectsList.includes(s)) 
    : ALL_SUBJECTS;

  const assignedFormsList = currentUser?.assignedForms && currentUser.assignedForms.length > 0 
    ? currentUser.assignedForms 
    : allForms;

  const forms: FormGrade[] = isTeacher ? allForms.filter((f) => assignedFormsList.includes(f)) : allForms;

  // Auto sync context subject and form if current choice is not in assigned options
  useEffect(() => {
    if (subjects.length > 0 && !subjects.includes(context.subject)) {
      onUpdateContext({ subject: subjects[0] });
    }
    if (forms.length > 0 && !forms.includes(context.form)) {
      onUpdateContext({ form: forms[0] });
    }
  }, [currentUser?.id, subjects.join(','), forms.join(',')]);

  const durations = ['40 minutes', 'double lesson (80 minutes)'];

  const availableTopics = TOPICS_DATA[context.subject]?.[context.form] || [];

  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSub = e.target.value as SubjectName;
    const defaultTopic = TOPICS_DATA[newSub]?.[context.form]?.[0] || '';
    onUpdateContext({ subject: newSub, topic: defaultTopic, customTopic: '' });
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newForm = e.target.value as FormGrade;
    const defaultTopic = TOPICS_DATA[context.subject]?.[newForm]?.[0] || '';
    onUpdateContext({ form: newForm, topic: defaultTopic, customTopic: '' });
  };

  const handleTopicChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '__other__') {
      onUpdateContext({ topic: '__other__' });
    } else {
      onUpdateContext({ topic: val, customTopic: '' });
    }
  };

  const getActiveTopicName = () => {
    if (context.topic === '__other__') {
      return (context.customTopic || '').trim();
    }
    return context.topic;
  };

  const handleGenerate = async () => {
    const topicToUse = getActiveTopicName();
    if (!topicToUse) {
      setStatusMsg({ type: 'err', text: 'Please enter or select a topic first.' });
      return;
    }

    setLoading(true);
    setStatusMsg({ type: 'info', text: 'Generating CBC lesson plan...' });
    setSavedInLibrary(false);

    try {
      const res = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: context.subject,
          form: context.form,
          duration: context.duration,
          topic: topicToUse,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }

      const data = await res.json();
      const generatedText = data.text;

      const newPlanDoc: SavedDocument = {
        id: 'plan_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        type: 'Lesson plan',
        subject: context.subject,
        form: context.form,
        topic: topicToUse,
        duration: context.duration,
        text: generatedText,
        createdAt: Date.now(),
        authorId: currentUser?.id,
        authorName: currentUser?.name,
      };

      onSetLastPlan(newPlanDoc);
      setStatusMsg({ type: 'ok', text: 'Lesson plan generated! Review below, then save or download.' });
    } catch (err: any) {
      console.error(err);
      setStatusMsg({ type: 'err', text: err.message || 'Failed to generate lesson plan.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLibrary = () => {
    if (!lastPlan) return;
    onSaveDoc(lastPlan);
    setSavedInLibrary(true);
  };

  return (
    <section id="view-planner" className="flex flex-col gap-5">
      <div id="planner-header" className="viewhead">
        <p className="font-mono-custom text-xs tracking-widest uppercase text-sky-600 mb-1.5 font-semibold">
          Lesson planning
        </p>
        <h1 className="font-heading font-bold text-2xl md:text-3xl text-sky-950 mb-1.5 tracking-tight">
          Lesson planner
        </h1>
        <p className="sub text-sky-800/80 text-sm max-w-xl">
          Select a subject, form and topic to generate a CBC-aligned, classroom-ready lesson plan.
        </p>
      </div>

      {/* Class context form card (Light Ocean Bento style) */}
      <div id="planner-context-card" className="card bg-white border border-sky-200/80 rounded-2xl p-6 flex flex-col gap-5 shadow-md shadow-sky-900/5">
        <h3 className="font-heading font-semibold text-base text-sky-950 border-b border-sky-100 pb-3">
          Class context
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="field flex flex-col gap-1.5">
            <label htmlFor="ctxSubject" className="font-mono-custom text-xs uppercase text-sky-800 tracking-wider font-semibold">
              Subject
            </label>
            <select
              id="ctxSubject"
              value={context.subject}
              onChange={handleSubjectChange}
              className="bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors cursor-pointer"
            >
              {subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div className="field flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="ctxForm" className="font-mono-custom text-xs uppercase text-sky-800 tracking-wider font-semibold">
                Form / grade
              </label>
              {isTeacher && (
                <span className="font-mono-custom text-[10px] text-sky-600 bg-sky-100 border border-sky-200 px-2 py-0.5 rounded font-bold">
                  Assigned only
                </span>
              )}
            </div>
            <select
              id="ctxForm"
              value={context.form}
              onChange={handleFormChange}
              className="bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors cursor-pointer"
            >
              {forms.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div className="field flex flex-col gap-1.5">
            <label htmlFor="ctxDuration" className="font-mono-custom text-xs uppercase text-sky-800 tracking-wider font-semibold">
              Duration
            </label>
            <select
              id="ctxDuration"
              value={context.duration}
              onChange={(e) => onUpdateContext({ duration: e.target.value })}
              className="bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors cursor-pointer"
            >
              {durations.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field flex flex-col gap-1.5">
          <label htmlFor="ctxTopic" className="font-mono-custom text-xs uppercase text-sky-800 tracking-wider font-semibold">
            Topic
          </label>
          <select
            id="ctxTopic"
            value={context.topic}
            onChange={handleTopicChange}
            className="bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors cursor-pointer"
          >
            {availableTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
            <option value="__other__">Other (type your own topic)</option>
          </select>
        </div>

        {context.topic === '__other__' && (
          <div className="field flex flex-col gap-1.5 animate-fadeIn">
            <label htmlFor="customTopic" className="font-mono-custom text-xs uppercase text-sky-800 tracking-wider font-semibold">
              Custom topic title
            </label>
            <input
              type="text"
              id="customTopic"
              value={context.customTopic || ''}
              onChange={(e) => onUpdateContext({ customTopic: e.target.value })}
              placeholder="e.g. Photoelectric equation and work function"
              className="bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors"
            />
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            id="btn-generate-plan"
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-bold uppercase tracking-wider px-6 py-3 rounded-xl text-xs md:text-sm font-sans-custom transition-all shadow-md shadow-sky-600/20 border border-sky-500 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Generating plan...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate lesson plan</span>
              </>
            )}
          </button>
        </div>

        {statusMsg && (
          <div
            id="planner-status"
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

      {/* Generated output */}
      {lastPlan && (
        <WorksheetView
          doc={lastPlan}
          stampText="CBC ready"
          onSave={handleSaveToLibrary}
          onUpdateDoc={onUpdateDoc}
          isSaved={savedInLibrary}
        />
      )}
    </section>
  );
};
