'use strict';
/* ===== Site-specific concept engine =====
   Nothing here is fixed per zone: every concept is scored for the CURRENT zone, land area, FAR, site shape and constraints.
   Weights, ratios and uplifts are labelled assumptions; market evidence comes only from the workbook. */
const CXT={
 ulb:{cl:'Boutique & Heritage',kmin:15,kmax:100,tg:{'Luxury Leisure':1,'Wellness':.5,'General Leisure':.3},kw:/luxury|exclusive|private|boutique|heritage|royal|sanctuary|experiential/i,alloc:[16,12,14,16,6,3,15],mix:[45,25,30],fb:40,oth:10,opx:3,am:7,tag:'Intimate, high-service luxury',typ:'Low-to-mid-rise garden or courtyard building; privacy and service intensity rather than scale'},
 wlr:{cl:'Boutique & Heritage',kmin:30,kmax:150,tg:{'Wellness':1,'Luxury Leisure':.8,'General Leisure':.3},kw:/wellness|retreat|spa|tranquil|sanctuary|garden/i,alloc:[14,10,10,30,12,2,12],mix:[45,25,30],fb:30,oth:25,opx:3,am:7,tag:'Wellness-led luxury retreat',typ:'Garden resort with spa village and quiet river frontage; low coverage, high amenity area'},
 lfs:{cl:'Classic Full-Service',kmin:120,kmax:450,tg:{'Luxury Leisure':.8,'Corporate':.6,'MICE':.6,'General Leisure':.4},kw:/luxury|five-star|full-service|MICE|corporate|wedding/i,alloc:[15,12,18,8,6,14,17],mix:[55,25,20],fb:45,oth:12,opx:2,am:7,tag:'Landmark luxury full-service',typ:'Podium with ballroom and F&B plus a slender guestroom tower'},
 ubd:{cl:'Boutique & Heritage',kmin:20,kmax:120,tg:{'Luxury Leisure':.6,'General Leisure':.8,'Wellness':.2},kw:/boutique|design|heritage|culture|art|creative|experiential/i,alloc:[16,12,14,8,5,4,14],mix:[55,30,15],fb:30,oth:6,opx:0,am:6,tag:'Design-led boutique',typ:'Low-rise courtyard or heritage-sympathetic massing with a signature restaurant and rooftop'},
 ufs:{cl:'Classic Full-Service',kmin:150,kmax:600,tg:{'MICE':.8,'General Leisure':.8,'Corporate':.7},kw:/MICE|corporate|business|convention|wedding|full-service/i,alloc:[14,10,16,5,5,22,18],mix:[65,25,10],fb:45,oth:14,opx:2,am:6,tag:'Scale full-service with meetings',typ:'Podium (ballroom, meeting, F&B) with a guestroom tower and pool terrace'},
 ulf:{cl:'Lifestyle',kmin:80,kmax:350,tg:{'General Leisure':1,'Corporate':.5,'Families':.3,'Luxury Leisure':.3},kw:/lifestyle|urban|retail|dining|nightlife|leisure|connectivity/i,alloc:[16,14,20,6,8,8,16],mix:[65,28,7],fb:40,oth:8,opx:0,am:6,tag:'Social, F&B-led urban lifestyle',typ:'Mid-rise block with active ground floor, rooftop bar and pool terrace'},
 ul:{cl:'Lifestyle',kmin:80,kmax:400,tg:{'General Leisure':.9,'Families':.8,'Corporate':.3},kw:/lifestyle|family|families|leisure|entertainment|resort|staycation/i,alloc:[16,13,18,5,8,8,15],mix:[72,23,5],fb:32,oth:6,opx:0,am:5,tag:'Efficient upscale lifestyle',typ:'Mid-rise waterfront block with pool terrace and efficient floor plates'},
 ubm:{cl:'Business & MICE',kmin:150,kmax:500,tg:{'MICE':1,'Corporate':1,'General Leisure':.3},kw:/MICE|business|corporate|conference|meeting/i,alloc:[14,8,14,3,3,30,17],mix:[70,25,5],fb:35,oth:15,opx:0,am:5,tag:'Meetings and corporate demand',typ:'Efficient tower on a meeting podium; strong access and parking'},
 xs:{cl:'Extended Stay',kmin:80,kmax:400,tg:{'Long Stay':1,'Corporate':.7,'Families':.4},kw:/long.?stay|extended|serviced|residence|expat/i,alloc:[16,8,8,4,10,3,17],mix:[70,25,5],fb:12,oth:4,opx:-6,am:5,tag:'Serviced-apartment style long stay',typ:'Efficient residential-style block with kitchenette units, laundry and light F&B'}};
