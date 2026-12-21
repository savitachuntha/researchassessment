'use strict';
/* ===== 14 · two-column dashboard =====
   banner "Final investment recommendation" → classification & budget feasibility (regulatory · budget · market) →
   site, regulation & FAR → competitors & market → programme & finance. A mandatory failure stops the affected assessment. */
/* ---------- a failed selected class stops its own assessment ---------- */
const nfail=t=>t.dim?Object.values(t.dim).filter(v=>v==='FAIL').length:0;
function evalClass(L){if(L.T)return L.T;const s=(L.selT&&L.selT.length?L.selT:L.tests).slice();return s.sort((a,b)=>nfail(a)-nfail(b)||riskScore(b)-riskScore(a))[0]}
const _runAdv14=runAdvisor;
runAdvisor=function(){const L=_runAdv14();
  if(L.gate&&L.gate.st==='FAIL')return L;
  if(!L.T||(L.alt&&!L.best)){L.altT=null;L.T=null;const t=evalClass(L);L.stopT=t;L.stopSel=true;L.verdict='FAIL';L.fp=null;L.park=null;
    const fx=t?fixesFor(L,t).filter(f=>f.st==='FAIL'):[],f0=fx[0]||(t?fixesFor(L,t)[0]:null);
    L.limit=t?`${t.cl.n} fails ${[...new Set(fx.map(f=>f.dim.toLowerCase()))].join(' and ')||'a mandatory check'}${f0?`: ${f0.sug}`:''}.`:'No class passes on these inputs.'}
  LAST=L;return L};
/* unverified site regulations and EIA — flagged, never assumed */
function unverBlock(t,P){const K=t&&t.K||0,g=t&&t.inv?t.inv[1]&&t.iv?t.iv[1].gfa:0:0,eia=K>=80||g>=4000,
  it=[['Parcel land-use zoning, statutory FAR / OSR',`FAR ${fmt(AV.farIn??AS.far,2)} is a user input${AV.bonus?'; the +20% bonus is applied as a conditional scenario':''} — not verified against the BMA Comprehensive Plan`],['Road width, access and plot boundary','Entered by the user — confirm with a survey and BMA road status'],['Riverbank setbacks and height bands','Partly verified, vary by river stretch — confirm per parcel'],['Heritage / view-corridor limits and flood levels','Not assessed from the data'],
  ['Environmental Impact Assessment (EIA)',eia?`Likely required${K>=80?` (${K} keys ≥ 80)`:''}${g>=4000?` (building area ${fmt(Math.round(g))} m² ≥ 4,000 m²)`:''} — adds time and cost; confirm the current thresholds with ONEP / BMA`:'Not indicated at this size — confirm the current thresholds with ONEP / BMA']];
  return `<div class="unv"><h6>Unverified — confirm before commitment</h6><ul>${it.map(x=>`<li><b>${x[0]}:</b> ${x[1]}</li>`).join('')}</ul></div>`}
/* ---------- FAR: theoretical · achievable · optional bonus ---------- */
function far3(L){const f=farCalc(L),P=L.P,g=gfa3(L);
  return `<div class="far3"><div class="fb b big"><small>Maximum FAR-permitted GFA</small><b>${fmt(Math.round(g.far))} m²</b><i>${fmt(AV.land)} m² × FAR ${fmt(f.base,2)}${AV.bonus?' × 1.20':''} = ${fmt(Math.round(g.far))} m²</i><i class="fbc">${AV.bonus?'+20% FAR bonus applied — conditional on BMA confirmation':'+20% FAR bonus not applied — conditional on public-benefit measures'}</i></div>
  <div class="fb"><small>Building envelope capacity</small><b>${fmt(g.env)} m²</b><i>${pct(g.env/g.far)} of FAR GFA · setbacks, height bands, road plane and floorplates</i></div>
  <div class="fb"><small>Proposed programme GFA</small><b>${g.prog!=null?fmt(g.prog)+' m²':'not generated'}</b><i>${g.prog!=null?pct(g.prog/g.far)+' of FAR GFA · '+pct(g.prog/Math.max(1,g.env))+' of envelope capacity':'no viable programme for these inputs'}</i></div></div>`}
