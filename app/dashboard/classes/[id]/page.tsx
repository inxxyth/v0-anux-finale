'use client';

import React, { useState, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { BookOpen, Users, FileText, MessageSquare, Copy, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from "@/lib/utils";
import { 
  materialCard, 
  materialButton, 
  materialIcon, 
  materialTypography
} from '@/lib/material-design';
import { 
  useProfile, 
  useClass, 
  useClassStudents 
} from '@/lib/hooks/use-data';
import { useClassStudentCount } from '@/lib/hooks/use-dashboard-data';
import { useRealtimeStudentClasses } from '@/lib/hooks/use-realtime';
import { ClassAIAssistant } from './_components/ClassAIAssistant';
import { CreateAnnouncementModal } from './_components/CreateAnnouncementModal';

// Dynamic import StreamTab to prevent SSR blocking
const StreamTab = dynamic(
  () => import('./_components/StreamTab').then(mod => mod.StreamTab),
  { 
    ssr: false,
    loading: () => (
      <div className={cn(materialCard.elevated, "p-8 text-center")}>
        <Loader2 className="w-8 h-8 animate-spin mx-auto" />
        <p className={cn(materialTypography.bodyLarge, "mt-4 text-muted-foreground")}>
          Loading stream...
        </p>
      </div>
    )
  }
);

// Dynamic import ClassworkTab
const ClassworkTab = dynamic(
  () => import('./_components/ClassworkTab').then(mod => mod.ClassworkTab),
  {
    ssr: false,
    loading: () => (
      <div className={cn(materialCard.elevated, "p-8 text-center")}>
        <Loader2 className="w-8 h-8 animate-spin mx-auto" />
        <p className={cn(materialTypography.bodyLarge, "mt-4 text-muted-foreground")}>
          Loading classwork...
        </p>
      </div>
    )
  }
);

const TABS = [
  { id: 'stream', label: 'Stream', icon: MessageSquare },
  { id: 'classwork', label: 'Classwork', icon: FileText },
  { id: 'people', label: 'People', icon: Users },
] as const;

type TabId = typeof TABS[number]['id'];

function getSubjectColor(subject: string): string {
  const colors: Record<string, string> = {
    'Mathematics': '#3b82f6',
    'Science': '#10b981',
    'Physics': '#8b5cf6',
    'Chemistry': '#f59e0b',
    'Biology': '#22c55e',
    'History': '#ef4444',
    'Geography': '#06b6d4',
    'English': '#ec4899',
    'Literature': '#d946ef',
    'Computer Science': '#6366f1',
    'Art': '#f97316',
    'Music': '#a855f7',
    'Physical Education': '#84cc16',
    'Economics': '#14b8a6',
  };
  return colors[subject] || '#3b82f6';
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
  });
}

