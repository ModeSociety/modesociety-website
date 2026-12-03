/* For talent application: 9 steps, same fields as the live form (28 Nov 2026).
   Submits to /api/forms/creator via window.__msForms (src/components/site/mockForms.ts). */
__msReady( () => { document.querySelectorAll('form[data-form="talent"]').forEach(f => {
  const box = f.closest('.fb-box');
  const steps = [...f.querySelectorAll('.fb-step:not(.fb-done)')];
  const done = f.querySelector('.fb-done');
  const progT = box.querySelector('.fb-prog-t'), progBar = box.querySelector('.fb-prog-bar i');
  const $ = n => f.querySelector(`[name="${n}"]`);
  const val = n => { const el = f.querySelectorAll(`[name="${n}"]`); if (!el.length) return ''; if (el[0].type === 'radio' || el[0].type === 'checkbox') { const c = [...el].filter(x => x.checked).map(x => x.value); return el[0].type === 'radio' ? (c[0] || '') : c; } return el[0].value.trim(); };
  let cur = 0;

  /* ---------- conditional blocks ---------- */
  const setIf = (key, on) => f.querySelectorAll(`[data-if="${key}"]`).forEach(b => { b.hidden = !on; });
  function age() { const d = $('dob').value; if (!d) return null; const b = new Date(d), n = new Date(); let a = n.getFullYear() - b.getFullYear(); const m = n.getMonth() - b.getMonth(); if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--; return a; }
  function refresh() {
    const a = age(); setIf('minor', a !== null && a < 18);
    const based = val('based'), country = val('country');
    setIf('based-au', based === 'Australia'); setIf('based-intl', based === 'International');
    const intl = based === 'International';
    setIf('c-us', intl && country === 'United States');
    setIf('c-region', intl && ['United Kingdom', 'Japan', 'United Arab Emirates'].includes(country));
    setIf('c-uae', intl && country === 'United Arab Emirates');
    setIf('c-none', intl && country === "My country isn't listed");
    // postal address follows where you're based
    $('addr_country').value = based === 'Australia' ? 'Australia' : (intl && country && country !== "My country isn't listed" ? country : '');
    $('addr_state').value = based === 'Australia' ? val('au_state') : (country === 'United States' ? val('us_state') : val('region'));
    setIf('rep-yes', val('represented') === 'Yes');
    setIf('referred', /^Referred/.test(val('found')));
    // exclusive needs you to be unsigned elsewhere
    const ex = f.querySelector('[name=rep][value="Exclusive"]'), blocked = val('represented') === 'Yes';
    ex.disabled = blocked; if (blocked && ex.checked) ex.checked = false; setIf('excl-blocked', blocked);
  }
  f.addEventListener('input', refresh); f.addEventListener('change', refresh);

  /* ---------- photos: preview, profile photo, remove ---------- */
  let photos = [];
  const grid = f.querySelector('.fb-photos'), pin = $('photos');
  function drawPhotos() {
    grid.innerHTML = '';
    photos.forEach((file, i) => {
      const fig = document.createElement('figure'); fig.className = 'fb-photo';
      const img = document.createElement('img'); img.alt = ''; img.src = URL.createObjectURL(file);
      const cap = document.createElement('figcaption');
      cap.innerHTML = i === 0 ? '<span class="tag">Profile photo</span>' : '<button type="button" data-make>Make profile photo</button>';
      const rm = document.createElement('button'); rm.type = 'button'; rm.textContent = 'Remove'; rm.dataset.rm = '';
      cap.appendChild(rm); fig.append(img, cap); fig.dataset.i = i; grid.appendChild(fig);
    });
    pin.closest('label').querySelector('.mono').textContent = photos.length ? '+ Add another photo' : '+ Add your best headshots / pics';
  }
  pin.addEventListener('change', () => { photos = photos.concat([...pin.files]); pin.value = ''; drawPhotos(); hideErr(); });
  grid.addEventListener('click', e => {
    const fig = e.target.closest('.fb-photo'); if (!fig) return; const i = +fig.dataset.i;
    if (e.target.closest('[data-make]')) { photos.unshift(photos.splice(i, 1)[0]); drawPhotos(); }
    if (e.target.closest('[data-rm]')) { photos.splice(i, 1); drawPhotos(); }
  });

  /* ---------- extra platforms ---------- */
  const more = f.querySelector('.fb-more');
  const platOpts = [...$('main_platform').options].slice(1).map(o => `<option>${o.text}</option>`).join('');
  f.querySelector('.fb-addrow').addEventListener('click', () => {
    const k = more.children.length + 1; if (k > 6) return;
    const d = document.createElement('div'); d.className = 'fb-fields fb-plat';
    d.innerHTML = `<label><span class="mono">Platform</span><span class="fb-select"><select name="plat${k}"><option value="">Choose one</option>${platOpts}</select></span></label><label><span class="mono">Link</span><input name="plat${k}_link"></label><label><span class="mono">Followers</span><input name="plat${k}_followers" inputmode="numeric"></label><button class="fb-rm" type="button">Remove</button>`;
    more.appendChild(d); d.querySelector('select').focus();
  });
  more.addEventListener('click', e => { if (e.target.closest('.fb-rm')) e.target.closest('.fb-plat').remove(); });

  /* ---------- file name labels ---------- */
  f.querySelectorAll('.fb-add input[type=file]').forEach(inp => { if (inp.name === 'photos') return; inp.addEventListener('change', () => { const n = inp.files.length, out = inp.closest('label').querySelector('.fb-file-name'); if (out) out.textContent = n ? (n === 1 ? inp.files[0].name : n + ' files added') : ''; }); });

  /* ---------- terms "i" ---------- */
  const info = f.querySelector('.fb-info'), full = f.querySelector('.fb-terms-full');
  info.addEventListener('click', () => { const o = full.hidden; full.hidden = !o; info.setAttribute('aria-expanded', String(o)); });

  /* ---------- validation ---------- */
  const visible = el => !el.closest('[hidden]');
  const okVal = el => { const v = el.value.trim(); if (el.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); if (el.type === 'tel') return v.replace(/\D/g, '').length >= 8; if (el.type === 'checkbox') return el.checked; return !!v; };
  const errBox = () => steps[cur].querySelector('.fb-err');
  function hideErr() { const e = errBox(); if (e) e.hidden = true; }
  function valid(i) {
    const st = steps[i], msgs = [];
    st.querySelectorAll('.bad').forEach(x => x.classList.remove('bad'));
    st.querySelectorAll('input[required],select[required],textarea[required]').forEach(el => {
      if (!visible(el) || el.type === 'checkbox') return;
      if (!okVal(el)) { const l = el.closest('label'); l && l.classList.add('bad'); msgs.push((l && l.querySelector('.mono') ? l.querySelector('.mono').textContent.replace(' *', '') : 'A field') + (el.value.trim() ? ' looks wrong' : ' is needed')); }
    });
    st.querySelectorAll('[data-group][data-req]').forEach(g => { if (!visible(g)) return; if (!g.querySelector('input:checked')) { g.classList.add('bad'); msgs.push('Choose an option'); } });
    if (i === 0) { const a = age(); if (a !== null && (a < 13 || a > 110)) { msgs.push('Check your date of birth'); $('dob').closest('label').classList.add('bad'); } }
    if (i === 1 && val('based') === 'International' && val('country') === "My country isn't listed") msgs.push("We can't accept applications from your country yet");
    if (i === 3 && !photos.length) msgs.push('Add at least one photo');
    if (i === 4 && !$('insights').files.length) msgs.push('Add screenshots of your insights');
    if (i === 8) { const unt = [...st.querySelectorAll('input[type=checkbox][required]')].filter(c => !c.checked); unt.forEach(c => c.closest('.fb-check').classList.add('bad')); if (unt.length) msgs.push('Tick all five boxes to submit'); }
    const e = errBox(); if (e) { e.hidden = !msgs.length; e.textContent = [...new Set(msgs)].join(' · '); }
    return !msgs.length;
  }

  /* ---------- steps ---------- */
  function show(i) {
    steps.forEach((s, k) => { s.hidden = k !== i; }); cur = i;
    progT.innerHTML = `<b>Step ${i + 1} / ${steps.length}</b> · ${steps[i].dataset.kicker}`;
    progBar.style.width = ((i + 1) / steps.length * 100).toFixed(1) + '%';
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const h = steps[i].querySelector('.fb-st'); if (h && i > 0) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  f.addEventListener('click', e => {
    if (e.target.closest('[data-next]')) { if (valid(cur)) show(cur + 1); }
    if (e.target.closest('[data-back]')) show(cur - 1);
  });
  f.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !['checkbox', 'radio', 'file'].includes(e.target.type) && cur < steps.length - 1) { e.preventDefault(); if (valid(cur)) show(cur + 1); } });
  f.addEventListener('change', () => { if (!errBox() || errBox().hidden) return; const st = steps[cur]; st.querySelectorAll('[data-group].bad').forEach(g => { if (g.querySelector('input:checked')) g.classList.remove('bad'); }); st.querySelectorAll('.fb-check.bad input:checked').forEach(c => c.closest('.fb-check').classList.remove('bad')); });
  f.addEventListener('submit', e => {
    e.preventDefault(); if (!valid(steps.length - 1)) return;
    // sent to /api/forms/creator (admin → Leads → Talent), uploads first; see src/components/site/mockForms.ts
    const btn = f.querySelector('[type=submit]'); if (btn.disabled) return; const lbl = btn.textContent; btn.disabled = true; btn.textContent = 'Sending…';
    window.__msForms.creator(f, photos).then(() => {
      steps.forEach(s => { s.hidden = true; }); done.hidden = false;
      progT.innerHTML = '<b>Application sent</b>'; progBar.style.width = '100%'; done.focus();
    }).catch(err => { const e = errBox(); if (e) { e.hidden = false; e.textContent = (err && err.message) || 'Something went wrong. Please try again.'; } })
      .finally(() => { btn.disabled = false; btn.textContent = lbl; });
  });
  show(0); refresh();
}); });
