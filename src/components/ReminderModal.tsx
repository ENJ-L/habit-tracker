import React, { useState } from 'react'
import { X, Bell, CalendarPlus, Copy, Check } from 'lucide-react'
import type { Habit } from '../types'
import { generateReminderICS, downloadReminderICS } from '../utils/reminder'

interface ReminderModalProps {
  isOpen: boolean
  onClose: () => void
  habits: Habit[]
}

const LIVE_APP_URL = 'https://ENJ-L.github.io/habit-tracker/'

export const ReminderModal: React.FC<ReminderModalProps> = ({
  isOpen,
  onClose,
  habits,
}) => {
  const [selectedHabitId, setSelectedHabitId] = useState<string>('all')
  const [time, setTime] = useState<string>('20:00')
  const [copied, setCopied] = useState(false)
  const [downloaded, setDownloaded] = useState(false)

  if (!isOpen) return null

  const selectedHabit = habits.find((h) => h.id === selectedHabitId)
  const reminderTitle = selectedHabit
    ? `HabitFlow: ${selectedHabit.name} (${selectedHabit.target} ${selectedHabit.unit})`
    : 'HabitFlow: Log Daily Habits'

  const handleDownloadICS = () => {
    const ics = generateReminderICS({
      title: reminderTitle,
      time,
      url: LIVE_APP_URL,
      description: selectedHabit
        ? `Daily goal: ${selectedHabit.target} ${selectedHabit.unit}`
        : 'Open HabitFlow to log your habits for today.',
    })
    downloadReminderICS('habitflow-daily-reminder.ics', ics)
    setDownloaded(true)
    setTimeout(() => setDownloaded(false), 4000)
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(LIVE_APP_URL)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      const input = document.createElement('input')
      input.value = LIVE_APP_URL
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <h2 className="font-bold text-slate-800 text-lg">Daily iPhone Reminder</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-5">
          {/* Option A: Calendar Alert (.ics) */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Option A — Calendar Alert (.ics)</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Creates a daily recurring iPhone Calendar alert with a clickable link back to HabitFlow.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Habit
                </label>
                <select
                  value={selectedHabitId}
                  onChange={(e) => setSelectedHabitId(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                >
                  <option value="all">All Daily Habits</option>
                  {habits.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Reminder Time
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadICS}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition active:scale-95"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Add Daily Alert (.ics)</span>
            </button>

            {downloaded && (
              <p className="text-xs font-medium text-emerald-600 text-center">
                Calendar file ready — tap Add on iPhone!
              </p>
            )}
          </div>

          <div className="border-t border-slate-100" />

          {/* Option B: Apple Reminders / Shortcuts */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Option B — Apple Reminders</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Prefer Apple Reminders? Set a repeating daily reminder with the app link:
              </p>
            </div>

            <ol className="text-xs text-slate-600 space-y-1.5 bg-slate-50 rounded-2xl p-3.5 border border-slate-100 list-decimal list-inside">
              <li>Open the <strong>Reminders</strong> app on your iPhone and tap <strong>New Reminder</strong>.</li>
              <li>Set <strong>Time</strong> and choose <strong>Repeat → Daily</strong>.</li>
              <li>Paste the HabitFlow link into the <strong>URL</strong> field.</li>
            </ol>

            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy HabitFlow Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
