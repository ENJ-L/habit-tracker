import type { Habit, HabitLog, HabitStreak } from '../types'

const HABITS_STORAGE_KEY = 'habit_tracker_habits_v1'
const LOGS_STORAGE_KEY = 'habit_tracker_logs_v1'

export const DEFAULT_HABITS: Habit[] = [
  {
    id: 'habit-1',
    name: 'Drink Water',
    unit: 'ml',
    target: 2000,
    quickAmounts: [250, 500, 750],
    color: '#3b82f6', // blue
    icon: 'Droplets',
    category: 'Health',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-2',
    name: 'Read Book',
    unit: 'pages',
    target: 20,
    quickAmounts: [5, 10, 20],
    color: '#8b5cf6', // purple
    icon: 'BookOpen',
    category: 'Learning',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-3',
    name: 'Exercise / Workout',
    unit: 'mins',
    target: 30,
    quickAmounts: [10, 15, 30],
    color: '#10b981', // emerald
    icon: 'Activity',
    category: 'Fitness',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'habit-4',
    name: 'Deep Work / Focus',
    unit: 'hours',
    target: 4,
    quickAmounts: [0.5, 1, 2],
    color: '#f59e0b', // amber
    icon: 'Flame',
    category: 'Productivity',
    createdAt: new Date().toISOString(),
  },
]

export function getTodayDateString(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function loadHabits(): Habit[] {
  try {
    const raw = localStorage.getItem(HABITS_STORAGE_KEY)
    if (!raw) {
      saveHabits(DEFAULT_HABITS)
      return DEFAULT_HABITS
    }
    return JSON.parse(raw)
  } catch (err) {
    console.error('Failed to load habits:', err)
    return DEFAULT_HABITS
  }
}

export function saveHabits(habits: Habit[]): void {
  try {
    localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits))
  } catch (err) {
    console.error('Failed to save habits:', err)
  }
}

export function loadLogs(): HabitLog[] {
  try {
    const raw = localStorage.getItem(LOGS_STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch (err) {
    console.error('Failed to load logs:', err)
    return []
  }
}

export function saveLogs(logs: HabitLog[]): void {
  try {
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs))
  } catch (err) {
    console.error('Failed to save logs:', err)
  }
}

export function getHabitTotalForDate(logs: HabitLog[], habitId: string, dateStr: string): number {
  return logs
    .filter((l) => l.habitId === habitId && l.date === dateStr)
    .reduce((sum, l) => sum + l.amount, 0)
}

export function calculateStreak(habit: Habit, logs: HabitLog[]): HabitStreak {
  const todayStr = getTodayDateString()
  const habitLogs = logs.filter((l) => l.habitId === habit.id)
  
  // Aggregate totals by date
  const dateTotals: Record<string, number> = {}
  for (const log of habitLogs) {
    dateTotals[log.date] = (dateTotals[log.date] || 0) + log.amount
  }

  let totalDaysCompleted = 0
  for (const date in dateTotals) {
    if (dateTotals[date] >= habit.target) {
      totalDaysCompleted++
    }
  }

  // Calculate current streak
  let currentStreak = 0
  const d = new Date()
  
  // Check today
  const todayTotal = dateTotals[todayStr] || 0
  if (todayTotal >= habit.target) {
    currentStreak++
  }

  // Check previous consecutive days
  d.setDate(d.getDate() - 1)
  while (true) {
    const dStr = getTodayDateString(d)
    const amount = dateTotals[dStr] || 0
    if (amount >= habit.target) {
      currentStreak++
      d.setDate(d.getDate() - 1)
    } else {
      break
    }
  }

  return {
    currentStreak,
    bestStreak: Math.max(currentStreak, totalDaysCompleted > 0 ? currentStreak : 0),
    totalDaysCompleted,
  }
}

export function getLastNDays(n: number): string[] {
  const result: string[] = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    result.push(getTodayDateString(d))
  }
  return result
}
