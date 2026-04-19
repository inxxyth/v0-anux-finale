'use client';

import React, { useState, useEffect } from 'react';
import { Brain, MessageCircle, Sparkles, BookOpen, Users, Target, Clock, CheckCircle, Zap } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from "@/lib/utils";
import { useUserProfile } from '@/components/auth/role-middleware';
import { toast } from 'sonner';

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoSm = "border-2 border-foreground shadow-[3px_3px_0_0_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"
const neoBtn = "border-[3px] border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"

interface TeachingTip {
  id: string;
  title: string;
  category: 'engagement' | 'assessment' | 'differentiation' | 'technology';
  description: string;
  actionable: string;
  impact: 'high' | 'medium' | 'low';
  timeToImplement: string;
}

interface AIResource {
  id: string;
  title: string;
  type: 'lesson_plan' | 'activity' | 'assessment' | 'presentation';
  subject: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  downloadUrl: string;
  aiGenerated: boolean;
}

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  category?: string;
}

export function TeachingAssistant() {
  const { profile } = useUserProfile();
  const [activeTab, setActiveTab] = useState<'tips' | 'resources' | 'chat'>('tips');
  const [teachingTips, setTeachingTips] = useState<TeachingTip[]>([]);
  const [aiResources, setAiResources] = useState<AIResource[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    if (profile?.user_role === 'teacher') {
      generateTeachingTips();
      generateAIResources();
      initializeChat();
    }
  }, [profile]);

  const generateTeachingTips = () => {
    const tips: TeachingTip[] = [
      {
        id: '1',
        title: 'Interactive Warm-ups',
        category: 'engagement',
        description: 'Start each class with a 3-minute interactive activity to boost engagement',
        actionable: 'Prepare quick polls, think-pair-share, or quick write prompts related to previous lesson',
        impact: 'high',
        timeToImplement: '5 minutes'
      },
      {
        id: '2',
        title: 'Formative Assessment',
        category: 'assessment',
        description: 'Use quick checks for understanding throughout the lesson',
        actionable: 'Implement exit tickets, thumbs up/down, or digital polls every 15 minutes',
        impact: 'high',
        timeToImplement: '10 minutes'
      },
      {
        id: '3',
        title: 'Differentiated Instruction',
        category: 'differentiation',
        description: 'Provide multiple ways for students to engage with content',
        actionable: 'Offer visual, auditory, and kinesthetic options for key activities',
        impact: 'medium',
        timeToImplement: '15 minutes'
      },
      {
        id: '4',
        title: 'Technology Integration',
        category: 'technology',
        description: 'Use digital tools to enhance learning and save time',
        actionable: 'Try one new educational app or platform per month',
        impact: 'medium',
        timeToImplement: '30 minutes'
      },
      {
        id: '5',
        title: 'Student Choice',
        category: 'engagement',
        description: 'Give students options in how they demonstrate learning',
        actionable: 'Offer 2-3 choices for assignments or projects',
        impact: 'high',
        timeToImplement: '20 minutes'
      },
      {
        id: '6',
        title: 'Peer Feedback',
        category: 'assessment',
        description: 'Implement structured peer review activities',
        actionable: 'Create simple rubrics for students to evaluate each other\'s work',
        impact: 'medium',
        timeToImplement: '25 minutes'
      }
    ];

    setTeachingTips(tips);
  };

  const generateAIResources = () => {
    const resources: AIResource[] = [
      {
        id: '1',
        title: 'Adaptive Lesson Plan Template',
        type: 'lesson_plan',
        subject: 'Mathematics',
        difficulty: 'intermediate',
        description: 'AI-generated lesson plan that adapts to student performance in real-time',
        downloadUrl: '#',
        aiGenerated: true
      },
      {
        id: '2',
        title: 'Interactive Quiz Generator',
        type: 'assessment',
        subject: 'Science',
        difficulty: 'beginner',
        description: 'Create engaging quizzes with multiple question types and instant feedback',
        downloadUrl: '#',
        aiGenerated: true
      },
      {
        id: '3',
        title: 'Collaborative Project Framework',
        type: 'activity',
        subject: 'English',
        difficulty: 'advanced',
        description: 'Structured group project template with AI-suggested roles and timelines',
        downloadUrl: '#',
        aiGenerated: true
      },
      {
        id: '4',
        title: 'Visual Presentation Builder',
        type: 'presentation',
        subject: 'History',
        difficulty: 'intermediate',
        description: 'AI-assisted presentation creation with engaging visuals and narratives',
        downloadUrl: '#',
        aiGenerated: true
      }
    ];

    setAiResources(resources);
  };

  const initializeChat = () => {
    const welcomeMessage: ChatMessage = {
      id: '1',
      type: 'assistant',
      content: 'Hello! I\'m your AI Teaching Assistant. I can help you with lesson planning, student engagement strategies, assessment ideas, and classroom management. How can I assist you today?',
      timestamp: new Date(),
      category: 'greeting'
    };

    setChatMessages([welcomeMessage]);
  };

  const sendMessage = async () => {
    if (!currentMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: currentMessage,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setIsGenerating(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = generateAIResponse(currentMessage);
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: aiResponse,
        timestamp: new Date(),
        category: 'advice'
      };

      setChatMessages(prev => [...prev, assistantMessage]);
      setIsGenerating(false);
    }, 1500);
  };

  const generateAIResponse = (message: string): string => {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('engage') || lowerMessage.includes('boring')) {
      return 'I understand you want to increase student engagement! Here are some proven strategies: 1) Use the 10/2 rule - 10 minutes of instruction, 2 minutes of student processing, 2) Incorporate movement breaks every 20 minutes, 3) Use gamification elements like points or badges, 4) Connect content to students\' interests. Would you like me to elaborate on any of these?';
    }
    
    if (lowerMessage.includes('assessment') || lowerMessage.includes('test') || lowerMessage.includes('quiz')) {
      return 'For effective assessment, consider these approaches: 1) Use formative assessments daily (exit tickets, quick polls), 2) Implement project-based assessments for deeper learning, 3) Use self-assessment to build metacognition, 4) Try digital tools for instant feedback. What type of assessment are you planning?';
    }
    
    if (lowerMessage.includes('different') || lowerMessage.includes('struggling') || lowerMessage.includes('help')) {
      return 'Differentiation is key for student success! Try these strategies: 1) Offer choices in how students learn (visual, auditory, kinesthetic), 2) Provide scaffolded support with gradual release, 3) Use flexible grouping strategies, 4) Create extension activities for advanced learners. Which students need the most support?';
    }
    
    if (lowerMessage.includes('technology') || lowerMessage.includes('digital') || lowerMessage.includes('app')) {
      return 'Technology can enhance learning! Consider: 1) Interactive whiteboards for collaborative work, 2) Educational apps like Kahoot! or Quizlet, 3) Video creation tools for student projects, 4) Learning management systems for organization. What subject and grade level are you teaching?';
    }
    
    if (lowerMessage.includes('classroom') || lowerMessage.includes('management') || lowerMessage.includes('behavior')) {
      return 'Effective classroom management starts with clear routines: 1) Establish consistent procedures for transitions, 2) Use positive reinforcement systems, 3) Implement a calm-down corner for emotional regulation, 4) Build relationships through daily check-ins. What specific challenges are you facing?';
    }
    
    return 'That\'s a great question! Based on your teaching context, I\'d recommend focusing on student engagement through interactive activities, using formative assessments to guide instruction, and building positive relationships. Could you tell me more about your specific teaching situation so I can provide more targeted advice?';
  };

  const filteredTips = selectedCategory === 'all' 
    ? teachingTips 
    : teachingTips.filter(tip => tip.category === selectedCategory);

  const getCategoryColor = (category: string): string => {
    switch (category) {
      case 'engagement': return 'bg-green-100 border-green-500';
      case 'assessment': return 'bg-blue-100 border-blue-500';
      case 'differentiation': return 'bg-purple-100 border-purple-500';
      case 'technology': return 'bg-orange-100 border-orange-500';
      default: return 'bg-gray-100 border-gray-500';
    }
  };

  const getImpactColor = (impact: string): string => {
    switch (impact) {
      case 'high': return 'text-green-600';
      case 'medium': return 'text-blue-600';
      case 'low': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  if (profile?.user_role !== 'teacher') {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 border-4 border-foreground bg-orange-500 rounded flex items-center justify-center">
          <Brain className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-black">AI Teaching Assistant</h2>
          <p className="text-muted-foreground">Your intelligent partner for teaching excellence</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('tips')}
          className={cn(
            neoBtn,
            activeTab === 'tips' ? 'bg-primary text-primary-foreground' : 'bg-secondary'
          )}
        >
          <Target className="w-4 h-4 mr-2" />
          Teaching Tips
        </button>
        <button
          onClick={() => setActiveTab('resources')}
          className={cn(
            neoBtn,
            activeTab === 'resources' ? 'bg-primary text-primary-foreground' : 'bg-secondary'
          )}
        >
          <BookOpen className="w-4 h-4 mr-2" />
          AI Resources
        </button>
        <button
          onClick={() => setActiveTab('chat')}
          className={cn(
            neoBtn,
            activeTab === 'chat' ? 'bg-primary text-primary-foreground' : 'bg-secondary'
          )}
        >
          <MessageCircle className="w-4 h-4 mr-2" />
          AI Chat
        </button>
      </div>

      {/* Teaching Tips */}
      {activeTab === 'tips' && (
        <div className="space-y-6">
          {/* Category Filter */}
          <div className={cn(neoCard, "p-4")}>
            <div className="flex items-center gap-4">
              <span className="font-bold">Filter by category:</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={cn(
                    neoBtn,
                    "text-sm px-3 py-1",
                    selectedCategory === 'all' ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                  )}
                >
                  All
                </button>
                <button
                  onClick={() => setSelectedCategory('engagement')}
                  className={cn(
                    neoBtn,
                    "text-sm px-3 py-1",
                    selectedCategory === 'engagement' ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                  )}
                >
                  Engagement
                </button>
                <button
                  onClick={() => setSelectedCategory('assessment')}
                  className={cn(
                    neoBtn,
                    "text-sm px-3 py-1",
                    selectedCategory === 'assessment' ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                  )}
                >
                  Assessment
                </button>
                <button
                  onClick={() => setSelectedCategory('differentiation')}
                  className={cn(
                    neoBtn,
                    "text-sm px-3 py-1",
                    selectedCategory === 'differentiation' ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                  )}
                >
                  Differentiation
                </button>
                <button
                  onClick={() => setSelectedCategory('technology')}
                  className={cn(
                    neoBtn,
                    "text-sm px-3 py-1",
                    selectedCategory === 'technology' ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                  )}
                >
                  Technology
                </button>
              </div>
            </div>
          </div>

          {/* Tips Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredTips.map((tip) => (
              <div key={tip.id} className={cn(neoCard, "p-6 group hover:shadow-[8px_8px_0px_0px_#000000] transition-all")}>
                <div className="flex items-center justify-between mb-4">
                  <div className={cn("px-3 py-1 text-xs font-bold border-2", getCategoryColor(tip.category))}>
                    {tip.category.toUpperCase()}
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-yellow-500" />
                    <span className={cn("text-sm font-bold", getImpactColor(tip.impact))}>
                      {tip.impact} impact
                    </span>
                  </div>
                </div>

                <h3 className="font-black mb-2">{tip.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">{tip.description}</p>

                <div className="border-2 border-blue-200 bg-blue-50 p-3 mb-4">
                  <h4 className="font-bold text-sm mb-1">How to implement:</h4>
                  <p className="text-sm">{tip.actionable}</p>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {tip.timeToImplement}
                  </span>
                  <button className={cn(neoBtn, "text-xs px-3 py-1")}>
                    Try This
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Resources */}
      {activeTab === 'resources' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {aiResources.map((resource) => (
            <div key={resource.id} className={cn(neoCard, "p-6 group hover:shadow-[8px_8px_0px_0px_#000000] transition-all")}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-500" />
                  <span className="text-xs font-bold text-purple-600">AI GENERATED</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="border-2 border-foreground px-2 py-1 text-xs font-bold">
                    {resource.type}
                  </span>
                  <span className="border-2 border-foreground px-2 py-1 text-xs font-bold capitalize">
                    {resource.difficulty}
                  </span>
                </div>
              </div>

              <h3 className="font-black mb-2">{resource.title}</h3>
              <p className="text-sm text-muted-foreground mb-2">{resource.description}</p>
              <div className="text-xs text-muted-foreground mb-4">Subject: {resource.subject}</div>

              <div className="flex gap-2">
                <button className={cn(neoBtn, "flex-1 text-sm")}>
                  <BookOpen className="w-4 h-4 mr-2" />
                  Preview
                </button>
                <button className={cn(neoBtn, "flex-1 text-sm bg-green-500 text-white")}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Chat */}
      {activeTab === 'chat' && (
        <div className={cn(neoCard, "p-6")}>
          <div className="flex items-center gap-2 mb-4">
            <MessageCircle className="w-5 h-5 text-blue-500" />
            <h3 className="font-black">AI Teaching Assistant Chat</h3>
          </div>

          {/* Chat Messages */}
          <div className="border-2 border-foreground bg-secondary/30 p-4 h-96 overflow-y-auto mb-4">
            {chatMessages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "mb-4 p-3 rounded",
                  message.type === 'user' 
                    ? "bg-primary text-primary-foreground ml-8" 
                    : "bg-background border-2 border-foreground mr-8"
                )}
              >
                <div className="flex items-start gap-2">
                  {message.type === 'assistant' && <Brain className="w-4 h-4 mt-1 text-purple-500" />}
                  <div className="flex-1">
                    <p className="text-sm">{message.content}</p>
                    <div className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {isGenerating && (
              <div className="bg-background border-2 border-foreground p-3 mr-8">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-purple-500" />
                  <div className="w-4 h-4 border-2 border-foreground border-t-transparent animate-spin"></div>
                  <span className="text-sm">AI is thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Chat Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={currentMessage}
              onChange={(e) => setCurrentMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Ask me anything about teaching..."
              className={cn("flex-1", neoSm, "p-3")}
            />
            <button
              onClick={sendMessage}
              disabled={isGenerating || !currentMessage.trim()}
              className={cn(neoBtn, "bg-blue-500 text-white disabled:opacity-50")}
            >
              <MessageCircle className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Suggestions */}
          <div className="mt-4">
            <div className="text-sm font-bold mb-2">Quick questions:</div>
            <div className="flex flex-wrap gap-2">
              {['How can I increase engagement?', 'Best assessment practices?', 'Differentiation strategies?', 'Classroom management tips?'].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setCurrentMessage(suggestion)}
                  className={cn(neoBtn, "text-xs px-3 py-1 bg-secondary")}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
