'use strict';
/* ===== 25 · class ranking from five evidence-based criteria + instant range refresh =====
   Open-mode ranking is no longer driven by ADR / yield alone. After the feasibility gate (FAIL classes excluded; PASS before CONDITIONAL),
   each class gets a 0–100 composite from the SAME data the dashboard shows:
   demand 20 · competition 10 · market gap 10 · zone positioning 15 · site fit 15 · financial/commercial 30 (weights are assumptions).
   Evidence quality discounts the demand and financial scores (ADR data confidence), and investment per key above the class benchmark lowers the financial score. */
const CSW={dem:.20,comp:.10,gap:.10,pos:.15,site:.15,fin:.30};
let _TS={},_TSv=0;
{const _t=testClass;testClass=function(cl,P){const o=_t(cl,P);if(cl.id==='eco'){_TS={};_TSv++}_TS[cl.id]=o;o._g=_TS;o._v=_TSv;return o}}
function zoneSupply(z){const ex=exist(HS).filter(h=>h.zone===z&&h.id!==39),pp=HS.filter(h=>h.zone===z&&!exist([h]).length&&h.id!==39),by={};
  CLASSES.forEach(m=>by[m]={n:0,keys:0,pn:0,pk:0});
  ex.forEach(h=>{const b=by[h.mclass];if(b){b.n++;b.keys+=+h.keys||0}});pp.forEach(h=>{const b=by[h.mclass];if(b){b.pn++;b.pk+=+h.keys||0}});return by}
function csScores(g){const ts=Object.values(g||_TS).filter(t=>t&&t.cl);if(!ts.length||ts.every(t=>t.cs!=null))return;/* scores are frozen per scheme: the ranking and what is displayed always agree */
  const sup=zoneSupply(AV.zone),tot=Math.max(1,sum(CLASSES.map(m=>sup[m].keys+sup[m].pk))),share=m=>(sup[m].keys+sup[m].pk)/tot,mx=Math.max(.0001,...CLASSES.map(share));
  const ys=ts.filter(t=>t.res!=='FAIL'&&t.yield!=null&&isFinite(t.yield)).map(t=>t.yield);
  /* zone positioning: key-weighted class tier of the zone's existing and pipeline hotels */
  const zi=(()=>{let w=0,sm=0;HS.filter(h=>h.zone===AV.zone&&h.id!==39).forEach(h=>{const ix=CLASSES.indexOf(h.mclass);if(ix>=0){const k=Math.max(1,+h.keys||0);w+=k;sm+=ix*k}});return w?sm/w:null})();
  ts.forEach(t=>{const m=t.cl.m,S=sup[m]||{n:0,keys:0,pn:0,pk:0},ci=CLASSES.indexOf(m),adj=[ci-1,ci+1].map(i=>CLASSES[i]).filter(Boolean).reduce((a,x)=>a+(sup[x]?sup[x].n:0),0);
    /* demand: how many same-zone price observations back this class + proven neighbouring classes */
    const dem=.6*Math.min(1,(t.adr.n||0)/4)*(t.adr.proxy?.7:t.adr.expanded?.9:1)+.4*Math.min(1,(S.n+adj/2)/4);
    /* competition: existing same-class hotels in the zone */
    const comp=1-Math.min(1,S.n/6);
    /* market gap: share of zone supply (existing + pipeline keys) below the best-served class; a class nobody serves yet is not scored above unproven demand */
    const gap=1-share(m)/mx;
    /* site: keys the site supports against the class's market scale, regulatory standing and open conditions */
    const k=t.K||0,kt=Math.max(t.cl.kmin,Math.min(t.kMkt||k,t.kPhysHi||k)),fit=kt>0?Math.min(1,k/kt):0,site=Math.sqrt(fit)*(t.res==='PASS'?1:.8)-Math.min(.2,.05*((t.conds||[]).length));
    /* financial: cash-yield percentile across the eligible classes (not ADR), plus payback */
    const yn=t.yield!=null&&isFinite(t.yield)&&ys.length?(ys.length>1?ys.filter(v=>v<t.yield).length/(ys.length-1):.5):0,pb=t.pbMid!=null?Math.max(0,Math.min(1,(20-t.pbMid)/12)):.3,fin=.7*yn+.3*pb;
    /* evidence quality: ADR data confidence (0–100) discounts demand and financial scores, floor 0.5 */
    const qs=t.adr&&t.adr.q&&t.adr.q.score!=null?t.adr.q.score:null,conf=qs==null?.7:Math.max(.5,Math.min(1,qs/70));t.csConf=conf;
    /* positioning: distance of the class from the zone's established tier */
    const pos=zi==null?.5:Math.max(0,1-Math.abs(ci-zi)/3);
    /* commercial viability: investment per key against the class benchmark (above it lowers the score) */
    const pk=t.inv&&t.K?t.inv[1]/t.K/1e6:null,rr=pk!=null&&t.cl.key?pk/t.cl.key[1]:1,via=rr<=1?1:Math.max(0,1-(rr-1)*1.5),fin2=(.55*yn+.20*pb+.25*via)*conf;
    const p={dem:dem*conf,comp,gap,pos,site:Math.max(0,site),fin:fin2};t.csParts=p;t.cs=100*sum(Object.keys(CSW).map(k=>CSW[k]*p[k]));t._cs=_TSv;});
  if(typeof REFSC!=='undefined'&&REFSC&&typeof FORCEBEST!=='undefined'&&FORCEBEST)ts.forEach(t=>{const o=REFSC[t.cl.id];if(o&&o.cs!=null){t.cs=o.cs;t.csParts=o.csParts}});
  ts[0]._cs=_TSv}
riskScore=function(t){const g=t._g||_TS;csScores(g);if(t.cs!=null)return t.cs;const o=g[t.cl&&t.cl.id];if(o&&o.cs!=null){t.cs=o.cs;t.csParts=o.csParts;return o.cs}return -1};
/* explain the choice (website + PDF share reasonsFor) */
{const _r=reasonsFor;reasonsFor=function(L){const r=_r(L),T=L.T;if(!T||T.cs==null)return r;const p=T.csParts,f=v=>Math.round(v*100);
  r.push(`<b>Class selection:</b> ${T.cl.n} scores ${Math.round(T.cs)}/100 — demand ${f(p.dem)}, competition ${f(p.comp)}, market gap ${f(p.gap)}, positioning ${f(p.pos)}, site fit ${f(p.site)}, financial ${f(p.fin)} (weights 20/10/10/15/15/30; evidence quality discounts demand and financial; ADR alone does not decide).`);return r}}
/* instant refresh of every class budget range and the required investment range when the zone or any site parameter changes */
function instantRefresh(){try{updateRanges()}catch(e){console.error(e)}}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#avq [data-avz]'))setTimeout(instantRefresh,0)});
['input','change'].forEach(n=>document.addEventListener(n,e=>{if(e.target.closest&&e.target.closest('#avq'))setTimeout(instantRefresh,0)}));
