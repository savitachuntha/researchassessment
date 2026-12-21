/* ===== 31 · cost-basis notes for yield, payback and break-even ===== */
var COSTNOTE='Cash yield, payback and break-even: based on estimated development costs, excluding land acquisition and financing costs.';
var COSTNOTE_LONG='Basis: cash yield = base-case annual cash flow ÷ mid-range development cost; payback = development cost ÷ base-case annual cash flow; break-even is the occupancy or ADR at which GOP = 0. All three are based on estimated development costs, excluding land acquisition and financing costs, so they are not equity returns and would be lower once land and financing are included.';
const EXL_WEB='<small class="exl">Based on estimated development costs, excluding land acquisition and financing costs.</small>';
function exlNotes(){const r=document.getElementById('avr');if(!r)return;
  r.querySelectorAll('.dtop').forEach(e=>{if(!e.nextElementSibling||!e.nextElementSibling.classList.contains('exl'))e.insertAdjacentHTML('afterend','<small class="exl top">Yield · Payback · Break-even — Based on estimated development costs, excluding land acquisition and financing costs.</small>')});
  r.querySelectorAll('.f3s .bkpi').forEach(e=>{if(!e.nextElementSibling||!e.nextElementSibling.classList.contains('exl'))e.insertAdjacentHTML('afterend',EXL_WEB)});
  r.querySelectorAll('.rmbar span').forEach(sp=>{const b=sp.querySelector('b');if(b){b.style.visibility='';if(b.scrollWidth>sp.clientWidth){sp.title=b.textContent+' '+(sp.querySelector('em')?sp.querySelector('em').textContent:'');b.style.visibility='hidden'}}});
  r.querySelectorAll('.tb').forEach(tb=>{if(tb.querySelector('.ivt')&&!tb.querySelector('.exl'))tb.insertAdjacentHTML('beforeend',EXL_WEB)})}
{const _rr=renderReport;renderReport=function(){const r=_rr.apply(this,arguments);try{exlNotes()}catch(e){console.error(e)}return r}}
if(typeof XEXP!=='undefined'&&XEXP.dBE){const _d=XEXP.dBE;XEXP.dBE=function(L){const h=_d(L);return h+(typeof h==='string'?EXL_WEB:'')}}
