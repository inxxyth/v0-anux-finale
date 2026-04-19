'use client';

import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, FileText, Calendar, Users, Star, TrendingUp, Clock, Award, UserPlus, Settings } from 'lucide-react';
import { createClient } from '../../../lib/supabase/client';
import { cn } from "@/lib/utils";
import { JoinClassModal } from '@/components/classes/join-class-modal';
import { CreateClassModal } from '@/components/classes/create-class-modal';
import { useUserProfile } from '@/components/auth/role-middleware';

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
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000] p-8">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 border-4 border-foreground border-t-transparent animate-spin"></div>
            <span className="font-bold text-lg">Loading classes...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black">
                {profile?.user_role === 'teacher' ? 'My Classes' : 'My Classes'}
              </h1>
              <p className="text-muted-foreground">
                {profile?.user_role === 'teacher' 
                  ? 'Manage your courses, students, and teaching materials' 
                  : 'View your enrolled courses and join new classes'
                }
              </p>
            </div>
            <div className="flex gap-4">
              {profile?.user_role === 'student' ? (
                <button
                  onClick={() => setShowJoinModal(true)}
                  className="border-[3px] border-foreground bg-primary text-primary-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all flex items-center gap-2 px-6 py-2"
                >
                  <UserPlus className="w-4 h-4" />
                  Join Class
                </button>
              ) : (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="border-[3px] border-foreground bg-primary text-primary-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all flex items-center gap-2 px-6 py-2"
                >
                  <Plus className="w-4 h-4" />
                  Create Class
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Classes Content */}
        {classes.length === 0 ? (
          <div className="border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000] p-12 text-center">
            <div className="w-16 h-16 border-4 border-foreground bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-black mb-4">
              {profile?.user_role === 'student' ? 'No classes yet' : 'No classes created'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {profile?.user_role === 'student' 
                ? 'Join your first class using a class code from your teacher'
                : 'Create your first class to get started'
              }
            </p>
            {profile?.user_role === 'student' ? (
              <button
                onClick={() => setShowJoinModal(true)}
                className="border-[3px] border-foreground bg-primary text-primary-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"
              >
                Join Your First Class
              </button>
            ) : (
              <button
                onClick={() => setShowCreateModal(true)}
                className="border-[3px] border-foreground bg-primary text-primary-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"
              >
                Create Your First Class
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((classData) => (
              <div
                key={classData.id}
                className="border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000] p-6 hover:shadow-[8px_8px_0px_0px_#000000] transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 border-4 border-foreground rounded flex items-center justify-center" style={{ backgroundColor: classData.color }}>
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  {classData.class_code && (
                    <span className="border-2 border-foreground bg-secondary px-2 py-1 text-xs font-bold">
                      {classData.class_code}
                    </span>
                  )}
                </div>
                
                <h3 className="text-xl font-black mb-2">{classData.name}</h3>
                <p className="text-muted-foreground text-sm mb-4">{classData.description}</p>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold">Teacher:</span>
                    <span>{classData.teacher}</span>
                  </div>
                  {classData.students !== undefined && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold">Students:</span>
                      <span>{classData.students}{classData.max_students ? `/${classData.max_students}` : ''}</span>
                    </div>
                  )}
                  {classData.progress !== undefined && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold">Progress:</span>
                      <span className="font-bold">{classData.progress}%</span>
                    </div>
                  )}
                </div>
              </div>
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
