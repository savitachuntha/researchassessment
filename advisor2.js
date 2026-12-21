'use strict';
/* ===== Advisor report (right panel), methodology tab and app shell ===== */
const VERD={PASS:['PASS','ok','Preliminarily feasible'],CONDITIONAL:['CONDITIONAL','warn','Feasible with conditions'],FAIL:['FAIL','bad','Not recommended']};
const vb=r=>`<span class="avv ${VERD[r][1]}">${VERD[r][0]}</span>`;
const sh=(n,t)=>`<div class="avsh"><span>0${n}</span><h2>${t}</h2></div>`;
const kp=a=>`<div class="avk">${a.filter(Boolean).map(([v,l,s])=>`<div><b>${v}</b><small>${l}</small>${s?`<i>${s}</i>`:''}</div>`).join('')}</div>`;
const ins=a=>`<ul class="avi">${a.filter(Boolean).slice(0,3).map(x=>`<li>${bold(x)}</li>`).join('')}</ul>`;
const BN=/(฿[\d,.]+(?:[–-][\d,.]+)?(?:bn|M)?|[\d,.]+(?:[–-][\d,.]+)?\s?(?:%|m²|keys|years|storeys|m\b))/g;
const bold=t=>String(t).split(/(<[^>]+>)/).map(x=>x.startsWith('<')?x:x.replace(BN,'<b>$1</b>')).join('');
const avConcl=t=>`<p class="avc">${bold(t)}</p>`;
const words=(s,n=5)=>String(s||'').split(/[,;]|\band\b/).map(x=>x.trim()).filter(x=>x&&x.length<48).slice(0,n);
const chips=a=>a.map(x=>`<span class="avchip">${esc(x)}</span>`).join('');
const AVKC={Reported:'#2F6B4F',Implied:'#6FA58A',Estimated:'#8FA6C4',Forecast:'#C0392B'};
/* ---------- 01 location & market ---------- */
function sec1(L){
  const z=AV.zone,P=D.zoneProfile,hz=exist(HS).filter(h=>h.zone===z),a=nn(hz.map(h=>h.adr)),lo=quant(a,.25),hi=quant(a,.75);
  const seg=segStats(hz).sort((x,y)=>y.u-x.u).slice(0,3).map(s=>`${s.s} ${pct(s.u/Math.max(1,hz.length))}`);
  return sh(1,'Location & market')+`<div class="avimg" style="background-image:url(${ZBAN[z].img});background-position:${ZBAN[z].pos}"><div><span style="background:${ZC[z]}">${z}</span><h3>${ZT[z]}</h3><p>${esc(P['Unique identity'][z])}</p></div></div>
  ${kp([[`฿${fmt(r100(lo))}–${fmt(r100(hi))}`,'Zone ADR range','P25–P75, '+a.length+' existing hotels'],['68–76%','Occupancy range','Citywide assumption, not zone-specific'],[`฿${fmt(r100(lo*.73))}–${fmt(r100(hi*.76))}`,'RevPAR range','ADR × occupancy'],[hz.length,'Existing hotels',fmt(sum(nn(hz.map(h=>h.keys))))+' known keys']])}
  <div class="avtags"><div><small>Accessibility</small>${chips(words(P['Accessibility'][z],4))}</div><div><small>Demand generators</small>${chips(words(P['Major attractions'][z],5))}</div><div><small>Competitor positioning</small>${chips(seg)}</div>${words(P['Future attractions'][z],4).filter(w=>/[A-Za-z]/.test(w)).length?`<div><small>Future demand drivers</small>${chips(words(P['Future attractions'][z],4).filter(w=>/[A-Za-z]/.test(w)))}</div>`:''}</div>
  ${avConcl(`${ZT[z]} is a ${ZTAG[z].toLowerCase()} market where existing hotels price at ฿${fmt(r100(lo))}–${fmt(r100(hi))}; main demand: ${esc(String(P['Main demand'][z]).split(/[.;]/)[0])}.`)}`;
}
/* ---------- 02 competition ---------- */
function supplySVG(z){const hz=HS.filter(h=>h.zone===z),rows=CLASSES.map(c=>({c,e:sum(nn(exist(hz).filter(h=>h.mclass===c).map(h=>h.keys))),p:sum(nn(hz.filter(h=>!isEx(h)&&pipeOK(h)&&h.mclass===c).map(h=>h.keys)))}));
  const mx=Math.max(1,...rows.map(r=>r.e+r.p)),W=460,rh=28;
  return `<svg viewBox="0 0 ${W} ${rows.length*rh+34}" class="avsvg" role="img" aria-label="Existing and pipeline keys by class in ${z}">${rows.map((r,i)=>{const y=i*rh+6,x=120,w=W-170,we=r.e/mx*w,wp=r.p/mx*w;return `<text x="0" y="${y+13}" class="t">${r.c}</text><rect x="${x}" y="${y}" width="${we}" height="16" fill="#14213D"/><rect x="${x+we}" y="${y}" width="${wp}" height="16" fill="#C0392B"/><text x="${x+we+wp+6}" y="${y+13}" class="t">${r.e?fmt(r.e):'–'}${r.p?' +'+fmt(r.p):''}</text>`}).join('')}<g transform="translate(120,${rows.length*rh+16})"><rect width="10" height="10" fill="#14213D"/><text x="14" y="9" class="t">existing keys</text><rect x="110" width="10" height="10" fill="#C0392B"/><text x="124" y="9" class="t">identified pipeline</text></g></svg>`}
