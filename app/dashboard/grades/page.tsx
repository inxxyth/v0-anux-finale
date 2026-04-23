'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '../../../lib/supabase/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';
import { useUserGrades, useUserAnalytics, useUserAssignments } from '@/lib/hooks/use-user-data';
import { materialCard, materialButton, materialIcon, materialTypography, dashboardComponents } from '@/lib/material-design';

interface Assignment {
  id: string;
  name: string;
  className: string;
  dueDate: string;
  score?: number;
  status: 'graded' | 'pending' | 'missing' | 'excused';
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
  const { data: grades, isLoading: gradesLoading } = useUserGrades();
  const { data: analytics, isLoading: analyticsLoading } = useUserAnalytics();
  const { data: assignments, isLoading: assignmentsLoading } = useUserAssignments();
  const [selectedSubject, setSelectedSubject] = useState<SubjectData | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'assignments' | 'progress'>('overview');

  // Process real grades data
  const processGradesData = (): GradesData => {
    if (!grades || grades.length === 0) {
      return {
        gpa: 0,
        subjects: [],
        overallProgress: [],
        aiInsights: ["No grades available yet. Complete some assignments to see your progress!"]
      };
    }

    // Group grades by subject
    const subjectGroups = grades.reduce((acc, grade) => {
      const subject = grade.assignments?.classes?.subject || 'Unknown';
      if (!acc[subject]) {
        acc[subject] = [];
      }
      acc[subject].push(grade);
      return acc;
    }, {} as Record<string, typeof grades>);

    // Calculate subject data
    const subjects: SubjectData[] = Object.entries(subjectGroups).map(([subjectName, subjectGrades], index) => {
      const average = subjectGrades.reduce((sum, g) => sum + g.percentage, 0) / subjectGrades.length;
      
      // Calculate trend (simple comparison of recent vs older grades)
      const sortedGrades = subjectGrades.sort((a, b) => 
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      const recentGrades = sortedGrades.slice(-3);
      const olderGrades = sortedGrades.slice(0, -3);
      const recentAvg = recentGrades.reduce((sum, g) => sum + g.percentage, 0) / recentGrades.length;
      const olderAvg = olderGrades.length > 0 ? 
        olderGrades.reduce((sum, g) => sum + g.percentage, 0) / olderGrades.length : recentAvg;
      
      const trendValue = recentAvg - olderAvg;
      let trend: 'up' | 'down' | 'stable' = 'stable';
      if (trendValue > 2) trend = 'up';
      else if (trendValue < -2) trend = 'down';

      // Create assignment data
      const assignmentsData: Assignment[] = subjectGrades.map(g => ({
        id: g.id,
        name: g.assignments?.title || 'Assignment',
        className: subjectName,
        dueDate: g.assignments?.due_date || '',
        score: g.score,
        status: g.status
      }));

      // Create history data
      const history = sortedGrades.map(g => ({
        date: new Date(g.created_at).toISOString().split('T')[0],
        score: g.percentage
      }));

      const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
      
      return {
        name: subjectName,
        average: Math.round(average),
        trend,
        trendValue: Math.round(trendValue),
        teacher: 'Teacher', // Would need to fetch from assignments
        color: colors[index % colors.length],
        assignments: assignmentsData,
        history
      };
    });

    // Calculate overall GPA (assuming 4.0 scale)
    const totalPercentage = subjects.reduce((sum, s) => sum + s.average, 0);
    const averagePercentage = subjects.length > 0 ? totalPercentage / subjects.length : 0;
    const gpa = (averagePercentage / 100) * 4.0;

    // Create overall progress
    const allGradesSorted = grades.sort((a, b) => 
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
    
    const overallProgress = allGradesSorted.reduce((acc, grade, index) => {
      if (index % 3 === 0) { // Sample every 3rd grade for progress chart
        const runningAverage = grades.slice(0, index + 1)
          .reduce((sum, g) => sum + g.percentage, 0) / (index + 1);
        acc.push({
          date: new Date(grade.created_at).toISOString().split('T')[0],
          score: Math.round(runningAverage)
        });
      }
      return acc;
    }, [] as { date: string; score: number }[]);

    // Generate AI insights based on real data
    const aiInsights = [
      averagePercentage > 90 ? "Excellent work! You're performing at an outstanding level." :
      averagePercentage > 80 ? "Great job! Your performance is consistently strong." :
      averagePercentage > 70 ? "Good progress! Keep working to improve further." :
      "There's room for improvement. Consider reaching out for help.",
      
      subjects.some(s => s.trend === 'up') ? 
        `Your performance in ${subjects.filter(s => s.trend === 'up').map(s => s.name).join(' and ')} is improving!` :
        "Focus on consistent practice to see improvement trends.",
      
      subjects.some(s => s.trend === 'down') ? 
        `Consider extra help for ${subjects.filter(s => s.trend === 'down').map(s => s.name).join(' and ')}.` :
        "Maintain your current study habits.",
      
      `You have ${subjects.filter(s => s.assignments.some(a => a.status === 'pending')).length} subjects with pending assignments.`
    ];

    return {
      gpa: Math.round(gpa * 100) / 100,
      subjects,
      overallProgress,
      aiInsights
    };
  };

  const gradesData = processGradesData();
  const isLoading = gradesLoading || analyticsLoading || assignmentsLoading;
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
