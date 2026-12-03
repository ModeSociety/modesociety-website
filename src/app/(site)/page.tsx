import type { Metadata } from "next";
import MockPage from "@/components/site/MockPage";
import { pageMetadata } from "@/lib/seo";
import * as page from "@/site/pages/home";

export const metadata: Metadata = pageMetadata("home");

/** The redesign (Asha's approved mockup, 28 Nov 2026): src/site/pages/home.ts. */
export default function Home() {
  return (
    <>
      <MockPage page={page} />
    </>
  );
}
