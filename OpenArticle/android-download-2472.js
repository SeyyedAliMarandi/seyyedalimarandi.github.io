(() => {
  const name = "OpenArticle-24.7.2.apk";
  const direct = new URL("download/" + name, location.href).href;
  const meta = document.querySelector(".footer-meta");
  if (!meta) return;
  function refresh() {
    const link = meta.querySelector('.oa-platforms a[href$=".apk"]');
    if (!link || link.dataset.directApk) return;
    const backup = 'https://pajoohnegar-workspace-fa.kh-ng-gian-l-6683.chatgpt.site/OpenArticle/download/' + name;
    link.dataset.directApk = '1'; link.href = direct;
    link.download = name;
    const alt = document.createElement('a');
    alt.href = backup;
    alt.referrerPolicy = 'no-referrer';
    alt.download = name;
    const lang = document.documentElement.lang.slice(0,2);
    alt.textContent = lang==='ar' ? 'رابط بديل لأندرويد' : lang==='en' ? 'Alternate Android download' : 'لینک جایگزین اندروید';
    const note = link.closest('.oa-apps').querySelector('small');
    if (note) note.append(document.createElement('br'),alt);
  }
  new MutationObserver(refresh).observe(meta,{childList:true,subtree:true});
  refresh();
})();
(() => {
 const root=document.querySelector('#workspace');
 if(!root)return;
 function tidy(){
  function suppress(btn,primary){
   if(btn && root.querySelector(primary)) btn.dataset.repeatedAction='true';
  }
  if(root.querySelector('.oa-project-controls')){
   const row=root.querySelector('.project-management .backup-action-grid');
   if(row && row.children.length===3){
    suppress(row.children[0],'#workspace-save');
    suppress(row.children[2],'#recovery-control');
   }
   const extra=root.querySelector('.v17-dashboard-details > button:last-child');
   if(extra && /تنظیم بازیابی رمزدار|إعداد الاسترداد المشفر|Configure encrypted recovery/.test(extra.textContent))suppress(extra,'#recovery-control');
  }
  if(root.querySelector('.oa-documents')){
   for(const row of root.querySelectorAll(':scope > .panel > .row')){
    if(row.children.length===3 && /CSV/.test(row.lastElementChild.textContent) && row.querySelectorAll('button').length===3){
     suppress(row.children[0],'#add-doc');
     suppress(row.children[1],'#import-text');
    }
   }
  }
 }
 new MutationObserver(tidy).observe(root,{childList:true});
 tidy();
})();
