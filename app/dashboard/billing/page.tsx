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

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoSm = "border-2 border-foreground shadow-[3px_3px_0_0_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"
const neoBtn = "border-[3px] border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"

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
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className={cn(neoCard, "p-6")}>
          <h1 className="text-3xl font-black">Billing & Subscription</h1>
          <p className="text-muted-foreground">Manage your subscription, payment methods, and billing history</p>
        </div>

        {/* Current Subscription */}
        {isActive && subscription && (
          <div className={cn(neoCard, "p-8")}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 border-4 border-black rounded flex items-center justify-center bg-blue-600">
                    <CreditCard className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">Current Plan</h2>
                    <p className="text-gray-600">Your active subscription</p>
                  </div>
                </div>
                <p className="text-3xl font-black capitalize text-blue-600">{currentPlan} Plan</p>
                <p className="mt-2 text-gray-600">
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
              <div className="border-4 border-black bg-green-100 px-4 py-2">
                <span className="font-bold text-green-800">ACTIVE</span>
              </div>
            </div>

            {/* Usage Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 border-4 border-black p-4 text-center">
                <div className="flex justify-center mb-2">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                </div>
                <div className="text-2xl font-bold">{usageData.studyHours}</div>
                <div className="text-sm font-semibold">Study Hours</div>
              </div>
              <div className="bg-green-50 border-4 border-black p-4 text-center">
                <div className="flex justify-center mb-2">
                  <FileText className="w-6 h-6 text-green-600" />
                </div>
                <div className="text-2xl font-bold">{usageData.notesCreated}</div>
                <div className="text-sm font-semibold">Notes Created</div>
              </div>
              <div className="bg-purple-50 border-4 border-black p-4 text-center">
                <div className="flex justify-center mb-2">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <div className="text-2xl font-bold">{usageData.aiConversations}</div>
                <div className="text-sm font-semibold">AI Conversations</div>
              </div>
              <div className="bg-yellow-50 border-4 border-black p-4 text-center">
                <div className="flex justify-center mb-2">
                  <Award className="w-6 h-6 text-yellow-600" />
                </div>
                <div className="text-2xl font-bold">{usageData.assignmentsCompleted}</div>
                <div className="text-sm font-semibold">Assignments Done</div>
              </div>
            </div>

            <div className="flex gap-4">
              <Button className={cn(neoBtn, "bg-primary text-primary-foreground")}>
                <Download className="w-4 h-4 mr-2" />
                Download Invoice
              </Button>
              <Button variant="outline" className={cn(neoBtn, "bg-background")}>
                <AlertCircle className="w-4 h-4 mr-2" />
                Cancel Subscription
              </Button>
            </div>
          </div>
        )}

        {/* Available Plans */}
        <div className={cn(neoCard, "p-8")}>
          <h2 className="text-2xl font-black mb-6">{isActive ? "Change Plan" : "Choose a Plan"}</h2>
          
          <div className="grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const isCurrent = currentPlan === plan.id && isActive
              return (
                <div
                  key={plan.id}
                  className={cn(
                    "relative p-6 transition-all",
                    neoCard,
                    "hover:shadow-[8px_8px_0px_0px_#000000]",
                    isCurrent ? "ring-4 ring-primary ring-offset-4 bg-primary/10" : "bg-background"
                  )}
                >
                  {isCurrent && (
                    <div className="absolute -right-2 -top-4 border-4 border-black bg-blue-600 px-3 py-1 shadow-[2px_2px_0px_0px_#000000]">
                      <span className="text-sm font-bold text-white">CURRENT</span>
                    </div>
                  )}
                  
                  <div className="mb-4">
                    <h3 className="text-xl font-bold">{plan.name}</h3>
                    <p className="text-gray-600 mt-1">{plan.description}</p>
                  </div>
                  
                  <div className="mb-6">
                    <div className="flex items-baseline">
                      <span className="text-4xl font-black">${(plan.priceInCents / 100).toFixed(0)}</span>
                      <span className="text-gray-600 ml-1">/{plan.interval}</span>
                    </div>
                  </div>
                  
                  <ul className="mb-6 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <div className="flex h-5 w-5 items-center justify-center border-2 border-black bg-blue-600 mt-0.5 flex-shrink-0">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {isCurrent ? (
                    <Button
                      disabled
                      className="w-full border-4 border-black font-bold shadow-[4px_4px_0px_0px_#000000]"
                    >
                      Current Plan
                    </Button>
                  ) : (
                    <Button
                      asChild
                      className="w-full bg-blue-600 text-white border-4 border-black font-bold shadow-[4px_4px_0px_0px_#000000] hover:bg-blue-700 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"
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

        {/* Payment Methods */}
        <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Payment Methods</h2>
            <Button className="bg-blue-600 text-white border-4 border-black px-4 py-2 font-bold hover:bg-blue-700">
              Add Payment Method
            </Button>
          </div>
          
          <div className="space-y-4">
            {paymentMethods.map((method) => (
              <div key={method.id} className="border-4 border-black rounded-none p-4 bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-8 border-2 border-black rounded bg-gradient-to-r from-blue-600 to-blue-400 flex items-center justify-center">
                      <CreditCard className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold capitalize">{method.brand} ending in {method.last4}</p>
                      <p className="text-sm text-gray-600">Expires {method.expMonth}/{method.expYear}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {method.isDefault && (
                      <span className="border-2 border-black bg-green-100 px-2 py-1 text-xs font-bold">DEFAULT</span>
                    )}
                    <Button variant="outline" size="sm" className="border-2 border-black font-bold">
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Billing History */}
        <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h2 className="text-2xl font-bold mb-6">Billing History</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-4 border-black">
                  <th className="text-left p-4 font-bold">Date</th>
                  <th className="text-left p-4 font-bold">Description</th>
                  <th className="text-left p-4 font-bold">Amount</th>
                  <th className="text-left p-4 font-bold">Status</th>
                  <th className="text-left p-4 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {billingHistory.map((invoice) => (
                  <tr key={invoice.id} className="border-b-2 border-black">
                    <td className="p-4">
                      {new Date(invoice.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="p-4 font-semibold">{invoice.description}</td>
                    <td className="p-4 font-bold">
                      ${(invoice.amount / 100).toFixed(2)}
                    </td>
                    <td className="p-4">
                      <span className="border-2 border-black bg-green-100 px-2 py-1 text-xs font-bold capitalize">
                        {invoice.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <Button variant="outline" size="sm" className="border-2 border-black font-bold">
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

        {/* Support */}
        <div className="bg-blue-100 border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 border-4 border-black rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-2">Need Help with Billing?</h3>
              <p className="text-gray-700 mb-4">
                Our support team is here to help you with any questions about your subscription, payments, or billing issues.
              </p>
              <div className="flex gap-4">
                <Button className="bg-blue-600 text-white border-4 border-black px-4 py-2 font-bold hover:bg-blue-700">
                  Contact Support
                </Button>
                <Button variant="outline" className="border-4 border-black px-4 py-2 font-bold hover:bg-gray-100">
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
