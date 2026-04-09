// Gamification utilities
export const XP_REWARDS = {
  TASK_COMPLETED: 25,
  NOTE_CREATED: 15,
  QUIZ_COMPLETED: 50,
  QUIZ_PERFECT: 100,
  DAILY_LOGIN: 10,
  STREAK_BONUS: 5, // Per day of streak
  AI_CHAT: 5,
}

export function calculateLevel(xp: number): number {
  // Level formula: level = floor(sqrt(xp / 100)) + 1
  return Math.floor(Math.sqrt(xp / 100)) + 1
}

export function xpForNextLevel(currentLevel: number): number {
  return Math.pow(currentLevel, 2) * 100
}

export function xpProgress(xp: number): { current: number; needed: number; percentage: number } {
  const level = calculateLevel(xp)
  const currentLevelXp = Math.pow(level - 1, 2) * 100
  const nextLevelXp = Math.pow(level, 2) * 100
  const current = xp - currentLevelXp
  const needed = nextLevelXp - currentLevelXp
  return { current, needed, percentage: Math.round((current / needed) * 100) }
}
