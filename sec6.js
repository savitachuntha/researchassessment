'use strict';
function zoneFacts(z){const s=zs(z),all=ZONES.map(zs),totK=sum(all.map(x=>x.keys));
  const far=nn(HS.filter(h=>h.zone===z).map(h=>h.far)),cn=activeConcept();const cs=capSummary();
  return{s,share:s.keys/totK,intl:s.intl/Math.max(1,s.ex.length),lux:s.ex.filter(h=>h.grade==='Luxury').length,
   amen:mean(nn(s.ex.map(h=>h.amscore))),heritage:HS.filter(h=>h.zone===z&&/ศ/.test(h.ztype||'')).length,
   farRange:far.length?Math.min(...far)+'–'+Math.max(...far):'n/a',far,keys:`${fmt(Math.floor(cs.min/cn.gpk))}–${fmt(Math.floor(cs.max/cn.gpk))}`,
   within45:HS.filter(h=>h.zone===z&&h.dev.site_dist!=null&&h.dev.site_dist<=45).length}}
function renderS06(){
  const cn=activeConcept(),cs=capSummary();const Fz=ZONES.map(zoneFacts);
  const row=(l,f,note)=>`<tr><td><b>${l}</b>${note?`<div class="hint">${note}</div>`:''}</td>${Fz.map((x,i)=>`<td style="${scopeZ().includes(ZONES[i])?'':'opacity:.5'}">${f(x,ZONES[i])}</td>`).join('')}</tr>`;
  const sens=[S.far-1.5,S.far,S.far+1.5].filter(v=>v>0);
  const sensRows=sens.map(f=>{const old=S.far;S.far=f;const c=capSummary();S.far=old;return `<tr style="${f===S.far?'background:#F1ECE0':''}"><td>FAR ${f.toFixed(1)}${f===S.far?' (your brief)':''}</td><td class="num">${fmt(S.land*f)}</td><td class="num">${fmt(c.min)} – ${fmt(c.max)}</td><td class="num">${fmt(Math.floor(c.min/cn.gpk))} – ${fmt(Math.floor(c.max/cn.gpk))}</td></tr>`}).join('');
  $('#s06').innerHTML=secWrap('s06','A1','compare zones &amp; scenarios','Appendix: zones side by side on your land and FAR.',
  `${ctxbar()}<div class="tw free"><table><thead><tr><th>Criterion</th>${ZONES.map(z=>`<th>${ztag(z)} ${ZN[z]}</th>`).join('')}</tr></thead><tbody>
  ${row('Demand characteristics',(x,z)=>esc(D.zoneProfile['Main demand'][z]))}
  ${row('Existing hotels / keys',x=>`${x.s.ex.length} hotels · ${fmt(x.s.keys)} keys (${pct(x.share)} of market)`,'known keys only')}
  ${row('Future supply (pipeline)',x=>x.s.up.length?`${x.s.upV.length} identified · ${fmt(x.s.pipeKeys)} keys${x.s.upU.length?` (+${x.s.upU.length} unverified, not counted)`:''}`:'None in the sample')}
  ${row('Pricing potential',x=>`Median adopted ADR ${thbT(x.s.medAdr)} (n=${x.s.adr.length}); seasonal premium ${x.s.seas.length?pct(x.s.prem):'n/a'}`,'estimates, not actual ADR')}
  ${row('Competitive intensity',x=>`${x.s.ex.length} hotels, ${x.lux} luxury, ${pct(x.intl)} international chains, top class: ${x.s.ex.length?esc(CLASSES.find(c=>x.s.ex.some(h=>h.mclass===c))):'—'}`)}
  ${row('Amenity differentiation',x=>`Avg ${fmt(x.amen,1)} confirmed facilities of 8`)}
  ${row('Accessibility',(x,z)=>esc(D.zoneProfile['Accessibility'][z]))}
  ${row('Development constraints',(x,z)=>`Statutory FAR at sampled plots ${x.farRange}; ${x.heritage} sampled hotel(s) in ศ. conservation; ${x.within45} within 45 m of bank${S.far>Math.max(...x.far,0)&&x.far.length?` · <span class="tag warn">your FAR ${S.far} above sampled range</span>`:''}`)}
  ${row('Indicative capacity (your brief)',x=>`${fmt(cs.min)}–${fmt(cs.max)} m² FAR area · ${x.keys} keys (${cn.name})`,'capacity model is zone-independent; zones differ in regulation, not geometry')}
  ${row('Concept suitability',(x,z)=>`${ZREC[z].label}`,'research “hotel opportunity” row')}
  ${row('Key commercial / regulatory risks',(x,z)=>z==='Z2'?'Heritage height limits; pipeline luxury supply':z==='Z3'?'Highest competition and limited waterfront land':z==='Z1'?'Few demand generators; thin pricing evidence':'Weaker rail access; leisure seasonality')}
  </tbody></table></div>
  <h3>Conditional conclusions</h3><div class="grid g2">
  <div class="card"><b>If the objective is…</b><ul style="font-size:13px;padding-left:18px;line-height:1.6;margin:8px 0 0">
   <li><b>Established luxury demand and scale:</b> Z3 holds ${pct(Fz[2].share)} of known keys and ${Fz[2].lux} luxury hotels — proven demand but the most competitive and with limited waterfront land.</li>
   <li><b>A distinctive heritage / cultural product:</b> Z2 has the iconic attractions and ${Fz[1].lux?Fz[1].lux:'no'} existing luxury hotel(s), but ศ. conservation controls and a pipeline hotel (${fmt(Fz[1].s.pipeKeys)} keys) shape feasibility.</li>
   <li><b>Quiet, wellness or boutique positioning:</b> Z1 offers tranquillity and ${Fz[0].s.ex.length} existing hotels, with fewer demand generators and low-confidence pricing evidence.</li>
   <li><b>Family / domestic leisure and events:</b> Z4 centres on Asiatique and waterfront entertainment with ${fmt(Fz[3].s.keys)} existing keys; rail access is weaker.</li></ul></div>
  <div class="card"><b>FAR sensitivity — same site, concept: ${cn.name}</b><div class="tw free" style="margin-top:8px"><table><thead><tr><th></th><th class="num">Theoretical m²</th><th class="num">Achievable m²</th><th class="num">Indicative keys</th></tr></thead><tbody>${sensRows}</tbody></table></div><div class="hint">Achievable ranges span site configurations and (if river status unknown) Cases 1–2.</div></div></div>
  <h3>Saved scenarios</h3><div class="card"><button class="btn sm" id="savescen">Save current brief as scenario</button> <span class="hint">Change the zone, land area, FAR or concept above, save again, and compare. (Kept in this session only.)</span>
  <div id="scenout" style="margin-top:10px"></div></div>`);
  $('#savescen').onclick=()=>{if(S.scen.length>=4)S.scen.shift();const z=S.zone==='ALL'?'Z3':S.zone;const d=recoData(z);const a=d.adrs;S.scen.push({zone:S.zone,land:S.land,far:S.far,river:S.adv.river,cn:d.cn.name,gpk:d.cn.gpk,lo:d.keysLo,hi:d.keysHi,a1:quant(a,.25),a2:quant(a,.75),n:a.length,area:[cs.min,cs.max]});scenOut()};
  scenOut();
}
function scenOut(){const el=$('#scenout');if(!el)return;el.innerHTML=S.scen.length?`<div class="tw free"><table><thead><tr><th>#</th><th>Zone</th><th class="num">Land m²</th><th class="num">FAR</th><th>River</th><th>Concept</th><th class="num">Achievable m²</th><th class="num">Keys</th><th class="num">Comparable ADR (P25–P75)</th><th></th></tr></thead><tbody>${S.scen.map((s,i)=>`<tr><td>${i+1}</td><td>${s.zone==='ALL'?'All (Z3 shown)':ztag(s.zone)}</td><td class="num">${fmt(s.land)}</td><td class="num">${s.far}</td><td>${s.river}</td><td>${s.cn}</td><td class="num">${fmt(s.area[0])}–${fmt(s.area[1])}</td><td class="num">${fmt(s.lo)}–${fmt(s.hi)}</td><td class="num">${thbT(s.a1)}–${thbT(s.a2)} (n=${s.n})</td><td><button class="btn ghost sm" onclick="S.scen.splice(${i},1);scenOut()">✕</button></td></tr>`).join('')}</tbody></table></div>`:'<span class="hint">No scenarios saved yet.</span>'}
/* ---------- data & method ---------- */
function renderS07(){
  const q=cnt(HS,h=>h.geo.quality);
  $('#s07').innerHTML=secWrap('s07','A2','data &amp; method','Appendix: sources and verification status.',
  `<div class="grid g2"><div class="card"><h4 style="margin-top:0">Sources</h4><div class="hr"><b>DB</b><span>Bangkok Riverside Hotels by Zone.xlsx — all 11 worksheets (Riverside Hotels, Zone Profiles, Hotel Development Benchmarking, Amenities, Room Types, ADR &amp; RevPAR, Season Prices, Website Data, Outside Zones, Zoning Rules 2556, Notes); ${D.rooms.length} room-type rows; ${HS.length} hotels. Joined on <code>hotel_id</code> and <code>zone</code>.</span></div><div class="hr"><b>GIS</b><span>hotels.geojson (47 points) and market_zones_indicative.geojson (4 polygons) from your QGIS package — geometry unchanged; zone colours and star-based marker sizes from the QGIS project. Attribute checks vs the workbook: keys, ADR and zone assignments agree for all 47 hotels.</span></div><div class="hr"><b>Out</b><span>${D.outside.length} hotels in the original exports fall outside Z1–Z4 and are not analysed.</span></div></div>
  <div class="card"><h4 style="margin-top:0">Integrity rules applied</h4><ul style="font-size:12.5px;padding-left:18px;margin:0;line-height:1.55"><li>Unavailable numbers are null — never zero.</li><li>Actual, estimated, implied and forecast figures are labelled separately.</li><li>Upcoming hotels are excluded from existing-market performance averages.</li><li>Unconfirmed room counts (hotels 6, 11, 47) are excluded from supply sums.</li><li>Published nightly prices are never shown as verified ADR; no occupancy, RevPAR, CAPEX or returns are fabricated.</li><li>Measured vs estimated heights are distinguished; gross development ratio ≠ statutory FAR.</li><li>Shared estate parcels counted once in land statistics.</li><li>Regulations are parcel-specific; Z1–Z4 are not statutory zones.</li></ul></div></div>
  <h4>Coordinate quality (from the GIS package)</h4><div class="tw free"><table><thead><tr><th>Quality class</th><th class="num">Hotels</th><th>Hotel IDs</th></tr></thead><tbody>${Object.entries(q).map(([k,v])=>`<tr><td>${badge(k)}</td><td class="num">${v}</td><td>${HS.filter(h=>h.geo.quality===k).map(h=>h.id).join(', ')}</td></tr>`).join('')}</tbody></table></div>
  <div class="note warn">Zone polygons are 200 m buffered convex hulls of each zone’s mapped hotels — indicative analytical envelopes, not boundaries. Hotel 39 (Prince Akatoki) is an indicative area only; hotels 21, 37, 38 are approximate development-site markers (Ritz-Carlton marker = main Lhong 1919 site; its 166 keys are not repeated at the Song Wat components). Hotels 41 and 46 have conflicting coordinates between sources — verify before exact-location analysis.</div>
  <details><summary>Research notes from the workbook (methodology log, ${D.notes.length} entries)</summary><div>${D.notes.map(n=>`<div class="hr"><b></b><span><b style="color:var(--ink)">${esc(n[0])}</b> ${n[1]?'— '+esc(n[1]):''}</span></div>`).join('')}</div></details>
  <details><summary>Excluded: hotels outside Z1–Z4 (${D.outside.length})</summary><div><div class="tw free"><table><thead><tr><th>Hotel</th><th>Stars</th><th>Why outside</th></tr></thead><tbody>${D.outside.map(o=>`<tr><td>${esc(o['Hotel Name'])}</td><td>${esc(o['Star Rating'])}</td><td>${esc(o['Why outside'])}</td></tr>`).join('')}</tbody></table></div></div></details>`);
}
