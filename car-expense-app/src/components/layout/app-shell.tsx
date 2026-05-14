import type { ReactNode } from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import {
  CarFront,
  ChartColumnIncreasing,
  ClipboardList,
  LayoutDashboard,
  MapPinned,
  ReceiptText,
  UserRound,
} from "lucide-react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { authOptions } from "@/lib/auth";
import { cn } from "@/lib/utils";

type AppSection =
  | "dashboard"
  | "cars"
  | "expenses"
  | "reports"
  | "reminders"
  | "map"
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
  icon: ReactNode;
}> = [
  { key: "dashboard", href: "/dashboard", label: "Дашборд", icon: <LayoutDashboard className="size-4" /> },
  { key: "cars", href: "/cars", label: "Автомобили", icon: <CarFront className="size-4" /> },
  { key: "expenses", href: "/expenses", label: "Расходы", icon: <ReceiptText className="size-4" /> },
  { key: "reports", href: "/reports", label: "Отчеты", icon: <ChartColumnIncreasing className="size-4" /> },
  { key: "reminders", href: "/reminders", label: "Напоминания", icon: <ClipboardList className="size-4" /> },
  { key: "map", href: "/map", label: "Карта сервисов", icon: <MapPinned className="size-4" /> },
  { key: "profile", href: "/profile", label: "Профиль", icon: <UserRound className="size-4" /> },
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
    <main className="min-h-screen bg-[#f3f5f9]">
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-6 px-4 py-4 lg:flex-row lg:px-6 lg:py-6">
        <aside className="surface-card w-full shrink-0 p-4 lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] lg:w-[280px] lg:p-5">
          <div className="flex h-full flex-col">
            <div className="border-b border-slate-200 pb-5">
              <Link
                className="inline-flex rounded-2xl bg-[#24334d] px-4 py-2 text-sm font-semibold uppercase tracking-[0.18em] text-white"
                href="/dashboard"
              >
                Car Expense
              </Link>
              <div className="mt-5 space-y-1">
                <p className="text-sm font-semibold text-slate-900">
                  {session?.user?.name ?? "Пользователь"}
                </p>
                <p className="text-sm text-slate-500">{session?.user?.email}</p>
              </div>
            </div>

            <nav className="mt-6 grid gap-1.5">
              {navItems.map((item) => {
                const isActive = item.key === currentSection;

                return (
                  <Link
                    key={item.key}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all",
                      isActive
                        ? "bg-[#24334d] text-white shadow-[0_14px_28px_-20px_rgba(36,51,77,0.8)]"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
                    )}
                    href={item.href}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto pt-5">
              <SignOutButton />
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1 space-y-6">
          <header className="surface-card p-6 md:p-8">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                  {eyebrow}
                </p>
                <div className="space-y-2">
                  <h1 className="text-3xl font-semibold tracking-tight text-slate-950 md:text-[2.5rem]">
                    {title}
                  </h1>
                  <p className="max-w-3xl text-sm leading-7 text-slate-600 md:text-base">
                    {description}
                  </p>
                </div>
              </div>

              {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
            </div>
          </header>

          <div className="space-y-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
