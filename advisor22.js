'use strict';
/* ===== advisor22 · room-size benchmark audit =====
   Equivalent room types only (entry room · mid-range room · entry suite), cleaned of missing, mis-categorised and implausible sizes.
   Same-zone, same-class hotels first; same-class hotels from other zones are added ONLY when fewer than 3 local hotels have usable data,
   and are always labelled external references. Other classes are never used. */
const RM_ROOM_BAD=/cottage|house|villa|penthouse|residence|bedroom|family|connecting|largest|presidential|duplex|loft|suite|royal|grand/i,
  RM_SUITE_BAD=/(two|three|four|2|3|4)[- ]?bedroom|presidential|royal|penthouse|largest|grand|duplex|villa/i,
  RM_LIM={room:[14,75],suite:[25,150]};
const RMCACHE=new Map();
function roomData(h){if(RMCACHE.has(h.id))return RMCACHE.get(h.id);
  const rows=D.rooms.filter(r=>r['Hotel No.']===h.id),rm=[],su=[],ex=[];let types=0,suites=0;
  rows.forEach(r=>{const sz=r['Size (m²)'],nm=String(r['Room Type']||'').trim(),cat=r.Category;
    if(typeof sz!=='number'||!isFinite(sz)||sz<=0){ex.push({n:nm,sz:null,why:'size missing / not confirmed'});return}
    types++;if(cat==='Suite')suites++;
    if(cat==='Room'){if(sz<RM_LIM.room[0]||sz>RM_LIM.room[1])ex.push({n:nm,sz,why:`implausible standard-room size (${RM_LIM.room[0]}–${RM_LIM.room[1]} m² accepted)`});
      else if(RM_ROOM_BAD.test(nm))ex.push({n:nm,sz,why:'not a standard room (house, family, multi-bedroom or connecting type)'});else rm.push(sz)}
    else if(cat==='Suite'){if(sz<RM_LIM.suite[0]||sz>RM_LIM.suite[1])ex.push({n:nm,sz,why:`not an entry suite (${RM_LIM.suite[0]}–${RM_LIM.suite[1]} m² accepted)`});
      else if(RM_SUITE_BAD.test(nm))ex.push({n:nm,sz,why:'not an entry suite (multi-bedroom, presidential, penthouse or villa type)'});else su.push(sz)}
    else ex.push({n:nm,sz,why:`${cat||'unclassified'} category — not an equivalent room type`})});
  rm.sort((a,b)=>a-b);su.sort((a,b)=>a-b);
  const o={h,entry:rm.length?rm[0]:null,mid:rm.length?median(rm):null,suite:su.length?su[0]:null,types,suites,ex};RMCACHE.set(h.id,o);return o}
/* evidence for one tier: local same-class hotels first, external same-class references only when < 3 local */
function roomTier(cl,key){const ex=exist(HS).filter(h=>h.id!==39),same=h=>cl.ultra?h.mclass==='Luxury':h.mclass===cl.m,
  loc=cl.ultra?[]:ex.filter(h=>same(h)&&h.zone===AV.zone).map(roomData).filter(p=>p[key]!=null),
  ext=ex.filter(h=>same(h)&&(cl.ultra||h.zone!==AV.zone)).map(roomData).filter(p=>p[key]!=null);
  let use=loc.length>=3?loc:[...loc,...ext],isExt=loc.length<3;
  if(cl.ultra){const m=median(use.map(p=>p[key]));use=use.filter(p=>p[key]>=m)}
  const v=use.map(p=>p[key]).sort((a,b)=>a-b);
  return{use,v,nLoc:use.filter(p=>p.h.zone===AV.zone&&!cl.ultra).length,nExt:use.filter(p=>cl.ultra||p.h.zone!==AV.zone).length,ext:isExt&&use.length>0}}
function roomSizes(cl){const t=roomTier(cl,'entry'),a=t.v,lo=Math.round(quant(a,.25)||25),hi=Math.round(quant(a,.75)||35),std=(lo+hi)/2,M=cl.mix,avg=(M[0]*std+M[1]*std*1.25+M[2]*std*2.2)/100;
  return{lo,hi,std,prem:Math.round(std*1.25),suite:Math.round(std*2.2),avg,n:a.length,nLoc:t.nLoc,nExt:t.nExt,ext:t.ext}}
