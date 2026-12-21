'use strict';
/* ===== 27 · market status when no same-zone, same-class priced comparable exists + Z2 height-compliant alternative ===== */
function fallbackTxt(t){const A=t.adr,z=AV.zone,nm=[...new Set((A.c||[]).map(h=>String(h.name).replace(/[\u0E00-\u0E7F]+/g,'').replace(/\s+/g,' ').trim()))].slice(0,4),src=[...new Set((A.c||[]).map(h=>h.season_src||h.adr_type).filter(Boolean))];
  if(A.pooled)return `Fewer than 3 same-zone Ultra-Luxury comparables in ${z}. ADR from ${A.n} priced Ultra-Luxury hotel${A.n===1?'':'s'} citywide (ADR ≥ ฿${fmt(ULT)}), each moved to ${z} by a location index (zone ADR ÷ citywide class-median ADR, median across the zone’s non-Ultra hotels: ${Object.entries(A.locIdx).map(([k,v])=>k+' '+fmt(v,2)).join(', ')}). ADRs are estimates, not reported performance. Data-quality score ${A.q?A.q.score:'n/a'}/100.`;
  return `No same-zone, same-class priced comparable for ${t.cl.n} in ${z}. Fallback benchmark: ${A.n} ${A.srcCls||'nearest-class'} hotel${A.n===1?'':'s'} in ${z}${nm.length?' ('+nm.join(', ')+')':''}, ADR scaled ×${fmt(A.adjF||1,2)} by the ratio of citywide ${t.cl.ultra?'Ultra-Luxury (ADR ≥ ฿'+fmt(ULT)+')':t.cl.m} to ${A.srcCls||'source-class'} median ADRs${A.nCap?`; capped at ฿${fmt(A.capV)} (1.6 × the zone’s highest observed ADR)`:''}${src.length?'. ADR basis: '+src.join('; ')+' — estimates, not reported performance':''}. Data-quality score ${A.q?A.q.score:'n/a'}/100.`}
function thinTxt(t){const q=t.adr&&t.adr.q;return `Thin ADR evidence: ${t.adr.n} priced same-class comparable${t.adr.n===1?'':'s'} in ${AV.zone} (data confidence ${q?q.lvl+' '+q.score+'/100':'n/a'}), so the ADR range is indicative`}
function fixMarket(L){(L.tests||[]).forEach(t=>{if(t.mkt&&t.dim&&t.mkt.st==='PASS'&&t.adr&&t.adr.sc==='zone'&&(t.adr.n<3||(t.adr.q&&t.adr.q.score<50))){const tx=thinTxt(t);t.mkt.st='CONDITIONAL';t.dim.mkt='CONDITIONAL';t.mkt.thin=tx;t.mkt.why.unshift(tx);const c='thin ADR evidence ('+t.adr.n+' priced same-class comparable'+(t.adr.n===1?'':'s')+')';t.conds=[...(t.conds||[]).filter(x=>x!==c),c];if(t.res==='PASS')t.res='CONDITIONAL';return}
  if(!t.mkt||!t.dim||t.mkt.st!=='PASS'||!(t.adr&&t.adr.sc!=='zone'))return;
  t.mkt.st='CONDITIONAL';t.dim.mkt='CONDITIONAL';t.mkt.fallback=fallbackTxt(t);t.mkt.why.unshift(t.mkt.fallback);
  const c='market benchmark is a fallback (no same-zone, same-class priced comparable)';t.conds=[...(t.conds||[]).filter(x=>x!==c),c];if(t.res==='PASS')t.res='CONDITIONAL'});
  const T=L.T;if(T&&T.res==='CONDITIONAL'&&L.verdict==='PASS')L.verdict='CONDITIONAL'}
/* Z2: unverified, binding heritage cap → evaluate the 16 m alternative automatically */
let _inAlt=false;
const aFmt=(T,F,P)=>T?{cls:T.cl.n,K:T.kRange,gfa:F&&F.gm?Math.round(F.gm):null,inv:T.inv,h:P.hHi,st:P.sHi,res:T.res}:null;
{const _r=runAdvisor;runAdvisor=function(){const L=_r();if(!L||!L.P)return L;fixMarket(L);
  if(!_inAlt&&L.P.z==='Z2'&&L.P.herMode==='unv'&&L.P.herBinds&&L.gate&&L.gate.st!=='FAIL'){_inAlt=true;const h=AV.heritage;AV.heritage='yes';let A=null;
    try{A=runAdvisor()}catch(e){console.error(e)}finally{AV.heritage=h;_inAlt=false;LAST=L}
    L.herAlt={ref:aFmt(L.T,L.fp,L.P),alt:A&&A.gate&&A.gate.st!=='FAIL'?aFmt(A.T,A.fp,A.P):null,capGfa:A?Math.round(A.P.gHi||0):0,stop:A?A.limit:null}}
  else L.herAlt=null;
  return L}}
function herAltLines(L){const H=L.herAlt;if(!H)return[];const r=H.ref,a=H.alt,K=k=>k?(k[0]===k[1]?k[0]:k[0]+'–'+k[1]):'—',I=v=>v?rgB(v[0],v[1]):'—',out=[];
  out.push(`Condition: heritage / conservation controls on this parcel are unverified. The unrestricted scheme (${fmt(L.P.hHi,0)} m${r?', '+K(r.K)+' keys':''}) is taller than the 16 m heritage cap, so the regulatory status is Conditional until the Fine Arts Department / BMA confirm the parcel's actual limit.`);
  if(a){out.push(`Height-compliant alternative (capped at 16 m, ${a.st} floors, ${fmt(a.h,0)} m): ${a.cls}, ${K(a.K)} keys, programme GFA ${a.gfa!=null?fmt(a.gfa)+' m²':'n/a'}, investment ${I(a.inv)} excl. land (${a.res.toLowerCase()}).`);
    if(r)out.push(`Required adjustments: lower the building from ${fmt(L.P.hHi,0)} m to 16 m or less; keys ${K(r.K)} → ${K(a.K)}; programme GFA ${r.gfa!=null?fmt(r.gfa):'n/a'} → ${a.gfa!=null?fmt(a.gfa):'n/a'} m²; investment ${I(r.inv)} → ${I(a.inv)}. ${r.cls!==a.cls?`The best-fitting class changes from ${r.cls} to ${a.cls}. `:''}If no heritage control applies, the unrestricted scheme can proceed.`)}
  else out.push(`No viable hotel scheme fits within 16 m on this parcel${H.stop?' ('+H.stop+')':''}. If a heritage control is confirmed, the site is not feasible as specified.`);
  return out}
{const _g=tGate;tGate=function(L){const h=_g(L);const ls=herAltLines(L);if(!ls.length)return h;return h+`<div class="gdd herAlt"><b>Z2 height-compliant alternative</b><ul>${ls.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`}}
