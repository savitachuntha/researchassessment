'use strict';
/* ===== 12 · three-tab shell · simplified investor inputs · FAR-bonus scenario ===== */
/* ---------- FAR: base input + optional +20% bonus (applied only when eligibility is confirmed) ---------- */
AV.bonus=true;AV.farIn=null;AV._ap=null;AV._apm=1;
function syncFar(){const m=AV.bonus?1.2:1;
  if(AV._ap!=null&&Math.abs(AS.far-AV._ap)>1e-9)AV.farIn=AS.far/(AV._apm||1);
  if(AV.farIn==null)AV.farIn=AS.far;
  AS.far=+(AV.farIn*m).toFixed(4);AV._ap=AS.far;AV._apm=m}
function farCalc(L){const base=AV.farIn??AS.far,land=AV.land,mk=f=>{const s=AS.far;AS.far=f;try{return physical()}finally{AS.far=s}};
  const P0=AV.bonus?mk(base):L.P,P1=AV.bonus?L.P:mk(+(base*1.2).toFixed(4));
  return{base,land,theo0:land*base,theo1:land*base*1.2,bonus:land*base*.2,g0:[P0.gLo,P0.gHi],g1:[P1.gLo,P1.gHi],applied:!!AV.bonus,uplift:Math.max(0,P1.gHi-P0.gHi),P0,P1}}
const _runAdv12=runAdvisor;
runAdvisor=function(){syncFar();AV.con=new Set(['open']);return _runAdv12()};
/* ---------- dynamic investment range per class (programme-based, for the current site) ---------- */
function calcRanges(){syncFar();let P;try{P=physical()}catch(e){return null}const out={};
  CL7.forEach(c=>{try{const t=testClass(c,P);out[c.id]={inv:t.inv,K:t.K,kr:t.kRange,res:t.res,why:t.why}}catch(e){out[c.id]=null}});return{P,out}}
const rngTxt=r=>r&&r.inv?`฿${fmt(Math.round(r.inv[0]/1e6))}–${fmt(Math.round(r.inv[1]/1e6))}M`:'n/a';
function updateRanges(){const q=$('#avq');if(!q||!$('#av_budget'))return;const R=calcRanges();if(!R)return;AV.ranges=R;
  $$('#avq [data-cls]').forEach(i=>{const id=i.dataset.cls;if(id==='open')return;const em=i.parentElement.querySelector('em');if(em){em.textContent=rngTxt(R.out[id]);em.title=R.out[id]&&R.out[id].inv?`Programme investment for ${R.out[id].kr?R.out[id].kr[0]+'–'+R.out[id].kr[1]:R.out[id].K} keys on this site, excl. land (low–high cost case)`:'No viable scheme on this site'}});
  const sel=AV.cls.has('open')?CL7:CL7.filter(c=>AV.cls.has(c.id)),bud=AV.budget*1e6,s=$('#av_rsum'),h=$('#av_bhint');
  if(s)s.innerHTML=AV.cls.has('open')?`<b>All classes compared</b> · programme investment ${(()=>{const v=sel.map(c=>R.out[c.id]).filter(r=>r&&r.inv);return v.length?`฿${fmt(Math.round(Math.min(...v.map(r=>r.inv[0]))/1e6))}–${fmt(Math.round(Math.max(...v.map(r=>r.inv[1]))/1e6))}M`:'n/a'})()}`:sel.map(c=>`<span><b>${c.n}</b> ${rngTxt(R.out[c.id])}${R.out[c.id]&&R.out[c.id].kr?` · ${R.out[c.id].kr[0]}–${R.out[c.id].kr[1]} keys`:''}</span>`).join('');
  if(h){const ok=sel.filter(c=>{const r=R.out[c.id];return r&&r.inv&&bud>=r.inv[1]}).length,part=sel.filter(c=>{const r=R.out[c.id];return r&&r.inv&&bud>=r.inv[0]&&bud<r.inv[1]}).length;
    h.innerHTML=sel.length===1?(()=>{const r=R.out[sel[0].id];if(!r||!r.inv)return'No viable scheme for this class on the current site.';return bud>=r.inv[1]?`Covers the full range · headroom <b>฿${fmt(Math.round((bud-r.inv[1])/1e6))}M</b>`:bud>=r.inv[0]?`Covers the low case only · <b>฿${fmt(Math.round((r.inv[1]-bud)/1e6))}M</b> short of the high case`:`Below the low case by <b>฿${fmt(Math.round((r.inv[0]-bud)/1e6))}M</b>`})():`Fully covers ${ok} class${ok===1?'':'es'}${part?`, low case only for ${part}`:''} of ${sel.length}`}
  const f=$('#av_far2');if(f){const L0={P:R.P},fc=farCalc(L0);f.innerHTML=`FAR ${fmt(fc.base,2)} + 20% bonus = <b>${fmt(AS.far,2)}</b> · maximum FAR-permitted GFA <b>${fmt(Math.round(fc.theo1))} m²</b> · building envelope capacity <b>${fmt(Math.round(R.P.envCap??R.P.gHi))} m²</b>`}}
