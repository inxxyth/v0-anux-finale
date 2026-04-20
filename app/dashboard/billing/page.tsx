import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PLANS } from "@/lib/products"
import { 
  Check, 
  CreditCard, 
  Download, 
  Calendar, 
  TrendingUp, 
  Users, 
  BookOpen, 
  Award,
  ChevronRight,
  AlertCircle,
  FileText,
  DollarSign
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { materialCard, materialButton, materialIcon, materialTypography, dashboardComponents } from "@/lib/material-design"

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

  // Mock usage data
  const usageData = {
    studyHours: 156,
    notesCreated: 89,
    aiConversations: 234,
    assignmentsCompleted: 12
  }

  // Mock billing history
  const billingHistory = [
    {
      id: "inv_001",
      date: "2024-03-15",
      amount: 2999,
      status: "paid",
      description: "Pro Plan - Monthly"
    },
    {
      id: "inv_002", 
      date: "2024-02-15",
      amount: 2999,
      status: "paid",
      description: "Pro Plan - Monthly"
    },
    {
      id: "inv_003",
      date: "2024-01-15",
      amount: 2999,
      status: "paid",
      description: "Pro Plan - Monthly"
    }
  ]

  // Mock payment methods
  const paymentMethods = [
    {
      id: "pm_001",
      type: "card",
      brand: "visa",
      last4: "4242",
      expMonth: 12,
      expYear: 2025,
      isDefault: true
    }
  ]

  return (
    <div className="min-h-screen bg-surface-1 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header - Material Design */}
        <div className={cn(materialCard.elevated, "p-6")}>
          <h1 className={cn(materialTypography.headlineLarge)}>Billing & Subscription</h1>
          <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>Manage your subscription, payment methods, and billing history</p>
        </div>

        {/* Current Subscription - Material Design */}
        {isActive && subscription && (
          <div className={cn(materialCard.elevated, "p-8")}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className={cn(materialIcon.large, "bg-primary text-white")}>
                    <CreditCard className="w-7 h-7" />
                  </div>
                  <div>
                    <h2 className={cn(materialTypography.headlineMedium)}>Current Plan</h2>
                    <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>Your active subscription</p>
                  </div>
                </div>
                <p className={cn(materialTypography.displayMedium, "text-primary capitalize")}>{currentPlan} Plan</p>
                <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>
                  Next billing date:{" "}
                  {subscription.current_period_end
                    ? new Date(subscription.current_period_end).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })
                    : "N/A"}
                </p>
              </div>
              <div className="bg-green-100 px-4 py-2 rounded-lg">
                <span className={cn(materialTypography.labelMedium, "text-success")}>ACTIVE</span>
              </div>
            </div>

            {/* Usage Statistics - Material Design */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              {[
                { icon: BookOpen, value: usageData.studyHours, label: "Study Hours", color: "bg-primary-100 text-primary" },
                { icon: FileText, value: usageData.notesCreated, label: "Notes Created", color: "bg-green-100 text-success" },
                { icon: Users, value: usageData.aiConversations, label: "AI Conversations", color: "bg-purple-100 text-purple-600" },
                { icon: Award, value: usageData.assignmentsCompleted, label: "Assignments Done", color: "bg-amber-100 text-warning" }
              ].map((stat) => (
                <div key={stat.label} className={cn(dashboardComponents.statCard, "text-center")}>
                  <div className="flex justify-center mb-2">
                    <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", stat.color)}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                  </div>
                  <div className={cn(materialTypography.displayMedium, "text-primary")}>{stat.value}</div>
                  <div className={cn(materialTypography.labelMedium, "text-muted-foreground")}>{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="flex gap-4">
              <Button className={cn(materialButton.contained)}>
                <Download className="w-4 h-4 mr-2" />
                Download Invoice
              </Button>
              <Button variant="outline" className={cn(materialButton.outlined)}>
                <AlertCircle className="w-4 h-4 mr-2" />
                Cancel Subscription
              </Button>
            </div>
          </div>
        )}

        {/* Available Plans - Material Design */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>{isActive ? "Change Plan" : "Choose a Plan"}</h2>
          
          <div className="grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const isCurrent = currentPlan === plan.id && isActive
              return (
                <div
                  key={plan.id}
                  className={cn(
                    "relative p-6 transition-all",
                    dashboardComponents.actionCard,
                    isCurrent ? "ring-2 ring-primary ring-offset-2 bg-primary-50" : ""
                  )}
                >
                  {isCurrent && (
                    <div className="absolute -right-2 -top-4 bg-primary px-3 py-1 rounded-lg shadow-md">
                      <span className={cn(materialTypography.labelSmall, "text-white")}>CURRENT</span>
                    </div>
                  )}
                  
                  <div className="mb-4">
                    <h3 className={cn(materialTypography.titleLarge, "font-medium")}>{plan.name}</h3>
                    <p className={cn(materialTypography.bodyMedium, "text-muted-foreground mt-1")}>{plan.description}</p>
                  </div>
                  
                  <div className="mb-6">
                    <div className="flex items-baseline">
                      <span className={cn(materialTypography.displayLarge, "text-primary")}>${(plan.priceInCents / 100).toFixed(0)}</span>
                      <span className={cn(materialTypography.bodyMedium, "text-muted-foreground ml-1")}>/{plan.interval}</span>
                    </div>
                  </div>
                  
                  <ul className="mb-6 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <div className={cn("flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white mt-0.5 flex-shrink-0")}>
                          <Check className="h-3 w-3" />
                        </div>
                        <span className={cn(materialTypography.bodyMedium)}>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {isCurrent ? (
                    <Button
                      disabled
                      className={cn(materialButton.contained, "w-full opacity-50 cursor-not-allowed")}
                    >
                      Current Plan
                    </Button>
                  ) : (
                    <Button
                      asChild
                      className={cn(materialButton.contained, "w-full")}
                    >
                      <Link href={`/dashboard/billing/checkout?plan=${plan.id}`}>
                        {isActive ? "Switch to " : "Subscribe to "} {plan.name}
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Payment Methods - Material Design */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={cn(materialTypography.headlineMedium)}>Payment Methods</h2>
            <Button className={cn(materialButton.contained)}>
              Add Payment Method
            </Button>
          </div>
          
          <div className="space-y-4">
            {paymentMethods.map((method) => (
              <div key={method.id} className={cn(dashboardComponents.actionCard, "p-4")}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-8 rounded-lg bg-gradient-to-r from-primary to-primary-600 flex items-center justify-center">
                      <CreditCard className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className={cn(materialTypography.titleMedium, "font-medium capitalize")}>{method.brand} ending in {method.last4}</p>
                      <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>Expires {method.expMonth}/{method.expYear}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {method.isDefault && (
                      <span className={cn(materialTypography.labelSmall, "bg-green-100 text-success px-2 py-1 rounded-full")}>DEFAULT</span>
                    )}
                    <Button variant="outline" size="sm" className={cn(materialButton.outlined)}>
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Billing History - Material Design */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Billing History</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-4">
                  <th className={cn(materialTypography.labelMedium, "text-left p-4")}>Date</th>
                  <th className={cn(materialTypography.labelMedium, "text-left p-4")}>Description</th>
                  <th className={cn(materialTypography.labelMedium, "text-left p-4")}>Amount</th>
                  <th className={cn(materialTypography.labelMedium, "text-left p-4")}>Status</th>
                  <th className={cn(materialTypography.labelMedium, "text-left p-4")}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {billingHistory.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-surface-3 hover:bg-surface-2">
                    <td className="p-4">
                      {new Date(invoice.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className={cn(materialTypography.bodyMedium, "p-4")}>{invoice.description}</td>
                    <td className={cn(materialTypography.titleMedium, "font-medium p-4")}>
                      ${(invoice.amount / 100).toFixed(2)}
                    </td>
                    <td className="p-4">
                      <span className={cn(materialTypography.labelSmall, "bg-green-100 text-success px-2 py-1 rounded-full capitalize")}>
                        {invoice.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <Button variant="outline" size="sm" className={cn(materialButton.outlined)}>
                        <Download className="w-4 h-4 mr-1" />
                        Download
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Support - Material Design */}
        <div className={cn(materialCard.elevated, "p-8 bg-primary-50")}>
          <div className="flex items-start gap-4">
            <div className={cn(materialIcon.large, "bg-primary text-white flex-shrink-0")}>
              <AlertCircle className="w-7 h-7" />
            </div>
            <div>
              <h3 className={cn(materialTypography.headlineSmall, "mb-2")}>Need Help with Billing?</h3>
              <p className={cn(materialTypography.bodyMedium, "text-muted-foreground mb-4")}>
                Our support team is here to help you with any questions about your subscription, payments, or billing issues.
              </p>
              <div className="flex gap-4">
                <Button className={cn(materialButton.contained)}>
                  Contact Support
                </Button>
                <Button variant="outline" className={cn(materialButton.outlined)}>
                  View FAQ
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
