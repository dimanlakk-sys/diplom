"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import {
  sendReminderEmailNotifications,
  type ReminderEmailNotificationState,
} from "@/server/actions/reminder-notifications";

const initialState: ReminderEmailNotificationState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button className="rounded-2xl" disabled={pending} type="submit" variant="outline">
      {pending ? "Отправка..." : "Отправить email-уведомления"}
    </Button>
  );
}

export function SendReminderEmailsButton() {
  const [state, formAction] = useActionState(
    sendReminderEmailNotifications,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-2">
      <SubmitButton />
      {state.message ? (
        <p
          className={`max-w-sm rounded-2xl border px-4 py-3 text-sm leading-6 ${
            state.success
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          {state.message}
        </p>
      ) : (
        <p className="max-w-sm text-sm leading-6 text-slate-500">
          Отправка запускается вручную и использует SMTP-настройки из файла .env.
        </p>
      )}
    </form>
  );
}
