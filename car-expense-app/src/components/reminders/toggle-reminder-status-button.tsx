"use client";

import { useTransition } from "react";

import { Button } from "@/components/ui/button";

type ToggleReminderStatusButtonProps = {
  action: () => Promise<void>;
  isCompleted: boolean;
};

export function ToggleReminderStatusButton({
  action,
  isCompleted,
}: ToggleReminderStatusButtonProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      className="rounded-2xl"
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          await action();
        });
      }}
      type="button"
      variant="secondary"
    >
      {isPending
        ? "Обновление..."
        : isCompleted
          ? "Вернуть в активные"
          : "Отметить выполненным"}
    </Button>
  );
}
