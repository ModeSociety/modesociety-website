import { Suspense } from "react";
import JsonLd from "@/components/site/JsonLd";
import PreviewBar from "@/components/site/PreviewBar";
import Tracker from "@/components/site/Tracker";
import { getSiteContent } from "@/lib/backend";
import { organizationJsonLd } from "@/lib/seo";

/**
 * Mode Society's public pages: since the 28 Nov 2026 redesign each page carries its own header, menu
 * and footer (src/site/pages/*.ts), so this only adds what every page shares behind the scenes: the
 * anonymous page views for admin → Insights, the search data, and the admin's preview bar.
 * The old shell (Nav, Footer, Intro, smooth scroll) is still in src/components/site for the builder.
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getSiteContent();
  return (
    <>
      <JsonLd data={organizationJsonLd(content.contactEmail.talent)} />
      <Suspense>
        <Tracker />
      </Suspense>
      {children}
      {content.preview && <PreviewBar />}
    </>
  );
}
