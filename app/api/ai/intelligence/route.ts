import { createClient } from "@/lib/supabase/server"
import { resetIntelligence } from "@/lib/ai/updateIntelligence"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch intelligence profile
    const { data: profile, error } = await supabase
      .from("student_intelligence_profiles")
      .select("*")
      .eq("user_id", user.id)
      .single()
    
    if (error && error.code !== "PGRST116") {
      console.error("[v0] Error fetching intelligence:", error)
      return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 })
    }

    // If no profile, create one
    if (!profile) {
      const { data: userProfile } = await supabase
        .from("profiles")
        .select("curriculum, grade, learning_styles, focus_span, challenge_pref")
        .eq("id", user.id)
        .single()
      
      const { data: newProfile, error: insertError } = await supabase
        .from("student_intelligence_profiles")
        .insert({
          user_id: user.id,
          curriculum: userProfile?.curriculum,
          grade: userProfile?.grade,
          learning_styles: userProfile?.learning_styles || [],
          focus_span: userProfile?.focus_span || 3,
          challenge_pref: userProfile?.challenge_pref || 3,
        })
        .select()
        .single()
      
      if (insertError) {
        console.error("[v0] Error creating intelligence profile:", insertError)
        return NextResponse.json({ error: "Failed to create profile" }, { status: 500 })
      }
      
      return NextResponse.json(newProfile)
    }

    return NextResponse.json(profile)
  } catch (error) {
    console.error("[v0] Intelligence API error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function DELETE() {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await resetIntelligence(user.id)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Intelligence reset error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
