'use strict';
// ================= STAGE DETAIL POPUP =================
// Picking a stage (±1/±10/max buttons, the slider, or tapping the stage label) opens this
// instead of jumping straight there. Numbers come from stageInfo() in systems.js.
var stgPopN=1,monCache={};
var VERDICT=[['ง่าย','#5df2a0'],['พอไหว','#ffd24d'],['ยาก','#ff9a3a'],['อันตราย','#ff6b8a']];
var MONICON={slime:'🟢',bat:'🦇',goblin:'👺',skeleton:'💀',ghost:'👻',golem:'🗿'};
function monThumb(kind,hue,boss){
  var key=kind+hue+(boss?'B':'');if(monCache[key])return monCache[key];
  var url='';
  try{
    var c=document.createElement('canvas');c.width=120;c.height=110;
    var save=ctx;ctx=c.getContext('2d');
    try{
      ctx.translate(60,100);var sc=boss?.85:.95;ctx.scale(sc,sc);
      var top=DRAW[kind](1,hue);
      if(boss){ctx.fillStyle='#ffd24d';ctx.beginPath();var cy=-top+4;ctx.moveTo(-14,cy);ctx.lineTo(-14,cy-14);ctx.lineTo(-7,cy-6);ctx.lineTo(0,cy-18);ctx.lineTo(7,cy-6);ctx.lineTo(14,cy-14);ctx.lineTo(14,cy);ctx.closePath();ctx.fill()}
      url=c.toDataURL();
    }finally{ctx=save}
  }catch(e){url=''}
  monCache[key]=url;return url;
}
function monCard(kind,hue,name,boss,note){
  var src=monThumb(kind,hue,boss);
  return '<div class="spmon'+(boss?' boss':'')+(note?' next':'')+'">'+(src?'<img src="'+src+'" alt="">':'<div class="smic">'+MONICON[kind]+'</div>')+'<div>'+(boss?'👑 ':'')+name+'</div>'+(note?'<small>'+note+'</small>':'')+'</div>';
}
function openStagePop(n){
  n=clamp(Math.round(n),1,S.runMax);stgPopN=n;
  var I=stageInfo(n),ze=ELEMS[I.el],zn=I.zone,v=VERDICT[I.verdict],inDg=G.mode==='dungeon';
  var h='<div class="sp"><div class="sphead" style="background:linear-gradient(180deg,'+zn.sky[0]+','+zn.ground[1]+')">'+
    '<div class="spnav"><button class="btn sm" data-act="stgpd" data-d="-10">-10</button><button class="btn sm" data-act="stgpd" data-d="-1">◀</button>'+
    '<div class="spttl"><b>'+(I.boss?'👑 ':'')+'ด่าน '+n+'</b><small>/ '+S.runMax+'</small></div>'+
    '<button class="btn sm" data-act="stgpd" data-d="1">▶</button><button class="btn sm" data-act="stgpd" data-d="10">+10</button></div>'+
    '<div class="spzone">เขต <b>'+zn.n+'</b> · ธาตุมอนหลัก <b style="color:'+ze.c+'">'+ze.ic+' '+ze.n+'</b>'+(I.current?' · <span class="up2">📍 อยู่ด่านนี้</span>':'')+'</div></div>';
  // enemies
  h+='<div class="spsec"><h4>'+(I.boss?'👑 บอสประจำด่าน':'👾 มอนที่จะเจอ')+'</h4><div class="spmons">'+
    I.mons.map(function(m){return monCard(m.kind,m.hue,m.name,m.boss)}).join('')+
    (I.boss?'':monCard(I.bossKind,I.bossHue,I.bossName,true,'รออยู่ที่ด่าน '+I.bossN))+
    '</div><div class="spgrid"><div>❤️ HP มอน<b>'+fmt(I.hp)+'</b></div><div>⚔️ พลังโจมตีมอน<b>'+fmt(I.atk)+'</b></div>'+
    '<div>🔥 ธาตุ<b>'+ze.ic+' '+ze.n+' (70%)</b></div><div>⚖️ ธาตุของคุณ<b>'+(I.adv>1?'<span class="up2">▲ ได้เปรียบ</span>':(I.adv<1?'<span class="dn">▼ เสียเปรียบ</span>':'เท่ากัน'))+'</b></div></div></div>';
  // rewards
  var w=I.weapon;
  h+='<div class="spsec"><h4>🎁 รางวัลต่อตัว</h4><div class="spgrid"><div>🪙 ทอง<b>'+fmt(I.gold)+'</b></div><div>📈 EXP<b>'+fmt(I.exp)+'</b></div>'+
    '<div>💎 เพชร<b>'+(I.boss?I.gems+(I.firstBoss?' (ผ่านครั้งแรก!)':''):'2 (โอกาส 4%)')+'</b></div><div>🎒 อุปกรณ์<b>'+(I.boss?'ดรอปแน่นอน':'โอกาส '+I.gearChance+'%')+'</b></div></div>'+
    '<div class="spweap" style="border-color:'+GCOL[w.r]+'">🌟 อาวุธเฉพาะด่าน: <b style="color:'+GCOL[w.r]+'">'+w.nm+'</b><br><span>✨'+STL[w.sp.s]+' +'+fmtS(w.sp.s,w.sp.v)+' · โอกาสดรอป '+I.weaponChance+'% ต่อมอน</span></div></div>';
  // recommended power
  var pc=Math.min(100,I.ratio/1.5*100);
  h+='<div class="spsec"><h4>💪 พลังแนะนำ</h4><div class="sppow"><div>แนะนำ<b>'+fmt(I.rec)+'</b></div><div>พลังของคุณ<b>'+fmt(I.power)+'</b></div><div>ประเมิน<b style="color:'+v[1]+'">'+v[0]+'</b></div></div>'+
    '<div class="bar sppbar"><i style="width:'+pc+'%;background:'+v[1]+'"></i></div><div class="info">คิดจากดาเมจ/วิและ HP ของตัวละครในสนาม รวมผลธาตุแล้ว (ประมาณการ)</div></div>';
  h+='<div class="row" style="justify-content:center;margin-top:10px">'+
    (inDg?'<button class="btn no">อยู่ในดันเจี้ยน</button>':'<button class="btn" data-act="stggo">⚔️ '+(I.current?'เริ่มด่านนี้ใหม่':'ไปด่านนี้')+(n<S.runMax?' (ฟาร์ม)':'')+'</button>')+
    '<button class="btn blue" data-act="closem">ยกเลิก</button></div></div>';
  $('mbox').innerHTML=h;$('modal').classList.add('on');
}
