'use strict';
/* ===== Development Advisor: questionnaire → physical & regulatory screen → classification test → report =====
   Research data: window.DATA (workbook + GeoJSON). Regulations: D.regs (+ MR 55 cl. 50, secondary source).
   Every assumption below is editable in Research & Methodology › Model assumptions (stored in AS). */
const AV={zone:'Z3',land:3000,front:40,road:'set',roadW:12,roadFront:null,budget:1500,cls:new Set(['open']),con:new Set(['open']),done:false};
const ROADS=[['none','No direct public road access'],['lt6','Below 6 m'],['6-10','6–10 m'],['10-18','10–18 m'],['ge18','18 m or above']];
const ROADW={none:0,lt6:4,'6-10':8,'10-18':12,ge18:20}; // representative width when no exact width is entered
/* cost: construction ฿/m² (preliminary illustrative assumption, user-supplied) · key: development cost per key ฿M (cross-check only) ·
   ffe: FF&E + OS&E ฿M/key · gpk: GFA per key m² · kmin: minimum viable keys · fb/oth: % of room revenue · gopm: base GOP margin % — all assumptions */
const CL7=[
 {id:'eco',n:'Economy',m:'Economy',cost:[25000,35000],key:[1.2,2],ffe:[.25,.35],gpk:[40,55],kmin:80,fb:5,oth:3,gopm:42,mix:[95,5,0],arc:'3'},
 {id:'mid',n:'Midscale',m:'Midscale',cost:[35000,45000],key:[2,4],ffe:[.35,.5],gpk:[45,60],kmin:80,fb:10,oth:4,gopm:40,mix:[90,10,0],arc:'3'},
 {id:'umid',n:'Upper Midscale',m:'Upper Midscale',cost:[40000,50000],key:[3,5],ffe:[.45,.65],gpk:[45,70],kmin:80,fb:15,oth:5,gopm:38,mix:[80,17,3],arc:'3'},
 {id:'ups',n:'Upscale',m:'Upscale',cost:[50000,60000],key:[4,6],ffe:[.6,.9],gpk:[65,85],kmin:60,fb:25,oth:7,gopm:35,mix:[70,22,8],arc:'45'},
 {id:'uu',n:'Upper Upscale',m:'Upper Upscale',cost:[55000,70000],key:[6,10],ffe:[.9,1.3],gpk:[85,110],kmin:100,fb:40,oth:10,gopm:32,mix:[65,25,10],arc:'45'},
 {id:'lux',n:'Luxury',m:'Luxury',cost:[70000,90000],key:[10,18],ffe:[1.3,2],gpk:[120,160],kmin:40,fb:45,oth:12,gopm:30,mix:[55,25,20],arc:'5'},
 {id:'ulx',n:'Ultra-Luxury',m:'Luxury',ultra:1,cost:[90000,120000],key:[18,30],ffe:[2,3],gpk:[170,250],kmin:15,fb:50,oth:15,gopm:28,mix:[40,25,35],arc:'5'}];
/* Arcadis Construction Cost Handbook (Philippines 2026), "Construction costs for selected Asian cities", Bangkok, Q4 2025, USD/m² CFA,
   incl. preliminaries, excl. contingencies; USD 1 = THB 32.34 */
const ARC={'3':[1299,1392],'45':[1701,2010],'5':[2165,2474]},ARCFX=32.34,ARCURL='https://www.arcadis.com/contentassets/96e3f22ddba143c7a736a193347a97c2/arcadis-philippines-cost-handbook-2026.pdf';
const AS={far:5.5,f2f:3.4,cfa:1.15,wf:5,hr:8,fees:8,cont:7,pre:3,oth:2,occ:[68,73,76],fixed:40,mgmt:[2,6],ffeRes:4,tax:1.5,eff:[.6,.7],massing:100,ramp:[75,90],osr:5,open:30};
const CN=[ // concept library: class range (index into CL7), viable keys, segments, zone research keywords — assumptions
 {n:'Lifestyle',c:[2,4],k:[80,350],seg:['General Leisure','Corporate'],kw:/lifestyle|urban|dining|nightlife|retail/i,tag:'social, F&B-led riverside lifestyle hotel'},
 {n:'Boutique',c:[3,6],k:[15,120],seg:['Luxury Leisure','General Leisure'],kw:/boutique|exclusive|private|intimate/i,tag:'intimate, high-service riverside boutique'},
 {n:'Wellness',c:[3,6],k:[20,150],seg:['Wellness','Luxury Leisure'],kw:/wellness|tranquil|spa|retreat|garden/i,tag:'wellness-led river retreat',spa:1},
 {n:'Urban Resort',c:[3,5],k:[100,400],seg:['General Leisure','Families'],kw:/resort|leisure|entertainment|waterfront/i,tag:'urban resort with pool and river terraces'},
 {n:'Heritage',c:[3,6],k:[15,120],seg:['Luxury Leisure','General Leisure'],kw:/heritage|royal|culture|historic|temple|Rattanakosin|Chinatown/i,tag:'heritage-inspired cultural hotel'},
 {n:'Business',c:[1,4],k:[100,500],seg:['Corporate','MICE'],kw:/business|corporate|CBD|Sathorn|Silom/i,tag:'efficient business hotel with meeting rooms'},
 {n:'MICE & Convention',c:[3,5],k:[250,800],seg:['MICE','Corporate'],kw:/MICE|convention|conference|event|wedding/i,tag:'meetings and events-led full-service hotel',mice:1},
 {n:'Family Resort',c:[1,3],k:[100,400],seg:['Families','General Leisure'],kw:/famil|entertainment|Asiatique|leisure/i,tag:'family-oriented riverside resort',kids:1},
 {n:'Extended Stay',c:[1,3],k:[60,300],seg:['Long Stay','Corporate'],kw:/long.?stay|expat|residence|serviced/i,tag:'serviced-apartment style long stay'},
 {n:'All-Suite',c:[3,5],k:[40,250],seg:['Long Stay','Families'],kw:/suite|residence|famil/i,tag:'all-suite riverside residence'},
 {n:'Experiential',c:[2,5],k:[20,200],seg:['General Leisure','Luxury Leisure'],kw:/experien|culture|street|art|food/i,tag:'experience-led hotel built around local culture'},
 {n:'Design-led',c:[2,4],k:[40,200],seg:['General Leisure'],kw:/design|creative|art/i,tag:'design-led riverside hotel'},
 {n:'Eco-conscious',c:[1,6],k:[20,250],seg:['General Leisure','Wellness'],kw:/green|garden|eco|nature|tranquil/i,tag:'low-carbon, garden-led riverside hotel'},
 {n:'Full-Service',c:[3,5],k:[150,600],seg:['Corporate','MICE','Luxury Leisure'],kw:/full.?service|luxury|five-star|MICE/i,tag:'full-service riverside hotel',mice:1}];
