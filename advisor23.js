/* ===== 23 · open-to-recommendation: all classes assessed; budget applied only when manually entered; recommended range shown (no auto-fill) ===== */
var UNB=100000;AV.bset=false;
function budT(){return AV.bset?Bbn(AV.budget*1e6):'not entered (unconstrained)'}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='av_budget'){const v=e.target.value.trim();AV.bset=v!==''&&!isNaN(+v);if(AV.bset)AV.userBud=+v}},true);
var FORCEBEST=null,_inPick=false,REFSC=null;
/* open mode: every class is assessed through the full programme-based model; the best final result (budget-funded first, then the five-criteria class score; PASS/CONDITIONAL only enters through the site-fit score) is the recommendation */
function pickBest(_r,a){const sc=AV.cls,rs=[];let G0=null;_inPick=true;
  try{for(const c of CL7){AV.cls=new Set([c.id]);let L;try{L=_r.apply(null,a)}catch(e){continue}const t=L&&L.T;if(!t||t.cl.id!==c.id||t.res==='FAIL'||!t.inv)continue;
      rs.push([c.id,(t.res==='PASS'?0:1),(AV.budget*1e6>=Math.ceil(t.inv[1]/1e6-1e-9)*1e6?0:1),-(()=>{G0=G0||(L.tests&&L.tests[0]&&L.tests[0]._g);const o=G0&&G0[c.id];return(o?riskScore(o):riskScore(t))||0})()])}}finally{AV.cls=sc;_inPick=false}
  rs.sort((x,y)=>x[2]-y[2]||(Math.abs(x[3]-y[3])<1&&x[1]!==y[1]?x[1]-y[1]:x[3]-y[3]));/* near tie (<1 point): the class that passes every gate ranks first */REFSC=G0?Object.fromEntries(Object.entries(G0).map(([k,o])=>[k,{cs:o.cs,csParts:o.csParts}])):null;return rs.length?rs[0][0]:null}
{const _r=runAdvisor;runAdvisor=function(){const a=arguments,open=AV.cls.has('open'),s=AV.budget,go=()=>{if(open&&!_inPick&&!FORCEBEST){const id=pickBest(_r,a);if(id){FORCEBEST=id;try{return _r.apply(this,a)}finally{FORCEBEST=null;REFSC=null}}}return _r.apply(this,a)};
  if(AV.bset)return go();
  AV.budget=UNB;let L;try{L=go()}finally{AV.budget=s}
  if(L&&L.T&&L.T.inv){AV.budget=Math.ceil(L.T.inv[1]/1e6-1e-9);L.T.short=0}return L}}
/* budget input starts empty: nothing is filled in for the investor */
function blankBud(){const i=document.getElementById('av_budget');if(i&&!AV.bset&&!i._bl){i._bl=1;i.value='';i.placeholder='Optional'}}
function recBud(){const el=document.getElementById('av_rec');if(!el)return;blankBud();const T=LAST&&LAST.T,open=AV.cls.has('open');
  document.querySelectorAll('#avq .qc2 .qck').forEach(l=>{const n=l.querySelector('span');if(!n)return;const id=l.querySelector('[data-cls]')?.dataset.cls,c=CL7.find(x=>x.id===id);n.classList.toggle('isrec',!!(open&&T&&c&&T.cl.id===id))});
  el.classList.add('plain');delete el.dataset.b;
  if(LAST&&!(LAST.gate&&LAST.gate.st==='FAIL')&&T&&T.inv){const k=T.kRange,kt=k[0]===k[1]?k[0]:k[0]+'–'+k[1],lo=Math.round(T.inv[0]/1e6),hi=Math.ceil(T.inv[1]/1e6-1e-9);
    el.innerHTML=`<div class="rrh">${open?'Required investment range':'Investment range'} <em>excl. land</em></div><div class="qck rrr"><span>${esc(T.cl.n)}<b>฿${fmt(lo)}–${fmt(hi)}M</b></span></div>${AV.bset?'':'<div class="rrn">No budget entered — budget not applied</div>'}`;el.style.display='block'}
  else if(open&&LAST&&LAST.stopSel){el.innerHTML='<div class="qck"><span><em>No class passes on this site — see the dashboard</em></span></div>';el.style.display='block'}
  else{el.innerHTML='';el.style.display='none'}}
