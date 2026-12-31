(()=>{
'use strict';
const el=id=>document.getElementById(id);
let p,dirty=false;
function say(s=''){el('status').textContent=s}
function show(){
 const id=el('unit').value;
 el('quote').textContent=p.segments.find(s=>s.id===id).text;
 el('chips').replaceChildren();say();
 for(const x of p.assignments.filter(x=>x.segment===id)){
  const c=p.codes.find(c=>c.id===x.code),t=p.themes.find(t=>t.id===c.theme);
  const b=document.createElement('button');b.textContent=c.name+(t?' · '+t.name:'')+' ×';b.title='حذف کد از این عبارت';
  b.onclick=()=>{OT.toggle(p,id,c.id,'A');dirty=true;show()};el('chips').append(b)
 }
 if(!el('chips').childElementCount)el('chips').textContent='هنوز کدی ثبت نشده است.'
}
function begin(){
 p=OT.empty();try{OT.addDoc(p,'پژوهش',el('body').value)}catch{say('۱ تا ۱۰٬۰۰۰ سطر غیرخالی وارد کنید.');return}
 el('unit').replaceChildren();p.segments.forEach((s,i)=>el('unit').add(new Option((i+1).toLocaleString('fa')+' · '+s.text.slice(0,55),s.id)));
 el('source').hidden=true;el('desk').hidden=false;el('sample').disabled=true;dirty=true;show();el('work').scrollIntoView()
}
el('sample').onclick=()=>{if(el('body').value.trim()&&!confirm('متن فعلی با نمونه جایگزین شود؟'))return;el('body').value='دانشجویان در انتخاب موضوع مشارکت داشتند.\nاستاد از طرح دیدگاه‌های متفاوت استقبال کرد.\nگروه دربارهٔ روش پژوهش به توافق رسید.';begin()};
el('source').onsubmit=e=>{e.preventDefault();begin()};
el('unit').onchange=show;
const match=(items,name)=>items.find(c=>OT.norm(c.name)===OT.norm(name));
el('code').oninput=()=>{const c=match(p.codes,el('code').value);if(c)el('theme').value=p.themes.find(t=>t.id===c.theme)?.name||''};
el('coding').onsubmit=e=>{
 e.preventDefault();const n=el('code').value.trim(),m=el('theme').value.trim();
 if(!OT.norm(n))return say('نام کد را بنویسید.');
 let c=match(p.codes,n),t=match(p.themes,m);
 if(c&&m&&(!t||c.theme!==t.id))return say('این کد قبلاً با مضمون دیگری تعریف شده است. نام دیگری انتخاب کنید.');
 if(!c){
  if(m&&!t){t=OT.addTheme(p,m,'base');el('themes').append(new Option(m,m))}
  c=OT.addCode(p,n,'',t?.id||null);el('known').append(new Option(n,n))
 }
 if(!OT.applyCode(p,[el('unit').value],c.id,'A'))return say('این کد قبلاً ثبت شده است.');
 dirty=true;el('coding').reset();show();el('code').focus()
};
el('save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([OT.csv(p)],{type:'text/csv;charset=utf-8'}));a.download='Pajoohnegar.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);dirty=false};
el('reset').onclick=()=>{if(confirm('متن و کدهای کارگاه پاک شوند؟')){dirty=false;location.reload()}};
el('launch').onclick=()=>el('file').click();
el('file').onchange=async()=>{
 const file=el('file').files[0];if(!file)return;el('file').value='';
 try{
  if(file.size!==4266797)throw Error();
  const data=await file.arrayBuffer(), digest=await crypto.subtle.digest('SHA-256',data);
  if(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')!=='a2bd3a1a233bfd499506af8838ca15576b2f74c53972c62e023be851875bdea5')throw Error();
  if((dirty||el('body').value.trim()&&!p)&&!confirm('با ورود به نسخهٔ کامل، متن این کارگاه بسته می‌شود. ادامه می‌دهید؟'))return;
  document.open();document.write(new TextDecoder().decode(data));document.close()
 }catch{el('notice').textContent='فایل تأیید نشد. فایل اصلی این نسخه را انتخاب کنید.'}
};
})();
