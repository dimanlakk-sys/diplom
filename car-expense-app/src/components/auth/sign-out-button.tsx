"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

export function SignOutButton() {
  return (
    <Button
      className="w-full justify-center rounded-2xl"
      onClick={() => signOut({ callbackUrl: "/login" })}
      size="lg"
      type="button"
      variant="outline"
    >
      <LogOut className="size-4" />
      Выйти
    </Button>
  );
}
