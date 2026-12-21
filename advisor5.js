'use strict';
/* ===== Dashboard v2: stacked zone cards, second interactive competitor map, assessment dimensions,
   market vs projected ADR, parking check, evidence-based reasons ===== */
/* ---------- projected ADR = market benchmark × room-size factor (elasticity 0.3, ±8% cap — assumption) ---------- */
const _ops=ops;
ops=function(cl,K,adr){const o=_ops(cl,K,adr);o.f=1;o.mkt=adr;return o}; // projected ADR = comparable P25 / median / P75 — no unsupported adjustment factor
function riskScore(t){if(!t.yield||!isFinite(t.yield))return -1;return t.yield*(t.adr.proxy?.85:1)*(t.inv&&AV.budget*1e6>=t.inv[1]?1:.9)*(t.pbMid!=null&&t.pbMid<=15?1.05:1)}
/* ---------- parking: MR 7 (B.E. 2517), Bangkok — 1 space per 5 hotel rooms, function rooms 1 per 10 m² (secondary source; verify) ---------- */
function parkingOf(L){const T=L.T;if(!T||!L.fp)return null;const fn=sum(L.fp.rows.filter(r=>/ballroom|meeting/i.test(r.n)).map(r=>(r.lo+r.hi)/2));
  const n=Math.ceil(T.K/5)+Math.ceil(fn/10),area=n*30,allow=L.fp.gm*(AS.cfa-1);return{n,area,allow,ok:area<=allow}}
