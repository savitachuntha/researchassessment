'use strict';
/* ===== Regulatory card v3: hierarchy (site figures · restriction checklist · development outcome), precise statuses ===== */
const _feasGate7=feasGate;
feasGate=function(L){const G=_feasGate7(L),P=L.P,R=P.R,E=P.hi,ver=AV.verified,it=G.items;
  const i=it.findIndex(g=>g.k==='River setback');
  // river setback: the modelled 6 m meets MR 55 cl. 42 (≥ 6 m from a public water body ≥ 10 m wide) → PASS;
  // whether the BMA riverbank height control covers this stretch is a separate, site-specific, unverified item
  const river={g:2,k:'River setback',act:'6 m',v:'6 m',req:'≥ 6 m from a public water body ≥ 10 m wide',st:'PASS',src:'MR 55 cl. 42',big:'6 m',rq:'≥ 6 m'};
  const bands={g:2,k:'River height bands',act:'≤ 8 m (6–15 m) · ≤ 16 m (15–45 m)',v:'',req:'BMA riverbank control — coverage of this stretch',st:'ASSUMED',src:'BMA riverbank ordinance — assumed to cover this stretch',big:'8 / 16 m',rq:'assumed coverage'};
  it.splice(i,1,river,bands);
  // FAR is a zoning input, not a modelled result: show it as its own unverified item; GFA passes on the legal envelope alone
  const g=it.find(x=>x.k==='Achievable GFA');const tfa=P.gHi*AS.cfa,xl=R.hr?(R.w>=18?Infinity:30000):10000;g.st=tfa>=xl?'FAIL':'PASS';
  it.splice(it.indexOf(bands)+1,0,{g:2,k:'Plot ratio (FAR)',act:`${AS.far}`,v:`${AS.far}`,req:'parcel land-use zoning (BMA Comprehensive Plan 2556)',st:'INPUT',src:'User input — parcel zoning to confirm',big:`${AS.far}`,rq:'user input'});
  // short "required" text for the checklist
  const rs=roadSetback(R),rmx=regMaxOf(P);
  const rq={'Road setback':R.none?'≥ 3 m':`≥ ${fmt(Math.max(rs,E.tower?6:2),1)} m`,'Side setbacks':'2 / 3 / 6 m','Height limit':`≤ ${rmx===Infinity?'FAR':fmt(rmx,0)+' m'}`,'High-rise':'road ≥ 10 m · frontage ≥ 12 m'};
  it.forEach(x=>{if(rq[x.k])x.rq=rq[x.k];if(x.k==='Height limit'){x.big=`${fmt(P.hHi,0)} m`;x.prop='proposed'}});
  if(P.her){const h=it.find(x=>x.k==='Height limit');h.why='Heritage height control to verify'}
  G.st=it.some(x=>x.st==='FAIL')?'FAIL':it.some(x=>x.st==='CONDITIONAL')?'CONDITIONAL':'PASS';
  G.dd='Due diligence: confirm the parcel’s land-use zoning (FAR / OSR), riverbank-band coverage and heritage status with the BMA district office before commitment.';
  G.verify=it.filter(x=>x.st==='CONDITIONAL').map(x=>x.k);return G};
/* ---------- card ---------- */
const ICO={ASSUMED:'<i class="ri na" title="Assumed">i</i>',INPUT:'<i class="ri na" title="User input">i</i>',PASS:'<i class="ri ok" title="Pass">✓</i>',CONDITIONAL:'<i class="ri warn" title="Unverified">!</i>',FAIL:'<i class="ri bad" title="Fail">✕</i>',NO:'<i class="ri bad" title="Not eligible">✕</i>'};
tGate=function(L){const G=L.gate,P=L.P,it=n=>G.items.filter(g=>g.g===n),bad=g=>g.st==='FAIL'||g.st==='NO';
  const site=it(1).map(g=>`<div class="sp ${bad(g)?'bad':''}"><b>${g.big}</b><small>${g.k==='Plot'?'Plot (width × depth)':g.k==='Public road'?'Public road width':g.k==='Road frontage'?'Plot edge on road':g.k}</small>${bad(g)?`<em>${esc(g.fail||'needs '+g.req)}</em>`:''}</div>`).join('');
  const lab=g=>!g.rq?'':g.prop?'max '+g.rq.replace(/^≤ /,''):(g.why||g.st==='ASSUMED'||g.st==='INPUT')?g.rq:'req. '+g.rq;
  const rows=it(2).map(g=>`<li class="${bad(g)?'bad':g.st==='CONDITIONAL'?'warn':g.st==='ASSUMED'||g.st==='INPUT'?'na':''}" title="${esc(g.k+': '+g.act+' — required '+g.req+' · '+g.src)}"><span class="rl">${g.k}</span><span class="rv"><b>${g.big}</b> <small>${bad(g)?esc(g.fail?g.fail:'vs '+(g.rq||g.req)):esc(lab(g))}</small></span>${ICO[g.st]}</li>`).join('');
  const pot=it(3),gfa=pot.find(g=>g.k==='Achievable GFA'),ht=pot.find(g=>g.k==='Proposed height'),u=Math.min(1,P.gHi/Math.max(1,P.theo));
  const sec=pot.filter(g=>g!==gfa&&g!==ht).map(g=>`<span class="${bad(g)?'bad':''}">${g.k==='Room floorplate'?'Floorplate':g.k} <b>${g.big}${g.k==='Parking'&&g.big!=='—'?' spaces':''}</b>${g.st!=='PASS'?ICO[g.st]:''}</span>`).join('');
  return `<div class="rg1"><div class="rgh">Site parameters</div><div class="sps">${site}</div></div>
  <div class="rg2"><div class="rgh">Development restrictions</div><ul class="rcl">${rows}</ul></div>
  <div class="rg3"><div class="rgh">Development potential</div><div class="pots"><div class="${bad(gfa)?'bad':''}"><b>${fmt(Math.round(P.gHi/100)*100)} m²</b><small>Achievable GFA${P.gLo<P.gHi?` · low case ${fmt(Math.round(P.gLo/100)*100)}`:''}</small></div><div class="${bad(ht)?'bad':''}"><b>${fmt(P.hHi,0)} m</b><small>Proposed height · ${P.hi.st} floors</small></div></div>
   <div class="farb"><span style="width:${(u*100).toFixed(1)}%"></span></div><small class="faru">${pct(u)} of the FAR ${AS.far} area (${fmt(P.theo)} m²) is buildable within the legal envelope</small>
   <div class="psec">${sec}</div></div>
  ${G.st==='FAIL'?`<div class="gfail">✕ ${esc(L.limit)}</div>`:`<div class="gdd">${G.st==='PASS'?'<b>Preliminarily feasible</b> — all modelled requirements pass. ':''}${esc(G.dd)}</div>`}`};
/* map hint: how to see hotel names */
const _renderReport8=renderReport;
renderReport=function(){_renderReport8();['#dMap1 .mapf','#dMap2 .mapf'].forEach(s=>{const m=$(s);if(m&&!m.querySelector('.maphint'))m.insertAdjacentHTML('beforeend','<div class="maphint">👆 Hover or click a hotel to see its name</div>')})};
