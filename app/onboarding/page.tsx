"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  GraduationCap, 
  Loader2, 
  ChevronRight, 
  ChevronLeft,
  Eye,
  BookOpen,
  Headphones,
  Hand,
  Puzzle,
  Users,
  Sparkles,
  Shield,
  Cloud,
  CheckCircle
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { materialCard, materialButton, materialIcon, materialTypography } from "@/lib/material-design"

// Curriculum options with descriptions
const CURRICULA = [
  { id: "cbse", name: "CBSE", description: "Central Board of Secondary Education (India)", flag: "IN" },
  { id: "icse", name: "ICSE", description: "Indian Certificate of Secondary Education", flag: "IN" },
  { id: "igcse", name: "IGCSE", description: "Cambridge International Curriculum", flag: "GB" },
  { id: "ib", name: "IB", description: "International Baccalaureate", flag: "INT" },
  { id: "edexcel", name: "Edexcel", description: "Pearson Edexcel UK Curriculum", flag: "GB" },
  { id: "state", name: "State Board", description: "Regional State Board Curriculum", flag: "IN" },
  { id: "common-core", name: "Common Core", description: "American Common Core Standards", flag: "US" },
  { id: "other", name: "Other", description: "Other curriculum or self-study", flag: "INT" },
]

// Grade levels
const GRADES = [
  "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6",
  "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12",
  "Undergraduate", "Postgraduate"
]

// Learning styles with icons
const LEARNING_STYLES = [
  { id: "visual", name: "Visual", description: "Diagrams, videos, charts", icon: Eye },
  { id: "reading", name: "Reading/Writing", description: "Notes, articles, lists", icon: BookOpen },
  { id: "audio", name: "Audio/Verbal", description: "Lectures, discussions", icon: Headphones },
  { id: "hands-on", name: "Hands-on Practice", description: "Experiments, projects", icon: Hand },
  { id: "problem-solving", name: "Problem Solving", description: "Puzzles, challenges", icon: Puzzle },
  { id: "discussion", name: "Discussion", description: "Teaching & debating", icon: Users },
]

// Common subjects for autocomplete
const COMMON_SUBJECTS = [
  "Mathematics", "Physics", "Chemistry", "Biology", "English", "History",
  "Geography", "Computer Science", "Economics", "Business Studies",
  "Political Science", "Psychology", "Sociology", "Art", "Music",
  "Physical Education", "Foreign Languages", "Literature"
]

interface OnboardingData {
  preferredName: string
  curriculum: string
  grade: string
  learningStyles: string[]
  focusSpan: number
  studyStyle: number
  challengePref: number
  favSubjects: string[]
  weakSubjects: string[]
  googleClassroomSync?: boolean
  aiGuardrailMode?: 'direct' | 'hints'
  syllabusFile?: File | null
}

const STORAGE_KEY = "anux_onboarding_progress"

