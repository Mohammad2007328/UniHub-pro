'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { Eye, EyeOff, Loader2, Lock, Mail, UserRound } from 'lucide-react'
import { signUp, type AuthFormState } from '@/app/auth/actions'

const initialState: AuthFormState = { error: null }

export function SignUpForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(signUp, initialState)
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const loginHref = next === '/' ? '/auth/login' : `/auth/login?next=${encodeURIComponent(next)}`
  const describedBy = state.error ? 'signup-error' : 'password-hint'

  return (
    <div className="glass rounded-3xl p-6 sm:p-8">
      <div className="mb-6 flex flex-col gap-1.5">
        <p className="flex items-center gap-2 text-xs font-semibold text-primary-soft">
          <span
            className="h-1.5 w-1.5 flex-none rounded-full bg-primary shadow-[0_0_10px_rgba(34,211,238,0.9)]"
            aria-hidden="true"
          />
          انطلاقة الفصل
        </p>
        <h2 className="text-2xl font-bold text-card-foreground">إنشاء حساب جديد</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          حساب واحد يجمع موادك ومهامك ودرجاتك في مكان آمن.
        </p>
      </div>

      <form action={formAction} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-2">
          <label htmlFor="display_name" className="text-[13px] font-semibold text-muted-foreground">
            الاسم
          </label>
          <div className="relative">
            <UserRound
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
              aria-hidden="true"
            />
            <input
              id="display_name"
              name="display_name"
              type="text"
              required
              autoComplete="name"
              maxLength={60}
              placeholder="مثال: سارة أحمد"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className="field-control pr-10"
              aria-invalid={state.error ? true : undefined}
              aria-describedby={state.error ? 'signup-error' : undefined}
            />
          </div>
        </div>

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
              aria-describedby={state.error ? 'signup-error' : undefined}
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
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              dir="ltr"
              className="field-control pl-12 pr-10 text-left"
              aria-invalid={state.error ? true : undefined}
              aria-describedby={describedBy}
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
          <p id="password-hint" className="text-[11.5px] text-faint">
            8 أحرف على الأقل — يُفضّل مزج الحروف والأرقام.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="confirm_password"
            className="text-[13px] font-semibold text-muted-foreground"
          >
            تأكيد كلمة المرور
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
              aria-hidden="true"
            />
            <input
              id="confirm_password"
              name="confirm_password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              dir="ltr"
              className="field-control pr-10 text-left"
              aria-invalid={state.error ? true : undefined}
              aria-describedby={state.error ? 'signup-error' : undefined}
            />
          </div>
        </div>

        {state.error && (
          <p
            id="signup-error"
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-[13px] font-semibold leading-relaxed text-destructive"
          >
            {state.error}
          </p>
        )}

        <button type="submit" className="btn-primary mt-1 w-full" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              جارٍ إنشاء الحساب…
            </>
          ) : (
            'إنشاء الحساب'
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        لديك حساب بالفعل؟{' '}
        <Link
          href={loginHref}
          className="font-semibold text-primary-soft underline underline-offset-4 transition-colors hover:text-primary"
        >
          سجّل الدخول
        </Link>
      </p>
    </div>
  )
}