function adrSVG(A,base,range){
  const vals=A.c.map(h=>h.adr),pub=A.pub,all=[...vals,...pub,range[0],range[1]],lo=Math.min(...all)*.9,hi=Math.max(...all)*1.05,W=960,X=v=>30+(v-lo)/(hi-lo)*(W-60);
  const tick=[lo,(lo+hi)/2,hi].map(v=>`<text x="${X(v)}" y="104" class="t" text-anchor="middle">฿${fmt(r100(v))}</text>`).join('');
  return `<svg viewBox="0 0 ${W} 110" class="avsvg" role="img" aria-label="ADR benchmark range"><rect x="${X(range[0])}" y="22" width="${Math.max(2,X(range[1])-X(range[0]))}" height="40" fill="#C29A55" opacity=".25"/>
  <line x1="30" x2="${W-30}" y1="42" y2="42" stroke="#B9B09A"/>${A.c.map(h=>`<circle cx="${X(h.adr)}" cy="42" r="6" fill="${AVKC[adrKindOf(h)]}"><title>${esc(h.name)} · ${adrKindOf(h)} ADR ฿${fmt(h.adr)}</title></circle>`).join('')}
  ${A.c.filter(h=>h.price!=null).map(h=>`<rect x="${X(h.price)-4}" y="64" width="8" height="8" fill="none" stroke="#8C6A2F"><title>${esc(h.name)} · published nightly rate ฿${fmt(h.price)} (not ADR)</title></rect>`).join('')}
  <line x1="${X(A.med)}" x2="${X(A.med)}" y1="14" y2="70" stroke="#14213D" stroke-dasharray="3 2"/><text x="${X(A.med)}" y="11" class="t" text-anchor="middle">median ฿${fmt(r100(A.med))}</text>
  <line x1="${X(A.avg)}" x2="${X(A.avg)}" y1="30" y2="54" stroke="#6D8DB3"/><path d="M${X(base)-7},84 L${X(base)+7},84 L${X(base)},76 Z" fill="#B03A2E"/><text x="${X(base)}" y="94" class="t" text-anchor="middle">base ฿${fmt(base)}</text>${tick}</svg>
  <div class="avleg"><span><i style="background:#2F6B4F"></i>reported ADR</span><span><i style="background:#8FA6C4"></i>estimated ADR</span><span><i class="sq"></i>published nightly rate</span><span><i style="background:#6D8DB3;width:2px"></i>average</span><span><i style="background:#C29A55;opacity:.4"></i>recommended range</span><span><i style="background:#B03A2E"></i>base case</span></div>`;
}
function posSVG(z,T){const hz=exist(HS).filter(h=>h.zone===z&&h.adr!=null&&h.entry_room!=null),W=440,H=220,xs=[...hz.map(h=>h.entry_room),T.rsz.std],ys=[...hz.map(h=>h.adr),T.ops.S.base.adr];
  const x0=Math.min(...xs)*.85,x1=Math.max(...xs)*1.1,y0=0,y1=Math.max(...ys)*1.1,X=v=>40+(v-x0)/(x1-x0)*(W-60),Y=v=>H-26-(v-y0)/(y1-y0)*(H-40);
  return `<svg viewBox="0 0 ${W} ${H}" class="avsvg" role="img" aria-label="Entry room size versus ADR"><line x1="40" x2="${W-14}" y1="${H-26}" y2="${H-26}" stroke="#B9B09A"/><line x1="40" x2="40" y1="8" y2="${H-26}" stroke="#B9B09A"/>
  ${hz.map(h=>`<circle cx="${X(h.entry_room)}" cy="${Y(h.adr)}" r="${4+h.star}" fill="${CLC[h.mclass]==='#DDD6C8'?'#B8AE96':CLC[h.mclass]}" opacity=".8"><title>${esc(h.name)} · ${h.mclass} · ${h.entry_room} m² · ฿${fmt(h.adr)}</title></circle>`).join('')}
  <path d="M${X(T.rsz.std)},${Y(T.ops.S.base.adr)-11} l3.5,7 7.5,1 -5.5,5 1.5,7.5 -7,-3.5 -7,3.5 1.5,-7.5 -5.5,-5 7.5,-1z" fill="#B03A2E"/><text x="${X(T.rsz.std)+12}" y="${Y(T.ops.S.base.adr)+4}" class="t">proposed</text>
  <text x="${W-14}" y="${H-8}" class="t" text-anchor="end">entry room m²</text><text x="44" y="16" class="t">ADR ฿</text></svg>`}
function sec2(L){
  const z=AV.zone,T=L.T,s=zs(z),cl=T?T.cl:null,same=cl?exist(HS).filter(h=>h.zone===z&&h.mclass===cl.m).length:0;
  return sh(2,'Competitive landscape')+kp([[s.ex.length,'Existing hotels in '+z],[fmt(s.keys),'Confirmed keys'],[fmt(s.pipeKeys),'Pipeline keys','identified projects'],cl?[same,`${cl.m} hotels in ${z}`]:null]);
}
function sec2b(L){
  const z=AV.zone,T=L.T;if(!T)return '';const A=T.adr,base=T.ops.S.base.adr,range=[r100(A.p25),r100(A.p75)];
  const comp=A.c.slice().sort((x,y)=>(x.zone===z?0:1)-(y.zone===z?0:1)||y.adr-x.adr).slice(0,6);
  const opp=(()=>{const pk=s=>sum(nn(HS.filter(h=>h.zone===z&&!isEx(h)&&pipeOK(h)&&h.mclass===T.cl.m).map(h=>h.keys)));const n=exist(HS).filter(h=>h.zone===z&&h.mclass===T.cl.m).length;
    return `${n} existing ${T.cl.m} hotel${n===1?'':'s'} in ${z}${pk()?` and ${fmt(pk())} pipeline keys`:', no identified pipeline'}: a ${T.cl.n.toLowerCase()} hotel priced around ฿${fmt(base)} ${n<=2?'enters a thin segment':'must differentiate on product, not price'}.`})();
  return `<div class="avg2"><div><h4>Existing and future supply · ${z}</h4>${supplySVG(z)}</div><div><h4>Positioning · room size vs ADR</h4>${posSVG(z,T)}</div></div>
<!--SPLIT--><h4>ADR benchmarking · ${T.cl.n}</h4>${adrSVG(A,base,range)}
  ${kp([[`฿${fmt(r100(A.min))}–${fmt(r100(A.max))}`,'Comparable range','lowest to highest'],[`฿${fmt(r100(A.avg))}`,'Comparable average'],[`฿${fmt(r100(A.med))}`,'Median'],[`฿${fmt(range[0])}–${fmt(range[1])}`,'Recommended ADR range','25th–75th percentile'],[`฿${fmt(base)}`,'Base case']])}
  <p class="avh">${A.n} comparables · ${A.sc} · published rates are not ADR</p>
  <div class="tw free"><table class="avt"><thead><tr><th>Direct competitor</th><th>Zone</th><th>Class</th><th class="num">Keys</th><th class="num">ADR</th><th>ADR basis</th><th class="num">Published rate</th></tr></thead><tbody>${comp.map(h=>`<tr data-h="${h.id}"><td>${esc(h.name)}</td><td>${h.zone}</td><td>${h.mclass}</td><td class="num">${h.keys??'n/a'}</td><td class="num">฿${fmt(h.adr)}</td><td>${adrKindOf(h)}</td><td class="num">${h.price!=null?'฿'+fmt(h.price):'n/a'}</td></tr>`).join('')}</tbody></table></div>
  ${avConcl(opp)}`;
}
/* ---------- 03 physical ---------- */
function avPlanSVG(P){const E=P.hi,W=E.W,Dp=E.Dp,s=Math.min(420/W,300/Dp),pw=W*s,ph=Dp*s,ox=70,oy=34,yy=m=>oy+m*s,R=P.R;
  const band=(a,b,c)=>Dp>a?`<rect x="${ox}" y="${yy(a)}" width="${pw}" height="${(Math.min(b,Dp)-a)*s}" fill="${c}"/>`:'';
  return `<svg viewBox="0 0 ${ox+pw+170} ${oy+ph+40}" class="avsvg plan" role="img" aria-label="Site plan with riverside bands"><rect x="0" y="0" width="${ox+pw+170}" height="${oy-4}" fill="#6D8DB3" opacity=".35"/><text x="8" y="20" class="t">Chao Phraya River</text>
  ${band(0,6,'#E7C9C3')}${band(6,15,'#F1E5C8')}${band(15,45,'#E8EFE3')}${band(45,1e9,'#F4F1EA')}
  <rect x="${ox}" y="${oy}" width="${pw}" height="${ph}" fill="none" stroke="#14213D" stroke-width="1.5"/>
  ${E.blk.map(b=>`<rect x="${ox+(E.W-b.w)/2*s}" y="${yy(b.x0)}" width="${b.w*s}" height="${b.d*s}" fill="${b.kind==='tower'?'#14213D':'#6D8DB3'}" opacity="${b.kind==='tower'?.85:.7}"><title>${b.n}: ${fmt(b.w,0)} × ${fmt(b.d,0)} m, ${b.st} storeys</title></rect>`).join('')}
  ${[6,15,45].filter(m=>m<Dp).map(m=>`<line x1="${ox}" x2="${ox+pw+8}" y1="${yy(m)}" y2="${yy(m)}" stroke="#8A7F66" stroke-dasharray="3 3"/><text x="${ox+pw+12}" y="${yy(m)+4}" class="t">${m} m</text>`).join('')}
  <text x="${ox+pw+12}" y="${yy(Math.min(3,Dp/2))+4}" class="t">no build</text>${Dp>10?`<text x="${ox+pw+12}" y="${yy(Math.min(10.5,Dp))+4}" class="t">≤ 8 m high</text>`:''}${Dp>20?`<text x="${ox+pw+12}" y="${yy(Math.min(30,Dp))+4}" class="t">≤ 16 m high</text>`:''}${Dp>50?`<text x="${ox+pw+12}" y="${yy((45+Dp)/2)+4}" class="t">${E.tower?'tower zone':'≤ 23 m'}</text>`:''}
  <rect x="0" y="${oy+ph+6}" width="${ox+pw+170}" height="20" fill="#BDB6A6"/><text x="8" y="${oy+ph+20}" class="t">Public road · ${R.none?'no direct access':fmt(R.w,R.w%1?1:0)+' m'}</text>
  <text x="${ox-8}" y="${oy+ph/2}" class="t" text-anchor="end">${fmt(Dp,0)} m</text><text x="${ox+pw/2}" y="${oy-8}" class="t" text-anchor="middle" fill="#14213D">${fmt(W)} m frontage</text></svg>`}
