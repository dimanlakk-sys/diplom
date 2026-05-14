"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ModalProps = {
  trigger: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
  panelClassName?: string;
  triggerClassName?: string;
};

export function Modal({
  trigger,
  title,
  description,
  children,
  panelClassName,
  triggerClassName,
}: ModalProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open]);

  return (
    <>
      <button
        className={cn("text-left", triggerClassName)}
        type="button"
        onClick={() => setOpen(true)}
      >
        {trigger}
      </button>

      {open
        ? createPortal(
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
              <button
                aria-label="Закрыть модальное окно"
                className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
                type="button"
                onClick={() => setOpen(false)}
              />

              <div
                className={cn(
                  "relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_30px_90px_-35px_rgba(15,23,42,0.45)] md:p-8",
                  panelClassName,
                )}
              >
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <h2 className="text-2xl font-semibold tracking-tight text-slate-950">{title}</h2>
                    {description ? (
                      <p className="max-w-2xl text-sm leading-7 text-slate-600">{description}</p>
                    ) : null}
                  </div>

                  <Button size="icon-sm" variant="ghost" onClick={() => setOpen(false)}>
                    <X className="size-4" />
                  </Button>
                </div>

                {children}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
