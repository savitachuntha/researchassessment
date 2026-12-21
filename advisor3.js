'use strict';
/* ===== Continuous report (9 sections), amenity analysis, facility programme, full break-even ===== */
const AVAMX=[ // competitor amenity matrix: workbook amenity flags (Y/N/U/P) or highlight-text mentions (positive only)
 ['Restaurants & bars',h=>h.am.restaurant==='Y'||h.am.bar==='Y'?'Y':h.am.restaurant==='P'||h.am.bar==='P'?'P':h.am.restaurant==='N'&&h.am.bar==='N'?'N':'U'],
 ['Rooftop / river bar',h=>/rooftop|sky ?bar|sirocco|roof/i.test(h.highlights||'')?'Y':'U'],
 ['Swimming pool',h=>h.am.pool],['Spa',h=>h.am.spa],['Wellness programme',h=>/wellness|yoga|retreat|meditation|ayurved/i.test(h.highlights||'')?'Y':'U'],
 ['Fitness centre',h=>h.am.gym],['Meeting rooms',h=>h.am.meeting],['Ballroom',h=>/ballroom/i.test(h.highlights||'')?'Y':'U'],
 ['MICE scale',h=>h.am.meeting==='Y'&&h.keys!=null&&h.keys>=250?'Y':h.am.meeting==='N'?'N':h.am.meeting==='Y'?'N':'U'],
 ['Kids’ club',h=>h.am.kids],['Executive lounge',h=>/club lounge|executive lounge|club floor/i.test(h.highlights||'')?'Y':'U'],
 ['Private pier',h=>/pier|jetty/i.test(h.highlights||'')?'Y':'U'],['Shuttle boat',h=>h.am.shuttle]];
