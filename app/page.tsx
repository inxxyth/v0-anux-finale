import { Header } from "@/components/marketing/header"
import { HeroNew } from "@/components/marketing/hero-new"
import { SocialProof } from "@/components/marketing/social-proof"
import { FeatureShowcase } from "@/components/marketing/feature-showcase"
import { ConversionCTA } from "@/components/marketing/conversion-cta"
import { Footer } from "@/components/marketing/footer"

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Header />
      <HeroNew />
      <SocialProof />
      <FeatureShowcase />
      <ConversionCTA />
      <Footer />
    </main>
  )
}