[{id:'wlr',name:'Luxury wellness retreat',gpk:180,cls:'Luxury',grade:'Luxury'},{id:'ubd',name:'Upper-upscale design boutique',gpk:120,cls:'Upper Upscale',grade:'First Class'},{id:'ulf',name:'Upper-upscale lifestyle',gpk:90,cls:'Upper Upscale',grade:'First Class'},{id:'ubm',name:'Upscale business & MICE',gpk:70,cls:'Upscale',grade:'First Class'},{id:'xs',name:'Upscale extended-stay',gpk:65,cls:'Upscale',grade:'First Class'}].forEach(c=>CONCEPTS.push(c));
CONCEPTS.forEach(c=>Object.assign(c,CXT[c.id]));
CONCEPTS.sort((a,b)=>CLASSES.indexOf(a.cls)-CLASSES.indexOf(b.cls)||b.gpk-a.gpk);
const PX={upl:18,ups:65,oStd:2,oPrem:0,oSuite:-8,sizeEl:.3};
const REFMIX=[65,25,10]; // assumed room mix of the comparables' blended ADR (assumption) — used to back out a standard-room rate
const FEE0={bBase:3,bSys:2,bInc:8,iBase:2,iInc:6}; // fee assumptions, % revenue / % GOP (editable)
const WT0={fit:25,market:30,comp:20,comm:25}; // scoring weights — assumed, not an industry standard (editable)
const adrR=v=>v==null||isNaN(v)?v:v>=10000?Math.round(v/500)*500:Math.round(v/100)*100; // projected ADR is shown to the nearest ฿100 (฿500 above ฿10,000)
const numv=(k,d)=>{const e=S.opsEdit||{};return e[k]!=null&&e[k]!==''&&!isNaN(e[k])?+e[k]:d};
function weights(){const w=Object.assign({},WT0,S.wts||{});const t=Object.values(w).reduce((a,b)=>a+(+b||0),0)||1;return Object.fromEntries(Object.entries(w).map(([k,v])=>[k,(+v||0)/t]))} // pricing assumptions (editable in the page)
const W_=(a,w,q)=>{ // weighted quantile
  const p=a.map((v,i)=>[v,w[i]]).sort((x,y)=>x[0]-y[0]),T=p.reduce((s,x)=>s+x[1],0);if(!p.length||!T)return null;let c=0;for(const [v,wt] of p){c+=wt;if(c>=T*q)return v}return p[p.length-1][0]};
const ZIDX=z=>ZONES.indexOf(z);
function sizeStats(c){
  const ok=r=>typeof r['Size (m²)']==='number',gr=HS.filter(h=>h.grade===c.grade&&isEx(h)).map(h=>h.id);
  let R=D.rooms.filter(r=>ok(r)&&r.Category==='Room'&&gr.includes(r['Hotel No.'])).map(r=>r['Size (m²)']);
  let U=D.rooms.filter(r=>ok(r)&&r.Category==='Suite'&&gr.includes(r['Hotel No.'])).map(r=>r['Size (m²)']);
  if(R.length<3)R=D.rooms.filter(r=>ok(r)&&r.Category==='Room').map(r=>r['Size (m²)']);
  if(U.length<3)U=D.rooms.filter(r=>ok(r)&&r.Category==='Suite').map(r=>r['Size (m²)']);
  // luxury boutique / wellness retreat products run larger than the class median
  const lux=c.cls==='Luxury'?1.0:1;
  return{std:median(R)*lux,prem:quant(R,.75),suite:median(U),nR:R.length,nU:U.length};
}