/* ---------- assessment dimensions ---------- */
const _runAdv4=runAdvisor;
runAdvisor=function(){
  const L=_runAdv4(),P=L.P,R=P.R;
  L.tests.forEach(t=>{
    const phys=/Site holds|No buildable|floor area/.test(t.why||'');
    const reg=phys?'FAIL':(R.none||P.her)?'CONDITIONAL':'PASS';
    const bud=t.res==='FAIL'&&/Budget|budget|more than the budget/.test(t.why||'')?'FAIL':!t.inv?'—':AV.budget*1e6<t.inv[1]?'CONDITIONAL':'PASS';
    const mkt=t.adr.n<3||(t.ops&&!(t.ops.S.base.ebitda>0))?'FAIL':!t.ops?'—':(t.adr.proxy||t.pbMid==null||t.pbMid>20)?'CONDITIONAL':'PASS';
    t.dim={reg,bud,mkt};
  });
  L.park=parkingOf(L);
  if(L.T&&L.park&&!L.park.ok){L.T.conds=[...(L.T.conds||[]),`parking (${L.park.n} spaces, ~${fmt(L.park.area)} m²) exceeds the basement allowance`];if(L.T.res==='PASS')L.T.res='CONDITIONAL';L.verdict=L.T.res==='FAIL'?'FAIL':L.alt?'CONDITIONAL':L.T.res}
  return L;
};
function runnerUp(L){const T=L.T;return (AV.cls.has('open')?L.tests:L.selT.length>1?L.selT:L.tests).filter(t=>t!==T&&t.res!=='FAIL'&&t.yield!=null).sort((a,b)=>riskScore(b)-riskScore(a))[0]||null}
function reasonsFor(L){const T=L.T;if(!T)return[L.P.constraint];const R2=runnerUp(L),F=L.fp,z=AV.zone,C=L.con,O=T.ops;
  const y=t=>pct(t.yield,1),pb=t=>t.pb&&t.pb[0]!=null?rg(t.pb[0],t.pb[1]??t.pb[0],v=>fmt(v,0))+' yrs':'n/a';
  const gapHit=F.gap.under.filter(u=>F.rows.some(r=>r.n.toLowerCase().includes(u.split(' ')[0].toLowerCase().replace('’s',''))));
  return[`<b>Returns:</b> ${T.cl.n} cash yield ${y(T)}, payback ${pb(T)}${R2?` vs ${R2.cl.n} ${y(R2)}, ${pb(R2)}`:''}.`,
   `<b>Market:</b> ${T.adr.n} ${T.cl.m} comparables (${T.adr.sc}) price at ฿${fmt(r100(O.mkt.p25))}–${fmt(r100(O.mkt.p75))}; ${C.c.n.toLowerCase()} matches ${z}’s ${C.segs[0].g.toLowerCase()} positioning (${pct(C.segs[0].sh)} of hotels)${gapHit.length?`; fills the ${gapHit[0].toLowerCase()} gap`:''}.`,
   `<b>Site:</b> ${rg(T.kRange[0],T.kRange[1])} keys on ${fmt(Math.round(F.gm))} m² use ${pct(F.gm/Math.max(1,L.P.gHi))} of the ${fmt(Math.round(L.P.gHi))} m² buildable${L.P.R.hr?'':', within the low-rise limit'}.`];
}
/* ---------- questionnaire: stacked zone cards, comfortable spacing ---------- */
/* ---------- questionnaire: exact site dimensions, numeric road width, large zone cards ---------- */
const SITE={last:['land','front']}; // the two most recently edited of land / front / depth; the third is derived (rectangular plot)
renderQ=function(){
  const c=CL7.map(x=>`<label class="qck" title="Investment is calculated bottom-up (construction rate × GFA per key + fees + FF&E). The investor-supplied ฿${x.key[0]}–${x.key[1]}M per key is a cross-check only."><input type="checkbox" data-cls="${x.id}" ${AV.cls.has(x.id)?'checked':''}><span>${x.n}<em>฿${x.key[0]}–${x.key[1]}M</em></span></label>`).join('');
  const cn=CN.map(x=>`<label class="qck"><input type="checkbox" data-con="${esc(x.n)}" ${AV.con.has(x.n)?'checked':''}><span>${x.n}</span></label>`).join('');
  const acc=AV.road!=='none',rf=(AV.roadFront==null||AV.rfAuto===true)?AV.front:Math.min(AV.roadFront,AV.front),dp=+(AV.land/AV.front).toFixed(1);
  $('#avq').innerHTML=`<div class="qh">Investor inputs</div>
  <div class="qz2">${ZONES.map(z=>`<button type="button" data-avz="${z}" class="${AV.zone===z?'on':''}" style="background-image:url(${ZBAN[z].img});background-position:${ZBAN[z].pos}"><span><b>${z} · ${ZT[z]}</b><small>${ZTAG[z]}</small></span></button>`).join('')}</div>
  <div class="qg q3">
   <label>Land m²<input type="number" id="av_land" min="100" step="10" value="${AV.land}"></label>
   <label>Width (river) m<input type="number" id="av_front" min="5" step="0.5" value="${AV.front}"></label>
   <label>Depth (length) m<input type="number" id="av_depth" min="5" step="0.5" value="${dp}"></label>
   <label title="Width of the public road right-of-way (เขตทาง)">Public road width m<input type="number" id="av_roadW" min="0" step="0.5" value="${acc?AV.roadW:''}" ${acc?'':'disabled'}></label>
   <label title="Length of your plot's rear edge that touches the public road; defaults to the full plot width">Plot edge on road m<input type="number" id="av_rf" min="0" step="0.5" max="${AV.front}" placeholder="= width" value="${acc?rf:''}" ${acc?'':'disabled'}></label>
   <label>FAR<input type="number" id="av_far" min="0.5" step="0.1" value="${fmt(AS.far,2)}"></label>
   <label>Budget ฿M excl. land<input type="number" id="av_budget" min="0" step="50" value="${AV.budget}"></label>
   <label class="qck acc w2"><input type="checkbox" id="av_acc" ${acc?'checked':''}><span>Direct public road access</span></label>
  </div>
  <div class="qd" id="av_dinfo"></div>
  <div class="qs"><div class="qsh">Hotel classification <span id="av_cls_s"></span><label class="qck open"><input type="checkbox" data-cls="open" ${AV.cls.has('open')?'checked':''}><span>Open to recommendation</span></label></div><div class="qc2">${c}</div></div>
  <div class="qs"><div class="qsh">Hotel concept <span id="av_con_s"></span><label class="qck open"><input type="checkbox" data-con="open" ${AV.con.has('open')?'checked':''}><span>Open to recommendation</span></label></div><div class="qc2 c3">${cn}</div></div>
  
  <button class="avgo" id="av_go" type="button">Generate Recommendation</button>`;
  const sumS=(set,id)=>{$(id).textContent=set.has('open')?'· open':'· '+set.size};sumS(AV.cls,'#av_cls_s');sumS(AV.con,'#av_con_s');
  const F={land:$('#av_land'),front:$('#av_front'),depth:$('#av_depth')};
  const info=(msg)=>{const R=roadCtx();$('#av_dinfo').innerHTML=msg||`<b>${fmt(AV.front,AV.front%1?1:0)} × ${fmt(AV.land/AV.front,1)} m</b> · FAR area <b>${fmt(AV.land*AS.far)} m²</b> · ${R.none?'no road access':`road <b>${fmt(R.w,R.w%1?1:0)} m</b> wide, plot edge on it <b>${fmt(R.rf,R.rf%1?1:0)} m</b>${R.rf<AV.front?' (partial)':' (full width)'}`} · ${R.none?'':R.hr?'high-rise eligible':'low-rise only'}`;
    Object.entries(F).forEach(([k,el])=>el.classList.toggle('calc',!SITE.last.includes(k)))};
  const syncSite=k=>{const v=+F[k].value;if(!(v>0)){info('<span class="err">Enter a positive value.</span>');return}
    SITE.last=[k,...SITE.last.filter(x=>x!==k)].slice(0,2);const vals={land:+F.land.value,front:+F.front.value,depth:+F.depth.value},d=['land','front','depth'].find(x=>!SITE.last.includes(x));
    if(d==='land')vals.land=Math.round(vals.front*vals.depth);else if(d==='front')vals.front=+(vals.land/vals.depth).toFixed(1);else vals.depth=+(vals.land/vals.front).toFixed(1);
    if(!(vals.land>=100&&vals.front>=5&&vals.depth>=5)){info('<span class="err">Inconsistent dimensions: frontage and depth must each be at least 5 m and the land at least 100 m².</span>');return}
    F[d].value=vals[d];AV.land=vals.land;AV.front=vals.front;
    const rfi=$('#av_rf');rfi.max=AV.front;if(AV.roadFront==null||AV.rfAuto===true){AV.roadFront=null;if(!rfi.disabled)rfi.value=AV.front}else if(AV.roadFront>AV.front){AV.roadFront=AV.front;rfi.value=AV.front}
    info()};
  Object.keys(F).forEach(k=>F[k].oninput=()=>syncSite(k));
  $('#av_rf').oninput=e=>{let v=+e.target.value;if(e.target.value===''){AV.roadFront=null;AV.rfAuto=true;info();return}if(isNaN(v))return;AV.rfAuto=v>=AV.front;if(v>AV.front){v=AV.front;info(`<span class="err">Road frontage cannot exceed the ${fmt(AV.front)} m plot width (rectangular plot, road on the rear boundary).</span>`)}else info();AV.roadFront=v};
  $('#av_rf').onchange=e=>{if(+e.target.value>AV.front)e.target.value=AV.front};
  $('#av_roadW').oninput=e=>{const v=e.target.value;if(v!==''&&+v>=0){AV.roadW=+v;info()}};
  $('#av_acc').onchange=e=>{const on=e.target.checked;AV.road=on?'set':'none';AV.access=on;['#av_roadW','#av_rf'].forEach(i=>{const e=$(i);if(!on){if(e.value!=='')AV._keep=AV._keep||{},AV._keep[i]=e.value;e.value='';e.disabled=true;e.placeholder='no road access'}else{e.disabled=false;e.placeholder=i==='#av_rf'?'= width':'';const k=AV._keep&&AV._keep[i];e.value=k!=null?k:(i==='#av_rf'?Math.min(AV.front,AV.roadFront??AV.front):AV.roadW||'')}});if(on&&AV.roadW==='')AV.roadW=+$('#av_roadW').value||0;info()};
  $('#av_far').oninput=e=>{const v=+e.target.value;if(v>0){AS.far=v;info();const m=$('#s09 .avin[data-k="far"]');if(m)m.value=v}};
  $('#av_budget').oninput=e=>{const v=+e.target.value;if(!isNaN(v)&&v>=0)AV.budget=v};
  
  $$('[data-avz]').forEach(b=>b.onclick=()=>{AV.zone=b.dataset.avz;$$('[data-avz]').forEach(x=>x.classList.toggle('on',x===b))});
  const multi=(attr,set,id)=>$$(`#avq [data-${attr}]`).forEach(i=>i.onchange=()=>{const v=i.dataset[attr];if(v==='open'){set.clear();set.add('open')}else{set.delete('open');i.checked?set.add(v):set.delete(v);if(!set.size)set.add('open')}$$(`#avq [data-${attr}]`).forEach(x=>x.checked=set.has(x.dataset[attr]));sumS(set,id)});
  const single=(attr,set,id)=>$$(`#avq [data-${attr}]`).forEach(i=>i.onchange=()=>{const v=i.dataset[attr];set.clear();set.add(i.checked?v:'open');$$(`#avq [data-${attr}]`).forEach(x=>x.checked=set.has(x.dataset[attr]));$(id).textContent=set.has('open')?'· open':'· 1 selected'});
  if(AV.cls.size>1){const f=[...AV.cls].find(x=>x!=='open')||'open';AV.cls.clear();AV.cls.add(f);$$('#avq [data-cls]').forEach(x=>x.checked=AV.cls.has(x.dataset.cls))}
  single('cls',AV.cls,'#av_cls_s');$('#av_cls_s').textContent=AV.cls.has('open')?'· open':'· 1 selected';multi('con',AV.con,'#av_con_s');$('#av_go').onclick=()=>generate(true);info();
};
/* ---------- Map 2: interactive zone competitor map (second Leaflet map) ---------- */
let MAP2=null,M2L=null;
function ensureMap2(){if(MAP2)return;const el=document.createElement('div');el.id='map2';$('#avpark').appendChild(el);
  MAP2=L.map(el,{zoomControl:true,minZoom:11,maxZoom:18,zoomSnap:.25,attributionControl:true});MAP2.attributionControl.setPrefix('');
  L.imageOverlay(BASEMAP.src,BASEMAP.bounds,{attribution:'Embedded QGIS basemap'}).addTo(MAP2);if(window.BASEMAP2)L.imageOverlay(BASEMAP2.src,BASEMAP2.bounds).addTo(MAP2);
  M2L=L.layerGroup().addTo(MAP2);
  const lg=L.control({position:'bottomleft'});lg.onAdd=()=>{const d=L.DomUtil.create('div','m2leg');d.id='m2leg';return d};lg.addTo(MAP2);}
