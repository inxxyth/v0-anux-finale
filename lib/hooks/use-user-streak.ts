'use client';

import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { UserStreak } from '@/lib/types/database';

export function useUserStreak() {
  const supabase = createClient();

  return useQuery({
    queryKey: ['user-streak'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('user_streaks')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        // PGRST116 = no rows returned, which is OK - user might not have streak data yet
        throw error;
      }

      return data as UserStreak | null;
    },
  });
}
