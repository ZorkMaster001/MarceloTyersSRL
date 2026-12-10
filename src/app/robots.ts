import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";

/* Totul e public; crawlerele AI (ChatGPT, Claude, Perplexity, Gemini…) sunt binevenite,
   ca firma să apară și în răspunsurile asistenților AI. */
const AI_BOTS = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User",
  "ClaudeBot", "Claude-SearchBot", "Claude-User",
  "PerplexityBot", "Perplexity-User",
  "Google-Extended", "Applebot-Extended", "Bingbot", "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: AI_BOTS, allow: "/" },
    ],
    sitemap: abs("/sitemap.xml"),
    host: abs("/"),
  };
}
