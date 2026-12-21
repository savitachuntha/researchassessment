'use strict';
/* ===== Regulatory engine v2: verified Bangkok rules, hard stop on confirmed violations, three-group feasibility card =====
   Sources: BMA Building Control Ordinance B.E. 2544 cl. 49 (height ≤ 2 × distance to far road edge), cl. 50 (road setbacks),
   cl. 55 (open space around buildings), cl. 84 (hotel parking), cl. 88 (vehicle entrance ≥ 6 m / 3.5 m one-way),
   cl. 90 (car parks ≥ 15 spaces → public road ≥ 6 m); MR 33 cl. 2 (high-rise / extra-large: ≥ 12 m frontage on a ≥ 10 m road,
   > 30,000 m² needs ≥ 18 m); MR 55 cl. 42 (6 m from the river), cl. 50 (2 m / 3 m openings); MR 41 (no one-way aisle with 90° bays). */
const XLT=10000,XLT2=30000;
parkingOf=function(L){const T=L.T;if(!T||!L.fp)return null;const n=parkReq(T.K),area=n*30,allow=L.fp.gm*(AS.cfa-1);return{n,area,allow,ok:area<=allow}};
/* status: PASS (green) · COND (amber, unverified) · FAIL (red, confirmed violation → hard stop) · NO (red, restriction that removes an option but leaves a compliant alternative) */
function Lo_over(P){const R=P.R;return P.lo.blk.find(b=>b.st*AS.f2f>Math.min(b.x0<15?8:b.x0<45?16:P.lo.tower?Infinity:22.9,R.none?Infinity:2*(R.w+P.Dp-b.x0-b.d),P.her?16:Infinity)+.01)}
feasGate=function(L){const P=L.P,R=P.R,E=P.hi,ver=AV.verified,it=[];
  const add=(g,k,act,req,st,src,o={})=>it.push({g,k,v:act,act,req,st,src,...o});
  const rs=roadSetback(R),T=L.T,K=T?T.K:null,pk=K?parkReq(K):null,minK=Math.min(...CL7.map(c=>c.kmin));
  // 1 · site parameters
  add(1,'Plot',`${fmt(AV.front,AV.front%1?1:0)} × ${fmt(P.Dp,1)} m`,'depth > 17 m (6 m river setback + 11 m room floor)',P.Dp<=17||AV.front<8?'FAIL':'PASS','Rectangular plot; design minimum',{big:`${fmt(AV.front,AV.front%1?1:0)} × ${fmt(P.Dp,0)} m`,sub:`${fmt(AV.land)} m²`,fail:P.Dp<=17?'depth needs > 17 m':'width needs ≥ 8 m'});
  if(R.none)add(1,'Public road','no direct access','≥ 6 m public road for ≥ 15 parking spaces','COND','BMA cl. 90 · legal access right to verify',{big:'none',sub:'access right to verify'});
  else add(1,'Public road',`${fmt(R.w,R.w%1?1:0)} m`,R.w<3.5?'≥ 3.5 m for any vehicle entrance':R.w<6?'≥ 6 m for ≥ 15 spaces (rooms capped at 50)':'≥ 6 m',R.w<3.5?'FAIL':'PASS','BMA cl. 88 / cl. 90',{big:`${fmt(R.w,R.w%1?1:0)} m`,sub:R.w<6?'≤ 50 rooms':'≥ 6 m',fail:`needs ≥ 3.5 m`});
  if(!R.none)add(1,'Road frontage',`${fmt(R.rf,R.rf%1?1:0)} m`,'≥ 6 m vehicle entrance (two-way; 90° bays cannot use a one-way aisle)',R.rf<6?'FAIL':'PASS','BMA cl. 88 · MR 41',{big:`${fmt(R.rf,R.rf%1?1:0)} m`,sub:'entrance fits',fail:'needs ≥ 6 m'});
  // 2 · restrictions
  add(2,'River setback','6 m no-build; ≤ 8 m to 15 m, ≤ 16 m to 45 m','as applied',ver?'PASS':'COND','MR 55 cl. 42 · BMA riverbank band (coverage to verify)',{big:'6 m',sub:'bands ≤ 8 / 16 m'});
  add(2,'Road setback',R.none?'3 m to neighbour':`${fmt(E.rear,1)} m`,R.none?'≥ 3 m (openings)':`≥ ${fmt(Math.max(rs,E.tower?6:2),1)} m (road ${fmt(R.w,R.w%1?1:0)} m${E.tower?'; 6 m high-rise fire lane':''})`,'PASS',R.none?'MR 55 cl. 50':`BMA cl. 50${R.w<10?': 6 m from road centreline':R.w<=20?': 1/10 of road width':': 2 m'} · cl. 55`,{big:`${fmt(E.rear,1)} m`,sub:'road side'});
  add(2,'Side setbacks',[...new Set(E.blk.map(b=>b.side))].join(' / ')+' m','2 m (≤ 9 m) · 3 m (9–23 m) · 6 m high-rise','PASS','MR 55 cl. 50 · MR 33',{big:[...new Set(E.blk.map(b=>b.side))].join('/')+' m',sub:'by height'});
  const rmx=regMaxOf(P);add(2,'Height limit',rmx===Infinity?'FAR-limited':`${fmt(rmx,0)} m`,`bands 8 / 16 m${R.hr?'':' · < 23 m'} · road plane 2:1${P.her?' · heritage 16 m':''}`,P.her?'COND':'PASS','BMA cl. 49 · riverbank band · MR 33',{big:rmx===Infinity?'FAR':`${fmt(rmx,0)} m`,sub:'regulatory max'});
  add(2,'High-rise',R.hr?'eligible':'not eligible',`road ≥ 10 m and frontage ≥ 12 m on it`,R.hr?'PASS':'NO','MR 33 cl. 2',{big:R.hr?'Eligible':'Not eligible',sub:R.hr?(R.w>=18?'XL unrestricted':'XL ≤ 30,000 m²'):(R.none?'no road':R.w<10?`road ${fmt(R.w,R.w%1?1:0)} < 10 m`:`frontage ${fmt(R.rf,0)} < 12 m`),fail:R.none?'no public road':R.w<10?`road ${fmt(R.w,R.w%1?1:0)} m < 10 m`:`frontage ${fmt(R.rf,0)} m < 12 m`});
  // 3 · potential
  const tfa=P.gHi*AS.cfa,xlCap=R.hr?(R.w>=18?Infinity:XLT2):XLT;
  add(3,'Max FAR-permitted GFA',`${fmt(Math.round(P.theo))} m²`,`land × FAR ${fmt(AS.far,2)} = ${fmt(Math.round(P.theo))} m²; building envelope capacity ${fmt(Math.round(P.envCap??P.gHi))} m²; total floor area incl. parking < ${xlCap===Infinity?'no cap':fmt(xlCap)+' m²'}`,tfa>=xlCap?'FAIL':ver?'PASS':'COND','Envelope model · FAR (zoning to verify) · MR 33',{big:`${fmt(Math.round(P.theo))} m²`,sub:`envelope ${fmt(Math.round(P.envCap??P.gHi))} m²`,fail:'at XL threshold'});
  const over=E.blk.find(b=>b.st*AS.f2f>b.cap+.01)||P.lo.blk.find(b=>b.st*AS.f2f>b.cap+.01);
  add(3,'Proposed height',`${fmt(P.hHi,0)} m (${E.st} fl)`,`≤ ${rmx===Infinity?'envelope':fmt(rmx,0)+' m'}`,over?'FAIL':'PASS','Massing inside legal envelope',{big:`${fmt(P.hHi,0)} m`,sub:`${E.st} floors · max ${rmx===Infinity?'FAR':fmt(rmx,0)+' m'}`,fail:'exceeds envelope'});
  {const hr_=P.hHi>=23,xl_=tfa>=XLT;add(3,'Building type',hr_?'high-rise':xl_?'extra-large, below 23 m':'low-rise, non-XL',(hr_||xl_)?'MR 33: ≥ 12 m frontage on a ≥ 10 m road':'< 23 m and total floor area < 10,000 m²',((hr_||xl_)&&!R.hr)?'FAIL':'PASS','MR 33 cl. 1–2',{big:hr_?'High-rise':xl_?'Extra-large':'Low-rise',sub:hr_?'≥ 23 m':xl_?'≥ 10,000 m² total':'< 23 m · < 10,000 m²',fail:'needs 10 m road'})}
  const hiR=E.tower&&P.hHi>=23;const plates=E.blk.filter(b=>b.d>=11&&b.w>=12).map(b=>b.plate),mxP=plates.length?Math.max(...plates):0;
  add(3,'Room floorplate',mxP?`${fmt(Math.round(mxP))} m²`:'none ≥ 12 × 11 m','≥ 400 m² (design assumption)',mxP<MINPLATE[0]?'FAIL':mxP<MINPLATE[1]?'COND':'PASS','Design assumption — double-loaded corridor',{big:mxP?`${fmt(Math.round(mxP))} m²`:'—',sub:'largest room floor',fail:'needs ≥ 250 m²'});
  if(pk!=null){const v15=pk>=15&&(R.none||R.w<6);add(3,'Parking',`${pk} spaces (${K} rooms)`,`${pk>=15?'public road ≥ 6 m':'< 15 spaces: no road-width minimum'} · ≈ ${fmt(pk*30)} m²`,v15?'FAIL':(L.park&&!L.park.ok)?'COND':'PASS','BMA cl. 84 / cl. 90',{big:`${pk}`,sub:'spaces required',fail:'road needs ≥ 6 m'})}
  else add(3,'Parking',R.none||R.w<6?'≤ 14 spaces → ≤ 50 rooms':'per rooms','BMA cl. 84: 10 for 30 rooms, +1/5 rooms to 100, +1/10 above','COND','BMA cl. 84 / cl. 90',{big:R.none||R.w<6?'≤ 50':'—',sub:R.none||R.w<6?'rooms max':'no scheme'});
  if(!R.hr&&minK>KCAP())void 0;
  const st=it.some(g=>g.st==='FAIL')?'FAIL':it.some(g=>g.st==='COND')?'CONDITIONAL':'PASS';
  it.forEach(g=>{if(g.st==='COND')g.st='CONDITIONAL'});
  const alt=[!R.hr?`High-rise not permitted: a low-rise scheme below 23 m and below 10,000 m² total floor area was tested`:null,(R.none||(!R.none&&R.w<6&&R.w>=3.5))?'Road under 6 m: rooms capped at 50 so parking stays under 15 spaces (BMA cl. 90)':null,P.her?'Heritage 16 m case tested as the low case':null].filter(Boolean).join('; ');
  return{items:it,st,alt,verify:it.filter(g=>g.st==='CONDITIONAL').map(g=>g.k)}};
