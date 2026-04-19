'use client';

import React, { useState, useEffect } from 'react';
import { Brain, FileText, Target, TrendingUp, Users, Clock, Zap, Lightbulb, CheckCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from "@/lib/utils";
import { useUserProfile } from '@/components/auth/role-middleware';
import { toast } from 'sonner';

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoSm = "border-2 border-foreground shadow-[3px_3px_0_0_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"
const neoBtn = "border-[3px] border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"

interface AssignmentTemplate {
  id: string;
  title: string;
  subject: string;
  type: 'quiz' | 'essay' | 'project' | 'presentation';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  aiGenerated: boolean;
  description: string;
  objectives: string[];
  rubric: string;
  adaptations: string[];
}

interface AIAssignmentSuggestion {
  topic: string;
  description: string;
  learningObjectives: string[];
  assessmentMethods: string[];
  differentiation: string[];
  estimatedDuration: string;
  materials: string[];
}

export function AssignmentCreator() {
  const { profile } = useUserProfile();
  const [templates, setTemplates] = useState<AssignmentTemplate[]>([]);
  const [aiSuggestion, setAiSuggestion] = useState<AIAssignmentSuggestion | null>(null);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [topic, setTopic] = useState('');
  const [assignmentType, setAssignmentType] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [classes, setClasses] = useState<any[]>([]);

  useEffect(() => {
    if (profile?.user_role === 'teacher') {
      fetchClasses();
      generateTemplates();
    }
  }, [profile]);

  const fetchClasses = async () => {
    if (!profile) return;

    try {
      const supabase = createClient();
      const { data } = await supabase
        .from('classes')
        .select('id, name, subject')
        .eq('teacher_id', profile.id)
        .eq('is_active', true);

      setClasses(data || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const generateTemplates = () => {
    const aiTemplates: AssignmentTemplate[] = [
      {
        id: '1',
        title: 'Concept Mastery Quiz',
        subject: 'Mathematics',
        type: 'quiz',
        difficulty: 'Intermediate',
        estimatedTime: '30 minutes',
        aiGenerated: true,
        description: 'AI-generated quiz to assess understanding of key mathematical concepts',
        objectives: [
          'Test problem-solving skills',
          'Evaluate conceptual understanding',
          'Identify knowledge gaps'
        ],
        rubric: 'Points allocated based on accuracy and methodology',
        adaptations: [
          'Extended time for struggling students',
          'Calculator allowed for complex calculations',
          'Visual aids for abstract concepts'
        ]
      },
      {
        id: '2',
        title: 'Critical Analysis Essay',
        subject: 'English',
        type: 'essay',
        difficulty: 'Advanced',
        estimatedTime: '45 minutes',
        aiGenerated: true,
        description: 'AI-guided essay assignment focusing on literary analysis and critical thinking',
        objectives: [
          'Develop analytical writing skills',
          'Practice evidence-based arguments',
          'Enhance literary comprehension'
        ],
        rubric: 'Assessment based on thesis clarity, evidence use, and writing quality',
        adaptations: [
          'Writing prompts for different levels',
          'Graphic organizers for planning',
          'Peer review opportunities'
        ]
      },
      {
        id: '3',
        title: 'Science Investigation Project',
        subject: 'Science',
        type: 'project',
        difficulty: 'Intermediate',
        estimatedTime: '2 weeks',
        aiGenerated: true,
        description: 'AI-designed project exploring scientific concepts through hands-on investigation',
        objectives: [
          'Apply scientific method',
          'Develop research skills',
          'Practice data analysis'
        ],
        rubric: 'Evaluation based on hypothesis, methodology, results, and conclusion',
        adaptations: [
          'Simplified experimental procedures',
          'Group work options',
          'Alternative data collection methods'
        ]
      }
    ];

    setTemplates(aiTemplates);
  };

  const generateAISuggestion = async () => {
    if (!topic || !selectedClass || !assignmentType) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsGenerating(true);
    
    // Simulate AI processing
    setTimeout(() => {
      const suggestion: AIAssignmentSuggestion = {
        topic: topic,
        description: `AI-generated ${assignmentType} assignment focusing on ${topic}`,
        learningObjectives: generateLearningObjectives(topic, assignmentType),
        assessmentMethods: generateAssessmentMethods(assignmentType),
        differentiation: generateDifferentiation(topic, assignmentType),
        estimatedDuration: estimateDuration(assignmentType),
        materials: generateMaterials(topic, assignmentType)
      };

      setAiSuggestion(suggestion);
      setIsGenerating(false);
      toast.success('AI assignment generated successfully!');
    }, 2000);
  };

  const generateLearningObjectives = (topic: string, type: string): string[] => {
    const objectives: { [key: string]: string[] } = {
      quiz: [
        `Demonstrate understanding of ${topic} concepts`,
        `Apply knowledge to solve problems`,
        `Analyze relationships within ${topic}`
      ],
      essay: [
        `Develop critical analysis of ${topic}`,
        `Construct evidence-based arguments`,
        `Synthesize information from multiple sources`
      ],
      project: [
        `Apply theoretical knowledge of ${topic}`,
        `Develop practical skills`,
        `Create original work related to ${topic}`
      ],
      presentation: [
        `Communicate ideas about ${topic} clearly`,
        `Engage audience with compelling content`,
        `Demonstrate mastery of ${topic} concepts`
      ]
    };

    return objectives[type] || objectives.quiz;
  };

  const generateAssessmentMethods = (type: string): string[] => {
    const methods: { [key: string]: string[] } = {
      quiz: ['Multiple choice questions', 'Short answer responses', 'Problem-solving tasks'],
      essay: ['Thesis statement evaluation', 'Evidence quality assessment', 'Writing mechanics'],
      project: ['Process documentation', 'Final product evaluation', 'Presentation of results'],
      presentation: ['Content accuracy', 'Delivery effectiveness', 'Visual aid quality']
    };

    return methods[type] || methods.quiz;
  };

  const generateDifferentiation = (topic: string, type: string): string[] => [
    `Scaffolded instructions for ${topic} beginners`,
    `Extension activities for advanced learners`,
    `Multiple presentation formats`,
    'Flexible grouping options',
    'Varied assessment methods'
  ];

  const estimateDuration = (type: string): string => {
    const durations: { [key: string]: string } = {
      quiz: '20-30 minutes',
      essay: '45-60 minutes',
      project: '1-2 weeks',
      presentation: '10-15 minutes'
    };

    return durations[type] || durations.quiz;
  };

  const generateMaterials = (topic: string, type: string): string[] => {
    const baseMaterials = ['Assignment instructions', 'Rubric guidelines', 'Evaluation criteria'];
    const typeSpecific: { [key: string]: string[] } = {
      quiz: ['Question bank', 'Answer key', 'Calculator policy'],
      essay: ['Writing prompts', 'Source materials', 'Citation guidelines'],
      project: ['Project proposal template', 'Progress tracking sheet', 'Final submission guidelines'],
      presentation: ['Presentation template', 'Speaking guidelines', 'Visual aid requirements']
    };

    return [...baseMaterials, ...(typeSpecific[type] || typeSpecific.quiz)];
  };

  if (profile?.user_role !== 'teacher') {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 border-4 border-foreground bg-green-500 rounded flex items-center justify-center">
          <Brain className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-black">AI Assignment Creator</h2>
          <p className="text-muted-foreground">Generate intelligent assignments with AI assistance</p>
        </div>
      </div>

      {/* AI Generator */}
      <div className={cn(neoCard, "p-6")}>
        <h3 className="font-black mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-500" />
          Generate New Assignment
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block font-bold mb-2">Select Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className={cn("w-full", neoSm, "p-3")}
            >
              <option value="">Choose a class...</option>
              {classes.map(cls => (
                <option key={cls.id} value={cls.id}>{cls.name} - {cls.subject}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold mb-2">Topic</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Quadratic Equations"
              className={cn("w-full", neoSm, "p-3")}
            />
          </div>

          <div>
            <label className="block font-bold mb-2">Assignment Type</label>
            <select
              value={assignmentType}
              onChange={(e) => setAssignmentType(e.target.value)}
              className={cn("w-full", neoSm, "p-3")}
            >
              <option value="">Choose type...</option>
              <option value="quiz">Quiz</option>
              <option value="essay">Essay</option>
              <option value="project">Project</option>
              <option value="presentation">Presentation</option>
            </select>
          </div>
        </div>

        <button
          onClick={generateAISuggestion}
          disabled={isGenerating}
          className={cn(neoBtn, "w-full bg-green-500 text-white disabled:opacity-50")}
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin mr-2"></div>
              AI is generating...
            </>
          ) : (
            <>
              <Lightbulb className="w-4 h-4 mr-2" />
              Generate AI Assignment
            </>
          )}
        </button>

        {/* AI Suggestion Result */}
        {aiSuggestion && (
          <div className="mt-6 border-2 border-green-200 bg-green-50 p-4">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <h4 className="font-black">AI-Generated Assignment Plan</h4>
            </div>

            <div className="space-y-4">
              <div>
                <h5 className="font-bold mb-2">Description</h5>
                <p className="text-sm">{aiSuggestion.description}</p>
              </div>

              <div>
                <h5 className="font-bold mb-2">Learning Objectives</h5>
                <ul className="text-sm space-y-1">
                  {aiSuggestion.learningObjectives.map((obj, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <Target className="w-3 h-3 text-green-500" />
                      {obj}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h5 className="font-bold mb-2">Assessment Methods</h5>
                <ul className="text-sm space-y-1">
                  {aiSuggestion.assessmentMethods.map((method, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <CheckCircle className="w-3 h-3 text-blue-500" />
                      {method}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h5 className="font-bold mb-2">Duration</h5>
                  <p className="text-sm flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    {aiSuggestion.estimatedDuration}
                  </p>
                </div>

                <div>
                  <h5 className="font-bold mb-2">Materials</h5>
                  <ul className="text-sm space-y-1">
                    {aiSuggestion.materials.slice(0, 3).map((material, index) => (
                      <li key={index}>- {material}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* AI Templates */}
      <div>
        <h3 className="font-black mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-500" />
          AI-Generated Templates
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => (
            <div key={template.id} className={cn(neoCard, "p-6 group hover:shadow-[8px_8px_0px_0px_#000000] transition-all")}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-purple-500" />
                  <span className="text-xs font-bold text-purple-600">AI Generated</span>
                </div>
                <span className="border-2 border-foreground px-2 py-1 text-xs font-bold">
                  {template.type}
                </span>
              </div>

              <h4 className="font-black mb-2">{template.title}</h4>
              <p className="text-sm text-muted-foreground mb-4">{template.description}</p>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">Subject:</span>
                  <span>{template.subject}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">Duration:</span>
                  <span>{template.estimatedTime}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">Difficulty:</span>
                  <span className="border-2 border-foreground px-2 py-1 font-bold">
                    {template.difficulty}
                  </span>
                </div>
              </div>

              <button className={cn(neoBtn, "w-full mt-4 text-sm")}>
                Use This Template
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
