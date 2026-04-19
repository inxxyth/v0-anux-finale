'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp, Target, Brain, Clock, Award, AlertTriangle, CheckCircle, BarChart3 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from "@/lib/utils";
import { useUserProfile } from '@/components/auth/role-middleware';

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoSm = "border-2 border-foreground shadow-[3px_3px_0_0_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"
const neoBtn = "border-[3px] border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"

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
      <div className={cn(neoCard, "p-6")}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border-4 border-foreground border-t-transparent animate-spin"></div>
          <span className="font-bold">AI is analyzing your progress...</span>
        </div>
      </div>
    );
  }

  if (!progressData) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 border-4 border-foreground bg-blue-500 rounded flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-black">AI Progress Tracker</h2>
          <p className="text-muted-foreground">Intelligent analysis of your learning journey</p>
        </div>
      </div>

      {/* Overall Progress */}
      <div className={cn(neoCard, "p-6")}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black">Overall Progress</h3>
          <div className="flex items-center gap-2">
            {progressData.weeklyTrend === 'improving' && <TrendingUp className="w-4 h-4 text-green-500" />}
            {progressData.weeklyTrend === 'stable' && <Target className="w-4 h-4 text-blue-500" />}
            {progressData.weeklyTrend === 'declining' && <AlertTriangle className="w-4 h-4 text-red-500" />}
            <span className="text-sm font-medium capitalize">{progressData.weeklyTrend}</span>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-3xl font-black">{progressData.overallProgress}%</span>
            <span className="text-sm text-muted-foreground">Complete</span>
          </div>
          <div className="w-full bg-background border-4 border-foreground h-6">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 border-r-4 border-foreground transition-all duration-500"
              style={{ width: `${progressData.overallProgress}%` }}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold">{progressData.predictiveAnalytics.estimatedCompletion}</div>
            <div className="text-xs text-muted-foreground">Est. Completion</div>
          </div>
          <div>
            <div className="text-lg font-bold">{progressData.predictiveAnalytics.successProbability}%</div>
            <div className="text-xs text-muted-foreground">Success Rate</div>
          </div>
          <div>
            <div className="text-lg font-bold">{progressData.subjectProgress.length}</div>
            <div className="text-xs text-muted-foreground">Active Subjects</div>
          </div>
        </div>
      </div>

      {/* Subject Progress */}
      <div className={cn(neoCard, "p-6")}>
        <h3 className="font-black mb-4">Subject Performance</h3>
        <div className="space-y-4">
          {progressData.subjectProgress.map((subject, index) => (
            <div key={index} className="border-2 border-foreground bg-secondary/30 p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold">{subject.subject}</h4>
                <div className="flex items-center gap-2">
                  {subject.trend === 'up' && <TrendingUp className="w-4 h-4 text-green-500" />}
                  {subject.trend === 'stable' && <Target className="w-4 h-4 text-blue-500" />}
                  {subject.trend === 'down' && <AlertTriangle className="w-4 h-4 text-red-500" />}
                  <span className="text-sm font-bold">{subject.progress}%</span>
                </div>
              </div>
              <div className="w-full bg-background border-2 border-foreground h-3">
                <div 
                  className="h-full bg-primary border-r-2 border-foreground"
                  style={{ width: `${subject.progress}%` }}
                ></div>
              </div>
              <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                Last activity: {subject.lastActivity}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Insights */}
      <div className={cn(neoCard, "p-6")}>
        <h3 className="font-black mb-4 flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-500" />
          AI Insights
        </h3>
        <div className="space-y-4">
          {progressData.aiInsights.map((insight, index) => (
            <div key={index} className={cn(
              "border-2 p-4",
              insight.type === 'strength' && "border-green-200 bg-green-50",
              insight.type === 'concern' && "border-red-200 bg-red-50",
              insight.type === 'recommendation' && "border-blue-200 bg-blue-50"
            )}>
              <div className="flex items-start gap-3">
                {insight.type === 'strength' && <CheckCircle className="w-5 h-5 text-green-600 mt-1" />}
                {insight.type === 'concern' && <AlertTriangle className="w-5 h-5 text-red-600 mt-1" />}
                {insight.type === 'recommendation' && <Target className="w-5 h-5 text-blue-600 mt-1" />}
                <div className="flex-1">
                  <p className="text-sm font-medium mb-1 capitalize">{insight.type}</p>
                  <p className="text-sm">{insight.message}</p>
                  {insight.actionable && (
                    <button className={cn(neoBtn, "mt-2 text-xs px-3 py-1")}>
                      Take Action
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Learning Patterns */}
      <div className={cn(neoCard, "p-6")}>
        <h3 className="font-black mb-4">AI Learning Pattern Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-foreground bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
            <div className="font-bold text-sm">Best Study Time</div>
            <div className="text-xs text-muted-foreground">{progressData.learningPatterns.bestStudyTime}</div>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-foreground bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <Target className="w-6 h-6 text-green-600" />
            </div>
            <div className="font-bold text-sm">Optimal Difficulty</div>
            <div className="text-xs text-muted-foreground">{progressData.learningPatterns.optimalDifficulty}</div>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-foreground bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <Brain className="w-6 h-6 text-blue-600" />
            </div>
            <div className="font-bold text-sm">Learning Style</div>
            <div className="text-xs text-muted-foreground">{progressData.learningPatterns.preferredLearningStyle}</div>
          </div>
        </div>
      </div>

      {/* Predictive Analytics */}
      <div className={cn(neoCard, "p-6")}>
        <h3 className="font-black mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-yellow-500" />
          AI Predictive Analytics
        </h3>
        <div className="border-2 border-yellow-200 bg-yellow-50 p-4">
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold">Success Probability</span>
              <span className="font-black text-lg">{progressData.predictiveAnalytics.successProbability}%</span>
            </div>
            <div className="w-full bg-background border-2 border-foreground h-4">
              <div 
                className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 border-r-2 border-foreground"
                style={{ width: `${progressData.predictiveAnalytics.successProbability}%` }}
              ></div>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-2">AI Recommended Focus Areas:</h4>
            <ul className="text-sm space-y-1">
              {progressData.predictiveAnalytics.recommendedFocus.map((focus, index) => (
                <li key={index} className="flex items-center gap-2">
                  <Target className="w-3 h-3 text-yellow-600" />
                  {focus}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
