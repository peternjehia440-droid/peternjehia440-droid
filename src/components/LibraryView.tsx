import React, { useState } from 'react';
import { SavedDocument, ResourceType, User, SubjectName, FormGrade } from '../types';
import { timeAgo } from '../utils/download';
import { WorksheetView } from './WorksheetView';
import { Search, Filter, Trash2, Library, BookOpen, UserCheck, ShieldCheck, Copy, BookmarkPlus, X, CheckCircle2 } from 'lucide-react';

interface LibraryViewProps {
  documents: SavedDocument[];
  onDeleteDoc: (id: string) => void;
  openDoc: SavedDocument | null;
  onSelectDoc: (doc: SavedDocument | null) => void;
  onSaveDoc?: (doc: SavedDocument) => void;
  onUpdateDoc?: (updatedDoc: SavedDocument) => void;
  currentUser?: User | null;
}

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

const ALL_FORMS: FormGrade[] = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];

export const LibraryView: React.FC<LibraryViewProps> = ({
  documents,
  onDeleteDoc,
  openDoc,
  onSelectDoc,
  onSaveDoc,
  onUpdateDoc,
  currentUser,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [selectedFormFilter, setSelectedFormFilter] = useState<string>('all');
  const [selectedAuthorId, setSelectedAuthorId] = useState<string>('all');

  // Duplication modal state
  const [duplicatingDoc, setDuplicatingDoc] = useState<SavedDocument | null>(null);
  const [dupSubject, setDupSubject] = useState<SubjectName>('Physics');
  const [dupForm, setDupForm] = useState<FormGrade>('Form 1');
  const [dupTopic, setDupTopic] = useState('');
  const [dupNotice, setDupNotice] = useState<string | null>(null);

  const isTeacher = currentUser?.role === 'teacher';

  // Strict Per-Teacher Library Scope:
  // If user is a teacher, show ONLY documents created by this specific teacher (matching authorId)
  const userAccessibleDocs = isTeacher
    ? documents.filter((d) => d.authorId === currentUser?.id)
    : documents;

  const filterOptions: Array<{ label: string; value: string }> = [
    { label: 'All types', value: '' },
    { label: 'Lesson plans', value: 'Lesson plan' },
    { label: 'Student notes', value: 'Student notes' },
    { label: 'Teacher notes', value: 'Teacher notes' },
    { label: 'Worksheets', value: 'Worksheet' },
    { label: 'Homework', value: 'Homework' },
    { label: 'Quizzes', value: 'Quiz' },
    { label: 'Exam questions', value: 'Exam questions' },
    { label: 'Practicals', value: 'Practical / experiment' },
    { label: 'Revision summaries', value: 'Revision summary' },
  ];

  const filteredDocs = userAccessibleDocs.filter((d) => {
    const matchesFilter = !filterType || d.type === filterType;
    const matchesSubject = selectedSubjectFilter === 'all' || d.subject === selectedSubjectFilter;
    const matchesForm = selectedFormFilter === 'all' || d.form === selectedFormFilter;
    const matchesAuthor = selectedAuthorId === 'all' || d.authorId === selectedAuthorId;
    const haystack = `${d.subject} ${d.form} ${d.topic} ${d.type} ${d.authorName || ''}`.toLowerCase();
    const matchesSearch = !searchTerm || haystack.includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSubject && matchesForm && matchesAuthor && matchesSearch;
  });

  const handleDeleteCurrent = () => {
    if (!openDoc) return;
    onDeleteDoc(openDoc.id);
    onSelectDoc(null);
  };

  const handleOpenDuplicateModal = (doc: SavedDocument) => {
    setDuplicatingDoc(doc);
    setDupSubject(doc.subject as SubjectName || 'Physics');
    setDupForm(doc.form as FormGrade || 'Form 1');
    setDupTopic(`${doc.topic} (Adapted)`);
  };

  const handleConfirmDuplicate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!duplicatingDoc || !onSaveDoc) return;

    const newDoc: SavedDocument = {
      id: `doc-${Date.now()}`,
      subject: dupSubject,
      form: dupForm,
      topic: dupTopic.trim() || duplicatingDoc.topic,
      type: duplicatingDoc.type,
      text: duplicatingDoc.text,
      createdAt: Date.now(),
      duration: duplicatingDoc.duration,
      authorId: currentUser?.id,
      authorName: currentUser?.name,
    };

    onSaveDoc(newDoc);
    setDuplicatingDoc(null);

    setDupNotice(`Duplicated and saved copy for "${dupSubject} ${dupForm}" to your library!`);
    setTimeout(() => setDupNotice(null), 4500);
  };

  return (
    <section id="view-library" className="flex flex-col gap-5">
      <div id="library-header" className="viewhead flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono-custom text-xs tracking-widest uppercase text-sky-600 font-semibold">
              Document management
            </span>
            {isTeacher ? (
              <span className="font-mono-custom text-xs bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                Personal Library ({currentUser?.name})
              </span>
            ) : (
              <span className="font-mono-custom text-xs bg-purple-100 text-purple-900 border border-purple-300 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                Master Admin Library
              </span>
            )}
          </div>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-sky-950 tracking-tight">
            Library
          </h1>
          <p className="sub text-sky-800/80 text-sm max-w-xl">
            {isTeacher
              ? `Your private document repository. Only lesson plans and resources created by ${currentUser?.name} appear here.`
              : 'Master document repository. Administrators can view, filter, and review all documents created by all teachers across the school.'}
          </p>
        </div>
      </div>

      {dupNotice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono-custom flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{dupNotice}</span>
        </div>
      )}

      {/* Filter and search bar (Light Ocean Bento Card) */}
      <div id="library-controls" className="card bg-white border border-sky-200/80 rounded-2xl p-5 shadow-md shadow-sky-900/5 flex flex-col gap-4">
        <div className={`grid grid-cols-1 md:grid-cols-4 gap-3`}>
          <div className="md:col-span-2 flex flex-col gap-1.5">
            <label htmlFor="librarySearch" className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
              Search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-sky-600 absolute left-3.5 top-3" />
              <input
                type="text"
                id="librarySearch"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by topic, subject, or type..."
                className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="libraryFilter" className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
              Filter by type
            </label>
            <div className="relative">
              <Filter className="w-4 h-4 text-sky-600 absolute left-3.5 top-3 pointer-events-none" />
              <select
                id="libraryFilter"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors cursor-pointer"
              >
                {filterOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="subjectFilter" className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
              Filter by Subject
            </label>
            <select
              id="subjectFilter"
              value={selectedSubjectFilter}
              onChange={(e) => setSelectedSubjectFilter(e.target.value)}
              className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="all">All Subjects</option>
              {ALL_SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-sky-100">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="formFilter" className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
              Filter by Form Grade
            </label>
            <select
              id="formFilter"
              value={selectedFormFilter}
              onChange={(e) => setSelectedFormFilter(e.target.value)}
              className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="all">All Forms (Form 1 - Form 4)</option>
              {ALL_FORMS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          {!isTeacher && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="authorFilter" className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                Filter by Teacher
              </label>
              <select
                id="authorFilter"
                value={selectedAuthorId}
                onChange={(e) => setSelectedAuthorId(e.target.value)}
                className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
              >
                <option value="all">All Teachers</option>
                {Array.from(
                  new Set(
                    documents
                      .map((d) => d.authorName)
                      .filter(Boolean)
                  )
                ).map((name) => {
                  const docMatch = documents.find((d) => d.authorName === name);
                  return (
                    <option key={docMatch?.authorId || name} value={docMatch?.authorId || 'all'}>
                      {name}
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Saved Documents List */}
      <div id="library-list-card" className="card bg-white border border-sky-200/80 rounded-2xl p-6 flex flex-col gap-4 shadow-md shadow-sky-900/5">
        <div className="flex items-center justify-between border-b border-sky-100 pb-3">
          <h3 className="font-heading font-semibold text-base text-sky-950">
            {isTeacher ? `${currentUser?.name}'s saved documents` : 'School saved documents'} ({filteredDocs.length})
          </h3>
          {searchTerm || filterType || selectedAuthorId !== 'all' ? (
            <button
              id="btn-clear-filters"
              onClick={() => {
                setSearchTerm('');
                setFilterType('');
                setSelectedAuthorId('all');
              }}
              className="text-xs text-sky-700 hover:text-sky-900 hover:underline font-mono-custom font-semibold cursor-pointer"
            >
              Clear filters
            </button>
          ) : null}
        </div>

        {filteredDocs.length === 0 ? (
          <div className="empty text-sky-700/70 text-xs md:text-sm italic p-8 text-center border border-dashed border-sky-200 rounded-xl bg-sky-50/40">
            {userAccessibleDocs.length === 0
              ? 'You have not saved any documents yet — generate a lesson plan or resource and click Save.'
              : 'No matching documents found.'}
          </div>
        ) : (
          <div className="doclist flex flex-col gap-2.5">
            {filteredDocs.map((doc) => {
              const isSelected = openDoc?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  id={`library-doc-row-${doc.id}`}
                  onClick={() => onSelectDoc(doc)}
                  className={`docrow flex items-center gap-3 p-3.5 rounded-xl cursor-pointer border transition-all ${
                    isSelected
                      ? 'bg-sky-100/90 border-sky-400 shadow-sm text-sky-950 font-semibold'
                      : 'bg-sky-50/40 border-sky-100 hover:border-sky-300 hover:bg-sky-100/40 text-sky-900'
                  }`}
                >
                  <span className="doctype font-mono-custom text-[10px] uppercase tracking-wider text-sky-700 bg-sky-100 border border-sky-200 px-2.5 py-0.5 rounded-full font-bold shrink-0">
                    {doc.type}
                  </span>
                  <span className="doctitle flex-1 min-w-0 font-sans-custom text-xs md:text-sm text-sky-950 truncate font-medium">
                    {doc.subject} · {doc.form} · {doc.topic}
                  </span>
                  {!isTeacher && doc.authorName && (
                    <span className="font-mono-custom text-[11px] text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md shrink-0">
                      By {doc.authorName}
                    </span>
                  )}

                  {onSaveDoc && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenDuplicateModal(doc);
                      }}
                      title="Duplicate & adapt this document for another Subject or Class"
                      className="px-2.5 py-1 text-[11px] font-mono-custom text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg transition-colors cursor-pointer shrink-0 font-semibold flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3 text-purple-600" />
                      <span>Duplicate</span>
                    </button>
                  )}

                  <span className="docmeta text-sky-700/70 text-xs shrink-0 font-mono-custom">
                    {timeAgo(doc.createdAt)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected document preview */}
      {openDoc && (
        <div id="library-preview-section" className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-sky-800 font-mono-custom text-xs">
            <span>Viewing: {openDoc.type} — {openDoc.topic} {openDoc.authorName ? `(Created by ${openDoc.authorName})` : ''}</span>
            <button
              onClick={() => onSelectDoc(null)}
              className="text-sky-700 hover:text-sky-900 hover:underline cursor-pointer font-semibold"
            >
              Close preview
            </button>
          </div>
          <WorksheetView
            doc={openDoc}
            stampText="Saved"
            onDelete={handleDeleteCurrent}
            onUpdateDoc={onUpdateDoc}
            onDuplicateDoc={handleOpenDuplicateModal}
            isSaved={true}
          />
        </div>
      )}

      {/* DUPLICATE DOCUMENT MODAL */}
      {duplicatingDoc && (
        <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-lg p-6 flex flex-col gap-5 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700 border border-purple-200">
                  <BookmarkPlus className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-sky-950">
                    Duplicate & Adapt for Another Class
                  </h3>
                  <p className="text-xs text-sky-800/80">
                    Reuse content across subjects or form grades without regenerating.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDuplicatingDoc(null)}
                className="text-sky-400 hover:text-sky-800 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Original Document Summary Badge */}
            <div className="bg-sky-50/70 border border-sky-200/80 rounded-xl p-3.5 flex flex-col gap-1">
              <span className="font-mono-custom text-[11px] uppercase tracking-wider text-sky-700 font-bold">
                Source Document: {duplicatingDoc.type}
              </span>
              <span className="text-xs text-sky-950 font-medium">
                {duplicatingDoc.subject} · {duplicatingDoc.form} · {duplicatingDoc.topic}
              </span>
            </div>

            <form onSubmit={handleConfirmDuplicate} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Target Subject
                  </label>
                  <select
                    value={dupSubject}
                    onChange={(e) => setDupSubject(e.target.value as SubjectName)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer font-sans-custom font-medium"
                  >
                    {ALL_SUBJECTS.map((sub) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Target Form Grade
                  </label>
                  <select
                    value={dupForm}
                    onChange={(e) => setDupForm(e.target.value as FormGrade)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer font-sans-custom font-medium"
                  >
                    {ALL_FORMS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  New Topic Title
                </label>
                <input
                  type="text"
                  required
                  value={dupTopic}
                  onChange={(e) => setDupTopic(e.target.value)}
                  placeholder="e.g. Newton's Laws - Class Revision"
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 font-sans-custom"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-sky-100 pt-3 mt-1">
                <button
                  type="button"
                  onClick={() => setDuplicatingDoc(null)}
                  className="px-4 py-2 text-xs font-mono-custom text-sky-800 hover:text-sky-950 cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md shadow-purple-600/20 border border-purple-500 cursor-pointer flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Save Duplicate Copy</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
