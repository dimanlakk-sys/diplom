import { notFound } from "next/navigation";

import { CarForm } from "@/components/cars/car-form";
import { AppShell } from "@/components/layout/app-shell";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { updateCar } from "@/server/actions/cars";

type EditCarPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditCarPage({ params }: EditCarPageProps) {
  const userId = await requireUserId();
  const { id } = await params;

  const car = await prisma.car.findFirst({
    where: { id, userId },
  });

  if (!car) {
    notFound();
  }

  const updateCarAction = updateCar.bind(null, car.id);

  return (
    <AppShell
      currentSection="cars"
      description="Измените данные выбранного автомобиля. Редактировать можно только свои записи."
      eyebrow="Автомобили"
      title="Редактирование автомобиля"
    >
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
    </AppShell>
  );
}
