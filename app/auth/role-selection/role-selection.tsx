'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { BookOpen, Briefcase } from 'lucide-react'

export default function RoleSelectionPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleRoleSelection = async (role: 'student' | 'teacher') => {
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

      // Update user profile with role
      const { error } = await supabase
        .from('profiles')
        .update({
          role: role,
          role_selected: true,
        })
        .eq('id', user.id)

      if (error) {
        toast.error('Failed to set role')
        console.error(error)
        return
      }

      toast.success(`Welcome, ${role === 'student' ? 'Student' : 'Teacher'}! 🎉`)

      // Redirect based on role
      if (role === 'student') {
        router.push('/onboarding')
      } else {
        router.push('/teacher-onboarding')
      }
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
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black mb-3">Welcome to Anux</h1>
          <p className="text-lg font-bold text-muted-foreground">
            Choose your role to get started
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Student Card */}
          <button
            onClick={() => handleRoleSelection('student')}
            disabled={isLoading}
            className="border-4 border-foreground shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)] p-8 bg-background hover:shadow-[8px_8px_0px_0px_rgba(10,10,10,0.3)] hover:translate-x-1 hover:translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex flex-col items-center text-center">
              <div className="h-20 w-20 border-4 border-foreground bg-blue-100 flex items-center justify-center mb-4">
                <BookOpen className="h-10 w-10 text-[#2563eb]" />
              </div>
              <h2 className="text-2xl font-black mb-2">STUDENT</h2>
              <p className="text-sm font-bold text-muted-foreground mb-6">
                Learn from courses, collaborate with peers, and achieve your goals
              </p>
              <div className="w-full border-2 border-foreground bg-[#2563eb] text-white py-3 font-black text-sm hover:bg-blue-700 cursor-pointer">
                {isLoading ? 'Selecting...' : 'Choose Student'}
              </div>
            </div>
          </button>

          {/* Teacher Card */}
          <button
            onClick={() => handleRoleSelection('teacher')}
            disabled={isLoading}
            className="border-4 border-foreground shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)] p-8 bg-background hover:shadow-[8px_8px_0px_0px_rgba(10,10,10,0.3)] hover:translate-x-1 hover:translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex flex-col items-center text-center">
              <div className="h-20 w-20 border-4 border-foreground bg-green-100 flex items-center justify-center mb-4">
                <Briefcase className="h-10 w-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-black mb-2">TEACHER</h2>
              <p className="text-sm font-bold text-muted-foreground mb-6">
                Create courses, manage classes, and inspire students worldwide
              </p>
              <div className="w-full border-2 border-foreground bg-green-600 text-white py-3 font-black text-sm hover:bg-green-700 cursor-pointer">
                {isLoading ? 'Selecting...' : 'Choose Teacher'}
              </div>
            </div>
          </button>
        </div>

        {/* Info Footer */}
        <div className="mt-12 border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_rgba(10,10,10,0.2)] p-6 text-center">
          <p className="text-sm font-bold text-muted-foreground mb-2">
            Not sure? You can change your role later in settings.
          </p>
          <p className="text-xs font-bold">Choose wisely! 🚀</p>
        </div>
      </div>
    </div>
  )
}