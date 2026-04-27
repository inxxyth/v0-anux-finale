'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Send, ChevronDown, ChevronUp, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { materialCard, materialButton, materialTypography, materialIcon } from '@/lib/material-design';

interface Comment {
  id: string;
  content: string;
  author: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
  };
  created_at: string;
  updated_at?: string;
}

interface CommentThreadProps {
  comments: Comment[];
  announcementId: string;
  currentUserId: string;
  onAddComment: (announcementId: string, content: string) => void;
  onEditComment: (commentId: string, content: string) => void;
  onDeleteComment: (commentId: string) => void;
  isSubmitting?: boolean;
}

export function CommentThread({
  comments,
  announcementId,
  currentUserId,
  onAddComment,
  onEditComment,
  onDeleteComment,
  isSubmitting
}: CommentThreadProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [showActionsFor, setShowActionsFor] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!newComment.trim()) return;
    onAddComment(announcementId, newComment);
    setNewComment('');
  };

  const startEdit = (comment: Comment) => {
    setEditingComment(comment.id);
    setEditContent(comment.content);
    setShowActionsFor(null);
  };

  const saveEdit = () => {
    if (!editContent.trim() || !editingComment) return;
    onEditComment(editingComment, editContent);
    setEditingComment(null);
    setEditContent('');
  };

  const cancelEdit = () => {
    setEditingComment(null);
    setEditContent('');
  };

  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="mt-4 pt-4 border-t-2 border-border">
      {/* Toggle Comments */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
      >
        <MessageCircle className="w-4 h-4" />
        <span className={cn(materialTypography.labelMedium)}>
          {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
        </span>
        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 space-y-3"
          >
            {/* Comment List */}
            <div className="space-y-3">
              {comments.map((comment, index) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex gap-3"
                >
                  {/* Avatar */}
                  <div className={cn(materialIcon.small, "bg-secondary shrink-0")}>
                    {comment.author.avatar_url ? (
                      <img
                        src={comment.author.avatar_url}
                        alt={comment.author.full_name || 'User'}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-medium">
                        {getInitials(comment.author.full_name)}
                      </span>
                    )}
                  </div>

                  {/* Comment Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className={cn(materialTypography.labelMedium, "font-medium")}>
                          {comment.author.full_name || 'Anonymous'}
                        </p>
                        <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                          {formatDate(comment.created_at)}
                          {comment.updated_at && comment.updated_at !== comment.created_at && (
                            <span className="ml-1">(edited)</span>
                          )}
                        </p>
                      </div>

                      {/* Actions Menu */}
                      {comment.author.id === currentUserId && (
                        <div className="relative">
                          <button
                            onClick={() => setShowActionsFor(showActionsFor === comment.id ? null : comment.id)}
                            className="p-1 hover:bg-secondary rounded-full"
                          >
                            <MoreVertical className="w-4 h-4 text-muted-foreground" />
                          </button>

                          <AnimatePresence>
                            {showActionsFor === comment.id && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className={cn(
                                  materialCard.filled,
                                  "absolute right-0 top-full mt-1 py-1 min-w-[120px] z-10"
                                )}
                              >
                                <button
                                  onClick={() => startEdit(comment)}
                                  className="w-full px-3 py-2 flex items-center gap-2 hover:bg-secondary text-left"
                                >
                                  <Edit2 className="w-4 h-4" />
                                  <span className={materialTypography.bodySmall}>Edit</span>
                                </button>
                                <button
                                  onClick={() => {
                                    onDeleteComment(comment.id);
                                    setShowActionsFor(null);
                                  }}
                                  className="w-full px-3 py-2 flex items-center gap-2 hover:bg-destructive/10 text-left text-destructive"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  <span className={materialTypography.bodySmall}>Delete</span>
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </div>

                    {/* Edit Mode */}
                    {editingComment === comment.id ? (
                      <div className="mt-2 space-y-2">
                        <textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full p-2 border-2 border-border rounded-lg resize-none focus:border-primary focus:outline-none"
                          rows={2}
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={saveEdit}
                            className={cn(materialButton.contained, "text-xs px-3 py-1")}
                          >
                            Save
                          </button>
                          <button
                            onClick={cancelEdit}
                            className={cn(materialButton.text, "text-xs px-3 py-1")}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className={cn(materialTypography.bodyMedium, "mt-1")}>
                        {comment.content}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Add Comment */}
            <div className="flex gap-3 pt-3 border-t-2 border-border">
              <div className={cn(materialIcon.small, "bg-primary text-primary-foreground shrink-0")}>
                <span className="text-xs font-medium">Me</span>
              </div>
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  placeholder="Add a comment..."
                  className="flex-1 p-2 border-2 border-border rounded-lg focus:border-primary focus:outline-none"
                  disabled={isSubmitting}
                />
                <button
                  onClick={handleSubmit}
                  disabled={!newComment.trim() || isSubmitting}
                  className={cn(
                    "p-2 rounded-full bg-primary text-primary-foreground transition-colors",
                    !newComment.trim() && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
