import Link from "next/link";

import { ReportsCharts } from "@/components/reports/reports-charts";
import { buttonVariants } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth-helpers";
import { cn } from "@/lib/utils";
import { getReportData } from "@/server/reports/get-report-data";
import {
  reportFiltersSchema,
  type ReportPeriod,
} from "@/server/validations/report";

type ReportsPageProps = {
  searchParams: Promise<{
    period?: ReportPeriod;
    dateFrom?: string;
    dateTo?: string;
  }>;
};

const currencyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

function formatDate(date: Date) {
  return date.toLocaleDateString("ru-RU");
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const userId = await requireUserId();
  const rawSearchParams = await searchParams;
  const filters = reportFiltersSchema.parse(rawSearchParams);
  const report = await getReportData(userId, filters);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
              Отчеты
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              Статистика расходов
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-600">
              Анализируйте расходы текущего пользователя по выбранному периоду и
              просматривайте сводную статистику в удобном виде.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              className={cn(buttonVariants({ variant: "outline", className: "rounded-2xl" }))}
              href="/dashboard"
            >
              Назад в кабинет
            </Link>
          </div>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Период отчета
            </h2>
            <p className="text-sm leading-6 text-slate-600">
              Выберите готовый период или задайте произвольный диапазон дат.
            </p>
          </div>

          <form className="grid gap-4 lg:grid-cols-[220px_1fr_1fr_auto] lg:items-end" method="get">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-800" htmlFor="period">
                Период
              </label>
              <select
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                defaultValue={report.filters.period}
                id="period"
                name="period"
              >
                <option value="month">Месяц</option>
                <option value="quarter">Квартал</option>
                <option value="year">Год</option>
                <option value="custom">Произвольный диапазон</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-800" htmlFor="dateFrom">
                Дата от
              </label>
              <input
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                defaultValue={report.filters.dateFrom ?? ""}
                id="dateFrom"
                name="dateFrom"
                type="date"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-800" htmlFor="dateTo">
                Дата до
              </label>
              <input
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                defaultValue={report.filters.dateTo ?? ""}
                id="dateTo"
                name="dateTo"
                type="date"
              />
            </div>

            <button
              className={cn(buttonVariants({ className: "rounded-2xl" }))}
              type="submit"
            >
              Построить отчет
            </button>
          </form>

          <p className="mt-4 text-sm text-slate-600">
            Период: с {formatDate(report.range.start)} по {formatDate(report.range.end)}
          </p>
        </section>

        {report.hasData ? (
          <>
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
                  Общая сумма
                </p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">
                  {currencyFormatter.format(report.totalAmount)}
                </p>
              </article>

              <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
                  Количество расходов
                </p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">
                  {report.expenseCount}
                </p>
              </article>

              <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
                  Средняя стоимость эксплуатации
                </p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">
                  {currencyFormatter.format(report.averageAmount)}
                </p>
              </article>

              <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
                  Категорий расходов
                </p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">
                  {report.breakdown.length}
                </p>
              </article>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 space-y-2">
                <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                  Разбивка расходов по типам
                </h2>
                <p className="text-sm leading-6 text-slate-600">
                  Ниже показана сводка по категориям расходов за выбранный период.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {report.breakdown.map((item) => (
                  <article
                    key={item.type}
                    className="rounded-2xl bg-slate-50 px-4 py-4"
                  >
                    <p className="text-sm font-medium text-slate-500">{item.label}</p>
                    <p className="mt-2 text-xl font-semibold text-slate-950">
                      {currencyFormatter.format(item.amount)}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Количество записей: {item.count}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            <ReportsCharts breakdown={report.breakdown} monthly={report.monthly} />
          </>
        ) : (
          <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-950">
              За выбранный период данных нет
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Измените фильтр периода или добавьте расходы, чтобы увидеть статистику и графики.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
