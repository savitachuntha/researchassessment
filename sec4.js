'use strict';
function renderS04(){
  const T=[['phys','8.1 Physical benchmarking'],['regs','8.2 Statutory & regulatory'],['calc','9 Capacity calculator']];
  $('#s04').innerHTML=decSec('s04',`<div class="tabs" id="t4">${T.map(([k,l])=>`<button data-t="${k}" class="${S.tab4===k?'on':''}">${l}</button>`).join('')}</div><div id="t4b"></div>`);
  $$('#t4 button').forEach(b=>b.onclick=()=>{S.tab4=b.dataset.t;renderS04()});
  const f={phys:viewPhys,regs:viewRegs,calc:viewCalc}[S.tab4];$('#t4b').innerHTML=f();
  if(S.tab4==='calc')bindCalc();$$('#t4b [data-h]').forEach(r=>r.onclick=()=>openHotel(+r.dataset.h));
}
function dedupLand(hs){const seen=new Set(),out=[];hs.forEach(h=>{const l=h.dev.land;if(l==null)return;if(seen.has(l))return;seen.add(l);out.push(h)});return out}
function skyline(hs,extra){
  const items=hs.filter(h=>h.dev.h!=null).sort((a,b)=>a.dev.h-b.dev.h);
  const mx=Math.max(30,...items.map(h=>h.dev.h),...(extra||[]).map(e=>e.h));const W=Math.max(640,items.length*34+80),Hh=300,base=250,sc=(base-20)/mx;
  const defs=`<defs><pattern id="hat" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#E9E3D6"/><line x1="0" y1="0" x2="0" y2="5" stroke="#8A8F9B" stroke-width="1.4"/></pattern></defs>`;
  let g=[16,23,50,100,150,200].filter(v=>v<mx).map(v=>`<line x1="30" x2="${W}" y1="${base-v*sc}" y2="${base-v*sc}" stroke="${v===23?'#B03A2E':'#D9D2C2'}" stroke-dasharray="${v===23?'4 3':'2 3'}"/><text x="2" y="${base-v*sc+3}" font-size="9" fill="${v===23?'#B03A2E':'#8A8F9B'}">${v} m</text>`).join('');
  items.forEach((h,i)=>{const x=40+i*34,hh=h.dev.h*sc,pub=!/Estimate/.test(h.dev.h_basis||'');
    g+=`<rect x="${x}" y="${base-hh}" width="24" height="${hh}" fill="${pub?ZC[h.zone]:'url(#hat)'}" stroke="${ZC[h.zone]}" stroke-width="1.4"><title>${esc(h.name)} — ${fmt(h.dev.h,1)} m, ${h.dev.storeys??'?'} storeys (${esc(h.dev.h_basis)})</title></rect><text transform="translate(${x+15} ${base+8}) rotate(60)" font-size="9" fill="#4A5468">${esc(h.name.slice(0,22))}</text>`});
  (extra||[]).forEach((e,i)=>{const x=W-60-i*40,hh=e.h*sc;g+=`<rect x="${x}" y="${base-hh}" width="28" height="${hh}" fill="#C0392B" fill-opacity=".8"><title>${esc(e.t)}</title></rect><text x="${x+14}" y="${base-hh-4}" text-anchor="middle" font-size="9" fill="#C0392B">${esc(e.l)}</text>`});
  return `<div style="overflow:auto"><svg viewBox="0 0 ${W} ${Hh+50}" style="min-width:${W}px;width:100%;height:auto">${defs}${g}<line x1="30" x2="${W}" y1="${base}" y2="${base}" stroke="#14213D"/></svg></div><div class="legend"><span><i style="background:${ZC.Z3}"></i>Published height</span><span><i style="background:repeating-linear-gradient(45deg,#8A8F9B 0 1px,#E9E3D6 1px 4px)"></i>Estimate (storeys × 3.4 m)</span><span><i style="background:#C0392B"></i>Your scenario</span><span style="color:#B03A2E">- - 23 m high-rise threshold (MR 33)</span></div>`;
}
/* ---------- Physical development benchmarking (4 subsections) ---------- */
const PARCEL={ // evidence-based flags only (workbook notes / land basis); never inferred beyond the data
 22:{k:'shared',g:'estate',t:'Chao Phraya Estate: 57,072 m² is the whole estate (Capella + Four Seasons + 355 residences). Counted once; not hotel-only land.'},
 27:{k:'shared',g:'estate',t:'Chao Phraya Estate: 57,072 m² is the whole estate (Capella + Four Seasons + 355 residences). Counted once; not hotel-only land.'},
 24:{k:'shared',g:'avani',t:'Avani+ and Anantara carry an identical 32,920 m² (162 m apart): one shared estate or a duplicated parcel. Counted once; verify on the land register.'},
 32:{k:'shared',g:'avani',t:'Avani+ and Anantara carry an identical 32,920 m² (162 m apart): one shared estate or a duplicated parcel. Counted once; verify on the land register.'},
 21:{k:'mixed',t:'Three plots (8 rai Lhong 1919 + 3 rai Song Wat) of a wider heritage-destination project. Land and GFA may include non-hotel areas — verify.'},
 31:{k:'mixed',t:'Hotel is located within State Tower, a multi-use building. The recorded land is the tower plot, not necessarily hotel-only.'},
 33:{k:'mixed',t:'Hotel is in the ICS tower (listing: 27 floors), a shared building. Its share of the parcel is not separable — verify.'},
 30:{k:'verify',t:'8,660 m² is the disclosed title; the register screenshot shows only a 1,436 m² partial parcel. Disclosure retained.'}};
