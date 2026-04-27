'use client';

// Re-export class-related hooks from use-data.ts for cleaner imports
export {
  useClass,
  useClasses,
  useCreateClass,
  useJoinClass,
  useClassStudents,
  useClassAnnouncements,
  useClassResources,
  useCreateAnnouncement,
  useCreateResource,
} from './use-data';

// Additional class-specific hooks
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { ClassAnnouncement } from '@/lib/types/database';

export function useUpdateAnnouncement() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ announcementId, content }: { announcementId: string; content: string }) => {
      const { data, error } = await supabase
        .from('class_announcements')
        .update({ content, updated_at: new Date().toISOString() })
        .eq('id', announcementId)
        .select()
        .single();

      if (error) throw error;
      return data as ClassAnnouncement;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['class-announcements', data.class_id] });
    },
  });
}

export function useDeleteAnnouncement() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (announcementId: string) => {
      // Get class_id before deleting for cache invalidation
      const { data: announcement } = await supabase
        .from('class_announcements')
        .select('class_id')
        .eq('id', announcementId)
        .single();

      const { error } = await supabase
        .from('class_announcements')
        .delete()
        .eq('id', announcementId);

      if (error) throw error;
      return { classId: announcement?.class_id };
    },
    onSuccess: (data) => {
      if (data.classId) {
        queryClient.invalidateQueries({ queryKey: ['class-announcements', data.classId] });
      }
    },
  });
}
