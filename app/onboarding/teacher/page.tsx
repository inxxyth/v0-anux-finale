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
  School,
  BookOpen,
  Users,
  Clock,
  Award,
  Sparkles,
  CheckCircle,
  ArrowLeft,
  X,
  Building2,
  Briefcase,
  Presentation,
  Target
} from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { materialCard, materialButton, materialIcon, materialTypography } from "@/lib/material-design"

// Subjects teachers can teach
const TEACHING_SUBJECTS = [
  "Mathematics", "Physics", "Chemistry", "Biology", "English", "History",
  "Geography", "Computer Science", "Economics", "Business Studies",
  "Political Science", "Psychology", "Sociology", "Art", "Music",
  "Physical Education", "Foreign Languages", "Literature", "Science",
  "Social Studies", "Environmental Science", "Moral Science"
]

// Grade levels
const GRADE_LEVELS = [
  "Primary (1-5)", "Middle School (6-8)", "High School (9-10)", 
  "Senior Secondary (11-12)", "Undergraduate", "Postgraduate"
]

// Teaching styles
const TEACHING_STYLES = [
  { id: "interactive", name: "Interactive", description: "Discussion-based, student participation", icon: Users },
  { id: "lecture", name: "Lecture", description: "Traditional, content-focused teaching", icon: Presentation },
  { id: "project", name: "Project-Based", description: "Learning through hands-on projects", icon: Target },
  { id: "flipped", name: "Flipped Classroom", description: "Students learn content at home, practice in class", icon: Sparkles },
]

// Teaching experience levels
const EXPERIENCE_LEVELS = [
  { value: 0, label: "New Teacher", description: "Just starting out" },
  { value: 1, label: "1-3 years", description: "Building experience" },
  { value: 3, label: "3-5 years", description: "Developing expertise" },
  { value: 5, label: "5-10 years", description: "Experienced educator" },
  { value: 10, label: "10+ years", description: "Veteran teacher" },
]

interface TeacherOnboardingData {
  preferredName: string
  institution: string
  subjectsTaught: string[]
  gradesTaught: string[]
  teachingExperience: number
  teachingStyle: string
  bio: string
  classCreationComplete: boolean
}

const STORAGE_KEY = "anux_teacher_onboarding_progress"

