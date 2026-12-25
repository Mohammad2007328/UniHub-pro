'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { TASK_TYPES, type ActionResult, type TaskType } from '@/lib/types'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const SESSION_EXPIRED = 'انتهت جلستك. سجّل الدخول من جديد.'

function readText(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

async function getAuthenticatedContext() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return { supabase, user }
}

export async function addCourse(formData: FormData): Promise<ActionResult> {
  const { supabase, user } = await getAuthenticatedContext()
  if (!user) return { ok: false, error: SESSION_EXPIRED }

  const name = readText(formData, 'name').replace(/\s+/g, ' ').trim()
  if (name.length < 1 || name.length > 80) {
    return { ok: false, error: 'اسم المادة مطلوب (80 حرفاً كحد أقصى).' }
  }

  const code = readText(formData, 'code').trim().toUpperCase()
  if (code && !/^[A-Z0-9-]{1,10}$/.test(code)) {
    return { ok: false, error: 'رمز المادة: أحرف إنجليزية وأرقام وشرطة فقط (10 خانات كحد أقصى).' }
  }

  const credits = Number(readText(formData, 'credits'))
  if (!Number.isInteger(credits) || credits < 1 || credits > 6) {
    return { ok: false, error: 'الساعات المعتمدة يجب أن تكون رقماً صحيحاً بين 1 و6.' }
  }

  const rawGrade = readText(formData, 'grade').trim()
  let grade: number | null = null
  if (rawGrade !== '') {
    const parsed = Number(rawGrade)
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
      return { ok: false, error: 'الدرجة يجب أن تكون بين 0 و100.' }
    }
    grade = Math.round(parsed * 100) / 100
  }

  const { error } = await supabase.from('courses').insert({
    name,
    code: code || null,
    credits,
    grade,
  })

  if (error) {
    console.error('[unihub] addCourse failed', { code: error.code })
    return { ok: false, error: 'تعذّر حفظ المادة. حاول مرة أخرى.' }
  }

  revalidatePath('/')
  return { ok: true }
}

export async function deleteCourse(courseId: string): Promise<ActionResult> {
  const { supabase, user } = await getAuthenticatedContext()
  if (!user) return { ok: false, error: SESSION_EXPIRED }
  if (!UUID_PATTERN.test(courseId)) return { ok: false, error: 'طلب غير صالح.' }

  const { data, error } = await supabase
    .from('courses')
    .delete()
    .eq('id', courseId)
    .select('id')

  if (error) {
    console.error('[unihub] deleteCourse failed', { code: error.code })
    return { ok: false, error: 'تعذّر حذف المادة. حاول مرة أخرى.' }
  }
  if (!data || data.length === 0) {
    return { ok: false, error: 'لم يتم العثور على المادة.' }
  }

  revalidatePath('/')
  return { ok: true }
}

export async function addTask(formData: FormData): Promise<ActionResult> {
  const { supabase, user } = await getAuthenticatedContext()
  if (!user) return { ok: false, error: SESSION_EXPIRED }

  const title = readText(formData, 'title').replace(/\s+/g, ' ').trim()
  if (title.length < 1 || title.length > 120) {
    return { ok: false, error: 'عنوان المهمة مطلوب (120 حرفاً كحد أقصى).' }
  }

  const type = readText(formData, 'type')
  if (!TASK_TYPES.includes(type as TaskType)) {
    return { ok: false, error: 'نوع المهمة غير صالح.' }
  }

  const rawCourseId = readText(formData, 'course_id').trim()
  let courseId: string | null = null
  if (rawCourseId) {
    if (!UUID_PATTERN.test(rawCourseId)) return { ok: false, error: 'المادة المحددة غير صالحة.' }
    // RLS already limits this read to the caller's own courses.
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('id')
      .eq('id', rawCourseId)
      .maybeSingle()
    if (courseError || !course) return { ok: false, error: 'المادة المحددة غير متاحة.' }
    courseId = course.id
  }

  const rawDueDate = readText(formData, 'due_date').trim()
  let dueDate: string | null = null
  if (rawDueDate) {
    if (!DATE_PATTERN.test(rawDueDate) || Number.isNaN(Date.parse(`${rawDueDate}T00:00:00Z`))) {
      return { ok: false, error: 'تاريخ التسليم غير صالح.' }
    }
    dueDate = rawDueDate
  }

  const { error } = await supabase.from('tasks').insert({
    title,
    type,
    course_id: courseId,
    due_date: dueDate,
  })

  if (error) {
    console.error('[unihub] addTask failed', { code: error.code })
    return { ok: false, error: 'تعذّر حفظ المهمة. حاول مرة أخرى.' }
  }

  revalidatePath('/')
  return { ok: true }
}

export async function setTaskCompleted(taskId: string, completed: boolean): Promise<ActionResult> {
  const { supabase, user } = await getAuthenticatedContext()
  if (!user) return { ok: false, error: SESSION_EXPIRED }
  if (!UUID_PATTERN.test(taskId) || typeof completed !== 'boolean') {
    return { ok: false, error: 'طلب غير صالح.' }
  }

  const { data, error } = await supabase
    .from('tasks')
    .update({ completed })
    .eq('id', taskId)
    .select('id')

  if (error) {
    console.error('[unihub] setTaskCompleted failed', { code: error.code })
    return { ok: false, error: 'تعذّر تحديث المهمة. حاول مرة أخرى.' }
  }
  if (!data || data.length === 0) {
    return { ok: false, error: 'لم يتم العثور على المهمة.' }
  }

  revalidatePath('/')
  return { ok: true }
}

export async function deleteTask(taskId: string): Promise<ActionResult> {
  const { supabase, user } = await getAuthenticatedContext()
  if (!user) return { ok: false, error: SESSION_EXPIRED }
  if (!UUID_PATTERN.test(taskId)) return { ok: false, error: 'طلب غير صالح.' }

  const { data, error } = await supabase.from('tasks').delete().eq('id', taskId).select('id')

  if (error) {
    console.error('[unihub] deleteTask failed', { code: error.code })
    return { ok: false, error: 'تعذّر حذف المهمة. حاول مرة أخرى.' }
  }
  if (!data || data.length === 0) {
    return { ok: false, error: 'لم يتم العثور على المهمة.' }
  }

  revalidatePath('/')
  return { ok: true }
}