export default function OnboardingPage() {
  const router = useRouter()
  const [userRole, setUserRole] = useState<'student' | 'teacher' | null>(null)
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [data, setData] = useState<OnboardingData>({
    preferredName: "",
    curriculum: "",
    grade: "",
    learningStyles: [],
    focusSpan: 3,
    studyStyle: 3,
    challengePref: 3,
    favSubjects: [],
    weakSubjects: [],
    googleClassroomSync: false,
    aiGuardrailMode: 'hints',
    syllabusFile: null,
  })
  const [favInput, setFavInput] = useState("")
  const [weakInput, setWeakInput] = useState("")
  const [showFavSuggestions, setShowFavSuggestions] = useState(false)
  const [showWeakSuggestions, setShowWeakSuggestions] = useState(false)

  // Load saved progress from localStorage and detect user role
  useEffect(() => {
    const init = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('user_role, onboarding_completed')
          .eq('id', user.id)
          .single()
        
        if (profile) {
          setUserRole(profile.user_role)
          
          // If already completed onboarding, redirect to dashboard
          if (profile.onboarding_completed) {
            router.push('/dashboard')
            return
          }
        }
      }
      
      // Load saved progress from localStorage
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          if (parsed.data) {
            setData(parsed.data)
          }
          if (parsed.step) {
            setCurrentStep(parsed.step)
          }
        } catch {
          // Ignore parse errors
        }
      }
    }
    
    init()
  }, [router])

  // Save progress to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, step: currentStep }))
  }, [data, currentStep])

  const updateData = (updates: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...updates }))
  }

  const getTotalSteps = () => {
    return userRole === 'teacher' ? 4 : 7
  }

  const canContinue = () => {
    if (userRole === 'teacher') {
      switch (currentStep) {
        case 1: return data.preferredName.trim().length > 0
        case 2: return true // Google Classroom sync is optional
        case 3: return true // AI guardrail has default value
        default: return true
      }
    } else {
      switch (currentStep) {
        case 1: return data.preferredName.trim().length > 0
        case 2: return data.curriculum.length > 0
        case 3: return data.grade.length > 0
        case 4: return true // Optional step
        case 5: return true // Syllabus upload is optional
        case 6: return true // Optional step
        default: return true
      }
    }
  }

  const handleNext = () => {
    const totalSteps = getTotalSteps()
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1)
    } else {
      handleComplete()
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1)
    }
  }

  const handleSkip = () => {
    const totalSteps = getTotalSteps()
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1)
    } else {
      handleComplete()
    }
  }

  const handleComplete = async () => {
    setIsSaving(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push("/auth/login")
        return
      }

      const updateData: any = {
        preferred_name: data.preferredName,
        onboarding_completed: true,
        updated_at: new Date().toISOString(),
      }

      if (userRole === 'student') {
        updateData.curriculum = data.curriculum
        updateData.grade = data.grade
        updateData.learning_styles = data.learningStyles
        updateData.focus_span = data.focusSpan
        updateData.study_style = data.studyStyle
        updateData.challenge_pref = data.challengePref
        updateData.fav_subjects = data.favSubjects
        updateData.weak_subjects = data.weakSubjects
      } else if (userRole === 'teacher') {
        updateData.google_classroom_sync = data.googleClassroomSync
        updateData.ai_guardrail_mode = data.aiGuardrailMode
      }

      const { error } = await supabase
        .from("profiles")
        .update(updateData)
        .eq("id", user.id)

      if (error) {
        console.error("[v0] Error saving onboarding data:", error)
        // Still redirect even if save fails - can retry later
      }

      await fetch("/api/auth/sync-intelligence", { method: "POST" }).catch(() => {})

      // Clear localStorage
      localStorage.removeItem(STORAGE_KEY)
      
      // Redirect to dashboard
      router.push("/dashboard")
    } catch (err) {
      console.error("[v0] Onboarding error:", err)
      router.push("/dashboard")
    } finally {
      setIsSaving(false)
    }
  }

  const toggleLearningStyle = (styleId: string) => {
    setData(prev => ({
      ...prev,
      learningStyles: prev.learningStyles.includes(styleId)
        ? prev.learningStyles.filter(s => s !== styleId)
        : [...prev.learningStyles, styleId]
    }))
  }

  const addSubject = (type: "fav" | "weak", subject: string) => {
    const trimmed = subject.trim()
    if (!trimmed) return
    
    if (type === "fav" && !data.favSubjects.includes(trimmed)) {
      updateData({ favSubjects: [...data.favSubjects, trimmed] })
      setFavInput("")
    } else if (type === "weak" && !data.weakSubjects.includes(trimmed)) {
      updateData({ weakSubjects: [...data.weakSubjects, trimmed] })
      setWeakInput("")
    }
    setShowFavSuggestions(false)
    setShowWeakSuggestions(false)
  }

  const removeSubject = (type: "fav" | "weak", subject: string) => {
    if (type === "fav") {
      updateData({ favSubjects: data.favSubjects.filter(s => s !== subject) })
    } else {
      updateData({ weakSubjects: data.weakSubjects.filter(s => s !== subject) })
    }
  }

  const filteredSuggestions = (input: string, existing: string[]) => {
    if (!input.trim()) return []
    return COMMON_SUBJECTS
      .filter(s => 
        s.toLowerCase().includes(input.toLowerCase()) && 
        !existing.includes(s)
      )
      .slice(0, 5)
  }

  if (!userRole || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className={cn(materialTypography.bodyLarge, "font-medium")}>Setting up your experience...</span>
          </div>
        </div>
      </div>
    );
  }

  const totalSteps = getTotalSteps()

  return (
    <div className="min-h-screen bg-background">
      {/* Header with logo */}
      <header className="border-b-2 border-border bg-background p-4">
        <div className="mx-auto flex max-w-4xl items-center gap-2">
          <div className={cn(materialIcon.medium, "bg-primary text-white")}>
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className={cn(materialTypography.titleLarge, "font-bold")}>Anux Learning</span>
        </div>
      </header>

      {/* Progress bar */}
      <div className="border-b-2 border-border bg-secondary/30 px-4 py-3">
        <div className="mx-auto max-w-4xl">
          <div className="mb-2 flex items-center justify-between text-sm font-medium">
            <span>Step {currentStep} of {totalSteps}</span>
            <span>{Math.round((currentStep / totalSteps) * 100)}% complete</span>
          </div>
          <div className="flex gap-2">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i + 1}
                className={cn(
                  "h-3 flex-1 border-2 border-border transition-colors",
                  i + 1 <= currentStep ? "bg-primary" : "bg-background"
                )}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className={cn(materialCard.elevated, "p-6 md:p-8")}>
          <AnimatePresence mode="wait">
            {/* Step 1: Welcome */}
            {currentStep === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className={cn(materialIcon.large, "bg-primary text-white mx-auto mb-4")}>
                    <Sparkles className="h-10 w-10" />
                  </div>
                  <h1 className={cn(materialTypography.headlineLarge)}>
                    {userRole === 'teacher' ? 'Welcome, Educator!' : 'Welcome to Anux!'}
                  </h1>
                  <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-2")}>
                    {userRole === 'teacher' 
                      ? 'Set up your classroom and AI teaching assistant'
                      : 'Let\'s personalize your learning experience'
                    }
                  </p>
                </div>

                <div className="mx-auto max-w-md space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="preferredName" className={cn(materialTypography.labelMedium)}>
                      What should we call you?
                    </Label>
                    <Input
                      id="preferredName"
                      type="text"
                      placeholder="Enter your preferred name"
                      value={data.preferredName}
                      onChange={(e) => updateData({ preferredName: e.target.value })}
                      className="h-12 border-2 border-border bg-background text-lg"
                      autoFocus
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Teacher Step 2: Google Classroom Sync */}
            {userRole === 'teacher' && currentStep === 2 && (
              <motion.div
                key="teacher-step-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className={cn(materialIcon.large, "bg-primary text-white mx-auto mb-4")}>
                    <Cloud className="h-10 w-10" />
                  </div>
                  <h1 className={cn(materialTypography.headlineLarge)}>Google Classroom Sync</h1>
                  <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-2")}>
                    Sync your classes to start tracking student progress instantly
                  </p>
                </div>

                <div className="mx-auto max-w-md space-y-4">
                  <div className={cn(materialCard.outlined, "p-6 text-center")}>
                    <Button
                      onClick={() => updateData({ googleClassroomSync: true })}
                      className={cn(materialButton.contained, "w-full flex items-center justify-center gap-2")}
                    >
                      <Cloud className="w-5 h-5" />
                      Connect Google Classroom
                    </Button>
                    <p className={cn(materialTypography.bodySmall, "text-muted-foreground mt-3")}>
                      Optional - you can add classes manually later
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Teacher Step 3: AI Guardrails */}
            {userRole === 'teacher' && currentStep === 3 && (
              <motion.div
                key="teacher-step-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className={cn(materialIcon.large, "bg-primary text-white mx-auto mb-4")}>
                    <Shield className="h-10 w-10" />
                  </div>
                  <h1 className={cn(materialTypography.headlineLarge)}>AI Guardrails</h1>
                  <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-2")}>
                    Control how the AI assists your students
                  </p>
                </div>

                <div className="mx-auto max-w-md space-y-4">
                  <div className="space-y-4">
                    <button
                      onClick={() => updateData({ aiGuardrailMode: 'hints' })}
                      className={cn(
                        "w-full p-6 border-2 border-border rounded-lg text-left transition-all",
                        data.aiGuardrailMode === 'hints' 
                          ? "border-primary bg-primary/5" 
                          : "hover:bg-secondary"
                      )}
                    >
                      <div className="flex items-start gap-4">
                        <div className={cn(materialIcon.medium, data.aiGuardrailMode === 'hints' ? "bg-primary text-white" : "bg-secondary")}>
                          <Shield className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className={cn(materialTypography.titleMedium, "font-medium mb-1")}>Hints Only</h3>
                          <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                            AI provides guidance and hints, not direct answers. Best for learning.
                          </p>
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => updateData({ aiGuardrailMode: 'direct' })}
                      className={cn(
                        "w-full p-6 border-2 border-border rounded-lg text-left transition-all",
                        data.aiGuardrailMode === 'direct' 
                          ? "border-primary bg-primary/5" 
                          : "hover:bg-secondary"
                      )}
                    >
                      <div className="flex items-start gap-4">
                        <div className={cn(materialIcon.medium, data.aiGuardrailMode === 'direct' ? "bg-primary text-white" : "bg-secondary")}>
                          <CheckCircle className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className={cn(materialTypography.titleMedium, "font-medium mb-1")}>Direct Answers</h3>
                          <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                            AI provides full answers. Best for review and homework help.
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Teacher Step 4: Student Overview */}
            {userRole === 'teacher' && currentStep === 4 && (
              <motion.div
                key="teacher-step-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className={cn(materialIcon.large, "bg-primary text-white mx-auto mb-4")}>
                    <Users className="h-10 w-10" />
                  </div>
                  <h1 className={cn(materialTypography.headlineLarge)}>Your Intelligence Classroom</h1>
                  <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-2")}>
                    Student AI brains will appear here as they join your classes
                  </p>
                </div>

                <div className="mx-auto max-w-md space-y-4">
                  <div className={cn(materialCard.outlined, "p-6 text-center")}>
                    <div className="flex items-center justify-center mb-4">
                      <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                    </div>
                    <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>
                      Connect your classroom to see student intelligence profiles
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Student Step 2: Curriculum */}
            {userRole === 'student' && currentStep === 2 && (
              <motion.div
                key="student-step-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <h1 className={cn(materialTypography.headlineLarge)}>Select Your Curriculum</h1>
                  <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-2")}>
                    This helps us tailor content to your educational system
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {CURRICULA.map((curr) => (
                    <button
                      key={curr.id}
                      onClick={() => updateData({ curriculum: curr.id })}
                      className={cn(
                        "flex flex-col items-start gap-2 border-2 border-border p-4 text-left transition-all rounded-lg",
                        data.curriculum === curr.id
                          ? "border-primary bg-primary/5"
                          : "hover:bg-secondary"
                      )}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className={cn(materialTypography.titleMedium, "font-medium")}>{curr.name}</span>
                        <span className={cn(
                          "border-2 px-2 py-0.5 text-xs font-medium",
                          data.curriculum === curr.id 
                            ? "border-primary" 
                            : "border-border"
                        )}>
                          {curr.flag}
                        </span>
                      </div>
                      <span className={cn(
                        materialTypography.bodySmall,
                        data.curriculum === curr.id 
                          ? "text-foreground" 
                          : "text-muted-foreground"
                      )}>
                        {curr.description}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Student Step 3: Grade */}
            {userRole === 'student' && currentStep === 3 && (
              <motion.div
                key="student-step-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <h1 className={cn(materialTypography.headlineLarge)}>What grade are you in?</h1>
                  <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-2")}>
                    Select your current academic level
                  </p>
                </div>

                <div className="overflow-x-auto pb-2">
                  <div className="flex flex-wrap justify-center gap-3">
                    {GRADES.map((grade) => (
                      <button
                        key={grade}
                        onClick={() => updateData({ grade })}
                        className={cn(
                          "border-2 border-border px-4 py-2 font-medium transition-all whitespace-nowrap rounded-lg",
                          data.grade === grade
                            ? "border-primary bg-primary text-primary-foreground"
                            : "hover:bg-secondary"
                        )}
                      >
                        {grade}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Student Step 4: Learning Styles */}
            {userRole === 'student' && currentStep === 4 && (
              <motion.div
                key="student-step-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <h1 className={cn(materialTypography.headlineLarge)}>How do you learn best?</h1>
                  <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-2")}>
                    Select all that apply - this helps our AI tutor adapt to you
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {LEARNING_STYLES.map((style) => {
                    const Icon = style.icon
                    const isSelected = data.learningStyles.includes(style.id)
                    return (
                      <button
                        key={style.id}
                        onClick={() => toggleLearningStyle(style.id)}
                        className={cn(
                          "flex flex-col items-center gap-3 border-2 border-border p-6 transition-all rounded-lg",
                          isSelected
                            ? "border-primary bg-primary/5"
                            : "hover:bg-secondary"
                        )}
                      >
                        <div className={cn(
                          "flex h-14 w-14 items-center justify-center border-2 rounded-lg",
                          isSelected 
                            ? "border-primary bg-primary/20" 
                            : "border-border bg-secondary"
                        )}>
                          <Icon className="h-7 w-7" />
                        </div>
                        <div className="text-center">
                          <span className={cn(materialTypography.titleMedium, "block font-medium")}>{style.name}</span>
                          <span className={cn(
                            materialTypography.bodySmall,
                            isSelected ? "text-foreground" : "text-muted-foreground"
                          )}>
                            {style.description}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {data.learningStyles.length > 0 && (
                  <p className={cn(materialTypography.bodySmall, "text-center text-muted-foreground")}>
                    Selected: {data.learningStyles.length} style{data.learningStyles.length !== 1 ? "s" : ""}
                  </p>
                )}
              </motion.div>
            )}

            {/* Student Step 5: Syllabus Upload */}
            {userRole === 'student' && currentStep === 5 && (
              <motion.div
                key="student-step-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className={cn(materialIcon.large, "bg-primary text-white mx-auto mb-4")}>
                    <BookOpen className="h-10 w-10" />
                  </div>
                  <h1 className={cn(materialTypography.headlineLarge)}>Upload Your Syllabus</h1>
                  <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-2")}>
                    Help us understand your curriculum for personalized learning
                  </p>
                </div>

                <div className="mx-auto max-w-md space-y-4">
                  <div className={cn(materialCard.outlined, "p-6 text-center")}>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          updateData({ syllabusFile: e.target.files[0] })
                        }
                      }}
                      className="hidden"
                      id="syllabus-upload"
                    />
                    <label
                      htmlFor="syllabus-upload"
                      className={cn(
                        materialButton.outlined,
                        "cursor-pointer flex items-center justify-center gap-2"
                      )}
                    >
                      <BookOpen className="w-5 h-5" />
                      {data.syllabusFile ? data.syllabusFile.name : "Choose Syllabus File"}
                    </label>
                    <p className={cn(materialTypography.bodySmall, "text-muted-foreground mt-3")}>
                      Optional - PDF, DOC, DOCX, or TXT
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Student Step 6: Preferences & Subjects */}
            {userRole === 'student' && currentStep === 6 && (
              <motion.div
                key="student-step-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                <div className="text-center">
                  <h1 className={cn(materialTypography.headlineLarge)}>Tell us about yourself</h1>
                  <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-2")}>
                    Fine-tune your learning experience
                  </p>
                </div>

                {/* Sliders */}
                <div className="space-y-6">
                  {/* Focus Span */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className={cn(materialTypography.labelMedium)}>Focus Span</Label>
                      <span className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                        {data.focusSpan <= 2 ? "Short bursts" : data.focusSpan >= 4 ? "Long sessions" : "Moderate"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-2xl" title="Short focus span">🦋</span>
                      <div className="flex flex-1 gap-2">
                        {[1, 2, 3, 4, 5].map((val) => (
                          <button
                            key={val}
                            onClick={() => updateData({ focusSpan: val })}
                            className={cn(
                              "h-10 flex-1 border-2 border-border transition-all rounded",
                              data.focusSpan >= val
                                ? "bg-primary"
                                : "bg-secondary"
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-2xl" title="Long focus span">🦁</span>
                    </div>
                  </div>

                  {/* Study Style */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className={cn(materialTypography.labelMedium)}>Study Style</Label>
                      <span className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                        {data.studyStyle <= 2 ? "Flexible" : data.studyStyle >= 4 ? "Structured" : "Balanced"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-2xl" title="Go with the flow">🌊</span>
                      <div className="flex flex-1 gap-2">
                        {[1, 2, 3, 4, 5].map((val) => (
                          <button
                            key={val}
                            onClick={() => updateData({ studyStyle: val })}
                            className={cn(
                              "h-10 flex-1 border-2 border-border transition-all rounded",
                              data.studyStyle >= val
                                ? "bg-accent"
                                : "bg-secondary"
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-2xl" title="Strict planner">📋</span>
                    </div>
                  </div>

                  {/* Challenge Preference */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className={cn(materialTypography.labelMedium)}>Challenge Preference</Label>
                      <span className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                        {data.challengePref <= 2 ? "Comfortable pace" : data.challengePref >= 4 ? "Push limits" : "Moderate challenge"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-2xl" title="Comfortable">🧸</span>
                      <div className="flex flex-1 gap-2">
                        {[1, 2, 3, 4, 5].map((val) => (
                          <button
                            key={val}
                            onClick={() => updateData({ challengePref: val })}
                            className={cn(
                              "h-10 flex-1 border-2 border-border transition-all rounded",
                              data.challengePref >= val
                                ? "bg-primary"
                                : "bg-secondary"
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-2xl" title="Push limits">🔥</span>
                    </div>
                  </div>
                </div>

                {/* Subject Tags */}
                <div className="grid gap-6 md:grid-cols-2">
                  {/* Favorite Subjects */}
                  <div className="space-y-3">
                    <Label className={cn(materialTypography.labelMedium)}>Favorite Subjects (optional)</Label>
                    <div className="relative">
                      <Input
                        placeholder="Type to add subjects..."
                        value={favInput}
                        onChange={(e) => {
                          setFavInput(e.target.value)
                          setShowFavSuggestions(true)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            addSubject("fav", favInput)
                          }
                        }}
                        onFocus={() => setShowFavSuggestions(true)}
                        onBlur={() => setTimeout(() => setShowFavSuggestions(false), 200)}
                        className="h-12 border-2 border-border bg-background"
                      />
                      {showFavSuggestions && filteredSuggestions(favInput, data.favSubjects).length > 0 && (
                        <div className="absolute left-0 right-0 top-full z-10 mt-1 border-2 border-border bg-background rounded-lg">
                          {filteredSuggestions(favInput, data.favSubjects).map((subject) => (
                            <button
                              key={subject}
                              onClick={() => addSubject("fav", subject)}
                              className="w-full px-4 py-2 text-left font-medium hover:bg-secondary"
                            >
                              {subject}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {data.favSubjects.map((subject) => (
                        <span
                          key={subject}
                          className="flex items-center gap-1 border-2 border-primary bg-primary/10 px-3 py-1 font-medium rounded-full"
                        >
                          {subject}
                          <button
                            onClick={() => removeSubject("fav", subject)}
                            className="ml-1 font-medium hover:text-destructive"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Weak Subjects */}
                  <div className="space-y-3">
                    <Label className={cn(materialTypography.labelMedium)}>Subjects I struggle with (optional)</Label>
                    <div className="relative">
                      <Input
                        placeholder="Type to add subjects..."
                        value={weakInput}
                        onChange={(e) => {
                          setWeakInput(e.target.value)
                          setShowWeakSuggestions(true)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            addSubject("weak", weakInput)
                          }
                        }}
                        onFocus={() => setShowWeakSuggestions(true)}
                        onBlur={() => setTimeout(() => setShowWeakSuggestions(false), 200)}
                        className="h-12 border-2 border-border bg-background"
                      />
                      {showWeakSuggestions && filteredSuggestions(weakInput, data.weakSubjects).length > 0 && (
                        <div className="absolute left-0 right-0 top-full z-10 mt-1 border-2 border-border bg-background rounded-lg">
                          {filteredSuggestions(weakInput, data.weakSubjects).map((subject) => (
                            <button
                              key={subject}
                              onClick={() => addSubject("weak", subject)}
                              className="w-full px-4 py-2 text-left font-medium hover:bg-secondary"
                            >
                              {subject}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {data.weakSubjects.map((subject) => (
                        <span
                          key={subject}
                          className="flex items-center gap-1 border-2 border-destructive bg-destructive/10 px-3 py-1 font-medium rounded-full"
                        >
                          {subject}
                          <button
                            onClick={() => removeSubject("weak", subject)}
                            className="ml-1 font-medium hover:text-destructive"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Student Step 7: Complete */}
            {userRole === 'student' && currentStep === 7 && (
              <motion.div
                key="student-step-7"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 text-center"
              >
                <div className="flex justify-center mb-6">
                  <div className={cn(materialIcon.large, "bg-primary text-white")}>
                    <CheckCircle className="h-10 w-10" />
                  </div>
                </div>
                <h1 className={cn(materialTypography.headlineLarge)}>You're All Set!</h1>
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-2")}>
                  Your personalized learning experience is ready
                </p>
              </motion.div>
            )}

            {/* Teacher Step 4: Complete */}
            {userRole === 'teacher' && currentStep === 4 && (
              <motion.div
                key="teacher-step-complete"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 text-center"
              >
                <div className="flex justify-center mb-6">
                  <div className={cn(materialIcon.large, "bg-primary text-white")}>
                    <CheckCircle className="h-10 w-10" />
                  </div>
                </div>
                <h1 className={cn(materialTypography.headlineLarge)}>Your Command Center is Ready!</h1>
                <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-2")}>
                  Start tracking student intelligence and AI-powered learning
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation buttons */}
          <div className="mt-8 flex items-center justify-between border-t-2 border-border pt-6">
            <div>
              {currentStep > 1 && (
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className={cn(materialButton.outlined, "h-12")}
                >
                  <ChevronLeft className="mr-1 h-5 w-5" />
                  Back
                </Button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {(userRole === 'student' && (currentStep === 4 || currentStep === 5 || currentStep === 6)) && (
                <Button
                  variant="ghost"
                  onClick={handleSkip}
                  className="h-12 font-medium"
                >
                  Skip
                </Button>
              )}
              
              <Button
                onClick={handleNext}
                disabled={!canContinue() || isSaving}
                className={cn(materialButton.contained, "h-12 min-w-[140px] disabled:opacity-50")}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : currentStep === totalSteps ? (
                  <>
                    Complete
                    <Sparkles className="ml-2 h-5 w-5" />
                  </>
                ) : (
                  <>
                    Continue
                    <ChevronRight className="ml-1 h-5 w-5" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
