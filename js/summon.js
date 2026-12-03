'use strict';
// ================= SUMMON ANIMATION =================
// Case-opening reel: a strip of random items races past a centre marker, slows down and
// stops with the real result under the marker. x1 = one big reel, x10 = ten thin reels
// that start together and stop one after another. Then the result cards + OK button.
// "ข้าม" (or Esc) jumps straight to the results; S.skipAnim skips it every time.
// Every random pull goes through here: hero/pet gacha, gear forge, shop chests.
var smRun=null;
// ---- sound (Web Audio, synthesised, no files). S.mute turns it off ----
var smAC=null,smLastTick=0;
function smAudio(){
  if(S.mute)return null;
  try{if(!smAC){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;smAC=new AC()}if(smAC.state==='suspended')smAC.resume()}catch(e){return null}
  return smAC;
}
function smTone(f,dur,type,vol,when,slide){
  var ac=smAudio();if(!ac)return;var t=ac.currentTime+(when||0),o=ac.createOscillator(),g=ac.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur+.02);
}
function smTick(){var n=performance.now();if(n-smLastTick<28)return;smLastTick=n;smTone(1900+Math.random()*250,.035,'square',.05)}
function smLandSound(fx){
  if(fx===2){[523,659,784,1047,1319].forEach(function(f,i){smTone(f,.5,'triangle',.13,i*.07)});smTone(140,.5,'sine',.3,0,60)}
  else if(fx===1){smTone(660,.22,'triangle',.12);smTone(990,.3,'triangle',.1,.08)}
  else smTone(220,.12,'triangle',.12,0,150);
}
// fx level drives how loud a result is: 0 normal, 1 shiny, 2 jackpot
function smHero(r){return {img:portrait(r.id),name:HEROES[r.id].n,sub:'['+RN[r.r]+'] '+HEROES[r.id].c,tag:smTag(r,'💎'),col:RCOL[r.r],fx:r.r>=3?2:(r.r===2?1:0),lv:r.r}}
function smPet(r){var d=PETS[r.id];return {img:petPortrait(r.id),name:d.e+' '+d.n,sub:'['+RN[r.r]+']',tag:smTag(r,'💠'),col:RCOL[r.r],fx:r.r>=3?2:(r.r===2?1:0),lv:r.r}}
function smGear(it,note){
  var sp=it.sp?'✨'+STL[it.sp.s]+' +'+fmtS(it.sp.s,it.sp.v):STL[it.main.s]+' +'+fmtS(it.main.s,it.main.v);
  return {ic:it.stg?'🌟':SLOTI[it.slot],name:it.nm,sub:SLOTN[it.slot]+' · '+sp,tag:SMNOTE[note]||'',col:GCOL[it.r],fx:(it.r>=4||it.stg)?2:(it.r===3?1:0),lv:it.r};
}
var SMNOTE={equip:'สวมใส่อัตโนมัติ',sold:'ขายอัตโนมัติ',bag:'เข้าคลัง',full:'คลังเต็ม → ขาย'};
function smTag(r,cur){return r.isNew?'NEW!':(r.starUp?'★ ดาว '+r.star:(r.refund?'ซ้ำสูงสุด +'+r.refund+cur:''))}

// ---- filler items for the reel (display only, nothing is granted) ----
function smPick(w){var t=0,i;for(i=0;i<w.length;i++)t+=w[i];var x=Math.random()*t;for(i=0;i<w.length;i++){x-=w[i];if(x<=0)return i}return 0}
function smOfRarity(list,r){var p=[];list.forEach(function(d,i){if(d.r===r)p.push(i)});return p[Math.floor(Math.random()*p.length)]}
function smFillHero(r){if(r===undefined)r=smPick(RW);var id=smOfRarity(HEROES,r);return {img:portrait(id),col:RCOL[r],lv:r}}
function smFillPet(r){if(r===undefined)r=smPick(RW);var id=smOfRarity(PETS,r);return {img:petPortrait(id),col:RCOL[r],lv:r}}
function smFillGear(r){if(r===undefined)r=smPick([60,30,10,3,.8,.15]);return {ic:SLOTI[SLOTS[Math.floor(Math.random()*5)]],col:GCOL[r],lv:r}}

