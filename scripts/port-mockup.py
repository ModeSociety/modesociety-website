#!/usr/bin/env python3
"""
Ports Asha's approved redesign mockup (28 Nov 2026, "Mode Society website redesign.zip" -> site/)
into the Next.js site. One-off tool, kept so the port can be re-run from a new mockup.

  python3 scripts/port-mockup.py "<path to the unzipped mockup>/site"

For each mockup page it writes src/site/pages/<key>.ts (its CSS, body markup and scripts as strings,
with page links rewritten to the site's routes and media/ to /site/media/), and copies media/ to
public/site/media/. The three form scripts in public/site/media/ (brands-form.js, talent-form.js)
and the privacy page's inline script are wired to the live /api/forms/* routes by hand after the
port: re-running this overwrites the page modules but NOT those two .js files (delete them first to
take a fresh copy from the mockup).
"""
import json, os, re, shutil, sys

SRC = sys.argv[1] if len(sys.argv) > 1 else None
if not SRC or not os.path.isdir(SRC):
    sys.exit(__doc__)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src", "site", "pages")
PUB = os.path.join(ROOT, "public", "site", "media")

# mockup file -> (page key, route)
PAGES = {
    "home.html": ("home", "/"),
    "index.html": ("services", "/services"),
    "about.html": ("about", "/about"),
    "forbrands.html": ("brands", "/work-with-us"),
    "fortalent.html": ("talent", "/apply-to-be-a-creator"),
    "getintouch.html": ("contact", "/get-in-touch"),
    "privacy.html": ("privacy", "/privacy"),
}
ROUTE = {f: r for f, (_, r) in PAGES.items()}


def links(s: str) -> str:
    # href="about.html", href="forbrands.html#book", '...index.html#social'
    def rep(m):
        q, f, h = m.group(1), m.group(2), m.group(3) or ""
        r = ROUTE[f]
        return f"{q}{r}{h}"
    s = re.sub(r'(["\'`(=])(' + "|".join(re.escape(f) for f in PAGES) + r')(#[\w-]*)?(?=["\'`)\s>])', rep, s)
    return s


def media(s: str) -> str:
    return re.sub(r'(?<=["\'`(\s,])media/', "/site/media/", s)


IG = '<a href="https://www.instagram.com/modesocietyagency/" target="_blank" rel="noopener">@modesocietyagency</a>'


def ig(s: str) -> str:
    """3 Dec: every plain @modesocietyagency credit links to the Instagram account."""
    return s.replace(">@modesocietyagency<", ">" + IG + "<").replace("As seen on @modesocietyagency<", "As seen on " + IG + "<")


# ---------------------------------------------------------------------------------------------------
# Speed (3 Dec 2026, Asha: "make it work faster and smoother… usable for all users"). The look is the
# approved design; only how it loads and runs changes:
#  - photos are WebP, sized for the slot (the floating Home photos use small thumbs/)
#  - videos don't autoplay from the HTML: MockScripts plays each one only while it's on screen, with
#    its still frame shown otherwise (Low Power Mode, data saver, reduced motion)
#  - the floating photos only animate while on screen and don't re-measure the layout every frame
#  - the logo glitches redraw at most once per frame while scrolling
# ---------------------------------------------------------------------------------------------------
IMG_RE = re.compile(r"(/site/media/[^\"'\s)]*?)\.(?:jpe?g|png)\b")

FLOAT_OLD = """  function tick(t){
    for(const it of items){
      const el=it.el,cx=el.offsetLeft+el.offsetWidth/2,cy=el.offsetTop+el.offsetHeight/2;"""
FLOAT_NEW = """  function tick(t){
    for(const it of items){
      const el=it.el,cx=it.cx,cy=it.cy;"""
