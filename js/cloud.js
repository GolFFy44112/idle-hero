'use strict';
// ================= ACCOUNTS + CLOUD SAVE =================
// Talks to Supabase over plain REST (no SDK). Logic only: the screens are in account.js.
// Guest play is unaffected: without a config or a login nothing here runs.
// Everything async returns a Promise resolving to {ok:true,...} or {ok:false,err:'ข้อความไทย'}.
var SESSION_KEY='idle-hero-session';   // {access_token, refresh_token, expires_at, user:{id,email,name}}
var LINK_KEY='idle-hero-cloud-link';   // {uid, stamp}: account + cloud stamp this device last synced with
var CLOUD_SYNC_EVERY=60;               // seconds between automatic uploads
var LOCAL_SLACK=90*1000;               // local play newer than the last sync by less than this counts as "unchanged"

function cloudOn(){return !!(typeof CLOUD_CONFIG!=='undefined'&&CLOUD_CONFIG.url&&CLOUD_CONFIG.key)}
function cloudBase(){return String(CLOUD_CONFIG.url).replace(/\/+$/,'')}
function lsGet(k){try{var r=localStorage.getItem(k);return r?JSON.parse(r):null}catch(e){return null}}
function lsSet(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}}

var Cloud={session:lsGet(SESSION_KEY),link:lsGet(LINK_KEY),paused:false,busy:false,lastSync:0};
function cloudUser(){return Cloud.session&&Cloud.session.user||null}
function setSession(s){Cloud.session=s;lsSet(SESSION_KEY,s)}
function setLink(l){Cloud.link=l;lsSet(LINK_KEY,l)}

// ---- errors -> Thai ----
var AUTH_ERRORS={
  invalid_credentials:'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
  invalid_grant:'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
  user_already_exists:'อีเมลนี้สมัครไว้แล้ว ลองเข้าสู่ระบบแทน',
  email_exists:'อีเมลนี้สมัครไว้แล้ว ลองเข้าสู่ระบบแทน',
  weak_password:'รหัสผ่านง่ายเกินไป ใช้อย่างน้อย 6 ตัวอักษร',
  email_not_confirmed:'ยังไม่ได้ยืนยันอีเมล กดลิงก์ในอีเมลที่ส่งไปก่อน',
  email_address_invalid:'รูปแบบอีเมลไม่ถูกต้อง',
  validation_failed:'ข้อมูลไม่ถูกต้อง ตรวจอีเมลและรหัสผ่านอีกครั้ง',
  over_email_send_rate_limit:'ส่งอีเมลถี่เกินไป รอสักครู่แล้วลองใหม่',
  over_request_rate_limit:'ลองบ่อยเกินไป รอสักครู่แล้วลองใหม่',
  signup_disabled:'ตอนนี้ปิดรับสมัครสมาชิกอยู่'
};
function authErr(status,j){
  j=j||{};
  var code=j.error_code||j.code||j.error;
  if(code&&AUTH_ERRORS[code])return AUTH_ERRORS[code];
  var m=String(j.msg||j.error_description||j.message||'');
  if(/invalid login/i.test(m))return AUTH_ERRORS.invalid_credentials;
  if(/already registered/i.test(m))return AUTH_ERRORS.user_already_exists;
  if(/password should/i.test(m))return AUTH_ERRORS.weak_password;
  if(/not confirmed/i.test(m))return AUTH_ERRORS.email_not_confirmed;
  if(status===429)return AUTH_ERRORS.over_request_rate_limit;
  return 'เกิดข้อผิดพลาด ('+status+(m?': '+m:'')+')';
}
var NET_ERR='เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่';

// ---- HTTP ----
// -> Promise {status, json}; status 0 = network error
function cloudFetch(path,opt){
  opt=opt||{};
  var h={'apikey':CLOUD_CONFIG.key,'Content-Type':'application/json'};
  if(opt.token)h.Authorization='Bearer '+opt.token;
  for(var k in opt.headers||{})h[k]=opt.headers[k];
  var init={method:opt.method||'GET',headers:h};
  if(opt.body!==undefined)init.body=JSON.stringify(opt.body);
  if(opt.keepalive)init.keepalive=true;
  return fetch(cloudBase()+path,init).then(function(r){
    return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}return {status:r.status,json:j}});
  },function(){return {status:0,json:null}});
}
function sessionFrom(j){
  var u=j.user||{},md=u.user_metadata||{};
  return {access_token:j.access_token,refresh_token:j.refresh_token,
    expires_at:j.expires_at?j.expires_at*1000:Date.now()+(j.expires_in||3600)*1000,
    user:{id:u.id,email:u.email||'',name:md.name||String(u.email||'').split('@')[0]}};
}

