import React, { useState } from 'react'
import { Plus, CheckCircle, ChevronDown, ChevronUp, Trash2, Zap } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { Habit, HabitLog } from '../types'
import { HabitIcon } from './HabitIcon'

interface HabitCardProps {
  habit: Habit
  todayLogs: HabitLog[]
  onAddLog: (habitId: string, amount: number, note?: string) => void
  onDeleteLog: (logId: string) => void
  onEditHabit?: (habit: Habit) => void
}

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  todayLogs,
  onAddLog,
  onDeleteLog,
}) => {
  const [customAmount, setCustomAmount] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)

  const currentTotal = todayLogs.reduce((sum, log) => sum + log.amount, 0)
  const percent = Math.min(Math.round((currentTotal / (habit.target || 1)) * 100), 100)
  const isCompleted = currentTotal >= habit.target

  const triggerConfetti = () => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
      colors: [habit.color, '#10b981', '#f59e0b', '#ec4899'],
    })
  }

  const handleQuickAdd = (amt: number) => {
    onAddLog(habit.id, amt)
    if (currentTotal + amt >= habit.target && currentTotal < habit.target) {
      triggerConfetti()
    }
  }

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const val = parseFloat(customAmount)
    if (!isNaN(val) && val > 0) {
      handleQuickAdd(val)
      setCustomAmount('')
    }
  }

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-200">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm flex-shrink-0"
            style={{ backgroundColor: habit.color }}
          >
            <HabitIcon name={habit.icon} className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-800 text-base">{habit.name}</h3>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium bg-emerald-50 text-emerald-600 border border-emerald-200">
                  <CheckCircle className="w-3.5 h-3.5" /> Done
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Goal: {habit.target} {habit.unit} / day
            </p>
          </div>
        </div>

        <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-slate-100 text-slate-600">
          {habit.category || 'Habit'}
        </span>
      </div>

      {/* Progress Bar & Amount */}
      <div className="mb-4">
        <div className="flex justify-between items-baseline mb-1.5">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-slate-900">{currentTotal}</span>
            <span className="text-sm font-medium text-slate-500">/ {habit.target} {habit.unit}</span>
          </div>
          <span className={`text-xs font-bold ${isCompleted ? 'text-emerald-600' : 'text-slate-600'}`}>
            {percent}%
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${percent}%`,
              backgroundColor: isCompleted ? '#10b981' : habit.color,
            }}
          />
        </div>
      </div>

      {/* Quick Add Buttons */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="flex items-center text-xs font-medium text-slate-400 gap-1 mr-1">
          <Zap className="w-3 h-3 text-amber-500" /> Quick:
        </div>
        {(habit.quickAmounts || [1, 2, 5]).map((amt) => (
          <button
            key={amt}
            type="button"
            onClick={() => handleQuickAdd(amt)}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-95 text-slate-700 transition"
          >
            +{amt} {habit.unit}
          </button>
        ))}
      </div>

      {/* Custom Amount Form */}
      <form onSubmit={handleCustomSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="number"
            step="any"
            min="0.1"
            placeholder={`Insert amount (${habit.unit})...`}
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            className="w-full text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition placeholder:text-slate-400 bg-slate-50/50"
          />
        </div>
        <button
          type="submit"
          disabled={!customAmount || parseFloat(customAmount) <= 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-white shadow-sm transition disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-95"
          style={{ backgroundColor: habit.color }}
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      {/* History expander */}
      {todayLogs.length > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center justify-between w-full text-xs text-slate-400 hover:text-slate-600 transition"
          >
            <span>Today's entries ({todayLogs.length})</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {isExpanded && (
            <div className="mt-2 space-y-1.5 max-h-36 overflow-y-auto">
              {todayLogs.map((log) => {
                const time = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                return (
                  <div
                    key={log.id}
                    className="flex items-center justify-between bg-slate-50 rounded-lg px-2.5 py-1 text-xs text-slate-600"
                  >
                    <span>+{log.amount} {habit.unit}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 text-[10px]">{time}</span>
                      <button
                        onClick={() => onDeleteLog(log.id)}
                        className="text-slate-400 hover:text-rose-500 transition"
                        title="Delete entry"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
