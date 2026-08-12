import type { MetadataRoute } from "next";
import { getAllCompanies } from "@/lib/db/queries";

const STATIC_ROUTES = [
  "",
  "/dashboard",
  "/reaction-analyzer",
  "/event-study",
  "/strategy-builder",
  "/stocks",
  "/database",
  "/methodology",
  "/about",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://earnings-reaction-engine.vercel.app";

  let companies: { ticker: string }[] = [];
  try {
    companies = await getAllCompanies();
  } catch {
    // Database unavailable at build time (e.g. static analysis) — ship the static routes only.
    companies = [];
  }

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.7,
  }));

  const stockEntries: MetadataRoute.Sitemap = companies.map((c) => ({
    url: `${baseUrl}/stocks/${c.ticker}`,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  return [...staticEntries, ...stockEntries];
}
