"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import {
  normalizeReminderValues,
  reminderFormSchema,
  type ReminderFormState,
} from "@/server/validations/reminder";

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

function parseReminderFormData(formData: FormData) {
  return reminderFormSchema.safeParse({
    title: formData.get("title"),
    type: formData.get("type"),
    dueDate: formData.get("dueDate"),
    isCompleted: formData.get("isCompleted") === "on",
    notifyByEmail: formData.get("notifyByEmail") === "on",
    carId: formData.get("carId"),
  });
}

export async function createReminder(
  _prevState: ReminderFormState,
  formData: FormData,
): Promise<ReminderFormState> {
  const userId = await requireUserId();
  const parsedValues = parseReminderFormData(formData);

  if (!parsedValues.success) {
    return {
      message: "Пожалуйста, исправьте ошибки в форме.",
      fieldErrors: parsedValues.error.flatten().fieldErrors,
    };
  }

  const values = normalizeReminderValues(parsedValues.data);
  const ownsCar = await ensureUserOwnsCar(userId, values.carId);

  if (!ownsCar) {
    return {
      message: "Можно создавать напоминания только для своих автомобилей.",
    };
  }

  await prisma.reminder.create({
    data: {
      ...values,
      userId,
    },
  });

  revalidatePath("/reminders");
  revalidatePath("/dashboard");
  redirect("/reminders");
}

export async function updateReminder(
  reminderId: string,
  _prevState: ReminderFormState,
  formData: FormData,
): Promise<ReminderFormState> {
  const userId = await requireUserId();
  const parsedValues = parseReminderFormData(formData);

  if (!parsedValues.success) {
    return {
      message: "Пожалуйста, исправьте ошибки в форме.",
      fieldErrors: parsedValues.error.flatten().fieldErrors,
    };
  }

  const existingReminder = await prisma.reminder.findFirst({
    where: {
      id: reminderId,
      userId,
    },
    select: {
      id: true,
    },
  });

  if (!existingReminder) {
    return {
      message: "Напоминание не найдено.",
    };
  }

  const values = normalizeReminderValues(parsedValues.data);
  const ownsCar = await ensureUserOwnsCar(userId, values.carId);

  if (!ownsCar) {
    return {
      message: "Можно выбрать только свой автомобиль.",
    };
  }

  await prisma.reminder.update({
    where: {
      id: reminderId,
    },
    data: values,
  });

  revalidatePath("/reminders");
  revalidatePath(`/reminders/${reminderId}/edit`);
  revalidatePath("/dashboard");
  redirect("/reminders");
}

export async function deleteReminder(reminderId: string) {
  const userId = await requireUserId();

  await prisma.reminder.deleteMany({
    where: {
      id: reminderId,
      userId,
    },
  });

  revalidatePath("/reminders");
  revalidatePath("/dashboard");
}

export async function toggleReminderCompletion(reminderId: string) {
  const userId = await requireUserId();

  const reminder = await prisma.reminder.findFirst({
    where: {
      id: reminderId,
      userId,
    },
    select: {
      id: true,
      isCompleted: true,
    },
  });

  if (!reminder) {
    return;
  }

  await prisma.reminder.update({
    where: {
      id: reminderId,
    },
    data: {
      isCompleted: !reminder.isCompleted,
    },
  });

  revalidatePath("/reminders");
  revalidatePath("/dashboard");
}