export default function ClassDetailPage() {
  const params = useParams();
  const classId = params.id as string;
  const [activeTab, setActiveTab] = useState<TabId>('stream');
  const [copied, setCopied] = useState(false);

  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: classData, isLoading: classLoading } = useClass(classId);
  const { data: students, isLoading: studentsLoading } = useClassStudents(classId);
  const { data: studentCount } = useClassStudentCount(classId);
  
  // Enable real-time updates for student counts
  useRealtimeStudentClasses();

  const isLoading = profileLoading || classLoading;
  const isTeacher = profile?.user_role === 'teacher';
  const isClassTeacher = isTeacher && classData?.user_id === profile?.id;

  const copyClassCode = async () => {
    if (!classData?.class_code) return;
    try {
      await navigator.clipboard.writeText(classData.class_code);
      setCopied(true);
      toast.success('Class code copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-1 flex items-center justify-center">
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className={materialTypography.bodyLarge}>Loading class...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!classData) {
    return (
      <div className="min-h-screen bg-surface-1 flex items-center justify-center">
        <div className={cn(materialCard.elevated, "p-8 text-center")}>
          <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>Class Not Found</h2>
          <p className={materialTypography.bodyLarge}>This class may have been deleted or you don&apos;t have access.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-1">
      {/* Class Header */}
      <div className={cn(materialCard.elevated, "border-b-2 border-border")}>
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div 
                className={cn(materialIcon.large, "rounded-xl")}
                style={{ backgroundColor: getSubjectColor(classData.subject) }}
              >
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className={cn(materialTypography.headlineLarge, "text-foreground")}>
                  {classData.name}
                </h1>
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                  {classData.subject}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {classData.class_code && (
                <button
                  onClick={copyClassCode}
                  className={cn(
                    materialButton.outlined,
                    "flex items-center gap-2"
                  )}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span className="font-mono">{classData.class_code}</span>
                </button>
              )}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary rounded-lg">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                  {studentCount || 0}/{classData.max_students} students
                </span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mt-6">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg transition-all",
                    isActive 
                      ? "bg-primary text-white" 
                      : "hover:bg-secondary text-muted-foreground"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className={materialTypography.labelLarge}>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Content */}
          <div className="lg:col-span-2 space-y-4">
            {/* Stream Tab */}
            {activeTab === 'stream' && (
              <Suspense fallback={
                <div className={cn(materialCard.elevated, "p-8 text-center")}>
                  <Loader2 className="w-8 h-8 animate-spin mx-auto" />
                </div>
              }>
                <StreamTab 
                  classId={classId} 
                  isTeacher={!!isClassTeacher} 
                  currentUserId={profile?.id || ''}
                />
              </Suspense>
            )}

            {/* Classwork Tab */}
            {activeTab === 'classwork' && (
              <Suspense fallback={
                <div className={cn(materialCard.elevated, "p-8 text-center")}>
                  <Loader2 className="w-8 h-8 animate-spin mx-auto" />
                </div>
              }>
                <ClassworkTab
                  classId={classId}
                  isTeacher={!!isClassTeacher}
                  currentUserId={profile?.id || ''}
                />
              </Suspense>
            )}

            {/* People Tab */}
            {activeTab === 'people' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Teacher Section */}
                <div className={cn(materialCard.elevated, "p-4")}>
                  <h3 className={cn(materialTypography.titleMedium, "mb-4")}>Teacher</h3>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      {classData.teacher?.avatar_url ? (
                        <img
                          src={classData.teacher.avatar_url}
                          alt={classData.teacher.full_name || 'Teacher'}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className={cn(materialIcon.medium, "bg-primary text-white")}>
                          <span className="text-lg font-medium">
                            {classData.teacher?.full_name?.[0] || '?'}
                          </span>
                        </div>
                      )}
                      {/* Online Status Indicator */}
                      {classData.teacher?.online_status && (
                        <span
                          className={cn(
                            "absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white",
                            classData.teacher.online_status === 'online' && "bg-green-500",
                            classData.teacher.online_status === 'away' && "bg-yellow-500",
                            classData.teacher.online_status === 'offline' && "bg-gray-400"
                          )}
                        />
                      )}
                    </div>
                    <div>
                      <p className={cn(materialTypography.bodyMedium, "font-medium")}>
                        {classData.teacher?.full_name || 'Unknown Teacher'}
                      </p>
                      <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                        {classData.teacher?.email}
                      </p>
                      {classData.teacher?.online_status && (
                        <p className={cn(materialTypography.bodySmall, "text-muted-foreground capitalize")}>
                          {classData.teacher.online_status}
                          {classData.teacher.last_seen && classData.teacher.online_status === 'offline' && (
                            <> · Last seen {formatDate(classData.teacher.last_seen)}</>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Students Section */}
                <div className={cn(materialCard.elevated, "p-4")}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className={materialTypography.titleMedium}>Students</h3>
                    <span className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                      {studentCount || 0} enrolled
                    </span>
                  </div>
                  
                  {studentsLoading ? (
                    <div className="text-center py-4">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto" />
                    </div>
                  ) : students?.length === 0 ? (
                    <p className={cn(materialTypography.bodyMedium, "text-muted-foreground text-center py-4")}>
                      No students enrolled yet
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {students?.map((enrollment) => (
                        <div key={enrollment.id} className="flex items-center gap-3 p-2 hover:bg-secondary rounded-lg">
                          <div className={cn(materialIcon.small, "bg-secondary")}>
                            <span className="text-sm font-medium">
                              {enrollment.student?.full_name?.[0] || '?'}
                            </span>
                          </div>
                          <div className="flex-1">
                            <p className={cn(materialTypography.bodyMedium, "font-medium")}>
                              {enrollment.student?.full_name || 'Unknown'}
                            </p>
                            <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                              Joined {formatDate(enrollment.joined_at)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Sidebar - AI Assistant */}
          <div className="lg:col-span-1">
            <ClassAIAssistant 
              classId={classId} 
              className={classData.name}
              subject={classData.subject}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