function drawMap2(L_){const z=AV.zone,T=L_.T,byId=Object.fromEntries(HS.map(h=>[h.id,h]));M2L.clearLayers();
  const zf=D.zones.features.find(f=>f.properties.zone===z),g=L.geoJSON(zf,{style:{color:ZC[z],weight:2,dashArray:'6 4',fillOpacity:.07}}).addTo(M2L);
  D.geojson.features.forEach(f=>{const h=byId[f.properties.hotel_id];if(!h||h.zone!==z||h.id===39)return;const ll=[f.geometry.coordinates[1],f.geometry.coordinates[0]],same=T&&h.mclass===T.cl.m,col=CLC[h.mclass]==='#DDD6C8'?'#B8AE96':CLC[h.mclass];
    let m;if(!isEx(h))m=L.marker(ll,{icon:L.divIcon({className:'',iconSize:[18,18],iconAnchor:[9,9],html:'<svg width="18" height="18" viewBox="0 0 20 20"><path d="M10 1.5 19 18H1z" fill="#D32F2F" stroke="#fff" stroke-width="1.6"/></svg>'})});
    else m=L.circleMarker(ll,{radius:4+h.star*1.3,fillColor:col,fillOpacity:.95,color:same?'#C9A45C':'#fff',weight:same?3.5:1.5});
    m.bindTooltip(`<b>${esc(h.name)}</b><br>${h.mclass} · ${h.keys??'n/a'} keys${h.adr!=null?` · ADR ฿${fmt(h.adr)} (${adrKindOf(h)})`:''}${isEx(h)?'':'<br>pipeline'}`,{direction:'top'});m.on('click',()=>openHotel(h.id));m.addTo(M2L)});
  $('#m2leg').innerHTML=`<span><i style="border:2px solid #C9A45C"></i>gold ring = ${T?T.cl.m:'same class'} (recommended)</span><span><i style="background:#14213D"></i>Luxury</span><span><i style="background:#5C7BA6"></i>Upscale</span><span class="tri">▲ pipeline</span>`;
  setTimeout(()=>{MAP2.invalidateSize();MAP2.fitBounds(g.getBounds(),{padding:[8,8]})},120);}
/* ---------- tiles ---------- */
const dimDot=v=>`<span class="dd ${v==='PASS'?'ok':v==='CONDITIONAL'?'warn':v==='FAIL'?'bad':''}" title="${v}">${v==='PASS'?'✓':v==='CONDITIONAL'?'!':v==='FAIL'?'✕':'–'}</span>`;
function tCls(L){const rows=AV.cls.has('open')?L.tests:L.selT;
  return `<table class="dt"><thead><tr><th>Class</th><th class="c" title="Regulatory / physical">Reg</th><th class="c" title="Budget">Bud</th><th class="c" title="Market suitability">Mkt</th><th class="n">Keys</th><th class="n">Yield</th><th class="n">Payback</th><th class="c">Overall</th></tr></thead><tbody>${rows.map(t=>`<tr class="${L.T===t?'sel':''}" title="${esc(t.why)}"><td>${L.T===t?'★ ':''}${t.cl.n}</td><td class="c">${dimDot(t.dim.reg)}</td><td class="c">${dimDot(t.dim.bud)}</td><td class="c">${dimDot(t.dim.mkt)}</td><td class="n">${t.kRange?rg(t.kRange[0],t.kRange[1]):'—'}</td><td class="n">${t.yield!=null&&isFinite(t.yield)?pct(t.yield,1):'—'}</td><td class="n">${t.pb&&t.pb[0]!=null?rg(t.pb[0],t.pb[1]??t.pb[0],v=>fmt(v,0)):'—'}</td><td class="c"><span class="ov ${VERD[t.res][1]}">${t.res==='CONDITIONAL'?'COND':t.res}</span></td></tr>`).join('')}</tbody></table>
  <div class="dl">Reg · Bud · Mkt: ✓ pass ! conditional ✕ fail · ranked by risk-adjusted yield, not affordability</div>`}
function tAmen(L){const T=L.T,G=L.fp.gap,ks=[['F&amp;B','restaurant'],['Bar','bar'],['Pool','pool'],['Spa','spa'],['Gym','gym'],['Meet','meeting'],['Kids','kids'],['Boat','shuttle']];
  const hs=G.hs.filter(isEx).slice(0,7),ex=exist(HS).filter(h=>h.zone===AV.zone&&Math.abs(CLASSES.indexOf(h.mclass)-CLASSES.indexOf(T.cl.m))<=1);
  const st=k=>{const v=ex.map(h=>h.am[k]),y=v.filter(x=>x==='Y').length,kn=v.filter(x=>x==='Y'||x==='N').length;return{y,kn,n:ex.length,lab:kn<3?'?':y/ex.length>=.7?'std':y/kn<=.3?'gap':''}};
  const S_=Object.fromEntries(ks.map(([,k])=>[k,st(k)])),rec=k=>L.fp.rows.some(r=>new RegExp({restaurant:'dining|restaurant|café',bar:'bar',pool:'pool',spa:'spa',gym:'fitness',meeting:'meeting|ballroom',kids:'kids',shuttle:'pier'}[k],'i').test(r.n));
  return `<table class="dt amx"><thead><tr><th>${T.cl.m} ±1</th>${ks.map(k=>`<th class="c">${k[0]}</th>`).join('')}</tr></thead><tbody>${hs.map(h=>`<tr class="cut" data-h="${h.id}"><td title="${esc(h.name)}">${esc(h.name.split(',')[0].replace(/ Bangkok| Hotel/g,''))}</td>${ks.map(([,k])=>`<td class="c">${AVAMS[h.am[k]||'U']}</td>`).join('')}</tr>`).join('')}
  <tr class="b"><td>Share (${ex.length} hotels)</td>${ks.map(([,k])=>{const s=S_[k];return `<td class="c ${s.lab==='gap'?'und':s.lab==='std'?'sat':''}">${s.kn?Math.round(s.y/s.n*100)+'%':'?'}</td>`}).join('')}</tr>
  <tr><td>Recommended</td>${ks.map(([,k])=>`<td class="c">${rec(k)?`<span class="am y">●</span>`:''}${S_[k].lab==='gap'&&rec(k)?'<small class="gp">gap</small>':''}</td>`).join('')}</tr></tbody></table>
  <div class="dl">✓ confirmed · ✕ none · ? not confirmed (workbook amenity flags) · <span class="und">green</span> = underserved · <span class="sat">beige</span> = standard</div>`}
