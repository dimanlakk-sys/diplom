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
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,#fde68a,transparent_35%),linear-gradient(180deg,#fff7ed_0%,#f8fafc_100%)] px-4 py-16">
      <AuthCard
        title="Создание аккаунта"
        description="Зарегистрируйте нового пользователя, чтобы начать учет расходов автомобиля."
        footerText="Уже есть аккаунт?"
        footerLinkLabel="Войти"
        footerHref="/login"
      >
        <RegisterForm />
      </AuthCard>
    </main>
  );
}
