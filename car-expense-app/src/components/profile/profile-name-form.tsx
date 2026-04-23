"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import { updateProfileName } from "@/server/actions/profile";
import type { ProfileNameFormState } from "@/server/validations/profile";

const initialState: ProfileNameFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button className="h-11 rounded-2xl" disabled={pending} type="submit">
      {pending ? "Сохранение..." : "Сохранить имя"}
    </Button>
  );
}

function FieldError({ error }: { error?: string[] }) {
  if (!error?.length) {
    return null;
  }

  return <p className="text-sm text-red-600">{error[0]}</p>;
}

export function ProfileNameForm({ name }: { name: string }) {
  const [state, formAction] = useActionState(updateProfileName, initialState);

  return (
    <section className="surface-card p-6 md:p-7">
      <div className="mb-6 space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
          Данные пользователя
        </h2>
        <p className="text-sm leading-7 text-slate-600">
          Обновите имя, которое отображается в вашем профиле и на внутренних страницах.
        </p>
      </div>

      <form action={formAction} className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-800" htmlFor="name">
            Имя пользователя
          </label>
          <input
            className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
            defaultValue={name}
            id="name"
            name="name"
            placeholder="Введите имя"
            required
            type="text"
          />
          <FieldError error={state.fieldErrors?.name} />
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
