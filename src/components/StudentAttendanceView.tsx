import React, { useState } from 'react';
import { User, StudentRecord, LessonAttendance, FormGrade, SubjectName } from '../types';
import { 
  UserCheck, 
  UserX, 
  Plus, 
  Calendar, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Clock,
  BookOpen,
  FileText,
  AlertCircle,
  Users
} from 'lucide-react';
import { timeAgo } from '../utils/download';

interface StudentAttendanceViewProps {
  currentUser: User;
  users: User[];
  students: StudentRecord[];
  attendanceLogs: LessonAttendance[];
  onAddAttendance: (log: LessonAttendance) => void;
}

export const StudentAttendanceView: React.FC<StudentAttendanceViewProps> = ({
  currentUser,
  users,
  students,
  attendanceLogs,
  onAddAttendance,
}) => {
  const [selectedForm, setSelectedForm] = useState<string>('all');
  const [selectedTeacher, setSelectedTeacher] = useState<string>('all');
  const [showMarkModal, setShowMarkModal] = useState(false);

  // Subject filtering based on teacher assignment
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

  const ALL_FORMS: FormGrade[] = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];
  const isTeacher = currentUser.role === 'teacher';
  const assignedFormsList = currentUser.assignedForms && currentUser.assignedForms.length > 0
    ? currentUser.assignedForms
    : ALL_FORMS;
  const availableForms: FormGrade[] = isTeacher
    ? ALL_FORMS.filter((f) => assignedFormsList.includes(f))
    : ALL_FORMS;

  // New attendance mark form state
  const [subject, setSubject] = useState<SubjectName>(availableSubjects[0] || 'Physics');
  const [form, setForm] = useState<FormGrade>(availableForms[0] || 'Form 1');
  const [lessonTopic, setLessonTopic] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [studentStatusMap, setStudentStatusMap] = useState<Record<string, 'present' | 'absent'>>({});
  const [absenceNotesMap, setAbsenceNotesMap] = useState<Record<string, string>>({});
  const [lessonNotes, setLessonNotes] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);

  const teachers = users.filter((u) => u.role === 'teacher');

  const filteredLogs = attendanceLogs.filter((log) => {
    const matchesForm = selectedForm === 'all' || log.form === selectedForm;
    const matchesTeacher = selectedTeacher === 'all' || log.teacherId === selectedTeacher;
    return matchesForm && matchesTeacher;
  });

  const handleOpenMarkModal = () => {
    setShowMarkModal(true);
    setLessonTopic('');
    setModalError(null);
    // Default all students in form to 'present'
    const initialMap: Record<string, 'present' | 'absent'> = {};
    students.forEach((s) => {
      initialMap[s.id] = 'present';
    });
    setStudentStatusMap(initialMap);
  };

  const formStudents = students.filter((s) => s.form === form && (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)');

  const handleToggleStudentStatus = (studentId: string) => {
    setStudentStatusMap((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === 'absent' ? 'present' : 'absent',
    }));
  };

  const handleAbsenceNoteChange = (studentId: string, note: string) => {
    setAbsenceNotesMap((prev) => ({ ...prev, [studentId]: note }));
  };

  const handleSubmitAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonTopic.trim()) {
      setModalError('Please enter the lesson topic taught.');
      return;
    }

    const presentList: string[] = [];
    const absentList: string[] = [];

    formStudents.forEach((std) => {
      const isPresent = studentStatusMap[std.id] !== 'absent';
      const label = `${std.name} (${std.admNo})`;
      if (isPresent) {
        presentList.push(label);
      } else {
        const note = absenceNotesMap[std.id] ? ` - ${absenceNotesMap[std.id]}` : '';
        absentList.push(`${label}${note}`);
      }
    });

    const newLog: LessonAttendance = {
      id: `att-${Date.now()}`,
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      subject,
      form,
      lessonTopic: lessonTopic.trim(),
      date: attendanceDate,
      presentCount: presentList.length,
      absentCount: absentList.length,
      presentStudents: presentList,
      absentStudents: absentList,
      notes: lessonNotes.trim(),
      timestamp: Date.now(),
    };

    onAddAttendance(newLog);
    setShowMarkModal(false);
  };

  return (
    <section id="view-student-attendance" className="flex flex-col gap-6 animate-fadeIn">
      {/* View Header */}
      <div className="viewhead bg-white border border-sky-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono-custom text-xs uppercase tracking-widest text-sky-700 font-bold bg-sky-100 px-2.5 py-0.5 rounded-full border border-sky-200">
              Lesson Attendance Registry
            </span>
          </div>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-sky-950 tracking-tight">
            Students in Teacher Lessons (Present & Absent)
          </h1>
          <p className="sub text-sky-800/80 text-sm max-w-2xl mt-1">
            Track student attendance rosters for every lesson. View present student counts, absent student notes, and mark daily class logs.
          </p>
        </div>

        <button
          onClick={handleOpenMarkModal}
          className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md shadow-sky-600/20 border border-sky-500 cursor-pointer flex items-center gap-2 self-start md:self-center shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Mark Lesson Attendance</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-sky-200/80 shadow-xs">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-sky-500 shrink-0" />
          <span className="font-mono-custom text-xs text-sky-800 font-semibold">Filter Form:</span>
          <select
            value={selectedForm}
            onChange={(e) => setSelectedForm(e.target.value)}
            className="bg-sky-50/50 border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value="all">All Forms (1-4)</option>
            <option value="Form 1">Form 1</option>
            <option value="Form 2">Form 2</option>
            <option value="Form 3">Form 3</option>
            <option value="Form 4">Form 4</option>
          </select>
        </div>

        {currentUser.role === 'admin' && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="font-mono-custom text-xs text-sky-800 font-semibold">Teacher:</span>
            <select
              value={selectedTeacher}
              onChange={(e) => setSelectedTeacher(e.target.value)}
              className="bg-sky-50/50 border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="all">All Teachers</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.name} ({t.subjectSpecialty})</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Attendance Logs List */}
      <div className="flex flex-col gap-4">
        {filteredLogs.map((log) => (
          <div
            key={log.id}
            className="bg-white border border-sky-200/80 rounded-2xl p-6 shadow-sm flex flex-col gap-4"
          >
            {/* Header line */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sky-100 pb-3">
              <div className="flex items-center gap-3">
                <span className="font-mono-custom text-xs font-bold bg-sky-100 text-sky-800 px-3 py-1 rounded-full border border-sky-200">
                  {log.form} · {log.subject}
                </span>
                <h3 className="font-heading font-bold text-base text-sky-950">
                  {log.lessonTopic}
                </h3>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono-custom text-sky-700">
                <span>Teacher: <b>{log.teacherName}</b></span>
                <span>·</span>
                <span>Date: <b>{log.date}</b></span>
              </div>
            </div>

            {/* Present vs Absent Count Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* PRESENT STUDENTS LIST */}
              <div className="bg-emerald-50/50 border border-emerald-200/80 rounded-xl p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2">
                  <div className="flex items-center gap-2 text-emerald-900 font-heading font-bold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Present Students ({log.presentCount})</span>
                  </div>
                  <span className="font-mono-custom text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold uppercase">
                    In Class
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {log.presentStudents.map((name, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 font-mono-custom text-xs bg-white text-emerald-950 border border-emerald-200 px-2.5 py-1 rounded-lg shadow-2xs font-medium"
                    >
                      <UserCheck className="w-3 h-3 text-emerald-600" />
                      {name}
                    </span>
                  ))}
                  {log.presentStudents.length === 0 && (
                    <span className="text-xs text-sky-600 italic">No students recorded present.</span>
                  )}
                </div>
              </div>

              {/* ABSENT STUDENTS LIST */}
              <div className="bg-rose-50/50 border border-rose-200/80 rounded-xl p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between border-b border-rose-200/60 pb-2">
                  <div className="flex items-center gap-2 text-rose-900 font-heading font-bold text-sm">
                    <XCircle className="w-4 h-4 text-rose-600" />
                    <span>Absent Students ({log.absentCount})</span>
                  </div>
                  <span className="font-mono-custom text-[10px] bg-rose-100 text-rose-800 px-2 py-0.5 rounded font-bold uppercase">
                    Absent / Off
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  {log.absentStudents.map((nameNote, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 font-mono-custom text-xs bg-white text-rose-950 border border-rose-200 px-2.5 py-1.5 rounded-lg shadow-2xs font-medium"
                    >
                      <UserX className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      {nameNote}
                    </span>
                  ))}
                  {log.absentStudents.length === 0 && (
                    <span className="text-xs text-emerald-700 font-mono-custom font-semibold">
                      Full Attendance! All students present in this lesson. 🎉
                    </span>
                  )}
                </div>
              </div>

            </div>

            {log.notes && (
              <div className="text-xs text-sky-800 font-sans-custom bg-sky-50/60 p-3 rounded-xl border border-sky-100">
                <b>Teacher's Lesson Summary:</b> {log.notes}
              </div>
            )}
          </div>
        ))}

        {filteredLogs.length === 0 && (
          <div className="bg-white border border-sky-200/80 rounded-2xl p-12 text-center text-sky-800/80">
            <Users className="w-10 h-10 text-sky-300 mx-auto mb-2" />
            <p className="font-heading font-bold text-sky-950">No lesson attendance records found for this filter.</p>
            <p className="text-xs text-sky-700 mt-1">Click "Mark Lesson Attendance" above to record today's class roll call.</p>
          </div>
        )}
      </div>

      {/* MARK ATTENDANCE MODAL */}
      {showMarkModal && (
        <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-2xl p-6 flex flex-col gap-5 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
                  <UserCheck className="w-5 h-5 text-sky-600" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-sky-950">
                    Record Lesson Roll Call Attendance
                  </h3>
                  <p className="text-xs text-sky-800/80">Mark present vs absent students for your lesson.</p>
                </div>
              </div>
              <button
                onClick={() => setShowMarkModal(false)}
                className="text-sky-400 hover:text-sky-800 p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitAttendance} className="flex flex-col gap-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                    Form / Grade
                  </label>
                  <select
                    value={form}
                    onChange={(e) => setForm(e.target.value as FormGrade)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    {availableForms.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Lesson Topic
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Newton's Third Law of Motion & Practical Demos"
                  value={lessonTopic}
                  onChange={(e) => setLessonTopic(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500"
                />
              </div>

              {/* Student Roll Call Checkbox List */}
              <div className="flex flex-col gap-2 bg-sky-50/50 p-4 rounded-xl border border-sky-200/80">
                <div className="flex items-center justify-between border-b border-sky-200/60 pb-2">
                  <span className="font-mono-custom text-xs uppercase font-bold text-sky-900">
                    {form} Student Roster ({formStudents.length} enrolled)
                  </span>
                  <span className="text-xs text-sky-700">Click toggle to mark ABSENT</span>
                </div>

                <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
                  {formStudents.map((student) => {
                    const isAbsent = studentStatusMap[student.id] === 'absent';
                    return (
                      <div
                        key={student.id}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl border transition-all ${
                          isAbsent
                            ? 'bg-rose-50 border-rose-200 text-rose-950'
                            : 'bg-white border-sky-100 text-sky-950'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleToggleStudentStatus(student.id)}
                            className={`px-3 py-1 rounded-lg text-xs font-mono-custom font-bold cursor-pointer transition-all ${
                              isAbsent
                                ? 'bg-rose-600 text-white shadow-xs'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            }`}
                          >
                            {isAbsent ? 'ABSENT ❌' : 'PRESENT ✅'}
                          </button>
                          
                          {student.imageUrl ? (
                            <img
                              src={student.imageUrl}
                              alt={student.name}
                              className="w-7 h-7 rounded-full object-cover border border-sky-200 shrink-0"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-sky-100 border border-sky-200 text-sky-800 font-bold flex items-center justify-center shrink-0 font-mono-custom text-[10px]">
                              {student.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}

                          <span className="font-bold text-xs">{student.name}</span>
                          <span className="font-mono-custom text-[11px] text-sky-700">({student.admNo})</span>
                        </div>

                        {isAbsent && (
                          <input
                            type="text"
                            placeholder="Reason for absence (e.g. Sick, Dispensary, Fees)..."
                            value={absenceNotesMap[student.id] || ''}
                            onChange={(e) => handleAbsenceNoteChange(student.id, e.target.value)}
                            className="bg-white border border-rose-300 rounded-lg px-2.5 py-1 text-xs text-rose-950 focus:outline-none w-full sm:w-64"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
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
                  onClick={() => setShowMarkModal(false)}
                  className="px-4 py-2 text-xs font-mono-custom text-sky-800 hover:text-sky-950 cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md shadow-sky-600/20 border border-sky-500 cursor-pointer"
                >
                  Save Attendance Log
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </section>
  );
};
