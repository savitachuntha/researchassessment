/* ===== advisor21: Market feasibility (demand, positioning, supply gaps, future supply) separate from Data confidence ===== */
function marketEvidence(t){const z=AV.zone,cl=t.cl,m=cl.m,A=t.adr,exAll=exist(HS).filter(h=>h.zone===z),ex=exAll.filter(h=>h.mclass===m),zoneKeys=sum(exAll.map(h=>h.keys||0)),exK=sum(ex.map(h=>h.keys||0)),
  ci=CLASSES.indexOf(m),adj=exAll.filter(h=>Math.abs(CLASSES.indexOf(h.mclass)-ci)===1),pipe=HS.filter(h=>h.zone===z&&h.mclass===m&&!isEx(h)&&pipeOK(h)),pK=sum(pipe.map(h=>h.keys||0)),zonePriced=ex.filter(h=>h.adr!=null).length,share=zoneKeys?exK/zoneKeys:0,sg=[];
  /* data confidence: how much evidence sits behind the ADR benchmark — it never changes the market status */
  const Q=A.q||{lvl:'Low',score:0,parts:{}},lvl=Q.lvl,cw=A.sc==='zone'?`${A.n} same-class hotel${A.n===1?'':'s'} in ${z} · data-quality score ${Q.score}/100 (coverage ${Q.parts.coverage}/40, evidence type ${Q.parts.evidence}/30, spread ${Q.parts.dispersion}/20, class match ${Q.parts.match}/10)`:`No priced ${m} hotel in ${z}: ADR proxied from ${A.n} ${A.srcCls} hotel${A.n===1?'':'s'} in ${z}, scaled ×${fmt(A.adjF,2)} by citywide class medians · data-quality score ${Q.score}/100`;
  /* market signals: demand, competitive positioning, supply gap, future supply */
  const dep=ex.length+adj.length;
  sg.push({k:'Demand',s:dep>=4?'good':dep>=2?'ok':'weak',t:`${ex.length} ${m} + ${adj.length} adjacent-class hotel${adj.length===1?'':'s'} already trade in ${z}`});
  sg.push({k:'Positioning',s:exK===0?'ok':share>.5?'weak':share<=.35?'good':'ok',t:exK===0?`No existing ${m} supply in ${z} — positioning unproven`:`${m} is ${pct(share)} of ${z} keys (${fmt(exK)} of ${fmt(zoneKeys)})${share>.5?' — crowded':''}`});
  sg.push({k:'Supply gap',s:(exK===0&&adj.length>=2)||(ex.length>0&&ex.length<=2)?'good':'ok',t:exK===0?(adj.length>=2?`No ${m} supply while adjacent classes trade — open gap`:`No ${m} supply and little adjacent demand`):ex.length<=2?`Thin ${m} supply (${ex.length} hotel${ex.length===1?'':'s'})`:`${ex.length} ${m} hotels already serve the zone`});
  sg.push({k:'Future supply',s:pK===0?'good':(exK>0&&pK/exK>=PIPE_SHARE)?'weak':'ok',t:pK===0?`No identified ${m} pipeline in ${z}`:exK>0?`Pipeline adds ${fmt(pK)} keys — ${pct(pK/exK)} of existing ${m} supply`:`${fmt(pK)} pipeline keys would be the first ${m} supply`});
  const w=sg.filter(x=>x.s==='weak').length,g=sg.filter(x=>x.s==='good').length;let st,why=[];
  if(A.n<1){st='FAIL';why.push(`No priced hotel of any class in ${z} — an ADR cannot be set`)}
  else if(cl.ultra&&A.med<ULT){st='FAIL';t.ultraNo=true;why.push(`Evidence does not support Ultra-Luxury rates in ${z}: the best available ADR benchmark is ฿${fmt(r100(A.med))}, below the ฿${fmt(ULT)} Ultra-Luxury threshold (${A.sc==='zone'?A.n+' same-zone hotel'+(A.n===1?'':'s'):'proxy scaled from '+A.n+' '+A.srcCls+' hotel'+(A.n===1?'':'s')+' — not comparable evidence'})`)}
  else if(t.ops&&!(t.ops.S.base.ebitda>0)){st='FAIL';why.push(`At the comparable median ADR ฿${fmt(r100(A.med))} and ${AS.occ[1]}% occupancy, revenue does not cover operating costs, fees and reserves`)}
  else{st=(w>=2||(w===1&&g===0))?'CONDITIONAL':'PASS';sg.filter(x=>x.s==='weak').forEach(x=>why.push(`${x.k}: ${x.t}`));if(st==='PASS')why.push(`Demand, positioning, supply gap and future supply support ${m} in ${z}${pK?`; pipeline ${fmt(pK)} keys (${pct(exK?pK/exK:0)} of supply)`:'; no same-class pipeline'}`)}
  return{st,why,sig:sg,conf:{lvl,why:cw,score:Q.score,parts:Q.parts},n:A.n,sc:A.sc,p25:A.p25,med:A.med,p75:A.p75,zoneHotels:ex.length,zonePriced,exK,pK}}
const DCC={High:'ok',Adequate:'ok',Limited:'warn',Low:'bad'};
const dcChip=M=>M&&M.conf?`<span class="dcf ${DCC[M.conf.lvl]}" title="${esc(M.conf.why)}"><i></i>Data confidence · ${M.conf.lvl}</span>`:'';
const sigHTML=M=>M&&M.sig?`<div class="mksg">${M.sig.map(x=>`<div class="${x.s}"><i></i><b>${x.k}</b><span>${esc(x.t)}</span></div>`).join('')}<div class="dcn">${dcChip(M)}<span>${esc(M.conf.why)}${M.conf.lvl==='High'||M.conf.lvl==='Adequate'?'':' — benchmark only, treat the ADR range as indicative'}</span></div></div>`:'';
{const _f=f3sec;f3sec=function(n,title,k,st,body,fx,extra=''){if(k==='mkt'&&typeof F3CUR!=='undefined'&&F3CUR&&F3CUR.mkt&&st){body+=`<div class="f3dc">${dcChip(F3CUR.mkt)}</div>`;extra=sigHTML(F3CUR.mkt)+extra}return _f(n,title,k,st,body,fx,extra)}}
{const _f3=f3;f3=function(L){const h=_f3(L),t=evalClass(L);return t&&t.mkt&&!(L.gate&&L.gate.st==='FAIL')?h.replace('<em class="f3v',dcChip(t.mkt)+'<em class="f3v'):h}}
/* clickable ADR rows → hotel profile */
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.adrw [data-h]');if(!h)return;e.stopPropagation();e.preventDefault();openHotel(+h.dataset.h)},true);
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.matches&&e.target.matches('.adrw [data-h]')){e.preventDefault();openHotel(+e.target.dataset.h)}});
