'use strict';
/* ===== Decision flow: five sequential decisions, each = question → KPIs + visual → ≤3 findings → conclusion → expandable research ===== */
S.open=S.open||{};S.generated=true;
const DEC={
 s02:{no:'1',t:'location',q:'Which riverside zone is the right place for a new hotel?',deep:'Zone profiles, land use, market overview and map-filtered statistics'},
 s02d:{no:'2',t:'demand',q:'Who will stay here, and what do they want?',deep:'Target-market tables for all four zones, wellness analysis and sources'},
 s03:{no:'3',t:'competition',q:'Who will we compete with — and where is the gap?',deep:'Supply & pipeline, pricing, positioning map, amenities, rooms, zone benchmark'},
 s04:{no:'4',t:'development potential',q:'How big and how tall can we build on this site?',deep:'Physical benchmarking, statutory rules, capacity calculator'},
 s05:{no:'5',t:'recommendation',q:'What exactly should we build?',deep:'Programme, brand analysis, operating calculator, risks and benchmarks'}};
let SUMC={};
const getSum=id=>SUMC[id]||(SUMC[id]=SUM[id]());
const TG={R:['Research','r','From the workbook or a cited source'],M:['Model','m','Calculated from your inputs and stated model rules'],A:['Assumption','a','Placeholder or judgement — validate before relying on it']};
const tg=k=>`<span class="tg ${TG[k][1]}" title="${TG[k][2]}">${TG[k][0]}</span>`;
const short=(s,n=150)=>{s=String(s==null?'':s).replace(/\s+/g,' ').trim();if(!s)return '<span class="hint">none identified in research</span>';if(s.length<=n)return esc(s);const c=s.slice(0,n),i=Math.max(c.lastIndexOf('. '),c.lastIndexOf('; '),c.lastIndexOf(', '));return esc((i>n*.5?c.slice(0,i):c.slice(0,c.lastIndexOf(' ')))+'…')};
const plain=h=>String(h).replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
function dsum(sm){
  return `<div class="dsum"><div class="kpis tight">${sm.kpis.map(k=>`<div class="kpi"><div class="n"${k[4]?` style="font-size:${k[4]}px"`:''}>${k[0]}</div><div class="l">${k[1]}</div><div class="s">${k[2]||''}</div></div>`).join('')}</div>
  <div class="dmain"><div class="dvis">${sm.vis||''}</div><div class="dfind"><h5>Key findings <span class="hint">${tg('R')} ${tg('M')} ${tg('A')}</span></h5><ol>${sm.finds.slice(0,3).map(f=>`<li>${f[0]}${f[2]?tg(f[2]):''}${f[1]?`<span class="imp">→ ${f[1]}</span>`:''}</li>`).join('')}</ol></div></div>
  <div class="dconc"><div><div class="ch">Conclusion</div>${sm.concl}</div><div class="nx"><div class="ch">Next question</div>${sm.next}</div></div></div>`;
}
function decSec(id,detail,o={}){
  const d=DEC[id];let sum='';
  if(!o.noSum)sum=o.html||dsum(getSum(id));
  const body=o.inline?`<div class="deepb">${detail}</div>`:`<details class="deep" ${S.open[id]?'open':''} ontoggle="S.open['${id}']=this.open"><summary><b>Detailed research, methodology &amp; sources</b><span class="hint"> — ${d.deep}</span></summary><div class="deepb">${detail}</div></details>`;
  return `<div class="sechead"><div class="no">/${d.no}</div><h2>${d.t}</h2><p class="q">${d.q}</p></div><div class="body">${ctxbar()}${sum}${body}</div>`;
}
const SUM={};
/* ---------- 1 · LOCATION ---------- */
SUM.s02=function(){
  const z=S.zone,P=D.zoneProfile,Z=ZONES.map(zs),totK=sum(Z.map(s=>s.keys));
  const cons=zn=>HS.filter(h=>h.zone===zn&&isEx(h)&&/Thai culture/i.test(h.zcolor_lu||'')).length;
  if(z!=='ALL'){
    const s=zs(z),n=s.ex.length,pz=k=>(P[k]||{})[z];
    return{line:`${z} · ${ZN[z]} — ${ZTAG[z]}`,
     kpis:[[n,'Existing hotels',`${s.knownN} with a confirmed key count`],[pct(s.direct/Math.max(1,n)),'Direct riverfront',`${s.direct} of ${n} hotels`],[pct(s.keys/Math.max(1,totK)),'Share of corridor keys',`${fmt(s.keys)} confirmed keys`],[`${cons(z)} of ${n}`,'On heritage-conservation land',cons(z)?'height controls apply':'none among sampled hotels']],
     vis:zoneBanner([z]),
     finds:[[`<b>Identity:</b> ${short(pz('Unique identity'),150)}`,null,'R'],[`<b>Strength:</b> ${short(pz('Strength'),150)}`,null,'R'],[`<b>Constraint:</b> ${short(pz('Weakness'),150)}`,null,'R']],
     concl:`<b>${z} · ${ZN[z]}</b> is a <b>${ZTAG[z]}</b> location (${ZT[z]}). ${short(pz('USP'),170)}`,
     next:'Is there enough demand here for the product?'};
  }
  return{line:'No zone chosen yet — pick one above',
   kpis:[[Z.reduce((a,s)=>a+s.ex.length,0),'Existing hotels','across four zones'],[fmt(totK),'Confirmed keys','in the corridor'],[pct(sum(Z.map(s=>s.direct))/Math.max(1,sum(Z.map(s=>s.ex.length)))),'Direct riverfront','of existing hotels'],[sum(ZONES.map(cons)),'On heritage-conservation land','sampled hotels']],
   vis:zoneBanner(ZONES),
   finds:[[`<b>Four distinct identities:</b> ${ZONES.map(k=>`${k} ${esc(ZTAG[k])}`).join(' · ')}.`,null,'R'],[`<b>Scale differs:</b> ${ZONES.map((k,i)=>`${k} ${pct(Z[i].keys/Math.max(1,totK))}`).join(' · ')} of confirmed keys.`,null,'R'],[`<b>Heritage constraint:</b> ${cons('Z2')} of ${Z[1].ex.length} Z2 hotels sit on conservation land; ${short((P.Weakness||{}).Z2,90)}`,null,'R']],
   concl:`No zone is ranked: each suits a different product. <b>Choose a zone above</b> — every section then updates for it.`,
   next:'Which zone fits your goals?'};
};
/* ---------- 2 · DEMAND ---------- */
function demBars(hs,title){const n=Math.max(1,hs.length),st=segStats(hs);
  return `<div class="card" style="margin:0"><h4 style="margin-top:0">${title} <span class="hint">n=${hs.length} existing hotels</span></h4><div class="legend"><span><i style="background:${SEGC.primary}"></i>Primary target</span><span><i style="background:${SEGC.secondary}"></i>Secondary</span></div><div class="bars" style="--lw:104px">${st.map(r=>`<div class="row" title="${r.s}: ${r.p} primary + ${r.so} secondary-only of ${hs.length} hotels"><div class="lab">${r.s}</div><div class="trk" style="overflow:hidden"><div style="display:flex;height:100%"><span style="width:${r.p/n*100}%;background:${SEGC.primary}"></span><span style="width:${r.so/n*100}%;background:${SEGC.secondary}"></span></div></div><div class="val">${r.p}+${r.so}${r.u?` · ${Math.round(r.u/n*100)}%`:''}</div></div>`).join('')}</div><div class="hint">Positioning of existing hotels — not measured guest demand.</div></div>`}
