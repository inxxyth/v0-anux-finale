'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Calendar, Clock, CheckCircle, Users, MoreVertical, Edit2, Trash2, Eye, Award, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';
import { isPast, isFuture, format, differenceInDays } from 'date-fns';

interface Assignment {
  id: string;
  title: string;
  description: string;
  due_date: string | null;
  max_score: number;
  is_active: boolean;
  created_at: string;
  submissions_count?: number;
  graded_count?: number;
}

interface AssignmentCardProps {
  assignment: Assignment;
  index: number;
  isTeacher: boolean;
  onViewSubmissions: () => void;
  onGrade: () => void;
}

export function AssignmentCard({
  assignment,
  index,
  isTeacher,
  onViewSubmissions,
  onGrade,
}: AssignmentCardProps) {
  const dueDate = assignment.due_date ? new Date(assignment.due_date) : null;
  const isOverdue = dueDate ? isPast(dueDate) && !isFuture(dueDate) : false;
  const daysUntilDue = dueDate ? differenceInDays(dueDate, new Date()) : null;

  const submissionRate = assignment.submissions_count && assignment.submissions_count > 0
    ? Math.round(((assignment.graded_count || 0) / assignment.submissions_count) * 100)
    : 0;

  const getStatusBadge = () => {
    if (isOverdue) {
      return (
        <span className={cn(
          "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
          "bg-red-100 text-red-700"
        )}>
          <AlertCircle className="w-3 h-3" />
          Overdue
        </span>
      );
    }
    if (daysUntilDue !== null && daysUntilDue <= 2 && daysUntilDue >= 0) {
      return (
        <span className={cn(
          "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
          "bg-yellow-100 text-yellow-700"
        )}>
          <Clock className="w-3 h-3" />
          Due Soon
        </span>
      );
    }
    return (
      <span className={cn(
        "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
        "bg-green-100 text-green-700"
      )}>
        <CheckCircle className="w-3 h-3" />
        Active
      </span>
    );
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={cn(
        materialCard.elevated,
        "p-6",
        isOverdue && "border-l-4 border-red-500"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <div className={cn(materialIcon.small, "bg-primary text-white shrink-0")}>
              <FileText className="w-4 h-4" />
            </div>
            <h3 className={cn(materialTypography.titleLarge, "truncate")}>
              {assignment.title}
            </h3>
            {getStatusBadge()}
          </div>

          <p className={cn(materialTypography.bodyMedium, "text-muted-foreground mb-3 line-clamp-2")}>
            {assignment.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            {dueDate && (
              <div className={cn(
                "flex items-center gap-1.5",
                isOverdue ? "text-red-600" : "text-muted-foreground"
              )}>
                <Calendar className="w-4 h-4" />
                <span>Due {format(dueDate, 'MMM d, yyyy')}</span>
                {daysUntilDue !== null && daysUntilDue >= 0 && !isOverdue && (
                  <span className="text-yellow-600">({daysUntilDue}d left)</span>
                )}
              </div>
            )}

            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Award className="w-4 h-4" />
              <span>{assignment.max_score} points</span>
            </div>

            {isTeacher && assignment.submissions_count !== undefined && (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Users className="w-4 h-4" />
                <span>{assignment.submissions_count} submissions</span>
                {assignment.graded_count !== undefined && (
                  <span className="text-green-600">
                    ({assignment.graded_count} graded)
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Progress Bar for Teachers */}
          {isTeacher && assignment.submissions_count && assignment.submissions_count > 0 && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-muted-foreground">Grading Progress</span>
                <span className="font-medium">{submissionRate}%</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${submissionRate}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {isTeacher ? (
            <>
              <button
                onClick={onGrade}
                className={cn(materialButton.outlined, "flex items-center gap-2 text-sm")}
              >
                <Award className="w-4 h-4" />
                Grade
              </button>
              <button
                onClick={onViewSubmissions}
                className={cn(materialButton.contained, "flex items-center gap-2 text-sm")}
              >
                <Eye className="w-4 h-4" />
                View
              </button>
            </>
          ) : (
            <button
              onClick={onViewSubmissions}
              className={cn(materialButton.contained, "flex items-center gap-2 text-sm")}
            >
              <Eye className="w-4 h-4" />
              Submit
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
