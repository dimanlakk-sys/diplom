import Link from "next/link";
import { endOfMonth, startOfMonth } from "date-fns";

import { CarPhoto } from "@/components/cars/car-photo";
import { CarSwitcher } from "@/components/cars/car-switcher";
import { AppShell } from "@/components/layout/app-shell";
import { ReportsCharts } from "@/components/reports/reports-charts";
import { buttonVariants } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { getReportData } from "@/server/reports/get-report-data";
import { getExpenseTypeLabel } from "@/server/validations/expense";
import { getReminderTypeLabel } from "@/server/validations/reminder";

type DashboardPageProps = {
  searchParams: Promise<{
    carId?: string | string[];
  }>;
};

const currencyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

function formatDate(date: Date) {
  return date.toLocaleDateString("ru-RU");
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const userId = await requireUserId();
  const rawSearchParams = await searchParams;
  const requestedCarId = Array.isArray(rawSearchParams.carId)
    ? rawSearchParams.carId[0]
    : rawSearchParams.carId;
  const monthStart = startOfMonth(new Date());
  const monthEnd = endOfMonth(new Date());

  const cars = await prisma.car.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { brand: "asc" }, { model: "asc" }],
  });

  if (cars.length === 0) {
    return (
      <AppShell
        currentSection="dashboard"
        description="Добавьте первый автомобиль, чтобы дашборд начал показывать расходы, напоминания и аналитику по конкретной машине."
        eyebrow="Дашборд"
        title="Центр управления автомобилем"
      >
        <section className="surface-card border-dashed p-12 text-center">
          <h2 className="text-3xl font-semibold text-slate-950">Пока не добавлен ни один автомобиль</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            После создания карточки автомобиля дашборд станет персональной панелью управления
            машиной: здесь появятся расходы, ближайшие напоминания, аналитика и быстрые действия.
          </p>
          <Link
            className={cn(buttonVariants({ className: "mt-6 rounded-2xl" }))}
            href="/cars"
          >
            Добавить автомобиль
          </Link>
        </section>
      </AppShell>
    );
  }

  const activeCar = cars.find((car) => car.id === requestedCarId) ?? cars[0];

  const [monthlyExpenseAggregate, totalExpenseCount, activeReminderCount, latestExpenses, upcomingReminders, report] =
    await Promise.all([
      prisma.expense.aggregate({
        where: {
          userId,
          carId: activeCar.id,
          date: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
        _sum: {
          amount: true,
        },
      }),
      prisma.expense.count({
        where: {
          userId,
          carId: activeCar.id,
        },
      }),
      prisma.reminder.count({
        where: {
          userId,
          carId: activeCar.id,
          isCompleted: false,
        },
      }),
      prisma.expense.findMany({
        where: {
          userId,
          carId: activeCar.id,
        },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        take: 5,
      }),
      prisma.reminder.findMany({
        where: {
          userId,
          carId: activeCar.id,
          isCompleted: false,
        },
        orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
        take: 5,
      }),
      getReportData(userId, { period: "year" }, { carId: activeCar.id }),
    ]);

  const monthlyExpenseTotal = Number(monthlyExpenseAggregate._sum.amount ?? 0);

  return (
    <AppShell
      actions={<CarSwitcher activeCarId={activeCar.id} cars={cars} />}
      currentSection="dashboard"
      description="Главная панель теперь сфокусирована на выбранном автомобиле: карточка машины, расходы, напоминания и аналитика собраны в одном месте."
      eyebrow="Дашборд"
      title="Центр управления автомобилем"
    >
      <section className="surface-card overflow-hidden">
        <div className="grid gap-0 xl:grid-cols-[380px_minmax(0,1fr)]">
          <CarPhoto
            className="min-h-[300px] rounded-none"
            photoUrl={activeCar.photoUrl}
            title={`${activeCar.brand} ${activeCar.model}`}
          />

          <div className="space-y-6 p-6 md:p-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
                    Активный автомобиль
                  </span>
                  {activeCar.plateNumber ? (
                    <span className="rounded-full bg-[#24334d] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white">
                      {activeCar.plateNumber}
                    </span>
                  ) : null}
                </div>

                <div>
                  <h2 className="text-4xl font-semibold tracking-tight text-slate-950">
                    {activeCar.brand} {activeCar.model}
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    Год выпуска: {activeCar.year}
                    {activeCar.vin ? ` • VIN: ${activeCar.vin}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  className={cn(buttonVariants({ className: "rounded-2xl" }))}
                  href={`/cars/${activeCar.id}`}
                >
                  Открыть профиль
                </Link>
                <Link
                  className={cn(
                    buttonVariants({ variant: "outline", className: "rounded-2xl" }),
                  )}
                  href={`/cars/${activeCar.id}#expenses-form`}
                >
                  Добавить расход
                </Link>
                <Link
                  className={cn(
                    buttonVariants({ variant: "secondary", className: "rounded-2xl" }),
                  )}
                  href={`/cars/${activeCar.id}#reminders-form`}
                >
                  Создать напоминание
                </Link>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <article className="surface-soft px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  За текущий месяц
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">
                  {currencyFormatter.format(monthlyExpenseTotal)}
                </p>
              </article>
              <article className="surface-soft px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Всего расходов
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{totalExpenseCount}</p>
              </article>
              <article className="surface-soft px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Активные напоминания
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{activeReminderCount}</p>
              </article>
              <article className="surface-soft px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Категорий расходов
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{report.breakdown.length}</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="surface-card p-6">
          <div className="mb-5 space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
              Быстрые действия
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Работа с выбранной машиной
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                href: `/cars/${activeCar.id}#expenses-form`,
                title: "Добавить расход",
                description: "Создать новую запись именно для этой машины.",
              },
              {
                href: `/cars/${activeCar.id}#reminders-form`,
                title: "Создать напоминание",
                description: "Запланировать обслуживание, страховку или налог.",
              },
              {
                href: `/cars/${activeCar.id}#reports`,
                title: "Открыть отчет",
                description: "Посмотреть аналитику и графики по машине.",
              },
              {
                href: `/cars/${activeCar.id}/edit`,
                title: "Обновить профиль",
                description: "Изменить фото, номер, VIN и данные карточки.",
              },
            ].map((item) => (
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

        <div className="surface-card p-6">
          <div className="mb-5 space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
              Ближайшие задачи
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Напоминания по активной машине
            </h2>
          </div>

          {upcomingReminders.length === 0 ? (
            <div className="surface-soft p-8 text-center text-sm leading-7 text-slate-600">
              Для выбранного автомобиля пока нет активных напоминаний.
            </div>
          ) : (
            <div className="grid gap-3">
              {upcomingReminders.map((reminder) => (
                <article key={reminder.id} className="surface-soft px-4 py-4">
                  <p className="text-sm font-semibold text-slate-950">{reminder.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{getReminderTypeLabel(reminder.type)}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-500">
                    {formatDate(reminder.dueDate)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <ReportsCharts breakdown={report.breakdown} monthly={report.monthly} />

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="surface-card p-6">
          <div className="mb-5 space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
              Последние расходы
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Недавние записи по машине
            </h2>
          </div>

          {latestExpenses.length === 0 ? (
            <div className="surface-soft p-8 text-center text-sm leading-7 text-slate-600">
              Для этой машины пока не добавлено ни одного расхода.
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
              Переключение между машинами
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Парк пользователя
            </h2>
          </div>

          <div className="grid gap-3">
            {cars.map((car) => (
              <Link
                key={car.id}
                className={cn(
                  "rounded-[20px] border px-4 py-4 transition",
                  car.id === activeCar.id
                    ? "border-[#24334d] bg-slate-50"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                )}
                href={`/dashboard?carId=${car.id}`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-base font-semibold text-slate-950">
                      {car.brand} {car.model}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {car.year}
                      {car.plateNumber ? ` • ${car.plateNumber}` : ""}
                    </p>
                  </div>
                  {car.id === activeCar.id ? (
                    <span className="rounded-full bg-[#24334d] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white">
                      Активный
                    </span>
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
