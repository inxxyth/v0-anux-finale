"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Layers, Plus, Trash2, Play, RotateCcw, ChevronLeft, ChevronRight, X, Sparkles, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Flashcard = {
  id: string
  front: string
  back: string
  deck_id: string
}

type Deck = {
  id: string
  name: string
  description: string | null
  color: string
  cards: Flashcard[]
}

// Local storage fallback when DB unavailable
const STORAGE_KEY = "anux_flashcards"

const getLocalDecks = (): Deck[] => {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored ? JSON.parse(stored) : []
}

const saveLocalDecks = (decks: Deck[]) => {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(decks))
}

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#06B6D4", "#84CC16"]

export default function FlashcardsPage() {
  const [decks, setDecks] = useState<Deck[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showDeckModal, setShowDeckModal] = useState(false)
  const [showCardModal, setShowCardModal] = useState(false)
  const [showStudyMode, setShowStudyMode] = useState(false)
  const [activeDeck, setActiveDeck] = useState<Deck | null>(null)
  const [deckForm, setDeckForm] = useState({ name: "", description: "", color: COLORS[0] })
  const [cardForm, setCardForm] = useState({ front: "", back: "" })
  const [isSaving, setIsSaving] = useState(false)
  const [useLocalStorage, setUseLocalStorage] = useState(false)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [aiTopic, setAiTopic] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    fetchDecks()
  }, [])

  const fetchDecks = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        // Use local storage if no user
        setDecks(getLocalDecks())
        setUseLocalStorage(true)
        setIsLoading(false)
        return
      }

      const { data: deckData, error } = await supabase
        .from("flashcard_decks")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (error) {
        // Table doesn't exist, use local storage
        setDecks(getLocalDecks())
        setUseLocalStorage(true)
      } else {
        // Fetch cards for each deck
        const decksWithCards: Deck[] = []
        for (const deck of deckData || []) {
          const { data: cards } = await supabase
            .from("flashcards")
            .select("*")
            .eq("deck_id", deck.id)
          decksWithCards.push({ ...deck, cards: cards || [] })
        }
        setDecks(decksWithCards)
        setUseLocalStorage(false)
      }
    } catch {
      setDecks(getLocalDecks())
      setUseLocalStorage(true)
    } finally {
      setIsLoading(false)
    }
  }

  const generateAICards = async () => {
    if (!aiTopic.trim()) return
    setIsGenerating(true)

    // Demo flashcard generation
    const demoCards = [
      { front: `What is ${aiTopic}?`, back: `${aiTopic} is a concept that involves understanding key principles and their applications.` },
      { front: `Why is ${aiTopic} important?`, back: `Understanding ${aiTopic} helps build foundational knowledge and critical thinking skills.` },
      { front: `Name 3 key aspects of ${aiTopic}`, back: `1. Core principles\n2. Practical applications\n3. Historical context` },
      { front: `How do you apply ${aiTopic}?`, back: `Apply ${aiTopic} through practice, real-world examples, and connecting it to related concepts.` },
      { front: `Common misconceptions about ${aiTopic}?`, back: `Many assume ${aiTopic} is simple, but it requires deep understanding of underlying principles.` },
    ]

    setTimeout(() => {
      if (activeDeck) {
        const newCards = demoCards.map((c, i) => ({
          id: `temp-${Date.now()}-${i}`,
          front: c.front,
          back: c.back,
          deck_id: activeDeck.id,
        }))
        
        const updatedDeck = { ...activeDeck, cards: [...activeDeck.cards, ...newCards] }
        const updatedDecks = decks.map((d) => (d.id === activeDeck.id ? updatedDeck : d))
        setDecks(updatedDecks)
        setActiveDeck(updatedDeck)
        
        if (useLocalStorage) saveLocalDecks(updatedDecks)
      }
      setAiTopic("")
      setIsGenerating(false)
    }, 1000)
  }

  const createDeck = async () => {
    if (!deckForm.name.trim()) return
    setIsSaving(true)

    const newDeck: Deck = {
      id: `deck-${Date.now()}`,
      name: deckForm.name,
      description: deckForm.description || null,
      color: deckForm.color,
      cards: [],
    }

    if (useLocalStorage) {
      const updated = [newDeck, ...decks]
      setDecks(updated)
      saveLocalDecks(updated)
    } else {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data, error } = await supabase
            .from("flashcard_decks")
            .insert({ user_id: user.id, name: deckForm.name, description: deckForm.description, color: deckForm.color })
            .select()
            .single()
          
          if (!error && data) {
            setDecks([{ ...data, cards: [] }, ...decks])
          }
        }
      } catch {
        // Fallback to local
        const updated = [newDeck, ...decks]
        setDecks(updated)
        saveLocalDecks(updated)
        setUseLocalStorage(true)
      }
    }

    setShowDeckModal(false)
    setDeckForm({ name: "", description: "", color: COLORS[0] })
    setIsSaving(false)
  }

  const addCard = async () => {
    if (!cardForm.front.trim() || !cardForm.back.trim() || !activeDeck) return
    setIsSaving(true)

    const newCard: Flashcard = {
      id: `card-${Date.now()}`,
      front: cardForm.front,
      back: cardForm.back,
      deck_id: activeDeck.id,
    }

    const updatedDeck = { ...activeDeck, cards: [...activeDeck.cards, newCard] }
    const updatedDecks = decks.map((d) => (d.id === activeDeck.id ? updatedDeck : d))
    
    setDecks(updatedDecks)
    setActiveDeck(updatedDeck)

    if (useLocalStorage) {
      saveLocalDecks(updatedDecks)
    } else {
      try {
        const supabase = createClient()
        await supabase.from("flashcards").insert({
          deck_id: activeDeck.id,
          front: cardForm.front,
          back: cardForm.back,
        })
      } catch {
        // Already updated locally
      }
    }

    setShowCardModal(false)
    setCardForm({ front: "", back: "" })
    setIsSaving(false)
  }

  const deleteDeck = (deckId: string) => {
    const updated = decks.filter((d) => d.id !== deckId)
    setDecks(updated)
    if (useLocalStorage) saveLocalDecks(updated)
    setActiveDeck(null)
  }

  const deleteCard = (cardId: string) => {
    if (!activeDeck) return
    const updatedCards = activeDeck.cards.filter((c) => c.id !== cardId)
    const updatedDeck = { ...activeDeck, cards: updatedCards }
    const updatedDecks = decks.map((d) => (d.id === activeDeck.id ? updatedDeck : d))
    setDecks(updatedDecks)
    setActiveDeck(updatedDeck)
    if (useLocalStorage) saveLocalDecks(updatedDecks)
  }

  const startStudy = (deck: Deck) => {
    setActiveDeck(deck)
    setCurrentCardIndex(0)
    setIsFlipped(false)
    setShowStudyMode(true)
  }

  const nextCard = () => {
    if (!activeDeck) return
    setIsFlipped(false)
    setCurrentCardIndex((i) => (i + 1) % activeDeck.cards.length)
  }

  const prevCard = () => {
    if (!activeDeck) return
    setIsFlipped(false)
    setCurrentCardIndex((i) => (i - 1 + activeDeck.cards.length) % activeDeck.cards.length)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin border-4 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  // Study Mode
  if (showStudyMode && activeDeck && activeDeck.cards.length > 0) {
    const currentCard = activeDeck.cards[currentCardIndex]
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setShowStudyMode(false)}
            className="border-4 border-foreground font-bold"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Decks
          </Button>
          <div className="text-sm font-bold">
            {currentCardIndex + 1} / {activeDeck.cards.length}
          </div>
        </div>

        <div
          className="relative mx-auto w-full max-w-2xl cursor-pointer perspective-1000"
          onClick={() => setIsFlipped(!isFlipped)}
        >
          <div
            className={`relative h-80 transition-transform duration-500 transform-style-preserve-3d ${isFlipped ? "rotate-y-180" : ""}`}
            style={{ transformStyle: "preserve-3d", transform: isFlipped ? "rotateY(180deg)" : "rotateY(0)" }}
          >
            {/* Front */}
            <div
              className="absolute inset-0 border-4 border-foreground bg-background p-8 shadow-[8px_8px_0px_0px_#0a0a0a] flex flex-col items-center justify-center backface-hidden"
              style={{ backfaceVisibility: "hidden" }}
            >
              <p className="text-xs text-muted-foreground mb-4">QUESTION</p>
              <p className="text-xl font-bold text-center">{currentCard.front}</p>
              <p className="text-sm text-muted-foreground mt-6">Click to reveal answer</p>
            </div>
            {/* Back */}
            <div
              className="absolute inset-0 border-4 border-foreground p-8 shadow-[8px_8px_0px_0px_#0a0a0a] flex flex-col items-center justify-center backface-hidden"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
                backgroundColor: activeDeck.color,
              }}
            >
              <p className="text-xs text-white/80 mb-4">ANSWER</p>
              <p className="text-xl font-bold text-center text-white whitespace-pre-line">{currentCard.back}</p>
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-4">
          <Button
            onClick={prevCard}
            className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a]"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            onClick={() => setIsFlipped(!isFlipped)}
            className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a]"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Flip
          </Button>
          <Button
            onClick={nextCard}
            className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a]"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )
  }

  // Deck Detail View
  if (activeDeck && !showStudyMode) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => setActiveDeck(null)}
              className="border-4 border-foreground font-bold"
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <div>
              <h2 className="text-2xl font-black">{activeDeck.name}</h2>
              <p className="text-muted-foreground">{activeDeck.cards.length} cards</p>
            </div>
          </div>
          <div className="flex gap-2">
            {activeDeck.cards.length > 0 && (
              <Button
                onClick={() => startStudy(activeDeck)}
                className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a]"
              >
                <Play className="mr-2 h-4 w-4" />
                Study
              </Button>
            )}
            <Button
              onClick={() => setShowCardModal(true)}
              className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a]"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Card
            </Button>
          </div>
        </div>

        {/* AI Generate Section */}
        <div className="border-4 border-foreground bg-secondary/30 p-4 shadow-[4px_4px_0px_0px_#0a0a0a]">
          <Label className="font-bold flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Generate Cards with AI
          </Label>
          <div className="flex gap-2">
            <Input
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="Enter a topic to generate flashcards..."
              className="h-10 border-2 border-foreground"
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), generateAICards())}
            />
            <Button
              onClick={generateAICards}
              disabled={isGenerating || !aiTopic.trim()}
              className="border-2 border-foreground whitespace-nowrap"
            >
              {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generate"}
            </Button>
          </div>
        </div>

        {activeDeck.cards.length === 0 ? (
          <div className="border-4 border-foreground bg-background p-12 shadow-[6px_6px_0px_0px_#0a0a0a]">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center border-4 border-foreground bg-secondary">
                <Layers className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-lg font-bold">No cards in this deck</h3>
              <p className="mb-4 text-muted-foreground">Add flashcards to start studying</p>
              <Button
                onClick={() => setShowCardModal(true)}
                className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add your first card
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeDeck.cards.map((card, index) => (
              <div key={card.id} className="border-4 border-foreground bg-background p-4 shadow-[4px_4px_0px_0px_#0a0a0a]">
                <div className="flex items-start justify-between mb-2">
                  <span className="text-xs font-bold text-muted-foreground">#{index + 1}</span>
                  <button onClick={() => deleteCard(card.id)} className="p-1 hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </button>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Q:</p>
                    <p className="font-medium line-clamp-2">{card.front}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">A:</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">{card.back}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Card Modal */}
        {showCardModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md border-4 border-foreground bg-background p-6 shadow-[8px_8px_0px_0px_#0a0a0a]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold">Add Flashcard</h3>
                <button onClick={() => setShowCardModal(false)} className="p-2 hover:bg-secondary border-2 border-foreground">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="font-bold">Front (Question) *</Label>
                  <Textarea
                    value={cardForm.front}
                    onChange={(e) => setCardForm({ ...cardForm, front: e.target.value })}
                    rows={3}
                    className="border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                    placeholder="Enter the question..."
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold">Back (Answer) *</Label>
                  <Textarea
                    value={cardForm.back}
                    onChange={(e) => setCardForm({ ...cardForm, back: e.target.value })}
                    rows={3}
                    className="border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                    placeholder="Enter the answer..."
                  />
                </div>
                <Button
                  onClick={addCard}
                  disabled={isSaving || !cardForm.front.trim() || !cardForm.back.trim()}
                  className="w-full h-12 border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
                >
                  {isSaving ? "Adding..." : "Add Card"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // Decks List View
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-black">Flashcards</h2>
          <p className="text-muted-foreground">Create and study flashcard decks</p>
        </div>
        <Button
          onClick={() => setShowDeckModal(true)}
          className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Deck
        </Button>
      </div>

      {decks.length === 0 ? (
        <div className="border-4 border-foreground bg-background p-12 shadow-[6px_6px_0px_0px_#0a0a0a]">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-20 w-20 items-center justify-center border-4 border-foreground bg-secondary">
              <Layers className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="mb-2 text-xl font-bold">No flashcard decks yet</h3>
            <p className="mb-6 max-w-sm text-muted-foreground">Create your first deck to start studying with flashcards.</p>
            <Button
              onClick={() => setShowDeckModal(true)}
              className="border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create your first deck
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <div
              key={deck.id}
              className="border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_#0a0a0a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#0a0a0a] transition-all"
            >
              <div className="h-3" style={{ backgroundColor: deck.color }} />
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div
                    className="flex h-10 w-10 items-center justify-center border-4 border-foreground"
                    style={{ backgroundColor: deck.color }}
                  >
                    <Layers className="h-5 w-5 text-white" />
                  </div>
                  <button onClick={() => deleteDeck(deck.id)} className="p-2 hover:bg-destructive/10 border-2 border-foreground">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </button>
                </div>
                <h3 className="font-bold">{deck.name}</h3>
                {deck.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{deck.description}</p>}
                <p className="text-sm font-medium mt-2">{deck.cards.length} cards</p>
                <div className="flex gap-2 mt-4">
                  <Button
                    onClick={() => setActiveDeck(deck)}
                    variant="outline"
                    className="flex-1 border-2 border-foreground font-bold"
                  >
                    View
                  </Button>
                  {deck.cards.length > 0 && (
                    <Button
                      onClick={() => startStudy(deck)}
                      className="flex-1 border-2 border-foreground font-bold"
                      style={{ backgroundColor: deck.color }}
                    >
                      <Play className="mr-1 h-4 w-4" />
                      Study
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Deck Modal */}
      {showDeckModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md border-4 border-foreground bg-background p-6 shadow-[8px_8px_0px_0px_#0a0a0a]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Create Deck</h3>
              <button onClick={() => setShowDeckModal(false)} className="p-2 hover:bg-secondary border-2 border-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="font-bold">Name *</Label>
                <Input
                  value={deckForm.name}
                  onChange={(e) => setDeckForm({ ...deckForm, name: e.target.value })}
                  className="h-12 border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                  placeholder="e.g., Biology Chapter 5"
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Description</Label>
                <Textarea
                  value={deckForm.description}
                  onChange={(e) => setDeckForm({ ...deckForm, description: e.target.value })}
                  className="border-4 border-foreground shadow-[4px_4px_0px_0px_#0a0a0a]"
                  placeholder="Optional description..."
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Color</Label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setDeckForm({ ...deckForm, color })}
                      className={`h-8 w-8 border-4 ${deckForm.color === color ? "border-foreground" : "border-transparent"}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              <Button
                onClick={createDeck}
                disabled={isSaving || !deckForm.name.trim()}
                className="w-full h-12 border-4 border-foreground font-bold shadow-[4px_4px_0px_0px_#0a0a0a]"
              >
                {isSaving ? "Creating..." : "Create Deck"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
