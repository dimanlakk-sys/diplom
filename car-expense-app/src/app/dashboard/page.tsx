import Link from "next/link";
import { startOfMonth, endOfMonth } from "date-fns";

import { AppShell } from "@/components/layout/app-shell";
import { buttonVariants } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { getUpcomingReminders } from "@/server/reminders/get-upcoming-reminders";
import { getReminderTypeLabel } from "@/server/validations/reminder";

const currencyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

const quickLinks = [
  {
    href: "/cars",
    title: "Автомобили",
    description: "Добавляйте автомобили, обновляйте карточки и поддерживайте актуальный список.",
  },
  {
    href: "/expenses",
    title: "Расходы",
    description: "Фиксируйте расходы, используйте фильтры и выгружайте данные в CSV.",
  },
  {
    href: "/reports",
    title: "Отчеты",
    description: "Анализируйте статистику, диаграммы и итоговые показатели за период.",
  },
  {
    href: "/reminders",
    title: "Напоминания",
    description: "Контролируйте ближайшие задачи по обслуживанию, страховке и налогам.",
  },
];

function formatDate(date: Date) {
  return date.toLocaleDateString("ru-RU");
}

function getReminderBadgeClass(date: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(date);
  dueDate.setHours(0, 0, 0, 0);

  if (dueDate.getTime() < today.getTime()) {
    return "bg-red-100 text-red-700";
  }

  if (dueDate.getTime() === today.getTime()) {
    return "bg-amber-100 text-amber-700";
  }

  return "bg-blue-100 text-blue-700";
}

function getReminderBadgeLabel(date: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(date);
  dueDate.setHours(0, 0, 0, 0);

  if (dueDate.getTime() < today.getTime()) {
    return "Просрочено";
  }

  if (dueDate.getTime() === today.getTime()) {
    return "На сегодня";
  }

  return "Ближайшее";
}

export default async function DashboardPage() {
  const userId = await requireUserId();
  const monthStart = startOfMonth(new Date());
  const monthEnd = endOfMonth(new Date());

  const [carsCount, expensesCount, monthlyExpenses, upcomingReminders] = await Promise.all([
    prisma.car.count({
      where: { userId },
    }),
    prisma.expense.count({
      where: { userId },
    }),
    prisma.expense.aggregate({
      where: {
        userId,
        date: {
          gte: monthStart,
          lte: monthEnd,
        },
      },
      _sum: {
        amount: true,
      },
    }),
    getUpcomingReminders(userId, 5),
  ]);

  const activeRemindersCount = await prisma.reminder.count({
    where: {
      userId,
      isCompleted: false,
    },
  });

  const monthlyTotal = Number(monthlyExpenses._sum.amount ?? 0);

  return (
    <AppShell
      currentSection="dashboard"
      description="Главная страница собрана для демонстрации на защите: здесь видны основные показатели, быстрые переходы и ближайшие напоминания."
      eyebrow="Кабинет"
      title="Панель управления"
    >
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            Автомобили
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{carsCount}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Количество автомобилей, добавленных пользователем.
          </p>
        </article>

        <article className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            Расходы
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{expensesCount}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Общее количество записей о расходах в системе.
          </p>
        </article>

        <article className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            За текущий месяц
          </p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">
            {currencyFormatter.format(monthlyTotal)}
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Сумма расходов с начала текущего месяца.
          </p>
        </article>

        <article className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            Активные напоминания
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{activeRemindersCount}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Важные задачи, которые еще не отмечены как выполненные.
          </p>
        </article>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {quickLinks.map((item) => (
          <article
            key={item.href}
            className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]"
          >
            <h2 className="text-xl font-semibold text-slate-950">{item.title}</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
            <Link
              className={cn(buttonVariants({ className: "mt-5 rounded-2xl" }))}
              href={item.href}
            >
              Открыть раздел
            </Link>
          </article>
        ))}
      </section>

      <section className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)] md:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
              Напоминания
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Ближайшие задачи
            </h2>
            <p className="max-w-2xl text-sm leading-7 text-slate-600">
              Блок помогает быстро показать преподавателю, что приложение контролирует важные
              события по автомобилю и выводит актуальные напоминания пользователя.
            </p>
          </div>

          <Link
            className={cn(buttonVariants({ variant: "outline", className: "rounded-2xl" }))}
            href="/reminders"
          >
            Все напоминания
          </Link>
        </div>

        {upcomingReminders.length === 0 ? (
          <div className="mt-6 rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <h3 className="text-xl font-semibold text-slate-950">Активных напоминаний пока нет</h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Добавьте первое напоминание, чтобы показывать ближайшие задачи прямо на главной
              странице.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4">
            {upcomingReminders.map((reminder) => (
              <article
                key={reminder.id}
                className="rounded-[1.75rem] bg-slate-50 px-5 py-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
                        {getReminderTypeLabel(reminder.type)}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
                          getReminderBadgeClass(reminder.dueDate),
                        )}
                      >
                        {getReminderBadgeLabel(reminder.dueDate)}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold text-slate-950">{reminder.title}</h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {reminder.car.brand} {reminder.car.model} ({reminder.car.year})
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        Срок: {formatDate(reminder.dueDate)}
                      </p>
                    </div>
                  </div>

                  <Link
                    className={cn(
                      buttonVariants({
                        variant: "outline",
                        className: "rounded-2xl",
                      }),
                    )}
                    href={`/reminders/${reminder.id}/edit`}
                  >
                    Открыть
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
