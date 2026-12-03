'use strict';
// ================= INIT =================
var had=load();
resize();buildUps();markDirty();
G.hp=heroMax();startWalk();G.stT=.6;G.m.x=lerp(W+100,MX,ease(G.stT/1.15));
if(had)applyOffline((Date.now()-S.last)/1000);
dailyCheck(true);
$('stgRange').addEventListener('input',function(){$('stgLbl').textContent='🔍 ด่าน '+this.value+' / '+S.runMax});
$('stgRange').addEventListener('change',function(){openStagePop(+this.value)});
renderAll();
var last=performance.now(),uiT=0;
function frame(now){
  var dt=Math.min(.1,(now-last)/1000);last=now;
  update(dt);render();
  uiT+=dt;if(uiT>.25){uiT=0;refreshUI()}
  refreshCd();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
setInterval(save,5000);setInterval(function(){dailyCheck()},60000);
window.addEventListener('beforeunload',save);
// debug hook for the console / automated checks; only with ?debug in the URL
if(/[?&]debug\b/.test(location.search))window.__idle={S:function(){return S},G:G,castSkill:castSkill,doPull:doPull,dropGear:dropGear,setActive:setActive,setTab:setTab,markDirty:markDirty,portrait:portrait,renderAll:renderAll,HEROES:HEROES,stats:stats,startDungeon:startDungeon,goStage:goStage,doPetPull:doPetPull,buyShop:buyShop,claimDaily:claimDaily,claimAch:claimAch,enhOpen:function(w,sl,id){enhT=w==='eq'?{w:'eq',slot:sl}:{w:'bag',id:id};enhMsg='';enhModal()},doEnhance:doEnhance,genStageWeapon:genStageWeapon,gainItem:gainItem,dailyCheck:dailyCheck,track:track};
