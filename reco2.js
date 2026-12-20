'use strict';
/* ===== Final recommendation: A positioning · B scale & programme · C brand · D operating performance · E rationale, risks & regulatory basis ===== */
(function(){ // brand examples for the added concepts (general knowledge — availability unverified)
  const AL={wlr:'ulb',ubd:'ufs',ulf:'ufs',ubm:'ul',xs:'ul'};
  BFAM.forEach(f=>Object.entries(AL).forEach(([n,o])=>{if(!f.ex[n]&&f.ex[o])f.ex[n]=f.ex[o]}));
  const XS={Marriott:'Marriott Executive Apartments, Residence Inn',Hyatt:'Hyatt House',IHG:'Staybridge Suites, Holiday Inn Suites',Accor:'Adagio, Mercure Residences',Hilton:'Hilton Garden Inn Residences',Wyndham:'Wyndham Garden, Ramada Suites'};
  BFAM.forEach(f=>{if(XS[f.n])f.ex.xs=XS[f.n]});
  if(!BFAM.find(f=>f.n.startsWith('Ascott')))BFAM.splice(BFAM.length-1,0,{n:'Ascott (CapitaLand)',re:/Ascott|Somerset|Citadines|Oakwood/i,ex:{xs:'Somerset, Citadines, Oakwood'}});
  BFAM.find(f=>f.soft).ex.xs='Independent serviced-apartment operators';
})();
const IDENTITY=['ulb','wlr','ubd']; // identity-led concepts (assumption)
/* ---------- brand test (indicative): scale, positioning, distribution, competing brands, cannibalisation, fees, branded vs independent ---------- */
function brandCtx(z,d,o){
  o=o||{};const cn=d.cn,row=d.row,K=o.K||d.keysMid,mix=o.mix||cn.mix,ci=CLASSES.indexOf(cn.cls),zex=exist(HS).filter(h=>h.zone===z),near=zex.filter(h=>Math.abs(CLASSES.indexOf(h.mclass)-ci)<=1);
  const base=near.length>=3?near:exist(HS).filter(h=>Math.abs(CLASSES.indexOf(h.mclass)-ci)<=1),scope=near.length>=3?`${z}`:'all zones (fewer than 3 nearby-class hotels in zone)';
  const intlShare=base.filter(h=>h.brand_aff==='International Chain').length/Math.max(1,base.length);
  const grade=exist(HS).filter(h=>h.grade===cn.grade&&h.adr!=null),ia=nn(grade.filter(h=>h.brand_aff==='International Chain').map(h=>h.adr)),na=nn(grade.filter(h=>h.brand_aff!=='International Chain').map(h=>h.adr));
  const prem=ia.length>=3&&na.length>=3?median(ia)/median(na)-1:null;
  const identity=IDENTITY.includes(cn.id);
  const fits=BFAM.map(f=>{const hs=HS.filter(h=>f.re.test(h.operator||'')&&!f.soft&&h.zone===z&&(isEx(h)||pipeOK(h))),same=hs.filter(h=>h.mclass===cn.cls),any=exist(HS).filter(h=>f.re.test(h.operator||'')&&!f.soft);
    return{...f,hs,same,any,ex:f.ex[cn.id]||null,risk:f.soft?'Low':same.length?'High':hs.length?'Medium':'Low'}}).filter(f=>f.ex);
  const sB=opsScen(z,row,K,mix,'branded',{b:{prem}}),sI=opsScen(z,row,K,mix,'independent',{b:{prem}});
  const fB=sB.out.base,fI=sI.out.base,dG=fI.gopAfter?fB.gopAfter/fI.gopAfter-1:0;
  const lowRisk=fits.filter(f=>!f.soft&&f.risk!=='High').length;
  const s10=opsScen(z,row,K,mix,'branded',{b:{prem:.10}}).out.base.gopAfter,s0=sB.out.base.gopAfter;
  const be=s10>s0?Math.max(0,(fI.gopAfter-s0)/(s10-s0)*.10):null; // ADR premium at which branded GOP after fees equals independent (approx.)
  const items=[
   {ok:intlShare>=.3,tag:'R',t:`International chains are ${pct(intlShare)} of ${base.length} nearby-class hotels (${scope}) — market accepts brands`},
   {ok:prem!=null&&prem>.05,tag:'R',t:prem!=null?`Chain ${cn.grade} ADR is ${prem>=0?'+':''}${pct(prem)} vs non-chain (estimated ADRs, n=${ia.length}/${na.length})`:`Chain vs non-chain ADR gap not testable (n=${ia.length}/${na.length})`},
   {ok:!identity,tag:'A',t:identity?'Identity-led concept: owner-defined character may clash with brand standards':'Concept is not identity-led'},
   {ok:lowRisk>0,tag:'M',t:lowRisk>0?`${lowRisk} brand famil${lowRisk>1?'ies':'y'} with no same-class hotel in ${z} (cannibalisation risk not High)`:`Every brand family already has a same-class hotel in ${z}`},
   {ok:dG>=-.05,tag:'M',t:`Base-case GOP after fees: branded ${dG>=0?'+':''}${pct(dG,1)} vs independent (same OPEX; fees are assumptions)${be!=null&&dG<0?`; breaks even only with about +${pct(be,0)} ADR or equivalent occupancy gain`:''}`}];
  const pts=items.filter(i=>i.ok).length,yes=pts>=3&&dG>=-.05; // YES also needs the fee drag to stay within a 5% tolerance (assumption)
  const cand=fits.filter(f=>yes?!f.soft:true).sort((a,b)=>({Low:0,Medium:1,High:2})[a.risk]-({Low:0,Medium:1,High:2})[b.risk]||(b.any.length-a.any.length));
  const pipe=HS.filter(h=>h.zone===z&&!isEx(h)&&pipeOK(h));
  return{be,items,pts,yes,fits,cand,intlShare,prem,pipe,near,ia,na,boutique:identity,zex,sB,sI,fB,fI,dG,K,base};
}
/* ---------- model: one object that every section reads ---------- */
function mixFor(row){const c=row.c;let s=numv('mixStd',c.mix[0]),p=numv('mixPrem',c.mix[1]);s=Math.max(0,Math.min(100,s));p=Math.max(0,Math.min(100-s,p));return[s,p,100-s-p]}
const _md={};
function model(z){
  const d=recoData(z),row=d.row,c=d.cn,E=d.E,cs=E.cs;
  const Kdef=row.K,K=Math.max(1,Math.round(numv('keys',Kdef)));
  const mix=mixFor(row),prog=programme(z,row,K,mix),b=brandCtx(z,d,{K,mix}),route=b.yes?'branded':'independent';
  const sc={branded:b.sB,independent:b.sI},theo=cs.theo,area=K*c.gpk;
  const sup=E.cfgs.map(v=>({n:v.n,a:v.a,ok:v.a>=area}));
  const flags=[];
  if(row.status==='Not feasible')flags.push({l:'bad',t:`Not feasible on this site: ${row.note}. Shown at ${K} keys for comparison only.`});
  if(row.status==='Conditional')flags.push({l:'warn',t:`Conditional: ${row.note}.`});
  if(K>row.kHi)flags.push({l:'bad',t:`${K} keys exceed the physical capacity of ${row.kHi} keys at ${c.gpk} m²/key (${fmt(cs.max)} m²).`});
  if(area>theo+.5)flags.push({l:'bad',t:`Programme area ${fmt(area)} m² exceeds the theoretical FAR area ${fmt(theo)} m².`});
  if(K<c.kmin||K>c.kmax)flags.push({l:'warn',t:`${K} keys is outside the assumed viable scale for this concept (${c.kmin}–${c.kmax}).`});
  if(prog.over)flags.push({l:'bad',t:'Net guestroom area exceeds the programme area: GFA per key is too small for these room sizes.'});
  if(!sup.some(x=>x.ok)&&row.status!=='Not feasible')flags.push({l:'bad',t:`No modelled site configuration reaches ${fmt(area)} m².`});
  return{d,row,c,E,cs,K,Kdef,mix,prog,b,route,sc,ops:sc[route],t:d.t,theo,area,sup,flags,manual:row!==E.pref};
}
const SCO=[['fit','Site fit','#14213D'],['market','Positioning evidence','#6D8DB3'],['comp','Competition','#C29A55'],['comm','Commercial','#2F6B4F']];
const rng=(a,b)=>a===b?fmt(a):fmt(a)+'–'+fmt(b);
const cfBadge=c=>`<span class="cfb cf-${c}" title="Data confidence from the number of primary comparables: High ≥5, Medium 3–4, Low <3">${c} confidence</span>`;
const stBadge=s=>`<span class="tag ${s==='Feasible'?'ok':s==='Conditional'?'warn':'bad'}">${s}</span>`;
function supText(m){const ok=m.sup.filter(x=>x.ok).length,n=m.sup.length;return `${ok} of ${n} modelled site configurations reach ${fmt(m.area)} m²`}
/* ---------- A ---------- */
function reasons(m,z){
  const p=m.row,c=p.c,E=m.E,others=E.rows.filter(r=>r!==p&&r.elig),W=E.WT;
  const gain=k=>(p[k]-(others.length?others.reduce((a,r)=>a+r[k],0)/others.length:p[k]))*W[k];
  const T={
   fit:()=>`<b>Site fit:</b> physical capacity ${rng(p.kLo,p.kHi)} keys at ${c.gpk} m²/key; assumed viable scale ${c.kmin}–${c.kmax}. Planning case ${m.K} keys = ${fmt(m.area)} m² (${pct(m.area/m.theo)} of theoretical FAR area); ${supText(m)}.`,
   market:()=>`<b>Positioning evidence:</b> ${pct(p.tshare)} of ${z} hotels already position at this concept’s customers (competitor positioning, not demand); ${p.peers} priced ${esc(c.cls)} peers.`,
   comp:()=>`<b>Competition:</b> ${p.sameCon} same-concept and ${p.sameCls} same-class hotels in ${z}${p.pipeSame?`, ${p.pipeSame} more in the pipeline`:''}.${p.emptyNote?` <span class="hint">${p.emptyNote}.</span>`:''}`,
   comm:()=>`<b>Commercial:</b> projected ADR ${thbT(adrR(p.pr.base))} (${p.pr.nPrim} primary comparable${p.pr.nPrim===1?'':'s'}); base GOP ฿${fmt(p.gopTot/1e6,0)} m before fees.`};
  const order=['fit','market','comp','comm'].sort((a,b)=>gain(b)-gain(a));
  const keep=order.slice(0,3);if(!keep.includes('fit'))keep[2]='fit'; // physical feasibility is always stated
  return keep.map(k=>T[k]());
}
function compareLine(a,b){const ks=SCO.map(s=>[s,a[s[0]]-b[s[0]]]).sort((x,y)=>y[1]-x[1]),best=ks[0],worst=ks[ks.length-1];
  return `${a.c.name} ${a.total.toFixed(0)} vs ${b.c.name} ${b.total.toFixed(0)}: stronger on <b>${best[0][1].toLowerCase()}</b> (${best[1]>=0?'+':''}${best[1].toFixed(0)}), weaker on <b>${worst[0][1].toLowerCase()}</b> (${worst[1].toFixed(0)})`}