FLOAT_COLLECT_OLD = "return {el,ax:"
FLOAT_COLLECT_NEW = "return {el,cx:el.offsetLeft+el.offsetWidth/2,cy:el.offsetTop+el.offsetHeight/2,ax:"
FLOAT_LOOP_OLD = """    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();"""
FLOAT_LOOP_NEW = """    if(onScreen&&!document.hidden)requestAnimationFrame(tick);else running=false;
  }
  let onScreen=false,running=false;const go=()=>{if(!running&&onScreen&&!document.hidden){running=true;requestAnimationFrame(tick)}};
  new IntersectionObserver(es=>{onScreen=es[es.length-1].isIntersecting;go()}).observe(stage);
  document.addEventListener('visibilitychange',go);
})();"""
GLOGO_SCROLL_OLD = """    addEventListener('scroll',()=>{
      const r=g.getBoundingClientRect();"""
GLOGO_SCROLL_NEW = """    let qf=0;addEventListener('scroll',()=>{if(qf)return;qf=requestAnimationFrame(()=>{qf=0;
      const r=g.getBoundingClientRect();"""
GLOGO_SCROLL_END_OLD = """idle=setTimeout(()=>{if(over)leave()},260);
    },{passive:true});"""
GLOGO_SCROLL_END_NEW = """idle=setTimeout(()=>{if(over)leave()},260);
    })},{passive:true});"""
LOGO_SCROLL_OLD = """  addEventListener('scroll', () => {
    const r = wrap.getBoundingClientRect(), d = scrollY - ls; ls = scrollY;
    if (!d || r.bottom < 0 || r.top > innerHeight) return;
    enter(); push(d * 1.1, 0);
    clearTimeout(idle); idle = setTimeout(() => { if (over) leave(); }, 260);
  }, { passive: true });"""
LOGO_SCROLL_NEW = """  let qf = 0; // at most one redraw per frame while scrolling
  addEventListener('scroll', () => {
    if (qf) return;
    qf = requestAnimationFrame(() => {
      qf = 0;
      const r = wrap.getBoundingClientRect(), d = scrollY - ls; ls = scrollY;
      if (!d || r.bottom < 0 || r.top > innerHeight) return;
      enter(); push(d * 1.1, 0);
      clearTimeout(idle); idle = setTimeout(() => { if (over) leave(); }, 260);
    });
  }, { passive: true });"""


FFMPEG = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "/Users/asha/modesociety/tools/media/bin/ffmpeg"


def run(cmd):
    import subprocess
    subprocess.run(cmd, check=True)


def fresh(src: str, out: str) -> bool:
    return os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(src)


def web_image(src: str, out: str, long=1800, short=None, quality=80):
    """WebP, at most `long` px on the long side (or `short` px on the short side, for thumbs)."""
    if fresh(src, out):
        return
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if short:
        scale = f"scale='if(gt(iw,ih),-2,min({short},iw))':'if(gt(iw,ih),min({short},ih),-2)'"
    else:
        scale = f"scale='if(gt(iw,ih),min({long},iw),-2)':'if(gt(iw,ih),-2,min({long},ih))'"
    alpha = ["-pix_fmt", "yuva420p"] if src.lower().endswith(".png") else []
    run([FFMPEG, "-v", "error", "-y", "-i", src, "-vf", scale, *alpha, "-c:v", "libwebp", "-quality", str(quality),
         "-compression_level", "6", out])


# the 3D orbit's clips (Home, About, For talent, Services cards): shown at most 220 px wide, and each card
# faces the visitor for a few seconds per turn, so a 12 s loop at 432 px loads ~3x faster (3 Dec, Asha:
# "the videos need to load faster")
ORBIT_CLIP = re.compile(r"(^|/)(home/video-\d+|v\d+)\.mp4$")


def web_video(src: str, out: str):
    """H.264, 24 fps, no sound, starts streaming at once (faststart): at most 540 px wide, or 432 px and
    12 s for the orbit clips; kept only if smaller."""
    if fresh(src, out):
        return
    orbit = bool(ORBIT_CLIP.search(out.replace(os.sep, "/")))
    width, extra = (432, ["-t", "12"]) if orbit else (540, [])
    tmp = out + ".tmp.mp4"
    for crf in ("27", "30"):  # one step further if the first pass saves under 15%
        run([FFMPEG, "-v", "error", "-y", "-i", src, *extra, "-an", "-vf", f"scale='min({width},iw)':-2,fps=24", "-c:v", "libx264",
             "-preset", "slow", "-crf", "30" if orbit else crf, "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", tmp])
        if orbit or os.path.getsize(tmp) < os.path.getsize(src) * 0.85:
            break
    if os.path.getsize(tmp) < os.path.getsize(src):
        os.replace(tmp, out)
    else:
        os.remove(tmp)
        shutil.copy2(src, out)


