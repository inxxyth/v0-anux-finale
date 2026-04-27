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
  CheckCircle,
  ArrowLeft,
  Upload,
  FileText,
  X
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { materialCard, materialButton, materialIcon, materialTypography } from "@/lib/material-design"
import Link from "next/link"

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

interface StudentOnboardingData {
  preferredName: string
  curriculum: string
  grade: string
  learningStyles: string[]
  focusSpan: number
  studyStyle: number
  challengePref: number
  favSubjects: string[]
  weakSubjects: string[]
  googleClassroomSync: boolean
  aiGuardrailMode: 'direct' | 'hints'
}

const STORAGE_KEY = "anux_student_onboarding_progress"

export default function StudentOnboardingPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [data, setData] = useState<StudentOnboardingData>({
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
  })
  const [favInput, setFavInput] = useState("")
  const [weakInput, setWeakInput] = useState("")
  const [showFavSuggestions, setShowFavSuggestions] = useState(false)
  const [showWeakSuggestions, setShowWeakSuggestions] = useState(false)
  const [isResettingRole, setIsResettingRole] = useState(false)

  // Load saved progress from localStorage
  useEffect(() => {
    const init = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push("/auth/login")
        return
      }
      
      // Verify user is a student
      const { data: profile } = await supabase
        .from('profiles')
        .select('user_role, onboarding_completed')
        .eq('id', user.id)
        .single()
      
      if (profile?.user_role !== 'student') {
        // Wrong role - redirect to role selection
        router.push('/role-selection')
        return
      }
      
      if (profile?.onboarding_completed) {
        router.push('/dashboard')
        return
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      data,
      step: currentStep
    }))
  }, [data, currentStep])

  const totalSteps = 5

  const updateData = (updates: Partial<StudentOnboardingData>) => {
    setData(prev => ({ ...prev, ...updates }))
  }

  const handleNext = () => {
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

  const handleComplete = async () => {
    setIsSaving(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push("/auth/login")
        return
      }

      // Save to database using onboarding_metadata JSONB field
      const { error } = await supabase
        .from("profiles")
        .update({
          preferred_name: data.preferredName,
          onboarding_completed: true,
          onboarding_metadata: {
            curriculum: data.curriculum,
            grade: data.grade,
            learning_styles: data.learningStyles,
            focus_span: data.focusSpan,
            study_style: data.studyStyle,
            challenge_pref: data.challengePref,
            fav_subjects: data.favSubjects,
            weak_subjects: data.weakSubjects,
            google_classroom_sync: data.googleClassroomSync,
            ai_guardrail_mode: data.aiGuardrailMode,
            completed_at: new Date().toISOString(),
          },
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id)

      if (error) {
        console.error("[v0] Error saving onboarding data:", error)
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

  const handleChangeRole = async () => {
    setIsResettingRole(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        // Reset role_selected to false
        await supabase
          .from('profiles')
          .update({ 
            role_selected: false,
            user_role: null,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id)
      }
      
      // Clear localStorage
      localStorage.removeItem(STORAGE_KEY)
      
      // Redirect to role selection
      router.push('/role-selection')
    } catch (error) {
      console.error('Error resetting role:', error)
      setIsResettingRole(false)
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
    return COMMON_SUBJECTS.filter(s => 
      s.toLowerCase().includes(input.toLowerCase()) && 
      !existing.includes(s)
    ).slice(0, 5)
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>
                Welcome, Student! 🎓
              </h2>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                Let&apos;s personalize your learning experience
              </p>
            </div>

            <div className="space-y-4">
              <Label htmlFor="preferredName" className={materialTypography.titleMedium}>
                What should we call you?
              </Label>
              <Input
                id="preferredName"
                placeholder="Enter your preferred name"
                value={data.preferredName}
                onChange={(e) => updateData({ preferredName: e.target.value })}
                className="border-2 border-border"
              />
            </div>

            <div className="space-y-4">
              <Label className={materialTypography.titleMedium}>Your Curriculum</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CURRICULA.map((curr) => (
                  <button
                    key={curr.id}
                    type="button"
                    onClick={() => updateData({ curriculum: curr.id })}
                    className={cn(
                      "p-4 border-2 rounded-lg text-left transition-all",
                      data.curriculum === curr.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className={cn(materialTypography.titleSmall, "block")}>{curr.name}</span>
                        <span className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                          {curr.description}
                        </span>
                      </div>
                      {data.curriculum === curr.id && (
                        <CheckCircle className="w-5 h-5 text-primary shrink-0" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <Label className={materialTypography.titleMedium}>Current Grade Level</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {GRADES.map((grade) => (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => updateData({ grade })}
                    className={cn(
                      "p-3 border-2 rounded-lg text-center transition-all",
                      data.grade === grade
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    <span className={materialTypography.labelLarge}>{grade}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>
                How do you learn best? 🧠
              </h2>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                Select all that apply
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {LEARNING_STYLES.map((style) => {
                const Icon = style.icon
                const isSelected = data.learningStyles.includes(style.id)
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => toggleLearningStyle(style.id)}
                    className={cn(
                      "p-4 border-2 rounded-lg text-left transition-all flex items-start gap-3",
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    <div className={cn(materialIcon.medium, isSelected ? "bg-primary text-white" : "bg-muted")}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <span className={cn(materialTypography.titleSmall, "block")}>{style.name}</span>
                      <span className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                        {style.description}
                      </span>
                    </div>
                    {isSelected && <CheckCircle className="w-5 h-5 text-primary shrink-0" />}
                  </button>
                )
              })}
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>
                Study Preferences ⚙️
              </h2>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                Help us understand your study habits
              </p>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <Label className={materialTypography.titleMedium}>
                  Focus Span: {data.focusSpan} hours
                </Label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={data.focusSpan}
                  onChange={(e) => updateData({ focusSpan: parseInt(e.target.value) })}
                  className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Short bursts</span>
                  <span>Long sessions</span>
                </div>
              </div>

              <div className="space-y-3">
                <Label className={materialTypography.titleMedium}>
                  Study Style: {data.studyStyle}/5
                </Label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={data.studyStyle}
                  onChange={(e) => updateData({ studyStyle: parseInt(e.target.value) })}
                  className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Self-paced</span>
                  <span>Structured</span>
                </div>
              </div>

              <div className="space-y-3">
                <Label className={materialTypography.titleMedium}>
                  Challenge Preference: {data.challengePref}/5
                </Label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={data.challengePref}
                  onChange={(e) => updateData({ challengePref: parseInt(e.target.value) })}
                  className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Comfortable</span>
                  <span>Challenging</span>
                </div>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>
                Your Subjects 📚
              </h2>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                Tell us about your strengths and areas for improvement
              </p>
            </div>

            <div className="space-y-6">
              {/* Strong subjects */}
              <div className="space-y-3">
                <Label className={materialTypography.titleMedium}>Subjects you excel in</Label>
                <div className="relative">
                  <Input
                    placeholder="Type a subject and press Enter"
                    value={favInput}
                    onChange={(e) => {
                      setFavInput(e.target.value)
                      setShowFavSuggestions(true)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addSubject("fav", favInput)
                      }
                    }}
                    className="border-2 border-border"
                  />
                  {showFavSuggestions && favInput && (
                    <div className="absolute z-10 w-full mt-1 bg-card border-2 border-border rounded-lg shadow-lg">
                      {filteredSuggestions(favInput, data.favSubjects).map((subject) => (
                        <button
                          key={subject}
                          type="button"
                          onClick={() => addSubject("fav", subject)}
                          className="w-full px-4 py-2 text-left hover:bg-muted first:rounded-t-lg last:rounded-b-lg"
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
                      className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                    >
                      {subject}
                      <button
                        type="button"
                        onClick={() => removeSubject("fav", subject)}
                        className="hover:text-green-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Weak subjects */}
              <div className="space-y-3">
                <Label className={materialTypography.titleMedium}>Subjects you need help with</Label>
                <div className="relative">
                  <Input
                    placeholder="Type a subject and press Enter"
                    value={weakInput}
                    onChange={(e) => {
                      setWeakInput(e.target.value)
                      setShowWeakSuggestions(true)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addSubject("weak", weakInput)
                      }
                    }}
                    className="border-2 border-border"
                  />
                  {showWeakSuggestions && weakInput && (
                    <div className="absolute z-10 w-full mt-1 bg-card border-2 border-border rounded-lg shadow-lg">
                      {filteredSuggestions(weakInput, data.weakSubjects).map((subject) => (
                        <button
                          key={subject}
                          type="button"
                          onClick={() => addSubject("weak", subject)}
                          className="w-full px-4 py-2 text-left hover:bg-muted first:rounded-t-lg last:rounded-b-lg"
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
                      className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm"
                    >
                      {subject}
                      <button
                        type="button"
                        onClick={() => removeSubject("weak", subject)}
                        className="hover:text-orange-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>
                Final Touches ✨
              </h2>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                Configure your learning preferences
              </p>
            </div>

            <div className="space-y-6">
              {/* AI Guardrail Mode */}
              <div className="space-y-3">
                <Label className={materialTypography.titleMedium}>AI Tutor Mode</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => updateData({ aiGuardrailMode: 'hints' })}
                    className={cn(
                      "p-4 border-2 rounded-lg text-left transition-all",
                      data.aiGuardrailMode === 'hints'
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-5 h-5 text-primary" />
                      <span className={materialTypography.titleSmall}>Guided Learning</span>
                    </div>
                    <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                      AI provides hints and guidance to help you learn
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateData({ aiGuardrailMode: 'direct' })}
                    className={cn(
                      "p-4 border-2 rounded-lg text-left transition-all",
                      data.aiGuardrailMode === 'direct'
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <BookOpen className="w-5 h-5 text-primary" />
                      <span className={materialTypography.titleSmall}>Direct Answers</span>
                    </div>
                    <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                      AI gives direct answers when you&apos;re stuck
                    </p>
                  </button>
                </div>
              </div>

              {/* Google Classroom Sync */}
              <div className="flex items-center justify-between p-4 border-2 border-border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={materialIcon.medium}>
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <span className={cn(materialTypography.titleSmall, "block")}>Google Classroom Sync</span>
                    <span className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                      Import your classes and assignments
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => updateData({ googleClassroomSync: !data.googleClassroomSync })}
                  className={cn(
                    "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                    data.googleClassroomSync ? "bg-primary" : "bg-muted"
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                      data.googleClassroomSync ? "translate-x-6" : "translate-x-1"
                    )}
                  />
                </button>
              </div>

              {/* Syllabus Upload */}
              <div className="p-4 border-2 border-dashed border-border rounded-lg text-center">
                <FileText className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className={cn(materialTypography.bodyMedium, "mb-2")}>
                  Upload your syllabus (optional)
                </p>
                <p className={cn(materialTypography.bodySmall, "text-muted-foreground mb-3")}>
                  PDF, Word, or image files supported
                </p>
                <Button variant="outline" className={materialButton.outlined}>
                  Choose File
                </Button>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-card p-6">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--primary)_1px,transparent_1px),linear-gradient(to_bottom,var(--primary)_1px,transparent_1px)] bg-[size:24px_24px] opacity-5" />
      
      <div className="relative z-10 max-w-3xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <div className={cn(materialIcon.large, "bg-primary text-white")}>
              <GraduationCap className="w-12 h-12" />
            </div>
          </div>
          <h1 className={cn(materialTypography.headlineLarge, "mb-2")}>
            Student Onboarding
          </h1>
          <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
            Step {currentStep} of {totalSteps}
          </p>
          
          {/* Progress bar */}
          <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden max-w-md mx-auto">
            <div
              className="h-full bg-primary transition-all duration-500"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </motion.div>

        {/* Main content */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className={cn(materialCard.elevated, "p-8 mb-8")}
        >
          {renderStep()}
        </motion.div>

        {/* Navigation */}
        <div className="flex justify-between items-center max-w-md mx-auto">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1 || isSaving}
            className={cn(materialButton.outlined, "flex items-center gap-2")}
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </Button>

          <Button
            onClick={handleNext}
            disabled={isSaving}
            className={cn(materialButton.filled, "flex items-center gap-2")}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : currentStep === totalSteps ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Complete
              </>
            ) : (
              <>
                Next
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>

        {/* Change role link */}
        <div className="text-center mt-8">
          <button
            onClick={handleChangeRole}
            disabled={isResettingRole}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2 mx-auto"
          >
            {isResettingRole ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                Resetting...
              </>
            ) : (
              <>
                <ArrowLeft className="w-3 h-3" />
                Not a student? Change role
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
