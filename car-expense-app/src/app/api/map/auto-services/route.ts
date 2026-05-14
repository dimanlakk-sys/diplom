import { NextResponse } from "next/server";

const SAMARA_CENTER = {
  lat: 53.195878,
  lon: 50.100202,
};

const serviceQueries = {
  autoservice: "автосервис Самара",
  tire: "шиномонтаж Самара",
  diagnostics: "диагностика автомобиля Самара",
  body: "кузовной ремонт Самара",
} as const;

type ServiceCategory = keyof typeof serviceQueries;

type YandexFeature = {
  geometry?: {
    coordinates?: [number, number];
  };
  properties?: {
    CompanyMetaData?: {
      name?: string;
      address?: string;
      url?: string;
      description?: string;
      Hours?: {
        text?: string;
      };
      Phones?: Array<{
        formatted?: string;
      }>;
      Categories?: Array<{
        name?: string;
      }>;
    };
  };
};

function isServiceCategory(value: string | null): value is ServiceCategory {
  return Boolean(value && value in serviceQueries);
}

export async function GET(request: Request) {
  const apiKey = process.env.YANDEX_MAPS_SEARCH_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      success: false,
      services: [],
      message:
        "Не задан YANDEX_MAPS_SEARCH_API_KEY. Добавьте ключ API поиска организаций Яндекса в .env.",
    });
  }

  const { searchParams } = new URL(request.url);
  const categoryParam = searchParams.get("category");
  const category = isServiceCategory(categoryParam) ? categoryParam : "autoservice";
  const query = serviceQueries[category];

  const yandexUrl = new URL("https://search-maps.yandex.ru/v1/");
  yandexUrl.searchParams.set("apikey", apiKey);
  yandexUrl.searchParams.set("text", query);
  yandexUrl.searchParams.set("type", "biz");
  yandexUrl.searchParams.set("lang", "ru_RU");
  yandexUrl.searchParams.set("ll", `${SAMARA_CENTER.lon},${SAMARA_CENTER.lat}`);
  yandexUrl.searchParams.set("spn", "0.45,0.25");
  yandexUrl.searchParams.set("results", "30");

  const response = await fetch(yandexUrl, {
    next: {
      revalidate: 60 * 60,
    },
  });

  if (!response.ok) {
    return NextResponse.json(
      {
        success: false,
        services: [],
        message:
          "Не удалось получить данные автосервисов от Яндекса. Проверьте ключ API и доступность сервиса.",
      },
      { status: response.status },
    );
  }

  const data = (await response.json()) as { features?: YandexFeature[] };

  const services = (data.features ?? [])
    .map((feature) => {
      const coordinates = feature.geometry?.coordinates;
      const metadata = feature.properties?.CompanyMetaData;

      if (!coordinates || !metadata?.name) {
        return null;
      }

      return {
        id: `${metadata.name}-${coordinates.join(",")}`,
        name: metadata.name,
        address: metadata.address ?? "Адрес не указан",
        description: metadata.description ?? "",
        hours: metadata.Hours?.text ?? "Режим работы не указан",
        phone: metadata.Phones?.[0]?.formatted ?? "",
        site: metadata.url ?? "",
        categories: metadata.Categories?.map((item) => item.name).filter(Boolean) ?? [],
        coordinates: {
          lat: coordinates[1],
          lon: coordinates[0],
        },
      };
    })
    .filter(Boolean);

  return NextResponse.json({
    success: true,
    category,
    checked: services.length,
    services,
    message:
      services.length > 0
        ? `Найдено организаций: ${services.length}.`
        : "Автосервисы по выбранному фильтру не найдены.",
  });
}
