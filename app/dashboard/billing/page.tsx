import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PLANS } from "@/lib/products"
import { Check, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function BillingPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "active")
    .single()

  const currentPlan = profile?.subscription_plan
  const isActive = profile?.subscription_status === "active"

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black">Billing</h2>
        <p className="text-muted-foreground">Manage your subscription and billing information</p>
      </div>

      {isActive && subscription && (
        <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                <h3 className="text-xl font-bold">Current Plan</h3>
              </div>
              <p className="mt-1 text-2xl font-black capitalize text-primary">{currentPlan} Plan</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Next billing date:{" "}
                {subscription.current_period_end
                  ? new Date(subscription.current_period_end).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
            <div className="border-4 border-foreground bg-green-100 px-3 py-1">
              <span className="font-bold text-green-800">Active</span>
            </div>
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-4 text-xl font-bold">{isActive ? "Change Plan" : "Choose a Plan"}</h3>
        <div className="grid gap-6 md:grid-cols-2">
          {PLANS.map((plan) => {
            const isCurrent = currentPlan === plan.id && isActive
            return (
              <div
                key={plan.id}
                className={`relative border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a] ${
                  isCurrent ? "ring-4 ring-primary ring-offset-4" : ""
                }`}
              >
                {isCurrent && (
                  <div className="absolute -right-2 -top-4 border-4 border-foreground bg-primary px-3 py-1 shadow-[2px_2px_0px_0px_#0a0a0a]">
                    <span className="text-sm font-bold text-white">CURRENT</span>
                  </div>
                )}
                <h4 className="text-xl font-bold">{plan.name}</h4>
                <p className="mt-1 text-muted-foreground">{plan.description}</p>
                <div className="my-4">
                  <span className="text-4xl font-black">${(plan.priceInCents / 100).toFixed(0)}</span>
                  <span className="text-muted-foreground">/{plan.interval}</span>
                </div>
                <ul className="mb-6 space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm">
                      <div className="flex h-5 w-5 items-center justify-center border-2 border-foreground bg-primary">
                        <Check className="h-3 w-3 text-white" />
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>
                {isCurrent ? (
                  <Button
                    disabled
                    className="w-full border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
                  >
                    Current Plan
                  </Button>
                ) : (
                  <Button
                    asChild
                    className="w-full border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
                  >
                    <Link href={`/dashboard/billing/checkout?plan=${plan.id}`}>
                      {isActive ? "Switch to " : "Subscribe to "} {plan.name}
                    </Link>
                  </Button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