// ---- auth ----
function validCreds(email,pass){
  email=String(email||'').trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return AUTH_ERRORS.email_address_invalid;
  if(String(pass||'').length<6)return AUTH_ERRORS.weak_password;
  return '';
}
function cloudSignUp(email,pass,name){
  var bad=validCreds(email,pass);if(bad)return Promise.resolve({ok:false,err:bad});
  name=String(name||'').trim().slice(0,20);
  return cloudFetch('/auth/v1/signup',{method:'POST',body:{email:String(email).trim(),password:pass,data:{name:name}}}).then(function(r){
    if(r.status===0)return {ok:false,err:NET_ERR};
    if(r.status>=400)return {ok:false,err:authErr(r.status,r.json)};
    // email confirmation on: no session yet, the player must click the link first
    if(!r.json||!r.json.access_token)return {ok:true,confirm:true};
    setSession(sessionFrom(r.json));return {ok:true,user:cloudUser()};
  });
}
function cloudSignIn(email,pass){
  if(!String(email||'').trim()||!pass)return Promise.resolve({ok:false,err:'กรอกอีเมลและรหัสผ่าน'});
  return cloudFetch('/auth/v1/token?grant_type=password',{method:'POST',body:{email:String(email).trim(),password:pass}}).then(function(r){
    if(r.status===0)return {ok:false,err:NET_ERR};
    if(r.status>=400||!r.json||!r.json.access_token)return {ok:false,err:authErr(r.status,r.json)};
    setSession(sessionFrom(r.json));return {ok:true,user:cloudUser()};
  });
}
function cloudSignOut(){
  var s=Cloud.session;setSession(null);Cloud.paused=false;
  if(!s)return Promise.resolve({ok:true});
  return cloudFetch('/auth/v1/logout',{method:'POST',token:s.access_token}).then(function(){return {ok:true}});
}
function cloudResetPassword(email){
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email||'').trim()))return Promise.resolve({ok:false,err:AUTH_ERRORS.email_address_invalid});
  return cloudFetch('/auth/v1/recover',{method:'POST',body:{email:String(email).trim()}}).then(function(r){
    if(r.status===0)return {ok:false,err:NET_ERR};
    if(r.status>=400)return {ok:false,err:authErr(r.status,r.json)};
    return {ok:true};
  });
}
// valid access token, refreshing it when it is about to expire. -> Promise token|null
function cloudToken(force){
  var s=Cloud.session;if(!s)return Promise.resolve(null);
  if(!force&&s.expires_at-Date.now()>60000)return Promise.resolve(s.access_token);
  return cloudFetch('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:s.refresh_token}}).then(function(r){
    if(r.status===0)return null;               // offline: keep the session, try later
    if(r.status>=400||!r.json||!r.json.access_token){setSession(null);return null} // refresh token dead: logged out
    var ns=sessionFrom(r.json);if(!ns.user.id)ns.user=s.user;
    setSession(ns);return ns.access_token;
  });
}
// authorised request; on 401 refreshes the token once and retries
function cloudAuthed(path,opt){
  return cloudToken().then(function(t){
    if(!t)return {status:401,json:null};
    opt.token=t;
    return cloudFetch(path,opt).then(function(r){
      if(r.status!==401)return r;
      return cloudToken(true).then(function(t2){if(!t2)return r;opt.token=t2;return cloudFetch(path,opt)});
    });
  });
}

