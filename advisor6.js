'use strict';
/* ===== Dashboard v4: content-sized layout, expandable cards (modal re-render), budget shortfall vs unaffordable,
   three evidence-based conclusions, map label decluttering ===== */
/* ---------- one investment basis for every class: programme GFA → cost (same as the recommended scheme), before ranking ---------- */
const _testClass=testClass;
testClass=function(c,P){const t=_testClass(c,P);if(t.res==='FAIL'||!t.ops||!t.K)return t;
  try{const con=pickConcept(t,P),F=facProgramme({P,T:t,con}),tower=massFor(P.hi,F.gm).bl.some(b=>b.kind==='tower');
    t.iv=[investG(t.cl,t.K,F.gm,0,tower),investG(t.cl,t.K,F.gm,1,tower)];t.inv=[Math.ceil(t.iv[0].tot/1e6-1e-9)*1e6,Math.ceil(t.iv[1].tot/1e6-1e-9)*1e6];
    const e=t.ops.S.base.ebitda,mid=(t.inv[0]+t.inv[1])/2;t.yield=e/mid;t.pb=[payback(t.inv[0],e),payback(t.inv[1],e)];t.pbMid=payback(mid,e);
    if(AV.budget*1e6<t.inv[0]){t.res='FAIL';t.why=`Budget ${Bbn(AV.budget*1e6)} is below the minimum investment ${Bbn(t.inv[0])} for the proposed ${t.K} keys — Budget Feasibility FAIL.`}}catch(err){}
  return t};
/* ---------- budget dimension: unaffordable (FAIL) vs partial shortfall (CONDITIONAL) ---------- */
const _runAdv6=runAdvisor;
runAdvisor=function(){const L=_runAdv6(),bud=AV.budget*1e6;if(L.T){const T=L.T,e=T.ops.S.base.ebitda;T.yield=e/((T.inv[0]+T.inv[1])/2)}
  L.tests.forEach(t=>{const unaff=/budget|Budget|Unaffordable/.test(t.why||'')&&t.res==='FAIL';
    if(!t.inv){t.dim.bud=unaff?'FAIL':'—';t.budTxt=unaff?'Unaffordable: the minimum viable scheme costs more than the budget':'—';return}
    if(unaff||bud<t.inv[0]){t.dim.bud='FAIL';t.budTxt=`Unaffordable: needs ${Bm(t.inv[0])} even in the low case`}
    else if(bud<t.inv[1]){t.dim.bud='CONDITIONAL';t.budTxt=`Partial shortfall: ${Bm(t.inv[1]-bud)} short of the high-cost case`}
    else{t.dim.bud='PASS';t.budTxt=`Covered with ${Bm(bud-t.inv[1])} headroom`}});
  LAST=L;return L};
