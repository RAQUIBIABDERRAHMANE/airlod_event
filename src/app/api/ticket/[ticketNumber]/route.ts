import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ ticketNumber: string }> }
) {
  try {
    const { ticketNumber } = await params;

    if (!ticketNumber) {
      return NextResponse.json({ error: "Numéro de billet manquant." }, { status: 400 });
    }

    const [participant, setting] = await Promise.all([
      prisma.participant.findUnique({
        where: { ticketNumber },
        select: {
          id: true,
          ticketNumber: true,
          fullName: true,
          email: true,
          stagiaireClass: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.eventSetting.findUnique({ where: { id: "default" } }),
    ]);

    if (!participant) {
      return NextResponse.json({ error: "Billet introuvable." }, { status: 404 });
    }

    return NextResponse.json({
      participant,
      event: {
        title: setting?.title ?? "L'ENTREPRENEURIAT DES JEUNES",
        subtitle: setting?.subtitle ?? "Innover • Entreprendre • Réussir",
        date: setting?.eventDate ?? "Vendredi 4 Novembre",
        time: setting?.eventTime ?? "09h00",
        location: setting?.location ?? "Salle de Conférence – OFPPT",
      },
    });
  } catch (error) {
    console.error("Error fetching ticket:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