function siteTile(L){const P=L.P,E=P.hi,R=P.R,rmx=regMaxOf(P),pk=L.park;
  return `<div class="stk2"><div><div class="stt">Plan — to scale</div><div class="svgf">${planMini(P)}</div></div><div><div class="stt">Section — to scale</div><div class="svgf">${sectionMini(P)}</div></div></div>
  <div class="chips"><span>Plot <b>${fmt(AV.front,AV.front%1?1:0)} × ${fmt(P.Dp,1)} m</b></span><span>River setback <b>6 m</b></span><span>Road setback <b>${E.rear} m</b></span><span>Side setbacks <b>${[...new Set(E.blk.map(b=>b.side))].join(' / ')} m</b></span>${E.tower?'<span>Fire lane <b>6 m</b></span>':''}<span>Height <b>${fmt(P.hHi,0)} m</b> of max <b>${rmx===Infinity?'n/a':fmt(rmx,0)+' m'}</b></span></div>
  ${far3(L)}`}
/* ---------- three-section feasibility card ---------- */
const F3L={reg:{PASS:'Preliminarily feasible',CONDITIONAL:'Conditional',FAIL:'Fail'},bud:{PASS:'Affordable',CONDITIONAL:'Low case only',FAIL:'Unaffordable'},mkt:{PASS:'Supported',CONDITIONAL:'Conditional',FAIL:'Not supported'},fin:{PASS:'Within benchmarks',CONDITIONAL:'Conditional',FAIL:'Not viable'}};
function f3sec(n,title,k,st,body,fx,extra=''){const c=STW[st]?STW[st][0]:'na';
  const adj=fx.length?`<div class="f3a"><small>Required adjustment</small>${fx.map(f=>`<div class="f3f"><span>${esc(f.cur)} <em>→ needs ${esc(f.req)}</em>${f.gap?` <b>(gap ${esc(f.gap)})</b>`:''}</span><i>${esc(f.sug)}</i></div>`).join('')}</div>`:`<div class="f3a"><small class="okt">${st&&STW[st]?'No adjustment needed':'Not assessed — an earlier mandatory check failed'}</small></div>`;
  return `<section class="f3s ${c}"><div class="f3h"><i class="ri ri3 ${c}">${stG(st)}</i><b>${title}</b><span class="csp ${c}">${STW[st]?STW[st][1]:'n/a'}</span></div>${body}<details class="f3d"><summary>Details${fx.length?` · ${fx.length} adjustment${fx.length>1?'s':''} required`:''}</summary>${extra}${adj}</details></section>`}
