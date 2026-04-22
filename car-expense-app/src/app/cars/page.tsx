import Link from "next/link";
import { getServerSession } from "next-auth";

import { CarForm } from "@/components/cars/car-form";
import { DeleteCarButton } from "@/components/cars/delete-car-button";
import { buttonVariants } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createCar, deleteCar } from "@/server/actions/cars";
import { cn } from "@/lib/utils";

export default async function CarsPage() {
  const session = await getServerSession(authOptions);

  const cars = await prisma.car.findMany({
    where: {
      userId: session?.user.id,
    },
    orderBy: [
      { createdAt: "desc" },
      { brand: "asc" },
      { model: "asc" },
    ],
  });

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
              Автомобили
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              Ваши автомобили
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-600">
              Добавляйте, редактируйте и удаляйте автомобили, которые принадлежат
              только текущему пользователю.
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

        <div className="grid gap-8 lg:grid-cols-[380px_minmax(0,1fr)]">
          <CarForm
            action={createCar}
            description="Заполните основные данные автомобиля, чтобы добавить его в свой аккаунт."
            submitLabel="Добавить автомобиль"
            title="Новый автомобиль"
          />

          <section className="space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                    Список автомобилей
                  </h2>
                  <p className="text-sm leading-6 text-slate-600">
                    {cars.length === 0
                      ? "Автомобилей пока нет. Добавьте первый автомобиль через форму."
                      : `Сейчас в вашем аккаунте ${cars.length} ${cars.length === 1 ? "автомобиль" : cars.length < 5 ? "автомобиля" : "автомобилей"}.`}
                  </p>
                </div>
              </div>
            </div>

            {cars.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
                <h3 className="text-xl font-semibold text-slate-950">Автомобили еще не добавлены</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  После добавления автомобиля он появится здесь с кнопками
                  редактирования и удаления.
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {cars.map((car) => (
                  <article
                    key={car.id}
                    className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-3">
                        <div>
                          <h3 className="text-xl font-semibold text-slate-950">
                            {car.brand} {car.model}
                          </h3>
                          <p className="text-sm text-slate-600">Год: {car.year}</p>
                        </div>

                        <dl className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                          <div className="rounded-2xl bg-slate-50 px-4 py-3">
                            <dt className="font-medium text-slate-500">VIN</dt>
                            <dd className="mt-1 font-medium text-slate-900">
                              {car.vin ?? "Не указан"}
                            </dd>
                          </div>
                          <div className="rounded-2xl bg-slate-50 px-4 py-3">
                            <dt className="font-medium text-slate-500">Номер</dt>
                            <dd className="mt-1 font-medium text-slate-900">
                              {car.plateNumber ?? "Не указан"}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <Link
                          className={cn(buttonVariants({ variant: "outline", className: "rounded-2xl" }))}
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
      </div>
    </main>
  );
}
