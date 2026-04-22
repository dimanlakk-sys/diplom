import { notFound } from "next/navigation";

import { ExpenseForm } from "@/components/expenses/expense-form";
import { AppShell } from "@/components/layout/app-shell";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { updateExpense } from "@/server/actions/expenses";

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
      where: { id, userId },
      include: { car: true },
    }),
    prisma.car.findMany({
      where: { userId },
      orderBy: [{ brand: "asc" }, { model: "asc" }, { year: "desc" }],
    }),
  ]);

  if (!expense) {
    notFound();
  }

  const updateExpenseAction = updateExpense.bind(null, expense.id);

  return (
    <AppShell
      currentSection="expenses"
      description="Измените данные расхода и сохраните привязку только к одному из своих автомобилей."
      eyebrow="Расходы"
      title="Редактирование расхода"
    >
      <ExpenseForm
        action={updateExpenseAction}
        cancelHref="/expenses"
        cars={cars}
        description="Обновите запись о расходе и сохраните изменения."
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
    </AppShell>
  );
}
