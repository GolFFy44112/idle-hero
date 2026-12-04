'use strict';
var KEY='idle-hero-knight-v2';
var SAVE_VERSION=2; // see 'save format' below
var STARTING_GEMS=480; // 3 single hero pulls (160 each)

// ================= STATE =================
var SO=SLOTS;
function fresh(){return {v:SAVE_VERSION,gold:0,gems:STARTING_GEMS,souls:0,stage:1,runMax:1,best:1,bossGem:0,lv:{atk:0,spd:0,hp:0,crit:0,cdmg:0,gold:0},
 farm:false,auto:false,kills:0,gps:0,last:Date.now(),pity:0,pulls:0,
 heroes:{0:{lv:1,exp:0,star:1,sig:1,sk:[1,1,1]}},active:0,sel:0,
 inv:[],eq:{weapon:null,helm:null,armor:null,boots:null,ring:null},nid:1,autoSell:1,autoEquip:true,
 stones:0,prot:0,pets:{},petActive:-1,petSel:0,ppity:0,ppulls:0,st:{},ach:{},day:'',dq:null,shop:null,tix:5,dtier:1,autoSellWeak:true,protOn:true,spd:1}}
var S=fresh();
// ---- save format ----
// KEY stays 'idle-hero-knight-v2' so existing saves keep loading.
// S.v is the save schema version. Saves written before versioning have no v
// and are treated as version 1. To change the save format: bump SAVE_VERSION
// and add MIGRATIONS[old] that turns a version-old save into version old+1.
var MIGRATIONS={
  // 1 -> 2: version field introduced; data layout unchanged
  1:function(d){return d}
};
function migrate(d){
  var v=+d.v||1;
  while(v<SAVE_VERSION){if(MIGRATIONS[v])d=MIGRATIONS[v](d)||d;v++}
  d.v=Math.max(v,+d.v||1);
  return d;
}
// raw JSON string -> complete state object, or null if unusable
function parseSave(raw){
  try{
    var d=JSON.parse(raw);
    if(!d||typeof d!=='object'||Array.isArray(d))return null;
    d=migrate(d);
    var f=fresh();
    for(var k in f){if(d[k]!==undefined)f[k]=d[k]}
    for(var j in fresh().lv){if(!f.lv[j])f.lv[j]=0}
    if(!f.heroes||typeof f.heroes!=='object')f.heroes={};
    if(!f.heroes[0]&&Object.keys(f.heroes).length===0)f.heroes[0]=fresh().heroes[0];
    if(!f.heroes[f.active])f.active=+Object.keys(f.heroes)[0];
    return f;
  }catch(e){return null}
}
function load(){
  try{
    var raw=localStorage.getItem(KEY);if(!raw)return false;
    var f=parseSave(raw);if(!f)return false;
    S=f;return true;
  }catch(e){return false}
}
function save(){S.last=Date.now();S.v=SAVE_VERSION;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

// ---- export / import as text ----
var EXPORT_PREFIX='IDLEHERO1:';
function b64enc(str){return btoa(unescape(encodeURIComponent(str)))}
function b64dec(str){return decodeURIComponent(escape(atob(str)))}
function exportSave(){S.last=Date.now();S.v=SAVE_VERSION;return EXPORT_PREFIX+b64enc(JSON.stringify(S))}
// text -> state object or null. Accepts the exported code or plain JSON.
function decodeSave(text){
  text=String(text||'').trim();if(!text)return null;
  var raw=text;
  if(text.indexOf(EXPORT_PREFIX)===0){try{raw=b64dec(text.slice(EXPORT_PREFIX.length).replace(/\s+/g,''))}catch(e){return null}}
  var f=parseSave(raw);
  if(!f||!raw||raw.indexOf('"heroes"')<0)return null;
  return f;
}

// ================= HELPERS =================
var SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
function fmt(n){
  if(!isFinite(n))return '∞';
  if(n<1000)return n<10?(Math.round(n*10)/10).toString():Math.floor(n).toString();
  var i=Math.min(Math.floor(Math.log10(n)/3),SUF.length-1),v=n/Math.pow(10,i*3);
  return v.toFixed(v<10?2:v<100?1:0)+SUF[i];
}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function lerp(a,b,t){return a+(b-a)*t}
function ease(t){t=clamp(t,0,1);return t*t*(3-2*t)}
function hsl(h,s,l,a){return 'hsla('+(((h%360)+360)%360)+','+s+'%,'+l+'%,'+(a===undefined?1:a)+')'}
function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath()}
function toast(msg){var t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove('show')},3000)}
function zoneOf(n){return Math.floor((n-1)/10)}
function isBoss(n){return n%10===0}
function HD(){return HEROES[S.active]}
function HS(){return S.heroes[S.active]}
function scl(){return Math.pow(1.1,S.best*0.55)}
function stars(n){var s='';for(var i=0;i<5;i++)s+=i<n?'★':'<span style="opacity:.3">★</span>';return s}
function lvCap(h){return 50+10*(h.star-1)}
function expNeed(L){return 20*Math.pow(1.2,L-1)}

