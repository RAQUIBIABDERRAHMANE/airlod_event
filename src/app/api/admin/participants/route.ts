import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { RegistrationSchema } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const stagiaireClass = searchParams.get("stagiaireClass")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get("limit") || "15", 10)));
    const skip = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { stagiaireClass: { contains: search, mode: "insensitive" } },
        { ticketNumber: { contains: search, mode: "insensitive" } },
      ];
    }

    if (stagiaireClass && stagiaireClass !== "ALL") {
      where.stagiaireClass = stagiaireClass;
    }

    if (status && status !== "ALL") {
      where.status = status;
    }

    const [participants, total, distinctClasses] = await Promise.all([
      prisma.participant.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.participant.count({ where }),
      prisma.participant.findMany({
        select: { stagiaireClass: true },
        distinct: ["stagiaireClass"],
        orderBy: { stagiaireClass: "asc" },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      participants,
      classes: distinctClasses.map((c) => c.stagiaireClass),
      total,
      page,
      limit,
      totalPages,
    });
  } catch (error) {
    console.error("List participants error:", error);
    return NextResponse.json({ error: "Erreur lors de la récupération des participants." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await req.json();
    const parse = RegistrationSchema.safeParse(body);
    if (!parse.success) {
      const msg = parse.error.issues[0]?.message || "Données invalides.";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const { fullName, email, stagiaireClass } = parse.data;
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedClass = stagiaireClass.trim().toUpperCase();

    const existing = await prisma.participant.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Un participant avec cet e-mail existe déjà." },
        { status: 409 }
      );
    }

    const total = await prisma.participant.count();
    const ticketNumber = `OFPPT-2026-${String(total + 1).padStart(4, "0")}-${Math.floor(100 + Math.random() * 900)}`;

    const participant = await prisma.participant.create({
      data: {
        ticketNumber,
        fullName: fullName.trim(),
        email: normalizedEmail,
        stagiaireClass: normalizedClass,
        status: body.status || "CONFIRMED",
      },
    });

    return NextResponse.json({ success: true, participant }, { status: 201 });
  } catch (error) {
    console.error("Add participant error:", error);
    return NextResponse.json({ error: "Erreur lors de l'ajout du participant." }, { status: 500 });
  }
}
