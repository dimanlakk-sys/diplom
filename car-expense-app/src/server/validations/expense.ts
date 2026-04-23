import { ExpenseType } from "@prisma/client";
import { z } from "zod";

export const expenseTypeOptions = [
  { value: ExpenseType.REPAIR, label: "Ремонт" },
  { value: ExpenseType.MAINTENANCE, label: "Техническое обслуживание" },
  { value: ExpenseType.INSURANCE, label: "Страхование" },
  { value: ExpenseType.TAX, label: "Налог" },
  { value: ExpenseType.OTHER, label: "Прочее" },
] as const;

const expenseTypeValues = new Set<string>(Object.values(ExpenseType));

const expenseTypeLabelMap = new Map(
  expenseTypeOptions.map((option) => [option.value, option.label]),
);

export function getExpenseTypeLabel(type: ExpenseType) {
  return expenseTypeLabelMap.get(type) ?? type;
}

export const expenseFormSchema = z.object({
  type: z.nativeEnum(ExpenseType, {
    error: "Выберите тип расхода.",
  }),
  date: z
    .string()
    .trim()
    .min(1, "Выберите дату расхода.")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Введите корректную дату."),
  amount: z
    .string()
    .trim()
    .min(1, "Укажите сумму расхода.")
    .refine(
      (value) => /^\d+(\.\d{1,2})?$/.test(value),
      "Введите корректную сумму, например 1250.50.",
    ),
  description: z
    .string()
    .trim()
    .max(300, "Описание слишком длинное.")
    .optional()
    .or(z.literal("")),
  carId: z.string().trim().min(1, "Выберите автомобиль."),
});

export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;
export type ExpenseFieldName = keyof ExpenseFormValues;

export type ExpenseFormState = {
  message?: string;
  fieldErrors?: Partial<Record<ExpenseFieldName, string[]>>;
};

export function normalizeExpenseValues(values: ExpenseFormValues) {
  return {
    type: values.type,
    date: new Date(values.date),
    amount: values.amount,
    description: values.description?.trim() ? values.description.trim() : null,
    carId: values.carId,
  };
}

export const expenseFilterSchema = z.object({
  carId: z.string().trim().optional(),
  type: z.nativeEnum(ExpenseType).optional(),
  dateFrom: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || !Number.isNaN(Date.parse(value)), "Некорректная начальная дата."),
  dateTo: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || !Number.isNaN(Date.parse(value)), "Некорректная конечная дата."),
});

export type ExpenseFilters = z.infer<typeof expenseFilterSchema>;

function getSingleQueryValue(value: unknown) {
  const normalizedValue = Array.isArray(value) ? value[0] : value;

  if (typeof normalizedValue !== "string") {
    return undefined;
  }

  const trimmedValue = normalizedValue.trim();
  return trimmedValue.length > 0 ? trimmedValue : undefined;
}

function getValidDateQueryValue(value: unknown) {
  const dateValue = getSingleQueryValue(value);

  if (!dateValue || Number.isNaN(Date.parse(dateValue))) {
    return undefined;
  }

  return dateValue;
}

export function parseExpenseFilters(input: Record<string, unknown>): ExpenseFilters {
  const rawType = getSingleQueryValue(input.type);
  const normalizedFilters = {
    carId: getSingleQueryValue(input.carId),
    type: rawType && expenseTypeValues.has(rawType) ? (rawType as ExpenseType) : undefined,
    dateFrom: getValidDateQueryValue(input.dateFrom),
    dateTo: getValidDateQueryValue(input.dateTo),
  };

  const parsedFilters = expenseFilterSchema.safeParse(normalizedFilters);
  return parsedFilters.success ? parsedFilters.data : {};
}
