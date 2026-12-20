'use strict';
/* ===== 04 Classification & budget: what the investor must change =====
   Every threshold comes from the model already in use (class minimum keys, programme cost, BMA cl. 90 parking road,
   ≥ 3 priced comparables, the 20-year payback screen). Ranges are recalculated by re-running the envelope. */
const STW={PASS:['ok','Pass'],CONDITIONAL:['warn','Conditional'],FAIL:['bad','Fail'],'—':['na','n/a']};
function kPhysAt(t,land){const s={land:AV.land};AV.land=land;let k=0;try{const P=physical();k=Math.floor(Math.min(P.gHi/t.cl.gpk[0],P.hi.roomNet/t.rsz.avg))}catch(e){}AV.land=s.land;return k}
function landFor(t){const need=t.cl.kmin;if(kPhysAt(t,AV.land)>=need)return null;for(let f=1.05;f<=6.01;f+=.05){const a=Math.round(AV.land*f/50)*50;if(kPhysAt(t,a)>=need)return a}return Infinity}
function zonesFor(cl){return ZONES.filter(z=>exist(HS).filter(h=>h.zone===z&&h.mclass===cl.m&&h.adr!=null).length>=3)}
function fixesFor(L,t){if(t._fx&&t._fxL===L)return t._fx;t._fxL=L;return t._fx=fixesFor0(L,t)}
function fixesFor0(L,t){const R=L.P.R,bud=AV.budget*1e6,out=[],add=(dim,st,cur,req,gap,sug)=>out.push({dim,st,cur,req,gap,sug});
  if(L.gate&&L.gate.st==='FAIL'){L.gate.items.filter(g=>g.st==='FAIL').forEach(g=>add('Regulatory','FAIL',g.act,g.req,'',g.k==='Public road'?`Choose a site on a public road ≥ ${R.w<3.5?'3.5 m (≤ 50 rooms) or ≥ 6 m':'6 m'}`:g.k==='Road frontage'?'Secure ≥ 6 m of plot edge on the public road for the vehicle entrance':g.k==='Plot'?'Increase plot depth beyond 17 m':g.k==='Room floorplate'?'Widen the plot so a 12 m × 11 m room floor fits after setbacks':`Meet: ${g.req}`));return out}
  const d=t.dim||{};
  // regulatory / physical
  if(d.reg==='FAIL'){if(/Parking/.test(t.why||'')){add('Regulatory','FAIL',R.none?'no public road':`road ${fmt(R.w,1)} m`,`public road ≥ 6 m for ${t.cl.kmin}+ rooms (${parkReq(t.cl.kmin)} spaces, BMA cl. 90)`,`${R.none?'—':fmt(Math.max(0,6-R.w),1)+' m'}`,`Site on a road ≥ 6 m, or a class that works with ≤ 50 rooms`)}
    else{const la=landFor(t),k=kPhysAt(t,AV.land);add('Regulatory','FAIL',`${fmt(Math.max(0,k))} rooms fit on ${fmt(AV.land)} m²`,`≥ ${t.cl.kmin} rooms (class minimum)`,`${fmt(t.cl.kmin-Math.max(0,k))} rooms`,la===Infinity?'Not reachable by enlarging this plot — choose a smaller class':`Land ≥ ${fmt(la)} m² at ${fmt(AV.front)} m width (depth ${fmt(la/AV.front,0)} m), or a smaller class`)}}
  else if(d.reg==='CONDITIONAL'){if(R.none)add('Regulatory','CONDITIONAL','no direct public road','legal vehicle access; ≥ 6 m public road for 15+ spaces (BMA cl. 90)','','Register an access servitude, or keep to ≤ 50 rooms');
    if(L.P.her)add('Regulatory','CONDITIONAL','heritage area (Z2)','height set by the conservation control','','Confirm the parcel height limit with the Fine Arts Department')}
  // budget
  if(t.inv){const K=t.K||t.cl.kmin,lo=t.inv[0],hi=t.inv[1],pk=lo/Math.max(1,K),nb=Math.floor(bud/pk);
    if(d.bud==='FAIL')add('Budget','FAIL',Bbn(bud),`≥ ${Bbn(lo)} (low-cost case, ${K} rooms)`,Bbn(lo-bud),nb>=t.cl.kmin?`Raise the budget by ${Bm(lo-bud)}, or cut to ≤ ${nb} rooms`:`Raise the budget by ${Bm(lo-bud)}; below ${t.cl.kmin} rooms this class is not viable`);
    else if(d.bud==='CONDITIONAL')add('Budget','CONDITIONAL',Bbn(bud),`${Bbn(lo)}–${Bbn(hi)} (low–high cost)`,`${Bm(hi-bud)} on the high case`,`Add ${Bm(hi-bud)} contingency, or hold the low-cost specification`)}
  else if(d.bud==='FAIL'){add('Budget','FAIL',Bbn(bud),'minimum viable scheme cost','',t.why)}
  // market
  if(t.mkt&&(d.mkt==='CONDITIONAL'||d.mkt==='FAIL')){const M=t.mkt,zs_=zonesFor(t.cl).filter(z=>z!==AV.zone),alt=L.tests.filter(x=>x!==t&&x.dim&&x.dim.mkt==='PASS'&&x.res!=='FAIL').sort((a,b)=>riskScore(b)-riskScore(a))[0];
    add('Market',d.mkt,`${M.zonePriced} priced ${t.cl.m} hotel${M.zonePriced===1?'':'s'} in ${AV.zone}; benchmark: ${M.sc}`,`≥ 3 priced same-class comparables in ${AV.zone}`,M.zonePriced<3?`${3-M.zonePriced} comparable${3-M.zonePriced===1?'':'s'}`:'',
      [alt?`Class with in-zone evidence: ${alt.cl.n}`:null,zs_.length?`Zones with ≥ 3 priced ${t.cl.m} hotels: ${zs_.join(', ')}`:null,'Or commission a market study to price this class'].filter(Boolean).join(' · '))}
  // payback screen (financial, shown because it can make the overall result conditional)
  if(t.ops&&t.inv&&(t.pbMid==null||t.pbMid>20)){const mid=(t.inv[0]+t.inv[1])/2,B=t.ops.S.base;let e=B.ebitda,lo_=0,hi_=mid;for(let i=0;i<40;i++){const m=(lo_+hi_)/2;(payback(mid,m)??99)>20?lo_=m:hi_=m}const need=hi_;
    let a0=B.adr,a1=B.adr*3;for(let i=0;i<40;i++){const m=(a0+a1)/2;CF(t,B.occ,m).cf<need?a0=m:a1=m}let c0=0,c1=mid;for(let i=0;i<40;i++){const m=(c0+c1)/2;(payback(m,e)??99)>20?c1=m:c0=m}
    add('Payback screen','CONDITIONAL',t.pbMid==null?'not recovered':`${fmt(t.pbMid,0)} years`,'≤ 20 years (model screen)',t.pbMid==null?'':`${fmt(t.pbMid-20,0)} year${Math.round(t.pbMid-20)===1?"":"s"}`,`ADR ≥ ฿${fmt(r100(a1))} at ${B.occ}% occupancy, or mid investment ≤ ${Bm(c0)}`)}
  return out}
