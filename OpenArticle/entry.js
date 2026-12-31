(async()=>{
'use strict';
const ui=id=>document.getElementById(id);
const say=message=>ui('info').textContent=message;
const dbAction=(action,key)=>new Promise((resolve,reject)=>{
 const req=indexedDB.open('pajoohnegar-web-entry',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('device');
 req.onerror=()=>reject(req.error);
 req.onsuccess=()=>{
  const db=req.result,tx=db.transaction('device',action==='get'?'readonly':'readwrite'),s=tx.objectStore('device');
  const op=action==='save'?s.put(key,'web1'):action==='get'?s.get('web1'):s.delete('web1');
  tx.oncomplete=()=>{db.close();resolve(op.result)};
  tx.onabort=()=>{db.close();reject(tx.error)}
 }
});
if(location.hash==='#lock'){
 history.replaceState(null,'',location.pathname);
 try{await dbAction('delete');say('نسخهٔ ذخیره‌شده در این مرورگر حذف شد. پروژه‌ها باقی مانده‌اند.')}catch{say('مرورگر اجازهٔ حذف نسخه را نداد.')}
 ui('access').hidden=false;return
}
async function run(bytes,save=false){
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==4267272)throw Error();
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!=='5b9985d458cd5ee0271b99c73e7298b06f78d99d01e02849f7684e8dadcccc32')throw Error();
 if(save)try{await dbAction('save',bytes)}catch{alert('مرورگر اجازهٔ ذخیره نداد. برنامه برای همین نوبت باز می‌شود.')}
 document.open();document.write(new TextDecoder().decode(bytes));document.close()
}
ui('go').onclick=()=>ui('file').click();
ui('file').onchange=async()=>{
 const file=ui('file').files[0];if(!file)return;ui('file').value='';
 try{if(file.size!==4267272)throw Error();say('در حال بررسی نسخه و باز کردن میز کار…');await run(await file.arrayBuffer(),ui('remember').checked)}
 catch{say('این فایل تأیید نشد. فایل Pajoohnegar-Web.html را از دانلودهای خود انتخاب کنید.')}
};
let bytes;
try{bytes=await dbAction('get')}catch{}
if(bytes)try{await run(bytes);return}catch{}
say('برای باز کردن پروژه‌ها، روش‌های پژوهش، بانک منابع و نگارش مقاله، فایل Pajoohnegar-Web.html را از دستگاه خود انتخاب کنید. فایل به سرور ارسال نمی‌شود.');
ui('access').hidden=false;
})();
