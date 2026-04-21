'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Target, Brain, Clock, Award, AlertTriangle, CheckCircle, BarChart3 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from "@/lib/utils";
import { useUserProfile } from '@/components/auth/role-middleware';
import { materialCard, materialButton, materialIcon, materialTypography, dashboardComponents } from '@/lib/material-design';

interface ProgressData {
  overallProgress: number;
  weeklyTrend: 'improving' | 'stable' | 'declining';
  subjectProgress: Array<{
    subject: string;
    progress: number;
    trend: 'up' | 'stable' | 'down';
    lastActivity: string;
  }>;
  aiInsights: Array<{
    type: 'strength' | 'concern' | 'recommendation';
    message: string;
    actionable: boolean;
  }>;
  learningPatterns: {
    bestStudyTime: string;
    optimalDifficulty: string;
    preferredLearningStyle: string;
  };
  predictiveAnalytics: {
    estimatedCompletion: string;
    successProbability: number;
    recommendedFocus: string[];
  };
}

export function ProgressTracker() {
  const { profile } = useUserProfile();
  const [progressData, setProgressData] = useState<ProgressData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (profile?.user_role === 'student') {
      fetchProgressData();
    }
  }, [profile]);

  const fetchProgressData = async () => {
    if (!profile) return;

    setIsLoading(true);
    try {
      const supabase = createClient();

      // Get student's class enrollments and performance
      const { data: enrollments } = await supabase
        .from('student_classes')
        .select(`
          joined_at,
          classes (
            subject,
            name
          )
        `)
        .eq('student_id', profile.id);

      // Generate AI-powered progress analysis
      const aiProgressData = generateAIProgressAnalysis(enrollments || []);
      setProgressData(aiProgressData);
    } catch (error) {
      console.error('Error fetching progress data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateAIProgressAnalysis = (enrollments: any[]): ProgressData => {
    // Simulate AI analysis of student progress
    const subjects = enrollments.map(e => e.classes.subject);
    const overallProgress = calculateOverallProgress(enrollments);
    
    return {
      overallProgress,
      weeklyTrend: overallProgress > 70 ? 'improving' : overallProgress > 50 ? 'stable' : 'declining',
      subjectProgress: subjects.map((subject, index) => ({
        subject,
        progress: Math.floor(Math.random() * 30) + 60 + (index * 5),
        trend: Math.random() > 0.6 ? 'up' : Math.random() > 0.3 ? 'stable' : 'down',
        lastActivity: getRandomLastActivity()
      })),
      aiInsights: generateAIInsights(overallProgress, subjects),
      learningPatterns: {
        bestStudyTime: 'Evening (6-8 PM)',
        optimalDifficulty: 'Intermediate challenges',
        preferredLearningStyle: 'Visual and hands-on'
      },
      predictiveAnalytics: {
        estimatedCompletion: '3-4 weeks',
        successProbability: overallProgress + Math.floor(Math.random() * 15),
        recommendedFocus: subjects.slice(0, 2)
      }
    };
  };

  const calculateOverallProgress = (enrollments: any[]): number => {
    if (enrollments.length === 0) return 0;
    
    // Simulate complex AI calculation considering multiple factors
    const baseProgress = Math.floor(Math.random() * 20) + 60;
    const enrollmentBonus = Math.min(enrollments.length * 5, 20);
    const timeBonus = calculateTimeBonus(enrollments);
    
    return Math.min(baseProgress + enrollmentBonus + timeBonus, 95);
  };

  const calculateTimeBonus = (enrollments: any[]): number => {
    const now = new Date();
    return enrollments.reduce((bonus, enrollment) => {
      const joinedDate = new Date(enrollment.joined_at);
      const daysSinceJoined = Math.floor((now.getTime() - joinedDate.getTime()) / (1000 * 60 * 60 * 24));
      return bonus + Math.min(daysSinceJoined / 7, 5);
    }, 0);
  };

  const getRandomLastActivity = (): string => {
    const activities = ['2 hours ago', '1 day ago', '3 days ago', '1 week ago', '2 weeks ago'];
    return activities[Math.floor(Math.random() * activities.length)];
  };

  const generateAIInsights = (progress: number, subjects: string[]): Array<{
    type: 'strength' | 'concern' | 'recommendation';
    message: string;
    actionable: boolean;
  }> => {
    const insights: Array<{
      type: 'strength' | 'concern' | 'recommendation';
      message: string;
      actionable: boolean;
    }> = [];

    // Strength insights
    if (progress > 80) {
      insights.push({
        type: 'strength',
        message: 'Excellent progress! You\'re mastering concepts quickly and showing consistent improvement.',
        actionable: false
      });
    }

    if (subjects.length > 2) {
      insights.push({
        type: 'strength',
        message: 'Great job managing multiple subjects! Your time management skills are impressive.',
        actionable: false
      });
    }

    // Concern insights
    if (progress < 60) {
      insights.push({
        type: 'concern',
        message: 'Progress could be improved. Consider dedicating more study time to challenging topics.',
        actionable: true
      });
    }

    // Recommendation insights
    insights.push({
      type: 'recommendation',
      message: 'AI suggests focusing on practice problems to reinforce your understanding.',
      actionable: true
    });

    if (subjects.includes('Mathematics')) {
      insights.push({
        type: 'recommendation',
        message: 'Try visual learning techniques for mathematical concepts - they work well for your learning style.',
        actionable: true
      });
    }

    return insights.slice(0, 3);
  };

  if (profile?.user_role !== 'student') {
    return null;
  }

  if (isLoading) {
    return (
      <div className={cn(materialCard.elevated, "p-6")}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border-4 border-surface-4 border-t-transparent animate-spin rounded-full"></div>
          <span className={cn(materialTypography.bodyMedium, "font-medium")}>AI is analyzing your progress...</span>
        </div>
      </div>
    );
  }

  if (!progressData) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header - Material Design */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-3"
      >
        <div className={cn(materialIcon.medium, "bg-primary text-white")}>
          <BarChart3 className="w-5 h-5" />
        </div>
        <div>
          <h2 className={cn(materialTypography.headlineMedium)}>AI Progress Tracker</h2>
          <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>Intelligent analysis of your learning journey</p>
        </div>
      </motion.div>

      {/* Overall Progress - Material Design */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className={cn(materialCard.elevated, "p-6")}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className={cn(materialTypography.headlineSmall)}>Overall Progress</h3>
          <div className="flex items-center gap-2">
            {progressData.weeklyTrend === 'improving' && <TrendingUp className="w-4 h-4 text-success" />}
            {progressData.weeklyTrend === 'stable' && <Target className="w-4 h-4 text-primary" />}
            {progressData.weeklyTrend === 'declining' && <AlertTriangle className="w-4 h-4 text-error" />}
            <span className={cn(materialTypography.bodySmall, "font-medium capitalize")}>{progressData.weeklyTrend}</span>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className={cn(materialTypography.displayLarge, "font-medium")}>{progressData.overallProgress}%</span>
            <span className={cn(materialTypography.bodySmall, "text-muted-foreground")}>Complete</span>
          </div>
          <div className="w-full bg-surface-3 h-6 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-gradient-to-r from-primary to-purple-500 transition-all duration-500"
              initial={{ width: 0 }}
              animate={{ width: `${progressData.overallProgress}%` }}
              transition={{ duration: 1, delay: 0.2 }}
            ></motion.div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className={cn(materialTypography.titleLarge, "font-medium")}>{progressData.predictiveAnalytics.estimatedCompletion}</div>
            <div className={cn(materialTypography.bodySmall, "text-muted-foreground")}>Est. Completion</div>
          </div>
          <div>
            <div className={cn(materialTypography.titleLarge, "font-medium")}>{progressData.predictiveAnalytics.successProbability}%</div>
            <div className={cn(materialTypography.bodySmall, "text-muted-foreground")}>Success Rate</div>
          </div>
          <div>
            <div className={cn(materialTypography.titleLarge, "font-medium")}>{progressData.subjectProgress.length}</div>
            <div className={cn(materialTypography.bodySmall, "text-muted-foreground")}>Active Subjects</div>
          </div>
        </div>
      </motion.div>

      {/* Subject Progress - Material Design */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className={cn(materialCard.elevated, "p-6")}
      >
        <h3 className={cn(materialTypography.headlineSmall, "mb-4")}>Subject Performance</h3>
        <div className="space-y-4">
          {progressData.subjectProgress.map((subject, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
              className="border-2 border-surface-4 bg-surface-2 p-4 rounded-lg"
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className={cn(materialTypography.titleMedium, "font-medium")}>{subject.subject}</h4>
                <div className="flex items-center gap-2">
                  {subject.trend === 'up' && <TrendingUp className="w-4 h-4 text-success" />}
                  {subject.trend === 'stable' && <Target className="w-4 h-4 text-primary" />}
                  {subject.trend === 'down' && <AlertTriangle className="w-4 h-4 text-error" />}
                  <span className={cn(materialTypography.bodySmall, "font-medium")}>{subject.progress}%</span>
                </div>
              </div>
              <div className="w-full bg-surface-3 h-3 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${subject.progress}%` }}
                  transition={{ duration: 1, delay: 0.4 + index * 0.1 }}
                ></motion.div>
              </div>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                Last activity: {subject.lastActivity}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* AI Insights - Material Design */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className={cn(materialCard.elevated, "p-6")}
      >
        <h3 className={cn(materialTypography.headlineSmall, "mb-4 flex items-center gap-2")}>
          <Brain className="w-5 h-5 text-primary" />
          AI Insights
        </h3>
        <div className="space-y-4">
          {progressData.aiInsights.map((insight, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
              className={cn(
                "border-2 p-4 rounded-lg",
                insight.type === 'strength' && "border-success bg-success-50",
                insight.type === 'concern' && "border-error bg-error-50",
                insight.type === 'recommendation' && "border-primary bg-primary-50"
              )}
            >
              <div className="flex items-start gap-3">
                {insight.type === 'strength' && <CheckCircle className="w-5 h-5 text-success mt-1" />}
                {insight.type === 'concern' && <AlertTriangle className="w-5 h-5 text-error mt-1" />}
                {insight.type === 'recommendation' && <Target className="w-5 h-5 text-primary mt-1" />}
                <div className="flex-1">
                  <p className={cn(materialTypography.labelMedium, "mb-1 capitalize")}>{insight.type}</p>
                  <p className={cn(materialTypography.bodySmall)}>{insight.message}</p>
                  {insight.actionable && (
                    <button className={cn(materialButton.outlined, "mt-2 text-xs px-3 py-1")}>
                      Take Action
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Learning Patterns - Material Design */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className={cn(materialCard.elevated, "p-6")}
      >
        <h3 className={cn(materialTypography.headlineSmall, "mb-4")}>AI Learning Pattern Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className={cn(materialIcon.large, "bg-primary-10 text-primary mx-auto mb-2")}>
              <Clock className="w-6 h-6" />
            </div>
            <div className={cn(materialTypography.labelMedium, "font-medium")}>Best Study Time</div>
            <div className={cn(materialTypography.bodySmall, "text-muted-foreground")}>{progressData.learningPatterns.bestStudyTime}</div>
          </div>
          <div className="text-center">
            <div className={cn(materialIcon.large, "bg-success-10 text-success mx-auto mb-2")}>
              <Target className="w-6 h-6" />
            </div>
            <div className={cn(materialTypography.labelMedium, "font-medium")}>Optimal Difficulty</div>
            <div className={cn(materialTypography.bodySmall, "text-muted-foreground")}>{progressData.learningPatterns.optimalDifficulty}</div>
          </div>
          <div className="text-center">
            <div className={cn(materialIcon.large, "bg-primary-10 text-primary mx-auto mb-2")}>
              <Brain className="w-6 h-6" />
            </div>
            <div className={cn(materialTypography.labelMedium, "font-medium")}>Learning Style</div>
            <div className={cn(materialTypography.bodySmall, "text-muted-foreground")}>{progressData.learningPatterns.preferredLearningStyle}</div>
          </div>
        </div>
      </motion.div>

      {/* Predictive Analytics - Material Design */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className={cn(materialCard.elevated, "p-6")}
      >
        <h3 className={cn(materialTypography.headlineSmall, "mb-4 flex items-center gap-2")}>
          <Award className="w-5 h-5 text-warning" />
          AI Predictive Analytics
        </h3>
        <div className="border-l-4 border-warning bg-warning-50 p-4 rounded-r-lg">
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className={cn(materialTypography.labelMedium, "font-medium")}>Success Probability</span>
              <span className={cn(materialTypography.titleLarge, "font-medium")}>{progressData.predictiveAnalytics.successProbability}%</span>
            </div>
            <div className="w-full bg-surface-3 h-4 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-warning-400 to-warning-600"
                initial={{ width: 0 }}
                animate={{ width: `${progressData.predictiveAnalytics.successProbability}%` }}
                transition={{ duration: 1, delay: 0.6 }}
              ></motion.div>
            </div>
          </div>
          
          <div>
            <h4 className={cn(materialTypography.labelMedium, "mb-2")}>AI Recommended Focus Areas:</h4>
            <ul className={cn(materialTypography.bodySmall, "space-y-1")}>
              {progressData.predictiveAnalytics.recommendedFocus.map((focus, index) => (
                <li key={index} className="flex items-center gap-2">
                  <Target className="w-3 h-3 text-warning" />
                  {focus}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
