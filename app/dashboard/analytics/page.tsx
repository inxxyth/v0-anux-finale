'use client';

import React, { useState, useEffect } from 'react';
import { BarChart3, Users, TrendingUp, BookOpen, Calendar, Award, Clock, Target } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from "@/lib/utils";
import { useUserProfile } from '@/components/auth/role-middleware';

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoSm = "border-2 border-foreground shadow-[3px_3px_0_0_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"
const neoBtn = "border-[3px] border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"

interface AnalyticsData {
  totalClasses: number;
  totalStudents: number;
  averageProgress: number;
  completionRate: number;
  recentActivity: Array<{
    type: 'student_joined' | 'assignment_completed' | 'class_created';
    message: string;
    timestamp: string;
  }>;
  classPerformance: Array<{
    className: string;
    students: number;
    avgProgress: number;
    completionRate: number;
  }>;
}

export default function AnalyticsPage() {
  const { profile, isLoading: profileLoading } = useUserProfile();
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalClasses: 0,
    totalStudents: 0,
    averageProgress: 0,
    completionRate: 0,
    recentActivity: [],
    classPerformance: []
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!profileLoading && profile?.user_role === 'teacher') {
      fetchAnalytics();
    } else if (!profileLoading && profile?.user_role !== 'teacher') {
      // Redirect non-teachers away from analytics
      window.location.href = '/dashboard';
    }
  }, [profile, profileLoading]);

  const fetchAnalytics = async () => {
    if (!profile) return;

    setIsLoading(true);
    try {
      const supabase = createClient();

      // Fetch teacher's classes and their analytics
      const { data: classes } = await supabase
        .from('classes')
        .select('*')
        .eq('teacher_id', profile.id)
        .eq('is_active', true);

      if (classes) {
        // Calculate basic metrics
        const totalClasses = classes.length;
        const totalStudents = classes.reduce((sum, cls) => sum + (cls.current_students || 0), 0);
        
        // Mock analytics data for now
        setAnalytics({
          totalClasses,
          totalStudents,
          averageProgress: 72,
          completionRate: 85,
          recentActivity: [
            {
              type: 'student_joined',
              message: 'John Doe joined Advanced Mathematics',
              timestamp: '2 hours ago'
            },
            {
              type: 'assignment_completed',
              message: '5 students completed Chapter 3 Quiz',
              timestamp: '4 hours ago'
            },
            {
              type: 'class_created',
              message: 'Physics Fundamentals was created',
              timestamp: '1 day ago'
            }
          ],
          classPerformance: classes.map(cls => ({
            className: cls.name,
            students: cls.current_students || 0,
            avgProgress: Math.floor(Math.random() * 30) + 60,
            completionRate: Math.floor(Math.random() * 20) + 75
          }))
        });
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (profileLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className={cn(neoCard, "p-8")}>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 border-4 border-foreground border-t-transparent animate-spin"></div>
            <span className="font-bold text-lg">Loading analytics...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!profile || profile.user_role !== 'teacher') {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className={cn(neoCard, "p-6")}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 border-4 border-foreground bg-primary rounded flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black">Analytics Dashboard</h1>
              <p className="text-muted-foreground">Track your teaching performance and student engagement</p>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className={cn(neoCard, "p-6")}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 border-4 border-foreground bg-blue-500 rounded flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div className="text-sm font-medium text-muted-foreground">Total Classes</div>
            </div>
            <div className="text-3xl font-black">{analytics.totalClasses}</div>
            <div className="text-sm text-muted-foreground">Active classes</div>
          </div>

          <div className={cn(neoCard, "p-6")}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 border-4 border-foreground bg-green-500 rounded flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div className="text-sm font-medium text-muted-foreground">Total Students</div>
            </div>
            <div className="text-3xl font-black">{analytics.totalStudents}</div>
            <div className="text-sm text-muted-foreground">Across all classes</div>
          </div>

          <div className={cn(neoCard, "p-6")}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 border-4 border-foreground bg-purple-500 rounded flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div className="text-sm font-medium text-muted-foreground">Average Progress</div>
            </div>
            <div className="text-3xl font-black">{analytics.averageProgress}%</div>
            <div className="text-sm text-muted-foreground">Student completion</div>
          </div>

          <div className={cn(neoCard, "p-6")}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 border-4 border-foreground bg-orange-500 rounded flex items-center justify-center">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div className="text-sm font-medium text-muted-foreground">Completion Rate</div>
            </div>
            <div className="text-3xl font-black">{analytics.completionRate}%</div>
            <div className="text-sm text-muted-foreground">Assignment completion</div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className={cn(neoCard, "p-6")}>
          <h2 className="text-2xl font-black mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {analytics.recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center gap-4 p-4 border-2 border-foreground bg-secondary/30">
                <div className="w-10 h-10 border-4 border-foreground bg-background rounded flex items-center justify-center">
                  {activity.type === 'student_joined' && <Users className="w-5 h-5" />}
                  {activity.type === 'assignment_completed' && <Award className="w-5 h-5" />}
                  {activity.type === 'class_created' && <BookOpen className="w-5 h-5" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{activity.message}</p>
                  <p className="text-sm text-muted-foreground">{activity.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Class Performance */}
        <div className={cn(neoCard, "p-6")}>
          <h2 className="text-2xl font-black mb-6">Class Performance</h2>
          <div className="space-y-4">
            {analytics.classPerformance.map((classPerf, index) => (
              <div key={index} className="border-2 border-foreground bg-secondary/30 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-black">{classPerf.className}</h3>
                  <span className="text-sm font-medium text-muted-foreground">
                    {classPerf.students} students
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium">Average Progress</span>
                      <span className="font-bold">{classPerf.avgProgress}%</span>
                    </div>
                    <div className="w-full bg-background border-2 border-foreground h-4">
                      <div 
                        className="bg-primary h-full border-r-2 border-foreground"
                        style={{ width: `${classPerf.avgProgress}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium">Completion Rate</span>
                      <span className="font-bold">{classPerf.completionRate}%</span>
                    </div>
                    <div className="w-full bg-background border-2 border-foreground h-4">
                      <div 
                        className="bg-green-500 h-full border-r-2 border-foreground"
                        style={{ width: `${classPerf.completionRate}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
