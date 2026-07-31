import React, { useState } from 'react';
import { User, SavedDocument } from '../types';
import { 
  TrendingUp, 
  BookOpen, 
  FileCheck2, 
  Users, 
  Calendar, 
  Award, 
  Layers, 
  CheckCircle2, 
  Search,
  Clock,
  ChevronRight
} from 'lucide-react';
import { timeAgo } from '../utils/download';

interface TeacherProgressViewProps {
  users: User[];
  documents: SavedDocument[];
}

export const TeacherProgressView: React.FC<TeacherProgressViewProps> = ({
  users,
  documents,
}) => {
  const [search, setSearch] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');

  const teachersOnly = users.filter((u) => u.role === 'teacher');

  const filteredTeachers = teachersOnly.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) || 
                          t.email.toLowerCase().includes(search.toLowerCase());
    const matchesSpecialty = selectedSpecialty === 'all' || t.subjectSpecialty === selectedSpecialty;
    return matchesSearch && matchesSpecialty;
  });

  const totalPlans = documents.filter((d) => d.type === 'Lesson plan').length;
  const totalResources = documents.length - totalPlans;

  return (
    <section id="view-teacher-progress" className="flex flex-col gap-6 animate-fadeIn">
      {/* Header */}
      <div className="viewhead bg-white border border-sky-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono-custom text-xs uppercase tracking-widest text-sky-700 font-bold bg-sky-100 px-2.5 py-0.5 rounded-full border border-sky-200">
              Admin Monitoring Portal
            </span>
          </div>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-sky-950 tracking-tight">
            Teacher Activity & Progress Monitor
          </h1>
          <p className="sub text-sky-800/80 text-sm max-w-2xl mt-1">
            Track teacher engagement, CBC lesson planning milestones, and generated instructional resources across all departments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5 text-center">
            <span className="block font-mono-custom text-[10px] uppercase text-sky-600 font-bold">Total Staff</span>
            <span className="font-heading font-bold text-lg text-sky-950">{teachersOnly.length} Teachers</span>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-center">
            <span className="block font-mono-custom text-[10px] uppercase text-emerald-700 font-bold">Total Docs Built</span>
            <span className="font-heading font-bold text-lg text-emerald-950">{documents.length}</span>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card bg-white border border-sky-200/80 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3 rounded-xl bg-sky-100 text-sky-700 border border-sky-200">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="block font-mono-custom text-xs uppercase text-sky-600 font-semibold">Active Teachers</span>
            <span className="font-heading font-bold text-2xl text-sky-950">{teachersOnly.length}</span>
          </div>
        </div>

        <div className="card bg-white border border-sky-200/80 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3 rounded-xl bg-indigo-100 text-indigo-700 border border-indigo-200">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="block font-mono-custom text-xs uppercase text-indigo-600 font-semibold">Lesson Plans Built</span>
            <span className="font-heading font-bold text-2xl text-indigo-950">{totalPlans}</span>
          </div>
        </div>

        <div className="card bg-white border border-sky-200/80 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200">
            <FileCheck2 className="w-6 h-6" />
          </div>
          <div>
            <span className="block font-mono-custom text-xs uppercase text-emerald-600 font-semibold">Worksheets & Quizzes</span>
            <span className="font-heading font-bold text-2xl text-emerald-950">{totalResources}</span>
          </div>
        </div>

        <div className="card bg-white border border-sky-200/80 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="p-3 rounded-xl bg-amber-100 text-amber-700 border border-amber-200">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="block font-mono-custom text-xs uppercase text-amber-700 font-semibold">Avg Content / Teacher</span>
            <span className="font-heading font-bold text-2xl text-amber-950">
              {teachersOnly.length > 0 ? (documents.length / teachersOnly.length).toFixed(1) : 0}
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-sky-200/80 shadow-xs">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-sky-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search teacher by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-sky-50/50 border border-sky-200 rounded-xl pl-10 pr-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="font-mono-custom text-xs text-sky-700 font-semibold whitespace-nowrap">Filter Specialty:</label>
          <select
            value={selectedSpecialty}
            onChange={(e) => setSelectedSpecialty(e.target.value)}
            className="bg-sky-50/50 border border-sky-200 rounded-xl px-3 py-2 text-xs text-sky-950 focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value="all">All Specialties</option>
            <option value="Physics">Physics</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Biology">Biology</option>
            <option value="English">English</option>
            <option value="Kiswahili">Kiswahili</option>
            <option value="Geography">Geography</option>
            <option value="History and Government">History & Government</option>
          </select>
        </div>
      </div>

      {/* Teacher Progress Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTeachers.map((teacher) => {
          // Count documents generated for teacher's subject specialty
          const teacherSubjectDocs = documents.filter(
            (d) => d.subject === teacher.subjectSpecialty
          );
          const plansCount = teacherSubjectDocs.filter((d) => d.type === 'Lesson plan').length;
          const resourceCount = teacherSubjectDocs.length - plansCount;
          const assignedFormsText = teacher.assignedForms && teacher.assignedForms.length > 0
            ? teacher.assignedForms.join(', ')
            : 'Form 1 - Form 4';

          return (
            <div
              key={teacher.id}
              className="bg-white border border-sky-200/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:border-sky-300 transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-sky-100 border border-sky-300 text-sky-800 font-bold font-heading flex items-center justify-center text-base shrink-0 shadow-xs">
                    {teacher.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-base text-sky-950">{teacher.name}</h3>
                    <span className="text-xs font-mono-custom text-sky-700 block">{teacher.email}</span>
                  </div>
                </div>

                <span className="font-mono-custom text-[11px] bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Active Teacher
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-sky-50/60 rounded-xl p-3.5 border border-sky-100">
                <div>
                  <span className="block font-mono-custom text-[10px] uppercase text-sky-600 font-semibold">Subject Specialty</span>
                  <span className="font-heading font-bold text-sm text-sky-950">{teacher.subjectSpecialty || 'General Science'}</span>
                </div>
                <div>
                  <span className="block font-mono-custom text-[10px] uppercase text-sky-600 font-semibold">Assigned Forms</span>
                  <span className="font-mono-custom font-bold text-xs text-sky-900">{assignedFormsText}</span>
                </div>
              </div>

              {/* Progress metrics */}
              <div className="flex items-center justify-between border-t border-sky-100 pt-3">
                <div className="flex items-center gap-4 text-xs">
                  <div>
                    <span className="text-sky-600 block text-[10px] font-mono-custom uppercase font-semibold">Plans</span>
                    <b className="text-sky-950 font-bold text-sm">{plansCount}</b>
                  </div>
                  <div className="border-l border-sky-200 pl-4">
                    <span className="text-sky-600 block text-[10px] font-mono-custom uppercase font-semibold">Resources</span>
                    <b className="text-sky-950 font-bold text-sm">{resourceCount}</b>
                  </div>
                </div>

                <div className="font-mono-custom text-[11px] text-sky-700 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-sky-500" />
                  <span>Joined {timeAgo(teacher.createdAt)}</span>
                </div>
              </div>
            </div>
          );
        })}

        {filteredTeachers.length === 0 && (
          <div className="col-span-full bg-white border border-sky-200/80 rounded-2xl p-12 text-center text-sky-800/80">
            <Users className="w-10 h-10 text-sky-300 mx-auto mb-2" />
            <p className="font-heading font-bold text-sky-950">No teachers matched your search filter.</p>
            <p className="text-xs text-sky-700 mt-1">Try resetting the specialty filter or adding a new teacher in Teacher Admin.</p>
          </div>
        )}
      </div>
    </section>
  );
};
