import React, { useState, useEffect } from 'react';
import { SavedDocument } from '../types';
import { downloadDoc } from '../utils/download';
import { Download, BookmarkPlus, Copy, Check, Trash2, Printer, Pencil, Save, X, Eye } from 'lucide-react';

interface WorksheetViewProps {
  doc: SavedDocument | null;
  stampText?: string;
  onSave?: () => void;
  onDelete?: () => void;
  onUpdateDoc?: (updatedDoc: SavedDocument) => void;
  onDuplicateDoc?: (doc: SavedDocument) => void;
  isSaved?: boolean;
}

export const WorksheetView: React.FC<WorksheetViewProps> = ({
  doc,
  stampText = 'CBC ready',
  onSave,
  onDelete,
  onUpdateDoc,
  onDuplicateDoc,
  isSaved = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const [editTopic, setEditTopic] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (doc) {
      setEditText(doc.text);
      setEditTopic(doc.topic);
      setIsEditing(false);
    }
  }, [doc]);

  if (!doc) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(isEditing ? editText : doc.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveChanges = () => {
    const updated: SavedDocument = {
      ...doc,
      text: editText,
      topic: editTopic || doc.topic,
    };
    if (onUpdateDoc) {
      onUpdateDoc(updated);
    }
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handlePrint = () => {
    const printText = isEditing ? editText : doc.text;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>${doc.type} - ${editTopic || doc.topic}</title>
            <style>
              body { font-family: 'IBM Plex Mono', monospace, Arial, sans-serif; padding: 40px; color: #0f172a; line-height: 1.6; }
              h1 { font-size: 20px; border-bottom: 2px solid #0284c7; padding-bottom: 8px; margin-bottom: 12px; color: #0369a1; }
              .meta { color: #475569; font-size: 13px; margin-bottom: 24px; font-weight: 500; }
              pre { white-space: pre-wrap; font-family: inherit; font-size: 13px; }
            </style>
          </head>
          <body>
            <h1>${doc.type} — ${doc.subject} (${doc.form})</h1>
            <div class="meta">Topic: ${editTopic || doc.topic} ${doc.duration ? `| Duration: ${doc.duration}` : ''}</div>
            <pre>${printText}</pre>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const currentText = isEditing ? editText : doc.text;
  const wordCount = currentText.trim() ? currentText.trim().split(/\s+/).length : 0;

  return (
    <div id="worksheet-container" className="flex flex-col gap-3 my-4">
      <div 
        id={`worksheet-paper-${doc.id || 'current'}`}
        className="worksheet show relative bg-white text-sky-950 rounded-2xl overflow-hidden shadow-lg shadow-sky-900/10 border border-sky-200 flex flex-col"
      >
        {/* Ocean Blue Window Header */}
        <div className="h-11 bg-sky-900 text-white border-b border-sky-800 px-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-rose-400/80"></div>
              <div className="w-3 h-3 rounded-full bg-amber-400/80"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-400/80"></div>
            </div>
            <span className="ml-2 text-xs font-mono-custom text-sky-100 font-medium truncate">
              {doc.subject} · {doc.form} · {doc.type}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block font-mono-custom text-[11px] text-sky-200">
              {wordCount} words
            </span>

            <button
              id="btn-toggle-edit-mode"
              onClick={() => {
                if (isEditing) {
                  setEditText(doc.text);
                  setIsEditing(false);
                } else {
                  setEditText(doc.text);
                  setEditTopic(doc.topic);
                  setIsEditing(true);
                }
              }}
              className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg font-mono-custom transition-all cursor-pointer ${
                isEditing
                  ? 'bg-amber-500 text-white font-semibold hover:bg-amber-600'
                  : 'bg-white/20 text-white hover:bg-white/30 font-medium'
              }`}
            >
              {isEditing ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Cancel edit</span>
                </>
              ) : (
                <>
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit document</span>
                </>
              )}
            </button>

            <span 
              id="worksheet-stamp" 
              className="stamp font-mono-custom text-[10px] tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-white text-sky-900 font-bold select-none"
            >
              {stampText}
            </span>
          </div>
        </div>

        {/* Editable mode vs View mode */}
        {isEditing ? (
          <div className="p-4 md:p-6 flex flex-col gap-3 bg-sky-50/50">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between bg-white p-3.5 rounded-xl border border-sky-200 shadow-sm">
              <div className="flex-1 w-full">
                <label className="block text-[11px] font-mono-custom uppercase tracking-wider text-sky-800 mb-1 font-semibold">
                  Document Topic Title
                </label>
                <input
                  type="text"
                  value={editTopic}
                  onChange={(e) => setEditTopic(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-lg px-3 py-1.5 text-xs text-sky-950 focus:outline-none focus:border-sky-500 font-sans-custom font-semibold"
                />
              </div>
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  id="btn-save-edit-content"
                  onClick={handleSaveChanges}
                  className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs px-4 py-2 rounded-lg font-sans-custom transition-all shadow-md cursor-pointer border border-sky-500"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save changes</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono-custom uppercase tracking-wider text-sky-800 mb-1 font-semibold">
                Edit Content (Teacher Customization)
              </label>
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={16}
                className="w-full bg-white text-sky-950 font-mono-custom text-xs md:text-sm p-4 rounded-xl border border-sky-300 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 leading-relaxed resize-y shadow-inner"
                placeholder="Edit your CBC lesson plan or resource content..."
              />
            </div>
          </div>
        ) : (
          <div className="p-6 md:p-8 font-mono-custom text-xs md:text-sm leading-relaxed whitespace-pre-wrap max-h-[520px] overflow-y-auto bg-white text-sky-950 selection:bg-sky-200">
            {doc.text}
          </div>
        )}
      </div>

      {saveSuccess && (
        <div className="text-xs font-mono-custom text-sky-900 bg-sky-100 border border-sky-300 px-3.5 py-2 rounded-xl flex items-center gap-2 font-medium">
          <Check className="w-4 h-4 text-sky-700" />
          <span>Document content updated successfully!</span>
        </div>
      )}

      {/* Action Bar */}
      <div id="worksheet-action-bar" className="flex flex-wrap items-center gap-2.5">
        {onSave && !isSaved && (
          <button
            id="btn-save-to-library"
            onClick={onSave}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans-custom bg-white text-sky-900 border border-sky-200 rounded-xl hover:bg-sky-50 hover:border-sky-400 transition-all cursor-pointer shadow-sm font-medium"
          >
            <BookmarkPlus className="w-3.5 h-3.5 text-sky-600" />
            <span>Save to library</span>
          </button>
        )}

        {isSaved && (
          <span className="text-xs font-mono-custom text-sky-900 flex items-center gap-1.5 px-3 py-1.5 bg-sky-100 rounded-xl border border-sky-200 font-semibold">
            <Check className="w-3.5 h-3.5 text-sky-700" /> Saved in library
          </span>
        )}

        <button
          id="btn-edit-shortcut"
          onClick={() => setIsEditing(!isEditing)}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans-custom bg-white text-sky-900 border border-sky-200 rounded-xl hover:bg-sky-50 hover:border-sky-400 transition-all cursor-pointer shadow-sm font-medium"
        >
          <Pencil className="w-3.5 h-3.5 text-sky-600" />
          <span>{isEditing ? 'Viewing mode' : 'Edit text'}</span>
        </button>

        <button
          id="btn-download-word"
          onClick={() => downloadDoc(isEditing ? { ...doc, text: editText, topic: editTopic || doc.topic } : doc)}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans-custom bg-white text-sky-900 border border-sky-200 rounded-xl hover:bg-sky-50 hover:border-sky-400 transition-all cursor-pointer shadow-sm font-medium"
        >
          <Download className="w-3.5 h-3.5 text-sky-600" />
          <span>Download Word (.doc)</span>
        </button>

        <button
          id="btn-copy-worksheet"
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans-custom bg-white text-sky-900 border border-sky-200 rounded-xl hover:bg-sky-50 transition-all cursor-pointer shadow-sm font-medium"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-sky-700" />
              <span className="text-sky-700 font-semibold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-sky-600" />
              <span>Copy text</span>
            </>
          )}
        </button>

        <button
          id="btn-print-worksheet"
          onClick={handlePrint}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans-custom bg-white text-sky-900 border border-sky-200 rounded-xl hover:bg-sky-50 transition-all cursor-pointer shadow-sm font-medium"
        >
          <Printer className="w-3.5 h-3.5 text-sky-600" />
          <span>Print</span>
        </button>

        {onDuplicateDoc && (
          <button
            id="btn-duplicate-for-class"
            onClick={() => onDuplicateDoc(isEditing ? { ...doc, text: editText, topic: editTopic || doc.topic } : doc)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans-custom bg-purple-50 text-purple-900 border border-purple-200 rounded-xl hover:bg-purple-100 transition-all cursor-pointer shadow-sm font-semibold"
            title="Duplicate and adapt this document for another Subject or Form class"
          >
            <BookmarkPlus className="w-3.5 h-3.5 text-purple-600" />
            <span>Duplicate for another Class</span>
          </button>
        )}

        {onDelete && (
          <button
            id="btn-delete-doc"
            onClick={onDelete}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans-custom bg-white text-rose-600 border border-rose-200 rounded-xl hover:bg-rose-50 transition-all ml-auto cursor-pointer shadow-sm font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        )}
      </div>
    </div>
  );
};

