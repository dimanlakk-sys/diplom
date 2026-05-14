"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const SAMARA_CENTER: [number, number] = [53.195878, 50.100202];

const serviceFilters = [
  { value: "autoservice", label: "Автосервис" },
  { value: "tire", label: "Шиномонтаж" },
  { value: "diagnostics", label: "Диагностика" },
  { value: "body", label: "Кузовной ремонт" },
] as const;

type ServiceFilter = (typeof serviceFilters)[number]["value"];

type AutoService = {
  id: string;
  name: string;
  address: string;
  description: string;
  hours: string;
  phone: string;
  site: string;
  categories: string[];
  coordinates: {
    lat: number;
    lon: number;
  };
};

type MapLike = {
  destroy: () => void;
  setCenter: (coordinates: [number, number], zoom?: number) => void;
  geoObjects: {
    add: (placemark: PlacemarkLike) => void;
    removeAll: () => void;
  };
};

type PlacemarkLike = {
  events: {
    add: (event: string, handler: () => void) => void;
  };
};

type YMapsApi = {
  ready: (callback: () => void) => void;
  Map: new (
    element: HTMLElement,
    state: {
      center: [number, number];
      zoom: number;
      controls?: string[];
    },
  ) => MapLike;
  Placemark: new (
    coordinates: [number, number],
    properties: Record<string, string>,
    options: Record<string, string>,
  ) => PlacemarkLike;
};

