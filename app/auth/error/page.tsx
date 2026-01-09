import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GraduationCap, AlertTriangle } from "lucide-react"

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams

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
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center border-4 border-foreground bg-destructive/10">
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
            <h1 className="text-2xl font-black">Something went wrong</h1>
            <p className="mt-2 text-muted-foreground">
              {params?.error ? `Error: ${params.error}` : "An unexpected error occurred during authentication."}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Button
              asChild
              className="h-12 w-full border-4 border-foreground font-bold shadow-[6px_6px_0px_0px_#0a0a0a] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a] transition-all"
            >
              <Link href="/auth/login">Try again</Link>
            </Button>
            <Button
              variant="outline"
              asChild
              className="h-12 w-full border-4 border-foreground font-bold shadow-[6px_6px_0px_0px_#0a0a0a] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a] transition-all bg-transparent"
            >
              <Link href="/">Go home</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
