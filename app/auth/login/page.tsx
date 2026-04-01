"use client"

import type React from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { GraduationCap, Loader2 } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (signInError) {
        if (signInError.message.includes("Invalid login")) {
          setError("Invalid email or password. Please try again.")
        } else {
          setError(signInError.message)
        }
        setIsLoading(false)
        return
      }

      if (data.session) {
        router.refresh()
        await new Promise((resolve) => setTimeout(resolve, 100))
        window.location.href = "/dashboard"
      }
    } catch (err) {
      console.error("[v0] Login error:", err)
      if (err instanceof Error) {
        if (err.message.includes("fetch") || err.message.includes("Failed to fetch")) {
          setError("Unable to connect to authentication service. The database may be waking up from sleep mode - please wait 30 seconds and try again.")
        } else if (err.message.includes("network")) {
          setError("Network error. Please check your connection and try again.")
        } else {
          setError(err.message)
        }
      } else {
        setError("An unexpected error occurred. Please try again.")
      }
      setIsLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-12 w-12 items-center justify-center border-4 border-foreground bg-primary shadow-[4px_4px_0px_0px_#0a0a0a]">
              <GraduationCap className="h-7 w-7 text-white" />
            </div>
            <span className="text-2xl font-bold">Anux Learning</span>
          </Link>
        </div>

        <div className="border-4 border-foreground bg-background p-8 shadow-[8px_8px_0px_0px_#0a0a0a]">
          <div className="mb-6">
            <h1 className="text-2xl font-black">Welcome back</h1>
            <p className="text-muted-foreground">Enter your credentials to access your account</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="font-bold">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a] focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="font-bold">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a] focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
              />
            </div>

            {error && (
              <div className="border-4 border-foreground bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
            )}

            <Button
              type="submit"
              className="h-12 w-full border-4 border-foreground font-bold shadow-[6px_6px_0px_0px_#0a0a0a] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a] transition-all"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link href="/auth/signup" className="font-bold text-primary underline underline-offset-4">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
