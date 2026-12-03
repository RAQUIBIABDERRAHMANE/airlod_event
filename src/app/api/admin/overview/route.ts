import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7)); // Monday

    const [
      totalCount,
      todayCount,
      weekCount,
      confirmedCount,
      pendingCount,
      allParticipants,
      setting,
      recentParticipants,
    ] = await Promise.all([
      prisma.participant.count(),
      prisma.participant.count({
        where: { createdAt: { gte: startOfToday } },
      }),
      prisma.participant.count({
        where: { createdAt: { gte: startOfWeek } },
      }),
      prisma.participant.count({
        where: { status: "CONFIRMED" },
      }),
      prisma.participant.count({
        where: { status: "PENDING" },
      }),
      prisma.participant.findMany({
        select: { stagiaireClass: true, status: true, createdAt: true },
      }),
      prisma.eventSetting.findUnique({ where: { id: "default" } }),
      prisma.participant.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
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
    ]);

    const classMap: Record<string, number> = {};
    const statusMap: Record<string, number> = {};

    const statusLabels: Record<string, string> = {
      CONFIRMED: "Confirmé",
      ATTENDED: "Présent",
      PENDING: "En attente",
      CANCELLED: "Annulé",
    };

    allParticipants.forEach((p) => {
      const cls = p.stagiaireClass.trim().toUpperCase() || "NON DÉFINIE";
      classMap[cls] = (classMap[cls] || 0) + 1;
      const stLabel = statusLabels[p.status] || p.status;
      statusMap[stLabel] = (statusMap[stLabel] || 0) + 1;
    });

    const byClass = Object.entries(classMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const byStatus = Object.entries(statusMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const maxCapacity = setting?.maxCapacity ?? 250;
    const occupancyRate =
      totalCount > 0 ? Math.min(100, Math.round((totalCount / maxCapacity) * 100)) : 0;

    return NextResponse.json({
      stats: {
        total: totalCount,
        today: todayCount,
        thisWeek: weekCount,
        confirmed: confirmedCount,
        pending: pendingCount,
        maxCapacity,
        occupancyRate,
        isRegistrationOpen: setting?.isRegistrationOpen ?? true,
      },
      charts: {
        byClass,
        byStatus,
      },
      recent: recentParticipants,
    });
  } catch (error) {
    console.error("Overview stats error:", error);
    return NextResponse.json({ error: "Erreur lors du calcul des statistiques." }, { status: 500 });
  }
}