const MKT={occ:'Bangkok market occupancy 73% (Cushman & Wakefield, Q2 2026) to 76.2% (Knight Frank, 1H 2026)',seg:{Luxury:7010,Upscale:4197,Midscale:2151}}; // Knight Frank 1H 2026 Bangkok segment ADR
const r10=v=>v==null||isNaN(v)?null:Math.round(v/10)*10,r100=v=>v==null||isNaN(v)?null:Math.round(v/100)*100,r10m=v=>Math.round(v/1e7)*1e7;
const Bm=v=>v==null||isNaN(v)?'n/a':(v<0?'−':'')+'฿'+fmt(Math.abs(v)/1e6,0)+'M',Bbn=v=>v==null||isNaN(v)?'n/a':'฿'+fmt(v/1e6,0)+'M';
const rg=(a,b,f=fmt)=>a==null?'n/a':Math.round(a)===Math.round(b)?f(a):f(a)+'–'+f(b);
const rgB=(a,b)=>Bbn(a)===Bbn(b)?Bbn(a):Bbn(a).replace(/bn$|M$/,'')+'–'+Bbn(b).replace('฿','');
/* ---------- road rules (MR 33 cl. 2: high-rise ≥23 m or extra-large ≥10,000 m² needs ≥12 m frontage on a public road ≥10 m wide; >30,000 m² needs ≥18 m) ---------- */
function roadCtx(){const none=AV.road==='none'||AV.access===false,w=none?0:(AV.roadW!==''&&!isNaN(AV.roadW)?+AV.roadW:(ROADW[AV.road]??0)),rf=none?0:Math.min(AV.front,AV.roadFront==null||AV.roadFront===''||AV.rfAuto===true?AV.front:+AV.roadFront);
  const hr=!none&&w>=10&&rf>=12;return{w,rf,none,hr,xl:hr?(w>=18?Infinity:29999/AS.cfa):9999/AS.cfa,exact:AV.roadW!==''};}