/* ---------- conclusions ---------- */
function concl(L){const T=L.T,P=L.P,G=L.gate;if(!T)return null;const O=T.ops,B=O.S.base,F=L.fp,C=L.con,R2=runnerUp(L),rmx=regMaxOf(P),mid=(T.inv[0]+T.inv[1])/2;
  const pbT=t=>t.pb&&t.pb[0]!=null?rg(t.pb[0],t.pb[1]??t.pb[0],v=>fmt(v,0))+' yrs':'not recovered';
  const gapHit=F.gap.under.filter(u=>F.rows.some(r=>r.n.toLowerCase().includes(u.split(' ')[0].toLowerCase().replace('’s',''))));
  const phys=`${rg(T.kRange[0],T.kRange[1])} keys in a ${fmt(Math.round(F.gm))} m² programme — ${pct(F.gm/Math.max(1,P.theo))} of the ${fmt(Math.round(P.theo))} m² maximum FAR-permitted GFA and ${pct(F.gm/Math.max(1,P.envCap??P.gHi))} of the ${fmt(Math.round(P.envCap??P.gHi))} m² building envelope capacity. Proposed ${fmt(P.hHi,0)} m against a ${rmx===Infinity?'FAR-limited':fmt(rmx,0)+' m'} regulatory maximum; ${P.R.hr?'high-rise permitted':'low-rise envelope'}. Gate: ${G.st.toLowerCase()}.`;
  const mkt=`${T.adr.n} ${T.cl.m} comparables (${T.adr.sc}) price at ฿${fmt(r100(T.adr.p25))}–${fmt(r100(T.adr.p75))}, median ฿${fmt(r100(T.adr.med))}. ${C.c.n} targets ${C.segs[0].g.toLowerCase()} guests (${pct(C.segs[0].sh)} of zone hotels position there)${gapHit.length?`; the programme fills the ${gapHit.join(', ').toLowerCase()} gap`:''}.`;
  const fin=`Base cash flow ${Bm(B.ebitda)} a year on ${rgB(T.inv[0],T.inv[1])}: cash yield ${pct(T.yield,1)}, payback ${pbT(T)}. Operating break-even at ${fmt(O.beOcc(B.adr)*100,0)}% occupancy vs ${B.occ}% base.`;
  const vs=R2?`${T.cl.n} vs ${R2.cl.n} (strongest alternative): yield ${pct(T.yield,1)} vs ${pct(R2.yield,1)}, payback ${pbT(T)} vs ${pbT(R2)}, ${T.adr.n} vs ${R2.adr.n} comparables (${T.adr.sc} / ${R2.adr.sc}), investment ${rgB(T.inv[0],T.inv[1])} vs ${rgB(R2.inv[0],R2.inv[1])}.`:'No other classification passes, so there is no feasible alternative to compare.';
  const zs_=zs(AV.zone);
  const risks=[['Limited','Low'].includes(T.adr.q.lvl)?`${T.adr.q.lvl} ADR data confidence (${T.adr.q.score}/100, ${T.adr.n} same-zone hotel${T.adr.n===1?'':'s'})`:null,T.adr.proxy?`ADR benchmark is thin (${T.adr.nPrim||0} primary + ${T.adr.nSec||0} class-adjusted secondary, ${T.adr.srcCls} in ${AV.zone})`:T.adr.expanded?`ADR uses ${T.adr.nPrim} primary + ${T.adr.nSec} class-adjusted secondary comparables in ${AV.zone}`:null,T.pbMid!=null&&T.pbMid>15?`Long payback (${fmt(T.pbMid,0)} years at mid cost)`:null,T.dim.bud==='CONDITIONAL'?T.budTxt:null,zs_.pipeKeys?`${fmt(zs_.pipeKeys)} identified pipeline keys in ${AV.zone}`:null,`Break-even ADR ฿${fmt(r100(O.beAdr(B.occ)))} at ${B.occ}% occupancy`].filter(Boolean).slice(0,4);
  return{phys,mkt,fin,vs,risks,verify:G.verify,R2}}
/* ---------- compact tiles (overrides) ---------- */
tFinal=function(L){const T=L.T,res=L.verdict;if(!T)return `<div class="fin"><span class="avv bad">${VERD.FAIL[2]}</span><p class="nogo"><b>Main limiting factor:</b> ${esc(L.limit)} No operating or financial projections are produced.</p></div>`;
  const c=concl(L);return `<div class="fin3"><div><small>Physical feasibility</small><p>${bold(c.phys)}</p></div><div><small>Market opportunity</small><p>${bold(c.mkt)}</p></div><div><small>Financial viability</small><p>${bold(c.fin)}</p></div></div>
  <div class="finb"><span class="avv ${VERD[res][1]}">${VERD[res][2]}</span><span>${bold(c.vs)}</span></div>${c.verify.length?`<div class="vfy"><b>Verify:</b> ${c.verify.join(' · ')} · <b>Main risks:</b> ${c.risks.slice(0,2).join('; ')}</div>`:`<div class="vfy"><b>Main risks:</b> ${c.risks.join('; ')}</div>`}`};
