'use strict';
/* ===== Market-suitability status from market evidence only =====
   (superseded by advisor21: market status = demand, positioning, supply gap, future supply; data confidence is separate)
   PASS  ≥ 3 same-class priced comparables in the selected zone, no large same-class pipeline
   COND  ADR benchmark drawn beyond the zone or from a proxy class; or identified same-class pipeline ≥ 25% of existing same-class keys in the zone
   FAIL  < 3 priced comparables anywhere; or base-case ADR × occupancy cannot cover operating costs, fees and reserves
   Payback and budget are NOT market conditions (they sit in Budget and Yield / Payback). */
const PIPE_SHARE=.25;
function marketEvidence(t){const z=AV.zone,cl=t.cl,m=cl.m,ex=exist(HS).filter(h=>h.zone===z&&h.mclass===m),exK=sum(ex.map(h=>h.keys||0)),
  pipe=HS.filter(h=>h.zone===z&&h.mclass===m&&!isEx(h)&&pipeOK(h)),pK=sum(pipe.map(h=>h.keys||0)),A=t.adr,why=[];let st='PASS';
  if(cl.ultra&&A.n>=1&&A.med<ULT){st='FAIL';why.push(`Evidence does not support Ultra-Luxury rates in ${z}: the best available ADR benchmark is ฿${fmt(r100(A.med))}, below the ฿${fmt(ULT)} Ultra-Luxury threshold (${A.n} priced hotel${A.n===1?'':'s'}, ${A.sc==='zone'?'same zone':'class-adjusted proxy'})`)}
  else if(A.n<3){st='FAIL';why.push(`Only ${A.n} priced ${m} comparable${A.n===1?'':'s'} in all zones — too few to set an ADR`)}
  else if(t.ops&&!(t.ops.S.base.ebitda>0)){st='FAIL';why.push(`At the comparable median ADR ฿${fmt(r100(A.med))} and ${AS.occ[1]}% occupancy, revenue does not cover operating costs, fees and reserves`)}
  else{
    if(A.sc!=='zone'){st='CONDITIONAL';{const k=ex.filter(h=>h.adr!=null).length;why.push(`${k?`Only ${k}`:'No'} priced ${m} hotel${k===1?'':'s'} in ${z}: ADR benchmark drawn from ${A.sc} (${A.n} comparables)`)}}
    if(exK>0&&pK/exK>=PIPE_SHARE){st='CONDITIONAL';why.push(`Identified ${m} pipeline in ${z} adds ${fmt(pK)} keys — ${pct(pK/exK)} of existing same-class supply (${fmt(exK)} keys)`)}
    else if(exK===0&&pK>0){st='CONDITIONAL';why.push(`${fmt(pK)} pipeline ${m} keys would be the first of this class in ${z}`)}
  }
  if(st==='PASS')why.push(`${A.n} priced ${m} comparables in ${z}; ADR ฿${fmt(r100(A.p25))}–${fmt(r100(A.p75))}, median ฿${fmt(r100(A.med))}${pK?`; pipeline ${fmt(pK)} keys (${pct(exK?pK/exK:0)} of supply)`:'; no same-class pipeline'}`);
  return{st,why,n:A.n,sc:A.sc,p25:A.p25,med:A.med,p75:A.p75,zoneHotels:ex.length,zonePriced:ex.filter(h=>h.adr!=null).length,exK,pK}}
const _runAdv10=runAdvisor;
runAdvisor=function(){const L=_runAdv10();
  if(!(L.gate&&L.gate.st==='FAIL'))L.tests.forEach(t=>{if(!t.dim)return;const M=marketEvidence(t);t.mkt=M;t.dim.mkt=M.st;
    // overall wording: keep financial conditions, but label them by type
    if(t.conds)t.conds=t.conds.map(c=>c.replace('ADR benchmark drawn beyond the zone','market: ADR benchmark drawn beyond the zone'))});
  LAST=L;return L};
