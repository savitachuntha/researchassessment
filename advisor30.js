/* ===== 30 · "Why this recommendation?" — explains the class ranking (dashboard + PDF) =====
   The ranking pool is the unconstrained one (every class costed, none excluded for budget), so the explanation
   matches how the class was chosen; the assumed budget is set afterwards from the chosen class. */
const rankCmp=(a,b)=>Math.abs(a.cs-b.cs)<1&&(a.res==='PASS')!==(b.res==='PASS')?(a.res==='PASS'?-1:1):b.cs-a.cs;
const WHYL={pos:'a closer fit with the zone’s established tier',dem:'proven demand and price evidence',comp:'lower same-class competition',gap:'more room in the zone’s supply mix',site:'site fit',fin:'financial return (cash yield and payback)'};
function snapRank(L){if(!L||!L.tests)return null;const sup=zoneSupply(AV.zone),out={};
  L.tests.forEach(t=>{try{riskScore(t)}catch(e){}if(!t||!t.cl||t.cs==null)return;const S=sup[t.cl.m]||{n:0};
    out[t.cl.id]={id:t.cl.id,n:t.cl.n,res:t.res,cs:t.cs,parts:Object.assign({},t.csParts),y:t.yield,pb:t.pb?t.pb.slice():null,conf:t.csConf==null?1:t.csConf,nAdr:t.adr?t.adr.n:null,q:t.adr&&t.adr.q?t.adr.q.score:null,perKey:t.inv&&t.K?t.inv[1]/t.K/1e6:null,bench:t.cl.key,hotels:S.n,viable:t.res!=='FAIL'&&!!t.inv}});
  return out}
function applyRank(L,snap){const f=t=>{const s=t&&t.cl&&snap[t.cl.id];if(s){t.cs=s.cs;t.csParts=Object.assign({},s.parts)}};(L.tests||[]).forEach(f);f(L.T)}
function whyRec(L){const T=L&&L.T,S=L&&L.rank1;if(!T||!S||!S[T.cl.id])return null;
  const me=S[T.cl.id],pool=Object.values(S).filter(o=>o.viable).sort(rankCmp),m=pool.length,rank=pool.findIndex(o=>o.id===me.id)+1,R=pool.find(o=>o.id!==me.id),open=AV.cls.has('open');
  const P=v=>v!=null&&isFinite(v)?(v*100).toFixed(1)+'%':'n/a',Y=o=>o.pb&&o.pb[0]!=null?rg(o.pb[0],o.pb[1]??o.pb[0],v=>fmt(v,0))+' yrs':'not recovered',z=AV.zone;
  if(!R)return[`${me.n} is the only class that is feasible on this site in ${z}, so no ranking trade-off arises.`];
  const top=R.cs>me.cs?R:null,ref=top||R,mg=Math.abs(me.cs-ref.cs),near=mg<3;
  const d=Object.keys(CSW).map(k=>[k,CSW[k]*(me.parts[k]-ref.parts[k])*100]),adv=d.filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,2),trd=d.filter(x=>x[1]<=-1).sort((a,b)=>a[1]-b[1]).slice(0,2);
  const det=k=>k==='comp'?` (${me.hotels} existing ${me.n} hotel${me.hotels===1?'':'s'} in ${z} against ${ref.hotels} ${ref.n})`:'';
  const tb=me.cs<ref.cs,s1=open||rank===1?`${me.n} ranks first of the ${m} classes that are feasible without a budget cap in ${z}, scoring ${me.cs.toFixed(1)} against ${ref.n} at ${ref.cs.toFixed(1)}${near?' — a near tie'+(tb?', settled in its favour because it passes every gate while '+ref.n+' is conditional':''):''}.`
    :`You selected ${me.n}; of the ${m} classes that are feasible without a budget cap in ${z} it ranks ${rank} on the five-criteria score, and ${ref.n} ranks highest.`;
  const s2=adv.length?`It scores higher on ${adv.map(x=>WHYL[x[0]]+det(x[0])).join(' and ')}.`:`No single criterion clearly separates it from ${ref.n}.`;
  const yhi=ref.y!=null&&me.y!=null&&ref.y>me.y;
  const s3=trd.length||yhi?`The trade-off: ${ref.n} is stronger on ${[...new Set([...(yhi?['fin']:[]),...trd.map(x=>x[0])])].map(k=>k==='fin'?`financial return (cash yield ${P(ref.y)} vs ${P(me.y)}, payback ${Y(ref)} vs ${Y(me)})`:WHYL[k]).join(' and ')}, but financial return carries 30% of the score while competition and market gap together carry 30%${near?'; the margin is small, so a different weighting could reverse the order and both are viable':''}.`
    :`${ref.n} is not stronger on any criterion, so there is no return or site trade-off.`;
  const ev=[evidTxt(me),evidTxt(ref)].filter(Boolean).map(x=>x+'.');return[s1,s2,s3,...ev]}
