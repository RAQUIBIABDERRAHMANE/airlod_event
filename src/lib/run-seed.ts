import { ensureInitialSeed } from "./seed";
import prisma from "./prisma";

async function main() {
  console.log("Running seed script...");
  await ensureInitialSeed();
  console.log("Seed completed successfully.");
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("Error in seed script:", e);
  process.exit(1);
});
