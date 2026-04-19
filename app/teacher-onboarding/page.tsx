'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { ArrowRight, Loader } from 'lucide-react'

export default function TeacherOnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    bio: '',
    subjects: [] as string[],
    experience: '',
  })

  const subjectOptions = [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'English',
    'History',
    'Geography',
    'Computer Science',
    'Economics',
    'Psychology',
    'Art',
    'Music',
  ]

  const handleSubjectToggle = (subject: string) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter((s) => s !== subject)
        : [...prev.subjects, subject],
    }))
  }

  const handleNext = async () => {
    if (step === 1 && !formData.bio) {
      toast.error('Please enter your bio')
      return
    }
    if (step === 2 && formData.subjects.length === 0) {
      toast.error('Please select at least one subject')
      return
    }

    if (step < 3) {
      setStep(step + 1)
    } else {
      await handleComplete()
    }
  }

  const handleComplete = async () => {
    setIsLoading(true)

    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        toast.error('User not found')
        return
      }

      // Update teacher profile
      const { error } = await supabase
        .from('profiles')
        .update({
          bio: formData.bio,
          subjects_teach: formData.subjects,
          experience: formData.experience,
        })
        .eq('id', user.id)

      if (error) {
        toast.error('Failed to save profile')
        return
      }

      toast.success('✅ Welcome to Anux Teacher! 🎓')
      router.push('/teacher-dashboard')
    } catch (err) {
      console.error('Error:', err)
      toast.error('Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between mb-4">
            {[1, 2, 3].map((num) => (
              <div
                key={num}
                className={`h-2 flex-1 border-2 border-foreground mr-2 ${num <= step ? 'bg-[#2563eb]' : 'bg-gray-200'
                  }`}
              />
            ))}
          </div>
          <p className="text-xs font-bold text-muted-foreground">
            Step {step} of 3
          </p>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black mb-2">
            {step === 1 && "Tell us about yourself"}
            {step === 2 && "What do you teach?"}
            {step === 3 && "You're all set!"}
          </h1>
          <p className="text-muted-foreground font-bold">
            {step === 1 && "Help students learn more about you"}
            {step === 2 && "Select the subjects you teach"}
            {step === 3 && "Ready to start teaching!"}
          </p>
        </div>

        {/* Content */}
        <div className="border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)] p-8 mb-8">
          {/* Step 1: Bio */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-black mb-2">Your Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  placeholder="Tell students about your teaching experience and style..."
                  className="w-full border-2 border-foreground p-3 font-bold resize-none focus:outline-none focus:ring-2 focus:ring-[#2563eb]"
                  rows={5}
                />
              </div>
              <p className="text-xs font-bold text-muted-foreground">
                {formData.bio.length}/500 characters
              </p>
            </div>
          )}

          {/* Step 2: Subjects */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm font-bold mb-4">Select all subjects you teach:</p>
              <div className="grid grid-cols-2 gap-3">
                {subjectOptions.map((subject) => (
                  <button
                    key={subject}
                    onClick={() => handleSubjectToggle(subject)}
                    className={`border-2 border-foreground p-3 font-bold text-sm transition-all ${formData.subjects.includes(subject)
                        ? 'bg-[#2563eb] text-white'
                        : 'bg-background hover:bg-gray-100'
                      }`}
                  >
                    {subject}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Complete */}
          {step === 3 && (
            <div className="text-center space-y-4">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-black">Ready to teach!</h2>
              <p className="text-muted-foreground font-bold">
                Your profile is complete. Start by creating your first class!
              </p>
              <div className="border-2 border-foreground bg-blue-50 p-4 mt-6">
                <p className="text-sm font-bold">📚 Next steps:</p>
                <ul className="text-sm font-bold text-muted-foreground mt-2 space-y-1">
                  <li>✅ Create your first class</li>
                  <li>✅ Share the class code with students</li>
                  <li>✅ Start teaching!</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex gap-4">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              disabled={isLoading}
              className="flex-1 border-2 border-foreground px-4 py-3 font-black hover:bg-gray-100 disabled:opacity-50"
            >
              Back
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={isLoading}
            className="flex-1 border-2 border-foreground bg-[#2563eb] text-white px-4 py-3 font-black hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader className="h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                {step === 3 ? 'Complete' : 'Next'}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>

        {/* Skip Option */}
        {step < 3 && (
          <div className="text-center mt-6">
            <button
              onClick={() => router.push('/teacher-dashboard')}
              className="text-xs font-bold text-muted-foreground hover:underline"
            >
              Skip for now
            </button>
          </div>
        )}
      </div>
    </div>
  )
}