const _tCls5=tCls;tCls=function(L){return _tCls5(L).replace(/<tr class="([^"]*)" title="([^"]*)"><td>(★ )?([^<]*)<\/td><td class="c">(.*?)<\/td><td class="c">/g,(m,c,ti,st,n,reg)=>{const t=L.tests.find(x=>x.cl.n===n);return `<tr class="${c}" title="${ti}"><td>${st||''}${n}</td><td class="c">${reg}</td><td class="c" title="${esc(t?t.budTxt||'':'')}">`})};
tAmen=function(L){const T=L.T,ks=[['F&amp;B','restaurant'],['Bar','bar'],['Pool','pool'],['Spa','spa'],['Gym','gym'],['Meeting','meeting'],['Kids','kids'],['Shuttle','shuttle']],ci=CLASSES.indexOf(T.cl.m);
  const ex=exist(HS).filter(h=>h.zone===AV.zone&&Math.abs(CLASSES.indexOf(h.mclass)-ci)<=1).sort((a,b)=>Math.abs(CLASSES.indexOf(a.mclass)-ci)-Math.abs(CLASSES.indexOf(b.mclass)-ci));
  const st=k=>{const v=ex.map(h=>h.am[k]),y=v.filter(x=>x==='Y').length,kn=v.filter(x=>x==='Y'||x==='N').length;return{y,kn,lab:kn<3?'?':y/ex.length>=.7?'std':y/kn<=.3?'gap':''}};
  const S_=Object.fromEntries(ks.map(([,k])=>[k,st(k)])),rec=k=>L.fp.rows.some(r=>new RegExp({restaurant:'dining|restaurant|café',bar:'bar',pool:'pool',spa:'spa',gym:'fitness',meeting:'meeting|ballroom',kids:'kids',shuttle:'pier'}[k],'i').test(r.n));
  const shown=ex.slice(0,6);
  return `<table class="dt amx"><thead><tr><th>${T.cl.m} ±1 · ${AV.zone}</th>${ks.map(k=>`<th class="c">${k[0]}</th>`).join('')}</tr></thead><tbody>${shown.map(h=>`<tr data-h="${h.id}"><td title="${esc(h.name)}">${esc(h.name.split(',')[0].replace(/ Bangkok| Hotel/g,''))}</td>${ks.map(([,k])=>`<td class="c">${AVAMS[h.am[k]||'U']}</td>`).join('')}</tr>`).join('')}
  <tr class="b"><td>Confirmed (of ${ex.length})</td>${ks.map(([,k])=>{const s=S_[k];return `<td class="c ${s.lab==='gap'?'und':s.lab==='std'?'sat':''}" title="${s.y} confirmed, ${s.kn} known of ${ex.length}">${s.y}/${ex.length}</td>`}).join('')}</tr>
  <tr><td>Recommended</td>${ks.map(([,k])=>`<td class="c">${rec(k)?'<span class="am y">●</span>':''}${S_[k].lab==='gap'&&rec(k)?'<small class="gp">gap</small>':''}</td>`).join('')}</tr></tbody></table>
  <div class="dl">${ex.length>shown.length?`${shown.length} of ${ex.length} hotels shown — expand for all · `:''}<span class="und">green</span> underserved · <span class="sat">beige</span> standard · ? not confirmed</div>`};
tBE=function(L){const T=L.T,O=T.ops,B=O.S.base,bo=O.beOcc(B.adr)*100,ba=O.beAdr(B.occ);
  return `<div class="be3"><div class="bek3"><div><b>${fmt(bo,0)}%</b><small>Operating break-even occ.</small></div><div><b>฿${fmt(r100(ba))}</b><small>Break-even ADR · ${B.occ}%</small></div><div><b>${T.pb[0]==null?'—':rg(T.pb[0],T.pb[1]??T.pb[0],v=>fmt(v,0))+' yrs'}</b><small>Investment payback</small></div><div><b>${pct(T.yield,1)}</b><small>Cash yield</small></div></div><div class="svgf">${revCostSVG(T).replace('<div class="avleg">','<div class="avleg sm">')}</div></div>`};
