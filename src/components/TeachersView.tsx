import React, { useState, useEffect } from 'react';
import { User, SubjectName, FormGrade, UserRole, ResignationRecord, StudentRecord, StudentScoreRecord, SavedDocument, TeacherReport } from '../types';
import { AdminChartsSection } from './AdminChartsSection';
import { 
  Users, 
  UserPlus, 
  Search, 
  ShieldCheck, 
  UserCheck, 
  UserX, 
  Trash2, 
  Key, 
  Check, 
  AlertCircle,
  Lock,
  Mail,
  User as UserIcon,
  BookOpen,
  CheckCircle2,
  X,
  FileText,
  Calendar,
  ClipboardCheck,
  History,
  AlertTriangle,
  Pencil
} from 'lucide-react';
import { timeAgo } from '../utils/download';

interface TeachersViewProps {
  currentUser: User;
  users: User[];
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
  students?: StudentRecord[];
  scores?: StudentScoreRecord[];
  documents?: SavedDocument[];
  reports?: TeacherReport[];
}

const SUBJECT_LIST: SubjectName[] = [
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
const RESIGNATION_STORAGE_KEY = 'eduplan-resignation-history';

export const TeachersView: React.FC<TeachersViewProps> = ({
  currentUser,
  users,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  students = [],
  scores = [],
  documents = [],
  reports = [],
}) => {
  const [activeTab, setActiveTab] = useState<'directory' | 'archive'>('directory');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'teacher'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [resetModalUser, setResetModalUser] = useState<User | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');

  // Resignation & Offboarding Modal State
  const [resignationTargetUser, setResignationTargetUser] = useState<User | null>(null);
  const [departureCategory, setDepartureCategory] = useState<string>('Voluntary Resignation');
  const [effectiveDate, setEffectiveDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [reasonsAndNotes, setReasonsAndNotes] = useState<string>('');
  const [handoverCompleted, setHandoverCompleted] = useState<boolean>(true);
  const [resignationFormError, setResignationFormError] = useState<string | null>(null);

  // Resignation history log
  const [resignationHistory, setResignationHistory] = useState<ResignationRecord[]>(() => {
    try {
      const saved = localStorage.getItem(RESIGNATION_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save resignation records to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(RESIGNATION_STORAGE_KEY, JSON.stringify(resignationHistory));
    } catch (e) {
      console.error('Failed to persist resignation records', e);
    }
  }, [resignationHistory]);

  // New teacher form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('teacher123');
  const [role, setRole] = useState<UserRole>('teacher');
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectName[]>(['Physics']);
  const [selectedForms, setSelectedForms] = useState<FormGrade[]>(['Form 1', 'Form 2', 'Form 3', 'Form 4']);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);

  // Edit teacher details modal state
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('teacher');
  const [editSelectedSubjects, setEditSelectedSubjects] = useState<SubjectName[]>(['Physics']);
  const [editSelectedForms, setEditSelectedForms] = useState<FormGrade[]>(['Form 1', 'Form 2', 'Form 3', 'Form 4']);
  const [editFormError, setEditFormError] = useState<string | null>(null);

  const handleOpenEditModal = (u: User) => {
    setEditingUser(u);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditPassword(u.password || 'teacher123');
    setEditRole(u.role);
    setEditSelectedSubjects(
      u.assignedSubjects && u.assignedSubjects.length > 0 
        ? u.assignedSubjects 
        : [u.subjectSpecialty as SubjectName || 'Physics']
    );
    setEditSelectedForms(
      u.assignedForms && u.assignedForms.length > 0 
        ? u.assignedForms as FormGrade[] 
        : ['Form 1', 'Form 2', 'Form 3', 'Form 4']
    );
    setEditFormError(null);
  };

  const handleToggleEditForm = (f: FormGrade) => {
    setEditSelectedForms((prev) =>
      prev.includes(f) ? prev.filter((item) => item !== f) : [...prev, f]
    );
  };

  const handleToggleEditSubject = (s: SubjectName) => {
    setEditSelectedSubjects((prev) => {
      if (prev.includes(s)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== s);
      }
      return [...prev, s];
    });
  };

  const handleSaveEditTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setEditFormError(null);

    const cleanEmail = editEmail.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!cleanEmail) {
      setEditFormError('Please enter a work email address.');
      return;
    }

    if (!emailRegex.test(cleanEmail)) {
      setEditFormError('Invalid email format. Please enter a valid school email address (e.g. m.atieno@school.ac.ke).');
      return;
    }

    if (users.some((u) => u.id !== editingUser.id && u.email.toLowerCase() === cleanEmail)) {
      setEditFormError('Another user account with this email address already exists.');
      return;
    }

    if (editSelectedSubjects.length === 0) {
      setEditFormError('Please select at least one assigned subject.');
      return;
    }

    const updated: User = {
      ...editingUser,
      name: editName.trim(),
      email: cleanEmail,
      password: editPassword.trim() || editingUser.password || 'teacher123',
      role: editRole,
      subjectSpecialty: editSelectedSubjects[0],
      assignedSubjects: editSelectedSubjects,
      assignedForms: editSelectedForms,
    };

    onUpdateUser(updated);
    setEditingUser(null);

    setStatusMsg({
      text: `Successfully updated teacher details for "${updated.name}" (${updated.email}).`,
      type: 'ok',
    });
    setTimeout(() => setStatusMsg(null), 5000);
  };

  // Filtered teachers list
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.subjectSpecialty && u.subjectSpecialty.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const totalCount = users.length;
  const activeCount = users.filter((u) => u.status === 'active').length;
  const adminCount = users.filter((u) => u.role === 'admin').length;
  const teacherCount = users.filter((u) => u.role === 'teacher').length;

  const handleToggleForm = (f: FormGrade) => {
    setSelectedForms((prev) =>
      prev.includes(f) ? prev.filter((item) => item !== f) : [...prev, f]
    );
  };

  const handleToggleSubject = (s: SubjectName) => {
    setSelectedSubjects((prev) => {
      if (prev.includes(s)) {
        if (prev.length === 1) return prev; // Keep at least one subject
        return prev.filter((item) => item !== s);
      }
      return [...prev, s];
    });
  };

  const handleCreateTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!cleanEmail) {
      setFormError('Please enter a work email address.');
      return;
    }

    if (!emailRegex.test(cleanEmail)) {
      setFormError('Invalid email format. Please enter a valid email address (e.g. m.atieno@school.ac.ke).');
      return;
    }

    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      setFormError('A user account with this email address already exists.');
      return;
    }

    if (selectedSubjects.length === 0) {
      setFormError('Please select at least one assigned subject/lesson.');
      return;
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      password: password.trim() || 'teacher123',
      role,
      subjectSpecialty: selectedSubjects[0],
      assignedSubjects: selectedSubjects,
      assignedForms: selectedForms,
      createdAt: Date.now(),
      status: 'active',
    };

    onAddUser(newUser);
    setShowAddModal(false);
    
    // Reset form
    setName('');
    setEmail('');
    setPassword('teacher123');
    setRole('teacher');
    setSelectedSubjects(['Physics']);
    setSelectedForms(['Form 1', 'Form 2', 'Form 3', 'Form 4']);
    
    setStatusMsg({
      text: `Successfully added teacher account for "${newUser.name}" (${newUser.email}) with ${selectedSubjects.length} assigned subject(s).`,
      type: 'ok',
    });
    setTimeout(() => setStatusMsg(null), 5000);
  };

  const handleToggleStatus = (targetUser: User) => {
    if (targetUser.id === currentUser.id) {
      alert('You cannot suspend your own admin session.');
      return;
    }
    const nextStatus = targetUser.status === 'active' ? 'suspended' : 'active';
    onUpdateUser({ ...targetUser, status: nextStatus });
    setStatusMsg({
      text: `Account for ${targetUser.name} is now ${nextStatus}.`,
      type: 'ok',
    });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleOpenDeleteResignationModal = (targetUser: User) => {
    if (targetUser.id === currentUser.id) {
      alert('You cannot delete your own admin session.');
      return;
    }
    setResignationTargetUser(targetUser);
    setDepartureCategory('Voluntary Resignation');
    setEffectiveDate(new Date().toISOString().split('T')[0]);
    setReasonsAndNotes('');
    setHandoverCompleted(true);
    setResignationFormError(null);
  };

  const handleConfirmTeacherResignation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resignationTargetUser) return;

    if (!reasonsAndNotes.trim()) {
      setResignationFormError('Please provide administrative reasons / notes for teacher offboarding.');
      return;
    }

    const record: ResignationRecord = {
      id: `resig-${Date.now()}`,
      userId: resignationTargetUser.id,
      teacherName: resignationTargetUser.name,
      teacherEmail: resignationTargetUser.email,
      subjectSpecialty: resignationTargetUser.subjectSpecialty,
      assignedForms: resignationTargetUser.assignedForms,
      departureCategory,
      effectiveDate,
      reasonsAndNotes: reasonsAndNotes.trim(),
      handoverCompleted,
      offboardedBy: currentUser.name,
      timestamp: Date.now(),
    };

    // Save record to resignation history
    setResignationHistory((prev) => [record, ...prev]);

    // Delete user
    onDeleteUser(resignationTargetUser.id);

    setStatusMsg({
      text: `Teacher account for "${resignationTargetUser.name}" has been offboarded and resignation recorded.`,
      type: 'ok',
    });

    setResignationTargetUser(null);
    setTimeout(() => setStatusMsg(null), 5000);
  };

  const handleSaveResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetModalUser || !newPasswordInput.trim()) return;

    onUpdateUser({
      ...resetModalUser,
      password: newPasswordInput.trim(),
    });

    setStatusMsg({
      text: `Password updated for ${resetModalUser.name}.`,
      type: 'ok',
    });
    setResetModalUser(null);
    setNewPasswordInput('');
    setTimeout(() => setStatusMsg(null), 4000);
  };

  return (
    <section id="view-teachers" className="flex flex-col gap-6">
      {/* Header */}
      <div id="teachers-header" className="viewhead flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <p className="font-mono-custom text-xs tracking-widest uppercase text-sky-600 mb-1.5 font-semibold">
            System Administration
          </p>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-sky-950 mb-1.5 tracking-tight">
            Teacher & Staff Access Control
          </h1>
          <p className="sub text-sky-800/80 text-sm max-w-xl">
            Add teachers to grant them access to this CBC teaching workspace, assign subjects, or update credentials.
          </p>
        </div>

        <button
          id="btn-open-add-teacher"
          onClick={() => {
            setFormError(null);
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs md:text-sm font-sans-custom transition-all shrink-0 uppercase tracking-wider shadow-md shadow-sky-600/20 border border-sky-500 cursor-pointer self-start md:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New Teacher</span>
        </button>
      </div>

      {/* Global Toast Status Message */}
      {statusMsg && (
        <div className={`p-4 rounded-xl font-mono-custom text-xs flex items-center gap-2.5 shadow-sm ${
          statusMsg.type === 'ok' ? 'bg-sky-100 text-sky-900 border border-sky-300' : 'bg-rose-50 text-rose-700 border border-rose-200'
        }`}>
          <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0" />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Stat Grid */}
      <div id="teachers-stats" className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat bg-white border border-sky-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-md shadow-sky-900/5">
          <div className="flex items-center justify-between text-sky-800">
            <span className="font-mono-custom text-[10px] font-bold uppercase tracking-widest text-sky-700">Total Users</span>
            <div className="p-2 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="font-heading text-3xl font-bold text-sky-950 mt-3 tracking-tight">{totalCount}</div>
        </div>

        <div className="stat bg-white border border-sky-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-md shadow-sky-900/5">
          <div className="flex items-center justify-between text-sky-800">
            <span className="font-mono-custom text-[10px] font-bold uppercase tracking-widest text-sky-700">Active Teachers</span>
            <div className="p-2 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
              <UserCheck className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
          <div className="font-heading text-3xl font-bold text-sky-950 mt-3 tracking-tight">{activeCount}</div>
        </div>

        <div className="stat bg-white border border-sky-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-md shadow-sky-900/5">
          <div className="flex items-center justify-between text-sky-800">
            <span className="font-mono-custom text-[10px] font-bold uppercase tracking-widest text-sky-700">Teaching Staff</span>
            <div className="p-2 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
              <BookOpen className="w-4 h-4 text-sky-600" />
            </div>
          </div>
          <div className="font-heading text-3xl font-bold text-sky-950 mt-3 tracking-tight">{teacherCount}</div>
        </div>

        <div className="stat bg-white border border-sky-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-md shadow-sky-900/5">
          <div className="flex items-center justify-between text-sky-800">
            <span className="font-mono-custom text-[10px] font-bold uppercase tracking-widest text-sky-700">Admins</span>
            <div className="p-2 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
            </div>
          </div>
          <div className="font-heading text-3xl font-bold text-sky-950 mt-3 tracking-tight">{adminCount}</div>
        </div>
      </div>

      {/* Admin Visual Analytics & Interactive Charts */}
      <AdminChartsSection
        users={users}
        students={students}
        scores={scores}
        documents={documents}
        reports={reports}
      />

      {/* Filter and Search Card */}
      <div id="teachers-controls-card" className="card bg-white border border-sky-200/80 rounded-2xl p-5 shadow-md shadow-sky-900/5 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="w-full sm:w-80 relative">
          <Search className="w-4 h-4 text-sky-600 absolute left-3.5 top-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email or subject..."
            className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto font-mono-custom text-xs">
          <span className="text-sky-800 font-semibold">Filter Role:</span>
          {(['all', 'admin', 'teacher'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg border capitalize font-semibold transition-all cursor-pointer ${
                roleFilter === r
                  ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                  : 'bg-white text-sky-900 border-sky-200 hover:bg-sky-50'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Teachers Directory Table / Cards */}
      <div id="teachers-list-card" className="card bg-white border border-sky-200/80 rounded-2xl p-6 flex flex-col gap-4 shadow-md shadow-sky-900/5">
        <h3 className="font-heading font-semibold text-base text-sky-950 border-b border-sky-100 pb-3">
          Registered Teachers & Administrators ({filteredUsers.length})
        </h3>

        {filteredUsers.length === 0 ? (
          <div className="text-center py-8 text-sky-700/70 text-xs sm:text-sm italic border border-dashed border-sky-200 rounded-xl bg-sky-50/40">
            No teacher records match your filter criteria.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredUsers.map((u) => {
              const isSelf = u.id === currentUser.id;
              return (
                <div
                  key={u.id}
                  id={`teacher-row-${u.id}`}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-sky-100 bg-sky-50/30 hover:bg-sky-50/80 transition-all"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-heading font-bold text-sm shrink-0 border ${
                      u.role === 'admin' 
                        ? 'bg-purple-100 text-purple-800 border-purple-300' 
                        : 'bg-sky-100 text-sky-800 border-sky-300'
                    }`}>
                      {u.name.substring(0, 2).toUpperCase()}
                    </div>

                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-heading font-bold text-sm text-sky-950">{u.name}</span>
                        {isSelf && (
                          <span className="font-mono-custom text-[10px] bg-sky-200 text-sky-900 px-2 py-0.5 rounded-md font-bold">
                            You
                          </span>
                        )}
                        <span className={`font-mono-custom text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold border ${
                          u.role === 'admin'
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : 'bg-sky-100 text-sky-800 border-sky-200'
                        }`}>
                          {u.role}
                        </span>
                        <span className={`font-mono-custom text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold ${
                          u.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {u.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-sky-800/80 font-mono-custom mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-sky-600" />
                          {u.email}
                        </span>
                        <span>
                          · Subjects: <b>{u.assignedSubjects && u.assignedSubjects.length > 0 ? u.assignedSubjects.join(', ') : u.subjectSpecialty || 'None'}</b>
                        </span>
                        <span>· Added: {timeAgo(u.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions for Admin */}
                  <div className="flex items-center gap-2 self-end md:self-auto shrink-0 flex-wrap">
                    <button
                      onClick={() => handleOpenEditModal(u)}
                      title="Edit Teacher Details (Email, Name, Subjects, Password)"
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-mono-custom bg-white text-indigo-800 border border-indigo-200 rounded-lg hover:bg-indigo-50 transition-colors cursor-pointer shadow-sm font-semibold"
                    >
                      <Pencil className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Edit Details</span>
                    </button>

                    <button
                      onClick={() => {
                        setResetModalUser(u);
                        setNewPasswordInput(u.password || '');
                      }}
                      title="Reset Password"
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-mono-custom bg-white text-sky-800 border border-sky-200 rounded-lg hover:bg-sky-50 transition-colors cursor-pointer shadow-sm font-semibold"
                    >
                      <Key className="w-3.5 h-3.5 text-sky-600" />
                      <span>Password</span>
                    </button>

                    <button
                      onClick={() => handleToggleStatus(u)}
                      disabled={isSelf}
                      title={u.status === 'active' ? 'Suspend Account' : 'Activate Account'}
                      className={`flex items-center gap-1 px-3 py-1.5 text-xs font-mono-custom rounded-lg border transition-colors cursor-pointer shadow-sm font-semibold disabled:opacity-40 ${
                        u.status === 'active'
                          ? 'bg-white text-amber-700 border-amber-200 hover:bg-amber-50'
                          : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      {u.status === 'active' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                      <span>{u.status === 'active' ? 'Suspend' : 'Activate'}</span>
                    </button>

                    <button
                      onClick={() => handleOpenDeleteResignationModal(u)}
                      disabled={isSelf}
                      title="Offboard & Delete Teacher Account"
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-custom bg-white text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer shadow-sm disabled:opacity-40 font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                      <span>Offboard & Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* OFFBOARDING / RESIGNATION FORM MODAL */}
      {resignationTargetUser && (
        <div className="fixed inset-0 z-50 bg-sky-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-xl p-6 flex flex-col gap-5 shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-rose-100 text-rose-700 border border-rose-200">
                  <FileText className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-sky-950">
                    Teacher Resignation & Offboarding Clearance
                  </h3>
                  <p className="text-xs text-sky-800/80">Complete official clearance notes & resignation record before deleting account.</p>
                </div>
              </div>
              <button
                onClick={() => setResignationTargetUser(null)}
                className="text-sky-400 hover:text-sky-800 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Target Teacher Information Card */}
            <div className="bg-sky-50/70 border border-sky-200/80 rounded-xl p-4 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-heading font-bold text-sky-950 text-sm">{resignationTargetUser.name}</span>
                <span className="font-mono-custom text-[10px] bg-sky-100 text-sky-800 px-2 py-0.5 rounded font-bold uppercase">
                  {resignationTargetUser.role}
                </span>
              </div>
              <div className="text-xs font-mono-custom text-sky-800/90 flex flex-wrap gap-2">
                <span>Email: <b>{resignationTargetUser.email}</b></span>
                {resignationTargetUser.subjectSpecialty && (
                  <span>· Specialty: <b>{resignationTargetUser.subjectSpecialty}</b></span>
                )}
                {resignationTargetUser.assignedForms && resignationTargetUser.assignedForms.length > 0 && (
                  <span>· Forms: <b>{resignationTargetUser.assignedForms.join(', ')}</b></span>
                )}
              </div>
            </div>

            {/* Resignation Form */}
            <form onSubmit={handleConfirmTeacherResignation} className="flex flex-col gap-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Departure / Resignation Type
                  </label>
                  <select
                    value={departureCategory}
                    onChange={(e) => setDepartureCategory(e.target.value)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    <option value="Voluntary Resignation">Voluntary Resignation</option>
                    <option value="School / Board Transfer">School / Board Transfer</option>
                    <option value="Contract Expiration">Contract Expiration</option>
                    <option value="Administrative Offboarding">Administrative Offboarding</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Effective Offboarding Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-sky-500 absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      type="date"
                      required
                      value={effectiveDate}
                      onChange={(e) => setEffectiveDate(e.target.value)}
                      className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider flex items-center gap-1">
                  <span>Resignation Reason & Exit Notes</span>
                  <span className="text-rose-600 font-bold">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={reasonsAndNotes}
                  onChange={(e) => setReasonsAndNotes(e.target.value)}
                  placeholder="State the official reasons for resignation/offboarding (e.g. Resigned to pursue postgraduate studies, transferred to Nakuru High School, etc.)..."
                  className="w-full bg-white border border-sky-200 rounded-xl p-3 text-sm text-sky-950 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex flex-col gap-2 bg-amber-50/60 border border-amber-200/80 rounded-xl p-3.5">
                <span className="font-mono-custom text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ClipboardCheck className="w-4 h-4 text-amber-700" />
                  School Handover & Clearance Verification
                </span>
                
                <label className="flex items-center gap-2.5 text-xs text-amber-950 cursor-pointer select-none font-medium mt-1">
                  <input
                    type="checkbox"
                    checked={handoverCompleted}
                    onChange={(e) => setHandoverCompleted(e.target.checked)}
                    className="rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                  <span>I confirm that all Schemes of Work, CBC lesson plans, and student evaluation records have been handed over to the Head of Department.</span>
                </label>
              </div>

              {resignationFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono-custom flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{resignationFormError}</span>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-sky-100 pt-3 mt-1">
                <button
                  type="button"
                  onClick={() => setResignationTargetUser(null)}
                  className="px-4 py-2 text-xs font-mono-custom text-sky-800 hover:text-sky-950 cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                
                <button
                  type="submit"
                  className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md shadow-rose-600/20 border border-rose-500 cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Record Resignation & Delete Account</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* OFFBOARDING / RESIGNATION HISTORY ARCHIVE SECTION */}
      {resignationHistory.length > 0 && (
        <div id="resignation-history-card" className="card bg-white border border-sky-200/80 rounded-2xl p-6 flex flex-col gap-4 shadow-md shadow-sky-900/5">
          <div className="flex items-center justify-between border-b border-sky-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-rose-100 text-rose-700 border border-rose-200">
                <History className="w-4 h-4 text-rose-600" />
              </div>
              <h3 className="font-heading font-bold text-base text-sky-950">
                Offboarded Teachers & Resignation Records ({resignationHistory.length})
              </h3>
            </div>
            <span className="font-mono-custom text-[10px] text-sky-700 bg-sky-100 px-2.5 py-1 rounded-full font-bold">
              Archived Official Records
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {resignationHistory.map((rec) => (
              <div
                key={rec.id}
                className="p-4 rounded-xl border border-rose-100 bg-rose-50/20 flex flex-col gap-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-rose-100/60 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-heading font-bold text-sm text-sky-950">{rec.teacherName}</span>
                    <span className="font-mono-custom text-[10px] bg-rose-100 text-rose-800 border border-rose-200 px-2 py-0.5 rounded font-bold uppercase">
                      {rec.departureCategory}
                    </span>
                  </div>
                  <div className="font-mono-custom text-xs text-sky-700/80">
                    Effective Date: <b>{rec.effectiveDate}</b> · Offboarded by {rec.offboardedBy}
                  </div>
                </div>

                <div className="text-xs text-sky-900/90 font-sans-custom">
                  <b>Reasons & Official Notes:</b> {rec.reasonsAndNotes}
                </div>

                <div className="flex items-center gap-4 text-[11px] font-mono-custom text-sky-700 mt-1">
                  <span>Work Email: {rec.teacherEmail}</span>
                  {rec.subjectSpecialty && <span>Subject: {rec.subjectSpecialty}</span>}
                  <span>Handover Verified: {rec.handoverCompleted ? 'Yes ✅' : 'No ❌'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD TEACHER MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-lg p-6 flex flex-col gap-5 shadow-xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-sky-100 text-sky-700">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-sky-950">Add Teacher to Workspace</h3>
                  <p className="text-xs text-sky-800/80">Teacher will be able to log in with these credentials.</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-sky-400 hover:text-sky-800 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTeacher} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-sky-500 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Mary Atieno"
                    className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Work Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-sky-500 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. m.atieno@school.ac.ke"
                    className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Initial Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-sky-500 absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="teacher123"
                      className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    <option value="teacher">Teacher</option>
                    <option value="admin">System Admin</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider flex items-center justify-between">
                  <span>Assigned Subjects / Lessons</span>
                  <span className="text-[10px] text-sky-600 font-normal">Can select 1 or more</span>
                </label>
                <div className="grid grid-cols-2 gap-2 bg-sky-50/60 p-3 rounded-xl border border-sky-100 max-h-36 overflow-y-auto">
                  {SUBJECT_LIST.map((sub) => {
                    const checked = selectedSubjects.includes(sub);
                    return (
                      <label key={sub} className="flex items-center gap-2 text-xs font-sans-custom text-sky-950 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleSubject(sub)}
                          className="rounded text-sky-600 focus:ring-sky-500 cursor-pointer"
                        />
                        <span>{sub}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Assigned Form Grades
                </label>
                <div className="grid grid-cols-2 gap-2 bg-sky-50/60 p-3 rounded-xl border border-sky-100">
                  {ALL_FORMS.map((f) => {
                    const checked = selectedForms.includes(f);
                    return (
                      <label key={f} className="flex items-center gap-2 text-xs font-sans-custom text-sky-950 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleForm(f)}
                          className="rounded text-sky-600 focus:ring-sky-500 cursor-pointer"
                        />
                        <span>{f}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono-custom flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-sky-100 pt-3 mt-1">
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
                  Create Teacher Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESET PASSWORD MODAL */}
      {resetModalUser && (
        <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-sm p-6 flex flex-col gap-4 shadow-xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <h3 className="font-heading font-bold text-base text-sky-950">
                Reset Password for {resetModalUser.name}
              </h3>
              <button
                onClick={() => setResetModalUser(null)}
                className="text-sky-400 hover:text-sky-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveResetPassword} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  New Password
                </label>
                <input
                  type="text"
                  required
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetModalUser(null)}
                  className="px-3.5 py-2 text-xs font-mono-custom text-sky-800 hover:text-sky-950 cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2 rounded-xl text-xs font-sans-custom shadow-md cursor-pointer"
                >
                  Save New Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT TEACHER DETAILS MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-sky-950/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-sky-200 rounded-2xl w-full max-w-lg p-6 flex flex-col gap-5 shadow-xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700 border border-indigo-200">
                  <Pencil className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-sky-950">
                    Edit Teacher Details
                  </h3>
                  <p className="text-xs text-sky-800/80">
                    Correct mistakes in name, work email address, assigned subjects, or password.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="text-sky-400 hover:text-sky-800 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditTeacher} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-sky-500 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="e.g. Mary Atieno"
                    className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider flex items-center justify-between">
                  <span>Work Email Address</span>
                  <span className="text-[10px] text-sky-600 font-mono-custom">Format: username@school.ac.ke</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-sky-500 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    placeholder="e.g. m.atieno@school.ac.ke"
                    className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom"
                  />
                </div>
                <span className="text-[11px] text-sky-700/80 font-mono-custom">
                  Ensure the email is spelt correctly so notifications and login credentials work.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-sky-500 absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={editPassword}
                      onChange={(e) => setEditPassword(e.target.value)}
                      placeholder="teacher123"
                      className="w-full bg-white border border-sky-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 font-mono-custom"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                    Role
                  </label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as UserRole)}
                    className="w-full bg-white border border-sky-200 rounded-xl px-3.5 py-2.5 text-sm text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    <option value="teacher">Teacher</option>
                    <option value="admin">System Admin</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider flex items-center justify-between">
                  <span>Assigned Subjects / Lessons</span>
                  <span className="text-[10px] text-sky-600 font-normal">Select 1 or more</span>
                </label>
                <div className="grid grid-cols-2 gap-2 bg-sky-50/60 p-3 rounded-xl border border-sky-100 max-h-36 overflow-y-auto">
                  {SUBJECT_LIST.map((sub) => {
                    const checked = editSelectedSubjects.includes(sub);
                    return (
                      <label key={sub} className="flex items-center gap-2 text-xs font-sans-custom text-sky-950 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleEditSubject(sub)}
                          className="rounded text-sky-600 focus:ring-sky-500 cursor-pointer"
                        />
                        <span>{sub}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono-custom text-xs uppercase text-sky-800 font-semibold tracking-wider">
                  Assigned Form Grades
                </label>
                <div className="grid grid-cols-2 gap-2 bg-sky-50/60 p-3 rounded-xl border border-sky-100">
                  {ALL_FORMS.map((f) => {
                    const checked = editSelectedForms.includes(f);
                    return (
                      <label key={f} className="flex items-center gap-2 text-xs font-sans-custom text-sky-950 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleEditForm(f)}
                          className="rounded text-sky-600 focus:ring-sky-500 cursor-pointer"
                        />
                        <span>{f}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {editFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono-custom flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{editFormError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-sky-100 pt-3 mt-1">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 text-xs font-mono-custom text-sky-800 hover:text-sky-950 cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs font-sans-custom uppercase tracking-wider shadow-md shadow-indigo-600/20 border border-indigo-500 cursor-pointer flex items-center gap-1.5"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  );
};
