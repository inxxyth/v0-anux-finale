'use client';

import React from 'react';
import { useUserProfile } from '@/components/auth/role-middleware';
import { AssignmentCreator } from '@/components/ai/assignment-creator';
import { StudentInsights } from '@/components/ai/student-insights';
import { TeachingAssistant } from '@/components/ai/teaching-assistant';

export default function AIToolsPage() {
  const { profile } = useUserProfile();

  // Only teachers can access AI tools
  if (profile?.user_role !== 'teacher') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-black mb-4">Access Restricted</h1>
          <p className="text-muted-foreground">AI tools are available for teachers only.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <AssignmentCreator />
        <StudentInsights />
        <TeachingAssistant />
      </div>
    </div>
  );
}