/* ---------- expanded (modal) content: re-rendered, complete ---------- */
const tbl=(h,rows,num=[])=>`<table class="avt xt"><thead><tr>${h.map((x,i)=>`<th${num.includes(i)?' class="n"':''}>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td${num.includes(i)?' class="n"':''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const xsec=h=>h.replace(/<div class="avsh">[\s\S]*?<\/div>/,'');
function compRows(z){return HS.filter(h=>h.zone===z&&h.id!==39).sort((a,b)=>(isEx(b)-isEx(a))||((b.adr||0)-(a.adr||0))).map(h=>[`<a href="#" data-h="${h.id}">${esc(h.name)}</a>`,h.mclass,h.star??'—',h.keys??'n/a',h.adr!=null?'฿'+fmt(h.adr):'n/a',h.adr!=null?adrKindOf(h):'—',h.price!=null?'฿'+fmt(h.price):'n/a',isEx(h)?'existing':'pipeline'])}
const XEXP={
 dGate:L=>{const P=L.P,E=P.hi,G=L.gate;return `<div class="xk">${kp([[G.st,'Feasibility gate'],[fmt(Math.round(P.theo))+' m²','Max FAR-permitted GFA'],[fmt(Math.round(P.envCap??P.gHi))+' m²','Envelope capacity'],[regMaxOf(P)===Infinity?'FAR-limited':fmt(regMaxOf(P),0)+' m','Regulatory max height'],[fmt(P.hHi,0)+' m','Proposed height']])}</div>
  ${tbl(['Mandatory check','Result','Status','Basis'],G.items.map(g=>[`<b>${g.k}</b>`,g.v,`<span class="ov ${VERD[g.st][1]}">${g.st}</span>`,esc(g.src)]))}${G.alt?`<p class="avnote">Compliant alternative tested: ${esc(G.alt)}</p>`:''}
  <h4>Envelope calculation (high case)</h4>${tbl(['Block','From river','Depth × width','Plate m²','Storeys','Height','GFA m²'],E.blk.map(b=>[b.n,`${fmt(b.x0,0)}–${fmt(b.x0+b.d,0)} m`,`${fmt(b.d,1)} × ${fmt(b.w,1)} m`,fmt(Math.round(b.plate)),b.st,fmt(b.st*AS.f2f,0)+' m',fmt(Math.round(b.gfa))]).concat([['<b>Total</b>','','','',`<b>${E.st}</b>`,`<b>${fmt(E.h,0)} m</b>`,`<b>${fmt(Math.round(E.gfa))}</b>`]]),[3,4,5,6])}
  ${xsec(x4(L))}`},
 dPlan:L=>{const P=L.P,E=P.hi,R=P.R,fp=sum(E.blk.map(b=>b.plate));return `<div class="xsvg">${avPlanSVG(P)}</div>${tbl(['Dimension','Value','Basis'],[['Plot width (river frontage)',fmt(AV.front,1)+' m','Input'],['Plot depth',fmt(P.Dp,1)+' m','Input (rectangular plot)'],['Land area',fmt(AV.land)+' m²','Input'],['Public road width',R.none?'no direct access':fmt(R.w,1)+' m','Input'],['Road frontage',R.none?'—':fmt(R.rf,1)+' m','Input; ≥ 12 m on a ≥ 10 m road for high-rise (MR 33)'],['River setback','6 m','MR 55 cl. 42'],['Side setbacks',[...new Set(E.blk.map(b=>b.side))].join(' / ')+' m','MR 55 cl. 50; 6 m for towers'],['Road setback',E.rear+' m','Modelled assumption — verify'],['Building footprint',fmt(Math.round(fp))+' m² ('+pct(fp/AV.land)+' of land)','Envelope model'],['Open space required',`≥ ${fmt(Math.round(Math.max(AS.osr/100*E.gfa,AS.open/100*Math.max(...E.blk.map(b=>b.plate),0))))} m²`,'MR 55 cl. 33 / OSR assumption'],['Max FAR-permitted GFA',`${fmt(Math.round(P.theo))} m²`,`land × FAR ${fmt(AS.far,2)}`],['Building envelope capacity',`${fmt(Math.round(P.envCap??P.gHi))} m²`,'setbacks, height bands, road plane, floorplates'],['Proposed programme GFA',L.fp&&L.fp.gm?`${fmt(Math.round(L.fp.gm))} m²`:'—','facility programme']])}`},
 dEnv:L=>{const P=L.P,E=P.hi,R=P.R,pl=x=>R.none?'n/a':fmt(2*(R.w+P.Dp-x),0)+' m';return `<div class="xsvg">${avSectionSVG(P)}</div>${tbl(['Block / terrace','Band cap','Road plane at its road face','Regulatory cap applied','Proposed'],E.blk.map(b=>{const band=b.x0<15?'8 m':b.x0<45?'16 m':b.kind==='tower'?'none (high-rise)':'< 23 m';return[b.n,band,pl(b.x1),fmt(b.cap,0)+' m',`${b.st} fl · ${fmt(b.st*AS.f2f,0)} m · side ${b.side} m`]}))}
  <p class="avnote">Regulatory maximum <b>${regMaxOf(P)===Infinity?'not height-limited':fmt(regMaxOf(P),0)+' m'}</b>; proposed <b>${rg(P.hLo,P.hHi,v=>fmt(v,0))} m</b>. Each band and terrace takes its own limit; blocks step down toward the road where the road plane binds. Proposed height sits below the maximum where FAR, the extra-large floor-area cap or open space bind. Road plane: height ≤ 2 × horizontal distance to the far edge of the public road (BMA Building Control Ordinance 2544 cl. 49). Floor-to-floor ${AS.f2f} m.</p>`},
 dMap1:L=>`<div class="xmap" id="xMap1slot"></div><p class="avnote">All riverside hotels; colour = class, triangle = pipeline. Hover a marker for name, class, keys and ADR; click to open the hotel record. Labels hide automatically where they would overlap.</p>`,
 dMap2:L=>`<div class="xmap" id="xMap2slot"></div>${tbl(['Hotel','Class','Stars','Keys','ADR','ADR basis','Published rate','Status'],compRows(AV.zone),[3,4,6])}`,
 dAdr:L=>{const T=L.T,A=T?T.adr:compsADR(AV.zone,CL7[3]);return `<div class="xsvg wide">${T?adrMini(A,T.ops.S.base.adr,[T.ops.S.cons.adr,T.ops.S.opt.adr]):adrMini(A,null,null)}</div>
  <div class="xk">${kp([[`฿${fmt(r100(A.min))}–${fmt(r100(A.max))}`,'Comparable range'],['฿'+fmt(r100(A.avg)),'Average'],['฿'+fmt(r100(A.med)),'Median'],[`฿${fmt(r100(A.p25))}–${fmt(r100(A.p75))}`,'Recommended range (P25–P75)'],T?['฿'+fmt(T.ops.S.base.adr),'Base-case ADR (median)']:['—','No projection']])}</div>
  ${tbl(['Comparable','Zone','Class','Keys','ADR','Basis','Published nightly rate (not ADR)'],A.c.map(h=>[`<a href="#" data-h="${h.id}">${esc(h.name)}</a>`,h.zone,h.mclass,h.keys??'n/a','฿'+fmt(h.adr),adrKindOf(h),h.price!=null?'฿'+fmt(h.price):'n/a']),[3,4,6])}
  <p class="avnote">${A.n} comparables, scope: ${A.sc}. Reported ADR comes from published hotel or owner figures; estimated ADR is the workbook estimate; published nightly rates are rack/OTA prices and are never used as ADR.</p>`},
 dCls:L=>{const rows=AV.cls.has('open')?L.tests:L.selT,T=L.T,R2=T?runnerUp(L):null;
  const cmp=T&&R2?tbl(['Measure',`★ ${T.cl.n}`,`${R2.cl.n} (strongest alternative)`],[['Keys',rg(T.kRange[0],T.kRange[1]),rg(R2.kRange[0],R2.kRange[1])],['Investment',rgB(T.inv[0],T.inv[1]),rgB(R2.inv[0],R2.inv[1])],['Base ADR','฿'+fmt(T.ops.S.base.adr),'฿'+fmt(R2.ops.S.base.adr)],['Base cash flow',Bm(T.ops.S.base.ebitda),Bm(R2.ops.S.base.ebitda)],['Cash yield',pct(T.yield,1),pct(R2.yield,1)],['Payback',T.pb[0]!=null?rg(T.pb[0],T.pb[1]??T.pb[0],v=>fmt(v,0))+' yrs':'—',R2.pb[0]!=null?rg(R2.pb[0],R2.pb[1]??R2.pb[0],v=>fmt(v,0))+' yrs':'—'],['ADR evidence',`${T.adr.n} (${T.adr.sc})`,`${R2.adr.n} (${R2.adr.sc})`],['Regulatory / budget / market',`${T.dim.reg} / ${T.dim.bud} / ${T.dim.mkt}`,`${R2.dim.reg} / ${R2.dim.bud} / ${R2.dim.mkt}`]]):'';
  return tbl(['Class','Keys','Investment','Regulatory','Budget','Budget detail','Market','Cash yield','Payback','Overall','Main reason'],rows.map(t=>[(T===t?'★ ':'')+t.cl.n,t.kRange?rg(t.kRange[0],t.kRange[1]):'—',t.inv?rgB(t.inv[0],t.inv[1]):'—',dimDot(t.dim.reg),dimDot(t.dim.bud),esc(t.budTxt||'—'),dimDot(t.dim.mkt),t.yield!=null&&isFinite(t.yield)?pct(t.yield,1):'—',t.pb&&t.pb[0]!=null?rg(t.pb[0],t.pb[1]??t.pb[0],v=>fmt(v,0)):'—',`<span class="ov ${VERD[t.res][1]}">${t.res}</span>`,esc(t.why||'')]),[7,8])+(cmp?`<h4>Recommended vs strongest feasible alternative</h4>${cmp}`:'')+`<p class="avnote">Ranking uses cash yield adjusted for ADR-evidence scope, budget cover and payback — never the highest class the budget can afford. Budget: FAIL = unaffordable even in the low-cost case; CONDITIONAL = partial shortfall against the high-cost case.</p>`},
 dAm:L=>{const z=AV.zone,hs=HS.filter(h=>h.zone===z&&h.id!==39),G=L.fp.gap,ex=hs.filter(isEx);
  const cnt=a=>{const v=ex.map(h=>a[1](h)||'U');return `${v.filter(x=>x==='Y').length}/${ex.length}`};
  return `<div class="xscroll">${tbl(['Hotel','Class',...AVAMX.map(a=>a[0])],hs.map(h=>[`<a href="#" data-h="${h.id}">${esc(h.name)}</a>${isEx(h)?'':' <em>(pipeline)</em>'}`,h.mclass,...AVAMX.map(a=>AVAMS[a[1](h)||'U'])]).concat([['<b>Confirmed (existing)</b>','',...AVAMX.map(a=>`<b>${cnt(a)}</b>`)]]))}</div>
  <p class="avnote">✓ confirmed · ✕ not available · ? not confirmed (never counted as absent) · P planned. Saturated (≥ 70% of existing hotels): <b>${G.sat.join(', ')||'none'}</b>. Underserved (≤ 30% of hotels with known data): <b>${G.under.join(', ')||'none identified'}</b>. Recommended facilities that respond to a gap: <b>${L.fp.rows.filter(r=>G.under.some(u=>r.n.toLowerCase().includes(u.split(' ')[0].toLowerCase()))).map(r=>r.n).join(', ')||'none'}</b>.</p>`},
 dMix:L=>xsec(x6(L)),
 dScen:L=>{const T=L.T,O=T.ops,mid=(T.inv[0]+T.inv[1])/2,r=(l,f,b)=>[b?`<b>${l}</b>`:l,...O.sc.map(f)];
  return `${tbl([`${T.K} keys`,'Conservative','Base case','Optimistic'],[r('ADR',s=>'฿'+fmt(s.adr),1),r('Occupancy',s=>s.occ+'%'),r('RevPAR',s=>'฿'+fmt(r10(s.revpar))),r('Room revenue',s=>Bm(s.room)),r('F&amp;B revenue',s=>Bm(s.fb)),r('Other / ancillary revenue',s=>Bm(s.ot)),r('Total revenue',s=>Bm(s.tot),1),r('Operating cost',s=>Bm(s.ox)),r('GOP',s=>Bm(s.gop),1),r('GOP margin',s=>pct(s.m)),r('Annual cash flow (after fees, FF&amp;E reserve, tax &amp; insurance)',s=>Bm(s.ebitda),1),r('Development investment (mid)',()=>Bm(mid)),r('Cash yield',s=>pct(s.ebitda/mid,1),1),r('Investment payback (with ramp-up)',s=>{const p=payback(mid,s.ebitda);return p==null?'not recovered':fmt(p,0)+' yrs'})],[1,2,3])}
  <div class="xsvg">${scenSVG(T)}</div><p class="avnote">ADR cases are the P25 / median / P75 of ${T.adr.n} comparables (${T.adr.sc}); occupancy ${AS.occ.join(' / ')}% (${esc(MKT.occ)}). No further ADR adjustment is applied. Keys are fixed across scenarios.</p>`},
 dBE:L=>xsec(x8(L)),
 dFin:L=>{const T=L.T;if(!T)return `<p class="nogo"><b>Not recommended.</b> ${esc(L.limit)}</p>${XEXP.dGate(L)}`;const c=concl(L);
  return `<div class="fin3 big"><div><small>Physical feasibility</small><p>${bold(c.phys)}</p></div><div><small>Market opportunity</small><p>${bold(c.mkt)}</p></div><div><small>Financial viability</small><p>${bold(c.fin)}</p></div></div>
  <h4>Why ${T.cl.n} over the strongest alternative</h4><p>${bold(c.vs)}</p><h4>Main investment risks</h4><ul>${c.risks.map(r=>`<li>${r}</li>`).join('')}</ul>${c.verify.length?`<h4>Conditions requiring verification</h4><ul>${c.verify.map(v=>`<li>${v}</li>`).join('')}${(T.conds||[]).map(v=>`<li>${esc(v)}</li>`).join('')}</ul>`:''}`}
};
const XT={dGate:'01 · Physical & regulatory feasibility',dPlan:'01 · Site plan, setbacks & massing',dEnv:'01 · Section & height envelope',dMap1:'02 · Riverside hotel map',dMap2:'03 · Competitor map',dAdr:'03 · ADR benchmarking',dCls:'04 · Classification & budget feasibility',dAm:'03 · Competitor amenities',dMix:'05 · Room mix & amenities programme',dScen:'06 · Operating scenarios',dBE:'07 · Investment & break-even',dFin:'08 · Final investment recommendation'};
/* ---------- modal ---------- */
let XOPEN=null,XSCROLL=0,XFOCUS=null;
function openX(id){if(!XEXP[id]||!LAST)return;let m=$('#xmod');if(!m){document.body.insertAdjacentHTML('beforeend','<div id="xmod" class="xmod" hidden><div class="xbox" role="dialog" aria-modal="true"><div class="xhd"><h3 id="xtt"></h3><button type="button" class="xcl" aria-label="Close">×</button></div><div class="xbody" id="xbody"></div></div></div>');m=$('#xmod');
  m.addEventListener('click',e=>{if(e.target===m)closeX()});$('#xmod .xcl').onclick=closeX;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&XOPEN)closeX()})}
  XSCROLL=$('#avr').scrollTop;XFOCUS=document.activeElement;XOPEN=id;$('#xtt').textContent=XT[id];
  try{$('#xbody').innerHTML=XEXP[id](LAST)}catch(err){$('#xbody').innerHTML='<p class="nogo">Not available for the current inputs.</p>'}
  $$('#xbody [data-h]').forEach(a=>a.onclick=e=>{e.preventDefault();openHotel(+a.dataset.h)});
  m.hidden=false;document.body.classList.add('xon');
  if(id==='dMap1'){$('#xMap1slot').appendChild($('#avMap1'));setTimeout(()=>{MAP.invalidateSize();focusZone(AV.zone);declutter(MAP)},120)}
  if(id==='dMap2'){$('#xMap2slot').appendChild($('#map2'));M2LBL.addTo(MAP2);setTimeout(()=>{MAP2.invalidateSize();MAP2.fitBounds(L.geoJSON(D.zones.features.find(f=>f.properties.zone===AV.zone)).getBounds(),{padding:[20,20]});declutter(MAP2)},120)}
  $('#xmod .xcl').focus()}
