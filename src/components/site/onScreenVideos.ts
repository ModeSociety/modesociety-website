/**
 * Videos play only while they're on screen (3 Dec 2026, site speed). The port turns each autoplay
 * video into `data-autoplay preload="none"` with its still frame as the poster, so nothing downloads or
 * decodes until it scrolls into view; this plays it then and pauses it when it leaves, or when the tab
 * is hidden. Videos a page script adds later (the Services cards) are picked up too.
 *
 * Every video plays by itself for every visitor, nobody presses play (Asha, 3 Dec). The one thing a
 * site can't override: a phone in Low Power Mode refuses autoplay. Then the still frame shows, and the
 * videos on screen start at the visitor's next tap, click or key press anywhere on the page (taps
 * count from the moment the finger lifts, which is when iPhones allow playback).
 */
export function onScreenVideos(root: ParentNode = document) {
  const visible = new Set<HTMLVideoElement>();
  const blocked = new Set<HTMLVideoElement>(); // autoplay refused: waiting for a tap

  const play = (v: HTMLVideoElement) => {
    if (document.hidden) return;
    const p = v.play();
    if (p)
      p.then(
        () => blocked.delete(v),
        () => blocked.add(v), // Low Power Mode: the poster stays until the next tap
      );
  };
  // the browser allows playback inside a tap/click/key handler: start the blocked videos on screen
  const unblock = () => {
    blocked.forEach((v) => {
      if (visible.has(v)) play(v);
    });
  };
  for (const ev of ["click", "touchend", "pointerup", "keydown"]) addEventListener(ev, unblock, { capture: true, passive: true });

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
    // what iPhones need before they'll play a video without a tap: muted and inline, as attributes too
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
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
