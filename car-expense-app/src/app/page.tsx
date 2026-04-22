import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { buttonVariants } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";
import { cn } from "@/lib/utils";

const advantages = [
  "Учет автомобилей и их основных характеристик",
  "Фиксация расходов с фильтрами и экспортом",
  "Отчеты, статистика и графики для демонстрации",
  "Напоминания о важных событиях по автомобилю",
];

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(251,191,36,0.18),transparent_24%),linear-gradient(180deg,#f8fafc_0%,#e0f2fe_100%)] px-4 py-16 md:py-20">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[2.5rem] border border-white/70 bg-white/92 p-8 shadow-[0_28px_100px_-48px_rgba(15,23,42,0.5)] backdrop-blur md:p-12">
          <div className="space-y-6">
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-slate-500">
              Дипломный проект
            </p>
            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 md:text-5xl">
                Веб-приложение для учета эксплуатационных расходов автомобиля
              </h1>
              <p className="max-w-2xl text-base leading-8 text-slate-600">
                Приложение помогает хранить данные об автомобилях, фиксировать расходы,
                строить отчеты, отслеживать напоминания и экспортировать данные для анализа.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {advantages.map((item) => (
                <article
                  key={item}
                  className="rounded-3xl border border-slate-200 bg-slate-50/80 px-5 py-4 text-sm leading-6 text-slate-700"
                >
                  {item}
                </article>
              ))}
            </div>
          </div>
        </section>

        <aside className="rounded-[2.5rem] border border-white/70 bg-white/92 p-8 shadow-[0_28px_100px_-48px_rgba(15,23,42,0.5)] backdrop-blur md:p-10">
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-medium uppercase tracking-[0.28em] text-slate-500">
                Быстрый старт
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
                Вход в систему
              </h2>
              <p className="text-sm leading-7 text-slate-600">
                Авторизуйтесь или создайте новую учетную запись, чтобы перейти в рабочий кабинет.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <Link className={cn(buttonVariants({ className: "h-11 rounded-2xl" }))} href="/login">
                Войти
              </Link>
              <Link
                className={cn(
                  buttonVariants({
                    variant: "outline",
                    className: "h-11 rounded-2xl",
                  }),
                )}
                href="/register"
              >
                Создать аккаунт
              </Link>
            </div>

            <div className="rounded-3xl bg-slate-950 p-6 text-slate-100">
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-300">
                Для защиты
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-200">
                На демонстрации можно показать регистрацию, работу с автомобилями и расходами,
                статистику, напоминания и экспорт данных.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
