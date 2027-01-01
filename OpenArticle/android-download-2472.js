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
