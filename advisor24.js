/* ===== 24 · single calculation source: one budget-status rule, one per-key benchmark rule, validated inputs, live recalculation, maximum compliant development ===== */
/* per-key benchmark: the whole bottom-up range (฿M per key, excl. land) against the investor-supplied cross-check range */
function keyVs(lo,hi,key){const a=key[0],b=key[1];
  if(lo>=a&&hi<=b)return'is within the benchmark range';
  if(lo>b)return'is above the benchmark range';
  if(hi<a)return'is below the benchmark range';
  return hi>b&&lo<a?'spans the whole benchmark range':hi>b?'reaches above the upper end of the benchmark range':'starts below the lower end of the benchmark range'}
/* programme GFA per key against the class planning assumption */
function gpkState(t){const per=t.iv[1].gfa/t.K,a=t.cl.gpk[0],b=t.cl.gpk[1];return{per,a,b,st:per<a?'below':per>b?'above':'within'}}
function gpkTxt(t){const g=gpkState(t);return `Facility-programme GFA ${fmt(Math.round(t.iv[1].gfa))} m² for ${fmt(t.K)} keys = ${fmt(Math.round(g.per))} m² per key all-in (rooms, facilities, circulation, back-of-house). ${t.cl.n} planning assumption ${g.a}–${g.b} m² per key: programme is ${g.st==='within'?'within it':g.st+' it'}`}
function keyBenchTxt(T){return T&&T.inv&&T.K?`฿${fmt(T.inv[0]/T.K/1e6,1)}–${fmt(T.inv[1]/T.K/1e6,1)}M per key ${keyVs(T.inv[0]/T.K/1e6,T.inv[1]/T.K/1e6,T.cl.key)} (฿${T.cl.key[0]}–${T.cl.key[1]}M)`:'—'}
/* no budget entered: budget feasibility is Not Assessed everywhere, never approved */
const NA_TXT='Not assessed — no viable scheme, so no budget is assumed';
VERD.REQ=['BUDGET REQUIRED','na','Budget required — recommendation withheld'];
/* cost per key above the benchmark is flagged as a condition */
function flagKey(t){if(!t||!t.inv||!t.K||!t.cl||!t.cl.key||t._kf)return;t._kf=1;const hi=t.inv[1]/t.K/1e6;if(hi>t.cl.key[1]){t.keyFlag=`Investment per key (up to ฿${fmt(hi,1)}M) exceeds the ${t.cl.n} benchmark of ฿${t.cl.key[0]}–${t.cl.key[1]}M`;t.conds=[...(t.conds||[]),t.keyFlag.charAt(0).toLowerCase()+t.keyFlag.slice(1)]}
  if(t.iv){const g=gpkState(t);if(g.st!=='within'){t.gpkFlag=`programme GFA of ${fmt(Math.round(g.per))} m² per key is ${g.st} the ${t.cl.n} planning assumption of ${g.a}–${g.b} m² per key (planning range only caps the key count; the investment uses the programme)`;t.conds=[...(t.conds||[]),t.gpkFlag]}}}
function markNA(L){if(L){flagKey(L.T);(L.tests||[]).forEach(flagKey)}if(!L||AV.bset)return L;const f=t=>{if(!t)return;t.dim=t.dim||{};t.dim.bud='—';t.budTxt=NA_TXT;t.short=0};f(L.T);(L.tests||[]).forEach(f);if(L.T&&L.verdict&&L.verdict!=='FAIL'&&!(L.gate&&L.gate.st==='FAIL')){L.noBud=true;L.verdictRaw=L.verdict;L.verdict='REQ'}return L}
/* maximum compliant development: reported before a site is rejected */
function maxDev(L){try{const P=L.P;if(!P)return null;const g=Math.round(P.gHi),gpk=Math.min(...CL7.map(c=>c.gpk[0])),k=Math.max(0,Math.floor(Math.min(P.gHi/gpk,P.hi.roomNet?P.hi.roomNet/Math.min(...CL7.map(c=>(c.rsz&&c.rsz.avg)||28)):1e9)));
  return{gfa:g,keys:k,h:P.hHi}}catch(e){return null}}
{const _r=runAdvisor;runAdvisor=function(){const L=_r.apply(this,arguments);markNA(L);
  if(L&&L.verdict==='FAIL'&&!L._md){L._md=1;const m=maxDev(L);if(m&&m.gfa>0){L.maxDev=m;L.limit=(L.limit||'')+` Maximum compliant development on this site: about ${fmt(m.gfa)} m² GFA${isFinite(m.h)&&m.h>0?` up to ${fmt(m.h,0)} m`:''} (roughly ${fmt(m.keys)} keys at the most compact class) — below the minimum scheme the selected class needs.`}}
  return L}}
/* input validation: negative or impossible inputs are rejected and outdated results are cleared */
function badInputs(){const e=[],v=id=>{const i=document.getElementById(id);return i&&i.value!==''?+i.value:null},chk=(id,lab,min,allow0)=>{const x=v(id);if(x==null)return;if(isNaN(x)||x<0||(!allow0&&x<=0)||x<min)e.push(`${lab} must be ${allow0?'0 or more':'a positive value'}${min>0?` (minimum ${min})`:''}.`)};
  chk('av_land','Land area',100);chk('av_front','Plot width',5);chk('av_depth','Plot depth',5);chk('av_far','Plot ratio (FAR)',0.1);chk('av_roadW','Road width',0,true);chk('av_rf','Road frontage',0,true);chk('av_budget','Budget',0,true);return e}
