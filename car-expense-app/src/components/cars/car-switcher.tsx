"use client";

import Link from "next/link";
import { Plus, ChevronsUpDown } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CarSwitcherProps = {
  cars: Array<{
    id: string;
    brand: string;
    model: string;
    year: number;
  }>;
  activeCarId?: string;
  addHref?: string;
};

export function CarSwitcher({ cars, activeCarId, addHref = "/cars" }: CarSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(carId: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (carId) {
      params.set("carId", carId);
    } else {
      params.delete("carId");
    }

    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <div className="relative min-w-[260px]">
        <ChevronsUpDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <select
          className="h-11 w-full appearance-none rounded-2xl border border-slate-200 bg-white px-4 pr-10 text-sm font-medium text-slate-800 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-sky-100"
          defaultValue={activeCarId ?? ""}
          onChange={(event) => handleChange(event.target.value)}
        >
          {cars.map((car) => (
            <option key={car.id} value={car.id}>
              {car.brand} {car.model} ({car.year})
            </option>
          ))}
        </select>
      </div>

      <Link
        className={cn(buttonVariants({ variant: "outline", className: "rounded-2xl" }))}
        href={addHref}
      >
        <Plus className="size-4" />
        Добавить автомобиль
      </Link>
    </div>
  );
}
