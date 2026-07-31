import { User } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user-admin-1',
    name: 'Principal / System Admin',
    email: 'admin@school.ac.ke',
    password: 'admin123',
    role: 'admin',
    subjectSpecialty: 'Administration',
    assignedForms: ['Form 1', 'Form 2', 'Form 3', 'Form 4'],
    createdAt: Date.now() - 86400000 * 30,
    status: 'active',
  },
  {
    id: 'user-teacher-1',
    name: 'Jane Wanjiru',
    email: 'j.wanjiru@school.ac.ke',
    password: 'teacher123',
    role: 'teacher',
    subjectSpecialty: 'Physics',
    assignedSubjects: ['Physics', 'Chemistry'],
    assignedForms: ['Form 1', 'Form 2', 'Form 3', 'Form 4'],
    createdAt: Date.now() - 86400000 * 14,
    status: 'active',
  },
  {
    id: 'user-teacher-2',
    name: 'David Omondi',
    email: 'd.omondi@school.ac.ke',
    password: 'teacher123',
    role: 'teacher',
    subjectSpecialty: 'Mathematics',
    assignedSubjects: ['Mathematics', 'Physics'],
    assignedForms: ['Form 1', 'Form 2'],
    createdAt: Date.now() - 86400000 * 7,
    status: 'active',
  },
];
