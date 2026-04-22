import Link from "next/link";
import { ExpenseType } from "@prisma/client";

import { ExpenseForm } from "@/components/expenses/expense-form";
import { DeleteExpenseButton } from "@/components/expenses/delete-expense-button";
import { buttonVariants } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { createExpense, deleteExpense } from "@/server/actions/expenses";
import {
  expenseFilterSchema,
  expenseTypeOptions,
} from "@/server/validations/expense";
import { cn } from "@/lib/utils";

type ExpensesPageProps = {
  searchParams: Promise<{
    carId?: string;
    type?: ExpenseType;
    dateFrom?: string;
    dateTo?: string;
  }>;
};

const currencyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

export default async function ExpensesPage({ searchParams }: ExpensesPageProps) {
  const userId = await requireUserId();
  const rawSearchParams = await searchParams;
  const filters = expenseFilterSchema.parse(rawSearchParams);

  const cars = await prisma.car.findMany({
    where: {
      userId,
    },
    orderBy: [{ brand: "asc" }, { model: "asc" }, { year: "desc" }],
  });

  const carIds = new Set(cars.map((car) => car.id));

  const expenses = await prisma.expense.findMany({
    where: {
      userId,
      ...(filters.carId && carIds.has(filters.carId) ? { carId: filters.carId } : {}),
      ...(filters.type ? { type: filters.type } : {}),
      ...((filters.dateFrom || filters.dateTo) && {
        date: {
          ...(filters.dateFrom ? { gte: new Date(filters.dateFrom) } : {}),
          ...(filters.dateTo ? { lte: new Date(`${filters.dateTo}T23:59:59.999Z`) } : {}),
        },
      }),
    },
    include: {
      car: true,
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  const totalAmount = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0,
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
              Расходы
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              Учет расходов
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-600">
              Учитывайте эксплуатационные расходы, привязывайте каждую запись к
              автомобилю и фильтруйте данные по машине, типу и периоду.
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

        {cars.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-950">Сначала добавьте автомобиль</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Расходы привязываются к автомобилям, поэтому сначала создайте хотя бы
              один автомобиль.
            </p>
            <Link
              className={cn(buttonVariants({ className: "mt-5 rounded-2xl" }))}
              href="/cars"
            >
              Перейти к автомобилям
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
            <div className="space-y-8">
              <ExpenseForm
                action={createExpense}
                cars={cars}
                description="Создайте новую запись о расходе и привяжите ее к одному из своих автомобилей."
                submitLabel="Добавить расход"
                title="Новый расход"
              />

              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 space-y-2">
                  <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                    Фильтры
                  </h2>
                  <p className="text-sm leading-6 text-slate-600">
                    Отфильтруйте расходы текущего пользователя.
                  </p>
                </div>

                <form className="space-y-4" method="get">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-800" htmlFor="carId">
                      Автомобиль
                    </label>
                    <select
                      className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                      defaultValue={filters.carId ?? ""}
                      id="carId"
                      name="carId"
                    >
                      <option value="">Все автомобили</option>
                      {cars.map((car) => (
                        <option key={car.id} value={car.id}>
                          {car.brand} {car.model} ({car.year})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-800" htmlFor="type">
                      Тип
                    </label>
                    <select
                      className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                      defaultValue={filters.type ?? ""}
                      id="type"
                      name="type"
                    >
                      <option value="">Все типы</option>
                      {expenseTypeOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-800" htmlFor="dateFrom">
                        Дата от
                      </label>
                      <input
                        className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                        defaultValue={filters.dateFrom ?? ""}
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
                        defaultValue={filters.dateTo ?? ""}
                        id="dateTo"
                        name="dateTo"
                        type="date"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      className={cn(buttonVariants({ className: "rounded-2xl" }))}
                      type="submit"
                    >
                      Применить фильтры
                    </button>
                    <Link
                      className={cn(
                        buttonVariants({
                          variant: "outline",
                          className: "rounded-2xl",
                        }),
                      )}
                      href="/expenses"
                    >
                      Сбросить
                    </Link>
                  </div>
                </form>
              </section>
            </div>

            <section className="space-y-4">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                      Список расходов
                    </h2>
                    <p className="text-sm leading-6 text-slate-600">
                      {expenses.length === 0
                        ? "По выбранным фильтрам расходы не найдены."
                        : `Найдено ${expenses.length} ${expenses.length === 1 ? "запись" : expenses.length < 5 ? "записи" : "записей"} о расходах.`}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 px-4 py-3">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
                      Итого
                    </p>
                    <p className="text-xl font-semibold text-slate-950">
                      {currencyFormatter.format(totalAmount)}
                    </p>
                  </div>
                </div>
              </div>

              {expenses.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
                  <h3 className="text-xl font-semibold text-slate-950">Расходов пока нет</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Добавьте первый расход или измените фильтры, чтобы увидеть подходящие
                    записи.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {expenses.map((expense) => (
                    <article
                      key={expense.id}
                      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                        <div className="space-y-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
                                {expense.type}
                              </span>
                              <p className="text-sm text-slate-500">
                                {expense.date.toLocaleDateString("ru-RU")}
                              </p>
                            </div>
                            <h3 className="mt-3 text-2xl font-semibold text-slate-950">
                              {currencyFormatter.format(Number(expense.amount))}
                            </h3>
                            <p className="mt-1 text-sm text-slate-600">
                              {expense.car.brand} {expense.car.model} ({expense.car.year})
                            </p>
                          </div>

                          <p className="max-w-2xl text-sm leading-6 text-slate-600">
                            {expense.description ?? "Описание не указано."}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                          <Link
                            className={cn(buttonVariants({ variant: "outline", className: "rounded-2xl" }))}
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
          </div>
        )}
      </div>
    </main>
  );
}
