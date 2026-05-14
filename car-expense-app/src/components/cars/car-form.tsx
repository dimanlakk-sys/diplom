"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CarFormState } from "@/server/validations/car";

type CarFormProps = {
  action: (state: CarFormState, formData: FormData) => Promise<CarFormState>;
  submitLabel: string;
  title: string;
  description: string;
  initialValues?: {
    brand?: string;
    model?: string;
    year?: number;
    photoUrl?: string | null;
    vin?: string | null;
    plateNumber?: string | null;
  };
  cancelHref?: string;
};

const initialState: CarFormState = {};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <Button className="h-11 rounded-2xl" disabled={pending} type="submit">
      {pending ? "Сохранение..." : label}
    </Button>
  );
}

function FieldError({ error }: { error?: string[] }) {
  if (!error?.length) {
    return null;
  }

  return <p className="text-sm text-red-600">{error[0]}</p>;
}

export function CarForm({
  action,
  submitLabel,
  title,
  description,
  initialValues,
  cancelHref,
}: CarFormProps) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <div className="surface-card p-6">
      <div className="mb-6 space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-950">{title}</h2>
        <p className="text-sm leading-6 text-slate-600">{description}</p>
      </div>

      <form action={formAction} className="space-y-5">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-800" htmlFor="brand">
              Марка
            </label>
            <input
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
              defaultValue={initialValues?.brand ?? ""}
              id="brand"
              name="brand"
              placeholder="Toyota"
              required
              type="text"
            />
            <FieldError error={state.fieldErrors?.brand} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-800" htmlFor="model">
              Модель
            </label>
            <input
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
              defaultValue={initialValues?.model ?? ""}
              id="model"
              name="model"
              placeholder="Camry"
              required
              type="text"
            />
            <FieldError error={state.fieldErrors?.model} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-800" htmlFor="year">
              Год выпуска
            </label>
            <input
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
              defaultValue={initialValues?.year ?? ""}
              id="year"
              name="year"
              placeholder="2020"
              required
              type="number"
            />
            <FieldError error={state.fieldErrors?.year} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-800" htmlFor="photoUrl">
              Фото автомобиля
            </label>
            <input
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
              defaultValue={initialValues?.photoUrl ?? ""}
              id="photoUrl"
              name="photoUrl"
              placeholder="https://example.com/car.jpg"
              type="url"
            />
            <p className="text-xs leading-5 text-slate-500">
              Можно указать ссылку на изображение. Если поле пустое, будет показан аккуратный
              плейсхолдер.
            </p>
            <FieldError error={state.fieldErrors?.photoUrl} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-800" htmlFor="vin">
              VIN
            </label>
            <input
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm uppercase outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
              defaultValue={initialValues?.vin ?? ""}
              id="vin"
              name="vin"
              placeholder="Необязательно"
              type="text"
            />
            <FieldError error={state.fieldErrors?.vin} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-800" htmlFor="plateNumber">
              Государственный номер
            </label>
            <input
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm uppercase outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
              defaultValue={initialValues?.plateNumber ?? ""}
              id="plateNumber"
              name="plateNumber"
              placeholder="Необязательно"
              type="text"
            />
            <FieldError error={state.fieldErrors?.plateNumber} />
          </div>
        </div>

        {state.message ? <p className="text-sm text-red-600">{state.message}</p> : null}

        <div className="flex flex-wrap gap-3">
          <SubmitButton label={submitLabel} />
          {cancelHref ? (
            <Link
              className={cn(
                buttonVariants({
                  variant: "outline",
                  className: "h-11 rounded-2xl",
                }),
              )}
              href={cancelHref}
            >
              Отмена
            </Link>
          ) : null}
        </div>
      </form>
    </div>
  );
}
