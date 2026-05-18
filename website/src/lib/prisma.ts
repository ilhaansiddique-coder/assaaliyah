import { PrismaClient } from "@prisma/client";

// One PrismaClient per process. In dev, Next.js hot-reload re-evaluates
// modules, so cache the client on globalThis to avoid exhausting Neon's
// connection pool with a new client on every reload.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
