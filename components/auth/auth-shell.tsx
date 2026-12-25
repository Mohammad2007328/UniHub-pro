import { GraduationCap, ListChecks, ShieldCheck } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'

const highlights = [
  {
    icon: ShieldCheck,
    title: 'بياناتك لك وحدك',
    text: 'سياسات RLS على مستوى كل صف تمنع أي حساب من قراءة أو تعديل مواد غيره.',
  },
  {
    icon: ListChecks,
    title: 'مواد ومهام في لوحة واحدة',
    text: 'سجّل مواد الفصل، تابع الواجبات والامتحانات، وعلّم ما أنجزته.',
  },
  {
    icon: GraduationCap,
    title: 'معدل تقديري تلقائي',
    text: 'كل درجة تضيفها تُحتسب فوراً في معدلك التقديري.',
  },
]

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid w-full max-w-5xl items-stretch gap-5 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
        <section className="glass rise order-2 flex flex-col gap-8 rounded-3xl p-7 sm:p-10 lg:order-1">
          <div className="flex items-center gap-3">
            <span className="logo-mark h-12 w-12 rounded-2xl text-2xl" aria-hidden="true">
              U
            </span>
            <div>
              <p className="font-display text-xl font-bold tracking-tight text-card-foreground">UniHub</p>
              <p className="text-xs text-muted-foreground">منصة تنظيم المواد والواجبات الجامعية</p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h1 className="text-balance text-2xl font-bold leading-snug text-card-foreground sm:text-3xl">
              فصلك الدراسي كلّه… في لوحة واحدة.
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              سجّل دخولك لتجد موادك وواجباتك ومواعيد التسليم ومعدلك التقديري في مكان واحد — محفوظة
              في حسابك وحدك.
            </p>
          </div>

          <ul className="flex flex-col gap-4">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-9 w-9 flex-none place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary-soft">
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-card-foreground">{title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-auto text-xs leading-relaxed text-faint">
            تُحفظ البيانات في Supabase ومحمية بسياسات أمان على مستوى الصفوف (RLS).
          </p>
        </section>

        <section
          className="rise order-1 flex items-center lg:order-2"
          style={{ '--i': 1 } as CSSProperties}
        >
          <div className="w-full">
            <div className="mb-4 flex items-center justify-center gap-3 lg:hidden">
              <span className="logo-mark h-10 w-10 rounded-xl text-xl" aria-hidden="true">
                U
              </span>
              <p className="font-display text-lg font-bold tracking-tight text-card-foreground">
                UniHub
              </p>
            </div>
            {children}
          </div>
        </section>
      </div>
    </main>
  )
}