SUM.s02d=function(){
  const z=S.zone,P=D.zoneProfile,all=exist(HS),hs=z==='ALL'?all:exist(HS.filter(h=>h.zone===z)),n=hs.length;
  const st=segStats(hs),tp=st.slice().sort((a,b)=>b.p-a.p)[0],ts=st.slice().sort((a,b)=>b.so-a.so)[0],sp=spaStats(hs),w=st.find(x=>x.s==='Wellness');
  const kp=[[tp.s,'Most common primary target',`${tp.p} of ${n} hotels (${pct(tp.p/Math.max(1,n))})`,'R',22],[ts.s,'Most common secondary target',`${ts.so} of ${n} hotels`,'R',22],[pct(sp.y/Math.max(1,n)),'Confirmed spa',`${sp.y} of ${n}; ${sp.u} not confirmed`],[`${w.u} of ${n}`,'Positioned to wellness',`primary ${w.p} · secondary ${w.so}`]];
  if(z!=='ALL'){const R=recoData(z).R;
    return{line:`Target ${R.primary}, then ${R.secondary}`,kpis:kp.map(k=>k.slice(0,3).concat([null,k[4]])),
     vis:demBars(hs,`Target markets in ${z}`),
     finds:[[`<b>${esc(tp.s)}</b> is the first-choice target of ${tp.p} of ${n} existing ${z} hotels; ${esc(ts.s)} is the most common secondary.`,null,'R'],[`<b>Zone research:</b> ${short((P['Main demand']||{})[z],160)}`,null,'R'],[`<b>Wellness:</b> ${w.u} hotel(s) position to it and ${sp.y} of ${n} have a confirmed spa — facilities and positioning are not demand.`,'Guest demand and willingness to pay are not measured in the data.','R']],
     concl:`Target <b>${esc(R.primary)}</b> first and <b>${esc(R.secondary)}</b> second. This follows how comparable hotels position themselves and the zone research ${tg('A')} — validate with guest evidence.`,
     next:'Who are we up against for these guests?'};}
  const tops=ZONES.map(k=>{const s=segStats(exist(HS.filter(h=>h.zone===k))).sort((a,b)=>b.p-a.p)[0];return `${k} ${esc(s.s)}`});
  return{line:'Pick a zone to set the target customers',kpis:kp.map(k=>k.slice(0,3).concat([null,k[4]])),vis:demBars(hs,'Target markets, all zones'),
   finds:[[`<b>Most common primary target by zone:</b> ${tops.join(' · ')}.`,null,'R'],[`<b>Market-wide:</b> ${esc(tp.s)} leads (${tp.p} of ${n} hotels); wellness is primary for ${w.p}, secondary for ${w.so}.`,null,'R'],[`<b>Positioning ≠ demand:</b> ${sp.y} of ${n} hotels have a confirmed spa, but guest demand is not measured here.`,null,'R']],
   concl:`Demand differs by zone. <b>Choose a zone</b> to get a primary and secondary target customer.`,next:'Who are we up against for these guests?'};
};
/* ---------- 3 · COMPETITION ---------- */
SUM.s03=function(){
  const z=S.zone,F=s03FindingsData(),hs=inScope(),ex=exist(hs);
  const keys=sum(nn(ex.map(h=>h.keys))),upV=hs.filter(h=>!isEx(h)&&pipeOK(h)),upU=hs.filter(h=>!isEx(h)&&!pipeOK(h)),pv=sum(nn(upV.map(h=>h.keys))),pu=sum(nn(upU.map(h=>h.keys)));
  const intl=ex.filter(h=>h.brand_aff==='International Chain').length;
  const cnt_=cnt(ex,h=>h.mclass);
  if(z!=='ALL'){const d=recoData(z),cn=d.cn,R=d.R,same=ex.filter(h=>h.mclass===cn.cls),adr=nn(same.map(h=>h.adr)),pipeC=upV.filter(h=>h.mclass===cn.cls);
    return{line:`Enter as ${cn.cls}: ${same.length} same-class hotels, ${pipeC.length} more coming`,
     kpis:[[ex.length,'Existing hotels',`${fmt(keys)} confirmed keys`],[same.length,`${esc(cn.cls)} hotels`,adr.length>=3?`median ADR ${thbT(median(adr))} (est.)`:`ADR comparison needs ≥3 (n=${adr.length})`],[fmt(pv),'Pipeline keys (identified)',`${keys?pct(pv/keys):'—'} of existing${pu?` · +${fmt(pu)} unverified, not counted`:''}`],[pct(intl/Math.max(1,ex.length)),'International chains',`${intl} of ${ex.length} hotels`]],
     vis:`<div class="card" style="margin:0"><h4 style="margin-top:0">Existing hotels by class in ${z}</h4>${hbars(CLASSES.map(c=>({label:c,v:cnt_[c]||0,color:c===cn.cls?'#C0392B':(CLC[c]==='#DDD6C8'?'#B8AE96':CLC[c])})),{lw:110})}<div class="hint"><span style="color:#C0392B">■</span> your recommended class · pipeline: ${upV.length} identified${upU.length?`, ${upU.length} unverified (separate)`:''}</div></div>`,
     finds:[[F[0][0],F[0][1],'R'],[F[2][0],F[2][1],'R'],[F[3][0],F[3][1],'R']],
     concl:`Enter as <b>${esc(cn.cls)}</b> — ${esc(R.label)}. ${same.length?`${same.length} same-class hotel(s) exist${pipeC.length?` and ${pipeC.length} more are identified`:''}, so differentiate on <b>${short(R.usp,90)}</b>`:`No same-class hotel exists in ${z}; demand for this tier must be proven.`}`,
     next:'How big and how tall can we build?'};}
  return{line:'Pick a zone to see the competing set',
   kpis:[[ex.length,'Existing hotels',`${fmt(keys)} confirmed keys`],[fmt(pv),'Pipeline keys (identified)',`${keys?pct(pv/keys):'—'} of existing${pu?` · +${fmt(pu)} unverified, not counted`:''}`],[cnt_.Luxury||0,'Luxury hotels',`${cnt_['Upper Upscale']||0} Upper Upscale`],[pct(intl/Math.max(1,ex.length)),'International chains',`${intl} of ${ex.length}`]],
   vis:`<div class="card" style="margin:0"><h4 style="margin-top:0">Existing hotels by class, all zones</h4>${hbars(CLASSES.map(c=>({label:c,v:cnt_[c]||0,color:CLC[c]==='#DDD6C8'?'#B8AE96':CLC[c]})),{lw:110})}</div>`,
   finds:F.slice(0,3).map(f=>[f[0],f[1],'R']),
   concl:`Supply depth differs by zone and class. <b>Choose a zone</b> to see who the direct competitors are.`,next:'How big and how tall can we build?'};
};
/* ---------- 4 · DEVELOPMENT POTENTIAL ---------- */
SUM.s04=function(){
  const c=physCtx(),{env,C,kr,clean,near,rp,gf,fars}=c,cs=env.cs,P=env.P;
  const mm=(a,b,f=0)=>a==null?'n/a':(a===b?fmt(a,f):fmt(a,f)+'–'+fmt(b,f));
  const nm=near.map(h=>`${esc(h.name.split(',')[0])} (${fmt(h.dev.land)} m²)`).join(', ')||'n/a';
  const hi=env.hHi!=null&&env.hHi>23;
  return{line:`About ${kr[0]}–${kr[1]} keys in a building up to ~${env.hHi!=null?fmt(env.hHi,0):'n/a'} m`,
   kpis:[[`${fmt(S.land)} m²`,'Land × FAR',`${S.far} → ${fmt(cs.theo)} m² theoretical`],[mm(env.aLo,env.aHi)+' m²','Modelled buildable area',`${pct(env.aLo/cs.theo)}–${pct(env.aHi/cs.theo)} of theoretical`,null,24],[env.hLo!=null?mm(env.hLo,env.hHi)+' m':'n/a','Envelope height',`${env.sLo!=null?mm(env.sLo,env.sHi)+' storeys':''}${hi?' · above 23 m high-rise line':''}`,null,24],[`${kr[0]}–${kr[1]}`,'Indicative keys',`${esc(C.name)} · ${C.gpk} m²/key`]],
   vis:`<div class="card" style="margin:0"><h4 style="margin-top:0">Your envelope vs existing building heights</h4>${skyline(c.hs,env.hHi!=null?[{h:env.hHi,l:'You',t:`Modelled envelope up to ${fmt(env.hHi,1)} m`}]:[])}</div>`,
   finds:[[`<b>Scale:</b> your site is ${rp>=.5?'larger':'smaller'} than ${pct(rp>=.5?rp:1-rp)} of ${clean.length} single-hotel parcels; closest in size: ${nm}.`,null,'R'],[`<b>Envelope:</b> setbacks and height bands leave ${fmt(env.aLo)}–${fmt(env.aHi)} m² buildable (${pct(env.aLo/cs.theo)}–${pct(env.aHi/cs.theo)} of ${fmt(cs.theo)} m²)${hi?`, up to ~${fmt(env.hHi,0)} m — high-rise rules and an EIA are likely`:''}.`,fars.length?`Statutory FAR at sampled plots: ${Math.min(...fars)}–${Math.max(...fars)}; yours is an input, not an entitlement.`:null,'M'],[`<b>Evidence limit:</b> published GFA exists for only ${gf.length} hotel(s), so there is no reliable GFA-per-key benchmark.`,`Key count rests on ${C.gpk} m²/key (${esc(C.name)}) — an assumption.`,'A']],
   concl:`Plan for about <b>${kr[0]}–${kr[1]} keys</b> (${esc(C.name)}) in a building up to ~<b>${env.hHi!=null?fmt(env.hHi,0):'n/a'} m</b>. This is a massing test, not a design: confirm the parcel’s FAR, OSR and setbacks first.`,
   next:'So what exactly should we build?'};
};
/* ---------- 5 · RECOMMENDATION ---------- */
function recoRisks(z,d,sz){
  const r=[];
  if(z==='Z2')r.push('Heritage controls (16 m in Inner Rattanakosin) can cap capacity far below theoretical.');
  if(z==='Z3')r.push(`High competitive intensity: ${pct(sz.keys/sum(ZONES.map(k=>zs(k).keys)))} of confirmed corridor keys and ${sz.upV.length} identified pipeline hotels (${fmt(sz.pipeKeys)} keys).`);
  if(z==='Z2'&&sz.upV.length)r.push(`Pipeline: ${sz.upV.map(h=>h.name.split(',')[0]+' ('+h.keys+' keys)').join(', ')}.`);
  if(z==='Z1')r.push('Thin ADR evidence — only The Siam is in the luxury band; luxury positioning is a hypothesis.');
  if(z==='Z4')r.push('Weaker rail access in parts of the zone; relies on shuttle boats, roads and Asiatique.');
  r.push('Riverbank height bands are partly verified, so buildable area may fall well below the theoretical figure.');
  if(S.land*S.far>4000||d.keysHi>=80)r.push('An EIA is triggered (≥80 rooms or ≥4,000 m²), adding time and cost.');
  r.push('ADR, occupancy and OPEX are estimates or placeholders; guest demand is not measured.');
  return r;
}
function recoPack(z){
  const d=recoData(z),{R,cn}=d,sz=zs(z),b=brandCtx(z,d),def=opsDefaults(z,d,b),o=opsCalc(def);
  const mix=S.mix||{std:cn.gpk>=140?55:65,sup:25,suite:cn.gpk>=140?20:10};
  const rm=D.rooms.filter(r=>typeof r['Size (m²)']==='number'&&d.cm.c.some(h=>h.id===r['Hotel No.']));
  const allR=D.rooms.filter(r=>typeof r['Size (m²)']==='number');
  const sizes=cat=>{let v=rm.filter(r=>r.Category===cat).map(r=>r['Size (m²)']);if(v.length<3)v=allR.filter(r=>r.Category===cat&&HS.some(h=>h.id===r['Hotel No.']&&h.grade===cn.grade)).map(r=>r['Size (m²)']);if(!v.length)v=allR.filter(r=>r.Category===cat).map(r=>r['Size (m²)']);return v};
  const sS=sizes('Room'),sU=sizes('Suite');
  const exAll=exist(HS),cx=exAll.filter(h=>h.mclass===cn.cls),rest=exAll.filter(h=>h.mclass!==cn.cls);
  const T=AML.map(([k,l])=>({k,l,...amTier(exAll,rest,k),c:amStats(cx,k)}));
  const core=T.filter(t=>t.tier==='Core standard'),spec=T.filter(t=>t.c.tot>=2&&t.c.y/t.c.tot>=.5&&t.tier!=='Core standard'&&(t.pr==null||t.c.y/t.c.tot-t.pr>=.2)),diff=T.filter(t=>t.tier==='Potential differentiator');
  const wellness=z==='Z1'||/wellness/i.test(D.zoneProfile['Hotel opportunity'][z]);
  if(wellness&&!diff.some(t=>t.k==='spa')){const sp=T.find(t=>t.k==='spa');if(sp)diff.push(sp)}
  return{d,R,cn,sz,b,def,o,mix,stdM:median(sS),suM:median(sU),prem:quant(sS,.75),core,spec,diff,risks:recoRisks(z,d,sz)};
}
SUM.s05=function(){return{}};
function recoGlance(z){
  const p=recoPack(z),{d,R,cn,sz,b,def,o,mix,stdM,suM,core,spec,diff,risks}=p,a=d.adrs,q1=quant(a,.25),q3=quant(a,.75),med=median(a);
  const segs=(R.primary+' / '+R.secondary).split(/\s*\/\s*/),nEx=sz.ex.length;
  const segN=s=>sz.ex.filter(h=>h.primary===s||h.secondary===s).length;
  const nm=a=>a.map(t=>esc(t.l)).join(', ')||'<span class="hint">none established</span>';
  const kk=k=>Math.round(d.keysLo*mix[k]/100);
  const brands=b.yes?b.cand.slice(0,3).map(f=>`<b>${esc(f.n)}</b>: ${esc(f.ex)}`).join('<br>'):`Soft-brand / collection options: ${esc((BFAM.find(f=>f.soft).ex[cn.id])||'collections')}`;
  const why=b.yes?`Chains are ${pct(b.intlShare)} of nearby-class hotels and the scheme reaches ${fmt(d.keysHi)} keys${b.prem!=null&&b.prem>.05?`; chain ADR is ${pct(b.prem)} above non-chain (est.)`:''}.`:`Identity-led ${esc(R.concept)} concept${b.prem!=null&&b.prem<=.05?'; no brand ADR premium found in comparables':''}; a soft brand can add distribution.`;
  const row=(l,v,t)=>`<tr><td>${l}</td><td>${v}</td><td class="tcol">${t}</td></tr>`;
  const chips=[['spec',...spec],['diff',...diff]];
  return `<div class="rhead">Build a <b>${esc(R.label)}</b>: ${esc(cn.cls)}, <b>${fmt(d.keysLo)}–${fmt(d.keysHi)} keys</b>, ADR <b>${a.length?thbT(q1)+'–'+thbT(q3):'n/a'}</b>, <b>${b.yes?'with an international brand':'independent (soft brand optional)'}</b>.</div>
  <div class="ctl"><span class="k">Development scenario</span>${CONCEPTS.map(c=>`<button class="chip ${(S.concept||ZREC[z].main)===c.id?'on':''}" data-scn="${c.id}">${c.name} · ${c.gpk} m²/key</button>`).join('')}${S.concept&&S.concept!==ZREC[z].main?`<button class="chip" data-scn="rec">↺ recommended</button>`:''}</div>
  <div class="tw free"><table class="rg"><thead><tr><th>Decision</th><th>Recommendation</th><th>Basis</th></tr></thead><tbody>
  ${row('Classification',`<b>${esc(cn.cls)}</b> (${esc(cn.grade)}) — ${esc(cn.name)}`,tg('R'))}
  ${row('Concept',`<b>${esc(R.label)}</b><div class="hint">${esc(R.concept)} · ${short(R.usp,130)}</div>`,tg('R'))}
  ${row('Target customers',`Primary <b>${esc(segs[0])}</b> · secondary <b>${esc(segs.slice(1).join(' / ')||'—')}</b><div class="hint">${segN(segs[0])} of ${nEx} existing ${z} hotels already target ${esc(segs[0])}; guest mix is not measured</div>`,tg('A'))}
  ${row('Branding',`<span class="yn2 ${b.yes?'y':'n'}">${b.yes?'YES':'NO'}</span> international brand affiliation<div class="hint">${why}</div>`,tg('M'))}
  ${row(b.yes?'Potential brands':'Brand options',`${brands}<div class="hint">examples to explore; availability unverified</div>`,tg('A'))}
  ${row('Room count',`<b>${fmt(d.keysLo)}–${fmt(d.keysHi)} keys</b><div class="hint">${fmt(d.cs.min)}–${fmt(d.cs.max)} m² buildable ÷ ${cn.gpk} m² per key</div>`,tg('M'))}
  ${row('Room mix',`Standard <b>${mix.std}%</b> (${kk('std')}) · Premium <b>${mix.sup}%</b> (${kk('sup')}) · Suites <b>${mix.suite}%</b> (${kk('suite')})<div class="hint">at ${fmt(d.keysLo)} keys · standard ≈ ${stdM?fmt(stdM,0):'n/a'} m² · suites ≈ ${suM?fmt(suM,0):'n/a'} m² (comparable medians)</div>`,tg('A')+tg('R'))}
  ${row('Priority facilities',`<b>Core:</b> ${nm(core)}<br><b>${esc(cn.cls)} class:</b> ${nm(spec)}<br><b>Test first:</b> ${nm(diff)}`,tg('R'))}
  ${row('ADR',`<b>${a.length?thbT(q1)+'–'+thbT(q3):'n/a'}</b> (median ${thbT(med)})<div class="hint">estimated from ${a.length} comparables (${d.cm.scope}); not a forecast</div>`,tg('R'))}
  ${row('Indicative OPEX',`Branded <b>${M$(o.B.ox)}</b>/yr (${def.opexB}% of ${M$(o.B.tot)} revenue) → GOP ${M$(o.B.gop)} · ${(o.B.m*100).toFixed(0)}%<br>Independent <b>${M$(o.I.ox)}</b>/yr (${def.opexI}%) → GOP ${M$(o.I.gop)} · ${(o.I.m*100).toFixed(0)}%<div class="hint">${fmt(o.keys)} keys, ${def.occB}% occupancy, F&amp;B ${def.fb}% and other ${def.oth}% of room revenue — placeholders, editable below</div>`,tg('A'))}
  ${row('Key risks',`<ul class="rl">${risks.slice(0,4).map(r=>`<li>${r}</li>`).join('')}</ul>`,tg('R')+tg('A'))}
  </tbody></table></div>
  <div class="hint" style="margin-top:6px">Indicative and subject to site-specific verification and operator input — not a feasibility study, valuation or planning approval. Open the detailed panel below for the editable operating model, brand analysis and benchmarks.</div>`;
}
/* ---------- decision path (summary on the brief page) ---------- */
function renderPath(){
  const el=$('#path');if(!el)return;
  el.innerHTML=`<h3 style="margin-top:34px">Your decision path <span class="hint">updates with zone, land area, FAR and scenario</span></h3><ol class="pathl">${['s02','s02d','s03','s04','s05'].map(id=>{const d=DEC[id];let l='';try{l=id==='s05'?pathReco():getSum(id).line}catch(e){l=''}
   return `<li><a href="#${id}"><b>${d.no}</b><span class="pq">${d.t}<small>${d.q}</small></span><span class="pc">${l}</span></a></li>`}).join('')}</ol>`;
}
function pathReco(){const z=S.zone;if(z==='ALL')return 'Choose a zone to get a recommendation';const m=model(z);return `${esc(m.c.name)}${m.manual?' (manual scenario)':''} · ${esc(m.c.cls)} · ${m.K} keys · ${m.row.status.toLowerCase()} · ${m.b.yes?'branded':'independent'} · ADR ${thbT(m.ops.out.base.adr)}`}