function tEnv(L){const P=L.P,R=P.R,pk=L.park;return `<div class="svgf">${avSectionSVG(P)}</div><div class="chips"><span>Depth <b>${fmt(P.Dp,0)} m</b></span><span>Road <b>${R.none?'no access':fmt(R.w,R.w%1?1:0)+' m'}</b>${R.exact?'':' <em>assumed</em>'}</span><span>High-rise <b>${R.hr?'allowed':'no'}</b></span><span>Setbacks <b>6 · ${P.hi.tower?6:'2–3'} · ${P.hi.rear} m</b></span><span>GFA <b>${fmt(Math.round(P.gHi))} m²</b></span><span>Height <b>${fmt(P.hHi,0)} m</b></span>${pk?`<span>Parking <b>${pk.n}</b>${pk.ok?'':' <em>over allowance</em>'}</span>`:''}</div><div class="cons">${bold(P.constraint)}</div>`}
function tMix(L){const T=L.T,F=L.fp,pr=avProgramme(T,L.con),cols=['#14213D','#6D8DB3','#C29A55'],ga=sum(F.parts.map(p=>p.a));
  return `<div class="mix">${pr.rooms.map((r,i)=>`<span style="flex:${Math.max(r.k,.01)};background:${cols[i]}"></span>`).join('')}</div><div class="mixl">${pr.rooms.map((r,i)=>`<span><i style="background:${cols[i]}"></i>${r.n.replace('River-view ','')} <b>${r.k}</b> · ${Math.round(r.sz)} m²</span>`).join('')}</div>
  <table class="dt fp"><tbody>${F.rows.filter(r=>r.n!=='Guestrooms').slice(0,7).map(r=>`<tr class="cut"><td><span class="pr p${r.p[0]}"></span>${r.n}</td><td>${esc(r.q)}</td><td class="n">${r.inGFA?rg(r.lo,r.hi):'outdoor'}</td></tr>`).join('')}</tbody></table>
  <div class="dl"><b>${fmt(Math.round(ga))} m²</b> programme ≤ <b>${fmt(Math.round(Math.min(L.P.theo,L.P.envCap??L.P.gHi)))} m²</b> (lower of FAR-permitted GFA and envelope capacity) ${F.fit?'✓':'✕'} · <span class="pr pE"></span>essential <span class="pr pR"></span>recommended <span class="pr pO"></span>optional</div>`}
function tScen(L){const T=L.T,O=T.ops,M=O.mkt,S_=O.sc,r=(l,f,b)=>`<tr${b?' class="b"':''}><td>${l}</td>${S_.map(s=>`<td class="n${s.k==='base'?' hl':''}">${f(s)}</td>`).join('')}</tr>`;
  return `<table class="dt"><thead><tr><th>${T.K} keys</th><th class="n">Conservative</th><th class="n hl">Base case</th><th class="n">Optimistic</th></tr></thead><tbody>${r('ADR',s=>'฿'+fmt(s.adr),1)}${r('Occupancy',s=>s.occ+'%')}${r('Revenue',s=>Bm(s.tot),1)}${r('GOP margin',s=>pct(s.m))}${r('Cash flow',s=>Bm(s.ebitda))}</tbody></table>`}
function tBE(L){const T=L.T,O=T.ops,B=O.S.base,bo=O.beOcc(B.adr)*100,ba=O.beAdr(B.occ),pb=T.pb;
  return `<div class="be2"><div class="bek2"><div class="big"><b>${fmt(bo,0)}%</b><small>Break-even occupancy · base</small><i>range ${fmt(O.beOcc(O.S.opt.adr)*100,0)}–${fmt(O.beOcc(O.S.cons.adr)*100,0)}%</i></div><div class="big"><b>฿${fmt(r100(ba))}</b><small>Break-even ADR · base</small><i>at ${B.occ}% occupancy</i></div><div><b>${pb[0]==null?'not recovered':rg(pb[0],pb[1]??pb[0],v=>fmt(v,0))+' yrs'}</b><small>Payback</small></div><div><b>${pct(B.ebitda/((T.inv[0]+T.inv[1])/2),1)}</b><small>Cash yield</small></div></div><div class="svgf">${heatSVG(T)}</div></div>`}
