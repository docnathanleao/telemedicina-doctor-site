import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  JWT_SECRET: z.string(),
});

// The notification module expects this to be uppercase.
export const ENV = envSchema.parse(process.env);
