import { PrismaClient } from "@prisma/client";

if (!process.env.DATABASE_URL) process.env.DATABASE_URL = "file:../data/clothin.db";

const slot = "__clothinPrisma";

function live() {
  const bag = globalThis as typeof globalThis & { [slot]?: PrismaClient };
  if (!bag[slot]) bag[slot] = new PrismaClient();
  return bag[slot];
}

export const prisma = live();
