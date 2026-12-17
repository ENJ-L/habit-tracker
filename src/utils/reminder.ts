export interface ReminderOptions {
  title: string
  time: string // "HH:MM"
  url: string
  description?: string
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function formatLocalICSDateTime(d: Date): string {
  return (
    `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}` +
    `T${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`
  )
}

function formatUTCICSDateTime(d: Date): string {
  return (
    `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}` +
    `T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`
  )
}

function escapeICSText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
}

export function generateReminderICS(options: ReminderOptions): string {
  const [hourStr, minuteStr] = options.time.split(':')
  const hours = Number.parseInt(hourStr ?? '20', 10)
  const minutes = Number.parseInt(minuteStr ?? '0', 10)

  const start = new Date()
  start.setHours(Number.isNaN(hours) ? 20 : hours, Number.isNaN(minutes) ? 0 : minutes, 0, 0)

  const end = new Date(start.getTime() + 15 * 60 * 1000)
  const now = new Date()

  const summary = escapeICSText(options.title)
  const descBase = options.description
    ? `${options.description}\n\nOpen HabitFlow: ${options.url}`
    : `Time to log your daily habits!\n\nOpen HabitFlow: ${options.url}`
  const description = escapeICSText(descBase)
  const uid = `habitflow-reminder-${Date.now()}@habitflow.local`

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HabitFlow//Daily Reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatUTCICSDateTime(now)}`,
    `DTSTART:${formatLocalICSDateTime(start)}`,
    `DTEND:${formatLocalICSDateTime(end)}`,
    'RRULE:FREQ=DAILY',
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `URL:${options.url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:PT0M',
    `DESCRIPTION:${summary}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]

  return lines.join('\r\n') + '\r\n'
}

export function downloadReminderICS(filename: string, icsContent: string): void {
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
