import Link from "next/link";

import { CarForm } from "@/components/cars/car-form";
import { DeleteCarButton } from "@/components/cars/delete-car-button";
import { AppShell } from "@/components/layout/app-shell";
import { buttonVariants } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { createCar, deleteCar } from "@/server/actions/cars";

export default async function CarsPage() {
  const userId = await requireUserId();

  const cars = await prisma.car.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { brand: "asc" }, { model: "asc" }],
  });

  const carsWithVin = cars.filter((car) => Boolean(car.vin)).length;

  return (
    <AppShell
      currentSection="cars"
      description="Добавляйте, редактируйте и удаляйте автомобили, которые принадлежат текущему пользователю."
      eyebrow="Автомобили"
      title="Управление автомобилями"
    >
      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            Всего автомобилей
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{cars.length}</p>
        </article>
        <article className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            С заполненным VIN
          </p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{carsWithVin}</p>
        </article>
      </section>

      <div className="grid gap-8 xl:grid-cols-[400px_minmax(0,1fr)]">
        <CarForm
          action={createCar}
          description="Заполните основные данные автомобиля, чтобы добавить его в аккаунт и использовать в расходах и напоминаниях."
          submitLabel="Добавить автомобиль"
          title="Новый автомобиль"
        />

        <section className="space-y-4">
          <div className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              Список автомобилей
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              {cars.length === 0
                ? "Автомобили еще не добавлены. Создайте первую карточку через форму слева."
                : `В аккаунте сохранено ${cars.length} ${cars.length === 1 ? "автомобиль" : cars.length < 5 ? "автомобиля" : "автомобилей"}.`}
            </p>
          </div>

          {cars.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/92 p-10 text-center shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
              <h3 className="text-xl font-semibold text-slate-950">Автомобили пока не добавлены</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                После добавления автомобиля здесь появится его карточка с действиями редактирования
                и удаления.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {cars.map((car) => (
                <article
                  key={car.id}
                  className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-2xl font-semibold text-slate-950">
                          {car.brand} {car.model}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">Год выпуска: {car.year}</p>
                      </div>

                      <dl className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                        <div className="rounded-2xl bg-slate-50 px-4 py-3">
                          <dt className="font-medium text-slate-500">VIN</dt>
                          <dd className="mt-1 font-medium text-slate-900">
                            {car.vin ?? "Не указан"}
                          </dd>
                        </div>
                        <div className="rounded-2xl bg-slate-50 px-4 py-3">
                          <dt className="font-medium text-slate-500">Госномер</dt>
                          <dd className="mt-1 font-medium text-slate-900">
                            {car.plateNumber ?? "Не указан"}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="flex flex-wrap gap-3">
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
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
