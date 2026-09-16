"use client"

import { Header } from "@/components/marketing/header"
import { HeroNew } from "@/components/marketing/hero-new"
import { SocialProof } from "@/components/marketing/social-proof"
import { DashboardShowcase } from "@/components/marketing/dashboard-showcase"
import { FeatureShowcase } from "@/components/marketing/feature-showcase"
import { Pricing } from "@/components/marketing/pricing"
import { ConversionCTA } from "@/components/marketing/conversion-cta"
import { Footer } from "@/components/marketing/footer"
import { useEffect, useState } from "react"

export default function HomePage() {
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = (scrollTop / docHeight) * 100
      setScrollProgress(progress)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <main className="min-h-screen relative">
      {/* Scroll progress indicator */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-surface-3 z-50">
        <div 
          className="h-full bg-primary transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
      
      <Header />
      <HeroNew />
      <SocialProof />
      <DashboardShowcase />
      <FeatureShowcase />
      <Pricing />
      <ConversionCTA />
      <Footer />
    </main>
  )
}
