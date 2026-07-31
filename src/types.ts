export type ViewType = 
  | 'dashboard' 
  | 'planner' 
  | 'resources' 
  | 'library' 
  | 'assistant' 
  | 'teachers' 
  | 'teacher-progress' 
  | 'student-attendance' 
  | 'student-scores' 
  | 'school-students'
  | 'reports'
  | 'slides';

export interface SlideItem {
  id: string;
  title: string;
  subtitle?: string;
  bullets: string[];
  category: 'title' | 'problem' | 'solution' | 'features' | 'impact' | 'next-steps';
  speakerNotes?: string;
}

export type UserRole = 'admin' | 'teacher';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  subjectSpecialty?: string;
  assignedSubjects?: SubjectName[];
  assignedForms?: string[];
  createdAt: number;
  status: 'active' | 'suspended';
}

export type SubjectName =
  | 'Physics'
  | 'Mathematics'
  | 'Chemistry'
  | 'Biology'
  | 'English'
  | 'Kiswahili'
  | 'Geography'
  | 'History and Government';

export type FormGrade = 'Form 1' | 'Form 2' | 'Form 3' | 'Form 4';

export type ResourceType =
  | 'Lesson plan'
  | 'Student notes'
  | 'Teacher notes'
  | 'Worksheet'
  | 'Homework'
  | 'Quiz'
  | 'Exam questions'
  | 'Practical / experiment'
  | 'Revision summary'
  | 'Teacher Report'
  | 'Guidance note';

export interface SavedDocument {
  id: string;
  type: ResourceType;
  subject: SubjectName;
  form: FormGrade;
  topic: string;
  duration?: string;
  text: string;
  createdAt: number;
  authorId?: string;
  authorName?: string;
}

export interface ClassContext {
  subject: SubjectName;
  form: FormGrade;
  duration: string;
  topic: string;
  customTopic?: string;
}

export interface ResignationRecord {
  id: string;
  userId: string;
  teacherName: string;
  teacherEmail: string;
  subjectSpecialty?: string;
  assignedForms?: string[];
  departureCategory: string;
  effectiveDate: string;
  reasonsAndNotes: string;
  handoverCompleted: boolean;
  offboardedBy: string;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export type EnrollmentStatus = 'Active (In School)' | 'Graduated (Alumni)' | 'Transferred / Inactive';

export interface StudentRecord {
  id: string;
  name: string;
  admNo: string;
  form: FormGrade;
  stream: 'East' | 'West' | 'North' | 'South';
  gender: 'Male' | 'Female';
  guardianPhone: string;
  imageUrl?: string;
  admissionYear: number;
  enrollmentStatus: EnrollmentStatus;
  status?: 'present' | 'absent';
}

export interface LessonAttendance {
  id: string;
  teacherId: string;
  teacherName: string;
  subject: SubjectName;
  form: FormGrade;
  lessonTopic: string;
  date: string;
  presentCount: number;
  absentCount: number;
  presentStudents: string[]; // names or admNos
  absentStudents: string[]; // names or admNos
  notes?: string;
  timestamp: number;
}

export interface StudentScoreRecord {
  id: string;
  studentId: string;
  studentName: string;
  admNo: string;
  form: FormGrade;
  subject: SubjectName;
  assessmentTitle: string;
  score: number; // out of 100
  cbcRubric: 'Exceeding Expectations' | 'Meeting Expectations' | 'Approaching Expectations' | 'Below Expectations';
  teacherId?: string;
  teacherName: string;
  date: string;
  remarks: string;
}

export interface TeacherReport {
  id: string;
  teacherId: string;
  teacherName: string;
  reportType: 'Weekly Syllabus Coverage' | 'Class Performance & Conduct' | 'Special Needs & Intervention' | 'Lab & Learning Material Requisition' | 'Termly Progress Summary';
  subject: SubjectName;
  form: FormGrade;
  title: string;
  summary: string;
  keyChallenges?: string;
  actionPlan?: string;
  dateSubmitted: string;
  timestamp: number;
  status: 'Pending Review' | 'Reviewed & Approved' | 'Requires Follow-up';
  adminFeedback?: string;
}