const kvl=a=>`<div class="f3k">${a.map(([l,v])=>`<div><small>${l}</small><b>${v}</b></div>`).join('')}</div>`;
function f3(L){const t=evalClass(L);if(!t)return'<div class="dl">No class evaluated.</div>';const G=L.gate,P=L.P,gF=G.st==='FAIL',fx=fixesFor(L,t),by=d=>fx.filter(f=>f.dim===d),bud=AV.budget*1e6,r100m=v=>fmt(Math.round(v/100)*100);
  const sReg=gF?'FAIL':(t.dim&&t.dim.reg)||G.st,sBud=gF?null:(t.dim&&t.dim.bud!=='—'?t.dim.bud:null),sMkt=gF?null:(t.dim&&t.dim.mkt!=='—'?t.dim.mkt:null),M=t.mkt;
  const g3=gfa3(L),regB=kvl([['Max FAR-permitted GFA',`${fmt(Math.round(g3.far))} m²`],['Envelope capacity',`${fmt(g3.env)} m²`],['Programme GFA',g3.prog!=null?`${fmt(g3.prog)} m²`:'—'],['Rooms that fit',gF?'—':`${t.kPhysLo??'—'}–${t.kPhysHi??'—'} <i>min ${t.cl.kmin}</i>`]]),regX=kvl([['Height',`${fmt(P.hHi,0)} m <i>max ${regMaxOf(P)===Infinity?'n/a':fmt(regMaxOf(P),0)+' m'}</i>`],['Parking',t.K?`${parkReq(t.K)} spaces`:'—']])+unverBlock(t,P);let budX='',mktX='';
  let budB;if(sBud&&t.inv){const lo=t.inv[0],hi=t.inv[1],mx=Math.max(hi*1.12,bud*1.08),pc=v=>(Math.min(v,mx)/mx*100).toFixed(1);
    if(!AV.bset)budB=`<div class="bbar"><span class="band" style="left:8%;width:84%"></span></div>`+kvl([['Required (excl. land)',`${Bm(lo)}–${Bm(hi)}`],['Budget','Not entered — no budget constraint applied']]),budX=kvl([['Position','Investment range for the proposed programme']]);else
    budB=`<div class="bbar"><span class="band" style="left:${pc(lo)}%;width:${(pc(hi)-pc(lo)).toFixed(1)}%"></span><span class="mk" style="left:${pc(bud)}%"><b>Budget ${Bm(bud)}</b></span></div>`+kvl([['Required (excl. land)',`${Bm(lo)}–${Bm(hi)}`],['Budget',Bm(bud)]]);if(AV.bset)budX=kvl([['Position',bud>=hi?`+${Bm(bud-hi)} headroom`:bud>=lo?`${Bm(hi-bud)} below high case`:`${Bm(lo-bud)} below low case`]])}
  else budB=`<div class="f3na">${sBud===null&&!gF?'No viable scheme on this site.':'Not assessed.'}</div>`;
  const mktB=sMkt&&M?kvl([['Priced comparables',`${M.zonePriced} in ${AV.zone} <i>(${M.n} used)</i>`],['ADR P25–P75',`฿${fmt(r100(M.p25))}–${fmt(r100(M.p75))}`]]):`<div class="f3na">Not assessed.</div>`;if(sMkt&&M)mktX=kvl([['Benchmark scope',M.sc==='zone'?`${AV.zone} only`:esc(M.sc)],['Same-class pipeline',M.pK?`${fmt(M.pK)} keys <i>${pct(M.exK?M.pK/M.exK:0)}</i>`:'none']]);const payN0=t.pbMid!=null&&L.T&&fx.some(f=>f.dim==='Payback screen')?`<div class="f3p">${by('Payback screen').map(f=>`Payback screen: ${esc(f.cur)} vs ${esc(f.req)} — ${esc(f.sug)}`).join(' ')}</div>`:'';
  return `<div class="f3c"><small>Class assessed</small><b>${gF?'None':t.cl.n}</b>${L.T||gF?'':` <span class="csp bad">stopped</span>`}${gF?'<i>regulatory gate failed — no class can be assessed</i>':AV.cls.has('open')?'<i>best-ranked of all classes</i>':AV.cls.size>1?'<i>strongest of the selected classes</i>':'<i>investor-selected class</i>'}<em class="f3v ${VERD[L.verdict][1]}">${VERD[L.verdict][2]}</em>${L.altT?`<i class="alt">Alternative that passes: <b>${L.altT.cl.n}</b> (${Bm(L.altT.inv[0])}–${Bm(L.altT.inv[1])})</i>`:''}</div>
  <div class="f3g">${f3sec(1,'Regulatory feasibility','reg',sReg,regB,by('Regulatory'),regX)}${f3sec(2,'Budget feasibility','bud',sBud,budB,by('Budget'),budX)}${f3sec(3,'Market feasibility','mkt',sMkt,mktB,by('Market'),mktX)}${finSec(L,t,fx,gF,typeof payN==='undefined'?'':payN,f3sec)}</div>
`}
function tCls2(L){return f3(L)}
const _xCls14=XEXP.dCls;XEXP.dCls=L=>f3(L).replace(/<details class="f3d">/g,'<details class="f3d" open>');
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.f3d'))e.stopPropagation()},true);
XEXP.dSite=L=>(XEXP.dPlan?XEXP.dPlan(L):'')+(XEXP.dEnv?XEXP.dEnv(L):'')+far3(L);
/* ---------- one interactive map: selected classes highlighted, others faded ---------- */
const CLS_STRONG={Economy:'#E07B1F',Midscale:'#C9A100',  'Upper Midscale':'#1F9E8F',Upscale:'#2468C4','Upper Upscale':'#7B3FB8',Luxury:'#C0243F'};
function selClasses(L){if(!AV.cls.has('open'))return new Set(CL7.filter(c=>AV.cls.has(c.id)).map(c=>c.ultra?'Luxury':c.m));const T=L.T||L.altT;return T?new Set([T.cl.ultra?'Luxury':T.cl.m]):new Set()}
function fitMap2(){if(!MAP2)return;const zf=D.zones.features.find(f=>f.properties.zone===AV.zone);if(zf)MAP2.fitBounds(L.geoJSON(zf).getBounds(),{padding:[8,8]})}
drawMap2=function(L_){const z=AV.zone,byId=Object.fromEntries(HS.map(h=>[h.id,h])),sel=selClasses(L_);M2L.clearLayers();M2LBL.clearLayers();
  const zf=D.zones.features.find(f=>f.properties.zone===z);L.geoJSON(zf,{style:{color:ZC[z],weight:2.2,dashArray:'6 4',fillColor:ZC[z],fillOpacity:.06}}).addTo(M2L);
  const hs=D.geojson.features.map(f=>({f,h:byId[f.properties.hotel_id]})).filter(x=>x.h&&x.h.zone===z&&x.h.id!==39).sort((a,b)=>(sel.has(a.h.mclass)?1:0)-(sel.has(b.h.mclass)?1:0));
  hs.forEach(({f,h})=>{const ll=[f.geometry.coordinates[1],f.geometry.coordinates[0]],on=sel.has(h.mclass),col=CLC[h.mclass]==='#DDD6C8'?'#B8AE96':CLC[h.mclass];let m;
    if(!isEx(h))m=L.marker(ll,{icon:L.divIcon({className:'',iconSize:[18,18],iconAnchor:[9,9],html:'<svg width="18" height="18" viewBox="0 0 20 20"><path d="M10 1.5 19 18H1z" fill="#D32F2F" stroke="#fff" stroke-width="1.6"/></svg>'})});
    else m=L.circleMarker(ll,{radius:4+h.star*1.3,fillColor:col,fillOpacity:.95,color:'#fff',weight:1.5});
    m.bindTooltip(`<b>${esc(h.name)}</b><br>${h.mclass} · ${h.keys??'n/a'} keys${h.adr!=null?` · ADR ฿${fmt(h.adr)} (${adrKindOf(h)})`:''}${isEx(h)?'':'<br>pipeline'}`,{direction:'top'});m.on('click',()=>openHotel(h.id));m.addTo(M2L);
    if(on)L.marker(ll,{interactive:false,icon:L.divIcon({className:'lbl2',html:esc(shortN(h.name))+(h.adr!=null?` · ฿${fmt(h.adr)}`:''),iconSize:[0,0],iconAnchor:[-12,7]})}).addTo(M2LBL)});
  const inZ=CLASSES.filter(c=>hs.some(x=>x.h.mclass===c));
  $('#m2leg').innerHTML=inZ.map(c=>`<span><i style="background:${CLC[c]==='#DDD6C8'?'#B8AE96':CLC[c]}"></i>${c}</span>`).join('')+'<span class="tri">▲ pipeline</span>';
  if(!MAP2.hasLayer(M2LBL))M2LBL.addTo(MAP2);
  setTimeout(()=>{MAP2.invalidateSize();fitMap2();try{declutter(MAP2)}catch(e){}},160)};
