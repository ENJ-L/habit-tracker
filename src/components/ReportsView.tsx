import React, { useState } from 'react'
import {
  Trophy,
  Flame,
  Calendar,
  CheckCircle2,
  BarChart2,
  Layers
} from 'lucide-react'
import type { Habit, HabitLog } from '../types'
import { calculateStreak, getLastNDays, getHabitTotalForDate } from '../utils/storage'
import { HabitIcon } from './HabitIcon'

interface ReportsViewProps {
  habits: Habit[]
  logs: HabitLog[]
}

export const ReportsView: React.FC<ReportsViewProps> = ({ habits, logs }) => {
  const [selectedHabitId, setSelectedHabitId] = useState<string>(habits[0]?.id || '')
  const last7Days = getLastNDays(7)
  const last28Days = getLastNDays(28)

  const activeHabit = habits.find((h) => h.id === selectedHabitId) || habits[0]

  // Global calculations
  const totalLogsCount = logs.length
  let totalCompletions = 0
  habits.forEach((h) => {
    const streak = calculateStreak(h, logs)
    totalCompletions += streak.totalDaysCompleted
  })

  return (
    <div className="space-y-6">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Habits</p>
            <p className="text-xl font-bold text-slate-800">{habits.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Completed Days</p>
            <p className="text-xl font-bold text-slate-800">{totalCompletions}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Logs Recorded</p>
            <p className="text-xl font-bold text-slate-800">{totalLogsCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Best Habit</p>
            <p className="text-sm font-bold text-slate-800 truncate">
              {habits[0]?.name || 'None'}
            </p>
          </div>
        </div>
      </div>

      {/* Habit Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {habits.map((h) => {
          const isSelected = h.id === activeHabit?.id
          return (
            <button
              key={h.id}
              onClick={() => setSelectedHabitId(h.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-100'
              }`}
            >
              <HabitIcon name={h.icon} className="w-3.5 h-3.5" />
              <span>{h.name}</span>
            </button>
          )
        })}
      </div>

      {activeHabit ? (
        <HabitDetailReport habit={activeHabit} logs={logs} last7Days={last7Days} last28Days={last28Days} />
      ) : (
        <div className="text-center py-12 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
          No habits to report. Create a habit to see its analytics!
        </div>
      )}
    </div>
  )
}

interface HabitDetailReportProps {
  habit: Habit
  logs: HabitLog[]
  last7Days: string[]
  last28Days: string[]
}

const HabitDetailReport: React.FC<HabitDetailReportProps> = ({
  habit,
  logs,
  last7Days,
  last28Days,
}) => {
  const streak = calculateStreak(habit, logs)
  const habitLogs = logs.filter((l) => l.habitId === habit.id)
  const totalVolume = habitLogs.reduce((sum, l) => sum + l.amount, 0)

  // 7-day data
  const weeklyData = last7Days.map((dateStr) => {
    const total = getHabitTotalForDate(logs, habit.id, dateStr)
    const d = new Date(dateStr)
    const dayName = d.toLocaleDateString(undefined, { weekday: 'short' })
    const percent = Math.min(Math.round((total / (habit.target || 1)) * 100), 100)
    return { dateStr, dayName, total, percent, isDone: total >= habit.target }
  })

  // 28-day data for heatmap
  const heatmapData = last28Days.map((dateStr) => {
    const total = getHabitTotalForDate(logs, habit.id, dateStr)
    const isDone = total >= habit.target
    const hasSome = total > 0
    return { dateStr, total, isDone, hasSome }
  })

  return (
    <div className="space-y-6">
      {/* Habit Stats Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm"
              style={{ backgroundColor: habit.color }}
            >
              <HabitIcon name={habit.icon} className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">{habit.name}</h3>
              <p className="text-xs text-slate-500 font-medium">
                Goal: {habit.target} {habit.unit} daily • Category: {habit.category}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-left md:text-right">
              <span className="text-xs font-medium text-slate-400">Total Logged</span>
              <p className="text-lg font-bold text-slate-800">
                {totalVolume.toLocaleString()} <span className="text-xs font-normal text-slate-500">{habit.unit}</span>
              </p>
            </div>
            <div className="text-left md:text-right">
              <span className="text-xs font-medium text-slate-400">Current Streak</span>
              <p className="text-lg font-bold text-amber-500 flex items-center md:justify-end gap-1">
                <Flame className="w-4 h-4 fill-amber-500" /> {streak.currentStreak} days
              </p>
            </div>
          </div>
        </div>

        {/* 7-Day Performance Bar Chart */}
        <div className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-blue-600" /> Last 7 Days Performance
            </h4>
            <span className="text-xs text-slate-400">Daily target: {habit.target} {habit.unit}</span>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {weeklyData.map((d) => (
              <div key={d.dateStr} className="flex flex-col items-center gap-2">
                <div className="w-full bg-slate-50 rounded-xl h-32 flex flex-col justify-end p-1.5 border border-slate-100 relative group">
                  <div
                    className="w-full rounded-lg transition-all duration-500"
                    style={{
                      height: `${Math.max(d.percent, 8)}%`,
                      backgroundColor: d.isDone ? '#10b981' : d.total > 0 ? habit.color : '#e2e8f0',
                      opacity: d.total > 0 ? 1 : 0.4,
                    }}
                  />
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-10 pointer-events-none">
                    <div className="bg-slate-900 text-white text-[11px] px-2 py-1 rounded shadow-lg whitespace-nowrap">
                      {d.total} {habit.unit} ({d.percent}%)
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <span className="text-[11px] font-medium text-slate-600 block">{d.dayName}</span>
                  <span className="text-[10px] text-slate-400">{d.total}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 28-Day Consistency Heatmap */}
        <div className="pt-6 mt-6 border-t border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-600" /> 28-Day Consistency Grid
            </h4>
            <div className="flex items-center gap-2 text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-slate-100 inline-block border border-slate-200" /> None
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-blue-200 inline-block" /> Partial
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block" /> Goal Reached
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
            {heatmapData.map((d) => (
              <div
                key={d.dateStr}
                className="group relative flex flex-col items-center justify-center aspect-square rounded-xl border border-slate-100 text-xs font-medium transition cursor-default"
                style={{
                  backgroundColor: d.isDone
                    ? '#10b981'
                    : d.hasSome
                    ? '#bfdbfe'
                    : '#f8fafc',
                  color: d.isDone ? '#ffffff' : '#475569',
                }}
              >
                <span>{new Date(d.dateStr).getDate()}</span>
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-10 pointer-events-none">
                  <div className="bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-lg whitespace-nowrap">
                    {d.dateStr}: {d.total} {habit.unit} {d.isDone ? '✓' : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
