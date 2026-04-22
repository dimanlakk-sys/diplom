"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import {
  expenseFormSchema,
  normalizeExpenseValues,
  type ExpenseFormState,
} from "@/server/validations/expense";

async function ensureUserOwnsCar(userId: string, carId: string) {
  const car = await prisma.car.findFirst({
    where: {
      id: carId,
      userId,
    },
    select: {
      id: true,
    },
  });

  return Boolean(car);
}

export async function createExpense(
  _prevState: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  const userId = await requireUserId();
  const parsedValues = expenseFormSchema.safeParse({
    type: formData.get("type"),
    date: formData.get("date"),
    amount: formData.get("amount"),
    description: formData.get("description"),
    carId: formData.get("carId"),
  });

  if (!parsedValues.success) {
    return {
      message: "Пожалуйста, исправьте ошибки в форме.",
      fieldErrors: parsedValues.error.flatten().fieldErrors,
    };
  }

  const values = normalizeExpenseValues(parsedValues.data);
  const ownsCar = await ensureUserOwnsCar(userId, values.carId);

  if (!ownsCar) {
    return {
      message: "Можно добавлять расходы только для своих автомобилей.",
    };
  }

  await prisma.expense.create({
    data: {
      ...values,
      userId,
    },
  });

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  redirect("/expenses");
}

export async function updateExpense(
  expenseId: string,
  _prevState: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  const userId = await requireUserId();
  const parsedValues = expenseFormSchema.safeParse({
    type: formData.get("type"),
    date: formData.get("date"),
    amount: formData.get("amount"),
    description: formData.get("description"),
    carId: formData.get("carId"),
  });

  if (!parsedValues.success) {
    return {
      message: "Пожалуйста, исправьте ошибки в форме.",
      fieldErrors: parsedValues.error.flatten().fieldErrors,
    };
  }

  const existingExpense = await prisma.expense.findFirst({
    where: {
      id: expenseId,
      userId,
    },
    select: {
      id: true,
    },
  });

  if (!existingExpense) {
    return {
      message: "Расход не найден.",
    };
  }

  const values = normalizeExpenseValues(parsedValues.data);
  const ownsCar = await ensureUserOwnsCar(userId, values.carId);

  if (!ownsCar) {
    return {
      message: "Можно привязать расход только к своему автомобилю.",
    };
  }

  await prisma.expense.update({
    where: {
      id: expenseId,
    },
    data: values,
  });

  revalidatePath("/expenses");
  revalidatePath(`/expenses/${expenseId}/edit`);
  revalidatePath("/dashboard");
  redirect("/expenses");
}

export async function deleteExpense(expenseId: string) {
  const userId = await requireUserId();

  await prisma.expense.deleteMany({
    where: {
      id: expenseId,
      userId,
    },
  });

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
}
