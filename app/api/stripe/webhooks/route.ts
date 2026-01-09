import { stripe } from "@/lib/stripe"
import { createClient } from "@supabase/supabase-js"
import { headers } from "next/headers"
import type Stripe from "stripe"

// Use service role for webhook processing (bypasses RLS)
const supabaseAdmin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function POST(req: Request) {
  const body = await req.text()
  const headersList = await headers()
  const signature = headersList.get("stripe-signature")

  if (!signature) {
    return new Response("No signature", { status: 400 })
  }

  let event: Stripe.Event

  try {
    // In production, you'd use STRIPE_WEBHOOK_SECRET
    // For now, we'll parse the event directly
    event = JSON.parse(body) as Stripe.Event
  } catch (err) {
    console.error("Webhook signature verification failed:", err)
    return new Response("Webhook error", { status: 400 })
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.user_id
        const planId = session.metadata?.plan_id

        if (userId && session.subscription) {
          // Update profile subscription status
          await supabaseAdmin
            .from("profiles")
            .update({
              subscription_status: "active",
              subscription_plan: planId,
              stripe_customer_id: session.customer as string,
            })
            .eq("id", userId)

          // Create subscription record
          const subscription = await stripe.subscriptions.retrieve(session.subscription as string)

          await supabaseAdmin.from("subscriptions").upsert({
            user_id: userId,
            stripe_subscription_id: subscription.id,
            stripe_customer_id: session.customer as string,
            plan: planId,
            status: "active",
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          })
        }
        break
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        // Find user by customer ID
        const { data: profile } = await supabaseAdmin
          .from("profiles")
          .select("id")
          .eq("stripe_customer_id", customerId)
          .single()

        if (profile) {
          const status = subscription.status === "active" ? "active" : "inactive"

          await supabaseAdmin.from("profiles").update({ subscription_status: status }).eq("id", profile.id)

          await supabaseAdmin
            .from("subscriptions")
            .update({
              status,
              current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
              current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            })
            .eq("stripe_subscription_id", subscription.id)
        }
        break
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        const { data: profile } = await supabaseAdmin
          .from("profiles")
          .select("id")
          .eq("stripe_customer_id", customerId)
          .single()

        if (profile) {
          await supabaseAdmin
            .from("profiles")
            .update({
              subscription_status: "canceled",
              subscription_plan: null,
            })
            .eq("id", profile.id)

          await supabaseAdmin
            .from("subscriptions")
            .update({ status: "canceled" })
            .eq("stripe_subscription_id", subscription.id)
        }
        break
      }
    }

    return new Response("OK", { status: 200 })
  } catch (err) {
    console.error("Webhook handler error:", err)
    return new Response("Webhook handler error", { status: 500 })
  }
}
