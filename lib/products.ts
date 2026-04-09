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
      "Unlimited Classes",
      "AI Tutor Chat",
      "AI-Generated Notes",
      "Flashcard Decks",
      "Study Planner with Calendar",
      "Mock Exams",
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
      "AI Quiz Generator",
      "Analytics dashboard",
      "Priority support",
      "Custom branding",
    ],
  },
]