function closeX(){const m=$('#xmod');if(!m||!XOPEN)return;const id=XOPEN;XOPEN=null;m.hidden=true;document.body.classList.remove('xon');
  if(id==='dMap1'){$('#dMap1slot').appendChild($('#avMap1'));setTimeout(()=>{MAP.invalidateSize();MAP.fitBounds(L.geoJSON(D.zones).getBounds(),{padding:[6,6]});declutter(MAP)},80)}
  if(id==='dMap2'){$('#dMap2slot').appendChild($('#map2'));setTimeout(()=>{MAP2.invalidateSize();MAP2.fitBounds(L.geoJSON(D.zones.features.find(f=>f.properties.zone===AV.zone)).getBounds(),{padding:[8,8]})},80)}
  $('#xbody').innerHTML='';$('#avr').scrollTop=XSCROLL;if(XFOCUS&&XFOCUS.focus)XFOCUS.focus({preventScroll:true})}
function bindExpand(){$$('#dash .tl').forEach(t=>{if(!XEXP[t.id])return;const h=t.querySelector('h5');h.insertAdjacentHTML('beforeend','<button type="button" class="xp" aria-label="Expand" title="Expand">⤢</button>');t.classList.add('xable');
  t.addEventListener('click',e=>{if(e.target.closest('.leaflet-container,.leaflet-control,a,input,select,[data-h]')&&!e.target.closest('.xp'))return;openX(t.id)})})}
