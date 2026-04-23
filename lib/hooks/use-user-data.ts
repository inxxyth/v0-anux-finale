'use client';

import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';

// Shared types for user data
export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  user_role: 'student' | 'teacher';
  subscription_status: string;
  subscription_plan?: string;
  onboarding_completed: boolean;
  role_selected: boolean;
}

export interface UserClass {
  id: number;
  name: string;
  subject: string;
  description?: string;
  class_code: string;
  is_active: boolean;
  max_students: number;
  current_students: number;
  teacher_id: string;
  created_at: string;
  updated_at: string;
}

export interface UserAnalytics {
  user_id: string;
  full_name: string;
  user_role: 'student' | 'teacher';
  total_classes: number;
  active_classes: number;
  average_grade: number;
  average_percentage: number;
  total_graded_assignments: number;
  excellent_assignments: number;
  good_assignments: number;
  satisfactory_assignments: number;
  needs_improvement_assignments: number;
  total_study_minutes: number;
  total_study_hours: number;
  total_study_sessions: number;
  avg_session_duration_minutes: number;
  total_assignments: number;
  upcoming_assignments: number;
  overdue_assignments: number;
  total_ai_conversations: number;
  total_ai_messages: number;
  avg_progress_level: number;
  skills_tracked: number;
  total_streak_days: number;
  longest_streak: number;
  study_minutes_this_week: number;
  study_minutes_this_month: number;
  activities_this_week: number;
}

