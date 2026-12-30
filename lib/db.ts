// lib/db.ts
import { PrismaClient } from "@/lib/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

// Set up the Postgres connection pool using the native driver
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)

// Recreate the cached client if Prisma was regenerated with new models during dev.
const cachedPrisma = globalForPrisma.prisma
const hasLatestModels = Boolean(cachedPrisma && "cmsDocument" in cachedPrisma)

// Pass the adapter directly into the new client constructor
export const db = hasLatestModels ? cachedPrisma! : new PrismaClient({ adapter })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db