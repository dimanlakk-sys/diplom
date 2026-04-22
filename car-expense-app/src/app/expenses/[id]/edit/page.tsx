import Link from "next/link";
import { notFound } from "next/navigation";

import { ExpenseForm } from "@/components/expenses/expense-form";
import { buttonVariants } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { updateExpense } from "@/server/actions/expenses";
import { cn } from "@/lib/utils";

type EditExpensePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditExpensePage({ params }: EditExpensePageProps) {
  const userId = await requireUserId();
  const { id } = await params;

  const [expense, cars] = await Promise.all([
    prisma.expense.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        car: true,
      },
    }),
    prisma.car.findMany({
      where: {
        userId,
      },
      orderBy: [{ brand: "asc" }, { model: "asc" }, { year: "desc" }],
    }),
  ]);

  if (!expense) {
    notFound();
  }

  const updateExpenseAction = updateExpense.bind(null, expense.id);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
              Расходы
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              Редактирование расхода
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-600">
              Измените данные расхода и сохраните привязку только к одному из своих
              автомобилей.
            </p>
          </div>

          <Link
            className={cn(buttonVariants({ variant: "outline", className: "rounded-2xl" }))}
            href="/expenses"
          >
            Назад к расходам
          </Link>
        </div>

        <ExpenseForm
          action={updateExpenseAction}
          cancelHref="/expenses"
          cars={cars}
          description="Измените выбранный расход и сохраните обновленные данные."
          initialValues={{
            type: expense.type,
            date: expense.date.toISOString().slice(0, 10),
            amount: expense.amount.toString(),
            description: expense.description,
            carId: expense.carId,
          }}
          submitLabel="Сохранить изменения"
          title={`Расход: ${expense.car.brand} ${expense.car.model}`}
        />
      </div>
    </main>
  );
}
