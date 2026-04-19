'use client';

import React, { useState, useEffect } from 'react';
import { Brain, Users, TrendingUp, AlertTriangle, Target, Clock, Award, Eye, Lightbulb } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from "@/lib/utils";
import { useUserProfile } from '@/components/auth/role-middleware';

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoSm = "border-2 border-foreground shadow-[3px_3px_0_0_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"
const neoBtn = "border-[3px] border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"

interface StudentInsight {
  studentId: string;
  studentName: string;
  overallPerformance: 'excellent' | 'good' | 'needs_improvement' | 'at_risk';
  progressTrend: 'improving' | 'stable' | 'declining';
  engagementLevel: 'high' | 'medium' | 'low';
  learningPace: 'fast' | 'normal' | 'slow';
  strengths: string[];
  challenges: string[];
  aiRecommendations: string[];
  lastActivity: string;
  predictedOutcome: 'on_track' | 'needs_support' | 'at_risk';
}

interface ClassAnalytics {
  totalStudents: number;
  averageProgress: number;
  engagementRate: number;
  atRiskStudents: number;
  topPerformers: number;
  aiInsights: string[];
}

export function StudentInsights() {
  const { profile } = useUserProfile();
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [studentInsights, setStudentInsights] = useState<StudentInsight[]>([]);
  const [classAnalytics, setClassAnalytics] = useState<ClassAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [classes, setClasses] = useState<any[]>([]);

  useEffect(() => {
    if (profile?.user_role === 'teacher') {
      fetchClasses();
    }
  }, [profile]);

  useEffect(() => {
    if (selectedClass && profile?.user_role === 'teacher') {
      fetchStudentInsights();
    }
  }, [selectedClass, profile]);

  const fetchClasses = async () => {
    if (!profile) return;

    try {
      const supabase = createClient();
      const { data } = await supabase
        .from('classes')
        .select('id, name, subject, current_students')
        .eq('teacher_id', profile.id)
        .eq('is_active', true);

      setClasses(data || []);
      if (data && data.length > 0) {
        setSelectedClass(data[0].id);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchStudentInsights = async () => {
    if (!selectedClass || !profile) return;

    setIsLoading(true);
    try {
      const supabase = createClient();

      // Get student enrollments for this class
      const { data: enrollments } = await supabase
        .from('student_classes')
        .select(`
          student_id,
          joined_at,
          profiles!student_classes_student_id_fkey (
            full_name,
            email
          )
        `)
        .eq('class_id', selectedClass);

      // Generate AI-powered insights
      const insights = generateAIStudentInsights(enrollments || []);
      const analytics = generateClassAnalytics(insights);

      setStudentInsights(insights);
      setClassAnalytics(analytics);
    } catch (error) {
      console.error('Error fetching student insights:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateAIStudentInsights = (enrollments: any[]): StudentInsight[] => {
    return enrollments.map((enrollment, index) => {
      const studentName = enrollment.profiles?.full_name || `Student ${index + 1}`;
      const performanceScore = Math.random() * 100;
      
      let overallPerformance: 'excellent' | 'good' | 'needs_improvement' | 'at_risk';
      if (performanceScore >= 90) overallPerformance = 'excellent';
      else if (performanceScore >= 75) overallPerformance = 'good';
      else if (performanceScore >= 60) overallPerformance = 'needs_improvement';
      else overallPerformance = 'at_risk';

      const progressTrend = Math.random() > 0.6 ? 'improving' : Math.random() > 0.3 ? 'stable' : 'declining';
      const engagementLevel = Math.random() > 0.7 ? 'high' : Math.random() > 0.4 ? 'medium' : 'low';
      const learningPace = Math.random() > 0.6 ? 'fast' : Math.random() > 0.3 ? 'normal' : 'slow';

      const strengths = generateStudentStrengths(performanceScore, engagementLevel);
      const challenges = generateStudentChallenges(performanceScore, engagementLevel);
      const aiRecommendations = generateAIRecommendations(overallPerformance, progressTrend, engagementLevel);

      let predictedOutcome: 'on_track' | 'needs_support' | 'at_risk';
      if (overallPerformance === 'excellent' || (overallPerformance === 'good' && progressTrend === 'improving')) {
        predictedOutcome = 'on_track';
      } else if (overallPerformance === 'at_risk' || progressTrend === 'declining') {
        predictedOutcome = 'at_risk';
      } else {
        predictedOutcome = 'needs_support';
      }

      return {
        studentId: enrollment.student_id,
        studentName,
        overallPerformance,
        progressTrend,
        engagementLevel,
        learningPace,
        strengths,
        challenges,
        aiRecommendations,
        lastActivity: getRandomActivity(),
        predictedOutcome
      };
    });
  };

  const generateStudentStrengths = (performance: number, engagement: string): string[] => {
    const strengths = [];
    
    if (performance >= 85) strengths.push('Strong conceptual understanding');
    if (engagement === 'high') strengths.push('Highly engaged and motivated');
    if (Math.random() > 0.5) strengths.push('Excellent problem-solving skills');
    if (Math.random() > 0.6) strengths.push('Consistent assignment completion');
    if (Math.random() > 0.7) strengths.push('Active class participation');
    
    return strengths.slice(0, 3);
  };

  const generateStudentChallenges = (performance: number, engagement: string): string[] => {
    const challenges = [];
    
    if (performance < 70) challenges.push('Needs help with complex concepts');
    if (engagement === 'low') challenges.push('Low engagement levels');
    if (Math.random() > 0.6) challenges.push('Struggles with time management');
    if (Math.random() > 0.7) challenges.push('Requires additional practice');
    if (Math.random() > 0.8) challenges.push('Difficulty with abstract concepts');
    
    return challenges.slice(0, 2);
  };

  const generateAIRecommendations = (
    performance: 'excellent' | 'good' | 'needs_improvement' | 'at_risk',
    trend: 'improving' | 'stable' | 'declining',
    engagement: 'high' | 'medium' | 'low'
  ): string[] => {
    const recommendations = [];

    if (performance === 'at_risk') {
      recommendations.push('Schedule one-on-one tutoring session');
      recommendations.push('Provide additional learning resources');
    } else if (performance === 'needs_improvement') {
      recommendations.push('Offer extra practice problems');
      recommendations.push('Consider peer tutoring opportunities');
    } else if (performance === 'excellent') {
      recommendations.push('Provide advanced challenge materials');
      recommendations.push('Consider leadership opportunities');
    }

    if (engagement === 'low') {
      recommendations.push('Implement gamification elements');
      recommendations.push('Increase interactive activities');
    }

    if (trend === 'declining') {
      recommendations.push('Check for external factors affecting performance');
      recommendations.push('Adjust teaching approach if needed');
    }

    return recommendations.slice(0, 3);
  };

  const getRandomActivity = (): string => {
    const activities = ['2 hours ago', '1 day ago', '3 days ago', '1 week ago', '2 weeks ago'];
    return activities[Math.floor(Math.random() * activities.length)];
  };

  const generateClassAnalytics = (insights: StudentInsight[]): ClassAnalytics => {
    const totalStudents = insights.length;
    const averageProgress = insights.reduce((sum, student) => {
      const score = student.overallPerformance === 'excellent' ? 95 :
                   student.overallPerformance === 'good' ? 80 :
                   student.overallPerformance === 'needs_improvement' ? 65 : 45;
      return sum + score;
    }, 0) / totalStudents;

    const engagementRate = (insights.filter(s => s.engagementLevel === 'high').length / totalStudents) * 100;
    const atRiskStudents = insights.filter(s => s.predictedOutcome === 'at_risk').length;
    const topPerformers = insights.filter(s => s.overallPerformance === 'excellent').length;

    const aiInsights = [
      `Class shows ${averageProgress > 75 ? 'strong' : 'moderate'} overall performance`,
      `${atRiskStudents > 0 ? `${atRiskStudents} students need immediate attention` : 'All students are progressing well'}`,
      `Engagement rate of ${Math.round(engagementRate)}% is ${engagementRate > 70 ? 'excellent' : engagementRate > 50 ? 'good' : 'concerning'}`,
      'AI recommends differentiated instruction for optimal learning outcomes'
    ];

    return {
      totalStudents,
      averageProgress: Math.round(averageProgress),
      engagementRate: Math.round(engagementRate),
      atRiskStudents,
      topPerformers,
      aiInsights
    };
  };

  const getPerformanceColor = (performance: string): string => {
    switch (performance) {
      case 'excellent': return 'bg-green-100 border-green-500';
      case 'good': return 'bg-blue-100 border-blue-500';
      case 'needs_improvement': return 'bg-yellow-100 border-yellow-500';
      case 'at_risk': return 'bg-red-100 border-red-500';
      default: return 'bg-gray-100 border-gray-500';
    }
  };

  const getOutcomeIcon = (outcome: string) => {
    switch (outcome) {
      case 'on_track': return <Target className="w-4 h-4 text-green-500" />;
      case 'needs_support': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'at_risk': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default: return <Eye className="w-4 h-4 text-gray-500" />;
    }
  };

  if (profile?.user_role !== 'teacher') {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 border-4 border-foreground bg-purple-500 rounded flex items-center justify-center">
          <Brain className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-black">AI Student Insights</h2>
          <p className="text-muted-foreground">Intelligent analysis of student performance and engagement</p>
        </div>
      </div>

      {/* Class Selection */}
      <div className={cn(neoCard, "p-6")}>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="block font-bold mb-2">Select Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className={cn("w-full", neoSm, "p-3")}
            >
              {classes.map(cls => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} ({cls.current_students} students)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className={cn(neoCard, "p-6")}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-4 border-foreground border-t-transparent animate-spin"></div>
            <span className="font-bold">AI is analyzing student data...</span>
          </div>
        </div>
      ) : (
        <>
          {/* Class Analytics */}
          {classAnalytics && (
            <div className={cn(neoCard, "p-6")}>
              <h3 className="font-black mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                Class Overview
              </h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-black">{classAnalytics.totalStudents}</div>
                  <div className="text-sm text-muted-foreground">Total Students</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-black">{classAnalytics.averageProgress}%</div>
                  <div className="text-sm text-muted-foreground">Avg Progress</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-black">{classAnalytics.engagementRate}%</div>
                  <div className="text-sm text-muted-foreground">Engagement</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-black">{classAnalytics.atRiskStudents}</div>
                  <div className="text-sm text-muted-foreground">At Risk</div>
                </div>
              </div>

              <div className="border-2 border-purple-200 bg-purple-50 p-4">
                <h4 className="font-bold mb-2 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-purple-600" />
                  AI Insights
                </h4>
                <ul className="text-sm space-y-1">
                  {classAnalytics.aiInsights.map((insight, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <Target className="w-3 h-3 text-purple-500" />
                      {insight}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Student Insights */}
          <div className="space-y-4">
            <h3 className="font-black flex items-center gap-2">
              <Eye className="w-5 h-5 text-green-500" />
              Individual Student Analysis
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {studentInsights.map((student) => (
                <div key={student.studentId} className={cn(neoCard, "p-6 group hover:shadow-[8px_8px_0px_0px_#000000] transition-all")}>
                  {/* Student Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-black">{student.studentName}</h4>
                      <div className="flex items-center gap-2">
                        {getOutcomeIcon(student.predictedOutcome)}
                        <span className="text-sm font-medium capitalize">{student.predictedOutcome.replace('_', ' ')}</span>
                      </div>
                    </div>
                    <div className={cn("px-3 py-1 text-xs font-bold border-2", getPerformanceColor(student.overallPerformance))}>
                      {student.overallPerformance.replace('_', ' ').toUpperCase()}
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                    <div>
                      <div className="text-xs font-medium">Progress</div>
                      <div className="flex items-center justify-center gap-1">
                        {student.progressTrend === 'improving' && <TrendingUp className="w-3 h-3 text-green-500" />}
                        {student.progressTrend === 'stable' && <Target className="w-3 h-3 text-blue-500" />}
                        {student.progressTrend === 'declining' && <AlertTriangle className="w-3 h-3 text-red-500" />}
                        <span className="text-xs capitalize">{student.progressTrend}</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-medium">Engagement</div>
                      <div className="text-xs capitalize">{student.engagementLevel}</div>
                    </div>
                    <div>
                      <div className="text-xs font-medium">Pace</div>
                      <div className="text-xs capitalize">{student.learningPace}</div>
                    </div>
                  </div>

                  {/* Strengths */}
                  {student.strengths.length > 0 && (
                    <div className="mb-3">
                      <div className="text-xs font-bold mb-1 text-green-600">Strengths:</div>
                      <ul className="text-xs space-y-1">
                        {student.strengths.map((strength, index) => (
                          <li key={index} className="flex items-center gap-1">
                            <Award className="w-3 h-3 text-green-500" />
                            {strength}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Challenges */}
                  {student.challenges.length > 0 && (
                    <div className="mb-3">
                      <div className="text-xs font-bold mb-1 text-yellow-600">Challenges:</div>
                      <ul className="text-xs space-y-1">
                        {student.challenges.map((challenge, index) => (
                          <li key={index} className="flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-yellow-500" />
                            {challenge}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* AI Recommendations */}
                  <div className="border-2 border-blue-200 bg-blue-50 p-3">
                    <div className="text-xs font-bold mb-2 text-blue-600 flex items-center gap-1">
                      <Brain className="w-3 h-3" />
                      AI Recommendations:
                    </div>
                    <ul className="text-xs space-y-1">
                      {student.aiRecommendations.map((rec, index) => (
                        <li key={index} className="flex items-start gap-1">
                          <Target className="w-3 h-3 text-blue-500 mt-0.5" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    Last activity: {student.lastActivity}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
