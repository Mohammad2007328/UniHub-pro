import type { Course, Task } from '@/lib/types'

export function gradeLetter(grade: number): string {
  if (grade >= 90) return 'ممتاز'
  if (grade >= 80) return 'جيد جداً'
  if (grade >= 70) return 'جيد'
  if (grade >= 60) return 'مقبول'
  return 'ضعيف'
}

export function computeGpa(courses: Course[]) {
  let weighted = 0
  let gradedCredits = 0

  for (const course of courses) {
    if (course.grade === null) continue
    weighted += course.grade * course.credits
    gradedCredits += course.credits
  }

  return {
    gpa: gradedCredits > 0 ? Math.round((weighted / gradedCredits) * 10) / 10 : null,
    gradedCredits,
  }
}

export function formatArabicDate(date: Date): string {
  return new Intl.DateTimeFormat('ar', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function todayIso(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function dayNumber(isoDate: string): number {
  const [year, month, day] = isoDate.split('-').map(Number)
  return Date.UTC(year, month - 1, day) / 86_400_000
}

export type DueState = 'overdue' | 'today' | 'soon' | 'later'

export function describeDueDate(dueDate: string, today: string): { label: string; state: DueState } {
  const days = dayNumber(dueDate) - dayNumber(today)

  if (days < 0) {
    return {
      label: days === -1 ? 'متأخرة بيوم' : `متأخرة بـ ${Math.abs(days)} أيام`,
      state: 'overdue',
    }
  }
  if (days === 0) return { label: 'موعدها اليوم', state: 'today' }
  if (days === 1) return { label: 'غداً', state: 'soon' }
  if (days <= 3) return { label: `بعد ${days} أيام`, state: 'soon' }

  const [year, month, day] = dueDate.split('-').map(Number)
  const formatted = new Intl.DateTimeFormat('ar', { day: 'numeric', month: 'long' }).format(
    new Date(Date.UTC(year, month - 1, day)),
  )
  return { label: formatted, state: 'later' }
}

export function splitTasks(tasks: Task[]) {
  const pending = tasks.filter((task) => !task.completed)
  const done = tasks.filter((task) => task.completed)
  return { pending, done }
}
