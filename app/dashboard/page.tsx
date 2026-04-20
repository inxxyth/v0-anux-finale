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
import { ClassRecommendations } from '@/components/ai/class-recommendations';
import { ProgressTracker } from '@/components/ai/progress-tracker';
import { dashboardComponents, materialCard, materialButton, materialIcon, materialTypography } from '@/lib/material-design';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('Student');
  const [timeOfDay, setTimeOfDay] = useState('');
  const [animatedNumbers, setAnimatedNumbers] = useState({
    classes: 0,
    tasks: 0,
    hours: 0,
    conversations: 0
  });

  useEffect(() => {
    // Set time-based greeting
    const hour = new Date().getHours();
    if (hour < 12) setTimeOfDay('Good morning');
    else if (hour < 18) setTimeOfDay('Good afternoon');
    else setTimeOfDay('Good evening');

    // Simulate data loading
    const timer = setTimeout(() => {
      setLoading(false);
      setAnimatedNumbers({ classes: 5, tasks: 3, hours: 12, conversations: 8 });
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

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

  const recentActivities = [
    { id: 1, title: "Completed Math Assignment", type: "success", time: "2 hours ago", icon: CheckCircle },
    { id: 2, title: "Physics Quiz Due Tomorrow", type: "warning", time: "1 day ago", icon: AlertCircle },
    { id: 3, title: "AI Tutor Session Completed", type: "success", time: "3 days ago", icon: Brain },
    { id: 4, title: "New Study Material Available", type: "info", time: "1 week ago", icon: BookOpen }
  ];

  const upcomingDeadlines = [
    { title: "Calculus Problem Set", due: "Tomorrow", priority: "high", class: "Mathematics" },
    { title: "Physics Lab Report", due: "In 3 days", priority: "medium", class: "Physics" },
    { title: "Literature Essay", due: "Next week", priority: "low", class: "English" }
  ];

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
                  {timeOfDay}, {userName}! 
                  <Sparkles className="inline-block w-8 h-8 text-primary ml-2" />
                </h1>
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                  Ready to crush your learning goals today? 
                </p>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-success rounded-full" />
                    <span className="font-medium text-sm">3 day streak! Keep it up!</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    <span className="font-medium text-sm">85% weekly goal completed</span>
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
            { icon: BookOpen, value: animatedNumbers.classes, label: "Active Classes", badge: "+2 new", color: "bg-primary", progress: 75 },
            { icon: AlertCircle, value: animatedNumbers.tasks, label: "Tasks Due", badge: "Urgent", color: "bg-error", subtext: "1 overdue, 2 this week" },
            { icon: Clock, value: `${animatedNumbers.hours}h`, label: "Study Time Today", badge: "+4h", color: "bg-success", dots: 4 },
            { icon: Brain, value: animatedNumbers.conversations, label: "AI Chats", badge: "New", color: "bg-purple-500", subtext: "2 new insights" }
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
              <div className={cn(materialTypography.displayLarge, "text-primary mb-2")}>87%</div>
              <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Study Goal</div>
              <div className="mt-2 h-3 bg-surface-3 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '87%' }}
                  transition={{ duration: 1, delay: 0.8 }}
                  className="h-full bg-primary rounded-full"
                />
              </div>
            </div>
            <div className="text-center">
              <div className={cn(materialTypography.displayLarge, "text-primary mb-2")}>12</div>
              <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Tasks Completed</div>
              <div className="mt-2 flex items-center justify-center gap-1">
                {[...Array(12)].map((_, i) => (
                  <CheckCircle key={i} className="w-4 h-4 text-success" />
                ))}
              </div>
            </div>
            <div className="text-center">
              <div className={cn(materialTypography.displayLarge, "text-primary mb-2")}>4.8</div>
              <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>Avg. Performance</div>
              <div className="mt-2 flex items-center justify-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Award key={i} className={cn("w-4 h-4", i < 4 ? "text-warning" : "text-surface-3")} />
                ))}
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