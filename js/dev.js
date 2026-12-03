'use strict';
// ================= DEVELOPER PANEL =================
// Hidden on purpose. Two ways in:
//  1) tap the game title "⚔️ อัศวินตีมอน" 7 times within 3 seconds (works on phones too)
//  2) open the game with ?debug in the URL: a small 🛠️ button appears bottom-right
// Any cheat sets S.dev=true in the save so cheated saves can be told apart later.
var devTaps=[];
function devOpen(){devRender();$('modal').classList.add('on')}
function devRender(){
  var b=function(act,label,cls){return '<button class="btn sm'+(cls?' '+cls:'')+'" data-act="dev" data-d="'+act+'">'+label+'</button>'};
  var h='<div class="dev"><h3>🛠️ แผงผู้พัฒนา</h3><div class="info">เครื่องมือทดสอบ · ใช้แล้วเซฟจะถูกติดป้าย <b>dev</b></div>';
  h+='<div class="devsec"><h4>💰 ทรัพยากร</h4><div class="devrow">'+
    b('gold','🪙 +ทอง x100 ของด่าน')+b('gold1b','🪙 +1B')+b('gems','💎 +10,000')+b('stones','💠 +500')+b('prot','🧿 +20')+b('souls','✨ +10 วิญญาณ')+b('tix','🎟️ +10 ตั๋ว')+'</div></div>';
  h+='<div class="devsec"><h4>🗺️ ด่าน</h4><div class="devrow"><input type="number" id="devStage" min="1" value="'+S.runMax+'" class="devin">'+
    b('warp','วาร์ปไปด่านนี้','blue')+b('stage10','+10 ด่าน')+b('kill','💥 ฆ่ามอนตัวนี้')+'</div></div>';
  h+='<div class="devsec"><h4>🧑‍🤝‍🧑 ตัวละคร / สัตว์เลี้ยง</h4><div class="devrow">'+
    b('heroes','ปลดล็อกตัวละครทั้งหมด')+b('maxhero','ตัวในสนาม 5★ เลเวลเต็ม')+b('pets','ปลดล็อกสัตว์เลี้ยงทั้งหมด')+b('pity','การันตีครั้งถัดไป SSR+')+'</div></div>';
  h+='<div class="devsec"><h4>⚙️ อื่น ๆ</h4><div class="devrow">'+
    '<button class="tog'+(G.god?' on':'')+'" data-act="dev" data-d="god">🛡️ อมตะ '+(G.god?'(เปิด)':'(ปิด)')+'</button>'+
    b('offline','🌙 จำลองออฟไลน์ 1 ชม.')+b('daily','🌅 รีเซ็ตวันใหม่')+b('anim','🎬 ดูอนิเมชันสุ่ม')+'</div></div>';
  h+='<div class="row" style="justify-content:center;margin-top:10px"><button class="btn" data-act="closem">ปิด</button></div></div>';
  $('mbox').innerHTML=h;
}
function devDo(d){
  var reopen=true;S.dev=true;
  switch(d){
   case 'gold':S.gold+=monStats(S.runMax).gold*100;break;
   case 'gold1b':S.gold+=1e9;break;
   case 'gems':S.gems+=10000;break;
   case 'stones':S.stones+=500;break;
   case 'prot':S.prot+=20;break;
   case 'souls':S.souls+=10;break;
   case 'tix':S.tix+=10;break;
   case 'warp':case 'stage10':{
     var n=d==='warp'?Math.max(1,Math.floor(+$('devStage').value||1)):S.runMax+10;
     if(n>S.runMax)S.runMax=n;if(n>S.best)S.best=n;G.mode='stage';G.dg=null;goStage(n);break}
   case 'kill':if(G.state==='fight'&&G.m&&G.m.hp>0){G.m.hp=0;killMonster()}else toast('ยังไม่มีมอนให้ตี');break;
   case 'heroes':HEROES.forEach(function(h,i){if(!S.heroes[i])S.heroes[i]={lv:1,exp:0,star:1,sig:1,sk:[1,1,1]}});break;
   case 'maxhero':{var hs=HS();hs.star=5;hs.lv=lvCap(hs);hs.exp=0;break}
   case 'pets':PETS.forEach(function(p,i){if(!S.pets[i])S.pets[i]={lv:1,star:1}});if(S.petActive<0)S.petActive=0;break;
   case 'pity':S.pity=49;S.ppity=49;break;
   case 'god':G.god=!G.god;break;
   case 'offline':reopen=false;applyOffline(3600);break;
   case 'daily':S.day='';dailyCheck();break;
   case 'anim':{reopen=false;var out=[];for(var i=0;i<10;i++){var r=i===4?4:(i===7?3:i%3),pool=[];HEROES.forEach(function(h,k){if(h.r===r)pool.push(k)});out.push({id:pool[i%pool.length],r:r,isNew:i===4})}showResults(out);break}
  }
  markDirty();if(G.hp>heroMax())G.hp=heroMax();renderAll();save();uiDirty=true;
  if(reopen)devRender();
}
document.addEventListener('click',function(ev){
  var t=ev.target.closest('[data-act="dev"]');if(t){devDo(t.dataset.d);return}
  if(ev.target.closest('.top h1')){
    var now=Date.now();devTaps=devTaps.filter(function(x){return now-x<3000});devTaps.push(now);
    if(devTaps.length>=7){devTaps=[];devOpen()}
  }
});
if(/[?&]debug\b/.test(location.search)){
  var devBtn=document.createElement('button');devBtn.className='devfab';devBtn.title='แผงผู้พัฒนา';devBtn.textContent='🛠️';
  devBtn.addEventListener('click',devOpen);document.body.appendChild(devBtn);
}