let _rt=0;
function revalidate(){const e=badInputs();let box=document.getElementById('av_err');if(!box){const q=document.getElementById('avq');if(q){box=document.createElement('div');box.id='av_err';box.className='avh err';box.hidden=true;box.setAttribute('role','alert');q.insertBefore(box,q.firstChild)}}const go=document.getElementById('av_go'),r=document.getElementById('avr');
  if(box){box.hidden=!e.length;box.innerHTML=e.map(esc).join('<br>')}
  if(go)go.disabled=!!e.length;
  document.querySelectorAll('#avq input[type=number]').forEach(i=>i.classList.toggle('bad',i.value!==''&&(isNaN(+i.value)||+i.value<0)));
  if(e.length){LAST=null;AV.stale=true;if(r&&AV.done)r.dataset.cleared='1';return false}
  if(r)delete r.dataset.cleared;
  return true}
function liveRecalc(ev){const t=ev&&ev.target;if(!t||!t.closest||!t.closest('#avq'))return;if(!revalidate())return;
  if(!AV.done)return;clearTimeout(_rt);_rt=setTimeout(()=>{if(badInputs().length)return;try{generate(false)}catch(e){console.error(e)}},350)}
document.addEventListener('input',liveRecalc);document.addEventListener('change',liveRecalc);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#avq [data-avz]'))setTimeout(()=>liveRecalc({target:document.querySelector('#avq')}),0)});

/* no budget entered: show the required investment range, withhold the final recommendation */
function reqTxt(L){const T=L.T;return T?`Required investment excl. land: ${rgB(T.inv[0],T.inv[1])} for ${rg(T.kRange[0],T.kRange[1])} keys (${T.cl.n}). Enter an investor budget to receive a final recommendation.`:''}
{const _b=bannerRH;bannerRH=function(L){if(!L.noBud)return _b(L);return `<small>Final investment recommendation</small><b>Budget required</b><span>${esc(reqTxt(L))}</span><em class="vp">${VERD.REQ[2]}</em><div class="rchips">${statusRow(L)}</div>`}}
{const _f=tFinal;tFinal=function(L){if(!L.noBud)return _f(L);return `<div class="fin"><span class="avv na">${VERD.REQ[2]}</span><p class="nogo">${esc(reqTxt(L))} Regulatory and market checks are shown independently; the budget check is not assessed.</p></div>`}}
/* dashboard budget card when no budget is entered */
{const _rr=renderReport;renderReport=function(){const r=_rr.apply(this,arguments);try{const L=LAST,s=document.querySelector('#dash .f3s[data-k="bud"]');
  if(s&&L&&L.noBud){const sp=s.querySelector('.csp');if(sp)sp.textContent='Not assessed';const na=s.querySelector('.f3na');if(na)na.textContent=`Not assessed — no assumed budget. Required investment excl. land: ${rgB(L.T.inv[0],L.T.inv[1])}.`}}catch(e){console.error(e)}return r}}

/* regulatory disclaimer: one text for dashboard and PDF */
var REGDISC='FAR bonuses, height restrictions and development capacity (GFA, floors and keys) are preliminary modelling assumptions, subject to parcel-specific verification with the BMA before any commitment.';
{const _rd=renderReport;renderReport=function(){const r=_rd.apply(this,arguments);try{const d=document.getElementById('dash');if(d&&!d.querySelector('.regdisc')){const n=document.createElement('div');n.className='regdisc';n.setAttribute('role','note');n.innerHTML='<b>Preliminary assumptions.</b> '+esc(REGDISC);const top=d.querySelector('.dtop');top?top.after(n):d.prepend(n)}}catch(e){console.error(e)}return r}}

/* one text for the achievable-GFA calculation: FAR area, legal-envelope capacity, and the lower of the two */
function gfaCalc(P,f){const far=AV.bonus?f.theo1:f.theo0,env=P.gEnv?P.gEnv[1]:P.gHi;return `FAR area ${fmt(AV.land)} m² × ${fmt(f.base,2)}${AV.bonus?' × 1.20':''} = ${fmt(far)} m² · legal envelope ${fmt(Math.round(env))} m² (${pct(env/far)}) → ${P.gHi<far-1?'limited by the envelope':'limited by the FAR area'}`}

/* the three GFA figures, one source for dashboard and PDF */
function gfa3(L){const P=L.P,F=L.fp;return{far:P.theo,env:Math.round(P.envCap!=null?P.envCap:P.gHi),prog:F&&F.gm?Math.round(F.gm):null,lim:P.gHi}}
function gfa3Txt(L){const g=gfa3(L);return `Maximum FAR-permitted GFA ${fmt(Math.round(g.far))} m² · building envelope capacity ${fmt(g.env)} m² (${pct(g.env/g.far)} of FAR GFA)${g.prog!=null?` · proposed programme GFA ${fmt(g.prog)} m² (${pct(g.prog/g.far)} of FAR GFA)`:''}`}
