'use strict';
// ================= SUMMON ANIMATION =================
// Every random pull (heroes, pets, gear forge, shop chests) goes through playSummon():
// 1) a portal charges up; its colour "teases" the best rarity in the pull,
// 2) face-down cards flip one by one; high rarities shake first and burst,
// 3) the result list + OK button. "ข้าม" (or Esc) jumps straight to the end.
// S.skipAnim (toggle on the result screen) skips the whole thing every time.
var smRun=null;
// fx level drives how loud a card is: 0 normal, 1 shiny, 2 jackpot
function smHero(r){return {img:portrait(r.id),name:HEROES[r.id].n,sub:'['+RN[r.r]+'] '+HEROES[r.id].c,tag:smTag(r,'💎'),col:RCOL[r.r],fx:r.r>=3?2:(r.r===2?1:0),rank:RN[r.r],lv:r.r}}
function smPet(r){var d=PETS[r.id];return {img:petPortrait(r.id),name:d.e+' '+d.n,sub:'['+RN[r.r]+']',tag:smTag(r,'💠'),col:RCOL[r.r],fx:r.r>=3?2:(r.r===2?1:0),rank:RN[r.r],lv:r.r}}
function smGear(it,note){
  var sp=it.sp?'✨'+STL[it.sp.s]+' +'+fmtS(it.sp.s,it.sp.v):STL[it.main.s]+' +'+fmtS(it.main.s,it.main.v);
  return {ic:it.stg?'🌟':SLOTI[it.slot],name:it.nm,sub:SLOTN[it.slot]+' · '+sp,tag:SMNOTE[note]||'',col:GCOL[it.r],fx:(it.r>=4||it.stg)?2:(it.r===3?1:0),rank:GRN[it.r],lv:it.r};
}
var SMNOTE={equip:'สวมใส่อัตโนมัติ',sold:'ขายอัตโนมัติ',bag:'เข้าคลัง',full:'คลังเต็ม → ขาย'};
function smTag(r,cur){return r.isNew?'NEW!':(r.starUp?'★ ดาว '+r.star:(r.refund?'ซ้ำสูงสุด +'+r.refund+cur:''))}

