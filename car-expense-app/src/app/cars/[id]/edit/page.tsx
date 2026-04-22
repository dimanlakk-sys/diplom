import Link from "next/link";
import { notFound } from "next/navigation";

import { CarForm } from "@/components/cars/car-form";
import { buttonVariants } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { updateCar } from "@/server/actions/cars";
import { requireUserId } from "@/lib/auth-helpers";
import { cn } from "@/lib/utils";

type EditCarPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditCarPage({ params }: EditCarPageProps) {
  const userId = await requireUserId();
  const { id } = await params;

  const car = await prisma.car.findFirst({
    where: {
      id,
      userId,
    },
  });

  if (!car) {
    notFound();
  }

  const updateCarAction = updateCar.bind(null, car.id);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
              Автомобили
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              Редактирование автомобиля
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-600">
              Измените данные выбранного автомобиля. Редактировать можно только свои
              автомобили.
            </p>
          </div>

          <Link
            className={cn(buttonVariants({ variant: "outline", className: "rounded-2xl" }))}
            href="/cars"
          >
            Назад к автомобилям
          </Link>
        </div>

        <CarForm
          action={updateCarAction}
          cancelHref="/cars"
          description="Измените поля ниже и сохраните обновленные данные автомобиля."
          initialValues={{
            brand: car.brand,
            model: car.model,
            year: car.year,
            vin: car.vin,
            plateNumber: car.plateNumber,
          }}
          submitLabel="Сохранить изменения"
          title={`${car.brand} ${car.model}`}
        />
      </div>
    </main>
  );
}
