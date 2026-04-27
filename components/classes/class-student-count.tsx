'use client';

import { useClassStudentCount } from '@/lib/hooks/use-dashboard-data';
import { Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { materialTypography } from '@/lib/material-design';

interface ClassStudentCountProps {
  classId: string;
  maxStudents?: number | null;
  fallbackCount?: number; // The current_students from classes table as fallback
}

export function ClassStudentCount({ classId, maxStudents, fallbackCount }: ClassStudentCountProps) {
  const { data: actualCount, isLoading } = useClassStudentCount(classId);
  
  // Use actual count if available, otherwise fallback to the stored count
  const displayCount = actualCount !== undefined ? actualCount : (fallbackCount || 0);
  
  if (isLoading) {
    return (
      <span className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>
        <Users className="w-3 h-3 inline mr-1" />
        ...
      </span>
    );
  }
  
  return (
    <span className={cn(materialTypography.bodyMedium)}>
      <Users className="w-3 h-3 inline mr-1" />
      {displayCount}{maxStudents ? `/${maxStudents}` : ''}
    </span>
  );
}