function avSectionSVG(P){const E=P.hi,Dp=E.Dp,H=Math.max(26,E.h+6),W=600,s=(W-110)/Dp,vs=170/H,ox=60,gy=200,X=m=>ox+m*s,Y=h=>gy-h*vs,cap=E.tower?null:22.9;
  const env=[[6,Math.min(15,Dp),8],[15,Math.min(45,Dp),16],[45,Dp,cap||H]].filter(e=>e[1]>e[0]);
  return `<svg viewBox="0 0 ${W} 232" class="avsvg" role="img" aria-label="Site section with height limits"><rect x="0" y="${gy}" width="${ox}" height="18" fill="#6D8DB3" opacity=".5"/><text x="4" y="${gy-6}" class="t">River</text>
  <line x1="${ox}" x2="${X(Dp)}" y1="${gy}" y2="${gy}" stroke="#14213D"/>
  ${env.map(e=>`<path d="M${X(e[0])},${gy} V${Y(Math.min(e[2],H))} H${X(e[1])} V${gy}" fill="none" stroke="#B03A2E" stroke-dasharray="4 3"/>`).join('')}
  ${E.blk.map(b=>`<rect x="${X(b.x0)}" y="${Y(b.st*AS.f2f)}" width="${b.d*s}" height="${b.st*AS.f2f*vs}" fill="${b.kind==='tower'?'#14213D':'#6D8DB3'}" opacity=".8"/><text x="${X(b.x0)+b.d*s/2}" y="${Y(b.st*AS.f2f)-4}" class="t" text-anchor="middle">${b.st} fl · ${fmt(b.st*AS.f2f,0)} m</text>`).join('')}
  ${!E.tower?`<line x1="${X(Math.min(45,Dp))}" x2="${X(Dp)}" y1="${Y(23)}" y2="${Y(23)}" stroke="#8A7F66" stroke-dasharray="2 3"/><text x="${X(Dp)-2}" y="${Y(23)-4}" class="t" text-anchor="end">23 m high-rise threshold</text>`:''}
  <rect x="${X(Dp)}" y="${gy}" width="${W-X(Dp)}" height="18" fill="#BDB6A6"/><text x="${X(Dp)+4}" y="${gy-6}" class="t">Road</text>
  ${[6,15,45].filter(m=>m<Dp).map(m=>`<text x="${X(m)}" y="${gy+14}" class="t" text-anchor="middle">${m} m</text>`).join('')}<text x="${ox}" y="${gy+30}" class="t">— red dashed: maximum height envelope</text></svg>`}
function sec3(L){
  const P=L.P,R=P.R,b=P.bands;
  return sh(3,'Physical & regulatory feasibility')+kp([[fmt(AV.land)+' m²','Land area'],[fmt(AV.front)+' m','River frontage'],[fmt(P.Dp,1)+' m','Plot depth'],[fmt(Math.round(P.theo))+' m²','Max FAR-permitted GFA','land × FAR '+fmt(AS.far,2)],[P.fail?'0':`${fmt(Math.round(P.envCap??P.gHi))} m²`,'Building envelope capacity',P.fail?'':pct((P.envCap??P.gHi)/P.theo)+' of FAR GFA'],[P.fail?'—':rg(P.hLo,P.hHi,v=>fmt(v,0))+' m','Maximum height',P.fail?'':rg(P.sLo,P.sHi)+' storeys']])+
  `<div class="avmain"><small>Main constraint</small>${bold(P.constraint)}</div>
  <div class="avg2"><div><h4>Site plan</h4>${avPlanSVG(P)}</div><div><h4>Section</h4>${avSectionSVG(P)}
   <div class="avbands">${b.map(x=>`<span title="${esc(x.t)}"><b>${pct(x.sh)}</b>${x.l}<small>${x.t.split(' (')[0]}</small></span>`).join('')}</div></div></div>
  ${''&&ins([R.hr?`Road ≥ 10 m and ${fmt(AV.front)} m frontage allow a high-rise at the rear (MR 33 cl. 2).`:`No high-rise or extra-large building: MR 33 needs a public road ≥ 10 m wide and ≥ 12 m of frontage.`,`Waterfront 0–45 m is limited to low-rise pavilions; taller rooms sit towards the road.`,'Preliminary screening, not legal approval: riverbank height bands are partly verified and vary by stretch.'])}
  ${avConcl(P.fail?`FAIL: ${P.constraint}`:`${R.hr?'Road ≥ 10 m allows a rear tower (MR 33 cl. 2); ':'No high-rise: road below 10 m (MR 33 cl. 2); '}about ${fmt(Math.round(P.gHi))} m² can be built (${pct(P.gHi/P.theo)} of the theoretical area); ${P.hi.tower?'a rear tower carries most of it':'the scheme stays low- to mid-rise'}.`)}`;
}
/* ---------- 04 development ---------- */
function clsTable(L){const rows=(AV.cls.has('open')?L.tests:L.selT);
  return `<div class="tw free"><table class="avt"><thead><tr><th>Classification</th><th class="num">Room count</th><th class="num">Investment</th><th class="num">Budget shortfall</th><th>Result</th></tr></thead><tbody>${rows.map(t=>`<tr${L.T===t?' class="sel"':''}><td><b>${t.cl.n}</b><div class="avh">${esc(t.why)}</div></td><td class="num">${t.kRange?rg(t.kRange[0],t.kRange[1]):'—'}</td><td class="num">${t.inv?rgB(t.inv[0],t.inv[1]):'—'}</td><td class="num">${t.short>0?Bbn(t.short):'—'}</td><td>${vb(t.res)}</td></tr>`).join('')}</tbody></table></div>`}
