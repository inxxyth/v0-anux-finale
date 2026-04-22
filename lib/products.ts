export interface Plan {
  id: string
  name: string
  description: string
  priceInCents: number
  interval: "month" | "year"
  features: string[]
}

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    description: "Get started with AI-powered learning basics",
    priceInCents: 0,
    interval: "month",
    features: [
      "AI Tutor (5 messages/day)",
      "Basic Study Planner",
      "Up to 50 Notes",
      "Progress tracking",
      "Mobile access",
    ],
  },
  {
    id: "student",
    name: "Student",
    description: "Perfect for students looking to enhance their learning",
    priceInCents: 999,
    interval: "month",
    features: [
      "Everything in Free",
      "Unlimited AI Tutor",
      "Full Study Planner",
      "Unlimited Notes",
      "Access to all courses",
      "Priority support",
    ],
  },
  {
    id: "educator",
    name: "Educator",
    description: "For teachers and educators who want to create content",
    priceInCents: 2999,
    interval: "month",
    features: [
      "Everything in Student",
      "Create unlimited classes",
      "Quiz Generator",
      "Analytics dashboard",
      "Custom branding",
      "Priority support",
    ],
  },
]
