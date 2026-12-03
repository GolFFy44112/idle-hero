'use strict';
// ================= GEAR =================
function dropR(z,b){
  var base=[60,30,10,3,.8,.15],tot=0,w=[];
  for(var r=0;r<6;r++){w[r]=base[r]*(1+(0.25*z+b)*r);tot+=w[r]}
  var x=Math.random()*tot;for(r=0;r<6;r++){x-=w[r];if(x<=0)return r}
  return 0;
}
function genItem(r,slot){
  var main=MAINST[slot],pool=Object.keys(AFB).filter(function(k){return k!==main});
  var it={id:S.nid++,slot:slot,r:r,enh:0,main:{s:main,v:RBASE[slot][r]*(.9+Math.random()*.2)},af:[]};
  for(var i=0;i<NAFF[r];i++){var ix=Math.floor(Math.random()*pool.length),k=pool.splice(ix,1)[0];it.af.push({s:k,v:AFB[k]*(.6+Math.random()*.8)*(1+r*.45)})}
  var nn=NOUN[slot];it.nm=nn[Math.floor(Math.random()*nn.length)]+' '+GRN[r];
  return it;
}
function itemScore(it){
  if(!it)return 0;
  var s=it.main.v*(1+0.1*it.enh)*SW[it.main.s];
  it.af.forEach(function(a){s+=a.v*SW[a.s]});if(it.sp)s+=it.sp.v*SW[it.sp.s];return s*100;
}
function sellVal(it){return Math.floor(15*Math.pow(it.r+1,2)*Math.pow(1.1,S.best*.6)*(1+it.enh*.3))}
function enhCost(it){return Math.floor(60*(it.r+1)*Math.pow(1.35,it.enh)*Math.pow(1.1,S.best*.6))}
function forgeCost(){return Math.floor(60*Math.pow(1.1,S.best*.62))}
function gainItem(it,fromForge){
  var cur=S.eq[it.slot],note='';
  if(S.autoEquip&&(!cur||itemScore(it)>itemScore(cur))){
    S.eq[it.slot]=it;markDirty();
    if(cur){if(S.autoSellWeak&&!cur.enh&&!cur.stg)S.gold+=sellVal(cur);else addInv(cur)}
    note='สวมใส่อัตโนมัติ';
  }else if(S.autoSellWeak&&cur&&itemScore(it)<=itemScore(cur)){S.gold+=sellVal(it);return}
  else addInv(it);
  addText(HX+10,GY-190,'🎁 '+it.nm,GCOL[it.r],17,-45);
  if(it.r>=3||it.stg)toast('🎁 ได้ '+it.nm+' ('+SLOTN[it.slot]+')'+(note?' · '+note:''));
}
function addInv(it){if(S.inv.length>=80){S.gold+=sellVal(it);return}S.inv.push(it)}
function dropGear(z,b){
  var slot=SLOTS[Math.floor(Math.random()*5)],r=dropR(z,b);
  gainItem(genItem(r,slot));uiDirty=true;
}

// ================= GACHA =================
function pullOne(guar){
  var r;
  if(S.pity>=49)r=Math.random()<.2?4:3;
  else{var x=Math.random()*100,acc=0;r=0;for(var i=0;i<5;i++){acc+=RW[i];if(x<acc){r=i;break}}if(guar&&r<2)r=2}
  if(r>=3)S.pity=0;else S.pity++;
  var pool=[];HEROES.forEach(function(h,i){if(h.r===r)pool.push(i)});
  var id=pool[Math.floor(Math.random()*pool.length)];
  var res={id:id,r:r,isNew:false,starUp:false,refund:0};
  if(!S.heroes[id]){S.heroes[id]={lv:1,exp:0,star:1,sig:1,sk:[1,1,1]};res.isNew=true}
  else if(S.heroes[id].star<5){S.heroes[id].star++;res.starUp=true;res.star=S.heroes[id].star}
  else{res.refund=20*(r+1);S.gems+=res.refund}
  S.pulls++;markDirty();return res;
}
function doPull(n){
  var cost=n===10?1500:160;
  if(S.gems<cost){toast('💎 เพชรไม่พอ — ปราบบอสเพื่อรับเพชรเพิ่ม');return}
  S.gems-=cost;track('pulls',n);var out=[];
  for(var i=0;i<n;i++)out.push(pullOne(n===10&&i===9&&!out.some(function(x){return x.r>=2})));
  showResults(out);renderAll();save();
}
function showResults(out){
  var h='<h3>🎰 ผลกาชา</h3><div class="gres'+(out.length===1?' one':'')+'">';
  out.forEach(function(r,i){
    var hd=HEROES[r.id],tag=r.isNew?'NEW!':(r.starUp?'★ ดาว '+r.star:(r.refund?'ซ้ำสูงสุด +'+r.refund+'💎':''));
    h+='<div class="gc'+(r.r>=3?' big':'')+'" style="border-color:'+RCOL[r.r]+';color:'+RCOL[r.r]+';animation-delay:'+(i*0.12)+'s"><img src="'+portrait(r.id)+'"><div class="gn">'+hd.n+'</div><div class="gt">['+RN[r.r]+'] '+hd.c+'</div><div class="gt">'+tag+'</div></div>';
  });
  h+='</div><button class="btn" data-act="closem">ตกลง</button>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
}

