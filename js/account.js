'use strict';
// ================= ACCOUNT SCREENS + SYNC LOOP =================
// UI for cloud.js. Loaded after ui.js/main.js; guest play never depends on it.
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function openModal(h){$('mbox').innerHTML=h;$('modal').classList.add('on')}
function closeModal(){$('modal').classList.remove('on')}
function timeAgo(t){
  if(!t)return '-';var s=Math.max(0,(Date.now()-t)/1000);
  if(s<60)return 'เมื่อสักครู่';if(s<3600)return Math.floor(s/60)+' นาทีที่แล้ว';
  if(s<86400)return Math.floor(s/3600)+' ชม. ที่แล้ว';return Math.floor(s/86400)+' วันที่แล้ว';
}

function renderAccountChip(){
  var u=cloudUser(),c=$('cAcc');if(!c)return;
  c.textContent=u?'👤 '+u.name:'👤 เข้าสู่ระบบ';
  c.classList.toggle('acc-on',!!u);
}

// ---- screens ----
function showAccount(){
  if(!cloudOn()){
    openModal('<h3>👤 บัญชีผู้เล่น</h3><div class="info">ระบบบัญชีและเซฟออนไลน์<b>ยังไม่เปิดใช้งาน</b><br>ตอนนี้เล่นแบบผู้เล่นทั่วไป (guest) เซฟเก็บอยู่ในเครื่องนี้<br>ถ้าจะย้ายเครื่อง ใช้ 📤 ส่งออกเซฟ / 📥 นำเข้าเซฟ ในแท็บ ✨ เกิดใหม่</div><button class="btn" data-act="closem">ปิด</button>');
    return;
  }
  var u=cloudUser();
  if(u)return showProfile();
  showAuthForm('login');
}
function showAuthForm(mode,msg){
  var reg=mode==='register',fg=mode==='forgot';
  var title=reg?'📝 สมัครสมาชิก':fg?'🔑 ลืมรหัสผ่าน':'👤 เข้าสู่ระบบ';
  var h='<h3>'+title+'</h3>';
  if(!fg)h+='<div class="acc-tabs"><button class="mode'+(reg?'':' on')+'" id="accTabLogin">เข้าสู่ระบบ</button><button class="mode'+(reg?' on':'')+'" id="accTabReg">สมัครสมาชิก</button></div>';
  h+='<form class="accform" id="accForm" novalidate>';
  if(reg)h+='<label>ชื่อในเกม<input id="accName" maxlength="20" autocomplete="nickname" placeholder="เช่น อัศวินทอง"></label>';
  h+='<label>อีเมล<input id="accEmail" type="email" autocomplete="email" placeholder="you@example.com"></label>';
  if(!fg)h+='<label>รหัสผ่าน<input id="accPass" type="password" autocomplete="'+(reg?'new-password':'current-password')+'" placeholder="อย่างน้อย 6 ตัวอักษร"></label>';
  if(reg)h+='<label>ยืนยันรหัสผ่าน<input id="accPass2" type="password" autocomplete="new-password"></label>';
  h+='<div class="info" id="accMsg">'+esc(msg||'')+'</div>';
  h+='<button class="btn full" id="accGo" type="submit">'+(reg?'สมัครสมาชิก':fg?'ส่งลิงก์ตั้งรหัสใหม่':'เข้าสู่ระบบ')+'</button></form>';
  h+='<div class="info acc-note">'+(fg?'<a href="#" id="accBack">← กลับไปหน้าเข้าสู่ระบบ</a>':(reg?'':'<a href="#" id="accForgot">ลืมรหัสผ่าน?</a> · ')+'เข้าสู่ระบบแล้วเซฟจะถูกเก็บบนคลาวด์ เล่นต่อเครื่องไหนก็ได้')+'</div>';
  h+='<button class="btn" data-act="closem">เล่นต่อแบบไม่ล็อกอิน</button>';
  openModal(h);
  if(!fg){$('accTabLogin').onclick=function(){showAuthForm('login')};$('accTabReg').onclick=function(){showAuthForm('register')}}
  if($('accForgot'))$('accForgot').onclick=function(e){e.preventDefault();showAuthForm('forgot')};
  if($('accBack'))$('accBack').onclick=function(e){e.preventDefault();showAuthForm('login')};
  (reg?$('accName'):$('accEmail')).focus();
  $('accForm').addEventListener('submit',function(e){
    e.preventDefault();
    var btn=$('accGo'),out=$('accMsg'),email=$('accEmail').value;
    if(btn.disabled)return;
    if(reg&&$('accPass').value!==$('accPass2').value){out.textContent='❌ รหัสผ่านสองช่องไม่ตรงกัน';return}
    btn.disabled=true;out.textContent='⏳ กำลังดำเนินการ...';
    var p=reg?cloudSignUp(email,$('accPass').value,$('accName').value):fg?cloudResetPassword(email):cloudSignIn(email,$('accPass').value);
    p.then(function(r){
      btn.disabled=false;
      if(!r.ok){out.textContent='❌ '+r.err;return}
      if(fg){out.textContent='📧 ถ้ามีบัญชีนี้อยู่ เราส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมลแล้ว';return}
      if(r.confirm){showAuthForm('login','📧 สมัครสำเร็จ! เปิดอีเมลแล้วกดลิงก์ยืนยัน จากนั้นเข้าสู่ระบบได้เลย');return}
      renderAccountChip();closeModal();toast('👋 ยินดีต้อนรับ '+r.user.name);
      startCloudSync();
    });
  });
}
function showProfile(){
  var u=cloudUser(),st=Cloud.paused?'⏸️ หยุดซิงก์ชั่วคราว (รอเลือกเซฟ)':Cloud.lastSync?'☁️ ซิงก์ล่าสุด '+timeAgo(Cloud.lastSync):'⏳ ยังไม่ได้ซิงก์';
  openModal('<h3>👤 '+esc(u.name)+'</h3><div class="card" style="display:inline-block;text-align:left;line-height:1.9">📧 '+esc(u.email)+'<br>'+st+'</div>'+
    '<div class="info">เซฟจะอัปโหลดขึ้นคลาวด์อัตโนมัติทุก 1 นาทีและตอนปิดเกม</div>'+
    '<div class="row" style="justify-content:center"><button class="btn blue" id="accSync">☁️ ซิงก์ตอนนี้</button><button class="btn" id="accOut">ออกจากระบบ</button><button class="btn" data-act="closem">ปิด</button></div>'+
    '<div class="info" id="accMsg"></div>');
  $('accSync').onclick=function(){$('accMsg').textContent='⏳ กำลังซิงก์...';startCloudSync(true)};
  armed($('accOut'),'ออกจากระบบ? กดอีกครั้ง',function(){
    var u0=cloudUser();save();
    pushNow().then(function(){return cloudSignOut()}).then(function(){
      renderAccountChip();closeModal();toast('ออกจากระบบแล้ว เซฟของ '+u0.name+' ยังอยู่บนคลาวด์');
    });
  });
}
function summaryHtml(title,d,rec){
  var s=saveSummary(d);
  return '<div class="card acc-pick'+(rec?' rec':'')+'"><b>'+title+'</b>'+(rec?' <small>(คืบหน้ามากกว่า)</small>':'')+
    '<div class="info" style="text-align:left;line-height:1.8">🏆 ด่านสูงสุด '+s.best+'<br>✨ วิญญาณ '+fmt(s.souls)+'<br>🧑‍🤝‍🧑 ตัวละคร '+s.heroes+' ตัว<br>💎 เพชร '+fmt(s.gems)+'<br>🕒 เล่นล่าสุด '+timeAgo(s.last)+'</div></div>';
}
function showConflict(remote){
  Cloud.paused=true;
  var rec=moreProgress(S,remote.data);
  openModal('<h3>☁️ พบเซฟ 2 ชุด</h3><div class="info">เซฟในเครื่องนี้กับเซฟบนคลาวด์ไม่ตรงกัน เลือกชุดที่จะเล่นต่อ <b>อีกชุดจะถูกแทนที่</b></div>'+
    '<div class="acc-cols">'+summaryHtml('📱 ในเครื่องนี้',S,rec==='a')+summaryHtml('☁️ บนคลาวด์',remote.data,rec==='b')+'</div>'+
    '<div class="row" style="justify-content:center"><button class="btn" id="useLocal">ใช้เซฟในเครื่องนี้</button><button class="btn blue" id="useCloud">ใช้เซฟบนคลาวด์</button></div>'+
    '<div class="info" id="accMsg"></div>');
  armed($('useLocal'),'แทนที่เซฟบนคลาวด์? กดอีกครั้ง',function(){
    save();cloudPush(S,remote.stamp).then(function(r){
      if(r.conflict)return startCloudSync(true);
      if(!r.ok){$('accMsg').textContent='❌ '+r.err;return}
      Cloud.remoteStamp=r.stamp;Cloud.paused=false;Cloud.lastSync=Date.now();closeModal();toast('☁️ อัปโหลดเซฟในเครื่องขึ้นคลาวด์แล้ว');
    });
  });
  armed($('useCloud'),'แทนที่เซฟในเครื่อง? กดอีกครั้ง',function(){
    useCloudSave(remote);Cloud.paused=false;
  });
}
// replaces the local game with the cloud save; offline rewards cover the time since it was written
function useCloudSave(remote){
  var f=parseSave(JSON.stringify(remote.data));if(!f){toast('❌ เซฟบนคลาวด์เสียหาย');return}
  var away=(Date.now()-f.last)/1000;
  S=f;dailyCheck(true);resetRuntime();closeModal();
  Cloud.remoteStamp=remote.stamp;setLink({uid:cloudUser().id,stamp:remote.stamp});Cloud.lastSync=Date.now();
  save();renderAll();toast('☁️ โหลดเซฟจากคลาวด์แล้ว');
  applyOffline(away);
}

