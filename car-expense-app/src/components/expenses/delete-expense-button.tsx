"use client";

import { useTransition } from "react";

import { Button } from "@/components/ui/button";

type DeleteExpenseButtonProps = {
  action: () => Promise<void>;
};

export function DeleteExpenseButton({ action }: DeleteExpenseButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    const isConfirmed = window.confirm("Удалить этот расход?");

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
