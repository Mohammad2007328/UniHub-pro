export const TASK_TYPES = ['واجب', 'امتحان', 'مشروع', 'مراجعة'] as const
export type TaskType = (typeof TASK_TYPES)[number]

export type Course = {
  id: string
  name: string
  code: string | null
  credits: number
  grade: number | null
  created_at: string
}

export type Task = {
  id: string
  course_id: string | null
  title: string
  type: TaskType
  due_date: string | null
  completed: boolean
  created_at: string
}

export type ActionResult = { ok: true } | { ok: false; error: string }

export const TASK_FILTERS = ['all', 'pending', 'done'] as const
export type TaskFilter = (typeof TASK_FILTERS)[number]
