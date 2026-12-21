'use strict';
/* ===== One-screen dashboard, compact questionnaire, full report in Research, PDF generation ===== */
AV.verified=false;
/* ---------- regulatory consistency: mandatory failures → FAIL; unknown legal conditions → CONDITIONAL ---------- */
const _runAdv3=runAdvisor;
runAdvisor=function(){
  const L=_runAdv3(),U='site zoning (FAR / OSR) and riverbank ordinance coverage unverified';
  L.tests.forEach(t=>{if(false){t.res='CONDITIONAL';t.conds=[...(t.conds||[]),U];t.why='Passes the screen; '+U+'.'}});
  const T=L.T;
  if(T&&L.fp&&!L.fp.fit){T.res='FAIL';T.why='Facility programme does not fit the achievable floor area.'}
  if(false){T.res='CONDITIONAL';T.conds=[...(T.conds||[]),U]}
  if(T&&L.P.R.none&&T.res==='PASS')T.res='CONDITIONAL';
  L.verdict=!T||T.res==='FAIL'?'FAIL':L.alt?'CONDITIONAL':T.res;
  return L;
};
/* ---------- compact questionnaire ---------- */
renderQ=function(){
  const c=CL7.map(x=>`<label class="qck" title="Investment is calculated bottom-up (construction rate × GFA per key + fees + FF&E). The investor-supplied ฿${x.key[0]}–${x.key[1]}M per key is a cross-check only."><input type="checkbox" data-cls="${x.id}" ${AV.cls.has(x.id)?'checked':''}><span>${x.n}<em>฿${x.key[0]}–${x.key[1]}M</em></span></label>`).join('');
  const cn=CN.map(x=>`<label class="qck"><input type="checkbox" data-con="${esc(x.n)}" ${AV.con.has(x.n)?'checked':''}><span>${x.n}</span></label>`).join('');
  $('#avq').innerHTML=`<div class="qh">Investor inputs</div>
  <div class="qz">${ZONES.map(z=>`<button type="button" data-avz="${z}" class="${AV.zone===z?'on':''}" style="background-image:url(${ZBAN[z].img})"><span><b>${z} ${ZT[z]}</b></span></button>`).join('')}</div>
  <div class="qg"><label>Land area m²<input type="number" id="av_land" min="200" step="50" value="${AV.land}"></label><label>River frontage m<input type="number" id="av_front" min="5" step="1" value="${AV.front}"></label>
  <label>Plot ratio (FAR)<input type="number" id="av_far" min="0.5" step="0.1" value="${fmt(AS.far,2)}"></label><label>Budget ฿M, excl. land<input type="number" id="av_budget" min="0" step="50" value="${AV.budget}"></label>
  <label class="w2">Public road access (rear)<span class="qrow"><select id="av_road">${ROADS.map(r=>`<option value="${r[0]}" ${AV.road===r[0]?'selected':''}>${r[1]}</option>`).join('')}</select><input type="number" id="av_roadW" min="0" step="0.5" placeholder="exact m" value="${AV.roadW}"></span></label></div>
  <div class="qd" id="av_depth"></div>
  <div class="qs"><div class="qsh">Hotel classification <span id="av_cls_s"></span></div><label class="qck open"><input type="checkbox" data-cls="open" ${AV.cls.has('open')?'checked':''}><span>Open to recommendation</span></label><div class="qc2">${c}</div></div>
  <div class="qs"><div class="qsh">Hotel concept <span id="av_con_s"></span></div><label class="qck open"><input type="checkbox" data-con="open" ${AV.con.has('open')?'checked':''}><span>Open to recommendation</span></label><div class="qc2">${cn}</div></div>
  <label class="qck ver"><input type="checkbox" id="av_ver" ${AV.verified?'checked':''}><span>Site zoning &amp; riverbank ordinance verified</span></label>
  <button class="avgo" id="av_go" type="button">Generate Recommendation</button>`;
  const sumS=(set,id)=>{$(id).textContent=set.has('open')?'· open':'· '+set.size};sumS(AV.cls,'#av_cls_s');sumS(AV.con,'#av_con_s');
  const dep=()=>{$('#av_depth').innerHTML=`Plot depth <b>${fmt(AV.land/Math.max(1,AV.front),1)} m</b> · theoretical <b>${fmt(AV.land*AS.far)} m²</b>`};dep();
  $$('[data-avz]').forEach(b=>b.onclick=()=>{AV.zone=b.dataset.avz;$$('[data-avz]').forEach(x=>x.classList.toggle('on',x===b))});
  const num=(id,k,min)=>$(id).oninput=e=>{const v=+e.target.value;if(!isNaN(v)&&v>=min){AV[k]=v;dep()}};num('#av_land','land',100);num('#av_front','front',1);num('#av_budget','budget',0);
  $('#av_far').oninput=e=>{const v=+e.target.value;if(v>0){AS.far=v;dep();const m=$('#s09 .avin[data-k="far"]');if(m)m.value=v}};
  $('#av_road').onchange=e=>AV.road=e.target.value;$('#av_roadW').oninput=e=>AV.roadW=e.target.value;$('#av_ver').onchange=e=>AV.verified=e.target.checked;
  const multi=(attr,set,id)=>$$(`#avq [data-${attr}]`).forEach(i=>i.onchange=()=>{const v=i.dataset[attr];if(v==='open'){set.clear();set.add('open')}else{set.delete('open');i.checked?set.add(v):set.delete(v);if(!set.size)set.add('open')}$$(`#avq [data-${attr}]`).forEach(x=>x.checked=set.has(x.dataset[attr]));sumS(set,id)});
  multi('cls',AV.cls,'#av_cls_s');multi('con',AV.con,'#av_con_s');$('#av_go').onclick=()=>generate(true);
};
/* ---------- dashboard ---------- */
const tile=(id,t,b,cls='')=>`<div class="tl ${cls}" id="${id}"><h5>${t}</h5><div class="tb">${b}</div></div>`;
initReport=function(){$('#avr').innerHTML=`<div class="dash" id="dash"></div><div id="avpark" hidden><div id="avMap1"></div></div>`};
function dashAmen(L){const G=L.fp.gap,rows=G.rows.filter(r=>r.k>=2).sort((a,b)=>(b.st==='underserved')-(a.st==='underserved')||(b.st==='saturated')-(a.st==='saturated')).slice(0,7);
  return `<table class="dt"><thead><tr><th>Amenity</th><th>${AV.zone} competitors</th><th></th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.n}</td><td><span class="bar"><i style="width:${r.y/Math.max(1,r.n0)*100}%"></i></span>${r.y}/${r.n0}</td><td>${r.st==='underserved'?'<span class="st g">gap</span>':r.st==='saturated'?'<span class="st s">standard</span>':''}</td></tr>`).join('')}</tbody></table>`}
function dashCls(L){const rows=AV.cls.has('open')?L.tests:L.selT;
  return `<table class="dt"><thead><tr><th>Class</th><th class="n">Keys</th><th class="n">Investment</th><th></th></tr></thead><tbody>${rows.map(t=>`<tr class="${L.T===t?'sel':''}" title="${esc(t.why)}"><td>${L.T===t?'★ ':''}${t.cl.n}</td><td class="n">${t.kRange?rg(t.kRange[0],t.kRange[1]):'—'}</td><td class="n">${t.inv?rgB(t.inv[0],t.inv[1]):'—'}${t.short>0?`<em>−${Bbn(t.short)}</em>`:''}</td><td><span class="avv ${VERD[t.res][1]}">${t.res==='CONDITIONAL'?'COND.':t.res}</span></td></tr>`).join('')}</tbody></table>`}
function dashMix(L){const T=L.T,pr=avProgramme(T,L.con),cols=['#14213D','#6D8DB3','#C29A55'];
  return `<div class="mix">${pr.rooms.map((r,i)=>`<span style="flex:${Math.max(r.k,.01)};background:${cols[i]}" title="${r.n}"></span>`).join('')}</div>
  <div class="mixl">${pr.rooms.map((r,i)=>`<span><i style="background:${cols[i]}"></i>${r.n.replace('River-view ','')} <b>${r.k}</b> · ${Math.round(r.sz)} m²</span>`).join('')}</div>
  <div class="fac">${L.fp.rows.filter(r=>r.n!=='Guestrooms').map(r=>`<span class="p${r.p[0]}" title="${esc(r.q)} · ${r.inGFA?rg(r.lo,r.hi)+' m²':'outdoor'} · ${r.p}">${r.n}</span>`).join('')}</div>
  <div class="dl"><span class="pE">essential</span><span class="pR">recommended</span><span class="pO">optional</span> · ${L.rv!=null?pct(L.rv/T.K)+' river-view rooms':''}</div>`}
function dashEnv(L){const P=L.P,R=P.R;return `<div class="svgf">${avSectionSVG(P)}</div><div class="chips"><span>Depth <b>${fmt(P.Dp,0)} m</b></span><span>Road <b>${R.none?'none':fmt(R.w,R.w%1?1:0)+' m'}</b></span><span>High-rise <b>${R.hr?'yes':'no'}</b></span><span>GFA <b>${fmt(Math.round(P.gHi))} m²</b></span><span>Height <b>${rg(P.hLo,P.hHi,v=>fmt(v,0))} m</b></span></div><div class="cons" title="${esc(P.constraint)}">${bold(P.constraint)}</div>`}
function dashScen(L){const S_=L.T.ops.sc,r=(l,f,b)=>`<tr${b?' class="b"':''}><td>${l}</td>${S_.map(s=>`<td class="n${s.k==='base'?' hl':''}">${f(s)}</td>`).join('')}</tr>`;
  return `<table class="dt"><thead><tr><th>${L.T.K} keys</th><th class="n">Conservative</th><th class="n hl">Base</th><th class="n">Optimistic</th></tr></thead><tbody>${r('ADR',s=>'฿'+fmt(s.adr))}${r('Occupancy',s=>s.occ+'%')}${r('RevPAR',s=>'฿'+fmt(r10(s.revpar)))}${r('Revenue',s=>Bm(s.tot),1)}${r('GOP',s=>Bm(s.gop),1)}${r('GOP margin',s=>pct(s.m))}${r('Cash flow',s=>Bm(s.ebitda))}</tbody></table>`}
function dashBE(L){const T=L.T,O=T.ops,B=O.S.base,beO=[O.beOcc(O.S.opt.adr),O.beOcc(O.S.cons.adr)].map(v=>v*100),beA=[O.beAdr(O.S.opt.occ),O.beAdr(O.S.cons.occ)],pb=T.pb,bud=AV.budget*1e6,gap=[bud-T.inv[1],bud-T.inv[0]];
  const pbT=pb[0]==null?'not recovered':pb[1]==null?`${fmt(pb[0],0)}+ yrs`:rg(pb[0],pb[1],v=>fmt(v,0))+' yrs';
  return `<div class="bek"><div><b>${fmt(beO[0],0)}–${fmt(beO[1],0)}%</b><small>Break-even occupancy</small></div><div><b>฿${fmt(r100(beA[0]))}–${fmt(r100(beA[1]))}</b><small>Break-even ADR</small></div><div><b>${pbT}</b><small>Investment payback</small></div><div><b>${pct(B.ebitda/((T.inv[0]+T.inv[1])/2),1)}</b><small>Cash yield</small></div><div><b>${gap[0]>=0?'+'+Bbn(gap[0]):gap[1]>=0?'tight':'−'+Bbn(-gap[1])}</b><small>${gap[0]>=0?'Budget surplus':gap[1]>=0?'Budget covers low case':'Budget shortfall'}</small></div><div><b>${Bm(O.Fx)}</b><small>Fixed cost / yr</small></div></div><div class="dl">GOP = 0 for break-even · payback on cash flow after fees, reserves, tax · excl. land</div>`}
renderReport=function(){
  const mp=$('#avMap1');if(mp&&mp.parentElement.id!=='avpark')$('#avpark').appendChild(mp);
  const L=runAdvisor(),T=L.T,res=L.verdict;LAST=L;
  const top=`<div class="dtop rec ${VERD[res][1]}"><div class="rh"><small>Our recommendation</small><b>${T?`${T.cl.n} ${L.con.c.n} hotel`:'Do not develop'}</b><span>${T?`for ${L.con.segs.slice(0,2).map(s=>s.g).join(' &amp; ')} guests`:esc(L.P.constraint)}</span><em class="vp">${VERD[res][2]}</em></div>
   ${T?`<div class="dk"><b>${rg(T.kRange[0],T.kRange[1])}</b><small>Keys</small></div><div class="dk"><b>${rgB(T.inv[0],T.inv[1])}</b><small>Investment excl. land</small></div><div class="dk"><b>฿${fmt(T.ops.S.base.adr)}</b><small>Base ADR · ฿${fmt(T.ops.S.cons.adr/1000,1)}k–${fmt(T.ops.S.opt.adr/1000,1)}k</small></div><div class="dk"><b>${AS.occ[0]}–${AS.occ[2]}%</b><small>Occupancy</small></div>`:''}
   <button type="button" class="pdfbtn" id="pdfbtn">Download Feasibility Report (PDF)</button></div>
   <div class="dsub">${AV.zone} ${ZT[AV.zone]} · ${fmt(AV.land)} m² · ${fmt(AV.front)} m frontage · FAR ${fmt(AS.far,2)} · ${roadTxt()} · budget ${budT()}${T&&T.conds&&T.conds.length?` · <b>Conditions:</b> ${esc(T.conds.slice(0,2).join('; '))}`:''}</div>`;
  const mid=`<div class="drow">${tile('dMap1',`Map 1 · hotels around ${AV.zone}`,'<div id="dMap1slot" class="mapf"></div>')}${tile('dMap2','Map 2 · competitive positioning (ADR vs keys)','<div id="avMap2" class="posf"></div>')}${tile('dEnv','Regulatory building envelope',dashEnv(L))}</div>
   <div class="drow">${tile('dCls','Classification PASS / FAIL',dashCls(L))}${T?tile('dAm','Competitor amenities · '+AV.zone,dashAmen(L)):tile('dAm','Competitor amenities','<p class="dl">Not applicable.</p>')}${T?tile('dMix','Room mix & recommended amenities',dashMix(L)):tile('dMix','Development','<p class="dl">No viable development.</p>')}</div>`;
  const bot=T?`<div class="drow">${tile('dScen','Operating scenarios',dashScen(L))}${tile('dBE','Break-even & payback',dashBE(L))}${tile('dSens','Sensitivity · annual cash flow ฿M',`<div class="svgf">${heatSVG(T)}</div>`)}</div>`:'';
  $('#dash').innerHTML=top+mid+bot;
  $('#dMap1slot').appendChild($('#avMap1'));
  S.pos={x:'keys',cls:'all',log:false,zones:[AV.zone]};$('#avMap2').innerHTML=`<div id="posbox">${posHTML()}</div>`;bindPos();
  $$('#dash [data-h]').forEach(r=>r.onclick=()=>openHotel(+r.dataset.h));
  $('#pdfbtn').onclick=downloadPDF;
  renderFull(L);
  if(MAP)setTimeout(()=>{MAP.invalidateSize();focusZone(AV.zone)},150);
};
/* ---------- full report lives in Research & Methodology ---------- */
function renderFull(L){const el=$('#s10');if(!el)return;
  const strip=h=>h.replace(/<div class="avmapw"><h4>Map 1[\s\S]*?id="avMap2"><\/div><\/div>/,'');
  el.innerHTML=secWrap('s10','R','full feasibility report','Every chart, table and calculation behind the dashboard, for the current inputs.',`<div class="fullrep">${[x1(L),renum(sec1(L),2,'Location & market overview'),strip(x3(L)),x4(L),x5(L),x6(L),L.T?renum(sec5(L),7,'Operating performance'):'',x8(L),x9(L)].map(h=>`<section class="avs">${h}</section>`).join('')}</div>`);
  $$('#s10 [data-h]').forEach(r=>r.onclick=()=>openHotel(+r.dataset.h));
}
const _showTab=showTab;
showTab=function(t){_showTab(t);const m=$('#avMap1');if(!m)return;
  if(t==='res'){let s=$('#resMapSlot');if(!s){const b=$('#s01 .body');if(b){b.insertAdjacentHTML('afterbegin','<div id="resMapSlot" class="resmap"></div>');s=$('#resMapSlot')}}if(s)s.appendChild(m)}
  else{const s=$('#dMap1slot');if(s)s.appendChild(m)}
  if(MAP)setTimeout(()=>{MAP.invalidateSize();if(t==='adv')focusZone(AV.zone)},80);
};
/* ===================== PDF ===================== */
const PDFCSS='.t{font:11px Helvetica,Arial,sans-serif;fill:#4A5468}text{font-family:Helvetica,Arial,sans-serif}';
const firstSVG=h=>{const m=/<svg[\s\S]*?<\/svg>/.exec(h||'');return m?m[0]:null};
function svgPng(svg,w){return new Promise(res=>{if(!svg)return res(null);let s=svg;const vb=/viewBox="([-\d.\s]+)"/.exec(s);if(!vb)return res(null);const [,,vw,vh]=vb[1].trim().split(/\s+/).map(Number),h=Math.round(w*vh/vw);
  s=s.replace(/<svg([^>]*)>/,(m,a)=>`<svg${a.replace(/\s(width|height|style|class)="[^"]*"/g,'')} xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><style>${PDFCSS}</style>`);
  s=s.replace(/\sdata-[a-z-]+="[^"]*"/g,'').replace(/<title>[\s\S]*?<\/title>/g,'');s=s.replace(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g,'&amp;');const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);try{res({url:c.toDataURL('image/jpeg',.92),ar:h/w})}catch(e){res(null)}};img.onerror=()=>res(null);
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)})}
const loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
async function mapPng(z,all){ // static Map 1: embedded QGIS basemap + zone polygons + hotel points
  const zf=D.zones.features,pts=D.geojson.features.filter(f=>f.properties.hotel_id!==39);let b=[Infinity,Infinity,-Infinity,-Infinity];
  const ext=c=>{b=[Math.min(b[0],c[0]),Math.min(b[1],c[1]),Math.max(b[2],c[0]),Math.max(b[3],c[1])]};
  zf.filter(f=>all||f.properties.zone===z).forEach(f=>(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).forEach(p=>p[0].forEach(ext)));
  const padX=(b[2]-b[0])*.35+.004,padY=(b[3]-b[1])*.25+.004;b=[b[0]-padX,b[1]-padY,b[2]+padX,b[3]+padY];
  const W=1400,H=Math.round(W*(b[3]-b[1])/((b[2]-b[0])*Math.cos(13.73*Math.PI/180))),Hc=Math.min(Math.max(H,700),1400),X=lon=>(lon-b[0])/(b[2]-b[0])*W,Y=lat=>(b[3]-lat)/(b[3]-b[1])*Hc;
  const c=document.createElement('canvas');c.width=W;c.height=Hc;const x=c.getContext('2d');x.fillStyle='#EEF0EC';x.fillRect(0,0,W,Hc);
  for(const BM of [window.BASEMAP,window.BASEMAP2].filter(Boolean)){const im=await loadImg(BM.src);if(im){const [[s,w],[n,e]]=BM.bounds;x.drawImage(im,X(w),Y(n),X(e)-X(w),Y(s)-Y(n))}}
  x.fillStyle='rgba(255,255,255,.25)';x.fillRect(0,0,W,Hc);
  zf.forEach(f=>{const col=f.properties.zone_color||ZC[f.properties.zone],on=f.properties.zone===z;(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).forEach(p=>{x.beginPath();p[0].forEach((q,i)=>i?x.lineTo(X(q[0]),Y(q[1])):x.moveTo(X(q[0]),Y(q[1])));x.closePath();x.fillStyle=col+(on?'40':'18');x.fill();x.lineWidth=on?4:2;x.setLineDash([12,8]);x.strokeStyle=col;x.stroke();x.setLineDash([])})});
  const byId=Object.fromEntries(HS.map(h=>[h.id,h]));
  pts.forEach(f=>{const h=byId[f.properties.hotel_id];if(!h)return;const [lo,la]=f.geometry.coordinates,px=X(lo),py=Y(la);if(px<0||py<0||px>W||py>Hc)return;const r=[0,0,0,9,12,15][h.star]||9;
    if(!isEx(h)){x.beginPath();x.moveTo(px,py-r*1.3);x.lineTo(px+r*1.2,py+r);x.lineTo(px-r*1.2,py+r);x.closePath();x.fillStyle='#C0392B'}else{x.beginPath();x.arc(px,py,r,0,7);x.fillStyle=ZC[h.zone]}
    x.fill();x.lineWidth=2.5;x.strokeStyle='#fff';x.stroke();
    if(h.zone===z){x.font='600 20px Helvetica, Arial';x.lineWidth=5;x.strokeStyle='rgba(255,255,255,.9)';const t=h.name.split(',')[0];x.strokeText(t,px+r+5,py+6);x.fillStyle='#14213D';x.fillText(t,px+r+5,py+6)}});
  x.fillStyle='rgba(255,255,255,.92)';x.fillRect(16,Hc-70,560,54);x.font='18px Helvetica, Arial';x.fillStyle='#14213D';x.fillText(`${z} ${ZT[z]} · circles = existing hotels (size = stars) · red = pipeline`,28,Hc-38);x.font='14px Helvetica, Arial';x.fillStyle='#4A5468';x.fillText('Basemap: embedded QGIS export (Esri World Topographic). Zones are analytical, not statutory.',28,Hc-20);
  try{return{url:c.toDataURL('image/jpeg',.88),ar:Hc/W}}catch(e){return null}
}
const P_=s=>String(s==null?'':s).replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/฿\s?/g,'THB ').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/→/g,'->').replace(/≈/g,'~').replace(/[✓]/g,'Y').replace(/[✕]/g,'N').replace(/◐/g,'P').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/ρ/g,'rho').replace(/[^\x00-\xFF–—·×²€]/g,'');
async function downloadPDF(){
  const btn=$('#pdfbtn');const old=btn.textContent;btn.disabled=true;btn.textContent='Preparing PDF…';
  try{
  if(!window.jspdf){btn.textContent='PDF library unavailable';return}
  const L=LAST||runAdvisor(),T=L.T,P=L.P,z=AV.zone,O=T&&T.ops,res=L.verdict,{jsPDF}=window.jspdf;
  const doc=new jsPDF({unit:'mm',format:'a4',compress:true}),PW=210,PH=297,M=18,CW=PW-2*M,NAVY=[20,33,61],GOLD=[140,106,47],INK=[27,26,24],MUTE=[110,115,125];let y=0,secN=0;
  const color=c=>doc.setTextColor(...c);
  const newPage=()=>{doc.addPage();y=M+8};const need=h=>{if(y+h>PH-M-6)newPage()};
  const H1=t=>{const un=t==='Executive summary'||t==='Assumptions & sources';if(!un)secN++;if(y>M+60)newPage();else need(30);doc.setFont('helvetica','normal');doc.setFontSize(9);color(GOLD);doc.text(un?'':String(secN).padStart(2,'0'),M,y);doc.setFontSize(17);color(NAVY);doc.text(P_(t).toUpperCase(),M+9,y);y+=3;doc.setDrawColor(...NAVY);doc.setLineWidth(.4);doc.line(M,y,PW-M,y);y+=7};
  const H2=t=>{need(12);doc.setFont('helvetica','bold');doc.setFontSize(9.5);color(NAVY);doc.text(P_(t).toUpperCase(),M,y);y+=5};
  const Pg=(t,o={})=>{doc.setFont('helvetica',o.b?'bold':'normal');doc.setFontSize(o.s||9.5);color(o.c||INK);const ls=doc.splitTextToSize(P_(t),o.w||CW);const lh=(o.s||9.5)*.45;need(ls.length*lh+1);doc.text(ls,o.x||M,y);y+=ls.length*lh+(o.after??2.5)};
  const Bul=a=>a.filter(Boolean).forEach(t=>{doc.setFillColor(...GOLD);need(5);doc.circle(M+1.2,y-1.2,.7,'F');Pg(t,{x:M+4,w:CW-4,after:1.5})});
  const KPI=items=>{const n=Math.min(4,items.length),w=CW/n;for(let i=0;i<items.length;i+=n){need(16);items.slice(i,i+n).forEach(([v,l],j)=>{doc.setFont('helvetica','bold');doc.setFontSize(12.5);color(NAVY);doc.text(doc.splitTextToSize(P_(v),w-3)[0],M+j*w,y+5);doc.setFont('helvetica','normal');doc.setFontSize(7);color(MUTE);doc.text(P_(l).toUpperCase(),M+j*w,y+9.5)});y+=14}};
  const Tbl=(head,rows,wr,o={})=>{const ws=wr.map(r=>r*CW),fs=o.s||8,pad=1.6,lh=fs*.42;const hdr=()=>{need(8);doc.setFillColor(...NAVY);doc.rect(M,y,CW,6.2,'F');doc.setFont('helvetica','bold');doc.setFontSize(fs-.5);doc.setTextColor(255,255,255);let x=M;head.forEach((h,i)=>{doc.text(P_(h),o.num&&o.num.includes(i)?x+ws[i]-pad:x+pad,y+4.2,{align:o.num&&o.num.includes(i)?'right':'left'});x+=ws[i]});y+=6.2};
    hdr();rows.forEach((r,ri)=>{doc.setFont('helvetica','normal');doc.setFontSize(fs);const cells=r.map((c,i)=>doc.splitTextToSize(P_(c),ws[i]-2*pad)),h=Math.max(...cells.map(c=>c.length))*lh+2.6;if(y+h>PH-M-6){newPage();hdr();doc.setFont('helvetica','normal');doc.setFontSize(fs)}
      if(o.hl&&o.hl(ri)){doc.setFillColor(241,236,224);doc.rect(M,y,CW,h,'F')}else if(ri%2){doc.setFillColor(248,246,241);doc.rect(M,y,CW,h,'F')}
      let x=M;cells.forEach((c,i)=>{color(o.bold&&o.bold(ri)?NAVY:INK);doc.setFont('helvetica',o.bold&&o.bold(ri)?'bold':'normal');const al=o.num&&o.num.includes(i);doc.text(c,al?x+ws[i]-pad:x+pad,y+lh+.8,{align:al?'right':'left'});x+=ws[i]});y+=h});y+=3};
  const IMG=(im,w=CW,cap)=>{if(!im)return;const h=w*im.ar;need(h+(cap?6:2));doc.addImage(im.url,'JPEG',M+(CW-w)/2,y,w,h);y+=h+1.5;if(cap){doc.setFontSize(7.5);color(MUTE);doc.text(P_(cap),M,y+2);y+=5}};
  const IMG2=(a,b,ca,cb)=>{const w=(CW-6)/2,h=Math.max(a?w*a.ar:0,b?w*b.ar:0);need(h+8);if(a)doc.addImage(a.url,'JPEG',M,y,w,w*a.ar);if(b)doc.addImage(b.url,'JPEG',M+w+6,y,w,w*b.ar);y+=h+2;doc.setFontSize(7.5);color(MUTE);if(ca)doc.text(P_(ca),M,y+2);if(cb)doc.text(P_(cb),M+w+6,y+2);y+=6};
  // charts
  const A=T?T.adr:null,S2=T?sec2b(L).split('<!--SPLIT-->'):null;
  const imPosC=await svgPng(firstSVG(posHTML()),1400);const [imMap1,imMap2,imSup,imCls,imPlan,imSec,imAdr,imPos,imScen,imRev,imHeat,imCum,imZone]=await Promise.all([mapPng(z,1),mapPng(z),svgPng(firstSVG(supplySVG(z)),1000),svgPng(firstSVG(clsDist(z)),1000),svgPng(firstSVG(avPlanSVG(P)),1100),svgPng(firstSVG(avSectionSVG(P)),1300),T?svgPng(firstSVG(adrSVG(A,O.S.base.adr,[r100(A.p25),r100(A.p75)])),1600):null,T?svgPng(firstSVG(posSVG(z,T)),1000):null,T?svgPng(firstSVG(scenSVG(T)),1000):null,T?svgPng(firstSVG(revCostSVG(T)),1000):null,T?svgPng(firstSVG(heatSVG(T)),1100):null,T?svgPng(firstSVG(cumSVG(T)),1000):null,
    (async()=>{const im=await loadImg(ZBAN[z].img);if(!im)return null;const c=document.createElement('canvas');c.width=1400;c.height=560;const x=c.getContext('2d');const s=Math.max(1400/im.width,560/im.height);x.drawImage(im,(1400-im.width*s)/2,(560-im.height*s)/2,im.width*s,im.height*s);try{return{url:c.toDataURL('image/jpeg',.85),ar:.4}}catch(e){return null}})()]);
  // cover
  doc.setFillColor(22,21,19);doc.rect(0,0,PW,PH,'F');if(imZone){doc.addImage(imZone.url,'JPEG',0,70,PW,PW*imZone.ar)}doc.setFillColor(22,21,19);
  doc.setFontSize(9);doc.setTextColor(201,164,92);doc.text('HORWATH HTL ASSESSMENT · PRELIMINARY FEASIBILITY SCREENING',M,30);
  doc.setFontSize(26);doc.setTextColor(255,255,255);doc.text(doc.splitTextToSize('Bangkok Riverside Hotel Development',CW),M,44);doc.setFontSize(15);doc.setTextColor(233,228,216);doc.text('Feasibility Report',M,62);
  let cy=70+PW*.4+14;doc.setFontSize(10);doc.setTextColor(201,164,92);doc.text('SITE',M,cy);doc.setTextColor(255,255,255);doc.setFontSize(11);
  doc.text(P_(`${z} ${ZT[z]} · ${fmt(AV.land)} m² · ${fmt(AV.front)} m river frontage · FAR ${fmt(AS.far,2)}`),M,cy+7);doc.text(P_(`${roadTxt()} · budget ${budT()} excl. land`),M,cy+13);
  doc.setFontSize(10);doc.setTextColor(201,164,92);doc.text('VERDICT',M,cy+27);doc.setTextColor(255,255,255);doc.setFontSize(20);doc.text(P_(VERD[res][2]),M,cy+37);doc.setFontSize(11);doc.setTextColor(233,228,216);
  doc.text(P_(T?`${T.cl.n} · ${L.con.c.n} · ${rg(T.kRange[0],T.kRange[1])} keys · ${rgB(T.inv[0],T.inv[1])}`:P.constraint),M,cy+45,{maxWidth:CW});
  doc.setFontSize(8);doc.setTextColor(150,145,135);doc.text(P_(`Generated ${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})} from the Development Advisor. Indicative screening only - not a valuation, feasibility study or planning approval.`),M,PH-16,{maxWidth:CW});
  newPage();
  // 1 executive summary
  H1('Executive summary');
  Pg(T?`Recommendation: develop a ${T.cl.n.toLowerCase()} ${L.con.c.n.toLowerCase()} hotel of ${rg(T.kRange[0],T.kRange[1])} keys for ${L.con.segs.slice(0,2).map(s=>s.g).join(' and ')} guests on the ${fmt(AV.land)} m² ${z} site, with an estimated development investment of ${rgB(T.inv[0],T.inv[1])} excluding land. Verdict: ${VERD[res][2]}.`:`Verdict: FAIL - development not recommended. Main limiting factor: ${L.limit||P.constraint} No operating or financial projections are generated for an infeasible development.`,{s:10.5,b:1,c:NAVY});
  if(T){KPI([[rg(T.kRange[0],T.kRange[1]),'Keys'],[rgB(T.inv[0],T.inv[1]),'Investment excl. land'],[`฿${fmt(O.S.cons.adr)}–${fmt(O.S.opt.adr)}`,'ADR range'],[`${AS.occ[0]}–${AS.occ[2]}%`,'Occupancy'],[`${Bm(O.S.cons.tot)}–${Bm(O.S.opt.tot)}`,'Annual revenue'],[pct(O.S.base.m),'GOP margin (base)'],[fmt(O.beOcc(O.S.base.adr)*100,0)+'%','Break-even occupancy'],[T.pb[0]==null?'n/a':rg(T.pb[0],T.pb[1]??T.pb[0],v=>fmt(v,0))+' years','Payback']]);
   {const cc=concl(L);H2('Investment conclusions');Bul(['Physical feasibility: '+cc.phys,'Market opportunity: '+cc.mkt,'Financial viability: '+cc.fin].map(P_));Pg(P_(cc.vs),{s:9,c:MUTE})}}
  // 6 physical
  H1('Physical & regulatory feasibility');Pg(`Feasibility gate: ${L.gate.st==='PASS'?'PRELIMINARILY FEASIBLE':L.gate.st}. ${L.gate.st==='FAIL'?'Confirmed regulatory violation - no hotel recommendation, programme or financial projection is produced. '+L.limit:L.gate.st==='CONDITIONAL'?'Open site conditions are marked CONDITIONAL below. '+L.gate.dd:'All modelled requirements pass. '+L.gate.dd}`,{s:10.5,b:1,c:NAVY});Tbl(['Requirement','Actual','Required','Status','Legal basis'],L.gate.items.map(g=>[g.k,g.act||g.v,g.req||'',g.st==='NO'?'NOT ELIGIBLE':g.st==='INPUT'?'USER INPUT':g.st,g.src]),[.15,.2,.29,.13,.23],{s:7});if(L.gate.alt)Pg('Compliant alternative tested: '+L.gate.alt,{s:8.5,c:MUTE});
  // 2 site & location
  H2('Site inputs');
  Tbl(['Input','Value'],[['Zone',`${z} ${ZT[z]} (${ZN[z]})`],['Land area',fmt(AV.land)+' m²'],['River frontage / plot depth',`${fmt(AV.front)} m / ${fmt(P.Dp,1)} m`],['Public road',`${roadTxt()}`],['Plot ratio (FAR)',AS.far+' (assumption, verify zoning)'],['Budget (excl. land)',Bbn(AV.budget*1e6)],['Due diligence','Confirm parcel zoning (FAR / OSR), riverbank-band coverage and heritage status with the BMA before commitment']],[.35,.65]);

  KPI([[L.park?L.park.n+' spaces':'-','Parking (MR 7, verify)'],[fmt(P.Dp,1)+' m','Plot depth'],[fmt(P.theo)+' m²','Theoretical FAR area'],[`${fmt(Math.round(P.gHi))} m²`,'Achievable GFA'],[rg(P.hLo,P.hHi,v=>fmt(v,0))+' m','Maximum height'],[P.R.none?'none':fmt(P.R.w,1)+' m','Public road'],[P.R.hr?'Allowed':'Not allowed','High-rise (MR 33)'],['6 m','River setback'],[`${P.hi.rear} m`,'Rear setback (assumed)']]);
  Pg('Main constraint: '+P.constraint,{b:1,c:NAVY});IMG2(imPlan,imSec,'Site plan: riverside bands and buildable blocks','Section: height limits (red dashed) and modelled massing');
  Tbl(['Distance from river','Share of plot','Rule'],P.bands.map(b=>[b.l,pct(b.sh),b.t]),[.2,.15,.65]);
  H2('Regulations applied');Tbl(['Regulation','Requirement','Status'],(D.regs||[]).map(r=>[r[0],r[1],r[3]]).concat([['MR 55 cl. 50 (secondary source)','Openings >= 2 m from boundary up to 9 m height; >= 3 m for 9-23 m','Secondary source'],['Rattanakosin conservation (Z2)','Height control about 16 m; FAR 3-4 at many plots','Applied as Z2 low case; verify parcel'],['BMA Building Control Ordinance 2544 cl. 49 - road-width height plane','Height at any point <= 2 x horizontal distance to the far edge of the public road; applied to each block and terrace at its road face (stepped massing)','Applied'],['Road-side setback, flood levels','Road setback 3 m (low-rise) / 6 m (tower) modelled; flood levels not applied','Assumption - verify with BMA / DPT']]),[.3,.45,.25],{s:7.2});
  // 2 location & market
  H1('Location & market demand');const ZP=D.zoneProfile;
  Tbl(['Location factor','Research (zone profile)'],[['Identity',ZP['Unique identity'][z]],['Accessibility',ZP['Accessibility'][z]],['Major attractions',ZP['Major attractions'][z]],['Future attractions',ZP['Future attractions'][z]],['Strength',ZP['Strength'][z]],['Weakness',ZP['Weakness'][z]]],[.25,.75]);
  // 3 market demand
  H2('Market demand');const hz=exist(HS).filter(h=>h.zone===z),za=nn(hz.map(h=>h.adr));
  KPI([[`฿${fmt(r100(quant(za,.25)))}–${fmt(r100(quant(za,.75)))}`,'Zone ADR (P25–P75)'],['73–76%','Bangkok occupancy 2026'],[`฿${fmt(r100(quant(za,.25)*.73))}–${fmt(r100(quant(za,.75)*.76))}`,'Indicative RevPAR'],[hz.length,'Existing hotels']]);
  Pg(`Main demand: ${ZP['Main demand'][z]}. Hotel opportunity: ${ZP['Hotel opportunity'][z]}.`);
  Tbl(['Segment','Share of zone hotels targeting it','Note'],segStats(hz).sort((a,b)=>b.u-a.u).map(s=>[s.s,pct(s.u/Math.max(1,hz.length)),'competitor positioning, not measured demand']),[.3,.35,.35]);
  Pg(`Market evidence: ${MKT.occ}. Knight Frank 1H 2026 Bangkok segment ADR: luxury ฿${fmt(MKT.seg.Luxury)}, upscale ฿${fmt(MKT.seg.Upscale)}, midscale ฿${fmt(MKT.seg.Midscale)}.`,{s:8.5,c:MUTE});
  // 4 competitive supply
  H1('Competitive landscape & ADR benchmarking');const s_=zs(z);
  KPI([[s_.ex.length,'Existing hotels'],[fmt(s_.keys),'Confirmed keys'],[fmt(s_.pipeKeys),'Identified pipeline keys'],[T?exist(HS).filter(h=>h.zone===z&&h.mclass===T.cl.m).length:'—',T?`${T.cl.m} hotels in ${z}`:'Same class']]);
  IMG2(imSup,imCls,`Existing (navy) and identified pipeline (red) keys by class, ${z}`,`Class distribution: ${z} vs all riverside zones`);
  const pipe=HS.filter(h=>h.zone===z&&!isEx(h));if(pipe.length)Tbl(['Pipeline project','Class','Keys','Status'],pipe.map(h=>[h.name,h.mclass,h.keys??'n/a',pipeOK(h)?'identified':'unverified - excluded from sums']),[.45,.2,.1,.25],{num:[2]});
  if(T){H2('ADR benchmarking');IMG(imAdr,CW,`${A.n} comparables (${A.sc}); circles adopted ADR, squares published nightly rates (not ADR); shaded = recommended range`);
   Tbl(['Comparable','Zone','Class','Keys','ADR','ADR basis','Published rate'],A.c.slice(0,10).map(h=>[h.name,h.zone,h.mclass,h.keys??'n/a','฿'+fmt(h.adr),adrKindOf(h),h.price!=null?'฿'+fmt(h.price):'n/a']),[.32,.07,.15,.08,.12,.12,.14],{num:[3,4,6]})}
  // 5 maps & amenities
  H2('Competitor maps & amenities');IMG(imMap1,CW*.9,`Map 1 - riverside hotel map, all zones (static snapshot of the interactive map)`);
  IMG(imMap2,CW,`Map 2 - ${z} competitor map (static snapshot of the interactive map)`);IMG(imPosC,CW*.8,`Competitive positioning: adopted ADR vs keys, ${z} hotels`);
  if(T){const G=L.fp.gap;const ab={'Restaurants & bars':'F&B','Rooftop / river bar':'Roof','Swimming pool':'Pool','Spa':'Spa','Wellness programme':'Well','Fitness centre':'Gym','Meeting rooms':'Meet','Ballroom':'Ball','MICE scale':'MICE','Kids’ club':'Kids','Executive lounge':'Lnge','Private pier':'Pier','Shuttle boat':'Boat'};
   Tbl(['Hotel',...AVAMX.map(a=>ab[a[0]]||a[0])],G.hs.map(h=>[h.name.split(',')[0]+(isEx(h)?'':' (pipeline)'),...AVAMX.map(a=>({Y:'Y',N:'-',P:'P',U:'?'})[a[1](h)||'U'])]),[.22,...AVAMX.map(()=>.78/AVAMX.length)],{s:7});
   Pg(`Y confirmed · - not available · P planned · ? not confirmed (never counted as absent). Saturated (>= 70% of hotels): ${G.sat.join(', ')||'none'}. Underserved (<= 30% of hotels with known data): ${G.under.join(', ')||'none identified'}.`,{s:8,c:MUTE})}
  // 7 classification
  H1('Hotel classification & budget feasibility');
  Tbl(['Classification','Keys','Investment','Regulatory','Budget','Market','Cash yield','Overall','Main reason'],(AV.cls.has('open')?L.tests:L.selT).map(t=>[t.cl.n,t.kRange?rg(t.kRange[0],t.kRange[1]):'-',t.inv?rgB(t.inv[0],t.inv[1]):'-',t.dim.reg,t.dim.bud,t.dim.mkt,t.yield!=null&&isFinite(t.yield)?pct(t.yield,1):'-',t.res,t.why]),[.12,.08,.13,.09,.08,.08,.08,.11,.23],{s:7,num:[1,2,6],hl:i=>(AV.cls.has('open')?L.tests:L.selT)[i]===T,bold:i=>(AV.cls.has('open')?L.tests:L.selT)[i]===T});
  Pg('PASS requires the site, budget, comparables and base-case cash flow to work and site-specific legal conditions to be verified; unverified conditions give CONDITIONAL; any unmet mandatory requirement gives FAIL.',{s:8,c:MUTE});
  if(T){// 8 development
   H1('Development recommendation & amenities');const F=L.fp,pr=avProgramme(T,L.con),m0=massFor(P.lo,F.g[0]),m1=massFor(P.hi,F.g[1]);
   Pg(`${T.cl.n} ${L.con.c.n}: ${L.con.c.tag}. ${ZP['USP'][z]}. Target customers: ${L.con.segs.map(s=>s.g).join(', ')}.`,{b:1,c:NAVY});
   KPI([[rg(T.kRange[0],T.kRange[1]),'Keys'],[`${fmt(Math.round(F.g[0]))}–${fmt(Math.round(F.g[1]))} m²`,'Programme GFA'],[rg(Math.min(m0.st,m1.st),Math.max(m0.st,m1.st))+' storeys','Height '+rg(Math.min(m0.h,m1.h),Math.max(m0.h,m1.h),v=>fmt(v,0))+' m'],[L.rv!=null?pct(L.rv/T.K):'n/a','River-view rooms']]);
   Tbl(['Room type','Keys','Share','Size m²'],pr.rooms.map(r=>[r.n,r.k,pct(r.k/T.K),Math.round(r.sz)]),[.4,.2,.2,.2],{num:[1,2,3]});
   Tbl(['Facility','Quantity / capacity','Area m²','Priority'],F.rows.map(r=>[r.n,r.q,r.inGFA?rg(r.lo,r.hi):'outdoor',r.p]),[.3,.35,.15,.2],{num:[2]});
   const ga=sum(F.parts.map(p=>p.a));Tbl(['Area allocation','m²','Share'],F.parts.map(p=>[p.n,fmt(Math.round(p.a)),pct(p.a/ga)]).concat([['Total',fmt(Math.round(ga)),'100%']]),[.5,.25,.25],{num:[1,2],bold:i=>i===F.parts.length});
   if(F.cut.length)Pg('Dropped to fit the floor area: '+F.cut.join(', ')+'.',{s:8,c:MUTE});
   // 9 operating
   H1('Operating performance');const r=(l,f)=>[l,...O.sc.map(f)];
   Tbl([`${T.K} keys`,'Conservative','Base case','Optimistic'],[r('ADR',s=>'฿'+fmt(s.adr)),r('Occupancy',s=>s.occ+'%'),r('RevPAR',s=>'฿'+fmt(r10(s.revpar))),r('Room revenue',s=>Bm(s.room)),r('F&B and ancillary',s=>Bm(s.fb+s.ot)),r('Total revenue',s=>Bm(s.tot)),r('Operating cost',s=>Bm(s.ox)),r('GOP',s=>Bm(s.gop)),r('GOP margin',s=>pct(s.m)),r('Cash flow after fees, reserve, tax',s=>Bm(s.ebitda))],[.34,.22,.22,.22],{num:[1,2,3],bold:i=>[5,7].includes(i)});
   IMG(imScen,CW*.7,'Revenue, GOP and cash flow by scenario (THB M)');
   Pg(`ADR cases are the 25th, 50th and 75th percentile of comparables; occupancy ${AS.occ.join(' / ')}% (${MKT.occ}). Keys are fixed in all cases.`,{s:8,c:MUTE});
   // 10 investment
   H1('Investment & break-even analysis');const iv=T.iv,beO=[O.beOcc(O.S.opt.adr),O.beOcc(O.S.cons.adr)].map(v=>v*100),beA=[O.beAdr(O.S.opt.occ),O.beAdr(O.S.cons.occ)];
   Tbl(['Investment component','Low','High'],[['Construction (incl. waterfront'+(iv[0].hard!==iv[1].hard?'':'')+' premium)',Bm(iv[0].hard),Bm(iv[1].hard)],['Fees, contingency, pre-opening, other',Bm(iv[0].soft),Bm(iv[1].soft)],['FF&E and OS&E',Bm(iv[0].ffe),Bm(iv[1].ffe)],['Total development investment',Bm(iv[0].tot),Bm(iv[1].tot)],['Per key',Bm(iv[0].tot/T.K),Bm(iv[1].tot/T.K)],['Budget surplus / (shortfall)',Bm(AV.budget*1e6-iv[0].tot),Bm(AV.budget*1e6-iv[1].tot)]],[.5,.25,.25],{num:[1,2],bold:i=>i===3});
   Tbl(['Break-even measure','Value'],[['Fixed operating cost per year',Bm(O.Fx)],['Variable operating cost',pct(O.v)+' of revenue'],['Break-even occupancy (GOP = 0)',`${fmt(beO[0],0)}-${fmt(beO[1],0)}%`],['Break-even ADR (GOP = 0)',`฿${fmt(r100(beA[0]))}-${fmt(r100(beA[1]))}`],['Break-even revenue',Bm(O.Fx/(1-O.v))],['Investment payback (base cash flow)',T.pb[0]==null?'not recovered':rg(T.pb[0],T.pb[1]??T.pb[0],v=>fmt(v,0))+' years']],[.6,.4],{num:[1]});
   IMG2(imRev,imCum,'Revenue vs operating cost by occupancy (base ADR)','Cumulative cash flow, mid investment (cons. / base / opt.)');IMG(imHeat,CW*.8,'Annual cash flow (THB M) by ADR and occupancy');
   Pg('Operating break-even sets GOP to zero. Investment recovery uses cash flow after management fees, FF&E reserve, property tax and insurance, with ramp-up; undiscounted, pre-tax, pre-finance, excluding land.',{s:8,c:MUTE})}
  if(!T){['Development recommendation & amenities','Operating performance','Investment & break-even analysis'].forEach(t=>{H1(t);Pg(P_('Not generated: the development fails the feasibility gate. '+(L.limit||P.constraint)+' No operating or financial projections are produced for an infeasible development.'))})}
  // 11 final & risks
  H1('Final investment recommendation');Pg(`${VERD[res][2]}${T?`: ${T.cl.n} ${L.con.c.n.toLowerCase()}, ${rg(T.kRange[0],T.kRange[1])} keys, ${rgB(T.inv[0],T.inv[1])}.`:'.'}`,{s:12,b:1,c:NAVY});if(T){const cc=concl(L);Pg(P_(cc.vs),{s:9.5});H2('Main investment risks');Bul(cc.risks.map(P_))}
  if(T&&T.conds&&T.conds.length){H2('Conditions to resolve');Bul(T.conds.map(c=>c.charAt(0).toUpperCase()+c.slice(1)+'.'))}
  H2('Key risks');Bul([P.constraint,T&&A.proxy?`ADR benchmark is thin: ${A.nPrim||0} same-class comparable${A.nPrim===1?'':'s'} in the zone${A.nSec?`, plus ${A.nSec} class-adjusted secondary (${A.srcCls})`:`; scaled from ${A.srcCls} by citywide class medians`}.`:T&&A.expanded?`ADR uses ${A.nPrim} primary + ${A.nSec} class-adjusted secondary comparables (${A.srcCls}).`:null,T&&['Limited','Low'].includes(A.q.lvl)?`${A.q.lvl} ADR data confidence (${A.q.score}/100): ${A.n} same-zone hotel${A.n===1?'':'s'}.`:null,'Riverbank height bands are partly verified and vary by stretch; parcel zoning, FAR and road status are unconfirmed.',(S.land*AS.far>4000||(T&&T.K>=80))?'An EIA is likely (>= 80 rooms or >= 4,000 m2), adding time and cost.':null,'Occupancy, operating cost, fee and construction cost figures are assumptions; guest demand is not measured.']);
  H2('Next steps');Bul(['Parcel survey, title and zoning confirmation (BMA).','Road right-of-way and access confirmation; riverbank ordinance coverage.','Operator proposals and a market study to validate ADR and occupancy.']);
  // 12 assumptions & sources
  H1('Assumptions & sources');
  Tbl(['Class','Cost THB/m2','Cost/key THB M (check)','FF&E THB M/key','GFA m2/key','Min keys','GOP % base'],CL7.map(c=>[c.n,`${fmt(c.cost[0])}-${fmt(c.cost[1])}`,`${c.key[0]}-${c.key[1]}`,`${c.ffe[0]}-${c.ffe[1]}`,`${c.gpk[0]}-${c.gpk[1]}`,c.kmin,c.gopm]),[.18,.18,.16,.14,.12,.1,.12],{s:7.5,num:[1,2,3,4,5,6]});
  Tbl(['Assumption','Value'],[['Construction area / FAR area',AS.cfa],['Waterfront / high-rise premium',`${AS.wf}% / ${AS.hr}%`],['Fees / contingency / pre-opening / other',`${AS.fees}% / ${AS.cont}% / ${AS.pre}% / ${AS.oth}%`],['Occupancy cons / base / opt',AS.occ.join(' / ')+'%'],['Fixed share of operating cost',AS.fixed+'%'],['Management fee',`${AS.mgmt[0]}% revenue + ${AS.mgmt[1]}% GOP`],['FF&E reserve; tax & insurance',`${AS.ffeRes}%; ${AS.tax}% of revenue`],['Ramp-up years 1-2',AS.ramp.join('% / ')+'%'],['Floor-to-floor',AS.f2f+' m']],[.6,.4],{s:7.5});
  H2('Sources');Bul(['Bangkok Riverside Hotels by Zone workbook (47 hotels, 288 room types) and GIS package (hotel points, zone polygons).','Arcadis Construction Cost Handbook 2026, Bangkok Q4 2025 hotel construction costs: '+ARCURL,'Knight Frank, Bangkok & Phuket Hotel Market 1H 2026 and 2H 2025; Cushman & Wakefield, Bangkok Hotel MarketBeat Q2 2026.',...(D.regs||[]).map(r=>`${r[0]}: ${String(r[4]||'').split('|')[0].trim()}`)]);
  // footers
  const N=doc.getNumberOfPages();for(let i=2;i<=N;i++){doc.setPage(i);doc.setDrawColor(221,214,200);doc.setLineWidth(.2);doc.line(M,PH-12,PW-M,PH-12);doc.setFontSize(7.5);doc.setTextColor(...MUTE);doc.text('Bangkok Riverside Hotel Development · Feasibility Report · '+P_(`${z} ${ZT[z]}`),M,PH-7.5);doc.text(`Page ${i} of ${N}`,PW-M,PH-7.5,{align:'right'});doc.setFontSize(7);doc.text('Horwath HTL Assessment',PW-M,10,{align:'right'})}
  const fn=`Bangkok-Riverside-Feasibility-${z}-${new Date().toISOString().slice(0,10)}.pdf`;
  try{doc.save(fn)}catch(e){window.open(doc.output('bloburl'),'_blank')}
  window._lastPdf=doc;
  }catch(e){console.error(e);btn.textContent='PDF failed — retry';setTimeout(()=>{btn.textContent=old;btn.disabled=false},3000);return}
  btn.textContent=old;btn.disabled=false;
}
