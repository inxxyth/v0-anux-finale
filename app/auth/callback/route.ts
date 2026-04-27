import { createClient } from "@/lib/supabase/server"
import { syncIntelligenceProfileToUserMetadata } from "@/lib/auth/sync-intelligence-metadata"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/dashboard"

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      await syncIntelligenceProfileToUserMetadata(supabase)

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        // Check if profile exists and get role/onboarding status
        const { data: profile } = await supabase
          .from("profiles")
          .select("role_selected, onboarding_completed, user_role")
          .eq("id", user.id)
          .single()

        // NEW USER: No profile or role not selected
        if (!profile || profile.role_selected === false) {
          return NextResponse.redirect(`${origin}/role-selection`)
        }

        // ROLE SELECTED but ONBOARDING NOT COMPLETED
        if (profile.role_selected === true && profile.onboarding_completed === false) {
          const role = profile.user_role || 'student'
          return NextResponse.redirect(`${origin}/onboarding/${role}`)
        }

        // BOTH COMPLETED - let them go to dashboard
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/auth/error?error=OAuth+callback+failed`)
}
