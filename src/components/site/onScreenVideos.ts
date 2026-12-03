/**
 * Videos play only while they're on screen (3 Dec 2026, site speed). The port turns each autoplay
 * video into `data-autoplay preload="none"` with its still frame as the poster, so nothing downloads
 * on page load; this starts downloading each one about a screen before it scrolls in, plays it when it
 * arrives and pauses it when it leaves, or when the tab is hidden. Videos a page script adds later (the Services cards) are picked up too.
 *
 * Every video plays by itself for every visitor, nobody presses play (Asha, 3 Dec). A phone in Low
 * Power Mode refuses autoplay: on iPhones the clip is then shown as a moving image instead (see
 * asMovingImage); anywhere else the still frame shows and the videos on screen start at the visitor's
 * next tap, click or key press (taps count when the finger lifts, which is when phones allow it).
 */
/** Safari (and every iPhone browser) can show an MP4 in an <img>: it plays like a moving image. */
const imgPlaysMp4 = () => {
  const ua = navigator.userAgent;
  return /AppleWebKit/.test(ua) && !/Chrome\/|Chromium|Edg\/|Android/.test(ua);
};

/**
 * Low Power Mode (iPhone) refuses to autoplay any <video>. Safari still animates the same MP4 shown as
 * an image, so the clip is swapped for that image; if the image can't load, the video (with its still
 * frame) comes back and a tap starts it.
 */
function asMovingImage(v: HTMLVideoElement, onFail: () => void) {
  const src = v.currentSrc || v.getAttribute("src");
  if (!src || v.dataset.msImg) return onFail();
  v.dataset.msImg = "1";
  const img = document.createElement("img");
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  img.className = v.className;
  const cs = getComputedStyle(v);
  img.style.cssText = `display:block;width:100%;height:100%;object-fit:${cs.objectFit || "cover"};object-position:${cs.objectPosition}`;
  img.onerror = () => {
    img.remove();
    v.style.display = "";
    onFail();
  };
  img.src = src;
  v.style.display = "none";
  v.after(img);
}

export function onScreenVideos(root: ParentNode = document) {
  const visible = new Set<HTMLVideoElement>();
  const blocked = new Set<HTMLVideoElement>(); // autoplay refused: waiting for a tap
  const swapOnRefusal = imgPlaysMp4();
  let lowPower = false; // this phone has refused autoplay once: the rest are swapped ahead of time

  const play = (v: HTMLVideoElement) => {
    if (document.hidden || v.dataset.msImg) return;
    const p = v.play();
    if (p)
      p.then(
        () => blocked.delete(v),
        (err: unknown) => {
          // Low Power Mode: show the clip as a moving image (iPhone), else the poster until the next tap
          if (swapOnRefusal && (err as { name?: string })?.name === "NotAllowedError") {
            lowPower = true;
            io.unobserve(v);
            near.unobserve(v);
            visible.delete(v);
            asMovingImage(v, () => blocked.add(v));
          } else blocked.add(v);
        },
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
  // about a screen before a video arrives, start downloading it so it's ready to play when it gets there
  const near = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const v = e.target as HTMLVideoElement;
        near.unobserve(v);
        if (lowPower) {
          io.unobserve(v);
          asMovingImage(v, () => io.observe(v));
        } else if (v.preload !== "auto") {
          v.preload = "auto";
          if (v.readyState === 0) v.load();
        }
      }
    },
    { rootMargin: "100% 0px" },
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
    near.observe(v);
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
