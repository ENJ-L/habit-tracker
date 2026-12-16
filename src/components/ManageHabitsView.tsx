import React from 'react'
import { Plus, Trash2, Edit3, Target, Zap } from 'lucide-react'
import type { Habit } from '../types'
import { HabitIcon } from './HabitIcon'

interface ManageHabitsViewProps {
  habits: Habit[]
  onOpenAddModal: () => void
  onEditHabit: (habit: Habit) => void
  onDeleteHabit: (habitId: string) => void
}

export const ManageHabitsView: React.FC<ManageHabitsViewProps> = ({
  habits,
  onOpenAddModal,
  onEditHabit,
  onDeleteHabit,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Your Habits List</h2>
          <p className="text-xs text-slate-500">Configure habits, measurement units, and daily targets</p>
        </div>
        <button
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition active:scale-95"
        >
          <Plus className="w-4 h-4" /> New Habit
        </button>
      </div>

      <div className="grid gap-3">
        {habits.map((habit) => (
          <div
            key={habit.id}
            className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white flex-shrink-0"
                style={{ backgroundColor: habit.color }}
              >
                <HabitIcon name={habit.icon} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-slate-800 text-sm truncate">{habit.name}</h3>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                  <span className="flex items-center gap-1 font-medium text-slate-700">
                    <Target className="w-3 h-3 text-slate-400" /> Goal: {habit.target} {habit.unit}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-500" /> Quick: {habit.quickAmounts.join(', ')} {habit.unit}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={() => onEditHabit(habit)}
                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-slate-50 rounded-xl transition"
                title="Edit habit"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete "${habit.name}"?`)) {
                    onDeleteHabit(habit.id)
                  }
                }}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                title="Delete habit"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
