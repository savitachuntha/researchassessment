'use strict';
function zs(z){const hs=HS.filter(h=>h.zone===z),ex=exist(hs),up=hs.filter(h=>!isEx(h)),upV=up.filter(pipeOK),upU=up.filter(h=>!pipeOK(h));
  const adr=nn(ex.map(h=>h.adr));const seas=ex.filter(h=>h.season_ok==='Yes'&&h.low!=null&&h.high!=null);
  return{z,hs,ex,up,upV,upU,pipeKeysU:sum(nn(upU.map(h=>h.keys))),keys:sum(nn(ex.map(h=>h.keys))),knownN:nn(ex.map(h=>h.keys)).length,pipeKeys:sum(nn(upV.map(h=>h.keys))),adr,avgAdr:mean(adr),medAdr:median(adr),seas,
   avgLow:mean(seas.map(h=>h.low)),avgHigh:mean(seas.map(h=>h.high)),prem:mean(nn(seas.map(h=>h.premium))),direct:ex.filter(h=>h.access==='Direct riverfront').length,
   intl:ex.filter(h=>h.brand_aff==='International Chain').length}}
function renderOverview(){
  const el=$('#ov');if(!el)return;const hs=filtered(),ex=exist(hs),up=hs.filter(h=>!isEx(h));
  const keys=nn(ex.map(h=>h.keys)),adr=nn(ex.map(h=>h.adr)),ak=nn(up.map(h=>h.keys));
  const tot=Math.max(1,sum(keys));const bz=ZONES.map(z=>({z,n:hs.filter(h=>h.zone===z).length,k:sum(nn(ex.filter(h=>h.zone===z).map(h=>h.keys)))}));
  const cl=cnt(hs,h=>h.mclass),st=cnt(hs,h=>h.star),br=cnt(hs,h=>h.brand_aff);
  el.innerHTML=`<div class="hint" style="margin-bottom:6px">Showing ${hs.length} of ${HS.length} hotels (map filters apply). All figures calculated from the underlying data.</div>
  <div class="kpis">
   <div class="kpi"><div class="n">${hs.length}</div><div class="l">Total hotels</div></div>
   <div class="kpi"><div class="n">${ex.length}</div><div class="l">Existing</div></div>
   <div class="kpi"><div class="n">${up.length}</div><div class="l">Upcoming</div><div class="s">pipeline projects</div></div>
   <div class="kpi"><div class="n">${fmt(sum(keys))}</div><div class="l">Known existing keys</div><div class="s">n=${keys.length} of ${ex.length} hotels</div></div>
   <div class="kpi"><div class="n">${fmt(sum(ak))}</div><div class="l">Pipeline keys</div><div class="s">n=${ak.length} of ${up.length}; shown separately</div></div>
   <div class="kpi"><div class="n">${adr.length?fmt(mean(adr)):'—'}</div><div class="l">Avg adopted ADR ฿</div><div class="s">existing only, n=${adr.length}</div></div>
   <div class="kpi"><div class="n">${adr.length?fmt(median(adr)):'—'}</div><div class="l">Median adopted ADR ฿</div><div class="s">${ex.filter(h=>/Verified/.test(h.adr_type||'')).length} verified · ${ex.filter(h=>adrKind(h)==='Estimated').length} estimated</div></div></div>
  <div class="grid g3"><div class="card"><h4 style="margin-top:0">Market share by zone</h4>
   ${stackRows([{label:'Hotels',counts:Object.fromEntries(bz.map(b=>[b.z,b.n]))},{label:'Known existing keys',counts:Object.fromEntries(bz.map(b=>[b.z,b.k]))}],ZONES,ZONES.map(z=>ZC[z]),{lw:118})}
   ${bz.map(b=>`<div class="hint">${b.z}: ${b.n} hotels · ${fmt(b.k)} keys (${pct(b.k/tot)})</div>`).join('')}</div>
   <div class="card"><h4 style="margin-top:0">Classification &amp; stars</h4>${hbars(CLASSES.map(c=>({label:c,v:cl[c]||0,color:CLC[c]==='#DDD6C8'?'#B8AE96':CLC[c]})),{lw:110})}<div style="height:8px"></div>${hbars([5,4,3].map(s=>({label:s+'-star',v:st[s]||0,color:'#8C6A2F'})),{lw:110})}</div>
   <div class="card"><h4 style="margin-top:0">Brand &amp; river access</h4>${hbars(['International Chain','Domestic Chain','Independent'].map(b=>({label:b,v:br[b]||0,color:'#5C7BA6'})),{lw:130})}<div style="height:8px"></div>
   ${stackRows(ZONES.map(z=>({label:z,counts:cnt(hs.filter(h=>h.zone===z),h=>h.access)})),['Direct riverfront','Near-river (≤500 m)','Secondary catchment (500–800 m)'],['#14213D','#8FA6C4','#DDD6C8'],{lw:40})}</div></div>`;
}
function renderS02(){
  $('#s02').innerHTML=decSec('s02',`<div id="ov"></div>${viewLoc()}`);
  renderOverview();initBanner();
  $('#s02d').innerHTML=decSec('s02d',viewDemand());
}
function profRows(){return Object.keys(D.zoneProfile)}
function viewLoc(){
  const zs_=scopeZ(),P=D.zoneProfile;
  const rows=[['Districts','Districts'],['Zone identity (unique selling points)','Unique identity'],['USP','USP'],['Accessibility & transportation','Accessibility'],['Major attractions / demand generators','Major attractions'],['Future attractions & developments','Future attractions'],['Strengths','Strength'],['Weaknesses','Weakness']];
  const lu=z=>{const c=cnt(HS.filter(h=>h.zone===z),h=>h.zcolor_lu.split(' – ')[1]||h.zcolor_lu);return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${esc(k)} (${v})`).join('<br>')};
  return `<div class="tw free"><table><thead><tr><th></th>${zs_.map(z=>`<th>${ztag(z)} ${ZN[z]}</th>`).join('')}</tr></thead><tbody>${rows.map(([l,k])=>`<tr><td><b>${l}</b></td>${zs_.map(z=>`<td>${esc(P[k][z])||'<span class="hint">None identified in research</span>'}</td>`).join('')}</tr>`).join('')}
  <tr><td><b>Surrounding land uses</b><div class="hint">BMA plan 2556 land-use at sampled hotel plots (count of hotels)</div></td>${zs_.map(z=>`<td>${lu(z)}</td>`).join('')}</tr></tbody></table></div>
  <div class="note">Source: Zone Profiles sheet (Part A, qualitative research) and Riverside Hotels zoning columns. Zoning readings are by eye from the BMA 2556 map and need parcel-level checking.</div>`;
}
var SEGS=['Luxury Leisure','General Leisure','Wellness','Families','MICE','Corporate','Long Stay'];
const SEGC={primary:'#14213D',secondary:'#9DB0CC'};
function segStats(hs){const n=hs.length;return SEGS.map(s=>{const p=hs.filter(h=>h.primary===s).length,so=hs.filter(h=>h.secondary===s&&h.primary!==s).length;return{s,p,so,u:p+so,n}})}
function spaStats(hs){const c=cnt(hs,h=>h.am.spa);return{y:c.Y||0,n:c.N||0,u:c.U||0,tot:hs.length}}
function viewDemand(){
  const P=D.zoneProfile,ex=z=>exist(HS.filter(h=>h.zone===z)),all=exist(HS);
  const ST=Object.fromEntries(ZONES.map(z=>[z,segStats(ex(z))]));ST.ALL=segStats(all);
  const pc=(v,n)=>n?Math.round(v/n*100):0;
  /* A: primary + secondary stacked, all four zones, common 0-100% scale */
  const A=ZONES.map(z=>{const n=ex(z).length;return `<div class="card" style="${S.zone==='ALL'||S.zone===z?'':'opacity:.55'}"><h4 style="margin-top:0">${ztag(z)} ${ZN[z]} <span class="hint">n=${n} existing hotels</span></h4>
   <div class="bars" style="--lw:104px">${ST[z].map(r=>`<div class="row" title="${r.s}: ${r.p} primary + ${r.so} secondary-only = ${r.u} of ${n} hotels"><div class="lab">${r.s}</div><div class="trk" style="overflow:hidden"><div style="display:flex;height:100%"><span style="width:${r.p/n*100}%;background:${SEGC.primary}"></span><span style="width:${r.so/n*100}%;background:${SEGC.secondary}"></span></div></div><div class="val">${r.p}+${r.so}${r.u?` · ${pc(r.u,n)}%`:''}</div></div>`).join('')}</div></div>`}).join('');
  /* B: combined, no double counting */
  const grouped=SEGS.map((s,si)=>`<div style="margin:9px 0"><div style="font-size:12.5px;font-weight:500">${s} <span class="hint">market-wide ${pc(ST.ALL[si].u,all.length)}% (${ST.ALL[si].u} of ${all.length})</span></div>${ZONES.map(z=>{const r=ST[z][si];return `<div class="bars" style="--lw:34px;margin:0"><div class="row" style="margin:2px 0" title="${z}: ${r.u} of ${r.n} hotels target ${s} (primary ${r.p}, secondary-only ${r.so})"><div class="lab">${z}</div><div class="trk" style="height:9px"><div class="fill" style="width:${r.u/r.n*100}%;background:${ZC[z]}"></div></div><div class="val">${pc(r.u,r.n)}% <span class="hint">(${r.u}/${r.n})</span></div></div></div>`}).join('')}</div>`).join('');
  const heat=`<div class="tw free"><table><thead><tr><th>Segment</th>${ZONES.map(z=>`<th class="num">${ztag(z)}<div class="hint" style="text-transform:none;letter-spacing:0">n=${ex(z).length}</div></th>`).join('')}<th class="num">All zones<div class="hint" style="text-transform:none;letter-spacing:0">n=${all.length}</div></th></tr></thead><tbody>${SEGS.map((s,i)=>`<tr><td><b>${s}</b></td>${[...ZONES,'ALL'].map(z=>{const r=ST[z][i],f=r.u/r.n;return `<td class="num" style="background:rgba(20,33,61,${(f*.55).toFixed(2)});color:${f>.5?'#fff':'inherit'}" title="primary ${r.p} · secondary-only ${r.so}">${pc(r.u,r.n)}% <span style="opacity:.7">(${r.u})</span></td>`}).join('')}</tr>`).join('')}</tbody></table></div><div class="hint">Primary or secondary target; each hotel counted once per segment.</div>`;
  /* C: wellness */
  const W=[...ZONES,'ALL'].map(z=>{const hs=z==='ALL'?all:ex(z),n=hs.length,st=ST[z][2],sp=spaStats(hs);
    const posNoFac=hs.filter(h=>(h.primary==='Wellness'||h.secondary==='Wellness')&&h.am.spa!=='Y'),facNoPos=hs.filter(h=>h.am.spa==='Y'&&h.primary!=='Wellness'&&h.secondary!=='Wellness');
    return{z,n,st,sp,posNoFac,facNoPos}});
  const wellTxt=z=>/wellness/i.test([P['Main demand'][z],P['Hotel opportunity'][z],P['Unique identity'][z]].join(' '));
  const wt=`<div class="tw free"><table><thead><tr><th>Zone</th><th class="num">Primary wellness positioning</th><th class="num">Secondary wellness positioning</th><th class="num">Primary or secondary (combined)</th><th class="num">Spa / wellness facility confirmed</th><th class="num">Facility not confirmed</th><th class="num">Facility not available</th><th>Zone research cites wellness?</th></tr></thead><tbody>${W.map(w=>`<tr><td><b>${w.z==='ALL'?'All zones':ztag(w.z)+' '+ZN[w.z]}</b><div class="hint">n=${w.n}</div></td><td class="num">${pc(w.st.p,w.n)}% <span class="hint">(${w.st.p})</span></td><td class="num">${pc(w.st.so,w.n)}% <span class="hint">(${w.st.so})</span></td><td class="num"><b>${pc(w.st.u,w.n)}%</b> <span class="hint">(${w.st.u})</span></td><td class="num"><b>${pc(w.sp.y,w.n)}%</b> <span class="hint">(${w.sp.y})</span></td><td class="num">${pc(w.sp.u,w.n)}% <span class="hint">(${w.sp.u})</span></td><td class="num">${pc(w.sp.n,w.n)}% <span class="hint">(${w.sp.n})</span></td><td>${w.z==='ALL'?'':wellTxt(w.z)?'<span class="tag ok">Yes — demand / opportunity text</span>':'<span class="hint">Not cited</span>'}</td></tr>`).join('')}</tbody></table></div>`;
  const wcards=ZONES.map(z=>{const w=W.find(x=>x.z===z);return `<div class="card" style="border-top:4px solid ${ZC[z]}"><b>${ztag(z)} ${ZN[z]}</b><div class="legend" style="margin:6px 0 4px"><span><i style="background:#14213D"></i>Positioning: primary ${w.st.p}</span><span><i style="background:#9DB0CC"></i>secondary ${w.st.so}</span></div>
   <div class="stk" style="height:10px"><span style="width:${w.st.p/w.n*100}%;background:#14213D"></span><span style="width:${w.st.so/w.n*100}%;background:#9DB0CC"></span></div><div class="hint" style="margin-bottom:6px">${pc(w.st.u,w.n)}% of hotels target wellness</div>
   <div class="stk" style="height:10px"><span style="width:${w.sp.y/w.n*100}%;background:#3F7D5C"></span><span style="width:${w.sp.n/w.n*100}%;background:#B03A2E"></span><span style="width:${w.sp.u/w.n*100}%;background:#D9D2C2"></span></div><div class="hint">Facility: ${w.sp.y} confirmed · ${w.sp.n} not available · ${w.sp.u} not confirmed</div>
   <div style="font-size:12px;margin-top:8px">${w.facNoPos.length?`<b>${w.facNoPos.length}</b> hotel(s) with a confirmed spa do not position to wellness: ${w.facNoPos.slice(0,5).map(h=>esc(h.name)).join(', ')}${w.facNoPos.length>5?'…':''}.`:'No confirmed-spa hotels outside wellness positioning.'}<br>${w.posNoFac.length?`<b>${w.posNoFac.length}</b> wellness-positioned hotel(s) without a confirmed spa: ${w.posNoFac.map(h=>esc(h.name)).join(', ')}.`:(w.st.u?'All wellness-positioned hotels have a confirmed spa.':'No hotel here is positioned to wellness.')}</div></div>`}).join('');
  const opp=ZONES.map(z=>{const w=W.find(x=>x.z===z);return `<tr><td>${ztag(z)} ${ZN[z]}</td><td>${esc(P['Hotel opportunity'][z])}</td><td>${wellTxt(z)?'Yes':'No'}</td><td class="num">${w.st.u} of ${w.n}</td><td class="num">${w.sp.y} of ${w.n} <span class="hint">(${w.sp.u} unconfirmed)</span></td></tr>`}).join('');
  return `<div class="note warn"><b>Positioning ≠ facilities ≠ guest demand.</b> Guest demand is not measured in this dataset; 0% primary wellness does <b>not</b> mean no demand.</div>
  <h4>A. Primary and secondary target markets — all four zones, same segments, same 0–100% scale</h4>
  <div class="legend"><span><i style="background:${SEGC.primary}"></i>Primary target</span><span><i style="background:${SEGC.secondary}"></i>Secondary target (where it is not also the primary)</span><span class="hint">Label: primary + secondary count · combined % of the zone’s existing hotels</span></div>
  <div class="grid g2">${A}</div>
  <h4>B. Combined share of hotels targeting each segment (primary or secondary, no double counting)</h4>
  <div class="grid g2"><div class="card">${grouped}</div><div>${heat}<div class="hint" style="margin-top:8px">Main demand per zone (research text): ${ZONES.map(z=>`${z}: ${esc(P['Main demand'][z])}`).join(' · ')}</div></div></div>
  <h4>C. Wellness — positioning vs facilities vs demand evidence</h4>
  ${wt}
  <div class="note">No existing hotel lists wellness as primary; ${ST.ALL[2].so} list it as secondary. “Not confirmed” ≠ “absent”.</div>
  <div class="grid g4" style="margin-top:12px">${wcards}</div>
  <h4>Potential wellness-focused development opportunities (hypotheses to validate)</h4>
  <div class="tw free"><table><thead><tr><th>Zone</th><th>Research “hotel opportunity”</th><th>Wellness cited in zone research?</th><th class="num">Hotels positioned to wellness</th><th class="num">Spa confirmed</th></tr></thead><tbody>${opp}</tbody></table></div>
  <div class="hint">Hypotheses to test with guest and willingness-to-pay evidence.</div>`;
}

const ZBAN={Z1:{img:'zone-z1.jpg',pos:'center 60%',d:'Bang Phlat & Dusit',t:'Royal Heritage & Tranquility'},Z2:{img:'zone-z2.jpg',pos:'center 45%',d:'Rattanakosin & Chinatown',t:'Culture & Heritage'},Z3:{img:'zone-z3.jpg',pos:'center 50%',d:'Khlong San & Bang Rak',t:'Luxury & Urban Lifestyle'},Z4:{img:'zone-z4.jpg',pos:'center 55%',d:'Bang Kho Laem & Yan Nawa',t:'Leisure & Entertainment'}};
let BANT=null,BANI=0;
function zoneBanner(zs_){
  return `<div class="zban" id="zban" data-z="${zs_.join(',')}">${ZONES.map(z=>{const b=ZBAN[z];return `<div class="zs" data-z="${z}" style="background-image:url(${b.img});background-position:${b.pos}"><div class="cap"><span class="zt" style="background:${ZC[z]}">${z}</span><h3>${b.t}</h3><p>${ZN[z]} · ${b.d}</p></div></div>`}).join('')}<div class="zdots">${ZONES.map(z=>`<button data-z="${z}" aria-label="${ZN[z]}"><i style="background:${ZC[z]}"></i>${z}</button>`).join('')}</div><div class="zph">Illustrative imagery — not a photograph of any specific hotel site</div></div>`;
}
function showBan(z){const el=$('#zban');if(!el)return;$$('#zban .zs').forEach(x=>x.classList.toggle('on',x.dataset.z===z));$$('#zban .zdots button').forEach(x=>x.classList.toggle('on',x.dataset.z===z))}
function initBanner(){
  clearInterval(BANT);const el=$('#zban');if(!el)return;
  const list=el.dataset.z.split(',');BANI=0;showBan(list[0]);
  $$('#zban .zdots button').forEach(b=>b.onclick=()=>{BANI=Math.max(0,list.indexOf(b.dataset.z));showBan(b.dataset.z);clearInterval(BANT)});
  if(list.length>1&&!matchMedia('(prefers-reduced-motion:reduce)').matches){BANT=setInterval(()=>{if(!document.getElementById('zban')){clearInterval(BANT);return}if(el.matches(':hover'))return;BANI=(BANI+1)%list.length;showBan(list[BANI])},5000)}
}
