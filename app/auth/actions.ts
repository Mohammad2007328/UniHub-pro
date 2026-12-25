'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { rateLimit } from '@/lib/rate-limit'
import { createClient } from '@/lib/supabase/server'

export type AuthFormState = { error: string | null }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function readText(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

function safeNextPath(value: string) {
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/'
  return value
}

async function requestIp() {
  const store = await headers()
  return store.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

function describeLoginError(error: { code?: string; status?: number }) {
  if (error.code === 'email_not_confirmed') {
    return 'يرجى تأكيد بريدك الإلكتروني أولاً — افتح رابط التأكيد في بريدك.'
  }
  if (error.code === 'over_request_rate_limit' || error.status === 429) {
    return 'محاولات كثيرة خلال وقت قصير. انتظر قليلاً ثم حاول مرة أخرى.'
  }
  if (error.code === 'invalid_credentials') {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
  }
  return 'تعذّر تسجيل الدخول حالياً. حاول مرة أخرى.'
}

function describeSignUpError(error: { code?: string; status?: number }) {
  if (error.code === 'weak_password') {
    return 'كلمة المرور ضعيفة — اختر كلمة مرور أقوى.'
  }
  if (error.code === 'email_address_invalid') {
    return 'استخدم بريداً إلكترونياً حقيقياً — النطاقات التجريبية غير مدعومة.'
  }
  if (error.code === 'email_address_not_authorized') {
    return 'تعذّر إرسال رسالة التأكيد إلى هذا العنوان. جرّب عنواناً آخر.'
  }
  if (error.code === 'validation_failed') {
    return 'تحقق من البيانات التي أدخلتها.'
  }
  if (error.code === 'over_email_send_rate_limit' || error.status === 429) {
    return 'محاولات كثيرة خلال وقت قصير. انتظر قليلاً ثم حاول مرة أخرى.'
  }
  return 'تعذّر إنشاء الحساب حالياً. حاول مرة أخرى.'
}

export async function signIn(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = readText(formData, 'email').trim().toLowerCase()
  const password = readText(formData, 'password')
  const next = safeNextPath(readText(formData, 'next'))

  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return { error: 'أدخل بريداً إلكترونياً صحيحاً.' }
  }
  if (!password) {
    return { error: 'أدخل كلمة المرور.' }
  }

  const ip = await requestIp()
  const limit = rateLimit(`login:${ip}:${email}`, 8, 5 * 60_000)
  if (!limit.ok) {
    return { error: 'محاولات كثيرة خلال وقت قصير. انتظر قليلاً ثم حاول مرة أخرى.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    console.error('[auth] signIn failed', { code: error.code, status: error.status })
    return { error: describeLoginError(error) }
  }

  redirect(next)
}

export async function signUp(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const displayName = readText(formData, 'display_name').replace(/\s+/g, ' ').trim()
  const email = readText(formData, 'email').trim().toLowerCase()
  const password = readText(formData, 'password')
  const confirmPassword = readText(formData, 'confirm_password')

  if (displayName.length < 2 || displayName.length > 60) {
    return { error: 'اكتب اسمك (حرفان على الأقل، 60 حرفاً كحد أقصى).' }
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return { error: 'أدخل بريداً إلكترونياً صحيحاً.' }
  }
  if (password.length < 8) {
    return { error: 'كلمة المرور يجب أن تتكوّن من 8 أحرف على الأقل.' }
  }
  if (password.length > 72) {
    return { error: 'كلمة المرور طويلة جداً — 72 حرفاً كحد أقصى.' }
  }
  if (password !== confirmPassword) {
    return { error: 'كلمتا المرور غير متطابقتين.' }
  }

  const ip = await requestIp()
  const limit = rateLimit(`signup:${ip}`, 5, 10 * 60_000)
  if (!limit.ok) {
    return { error: 'محاولات كثيرة خلال وقت قصير. انتظر قليلاً ثم حاول مرة أخرى.' }
  }

  const store = await headers()
  const origin = store.get('origin') ?? `https://${store.get('host')}`
  const emailRedirectTo =
    process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${origin}/auth/callback`

  const supabase = await createClient()
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo,
      data: { display_name: displayName },
    },
  })

  if (error) {
    console.error('[auth] signUp failed', { code: error.code, status: error.status })
    return { error: describeSignUpError(error) }
  }

  // Supabase deliberately does not reveal whether an email is already
  // registered, so every successful call lands on the same neutral page.
  redirect('/auth/sign-up-success')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/auth/login')
}
