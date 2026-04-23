import Link from "next/link";
import { endOfMonth, startOfMonth } from "date-fns";

import { AppShell } from "@/components/layout/app-shell";
import { ReportsCharts } from "@/components/reports/reports-charts";
import { buttonVariants } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { getReportData } from "@/server/reports/get-report-data";
import { getUpcomingReminders } from "@/server/reminders/get-upcoming-reminders";
import { getExpenseTypeLabel } from "@/server/validations/expense";
import { getReminderTypeLabel } from "@/server/validations/reminder";

const currencyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

const quickActions = [
  {
    href: "/expenses",
    title: "Добавить расход",
    description: "Перейти к учету расходов",
  },
  {
    href: "/cars",
    title: "Добавить автомобиль",
    description: "Создать новую карточку автомобиля",
  },
  {
    href: "/reminders",
    title: "Создать напоминание",
    description: "Запланировать важное событие",
  },
  {
    href: "/reports",
    title: "Открыть отчет",
    description: "Посмотреть аналитику и графики",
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

  const [
    carsCount,
    expensesCount,
    monthlyExpenses,
    activeRemindersCount,
    upcomingReminders,
    latestExpenses,
    dashboardReport,
  ] = await Promise.all([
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
    prisma.reminder.count({
      where: {
        userId,
        isCompleted: false,
      },
    }),
    getUpcomingReminders(userId, 5),
    prisma.expense.findMany({
      where: { userId },
      include: {
        car: true,
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: 5,
    }),
    getReportData(userId, { period: "year" }),
  ]);

  const monthlyTotal = Number(monthlyExpenses._sum.amount ?? 0);

  return (
    <AppShell
      currentSection="dashboard"
      description="Сводная панель для демонстрации ключевых показателей, аналитики, последних расходов и ближайших напоминаний."
      eyebrow="Кабинет"
      title="Дашборд"
    >
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="surface-card p-6">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            Автомобили
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{carsCount}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Количество автомобилей, добавленных пользователем.
          </p>
        </article>

        <article className="surface-card p-6">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            Расходы
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{expensesCount}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Общее количество записей о расходах.
          </p>
        </article>

        <article className="surface-card p-6">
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

        <article className="surface-card p-6">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            Активные напоминания
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{activeRemindersCount}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Важные задачи, которые еще не выполнены.
          </p>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="surface-card p-6 md:p-7">
          <div className="mb-5 space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
              Быстрые действия
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Полезные сценарии
            </h2>
            <p className="text-sm leading-7 text-slate-600">
              Короткие переходы для основных действий в приложении.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {quickActions.map((item) => (
              <Link
                key={item.href}
                className="surface-soft block px-5 py-4 transition hover:border-slate-300 hover:bg-white"
                href={item.href}
              >
                <p className="text-base font-semibold text-slate-950">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="surface-card p-6 md:p-7">
          <div className="mb-5 space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
              Последние расходы
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Недавние записи
            </h2>
          </div>

          {latestExpenses.length === 0 ? (
            <div className="surface-soft p-8 text-center">
              <p className="text-sm leading-7 text-slate-600">
                Расходов пока нет. Добавьте первую запись, чтобы она появилась здесь.
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {latestExpenses.map((expense) => (
                <article key={expense.id} className="surface-soft px-4 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-950">
                        {getExpenseTypeLabel(expense.type)}
                      </p>
                      <p className="text-sm text-slate-600">
                        {expense.car.brand} {expense.car.model} ({expense.car.year})
                      </p>
                      <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                        {formatDate(expense.date)}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-slate-950">
                      {currencyFormatter.format(Number(expense.amount))}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <ReportsCharts breakdown={dashboardReport.breakdown} monthly={dashboardReport.monthly} />

      <section className="surface-card p-6 md:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
              Напоминания
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Ближайшие задачи
            </h2>
            <p className="max-w-2xl text-sm leading-7 text-slate-600">
              Здесь отображаются активные напоминания пользователя, которые важно показать на защите.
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
          <div className="surface-soft mt-6 p-10 text-center">
            <h3 className="text-xl font-semibold text-slate-950">Активных напоминаний пока нет</h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Добавьте первое напоминание, чтобы видеть ближайшие задачи прямо на дашборде.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4">
            {upcomingReminders.map((reminder) => (
              <article key={reminder.id} className="surface-soft px-5 py-5">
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
