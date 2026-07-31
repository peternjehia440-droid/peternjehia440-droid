import React, { useState } from 'react';
import { StudentRecord, FormGrade, EnrollmentStatus, User } from '../types';
import { 
  School, 
  Users, 
  Search, 
  Plus, 
  UserCheck, 
  Phone, 
  GraduationCap,
  Layers,
  Sparkles,
  ChevronRight,
  Filter,
  Calendar,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  UserX,
  X,
  Trash2,
  AlertCircle
} from 'lucide-react';

interface SchoolStudentsViewProps {
  currentUser?: User;
  students: StudentRecord[];
  onAddStudent: (student: StudentRecord) => void;
  onDeleteStudent?: (studentId: string) => void;
}

const SAMPLE_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
];

export const SchoolStudentsView: React.FC<SchoolStudentsViewProps> = ({
  currentUser,
  students,
  onAddStudent,
  onDeleteStudent,
}) => {
  const [search, setSearch] = useState('');
  const [selectedForm, setSelectedForm] = useState<string>('all');
  const [selectedStream, setSelectedStream] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'active' | 'alumni' | 'all'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [deletingStudent, setDeletingStudent] = useState<StudentRecord | null>(null);

  // Add student form state
  const [name, setName] = useState('');
  const [admNo, setAdmNo] = useState(() => `ADM/2026/${Math.floor(100 + Math.random() * 900)}`);
  const [form, setForm] = useState<FormGrade>('Form 1');
  const [stream, setStream] = useState<'North' | 'South' | 'East' | 'West'>('North');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [admissionYear, setAdmissionYear] = useState<number>(2026);
  const [enrollmentStatus, setEnrollmentStatus] = useState<EnrollmentStatus>('Active (In School)');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // Class visibility rules: Teachers only see students from their assigned forms
  const isTeacher = currentUser?.role === 'teacher';
  const teacherAssignedForms = (isTeacher && currentUser?.assignedForms && currentUser.assignedForms.length > 0)
    ? currentUser.assignedForms
    : (isTeacher ? ['Form 1'] : ['Form 1', 'Form 2', 'Form 3', 'Form 4']);

  const availableForms = isTeacher ? teacherAssignedForms : ['Form 1', 'Form 2', 'Form 3', 'Form 4'];

  const visibleStudents = isTeacher
    ? students.filter((s) => teacherAssignedForms.includes(s.form))
    : students;

  // Extract unique admission years from visible students
  const availableYears: number[] = (Array.from(
    new Set(visibleStudents.map((s) => Number(s.admissionYear || 2026)))
  ) as number[]).sort((a, b) => b - a);

  const filteredStudents = visibleStudents.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
                          s.admNo.toLowerCase().includes(search.toLowerCase());
    const matchesForm = selectedForm === 'all' || s.form === selectedForm;
    const matchesStream = selectedStream === 'all' || s.stream === selectedStream;
    const matchesYear = selectedYear === 'all' || String(s.admissionYear || 2026) === selectedYear;
    const matchesStatus = selectedStatus === 'all' || (s.enrollmentStatus || 'Active (In School)') === selectedStatus;

    let matchesTab = true;
    if (activeTab === 'active') {
      matchesTab = (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)';
    } else if (activeTab === 'alumni') {
      matchesTab = (s.enrollmentStatus || 'Active (In School)') === 'Graduated (Alumni)';
    }

    return matchesSearch && matchesForm && matchesStream && matchesYear && matchesStatus && matchesTab;
  });

  // Calculate form distributions & counts
  const activeStudentsCount = visibleStudents.filter((s) => (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)').length;
  const alumniStudentsCount = visibleStudents.filter((s) => s.enrollmentStatus === 'Graduated (Alumni)').length;

  const form1Count = students.filter((s) => s.form === 'Form 1' && (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)').length;
  const form2Count = students.filter((s) => s.form === 'Form 2' && (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)').length;
  const form3Count = students.filter((s) => s.form === 'Form 3' && (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)').length;
  const form4Count = students.filter((s) => s.form === 'Form 4' && (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)').length;

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !admNo.trim()) return;

    const newStudent: StudentRecord = {
      id: `std-${Date.now()}`,
      name: name.trim(),
      admNo: admNo.trim(),
      form,
      stream,
      gender,
      guardianPhone: guardianPhone.trim() || '+254 700 000 000',
      admissionYear,
      enrollmentStatus,
      imageUrl: imageUrl.trim() || SAMPLE_AVATARS[Math.floor(Math.random() * SAMPLE_AVATARS.length)],
    };

    onAddStudent(newStudent);
    setShowAddModal(false);

    // Reset form
    setName('');
    setAdmNo(`ADM/2026/${Math.floor(100 + Math.random() * 900)}`);
    setGuardianPhone('');
    setImageUrl('');
  };

  const getStatusBadgeClass = (status?: EnrollmentStatus) => {
    switch (status) {
      case 'Graduated (Alumni)':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'Transferred / Inactive':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      default:
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    }
  };

  return (
    <section id="view-school-students" className="flex flex-col gap-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="viewhead bg-gradient-to-r from-sky-900 via-sky-800 to-sky-950 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 border border-sky-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono-custom text-xs uppercase tracking-widest text-sky-200 font-bold bg-white/10 px-2.5 py-0.5 rounded-full border border-white/20">
              Admin School Admissions Registry & Archives
            </span>
          </div>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-white tracking-tight">
            School Admission & Permanent Student Directory
          </h1>
          <p className="sub text-sky-100/90 text-sm max-w-2xl mt-1">
            Official admin admission records. Search by admission number, track academic year intake cohorts, manage student photos, and view active vs alumni records.
          </p>
        </div>

        <button
          onClick={() => {
            setAdmNo(`ADM/2026/${Math.floor(100 + Math.random() * 900)}`);
            setShowAddModal(true);
          }}
          className="bg-white text-sky-950 hover:bg-sky-50 font-bold px-4 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md border border-white/20 cursor-pointer flex items-center gap-2 self-start md:self-center shrink-0"
        >
          <Plus className="w-4 h-4 text-sky-600" />
          <span>New Student Admission</span>
        </button>
      </div>

      {/* Cohort & Enrollment Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-sky-200/80 rounded-2xl p-4 shadow-sm flex flex-col gap-1">
          <div className="flex items-center justify-between text-sky-700">
            <span className="font-mono-custom text-xs uppercase font-bold">Active Students</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <span className="font-heading font-bold text-2xl text-sky-950">{activeStudentsCount} Currently Enrolled</span>
          <span className="text-[11px] font-mono-custom text-sky-700">Form 1 to Form 4</span>
        </div>

        <div className="bg-white border border-sky-200/80 rounded-2xl p-4 shadow-sm flex flex-col gap-1">
          <div className="flex items-center justify-between text-sky-700">
            <span className="font-mono-custom text-xs uppercase font-bold">Form 1 (2026 Intake)</span>
            <GraduationCap className="w-4 h-4 text-sky-500" />
          </div>
          <span className="font-heading font-bold text-2xl text-sky-950">{form1Count} Students</span>
          <span className="text-[11px] font-mono-custom text-sky-700">Freshmen Class</span>
        </div>

        <div className="bg-white border border-sky-200/80 rounded-2xl p-4 shadow-sm flex flex-col gap-1">
          <div className="flex items-center justify-between text-sky-700">
            <span className="font-mono-custom text-xs uppercase font-bold">Form 4 Candidates</span>
            <GraduationCap className="w-4 h-4 text-sky-500" />
          </div>
          <span className="font-heading font-bold text-2xl text-sky-950">{form4Count} Students</span>
          <span className="text-[11px] font-mono-custom text-sky-700">Candidate Cohort</span>
        </div>

        <div className="bg-white border border-purple-200/80 bg-purple-50/30 rounded-2xl p-4 shadow-sm flex flex-col gap-1">
          <div className="flex items-center justify-between text-purple-700">
            <span className="font-mono-custom text-xs uppercase font-bold">Alumni & Graduated</span>
            <GraduationCap className="w-4 h-4 text-purple-600" />
          </div>
          <span className="font-heading font-bold text-2xl text-purple-950">{alumniStudentsCount} Graduates</span>
          <span className="text-[11px] font-mono-custom text-purple-700">Retained in System Archive</span>
        </div>
      </div>

      {/* Primary Tab Toggle */}
      <div className="flex items-center gap-2 bg-sky-100/60 p-1.5 rounded-2xl border border-sky-200/80 self-start">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs font-mono-custom font-bold transition-all cursor-pointer ${
            activeTab === 'all'
              ? 'bg-white text-sky-950 shadow-sm border border-sky-200'
              : 'text-sky-700 hover:text-sky-950'
          }`}
        >
          All System Records ({students.length})
        </button>
        <button
          onClick={() => setActiveTab('active')}
          className={`px-4 py-2 rounded-xl text-xs font-mono-custom font-bold transition-all cursor-pointer ${
            activeTab === 'active'
              ? 'bg-white text-sky-950 shadow-sm border border-sky-200'
              : 'text-sky-700 hover:text-sky-950'
          }`}
        >
          Active in School ({activeStudentsCount})
        </button>
        <button
          onClick={() => setActiveTab('alumni')}
          className={`px-4 py-2 rounded-xl text-xs font-mono-custom font-bold transition-all cursor-pointer ${
            activeTab === 'alumni'
              ? 'bg-white text-purple-950 shadow-sm border border-purple-200'
              : 'text-sky-700 hover:text-sky-950'
          }`}
        >
          Alumni / Graduated ({alumniStudentsCount})
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-sky-200/80 shadow-xs">
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-sky-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by Admission No (e.g. ADM/2026/001) or Name..."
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
              <option value="all">{isTeacher ? 'All Assigned Forms' : 'All Forms'}</option>
              {availableForms.map((fm) => (
                <option key={fm} value={fm}>{fm}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono-custom text-xs text-sky-800 font-semibold">Admission Year:</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-sky-50/50 border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer font-mono-custom"
            >
              <option value="all">All Intake Years</option>
              {availableYears.map((yr) => (
                <option key={yr} value={String(yr)}>{yr} Intake</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono-custom text-xs text-sky-800 font-semibold">Stream:</span>
            <select
              value={selectedStream}
              onChange={(e) => setSelectedStream(e.target.value)}
              className="bg-sky-50/50 border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="all">All Streams</option>
              <option value="North">North</option>
              <option value="South">South</option>
              <option value="East">East</option>
              <option value="West">West</option>
            </select>
          </div>
        </div>

        <div className="font-mono-custom text-xs text-sky-700 shrink-0">
          Showing <b>{filteredStudents.length}</b> record(s)
        </div>
      </div>

      {/* Student Directory Table with Photos */}
      <div className="bg-white border border-sky-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-sky-50/80 border-b border-sky-200/80 font-mono-custom text-[11px] uppercase tracking-wider text-sky-800">
                <th className="py-3.5 px-4 font-bold">Student Profile</th>
                <th className="py-3.5 px-4 font-bold">Admission Number</th>
                <th className="py-3.5 px-4 font-bold">Form & Stream</th>
                <th className="py-3.5 px-4 font-bold">Intake Year</th>
                <th className="py-3.5 px-4 font-bold">Enrollment Status</th>
                <th className="py-3.5 px-4 font-bold">Guardian Contact</th>
                <th className="py-3.5 px-4 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100 text-xs font-sans-custom text-sky-950">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-sky-50/50 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      {student.imageUrl ? (
                        <img
                          src={student.imageUrl}
                          alt={student.name}
                          className="w-10 h-10 rounded-full object-cover border-2 border-sky-200 shrink-0 shadow-xs"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-sky-100 border-2 border-sky-200 text-sky-800 font-bold flex items-center justify-center shrink-0 font-mono-custom text-xs">
                          {student.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}

                      <div>
                        <span className="font-bold text-sky-950 text-sm block">{student.name}</span>
                        <span className="text-[11px] font-mono-custom text-sky-700">{student.gender}</span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-mono-custom font-bold text-sky-900">
                    <span className="bg-sky-100/70 border border-sky-200/80 px-2.5 py-1 rounded-md">
                      {student.admNo}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-custom text-[11px] bg-sky-100 text-sky-800 border border-sky-200 px-2.5 py-0.5 rounded-full font-bold">
                        {student.form}
                      </span>
                      <span className="font-mono-custom text-[11px] text-sky-700">
                        {student.stream}
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-mono-custom font-bold text-sky-800">
                    {student.admissionYear || 2026} Cohort
                  </td>

                  <td className="py-3.5 px-4">
                    <span className={`font-mono-custom text-[11px] px-2.5 py-1 rounded-full border font-bold ${getStatusBadgeClass(student.enrollmentStatus)}`}>
                      {student.enrollmentStatus || 'Active (In School)'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 font-mono-custom text-sky-700">
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-sky-500" />
                      <span>{student.guardianPhone}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    {onDeleteStudent && (
                      <button
                        type="button"
                        onClick={() => setDeletingStudent(student)}
                        title="Delete student from school record"
                        className="p-2 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sky-700 text-xs font-mono-custom">
                    {isTeacher
                      ? 'No student records logged for your assigned class yet. Click "New Student Admission" to add students.'
                      : 'No student record found matching search/filter parameters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADMIN ADMIT NEW STUDENT MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-xl p-6 flex flex-col gap-5 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
                  <Plus className="w-5 h-5 text-sky-600" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-sky-950">
                    Admit New Student to School System
                  </h3>
                  <p className="text-xs text-sky-800/80">Official School Registration & Permanent File Entry</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-sky-400 hover:text-sky-800 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="flex flex-col gap-4">
              
              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Student Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mary Wambui"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-xs text-sky-950 focus:outline-none focus:border-sky-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Official Admission Number
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ADM/2026/088"
                    value={admNo}
                    onChange={(e) => setAdmNo(e.target.value)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom font-bold"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Admission Intake Year
                  </label>
                  <input
                    type="number"
                    required
                    min={2015}
                    max={2030}
                    value={admissionYear}
                    onChange={(e) => setAdmissionYear(parseInt(e.target.value) || 2026)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Form Grade
                  </label>
                  <select
                    value={form}
                    onChange={(e) => setForm(e.target.value as FormGrade)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    <option value="Form 1">Form 1</option>
                    <option value="Form 2">Form 2</option>
                    <option value="Form 3">Form 3</option>
                    <option value="Form 4">Form 4</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Stream Allocation
                  </label>
                  <select
                    value={stream}
                    onChange={(e) => setStream(e.target.value as any)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    <option value="North">North</option>
                    <option value="South">South</option>
                    <option value="East">East</option>
                    <option value="West">West</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Gender
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    School Enrollment Status
                  </label>
                  <select
                    value={enrollmentStatus}
                    onChange={(e) => setEnrollmentStatus(e.target.value as EnrollmentStatus)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer font-medium"
                  >
                    <option value="Active (In School)">Active (In School) ✅</option>
                    <option value="Graduated (Alumni)">Graduated (Alumni) 🎓</option>
                    <option value="Transferred / Inactive">Transferred / Inactive ⚠️</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Student Image / Photo URL
                </label>
                <input
                  type="text"
                  placeholder="Paste student photo image URL or select a sample sample below..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom"
                />
                
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-mono-custom text-sky-700">Quick Samples:</span>
                  <div className="flex items-center gap-2 overflow-x-auto">
                    {SAMPLE_AVATARS.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt="Sample"
                        onClick={() => setImageUrl(url)}
                        className={`w-7 h-7 rounded-full object-cover border-2 cursor-pointer transition-all ${
                          imageUrl === url ? 'border-sky-600 scale-110 shadow-sm' : 'border-sky-200 hover:border-sky-400'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Parent / Guardian Contact Phone
                </label>
                <input
                  type="text"
                  placeholder="+254 7XX XXX XXX"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom"
                />
              </div>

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
                  Complete Admission Enrolment
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DELETE STUDENT CONFIRMATION MODAL */}
      {deletingStudent && (
        <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-rose-200 rounded-2xl w-full max-w-md p-6 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-rose-100 text-rose-700 border border-rose-200">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-sky-950">Delete Student Record</h3>
                <p className="text-xs font-mono-custom text-sky-700">Admission No: {deletingStudent.admNo}</p>
              </div>
            </div>

            <p className="text-xs text-sky-900 leading-relaxed bg-rose-50/50 p-3.5 rounded-xl border border-rose-100">
              Are you sure you want to permanently delete student <b>{deletingStudent.name}</b> ({deletingStudent.form} {deletingStudent.stream}) from the school registry?
            </p>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-sky-100">
              <button
                type="button"
                onClick={() => setDeletingStudent(null)}
                className="px-4 py-2 text-xs font-mono-custom text-sky-800 hover:text-sky-950 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDeleteStudent) {
                    onDeleteStudent(deletingStudent.id);
                  }
                  setDeletingStudent(null);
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