/*RENDER*/
const _showTab4=showTab;
showTab=function(t){_showTab4(t);if(t==='adv'){if(MAP)setTimeout(()=>{MAP.invalidateSize();MAP.fitBounds(L.geoJSON(D.zones).getBounds(),{padding:[6,6]})},100);if(MAP2)setTimeout(()=>MAP2.invalidateSize(),100)}};
/* ===================== Mandatory feasibility gate (runs before any recommendation) ===================== */
const MINPLATE=[250,400]; // assumption: m² per floor for a workable double-loaded guestroom floor (FAIL below 250, verify 250–400)
function feasGate(L){const P=L.P,R=P.R,E=P.hi,ver=AV.verified,it=[],add=(k,v,st,src,need)=>it.push({k,v,st:need&&st==='PASS'&&!ver?'CONDITIONAL':st,src,need});
  const minG=Math.min(...CL7.map(c=>c.kmin*c.gpk[0])),plates=E.blk.filter(b=>b.d>=11&&b.w>=12).map(b=>b.plate),mxP=plates.length?Math.max(...plates):0;
  add('Road width & access',R.none?'No direct public road — legal access right needed':`${fmt(R.w,R.w%1?1:0)} m road · ${fmt(R.rf,R.rf%1?1:0)} m frontage on it${R.exact?'':' — enter exact width'}`,R.none?'CONDITIONAL':R.exact?'PASS':'CONDITIONAL','MR 33 cl. 2',1);
  add('Frontage × depth',`${fmt(AV.front)} m × ${fmt(P.Dp,1)} m${P.Dp<=12?' — too shallow behind the 6 m river setback':AV.front<8?' — too narrow after side setbacks':''}`,P.Dp<=12||AV.front<8?'FAIL':AV.front<12?'CONDITIONAL':'PASS','Input');
  add('River setback','6 m no-build; ≤ 8 m to 15 m, ≤ 16 m to 45 m','PASS','MR 55 cl. 42 / BMA riverbank band',1);
  add('Road setback',`${E.rear} m (modelled)`,'PASS','Assumption — verify',1);
  add('Side setbacks',`2 m (≤ 9 m) · 3 m (9–23 m)${E.tower?' · 6 m tower':''}`,'PASS','MR 55 cl. 50',1);
  add('Height limit',`${fmt(P.hHi,0)} m max${P.her?' · heritage 16 m':''} · road plane 2:1`,P.her?'CONDITIONAL':'PASS','BMA cl. 49',1);
  add('High-rise / XL',R.hr?`High-rise allowed${R.xl<Infinity?' · XL ≤ 30,000 m² (road < 18 m)':' · XL allowed'}`:`Not eligible (${R.none?'no road':R.w<10?'road < 10 m':'road frontage < 12 m'}) → low-rise < 23 m, < 10,000 m²`,'PASS','MR 33 cl. 2');
  add('Max FAR-permitted GFA',`${fmt(Math.round(P.theo))} m² · envelope capacity ${fmt(Math.round(P.envCap??P.gHi))} m²`,P.gHi<minG?'FAIL':'PASS','Envelope model');
  add('Min. floorplate',mxP?`${fmt(Math.round(mxP))} m² (≥ ${MINPLATE[1]} m² needed)`:'no floor ≥ 12 m wide × 11 m deep after setbacks',mxP<MINPLATE[0]?'FAIL':mxP<MINPLATE[1]?'CONDITIONAL':'PASS','Assumption — double-loaded corridor');
  const pk=L.park;add('Parking & fire access',pk?`${pk.n} spaces${pk.ok?'':' — over basement allowance'} · ${E.tower?'6 m fire lane':'fire access from road'}`:'not assessed (no viable scheme)',pk?(pk.ok?'PASS':'CONDITIONAL'):'CONDITIONAL','MR 7 (secondary) · MR 33',1);
  const st=it.some(g=>g.st==='FAIL')?'FAIL':it.some(g=>g.st==='CONDITIONAL')?'CONDITIONAL':'PASS';
  const alt=[!R.hr?'High-rise not permitted: a low-rise scheme under 23 m and 10,000 m² was tested':null,P.her?'Heritage 16 m case tested as the low case':null,L.T&&!L.best?`Selected classes fail: the smaller compliant ${L.T.cl.n} scheme was tested`:null].filter(Boolean).join('; ');
  return{items:it,st,alt,verify:it.filter(g=>g.st==='CONDITIONAL').map(g=>g.k)};}
const _runAdv5=runAdvisor;
runAdvisor=function(){const L=_runAdv5();L.gate=feasGate(L);
  const f=L.gate.items.find(g=>g.st==='FAIL');
  if(f){L.limit=`${f.k}: ${f.v}.`;L.T=null;L.verdict='FAIL'}
  else if(L.T&&L.T.res==='FAIL'){L.limit=L.fp&&!L.fp.fit?`The minimum facility programme for ${L.T.cl.n} (${rg(L.T.kRange[0],L.T.kRange[1])} keys) does not fit the achievable floor area.`:L.T.why;L.T=null;L.verdict='FAIL'}
  else if(!L.T){const t=L.tests.find(t=>t.kRange&&t.kRange[1]>0)||L.tests[0];L.limit=(t&&t.why)||L.P.constraint;L.verdict='FAIL'}
  else if(L.gate.st==='CONDITIONAL'&&L.verdict==='PASS')L.verdict='CONDITIONAL';
  LAST=L;return L};