function parcelOf(h){return PARCEL[h.id]||null}
function landBasis(h){
  const s=h.dev.status||'',m=s.match(/Land corrected[^(]*\(([^)]*)\)/),b=m?m[1]:'';
  const cl=((s.match(/^(Confirmed|Published)[^:]*:\s*((?:(?!Land corrected|Storeys updated)[^;])*)/)||[])[2])||'';
  if(h.dev.land==null)return{t:'No land area found',c:'–'};
  if(/\bland\b/i.test(cl)||[22,27].includes(h.id))return{t:'Developer / listed-company disclosure',c:'H'};
  if(/LandsMaps/i.test(b))return{t:'Land register (LandsMaps screenshot)',c:'M'};
  if(/Prior table/i.test(b))return{t:'Earlier table — unverified',c:'L'};
  if(/Google Earth/i.test(b))return{t:'Google Earth estimate',c:'L'};
  return{t:'Basis not recorded',c:'L'};
}
const LC={H:['High','ok'],M:['Medium','warn'],L:['Low','bad'],'–':['n/a','']};
const lcTag=h=>{const b=landBasis(h),x=LC[b.c];return `<span class="tag ${x[1]}" title="${esc(b.t)}">${x[0]}</span>`};
const pubH=h=>h.dev.h!=null&&!/Estimate/.test(h.dev.h_basis||'');
function propEnv(){ // modelled envelope of the user's site
  const cs=capSummary(),P=cs.P,f=P.f2f;let H=[],A=[];
  cs.res.forEach(r=>{if(cs.mode!==2){if(r.c1.ach>0){H.push(r.c1.maxH);A.push(r.c1.ach)}}if(cs.mode!==1){if(r.c2.ach>0){H.push(r.c2.h);A.push(r.c2.ach)}}});
  const hLo=H.length?Math.min(...H):null,hHi=H.length?Math.max(...H):null;
  return{cs,P,hLo,hHi,sLo:hLo!=null?Math.round(hLo/f):null,sHi:hHi!=null?Math.round(hHi/f):null,aLo:cs.min,aHi:cs.max};
}
function keysRange(env,c){return[Math.floor(env.aLo/c.gpk),Math.floor(env.aHi/c.gpk)]}
function nearBars(rows,site){ // horizontal land-area comparison chart
  const mx=Math.max(site,...rows.map(r=>r.land))*1.05;
  const bar=(lab,v,col,note,bold)=>`<div class="row" title="${esc(note)}"><div class="lab" style="${bold?'font-weight:600;color:#B03A2E':''}">${esc(lab)}</div><div class="stk" style="width:100%;background:transparent"><span style="width:${v/mx*100}%;background:${col}"></span></div><div class="val">${fmt(v)}</div></div>`;
  const all=[{n:'Your site',land:site,c:'#C0392B',t:'Proposed site',b:1},...rows.map(r=>({n:r.name.slice(0,26),land:r.land,c:r.col,t:r.t,b:0}))].sort((a,b)=>b.land-a.land);
  return `<div class="bars" style="--lw:170px">${all.map(r=>bar(r.n,r.land,r.c,r.t,r.b)).join('')}</div>`;
}
function physCtx(){
  const hs=inScope(),env=propEnv(),C=activeConcept(),kr=keysRange(env,C);
  const flagged=h=>{const p=parcelOf(h);return p&&(p.k==='shared'||p.k==='mixed')};
  const clean=hs.filter(h=>h.dev.land!=null&&!flagged(h));
  const near=[...clean].sort((a,b)=>Math.abs(Math.log(a.dev.land/S.land))-Math.abs(Math.log(b.dev.land/S.land))).slice(0,3);
  const rp=clean.filter(h=>h.dev.land<=S.land).length/Math.max(clean.length,1);
  return{hs,env,C,kr,clean,near,rp,gf:hs.filter(h=>h.dev.gfa&&h.keys),fars:nn(hs.map(h=>h.far))};
}
function viewPhys(){
  const hs=inScope(),env=propEnv(),cs=env.cs,P=env.P;
  const C=activeConcept(),kr=keysRange(env,C);
  const flagged=h=>{const p=parcelOf(h);return p&&(p.k==='shared'||p.k==='mixed')};
  const withLand=hs.filter(h=>h.dev.land!=null);
  const clean=withLand.filter(h=>!flagged(h));                       // single-hotel parcels, counted once
  const cleanEx=clean.filter(isEx);                                  // existing only for market statistics
  const near=[...clean].sort((a,b)=>Math.abs(Math.log(a.dev.land/S.land))-Math.abs(Math.log(b.dev.land/S.land))).slice(0,3);
  const nearIds=new Set(near.map(h=>h.id));
  const sortKey=S.physSort||'near';
  const sorted=[...hs].sort((a,b)=>{
    if(sortKey==='land')return(b.dev.land??-1)-(a.dev.land??-1);
    if(sortKey==='h')return(b.dev.h??-1)-(a.dev.h??-1);
    if(sortKey==='zone')return a.zone.localeCompare(b.zone)||(b.dev.land??-1)-(a.dev.land??-1);
    const d=h=>h.dev.land==null?1e9:Math.abs(Math.log(h.dev.land/S.land));return d(a)-d(b)});
  const na='<span class="hint">n/a</span>';
  const MIN=8; // minimum n for any average / median shown
  const stat=(arr,lab)=>arr.length>=MIN?`<b>${fmt(median(arr))}</b>`:`<span class="hint">n=${arr.length} — too few</span>`;
  /* --- A: table --- */
  const rowH=h=>{const d=h.dev,p=parcelOf(h),dl=d.land!=null?(d.land/S.land-1):null;
    return `<tr ${hrow(h)} style="cursor:pointer;${nearIds.has(h.id)?'background:#FBF1D9':''}"><td>${nearIds.has(h.id)?'<b title="Closest land areas to your site" style="color:#B8892B">★</b> ':''}${esc(h.name)}${isEx(h)?'':' <span class="tag">Upcoming</span>'}</td><td>${ztag(h.zone)}</td>
    <td class="num">${d.land!=null?fmt(d.land):na}${p?` <span class="tag ${p.k==='verify'?'warn':'bad'}" title="${esc(p.t)}">${p.k==='shared'?'shared':p.k==='mixed'?'mixed-use':'verify'}</span>`:''}</td>
    <td class="num">${dl!=null?(dl>=0?'+':'')+fmt(dl*100)+'%':na}</td>
    <td class="num">${h.keys??na}</td><td class="num">${d.storeys??na}</td>
    <td class="num">${d.h!=null?fmt(d.h,0)+(pubH(h)?' <span class="tag ok">pub.</span>':' <span class="tag warn">est.</span>'):na}</td><td>${lcTag(h)}</td></tr>`};
  const propRow=`<tr style="background:#F7DEDA;font-weight:600"><td>▶ Your proposed site <span class="tag bad">modelled</span></td><td>${S.zone==='ALL'?'—':ztag(S.zone)}</td><td class="num">${fmt(S.land)}</td><td class="num">—</td><td class="num" style="white-space:nowrap">${kr[0]}–${kr[1]}</td><td class="num" style="white-space:nowrap">${env.sLo!=null?(env.sLo===env.sHi?env.sLo:env.sLo+'–'+env.sHi):'n/a'}</td><td class="num">${env.hLo!=null?fmt(env.hLo,0)+(env.hHi>env.hLo?'–'+fmt(env.hHi,0):''):'n/a'} <span class="tag bad">model</span></td><td><span class="tag">user input</span></td></tr>`;
  const nGood=clean.length;
  const A=`<h4 id="p1">1 · Existing hotel characteristics</h4>
  <div class="note">${hs.length} hotels in scope. Land area is available for <b>${withLand.length}</b>, keys for <b>${nn(hs.map(h=>h.keys)).length}</b>, storeys for <b>${nn(hs.map(h=>h.dev.storeys)).length}</b>. Published building height exists for only <b>${hs.filter(pubH).length}</b> (all other heights = storeys × 3.4 m, <b>estimated</b>). Unavailable is shown as “n/a”, never zero.</div>
  <div class="kpis"><div class="kpi"><div class="n">${stat(cleanEx.map(h=>h.dev.land))}</div><div class="l">Median land m²</div><div class="s">single-hotel parcels, existing, n=${cleanEx.length}</div></div>
  <div class="kpi"><div class="n">${stat(nn(hs.filter(isEx).map(h=>h.dev.storeys)))}</div><div class="l">Median storeys</div><div class="s">existing, n=${nn(hs.filter(isEx).map(h=>h.dev.storeys)).length}</div></div>
  <div class="kpi"><div class="n">${stat(nn(hs.filter(isEx).map(h=>h.keys)))}</div><div class="l">Median keys</div><div class="s">confirmed counts only, n=${nn(hs.filter(isEx).map(h=>h.keys)).length}</div></div>
  <div class="kpi"><div class="n">${near.length?fmt(near[0].dev.land):'—'}</div><div class="l">Closest land to your ${fmt(S.land)} m²</div><div class="s">${near.length?esc(near.map(h=>h.name.split(' ').slice(0,2).join(' ')).join(' · ')):'no parcel in scope'}</div></div></div>
  <div class="hint" style="margin:6px 0">★ = three single-hotel parcels closest to your site (shared and mixed-use parcels are excluded from the ranking). Click any row for the full profile: footprint, frontage, setback, GFA, sources and verification notes. Sort: <select onchange="S.physSort=this.value;renderS04()" style="font-size:12px;width:auto;padding:2px 6px;display:inline-block"><option value="near" ${sortKey==='near'?'selected':''}>closest land area</option><option value="land" ${sortKey==='land'?'selected':''}>land area</option><option value="h" ${sortKey==='h'?'selected':''}>height</option><option value="zone" ${sortKey==='zone'?'selected':''}>zone</option></select></div>
  <div class="tw"><table><thead><tr><th>Hotel</th><th>Zone</th><th class="num">Land m²</th><th class="num">vs your site</th><th class="num">Keys</th><th class="num">Storeys</th><th class="num">Height m</th><th>Land data confidence</th></tr></thead><tbody>${propRow}${sorted.map(rowH).join('')}</tbody></table></div>
  <div class="hint">Height: <span class="tag ok">pub.</span> published figure · <span class="tag warn">est.</span> storeys × 3.4 m. Land confidence: High = developer / listed-company disclosure · Medium = land-register screenshot · Low = unverified earlier table or Google Earth estimate.</div>
  <div class="grid g2" style="margin-top:12px"><div class="card"><h4 style="margin-top:0">Land area vs keys</h4>${scatter([...clean.filter(h=>h.keys!=null).map(h=>({x:h.dev.land,y:h.keys,c:ZC[h.zone],r:nearIds.has(h.id)?8:5,t:`${h.name}: ${fmt(h.dev.land)} m², ${h.keys} keys${isEx(h)?'':' (upcoming)'}`})),{x:S.land,y:(kr[0]+kr[1])/2,c:'#C0392B',r:9,t:`Your site: ${fmt(S.land)} m², ~${kr[0]}–${kr[1]} keys (${C.name}, modelled)`}],{xl:'Land area (m²)',yl:'Keys'})}<div class="hint">Single-hotel parcels only (n=${clean.filter(h=>h.keys!=null).length}). Red = your site at the mid-point of the modelled range.</div></div>
  <div class="card"><h4 style="margin-top:0">Land area — closest comparators</h4>${nearBars([...clean].sort((a,b)=>Math.abs(Math.log(a.dev.land/S.land))-Math.abs(Math.log(b.dev.land/S.land))).slice(0,9).map(h=>({name:h.name,land:h.dev.land,col:nearIds.has(h.id)?'#B8892B':ZC[h.zone],t:`${h.name}: ${fmt(h.dev.land)} m²`})),S.land)}<div class="hint">Nine single-hotel parcels nearest your site area; gold = top three.</div></div></div>
  <h4>Parcel check — shared, mixed-use and possibly duplicated land</h4>
  ${parcelCheck(hs)}`;
  /* --- B: efficiency --- */
  const gf=hs.filter(h=>h.dev.gfa&&h.keys);
  const Bk=clean.filter(h=>h.keys&&isEx(h)&&landBasis(h).c!=='L'); // land per key: existing, single parcel, not low-confidence
  const lpk=Bk.map(h=>h.dev.land/h.keys);
  const B=`<h4 id="p2">2 · Development efficiency</h4>
  <div class="note warn"><b>Published GFA exists for ${gf.length} of ${hs.length} hotels</b>${gf.length?` (${gf.map(h=>esc(h.name.split(',')[0])).join(', ')})`:''}. That is not enough for a reliable GFA-per-key or gross development ratio benchmark, so <b>no average is shown</b>. The two values are listed individually.</div>
  <div class="tw free"><table><thead><tr><th>Hotel</th><th class="num">Land m²</th><th class="num">Published GFA m²</th><th class="num">Keys</th><th class="num">GFA / key m²</th><th class="num">Gross dev. ratio</th><th>Caveat</th></tr></thead><tbody>
  ${gf.map(h=>`<tr ${hrow(h)}><td>${esc(h.name)}${isEx(h)?'':' <span class="tag">Upcoming</span>'}</td><td class="num">${fmt(h.dev.land)}</td><td class="num">${fmt(h.dev.gfa)}</td><td class="num">${h.keys}</td><td class="num">${fmt(h.dev.gfa/h.keys)}</td><td class="num">${fmt(h.dev.gdr,2)}</td><td class="hint">${h.id===30?'Built area may include parking / back-of-house; 1984 building':'Wider heritage-destination project: GFA may include non-hotel areas'}</td></tr>`).join('')}
  <tr style="background:#F7DEDA"><td><b>▶ Your site (model)</b> <span class="tag bad">modelled</span></td><td class="num">${fmt(S.land)}</td><td class="num">${fmt(env.aLo)}${env.aHi>env.aLo?'–'+fmt(env.aHi):''}</td><td class="num">${kr[0]}–${kr[1]}</td><td class="num">${C.gpk}</td><td class="num">${fmt(env.aLo/S.land,2)}${env.aHi>env.aLo?'–'+fmt(env.aHi/S.land,2):''}</td><td class="hint">Area = FAR-counted, achievable under the setback/height model; GFA/key = ${esc(C.name)} assumption, not a benchmark</td></tr></tbody></table></div>
  <div class="hint"><b>Gross development ratio</b> = published built area ÷ land. It is <b>not</b> statutory FAR: built area can include parking and back-of-house that FAR excludes. Statutory FAR is in subsection 3.</div>
  <div class="grid g2"><div class="card"><h4 style="margin-top:0">Land per key (derived indicator)</h4>${lpk.length>=MIN?`<div class="kpi" style="border:0;padding:0"><div class="n">${fmt(median(lpk))} m²</div><div class="l">median land ÷ keys</div><div class="s">interquartile ${fmt(quant(lpk,.25))}–${fmt(quant(lpk,.75))} m² · n=${lpk.length}</div></div>`:`<div class="hint">n=${lpk.length}: too few for a benchmark.</div>`}<div class="hint">Existing, single-hotel parcels with Medium/High land confidence. A derived ratio, not a published one. Your site: ${fmt(S.land/Math.max(kr[1],1))}–${fmt(S.land/Math.max(kr[0],1))} m² per key at ${esc(C.name)}.</div></div>
  <div class="card"><h4 style="margin-top:0">What can and cannot be benchmarked</h4><table class="mini"><tbody><tr><td>Land area</td><td>${withLand.length} of ${hs.length} — usable (confidence varies)</td></tr><tr><td>Keys</td><td>${nn(hs.map(h=>h.keys)).length} of ${hs.length} confirmed</td></tr><tr><td>Published GFA</td><td>${gf.length} of ${hs.length} — <b>insufficient</b></td></tr><tr><td>Footprint / frontage</td><td>${hs.filter(h=>h.dev.footprint!=null).length} / ${hs.filter(h=>h.dev.frontage!=null).length} — in hotel profiles</td></tr><tr><td>Riverbank setback</td><td>${hs.filter(h=>h.dev.setback!=null).length} published — in hotel profiles</td></tr></tbody></table></div></div>`;
  /* --- C: statutory --- */
  const fars=nn(hs.map(h=>h.far)),osrs=nn(hs.map(h=>h.osr));
  const plots=Object.entries(hs.reduce((m,h)=>{if(h.far!=null){const k=h.zplot+'|'+h.far+'|'+h.osr;m[k]=(m[k]||0)+1}return m},{})).map(([k,n])=>{const[p,f,o]=k.split('|');return{p,f:+f,o:+o,n}}).sort((a,b)=>b.f-a.f);
  const zr=D.zreg,zrow=name=>zr.find(r=>r[0]===name);
  const zset=scopeZ();
  const zl=(name,cap)=>{const r=zrow(name);return r?`<tr><td>${cap}</td>${zset.map(z=>`<td>${esc(r[ZONES.indexOf(z)+1])}</td>`).join('')}</tr>`:''};
  const C3=`<h4 id="p3">3 · Statutory regulations</h4>
  <div class="note bad"><b>Z1–Z4 are market zones, not statutory districts.</b> Statutory FAR / OSR are read from the BMA plot at each hotel and are <b>parcel-specific</b>; your site’s own plot is not known here. Plot readings were taken by eye — verify on the official BMA map.</div>
  <div class="kpis"><div class="kpi"><div class="n">${fars.length?Math.min(...fars)+'–'+Math.max(...fars):'n/a'}</div><div class="l">Statutory FAR at plots in scope</div><div class="s">n=${fars.length} hotels with a read plot</div></div>
  <div class="kpi"><div class="n">${osrs.length?Math.min(...osrs)+'–'+Math.max(...osrs)+'%':'n/a'}</div><div class="l">OSR at those plots</div></div>
  <div class="kpi"><div class="n">${P.s} m</div><div class="l">Riverbank no-build setback</div><div class="s">MR 55 cl. 42 · national rule</div></div>
  <div class="kpi"><div class="n">${P.h1} / ${P.h2} m</div><div class="l">BMA riverbank height bands</div><div class="s">≤${P.h1===8?8:P.h1} m to ${P.band1} m · ≤${P.h2} m to ${P.band2} m — partly verified</div></div></div>
  <div class="note ${fars.length&&S.far>Math.max(...fars)?'warn':''}">Your input is <b>FAR ${S.far}</b> (a user-defined planning input). ${fars.length?(S.far>Math.max(...fars)?`It is <b>above every sampled plot</b> in scope (max ${Math.max(...fars)}) — check the parcel’s zoning and any bonus provisions.`:S.far<Math.min(...fars)?`It is below every sampled plot (min ${Math.min(...fars)}).`:`It sits inside the sampled range ${Math.min(...fars)}–${Math.max(...fars)}, but this does not confirm your parcel’s entitlement.`):'No FAR could be read for hotels in scope.'}</div>
  <div class="grid g2"><div class="tw free"><table><thead><tr><th>BMA plot at hotels in scope</th><th class="num">FAR</th><th class="num">OSR %</th><th class="num">Hotels</th></tr></thead><tbody>${plots.map(p=>`<tr><td>${esc(p.p)}</td><td class="num">${p.f}</td><td class="num">${p.o}</td><td class="num">${p.n}</td></tr>`).join('')||'<tr><td colspan="4" class="hint">none read</td></tr>'}</tbody></table></div>
  <div class="tw free"><table><thead><tr><th>Constraint</th>${zset.map(z=>`<th>${ztag(z)}</th>`).join('')}</tr></thead><tbody>${zl('Riverbank setback (MR 55 cl. 42)','Setback')}${zl('BMA riverbank height bands','Height bands')}${zl('Heritage / conservation height controls','Heritage')}${zl('High-rise / extra-large rules (MR 33)','High-rise')}${zl('EIA (ONEP)','EIA')}</tbody></table></div></div>
  <div class="hint">Full rule register, sources and the setback/height section diagram are in tab <b>8.2 Statutory &amp; regulatory</b>. Gross development ratios in subsection 2 are not comparable with these statutory FAR values.</div>`;
  /* --- D: proposed --- */
  const mm=(a,b,f=0)=>a==null?'n/a':(a===b?fmt(a,f):fmt(a,f)+'–'+fmt(b,f));
  const rp=clean.filter(h=>h.dev.land<=S.land).length/Math.max(clean.length,1);
  const hp=nn(hs.filter(isEx).map(h=>h.dev.h));
  const D4=`<h4 id="p4">4 · Proposed development (your inputs)</h4>
  <div class="kpis"><div class="kpi"><div class="n">${fmt(S.land)}</div><div class="l">Land m² · ${fmt(S.land/1600,2)} rai</div><div class="s">larger than ${pct(rp)} of ${clean.length} single-hotel parcels</div></div>
  <div class="kpi"><div class="n">${S.far}</div><div class="l">FAR (your input)</div><div class="s">theoretical ${fmt(cs.theo)} m²</div></div>
  <div class="kpi"><div class="n">${mm(env.aLo,env.aHi)}</div><div class="l">Modelled buildable m²</div><div class="s">${pct(env.aLo/cs.theo)}–${pct(env.aHi/cs.theo)} of theoretical</div></div>
  <div class="kpi"><div class="n">${env.hLo!=null?mm(env.hLo,env.hHi)+' m':'n/a'}</div><div class="l">Modelled envelope height</div><div class="s">${env.sLo!=null?mm(env.sLo,env.sHi)+' storeys @ '+P.f2f+' m':''}${env.hHi>23?' · above 23 m high-rise threshold':''}</div></div>
  <div class="kpi"><div class="n">${kr[0]}–${kr[1]}</div><div class="l">Indicative keys</div><div class="s">${esc(C.name)} @ ${C.gpk} m²/key</div></div></div>
  <div class="grid g2"><div class="card"><h4 style="margin-top:0">Height vs existing hotels</h4>${skyline(hs,env.hHi!=null?[{h:env.hHi,l:'You',t:`Modelled envelope up to ${fmt(env.hHi,1)} m`}]:[])}</div>
  <div class="card"><h4 style="margin-top:0">Indicative capacity by concept</h4><div class="tw free"><table><thead><tr><th>Concept</th><th class="num">m²/key</th><th class="num">Keys</th></tr></thead><tbody>${CONCEPTS.map(c=>{const k=keysRange(env,c);return `<tr style="${c.id===C.id?'background:#F1ECE0;font-weight:600':''}"><td>${esc(c.name)}${c.id===C.id?' ◀':''}</td><td class="num">${c.gpk}</td><td class="num">${mm(k[0],k[1])}</td></tr>`}).join('')}</tbody></table></div><div class="hint">Keys = modelled buildable area ÷ GFA per key (workbook section D assumption). Confirmed key counts of existing hotels in scope: median ${nn(hs.filter(isEx).map(h=>h.keys)).length>=MIN?fmt(median(nn(hs.filter(isEx).map(h=>h.keys)))):'n/a'}.</div></div></div>
  <div class="hint">${hp.length?`Estimated heights of existing hotels in scope: ${fmt(Math.min(...hp))}–${fmt(Math.max(...hp))} m (${hp.length} hotels; one published).`:''} Envelope assumes setbacks, riverbank height bands and OSR from tab 8.2 and the inputs on the brief; it is a massing test, not a design.</div>`;
  /* --- implications --- */
  const nm=near.map(h=>`${h.name.split(',')[0]} (${fmt(h.dev.land)} m²)`).join(', ');
  const imp=`<h4>Implications for the proposed hotel</h4><ul class="rl" style="font-size:14px;line-height:1.6">
  <li><b>Scale:</b> your ${fmt(S.land)} m² site is ${rp>=.5?'larger':'smaller'} than ${pct(rp>=.5?rp:1-rp)} of single-hotel parcels in scope; the closest comparators are ${nm||'not available'}. At ${esc(C.name)} it supports about ${kr[0]}–${kr[1]} keys.</li>
  <li><b>Envelope:</b> the modelled height is ${env.hLo!=null?mm(env.hLo,env.hHi)+' m (~'+mm(env.sLo,env.sHi)+' storeys)':'not achievable'}${env.hHi>23?', so MR 33 high-rise rules and EIA are likely to apply':''}. Your FAR ${S.far} is a planning input, not a verified entitlement — compare it with the parcel’s BMA plot (${fars.length?Math.min(...fars)+'–'+Math.max(...fars)+' at plots in scope':'not read'}).</li>
  <li><b>Evidence limit:</b> published GFA exists for ${gf.length} hotel(s) only, so there is <b>no reliable GFA-per-key or gross-ratio benchmark</b>; capacity rests on model assumptions, and heights of peers are estimates. Verify parcel boundary, FAR/OSR, setbacks and GFA with the land register and BMA before committing to a key count.</li></ul>`;
  return `<div class="rnav"><a href="#p1" onclick="document.getElementById('p1').scrollIntoView({behavior:'smooth'});return false">1 Existing hotels</a><a href="#p2" onclick="document.getElementById('p2').scrollIntoView({behavior:'smooth'});return false">2 Efficiency</a><a href="#p3" onclick="document.getElementById('p3').scrollIntoView({behavior:'smooth'});return false">3 Statutory</a><a href="#p4" onclick="document.getElementById('p4').scrollIntoView({behavior:'smooth'});return false">4 Proposed</a></div>${A}${B}${C3}${D4}${imp}`;
}
function parcelCheck(hs){
  const ids=new Set(hs.map(h=>h.id)),est=[22,27].filter(i=>ids.has(i)),av=[24,32].filter(i=>ids.has(i));
  const mixed=[21,31,33,30].filter(i=>ids.has(i));
  const lat=h=>h.geo.lat,lng=h=>h.geo.lng;const dm=(a,b)=>Math.hypot((lat(a)-lat(b))*111000,(lng(a)-lng(b))*111000*Math.cos(lat(a)*Math.PI/180));
  const big=hs.filter(h=>h.dev.land>=3000&&h.geo&&h.geo.lat!=null);const adj=[];
  big.forEach((a,i)=>big.slice(i+1).forEach(b=>{const d=dm(a,b);if(d<150&&!(PARCEL[a.id]&&PARCEL[a.id].g&&PARCEL[a.id].g===(PARCEL[b.id]||{}).g))adj.push([a,b,d])}));
  const it=(ls,k)=>ls.map(i=>`<li><b>${esc(byId[i].name.split(',')[0])}</b> — ${esc(PARCEL[i].t)}</li>`).join('');
  const sum=(g)=>{const hh=[22,27,24,32].filter(i=>PARCEL[i].g===g&&ids.has(i));return hh.length?fmt(byId[hh[0]].dev.land):null};
  return `<div class="grid g2"><div class="card"><h4 style="margin-top:0">Counted once</h4><ul class="rl" style="font-size:12.5px">${est.length?`<li><b>Chao Phraya Estate</b> (${est.map(i=>esc(byId[i].name.split(' ')[0])).join(' + ')}): ${sum('estate')} m² is the whole estate incl. 355 residences — counted <b>once</b>, excluded from per-hotel land statistics and the closest-parcel ranking.</li>`:''}${av.length===2?`<li><b>Avani+ / Anantara</b>: identical ${sum('avani')} m² recorded for both — treated as one parcel, excluded from statistics until verified.</li>`:av.length?`<li>${esc(byId[av[0]].name)}: ${sum('avani')} m² shared with a hotel outside this zone scope — excluded from statistics.</li>`:''}${!est.length&&!av.length?'<li class="hint">No shared estate land in the selected scope.</li>':''}</ul></div>
  <div class="card"><h4 style="margin-top:0">Mixed-use / partial parcels</h4><ul class="rl" style="font-size:12.5px">${it(mixed)||'<li class="hint">None in the selected scope.</li>'}</ul></div></div>
  <div class="hint" style="margin-top:6px"><b>Proximity check (automatic):</b> ${adj.length?'large parcels (≥ 3,000 m²) less than 150 m apart that are not already known to be shared — confirm their boundaries do not overlap: '+adj.map(([a,b,d])=>`${esc(a.name.split(',')[0])} × ${esc(b.name.split(',')[0])} (${Math.round(d)} m)`).join('; ')+'.':'no further adjacent large parcels in the selected scope.'} Duplicate land values are otherwise absent; the check uses map coordinates and recorded areas only.</div>`;
}
function viewRegs(){
  const hs=inScope(),zset=scopeZ();const P=capParams();
  const plots=Object.entries(cnt(hs,h=>h.zplot+' · '+h.zcolor_lu.split(' – ')[0]+(h.far!=null?` · FAR ${h.far} / OSR ${h.osr}%`:' · no FAR/OSR (government)'))).sort((a,b)=>b[1]-a[1]);
  const fars=nn(hs.map(h=>h.far));const maxF=Math.max(...fars),minF=Math.min(...fars);
  const zr=D.zreg;
  return `<div class="note bad"><b>Z1–Z4 are market zones, not statutory zoning districts.</b> Regulations read at existing hotel plots do not automatically apply to your parcel. Every rule below carries its verification status and original source; statutory limits follow legal boundaries and must be verified for the actual parcel.</div>
  <h4>Riverbank setback &amp; height envelope — section (driven by your inputs)</h4><div class="massing" style="padding:10px">${sectionSVG(P)}</div>
  <h4>Rules used in the model</h4><div class="tw free"><table><thead><tr><th>Rule</th><th>Requirement</th><th>Used in model as</th><th>Verification</th><th>Source</th></tr></thead><tbody>${D.regs.slice(1).map(r=>`<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${badge(r[3])}</td><td>${(r[4]||'').split(' | ').map(u=>/^https?:/.test(u.trim())?`<a href="${esc(u.trim())}" target="_blank" rel="noopener">source ↗</a>`:esc(u)).join('<br>')}</td></tr>`).join('')}</tbody></table></div>
  <h4>Cross-zone regulatory comparison</h4><div class="tw free"><table><thead><tr><th>Constraint</th>${ZONES.map(z=>`<th style="${zset.includes(z)?'':'opacity:.45'}">${ztag(z)}</th>`).join('')}<th>Differs by zone?</th></tr></thead><tbody>${zr.slice(1).map(r=>`<tr><td><b>${esc(r[0])}</b></td>${[1,2,3,4].map(i=>`<td style="${zset.includes(ZONES[i-1])?'':'opacity:.45'}">${esc(r[i])}</td>`).join('')}<td>${esc(r[5])}</td></tr>`).join('')}</tbody></table></div>
  <h4>BMA land-use plots at hotels in scope (Comprehensive Plan B.E. 2556)</h4><div class="note">${plots.map(([k,v])=>`${esc(k)} — ${v} hotel(s)`).join('<br>')}</div>
  ${isFinite(maxF)?`<div class="note ${S.far>maxF?'warn':''}">Statutory FAR at sampled plots in scope: ${minF}–${maxF}. Your brief assumes FAR ${S.far}${S.far>maxF?' — <b>above every sampled plot</b>; check the actual parcel’s zoning and any bonus provisions':''}. Plot readings were taken by eye from the BMA map and flagged “verify” where near a boundary.</div>`:''}
  <details><summary>BMA FAR / OSR table by land-use zone (plan 2556)</summary><div class="tw free"><table><thead><tr><th>Zone</th><th>Colour / land use</th><th class="num">FAR</th><th class="num">OSR %</th></tr></thead><tbody>${D.zoningRules.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td class="num">${r[3]??'N/A'}</td><td class="num">${r[4]??'N/A'}</td></tr>`).join('')}</tbody></table></div></details>
  <h4>Hotel-by-hotel regulatory register (selected scope)</h4><div class="tw"><table><thead><tr><th>Hotel</th><th>BMA plot</th><th class="num">FAR/OSR</th><th class="num">Dist. to bank m</th><th>Riverbank height control</th><th>Heritage / area</th><th>Verification</th></tr></thead><tbody>${hs.map(h=>`<tr ${hrow(h)}><td>${esc(h.name)}</td><td>${esc(h.zplot)}</td><td class="num">${h.far!=null?h.far+' / '+h.osr+'%':'N/A'}</td><td class="num">${h.dev.site_dist??'n/a'}</td><td>${esc(h.dev.height_ctrl)}</td><td>${esc(h.dev.heritage)}</td><td>${badge(/Verify/.test(h.zcheck||'')?'Verify – near boundary':'Clear – inside plot (by eye)')}</td></tr>`).join('')}</tbody></table></div>
  <div class="note">Heritage: ${zset.includes('Z2')?'10 sampled Z2 hotels sit in a ศ. Thai-culture conservation zone (16 m limit in Inner Rattanakosin; Fine Arts Department review) — a key constraint on any Z2 massing.':'No sampled hotel in this scope sits in a ศ. conservation zone — still check the parcel.'} EIA: hotels ≥ 80 rooms or ≥ 4,000 m² require an EIA (ONEP) — triggered by every scenario above 4,000 m².</div>`;
}
function sectionSVG(P,res,kase){
  const W=760,H=250,dmax=Math.max(70,(res?res.cfg.D:70)),x0=34,sx=(W-x0-10)/dmax,base=200;
  const mh=Math.max(40,res?(kase===2?res.c2.h:res.c1.maxH)+8:40),sy=(base-18)/mh;
  const X=d=>x0+d*sx,Y=h=>base-h*sy;
  let g=`<rect x="0" y="${base}" width="${W}" height="${H-base}" fill="#E9E3D6"/><rect x="0" y="${Y(0)-2}" width="${x0}" height="${H-Y(0)+2}" fill="#B9D0E3"/><text x="3" y="${base+22}" font-size="10" fill="#2c4d78">river</text>`;
  g+=`<rect x="${X(0)}" y="${Y(mh)}" width="${P.s*sx}" height="${mh*sy}" fill="#B03A2E" fill-opacity=".12"/><text x="${X(0)+2}" y="${Y(mh)+11}" font-size="9" fill="#B03A2E">no build 0–${P.s} m</text>`;
  g+=`<line x1="${X(P.band1)}" x2="${X(P.band1)}" y1="${Y(mh)}" y2="${base}" stroke="#8A8F9B" stroke-dasharray="3 3"/><line x1="${X(P.band2)}" x2="${X(P.band2)}" y1="${Y(mh)}" y2="${base}" stroke="#8A8F9B" stroke-dasharray="3 3"/>`;
  g+=`<line x1="${X(P.s)}" x2="${X(P.band1)}" y1="${Y(P.h1)}" y2="${Y(P.h1)}" stroke="#C0392B" stroke-width="2"/><line x1="${X(P.band1)}" x2="${X(P.band2)}" y1="${Y(P.h2)}" y2="${Y(P.h2)}" stroke="#C0392B" stroke-width="2"/>`;
  g+=`<text x="${X(P.s)+2}" y="${Y(P.h1)-4}" font-size="9" fill="#C0392B">≤ ${P.h1} m (${P.s}–${P.band1} m)</text><text x="${X(P.band1)+2}" y="${Y(P.h2)-4}" font-size="9" fill="#C0392B">≤ ${P.h2} m (${P.band1}–${P.band2} m)</text><text x="${X(P.band2)+4}" y="${Y(mh)+11}" font-size="9" fill="#4A5468">beyond ${P.band2} m: no riverbank height band (tower possible)</text>`;
  for(let d=0;d<=dmax;d+=10)g+=`<text x="${X(d)}" y="${base+12}" font-size="9" fill="#6b7280" text-anchor="middle">${d}</text>`;
  g+=`<text x="${W-6}" y="${H-3}" font-size="10" text-anchor="end" fill="#4A5468">distance from riverbank (m) — BMA bands “where the ordinance covers the stretch” (partly verified)</text>`;
  if(res){const D=res.cfg.D,f=P.f2f;g+=`<rect x="${X(D-P.p)}" y="${Y(mh)}" width="${P.p*sx}" height="${mh*sy}" fill="#8A8F9B" fill-opacity=".18"/>`;
    if(kase===2){if(res.c2.plate2>0)g+=`<rect x="${X(P.s)}" y="${Y(res.c2.h)}" width="${(D-P.s-P.p)*sx}" height="${res.c2.h*sy}" fill="#14213D" fill-opacity=".78"><title>Case 2 block ${res.c2.need} storeys, ${fmt(res.c2.h,1)} m</title></rect>`}
    else{const c=res.c1;if(c.fp1>0)g+=`<rect x="${X(P.s)}" y="${Y(c.st1*f)}" width="${(P.band1-P.s)*sx}" height="${c.st1*f*sy}" fill="#5C7BA6" fill-opacity=".85"/>`;
      if(c.fp2>0)g+=`<rect x="${X(P.band1)}" y="${Y(c.st2*f)}" width="${(Math.min(P.band2,res.cfg.D-P.p)-P.band1)*sx}" height="${c.st2*f*sy}" fill="#5C7BA6" fill-opacity=".85"/>`;
      if(c.viable&&c.tSt>0)g+=`<rect x="${X(P.band2)}" y="${Y(c.tH)}" width="${c.tDepth*sx}" height="${c.tH*sy}" fill="#14213D" fill-opacity=".85"><title>Tower ${c.tSt} storeys, ${fmt(c.tH,1)} m</title></rect><text x="${X(P.band2)+3}" y="${Y(c.tH)-4}" font-size="10" fill="#14213D">tower ${c.tSt} st · ${fmt(c.tH,1)} m</text>`}
  }
  if(S.adv.height&&+S.adv.height>0)g+=`<line x1="${x0}" x2="${W}" y1="${Y(+S.adv.height)}" y2="${Y(+S.adv.height)}" stroke="#B7791F" stroke-dasharray="6 3"/><text x="${W-4}" y="${Y(+S.adv.height)-3}" text-anchor="end" font-size="9" fill="#B7791F">your height limit ${S.adv.height} m</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">${g}</svg>`;
}
function planSVG(res,P,kase){
  const{W,D}=res.cfg;const w=420,sc=Math.min(w/D,150/W),h=W*sc;const X=d=>10+d*sc,Y=y=>10+y*sc;let g='';
  g+=`<rect x="${X(0)}" y="${Y(0)}" width="${D*sc}" height="${h}" fill="#fff" stroke="#14213D"/>`;
  g+=`<rect x="${X(0)}" y="${Y(0)}" width="${P.s*sc}" height="${h}" fill="#B03A2E" fill-opacity=".18"/><rect x="${X(D-P.p)}" y="${Y(0)}" width="${P.p*sc}" height="${h}" fill="#8A8F9B" fill-opacity=".2"/><rect x="${X(P.s)}" y="${Y(0)}" width="${(D-P.s-P.p)*sc}" height="${P.p*sc}" fill="#8A8F9B" fill-opacity=".2"/><rect x="${X(P.s)}" y="${Y(W-P.p)}" width="${(D-P.s-P.p)*sc}" height="${P.p*sc}" fill="#8A8F9B" fill-opacity=".2"/>`;
  const bw=res.c1.bw*sc,by=Y(P.p);
  if(kase===2){const dd=D-P.s-P.p;g+=`<rect x="${X(P.s)}" y="${by}" width="${dd*sc}" height="${bw}" fill="#14213D" fill-opacity=".75"/>`}
  else{const c=res.c1;if(c.fp1>0)g+=`<rect x="${X(P.s)}" y="${by}" width="${(P.band1-P.s)*sc}" height="${bw}" fill="#5C7BA6"/>`;if(c.fp2>0)g+=`<rect x="${X(P.band1)}" y="${by}" width="${(Math.min(P.band2,D-P.p)-P.band1)*sc}" height="${bw}" fill="#7f9cc3"/>`;if(c.viable)g+=`<rect x="${X(P.band2)}" y="${by}" width="${c.tDepth*sc}" height="${bw}" fill="#14213D"/>`}
  g+=`<text x="${X(0)}" y="${Y(W)+14}" font-size="10" fill="#4A5468">← river · site ${fmt(W,0)} × ${fmt(D,0)} m · rear / side 6 m fire road + setback (grey)</text>`;
  return `<svg viewBox="0 0 ${w+20} ${h+30}" style="width:100%;height:auto">${g}</svg>`;
}