function evidence(m,z){
  const c=m.c,hz=exist(HS).filter(h=>h.zone===z),t=m.t,P=D.zoneProfile,sp=hz.filter(h=>h.am&&h.am.spa==='Y').length;
  const opp=String(P['Hotel opportunity'][z]||'').replace(/\s+/g,' ').trim();
  return `<div class="grid g3 evid"><div class="card"><div class="hint">Measured demand evidence</div><p>Market level only: Bangkok occupancy 73–76% (Knight Frank, Cushman &amp; Wakefield). Guest demand by zone or segment is not measured in the workbook.</p></div>
  <div class="card"><div class="hint">Existing hotel positioning</div><p>${t.all.slice(0,3).map(x=>`${esc(x.s)}: ${pct(x.share)} of ${z} hotels list it as primary or secondary target`).join('; ')}. This describes competitors’ marketing, not guest numbers.</p></div>
  <div class="card"><div class="hint">Potential customer opportunity</div><p>${short(opp,170)}${c.tg.Wellness?` <span class="hint">Spa at ${sp} of ${hz.length} ${z} hotels is an amenity, not proof of wellness demand; few wellness-led hotels is not proof of a gap.</span>`:''}</p></div></div>`;
}
function secA(m,z){
  const {E,row,c,t}=m,p=E.pref,ranked=E.ranked,W=E.WT;
  const base=m.ops.out.base.adr,zb=zoneBench(z);
  const bars=ranked.map(r=>`<div class="row" style="${r.elig?'':'opacity:.45'}" data-tip="<b>${esc(r.c.name)}</b> · ${r.status}<br>Total ${r.total.toFixed(0)} / 100<br>${SCO.map(s=>`${s[1]} ${r[s[0]].toFixed(0)}`).join(' · ')}<br>Physical ${rng(r.kLo,r.kHi)} keys · viable ${r.c.kmin}–${r.c.kmax}${r.note?'<br><i>'+esc(r.note)+'</i>':''}"><div class="lab" style="${r===row?'font-weight:700;color:#14213D':''}">${r===p?'★ ':r===E.alt&&r.elig?'◇ ':''}${r.elig?'':'✗ '}${esc(r.c.name)}</div><div class="stk" style="width:100%">${SCO.map(s=>`<span style="width:${r[s[0]]*W[s[0]]}%;background:${s[2]}"></span>`).join('')}</div><div class="val">${r.elig?r.total.toFixed(0):'excl.'}</div></div>`).join('');
  const banner=[];
  if(m.manual)banner.push(`<div class="note warn"><b>Manual scenario:</b> ${esc(c.name)} (rank #${row.rank}, score ${row.total.toFixed(0)}, ${row.status.toLowerCase()}). <b>System-preferred:</b> ${esc(p.c.name)} (score ${p.total.toFixed(0)}). Every section below follows the manual scenario. <a href="#" data-scn="rec">Return to the system-preferred concept</a></div>`);
  if(E.allInfeasible)banner.push(`<div class="note warn">No concept passes the physical feasibility check on this site (capacity ${rng(E.cs.min,E.cs.max)} m²). Scores are shown for reference only.</div>`);
  else if(E.tie&&!m.manual)banner.push(`<div class="note"><b>Comparable options:</b> ${esc(p.c.name)} and ${esc(E.alt.c.name)} score within 3 points, so the ranking does not separate them. ${compareLine(p,E.alt)}.</div>`);
  m.flags.forEach(f=>banner.push(`<div class="note ${f.l==='bad'?'warn':''}">${f.l==='bad'?'✗':'⚠'} ${f.t}</div>`));
  const wIn=SCO.map(s=>`<label class="f">${s[1]} %</label><input type="number" data-wt="${s[0]}" min="0" max="100" value="${Math.round(W[s[0]]*100)}">`).join('');
  const unc=E.uncertain(row),cls=x=>x==='High'||x==='Feasible'?'ok':x==='Medium'?'warn':x==='Low'||x==='Conditional'?'bad':'bad';
  const stCls=row.status==='Feasible'?'ok':row.status==='Conditional'?'warn':'bad',cfCls=row.adrConf==='High'?'ok':row.adrConf==='Medium'?'warn':'bad';
  const ind=`<div class="ind3"><div class="ind" data-tip="Weighted score of site fit, positioning evidence, competition and commercial return (weights editable below). Commercial is shrunk toward neutral when ADR confidence is low."><span>Concept score</span><b>${row.elig?row.total.toFixed(0):'—'}<small>/100</small></b></div>
  <div class="ind ${cfCls}" data-tip="From the number of primary comparable hotels: High ≥5, Medium 3–4, Low &lt;3. Low confidence cuts the weight of the ADR-based commercial score to about 40% (Medium 75%)."><span>ADR confidence</span><b>${row.adrConf}</b></div>
  <div class="ind ${stCls}" data-tip="Physical check: Feasible = every modelled site configuration reaches the concept’s minimum scale; Conditional = only some do; Not feasible = none."><span>Site feasibility</span><b>${row.status}</b></div></div>`;
  return `<h3 id="ra">A · Recommended hotel positioning</h3>${ind}${banner.join('')}
  <div class="kpis tight"><div class="kpi"><div class="n" style="font-size:21px">${esc(c.name)}</div><div class="l">${m.manual?'Manual scenario':unc?'Preferred Concept — Subject to Validation':'Preferred concept'}</div><div class="s">${esc(c.cls)} · ${esc(c.cl)}</div></div>
  <div class="kpi"><div class="n" style="font-size:21px">${esc(t.primary.s)}</div><div class="l">Primary target (hypothesis)</div><div class="s">secondary: ${esc(t.secondary?t.secondary.s:'—')}</div></div>
  <div class="kpi"><div class="n">${thbT(base)}</div><div class="l">Projected ADR (base)</div><div class="s">${zb.med?`${z} benchmark ${thbT(zb.med)} (n=${zb.n}) · `:''}${cfBadge(m.row.pr.conf)}</div></div>
  <div class="kpi"><div class="n">${m.K}</div><div class="l">Keys (planning case)</div><div class="s">physical ${rng(row.kLo,row.kHi)} · viable ${c.kmin}–${c.kmax}</div></div></div>
  <div class="grid g2"><div class="card"><b>Why ${esc(c.name)}${m.manual?' (manual scenario)':''}</b><ol class="rl why">${reasons(m,z).map(r=>`<li>${r}</li>`).join('')}</ol>
   <div class="altc">${m.manual?`<b>System-preferred:</b> ${esc(p.c.name)}. <span class="hint">${compareLine(p,row)}.</span>`:`<b>Alternative:</b> ${esc(E.alt.c.name)} ${stBadge(E.alt.status)} <span class="hint">${compareLine(E.alt,p)}.</span>`}</div></div>
  <div class="card"><b>Concept ranking for this site</b> <span class="hint">physical feasibility first, then score · ★ preferred · ◇ alternative · ✗ excluded</span><div class="bars" style="--lw:190px;margin-top:6px">${bars}</div>
   <div class="legend">${SCO.map(s=>`<span><i style="background:${s[2]}"></i>${s[1]} ${Math.round(W[s[0]]*100)}%</span>`).join('')}</div>
   <details><summary>Scoring weights — assumed, editable</summary><div class="grid g2" style="gap:4px 14px">${wIn}</div><div class="hint">Weights are judgement, not industry standards; they are normalised to 100%.</div><button class="btn" id="wtReset" type="button">Reset weights</button></details></div></div>
  ${evidence(m,z)}
  <div class="ctl"><span class="k">Test another scenario</span><button class="chip ${S.concept?'':'on'}" data-scn="rec">★ System-preferred</button>${ranked.map(r=>`<button class="chip ${S.concept===r.c.id?'on':''}" data-scn="${r.c.id}" title="${r.status} · score ${r.total.toFixed(0)}">${r.elig?'':'✗ '}${esc(r.c.name)}</button>`).join('')}</div>`;
}
/* ---------- B ---------- */
function facilitiesFor(m,z){
  const {c,K}=m,exAll=exist(HS),cx=exAll.filter(h=>h.mclass===c.cls),rest=exAll.filter(h=>h.mclass!==c.cls);
  const T=AML.map(([k,l])=>({k,l,...amTier(exAll,rest,k),c:amStats(cx,k)}));
  let core=T.filter(t=>t.tier==='Core standard'),spec=T.filter(t=>t.c.tot>=2&&t.c.y/t.c.tot>=.5&&t.tier!=='Core standard'&&(t.pr==null||t.c.y/t.c.tot-t.pr>=.2)),diff=T.filter(t=>t.tier==='Potential differentiator');
  const drop=k=>{core=core.filter(t=>t.k!==k);spec=spec.filter(t=>t.k!==k);diff=diff.filter(t=>t.k!==k)};
  const has=k=>core.concat(spec,diff).some(t=>t.k===k);
  if(K<60||c.alloc[5]<8)drop('meeting');
  if(c.alloc[3]>=14&&!has('spa'))spec.push(T.find(t=>t.k==='spa'));
  if(c.tg.Families&&!has('kids'))diff.push(T.find(t=>t.k==='kids'));
  return{core,spec,diff};
}
function secB(m,z){
  const {prog:P,K,c,row,mix,cs,theo,area,sup}=m,F=facilitiesFor(m,z),pc=a=>pct(a/P.total,1);
  const inR=area>=cs.min&&area<=cs.max;
  const kpi=`<div class="kpis tight"><div class="kpi"><div class="n">${fmt(theo)} m²</div><div class="l">Maximum theoretical FAR area</div><div class="s">${fmt(S.land)} m² × FAR ${S.far}</div></div>
   <div class="kpi"><div class="n">${rng(cs.min,cs.max)} m²</div><div class="l">Physically achievable area</div><div class="s">${pct(cs.min/theo)}–${pct(cs.max/theo)} of theoretical · ${m.E.cfgs.length} modelled configurations</div></div>
   <div class="kpi"><div class="n">${fmt(area)} m²</div><div class="l">Selected programme</div><div class="s">${K} keys × ${c.gpk} m² = ${pct(area/theo)} of theoretical · ${inR?'within':'<b>outside</b>'} achievable range</div></div>
   <div class="kpi"><div class="n">${K} keys</div><div class="l">Commercially appropriate scale</div><div class="s">physical ${rng(row.kLo,row.kHi)} · viable ${c.kmin}–${c.kmax}${row.eff[0]!==row.eff[1]?` · overlap ${rng(row.eff[0],row.eff[1])}`:''}</div></div></div>
   <div class="supp"><b>Which configurations support ${K} keys (${fmt(area)} m²)?</b> ${sup.map(x=>`<span class="sc ${x.ok?'y':'n'}" title="${fmt(x.a)} m² achievable">${x.ok?'✓':'✗'} ${esc(x.n)} · ${fmt(x.a)} m²</span>`).join('')}<div class="hint">${S.adv.frontage||S.adv.depth?'Site shape from your frontage / depth.':'Site dimensions unknown: three hypothetical shapes are tested. Enter frontage and depth on the brief to narrow the range.'} A scenario that only some configurations support is conditional, not a definitive capacity.</div></div>`;
  const colors=['#14213D','#8FA6C4','#C29A55','#2F6B4F','#6FA58A','#B03A2E','#8A8F9B','#D9D2C2'];
  const bar=`<div class="stk" style="height:24px;margin:8px 0">${P.parts.map((p,i)=>`<span style="width:${p.a/P.total*100}%;background:${colors[i]}" data-tip="<b>${esc(p.n)}</b><br>${fmt(p.a)} m² · ${pc(p.a)}"></span>`).join('')}</div>`;
  const rt=`<div class="tw free"><table><thead><tr><th>Room type</th><th class="num">Keys</th><th class="num">Share</th><th class="num">Size m²</th><th class="num">Net area m²</th></tr></thead><tbody>${P.rooms.map(r=>`<tr><td><i class="sw" style="background:${r.c}"></i>${r.n}</td><td class="num">${r.k}</td><td class="num">${pct(r.k/K,1)}</td><td class="num">${fmt(r.sz,0)}</td><td class="num">${fmt(r.k*r.sz)}</td></tr>`).join('')}<tr style="font-weight:600"><td>Total</td><td class="num">${P.rooms.reduce((s,r)=>s+r.k,0)}</td><td class="num">100.0%</td><td class="num">${fmt(P.net/K,0)} avg</td><td class="num">${fmt(P.net)}</td></tr></tbody></table></div>`;
  const pt=`<div class="tw free"><table><thead><tr><th>Area allocation</th><th class="num">m²</th><th class="num">% of GFA</th><th class="num">m² / key</th></tr></thead><tbody>${P.parts.map((p,i)=>`<tr><td><i class="sw" style="background:${colors[i]}"></i>${esc(p.n)}</td><td class="num">${fmt(p.a)}</td><td class="num">${pc(p.a)}</td><td class="num">${fmt(p.a/K,1)}</td></tr>`).join('')}<tr style="font-weight:600"><td>Total programme</td><td class="num">${fmt(P.sumA)}</td><td class="num">100.0%</td><td class="num">${fmt(P.sumA/K,1)}</td></tr></tbody></table></div>`;
  const nm=a=>a.map(t=>`<span class="fchip">${esc(t.l)}</span>`).join('')||'<span class="hint">none established</span>';
  return `<h3 id="rb">B · Development scale &amp; programme</h3>${kpi}
  <div class="grid g2"><div class="card"><b>Area allocation</b> <span class="hint">reconciles to ${fmt(P.total)} m² = ${K} × ${c.gpk}</span>${bar}${pt}
   <div class="hint">${P.ok?'✓ Rooms, areas and percentages add up to the programme total.':'✗ Programme does not reconcile.'}</div></div>
  <div class="card"><b>Room mix &amp; sizes</b> ${tg('A')}<span class="hint"> mix is an assumption; sizes are medians / P75 of ${esc(c.grade)} room types (n=${row.sz.nR})</span>${rt}
   <h4>Facilities</h4><div class="fl"><b>Core</b>${nm(F.core)}</div><div class="fl"><b>${esc(c.cls)} class</b>${nm(F.spec)}</div><div class="fl"><b>Test first</b>${nm(F.diff)}</div><div class="hint">Tiers come from confirmed amenities of existing hotels; spa, meeting and kids’ club choices follow the concept and key count.</div></div></div>`;
}
/* ---------- C ---------- */
const FEES='Fee terms are assumptions, not verified operator requirements: branded = base 3% + system / marketing 2% of revenue + incentive 8% of GOP; independent = third-party or owner management 2% of revenue + 6% of GOP. Editable in D.';
function secC(m,z){
  const {b,c,d,row,K}=m,R=d.R,fam=b.yes?b.cand:b.fits.filter(f=>f.soft||f.risk!=='High');
  let brands=[];fam.forEach(f=>f.ex.split(/,\s*/).forEach((n,i)=>brands.push({n,f,i})));brands=brands.sort((x,y)=>x.i-y.i).slice(0,3);
  const pipeN=h=>`${esc(h.name.split(',')[0])}${isEx(h)?'':' (pipeline)'}`;
  const rows=brands.map((x,i)=>{const f=x.f,hs=f.hs;const diff=f.risk==='High'?`Same-class overlap with ${hs.filter(h=>h.mclass===c.cls).map(pipeN).join(', ')}; differentiate on ${esc(R.concept.toLowerCase())} identity.`:f.risk==='Medium'?`Family present in ${z} at another class; moderate overlap.`:f.soft?'Keeps design identity; adds distribution only.':`No ${esc(f.n)} hotel in ${z} (not proof of demand).`;
    return `<tr><td><b>${esc(x.n)}</b>${i===0?' <span class="tag ok">first to approach</span>':''}<div class="hint">${esc(f.n)}</div></td><td>${hs.length?hs.map(pipeN).join(', '):'<span class="hint">none in '+z+'</span>'}</td><td><span class="tag ${f.risk==='High'?'bad':f.risk==='Medium'?'warn':'ok'}">${f.risk}</span><div class="hint">${diff}</div></td></tr>`}).join('');
  const sc=b.items.map(i=>`<div class="crit"><span class="${i.ok?'ok':'no'}">${i.ok?'✓':'✗'}</span>${i.t} ${tg(i.tag)}</div>`).join('');
  const pipe=b.pipe.length?b.pipe.map(h=>`${esc(h.name.split(',')[0])} (${esc(h.operator)}, ${esc(h.mclass)})`).join('; '):'none identified';
  const fb=b.fB,fi=b.fI;
  return `<h3 id="rc">C · Brand &amp; operator strategy</h3>
  <div class="grid" style="grid-template-columns:200px minmax(0,1fr)"><div class="card brandq" style="border-top:4px solid ${b.yes?'#2F6B4F':'#8C6A2F'}"><div class="hint">Indicative brand affiliation</div><div class="yn" style="color:${b.yes?'#2F6B4F':'#8C6A2F'}">${b.yes?'YES':'NO'}</div><div class="hint">${b.pts} of 5 tests met · YES needs ≥3 and fee drag within 5%</div></div>
  <div class="card"><b>Decision tests</b>${sc}<div class="hint">Scale (${K} keys) is not a gate: fixed fees weigh more on small hotels and distribution helps more where the hotel has no own demand source. No verified operator minimums are in the data; obtain them from operator proposals.</div></div></div>
  <div class="tw free"><table class="mini"><thead><tr><th>Base case, same OPEX and definitions</th><th class="num">Branded</th><th class="num">Independent</th></tr></thead><tbody><tr><td>ADR</td><td class="num">${thbT(fb.adr)}</td><td class="num">${thbT(fi.adr)}</td></tr><tr><td>GOP (before fees)</td><td class="num">${M$(fb.gop)}</td><td class="num">${M$(fi.gop)}</td></tr><tr><td>Management / brand fees</td><td class="num">−${M$(fb.fee)}</td><td class="num">−${M$(fi.fee)}</td></tr><tr style="font-weight:600"><td>GOP after fees</td><td class="num">${M$(fb.gopAfter)}</td><td class="num">${M$(fi.gopAfter)}</td></tr></tbody></table></div>
  ${b.yes?`<h4>Three brands to approach <span class="hint">examples from general knowledge — availability unverified</span></h4><div class="tw free"><table><thead><tr><th>Brand</th><th>Already in ${z} (existing &amp; pipeline)</th><th>Cannibalisation risk &amp; differentiation</th></tr></thead><tbody>${rows}</tbody></table></div><div class="hint">Pipeline in ${z}: ${pipe}. ${FEES}</div>`
  :`<div class="grid g2"><div class="card"><b>Independent positioning &amp; management</b><ul class="rl"><li><b>Positioning:</b> ${esc(c.name)} — ${esc(c.tag.toLowerCase())}, built on ${esc(D.zoneProfile['Unique identity'][z].toLowerCase())}.</li><li><b>Management:</b> owner-operated, or a specialist ${esc(R.concept.toLowerCase())} operator under a management contract.</li><li><b>Distribution:</b> optional soft-brand or collection (${esc((BFAM.find(f=>f.soft).ex[c.id])||'collections')}) for reservations and loyalty.</li></ul></div>
  <div class="card"><b>Why not a chain</b><ul class="rl">${b.items.filter(i=>!i.ok).slice(0,3).map(i=>`<li>${i.t}</li>`).join('')||'<li>Brand benefits do not clearly outweigh identity and fee costs.</li>'}</ul></div></div>
  <h4>Soft-brand / tier options <span class="hint">unverified examples</span></h4><div class="tw free"><table><thead><tr><th>Family</th><th>Examples</th><th>Already in ${z}</th><th>Overlap risk</th></tr></thead><tbody>${b.fits.filter(f=>f.soft||f.risk!=='High').slice(0,3).map(f=>`<tr><td>${esc(f.n)}</td><td>${esc(f.ex)}</td><td>${f.hs.length?f.hs.map(pipeN).join(', '):'<span class="hint">none</span>'}</td><td><span class="tag ${f.risk==='High'?'bad':f.risk==='Medium'?'warn':'ok'}">${f.risk}</span></td></tr>`).join('')}</tbody></table></div><div class="hint">${FEES}</div>`}`;
}
/* ---------- D ---------- */
function secD(m,z){
  const {ops,K,row,c,b,route,d}=m,O=ops.out,pr=ops.pr,zb=zoneBench(z);
  const kinds=a=>a.map(x=>adrKindOf(x.h)),nk=(ks,k)=>ks.filter(x=>x===k).length;
  const pk=kinds(pr.prim),pub=nn(pr.comps.map(x=>x.h.price));
  const th=l=>`<th class="num">${l}</th>`;
  const r=(l,f,b_)=>`<tr${b_?' style="font-weight:600"':''}><td>${l}</td>${['cons','base','opt'].map(k=>`<td class="num">${f(O[k])}</td>`).join('')}</tr>`;
  const other=route==='branded'?'independent':'branded',OB=m.sc[other].out.base,mine=O.base;
  const iv=(k,def)=>numv(k,def);
  const inp=(k,l,def,h)=>`<label class="f">${l}</label><input type="number" data-px="${k}" value="${iv(k,def)}" step="1">${h?`<div class="hint">${h}</div>`:''}`;
  const all4=ZONES.map(zz=>`${zz} ${thbT(zoneBench(zz).med)}`).join(' · ');
  const catR=pr.rates.map((v,i)=>({n:['Standard / deluxe','Premium / corner','Suites'][i],rate:v,mix:m.mix[i],occ:[PX.oStd,PX.oPrem,PX.oSuite][i],sh:pr.share[i]}));
  const strip=stripSVG(pr.comps.map(x=>({v:x.h.adr*x.adj,n:`${x.h.name} (${x.tier}, ${adrKindOf(x.h)}, similarity ${(x.s*100).toFixed(0)})`,c:x.tier==='Primary'?(AC[adrKindOf(x.h)]||'#8FA6C4'):'#C9C3B3'})),[O.cons.adr,O.opt.adr],zb.med,'Comparable ADRs ฿ · dark primary, grey secondary · band = projected range · red = zone benchmark',v=>'฿'+fmt(v));
  const F=ops.F;
  return `<h3 id="rd">D · Operating performance <span class="tag warn">editable assumptions — not a forecast</span></h3>
  <div class="kpis tight"><div class="kpi"><div class="n">${thbT(mine.adr)}</div><div class="l">Projected ADR · base</div><div class="s">${thbT(O.cons.adr)} – ${thbT(O.opt.adr)} range · ${cfBadge(pr.conf)}</div></div><div class="kpi"><div class="n">${mine.occ.toFixed(0)}%</div><div class="l">Occupancy · base</div><div class="s">assumption · Bangkok market 73–76%</div></div>
  <div class="kpi"><div class="n">${M$(mine.tot)}</div><div class="l">Total revenue · base</div><div class="s">rooms ${M$(mine.room)}</div></div><div class="kpi"><div class="n">${M$(mine.gop)}</div><div class="l">GOP before fees · base</div><div class="s">${(mine.m*100).toFixed(0)}% margin · after fees ${M$(mine.gopAfter)}</div></div></div>
  <div class="grid" style="grid-template-columns:minmax(0,1fr)"><div class="tw free"><table><thead><tr><th>${K} keys · ${route} route</th>${th('Conservative')}${th('Base')}${th('Optimistic')}</tr></thead><tbody>
  ${r('ADR',x=>thbT(x.adr))}${r('Occupancy',x=>x.occ.toFixed(0)+'%')}${r('RevPAR',x=>thbT(x.revpar))}${r('Room revenue',x=>M$(x.room))}${r('F&amp;B revenue',x=>M$(x.fbR)+`<div class="hint">${x.fb.toFixed(0)}% of rooms</div>`)}${r('Other revenue',x=>M$(x.othR)+`<div class="hint">${x.oth.toFixed(0)}% of rooms</div>`)}${r('Total revenue',x=>M$(x.tot),1)}${r('OPEX (excl. fees)',x=>M$(x.ox)+`<div class="hint">${x.opex.toFixed(0)}% of revenue</div>`)}${r('GOP before fees',x=>M$(x.gop),1)}${r('GOP margin',x=>(x.m*100).toFixed(0)+'%')}${r('Mgmt / brand fees',x=>'−'+M$(x.fee))}${r('GOP after fees',x=>M$(x.gopAfter),1)}</tbody></table>
  <div class="hint">Stabilised year, THB. GOP = revenue − OPEX; OPEX excludes management / brand fees and FF&amp;E reserve, so fees are deducted separately. GOP is not an investment return: land, construction, debt, tax and FF&amp;E reserve are excluded. Occupancy, F&amp;B / other ratios, OPEX and fees are ${tg('A')} placeholders.</div></div>
  <div class="card"><b>How the ADR is built</b> ${cfBadge(pr.conf)}<table class="mini" style="margin-top:6px"><tbody>
  <tr><td>1 · Zone benchmark</td><td><b>${thbT(zb.med)}</b> median adopted ADR, ${z} (n=${zb.n}; all classes — context, not a target)<div class="hint">${all4}</div></td></tr>
  <tr><td>2 · Primary comparables</td><td>${pr.nPrim?`<b>${thbT(pr.compMed)}</b> weighted median of ${pr.nPrim} primary${pr.n>pr.nPrim?` + ${pr.n-pr.nPrim} secondary at half weight`:''} <span class="hint">${nk(pk,'Reported')} reported · ${nk(pk,'Implied')} implied · ${nk(pk,'Estimated')} estimated${pub.length?` · published nightly rates (not ADR) median ${thbT(median(pub))}`:''}</span>`:`<b>${thbT(pr.compMed)}</b> from ${pr.n} secondary comparables only — no primary comparable exists <span class="hint">low confidence</span>`}</td></tr>
  <tr><td>3 · Standard-room rate</td><td><b>${thbT(pr.stdBase)}</b> = comparables ÷ ${pr.refRate.toFixed(2)} (their assumed 65/25/10 mix index) × size factor ${pr.sizeAdj.toFixed(2)} ${tg('A')}</td></tr>
  <tr><td>4 · Category pricing</td><td>${catR.map(x=>`${x.n} ${thbT(x.rate)} × ${pct(x.sh)}`).join('<br>')}<div class="hint">premium +${iv('upl',PX.upl)}%, suite +${iv('ups',PX.ups)}% over standard (assumptions; no room-type prices in the data); shares = mix × occupancy weights (+${PX.oStd} / ${PX.oPrem>=0?'+':''}${PX.oPrem} / ${PX.oSuite} pts)</div></td></tr>
  <tr><td>5 · Projected ADR</td><td><b>${thbT(O.base.adr)}</b> base (${thbT(O.cons.adr)}–${thbT(O.opt.adr)}), rounded <span class="hint">land area does not change it; a different product does</span></td></tr></tbody></table>${strip}</div></div>
  <div class="tw free"><table class="mini"><thead><tr><th>Branded vs independent · base case</th><th class="num">ADR</th><th class="num">Total revenue</th><th class="num">GOP before fees</th><th class="num">Fees</th><th class="num">GOP after fees</th></tr></thead><tbody>${['branded','independent'].map(k=>{const x=m.sc[k].out.base;return `<tr${k===route?' style="font-weight:600"':''}><td>${k==='branded'?'Branded':'Independent'}${k===route?' ◀':''}</td><td class="num">${thbT(x.adr)}</td><td class="num">${M$(x.tot)}</td><td class="num">${M$(x.gop)}</td><td class="num">−${M$(x.fee)}</td><td class="num">${M$(x.gopAfter)}</td></tr>`}).join('')}</tbody></table></div>
  <details ${S.openD?'open':''} ontoggle="S.openD=this.open"><summary>Edit assumptions</summary><div class="grid g2" style="gap:6px 18px">
  <div>${inp('keys','Keys (planning case '+m.Kdef+')',m.Kdef,'physical capacity '+rng(row.kLo,row.kHi)+' keys')}${inp('mixStd','Standard rooms %',m.mix[0],'premium and suite shares follow')}${inp('mixPrem','Premium rooms %',m.mix[1],'suites = remainder')}${inp('occ','Occupancy, base %',70,'placeholder; market 73–76%')}${inp('upl','Premium room uplift %',PX.upl,'assumption')}${inp('ups','Suite uplift %',PX.ups,'assumption')}</div>
  <div>${inp('fb','F&amp;B % of room revenue',c.fb,'assumption for this concept')}${inp('oth','Other revenue %',c.oth,'assumption')}${inp('opex','OPEX % of revenue (excl. fees)',70+c.opx,'assumption; US full-service GOP 25–35%')}${inp('bBase','Branded base fee % revenue',FEE0.bBase,'assumption')}${inp('bSys','Branded system / marketing % revenue',FEE0.bSys,'assumption')}${inp('bInc','Branded incentive fee % GOP',FEE0.bInc,'assumption')}${inp('iBase','Independent mgmt fee % revenue',FEE0.iBase,'assumption')}${inp('iInc','Independent incentive % GOP',FEE0.iInc,'assumption')}</div></div>
  <p><button class="btn" id="pxReset" type="button">Reset to recommended</button></p></details>`;
}
/* ---------- E ---------- */
function regBasis(z){
  const rg=D.regs||[],ver=rg.filter(r=>/^Confirmed/i.test(r[3]||'')&&!/UNKNOWN/i.test(r[3]||'')),part=rg.filter(r=>!/^Confirmed/i.test(r[3]||'')||/UNKNOWN/i.test(r[3]||''));
  const zc=D.zcmp.find(r=>/Statutory FAR/.test(r[0]));
  const li=a=>a.slice(0,3).map(r=>esc(String(r[0]).replace(/\s*[–-].*$/,'').replace(/\(B\.E\.[^)]*\)/,'').replace(/\s+,/g,',').trim())).join('; ');
  return `<div class="tw free"><table class="mini"><tbody>
  <tr><td><span class="tag ok">Verified statutory</span></td><td>${li(ver)||'none'} <span class="hint">text confirmed; whether each applies to the parcel is not</span></td></tr>
  <tr><td><span class="tag warn">Unconfirmed applicability</span></td><td>${li(part)||'none'}; riverbank height bands cover only some stretches. FAR seen at existing ${z} hotels (${zc?esc(String(zc[['Z1','Z2','Z3','Z4'].indexOf(z)+1])):'n/a'}) is context, not this parcel’s entitlement.</td></tr>
  <tr><td><span class="tag bad">Parcel-specific — unknown</span></td><td>Zoning colour, statutory FAR / OSR, road width, plot boundary, heritage and EIA scope for the proposed parcel</td></tr>
  <tr><td><span class="tag">Modelling assumptions</span></td><td>GFA per key, room mix, floor-to-floor, minimum tower plate, efficiency factor, three hypothetical site shapes, FAR ${S.far} as entered</td></tr></tbody></table></div>`;
}
function secE(m,z){
  const {E,row,c,K,prog,ops,b,d}=m,O=ops.out,sz=zs(z),zb=zoneBench(z);
  const risks=recoRisks(z,d,sz).filter(x=>!/^An EIA/.test(x));
  if(S.land*S.far>4000||K>=80)risks.push('An EIA is likely (≥80 rooms or ≥4,000 m² floor area); confirm scope.');
  if(row.status!=='Feasible'&&row.note)risks.unshift(`${esc(row.note)}.`);
  if(row.pr.conf!=='High')risks.push(`${row.pr.conf} comparable confidence: ${row.pr.nPrim} primary comparable${row.pr.nPrim===1?'':'s'}, so the ADR range is wide.`);
  if(E.tie&&!m.manual)risks.push(`Comparable options: ${esc(E.alt.c.name)} scores within 3 points — test both with an operator.`);
  const why=[
   `<b>Site:</b> ${K} keys = ${fmt(m.area)} m² (${pct(m.area/m.theo)} of theoretical FAR area); ${supText(m)}.`,
   `<b>Positioning:</b> ${esc(m.t.primary.s)} first${m.t.secondary?`, ${esc(m.t.secondary.s)} second`:''} (hypothesis); ${row.sameCon} same-concept hotels in ${z}${row.pipeSame?` and ${row.pipeSame} in the pipeline`:''}.`,
   `<b>Returns:</b> ADR ${thbT(O.base.adr)} vs ${z} benchmark ${thbT(zb.med)}; indicative base GOP ${M$(O.base.gop)} before fees (${(O.base.m*100).toFixed(0)}% margin, assumption-driven).`];
  return `<h3 id="re">E · Strategic rationale, key risks &amp; regulatory basis</h3>
  <div class="grid g2"><div class="card exc"><b>Why ${esc(c.name)}${m.manual?' (manual scenario)':''}</b><ul class="rl">${why.map(x=>`<li>${x}</li>`).join('')}</ul></div>
  <div class="card exc"><b>Key risks</b><ul class="rl">${risks.slice(0,6).map(x=>`<li>${x}</li>`).join('')}</ul></div></div>
  <h4>Regulatory basis</h4>${regBasis(z)}
  <details><summary>Verify before committing</summary><ul class="rl"><li>Parcel boundary, zoning colour, FAR / OSR and setbacks (land register, BMA map)</li><li>Riverbank ordinance coverage, heritage and EIA scope</li><li>Operator proposals: fees, brand standards, key count</li><li>Guest demand and willingness to pay (not measured in the data)</li></ul></details>
  <div class="hint">Indicative and subject to site-specific verification and operator input — not a feasibility study, valuation or planning approval.</div>`;
}
/* ---------- assemble ---------- */
const E_unc=m=>!m.manual&&m.E.uncertain(m.row);
function recoNew(z){
  const m=model(z),c=m.c,a=m.ops.out;
  return `<div class="rhead">${m.manual?'<span class="tag warn">Manual scenario</span> ':E_unc(m)?'<span class="tag warn">Preferred Concept — Subject to Validation</span> ':''}${m.row.status==='Not feasible'?'<span class="tag bad">Not feasible on this site</span> ':''}A <b>${esc(c.name.toLowerCase())}</b> of <b>${m.K} keys</b> (${esc(m.t.primary.s)}${m.t.secondary?' + '+esc(m.t.secondary.s):''}), projected ADR <b>${thbT(a.base.adr)}</b>, <b>${m.b.yes?'with':'without'}</b> an international brand — base GOP ${M$(a.base.gop)} before fees (not a return).</div>
  <div class="rnav">${[['ra','A Positioning'],['rb','B Scale &amp; programme'],['rc','C Brand'],['rd','D Performance'],['re','E Rationale &amp; risks']].map(x=>`<a href="#${x[0]}" onclick="document.getElementById('${x[0]}').scrollIntoView({behavior:'smooth'});return false">${x[1]}</a>`).join('')}</div>
  ${secA(m,z)}${secB(m,z)}${secC(m,z)}${secD(m,z)}${secE(m,z)}`;
}
function recoDeep(z){
  const m=model(z),E=m.E,row=m.row,pr=m.ops.pr;
  const tbl=`<div class="tw free"><table style="min-width:820px"><thead><tr><th>Concept</th><th>Feasibility</th><th class="num">Fit</th><th class="num">Positioning</th><th class="num">Competition</th><th class="num">Commercial (adj.)</th><th>ADR conf.</th><th class="num">Total</th><th class="num">Physical keys</th><th class="num">Planning keys</th><th class="num">ADR base</th></tr></thead><tbody>${E.ranked.map(r=>`<tr style="${r===row?'background:#F1ECE0':''}"><td>${r===E.pref?'★ ':r===E.alt&&r.elig?'◇ ':''}${esc(r.c.name)}<div class="hint">${esc(r.c.cls)} · ${r.c.gpk} m²/key · viable ${r.c.kmin}–${r.c.kmax} keys</div></td><td>${stBadge(r.status)}<div class="hint">${esc(r.note||r.emptyNote||'')}</div></td><td class="num">${r.fit.toFixed(0)}</td><td class="num">${r.market.toFixed(0)}</td><td class="num">${r.comp.toFixed(0)}</td><td class="num">${r.comm.toFixed(0)}<div class="hint">raw ${r.commRaw.toFixed(0)}</div></td><td><span class="cfb cf-${r.adrConf}">${r.adrConf}</span></td><td class="num"><b>${r.elig?r.total.toFixed(0):'excl.'}</b></td><td class="num">${rng(r.kLo,r.kHi)}</td><td class="num">${r.K}</td><td class="num">${thbT(adrR(r.pr.base))}</td></tr>`).join('')}</tbody></table></div>`;
  const crit=x=>['concept','cls','scale','room'].map(k=>x.crit[k]===null?'<span class="hint">n/a</span>':x.crit[k]?'✓':'✗').join(' ');
  const ctab=(a,t)=>a.length?`<div class="tw free"><table><thead><tr><th>${t}</th><th>Zone</th><th>Class · concept</th><th class="num">Keys</th><th class="num">Entry room m²</th><th class="num">ADR</th><th class="num">Zone-adj.</th><th>ADR type</th><th class="num">Published rate</th><th title="concept · class ±1 · scale ${PRIM.kLo}–${PRIM.kHi}× keys · room size ±40%">Criteria</th><th class="num">Similarity</th></tr></thead><tbody>${a.map(x=>`<tr ${hrow(x.h)}><td>${nm(x.h)}</td><td>${x.h.zone}</td><td>${esc(x.h.mclass)} · ${esc(x.h.concept)}</td><td class="num">${x.h.keys??'n/a'}</td><td class="num">${x.h.entry_room??'n/a'}</td><td class="num">${thb(x.h.adr)}</td><td class="num">${thb(x.h.adr*x.adj)}</td><td><span class="tag" style="background:${AC[adrKindOf(x.h)]}22">${adrKindOf(x.h)}</span></td><td class="num">${x.h.price!=null?thb(x.h.price):'n/a'}</td><td>${crit(x)}</td><td class="num">${(x.s*100).toFixed(0)}</td></tr>`).join('')}</tbody></table></div>`:`<div class="hint">None qualify.</div>`;
  const o=m.ops.out.base,chk=x=>Math.abs(x.room-m.K*365*x.occ/100*x.adr)<1&&Math.abs(x.revpar-x.adr*x.occ/100)<1e-6&&Math.abs(x.tot-(x.room+x.fbR+x.othR))<1&&Math.abs(x.gop-(x.tot-x.ox))<1&&Math.abs(x.m-x.gop/x.tot)<1e-9;
  const ok=['cons','base','opt'].every(k=>chk(m.ops.out[k]));
  return `<h4 style="margin-top:6px">How the concept is chosen</h4><ul class="rl"><li><b>Step 1 — physical feasibility.</b> Keys = achievable area ÷ GFA per key, kept as modelled. A concept whose physical maximum is below its assumed viable minimum is excluded; one that only some site configurations support is “conditional”. A viable scale never overrides physical capacity.</li><li><b>Step 2 — score (0–100)</b> on site fit, positioning evidence, competition and commercial return, using the editable weights in A (assumptions, not industry standards).</li><li><b>Positioning evidence</b> = share of zone hotels targeting the concept’s customers (competitor marketing, not demand), zone research and priced same-class peers. <b>Empty supply is neutral</b>, never a bonus.</li><li><b>ADR confidence</b> (primary comparables: High ≥5, Medium 3–4, Low &lt;3) sets how far the commercial score may move from neutral: weight 100% / 75% / 40%, reduced slightly when comparables sit in other zones (assumption). Research data is unchanged; only the ranking weight changes.</li><li>Scores within 3 points, or a Low ADR confidence or Conditional feasibility, mark the result “Subject to Validation”.</li></ul>${tbl}
  <h4>Comparable hotels</h4><ul class="rl"><li><b>Primary</b> = same concept, class within one step, 0.4–2.5× the proposed keys and similar entry-room size. <b>Secondary</b> = same zone or class but a different product or scale; used (half weight) only when fewer than 3 primary comparables exist. Sample: <b>${pr.nPrim} primary, ${pr.sec.length} secondary shown</b> · ${cfBadge(pr.conf)}.</li><li>Similarity = location 25%, class 30%, concept 15%, keys 10%, room size 10%, facilities 10%. Other-zone ADRs are scaled to this zone’s level (elasticity 0.5, assumption). ADR types: <b>Reported</b> (owner disclosure), <b>Implied</b>, <b>Estimated</b>; published nightly rates are shown separately and are not ADR; <b>Projected</b> is the model output.</li></ul>
  ${ctab(pr.prim,'Primary comparables')}${pr.sec.length?ctab(pr.sec,'Secondary market comparables'):''}
  <h4>Calculation formulas ${ok?'<span class="tag ok">✓ reconciled</span>':'<span class="tag bad">✗ check</span>'}</h4><ul class="rl"><li>Room revenue = keys × 365 × occupancy × ADR · RevPAR = ADR × occupancy · Total revenue = room + F&amp;B + other</li><li>GOP = total revenue − OPEX (excl. fees) · GOP margin = GOP ÷ total revenue · GOP after fees = GOP − management / brand fees</li><li>Programme area = keys × GFA per key; guestrooms + 7 non-room areas = programme area; FAR use = programme area ÷ (land × FAR)</li><li>ADR: comparable ADR ÷ comparables’ mix index → standard rate × size factor → category rates × occupancy-weighted mix; rounded to ฿100 (฿500 above ฿10,000)</li><li>Base case check: ${m.K} × 365 × ${o.occ.toFixed(1)}% × ${fmt(o.adr)} = ${fmt(o.room)} (room revenue)</li></ul>
  <details><summary>Benchmarks and references used for default assumptions</summary><ul class="rl"><li>Bangkok occupancy 75.7% in 2025 (<a href="https://content.knightfrank.com/research/2972/documents/en/bangkok-phuket-hotel-market-2h-2025-12677.pdf" target="_blank" rel="noopener">Knight Frank 2H 2025</a>); 76.2% in 1H 2026, ADR ฿4,013 (<a href="https://content.knightfrank.com/research/2972/documents/en/bangkok-phuket-hotel-market-h1-2026-12985.pdf" target="_blank" rel="noopener">Knight Frank 1H 2026</a>); 73% and ฿3,660 in Q2 2026 (Cushman &amp; Wakefield).</li><li>US GOP margin references: full-service 25–35%, convention 35–40% (CoStar / STR via <a href="https://www.hospitalitynet.org/news/4123501.html" target="_blank" rel="noopener">hospitalitynet.org</a>) — US data, not Thai.</li><li>No Bangkok departmental revenue split, OPEX ratio, brand-fee, operator key-count minimum or room-category price benchmark was found: those figures are labelled assumptions.</li></ul></details>`;
}
function bindReco2(){
  $$('[data-scn]').forEach(c=>c.onclick=ev=>{ev.preventDefault();S.concept=c.dataset.scn==='rec'?null:c.dataset.scn;S.opsEdit={};S.prog=null;renderDown()});
  $$('[data-px]').forEach(i=>i.onchange=()=>{S.opsEdit=S.opsEdit||{};S.opsEdit[i.dataset.px]=i.value;S.openD=1;renderDown()});
  $$('[data-wt]').forEach(i=>i.onchange=()=>{S.wts=Object.assign({},S.wts||{});S.wts[i.dataset.wt]=Math.max(0,+i.value||0);renderDown()});
  const r=$('#pxReset');if(r)r.onclick=()=>{S.opsEdit={};renderDown()};
  const w=$('#wtReset');if(w)w.onclick=()=>{S.wts=null;renderDown()};
}
