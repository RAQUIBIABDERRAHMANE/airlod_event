import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const participants = await prisma.participant.findMany({
      orderBy: { createdAt: "desc" },
    });

    // Helper to escape CSV values
    const escapeCsv = (str: string | null | undefined) => {
      if (!str) return '""';
      const escaped = str.replace(/"/g, '""');
      return `"${escaped}"`;
    };

    const headers = [
      "N° Billet",
      "Nom Complet",
      "Adresse E-mail",
      "Classe",
      "Statut",
      "Date d'inscription",
    ];

    const rows = participants.map((p) => [
      escapeCsv(p.ticketNumber),
      escapeCsv(p.fullName),
      escapeCsv(p.email),
      escapeCsv(p.stagiaireClass),
      escapeCsv(p.status),
      escapeCsv(new Date(p.createdAt).toLocaleString("fr-FR")),
    ]);

    // Prepend UTF-8 BOM so Excel on Windows recognizes UTF-8 accents correctly
    const bom = "\uFEFF";
    const csvContent = bom + [headers.join(";"), ...rows.map((r) => r.join(";"))].join("\r\n");

    const dateStr = new Date().toISOString().split("T")[0];
    const filename = `OFPPT_Participants_Entrepreneuriat_${dateStr}.csv`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Export CSV error:", error);
    return NextResponse.json({ error: "Erreur lors de l'exportation." }, { status: 500 });
  }
}
