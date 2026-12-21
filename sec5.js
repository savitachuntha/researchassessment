'use strict';
/* ---------- 9. calculator ---------- */
function curMode(){return S.adv.river==='yes'?1:S.adv.river==='no'?2:0}
function viewCalc(){
  const a=S.adv,c=S.calc;const inp=(id,l,v,ph,step)=>`<label class="f">${l}</label><input type="number" id="c_${id}" value="${v??''}" placeholder="${ph||''}" step="${step||'any'}">`;
  return `<div class="note warn">Model = workbook sections C–D (same formulas, generalised). Yellow-flag defaults are <b>assumptions</b>, not regulations: floor-to-floor 3.4 m, minimum tower plate 600 m², OSR 5%, construction GFA ÷ FAR area 1.15, slenderness ≤ 6. Theoretical FAR area is <b>not</b> confirmed planning permission.</div>
  <div class="brief" style="grid-template-columns:300px minmax(0,1fr)"><div class="card" style="padding:14px"><b>Adjustable inputs</b>
   ${inp('land','Land area (m²)',S.land)}${inp('far','FAR (plot ratio)',S.far)}${inp('frontage','River / site frontage (m)',a.frontage,'unknown')}${inp('depth','Site depth (m)',a.depth,'unknown')}
   <label class="f">Direct riverfront?</label><select id="c_river"><option value="unknown">Unknown — test both</option><option value="yes">Yes — BMA height bands (Case 1)</option><option value="no">No — general setbacks (Case 2)</option></select>
   ${inp('sbRiver','Riverbank setback (m)',a.sbRiver,'6')}${inp('sbSide','Side / rear setback (m)',a.sbSide,'6')}${inp('osr','OSR (%)',a.osr,'5 (assumed)')}${inp('height','Height limit (m)',a.height,'none')}
   ${inp('f2f','Floor-to-floor height (m)',c.f2f,'','0.1')}${inp('cf','Construction GFA ÷ FAR area (circulation, service, basements)',c.cf,'','0.01')}${inp('minPlate','Min. tower floor plate (m²)',c.minPlate)}
   <label class="f">GFA per key (m²)</label><select id="c_gpk">${CONCEPTS.map(k=>`<option value="${k.id}">${k.name} — ${k.gpk} m²/key</option>`).join('')}</select>
  </div><div id="calcout"></div></div>`;
}
function bindCalc(){
  const sel=(id,v)=>{const e=$('#'+id);if(e)e.value=v};sel('c_river',S.adv.river);sel('c_gpk',activeConcept().id);
  const map={land:v=>S.land=Math.max(1,+v||1),far:v=>S.far=Math.max(.1,+v||.1),frontage:v=>S.adv.frontage=v,depth:v=>S.adv.depth=v,sbRiver:v=>S.adv.sbRiver=v,sbSide:v=>S.adv.sbSide=v,osr:v=>S.adv.osr=v,height:v=>S.adv.height=v,f2f:v=>S.calc.f2f=+v||3.4,cf:v=>S.calc.cf=+v||1.15,minPlate:v=>S.calc.minPlate=+v||600};
  Object.entries(map).forEach(([k,fn])=>{const e=$('#c_'+k);e.oninput=()=>{fn(e.value);syncBriefInputs();calcOut();renderNavCtx()}});
  $('#c_river').onchange=e=>{S.adv.river=e.target.value;syncBriefInputs();calcOut();renderNavCtx()};
  $('#c_gpk').onchange=e=>{S.concept=e.target.value;calcOut()};
  calcOut();
}
function syncBriefInputs(){const set=(id,v)=>{const e=$('#'+id);if(e&&document.activeElement!==e)e.value=v};set('in_land',S.land);set('in_far',S.far);['frontage','depth','osr','height','sbRiver','sbSide'].forEach(k=>set('a_'+k,S.adv[k]));set('a_river',S.adv.river);const t=$('#theo');if(t)t.textContent=fmt(S.land*S.far)+' m²'}
function calcOut(){
  const el=$('#calcout');if(!el)return;const cs=capSummary(),{P,dims,res,mode}=cs;const cn=activeConcept();
  if(S.cfg>=res.length)S.cfg=0;const r=res[S.cfg],kase=S.casesel==='auto'?(mode===2?2:1):+S.casesel;
  const c=kase===1?r.c1:r.c2;const keys=a=>Math.floor(a/cn.gpk);
  const card=(n,l,s)=>`<div class="kpi"><div class="n" style="font-size:30px">${n}</div><div class="l">${l}</div><div class="s">${s||''}</div></div>`;
  el.innerHTML=`${dims.note?`<div class="note warn">${esc(dims.note)}</div>`:''}
  <div class="flt" style="margin-bottom:10px">${dims.configs.length>1?dims.configs.map((k,i)=>`<span class="chip ${S.cfg===i?'on':''}" data-cfg="${i}">${k.name}: ${fmt(k.W,0)} × ${fmt(k.D,0)} m</span>`).join(''):`<span class="chip on">${dims.configs[0].name}: ${fmt(dims.configs[0].W,0)} × ${fmt(dims.configs[0].D,0)} m</span>`}
   <span class="k hint" style="margin-left:10px">Case</span>${[['auto','Auto'],['1','1 · riverbank height bands'],['2','2 · general setbacks only']].map(([v,l])=>`<span class="chip ${S.casesel===v?'on':''}" data-case="${v}">${l}</span>`).join('')}</div>
  <div class="kpis">${card(fmt(r.theo),'Theoretical FAR area m²','land × FAR; not permission')}${card(fmt(c.ach),'Physically achievable m²',`Case ${kase} · ${pct(c.share)} of theoretical`)}${card(fmt(c.far,2),'Achievable FAR',`vs ${S.far} requested`)}${card(fmt(c.cgfa),'Construction GFA m²',`× ${S.calc.cf} (non-FAR areas)`)}${card(fmt(keys(c.ach)),'Indicative keys',`${cn.name} @ ${cn.gpk} m²/key`)}${kase===1?card(c.viable&&c.tSt?`${c.tSt} st · ${fmt(c.tH,0)} m`:'No tower',`Tower beyond ${P.band2} m`,c.viable?'plate '+fmt(c.tPlate)+' m²':`plate ${fmt(c.tPlate)} m² < ${S.calc.minPlate} m² min.`):card(`${c.need} st · ${fmt(c.h,0)} m`,'Building height',`plate ${fmt(c.plate2)} m²`)}${kase===1?card(c.openOK?'Pass':'Fail','Open-space check',`unbuilt ${fmt(c.unbuilt)} ≥ required ${fmt(c.reqOpen)} m²?`):''}</div>
  <div class="grid" style="grid-template-columns:1fr"><div class="massing" style="padding:10px"><b style="font-size:12px">Section — heights vs riverbank bands</b>${sectionSVG(P,r,kase)}</div><div class="massing" style="padding:10px"><b style="font-size:12px">Plan — setbacks &amp; footprint</b>${planSVG(r,P,kase)}<div class="hint">Red: ${P.s} m riverbank no-build · grey: ${P.p} m side/rear fire road &amp; high-rise setback (counted once).</div></div></div>
  <h4>All site configurations × cases</h4><div class="tw free"><table><thead><tr><th>Site</th><th class="num">Theoretical m²</th><th class="num">Case 1 achievable</th><th class="num">%</th><th class="num">Case 2 achievable</th><th class="num">%</th>${CONCEPTS.map(k=>`<th class="num" title="${k.gpk} m²/key">${k.name.split(' ')[0]} ${k.gpk}</th>`).join('')}</tr></thead><tbody>${res.map(x=>`<tr style="${x===r?'background:#F1ECE0':''}"><td>${x.cfg.name} (${fmt(x.cfg.W,0)}×${fmt(x.cfg.D,0)})</td><td class="num">${fmt(x.theo)}</td><td class="num">${fmt(x.c1.ach)}</td><td class="num">${pct(x.c1.share)}</td><td class="num">${fmt(x.c2.ach)}</td><td class="num">${pct(x.c2.share)}</td>${CONCEPTS.map(k=>`<td class="num">${fmt(Math.floor(x.c1.ach/k.gpk))} – ${fmt(Math.floor(x.c2.ach/k.gpk))}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="hint">Keys columns show Case 1 – Case 2 (FAR-counted area ÷ GFA per key, rounded down). Mode: ${mode===1?'direct riverfront (Case 1)':mode===2?'outside controlled stretch (Case 2)':'riverfront status unknown — both cases shown'}.</div>
  ${roadCheck()}<div class="note">Not modelled: heritage height limits (ศ. zones), EIA scope, fire-fighting access detail, parking, structural/economic viability of slender towers. MR 33 high-rise (≥ 23 m) and extra-large (≥ 10,000 m²) rules apply to scenarios above those thresholds.</div>`;
  $$('#calcout [data-cfg]').forEach(b=>b.onclick=()=>{S.cfg=+b.dataset.cfg;calcOut()});$$('#calcout [data-case]').forEach(b=>b.onclick=()=>{S.casesel=b.dataset.case;calcOut()});
}
function roadCheck(){const rf=advNum(S.adv.roadFront),rw=advNum(S.adv.roadWidth);const big=S.land*S.far*1.15>30000;const need=big?18:10;
  const st=rf==null||rw==null?['Unknown — must be confirmed for the site','bad']:rf>=12&&rw>=need?[`Passes screening (${rf} m frontage on ${rw} m road)`,'ok']:[`Fails screening — needs ≥ 12 m frontage on ≥ ${need} m road`,'bad'];
  return `<div class="note">MR 33 cl. 2 public-road access: <span class="tag ${st[1]}">${st[0]}</span> <span class="hint">(≥ 12 m frontage on a public road of ≥ 10 m ROW, ≥ 18 m if building > 30,000 m²)</span></div>`}
/* ---------- 10. recommendation ---------- */
function compSet(cn,z){let c=exist(HS).filter(h=>h.grade===cn.grade&&h.adr!=null&&(z==='ALL'||h.zone===z));let scope='same zone';if(c.length<3){c=exist(HS).filter(h=>h.grade===cn.grade&&h.adr!=null);scope='all zones (fewer than 3 in zone)'}return{c,scope}}
function recoData(z){
  const R=ZREC[z],cn=S.concept?concept(S.concept):concept(R.main),cs=capSummary(),keysLo=Math.floor(cs.min/cn.gpk),keysHi=Math.floor(cs.max/cn.gpk);
  const cm=compSet(cn,z),adrs=nn(cm.c.map(h=>h.adr)),seas=cm.c.filter(h=>h.season_ok==='Yes'&&h.low!=null&&h.high!=null);
  const ex=exist(HS).filter(h=>h.zone===z&&h.keys!=null),zk=nn(exist(HS).filter(h=>h.zone===z&&h.grade===cn.grade).map(h=>h.keys));
  return{R,cn,cs,keysLo,keysHi,cm,adrs,seas,zk,zmedKeys:median(nn(ex.map(h=>h.keys)))};
}
function renderS05(){
  const z=S.zone;delete SUMC.s05;
  if(z==='ALL'){
    const body=`<div class="note warn">No zone selected. A single recommendation needs a location — each zone’s positioning hypothesis is computed below on the same ${fmt(S.land)} m² × FAR ${S.far} brief. <b>Choose a zone</b> for the full recommendation.</div><div class="grid g2">${ZONES.map(zz=>{const d=recoData(zz),a=d.adrs;return `<div class="card" style="border-top:4px solid ${ZC[zz]}"><h4 style="margin-top:0">${ztag(zz)} ${ZN[zz]}</h4><b>${d.R.label}</b><div class="hint">${esc(d.cn.cls)} · ${d.row.status.toLowerCase()} · planning case ${d.keysMid} keys (physical capacity ${fmt(d.keysLo)}–${fmt(d.keysHi)}) · projected ADR ~${thbT(adrR(d.row.pr.base))}</div><p style="font-size:13px">${esc(d.R.usp)}</p><button class="btn" onclick="setZone('${zz}')">Choose ${zz}</button></div>`}).join('')}</div>`;
    $('#s05').innerHTML=decSec('s05',body,{noSum:true,inline:true});
  }else{
    $('#s05').innerHTML=decSec('s05',recoDeep(z),{html:recoNew(z)});
  }
  bindReco();bindReco2();
}
function progDefaults(cn){return cn.gpk>=140?{rooms:40,circ:25,fb:9,well:7,pool:3,meet:3,rec:2,pub:11}:{rooms:46,circ:24,fb:8,well:4,pool:2,meet:5,rec:2,pub:9}}
const PROGL={rooms:'Guestrooms (net)',circ:'Back-of-house & circulation',fb:'Restaurants & bars',well:'Wellness & spa',pool:'Pool & fitness',meet:'Meeting & events',rec:'Recreation (kids, garden)',pub:'Public & arrival'};
const PROGC={rooms:'#14213D',circ:'#8A8F9B',fb:'#C29A55',well:'#6E9C85',pool:'#6D8DB3',meet:'#A784A3',rec:'#B7791F',pub:'#5C7BA6'};
function recoDetail(z){
  const d=recoData(z),{R,cn,cs}=d,a=d.adrs,seasL=nn(d.seas.map(h=>h.low)),seasH=nn(d.seas.map(h=>h.high));
  const keysLo=d.keysLo,keysHi=d.keysHi,target=keysLo;
  if(!S.prog||S.prog.cn!==cn.id)S.prog={cn:cn.id,v:progDefaults(cn)};
  const pv=S.prog.v;const stdRooms=D.rooms.filter(r=>d.cm.c.some(h=>h.id===r['Hotel No.'])&&typeof r['Size (m²)']==='number');
  const allR=D.rooms.filter(r=>typeof r['Size (m²)']==='number'),pick=(cat)=>{let a=stdRooms.filter(r=>r.Category===cat).map(r=>r['Size (m²)']);if(a.length<3)a=allR.filter(r=>r.Category===cat&&D.hotels.some(h=>h.id===r['Hotel No.']&&h.grade===cn.grade)).map(r=>r['Size (m²)']);if(!a.length)a=allR.filter(r=>r.Category===cat).map(r=>r['Size (m²)']);return median(a)};const stdSz=pick('Room'),suSz=pick('Suite');
  const mix=S.mix||{std:cn.gpk>=140?55:65,sup:25,suite:cn.gpk>=140?20:10};
  const ex=exist(HS).filter(h=>h.zone===z);const sz=zs(z);
  const risks=[];
  if(z==='Z2')risks.push('Heritage / conservation (ศ. zones): 16 m height limit in Inner Rattanakosin and Fine Arts Department review can cap capacity far below the theoretical FAR area.');
  if(z==='Z3')risks.push(`High competitive intensity: Z3 holds ${pct(sz.keys/sum(ZONES.map(k=>zs(k).keys)))} of known existing keys and ${zs('Z3').up.length} pipeline hotels (${fmt(zs('Z3').pipeKeys)} keys).`);
  if(z==='Z2'&&zs('Z2').up.length)risks.push(`Pipeline: ${zs('Z2').up.map(h=>h.name+' ('+h.keys+' keys)').join(', ')}.`);
  if(z==='Z1')risks.push('Thin ADR evidence: only The Siam sits in the luxury band; other Z1 prices are low-confidence estimates, so luxury positioning is a hypothesis to test.');
  if(z==='Z4')risks.push('Weaker direct rail access in parts of the zone (research); position around shuttle boats, road access and Asiatique.');
  risks.push('Riverbank height bands are partly verified and district-specific; if the parcel sits in a controlled stretch, achievable floor area can fall well below the theoretical figure (see step 04 cases).');
  if(S.land*S.far>4000||keysHi>=80)risks.push('EIA is triggered (hotels ≥ 80 rooms or ≥ 4,000 m² floor area) — adds programme time and cost.');
  if(S.land*S.far>=10000)risks.push('Extra-large building (≥ 10,000 m²): MR 33 road-access and fire-access rules apply; road frontage/width currently '+(S.adv.roadFront&&S.adv.roadWidth?'entered':'unknown')+'.');
  const rv=cs.res[0];const bw=rv.c1.bw,rfacing=Math.floor(bw/4.2);const fl=Math.min(cs.mode===2?rv.c2.need:(rv.c1.st1+rv.c1.st2+(rv.c1.viable?rv.c1.tSt:0)),99);
  const net=keysLo*(mix.std*(stdSz||0)+mix.sup*((stdSz||0)*1.0)+mix.suite*(suSz||0))/100;
  const fcoh=quant(a,.25),fcoh2=quant(a,.75);
  const occ=advNum(S.occ);
  return `<div class="grid g2"><div class="card" style="border-top:4px solid ${ZC[z]}"><div class="hint">10.1 Recommended market positioning</div><h3 style="margin:4px 0 8px">${R.label}</h3>
  <dl class="kv"><dt>Classification</dt><dd>${cn.cls} (${cn.grade}) — <b>${cn.name}</b></dd><dt>Concept</dt><dd>${R.concept}</dd><dt>Brand / operator</dt><dd>Zone comps: ${sz.ex.filter(h=>h.grade===cn.grade).length||'no'} same-grade hotels; ${exist(HS).filter(h=>h.grade===cn.grade&&h.brand_aff==='International Chain').length} of ${exist(HS).filter(h=>h.grade===cn.grade).length} same-grade hotels market-wide are international chains → <i>chain or boutique-independent: a strategic choice, not determined by the data</i></dd><dt>Primary / secondary</dt><dd>${R.primary} / ${R.secondary} <span class="hint">(zone research, positioning)</span></dd><dt>USP</dt><dd>${R.usp}</dd></dl></div>
  <div class="card"><div class="hint">10.2 Development scale — subject to verification</div><div style="font-size:64px;font-weight:200;letter-spacing:-.05em;line-height:1">${fmt(keysLo)}${keysHi!==keysLo?`<span style="font-size:.5em;color:var(--mute)"> – ${fmt(keysHi)}</span>`:''}</div><div class="hint">indicative keys · ${fmt(cs.min)}–${fmt(cs.max)} m² achievable FAR area ÷ ${cn.gpk} m²/key (theoretical ${fmt(cs.theo)} m² → ${fmt(Math.floor(cs.theo/cn.gpk))} keys)</div>
  <dl class="kv" style="margin-top:10px"><dt>Density</dt><dd>FAR up to ${fmt(Math.min(...[cs.min]) / S.land,2)}–${fmt(cs.max/S.land,2)} achievable vs ${S.far} requested</dd><dt>Typology</dt><dd>${R.types}</dd><dt>Comparable keys</dt><dd>Median key count of same-grade existing hotels in ${z}: ${d.zk.length?fmt(median(d.zk)):'n/a (none)'} (n=${d.zk.length}); zone median all grades ${fmt(d.zmedKeys)}</dd><dt>Room sizes</dt><dd>Entry room ≈ ${stdSz?fmt(stdSz)+' m²':'n/a'}, suites ≈ ${suSz?fmt(suSz)+' m²':'n/a'} (medians of ${d.cm.c.length} same-grade comparables, ${d.cm.scope})</dd><dt>River-view strategy</dt><dd>${cs.mode===2?'Inland / near-river parcel: river views only on upper floors — verify sightlines.':`Usable river-facing facade ≈ ${fmt(bw,0)} m → ~${rfacing} bays × ${fl} floors ≈ ${fmt(rfacing*fl)} river-facing room positions (4.2 m bay assumption, upper bound).`}</dd></dl></div></div>
  <h3>Room mix <span class="tag warn">assumption — editable</span></h3><div class="card"><div class="hint">Shares are planning assumptions; the workbook lists room types but not inventory by type. Sizes come from comparables.</div>
  <div class="grid g3" style="margin-top:8px">${[['std','Standard / deluxe',stdSz],['sup','Premium / junior suite-type',stdSz],['suite','Suites',suSz]].map(([k,l,s])=>`<div><label class="f" style="margin-top:0">${l} — ${mix[k]}% · ${s?fmt(s)+' m²':'size n/a'}</label><input type="range" min="0" max="100" value="${mix[k]}" data-mix="${k}"></div>`).join('')}</div>
  <div class="hint">Total ${mix.std+mix.sup+mix.suite}% ${mix.std+mix.sup+mix.suite===100?'✓':'— adjust to 100%'} · ${fmt(keysLo)} keys → ${fmt(Math.round(keysLo*mix.std/100))} / ${fmt(Math.round(keysLo*mix.sup/100))} / ${fmt(Math.round(keysLo*mix.suite/100))} rooms · implied net room area ≈ ${fmt(net)} m².</div></div>
  <h3>10.3 Facility &amp; area programme <span class="tag warn">assumption — editable</span></h3><div class="grid g2"><div class="card"><div id="progbar">${progBar(pv,cs.min)}</div></div><div class="card"><div class="hint" style="margin-bottom:6px">Adjust shares (guestrooms take the remainder so the programme always reconciles to the achievable FAR area).</div>${Object.keys(PROGL).filter(k=>k!=='rooms').map(k=>`<div class="slide"><span style="width:150px">${PROGL[k]}</span><input type="range" min="0" max="30" value="${pv[k]}" data-prog="${k}"><b class="pill" id="pv_${k}">${pv[k]}%</b></div>`).join('')}
  <div class="note">${AML.filter(([k])=>['pool','spa','gym','meeting','restaurant','bar'].includes(k)).map(([k,l])=>{const s=amStats(d.cm.c,k);return `${l}: confirmed at ${s.y} of ${d.cm.c.length} same-grade comparables (${s.known} with a yes/no)`}).join('<br>')}</div></div></div>
  <h3>10.4 Indicative commercial positioning</h3><div class="grid g2"><div class="card"><dl class="kv"><dt>Target ADR band</dt><dd><b style="font-size:20px">${a.length?thbT(fcoh)+' – '+thbT(fcoh2):'n/a'}</b><div class="hint">interquartile range of adopted ADR, ${a.length} same-grade comparables (${d.cm.scope}); median ${thbT(median(a))}. ${d.cm.c.filter(h=>adrKind(h)==='Verified').length} verified, ${d.cm.c.filter(h=>adrKind(h)==='Estimated').length} estimated — <b>not actual performance</b>.</div></dd>
  <dt>Seasonal pricing</dt><dd>${seasL.length?`Comparable KAYAK monthly averages (n=${seasL.length}): low season median ${thbT(median(seasL))}, high season median ${thbT(median(seasH))}; avg premium ${pct(mean(nn(d.seas.map(h=>h.premium))))}. These are booking-price proxies, not ADR.`:'Insufficient comparable monthly data — further verification required.'}</dd>
  <dt>Benchmark hotels</dt><dd>${d.cm.c.sort((x,y)=>y.adr-x.adr).slice(0,6).map(h=>`<a href="#" onclick="openHotel(${h.id});return false">${esc(h.name)}</a> ${thbT(h.adr)}`).join(' · ')}</dd></dl></div>
  <div class="card"><b>Revenue scenario (optional)</b><div class="hint">Shown only if you provide an occupancy assumption. A scenario, not verified performance; no operating costs, CAPEX or returns are modelled.</div><label class="f">Assumed annual occupancy (%)</label><input type="number" id="occ" min="1" max="100" value="${S.occ}" placeholder="e.g. enter your own assumption" style="max-width:200px">
  <div style="margin-top:10px">${occ&&a.length?`Rooms revenue scenario = ${fmt(keysLo)} keys × ${thbT(median(a))} ADR × ${occ}% × 365 ≈ <b>฿${fmt(keysLo*median(a)*occ/100*365/1e6,0)} m</b> / year (RevPAR ฿${fmt(median(a)*occ/100)}). Range at P25–P75 ADR: ฿${fmt(keysLo*fcoh*occ/100*365/1e6,0)}–${fmt(keysLo*fcoh2*occ/100*365/1e6,0)} m.`:'<span class="hint">Enter an occupancy to see a scenario.</span>'}</div></div></div>
  <h3>10.5 Strategic rationale</h3><div class="grid g2"><div class="card"><ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.6">
   <li><b>Fit to location:</b> ${esc(D.zoneProfile['Unique identity'][z])}. Research opportunity: <i>${esc(D.zoneProfile['Hotel opportunity'][z])}</i>.</li>
   <li><b>Response to demand:</b> ${esc(D.zoneProfile['Main demand'][z])}; ${sz.ex.filter(h=>h.primary===R.primary).length} of ${sz.ex.length} existing hotels already position to ${R.primary}.</li>
   <li><b>Differentiation:</b> ${sz.ex.filter(h=>h.grade===cn.grade).length?`${sz.ex.filter(h=>h.grade===cn.grade).length} existing ${cn.grade} hotel(s) in ${z}: ${sz.ex.filter(h=>h.grade===cn.grade).map(h=>esc(h.name)).join(', ')} — differentiate on concept and programme, not price alone.`:`no existing ${cn.grade} hotel in ${z}’s sample; the closest comparables are in other zones, so the premium is unproven locally.`}</li>
   <li><b>Scale vs site:</b> ${fmt(keysLo)}–${fmt(keysHi)} keys from ${fmt(S.land)} m² (${fmt(S.land/1600,2)} rai); the range reflects unknown site shape and riverbank controls.</li></ul></div>
  <div class="card"><b>Key risks</b><ul style="margin:6px 0 0;padding-left:18px;font-size:13px;line-height:1.55">${risks.map(r=>`<li>${r}</li>`).join('')}</ul><b style="display:block;margin-top:10px">Required due diligence</b><div class="hint">Parcel zoning & FAR/OSR on the BMA map · riverbank ordinance coverage & setback survey · heritage/Fine Arts clearance · road access (MR 33) · EIA scoping · title & land survey · ADR/occupancy validation with an operator or STR data · pipeline supply updates.</div></div></div>
  <div class="note warn">All figures are indicative and subject to site-specific verification. Recommendation is rule-based from your research workbook; it is not a feasibility study, valuation or planning approval.</div>
  `;
}
function progBar(pv,area){const oth=sum(Object.keys(pv).filter(k=>k!=='rooms').map(k=>pv[k]));const v={...pv,rooms:Math.max(0,100-oth)};
  return `<div class="stk" style="height:34px">${Object.keys(PROGL).map(k=>`<span title="${PROGL[k]}: ${v[k]}% · ${fmt(area*v[k]/100)} m²" style="width:${v[k]}%;background:${PROGC[k]}"></span>`).join('')}</div>
  <div class="tw free" style="margin-top:10px"><table><thead><tr><th>Component</th><th class="num">Share</th><th class="num">m² (FAR-counted)</th></tr></thead><tbody>${Object.keys(PROGL).map(k=>`<tr><td><span class="dot" style="background:${PROGC[k]}"></span>${PROGL[k]}</td><td class="num">${v[k]}%</td><td class="num">${fmt(area*v[k]/100)}</td></tr>`).join('')}<tr><td><b>Total (reconciled to achievable area, conservative case)</b></td><td class="num"><b>100%</b></td><td class="num"><b>${fmt(area)}</b></td></tr></tbody></table></div>`}
function bindReco(){
  $$('[data-prog]').forEach(i=>i.oninput=()=>{S.prog.v[i.dataset.prog]=+i.value;$('#pv_'+i.dataset.prog).textContent=i.value+'%';$('#progbar').innerHTML=progBar(S.prog.v,capSummary().min)});
  $$('[data-mix]').forEach(i=>i.onchange=()=>{S.mix=S.mix||{std:65,sup:25,suite:10};const cur={...S.mix};cur[i.dataset.mix]=+i.value;S.mix=cur;renderS05()});
  const o=$('#occ');if(o)o.onchange=()=>{S.occ=o.value;renderS05()};
  bindOps();
}

function zoneMapSVG(z){
  const hs=HS.filter(h=>h.zone===z&&h.geo&&h.geo.lat!=null&&h.id!==39);
  const mx=lng=>lng,my=lat=>Math.log(Math.tan((90+lat)*Math.PI/360))*180/Math.PI;
  let a=Math.min(...hs.map(h=>h.geo.lng)),b=Math.max(...hs.map(h=>h.geo.lng)),c=Math.min(...hs.map(h=>my(h.geo.lat))),e=Math.max(...hs.map(h=>my(h.geo.lat)));
  const pw=Math.max(.012,(b-a)*.25),ph=Math.max(.012,(e-c)*.25);a-=pw;b+=pw;c-=ph;e+=ph;
  const W=720,H=Math.round(W*(e-c)/(b-a));
  const img=(B,src)=>{const bw=B[1][1]-B[0][1],t=my(B[1][0]),bt=my(B[0][0]);const sx=W/(b-a),sy=H/(e-c);return `<image href="${src}" x="${(B[0][1]-a)*sx}" y="${(e-t)*sy}" width="${bw*sx}" height="${(t-bt)*sy}" preserveAspectRatio="none"/>`};
  const dots=HS.filter(h=>h.geo&&h.geo.lat!=null&&h.id!==39).map(h=>{const x=(h.geo.lng-a)/(b-a)*W,y=(e-my(h.geo.lat))/(e-c)*H;if(x<0||x>W||y<0||y>H)return'';const own=h.zone===z;return isEx(h)?`<circle cx="${x}" cy="${y}" r="${own?7:4}" fill="${ZC[h.zone]}" stroke="#fff" stroke-width="1.5" opacity="${own?1:.55}"/>`:`<path d="M${x} ${y-8}l7 13h-14z" fill="#c0392b" stroke="#fff" stroke-width="1.2"/>`}).join('');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${img(BASEMAP.bounds,BASEMAP.src)}${img(BASEMAP2.bounds,BASEMAP2.src)}${dots}</svg>`;
}
function recoVis(z,cn,d){
  let sk='';try{const hh=exist(HS).filter(h=>h.zone===z&&h.dev&&h.dev.h!=null);sk=skyline(hh,[{h:(d.cs&&d.cs.res&&d.cs.res[0]&&d.cs.res[0].c1&&d.cs.res[0].c1.tH)||40,t:'Proposed'}])}catch(e){sk=''}
  return `<div class="reco-vis"><figure style="min-height:240px">${zoneMapSVG(z)}<figcaption>${ZN[z]} — site context, existing hotels and pipeline</figcaption></figure><figure style="background:#F7F4EC;padding:8px">${sk}<figcaption style="color:#222;background:rgba(255,255,255,.8)">Height context — ${esc(cn.name)}</figcaption></figure></div>`;
}

/* ================= FINAL RECOMMENDATION (revised) ================= */
const BFAM=[
 {n:'Marriott',re:/Marriott|Sheraton|Ritz/i,ex:{ulb:'Luxury Collection / Autograph (soft)',lfs:'The Luxury Collection, Ritz-Carlton',ufs:'Autograph Collection, Renaissance, JW Marriott',ul:'Moxy, AC, Four Points'}},
 {n:'Hilton',re:/Hilton/i,ex:{ufs:'Curio Collection, Conrad',lfs:'Conrad, Waldorf Astoria',ul:'Canopy, DoubleTree'}},
 {n:'Hyatt',re:/Hyatt/i,ex:{lfs:'Park Hyatt',ufs:'Andaz, Hyatt Regency',ul:'Hyatt Centric, Hyatt Place'}},
 {n:'Accor',re:/Accor|ibis|Novotel|Sofitel/i,ex:{ulb:'MGallery (soft)',lfs:'Raffles, Fairmont, Sofitel',ufs:'MGallery, Pullman',ul:'Novotel, Mercure'}},
 {n:'IHG',re:/IHG|Holiday Inn/i,ex:{lfs:'InterContinental, Six Senses',ufs:'Kimpton, Hotel Indigo',ul:'Hotel Indigo, voco'}},
 {n:'Minor Hotels',re:/Minor/i,ex:{lfs:'Anantara',ufs:'NH Collection, Avani+',ul:'Avani, NH'}},
 {n:'Wyndham',re:/Wyndham|Ramada/i,ex:{ufs:'Wyndham Grand',ul:'Ramada by Wyndham, Wyndham'}},
 {n:'Independent collections (soft-brand)',re:/^$/,soft:1,ex:{ulb:'Leading Hotels / SLH-type collections',lfs:'Leading Hotels, Preferred-type collections',ufs:'Autograph / Curio / MGallery / Design Hotels-type collections',ul:'Design Hotels / Tribute-type collections'}}];
function brandCtx(z,d){
  const cn=d.cn,ci=CLASSES.indexOf(cn.cls),zex=exist(HS).filter(h=>h.zone===z),near=zex.filter(h=>Math.abs(CLASSES.indexOf(h.mclass)-ci)<=1);
  const base=near.length>=3?near:exist(HS).filter(h=>Math.abs(CLASSES.indexOf(h.mclass)-ci)<=1),scope=near.length>=3?'same zone':'all zones (fewer than 3 nearby-class hotels in zone)';
  const intlShare=base.filter(h=>h.brand_aff==='International Chain').length/Math.max(1,base.length);
  const grade=exist(HS).filter(h=>h.grade===cn.grade&&h.adr!=null),ia=nn(grade.filter(h=>h.brand_aff==='International Chain').map(h=>h.adr)),na=nn(grade.filter(h=>h.brand_aff!=='International Chain').map(h=>h.adr));
  const prem=ia.length>=3&&na.length>=3?median(ia)/median(na)-1:null;
  const boutique=cn.cl==='Boutique & Heritage';
  const items=[
   {ok:intlShare>=.5,t:`International chains are ${pct(intlShare)} of ${base.length} nearby-class hotels (${scope})`,w:1},
   {ok:d.keysHi>=120,t:`Achievable scale reaches ${fmt(d.keysHi)} keys (chain-scale threshold ≥120 — assumption)`,w:1},
   {ok:prem!=null&&prem>.05,t:prem!=null?`Chain-affiliated ${cn.grade} ADR is ${prem>=0?'+':''}${pct(prem)} vs non-chain (estimated ADRs; n=${ia.length}/${na.length})`:`Chain vs non-chain ADR gap not testable (n=${ia.length}/${na.length})`,w:1},
   {ok:!boutique,t:boutique?'Heritage / wellness / boutique concept favours owner-defined identity':'Concept is not identity-led',w:2,neg:1}];
  const pts=items.reduce((a,i)=>a+(i.neg?(i.ok?0:-i.w):(i.ok?i.w:0)),0);
  const yes=pts>=2;
  const fits=BFAM.map(f=>{const hs=HS.filter(h=>f.re.test(h.operator||'')&&!f.soft&&h.zone===z),same=hs.filter(h=>h.mclass===cn.cls),any=exist(HS).filter(h=>f.re.test(h.operator||'')&&!f.soft);
    return{...f,hs,same,any,ex:f.ex[cn.id]||null,risk:f.soft?'Low':same.length?'High':hs.length?'Medium':'Low'}}).filter(f=>f.ex);
  const rank=r=>({Low:0,Medium:1,High:2})[r];
  const cand=fits.filter(f=>yes?!f.soft:true).sort((a,b)=>rank(a.risk)-rank(b.risk)||(b.any.length-a.any.length));
  const pipe=HS.filter(h=>h.zone===z&&!isEx(h));
  return{items,pts,yes,fits,cand,intlShare,prem,pipe,near,ia,na,boutique,zex};
}
function opsDefaults(z,d,b){
  const adrAll=median(d.adrs),mk=(a,f)=>{const v=nn(d.cm.c.filter(f).map(h=>h.adr));return v.length>=3?{v:median(v),basis:`median of ${v.length} ${d.cn.grade} comparables`}:{v:adrAll,basis:`all-comparable median (fewer than 3 ${f===isIntl?'chain':'non-chain'} comps)`}};
  const B=mk(0,isIntl),I=mk(0,h=>!isIntl(h));
  return{keys:d.keysLo,adrB:Math.round(B.v||0),adrI:Math.round(I.v||0),occB:70,occI:70,fb:35,oth:8,opexB:68,opexI:70,bB:B.basis,bI:I.basis};
}
const isIntl=h=>h.brand_aff==='International Chain';
const opsV=(k,def)=>{const e=S.opsEdit||{};return e[k]!=null&&e[k]!==''&&!isNaN(e[k])?+e[k]:def[k]};
function opsCalc(def){const g=k=>opsV(k,def),keys=Math.max(0,g('keys'));
  const sc=(adr,occ,opex)=>{const room=keys*adr*occ/100*365,fb=room*g('fb')/100,oth=room*g('oth')/100,tot=room+fb+oth,ox=tot*opex/100,gop=tot-ox;return{room,fb,oth,tot,ox,gop,m:tot?gop/tot:0,adr,occ,opex,revpar:adr*occ/100,trev:keys?tot/keys/365:0,goppar:keys?gop/keys/365:0}};
  return{keys,B:sc(g('adrB'),g('occB'),g('opexB')),I:sc(g('adrI'),g('occI'),g('opexI')),sc,g}}
const M$=v=>'฿'+fmt(v/1e6,1)+' m';
function opsOutHTML(def){
  const o=opsCalc(def),B=o.B,I=o.I;
  const row=(l,f,n,df)=>`<tr><td>${l}</td><td class="num">${f(B)}</td><td class="num">${f(I)}</td><td class="num">${n?(n(B)-n(I)>=0?'+':'−')+df(Math.abs(n(B)-n(I))):''}</td></tr>`;
  const bar=(S_,l)=>`<div class="obar"><b>${l}</b><div class="stk" style="height:22px" data-tip="Revenue ${M$(S_.tot)}<br>OPEX ${M$(S_.ox)} (${S_.opex}%)<br>GOP ${M$(S_.gop)} (${(S_.m*100).toFixed(0)}%)"><span style="width:${S_.opex}%;background:#B8AE96"></span><span style="width:${100-S_.opex}%;background:#2F6B4F"></span></div><div class="hint">OPEX ${S_.opex}% · GOP ${(S_.m*100).toFixed(0)}% of ${M$(S_.tot)} revenue</div><div class="stk" style="height:12px;margin-top:4px" data-tip="Rooms ${M$(S_.room)}<br>F&B ${M$(S_.fb)}<br>Other ${M$(S_.oth)}"><span style="width:${S_.room/S_.tot*100}%;background:#14213D"></span><span style="width:${S_.fb/S_.tot*100}%;background:#C29A55"></span><span style="width:${S_.oth/S_.tot*100}%;background:#6D8DB3"></span></div></div>`;
  const sens=[55,60,65,70,75,80].map(oc=>({oc,B:o.sc(o.g('adrB'),oc,o.g('opexB')),I:o.sc(o.g('adrI'),oc,o.g('opexI'))}));
  return `<div class="kpis tight"><div class="kpi"><div class="n">${M$(B.room)}</div><div class="l">Room revenue · branded</div><div class="s">independent ${M$(I.room)}</div></div><div class="kpi"><div class="n">${M$(B.tot)}</div><div class="l">Total revenue · branded</div><div class="s">independent ${M$(I.tot)}</div></div><div class="kpi"><div class="n">${M$(B.gop)}</div><div class="l">GOP · branded</div><div class="s">independent ${M$(I.gop)}</div></div><div class="kpi"><div class="n">${(B.m*100).toFixed(0)}%</div><div class="l">GOP margin · branded</div><div class="s">independent ${(I.m*100).toFixed(0)}%</div></div></div>
  <div class="grid" style="grid-template-columns:1fr"><div class="tw free"><table><thead><tr><th>Output (annual)</th><th class="num">Branded</th><th class="num">Independent</th><th class="num">Δ</th></tr></thead><tbody>
  ${row('Room revenue',x=>M$(x.room),x=>x.room,M$)}${row('F&B revenue',x=>M$(x.fb),x=>x.fb,M$)}${row('Other revenue',x=>M$(x.oth),x=>x.oth,M$)}${row('<b>Total revenue</b>',x=>M$(x.tot),x=>x.tot,M$)}${row('Estimated OPEX',x=>M$(x.ox),x=>x.ox,M$)}${row('<b>Gross operating profit (GOP)</b>',x=>M$(x.gop),x=>x.gop,M$)}${row('GOP margin',x=>(x.m*100).toFixed(1)+'%',x=>x.m*100,v=>v.toFixed(1)+' pts')}${row('RevPAR / TRevPAR / GOPPAR ฿',x=>`${fmt(x.revpar)} · ${fmt(x.trev)} · ${fmt(x.goppar)}`)}</tbody></table></div>
  <div class="card" style="margin:0">${bar(B,'Branded')}<div style="height:8px"></div>${bar(I,'Independent')}<div class="legend"><span><i style="background:#B8AE96"></i>OPEX</span><span><i style="background:#2F6B4F"></i>GOP</span><span><i style="background:#14213D"></i>Rooms</span><span><i style="background:#C29A55"></i>F&amp;B</span><span><i style="background:#6D8DB3"></i>Other</span></div></div></div>
  <details><summary>Occupancy sensitivity — GOP (฿ m)</summary><div class="tw free"><table><thead><tr><th>Occupancy</th>${sens.map(s=>`<th class="num">${s.oc}%</th>`).join('')}</tr></thead><tbody><tr><td>Branded</td>${sens.map(s=>`<td class="num">${fmt(s.B.gop/1e6,1)}</td>`).join('')}</tr><tr><td>Independent</td>${sens.map(s=>`<td class="num">${fmt(s.I.gop/1e6,1)}</td>`).join('')}</tr></tbody></table></div><div class="hint">Same ADR and OPEX ratio, occupancy varied only. OPEX ratio is held constant, which overstates profit at low occupancy.</div></details>`;
}
function opsPanel(z,d,def){
  const g=k=>opsV(k,def),inp=(k,l,step,hint)=>`<label class="f">${l}</label><input type="number" data-ops="${k}" value="${g(k)}" step="${step||1}">${hint?`<div class="hint">${hint}</div>`:''}`;
  return `<div class="grid" style="grid-template-columns:290px minmax(0,1fr);gap:14px"><div class="card" style="padding:14px"><b>Editable assumptions</b><div class="hint">Defaults are placeholders, not forecasts. Replace with operator proposals and a market study.</div>
  <label class="f">Keys <span class="hint">(<a href="#" data-keys="${d.keysLo}">low ${fmt(d.keysLo)}</a> · <a href="#" data-keys="${d.keysHi}">high ${fmt(d.keysHi)}</a>)</span></label><input type="number" data-ops="keys" value="${g('keys')}" step="1">
  ${inp('adrB','ADR — branded (฿)',50,`default: ${def.bB}`)}${inp('adrI','ADR — independent (฿)',50,`default: ${def.bI}`)}
  ${inp('occB','Occupancy — branded (%)',1)}${inp('occI','Occupancy — independent (%)',1,'no source separates branded from independent occupancy; both start equal')}
  ${inp('fb','F&B revenue (% of room revenue)',1,'assumption')}${inp('oth','Other revenue — spa, meetings, parking (% of room revenue)',1,'assumption')}
  ${inp('opexB','OPEX ratio — branded (% of total revenue)',1,'assumption; GOP 32%')}${inp('opexI','OPEX ratio — independent (%)',1,'assumption; GOP 30%')}
  <p><button class="btn" id="opsReset" type="button">Reset to recommended</button></p></div><div id="opsout">${opsOutHTML(def)}</div></div>`;
}
function bindOps(){
  const z=S.zone;if(z==='ALL'||!S.generated||!$('#opsout'))return;const d=recoData(z),b=brandCtx(z,d),def=opsDefaults(z,d,b);
  $$('[data-ops]').forEach(i=>i.oninput=()=>{S.opsEdit=S.opsEdit||{};S.opsEdit[i.dataset.ops]=i.value;$('#opsout').innerHTML=opsOutHTML(def);const e=$('#execops');if(e)e.innerHTML=execOps(def)});
  $$('[data-keys]').forEach(a=>a.onclick=ev=>{ev.preventDefault();S.opsEdit=S.opsEdit||{};S.opsEdit.keys=a.dataset.keys;$$('[data-ops=keys]')[0].value=a.dataset.keys;$('#opsout').innerHTML=opsOutHTML(def);const e=$('#execops');if(e)e.innerHTML=execOps(def)});
  const r=$('#opsReset');if(r)r.onclick=()=>{S.opsEdit={};renderS05()};
  $$('[data-scn]').forEach(c=>c.onclick=()=>{S.concept=c.dataset.scn==='rec'?null:c.dataset.scn;S.opsEdit={};S.prog=null;renderDown()});
}
function execOps(def){const o=opsCalc(def);return `<div class="kpi"><div class="n">${M$(o.B.gop)} <small>/ ${M$(o.I.gop)}</small></div><div class="l">GOP branded / independent</div><div class="s">margins ${(o.B.m*100).toFixed(0)}% / ${(o.I.m*100).toFixed(0)}% · editable assumptions</div></div>`}
function stripSVG(vals,band,mark,label,fm){
  const W=640,H=84,all=[...vals.map(v=>v.v),...band];const mx=Math.max(...all)*1.08||1;const X=v=>10+v/mx*(W-20);
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto"><text x="10" y="12" font-size="11" fill="#4A5468">${label}</text><rect x="${X(band[0])}" y="22" width="${Math.max(4,X(band[1])-X(band[0]))}" height="34" rx="4" fill="#C29A55" fill-opacity=".28" stroke="#C29A55"/><line x1="10" x2="${W-10}" y1="39" y2="39" stroke="#ccc"/>${vals.map(v=>`<circle cx="${X(v.v)}" cy="39" r="5.5" fill="${v.c}" fill-opacity=".8" stroke="#fff" data-tip="<b>${esc(v.n)}</b><br>${fm(v.v)}"/>`).join('')}${mark!=null?`<line x1="${X(mark)}" x2="${X(mark)}" y1="18" y2="62" stroke="#C0392B" stroke-width="2"/>`:''}<text x="${(X(band[0])+X(band[1]))/2}" y="76" text-anchor="middle" font-size="10.5" fill="#8C6A2F">${fm(band[0])} – ${fm(band[1])}</text></svg>`}
function recoBody(z){
  const d=recoData(z),{R,cn,cs}=d,sz=zs(z),b=brandCtx(z,d),def=opsDefaults(z,d,b);
  const a=d.adrs,q1=quant(a,.25),q3=quant(a,.75),med=median(a);
  const mix=S.mix||{std:cn.gpk>=140?55:65,sup:25,suite:cn.gpk>=140?20:10};
  const rm=D.rooms.filter(r=>typeof r['Size (m²)']==='number'&&d.cm.c.some(h=>h.id===r['Hotel No.']));
  const allR=D.rooms.filter(r=>typeof r['Size (m²)']==='number');
  const sizes=cat=>{let v=rm.filter(r=>r.Category===cat).map(r=>r['Size (m²)']);if(v.length<3)v=allR.filter(r=>r.Category===cat&&HS.some(h=>h.id===r['Hotel No.']&&h.grade===cn.grade)).map(r=>r['Size (m²)']);if(!v.length)v=allR.filter(r=>r.Category===cat).map(r=>r['Size (m²)']);return v};
  const sS=sizes('Room'),sU=sizes('Suite');const stdM=median(sS),prem=quant(sS,.75),suM=median(sU);
  const keys=d.keysLo,kk=k=>Math.round(keys*mix[k]/100);
  const exAll=exist(HS),cx=exAll.filter(h=>h.mclass===cn.cls),rest=exAll.filter(h=>h.mclass!==cn.cls);
  const T=AML.map(([k,l])=>({k,l,...amTier(exAll,rest,k),c:amStats(cx,k)}));
  const core=T.filter(t=>t.tier==='Core standard'),spec=T.filter(t=>t.c.tot>=2&&t.c.y/t.c.tot>=.5&&t.tier!=='Core standard'&&(t.pr==null||t.c.y/t.c.tot-t.pr>=.2)),diff=T.filter(t=>t.tier==='Potential differentiator');
  const wellness=z==='Z1'||/wellness/i.test(D.zoneProfile['Hotel opportunity'][z]);
  const chip=(t,c)=>`<span class="fchip ${c||''}" data-tip="${t.s.y} of ${t.s.tot} confirmed (${pct(t.prev)}); coverage ${pct(t.cov)}; ${t.conf} confidence">${t.l}<i>${t.conf[0]}</i></span>`;
  const segs=(R.primary+' / '+R.secondary).split(/\s*\/\s*/);
  const segN=s=>sz.ex.filter(h=>h.primary===s||h.secondary===s).length;
  const risks=[];
  if(z==='Z2')risks.push('Heritage controls (ศ. zones, 16 m in Inner Rattanakosin) can cap capacity far below theoretical.');
  if(z==='Z3')risks.push(`High competitive intensity: ${pct(sz.keys/sum(ZONES.map(k=>zs(k).keys)))} of known existing keys and ${sz.up.length} pipeline hotels (${fmt(sz.pipeKeys)} keys).`);
  if(z==='Z2'&&sz.up.length)risks.push(`Pipeline: ${sz.up.map(h=>h.name+' ('+h.keys+' keys)').join(', ')}.`);
  if(z==='Z1')risks.push('Thin ADR evidence — only The Siam is in the luxury band; luxury positioning is a hypothesis.');
  if(z==='Z4')risks.push('Weaker rail access in parts of the zone; rely on shuttle boats, roads and Asiatique.');
  risks.push('Riverbank height bands are partly verified and stretch-specific; achievable area may fall well below theoretical.');
  if(S.land*S.far>4000||d.keysHi>=80)risks.push('EIA triggered (≥80 rooms or ≥4,000 m²) — adds time and cost.');
  const o=opsCalc(def);
  const sc3=['rec',...CONCEPTS.map(c=>c.id)];
  return `${recoVis(z,cn,d)}
  <div class="rnav"><a href="#r1">1 Product</a><a href="#r2">2 Brand & operator</a><a href="#r3">3 Operating performance</a><a href="#r4">4 Executive recommendation</a></div>
  <div class="ctl"><span class="k">Development scenario</span>${CONCEPTS.map(c=>`<button class="chip ${(S.concept||ZREC[z].main)===c.id?'on':''}" data-scn="${c.id}">${c.name} · ${c.gpk} m²/key</button>`).join('')}${S.concept&&S.concept!==ZREC[z].main?`<button class="chip" data-scn="rec">↺ recommended</button>`:''}<span class="hint">Keys, ADR band, comparables and all calculations below follow this scenario, the zone, land area and FAR.</span></div>
  <h3 id="r1">1 · Recommended hotel product</h3>
  <div class="kpis tight"><div class="kpi"><div class="n" style="font-size:22px">${esc(cn.cls)}</div><div class="l">Market classification</div><div class="s">${esc(cn.name)} (${esc(cn.grade)})</div></div>
  <div class="kpi"><div class="n" style="font-size:20px">${esc(R.label)}</div><div class="l">Hotel concept</div><div class="s">${esc(R.concept)}</div></div>
  <div class="kpi"><div class="n">${fmt(d.keysLo)}–${fmt(d.keysHi)}</div><div class="l">Recommended keys</div><div class="s">${fmt(cs.min)}–${fmt(cs.max)} m² ÷ ${cn.gpk} m²/key</div></div>
  <div class="kpi"><div class="n" style="font-size:22px">${a.length?thbT(q1)+'–'+thbT(q3):'n/a'}</div><div class="l">Indicative ADR</div><div class="s">IQR of ${a.length} comps · median ${thbT(med)} · estimate, not forecast</div></div></div>
  <div class="grid g2"><div class="card"><table class="mini"><tbody>
   <tr><td>Primary target</td><td><b>${esc(segs[0])}</b> <span class="hint">${segN(segs[0])} of ${sz.ex.length} existing ${z} hotels target it</span></td></tr>
   <tr><td>Secondary target</td><td><b>${esc(segs.slice(1).join(' / ')||'—')}</b> <span class="hint">${segs[1]?segN(segs[1])+' of '+sz.ex.length+' existing hotels':''}</span></td></tr>
   <tr><td>USP</td><td>${esc(R.usp)}</td></tr><tr><td>Typology</td><td>${esc(R.types)}</td></tr></tbody></table>
  <h4>Priority facilities <span class="hint">class: ${esc(cn.cls)} · letter = data confidence (H/M/L)</span></h4>
  <div class="fl"><b>Core</b>${core.map(t=>chip(t,'core')).join('')||'<span class="hint">none established</span>'}</div>
  <div class="fl"><b>${esc(cn.cls)} class</b>${spec.map(t=>chip(t,'spec')).join('')||'<span class="hint">no clear class-specific facility</span>'}</div>
  <div class="fl"><b>Test</b>${diff.map(t=>chip(t,'diff')).join('')}${wellness&&!diff.some(t=>t.k==='spa')?chip(T.find(t=>t.k==='spa'),'diff'):''}<span class="hint">differentiators — verify demand first</span></div></div>
  <div class="card"><b>Room mix &amp; sizes</b> <span class="hint">shares are editable assumptions; sizes from comparables</span>
  <div class="stk" style="height:22px;margin:8px 0"><span style="width:${mix.std}%;background:#14213D" data-tip="Standard ${mix.std}%"></span><span style="width:${mix.sup}%;background:#6D8DB3" data-tip="Premium ${mix.sup}%"></span><span style="width:${mix.suite}%;background:#C29A55" data-tip="Suites ${mix.suite}%"></span></div>
  <div class="tw free"><table><thead><tr><th>Type</th><th class="num">Share</th><th class="num">Keys</th><th class="num">Size m²</th></tr></thead><tbody><tr><td><i class="sw" style="background:#14213D"></i>Standard / deluxe</td><td class="num">${mix.std}%</td><td class="num">${kk('std')}</td><td class="num">${stdM?fmt(stdM,0):'n/a'}</td></tr><tr><td><i class="sw" style="background:#6D8DB3"></i>Premium / corner</td><td class="num">${mix.sup}%</td><td class="num">${kk('sup')}</td><td class="num">${prem?fmt(prem,0):'n/a'}</td></tr><tr><td><i class="sw" style="background:#C29A55"></i>Suites</td><td class="num">${mix.suite}%</td><td class="num">${kk('suite')}</td><td class="num">${suM?fmt(suM,0):'n/a'}</td></tr></tbody></table></div>
  <div class="hint">Size basis: median / P75 of ${sS.length} standard and ${sU.length} suite room types in ${esc(cn.grade)} comparables. Premium = P75 of standard sizes (data-derived). Keys shown at the low case (${fmt(keys)}).</div></div></div>
  <h3 id="r2">2 · Brand &amp; operator strategy</h3>
  <div class="grid" style="grid-template-columns:230px minmax(0,1fr)"><div class="card brandq" style="border-top:4px solid ${b.yes?'#2F6B4F':'#8C6A2F'}"><div class="hint">International brand affiliation recommended</div><div class="yn" style="color:${b.yes?'#2F6B4F':'#8C6A2F'}">${b.yes?'YES':'NO'}</div><div class="hint">${b.yes?'Chain scale and distribution outweigh identity risk.':'Identity-led concept; consider soft-brand for distribution.'} Subject to operator verification.</div>
  <div class="hint" style="margin-top:8px">Score ${b.pts} (YES ≥ 2)</div></div>
  <div class="card"><b>Decision test</b>${b.items.map(i=>`<div class="crit"><span class="${(i.neg?!i.ok:i.ok)?'ok':'no'}">${(i.neg?!i.ok:i.ok)?'✓':'✗'}</span>${i.t}${i.neg?'':''}</div>`).join('')}
  <div class="hint">Rule-based screen of workbook evidence, not an operator assessment. Weights are assumptions.</div></div></div>
  ${b.yes?`<div class="tw free"><table><thead><tr><th>Brand family</th><th>Example brands at this tier <span class="hint">(to explore; availability unverified)</span></th><th>Already in ${z} (incl. pipeline)</th><th>Cannibalisation risk</th></tr></thead><tbody>${b.cand.slice(0,6).map((f,i)=>`<tr><td><b>${esc(f.n)}</b> ${i===0?'<span class="tag ok">recommended to approach</span>':i<3?'<span class="tag">alternative</span>':''}</td><td>${esc(f.ex)}</td><td>${f.hs.length?f.hs.map(h=>esc(h.name)+(isEx(h)?'':' (pipeline)')).join(', '):'<span class="hint">none</span>'}</td><td><span class="tag ${f.risk==='High'?'bad':f.risk==='Medium'?'warn':'ok'}">${f.risk}</span></td></tr>`).join('')}</tbody></table></div>
  <div class="grid g2"><div class="card"><b>Why a brand</b><ul class="rl"><li>${pct(b.intlShare)} of nearby-class hotels are chain-affiliated: guests and corporate buyers expect brand distribution.</li><li>${b.prem!=null?`Chain-affiliated ${esc(cn.grade)} hotels show ${b.prem>=0?'+':''}${pct(b.prem)} ADR vs non-chain (estimated ADRs).`:'ADR premium for brands cannot be tested on current data.'}</li><li>Scale to ${fmt(d.keysHi)} keys supports a chain cost base.</li></ul></div>
  <div class="card"><b>Pipeline and overlap in ${z}</b><ul class="rl">${b.pipe.length?b.pipe.map(h=>`<li>${esc(h.name)} — ${esc(h.operator)}, ${esc(h.mclass)}, ${h.keys??'n/a'} keys${h.id===39?' (unverified)':''}</li>`).join(''):'<li>No pipeline hotels in this zone.</li>'}<li>Soft-brand fallback: ${esc((BFAM.find(f=>f.soft).ex[cn.id])||'collections')}.</li></ul></div></div>`
  :`<div class="grid g2"><div class="card"><b>Recommended independent concept</b><ul class="rl"><li>${esc(R.label)} — ${esc(R.concept)}.</li><li><b>Operating model:</b> owner-operated or third-party specialist (boutique / wellness) management; or soft-brand collection for distribution and loyalty access without brand design constraints (${esc((BFAM.find(f=>f.soft).ex[cn.id])||'collections')}).</li><li><b>Fee structure:</b> to be negotiated; compare management vs soft-brand franchise fees in step 3.</li></ul></div>
  <div class="card"><b>Advantages over branded hotels</b><ul class="rl"><li>${esc(D.zoneProfile['USP'][z])}</li><li>${b.zex.filter(h=>isIntl(h)).length} of ${b.zex.length} existing ${z} hotels are chain-affiliated — identity-led product is the local norm.</li><li>${b.prem!=null&&b.prem<=.05?`No evidence of a brand ADR premium in comparables (${b.prem>=0?'+':''}${pct(b.prem)}, estimated).`:'Brand ADR premium is not proven on this data.'}</li></ul><b>Reasons for staying independent</b><ul class="rl">${b.items.filter(i=>i.neg?!i.ok:!i.ok).map(i=>`<li>${i.t}</li>`).join('')}</ul></div></div>
  <div class="tw free"><table><thead><tr><th>Brand family</th><th>Soft-brand / tier examples <span class="hint">(unverified)</span></th><th>Already in ${z}</th><th>Cannibalisation risk</th></tr></thead><tbody>${b.fits.filter(f=>f.soft||f.risk!=='High').slice(0,4).map(f=>`<tr><td>${esc(f.n)}</td><td>${esc(f.ex)}</td><td>${f.hs.length?f.hs.map(h=>esc(h.name)).join(', '):'<span class="hint">none</span>'}</td><td><span class="tag ${f.risk==='High'?'bad':f.risk==='Medium'?'warn':'ok'}">${f.risk}</span></td></tr>`).join('')}</tbody></table></div>`}
  <h3 id="r3">3 · Preliminary operating performance <span class="tag warn">editable assumptions — not a forecast</span></h3>
  ${opsPanel(z,d,def)}
  <details><summary>Benchmarks and references used for default assumptions</summary><ul class="rl"><li>Bangkok occupancy 75.7% in 2025 (<a href="https://content.knightfrank.com/research/2972/documents/en/bangkok-phuket-hotel-market-2h-2025-12677.pdf" target="_blank" rel="noopener">Knight Frank 2H 2025</a>); 76.2% in 1H 2026 with ADR ฿4,013 (<a href="https://content.knightfrank.com/research/2972/documents/en/bangkok-phuket-hotel-market-h1-2026-12985.pdf" target="_blank" rel="noopener">Knight Frank 1H 2026</a>); 73% and ฿3,660 in Q2 2026 (<a href="https://assets.cushmanwakefield.com/-/media/cw/marketbeat-pdfs/2026/q2/apac-and-gc/thailand-bangkok-hotel-mb-2q2026.pdf" target="_blank" rel="noopener">Cushman &amp; Wakefield</a>). The advisor applies one citywide band (68% conservative / 73% base / 76% optimistic) to every zone and class: no source found reports occupancy by zone or classification (Knight Frank reports segment ADR only), so it is not differentiated. The one owner-reported riverside figure is 71.5% (Royal Orchid Sheraton, 2025).</li><li>GOP margin reference points are US full-service 25–35% and convention hotels 35–40% (<a href="https://www.hospitalitynet.org/news/4123501.html" target="_blank" rel="noopener">CoStar / STR</a>) — not Thai data. Defaults (GOP 32% branded, 30% independent) sit inside that range and are assumptions.</li><li>F&amp;B 35% and other revenue 8% of room revenue are placeholders; no Bangkok departmental benchmark was found. GOP is before management / brand fees, FF&amp;E reserve, taxes and financing.</li><li>ADR defaults are medians of ${esc(cn.grade)} comparables by brand type (workbook estimates, not actual performance).</li></ul></details>
  <h3 id="r4">4 · Executive recommendation</h3>
  <div class="grid g3"><div class="card exc"><b>What to develop</b><ul class="rl"><li><b>${esc(R.label)}</b> — ${esc(cn.cls)}, ${esc(cn.name)}</li><li>${fmt(d.keysLo)}–${fmt(d.keysHi)} keys on ${fmt(S.land)} m² × FAR ${S.far}</li><li>ADR ${a.length?thbT(q1)+'–'+thbT(q3):'n/a'} (estimated)</li><li>Brand: <b>${b.yes?'international / '+esc(b.cand[0]?b.cand[0].n:'TBC'):'independent / soft-brand'}</b></li><li>Rooms ${stdM?fmt(stdM,0):'n/a'} m² · suites ${suM?fmt(suM,0):'n/a'} m²</li></ul><div id="execops" class="kpis tight" style="grid-template-columns:1fr;margin:8px 0 0">${execOps(def)}</div></div>
  <div class="card exc"><b>Why this positioning</b><ul class="rl"><li>${esc(D.zoneProfile['Unique identity'][z])}.</li><li>${esc(D.zoneProfile['Main demand'][z])}; ${segN(segs[0])} of ${sz.ex.length} existing hotels already target ${esc(segs[0])}.</li><li>${sz.ex.filter(h=>h.mclass===cn.cls).length?`${sz.ex.filter(h=>h.mclass===cn.cls).length} same-class hotel(s) in ${z}`:`No same-class hotel in ${z}`}; pipeline ${fmt(sz.pipeKeys)} keys.</li><li>Research opportunity: ${esc(D.zoneProfile['Hotel opportunity'][z])}.</li></ul></div>
  <div class="card exc"><b>Key risks &amp; verification</b><ul class="rl">${risks.slice(0,5).map(r=>`<li>${r}</li>`).join('')}</ul><details><summary>Required verification</summary><ul class="rl"><li>Parcel zoning, FAR / OSR on the BMA map</li><li>Riverbank ordinance coverage and surveyed setback</li><li>Heritage / EIA scope; MR 33 road access</li><li>Operator proposals: fees, brand standards, key count</li><li>Guest demand and willingness to pay (not in dataset)</li></ul></details></div></div>
  <div class="card"><b>Where the scheme sits against ${esc(cn.grade)} comparables</b>
  ${stripSVG(d.cm.c.filter(h=>h.adr!=null).map(h=>({v:h.adr,n:h.name+' ('+h.zone+')',c:ZC[h.zone]})),[q1||0,q3||0],med,'Adopted ADR ฿ — band = proposed IQR, line = median',v=>'฿'+fmt(v))}
  ${stripSVG(d.cm.c.filter(h=>h.keys!=null).map(h=>({v:h.keys,n:h.name+' ('+h.zone+')',c:ZC[h.zone]})),[d.keysLo,d.keysHi],null,'Keys — band = proposed range',v=>fmt(v)+' keys')}<div class="hint">Dots are existing comparables (colour = zone). Comparable scope: ${d.cm.scope}.</div></div>
  <details><summary>Detailed working — programme, room-mix sliders, pricing, rationale (10.1–10.5)</summary>${recoDetail(z)}</details>
  <div class="note warn">Indicative and subject to site-specific verification and operator input. Not a feasibility study, valuation or planning approval.</div>
  `;
}
