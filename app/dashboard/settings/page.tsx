"use client"

import type React from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState, useEffect } from "react"
import { Loader2, Save, User, Bell, Shield, CreditCard, LogOut } from "lucide-react"
import { useRouter } from "next/navigation"

export default function SettingsPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [activeTab, setActiveTab] = useState("profile")
  const [subscription, setSubscription] = useState<{ plan: string; status: string } | null>(null)

  // Notification preferences (client-side only for now)
  const [notifications, setNotifications] = useState({
    email: true,
    reminders: true,
    updates: false,
  })

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        setEmail(user.email || "")
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, subscription_status, subscription_plan")
          .eq("id", user.id)
          .maybeSingle()
        if (profile) {
          setFullName(profile.full_name || "")
          if (profile.subscription_status && profile.subscription_plan) {
            setSubscription({ plan: profile.subscription_plan, status: profile.subscription_status })
          }
        }
      }
      setIsFetching(false)
    }
    fetchData()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage(null)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setMessage({ type: "error", text: "Not authenticated" })
      setIsLoading(false)
      return
    }

    const { error } = await supabase.from("profiles").update({ full_name: fullName }).eq("id", user.id)

    if (error) {
      setMessage({ type: "error", text: error.message })
    } else {
      setMessage({ type: "success", text: "Profile updated successfully" })
    }

    setIsLoading(false)
  }

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = "/"
  }

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Shield },
    { id: "billing", label: "Billing", icon: CreditCard },
  ]

  if (isFetching) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black">Settings</h2>
        <p className="text-muted-foreground">Manage your account settings and preferences</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-64 shrink-0">
          <div className="border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 font-bold text-left border-b-4 border-foreground last:border-b-0 ${activeTab === tab.id ? "bg-primary text-white" : "hover:bg-secondary"}`}
              >
                <tab.icon className="h-5 w-5" />
                {tab.label}
              </button>
            ))}
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-4 py-3 font-bold text-left text-destructive hover:bg-destructive/10"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="flex-1">
          {activeTab === "profile" && (
            <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
              <h3 className="mb-4 text-xl font-bold">Profile Information</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="font-bold">
                    Full Name
                  </Label>
                  <Input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-12 border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="font-bold">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    disabled
                    className="h-12 border-4 border-foreground bg-secondary shadow-[4px_4px_0px_0px_#0a0a0a]"
                  />
                  <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                </div>
                {message && (
                  <div
                    className={`border-4 border-foreground p-3 ${message.type === "success" ? "bg-green-100" : "bg-destructive/10"}`}
                  >
                    <p
                      className={`text-sm font-medium ${message.type === "success" ? "text-green-800" : "text-destructive"}`}
                    >
                      {message.text}
                    </p>
                  </div>
                )}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="h-12 border-4 border-foreground font-bold shadow-[6px_6px_0px_0px_#0a0a0a] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a] transition-all"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save changes
                    </>
                  )}
                </Button>
              </form>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
              <h3 className="mb-4 text-xl font-bold">Notification Preferences</h3>
              <div className="space-y-4">
                {[
                  { key: "email", label: "Email Notifications", desc: "Receive updates via email" },
                  { key: "reminders", label: "Study Reminders", desc: "Get reminders for upcoming tasks" },
                  { key: "updates", label: "Product Updates", desc: "News about new features" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 border-4 border-foreground">
                    <div>
                      <p className="font-bold">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <button
                      onClick={() =>
                        setNotifications((prev) => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))
                      }
                      className={`w-14 h-8 border-4 border-foreground relative ${notifications[item.key as keyof typeof notifications] ? "bg-primary" : "bg-secondary"}`}
                    >
                      <div
                        className={`absolute top-0.5 h-5 w-5 border-2 border-foreground bg-white transition-all ${notifications[item.key as keyof typeof notifications] ? "right-0.5" : "left-0.5"}`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
              <h3 className="mb-4 text-xl font-bold">Security Settings</h3>
              <div className="space-y-4">
                <div className="p-4 border-4 border-foreground">
                  <p className="font-bold">Password</p>
                  <p className="text-sm text-muted-foreground mb-3">Change your account password</p>
                  <Button
                    variant="outline"
                    className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all bg-transparent"
                  >
                    Change Password
                  </Button>
                </div>
                <div className="p-4 border-4 border-foreground">
                  <p className="font-bold">Active Sessions</p>
                  <p className="text-sm text-muted-foreground mb-3">Manage your active sessions</p>
                  <div className="flex items-center gap-3 p-3 bg-secondary border-2 border-foreground">
                    <div className="h-3 w-3 bg-green-500 rounded-full" />
                    <span className="text-sm">Current session (this device)</span>
                  </div>
                </div>
                <div className="p-4 border-4 border-destructive bg-destructive/5">
                  <p className="font-bold text-destructive">Danger Zone</p>
                  <p className="text-sm text-muted-foreground mb-3">Permanently delete your account</p>
                  <Button
                    variant="destructive"
                    className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
                  >
                    Delete Account
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "billing" && (
            <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
              <h3 className="mb-4 text-xl font-bold">Billing & Subscription</h3>
              <div className="space-y-4">
                <div className="p-4 border-4 border-foreground">
                  <p className="font-bold">Current Plan</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span
                      className={`px-3 py-1 border-4 border-foreground font-bold ${subscription ? "bg-primary text-white" : "bg-secondary"}`}
                    >
                      {subscription?.plan || "Free"}
                    </span>
                    {subscription?.status === "active" && (
                      <span className="px-2 py-0.5 bg-green-500 text-white text-xs font-bold">ACTIVE</span>
                    )}
                  </div>
                </div>
                {!subscription && (
                  <div className="p-4 border-4 border-primary bg-primary/5">
                    <p className="font-bold">Upgrade to Pro</p>
                    <p className="text-sm text-muted-foreground mb-3">
                      Get access to all features including AI Tutor, unlimited classes, and more.
                    </p>
                    <Button
                      onClick={() => router.push("/dashboard/billing")}
                      className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
                    >
                      View Plans
                    </Button>
                  </div>
                )}
                {subscription && (
                  <div className="p-4 border-4 border-foreground">
                    <p className="font-bold">Manage Subscription</p>
                    <p className="text-sm text-muted-foreground mb-3">Update payment method or cancel subscription</p>
                    <Button
                      variant="outline"
                      className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all bg-transparent"
                    >
                      Manage Billing
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
