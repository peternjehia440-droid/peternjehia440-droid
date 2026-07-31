import React, { useState } from 'react';
import { User, StudentRecord, StudentScoreRecord, SavedDocument, TeacherReport } from '../types';
import { 
  BarChart3, 
  PieChart as PieIcon, 
  TrendingUp, 
  Users, 
  Award, 
  GraduationCap, 
  BookOpen, 
  ShieldCheck, 
  CheckCircle2, 
  Activity,
  Layers,
  Sparkles
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area
} from 'recharts';

interface AdminChartsSectionProps {
  users: User[];
  students?: StudentRecord[];
  scores?: StudentScoreRecord[];
  documents?: SavedDocument[];
  reports?: TeacherReport[];
}

const COLORS = {
  primary: '#0284c7', // Sky 600
  secondary: '#0369a1', // Sky 700
  emerald: '#059669', // Emerald 600
  purple: '#7c3aed', // Purple 600
  amber: '#d97706', // Amber 600
  rose: '#e11d48', // Rose 600
  indigo: '#4f46e5', // Indigo 600
  teal: '#0d9488', // Teal 600
};

const PIE_COLORS = [COLORS.emerald, COLORS.purple, COLORS.amber, COLORS.rose];

export const AdminChartsSection: React.FC<AdminChartsSectionProps> = ({
  users,
  students = [],
  scores = [],
  documents = [],
  reports = [],
}) => {
  const [activeChartTab, setActiveChartTab] = useState<'overview' | 'students' | 'academic'>('overview');

  // --- 1. USER ROLES & STATUS BREAKDOWN ---
  const activeTeachersCount = users.filter((u) => u.role === 'teacher' && u.status === 'active').length;
  const adminCount = users.filter((u) => u.role === 'admin' && u.status === 'active').length;
  const suspendedCount = users.filter((u) => u.status !== 'active').length;

  const userRoleData = [
    { name: 'Active Teachers', value: activeTeachersCount, color: COLORS.emerald },
    { name: 'System Admins', value: adminCount, color: COLORS.purple },
    { name: 'Suspended / Offboarded', value: suspendedCount, color: COLORS.amber },
  ].filter((d) => d.value > 0);

  // --- 2. TEACHING STAFF BY SUBJECT SPECIALTY ---
  const subjectMap: Record<string, number> = {};
  users.forEach((u) => {
    if (u.role === 'teacher') {
      const subjects = u.assignedSubjects && u.assignedSubjects.length > 0
        ? u.assignedSubjects
        : [u.subjectSpecialty || 'Physics'];
      
      subjects.forEach((subj) => {
        subjectMap[subj] = (subjectMap[subj] || 0) + 1;
      });
    }
  });

  const subjectData = Object.keys(subjectMap).map((subj) => ({
    name: subj.length > 12 ? `${subj.slice(0, 10)}...` : subj,
    fullName: subj,
    teachers: subjectMap[subj],
  })).sort((a, b) => b.teachers - a.teachers);

  // --- 3. STUDENT ENROLMENT & COHORT BREAKDOWN ---
  const [selectedCohortYear, setSelectedCohortYear] = useState<string>('all');
  const [selectedCohortStatus, setSelectedCohortStatus] = useState<'all' | 'active' | 'alumni'>('all');

  const availableIntakeYears: string[] = (Array.from(
    new Set(students.map((s) => String(s.admissionYear || 2026)))
  ) as string[]).sort((a, b) => Number(b) - Number(a));

  const filteredCohortStudents = students.filter((s) => {
    const matchesYear = selectedCohortYear === 'all' || String(s.admissionYear || 2026) === selectedCohortYear;
    const status = s.enrollmentStatus || 'Active (In School)';
    let matchesStatus = true;
    if (selectedCohortStatus === 'active') {
      matchesStatus = status === 'Active (In School)';
    } else if (selectedCohortStatus === 'alumni') {
      matchesStatus = status === 'Graduated (Alumni)';
    }
    return matchesYear && matchesStatus;
  });

  const activeCohortCount = filteredCohortStudents.filter((s) => (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)').length;
  const alumniCohortCount = filteredCohortStudents.filter((s) => s.enrollmentStatus === 'Graduated (Alumni)').length;

  const form1CohortCount = filteredCohortStudents.filter((s) => s.form === 'Form 1' && (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)').length;
  const form2CohortCount = filteredCohortStudents.filter((s) => s.form === 'Form 2' && (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)').length;
  const form3CohortCount = filteredCohortStudents.filter((s) => s.form === 'Form 3' && (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)').length;
  const form4CohortCount = filteredCohortStudents.filter((s) => s.form === 'Form 4' && (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)').length;

  const studentCohortData = [
    { form: 'Form 1', count: form1CohortCount },
    { form: 'Form 2', count: form2CohortCount },
    { form: 'Form 3', count: form3CohortCount },
    { form: 'Form 4', count: form4CohortCount },
    { form: 'Alumni', count: alumniCohortCount },
  ];

  // --- 4. CBC RUBRIC ASSESSMENT EVALUATION ---
  const rubricCounts: Record<string, number> = {
    'Exceeding Expectations': 0,
    'Meeting Expectations': 0,
    'Approaching Expectations': 0,
    'Below Expectations': 0,
  };

  scores.forEach((sc) => {
    if (rubricCounts[sc.cbcRubric] !== undefined) {
      rubricCounts[sc.cbcRubric]++;
    }
  });

  const rubricData = [
    { name: 'Exceeding (80-100%)', short: 'Exceeding', value: rubricCounts['Exceeding Expectations'], color: COLORS.emerald },
    { name: 'Meeting (65-79%)', short: 'Meeting', value: rubricCounts['Meeting Expectations'], color: COLORS.primary },
    { name: 'Approaching (50-64%)', short: 'Approaching', value: rubricCounts['Approaching Expectations'], color: COLORS.amber },
    { name: 'Below (<50%)', short: 'Below', value: rubricCounts['Below Expectations'], color: COLORS.rose },
  ];

  // Custom Chart Tooltip Component
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataItem = payload[0];
      return (
        <div className="bg-sky-950 text-white px-3.5 py-2.5 rounded-xl text-xs font-mono-custom shadow-xl border border-sky-800 flex flex-col gap-1">
          <p className="font-bold text-sky-200">{label || dataItem.name}</p>
          <p className="text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dataItem.color || dataItem.fill || '#0284c7' }} />
            <span>Count: <b className="text-sky-300">{dataItem.value}</b></span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white border border-sky-200/80 rounded-2xl p-6 shadow-md shadow-sky-900/5 flex flex-col gap-6">
      
      {/* Section Header & Sub-Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sky-100 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-4 h-4 text-sky-600" />
            <span className="font-mono-custom text-xs uppercase tracking-widest text-sky-700 font-bold">
              School Analytics & Operational Insights
            </span>
          </div>
          <h2 className="font-heading font-bold text-xl text-sky-950">
            Administrative Data Visualization Charts
          </h2>
        </div>

        {/* Filter Navigation */}
        <div className="flex items-center gap-1.5 bg-sky-50 p-1 rounded-xl border border-sky-200/80 self-start sm:self-auto">
          <button
            onClick={() => setActiveChartTab('overview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono-custom font-bold transition-all cursor-pointer ${
              activeChartTab === 'overview'
                ? 'bg-white text-sky-950 shadow-xs border border-sky-200'
                : 'text-sky-700 hover:text-sky-950'
            }`}
          >
            Staff & Users
          </button>
          <button
            onClick={() => setActiveChartTab('students')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono-custom font-bold transition-all cursor-pointer ${
              activeChartTab === 'students'
                ? 'bg-white text-sky-950 shadow-xs border border-sky-200'
                : 'text-sky-700 hover:text-sky-950'
            }`}
          >
            Student Cohorts
          </button>
          <button
            onClick={() => setActiveChartTab('academic')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono-custom font-bold transition-all cursor-pointer ${
              activeChartTab === 'academic'
                ? 'bg-white text-sky-950 shadow-xs border border-sky-200'
                : 'text-sky-700 hover:text-sky-950'
            }`}
          >
            CBC Academic Rubrics
          </button>
        </div>
      </div>

      {/* --- TAB 1: OVERVIEW & TEACHING STAFF CHARTS --- */}
      {activeChartTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
          
          {/* Donut Chart: User Roles Breakdown */}
          <div className="bg-sky-50/40 border border-sky-100 rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-heading font-bold text-base text-sky-950 flex items-center gap-2">
                  <Users className="w-4 h-4 text-sky-600" />
                  User Account & Role Composition
                </h3>
                <p className="text-xs text-sky-700 font-sans-custom">
                  Total system users categorized by access level & status
                </p>
              </div>
              <span className="font-mono-custom text-xs font-bold text-sky-800 bg-sky-100 px-2.5 py-1 rounded-full border border-sky-200">
                {users.length} Total Users
              </span>
            </div>

            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={userRoleData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {userRoleData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Custom Legend */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-sky-100/80">
              <div className="flex flex-col items-center text-center">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                  <span className="font-mono-custom text-[11px] font-bold text-sky-900">Active Teachers</span>
                </div>
                <span className="font-heading font-bold text-lg text-sky-950">{activeTeachersCount}</span>
              </div>

              <div className="flex flex-col items-center text-center border-x border-sky-200/60">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
                  <span className="font-mono-custom text-[11px] font-bold text-sky-900">System Admins</span>
                </div>
                <span className="font-heading font-bold text-lg text-sky-950">{adminCount}</span>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
                  <span className="font-mono-custom text-[11px] font-bold text-sky-900">Suspended</span>
                </div>
                <span className="font-heading font-bold text-lg text-sky-950">{suspendedCount}</span>
              </div>
            </div>
          </div>

          {/* Bar Chart: Teaching Staff Subject Specialties */}
          <div className="bg-sky-50/40 border border-sky-100 rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-heading font-bold text-base text-sky-950 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-sky-600" />
                  Teaching Staff Subject Coverage
                </h3>
                <p className="text-xs text-sky-700 font-sans-custom">
                  Number of active teachers assigned per subject discipline
                </p>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 10, fill: '#0369a1', fontFamily: 'monospace' }} 
                    angle={-25}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fontSize: 10, fill: '#0369a1', fontFamily: 'monospace' }} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="teachers" fill="#0284c7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono-custom text-sky-700 pt-2 border-t border-sky-100">
              <span>Primary Subjects: <b>{subjectData.length}</b></span>
              <span>Total Specialization Assignments: <b>{users.filter(u => u.role === 'teacher').length} Teachers</b></span>
            </div>
          </div>

        </div>
      )}

      {/* --- TAB 2: STUDENT ENROLMENT & COHORTS CHARTS --- */}
      {activeChartTab === 'students' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
          
          {/* Bar Chart: Enrolment by Form / Cohort with Year & Status Controls */}
          <div className="bg-sky-50/40 border border-sky-100 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading font-bold text-base text-sky-950 flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-sky-600" />
                    Student Cohort Distribution & Year Filter
                  </h3>
                  <p className="text-xs text-sky-700 font-sans-custom">
                    Select intake year to compare active classes in school (Form 1–4) vs graduated alumni.
                  </p>
                </div>
                <span className="font-mono-custom text-xs font-bold text-sky-800 bg-sky-100 px-2.5 py-1 rounded-full border border-sky-200 shrink-0">
                  {filteredCohortStudents.length} Filtered Records
                </span>
              </div>

              {/* Year & Status Interactive Filter Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 bg-white p-2.5 rounded-xl border border-sky-200/80 shadow-2xs">
                
                {/* Year Dropdown Filter */}
                <div className="flex items-center gap-2">
                  <span className="font-mono-custom text-xs text-sky-800 font-bold uppercase">Intake Year:</span>
                  <select
                    value={selectedCohortYear}
                    onChange={(e) => setSelectedCohortYear(e.target.value)}
                    className="bg-sky-50 border border-sky-200 text-sky-950 rounded-lg px-2.5 py-1 text-xs font-mono-custom font-bold focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    <option value="all">All Admission Intake Years</option>
                    {availableIntakeYears.map((yr) => (
                      <option key={yr} value={yr}>{yr} Intake Cohort</option>
                    ))}
                  </select>
                </div>

                {/* Status Toggle Filter */}
                <div className="flex items-center gap-1 bg-sky-100/60 p-1 rounded-lg border border-sky-200/60">
                  <button
                    type="button"
                    onClick={() => setSelectedCohortStatus('all')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono-custom font-bold transition-all cursor-pointer ${
                      selectedCohortStatus === 'all'
                        ? 'bg-sky-600 text-white shadow-2xs'
                        : 'text-sky-800 hover:text-sky-950'
                    }`}
                  >
                    All Statuses
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCohortStatus('active')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono-custom font-bold transition-all cursor-pointer ${
                      selectedCohortStatus === 'active'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'text-sky-800 hover:text-sky-950'
                    }`}
                  >
                    Active Enrolled
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCohortStatus('alumni')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono-custom font-bold transition-all cursor-pointer ${
                      selectedCohortStatus === 'alumni'
                        ? 'bg-purple-600 text-white shadow-2xs'
                        : 'text-sky-800 hover:text-sky-950'
                    }`}
                  >
                    Alumni Only
                  </button>
                </div>

              </div>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentCohortData} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="form" tick={{ fontSize: 10, fill: '#0369a1', fontFamily: 'monospace' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#0369a1', fontFamily: 'monospace' }} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" fill="#0369a1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono-custom text-sky-700 pt-2 border-t border-sky-100">
              <span>Active In School: <b>{activeCohortCount} Students</b></span>
              <span>Alumni Archives: <b>{alumniCohortCount} Graduates</b></span>
            </div>
          </div>

          {/* Breakdown summary card */}
          <div className="bg-sky-950 text-white rounded-xl p-5 border border-sky-800 flex flex-col justify-between shadow-lg">
            <div>
              <span className="font-mono-custom text-xs uppercase tracking-widest text-sky-300 font-bold bg-white/10 px-2.5 py-0.5 rounded-full border border-white/20">
                School Cohort Structure
              </span>
              <h3 className="font-heading font-bold text-xl text-white mt-2">
                Secondary School Academic Year Audit
              </h3>
              <p className="text-xs text-sky-200/90 font-sans-custom mt-1 leading-relaxed">
                In Kenya secondary school, Form 1 to Form 4 students attend school during the same academic year across different class streams. Alumni are students who completed Form 4 candidate national assessments and graduated.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 my-4">
              <div className="bg-sky-900/80 border border-sky-700/80 rounded-xl p-3">
                <span className="font-mono-custom text-[10px] uppercase text-sky-300 font-bold block">
                  Active Enrolled Ratio
                </span>
                <span className="font-heading font-bold text-2xl text-white">
                  {students.length > 0 ? Math.round((students.filter(s => (s.enrollmentStatus || 'Active (In School)') === 'Active (In School)').length / students.length) * 100) : 0}%
                </span>
              </div>
              <div className="bg-purple-900/60 border border-purple-700/60 rounded-xl p-3">
                <span className="font-mono-custom text-[10px] uppercase text-purple-300 font-bold block">
                  Total Alumni Retention
                </span>
                <span className="font-heading font-bold text-2xl text-white">
                  {students.filter(s => s.enrollmentStatus === 'Graduated (Alumni)').length} Students
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono-custom text-sky-300 bg-white/5 p-2.5 rounded-xl border border-white/10">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Use the Year Selector above to view specific intake cohorts (2026, 2025, etc.)</span>
            </div>
          </div>

        </div>
      )}

      {/* --- TAB 3: ACADEMIC & CBC RUBRICS CHARTS --- */}
      {activeChartTab === 'academic' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
          
          {/* Pie Chart: CBC Rubric Performance */}
          <div className="bg-sky-50/40 border border-sky-100 rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-heading font-bold text-base text-sky-950 flex items-center gap-2">
                  <Award className="w-4 h-4 text-sky-600" />
                  CBC Assessment Rubric Distribution
                </h3>
                <p className="text-xs text-sky-700 font-sans-custom">
                  Student evaluation breakdown across CBC performance bands
                </p>
              </div>
              <span className="font-mono-custom text-xs font-bold text-sky-800 bg-sky-100 px-2.5 py-1 rounded-full border border-sky-200">
                {scores.length} Evaluations Recorded
              </span>
            </div>

            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={rubricData}
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    dataKey="value"
                    label={({ short, value }) => value > 0 ? `${short}: ${value}` : ''}
                  >
                    {rubricData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-sky-100">
              <div className="flex items-center gap-2 text-xs font-mono-custom text-sky-900">
                <span className="w-3 h-3 rounded-full bg-emerald-600 shrink-0" />
                <span>Exceeding: <b>{rubricCounts['Exceeding Expectations']}</b></span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono-custom text-sky-900">
                <span className="w-3 h-3 rounded-full bg-sky-600 shrink-0" />
                <span>Meeting: <b>{rubricCounts['Meeting Expectations']}</b></span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono-custom text-sky-900">
                <span className="w-3 h-3 rounded-full bg-amber-600 shrink-0" />
                <span>Approaching: <b>{rubricCounts['Approaching Expectations']}</b></span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono-custom text-sky-900">
                <span className="w-3 h-3 rounded-full bg-rose-600 shrink-0" />
                <span>Below: <b>{rubricCounts['Below Expectations']}</b></span>
              </div>
            </div>
          </div>

          {/* Instructional Resource & Planning Output */}
          <div className="bg-sky-50/40 border border-sky-100 rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-heading font-bold text-base text-sky-950 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-sky-600" />
                  Teacher Document & Resource Creation Output
                </h3>
                <p className="text-xs text-sky-700 font-sans-custom">
                  Instructional materials generated by teachers in workspace
                </p>
              </div>
              <span className="font-mono-custom text-xs font-bold text-sky-800 bg-sky-100 px-2.5 py-1 rounded-full border border-sky-200">
                {documents.length} Saved Docs
              </span>
            </div>

            <div className="flex flex-col gap-3 my-auto">
              <div className="bg-white p-3.5 rounded-xl border border-sky-200/80 shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-sky-100 text-sky-700">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-heading font-bold text-sm text-sky-950 block">CBC Lesson Plans</span>
                    <span className="text-[11px] font-mono-custom text-sky-700">Full 40-min structured plans</span>
                  </div>
                </div>
                <span className="font-heading font-bold text-xl text-sky-950">
                  {documents.filter((d) => d.type === 'Lesson plan').length}
                </span>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-sky-200/80 shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-heading font-bold text-sm text-sky-950 block">Worksheets & Quizzes</span>
                    <span className="text-[11px] font-mono-custom text-sky-700">Practice questions & rubrics</span>
                  </div>
                </div>
                <span className="font-heading font-bold text-xl text-emerald-950">
                  {documents.filter((d) => d.type !== 'Lesson plan').length}
                </span>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-sky-200/80 shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-100 text-purple-700">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-heading font-bold text-sm text-sky-950 block">Teacher Reports Submitted</span>
                    <span className="text-[11px] font-mono-custom text-sky-700">Termly progress & administrative submissions</span>
                  </div>
                </div>
                <span className="font-heading font-bold text-xl text-purple-950">
                  {reports.length}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono-custom text-sky-700 pt-2 border-t border-sky-100">
              <span>Total CBC Material Library: <b>{documents.length + reports.length} Artifacts</b></span>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