function feasRooms(t){if(!t.K&&!t.kPhysHi)return null;const hi=Math.min(t.kPhysHi??Infinity,KCAP(),t.kMkt??Infinity,t.inv?Math.floor(AV.budget*1e6/(t.inv[0]/Math.max(1,t.K||t.cl.kmin))):Infinity);return hi>=t.cl.kmin?[t.cl.kmin,hi]:null}
/* ---------- card ---------- */
const stI=s=>`<i class="ri ${STW[s]?STW[s][0]:'na'}">${s==='PASS'?'✓':s==='FAIL'?'✕':s==='CONDITIONAL'?'!':'–'}</i>`;
function fixBlock(f){return `<div class="fx ${STW[f.st][0]}"><div class="fxg"><span><small>Current</small>${esc(f.cur)}</span><span><small>Required</small>${esc(f.req)}</span>${f.gap?`<span><small>Gap</small><b>${esc(f.gap)}</b></span>`:''}</div><div class="fxs">→ ${esc(f.sug)}</div></div>`}
function clsSingle(L,t){const fx=fixesFor(L,t),by=k=>fx.filter(f=>f.dim===k),rows=[['Regulatory feasibility','reg','Regulatory'],['Budget feasibility','bud','Budget'],['Market suitability','mkt','Market']],gateFail=L.gate&&L.gate.st==='FAIL',res=gateFail?'FAIL':t.res,fr=feasRooms(t);
  return `<div class="cs1"><div class="csh"><div><b>${t.cl.n} hotel</b><small>${L.T===t?'Investor-selected classification':L.T?`Selected class does not pass — recommended alternative: <b>${L.T.cl.n}</b>`:'Investor-selected classification'}</small></div><span class="csp ${STW[res][0]}">${STW[res][1]}</span></div>
  <ul class="csl">${rows.map(([lab,k,dim])=>{const s=gateFail&&k!=='reg'?'—':gateFail?'FAIL':(t.dim||{})[k]||'—';return `<li><div class="csr"><span>${lab}</span><span class="${STW[s]?STW[s][0]:'na'}">${stI(s)} ${STW[s]?STW[s][1]:s}</span></div>${by(dim).map(fixBlock).join('')}</li>`}).join('')}
  ${by('Payback screen').map(f=>`<li><div class="csr"><span>Payback screen</span><span class="warn">${stI('CONDITIONAL')} Conditional</span></div>${fixBlock(f)}</li>`).join('')}</ul>
  ${gateFail?'':`<div class="csk"><div><small>Room count</small><b>${t.kRange?rg(t.kRange[0],t.kRange[1]):'—'}</b><small>${fr?`feasible ${fr[0]}–${fr[1]} keys`:'keys'}</small></div><div><small>Cash yield</small><b>${t.yield!=null&&isFinite(t.yield)?pct(t.yield,1):'—'}</b><small>per year, mid cost</small></div><div><small>Payback</small><b>${t.pb&&t.pb[0]!=null?rg(t.pb[0],t.pb[1]??t.pb[0],v=>fmt(v,0)):'—'}</b><small>years</small></div></div>`}</div>`}
