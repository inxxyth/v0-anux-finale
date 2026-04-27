'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useProfile, useClasses } from '@/lib/hooks/use-data';
import { useSyncDashboardStats, useClassStudentCount } from '@/lib/hooks/use-dashboard-data';

export function DBSyncDebug() {
  const { data: profile } = useProfile();
  const { data: classes } = useClasses();
  const { data: syncStats } = useSyncDashboardStats();
  const [rawResults, setRawResults] = useState<any[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const supabase = createClient();

  const isTeacher = profile?.user_role === 'teacher';

  useEffect(() => {
    async function checkRawData() {
      // Get current user ID
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id || 'not found');
      
      const results: any[] = [];
      
      // Check each class
      for (const cls of classes || []) {
        // Direct query bypassing hooks
        const { data, error, count } = await supabase
          .from('student_classes')
          .select('*', { count: 'exact' })
          .eq('class_id', cls.id)
          .eq('is_active', true);
        
        results.push({
          className: cls.name,
          classId: cls.id,
          classOwnerId: cls.user_id,
          currentUserId: user?.id,
          isOwner: cls.user_id === user?.id,
          current_students_field: cls.current_students,
          raw_query_count: count,
          raw_data_length: data?.length,
          error: error?.message,
        });
      }
      
      setRawResults(results);
    }
    
    if (classes?.length) {
      checkRawData();
    }
  }, [classes, supabase]);

  if (!profile) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-4 rounded-lg text-xs font-mono max-w-md z-50 opacity-90">
      <h3 className="font-bold mb-2">🔍 DB Sync Debug</h3>
      <div className="space-y-1">
        <p>User: {profile.full_name} ({profile.user_role})</p>
        <p>Classes: {classes?.length || 0}</p>
        <p>SyncStats total_students: {syncStats?.total_students}</p>
      </div>
      
      <div className="mt-3 border-t border-gray-600 pt-2">
        <p className="font-bold">Raw Query Results:</p>
        {rawResults.map((r, i) => (
          <div key={i} className="mt-1 text-[10px]">
            <p className="text-yellow-400">{r.className}:</p>
            <p>  owner: {r.classOwnerId?.slice(0, 8)}...</p>
            <p>  you: {currentUserId.slice(0, 8)}...</p>
            <p className={r.isOwner ? "text-green-400" : "text-red-400"}>  isOwner: {r.isOwner ? 'YES' : 'NO'}</p>
            <p>  field: {r.current_students_field}</p>
            <p className={r.raw_query_count === 0 ? "text-red-400" : "text-green-400"}>  count: {r.raw_query_count}</p>
            <p>  data: {r.raw_data_length}</p>
            {r.error && <p className="text-red-400">  ERROR: {r.error}</p>}
          </div>
        ))}
      </div>
      
      <button 
        onClick={() => window.location.reload()}
        className="mt-3 bg-blue-600 px-2 py-1 rounded text-xs"
      >
        Refresh Page
      </button>
    </div>
  );
}