let _urT=0;const deferRanges=()=>{clearTimeout(_urT);_urT=setTimeout(updateRanges,180)};
/* ---------- left panel ---------- */
const _renderQ12=renderQ;
renderQ=function(){_renderQ12();const q=$('#avq');
  AV.con=new Set(['open']);
  const cs=[...q.querySelectorAll('.qs')].find(x=>x.querySelector('[data-con]'));if(cs)cs.remove();
  const clsS=[...q.querySelectorAll('.qs')].find(x=>x.querySelector('[data-cls]'));
  // classification: several classes may be selected; dynamic range shown on every class
  clsS.querySelector('.qc2').insertAdjacentHTML('beforebegin','<div class="qnote">Programme investment for your site, excl. land</div>');
  clsS.insertAdjacentHTML('beforeend','<div class="qrs" id="av_rsum"></div>');
  const nm=id=>(CL7.find(c=>c.id===id)||{}).n;
  const sumS=()=>{const s=$('#av_cls_s');if(s)s.textContent=AV.cls.has('open')?'· open':'· '+[...AV.cls].map(nm).join(', ')};
  const multi=()=>$$('#avq [data-cls]').forEach(i=>i.onchange=()=>{const v=i.dataset.cls,s=AV.cls;s.clear();if(v==='open'||!i.checked)s.add('open');else s.add(v);$$('#avq [data-cls]').forEach(x=>x.checked=s.has(x.dataset.cls));sumS();updateRanges()});
  $$('#avq [data-cls]').forEach(x=>x.checked=AV.cls.has(x.dataset.cls));multi();sumS();
  // budget: one exact figure, below the classification
  const inp=$('#av_budget'),old=inp.closest('label');
  const bs=document.createElement('div');bs.className='qs qbud';bs.innerHTML='<div class="qsh">Budget <small class="qsub">฿ million, excl. land · exact figure</small></div><div class="qbr"><span>฿</span><span class="qbw"></span><span>million</span></div><div class="qrs" id="av_bhint"></div><div class="qrec" id="av_rec"></div>';
  bs.querySelector('.qbw').appendChild(inp);old.remove();clsS.after(bs);inp.removeAttribute('placeholder');
  $('#av_dinfo').insertAdjacentHTML('afterend','<div class="qd" id="av_far2"></div>');
  $('#av_far').value=AV.farIn??AS.far;{const h=$('#av_far').parentElement.querySelector('.avh');if(h)h.textContent='';}
  $('#av_far').oninput=e=>{const v=+e.target.value;if(v>0){AV.farIn=v;syncFar();const m=$('#s09 .avin[data-k="far"]');if(m)m.value=AS.far;const d=$('#av_dinfo b:nth-of-type(2)');updateRanges()}};
  if(!q._r12){q._r12=1;q.addEventListener('input',deferRanges)}
  updateRanges();
};
/* ---------- three tabs ---------- */
showTab=function(t){$$('.avtabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));['adv','map','res'].forEach(k=>{const el=$('#tab-'+k);if(el)el.hidden=k!==t});window.scrollTo(0,0);
  setTimeout(()=>{if(t==='map'&&MAP){MAP.invalidateSize();focusZone(S.zone)}if(t==='adv'&&MAP2){MAP2.invalidateSize();if(window.fitMap2)fitMap2()}},90)};
function renderMZ(){const host=$('#mzones');if(!host)return;
  host.innerHTML=ZONES.map(z=>`<button type="button" class="mzb ${S.zone===z?'on':''}" data-zc="${z}" style="--zc:${ZC[z]}"><b>${z}</b><span>${ZT[z]}</span></button>`).join('')+`<button type="button" class="mzb ${S.zone==='ALL'?'on':''}" data-zc="ALL" style="--zc:#6B7280"><b>All</b><span>Compare all four zones</span></button>`;
  $$('#mzones [data-zc]').forEach(b=>b.onclick=()=>{setZone(b.dataset.zc)});
  const zs=S.zone==='ALL'?ZONES:[S.zone],hs=exist(HS).filter(h=>zs.includes(h.zone)),pipe=HS.filter(h=>!isEx(h)&&zs.includes(h.zone)&&h.id!==39),adr=nn(hs.map(h=>h.adr));
  const cl=CLASSES.map(c=>{const a=hs.filter(h=>h.mclass===c),p=nn(a.map(h=>h.adr));return a.length?`<tr><td>${c}</td><td class="n">${a.length}</td><td class="n">${fmt(sum(nn(a.map(h=>h.keys))))}</td><td class="n">${p.length?'฿'+fmt(r100(median(p))):'—'}</td></tr>`:''}).join('');
  $('#mzinfo').innerHTML=`<div class="mzh"><small>${S.zone==='ALL'?'All four riverside zones':S.zone+' · '+ZN[S.zone]}</small><b>${S.zone==='ALL'?'Riverside hotel market':ZT[S.zone]}</b></div>
   <div class="mzk"><div><b>${hs.length}</b><small>existing hotels</small></div><div><b>${fmt(sum(nn(hs.map(h=>h.keys))))}</b><small>known keys</small></div><div><b>${pipe.length}</b><small>pipeline</small></div><div><b>${adr.length?'฿'+fmt(r100(median(adr))):'—'}</b><small>median ADR</small></div></div>
   <table class="mzt"><thead><tr><th>Class</th><th class="n">Hotels</th><th class="n">Keys</th><th class="n">Median ADR</th></tr></thead><tbody>${cl}</tbody></table>
   <p class="mzn">Click a hotel marker for rooms, rates, amenities and positioning. Use the filters above the map to isolate a classification. Zones are analytical hotel-sample envelopes, not statutory zoning. ADR is mostly estimated — see the ADR type in each hotel profile.</p>`}
const _renderAll12=renderAll;renderAll=function(){_renderAll12();try{renderMZ()}catch(e){console.error(e)}};
function initTabs12(){
  const host=$('#mapHost'),mw=$('#mapwrap');if(host&&mw){host.appendChild(mw);const hint=document.createElement('div');hint.className='hint';hint.textContent='Zones are indicative hotel-sample envelopes, not statutory zoning.';host.appendChild(hint)}
  $$('#s09 .avin[data-k="far"]').forEach(i=>{const sp=i.closest('label')&&i.closest('label').querySelector('span');if(sp)sp.textContent='Plot ratio applied (FAR input; ×1.2 — +20% bonus included)'});
  const secs=$('#mtsecs');if(secs){secs.hidden=true;secs.style.display='none'}if(secs)['s01','s02','s02d','s03','s06'].forEach(id=>{const e=$('#'+id);if(e)secs.appendChild(e)});
  const h1=$('#s01 .sechead h2');if(h1){h1.textContent='hotel database';const p=$('#s01 .sechead p');if(p)p.textContent='All 47 hotels, sortable. Select a row for the full hotel profile.'}
  {const h=$('#s07 .sechead h2');if(h)h.textContent='sources & verification';const p2=$('#s07 .sechead p');if(p2)p2.textContent='Research sources, regulatory references and verification status.'}
  const nav=[['m_cost','1 · Construction cost & classes'],['m_site','2 · Site & finance'],['m_reg','3 · Regulations'],['m_calc','4 · Calculation methods'],['m_mkt','5 · Market evidence']];
  $('#resnav').innerHTML=nav.map(([id,l])=>`<a href="#${id}">${l}</a>`).join('');
  $('#hero').style.display='none';
  const main=$('#tab-res main');['s09'].forEach(id=>{const e=$('#'+id);if(e)main.appendChild(e)});
  {const ids={'Evidence status':'m_ev','Competitor evidence':'m_ev2','1 ·':'m_cost','2 ·':'m_site','3 ·':'m_reg','4 ·':'m_calc','5 ·':'m_mkt'};$$('#s09 h3').forEach(h=>{const t=h.textContent.trim();for(const k in ids)if(t.startsWith(k)){h.id=ids[k];h.style.scrollMarginTop='120px';break}})}
  {let hd=$('#res_hidden');if(!hd){hd=document.createElement('div');hd.id='res_hidden';hd.hidden=true;hd.style.display='none';document.body.appendChild(hd)}['s04','s05','s07','s08','s10'].forEach(id=>{const e=$('#'+id);if(e)hd.appendChild(e)})}
  const ev=`<div class="evb"><h3>Evidence status — what is verified and what is assumed</h3><div class="evg">
   <div class="ev v"><b>Verified evidence</b><ul><li>Hotel facts, keys, room types, rates and amenity flags: the research workbook (47 hotels, 288 room types) and the QGIS package</li><li>BMA Building Control Ordinance B.E. 2544: road-height plane (cl. 49), road setback (cl. 50), open space (cl. 55), hotel parking (cl. 84), entrance and parking road (cl. 88, 90)</li><li>Ministerial Regulation 33 (high-rise and extra-large buildings) and MR 55 cl. 42 (6 m river setback)</li><li>Cost benchmark: Arcadis Construction Cost Handbook 2026; market context: Knight Frank 1H 2026</li></ul></div>
   <div class="ev a"><b>Model assumptions</b><ul><li>Plot ratio (FAR) is a user input; the achievable GFA includes the +20% FAR bonus (FAR × 1.2). The bonus is not automatic: it is a planning assumption that depends on qualifying public-benefit measures and must be confirmed with the BMA for this parcel</li><li>Riverbank height bands (8 m / 16 m) assumed to cover the stretch; plot depth ≥ 17 m and room floor plate ≥ 400 m² are design minimums</li><li>Construction cost, fees, contingency, occupancy, ramp-up, cost structure and room mix</li><li>ADR realisation factors that turn published rates into estimated ADR; concept scoring weights</li></ul></div>
   <div class="ev u"><b>Not verified — check before commitment</b><ul><li>Parcel land-use zoning (FAR / OSR), heritage limits (Z2) and flood levels</li><li>Whether the riverbank height bands apply, and whether the +20% FAR bonus (public-benefit measures, parcel-specific) can be obtained for the actual parcel</li><li>Clause wording of the 2544 ordinance (source scan partly garbled): confirm against the Royal Gazette text</li><li>Reported ADR exists for few hotels; most ADRs are estimates. Zones Z1–Z4 are analytical, not statutory zoning</li></ul></div></div>
   <h3>Competitor evidence, concept and FAR bonus — how they are derived</h3><ul class="rl"><li><b>Competitor set (same zone only):</b> up to six existing hotels in the selected zone. Same-class hotels are <b>Direct Competitors</b>; hotels of other classes are <b>Secondary Competitors</b>, ranked by class distance (most related) and then best performance (highest ADR). The set is capped at six hotels: direct competitors first, then the highest-ranked secondary competitors. The same ordered set feeds the Comparable Hotels table, the Competitor Amenities table and the Recommended Concept. ADR statistics use the primary comparables (same class, unadjusted) and, only when there are 2 or fewer of them, secondary comparables (other classes in the same zone) whose ADR is first multiplied by the citywide median ADR of the target class ÷ that of their own class; Ultra-Luxury secondaries are the Ultra-Luxury hotels of other zones, moved by a location index. Other hotels shown are context only.</li><li><b>ADR benchmark:</b> minimum, average, median and maximum of the direct set (or of the class-adjusted proxy); recommended range = 25th–75th percentile; projected base ADR = median rounded to ฿100. Published nightly rates are shown separately from estimated ADR.</li><li><b>Room mix:</b> entry room, mid-range room and entry suite sizes of the comparable hotels are benchmarked against the model's sizes before the mix is shown.</li><li><b>Concept:</b> scored from the positioning, facilities and target guests of the competitor set above (direct competitors first, then secondary; size and ADR evidence), the zone profile and demand, and a penalty where three or more peers already use the same label. No brand or operator is recommended.</li><li><b>FAR bonus:</b> the Bangkok Comprehensive Plan B.E. 2556 allows bonuses of up to 20% for qualifying public-benefit measures; it is not automatic. In this model the bonus is included in the achievable GFA (land × FAR × 1.2), so every figure that follows assumes it is obtained; if the parcel does not qualify, GFA, keys and investment would be lower (about 17% less floor area).</li></ul></div>`;
  /* evidence block removed: tab 03 keeps sections 1–5 only */
  S.zone=AV.zone;renderMZ();
  if(MAP)setTimeout(()=>MAP.invalidateSize(),200);
}
window.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{try{initTabs12();updateRanges()}catch(e){console.error(e);document.body.insertAdjacentHTML('afterbegin','<pre style="color:red;padding:20px">'+e.stack+'</pre>')}},60));

