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
    id: "student",
    name: "Student",
    description: "Perfect for students looking to enhance their learning",
    priceInCents: 999,
    interval: "month",
    features: [
      "Access to all courses",
      "AI Tutor (coming soon)",
      "Study Planner",
      "Progress tracking",
      "Mobile access",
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
      "Quiz Generator (coming soon)",
      "Analytics dashboard",
      "Priority support",
      "Custom branding",
    ],
  },
]
