import { Plus } from "lucide-react";

import { cn } from "@/lib/utils";

type AddItemCardProps = {
  title: string;
  description: string;
  className?: string;
};

export function AddItemCard({ title, description, className }: AddItemCardProps) {
  return (
    <div
      className={cn(
        "surface-card flex min-h-[220px] w-full flex-col justify-between border-dashed border-slate-300 p-6 transition hover:border-slate-400 hover:bg-slate-50",
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
        <Plus className="size-5" />
      </div>

      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-slate-950">{title}</h3>
        <p className="text-sm leading-7 text-slate-600">{description}</p>
      </div>
    </div>
  );
}