function simScore(h,z,c,K,std){
  const loc=[1,.6,.35,.2][Math.min(3,Math.abs(ZIDX(h.zone)-ZIDX(z)))];
  const ci=Math.abs(CLASSES.indexOf(h.mclass)-CLASSES.indexOf(c.cls)),cls=ci===0?1:ci===1?.5:0;
  const con=h.concept===c.cl?1:.3;
  const ky=h.keys!=null?Math.exp(-Math.abs(Math.log(h.keys/Math.max(K,1)))/.9):.5;
  const sz=h.entry_room?Math.exp(-Math.abs(Math.log(h.entry_room/std))/.5):.5;
  const fac=h.amscore!=null?1-Math.min(1,Math.abs(h.amscore-c.am)/8):.5;
  return{s:.25*loc+.3*cls+.15*con+.1*ky+.1*sz+.1*fac,parts:{loc,cls,con,ky,sz,fac},ci};
}
const _zl={};
function zoneBench(z){ // median adopted ADR of existing hotels in the zone (workbook) — always available
  if(_zl[z])return _zl[z];const hs=exist(HS).filter(h=>h.zone===z&&h.adr!=null),a=hs.map(h=>h.adr);
  return _zl[z]={z,n:a.length,med:a.length?median(a):null,kinds:{Reported:hs.filter(h=>adrKindOf(h)==='Reported').length,Implied:hs.filter(h=>adrKindOf(h)==='Implied').length,Estimated:hs.filter(h=>adrKindOf(h)==='Estimated').length}}}
const zoneLevel=z=>zoneBench(z).med||median(nn(exist(HS).map(h=>h.adr)));
function zoneAdj(z,zh){return z===zh?1:Math.min(1.25,Math.max(.7,Math.pow(zoneLevel(z)/zoneLevel(zh),.5)))} // other-zone comparables scaled to this zone's price level (elasticity .5 — assumption)
const PRIM={kLo:.4,kHi:2.5,szLo:.6,szHi:1.6}; // primary-comparable criteria
function compsFor(z,c,K,std){
  const L=exist(HS).filter(h=>h.adr!=null).map(h=>({h,...simScore(h,z,c,K,std),adj:zoneAdj(z,h.zone)}));
  L.forEach(x=>{const h=x.h,kr=h.keys!=null?h.keys/Math.max(K,1):null,sr=h.entry_room?h.entry_room/std:null;
    x.crit={concept:h.concept===c.cl,cls:x.ci<=1,scale:kr!=null&&kr>=PRIM.kLo&&kr<=PRIM.kHi,room:sr==null?null:(sr>=PRIM.szLo&&sr<=PRIM.szHi)};
    x.tier=x.crit.concept&&x.crit.cls&&x.crit.scale&&x.crit.room!==false?'Primary':'Secondary'});
  const prim=L.filter(x=>x.tier==='Primary').sort((a,b)=>b.s-a.s).slice(0,6);
  const sec=L.filter(x=>x.tier==='Secondary'&&x.s>=.35&&(x.h.zone===z||x.h.mclass===c.cls)).sort((a,b)=>b.s-a.s).slice(0,5);
  const used=prim.length>=3?prim:prim.concat(sec.slice(0,Math.max(2,4-prim.length)));
  const conf=prim.length>=5?'High':prim.length>=3?'Medium':'Low';
  return{prim,sec,used,conf};
}
const adrKindOf=h=>/Verified|Reported/i.test(h.adr_type||'')&&!/implied/i.test(h.adr_type||'')?'Reported':/implied/i.test(h.adr_type||'')?'Implied':/Forecast/i.test(h.adr_type||'')?'Forecast':'Estimated';
function mixIdx(m,P){ // occupied-room weighted category rate index and occupancy delta for a mix [std,prem,suite]%
  const occ=[P.oStd,P.oPrem,P.oSuite],idx=[1,1+P.upl/100,1+P.ups/100];
  const wo=m.map((s,i)=>s*(100+occ[i])),T=wo.reduce((a,b)=>a+b,0);
  return{rate:wo.reduce((s,w,i)=>s+w*idx[i],0)/T,occ:m.reduce((s,v,i)=>s+v*occ[i],0)/100,share:wo.map(w=>w/T),idx};
}
/* ADR build: comparable blended ADR (zone-adjusted) → standard-room rate (÷ comparables' assumed mix index) → room-size adjustment →
   category rates (standard, premium, suite) → occupancy-weighted blended ADR for the proposed mix. No premium is applied to a blended ADR. */
