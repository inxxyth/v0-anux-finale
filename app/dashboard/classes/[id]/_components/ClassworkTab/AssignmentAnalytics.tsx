'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BarChart3, TrendingUp, Users, Clock, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';
import { isPast, differenceInDays } from 'date-fns';

interface Assignment {
  id: string;
  title: string;
  due_date: string | null;
  max_score: number;
  submissions_count?: number;
  graded_count?: number;
  is_active: boolean;
}

interface StudentClass {
  id: string;
  student_id: string;
  student?: {
    id: string;
    full_name: string | null;
    email: string;
    avatar_url: string | null;
  };
}

interface AssignmentAnalyticsProps {
  assignments: Assignment[];
  students: StudentClass[];
  onClose: () => void;
}

export function AssignmentAnalytics({ assignments, students, onClose }: AssignmentAnalyticsProps) {
  const totalStudents = students.length;
  const totalAssignments = assignments.length;

  // Calculate statistics
  const activeAssignments = assignments.filter(a => a.is_active).length;
  const overdueAssignments = assignments.filter(a => {
    if (!a.due_date) return false;
    return isPast(new Date(a.due_date)) && a.is_active;
  }).length;

  const totalSubmissions = assignments.reduce((sum, a) => sum + (a.submissions_count || 0), 0);
  const totalGraded = assignments.reduce((sum, a) => sum + (a.graded_count || 0), 0);

  const avgSubmissionRate = totalStudents > 0
    ? Math.round((totalSubmissions / (totalAssignments * totalStudents)) * 100)
    : 0;

  const avgGradeRate = totalSubmissions > 0
    ? Math.round((totalGraded / totalSubmissions) * 100)
    : 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={e => e.stopPropagation()}
          className={cn(materialCard.elevated, "w-full max-w-2xl max-h-[90vh] overflow-y-auto")}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b-2 border-border">
            <div className="flex items-center gap-3">
              <div className={cn(materialIcon.medium, "bg-primary text-white")}>
                <BarChart3 className="w-5 h-5" />
              </div>
              <h2 className={materialTypography.headlineSmall}>Assignment Analytics</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-secondary rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 space-y-6">
            {/* Overview Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className={cn(materialCard.filled, "p-4 text-center")}>
                <div className={cn(materialIcon.small, "bg-blue-100 text-blue-700 mx-auto mb-2")}>
                  <TrendingUp className="w-4 h-4" />
                </div>
                <p className={cn(materialTypography.displaySmall, "text-primary")}>
                  {totalAssignments}
                </p>
                <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                  Total
                </p>
              </div>

              <div className={cn(materialCard.filled, "p-4 text-center")}>
                <div className={cn(materialIcon.small, "bg-green-100 text-green-700 mx-auto mb-2")}>
                  <CheckCircle className="w-4 h-4" />
                </div>
                <p className={cn(materialTypography.displaySmall, "text-green-600")}>
                  {activeAssignments}
                </p>
                <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                  Active
                </p>
              </div>

              <div className={cn(materialCard.filled, "p-4 text-center")}>
                <div className={cn(materialIcon.small, "bg-orange-100 text-orange-700 mx-auto mb-2")}>
                  <Clock className="w-4 h-4" />
                </div>
                <p className={cn(materialTypography.displaySmall, "text-orange-600")}>
                  {overdueAssignments}
                </p>
                <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                  Overdue
                </p>
              </div>

              <div className={cn(materialCard.filled, "p-4 text-center")}>
                <div className={cn(materialIcon.small, "bg-purple-100 text-purple-700 mx-auto mb-2")}>
                  <Users className="w-4 h-4" />
                </div>
                <p className={cn(materialTypography.displaySmall, "text-purple-600")}>
                  {totalSubmissions}
                </p>
                <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                  Submissions
                </p>
              </div>
            </div>

            {/* Progress Bars */}
            <div className={cn(materialCard.elevated, "p-4 space-y-4")}>
              <h3 className={cn(materialTypography.titleMedium)}>Class Progress</h3>

              {/* Submission Rate */}
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Submission Rate</span>
                  <span className="font-medium">{avgSubmissionRate}%</span>
                </div>
                <div className="h-3 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${avgSubmissionRate}%` }}
                  />
                </div>
                <p className={cn(materialTypography.bodySmall, "text-muted-foreground mt-1")}>
                  {totalSubmissions} of {totalAssignments * totalStudents} possible submissions
                </p>
              </div>

              {/* Grading Rate */}
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Grading Progress</span>
                  <span className="font-medium">{avgGradeRate}%</span>
                </div>
                <div className="h-3 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full transition-all"
                    style={{ width: `${avgGradeRate}%` }}
                  />
                </div>
                <p className={cn(materialTypography.bodySmall, "text-muted-foreground mt-1")}>
                  {totalGraded} of {totalSubmissions} submissions graded
                </p>
              </div>
            </div>

            {/* Assignment Breakdown */}
            <div className={cn(materialCard.elevated, "p-4")}>
              <h3 className={cn(materialTypography.titleMedium, "mb-4")}>Assignment Breakdown</h3>
              <div className="space-y-3">
                {assignments.map((assignment) => {
                  const submissionRate = totalStudents > 0
                    ? Math.round(((assignment.submissions_count || 0) / totalStudents) * 100)
                    : 0;

                  return (
                    <div key={assignment.id} className="p-3 bg-secondary/30 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className={cn(materialTypography.bodyMedium, "font-medium truncate")}>
                          {assignment.title}
                        </span>
                        <span className={cn(materialTypography.bodySmall, "text-muted-foreground shrink-0")}>
                          {assignment.submissions_count || 0}/{totalStudents}
                        </span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            submissionRate === 100 ? "bg-green-500" : "bg-primary"
                          )}
                          style={{ width: `${submissionRate}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Close Button */}
            <div className="flex justify-end">
              <button
                onClick={onClose}
                className={materialButton.contained}
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
