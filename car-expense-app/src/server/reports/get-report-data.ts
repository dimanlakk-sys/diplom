import { ExpenseType } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { ReportFilters, ReportPeriod } from "@/server/validations/report";

type DateRange = {
  start: Date;
  end: Date;
};

type BreakdownItem = {
  type: ExpenseType;
  label: string;
  amount: number;
  count: number;
};

type MonthlyItem = {
  monthKey: string;
  label: string;
  amount: number;
  count: number;
};

export type ReportData = {
  filters: ReportFilters;
  range: DateRange;
  totalAmount: number;
  expenseCount: number;
  averageAmount: number;
  breakdown: BreakdownItem[];
  monthly: MonthlyItem[];
  hasData: boolean;
};

const expenseTypeLabels: Record<ExpenseType, string> = {
  REPAIR: "Ремонт",
  MAINTENANCE: "Техническое обслуживание",
  INSURANCE: "Страхование",
  TAX: "Налог",
  OTHER: "Прочее",
};

function getQuarterStartMonth(month: number) {
  return Math.floor(month / 3) * 3;
}

function getRangeForPeriod(period: ReportPeriod, dateFrom?: string, dateTo?: string): DateRange {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  if (period === "custom" && dateFrom && dateTo) {
    const start = new Date(`${dateFrom}T00:00:00.000`);
    const end = new Date(`${dateTo}T23:59:59.999`);
    return { start, end };
  }

  if (period === "year") {
    return {
      start: new Date(currentYear, 0, 1, 0, 0, 0, 0),
      end: new Date(currentYear, 11, 31, 23, 59, 59, 999),
    };
  }

  if (period === "quarter") {
    const quarterStartMonth = getQuarterStartMonth(currentMonth);
    return {
      start: new Date(currentYear, quarterStartMonth, 1, 0, 0, 0, 0),
      end: new Date(currentYear, quarterStartMonth + 3, 0, 23, 59, 59, 999),
    };
  }

  return {
    start: new Date(currentYear, currentMonth, 1, 0, 0, 0, 0),
    end: new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999),
  };
}

function formatMonthLabel(date: Date) {
  return new Intl.DateTimeFormat("ru-RU", {
    month: "short",
    year: "numeric",
  }).format(date);
}

function buildMonthBuckets(range: DateRange) {
  const buckets = new Map<string, MonthlyItem>();
  const cursor = new Date(range.start.getFullYear(), range.start.getMonth(), 1);
  const end = new Date(range.end.getFullYear(), range.end.getMonth(), 1);

  while (cursor <= end) {
    const monthKey = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
    buckets.set(monthKey, {
      monthKey,
      label: formatMonthLabel(cursor),
      amount: 0,
      count: 0,
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  return buckets;
}

export async function getReportData(userId: string, filters: ReportFilters): Promise<ReportData> {
  const range = getRangeForPeriod(filters.period, filters.dateFrom, filters.dateTo);

  const expenses = await prisma.expense.findMany({
    where: {
      userId,
      date: {
        gte: range.start,
        lte: range.end,
      },
    },
    orderBy: [{ date: "asc" }, { createdAt: "asc" }],
  });

  const totalAmount = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const expenseCount = expenses.length;
  const averageAmount = expenseCount > 0 ? totalAmount / expenseCount : 0;

  const breakdownMap = new Map<ExpenseType, BreakdownItem>();
  const monthlyMap = buildMonthBuckets(range);

  for (const expense of expenses) {
    const amount = Number(expense.amount);

    const currentBreakdown = breakdownMap.get(expense.type) ?? {
      type: expense.type,
      label: expenseTypeLabels[expense.type],
      amount: 0,
      count: 0,
    };

    currentBreakdown.amount += amount;
    currentBreakdown.count += 1;
    breakdownMap.set(expense.type, currentBreakdown);

    const monthKey = `${expense.date.getFullYear()}-${String(expense.date.getMonth() + 1).padStart(2, "0")}`;
    const currentMonth = monthlyMap.get(monthKey);

    if (currentMonth) {
      currentMonth.amount += amount;
      currentMonth.count += 1;
    }
  }

  const breakdown = Array.from(breakdownMap.values()).sort((a, b) => b.amount - a.amount);
  const monthly = Array.from(monthlyMap.values());

  return {
    filters,
    range,
    totalAmount,
    expenseCount,
    averageAmount,
    breakdown,
    monthly,
    hasData: expenses.length > 0,
  };
}