/* classification table: market dot explains itself */
const _tCls10=tCls;tCls=function(L){let h=_tCls10(L);(AV.cls.has('open')?L.tests:L.selT).forEach(t=>{if(!t.mkt)return;const tip=esc(t.mkt.why.join(' · '));
  h=h.replace(new RegExp(`(<td>(★ )?${t.cl.n.replace(/[-]/g,'\\-')}</td>(?:<td class="c"[^>]*>.*?</td>){2})<td class="c">`),`$1<td class="c" title="Market: ${tip}">`)});return h};
/* expanded classification view: market evidence per class */
const _xCls=XEXP.dCls;XEXP.dCls=L=>{const rows=(AV.cls.has('open')?L.tests:L.selT).filter(t=>t.mkt);
  return _xCls(L)+(rows.length?`<h4>Market suitability — evidence</h4>${tbl(['Class','Priced comparables','Benchmark scope','ADR P25 · median · P75',`Same-class hotels in ${AV.zone}`,'Pipeline keys','Market','Why'],rows.map(t=>{const M=t.mkt;return[t.cl.n,M.n,esc(M.sc),`฿${fmt(r100(M.p25))} · ${fmt(r100(M.med))} · ${fmt(r100(M.p75))}`,`${M.zoneHotels} (${M.zonePriced} priced, ${fmt(M.exK)} keys)`,M.pK?fmt(M.pK):'—',dimDot(M.st),esc(M.why.join('; '))]}),[1,5])}
  <p class="avnote">Market status weighs demand, competitive positioning, supply gaps and future supply (pipeline ≥ ${pct(PIPE_SHARE)} of existing same-class keys is a weak signal); it is not decided by the comparable count. Data confidence (a data-quality score covering coverage, evidence type, spread and class match, for same-zone hotels only) is shown separately. FAIL only if no ADR can be set or the base case cannot cover operating costs. Payback and budget are assessed separately.</p>`:'')};
/* ===== compact site plan & section cards: clean true-scale diagram + key figures ===== */
function planMini(P){const E=P.hi,W=E.W,Dp=E.Dp,R=P.R,s=Math.min(300/Dp,140/W),ox=26,oy=8,X=m=>ox+m*s,Y=m=>oy+m*s,pw=Dp*s,ph=W*s,rw=R.none?0:Math.max(10,R.w*s*.9);
  let g=`<rect x="4" y="${oy}" width="${ox-10}" height="${ph}" fill="#A9C1D9" rx="2"/><rect x="${ox}" y="${oy}" width="${pw}" height="${ph}" fill="#EEEAE1" stroke="#9AA3B2" stroke-width="1.2"/><rect x="${ox}" y="${oy}" width="${6*s}" height="${ph}" fill="#E9B8B0"/>`;
  E.blk.forEach(b=>{const yo=(W-b.w)/2,fill=b.kind==='tower'?(/road side/.test(b.n)?'#3E5677':'#22385C'):b.x0<15?'#A3B8CF':'#7F9DBE';g+=`<rect x="${X(b.x0)}" y="${Y(yo)}" width="${b.d*s}" height="${b.w*s}" fill="${fill}"/>`+(b.d*s>20?`<text x="${X(b.x0+b.d/2)}" y="${Y(W/2)+5}" font-size="13" font-weight="600" fill="#fff" text-anchor="middle" ${FT}>${b.st}F</text>`:'')});
  if(!R.none)g+=`<rect x="${ox+pw+3}" y="${oy}" width="${rw}" height="${ph}" fill="#BDB6A6" rx="2"/>`;
  const by=oy+ph+16;g+=`<path d="M${ox} ${by-5}V${by}H${ox+pw}V${by-5}" fill="none" stroke="#4A5468" stroke-width="1.2"/><text x="${ox+pw/2}" y="${by+15}" font-size="12" fill="#2A3346" text-anchor="middle" ${FT}>${fmt(Dp,0)} m</text>`;
  return `<svg viewBox="0 0 ${ox+pw+rw+8} ${by+20}" class="avsvg" role="img" aria-label="Site plan to scale">${g}</svg>`}
