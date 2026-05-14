"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { ExpenseType } from "@prisma/client";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  expenseTypeOptions,
  type ExpenseFormState,
} from "@/server/validations/expense";

type ExpenseFormProps = {
  action: (state: ExpenseFormState, formData: FormData) => Promise<ExpenseFormState>;
  cars: Array<{
    id: string;
    brand: string;
    model: string;
    year: number;
  }>;
  submitLabel: string;
  title: string;
  description: string;
  initialValues?: {
    type?: ExpenseType;
    date?: string;
    amount?: string;
    description?: string | null;
    carId?: string;
  };
  cancelHref?: string;
  lockCarSelection?: boolean;
  redirectTo?: string;
};

const initialState: ExpenseFormState = {};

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

export function ExpenseForm({
  action,
  cars,
  submitLabel,
  title,
  description,
  initialValues,
  cancelHref,
  lockCarSelection = false,
  redirectTo,
}: ExpenseFormProps) {
  const [state, formAction] = useActionState(action, initialState);
  const selectedCar = cars.find((car) => car.id === initialValues?.carId);

  return (
    <div className="surface-card p-6">
      <div className="mb-6 space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-950">{title}</h2>
        <p className="text-sm leading-6 text-slate-600">{description}</p>
      </div>

      <form action={formAction} className="space-y-5">
        {lockCarSelection && initialValues?.carId ? (
          <input name="carId" type="hidden" value={initialValues.carId} />
        ) : null}
        {redirectTo ? <input name="redirectTo" type="hidden" value={redirectTo} /> : null}

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-800" htmlFor="type">
              Тип расхода
            </label>
            <select
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
              defaultValue={initialValues?.type ?? ""}
              id="type"
              name="type"
              required
            >
              <option value="">Выберите тип</option>
              {expenseTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError error={state.fieldErrors?.type} />
          </div>

          {lockCarSelection ? (
            <div className="space-y-2">
              <span className="text-sm font-medium text-slate-800">Автомобиль</span>
              <div className="flex h-11 items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700">
                {selectedCar
                  ? `${selectedCar.brand} ${selectedCar.model} (${selectedCar.year})`
                  : "Автомобиль выбран автоматически"}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-800" htmlFor="carId">
                Автомобиль
              </label>
              <select
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
                defaultValue={initialValues?.carId ?? ""}
                id="carId"
                name="carId"
                required
              >
                <option value="">Выберите автомобиль</option>
                {cars.map((car) => (
                  <option key={car.id} value={car.id}>
                    {car.brand} {car.model} ({car.year})
                  </option>
                ))}
              </select>
              <FieldError error={state.fieldErrors?.carId} />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-800" htmlFor="date">
              Дата
            </label>
            <input
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
              defaultValue={initialValues?.date ?? ""}
              id="date"
              name="date"
              required
              type="date"
            />
            <FieldError error={state.fieldErrors?.date} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-800" htmlFor="amount">
              Сумма
            </label>
            <input
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
              defaultValue={initialValues?.amount ?? ""}
              id="amount"
              inputMode="decimal"
              name="amount"
              placeholder="1250.50"
              required
              type="text"
            />
            <FieldError error={state.fieldErrors?.amount} />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-800" htmlFor="description">
            Описание
          </label>
          <textarea
            className="min-h-28 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
            defaultValue={initialValues?.description ?? ""}
            id="description"
            name="description"
            placeholder="Необязательные подробности о расходе"
          />
          <FieldError error={state.fieldErrors?.description} />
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
