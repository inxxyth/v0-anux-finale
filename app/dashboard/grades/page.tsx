'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';
import { Loader2, BookOpen, Award, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';
import { useProfile, useGrades, useClasses, useGradeDistribution, useSubjectPerformance } from '@/lib/hooks/use-data';
import { format } from 'date-fns';
import type { Grade } from '@/lib/types/database';

const Grades = () => {
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: grades, isLoading: gradesLoading } = useGrades();
  const { data: classes, isLoading: classesLoading } = useClasses();
  const { data: gradeDistribution } = useGradeDistribution();
  const { data: subjectPerformance } = useSubjectPerformance();
  
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'assignments' | 'progress'>('overview');
  const [filters, setFilters] = useState({
    class: 'all',
    status: 'all',
  });
  const [sortConfig, setSortConfig] = useState({
    key: 'dueDate',
    direction: 'asc' as 'asc' | 'desc'
  });

  const isLoading = profileLoading || gradesLoading || classesLoading;

  // Calculate overall GPA/average
  const overallAverage = useMemo(() => {
    if (!grades || grades.length === 0) return 0;
    const gradedItems = grades.filter(g => g.status === 'graded' && g.score !== null);
    if (gradedItems.length === 0) return 0;
    const sum = gradedItems.reduce((acc, g) => acc + (g.score || 0), 0);
    return Math.round((sum / gradedItems.length) * 10) / 10;
  }, [grades]);

  // Group grades by subject/class for display
  const gradesBySubject = useMemo(() => {
    if (!grades) return [];
    
    const grouped: Record<string, {
      className: string;
      subject: string;
      grades: Grade[];
      average: number;
      trend: 'up' | 'down' | 'stable';
      trendValue: number;
      color: string;
    }> = {};

    grades.forEach(grade => {
      const className = grade.assignment?.class?.name || 'Unknown';
      const subject = grade.assignment?.class?.subject || 'Unknown';
      
      if (!grouped[className]) {
        grouped[className] = {
          className,
          subject,
          grades: [],
          average: 0,
          trend: 'stable',
          trendValue: 0,
          color: getSubjectColor(subject),
        };
      }
      grouped[className].grades.push(grade);
    });

    // Calculate averages and trends
    Object.values(grouped).forEach(group => {
      const gradedItems = group.grades.filter(g => g.status === 'graded' && g.score !== null);
      if (gradedItems.length > 0) {
        group.average = Math.round(gradedItems.reduce((acc, g) => acc + (g.score || 0), 0) / gradedItems.length);
        
        // Calculate trend (comparing recent vs older)
        if (gradedItems.length >= 2) {
          const sorted = gradedItems.sort((a, b) => 
            new Date(a.graded_at || a.created_at).getTime() - new Date(b.graded_at || b.created_at).getTime()
          );
          const midpoint = Math.floor(sorted.length / 2);
          const olderAvg = sorted.slice(0, midpoint).reduce((acc, g) => acc + (g.score || 0), 0) / midpoint;
          const newerAvg = sorted.slice(midpoint).reduce((acc, g) => acc + (g.score || 0), 0) / (sorted.length - midpoint);
          
          const diff = newerAvg - olderAvg;
          group.trendValue = Math.round(diff);
          group.trend = diff > 2 ? 'up' : diff < -2 ? 'down' : 'stable';
        }
      }
    });

    return Object.values(grouped);
  }, [grades]);

  // Filter grades for table view
  const filteredGrades = useMemo(() => {
    if (!grades) return [];
    
    let filtered = [...grades];
    
    if (filters.class !== 'all') {
      filtered = filtered.filter(g => g.assignment?.class?.name === filters.class);
    }
    if (filters.status !== 'all') {
      filtered = filtered.filter(g => g.status === filters.status);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: string | number | null = null;
      let bValue: string | number | null = null;
      
      switch (sortConfig.key) {
        case 'name':
          aValue = a.assignment?.title || '';
          bValue = b.assignment?.title || '';
          break;
        case 'className':
          aValue = a.assignment?.class?.name || '';
          bValue = b.assignment?.class?.name || '';
          break;
        case 'dueDate':
          aValue = a.assignment?.due_date || '';
          bValue = b.assignment?.due_date || '';
          break;
        case 'score':
          aValue = a.score || 0;
          bValue = b.score || 0;
          break;
        default:
          return 0;
      }
      
      if (aValue === null || bValue === null) return 0;
      
      if (sortConfig.direction === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [grades, filters, sortConfig]);

  // Get subject color
  function getSubjectColor(subject: string): string {
    const colorMap: Record<string, string> = {
      'Mathematics': '#3B82F6',
      'Physics': '#10B981',
      'Chemistry': '#EF4444',
      'Biology': '#22C55E',
      'Computer Science': '#6366F1',
      'English': '#F59E0B',
      'Literature': '#8B5CF6',
      'History': '#EC4899',
      'Geography': '#14B8A6',
      'Art': '#F97316',
      'Music': '#A855F7',
    };
    return colorMap[subject] || '#6B7280';
  }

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

  const getStatusBadge = (status: string) => {
    const styles = {
      graded: 'bg-green-100 text-green-700',
      pending: 'bg-amber-100 text-amber-700',
      missing: 'bg-red-100 text-red-700',
      late: 'bg-orange-100 text-orange-700'
    };
    return (
      <span className={cn("px-3 py-1 rounded-full text-sm font-medium", styles[status as keyof typeof styles] || styles.pending)}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getTrendIcon = (trend: string, value: number) => {
    if (trend === 'up') return (
      <span className="text-green-600 font-bold flex items-center gap-1">
        <TrendingUp className="w-4 h-4" />+{Math.abs(value)}%
      </span>
    );
    if (trend === 'down') return (
      <span className="text-red-600 font-bold flex items-center gap-1">
        <TrendingDown className="w-4 h-4" />{value}%
      </span>
    );
    return (
      <span className="text-gray-600 font-bold flex items-center gap-1">
        <Minus className="w-4 h-4" />0%
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-1 flex items-center justify-center">
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className={cn(materialTypography.bodyLarge)}>Loading grades...</span>
          </div>
        </div>
      </div>
    );
  }

  const isTeacher = profile?.user_role === 'teacher';

  // If teacher, show different view
  if (isTeacher) {
    return (
      <div className="min-h-screen bg-surface-1 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(materialCard.elevated, "p-6")}
          >
            <h1 className={cn(materialTypography.headlineLarge, "text-foreground mb-4")}>Grading Dashboard</h1>
            <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
              View and manage student grades across your classes.
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={cn(materialCard.elevated, "p-12 text-center")}
          >
            <Award className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>Grade Management Coming Soon</h2>
            <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
              Teacher grading interface is being built. For now, create assignments in your classes.
            </p>
          </motion.div>
        </div>
      </div>
    );
  }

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
                <h2 className={cn(materialTypography.headlineMedium, "mb-2 opacity-90")}>Overall Average</h2>
                <div className={cn(materialTypography.displayLarge, "font-medium")}>
                  {overallAverage > 0 ? `${overallAverage}%` : 'N/A'}
                </div>
                <p className={cn(materialTypography.bodyLarge, "mt-2 opacity-80")}>
                  {overallAverage >= 90 ? 'Excellent Performance!' :
                   overallAverage >= 80 ? 'Great Work!' :
                   overallAverage >= 70 ? 'Good Progress!' :
                   overallAverage > 0 ? 'Keep Improving!' : 'No grades yet'}
                </p>
              </div>
            </motion.div>

            {/* Subject Performance Cards */}
            {gradesBySubject.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {gradesBySubject.map((subject, index) => (
                  <motion.div
                    key={subject.className}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    onClick={() => setSelectedClass(subject.className)}
                    className={cn(materialCard.elevated, materialCard.hover, "p-6 cursor-pointer")}
                  >
                    <h3 className={cn(materialTypography.titleLarge, "mb-4 text-foreground")}>{subject.className}</h3>
                    <div className="flex justify-center mb-4">
                      <CircularProgress percentage={subject.average} color={subject.color} />
                    </div>
                    <div className="text-center mb-2">
                      {getTrendIcon(subject.trend, subject.trendValue)}
                    </div>
                    <p className={cn(materialTypography.bodySmall, "text-muted-foreground text-center")}>
                      {subject.grades.length} assignment{subject.grades.length !== 1 ? 's' : ''}
                    </p>
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(materialCard.elevated, "p-12 text-center")}
              >
                <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>No Grades Yet</h2>
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                  Your grades will appear here once your assignments are graded.
                </p>
              </motion.div>
            )}

            {/* Grade Distribution */}
            {gradeDistribution && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
                className={cn(materialCard.elevated, "bg-primary-50 p-8")}
              >
                <h2 className={cn(materialTypography.headlineMedium, "mb-6 text-foreground")}>Grade Distribution</h2>
                <div className="grid grid-cols-5 gap-4">
                  {(['A', 'B', 'C', 'D', 'F'] as const).map((grade) => (
                    <div key={grade} className="text-center">
                      <div className={cn(
                        "text-3xl font-bold mb-2",
                        grade === 'A' ? 'text-green-600' :
                        grade === 'B' ? 'text-blue-600' :
                        grade === 'C' ? 'text-yellow-600' :
                        grade === 'D' ? 'text-orange-600' :
                        'text-red-600'
                      )}>
                        {gradeDistribution[grade] || 0}
                      </div>
                      <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>
                        Grade {grade}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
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
                {classes?.map(cls => (
                  <option key={cls.id} value={cls.name}>{cls.name}</option>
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
                <option value="late">Late</option>
              </select>
            </div>

            {/* Assignments Table */}
            {filteredGrades.length > 0 ? (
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
                    {filteredGrades.map((grade, index) => (
                      <motion.tr
                        key={grade.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className="border-b border-surface-3 hover:bg-surface-2 transition-colors"
                      >
                        <td className={cn(materialTypography.bodyMedium, "p-4 text-foreground")}>
                          {grade.assignment?.title || 'Unknown'}
                        </td>
                        <td className={cn(materialTypography.bodyMedium, "p-4 text-foreground")}>
                          {grade.assignment?.class?.name || 'Unknown'}
                        </td>
                        <td className={cn(materialTypography.bodyMedium, "p-4 text-muted-foreground")}>
                          {grade.assignment?.due_date ? format(new Date(grade.assignment.due_date), 'MMM d, yyyy') : '-'}
                        </td>
                        <td className={cn(materialTypography.titleMedium, "p-4 text-foreground")}>
                          {grade.score !== null ? `${grade.score}%` : '-'}
                        </td>
                        <td className="p-4">{getStatusBadge(grade.status)}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>No assignments found</p>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'progress' && (
          <div className="space-y-6">
            {/* Subject Performance Chart */}
            {subjectPerformance && subjectPerformance.length > 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className={cn(materialCard.elevated, "p-8")}
              >
                <h2 className={cn(materialTypography.headlineMedium, "mb-6 text-foreground")}>Performance by Subject</h2>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={subjectPerformance}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-3)" />
                      <XAxis dataKey="subject" stroke="var(--muted-foreground)" />
                      <YAxis stroke="var(--muted-foreground)" domain={[0, 100]} />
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
                        dataKey="average_grade" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3}
                        name="Average Grade"
                        dot={{ fill: 'hsl(var(--primary))', r: 6 }}
                        activeDot={{ r: 8 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(materialCard.elevated, "p-12 text-center")}
              >
                <TrendingUp className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>No Progress Data Yet</h2>
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                  Complete more assignments to see your progress trends.
                </p>
              </motion.div>
            )}
          </div>
        )}

        {/* Subject Detail Drawer */}
        {selectedClass && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedClass(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3 }}
              className={cn(materialCard.elevated, "max-w-4xl w-full max-h-[90vh] overflow-y-auto p-8")}
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const subject = gradesBySubject.find(s => s.className === selectedClass);
                if (!subject) return null;

                return (
                  <>
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h2 className={cn(materialTypography.headlineLarge, "text-foreground")}>{subject.className}</h2>
                        <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>{subject.subject}</p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedClass(null)}
                        className={cn(materialButton.outlined, "text-destructive border-destructive hover:bg-destructive/10")}
                      >
                        Close
                      </motion.button>
                    </div>

                    {/* Assignments List */}
                    <div className="mb-8">
                      <h3 className={cn(materialTypography.headlineSmall, "mb-4 text-foreground")}>Assignments</h3>
                      <div className="space-y-3">
                        {subject.grades.map((grade, index) => (
                          <motion.div
                            key={grade.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                            className={cn(materialCard.elevated, "p-4 flex justify-between items-center")}
                          >
                            <div>
                              <h4 className={cn(materialTypography.titleMedium, "text-foreground")}>
                                {grade.assignment?.title || 'Unknown'}
                              </h4>
                              <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                                Due: {grade.assignment?.due_date ? format(new Date(grade.assignment.due_date), 'MMM d, yyyy') : '-'}
                              </p>
                            </div>
                            <div className="text-right">
                              {grade.score !== null ? (
                                <div className={cn(materialTypography.displaySmall, "text-foreground")}>{grade.score}%</div>
                              ) : (
                                <div className={cn(materialTypography.titleMedium, "text-muted-foreground")}>Pending</div>
                              )}
                              <div className="mt-1">{getStatusBadge(grade.status)}</div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* AI Insight */}
                    <div className={cn(materialCard.elevated, "bg-primary-50 p-6")}>
                      <h3 className={cn(materialTypography.headlineSmall, "mb-3 text-foreground")}>Performance Summary</h3>
                      <p className={cn(materialTypography.bodyMedium, "text-foreground")}>
                        Your average in {subject.className} is {subject.average}%
                        {subject.trend === 'up' && `, trending upward by ${Math.abs(subject.trendValue)}%`}
                        {subject.trend === 'down' && `, trending downward by ${Math.abs(subject.trendValue)}%`}
                        {subject.trend === 'stable' && ', with stable performance'}
                      </p>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Grades;
