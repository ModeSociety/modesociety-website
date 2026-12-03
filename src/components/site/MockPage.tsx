import MockScripts from "./MockScripts";

export type MockModule = {
  fonts: string[];
  css: string;
  html: string;
  scripts: { src?: string; code?: string }[];
  preload?: string[];
};

/**
 * The site-wide stylesheet (globals.css: Tailwind plus the old design's classes, which /admin and /tech
 * still use) has rules for class names the mockup reuses: .ring, .grain, .tile, .menu, .btn, .wrap,
 * .lead… Wherever the mockup's own CSS doesn't set a property, those rules leaked in (3 Dec: an outline
 * box around the orbit, blur behind it, rounded tiles; the old buttons' white hover arch, a ::before,
 * covered About's title on phones). This layer, declared after the site-wide ones,
 * reverts everything on these pages, pseudo-elements included, to the browser's defaults, so each page draws exactly as the
 * standalone mockup does; the mockup's own CSS (unlayered) still wins over it. SVG is left alone: its
 * drawing attributes count as styles and would be reverted too.
 */
const ISOLATE =
  "@layer ms-isolate{html,body,.ms-page,.ms-page :not(svg,svg *),.ms-page ::before,.ms-page ::after,.ms-page ::placeholder,::selection{all:revert}}";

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
      <style dangerouslySetInnerHTML={{ __html: ISOLATE }} />
      <style dangerouslySetInnerHTML={{ __html: page.css }} />
      <div className="ms-page" dangerouslySetInnerHTML={{ __html: page.html }} suppressHydrationWarning />
      <MockScripts scripts={page.scripts} />
    </>
  );
}
