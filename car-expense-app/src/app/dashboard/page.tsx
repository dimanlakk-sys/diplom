import Link from "next/link";
import { getServerSession } from "next-auth";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { buttonVariants } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { getUpcomingReminders } from "@/server/reminders/get-upcoming-reminders";
import { getReminderTypeLabel } from "@/server/validations/reminder";

function formatDate(date: Date) {
  return date.toLocaleDateString("ru-RU");
}

function getReminderBadgeClass(date: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(date);
  dueDate.setHours(0, 0, 0, 0);

  if (dueDate.getTime() < today.getTime()) {
    return "bg-red-100 text-red-700";
  }

  if (dueDate.getTime() === today.getTime()) {
    return "bg-amber-100 text-amber-700";
  }

  return "bg-blue-100 text-blue-700";
}

function getReminderBadgeLabel(date: Date) {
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

  return "Ближайшее";
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const upcomingReminders = session?.user.id
    ? await getUpcomingReminders(session.user.id, 5)
    : [];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
              Кабинет
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              Здравствуйте, {session?.user.name ?? session?.user.email}
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-600">
              Здесь собраны основные разделы приложения для учета автомобилей, расходов,
              отчетов и напоминаний.
            </p>
          </div>

          <SignOutButton />
        </div>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">Автомобили</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Управляйте списком автомобилей: добавляйте, редактируйте и удаляйте карточки.
            </p>
            <Link
              className={cn(buttonVariants({ className: "mt-4 rounded-2xl" }))}
              href="/cars"
            >
              Открыть автомобили
            </Link>
          </article>

          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">Расходы</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Учитывайте расходы по автомобилям, фильтруйте записи и отслеживайте суммы.
            </p>
            <Link
              className={cn(buttonVariants({ className: "mt-4 rounded-2xl" }))}
              href="/expenses"
            >
              Открыть расходы
            </Link>
          </article>

          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">Отчеты</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Просматривайте статистику расходов, итоги за период и графики по категориям.
            </p>
            <Link
              className={cn(buttonVariants({ className: "mt-4 rounded-2xl" }))}
              href="/reports"
            >
              Открыть отчеты
            </Link>
          </article>

          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">Напоминания</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Контролируйте ближайшие события: обслуживание, страховку, налоги и другие задачи.
            </p>
            <Link
              className={cn(buttonVariants({ className: "mt-4 rounded-2xl" }))}
              href="/reminders"
            >
              Открыть напоминания
            </Link>
          </article>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
                Напоминания
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                Ближайшие задачи
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                На дашборде отображаются только активные напоминания текущего пользователя.
              </p>
            </div>

            <Link
              className={cn(buttonVariants({ variant: "outline", className: "rounded-2xl" }))}
              href="/reminders"
            >
              Все напоминания
            </Link>
          </div>

          {upcomingReminders.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <h3 className="text-xl font-semibold text-slate-950">
                Активных напоминаний пока нет
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Добавьте первое напоминание, чтобы видеть важные задачи прямо на главной странице.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-4">
              {upcomingReminders.map((reminder) => (
                <article
                  key={reminder.id}
                  className="rounded-2xl bg-slate-50 px-5 py-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
                          {getReminderTypeLabel(reminder.type)}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
                            getReminderBadgeClass(reminder.dueDate),
                          )}
                        >
                          {getReminderBadgeLabel(reminder.dueDate)}
                        </span>
                      </div>

                      <h3 className="text-xl font-semibold text-slate-950">{reminder.title}</h3>
                      <p className="text-sm text-slate-600">
                        {reminder.car.brand} {reminder.car.model} ({reminder.car.year})
                      </p>
                      <p className="text-sm text-slate-600">
                        Дата: {formatDate(reminder.dueDate)}
                      </p>
                    </div>

                    <Link
                      className={cn(
                        buttonVariants({
                          variant: "outline",
                          className: "rounded-2xl",
                        }),
                      )}
                      href={`/reminders/${reminder.id}/edit`}
                    >
                      Открыть
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
