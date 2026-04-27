"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Loader2 } from "lucide-react"

/**
 * Legacy /onboarding route - redirects to role-specific onboarding
 * This page handles users who may have bookmarked the old /onboarding URL
 * or are redirected here from external sources.
 */
export default function OnboardingRedirectPage() {
  const router = useRouter()

  useEffect(() => {
    const checkAndRedirect = async () => {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
          // Not logged in - go to login
          router.replace('/auth/login')
          return
        }

        // Check user profile status
        const { data: profile } = await supabase
          .from('profiles')
          .select('role_selected, onboarding_completed, user_role')
          .eq('id', user.id)
          .single()

        if (!profile || !profile.role_selected) {
          // No role selected - go to role selection
          router.replace('/role-selection')
          return
        }

        if (!profile.onboarding_completed) {
          // Role selected but onboarding not complete - go to role-specific onboarding
          const role = profile.user_role || 'student'
          router.replace(`/onboarding/${role}`)
          return
        }

        // Everything complete - go to dashboard
        router.replace('/dashboard')
      } catch (error) {
        console.error('[OnboardingRedirect] Error:', error)
        // Fallback to dashboard on error
        router.replace('/dashboard')
      }
    }

    checkAndRedirect()
  }, [router])

  // Show loading state while redirecting
  return (
    <div className="min-h-screen bg-card flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Redirecting...</p>
      </div>
    </div>
  )
}
