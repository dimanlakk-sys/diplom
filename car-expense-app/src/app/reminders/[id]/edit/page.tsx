import Link from "next/link";
import { notFound } from "next/navigation";

import { ReminderForm } from "@/components/reminders/reminder-form";
import { buttonVariants } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { updateReminder } from "@/server/actions/reminders";

type EditReminderPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditReminderPage({ params }: EditReminderPageProps) {
  const userId = await requireUserId();
  const { id } = await params;

  const [reminder, cars] = await Promise.all([
    prisma.reminder.findFirst({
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

  if (!reminder) {
    notFound();
  }

  const updateReminderAction = updateReminder.bind(null, reminder.id);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
              Напоминания
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              Редактирование напоминания
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-600">
              Измените данные напоминания и при необходимости отметьте его как выполненное.
            </p>
          </div>

          <Link
            className={cn(buttonVariants({ variant: "outline", className: "rounded-2xl" }))}
            href="/reminders"
          >
            Назад к напоминаниям
          </Link>
        </div>

        <ReminderForm
          action={updateReminderAction}
          cancelHref="/reminders"
          cars={cars}
          description="Обновите дату, тип или автомобиль, к которому относится напоминание."
          initialValues={{
            title: reminder.title,
            type: reminder.type,
            dueDate: reminder.dueDate.toISOString().slice(0, 10),
            isCompleted: reminder.isCompleted,
            notifyByEmail: reminder.notifyByEmail,
            carId: reminder.carId,
          }}
          submitLabel="Сохранить изменения"
          title={reminder.title}
        />
      </div>
    </main>
  );
}
