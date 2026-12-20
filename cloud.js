(function(){
var U='https://eijqkqdjkgfseykghofj.supabase.co';
var K='sb_publishable_1eapR9qprPKILPltpiNwaQ_aevcqLr6';
var LS='cg1',SK='cg_sess',FL='cg_synced',RV='cg_rev',DY='cg_dirty',BS='cg_base';
var set0=Storage.prototype.setItem;
try{var ctab=localStorage.getItem('cg_tab');if(ctab!==null){var cs0=JSON.parse(localStorage.getItem('cg1')||'null');if(cs0&&typeof cs0==='object'){cs0.tab=Number(ctab);set0.call(localStorage,'cg1',JSON.stringify(cs0))}}}catch(e){}
var S=null,CID=null,ready=false,tm=null,ov=null,busy=false,lastSig='';
try{S=JSON.parse(localStorage.getItem(SK))}catch(e){}
function H(t){var h={'apikey':K,'Content-Type':'application/json'};if(t)h['Authorization']='Bearer '+t;return h}
function J(r){return r.json().catch(function(){return {}})}
function keep(d){S={at:d.access_token,rt:d.refresh_token,uid:d.user.id,exp:Date.now()+(d.expires_in-60)*1000};set0.call(localStorage,SK,JSON.stringify(S))}
function tok(){
if(!S)return Promise.reject();
if(Date.now()<S.exp)return Promise.resolve(S.at);
return fetch(U+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:H(),body:JSON.stringify({refresh_token:S.rt})}).then(J).then(function(d){if(!d.access_token)throw 0;keep(d);return S.at})
}
function api(p,m,b,x){
return tok().then(function(t){var h=H(t);if(x)for(var k in x)h[k]=x[k];return fetch(U+'/rest/v1/'+p,{method:m||'GET',headers:h,body:b?JSON.stringify(b):undefined})}).then(function(r){if(!r.ok)return J(r).then(function(j){var e=new Error(String(j&&(j.message||j.hint)||''));e.status=r.status;e.code=j&&j.code;throw e});return J(r)})
}
/* ---- حماية المزامنة: لا كتابة فوق ما تغيّر في السحابة، ولا رفع نسخة فارغة ---- */
var wn=null;
function warn(t){
if(!wn){wn=document.createElement('div');wn.style.cssText='position:fixed;bottom:0;left:0;right:0;z-index:99998;background:#fdecea;color:#8a1c12;padding:10px 12px;font-size:13px;text-align:center;direction:rtl;font-family:system-ui,Tahoma,Arial,sans-serif;border-top:1px solid #e0a39c';wn.onclick=function(){if(wn){wn.remove();wn=null}};document.body.appendChild(wn)}
wn.textContent=t
}
function unwarn(){if(wn){wn.remove();wn=null}}
function why(e){return e&&e.status?'رمز '+e.status+(e.code?' / '+e.code:'')+(e.message?': '+e.message:''):'لا اتصال بالسحابة'}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
/* دمج ثلاثي: الأساس (آخر ما اتفق عليه) + تعديلي + ما في السحابة، مفتاحًا مفتاحًا */
function mergeData(base,local,remote){
var out={},keys={},k;
[base,local,remote].forEach(function(o){for(k in (o||{}))keys[k]=1});
for(k in keys){
var b=base?base[k]:undefined,l=local[k],r=remote[k];
if(same(l,r)){if(l!==undefined)out[k]=l;continue}
if(base&&same(l,b)){if(r!==undefined)out[k]=r;continue}
if(base&&same(r,b)){if(l!==undefined)out[k]=l;continue}
if(Array.isArray(l)&&Array.isArray(r)){
var bs={},rs={},ls={},m=r.slice();
if(Array.isArray(b))b.forEach(function(x){bs[JSON.stringify(x)]=1});
r.forEach(function(x){rs[JSON.stringify(x)]=1});
l.forEach(function(x){ls[JSON.stringify(x)]=1});
l.forEach(function(x){var s=JSON.stringify(x);if(!rs[s]&&!bs[s])m.push(x)});
out[k]=m.filter(function(x){var s=JSON.stringify(x);return !(bs[s]&&!ls[s])});
}else if(typeof l==='number'&&typeof r==='number'){out[k]=Math.max(l,r)}
else if(r!==undefined){out[k]=r}else{out[k]=l}
}
return out
}
function numOf(s){var m=/(\d{5})/.exec(String(s||''));return m?Number(m[1]):0}
function renumber(e,max){var m=/(\d{5})/.exec(String(e.no||''));if(!m)return e;var x=JSON.parse(JSON.stringify(e));x.no=String(x.no).replace(/\d{5}/,String(max+1).padStart(5,'0'));return x}
function uniqueMp(serverMp,localMp){
 var seen={},max=0,out=[];
 (serverMp||[]).forEach(function(x){seen[String(x.no)]=1;max=Math.max(max,numOf(x.no))});
 (localMp||[]).forEach(function(x){max=Math.max(max,numOf(x.no))});
 var sj={};(serverMp||[]).forEach(function(x){sj[JSON.stringify(x)]=1});
 (localMp||[]).forEach(function(x){
  if(sj[JSON.stringify(x)]){out.push(x);return}
  if(seen[String(x.no)]){max++;x=renumber(x,max-1)}
  seen[String(x.no)]=1;max=Math.max(max,numOf(x.no));out.push(x)
 });
 return out
}
/* الدور يأتي من حساب الدخول (جدول profiles) وليس من بيانات الشركة المشتركة */
function myRole(){var r=localStorage.getItem('cg_role');if(r==='both')return sessionStorage.getItem('cg_as')==='supervisor'?'supervisor':'manager';return r==='supervisor'?'supervisor':(r==='manager'?'manager':null)}
function fixRole(){var r=myRole();if(!r)return;try{var c=JSON.parse(localStorage.getItem(LS)||'null');if(c&&typeof c==='object'&&c.role!==r){c.role=r;set0.call(localStorage,LS,JSON.stringify(c))}}catch(e){}try{if(window.S&&window.S.role!==r){window.S.role=r;if(window.draw)window.draw()}}catch(e){}}
function withTab(data){var cur={};try{cur=JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){}var o=JSON.parse(JSON.stringify(data||{}));delete o.tab;if(cur.tab!==undefined)o.tab=cur.tab;var mr=myRole();if(mr)o.role=mr;return o}
function noTab(d){var o=JSON.parse(JSON.stringify(d||{}));delete o.tab;delete o.role;return o}
function applyLocal(){
try{if(window.cgApply&&window.S){var cur=JSON.parse(localStorage.getItem(LS)||'{}');var tab=window.S.tab;var n=JSON.parse(JSON.stringify(cur));if(tab!==undefined)n.tab=tab;window.S=n;window.cgApply();return true}}catch(e){}
return false
}
function sig(v){try{var o=JSON.parse(String(v||'{}'));delete o.tab;delete o.role;return JSON.stringify(o)}catch(e){return String(v||'')}}
function getRev(){return localStorage.getItem(RV)}
function setRev(v){set0.call(localStorage,RV,v)}
function setDirty(v){set0.call(localStorage,DY,v?'1':'0')}
function isDirty(){return localStorage.getItem(DY)==='1'}
function hasData(row){return !!(row&&row.data&&Object.keys(row.data).length)}
function pullRemote(){return api('company_data?select=data,updated_at&company_id=eq.'+CID)}
function adopt(row,note){
if(!note&&sig(localStorage.getItem(LS))===sig(JSON.stringify(withTab(row.data)))){setRev(row.updated_at);setDirty(false);set0.call(localStorage,BS,JSON.stringify(row.data));return}
var cur=localStorage.getItem(LS);
if(cur&&cur!==JSON.stringify(row.data))set0.call(localStorage,'cg_prev',JSON.stringify({t:Date.now(),d:cur}));
set0.call(localStorage,LS,JSON.stringify(withTab(row.data)));
setRev(row.updated_at);setDirty(false);set0.call(localStorage,BS,JSON.stringify(row.data));
sessionStorage.setItem(FL,'1');
if(note)sessionStorage.setItem('cg_note','1');
if(!(!note&&applyLocal()))location.reload()
}
function mergeIn(row){
var local={},base=null;
try{local=JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){}
try{base=JSON.parse(localStorage.getItem(BS))}catch(e){}
set0.call(localStorage,'cg_conflict',JSON.stringify({t:Date.now(),d:localStorage.getItem(LS)}));
set0.call(localStorage,LS,JSON.stringify(withTab(mergeData(noTab(base),noTab(local),noTab(row.data)))));
set0.call(localStorage,BS,JSON.stringify(row.data));
setRev(row.updated_at);setDirty(true);
sessionStorage.setItem(FL,'1');sessionStorage.setItem('cg_note','m');
var n=Number(sessionStorage.getItem('cg_mc')||0)+1;sessionStorage.setItem('cg_mc',String(n));
if(!applyLocal())location.reload()
}
function conflict(retry){
set0.call(localStorage,'cg_conflict',JSON.stringify({t:Date.now(),d:localStorage.getItem(LS)}));
return pullRemote().then(function(r){
var row=r&&r[0];
if(hasData(row)){if(Number(sessionStorage.getItem('cg_mc')||0)>=5)adopt(row,true);else mergeIn(row);return}
if(row&&!retry){setRev(row.updated_at);busy=false;return push(true)}
})
}
function push(retry,plain){
if(!ready||!CID||busy||!isDirty())return Promise.resolve();
var raw=localStorage.getItem(LS),d;
try{d=noTab(JSON.parse(raw||'{}'))}catch(e){return Promise.resolve()}
if(!plain&&localStorage.getItem('cg_role')==='manager'&&sessionStorage.getItem('cg_as')!=='supervisor'){
 busy=true;
 return pullRemote().then(function(r){
  var row=r&&r[0];
  if(!hasData(row)){busy=false;return push(retry,true)}
  var merged=JSON.parse(JSON.stringify(row.data));merged.mp=uniqueMp(row.data.mp,d.mp||[]);
  return api('company_data?company_id=eq.'+CID+'&updated_at=eq.'+encodeURIComponent(row.updated_at),'PATCH',{data:merged,updated_at:new Date().toISOString()},{'Prefer':'return=representation'})
   .then(function(a){
    if(a&&a[0]){unwarn();setRev(a[0].updated_at);set0.call(localStorage,BS,JSON.stringify(a[0].data));var same2=sig(localStorage.getItem(LS))===sig(JSON.stringify(a[0].data));if(!same2){set0.call(localStorage,LS,JSON.stringify(withTab(a[0].data)));lastSig=sig(JSON.stringify(a[0].data));setDirty(false);busy=false;if(!applyLocal()){if(!sessionStorage.getItem('cg_reloaded_'+a[0].updated_at)){sessionStorage.setItem('cg_reloaded_'+a[0].updated_at,'1');location.reload()}}return}setDirty(false);lastSig=sig(raw);busy=false;return}
    busy=false;return push(true)
   })
 }).catch(function(){busy=false})
}
busy=true;
var rev=getRev(),now=new Date().toISOString(),req;
if(rev)req=api('company_data?company_id=eq.'+CID+'&updated_at=eq.'+encodeURIComponent(rev),'PATCH',{data:d,updated_at:now},{'Prefer':'return=representation'});
else req=api('company_data?on_conflict=company_id','POST',[{company_id:CID,data:d,updated_at:now}],{'Prefer':'resolution=ignore-duplicates,return=representation'});
return req.then(function(a){
if(a&&a[0]){
unwarn();setRev(a[0].updated_at);lastSig=sig(raw);set0.call(localStorage,BS,raw);sessionStorage.removeItem('cg_mc');
if(sig(localStorage.getItem(LS))===lastSig)setDirty(false);else{clearTimeout(tm);tm=setTimeout(function(){push()},500)}
busy=false;return
}
return conflict(retry)
}).catch(function(){}).then(function(){busy=false})
}
function refresh(){
if(!ready||!CID||busy)return Promise.resolve();
if(isDirty())return push();
return pullRemote().then(function(r){
var row=r&&r[0];
if(hasData(row)&&row.updated_at!==getRev())adopt(row,false)
}).catch(function(){})
}
Storage.prototype.setItem=function(k,v){
if(k===LS){try{var tv=JSON.parse(v).tab;if(tv!==undefined)set0.call(localStorage,'cg_tab',String(tv))}catch(e){}}
set0.apply(this,arguments);
if(k===LS&&ready&&sig(v)!==lastSig){setDirty(true);clearTimeout(tm);tm=setTimeout(function(){push()},1500)}
};
document.addEventListener('visibilitychange',function(){
if(document.hidden){clearTimeout(tm);push()}else refresh()
});
setInterval(function(){
if(document.hidden||!ready)return;
var a=document.activeElement,t=a&&a.tagName;
if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT')return;
refresh()
},45000);
/* ---- الواجهة ---- */
function box(h){if(!ov){ov=document.createElement('div');ov.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;z-index:99999;background:#faf7f0;display:flex;align-items:center;justify-content:center;padding:20px;direction:rtl;font-family:system-ui,Tahoma,Arial,sans-serif;color:#2a2418';document.body.appendChild(ov)}ov.innerHTML=h}
function done(){if(ov){ov.remove();ov=null}}
function note(){
var kind=sessionStorage.getItem('cg_note');
if(!kind)return;
sessionStorage.removeItem('cg_note');
var n=document.createElement('div');
n.textContent=kind==='m'?'ℹ️ تغيّرت البيانات من جهاز آخر، فدُمج تعديلك معها ولم يضِع شيء.':'⚠️ تغيّرت البيانات من جهاز آخر فتم تحديثها هنا. نسخة تعديلك الأخير محفوظة احتياطيًا في هذا الهاتف.';
n.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99998;background:#fff3cd;color:#5c4400;padding:10px 12px;font-size:14px;text-align:center;direction:rtl;font-family:system-ui,Tahoma,Arial,sans-serif;border-bottom:1px solid #e0c36a';
n.onclick=function(){n.remove()};
document.body.appendChild(n);
setTimeout(function(){n.remove()},15000)
}
function login(msg){
var st='width:100%;padding:12px;margin:6px 0;border:1px solid #e6dcc3;border-radius:8px;font-size:16px;direction:ltr;box-sizing:border-box';
box('<div style="width:100%;max-width:360px"><h2 style="text-align:center">Cloud Gold ☁️</h2><input id="cge" type="email" placeholder="البريد الإلكتروني" style="'+st+'"><input id="cgp" type="password" placeholder="كلمة المرور" style="'+st+'"><button id="cgb" style="width:100%;padding:12px;margin-top:8px;border:0;border-radius:8px;background:#8a6508;color:#fff;font-size:16px;font-weight:700">دخول</button><p id="cgm" style="color:#c62828;text-align:center">'+(msg||'')+'</p></div>');
document.getElementById('cgb').onclick=function(){
var e=document.getElementById('cge').value.trim(),p=document.getElementById('cgp').value;
document.getElementById('cgm').textContent='جاري الدخول...';
fetch(U+'/auth/v1/token?grant_type=password',{method:'POST',headers:H(),body:JSON.stringify({email:e,password:p})}).then(J).then(function(d){if(!d.access_token){return login('رُفض الدخول: '+(d.error_code||d.msg||d.error_description||'بلا رمز'))}
if(d.access_token){keep(d);boot()}else login('البريد أو كلمة المرور غير صحيحة')
}).catch(function(){login('تعذّر الاتصال بالإنترنت')})
}
}
function out(){
var b=document.createElement('button');b.textContent='خروج ☁';
b.style.cssText='position:fixed;top:6px;left:6px;z-index:60;font-size:11px;padding:3px 8px;border:1px solid #e6dcc3;border-radius:10px;background:#fff;color:#7a6f5a;opacity:.8';
b.onclick=function(){if(!confirm('تسجيل الخروج؟'))return;clearTimeout(tm);push().then(function(){
if(isDirty()&&!confirm('لم تُحفظ آخر تعديلاتك في السحابة (قد يكون الإنترنت ضعيفًا). الخروج الآن قد يفقدها. هل تخرج رغم ذلك؟'))return;
localStorage.removeItem(SK);localStorage.removeItem(LS);localStorage.removeItem('cg_role');localStorage.removeItem(RV);localStorage.removeItem(DY);localStorage.removeItem(BS);sessionStorage.removeItem('cg_as');sessionStorage.removeItem(FL);location.reload()})};
document.body.appendChild(b)
}
function go(){fixRole();lastSig=sig(localStorage.getItem(LS));if(!localStorage.getItem(BS)&&!isDirty())set0.call(localStorage,BS,localStorage.getItem(LS));ready=true;if(window.cgApply)window.cgApply();done();out();note()}
function boot(){
box('<p>جاري المزامنة...</p>');
api('profiles?select=company_id,role&user_id=eq.'+S.uid).then(function(a){
if(!a||!a[0]||!a[0].company_id){S=null;localStorage.removeItem(SK);localStorage.removeItem('cg_role');return login('هذا الحساب غير مربوط بشركة')}
CID=a[0].company_id;var R=String(a[0].role||'').toLowerCase(),role=/both|معا/.test(R)?'both':(/super|oper|مسي|مشغل/.test(R)?'supervisor':'manager');set0.call(localStorage,'cg_role',role);
return pullRemote().then(function(r){
var row=r&&r[0],rev=getRev(),dirty=isDirty();
if(hasData(row)){
if(row.updated_at===rev){go();if(dirty)push();return}
if(!rev||!dirty){adopt(row,false);return}
if(Number(sessionStorage.getItem('cg_mc')||0)>=5){set0.call(localStorage,'cg_conflict',JSON.stringify({t:Date.now(),d:localStorage.getItem(LS)}));adopt(row,true)}else mergeIn(row);
return
}
if(row)setRev(row.updated_at);else localStorage.removeItem(RV);
setDirty(true);go();push()
})
}).catch(function(){login('تعذّر الاتصال، تحقق من الإنترنت ثم حاول مجدداً')})
}
function start(){if(!S)login();else boot()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* ---- رمز نهاية كل مكينة: يُطبَّق بعد تحميل index.html ----
   السبب: index.html يستعمل S.mc لعدد المكائن، ودالة genMCode كانت تستعمله أيضًا لقائمة الرموز فتتعطل.
   هنا تُحفظ الرموز في S.mcodes (قائمة خاصة بكل شركة، لا يتكرر فيها رمز). */
window.addEventListener('DOMContentLoaded',function(){
try{
if(typeof window.genMCode==='function'){
window.genMCode=function(){
var s=window.S;if(!Array.isArray(s.mcodes))s.mcodes=[];
var k,i=0;
do{k=String(Math.floor(Math.random()*100000)).padStart(5,'0');i++}while(s.mcodes.indexOf(k)>=0&&i<5000);
s.mcodes.push(k);return k
}
}
if(typeof window.machBoard==='function'){
var mb0=window.machBoard;
window.machBoard=function(){
var h=mb0.apply(this,arguments);
try{
h=h.replace(/<button[^>]*onclick="machFree\((\d+)\)"/g,function(m,n){
var x=((window.S&&window.S.mf)||[]).filter(function(e){return e.m==n})[0];
return (x&&x.mc?'<div style="font-size:14px;font-weight:700;direction:ltr;margin-top:4px">🔑 '+x.mc+'</div>':'')+m
})
}catch(e){}
return h
}
}
if(typeof window.draw==='function'&&window.S&&window.S.role)window.draw();
}catch(e){}
});