const _tCls11=tCls;
tCls=function(L){const single=!AV.cls.has('open')&&L.selT.length===1;if(single)return clsSingle(L,L.selT[0]);
  const rows=(AV.cls.has('open')?L.tests:L.selT),list=rows.map(t=>({t,f:fixesFor(L,t).filter(f=>f.st!=='PASS')})).filter(x=>x.f.length);
  return _tCls11(L)+(L.gate&&L.gate.st==='FAIL'?'':list.length?`<div class="fxl"><div class="rgh">To reach feasibility</div>${list.map(({t,f})=>`<div class="fxr"><b>${t.cl.n}</b> ${f.slice(0,2).map(x=>`<span class="${STW[x.st][0]}">${x.dim}: ${esc(x.sug)}${x.gap?` <em>(gap ${esc(x.gap)})</em>`:''}</span>`).join(' ')}</div>`).join('')}</div>`:'')};
/* ---------- expanded: full "what to change" table ---------- */
const _xCls11=XEXP.dCls;XEXP.dCls=L=>{const rows=(AV.cls.has('open')?L.tests:L.selT).flatMap(t=>fixesFor(L,t).map(f=>[t.cl.n,f.dim,`<span class="gst ${STW[f.st][0]}">${STW[f.st][1].toUpperCase()}</span>`,esc(f.cur),esc(f.req),esc(f.gap||'—'),esc(f.sug)]));
  return (rows.length?`<h4>What to change to reach feasibility</h4>${tbl(['Class','Dimension','Status','Current','Required / feasible range','Gap','Suggested adjustment'],rows)}<p class="avnote">Thresholds are the model’s own: class minimum rooms, programme cost (low–high), BMA cl. 90 (≥ 6 m road for 15+ parking spaces), ≥ 3 priced comparables in the zone, and the 20-year payback screen. Land needs are found by re-running the envelope at the current width. Meeting them gives a preliminary screen only — not regulatory approval.</p>`:'')+_xCls11(L)};
