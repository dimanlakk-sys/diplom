"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import { updateProfilePassword } from "@/server/actions/profile";
import type { ProfilePasswordFormState } from "@/server/validations/profile";

const initialState: ProfilePasswordFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button className="h-11 rounded-2xl" disabled={pending} type="submit">
      {pending ? "Сохранение..." : "Сменить пароль"}
    </Button>
  );
}

function FieldError({ error }: { error?: string[] }) {
  if (!error?.length) {
    return null;
  }

  return <p className="text-sm text-red-600">{error[0]}</p>;
}

export function ProfilePasswordForm() {
  const [state, formAction] = useActionState(updateProfilePassword, initialState);

  return (
    <section className="surface-card p-6 md:p-7">
      <div className="mb-6 space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
          Смена пароля
        </h2>
        <p className="text-sm leading-7 text-slate-600">
          Для безопасности введите текущий пароль и укажите новый.
        </p>
      </div>

      <form action={formAction} className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-800" htmlFor="currentPassword">
            Текущий пароль
          </label>
          <input
            className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
            id="currentPassword"
            name="currentPassword"
            required
            type="password"
          />
          <FieldError error={state.fieldErrors?.currentPassword} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-800" htmlFor="newPassword">
            Новый пароль
          </label>
          <input
            className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
            id="newPassword"
            name="newPassword"
            required
            type="password"
          />
          <FieldError error={state.fieldErrors?.newPassword} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-800" htmlFor="confirmPassword">
            Подтверждение нового пароля
          </label>
          <input
            className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
            id="confirmPassword"
            name="confirmPassword"
            required
            type="password"
          />
          <FieldError error={state.fieldErrors?.confirmPassword} />
        </div>

        {state.message ? (
          <p className={`text-sm ${state.success ? "text-emerald-600" : "text-red-600"}`}>
            {state.message}
          </p>
        ) : null}

        <SubmitButton />
      </form>
    </section>
  );
}
