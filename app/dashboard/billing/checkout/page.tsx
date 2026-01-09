import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { PLANS } from "@/lib/products"
import { Checkout } from "@/components/checkout"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const planId = params.plan
  const plan = PLANS.find((p) => p.id === planId)

  if (!plan) {
    redirect("/dashboard/billing")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="icon"
          asChild
          className="border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all bg-transparent"
        >
          <Link href="/dashboard/billing">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h2 className="text-2xl font-black">Checkout</h2>
          <p className="text-muted-foreground">
            Subscribe to the {plan.name} plan - ${(plan.priceInCents / 100).toFixed(2)}/{plan.interval}
          </p>
        </div>
      </div>

      <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
        <Checkout planId={plan.id} />
      </div>
    </div>
  )
}
