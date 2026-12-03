import type { Metadata } from "next";
import MockPage from "@/components/site/MockPage";
import JsonLd from "@/components/site/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import * as page from "@/site/pages/brands";

export const metadata: Metadata = pageMetadata("brands");

/** The redesign (Asha's approved mockup, 28 Nov 2026): src/site/pages/brands.ts. */
export default function ForBrands() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("brands")} />
      <MockPage page={page} />
    </>
  );
}
