import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { buttonVariants } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";
import { cn } from "@/lib/utils";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,#bfdbfe,transparent_30%),radial-gradient(circle_at_bottom_right,#fde68a,transparent_25%),linear-gradient(180deg,#f8fafc_0%,#e2e8f0_100%)] px-4 py-20">
      <div className="w-full max-w-4xl rounded-[2rem] border border-white/60 bg-white/90 p-10 shadow-[0_30px_100px_-40px_rgba(15,23,42,0.45)] backdrop-blur">
        <div className="grid gap-10 md:grid-cols-[1.3fr_0.9fr] md:items-center">
          <div className="space-y-6">
            <p className="text-sm font-medium uppercase tracking-[0.26em] text-slate-500">
              Дипломный проект
            </p>
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 md:text-5xl">
              Учет эксплуатационных расходов автомобиля с безопасным доступом
            </h1>
            <p className="max-w-xl text-base leading-7 text-slate-600">
              Базовая авторизация уже настроена. Пользователь может зарегистрироваться,
              войти в систему и перейти в защищенный кабинет перед работой с
              автомобилями и расходами.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-slate-950">
                Начните с входа
              </h2>
              <p className="text-sm leading-6 text-slate-600">
                Создайте учетную запись или войдите в существующий аккаунт, чтобы
                продолжить работу.
              </p>
              <div className="flex flex-col gap-3">
                <Link
                  className={cn(buttonVariants({ className: "h-11 rounded-2xl" }))}
                  href="/login"
                >
                  Перейти ко входу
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
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
