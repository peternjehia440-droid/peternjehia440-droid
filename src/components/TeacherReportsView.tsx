import React, { useState } from 'react';
import { User, SubjectName, FormGrade, TeacherReport } from '../types';
import { 
  ClipboardList, 
  Plus, 
  Send, 
  Filter, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  MessageSquare, 
  FileText, 
  User as UserIcon,
  X,
  AlertCircle,
  Sparkles
} from 'lucide-react';

interface TeacherReportsViewProps {
  currentUser: User;
  users: User[];
  reports: TeacherReport[];
  onAddReport: (report: TeacherReport) => void;
  onUpdateReport: (report: TeacherReport) => void;
}

export const TeacherReportsView: React.FC<TeacherReportsViewProps> = ({
  currentUser,
  users,
  reports,
  onAddReport,
  onUpdateReport,
}) => {
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [selectedTeacherFilter, setSelectedTeacherFilter] = useState<string>('all');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [reviewModalReport, setReviewModalReport] = useState<TeacherReport | null>(null);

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

  const isTeacher = currentUser.role === 'teacher';
  const teacherAssignedSubjects = (currentUser.assignedSubjects && currentUser.assignedSubjects.length > 0)
    ? currentUser.assignedSubjects
    : (currentUser.subjectSpecialty ? [currentUser.subjectSpecialty as SubjectName] : ALL_SUBJECTS);

  const availableSubjects: SubjectName[] = isTeacher
    ? ALL_SUBJECTS.filter((s) => teacherAssignedSubjects.includes(s))
    : ALL_SUBJECTS;

  const ALL_FORMS: FormGrade[] = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];
  const assignedFormsList = currentUser.assignedForms && currentUser.assignedForms.length > 0
    ? currentUser.assignedForms
    : ALL_FORMS;
  const availableForms: FormGrade[] = isTeacher
    ? ALL_FORMS.filter((f) => assignedFormsList.includes(f))
    : ALL_FORMS;

  // Submit report form state
  const [reportType, setReportType] = useState<TeacherReport['reportType']>('Weekly Syllabus Coverage');
  const [subject, setSubject] = useState<SubjectName>(availableSubjects[0] || 'Physics');
  const [form, setForm] = useState<FormGrade>(availableForms[0] || 'Form 1');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [keyChallenges, setKeyChallenges] = useState('');
  const [actionPlan, setActionPlan] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Admin feedback state inside modal
  const [adminStatus, setAdminStatus] = useState<'Pending Review' | 'Reviewed & Approved' | 'Requires Follow-up'>('Reviewed & Approved');
  const [adminFeedback, setAdminFeedback] = useState('');

  // Filtered reports
  const filteredReports = reports.filter((r) => {
    // If teacher, show only reports submitted by this teacher
    if (isTeacher && r.teacherId !== currentUser.id) return false;

    const matchesStatus = selectedStatusFilter === 'all' || r.status === selectedStatusFilter;
    const matchesTeacher = selectedTeacherFilter === 'all' || r.teacherId === selectedTeacherFilter;
    return matchesStatus && matchesTeacher;
  });

  const handleSubmitNewReport = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!title.trim()) {
      setSubmitError('Please enter a descriptive report title.');
      return;
    }
    if (!summary.trim()) {
      setSubmitError('Please enter the report summary / observations.');
      return;
    }

    const newReport: TeacherReport = {
      id: `rep-${Date.now()}`,
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      reportType,
      subject,
      form,
      title: title.trim(),
      summary: summary.trim(),
      keyChallenges: keyChallenges.trim() || undefined,
      actionPlan: actionPlan.trim() || undefined,
      dateSubmitted: new Date().toISOString().split('T')[0],
      timestamp: Date.now(),
      status: 'Pending Review',
    };

    onAddReport(newReport);
    setShowSubmitModal(false);

    // Reset form
    setTitle('');
    setSummary('');
    setKeyChallenges('');
    setActionPlan('');
  };

  const handleSaveAdminReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewModalReport) return;

    onUpdateReport({
      ...reviewModalReport,
      status: adminStatus,
      adminFeedback: adminFeedback.trim() || undefined,
    });

    setReviewModalReport(null);
  };

  const getStatusBadge = (status: TeacherReport['status']) => {
    switch (status) {
      case 'Reviewed & Approved':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Requires Follow-up':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      default:
        return 'bg-sky-100 text-sky-800 border-sky-300';
    }
  };

  const teachersList = users.filter((u) => u.role === 'teacher');

  return (
    <section id="view-teacher-reports" className="flex flex-col gap-6 animate-fadeIn">
      {/* View Header */}
      <div className="viewhead bg-white border border-sky-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono-custom text-xs uppercase tracking-widest text-sky-700 font-bold bg-sky-100 px-2.5 py-0.5 rounded-full border border-sky-200">
              Official Administration Reports
            </span>
          </div>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-sky-950 tracking-tight">
            {isTeacher ? 'Submit Teacher Reports to Admin' : 'Teacher Submissions & Administrative Review'}
          </h1>
          <p className="sub text-sky-800/80 text-sm max-w-2xl mt-1">
            {isTeacher 
              ? 'Submit weekly syllabus progress, student performance reviews, lab equipment requisitions, or term summary reports directly to school management.'
              : 'Review submitted reports from teaching staff, provide administrative feedback, and track follow-up action items.'}
          </p>
        </div>

        {isTeacher && (
          <button
            onClick={() => setShowSubmitModal(true)}
            className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md shadow-sky-600/20 border border-sky-500 cursor-pointer flex items-center gap-2 self-start md:self-center shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Submit New Report</span>
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-sky-200/80 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-sky-500 shrink-0" />
            <span className="font-mono-custom text-xs text-sky-800 font-semibold">Status:</span>
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="bg-sky-50/50 border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Reviewed & Approved">Reviewed & Approved</option>
              <option value="Requires Follow-up">Requires Follow-up</option>
            </select>
          </div>

          {!isTeacher && (
            <div className="flex items-center gap-2">
              <span className="font-mono-custom text-xs text-sky-800 font-semibold">Teacher:</span>
              <select
                value={selectedTeacherFilter}
                onChange={(e) => setSelectedTeacherFilter(e.target.value)}
                className="bg-sky-50/50 border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
              >
                <option value="all">All Teachers</option>
                {teachersList.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="font-mono-custom text-xs text-sky-700">
          Showing <b>{filteredReports.length}</b> report(s)
        </div>
      </div>

      {/* Reports List */}
      <div className="flex flex-col gap-4">
        {filteredReports.map((rep) => (
          <div
            key={rep.id}
            className="bg-white border border-sky-200/80 rounded-2xl p-6 shadow-sm flex flex-col gap-4 hover:border-sky-300 transition-all"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sky-100 pb-3">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-mono-custom text-xs font-bold bg-sky-100 text-sky-800 px-3 py-1 rounded-full border border-sky-200">
                  {rep.reportType}
                </span>
                <span className="font-mono-custom text-xs font-bold bg-sky-50 text-sky-900 px-2.5 py-1 rounded-md border border-sky-200">
                  {rep.subject} · {rep.form}
                </span>
                <span className={`font-mono-custom text-xs font-bold px-3 py-1 rounded-full border ${getStatusBadge(rep.status)}`}>
                  {rep.status}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono-custom text-sky-700">
                <span>By: <b>{rep.teacherName}</b></span>
                <span>·</span>
                <span>Date: <b>{rep.dateSubmitted}</b></span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <h3 className="font-heading font-bold text-lg text-sky-950">{rep.title}</h3>
              <p className="text-sm text-sky-900/90 font-sans-custom leading-relaxed whitespace-pre-line">
                {rep.summary}
              </p>
            </div>

            {rep.keyChallenges && (
              <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-3.5 flex flex-col gap-1">
                <span className="font-mono-custom text-xs font-bold text-amber-900 uppercase tracking-wider">
                  ⚠️ Key Challenges / Bottlenecks
                </span>
                <p className="text-xs text-amber-950">{rep.keyChallenges}</p>
              </div>
            )}

            {rep.actionPlan && (
              <div className="bg-sky-50/60 border border-sky-200/80 rounded-xl p-3.5 flex flex-col gap-1">
                <span className="font-mono-custom text-xs font-bold text-sky-900 uppercase tracking-wider">
                  💡 Proposed Action Plan / Next Steps
                </span>
                <p className="text-xs text-sky-950">{rep.actionPlan}</p>
              </div>
            )}

            {rep.adminFeedback && (
              <div className="bg-purple-50/70 border border-purple-200 rounded-xl p-4 flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-purple-600" />
                  <span className="font-mono-custom text-xs font-bold text-purple-900 uppercase tracking-wider">
                    Administrative Review Feedback
                  </span>
                </div>
                <p className="text-xs text-purple-950 font-sans-custom">"{rep.adminFeedback}"</p>
              </div>
            )}

            {/* Admin action button */}
            {!isTeacher && (
              <div className="flex justify-end border-t border-sky-100 pt-3">
                <button
                  onClick={() => {
                    setReviewModalReport(rep);
                    setAdminStatus(rep.status);
                    setAdminFeedback(rep.adminFeedback || '');
                  }}
                  className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Review & Respond to Teacher</span>
                </button>
              </div>
            )}
          </div>
        ))}

        {filteredReports.length === 0 && (
          <div className="bg-white border border-sky-200/80 rounded-2xl p-12 text-center text-sky-800/80">
            <ClipboardList className="w-10 h-10 text-sky-300 mx-auto mb-2" />
            <p className="font-heading font-bold text-sky-950">No reports submitted under this filter.</p>
            {isTeacher && (
              <p className="text-xs text-sky-700 mt-1">Click "Submit New Report" to send an official update to the Admin.</p>
            )}
          </div>
        )}
      </div>

      {/* TEACHER SUBMIT REPORT MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-xl p-6 flex flex-col gap-5 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
                  <ClipboardList className="w-5 h-5 text-sky-600" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-sky-950">
                    Submit Teacher Report to Management
                  </h3>
                  <p className="text-xs text-sky-800/80">Submit official updates, requisitions, or syllabus logs.</p>
                </div>
              </div>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="text-sky-400 hover:text-sky-800 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitNewReport} className="flex flex-col gap-4">
              
              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Report Category / Type
                </label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value as TeacherReport['reportType'])}
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
                >
                  <option value="Weekly Syllabus Coverage">Weekly Syllabus Coverage</option>
                  <option value="Class Performance & Conduct">Class Performance & Conduct</option>
                  <option value="Special Needs & Intervention">Special Needs & Intervention</option>
                  <option value="Lab & Learning Material Requisition">Lab & Learning Material Requisition</option>
                  <option value="Termly Progress Summary">Termly Progress Summary</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Assigned Subject
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value as SubjectName)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    {availableSubjects.map((sub) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Form / Grade
                  </label>
                  <select
                    value={form}
                    onChange={(e) => setForm(e.target.value as FormGrade)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    {availableForms.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Report Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Week 4 Physics Optics Syllabus Completion & Lab Requisition"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-xs text-sky-950 focus:outline-none focus:border-sky-500 font-medium"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Detailed Report & Observations
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Summarize teaching progress, student participation, competencies covered, or specific requests..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl p-3.5 text-xs text-sky-950 focus:outline-none focus:border-sky-500 font-sans-custom"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-amber-800 font-semibold tracking-wider">
                  Key Challenges / Shortages (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Shortage of ray boxes in Physics Lab B..."
                  value={keyChallenges}
                  onChange={(e) => setKeyChallenges(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Proposed Action Plan (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Combine Form 3 East and West for afternoon optics practicals..."
                  value={actionPlan}
                  onChange={(e) => setActionPlan(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500"
                />
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono-custom flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-sky-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 text-xs font-mono-custom text-sky-800 hover:text-sky-950 cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md shadow-sky-600/20 border border-sky-500 cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Report to Admin</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ADMIN REVIEW MODAL */}
      {reviewModalReport && (
        <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-lg p-6 flex flex-col gap-5 shadow-2xl animate-fadeIn">
            
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div>
                <h3 className="font-heading font-bold text-lg text-sky-950">
                  Review Teacher Report
                </h3>
                <p className="text-xs text-sky-800/80">Submitted by {reviewModalReport.teacherName} on {reviewModalReport.dateSubmitted}</p>
              </div>
              <button
                onClick={() => setReviewModalReport(null)}
                className="text-sky-400 hover:text-sky-800 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdminReview} className="flex flex-col gap-4">
              
              <div className="bg-sky-50/60 p-3.5 rounded-xl border border-sky-100 flex flex-col gap-1 text-xs">
                <span className="font-bold text-sky-950">{reviewModalReport.title}</span>
                <span className="text-sky-800 font-mono-custom">{reviewModalReport.subject} · {reviewModalReport.form}</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Update Review Status
                </label>
                <select
                  value={adminStatus}
                  onChange={(e) => setAdminStatus(e.target.value as any)}
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
                >
                  <option value="Reviewed & Approved">Reviewed & Approved ✅</option>
                  <option value="Requires Follow-up">Requires Follow-up ⚠️</option>
                  <option value="Pending Review">Pending Review ⏳</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Administrative Feedback / Instructions for Teacher
                </label>
                <textarea
                  rows={3}
                  placeholder="Write administrative response (e.g. Lab Ray boxes approved for procurement; please liaise with Bursar)..."
                  value={adminFeedback}
                  onChange={(e) => setAdminFeedback(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl p-3 text-xs text-sky-950 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-sky-100 pt-3">
                <button
                  type="button"
                  onClick={() => setReviewModalReport(null)}
                  className="px-4 py-2 text-xs font-mono-custom text-sky-800 hover:text-sky-950 cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md shadow-sky-600/20 border border-sky-500 cursor-pointer"
                >
                  Save Review & Feedback
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </section>
  );
};