// legal road setback from the road boundary (BMA Building Control Ordinance 2544 cl. 50 para 2: hotels are commercial/large buildings)
function roadSetback(R){if(R.none)return null;return R.w<10?Math.max(0,6-R.w/2):R.w<=20?R.w/10:2}
// rear setback used by the envelope: legal road setback, but never less than the open space around the building (cl. 55: 2 m above 15 m) or the 6 m high-rise fire lane (MR 33); no road → 3 m to the neighbour (MR 55 cl. 50)
function rearSetback(R,tower){const rs=roadSetback(R);return Math.max(rs==null?3:rs,tower?6:2)}
// BMA cl. 84 hotel parking; cl. 90: car parks of 15+ spaces need a public road ≥ 6 m → ≤ 50 rooms (14 spaces) otherwise
function parkReq(K){return K<=30?10:K<=100?10+Math.ceil((K-30)/5):24+Math.ceil((K-100)/10)}
function KCAP(){const R=roadCtx();return(R.none||R.w<6)?50:Infinity}
function roadTxt(){const R=roadCtx();return R.none?'no direct public road access':`${fmt(R.w,R.w%1?1:0)} m public road · ${fmt(R.rf,R.rf%1?1:0)} m road frontage`}
/* ---------- physical envelope ---------- */
function envelope(c){ // c:{bands, heritage, hrForce}
  const A=AV.land,W=AV.front,Dp=A/W,R=roadCtx(),hr=c.hrForce!=null?c.hrForce:R.hr,f=AS.f2f,theo=A*AS.far,xl=c.hrForce?Infinity:R.xl;
  const capH=c.heritage?16:null,blk=[],rH=(x0,x1)=>R.none?Infinity:2*(R.w+Dp-x1),MIND=12;
  // one block (or terrace) from x0 to x1: height = min(band limit, heritage, road plane at its own road face);
  // low-rise side setbacks follow the block's own height (MR 55 cl. 50: 2 m up to 9 m, 3 m to 23 m); towers 6 m (MR 33)
  const mk=(n,x0,x1,hCap,kind)=>{const d=Math.max(0,x1-x0),cap=Math.min(hCap,capH||Infinity,rH(x0,x1));let st=Math.max(0,Math.floor(cap/f+1e-9));
    const side=kind==='tower'?6:st*f<=9?2:3,w=Math.max(0,W-2*side);return(d>=6&&w>=6&&st>0)?{n,x0,x1,d,w,side,st,stMax:st,plate:d*w,kind,cap}:null}; // blocks under 6 m deep or wide are not usable floor
  // terrace a band against the road plane: test 1 block or 2 steps (each ≥ 12 m deep) and keep the layout with the most legal floor area
  const band=(n,x0,x1,hCap,kind)=>{let best=[mk(n,x0,x1,hCap,kind)].filter(Boolean),v=l=>sum(l.map(b=>b.plate*b.st));
    for(let s=x0+MIND;s<=x1-MIND;s+=1){const l=[mk(n+' · river side',x0,s,hCap,kind),mk(n+' · road side',s,x1,hCap,kind)].filter(Boolean);if(v(l)>v(best)*1.01)best=l}
    return best};
  const seg=(n,x0,x1,hCap,side,kind)=>band(n,x0,x1,hCap,kind).forEach(b=>blk.push(b));
  let tower=false,rear=3;
  if(c.bands){ // BMA riverside bands from the bank: 6 m no-build (MR 55 cl. 42), ≤ 8 m to 15 m, ≤ 16 m to 45 m — applied band by band
    const tryTower=hr&&!capH&&Dp-6>51+11;
    rear=rearSetback(R,tryTower);const end=Dp-rear;
    seg('Riverside pavilion',6,Math.min(15,end),8,0,'low');
    seg('Mid block',15,Math.min(tryTower?39:45,end),16,0,'low'); // 39 m: 6 m fire lane before a tower (MR 33)
    if(end>45){const tw=tryTower?band('Rear tower',45,end,Infinity,'tower'):[];
      if(tw.length&&sum(tw.map(b=>b.plate))>=600){tw.forEach(b=>blk.push(b));tower=true}
      else seg('Rear block',45,end,22.9,0,'low')}
  }else{ // outside a controlled stretch: one building zone behind the 6 m water setback
    rear=rearSetback(R,hr&&!capH);const end=Dp-rear;const tw=hr&&!capH?band('Main building',6,end,Infinity,'tower'):[];
    if(tw.length&&sum(tw.map(b=>b.plate))>=600){tw.forEach(b=>blk.push(b));tower=true}
    else{rear=rearSetback(R,false);seg('Main building',6,Dp-rear,22.9,0,'low')}
  }
  // open space: unbuilt land ≥ max(OSR × floor area, 30% of the largest floor) (MR 55 cl. 33, OSR assumption)
  let fp=sum(blk.map(b=>b.plate)),mx=Math.max(0,...blk.map(b=>b.plate));
  let gfaMax=sum(blk.map(b=>b.plate*b.st)),req=Math.max(AS.osr/100*Math.min(gfaMax,theo),AS.open/100*mx);
  if(A-fp<req&&fp>0){const k=A/(fp+req);blk.forEach(b=>{b.w*=Math.sqrt(k);b.d*=Math.sqrt(k);b.plate=b.w*b.d})}
  // fill up to FAR and the road-related floor-area cap: low blocks first, tower last
  let cap=Math.min(theo,xl),used=0;
  blk.forEach(b=>{if(b.kind!=='tower'){const st=Math.max(0,Math.min(b.st,Math.floor((cap-used)/b.plate)));b.st=st;used+=st*b.plate}});
  // tower terraces rise floor by floor, lowest terrace first, so the remaining FAR is spread rather than stacked on one step
  const tws=blk.filter(b=>b.kind==='tower');tws.forEach(b=>{b.st=0;b.gfa=0});
  while(cap-used>1&&tws.some(b=>b.st<b.stMax)){const b=tws.filter(x=>x.st<x.stMax).sort((x,y)=>x.st-y.st||y.plate-x.plate)[0];const g=Math.min(b.plate,cap-used);b.st++;b.gfa+=g;used+=g}
  blk.forEach(b=>{if(b.gfa==null)b.gfa=b.st*b.plate});
  const live=blk.filter(b=>b.st>0),gfa=sum(live.map(b=>b.gfa)),env=sum(blk.map(b=>b.stMax*b.plate));
  const roomGFA=sum(live.filter(b=>b.d>=11&&b.w>=12).map(b=>b.gfa*(b.d>=18.5?AS.eff[1]:AS.eff[0])));
  const h=Math.max(0,...live.map(b=>b.st*f)),st=Math.max(0,...live.map(b=>b.st));
  return{A,W,Dp,theo,blk:live,all:blk,gfa,env,roomNet:roomGFA,h,st,tower:live.some(b=>b.kind==='tower'),hr,rear};
}
function bandsOf(){const A=AV.land,W=AV.front,Dp=A/W,b=[[0,6,'0–6 m','No building (MR 55 cl. 42 water setback; BMA 0–3 m no-build inside it)'],[6,15,'6–15 m','Height ≤ 8 m (BMA riverbank ordinance)'],[15,45,'15–45 m','Height ≤ 16 m (BMA riverbank ordinance)'],[45,Infinity,'45 m +','Other rules: FAR, road access, high-rise rules']];
  return b.map(([a,c,l,t])=>{const d=Math.max(0,Math.min(c,Dp)-a);return{l,t,d,area:d*W,sh:d*W/A}})}
