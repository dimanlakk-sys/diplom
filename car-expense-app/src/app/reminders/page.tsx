import Link from "next/link";

import { DeleteReminderButton } from "@/components/reminders/delete-reminder-button";
import { ReminderForm } from "@/components/reminders/reminder-form";
import { ToggleReminderStatusButton } from "@/components/reminders/toggle-reminder-status-button";
import { buttonVariants } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import {
  createReminder,
  deleteReminder,
  toggleReminderCompletion,
} from "@/server/actions/reminders";
import { getReminderTypeLabel } from "@/server/validations/reminder";

function formatDate(date: Date) {
  return date.toLocaleDateString("ru-RU");
}

function getDueDateLabel(date: Date, isCompleted: boolean) {
  if (isCompleted) {
    return "Выполнено";
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(date);
  dueDate.setHours(0, 0, 0, 0);

  if (dueDate.getTime() < today.getTime()) {
    return "Просрочено";
  }

  if (dueDate.getTime() === today.getTime()) {
    return "На сегодня";
  }

  return "Запланировано";
}

export default async function RemindersPage() {
  const userId = await requireUserId();

  const [cars, reminders] = await Promise.all([
    prisma.car.findMany({
      where: {
        userId,
      },
      orderBy: [{ brand: "asc" }, { model: "asc" }, { year: "desc" }],
    }),
    prisma.reminder.findMany({
      where: {
        userId,
      },
      include: {
        car: true,
      },
      orderBy: [{ isCompleted: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  const activeCount = reminders.filter((reminder) => !reminder.isCompleted).length;
  const completedCount = reminders.length - activeCount;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
              Напоминания
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              Контроль важных событий
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-600">
              Создавайте напоминания по обслуживанию, страховке и другим задачам для своих
              автомобилей. Здесь отображаются только ваши записи.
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
            <h2 className="text-2xl font-semibold text-slate-950">
              Сначала добавьте автомобиль
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Напоминания привязываются к автомобилям, поэтому сначала создайте хотя бы одну
              карточку автомобиля.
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
              <ReminderForm
                action={createReminder}
                cars={cars}
                description="Добавьте новое напоминание и привяжите его к одному из своих автомобилей."
                submitLabel="Добавить напоминание"
                title="Новое напоминание"
              />

              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 space-y-2">
                  <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                    Сводка
                  </h2>
                  <p className="text-sm leading-6 text-slate-600">
                    Быстрый обзор по активным и выполненным напоминаниям.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <article className="rounded-2xl bg-slate-50 px-4 py-4">
                    <p className="text-sm font-medium text-slate-500">Активные</p>
                    <p className="mt-2 text-2xl font-semibold text-slate-950">{activeCount}</p>
                  </article>
                  <article className="rounded-2xl bg-slate-50 px-4 py-4">
                    <p className="text-sm font-medium text-slate-500">Выполненные</p>
                    <p className="mt-2 text-2xl font-semibold text-slate-950">{completedCount}</p>
                  </article>
                </div>
              </section>
            </div>

            <section className="space-y-4">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                      Список напоминаний
                    </h2>
                    <p className="text-sm leading-6 text-slate-600">
                      {reminders.length === 0
                        ? "У вас пока нет напоминаний."
                        : `Всего записей: ${reminders.length}. Активных: ${activeCount}.`}
                    </p>
                  </div>
                </div>
              </div>

              {reminders.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
                  <h3 className="text-xl font-semibold text-slate-950">
                    Напоминаний пока нет
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Добавьте первое напоминание, чтобы отслеживать важные события по автомобилю.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {reminders.map((reminder) => {
                    const statusLabel = getDueDateLabel(
                      reminder.dueDate,
                      reminder.isCompleted,
                    );

                    return (
                      <article
                        key={reminder.id}
                        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                      >
                        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                          <div className="space-y-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-3">
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
                                  {getReminderTypeLabel(reminder.type)}
                                </span>
                                <span
                                  className={cn(
                                    "rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
                                    reminder.isCompleted
                                      ? "bg-emerald-100 text-emerald-700"
                                      : statusLabel === "Просрочено"
                                        ? "bg-red-100 text-red-700"
                                        : statusLabel === "На сегодня"
                                          ? "bg-amber-100 text-amber-700"
                                          : "bg-blue-100 text-blue-700",
                                  )}
                                >
                                  {statusLabel}
                                </span>
                              </div>

                              <h3 className="mt-3 text-2xl font-semibold text-slate-950">
                                {reminder.title}
                              </h3>
                              <p className="mt-1 text-sm text-slate-600">
                                {reminder.car.brand} {reminder.car.model} ({reminder.car.year})
                              </p>
                            </div>

                            <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                              <p>Дата: {formatDate(reminder.dueDate)}</p>
                              <p>
                                Уведомление по email:{" "}
                                {reminder.notifyByEmail ? "включено" : "выключено"}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-3">
                            <Link
                              className={cn(
                                buttonVariants({
                                  variant: "outline",
                                  className: "rounded-2xl",
                                }),
                              )}
                              href={`/reminders/${reminder.id}/edit`}
                            >
                              Редактировать
                            </Link>
                            <ToggleReminderStatusButton
                              action={toggleReminderCompletion.bind(null, reminder.id)}
                              isCompleted={reminder.isCompleted}
                            />
                            <DeleteReminderButton
                              action={deleteReminder.bind(null, reminder.id)}
                            />
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
