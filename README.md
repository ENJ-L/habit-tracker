# HabitFlow — Personal Daily Habit Tracker

A clean, responsive, and distraction-free daily habit tracker built with React 19, TypeScript, Vite, and Tailwind CSS.

## Features

- **Custom Habits & Units:** Define any habit with its own measurement unit (e.g., `Drink Water` in `ml`, `Reading` in `pages`, `Exercise` in `mins`, `Pushups` in `reps`).
- **Quick Logging:** 1-click preset increment buttons (e.g. `+250ml`, `+500ml`) or custom numeric input.
- **Progress & Confetti:** Visual progress bar towards daily targets with instant celebration upon reaching 100%.
- **Interactive Reports:**
  - **7-Day Performance Charts:** Day-by-day comparison of progress vs target.
  - **28-Day Consistency Heatmap:** GitHub-style activity grid showing completion frequency over time.
  - **Streaks & Aggregates:** Total days completed, active streak tracking, and all-time volumes.
- **Local & Private:** Stored directly in your browser's local storage with zero cloud tracking.
- **Backup & Restore:** Full JSON export and import with one click.

---

## Getting Started

### 1. Run the Development Server
```bash
cd habit-tracker
npm run dev
```
Open the provided local URL (typically `http://localhost:5173`) in your browser.

### 2. Build for Production
```bash
npm run build
```

---

## Push to GitHub

Since you have connected GitHub via SSH, you can easily push this project:

```bash
cd habit-tracker
git init
git add .
git commit -m "Initial commit: HabitFlow daily habit tracker"
# Create a new repository named 'habit-tracker' on GitHub, then:
git remote add origin git@github.com:ENJ-L/habit-tracker.git
git branch -M main
git push -u origin main
```
