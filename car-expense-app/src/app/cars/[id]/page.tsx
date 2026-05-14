import Link from "next/link";
import { notFound } from "next/navigation";
import { endOfMonth, startOfMonth } from "date-fns";
import { Funnel, Plus } from "lucide-react";

import { CarPhoto } from "@/components/cars/car-photo";
import { DeleteExpenseButton } from "@/components/expenses/delete-expense-button";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { AppShell } from "@/components/layout/app-shell";
import { DeleteReminderButton } from "@/components/reminders/delete-reminder-button";
import { ReminderForm } from "@/components/reminders/reminder-form";
import { ToggleReminderStatusButton } from "@/components/reminders/toggle-reminder-status-button";
import { ReportsCharts } from "@/components/reports/reports-charts";
import { Button, buttonVariants } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { createExpense, deleteExpense } from "@/server/actions/expenses";
import {
  createReminder,
  deleteReminder,
  toggleReminderCompletion,
} from "@/server/actions/reminders";
import { getReportData } from "@/server/reports/get-report-data";
import {
  expenseTypeOptions,
  getExpenseTypeLabel,
  parseExpenseFilters,
} from "@/server/validations/expense";
import { getReminderTypeLabel } from "@/server/validations/reminder";
import { reportFiltersSchema, type ReportPeriod } from "@/server/validations/report";

type CarProfilePageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    expenseType?: string | string[];
    expenseDateFrom?: string | string[];
    expenseDateTo?: string | string[];
    reportPeriod?: ReportPeriod | string | string[];
    reportDateFrom?: string | string[];
    reportDateTo?: string | string[];
    reminderView?: string | string[];
  }>;
};

const currencyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

const reminderViewOptions = [
  { value: "active", label: "Активные" },
  { value: "completed", label: "Выполненные" },
  { value: "all", label: "Все" },
] as const;

type ReminderView = (typeof reminderViewOptions)[number]["value"];

function formatDate(date: Date) {
  return date.toLocaleDateString("ru-RU");
}

function getSingleQueryValue(value: unknown) {
  const normalizedValue = Array.isArray(value) ? value[0] : value;
  return typeof normalizedValue === "string" ? normalizedValue : undefined;
}

function parseCarReportFilters(input: Record<string, unknown>) {
  const parsed = reportFiltersSchema.safeParse({
    period: getSingleQueryValue(input.reportPeriod),
    dateFrom: getSingleQueryValue(input.reportDateFrom),
    dateTo: getSingleQueryValue(input.reportDateTo),
  });

  return parsed.success ? parsed.data : { period: "month" as const };
}

function parseReminderView(value: unknown): ReminderView {
  const normalized = getSingleQueryValue(value);
  return normalized === "completed" || normalized === "all" ? normalized : "active";
}

