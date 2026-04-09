"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Brain, Plus, Play, Trophy, Clock, X, CheckCircle, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Quiz = {
  id: string
  title: string
  subject: string | null
  difficulty: string
  question_count: number
  created_at: string
}

type QuizQuestion = {
  id: string
  question: string
  options: string[]
  correct_answer: number
  explanation: string | null
}

type QuizAttempt = {
  id: string
  score: number
  total_questions: number
  completed_at: string
}

const SAMPLE_QUIZZES: Record<string, QuizQuestion[]> = {
  math: [
    {
      id: "1",
      question: "What is 15 x 12?",
      options: ["160", "170", "180", "190"],
      correct_answer: 2,
      explanation: "15 x 12 = 180. You can calculate this as (15 x 10) + (15 x 2) = 150 + 30 = 180",
    },
    {
      id: "2",
      question: "What is the square root of 144?",
      options: ["10", "11", "12", "13"],
      correct_answer: 2,
      explanation: "12 x 12 = 144, so √144 = 12",
    },
    {
      id: "3",
      question: "Solve: 3x + 7 = 22. What is x?",
      options: ["3", "4", "5", "6"],
      correct_answer: 2,
      explanation: "3x + 7 = 22 → 3x = 15 → x = 5",
    },
    {
      id: "4",
      question: "What is 25% of 80?",
      options: ["15", "20", "25", "30"],
      correct_answer: 1,
      explanation: "25% = 1/4, so 80 ÷ 4 = 20",
    },
    {
      id: "5",
      question: "What is the area of a circle with radius 3? (Use π ≈ 3.14)",
      options: ["18.84", "28.26", "9.42", "37.68"],
      correct_answer: 1,
      explanation: "Area = πr² = 3.14 × 9 = 28.26",
    },
  ],
  science: [
    {
      id: "1",
      question: "What is the chemical symbol for water?",
      options: ["H2O", "CO2", "NaCl", "O2"],
      correct_answer: 0,
      explanation: "Water is made of 2 hydrogen atoms and 1 oxygen atom: H₂O",
    },
    {
      id: "2",
      question: "What planet is known as the Red Planet?",
      options: ["Venus", "Mars", "Jupiter", "Saturn"],
      correct_answer: 1,
      explanation: "Mars appears red due to iron oxide (rust) on its surface",
    },
    {
      id: "3",
      question: "What is the powerhouse of the cell?",
      options: ["Nucleus", "Ribosome", "Mitochondria", "Golgi body"],
      correct_answer: 2,
      explanation: "Mitochondria generate most of the cell's ATP (energy)",
    },
    {
      id: "4",
      question: "What is the speed of light?",
      options: ["300,000 m/s", "300,000 km/s", "30,000 km/s", "3,000,000 km/s"],
      correct_answer: 1,
      explanation: "Light travels at approximately 300,000 kilometers per second",
    },
    {
      id: "5",
      question: "What gas do plants absorb from the air?",
      options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
      correct_answer: 2,
      explanation: "Plants absorb CO₂ for photosynthesis and release oxygen",
    },
  ],
  history: [
    {
      id: "1",
      question: "In what year did World War II end?",
      options: ["1943", "1944", "1945", "1946"],
      correct_answer: 2,
      explanation: "WWII ended in 1945 with Germany surrendering in May and Japan in September",
    },
    {
      id: "2",
      question: "Who was the first President of the United States?",
      options: ["Thomas Jefferson", "John Adams", "George Washington", "Benjamin Franklin"],
      correct_answer: 2,
      explanation: "George Washington served from 1789 to 1797",
    },
    {
      id: "3",
      question: "The Renaissance began in which country?",
      options: ["France", "England", "Italy", "Spain"],
      correct_answer: 2,
      explanation: "The Renaissance began in Florence, Italy in the 14th century",
    },
    {
      id: "4",
      question: "Who discovered America in 1492?",
      options: ["Amerigo Vespucci", "Christopher Columbus", "Leif Erikson", "Ferdinand Magellan"],
      correct_answer: 1,
      explanation: "Columbus reached the Americas in 1492, though Vikings arrived earlier",
    },
    {
      id: "5",
      question: "The Great Wall was built to protect China from whom?",
      options: ["Japanese", "Mongols", "Russians", "Indians"],
      correct_answer: 1,
      explanation: "The Great Wall was primarily built to defend against Mongol invasions",
    },
  ],
}

