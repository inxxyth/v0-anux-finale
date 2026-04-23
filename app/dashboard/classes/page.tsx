'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Users, UserPlus, Loader2 } from 'lucide-react';
import { createClient } from '../../../lib/supabase/client';
import { cn } from "@/lib/utils";
import { JoinClassModal } from '@/components/classes/join-class-modal';
import { CreateClassModal } from '@/components/classes/create-class-modal';
import { useUserProfile } from '@/components/auth/role-middleware';
import { useUserClasses, useUserAssignments, useUserGrades } from '@/lib/hooks/use-user-data';
import { EmptyClasses, LoadingState } from '@/components/ui/empty-states';
import { materialCard, materialButton, materialIcon, materialTypography, dashboardComponents } from '@/lib/material-design';

interface ClassData {
  id: string;
  name: string;
  subject: string;
  teacher?: string;
  description: string;
  class_code?: string;
  color?: string;
  progress?: number;
  totalAssignments?: number;
  completedAssignments?: number;
  nextClass?: string;
  materials?: number;
  students?: number;
  max_students?: number;
  is_active?: boolean;
  created_at?: string;
}

const Classes = () => {
  const { profile, isLoading: profileLoading } = useUserProfile();
  const { data: classesData, isLoading: classesLoading, refetch: refetchClasses } = useUserClasses();
  const { data: assignments } = useUserAssignments();
  const { data: grades } = useUserGrades();
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Process classes data to calculate real metrics
  const classes = classesData?.map(cls => {
    const classAssignments = assignments?.filter(a => a.class_id === cls.id) || [];
    const classGrades = grades?.filter(g => 
      classAssignments.some(a => a.id === g.assignment_id)
    ) || [];
    
    // Calculate real progress based on completed assignments
    const totalAssignments = classAssignments.length;
    const completedAssignments = classGrades.filter(g => g.status === 'graded').length;
    const progress = totalAssignments > 0 ? (completedAssignments / totalAssignments) * 100 : 0;
    
    // Calculate materials count (notes for this class)
    const materialsCount = 0; // Would need to fetch from notes table
    
    // Find next upcoming class time (placeholder for now)
    const nextClass = 'Scheduled'; // Would need schedule data
    
    return {
      id: cls.id.toString(),
      name: cls.name,
      subject: cls.subject,
      teacher: profile?.user_role === 'teacher' ? profile.full_name || 'You' : 'Teacher',
      description: cls.description || '',
      class_code: cls.class_code,
      color: profile?.user_role === 'teacher' ? '#10B981' : '#3B82F6',
      progress: Math.round(progress),
      totalAssignments,
      completedAssignments,
      nextClass,
      materials: materialsCount,
      students: cls.current_students,
      max_students: cls.max_students,
      is_active: cls.is_active,
      created_at: cls.created_at,
    };
  }) || [];

  const isLoading = profileLoading || classesLoading;

  const handleJoinSuccess = () => {
    refetchClasses();
  };

  if (profileLoading || isLoading) {
    return (
      <div className="min-h-screen bg-surface-1 flex items-center justify-center">
        <LoadingState message="Loading classes..." />
      </div>
    );
  }

  // Handle empty state for no classes
  if (!classes || classes.length === 0) {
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
                  {profile?.user_role === 'teacher' ? 'My Classes' : 'My Classes'}
                </h1>
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-1")}>
                  {profile?.user_role === 'teacher' 
                    ? 'Manage your courses, students, and teaching materials' 
                    : 'View your enrolled courses and join new classes'
                  }
                </p>
              </div>
            </div>
          </motion.div>

          {/* Empty State */}
          <EmptyClasses
            role={profile?.user_role as 'student' | 'teacher'}
            onAction={() => {
              if (profile?.user_role === 'student') {
                setShowJoinModal(true);
              } else {
                setShowCreateModal(true);
              }
            }}
          />
        </div>
      </div>
    );
  }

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
                {profile?.user_role === 'teacher' ? 'My Classes' : 'My Classes'}
              </h1>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-1")}>
                {profile?.user_role === 'teacher' 
                  ? 'Manage your courses, students, and teaching materials' 
                  : 'View your enrolled courses and join new classes'
                }
              </p>
            </div>
            <div className="flex gap-3">
              {profile?.user_role === 'student' ? (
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
        {classes.length === 0 ? (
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
              {profile?.user_role === 'student' ? 'No classes yet' : 'No classes created'}
            </h2>
            <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mb-6")}>
              {profile?.user_role === 'student' 
                ? 'Join your first class using a class code from your teacher'
                : 'Create your first class to get started'
              }
            </p>
            {profile?.user_role === 'student' ? (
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
              <motion.div
                key={classData.id}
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
                  "p-6 cursor-pointer"
                )}
              >
                <div className="flex items-start justify-between mb-4">
                  <div 
                    className={cn(materialIcon.medium, "rounded-xl")} 
                    style={{ backgroundColor: classData.color }}
                  >
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  {classData.class_code && (
                    <span className="rounded-lg bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
                      {classData.class_code}
                    </span>
                  )}
                </div>
                
                <h3 className={cn(materialTypography.titleLarge, "mb-2 text-foreground")}>{classData.name}</h3>
                <p className={cn(materialTypography.bodyMedium, "text-muted-foreground mb-4")}>{classData.description}</p>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Teacher:</span>
                    <span className={cn(materialTypography.bodyMedium)}>{classData.teacher}</span>
                  </div>
                  {classData.students !== undefined && (
                    <div className="flex items-center justify-between text-sm">
                      <span className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Students:</span>
                      <span className={cn(materialTypography.bodyMedium)}>
                        <Users className="w-3 h-3 inline mr-1" />
                        {classData.students}{classData.max_students ? `/${classData.max_students}` : ''}
                      </span>
                    </div>
                  )}
                  {classData.progress !== undefined && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Progress:</span>
                        <span className={cn(materialTypography.labelMedium, "text-primary")}>{classData.progress}%</span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full transition-all duration-500"
                          style={{ width: `${classData.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Join Class Modal */}
        <JoinClassModal
          isOpen={showJoinModal}
          onClose={() => setShowJoinModal(false)}
          onSuccess={handleJoinSuccess}
        />

        {/* Create Class Modal */}
        <CreateClassModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleJoinSuccess}
        />
      </div>
    </div>
  );
};

export default Classes;
