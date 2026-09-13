import dns from "node:dns";
import { PrismaClient } from "@prisma/client";

// Neon (and some other hosted Postgres) hostnames resolve to IPv6 addresses that
// this environment cannot route. Node defaults to trying IPv6 first, which makes
// every connection attempt fail; forcing IPv4 first fixes it without touching the
// connection string itself.
dns.setDefaultResultOrder("ipv4first");

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