def float_thumbs() -> list:
    s = open(os.path.join(SRC, "home.html"), encoding="utf-8").read()
    m = re.search(r"const imgs=\[([^\]]*'home/hero-01'[^\]]*)\]", s)
    return re.findall(r"'([^']+)'", m.group(1)) if m else []


def swap(s: str, old: str, new: str, what: str, required=True) -> str:
    if old in s:
        return s.replace(old, new)
    if required:
        sys.exit(f"speed patch '{what}' no longer matches the mockup's script: update port-mockup.py")
    return s


def fast_code(js: str) -> str:
    js = IMG_RE.sub(r"\1.webp", js)
    js = js.replace('d.innerHTML=`<img src="/site/media/${src}.webp" alt="" loading="lazy">`',
                    'd.innerHTML=`<img src="/site/media/thumbs/${src}.webp" alt="" decoding="async">`')  # at the top of Home: no lazy wait
    if "function tick(t){" in js:  # the floating photos (Home)
        js = swap(js, FLOAT_OLD, FLOAT_NEW, "floating photos: cached centres")
        js = swap(js, FLOAT_COLLECT_OLD, FLOAT_COLLECT_NEW, "floating photos: collect")
        js = swap(js, FLOAT_LOOP_OLD, FLOAT_LOOP_NEW, "floating photos: on-screen loop")
    # Services: an opened card's videos play only while on screen (the UGC row scrolls sideways)
    js = js.replace("card.querySelectorAll('.sc-media video,.orbit video').forEach(v=>open?v.play():v.pause());",
                    "card.querySelectorAll('.sc-media video,.orbit video').forEach(v=>{if(!open)v.pause();else if(window.__msVideo)window.__msVideo(v);else v.play()});")
    if "if(matchMedia('(hover: none)').matches){\n    let ls=scrollY,idle;" in js:  # Home glass logo on phones
        js = swap(js, GLOGO_SCROLL_OLD, GLOGO_SCROLL_NEW, "glass logo scroll")
        js = swap(js, GLOGO_SCROLL_END_OLD, GLOGO_SCROLL_END_NEW, "glass logo scroll end")
    return js


def fast_html(h: str) -> str:
    h = IMG_RE.sub(r"\1.webp", h)

    def vid(m):
        tag = m.group(0)
        if re.search(r"\sautoplay\b", tag):
            tag = re.sub(r'\sautoplay(?:="[^"]*")?', " data-autoplay", tag)
            tag = re.sub(r'\spreload="[^"]*"', "", tag)
            tag = tag[:-1] + ' preload="none">'
        return tag

    h = re.sub(r"<video\b[^>]*>", vid, h)
    h = re.sub(r"<img\b(?![^>]*\bdecoding=)", '<img decoding="async"', h)
    return h


# 3 Dec: the Services mockup has one stray </div> in its header. A browser ignores it in the standalone
# file, but inside the site's wrapper it closed the wrapper, so the old repeated-SERVICES layer fell out of
# the header (no longer hidden) and the page spilled off phone screens.
VOID={'area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr','path','circle','rect','line','polyline','polygon','ellipse','use','stop'}
def balance(h):
    """Drop end tags that close nothing open in the page (a browser ignores them in the standalone
    mockup, but inside the site's wrapper they'd close the wrapper). Returns (html, dropped)."""
    out=[];stack=[];dropped=[];pos=0
    for m in re.finditer(r'<!--.*?-->|<(/?)([a-zA-Z][\w-]*)([^>]*?)(/?)>',h,re.S):
        out.append(h[pos:m.start()]);pos=m.end()
        if m.group(0).startswith('<!--'): out.append(m.group(0));continue
        close,tag,selfc=m.group(1),m.group(2).lower(),m.group(4)
        if not close:
            if tag not in VOID and not selfc: stack.append(tag)
            out.append(m.group(0))
        else:
            if tag in stack:
                while stack and stack[-1]!=tag: stack.pop()
                stack.pop();out.append(m.group(0))
            else:
                dropped.append((m.start(),tag,h[max(0,m.start()-80):m.start()].replace('\n',' ')[-80:]))
    out.append(h[pos:])
    return ''.join(out),dropped,stack


