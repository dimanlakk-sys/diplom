import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Имя должно содержать не менее 2 символов."),
  email: z.string().trim().email("Введите корректный email."),
  password: z.string().min(6, "Пароль должен содержать не менее 6 символов."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedBody = registerSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        { message: parsedBody.error.issues[0]?.message ?? "Некорректные данные." },
        { status: 400 },
      );
    }

    const { name, email, password } = parsedBody.data;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Пользователь с таким email уже существует." },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    return NextResponse.json(
      { message: "Регистрация успешно завершена." },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { message: "Не удалось зарегистрировать пользователя." },
      { status: 500 },
    );
  }
}
