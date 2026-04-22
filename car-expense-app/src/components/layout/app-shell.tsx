import type { ReactNode } from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { buttonVariants } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";
import { cn } from "@/lib/utils";

type AppSection =
  | "dashboard"
  | "cars"
  | "expenses"
  | "reports"
  | "reminders"
  | "profile";

type AppShellProps = {
  currentSection: AppSection;
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
};

const navItems: Array<{
  key: AppSection;
  href: string;
  label: string;
}> = [
  { key: "dashboard", href: "/dashboard", label: "Главная" },
  { key: "cars", href: "/cars", label: "Автомобили" },
  { key: "expenses", href: "/expenses", label: "Расходы" },
  { key: "reports", href: "/reports", label: "Отчеты" },
  { key: "reminders", href: "/reminders", label: "Напоминания" },
  { key: "profile", href: "/profile", label: "Профиль" },
];

export async function AppShell({
  currentSection,
  eyebrow,
  title,
  description,
  actions,
  children,
}: AppShellProps) {
  const session = await getServerSession(authOptions);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(125,211,252,0.18),transparent_30%),radial-gradient(circle_at_top_right,rgba(253,224,71,0.14),transparent_25%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_100%)] px-4 py-6 md:px-6 md:py-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="rounded-[2rem] border border-white/70 bg-white/90 p-5 shadow-[0_24px_80px_-40px_rgba(15,23,42,0.35)] backdrop-blur md:p-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="space-y-2">
                <Link
                  className="inline-flex items-center rounded-full bg-slate-950 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.28em] text-white"
                  href="/dashboard"
                >
                  Car Expense App
                </Link>
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {session?.user?.name ?? "Пользователь"}
                  </p>
                  <p className="text-sm text-slate-500">{session?.user?.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  className={cn(buttonVariants({ variant: "outline", className: "rounded-2xl" }))}
                  href="/profile"
                >
                  Профиль
                </Link>
                <SignOutButton />
              </div>
            </div>

            <nav className="flex flex-wrap gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.key}
                  className={cn(
                    buttonVariants({
                      variant: item.key === currentSection ? "default" : "outline",
                      className: "rounded-2xl",
                    }),
                  )}
                  href={item.href}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <section className="rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.28)] backdrop-blur md:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <p className="text-sm font-medium uppercase tracking-[0.28em] text-slate-500">
                {eyebrow}
              </p>
              <div className="space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">
                  {title}
                </h1>
                <p className="max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                  {description}
                </p>
              </div>
            </div>

            {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
          </div>
        </section>

        <div className="space-y-6">{children}</div>
      </div>
    </main>
  );
}
