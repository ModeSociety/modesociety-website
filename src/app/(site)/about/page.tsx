import type { Metadata } from "next";
import MockPage from "@/components/site/MockPage";
import JsonLd from "@/components/site/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import * as page from "@/site/pages/about";

export const metadata: Metadata = pageMetadata("about");

/** The redesign (Asha's approved mockup, 28 Nov 2026): src/site/pages/about.ts. */
export default function About() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("about")} />
      <MockPage page={page} />
    </>
  );
}
