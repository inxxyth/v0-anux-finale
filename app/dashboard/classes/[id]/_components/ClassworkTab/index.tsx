'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, FileText, Calendar, CheckCircle, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';
import { useAssignments, useCreateAssignment, useClassStudents } from '@/lib/hooks/use-data';
import { AssignmentCard } from './AssignmentCard';
import { AssignmentCreator } from './AssignmentCreator';
import { SubmissionViewer } from './SubmissionViewer';
import { GradingInterface } from './GradingInterface';
import { AssignmentAnalytics } from './AssignmentAnalytics';
import { isPast, isFuture, format } from 'date-fns';

interface ClassworkTabProps {
  classId: string;
  isTeacher: boolean;
  currentUserId: string;
}

export function ClassworkTab({ classId, isTeacher, currentUserId }: ClassworkTabProps) {
  const [showCreator, setShowCreator] = useState(false);
  const [viewingSubmission, setViewingSubmission] = useState<string | null>(null);
  const [gradingAssignment, setGradingAssignment] = useState<string | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'past'>('all');

  const { data: assignments, isLoading: assignmentsLoading } = useAssignments(classId);
  const { data: students } = useClassStudents(classId);
  const createAssignment = useCreateAssignment();

  const filteredAssignments = assignments?.filter(assignment => {
    if (activeFilter === 'all') return true;
    const dueDate = assignment.due_date ? new Date(assignment.due_date) : null;
    if (activeFilter === 'active') return dueDate ? isFuture(dueDate) || !isPast(dueDate) : true;
    if (activeFilter === 'past') return dueDate ? isPast(dueDate) : false;
    return true;
  });

  const handleCreateAssignment = async (data: {
    title: string;
    description: string;
    dueDate: string;
    maxScore: number;
    allowLateSubmission: boolean;
    attachments: File[];
  }) => {
    await createAssignment.mutateAsync({
      classId,
      title: data.title,
      description: data.description,
      dueDate: data.dueDate,
      maxScore: data.maxScore,
      allowLateSubmission: data.allowLateSubmission,
      files: data.attachments,
    });
    setShowCreator(false);
  };

  if (assignmentsLoading) {
    return (
      <div className={cn(materialCard.elevated, "p-8 text-center")}>
        <Loader2 className="w-8 h-8 animate-spin mx-auto" />
        <p className={cn(materialTypography.bodyLarge, "mt-4 text-muted-foreground")}>
          Loading assignments...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={cn(materialCard.elevated, "p-4")}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className={cn(materialTypography.headlineSmall)}>Classwork</h2>
            <p className={cn(materialTypography.bodySmall, "text-muted-foreground mt-1")}>
              {assignments?.length || 0} assignments · {students?.length || 0} students
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Tabs */}
            <div className="flex items-center bg-secondary rounded-lg p-1">
              {(['all', 'active', 'past'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize",
                    activeFilter === filter
                      ? "bg-white shadow-sm text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {filter}
                </button>
              ))}
            </div>

            {isTeacher && (
              <>
                <button
                  onClick={() => setShowAnalytics(true)}
                  className={cn(materialButton.outlined, "flex items-center gap-2")}
                >
                  <FileText className="w-4 h-4" />
                  Analytics
                </button>
                <button
                  onClick={() => setShowCreator(true)}
                  className={cn(materialButton.contained, "flex items-center gap-2")}
                >
                  <Plus className="w-4 h-4" />
                  Create
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Assignments List */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredAssignments?.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(materialCard.elevated, "p-8 text-center")}
            >
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className={cn(materialTypography.bodyLarge)}>No assignments yet</p>
              <p className={cn(materialTypography.bodySmall, "text-muted-foreground mt-1")}>
                {isTeacher
                  ? "Create your first assignment to get started"
                  : "Check back later for classwork"}
              </p>
            </motion.div>
          ) : (
            filteredAssignments?.map((assignment, index) => (
              <AssignmentCard
                key={assignment.id}
                assignment={assignment}
                index={index}
                isTeacher={isTeacher}
                onViewSubmissions={() => setViewingSubmission(assignment.id)}
                onGrade={() => setGradingAssignment(assignment.id)}
              />
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showCreator && (
          <AssignmentCreator
            onClose={() => setShowCreator(false)}
            onSubmit={handleCreateAssignment}
            isSubmitting={createAssignment.isPending}
          />
        )}

        {viewingSubmission && (
          <SubmissionViewer
            assignmentId={viewingSubmission}
            classId={classId}
            isTeacher={isTeacher}
            currentUserId={currentUserId}
            onClose={() => setViewingSubmission(null)}
          />
        )}

        {gradingAssignment && (
          <GradingInterface
            assignmentId={gradingAssignment}
            classId={classId}
            onClose={() => setGradingAssignment(null)}
          />
        )}

        {showAnalytics && (
          <AssignmentAnalytics
            assignments={assignments || []}
            students={students || []}
            onClose={() => setShowAnalytics(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
