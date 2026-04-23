'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Users, UserPlus, Loader2 } from 'lucide-react';
import { createClient } from '../../../lib/supabase/client';
import { cn } from "@/lib/utils";
import { JoinClassModal } from '@/components/classes/join-class-modal';
import { CreateClassModal } from '@/components/classes/create-class-modal';
import { useUserProfile } from '@/components/auth/role-middleware';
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
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!profileLoading && profile) {
      fetchClasses();
    }
  }, [profile, profileLoading, refreshKey]);

  const fetchClasses = async () => {
    if (!profile) return;

    setIsLoading(true);
    try {
      const supabase = createClient();

      if (profile.user_role === 'student') {
        // Fetch classes the student is enrolled in
        const { data: enrollments } = await supabase
          .from('student_classes')
          .select(`
            class_id,
            joined_at,
            classes (
              id,
              name,
              subject,
              description,
              class_code,
              is_active,
              current_students,
              max_students,
              created_at,
              profiles!classes_teacher_id_fkey (
                full_name
              )
            )
          `)
          .eq('student_id', profile.id)
          .eq('is_active', true);

        if (enrollments) {
          const transformedClasses = enrollments.map((enrollment: any) => ({
            id: enrollment.classes.id,
            name: enrollment.classes.name,
            subject: enrollment.classes.subject,
            teacher: enrollment.classes.profiles?.full_name || 'Unknown Teacher',
            description: enrollment.classes.description,
            class_code: enrollment.classes.class_code,
            color: '#3B82F6',
            progress: Math.floor(Math.random() * 40) + 60,
            totalAssignments: Math.floor(Math.random() * 5) + 8,
            completedAssignments: Math.floor(Math.random() * 4) + 4,
            nextClass: 'Today, 2:00 PM',
            materials: Math.floor(Math.random() * 10) + 15,
            students: enrollment.classes.current_students,
            max_students: enrollment.classes.max_students,
            is_active: enrollment.classes.is_active,
            created_at: enrollment.classes.created_at,
          }));
          setClasses(transformedClasses);
        }
      } else if (profile.user_role === 'teacher') {
        // Fetch classes the teacher created
        const { data: teacherClasses } = await supabase
          .from('classes')
          .select('*')
          .eq('teacher_id', profile.id)
          .eq('is_active', true);

        if (teacherClasses) {
          const transformedClasses = teacherClasses.map((cls: any) => ({
            id: cls.id,
            name: cls.name,
            subject: cls.subject,
            teacher: profile.full_name || 'You',
            description: cls.description,
            class_code: cls.class_code,
            color: '#10B981',
            students: cls.current_students,
            max_students: cls.max_students,
            is_active: cls.is_active,
            created_at: cls.created_at,
          }));
          setClasses(transformedClasses);
        }
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
      setClasses([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinSuccess = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (profileLoading || isLoading) {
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
