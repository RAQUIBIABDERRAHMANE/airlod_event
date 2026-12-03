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
    const adminEmail = (process.env.ADMIN_DEFAULT_EMAIL || "ofppt@ofppt.ma").toLowerCase();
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
  } catch (error) {
    console.error("Error running seed initialization:", error);
  }
}
