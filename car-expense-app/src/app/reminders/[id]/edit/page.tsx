import { notFound } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { ReminderForm } from "@/components/reminders/reminder-form";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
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
      where: { id, userId },
      include: { car: true },
    }),
    prisma.car.findMany({
      where: { userId },
      orderBy: [{ brand: "asc" }, { model: "asc" }, { year: "desc" }],
    }),
  ]);

  if (!reminder) {
    notFound();
  }

  const updateReminderAction = updateReminder.bind(null, reminder.id);

  return (
    <AppShell
      currentSection="reminders"
      description="Измените дату, тип или автомобиль, к которому относится напоминание."
      eyebrow="Напоминания"
      title="Редактирование напоминания"
    >
      <ReminderForm
        action={updateReminderAction}
        cancelHref="/reminders"
        cars={cars}
        description="При необходимости можно сразу отметить напоминание как выполненное."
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
    </AppShell>
  );
}
