const app = document.querySelector('#app');
const params = new URLSearchParams(location.search);
const safeText = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
const safeBookingUrl = value => { try { const url = new URL(String(value || ''), location.origin); return url.protocol === 'https:' && /(^|\.)cal\.com$/i.test(url.hostname) ? url.href : ''; } catch { return ''; } };
const safeTel = value => encodeURIComponent(String(value ?? '').replace(/[^+\d\s().-]/g, '')); 
const override = (config, key) => params.get(key) ? params.get(key) : config[key];

const state = { step: 1, answers: {}, config: null, license: true };
const steps = [
  {key:'material', title:'What type of roof do you have?', options:[['shingle','Asphalt shingle'],['metal','Metal roof'],['tile','Tile or slate'],['flat','Flat / commercial']]},
  {key:'issue', title:'What do you need help with?', options:[['storm','Hail or storm damage'],['leak','Active leak'],['replace','Full replacement'],['inspection','Routine inspection']]},
  {key:'payment', title:'How do you plan to pay?', options:[['insurance','Insurance claim'],['cash','Out-of-pocket / financing'],['unsure','Not sure yet']]}
];

function apiUrl(path){ return `${path}${path.includes('?')?'&':'?'}id=${encodeURIComponent(params.get('id') || 'demo')}`; }
async function loadConfig(){
  const id = params.get('id');
  const response = await fetch(apiUrl('/api/config'));
  if (!response.ok) throw new Error('config');
  const base = await response.json();
  const config = {...base};
  if (!id || base.id === 'demo') {
    ['name','city','phone','calLink'].forEach(k => { if (params.get(k)) config[k] = params.get(k); });
  }
  state.config = config;
  document.documentElement.style.setProperty('--brand', config.primaryColor || '#0f766e');
  if (id && id !== 'demo') {
    const license = await fetch(apiUrl('/api/check-license')).then(r => r.json());
    state.license = license.active === true;
  }
}
function header(){
  const c=state.config;
  return `<header class="bg-slate-950 px-6 pb-7 pt-8 text-white"><div class="mb-8 flex items-center justify-between"><div><p class="text-xs font-bold uppercase tracking-[.2em] text-teal-300">${safeText(c.city)}</p><h1 class="mt-1 text-2xl font-black tracking-tight">${safeText(c.name)}</h1></div><div class="rounded-full bg-white/10 px-3 py-2 text-xs font-bold">FREE INSPECTION</div></div><h2 class="max-w-sm text-3xl font-black leading-tight">Get your roof quote and book an inspection.</h2><p class="mt-3 max-w-md text-sm leading-6 text-slate-300">Answer four quick questions. We’ll show a ballpark range and help you reserve a convenient time.</p></header>`;
}
function badges(){return `<div class="grid grid-cols-3 gap-2 border-b border-slate-100 px-6 py-4 text-center text-[10px] font-bold text-slate-600"><div>★ 5-STAR RATED</div><div>✓ LICENSED & INSURED</div><div>✓ NO OBLIGATION</div></div>`}
function progress(){return `<div class="mb-6"><div class="mb-2 flex justify-between text-xs font-bold text-slate-500"><span>Step ${state.step} of 4</span><span>${Math.round(state.step/4*100)}%</span></div><div class="h-2 overflow-hidden rounded-full bg-slate-100"><div class="h-full rounded-full bg-brand transition-all" style="width:${state.step/4*100}%"></div></div></div>`}
function render(){
  if(!state.config) {app.innerHTML='<div class="p-10 text-center">Loading booking portal…</div>';return;}
  if(!state.license){app.innerHTML=`${header()}<section class="p-6"><div class="rounded-2xl bg-amber-50 p-6 text-center"><div class="mb-3 text-3xl">⏸</div><h2 class="text-xl font-black">Booking portal paused</h2><p class="mt-2 text-sm leading-6 text-slate-600">Please contact ${safeText(state.config.name)} directly at <a class="font-bold text-brand underline" href="tel:${safeTel(state.config.phone)}">${safeText(state.config.phone)}</a>.</p></div></section>`;return;}
  app.innerHTML=`${header()}${badges()}<section class="p-6">${state.step<4?formStep():leadStep()}</section>`;
}
function formStep(){const s=steps[state.step-1];return `${progress()}<h3 class="text-xl font-black">${s.title}</h3><div class="mt-5 grid gap-3">${s.options.map(([value,label])=>`<button data-value="${value}" class="choice flex items-center justify-between rounded-xl border border-slate-200 p-4 text-left font-bold transition hover:border-brand hover:bg-teal-50 ${state.answers[s.key]===value?'border-brand bg-teal-50':''}">${label}<span class="text-brand">→</span></button>`).join('')}</div><p class="mt-6 text-center text-xs text-slate-400">No payment required. Estimates are for planning only.</p>`}
function leadStep(){return `${progress()}<h3 class="text-xl font-black">Where should we send your quote?</h3><p class="mt-2 text-sm text-slate-500">We’ll use these details to prepare your inspection request.</p><form id="lead-form" class="mt-5 space-y-3"><input required name="name" placeholder="Your name" class="w-full rounded-xl border border-slate-200 p-4 outline-none focus:border-brand" /><input required name="contact" placeholder="Phone or email" class="w-full rounded-xl border border-slate-200 p-4 outline-none focus:border-brand" /><input required name="address" placeholder="Property address" class="w-full rounded-xl border border-slate-200 p-4 outline-none focus:border-brand" /><button class="w-full rounded-xl bg-brand p-4 font-black text-white shadow-lg shadow-teal-900/10">Show my ballpark estimate →</button></form>`}
function estimate(){const m={shingle:[6500,12500],metal:[9000,18000],tile:[12000,24000],flat:[8500,19000]}[state.answers.material]||[7000,14000];const factor={storm:1.1,leak:.9,replace:1.15,inspection:.25}[state.answers.issue]||1;return [Math.round(m[0]*factor/500)*500,Math.round(m[1]*factor/500)*500]}
function showResult(form){const d=new FormData(form);const [low,high]=estimate();const c=state.config;const cal=safeBookingUrl(c.calLink);app.innerHTML=`${header()}${badges()}<section class="p-6"><div class="rounded-2xl bg-teal-50 p-5"><p class="text-xs font-black uppercase tracking-widest text-brand">Your ballpark range</p><p class="mt-2 text-4xl font-black text-slate-950">$${low.toLocaleString()}–$${high.toLocaleString()}</p><p class="mt-2 text-sm leading-6 text-slate-600">Based on your selections. A free inspection gives you an accurate quote and checks for hidden damage.</p></div><div class="mt-6 rounded-2xl border border-slate-200 p-5"><h3 class="text-lg font-black">Book your free inspection</h3><p class="mt-1 text-sm text-slate-500">${safeText(c.name)} will confirm the final scope after seeing the roof.</p>${cal?`<iframe title="Book inspection" src="${safeText(cal)}" class="mt-4 h-[520px] w-full rounded-xl border-0"></iframe>`:`<a href="tel:${safeTel(c.phone)}" class="mt-4 block rounded-xl bg-brand p-4 text-center font-black text-white">Call ${safeText(c.phone)} to book</a>`}</div><p class="mt-5 text-center text-xs text-slate-400">Estimate prepared for ${safeText(d.get('name'))} · ${safeText(d.get('address'))}</p></section>`}
app.addEventListener('click', e=>{const button=e.target.closest('.choice');if(!button)return;const s=steps[state.step-1];state.answers[s.key]=button.dataset.value;state.step++;render();});
app.addEventListener('submit',e=>{e.preventDefault();showResult(e.target);});
loadConfig().then(render).catch(()=>{app.innerHTML='<div class="p-10 text-center text-red-600">This booking portal could not load its configuration.</div>';});
