import { PrismaClient } from "../../generated/prisma/index.js";
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";



export const Prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"] }),
});
