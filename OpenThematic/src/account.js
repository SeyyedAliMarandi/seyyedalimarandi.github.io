'use strict';
// Web app identifiers only. No service credentials or profile database.
(()=>{
 const config={apiKey:'AIzaSyBL3anp9GqFvbJ71iCFBdzuffefxBgH0T4',authDomain:'openthematic-2f675.firebaseapp.com',projectId:'openthematic-2f675',appId:'1:111288119529:web:7d58f219fc579e6c53c078'};
 const account=$('#user-account'),exit=$('#logout'),dialog=$('#user-dialog');
 let auth,api,loading,person=null,busy=false;
 const message=E('p','','user-message');message.setAttribute('role','status');
 function refresh(){
  account.hidden=false;exit.hidden=!person;
  iconText(account,person?L('پروفایل من','My profile'):L('ورود با گوگل','Google sign-in'),'account');
  exit.textContent=L('خروج','Sign out');
  account.setAttribute('aria-label',account.textContent);
  account.title=person?.displayName||account.textContent;
  exit.disabled=busy;
 }
 async function load(){
  const address='https://www.gstatic.com/firebasejs/13.5.1/';
  const [base,sdk]=await Promise.all([import(address+'firebase-app.js'),import(address+'firebase-auth.js')]);
  api=sdk;
  auth=sdk.initializeAuth(base.initializeApp(config,'open-thematic-web'),{persistence:sdk.inMemoryPersistence,popupRedirectResolver:sdk.browserPopupRedirectResolver});
  sdk.onAuthStateChanged(auth,u=>{person=u;refresh()});
  return auth;
 }
 function prepare(){return loading||(loading=load().catch(e=>{loading=null;throw e}))}
 function close(){dialog.close();dialog.replaceChildren()}
 function show(title){
  message.textContent='';
  const heading=E('h2',title);heading.id='user-heading';
  dialog.replaceChildren(append(E('div','','user-head'),heading,btn(L('بستن','Close'),close)));
  if(!dialog.open)dialog.showModal();
 }
 function problem(e){
  const code=e?.code;
  if(code==='auth/popup-closed-by-user'||code==='auth/cancelled-popup-request')return L('ورود لغو شد.','Sign-in cancelled.');
  if(code==='auth/popup-blocked')return L('اجازهٔ باز شدن پنجرهٔ گوگل را بدهید و دوباره تلاش کنید.','Allow pop-ups and try again.');
  if(code==='auth/unauthorized-domain'||code==='auth/operation-not-allowed')return L('ورود گوگل برای این دامنه فعال نشده است.','Google sign-in is not enabled for this domain.');
  return L('اتصال به سرویس حساب برقرار نشد. دوباره تلاش کنید.','Could not reach the account service. Please retry.');
 }
 function signIn(){
  show(L('ورود به اوپن تماتیک','Sign in to OpenThematic'));
  const login=btn(L('ادامه با گوگل','Continue with Google'),async()=>{
   if(busy)return;
   if(!auth){ready();return}
   busy=true;login.disabled=true;message.textContent=L('در انتظار انتخاب حساب…','Waiting for account selection…');
   try{
    auth.languageCode=lang;
    const provider=new api.GoogleAuthProvider();
    provider.setCustomParameters({prompt:'select_account'});
    const result=await api.signInWithPopup(auth,provider);
    person=result.user;if(dialog.open)profile();
   }catch(e){message.textContent=problem(e)}
   finally{busy=false;login.disabled=false;refresh()}
  },'primary','account');
  const ready=()=>{
   login.disabled=true;message.textContent=L('در حال اتصال…','Connecting…');
   prepare().then(()=>{login.disabled=busy;message.textContent='';login.textContent=L('ادامه با گوگل','Continue with Google')}).catch(e=>{message.textContent=problem(e);login.textContent=L('تلاش مجدد','Retry');login.disabled=false});
  };
  dialog.append(E('p',L('با حساب گوگل خود وارد شوید. نام و ایمیل برای نمایش پروفایل استفاده می‌شوند. ورود، پروژه‌ها را آپلود نمی‌کند و دسترسی به گوگل درایو نمی‌دهد.','Use Google to display your name and email. Signing in does not upload projects or grant Drive access.')),login,message,E('small',L('نشست با خروج یا بارگذاری دوبارهٔ صفحه پایان می‌یابد.','Your session ends when you sign out or reload this page.')),btn(L('ادامه بدون ورود','Continue as guest'),close));
  ready();
 }
 function profile(){
  if(!person)return signIn();
  show(L('پروفایل من','My profile'));
  const email=E('bdi',person.email||'');email.dir='ltr';
  const name=field(L('نام نمایشی','Display name'),person.displayName||'');name.input.maxLength=80;
  const save=btn(L('ذخیرهٔ نام','Save name'),async()=>{
   if(busy)return;
   const value=name.input.value.trim();
   if(!value){message.textContent=L('نام را وارد کنید.','Enter a name.');return}
   busy=true;save.disabled=true;refresh();
   try{await api.updateProfile(person,{displayName:value});message.textContent=L('نام پروفایل پژوهشی ذخیره شد.','Research profile updated.')}
   catch(e){message.textContent=problem(e)}
   finally{busy=false;save.disabled=false;refresh()}
  },'primary');
  dialog.append(append(E('div','','user-id'),E('strong',person.displayName||L('پژوهشگر','Researcher')),email,E('small',person.emailVerified?L('ایمیل تأییدشده','Verified email'):L('ایمیل تأیید نشده','Unverified email'))),name.box,E('small',L('این نام در حساب پژوهشی مشترک با پژوه‌نگار تغییر می‌کند. نام حساب گوگل تغییری نمی‌کند.','This updates the research profile shared with OpenArticle, leaving Google unchanged.')),message,append(E('div','','row'),save,btn(L('خروج از حساب','Sign out'),logout)));
 }
 function logout(){
  if(!person||busy)return;
  show(L('خروج از حساب','Sign out'));
  const confirmExit=btn(L('خروج از حساب','Sign out'),async()=>{
   if(busy)return;busy=true;confirmExit.disabled=true;
   try{await api.signOut(auth);person=null;close();status(L('از حساب خارج شدید. پروژه روی این صفحه باز است.','Signed out. The project is still open in this tab.'))}
   catch(e){message.textContent=problem(e)}
   finally{busy=false;confirmExit.disabled=false;refresh()}
  },'primary');
  dialog.append(E('p',L('پروژه‌ها پس از خروج در این صفحه باز می‌مانند. روی دستگاه مشترک، پیش از ترک دستگاه پشتیبان رمزدار بگیرید و صفحه را ببندید. اتصال جداگانهٔ درایو را از بخش فضای ابری قطع کنید.','Projects stay open after sign-out. On a shared device, save an encrypted backup and close the tab. Disconnect any separate Drive session in Cloud.')),message,append(E('div','','row'),confirmExit,btn(L('ذخیرهٔ همه پروژه‌ها','Save all projects'),()=>{close();$('#workspace-save').click()})));
 }
 dialog.addEventListener('close',()=>{if(!dialog.open)dialog.replaceChildren()});
 account.onclick=()=>{if(!busy)person?profile():signIn()};
 exit.onclick=logout;
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 refresh();
})();
