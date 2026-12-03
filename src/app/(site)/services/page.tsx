import type { Metadata } from "next";
import MockPage from "@/components/site/MockPage";
import JsonLd from "@/components/site/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import * as page from "@/site/pages/services";

export const metadata: Metadata = pageMetadata("services");

/** The redesign (Asha's approved mockup, 28 Nov 2026): src/site/pages/services.ts. */
export default function ServicesPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("services")} />
      <MockPage page={page} />
    </>
  );
}