function physical(){
  const z=AV.zone,R=roadCtx(),Dp=AV.land/AV.front,her=z==='Z2';
  const hi=envelope({bands:true,heritage:false}),lo=her?envelope({bands:true,heritage:true}):hi;
  const free=envelope({bands:true,heritage:false,hrForce:true});
  const gLo=Math.max(0,lo.gfa*AS.massing/100),gHi=hi.gfa;
  let constraint;
  if(Dp<=6+3)constraint=`The plot is ${fmt(Dp,1)} m deep, so almost all of it lies inside the 6 m riverbank no-build setback.`;
  else if(hi.gfa<300)constraint=`After riverside setbacks and height bands only ${fmt(hi.gfa)} m² can be built, too little for a hotel.`;
  else if(hi.gfa>=.95*hi.theo)constraint=`The assumed plot ratio (FAR ${fmt(AS.far,2)}) is the binding limit, not the riverside rules.`;
  else if(!R.hr&&free.gfa>hi.gfa*1.15)constraint=R.none?'Without direct public road access no high-rise or extra-large building can be approved, so the hotel stays under 23 m and 10,000 m².':`A ${R.exact?fmt(R.w,1)+' m':ROADS.find(r=>r[0]===AV.road)[1].toLowerCase()} road keeps the building under 23 m and 10,000 m² (MR 33 needs a public road ≥ 10 m wide${AV.front<12?' and ≥ 12 m frontage':''}).`;
  else if(Dp<45+6+11)constraint=`At ${fmt(Dp,0)} m deep, most of the plot sits inside the 8 m and 16 m riverside height bands.`;
  else if(AV.front<30)constraint=`A ${fmt(AV.front)} m frontage leaves narrow floor plates after side setbacks.`;
  else constraint=`Riverside height bands, the road-height plane (BMA cl. 49), setbacks and open space limit the legal envelope to ${pct(hi.gfa/hi.theo)} of the FAR area.`;
  if(her)constraint+=' Inner-Rattanakosin heritage controls may cap height at 16 m (verify the exact parcel).';
  return{z,R,Dp,lo,hi,gLo,gHi,theo:hi.theo,constraint,bands:bandsOf(),her,hLo:lo.h,hHi:hi.h,sLo:lo.st,sHi:hi.st,fail:hi.gfa<300};
}
/* ---------- market & ADR ---------- */
/* Ultra-Luxury is evidence-based: hotels in the Luxury grade priced above twice the Knight Frank Bangkok luxury-segment ADR (฿7,010) form their own class bucket (assumption) */
const ULT=14000;
const ckey=h=>h.mclass==='Luxury'&&h.adr!=null&&h.adr>=ULT?'Ultra-Luxury':h.mclass,cidx=k=>k==='Ultra-Luxury'?-.5:CLASSES.indexOf(k);
function compsADR(z,cl){
  /* Comparable selection (same rule for every zone and class):
     1) 3 or more priced same-class hotels in the zone → they are the PRIMARY comparables and nothing else is used.
     2) 0-2 same-class hotels → they stay as PRIMARY, and other priced hotels in the SAME zone are added as SECONDARY comparables, nearest classification first
        (whole class tiers until 3 comparables are reached, up to 2 classes away). Each secondary ADR is multiplied by (citywide median ADR of the target class ÷
        citywide median ADR of the hotel's own class) before combining. Ultra-Luxury has too few hotels for class scaling to be credible, so its secondary
        comparables are the Ultra-Luxury hotels of the other zones, each moved to the target zone with a location index (zone ADR ÷ citywide class-median ADR,
        median over the zone's non-Ultra hotels; ≥ 5 hotels else 1.00).
     3) Only if nothing at all is found within reach does the older single-class proxy (capped at 1.6 × the zone's highest ADR) apply. */
  const ex=exist(HS).filter(h=>h.adr!=null&&h.id!==39),tk=cl.ultra?'Ultra-Luxury':cl.m,ci=cidx(tk);
  const mm=a=>{a=a.slice().sort((x,y)=>x-y);const n=a.length;return n?(n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2):null};
  const cmC={},med=k=>cmC[k]!=null?cmC[k]:(cmC[k]=median(ex.filter(h=>ckey(h)===k).map(h=>h.adr)));
  const prim=ex.filter(h=>h.zone===z&&ckey(h)===tk);
  let c=prim.slice(),sec=[],sc='zone',adjF=null,srcCls=null,capV=null,nCap=0,locIdx=null,pooled=false,oldProxy=false;
  const mk=(h,f,dist)=>Object.assign({},h,{adr_raw:h.adr,adjF:f,adr:Math.round(h.adr*f/100)*100,adj:true,isSec:true,srcK:ckey(h),dist});
  if(prim.length<3){
    if(cl.ultra){
      const zi=zz=>{const r=ex.filter(h=>h.zone===zz&&ckey(h)!=='Ultra-Luxury').map(h=>h.adr/med(ckey(h)));return r.length>=5?mm(r):1};
      locIdx={};['Z1','Z2','Z3','Z4'].forEach(q=>locIdx[q]=zi(q));
      sec=ex.filter(h=>ckey(h)==='Ultra-Luxury'&&h.zone!==z).map(h=>mk(h,locIdx[z]/locIdx[h.zone],.5));pooled=sec.length>0;
      if(sec.length)sc='same zone primary + location-adjusted Ultra-Luxury secondary'}
    else{
      const here=ex.filter(h=>h.zone===z&&ckey(h)!==tk),cls=[...new Set(here.map(ckey))].map(k=>({k,d:Math.abs(cidx(k)-ci)})).filter(x=>x.d<=2.5).sort((a,b)=>a.d-b.d||cidx(a.k)-cidx(b.k)),tiers=[...new Set(cls.map(x=>x.d))];
      for(const d of tiers){if(prim.length+sec.length>=3)break;cls.filter(x=>x.d===d).forEach(x=>here.filter(h=>ckey(h)===x.k).forEach(h=>{const f=med(tk)/med(x.k);sec.push(mk(h,isFinite(f)&&f>0?f:1,d))}))}
      if(sec.length)sc='same zone primary + class-adjusted secondary'}
    if(sec.length){c=prim.concat(sec);adjF=mm(sec.map(h=>h.adjF));srcCls=[...new Set(sec.map(h=>h.srcK))].join(', ')}
  }
  if(!c.length){
    const here=ex.filter(h=>h.zone===z);
    if(here.length){
      const cls=[...new Set(here.map(ckey))].sort((x,y)=>Math.abs(cidx(x)-ci)-Math.abs(cidx(y)-ci)||cidx(x)-cidx(y));srcCls=cls[0];
      const tgt=med(tk),src=med(srcCls);adjF=tgt/src;if(!isFinite(adjF)||!(adjF>0))adjF=1;
      capV=Math.round(1.6*Math.max(...here.map(h=>h.adr))/100)*100;
      c=here.filter(h=>ckey(h)===srcCls).map(h=>{const raw=Math.round(h.adr*adjF/100)*100,v=Math.min(raw,capV);if(v<raw)nCap++;return Object.assign({},h,{adr_raw:h.adr,adjF,adr:v,adj:true,capped:v<raw,isSec:true})});sc='same zone · class-adjusted proxy';oldProxy=true}
  }
  const expanded=sec.length>0,a=c.map(h=>h.adr).sort((x,y)=>x-y),n=a.length,avg=n?mean(a):null,direct=prim.length;
  /* data-quality score (0-100): coverage 40 · evidence type 30 · dispersion 20 · class match 10. Expanded sets: secondaries count 0.6 towards coverage, match credits primary and near-class hotels, capped at 69 (never "High") */
  const effN=expanded?prim.length+.6*sec.length:n,covP=sc==='zone'?Math.min(n,5)/5*40:expanded?Math.min(effN,5)/5*40:Math.min(n,3)/3*15,evW=h=>{const k=typeof adrKindOf==='function'?adrKindOf(h):'Estimated';return k==='Reported'?1:k==='Implied'?.6:.5},evP=n?mean(c.map(evW))*30:0,
    cv=n>1?Math.sqrt(mean(a.map(v=>(v-avg)**2)))/avg:null,dsP=cv==null?0:20*Math.min(1,Math.max(0,(.6-cv)/.4)),
    mtP=sc==='zone'?10:expanded?Math.round(10*(prim.length+.5*sec.filter(h=>h.dist<=1.5).length)/n):0,score=Math.min(sc==='zone'?100:expanded?69:45,Math.round(covP+evP+dsP+mtP)),
    lvl=score>=70?'High':score>=50?'Adequate':score>=30?'Limited':'Low',adequate=expanded&&n>=3&&score>=50,proxy=sc!=='zone'&&!adequate;
  const q={score,lvl,parts:{coverage:Math.round(covP),evidence:Math.round(evP),dispersion:Math.round(dsP),match:mtP},cv,direct,proxy};
  /* fewer than 3 hotels: percentiles of 1-2 values cannot show a spread, so Low / High use the workbook's own downside / upside ADR of the same hotels (scaled by the class factor in proxy mode) */
  let p25=quant(a,.25),p75=quant(a,.75),mn=a[0],mx=a[n-1],spreadSrc='percentiles of the comparable ADRs';
  if(n&&n<3){const f=h=>h.adj?h.adjF:1,cp=v=>capV!=null?Math.min(v,capV):v,lo=c.map(h=>cp(h.adr_down!=null?h.adr_down*f(h):h.adr)),hi=c.map(h=>cp(h.adr_up!=null?h.adr_up*f(h):h.adr));
    if(lo.some((v,i)=>v<c[i].adr-1)||hi.some((v,i)=>v>c[i].adr+1)){p25=Math.min(median(lo),median(a));p75=Math.max(median(hi),median(a));mn=Math.min(mn,p25);mx=Math.max(mx,p75);spreadSrc='the workbook downside / upside ADR of these hotels (too few hotels for percentiles)'}}
  return{c,sc,n,q,adjF,srcCls,capV,nCap,locIdx,pooled,expanded,adequate,proxy,nPrim:prim.length,nSec:sec.length,prim,sec,spreadSrc,p25,med:median(a),p75,avg,min:mn,max:mx,pub:nn(c.map(h=>h.price))};
}
/* ---------- investment, operations, payback ---------- */
function invest(cl,K,lvl,tower){ // lvl 0 low, 1 high, .5 mid
  const L=v=>v[0]+(v[1]-v[0])*lvl,gfa=K*(cl.gpk[0]+cl.gpk[1])/2,cfa=gfa*AS.cfa,hard=cfa*L(cl.cost)*(1+AS.wf/100+(tower?AS.hr/100:0));
  const soft=hard*(AS.fees+AS.cont+AS.pre+AS.oth)/100,ffe=K*L(cl.ffe)*1e6;return{gfa,cfa,hard,soft,ffe,tot:hard+soft+ffe,perKey:(hard+soft+ffe)/K}}
