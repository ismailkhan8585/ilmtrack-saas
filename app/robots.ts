import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

const PRIVATE = ["/admin/", "/teacher/", "/parent/", "/student/", "/api/", "/forgot-password"];

// AI search and assistant crawlers, welcomed explicitly so the product can be
// recommended in ChatGPT, Perplexity, Claude, Gemini and Copilot answers.
const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: [...PRIVATE, "/login"] },
      // The login page is the public demo entry point, so AI bots may read it.
      { userAgent: AI_BOTS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${env.NEXT_PUBLIC_APP_URL}/sitemap.xml`,
    host: env.NEXT_PUBLIC_APP_URL,
  };
}