function smCardHTML(c,i){
  var face=c.img?'<img src="'+c.img+'">':'<div class="smic">'+c.ic+'</div>';
  return '<div class="fc fx'+c.fx+'" data-i="'+i+'" style="--c:'+c.col+'"><div class="fc-in">'+
    '<div class="fc-back"><span>?</span></div>'+
    '<div class="fc-front gc'+(c.fx===2?' big':'')+'" style="border-color:'+c.col+';color:'+c.col+'">'+face+
    '<div class="gn">'+c.name+'</div><div class="gt">'+c.sub+'</div>'+(c.tag?'<div class="gt">'+c.tag+'</div>':'')+'</div>'+
    '</div></div>';
}
function playSummon(cards,title){
  if(smRun)smEnd(smRun);
  var best=0,bestLv=-1,bestCol=cards[0].col;
  cards.forEach(function(c){if(c.fx>best||(c.fx===best&&c.lv>bestLv)){best=c.fx;bestLv=c.lv;bestCol=c.col}});
  var run={cards:cards,timers:[],done:false,best:best};smRun=run;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var h='<div class="smwrap"><button class="smskip" id="smSkip">ข้าม ⏭</button><h3>'+title+'</h3>'+
    '<div class="smportal" id="smPortal" style="--c0:'+RCOL[1]+';--c2:'+bestCol+'"><div class="smring"></div><div class="smring r2"></div><div class="smorb"></div><div class="smbeams"></div></div>'+
    '<div class="gres smcards'+(cards.length===1?' one':'')+'" id="smCards">'+cards.map(smCardHTML).join('')+'</div>'+
    '<div class="smfoot" id="smFoot"><button class="btn" data-act="closem">ตกลง</button>'+
    '<label class="smpref"><input type="checkbox" id="smPref"'+(S.skipAnim?' checked':'')+'> ข้ามอนิเมชันทุกครั้ง</label></div></div>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
  $('smSkip').addEventListener('click',function(){smFinish(run)});
  $('smPref').addEventListener('change',function(){S.skipAnim=this.checked});
  $('smCards').addEventListener('click',function(ev){var f=ev.target.closest('.fc');if(f&&!run.done)smFlip(run,+f.dataset.i)});
  if(S.skipAnim||reduce){smFinish(run);return}
  // phase 1: portal charges, colour shifts to the best rarity's colour (the tease)
  var P=$('smPortal');
  requestAnimationFrame(function(){P.classList.add('charge')});
  var tease=best>0?650:900;
  smAt(run,tease,function(){P.classList.add('tease');if(best===2)P.classList.add('gold')});
  smAt(run,best===2?1700:1250,function(){
    P.classList.add('burst');if(best===2)smFlash(bestCol);
    smAt(run,280,function(){P.classList.add('gone');$('smCards').classList.add('show');smDeal(run)});
  });
  P.addEventListener('click',function(){if(!run.done&&!$('smCards').classList.contains('show')){smClear(run);P.classList.add('gone');$('smCards').classList.add('show');smDeal(run)}});
}
function smAt(run,ms,fn){run.timers.push(setTimeout(function(){if(smRun===run&&!run.done)fn()},ms))}
function smClear(run){run.timers.forEach(clearTimeout);run.timers=[]}
function smFlash(col){
  var f=document.createElement('div');f.className='smflash';f.style.setProperty('--c',col);document.body.appendChild(f);
  setTimeout(function(){f.remove()},700);
}
// phase 2: deal face-down, then flip in order; jackpot cards shake before flipping
function smDeal(run){
  var t=250,n=run.cards.length;
  run.cards.forEach(function(c,i){
    if(c.fx===2){smAt(run,t,function(){smCharge(run,i)});t+=650}
    smAt(run,t,function(){smFlip(run,i)});
    t+=n===1?0:(c.fx===2?420:170);
  });
  smAt(run,t+450,function(){smFinish(run)});
}
function smEl(i){return document.querySelector('#smCards .fc[data-i="'+i+'"]')}
function smCharge(run,i){var e=smEl(i);if(e&&!e.classList.contains('open'))e.classList.add('charge')}
function smFlip(run,i){
  var e=smEl(i);if(!e||e.classList.contains('open'))return;
  e.classList.remove('charge');e.classList.add('open');
  var c=run.cards[i];if(c.fx===2&&!run.done){smFlash(c.col);e.classList.add('boom')}
  if(document.querySelectorAll('#smCards .fc:not(.open)').length===0)smFinish(run);
}
// phase 3 (also what "skip" jumps to)
function smFinish(run){
  if(run.done)return;run.done=true;smClear(run);
  var P=$('smPortal'),C=$('smCards'),F=$('smFoot'),K=$('smSkip');
  if(P)P.classList.add('gone');if(C){C.classList.add('show');[].forEach.call(C.querySelectorAll('.fc'),function(e){e.classList.remove('charge');e.classList.add('open')})}
  if(F)F.classList.add('show');if(K)K.style.visibility='hidden';
}
function smEnd(run){run.done=true;smClear(run);if(smRun===run)smRun=null}
// Esc / Enter while the summon is open: first press skips, second closes
window.addEventListener('keydown',function(e){
  if(!smRun||!$('smCards')||!$('modal').classList.contains('on'))return;
  if(e.key==='Escape'||e.key==='Enter'||e.key===' '){
    e.preventDefault();
    if(!smRun.done)smFinish(smRun);else{smEnd(smRun);$('modal').classList.remove('on')}
  }
});
// entry points used by the game logic (stubbed in the Node test harness)
function showResults(out){showResultsX(out,false)}
function showResultsX(out,isPet){playSummon(out.map(isPet?smPet:smHero),isPet?'🐾 ผลสุ่มสัตว์เลี้ยง':'🎰 ผลกาชา')}
// gear: list of {it,note} from gainItem()
function showGearPull(got,title){playSummon(got.map(function(g){return smGear(g.it,g.note)}),title||'🎲 ผลสุ่มอุปกรณ์')}
