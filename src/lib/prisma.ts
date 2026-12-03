import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const resolvedDatabaseUrl =
  process.env.AIRLOD_EVENT_DATABASE_URL_POOLED ||
  process.env.AIRLOD_EVENT_DATABASE_URL ||
  process.env.AIRLOD_EVENT_POSTGRES_URL ||
  process.env.AIRLOD_EVENT_PRISMA_DATABASE_URL ||
  process.env.DATABASE_URL;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedDatabaseUrl ? { datasources: { db: { url: resolvedDatabaseUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
