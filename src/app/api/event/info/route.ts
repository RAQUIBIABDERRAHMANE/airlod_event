import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ensureInitialSeed } from "@/lib/seed";

export async function GET() {
  try {
    // Ensure initial seed runs at least once
    await ensureInitialSeed();

    const [setting, totalRegistered] = await Promise.all([
      prisma.eventSetting.findUnique({ where: { id: "default" } }),
      prisma.participant.count(),
    ]);

    const maxCapacity = setting?.maxCapacity ?? 250;
    const remainingSpots = Math.max(0, maxCapacity - totalRegistered);

    return NextResponse.json({
      title: setting?.title ?? "L'ENTREPRENEURIAT DES JEUNES",
      subtitle: setting?.subtitle ?? "Innover • Entreprendre • Réussir",
      eventDate: setting?.eventDate ?? "Vendredi 4 Novembre",
      eventTime: setting?.eventTime ?? "09h00",
      location: setting?.location ?? "Salle de Conférence – OFPPT",
      maxCapacity,
      registeredCount: totalRegistered,
      remainingSpots,
      isRegistrationOpen: (setting?.isRegistrationOpen ?? true) && remainingSpots > 0,
    });
  } catch (error) {
    console.error("Error fetching event info:", error);
    return NextResponse.json(
      { error: "Impossible de récupérer les informations de l'événement." },
      { status: 500 }
    );
  }
}