def ready(js: str) -> str:
    """The scripts run after React has mounted the page: DOMContentLoaded and load have already fired."""
    js = js.replace("document.addEventListener('DOMContentLoaded',", "__msReady(")
    js = js.replace('document.addEventListener("DOMContentLoaded",', "__msReady(")
    js = re.sub(r"(?<![\w.])addEventListener\('load',", "__msLoad(", js)
    return js


os.makedirs(OUT, exist_ok=True)
for f, (key, route) in PAGES.items():
    html = open(os.path.join(SRC, f), encoding="utf-8").read()
    head = html[: html.find("<body")]
    title = re.search(r"<title>(.*?)</title>", head, re.S)
    fonts = [m for m in re.findall(r'<link[^>]+href="(https://fonts\.googleapis\.com/css2[^"]+)"', head)]
    css = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", html, re.S))
    scripts = []
    for attrs, code in re.findall(r"<script([^>]*)>(.*?)</script>", html, re.S):
        src = re.search(r'src="([^"]+)"', attrs)
        if src:
            scripts.append({"src": "/site/" + src.group(1), "defer": "defer" in attrs})
        elif code.strip():
            scripts.append({"code": fast_code(ig(ready(links(media(code))))), "defer": False})
    # non-deferred scripts first (in order), then the deferred ones, as a browser would run them
    scripts = [s for s in scripts if not s["defer"]] + [s for s in scripts if s["defer"]]
    body = html[html.find(">", html.find("<body")) + 1 : html.rfind("</body>")]
    body = re.sub(r"<script[^>]*>.*?</script>", "", body, flags=re.S)
    # Asha's edits after the mockup
    body = body.replace('<div class="wrap labelrow mono"><span>Our creators</span>', '<div class="wrap labelrow mono"><span></span>')  # 3 Dec: For talent strip label removed
    body = re.sub(r"<div class=\"pv mono\">Local preview.*?</div>\s*", "", body, flags=re.S)
    body = re.sub(r'<div class="draftnote">.*?</div>\s*', "", body, flags=re.S)  # the mockup's "Local draft · Not live" bar
    body = fast_html(ig(links(media(body)))).strip()
    body, stray, _ = balance(body)
    for _, tag, before in stray:
        print(f"  dropped a stray </{tag}> in {f} after: …{before[-60:]}")
    css = media(css)
    css = re.sub(r"url\((['\"]?)media/", r"url(\1/site/media/", css)
    css = IMG_RE.sub(r"\1.webp", css)
    preload = ["/site/media/thumbs/" + n + ".webp" for n in float_thumbs()] if 'id="prints"' in body else []
    mod = (
        "// Generated by scripts/port-mockup.py from the approved redesign mockup (28 Nov 2026).\n"
        "/* eslint-disable */\n"
        f"export const title = {json.dumps(title.group(1).strip() if title else '')};\n"
        f"export const fonts: string[] = {json.dumps(fonts)};\n"
        f"export const css = {json.dumps(css)};\n"
        f"export const html = {json.dumps(body)};\n"
        f"export const scripts: {{ src?: string; code?: string }}[] = {json.dumps([{k: v for k, v in s.items() if k != 'defer'} for s in scripts])};\n"
        # the floating photos are added by script: fetch their small versions as soon as the page opens
        f"export const preload: string[] = {json.dumps(preload)};\n"
    )
    open(os.path.join(OUT, key + ".ts"), "w", encoding="utf-8").write(mod)
    print(f"{f:18} -> src/site/pages/{key}.ts  ({route})  css {len(css)//1024}k html {len(body)//1024}k scripts {len(scripts)}")

