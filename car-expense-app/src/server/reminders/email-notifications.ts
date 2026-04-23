import { addDays } from "date-fns";

import { isMailConfigured, sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { getReminderTypeLabel } from "@/server/validations/reminder";

export type ReminderEmailNotificationResult = {
  message: string;
  success: boolean;
  sentCount: number;
  checkedCount: number;
  skippedCount: number;
};

function formatDate(date: Date) {
  return date.toLocaleDateString("ru-RU");
}

function getNotificationDateRange() {
  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);

  const endDate = addDays(startDate, 3);
  endDate.setHours(23, 59, 59, 999);

  return { startDate, endDate };
}

function wasSentToday(lastEmailSentAt: Date | null, startDate: Date) {
  return Boolean(lastEmailSentAt && lastEmailSentAt >= startDate);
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

export async function sendReminderEmailNotificationsForUser(
  userId: string,
): Promise<ReminderEmailNotificationResult> {
  if (!isMailConfigured()) {
    return {
      success: false,
      sentCount: 0,
      checkedCount: 0,
      skippedCount: 0,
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
      sentCount: 0,
      checkedCount: 0,
      skippedCount: 0,
      message: "У текущего пользователя не указан email.",
    };
  }

  const { startDate, endDate } = getNotificationDateRange();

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

  const remindersToSend = reminders.filter(
    (reminder) => !wasSentToday(reminder.lastEmailSentAt, startDate),
  );
  const skippedCount = reminders.length - remindersToSend.length;

  if (remindersToSend.length === 0) {
    return {
      success: true,
      sentCount: 0,
      checkedCount: reminders.length,
      skippedCount,
      message:
        reminders.length === 0
          ? "Подходящих напоминаний для отправки нет."
          : "Новые письма не отправлены: подходящие напоминания уже получали email сегодня.",
    };
  }

  let sentCount = 0;

  try {
    for (const reminder of remindersToSend) {
      await sendMail({
        to: user.email,
        subject: `Напоминание по автомобилю: ${reminder.title}`,
        text: buildReminderEmailText(reminder),
      });

      await prisma.reminder.update({
        where: {
          id: reminder.id,
        },
        data: {
          lastEmailSentAt: new Date(),
        },
      });

      sentCount += 1;
    }
  } catch (error) {
    console.error("Failed to send reminder email notifications", error);

    return {
      success: false,
      sentCount,
      checkedCount: reminders.length,
      skippedCount,
      message: getMailErrorMessage(error),
    };
  }

  return {
    success: true,
    sentCount,
    checkedCount: reminders.length,
    skippedCount,
    message: `Email-уведомления отправлены: ${sentCount}.`,
  };
}
