/**
 * Videos play only while they're on screen (3 Dec 2026, site speed). The port turns each autoplay
 * video into `data-autoplay preload="none"` with its still frame as the poster, so nothing downloads or
 * decodes until it scrolls into view; this plays it then and pauses it when it leaves, or when the tab
 * is hidden. Videos a page script adds later (the Services cards) are picked up too.
 *
 * Every video plays by itself, nobody presses play (Asha). The exceptions: visitors who've turned on
 * Reduce motion in their device's accessibility settings see the still frame; and where the browser
 * refuses autoplay (Low Power Mode), the still frame shows and the videos on screen start at the
 * visitor's first tap, click or key press anywhere on the page.
 */
export function onScreenVideos(root: ParentNode = document) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const visible = new Set<HTMLVideoElement>();
  let refused = false;

  const play = (v: HTMLVideoElement) => {
    if (still || document.hidden) return;
    v.play().catch(() => {
      refused = true; // autoplay blocked (power saving): the poster stays until the first tap
    });
  };
  // after any tap, click or key press the browser allows playback: start what's on screen
  const retry = () => {
    if (refused) visible.forEach(play);
    refused = false;
  };
  for (const ev of ["pointerdown", "touchstart", "keydown"]) addEventListener(ev, retry, { passive: true });
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting) {
          visible.add(v);
          play(v);
        } else {
          visible.delete(v);
          if (!v.paused) v.pause();
        }
      }
    },
    { rootMargin: "40px 0px" }, // start as it scrolls in
  );

  const adopt = (v: HTMLVideoElement) => {
    if (v.dataset.msv) return;
    if (!v.getAttribute("poster")) {
      // its still frame (made by the port for every video), shown until it plays
      const src = v.getAttribute("src") || v.querySelector("source")?.getAttribute("src");
      if (src && src.startsWith("/site/media/")) v.poster = src.replace(/\.mp4$/, ".webp");
    }
    if (!v.hasAttribute("autoplay") && !v.hasAttribute("data-autoplay")) return; // a page script plays it
    v.dataset.msv = "1";
    v.removeAttribute("autoplay");
    v.autoplay = false;
    v.muted = true;
    v.playsInline = true;
    if (v.paused === false && !visible.has(v)) v.pause();
    io.observe(v);
  };

  root.querySelectorAll("video").forEach(adopt);
  // a page script hands over a video it wants playing (an opened Services card): on screen only
  (window as Window & { __msVideo?: (v: HTMLVideoElement) => void }).__msVideo = (v) => {
    v.setAttribute("data-autoplay", "");
    adopt(v);
    if (visible.has(v)) play(v);
  };
  const mo = new MutationObserver((records) => {
    for (const r of records)
      r.addedNodes.forEach((n) => {
        if (n instanceof HTMLVideoElement) adopt(n);
        else if (n instanceof Element) n.querySelectorAll("video").forEach(adopt);
      });
  });
  mo.observe(document.body, { childList: true, subtree: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) visible.forEach((v) => v.pause());
    else visible.forEach(play);
  });
}