function ops(cl,K,adr){
  const a=(cl.fb+cl.oth)/100,O=AS.occ,base=K*365*O[1]/100*adr.med*(1+a),opexB=base*(1-cl.gopm/100),Fx=opexB*AS.fixed/100,v=(opexB-Fx)/base;
  const sc=[['cons',adr.p25,O[0]],['base',adr.med,O[1]],['opt',adr.p75,O[2]]].map(([k,ad,oc])=>{ad=r100(ad);const room=K*365*oc/100*ad,fb=room*cl.fb/100,ot=room*cl.oth/100,tot=room+fb+ot,ox=Fx+v*tot,gop=tot-ox,
    fee=AS.mgmt[0]/100*tot+AS.mgmt[1]/100*Math.max(0,gop),ebitda=gop-fee-(AS.ffeRes+AS.tax)/100*tot;return{k,adr:ad,occ:oc,revpar:ad*oc/100,room,fb,ot,tot,ox,gop,m:gop/tot,ebitda}});
  const beOcc=ad=>Fx/(K*365*ad*(1+a)*(1-v)),beAdr=oc=>Fx/(K*365*oc/100*(1+a)*(1-v));
  return{sc,Fx,v,a,beOcc,beAdr,S:Object.fromEntries(sc.map(s=>[s.k,s]))};
}
function payback(inv,e){if(!(e>0))return null;let c=0,y=0;const r=[AS.ramp[0]/100,AS.ramp[1]/100];while(c<inv&&y<60){c+=e*(r[y]??1);y++}return y>=60?null:y-1+(inv-(c-e*(r[y-1]??1)))/(e*(r[y-1]??1))}
/* ---------- classification test ---------- */
var KOV={}; /* key caps found while reconciling the programme with the envelope */
function testClass(cl,P){
  const R=P.R,adr=compsADR(AV.zone,cl),rsz=roomSizes(cl),gpk=cl.gpk;
  const KO=(typeof KOV!=='undefined'&&KOV[cl.id]!=null)?KOV[cl.id]:Infinity,kPhysLo=Math.floor(Math.min(KO,P.gLo/gpk[1],P.lo.roomNet*AS.massing/100/(rsz.avg*1.08))),kPhysHi=Math.floor(Math.min(KO,P.gHi/gpk[0],P.hi.roomNet/rsz.avg));
  const kk=nn(exist(HS).filter(h=>h.mclass===cl.m).map(h=>h.keys)),kMkt=cl.ultra?120:Math.max(cl.kmin,Math.round(quant(kk,.75)||250));
  const tower=P.hi.tower,perMid=invest(cl,1,.5,tower).tot,Kb=Math.floor(AV.budget*1e6/perMid),KbLo=Math.floor(AV.budget*1e6/invest(cl,1,0,tower).tot);
  const out={cl,adr,rsz,kPhysLo,kPhysHi,kMkt,Kb,res:'PASS',why:'',short:0};
  const minCost=invest(cl,cl.kmin,0,tower).tot;
  if(P.fail){out.res='FAIL';out.why='No buildable envelope after riverside setbacks.';return out}
  if(kPhysHi<cl.kmin){out.res='FAIL';out.why=`Site holds about ${fmt(Math.max(0,kPhysHi))} keys; this class needs ≥ ${cl.kmin}.`;out.kRange=[Math.max(0,kPhysLo),Math.max(0,kPhysHi)];out.inv=[invest(cl,Math.max(1,kPhysHi),0,tower).tot,invest(cl,Math.max(1,kPhysHi),1,tower).tot];return out}
  const kc=KCAP();if(kc<cl.kmin){out.res='FAIL';out.why=`Parking: ${cl.kmin} keys need ${parkReq(cl.kmin)} spaces; car parks of 15+ spaces need a public road ≥ 6 m (BMA cl. 90), so this site allows at most ${kc} rooms.`;out.kRange=null;return out}
  /* scale is optimised to the budget: the largest scheme whose HIGH-case cost the budget funds (full PASS); only if even the minimum scheme needs the low/mid case is the budget stretched */
  const BB=AV.budget*1e6,hiAt=k=>invest(cl,k,1,tower).tot;let KbHi=Math.floor(BB/hiAt(1));while(KbHi>0&&hiAt(KbHi)>BB)KbHi--;while(hiAt(KbHi+1)<=BB&&KbHi<2000)KbHi++;const Kfund=Infinity;/* scale and investment range are locked before the budget is applied: the budget never reduces keys, GFA or cost */
  const Kcap=Math.max(cl.kmin,Math.min(Math.min(Math.round((Math.max(kPhysLo,cl.kmin)+kPhysHi)/2),kMkt,kc),kPhysHi,kc));out.Kcap=Kcap;
  let K=Math.min(Math.round((Math.max(kPhysLo,cl.kmin)+kPhysHi)/2),kMkt,Kfund,kc);K=Math.max(cl.kmin,Math.min(K,kPhysHi,kc));
  if(typeof KOVR!=='undefined'&&KOVR&&KOVR[cl.id]!=null)K=Math.max(cl.kmin,Math.min(KOVR[cl.id],Kcap));
  out.K=K;out.kRange=[Math.max(cl.kmin,Math.round(K*.9)),K];
  const iv=[invest(cl,K,0,tower),invest(cl,K,1,tower)];out.iv=iv;out.inv=[iv[0].tot,iv[1].tot];
  out.ops=ops(cl,K,adr);const e=out.ops.S.base.ebitda;out.yield=e/((iv[0].tot+iv[1].tot)/2);out.pb=[payback(iv[0].tot,e),payback(iv[1].tot,e)];out.pbMid=payback((iv[0].tot+iv[1].tot)/2,e);
  const conds=[];
  if(adr.n<1){out.res='FAIL';out.why='No priced comparables anywhere: an ADR cannot be set.';return out}
  if(!(e>0)){out.res='FAIL';out.why='Base case does not cover operating costs, fees and reserves.';return out}
  if(AV.budget*1e6<Math.ceil(iv[1].tot/1e6-1e-9)*1e6){conds.push(`budget covers only the lower cost case (high case ${Bbn(iv[1].tot)})`);out.short=Math.ceil(iv[1].tot/1e6-1e-9)*1e6-AV.budget*1e6}
  if(R.none)conds.push('needs legal road access (servitude) — unverified');
  if(P.her)conds.push('heritage height control to verify');
  if(out.pbMid==null||out.pbMid>20)conds.push('payback beyond 20 years at mid-range cost');
  if(conds.length){out.res='CONDITIONAL';out.why=conds[0].charAt(0).toUpperCase()+conds[0].slice(1)+'.';out.conds=conds}else out.why='Fits the site, budget and market.';
  return out;
}
function roomSizes(cl){const ex=exist(HS);let a=nn(ex.filter(h=>h.mclass===cl.m).map(h=>h.entry_room)).sort((x,y)=>x-y);
  if(cl.ultra){const p=quant(a,.75);a=a.filter(v=>v>=p)}
  const lo=Math.round(quant(a,.25)||25),hi=Math.round(quant(a,.75)||35),std=(lo+hi)/2,M=cl.mix,avg=(M[0]*std+M[1]*std*1.25+M[2]*std*2.2)/100;return{lo,hi,std,prem:Math.round(std*1.25),suite:Math.round(std*2.2),avg,n:a.length}}