const AVAMS={Y:'<span class="am y" title="confirmed">✓</span>',N:'<span class="am n" title="not available">✕</span>',P:'<span class="am p" title="planned">◐</span>',U:'<span class="am u" title="not confirmed">?</span>'};
function amenityGap(z,T){
  const ci=CLASSES.indexOf(T.cl.m),pool=HS.filter(h=>h.zone===z&&(isEx(h)||pipeOK(h))&&Math.abs(CLASSES.indexOf(h.mclass)-ci)<=1);
  const hs=pool.sort((a,b)=>(isEx(b)-isEx(a))||CLASSES.indexOf(a.mclass)-CLASSES.indexOf(b.mclass)).slice(0,12);
  const ex=exist(pool),rows=AVAMX.map(([n,f])=>{const v=ex.map(f),y=v.filter(x=>x==='Y').length,k=v.filter(x=>x==='Y'||x==='N').length;return{n,y,k,n0:ex.length,sh:k?y/k:null,st:k<3?'thin data':y/Math.max(1,ex.length)>=.7?'saturated':k>=3&&y/k<=.3?'underserved':'mixed'}});
  return{hs,rows,sat:rows.filter(r=>r.st==='saturated').map(r=>r.n),under:rows.filter(r=>r.st==='underserved').map(r=>r.n)};
}
/* ---------- facility programme ---------- */
function facProgramme(L){
  const T=L.T,C=L.con,i=CL7.indexOf(T.cl),K=T.K,gap=amenityGap(AV.zone,T),seg=Object.fromEntries(C.segs.map(s=>[s.g,s.sh])),pref=AV.con;
  const hz=exist(HS).filter(h=>h.zone===AV.zone),share=s=>hz.filter(h=>h.primary===s||h.secondary===s).length/Math.max(1,hz.length);
  const up=n=>gap.under.includes(n),rows=[];const add=(n,q,lo,hi,p,inGFA=1)=>rows.push({n,q,lo:Math.round(lo/5)*5,hi:Math.round(hi/5)*5,p,inGFA});
  const rs=T.rsz,M=T.cl.mix,net=[K*(M[0]*rs.lo+M[1]*rs.lo*1.25+M[2]*rs.lo*2.2)/100,K*(M[0]*rs.hi+M[1]*rs.hi*1.25+M[2]*rs.hi*2.2)/100];
  add('Guestrooms',`${K} keys · ${rs.lo}–${rs.hi} m² standard`,net[0],net[1],'Essential');
  const seats=[Math.round(K*(i<=1?.35:.55)),Math.round(K*(i<=1?.5:.8))];
  add(i<=0?'Breakfast café':'All-day dining',`${seats[0]}–${seats[1]} seats`,seats[0]*1.6,seats[1]*2,'Essential');
  if(i>=3)add('Specialty restaurant','50–80 seats',50*1.9,80*2.2,i>=5?'Essential':'Recommended');
  if(i>=2)add('Rooftop / river bar','60–120 seats',90,180,up('Rooftop / river bar')?'Recommended':'Optional');
  if(i>=2)add('Swimming pool & deck','1 pool · 15–25 m',150,300,i>=3?'Essential':'Recommended');
  if(i>=1)add('Fitness centre','24-hour',Math.max(50,K*.3),Math.max(80,K*.5),i>=2?'Essential':'Recommended');
  const well=C.c.spa||pref.has('Wellness')||share('Wellness')>=.15;
  if(i>=3||well){const tr=[Math.max(3,Math.round(K/25)),Math.max(4,Math.round(K/14))];add('Spa',`${tr[0]}–${tr[1]} treatment rooms`,tr[0]*40,tr[1]*55,well||i>=5?'Essential':'Recommended')}
  if(well)add('Wellness studio','yoga, hydrotherapy',100,250,up('Wellness programme')||C.c.spa?'Recommended':'Optional');
  /* meetings & events follow the target guests (the two lead segments), not the class tier alone */
  const top2=C.segs.slice(0,2).map(x=>x.g),micT=!!(C.c.mice||C.c.n==='Business'||top2.includes('MICE')),corT=micT||top2.includes('Corporate'),mice=micT&&K>=150&&i>=2,bigM=micT&&i>=2;
  if(mice){add('Ballroom & pre-function',`${Math.round(K*1.2/10)*10}–${Math.round(K*1.8/10)*10} guests`,K*1.5,K*2.2,'Essential')}
  if(corT&&K>=60)add('Meeting rooms',bigM?(K>=150?'5–8 rooms · divisible':'3–4 rooms'):(K>=150?'3–5 rooms':'2–3 rooms'),bigM?Math.max(250,K*1.4):(K>=150?180:90),bigM?Math.max(450,K*2.4):(K>=150?320:180),'Essential');
  else if(i>=3&&K>=60)add('Meeting rooms',K>=150?'4–6 rooms':'2–3 rooms',K>=150?250:90,K>=150?450:180,'Optional');
  if(corT)add('Business centre & co-working','shared work lounge',40,90,i<=3?'Essential':'Recommended');
  if(i>=4&&K>=120)add('Executive lounge','club floor',120,200,up('Executive lounge')?'Recommended':'Optional');
  if(C.c.kids||share('Families')>=.3)add('Kids’ club','ages 4–12',60,120,C.c.kids?'Essential':'Optional');
  if(i>=3)add('Private pier & river terrace','shuttle-boat landing',0,0,up('Private pier')||up('Shuttle boat')?'Essential':'Recommended',0);
  // keep within the achievable floor area: drop Optional first, then use the low end
  /* circulation + back-of-house + technical as a share of GFA rises with the class (assumption): limited-service 30–34% → ultra-luxury 48–52% */
  const OV=[[.30,.34],[.32,.36],[.36,.40],[.40,.44],[.44,.48],[.46,.50],[.48,.52]],ovh=OV[Math.max(0,i)]||[.40,.44],om=(ovh[0]+ovh[1])/2;
  const tot=(r,k)=>sum(r.filter(x=>x.inGFA).map(x=>x[k]));let R=rows.slice(),g=[tot(R,'lo')/(1-ovh[0]),tot(R,'hi')/(1-ovh[1])],cut=[];
  const cap=Math.min(L.P.gHi,AS.far*AV.land);
  if(g[1]>cap){cut=R.filter(r=>r.p==='Optional').map(r=>r.n);R=R.filter(r=>r.p!=='Optional');g=[tot(R,'lo')/(1-ovh[0]),tot(R,'hi')/(1-ovh[1])]}
  const gmx=X=>(tot(X,'lo')+tot(X,'hi'))/2/(1-om);
  if(gmx(R)>cap){const rec=R.filter((r,ix)=>ix>0&&r.p==='Recommended');if(rec.length){cut=cut.concat(rec.map(r=>r.n));R=R.filter(r=>!rec.includes(r));g=[tot(R,'lo')/(1-ovh[0]),tot(R,'hi')/(1-ovh[1])]}}
  const fit=g[0]<=cap&&gmx(R)<=cap+.5,gHi=Math.min(g[1],cap);
  const parts=[{n:'Guestrooms',a:(R[0].lo+R[0].hi)/2},{n:'F&B',a:sum(R.filter(r=>/dining|café|restaurant|bar/i.test(r.n)).map(r=>(r.lo+r.hi)/2))},{n:'Wellness & recreation',a:sum(R.filter(r=>/pool|fitness|spa|wellness|kids/i.test(r.n)).map(r=>(r.lo+r.hi)/2))},{n:'Meetings & lounge',a:sum(R.filter(r=>/ballroom|meeting|lounge|business centre/i.test(r.n)).map(r=>(r.lo+r.hi)/2))}];
  const sub=sum(parts.map(p=>p.a)),gm=sub/(1-(ovh[0]+ovh[1])/2);parts.push({n:'Circulation',a:gm*om*.5},{n:'Back-of-house',a:gm*om*.37},{n:'Technical',a:gm*om*.13});
  return{rows:R,cut,g:[g[0],gHi],gm:Math.min(gm,cap),raw:gm,fit,cap,parts,gap};
}
function investG(cl,K,gfa,lvl,tower){const L=v=>v[0]+(v[1]-v[0])*lvl,cfa=gfa*AS.cfa,hard=cfa*L(cl.cost)*(1+AS.wf/100+(tower?AS.hr/100:0)),soft=hard*(AS.fees+AS.cont+AS.pre+AS.oth)/100,ffe=K*L(cl.ffe)*1e6;return{gfa,cfa,hard,soft,ffe,tot:hard+soft+ffe}}
const _runAdv=runAdvisor;
const _ra3=function(){
  const L=_runAdv(),T=L.T;if(!T)return L;
  const F=facProgramme(L);L.fp=F;const P=L.P,tower=massFor(P.hi,F.gm).bl.some(b=>b.kind==='tower');
  T.iv=[investG(T.cl,T.K,F.gm,0,tower),investG(T.cl,T.K,F.gm,1,tower)];T.inv=[Math.ceil(T.iv[0].tot/1e6-1e-9)*1e6,Math.ceil(T.iv[1].tot/1e6-1e-9)*1e6];
  const e=T.ops.S.base.ebitda;T.pb=[payback(T.inv[0],e),payback(T.inv[1],e)];T.pbMid=payback((T.inv[0]+T.inv[1])/2,e);T.short=Math.max(0,T.inv[1]-AV.budget*1e6);
  const c=(T.conds||[]).filter(x=>!/^budget covers|^payback/.test(x));
  if(AV.budget*1e6<T.inv[0]){T.res='FAIL';T.why=`Budget ${Bbn(AV.budget*1e6)} is below the minimum investment ${Bbn(T.inv[0])} for the proposed ${T.K} keys — Budget Feasibility FAIL; keys, GFA and costs are not reduced to fit.`;T.short=T.inv[0]-AV.budget*1e6}
  else{if(AV.budget*1e6<T.inv[1])c.unshift(`budget covers only the lower cost case (high case ${Bbn(T.inv[1])})`);if(T.pbMid==null||T.pbMid>20)c.push('payback beyond 20 years at mid-range cost');if(!F.fit)c.push('programme exceeds the achievable floor area');
   T.conds=c;T.res=c.length?'CONDITIONAL':'PASS';T.why=c.length?c[0].charAt(0).toUpperCase()+c[0].slice(1)+'.':'Fits the site, budget and market.'}
  return L;
};
/* The room count, the facility programme and the investment must describe the same building: if the programme that the rooms need is larger than the
   floor area the envelope allows, the key count is reduced until the programme fits (the investment is then costed on that programme). */
