'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Users, TrendingUp, BookOpen, Award, Target, Clock, Brain, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { cn } from "@/lib/utils";
import { materialCard, materialIcon, materialTypography, dashboardComponents } from '@/lib/material-design';
import { 
  useProfile, 
  useClasses,
  useTeacherDashboardStats,
  useStudentDashboardStats,
  useActivityLog,
  useWeeklyStudyData,
  useGradeDistribution,
  useSubjectPerformance,
  useStudySessions,
  useUserStreak
} from '@/lib/hooks/use-data';
import { formatDistanceToNow, format, subDays, eachDayOfInterval } from 'date-fns';

export default function AnalyticsPage() {
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: classes, isLoading: classesLoading } = useClasses();
  const { data: teacherStats, isLoading: teacherStatsLoading } = useTeacherDashboardStats();
  const { data: studentStats, isLoading: studentStatsLoading } = useStudentDashboardStats();
  const { data: activities, isLoading: activitiesLoading } = useActivityLog(10);
  const { data: weeklyStudyData } = useWeeklyStudyData();
  const { data: gradeDistribution } = useGradeDistribution();
  const { data: subjectPerformance } = useSubjectPerformance();
  const { data: studySessions } = useStudySessions();
  const { data: userStreak } = useUserStreak();

  const isTeacher = profile?.user_role === 'teacher';
  const isLoading = profileLoading || classesLoading || (isTeacher ? teacherStatsLoading : studentStatsLoading);

  // Prepare chart data for weekly study
  const studyChartData = useMemo(() => {
    const last7Days = eachDayOfInterval({
      start: subDays(new Date(), 6),
      end: new Date()
    });

    return last7Days.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd');
      const studyData = weeklyStudyData?.find(d => d.date === dateStr);
      return {
        day: format(day, 'EEE'),
        minutes: studyData?.minutes || 0,
        hours: Math.round((studyData?.minutes || 0) / 60 * 10) / 10
      };
    });
  }, [weeklyStudyData]);

  // Prepare grade distribution chart data
  const gradeChartData = useMemo(() => {
    if (!gradeDistribution) return [];
    return [
      { name: 'A (90-100)', value: gradeDistribution.A, color: '#22C55E' },
      { name: 'B (80-89)', value: gradeDistribution.B, color: '#3B82F6' },
      { name: 'C (70-79)', value: gradeDistribution.C, color: '#F59E0B' },
      { name: 'D (60-69)', value: gradeDistribution.D, color: '#F97316' },
      { name: 'F (<60)', value: gradeDistribution.F, color: '#EF4444' },
    ].filter(d => d.value > 0);
  }, [gradeDistribution]);

  // Study time statistics
  const studyStats = useMemo(() => {
    if (!studySessions) return { totalMinutes: 0, sessionsCount: 0, avgSessionLength: 0 };
    
    const totalMinutes = studySessions.reduce((acc, s) => acc + s.duration_minutes, 0);
    const sessionsCount = studySessions.length;
    const avgSessionLength = sessionsCount > 0 ? Math.round(totalMinutes / sessionsCount) : 0;
    
    return { totalMinutes, sessionsCount, avgSessionLength };
  }, [studySessions]);

  // Activity icon and color mapping
  const getActivityIcon = (actionType: string) => {
    const iconMap: Record<string, { icon: typeof Award; color: string }> = {
      'assignment_completed': { icon: Award, color: 'bg-green-100 text-green-600' },
      'grade_received': { icon: Award, color: 'bg-blue-100 text-blue-600' },
      'class_joined': { icon: BookOpen, color: 'bg-purple-100 text-purple-600' },
      'study_session': { icon: Clock, color: 'bg-amber-100 text-amber-600' },
      'ai_chat': { icon: Brain, color: 'bg-pink-100 text-pink-600' },
      'student_joined': { icon: Users, color: 'bg-blue-100 text-blue-600' },
      'class_created': { icon: BookOpen, color: 'bg-green-100 text-green-600' },
    };
    return iconMap[actionType] || { icon: Award, color: 'bg-gray-100 text-gray-600' };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-1 flex items-center justify-center">
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="font-medium text-lg">Loading analytics...</span>
          </div>
        </div>
      </div>
    );
  }

  // Teacher Analytics View
  if (isTeacher) {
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

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: BookOpen, value: teacherStats?.total_classes || 0, label: "Total Classes", sublabel: "Active classes", color: "bg-primary" },
              { icon: Users, value: teacherStats?.total_students || 0, label: "Total Students", sublabel: "Across all classes", color: "bg-success" },
              { icon: Target, value: teacherStats?.active_assignments || 0, label: "Active Assignments", sublabel: "Currently assigned", color: "bg-purple-500" },
              { icon: Award, value: teacherStats?.pending_grades || 0, label: "Pending Grades", sublabel: "Awaiting review", color: "bg-amber-500" }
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

          {/* Class Performance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className={cn(materialCard.elevated, "p-6")}
          >
            <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Class Overview</h2>
            {classes && classes.length > 0 ? (
              <div className="space-y-4">
                {classes.map((cls, index) => (
                  <motion.div
                    key={cls.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
                    className={cn(dashboardComponents.actionCard, "p-4")}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className={cn(materialTypography.titleLarge, "font-medium")}>{cls.name}</h3>
                      <span className={cn(materialTypography.bodySmall, "text-muted-foreground font-medium")}>
                        {cls.current_students} / {cls.max_students} students
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <span className={cn(materialTypography.labelMedium, "text-muted-foreground")}>{cls.subject}</span>
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                        {cls.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Enrollment</span>
                        <span className={cn(materialTypography.labelMedium, "text-primary")}>
                          {Math.round((cls.current_students / cls.max_students) * 100)}%
                        </span>
                      </div>
                      <div className="w-full bg-surface-3 rounded-lg h-2">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(cls.current_students / cls.max_students) * 100}%` }}
                          transition={{ duration: 1, delay: 0.6 + index * 0.1 }}
                          className="h-full bg-primary rounded-lg"
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>No classes created yet</p>
              </div>
            )}
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className={cn(materialCard.elevated, "p-6")}
          >
            <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Recent Activity</h2>
            {activities && activities.length > 0 ? (
              <div className="space-y-4">
                {activities.map((activity, index) => {
                  const { icon: Icon, color } = getActivityIcon(activity.action_type);
                  return (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
                      className={cn(dashboardComponents.activityItem, "flex items-center gap-4 p-4")}
                    >
                      <div className={cn(materialIcon.medium, color)}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <p className={cn(materialTypography.bodyMedium, "font-medium")}>{activity.title}</p>
                        <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                          {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>No recent activity</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  // Student Analytics View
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
              <BarChart3 className="w-7 h-7" />
            </div>
            <div>
              <h1 className={cn(materialTypography.headlineLarge)}>
                Learning Analytics
              </h1>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                Track your learning progress and study habits
              </p>
            </div>
          </div>
        </motion.div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { 
              icon: BookOpen, 
              value: studentStats?.total_classes || 0, 
              label: "Enrolled Classes", 
              sublabel: "Active courses", 
              color: "bg-primary" 
            },
            { 
              icon: Target, 
              value: studentStats?.upcoming_assignments || 0, 
              label: "Due Assignments", 
              sublabel: "Upcoming work", 
              color: "bg-amber-500" 
            },
            { 
              icon: Award, 
              value: studentStats?.average_grade ? `${studentStats.average_grade}%` : 'N/A', 
              label: "Average Grade", 
              sublabel: "Overall performance", 
              color: "bg-success" 
            },
            { 
              icon: Clock, 
              value: `${Math.round(studentStats?.study_hours_this_week || 0)}h`, 
              label: "Study Time", 
              sublabel: "This week", 
              color: "bg-purple-500" 
            }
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

        {/* Study Streak & Goals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className={cn(materialCard.elevated, "p-6")}
          >
            <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Study Streak</h2>
            <div className="flex items-center gap-8">
              <div className="text-center">
                <div className={cn(materialTypography.displayLarge, "text-primary")}>
                  {userStreak?.current_streak || 0}
                </div>
                <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Day Streak</div>
              </div>
              <div className="text-center">
                <div className={cn(materialTypography.displayLarge, "text-success")}>
                  {userStreak?.longest_streak || 0}
                </div>
                <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Longest Streak</div>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Weekly Goal</span>
                  <span className={cn(materialTypography.labelMedium, "text-primary")}>
                    {Math.round(userStreak?.weekly_goal_percentage || 0)}%
                  </span>
                </div>
                <div className="w-full bg-surface-3 rounded-lg h-3">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${userStreak?.weekly_goal_percentage || 0}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-primary rounded-lg"
                  />
                </div>
                <div className={cn(materialTypography.bodySmall, "text-muted-foreground mt-1")}>
                  {Math.round((userStreak?.current_week_minutes || 0) / 60)}h / {Math.round((userStreak?.weekly_goal_target_minutes || 420) / 60)}h target
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className={cn(materialCard.elevated, "p-6")}
          >
            <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Study Statistics</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className={cn(materialTypography.displaySmall, "text-primary")}>
                  {Math.round(studyStats.totalMinutes / 60)}h
                </div>
                <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Total Study Time</div>
              </div>
              <div className="text-center">
                <div className={cn(materialTypography.displaySmall, "text-success")}>
                  {studyStats.sessionsCount}
                </div>
                <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Study Sessions</div>
              </div>
              <div className="text-center">
                <div className={cn(materialTypography.displaySmall, "text-purple-600")}>
                  {studyStats.avgSessionLength}m
                </div>
                <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Avg. Session</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Weekly Study Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className={cn(materialCard.elevated, "p-6")}
        >
          <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Weekly Study Time</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={studyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--surface-3)" />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" />
                <YAxis stroke="var(--muted-foreground)" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--card)', 
                    border: '1px solid var(--border)',
                    borderRadius: '8px'
                  }}
                  formatter={(value: number) => [`${value} min`, 'Study Time']}
                />
                <Bar dataKey="minutes" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Grade Distribution & Subject Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {gradeChartData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className={cn(materialCard.elevated, "p-6")}
            >
              <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Grade Distribution</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={gradeChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {gradeChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {gradeChartData.map((entry, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                    <span className={cn(materialTypography.bodySmall)}>{entry.name}: {entry.value}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {subjectPerformance && subjectPerformance.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className={cn(materialCard.elevated, "p-6")}
            >
              <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Subject Performance</h2>
              <div className="space-y-4">
                {subjectPerformance.map((subject, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <span className={cn(materialTypography.bodyMedium, "font-medium")}>{subject.subject}</span>
                      <span className={cn(materialTypography.labelMedium, "text-primary")}>
                        {subject.average_grade}%
                      </span>
                    </div>
                    <div className="w-full bg-surface-3 rounded-lg h-2">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${subject.average_grade}%` }}
                        transition={{ duration: 1, delay: 0.9 + index * 0.1 }}
                        className="h-full bg-primary rounded-lg"
                      />
                    </div>
                    <div className={cn(materialTypography.bodySmall, "text-muted-foreground mt-1")}>
                      {subject.total_assignments} assignments
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.9 }}
          className={cn(materialCard.elevated, "p-6")}
        >
          <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Recent Activity</h2>
          {activities && activities.length > 0 ? (
            <div className="space-y-4">
              {activities.map((activity, index) => {
                const { icon: Icon, color } = getActivityIcon(activity.action_type);
                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 1 + index * 0.1 }}
                    className={cn(dashboardComponents.activityItem, "flex items-center gap-4 p-4")}
                  >
                    <div className={cn(materialIcon.medium, color)}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <p className={cn(materialTypography.bodyMedium, "font-medium")}>{activity.title}</p>
                      <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                        {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>No recent activity</p>
              <p className={cn(materialTypography.bodySmall, "text-muted-foreground mt-1")}>
                Your learning activities will appear here
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
