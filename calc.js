'use strict';
/* Capacity model = workbook 'Hotel Development Benchmarking' Section C/D (same formulas, generalised to any area/frontage). */
const PARAMS={s:6,band1:15,h1:8,band2:45,h2:16,p:6,osr:.05};
function advNum(v){const n=parseFloat(v);return isNaN(n)?null:n}
function siteDims(){
  const A=S.land;let W=advNum(S.adv.frontage),Dp=advNum(S.adv.depth),note='';
  if(W&&Dp){ if(Math.abs(W*Dp-A)/A>.05){note=`Frontage × depth (${fmt(W*Dp)} m²) differs from land area; depth recalculated as area ÷ frontage.`;Dp=A/W}}
  else if(W)Dp=A/W;else if(Dp)W=A/Dp;
  if(W&&Dp)return{configs:[{name:'Your site',W,D:Dp}],known:true,note};
  const r=[3.333,1.875,1.2];return{configs:r.map((k,i)=>{const w=Math.sqrt(A/k);return{name:'Config '+'ABC'[i],W:w,D:A/w}}),known:false,note:'Exact dimensions unknown – three hypothetical site shapes are tested (same ratios as the workbook: 30×100, 40×75, 50×60 m at 3,000 m²).'};
}
function capParams(){
  const a=S.adv,c=S.calc;return{...PARAMS,s:advNum(a.sbRiver)??PARAMS.s,p:advNum(a.sbSide)??PARAMS.p,osr:advNum(a.osr)!=null?advNum(a.osr)/100:PARAMS.osr,hmax:advNum(a.height),f2f:c.f2f,minPlate:c.minPlate,cf:c.cf,slender:c.slender,openPct:c.openPct,osrUser:advNum(a.osr)!=null}
}
function calcConfig(cfg,P){
  const A=S.land,theo=A*S.far,{W,D}=cfg,f=P.f2f;
  const cap=v=>P.hmax?Math.min(v,Math.floor(P.hmax/f)):v;
  const bw=Math.max(0,W-2*P.p);
  // Case 1
  const rd=Math.max(0,D-P.p);
  const fp1=bw*Math.max(0,Math.min(rd,P.band1)-P.s),fp2=bw*Math.max(0,Math.min(rd,P.band2)-P.band1);
  const st1=cap(Math.floor(P.h1/f)),st2=cap(Math.floor(P.h2/f));
  const tDepth=Math.max(0,rd-P.band2),tPlate=bw*tDepth,viable=tPlate>=P.minPlate;
  const low=fp1*st1+fp2*st2;
  let maxSt=viable?cap(Math.floor(P.slender*Math.min(bw,tDepth)/f)):0;
  const tArea=viable?Math.min(Math.max(0,theo-low),tPlate*maxSt):0;
  const tSt=viable&&tArea>0?Math.ceil(tArea/tPlate):0,tH=tSt*f;
  const ach1=Math.min(theo,low+tArea),cov1=fp1+fp2+(viable&&tArea>0?tPlate:0),unb1=A-cov1,req1=Math.max(P.osr*ach1,P.openPct*cov1);
  const c1={fp1,fp2,st1,st2,tDepth,tPlate,viable,low,maxSt,tArea,tSt,tH,ach:ach1,cov:cov1,unbuilt:unb1,reqOpen:req1,openOK:unb1>=req1,far:ach1/A,share:ach1/theo,cgfa:ach1*P.cf,bw,rd,
    inSetback:W*P.s,in8:W*(P.band1-P.s),in16:W*(P.band2-P.band1),beyond:W*Math.max(0,D-P.band2),maxH:Math.max(st1*f,fp2>0?st2*f:0,tH)};
  // Case 2
  const plate=bw*Math.max(0,D-P.s-P.p),plate2=Math.min(plate,A-P.osr*theo,A/1.3);
  const maxSt2=plate2>0?cap(Math.floor(P.slender*Math.min(bw,D-P.s-P.p)/f)):0;
  const ach2=Math.min(theo,plate2*maxSt2),need=plate2>0?Math.ceil(ach2/plate2):0;
  const c2={plate,plate2,maxSt:maxSt2,ach:ach2,need,h:need*f,far:ach2/A,share:ach2/theo,cgfa:ach2*P.cf,bw};
  return{cfg,theo,c1,c2};
}
const CONCEPTS=[
 {id:'ulb',name:'Ultra-luxury boutique',gpk:200,cls:'Luxury',grade:'Luxury'},
 {id:'lfs',name:'Luxury full-service',gpk:140,cls:'Luxury',grade:'Luxury'},
 {id:'ufs',name:'Upper-upscale full-service',gpk:100,cls:'Upper Upscale',grade:'First Class'},
 {id:'ul',name:'Upscale lifestyle',gpk:75,cls:'Upscale',grade:'First Class'}];
const ZREC={ // concept per zone follows the workbook 'Hotel opportunity' row of Zone Profiles; GFA/key from section D
 Z1:{main:'lfs',alt:'ul',label:'Boutique luxury wellness retreat',concept:'Boutique & Heritage / wellness',primary:'Luxury Leisure',secondary:'Wellness',usp:'A tranquil riverside escape rooted in the royal-heritage quarter, built around wellness and privacy.',types:'Low-to-mid-rise riverside garden resort with a rear tower only if deep-site geometry allows'},
 Z2:{main:'ufs',alt:'ulb',label:'Boutique heritage / design-led hotel',concept:'Boutique & Heritage',primary:'Luxury Leisure',secondary:'General Leisure',usp:'Immersive heritage and street-culture experiences adjacent to the Grand Palace–Wat Arun–Yaowarat cluster.',types:'Low-rise courtyard / heritage-sympathetic massing; heritage review likely'},
 Z3:{main:'ufs',alt:'lfs',label:'Differentiated upper-upscale lifestyle hotel',concept:'Lifestyle / Classic Full-Service',primary:'General Leisure',secondary:'MICE / Corporate',usp:'Premium urban waterfront lifestyle with strong rail, pier and retail connectivity, differentiated from the established luxury set.',types:'Podium plus slender tower set back from the bank'},
 Z4:{main:'ul',alt:'ufs',label:'Lifestyle resort / family-oriented hotel',concept:'Lifestyle / Resort',primary:'Families',secondary:'General Leisure',usp:'Waterfront leisure and entertainment base (Asiatique, evening activities) for families and domestic staycations.',types:'Mid-rise waterfront resort block with pool terrace and shuttle-boat pier'}};
function concept(id){return CONCEPTS.find(c=>c.id===id)}
function activeConcept(){const z=S.zone==='ALL'?'Z3':S.zone;return concept(S.concept||ZREC[z].main)}
function capSummary(){ // overall capacity range for context bar / nav
  const P=capParams(),dims=siteDims(),res=dims.configs.map(c=>calcConfig(c,P));
  const mode=S.adv.river==='yes'?1:S.adv.river==='no'?2:0;
  const vals=res.flatMap(r=>mode===1?[r.c1.ach]:mode===2?[r.c2.ach]:[r.c1.ach,r.c2.ach]);
  return{P,dims,res,mode,min:Math.min(...vals),max:Math.max(...vals),theo:S.land*S.far};
}