function generateQuestions(subject: string): QuizQuestion[] {
  const category = subject.toLowerCase()
  if (category.includes("math") || category.includes("calcul")) return SAMPLE_QUIZZES.math
  if (
    category.includes("science") ||
    category.includes("bio") ||
    category.includes("chem") ||
    category.includes("phys")
  )
    return SAMPLE_QUIZZES.science
  if (category.includes("history") || category.includes("social")) return SAMPLE_QUIZZES.history
  return SAMPLE_QUIZZES.math // Default
}

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [attempts, setAttempts] = useState<QuizAttempt[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [activeQuiz, setActiveQuiz] = useState<{ quiz: Quiz; questions: QuizQuestion[] } | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([])
  const [showResults, setShowResults] = useState(false)
  const [formData, setFormData] = useState({ title: "", subject: "", difficulty: "medium" })
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const [quizzesResult, attemptsResult] = await Promise.all([
      supabase.from("quizzes").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase
        .from("quiz_attempts")
        .select("*")
        .eq("user_id", user.id)
        .order("completed_at", { ascending: false })
        .limit(10),
    ])

    setQuizzes(quizzesResult.data || [])
    setAttempts(attemptsResult.data || [])
    setIsLoading(false)
  }

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const questions = generateQuestions(formData.subject || formData.title)

    const { data: quiz } = await supabase
      .from("quizzes")
      .insert({
        user_id: user.id,
        title: formData.title,
        subject: formData.subject,
        difficulty: formData.difficulty,
        question_count: questions.length,
      })
      .select()
      .single()

    if (quiz) {
      // Insert questions
      await supabase.from("quiz_questions").insert(
        questions.map((q, index) => ({
          quiz_id: quiz.id,
          question: q.question,
          options: q.options,
          correct_answer: q.correct_answer,
          explanation: q.explanation,
          order_index: index,
        })),
      )
    }

    setShowCreateModal(false)
    setFormData({ title: "", subject: "", difficulty: "medium" })
    setIsSaving(false)
    fetchData()
  }

  const startQuiz = async (quiz: Quiz) => {
    const supabase = createClient()
    const { data: questions } = await supabase
      .from("quiz_questions")
      .select("*")
      .eq("quiz_id", quiz.id)
      .order("order_index", { ascending: true })

    if (questions && questions.length > 0) {
      setActiveQuiz({ quiz, questions })
      setCurrentQuestionIndex(0)
      setSelectedAnswers([])
      setShowResults(false)
    }
  }

  const selectAnswer = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers]
    newAnswers[currentQuestionIndex] = answerIndex
    setSelectedAnswers(newAnswers)
  }

  const nextQuestion = () => {
    if (activeQuiz && currentQuestionIndex < activeQuiz.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1)
    }
  }

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1)
    }
  }

  const finishQuiz = async () => {
    if (!activeQuiz) return

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const score = activeQuiz.questions.reduce((acc, q, i) => {
      return acc + (selectedAnswers[i] === q.correct_answer ? 1 : 0)
    }, 0)

    await supabase.from("quiz_attempts").insert({
      user_id: user.id,
      quiz_id: activeQuiz.quiz.id,
      score,
      total_questions: activeQuiz.questions.length,
      answers: selectedAnswers,
    })

    // Update user stats
    const { data: stats } = await supabase.from("user_stats").select("*").eq("user_id", user.id).maybeSingle()

    if (stats) {
      await supabase
        .from("user_stats")
        .update({
          quizzes_completed: (stats.quizzes_completed || 0) + 1,
          total_xp: (stats.total_xp || 0) + 50 + (score === activeQuiz.questions.length ? 50 : 0),
        })
        .eq("user_id", user.id)
    }

    setShowResults(true)
    fetchData()
  }

  const closeQuiz = () => {
    setActiveQuiz(null)
    setCurrentQuestionIndex(0)
    setSelectedAnswers([])
    setShowResults(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  // Quiz taking view
  if (activeQuiz) {
    const currentQuestion = activeQuiz.questions[currentQuestionIndex]

    if (showResults) {
      const score = activeQuiz.questions.reduce(
        (acc, q, i) => acc + (selectedAnswers[i] === q.correct_answer ? 1 : 0),
        0,
      )
      const percentage = Math.round((score / activeQuiz.questions.length) * 100)

      return (
        <div className="space-y-6">
          <div className="border-4 border-foreground bg-background p-8 shadow-[6px_6px_0px_0px_#0a0a0a] text-center">
            <div className="mb-6">
              <div
                className={`inline-flex h-24 w-24 items-center justify-center border-4 border-foreground ${percentage >= 80 ? "bg-green-500" : percentage >= 60 ? "bg-yellow-500" : "bg-red-500"} shadow-[4px_4px_0px_0px_#0a0a0a]`}
              >
                <Trophy className="h-12 w-12 text-white" />
              </div>
            </div>
            <h2 className="text-3xl font-black mb-2">Quiz Complete!</h2>
            <p className="text-6xl font-black text-primary mb-2">{percentage}%</p>
            <p className="text-xl text-muted-foreground mb-6">
              {score} out of {activeQuiz.questions.length} correct
            </p>

            <div className="space-y-4 text-left max-w-2xl mx-auto">
              {activeQuiz.questions.map((q, i) => (
                <div
                  key={q.id}
                  className={`p-4 border-4 border-foreground ${selectedAnswers[i] === q.correct_answer ? "bg-green-50" : "bg-red-50"}`}
                >
                  <div className="flex items-start gap-3">
                    {selectedAnswers[i] === q.correct_answer ? (
                      <CheckCircle className="h-6 w-6 text-green-600 shrink-0" />
                    ) : (
                      <XCircle className="h-6 w-6 text-red-600 shrink-0" />
                    )}
                    <div>
                      <p className="font-bold">{q.question}</p>
                      <p className="text-sm mt-1">Your answer: {q.options[selectedAnswers[i]] || "Not answered"}</p>
                      {selectedAnswers[i] !== q.correct_answer && (
                        <p className="text-sm text-green-700">Correct: {q.options[q.correct_answer]}</p>
                      )}
                      {q.explanation && <p className="text-sm text-muted-foreground mt-2">{q.explanation}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Button
              onClick={closeQuiz}
              className="mt-6 border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
            >
              Back to Quizzes
            </Button>
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black">{activeQuiz.quiz.title}</h2>
            <p className="text-muted-foreground">
              Question {currentQuestionIndex + 1} of {activeQuiz.questions.length}
            </p>
          </div>
          <Button variant="outline" onClick={closeQuiz} className="border-4 border-foreground bg-transparent">
            <X className="mr-2 h-4 w-4" /> Exit
          </Button>
        </div>

        {/* Progress bar */}
        <div className="h-4 border-4 border-foreground bg-secondary">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${((currentQuestionIndex + 1) / activeQuiz.questions.length) * 100}%` }}
          />
        </div>

        <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <h3 className="text-xl font-bold mb-6">{currentQuestion.question}</h3>
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => selectAnswer(index)}
                className={`w-full text-left p-4 border-4 font-medium transition-all ${
                  selectedAnswers[currentQuestionIndex] === index
                    ? "border-primary bg-primary text-white shadow-[4px_4px_0px_0px_#0a0a0a]"
                    : "border-foreground bg-secondary hover:bg-secondary/80"
                }`}
              >
                <span className="mr-3 inline-flex h-8 w-8 items-center justify-center border-2 border-current font-bold">
                  {String.fromCharCode(65 + index)}
                </span>
                {option}
              </button>
            ))}
          </div>

          <div className="flex justify-between mt-6">
            <Button
              variant="outline"
              onClick={prevQuestion}
              disabled={currentQuestionIndex === 0}
              className="border-4 border-foreground bg-transparent font-bold"
            >
              Previous
            </Button>
            {currentQuestionIndex === activeQuiz.questions.length - 1 ? (
              <Button
                onClick={finishQuiz}
                disabled={selectedAnswers.length !== activeQuiz.questions.length}
                className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
              >
                Finish Quiz
              </Button>
            ) : (
              <Button
                onClick={nextQuestion}
                className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
              >
                Next
              </Button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black">Quizzes</h2>
          <p className="text-muted-foreground">Test your knowledge and track progress</p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Quiz
        </Button>
      </div>

      {/* Recent attempts */}
      {attempts.length > 0 && (
        <div className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]">
          <h3 className="font-bold mb-3">Recent Attempts</h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {attempts.slice(0, 5).map((attempt) => (
              <div key={attempt.id} className="shrink-0 border-4 border-foreground bg-secondary p-3 min-w-[120px]">
                <p className="text-2xl font-black text-primary">
                  {Math.round((attempt.score / attempt.total_questions) * 100)}%
                </p>
                <p className="text-xs text-muted-foreground">
                  {attempt.score}/{attempt.total_questions} correct
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quiz list */}
      {quizzes.length === 0 ? (
        <div className="border-4 border-foreground bg-background p-12 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center border-4 border-foreground bg-secondary">
              <Brain className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="mb-2 text-xl font-bold">No quizzes yet</h3>
            <p className="mb-6 max-w-sm text-muted-foreground">
              Create your first quiz to test your knowledge and earn XP!
            </p>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create your first quiz
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex h-12 w-12 items-center justify-center border-4 border-foreground bg-primary">
                  <Brain className="h-6 w-6 text-white" />
                </div>
                <span
                  className={`px-2 py-1 border-2 border-foreground text-xs font-bold ${
                    quiz.difficulty === "easy"
                      ? "bg-green-100"
                      : quiz.difficulty === "hard"
                        ? "bg-red-100"
                        : "bg-yellow-100"
                  }`}
                >
                  {quiz.difficulty}
                </span>
              </div>
              <h3 className="font-bold text-lg">{quiz.title}</h3>
              {quiz.subject && <p className="text-sm text-primary font-medium">{quiz.subject}</p>}
              <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {quiz.question_count} questions
                </span>
              </div>
              <Button
                onClick={() => startQuiz(quiz)}
                className="w-full mt-4 border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
              >
                <Play className="mr-2 h-4 w-4" />
                Start Quiz
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Create quiz modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md border-4 border-foreground bg-background p-6 shadow-[8px_8px_0px_0px_#0a0a0a]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Create Quiz</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-secondary border-2 border-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateQuiz} className="space-y-4">
              <div className="space-y-2">
                <Label className="font-bold">Title *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="h-12 border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                  placeholder="Math Quiz Chapter 5"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Subject</Label>
                <Input
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="h-12 border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                  placeholder="Mathematics, Science, History..."
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Difficulty</Label>
                <div className="flex gap-2">
                  {["easy", "medium", "hard"].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setFormData({ ...formData, difficulty: d })}
                      className={`flex-1 px-4 py-2 border-4 font-bold capitalize ${formData.difficulty === d ? "border-foreground bg-primary text-white" : "border-foreground/50 bg-secondary"}`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <Button
                type="submit"
                disabled={isSaving}
                className="w-full h-12 border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
              >
                {isSaving ? "Creating..." : "Create Quiz"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
