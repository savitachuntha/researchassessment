'use strict';
/* ===== A3 — Research & analytical workflow (supplementary documentation; no analytical logic here) ===== */
const A3IMG='a3/'; // screenshots are served from this folder once uploaded
const A3G={
 s1:[['s1-01-inventory-export.png','Raw hotel listing exports (Google Maps)','Source listings before de-duplication and screening'],['s1-02-screening-sheet.png','Inventory screening sheet','105 hotels screened: 47 inside zones, 58 excluded with reason']],
 s2:[['s2-01-workbook-overview.png','Workbook structure — 11 worksheets','Tab list of the working file'],['s2-02-riverside-hotels.png','Riverside Hotels master sheet','47 hotels: class, keys, rates, targets, development fields'],['s2-03-room-types.png','Room Types — 288 records','Room type, size and category per hotel'],['s2-04-adr-revpar-season.png','ADR & RevPAR and Season Prices','Adopted ADR, source type and seasonal price evidence'],['s2-05-benchmarking.png','Hotel Development Benchmarking','Land area, GFA, storeys, height, zoning plot per hotel']],
 s3:[['s3-01-qgis-hotels.png','QGIS project — hotel points','Geolocated hotels over the river basemap'],['s3-02-qgis-zones.png','QGIS — zone polygons','Four analytical zones (buffered convex hulls)'],['s3-03-qgis-constraints.png','QGIS — zoning and riverbank layers','Land-use zoning, riverbank bands and access'],['s3-04-attribute-table.png','QGIS attribute table','hotel_id and zone fields used to join the workbook']],
 s4:[['s4-01-capacity-sheet.png','Capacity calculation (workbook sections C–D)','Site configurations, setbacks, envelope and keys'],['s4-02-concept-benchmarks.png','Concept and GFA-per-key benchmarks','Planning ratios behind capacity by concept']]
};
function a3Fig(g,i,k){const [f,t,c]=A3G[g][i];const id=g+'-'+i;
  return `<figure class="a3f" data-a3="${id}" tabindex="0" role="button" aria-label="Open ${esc(t)}"><div class="a3fr"><img src="${A3IMG}${f}" alt="${esc(t)}" loading="lazy" onerror="this.remove()"><div class="a3ph"><b>Image placeholder</b><span>Screenshot to be uploaded</span><code>${A3IMG}${f}</code></div></div><figcaption><b>${esc(t)}</b><span>${esc(c)}</span></figcaption></figure>`}
function a3Gallery(g){const n=A3G[g].length;
  return `<details class="deep a3gal"><summary><b>Working screenshots</b> <span class="hint">— ${n} slot${n>1?'s':''}, placeholders until uploaded</span></summary><div class="a3grid">${A3G[g].map((_,i)=>a3Fig(g,i)).join('')}</div></details>`}
const a3Row=(t,x)=>`<li>${tg(t)}<span>${x}</span></li>`;
function a3Stage(no,title,lead,kp,bul,g,extra){
  return `<article class="a3s" id="a3-${no}"><div class="a3h"><div class="a3n">${no}</div><div><h3>${title}</h3><p class="a3lead">${lead}</p></div></div>
  <div class="kpis tight">${kp.map(k=>`<div class="kpi"><div class="n">${k[0]}</div><div class="l">${k[1]}</div>${k[2]?`<div class="s">${k[2]}</div>`:''}</div>`).join('')}</div>
  <ul class="a3b">${bul.join('')}</ul>${extra||''}${g?a3Gallery(g):''}</article>`}
