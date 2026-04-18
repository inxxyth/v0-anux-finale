import { createClient } from "@/lib/supabase/server"
import { syncIntelligenceProfileToUserMetadata } from "@/lib/auth/sync-intelligence-metadata"

export async function POST() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 })
  }

  const result = await syncIntelligenceProfileToUserMetadata(supabase)
  if (!result.ok) {
    return Response.json({ ok: false, error: result.error }, { status: 400 })
  }

  return Response.json({ ok: true })
}
