import { z } from "zod";

export const profileNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Имя должно содержать минимум 2 символа.")
    .max(60, "Имя не должно превышать 60 символов."),
});

export const profilePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(6, "Введите текущий пароль.")
      .max(100, "Пароль слишком длинный."),
    newPassword: z
      .string()
      .min(6, "Новый пароль должен содержать минимум 6 символов.")
      .max(100, "Пароль слишком длинный."),
    confirmPassword: z
      .string()
      .min(6, "Подтвердите новый пароль.")
      .max(100, "Пароль слишком длинный."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Подтверждение пароля не совпадает.",
    path: ["confirmPassword"],
  })
  .refine((values) => values.currentPassword !== values.newPassword, {
    message: "Новый пароль должен отличаться от текущего.",
    path: ["newPassword"],
  });

export type ProfileNameValues = z.infer<typeof profileNameSchema>;
export type ProfilePasswordValues = z.infer<typeof profilePasswordSchema>;

export type ProfileNameFieldName = keyof ProfileNameValues;
export type ProfilePasswordFieldName = keyof ProfilePasswordValues;

export type ProfileNameFormState = {
  message?: string;
  success?: boolean;
  fieldErrors?: Partial<Record<ProfileNameFieldName, string[]>>;
};

export type ProfilePasswordFormState = {
  message?: string;
  success?: boolean;
  fieldErrors?: Partial<Record<ProfilePasswordFieldName, string[]>>;
};
