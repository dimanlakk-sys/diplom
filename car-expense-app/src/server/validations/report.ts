import { z } from "zod";

export const reportPeriodSchema = z.enum(["month", "quarter", "year", "custom"]);

export const reportFiltersSchema = z.object({
  period: reportPeriodSchema.default("month"),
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

export type ReportPeriod = z.infer<typeof reportPeriodSchema>;
export type ReportFilters = z.infer<typeof reportFiltersSchema>;
