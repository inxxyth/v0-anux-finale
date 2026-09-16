import type React from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import { DashboardSidebar } from "@/components/dashboard/sidebar"
import { DashboardHeader } from "@/components/dashboard/header"
import { MobileBottomNav } from "@/components/dashboard/mobile-bottom-nav"
import { CommandPalette } from "@/components/command-palette"
import { ErrorBoundary } from "@/components/error-boundary"
import { RoleMiddleware } from "@/components/auth/role-middleware"

export const metadata: Metadata = {
  title: {
    template: "%s | Anux Learning",
    default: "Dashboard | Anux Learning",
  },
  description: "Your personal AI-powered learning dashboard",
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  return (
    <RoleMiddleware requireRoleSelection={true}>
      <div className="flex min-h-screen bg-secondary/60">
        <DashboardSidebar user={user} profile={profile} />

        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardHeader user={user} profile={profile} />
          <main className="flex-1 p-4 pb-24 md:p-8 md:pb-8">
            <ErrorBoundary>{children}</ErrorBoundary>
          </main>
        </div>

        <MobileBottomNav profile={profile} />
        <CommandPalette />
      </div>
    </RoleMiddleware>
  )
}