/* ---------- concept ---------- */
function pickConcept(T,P){
  const z=AV.zone,ci=CL7.indexOf(T.cl),hz=exist(HS).filter(h=>h.zone===z),txt=Object.values(D.zoneProfile).map(o=>o[z]).join(' '),st=Object.fromEntries(segStats(hz).map(s=>[s.s,s.u/Math.max(1,hz.length)]));
  const pref=AV.con.has('open')?null:AV.con;
  const sc=CN.map(c=>{let s=0;if(ci<c.c[0]||ci>c.c[1])s-=50;if(T.K<c.k[0])s-=20*(1-T.K/c.k[0]);if(T.K>c.k[1])s-=10;if(T.K>=c.k[0]&&T.K<=c.k[1])s+=8;if(c.kw.test(txt))s+=12;s+=20*Math.max(...c.seg.map(g=>st[g]||0));
    if(c.mice&&!P.hi.tower)s-=8;if(c.n==='Heritage'&&z==='Z2')s+=8;if(pref&&pref.has(c.n))s+=15;return{c,s}}).sort((a,b)=>b.s-a.s);
  const best=sc[0].c,segs=best.seg.map(g=>({g,sh:st[g]||0}));
  return{c:best,pref:pref&&!pref.has(best.n)?[...pref]:null,segs,txt};
}
function facilities(T,con,P){
  const i=CL7.indexOf(T.cl),K=T.K,f=[];
  f.push(['Restaurants & bars',i<=0?'Breakfast café':i<=2?'All-day dining + bar':i<=4?'2 outlets + river bar':'Destination restaurant + bar']);
  if(i>=2)f.push(['Pool & gym','River-view pool deck']);
  if(i>=3||con.c.spa)f.push(['Spa & wellness',con.c.spa?'Wellness centre, treatment suites':'Compact spa']);
  if(i>=3)f.push(['Riverside terrace & pier','Shuttle-boat landing']);
  if((con.c.mice||con.c.n==='Business')&&K>=150)f.push(['Meetings & events',`about ${fmt(Math.round(K*1.8/50)*50)} m² of function space`]);
  else if(i>=3&&K>=60)f.push(['Meeting rooms','2–3 small rooms']);
  if(con.c.kids)f.push(['Kids’ club','Family pool zone']);
  return f;
}
function avProgramme(T,con){
  const K=T.K,s=T.rsz,M=T.cl.mix,rooms=[{n:'Standard',k:Math.round(K*M[0]/100),sz:s.std},{n:'River-view premium',k:Math.round(K*M[1]/100),sz:s.prem}];rooms.push({n:'Suites',k:K-rooms[0].k-rooms[1].k,sz:s.suite});
  const gfa=K*(T.cl.gpk[0]+T.cl.gpk[1])/2,net=sum(rooms.map(r=>r.k*r.sz)),rest=Math.max(0,gfa-net),i=CL7.indexOf(T.cl);
  const w={'Circulation & core':30,'Lobby & public':12,'F&B':[5,7,9,11,13,13,12][i],'Spa & recreation':(con.c.spa?14:[1,2,4,6,7,8,10][i]),'Meetings':(con.c.mice&&K>=150?14:i>=3&&K>=60?3:0),'Back-of-house':24};
  const W=sum(Object.values(w)),parts=[{n:'Guestrooms',a:net},...Object.entries(w).filter(e=>e[1]>0).map(([n,v])=>({n,a:rest*v/W}))];
  return{rooms,gfa,net,parts};
}
function massFor(E,g){ // storeys used when a scheme of g m² is placed: low blocks first, tower last
  let rem=g;const bl=E.blk.map(b=>({...b}));bl.forEach(b=>{if(b.kind!=='tower'){const st=Math.min(b.st,Math.max(0,Math.ceil(rem/b.plate)));b.use=st;rem-=st*b.plate}});
  bl.forEach(b=>{if(b.kind==='tower'){const st=Math.min(b.st,Math.max(0,Math.ceil(rem/b.plate)));b.use=st;rem-=st*b.plate}});
  const u=bl.filter(b=>b.use>0);return{bl:u,st:Math.max(0,...u.map(b=>b.use)),h:Math.max(0,...u.map(b=>b.use*AS.f2f))}}
