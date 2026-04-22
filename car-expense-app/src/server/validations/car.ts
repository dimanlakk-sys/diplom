import { z } from "zod";

const currentYear = new Date().getFullYear();

export const carFormSchema = z.object({
  brand: z.string().trim().min(1, "Укажите марку автомобиля.").max(50, "Марка слишком длинная."),
  model: z.string().trim().min(1, "Укажите модель автомобиля.").max(50, "Название модели слишком длинное."),
  year: z
    .string()
    .trim()
    .min(1, "Укажите год выпуска.")
    .transform((value) => Number(value))
    .pipe(
      z
        .number()
        .int("Год должен быть целым числом.")
        .min(1900, "Год выпуска не может быть раньше 1900.")
        .max(currentYear + 1, `Год выпуска не может быть позже ${currentYear + 1}.`),
    ),
  vin: z
    .string()
    .trim()
    .max(17, "VIN должен содержать не более 17 символов.")
    .optional()
    .or(z.literal("")),
  plateNumber: z
    .string()
    .trim()
    .max(20, "Номер слишком длинный.")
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
    vin: values.vin?.trim() ? values.vin.trim().toUpperCase() : null,
    plateNumber: values.plateNumber?.trim() ? values.plateNumber.trim().toUpperCase() : null,
  };
}