export interface StudySession {
  id: string;
  user_id: string;
  class_id?: number;
  subject: string;
  duration_minutes: number;
  session_type: 'study' | 'review' | 'practice' | 'assignment';
  notes?: string;
  started_at: string;
  ended_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Assignment {
  id: string;
  class_id: number;
  title: string;
  description?: string;
  assignment_type: 'homework' | 'quiz' | 'test' | 'project' | 'essay';
  max_points: number;
  due_date: string;
  is_published: boolean;
  allow_late_submission: boolean;
  late_penalty_percent: number;
  estimated_duration_minutes?: number;
  created_by: string;
  created_at: string;
  updated_at: string;
  status?: 'graded' | 'pending' | 'missing' | 'excused';
}

export interface Grade {
  id: string;
  assignment_id: string;
  student_id: string;
  score: number;
  max_points: number;
  percentage: number;
  letter_grade: string;
  feedback?: string;
  graded_by?: string;
  graded_at?: string;
  is_late: boolean;
  late_penalty_applied: number;
  status: 'graded' | 'pending' | 'missing' | 'excused';
  created_at: string;
  updated_at: string;
  assignments?: {
    title: string;
    due_date: string;
    classes?: {
      subject: string;
      name: string;
    };
  };
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action_type: string;
  title: string;
  description?: string;
  metadata: Record<string, any>;
  related_class_id?: number;
  related_assignment_id?: string;
  related_grade_id?: string;
  is_public: boolean;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  created_at: string;
}

export interface AIChatHistory {
  id: string;
  user_id: string;
  session_id: string;
  message_type: 'user' | 'assistant' | 'system';
  content: string;
  topic_category?: string;
  tokens_used: number;
  model_used: string;
  response_time_ms?: number;
  rating?: number;
  feedback?: string;
  is_bookmarked: boolean;
  related_class_id?: number;
  related_subject?: string;
  created_at: string;
}

// Custom hooks for data fetching

export function useUserProfile() {
  return useQuery({
    queryKey: ['user', 'profile'],
    queryFn: async (): Promise<UserProfile> => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) {
        throw error;
      }

      return data;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useUserClasses() {
  return useQuery({
    queryKey: ['user', 'classes'],
    queryFn: async (): Promise<UserClass[]> => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Get user profile to determine role
      const { data: profile } = await supabase
        .from('profiles')
        .select('user_role')
        .eq('id', user.id)
        .single();

      if (!profile) {
        throw new Error('User profile not found');
      }

      let query;
      if (profile.user_role === 'teacher') {
        // Teachers see their own classes
        query = supabase
          .from('classes')
          .select('*')
          .eq('teacher_id', user.id)
          .order('created_at', { ascending: false });
      } else {
        // Students see enrolled classes
        query = supabase
          .from('student_classes')
          .select(`
            classes!inner(*)
          `)
          .eq('student_id', user.id)
          .eq('is_active', true)
          .order('enrolled_at', { ascending: false });
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      // Extract classes from the nested query for students
      if (profile.user_role === 'student') {
        return data?.map((item: any) => item.classes).filter((cls: any): cls is UserClass => cls !== null && cls !== undefined) || [];
      }

      return data || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useUserAnalytics() {
  return useQuery({
    queryKey: ['user', 'analytics'],
    queryFn: async (): Promise<UserAnalytics> => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      const { data, error } = await supabase
        .from('user_analytics')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 is "not found"
        throw error;
      }

      // Return default values if no analytics data exists yet
      return data || {
        user_id: user.id,
        full_name: '',
        user_role: 'student',
        total_classes: 0,
        active_classes: 0,
        average_grade: 0,
        average_percentage: 0,
        total_graded_assignments: 0,
        excellent_assignments: 0,
        good_assignments: 0,
        satisfactory_assignments: 0,
        needs_improvement_assignments: 0,
        total_study_minutes: 0,
        total_study_hours: 0,
        total_study_sessions: 0,
        avg_session_duration_minutes: 0,
        total_assignments: 0,
        upcoming_assignments: 0,
        overdue_assignments: 0,
        total_ai_conversations: 0,
        total_ai_messages: 0,
        avg_progress_level: 0,
        skills_tracked: 0,
        total_streak_days: 0,
        longest_streak: 0,
        study_minutes_this_week: 0,
        study_minutes_this_month: 0,
        activities_this_week: 0,
      };
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });
}

export function useStudySessions() {
  return useQuery({
    queryKey: ['user', 'study-sessions'],
    queryFn: async (): Promise<StudySession[]> => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      const { data, error } = await supabase
        .from('study_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('started_at', { ascending: false })
        .limit(50);

      if (error) {
        throw error;
      }

      return data || [];
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

export function useUserAssignments() {
  return useQuery({
    queryKey: ['user', 'assignments'],
    queryFn: async (): Promise<Assignment[]> => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Get user profile to determine role
      const { data: profile } = await supabase
        .from('profiles')
        .select('user_role')
        .eq('id', user.id)
        .single();

      if (!profile) {
        throw new Error('User profile not found');
      }

      let query;
      if (profile.user_role === 'teacher') {
        // Teachers see assignments for their classes
        query = supabase
          .from('assignments')
          .select('*')
          .in('class_id', 
            // Subquery to get teacher's class IDs
            await (async () => {
              const { data: classes } = await supabase
                .from('classes')
                .select('id')
                .eq('teacher_id', user.id);
              return classes?.map(c => c.id) || [];
            })()
          )
          .order('due_date', { ascending: true });
      } else {
        // Students see assignments for their enrolled classes
        query = supabase
          .from('student_classes')
          .select(`
            classes!inner(
              assignments!inner(*)
            )
          `)
          .eq('student_id', user.id)
          .eq('is_active', true)
          .eq('classes.assignments.is_published', true);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      // Extract assignments from the nested query for students
      if (profile.user_role === 'student') {
        const assignments = data?.flatMap((item: any) => item.classes?.assignments || []) || [];
        // Sort by due date
        return assignments.sort((a: Assignment, b: Assignment) => 
          new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
        );
      }

      return data || [];
    },
    staleTime: 3 * 60 * 1000, // 3 minutes
  });
}

export function useUserGrades() {
  return useQuery({
    queryKey: ['user', 'grades'],
    queryFn: async (): Promise<Grade[]> => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      const { data, error } = await supabase
        .from('grades')
        .select(`
          *,
          assignments!inner(
            title,
            class_id,
            classes!inner(
              name,
              subject
            )
          )
        `)
        .eq('student_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useRecentActivities(limit: number = 10) {
  return useQuery({
    queryKey: ['user', 'activities', limit],
    queryFn: async (): Promise<ActivityLog[]> => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      const { data, error } = await supabase
        .from('activity_log')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        throw error;
      }

      return data || [];
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

export function useAIChatHistory() {
  return useQuery({
    queryKey: ['user', 'ai-chat-history'],
    queryFn: async (): Promise<AIChatHistory[]> => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      const { data, error } = await supabase
        .from('ai_chat_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        throw error;
      }

      return data || [];
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}
