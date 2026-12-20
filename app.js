'use strict';
function renderNavCtx(){const cs=capSummary();$('#ctx').innerHTML=`<div><div class="k">Zone</div><div class="v">${S.zone==='ALL'?'Undecided — all zones':S.zone+' · '+ZN[S.zone]}</div></div><div><div class="k">Site</div><div class="v">${fmt(S.land)} m² × FAR ${S.far}</div></div><div><div class="k">Theoretical / achievable</div><div class="v">${fmt(cs.theo)} / ${fmt(cs.min)}${cs.max!==cs.min?'–'+fmt(cs.max):''} m²</div></div>`}
function syncBrief(){$$('[data-zc]').forEach(b=>b.classList.toggle('on',b.dataset.zc===S.zone))}
function renderDown(){SUMC={};ZONES.forEach(z=>recoData(z));renderNavCtx();renderS02();renderS03();renderS04();renderS05();renderS06();renderS07();if(!window._a3done){window._a3done=1;renderS08()}renderPath();if(MAP)updateMap()}
function renderAll(){syncBrief();renderFilters();updateMap();renderList();renderDown()}
const NAV=[['s01','·','Your site & map'],['s02','1','Location'],['s02d','2','Demand'],['s03','3','Competition'],['s04','4','Development potential'],['s05','5','Recommendation'],['s06','A','Compare zones'],['s07','A','Data & method'],['s08','A3','Research workflow']];
function boot(){
  $('#nav ol').innerHTML=NAV.map(([id,n,l])=>`<li><a href="#${id}" data-n="${id}"><b>${n}</b><span>${l}</span></a></li>`).join('');
  $('#navgen').onclick=()=>$('#s05').scrollIntoView({behavior:'smooth'});
  $$('#nav a').forEach(a=>a.addEventListener('click',()=>$('#nav').classList.remove('open')));
  $('#burger').onclick=()=>$('#nav').classList.toggle('open');
  renderHero();renderBrief();renderDown();
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.n===e.target.id))}),{rootMargin:'-30% 0px -60% 0px'});
  NAV.forEach(([id])=>io.observe($('#'+id)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
}
window.addEventListener('DOMContentLoaded',()=>{try{boot()}catch(e){document.body.insertAdjacentHTML('afterbegin','<pre style="color:red;padding:20px">'+e.stack+'</pre>');throw e}});
