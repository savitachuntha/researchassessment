'use strict';
/* ===== 26 · parcel-specific regulatory status: heritage is a due-diligence item unless it actually binds the scheme =====
   Z2 is NOT automatically Conditional. Heritage (16 m cap, Fine Arts Dept / Rattanakosin controls) is unverified for any parcel.
   · "Not verified" (default): Conditional only if the unrestricted scheme exceeds 16 m, i.e. the result depends on the verification;
     otherwise the status is unaffected and heritage is listed as a due-diligence item.
   · "Confirmed none": no heritage cap applied.   · "Confirmed applies": 16 m cap applied (Conditional: exact limit to verify). */
AV.heritage=AV.heritage||'none';
{const _p=physical;physical=function(){const P=_p();if(!P||P.z!=='Z2')return P;const m=AV.heritage||'unv',bind=P.hHi>16.01;P.herRaw=true;P.herMode=m;P.herBinds=bind;
  const off=m==='none'||(m==='unv'&&!bind);
  if(off){P.her=false;P.lo=P.hi;P.gLo=P.gHi;P.hLo=P.hHi;P.sLo=P.sHi;P.constraint=(P.constraint||'').replace(/ Inner-Rattanakosin heritage controls[^.]*\.[^.]*\)\./,'').replace(/ Inner-Rattanakosin heritage controls may cap height at 16 m \(verify the exact parcel\)\./,'')}
  if(m==='yes'){P.hi=P.lo;P.hHi=P.hLo;P.sHi=P.sLo;P.gHi=Math.min(P.theo,P.lo.gfa);P.gLo=Math.min(P.gLo,P.gHi);P.envCap=Math.min(P.envCap??P.gHi,P.lo.gfa);P.constraint=(P.constraint||'')+' Confirmed heritage control: the scheme is capped at 16 m.'}
  return P}}
function regWhy(L){const P=L.P,R=P.R,w=[];if(!P||P.fail)return w;
  if(R.none)w.push('No direct public road: approval cannot be concluded until legal vehicle access (registered easement / right-of-way) is secured; until then the hotel is limited to 23 m (BMA cl. 90) and the result is not a pass.');
  else if(R.w<6&&R.w>=3.5)w.push(`Public road ${fmt(R.w,1)} m is under 6 m: rooms are capped so parking stays under 15 spaces (BMA cl. 90).`);
  if(P.z==='Z2'){
    if(P.her&&P.herMode==='yes')w.push(`Heritage control confirmed for this parcel: height capped at 16 m (${fmt(P.hLo,0)} m used); the exact limit still needs Fine Arts Department confirmation.`);
    else if(P.her)w.push(`Heritage status is unverified and the unrestricted scheme is ${fmt(P.hHi,0)} m, above the 16 m heritage cap, so the result depends on that verification. A height-compliant alternative (16 m cap) is evaluated automatically below.`);
    else if(P.herMode==='none')w.push('Heritage control confirmed absent for this parcel: no heritage cap applied.');
    else w.push(`Due diligence only: heritage status is unverified, but the proposed scheme is ${fmt(P.hHi,0)} m, within the 16 m cap, so it does not change the regulatory result.`)}
  return w}
{const _r=runAdvisor;runAdvisor=function(){const L=_r();if(!L||!L.P)return L;L.regWhy=regWhy(L);const G=L.gate;
  if(G&&G.st!=='FAIL'&&L.regWhy.length){const trig=[];(G.items||[]).filter(g=>g.st==='CONDITIONAL').forEach(g=>trig.push(`${g.k}: ${g.why||g.act||''}`.replace(/\s+$/,'')));
    G.dd=`${G.st==='CONDITIONAL'?'Conditional because: '+(L.regWhy.filter(x=>!/^Due diligence only|confirmed absent/.test(x)).join(' ')||trig.join('; ')||'see the checklist')+' ':''}${L.regWhy.filter(x=>/^Due diligence only|confirmed absent/.test(x)).join(' ')} ${G.dd}`.replace(/\s+/g,' ').trim()}
  return L}}
const whyTxt=L=>(L.regWhy||[]).join(' ');
{const _d=dimChip;dimChip=function(l,s){const h=_d(l,s);if(l!=='Regulatory'||!LAST||!LAST.regWhy||!LAST.regWhy.length)return h;return h.replace('<span class="rc','<span title="'+esc(whyTxt(LAST))+'" class="rc')}}
/* site input: heritage status (Z2 only) */
{const _q=renderQ;renderQ=function(){_q();const q=$('#avq'),a=q&&q.querySelector('#av_acc');if(!a||q.querySelector('#av_her'))return;
  a.closest('label').insertAdjacentHTML('afterend',`<label class="w2 herl" id="av_herl" title="Heritage / conservation controls are parcel-specific and unverified. Only a confirmed or binding restriction makes the regulatory result Conditional.">Heritage / conservation status (Z2)<select id="av_her"><option value="unv">Not verified — due diligence</option><option value="none">Confirmed: no heritage control</option><option value="yes">Confirmed: heritage control applies</option></select></label>`);
  const s=q.querySelector('#av_her');s.value=AV.heritage||'none';s.onchange=()=>{AV.heritage=s.value};
  const vis=()=>{const l=q.querySelector('#av_herl');if(l)l.style.display=AV.zone==='Z2'?'':'none'};vis();
  q.addEventListener('click',e=>{if(e.target.closest('[data-avz]'))setTimeout(vis,0)})}}