function whyPair(L){const T=L&&L.T,S=L&&L.rank1;if(!T||!S||!S[T.cl.id])return null;const me=S[T.cl.id],pool=Object.values(S).filter(o=>o.viable).sort(rankCmp),R=pool.find(o=>o.id!==me.id);return R?{me,ref:R,pool,rank:pool.findIndex(o=>o.id===me.id)+1}:null}
const WHYS={pos:'zone positioning',dem:'demand evidence',comp:'lower competition',gap:'supply-mix room',site:'site fit',fin:'financial return'};
/* dashboard: key points only; the PDF carries the full explanation */
function whyShort(L){const w=whyPair(L);if(!w){const T=L&&L.T,S=L&&L.rank1;return T&&S&&S[T.cl.id]?[`<b>${esc(T.cl.n)}</b> is the only feasible class on this site — no ranking trade-off`]:null}const {me,ref,pool,rank}=w,open=AV.cls.has('open'),mg=Math.abs(me.cs-ref.cs),near=mg<3,P=v=>v!=null&&isFinite(v)?(v*100).toFixed(1)+'%':'n/a';
  const d=Object.keys(CSW).map(k=>[k,CSW[k]*(me.parts[k]-ref.parts[k])*100]),adv=d.filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,2),trd=d.filter(x=>x[1]<=-1).sort((a,b)=>a[1]-b[1]).slice(0,2);
  const out=[open||rank===1?`<b>${esc(me.n)}</b> ranks first: ${me.cs.toFixed(1)} vs ${esc(ref.n)} ${ref.cs.toFixed(1)}${near?(me.cs<ref.cs?' (near tie · passes every gate, '+esc(ref.n)+' is conditional)':' (near tie)'):''}`:`You selected <b>${esc(me.n)}</b>: rank ${rank} of ${pool.length}; best is ${esc(ref.n)}`];
  if(adv.length)out.push(`Leads on ${adv.map(x=>WHYS[x[0]]).join(', ')}`);
  const yhi=ref.y!=null&&me.y!=null&&ref.y>me.y;if(trd.length||yhi)out.push(`Trade-off: ${esc(ref.n)} stronger on ${[...new Set([...(yhi?['fin']:[]),...trd.map(x=>x[0])])].map(k=>WHYS[k]).join(', ')}${yhi?` (yield ${P(ref.y)} vs ${P(me.y)})`:''}`);
  {const sh=o=>{const above=o.perKey!=null&&o.bench&&o.perKey>o.bench[1]*1.02,p=[];if(o.conf<.85)p.push(`thin ADR data (${o.nAdr} comparable${o.nAdr===1?'':'s'}), score discounted`);if(above)p.push('investment per key above benchmark');return p.length?`${esc(o.n)} — ${p.join('; ')}`:null},e=[sh(me),sh(ref)].filter(Boolean);if(e.length)out.push('Evidence: '+e.join(' · '))}
  return out}
function whyTable(L){const w=whyPair(L);if(!w)return null;const {me,ref}=w,N={pos:'Zone positioning (tier fit)',dem:'Demand & price evidence',comp:'Competition (same class)',gap:'Market gap',site:'Site fit',fin:'Financial return'};
  return{head:['Criterion','Weight',me.n,ref.n],rows:[...Object.keys(CSW).map(k=>[N[k],Math.round(CSW[k]*100)+'%',Math.round(me.parts[k]*100)+'/100',Math.round(ref.parts[k]*100)+'/100']),['Composite score','100%',me.cs.toFixed(1),ref.cs.toFixed(1)]]}}
function evidTxt(o){const above=o.perKey!=null&&o.bench&&o.perKey>o.bench[1]*1.02;return o.conf<.85||above?`${o.n}: ${o.conf<.85?`ADR evidence is thin (${o.nAdr} priced comparable${o.nAdr===1?'':'s'}, confidence ${o.q}/100), so its demand and financial scores are discounted`:''}${o.conf<.85&&above?'; ':''}${above?`investment per key ฿${o.perKey.toFixed(1)}M is above the ฿${o.bench[0]}–${o.bench[1]}M benchmark, which lowers its financial score`:''}`:null}
function whyLines(L){return whyRec(L)||[]}
{const _rr=renderReport;renderReport=function(){const r=_rr.apply(this,arguments);try{const w=whyShort(LAST),d=document.querySelector('#dash .dtop');
  if(w&&d&&!document.querySelector('#dash .whyrec'))d.insertAdjacentHTML('afterend',`<div class="gdd whyrec top"><b>Why this recommendation?</b><ul>${w.map(x=>`<li>${x}</li>`).join('')}</ul><small>Weights: demand 20 · competition 10 · gap 10 · positioning 15 · site 15 · financial 30 (assumptions); thin ADR evidence discounts demand and financial. Full explanation in the PDF.</small></div>`)}catch(e){console.error(e)}return r}}

/* the 'strongest alternative' shown in tables and the report is the runner-up of the same unconstrained ranking */
{const _ru=runnerUp;runnerUp=function(L){const S=L&&L.rank1;if(S&&L.T&&S[L.T.cl.id]){const o=Object.values(S).filter(x=>x.viable&&x.id!==L.T.cl.id).sort(rankCmp)[0];if(o){const t=(L.tests||[]).find(x=>x.cl.id===o.id&&x.yield!=null&&x.inv);if(t)return t}}return _ru(L)}}
