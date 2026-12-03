import prisma from "./prisma";
import { hashPassword } from "./auth";

export async function ensureInitialSeed() {
  try {
    // 1. Ensure default EventSetting exists
    const existingSetting = await prisma.eventSetting.findUnique({
      where: { id: "default" },
    });

    if (!existingSetting) {
      await prisma.eventSetting.create({
        data: {
          id: "default",
          title: "L'ENTREPRENEURIAT DES JEUNES",
          subtitle: "Innover • Entreprendre • Réussir",
          eventDate: "Vendredi 4 Novembre",
          eventTime: "09h00",
          location: "Salle de Conférence – OFPPT",
          maxCapacity: 250,
          isRegistrationOpen: true,
        },
      });
      console.log("✓ Event settings initialized");
    }

    // 2. Ensure default Admin account exists
    const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || "ofppt@ofppt.ma";
    const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || "ofppt@2026";

    const existingAdmin = await prisma.adminUser.findUnique({
      where: { email: adminEmail },
    });

    if (!existingAdmin) {
      const passwordHash = await hashPassword(adminPassword);
      await prisma.adminUser.create({
        data: {
          email: adminEmail,
          name: "Direction Générale OFPPT",
          passwordHash,
          mustChangePassword: true,
        },
      });
      console.log(`✓ Admin user created (${adminEmail}) with mustChangePassword=true`);
    }

    // 3. Seed realistic sample participants if database has 0 participants
    const participantsCount = await prisma.participant.count();
    if (participantsCount === 0) {
      const sampleParticipants = [
        {
          ticketNumber: "OFPPT-2026-0001",
          fullName: "Yassine Benali",
          email: "yassine.benali@ofppt-edu.ma",
          stagiaireClass: "DEVOWFS201",
          status: "CONFIRMED",
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
        {
          ticketNumber: "OFPPT-2026-0002",
          fullName: "Salma El Idrissi",
          email: "salma.idrissi@ofppt-edu.ma",
          stagiaireClass: "DEV101",
          status: "CONFIRMED",
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
        {
          ticketNumber: "OFPPT-2026-0003",
          fullName: "Hamza Cherkaoui",
          email: "hamza.cherkaoui@ofppt-edu.ma",
          stagiaireClass: "ID102",
          status: "PENDING",
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
        {
          ticketNumber: "OFPPT-2026-0004",
          fullName: "Amina Tazi",
          email: "amina.tazi@ofppt-edu.ma",
          stagiaireClass: "GE201",
          status: "CONFIRMED",
          createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
        },
        {
          ticketNumber: "OFPPT-2026-0005",
          fullName: "Mehdi Mansouri",
          email: "mehdi.mansouri@ofppt-edu.ma",
          stagiaireClass: "DEVOWFS201",
          status: "CONFIRMED",
          createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
        },
        {
          ticketNumber: "OFPPT-2026-0006",
          fullName: "Zineb Berrada",
          email: "zineb.berrada@ofppt-edu.ma",
          stagiaireClass: "DEV101",
          status: "CONFIRMED",
          createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
        },
      ];

      for (const p of sampleParticipants) {
        await prisma.participant.create({ data: p });
      }
      console.log(`✓ Seeded ${sampleParticipants.length} sample participants`);
    }
  } catch (error) {
    console.error("Error running seed initialization:", error);
  }
}