/* ---------- banner ---------- */
const stG=s=>s==='PASS'?'✓':s==='FAIL'?'✕':s==='CONDITIONAL'?'!':'–';
function dimChip(l,s){const c=STW[s]?STW[s][0]:'na';return `<span class="rc2 ${c}"><i class="ri ri2 ${c}">${stG(s)}</i>${l}</span>`}
function statusRow(L){const T=L.T,t=evalClass(L),G=L.gate,gF=G.st==='FAIL',dm=t&&t.dim?t.dim:{};return [dimChip('Regulatory',gF?'FAIL':dm.reg||G.st),dimChip('Budget',gF?'—':dm.bud||'—'),dimChip('Market',gF?'—':dm.mkt||'—'),dimChip('Financial risk',gF?'—':dm.fin||'—')].join('')+(T&&T.pb&&T.pb[0]!=null?dimChip(`Payback ${rg(T.pb[0],T.pb[1]??T.pb[0],v=>fmt(v,0))} yrs · yield ${pct(T.yield,1)}`,T.pbMid!=null&&T.pbMid<=20?'PASS':'CONDITIONAL'):'')}
function bannerRH(L){const T=L.T,res=L.verdict,t=evalClass(L),G=L.gate,gF=G.st==='FAIL';
  const head=T?`${T.cl.n} ${L.con.c.n} hotel`:L.stopSel?`${t?t.cl.n:'Selected class'}: not feasible as specified`:'Do not develop';
  const sub=T?`for ${L.con.segs.slice(0,2).map(s=>s.g).join(' &amp; ')} guests`:esc(L.limit);
  const chips=statusRow(L);
  return `<small>Final investment recommendation</small><b>${head}</b><span>${sub}</span><em class="vp">${VERD[res][2]}</em><div class="rchips">${chips}</div>${L.altT?`<div class="ralt">Alternative that passes: <b>${L.altT.cl.n}</b></div>`:''}`}