function getReminderBadgeClass(date: Date, isCompleted: boolean) {
  if (isCompleted) {
    return "bg-emerald-100 text-emerald-700";
  }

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

function getReminderBadgeLabel(date: Date, isCompleted: boolean) {
  if (isCompleted) {
    return "Выполнено";
  }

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

  return "Запланировано";
}

export default async function CarProfilePage({
  params,
  searchParams,
}: CarProfilePageProps) {
  const userId = await requireUserId();
  const { id } = await params;
  const rawSearchParams = await searchParams;
  const expenseFilters = parseExpenseFilters({
    type: rawSearchParams.expenseType,
    dateFrom: rawSearchParams.expenseDateFrom,
    dateTo: rawSearchParams.expenseDateTo,
  });
  const reportFilters = parseCarReportFilters(rawSearchParams);
  const reminderView = parseReminderView(rawSearchParams.reminderView);
  const monthStart = startOfMonth(new Date());
  const monthEnd = endOfMonth(new Date());

  const car = await prisma.car.findFirst({
    where: {
      id,
      userId,
    },
    include: {
      expenses: {
        where: {
          ...(expenseFilters.type ? { type: expenseFilters.type } : {}),
          ...((expenseFilters.dateFrom || expenseFilters.dateTo) && {
            date: {
              ...(expenseFilters.dateFrom ? { gte: new Date(expenseFilters.dateFrom) } : {}),
              ...(expenseFilters.dateTo
                ? { lte: new Date(`${expenseFilters.dateTo}T23:59:59.999Z`) }
                : {}),
            },
          }),
        },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      },
      reminders: {
        orderBy: [{ isCompleted: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
      },
    },
  });

  if (!car) {
    notFound();
  }

  const [monthlyExpenseAggregate, totalExpenseAggregate, activeReminderCount, report] =
    await Promise.all([
      prisma.expense.aggregate({
        where: {
          userId,
          carId: car.id,
          date: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
        _sum: {
          amount: true,
        },
      }),
      prisma.expense.aggregate({
        where: {
          userId,
          carId: car.id,
        },
        _sum: {
          amount: true,
        },
        _count: {
          _all: true,
        },
      }),
      prisma.reminder.count({
        where: {
          userId,
          carId: car.id,
          isCompleted: false,
        },
      }),
      getReportData(userId, reportFilters, { carId: car.id }),
    ]);

  const monthlyExpenseTotal = Number(monthlyExpenseAggregate._sum.amount ?? 0);
  const totalExpenseAmount = Number(totalExpenseAggregate._sum.amount ?? 0);
  const totalExpenseCount = totalExpenseAggregate._count._all;
  const latestExpenses = car.expenses.slice(0, 5);
  const upcomingReminders = car.reminders.filter((reminder) => !reminder.isCompleted).slice(0, 5);
  const filteredReminders = car.reminders.filter((reminder) => {
    if (reminderView === "completed") {
      return reminder.isCompleted;
    }

    if (reminderView === "all") {
      return true;
    }

    return !reminder.isCompleted;
  });

  const historyItems = [
    {
      id: `car-${car.id}`,
      date: car.createdAt,
      title: "Создан профиль автомобиля",
      description: `${car.brand} ${car.model} добавлен в систему.`,
    },
    ...car.expenses.slice(0, 6).map((expense) => ({
      id: `expense-${expense.id}`,
      date: expense.updatedAt,
      title:
        expense.createdAt.getTime() === expense.updatedAt.getTime()
          ? "Добавлен расход"
          : "Обновлен расход",
      description: `${getExpenseTypeLabel(expense.type)} на сумму ${currencyFormatter.format(Number(expense.amount))}.`,
    })),
    ...car.reminders.slice(0, 6).map((reminder) => ({
      id: `reminder-${reminder.id}`,
      date: reminder.updatedAt,
      title:
        reminder.createdAt.getTime() === reminder.updatedAt.getTime()
          ? "Создано напоминание"
          : "Обновлено напоминание",
      description: `${reminder.title} — ${getReminderTypeLabel(reminder.type)}.`,
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 8);

  const exportParams = new URLSearchParams();
  exportParams.set("carId", car.id);
  if (expenseFilters.type) exportParams.set("type", expenseFilters.type);
  if (expenseFilters.dateFrom) exportParams.set("dateFrom", expenseFilters.dateFrom);
  if (expenseFilters.dateTo) exportParams.set("dateTo", expenseFilters.dateTo);

  const preservedBaseParams = new URLSearchParams();
  preservedBaseParams.set("reportPeriod", report.filters.period);
  if (report.filters.dateFrom) preservedBaseParams.set("reportDateFrom", report.filters.dateFrom);
  if (report.filters.dateTo) preservedBaseParams.set("reportDateTo", report.filters.dateTo);
  if (expenseFilters.type) preservedBaseParams.set("expenseType", expenseFilters.type);
  if (expenseFilters.dateFrom) preservedBaseParams.set("expenseDateFrom", expenseFilters.dateFrom);
  if (expenseFilters.dateTo) preservedBaseParams.set("expenseDateTo", expenseFilters.dateTo);
  preservedBaseParams.set("reminderView", reminderView);

  return (
    <AppShell
      currentSection="cars"
      description="Единый профиль автомобиля: фото, карточка машины, расходы, напоминания, аналитика и последние действия по выбранному автомобилю."
      eyebrow="Профиль автомобиля"
      title={`${car.brand} ${car.model}`}
    >
      <section className="surface-card overflow-hidden">
        <div className="grid gap-0 xl:grid-cols-[440px_minmax(0,1fr)]">
          <CarPhoto
            className="h-full min-h-[320px] rounded-none xl:rounded-none"
            photoUrl={car.photoUrl}
            title={`${car.brand} ${car.model}`}
          />

          <div className="space-y-8 p-6 md:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
                      Профиль автомобиля
                    </span>
                    {car.plateNumber ? (
                      <span className="rounded-full bg-[#24334d] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white">
                        {car.plateNumber}
                      </span>
                    ) : null}
                  </div>
                  <h2 className="text-4xl font-semibold tracking-tight text-slate-950">
                    {car.brand} {car.model}
                  </h2>
                  <p className="max-w-2xl text-sm leading-7 text-slate-600">
                    {car.photoUrl
                      ? "Карточка машины с фото и всей связанной аналитикой."
                      : "Профиль автомобиля без фото. При желании его можно добавить через редактирование карточки."}
                  </p>
                </div>

                <dl className="grid gap-3 sm:grid-cols-3">
                  <div className="surface-soft px-4 py-4">
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                      Год выпуска
                    </dt>
                    <dd className="mt-2 text-lg font-semibold text-slate-950">{car.year}</dd>
                  </div>
                  <div className="surface-soft px-4 py-4">
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                      VIN
                    </dt>
                    <dd className="mt-2 text-sm font-medium text-slate-900">
                      {car.vin ?? "Не указан"}
                    </dd>
                  </div>
                  <div className="surface-soft px-4 py-4">
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                      Номер
                    </dt>
                    <dd className="mt-2 text-sm font-medium text-slate-900">
                      {car.plateNumber ?? "Не указан"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  className={cn(buttonVariants({ variant: "outline", className: "rounded-2xl" }))}
                  href={`/cars/${car.id}/edit`}
                >
                  Редактировать автомобиль
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                ["overview", "Обзор"],
                ["expenses", "Расходы"],
                ["reminders", "Напоминания"],
                ["reports", "Отчеты"],
                ["history", "История"],
              ].map(([anchor, label]) => (
                <a
                  key={anchor}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
                  href={`#${anchor}`}
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="overview" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="surface-card p-6">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            За текущий месяц
          </p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">
            {currencyFormatter.format(monthlyExpenseTotal)}
          </p>
        </article>
        <article className="surface-card p-6">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            Общая сумма расходов
          </p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">
            {currencyFormatter.format(totalExpenseAmount)}
          </p>
        </article>
        <article className="surface-card p-6">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            Записей о расходах
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{totalExpenseCount}</p>
        </article>
        <article className="surface-card p-6">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            Активные напоминания
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{activeReminderCount}</p>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="surface-card p-6">
          <div className="mb-5 space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
              Последние расходы
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Что происходило по машине недавно
            </h2>
          </div>

          {latestExpenses.length === 0 ? (
            <div className="surface-soft p-8 text-center text-sm leading-7 text-slate-600">
              Для этого автомобиля пока нет расходов.
            </div>
          ) : (
            <div className="grid gap-3">
              {latestExpenses.map((expense) => (
                <article key={expense.id} className="surface-soft px-4 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">
                        {getExpenseTypeLabel(expense.type)}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">{formatDate(expense.date)}</p>
                    </div>
                    <p className="text-sm font-semibold text-slate-950">
                      {currencyFormatter.format(Number(expense.amount))}
                    </p>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {expense.description ?? "Описание не указано."}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card p-6">
          <div className="mb-5 space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
              Ближайшие задачи
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Напоминания по выбранной машине
            </h2>
          </div>

          {upcomingReminders.length === 0 ? (
            <div className="surface-soft p-8 text-center text-sm leading-7 text-slate-600">
              Для этого автомобиля пока нет активных напоминаний.
            </div>
          ) : (
            <div className="grid gap-3">
              {upcomingReminders.map((reminder) => (
                <article key={reminder.id} className="surface-soft px-4 py-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
                      {getReminderTypeLabel(reminder.type)}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
                        getReminderBadgeClass(reminder.dueDate, reminder.isCompleted),
                      )}
                    >
                      {getReminderBadgeLabel(reminder.dueDate, reminder.isCompleted)}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-slate-950">{reminder.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">Срок: {formatDate(reminder.dueDate)}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="expenses" className="space-y-4">
        <div className="surface-card p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                Расходы автомобиля
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                Здесь показываются только расходы выбранной машины. Фильтры открываются по кнопке и
                не перегружают секцию постоянно.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Modal
                description="Новый расход автоматически привяжется к текущему автомобилю."
                title="Добавить расход"
                trigger={
                  <Button className="rounded-2xl" size="sm">
                    <Plus className="size-4" />
                    Добавить расход
                  </Button>
                }
                triggerClassName="inline-flex"
              >
                <ExpenseForm
                  action={createExpense}
                  cars={[{ id: car.id, brand: car.brand, model: car.model, year: car.year }]}
                  description="Новая запись автоматически привяжется к этому автомобилю."
                  initialValues={{
                    carId: car.id,
                  }}
                  lockCarSelection
                  redirectTo={`/cars/${car.id}`}
                  submitLabel="Добавить расход"
                  title="Новый расход"
                />
              </Modal>

              <details className="group">
                <summary
                  className={cn(
                    buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className: "cursor-pointer rounded-2xl list-none [&::-webkit-details-marker]:hidden",
                    }),
                  )}
                >
                  <Funnel className="size-4" />
                  Фильтры
                </summary>

                <div className="mt-4 w-full rounded-[20px] border border-slate-200 bg-slate-50 p-4 md:min-w-[540px]">
                  <form className="space-y-4" method="get">
                    <input name="reportPeriod" type="hidden" value={report.filters.period} />
                    <input
                      name="reportDateFrom"
                      type="hidden"
                      value={report.filters.dateFrom ?? ""}
                    />
                    <input
                      name="reportDateTo"
                      type="hidden"
                      value={report.filters.dateTo ?? ""}
                    />
                    <input name="reminderView" type="hidden" value={reminderView} />

                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-800" htmlFor="expenseType">
                          Тип расхода
                        </label>
                        <select
                          className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
                          defaultValue={expenseFilters.type ?? ""}
                          id="expenseType"
                          name="expenseType"
                        >
                          <option value="">Все типы</option>
                          {expenseTypeOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label
                          className="text-sm font-medium text-slate-800"
                          htmlFor="expenseDateFrom"
                        >
                          Дата от
                        </label>
                        <input
                          className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
                          defaultValue={expenseFilters.dateFrom ?? ""}
                          id="expenseDateFrom"
                          name="expenseDateFrom"
                          type="date"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-800" htmlFor="expenseDateTo">
                          Дата до
                        </label>
                        <input
                          className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
                          defaultValue={expenseFilters.dateTo ?? ""}
                          id="expenseDateTo"
                          name="expenseDateTo"
                          type="date"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        className={cn(buttonVariants({ className: "rounded-2xl" }))}
                        type="submit"
                      >
                        Применить
                      </button>
                      <Link
                        className={cn(
                          buttonVariants({
                            variant: "outline",
                            className: "rounded-2xl",
                          }),
                        )}
                        href={`/cars/${car.id}?${new URLSearchParams({
                          reportPeriod: report.filters.period,
                          reportDateFrom: report.filters.dateFrom ?? "",
                          reportDateTo: report.filters.dateTo ?? "",
                          reminderView,
                        }).toString()}`}
                      >
                        Сбросить
                      </Link>
                    </div>
                  </form>
                </div>
              </details>

              <Link
                className={cn(buttonVariants({ variant: "outline", size: "sm", className: "rounded-2xl" }))}
                href={`/api/expenses/export?${exportParams.toString()}`}
              >
                Экспорт CSV
              </Link>
            </div>
          </div>
        </div>

        {car.expenses.length === 0 ? (
          <div className="surface-card border-dashed p-10 text-center">
            <h3 className="text-xl font-semibold text-slate-950">Расходов пока нет</h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Добавьте первый расход кнопкой в заголовке секции или измените фильтры, чтобы увидеть
              историю этой машины.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {car.expenses.map((expense) => (
              <article key={expense.id} className="surface-card p-6">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
                        {getExpenseTypeLabel(expense.type)}
                      </span>
                      <p className="text-sm text-slate-500">{formatDate(expense.date)}</p>
                    </div>
                    <h3 className="text-2xl font-semibold text-slate-950">
                      {currencyFormatter.format(Number(expense.amount))}
                    </h3>
                    <p className="max-w-2xl text-sm leading-7 text-slate-600">
                      {expense.description ?? "Описание не указано."}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Link
                      className={cn(
                        buttonVariants({
                          variant: "outline",
                          className: "rounded-2xl",
                        }),
                      )}
                      href={`/expenses/${expense.id}/edit`}
                    >
                      Редактировать
                    </Link>
                    <DeleteExpenseButton action={deleteExpense.bind(null, expense.id)} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="reminders" className="space-y-4">
        <div className="surface-card p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                Напоминания автомобиля
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                Список напоминаний стал главным контентом секции, а создание новой записи вынесено
                в компактное действие справа.
              </p>
            </div>

            <Modal
              description="Новое напоминание автоматически привяжется к текущему автомобилю."
              title="Добавить напоминание"
              trigger={
                <Button className="rounded-2xl" size="sm">
                  <Plus className="size-4" />
                  Добавить напоминание
                </Button>
              }
              triggerClassName="inline-flex"
            >
              <ReminderForm
                action={createReminder}
                cars={[{ id: car.id, brand: car.brand, model: car.model, year: car.year }]}
                description="Напоминание будет привязано к этому автомобилю автоматически."
                initialValues={{
                  carId: car.id,
                }}
                lockCarSelection
                redirectTo={`/cars/${car.id}`}
                submitLabel="Добавить напоминание"
                title="Новое напоминание"
              />
            </Modal>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {reminderViewOptions.map((option) => {
            const params = new URLSearchParams();
            params.set("reportPeriod", report.filters.period);
            if (report.filters.dateFrom) params.set("reportDateFrom", report.filters.dateFrom);
            if (report.filters.dateTo) params.set("reportDateTo", report.filters.dateTo);
            if (expenseFilters.type) params.set("expenseType", expenseFilters.type);
            if (expenseFilters.dateFrom) params.set("expenseDateFrom", expenseFilters.dateFrom);
            if (expenseFilters.dateTo) params.set("expenseDateTo", expenseFilters.dateTo);
            params.set("reminderView", option.value);

            const isActive = reminderView === option.value;

            return (
              <Link
                key={option.value}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition",
                  isActive
                    ? "border-[#24334d] bg-[#24334d] text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950",
                )}
                href={`/cars/${car.id}?${params.toString()}#reminders`}
              >
                {option.label}
              </Link>
            );
          })}
        </div>

        {filteredReminders.length === 0 ? (
          <div className="surface-card border-dashed p-10 text-center">
            <h3 className="text-xl font-semibold text-slate-950">Подходящих напоминаний нет</h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Переключите режим просмотра или создайте новое напоминание кнопкой в заголовке секции.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredReminders.map((reminder) => (
              <article key={reminder.id} className="surface-card p-6">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
                        {getReminderTypeLabel(reminder.type)}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
                          getReminderBadgeClass(reminder.dueDate, reminder.isCompleted),
                        )}
                      >
                        {getReminderBadgeLabel(reminder.dueDate, reminder.isCompleted)}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-2xl font-semibold text-slate-950">{reminder.title}</h3>
                      <p className="mt-1 text-sm text-slate-600">Дата: {formatDate(reminder.dueDate)}</p>
                      <p className="mt-1 text-sm text-slate-600">
                        Email-уведомление: {reminder.notifyByEmail ? "включено" : "выключено"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Link
                      className={cn(
                        buttonVariants({
                          variant: "outline",
                          className: "rounded-2xl",
                        }),
                      )}
                      href={`/reminders/${reminder.id}/edit`}
                    >
                      Редактировать
                    </Link>
                    <ToggleReminderStatusButton
                      action={toggleReminderCompletion.bind(null, reminder.id)}
                      isCompleted={reminder.isCompleted}
                    />
                    <DeleteReminderButton action={deleteReminder.bind(null, reminder.id)} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="reports" className="space-y-6">
        <div className="surface-card p-6">
          <div className="mb-4 space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Отчеты по автомобилю
            </h2>
            <p className="text-sm leading-7 text-slate-600">
              Аналитика строится только по расходам выбранной машины.
            </p>
          </div>

          <form className="grid gap-4 lg:grid-cols-[220px_1fr_1fr_auto] lg:items-end" method="get">
            <input name="expenseType" type="hidden" value={expenseFilters.type ?? ""} />
            <input name="expenseDateFrom" type="hidden" value={expenseFilters.dateFrom ?? ""} />
            <input name="expenseDateTo" type="hidden" value={expenseFilters.dateTo ?? ""} />
            <input name="reminderView" type="hidden" value={reminderView} />

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-800" htmlFor="reportPeriod">
                Период
              </label>
              <select
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
                defaultValue={report.filters.period}
                id="reportPeriod"
                name="reportPeriod"
              >
                <option value="month">Месяц</option>
                <option value="quarter">Квартал</option>
                <option value="year">Год</option>
                <option value="custom">Произвольный диапазон</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-800" htmlFor="reportDateFrom">
                Дата от
              </label>
              <input
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
                defaultValue={report.filters.dateFrom ?? ""}
                id="reportDateFrom"
                name="reportDateFrom"
                type="date"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-800" htmlFor="reportDateTo">
                Дата до
              </label>
              <input
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
                defaultValue={report.filters.dateTo ?? ""}
                id="reportDateTo"
                name="reportDateTo"
                type="date"
              />
            </div>

            <button className={cn(buttonVariants({ className: "rounded-2xl" }))} type="submit">
              Обновить отчет
            </button>
          </form>

          <p className="mt-4 text-sm text-slate-600">
            Период анализа: с {formatDate(report.range.start)} по {formatDate(report.range.end)}
          </p>
        </div>

        {report.hasData ? (
          <>
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <article className="surface-card p-6">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
                  Общая сумма
                </p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">
                  {currencyFormatter.format(report.totalAmount)}
                </p>
              </article>
              <article className="surface-card p-6">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
                  Количество расходов
                </p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">{report.expenseCount}</p>
              </article>
              <article className="surface-card p-6">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
                  Средняя стоимость
                </p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">
                  {currencyFormatter.format(report.averageAmount)}
                </p>
              </article>
              <article className="surface-card p-6">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
                  Категорий расходов
                </p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">
                  {report.breakdown.length}
                </p>
              </article>
            </section>

            <ReportsCharts breakdown={report.breakdown} monthly={report.monthly} />
          </>
        ) : (
          <section className="surface-card border-dashed p-12 text-center">
            <h3 className="text-2xl font-semibold text-slate-950">
              За выбранный период нет данных
            </h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Измените период или добавьте расходы по этому автомобилю, чтобы увидеть аналитику.
            </p>
          </section>
        )}
      </section>

      <section id="history" className="surface-card p-6 md:p-8">
        <div className="mb-5 space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">История</p>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
            Последние действия по автомобилю
          </h2>
        </div>

        <div className="grid gap-3">
          {historyItems.map((item) => (
            <article key={item.id} className="surface-soft px-4 py-4">
              <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-base font-semibold text-slate-950">{item.title}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{item.description}</p>
                </div>
                <p className="text-sm text-slate-500">{formatDate(item.date)}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