function priceConcept(z,c,K,mix,P,sz){
  P=P||PX;sz=sz||sizeStats(c);
  const cf=compsFor(z,c,K,sz.std),comps=cf.used,w=comps.map(x=>x.s*(x.tier==='Primary'?1:.5)),a=comps.map(x=>x.h.adr*x.adj);
  const med=W_(a,w,.5),p25=W_(a,w,.25),p75=W_(a,w,.75);
  const ref=mixIdx(REFMIX,P),mine=mixIdx(mix,P);
  const es=nn(comps.map(x=>x.h.entry_room)),eMed=es.length?median(es):null;
  const sizeAdj=eMed?Math.min(1.15,Math.max(.9,Math.pow(sz.std/eMed,P.sizeEl))):1;
  const spread=cf.prim.length>=5&&p75>p25;
  const stdOf=v=>v/ref.rate*sizeAdj,blend=s=>s*mine.rate;
  const sCons=stdOf(spread?p25:med*.92),sBase=stdOf(med),sOpt=stdOf(spread?p75:med*1.08);
  const rates=[sBase,sBase*mine.idx[1],sBase*mine.idx[2]];
  return{comps,cf,prim:cf.prim,sec:cf.sec,conf:cf.conf,compMed:med,compP25:p25,compP75:p75,stdBase:sBase,rates,cons:blend(sCons),base:blend(sBase),opt:blend(sOpt),sizeAdj,mixAdj:mine.rate/ref.rate,mixRate:mine.rate,refRate:ref.rate,share:mine.share,eMed,occDelta:mine.occ,spread,n:comps.length,nPrim:cf.prim.length};
}
/* ---------- capacity: three separate values ---------- */
function capCfgs(){ // achievable area per modelled site configuration × riverbank case
  const cs=capSummary(),out=[];
  cs.res.forEach(r=>{const nm=cs.dims.known?'Your site':r.cfg.name;
    if(cs.mode!==2)out.push({n:nm+' · riverbank height bands',a:r.c1.ach});
    if(cs.mode!==1)out.push({n:nm+' · outside controlled stretch',a:r.c2.ach})});
  return{cs,cfgs:out};
}
const _ec={};
function engineFor(z){
  const key=JSON.stringify([z,S.land,S.far,S.adv,S.calc,S.wts]);if(_ec[z]&&_ec[z].key===key)return _ec[z];
  const {cs,cfgs}=capCfgs(),P=D.zoneProfile,hz=exist(HS).filter(h=>h.zone===z),pipe=HS.filter(h=>h.zone===z&&!isEx(h)&&pipeOK(h));
  const WT=weights(),txt=[P['Hotel opportunity'][z],P['Main demand'][z],P['USP'][z],P['Unique identity'][z]].join(' ; ');
  const seg=Object.fromEntries(segStats(hz).map(s=>[s.s,s]));const n=Math.max(1,hz.length);
  const rows=CONCEPTS.map(c=>{
    const gpk=c.gpk,kLo=Math.floor(cs.min/gpk),kHi=Math.floor(cs.max/gpk),kc=cfgs.map(v=>Math.floor(v.a/gpk)).sort((a,b)=>a-b),medK=median(kc),planK=quant(kc,.33);
    let status,eff,K,note='',need=c.kmin*gpk;
    const supMin=cfgs.filter(v=>v.a>=need).length/Math.max(1,cfgs.length);
    if(kHi<c.kmin){status='Not feasible';eff=[kLo,kHi];K=Math.max(1,Math.round(planK));note=`Physical capacity ${kLo}–${kHi} keys is below the assumed ${c.kmin}-key viable scale`}
    else{status=kLo>=c.kmin?'Feasible':'Conditional';const lo=Math.min(Math.max(kLo,c.kmin),c.kmax),hi=Math.min(kHi,c.kmax);eff=[lo,Math.max(lo,hi)];
      K=Math.min(kHi,Math.min(c.kmax,Math.max(c.kmin,Math.round(planK)))); // planning case: supported by about two thirds of modelled configurations
      if(status==='Conditional')note=`Needs ≥ ${fmt(need)} m² achievable area (${c.kmin} keys × ${gpk} m²); only ${cfgs.filter(v=>v.a>=need).length} of ${cfgs.length} modelled configurations reach it`;
      else if(kLo>c.kmax)note=`Site could hold more than the assumed ${c.kmax}-key viable scale`}
    const comfort=medK>=c.kmin?(medK>c.kmax?.85:1):medK/c.kmin;
    let fit=status==='Not feasible'?0:100*(.6*supMin+.4*comfort);fit=Math.max(0,Math.min(100,fit));
    const sup=cfgs.map(v=>({n:v.n,a:v.a,ok:v.a>=K*gpk}));
    const sz=sizeStats(c),mix=c.mix;
    const tw=Object.values(c.tg).reduce((a,b)=>a+b,0),tshare=Object.entries(c.tg).reduce((s,[k,w])=>s+w*((seg[k]?seg[k].u:0)/n),0)/tw;
    const textEv=c.kw.test(txt)?1:0,peers=hz.filter(h=>h.mclass===c.cls&&h.adr!=null).length,corr=exist(HS).filter(h=>h.mclass===c.cls&&h.adr!=null).length;
    const priceEv=peers>=3?1:peers>=1?.6:corr>=3?.3:0;
    const market=100*(.35*textEv+.35*Math.min(1,tshare/.45)+.3*priceEv);
    const sameCon=hz.filter(h=>h.concept===c.cl).length,sameCls=hz.filter(h=>h.mclass===c.cls).length,pipeSame=pipe.filter(h=>h.mclass===c.cls).length;
    const crowd=sameCon+.5*sameCls+pipeSame;let comp=Math.max(15,100-9*crowd),emptyNote='';
    if(sameCon===0&&sameCls===0){comp=textEv?70:55;emptyNote='no same-class supply — treated as neutral, not as evidence of unmet demand'}
    const pr=priceConcept(z,c,K,mix,PX,sz),occ=.70+pr.occDelta/100;
    const rev=pr.base*occ*365*(1+c.fb/100+c.oth/100),gop=rev*(1-(70+c.opx)/100)*K,gopm2=gop/(K*gpk);const locConf=pr.comps.reduce((s,x)=>s+x.parts.loc,0)/Math.max(1,pr.comps.length);
    return{c,kLo,kHi,phys:[kLo,kHi],viable:[c.kmin,c.kmax],eff,K,status,need,sup,supMin,medK,fit,market,comp,gopm2,gopTot:gop,locConf,pr,note,emptyNote,tshare,textEv,priceEv,sameCon,sameCls,pipeSame,peers,corr,sz};
  });
  const ln=a=>a.map(v=>Math.log(Math.max(1,v))),g=ln(rows.map(r=>r.gopm2)),t=ln(rows.map(r=>r.gopTot)),nm=(v,a)=>{const lo=Math.min(...a),hi=Math.max(...a);return hi>lo?100*(v-lo)/(hi-lo):50};
  const CW={High:1,Medium:.75,Low:.4}; // weight of the ADR-based commercial score by ADR confidence (assumption)
  rows.forEach((r,i)=>{r.commRaw=.5*nm(g[i],g)+.5*nm(t[i],t);r.adrConf=r.pr.conf;r.commW=CW[r.adrConf]*(.7+.3*r.locConf);
    r.comm=50+(r.commRaw-50)*r.commW; // low-confidence pricing is shrunk toward neutral (50), so it cannot dominate the ranking
   
    r.total=WT.fit*r.fit+WT.market*r.market+WT.comp*r.comp+WT.comm*r.comm;r.elig=r.status!=='Not feasible'});
  // feasibility gate first, then commercial ranking
  const ranked=rows.slice().sort((a,b)=>(b.elig-a.elig)||(b.total-a.total));
  rows.forEach(r=>r.rank=ranked.indexOf(r)+1);
  const E={key,z,cs,cfgs,WT,rows,ranked,pref:ranked[0],alt:ranked[1],txt,seg,allInfeasible:!ranked[0].elig,
    tie:ranked[1]&&ranked[0].elig&&ranked[1].elig&&ranked[0].total-ranked[1].total<3};
  E.uncertain=r=>r.adrConf==='Low'||r.status!=='Feasible'||(E.tie&&r===E.pref);
  _ec[z]=E;
  const R=ZREC[z];R.main=E.pref.c.id;R.alt=E.alt.c.id;
  return E;
}
function targetsFor(z,c){
  const hz=exist(HS).filter(h=>h.zone===z),n=Math.max(1,hz.length),st=Object.fromEntries(segStats(hz).map(s=>[s.s,s])),P=D.zoneProfile;
  const txt=[P['Main demand'][z],P['Hotel opportunity'][z]].join(' ').toLowerCase();
  const tx={'Luxury Leisure':/luxury/,'General Leisure':/leisure|lifestyle|international/,'Wellness':/wellness/,'Families':/famil/,'MICE':/mice|wedding|event/,'Corporate':/corporate|business/,'Long Stay':/long|expat/};
  const sc=Object.entries(c.tg).map(([s,w])=>{const share=(st[s]?st[s].u:0)/n,tb=tx[s]&&tx[s].test(txt)?.15:0;return{s,score:w*(.6+.8*share)+tb,w,share,txt:!!tb}}).sort((a,b)=>b.score-a.score);
  return{primary:sc[0],secondary:sc[1]||null,all:sc};
}
function activeConcept(){const z=S.zone==='ALL'?'Z3':S.zone;return S.concept?concept(S.concept):engineFor(z).pref.c}
function compSet(cn,z){const E=engineFor(z==='ALL'?'Z3':z),r=E.rows.find(x=>x.c.id===cn.id)||E.pref;return{c:r.pr.comps.map(x=>x.h),scope:`${r.pr.nPrim} primary + ${r.pr.n-r.pr.nPrim} secondary comparables (${r.pr.conf} confidence)`}}
function pickRow(z){const E=engineFor(z),r=S.concept?E.rows.find(x=>x.c.id===S.concept):E.pref;return r||E.pref}
function recoData(z){
  const E=engineFor(z),r=pickRow(z),c=r.c,cs=E.cs,P=D.zoneProfile,t=targetsFor(z,c);
  const R=ZREC[z];Object.assign(R,{label:`${c.name} hotel`,concept:c.cl,primary:t.primary.s,secondary:t.secondary?t.secondary.s:'—',usp:`${P['USP'][z]} — ${c.tag}`,types:c.typ});
  const cm={c:r.pr.comps.map(x=>x.h),scope:`${r.pr.nPrim} primary + ${r.pr.n-r.pr.nPrim} secondary comparables`};
  const adrs=nn(cm.c.map(h=>h.adr)),seas=cm.c.filter(h=>h.season_ok==='Yes'&&h.low!=null&&h.high!=null);
  const ex=exist(HS).filter(h=>h.zone===z&&h.keys!=null),zk=nn(exist(HS).filter(h=>h.zone===z&&h.grade===c.grade).map(h=>h.keys));
  // keysLo/keysHi = PHYSICAL capacity at this concept's GFA per key (never overridden by the concept's viable scale); keysMid = planning case
  return{R,cn:c,cs,keysLo:r.kLo,keysHi:r.kHi,keysMid:r.K,cm,adrs,seas,zk,zmedKeys:median(nn(ex.map(h=>h.keys))),E,row:r,t};
}
/* ---------- programme: every m² reconciles to keys × GFA per key ---------- */
function programme(z,row,K,mix){
  const c=row.c,sz=row.sz,total=K*c.gpk,M=mix||c.mix,cs=row.cs||capSummary();
  const std=sz.std,prem=sz.prem||std*1.25,suite=sz.suite||std*2;
  const ks=[Math.round(K*M[0]/100),Math.round(K*M[1]/100)];ks[2]=K-ks[0]-ks[1];
  const rooms=[{n:'Standard / deluxe',k:ks[0],sz:std,c:'#14213D'},{n:'Premium / corner',k:ks[1],sz:prem,c:'#6D8DB3'},{n:'Suites',k:ks[2],sz:suite,c:'#C29A55'}];
  const net=rooms.reduce((s,r)=>s+r.k*r.sz,0),rest=Math.max(0,total-net);
  const names=['Circulation & core','Lobby & public areas','F&B (restaurants, bars)','Wellness & spa','Recreation (pool, gym, kids)','Meetings & events','Back-of-house & services'];
  let wts=c.alloc.slice();if(K<60)wts[5]*=.3;if(K>300)wts[5]*=1.3;if(K<40)wts[2]*=.8;
  const sw=wts.reduce((a,b)=>a+b,0),comps=names.map((nm,i)=>({n:nm,a:rest*wts[i]/sw}));
  const parts=[{n:'Guestrooms (net)',a:net,room:1},...comps];
  const sumA=parts.reduce((s,p)=>s+p.a,0);
  return{K,total,rooms,net,parts,sumA,ok:Math.abs(sumA-total)<1&&ks.every(v=>v>=0)&&ks.reduce((a,b)=>a+b,0)===K,over:net>total,roomShare:net/total};
}
/* ---------- operating performance: conservative / base / optimistic ----------
   Room revenue = keys × 365 × occupancy × ADR · RevPAR = ADR × occupancy · Total revenue = room + F&B + other
   GOP = total revenue − OPEX (OPEX EXCLUDES management / brand fees and FF&E reserve) · GOP margin = GOP ÷ total revenue
   Management / brand fees are deducted SEPARATELY below GOP. */
