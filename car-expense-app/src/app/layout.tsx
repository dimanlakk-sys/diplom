import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

import { Providers } from "@/app/providers";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Учет эксплуатационных расходов автомобиля",
  description:
    "Русскоязычное веб-приложение для учета автомобилей, расходов, отчетов и напоминаний.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#f3f5f9] text-slate-900">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