runAdvisor=function(){const saved=KOV;KOV={};try{
  const fit=()=>{let L=_ra3();
    for(let i=0;i<14;i++){const T=L.T,F=L.fp;if(!T||!F||!(F.raw>F.cap+.5)||T.K<=T.cl.kmin)break;
      const k=Math.max(T.cl.kmin,Math.min(T.K,Math.floor(T.K*F.cap/F.raw)));if(k>=T.K)break;KOV[T.cl.id]=k;L=_ra3()}
    return L};
  /* the key count is fixed by site, class and programme only: learn it unconstrained first, so a budget never changes the scheme */
  if(AV.budget<1e5-1){const sb=AV.budget;AV.budget=1e5;try{fit()}finally{AV.budget=sb}}
  return fit()}finally{KOV=saved}};
/* ---------- helpers ---------- */
const renum=(h,n,t)=>h.replace(/<div class="avsh"><span>0\d<\/span><h2>[^<]*<\/h2><\/div>/,sh(n,t));
const noConcl=h=>h.replace(/<p class="avc">[\s\S]*?<\/p>/g,'');
const CF=(T,occ,adr)=>{const O=T.ops,tot=T.K*365*occ/100*adr*(1+O.a),gop=tot-O.Fx-O.v*tot;return{tot,gop,cf:gop-(AS.mgmt[0]/100*tot+AS.mgmt[1]/100*Math.max(0,gop))-(AS.ffeRes+AS.tax)/100*tot}};
/* ---------- 01 executive ---------- */
function x1(L){const T=L.T,P=L.P;
  if(!T)return sh(1,'Executive recommendation')+`<div class="avhero"><div><small>Development verdict</small><b>Not recommended</b><p>${esc(P.constraint)}</p></div>${vb('FAIL')}</div>`;
  const O=T.ops,B=O.S.base,res=L.alt?'CONDITIONAL':T.res;
  return sh(1,'Executive recommendation')+`<div class="avhero"><div><small>Development verdict</small><b>${VERD[res][2]}</b><p>${T.cl.n} · ${L.con.c.n} · ${L.con.segs.slice(0,2).map(s=>s.g).join(' + ')}</p></div>${vb(res)}</div>
  ${kp([[rg(T.kRange[0],T.kRange[1]),'Keys'],[rgB(T.inv[0],T.inv[1]),'Investment','excl. land'],[`฿${fmt(O.S.cons.adr)}–${fmt(O.S.opt.adr)}`,'ADR range'],[`${AS.occ[0]}–${AS.occ[2]}%`,'Occupancy'],[`${Bm(O.S.cons.tot)}–${Bm(O.S.opt.tot).replace('฿','')}`,'Annual revenue'],[pct(B.m),'GOP margin','base'],[fmt(O.beOcc(B.adr)*100,0)+'%','Break-even occupancy'],[T.pb[0]==null?'n/a':rg(T.pb[0],T.pb[1]??T.pb[0],v=>fmt(v,0))+' yrs','Payback']])}
  ${ins([`<b>Site:</b> ${fmt(Math.round(P.gHi))} m² buildable · ${P.constraint}`,`<b>Market:</b> ${T.adr.n} comparables at ฿${fmt(r100(T.adr.p25))}–${fmt(r100(T.adr.p75))}`,`<b>Zone research note:</b> ${esc(String(D.zoneProfile['Hotel opportunity'][AV.zone]).split(/[.;]/)[0])}${L.fp&&L.fp.gap.under.length?` · underserved: ${L.fp.gap.under.slice(0,2).join(', ').toLowerCase()}`:''}`])}`;
}
/* ---------- 03 competition ---------- */
function clsDist(z){const hz=HS.filter(h=>h.zone===z),all=HS,rows=CLASSES.map(c=>({c,z:hz.filter(h=>h.mclass===c).length/Math.max(1,hz.length),a:all.filter(h=>h.mclass===c).length/all.length}));
  return `<svg viewBox="0 0 460 ${rows.length*26+30}" class="avsvg" role="img" aria-label="Class distribution">${rows.map((r,i)=>{const y=i*26+4;return `<text x="0" y="${y+13}" class="t">${r.c}</text><rect x="120" y="${y}" width="${r.z*280}" height="10" fill="${ZC[z]}"/><rect x="120" y="${y+11}" width="${r.a*280}" height="5" fill="#B9B09A"/><text x="${126+Math.max(r.z,r.a)*280}" y="${y+12}" class="t">${pct(r.z)}</text>`}).join('')}<g transform="translate(120,${rows.length*26+16})"><rect width="10" height="10" fill="${ZC[z]}"/><text x="14" y="9" class="t">${z} hotels</text><rect x="90" y="3" width="10" height="5" fill="#B9B09A"/><text x="104" y="9" class="t">all riverside zones</text></g></svg>`}
