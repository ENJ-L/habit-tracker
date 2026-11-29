export interface Habit {
  id: string
  name: string
  unit: string
  target: number
  quickAmounts: number[]
  color: string
  icon: string
  category: string
  createdAt: string
  archived?: boolean
}

export interface HabitLog {
  id: string
  habitId: string
  date: string // YYYY-MM-DD
  amount: number
  timestamp: string
  note?: string
}

export interface DayHabitSummary {
  habit: Habit
  totalAmount: number
  progressPercent: number
  isCompleted: boolean
  logs: HabitLog[]
}

export interface HabitStreak {
  currentStreak: number
  bestStreak: number
  totalDaysCompleted: number
}
