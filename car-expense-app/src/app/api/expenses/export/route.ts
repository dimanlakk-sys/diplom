import { Parser } from "json2csv";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  expenseFilterSchema,
  getExpenseTypeLabel,
} from "@/server/validations/expense";

function formatDate(date: Date) {
  return date.toLocaleDateString("ru-RU");
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return new Response("Требуется авторизация.", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const filters = expenseFilterSchema.parse({
    carId: searchParams.get("carId") ?? undefined,
    type: searchParams.get("type") ?? undefined,
    dateFrom: searchParams.get("dateFrom") ?? undefined,
    dateTo: searchParams.get("dateTo") ?? undefined,
  });

  const cars = await prisma.car.findMany({
    where: {
      userId: session.user.id,
    },
    select: {
      id: true,
    },
  });

  const carIds = new Set(cars.map((car) => car.id));

  const expenses = await prisma.expense.findMany({
    where: {
      userId: session.user.id,
      ...(filters.carId && carIds.has(filters.carId) ? { carId: filters.carId } : {}),
      ...(filters.type ? { type: filters.type } : {}),
      ...((filters.dateFrom || filters.dateTo) && {
        date: {
          ...(filters.dateFrom ? { gte: new Date(filters.dateFrom) } : {}),
          ...(filters.dateTo ? { lte: new Date(`${filters.dateTo}T23:59:59.999Z`) } : {}),
        },
      }),
    },
    include: {
      car: true,
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  const rows = expenses.map((expense) => ({
    "Дата расхода": formatDate(expense.date),
    "Тип расхода": getExpenseTypeLabel(expense.type),
    "Сумма, руб.": Number(expense.amount).toFixed(2),
    Описание: expense.description ?? "",
    "Марка автомобиля": expense.car.brand,
    "Модель автомобиля": expense.car.model,
    "Год выпуска": expense.car.year,
    VIN: expense.car.vin ?? "",
    "Государственный номер": expense.car.plateNumber ?? "",
    "Дата добавления": formatDate(expense.createdAt),
  }));

  const parser = new Parser({ withBOM: true });
  const csv = parser.parse(rows);
  const timestamp = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="expenses-${timestamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