function x3(L){const z=AV.zone,T=L.T;let h=renum(sec2(L),3,'Competitive landscape');
  h+=`<div class="avmapw"><h4>Map 1 · Hotel map</h4><div id="avMap1slot"></div></div><div class="avmapw"><h4>Map 2 · Competitive positioning map</h4><div class="card" id="avMap2"></div></div>`;
  if(!T)return h;
  const s=noConcl(sec2b(L)).split('<!--SPLIT-->'),G=L.fp.gap;
  h+=`<div class="avg2"><div><h4>Hotel classification distribution · ${z}</h4>${clsDist(z)}</div><div></div></div>`+s[0]+s[1];
  h+=`<h4>Competitor amenities · ${z}, ${T.cl.m} ± one class (existing and identified pipeline)</h4><div class="tw free avamx"><table class="avt sm"><thead><tr><th>Hotel</th>${AVAMX.map(a=>`<th class="rot"><span>${a[0]}</span></th>`).join('')}</tr></thead><tbody>${G.hs.map(hh=>`<tr data-h="${hh.id}"><td>${esc(hh.name.split(',')[0])}${isEx(hh)?'':' <i class="pip">pipeline</i>'}<div class="avh">${hh.mclass} · ${hh.keys??'n/a'} keys</div></td>${AVAMX.map(a=>`<td>${AVAMS[a[1](hh)||'U']}</td>`).join('')}</tr>`).join('')}
  <tr class="b"><td>Confirmed share (existing)</td>${G.rows.map(r=>`<td class="${r.st==='saturated'?'sat':r.st==='underserved'?'und':''}">${r.k?pct(r.y/Math.max(1,r.n0)):'?'}</td>`).join('')}</tr></tbody></table></div>
  <div class="avleg"><span>✓ confirmed</span><span>✕ not available</span><span>◐ planned</span><span>? not confirmed (never counted as absent)</span><span><i style="background:#F7E2DF"></i>saturated ≥ 70%</span><span><i style="background:#E3F0E8"></i>underserved ≤ 30% of known</span></div>`;
  const pk=sum(nn(HS.filter(h=>h.zone===z&&!isEx(h)&&pipeOK(h)&&h.mclass===T.cl.m).map(h=>h.keys))),n=exist(HS).filter(h=>h.zone===z&&h.mclass===T.cl.m).length;
  return h+avConcl(`${n} existing ${T.cl.m} hotels${pk?` and ${fmt(pk)} pipeline keys`:''} in ${z}; price around ฿${fmt(T.ops.S.base.adr)}. ${G.sat.length?`Saturated: ${G.sat.slice(0,3).join(', ').toLowerCase()}. `:''}${G.under.length?`Gap: ${G.under.slice(0,3).join(', ').toLowerCase()}.`:'No clear amenity gap in confirmed data.'}`);
}
/* ---------- 04 physical ---------- */
function x4(L){const P=L.P,R=P.R,sideLo=2,sideHi=P.hi.tower?6:3;
  let h=renum(sec3(L),4,'Physical & regulatory feasibility');
  return h.replace('<div class="avmain"><small>Main constraint</small>',`${kp([[R.none?'none':fmt(R.w,R.w%1?1:0)+' m','Public road width',R.exact?'entered':'class mid-point'],[R.hr?'Allowed':'Not allowed','High-rise ≥ 23 m','MR 33 cl. 2'],['6 m','River setback','MR 55 cl. 42'],[`${sideLo}–${sideHi} m`,'Side setbacks','by height'],[`${P.hi.rear} m`,'Rear (road) setback','assumption'],['8 · 16 m','Height limits','6–15 m · 15–45 m bands']])}<div class="avmain"><small>Main constraint</small>`);
}
/* ---------- 05 classification ---------- */
function x5(L){const rows=AV.cls.has('open')?L.tests:L.selT,ok=rows.filter(t=>t.res!=='FAIL');
  return sh(5,'Hotel classification feasibility')+clsTable(L)+avConcl(L.T?`${ok.length} of ${rows.length} classification${rows.length>1?'s':''} remain feasible; ${L.alt?'none of your selections works, so the best alternative is ':'strongest option: '}${L.T.cl.n} (${rg(L.T.kRange[0],L.T.kRange[1])} keys, ${rgB(L.T.inv[0],L.T.inv[1])}).`:`No classification is feasible: ${L.P.constraint}`);
}
/* ---------- 06 development ---------- */
function x6(L){const T=L.T;if(!T)return sh(6,'Development recommendation')+avConcl('No development is recommended on these inputs.');
  const C=L.con,F=L.fp,P=L.P,m0=massFor(P.lo,F.g[0]),m1=massFor(P.hi,F.g[1]),pr=avProgramme(T,C),cols=['#14213D','#C29A55','#2F6B4F','#6D8DB3','#B9B09A','#8A8F9B','#D9D2C2'],ga=sum(F.parts.map(p=>p.a));
  return sh(6,'Development recommendation')+`<div class="avhero"><div><small>Recommended concept</small><b>${T.cl.n} · ${C.c.n}</b><p>${esc(C.c.tag.charAt(0).toUpperCase()+C.c.tag.slice(1))} · ${esc(String(D.zoneProfile['USP'][AV.zone]).split(/[.;]/)[0])}</p></div>${vb(T.res)}</div>
  ${kp([[rg(T.kRange[0],T.kRange[1]),'Keys'],[`${fmt(Math.round(F.g[0]))}–${fmt(Math.round(F.g[1]))} m²`,'Programme GFA',`FAR ${fmt(Math.round(P.theo))} · envelope ${fmt(Math.round(P.envCap??P.gHi))} m²`],[rg(Math.min(m0.st,m1.st),Math.max(m0.st,m1.st)),'Storeys',rg(Math.min(m0.h,m1.h),Math.max(m0.h,m1.h),v=>fmt(v,0))+' m'],[`${T.rsz.lo}–${T.rsz.hi} m²`,'Standard room'],[L.rv!=null?pct(L.rv/T.K):'n/a','River-view rooms']])}<div class="avtags"><div><small>Target customers</small>${chips(C.segs.map(s=>s.g))}</div></div>
  <div class="avg2"><div><h4>Room mix</h4><table class="avt sm"><tbody>${pr.rooms.map(r=>`<tr><td>${r.n}</td><td class="num">${r.k} keys</td><td class="num">${pct(r.k/T.K)}</td><td class="num">${Math.round(r.sz)} m²</td></tr>`).join('')}</tbody></table>
   <h4>Area allocation · ${fmt(Math.round(ga))} m²</h4><div class="avstack">${F.parts.map((p,i)=>`<span style="flex:${p.a};background:${cols[i]}" title="${p.n}: ${fmt(p.a)} m²"></span>`).join('')}</div><div class="avleg">${F.parts.map((p,i)=>`<span><i style="background:${cols[i]}"></i>${p.n} ${pct(p.a/ga)}</span>`).join('')}</div></div>
   <div><h4>Facility programme</h4><table class="avt sm"><thead><tr><th>Facility</th><th>Quantity / capacity</th><th class="num">Area m²</th><th>Priority</th></tr></thead><tbody>${F.rows.map(r=>`<tr><td><b>${r.n}</b></td><td>${esc(r.q)}</td><td class="num">${r.inGFA?rg(r.lo,r.hi):'outdoor'}</td><td><span class="pri ${r.p[0]}">${r.p}</span></td></tr>`).join('')}</tbody></table>${F.cut.length?`<div class="avh">Dropped to fit the floor area: ${F.cut.join(', ')}.</div>`:''}</div></div>
  ${avConcl(`Build ${rg(T.kRange[0],T.kRange[1])} keys of ${T.cl.n.toLowerCase()} ${C.c.n.toLowerCase()} on ${fmt(Math.round(F.gm))} m², with ${F.rows.filter(r=>r.p==='Essential').length-1} essential facilities${F.gap.under.length?`, targeting the ${F.gap.under[0].toLowerCase()} gap`:''}.`)}`;
}
/* ---------- 08 investment & break-even ---------- */
function revCostSVG(T){const O=T.ops,B=O.S.base,W=460,H=220,o0=30,o1=95,X=v=>44+(v-o0)/(o1-o0)*(W-60),f=o=>CF(T,o,B.adr),mx=f(o1).tot,Y=v=>H-26-v/mx*(H-40),ln=g=>Array.from({length:14},(_,i)=>o0+i*5).map(o=>`${X(o)},${Y(g(o))}`).join(' '),be=O.beOcc(B.adr)*100;
  return `<svg viewBox="0 0 ${W} ${H}" class="avsvg" role="img" aria-label="Revenue versus operating cost"><rect x="${X(73)}" y="14" width="${X(76)-X(73)}" height="${H-40}" fill="#E8EFE3"/><text x="${X(74.5)}" y="12" class="t" text-anchor="middle">market</text>
  <polyline points="${ln(o=>f(o).tot)}" fill="none" stroke="#14213D" stroke-width="2"/><polyline points="${ln(o=>O.Fx+O.v*f(o).tot)}" fill="none" stroke="#B03A2E" stroke-width="2"/><line x1="44" x2="${W-16}" y1="${Y(O.Fx)}" y2="${Y(O.Fx)}" stroke="#B03A2E" stroke-dasharray="3 3" opacity=".6"/>
  ${be>o0&&be<o1?`<circle cx="${X(be)}" cy="${Y(f(be).tot)}" r="5" fill="#C29A55"/><text x="${X(be)+7}" y="${Y(f(be).tot)+16}" class="t">break-even ${fmt(be,0)}%</text>`:''}${[30,50,70,90].map(o=>`<text x="${X(o)}" y="${H-8}" class="t" text-anchor="middle">${o}%</text>`).join('')}</svg>
  <div class="avleg"><span><i style="background:#14213D"></i>revenue</span><span><i style="background:#B03A2E"></i>operating cost</span><span>dashed: fixed cost</span><span>x: occupancy at base ADR</span></div>`}
