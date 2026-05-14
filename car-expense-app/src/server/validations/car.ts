import { z } from "zod";

const photoUrlSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (value) => !value || /^https?:\/\/.+/i.test(value),
    "Укажите корректную ссылку на фото, начинающуюся с http:// или https://.",
  );

export const carFormSchema = z.object({
  brand: z
    .string()
    .trim()
    .min(2, "Укажите марку автомобиля.")
    .max(50, "Марка не должна превышать 50 символов."),
  model: z
    .string()
    .trim()
    .min(1, "Укажите модель автомобиля.")
    .max(50, "Модель не должна превышать 50 символов."),
  year: z.coerce
    .number()
    .int("Год выпуска должен быть целым числом.")
    .min(1950, "Укажите корректный год выпуска.")
    .max(new Date().getFullYear() + 1, "Год выпуска не должен быть из будущего."),
  photoUrl: photoUrlSchema,
  vin: z
    .string()
    .trim()
    .max(17, "VIN не должен превышать 17 символов.")
    .optional()
    .or(z.literal("")),
  plateNumber: z
    .string()
    .trim()
    .max(20, "Государственный номер не должен превышать 20 символов.")
    .optional()
    .or(z.literal("")),
});

export type CarFormValues = z.infer<typeof carFormSchema>;
export type CarFieldName = keyof CarFormValues;

export type CarFormState = {
  message?: string;
  fieldErrors?: Partial<Record<CarFieldName, string[]>>;
};

export function normalizeCarValues(values: CarFormValues) {
  return {
    brand: values.brand.trim(),
    model: values.model.trim(),
    year: values.year,
    photoUrl: values.photoUrl?.trim() ? values.photoUrl.trim() : null,
    vin: values.vin?.trim() ? values.vin.trim().toUpperCase() : null,
    plateNumber: values.plateNumber?.trim()
      ? values.plateNumber.trim().toUpperCase()
      : null,
  };
}
