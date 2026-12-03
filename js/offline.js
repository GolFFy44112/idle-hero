'use strict';
// ================= OFFLINE REWARDS =================
// While away the hero keeps farming the current stage at OFFLINE_RATE of the
// recent online pace (S.gps, a rolling gold/sec average), for up to OFFLINE_CAP.
var OFFLINE_CAP=8*3600,OFFLINE_RATE=.5,OFFLINE_MIN=30,OFFLINE_MAX_ITEMS=30;
// estimated kills per second, from gold/sec divided by gold per kill on this stage
function offlineKillRate(){
  var perKill=monStats(S.stage).gold*stats().gm;
  return S.gps>0&&perKill>0?S.gps/perKill:0;
}
// what `sec` seconds away is worth; null if too short or nothing farmed yet
function offlineGains(sec){
  if(!(sec>=OFFLINE_MIN)||!(S.gps>0))return null;
  var capped=sec>OFFLINE_CAP;sec=Math.min(sec,OFFLINE_CAP);
  var s=stats(),eff=sec*OFFLINE_RATE,kills=Math.floor(offlineKillRate()*eff);
  return {sec:sec,capped:capped,gold:S.gps*eff,kills:kills,exp:kills*expPerKill(false),
    items:Math.min(OFFLINE_MAX_ITEMS,Math.round(kills*.12*(1+s.drop))),
    stones:Math.round(kills*.03)};
}
// applies offlineGains() output to S; returns {levels, best, capped}
function applyOfflineGains(o){
  S.gold+=o.gold;
  var levels=addHeroExp(o.exp,true),best=-1;
  for(var i=0;i<o.items;i++){
    var it=genItem(dropR(zoneOf(S.stage),0),SLOTS[Math.floor(Math.random()*5)]);
    if(it.r>best)best=it.r;
    gainItem(it,true);
  }
  S.stones+=o.stones;
  markDirty();
  return {levels:levels,best:best,capped:o.capped};
}
