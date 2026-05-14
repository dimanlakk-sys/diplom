import { AppShell } from "@/components/layout/app-shell";
import { SamaraServicesMap } from "@/components/map/samara-services-map";
import { requireUserId } from "@/lib/auth-helpers";

export default async function MapPage() {
  await requireUserId();

  return (
    <AppShell
      currentSection="map"
      description="Интерактивная карта автосервисов Самары с фильтрами по типам услуг и списком найденных организаций."
      eyebrow="Сервисы"
      title="Карта автосервисов"
    >
      <SamaraServicesMap />
    </AppShell>
  );
}
