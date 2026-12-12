import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Read loosely so `prisma generate` (run on npm install) works on a fresh
    // clone before .env exists. Commands that touch the database still fail
    // clearly without it.
    url: process.env.DATABASE_URL ?? "",
  },
});
