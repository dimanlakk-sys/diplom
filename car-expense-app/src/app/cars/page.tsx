import Link from "next/link";
import { Plus } from "lucide-react";

import { CarForm } from "@/components/cars/car-form";
import { CarPhoto } from "@/components/cars/car-photo";
import { DeleteCarButton } from "@/components/cars/delete-car-button";
import { AppShell } from "@/components/layout/app-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { createCar, deleteCar } from "@/server/actions/cars";

export default async function CarsPage() {
  const userId = await requireUserId();

  const [cars, expenseCounts, reminderCounts] = await Promise.all([
    prisma.car.findMany({
      where: { userId },
      orderBy: [{ createdAt: "desc" }, { brand: "asc" }, { model: "asc" }],
    }),
    prisma.expense.groupBy({
      by: ["carId"],
      where: { userId },
      _count: {
        _all: true,
      },
    }),
    prisma.reminder.groupBy({
      by: ["carId", "isCompleted"],
      where: { userId },
      _count: {
        _all: true,
      },
    }),
  ]);

  const carsWithVin = cars.filter((car) => Boolean(car.vin)).length;
  const carsWithPhoto = cars.filter((car) => Boolean(car.photoUrl)).length;
  const expenseCountMap = new Map(expenseCounts.map((item) => [item.carId, item._count._all]));
  const activeReminderCountMap = new Map<string, number>();

  for (const item of reminderCounts) {
    if (!item.isCompleted) {
      activeReminderCountMap.set(item.carId, item._count._all);
    }
  }

  return (
    <AppShell
      currentSection="cars"
      description="Раздел автомобилей стал спокойнее и чище: внимание остается на карточках машин, а создание нового автомобиля вызывается компактным действием в заголовке секции."
      eyebrow="Автомобили"
      title="Парк автомобилей"
    >
      <section className="grid gap-4 md:grid-cols-3">
        <article className="surface-card p-6">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            Всего автомобилей
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{cars.length}</p>
        </article>
        <article className="surface-card p-6">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            С фото
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{carsWithPhoto}</p>
        </article>
        <article className="surface-card p-6">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            С заполненным VIN
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{carsWithVin}</p>
        </article>
      </section>

      <section className="space-y-4">
        <div className="surface-card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                Карточки автомобилей
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
                {cars.length === 0
                  ? "Пока нет ни одного автомобиля. Добавьте первую машину кнопкой справа."
                  : `Добавлено ${cars.length} ${cars.length === 1 ? "автомобиль" : cars.length < 5 ? "автомобиля" : "автомобилей"}. Откройте профиль нужной машины, чтобы работать с ее расходами и напоминаниями.`}
              </p>
            </div>

            <Modal
              description="Форма создания автомобиля открывается поверх страницы и не забирает место у карточек машин."
              title="Добавить автомобиль"
              trigger={
                <Button className="rounded-2xl" size="sm">
                  <Plus className="size-4" />
                  Добавить автомобиль
                </Button>
              }
              triggerClassName="inline-flex"
            >
              <CarForm
                action={createCar}
                description="Заполните основные данные автомобиля. После сохранения откроется его профиль."
                submitLabel="Создать профиль автомобиля"
                title="Новый автомобиль"
              />
            </Modal>
          </div>
        </div>

        {cars.length === 0 ? (
          <div className="surface-card border-dashed p-10 text-center">
            <h3 className="text-xl font-semibold text-slate-950">Автомобили еще не добавлены</h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Создайте первую карточку автомобиля, чтобы увидеть здесь фото, краткую статистику и
              переход в профиль машины.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {cars.map((car) => {
              const title = `${car.brand} ${car.model}`;
              const expenseCount = expenseCountMap.get(car.id) ?? 0;
              const activeReminderCount = activeReminderCountMap.get(car.id) ?? 0;

              return (
                <article key={car.id} className="surface-card overflow-hidden">
                  <CarPhoto
                    className="h-56 w-full rounded-none rounded-t-[24px]"
                    photoUrl={car.photoUrl}
                    title={title}
                  />

                  <div className="space-y-5 p-6">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-2xl font-semibold text-slate-950">{title}</h3>
                          <p className="mt-1 text-sm text-slate-600">Год выпуска: {car.year}</p>
                        </div>
                        {car.plateNumber ? (
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
                            {car.plateNumber}
                          </span>
                        ) : null}
                      </div>

                      <p className="text-sm leading-7 text-slate-600">
                        {car.vin
                          ? `VIN: ${car.vin}`
                          : "VIN пока не заполнен. Его можно добавить в редактировании профиля автомобиля."}
                      </p>
                    </div>

                    <dl className="grid gap-3 sm:grid-cols-2">
                      <div className="surface-soft px-4 py-4">
                        <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                          Расходы
                        </dt>
                        <dd className="mt-2 text-2xl font-semibold text-slate-950">
                          {expenseCount}
                        </dd>
                      </div>
                      <div className="surface-soft px-4 py-4">
                        <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                          Активные напоминания
                        </dt>
                        <dd className="mt-2 text-2xl font-semibold text-slate-950">
                          {activeReminderCount}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-wrap gap-3">
                      <Link
                        className={cn(buttonVariants({ className: "rounded-2xl" }))}
                        href={`/cars/${car.id}`}
                      >
                        Открыть профиль автомобиля
                      </Link>
                      <Link
                        className={cn(
                          buttonVariants({
                            variant: "outline",
                            className: "rounded-2xl",
                          }),
                        )}
                        href={`/cars/${car.id}/edit`}
                      >
                        Редактировать
                      </Link>
                      <DeleteCarButton action={deleteCar.bind(null, car.id)} />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </AppShell>
  );
}