function renderS08(){
  const ex=exist(HS),up=HS.filter(h=>!isEx(h)),nOut=D.outside.length,nIn=HS.length,rooms=D.rooms.length;
  const zc=ZONES.map(z=>`${z} ${ex.filter(h=>h.zone===z).length}${HS.filter(h=>h.zone===z&&!isEx(h)).length?'+'+HS.filter(h=>h.zone===z&&!isEx(h)).length:''}`).join(' · ');
  const kinds=ex.reduce((a,h)=>{const k=adrKindOf(h);a[k]=(a[k]||0)+1;return a},{}),q=cnt(HS,h=>h.geo.quality);
  const cs=capSummary();
  const flow=[['01','Data collection',`${nIn+nOut} hotels screened`],['02','Excel database',`11 sheets · ${rooms} room records`],['03','GIS & spatial',`${nIn} geolocated · 4 zones`],['04','Modelling',`land × FAR → keys → concept`],['05','Interactive tool',`inputs → recommendation`]];
  const strip=`<ol class="a3flow">${flow.map((f,i)=>`<li><a href="#a3-${f[0]}" onclick="document.getElementById('a3-${f[0]}').scrollIntoView({behavior:'smooth'});return false"><b>${f[0]}</b><span>${f[1]}</span><em>${f[2]}</em></a></li>`).join('')}</ol>`;
  const legend=`<div class="a3leg"><span>${tg('R')} collected from the workbook, GeoJSON or a cited source</span><span>${tg('A')} planning assumption or judgement</span><span>${tg('M')} model output calculated from the inputs</span></div>`;
  const s1=a3Stage('01','Data collection','From a broad hotel inventory to a verified study set.',
   [[nIn+nOut,'Hotels in initial inventory',`${nIn} in zones + ${nOut} excluded`],[nIn,'Hotels inside Z1–Z4',zc+' (existing + upcoming)'],[nOut,'Excluded hotels','each with a recorded reason']],
   [a3Row('R',`Hotel inventory screened against the four riverside zones; the ${nOut} hotels outside them are listed with the reason (appendix A2).`),
    a3Row('R','Collected per hotel: classification, room count, published nightly rates, amenities, target markets, development parameters (land, GFA, storeys, height) and future supply.'),
    a3Row('R',`${ex.length} existing and ${up.length} upcoming hotels; upcoming hotels stay out of market averages.`)],'s1');
  const s2=a3Stage('02','Excel database & working process','One workbook is the authoritative record for every hotel and room type.',
   [[nIn,'Hotels in the database'],[11,'Worksheets'],[rooms,'Room-type records']],
   [a3Row('R',`Data cleaning and cross-referencing: duplicates and non-hotels removed, hotels classified, room counts and rates checked against sources. Adopted ADR: ${kinds.Reported||0} reported, ${kinds.Implied||0} implied, ${kinds.Estimated||0} estimated.`),
    a3Row('R','Analysis sheets: competitive benchmarking, room pricing, ADR & RevPAR, seasonality, amenities, zone profiles, zoning rules and development benchmarking.'),
    a3Row('R','Unconfirmed values stay empty (null, never zero) and unconfirmed room counts are excluded from supply sums.')],'s2',
   `<details class="a3tabs"><summary class="hint">The 11 worksheets</summary><div class="a3chips">${['Riverside Hotels','Zone Profiles','Hotel Development Benchmarking','Amenities','Room Types','ADR & RevPAR','Season Prices','Website Data','Outside Zones','Zoning Rules 2556','Notes'].map(x=>`<span>${x}</span>`).join('')}</div></details>`);
  const s3=a3Stage('03','GIS & spatial analysis','Every hotel is placed on the map and tested against the river and the rules.',
   [[nIn,'Hotels geolocated','QGIS points, coordinate quality graded'],[4,'Analytical riverside zones','Z1–Z4'],[D.zoningRules.length,'Zoning classes recorded','BMA colour plan 2556']],
   [a3Row('R',`Hotel points mapped in QGIS and exported as GeoJSON. Coordinate quality: ${Object.entries(q).map(([k,v])=>v+' '+k.toLowerCase()).join(', ')}.`),
    a3Row('M','Four market zones drawn as 200 m buffered convex hulls of each zone’s hotels — indicative analytical envelopes, not statutory zoning.'),
    a3Row('R','Land-use zoning, accessibility, distance to the river and bank side recorded per hotel; riverbank setback (6 m) confirmed, height bands partly verified.'),
    a3Row('A','Constraints are tested as scenarios because parcel boundaries and ordinance coverage are unknown.')],'s3');
  const s4=a3Stage('04','Development & analytical modelling','Site inputs become an indicative hotel capacity, then a concept.',
   [[fmt(cs.theo)+' m²','Theoretical FAR area',`${fmt(S.land)} m² × FAR ${S.far} (current brief)`],[rng(cs.min,cs.max)+' m²','Achievable area (modelled)',`${cs.res.length} site shapes × riverbank cases`],[S.far,'FAR input','changes the theoretical area only']],
   [a3Row('M','Theoretical area = land × FAR. Achievable area applies setbacks, riverbank height bands, tower-plate and open-space rules to three hypothetical site shapes (30×100, 40×75, 50×60 m at 3,000 m²) or to your frontage and depth.'),
    a3Row('M','Keys = area ÷ GFA per key; each concept is checked against physical capacity before it is ranked.'),
    a3Row('A','GFA per key, viable scale, room mix, occupancy, F&B ratios, OPEX and fees are labelled assumptions; comparable ADRs and the zone benchmark are collected data.'),
    a3Row('M','Competitive positioning from primary and secondary comparable hotels; projected ADR and GOP are model outputs, not forecasts.')],'s4');
  const dia=`<div class="a3dia"><div class="a3col"><h4>Inputs</h4><div class="a3box r"><b>Excel workbook</b><span>${nIn} hotels · ${rooms} room types</span></div><div class="a3box r"><b>GeoJSON</b><span>hotel points · zone polygons</span></div><div class="a3box r"><b>QGIS basemap</b><span>embedded, no external tiles</span></div><div class="a3box u"><b>Your brief</b><span>zone · land area · FAR · site shape</span></div></div>
   <div class="a3arr">→</div><div class="a3col"><h4>Join &amp; model</h4><div class="a3box m"><b>Join</b><span>by hotel_id and zone</span></div><div class="a3box m"><b>Capacity model</b><span>land × FAR → achievable area → keys</span></div><div class="a3box m"><b>Concept engine</b><span>feasibility, comparables, scoring</span></div><div class="a3box m"><b>Programme &amp; operations</b><span>ADR, revenue, GOP</span></div></div>
   <div class="a3arr">→</div><div class="a3col"><h4>Website</h4><div class="a3box o"><b>1–4 Decision sections</b><span>location · demand · competition · development potential</span></div><div class="a3box o"><b>5 Recommendation</b><span>concept · scale · brand · performance · risks</span></div><div class="a3box o"><b>Appendices</b><span>compare zones · data &amp; method</span></div></div></div>`;
  const io=`<div class="tw free"><table class="mini"><thead><tr><th>You change</th><th>What updates</th></tr></thead><tbody><tr><td>Zone</td><td>Zone profile, comparable hotels, zone ADR benchmark, competition and pipeline, target-customer evidence</td></tr><tr><td>Land area</td><td>Theoretical and achievable area, physical key capacity, which concepts are feasible, programme size</td></tr><tr><td>FAR</td><td>Theoretical area and achievable area; ADR does not change unless the product changes</td></tr><tr><td>Concept or assumptions</td><td>Comparables, room mix, programme, brand test, ADR, revenue, OPEX and GOP</td></tr></tbody></table></div>`;
  const s5=a3Stage('05','Interactive decision-making framework','The database, GeoJSON and models run together in the browser.',
   [[2,'Source types joined','workbook + GeoJSON'],[5,'Sequential decisions','location → recommendation'],['Live','Recalculation','every input updates all sections']],
   [a3Row('R','The workbook and GeoJSON files are embedded in the page and joined on hotel_id and zone; geometry is used as supplied.'),
    a3Row('M','Zone, land area and FAR feed the capacity model and concept engine, so the recommendation is site-specific.'),
    a3Row('A','Research, assumptions and model outputs are tagged wherever they appear.')],null,dia+io);
  $('#s08').innerHTML=secWrap('s08','A3','research &amp; analytical workflow','Appendix: how the raw research became the recommendation.',
   `<div class="note">Supplementary research documentation. It is not part of the main assessment and does not change any calculation.</div>${strip}${legend}<div class="a3stages">${s1}${s2}${s3}${s4}${s5}</div>`);
  a3Bind();
}
/* ---------- full-screen viewer ---------- */
function a3Bind(){
  let lb=document.getElementById('a3lb');
  if(!lb){lb=document.createElement('div');lb.id='a3lb';lb.hidden=true;lb.innerHTML='<button class="x" aria-label="Close">×</button><button class="p" aria-label="Previous">‹</button><button class="n" aria-label="Next">›</button><div class="stage"></div><div class="cap"></div>';document.body.appendChild(lb)}
  const items=()=>Array.from(document.querySelectorAll('#s08 .a3f'));let cur=0,list=[];
  const show=i=>{list=items();cur=(i+list.length)%list.length;const f=list[cur],img=f.querySelector('img'),cap=f.querySelector('figcaption').innerHTML;
    lb.querySelector('.stage').innerHTML=img?`<img src="${img.src}" alt="">`:`<div class="a3ph big">${f.querySelector('.a3ph').innerHTML}</div>`;lb.querySelector('.cap').innerHTML=cap+`<em>${cur+1} / ${list.length}</em>`;lb.hidden=false;document.body.style.overflow='hidden'};
  const close=()=>{lb.hidden=true;document.body.style.overflow=''};
  document.querySelectorAll('#s08 .a3f').forEach(f=>{const go=()=>show(items().indexOf(f));f.onclick=go;f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  lb.querySelector('.x').onclick=close;lb.querySelector('.p').onclick=()=>show(cur-1);lb.querySelector('.n').onclick=()=>show(cur+1);lb.onclick=e=>{if(e.target===lb||e.target.classList.contains('stage'))close()};
  if(!window._a3k){window._a3k=1;document.addEventListener('keydown',e=>{const l=document.getElementById('a3lb');if(!l||l.hidden)return;if(e.key==='Escape')l.querySelector('.x').click();if(e.key==='ArrowLeft')l.querySelector('.p').click();if(e.key==='ArrowRight')l.querySelector('.n').click()})}
}
