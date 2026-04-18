"use client"

import type React from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useState } from "react"
import { GraduationCap, Loader2, Mail, ArrowLeft, CheckCircle2 } from "lucide-react"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      })

      if (error) {
        setError(error.message)
      } else {
        setSuccess(true)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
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

        <div className="border-4 border-foreground bg-background p-8 shadow-[8px_8px_0px_0px_#000000]">
          {success ? (
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center border-4 border-foreground bg-green-100 shadow-[4px_4px_0px_0px_#000000]">
                <CheckCircle2 className="h-8 w-8 text-green-700" />
              </div>
              <h1 className="mb-2 text-2xl font-black">Check your inbox</h1>
              <p className="mb-6 text-muted-foreground">
                We sent a password reset link to <strong>{email}</strong>. Check your email and follow the instructions.
              </p>
              <p className="text-sm text-muted-foreground">Didn&apos;t receive it? Check your spam folder or</p>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="mt-1 text-sm font-bold text-primary underline underline-offset-4"
              >
                try again
              </button>
              <Link
                href="/auth/login"
                className="mt-6 flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <div className="mb-4 flex h-14 w-14 items-center justify-center border-4 border-foreground bg-secondary shadow-[4px_4px_0px_0px_#000000]">
                  <Mail className="h-7 w-7" />
                </div>
                <h1 className="text-2xl font-black">Forgot your password?</h1>
                <p className="mt-1 text-muted-foreground">
                  Enter your email address and we&apos;ll send you a link to reset your password.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="font-bold">
                    Email address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#000000] focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[2px_2px_0px_0px_#000000] transition-all"
                  />
                </div>

                {error && (
                  <div className="border-4 border-foreground bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
                )}

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="h-12 w-full border-4 border-foreground font-bold shadow-[6px_6px_0px_0px_#000000] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#000000] transition-all"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending link…
                    </>
                  ) : (
                    "Send reset link"
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  href="/auth/login"
                  className="flex items-center justify-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
