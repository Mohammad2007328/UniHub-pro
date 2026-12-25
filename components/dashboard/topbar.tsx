import { LogOut } from 'lucide-react'
import { signOut } from '@/app/auth/actions'

export function Topbar({ displayName, email }: { displayName: string; email: string }) {
  const initial = displayName.trim().charAt(0) || 'U'

  return (
    <header className="glass sticky top-2 z-40 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-3.5 py-3 sm:top-3.5 sm:rounded-[22px] sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="logo-mark h-11 w-11 rounded-[14px] text-[23px]" aria-hidden="true">
          U
        </span>
        <div className="min-w-0">
          <p className="font-display text-xl font-bold leading-tight tracking-tight text-card-foreground">
            UniHub
          </p>
          <p className="truncate text-xs text-muted-foreground">
            منصة تنظيم المواد والواجبات الجامعية
          </p>
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-2">
        <div className="flex min-w-0 items-center gap-2.5 rounded-full border border-border bg-muted/40 py-1 pl-4 pr-1">
          <span
            className="grid h-8 w-8 flex-none place-items-center rounded-full bg-gradient-to-br from-secondary to-primary text-sm font-bold text-white"
            aria-hidden="true"
          >
            {initial}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="max-w-[9rem] truncate text-[13px] font-semibold text-card-foreground sm:max-w-[16rem]">
              {displayName}
            </p>
            <p
              dir="ltr"
              className="max-w-[9rem] truncate text-right font-display text-[11px] text-faint sm:max-w-[16rem]"
            >
              {email}
            </p>
          </div>
        </div>

        <form action={signOut}>
          <button
            type="submit"
            className="btn-ghost h-10 px-3"
            aria-label="تسجيل الخروج من الحساب"
            title="تسجيل الخروج"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">خروج</span>
          </button>
        </form>
      </div>
    </header>
  )
}
