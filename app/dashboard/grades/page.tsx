'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '../../../lib/supabase/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';
import { materialCard, materialButton, materialIcon, materialTypography, dashboardComponents } from '@/lib/material-design';

interface Assignment {
  id: string;
  name: string;
  className: string;
  dueDate: string;
  score?: number;
  status: 'graded' | 'pending' | 'missing';
}

interface SubjectData {
  name: string;
  average: number;
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
  teacher: string;
  color: string;
  assignments: Assignment[];
  history: { date: string; score: number }[];
}

interface GradesData {
  gpa: number;
  subjects: SubjectData[];
  overallProgress: { date: string; score: number }[];
  aiInsights: string[];
}

const Grades = () => {
  const [gradesData, setGradesData] = useState<GradesData>({
    gpa: 3.7,
    subjects: [
      {
        name: 'Mathematics',
        average: 92,
        trend: 'up',
        trendValue: 5,
        teacher: 'Ms. Johnson',
        color: '#3B82F6',
        assignments: [
          { id: '1', name: 'Calculus Quiz', className: 'Mathematics', dueDate: '2024-04-15', score: 88, status: 'graded' },
          { id: '2', name: 'Algebra Test', className: 'Mathematics', dueDate: '2024-04-10', score: 95, status: 'graded' },
          { id: '3', name: 'Geometry Project', className: 'Mathematics', dueDate: '2024-04-20', score: undefined, status: 'pending' }
        ],
        history: [
          { date: 'Jan', score: 85 },
          { date: 'Feb', score: 88 },
          { date: 'Mar', score: 92 }
        ]
      },
      {
        name: 'Physics',
        average: 78,
        trend: 'down',
        trendValue: -3,
        teacher: 'Dr. Smith',
        color: '#10B981',
        assignments: [
          { id: '4', name: 'Mechanics Lab', className: 'Physics', dueDate: '2024-04-12', score: 82, status: 'graded' },
          { id: '5', name: 'Waves Quiz', className: 'Physics', dueDate: '2024-04-08', score: 75, status: 'graded' },
          { id: '6', name: 'Optics Test', className: 'Physics', dueDate: '2024-04-18', score: undefined, status: 'pending' }
        ],
        history: [
          { date: 'Jan', score: 82 },
          { date: 'Feb', score: 80 },
          { date: 'Mar', score: 78 }
        ]
      },
      {
        name: 'Literature',
        average: 85,
        trend: 'stable',
        trendValue: 0,
        teacher: 'Ms. Davis',
        color: '#8B5CF6',
        assignments: [
          { id: '7', name: 'Essay Assignment', className: 'Literature', dueDate: '2024-04-14', score: 87, status: 'graded' },
          { id: '8', name: 'Poetry Analysis', className: 'Literature', dueDate: '2024-04-09', score: 83, status: 'graded' },
          { id: '9', name: 'Book Report', className: 'Literature', dueDate: '2024-04-22', score: undefined, status: 'pending' }
        ],
        history: [
          { date: 'Jan', score: 84 },
          { date: 'Feb', score: 86 },
          { date: 'Mar', score: 85 }
        ]
      },
      {
        name: 'Chemistry',
        average: 88,
        trend: 'up',
        trendValue: 7,
        teacher: 'Dr. Brown',
        color: '#EF4444',
        assignments: [
          { id: '10', name: 'Organic Chemistry Quiz', className: 'Chemistry', dueDate: '2024-04-13', score: 91, status: 'graded' },
          { id: '11', name: 'Lab Report', className: 'Chemistry', dueDate: '2024-04-07', score: 85, status: 'graded' },
          { id: '12', name: 'Final Exam', className: 'Chemistry', dueDate: '2024-04-25', score: undefined, status: 'pending' }
        ],
        history: [
          { date: 'Jan', score: 80 },
          { date: 'Feb', score: 84 },
          { date: 'Mar', score: 88 }
        ]
      }
    ],
    overallProgress: [
      { date: 'Jan', score: 82 },
      { date: 'Feb', score: 84 },
      { date: 'Mar', score: 86 }
    ],
    aiInsights: [
      'Your strongest subject is Mathematics with 92% average',
      'You tend to perform better earlier in the week',
      'Your Physics scores improve when you use the AI tutor beforehand',
      'Recommended: Spend more time on Physics before upcoming exam'
    ]
  });

  const [selectedSubject, setSelectedSubject] = useState<SubjectData | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'assignments' | 'progress'>('overview');
  const [filters, setFilters] = useState({
    class: 'all',
    status: 'all',
    dateRange: 'all'
  });
  const [sortConfig, setSortConfig] = useState({
    key: 'dueDate',
    direction: 'asc' as 'asc' | 'desc'
  });

  const supabase = createClient();

  const CircularProgress = ({ percentage, color }: { percentage: number; color: string }) => {
    const radius = 45;
    const strokeWidth = 6;
    const normalizedRadius = radius - strokeWidth * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="relative">
        <svg
          height={radius * 2}
          width={radius * 2}
          className="transform -rotate-90"
        >
          <circle
            stroke="currentColor"
            className="text-secondary"
            fill="transparent"
            strokeWidth={strokeWidth}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            stroke={color}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference + ' ' + circumference}
            strokeLinecap="round"
            style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s ease' }}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn(materialTypography.titleLarge, "text-foreground")}>{percentage}%</span>
        </div>
      </div>
    );
  };

  const getFilteredAssignments = () => {
    let assignments = gradesData.subjects.flatMap(subject => 
      subject.assignments.map(assignment => ({
        ...assignment,
        subjectColor: subject.color
      }))
    );

    if (filters.class !== 'all') {
      assignments = assignments.filter(a => a.className === filters.class);
    }
    if (filters.status !== 'all') {
      assignments = assignments.filter(a => a.status === filters.status);
    }

    assignments.sort((a, b) => {
      const aValue = a[sortConfig.key as keyof typeof a];
      const bValue = b[sortConfig.key as keyof typeof b];
      if (aValue === undefined || bValue === undefined) return 0;
      
      if (sortConfig.direction === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return assignments;
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      graded: 'bg-green-100 text-green-700',
      pending: 'bg-amber-100 text-amber-700',
      missing: 'bg-red-100 text-red-700'
    };
    return (
      <span className={cn("px-3 py-1 rounded-full text-sm font-medium", styles[status as keyof typeof styles])}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getTrendIcon = (trend: string, value: number) => {
    if (trend === 'up') return <span className="text-green-600 font-bold">+{value}%</span>;
    if (trend === 'down') return <span className="text-red-600 font-bold">{value}%</span>;
    return <span className="text-gray-600 font-bold">0%</span>;
  };

  return (
    <div className="min-h-screen bg-surface-1 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={cn(materialCard.elevated, "p-6")}
        >
          <h1 className={cn(materialTypography.headlineLarge, "text-foreground mb-4")}>Grades & Performance</h1>
          <div className="flex gap-2 flex-wrap">
            {(['overview', 'assignments', 'progress'] as const).map((tab) => (
              <motion.button
                key={tab}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-6 py-2 rounded-lg font-medium transition-all duration-200",
                  activeTab === tab
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-secondary text-foreground hover:bg-muted"
                )}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {activeTab === 'overview' && (
          <>
            {/* GPA Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="rounded-2xl bg-gradient-to-r from-primary to-primary-600 p-8 shadow-lg text-white"
            >
              <div className="text-center">
                <h2 className={cn(materialTypography.headlineMedium, "mb-2 opacity-90")}>Overall GPA</h2>
                <div className={cn(materialTypography.displayLarge, "font-medium")}>{gradesData.gpa.toFixed(1)}</div>
                <p className={cn(materialTypography.bodyLarge, "mt-2 opacity-80")}>Excellent Performance!</p>
              </div>
            </motion.div>

            {/* Subject Performance Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {gradesData.subjects.map((subject, index) => (
                <motion.div
                  key={subject.name}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                  whileHover={{ 
                    y: -4,
                    transition: { duration: 0.2 }
                  }}
                  onClick={() => setSelectedSubject(subject)}
                  className={cn(
                    materialCard.elevated,
                    materialCard.hover,
                    "p-6 cursor-pointer"
                  )}
                >
                  <h3 className={cn(materialTypography.titleLarge, "mb-4 text-foreground")}>{subject.name}</h3>
                  <div className="flex justify-center mb-4">
                    <CircularProgress percentage={subject.average} color={subject.color} />
                  </div>
                  <div className="text-center mb-2">
                    {getTrendIcon(subject.trend, subject.trendValue)}
                  </div>
                  <p className={cn(materialTypography.bodySmall, "text-muted-foreground text-center")}>{subject.teacher}</p>
                </motion.div>
              ))}
            </div>

            {/* AI Performance Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className={cn(materialCard.elevated, "bg-primary-50 p-8")}
            >
              <h2 className={cn(materialTypography.headlineMedium, "mb-6 text-foreground")}>AI Performance Analysis</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {gradesData.aiInsights.map((insight, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
                    className={cn(materialCard.elevated, "p-4")}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(materialIcon.small, "bg-primary text-white flex-shrink-0")}>
                        <span className="text-xs font-bold">AI</span>
                      </div>
                      <p className={cn(materialTypography.bodyMedium, "text-foreground")}>{insight}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </>
        )}

        {activeTab === 'assignments' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={cn(materialCard.elevated, "p-8")}
          >
            {/* Filters */}
            <div className="flex gap-4 mb-6 flex-wrap">
              <select
                value={filters.class}
                onChange={(e) => setFilters({ ...filters, class: e.target.value })}
                className="px-4 py-2 rounded-lg border border-border bg-background font-medium focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">All Classes</option>
                {gradesData.subjects.map(subject => (
                  <option key={subject.name} value={subject.name}>{subject.name}</option>
                ))}
              </select>
              
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="px-4 py-2 rounded-lg border border-border bg-background font-medium focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">All Status</option>
                <option value="graded">Graded</option>
                <option value="pending">Pending</option>
                <option value="missing">Missing</option>
              </select>
            </div>

            {/* Assignments Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-surface-2">
                  <tr className="border-b border-surface-3">
                    <th 
                      onClick={() => setSortConfig({ key: 'name', direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' })}
                      className={cn(materialTypography.labelMedium, "p-4 text-left cursor-pointer hover:bg-surface-3 transition-colors")}
                    >
                      Assignment {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                    </th>
                    <th 
                      onClick={() => setSortConfig({ key: 'className', direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' })}
                      className={cn(materialTypography.labelMedium, "p-4 text-left cursor-pointer hover:bg-surface-3 transition-colors")}
                    >
                      Class {sortConfig.key === 'className' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                    </th>
                    <th 
                      onClick={() => setSortConfig({ key: 'dueDate', direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' })}
                      className={cn(materialTypography.labelMedium, "p-4 text-left cursor-pointer hover:bg-surface-3 transition-colors")}
                    >
                      Due Date {sortConfig.key === 'dueDate' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                    </th>
                    <th 
                      onClick={() => setSortConfig({ key: 'score', direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' })}
                      className={cn(materialTypography.labelMedium, "p-4 text-left cursor-pointer hover:bg-surface-3 transition-colors")}
                    >
                      Score {sortConfig.key === 'score' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                    </th>
                    <th className={cn(materialTypography.labelMedium, "p-4 text-left")}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {getFilteredAssignments().map((assignment, index) => (
                    <motion.tr
                      key={assignment.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="border-b border-surface-3 hover:bg-surface-2 transition-colors"
                    >
                      <td className={cn(materialTypography.bodyMedium, "p-4 text-foreground")}>{assignment.name}</td>
                      <td className={cn(materialTypography.bodyMedium, "p-4 text-foreground")}>{assignment.className}</td>
                      <td className={cn(materialTypography.bodyMedium, "p-4 text-muted-foreground")}>{assignment.dueDate}</td>
                      <td className={cn(materialTypography.titleMedium, "p-4 text-foreground")}>
                        {assignment.score ? `${assignment.score}%` : '-'}
                      </td>
                      <td className="p-4">{getStatusBadge(assignment.status)}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'progress' && (
          <div className="space-y-6">
            {/* Overall Progress */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className={cn(materialCard.elevated, "p-8")}
            >
              <h2 className={cn(materialTypography.headlineMedium, "mb-6 text-foreground")}>Overall Performance Trend</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={gradesData.overallProgress}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-3)" />
                    <XAxis dataKey="date" stroke="var(--muted-foreground)" />
                    <YAxis stroke="var(--muted-foreground)" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'var(--card)', 
                        border: '1px solid var(--border)',
                        borderRadius: '8px'
                      }} 
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={{ fill: 'hsl(var(--primary))', r: 6 }}
                      activeDot={{ r: 8 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Subject Comparison */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className={cn(materialCard.elevated, "p-8")}
            >
              <h2 className={cn(materialTypography.headlineMedium, "mb-6 text-foreground")}>Subject Comparison</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={gradesData.subjects[0].history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-3)" />
                    <XAxis dataKey="date" stroke="var(--muted-foreground)" />
                    <YAxis stroke="var(--muted-foreground)" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'var(--card)', 
                        border: '1px solid var(--border)',
                        borderRadius: '8px'
                      }} 
                    />
                    <Legend />
                    {gradesData.subjects.map((subject) => (
                      <Line
                        key={subject.name}
                        type="monotone"
                        dataKey="score"
                        data={subject.history}
                        stroke={subject.color}
                        strokeWidth={3}
                        name={subject.name}
                        dot={{ r: 6 }}
                        activeDot={{ r: 8 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>
        )}

        {/* Subject Detail Drawer */}
        {selectedSubject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedSubject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3 }}
              className={cn(materialCard.elevated, "max-w-4xl w-full max-h-[90vh] overflow-y-auto p-8")}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className={cn(materialTypography.headlineLarge, "text-foreground")}>{selectedSubject.name}</h2>
                  <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>{selectedSubject.teacher}</p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedSubject(null)}
                  className={cn(materialButton.outlined, "text-destructive border-destructive hover:bg-destructive/10")}
                >
                  Close
                </motion.button>
              </div>

              {/* Assignments List */}
              <div className="mb-8">
                <h3 className={cn(materialTypography.headlineSmall, "mb-4 text-foreground")}>Assignments</h3>
                <div className="space-y-3">
                  {selectedSubject.assignments.map((assignment, index) => (
                    <motion.div
                      key={assignment.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className={cn(materialCard.elevated, "p-4 flex justify-between items-center")}
                    >
                      <div>
                        <h4 className={cn(materialTypography.titleMedium, "text-foreground")}>{assignment.name}</h4>
                        <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>Due: {assignment.dueDate}</p>
                      </div>
                      <div className="text-right">
                        {assignment.score ? (
                          <div className={cn(materialTypography.displaySmall, "text-foreground")}>{assignment.score}%</div>
                        ) : (
                          <div className={cn(materialTypography.titleMedium, "text-muted-foreground")}>Pending</div>
                        )}
                        <div className="mt-1">{getStatusBadge(assignment.status)}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Score History Chart */}
              <div className="mb-8">
                <h3 className={cn(materialTypography.headlineSmall, "mb-4 text-foreground")}>Score History</h3>
                <div className={cn(materialCard.elevated, "p-4 h-64")}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={selectedSubject.history}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-3)" />
                      <XAxis dataKey="date" stroke="var(--muted-foreground)" />
                      <YAxis stroke="var(--muted-foreground)" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'var(--card)', 
                          border: '1px solid var(--border)',
                          borderRadius: '8px'
                        }} 
                      />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke={selectedSubject.color}
                        strokeWidth={3}
                        dot={{ fill: selectedSubject.color, r: 6 }}
                        activeDot={{ r: 8 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* AI Insight */}
              <div className={cn(materialCard.elevated, "bg-primary-50 p-6")}>
                <h3 className={cn(materialTypography.headlineSmall, "mb-3 text-foreground")}>AI Insight</h3>
                <p className={cn(materialTypography.bodyMedium, "text-foreground")}>
                  You've improved {selectedSubject.trend === 'up' ? Math.abs(selectedSubject.trendValue) : 0}% 
                  in {selectedSubject.name} this month
                </p>
                <div className="mt-4">
                  <h4 className={cn(materialTypography.titleMedium, "mb-2 text-foreground")}>Areas to improve:</h4>
                  <ul className="space-y-1">
                    {selectedSubject.assignments
                      .filter(a => a.score && a.score < 80)
                      .slice(0, 3)
                      .map((assignment) => (
                        <li key={assignment.id} className={cn(materialTypography.bodyMedium, "text-foreground flex items-center gap-2")}>
                          <span className="w-2 h-2 rounded-full bg-destructive" />
                          {assignment.name}: {assignment.score}%
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Grades;
