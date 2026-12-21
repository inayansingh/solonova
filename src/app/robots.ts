import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "https://solonovaai.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/about",
          "/solutions",
          "/for-businesses",
          "/for-creators",
          "/influencer-marketing",
          "/creator-intelligence",
          "/pricing-intelligence",
          "/campaign-management",
          "/contact",
          "/login",
          "/register",
        ],
        disallow: [
          "/admin",
          "/account",
          "/business",
          "/creator",
          "/creators",
          "/campaigns",
          "/collaborations",
          "/intelligence",
          "/pricing",
          "/onboarding",
          "/api",
          "/auth",
          "/forgot-password",
          "/reset-password",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