declare global {
  interface Window {
    ymaps?: YMapsApi;
  }
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function buildBalloonContent(service: AutoService) {
  const site = service.site
    ? `<p><a href="${escapeHtml(service.site)}" target="_blank" rel="noreferrer">Сайт организации</a></p>`
    : "";
  const phone = service.phone ? `<p>${escapeHtml(service.phone)}</p>` : "";

  return `
    <div style="max-width: 280px">
      <strong>${escapeHtml(service.name)}</strong>
      <p>${escapeHtml(service.address)}</p>
      <p>${escapeHtml(service.hours)}</p>
      ${phone}
      ${site}
    </div>
  `;
}

function loadYandexMaps(apiKey: string) {
  return new Promise<YMapsApi>((resolve, reject) => {
    if (window.ymaps) {
      window.ymaps.ready(() => resolve(window.ymaps as YMapsApi));
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      "script[data-yandex-maps-api]",
    );

    if (existingScript) {
      existingScript.addEventListener("load", () => {
        window.ymaps?.ready(() => resolve(window.ymaps as YMapsApi));
      });
      existingScript.addEventListener("error", () => reject(new Error("Yandex Maps load error")));
      return;
    }

    const script = document.createElement("script");
    script.src = `https://api-maps.yandex.ru/2.1/?apikey=${encodeURIComponent(apiKey)}&lang=ru_RU`;
    script.async = true;
    script.dataset.yandexMapsApi = "true";
    script.addEventListener("load", () => {
      window.ymaps?.ready(() => resolve(window.ymaps as YMapsApi));
    });
    script.addEventListener("error", () => reject(new Error("Yandex Maps load error")));
    document.head.appendChild(script);
  });
}

export function SamaraServicesMap() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLike | null>(null);
  const [category, setCategory] = useState<ServiceFilter>("autoservice");
  const [services, setServices] = useState<AutoService[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState("");

  const mapsApiKey = process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY;
  const selectedService = useMemo(
    () => services.find((service) => service.id === selectedServiceId) ?? services[0],
    [selectedServiceId, services],
  );

  useEffect(() => {
    let isMounted = true;

    async function loadServices() {
      setIsLoading(true);

      try {
        const response = await fetch(`/api/map/auto-services?category=${category}`);
        const data = (await response.json()) as {
          message?: string;
          services?: AutoService[];
        };

        if (!isMounted) {
          return;
        }

        setServices(data.services ?? []);
        setSelectedServiceId(data.services?.[0]?.id ?? null);
        setMessage(data.message ?? "");
      } catch {
        if (isMounted) {
          setServices([]);
          setMessage("Не удалось загрузить список автосервисов.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadServices();

    return () => {
      isMounted = false;
    };
  }, [category]);

  useEffect(() => {
    if (!mapsApiKey || !mapContainerRef.current || mapRef.current) {
      return;
    }

    let isMounted = true;

    loadYandexMaps(mapsApiKey)
      .then((ymaps) => {
        if (!isMounted || !mapContainerRef.current) {
          return;
        }

        mapRef.current = new ymaps.Map(mapContainerRef.current, {
          center: SAMARA_CENTER,
          zoom: 11,
          controls: ["zoomControl", "fullscreenControl"],
        });
      })
      .catch(() => {
        if (isMounted) {
          setMapError("Не удалось загрузить Яндекс Карту. Проверьте ключ API.");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [mapsApiKey]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !window.ymaps) {
      return;
    }

    map.geoObjects.removeAll();

    services.forEach((service) => {
      const coordinates: [number, number] = [service.coordinates.lat, service.coordinates.lon];
      const placemark = new window.ymaps!.Placemark(
        coordinates,
        {
          balloonContent: buildBalloonContent(service),
          hintContent: service.name,
        },
        {
          preset: "islands#blueAutoIcon",
        },
      );

      placemark.events.add("click", () => setSelectedServiceId(service.id));
      map.geoObjects.add(placemark);
    });

    if (selectedService) {
      map.setCenter([selectedService.coordinates.lat, selectedService.coordinates.lon], 12);
    } else {
      map.setCenter(SAMARA_CENTER, 11);
    }
  }, [services, selectedService]);

  useEffect(() => {
    return () => {
      mapRef.current?.destroy();
      mapRef.current = null;
    };
  }, []);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
      <section className="surface-card overflow-hidden">
        <div className="border-b border-slate-200 p-5 md:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
                Самара
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                Автосервисы рядом с городом
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-slate-600">
                На карте отображаются организации, найденные через поиск Яндекса по Самаре.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {serviceFilters.map((filter) => (
                <button
                  key={filter.value}
                  className={cn(
                    "rounded-2xl border px-4 py-2 text-sm font-medium transition",
                    filter.value === category
                      ? "border-[#24334d] bg-[#24334d] text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950",
                  )}
                  type="button"
                  onClick={() => setCategory(filter.value)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {!mapsApiKey ? (
          <div className="flex min-h-[520px] items-center justify-center bg-slate-50 p-8 text-center">
            <div className="max-w-xl space-y-3">
              <h3 className="text-xl font-semibold text-slate-950">Ключ Яндекс Карт не задан</h3>
              <p className="text-sm leading-7 text-slate-600">
                Добавьте `NEXT_PUBLIC_YANDEX_MAPS_API_KEY` в `.env`, чтобы карта отображалась в
                браузере.
              </p>
            </div>
          </div>
        ) : (
          <div className="relative min-h-[520px]">
            <div ref={mapContainerRef} className="h-[520px] w-full" />
            {mapError ? (
              <div className="absolute inset-x-6 top-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {mapError}
              </div>
            ) : null}
          </div>
        )}
      </section>

      <aside className="surface-card p-5 md:p-6">
        <div className="mb-5 space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-slate-500">
            Список организаций
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
            Найденные сервисы
          </h2>
          <p className="text-sm leading-7 text-slate-600">
            {isLoading ? "Загружаем данные..." : message}
          </p>
        </div>

        <div className="max-h-[620px] space-y-3 overflow-y-auto pr-1">
          {services.length === 0 && !isLoading ? (
            <div className="surface-soft p-6 text-center text-sm leading-7 text-slate-600">
              Организации не найдены или не настроен ключ поиска Яндекса.
            </div>
          ) : null}

          {services.map((service) => {
            const isSelected = service.id === selectedService?.id;

            return (
              <button
                key={service.id}
                className={cn(
                  "w-full rounded-[20px] border p-4 text-left transition",
                  isSelected
                    ? "border-[#24334d] bg-slate-50 shadow-[0_12px_24px_-20px_rgba(36,51,77,0.75)]"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                )}
                type="button"
                onClick={() => setSelectedServiceId(service.id)}
              >
                <h3 className="text-base font-semibold text-slate-950">{service.name}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{service.address}</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">{service.hours}</p>
                {service.phone ? (
                  <p className="mt-2 text-sm font-medium text-slate-700">{service.phone}</p>
                ) : null}
                {service.site ? (
                  <a
                    className="mt-3 inline-flex text-sm font-semibold text-[#24334d] hover:underline"
                    href={service.site}
                    rel="noreferrer"
                    target="_blank"
                    onClick={(event) => event.stopPropagation()}
                  >
                    Перейти на сайт
                  </a>
                ) : null}
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
