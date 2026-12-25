'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { signIn, type AuthFormState } from '@/app/auth/actions'

const initialState: AuthFormState = { error: null }

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(signIn, initialState)
  const [email, setEmail] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const signUpHref = next === '/' ? '/auth/sign-up' : `/auth/sign-up?next=${encodeURIComponent(next)}`

  return (
    <div className="glass rounded-3xl p-6 sm:p-8">
      <div className="mb-6 flex flex-col gap-1.5">
        <p className="flex items-center gap-2 text-xs font-semibold text-primary-soft">
          <span
            className="h-1.5 w-1.5 flex-none rounded-full bg-primary shadow-[0_0_10px_rgba(34,211,238,0.9)]"
            aria-hidden="true"
          />
          مرحباً بعودتك
        </p>
        <h2 className="text-2xl font-bold text-card-foreground">تسجيل الدخول</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          أدخل بريدك الإلكتروني وكلمة المرور للوصول إلى لوحتك الدراسية.
        </p>
      </div>

      <form action={formAction} className="flex flex-col gap-5" noValidate>
        <input type="hidden" name="next" value={next} />

        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-[13px] font-semibold text-muted-foreground">
            البريد الإلكتروني
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
              aria-hidden="true"
            />
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              dir="ltr"
              placeholder="name@university.edu"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="field-control pl-3 pr-10 text-left font-display"
              aria-invalid={state.error ? true : undefined}
              aria-describedby={state.error ? 'login-error' : undefined}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-[13px] font-semibold text-muted-foreground">
            كلمة المرور
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
              aria-hidden="true"
            />
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              dir="ltr"
              className="field-control pl-12 pr-10 text-left"
              aria-invalid={state.error ? true : undefined}
              aria-describedby={state.error ? 'login-error' : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              aria-pressed={showPassword}
              className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-faint transition-colors hover:text-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {state.error && (
          <p
            id="login-error"
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-[13px] font-semibold leading-relaxed text-destructive"
          >
            {state.error}
          </p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              جارٍ تسجيل الدخول…
            </>
          ) : (
            'تسجيل الدخول'
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        ليس لديك حساب؟{' '}
        <Link
          href={signUpHref}
          className="font-semibold text-primary-soft underline underline-offset-4 transition-colors hover:text-primary"
        >
          أنشئ حساباً جديداً
        </Link>
      </p>
    </div>
  )
}