function roomBench(T,A){const cl=T.cl,rs=T.rsz,M=cl.mix,mk=key=>{const t=roomTier(cl,key),v=t.v;return{n:v.length,min:v[0],med:median(v),max:v[v.length-1],nLoc:t.nLoc,nExt:t.nExt,ext:t.ext,use:t.use}};
  const e=mk('entry'),m=mk('mid'),s=mk('suite'),tiers=[['Entry room','Standard',e,rs.std,M[0]],['Mid-range room','River-view premium',m,rs.prem,M[1]],['Entry suite','Suite',s,rs.suite,M[2]]];
  const seen=new Map();[e,m,s].forEach(t=>t.use.forEach(p=>seen.set(p.h.id,p)));
  const per=[...seen.values()].map(p=>Object.assign({ext:cl.ultra||p.h.zone!==AV.zone},p)).sort((a,b)=>(a.ext-b.ext)||(a.h.zone>b.h.zone?1:-1));
  const excl=per.flatMap(p=>p.ex.map(x=>Object.assign({hotel:shortN(p.h.name)},x)));
  return{per,tiers,excl,types:median(per.map(p=>p.types).filter(x=>x)),suiteShare:median(per.filter(p=>p.types).map(p=>p.suites/p.types))}}
const rbBasis=t=>!t.n?'no usable data':t.ext?`${t.nLoc} in ${AV.zone} + ${t.nExt} external (same class, other zones)`:`${t.nLoc} same-zone, same-class hotel${t.nLoc===1?'':'s'}`;
XEXP.dRooms=L=>{if(!L.T)return'<p class="avnote">Not generated.</p>';const R=roomBench(L.T,adrStats(L).A);
  return tRooms(L)+`<h4>Room types by hotel · ${esc(L.T.cl.n)}</h4>${tbl(['Hotel','Zone / source','Entry room m²','Median room m²','Entry suite m²','Sizes listed'],R.per.map(p=>[esc(shortN(p.h.name)),p.ext?`${p.h.zone} · external reference`:`${p.h.zone} · same zone`,p.entry??'—',p.mid!=null?fmt(p.mid,0):'—',p.suite??'—',p.types||'—']),[2,3,4,5])}
  <h4>Excluded from the benchmark</h4>${R.excl.length?tbl(['Hotel','Listed room type','m²','Reason'],R.excl.slice(0,40).map(x=>[esc(x.hotel),esc(x.n),x.sz??'—',esc(x.why)]),[2]):'<p class="avnote">No listed room type was excluded.</p>'}
  <p class="avnote">Only equivalent types are compared: standard rooms with standard rooms, entry suites with entry suites. Villas, houses, family or multi-bedroom units, presidential and penthouse suites, unconfirmed ("TBC") sizes and implausible sizes (rooms outside ${RM_LIM.room[0]}–${RM_LIM.room[1]} m², suites outside ${RM_LIM.suite[0]}–${RM_LIM.suite[1]} m²) are excluded. Same-zone, same-class hotels come first; same-class hotels from other zones are used only when fewer than 3 local hotels have usable data, and are labelled external. Other classes are never used.</p>`};
/* click the minimum-budget box to fill it into the Budget field */
/* ===== scale from the proposed programme =====
   The key count is the largest scheme whose HIGH-case investment — costed from the actual proposed facility programme and concept
   (guestrooms, F&B, spa / wellness, meetings, circulation, back-of-house), not from the generic class area per key — the budget funds. */
var KOVR=null;
function progCostHi(L,T,K){const k0=T.K;T.K=K;try{const F=facProgramme(L),tw=massFor(L.P.hi,F.gm).bl.some(b=>b.kind==='tower');return investG(T.cl,K,F.gm,1,tw).tot}finally{T.K=k0}}
const _ra22=runAdvisor;
runAdvisor=function(){const L=_ra22();if(true||KOVR||!L||!L.T||!L.T.Kcap||!L.con||!L.T.inv)return L;
  const T=L.T,B=AV.budget*1e6;let K=null;
  try{if(progCostHi(L,T,T.cl.kmin)<=B){let lo=T.cl.kmin,hi=T.Kcap;while(lo<hi){const m=Math.ceil((lo+hi)/2);if(progCostHi(L,T,m)<=B)lo=m;else hi=m-1}K=lo}}catch(e){K=null}
  if(K==null||K===T.K)return L;
  KOVR={[T.cl.id]:K};try{return _ra22()}finally{KOVR=null}};