/* hard stop: no regulatory feasibility → no recommendation, programme, projections or break-even, for any class */
const _runAdv7=runAdvisor;
runAdvisor=function(){const L=_runAdv7();
  if(L.gate&&L.gate.st==='FAIL'){const f=L.gate.items.find(g=>g.st==='FAIL');L.limit=`${f.k}: ${f.act}${f.req?' — required '+f.req:''}.`;L.T=null;L.verdict='FAIL';L.fp=null;L.park=null;
    L.tests.forEach(t=>{t.res='FAIL';t.why='Site fails the regulatory gate: '+L.limit;t.kRange=null;t.inv=null;t.ops=null;t.yield=null;t.pb=[null,null];t.pbMid=null;t.dim={reg:'FAIL',bud:'—',mkt:'—'};t.budTxt='—'})}
  LAST=L;return L};
/* ---------- three-group feasibility card ---------- */
const GS={PASS:['ok','✓'],CONDITIONAL:['warn','!'],FAIL:['bad','✕'],NO:['bad','✕'],ASSUMED:['na','i'],INPUT:['na','i']};
tGate=function(L){const G=L.gate,grp=(n,t)=>`<div class="gg"><div class="ggh">${t}</div><div class="ggc">${G.items.filter(g=>g.g===n).map(g=>`<div class="gc ${GS[g.st][0]}" title="${esc(g.k+': '+g.act+' · required '+g.req+' · '+g.src)}"><small>${g.k}</small><b>${g.big}</b><i>${(g.st==='FAIL'||g.st==='NO')?esc(g.fail||('needs '+g.req)):esc(g.sub||'')}</i></div>`).join('')}</div></div>`;
  return grp(1,'Site parameters')+grp(2,'Development restrictions')+grp(3,'Development potential')+
  (G.st==='FAIL'?`<div class="gfail">✕ ${esc(L.limit)}</div>`:G.alt?`<div class="dl">${esc(G.alt)}</div>`:'')};
