'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

// Real-time subscriptions for critical data
export function useRealtimeClasses() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  useEffect(() => {
    // Subscribe to classes table changes
    const subscription = supabase
      .channel('classes-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'classes' },
        () => {
          // Invalidate classes queries when any class changes
          queryClient.invalidateQueries({ queryKey: ['classes'] });
          queryClient.invalidateQueries({ queryKey: ['class'] });
          queryClient.invalidateQueries({ queryKey: ['sync-dashboard-stats'] });
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase, queryClient]);
}

export function useRealtimeStudentClasses() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  useEffect(() => {
    // Subscribe to student_classes table changes
    const subscription = supabase
      .channel('student-classes-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'student_classes' },
        () => {
          // Invalidate all related queries when students join/leave
          queryClient.invalidateQueries({ queryKey: ['classes'] });
          queryClient.invalidateQueries({ queryKey: ['class-students'] });
          queryClient.invalidateQueries({ queryKey: ['class-student-count'] });
          queryClient.invalidateQueries({ queryKey: ['sync-dashboard-stats'] });
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase, queryClient]);
}

// Combined hook for dashboard real-time updates
// Re-enabled for student_classes to ensure accurate counts
export function useRealtimeDashboard() {
  // Only subscribe to student_classes for accurate student counts
  useRealtimeStudentClasses();
}
