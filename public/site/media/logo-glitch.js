/* Header logo: B&W TV stretch glitch, same feel as the home hero logo (Asha 28 Nov 2026).
   Desktop: the logo smears in the direction the mouse moves over it, holds while the mouse is still,
   eases back when the mouse leaves. Phones/touch: follows scroll speed, settles when scrolling stops.
   Self-contained: include on any page with <script src="/site/media/logo-glitch.js" defer></script>. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const img = document.querySelector('header img[src*="logo-crop"]');
  if (!img) return;
  const SRC = img.getAttribute('src');
  const noise = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E\")";
  const css = document.createElement('style');
  css.textContent = `
.lg-wrap{position:relative;display:inline-block;line-height:0;vertical-align:middle;flex:none!important;width:max-content!important;max-width:none!important;margin:0!important;padding:0!important}
.lg-wrap>img{transition:opacity .2s}
.lg-wrap.on>img{opacity:0}
.lg-slices,.lg-static{position:absolute;inset:0;pointer-events:none}
.lg-slices{filter:url(#lgTear);opacity:0;transition:opacity .2s}
.lg-wrap.on .lg-slices{opacity:1}
.lg-slices i{position:absolute;inset:0;background:#141414;-webkit-mask:url(${SRC}) center/contain no-repeat;mask:url(${SRC}) center/contain no-repeat;will-change:transform}
.lg-static{opacity:0;transition:opacity .2s;background:${noise},repeating-linear-gradient(180deg,rgba(255,255,255,.55) 0 1px,transparent 1px 3px);background-size:90px 90px,100% 3px;-webkit-mask:url(${SRC}) center/contain no-repeat;mask:url(${SRC}) center/contain no-repeat;mix-blend-mode:screen}
.lg-wrap.on .lg-static{opacity:.55;animation:lgNoise .25s steps(3) infinite}
@keyframes lgNoise{0%{background-position:0 0,0 0}33%{background-position:-30px 20px,0 1px}66%{background-position:25px -15px,0 2px}100%{background-position:0 0,0 0}}`;
  document.head.appendChild(css);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  svg.innerHTML = '<filter id="lgTear" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence id="lgNoiseF" type="fractalNoise" baseFrequency="0.006 0.5" numOctaves="1" seed="3" result="n"/><feDisplacementMap id="lgDisp" in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>';
  document.body.appendChild(svg);

  const wrap = document.createElement('span');
  wrap.className = 'lg-wrap';
  img.parentNode.insertBefore(wrap, img);
  wrap.appendChild(img);
  const box = document.createElement('span'); box.className = 'lg-slices'; box.setAttribute('aria-hidden', 'true');
  const stat = document.createElement('span'); stat.className = 'lg-static'; stat.setAttribute('aria-hidden', 'true');
  wrap.appendChild(box); wrap.appendChild(stat);

  const N = 18, sl = [];
  for (let k = 0; k < N; k++) {
    const i = document.createElement('i');
    i.style.clipPath = `inset(${(k * 100 / N).toFixed(2)}% 0 ${(100 - (k + 1) * 100 / N).toFixed(2)}% 0)`;
    box.appendChild(i); sl.push({ el: i, x: 0, y: 0 });
  }
  const disp = svg.querySelector('#lgDisp'), nf = svg.querySelector('#lgNoiseF');
  let over = false, scale = 0, lx = null, ly = null;
  const lim = () => Math.max(10, wrap.offsetWidth * 0.32);
  function apply() {
    const w = wrap.offsetWidth || 80;
    sl.forEach(o => o.el.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) scaleX(${(1 + Math.abs(o.x) / (w * 2.5)).toFixed(3)})`);
    disp.setAttribute('scale', scale.toFixed(1));
  }
  function push(dx, dy) {
    const L = lim(), sp = Math.min(60, Math.hypot(dx, dy)), ph = Math.random() * Math.PI * 2;
    sl.forEach((o, k) => {
      const wave = .55 + .45 * Math.sin(k / N * Math.PI * 2.2 + ph);
      o.x = Math.max(-L, Math.min(L, dx * .9 * wave));
      o.y = Math.max(-3, Math.min(3, dy * .12 * wave));
    });
    scale = Math.min(10, 1.5 + sp * .3);
    nf.setAttribute('seed', String(Math.floor(Math.random() * 99)));
    apply();
  }
  function enter() { if (!over) { over = true; wrap.classList.add('on'); } }
  function leave() {
    over = false;
    setTimeout(() => { if (!over) { sl.forEach(o => { o.x = 0; o.y = 0; }); scale = 0; apply(); wrap.classList.remove('on'); } }, 360);
    const start = performance.now(), from = sl.map(o => [o.x, o.y]), s0 = scale;
    (function back(t) {
      const k = Math.min(1, (t - start) / 320);
      sl.forEach((o, i) => { o.x = from[i][0] * (1 - k); o.y = from[i][1] * (1 - k); });
      scale = s0 * (1 - k); apply();
      if (k < 1 && !over) requestAnimationFrame(back); else if (!over) wrap.classList.remove('on');
    })(start);
  }

  // every device: the logo stretches as the page scrolls, settles when scrolling stops
  let ls = scrollY, idle;
  let qf = 0; // at most one redraw per frame while scrolling
  addEventListener('scroll', () => {
    if (qf) return;
    qf = requestAnimationFrame(() => {
      qf = 0;
      const r = wrap.getBoundingClientRect(), d = scrollY - ls; ls = scrollY;
      if (!d || r.bottom < 0 || r.top > innerHeight) return;
      enter(); push(d * 1.1, 0);
      clearTimeout(idle); idle = setTimeout(() => { if (over) leave(); }, 260);
    });
  }, { passive: true });
  // desktop: hover over the logo (with a little margin), holds while the mouse is still
  if (matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect(), m = 24;
      const inside = e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m;
      if (!inside) { if (over) leave(); lx = ly = null; return; }
      enter(); clearTimeout(idle);
      if (lx !== null) push(e.clientX - lx, e.clientY - ly);
      lx = e.clientX; ly = e.clientY;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { if (over) leave(); lx = ly = null; });
  }
})();
