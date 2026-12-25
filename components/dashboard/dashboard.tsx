import { CalendarDays } from 'lucide-react'
import { CoursePanel } from '@/components/dashboard/course-panel'
import { StatCards } from '@/components/dashboard/stat-cards'
import { TaskPanel } from '@/components/dashboard/task-panel'
import { Topbar } from '@/components/dashboard/topbar'
import type { Course, Task } from '@/lib/types'

type DashboardProps = {
  displayName: string
  email: string
  courses: Course[]
  tasks: Task[]
  today: string
  dateLabel: string
}

export function Dashboard({
  displayName,
  email,
  courses,
  tasks,
  today,
  dateLabel,
}: DashboardProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-3 pb-10 pt-3 sm:gap-5 sm:px-6 sm:pb-14 sm:pt-6">
      <Topbar displayName={displayName} email={email} />

      <main className="flex flex-col gap-4 sm:gap-5">
        <section
          className="rise flex flex-wrap items-center justify-between gap-3 px-0.5 pt-1"
          aria-labelledby="overview-title"
        >
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold text-primary-soft">
              <span
                className="h-1.5 w-1.5 flex-none rounded-full bg-primary shadow-[0_0_10px_rgba(34,211,238,0.9)]"
                aria-hidden="true"
              />
              لوحة التحكم
            </p>
            <h2
              id="overview-title"
              className="mt-1 text-balance text-xl font-bold leading-snug text-card-foreground sm:text-2xl"
            >
              نظرة عامة على الفصل الدراسي
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-3.5 py-2 text-xs font-semibold text-muted-foreground">
            <CalendarDays className="h-[15px] w-[15px] text-primary-soft" aria-hidden="true" />
            {dateLabel}
          </span>
        </section>

        <StatCards courses={courses} tasks={tasks} />

        <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
          <CoursePanel courses={courses} />
          <TaskPanel tasks={tasks} courses={courses} today={today} />
        </div>
      </main>

      <footer className="px-2 pt-1 text-center text-xs leading-relaxed text-faint">
        <strong className="font-display font-semibold text-muted-foreground">UniHub</strong> · لوحة
        تنظيم دراسية لطلاب الجامعة — بياناتك محفوظة في حسابك ومحمية بسياسات RLS.
      </footer>
    </div>
  )
}
