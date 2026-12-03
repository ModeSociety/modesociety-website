/**
 * Videos play only while they're on screen (3 Dec 2026, site speed). The port turns each autoplay
 * video into `data-autoplay preload="none"` with its still frame as the poster, so nothing downloads or
 * decodes until it scrolls into view; this plays it then and pauses it when it leaves, or when the tab
 * is hidden. Videos a page script adds later (the Services cards) are picked up too.
 *
 * Visitors who've asked for less motion or less data (reduced motion, data saver) see the still
 * frames. Browsers that refuse autoplay (e.g. Safari in Low Power Mode) also keep the still frame,
 * instead of an empty box.
 */
export function onScreenVideos(root: ParentNode = document) {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(conn?.saveData);
  const visible = new Set<HTMLVideoElement>();

  const play = (v: HTMLVideoElement) => {
    if (still || document.hidden) return;
    v.play().catch(() => {}); // refused (power saving): the poster stays
  };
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
