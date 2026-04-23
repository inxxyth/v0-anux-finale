'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Calendar, 
  BookOpen, 
  Brain, 
  Clock, 
  Award, 
  Target,
  Zap,
  ArrowRight,
  Play,
  CheckCircle,
  AlertCircle,
  BarChart3,
  Users,
  FileText,
  Sparkles
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useUserProfile } from '@/components/auth/role-middleware';
import { 
  useUserAnalytics, 
  useUserClasses, 
  useRecentActivities,
  useUserAssignments,
  useStudySessions
} from '@/lib/hooks/use-user-data';
import { ClassRecommendations } from '@/components/ai/class-recommendations';
import { ProgressTracker } from '@/components/ai/progress-tracker';
import { EmptyState, LoadingState } from '@/components/ui/empty-states';
import { dashboardComponents, materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';

const Dashboard = () => {
  const [timeOfDay, setTimeOfDay] = useState('');
  const { profile } = useUserProfile();
  const { data: analytics, isLoading: analyticsLoading } = useUserAnalytics();
  const { data: classes, isLoading: classesLoading } = useUserClasses();
  const { data: activities, isLoading: activitiesLoading } = useRecentActivities();
  const { data: assignments, isLoading: assignmentsLoading } = useUserAssignments();
  const { data: studySessions, isLoading: studySessionsLoading } = useStudySessions();

  useEffect(() => {
    // Set time-based greeting
    const hour = new Date().getHours();
    if (hour < 12) setTimeOfDay('Good morning');
    else if (hour < 18) setTimeOfDay('Good afternoon');
    else setTimeOfDay('Good evening');
  }, []);

  const loading = analyticsLoading || classesLoading || activitiesLoading || assignmentsLoading || studySessionsLoading;

  // Calculate real stats from data
  const stats = {
    classes: analytics?.active_classes || 0,
    tasks: analytics?.upcoming_assignments || 0,
    hours: Math.round((analytics?.total_study_hours || 0) * 10) / 10,
    conversations: analytics?.total_ai_conversations || 0
  };

  const quickActions = [
    {
      title: "Start AI Tutor",
      description: "Get personalized help",
      icon: Brain,
      color: "bg-purple-500",
      href: "/dashboard/tutor"
    },
    {
      title: "Study Planner",
      description: "Organize your schedule",
      icon: Calendar,
      color: "bg-blue-500",
      href: "/dashboard/planner"
    },
    {
      title: "View Classes",
      description: "Access course materials",
      icon: BookOpen,
      color: "bg-green-500",
      href: "/dashboard/classes"
    },
    {
      title: "Take Notes",
      description: "Capture your thoughts",
      icon: FileText,
      color: "bg-yellow-500",
      href: "/dashboard/notes"
    }
  ];

  // Process real activities for display
  const recentActivities = activities?.slice(0, 4).map(activity => {
    let icon = CheckCircle;
    let type = 'info';
    
    switch (activity.action_type) {
      case 'assignment_completed':
        icon = CheckCircle;
        type = 'success';
        break;
      case 'assignment_submitted':
        icon = FileText;
        type = 'success';
        break;
      case 'deadline_approaching':
        icon = AlertCircle;
        type = 'warning';
        break;
      case 'ai_chat_completed':
        icon = Brain;
        type = 'success';
        break;
      case 'study_session_completed':
        icon = Clock;
        type = 'success';
        break;
      default:
        icon = BookOpen;
        type = 'info';
    }
    
    const timeAgo = getTimeAgo(new Date(activity.created_at));
    
    return {
      id: activity.id,
      title: activity.title,
      type,
      time: timeAgo,
      icon
    };
  }) || [];

  // Get upcoming deadlines from real assignments
  const upcomingDeadlines = assignments
    ?.filter(assignment => new Date(assignment.due_date) > new Date())
    .slice(0, 3)
    .map(assignment => {
      const dueDate = new Date(assignment.due_date);
      const now = new Date();
      const diffTime = dueDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      let priority = 'low';
      let due = 'Next week';
      
      if (diffDays <= 1) {
        priority = 'high';
        due = diffDays === 0 ? 'Today' : 'Tomorrow';
      } else if (diffDays <= 3) {
        priority = 'medium';
        due = `In ${diffDays} days`;
      } else if (diffDays <= 7) {
        priority = 'low';
        due = 'Next week';
      }
      
      return {
        title: assignment.title,
        due,
        priority,
        class: assignment.class_id ? `Class ${assignment.class_id}` : 'General'
      };
    }) || [];

  // Helper function to format time ago
  function getTimeAgo(date: Date): string {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-1 flex items-center justify-center">
        <LoadingState message="Loading your dashboard..." />
      </div>
    );
  }

  // Handle case where user has no data at all
  if (!isLoading && profile && 
      (!classes || classes.length === 0) && 
      (!assignments || assignments.length === 0) && 
      (!activities || activities.length === 0)) {
    return (
      <div className="min-h-screen bg-surface-1 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={cn(materialCard.elevated, "p-6")}
          >
            <div className="flex items-center gap-3">
              <div className={cn(materialIcon.large, "bg-primary text-white")}>
                <TrendingUp className="w-7 h-7" />
              </div>
              <div>
                <h1 className={cn(materialTypography.headlineLarge)}>
                  {timeOfDay}, {profile.full_name || 'Student'}!
                </h1>
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                  Ready to start your learning journey?
                </p>
              </div>
            </div>
          </motion.div>

          {/* Empty State */}
          <EmptyState
            type="classes"
            role={profile.user_role as 'student' | 'teacher'}
            title="Welcome to Your Dashboard!"
            description={
              profile.user_role === 'teacher' 
                ? "Let's create your first class and start teaching."
                : "Let's join a class and begin your learning adventure."
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-1 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Enhanced Header with Personalization - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={cn(materialCard.elevated, "relative overflow-hidden")}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full -ml-12 -mb-12" />
          
          <div className="relative z-10 p-8">
            <div className="flex items-start justify-between">
              <div>
                <h1 className={cn(materialTypography.headlineLarge, "mb-2")}>
                  {timeOfDay}, {profile?.full_name || 'Student'}! 
                  <Sparkles className="inline-block w-8 h-8 text-primary ml-2" />
                </h1>
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                  Ready to crush your learning goals today? 
                </p>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-success rounded-full" />
                    <span className="font-medium text-sm">
                      {analytics?.longest_streak || 0} day streak! Keep it up!
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    <span className="font-medium text-sm">
                      {Math.round((analytics?.study_minutes_this_week || 0) / (7 * 60) * 100)}% weekly goal completed
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="hidden lg:block">
                <div className={cn(materialCard.outlined, "p-4 bg-primary-50")}>
                  <div className="text-center">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className={cn(materialTypography.displayMedium, "text-primary")}>+23%</div>
                    <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Productivity this week</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Enhanced Stats Cards with Animations - Material Design */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { 
              icon: BookOpen, 
              value: stats.classes, 
              label: "Active Classes", 
              badge: (analytics?.total_classes || 0) > stats.classes ? "+2 new" : "Active", 
              color: "bg-primary", 
              progress: Math.min((stats.classes / Math.max(analytics?.total_classes || 1, 1)) * 100, 100)
            },
            { 
              icon: AlertCircle, 
              value: stats.tasks, 
              label: "Tasks Due", 
              badge: (analytics?.overdue_assignments || 0) > 0 ? "Urgent" : "On Track", 
              color: (analytics?.overdue_assignments || 0) > 0 ? "bg-error" : "bg-warning", 
              subtext: `${analytics?.overdue_assignments || 0} overdue, ${stats.tasks} this week` 
            },
            { 
              icon: Clock, 
              value: `${stats.hours}h`, 
              label: "Study Time Today", 
              badge: (analytics?.study_minutes_this_week || 0) > 0 ? "+4h" : "Start", 
              color: "bg-success", 
              dots: Math.min(Math.floor((analytics?.study_minutes_this_week || 0) / 60), 5)
            },
            { 
              icon: Brain, 
              value: stats.conversations, 
              label: "AI Chats", 
              badge: (analytics?.total_ai_messages || 0) > 0 ? "Active" : "New", 
              color: "bg-purple-500", 
              subtext: `${analytics?.total_ai_messages || 0} total messages` 
            }
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={cn(dashboardComponents.statCard, "group hover:shadow-lg transition-shadow duration-200")}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={cn(materialIcon.medium, stat.color, "text-white")}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className={cn("text-xs font-medium px-2 py-1 rounded-full", stat.color === "bg-primary" ? "bg-primary-100 text-primary-700" : stat.color === "bg-error" ? "bg-red-100 text-red-700" : stat.color === "bg-success" ? "bg-green-100 text-green-700" : "bg-purple-100 text-purple-700")}>
                  {stat.badge}
                </div>
              </div>
              <div className={cn(materialTypography.displayMedium, "text-primary mb-1")}>{stat.value}</div>
              <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>{stat.label}</div>
              {stat.progress !== undefined && (
                <div className="mt-3 h-2 bg-surface-3 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${stat.progress}%` }}
                    transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                    className="h-full bg-primary rounded-full"
                  />
                </div>
              )}
              {stat.subtext && (
                <div className="mt-3 text-xs font-medium text-muted-foreground">{stat.subtext}</div>
              )}
              {stat.dots !== undefined && (
                <div className="mt-3 flex items-center gap-1">
                  {[...Array(stat.dots)].map((_, i) => (
                    <div key={i} className="h-2 w-2 bg-success rounded-full" />
                  ))}
                  <div className="h-2 w-2 bg-surface-3 rounded-full" />
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Quick Actions Grid - Material Design */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h2 className={cn(materialTypography.headlineMedium, "mb-6 flex items-center gap-2")}>
              <Zap className="w-6 h-6 text-primary" />
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <motion.a
                    key={index}
                    href={action.href}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.4 + index * 0.1 }}
                    className={cn(
                      dashboardComponents.actionCard,
                      "group cursor-pointer"
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform", action.color)}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className={cn(materialTypography.titleLarge, "mb-1 group-hover:text-primary transition-colors")}>
                          {action.title}
                        </h3>
                        <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                          {action.description}
                        </p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary transition-all" />
                    </div>
                  </motion.a>
                );
              })}
            </div>
          </motion.div>

          {/* Recent Activity - Material Design */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h2 className={cn(materialTypography.headlineMedium, "mb-6 flex items-center gap-2")}>
              <Clock className="w-6 h-6 text-primary" />
              Recent Activity
            </h2>
            <div className={cn(materialCard.elevated, "p-6")}>
              <div className="space-y-4">
                {recentActivities.map((activity, index) => {
                  const Icon = activity.icon;
                  return (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 0.4 + index * 0.1 }}
                      className={cn(
                        dashboardComponents.activityItem,
                        "flex items-center gap-4"
                      )}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center",
                        activity.type === 'success' ? 'bg-green-100 text-success' :
                        activity.type === 'warning' ? 'bg-amber-100 text-warning' :
                        'bg-blue-100 text-primary'
                      )}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className={cn(materialTypography.bodyMedium, "font-medium")}>{activity.title}</p>
                        <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>{activity.time}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Upcoming Deadlines - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <h2 className={cn(materialTypography.headlineMedium, "mb-6 flex items-center gap-2")}>
            <Calendar className="w-6 h-6 text-primary" />
            Upcoming Deadlines
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {upcomingDeadlines.map((deadline, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                className={cn(dashboardComponents.statCard, "group")}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className={cn(materialTypography.titleLarge, "font-medium")}>{deadline.title}</h3>
                    <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>{deadline.class}</p>
                  </div>
                  <div className={cn(
                    "text-xs font-medium px-2 py-1 rounded-full",
                    deadline.priority === 'high' ? 'bg-red-100 text-error' :
                    deadline.priority === 'medium' ? 'bg-amber-100 text-warning' :
                    'bg-green-100 text-success'
                  )}>
                    {deadline.priority.toUpperCase()}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <AlertCircle className="w-4 h-4" />
                  {deadline.due}
                </div>
                <button className={cn(materialButton.contained, "w-full mt-4 text-sm flex items-center justify-center gap-2")}>
                  Start Now
                  <Play className="w-3 h-3" />
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Progress Overview - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className={cn(materialCard.elevated, "p-8 bg-primary-50")}
        >
          <h2 className={cn(materialTypography.headlineMedium, "mb-6 flex items-center gap-2")}>
            <BarChart3 className="w-6 h-6 text-primary" />
            Your Progress This Week
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className={cn(materialTypography.displayLarge, "text-primary mb-2")}>
                {Math.round((analytics?.study_minutes_this_week || 0) / (7 * 60) * 100)}%
              </div>
              <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Study Goal</div>
              <div className="mt-2 h-3 bg-surface-3 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((analytics?.study_minutes_this_week || 0) / (7 * 60) * 100, 100)}%` }}
                  transition={{ duration: 1, delay: 0.8 }}
                  className="h-full bg-primary rounded-full"
                />
              </div>
            </div>
            <div className="text-center">
              <div className={cn(materialTypography.displayLarge, "text-primary mb-2")}>
                {analytics?.total_graded_assignments || 0}
              </div>
              <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Tasks Completed</div>
              <div className="mt-2 flex items-center justify-center gap-1">
                {[...Array(Math.min(analytics?.total_graded_assignments || 0, 12))].map((_, i) => (
                  <CheckCircle key={i} className="w-4 h-4 text-success" />
                ))}
                {(analytics?.total_graded_assignments || 0) > 12 && (
                  <span className="text-xs text-muted-foreground">+{(analytics?.total_graded_assignments || 0) - 12}</span>
                )}
              </div>
            </div>
            <div className="text-center">
              <div className={cn(materialTypography.displayLarge, "text-primary mb-2")}>
                {Math.round(analytics?.average_percentage || 0)}%
              </div>
              <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Avg. Performance</div>
              <div className="mt-2 flex items-center justify-center gap-1">
                {[...Array(5)].map((_, i) => {
                  const rating = Math.round((analytics?.average_percentage || 0) / 20);
                  return (
                    <Award 
                      key={i} 
                      className={cn("w-4 h-4", i < rating ? "text-warning" : "text-surface-3")} 
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>

        {/* AI Features for Students */}
        <div className="space-y-6">
          <ClassRecommendations />
          <ProgressTracker />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;