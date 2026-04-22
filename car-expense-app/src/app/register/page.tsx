import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";
import { authOptions } from "@/lib/auth";

export default async function RegisterPage() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.18),transparent_34%),linear-gradient(180deg,#fff7ed_0%,#f8fafc_100%)] px-4 py-16">
      <AuthCard
        description="Создайте учетную запись, чтобы начать учет эксплуатационных расходов автомобиля."
        footerHref="/login"
        footerLinkLabel="Войти"
        footerText="Уже есть аккаунт?"
        title="Создание аккаунта"
      >
        <RegisterForm />
      </AuthCard>
    </main>
  );
}
