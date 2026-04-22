import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";
import { authOptions } from "@/lib/auth";

export default async function LoginPage() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.18),transparent_34%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_100%)] px-4 py-16">
      <AuthCard
        description="Войдите в систему, чтобы продолжить работу с автомобилями, расходами, отчетами и напоминаниями."
        footerHref="/register"
        footerLinkLabel="Регистрация"
        footerText="Еще нет аккаунта?"
        title="С возвращением"
      >
        <LoginForm />
      </AuthCard>
    </main>
  );
}