XEXP.dGate=L=>{const P=L.P,E=P.hi,G=L.gate,lab={PASS:'PASS',CONDITIONAL:'CONDITIONAL',FAIL:'FAIL',NO:'NOT ELIGIBLE',ASSUMED:'ASSUMED',INPUT:'USER INPUT'};
  const rows=[1,2,3].map(n=>`<tr class="gsec"><td colspan="5">${['','Site parameters','Development restrictions','Development potential'][n]}</td></tr>`+G.items.filter(g=>g.g===n).map(g=>`<tr class="${GS[g.st][0]}"><td><b>${g.k}</b></td><td>${esc(g.act)}</td><td>${esc(g.req)}</td><td><span class="gst ${GS[g.st][0]}">${lab[g.st]}</span></td><td>${esc(g.src)}</td></tr>`).join('')).join('');
  return `<div class="xk">${kp([[G.st==='PASS'?'Preliminarily feasible':G.st==='CONDITIONAL'?'Conditional':'Fail','Regulatory gate'],[fmt(Math.round(P.theo))+' m²','Max FAR-permitted GFA'],[regMaxOf(P)===Infinity?'FAR-limited':fmt(regMaxOf(P),0)+' m','Regulatory max height'],[fmt(P.hHi,0)+' m','Proposed height']])}</div>
  ${G.st==='FAIL'?`<p class="gfail">✕ ${esc(L.limit)} No hotel recommendation, room programme, operating projection or break-even is produced.</p>`:''}
  <table class="avt xt gate2"><thead><tr><th>Requirement</th><th>Actual</th><th>Required</th><th>Status</th><th>Legal basis</th></tr></thead><tbody>${rows}</tbody></table>${G.alt?`<p class="avnote">Compliant alternatives tested: ${esc(G.alt)}.</p>`:''}<p class="gdd">${G.dd?esc(G.dd):''}</p>
  <h4>Envelope calculation (high case)</h4>${tbl(['Block','From river','Depth × width','Plate m²','Storeys','Height','GFA m²'],E.blk.map(b=>[b.n,`${fmt(b.x0,0)}–${fmt(b.x0+b.d,0)} m`,`${fmt(b.d,1)} × ${fmt(b.w,1)} m`,fmt(Math.round(b.plate)),b.st,fmt(b.st*AS.f2f,0)+' m',fmt(Math.round(b.gfa))]),[3,4,5,6])}
  <h4>Rules applied</h4><ul class="avnote"><li>BMA Building Control Ordinance 2544 cl. 49: height at any point ≤ 2 × horizontal distance to the far edge of the public road (applied at each block's road face).</li><li>cl. 50: road setback for commercial / large buildings — road < 10 m: 6 m from the centreline; 10–20 m: 1/10 of the road width; > 20 m: 2 m.</li><li>cl. 55: open space around buildings (2 m above 15 m). cl. 84: hotel parking — 10 spaces for the first 30 rooms, +1 per 5 rooms to 100, +1 per 10 rooms above. cl. 88: vehicle entrance ≥ 6 m (3.5 m one-way). cl. 90: car parks of 15+ spaces must connect to a public road ≥ 6 m.</li><li>MR 33 cl. 2: high-rise (≥ 23 m) or extra-large (≥ 10,000 m²) buildings need ≥ 12 m of frontage on a ≥ 10 m road; > 30,000 m² needs ≥ 18 m. Total floor area includes parking (×${AS.cfa}).</li><li>MR 55 cl. 42: 6 m setback from the river; cl. 50: 2 m / 3 m from boundaries for openings; riverside 8 m / 16 m bands from the BMA riverbank control (coverage of the stretch to verify).</li><li>Unverified: FAR / OSR zoning of the parcel, riverbank band coverage, heritage controls, the 400 m² floorplate design minimum. Verify all with the BMA district office before commitment.</li></ul>`};
/* zone picture in the recommendation banner */
const _renderReport7=renderReport;
renderReport=function(){_renderReport7();const b=$('#dash .dtop.rec');if(!b)return;const z=AV.zone;
  b.insertAdjacentHTML('afterbegin',`<div class="rzimg" style="background-image:url(${ZBAN[z].img});background-position:${ZBAN[z].pos}" role="img" aria-label="${esc(z+' '+ZT[z])}"><span><b>${z}</b>${esc(ZT[z])}</span></div>`)};