/* ---------- map label declutter + Map 2 labels ---------- */
function declutter(map){if(!map)return;const els=[...map.getContainer().querySelectorAll('.lbl,.lbl2')],box=map.getContainer().getBoundingClientRect(),placed=[];
  els.forEach(e=>e.style.visibility='');els.forEach(e=>{const rg_=document.createRange();rg_.selectNodeContents(e);const r=rg_.getBoundingClientRect();if(!r.width)return;
    const out=r.right>box.right||r.left<box.left||r.top<box.top||r.bottom>box.bottom;if(out||placed.some(p=>!(r.right+2<p.left||r.left>p.right+2||r.bottom<p.top||r.top>p.bottom))){e.style.visibility='hidden'}else placed.push(r)})}
const M2LBL=L.layerGroup();
const _drawMap2=drawMap2;drawMap2=function(L_){_drawMap2(L_);M2LBL.clearLayers();const byId=Object.fromEntries(HS.map(h=>[h.id,h]));
  D.geojson.features.forEach(f=>{const h=byId[f.properties.hotel_id];if(!h||h.zone!==AV.zone||h.id===39)return;L.marker([f.geometry.coordinates[1],f.geometry.coordinates[0]],{interactive:false,icon:L.divIcon({className:'lbl2',html:esc(h.name.split(',')[0])+(h.adr!=null?` · ฿${fmt(h.adr)}`:''),iconSize:[0,0],iconAnchor:[-11,7]})}).addTo(M2LBL)})};
