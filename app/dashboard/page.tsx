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
  FileText,
  Sparkles,
  Star
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { ClassRecommendations } from '@/components/ai/class-recommendations';
import { ProgressTracker } from '@/components/ai/progress-tracker';
import { dashboardComponents, materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';
import { 
  useProfile, 
  useStudentDashboardStats, 
  useTeacherDashboardStats,
  useActivityLog,
  useUpcomingAssignments,
  useUserStreak,
  useClasses
} from '@/lib/hooks/use-data';
import { useSyncDashboardStats } from '@/lib/hooks/use-dashboard-data';
import { useRealtimeDashboard } from '@/lib/hooks/use-realtime';
import { DBSyncDebug } from '@/components/debug/db-sync-debug';
import { format, formatDistanceToNow, isPast, isTomorrow, isWithinInterval, addDays } from 'date-fns';

const Dashboard = () => {
  const [timeOfDay, setTimeOfDay] = useState('');
  
  // Enable real-time data synchronization
  useRealtimeDashboard();
  
  // Fetch real data using hooks
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: classes, isLoading: classesLoading } = useClasses();
  const { data: syncStats } = useSyncDashboardStats();
  const { data: studentStats, isLoading: studentStatsLoading } = useStudentDashboardStats();
  const { data: teacherStats, isLoading: teacherStatsLoading } = useTeacherDashboardStats();
  const { data: activities, isLoading: activitiesLoading } = useActivityLog(5);
  const { data: upcomingAssignments, isLoading: assignmentsLoading } = useUpcomingAssignments(5);
  const { data: userStreak } = useUserStreak();

  const isTeacher = profile?.user_role === 'teacher';
  
  // Use actual class count from useClasses for accuracy
  const classCount = classes?.length || 0;
  
  // Merge RPC stats with real class count and student count
  const stats = isTeacher 
    ? { ...teacherStats, active_classes: classCount, total_students: syncStats?.total_students || 0 }
    : { ...studentStats, enrolled_classes: classCount };
  
  const statsLoading = isTeacher ? teacherStatsLoading : studentStatsLoading;
  const loading = profileLoading || statsLoading || classesLoading;

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setTimeOfDay('Good morning');
    else if (hour < 18) setTimeOfDay('Good afternoon');
    else setTimeOfDay('Good evening');
  }, []);

  const quickActions = isTeacher ? [
    {
      title: "Create Assignment",
      description: "Set new tasks for students",
      icon: FileText,
      color: "bg-purple-500",
      href: "/dashboard/classes"
    },
    {
      title: "Grade Submissions",
      description: "Review student work",
      icon: CheckCircle,
      color: "bg-blue-500",
      href: "/dashboard/grades"
    },
    {
      title: "View Classes",
      description: "Manage your courses",
      icon: BookOpen,
      color: "bg-green-500",
      href: "/dashboard/classes"
    },
    {
      title: "Analytics",
      description: "Track class performance",
      icon: BarChart3,
      color: "bg-yellow-500",
      href: "/dashboard/analytics"
    }
  ] : [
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

  // Format activity for display
  const formatActivity = (activity: { action_type: string; title: string; created_at: string }) => {
    const typeMap: Record<string, { icon: typeof CheckCircle; type: 'success' | 'warning' | 'info' }> = {
      'assignment_completed': { icon: CheckCircle, type: 'success' },
      'grade_received': { icon: Award, type: 'success' },
      'class_joined': { icon: BookOpen, type: 'info' },
      'study_session': { icon: Clock, type: 'success' },
      'ai_chat': { icon: Brain, type: 'info' },
      'note_created': { icon: FileText, type: 'info' },
    };
    
    return typeMap[activity.action_type] || { icon: AlertCircle, type: 'info' as const };
  };

  // Get priority based on due date
  const getDeadlinePriority = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    
    if (isPast(due)) return 'overdue';
    if (isTomorrow(due)) return 'high';
    if (isWithinInterval(due, { start: now, end: addDays(now, 3) })) return 'medium';
    return 'low';
  };

  // Format due date for display
  const formatDueDate = (dueDate: string) => {
    const due = new Date(dueDate);
    if (isPast(due)) return 'Overdue';
    if (isTomorrow(due)) return 'Tomorrow';
    return formatDistanceToNow(due, { addSuffix: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-1 flex items-center justify-center">
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <span className="font-medium text-lg">Loading your dashboard...</span>
          </div>
        </div>
      </div>
    );
  }

  const userName = profile?.full_name?.split(' ')[0] || 'User';
  const currentStreak = userStreak?.current_streak || 0;
  const weeklyProgress = userStreak?.weekly_goal_percentage || 0;

  // Student stats display
  const studentStatCards = [
    { 
      icon: BookOpen, 
      value: classCount, 
      label: "Active Classes", 
      badge: classCount > 0 ? `${classCount} enrolled` : "Join a class",
      color: "bg-primary", 
      progress: 75 
    },
    { 
      icon: AlertCircle, 
      value: studentStats?.pending_assignments || 0, 
      label: "Tasks Due", 
      badge: studentStats?.pending_assignments ? "Upcoming" : "All done!",
      color: "bg-error", 
      subtext: `${studentStats?.pending_assignments || 0} assignments pending` 
    },
    { 
      icon: Clock, 
      value: studentStats?.study_streak || 0, 
      label: "Study Streak", 
      badge: "Keep it up!",
      color: "bg-success", 
    },
    { 
      icon: Award, 
      value: studentStats?.average_score ? `${studentStats.average_score.toFixed(1)}%` : 'N/A', 
      label: "Average Score", 
      badge: studentStats?.average_score && studentStats.average_score >= 90 ? "Excellent" : "Good",
      color: "bg-purple-500", 
      subtext: "Keep up the great work!" 
    }
  ];

  // Teacher stats display
  const teacherStatCards = [
    { 
      icon: BookOpen, 
      value: classCount, 
      label: "Active Classes", 
      badge: "Teaching",
      color: "bg-primary", 
      progress: 100 
    },
    { 
      icon: AlertCircle, 
      value: teacherStats?.pending_assignments || 0, 
      label: "Pending Assignments", 
      badge: teacherStats?.pending_assignments ? "Action needed" : "All graded!",
      color: "bg-error", 
      subtext: "Submissions to review" 
    },
    { 
      icon: Target, 
      value: syncStats?.total_students || 0, 
      label: "Total Students", 
      badge: "Enrolled",
      color: "bg-success", 
    },
    { 
      icon: TrendingUp, 
      value: teacherStats?.average_score ? `${teacherStats.average_score.toFixed(1)}%` : 'N/A', 
      label: "Average Score", 
      badge: teacherStats?.average_score && teacherStats.average_score >= 80 ? "Great!" : "Good",
      color: "bg-purple-500", 
      subtext: "Class performance" 
    }
  ];

  const statCards = isTeacher ? teacherStatCards : studentStatCards;

  return (
    <div className="min-h-screen bg-surface-1 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Enhanced Header with Personalization */}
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
                  {timeOfDay}, {userName}! 
                  <Sparkles className="inline-block w-8 h-8 text-primary ml-2" />
                </h1>
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                  {isTeacher 
                    ? "Ready to inspire your students today?" 
                    : "Ready to crush your learning goals today?"}
                </p>
                <div className="flex items-center gap-4 mt-4">
                  {!isTeacher && (
                    <>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-success rounded-full" />
                        <span className="font-medium text-sm">
                          {currentStreak > 0 ? `${currentStreak} day streak! Keep it up!` : 'Start your streak today!'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-primary" />
                        <span className="font-medium text-sm">{Math.round(weeklyProgress)}% weekly goal completed</span>
                      </div>
                    </>
                  )}
                  {isTeacher && (
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-primary" />
                      <span className="font-medium text-sm">
                        {syncStats?.total_students || 0} students across {classCount} classes
                      </span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="hidden lg:block">
                <div className={cn(materialCard.outlined, "p-4 bg-primary-50")}>
                  <div className="text-center">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className={cn(materialTypography.displayMedium, "text-primary")}>
                      {isTeacher ? `${syncStats?.total_students || 0}` : `${Math.round(weeklyProgress)}%`}
                    </div>
                    <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>
                      {isTeacher ? 'Active Students' : 'Weekly Progress'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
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
                <div className={cn(
                  "text-xs font-medium px-2 py-1 rounded-full", 
                  stat.color === "bg-primary" ? "bg-primary-100 text-primary-700" : 
                  stat.color === "bg-error" ? "bg-red-100 text-red-700" : 
                  stat.color === "bg-success" ? "bg-green-100 text-green-700" : 
                  "bg-purple-100 text-purple-700"
                )}>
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
            </motion.div>
          ))}
        </div>

        {/* Quick Actions and Recent Activity Grid */}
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

          {/* Recent Activity */}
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
                {activitiesLoading ? (
                  <div className="text-center py-4">
                    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                  </div>
                ) : activities && activities.length > 0 ? (
                  activities.map((activity, index) => {
                    const { icon: Icon, type } = formatActivity(activity);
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
                          type === 'success' ? 'bg-green-100 text-success' :
                          type === 'warning' ? 'bg-amber-100 text-warning' :
                          'bg-blue-100 text-primary'
                        )}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <p className={cn(materialTypography.bodyMedium, "font-medium")}>{activity.title}</p>
                          <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                            {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No recent activity yet</p>
                    <p className="text-sm mt-1">Your activities will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Upcoming Deadlines (for students) */}
        {!isTeacher && (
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
              {assignmentsLoading ? (
                <div className="col-span-3 text-center py-8">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                </div>
              ) : upcomingAssignments && upcomingAssignments.length > 0 ? (
                upcomingAssignments.slice(0, 3).map((assignment, index) => {
                  const priority = getDeadlinePriority(assignment.due_date);
                  return (
                    <motion.div
                      key={assignment.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                      className={cn(dashboardComponents.statCard, "group")}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className={cn(materialTypography.titleLarge, "font-medium")}>{assignment.title}</h3>
                          <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                            {assignment.class?.name || 'Unknown Class'}
                          </p>
                        </div>
                        <div className={cn(
                          "text-xs font-medium px-2 py-1 rounded-full",
                          priority === 'overdue' ? 'bg-red-200 text-red-800' :
                          priority === 'high' ? 'bg-red-100 text-error' :
                          priority === 'medium' ? 'bg-amber-100 text-warning' :
                          'bg-green-100 text-success'
                        )}>
                          {priority.toUpperCase()}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <AlertCircle className="w-4 h-4" />
                        {formatDueDate(assignment.due_date)}
                      </div>
                      <a 
                        href={`/dashboard/classes`}
                        className={cn(materialButton.contained, "w-full mt-4 text-sm flex items-center justify-center gap-2")}
                      >
                        View Assignment
                        <Play className="w-3 h-3" />
                      </a>
                    </motion.div>
                  );
                })
              ) : (
                <div className="col-span-3 text-center py-8">
                  <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">No upcoming deadlines</p>
                  <p className="text-sm text-muted-foreground mt-1">You&apos;re all caught up!</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className={cn(materialCard.elevated, "p-8 bg-primary-50")}
        >
          <h2 className={cn(materialTypography.headlineMedium, "mb-6 flex items-center gap-2")}>
            <BarChart3 className="w-6 h-6 text-primary" />
            {isTeacher ? 'Class Overview' : 'Your Progress This Week'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {isTeacher ? (
              <>
                <div className="text-center">
                  <div className={cn(materialTypography.displayLarge, "text-primary mb-2")}>
                    {classCount}
                  </div>
                  <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Active Classes</div>
                </div>
                <div className="text-center">
                  <div className={cn(materialTypography.displayLarge, "text-primary mb-2")}>
                    {syncStats?.total_students || 0}
                  </div>
                  <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Total Students</div>
                </div>
                <div className="text-center">
                  <div className={cn(materialTypography.displayLarge, "text-primary mb-2")}>
                    {teacherStats?.pending_assignments || 0}
                  </div>
                  <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Pending Assignments</div>
                </div>
              </>
            ) : (
              <>
                <div className="text-center">
                  <div className={cn(materialTypography.displayLarge, "text-primary mb-2")}>
                    {Math.round(weeklyProgress)}%
                  </div>
                  <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Study Goal</div>
                  <div className="mt-2 h-3 bg-surface-3 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${weeklyProgress}%` }}
                      transition={{ duration: 1, delay: 0.8 }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                </div>
                <div className="text-center">
                  <div className={cn(materialTypography.displayLarge, "text-primary mb-2")}>
                    {currentStreak}
                  </div>
                  <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Day Streak</div>
                  <div className="mt-2 flex items-center justify-center gap-1">
                    {[...Array(Math.min(currentStreak, 7))].map((_, i) => (
                      <CheckCircle key={i} className="w-4 h-4 text-success" />
                    ))}
                  </div>
                </div>
                <div className="text-center">
                  <div className={cn(materialTypography.displayLarge, "text-primary mb-2")}>
                    {studentStats?.average_score ? `${studentStats.average_score.toFixed(1)}%` : 'N/A'}
                  </div>
                  <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Avg. Score</div>
                  <div className="mt-2 flex items-center justify-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i} 
                        className={cn(
                          "w-4 h-4", 
                          studentStats?.average_score && i < Math.floor((studentStats.average_score / 100) * 5) 
                            ? "text-warning" 
                            : "text-surface-3"
                        )} 
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </motion.div>

        {/* AI Features for Students */}
        {!isTeacher && (
          <div className="space-y-6">
            <ClassRecommendations />
            <ProgressTracker />
          </div>
        )}
      </div>
      
      {/* Debug Panel */}
      <DBSyncDebug />
    </div>
  );
};

export default Dashboard;
