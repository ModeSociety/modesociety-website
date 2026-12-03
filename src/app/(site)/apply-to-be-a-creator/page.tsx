import type { Metadata } from "next";
import MockPage from "@/components/site/MockPage";
import JsonLd from "@/components/site/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import * as page from "@/site/pages/talent";

export const metadata: Metadata = pageMetadata("talent");

/** The redesign (Asha's approved mockup, 28 Nov 2026): src/site/pages/talent.ts. */
export default function ForTalent() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("talent")} />
      <MockPage page={page} />
    </>
  );
}
