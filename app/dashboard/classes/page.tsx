'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Users, UserPlus, Loader2, Copy, Check } from 'lucide-react';
import { cn } from "@/lib/utils";
import { toast } from 'sonner';
import { JoinClassModal } from '@/components/classes/join-class-modal';
import { CreateClassModal } from '@/components/classes/create-class-modal';
import { ClassStudentCount } from '@/components/classes/class-student-count';
import { materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';
import { useProfile, useClasses } from '@/lib/hooks/use-data';
import { useRealtimeDashboard } from '@/lib/hooks/use-realtime';
import { useQueryClient } from '@tanstack/react-query';

const Classes = () => {
  const queryClient = useQueryClient();
  
  // Enable real-time data synchronization
  useRealtimeDashboard();
  
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: classes, isLoading: classesLoading } = useClasses();
  
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const isLoading = profileLoading || classesLoading;

  const handleSuccess = () => {
    // Invalidate all related queries to ensure data synchronization
    queryClient.invalidateQueries({ queryKey: ["classes"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    queryClient.invalidateQueries({ queryKey: ["profile"] });
    queryClient.invalidateQueries({ queryKey: ["class-students"] });
    queryClient.invalidateQueries({ queryKey: ["class-student-count"] });
    // Invalidate any class-specific queries
    queryClient.invalidateQueries({ queryKey: ["class"] });
    queryClient.invalidateQueries({ queryKey: ["sync-dashboard-stats"] });
  };

  const copyClassCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Class code copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy class code');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-1 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn(materialCard.elevated, "p-8")}
        >
          <div className="flex items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className={cn(materialTypography.bodyLarge, "text-foreground")}>Loading classes...</span>
          </div>
        </motion.div>
      </div>
    );
  }

  const isTeacher = profile?.user_role === 'teacher';

  // Generate colors based on subject
  const getSubjectColor = (subject: string) => {
    const colorMap: Record<string, string> = {
      'Mathematics': '#3B82F6',
      'Physics': '#8B5CF6',
      'Chemistry': '#10B981',
      'Biology': '#22C55E',
      'Computer Science': '#6366F1',
      'English': '#F59E0B',
      'History': '#EF4444',
      'Geography': '#14B8A6',
      'Art': '#EC4899',
      'Music': '#A855F7',
      'Physical Education': '#F97316',
    };
    return colorMap[subject] || '#6B7280';
  };

  return (
    <div className="min-h-screen bg-surface-1 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={cn(materialCard.elevated, "p-6")}
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className={cn(materialTypography.headlineLarge, "text-foreground")}>
                My Classes
              </h1>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-1")}>
                {isTeacher 
                  ? 'Manage your courses, students, and teaching materials' 
                  : 'View your enrolled courses and join new classes'
                }
              </p>
            </div>
            <div className="flex gap-3">
              {!isTeacher ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowJoinModal(true)}
                  className={cn(materialButton.contained, "flex items-center gap-2")}
                >
                  <UserPlus className="w-4 h-4" />
                  Join Class
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowCreateModal(true)}
                  className={cn(materialButton.contained, "flex items-center gap-2")}
                >
                  <Plus className="w-4 h-4" />
                  Create Class
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Classes Content */}
        {!classes || classes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={cn(materialCard.elevated, "p-12 text-center")}
          >
            <div className={cn(materialIcon.large, "bg-secondary mx-auto mb-6")}>
              <BookOpen className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className={cn(materialTypography.headlineMedium, "mb-4 text-foreground")}>
              {isTeacher ? 'No classes created' : 'No classes yet'}
            </h2>
            <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mb-6")}>
              {isTeacher 
                ? 'Create your first class to get started'
                : 'Join your first class using a class code from your teacher'
              }
            </p>
            {!isTeacher ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowJoinModal(true)}
                className={cn(materialButton.contained)}
              >
                Join Your First Class
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowCreateModal(true)}
                className={cn(materialButton.contained)}
              >
                Create Your First Class
              </motion.button>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((classData, index) => (
              <motion.a
                key={classData.id}
                href={`/dashboard/classes/${classData.id}`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ 
                  y: -4,
                  transition: { duration: 0.2 }
                }}
                className={cn(
                  materialCard.elevated,
                  materialCard.hover,
                  "p-6 cursor-pointer block"
                )}
              >
                <div className="flex items-start justify-between mb-4">
                  <div 
                    className={cn(materialIcon.medium, "rounded-xl")} 
                    style={{ backgroundColor: getSubjectColor(classData.subject) }}
                  >
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  {classData.class_code && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        copyClassCode(classData.class_code);
                      }}
                      className="rounded-lg bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground font-mono flex items-center gap-1.5 hover:bg-secondary/80 transition-colors cursor-pointer"
                      title="Click to copy class code"
                    >
                      {classData.class_code}
                      <Copy className="w-3 h-3" />
                    </button>
                  )}
                </div>
                
                <h3 className={cn(materialTypography.titleLarge, "mb-2 text-foreground")}>{classData.name}</h3>
                <p className={cn(materialTypography.bodyMedium, "text-muted-foreground mb-4 line-clamp-2")}>
                  {classData.description || `${classData.subject} course`}
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Subject:</span>
                    <span className={cn(materialTypography.bodyMedium)}>{classData.subject}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Students:</span>
                    <ClassStudentCount 
                      classId={classData.id} 
                      maxStudents={classData.max_students}
                      fallbackCount={classData.current_students}
                    />
                  </div>
                  {classData.is_active && (
                    <div className="flex items-center justify-between text-sm">
                      <span className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Status:</span>
                      <span className="inline-flex items-center gap-1 text-green-600 font-medium">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        Active
                      </span>
                    </div>
                  )}
                </div>
              </motion.a>
            ))}
          </div>
        )}

        {/* Join Class Modal */}
        <JoinClassModal
          isOpen={showJoinModal}
          onClose={() => setShowJoinModal(false)}
          onSuccess={handleSuccess}
        />

        {/* Create Class Modal */}
        <CreateClassModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleSuccess}
        />
      </div>
    </div>
  );
};

export default Classes;
