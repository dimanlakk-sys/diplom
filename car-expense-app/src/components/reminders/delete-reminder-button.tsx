"use client";

import { useTransition } from "react";

import { Button } from "@/components/ui/button";

type DeleteReminderButtonProps = {
  action: () => Promise<void>;
};

export function DeleteReminderButton({ action }: DeleteReminderButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    const isConfirmed = window.confirm("Удалить это напоминание?");

    if (!isConfirmed) {
      return;
    }

    startTransition(async () => {
      await action();
    });
  }

  return (
    <Button
      className="rounded-2xl"
      disabled={isPending}
      onClick={handleDelete}
      type="button"
      variant="destructive"
    >
      {isPending ? "Удаление..." : "Удалить"}
    </Button>
  );
}