/* ---------- recommended budget when "Open to recommendation" is ticked ---------- */
function recBud(){const el=document.getElementById('av_rec');if(!el)return;const T=LAST&&LAST.T;
  const open=AV.cls.has('open');
  document.querySelectorAll('#avq .qc2 .qck').forEach(l=>{const n=l.querySelector('span');if(!n)return;const id=l.querySelector('[data-cls]')?.dataset.cls,c=CL7.find(x=>x.id===id);n.classList.toggle('isrec',!!(open&&T&&c&&T.cl.id===id))});
  if(open&&T&&T.inv){el.innerHTML=`<small>Recommended budget</small><b>฿${fmt(Math.round(T.inv[0]/1e6))}–${fmt(Math.round(T.inv[1]/1e6))}M</b><i>${T.cl.n} · excl. land</i>`;el.style.display='block'}
  else if(open&&LAST&&LAST.stopSel){el.innerHTML='<small>Recommended budget</small><i>No class passes on this site — see the dashboard</i>';el.style.display='block'}
  else{el.innerHTML='';el.style.display='none'}}
{const _g=generate;generate=function(){const r=_g.apply(this,arguments);try{recBud()}catch(e){}return r}}
{const _u=updateRanges;updateRanges=function(){const r=_u.apply(this,arguments);try{recBud()}catch(e){}return r}}
document.addEventListener('change',e=>{if(e.target.closest&&e.target.closest('#avq [data-cls]'))setTimeout(()=>{try{recBud()}catch(_){}},0)});
window.addEventListener('load',()=>setTimeout(()=>{try{recBud()}catch(e){}},300));