// ---- cloud save ----
// -> {ok, save:{data,stamp}|null}
function cloudPull(){
  var u=cloudUser();if(!u)return Promise.resolve({ok:false,err:'ยังไม่ได้เข้าสู่ระบบ'});
  return cloudAuthed('/rest/v1/saves?select=data,stamp&user_id=eq.'+encodeURIComponent(u.id),{}).then(function(r){
    if(r.status===0)return {ok:false,err:NET_ERR};
    if(r.status>=400)return {ok:false,err:'โหลดเซฟจากคลาวด์ไม่ได้ ('+r.status+')'};
    var row=Array.isArray(r.json)&&r.json[0];
    return {ok:true,save:row?{data:row.data,stamp:+row.stamp}:null};
  });
}
// uploads `data`. `expect`: the stamp we believe is in the cloud (null = no row yet).
// If another device wrote in between, nothing is overwritten and {ok:false,conflict:true}.
function cloudPush(data,expect,keepalive){
  var u=cloudUser();if(!u)return Promise.resolve({ok:false,err:'ยังไม่ได้เข้าสู่ระบบ'});
  var stamp=+data.last||Date.now(),body={data:data,stamp:stamp,updated_at:new Date().toISOString()},req;
  if(expect==null){
    body.user_id=u.id;
    req=cloudAuthed('/rest/v1/saves',{method:'POST',body:body,keepalive:keepalive,headers:{Prefer:'return=minimal'}});
  }else{
    req=cloudAuthed('/rest/v1/saves?user_id=eq.'+encodeURIComponent(u.id)+'&stamp=eq.'+expect,
      {method:'PATCH',body:body,keepalive:keepalive,headers:{Prefer:'return=representation'}});
  }
  return req.then(function(r){
    if(r.status===0)return {ok:false,err:NET_ERR};
    if(r.status===409||(expect!=null&&r.status<300&&!(Array.isArray(r.json)&&r.json.length)))return {ok:false,conflict:true};
    if(r.status>=400)return {ok:false,err:'อัปโหลดเซฟไม่ได้ ('+r.status+')'};
    setLink({uid:u.id,stamp:stamp});
    return {ok:true,stamp:stamp};
  });
}

// ---- deciding which save wins ----
// local: state object on this device; remote: {data,stamp}|null; link: {uid,stamp}|null
// -> 'push' (cloud gets the local save), 'pull' (device takes the cloud save) or 'ask'
function syncPlan(local,remote,link,uid){
  if(!remote)return 'push';
  var mine=link&&link.uid===uid;
  if(mine&&remote.stamp===link.stamp)return 'push';                       // only this device played since the last sync
  if(mine&&(+local.last||0)<=link.stamp+LOCAL_SLACK)return 'pull';        // only the other device played
  return 'ask';                                                           // both changed, or a new account on this device
}
// short description of a save for the "which one?" screen
function saveSummary(d){
  d=d||{};
  var heroes=d.heroes?Object.keys(d.heroes).length:0;
  return {best:+d.best||1,souls:+d.souls||0,heroes:heroes,gems:+d.gems||0,last:+d.last||0};
}
// which save looks further along (for the recommended button)
function moreProgress(a,b){
  var x=saveSummary(a),y=saveSummary(b);
  if(x.souls!==y.souls)return x.souls>y.souls?'a':'b';
  if(x.best!==y.best)return x.best>y.best?'a':'b';
  return x.last>=y.last?'a':'b';
}

// ---- links from emails ----
// Confirm-email and reset-password links come back as #access_token=...&type=signup|recovery
function parseAuthHash(hash){
  var q={};String(hash||'').replace(/^#/,'').split('&').forEach(function(kv){var i=kv.indexOf('=');if(i>0)q[decodeURIComponent(kv.slice(0,i))]=decodeURIComponent(kv.slice(i+1).replace(/\+/g,' '))});
  return q.access_token?q:null;
}
// logs in from such a link. -> {ok, type}
function cloudFromHash(q){
  return cloudFetch('/auth/v1/user',{token:q.access_token}).then(function(r){
    if(r.status===0)return {ok:false,err:NET_ERR};
    if(r.status>=400||!r.json||!r.json.id)return {ok:false,err:'ลิงก์หมดอายุหรือใช้ไปแล้ว ลองใหม่อีกครั้ง'};
    setSession(sessionFrom({access_token:q.access_token,refresh_token:q.refresh_token,expires_at:+q.expires_at||0,expires_in:+q.expires_in||3600,user:r.json}));
    return {ok:true,type:q.type||''};
  });
}
function cloudSetPassword(pass){
  if(String(pass||'').length<6)return Promise.resolve({ok:false,err:AUTH_ERRORS.weak_password});
  return cloudAuthed('/auth/v1/user',{method:'PUT',body:{password:pass}}).then(function(r){
    if(r.status===0)return {ok:false,err:NET_ERR};
    if(r.status>=400)return {ok:false,err:authErr(r.status,r.json)};
    return {ok:true};
  });
}
