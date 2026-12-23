import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  NEXTAUTH_SECRET: z.string().min(32),
  NEXTAUTH_URL: z.string().url(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  TWILIO_PHONE_NUMBER: z.string().optional(),
  RATE_LIMIT_SECRET: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z.string().default("IlmTrack"),
});

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  // Auth.js v5 reads AUTH_SECRET; accept it as the secret under either name.
  const parsed = envSchema.safeParse({
    ...process.env,
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
  });
  if (!parsed.success && process.env.NODE_ENV === "production") {
    throw new Error(`Invalid environment variables: ${parsed.error.message}`);
  }
  return parsed.success
    ? parsed.data
    : ({
        DATABASE_URL: process.env.DATABASE_URL ?? "postgresql://localhost:5432/ilmtrack",
        NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET ?? "development-secret-min-32-chars-long!!",
        NEXTAUTH_URL: process.env.NEXTAUTH_URL ?? "http://localhost:3000",
        NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
        NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME ?? "IlmTrack",
      } as Env);
}

export const env = validateEnv();
