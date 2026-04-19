'use client';

import React, { useState, useEffect } from 'react';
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

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoSm = "border-2 border-foreground shadow-[3px_3px_0_0_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"
const neoBtn = "border-[3px] border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"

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
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className={cn(neoCard, "p-8")}>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 border-4 border-foreground border-t-transparent animate-spin"></div>
            <span className="font-bold text-lg">Loading your dashboard...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Enhanced Header with Personalization */}
        <div className={cn(neoCard, "relative overflow-hidden")}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/10 rounded-full -ml-12 -mb-12"></div>
          
          <div className="relative z-10 p-8">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-4xl font-black mb-2">
                  {timeOfDay}, {userName}! 
                  <span className="inline-block ml-2 text-2xl">{' '}</span>
                  <Sparkles className="inline-block w-8 h-8 text-yellow-500" />
                </h1>
                <p className="text-xl text-muted-foreground font-semibold">
                  Ready to crush your learning goals today? 
                </p>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full border-2 border-foreground"></div>
                    <span className="font-bold text-sm">3 day streak! Keep it up!</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    <span className="font-bold text-sm">85% weekly goal completed</span>
                  </div>
                </div>
              </div>
              
              <div className="hidden lg:block">
                <div className={cn(neoSm, "p-4 bg-gradient-to-br from-primary/10 to-accent/10")}>
                  <div className="text-center">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className="text-2xl font-black">+23%</div>
                    <div className="text-sm font-semibold">Productivity this week</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Cards with Animations */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className={cn(neoCard, "group hover:shadow-[8px_8px_0px_0px_#000000] transition-all duration-300")}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 border-4 border-foreground bg-blue-500 rounded flex items-center justify-center group-hover:scale-110 transition-transform">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div className="text-xs font-bold text-blue-600 border-2 border-blue-600 px-2 py-1">+2 new</div>
              </div>
              <div className="text-3xl font-black mb-1">{animatedNumbers.classes}</div>
              <div className="text-sm font-bold text-muted-foreground">Active Classes</div>
              <div className="mt-3 h-2 bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full transition-all duration-1000" style={{width: '75%'}}></div>
              </div>
            </div>
          </div>

          <div className={cn(neoCard, "group hover:shadow-[8px_8px_0px_0px_#000000] transition-all duration-300")}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 border-4 border-foreground bg-red-500 rounded flex items-center justify-center group-hover:scale-110 transition-transform">
                  <AlertCircle className="w-6 h-6 text-white" />
                </div>
                <div className="text-xs font-bold text-red-600 border-2 border-red-600 px-2 py-1">Urgent</div>
              </div>
              <div className="text-3xl font-black mb-1">{animatedNumbers.tasks}</div>
              <div className="text-sm font-bold text-muted-foreground">Tasks Due</div>
              <div className="mt-3 flex items-center gap-2 text-xs">
                <span className="font-bold text-red-600">1 overdue</span>
                <span className="text-muted-foreground">2 this week</span>
              </div>
            </div>
          </div>

          <div className={cn(neoCard, "group hover:shadow-[8px_8px_0px_0px_#000000] transition-all duration-300")}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 border-4 border-foreground bg-green-500 rounded flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div className="text-xs font-bold text-green-600 border-2 border-green-600 px-2 py-1">+4h</div>
              </div>
              <div className="text-3xl font-black mb-1">{animatedNumbers.hours}h</div>
              <div className="text-sm font-bold text-muted-foreground">Study Time Today</div>
              <div className="mt-3 flex items-center gap-1">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-2 w-2 bg-green-500 rounded-full"></div>
                ))}
                <div className="h-2 w-2 bg-gray-300 rounded-full"></div>
              </div>
            </div>
          </div>

          <div className={cn(neoCard, "group hover:shadow-[8px_8px_0px_0px_#000000] transition-all duration-300")}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 border-4 border-foreground bg-purple-500 rounded flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div className="text-xs font-bold text-purple-600 border-2 border-purple-600 px-2 py-1">New</div>
              </div>
              <div className="text-3xl font-black mb-1">{animatedNumbers.conversations}</div>
              <div className="text-sm font-bold text-muted-foreground">AI Chats</div>
              <div className="mt-3 text-xs font-bold text-purple-600">2 new insights</div>
            </div>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-black mb-6 flex items-center gap-2">
              <Zap className="w-6 h-6" />
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <a
                    key={index}
                    href={action.href}
                    className={cn(
                      neoCard,
                      "group p-6 hover:shadow-[8px_8px_0px_0px_#000000] transition-all duration-300 cursor-pointer"
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div className={cn("w-12 h-12 rounded flex items-center justify-center group-hover:scale-110 transition-transform", action.color)}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-black text-lg mb-1 group-hover:text-primary transition-colors">
                          {action.title}
                        </h3>
                        <p className="text-sm text-muted-foreground font-medium">
                          {action.description}
                        </p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    </div>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h2 className="text-2xl font-black mb-6 flex items-center gap-2">
              <Clock className="w-6 h-6" />
              Recent Activity
            </h2>
            <div className={cn(neoCard, "p-6")}>
              <div className="space-y-4">
                {recentActivities.map((activity) => {
                  const Icon = activity.icon;
                  return (
                    <div key={activity.id} className="flex items-center gap-4 p-3 border-2 border-foreground/20 rounded hover:bg-secondary/50 transition-colors">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center",
                        activity.type === 'success' ? 'bg-green-100 text-green-600' :
                        activity.type === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-blue-100 text-blue-600'
                      )}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">{activity.title}</p>
                        <p className="text-sm text-muted-foreground">{activity.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div>
          <h2 className="text-2xl font-black mb-6 flex items-center gap-2">
            <Calendar className="w-6 h-6" />
            Upcoming Deadlines
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {upcomingDeadlines.map((deadline, index) => (
              <div key={index} className={cn(neoCard, "p-6 hover:shadow-[8px_8px_0px_0px_#000000] transition-all duration-300")}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-black text-lg">{deadline.title}</h3>
                    <p className="text-sm text-muted-foreground font-medium">{deadline.class}</p>
                  </div>
                  <div className={cn(
                    "text-xs font-bold px-2 py-1 border-2",
                    deadline.priority === 'high' ? 'bg-red-100 text-red-600 border-red-600' :
                    deadline.priority === 'medium' ? 'bg-yellow-100 text-yellow-600 border-yellow-600' :
                    'bg-green-100 text-green-600 border-green-600'
                  )}>
                    {deadline.priority.toUpperCase()}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                  <AlertCircle className="w-4 h-4" />
                  {deadline.due}
                </div>
                <button className={cn(neoBtn, "w-full mt-4 text-sm")}>
                  Start Now
                  <Play className="w-3 h-3 ml-2" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Progress Overview */}
        <div className={cn(neoCard, "p-8 bg-gradient-to-br from-primary/5 to-accent/5")}>
          <h2 className="text-2xl font-black mb-6 flex items-center gap-2">
            <BarChart3 className="w-6 h-6" />
            Your Progress This Week
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-4xl font-black mb-2">87%</div>
              <div className="font-bold text-muted-foreground">Study Goal</div>
              <div className="mt-2 h-3 bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{width: '87%'}}></div>
              </div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-black mb-2">12</div>
              <div className="font-bold text-muted-foreground">Tasks Completed</div>
              <div className="mt-2 flex items-center justify-center gap-1">
                {[...Array(12)].map((_, i) => (
                  <CheckCircle key={i} className="w-4 h-4 text-green-500" />
                ))}
              </div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-black mb-2">4.8</div>
              <div className="font-bold text-muted-foreground">Avg. Performance</div>
              <div className="mt-2 flex items-center justify-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Award key={i} className={cn("w-4 h-4", i < 4 ? "text-yellow-500" : "text-gray-300")} />
                ))}
              </div>
            </div>
          </div>
        </div>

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