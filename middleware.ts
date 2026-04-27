import { updateSession } from "@/lib/supabase/proxy"
import { createServerClient } from "@supabase/ssr"
import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

export async function middleware(request: NextRequest) {
  // First, update the session (existing behavior)
  const response = await updateSession(request)
  
  // Get the pathname
  const { pathname } = request.nextUrl
  
  // Only check dashboard and protected routes
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/api/protected')) {
    // Create a Supabase client to check user profile
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value
          },
          set(name: string, value: string, options: any) {
            response.cookies.set({ name, value, ...options })
          },
          remove(name: string, options: any) {
            response.cookies.set({ name, value: '', ...options })
          },
        },
      }
    )
    
    const { data: { user } } = await supabase.auth.getUser()
    
    if (user) {
      // Check user's profile status
      const { data: profile } = await supabase
        .from('profiles')
        .select('role_selected, onboarding_completed, user_role')
        .eq('id', user.id)
        .single()
      
      if (profile) {
        const url = request.nextUrl.clone()
        
        // Priority 1: Check if role is selected
        if (!profile.role_selected) {
          // User hasn't selected role - force them to role-selection
          url.pathname = '/role-selection'
          return NextResponse.redirect(url)
        }
        
        // Priority 2: Check if onboarding is completed
        if (!profile.onboarding_completed) {
          // User selected role but hasn't completed onboarding
          // Redirect to role-specific onboarding
          const role = profile.user_role || 'student'
          url.pathname = `/onboarding/${role}`
          return NextResponse.redirect(url)
        }
        
        // Both completed - allow access to dashboard
      }
    }
  }
  
  // Prevent accessing onboarding pages if already completed
  if (pathname.startsWith('/onboarding')) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value
          },
          set(name: string, value: string, options: any) {
            response.cookies.set({ name, value, ...options })
          },
          remove(name: string, options: any) {
            response.cookies.set({ name, value: '', ...options })
          },
        },
      }
    )
    
    const { data: { user } } = await supabase.auth.getUser()
    
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_completed')
        .eq('id', user.id)
        .single()
      
      if (profile?.onboarding_completed) {
        // Already completed onboarding - redirect to dashboard
        const url = request.nextUrl.clone()
        url.pathname = '/dashboard'
        return NextResponse.redirect(url)
      }
    }
  }
  
  return response
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
