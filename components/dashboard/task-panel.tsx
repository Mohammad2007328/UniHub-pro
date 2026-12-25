'use client'

import { useMemo, useState, useTransition, type CSSProperties, type FormEvent } from 'react'
import {
  BookOpen,
  CalendarDays,
  Check,
  ClipboardList,
  Inbox,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react'
import { addTask, deleteTask, setTaskCompleted } from '@/app/actions/unihub'
import { TASK_FILTERS, TASK_TYPES, type Course, type Task, type TaskFilter } from '@/lib/types'
import { describeDueDate, splitTasks } from '@/lib/unihub'

const LABEL_CLASS = 'text-[12.5px] font-semibold text-muted-foreground'

const FILTER_LABELS: Record<TaskFilter, string> = {
  all: 'الكل',
  pending: 'متبقية',
  done: 'منجزة',
}

type TaskPanelProps = {
  tasks: Task[]
  courses: Course[]
  today: string
}

export function TaskPanel({ tasks, courses, today }: TaskPanelProps) {
  const [filter, setFilter] = useState<TaskFilter>('all')
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const { pending, done } = useMemo(() => splitTasks(tasks), [tasks])
  const counts: Record<TaskFilter, number> = {
    all: tasks.length,
    pending: pending.length,
    done: done.length,
  }
  const visibleTasks = useMemo(() => {
    if (filter === 'pending') return pending
    if (filter === 'done') return done
    return tasks
  }, [filter, tasks, pending, done])

  const courseNames = useMemo(
    () => new Map(courses.map((course) => [course.id, course.name])),
    [courses],
  )

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)

    startTransition(async () => {
      const result = await addTask(formData)
      if (result.ok) {
        form.reset()
        setError(null)
        setFilter('all')
      } else {
        setError(result.error)
      }
    })
  }

  function handleToggle(task: Task) {
    setBusyId(task.id)
    startTransition(async () => {
      const result = await setTaskCompleted(task.id, !task.completed)
      setBusyId(null)
      setError(result.ok ? null : result.error)
    })
  }

  function handleDelete(taskId: string) {
    setBusyId(taskId)
    startTransition(async () => {
      const result = await deleteTask(taskId)
      setBusyId(null)
      setError(result.ok ? null : result.error)
    })
  }

  const errorProps = error ? { 'aria-invalid': true, 'aria-describedby': 'task-error' } : {}

  const emptyCopy =
    filter === 'done'
      ? { title: 'لا توجد مهام منجزة بعد', text: 'علّم المهام التي أنهيتها لتظهر هنا.' }
      : filter === 'pending'
        ? { title: 'لا توجد مهام متبقية', text: 'أنجزت كل شيء — خذ قسطاً من الراحة.' }
        : { title: 'لا توجد مهام بعد', text: 'أضف أول واجب أو امتحان من النموذج أعلاه.' }

  return (
    <section
      aria-labelledby="tasks-title"
      className="glass rise flex min-w-0 flex-col gap-4 rounded-3xl p-4 sm:p-5"
      style={{ '--i': 5 } as CSSProperties}
    >
      <header className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 flex-none place-items-center rounded-[13px] border border-secondary/25 bg-secondary/12 text-secondary-soft">
            <ClipboardList className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="tasks-title" className="text-[17px] font-bold leading-snug text-card-foreground">
              الواجبات والامتحانات
            </h2>
            <p className="text-xs leading-relaxed text-faint">
              تابع مهامك ومواعيد التسليم أولاً بأول
            </p>
          </div>
        </div>
        <span className="inline-flex flex-none items-center whitespace-nowrap rounded-full border border-border bg-muted/60 px-3 py-1 text-[11.5px] font-semibold text-muted-foreground">
          {tasks.length} مهمة
        </span>
      </header>

      <form onSubmit={handleAdd} noValidate className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5 sm:col-span-3">
          <label htmlFor="task-title" className={LABEL_CLASS}>
            عنوان المهمة <span className="font-bold text-destructive" aria-hidden="true">*</span>
          </label>
          <input
            id="task-title"
            name="title"
            type="text"
            required
            maxLength={120}
            autoComplete="off"
            placeholder="مثال: حل مسائل الفصل السادس"
            className="field-control"
            disabled={isPending}
            {...errorProps}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="task-course" className={LABEL_CLASS}>
            المادة
          </label>
          <select
            id="task-course"
            name="course_id"
            defaultValue=""
            className="field-control"
            disabled={isPending}
            {...errorProps}
          >
            <option value="">بدون مادة</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="task-type" className={LABEL_CLASS}>
            النوع
          </label>
          <select
            id="task-type"
            name="type"
            defaultValue="واجب"
            className="field-control"
            disabled={isPending}
            {...errorProps}
          >
            {TASK_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="task-due" className={LABEL_CLASS}>
            تاريخ التسليم <span className="text-[11px] font-medium text-faint">اختياري</span>
          </label>
          <input
            id="task-due"
            name="due_date"
            type="date"
            className="field-control"
            disabled={isPending}
            {...errorProps}
          />
        </div>

        {error && (
          <p
            id="task-error"
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-[13px] font-semibold leading-relaxed text-destructive sm:col-span-3"
          >
            {error}
          </p>
        )}

        <button type="submit" className="btn-primary h-12 sm:col-span-3" disabled={isPending}>
          {isPending && !busyId ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="h-4 w-4" aria-hidden="true" />
          )}
          إضافة المهمة
        </button>
      </form>

      <div
        role="group"
        aria-label="تصفية المهام"
        className="flex w-fit max-w-full gap-1 rounded-[14px] border border-border bg-input/80 p-1"
      >
        {TASK_FILTERS.map((value) => {
          const active = filter === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[10px] border px-3 py-1.5 text-[13px] font-semibold transition-all ${
                active
                  ? 'border-primary/40 bg-gradient-to-br from-secondary/40 to-primary/25 text-card-foreground shadow-[0_8px_20px_-12px_rgba(34,211,238,0.7)]'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {FILTER_LABELS[value]}
              <span className="min-w-5 rounded-full bg-border/70 px-1.5 text-center font-display text-[11px] font-semibold">
                {counts[value]}
              </span>
            </button>
          )
        })}
      </div>

      <ul className="flex flex-col gap-2.5 lg:max-h-[520px] lg:overflow-y-auto lg:pe-1.5">
        {visibleTasks.length === 0 ? (
          <li className="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-border px-4 py-8 text-center">
            <Inbox className="h-7 w-7 text-faint" aria-hidden="true" />
            <p className="text-sm font-semibold text-muted-foreground">{emptyCopy.title}</p>
            <p className="text-xs leading-relaxed text-faint">{emptyCopy.text}</p>
          </li>
        ) : (
          visibleTasks.map((task) => {
            const courseName = task.course_id ? courseNames.get(task.course_id) : undefined
            const due = task.due_date ? describeDueDate(task.due_date, today) : null
            const isExam = task.type === 'امتحان'
            const dueClass =
              !task.completed && due?.state === 'overdue'
                ? 'font-semibold text-destructive'
                : !task.completed && (due?.state === 'today' || due?.state === 'soon')
                  ? 'text-accent-soft'
                  : ''

            return (
              <li
                key={task.id}
                className={`flex min-w-0 items-start gap-3 rounded-2xl border border-border bg-muted/45 px-3.5 py-3 transition-colors hover:border-primary/30 hover:bg-muted/65 ${
                  task.completed ? 'opacity-75' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggle(task)}
                  disabled={isPending}
                  aria-pressed={task.completed}
                  aria-label={
                    task.completed
                      ? `إعادة فتح المهمة: ${task.title}`
                      : `تحديد كمكتملة: ${task.title}`
                  }
                  className={`mt-0.5 grid h-[26px] w-[26px] flex-none place-items-center rounded-full border transition-all ${
                    task.completed
                      ? 'border-transparent bg-gradient-to-br from-secondary to-primary text-white shadow-[0_6px_18px_-6px_rgba(34,211,238,0.65)]'
                      : 'border-border-strong bg-input text-transparent hover:border-primary hover:shadow-[0_0_0_4px_rgba(34,211,238,0.1)]'
                  }`}
                >
                  {busyId === task.id ? (
                    <Loader2 className="h-[13px] w-[13px] animate-spin text-current" aria-hidden="true" />
                  ) : (
                    <Check className="h-[15px] w-[15px]" strokeWidth={3} aria-hidden="true" />
                  )}
                </button>

                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex flex-none items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-bold leading-relaxed ${
                        isExam
                          ? 'border-accent/30 bg-accent/10 text-accent-soft'
                          : 'border-primary/25 bg-primary/10 text-primary-soft'
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                      {task.type}
                    </span>
                    <h3
                      className={`min-w-0 break-words text-[14.5px] font-semibold leading-normal ${
                        task.completed
                          ? 'text-faint line-through decoration-border-strong'
                          : 'text-card-foreground'
                      }`}
                    >
                      {task.title}
                    </h3>
                  </div>

                  {(courseName || due) && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {courseName && (
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                          {courseName}
                        </span>
                      )}
                      {due && (
                        <span className={`inline-flex items-center gap-1.5 ${dueClass}`}>
                          <CalendarDays className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                          {due.label}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="icon-btn -mt-0.5"
                  onClick={() => handleDelete(task.id)}
                  disabled={isPending}
                  aria-label={`حذف المهمة: ${task.title}`}
                  title="حذف المهمة"
                >
                  {busyId === task.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Trash2 className="h-[17px] w-[17px]" aria-hidden="true" />
                  )}
                </button>
              </li>
            )
          })
        )}
      </ul>
    </section>
  )
}
