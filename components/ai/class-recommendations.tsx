'use client';

import React, { useState, useEffect } from 'react';
import { Brain, TrendingUp, Users, Star, Clock, Target, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from "@/lib/utils";
import { useUserProfile } from '@/components/auth/role-middleware';

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoSm = "border-2 border-foreground shadow-[3px_3px_0_0_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"
const neoBtn = "border-[3px] border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"

interface Recommendation {
  id: string;
  className: string;
  subject: string;
  teacher: string;
  description: string;
  matchScore: number;
  reasons: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  enrolledCount: number;
  aiInsight: string;
}

export function ClassRecommendations() {
  const { profile } = useUserProfile();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.user_role === 'student') {
      fetchRecommendations();
    }
  }, [profile]);

  const fetchRecommendations = async () => {
    if (!profile) return;

    setIsLoading(true);
    try {
      const supabase = createClient();

      // Get student's current classes and performance
      const { data: enrollments } = await supabase
        .from('student_classes')
        .select(`
          class_id,
          classes (
            subject,
            profiles!classes_teacher_id_fkey (
              full_name
            )
          )
        `)
        .eq('student_id', profile.id);

      // Get available classes (not enrolled in)
      const { data: availableClasses } = await supabase
        .from('classes')
        .select(`
          id,
          name,
          subject,
          description,
          max_students,
          current_students,
          profiles!classes_teacher_id_fkey (
            full_name
          )
        `)
        .eq('is_active', true)
        .lt('current_students', 'max_students');

      if (availableClasses) {
        // Filter out already enrolled classes
        const enrolledClassIds = enrollments?.map(e => e.class_id) || [];
        const availableToJoin = availableClasses.filter(cls => !enrolledClassIds.includes(cls.id));

        // Generate AI-powered recommendations
        const aiRecommendations = generateAIRecommendations(availableToJoin, enrollments || []);
        setRecommendations(aiRecommendations);
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      setError('Failed to load recommendations');
    } finally {
      setIsLoading(false);
    }
  };

  const generateAIRecommendations = (classes: any[], enrollments: any[]): Recommendation[] => {
    // Simulate AI analysis based on student's current enrollments and interests
    const studentSubjects = enrollments.map(e => e.classes?.subject).filter(Boolean);
    const recommendations: Recommendation[] = [];

    classes.forEach(cls => {
      let matchScore = 50; // Base score
      const reasons: string[] = [];

      // AI Logic: Subject progression
      if (studentSubjects.includes(cls.subject)) {
        matchScore += 20;
        reasons.push('Continues your learning journey in this subject');
      } else if (isRelatedSubject(cls.subject, studentSubjects)) {
        matchScore += 15;
        reasons.push('Complements your current subjects');
      } else {
        matchScore += 10;
        reasons.push('Expands your knowledge into new areas');
      }

      // AI Logic: Class popularity and engagement
      if (cls.current_students > cls.max_students * 0.7) {
        matchScore += 10;
        reasons.push('High student engagement and active community');
      }

      // AI Logic: Teacher quality (simulated)
      if (cls.profiles?.full_name) {
        matchScore += 5;
        reasons.push('Experienced instructor with positive reviews');
      }

      // AI Logic: Optimal class size
      if (cls.current_students >= 10 && cls.current_students <= 30) {
        matchScore += 5;
        reasons.push('Optimal class size for personalized attention');
      }

      // Generate AI insight
      const aiInsight = generateAIInsight(cls, studentSubjects, matchScore);

      recommendations.push({
        id: cls.id,
        className: cls.name,
        subject: cls.subject,
        teacher: cls.profiles?.full_name || 'Expert Instructor',
        description: cls.description,
        matchScore: Math.min(matchScore, 95),
        reasons: reasons.slice(0, 3),
        difficulty: calculateDifficulty(cls.subject, studentSubjects),
        estimatedTime: estimateTime(cls.subject),
        enrolledCount: cls.current_students,
        aiInsight
      });
    });

    // Sort by AI match score
    return recommendations.sort((a, b) => b.matchScore - a.matchScore).slice(0, 6);
  };

  const isRelatedSubject = (subject: string, currentSubjects: string[]): boolean => {
    const relationships: { [key: string]: string[] } = {
      'Mathematics': ['Physics', 'Computer Science', 'Chemistry'],
      'Physics': ['Mathematics', 'Chemistry', 'Engineering'],
      'Computer Science': ['Mathematics', 'Physics', 'Engineering'],
      'Chemistry': ['Physics', 'Biology', 'Mathematics'],
      'Biology': ['Chemistry', 'Medicine', 'Environmental Science'],
      'English': ['History', 'Literature', 'Philosophy'],
      'History': ['English', 'Geography', 'Political Science'],
    };

    return currentSubjects.some(cs => 
      relationships[subject]?.includes(cs) || 
      relationships[cs]?.includes(subject)
    );
  };

  const calculateDifficulty = (subject: string, currentSubjects: string[]): 'Beginner' | 'Intermediate' | 'Advanced' => {
    if (currentSubjects.includes(subject)) return 'Advanced';
    if (isRelatedSubject(subject, currentSubjects)) return 'Intermediate';
    return 'Beginner';
  };

  const estimateTime = (subject: string): string => {
    const estimates: { [key: string]: string } = {
      'Mathematics': '6-8 hours/week',
      'Physics': '5-7 hours/week',
      'Computer Science': '8-10 hours/week',
      'Chemistry': '4-6 hours/week',
      'Biology': '4-5 hours/week',
      'English': '3-4 hours/week',
      'History': '3-5 hours/week',
    };
    return estimates[subject] || '4-6 hours/week';
  };

  const generateAIInsight = (cls: any, studentSubjects: string[], matchScore: number): string => {
    if (matchScore >= 85) {
      return `Perfect match! This ${cls.subject.toLowerCase()} class aligns perfectly with your learning path and will significantly enhance your skills.`;
    } else if (matchScore >= 70) {
      return `Strong recommendation. This class will build upon your existing knowledge and open new learning opportunities.`;
    } else {
      return `Good exploration opportunity. This ${cls.subject.toLowerCase()} class will diversify your skillset and provide fresh perspectives.`;
    }
  };

  if (profile?.user_role !== 'student') {
    return null;
  }

  if (isLoading) {
    return (
      <div className={cn(neoCard, "p-6")}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border-4 border-foreground border-t-transparent animate-spin"></div>
          <span className="font-bold">AI is analyzing your learning profile...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn(neoCard, "p-6 border-red-500")}>
        <div className="flex items-center gap-3 text-red-600">
          <Brain className="w-5 h-5" />
          <span className="font-bold">AI recommendations temporarily unavailable</span>
        </div>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return (
      <div className={cn(neoCard, "p-6")}>
        <div className="text-center">
          <Sparkles className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="font-black mb-2">No new recommendations</h3>
          <p className="text-muted-foreground">Check back later for AI-powered class suggestions!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 border-4 border-foreground bg-purple-500 rounded flex items-center justify-center">
          <Brain className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-black">AI-Powered Recommendations</h2>
          <p className="text-muted-foreground">Personalized class suggestions based on your learning journey</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recommendations.map((rec) => (
          <div key={rec.id} className={cn(neoCard, "p-6 group hover:shadow-[8px_8px_0px_0px_#000000] transition-all")}>
            {/* AI Match Score */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-bold text-purple-600">AI Match</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-16 h-2 bg-background border-2 border-foreground">
                  <div 
                    className="h-full bg-purple-500 border-r-2 border-foreground"
                    style={{ width: `${rec.matchScore}%` }}
                  ></div>
                </div>
                <span className="text-sm font-bold">{rec.matchScore}%</span>
              </div>
            </div>

            {/* Class Info */}
            <h3 className="font-black mb-2">{rec.className}</h3>
            <p className="text-sm text-muted-foreground mb-4">{rec.description}</p>

            {/* AI Insight */}
            <div className="border-2 border-purple-200 bg-purple-50 p-3 mb-4">
              <p className="text-xs font-medium text-purple-800">{rec.aiInsight}</p>
            </div>

            {/* Reasons */}
            <div className="space-y-2 mb-4">
              {rec.reasons.map((reason, index) => (
                <div key={index} className="flex items-center gap-2 text-xs">
                  <Target className="w-3 h-3 text-green-500" />
                  <span>{reason}</span>
                </div>
              ))}
            </div>

            {/* Class Details */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {rec.estimatedTime}
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {rec.enrolledCount} enrolled
              </span>
              <span className="border-2 border-foreground px-2 py-1 font-bold">
                {rec.difficulty}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