/* ===================== detailed site plan (true scale; river left → road right) ===================== */
const svgT=(fs)=>(x,y,t,o='')=>`<text x="${x}" y="${y}" font-size="${fs}" ${/fill=/.test(o)?'':'fill="#4A5468"'} font-family="Helvetica,Arial,sans-serif" ${o}>${t}</text>`;
function regZones(P){const E=P.hi,R=P.R,Dp=E.Dp;return E.all.map(b=>({x0:b.x0,x1:b.x1,cap:b.cap!=null?b.cap:Math.min(b.x0<15?8:b.x0<45?16:22.9,R.none?Infinity:2*(R.w+Dp-b.x1))}))}
function regMaxOf(P){const z=regZones(P);return z.length?Math.max(...z.map(q=>q.cap)):0}
avPlanSVG=function(P){const E=P.hi,W=E.W,Dp=E.Dp,R=P.R,rf=R.none?0:R.rf,s=Math.min(270/Dp,150/W),ox=30,oy=18,X=m=>ox+m*s,Y=m=>oy+m*s,pw=Dp*s,ph=W*s,rw=R.none?0:Math.max(1.5,R.w*s),T=svgT(10);
  const band=(a,b,c,l)=>Dp>a?`<rect x="${X(a)}" y="${oy}" width="${(Math.min(b,Dp)-a)*s}" height="${ph}" fill="${c}"/>${(Math.min(b,Dp)-a)*s>26?T(X((a+Math.min(b,Dp))/2),oy-5,l,'text-anchor="middle"'):''}`:'';
  let g=`<defs><pattern id="hz" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#8A8F9B" stroke-width="1.2"/></pattern></defs><rect x="0" y="${oy}" width="${ox-6}" height="${ph}" fill="#9DB4D0"/>${T(14,oy+ph/2,'River','text-anchor="middle" transform="rotate(-90 14 '+(oy+ph/2)+')"')}`;
  g+=band(0,6,'#EBC6C0','no build')+band(6,15,'#F3E6C6','≤ 8 m')+band(15,45,'#E3EDDC','≤ 16 m')+band(45,1e9,'#F4F1EA',E.tower?'tower zone':'< 23 m');
  g+=`<rect x="${X(Dp-E.rear)}" y="${oy}" width="${E.rear*s}" height="${ph}" fill="url(#hz)" opacity=".8"/>`;
  E.blk.forEach(b=>{const yo=(W-b.w)/2;g+=`<rect x="${X(b.x0)}" y="${oy}" width="${b.d*s}" height="${yo*s}" fill="url(#hz)" opacity=".7"/><rect x="${X(b.x0)}" y="${Y(W-yo)}" width="${b.d*s}" height="${yo*s}" fill="url(#hz)" opacity=".7"/>
   ${b.kind==='tower'?`<rect x="${X(b.x0)-3}" y="${Y(yo)-3}" width="${b.d*s+6}" height="${b.w*s+6}" fill="none" stroke="#B03A2E" stroke-dasharray="3 2"/>`:''}
   <rect x="${X(b.x0)}" y="${Y(yo)}" width="${b.d*s}" height="${b.w*s}" fill="${b.kind==='tower'?'#14213D':'#6D8DB3'}" opacity=".9"><title>${b.n}: ${fmt(b.d,0)} × ${fmt(b.w,0)} m, ${b.st} storeys</title></rect>
   ${b.d*s>24&&b.w*s>14?T(X(b.x0+b.d/2),Y(W/2)+4,b.st+' fl','text-anchor="middle" fill="#fff" font-weight="bold"'):''}`});
  g+=`<rect x="${ox}" y="${oy}" width="${pw}" height="${ph}" fill="none" stroke="#14213D" stroke-width="1.6"/>`;
  [6,15,45].filter(m=>m<Dp).forEach(m=>g+=`<line x1="${X(m)}" x2="${X(m)}" y1="${oy}" y2="${oy+ph}" stroke="#8A7F66" stroke-dasharray="3 3"/>${T(X(m),oy+ph+11,m+' m','text-anchor="middle"')}`);
  // road along the rear boundary, drawn to scale; only the entered road frontage touches the plot
  if(!R.none){g+=`<rect x="${ox+pw}" y="${oy}" width="${rw}" height="${rf*s}" fill="#BDB6A6"/>`;if(rf<W)g+=`<rect x="${ox+pw}" y="${oy+rf*s}" width="${Math.max(rw,6)}" height="${(W-rf)*s}" fill="#E7E1D3"/>${(W-rf)*s>24?T(ox+pw+Math.max(rw,6)+3,oy+rf*s+(W-rf)*s/2+3,'neighbour','font-size="9"'):''}`;
    g+=T(ox+pw+rw+4,oy+Math.min(rf,W)*s/2,`road ${fmt(R.w,R.w%1?1:0)} m`,`text-anchor="middle" transform="rotate(-90 ${ox+pw+rw+4} ${oy+Math.min(rf,W)*s/2})" dy="8"`)}
  else g+=T(ox+pw+6,oy+ph/2,'no road access',`text-anchor="middle" transform="rotate(-90 ${ox+pw+6} ${oy+ph/2})" dy="4" fill="#8C2B22"`);
  const by=oy+ph+24;g+=`<line x1="${ox}" x2="${ox+pw}" y1="${by}" y2="${by}" stroke="#14213D"/><line x1="${ox}" x2="${ox}" y1="${by-4}" y2="${by+4}" stroke="#14213D"/><line x1="${ox+pw}" x2="${ox+pw}" y1="${by-4}" y2="${by+4}" stroke="#14213D"/>${T(ox+pw/2,by+12,'plot depth '+fmt(Dp,1)+' m','text-anchor="middle"')}`;
  return `<svg viewBox="0 0 ${ox+pw+Math.max(rw,6)+22} ${by+16}" class="avsvg plan" role="img" aria-label="Site plan with setbacks and massing, to scale">${g}</svg>`};
/* ===================== section: one scale for distance and height (no distortion) ===================== */
avSectionSVG=function(P){const E=P.hi,Lo=P.lo,Dp=E.Dp,R=P.R,rw=R.none?0:R.w,rmx=regMaxOf(P),H=Math.max(rmx===Infinity?0:rmx,E.h,20)+8,ox=34,s=Math.min(380/(Dp+Math.max(rw,4)),140/H),gy=12+H*s,W=ox+(Dp+Math.max(rw,4))*s+46,X=m=>ox+m*s,Y=h=>gy-Math.min(h,H)*s,T=svgT(10);
  let g=`<rect x="0" y="${gy}" width="${ox}" height="12" fill="#9DB4D0"/>${T(4,gy-5,'River')}<line x1="${ox}" x2="${X(Dp)}" y1="${gy}" y2="${gy}" stroke="#14213D"/><rect x="${X(0)}" y="${Y(H)}" width="${6*s}" height="${H*s}" fill="#B03A2E" opacity=".1"/>`;
  [[6,Math.min(15,Dp),8],[15,Math.min(45,Dp),16],[45,Dp,E.tower?null:22.9]].filter(e=>e[1]>e[0]&&e[2]!=null).forEach(e=>g+=`<path d="M${X(e[0])},${gy} V${Y(e[2])} H${X(e[1])} V${gy}" fill="none" stroke="#B03A2E" stroke-width="1.2" stroke-dasharray="5 3"/>`);
  if(P.her)g+=`<line x1="${X(6)}" x2="${X(Dp)}" y1="${Y(16)}" y2="${Y(16)}" stroke="#7A5A12" stroke-dasharray="2 2"/>`;
  if(!R.none){const x2=Dp+rw,xs=Math.max(0,x2-H/2);g+=`<line x1="${X(xs)}" y1="${Y(2*(x2-xs))}" x2="${X(x2)}" y2="${gy}" stroke="#2F6B4F" stroke-width="1.3"/>`}
  Lo.blk.forEach(b=>g+=`<rect x="${X(b.x0)}" y="${Y(b.st*AS.f2f)}" width="${b.d*s}" height="${b.st*AS.f2f*s}" fill="none" stroke="#6D8DB3" stroke-dasharray="2 2"/>`);
  E.blk.forEach(b=>{const h=b.st*AS.f2f;g+=`<rect x="${X(b.x0)}" y="${Y(h)}" width="${b.d*s}" height="${h*s}" fill="${b.kind==='tower'?'#14213D':'#6D8DB3'}" opacity=".85"><title>${b.n}: ${b.st} storeys, ${fmt(h,0)} m</title></rect>${b.d*s>22&&h*s>14?T(X(b.x0+b.d/2),Y(h)+11,b.st+' fl','text-anchor="middle" fill="#fff" font-weight="bold"'):''}`});
  if(rmx!==Infinity&&Dp>6){const zz=regZones(P).find(q=>q.cap===rmx)||{x0:6,x1:Dp};const x0=zz.x0;g+=`<line x1="${X(x0)}" x2="${X(zz.x1)}" y1="${Y(rmx)}" y2="${Y(rmx)}" stroke="#B03A2E" stroke-width="1.8"/>${T(X(Dp)+3,Y(rmx)+3,'max '+fmt(rmx,0)+' m','fill="#B03A2E" font-weight="bold"')}`}
  g+=`<line x1="${X(6)}" x2="${X(Dp)}" y1="${Y(E.h)}" y2="${Y(E.h)}" stroke="#14213D" stroke-dasharray="1 2"/>${T(X(Dp)+3,Y(E.h)+(Math.abs(Y(E.h)-Y(rmx))<11?13:3),'proposed '+fmt(E.h,0)+' m','fill="#14213D" font-weight="bold"')}`;
  g+=`<rect x="${X(Dp)}" y="${gy}" width="${Math.max(rw,1)*s}" height="12" fill="#BDB6A6"/><rect x="${X(Dp-E.rear)}" y="${gy+1}" width="${E.rear*s}" height="4" fill="#8A8F9B"/>`;
  [0,6,15,45].filter(m=>m<Dp).concat([Dp]).forEach(m=>g+=T(X(m),gy+23,fmt(m,0),'text-anchor="middle"'));if(!R.none)g+=T(X(Dp)+3,gy-4,'road','fill="#8A7F66"');
  return `<svg viewBox="0 0 ${W} ${gy+28}" class="avsvg" role="img" aria-label="Site section, true scale">${g}</svg>`};