function sec4(L){
  const T=L.T;let h=sh(4,'Development recommendation')+clsTable(L);
  if(!T)return h+avConcl('FAIL: no classification works on this site and budget; '+L.P.constraint);
  const C=L.con,pr=L.prog,gfa=[T.kRange[0]*T.cl.gpk[0],T.K*T.cl.gpk[1]],P=L.P,m0=massFor(P.lo,gfa[0]),m1=massFor(P.hi,gfa[1]),stR=rg(Math.min(m0.st,m1.st),Math.max(m0.st,m1.st)),hR=rg(Math.min(m0.h,m1.h),Math.max(m0.h,m1.h),v=>fmt(v,0));
  const note=L.alt?`<div class="avmain warn"><small>Selected classifications fail</small>Best alternative: <b>${T.cl.n}</b>.${(()=>{const b=L.selT.filter(t=>t.short>0).sort((a,b)=>a.short-b.short)[0];return b?` ${b.cl.n} would need about ${Bbn(b.short)} more.`:''})()}</div>`:'';
  const cols=['#14213D','#8FA6C4','#C29A55','#2F6B4F','#6FA58A','#B03A2E','#BDB6A6'];
  return h+'<!--SPLIT-->'+note+`<div class="avhero"><div><small>Recommended</small><b>${T.cl.n} · ${C.c.n}</b><p>${esc(C.c.tag.charAt(0).toUpperCase()+C.c.tag.slice(1))}, ${esc(String(D.zoneProfile['USP'][AV.zone]).split(/[.;]/)[0].toLowerCase())}.</p>${C.pref?`<p class="avh">Your concept preference (${C.pref.map(esc).join(', ')}) scored lower on zone positioning and scale.</p>`:''}</div>${vb(T.res)}</div>
  ${kp([[`${rg(T.kRange[0],T.kRange[1])}`,'Keys'],[`${fmt(Math.round(gfa[0]))}–${fmt(Math.round(gfa[1]))} m²`,'GFA used',pct(gfa[1]/P.theo)+' of theoretical'],[stR,'Storeys',hR+' m'],[`${T.rsz.lo}–${T.rsz.hi} m²`,'Standard room size',`suites ~${T.rsz.suite} m²`],[L.rv!=null?pct(L.rv/T.K):'n/a','River-view rooms',L.rv!=null?'≈ '+L.rv+' keys':''],[rgB(T.inv[0],T.inv[1]),'Investment','excl. land']])}
  <div class="avg2"><div><h4>Target customers</h4>${chips(C.segs.map(s=>s.g))}<h4>Room mix</h4><div class="tw free"><table class="avt sm"><tbody>${pr.rooms.map(r=>`<tr><td>${r.n}</td><td class="num">${r.k} keys</td><td class="num">${Math.round(r.sz)} m²</td></tr>`).join('')}</tbody></table></div>
</div>
   <div><h4>Facilities</h4>${L.fac.map(f=>`<span class="avchip" title="${esc(f[1])}">${f[0]}</span>`).join('')}<h4>Area programme · ${fmt(Math.round(pr.gfa))} m²</h4><div class="avstack">${pr.parts.map((p,i)=>`<span style="flex:${p.a};background:${cols[i]}" title="${p.n}: ${fmt(p.a)} m²"></span>`).join('')}</div>
   <div class="avleg">${pr.parts.map((p,i)=>`<span><i style="background:${cols[i]}"></i>${p.n} · ${fmt(Math.round(p.a))} m² (${pct(p.a/pr.gfa)})</span>`).join('')}</div></div></div>
  ${avConcl(`Build a ${T.cl.n.toLowerCase()} ${C.c.n.toLowerCase()} hotel of ${rg(T.kRange[0],T.kRange[1])} keys for ${C.segs.slice(0,2).map(s=>s.g).join(' and ')} guests, investing ${rgB(T.inv[0],T.inv[1])} excluding land.`)}`;
}
/* ---------- 05 operations ---------- */
function sec5(L){const T=L.T;if(!T)return '';const S_=T.ops.sc,B=T.ops.S.base,mx=Math.max(...S_.map(s=>s.tot));
  const row=(l,f,b)=>`<tr${b?' class="b"':''}><td>${l}</td>${S_.map(s=>`<td class="num${s.k==='base'?' hl':''}">${f(s)}</td>`).join('')}</tr>`;
  return sh(5,'Operating performance')+kp([[`฿${fmt(B.adr)}`,'ADR · base'],[B.occ+'%','Occupancy · base'],[`฿${fmt(r100(B.revpar))}`,'RevPAR · base'],[Bm(B.tot),'Total revenue · base'],[pct(B.m),'GOP margin · base']])+
  `<div class="avg2"><div class="tw free"><table class="avt"><thead><tr><th>${T.K} keys</th><th class="num">Conservative</th><th class="num hl">Base case</th><th class="num">Optimistic</th></tr></thead><tbody>
  ${row('ADR',s=>'฿'+fmt(s.adr))}${row('Occupancy',s=>s.occ+'%')}${row('RevPAR',s=>'฿'+fmt(r10(s.revpar)))}${row('Room revenue',s=>Bm(s.room))}${row('F&amp;B and ancillary',s=>Bm(s.fb+s.ot))}${row('Total revenue',s=>Bm(s.tot),1)}${row('GOP',s=>Bm(s.gop),1)}${row('GOP margin',s=>pct(s.m))}</tbody></table></div>
  <div><h4>Revenue breakdown</h4>${S_.map(s=>`<div class="avbar"><small>${{cons:'Conservative',base:'Base case',opt:'Optimistic'}[s.k]}</small><div><span style="width:${s.room/mx*100}%;background:#14213D"></span><span style="width:${s.fb/mx*100}%;background:#C29A55"></span><span style="width:${s.ot/mx*100}%;background:#8FA6C4"></span></div><em>${Bm(s.tot)}</em></div>`).join('')}<div class="avleg"><span><i style="background:#14213D"></i>rooms</span><span><i style="background:#C29A55"></i>F&amp;B</span><span><i style="background:#8FA6C4"></i>other</span></div></div></div>
  ${ins([`ADR = 25th / 50th / 75th percentile of comparables; occupancy ${AS.occ.join(' / ')}%; keys fixed at ${T.K}.`])}
  ${avConcl(`Base case: ${Bm(B.tot)} revenue a year and ${Bm(B.gop)} GOP (${pct(B.m)}), rising to ${Bm(T.ops.S.opt.gop)} if the hotel reaches the upper-quartile rate.`)}`;
}
/* ---------- 06 investment ---------- */
function beSVG(T){const O=T.ops,B=O.S.base,K=T.K,W=520,H=200,x0=30,x1=95,eb=oc=>{const tot=K*365*oc/100*B.adr*(1+O.a),gop=tot-O.Fx-O.v*tot;return gop-(AS.mgmt[0]/100*tot+AS.mgmt[1]/100*Math.max(0,gop))-(AS.ffeRes+AS.tax)/100*tot},gp=oc=>{const tot=K*365*oc/100*B.adr*(1+O.a);return tot-O.Fx-O.v*tot};
  const ys=[eb(x0),gp(x1)],y0=Math.min(...ys,0),y1=Math.max(...ys),X=v=>40+(v-x0)/(x1-x0)*(W-60),Y=v=>H-28-(v-y0)/(y1-y0)*(H-44),pts=f=>Array.from({length:14},(_,i)=>x0+i*5).map(o=>`${X(o)},${Y(f(o))}`).join(' ');
  const be=O.beOcc(B.adr)*100;
  return `<svg viewBox="0 0 ${W} ${H}" class="avsvg" role="img" aria-label="Break-even chart"><line x1="40" x2="${W-20}" y1="${Y(0)}" y2="${Y(0)}" stroke="#8A7F66"/><polyline points="${pts(gp)}" fill="none" stroke="#14213D" stroke-width="2"/><polyline points="${pts(eb)}" fill="none" stroke="#C29A55" stroke-width="2"/>
  ${be>x0&&be<x1?`<circle cx="${X(be)}" cy="${Y(0)}" r="5" fill="#B03A2E"/><text x="${X(be)}" y="${Y(0)+16}" class="t" text-anchor="middle">GOP break-even ${fmt(be,0)}%</text>`:''}
  ${T.ops.sc.map((s,i)=>`<line x1="${X(s.occ)}" x2="${X(s.occ)}" y1="${14+i*12}" y2="${H-28}" stroke="#B9B09A" stroke-dasharray="2 3"/><text x="${X(s.occ)+3}" y="${12+i*12}" class="t">${['cons.','base','opt.'][i]} ${s.occ}%</text>`).join('')}
  ${[30,50,70,90].map(o=>`<text x="${X(o)}" y="${H-10}" class="t" text-anchor="middle">${o}%</text>`).join('')}</svg>
  <div class="avleg"><span>x: occupancy at base ADR</span><span><i style="background:#14213D"></i>GOP</span><span><i style="background:#C29A55"></i>cash flow after fees, FF&amp;E reserve, tax &amp; insurance</span></div>`}
