import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import type { Habit } from '../types'
import { AVAILABLE_ICONS, HabitIcon } from './HabitIcon'

interface AddHabitModalProps {
  isOpen: boolean
  onClose: () => void
  onSaveHabit: (habit: Habit) => void
  editingHabit?: Habit | null
}

const PRESET_COLORS = [
  '#3b82f6', // blue
  '#8b5cf6', // purple
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#6366f1', // indigo
]

const COMMON_UNITS = ['ml', 'pages', 'mins', 'hours', 'reps', 'km', 'cups', 'steps', 'times']

export const AddHabitModal: React.FC<AddHabitModalProps> = ({
  isOpen,
  onClose,
  onSaveHabit,
  editingHabit,
}) => {
  const [name, setName] = useState(editingHabit?.name || '')
  const [unit, setUnit] = useState(editingHabit?.unit || 'times')
  const [target, setTarget] = useState(editingHabit?.target ? String(editingHabit.target) : '1')
  const [quickAmountsStr, setQuickAmountsStr] = useState(
    editingHabit?.quickAmounts ? editingHabit.quickAmounts.join(', ') : '1, 2, 5'
  )
  const [color, setColor] = useState(editingHabit?.color || PRESET_COLORS[0])
  const [icon, setIcon] = useState(editingHabit?.icon || 'Sparkles')
  const [category, setCategory] = useState(editingHabit?.category || 'General')

  useEffect(() => {
    if (!isOpen) return
    setName(editingHabit?.name || '')
    setUnit(editingHabit?.unit || 'times')
    setTarget(editingHabit?.target ? String(editingHabit.target) : '1')
    setQuickAmountsStr(
      editingHabit?.quickAmounts ? editingHabit.quickAmounts.join(', ') : '1, 2, 5'
    )
    setColor(editingHabit?.color || PRESET_COLORS[0])
    setIcon(editingHabit?.icon || 'Sparkles')
    setCategory(editingHabit?.category || 'General')
  }, [editingHabit, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !unit.trim() || parseFloat(target) <= 0) return

    const parsedQuicks = quickAmountsStr
      .split(',')
      .map((s) => parseFloat(s.trim()))
      .filter((n) => !isNaN(n) && n > 0)

    const newHabit: Habit = {
      id: editingHabit?.id || `habit-${Date.now()}`,
      name: name.trim(),
      unit: unit.trim().toLowerCase(),
      target: parseFloat(target),
      quickAmounts: parsedQuicks.length > 0 ? parsedQuicks : [1, 2, 5],
      color,
      icon,
      category: category.trim() || 'General',
      createdAt: editingHabit?.createdAt || new Date().toISOString(),
    }

    onSaveHabit(newHabit)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white" style={{ backgroundColor: color }}>
              <HabitIcon name={icon} className="w-4 h-4" />
            </div>
            <h2 className="font-bold text-slate-800 text-lg">
              {editingHabit ? 'Edit Habit' : 'Create New Habit'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Habit Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Read Book, Drink Water, Pushups"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Category
            </label>
            <input
              type="text"
              placeholder="e.g. Health, Learning, Fitness, Work"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Unit of Habit
              </label>
              <input
                type="text"
                required
                placeholder="e.g. ml, pages, mins"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {COMMON_UNITS.slice(0, 5).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Daily Goal
              </label>
              <input
                type="number"
                step="any"
                min="0.1"
                required
                placeholder="e.g. 20"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Quick Add Amounts <span className="text-slate-400 font-normal lowercase">(comma separated)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. 250, 500, 1000"
              value={quickAmountsStr}
              onChange={(e) => setQuickAmountsStr(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
          </div>

          {/* Icon Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Choose Icon
            </label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`p-2 rounded-xl border transition ${
                    icon === ic
                      ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <HabitIcon name={ic} className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Color Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Theme Color
            </label>
            <div className="flex items-center gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full transition-transform ${
                    color === c ? 'scale-115 ring-2 ring-offset-2 ring-slate-400' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition active:scale-95"
            >
              {editingHabit ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