var SM_TILES=44,SM_WIN=38; // tiles per strip, index of the tile that lands under the marker
function smTile(c,win){
  return '<div class="rt'+(win?' win':'')+'" style="--c:'+c.col+'">'+(c.img?'<img src="'+c.img+'" alt="">':'<span>'+c.ic+'</span>')+'</div>';
}
function smStrip(card,fill,jackTop){
  var h='';
  for(var i=0;i<SM_TILES;i++){
    if(i===SM_WIN){h+=smTile(card,true);continue}
    // near-miss: a top-rarity item right next to a result that is not a jackpot
    if(i===SM_WIN+1&&card.fx<2&&Math.random()<.55){h+=smTile(fill(jackTop));continue}
    h+=smTile(fill());
  }
  return h;
}
function smCardHTML(c){
  var face=c.img?'<img src="'+c.img+'">':'<div class="smic">'+c.ic+'</div>';
  return '<div class="gc'+(c.fx===2?' big':'')+'" style="border-color:'+c.col+';color:'+c.col+'">'+face+
    '<div class="gn">'+c.name+'</div><div class="gt">'+c.sub+'</div>'+(c.tag?'<div class="gt">'+c.tag+'</div>':'')+'</div>';
}
function playSummon(cards,title,fill,jackTop){
  if(smRun)smEnd(smRun);
  var run={cards:cards,timers:[],done:false};smRun=run;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var one=cards.length===1;
  var h='<div class="smwrap"><button class="smskip" id="smSkip">ข้าม ⏭</button><button class="smmute" id="smMute" title="เปิด/ปิดเสียง">'+(S.mute?'🔇':'🔊')+'</button><h3>'+title+'</h3>'+
    '<div class="reels'+(one?' one':'')+'" id="smReels">'+cards.map(function(c,i){return '<div class="rl" data-i="'+i+'"><div class="rl-strip">'+smStrip(c,fill,jackTop)+'</div></div>'}).join('')+'</div>'+
    '<div class="gres smcards'+(one?' one':'')+'" id="smCards">'+cards.map(smCardHTML).join('')+'</div>'+
    '<div class="smfoot" id="smFoot"><button class="btn" data-act="closem">ตกลง</button>'+
    '<label class="smpref"><input type="checkbox" id="smPref"'+(S.skipAnim?' checked':'')+'> ข้ามอนิเมชันทุกครั้ง</label></div></div>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
  $('smSkip').addEventListener('click',function(){smFinish(run)});
  $('smPref').addEventListener('change',function(){S.skipAnim=this.checked});
  $('smMute').addEventListener('click',function(){S.mute=!S.mute;this.textContent=S.mute?'🔇':'🔊'});
  // 'reduce motion' (common on phones) only shortens the spin; it used to skip it entirely
  if(S.skipAnim){smFinish(run);return}
  // spin: every reel starts together; x1 runs ~5.5s, x10 reels stop one after another
  var reels=document.querySelectorAll('#smReels .rl'),last=0;
  [].forEach.call(reels,function(rl,i){
    var strip=rl.firstChild,tile=strip.children[0],tw=tile.offsetWidth+parseFloat(getComputedStyle(strip).columnGap||0);
    var jitter=(Math.random()-.5)*tw*.7,x=-(SM_WIN*tw+tile.offsetWidth/2)+rl.clientWidth/2+jitter;
    var dur=(one?5.5:2.4+i*.32)*(reduce?.6:1);last=Math.max(last,dur);
    strip.style.transition='transform '+dur+'s cubic-bezier(.12,.72,.15,1)';
    requestAnimationFrame(function(){requestAnimationFrame(function(){strip.style.transform='translateX('+x+'px)'})});
    smAt(run,dur*1000,function(){smLand(run,rl,cards[i])});
  });
  smAt(run,last*1000+(one?1100:800),function(){smFinish(run)});
  smAudio();smTickLoop(run,reels);
}
// tick whenever a tile crosses the marker on any reel that is still spinning
function smTickLoop(run,reels){
  var lastIdx=[];
  (function loop(){
    if(run.done||smRun!==run)return;
    [].forEach.call(reels,function(rl,i){
      if(rl.classList.contains('done'))return;
      var strip=rl.firstChild,tw=strip.children[0].offsetWidth+4,m=new DOMMatrixReadOnly(getComputedStyle(strip).transform),
        idx=Math.floor((-m.m41+rl.clientWidth/2)/tw);
      if(lastIdx[i]!==undefined&&idx!==lastIdx[i])smTick();lastIdx[i]=idx;
    });
    requestAnimationFrame(loop);
  })();
}
function smLand(run,rl,c){
  rl.classList.add('done','fx'+c.fx);smLandSound(c.fx);
  if(c.fx===2)smFlash(c.col);
}
function smAt(run,ms,fn){run.timers.push(setTimeout(function(){if(smRun===run&&!run.done)fn()},ms))}
function smClear(run){run.timers.forEach(clearTimeout);run.timers=[]}
function smFlash(col){
  var f=document.createElement('div');f.className='smflash';f.style.setProperty('--c',col);document.body.appendChild(f);
  setTimeout(function(){f.remove()},700);
}
// results (also what "skip" jumps to)
function smFinish(run){
  if(run.done)return;run.done=true;smClear(run);
  var R=$('smReels'),C=$('smCards'),F=$('smFoot'),K=$('smSkip');
  if(R)R.classList.add('gone');if(C)C.classList.add('show');if(F)F.classList.add('show');if(K)K.style.visibility='hidden';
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
function showResultsX(out,isPet){playSummon(out.map(isPet?smPet:smHero),isPet?'🐾 ผลสุ่มสัตว์เลี้ยง':'🎰 ผลกาชา',isPet?smFillPet:smFillHero,4)}
// gear: list of {it,note} from gainItem()
function showGearPull(got,title){playSummon(got.map(function(g){return smGear(g.it,g.note)}),title||'🎲 ผลสุ่มอุปกรณ์',smFillGear,5)}
