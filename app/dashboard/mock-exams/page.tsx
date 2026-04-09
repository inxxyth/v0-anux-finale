"use client"

import { useState } from "react"
import { ClipboardList, Play, Clock, CheckCircle, XCircle, ChevronLeft, Trophy, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

type Question = {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

type Exam = {
  id: string
  title: string
  subject: string
  duration: number // in minutes
  questions: Question[]
  color: string
}

type ExamResult = {
  examId: string
  answers: number[]
  score: number
  totalQuestions: number
  timeTaken: number
  completedAt: Date
}

// Sample mock exams
const MOCK_EXAMS: Exam[] = [
  {
    id: "math-algebra",
    title: "Algebra Fundamentals",
    subject: "Mathematics",
    duration: 20,
    color: "#3B82F6",
    questions: [
      {
        id: "m1",
        question: "Solve for x: 2x + 5 = 15",
        options: ["x = 5", "x = 10", "x = 7.5", "x = 4"],
        correctIndex: 0,
        explanation: "Subtract 5 from both sides: 2x = 10. Then divide by 2: x = 5.",
      },
      {
        id: "m2",
        question: "What is the value of 3^2 + 4^2?",
        options: ["25", "49", "12", "7"],
        correctIndex: 0,
        explanation: "3^2 = 9 and 4^2 = 16. So 9 + 16 = 25.",
      },
      {
        id: "m3",
        question: "Simplify: (x + 2)(x - 2)",
        options: ["x^2 - 4", "x^2 + 4", "x^2 - 2x", "2x - 4"],
        correctIndex: 0,
        explanation: "This is a difference of squares: (a+b)(a-b) = a^2 - b^2. So (x+2)(x-2) = x^2 - 4.",
      },
      {
        id: "m4",
        question: "If y = 3x - 2, what is y when x = 4?",
        options: ["10", "14", "8", "12"],
        correctIndex: 0,
        explanation: "Substitute x = 4: y = 3(4) - 2 = 12 - 2 = 10.",
      },
      {
        id: "m5",
        question: "What is the slope of the line y = 2x + 3?",
        options: ["2", "3", "5", "1"],
        correctIndex: 0,
        explanation: "In y = mx + b form, m is the slope. Here m = 2.",
      },
    ],
  },
  {
    id: "science-biology",
    title: "Cell Biology Basics",
    subject: "Biology",
    duration: 15,
    color: "#10B981",
    questions: [
      {
        id: "b1",
        question: "What organelle is known as the 'powerhouse of the cell'?",
        options: ["Mitochondria", "Nucleus", "Ribosome", "Golgi apparatus"],
        correctIndex: 0,
        explanation: "Mitochondria produce ATP through cellular respiration, providing energy for the cell.",
      },
      {
        id: "b2",
        question: "What is the function of the cell membrane?",
        options: ["Controls what enters/exits the cell", "Produces energy", "Stores DNA", "Makes proteins"],
        correctIndex: 0,
        explanation: "The cell membrane is selectively permeable, controlling the movement of substances in and out.",
      },
      {
        id: "b3",
        question: "Which organelle contains the cell's genetic material?",
        options: ["Nucleus", "Mitochondria", "Chloroplast", "Vacuole"],
        correctIndex: 0,
        explanation: "The nucleus houses DNA, which contains the genetic instructions for the cell.",
      },
      {
        id: "b4",
        question: "What process do plants use to make food?",
        options: ["Photosynthesis", "Respiration", "Fermentation", "Osmosis"],
        correctIndex: 0,
        explanation: "Photosynthesis converts light energy, water, and CO2 into glucose and oxygen.",
      },
    ],
  },
  {
    id: "history-ww2",
    title: "World War II",
    subject: "History",
    duration: 25,
    color: "#F59E0B",
    questions: [
      {
        id: "h1",
        question: "In what year did World War II begin?",
        options: ["1939", "1941", "1937", "1940"],
        correctIndex: 0,
        explanation: "WWII began on September 1, 1939, when Germany invaded Poland.",
      },
      {
        id: "h2",
        question: "Which event brought the United States into WWII?",
        options: ["Attack on Pearl Harbor", "D-Day", "Battle of Britain", "Fall of France"],
        correctIndex: 0,
        explanation: "Japan's attack on Pearl Harbor on December 7, 1941, led the US to declare war.",
      },
      {
        id: "h3",
        question: "Who was the British Prime Minister during most of WWII?",
        options: ["Winston Churchill", "Neville Chamberlain", "Clement Attlee", "Anthony Eden"],
        correctIndex: 0,
        explanation: "Churchill served as PM from 1940-1945, leading Britain through most of the war.",
      },
      {
        id: "h4",
        question: "What was D-Day?",
        options: ["Allied invasion of Normandy", "German invasion of Poland", "Bombing of Hiroshima", "Battle of Stalingrad"],
        correctIndex: 0,
        explanation: "D-Day (June 6, 1944) was the Allied invasion of Nazi-occupied France at Normandy.",
      },
      {
        id: "h5",
        question: "In what year did World War II end?",
        options: ["1945", "1944", "1946", "1943"],
        correctIndex: 0,
        explanation: "WWII ended in 1945 with Germany's surrender in May and Japan's in September.",
      },
    ],
  },
  {
    id: "english-grammar",
    title: "English Grammar",
    subject: "English",
    duration: 15,
    color: "#8B5CF6",
    questions: [
      {
        id: "e1",
        question: "Which sentence uses the correct form of 'their/there/they're'?",
        options: ["They're going to the park.", "Their going to the park.", "There going to the park.", "Thier going to the park."],
        correctIndex: 0,
        explanation: "They're is a contraction of 'they are'. 'Their' shows possession, 'there' indicates place.",
      },
      {
        id: "e2",
        question: "What is a noun?",
        options: ["A person, place, thing, or idea", "An action word", "A describing word", "A connecting word"],
        correctIndex: 0,
        explanation: "Nouns name people, places, things, or ideas (e.g., teacher, school, book, freedom).",
      },
      {
        id: "e3",
        question: "Which word is an adverb in: 'She runs quickly'?",
        options: ["quickly", "She", "runs", "None of these"],
        correctIndex: 0,
        explanation: "Adverbs modify verbs and often end in -ly. 'Quickly' describes how she runs.",
      },
    ],
  },
]

export default function MockExamsPage() {
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [timeLeft, setTimeLeft] = useState(0)
  const [isExamActive, setIsExamActive] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [examHistory, setExamHistory] = useState<ExamResult[]>([])

  const startExam = (exam: Exam) => {
    setSelectedExam(exam)
    setCurrentQuestionIndex(0)
    setAnswers(new Array(exam.questions.length).fill(-1))
    setTimeLeft(exam.duration * 60)
    setIsExamActive(true)
    setShowResults(false)

    // Start timer
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          submitExam()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const selectAnswer = (answerIndex: number) => {
    const newAnswers = [...answers]
    newAnswers[currentQuestionIndex] = answerIndex
    setAnswers(newAnswers)
  }

  const nextQuestion = () => {
    if (selectedExam && currentQuestionIndex < selectedExam.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const submitExam = () => {
    if (!selectedExam) return

    const score = answers.reduce((acc, answer, index) => {
      return acc + (answer === selectedExam.questions[index].correctIndex ? 1 : 0)
    }, 0)

    const result: ExamResult = {
      examId: selectedExam.id,
      answers,
      score,
      totalQuestions: selectedExam.questions.length,
      timeTaken: selectedExam.duration * 60 - timeLeft,
      completedAt: new Date(),
    }

    setExamHistory([result, ...examHistory])
    setIsExamActive(false)
    setShowResults(true)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-600"
    if (percentage >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  // Results View
  if (showResults && selectedExam) {
    const score = answers.reduce((acc, answer, index) => {
      return acc + (answer === selectedExam.questions[index].correctIndex ? 1 : 0)
    }, 0)
    const percentage = Math.round((score / selectedExam.questions.length) * 100)

    return (
      <div className="space-y-6">
        <Button
          variant="outline"
          onClick={() => {
            setSelectedExam(null)
            setShowResults(false)
          }}
          className="border-4 border-foreground font-bold"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Exams
        </Button>

        {/* Score Card */}
        <div className="border-4 border-foreground bg-background p-8 shadow-[8px_8px_0px_0px_#0a0a0a]">
          <div className="flex flex-col items-center text-center">
            <div
              className="flex h-24 w-24 items-center justify-center border-4 border-foreground mb-4"
              style={{ backgroundColor: selectedExam.color }}
            >
              <Trophy className="h-12 w-12 text-white" />
            </div>
            <h2 className="text-2xl font-black mb-2">Exam Complete!</h2>
            <p className={`text-5xl font-black ${getScoreColor(percentage)}`}>{percentage}%</p>
            <p className="text-muted-foreground mt-2">
              You got {score} out of {selectedExam.questions.length} questions correct
            </p>
            <Button
              onClick={() => startExam(selectedExam)}
              className="mt-6 border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Retry Exam
            </Button>
          </div>
        </div>

        {/* Question Review */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold">Review Answers</h3>
          {selectedExam.questions.map((q, index) => {
            const isCorrect = answers[index] === q.correctIndex
            return (
              <div
                key={q.id}
                className={`border-4 border-foreground p-4 shadow-[4px_4px_0px_0px_#0a0a0a] ${isCorrect ? "bg-green-50" : "bg-red-50"}`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center border-2 border-foreground ${isCorrect ? "bg-green-500" : "bg-red-500"} text-white`}
                  >
                    {isCorrect ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold mb-2">
                      {index + 1}. {q.question}
                    </p>
                    <div className="space-y-1 text-sm">
                      {q.options.map((option, optIndex) => (
                        <div
                          key={optIndex}
                          className={`p-2 border-2 ${
                            optIndex === q.correctIndex
                              ? "border-green-500 bg-green-100"
                              : optIndex === answers[index] && optIndex !== q.correctIndex
                                ? "border-red-500 bg-red-100"
                                : "border-gray-200"
                          }`}
                        >
                          {option}
                          {optIndex === q.correctIndex && <span className="ml-2 text-green-600 font-bold">(Correct)</span>}
                          {optIndex === answers[index] && optIndex !== q.correctIndex && (
                            <span className="ml-2 text-red-600 font-bold">(Your answer)</span>
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground bg-secondary p-2 border-2 border-foreground">
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // Exam Taking View
  if (isExamActive && selectedExam) {
    const currentQuestion = selectedExam.questions[currentQuestionIndex]
    const answeredCount = answers.filter((a) => a !== -1).length

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]">
          <div>
            <h2 className="font-bold">{selectedExam.title}</h2>
            <p className="text-sm text-muted-foreground">
              Question {currentQuestionIndex + 1} of {selectedExam.questions.length}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 font-bold ${timeLeft < 60 ? "text-red-600" : ""}`}>
              <Clock className="h-5 w-5" />
              {formatTime(timeLeft)}
            </div>
            <Button
              onClick={submitExam}
              variant="outline"
              className="border-2 border-foreground font-bold"
            >
              Submit ({answeredCount}/{selectedExam.questions.length})
            </Button>
          </div>
        </div>

        {/* Question Card */}
        <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <p className="text-lg font-bold mb-6">{currentQuestion.question}</p>
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => selectAnswer(index)}
                className={`w-full text-left p-4 border-4 font-medium transition-all ${
                  answers[currentQuestionIndex] === index
                    ? "border-primary bg-primary/10"
                    : "border-foreground hover:bg-secondary"
                }`}
              >
                <span className="inline-flex h-6 w-6 items-center justify-center border-2 border-current mr-3 text-sm">
                  {String.fromCharCode(65 + index)}
                </span>
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            onClick={prevQuestion}
            disabled={currentQuestionIndex === 0}
            variant="outline"
            className="border-4 border-foreground font-bold"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>
          {currentQuestionIndex === selectedExam.questions.length - 1 ? (
            <Button
              onClick={submitExam}
              className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Submit Exam
            </Button>
          ) : (
            <Button
              onClick={nextQuestion}
              className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
            >
              Next
              <ChevronLeft className="ml-2 h-4 w-4 rotate-180" />
            </Button>
          )}
        </div>

        {/* Question Navigator */}
        <div className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]">
          <p className="text-sm font-bold mb-2">Question Navigator</p>
          <div className="flex flex-wrap gap-2">
            {selectedExam.questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`h-8 w-8 border-2 font-bold text-sm ${
                  currentQuestionIndex === index
                    ? "border-primary bg-primary text-white"
                    : answers[index] !== -1
                      ? "border-green-500 bg-green-100"
                      : "border-foreground"
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Exam List View
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black">Mock Exams</h2>
        <p className="text-muted-foreground">Practice with timed exams across different subjects</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
        {MOCK_EXAMS.map((exam) => (
          <div
            key={exam.id}
            className="border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_#0a0a0a] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_#0a0a0a] transition-all"
          >
            <div className="h-2" style={{ backgroundColor: exam.color }} />
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div
                  className="flex h-12 w-12 items-center justify-center border-4 border-foreground"
                  style={{ backgroundColor: exam.color }}
                >
                  <ClipboardList className="h-6 w-6 text-white" />
                </div>
                <span className="px-3 py-1 text-xs font-bold border-2 border-foreground bg-secondary">
                  {exam.subject}
                </span>
              </div>
              <h3 className="text-xl font-bold mb-2">{exam.title}</h3>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {exam.duration} min
                </span>
                <span>{exam.questions.length} questions</span>
              </div>
              <Button
                onClick={() => startExam(exam)}
                className="w-full border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
                style={{ backgroundColor: exam.color }}
              >
                <Play className="mr-2 h-4 w-4" />
                Start Exam
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Results */}
      {examHistory.length > 0 && (
        <div className="border-4 border-foreground bg-background p-6 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <h3 className="text-xl font-bold mb-4">Recent Results</h3>
          <div className="space-y-3">
            {examHistory.slice(0, 5).map((result, index) => {
              const exam = MOCK_EXAMS.find((e) => e.id === result.examId)
              const percentage = Math.round((result.score / result.totalQuestions) * 100)
              return (
                <div key={index} className="flex items-center justify-between border-2 border-foreground p-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-10 w-10 flex items-center justify-center border-2 border-foreground"
                      style={{ backgroundColor: exam?.color }}
                    >
                      <ClipboardList className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-bold">{exam?.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {result.completedAt.toLocaleDateString()} - {formatTime(result.timeTaken)}
                      </p>
                    </div>
                  </div>
                  <div className={`text-2xl font-black ${getScoreColor(percentage)}`}>{percentage}%</div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
