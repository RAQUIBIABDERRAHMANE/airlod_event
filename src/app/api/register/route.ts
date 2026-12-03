import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { RegistrationSchema } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. Validate incoming data
    const parseResult = RegistrationSchema.safeParse(body);
    if (!parseResult.success) {
      const issues = parseResult.error.flatten().fieldErrors;
      const firstErrorMessage = Object.values(issues)[0]?.[0] || "Données invalides.";
      return NextResponse.json(
        { error: firstErrorMessage, errors: issues },
        { status: 400 }
      );
    }

    const { fullName, email, stagiaireClass } = parseResult.data;
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedClass = stagiaireClass.trim().toUpperCase();

    // 2. Check Event Settings (capacity and status)
    const setting = await prisma.eventSetting.findUnique({
      where: { id: "default" },
    });

    if (setting && !setting.isRegistrationOpen) {
      return NextResponse.json(
        { error: "Les inscriptions à cet événement sont actuellement clôturées." },
        { status: 400 }
      );
    }

    const totalCount = await prisma.participant.count();
    if (setting && totalCount >= setting.maxCapacity) {
      return NextResponse.json(
        { error: "La capacité maximale de la salle a été atteinte. Les inscriptions sont closes." },
        { status: 400 }
      );
    }

    // 3. Prevent duplicate registrations based on email
    const existing = await prisma.participant.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return NextResponse.json(
        {
          error:
            "Cette adresse e-mail est déjà inscrite à la conférence. Chaque participant ne peut s'inscrire qu'une seule fois.",
          alreadyRegistered: true,
          ticketNumber: existing.ticketNumber,
        },
        { status: 409 }
      );
    }

    // 4. Generate unique ticket number: OFPPT-2026-XXXX-YYY
    const nextNumber = totalCount + 1;
    const padded = String(nextNumber).padStart(4, "0");
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const ticketNumber = `OFPPT-2026-${padded}-${randomSuffix}`;

    // 5. Create participant in database
    const participant = await prisma.participant.create({
      data: {
        ticketNumber,
        fullName: fullName.trim(),
        email: normalizedEmail,
        stagiaireClass: normalizedClass,
        status: "CONFIRMED",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Votre inscription a été enregistrée avec succès !",
        participant: {
          id: participant.id,
          ticketNumber: participant.ticketNumber,
          fullName: participant.fullName,
          email: participant.email,
          stagiaireClass: participant.stagiaireClass,
          status: participant.status,
          createdAt: participant.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating registration:", error);
    return NextResponse.json(
      { error: "Une erreur interne est survenue lors de l'enregistrement. Veuillez réessayer." },
      { status: 500 }
    );
  }
}
