'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Pin, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';
import { useCreateAnnouncement } from '@/lib/hooks/use-data';

interface CreateAnnouncementModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId: string;
}

export function CreateAnnouncementModal({ isOpen, onClose, classId }: CreateAnnouncementModalProps) {
  const [content, setContent] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  
  const createAnnouncement = useCreateAnnouncement();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) {
      toast.error('Please enter announcement content');
      return;
    }

    try {
      await createAnnouncement.mutateAsync({
        classId,
        content: content.trim(),
        isPinned,
      });
      
      toast.success('Announcement posted!');
      setContent('');
      setIsPinned(false);
      onClose();
    } catch (error) {
      toast.error('Failed to post announcement');
      console.error(error);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className={cn(
              materialCard.elevated,
              'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg z-50 max-h-[90vh] overflow-y-auto'
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b-2 border-border">
              <h2 className={materialTypography.headlineSmall}>Create Announcement</h2>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              {/* Content Input */}
              <div>
                <label className={cn(materialTypography.labelMedium, "block mb-2")}>
                  Content *
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What would you like to announce to your class?"
                  rows={6}
                  className="w-full px-3 py-2 border-2 border-border rounded-lg focus:border-primary focus:outline-none resize-none"
                />
              </div>

              {/* Pin Toggle */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPinned(!isPinned)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-colors",
                    isPinned 
                      ? "border-primary bg-primary/10 text-primary" 
                      : "border-border hover:bg-secondary"
                  )}
                >
                  <Pin className={cn("w-4 h-4", isPinned && "fill-current")} />
                  <span className={materialTypography.bodyMedium}>
                    {isPinned ? 'Pinned to top' : 'Pin to top'}
                  </span>
                </button>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t-2 border-border">
                <button
                  type="button"
                  onClick={onClose}
                  className={materialButton.outlined}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createAnnouncement.isPending || !content.trim()}
                  className={cn(
                    materialButton.contained,
                    "flex items-center gap-2",
                    (createAnnouncement.isPending || !content.trim()) && "opacity-50 cursor-not-allowed"
                  )}
                >
                  {createAnnouncement.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Posting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Post Announcement
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
