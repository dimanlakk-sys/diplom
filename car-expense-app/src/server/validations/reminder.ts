import { ReminderType } from "@prisma/client";
import { z } from "zod";

export const reminderTypeOptions = [
  { value: ReminderType.MAINTENANCE, label: "Техническое обслуживание" },
  { value: ReminderType.INSURANCE, label: "Страхование" },
  { value: ReminderType.TAX, label: "Налог" },
  { value: ReminderType.OTHER, label: "Другое" },
] as const;

const reminderTypeLabelMap = new Map(
  reminderTypeOptions.map((option) => [option.value, option.label]),
);

export function getReminderTypeLabel(type: ReminderType) {
  return reminderTypeLabelMap.get(type) ?? type;
}

export const reminderFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Введите название напоминания.")
    .max(120, "Название не должно превышать 120 символов."),
  type: z.nativeEnum(ReminderType, {
    error: "Выберите тип напоминания.",
  }),
  dueDate: z
    .string()
    .trim()
    .min(1, "Выберите дату напоминания.")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Введите корректную дату."),
  isCompleted: z.boolean(),
  notifyByEmail: z.boolean(),
  carId: z.string().trim().min(1, "Выберите автомобиль."),
});

export type ReminderFormValues = z.infer<typeof reminderFormSchema>;
export type ReminderFieldName = keyof ReminderFormValues;

export type ReminderFormState = {
  message?: string;
  fieldErrors?: Partial<Record<ReminderFieldName, string[]>>;
};

export function normalizeReminderValues(values: ReminderFormValues) {
  return {
    title: values.title.trim(),
    type: values.type,
    dueDate: new Date(values.dueDate),
    isCompleted: values.isCompleted,
    notifyByEmail: values.notifyByEmail,
    carId: values.carId,
  };
}
