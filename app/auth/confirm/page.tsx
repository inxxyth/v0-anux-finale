import Link from "next/link"
import { GraduationCap, Mail, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ConfirmPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-12 w-12 items-center justify-center border-4 border-foreground bg-primary shadow-[4px_4px_0px_0px_#000000]">
              <GraduationCap className="h-7 w-7 text-white" />
            </div>
            <span className="text-2xl font-bold">Anux Learning</span>
          </Link>
        </div>

        <div className="border-4 border-foreground bg-background p-8 shadow-[8px_8px_0px_0px_#000000]">
          <div className="flex flex-col items-center text-center">
            <div className="relative mb-6">
              <div className="flex h-20 w-20 items-center justify-center border-4 border-foreground bg-primary shadow-[4px_4px_0px_0px_#000000]">
                <Mail className="h-10 w-10 text-white" />
              </div>
              <div className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center border-4 border-foreground bg-accent shadow-[2px_2px_0px_0px_#000000]">
                <span className="text-xs font-black text-white">1</span>
              </div>
            </div>

            <h1 className="mb-2 text-2xl font-black">Check your email</h1>
            <p className="mb-4 text-muted-foreground">
              We&apos;ve sent a confirmation link to your email address. Click the link to verify your account and get
              started.
            </p>

            <div className="mb-6 w-full border-4 border-foreground bg-secondary p-4 shadow-[4px_4px_0px_0px_#000000]">
              <ol className="space-y-2 text-left text-sm">
                <li className="flex items-start gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center border-2 border-foreground bg-primary text-xs font-bold text-white">
                    1
                  </span>
                  <span>Open your email inbox</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center border-2 border-foreground bg-secondary text-xs font-bold">
                    2
                  </span>
                  <span>Find the email from Anux Learning</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center border-2 border-foreground bg-secondary text-xs font-bold">
                    3
                  </span>
                  <span>Click &ldquo;Confirm your account&rdquo;</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center border-2 border-foreground bg-secondary text-xs font-bold">
                    4
                  </span>
                  <span>You&apos;ll be redirected to your dashboard</span>
                </li>
              </ol>
            </div>

            <p className="mb-4 text-sm text-muted-foreground">Didn&apos;t receive the email? Check your spam folder.</p>

            <Button
              asChild
              variant="outline"
              className="w-full border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all bg-transparent"
            >
              <Link href="/auth/login" className="flex items-center gap-2">
                Back to sign in
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
