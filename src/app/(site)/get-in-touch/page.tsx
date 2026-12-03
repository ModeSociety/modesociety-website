import type { Metadata } from "next";
import MockPage from "@/components/site/MockPage";
import JsonLd from "@/components/site/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import * as page from "@/site/pages/contact";

export const metadata: Metadata = pageMetadata("contact");

/** The redesign (Asha's approved mockup, 28 Nov 2026): src/site/pages/contact.ts. */
export default function GetInTouchPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("contact")} />
      <MockPage page={page} />
    </>
  );
}