/* ---------- layout ---------- */
function bindOne(t){if(t.querySelector('.xp')||!XEXP[t.id])return;t.querySelector('h5').insertAdjacentHTML('beforeend','<button type="button" class="xp" aria-label="Expand" title="Expand">⤢</button>');t.classList.add('xable');
  t.addEventListener('click',e=>{if(e.target.closest('.leaflet-container,.leaflet-control,a,input,select,[data-h]')&&!e.target.closest('.xp'))return;openX(t.id)})}
const setTitle=(id,txt)=>{const h=$('#'+id+' h5');if(h&&h.firstChild)h.firstChild.textContent=txt};
const _rr14=renderReport;
renderReport=function(){_rr14();const L=LAST,T=L.T,d=$('#dash');if(!d)return;
  const park=$('#avpark'),m1=$('#avMap1');if(m1&&park&&m1.parentElement!==park)park.appendChild(m1);
  const old={};['dGate','dMap2','dAdr','dAm','dMix','dScen','dBE','dNo'].forEach(id=>old[id]=$('#'+id));const ban=$('#dash .dtop.rec');
  const mk=(id,t,b,c='')=>{const e=document.createElement('div');e.innerHTML=tile(id,t,b,c);return e.firstElementChild};
  const grp=(t)=>{const e=document.createElement('div');e.className='dgh';e.textContent=t;return e};
  const ref=!!(L.P&&adrStats(L).A.n);
  ban.querySelector('.rh').innerHTML=bannerRH(L);
  {const dks=[...ban.querySelectorAll(':scope > .dk')];if(dks.length&&!ban.querySelector('.dkg')){const g=document.createElement('div');g.className='dkg';dks[0].before(g);dks.forEach(x=>g.appendChild(x));
    {const nm={'Projected ADR · base':'ADR · base','Occupancy · base':'Occupancy','Investment excl. land':'Investment'};g.querySelectorAll('.dk small').forEach(e=>{const t=e.textContent.trim();if(nm[t])e.textContent=nm[t]})}
    if(!T){const ks=[...g.querySelectorAll('.dk')];if(ks[1]){ks[1].innerHTML=`<b>${L.gate.st==='FAIL'?'FAIL':L.gate.st==='CONDITIONAL'?'COND.':'PASS'}</b><small>Regulatory gate</small>`}}
    if(T&&T.ops&&T.ops.S&&T.ops.S.base){const B=T.ops.S.base,mk2=(v,l)=>{const e=document.createElement('div');e.className='dk';e.innerHTML=`<b>${v}</b><small>${l}</small>`;g.appendChild(e)};
      mk2('฿'+fmt(r10(B.revpar)),'RevPAR');mk2(T.yield!=null&&isFinite(T.yield)?pct(T.yield,1):'—','Yield');mk2(T.pb&&T.pb[0]!=null?rg(T.pb[0],T.pb[1]??T.pb[0],v=>fmt(v,0))+' yrs':'n/a','Payback')}}}
  const dCls=mk('dCls','Classification &amp; budget feasibility',tCls2(L),'hi span2');
  const dSite=mk('dSite','Site plan · setbacks · height envelope',siteTile(L));
  if(old.dGate){setTitle('dGate','Regulatory restrictions & potential ');old.dGate.querySelector('.tb').innerHTML=tGate(L)}
  const dAdr=old.dAdr;if(dAdr){setTitle('dAdr','ADR benchmarking');dAdr.querySelector('.tb').innerHTML=tAdr2(L)}
  const dComps=mk('dComps','Comparable hotels',compTable(L,10),'span2');
  const dRooms=mk('dRooms','Room types &amp; sizes vs comparables',tRooms(L));
  const dAm=mk('dAm','Competitor amenities',tAmen2(L));
  const dCon=mk('dConcept','Recommended concept · closest competitors in the zone',tConcept(L),'span2');
  if(old.dMap2){setTitle('dMap2',`${AV.zone} competitor map`);try{const sl=old.dMap2.querySelector('#dMap2slot')||old.dMap2,cl_=T?T.cl:(L.selT&&L.selT[0]?L.selT[0].cl:CL7[3]),B_=adrBench(cl_),dc=exist(HS).filter(h=>h.id!==39&&h.zone===AV.zone&&(cl_.ultra?h.mclass==='Luxury':h.mclass===cl_.m)).length;let c=old.dMap2.querySelector('.mapcap');if(!c){c=document.createElement('div');c.className='dl mapcap';sl.after(c)}c.textContent=`${AV.zone} only · ${dc} ${cl_.ultra?'Luxury (proxy)':cl_.m} hotel${dc===1?'':'s'} in the selected class${dc?'':' · ADR is a class-adjusted proxy from same-zone hotels'}`}catch(e){}}
  if(T){setTitle('dMix','Room mix & amenities programme');setTitle('dScen','Operating scenarios');setTitle('dBE','Investment & break-even')}
  d.innerHTML='';d.className='dash dash2'+(T?'':' nogo');d.append(ban);
  const g=document.createElement('div');g.className='dg2';d.append(g);
  g.append(dCls,grp('Site, regulation & FAR'),dSite,old.dGate);
  g.append(grp(T?'Competitors & market':'Market reference — benchmark only'),old.dMap2,dAdr,dComps,dRooms,dAm);
  if(T){g.append(dCon,grp('Programme & finance'),old.dMix,old.dScen);old.dBE.classList.add('span2');g.append(old.dBE)}
  else g.append(mk('dNo','Development assessment stopped',`<div class="nogo"><b>Not generated.</b> ${esc(L.limit)}<br>No programme, operating projection or break-even is produced until the required adjustment above is met.</div>`,'span2'));
  $$('#dash .tl').forEach(bindOne);$$('#dash [data-h]').forEach(r=>r.onclick=()=>openHotel(+r.dataset.h));
  const fr=$$('#s10 .fullrep>section.avs');if(fr.length>1&&/Final investment recommendation/i.test(fr[fr.length-1].innerText.slice(0,120)))fr[fr.length-1].remove();
  setTimeout(()=>{if(MAP2){MAP2.invalidateSize();fitMap2()}},200)};