/* ===================== ADR benchmark chart (tile size) ===================== */
function adrMini(A,base,range){const vals=A.c.map(h=>h.adr),all=[...vals,...(range||[])],lo=Math.min(...all)*.92,hi=Math.max(...all)*1.05,W=380,X=v=>24+(v-lo)/(hi-lo)*(W-48),T=(x,y,t,o='')=>`<text x="${x}" y="${y}" font-size="11" ${/fill=/.test(o)?'':'fill="#4A5468"'} font-family="Helvetica,Arial,sans-serif" ${o}>${t}</text>`;
  const pos=[];const dots=A.c.slice().sort((a,b)=>a.adr-b.adr).map(h=>{const x=X(h.adr);let r=0;while(pos.some(p=>p.r===r&&Math.abs(p.x-x)<11))r++;pos.push({x,r});return `<circle cx="${x}" cy="${78-r*11}" r="5" fill="${AVKC[adrKindOf(h)]}" stroke="#fff"><title>${esc(h.name)} · ${adrKindOf(h)} ADR ฿${fmt(h.adr)}</title></circle>`}).join('');
  let g=range?`<rect x="${X(range[0])}" y="26" width="${Math.max(2,X(range[1])-X(range[0]))}" height="64" fill="#C29A55" opacity=".22"/>${T((X(range[0])+X(range[1]))/2,100,'recommended range','text-anchor="middle" fill="#8C6A2F"')}`:'';
  g+=`<line x1="24" x2="${W-24}" y1="84" y2="84" stroke="#B9B09A"/>${dots}`;
  g+=`<line x1="${X(A.med)}" x2="${X(A.med)}" y1="20" y2="90" stroke="#14213D" stroke-dasharray="3 2"/>${T(X(A.med),15,'median ฿'+fmt(r100(A.med)),'text-anchor="middle" fill="#14213D"')}`;
  g+=`<line x1="${X(A.avg)}" x2="${X(A.avg)}" y1="30" y2="90" stroke="#6D8DB3" stroke-width="1.5"/>${T(X(A.avg)+(A.avg>A.med?4:-4),40,'avg ฿'+fmt(r100(A.avg)),`text-anchor="${A.avg>A.med?'start':'end'}" fill="#5C7BA6"`)}`;
  if(base!=null)g+=`<path d="M${X(base)-7},120 L${X(base)+7},120 L${X(base)},109 Z" fill="#B03A2E"/>${T(X(base),134,'base ฿'+fmt(base),'text-anchor="middle" fill="#B03A2E" font-weight="bold"')}`;
  g+=[lo,hi].map((v,i)=>T(i?W-24:24,134,'฿'+fmt(r100(v)),`text-anchor="${i?'end':'start'}"`)).join('');
  return `<svg viewBox="0 0 ${W} 140" class="avsvg" role="img" aria-label="ADR benchmark">${g}</svg>`}
/* ===================== tiles ===================== */
const stD=v=>dimDot(v);
function tGate(L){const G=L.gate;return `<table class="dt gate"><tbody>${G.items.map(g=>`<tr class="${g.st==='FAIL'?'f':''}"><td>${g.k}</td><td title="${esc(g.src)}">${bold(g.v)}</td><td class="c">${stD(g.st)}</td></tr>`).join('')}</tbody></table>
  <div class="dl">${G.st==='FAIL'?`<b class="bad">Gate failed:</b> ${esc(L.limit)}`:G.alt?esc(G.alt):'All mandatory checks met on the stated inputs.'}${G.verify.length&&G.st!=='FAIL'?` · <b>Verify:</b> ${G.verify.length} item${G.verify.length>1?'s':''} marked !`:''}</div>`}
function tAdr(L){const T=L.T;if(T){const O=T.ops,M=O.mkt;return `<div class="svgf">${adrMini(T.adr,O.S.base.adr,[O.S.cons.adr,O.S.opt.adr])}</div><div class="chips"><span>Market benchmark <b>฿${fmt(r100(M.med))}</b> (${M.n} ${T.cl.m}, ${M.sc})</span><span class="pj">Base-case ADR <b>฿${fmt(O.S.base.adr)}</b> (comparable median)</span><span>Range <b>฿${fmt(O.S.cons.adr)}–${fmt(O.S.opt.adr)}</b></span></div>`}
  const A=compsADR(AV.zone,CL7.find(c=>c.id==='ups')||CL7[3]);return A.n?`<div class="svgf">${adrMini(A,null,null)}</div><div class="dl">Market benchmark only — no hotel ADR is projected for an infeasible site.</div>`:'<div class="dl">No comparables.</div>'}