// ---- sync ----
// pulls the cloud save and decides push / pull / ask
function startCloudSync(manual){
  if(!cloudOn()||!cloudUser()||Cloud.busy)return Promise.resolve();
  Cloud.busy=true;
  return cloudPull().then(function(r){
    Cloud.busy=false;
    if(!cloudUser()){renderAccountChip();if(manual)toast('เซสชันหมดอายุ เข้าสู่ระบบใหม่อีกครั้ง');return}
    if(!r.ok){if(manual)toast('❌ '+r.err);return}
    var plan=syncPlan(S,r.save,Cloud.link,cloudUser().id);
    if(plan==='pull')return useCloudSave(r.save);
    if(plan==='ask')return showConflict(r.save);
    save();
    return cloudPush(S,r.save?r.save.stamp:null).then(function(p){
      if(p.conflict)return startCloudSync(manual);
      if(!p.ok){if(manual)toast('❌ '+p.err);return}
      Cloud.remoteStamp=p.stamp;Cloud.paused=false;Cloud.lastSync=Date.now();
      if(manual){closeModal();toast('☁️ ซิงก์เซฟเรียบร้อย')}
    });
  });
}
// regular upload; if another device wrote meanwhile, stop and ask
function pushNow(keepalive){
  if(!cloudOn()||!cloudUser()||Cloud.paused||Cloud.busy||Cloud.remoteStamp===undefined)return Promise.resolve();
  Cloud.busy=true;
  return cloudPush(S,Cloud.remoteStamp,keepalive).then(function(r){
    Cloud.busy=false;
    if(r.ok){Cloud.remoteStamp=r.stamp;Cloud.lastSync=Date.now();return}
    if(r.conflict){toast('☁️ มีการเล่นจากเครื่องอื่น เลือกเซฟที่จะใช้');return startCloudSync()}
    if(!cloudUser())renderAccountChip();
  });
}

