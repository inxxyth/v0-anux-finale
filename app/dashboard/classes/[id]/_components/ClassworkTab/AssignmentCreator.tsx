'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Paperclip, Calendar, Clock, Loader2, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';

interface AssignmentCreatorProps {
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    dueDate: string;
    maxScore: number;
    allowLateSubmission: boolean;
    attachments: File[];
  }) => void;
  isSubmitting?: boolean;
}

export function AssignmentCreator({ onClose, onSubmit, isSubmitting }: AssignmentCreatorProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('23:59');
  const [maxScore, setMaxScore] = useState(100);
  const [allowLateSubmission, setAllowLateSubmission] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const fullDueDate = dueDate 
      ? `${dueDate}T${dueTime}:00` 
      : '';

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      dueDate: fullDueDate,
      maxScore,
      allowLateSubmission,
      attachments,
    });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachments(prev => [...prev, ...files]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Calculate minimum date (today)
  const today = new Date().toISOString().split('T')[0];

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
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          onClick={e => e.stopPropagation()}
          className={cn(materialCard.elevated, "w-full max-w-lg max-h-[90vh] overflow-y-auto")}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b-2 border-border">
            <div className="flex items-center gap-3">
              <div className={cn(materialIcon.medium, "bg-primary text-white")}>
                <FileText className="w-5 h-5" />
              </div>
              <h2 className={materialTypography.headlineSmall}>Create Assignment</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-secondary rounded-full transition-colors"
              disabled={isSubmitting}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            {/* Title */}
            <div>
              <label className={cn(materialTypography.labelMedium, "block mb-2")}>
                Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Week 3 Homework - Linear Equations"
                className="w-full px-3 py-2 border-2 border-border rounded-lg focus:border-primary focus:outline-none"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* Description */}
            <div>
              <label className={cn(materialTypography.labelMedium, "block mb-2")}>
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Instructions for the assignment..."
                rows={4}
                className="w-full px-3 py-2 border-2 border-border rounded-lg focus:border-primary focus:outline-none resize-none"
                disabled={isSubmitting}
              />
            </div>

            {/* Due Date & Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={cn(materialTypography.labelMedium, "block mb-2")}>
                  Due Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    min={today}
                    className="w-full pl-10 pr-3 py-2 border-2 border-border rounded-lg focus:border-primary focus:outline-none"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              <div>
                <label className={cn(materialTypography.labelMedium, "block mb-2")}>
                  Due Time
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border-2 border-border rounded-lg focus:border-primary focus:outline-none"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            {/* Max Score */}
            <div>
              <label className={cn(materialTypography.labelMedium, "block mb-2")}>
                Max Score
              </label>
              <input
                type="number"
                value={maxScore}
                onChange={(e) => setMaxScore(Number(e.target.value))}
                min={1}
                max={1000}
                className="w-full px-3 py-2 border-2 border-border rounded-lg focus:border-primary focus:outline-none"
                disabled={isSubmitting}
              />
            </div>

            {/* Late Submission Toggle */}
            <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
              <input
                type="checkbox"
                id="lateSubmission"
                checked={allowLateSubmission}
                onChange={(e) => setAllowLateSubmission(e.target.checked)}
                className="w-4 h-4 rounded border-2 border-border"
                disabled={isSubmitting}
              />
              <label htmlFor="lateSubmission" className={cn(materialTypography.bodyMedium)}>
                Allow late submissions
              </label>
            </div>

            {/* Attachments */}
            <div>
              <label className={cn(materialTypography.labelMedium, "block mb-2")}>
                Attachments
              </label>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                multiple
                className="hidden"
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={cn(materialButton.outlined, "w-full flex items-center justify-center gap-2")}
                disabled={isSubmitting}
              >
                <Paperclip className="w-4 h-4" />
                Add Files
              </button>

              {/* Attachment List */}
              {attachments.length > 0 && (
                <div className="mt-3 space-y-2">
                  {attachments.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-secondary rounded-lg"
                    >
                      <span className={cn(materialTypography.bodySmall, "truncate")}>
                        {file.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeAttachment(index)}
                        className="p-1 hover:bg-destructive/10 rounded-full text-destructive"
                        disabled={isSubmitting}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t-2 border-border">
              <button
                type="button"
                onClick={onClose}
                className={materialButton.outlined}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !title.trim()}
                className={cn(
                  materialButton.contained,
                  "flex items-center gap-2",
                  (isSubmitting || !title.trim()) && "opacity-50 cursor-not-allowed"
                )}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Create Assignment
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
