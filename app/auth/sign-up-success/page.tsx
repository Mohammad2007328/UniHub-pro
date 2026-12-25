import type { Metadata } from 'next'
import Link from 'next/link'
import { MailCheck } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'

export const metadata: Metadata = {
  title: 'تأكيد البريد الإلكتروني',
}

export default function SignUpSuccessPage() {
  return (
    <AuthShell>
      <div className="glass rounded-3xl p-6 sm:p-8">
        <span className="grid h-12 w-12 place-items-center rounded-2xl border border-primary/25 bg-primary/10 text-primary-soft">
          <MailCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-2xl font-bold text-card-foreground">تحقّق من بريدك الإلكتروني</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          أرسلنا رابط تأكيد إلى بريدك الإلكتروني. افتح الرابط لتفعيل حسابك، ثم سجّل الدخول لتظهر
          لوحتك الدراسية.
        </p>
        <p className="mt-3 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
          لم تجد الرسالة؟ تحقّق من مجلد الرسائل غير المرغوبة، أو تأكد من كتابة البريد بشكل صحيح عند
          إنشاء الحساب.
        </p>
        <Link href="/auth/login" className="btn-primary mt-6 w-full">
          الذهاب إلى تسجيل الدخول
        </Link>
      </div>
    </AuthShell>
  )
}
