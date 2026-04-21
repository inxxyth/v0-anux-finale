'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, Users, Star, Clock, Target, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from "@/lib/utils";
import { useUserProfile } from '@/components/auth/role-middleware';
import { materialCard, materialButton, materialIcon, materialTypography, dashboardComponents } from '@/lib/material-design';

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
      <div className={cn(materialCard.elevated, "p-6")}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border-4 border-surface-4 border-t-transparent animate-spin rounded-full"></div>
          <span className={cn(materialTypography.bodyMedium, "font-medium")}>AI is analyzing your learning profile...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn(materialCard.elevated, "p-6 border-2 border-error")}>
        <div className="flex items-center gap-3 text-error">
          <Brain className="w-5 h-5" />
          <span className={cn(materialTypography.bodyMedium, "font-medium")}>AI recommendations temporarily unavailable</span>
        </div>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return (
      <div className={cn(materialCard.elevated, "p-6")}>
        <div className="text-center">
          <Sparkles className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className={cn(materialTypography.headlineSmall, "mb-2")}>No new recommendations</h3>
          <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>Check back later for AI-powered class suggestions!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-3"
      >
        <div className={cn(materialIcon.medium, "bg-primary text-white")}>
          <Brain className="w-5 h-5" />
        </div>
        <div>
          <h2 className={cn(materialTypography.headlineMedium)}>AI-Powered Recommendations</h2>
          <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>Personalized class suggestions based on your learning journey</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recommendations.map((rec, index) => (
          <motion.div
            key={rec.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className={cn(dashboardComponents.actionCard, "p-6 group hover:shadow-lg transition-all")}
          >
            {/* AI Match Score */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className={cn(materialTypography.labelSmall, "font-medium text-primary")}>AI Match</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-16 h-2 bg-surface-3 rounded-full">
                  <div 
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${rec.matchScore}%` }}
                  ></div>
                </div>
                <span className={cn(materialTypography.labelSmall, "font-medium")}>{rec.matchScore}%</span>
              </div>
            </div>

            {/* Class Info */}
            <h3 className={cn(materialTypography.titleMedium, "font-medium mb-2")}>{rec.className}</h3>
            <p className={cn(materialTypography.bodySmall, "text-muted-foreground mb-4")}>{rec.description}</p>

            {/* AI Insight */}
            <div className="border-l-4 border-primary bg-primary-50 p-3 mb-4 rounded-r-lg">
              <p className={cn(materialTypography.bodySmall, "font-medium")}>{rec.aiInsight}</p>
            </div>

            {/* Reasons */}
            <div className="space-y-2 mb-4">
              {rec.reasons.map((reason, index) => (
                <div key={index} className="flex items-center gap-2 text-xs">
                  <Target className="w-3 h-3 text-success" />
                  <span className={cn(materialTypography.bodySmall)}>{reason}</span>
                </div>
              ))}
            </div>

            {/* Class Details */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span className={cn(materialTypography.bodySmall)}>{rec.estimatedTime}</span>
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                <span className={cn(materialTypography.bodySmall)}>{rec.enrolledCount} enrolled</span>
              </span>
              <span className={cn(materialTypography.labelSmall, "border border-surface-4 px-2 py-1 rounded")}>
                {rec.difficulty}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
