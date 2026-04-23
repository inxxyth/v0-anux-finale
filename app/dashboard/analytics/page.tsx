'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Users, TrendingUp, BookOpen, Calendar, Award, Clock, Target } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from "@/lib/utils";
import { useUserProfile } from '@/components/auth/role-middleware';
import { useUserClasses, useUserAnalytics, useUserGrades, useUserAssignments } from '@/lib/hooks/use-user-data';
import { materialCard, materialIcon, materialTypography, dashboardComponents } from '@/lib/material-design';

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
  const { data: classes, isLoading: classesLoading } = useUserClasses();
  const { data: analytics, isLoading: analyticsLoading } = useUserAnalytics();
  const { data: grades, isLoading: gradesLoading } = useUserGrades();
  const { data: assignments, isLoading: assignmentsLoading } = useUserAssignments();

  useEffect(() => {
    if (!profileLoading && profile?.user_role !== 'teacher') {
      // Redirect non-teachers away from analytics
      window.location.href = '/dashboard';
    }
  }, [profile, profileLoading]);

  const isLoading = profileLoading || classesLoading || analyticsLoading || gradesLoading || assignmentsLoading;

  // Process real analytics data for teachers
  const processTeacherAnalytics = (): AnalyticsData => {
    if (!classes || !profile) {
      return {
        totalClasses: 0,
        totalStudents: 0,
        averageProgress: 0,
        completionRate: 0,
        recentActivity: [],
        classPerformance: []
      };
    }

    // Calculate total students across all classes
    const totalStudents = classes.reduce((sum, cls) => sum + cls.current_students, 0);

    // Calculate class performance data
    const classPerformance = classes.map(cls => {
      const classAssignments = assignments?.filter(a => a.class_id === cls.id) || [];
      const classGrades = grades?.filter(g => 
        classAssignments.some(a => a.id === g.assignment_id)
      ) || [];
      
      // Calculate average progress based on grades
      const avgProgress = classGrades.length > 0 ? 
        classGrades.reduce((sum, g) => sum + g.percentage, 0) / classGrades.length : 0;
      
      // Calculate completion rate based on graded assignments
      const completionRate = classAssignments.length > 0 ? 
        (classGrades.filter(g => g.status === 'graded').length / classAssignments.length) * 100 : 0;

      return {
        className: cls.name,
        students: cls.current_students,
        avgProgress: Math.round(avgProgress),
        completionRate: Math.round(completionRate)
      };
    });

    // Calculate overall averages
    const averageProgress = classPerformance.length > 0 ?
      classPerformance.reduce((sum, cp) => sum + cp.avgProgress, 0) / classPerformance.length : 0;
    
    const completionRate = classPerformance.length > 0 ?
      classPerformance.reduce((sum, cp) => sum + cp.completionRate, 0) / classPerformance.length : 0;

    // Generate recent activity based on real data
    const recentActivity = [
      ...(assignments?.slice(-2).map(a => ({
        type: 'assignment_created' as const,
        message: `New assignment "${a.title}" created`,
        timestamp: getTimeAgo(new Date(a.created_at))
      })) || []),
      ...(grades?.slice(-2).map(g => ({
        type: 'assignment_completed' as const,
        message: `Student completed ${g.assignments?.title || 'assignment'}`,
        timestamp: getTimeAgo(new Date(g.created_at))
      })) || []),
      ...(classes?.slice(-1).map(c => ({
        type: 'class_created' as const,
        message: `Class "${c.name}" created`,
        timestamp: getTimeAgo(new Date(c.created_at))
      })) || [])
    ].slice(0, 5);

    return {
      totalClasses: classes.length,
      totalStudents,
      averageProgress: Math.round(averageProgress),
      completionRate: Math.round(completionRate),
      recentActivity,
      classPerformance
    };
  };

  const analyticsData = processTeacherAnalytics();

  function getTimeAgo(date: Date): string {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  }

  if (profileLoading || isLoading) {
    return (
      <div className="min-h-screen bg-surface-1 flex items-center justify-center">
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <span className="font-medium text-lg">Loading analytics...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!profile || profile.user_role !== 'teacher') {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-surface-1 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={cn(materialCard.elevated, "p-6")}
        >
          <div className="flex items-center gap-3">
            <div className={cn(materialIcon.large, "bg-primary text-white")}>
              <BarChart3 className="w-7 h-7" />
            </div>
            <div>
              <h1 className={cn(materialTypography.headlineLarge)}>
                Analytics Dashboard
              </h1>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                Track your teaching performance and student engagement
              </p>
            </div>
          </div>
        </motion.div>

        {/* Key Metrics - Material Design */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: BookOpen, value: analyticsData.totalClasses, label: "Total Classes", sublabel: "Active classes", color: "bg-primary" },
            { icon: Users, value: analyticsData.totalStudents, label: "Total Students", sublabel: "Across all classes", color: "bg-success" },
            { icon: TrendingUp, value: `${analyticsData.averageProgress}%`, label: "Average Progress", sublabel: "Student completion", color: "bg-purple-500" },
            { icon: Target, value: `${analyticsData.completionRate}%`, label: "Completion Rate", sublabel: "Assignment completion", color: "bg-amber-500" }
          ].map((metric, index) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={cn(dashboardComponents.statCard, "group")}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={cn(materialIcon.medium, metric.color, "text-white")}>
                  <metric.icon className="w-6 h-6" />
                </div>
                <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>{metric.label}</div>
              </div>
              <div className={cn(materialTypography.displayMedium, "text-primary mb-1")}>{metric.value}</div>
              <div className={cn(materialTypography.bodySmall, "text-muted-foreground")}>{metric.sublabel}</div>
            </motion.div>
          ))}
        </div>

        {/* Recent Activity - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className={cn(materialCard.elevated, "p-6")}
        >
          <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Recent Activity</h2>
          <div className="space-y-4">
            {analyticsData.recentActivity.map((activity, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
                className={cn(dashboardComponents.activityItem, "flex items-center gap-4 p-4")}
              >
                <div className={cn(
                  materialIcon.medium,
                  activity.type === 'student_joined' ? 'bg-blue-100 text-primary' :
                  activity.type === 'assignment_completed' ? 'bg-green-100 text-success' :
                  'bg-purple-100 text-purple-600'
                )}>
                  {activity.type === 'student_joined' && <Users className="w-6 h-6" />}
                  {activity.type === 'assignment_completed' && <Award className="w-6 h-6" />}
                  {activity.type === 'class_created' && <BookOpen className="w-6 h-6" />}
                </div>
                <div className="flex-1">
                  <p className={cn(materialTypography.bodyMedium, "font-medium")}>{activity.message}</p>
                  <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>{activity.timestamp}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Class Performance - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className={cn(materialCard.elevated, "p-6")}
        >
          <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Class Performance</h2>
          <div className="space-y-4">
            {analyticsData.classPerformance.map((classPerf, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
                className={cn(dashboardComponents.actionCard, "p-4")}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className={cn(materialTypography.titleLarge, "font-medium")}>{classPerf.className}</h3>
                  <span className={cn(materialTypography.bodySmall, "text-muted-foreground font-medium")}>
                    {classPerf.students} students
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Average Progress</span>
                      <span className={cn(materialTypography.labelMedium, "text-primary")}>{classPerf.avgProgress}%</span>
                    </div>
                    <div className="w-full bg-surface-3 rounded-lg h-3">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${classPerf.avgProgress}%` }}
                        transition={{ duration: 1, delay: 0.8 + index * 0.1 }}
                        className="h-full bg-primary rounded-lg"
                      ></motion.div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Completion Rate</span>
                      <span className={cn(materialTypography.labelMedium, "text-success")}>{classPerf.completionRate}%</span>
                    </div>
                    <div className="w-full bg-surface-3 rounded-lg h-3">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${classPerf.completionRate}%` }}
                        transition={{ duration: 1, delay: 0.8 + index * 0.1 }}
                        className="h-full bg-success rounded-lg"
                      ></motion.div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
