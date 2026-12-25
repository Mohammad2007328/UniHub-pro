'use client'

import { useState, useTransition, type CSSProperties, type FormEvent } from 'react'
import { BookOpen, Clock, Inbox, Loader2, Plus, Trash2 } from 'lucide-react'
import { addCourse, deleteCourse } from '@/app/actions/unihub'
import type { Course } from '@/lib/types'
import { gradeLetter } from '@/lib/unihub'

const LABEL_CLASS = 'text-[12.5px] font-semibold text-muted-foreground'

export function CoursePanel({ courses }: { courses: Course[] }) {
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)

    startTransition(async () => {
      const result = await addCourse(formData)
      if (result.ok) {
        form.reset()
        setError(null)
      } else {
        setError(result.error)
      }
    })
  }

  function handleDelete(courseId: string) {
    setBusyId(courseId)
    startTransition(async () => {
      const result = await deleteCourse(courseId)
      setBusyId(null)
      setError(result.ok ? null : result.error)
    })
  }

  const errorProps = error ? { 'aria-invalid': true, 'aria-describedby': 'course-error' } : {}

  return (
    <section
      aria-labelledby="courses-title"
      className="glass rise flex min-w-0 flex-col gap-4 rounded-3xl p-4 sm:p-5"
      style={{ '--i': 4 } as CSSProperties}
    >
      <header className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 flex-none place-items-center rounded-[13px] border border-primary/20 bg-primary/10 text-primary-soft">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="courses-title" className="text-[17px] font-bold leading-snug text-card-foreground">
              المواد الدراسية
            </h2>
            <p className="text-xs leading-relaxed text-faint">سجّل مواد الفصل وساعاتها ودرجاتك</p>
          </div>
        </div>
        <span className="inline-flex flex-none items-center whitespace-nowrap rounded-full border border-border bg-muted/60 px-3 py-1 text-[11.5px] font-semibold text-muted-foreground">
          {courses.length} مادة
        </span>
      </header>

      <form onSubmit={handleAdd} noValidate className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5 sm:col-span-3">
          <label htmlFor="course-name" className={LABEL_CLASS}>
            اسم المادة <span className="font-bold text-destructive" aria-hidden="true">*</span>
          </label>
          <input
            id="course-name"
            name="name"
            type="text"
            required
            maxLength={80}
            autoComplete="off"
            placeholder="مثال: حساب التفاضل والتكامل 2"
            className="field-control"
            disabled={isPending}
            {...errorProps}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="course-code" className={LABEL_CLASS}>
            رمز المادة <span className="text-[11px] font-medium text-faint">اختياري</span>
          </label>
          <input
            id="course-code"
            name="code"
            type="text"
            dir="ltr"
            maxLength={10}
            autoComplete="off"
            spellCheck={false}
            placeholder="CE201"
            className="field-control text-left font-display tracking-wide"
            disabled={isPending}
            {...errorProps}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="course-credits" className={LABEL_CLASS}>
            الساعات المعتمدة
          </label>
          <input
            id="course-credits"
            name="credits"
            type="number"
            min={1}
            max={6}
            step={1}
            required
            defaultValue={3}
            inputMode="numeric"
            className="field-control font-display"
            disabled={isPending}
            {...errorProps}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="course-grade" className={LABEL_CLASS}>
            الدرجة من 100 <span className="text-[11px] font-medium text-faint">اختياري</span>
          </label>
          <input
            id="course-grade"
            name="grade"
            type="number"
            min={0}
            max={100}
            step={0.1}
            inputMode="decimal"
            placeholder="مثال: 85"
            className="field-control font-display"
            disabled={isPending}
            {...errorProps}
          />
        </div>

        {error && (
          <p
            id="course-error"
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
          إضافة المادة
        </button>
      </form>

      <div
        className="h-px bg-gradient-to-l from-transparent via-border-strong to-transparent"
        aria-hidden="true"
      />

      <ul className="flex flex-col gap-2.5 lg:max-h-[520px] lg:overflow-y-auto lg:pe-1.5">
        {courses.length === 0 ? (
          <li className="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-border px-4 py-8 text-center">
            <Inbox className="h-7 w-7 text-faint" aria-hidden="true" />
            <p className="text-sm font-semibold text-muted-foreground">لا توجد مواد مسجّلة بعد</p>
            <p className="text-xs leading-relaxed text-faint">
              ابدأ بإضافة أول مادة في الفصل من النموذج أعلاه.
            </p>
          </li>
        ) : (
          courses.map((course) => (
            <li
              key={course.id}
              className="flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-muted/45 px-3.5 py-3 transition-colors hover:border-primary/30 hover:bg-muted/65"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <h3 className="min-w-0 break-words text-[14.5px] font-semibold leading-normal text-card-foreground">
                    {course.name}
                  </h3>
                  {course.code && (
                    <span
                      dir="ltr"
                      className="inline-flex flex-none items-center rounded-lg border border-secondary/30 bg-secondary/15 px-2 py-0.5 font-display text-[11px] font-semibold tracking-wider text-secondary-soft"
                    >
                      {course.code}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                    {course.credits} ساعات معتمدة
                  </span>
                  {course.grade === null && <span className="text-faint">لم تُضف درجة بعد</span>}
                </div>
              </div>

              {course.grade !== null && (
                <div className="flex w-24 flex-none flex-col gap-1.5 sm:w-28">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      dir="ltr"
                      className="font-display text-[17px] font-bold leading-tight text-card-foreground"
                    >
                      {course.grade}
                    </span>
                    <span className="whitespace-nowrap text-[11px] font-semibold text-muted-foreground">
                      {gradeLetter(course.grade)}
                    </span>
                  </div>
                  <div className="meter" aria-hidden="true">
                    <span style={{ width: `${course.grade}%` }} />
                  </div>
                </div>
              )}

              <button
                type="button"
                className="icon-btn"
                onClick={() => handleDelete(course.id)}
                disabled={isPending}
                aria-label={`حذف مادة ${course.name}`}
                title="حذف المادة"
              >
                {busyId === course.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="h-[17px] w-[17px]" aria-hidden="true" />
                )}
              </button>
            </li>
          ))
        )}
      </ul>
    </section>
  )
}
