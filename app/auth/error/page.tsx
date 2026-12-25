import type { Metadata } from 'next'
import Link from 'next/link'
import { CircleAlert } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'

export const metadata: Metadata = {
  title: 'تعذّر التحقق',
}

export default function AuthErrorPage() {
  return (
    <AuthShell>
      <div className="glass rounded-3xl p-6 sm:p-8">
        <span className="grid h-12 w-12 place-items-center rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive">
          <CircleAlert className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-2xl font-bold text-card-foreground">تعذّر إكمال التحقق</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          انتهت صلاحية الرابط أو حدث خطأ أثناء تأكيد الحساب. يمكنك طلب رابط جديد بإنشاء الحساب مرة
          أخرى، أو تجربة تسجيل الدخول مباشرة.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Link href="/auth/login" className="btn-primary w-full">
            تسجيل الدخول
          </Link>
          <Link href="/auth/sign-up" className="btn-ghost w-full">
            إنشاء حساب من جديد
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}