function sectionMini(P){const E=P.hi,Dp=E.Dp,R=P.R,rmx=regMaxOf(P),H=Math.max(E.h,rmx===Infinity?0:rmx,20)+6,rw=R.none?0:R.w,s=Math.min(310/(Dp+rw+4),150/H),ox=8,gy=14+H*s,X=m=>ox+m*s,Y=h=>gy-h*s;
  let g=`<rect x="0" y="${gy}" width="${X(5)}" height="9" fill="#A9C1D9"/><line x1="${X(6)}" x2="${X(Dp+rw)}" y1="${gy}" y2="${gy}" stroke="#4A5468" stroke-width="1.4"/>`;
  E.blk.forEach(b=>{const h=b.st*AS.f2f,fill=b.kind==='tower'?(/road side/.test(b.n)?'#3E5677':'#22385C'):b.x0<15?'#A3B8CF':'#7F9DBE';g+=`<rect x="${X(b.x0)}" y="${Y(h)}" width="${b.d*s}" height="${h*s}" fill="${fill}"/>`+(b.d*s>18&&h*s>16?`<text x="${X(b.x0+b.d/2)}" y="${Y(h)+15}" font-size="12.5" font-weight="600" fill="#fff" text-anchor="middle" ${FT}>${b.st}F</text>`:'')});
  if(rmx!==Infinity){const z=regZones(P).find(q=>q.cap===rmx);if(z)g+=`<line x1="${X(z.x0)}" x2="${X(z.x1)}" y1="${Y(rmx)}" y2="${Y(rmx)}" stroke="#C0392B" stroke-width="1.6" stroke-dasharray="4 3"/><text x="${X(z.x0)-5}" y="${Y(rmx)+4}" font-size="12" font-weight="600" fill="#C0392B" text-anchor="end" ${FT}>max ${fmt(rmx,0)} m</text>`}
  if(!R.none){const x2=Dp+rw,xs=Math.max(0,x2-H/2);g+=`<line x1="${X(xs)}" y1="${Y(2*(x2-xs))}" x2="${X(x2)}" y2="${gy}" stroke="#4F8F78" stroke-width="2"/>`}
  if(Dp>45)g+=`<text x="${X(45)}" y="${gy+16}" font-size="12" fill="#2A3346" text-anchor="middle" ${FT}>45 m</text>`;
  return `<svg viewBox="0 0 ${X(Dp+rw)+8} ${gy+22}" class="avsvg" role="img" aria-label="Section to scale">${g}</svg>`}
const kv=(l,v,o='')=>`<div class="kv ${o}"><small>${l}</small><b>${v}</b></div>`;
const _renderReport10=renderReport;
renderReport=function(){_renderReport10();const L=LAST,P=L.P,E=P.hi,R=P.R,rmx=regMaxOf(P),pl=$('#dPlan .tb'),se=$('#dEnv .tb');
  if(pl)pl.innerHTML=`<div class="dgm">${planMini(P)}</div><div class="kvs">${kv('Plot dimensions',`${fmt(AV.front,AV.front%1?1:0)} × ${fmt(P.Dp,0)} m`)}${kv('River setback','6 m')}${kv('Road setback',`${fmt(E.rear,E.rear%1?1:0)} m`)}${kv('Fire access',E.tower?'6 m lane':R.none?'—':'from road')}</div>${kv('Max FAR-permitted GFA',`${fmt(Math.round(P.theo))} m²`,'kvbig')}${kv('Envelope capacity',`${fmt(Math.round(P.envCap??P.gHi))} m²`)}`;
  if(se)se.innerHTML=`<div class="dgm">${sectionMini(P)}</div><div class="kvs">${kv('Proposed building height',`${fmt(P.hHi,0)} m · ${E.st} floors`,'span2')}${kv('6–15 m band','≤ 8 m')}${kv('15–45 m band','≤ 16 m')}${kv('Modelled max.',rmx===Infinity?'FAR-limited':fmt(rmx,0)+' m')}${kv('Road plane','2 × distance')}</div>${kv('Height allowance remaining',rmx===Infinity?'—':`${fmt(Math.max(0,rmx-P.hHi),0)} m`,'kvbig')}`;
  $$('#dPlan h5,#dEnv h5').forEach(h=>{h.firstChild.textContent=h.parentElement.id==='dPlan'?'01 · Site plan & setbacks':'01 · Section & height envelope'})};
