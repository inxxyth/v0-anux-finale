'use client';

import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Paperclip, X, FileText, Image as ImageIcon, File } from 'lucide-react';
import { cn } from '@/lib/utils';
import { materialCard, materialButton, materialTypography } from '@/lib/material-design';
import { VoiceRecorder } from './VoiceRecorder';

interface Attachment {
  id: string;
  file: File;
  type: 'image' | 'document' | 'other';
  preview?: string;
}

interface AnnouncementComposerProps {
  onSubmit: (content: string, attachments: File[]) => void;
  isSubmitting?: boolean;
}

export function AnnouncementComposer({ onSubmit, isSubmitting }: AnnouncementComposerProps) {
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleVoiceTranscript = useCallback((text: string) => {
    setContent(prev => {
      const newContent = prev ? `${prev} ${text}` : text;
      return newContent;
    });
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, []);

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const newAttachments: Attachment[] = Array.from(files).map(file => {
      const type = file.type.startsWith('image/') 
        ? 'image' 
        : file.type.includes('pdf') || file.type.includes('document')
          ? 'document'
          : 'other';

      return {
        id: Math.random().toString(36).substring(7),
        file,
        type,
        preview: type === 'image' ? URL.createObjectURL(file) : undefined
      };
    });

    setAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => {
      const attachment = prev.find(a => a.id === id);
      if (attachment?.preview) {
        URL.revokeObjectURL(attachment.preview);
      }
      return prev.filter(a => a.id !== id);
    });
  };

  const handleSubmit = () => {
    if (!content.trim() && attachments.length === 0) return;
    
    onSubmit(content, attachments.map(a => a.file));
    setContent('');
    attachments.forEach(a => {
      if (a.preview) URL.revokeObjectURL(a.preview);
    });
    setAttachments([]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const getAttachmentIcon = (type: Attachment['type']) => {
    switch (type) {
      case 'image': return <ImageIcon className="w-4 h-4" />;
      case 'document': return <FileText className="w-4 h-4" />;
      default: return <File className="w-4 h-4" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        materialCard.elevated,
        "p-4",
        isDragging && "ring-2 ring-primary ring-offset-2"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Text Input */}
      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          e.target.style.height = 'auto';
          e.target.style.height = e.target.scrollHeight + 'px';
        }}
        placeholder="Announce something to your class..."
        className={cn(
          "w-full resize-none border-0 bg-transparent p-0 focus:outline-none focus:ring-0",
          materialTypography.bodyLarge
        )}
        rows={2}
        disabled={isSubmitting}
      />

      {/* Attachments Preview */}
      <AnimatePresence>
        {attachments.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-2 mt-3"
          >
            {attachments.map(attachment => (
              <motion.div
                key={attachment.id}
                layout
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
                className="relative group"
              >
                {attachment.type === 'image' && attachment.preview ? (
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-border">
                    <img
                      src={attachment.preview}
                      alt={attachment.file.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => removeAttachment(attachment.id)}
                      className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-2 bg-secondary rounded-lg border-2 border-border">
                    {getAttachmentIcon(attachment.type)}
                    <span className={cn(materialTypography.bodySmall, "truncate max-w-[150px]")}>
                      {attachment.file.name}
                    </span>
                    <button
                      onClick={() => removeAttachment(attachment.id)}
                      className="p-1 hover:bg-destructive/10 rounded-full"
                    >
                      <X className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Bar */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t-2 border-border">
        <div className="flex items-center gap-2">
          {/* Voice Recording */}
          <VoiceRecorder 
            onTranscript={handleVoiceTranscript} 
            disabled={isSubmitting}
          />

          {/* File Attachment */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            disabled={isSubmitting}
          >
            <Paperclip className="w-5 h-5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={(e) => handleFileSelect(e.target.files)}
            className="hidden"
            accept="image/*,.pdf,.doc,.docx,.txt"
          />

          {isDragging && (
            <span className={cn(materialTypography.bodySmall, "text-primary ml-2")}>
              Drop files here
            </span>
          )}
        </div>

        <button
          onClick={handleSubmit}
          disabled={(!content.trim() && attachments.length === 0) || isSubmitting}
          className={cn(
            materialButton.contained,
            "flex items-center gap-2",
            (!content.trim() && attachments.length === 0) && "opacity-50 cursor-not-allowed"
          )}
        >
          {isSubmitting ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Send className="w-4 h-4" />
            </motion.div>
          ) : (
            <Send className="w-4 h-4" />
          )}
          Post
        </button>
      </div>
    </motion.div>
  );
}
