'use client';

// Consolidated dashboard data fetching to ensure consistency
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { useProfile, useClasses } from './use-data';

// Real-time class count that matches the classes page
export function useDashboardClassCount() {
  const { data: classes } = useClasses();
  
  return {
    count: classes?.length || 0,
    classes: classes || [],
  };
}

// Real-time student count for a specific class
export function useClassStudentCount(classId: string) {
  const supabase = createClient();
  
  return useQuery({
    queryKey: ['class-student-count', classId],
    queryFn: async () => {
      if (!classId) return 0;
      
      let count = 0;
      
      try {
        // Try RPC function first (bypasses RLS)
        const { data: rpcCount, error: rpcError } = await supabase.rpc('count_class_students', {
          class_uuid: classId
        });
        
        if (!rpcError && rpcCount !== null) {
          count = rpcCount;
        } else {
          // Fallback to direct query
          const { count: directCount, error } = await supabase
            .from('student_classes')
            .select('*', { count: 'exact', head: true })
            .eq('class_id', classId)
            .eq('is_active', true);
          
          if (error) throw error;
          count = directCount || 0;
        }
      } catch (e) {
        console.error('Error counting class students:', e);
      }
      
      return count;
    },
    enabled: !!classId,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 2 * 60 * 1000,
  });
}

// Combined dashboard stats that uses real class data
export function useSyncDashboardStats() {
  const { data: profile } = useProfile();
  const { data: classes } = useClasses();
  const supabase = createClient();
  
  const isTeacher = profile?.user_role === 'teacher';
  
  return useQuery({
    queryKey: ['sync-dashboard-stats', profile?.id, isTeacher, classes?.length, classes?.map(c => c.id)?.join(',')],
    queryFn: async () => {
      if (!profile?.id) return null;
      
      const classCount = classes?.length || 0;
      const classIds = classes?.map(c => c.id) || [];
      
      if (isTeacher) {
        // For teachers, wait for classes to load before counting students
        if (classIds.length === 0 && classes !== undefined) {
          // Classes loaded but empty - return 0 students
          return {
            active_classes: 0,
            total_students: 0,
            pending_assignments: 0,
            average_score: 0,
          };
        }
        
        if (classIds.length > 0) {
          // Try RPC function first (bypasses RLS), fall back to direct query
          let totalStudents = 0;
          
          try {
            // Use RPC function to count students (bypasses RLS issues)
            const { data: rpcCount, error: rpcError } = await supabase.rpc('count_teacher_students', {
              teacher_uuid: profile.id
            });
            
            if (!rpcError && rpcCount !== null) {
              totalStudents = rpcCount;
            } else {
              // Fallback to direct query
              const { count } = await supabase
                .from('student_classes')
                .select('*', { count: 'exact', head: true })
                .in('class_id', classIds)
                .eq('is_active', true);
              totalStudents = count || 0;
            }
          } catch (e) {
            console.error('Error counting students:', e);
          }
          
          return {
            active_classes: classCount,
            total_students: totalStudents,
            pending_assignments: 0,
            average_score: 0,
          };
        }
        
        // Classes still loading - return null to indicate loading state
        return null;
      } else {
        // For students: they already have classCount from enrolled classes
        return {
          enrolled_classes: classCount,
          completed_assignments: 0,
          pending_assignments: 0,
          average_score: 0,
          study_streak: 0,
          weekly_goal_percentage: 0,
        };
      }
    },
    enabled: !!profile?.id && (!isTeacher || classes !== undefined),
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 2 * 60 * 1000,
  });
}
