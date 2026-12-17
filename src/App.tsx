import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  BarChart3,
  CheckCircle,
  Settings,
  Sparkles,
  Download,
  Upload,
  RotateCcw,
  RefreshCw,
  ArrowDown,
  Bell
} from 'lucide-react'
import type { Habit, HabitLog } from './types'
import { APP_VERSION } from './version'
import {
  loadHabits,
  saveHabits,
  loadLogs,
  saveLogs,
  getTodayDateString,
} from './utils/storage'
import { HabitCard } from './components/HabitCard'
import { AddHabitModal } from './components/AddHabitModal'
import { ReminderModal } from './components/ReminderModal'
import { ReportsView } from './components/ReportsView'
import { ManageHabitsView } from './components/ManageHabitsView'

export default function App() {
  const [habits, setHabits] = useState<Habit[]>(loadHabits)
  const [logs, setLogs] = useState<HabitLog[]>(loadLogs)
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString())
  const [activeTab, setActiveTab] = useState<'today' | 'reports' | 'manage'>('today')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false)
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null)
  const [availableVersion, setAvailableVersion] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [pullDistance, setPullDistance] = useState(0)
  const touchStartY = useRef<number | null>(null)

  const checkForUpdates = useCallback(async () => {
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, {
        cache: 'no-store',
      })
      if (!res.ok) return
      const data = await res.json()
      if (data?.version && data.version !== APP_VERSION) {
        setAvailableVersion(data.version)
      } else {
        setAvailableVersion(null)
      }
    } catch {
      // Ignore offline/network errors
    }
  }, [])

  useEffect(() => {
    checkForUpdates()
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkForUpdates()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [checkForUpdates])

  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return
    setIsRefreshing(true)
    const minSpin = new Promise((resolve) => setTimeout(resolve, 450))
    setHabits(loadHabits())
    setLogs(loadLogs())
    await Promise.all([checkForUpdates(), minSpin])
    setIsRefreshing(false)
  }, [isRefreshing, checkForUpdates])

  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY <= 0 && !isModalOpen && !isReminderModalOpen && !isRefreshing) {
      touchStartY.current = e.touches[0].clientY
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartY.current === null || isModalOpen || isReminderModalOpen || isRefreshing) return
    const delta = e.touches[0].clientY - touchStartY.current
    if (delta > 0 && window.scrollY <= 0) {
      setPullDistance(Math.min(delta * 0.45, 84))
    } else {
      setPullDistance(0)
    }
  }

  const handleTouchEnd = () => {
    if (pullDistance >= 56) {
      handleRefresh()
    }
    setPullDistance(0)
    touchStartY.current = null
  }

  // Persist habits
  useEffect(() => {
    saveHabits(habits)
  }, [habits])

  // Persist logs
  useEffect(() => {
    saveLogs(logs)
  }, [logs])

  const todayStr = getTodayDateString()
  const isToday = selectedDate === todayStr

  // Date navigation
  const shiftDate = (days: number) => {
    const d = new Date(selectedDate)
    d.setDate(d.getDate() + days)
    setSelectedDate(getTodayDateString(d))
  }

  // Add Log
  const handleAddLog = (habitId: string, amount: number, note?: string) => {
    const newLog: HabitLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      habitId,
      date: selectedDate,
      amount,
      timestamp: new Date().toISOString(),
      note,
    }
    setLogs((prev) => [newLog, ...prev])
  }

  // Delete Log
  const handleDeleteLog = (logId: string) => {
    setLogs((prev) => prev.filter((l) => l.id !== logId))
  }

  // Save Habit (Add or Edit)
  const handleSaveHabit = (habit: Habit) => {
    setHabits((prev) => {
      const idx = prev.findIndex((h) => h.id === habit.id)
      if (idx >= 0) {
        const updated = [...prev]
        updated[idx] = habit
        return updated
      }
      return [...prev, habit]
    })
    setEditingHabit(null)
  }

  // Delete Habit
  const handleDeleteHabit = (habitId: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== habitId))
    setLogs((prev) => prev.filter((l) => l.habitId !== habitId))
  }

  // Export JSON
  const handleExportData = () => {
    const data = { habits, logs, exportDate: new Date().toISOString() }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `habit-tracker-backup-${selectedDate}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Import JSON
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string)
        if (Array.isArray(parsed.habits) && Array.isArray(parsed.logs)) {
          setHabits(parsed.habits)
          setLogs(parsed.logs)
          alert('Data imported successfully!')
        } else {
          alert('Invalid backup file format.')
        }
      } catch {
        alert('Failed to parse backup JSON file.')
      }
    }
    reader.readAsText(file)
  }

  // Summary for selected date
  const dayLogs = logs.filter((l) => l.date === selectedDate)
  let completedCount = 0
  habits.forEach((h) => {
    const total = dayLogs.filter((l) => l.habitId === h.id).reduce((s, l) => s + l.amount, 0)
    if (total >= h.target) completedCount++
  })

  const formattedDate = new Date(selectedDate).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-800 pb-16 overflow-x-clip"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-2.5 sm:py-0 sm:h-16 flex flex-wrap sm:flex-nowrap items-center justify-between gap-y-2.5 gap-x-2">
          <div className="flex items-center gap-2.5 order-1 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center shadow-sm flex-shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-slate-900 text-base leading-tight truncate">HabitFlow</h1>
              <p className="text-[11px] text-slate-400 font-medium truncate">
                <span className="hidden sm:inline">Daily Habit Tracker • </span>v{APP_VERSION}
              </p>
            </div>
          </div>

          {/* Tab Buttons */}
          <div className="order-3 sm:order-2 w-full sm:w-auto grid grid-cols-3 sm:flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('today')}
              className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeTab === 'today'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Today</span>
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeTab === 'reports'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Reports</span>
            </button>
            <button
              onClick={() => setActiveTab('manage')}
              className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg transition ${
                activeTab === 'manage'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Settings className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Habits</span>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-0.5 sm:gap-1 order-2 sm:order-3 flex-shrink-0">
            <button
              onClick={() => setIsReminderModalOpen(true)}
              title="Daily Reminder"
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition"
            >
              <Bell className="w-4 h-4" />
            </button>
            <button
              onClick={handleRefresh}
              title="Refresh & Check for Updates"
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
            </button>
            <button
              onClick={handleExportData}
              title="Backup Data (Export JSON)"
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition"
            >
              <Download className="w-4 h-4" />
            </button>
            <label
              title="Restore Data (Import JSON)"
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
            </label>
          </div>
        </div>
      </header>

      {/* Pull-to-Refresh Indicator */}
      {(pullDistance > 0 || isRefreshing) && (
        <div
          className="flex items-center justify-center gap-2 text-xs font-medium text-slate-500 overflow-hidden transition-all duration-150"
          style={{ height: isRefreshing ? 40 : pullDistance }}
        >
          {isRefreshing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
              <span className="text-blue-600">Refreshing...</span>
            </>
          ) : (
            <>
              <ArrowDown
                className={`w-4 h-4 transition-transform ${pullDistance >= 56 ? 'rotate-180 text-blue-600' : ''}`}
              />
              <span>{pullDistance >= 56 ? 'Release to refresh' : 'Pull down to refresh'}</span>
            </>
          )}
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto px-4 pt-6">
        {/* Update Available Banner */}
        {availableVersion && (
          <div className="mb-4 bg-blue-600 text-white rounded-2xl px-4 py-3 shadow-md flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
              <Sparkles className="w-4 h-4 flex-shrink-0" />
              <span>Version {availableVersion} (Update Available)</span>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="px-3 py-1.5 bg-white text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-50 active:scale-95 transition flex-shrink-0"
            >
              Update Now
            </button>
          </div>
        )}
        {activeTab === 'today' && (
          <div className="space-y-6">
            {/* Date Selector & Day Completion Summary */}
            <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => shiftDate(-1)}
                  className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition"
                  title="Previous Day"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200">
                  <CalendarIcon className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-bold text-slate-800">{formattedDate}</span>
                  {isToday && (
                    <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-md font-semibold">
                      Today
                    </span>
                  )}
                </div>
                <button
                  onClick={() => shiftDate(1)}
                  className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition"
                  title="Next Day"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                {!isToday && (
                  <button
                    onClick={() => setSelectedDate(todayStr)}
                    className="flex items-center gap-1 text-xs text-blue-600 hover:underline font-medium ml-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Jump to Today
                  </button>
                )}
              </div>

              {/* Progress Count */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs text-slate-400 font-medium">Daily Goals</span>
                  <p className="text-sm font-bold text-slate-800">
                    {completedCount} of {habits.length} Completed
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full border-2 border-slate-100 flex items-center justify-center font-bold text-xs text-blue-600 bg-blue-50/50">
                  {habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0}%
                </div>
              </div>
            </div>

            {/* Habits Grid */}
            {habits.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 p-8 space-y-3">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
                  <Plus className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-800">No habits added yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Create your first habit with a name, unit (e.g. ml, pages, mins), and daily target.
                </p>
                <button
                  onClick={() => {
                    setEditingHabit(null)
                    setIsModalOpen(true)
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold shadow-sm hover:bg-blue-700 transition"
                >
                  <Plus className="w-4 h-4" /> Add Your First Habit
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {habits.map((habit) => (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    todayLogs={dayLogs.filter((l) => l.habitId === habit.id)}
                    onAddLog={handleAddLog}
                    onDeleteLog={handleDeleteLog}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'reports' && <ReportsView habits={habits} logs={logs} />}

        {activeTab === 'manage' && (
          <ManageHabitsView
            habits={habits}
            onOpenAddModal={() => {
              setEditingHabit(null)
              setIsModalOpen(true)
            }}
            onEditHabit={(h) => {
              setEditingHabit(h)
              setIsModalOpen(true)
            }}
            onDeleteHabit={handleDeleteHabit}
          />
        )}
      </main>

      {/* Floating Add Habit Button on Mobile */}
      <button
        onClick={() => {
          setEditingHabit(null)
          setIsModalOpen(true)
        }}
        className="fixed bottom-6 right-6 w-13 h-13 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-500/30 flex items-center justify-center transition-all hover:scale-105 active:scale-95 z-30"
        title="Add New Habit"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Add / Edit Habit Modal */}
      <AddHabitModal
        key={editingHabit?.id || (isModalOpen ? 'new' : 'closed')}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingHabit(null)
        }}
        onSaveHabit={handleSaveHabit}
        editingHabit={editingHabit}
      />

      {/* Daily Reminder Modal */}
      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => setIsReminderModalOpen(false)}
        habits={habits}
      />
    </div>
  )
}
