import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Dashboard } from '@/components/dashboard/dashboard'
import { createClient } from '@/lib/supabase/server'
import type { Course, Task } from '@/lib/types'
import { formatArabicDate, todayIso } from '@/lib/unihub'

export const metadata: Metadata = {
  title: 'لوحة التحكم',
}

export default async function Page() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const [profileResult, coursesResult, tasksResult] = await Promise.all([
    supabase.from('profiles').select('display_name').eq('id', user.id).maybeSingle(),
    supabase
      .from('courses')
      .select('id, name, code, credits, grade, created_at')
      .order('created_at', { ascending: true }),
    supabase
      .from('tasks')
      .select('id, course_id, title, type, due_date, completed, created_at')
      .order('completed', { ascending: true })
      .order('due_date', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false }),
  ])

  if (coursesResult.error) console.error('[unihub] courses query failed', coursesResult.error.code)
  if (tasksResult.error) console.error('[unihub] tasks query failed', tasksResult.error.code)

  const courses = (coursesResult.data ?? []) as Course[]
  const tasks = (tasksResult.data ?? []) as Task[]
  const now = new Date()
  const displayName =
    profileResult.data?.display_name?.trim() || user.email?.split('@')[0] || 'طالب UniHub'

  return (
    <Dashboard
      displayName={displayName}
      email={user.email ?? ''}
      courses={courses}
      tasks={tasks}
      today={todayIso(now)}
      dateLabel={formatArabicDate(now)}
    />
  )
}
