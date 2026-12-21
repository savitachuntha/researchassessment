/* ===== advisor18: estimated investment range (budget-independent) vs recommended budget ===== */
{const _cr=calcRanges;calcRanges=function(){const s=AV.budget;AV.budget=1e7;try{return _cr()}finally{AV.budget=s}}}
{const _tc=testClass;testClass=function(cl,P){const o=_tc(cl,P);if(o&&o.inv&&o.inv[1]!=null&&o.inv[1]>0)o.inv=[o.inv[0],Math.ceil(o.inv[1]/1e6-1e-9)*1e6];return o}}
function simRun(B){const s=AV.budget,l=LAST,sb=AV.bset;AV.budget=B;AV.bset=true;try{return runAdvisor()}finally{AV.budget=s;LAST=l;AV.bset=sb}}
/* minimum budget (฿M, rounded up) at which the Budget dimension of the recommended class is PASS */
/* does this class reach Budget PASS with a funded, minimum-size-or-larger scheme at budget B (฿M)? Class is forced so an open-mode re-ranking cannot hide the answer */
function passAt(B,cid){const sc=AV.cls;AV.cls=new Set([cid]);try{const s=simRun(B),t=s&&s.T;return t&&t.res!=='FAIL'&&t.cl.id===cid&&t.dim&&t.dim.bud==='PASS'&&B*1e6>=t.inv[1]&&t.K>=t.cl.kmin?t:null}finally{AV.cls=sc}}
/* minimum budget (฿M, rounded up) at which the class gets Budget PASS: the smallest funded scheme (never below the class minimum keys), found by searching downward from the full-programme figure */
function passFrom(B0,R,cid){let hi=B0,t=passAt(hi,cid);for(let i=0;i<40&&!t;i++){hi+=Math.max(1,Math.ceil(hi*.02));t=passAt(hi,cid)}if(!t)return null;
  let lo=1;while(lo<hi){const mid=Math.floor((lo+hi)/2);if(passAt(mid,cid))hi=mid;else lo=mid+1}
  const f=passAt(hi,cid)||t;return{B:hi,cl:f.cl,same:true,K:f.K,rng:(R.out[cid]||{}).inv||f.inv,att:0}}
function recommendBudget(){const L=LAST;if(!L)return null;const R=calcRanges();if(!R)return null;
  /* the proposed programme (recommended class, concept, keys, GFA, room mix) as shown in the banner: its UPPER investment estimate, rounded up to a whole ฿1M, is the budget that funds it with Budget PASS */
  if(L.T&&L.T.cl&&L.T.inv){const t=L.T,cid=t.cl.id;let B=Math.ceil(t.inv[1]/1e6-1e-9);
    /* smallest budget that PASSES and keeps at least the proposed number of keys (so the programme shown is the programme funded) */
    const ok=b=>{const f=passAt(b,cid);return f&&f.K>=t.K?f:null};let hi=B,f=ok(hi);for(let i=0;i<60&&!f;i++){hi+=Math.max(1,Math.ceil(hi*.01));f=ok(hi)}
    if(f){let lo=Math.max(1,Math.floor(B*.7));while(lo<hi){const m=Math.floor((lo+hi)/2);if(ok(m))hi=m;else lo=m+1}f=ok(hi)||f;return{B:hi,cl:f.cl,K:f.K,kr:t.kRange,prog:true,rng:t.inv}}}
  /* no class passes at the current budget: lowest budget at which any viable class reaches Budget PASS (smallest funded scheme) */
  const sel1=AV.cls.has('open')?null:AV.cls,c=CL7.filter(k=>!sel1||sel1.has(k.id)).map(k=>({k,r:R.out[k.id]})).filter(o=>o.r&&o.r.inv&&o.r.res!=='FAIL').sort((a,b)=>a.r.inv[1]-b.r.inv[1]);
  for(const o of c){const x=passFrom(Math.ceil(o.r.inv[1]/1e6-1e-9),R,o.k.id);if(x)return x}return null}
function recBud(){const el=document.getElementById('av_rec');if(!el)return;const T=LAST&&LAST.T,open=AV.cls.has('open');
  document.querySelectorAll('#avq .qc2 .qck').forEach(l=>{const n=l.querySelector('span');if(!n)return;const id=l.querySelector('[data-cls]')?.dataset.cls,c=CL7.find(x=>x.id===id);n.classList.toggle('isrec',!!(open&&T&&c&&T.cl.id===id))});
  if(LAST&&!(LAST.gate&&LAST.gate.st==='FAIL')&&(T&&T.inv||LAST.stopSel)){let rb=null;try{rb=recommendBudget()}catch(e){console.error(e)}
    if(rb){el.innerHTML=`<div class="rb2"><small>Minimum recommended budget</small><b>฿${fmt(rb.B)}M</b><i>${rb.prog?`Upper estimate of the proposed ${esc(bnrData(LAST).head)} · ${rb.kr[0]===rb.kr[1]?rb.kr[0]:rb.kr[0]+'–'+rb.kr[1]} keys`:`${esc(rb.cl.n)} · smallest funded scheme (${rb.K} keys)`} · excl. land</i><em>Click to fill into Budget</em></div>`;el.dataset.b=rb.B;el.style.display='block'}
    else{delete el.dataset.b;el.innerHTML='<small>Minimum recommended budget</small><i>Not available for this site</i>';el.style.display='block'}}
  else if(open&&LAST&&LAST.stopSel){delete el.dataset.b;el.innerHTML='<small>Minimum recommended budget</small><i>No class passes on this site — see the dashboard</i>';el.style.display='block'}
  else{delete el.dataset.b;el.innerHTML='';el.style.display='none'}}