function heatSVG(T){const B=T.ops.S.base,adrs=[.8,.9,1,1.1,1.2].map(k=>r100(B.adr*k)),occ=[55,60,65,70,75,80,85],cw=52,ch=26,W=80+occ.length*cw,H=24+adrs.length*ch+20,v=adrs.map(a=>occ.map(o=>CF(T,o,a).cf)),mx=Math.max(...v.flat().map(Math.abs));
  const col=x=>x>=0?`rgba(47,107,79,${.15+.75*x/mx})`:`rgba(176,58,46,${.15+.75*-x/mx})`;
  return `<svg viewBox="0 0 ${W} ${H}" class="avsvg" role="img" aria-label="ADR and occupancy sensitivity of annual cash flow">${occ.map((o,j)=>`<text x="${80+j*cw+cw/2}" y="14" class="t" text-anchor="middle">${o}%</text>`).join('')}
  ${adrs.map((a,i)=>`<text x="74" y="${24+i*ch+17}" class="t" text-anchor="end">฿${fmt(a)}</text>${occ.map((o,j)=>`<rect x="${80+j*cw}" y="${24+i*ch}" width="${cw-2}" height="${ch-2}" fill="${col(v[i][j])}" ${a===B.adr&&o===B.occ?'stroke="#14213D" stroke-width="2"':''}/><text x="${80+j*cw+cw/2-1}" y="${24+i*ch+16}" class="t" text-anchor="middle" style="fill:${Math.abs(v[i][j])>mx*.55?'#fff':'#1B1A18'}">${fmt(v[i][j]/1e6,0)}</text>`).join('')}`).join('')}
  <text x="80" y="${H-4}" class="t">cash flow ฿M · rows ADR · columns occupancy</text></svg>`}
