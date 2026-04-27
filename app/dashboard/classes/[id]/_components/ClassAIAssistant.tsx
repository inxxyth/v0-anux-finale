'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useChat } from '@ai-sdk/react';
import type { UIMessage } from 'ai';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Send, Sparkles, Wand2, BookOpen, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ClassAIAssistantProps {
  classId: string;
  className: string;
  subject: string;
}

const QUICK_ACTIONS = [
  { label: 'Explain topic', icon: BookOpen, prompt: 'Can you explain the main topic we are currently studying in this class?' },
  { label: 'Study guide', icon: Sparkles, prompt: 'Create a study guide with key concepts from this class.' },
  { label: 'Practice quiz', icon: Wand2, prompt: 'Generate a 5-question practice quiz about recent class material.' },
];

function messageText(m: UIMessage): string {
  return m.parts
    .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    .map((p) => p.text)
    .join('');
}

function MarkdownBody({ text }: { text: string }) {
  return (
    <div className="prose prose-sm max-w-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {text}
      </ReactMarkdown>
    </div>
  );
}

export function ClassAIAssistant({ classId, className, subject }: ClassAIAssistantProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status } = useChat();

  const busy = status === 'streaming' || status === 'submitted';

  const scrollToBottom = useCallback(() => {
    const el = messagesEndRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, busy, scrollToBottom]);

  const onQuickAction = (prompt: string) => {
    void sendMessage({ text: prompt });
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = input.trim();
    if (!t || busy) return;
    setInput('');
    await sendMessage({ text: t });
  };

  return (
    <>
      {/* Desktop: Always visible sidebar */}
      <div className="hidden lg:block sticky top-4">
        <div className={cn(materialCard.elevated, 'flex flex-col h-[calc(100vh-8rem)]')}>
          {/* Header */}
          <div className="flex items-center gap-3 p-4 border-b-2 border-border">
            <div className={cn(materialIcon.medium, 'bg-primary text-white')}>
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <p className={cn(materialTypography.labelSmall, 'uppercase tracking-wide')}>Class AI</p>
              <p className={cn(materialTypography.bodySmall, 'text-muted-foreground')}>{className}</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="p-3 bg-primary/5 rounded-lg">
                <p className={cn(materialTypography.bodyMedium, 'text-muted-foreground')}>
                  Hi! I&apos;m your AI assistant for <strong>{className}</strong>. 
                  I can help explain {subject} concepts, create study guides, or answer questions.
                </p>
              </div>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3',
                  message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                )}
              >
                <div
                  className={cn(
                    materialIcon.small,
                    message.role === 'user' ? 'bg-secondary' : 'bg-primary text-white'
                  )}
                >
                  {message.role === 'user' ? (
                    <span className="text-xs font-medium">You</span>
                  ) : (
                    <Brain className="w-3 h-3" />
                  )}
                </div>
                <div
                  className={cn(
                    'flex-1 p-3 rounded-lg',
                    message.role === 'user' ? 'bg-secondary' : 'bg-primary/5'
                  )}
                >
                  <MarkdownBody text={messageText(message)} />
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex gap-3">
                <div className={cn(materialIcon.small, 'bg-primary text-white')}>
                  <Brain className="w-3 h-3 animate-pulse" />
                </div>
                <div className="flex-1 p-3 bg-primary/5 rounded-lg">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          <div className="p-3 border-t-2 border-border space-y-2">
            <p className={cn(materialTypography.labelSmall, 'text-muted-foreground uppercase')}>Quick Actions</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_ACTIONS.map((action) => (
                <button
                  key={action.label}
                  onClick={() => onQuickAction(action.prompt)}
                  className={cn(
                    materialButton.text,
                    'flex items-center gap-1.5 text-xs px-2 py-1'
                  )}
                >
                  <action.icon className="w-3 h-3" />
                  {action.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <form onSubmit={onSubmit} className="p-4 border-t-2 border-border">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about this class..."
                className="flex-1 px-3 py-2 border-2 border-border rounded-lg focus:border-primary focus:outline-none text-sm"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                className={cn(
                  materialButton.contained,
                  'px-3',
                  (busy || !input.trim()) && 'opacity-50 cursor-not-allowed'
                )}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Mobile: Floating button that expands */}
      <div className="lg:hidden fixed bottom-20 right-4 z-50">
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={cn(materialCard.elevated, 'mb-4 w-80 max-h-[60vh] flex flex-col')}
            >
              {/* Mobile Header */}
              <div className="flex items-center justify-between p-3 border-b-2 border-border">
                <div className="flex items-center gap-2">
                  <div className={cn(materialIcon.small, 'bg-primary text-white')}>
                    <Brain className="w-4 h-4" />
                  </div>
                  <span className={cn(materialTypography.bodyMedium, 'font-medium')}>Class AI</span>
                </div>
                <button onClick={() => setIsExpanded(false)} className="p-1 hover:bg-secondary rounded">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mobile Messages */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3 max-h-64">
                {messages.length === 0 && (
                  <div className="p-2 bg-primary/5 rounded-lg text-sm">
                    <p className="text-muted-foreground">
                      Hi! I&apos;m your AI assistant for <strong>{className}</strong>.
                    </p>
                  </div>
                )}
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      'flex gap-2 text-sm',
                      message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                    )}
                  >
                    <div
                      className={cn(
                        'w-6 h-6 rounded-full flex items-center justify-center text-xs',
                        message.role === 'user' ? 'bg-secondary' : 'bg-primary text-white'
                      )}
                    >
                      {message.role === 'user' ? 'Y' : <Brain className="w-3 h-3" />}
                    </div>
                    <div
                      className={cn(
                        'flex-1 p-2 rounded-lg',
                        message.role === 'user' ? 'bg-secondary' : 'bg-primary/5'
                      )}
                    >
                      <MarkdownBody text={messageText(message)} />
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Mobile Input */}
              <form onSubmit={onSubmit} className="p-3 border-t-2 border-border">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask..."
                    className="flex-1 px-3 py-2 border-2 border-border rounded-lg text-sm focus:border-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={busy || !input.trim()}
                    className={cn(materialButton.contained, 'px-3')}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={cn(materialButton.contained, 'w-12 h-12 rounded-full shadow-lg')}
        >
          <Brain className="w-5 h-5" />
        </button>
      </div>
    </>
  );
}
