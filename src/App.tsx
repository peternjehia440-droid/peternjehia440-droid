import React, { useState, useEffect } from 'react';
import { ViewType, ClassContext, SavedDocument, User, FormGrade, StudentRecord, LessonAttendance, StudentScoreRecord, TeacherReport } from './types';
import { TOPICS_DATA } from './data/topics';
import { INITIAL_USERS } from './data/initialUsers';
import { INITIAL_STUDENTS, INITIAL_ATTENDANCE, INITIAL_SCORES } from './data/initialStudents';
import { INITIAL_REPORTS } from './data/initialReports';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { PlannerView } from './components/PlannerView';
import { ResourceView } from './components/ResourceView';
import { LibraryView } from './components/LibraryView';
import { AssistantView } from './components/AssistantView';
import { LoginView } from './components/LoginView';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { TeachersView } from './components/TeachersView';
import { TeacherProgressView } from './components/TeacherProgressView';
import { StudentAttendanceView } from './components/StudentAttendanceView';
import { StudentScoresView } from './components/StudentScoresView';
import { SchoolStudentsView } from './components/SchoolStudentsView';
import { TeacherReportsView } from './components/TeacherReportsView';
import { SlidesView } from './components/SlidesView';

const STORAGE_KEY = 'eduplan-library';
const USERS_STORAGE_KEY = 'eduplan-users';
const SESSION_STORAGE_KEY = 'eduplan-session';
const STUDENTS_STORAGE_KEY = 'eduplan-students';
const ATTENDANCE_STORAGE_KEY = 'eduplan-attendance';
const SCORES_STORAGE_KEY = 'eduplan-scores';
const REPORTS_STORAGE_KEY = 'eduplan-reports';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');

  // Users state with local storage fallback
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem(USERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  });

  // Current session logged-in user
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const savedSession = localStorage.getItem(SESSION_STORAGE_KEY);
      if (savedSession) {
        if (savedSession === 'logged_out') return null;
        const user = JSON.parse(savedSession);
        return user;
      }
      // Default to Jane Wanjiru (teacher) if fresh start so user remains logged in on laptop
      const defaultUser = INITIAL_USERS[1] || INITIAL_USERS[0];
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(defaultUser));
      return defaultUser;
    } catch {
      return INITIAL_USERS[1] || null;
    }
  });

  // Students registry state
  const [students, setStudents] = useState<StudentRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STUDENTS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
    } catch {
      return INITIAL_STUDENTS;
    }
  });

  // Attendance records state
  const [attendanceLogs, setAttendanceLogs] = useState<LessonAttendance[]>(() => {
    try {
      const saved = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_ATTENDANCE;
    } catch {
      return INITIAL_ATTENDANCE;
    }
  });

  // Student score records state
  const [studentScores, setStudentScores] = useState<StudentScoreRecord[]>(() => {
    try {
      const saved = localStorage.getItem(SCORES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_SCORES;
    } catch {
      return INITIAL_SCORES;
    }
  });

  // Teacher reports state
  const [reports, setReports] = useState<TeacherReport[]>(() => {
    try {
      const saved = localStorage.getItem(REPORTS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_REPORTS;
    } catch {
      return INITIAL_REPORTS;
    }
  });

  // Active class context
  const [context, setContext] = useState<ClassContext>({
    subject: 'Physics',
    form: 'Form 1',
    duration: '40 minutes',
    topic: TOPICS_DATA['Physics']['Form 1'][0],
    customTopic: '',
  });

  // Saved documents library
  const [documents, setDocuments] = useState<SavedDocument[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed: SavedDocument[] = JSON.parse(saved);
      // Clean up legacy un-authored placeholder documents
      return parsed.filter((d) => Boolean(d.authorId));
    } catch {
      return [];
    }
  });

  // Last generated plan
  const [lastPlan, setLastPlan] = useState<SavedDocument | null>(null);

  // Document opened in library preview
  const [openLibraryDoc, setOpenLibraryDoc] = useState<SavedDocument | null>(null);

  // Change Password Modal state
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  // Persist users to localStorage whenever updated
  useEffect(() => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch (e) {
      console.error('Failed to persist users to localStorage', e);
    }
  }, [users]);

  // Save to localStorage whenever documents array updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
    } catch (e) {
      console.error('Failed to persist library to localStorage', e);
    }
  }, [documents]);

  // Save students to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(students));
    } catch (e) {
      console.error('Failed to persist students to localStorage', e);
    }
  }, [students]);

  // Save attendance to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(attendanceLogs));
    } catch (e) {
      console.error('Failed to persist attendance to localStorage', e);
    }
  }, [attendanceLogs]);

  // Save scores to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SCORES_STORAGE_KEY, JSON.stringify(studentScores));
    } catch (e) {
      console.error('Failed to persist student scores to localStorage', e);
    }
  }, [studentScores]);

  // Save reports to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
    } catch (e) {
      console.error('Failed to persist reports to localStorage', e);
    }
  }, [reports]);

  // Ensure default view matches user role on login/mount
  useEffect(() => {
    if (currentUser) {
      const adminViews: ViewType[] = ['teachers', 'teacher-progress', 'student-attendance', 'reports', 'assistant'];
      const teacherViews: ViewType[] = ['dashboard', 'planner', 'resources', 'library', 'student-scores', 'school-students', 'reports'];

      if (currentUser.role === 'admin' && !adminViews.includes(currentView)) {
        setCurrentView('teachers');
      } else if (currentUser.role === 'teacher' && !teacherViews.includes(currentView)) {
        setCurrentView('dashboard');
      }
    }
  }, [currentUser?.id, currentUser?.role]);

  // Sync teacher assigned forms & specialty into context when logged in
  useEffect(() => {
    if (currentUser && currentUser.role === 'teacher') {
      const teacherForms = currentUser.assignedForms && currentUser.assignedForms.length > 0
        ? currentUser.assignedForms
        : ['Form 1', 'Form 2', 'Form 3', 'Form 4'];
      
      const teacherSubject = (currentUser.subjectSpecialty as any) || context.subject;
      const targetForm = teacherForms.includes(context.form) 
        ? context.form 
        : (teacherForms[0] as FormGrade);
      
      const defaultTopic = TOPICS_DATA[teacherSubject]?.[targetForm]?.[0] || context.topic;

      setContext((prev) => ({
        ...prev,
        subject: teacherSubject,
        form: targetForm,
        topic: defaultTopic,
        customTopic: '',
      }));
    }
  }, [currentUser?.id]);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
      setCurrentView('teachers');
    } else {
      setCurrentView('dashboard');
    }
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save session to localStorage', e);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, 'logged_out');
    } catch (e) {
      console.error('Failed to clear session from localStorage', e);
    }
  };

  const handleAddUser = (newUser: User) => {
    setUsers((prev) => [newUser, ...prev]);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    if (currentUser?.id === updatedUser.id) {
      setCurrentUser(updatedUser);
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedUser));
    }
  };

  const handleDeleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const handleAddStudent = (newStudent: StudentRecord) => {
    setStudents((prev) => [newStudent, ...prev]);
  };

  const handleDeleteStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  };

  const handleAddAttendance = (newLog: LessonAttendance) => {
    setAttendanceLogs((prev) => [newLog, ...prev]);
  };

  const handleAddScore = (newScore: StudentScoreRecord) => {
    setStudentScores((prev) => [newScore, ...prev]);
  };

  const handleDeleteScore = (scoreId: string) => {
    setStudentScores((prev) => prev.filter((s) => s.id !== scoreId));
  };

  const handleAddReport = (newReport: TeacherReport) => {
    setReports((prev) => [newReport, ...prev]);
  };

  const handleUpdateReport = (updatedReport: TeacherReport) => {
    setReports((prev) => prev.map((r) => (r.id === updatedReport.id ? updatedReport : r)));
  };

  const handleUpdateContext = (newCtx: Partial<ClassContext>) => {
    setContext((prev) => ({ ...prev, ...newCtx }));
  };

  const handleSaveDoc = (doc: SavedDocument) => {
    const docWithAuthor: SavedDocument = {
      ...doc,
      authorId: doc.authorId || currentUser?.id,
      authorName: doc.authorName || currentUser?.name,
    };
    setDocuments((prev) => {
      // Check if duplicate id exists
      const exists = prev.some((d) => d.id === docWithAuthor.id);
      if (exists) return prev;
      return [docWithAuthor, ...prev];
    });
  };

  const handleDeleteDoc = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (openLibraryDoc?.id === id) {
      setOpenLibraryDoc(null);
    }
  };

  const handleUpdateDoc = (updatedDoc: SavedDocument) => {
    setDocuments((prev) => prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d)));
    if (lastPlan?.id === updatedDoc.id) {
      setLastPlan(updatedDoc);
    }
    if (openLibraryDoc?.id === updatedDoc.id) {
      setOpenLibraryDoc(updatedDoc);
    }
  };

  // Current user's accessible documents (teachers only see their own authored docs)
  const currentUserDocs = currentUser?.role === 'teacher'
    ? documents.filter((d) => d.authorId === currentUser.id)
    : documents;

  const lastActivityTs = currentUserDocs.length > 0 ? currentUserDocs[0].createdAt : null;

  // If not logged in, show Login Screen
  if (!currentUser) {
    return (
      <LoginView
        users={users}
        onLoginSuccess={handleLoginSuccess}
        onRegisterAdmin={handleAddUser}
      />
    );
  }

  return (
    <div id="app-shell" className="shell flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-sky-950">
      {/* Navigation Sidebar */}
      <Sidebar
        currentView={currentView}
        onSelectView={setCurrentView}
        savedCount={currentUserDocs.length}
        lastActivityTs={lastActivityTs}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenChangePassword={() => setShowChangePasswordModal(true)}
      />

      {/* Main Content Area */}
      <main id="main-content" className="main flex-1 min-w-0 p-4 sm:p-6 md:p-8 pb-16">
        {currentView === 'dashboard' && (
          <DashboardView
            documents={currentUserDocs}
            onNavigate={setCurrentView}
            onOpenDoc={setOpenLibraryDoc}
            currentUser={currentUser}
          />
        )}

        {currentView === 'planner' && (
          <PlannerView
            context={context}
            onUpdateContext={handleUpdateContext}
            onSaveDoc={handleSaveDoc}
            lastPlan={lastPlan}
            onSetLastPlan={setLastPlan}
            onUpdateDoc={handleUpdateDoc}
            currentUser={currentUser}
          />
        )}

        {currentView === 'resources' && (
          <ResourceView
            context={context}
            lastPlan={lastPlan}
            onNavigate={setCurrentView}
            onSaveDoc={handleSaveDoc}
            onUpdateDoc={handleUpdateDoc}
            currentUser={currentUser}
          />
        )}

        {currentView === 'library' && (
          <LibraryView
            documents={documents}
            onDeleteDoc={handleDeleteDoc}
            openDoc={openLibraryDoc}
            onSelectDoc={setOpenLibraryDoc}
            onSaveDoc={handleSaveDoc}
            onUpdateDoc={handleUpdateDoc}
            currentUser={currentUser}
          />
        )}

        {currentView === 'assistant' && (
          <AssistantView
            context={context}
            onNavigate={setCurrentView}
            onSaveDoc={handleSaveDoc}
            currentUser={currentUser}
          />
        )}

        {currentView === 'slides' && <SlidesView />}

        {currentView === 'teachers' && currentUser.role === 'admin' && (
          <TeachersView
            currentUser={currentUser}
            users={users}
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
            students={students}
            scores={studentScores}
            documents={documents}
            reports={reports}
          />
        )}

        {currentView === 'teacher-progress' && currentUser.role === 'admin' && (
          <TeacherProgressView
            users={users}
            documents={documents}
          />
        )}

        {currentView === 'student-attendance' && (
          <StudentAttendanceView
            currentUser={currentUser}
            users={users}
            students={students}
            attendanceLogs={attendanceLogs}
            onAddAttendance={handleAddAttendance}
          />
        )}

        {currentView === 'student-scores' && (
          <StudentScoresView
            currentUser={currentUser}
            students={students}
            scores={studentScores}
            onAddScore={handleAddScore}
            onDeleteScore={handleDeleteScore}
          />
        )}

        {currentView === 'school-students' && (
          <SchoolStudentsView
            currentUser={currentUser}
            students={students}
            onAddStudent={handleAddStudent}
            onDeleteStudent={handleDeleteStudent}
          />
        )}

        {currentView === 'reports' && (
          <TeacherReportsView
            currentUser={currentUser}
            users={users}
            reports={reports}
            onAddReport={handleAddReport}
            onUpdateReport={handleUpdateReport}
          />
        )}
      </main>

      {showChangePasswordModal && (
        <ChangePasswordModal
          currentUser={currentUser}
          onClose={() => setShowChangePasswordModal(false)}
          onUpdateUser={handleUpdateUser}
        />
      )}
    </div>
  );
}