/* financial risk: separate from market feasibility (payback, cash yield, investment per key, programme GFA per key) */
function finSec(L,t,fx,gF,payN,f3sec){const st=gF?null:(t.dim&&t.dim.fin&&t.dim.fin!=='—'?t.dim.fin:null),k=t.cl.key,hi=t.inv&&t.K?t.inv[1]/t.K/1e6:null,g=typeof gpkState==='function'&&t.iv?gpkState(t):null;
  const body=st?kvl([['Payback',t.pb&&t.pb[0]!=null?rg(t.pb[0],t.pb[1]??t.pb[0],v=>fmt(v,0))+' yrs':'not recovered'],['Cash yield',t.yield!=null&&isFinite(t.yield)?pct(t.yield,1):'—'],['Investment per key',hi!=null?`฿${fmt(t.inv[0]/t.K/1e6,1)}–${fmt(hi,1)}M <i>benchmark ฿${k[0]}–${k[1]}M</i>`:'—'],['Programme GFA per key',g?`${fmt(Math.round(g.per))} m² <i>planning ${g.a}–${g.b} m²</i>`:'—']]):`<div class="f3a">Not assessed.</div>`;
  return f3sec(4,'Financial risk','fin',st,body,fx.filter(f=>f.dim==='Payback screen'),(t.keyFlag?`<div class="f3a">${esc(t.keyFlag)}</div>`:'')+(t.gpkFlag?`<div class="f3a">${esc(t.gpkFlag)}</div>`:'')+payN)}
