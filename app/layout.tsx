import type React from "react"
import type { Metadata } from "next"

import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "sonner"
import "./globals.css"

import { Montserrat } from "next/font/google"
import { QueryClientProviderWrapper } from "@/components/providers/query-client-provider"

const _montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://anux-learning.vercel.app"

export const metadata: Metadata = {
  title: {
    template: "%s | Anux Learning",
    default: "Anux Learning — AI-Powered Education Platform",
  },
  description:
    "Transform your learning experience with AI-powered tutoring, smart study planning, and personalized education tools.",
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Anux Learning — AI-Powered Education Platform",
    description: "AI-powered tutoring, smart study planning, and personalized education tools.",
    siteName: "Anux Learning",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anux Learning",
    description: "AI-powered tutoring and personalized education tools.",
  },
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased ${_montserrat.className}`}>
        <QueryClientProviderWrapper>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              classNames: {
                toast: "border-4 border-foreground shadow-[4px_4px_0px_0px_#000000] font-bold rounded-none",
                title: "font-black",
                description: "font-medium text-muted-foreground",
                success: "bg-green-50",
                error: "bg-destructive/10",
                info: "bg-secondary",
              },
            }}
          />
          <Analytics />
        </QueryClientProviderWrapper>
      </body>
    </html>
  )
}
