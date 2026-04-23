'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  BarChart3, 
  Users, 
  Calendar, 
  FileText, 
  Brain, 
  Plus, 
  Search,
  Inbox,
  AlertCircle,
  Sparkles,
  Target,
  Clock,
  Play
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';

interface EmptyStateProps {
  type: 'classes' | 'grades' | 'assignments' | 'activities' | 'notes' | 'ai-chat' | 'analytics' | 'study-sessions';
  role?: 'student' | 'teacher';
  title?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: React.ComponentType<any>;
  };
  className?: string;
}

export function EmptyState({ 
  type, 
  role, 
  title, 
  description, 
  action, 
  className 
}: EmptyStateProps) {
  const getEmptyStateConfig = () => {
    const configs: Record<string, Record<string, any>> = {
      classes: {
        student: {
          icon: BookOpen,
          defaultTitle: "No Classes Yet",
          defaultDescription: "You haven't enrolled in any classes. Join a class to get started with your learning journey.",
          action: {
            label: "Join Class",
            icon: Plus
          }
        },
        teacher: {
          icon: Users,
          defaultTitle: "No Classes Created",
          defaultDescription: "Create your first class to start teaching and managing your students.",
          action: {
            label: "Create Class", 
            icon: Plus
          }
        }
      },
      grades: {
        student: {
          icon: BarChart3,
          defaultTitle: "No Grades Available",
          defaultDescription: "Your grades will appear here once you complete assignments and they are graded.",
          action: null
        },
        teacher: {
          icon: BarChart3,
          defaultTitle: "No Grades to Display",
          defaultDescription: "Grades will appear here once you grade student assignments.",
          action: null
        }
      },
      assignments: {
        student: {
          icon: Calendar,
          defaultTitle: "No Assignments",
          defaultDescription: "No assignments have been assigned to you yet. Check back later for new tasks.",
          action: null
        },
        teacher: {
          icon: FileText,
          defaultTitle: "No Assignments Created",
          defaultDescription: "Create your first assignment to give your students tasks and track their progress.",
          action: {
            label: "Create Assignment",
            icon: Plus
          }
        }
      },
      activities: {
        student: {
          icon: Clock,
          defaultTitle: "No Recent Activity",
          defaultDescription: "Your learning activities will appear here as you study and complete assignments.",
          action: null
        },
        teacher: {
          icon: Target,
          defaultTitle: "No Recent Activity",
          defaultDescription: "Recent class activities and student interactions will appear here.",
          action: null
        }
      },
      notes: {
        student: {
          icon: FileText,
          defaultTitle: "No Notes Yet",
          defaultDescription: "Start taking notes to organize your thoughts and study materials.",
          action: {
            label: "Create Note",
            icon: Plus
          }
        },
        teacher: {
          icon: FileText,
          defaultTitle: "No Notes Yet",
          defaultDescription: "Create notes to organize your teaching materials and resources.",
          action: {
            label: "Create Note",
            icon: Plus
          }
        }
      },
      'ai-chat': {
        student: {
          icon: Brain,
          defaultTitle: "Start a Conversation",
          defaultDescription: "Ask the AI tutor questions about your studies, get help with homework, or explore new topics.",
          action: {
            label: "Start Chat",
            icon: Sparkles
          }
        },
        teacher: {
          icon: Brain,
          defaultTitle: "AI Assistant Ready",
          defaultDescription: "Get help with lesson planning, grading assistance, and teaching strategies.",
          action: {
            label: "Start Chat",
            icon: Sparkles
          }
        }
      },
      analytics: {
        teacher: {
          icon: BarChart3,
          defaultTitle: "No Analytics Available",
          defaultDescription: "Analytics will appear here once you have students and assignments in your classes.",
          action: null
        }
      },
      'study-sessions': {
        student: {
          icon: Clock,
          defaultTitle: "No Study Sessions",
          defaultDescription: "Track your study time to see your learning patterns and progress.",
          action: {
            label: "Start Session",
            icon: Play
          }
        }
      }
    };

    return configs[type]?.[role || 'student'] || configs.classes.student;
  };

  const config = getEmptyStateConfig();
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        materialCard.elevated,
        "p-12 text-center max-w-md mx-auto",
        className
      )}
    >
      <div className="flex flex-col items-center space-y-6">
        {/* Icon */}
        <div className={cn(
          materialIcon.large,
          "bg-primary/10 text-primary p-6 rounded-full"
        )}>
          <Icon className="w-12 h-12" />
        </div>

        {/* Content */}
        <div className="space-y-3">
          <h3 className={cn(materialTypography.headlineSmall, "text-foreground")}>
            {title || config.defaultTitle}
          </h3>
          <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
            {description || config.defaultDescription}
          </p>
        </div>

        {/* Action Button */}
        {(action || config.action) && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={action?.onClick || config.action?.onClick}
            className={cn(
              materialButton.contained,
              "flex items-center gap-2"
            )}
          >
            {(action?.icon || config.action?.icon) && (
              React.createElement(action?.icon || config.action?.icon, { className: "w-4 h-4" })
            )}
            {action?.label || config.action?.label}
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

// Specialized empty state components for specific use cases
export function EmptyClasses({ role, onAction }: { role: 'student' | 'teacher'; onAction?: () => void }) {
  return (
    <EmptyState
      type="classes"
      role={role}
      action={onAction ? {
        label: role === 'student' ? 'Join Class' : 'Create Class',
        onClick: onAction,
        icon: Plus
      } : undefined}
    />
  );
}

export function EmptyGrades({ role }: { role: 'student' | 'teacher' }) {
  return <EmptyState type="grades" role={role} />;
}

export function EmptyAssignments({ role, onAction }: { role: 'student' | 'teacher'; onAction?: () => void }) {
  return (
    <EmptyState
      type="assignments"
      role={role}
      action={role === 'teacher' && onAction ? {
        label: 'Create Assignment',
        onClick: onAction,
        icon: Plus
      } : undefined}
    />
  );
}

export function EmptyActivities({ role }: { role: 'student' | 'teacher' }) {
  return <EmptyState type="activities" role={role} />;
}

export function EmptyNotes({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      type="notes"
      action={onAction ? {
        label: 'Create Note',
        onClick: onAction,
        icon: Plus
      } : undefined}
    />
  );
}

export function EmptyAIChat({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      type="ai-chat"
      action={onAction ? {
        label: 'Start Chat',
        onClick: onAction,
        icon: Sparkles
      } : undefined}
    />
  );
}

export function EmptyAnalytics() {
  return <EmptyState type="analytics" role="teacher" />;
}

export function EmptyStudySessions({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      type="study-sessions"
      role="student"
      action={onAction ? {
        label: 'Start Session',
        onClick: onAction,
        icon: Play
      } : undefined}
    />
  );
}

// Loading state component
export function LoadingState({ 
  message = "Loading...", 
  className 
}: { 
  message?: string; 
  className?: string; 
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        materialCard.elevated,
        "p-12 text-center max-w-md mx-auto",
        className
      )}
    >
      <div className="flex flex-col items-center space-y-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
        <div className="space-y-2">
          <h3 className={cn(materialTypography.titleLarge, "text-foreground")}>
            {message}
          </h3>
          <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>
            Please wait while we fetch your data...
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// Error state component
export function ErrorState({ 
  message = "Something went wrong", 
  onRetry,
  className 
}: { 
  message?: string; 
  onRetry?: () => void;
  className?: string; 
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        materialCard.elevated,
        "p-12 text-center max-w-md mx-auto",
        className
      )}
    >
      <div className="flex flex-col items-center space-y-6">
        <div className={cn(
          materialIcon.large,
          "bg-error/10 text-error p-6 rounded-full"
        )}>
          <AlertCircle className="w-12 h-12" />
        </div>
        <div className="space-y-3">
          <h3 className={cn(materialTypography.titleLarge, "text-foreground")}>
            Error
          </h3>
          <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>
            {message}
          </p>
        </div>
        {onRetry && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onRetry}
            className={cn(materialButton.outlined, "flex items-center gap-2")}
          >
            <Search className="w-4 h-4" />
            Try Again
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
