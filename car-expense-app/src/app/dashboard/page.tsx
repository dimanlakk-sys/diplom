import Link from "next/link";
import { getServerSession } from "next-auth";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { buttonVariants } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";
import { cn } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">
              Кабинет
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              Здравствуйте, {session?.user.name ?? session?.user.email}
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-600">
              Авторизация настроена. Модули автомобилей и расходов готовы к работе.
            </p>
          </div>

          <SignOutButton />
        </div>

        <section className="grid gap-4 md:grid-cols-2">
          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">Автомобили</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Откройте список автомобилей, добавьте новую машину, измените данные или
              удалите неактуальную запись.
            </p>
            <Link
              className={cn(buttonVariants({ className: "mt-4 rounded-2xl" }))}
              href="/cars"
            >
              Открыть модуль автомобилей
            </Link>
          </article>

          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">Расходы</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Учитывайте эксплуатационные расходы, связывайте их с автомобилями и
              фильтруйте список записей.
            </p>
            <Link
              className={cn(buttonVariants({ className: "mt-4 rounded-2xl" }))}
              href="/expenses"
            >
              Открыть модуль расходов
            </Link>
          </article>
        </section>
      </div>
    </main>
  );
}