// ================= STATS =================
function atkOf(L){return (5+1.6*L)*Math.pow(1.045,L)*(1+0.1*S.souls)}
function spdOf(L){return Math.min(3.5,1+0.03*L)}
function hpOf(L){return (60+12*L)*Math.pow(1.04,L)*(1+0.1*S.souls)}
function critOf(L){return Math.min(0.8,0.05+0.008*L)}
function cdOf(L){return 1.8+0.05*L}
function gmOf(L){return (1+0.08*L)*(1+0.1*S.souls)}
function sigSp(hd,hs){var sp=SPEC[hd.sig.sp];return sp.v*Math.floor(hs.sig/5)}
function gearSum(){
  var g={atk:0,hp:0,spd:0,crit:0,cdmg:0,gold:0,boss:0,elem:0,skill:0,exp:0,drop:0,gem:0,cdr:0,ls:0,regen:0};
  SO.forEach(function(sl){var it=S.eq[sl];if(!it)return;g[it.main.s]+=it.main.v*(1+0.1*it.enh);it.af.forEach(function(a){g[a.s]+=a.v});if(it.sp)g[it.sp.s]+=it.sp.v});
  var p=pet();if(p)g[p.d.p.k]+=p.d.p.v*petMul(p.s);
  return g;
}
var dirty=true,stc=null;
function markDirty(){dirty=true}
function stats(){
  if(!dirty&&stc)return stc;
  var hd=HD(),hs=HS(),l=S.lv,g=gearSum(),R=ROLE[hd.role],rs=RSCALE[hd.r];
  var lvM=Math.pow(1.045,hs.lv-1)*(1+0.15*(hs.star-1));
  var sp=hd.sig.sp,spv=sigSp(hd,hs);
  var B=G.buffs;
  var atk=atkOf(l.atk)*R[0]*rs*lvM*(1+g.atk+0.15*hs.sig)*(1+(B.atk?B.atk.v:0));
  var hp=hpOf(l.hp)*R[1]*rs*lvM*(1+g.hp+(sp==='hp'?spv:0));
  var spd=Math.min(5,spdOf(l.spd)*R[2]*(1+0.04*hd.r)*(1+g.spd+(sp==='spd'?spv:0)+(B.spd?B.spd.v:0)));
  var crit=Math.min(.9,critOf(l.crit)+g.crit+(sp==='crit'?spv:0)+(B.crit?B.crit.v:0));
  var cd=cdOf(l.cdmg)+g.cdmg+(B.cdmg?B.cdmg.v:0);
  var gm=gmOf(l.gold)*(1+g.gold+(sp==='gold'?spv:0));
  stc={atk:atk,hp:hp,spd:spd,crit:crit,cd:cd,gm:gm,skill:(1+(sp==='skill'?spv:0))*(1+g.skill),boss:g.boss,elem:g.elem,exp:g.exp,drop:g.drop,gem:g.gem,cdr:g.cdr,ls:g.ls,regen:g.regen};
  dirty=false;return stc;
}