function scenSVG(T){const S_=T.ops.sc,W=460,H=200,mx=Math.max(...S_.map(s=>s.tot)),bw=34,cols=[['tot','#14213D','revenue'],['gop','#C29A55','GOP'],['ebitda','#2F6B4F','cash flow']],Y=v=>H-30-Math.max(0,v)/mx*(H-50);
  return `<svg viewBox="0 0 ${W} ${H}" class="avsvg" role="img" aria-label="Scenario comparison">${S_.map((s,i)=>{const x0=40+i*140;return cols.map((c,j)=>`<rect x="${x0+j*(bw+4)}" y="${Y(s[c[0]])}" width="${bw}" height="${H-30-Y(s[c[0]])}" fill="${c[1]}"/><text x="${x0+j*(bw+4)+bw/2}" y="${Y(s[c[0]])-4}" class="t" text-anchor="middle">${fmt(s[c[0]]/1e6,0)}</text>`).join('')+`<text x="${x0+55}" y="${H-12}" class="t" text-anchor="middle">${['Conservative','Base case','Optimistic'][i]}</text>`}).join('')}</svg>
  <div class="avleg">${cols.map(c=>`<span><i style="background:${c[1]}"></i>${c[2]} ฿M</span>`).join('')}</div>`}
function cumSVG(T){const inv=(T.inv[0]+T.inv[1])/2,N=25,W=460,H=220,r=[AS.ramp[0]/100,AS.ramp[1]/100],ser=T.ops.sc.map(s=>{let c=-inv,a=[c];for(let y=0;y<N;y++){c+=s.ebitda*(r[y]??1);a.push(c)}return a}),all=ser.flat(),lo=Math.min(...all),hi=Math.max(...all,0),X=y=>40+y/N*(W-56),Y=v=>14+(hi-v)/(hi-lo)*(H-40),cl=['#B03A2E','#14213D','#2F6B4F'];
  return `<svg viewBox="0 0 ${W} ${H}" class="avsvg" role="img" aria-label="Cumulative cash flow"><line x1="40" x2="${W-16}" y1="${Y(0)}" y2="${Y(0)}" stroke="#8A7F66"/>${ser.map((a,i)=>`<polyline points="${a.map((v,y)=>`${X(y)},${Y(v)}`).join(' ')}" fill="none" stroke="${cl[i]}" stroke-width="${i===1?2.5:1.5}"/>`).join('')}
  ${[0,5,10,15,20,25].map(y=>`<text x="${X(y)}" y="${H-8}" class="t" text-anchor="middle">yr ${y}</text>`).join('')}<text x="36" y="${Y(-inv)+4}" class="t" text-anchor="end">−${fmt(inv/1e6,0)}M</text><text x="36" y="${Y(0)+4}" class="t" text-anchor="end">0</text></svg>
  <div class="avleg"><span><i style="background:#B03A2E"></i>conservative</span><span><i style="background:#14213D"></i>base</span><span><i style="background:#2F6B4F"></i>optimistic</span><span>mid-range investment, undiscounted, excl. land</span></div>`}