function showNewPassword(){
  openModal('<h3>🔑 ตั้งรหัสผ่านใหม่</h3><form class="accform" id="accForm" novalidate><label>รหัสผ่านใหม่<input id="accPass" type="password" autocomplete="new-password" placeholder="อย่างน้อย 6 ตัวอักษร"></label><div class="info" id="accMsg"></div><button class="btn full" id="accGo" type="submit">บันทึกรหัสผ่าน</button></form>');
  $('accPass').focus();
  $('accForm').addEventListener('submit',function(e){
    e.preventDefault();var btn=$('accGo');if(btn.disabled)return;btn.disabled=true;$('accMsg').textContent='⏳ กำลังบันทึก...';
    cloudSetPassword($('accPass').value).then(function(r){
      btn.disabled=false;if(!r.ok){$('accMsg').textContent='❌ '+r.err;return}
      closeModal();toast('🔑 เปลี่ยนรหัสผ่านแล้ว');startCloudSync();
    });
  });
}

$('cAcc').addEventListener('click',showAccount);
renderAccountChip();
var authHash=cloudOn()&&parseAuthHash(location.hash);
if(authHash){
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  cloudFromHash(authHash).then(function(r){
    renderAccountChip();
    if(!r.ok){toast('❌ '+r.err);return}
    if(r.type==='recovery')return showNewPassword();
    toast('✅ ยืนยันอีเมลแล้ว ยินดีต้อนรับ '+cloudUser().name);startCloudSync();
  });
}else if(cloudOn()&&cloudUser())startCloudSync();
setInterval(function(){if(!document.hidden)pushNow()},CLOUD_SYNC_EVERY*1000);
document.addEventListener('visibilitychange',function(){if(document.hidden)pushNow(true);else startCloudSync()});
window.addEventListener('pagehide',function(){pushNow(true)});
