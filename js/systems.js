'use strict';
// ================= EXTRA SYSTEMS =================
function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function track(k,n){S.st[k]=(S.st[k]||0)+n;if(S.dq&&S.dq.prog)S.dq.prog[k]=(S.dq.prog[k]||0)+n;uiDirty=true}
function hashStr(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function genDaily(d){
  var x=hashStr(d)||1,rn=function(){x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
  var ids=DQP.map(function(q,i){return i}),list=[];
  for(var k=0;k<4;k++){var ix=Math.floor(rn()*ids.length),qi=ids.splice(ix,1)[0],tier=Math.floor(rn()*3);list.push({id:DQP[qi].id,qi:qi,tier:tier,n:DQP[qi].n[tier],claimed:false})}
  return {day:d,list:list,prog:{}};
}
function dailyCheck(silent){
  var d=today();
  if(S.day!==d){var first=!S.day;S.day=d;S.tix=5;S.shop={day:d,bought:{}};S.dq=genDaily(d);if(!first&&!silent)toast('🌅 วันใหม่! เควสต์ ร้านค้า และตั๋วดันเจี้ยนรีเซ็ตแล้ว');uiDirty=true}
  if(!S.dq||!S.shop){S.shop={day:d,bought:{}};S.dq=genDaily(d)}
}
function rwText(rw,m){
  var p=[];if(rw.gems)p.push(Math.round(rw.gems*m)+'💎');if(rw.stones)p.push(Math.round(rw.stones*m)+'💠');if(rw.prot)p.push(rw.prot+'🧿');if(rw.gold)p.push(fmt(Math.floor(150*scl()*rw.gold*m))+'🪙');return p.join(' ');
}
function rwAmt(rw,m){return {gems:rw.gems?Math.round(rw.gems*m):0,stones:rw.stones?Math.round(rw.stones*m):0,prot:rw.prot||0,gold:rw.gold?Math.floor(150*scl()*rw.gold*m):0}}
function addAmt(tot,a){tot.gems+=a.gems;tot.stones+=a.stones;tot.prot+=a.prot;tot.gold+=a.gold;return tot}
function payAmt(a){S.gems+=a.gems;S.stones+=a.stones;S.prot+=a.prot;S.gold+=a.gold;uiDirty=true}
function amtText(a){var p=[];if(a.gems)p.push(a.gems+'💎');if(a.stones)p.push(a.stones+'💠');if(a.prot)p.push(a.prot+'🧿');if(a.gold)p.push(fmt(a.gold)+'🪙');return p.join(' ')}
function giveRw(rw,m){var a=rwAmt(rw,m);payAmt(a);toast('🎁 รับรางวัล '+amtText(a))}
function claimDaily(i){var q=S.dq.list[i];if(q.claimed||(S.dq.prog[q.id]||0)<q.n)return;q.claimed=true;giveRw(DQP[q.qi].rw,1+q.tier*.6)}
function achClaimable(a){var v=a.val(),c=S.ach[a.id]||0,n=0;for(var i=c;i<a.th.length;i++){if(v>=a.th[i])n++;else break}return n}
function claimAch(id){
  var a=ACH.filter(function(x){return x.id===id})[0],c=S.ach[id]||0;
  if(!a||c>=a.th.length||a.val()<a.th[c])return;
  S.ach[id]=c+1;giveRw({gems:a.rw[c],stones:Math.floor(a.rw[c]/10)},1);
}
// one button for everything that is ready: daily quests, every reachable achievement tier, and the shop's free daily gift
function freeGiftReady(){return !!(S.shop&&!(S.shop.bought.free>0))}
function claimAllCount(){return claimableCount()+(freeGiftReady()?1:0)}
function claimAll(){
  var tot={gems:0,stones:0,prot:0,gold:0},n=0;
  if(S.dq)S.dq.list.forEach(function(q){if(q.claimed||(S.dq.prog[q.id]||0)<q.n)return;q.claimed=true;addAmt(tot,rwAmt(DQP[q.qi].rw,1+q.tier*.6));n++});
  ACH.forEach(function(a){var v=a.val(),c=S.ach[a.id]||0;while(c<a.th.length&&v>=a.th[c]){addAmt(tot,{gems:a.rw[c],stones:Math.floor(a.rw[c]/10),prot:0,gold:0});c++;n++}if(c>(S.ach[a.id]||0))S.ach[a.id]=c});
  if(freeGiftReady()){S.shop.bought.free=1;addAmt(tot,{gems:60,stones:5,prot:1,gold:0});n++}
  if(!n){toast('ยังไม่มีรางวัลให้รับ');return tot}
  payAmt(tot);toast('🎁 รับรางวัลทั้งหมด '+n+' รายการ: '+amtText(tot));
  return tot;
}
function claimableCount(){
  var n=0;if(S.dq)S.dq.list.forEach(function(q){if(!q.claimed&&(S.dq.prog[q.id]||0)>=q.n)n++});
  ACH.forEach(function(a){n+=achClaimable(a)});return n;
}
function renderQuests(){
  if(!S.dq)return;
  var ca=claimAllCount();
  var h='<div class="card claimall"><div><b>🎁 รับรางวัลทั้งหมด</b><div class="info">เควสต์รายวัน ความสำเร็จ และของขวัญฟรีในร้านค้า ในครั้งเดียว</div></div><button class="btn'+(ca?'':' no')+'" data-act="claimall">รับทั้งหมด'+(ca?' ('+ca+')':'')+'</button></div>';
  h+='<div class="card"><h2>📅 เควสต์รายวัน (รีเซ็ตทุกเที่ยงคืน)</h2>';
  S.dq.list.forEach(function(q,i){
    var d=DQP[q.qi],pr=Math.min(S.dq.prog[q.id]||0,q.n),done=pr>=q.n,m=1+q.tier*.6;
    h+='<div class="skr"><div class="ic">📌</div><div class="mid"><div class="nm">'+d.txt+' '+q.n+' <i>'+fmt(pr)+'/'+q.n+'</i></div><div class="bar"><i style="width:'+(pr/q.n*100)+'%"></i></div><div class="ds">รางวัล: '+rwText(d.rw,m)+'</div></div>'+
      (q.claimed?'<button class="btn sm no">รับแล้ว</button>':(done?'<button class="btn sm" data-act="claimq" data-i="'+i+'">รับ</button>':'<button class="btn sm no">ยังไม่ครบ</button>'))+'</div>';
  });
  h+='</div><div class="card"><h2>🏆 ความสำเร็จ</h2>';
  ACH.forEach(function(a){
    var c=S.ach[a.id]||0,v=a.val(),maxed=c>=a.th.length,tgt=maxed?a.th[a.th.length-1]:a.th[c],can=!maxed&&v>=tgt;
    h+='<div class="skr"><div class="ic">'+a.ic+'</div><div class="mid"><div class="nm">'+a.n+' <i>ระดับ '+c+'/'+a.th.length+'</i></div><div class="ds">'+a.desc+' '+fmt(Math.min(v,tgt))+' / '+fmt(tgt)+'</div><div class="bar"><i style="width:'+Math.min(100,v/tgt*100)+'%"></i></div></div>'+
      (maxed?'<button class="btn sm no">ครบแล้ว</button>':(can?'<button class="btn sm" data-act="claima" data-id="'+a.id+'">รับ '+a.rw[c]+'💎</button>':'<button class="btn sm no">'+a.rw[c]+' 💎</button>'))+'</div>';
  });
  $('p-quests').innerHTML=h+'</div>';
}

// ---- shop ----
function shopItems(){
  var fc=forgeCost(),s=scl();
  return [
   {id:'free',ic:'🎁',n:'ของขวัญรายวัน',d:'เพชร 60 + หินตีบวก 5 + ผ้ากันแตก 1',cost:0,cur:'free',lim:1},
   {id:'stones',ic:'💠',n:'หินตีบวก x10',d:'ใช้ตีบวกอุปกรณ์',cost:Math.floor(350*s),cur:'gold',lim:4},
   {id:'prot',ic:'🧿',n:'ผ้ากันแตก x1',d:'กันอุปกรณ์แตกเมื่อตีบวกพลาดที่ +10 ขึ้นไป',cost:60,cur:'gems',lim:3},
   {id:'chest',ic:'📦',n:'หีบอุปกรณ์เอพิกขึ้นไป',d:'ได้อุปกรณ์สุ่ม 1 ชิ้น (เอพิก+)',cost:Math.floor(fc*6),cur:'gold',lim:3},
   {id:'wchest',ic:'🌟',n:'หีบอาวุธเฉพาะด่าน',d:'สุ่มอาวุธเฉพาะด่านจากด่านที่เคยไปถึง',cost:250,cur:'gems',lim:1},
   {id:'tix',ic:'🎟️',n:'ตั๋วดันเจี้ยน x3',d:'เข้าดันเจี้ยนบอสเพิ่ม',cost:90,cur:'gems',lim:2},
   {id:'exp',ic:'🧪',n:'ยา EXP',d:'ให้ตัวละครในสนามได้ EXP เท่ากับ 1 เลเวล',cost:Math.floor(300*s),cur:'gold',lim:4},
   {id:'ptix',ic:'🐾',n:'หีบสัตว์เลี้ยง SR ขึ้นไป',d:'ได้สัตว์เลี้ยงระดับ SR ขึ้นไป 1 ตัว',cost:150,cur:'gems',lim:1}
  ];
}
function buyShop(id){
  var it=shopItems().filter(function(x){return x.id===id})[0],b=S.shop.bought[id]||0;
  if(!it||b>=it.lim)return;
  if(it.cur==='gold'){if(S.gold<it.cost)return;S.gold-=it.cost}else if(it.cur==='gems'){if(S.gems<it.cost)return;S.gems-=it.cost}
  S.shop.bought[id]=b+1;
  if(id==='free'){S.gems+=60;S.stones+=5;S.prot+=1;toast('🎁 รับ 60💎 5💠 1🧿')}
  else if(id==='stones'){S.stones+=10;toast('💠 +10 หินตีบวก')}
  else if(id==='prot'){S.prot+=1;toast('🧿 +1 ผ้ากันแตก')}
  else if(id==='chest'){var slot=SLOTS[Math.floor(Math.random()*5)],r=Math.max(3,dropR(zoneOf(S.best),2)),ni=genItem(r,slot);showGearPull([{it:ni,note:gainItem(ni)}],'📦 หีบอุปกรณ์')}
  else if(id==='wchest'){var n=1+Math.floor(Math.random()*S.best),sw=genStageWeapon(n);track('stageW',1);showGearPull([{it:sw,note:gainItem(sw)}],'🌟 หีบอาวุธเฉพาะด่าน')}
  else if(id==='tix'){S.tix+=3;toast('🎟️ +3 ตั๋ว')}
  else if(id==='exp'){var hs=HS();if(hs.lv<lvCap(hs)){hs.exp+=expNeed(hs.lv);levelCheck(S.active)}toast('🧪 เพิ่ม EXP แล้ว')}
  else if(id==='ptix'){showResultsX([petPullOne(true)],true);renderPets()}
  markDirty();renderShop();renderGear();uiDirty=true;save();
}
function renderShop(){
  if(!S.shop)return;
  var h='<div class="card"><h2>🛒 ร้านค้ารายวัน (สต็อกรีเซ็ตทุกเที่ยงคืน)</h2><div class="shopg">';
  shopItems().forEach(function(it){
    var b=S.shop.bought[it.id]||0,left=it.lim-b,cur=it.cur==='gold'?S.gold:(it.cur==='gems'?S.gems:1e99),ok=left>0&&cur>=it.cost;
    var pr=it.cur==='free'?'ฟรี':(it.cur==='gold'?fmt(it.cost)+' 🪙':it.cost+' 💎');
    h+='<div class="shi"><div style="font-size:28px">'+it.ic+'</div><b>'+it.n+'</b><div class="ds info">'+it.d+'</div><div class="info">เหลือ <b>'+left+'</b>/'+it.lim+' วันนี้</div>'+
      (left<=0?'<button class="btn sm no">หมดแล้ว</button>':'<button class="btn sm'+(ok?'':' no')+'" data-act="shop" data-id="'+it.id+'"'+(it.cur==='free'?'':' data-cost="'+it.cost+'" data-cur="'+it.cur+'"')+'>'+pr+'</button>')+'</div>';
  });
  $('p-shop').innerHTML=h+'</div></div>';
}

// ---- pets ----
function pet(){var id=S.petActive;return (id>=0&&S.pets[id])?{d:PETS[id],s:S.pets[id],id:id}:null}
function petMul(ps){return (1+0.12*(ps.lv-1))*(1+0.25*(ps.star-1))}
function petAv(d,ps){var m=petMul(ps),v=d.a.v;if(d.a.t==='stun')return v*(1+.02*(ps.lv-1));if(d.a.t==='heal')return Math.min(.6,v*m);if(d.a.t==='shield')return Math.min(.9,v*m);return v*m}
function petAct(){
  var p=pet();if(!p)return;var d=p.d,s=stats(),m=G.m,v=petAv(d,p.s),fm=frontMember(),mx=heroMax(fm),t=d.a.t;
  var fight=G.state==='fight'&&m&&m.hp>0;
  if((t==='strike'||t==='dot'||t==='stun'||t==='gold'||t==='buff')&&!fight)return;
  if((t==='heal'||t==='shield')&&(G.state==='hdead'||!fm))return;
  G.petT=d.a.cd;G.petAnim=.4;addText(PETX,GY-70,d.an,RCOL[d.r],14,-40);
  if(t==='strike'){fxAdd({k:'proj',x:PETX+24,y:GY-40,x2:m.x-10,y2:GY-55,max:.3,col:RCOL[d.r]});sched(.3,function(){if(mAlive(m))dealDamage(stats().atk*v,'skill')})}
  else if(t==='dot'){m.dots.push({dps:s.atk*v/5,t:5,col:'#8cff6a'})}
  else if(t==='stun'){m.stun=Math.max(m.stun,v*(m.boss?.5:1))}
  else if(t==='gold'){var g=m.gold*s.gm*v;S.gold+=g;G.gainWin+=g;addText(m.x,GY-150,'+'+fmt(g)+' 🪙','#ffd24d',18)}
  else if(t==='buff'){G.buffs.atk={v:Math.max(v,G.buffs.atk?G.buffs.atk.v:0),t:8};markDirty()}
  else if(t==='heal'){healTeam(v,true)}
  else if(t==='shield'){if(!G.shield||G.shield.v<mx*v)G.shield={v:mx*v,t:6}}
}
function drawPet(){
  var p=pet();if(!p)return;
  var d=p.d,t=G.time,walking=G.state==='walk';
  var bx=PETX,by=GY-8+(walking?-Math.abs(Math.sin(t*10))*6:Math.sin(t*3)*3)-(G.petAnim>0?Math.sin(G.petAnim/.4*Math.PI)*24:0);
  ctx.save();
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(bx,GY+2,14,4,0,0,6.3);ctx.fill();
  ctx.shadowColor=RCOL[d.r];ctx.shadowBlur=d.r>=2?14:6;
  var pf=0,hop=walking?Math.abs(Math.sin(t*10)):1;if(walking&&hop<.25)pf=2;else if(G.petAnim>0&&G.petAnim>.32)pf=2;else if((t%3.2)<.14)pf=1;
  ctx.save();ctx.translate(bx,GY);pxTierBack(d.r,t,2,32);ctx.restore();
  drawPetSprite(p.id,bx,by+8,2,pf);
  ctx.shadowBlur=0;ctx.save();ctx.translate(bx,GY);pxTierFront(d.r,t,2,32);ctx.restore();
  ctx.restore();
}
function petCost(){return Math.floor(300*Math.pow(1.1,S.best*.5))}
function petLvCost(lv){return Math.floor(120*Math.pow(1.3,lv-1)*scl())}
function petPullOne(guar){
  var r;
  if(S.ppity>=49)r=Math.random()<.2?4:3;
  else{var x=Math.random()*100,acc=0;r=0;for(var i=0;i<5;i++){acc+=RW[i];if(x<acc){r=i;break}}if(guar&&r<2)r=2}
  if(r>=3)S.ppity=0;else S.ppity++;
  var pool=[];PETS.forEach(function(p,i){if(p.r===r)pool.push(i)});
  var id=pool[Math.floor(Math.random()*pool.length)],res={id:id,r:r,isNew:false,starUp:false,refund:0};
  if(!S.pets[id]){S.pets[id]={lv:1,star:1};res.isNew=true;if(S.petActive<0)S.petActive=id}
  else if(S.pets[id].star<5){S.pets[id].star++;res.starUp=true;res.star=S.pets[id].star}
  else{res.refund=(r+1)*3;S.stones+=res.refund}
  S.ppulls++;markDirty();return res;
}
function doPetPull(n){
  var cost=n===10?Math.floor(petCost()*9.5):petCost();
  if(S.gold<cost){toast('🪙 ทองไม่พอ');return}
  S.gold-=cost;track('ppulls',n);var out=[];
  for(var i=0;i<n;i++)out.push(petPullOne(n===10&&i===9&&!out.some(function(x){return x.r>=2})));
  showResultsX(out,true);renderPets();save();
}
function petPortrait(i,locked){
  var key='p'+i+(locked?'L':'U');if(portCache[key])return portCache[key];
  var c=document.createElement('canvas');c.width=120;c.height=150;
  var save=ctx;ctx=c.getContext('2d');var d=PETS[i];
  var g=ctx.createLinearGradient(0,0,0,150);g.addColorStop(0,hsl(d.r*50+120,45,22));g.addColorStop(1,hsl(d.r*50+120,50,10));ctx.fillStyle=g;ctx.fillRect(0,0,120,150);
  var rg=ctx.createRadialGradient(60,80,5,60,80,70);rg.addColorStop(0,RCOL[d.r]+'66');rg.addColorStop(1,'transparent');ctx.fillStyle=rg;ctx.fillRect(0,0,120,150);
  if(locked&&'filter' in ctx)ctx.filter='brightness(0)';if(locked)ctx.globalAlpha=.55;
  ctx.save();ctx.translate(60,118);pxTierBack(d.r,.4,4,80);ctx.restore();
  drawPetSprite(i,60,112,5);
  ctx.save();ctx.translate(60,118);pxTierFront(d.r,.4,4,80);ctx.restore();
  ctx.filter='none';ctx.globalAlpha=1;
  var url=c.toDataURL();ctx=save;portCache[key]=url;return url;
}
function petFmt(k,v){return k==='regen'?(v*100).toFixed(2)+'%/วิ':Math.round(v*100)+'%'}
function petAbDesc(d,ps){
  var v=petAv(d,ps),t=d.a.t,c='ทุก '+d.a.cd+' วิ: ';
  if(t==='strike')return c+'โจมตี '+Math.round(v*100)+'% ของพลังโจมตี';
  if(t==='dot')return c+'พิษ '+Math.round(v*100)+'% ของพลังโจมตี นาน 5 วิ';
  if(t==='stun')return c+'สตัน '+v.toFixed(1)+' วิ (บอสครึ่งหนึ่ง)';
  if(t==='gold')return c+'เก็บทอง x'+v.toFixed(1)+' ของมอน';
  if(t==='buff')return c+'พลังโจมตี +'+Math.round(v*100)+'% นาน 8 วิ';
  if(t==='heal')return c+'ฟื้น HP '+Math.round(v*100)+'%';
  return c+'โล่ '+Math.round(v*100)+'% HP นาน 6 วิ';
}
function renderPets(){
  var h='<div class="banner" style="background:radial-gradient(circle at 50% 0%,#2fa86a 0%,#176040 45%,#0e3524 100%);border-color:#3fd48a"><h3>🐾 อัญเชิญสัตว์เลี้ยง</h3><p>ใช้ทองในเกมสุ่ม · สัตว์เลี้ยงทุกตัวมีสกิลติดตัว (โบนัสถาวร + สกิลอัตโนมัติ) · เจอซ้ำ = เพิ่มดาว</p></div>';
  h+='<div class="rates">';for(var i=4;i>=0;i--)h+='<span style="color:'+RCOL[i]+';border-color:'+RCOL[i]+'">'+RN[i]+' '+RW[i]+'%</span>';
  var pc=petCost();
  h+='</div><div class="card"><div class="info" style="text-align:center">การันตี SSR ขึ้นไปทุก 50 ครั้ง (สะสม <b>'+S.ppity+'/50</b>) · ซ้ำสูงสุดแล้วได้ 💠 หินตีบวก</div><div class="bar"><i style="width:'+(S.ppity/50*100)+'%"></i></div>';
  h+='<div class="row" style="justify-content:center;margin-top:8px"><button class="btn" data-act="pullp1" data-cost="'+pc+'" data-cur="gold">สุ่ม x1 · '+fmt(pc)+' 🪙</button><button class="btn blue" data-act="pullp10" data-cost="'+Math.floor(pc*9.5)+'" data-cur="gold">สุ่ม x10 · '+fmt(pc*9.5)+' 🪙</button></div></div>';
  h+='<div class="card"><h2>🐾 สัตว์เลี้ยง ('+Object.keys(S.pets).length+'/30) · เลือกได้ 1 ตัวเป็นคู่ใจ</h2><div class="grid">';
  PETS.forEach(function(d,i){
    var own=S.pets[i];
    h+='<div class="hc r'+d.r+(own?'':' lk')+(S.petSel===i?' sel':'')+(S.petActive===i?' act':'')+'" data-act="selpet" data-id="'+i+'"><img src="'+petPortrait(i,!own)+'"><span class="rb" style="color:'+RCOL[d.r]+'">'+RN[d.r]+'</span><div class="hn">'+(own?d.n:'???')+'</div><div class="hs">'+(own?stars(own.star):'🔒')+'</div></div>';
  });
  h+='</div></div>';
  var si=S.petSel,d2=PETS[si],ps=S.pets[si];
  if(!ps)h+='<div class="card"><div class="detail"><img src="'+petPortrait(si,true)+'"><div><b style="font-size:16px">??? <span style="color:'+RCOL[d2.r]+'">['+RN[d2.r]+']</span></b><div class="info">ยังไม่ได้สัตว์เลี้ยงตัวนี้ — ลองสุ่มดู!</div></div></div></div>';
  else{
    var mul=petMul(ps),c2=petLvCost(ps.lv);
    h+='<div class="card"><div class="detail"><img src="'+petPortrait(si)+'" style="border-color:'+RCOL[d2.r]+'"><div><div style="font-size:17px;font-weight:700">'+d2.e+' '+d2.n+' <span style="color:'+RCOL[d2.r]+';font-size:13px">['+RN[d2.r]+']</span></div><div style="color:var(--acc);font-size:15px">'+stars(ps.star)+'</div>'+
      '<div class="info">เลเวล <b>'+ps.lv+'</b>/'+PETMAX+' · ต่อเลเวล +12% · ต่อดาว +25%</div><div class="row" style="margin-top:8px">'+
      (S.petActive===si?'<button class="btn sm no">🐾 ติดตามอยู่</button>':'<button class="btn sm blue" data-act="setpet" data-id="'+si+'">🐾 ตั้งเป็นคู่ใจ</button>')+
      (ps.lv>=PETMAX?'<button class="btn sm no">เลเวลเต็ม</button>':'<button class="btn sm" data-act="petup" data-id="'+si+'" data-cost="'+c2+'" data-cur="gold">ให้อาหาร '+fmt(c2)+' 🪙</button>')+'</div></div></div>'+
      '<div class="skr"><div class="ic">🛡️</div><div class="mid"><div class="nm">โบนัสติดตัว</div><div class="ds">'+PK[d2.p.k][0]+' <b>+'+petFmt(d2.p.k,d2.p.v*mul)+'</b> (ใช้ได้เมื่อเป็นคู่ใจ)</div></div></div>'+
      '<div class="skr"><div class="ic">✨</div><div class="mid"><div class="nm">สกิลติดตัว: '+d2.an+'</div><div class="ds">'+petAbDesc(d2,ps)+'</div></div></div></div>';
  }
  $('p-pets').innerHTML=h;
}

// ---- dungeons ----
function dgLevel(t){return Math.max(5,S.best-8+t*5)}
function renderDungeon(){
  var h='<div class="card"><h2>🏰 ดันเจี้ยนบอสธาตุ</h2><div class="info">🎟️ ตั๋วที่เหลือ <b>'+S.tix+'</b> (รีเซ็ตเป็น 5 ทุกวัน) · ต้องเคยไปถึงด่าน 10 · มีเวลา 90 วิต่อบอส<br>รางวัล: เพชร 💠หินตีบวก 🧿ผ้ากันแตก อุปกรณ์เกรดสูงพร้อมสเตตัสธาตุ และโอกาสได้อาวุธเฉพาะด่าน</div><div class="modes" style="margin-top:8px">';
  DTIER.forEach(function(n,i){h+='<button class="mode'+(S.dtier===i?' on':'')+'" data-act="dtier" data-t="'+i+'">'+n+' (Lv.'+dgLevel(i)+')</button>'});
  h+='</div>';
  DUN.forEach(function(d,i){
    var adv=teamAdv(d.el),el=ELEMS[d.el],strong=0;for(var e=0;e<6;e++)if(BEATS[e]===d.el&&e!==d.el)strong=e;
    h+='<div class="skr" style="border-color:'+el.c+'"><div class="ic">'+el.ic+'</div><div class="mid"><div class="nm">'+d.n+' <i>ธาตุ'+el.n+'</i></div><div class="ds">บอส: <b>'+d.boss+'</b> · ธาตุที่ได้เปรียบ: '+ELEMS[strong].ic+' '+ELEMS[strong].n+' · ทีมตอนนี้ '+(adv>1?'<span class="up2">▲ ได้เปรียบ</span>':(adv<1?'<span class="dn">▼ เสียเปรียบ</span>':'เท่ากัน'))+'</div></div><button class="btn sm'+(S.tix>0&&S.best>=10&&G.mode!=='dungeon'?'':' no')+'" data-act="dgo" data-i="'+i+'">บุก 🎟️1</button></div>';
  });
  $('p-dungeon').innerHTML=h+'</div>';
}
function startDungeon(i){
  if(G.mode==='dungeon')return;
  if(S.best<10){toast('ต้องไปถึงด่าน 10 ก่อน');return}
  if(S.tix<=0){toast('ตั๋วหมดแล้ว — ซื้อเพิ่มที่ร้านค้า');return}
  S.tix--;
  var t=S.dtier,n=dgLevel(t),d=DUN[i];
  var m=makeMonster(n);
  m.boss=true;m.sc=1.7;m.kind=d.kind;m.hue=d.hue;m.el=d.el;m.name=d.boss;
  m.hp=m.max=14*Math.pow(1.2,n-1)*10;m.atk=3*Math.pow(1.15,n-1)*1.5;m.gold=3*Math.pow(1.17,n-1)*4;
  G.mode='dungeon';G.dg={i:i,tier:t,time:90,n:n};G.m=m;G.state='walk';G.stT=0;G.q=[];resetTeam();
  setTab('battle');toast('🏰 เข้า '+d.n+' — '+d.boss);uiDirty=true;
}
function showDgResult(win,lines,items){
  var h='<h3>'+(win?'🏆 ผ่านดันเจี้ยน!':'💀 ล้มเหลว')+'</h3><div class="card" style="text-align:left;font-size:13px">'+lines.map(function(x){return '<div>'+x+'</div>'}).join('');
  if(items.length){h+='<div style="margin-top:8px"><b>อุปกรณ์ที่ได้</b></div>';items.forEach(function(it){h+='<div style="color:'+GCOL[it.r]+'">'+(it.stg?'🌟 ':'')+it.nm+(it.sp?' · ✨'+STL[it.sp.s]+' +'+fmtS(it.sp.s,it.sp.v):'')+'</div>'});h+='<div class="info">(ถ้าเปิดขายอัตโนมัติ ชิ้นที่อ่อนกว่าที่สวมจะถูกขายให้)</div>'}
  $('mbox').innerHTML=h+'</div><button class="btn" data-act="closem">ตกลง</button>';$('modal').classList.add('on');
}
function dungeonWin(){
  var m=G.m,dg=G.dg,t=dg.tier,d=DUN[dg.i],s=stats();
  var gems=Math.round((20+15*t)*(1+s.gem)),stones=3+3*t+Math.floor(Math.random()*3),prot=Math.random()<.2+.15*t?1:0,gold=m.gold*3*s.gm;
  S.gems+=gems;S.stones+=stones;S.prot+=prot;S.gold+=gold;
  var lines=['💎 เพชร '+gems,'💠 หินตีบวก '+stones,'🪙 ทอง '+fmt(gold)];if(prot)lines.push('🧿 ผ้ากันแตก 1');
  var items=[];
  for(var k=0;k<2;k++){var slot=SLOTS[Math.floor(Math.random()*5)],it=genItem(dropR(zoneOf(dg.n),2+t),slot);it.sp={s:'elem',v:.1*(1+t*.4)*(.9+Math.random()*.2)};it.nm=it.nm+' ('+ELEMS[d.el].n+')';items.push(it)}
  if(Math.random()<.3+.15*t){items.push(genStageWeapon(Math.max(1,dg.n-Math.floor(Math.random()*8))));track('stageW',1)}
  items.forEach(function(it){gainItem(it)});
  track('dungeon',1);expGain(m);
  spark(m.x,GY-60,ELEMS[d.el].c,40,300);coins(m.x,GY-40,16);G.shake=12;
  G.state='mdead';G.stT=0;G.q=[];G.mode='stage';G.dg=null;
  showDgResult(true,lines,items);uiDirty=true;
}
function dungeonEnd(win,died){
  if(G.mode!=='dungeon')return;
  G.mode='stage';G.dg=null;
  showDgResult(false,[died?'ฮีโร่ล้มลงในดันเจี้ยน':'หมดเวลา!','ตั๋วถูกใช้ไปแล้ว — เสริมความแข็งแกร่งหรือเลือกธาตุที่ได้เปรียบแล้วลองใหม่'],[]);
  if(died)G.dgLost=true;else startWalk();
  uiDirty=true;
}

// ---- stage select ----
function goStage(n){
  if(G.mode==='dungeon'){toast('กำลังอยู่ในดันเจี้ยน');return}
  n=clamp(Math.round(n),1,S.runMax);
  S.stage=n;S.farm=n<S.runMax?true:S.farm;
  startWalk();buildSkills();uiDirty=true;toast('🗺️ ไปด่าน '+n+(S.farm?' (โหมดฟาร์ม)':''));
}
// everything the stage-detail popup shows (js/stagepop.js); kept here so it can be tested
var STAGE_KILL_T=8,BOSS_KILL_T=20; // seconds a "comfortable" kill should take
// team totals: damage adds up, and the monster must chew through every member's HP
function teamDps(){var t=0;teamIds().forEach(function(id){t+=heroDps(stats(id))});return t}
function teamHp(){var t=0;teamIds().forEach(function(id){t+=stats(id).hp});return t}
function heroPower(){return powerOf(teamDps(),teamHp())}
// best element matchup any team member has against element el
function teamAdv(el){var a=0;teamIds().forEach(function(id){a=Math.max(a,elemMult(HEROES[id].el,el,0))});return a}
function stageInfo(n){
  var z=zoneOf(n),boss=isBoss(n),el=ZONE_EL[z%7],ms=monStats(n),s=stats(),adj=ZONES[z%7].adj;
  var zm=ZONE_MON[z%7],kinds=boss?[zm[2]]:[zm[0],zm[1]];
  var mons=kinds.map(function(k){return {kind:k,hue:0,name:MNAME[k],boss:boss,fly:!!FLY[k]}});
  var flyFrac=mons.filter(function(m){return m.fly}).length/mons.length;
  var bossN=Math.ceil(n/10)*10,bk=ZONE_MON[zoneOf(bossN)%7][2];
  // recommended: kill one monster in ~8s (boss ~20s) and survive the hits taken meanwhile
  var T=boss?BOSS_KILL_T:STAGE_KILL_T,hitEvery=boss?1.3:1.5;
  var recDps=ms.hp/T,recHp=ms.atk*Math.ceil(T/hitEvery);
  var adv=teamAdv(el),edps=0,ehp=0;
  teamIds().forEach(function(id){var si=stats(id),he=HEROES[id].el,fk=1-flyFrac*(heroReach(id)==='melee'?1-FLY_MELEE:-(HEROES[id].cls==='ranged'?FLY_RANGED:0));
    edps+=heroDps(si)*elemMult(he,el,0)*(boss?1+(si.boss||0):1)*fk;ehp+=si.hp/elemIn(el,he)});
  var rec=powerOf(recDps,recHp),eff=powerOf(edps,ehp),ratio=eff/rec;
  var firstBoss=boss&&n>S.bossGem;
  return {n:n,zone:ZONES[z%7],el:el,boss:boss,mons:mons,bossN:bossN,bossName:MNAME[bk],bossKind:bk,bossHue:0,
    hp:ms.hp,atk:ms.atk,gold:ms.gold*s.gm,exp:expPerKillAt(n,boss),
    gems:boss?Math.round((8+(firstBoss?40+n:0))*(1+s.gem)):0,gemChance:boss?100:4,firstBoss:firstBoss,
    gearChance:boss?100:Math.round(12*(1+s.drop)),weapon:stageWeaponInfo(n),weaponChance:boss?25:4,
    adv:adv,fly:flyFrac>0,teamRanged:teamIds().some(function(id){return heroReach(id)==='ranged'}),rec:rec,power:heroPower(),effPower:eff,ratio:ratio,
    verdict:ratio>=1.5?0:(ratio>=1?1:(ratio>=.6?2:3)),locked:n>S.runMax,current:n===S.stage};
}
function expPerKillAt(n,boss){return 2*Math.pow(1.15,n-1)*(boss?5:1)*(1+stats().exp)}
function setHTML(el,h){if(el._h!==h){el._h=h;el.innerHTML=h}}
var lastQKey='',lastGearKey='';
function updExtra(){
  setHTML($('stgLbl'),(isBoss(S.stage)?'👑 ':'')+'ด่าน <b>'+S.stage+'</b> <small>/ '+S.runMax+'</small>');
  var inf=stageWeaponInfo(S.stage),z=zoneOf(S.stage),ze=ELEMS[ZONE_EL[z%7]],adv=teamAdv(ZONE_EL[z%7]);
  setHTML($('stgInfo'),'เขต: <b>'+ZONES[z%7].n+'</b> · ธาตุมอนหลัก: <b>'+ze.ic+' '+ze.n+'</b> · ทีมตอนนี้ '+(adv>1?'<span class="up2">▲ ได้เปรียบ</span>':(adv<1?'<span class="dn">▼ เสียเปรียบ</span>':'เท่ากัน'))+
    '<br>🌟 ดรอปเฉพาะด่านนี้: <b style="color:'+GCOL[inf.r]+'">'+inf.nm+'</b> — ✨'+STL[inf.sp.s]+' +'+fmtS(inf.sp.s,inf.sp.v)+' (โอกาสดรอป '+(isBoss(S.stage)?'25':'4')+'% ต่อมอน)');
  var q=claimableCount();$('tabQ').textContent='📜 เควสต์'+(q?' ('+q+')':'');
  if(tab==='quests'&&S.dq){var key=JSON.stringify(S.dq)+JSON.stringify(S.ach)+JSON.stringify(S.st)+JSON.stringify(S.shop&&S.shop.bought)+S.best;if(key!==lastQKey){lastQKey=key;renderQuests()}}
  if(tab==='gear'){var geq=EQ(gearHero()),gk=gearHero()+'|'+S.team.join(',')+'|'+S.inv.length+'|'+SO.map(function(sl){return geq[sl]?geq[sl].id+':'+geq[sl].enh:0}).join(',');if(gk!==lastGearKey){lastGearKey=gk;renderGear()}}
}

// ---- enhancement ----
var enhT=null,enhMsg='';
function enhItem(){if(!enhT)return null;return enhT.w==='eq'?EQ(enhT.hid)[enhT.slot]:S.inv.filter(function(x){return x.id===enhT.id})[0]}
function enhStones(it){return 1+Math.floor(it.enh/2)}
function enhModal(){
  var it=enhItem();
  if(!it){$('mbox').innerHTML='<h3>'+enhMsg+'</h3><button class="btn" data-act="closem">ปิด</button>';$('modal').classList.add('on');return}
  var rate=ENH_RATE[it.enh],need=enhStones(it),cost=enhCost(it),maxed=it.enh>=ENHMAX,risk=it.enh>=10;
  var cur=it.main.v*(1+.1*it.enh),nxt=it.main.v*(1+.1*(it.enh+1)),ok=!maxed&&S.stones>=need&&S.gold>=cost;
  var h='<h3>🔨 ตีบวกอุปกรณ์</h3><div class="card" style="text-align:left">'+itemHTML(it,'view');
  h+='<div class="info">'+STL[it.main.s]+' หลัก: <b>+'+fmtS(it.main.s,cur)+'</b>'+(maxed?'':' → <b>+'+fmtS(it.main.s,nxt)+'</b>')+'</div>';
  if(!maxed){
    h+='<div class="info">โอกาสสำเร็จ: <b style="color:'+(rate>=80?'#5df2a0':(rate>=40?'#ffd24d':'#ff6b8a'))+'">'+rate+'%</b> · ใช้ <b>'+need+'</b> 💠 (มี '+S.stones+') + <b>'+fmt(cost)+'</b> 🪙</div>';
    h+='<div class="info">'+(risk?'⚠️ ตั้งแต่ +10 ขึ้นไป ถ้าพลาดอุปกรณ์จะ<b class="dn">แตก</b> เว้นแต่ใช้ผ้ากันแตก':'✅ ต่ำกว่า +10 พลาดแล้วไม่แตกและไม่ลดเลเวล')+'</div>';
    h+='<div class="row" style="margin-top:6px"><button class="tog'+(S.protOn?' on':'')+'" data-act="prottog">🧿 ใช้ผ้ากันแตก (มี '+S.prot+')</button></div>';
  }else h+='<div class="info up2">+MAX แล้ว!</div>';
  if(enhMsg)h+='<div style="margin-top:8px;font-weight:700;font-size:15px;text-align:center">'+enhMsg+'</div>';
  h+='</div><div class="row" style="justify-content:center">'+(maxed?'':'<button class="btn'+(ok?'':' no')+'" data-act="enhgo">🔨 ตีบวก</button>')+'<button class="btn blue" data-act="closem">ปิด</button></div>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
}
function doEnhance(){
  var it=enhItem();if(!it||it.enh>=ENHMAX)return;
  var need=enhStones(it),cost=enhCost(it);
  if(S.stones<need||S.gold<cost){enhMsg='ทรัพยากรไม่พอ';enhModal();return}
  S.stones-=need;S.gold-=cost;track('enh',1);
  if(Math.random()*100<ENH_RATE[it.enh]){
    it.enh++;if(it.enh>(S.st.enhMax||0))S.st.enhMax=it.enh;enhMsg='✅ สำเร็จ! เป็น +'+it.enh;
  }else if(it.enh>=10){
    if(S.protOn&&S.prot>0){S.prot--;enhMsg='🧿 พลาด! แต่ผ้ากันแตกปกป้องไว้ — ยัง +'+it.enh}
    else{
      if(enhT.w==='eq')EQ(enhT.hid)[enhT.slot]=null;else S.inv=S.inv.filter(function(x){return x.id!==it.id});
      track('broke',1);enhMsg='💥 อุปกรณ์ "'+it.nm+'" แตก!';enhT=null;
    }
  }else enhMsg='❌ พลาด (ระดับไม่ลด)';
  markDirty();renderGear();uiDirty=true;enhModal();
}
function dismantle(id){
  var ix=S.inv.findIndex(function(x){return x.id===id});if(ix<0)return;
  var it=S.inv.splice(ix,1)[0],st=1+it.r*2+Math.floor(it.enh/2);S.stones+=st;toast('💠 แยกชิ้นส่วนได้หินตีบวก '+st);renderGear();uiDirty=true;
}

// ---- extra click actions ----
function extraClick(a,t){
  var id=+t.dataset.id;
  switch(a){
   case 'selpet':S.petSel=id;renderPets();return true;
   case 'setpet':if(S.pets[id]){S.petActive=id;G.petT=PETS[id].a.cd*.5;markDirty();renderPets();refreshUI();toast('🐾 '+PETS[id].n+' เป็นคู่ใจแล้ว')}return true;
   case 'petup':{var ps=S.pets[id];if(!ps||ps.lv>=PETMAX)return true;var c=petLvCost(ps.lv);if(S.gold>=c){S.gold-=c;ps.lv++;markDirty();renderPets();refreshUI()}return true}
   case 'pullp1':doPetPull(1);return true;
   case 'pullp10':doPetPull(10);return true;
   case 'claimq':claimDaily(+t.dataset.i);renderQuests();return true;
   case 'claima':claimAch(t.dataset.id);renderQuests();return true;
   case 'claimall':claimAll();renderQuests();renderShop();save();return true;
   case 'shop':buyShop(t.dataset.id);return true;
   case 'dtier':S.dtier=+t.dataset.t;renderDungeon();return true;
   case 'dgo':startDungeon(+t.dataset.i);return true;
   case 'stglist':openStageList(t.dataset.z===undefined?undefined:+t.dataset.z);return true;
   case 'stgpick':openStagePop(+t.dataset.n,true);return true;
   case 'stgpd':openStagePop(stgPopN+(+t.dataset.d));return true;
   case 'stggo':$('modal').classList.remove('on');goStage(stgPopN);return true;
   case 'enhopen':enhT=t.dataset.w==='eq'?{w:'eq',slot:t.dataset.slot,hid:gearHero()}:{w:'bag',id:id};enhMsg='';enhModal();return true;
   case 'enhgo':doEnhance();return true;
   case 'prottog':S.protOn=!S.protOn;enhModal();return true;
   case 'dismantle':dismantle(id);return true;
   case 'gearhero':gearSel=id;renderGear();return true;
   case 'autoweak':S.autoSellWeak=!S.autoSellWeak;renderGear();return true;
  }
  return false;
}

function levelCheck(id){
  var hs=S.heroes[id],cap=lvCap(hs);
  while(hs.lv<cap&&hs.exp>=expNeed(hs.lv)){hs.exp-=expNeed(hs.lv);hs.lv++;if(UNLOCK.indexOf(hs.lv)>0)toast('🔓 ปลดล็อกสกิลใหม่: '+HEROES[id].sk[UNLOCK.indexOf(hs.lv)].n)}
  if(hs.lv>=cap)hs.exp=0;
  markDirty();buildSkills();uiDirty=true;
}
function fmtS(s,v){return s==='regen'?(v*100).toFixed(2)+'%':(v*100).toFixed(v<.1?1:0)+'%'}
function itemHTML(it,acts){
  var cur=EQ(gearHero())[it.slot],d=itemScore(it)-itemScore(cur);
  var h='<div class="item" style="border-color:'+GCOL[it.r]+(it.stg?';box-shadow:0 0 10px '+GCOL[it.r]+'55':'')+'"><div style="font-size:22px">'+(it.stg?'🌟':SLOTI[it.slot])+'</div><div class="im"><b style="color:'+GCOL[it.r]+'">'+it.nm+(it.enh?' +'+it.enh:'')+'</b> <span style="color:var(--mute)">('+SLOTN[it.slot]+')</span><br>';
  h+=STL[it.main.s]+' <b>+'+fmtS(it.main.s,it.main.v*(1+.1*it.enh))+'</b>';
  it.af.forEach(function(a){h+=' · '+STL[a.s]+' +'+fmtS(a.s,a.v)});
  if(it.sp)h+='<br><span style="color:#ffd24d">✨ '+STL[it.sp.s]+' +'+fmtS(it.sp.s,it.sp.v)+'</span>';
  if(acts==='bag'){h+=' <span class="'+(d>0?'up2':'dn')+'">'+(cur?(d>0?'▲ ดีกว่า':'▼ ด้อยกว่า'):'▲ ช่องว่าง')+'</span>'}
  h+='</div>';
  if(acts==='bag')h+='<div class="ib"><button class="btn sm blue" data-act="equip" data-id="'+it.id+'">สวมใส่</button><button class="btn sm" data-act="enhopen" data-w="bag" data-id="'+it.id+'">ตีบวก</button><button class="btn sm" data-act="sell" data-id="'+it.id+'">ขาย '+fmt(sellVal(it))+'</button><button class="btn sm" data-act="dismantle" data-id="'+it.id+'">แยก 💠</button></div>';
  return h+'</div>';
}
// whose equipment the gear tab shows: a team member (or the hero opened from the hero popup)
var gearSel=-1;
function gearHero(){if(!S.heroes[gearSel])gearSel=S.team[0];return gearSel}
function renderGear(){
  var gh=gearHero(),ghd=HEROES[gh],eq=EQ(gh),ids=teamIds().slice();if(ids.indexOf(gh)<0)ids.push(gh);
  var h='<div class="card"><h2>🎒 อุปกรณ์ของ <span style="color:'+RCOL[ghd.r]+'">'+ghd.n+'</span> · 💠 หินตีบวก '+fmt(S.stones)+' · 🧿 ผ้ากันแตก '+S.prot+'</h2><div class="gsel">';
  ids.forEach(function(id){var hd=HEROES[id],k=S.team.indexOf(id);
    h+='<button class="gsb'+(id===gh?' on':'')+'" data-act="gearhero" data-id="'+id+'"><img src="'+portrait(id)+'"><span>'+(k>=0?(k+1)+'. ':'')+hd.n+'</span></button>'});
  h+='</div><div class="slots">';
  SO.forEach(function(sl){
    var it=eq[sl];
    h+='<div class="slot" style="border-color:'+(it?GCOL[it.r]:'var(--line)')+'"><div class="sh">'+SLOTI[sl]+' '+SLOTN[sl]+'</div>';
    if(!it)h+='<b style="color:var(--mute)">— ว่าง —</b>';
    else{
      h+='<b style="color:'+GCOL[it.r]+'">'+(it.stg?'🌟 ':'')+it.nm+(it.enh?' +'+it.enh:'')+'</b>'+STL[it.main.s]+' +'+fmtS(it.main.s,it.main.v*(1+.1*it.enh));
      it.af.forEach(function(a){h+='<br><span style="color:var(--mute)">'+STL[a.s]+' +'+fmtS(a.s,a.v)+'</span>'});
      if(it.sp)h+='<br><span style="color:#ffd24d">✨ '+STL[it.sp.s]+' +'+fmtS(it.sp.s,it.sp.v)+'</span>';
      h+='<div style="margin-top:6px">'+(it.enh>=ENHMAX?'<button class="btn sm no">+MAX</button>':'<button class="btn sm" data-act="enhopen" data-w="eq" data-slot="'+sl+'">🔨 ตีบวก +'+it.enh+'</button>')+'</div>';
    }
    h+='</div>';
  });
  h+='</div></div>';
  var fc=forgeCost();
  h+='<div class="card"><h2>🎲 ตู้สุ่มอุปกรณ์ & ตั้งค่า</h2><div class="row"><button class="btn" data-act="forge1" data-cost="'+fc+'" data-cur="gold">สุ่ม x1 · '+fmt(fc)+' 🪙</button><button class="btn" data-act="forge10" data-cost="'+Math.floor(fc*9.5)+'" data-cur="gold">สุ่ม x10 · '+fmt(fc*9.5)+' 🪙</button></div>';
  h+='<div class="row" style="margin-top:10px"><button class="tog'+(S.autoSellWeak?' on':'')+'" data-act="autoweak">💰 ขายอัตโนมัติ: ของที่อ่อนกว่าที่สวม '+(S.autoSellWeak?'(เปิด)':'(ปิด)')+'</button><button class="tog'+(S.autoEquip?' on':'')+'" data-act="autoeq">สวมใส่ของดีกว่าอัตโนมัติ</button><button class="tog" data-act="sellall">ขายของในคลังที่ไม่ดีกว่าที่สวม</button></div></div>';
  var inv=S.inv.slice().sort(function(a,b){return b.r-a.r||itemScore(b)-itemScore(a)});
  h+='<div class="card"><h2>📦 คลัง ('+inv.length+'/80)</h2><div class="bag">';
  if(!inv.length)h+='<div class="info">ว่างเปล่า — ปราบมอนเพื่อรับของดรอป หรือใช้ตู้สุ่ม</div>';
  inv.forEach(function(it){h+=itemHTML(it,'bag')});
  $('p-gear').innerHTML=h+'</div></div>';
}

