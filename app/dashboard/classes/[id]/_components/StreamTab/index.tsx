'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pin, MoreVertical, Edit2, Trash2, Loader2, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { materialCard, materialTypography, materialIcon, materialButton } from '@/lib/material-design';
import { AnnouncementComposer } from './AnnouncementComposer';
import { CommentThread } from './CommentThread';
import { 
  useClassAnnouncements, 
  useCreateAnnouncement,
  useUpdateAnnouncement,
  useDeleteAnnouncement,
  useAddComment,
  useUpdateComment,
  useDeleteComment,
  useAnnouncementComments
} from '@/lib/hooks/use-data';

interface StreamTabProps {
  classId: string;
  isTeacher: boolean;
  currentUserId: string;
}

interface Announcement {
  id: string;
  content: string;
  author_id: string;
  class_id: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  author?: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
  };
  comments?: {
    id: string;
    content: string;
    author: {
      id: string;
      full_name: string | null;
      avatar_url: string | null;
    };
    created_at: string;
    updated_at: string;
  }[];
  attachments?: {
    id: string;
    file_name: string;
    file_url: string;
    file_type: string;
  }[];
}

export function StreamTab({ classId, isTeacher, currentUserId }: StreamTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [showActionsFor, setShowActionsFor] = useState<string | null>(null);

  const { data: announcements, isLoading } = useClassAnnouncements(classId);
  const createAnnouncement = useCreateAnnouncement();
  const updateAnnouncement = useUpdateAnnouncement();
  const deleteAnnouncement = useDeleteAnnouncement();
  const addComment = useAddComment();
  const updateComment = useUpdateComment();
  const deleteComment = useDeleteComment();

  const handleCreate = async (content: string, files: File[]) => {
    await createAnnouncement.mutateAsync({
      classId,
      content,
      files,
      isPinned: false
    });
  };

  const handleEdit = (announcement: Announcement) => {
    setEditingId(announcement.id);
    setEditContent(announcement.content);
    setShowActionsFor(null);
  };

  const saveEdit = async () => {
    if (!editingId || !editContent.trim()) return;
    await updateAnnouncement.mutateAsync({
      announcementId: editingId,
      content: editContent
    });
    setEditingId(null);
    setEditContent('');
  };

  const handleDelete = async (id: string) => {
    await deleteAnnouncement.mutateAsync(id);
    setShowActionsFor(null);
  };

  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60));
        return minutes === 0 ? 'Just now' : `${minutes}m ago`;
      }
      return `${hours}h ago`;
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${days} days ago`;
    } else {
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  if (isLoading) {
    return (
      <div className={cn(materialCard.elevated, "p-8 text-center")}>
        <Loader2 className="w-8 h-8 animate-spin mx-auto" />
        <p className={cn(materialTypography.bodyLarge, "mt-4 text-muted-foreground")}>
          Loading announcements...
        </p>
      </div>
    );
  }

  // Sort: pinned first, then by date
  const sortedAnnouncements = [...(announcements || [])].sort((a: Announcement, b: Announcement) => {
    if (a.is_pinned !== b.is_pinned) return b.is_pinned ? 1 : -1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return (
    <div className="space-y-4">
      {/* Create Post (Teachers Only) */}
      {isTeacher && (
        <AnnouncementComposer 
          onSubmit={handleCreate}
          isSubmitting={createAnnouncement.isPending}
        />
      )}

      {/* Announcements */}
      <AnimatePresence mode="popLayout">
        {sortedAnnouncements.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(materialCard.elevated, "p-8 text-center")}
          >
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className={materialTypography.bodyLarge}>No announcements yet</p>
            <p className={cn(materialTypography.bodySmall, "text-muted-foreground mt-1")}>
              {isTeacher ? "Create your first announcement above" : "Check back later for updates"}
            </p>
          </motion.div>
        ) : (
          sortedAnnouncements.map((announcement: Announcement, index: number) => (
            <motion.div
              key={announcement.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: index * 0.05 }}
              className={cn(
                materialCard.elevated,
                "p-6",
                announcement.is_pinned && "border-l-4 border-primary"
              )}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={cn(materialIcon.small, "bg-secondary")}>
                    {announcement.author?.avatar_url ? (
                      <img
                        src={announcement.author.avatar_url}
                        alt={announcement.author.full_name || 'User'}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-sm font-medium">
                        {getInitials(announcement.author?.full_name || null)}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className={cn(materialTypography.bodyMedium, "font-medium")}>
                      {announcement.author?.full_name || 'Unknown'}
                    </p>
                    <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                      {formatDate(announcement.created_at)}
                      {announcement.is_pinned && (
                        <span className="ml-2 inline-flex items-center gap-1 text-primary">
                          <Pin className="w-3 h-3" /> Pinned
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                {isTeacher && (
                  <div className="relative">
                    <button
                      onClick={() => setShowActionsFor(showActionsFor === announcement.id ? null : announcement.id)}
                      className="p-2 hover:bg-secondary rounded-full transition-colors"
                    >
                      <MoreVertical className="w-4 h-4 text-muted-foreground" />
                    </button>

                    <AnimatePresence>
                      {showActionsFor === announcement.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className={cn(
                            materialCard.filled,
                            "absolute right-0 top-full mt-1 py-1 min-w-[150px] z-10 shadow-lg"
                          )}
                        >
                          <button
                            onClick={() => handleEdit(announcement)}
                            className="w-full px-3 py-2 flex items-center gap-2 hover:bg-secondary text-left"
                          >
                            <Edit2 className="w-4 h-4" />
                            <span className={materialTypography.bodySmall}>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDelete(announcement.id)}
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

              {/* Content */}
              {editingId === announcement.id ? (
                <div className="space-y-3">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full p-3 border-2 border-border rounded-lg resize-none focus:border-primary focus:outline-none"
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={saveEdit}
                      disabled={updateAnnouncement.isPending}
                      className={cn(materialButton.contained, "px-4 py-2")}
                    >
                      {updateAnnouncement.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        'Save'
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setEditingId(null);
                        setEditContent('');
                      }}
                      className={cn(materialButton.outlined, "px-4 py-2")}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className={cn(materialTypography.bodyLarge, "whitespace-pre-wrap")}>
                  {announcement.content}
                </p>
              )}

              {/* Attachments */}
              {announcement.attachments && announcement.attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {announcement.attachments.map(attachment => (
                    <a
                      key={attachment.id}
                      href={attachment.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3 py-2 bg-secondary rounded-lg border-2 border-border hover:border-primary transition-colors"
                    >
                      <span className={cn(materialTypography.bodySmall)}>
                        {attachment.file_name}
                      </span>
                    </a>
                  ))}
                </div>
              )}

              {/* Comments */}
              <CommentThread
                comments={announcement.comments || []}
                announcementId={announcement.id}
                currentUserId={currentUserId}
                onAddComment={async (id, content) => {
                  await addComment.mutateAsync({ announcementId: id, content });
                }}
                onEditComment={async (id, content) => {
                  await updateComment.mutateAsync({ commentId: id, content });
                }}
                onDeleteComment={async (id) => {
                  await deleteComment.mutateAsync(id);
                }}
                isSubmitting={addComment.isPending || updateComment.isPending || deleteComment.isPending}
              />
            </motion.div>
          ))
        )}
      </AnimatePresence>
    </div>
  );
}
