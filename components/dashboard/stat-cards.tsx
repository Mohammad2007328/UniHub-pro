import type { CSSProperties } from 'react'
import { CircleCheck, Clock, ClipboardList, GraduationCap } from 'lucide-react'
import type { Course, Task } from '@/lib/types'
import { computeGpa, gradeLetter, splitTasks } from '@/lib/unihub'

type StatCardsProps = {
  courses: Course[]
  tasks: Task[]
}

export function StatCards({ courses, tasks }: StatCardsProps) {
  const { gpa, gradedCredits } = computeGpa(courses)
  const totalCredits = courses.reduce((sum, course) => sum + course.credits, 0)
  const { pending, done } = splitTasks(tasks)
  const donePercent = tasks.length > 0 ? Math.round((done.length / tasks.length) * 100) : 0

  return (
    <section aria-label="ملخص الأداء" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      <article
        className="glass rise flex flex-col rounded-2xl p-4 sm:rounded-[22px] sm:p-5"
        style={{ '--i': 0 } as CSSProperties}
      >
        <div className="mb-2.5 flex items-center gap-2.5">
          <span className="grid h-9 w-9 flex-none place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary-soft">
            <GraduationCap className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <h3 className="text-[12.5px] font-semibold leading-tight text-muted-foreground">
            المعدل التقديري %
          </h3>
        </div>
        <p className="font-display text-3xl font-bold leading-none tracking-tight text-card-foreground sm:text-4xl">
          {gpa !== null ? gpa.toFixed(1) : '—'}
        </p>
        <div className="mt-2 flex min-h-6 flex-wrap items-center gap-2 text-xs leading-relaxed text-faint">
          {gpa !== null ? (
            <>
              <span className="inline-flex items-center rounded-full border border-secondary/30 bg-secondary/15 px-2.5 py-0.5 text-[11.5px] font-bold text-secondary-soft">
                {gradeLetter(gpa)}
              </span>
              <span>{gradedCredits} ساعة محتسبة</span>
            </>
          ) : (
            <span>أضف درجة لمادة ليُحسب معدلك</span>
          )}
        </div>
      </article>

      <article
        className="glass rise flex flex-col rounded-2xl p-4 sm:rounded-[22px] sm:p-5"
        style={{ '--i': 1 } as CSSProperties}
      >
        <div className="mb-2.5 flex items-center gap-2.5">
          <span className="grid h-9 w-9 flex-none place-items-center rounded-xl border border-secondary/25 bg-secondary/15 text-secondary-soft">
            <Clock className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <h3 className="text-[12.5px] font-semibold leading-tight text-muted-foreground">
            مجموع الساعات المعتمدة
          </h3>
        </div>
        <p className="font-display text-3xl font-bold leading-none tracking-tight text-card-foreground sm:text-4xl">
          {totalCredits}
        </p>
        <div className="mt-2 flex min-h-6 items-center text-xs leading-relaxed text-faint">
          {courses.length > 0 ? `${courses.length} مادة مسجّلة` : 'لم تسجّل مواد بعد'}
        </div>
      </article>

      <article
        className="glass rise flex flex-col rounded-2xl p-4 sm:rounded-[22px] sm:p-5"
        style={{ '--i': 2 } as CSSProperties}
      >
        <div className="mb-2.5 flex items-center gap-2.5">
          <span className="grid h-9 w-9 flex-none place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent-soft">
            <ClipboardList className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <h3 className="text-[12.5px] font-semibold leading-tight text-muted-foreground">
            المهام المتبقية
          </h3>
        </div>
        <p className="font-display text-3xl font-bold leading-none tracking-tight text-card-foreground sm:text-4xl">
          {pending.length}
        </p>
        <div className="mt-2 flex min-h-6 items-center text-xs leading-relaxed text-faint">
          {tasks.length > 0 ? `من أصل ${tasks.length} مهمة` : 'لا توجد مهام بعد'}
        </div>
      </article>

      <article
        className="glass rise flex flex-col rounded-2xl p-4 sm:rounded-[22px] sm:p-5"
        style={{ '--i': 3 } as CSSProperties}
      >
        <div className="mb-2.5 flex items-center gap-2.5">
          <span className="grid h-9 w-9 flex-none place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary-soft">
            <CircleCheck className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <h3 className="text-[12.5px] font-semibold leading-tight text-muted-foreground">
            المهام المنجزة
          </h3>
        </div>
        <p className="font-display text-3xl font-bold leading-none tracking-tight text-card-foreground sm:text-4xl">
          {done.length}
        </p>
        <div className="mt-2 flex items-center gap-2 text-xs leading-relaxed text-faint">
          <span className="whitespace-nowrap">{donePercent}% منجزة</span>
          <div
            className="meter min-w-10 flex-1"
            role="progressbar"
            aria-label="نسبة إنجاز المهام"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={donePercent}
          >
            <span style={{ width: `${donePercent}%` }} />
          </div>
        </div>
      </article>
    </section>
  )
}
