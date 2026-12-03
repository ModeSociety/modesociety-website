"use client";

import { useEffect } from "react";
import { mockForms } from "./mockForms";
import { onScreenVideos } from "./onScreenVideos";

type W = Window & {
  __msReady?: (fn: () => void) => void;
  __msLoad?: (fn: () => void) => void;
  __msForms?: typeof mockForms;
};

/**
 * Runs the page's own scripts (the mockup's menu, dropdowns, logo glitch, forms…) once React has put
 * the page on screen, in the order the browser would have. Their DOMContentLoaded/load listeners were
 * rewritten to __msReady/__msLoad by the port, since those events have already fired by now.
 */
export default function MockScripts({ scripts }: { scripts: { src?: string; code?: string }[] }) {
  useEffect(() => {
    const w = window as W;
    // once per drawn page (effects run twice in development; a hot reload draws a fresh page)
    const root = document.querySelector<HTMLElement>(".ms-page");
    if (!root || root.dataset.ran) return;
    root.dataset.ran = "1";
    w.__msReady = (fn) => fn();
    w.__msLoad = (fn) => (document.readyState === "complete" ? fn() : window.addEventListener("load", fn));
    w.__msForms = mockForms;
    onScreenVideos(root); // before the page scripts, so their videos are on-screen-only too
    const added: HTMLScriptElement[] = [];
    (async () => {
      for (const s of scripts) {
        const el = document.createElement("script");
        if (s.src) {
          el.src = s.src;
          const done = new Promise((r) => {
            el.onload = r;
            el.onerror = r;
          });
          document.body.appendChild(el);
          added.push(el);
          await done;
        } else {
          el.textContent = s.code ?? "";
          document.body.appendChild(el);
          added.push(el);
        }
      }
    })();
  }, [scripts]);
  return null;
}
