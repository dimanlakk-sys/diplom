"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import {
  carFormSchema,
  normalizeCarValues,
  type CarFormState,
} from "@/server/validations/car";

function uniqueConstraintMessage(error: Prisma.PrismaClientKnownRequestError) {
  const target = Array.isArray(error.meta?.target) ? error.meta.target.join(",") : "";

  if (target.includes("vin")) {
    return "Автомобиль с таким VIN уже существует.";
  }

  if (target.includes("plateNumber")) {
    return "Автомобиль с таким государственным номером уже существует.";
  }

  return "Не удалось сохранить автомобиль из-за ограничения уникальности.";
}

function parseCarFormData(formData: FormData) {
  return carFormSchema.safeParse({
    brand: formData.get("brand"),
    model: formData.get("model"),
    year: formData.get("year"),
    photoUrl: formData.get("photoUrl"),
    vin: formData.get("vin"),
    plateNumber: formData.get("plateNumber"),
  });
}

export async function createCar(
  _prevState: CarFormState,
  formData: FormData,
): Promise<CarFormState> {
  const userId = await requireUserId();
  const parsedValues = parseCarFormData(formData);

  if (!parsedValues.success) {
    return {
      message: "Пожалуйста, исправьте ошибки в форме.",
      fieldErrors: parsedValues.error.flatten().fieldErrors,
    };
  }

  try {
    const car = await prisma.car.create({
      data: {
        ...normalizeCarValues(parsedValues.data),
        userId,
      },
      select: {
        id: true,
      },
    });

    revalidatePath("/cars");
    revalidatePath("/dashboard");
    revalidatePath(`/cars/${car.id}`);
    redirect(`/cars/${car.id}`);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return {
        message: uniqueConstraintMessage(error),
      };
    }

    return {
      message: "Не удалось добавить автомобиль. Попробуйте еще раз.",
    };
  }
}

export async function updateCar(
  carId: string,
  _prevState: CarFormState,
  formData: FormData,
): Promise<CarFormState> {
  const userId = await requireUserId();
  const parsedValues = parseCarFormData(formData);

  if (!parsedValues.success) {
    return {
      message: "Пожалуйста, исправьте ошибки в форме.",
      fieldErrors: parsedValues.error.flatten().fieldErrors,
    };
  }

  const existingCar = await prisma.car.findFirst({
    where: {
      id: carId,
      userId,
    },
    select: {
      id: true,
    },
  });

  if (!existingCar) {
    return {
      message: "Автомобиль не найден.",
    };
  }

  try {
    await prisma.car.update({
      where: {
        id: carId,
      },
      data: normalizeCarValues(parsedValues.data),
    });

    revalidatePath("/cars");
    revalidatePath(`/cars/${carId}`);
    revalidatePath(`/cars/${carId}/edit`);
    revalidatePath("/dashboard");
    redirect(`/cars/${carId}`);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return {
        message: uniqueConstraintMessage(error),
      };
    }

    return {
      message: "Не удалось обновить автомобиль. Попробуйте еще раз.",
    };
  }
}

export async function deleteCar(carId: string) {
  const userId = await requireUserId();

  await prisma.car.deleteMany({
    where: {
      id: carId,
      userId,
    },
  });

  revalidatePath("/cars");
  revalidatePath(`/cars/${carId}`);
  revalidatePath("/dashboard");
}
