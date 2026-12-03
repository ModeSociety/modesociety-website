import type { Metadata } from "next";
import MockPage from "@/components/site/MockPage";
import { pageMetadata } from "@/lib/seo";
import * as page from "@/site/pages/privacy";

export const metadata: Metadata = pageMetadata("privacy");

/** The redesign (Asha's approved mockup, 28 Nov 2026): src/site/pages/privacy.ts. */
export default function PrivacyPage() {
  return (
    <>
      <MockPage page={page} />
    </>
  );
}
