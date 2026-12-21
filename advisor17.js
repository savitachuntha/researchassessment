/* ===== advisor17: budget card breakdown + live recalculation ===== */
let F3CUR=null;const F3OPEN={reg:false,bud:false,mkt:false};
{const _f3=f3;f3=function(L){try{F3CUR=evalClass(L)}catch(e){F3CUR=null}return _f3(L)}}
function budFund(L,t){const bud=AV.budget*1e6;if(!t||!t.inv||!t.iv||!t.K)return'';const lo=t.inv[0],hi=t.inv[1],B=Bm,sg=v=>v>=0?`<b class="pos">+${B(v)} surplus</b>`:`<b class="neg">${B(-v)} shortfall</b>`;
  const NB=!AV.bset,rows=NB?[['Investor budget (excl. land)','Not applied — no viable scheme','—','—'],['Required investment','Low / high case',B(lo),B(hi)]]:[['Assumed investment requirement (excl. land)','Upper end of required range · not tested against investor funding',B(bud),B(bud)],['Required investment','Low / high case',B(lo),B(hi)],['Budget vs required','Budget − required',sg(bud-lo),sg(bud-hi)],['Funding needed to reach case','max(0, required − budget)',B(Math.max(0,lo-bud)),B(Math.max(0,hi-bud))]];
  return `<div class="f3bd"><h6>Funding position</h6>${tbl(['Item','Basis','Low case','High case'],rows,[1])}<h6>Investment build-up · ${esc(t.cl.n)} · ${fmt(t.K)} keys · excl. land</h6>${tbl(['Item','Formula / basis','Low case','High case'],costRows(t),[2,3])}<p class="avnote">${COSTSRC}</p></div>`}
f3sec=function(n,title,k,st,body,fx,extra=''){const c=STW[st]?STW[st][0]:'na';
  const adj=fx.length?`<div class="f3a"><small>Required adjustment</small>${fx.map(f=>`<div class="f3f"><span>${esc(f.cur)} <em>→ needs ${esc(f.req)}</em>${f.gap?` <b>(gap ${esc(f.gap)})</b>`:''}</span><i>${esc(f.sug)}</i></div>`).join('')}</div>`:`<div class="f3a"><small class="okt">${st&&STW[st]?'No adjustment needed':'Not assessed — an earlier mandatory check failed'}</small></div>`;
  const fund=k==='bud'&&LAST&&st?budFund(LAST,F3CUR):'';
  return `<section class="f3s ${c}" data-k="${k}"><div class="f3h"><i class="ri ri3 ${c}">${stG(st)}</i><b>${title}</b><span class="csp ${c}">${STW[st]?STW[st][1]:'n/a'}</span></div>${body}<details class="f3d" data-k="${k}"${F3OPEN[k]?' open':''}><summary>Details${k==='bud'&&fund?' &amp; costs':''}${fx.length?` · ${fx.length} adjustment${fx.length>1?'s':''}`:''}</summary>${extra}${fund}${adj}</details></section>`};
/* click anywhere on a card toggles its details; never opens the tile modal */
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.f3s');if(!s||e.target.closest('.xp'))return;
  e.stopPropagation();if(e.target.closest('summary,a,input,select,button'))return;const d=s.querySelector('details.f3d');if(d)d.open=!d.open},true);
document.addEventListener('toggle',e=>{const d=e.target;if(d.classList&&d.classList.contains('f3d')&&!d.closest('#xmod'))F3OPEN[d.dataset.k]=d.open},true);
/* live recalculation: budget, class, zone, site and assumption inputs re-run the advisor */
let _agT=0;
function autoGen(){clearTimeout(_agT);_agT=setTimeout(()=>{if(!AV.done||!(AV.land>0)||!(AV.front>0)||AV.front>AV.land||!(AV.budget>=0))return;
  const ae=document.activeElement,id=ae&&ae.id,ss=ae&&ae.selectionStart,wy=window.scrollY,r=$('#avr'),ry=r?r.scrollTop:0,pb=$('#avq'),py=pb?pb.scrollTop:0;
  try{generate(false)}catch(err){console.error(err)}
  window.scrollTo(0,wy);if(r)r.scrollTop=ry;const q=$('#avq');if(q)q.scrollTop=py;
  if(id){const n=document.getElementById(id);if(n&&document.activeElement!==n){n.focus();try{if(ss!=null)n.setSelectionRange(ss,ss)}catch(_){}}}},260)}
['input','change'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target.closest&&e.target.closest('#avq'))autoGen()}));
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#avq [data-avz]'))autoGen()});