# the privacy request form sends to the team (see src/components/site/mockForms.ts)
PRIVACY_OLD = """    // local preview only: nothing is sent. The developer connects this to the Drive submissions doc (privacy requests section) and an alert to the team.
    [...f.children].forEach(c=>{if(!c.classList.contains('fb-done'))c.hidden=true});const d=f.querySelector('.fb-done');d.hidden=false;d.focus()});"""
PRIVACY_NEW = """    // sent to the team as a lead (admin → Leads → Brand calls, marked PRIVACY REQUEST); see src/components/site/mockForms.ts
    const btn=f.querySelector('[type=submit]');if(btn.disabled)return;const lbl=btn.textContent;btn.disabled=true;btn.textContent='Sending…';
    window.__msForms.privacy(f).then(()=>{[...f.children].forEach(c=>{if(!c.classList.contains('fb-done'))c.hidden=true});const d=f.querySelector('.fb-done');d.hidden=false;d.focus()}).catch(err=>{er.hidden=false;er.textContent=(err&&err.message)||'Something went wrong. Please try again.'}).finally(()=>{btn.disabled=false;btn.textContent=lbl})});"""
pp = os.path.join(OUT, "privacy.ts")
txt = open(pp, encoding="utf-8").read()
old, new = json.dumps(PRIVACY_OLD)[1:-1], json.dumps(PRIVACY_NEW)[1:-1]
assert old in txt, "privacy form script changed in the mockup: re-wire it by hand"
open(pp, "w", encoding="utf-8").write(txt.replace(old, new))

# media
src_media = os.path.join(SRC, "media")
for dirpath, _, files in os.walk(src_media):
    for n in files:
        a = os.path.join(dirpath, n)
        rel = os.path.relpath(a, src_media)
        b = os.path.join(PUB, rel)
        os.makedirs(os.path.dirname(b), exist_ok=True)
        if n.endswith(".js"):
            if os.path.exists(b) and n in ("brands-form.js", "talent-form.js"):
                continue  # wired to the live forms by hand
            js = fast_code(ready(links(media(open(a, encoding="utf-8").read()))))
            if n == "logo-glitch.js":
                js = swap(js, LOGO_SCROLL_OLD, LOGO_SCROLL_NEW, "header logo scroll")
            open(b, "w", encoding="utf-8").write(js)
        elif n.lower().endswith((".jpg", ".jpeg", ".png")):
            web_image(a, os.path.splitext(b)[0] + ".webp")
        elif n.lower().endswith(".mp4"):
            web_video(a, b)
        else:
            shutil.copy2(a, b)

# the small versions of the floating Home photos (shown ~100 px wide)
for name in float_thumbs():
    a = next((os.path.join(src_media, name + e) for e in (".jpg", ".png") if os.path.exists(os.path.join(src_media, name + e))), None)
    if a:
        web_image(a, os.path.join(PUB, "thumbs", name + ".webp"), short=400, quality=74)

# a still frame for every video that has no image of its own (shown until it plays, or instead of it)
for dirpath, _, files in os.walk(PUB):
    for n in files:
        if n.endswith(".mp4"):
            poster = os.path.join(dirpath, n[:-4] + ".webp")
            if not os.path.exists(poster):
                run([FFMPEG, "-v", "error", "-y", "-ss", "0.2", "-i", os.path.join(dirpath, n), "-frames:v", "1",
                     "-c:v", "libwebp", "-quality", "72", poster])

# drop full-size copies left by earlier runs (the pages now point at the .webp files)
for dirpath, _, files in os.walk(PUB):
    for n in files:
        if n.lower().endswith((".jpg", ".jpeg", ".png")):
            os.remove(os.path.join(dirpath, n))
print("media optimised:", round(sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(PUB) for f in fs) / 1e6, 1), "MB")
print("media ->", os.path.relpath(PUB, ROOT))
