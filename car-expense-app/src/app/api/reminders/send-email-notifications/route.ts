import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { sendReminderEmailNotificationsForUser } from "@/server/reminders/email-notifications";

export async function POST(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const requestSecret = request.headers.get("x-cron-secret");

  if (!cronSecret) {
    return NextResponse.json(
      {
        success: false,
        checked: 0,
        sent: 0,
        skipped: 0,
        message: "CRON_SECRET не задан в .env. Автоматический запуск отключен.",
      },
      { status: 500 },
    );
  }

  if (requestSecret !== cronSecret) {
    return NextResponse.json(
      {
        success: false,
        checked: 0,
        sent: 0,
        skipped: 0,
        message: "Недостаточно прав для запуска email-уведомлений.",
      },
      { status: 401 },
    );
  }

  const users = await prisma.user.findMany({
    where: {
      reminders: {
        some: {
          notifyByEmail: true,
          isCompleted: false,
        },
      },
    },
    select: {
      id: true,
    },
  });

  const results = [];

  for (const user of users) {
    const result = await sendReminderEmailNotificationsForUser(user.id);
    results.push({
      userId: user.id,
      ...result,
    });
  }

  const checked = results.reduce((total, result) => total + result.checkedCount, 0);
  const sent = results.reduce((total, result) => total + result.sentCount, 0);
  const skipped = results.reduce((total, result) => total + result.skippedCount, 0);
  const hasFailures = results.some((result) => !result.success);

  if (hasFailures) {
    return NextResponse.json(
      {
        success: false,
        checked,
        sent,
        skipped,
        message: `Проверка завершена с ошибками. Отправлено писем: ${sent}.`,
        usersProcessed: users.length,
        results,
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    success: true,
    checked,
    sent,
    skipped,
    message:
      sent > 0
        ? `Проверка завершена. Отправлено писем: ${sent}.`
        : "Подходящих напоминаний для отправки нет.",
    usersProcessed: users.length,
    results,
  });
}
