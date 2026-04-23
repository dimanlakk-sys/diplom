import type { ReactNode } from "react";
import Link from "next/link";

type AuthCardProps = {
  title: string;
  description: string;
  footerText: string;
  footerLinkLabel: string;
  footerHref: string;
  children: ReactNode;
};

export function AuthCard({
  title,
  description,
  footerText,
  footerLinkLabel,
  footerHref,
  children,
}: AuthCardProps) {
  return (
    <div className="surface-card w-full max-w-md p-8 md:p-10">
      <div className="mb-8 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
          Дипломный проект
        </p>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">{title}</h1>
          <p className="text-sm leading-7 text-slate-600">{description}</p>
        </div>
      </div>

      {children}

      <p className="mt-6 text-sm text-slate-600">
        {footerText}{" "}
        <Link className="font-semibold text-[#24334d] hover:underline" href={footerHref}>
          {footerLinkLabel}
        </Link>
      </p>
    </div>
  );
}