function opsScen(z,row,K,mix,route,E_){
  const c=row.c,P={upl:numv('upl',PX.upl),ups:numv('ups',PX.ups),oStd:PX.oStd,oPrem:PX.oPrem,oSuite:PX.oSuite,sizeEl:PX.sizeEl};
  const sz=row.sz,pr2=priceConcept(z,c,K,mix,P,sz);
  const b=E_&&E_.b;const bf=route==='branded'?1+Math.max(0,Math.min(b&&b.prem!=null?b.prem:0,.15)):1;
  const occB=numv('occ',70),occD=mixIdx(mix,P).occ;
  const fbB=numv('fb',c.fb),othB=numv('oth',c.oth),opB=numv('opex',70+c.opx);
  const F={base:numv(route==='branded'?'bBase':'iBase',FEE0[route==='branded'?'bBase':'iBase']),sys:route==='branded'?numv('bSys',FEE0.bSys):0,inc:numv(route==='branded'?'bInc':'iInc',FEE0[route==='branded'?'bInc':'iInc'])};
  const scen={cons:{adr:adrR(pr2.cons*bf),occ:occB-6+occD,fb:fbB-5,oth:Math.max(0,othB-2),opex:opB+3},base:{adr:adrR(pr2.base*bf),occ:occB+occD,fb:fbB,oth:othB,opex:opB},opt:{adr:adrR(pr2.opt*bf),occ:Math.min(88,occB+5+occD),fb:fbB+5,oth:othB+2,opex:opB-2}};
  const out={};
  Object.entries(scen).forEach(([k,s])=>{const room=K*365*s.occ/100*s.adr,fb=room*s.fb/100,oth=room*s.oth/100,tot=room+fb+oth,ox=tot*s.opex/100,gop=tot-ox,fee=tot*(F.base+F.sys)/100+Math.max(0,gop)*F.inc/100;
    out[k]={...s,room,fbR:fb,othR:oth,anc:fb+oth,tot,ox,gop,m:tot?gop/tot:0,revpar:s.adr*s.occ/100,fee,gopAfter:gop-fee,mAfter:tot?(gop-fee)/tot:0,trev:K?tot/K/365:0}});
  return{out,pr:pr2,bf,P,F,occD};
}