function riverView(P,T){ // rooms on the river façade: front room-capable block × its floors + tower floors above 16 m
  const M=massFor(P.hi,T.K*(T.cl.gpk[0]+T.cl.gpk[1])/2),bl=M.bl.filter(b=>b.d>=11&&b.w>=12);if(!bl.length)return null;const bay=T.rsz.std/8.5;let n=0;
  bl.forEach((b,i)=>{const per=Math.floor(b.w/bay);if(i===0)n+=per*b.use;else if(b.kind==='tower'){const above=Math.max(0,b.use-Math.ceil(16/AS.f2f));n+=per*above}});
  return Math.min(T.K,n);
}
/* ---------- run ---------- */
let LAST=null;
function runAdvisor(){
  const P=physical(),sel=AV.cls.has('open')?CL7:CL7.filter(c=>AV.cls.has(c.id));
  const tests=CL7.map(c=>testClass(c,P)),selT=tests.filter(t=>sel.includes(t.cl));
  const fnd=t=>!!(t.inv&&AV.budget*1e6>=Math.ceil(t.inv[1]/1e6-1e-9)*1e6),rank=a=>a.filter(t=>t.res!=='FAIL').sort((x,y)=>(fnd(x)?0:1)-(fnd(y)?0:1)||riskScore(y)-riskScore(x));
  let best=rank(selT)[0],alt=null;if(typeof FORCEBEST!=='undefined'&&FORCEBEST){const f=selT.find(t=>t.cl.id===FORCEBEST&&t.res!=='FAIL');if(f)best=f}if(!best){alt=rank(tests)[0];}
  const T=best||alt;let con=null,prog=null,fac=null,rv=null;
  if(T){con=pickConcept(T,P);prog=avProgramme(T,con);fac=facilities(T,con,P);rv=riverView(P,T)}
  LAST={P,tests,selT,best,alt,T,con,prog,fac,rv};return LAST;
}
/* ---------- questionnaire ---------- */
function renderQ(){
  const c=CL7.map(x=>`<label class="avck"><input type="checkbox" data-cls="${x.id}" ${AV.cls.has(x.id)?'checked':''}><span>${x.n}<em>฿${x.key[0]}–${x.key[1]}M/key</em></span></label>`).join('');
  const cn=CN.map(x=>`<label class="avck"><input type="checkbox" data-con="${esc(x.n)}" ${AV.con.has(x.n)?'checked':''}><span>${x.n}</span></label>`).join('');
  $('#avq').innerHTML=`<div class="avqh"><span>Investor questionnaire</span></div>
  <div class="avf"><label>1 · Riverside zone</label><div class="avz">${ZONES.map(z=>`<button type="button" data-avz="${z}" class="${AV.zone===z?'on':''}" style="background-image:url(${ZBAN[z].img})"><span><b>${z} ${ZT[z]}</b><small>${ZTAG[z]}</small></span></button>`).join('')}</div></div>
  <div class="avrow"><div class="avf"><label>2 · Land area (m²)</label><input type="number" id="av_land" min="200" step="50" value="${AV.land}"></div>
  <div class="avf"><label>3 · River frontage (m)</label><input type="number" id="av_front" min="5" step="1" value="${AV.front}"><div class="avh" id="av_depth"></div></div></div>
  <div class="avf"><label>4 · Public road access (rear boundary)</label><select id="av_road">${ROADS.map(r=>`<option value="${r[0]}" ${AV.road===r[0]?'selected':''}>${r[1]}</option>`).join('')}</select>
   <input type="number" id="av_roadW" min="0" step="0.5" placeholder="Exact road width (m), optional" value="${AV.roadW}" style="margin-top:6px"></div>
  <div class="avrow"><div class="avf"><label>5 · Plot ratio (FAR)</label><input type="number" id="av_far" min="0.5" step="0.1" value="${fmt(AS.far,2)}"><div class="avh">assumed, verify zoning</div></div>
  <div class="avf"><label>6 · Budget excl. land (฿M)</label><input type="number" id="av_budget" min="0" step="50" value="${AV.budget}"></div></div>
  <div class="avd"><div class="avdh">Hotel classification <span id="av_cls_s"></span></div><label class="avck open"><input type="checkbox" data-cls="open" ${AV.cls.has('open')?'checked':''}><span>Open to recommendation</span></label><div class="avcg">${c}</div><div class="avh">Cost per key: preliminary assumption, excl. land.</div></div>
  <div class="avd"><div class="avdh">Hotel concept <span id="av_con_s"></span></div><label class="avck open"><input type="checkbox" data-con="open" ${AV.con.has('open')?'checked':''}><span>Open to recommendation</span></label><div class="avcg">${cn}</div></div>
  <button class="avgo" id="av_go" type="button">Generate Recommendation</button>
  <div class="avh">Rectangular plot · river at front · road at rear</div>`;
  const sumS=(set,id)=>{$(id).textContent=set.has('open')?'· open':'· '+set.size+' selected'};sumS(AV.cls,'#av_cls_s');sumS(AV.con,'#av_con_s');
  const dep=()=>{const d=AV.land/Math.max(1,AV.front);$('#av_depth').textContent=`Plot depth ${fmt(d,1)} m`};dep();
  $$('[data-avz]').forEach(b=>b.onclick=()=>{AV.zone=b.dataset.avz;$$('[data-avz]').forEach(x=>x.classList.toggle('on',x===b))});
  const num=(id,k,min)=>$(id).oninput=e=>{const v=+e.target.value;if(!isNaN(v)&&v>=min){AV[k]=v;dep()}};
  num('#av_land','land',100);$('#av_far').oninput=e=>{const v=+e.target.value;if(v>0){AS.far=v;const m=$('#s09 .avin[data-k="far"]');if(m)m.value=v}};num('#av_front','front',1);num('#av_budget','budget',0);
  $('#av_road').onchange=e=>AV.road=e.target.value;$('#av_roadW').oninput=e=>AV.roadW=e.target.value;
  const multi=(attr,set,id)=>$$(`[data-${attr}]`).forEach(i=>i.onchange=()=>{const v=i.dataset[attr];if(v==='open'){set.clear();set.add('open')}else{set.delete('open');i.checked?set.add(v):set.delete(v);if(!set.size)set.add('open')}
    $$(`[data-${attr}]`).forEach(x=>x.checked=set.has(x.dataset[attr]));sumS(set,id)});
  multi('cls',AV.cls,'#av_cls_s');multi('con',AV.con,'#av_con_s');
  $('#av_go').onclick=()=>generate(true);
}
function generate(scroll){
  if(AV.front>AV.land){alert('River frontage cannot exceed the land area.');return}
  AV.done=true;
  // keep the research tab and both maps on the same site
  S.zone=AV.zone;S.land=AV.land;S.far=AS.far;S.adv.frontage=String(AV.front);S.adv.depth=String(fmt(AV.land/AV.front,2)).replace(/,/g,'');S.adv.river='yes';S.adv.roadWidth=String(roadCtx().w);S.adv.roadFront=String(AV.front);S.concept=null;S.opsEdit={};
  try{renderAll();focusZone(AV.zone)}catch(e){console.error(e)}
  renderReport();if(scroll){window.scrollTo({top:0,behavior:'smooth'})}
}
