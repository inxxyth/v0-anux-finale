'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, FileText, Send, Loader2, CheckCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';
import { useAssignment, useCreateSubmission, useMySubmission } from '@/lib/hooks/use-data';
import { format } from 'date-fns';

interface SubmissionViewerProps {
  assignmentId: string;
  classId: string;
  isTeacher: boolean;
  currentUserId: string;
  onClose: () => void;
}

export function SubmissionViewer({
  assignmentId,
  classId,
  isTeacher,
  currentUserId,
  onClose,
}: SubmissionViewerProps) {
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const { data: assignment, isLoading: assignmentLoading } = useAssignment(assignmentId);
  const { data: mySubmission } = useMySubmission(assignmentId, currentUserId);
  const createSubmission = useCreateSubmission();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && files.length === 0) return;

    await createSubmission.mutateAsync({
      assignmentId,
      content: content.trim(),
      files,
    });

    setContent('');
    setFiles([]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || []);
    setFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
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
          className={cn(materialCard.elevated, "w-full max-w-2xl max-h-[90vh] overflow-y-auto")}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b-2 border-border">
            <div className="flex items-center gap-3">
              <div className={cn(materialIcon.medium, "bg-primary text-white")}>
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className={materialTypography.headlineSmall}>
                  {isTeacher ? 'View Submissions' : 'Submit Assignment'}
                </h2>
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
            {/* Assignment Details */}
            <div className={cn(materialCard.outlined, "p-4 bg-secondary/30")}>
              <h3 className={cn(materialTypography.titleMedium, "mb-2")}>
                {assignment?.title}
              </h3>
              <p className={cn(materialTypography.bodySmall, "text-muted-foreground mb-3")}>
                {assignment?.description}
              </p>
              {assignment?.due_date && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  Due {format(new Date(assignment.due_date), 'MMM d, yyyy h:mm a')}
                </div>
              )}
            </div>

            {/* Student View - Create Submission */}
            {!isTeacher && (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Previous Submission */}
                {mySubmission && (
                  <div className={cn(materialCard.filled, "p-4 border-l-4 border-green-500")}>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className={cn(materialTypography.bodyMedium, "font-medium text-green-700")}>
                        Already Submitted
                      </span>
                    </div>
                    <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                      Submitted on {format(new Date(mySubmission.submitted_at), 'MMM d, yyyy h:mm a')}
                    </p>
                    {mySubmission.score !== null && (
                      <p className={cn(materialTypography.bodyMedium, "mt-2 font-medium")}>
                        Score: {mySubmission.score} / {assignment?.max_score}
                      </p>
                    )}
                  </div>
                )}

                {/* Work Content */}
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>
                    Your Work
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Type your answer or explanation here..."
                    rows={6}
                    className="w-full px-3 py-2 border-2 border-border rounded-lg focus:border-primary focus:outline-none resize-none"
                    disabled={mySubmission !== undefined || createSubmission.isPending}
                  />
                </div>

                {/* File Upload */}
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>
                    Attach Files
                  </label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    multiple
                    className="hidden"
                    disabled={mySubmission !== undefined || createSubmission.isPending}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={mySubmission !== undefined || createSubmission.isPending}
                    className={cn(materialButton.outlined, "w-full flex items-center justify-center gap-2")}
                  >
                    <Upload className="w-4 h-4" />
                    Upload Files
                  </button>

                  {/* File List */}
                  {files.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {files.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 bg-secondary rounded-lg"
                        >
                          <span className={cn(materialTypography.bodySmall, "truncate")}>
                            {file.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="p-1 hover:bg-destructive/10 rounded-full text-destructive"
                            disabled={createSubmission.isPending}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                {!mySubmission && (
                  <button
                    type="submit"
                    disabled={(!content.trim() && files.length === 0) || createSubmission.isPending}
                    className={cn(
                      materialButton.contained,
                      "w-full flex items-center justify-center gap-2",
                      ((!content.trim() && files.length === 0) || createSubmission.isPending) && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    {createSubmission.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Submit Assignment
                      </>
                    )}
                  </button>
                )}
              </form>
            )}

            {/* Teacher View - List of Submissions (placeholder) */}
            {isTeacher && (
              <div className={cn(materialCard.elevated, "p-8 text-center")}>
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                  Student submissions list will appear here
                </p>
                <p className={cn(materialTypography.bodySmall, "text-muted-foreground mt-1")}>
                  Use the Grade button to view individual submissions
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
