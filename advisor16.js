/* ===== 16 · Achievable GFA = land × FAR × 1.20 (single figure, bonus included) ===== */
const _phys16=physical;
physical=function(){const P=_phys16.apply(this,arguments);if(P&&!P.fail&&P.theo>0){P.gEnv=[P.gLo,P.gHi];P.gLo=P.theo;P.gHi=P.theo}return P};
