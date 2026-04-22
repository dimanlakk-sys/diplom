"use client";

import { signOut } from "next-auth/react";

import { Button } from "@/components/ui/button";

export function SignOutButton() {
  return (
    <Button
      className="rounded-2xl"
      variant="outline"
      onClick={() => signOut({ callbackUrl: "/login" })}
      type="button"
    >
      Выйти
    </Button>
  );
}
