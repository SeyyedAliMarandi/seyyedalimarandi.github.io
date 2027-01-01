;(function(){
'use strict';
var app=document.documentElement.hasAttribute('data-android-build'),auth=window.OTAuth;
if(!auth)return;
function tr(f,a,e){return ({ar:a,en:e})[document.documentElement.lang.slice(0,2)]||f}
var account=document.getElementById('account-button'), home=document.getElementById('home-button'), root=document.getElementById('workspace');
function button(id,fn){var b=document.createElement('button');b.type='button';b.id=id;b.onclick=fn;return b}
var bar=document.createElement('div');bar.id='oa-actions';
var notice=document.createElement('span');notice.setAttribute('role','status');
var exit=button('oa-signout',function(){
 exit.disabled=true;
 auth.logout().then(function(){account.click()},function(){notice.textContent=tr('خروج ناموفق بود، دوباره تلاش کنید.','تعذر تسجيل الخروج','Sign out failed. Try again.')}).then(function(){exit.disabled=false})
});
var local=button('oa-local',function(){home.click()});
var update=button('oa-update',function(){
 if(update.disabled)return;
 update.disabled=true;notice.textContent=tr('بررسی نسخه…','جارٍ التحقق…','Checking…');
 var req=new XMLHttpRequest();
 function fail(){update.disabled=false;notice.textContent=tr('بررسی ممکن نشد. اتصال را بررسی کنید.','تعذّر التحقق من الإصدار','Unable to check. Check your connection.')}
 req.open('GET','/OpenArticle/download/android.json?t='+Date.now());req.timeout=12000;
 req.onerror=req.ontimeout=fail;
 req.onload=function(){
  try{
   var data=JSON.parse(req.responseText);
   if(req.status!==200||!Number.isSafeInteger(data.build)||data.build<1||!/^\d+\.\d+\.\d+$/.test(data.version))return fail();
   update.disabled=false;
   if(data.build<=Number(document.documentElement.getAttribute('data-android-build'))){
    notice.textContent=tr('برنامه به‌روز است','التطبيق محدّث','Up to date');return;
   }
   notice.textContent='';
   var download=document.createElement('a');
   download.href='https://seyyedalimarandi.github.io/OpenArticle/download/OpenArticle-'+data.version+'.apk';
   download.textContent=tr('دریافت نسخهٔ ','تنزيل ','Download ')+data.version;
   notice.appendChild(download);
  }catch(e){fail()}
 };req.send()
});
if(app){bar.appendChild(update);bar.appendChild(local)}
bar.appendChild(exit);bar.appendChild(notice);
var header=account.closest('header');header.parentNode.insertBefore(bar,header.nextSibling);
function label(b,t){if(b.textContent!==t)b.textContent=t}
var prior=false;
function sync(){
 var user=!!auth.state.user,mode=auth.state.mode,cloud=root.dataset.route==='cloud';
 exit.hidden=!user||!!root.querySelector('.account-card[data-account-mode]')&&cloud;
 local.hidden=user||!cloud;
 label(exit,tr('خروج از حساب','تسجيل الخروج','Sign out'));
 label(local,tr('ادامهٔ محلی','متابعة محليًا','Continue locally'));
 label(update,tr('به‌روزرسانی','تحديث','Check for updates'));
 if(!user&&prior&&mode==='signedout'){notice.textContent='';if(!cloud)account.click()}
 prior=user;
 if(app&&user&&mode==='member'&&starting&&cloud){starting=false;home.click()}
 if(app&&cloud&&mode==='error'&&!user&&!root.querySelector('#oa-retry')){
  var retry=button('oa-retry',function(){location.reload()});retry.textContent=tr('تلاش مجدد برای ورود','إعادة المحاولة','Retry sign in');
  var card=root.querySelector('.account-card');if(card)card.appendChild(retry)
 }
 if(app&&cloud&&mode==='signedout'&&window.oaTemporarySession)notice.textContent=tr('ذخیرهٔ نشست ممکن نیست','تعذّر حفظ الجلسة','Session cannot be saved');
}
var starting=app;
new MutationObserver(sync).observe(header,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-label']});
new MutationObserver(sync).observe(root,{childList:true,attributes:true,attributeFilter:['data-route']});
if(app){
 local.addEventListener('click',function(){starting=false});
 account.addEventListener('click',function(e){if(e.isTrusted)starting=false});
 account.click();
}
sync()
})();
