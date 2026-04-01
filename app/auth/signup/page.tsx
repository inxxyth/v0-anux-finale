"use client"

import type React from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, Suspense } from "react"
import { GraduationCap, Loader2 } from "lucide-react"

function SignupForm() {
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const plan = searchParams.get("plan")

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      setIsLoading(false)
      return
    }

    try {
      const supabase = createClient()

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/dashboard`,
          data: {
            full_name: fullName,
            selected_plan: plan || "free",
          },
        },
      })

      if (signUpError) {
        if (signUpError.message.includes("already registered")) {
          setError("This email is already registered. Please sign in instead.")
        } else {
          setError(signUpError.message)
        }
        setIsLoading(false)
        return
      }

      if (data.session) {
        router.refresh()
        await new Promise((resolve) => setTimeout(resolve, 100))
        window.location.href = "/dashboard"
      } else if (data.user) {
        // Session should exist when email confirmation is off, but fallback just in case
        router.refresh()
        await new Promise((resolve) => setTimeout(resolve, 100))
        window.location.href = "/dashboard"
      } else {
        setError("Something went wrong. Please try again.")
        setIsLoading(false)
      }
    } catch (err) {
      console.error("[v0] Signup error:", err)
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
    <form onSubmit={handleSignUp} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="fullName" className="font-bold">
          Full Name
        </Label>
        <Input
          id="fullName"
          type="text"
          placeholder="John Doe"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="h-12 border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a] focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
        />
      </div>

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

      <div className="space-y-2">
        <Label htmlFor="confirmPassword" className="font-bold">
          Confirm Password
        </Label>
        <Input
          id="confirmPassword"
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="h-12 border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a] focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
        />
      </div>

      {plan && (
        <div className="border-4 border-foreground bg-primary/10 p-3">
          <p className="text-sm font-bold">
            Selected plan: <span className="capitalize text-primary">{plan}</span>
          </p>
        </div>
      )}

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
            Creating account...
          </>
        ) : (
          "Create account"
        )}
      </Button>
    </form>
  )
}

export default function SignupPage() {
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
            <h1 className="text-2xl font-black">Create your account</h1>
            <p className="text-muted-foreground">Start your learning journey today</p>
          </div>

          <Suspense
            fallback={
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            }
          >
            <SignupForm />
          </Suspense>

          <div className="mt-6 text-center text-sm">
            Already have an account?{" "}
            <Link href="/auth/login" className="font-bold text-primary underline underline-offset-4">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
