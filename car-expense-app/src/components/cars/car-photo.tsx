import { CarFront } from "lucide-react";

import { cn } from "@/lib/utils";

type CarPhotoProps = {
  photoUrl?: string | null;
  title: string;
  className?: string;
};

export function CarPhoto({ photoUrl, title, className }: CarPhotoProps) {
  if (photoUrl) {
    return (
      <div className={cn("overflow-hidden rounded-[28px] bg-slate-100", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt={title}
          className="h-full w-full object-cover"
          loading="lazy"
          src={photoUrl}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[28px] bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.18),_transparent_32%),linear-gradient(135deg,#24334d_0%,#3c4b68_48%,#e2e8f0_100%)]",
        className,
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.06),transparent_60%)]" />
      <div className="relative flex h-full w-full flex-col items-start justify-between p-6 text-white">
        <span className="rounded-full bg-white/14 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
          Профиль автомобиля
        </span>
        <div className="space-y-3">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-white/16 backdrop-blur-sm">
            <CarFront className="size-7" />
          </div>
          <div>
            <p className="text-lg font-semibold">{title}</p>
            <p className="text-sm text-white/75">Фото не добавлено</p>
          </div>
        </div>
      </div>
    </div>
  );
}