export default function TeacherOnboardingPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [data, setData] = useState<TeacherOnboardingData>({
    preferredName: "",
    institution: "",
    subjectsTaught: [],
    gradesTaught: [],
    teachingExperience: 0,
    teachingStyle: "",
    bio: "",
    classCreationComplete: false,
  })
  const [subjectInput, setSubjectInput] = useState("")
  const [showSubjectSuggestions, setShowSubjectSuggestions] = useState(false)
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
      
      // Verify user is a teacher
      const { data: profile } = await supabase
        .from('profiles')
        .select('user_role, onboarding_completed')
        .eq('id', user.id)
        .single()
      
      if (profile?.user_role !== 'teacher') {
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

  const updateData = (updates: Partial<TeacherOnboardingData>) => {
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
            institution: data.institution,
            subjects_taught: data.subjectsTaught,
            grades_taught: data.gradesTaught,
            teaching_experience: data.teachingExperience,
            teaching_style: data.teachingStyle,
            bio: data.bio,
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

  const addSubject = (subject: string) => {
    const trimmed = subject.trim()
    if (!trimmed || data.subjectsTaught.includes(trimmed)) return
    
    updateData({ subjectsTaught: [...data.subjectsTaught, trimmed] })
    setSubjectInput("")
    setShowSubjectSuggestions(false)
  }

  const removeSubject = (subject: string) => {
    updateData({ subjectsTaught: data.subjectsTaught.filter(s => s !== subject) })
  }

  const filteredSuggestions = (input: string) => {
    if (!input.trim()) return []
    return TEACHING_SUBJECTS.filter(s => 
      s.toLowerCase().includes(input.toLowerCase()) && 
      !data.subjectsTaught.includes(s)
    ).slice(0, 5)
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>
                Welcome, Teacher! 👨‍🏫
              </h2>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                Let&apos;s set up your teaching profile
              </p>
            </div>

            <div className="space-y-4">
              <Label htmlFor="preferredName" className={materialTypography.titleMedium}>
                What should we call you?
              </Label>
              <Input
                id="preferredName"
                placeholder="Enter your preferred name or title"
                value={data.preferredName}
                onChange={(e) => updateData({ preferredName: e.target.value })}
                className="border-2 border-border"
              />
            </div>

            <div className="space-y-4">
              <Label htmlFor="institution" className={materialTypography.titleMedium}>
                School / Institution
              </Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                <Input
                  id="institution"
                  placeholder="Enter your school or institution name"
                  value={data.institution}
                  onChange={(e) => updateData({ institution: e.target.value })}
                  className="border-2 border-border pl-10"
                />
              </div>
            </div>

            <div className="space-y-4">
              <Label className={materialTypography.titleMedium}>Teaching Experience</Label>
              <div className="grid grid-cols-1 gap-3">
                {EXPERIENCE_LEVELS.map((level) => (
                  <button
                    key={level.value}
                    type="button"
                    onClick={() => updateData({ teachingExperience: level.value })}
                    className={cn(
                      "p-4 border-2 rounded-lg text-left transition-all flex items-center gap-4",
                      data.teachingExperience === level.value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    <div className={cn(
                      materialIcon.medium,
                      data.teachingExperience === level.value ? "bg-primary text-white" : "bg-muted"
                    )}>
                      <Award className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <span className={cn(materialTypography.titleSmall, "block")}>{level.label}</span>
                      <span className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                        {level.description}
                      </span>
                    </div>
                    {data.teachingExperience === level.value && (
                      <CheckCircle className="w-5 h-5 text-primary shrink-0" />
                    )}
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
                What do you teach? 📚
              </h2>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                Select the subjects you teach
              </p>
            </div>

            <div className="space-y-4">
              <Label className={materialTypography.titleMedium}>Add Subjects</Label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Type a subject and press Enter"
                  value={subjectInput}
                  onChange={(e) => {
                    setSubjectInput(e.target.value)
                    setShowSubjectSuggestions(true)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addSubject(subjectInput)
                    }
                  }}
                  className="border-2 border-border pl-10"
                />
                {showSubjectSuggestions && subjectInput && (
                  <div className="absolute z-10 w-full mt-1 bg-card border-2 border-border rounded-lg shadow-lg">
                    {filteredSuggestions(subjectInput).map((subject) => (
                      <button
                        key={subject}
                        type="button"
                        onClick={() => addSubject(subject)}
                        className="w-full px-4 py-2 text-left hover:bg-muted first:rounded-t-lg last:rounded-b-lg"
                      >
                        {subject}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                Popular: {TEACHING_SUBJECTS.slice(0, 6).join(", ")}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {data.subjectsTaught.map((subject) => (
                <span
                  key={subject}
                  className="inline-flex items-center gap-1 px-3 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium"
                >
                  {subject}
                  <button
                    type="button"
                    onClick={() => removeSubject(subject)}
                    className="hover:text-primary/70"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>
                Grade Levels 👨‍🎓
              </h2>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                Which grades do you teach?
              </p>
            </div>

            <div className="space-y-4">
              <Label className={materialTypography.titleMedium}>Select Grade Levels</Label>
              <div className="grid grid-cols-1 gap-3">
                {GRADE_LEVELS.map((grade) => {
                  const isSelected = data.gradesTaught.includes(grade)
                  return (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          updateData({ gradesTaught: data.gradesTaught.filter(g => g !== grade) })
                        } else {
                          updateData({ gradesTaught: [...data.gradesTaught, grade] })
                        }
                      }}
                      className={cn(
                        "p-4 border-2 rounded-lg text-left transition-all flex items-center gap-3",
                        isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      <div className={cn(
                        materialIcon.medium,
                        isSelected ? "bg-primary text-white" : "bg-muted"
                      )}>
                        <School className="w-5 h-5" />
                      </div>
                      <span className={cn(materialTypography.titleSmall, "flex-1")}>{grade}</span>
                      {isSelected && <CheckCircle className="w-5 h-5 text-primary shrink-0" />}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>
                Teaching Style 🎯
              </h2>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                How would you describe your teaching approach?
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TEACHING_STYLES.map((style) => {
                const Icon = style.icon
                const isSelected = data.teachingStyle === style.id
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => updateData({ teachingStyle: style.id })}
                    className={cn(
                      "p-4 border-2 rounded-lg text-left transition-all flex items-start gap-3",
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    <div className={cn(
                      materialIcon.medium,
                      isSelected ? "bg-primary text-white" : "bg-muted"
                    )}>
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

            <div className="space-y-4">
              <Label htmlFor="bio" className={materialTypography.titleMedium}>
                Brief Bio (Optional)
              </Label>
              <textarea
                id="bio"
                placeholder="Tell us a bit about yourself, your teaching philosophy, or what makes your classes special..."
                value={data.bio}
                onChange={(e) => updateData({ bio: e.target.value })}
                className="w-full min-h-[120px] p-4 border-2 border-border rounded-lg resize-none focus:outline-none focus:border-primary"
              />
              <p className={cn(materialTypography.bodySmall, "text-muted-foreground text-right")}>
                {data.bio.length}/500 characters
              </p>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className={cn(materialTypography.headlineMedium, "mb-2")}>
                You&apos;re All Set! 🎉
              </h2>
              <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                Ready to create your first class?
              </p>
            </div>

            <div className={cn(materialCard.elevated, "p-6 bg-primary/5 border-primary")}>
              <h3 className={cn(materialTypography.headlineSmall, "mb-4 flex items-center gap-2")}>
                <Sparkles className="w-5 h-5 text-primary" />
                Quick Start Guide
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <div className={cn(materialIcon.small, "bg-primary text-white shrink-0 mt-0.5")}>1</div>
                  <div>
                    <span className={materialTypography.bodyMedium}>Create your first class</span>
                    <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                      Generate a unique class code for students to join
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className={cn(materialIcon.small, "bg-primary text-white shrink-0 mt-0.5")}>2</div>
                  <div>
                    <span className={materialTypography.bodyMedium}>Add assignments</span>
                    <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                      Create homework, quizzes, and projects
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className={cn(materialIcon.small, "bg-primary text-white shrink-0 mt-0.5")}>3</div>
                  <div>
                    <span className={materialTypography.bodyMedium}>Track progress</span>
                    <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
                      Monitor student performance with AI-powered insights
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="p-4 border-2 border-border rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <div className={materialIcon.medium}>
                  <Briefcase className="w-5 h-5" />
                </div>
                <span className={materialTypography.titleSmall}>Your Teaching Summary</span>
              </div>
              <div className="space-y-2 text-sm">
                <p><span className="text-muted-foreground">Subjects:</span> {data.subjectsTaught.slice(0, 3).join(", ")}{data.subjectsTaught.length > 3 && ` +${data.subjectsTaught.length - 3} more`}</p>
                <p><span className="text-muted-foreground">Grades:</span> {data.gradesTaught.join(", ") || "Not selected"}</p>
                <p><span className="text-muted-foreground">Experience:</span> {EXPERIENCE_LEVELS.find(e => e.value === data.teachingExperience)?.label}</p>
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
            <div className={cn(materialIcon.large, "bg-green-500 text-white")}>
              <GraduationCap className="w-12 h-12" />
            </div>
          </div>
          <h1 className={cn(materialTypography.headlineLarge, "mb-2")}>
            Teacher Onboarding
          </h1>
          <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
            Step {currentStep} of {totalSteps}
          </p>
          
          {/* Progress bar */}
          <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden max-w-md mx-auto">
            <div
              className="h-full bg-green-500 transition-all duration-500"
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
            className={cn(materialButton.filled, "flex items-center gap-2 bg-green-500 hover:bg-green-600")}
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
                Not a teacher? Change role
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
