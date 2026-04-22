"use server";

import bcrypt from "bcrypt";
import { revalidatePath } from "next/cache";

import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import {
  profileNameSchema,
  profilePasswordSchema,
  type ProfileNameFormState,
  type ProfilePasswordFormState,
} from "@/server/validations/profile";

export async function updateProfileName(
  _prevState: ProfileNameFormState,
  formData: FormData,
): Promise<ProfileNameFormState> {
  const userId = await requireUserId();
  const parsedValues = profileNameSchema.safeParse({
    name: formData.get("name"),
  });

  if (!parsedValues.success) {
    return {
      message: "Пожалуйста, исправьте ошибки в форме.",
      fieldErrors: parsedValues.error.flatten().fieldErrors,
    };
  }

  await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      name: parsedValues.data.name,
    },
  });

  revalidatePath("/profile");
  revalidatePath("/dashboard");

  return {
    success: true,
    message: "Имя пользователя обновлено.",
  };
}

export async function updateProfilePassword(
  _prevState: ProfilePasswordFormState,
  formData: FormData,
): Promise<ProfilePasswordFormState> {
  const userId = await requireUserId();
  const parsedValues = profilePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsedValues.success) {
    return {
      message: "Пожалуйста, исправьте ошибки в форме.",
      fieldErrors: parsedValues.error.flatten().fieldErrors,
    };
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      password: true,
    },
  });

  if (!user) {
    return {
      message: "Пользователь не найден.",
    };
  }

  const isCurrentPasswordValid = await bcrypt.compare(
    parsedValues.data.currentPassword,
    user.password,
  );

  if (!isCurrentPasswordValid) {
    return {
      message: "Текущий пароль указан неверно.",
      fieldErrors: {
        currentPassword: ["Текущий пароль указан неверно."],
      },
    };
  }

  const hashedPassword = await bcrypt.hash(parsedValues.data.newPassword, 10);

  await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      password: hashedPassword,
    },
  });

  revalidatePath("/profile");

  return {
    success: true,
    message: "Пароль успешно обновлен.",
  };
}
