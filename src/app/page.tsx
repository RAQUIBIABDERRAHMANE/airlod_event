import EventRegistrationForm from "@/components/EventRegistrationForm";
import prisma from "@/lib/prisma";
import { ensureInitialSeed } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureInitialSeed();

  const [setting, registeredCount] = await Promise.all([
    prisma.eventSetting.findUnique({ where: { id: "default" } }),
    prisma.participant.count(),
  ]);

  const title = setting?.title ?? "L'ENTREPRENEURIAT DES JEUNES";
  const subtitle = setting?.subtitle ?? "Innover • Entreprendre • Réussir";
  const eventDate = setting?.eventDate ?? "Vendredi 4 Novembre";
  const eventTime = setting?.eventTime ?? "09h00";
  const location = setting?.location ?? "Salle de Conférence – OFPPT";
  const maxCapacity = setting?.maxCapacity ?? 250;
  const isRegistrationOpen =
    (setting?.isRegistrationOpen ?? true) && registeredCount < maxCapacity;

  return (
    <EventRegistrationForm
      title={title}
      subtitle={subtitle}
      eventDate={eventDate}
      eventTime={eventTime}
      location={location}
      registeredCount={registeredCount}
      maxCapacity={maxCapacity}
      isRegistrationOpen={isRegistrationOpen}
    />
  );
}
