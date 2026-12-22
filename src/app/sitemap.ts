import type { MetadataRoute } from "next";

const PUBLIC_ROUTES = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" as const },
  { path: "/solutions", priority: 0.9, changeFrequency: "weekly" as const },
  {
    path: "/for-businesses",
    priority: 0.9,
    changeFrequency: "weekly" as const,
  },
  { path: "/for-creators", priority: 0.9, changeFrequency: "weekly" as const },
  {
    path: "/influencer-marketing",
    priority: 0.8,
    changeFrequency: "monthly" as const,
  },
  {
    path: "/creator-intelligence",
    priority: 0.8,
    changeFrequency: "monthly" as const,
  },
  {
    path: "/pricing-intelligence",
    priority: 0.8,
    changeFrequency: "monthly" as const,
  },
  {
    path: "/campaign-management",
    priority: 0.8,
    changeFrequency: "monthly" as const,
  },
  { path: "/about", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/contact", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/register", priority: 0.6, changeFrequency: "monthly" as const },
  { path: "/login", priority: 0.5, changeFrequency: "monthly" as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "https://solonovaai.vercel.app";
  const now = new Date();

  return PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
