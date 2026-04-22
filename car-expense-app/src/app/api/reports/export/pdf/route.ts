import { readFile } from "node:fs/promises";

import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, PDFPage, rgb } from "pdf-lib";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getReportData, getRangeForPeriod } from "@/server/reports/get-report-data";
import { getExpenseTypeLabel } from "@/server/validations/expense";
import { reportFiltersSchema } from "@/server/validations/report";

const titleColor = rgb(0.06, 0.09, 0.16);
const mutedColor = rgb(0.35, 0.4, 0.5);
const accentColor = rgb(0.1, 0.35, 0.75);

const currencyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

function formatDate(date: Date) {
  return date.toLocaleDateString("ru-RU");
}

function drawLine(page: PDFPage, y: number) {
  page.drawLine({
    start: { x: 48, y },
    end: { x: page.getWidth() - 48, y },
    thickness: 1,
    color: rgb(0.88, 0.9, 0.94),
  });
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return new Response("Требуется авторизация.", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const reportFilters = reportFiltersSchema.parse({
    period: searchParams.get("period") ?? undefined,
    dateFrom: searchParams.get("dateFrom") ?? undefined,
    dateTo: searchParams.get("dateTo") ?? undefined,
  });

  const report = await getReportData(session.user.id, reportFilters);
  const range = getRangeForPeriod(
    reportFilters.period,
    reportFilters.dateFrom,
    reportFilters.dateTo,
  );

  const expenses = await prisma.expense.findMany({
    where: {
      userId: session.user.id,
      date: {
        gte: range.start,
        lte: range.end,
      },
    },
    include: {
      car: true,
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: 10,
  });

  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  const fontBytes = await readFile("C:\\Windows\\Fonts\\arial.ttf");
  const font = await pdfDoc.embedFont(fontBytes, { subset: true });

  const page = pdfDoc.addPage([595.28, 841.89]);
  const { height } = page.getSize();

  let y = height - 56;

  page.drawText("Отчет по эксплуатационным расходам", {
    x: 48,
    y,
    size: 22,
    font,
    color: titleColor,
  });

  y -= 24;
  page.drawText(
    `Период: ${formatDate(report.range.start)} - ${formatDate(report.range.end)}`,
    {
      x: 48,
      y,
      size: 11,
      font,
      color: mutedColor,
    },
  );

  y -= 20;
  page.drawText(
    `Пользователь: ${session.user.name ?? session.user.email ?? "Пользователь"}`,
    {
      x: 48,
      y,
      size: 11,
      font,
      color: mutedColor,
    },
  );

  y -= 24;
  drawLine(page, y);
  y -= 26;

  const summaryItems = [
    `Общая сумма: ${currencyFormatter.format(report.totalAmount)}`,
    `Количество расходов: ${report.expenseCount}`,
    `Средняя стоимость: ${currencyFormatter.format(report.averageAmount)}`,
    `Категорий расходов: ${report.breakdown.length}`,
  ];

  summaryItems.forEach((item, index) => {
    page.drawText(item, {
      x: 48 + (index % 2) * 250,
      y: y - Math.floor(index / 2) * 22,
      size: 12,
      font,
      color: titleColor,
    });
  });

  y -= 62;
  page.drawText("Разбивка по типам расходов", {
    x: 48,
    y,
    size: 15,
    font,
    color: accentColor,
  });

  y -= 22;

  if (report.breakdown.length === 0) {
    page.drawText("За выбранный период расходов не найдено.", {
      x: 48,
      y,
      size: 11,
      font,
      color: mutedColor,
    });
    y -= 26;
  } else {
    report.breakdown.slice(0, 6).forEach((item) => {
      page.drawText(
        `${item.label}: ${currencyFormatter.format(item.amount)} (${item.count} записей)`,
        {
          x: 48,
          y,
          size: 11,
          font,
          color: titleColor,
        },
      );
      y -= 18;
    });
    y -= 8;
  }

  drawLine(page, y);
  y -= 26;

  page.drawText("Последние расходы за период", {
    x: 48,
    y,
    size: 15,
    font,
    color: accentColor,
  });
  y -= 22;

  const headers = ["Дата", "Тип", "Автомобиль", "Сумма"];
  const columns = [48, 118, 250, 470];

  headers.forEach((header, index) => {
    page.drawText(header, {
      x: columns[index],
      y,
      size: 11,
      font,
      color: mutedColor,
    });
  });

  y -= 12;
  drawLine(page, y);
  y -= 18;

  expenses.forEach((expense) => {
    const values = [
      formatDate(expense.date),
      getExpenseTypeLabel(expense.type),
      `${expense.car.brand} ${expense.car.model}`.slice(0, 22),
      currencyFormatter.format(Number(expense.amount)),
    ];

    values.forEach((value, index) => {
      page.drawText(value, {
        x: columns[index],
        y,
        size: 10,
        font,
        color: titleColor,
      });
    });

    y -= 16;
  });

  if (expenses.length === 0) {
    page.drawText("Нет данных для табличного блока.", {
      x: 48,
      y,
      size: 11,
      font,
      color: mutedColor,
    });
  }

  const pdfBytes = await pdfDoc.save();
  const timestamp = new Date().toISOString().slice(0, 10);

  return new Response(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="report-${timestamp}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
