/* For brands enquiry form: 3 steps. Works for every form[data-form="brands"] on a page.
   Submits to /api/forms/brand via window.__msForms (src/components/site/mockForms.ts). */
__msReady(()=>{document.querySelectorAll('form[data-form="brands"]').forEach(f=>{
  const box=f.closest('.fb-box');
  const steps=[...f.querySelectorAll('.fb-step')],dots=[...box.querySelectorAll('.fb-steps li')];
  let cur=0;
  const show=i=>{steps.forEach((s,k)=>s.hidden=k!==i);dots.forEach((d,k)=>d.classList.toggle('on',k<=i));cur=i;
    const top=f.closest('.fb-box').getBoundingClientRect().top;if(top<0)f.closest('.fb-box').scrollIntoView({behavior:'smooth',block:'start'});
    const first=steps[i].querySelector('input,textarea,select,h3');if(first&&i>0)setTimeout(()=>first.focus({preventScroll:true}),50)};
  const okField=i=>i.type==='email'?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim()):!!i.value.trim();
  function valid(i){const st=steps[i];
    if(i===0){let ok=true;st.querySelectorAll('[required]').forEach(x=>{const g=okField(x);x.closest('label').classList.toggle('bad',!g);const m=x.closest('label').querySelector('.mono');m.textContent=m.textContent.replace(/ · (required|check this email)$/,'')+(g?'':(x.type==='email'&&x.value.trim()?' · check this email':' · required'));if(!g)ok=false});return ok}
    if(i===1){const pick=!!st.querySelector('input:checked');let sel=true;st.querySelectorAll('select[required]').forEach(x=>{const g=!!x.value;x.closest('label').classList.toggle('bad',!g);const m=x.closest('label').querySelector('.mono');m.textContent=m.textContent.replace(/ · required$/,'')+(g?'':' · required');if(!g)sel=false});const fund=!!st.querySelector('[name=funding]:checked');st.querySelector('[data-fund]').classList.toggle('bad',!fund);const e=st.querySelector('.fb-err');e.textContent=!pick?'Choose at least one, or “Not sure yet”.':'Let us know if you need funding.';e.hidden=pick&&fund;return pick&&sel&&fund}
    if(i===2){const t=st.querySelector('[name=terms]');st.querySelector('.fb-err-terms').hidden=t.checked;t.closest('.fb-check').classList.toggle('bad',!t.checked);return t.checked}
    return true}
  f.addEventListener('click',e=>{if(e.target.closest('[data-next]')){if(valid(cur))show(cur+1)}if(e.target.closest('[data-back]'))show(cur-1)});
  f.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&cur===0){e.preventDefault();if(valid(0))show(1)}});
  f.querySelectorAll('.fb-cats details').forEach(d=>d.addEventListener('change',()=>{const n=d.querySelectorAll('input:checked').length;d.querySelector('.fb-n').textContent=n?n+' chosen':''}));
  f.addEventListener('change',()=>{if(cur===1&&f.querySelector('[data-step="2"] input:checked'))f.querySelector('[data-step="2"] .fb-err').hidden=true;
    const t=f.querySelector('[name=terms]');if(t.checked){f.querySelector('.fb-err-terms').hidden=true;t.closest('.fb-check').classList.remove('bad')}});
  const info=f.querySelector('.fb-info'),full=f.querySelector('.fb-terms-full');
  info.addEventListener('click',()=>{const o=full.hidden;full.hidden=!o;info.setAttribute('aria-expanded',String(o))});
  f.addEventListener('submit',e=>{e.preventDefault();if(!valid(2))return;
    // sent to /api/forms/brand (admin → Leads → Brand calls), see src/components/site/mockForms.ts
    const btn=f.querySelector('[type=submit]'),er=f.querySelector('.fb-err-terms');if(btn.disabled)return;const lbl=btn.textContent;btn.disabled=true;btn.textContent='Sending…';
    window.__msForms.brand(f).then(()=>{steps.forEach(s=>s.hidden=true);const d=f.querySelector('.fb-done');d.hidden=false;dots.forEach(x=>x.classList.add('on'));d.focus()})
      .catch(err=>{er.hidden=false;er.textContent=(err&&err.message)||'Something went wrong. Please try again.'}).finally(()=>{btn.disabled=false;btn.textContent=lbl})});
})});
