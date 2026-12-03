import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { EventSettingSchema } from "@/lib/types";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const setting = await prisma.eventSetting.findUnique({
      where: { id: "default" },
    });

    return NextResponse.json({ setting });
  } catch (error) {
    console.error("Get settings error:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await req.json();
    const parse = EventSettingSchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json({ error: "Données de configuration invalides." }, { status: 400 });
    }

    const data = parse.data;

    const updated = await prisma.eventSetting.upsert({
      where: { id: "default" },
      create: {
        id: "default",
        ...data,
      },
      update: {
        ...data,
      },
    });

    return NextResponse.json({ success: true, setting: updated });
  } catch (error) {
    console.error("Update settings error:", error);
    return NextResponse.json({ error: "Erreur lors de la mise à jour des paramètres." }, { status: 500 });
  }
}
