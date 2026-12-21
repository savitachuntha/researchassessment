/* ===== 24 · single calculation source: one budget-status rule, one per-key benchmark rule, validated inputs, live recalculation, maximum compliant development ===== */
/* per-key benchmark: the whole bottom-up range (฿M per key, excl. land) against the investor-supplied cross-check range */
function keyVs(lo,hi,key){const a=key[0],b=key[1];
  if(lo>=a*.95&&hi<=b*1.05)return'is within the cross-check range';
  if(lo>b*1.05)return'is above the cross-check range (the cost model is the more conservative)';
  if(hi<a*.95)return'is below the cross-check range';
  return hi>b*1.05&&lo<a*.95?'is wider than the cross-check range':hi>b*1.05?'reaches above the upper end of the cross-check range':'starts below the lower end of the cross-check range'}
function keyBenchTxt(T){return T&&T.inv&&T.K?`฿${fmt(T.inv[0]/T.K/1e6,1)}–${fmt(T.inv[1]/T.K/1e6,1)}M per key ${keyVs(T.inv[0]/T.K/1e6,T.inv[1]/T.K/1e6,T.cl.key)} (฿${T.cl.key[0]}–${T.cl.key[1]}M)`:'—'}
/* no budget entered: budget feasibility is Not Assessed everywhere, never approved */
const NA_TXT='Not assessed — no budget entered';
function markNA(L){if(!L||AV.bset)return L;const f=t=>{if(!t)return;t.dim=t.dim||{};t.dim.bud='—';t.budTxt=NA_TXT;t.short=0};f(L.T);(L.tests||[]).forEach(f);if(L.T)L.T.budNA=true;return L}
/* maximum compliant development: reported before a site is rejected */
function maxDev(L){try{const P=L.P;if(!P)return null;const g=Math.round(P.gHi/100)*100,gpk=Math.min(...CL7.map(c=>c.gpk[0])),k=Math.max(0,Math.floor(Math.min(P.gHi/gpk,P.hi.roomNet?P.hi.roomNet/Math.min(...CL7.map(c=>(c.rsz&&c.rsz.avg)||28)):1e9)));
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