function tFinal(L){const T=L.T,res=L.verdict;return `<div class="fin"><span class="avv ${VERD[res][1]}">${VERD[res][2]}</span>${T?`<ol>${reasonsFor(L).map(r=>`<li>${r}</li>`).join('')}</ol>`:''}${L.gate.verify.length&&res!=='FAIL'?`<div class="vfy"><b>Verify before commitment:</b> ${L.gate.verify.join(' · ')}</div>`:''}</div>`}
function fitTiles(){$$('#dash .tl').forEach(t=>{const b=t.querySelector('.tb');let n=0;while(b.scrollHeight>b.clientHeight+1&&n++<12){const r=[...b.querySelectorAll('tr.cut')].pop();if(!r)break;r.remove()}})}
renderReport=function(){
  const mp=$('#avMap1');if(mp&&mp.parentElement.id!=='avpark')$('#avpark').appendChild(mp);ensureMap2();const m2=$('#map2');if(m2.parentElement.id!=='avpark')$('#avpark').appendChild(m2);
  const A_=runAdvisor(),T=A_.T,res=A_.verdict,G=A_.gate;
  const top=`<div class="dtop rec ${VERD[res][1]}"><div class="rh"><small>Our recommendation</small><b>${T?`${T.cl.n} ${A_.con.c.n} hotel`:'Do not develop'}</b><span>${T?`for ${A_.con.segs.slice(0,2).map(s=>s.g).join(' &amp; ')} guests`:esc(A_.limit)}</span><em class="vp">${VERD[res][2]}</em></div>
   ${T?`<div class="dk"><b>${rg(T.kRange[0],T.kRange[1])}</b><small>Keys</small></div><div class="dk"><b>${rgB(T.inv[0],T.inv[1])}</b><small>Investment excl. land</small></div><div class="dk"><b>฿${fmt(T.ops.S.base.adr)}</b><small>Projected ADR · base</small></div><div class="dk"><b>${T.ops.S.base.occ}%</b><small>Occupancy · base</small></div>`:`<div class="dk"><b>${fmt(Math.round(A_.P.theo))} m²</b><small>Max FAR-permitted GFA</small></div><div class="dk"><b>FAIL</b><small>Feasibility gate</small></div>`}
   <button type="button" class="pdfbtn" id="pdfbtn">Download Feasibility Report (PDF)</button></div>`;
  const gp=`<span class="avv ${VERD[G.st][1]}">${G.st==='CONDITIONAL'?'CONDITIONAL':G.st==='PASS'?'PRELIMINARILY FEASIBLE':'FAIL'}</span>`;
  const r1=`<div class="drow r1 gate1">${tile('dGate',`01 · Regulatory gate ${gp}`,tGate(A_),'hi')}${tile('dPlan','01 · Site plan · setbacks &amp; massing',`<div class="svgf">${avPlanSVG(A_.P)}</div><div class="dl">To scale · <b>${fmt(AV.front)} × ${fmt(A_.P.Dp,1)} m</b> · hatched: side ${[...new Set(A_.P.hi.blk.map(b=>b.side))].join('/')} m &amp; road ${A_.P.hi.rear} m setbacks${A_.P.hi.tower?' · red dashed: 6 m fire lane':''} · GFA <b>${fmt(Math.round(A_.P.gHi))} m²</b></div>`)}${tile('dEnv','01 · Section · height envelope',`<div class="svgf">${avSectionSVG(A_.P)}</div><div class="dl"><span style="color:#B03A2E">- - riverside bands</span> · <span style="color:#2F6B4F">— road plane 2:1</span> · filled: high case · dotted: low case · <b style="color:#B03A2E">regulatory max ${regMaxOf(A_.P)===Infinity?'n/a':fmt(regMaxOf(A_.P),0)+' m'}</b> vs <b>proposed ${rg(A_.P.hLo,A_.P.hHi,v=>fmt(v,0))} m</b> · true scale</div>`)}</div>`;
  const r2=`<div class="drow r2">${tile('dMap1','02 · Location · riverside hotel map','<div id="dMap1slot" class="mapf"></div>')}${tile('dMap2',`03 · ${AV.zone} competitor map`,'<div id="dMap2slot" class="mapf"></div>')}${tile('dAdr','03 · ADR benchmarking',tAdr(A_))}</div>`;
  const r3=`<div class="drow r3">${tile('dCls','04 · Classification &amp; budget feasibility',tCls(A_),'hi')}${T?tile('dAm','03 · Competitor amenities',tAmen(A_)):''}${T?tile('dMix','05 · Room mix &amp; amenities programme',tMix(A_)):tile('dNo','05 · Development recommendation',`<div class="nogo"><b>Not generated.</b> ${esc(A_.limit)}<br>No operating or financial projections are produced for an infeasible development.</div>`)}</div>`;
  const r4=T?`<div class="drow r4">${tile('dScen','06 · Operating scenarios',tScen(A_))}${tile('dBE','07 · Investment &amp; break-even',tBE(A_))}${tile('dFin','08 · Final investment recommendation',tFinal(A_),'hi')}</div>`:`<div class="drow r4 one">${tile('dFin','08 · Final investment recommendation',tFinal(A_),'hi')}</div>`;
  $('#dash').innerHTML=top+r1+r2+r3+r4;$('#dash').classList.toggle('nogo',!T);
  $('#dMap1slot').appendChild($('#avMap1'));$('#dMap2slot').appendChild($('#map2'));drawMap2(A_);
  $$('#dash [data-h]').forEach(r=>r.onclick=()=>openHotel(+r.dataset.h));$('#pdfbtn').onclick=downloadPDF;
  renderFull(A_);fitTiles();
  if(MAP)setTimeout(()=>{MAP.invalidateSize();MAP.fitBounds(L.geoJSON(D.zones).getBounds(),{padding:[6,6]})},150);
};
renderFull=function(L){const el=$('#s10');if(!el)return;
  const strip=h=>h.replace(/<div class="avmapw"><h4>Map 1[\s\S]*?id="avMap2"><\/div><\/div>/,'');
  const gate=`<h3>Mandatory feasibility gate · ${L.gate.st}</h3><table class="avt"><thead><tr><th>Check</th><th>Result</th><th>Status</th><th>Basis</th></tr></thead><tbody>${L.gate.items.map(g=>`<tr><td>${g.k}</td><td>${g.v}</td><td>${g.st}</td><td>${esc(g.src)}</td></tr>`).join('')}</tbody></table>${L.gate.alt?`<p class="avnote">Compliant alternative tested: ${esc(L.gate.alt)}</p>`:''}`;
  const s1=renum(x4(L),1,'Physical & regulatory feasibility').replace(/(<div class="avsh">[\s\S]*?<\/div>)/,'$1'+gate);
  const parts=[renum(x1(L),0,'Executive recommendation').replace('<span>00</span>','<span>★</span>'),s1,renum(sec1(L),2,'Location & market demand'),renum(strip(x3(L)),3,'Competitive landscape & ADR benchmarking'),renum(x5(L),4,'Hotel classification & budget feasibility'),renum(x6(L),5,'Development recommendation & amenities'),L.T?renum(sec5(L),6,'Operating performance'):'',renum(x8(L),7,'Investment & break-even analysis'),renum(x9(L),8,'Final investment recommendation')];
  el.innerHTML=secWrap('s10','R','full feasibility report','Every chart, table and calculation behind the dashboard, in decision order: legal feasibility → market → budget → programme → finance → recommendation.',`<div class="fullrep">${parts.map(h=>`<section class="avs">${h}</section>`).join('')}</div>`);
  $$('#s10 [data-h]').forEach(r=>r.onclick=()=>openHotel(+r.dataset.h));
};
