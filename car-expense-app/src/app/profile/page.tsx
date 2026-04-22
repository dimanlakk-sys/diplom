import { AppShell } from "@/components/layout/app-shell";
import { ProfileNameForm } from "@/components/profile/profile-name-form";
import { ProfilePasswordForm } from "@/components/profile/profile-password-form";
import { requireUserId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";

export default async function ProfilePage() {
  const userId = await requireUserId();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      createdAt: true,
    },
  });

  if (!user) {
    return null;
  }

  return (
    <AppShell
      currentSection="profile"
      description="Здесь можно просмотреть данные учетной записи и обновить имя или пароль пользователя."
      eyebrow="Профиль"
      title="Настройки пользователя"
    >
      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
            Имя пользователя
          </p>
          <p className="mt-3 text-2xl font-semibold text-slate-950">
            {user.name ?? "Не указано"}
          </p>
        </article>

        <article className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
            Email
          </p>
          <p className="mt-3 text-xl font-semibold text-slate-950">{user.email}</p>
        </article>

        <article className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
            Дата регистрации
          </p>
          <p className="mt-3 text-2xl font-semibold text-slate-950">
            {user.createdAt.toLocaleDateString("ru-RU")}
          </p>
        </article>
      </section>

      <div className="grid gap-8 xl:grid-cols-2">
        <ProfileNameForm name={user.name ?? ""} />
        <ProfilePasswordForm />
      </div>
    </AppShell>
  );
}