function costRows(T){const iv=T.iv,cl=T.cl,K=T.K,B=v=>'฿'+fmt(Math.round(v/1e6))+'M',pm=iv[0].cfa*cl.cost[0],prem=iv[0].hard/pm-1,soft=AS.fees+AS.cont+AS.pre+AS.oth;
  return [['Gross floor area (GFA)',gpkTxt(T),fmt(iv[0].gfa)+' m²',fmt(iv[1].gfa)+' m²'],
  ['Construction floor area (CFA)',`GFA × ${AS.cfa}`,fmt(iv[0].cfa)+' m²',fmt(iv[1].cfa)+' m²'],
  ['Construction rate',`Indicative ${cl.n} range, excl. land, FF&E and fees`,'฿'+fmt(cl.cost[0])+'/m²','฿'+fmt(cl.cost[1])+'/m²'],
  ['Construction cost',`CFA × rate × (1 + ${fmt(prem*100,0)}% waterfront${prem*100>AS.wf+.5?' / high-rise':''} premium)`,B(iv[0].hard),B(iv[1].hard)],
  ['Fees, contingency, pre-opening, other',`${AS.fees}% + ${AS.cont}% + ${AS.pre}% + ${AS.oth}% = ${soft}% of construction cost`,B(iv[0].soft),B(iv[1].soft)],
  ['FF&E and OS&E',`${fmt(K)} keys × ฿${cl.ffe[0]}–${cl.ffe[1]}M/key (not in the construction rate)`,B(iv[0].ffe),B(iv[1].ffe)],
  ['Total development investment','Construction + fees etc. + FF&E; land excluded; rounded up to a whole ฿M',B(T.inv[0]),B(T.inv[1])],
  ['Per key',`Total ÷ keys · cross-check: investor-supplied ฿${cl.key[0]}–${cl.key[1]}M per key — bottom-up ${keyVs(T.inv[0]/K/1e6,T.inv[1]/K/1e6,cl.key)}`,'฿'+(T.inv[0]/K/1e6).toFixed(1)+'M','฿'+(T.inv[1]/K/1e6).toFixed(1)+'M']]}
