/* ===== 29 · guided start, assumed development budget ===== */
/* nothing is selected on load; results appear only after a zone and a classification are chosen.
   The budget is not typed: it is assumed to be the upper end of the required investment range of the
   selected class (or of the recommended class in open mode) and is labelled as an assumption. */
var _inAB=false;
{const _r=runAdvisor;runAdvisor=function(){
  if(_inAB)return _r.apply(this,arguments);
  if(!A29.ready()){const sb=AV.budget;AV.bset=false;AV.assumed=false;try{return _r.apply(this,arguments)}finally{AV.bset=false;AV.assumed=false;AV.budget=sb}}
  _inAB=true;const open=AV.cls.has('open'),fb=FORCEBEST;let L;
  try{
    AV.bset=false;AV.assumed=false;const L1=_r.apply(this,arguments),T1=L1&&L1.T;
    if(!T1||!T1.inv||!(T1.inv[1]>0)){return L1}
    const snap=(typeof snapRank==='function')?snapRank(L1):null;
    const id=T1.cl.id,hi=Math.ceil(T1.inv[1]/1e6-1e-9);
    AV.bset=true;AV.assumed=true;AV.budget=hi;
    L=_r.apply(this,arguments);
    if(open&&L&&(!L.T||L.T.cl.id!==id)){FORCEBEST=id;try{L=_r.apply(this,arguments)}finally{FORCEBEST=fb}}
    if(snap&&L){applyRank(L,snap);L.rank1=snap}
    return L}
  finally{_inAB=false}}}
{const _s=simRun;simRun=function(B){const w=_inAB;_inAB=true;try{return _s(B)}finally{_inAB=w}}}
/* readiness */
AV.zonePicked=false;AV.clsPicked=false;
const A29={booted:false,ready:()=>!!(AV.zonePicked&&AV.clsPicked),
  pend(){const r=document.getElementById('avr'),q=document.getElementById('avq');if(!r)return;const p=!A29.ready();
    if(p){r.dataset.pending='1';r.dataset.msg=!AV.zonePicked&&!AV.clsPicked?'Choose a zone and a hotel classification (or “Open to recommendation”) to see the feasibility assessment.':!AV.zonePicked?'Choose a zone to see the feasibility assessment.':'Choose a hotel classification, or “Open to recommendation”, to see the feasibility assessment.'}
    else delete r.dataset.pending,delete r.dataset.msg;
    if(q){q.classList.toggle('pend',p);if(p)q.querySelectorAll('.isrec').forEach(x=>x.classList.remove('isrec'))}}};
{const _g=generate;generate=function(s){if(!A29.ready()){if(A29.booted){A29.pend();return}A29.booted=true}const r=_g.apply(this,arguments);A29.pend();return r}}
{const _u=updateRanges;updateRanges=function(){if(AV.zonePicked===false){const q=document.getElementById('avq');if(q){q.querySelectorAll('[data-cls]').forEach(i=>{const em=i.parentElement.querySelector('em');const c=i.dataset.cls!=='open'&&CL7.find(x=>x.id===i.dataset.cls);if(em&&c){em.textContent='฿'+c.key[0]+'–'+c.key[1]+'M per key';em.title='Reference range per key; choose a zone to see the site-specific investment range'}})}return}
  {const n=document.querySelector('#avq .qnote');if(n)n.textContent='Programme investment for your site, excl. land'}
  return _u.apply(this,arguments)}}
function uncheckAll29(){document.querySelectorAll('#avq [data-cls]').forEach(x=>x.checked=false);const s=document.getElementById('av_cls_s');if(s)s.textContent='';
  document.querySelectorAll('#avq [data-avz]').forEach(x=>x.classList.remove('on'));}
function init29(){const q=document.getElementById('avq');if(!q)return;
  document.querySelectorAll('#avq [data-avz]').forEach(x=>x.classList.toggle('on',!!AV.zonePicked&&x.dataset.avz===AV.zone));
  document.querySelectorAll('#avq [data-cls]').forEach(x=>{x.checked=!!AV.clsPicked&&AV.cls.has(x.dataset.cls)});
  const sc=document.getElementById('av_cls_s');if(sc&&!AV.clsPicked)sc.textContent='';
  const b=document.getElementById('av_budget');if(b){b.value='';b.readOnly=true;b.tabIndex=-1}
  const bs=q.querySelector('.qbud');if(bs&&!bs.querySelector('#av_abud')){bs.innerHTML='<div class="qsh">Assumed investment requirement</div><div class="abud" id="av_abud"></div><div class="qrec" id="av_rec"></div>';if(b){b.style.display='none';bs.appendChild(b)}}
  const n=q.querySelector('.qnote');if(n&&!AV.zonePicked)n.textContent='Reference range per key — site-specific investment shown after you choose a zone';
  updateRanges();A29.pend();abud29()}
{const _q=renderQ;renderQ=function(){const r=_q.apply(this,arguments);try{init29()}catch(e){console.error(e)}return r}}
document.addEventListener('click',e=>{const z=e.target.closest&&e.target.closest('#avq [data-avz]');if(z&&AV.zonePicked!==undefined){const was=A29.ready();AV.zonePicked=true;after29(was)}},false);
document.addEventListener('change',e=>{const c=e.target&&e.target.matches&&e.target.matches('#avq [data-cls]');if(c&&AV.clsPicked!==undefined){const was=A29.ready();AV.clsPicked=true;after29(was)}},false);
function after29(was){setTimeout(()=>{try{updateRanges();if(!was&&A29.ready()){generate(false)}A29.pend();abud29()}catch(e){console.error(e)}},0)}
function abud29(){const el=document.getElementById('av_abud');if(!el)return;const T=LAST&&LAST.T;
  el.innerHTML=T&&T.inv&&AV.assumed?`<b>฿${fmt(AV.budget)}M</b> excl. land · upper end of the ${esc(T.cl.n)} required range (฿${fmt(Math.round(T.inv[0]/1e6))}–${fmt(Math.ceil(T.inv[1]/1e6-1e-9))}M). <em>Assumed investment requirement, not investor funding: the budget gate is not a funding test.</em>`:(A29.ready()&&AV.zonePicked?'No viable scheme on this site, so no budget is assumed.':'Set automatically once a zone and classification are chosen: the upper end of the required investment range (excl. land). It is an assumed investment requirement, not confirmed investor funding, so a Budget pass here is not a funding check.')}
{const _g2=generate;generate=function(){const r=_g2.apply(this,arguments);try{abud29()}catch(e){}return r}}
A29.pend();
