import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isTechHost, TECH_SITE_URL } from "@/lib/domains";
import { PAGES, SITE_URL, type PageKey } from "@/lib/seo";

const PRIORITY: Record<PageKey, number> = {
  home: 1,
  brands: 0.9,
  talent: 0.9,
  services: 0.8,
  work: 0.8,
  about: 0.7,
  contact: 0.6,
  press: 0.4,
  techHome: 0.9,
  techServices: 0.7,
  privacy: 0.2,
  techPrivacy: 0.2,
  techHouseRules: 0.5,
};

/**
 * /sitemap.xml, per domain. modesocietytech.com lists the Tech pages only. Mode Society's lists every
 * public page of its own (Our work and Featured in left with the 28 Nov 2026 redesign), and
 * the Tech page (/tech) only until it moves to its own domain.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = (await headers()).get("host") || "";
  if (TECH_SITE_URL && isTechHost(host)) {
    return [
      { url: `${TECH_SITE_URL}/`, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
      { url: `${TECH_SITE_URL}/services`, lastModified: new Date(), changeFrequency: "monthly", priority: PRIORITY.techServices },
      { url: `${TECH_SITE_URL}/house-rules`, lastModified: new Date(), changeFrequency: "monthly", priority: PRIORITY.techHouseRules },
      { url: `${TECH_SITE_URL}/privacy`, lastModified: new Date(), changeFrequency: "yearly", priority: PRIORITY.techPrivacy },
    ];
  }
  const now = new Date();
  const pages: MetadataRoute.Sitemap = (Object.keys(PAGES) as PageKey[])
    .filter((k) => k !== "press" && k !== "work" && !(PAGES[k].tech && TECH_SITE_URL)) // Our work + Featured in left the site in the 28 Nov redesign
    .map((k) => ({
      url: `${SITE_URL}${PAGES[k].path === "/" ? "" : PAGES[k].path}`,
      lastModified: now,
      changeFrequency: k === "work" || k === "press" ? "weekly" : k.endsWith("rivacy") ? "yearly" : "monthly",
      priority: PRIORITY[k],
    }));
  return pages;
}
