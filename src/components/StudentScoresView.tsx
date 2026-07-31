import React, { useState } from 'react';
import { User, StudentRecord, StudentScoreRecord, FormGrade, SubjectName } from '../types';
import { 
  Award, 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  CheckCircle2, 
  TrendingUp,
  AlertCircle,
  GraduationCap,
  Trash2,
  Table,
  Download,
  LayoutGrid,
  Trophy
} from 'lucide-react';

interface StudentScoresViewProps {
  currentUser: User;
  students: StudentRecord[];
  scores: StudentScoreRecord[];
  onAddScore: (score: StudentScoreRecord) => void;
  onDeleteScore?: (scoreId: string) => void;
}

export const StudentScoresView: React.FC<StudentScoresViewProps> = ({
  currentUser,
  students,
  scores,
  onAddScore,
  onDeleteScore,
}) => {
  const [selectedForm, setSelectedForm] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'spreadsheet'>('cards');
  const [deletingScore, setDeletingScore] = useState<StudentScoreRecord | null>(null);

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

  const teacherAssignedSubjects = (currentUser.assignedSubjects && currentUser.assignedSubjects.length > 0)
    ? currentUser.assignedSubjects
    : (currentUser.subjectSpecialty ? [currentUser.subjectSpecialty as SubjectName] : ALL_SUBJECTS);

  const availableSubjects: SubjectName[] = currentUser.role === 'teacher'
    ? ALL_SUBJECTS.filter((s) => teacherAssignedSubjects.includes(s))
    : ALL_SUBJECTS;

  const teacherAssignedForms = (currentUser.role === 'teacher' && currentUser.assignedForms && currentUser.assignedForms.length > 0)
    ? currentUser.assignedForms
    : ['Form 1', 'Form 2', 'Form 3', 'Form 4'];

  const visibleStudents = currentUser.role === 'teacher'
    ? students.filter((s) => teacherAssignedForms.includes(s.form))
    : students;

  // Form state
  const [selectedStudentId, setSelectedStudentId] = useState<string>(visibleStudents[0]?.id || students[0]?.id || '');
  const [subject, setSubject] = useState<SubjectName>(availableSubjects[0] || 'Physics');
  const [form, setForm] = useState<FormGrade>('Form 1');
  const [assessmentTitle, setAssessmentTitle] = useState('');
  const [scoreNum, setScoreNum] = useState<number>(75);
  const [cbcRubric, setCbcRubric] = useState<
    'Exceeding Expectations' | 'Meeting Expectations' | 'Approaching Expectations' | 'Below Expectations'
  >('Meeting Expectations');
  const [remarks, setRemarks] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);

  const filteredScores = scores.filter((s) => {
    // If teacher, show ONLY scores evaluated/created by this teacher for assigned forms
    if (currentUser.role === 'teacher') {
      const isMyScore = (s.teacherId && s.teacherId === currentUser.id) || s.teacherName === currentUser.name;
      if (!isMyScore) return false;
      if (!teacherAssignedForms.includes(s.form)) return false;
    }
    const matchesForm = selectedForm === 'all' || s.form === selectedForm;
    const matchesSubject = selectedSubject === 'all' || s.subject === selectedSubject;
    const matchesSearch = s.studentName.toLowerCase().includes(search.toLowerCase()) ||
                          s.admNo.toLowerCase().includes(search.toLowerCase()) ||
                          s.assessmentTitle.toLowerCase().includes(search.toLowerCase());
    return matchesForm && matchesSubject && matchesSearch;
  });

  // Ranked scores from top to lowest
  const rankedScores = [...filteredScores].sort((a, b) => b.score - a.score);

  const hasLoggedScores = filteredScores.length > 0;

  const totalAssessmentsDisplay = hasLoggedScores ? `${filteredScores.length} Logged` : '-';
  const meanScoreDisplay = hasLoggedScores 
    ? `${(filteredScores.reduce((acc, s) => acc + s.score, 0) / filteredScores.length).toFixed(1)}%` 
    : '-';
  const trackedStudentsDisplay = hasLoggedScores 
    ? `${new Set(filteredScores.map((s) => s.studentId)).size} Tracked` 
    : '-';

  const handleOpenModal = () => {
    setShowAddModal(true);
    setAssessmentTitle('');
    setRemarks('');
    setModalError(null);
  };

  const handleScoreChange = (val: number) => {
    setScoreNum(val);
    if (val >= 80) setCbcRubric('Exceeding Expectations');
    else if (val >= 65) setCbcRubric('Meeting Expectations');
    else if (val >= 50) setCbcRubric('Approaching Expectations');
    else setCbcRubric('Below Expectations');
  };

  const handleSubmitScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessmentTitle.trim()) {
      setModalError('Please specify the title of the assessment/CAT.');
      return;
    }

    const std = students.find((s) => s.id === selectedStudentId);
    if (!std) {
      setModalError('Please select a valid student.');
      return;
    }

    const newRecord: StudentScoreRecord = {
      id: `scr-${Date.now()}`,
      studentId: std.id,
      studentName: std.name,
      admNo: std.admNo,
      form: std.form,
      subject,
      assessmentTitle: assessmentTitle.trim(),
      score: scoreNum,
      cbcRubric,
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      date: new Date().toISOString().split('T')[0],
      remarks: remarks.trim() || 'Recorded during term evaluation.',
    };

    onAddScore(newRecord);
    setShowAddModal(false);
  };

  const handleExportCSV = () => {
    if (rankedScores.length === 0) return;
    const headers = ['Rank', 'Student Name', 'Admission No', 'Form', 'Subject', 'Score (%)', 'CBC Rubric', 'Assessment Title', 'Evaluator', 'Date', 'Remarks'];
    const rows = rankedScores.map((s, idx) => [
      `Rank ${idx + 1}`,
      `"${s.studentName.replace(/"/g, '""')}"`,
      `"${s.admNo}"`,
      `"${s.form}"`,
      `"${s.subject}"`,
      s.score,
      `"${s.cbcRubric}"`,
      `"${s.assessmentTitle.replace(/"/g, '""')}"`,
      `"${s.teacherName}"`,
      `"${s.date}"`,
      `"${s.remarks.replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Student_Scores_Spreadsheet_Ranked_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getRubricBadge = (rubric: string) => {
    switch (rubric) {
      case 'Exceeding Expectations':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Meeting Expectations':
        return 'bg-sky-100 text-sky-800 border-sky-300';
      case 'Approaching Expectations':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      default:
        return 'bg-rose-100 text-rose-800 border-rose-300';
    }
  };

  return (
    <section id="view-student-scores" className="flex flex-col gap-6 animate-fadeIn">
      {/* View Header */}
      <div className="viewhead bg-white border border-sky-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono-custom text-xs uppercase tracking-widest text-sky-700 font-bold bg-sky-100 px-2.5 py-0.5 rounded-full border border-sky-200">
              CBC Academic Evaluation
            </span>
          </div>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-sky-950 tracking-tight">
            Student Scores & Competency Progress
          </h1>
          <p className="sub text-sky-800/80 text-sm max-w-2xl mt-1">
            Log continuous assessment test (CAT) scores, view top-to-lowest ranked spreadsheets, and manage student score records.
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md shadow-sky-600/20 border border-sky-500 cursor-pointer flex items-center gap-2 self-start md:self-center shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Log Student Assessment Score</span>
        </button>
      </div>

      {/* Summary Stats (Shows '-' when blank / no scores logged yet) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card bg-white border border-sky-200/80 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="block font-mono-custom text-xs uppercase text-sky-600 font-semibold">Total Assessments</span>
            <span className="font-heading font-bold text-2xl text-sky-950">{totalAssessmentsDisplay}</span>
          </div>
        </div>

        <div className="card bg-white border border-sky-200/80 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="block font-mono-custom text-xs uppercase text-emerald-600 font-semibold">Mean Class Score</span>
            <span className="font-heading font-bold text-2xl text-emerald-950">{meanScoreDisplay}</span>
          </div>
        </div>

        <div className="card bg-white border border-sky-200/80 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3 rounded-xl bg-purple-100 text-purple-700 border border-purple-200">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <span className="block font-mono-custom text-xs uppercase text-purple-600 font-semibold">Tracked Students</span>
            <span className="font-heading font-bold text-2xl text-purple-950">{trackedStudentsDisplay}</span>
          </div>
        </div>
      </div>

      {/* Toolbar: Filters & Spreadsheet Format View Switcher */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-sky-200/80 shadow-xs">
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-sky-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search student or exam title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-sky-50/50 border border-sky-200 rounded-xl pl-10 pr-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 font-sans-custom"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2">
            <span className="font-mono-custom text-xs text-sky-800 font-semibold">Form:</span>
            <select
              value={selectedForm}
              onChange={(e) => setSelectedForm(e.target.value)}
              className="bg-sky-50/50 border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="all">All Forms</option>
              <option value="Form 1">Form 1</option>
              <option value="Form 2">Form 2</option>
              <option value="Form 3">Form 3</option>
              <option value="Form 4">Form 4</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono-custom text-xs text-sky-800 font-semibold">Subject:</span>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="bg-sky-50/50 border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="all">All Subjects</option>
              <option value="Physics">Physics</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Biology">Biology</option>
              <option value="English">English</option>
              <option value="Kiswahili">Kiswahili</option>
              <option value="Geography">Geography</option>
              <option value="History and Government">History & Gov</option>
            </select>
          </div>

          {/* View Format Switcher */}
          <div className="flex items-center bg-sky-100/70 p-1 rounded-xl border border-sky-200/80">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-custom font-bold transition-all cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white text-sky-950 shadow-xs border border-sky-200'
                  : 'text-sky-700 hover:text-sky-950'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('spreadsheet')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-custom font-bold transition-all cursor-pointer ${
                viewMode === 'spreadsheet'
                  ? 'bg-white text-sky-950 shadow-xs border border-sky-200'
                  : 'text-sky-700 hover:text-sky-950'
              }`}
            >
              <Table className="w-3.5 h-3.5 text-sky-600" />
              <span>Ranked Spreadsheet</span>
            </button>
          </div>

          {/* CSV Export Button (Only active when teacher has logged scores) */}
          <button
            type="button"
            disabled={!hasLoggedScores}
            onClick={handleExportCSV}
            title={hasLoggedScores ? 'Export spreadsheet ranked top to lowest' : 'Fill student scores first to export spreadsheet'}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono-custom font-bold border transition-all ${
              hasLoggedScores
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 cursor-pointer shadow-xs'
                : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* SPREADSHEET FORMAT VIEW (Ranked Top to Lowest) */}
      {viewMode === 'spreadsheet' ? (
        <div className="bg-white border border-sky-200/80 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 bg-sky-50/80 border-b border-sky-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span className="font-heading font-bold text-sm text-sky-950">
                Ranked Score Spreadsheet (Top Score to Lowest)
              </span>
            </div>
            <span className="font-mono-custom text-xs text-sky-700 font-semibold">
              {rankedScores.length} Student Record(s)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans-custom">
              <thead>
                <tr className="bg-sky-100/60 border-b border-sky-200 text-sky-900 font-mono-custom text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4 font-bold text-center">Rank</th>
                  <th className="py-3 px-4 font-bold">Student Name</th>
                  <th className="py-3 px-4 font-bold">Adm No</th>
                  <th className="py-3 px-4 font-bold">Form & Subject</th>
                  <th className="py-3 px-4 font-bold">Assessment Title</th>
                  <th className="py-3 px-4 font-bold text-center">Score (%)</th>
                  <th className="py-3 px-4 font-bold">CBC Rubric</th>
                  <th className="py-3 px-4 font-bold">Evaluator</th>
                  <th className="py-3 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100 text-xs">
                {rankedScores.map((score, index) => {
                  const isTop3 = index < 3;
                  return (
                    <tr key={score.id} className="hover:bg-sky-50/60 transition-colors">
                      <td className="py-3 px-4 text-center font-mono-custom font-bold">
                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs ${
                          index === 0 ? 'bg-amber-100 text-amber-800 border border-amber-300 font-black' :
                          index === 1 ? 'bg-slate-200 text-slate-800 border border-slate-300 font-bold' :
                          index === 2 ? 'bg-amber-700/10 text-amber-900 border border-amber-700/30 font-bold' :
                          'bg-sky-50 text-sky-800'
                        }`}>
                          #{index + 1}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-bold text-sky-950">
                        {score.studentName}
                      </td>

                      <td className="py-3 px-4 font-mono-custom text-sky-800 font-semibold">
                        {score.admNo}
                      </td>

                      <td className="py-3 px-4 font-mono-custom text-sky-900">
                        <span className="font-bold">{score.form}</span> · {score.subject}
                      </td>

                      <td className="py-3 px-4 font-medium text-sky-900">
                        {score.assessmentTitle}
                      </td>

                      <td className="py-3 px-4 text-center font-mono-custom font-bold text-sm text-sky-950">
                        {score.score}%
                      </td>

                      <td className="py-3 px-4">
                        <span className={`font-mono-custom text-[10px] px-2.5 py-0.5 rounded-full border font-bold ${getRubricBadge(score.cbcRubric)}`}>
                          {score.cbcRubric}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-mono-custom text-sky-700 text-[11px]">
                        {score.teacherName}
                      </td>

                      <td className="py-3 px-4 text-right">
                        {onDeleteScore && (
                          <button
                            type="button"
                            onClick={() => setDeletingScore(score)}
                            title="Delete score record"
                            className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {rankedScores.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-sky-700 font-mono-custom text-xs">
                      Spreadsheet is empty. Log student score details using the button above to generate ranked spreadsheet automatically.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Scores Grid Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredScores.map((score) => {
            const studentObj = students.find((st) => st.id === score.studentId || st.admNo === score.admNo);
            const photoUrl = studentObj?.imageUrl;

            return (
              <div
                key={score.id}
                className="bg-white border border-sky-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-3 hover:border-sky-300 transition-all"
              >
                <div className="flex items-start justify-between gap-3 border-b border-sky-100 pb-3">
                  <div className="flex items-center gap-3">
                    {photoUrl ? (
                      <img
                        src={photoUrl}
                        alt={score.studentName}
                        className="w-11 h-11 rounded-full object-cover border-2 border-sky-200 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-sky-100 border-2 border-sky-200 text-sky-800 font-bold flex items-center justify-center shrink-0 font-mono-custom text-sm">
                        {score.studentName.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div>
                      <span className="font-mono-custom text-[11px] text-sky-700 font-bold uppercase block mb-0.5">
                        {score.form} · {score.subject}
                      </span>
                      <h3 className="font-heading font-bold text-base text-sky-950">
                        {score.studentName}
                      </h3>
                      <span className="font-mono-custom text-xs text-sky-700">{score.admNo}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <span className="font-heading font-bold text-2xl text-sky-950 block">
                      {score.score}%
                    </span>
                    <span className={`font-mono-custom text-[10px] px-2.5 py-0.5 rounded-full border font-bold uppercase ${getRubricBadge(score.cbcRubric)}`}>
                      {score.cbcRubric}
                    </span>
                  </div>
                </div>

                <div className="bg-sky-50/60 rounded-xl p-3 border border-sky-100 flex flex-col gap-1">
                  <span className="font-mono-custom text-xs font-bold text-sky-900">
                    {score.assessmentTitle}
                  </span>
                  <p className="text-xs text-sky-800/90 font-sans-custom">
                    "{score.remarks}"
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono-custom text-sky-700 pt-1 border-t border-sky-50">
                  <span>Evaluator: <b>{score.teacherName}</b></span>
                  <div className="flex items-center gap-3">
                    <span>Date: <b>{score.date}</b></span>
                    {onDeleteScore && (
                      <button
                        type="button"
                        onClick={() => setDeletingScore(score)}
                        title="Delete score record"
                        className="text-rose-600 hover:text-rose-800 p-1 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {filteredScores.length === 0 && (
            <div className="col-span-full bg-white border border-sky-200/80 rounded-2xl p-12 text-center text-sky-800/80">
              <Award className="w-10 h-10 text-sky-300 mx-auto mb-2" />
              <p className="font-heading font-bold text-sky-950">No student assessment scores found.</p>
              <p className="text-xs text-sky-700 mt-1">Click "Log Student Assessment Score" to record marks.</p>
            </div>
          )}
        </div>
      )}

      {/* LOG SCORE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-lg p-6 flex flex-col gap-5 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
                  <Award className="w-5 h-5 text-sky-600" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-sky-950">
                    Log Student Assessment Score
                  </h3>
                  <p className="text-xs text-sky-800/80">Record student mark out of 100 & CBC rubric assessment.</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-sky-400 hover:text-sky-800 p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitScore} className="flex flex-col gap-4">
              
              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Select Student (Assigned Classes Only)
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer font-sans-custom font-medium"
                >
                  {visibleStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.admNo}) — {s.form} {s.stream}
                    </option>
                  ))}
                </select>
                {visibleStudents.length === 0 && (
                  <p className="text-[11px] text-rose-600 font-mono-custom">
                    No students enrolled in your assigned classes.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Subject
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value as SubjectName)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    {availableSubjects.map((sub) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Score (out of 100)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={scoreNum}
                    onChange={(e) => handleScoreChange(parseInt(e.target.value) || 0)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom font-bold text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Assessment / CAT Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mid-Term 2 Physics Linear Motion CAT"
                  value={assessmentTitle}
                  onChange={(e) => setAssessmentTitle(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Auto-Computed CBC Rubric Level
                </label>
                <div className={`p-3 rounded-xl border text-xs font-mono-custom font-bold ${getRubricBadge(cbcRubric)}`}>
                  {cbcRubric} (Score: {scoreNum}%)
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Teacher Evaluation & Remarks
                </label>
                <textarea
                  rows={2}
                  placeholder="Feedback for student performance..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl p-3 text-xs text-sky-950 focus:outline-none focus:border-sky-500"
                />
              </div>

              {modalError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono-custom flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-sky-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-mono-custom text-sky-800 hover:text-sky-950 cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md shadow-sky-600/20 border border-sky-500 cursor-pointer"
                >
                  Save Assessment Score
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DELETE SCORE CONFIRMATION MODAL */}
      {deletingScore && (
        <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-rose-200 rounded-2xl w-full max-w-md p-6 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-rose-100 text-rose-700 border border-rose-200">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-sky-950">Delete Assessment Score</h3>
                <p className="text-xs font-mono-custom text-sky-700">{deletingScore.assessmentTitle}</p>
              </div>
            </div>

            <p className="text-xs text-sky-900 leading-relaxed bg-rose-50/50 p-3.5 rounded-xl border border-rose-100">
              Are you sure you want to permanently delete the score record for <b>{deletingScore.studentName}</b> ({deletingScore.score}%) in {deletingScore.subject}?
            </p>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-sky-100">
              <button
                type="button"
                onClick={() => setDeletingScore(null)}
                className="px-4 py-2 text-xs font-mono-custom text-sky-800 hover:text-sky-950 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeleteScore) {
                    onDeleteScore(deletingScore.id);
                  }
                  setDeletingScore(null);
                }}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-sm border border-rose-500 cursor-pointer"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