const COSTSRC='Sources: construction rates are the investor-supplied indicative ranges, cross-checked against Arcadis Construction Cost Handbook 2026 (Bangkok, Q4 2025); fees, contingency, premiums and FF&E are model assumptions. Each cost is counted once; no cost-per-key figure is added; land is excluded.';
function costTblHTML(T){return `<h4>Investment build-up · excl. land</h4>${tbl(['Item','Formula / basis','Low case','High case'],costRows(T),[2,3])}<p class="avnote">${COSTSRC}</p>`}
function x8(L){const T=L.T;if(!T)return sh(8,'Investment & break-even')+avConcl('Not applicable: no feasible development.');
  const O=T.ops,B=O.S.base,bud=AV.budget*1e6,gap=[bud-T.inv[1],bud-T.inv[0]],beRev=O.Fx/(1-O.v),m0=AS.mgmt[0]/100,m1=AS.mgmt[1]/100,rr=(AS.ffeRes+AS.tax)/100,cashRev=(1-m1)*O.Fx/((1-m1)*(1-O.v)-(m0+rr));
  const beO=[O.beOcc(O.S.opt.adr),O.beOcc(O.S.cons.adr)].map(v=>v*100),beA=[O.beAdr(O.S.opt.occ),O.beAdr(O.S.cons.occ)],pb=T.pb;
  const pbT=pb[0]==null?'not recovered':pb[1]==null?`${fmt(pb[0],0)}+ yrs`:rg(pb[0],pb[1],v=>fmt(v,0))+' yrs';
  return sh(8,'Investment & break-even')+`<h4>Investment</h4>`+kp([[rgB(T.inv[0],T.inv[1]),'Development investment','excl. land'],[`฿${fmt(T.inv[0]/T.K/1e6,1)}–${fmt(T.inv[1]/T.K/1e6,1)}M`,'Per key','excl. land'],[Bbn(bud),'Budget'],[gap[0]>=0?'+'+Bbn(gap[0]):gap[1]>=0?`+${Bbn(gap[1])} / −${Bbn(-gap[0])}`:'−'+Bbn(-gap[1]),gap[0]>=0?'Surplus':gap[1]>=0?'Surplus (low) / shortfall (high)':'Shortfall']])+
  `<h4>Operating break-even · GOP = 0</h4>`+kp([[Bm(O.Fx),'Fixed operating cost','per year'],[pct(O.v),'Variable cost','of revenue'],[`${fmt(beO[0],0)}–${fmt(beO[1],0)}%`,'Break-even occupancy'],[`฿${fmt(r100(beA[0]))}–${fmt(r100(beA[1]))}`,'Break-even ADR'],[Bm(beRev),'Break-even revenue','per year']])+
  `<h4>Investment recovery · cash flow after fees, FF&amp;E reserve, tax &amp; insurance</h4>`+kp([[Bm(cashRev),'Cash break-even revenue'],[Bm(B.ebitda),'Base cash flow','per year'],[pbT,'Payback range','base case, low–high cost'],[pct(B.ebitda/((T.inv[0]+T.inv[1])/2),1),'Cash yield','on mid investment']])+
  `<div class="avg2"><div><h4>Revenue vs operating cost</h4>${revCostSVG(T)}</div><div><h4>Scenario comparison</h4>${scenSVG(T)}</div></div>
  <div class="avg2"><div><h4>ADR × occupancy sensitivity</h4>${heatSVG(T)}</div><div><h4>Cumulative investment cash flow</h4>${cumSVG(T)}</div></div>
  ${avConcl(pb[0]==null?'Base-case cash flow does not recover the investment.':`Operations break even at ${fmt(O.beOcc(B.adr)*100,0)}% occupancy; the ${rgB(T.inv[0],T.inv[1])} investment is recovered in ${pbT} on base-case cash flow.`)}`;
}
/* ---------- 09 final ---------- */
function x9(L){const T=L.T,P=L.P;const res=!T?'FAIL':L.alt?'CONDITIONAL':T.res;
  return sh(9,'Final investment conclusion')+`<div class="avhero"><div><small>Verdict</small><b>${VERD[res][2]}</b><p>${T?`${T.cl.n} ${L.con.c.n.toLowerCase()} · ${rg(T.kRange[0],T.kRange[1])} keys · ${rgB(T.inv[0],T.inv[1])}`:esc(P.constraint)}</p></div>${vb(res)}</div>
  ${avConcl(res==='FAIL'?'Do not proceed on these inputs; change the site, budget or classification.':`Proceed to parcel survey, zoning and road confirmation, and an operator-backed study${T.conds&&T.conds.length?`; first resolve: ${T.conds.join('; ')}`:''}.`)}`;
}
/* ---------- shell: one continuous report ---------- */
initReport=function(){
  $('#avr').innerHTML=`<div class="avrh"><div><small>Personalised recommendation · preliminary feasibility screening</small><div id="avsum"></div></div></div>
  <section class="avs" id="av1"></section><section class="avs" id="av2"></section><section class="avs" id="av3"></section><section class="avs" id="av4"></section><section class="avs" id="av5"></section><section class="avs" id="av6"></section><section class="avs" id="av7"></section><section class="avs" id="av8"></section><section class="avs" id="av9"></section>
  <div id="avpark" hidden><div id="avMap1"></div></div>`;
};
renderReport=function(){
  const mp=$('#avMap1');if(mp)$('#avpark').appendChild(mp); // keep the live Leaflet map while sections re-render
  const L=runAdvisor();
  $('#avsum').innerHTML=`<b>${AV.zone} ${ZT[AV.zone]}</b> · ${fmt(AV.land)} m² · ${fmt(AV.front)} m frontage · FAR ${fmt(AS.far,2)} · ${roadTxt()} · budget ${budT()}`;
  $('#av1').innerHTML=x1(L);$('#av2').innerHTML=renum(sec1(L),2,'Location & market overview');$('#av3').innerHTML=x3(L);$('#av4').innerHTML=x4(L);$('#av5').innerHTML=x5(L);$('#av6').innerHTML=x6(L);
  $('#av7').innerHTML=L.T?renum(sec5(L),7,'Operating performance'):sh(7,'Operating performance')+avConcl('Not applicable.');$('#av8').innerHTML=x8(L);$('#av9').innerHTML=x9(L);
  $('#avMap1slot').appendChild($('#avMap1'));
  S.pos=Object.assign(S.pos||{x:'keys',cls:'all',log:false},{zones:[AV.zone]});$('#avMap2').innerHTML=`<div id="posbox">${posHTML()}</div>`;bindPos();
  $$('#avr [data-h]').forEach(r=>r.onclick=()=>openHotel(+r.dataset.h));
  if(MAP)setTimeout(()=>{MAP.invalidateSize();focusZone(AV.zone)},150);
};
go=function(){};
