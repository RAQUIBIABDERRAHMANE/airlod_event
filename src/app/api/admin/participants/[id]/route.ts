import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { id } = await params;
    const participant = await prisma.participant.findUnique({
      where: { id },
    });

    if (!participant) {
      return NextResponse.json({ error: "Participant introuvable." }, { status: 404 });
    }

    return NextResponse.json({ participant });
  } catch (error) {
    console.error("Get participant error:", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.participant.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Participant introuvable." }, { status: 404 });
    }

    // If changing email, check for uniqueness
    if (body.email && body.email.trim().toLowerCase() !== existing.email.toLowerCase()) {
      const emailConflict = await prisma.participant.findUnique({
        where: { email: body.email.trim().toLowerCase() },
      });
      if (emailConflict) {
        return NextResponse.json({ error: "Cette adresse e-mail est déjà utilisée." }, { status: 409 });
      }
    }

    const updated = await prisma.participant.update({
      where: { id },
      data: {
        fullName: body.fullName !== undefined ? body.fullName.trim() : existing.fullName,
        email: body.email !== undefined ? body.email.trim().toLowerCase() : existing.email,
        stagiaireClass:
          body.stagiaireClass !== undefined
            ? body.stagiaireClass.trim().toUpperCase()
            : existing.stagiaireClass,
        status: body.status !== undefined ? body.status : existing.status,
      },
    });

    return NextResponse.json({ success: true, participant: updated });
  } catch (error) {
    console.error("Update participant error:", error);
    return NextResponse.json({ error: "Erreur lors de la mise à jour." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { id } = await params;
    await prisma.participant.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Participant supprimé avec succès." });
  } catch (error) {
    console.error("Delete participant error:", error);
    return NextResponse.json({ error: "Erreur lors de la suppression." }, { status: 500 });
  }
}
