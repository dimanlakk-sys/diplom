"use server";

import { addDays } from "date-fns";

import { requireUserId } from "@/lib/auth-helpers";
import { isMailConfigured, sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { getReminderTypeLabel } from "@/server/validations/reminder";

export type ReminderEmailNotificationState = {
  message?: string;
  success?: boolean;
  sentCount?: number;
};

function formatDate(date: Date) {
  return date.toLocaleDateString("ru-RU");
}

function buildReminderEmailText(reminder: {
  title: string;
  dueDate: Date;
  type: Parameters<typeof getReminderTypeLabel>[0];
  car: {
    brand: string;
    model: string;
    year: number;
    plateNumber: string | null;
  };
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(reminder.dueDate);
  dueDate.setHours(0, 0, 0, 0);

  const dueText =
    dueDate.getTime() === today.getTime()
      ? "Срок события наступил сегодня."
      : "Срок события приближается.";

  return [
    `Напоминание: ${reminder.title}`,
    `Тип: ${getReminderTypeLabel(reminder.type)}`,
    `Дата: ${formatDate(reminder.dueDate)}`,
    `Автомобиль: ${reminder.car.brand} ${reminder.car.model} (${reminder.car.year})`,
    reminder.car.plateNumber ? `Госномер: ${reminder.car.plateNumber}` : null,
    "",
    dueText,
    "",
    "Это автоматическое уведомление из дипломного приложения для учета эксплуатационных расходов автомобиля.",
  ]
    .filter(Boolean)
    .join("\n");
}

function getMailErrorMessage(error: unknown) {
  if (error instanceof Error) {
    const lowerMessage = error.message.toLowerCase();

    if (
      lowerMessage.includes("authentication failed") ||
      lowerMessage.includes("invalid login") ||
      lowerMessage.includes("535")
    ) {
      return "Не удалось отправить email-уведомления. Проверьте SMTP-настройки, адрес почты и пароль приложения.";
    }

    if (
      lowerMessage.includes("connection") ||
      lowerMessage.includes("timeout") ||
      lowerMessage.includes("econn")
    ) {
      return "Не удалось подключиться к SMTP-серверу. Проверьте SMTP_HOST, SMTP_PORT и доступ к сети.";
    }
  }

  return "Не удалось отправить email-уведомления. Проверьте SMTP-настройки и попробуйте еще раз.";
}

export async function sendReminderEmailNotifications(
  _prevState: ReminderEmailNotificationState,
  _formData: FormData,
): Promise<ReminderEmailNotificationState> {
  void _prevState;
  void _formData;

  const userId = await requireUserId();

  if (!isMailConfigured()) {
    return {
      success: false,
      message:
        "SMTP-настройки не заполнены. Добавьте SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS и SMTP_FROM в .env.",
    };
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      email: true,
    },
  });

  if (!user?.email) {
    return {
      success: false,
      message: "У текущего пользователя не указан email.",
    };
  }

  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);

  const endDate = addDays(startDate, 3);
  endDate.setHours(23, 59, 59, 999);

  const reminders = await prisma.reminder.findMany({
    where: {
      userId,
      notifyByEmail: true,
      isCompleted: false,
      dueDate: {
        gte: startDate,
        lte: endDate,
      },
    },
    include: {
      car: {
        select: {
          brand: true,
          model: true,
          year: true,
          plateNumber: true,
        },
      },
    },
    orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
  });

  if (reminders.length === 0) {
    return {
      success: true,
      sentCount: 0,
      message:
        "Подходящих напоминаний для отправки нет. Проверьте дату, флаг email-уведомления и статус выполнения.",
    };
  }

  try {
    for (const reminder of reminders) {
      await sendMail({
        to: user.email,
        subject: `Напоминание по автомобилю: ${reminder.title}`,
        text: buildReminderEmailText(reminder),
      });
    }
  } catch (error) {
    console.error("Failed to send reminder email notifications", error);

    return {
      success: false,
      sentCount: 0,
      message: getMailErrorMessage(error),
    };
  }

  return {
    success: true,
    sentCount: reminders.length,
    message: `Email-уведомления отправлены: ${reminders.length}.`,
  };
}