function sec6(L){const T=L.T;if(!T)return '';const O=T.ops,B=O.S.base,bud=AV.budget*1e6,rem=[bud-T.inv[1],bud-T.inv[0]];
  const beO=[O.beOcc(O.S.opt.adr),O.beOcc(O.S.cons.adr)].map(v=>v*100),beA=[O.beAdr(O.S.opt.occ),O.beAdr(O.S.cons.occ)],pb=T.pb;
  const pbT=pb[0]==null?'not recovered':pb[1]==null?`${fmt(pb[0],0)}+ years`:`${fmt(pb[0],0)}–${fmt(pb[1],0)} years`;
  return sh(6,'Investment & break-even')+kp([[Bbn(bud),'Available budget','excl. land'],[rgB(T.inv[0],T.inv[1]),'Development investment'],[`฿${fmt(T.inv[0]/T.K/1e6,1)}–${fmt(T.inv[1]/T.K/1e6,1)}M`,'Per key','excl. land'],[rem[0]>=0?Bbn(rem[0])+'+':rem[1]>=0?`+${Bbn(rem[1]).replace('฿','฿')} / −${Bbn(-rem[0]).replace('฿','฿')}`:'−'+Bbn(-rem[1]),rem[0]>=0?'Remaining budget':rem[1]>=0?'Remaining (low cost) / shortfall (high cost)':'Funding shortfall'],[`${fmt(beO[0],0)}–${fmt(beO[1],0)}%`,'Break-even occupancy','GOP = 0'],[`฿${fmt(r100(beA[0]))}–${fmt(r100(beA[1]))}`,'Break-even ADR','GOP = 0'],[pbT,'Investment payback','pre-tax, pre-finance']])+
  `<div class="avg2"><div>${beSVG(T)}</div><div>${ins([`Break-even ${fmt(beO[0],0)}–${fmt(beO[1],0)}% occupancy vs the citywide 73–76% market reading (C&amp;W Q2 / Knight Frank 1H 2026).`,'Payback: base-case cash flow after fees, reserves, tax; excl. land and financing.'])}</div></div>
  ${avConcl(pb[0]==null?'Base-case cash flow does not recover the investment: not viable as modelled.':`Investment of ${rgB(T.inv[0],T.inv[1])} is recovered in ${pbT} on base-case cash flow${pb[1]!=null&&pb[1]<=15?', a commercially workable horizon':pb[1]!=null&&pb[1]<=20?', at the long end for hotels':', which is long for a hotel'}.`)}`;
}
/* ---------- 07 executive summary ---------- */
function sec7(L){const T=L.T,P=L.P;
  if(!T)return sh(7,'Executive summary')+`<div class="avhero"><div><small>Verdict</small><b>Not recommended</b><p>${P.constraint}</p></div>${vb('FAIL')}</div>`;
  const O=T.ops,B=O.S.base,res=L.alt?'CONDITIONAL':T.res;
  const why=[`<b>Site:</b> ${fmt(Math.round(P.gHi))} m² buildable supports ${rg(T.kRange[0],T.kRange[1])} keys; ${P.constraint.charAt(0).toLowerCase()+P.constraint.slice(1)}`,`<b>Market:</b> ${T.adr.n} ${T.cl.n.toLowerCase()} comparables price at ฿${fmt(r100(T.adr.p25))}–${fmt(r100(T.adr.p75))}; ${L.con.segs[0].g} is the leading competitor positioning in ${AV.zone}.`,`<b>Money:</b> ${rgB(T.inv[0],T.inv[1])} against a ${Bbn(AV.budget*1e6)} budget; break-even occupancy ${fmt(O.beOcc(B.adr)*100,0)}%.`];
  return sh(7,'Executive summary')+`<div class="avhero"><div><small>Development verdict</small><b>${VERD[res][2]}</b><p>${T.cl.n} · ${L.con.c.n} · ${L.con.segs.slice(0,2).map(s=>s.g).join(' + ')}</p></div>${vb(res)}</div>
  ${kp([[rg(T.kRange[0],T.kRange[1]),'Keys'],[rgB(T.inv[0],T.inv[1]),'Investment'],[`฿${fmt(O.S.cons.adr)}–${fmt(O.S.opt.adr)}`,'ADR'],[`${AS.occ[0]}–${AS.occ[2]}%`,'Occupancy'],[`${Bm(O.S.cons.tot)}–${Bm(O.S.opt.tot).replace('฿','')}`,'Annual revenue'],[pct(B.m),'GOP margin · base'],[fmt(O.beOcc(B.adr)*100,0)+'%','Break-even occupancy']])}
  <div class="avg2"><div class="avmain"><small>Main constraint</small>${P.constraint}</div><div class="avmain"><small>Main opportunity</small>${esc(String(D.zoneProfile['Hotel opportunity'][AV.zone]).split(/[.;]/)[0])}.</div></div>
  ${ins(why)}${avConcl(res==='FAIL'?'Do not proceed on these inputs.':`${VERD[res][2]}: proceed to parcel survey, zoning confirmation and an operator-backed feasibility study${T.conds?` — first resolve: ${T.conds.join('; ')}`:''}.`)}`;
}
/* ---------- report shell ---------- */
const PAGES=[['av1',1,'Location'],['av2',2,'Map 1 · hotel map'],['av2m',2,'Map 2 · positioning map'],['av2b',2,'Supply & positioning'],['av2c',2,'ADR benchmark'],['av3',3,'Site & regulation'],['av4a',4,'Classification test'],['av4b',4,'Recommendation'],['av5',5,'Operations'],['av6',6,'Investment'],['av7',7,'Summary']];
const STEPS=[[1,'Location'],[2,'Competition'],[3,'Feasibility'],[4,'Development'],[5,'Operations'],[6,'Investment'],[7,'Summary']];
let PG=0;
function initReport(){
  $('#avr').innerHTML=`<div class="avrh"><div><small>Personalised recommendation · preliminary screening</small><div id="avsum"></div></div><nav class="avsteps" id="avsteps"></nav></div>
  <div class="avpages"><section class="avp" id="av1"></section>
  <section class="avp" id="av2"><div class="avsh"><span>02</span><h2>Competitive landscape</h2></div><div class="avmapw"><div id="avMap1"></div></div></section>
  <section class="avp" id="av2m"><div class="avsh"><span>02</span><h2>Competitive positioning</h2></div><div class="avmapw"><div class="card" id="avMap2"></div></div></section>
  <section class="avp" id="av2b"></section><section class="avp" id="av2c"></section>
  <section class="avp" id="av3"></section><section class="avp" id="av4a"></section><section class="avp" id="av4b"></section><section class="avp" id="av5"></section><section class="avp" id="av6"></section><section class="avp" id="av7"></section></div>
  <div class="avpager"><button type="button" id="avprev">← Previous</button><span id="avpn"></span><button type="button" id="avnext">Next →</button></div>`;
  $('#avprev').onclick=()=>go(PG-1);$('#avnext').onclick=()=>go(PG+1);
  document.addEventListener('keydown',e=>{if($('#tab-adv').hidden||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==='ArrowRight')go(PG+1);if(e.key==='ArrowLeft')go(PG-1)});
}
function go(i){PG=Math.max(0,Math.min(PAGES.length-1,i));const id=PAGES[PG][0],st=PAGES[PG][1];
  PAGES.forEach(([p])=>$('#'+p).classList.toggle('on',p===id));
  $('#avsteps').innerHTML=STEPS.map(([n,l])=>{const subs=PAGES.map((p,k)=>[p,k]).filter(([p])=>p[1]===n);return `<button type="button" class="${n===st?'on':''}" data-go="${subs[0][1]}"><b>0${n}</b><span>${l}</span>${subs.length>1?`<i>${subs.map(([p,k])=>`<em class="${k===PG?'on':''}" data-go="${k}" title="${p[2]}"></em>`).join('')}</i>`:''}</button>`}).join('');
  $$('#avsteps [data-go]').forEach(b=>b.onclick=e=>{e.stopPropagation();go(+b.dataset.go)});
  $('#avpn').textContent=`${PAGES[PG][2]} · ${PG+1} / ${PAGES.length}`;$('#avprev').disabled=PG===0;$('#avnext').disabled=PG===PAGES.length-1;
  if(id==='av2'&&MAP)setTimeout(()=>{MAP.invalidateSize();focusZone(AV.zone)},60);
}
function renderReport(){
  const L=runAdvisor(),T=L.T;
  $('#avsum').innerHTML=`<b>${AV.zone} ${ZT[AV.zone]}</b> · ${fmt(AV.land)} m² · ${fmt(AV.front)} m frontage · ${roadTxt()} · budget ${budT()}`;
  const s2=sec2b(L).split('<!--SPLIT-->'),s4=sec4(L).split('<!--SPLIT-->');
  $('#av1').innerHTML=sec1(L);
  $('#av2b').innerHTML=sec2(L).replace('Competitive landscape','Supply &amp; positioning')+(s2[0]||'');$('#av2c').innerHTML=s2[1]?`<div class="avsh"><span>02</span><h2>ADR benchmarking</h2></div>${s2[1]}`:'<p class="avh">No recommendation to benchmark.</p>';
  S.pos=Object.assign(S.pos||{x:'keys',cls:'all',log:false},{zones:[AV.zone]});$('#avMap2').innerHTML=`<div id="posbox">${posHTML()}</div>`;bindPos();
  $('#av3').innerHTML=sec3(L);$('#av4a').innerHTML=s4[0];$('#av4b').innerHTML=s4[1]?`<div class="avsh"><span>04</span><h2>Recommended development</h2></div>${s4[1]}`:'<p class="avh">No viable development on these inputs.</p>';
  $('#av5').innerHTML=sec5(L)||'<p class="avh">Not applicable.</p>';$('#av6').innerHTML=sec6(L)||'<p class="avh">Not applicable.</p>';$('#av7').innerHTML=sec7(L);
  $$('#avr [data-h]').forEach(r=>r.onclick=()=>openHotel(+r.dataset.h));
  go(PG);
}
/* ---------- Research & Methodology: model assumptions (editable), regulations, formulas, sources ---------- */
function renderMethod(){
  const inp=(o,k,i,st)=>`<input type="number" class="avin" data-o="${o}" data-k="${k}" ${i!=null?`data-i="${i}"`:''} step="${st||1}" value="${i!=null?(o==='AS'?AS[k][i]:CL7[o][k][i]):(o==='AS'?AS[k]:CL7[o][k])}">`;
  const arc=c=>{const a=ARC[c.arc];return `฿${fmt(a[0]*ARCFX/1000,0)}k–${fmt(a[1]*ARCFX/1000,0)}k`};
  const flag=c=>{const a=ARC[c.arc].map(v=>v*ARCFX);return c.cost[1]<a[0]?'<span class="avv warn">below benchmark</span>':c.cost[0]>a[1]?'<span class="avv warn">above benchmark</span>':'<span class="avv ok">overlaps</span>'};
  const regs=(D.regs||[]).map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td><span class="avv ${/^Confirmed/.test(r[3])?'ok':'warn'}">${/^Confirmed/.test(r[3])?(/UNKNOWN/.test(r[3])?'Verified rule · site unknown':'Verified text'):'Partly verified'}</span><div class="avh">${esc(r[3])}</div></td><td>${String(r[4]||'').split('|').map(u=>u.trim()).filter(u=>/^https?:/.test(u)).map(u=>`<a href="${esc(u.split(' ')[0])}" target="_blank" rel="noopener">source</a>`).join(' ')}</td></tr>`).join('');
  $('#s09').innerHTML=secWrap('s09','M','model assumptions &amp; methodology','How the Development Advisor calculates. Edit any value; the recommendation updates.',
  `<div class="avlegend"><span class="avv ok">Verified / regulatory</span><span class="avv">Research benchmark</span><span class="avv warn">Modelling assumption</span></div>
  <h3>1 · Construction cost and classification assumptions</h3><p class="avh">Construction rates are indicative, investor-supplied ranges (not market quotations). Investment = construction area × cost/m² × (1 + waterfront + high-rise premium) × (1 + fees + contingency + pre-opening + other) + FF&amp;E/OS&amp;E per key. Excludes land. The construction rate covers building works only: it excludes land, professional fees, contingency, pre-opening and FF&amp;E / OS&amp;E. FF&amp;E and OS&amp;E are added once, per key; “Other development %” excludes FF&amp;E; the FF&amp;E reserve (% of revenue) is a post-opening operating reserve, not an initial cost.</p>
  <div class="tw scr"><table class="avt"><thead><tr><th>Class</th><th>Cost ฿/m² (low · high)</th><th>Arcadis Bangkok Q4 2025</th><th></th><th>FF&amp;E ฿M/key</th><th>GFA m²/key</th><th>Min keys</th><th>F&amp;B %</th><th>Other %</th><th>GOP % base</th></tr></thead><tbody>
  ${CL7.map((c,i)=>`<tr><td><b>${c.n}</b></td><td>${inp(i,'cost',0,1000)}${inp(i,'cost',1,1000)}</td><td class="num">${arc(c)}</td><td>${flag(c)}</td><td>${inp(i,'ffe',0,.05)}${inp(i,'ffe',1,.05)}</td><td>${inp(i,'gpk',0)}${inp(i,'gpk',1)}</td><td>${inp(i,'kmin')}</td><td>${inp(i,'fb')}</td><td>${inp(i,'oth')}</td><td>${inp(i,'gopm')}</td></tr>`).join('')}</tbody></table></div>
  <p class="avh">Benchmark: Arcadis Construction Cost Handbook 2026, “Construction costs for selected Asian cities”, Bangkok, USD/m² CFA at Q4 2025 levels, including preliminaries and excluding contingencies, converted at USD 1 = THB ${ARCFX} (3-star ${ARC['3'].join('–')}, 4/5-star ${ARC['45'].join('–')}, 5-star ${ARC['5'].join('–')} USD/m²). Whether FF&amp;E is included is not stated. <a href="${ARCURL}" target="_blank" rel="noopener">Source</a></p>
  <h3>2 · Site, finance and operating assumptions</h3><div class="avgrid">
  ${[['far','Plot ratio (FAR)',.1],['f2f','Floor-to-floor (m)',.1],['cfa','Construction ÷ FAR area',.01],['osr','OSR % (assumed)'],['open','Open space % of largest floor (MR 55 cl. 33)'],['wf','Waterfront premium %'],['hr','High-rise premium %'],['fees','Professional fees %'],['cont','Contingency %'],['pre','Pre-opening %'],['oth','Other development %'],['fixed','Fixed share of operating cost %'],['ffeRes','FF&E reserve % revenue'],['tax','Property tax & insurance % revenue']].map(([k,l,st])=>`<label><span>${l}</span>${inp('AS',k,null,st)}</label>`).join('')}
  <label><span>Occupancy cons / base / opt %</span>${inp('AS','occ',0)}${inp('AS','occ',1)}${inp('AS','occ',2)}</label><label><span>Management fee % rev · % GOP</span>${inp('AS','mgmt',0,.5)}${inp('AS','mgmt',1,.5)}</label><label><span>Ramp-up year 1 · 2 (% of stabilised)</span>${inp('AS','ramp',0)}${inp('AS','ramp',1)}</label><label><span>Room-floor efficiency single · double</span>${inp('AS','eff',0,.01)}${inp('AS','eff',1,.01)}</label></div>
  <h3>3 · Regulations applied</h3><div class="tw scr"><table class="avt"><thead><tr><th>Regulation</th><th>Requirement</th><th>Status</th><th>Link</th></tr></thead><tbody>${regs}
  <tr><td>Ministerial Regulation No. 55 (B.E. 2543), cl. 50 — openings near boundaries</td><td>Walls with openings ≥ 2 m from the boundary up to 9 m height; ≥ 3 m for 9–23 m</td><td><span class="avv warn">Secondary source</span></td><td><a href="https://www.sanook.com/women/229021/" target="_blank" rel="noopener">source</a></td></tr>
  <tr><td>Rattanakosin conservation area (Z2)</td><td>Height control around 16 m and ศ. conservation zoning (FAR 3–4) at many Z2 hotel plots</td><td><span class="avv warn">Applied as low case in Z2; verify parcel</span></td><td>Workbook zone comparison</td></tr>
  <tr><td>Road-side setback and road-width height rules (MR 55)</td><td>Not applied: clause text not verified in this study. A 3 m rear setback is assumed for low-rise and 6 m for high-rise</td><td><span class="avv warn">Assumption</span></td><td>—</td></tr>
  <tr><td>Flood protection and floor levels</td><td>Not modelled; confirm BMA flood-wall line and minimum floor level for the parcel</td><td><span class="avv warn">Not researched</span></td><td>—</td></tr></tbody></table></div>
  <h3>4 · How the advisor calculates</h3><ul class="rl">
  <li><b>Plot:</b> depth = land area ÷ river frontage; river at the front, road at the rear.</li>
  <li><b>Three GFA figures:</b> (1) <b>Maximum FAR-permitted GFA</b> = land area × FAR × 1.20 — the primary figure; (2) <b>building envelope capacity</b> — the floor area that the setbacks, riverside height bands, road-height plane and actual buildable floorplates can hold (no reduction factors); (3) <b>proposed programme GFA</b> — the facility programme that is designed and costed, always within the lower of (1) and (2). FAR area = land area × FAR${AV.bonus?' × 1.20':''} (${fmt(AV.land)} m² × ${fmt(AV.farIn??AS.far,2)}${AV.bonus?' × 1.20':''} = ${fmt(Math.round(AV.land*AS.far))} m²); the envelope (setbacks, riverside height bands, road-height plane) can cap it lower. The +20% FAR bonus (Bangkok Comprehensive Plan B.E. 2556, public-benefit measures) is <b>included as an assumption</b> in the achievable GFA; it is not automatic, and eligibility for the parcel must be confirmed with the BMA. Without it, GFA, keys and investment would be about 17% lower.</li>
  <li><b>GFA per key:</b> the class planning range (e.g. Luxury 120–160 m² per key) only caps the number of keys that the achievable GFA can hold (GFA ÷ low end). The investment is calculated from the facility programme actually proposed (rooms, facilities, circulation, back-of-house), so the programme's all-in GFA per key can fall inside, below or above the planning range; any difference is reported as a condition in the results.</li>
  <li><b>Envelope:</b> 0–6 m no building; 6–15 m pavilion ≤ 8 m (2 floors); 15–45 m block ≤ 16 m (4 floors); beyond 45 m a tower if the road is ≥ 10 m wide with ≥ 12 m frontage on it (6 m setbacks and fire lanes), otherwise a block under 23 m and under 10,000 m² total floor area. Every block and terrace is also capped by the road-height plane (height ≤ 2 × distance to the far road edge, BMA cl. 49) at its own road face; bands are terraced where that plane binds. Side setbacks follow each block's height: 2 m (≤ 9 m), 3 m (9–23 m), 6 m (high-rise). Road setback per BMA cl. 50. Open space and FAR then cap the floor area. Z2 low case applies a 16 m heritage cap.</li>
  <li><b>Room capacity:</b> the lower of GFA ÷ GFA per key and room-capable floor area (blocks ≥ 11 m deep and ≥ 12 m wide × room-floor efficiency) ÷ average room size.</li>
  <li><b>Recommended keys:</b> mid-point of the physical range, capped by the 75th-percentile key count of existing hotels in the class; never below the class minimum. Keys, GFA and the investment range are fixed before the budget is applied: the budget is then tested against that range (below the low case = Budget FAIL and the recommendation stops; between low and high = conditional; at or above the high case = PASS) and never reduces keys, GFA or construction cost.</li>
  <li><b>Result:</b> FAIL if the site cannot reach the class minimum, the budget cannot fund the minimum scheme, no priced comparable exists in any zone, or base-case cash flow is negative. CONDITIONAL if the budget covers only the low cost case, access or heritage needs verification, or payback at mid-range cost exceeds 20 years. The number of comparables is never a pass/fail test.</li>
  <li><b>Market feasibility:</b> judged on four signals — demand evidence (same- and adjacent-class hotels trading in the zone), competitive positioning (share of zone keys, crowding), supply gap (thin or absent same-class supply) and future supply (identified pipeline vs existing same-class keys; ≥ 25% is a weak signal). PASS unless two signals are weak, or one is weak with no offsetting strength; FAIL only if no ADR can be set or the base case cannot cover operating costs.</li>
  <li><b>Data confidence</b> is reported separately from market feasibility (a 0–100 data-quality score: coverage of same-class same-zone hotels 40, evidence type — reported vs implied vs estimated ADR — 30, spread of the ADRs 20, class match 10; High ≥ 70, Adequate 50–69, Limited 30–49, Low < 30; a class-adjusted proxy scores at most 45). It qualifies how far the ADR range can be trusted; it never changes the market status.</li>
  <li><b>Recommended class:</b> among passing classes, the highest base-case cash-flow yield on investment (zone comparables weighted ×1.1), not the most expensive affordable class.</li>
  <li><b>ADR:</b> comparables are existing, priced hotels of the same class in the selected zone. With 3 or more they are the <b>primary</b> comparables and nothing else is used. With 2 or fewer they stay primary and other priced hotels in the same zone are added as <b>secondary</b> comparables, nearest classification first; each secondary ADR is multiplied by the citywide median ADR of the target class ÷ the citywide median ADR of the hotel’s own class before the two groups are combined (Ultra-Luxury: the Ultra-Luxury hotels of other zones, moved to the target zone by a location index). The combined set is scored for data confidence; if it holds 3 or more comparables with an Adequate score (50+) the market status is not downgraded for a lack of same-class hotels, otherwise it is Conditional. Only if nothing is found in reach does a single-class proxy capped at 1.6 × the zone’s highest ADR apply. Conservative / base / optimistic = 25th / 50th / 75th percentile, rounded to ฿100; with fewer than 3 hotels the conservative and optimistic values use the workbook's own downside and upside ADR of those hotels (scaled by the class factor in a proxy), so Low / Median / High still differ without inventing data. Plot size never changes ADR.</li>
  <li><b>Investment (excl. land):</b> construction floor area × construction rate × (1 + waterfront / high-rise premium) × (1 + fees + contingency + pre-opening + other) + FF&amp;E and OS&amp;E per key. Construction floor area = GFA × construction ÷ FAR area ratio. Each cost is counted once.</li>
  <li><b>Operations:</b> room revenue = keys × 365 × occupancy × ADR; RevPAR = ADR × occupancy; total = rooms + F&amp;B + other. Operating cost = fixed (${AS.fixed}% of base-case cost) + variable share of revenue; GOP = revenue − operating cost.</li>
  <li><b>Break-even and payback:</b> break-even occupancy and ADR set GOP to zero. Cash flow = GOP − management fees − FF&amp;E reserve − tax &amp; insurance; payback accumulates base-case cash flow with the ramp-up, undiscounted, pre-tax, pre-finance, excluding land.</li></ul>
  <h3>5 · Market evidence</h3><ul class="rl"><li>${MKT.occ}. Knight Frank 1H 2026 segment ADR: luxury ฿${fmt(MKT.seg.Luxury)}, upscale ฿${fmt(MKT.seg.Upscale)}, midscale ฿${fmt(MKT.seg.Midscale)}.</li><li>Zone ADRs come from the workbook’s adopted ADR: ${['Reported','Implied','Estimated'].map(k=>exist(HS).filter(h=>h.adr!=null&&adrKindOf(h)===k).length+' '+k.toLowerCase()).join(', ')}. Missing values are never treated as zero.</li><li>Brand and operator recommendations are not part of this advisor.</li></ul>`);
  $$('#s09 .avin').forEach(i=>i.onchange=()=>{const o=i.dataset.o,k=i.dataset.k,ix=i.dataset.i,v=+i.value;if(isNaN(v))return;const tgt=o==='AS'?AS:CL7[+o];if(ix!=null)tgt[k][+ix]=v;else tgt[k]=v;if(AV.done)generate(false)});
}
/* ---------- app shell ---------- */
function showTab(t){$$('.avtabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));$('#tab-adv').hidden=t!=='adv';$('#tab-res').hidden=t!=='res';window.scrollTo(0,0);if(MAP)setTimeout(()=>{MAP.invalidateSize();if(t==='adv')focusZone(AV.zone)},80)}
function initAdvisor(){
  const i=T3.findIndex(t=>t[0]==='pos');if(i>=0)T3.splice(i,1); // Map 2 lives in the advisor
  initReport();renderQ();
  const mw=$('#mapwrap');if(mw)$('#avMap1').appendChild(mw);
  const h=$('#s01 .sechead h2');if(h){h.textContent='hotel database';$('#s01 .sechead p').textContent='All 47 hotels; the maps are in the Development Advisor.'}
  $('#resnav').innerHTML=[['s10','Full report'],['s09','Model & assumptions'],['s01','Hotel database'],['s02','Location'],['s02d','Demand'],['s03','Competition'],['s04','Development potential'],['s05','Concept engine'],['s06','Zone comparison'],['s07','Data & sources'],['s08','Research workflow']].map(([id,l])=>`<a href="#${id}">${l}</a>`).join('');
  $$('.avtabs button').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
  renderMethod();generate(false);
}
window.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{try{initAdvisor()}catch(e){console.error(e);document.body.insertAdjacentHTML('afterbegin','<pre style="color:red;padding:20px">'+e.stack+'</pre>')}},0));
