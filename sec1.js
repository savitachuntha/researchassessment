'use strict';
function setZone(z){S.zone=z;S.concept=null;S.prog=null;S.opsEdit={};renderAll();focusZone(z)}
function secWrap(id,no,title,desc,body){return `<div class="sechead"><div class="no">/${no}</div><h2>${title}</h2><p>${desc}</p></div><div class="body">${body}</div>`}
function renderHero(){
  const ex=exist(HS),pipe=HS.filter(h=>!isEx(h));const kn=sum(nn(ex.map(h=>h.keys)));
  const adr=nn(ex.map(h=>h.adr));
  $('#hero').innerHTML=`<div class="top"><span>Bangkok Riverside — Hotel Development Guide &amp; Feasibility Assessment</span><span>Horwath HTL Assessment</span></div>
  <h1>Bangkok<br><em>Riverside</em></h1>
  <div class="sub"><p></p>
  <div class="q">Where to build? What type of hotel? Why?</div></div>
  <div class="stats"><div><div class="n">${HS.length}</div><div class="c">hotels · ${ex.length} existing, ${pipe.length} pipeline</div></div>
  <div><div class="n">${fmt(kn)}</div><div class="c">known existing keys</div></div>
  <div><div class="n">${fmt(median(adr)/1000,1)}<sup>k THB</sup></div><div class="c">median ADR (mostly estimates)</div></div>
  <div><div class="n">4</div><div class="c">analytical zones Z1–Z4</div></div></div>
  <div class="scene"><button class="roundbtn" onclick="document.getElementById('s01').scrollIntoView()" aria-label="Start brief">↓</button><span>Start with your brief ↓</span></div>`;
}
function renderBrief(){
  const th=S.land/1600,cap=S.land*S.far;
  const zc=`<div class="zc">`+ZONES.map(z=>`<button class="zcard ${S.zone===z?'on':''}" data-zc="${z}"><span class="bar" style="background:${ZC[z]}"></span><span><b>${z} — ${ZT[z]}</b><small>${ZTAG[z]}</small></span></button>`).join('')+`<button class="zcard ${S.zone==='ALL'?'on':''}" data-zc="ALL"><span class="bar" style="background:repeating-linear-gradient(45deg,#bbb 0 4px,#eee 4px 8px)"></span><span><b>Undecided — Compare All Zones</b><small>Side-by-side across Z1–Z4</small></span></button></div>`;
  const a=S.adv;
  $('#s01').innerHTML=secWrap('s01','0','your site','Pick a zone, enter land area and FAR. Everything below updates.',
  `<div class="brief"><div class="card" id="briefcard">
   <label class="f" style="margin-top:0">Input 01 — Preferred market zone</label>${zc}
   <label class="f">Input 02 — Land area (m²)</label><input type="number" id="in_land" min="100" step="50" value="${S.land}">
   <div class="hint" id="rai">${thaiArea(S.land)}</div>
   <label class="f">Input 03 — Plot ratio (FAR)</label><input type="number" id="in_far" min="0.5" step="0.1" value="${S.far}">
   <div class="card flat" style="margin-top:12px;padding:12px;background:#fff"><div class="hint">Theoretical FAR-counted floor area</div><div style="font-size:34px;font-weight:200;letter-spacing:-.04em" id="theo">${fmt(cap)} m²</div><div class="hint">= land area × FAR. A theoretical cap, not confirmed planning permission.</div></div>
   <details style="margin-top:12px"><summary>Advanced inputs (optional)</summary><div>
    <label class="f">Site frontage / river frontage (m)</label><input type="number" id="a_frontage" value="${a.frontage}" placeholder="unknown">
    <label class="f">Site depth (m)</label><input type="number" id="a_depth" value="${a.depth}" placeholder="unknown">
    <label class="f">Direct riverfront?</label><select id="a_river"><option value="unknown">Unknown — test both cases</option><option value="yes">Direct riverfront / within controlled stretch</option><option value="no">Near-river / outside controlled stretch</option></select>
    <label class="f">Road frontage (m)</label><input type="number" id="a_roadFront" value="${a.roadFront}" placeholder="unknown">
    <label class="f">Road width / right-of-way (m)</label><input type="number" id="a_roadWidth" value="${a.roadWidth}" placeholder="unknown">
    <label class="f">Applicable OSR (%)</label><input type="number" id="a_osr" value="${a.osr}" placeholder="default 5 (assumption)">
    <label class="f">Applicable height limit (m)</label><input type="number" id="a_height" value="${a.height}" placeholder="none assumed">
    <label class="f">Riverbank setback (m)</label><input type="number" id="a_sbRiver" value="${a.sbRiver}" placeholder="default 6 (MR 55 cl. 42)">
    <label class="f">Side / rear setback (m)</label><input type="number" id="a_sbSide" value="${a.sbSide}" placeholder="default 6 (MR 33 / MR 55)">
   </div></details>
   <div style="margin-top:16px;display:flex;gap:10px;align-items:center"><button class="roundbtn" id="gen" aria-label="Generate">→</button><div><b>See the decision path</b><div class="hint">Five questions, from location to recommendation.</div></div></div>
  </div>
  <div><div id="mapwrap"><div class="mapbar" id="mapbar"></div><div id="map"></div></div>
  <div class="hint">Zones are indicative hotel-sample envelopes, not statutory zoning.</div></div></div>
  <div id="path"></div><details class="deep" style="margin-top:26px"><summary><b>Competitive hotel database</b> <span class="hint" id="listcount"></span><span class="hint"> — all hotels, filterable on the map</span></summary><div class="deepb"><div class="tw" id="hlist"></div></div></details>`);
  $('#a_river').value=a.river;
  initMap();renderFilters();renderList();bindBrief();
}
function thaiArea(m){const w=m/4,r=Math.floor(w/400),n=Math.floor((w-r*400)/100),wa=w-r*400-n*100;return `= ${r}-${n}-${fmt(wa,1)} rai-ngan-sq wah (${fmt(m/1600,2)} rai; 1 rai = 1,600 m² = 400 sq wah)`}
function bindBrief(){
  $$('[data-zc]').forEach(b=>b.onclick=()=>setZone(b.dataset.zc));
  const upd=()=>{if(S.opsEdit)delete S.opsEdit.keys;S.land=Math.max(1,+$('#in_land').value||0);S.far=Math.max(.1,+$('#in_far').value||0);$('#theo').textContent=fmt(S.land*S.far)+' m²';$('#rai').textContent=thaiArea(S.land);renderDown()};
  $('#in_land').oninput=upd;$('#in_far').oninput=upd;
  ['frontage','depth','roadFront','roadWidth','osr','height','sbRiver','sbSide'].forEach(k=>$('#a_'+k).oninput=e=>{S.adv[k]=e.target.value;renderDown()});
  $('#a_river').onchange=e=>{S.adv.river=e.target.value;renderDown()};
  $('#gen').onclick=()=>{$('#path').scrollIntoView({behavior:'smooth'})};
}
function renderFilters(){
  const b=$('#mapbar');
  const chips=(k,vals,cur,lab)=>vals.map(v=>`<span class="chip ${cur.has(v)?'on':''}" data-f="${k}" data-v="${esc(v)}">${lab?lab(v):esc(v)}</span>`).join('');
  b.innerHTML=`<input type="text" id="fq" placeholder="Search hotel, operator, concept…" value="${esc(F.q)}">
  <div class="flt"><span class="k">Zone</span>${chips('zones',ZONES,F.zones,v=>`<i style="background:${ZC[v]}"></i>${v}`)}</div>
  <div class="flt"><span class="k">Status</span>${['all','existing','upcoming'].map(v=>`<span class="chip ${F.status===v?'on':''}" data-f="status" data-v="${v}">${v}</span>`).join('')}</div>
  <div class="flt"><span class="k">Stars</span>${chips('stars',[5,4,3],F.stars,v=>v+'★')}</div>
  <div class="flt"><span class="k">Class</span>${chips('classes',CLASSES,F.classes)}</div>
  <div class="flt"><span class="k">River</span>${chips('access',[...F.access.constructor===Set?['Direct riverfront','Near-river (≤500 m)','Secondary catchment (500–800 m)']:[]],F.access,v=>v.replace(' (≤500 m)',' ≤500m').replace(' (500–800 m)',' 500–800m'))}</div>
  <div class="flt"><span class="k">ADR ฿</span><input type="number" id="fmin" placeholder="min" value="${F.adrMin}" style="width:78px;padding:5px 7px"><input type="number" id="fmax" placeholder="max" value="${F.adrMax}" style="width:78px;padding:5px 7px"></div>
  <div class="flt"><span class="k">Coordinates</span><select id="fcoord"><option value="all">All</option><option value="ok">Standard pins</option><option value="flag">Approx./conflict only</option></select></div>
  <div class="flt"><span class="k">Basemap</span><select id="fbase"><option>QGIS basemap (embedded)</option><option>Esri Topographic (online)</option><option>OpenStreetMap (online)</option><option>None</option></select></div>
  <label class="chip ${F.unverified?'on':''}" id="funv"><input type="checkbox" ${F.unverified?'checked':''} style="display:none"> Show unverified pipeline location (Prince Akatoki)</label>
  <span class="hint" id="fcount"></span><button class="btn ghost sm" id="freset">Reset filters</button>
  ${F.unverified?'<div class="note bad" style="flex-basis:100%;margin:0">⚠ Hotel 39 (The Prince Akatoki Riverside) has only an indicative area centre — the project site is unverified. Do not use for proximity or boundary analysis.</div>':''}`;
  $('#fcoord').value=F.coord;$('#fbase').value=F.base||'QGIS basemap (embedded)';
  $$('#mapbar .chip[data-f]').forEach(c=>c.onclick=()=>{const k=c.dataset.f,v=c.dataset.v;if(k==='status')F.status=v;else{const s=F[k];const val=(k==='stars')?+v:v;s.has(val)?s.delete(val):s.add(val)}refreshFilters()});
  $('#fq').oninput=e=>{F.q=e.target.value;refreshFiltersSoft()};$('#fmin').oninput=e=>{F.adrMin=e.target.value;refreshFiltersSoft()};$('#fmax').oninput=e=>{F.adrMax=e.target.value;refreshFiltersSoft()};
  $('#fcoord').onchange=e=>{F.coord=e.target.value;refreshFiltersSoft()};$('#fbase').onchange=e=>swapBase(e.target.value);
  $('#funv').onclick=e=>{e.preventDefault();F.unverified=!F.unverified;refreshFilters()};
  $('#freset').onclick=()=>{F.q='';F.zones=new Set(ZONES);F.status='all';F.stars=new Set([3,4,5]);F.classes=new Set(CLASSES);F.access=new Set(['Direct riverfront','Near-river (≤500 m)','Secondary catchment (500–800 m)']);F.adrMin=F.adrMax='';F.coord='all';F.unverified=false;refreshFilters()};
  $('#fcount').textContent=`${filtered(true).length} of ${HS.length} hotels shown`;
}
function refreshFilters(){renderFilters();refreshFiltersSoft()}
function refreshFiltersSoft(){updateMap();renderList();$('#fcount')&&($('#fcount').textContent=`${filtered(true).length} of ${HS.length} hotels shown`);renderOverview()}
let sortK='id',sortD=1;
function renderList(){
  const hs=filtered().slice().sort((a,b)=>{const x=a[sortK],y=b[sortK];return ((x==null)-(y==null))||(x>y?1:x<y?-1:0)*sortD});
  const th=(k,l,c='')=>`<th class="${c}" data-sk="${k}" style="cursor:pointer">${l}${sortK===k?(sortD>0?' ▲':' ▼'):''}</th>`;
  $('#hlist').innerHTML=`<table><thead><tr>${th('id','ID')}${th('name','Hotel')}${th('zone','Zone')}${th('star','Stars')}${th('mclass','Class')}${th('keys','Keys','num')}${th('adr','Adopted ADR','num')}<th>ADR type</th>${th('access','River access')}${th('status','Status')}</tr></thead><tbody>`+hs.map(h=>`<tr data-h="${h.id}" style="cursor:pointer"><td>${h.id}</td><td><b>${esc(h.name)}</b>${FLAG(h)?' <span class="tag warn" title="'+esc(h.geo.quality)+'">pin ⚠</span>':''}</td><td>${ztag(h.zone)}</td><td>${stars(h.star)}</td><td>${esc(h.mclass)}</td><td class="num">${h.keys!=null?fmt(h.keys):'<span class="hint">'+esc(h.keys_raw||'n/a')+'</span>'}</td><td class="num">${thb(h.adr)}</td><td><span class="tag" style="background:${KC[adrKind(h)]}22;color:#333">${adrKind(h)}</span></td><td>${esc(h.access)}</td><td>${isEx(h)?'Existing':'<span class="tag bad">Upcoming</span>'}</td></tr>`).join('')+`</tbody></table>`;
  $$('#hlist th[data-sk]').forEach(t=>t.onclick=()=>{const k=t.dataset.sk;sortD=sortK===k?-sortD:1;sortK=k;renderList()});
  $$('#hlist tr[data-h]').forEach(r=>r.onclick=()=>{const id=+r.dataset.h;openHotel(id);if(MAP&&F.zones.has(byId[id].zone))flyHotel(id)});
  $('#listcount').textContent=`— ${hs.length} shown. Adopted ADR is an estimate, a forecast or (2 hotels) a verified/implied annual figure — see type.`;
}
/* ---------- hotel profile ---------- */
function openModal(html,center){const m=$('#modal');m.className='on'+(center?' center':'');m.innerHTML=`<div class="panel"><button class="btn ghost sm x" onclick="closeModal()">Close ✕</button>${html}</div>`;m.onclick=e=>{if(e.target===m)closeModal()}}
function closeModal(){$('#modal').className=''}
const AML=[['pool','Swimming pool'],['spa','Spa & wellness'],['gym','Gym & fitness'],['meeting','Meeting & events'],['restaurant','Restaurants'],['bar','Rooftop / river bar'],['shuttle','Shuttle boat'],['kids','Kids’ club']];
const AMS={Y:['Confirmed','ok'],N:['Not available (workbook)','bad'],U:['Not confirmed',''],P:['Planned','info']};
function openHotel(id){
  const h=byId[id],d=h.dev,rooms=D.rooms.filter(r=>r['Hotel No.']===id),g=h.geo;
  const kv=(a)=>`<dl class="kv">`+a.map(([k,v])=>`<dt>${k}</dt><dd>${v==null||v===''?'<span class="hint">Further verification required</span>':v}</dd>`).join('')+`</dl>`;
  const tb=v=>v==null?null:fmt(v);
  openModal(`<div class="hint">Hotel ${h.id} · ${isEx(h)?'Existing':'Upcoming'}</div><h2 style="font-size:40px;font-weight:200;letter-spacing:-.04em;margin:6px 0 4px">${esc(h.name)}</h2>
  <div style="margin-bottom:14px">${ztag(h.zone)} ${ZN[h.zone]} · ${stars(h.star)} · <b>${esc(h.mclass)}</b> · ${esc(h.concept||'')}</div>
  ${h.id===39?'<div class="note bad">Unverified pipeline location: only an indicative area centre is available. Hidden on the map by default and excluded from proximity analysis.</div>':''}
  ${FLAG(h)?`<div class="note warn">⚠ Coordinate flag — <b>${esc(g.quality)}</b>. ${esc(g.notes||'')}${g.alt_lat?` Alternative position in the research file: ${g.alt_lat}, ${g.alt_lng}.`:''}</div>`:''}
  <h4>Overview</h4>${kv([['Location / river',`${esc(h.bank)} bank · ${esc(h.access)}${h.dist!=null?' · '+fmt(h.dist)+' m to river':''}`],['Keys',h.keys!=null?fmt(h.keys)+` <span class="tag">${esc(h.keys_basis||'')}</span>`:`<span class="hint">Not confirmed (${esc(h.keys_raw)}) — excluded from supply totals</span>`],['Scale',esc(h.scale)],['Brand / operator',`${esc(h.brand_aff)} · ${esc(h.operator)}`],['Target markets',`Primary: ${esc(h.primary)}${h.secondary?' · Secondary: '+esc(h.secondary):''} <span class="hint">(positioning, not measured guest mix)</span>`],['Highlights',esc(h.highlights)]])}
  <h4>Pricing</h4>${kv([['Adopted ADR',`${thb(h.adr)} <span class="tag" style="background:${KC[adrKind(h)]}33">${esc(h.adr_type)}</span>`],['ADR range (down / up)',h.adr_down!=null?`${thb(h.adr_down)} – ${thb(h.adr_up)}`:null],['Confidence',esc(h.adr_conf)],['Method',esc(h.adr_method)],['Published price',thb(h.price)+` <span class="hint">${esc(h.price_basis||'')}</span>`],['Low / high season',h.low!=null&&h.high!=null?`${thb(h.low)} (${esc(h.low_month)}) / ${thb(h.high)} (${esc(h.high_month)}) · premium ${pct(h.premium)} · ${h.season_ok==='Yes'?'comparable monthly averages':'not comparable'}`:(h.low!=null?`Starting rate only: ${thb(h.low)}`:null)],['Reported ADR / RevPAR',h.verified_adr!=null?`${thb(h.verified_adr)} / ${thb(h.revpar)} (${esc(h.rep_year)})`:'Not reported'],['Data status',esc(h.verif_status)]])}
  <h4>Amenities</h4><div class="grid g2" style="gap:4px 18px">${AML.map(([k,l])=>`<div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--line2);padding:3px 0"><span>${l}</span><span class="tag ${AMS[h.am[k]][1]}">${AMS[h.am[k]][0]}</span></div>`).join('')}</div><div class="hint">Confirmed facilities: ${h.amscore??'—'} of 8 · ${esc(h.am_basis||'')}</div>
  <h4>Rooms</h4>${rooms.length?`<div class="tw free"><table><thead><tr><th>Room type</th><th>Category</th><th class="num">m²</th><th>Bed</th><th>View</th></tr></thead><tbody>${rooms.map(r=>`<tr><td>${esc(r['Room Type'])}</td><td>${esc(r.Category)}</td><td class="num">${r['Size (m²)']??'—'}</td><td>${esc(r.Bed||'')}</td><td>${esc(r.View||'')}</td></tr>`).join('')}</tbody></table></div><div class="hint">${rooms.length} room types listed. Types show the product range, not the number of rooms in each type.</div>`:'<div class="hint">Further verification required</div>'}
  <h4>Development parameters</h4>${kv([['Opening year',esc(d.open)],['Land area',d.land!=null?fmt(d.land)+' m²':null],['Building footprint',tb(d.footprint)&&tb(d.footprint)+' m²'],['GFA',d.gfa!=null?fmt(d.gfa)+' m²':null],['Land basis / confidence',(()=>{const b=landBasis(h);return esc(b.t)+' · '+LC[b.c][0]})()],['Parcel flag',parcelOf(h)?esc(parcelOf(h).t):'None recorded'],['Gross dev. ratio',d.gdr!=null?fmt(d.gdr,2)+' <span class="hint">(built ÷ land — not statutory FAR)</span>':null],['Storeys',d.storeys],['Height',d.h!=null?fmt(d.h,1)+' m <span class="tag warn">'+esc(d.h_basis)+'</span>':null],['River frontage / setback',(d.frontage!=null?fmt(d.frontage)+' m':'—')+' / '+(d.setback!=null?fmt(d.setback)+' m':'not published')],['Data status',esc(d.status)]])}
  <h4>Statutory zoning &amp; regulation</h4>${kv([['BMA zoning plot',`${esc(h.zplot)} · ${esc(h.zcolor_lu)}`],['Permitted FAR / OSR',h.far!=null?`${h.far} / ${h.osr}%`:'N/A (government blue zone or unread)'],['Zoning check',esc(h.zcheck)],['Riverbank setback',esc(d.setback_req)],['Height control',esc(d.height_ctrl)],['Heritage / area',esc(d.heritage)],['High-rise / extra-large',esc(d.highrise)],['Rules at construction',esc(d.rules_time)],['Note',esc(d.note)]])}
  <div class="note warn">Regulations observed at an existing hotel do not automatically apply to your parcel — they are parcel-specific and read from a plan by eye.</div>
  <h4>Sources &amp; verification</h4>${kv([['Price source',esc(h.source_links)],['Development source',esc(d.source)],['Coordinates',`${esc(g.basis)} · ${esc(g.quality)}`]])}
  <p><a href="${esc(h.map_url)}" target="_blank" rel="noopener">Open in Google Maps ↗</a> ${g.src?` · <a href="${esc(g.src)}" target="_blank" rel="noopener">Coordinate source ↗</a>`:''}</p>`);
}
