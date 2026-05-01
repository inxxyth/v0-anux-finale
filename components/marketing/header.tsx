"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GraduationCap, Menu, X } from "lucide-react"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { createClient } from "@/lib/supabase/client"

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setIsAuthenticated(!!user)
    }
    checkAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session)
    })

    return () => subscription.unsubscribe()
  }, [supabase])

  return (
    <header className="sticky top-0 z-50 w-full border-b-4 border-foreground bg-background">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center border-4 border-foreground bg-primary shadow-[4px_4px_0px_0px_#0a0a0a]">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold">Anux Learning</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="#features" className="font-medium hover:text-primary transition-colors">
            Features
          </Link>
          <Link href="#pricing" className="font-medium hover:text-primary transition-colors">
            Pricing
          </Link>
          <Link href="#testimonials" className="font-medium hover:text-primary transition-colors">
            Testimonials
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Button
              asChild
              className="border-2 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
            >
              <Link href="/dashboard">Go To Your Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                asChild
                className="border-2 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all bg-transparent"
              >
                <Link href="/auth/login">Log in</Link>
              </Button>
              <Button
                asChild
                className="border-2 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
              >
                <Link href="/auth/signup">Get Started</Link>
              </Button>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t-4 border-foreground bg-background md:hidden"
          >
            <nav className="flex flex-col gap-4 p-4">
              <Link href="#features" className="font-medium" onClick={() => setIsMenuOpen(false)}>
                Features
              </Link>
              <Link href="#pricing" className="font-medium" onClick={() => setIsMenuOpen(false)}>
                Pricing
              </Link>
              <Link href="#testimonials" className="font-medium" onClick={() => setIsMenuOpen(false)}>
                Testimonials
              </Link>
              <div className="flex flex-col gap-2 pt-2">
                {isAuthenticated ? (
                  <Button asChild className="w-full border-2 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]">
                    <Link href="/dashboard" onClick={() => setIsMenuOpen(false)}>Go To Your Dashboard</Link>
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      asChild
                      className="w-full border-2 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a] bg-transparent"
                    >
                      <Link href="/auth/login" onClick={() => setIsMenuOpen(false)}>Log in</Link>
                    </Button>
                    <Button asChild className="w-full border-2 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]">
                      <Link href="/auth/signup" onClick={() => setIsMenuOpen(false)}>Get Started</Link>
                    </Button>
                  </>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
