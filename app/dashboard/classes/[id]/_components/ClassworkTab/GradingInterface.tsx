'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Award, Save, CheckCircle, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';
import { useAssignment, useClassStudents, useAssignmentSubmissions, useSubmitGrade } from '@/lib/hooks/use-data';
import { format } from 'date-fns';

interface GradingInterfaceProps {
  assignmentId: string;
  classId: string;
  onClose: () => void;
}

export function GradingInterface({ assignmentId, classId, onClose }: GradingInterfaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState<string>('');
  const [feedback, setFeedback] = useState('');
  const [rubrics, setRubrics] = useState<{ criterion: string; score: number; max: number }[]>([
    { criterion: 'Content', score: 0, max: 50 },
    { criterion: 'Organization', score: 0, max: 25 },
    { criterion: 'Grammar', score: 0, max: 25 },
  ]);

  const { data: assignment, isLoading: assignmentLoading } = useAssignment(assignmentId);
  const { data: students } = useClassStudents(classId);
  const { data: submissions } = useAssignmentSubmissions(assignmentId);
  const submitGrade = useSubmitGrade();

  const currentSubmission = submissions?.[currentIndex];
  const currentStudent = students?.find(s => s.student_id === currentSubmission?.student_id);

  const handleSave = async () => {
    if (!currentSubmission) return;

    await submitGrade.mutateAsync({
      assignmentId,
      studentId: currentSubmission.student_id,
      score: Number(score),
      feedback: feedback.trim(),
      rubricScores: rubrics,
    });
  };

  const handleNext = () => {
    if (submissions && currentIndex < submissions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      resetForm();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      resetForm();
    }
  };

  const resetForm = () => {
    setScore('');
    setFeedback('');
    setRubrics([
      { criterion: 'Content', score: 0, max: 50 },
      { criterion: 'Organization', score: 0, max: 25 },
      { criterion: 'Grammar', score: 0, max: 25 },
    ]);
  };

  if (assignmentLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
        onClick={onClose}
      >
        <div className={cn(materialCard.elevated, "p-8")}>
          <Loader2 className="w-8 h-8 animate-spin mx-auto" />
        </div>
      </motion.div>
    );
  }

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
          className={cn(materialCard.elevated, "w-full max-w-3xl max-h-[90vh] overflow-y-auto")}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b-2 border-border">
            <div className="flex items-center gap-3">
              <div className={cn(materialIcon.medium, "bg-primary text-white")}>
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h2 className={materialTypography.headlineSmall}>Grade Assignment</h2>
                <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                  {assignment?.title}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-secondary rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            {/* Navigation */}
            {submissions && submissions.length > 0 && (
              <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                <button
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-secondary disabled:opacity-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <span className={cn(materialTypography.bodyMedium)}>
                  Student {currentIndex + 1} of {submissions.length}
                </span>
                <button
                  onClick={handleNext}
                  disabled={currentIndex === submissions.length - 1}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-secondary disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Student Info */}
            {currentStudent && (
              <div className={cn(materialCard.outlined, "p-4")}>
                <div className="flex items-center gap-3">
                  <div className={cn(materialIcon.medium, "bg-secondary")}>
                    <span className="text-lg font-medium">
                      {currentStudent.student?.full_name?.[0] || '?'}
                    </span>
                  </div>
                  <div>
                    <p className={cn(materialTypography.bodyMedium, "font-medium")}>
                      {currentStudent.student?.full_name || 'Unknown Student'}
                    </p>
                    <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                      {currentStudent.student?.email}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Submission Content */}
            {currentSubmission ? (
              <div className={cn(materialCard.elevated, "p-4")}>
                <h3 className={cn(materialTypography.titleMedium, "mb-3")}>Submission</h3>
                <div className="p-3 bg-secondary/30 rounded-lg min-h-[100px]">
                  <p className={cn(materialTypography.bodyMedium, "whitespace-pre-wrap")}>
                    {currentSubmission.content || 'No text submission'}
                  </p>
                </div>
                {currentSubmission.submitted_at && (
                  <p className={cn(materialTypography.bodySmall, "text-muted-foreground mt-2")}>
                    Submitted on {format(new Date(currentSubmission.submitted_at), 'MMM d, yyyy h:mm a')}
                  </p>
                )}
              </div>
            ) : (
              <div className={cn(materialCard.elevated, "p-8 text-center")}>
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                  No submissions to grade
                </p>
              </div>
            )}

            {/* Grading Form */}
            {currentSubmission && (
              <div className="space-y-4">
                {/* Score */}
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>
                    Total Score / {assignment?.max_score}
                  </label>
                  <input
                    type="number"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    min={0}
                    max={assignment?.max_score || 100}
                    placeholder="Enter score"
                    className="w-full px-3 py-2 border-2 border-border rounded-lg focus:border-primary focus:outline-none"
                  />
                </div>

                {/* Rubric Scores */}
                <div>
                  <h3 className={cn(materialTypography.labelMedium, "block mb-2")}>
                    Rubric Breakdown
                  </h3>
                  <div className="space-y-2">
                    {rubrics.map((rubric, index) => (
                      <div key={index} className="flex items-center gap-3 p-2 bg-secondary/30 rounded-lg">
                        <span className={cn(materialTypography.bodySmall, "flex-1")}>
                          {rubric.criterion}
                        </span>
                        <input
                          type="number"
                          value={rubric.score}
                          onChange={(e) => {
                            const newRubrics = [...rubrics];
                            newRubrics[index].score = Number(e.target.value);
                            setRubrics(newRubrics);
                          }}
                          min={0}
                          max={rubric.max}
                          className="w-20 px-2 py-1 border-2 border-border rounded-lg focus:border-primary focus:outline-none text-center"
                        />
                        <span className={cn(materialTypography.bodySmall, "text-muted-foreground w-12")}>
                          / {rubric.max}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Feedback */}
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>
                    Feedback
                  </label>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Provide feedback to the student..."
                    rows={4}
                    className="w-full px-3 py-2 border-2 border-border rounded-lg focus:border-primary focus:outline-none resize-none"
                  />
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t-2 border-border">
                  <button
                    onClick={onClose}
                    className={materialButton.outlined}
                    disabled={submitGrade.isPending}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={!score || submitGrade.isPending}
                    className={cn(
                      materialButton.contained,
                      "flex items-center gap-2",
                      (!score || submitGrade.isPending) && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    {submitGrade.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save Grade
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
