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
  Sparkles
} from "lucide-react"
import { cn } from "@/lib/utils"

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
}

const STORAGE_KEY = "anux_onboarding_progress"

export default function OnboardingPage() {
  const router = useRouter()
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
  })
  const [favInput, setFavInput] = useState("")
  const [weakInput, setWeakInput] = useState("")
  const [showFavSuggestions, setShowFavSuggestions] = useState(false)
  const [showWeakSuggestions, setShowWeakSuggestions] = useState(false)

  // Load saved progress from localStorage
  useEffect(() => {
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
  }, [])

  // Save progress to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, step: currentStep }))
  }, [data, currentStep])

  const updateData = (updates: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...updates }))
  }

  const canContinue = () => {
    switch (currentStep) {
      case 1: return data.preferredName.trim().length > 0
      case 2: return data.curriculum.length > 0
      case 3: return data.grade.length > 0
      case 4: return true // Optional step
      case 5: return true // Optional step
      default: return true
    }
  }

  const handleNext = () => {
    if (currentStep < 5) {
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
    if (currentStep < 5) {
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

      const { error } = await supabase
        .from("profiles")
        .update({
          preferred_name: data.preferredName,
          curriculum: data.curriculum,
          grade: data.grade,
          learning_styles: data.learningStyles,
          focus_span: data.focusSpan,
          study_style: data.studyStyle,
          challenge_pref: data.challengePref,
          fav_subjects: data.favSubjects,
          weak_subjects: data.weakSubjects,
          onboarding_completed: true,
          updated_at: new Date().toISOString(),
        })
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

  return (
    <div className="min-h-screen bg-background">
      {/* Header with logo */}
      <header className="border-b-4 border-foreground bg-background p-4">
        <div className="mx-auto flex max-w-4xl items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center border-4 border-foreground bg-primary shadow-[3px_3px_0px_0px_#0a0a0a]">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold">Anux Learning</span>
        </div>
      </header>

      {/* Progress bar */}
      <div className="border-b-4 border-foreground bg-secondary/30 px-4 py-3">
        <div className="mx-auto max-w-4xl">
          <div className="mb-2 flex items-center justify-between text-sm font-medium">
            <span>Step {currentStep} of 5</span>
            <span>{Math.round((currentStep / 5) * 100)}% complete</span>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((step) => (
              <div
                key={step}
                className={cn(
                  "h-3 flex-1 border-4 border-foreground transition-colors",
                  step <= currentStep ? "bg-primary" : "bg-background"
                )}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="border-4 border-foreground bg-background p-6 shadow-[8px_8px_0px_0px_#0a0a0a] md:p-8">
          
          {/* Step 1: Welcome */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="mb-4 inline-flex h-20 w-20 items-center justify-center border-4 border-foreground bg-primary shadow-[4px_4px_0px_0px_#0a0a0a]">
                  <Sparkles className="h-10 w-10 text-white" />
                </div>
                <h1 className="text-3xl font-black md:text-4xl">Welcome to Anux!</h1>
                <p className="mt-2 text-lg text-muted-foreground">
                  Let&apos;s personalize your learning experience
                </p>
              </div>

              <div className="mx-auto max-w-md space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="preferredName" className="text-lg font-bold">
                    What should we call you?
                  </Label>
                  <Input
                    id="preferredName"
                    type="text"
                    placeholder="Enter your preferred name"
                    value={data.preferredName}
                    onChange={(e) => updateData({ preferredName: e.target.value })}
                    className="h-14 border-4 border-foreground bg-background text-lg shadow-[4px_4px_0px_0px_#0a0a0a] focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
                    autoFocus
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Curriculum */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <h1 className="text-3xl font-black md:text-4xl">Select Your Curriculum</h1>
                <p className="mt-2 text-muted-foreground">
                  This helps us tailor content to your educational system
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {CURRICULA.map((curr) => (
                  <button
                    key={curr.id}
                    onClick={() => updateData({ curriculum: curr.id })}
                    className={cn(
                      "flex flex-col items-start gap-2 border-4 border-foreground p-4 text-left transition-all",
                      "hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a]",
                      data.curriculum === curr.id
                        ? "bg-primary text-primary-foreground shadow-[2px_2px_0px_0px_#0a0a0a]"
                        : "bg-background shadow-[4px_4px_0px_0px_#0a0a0a]"
                    )}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-lg font-bold">{curr.name}</span>
                      <span className={cn(
                        "border-2 px-2 py-0.5 text-xs font-bold",
                        data.curriculum === curr.id 
                          ? "border-primary-foreground" 
                          : "border-foreground"
                      )}>
                        {curr.flag}
                      </span>
                    </div>
                    <span className={cn(
                      "text-sm",
                      data.curriculum === curr.id 
                        ? "text-primary-foreground/80" 
                        : "text-muted-foreground"
                    )}>
                      {curr.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Grade */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="text-center">
                <h1 className="text-3xl font-black md:text-4xl">What grade are you in?</h1>
                <p className="mt-2 text-muted-foreground">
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
                        "border-4 border-foreground px-4 py-2 font-bold transition-all whitespace-nowrap",
                        "hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
                        data.grade === grade
                          ? "bg-primary text-primary-foreground shadow-none translate-x-[2px] translate-y-[2px]"
                          : "bg-background shadow-[4px_4px_0px_0px_#0a0a0a]"
                      )}
                    >
                      {grade}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Learning Styles */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="text-center">
                <h1 className="text-3xl font-black md:text-4xl">How do you learn best?</h1>
                <p className="mt-2 text-muted-foreground">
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
                        "flex flex-col items-center gap-3 border-4 border-foreground p-6 transition-all",
                        "hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a]",
                        isSelected
                          ? "bg-primary text-primary-foreground shadow-[2px_2px_0px_0px_#0a0a0a]"
                          : "bg-background shadow-[4px_4px_0px_0px_#0a0a0a]"
                      )}
                    >
                      <div className={cn(
                        "flex h-14 w-14 items-center justify-center border-4",
                        isSelected 
                          ? "border-primary-foreground bg-primary-foreground/20" 
                          : "border-foreground bg-secondary"
                      )}>
                        <Icon className="h-7 w-7" />
                      </div>
                      <div className="text-center">
                        <span className="block font-bold">{style.name}</span>
                        <span className={cn(
                          "text-sm",
                          isSelected ? "text-primary-foreground/80" : "text-muted-foreground"
                        )}>
                          {style.description}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>

              {data.learningStyles.length > 0 && (
                <p className="text-center text-sm text-muted-foreground">
                  Selected: {data.learningStyles.length} style{data.learningStyles.length !== 1 ? "s" : ""}
                </p>
              )}
            </div>
          )}

          {/* Step 5: Preferences & Subjects */}
          {currentStep === 5 && (
            <div className="space-y-8">
              <div className="text-center">
                <h1 className="text-3xl font-black md:text-4xl">Tell us about yourself</h1>
                <p className="mt-2 text-muted-foreground">
                  Fine-tune your learning experience
                </p>
              </div>

              {/* Sliders */}
              <div className="space-y-6">
                {/* Focus Span */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="font-bold">Focus Span</Label>
                    <span className="text-sm text-muted-foreground">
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
                            "h-10 flex-1 border-4 border-foreground transition-all",
                            data.focusSpan >= val
                              ? "bg-primary shadow-none"
                              : "bg-background shadow-[3px_3px_0px_0px_#0a0a0a]"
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
                    <Label className="font-bold">Study Style</Label>
                    <span className="text-sm text-muted-foreground">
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
                            "h-10 flex-1 border-4 border-foreground transition-all",
                            data.studyStyle >= val
                              ? "bg-accent shadow-none"
                              : "bg-background shadow-[3px_3px_0px_0px_#0a0a0a]"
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
                    <Label className="font-bold">Challenge Preference</Label>
                    <span className="text-sm text-muted-foreground">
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
                            "h-10 flex-1 border-4 border-foreground transition-all",
                            data.challengePref >= val
                              ? "bg-primary shadow-none"
                              : "bg-background shadow-[3px_3px_0px_0px_#0a0a0a]"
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
                  <Label className="font-bold">Favorite Subjects (optional)</Label>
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
                      className="h-12 border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a] focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
                    />
                    {showFavSuggestions && filteredSuggestions(favInput, data.favSubjects).length > 0 && (
                      <div className="absolute left-0 right-0 top-full z-10 mt-1 border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a]">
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
                        className="flex items-center gap-1 border-4 border-foreground bg-primary/10 px-3 py-1 font-medium"
                      >
                        {subject}
                        <button
                          onClick={() => removeSubject("fav", subject)}
                          className="ml-1 font-bold hover:text-destructive"
                        >
                          x
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Weak Subjects */}
                <div className="space-y-3">
                  <Label className="font-bold">Subjects I struggle with (optional)</Label>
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
                      className="h-12 border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a] focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
                    />
                    {showWeakSuggestions && filteredSuggestions(weakInput, data.weakSubjects).length > 0 && (
                      <div className="absolute left-0 right-0 top-full z-10 mt-1 border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a]">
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
                        className="flex items-center gap-1 border-4 border-foreground bg-destructive/10 px-3 py-1 font-medium"
                      >
                        {subject}
                        <button
                          onClick={() => removeSubject("weak", subject)}
                          className="ml-1 font-bold hover:text-destructive"
                        >
                          x
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="mt-8 flex items-center justify-between border-t-4 border-foreground pt-6">
            <div>
              {currentStep > 1 && (
                <Button
                  variant="outline"
                  onClick={handleBack}
                  className="h-12 border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
                >
                  <ChevronLeft className="mr-1 h-5 w-5" />
                  Back
                </Button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {(currentStep === 4 || currentStep === 5) && (
                <Button
                  variant="ghost"
                  onClick={handleSkip}
                  className="h-12 font-bold"
                >
                  Skip
                </Button>
              )}
              
              <Button
                onClick={handleNext}
                disabled={!canContinue() || isSaving}
                className="h-12 min-w-[140px] border-4 border-foreground font-bold shadow-[6px_6px_0px_0px_#0a0a0a] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a] transition-all disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : currentStep === 5 ? (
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
