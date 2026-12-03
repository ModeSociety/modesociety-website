import MockScripts from "./MockScripts";

export type MockModule = {
  fonts: string[];
  css: string;
  html: string;
  scripts: { src?: string; code?: string }[];
  preload?: string[];
};

/**
 * One page of the redesign (Asha's approved mockup, 28 Nov 2026), drawn as designed: its own
 * stylesheet, markup and scripts (src/site/pages/<page>.ts, made by scripts/port-mockup.py).
 * The page's style sits inside the page, so it leaves with it and never reaches /admin or /tech.
 */
export default function MockPage({ page }: { page: MockModule }) {
  return (
    <>
      {page.fonts.map((href) => (
        <link key={href} rel="stylesheet" href={href} precedence="default" />
      ))}
      {page.preload?.map((href) => (
        <link key={href} rel="preload" as="image" href={href} fetchPriority="high" />
      ))}
      <style dangerouslySetInnerHTML={{ __html: page.css }} />
      <div className="ms-page" dangerouslySetInnerHTML={{ __html: page.html }} suppressHydrationWarning />
      <MockScripts scripts={page.scripts} />
    </>
  );
}