let _dcl=0;const _ensure2=ensureMap2;ensureMap2=function(){const first=!MAP2;_ensure2();if(first){MAP2.on('zoomend moveend',()=>{clearTimeout(_dcl);_dcl=setTimeout(()=>declutter(MAP2),60)})}};
/* ---------- dashboard ---------- */
const _renderReport5=renderReport;
renderReport=function(){if(XOPEN)closeX();_renderReport5();const A_=LAST,T=A_.T;
  if(MAP&&!MAP._dcl){MAP._dcl=1;MAP.on('zoomend moveend',()=>setTimeout(()=>declutter(MAP),60))}
  // re-arrange rows: classification + amenities get full width; programme joins the financial row; recommendation spans the bottom
  const g=id=>$('#'+id);const r3=$('#dash .drow.r3'),r4=$('#dash .drow.r4');
  if(T){const cls=g('dCls'),am=g('dAm'),mix=g('dMix'),sc=g('dScen'),be=g('dBE'),fin=g('dFin');r3.className='drow r3 two';r3.innerHTML='';r3.append(cls,am);
    r4.className='drow r4';r4.innerHTML='';[mix,sc,be].forEach(x=>r4.append(x));
    const r5=document.createElement('div');r5.className='drow r5';r5.append(fin);$('#dash').appendChild(r5)}
  $('#dBE')&&($('#dBE .tb').innerHTML=tBE(A_));$('#dAm')&&($('#dAm .tb').innerHTML=tAmen(A_));$('#dFin .tb').innerHTML=tFinal(A_);$('#dCls .tb').innerHTML=tCls(A_);
  $('#dFin h5').firstChild.textContent='08 · Final investment recommendation';
  $$('#dash [data-h]').forEach(r=>r.onclick=()=>openHotel(+r.dataset.h));bindExpand();setTimeout(()=>{declutter(MAP)},400)};
fitTiles=function(){};
