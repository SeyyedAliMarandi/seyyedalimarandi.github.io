/* Guided article workspace, local-only model and portable exports. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./core.js'));else root.OTArticle=factory(root.OT)})(globalThis,function(OT){
'use strict';
const tr=(lang,fa,ar,en)=>({fa,ar,en}[lang]||fa);
const steps=[
['title','intro','عنوان مقاله','عنوان البحث','Article title','موضوع، دامنه و مسئله را روشن و کوتاه بیان کنید.','حدّد الموضوع والنطاق والمشكلة بإيجاز.','State the topic, scope and problem concisely.'],
['problem','intro','بیان مسئله','مشكلة البحث','Problem statement','وضعیت موجود، خلأ دانشی و مسئله مرکزی را با شواهد توضیح دهید.','اشرح الوضع والفجوة المعرفية والمشكلة بالأدلة.','Explain the situation, knowledge gap and central problem with evidence.'],
['importance','intro','اهمیت و ضرورت','الأهمية والضرورة','Significance','چرا این تحقیق لازم است؟ ارزش نظری یا کاربردی را مشخص کنید.','بيّن ضرورة البحث وقيمته النظرية أو التطبيقية.','Explain why the research matters and its theoretical or practical value.'],
['objectives','intro','اهداف پژوهش','أهداف البحث','Objectives','هدف اصلی و اهداف فرعی را جدا و متناسب با مسئله بنویسید.','اكتب الهدف الرئيس والأهداف الفرعية.','Write the main and subsidiary objectives separately.'],
['questions','intro','سؤالات پژوهش','أسئلة البحث','Questions','سؤال اصلی و سؤال‌های فرعی را به‌صورت قابل پاسخ تدوین کنید.','صغ السؤال الرئيس والأسئلة الفرعية القابلة للإجابة.','Formulate answerable main and subsidiary questions.'],
['hypothesis','intro','فرضیه','الفرضية','Hypothesis','ماهیت پژوهش را مشخص کنید؛ در پژوهش اکتشافی، دلیل نبود فرضیه پیشینی را بنویسید.','حدّد طبيعة البحث وعلّل عدم وجود فرضية مسبقة إن انطبق.','For exploratory research, explain why no a priori hypothesis is specified.'],
['type','method','نوع تحقیق','نوع البحث','Research type','بنیادی، نظری، توسعه‌ای، کاربردی یا ترکیبی؛ انتخاب را توجیه کنید.','أساسي أو نظري أو تطويري أو تطبيقي؛ علّل الاختيار.','Choose and justify the research type.'],
['approach','method','رویکرد محقق','مقاربة الباحث','Research approach','توصیفی، تحلیلی، انتقادی، تفسیری یا ترکیبی.','وصفي أو تحليلي أو نقدي أو تفسيري أو مدمج.','Describe the descriptive, analytical, critical or interpretive approach.'],
['collection','method','روش جمع‌آوری داده‌ها','جمع البيانات','Data collection','اسنادی، پیمایشی، مصاحبه یا مشاهده؛ قلمرو، نمونه و معیار انتخاب را توضیح دهید.','اشرح طريقة الجمع والنطاق والعينة ومعايير الاختيار.','Specify collection method, scope, sample and selection criteria.'],
['analysis','method','روش تحلیل داده‌ها','تحليل البيانات','Analysis method','کمّی، کیفی یا آمیخته؛ در تحلیل مضمون رویکرد را مشخص کنید.','كمي أو نوعي أو مختلط؛ حدّد مقاربة تحليل الموضوعات.','Specify quantitative, qualitative or mixed analysis and the thematic approach.'],
['methodSource','method','معرفی مستند روش','التأصيل المنهجي','Method sources','به منبع اصلی روش ارجاع دهید؛ صرف نام روش کافی نیست.','استند إلى المرجع الأصلي للطريقة.','Describe the method and cite its primary source.'],
['application','method','نحوه کاربست روش','تطبيق المنهج','Method implementation','مراحل واقعی انجام‌شده، واحد تحلیل و شیوه انتخاب و کدگذاری را گزارش کنید.','اذكر الخطوات المنفذة ووحدة التحليل والترميز.','Report actual procedures, unit of analysis and coding.'],
['validity','method','اعتبار و پایایی یافته‌ها','المصداقية والموثوقية','Trustworthiness','معیارهای متناسب با رویکرد و شواهد واقعی اعتبار را توضیح دهید؛ کاپا را بدون بازبینی گزارش نکنید.','اذكر معايير المصداقية والأدلة الفعلية دون ادعاء اتفاق غير محسوب.','Describe appropriate credibility checks; do not claim unmeasured agreement.'],
['literature','literature','پیشینه پژوهش','الدراسات السابقة','Literature review','مطالعات واقعی را مقایسه کنید؛ یافته، روش، تفاوت و خلأ را ثبت کنید.','قارن الدراسات الفعلية ونتائجها وفجواتها.','Compare verified studies, results, methods and gaps.'],
['theory','literature','مبانی نظری (اختیاری)','الإطار النظري (اختياري)','Theory (optional)','تعاریف و چارچوب نظری را بدون تحمیل نتیجه بر داده‌ها توضیح دهید.','اشرح المفاهيم والإطار دون فرض النتائج على البيانات.','Explain concepts and theory without imposing findings on data.'],
['data','analysis','گردآوری و آماده‌سازی داده‌ها','إعداد البيانات','Prepare data','منابع، معیار انتخاب و پاره‌گفتارهای واقعی را ثبت کنید.','سجّل المصادر ومعايير الاختيار والمقاطع.','Record sources, eligibility and actual excerpts.','sources'],
['coding','analysis','۱. کدگذاری','١. الترميز','1. Coding','چارچوب کدگذاری و تبدیل متن به پاره‌گفتار؛ کدها را بررسی کنید.','ضع إطار الترميز وقسّم النص وراجع الرموز.','Design a coding framework, segment text and review codes.','coding'],
['identify','analysis','۲. شناسایی مضامین','٢. تحديد الموضوعات','2. Identify themes','مضامین را از پاره‌گفتارها استخراج و اصلاح کنید.','استخرج الموضوعات من المقاطع وراجعها.','Abstract themes from coded segments and refine them.','themes'],
['network','analysis','۳. ساخت شبکه مضامین','٣. بناء الشبكات الموضوعية','3. Build networks','مضامین پایه، سازمان‌دهنده و فراگیر را مرتب و شبکه را بازبینی کنید.','نظّم الموضوعات الأساسية والمنظمة والشاملة وراجع الشبكة.','Organize basic, organizing and global themes; review the network.','themes'],
['explore','analysis','۴. توصیف و کاوش شبکه','٤. وصف الشبكات واستكشافها','4. Describe and explore','روابط، شواهد مخالف و متن اصلی را بررسی کنید.','افحص العلاقات والأدلة المخالفة والنص الأصلي.','Examine relationships, counterevidence and original text.','specialist'],
['summarize','analysis','۵. تلخیص شبکه','٥. تلخيص الشبكات','5. Summarize networks','یافته‌های هر شبکه را با شواهد منتخب تلخیص کنید.','لخّص نتائج كل شبكة بالأدلة المختارة.','Summarize each network alongside selected evidence.','advanced'],
['interpret','analysis','۶. تفسیر الگوها','٦. تفسير الأنماط','6. Interpret patterns','الگوها را در ارتباط با سؤال و مبانی نظری تفسیر کنید.','فسّر الأنماط في ضوء الأسئلة والإطار النظري.','Interpret patterns against research questions and theory.','specialist'],
['findings','findings','یافته‌ها','النتائج','Findings','یافته‌های تأییدشده را همراه با شواهد و جداول بنویسید.','اكتب النتائج المدعومة بالأدلة والجداول.','Present supported findings with evidence and tables.','report'],
['discussion','findings','بحث','المناقشة','Discussion','یافته‌ها را با پیشینه و تبیین‌های جایگزین مقایسه کنید.','قارن النتائج بالدراسات والتفسيرات البديلة.','Compare findings with literature and alternative explanations.'],
['conProblem','conclusion','مرور مسئله و سؤال','مراجعة المشكلة والسؤال','Revisit problem and question','مسئله و سؤال اصلی را به‌اختصار یادآوری کنید.','ذكّر بالمشكلة والسؤال الرئيس بإيجاز.','Briefly revisit the problem and main question.'],
['conReview','conclusion','مرور خلاصه متن','ملخص المسار','Summary of study','مسیر انجام‌شده را مختصر مرور کنید.','لخّص مسار البحث المنفذ.','Summarize the completed research process.'],
['conResults','conclusion','نتایج حاصل','خلاصة النتائج','Main conclusions','نتایج و پاسخ مستقیم به سؤال را بر اساس یافته‌ها بیان کنید.','أجب عن السؤال بالاستناد إلى النتائج.','Answer the research question based on findings.'],
['novelty','conclusion','نوآوری نتایج','الإسهام الجديد','Contribution','نوآوری را نسبت به پیشینه توضیح دهید؛ ادعای نخستین بودن را بدون بررسی مطرح نکنید.','بيّن الإسهام مقارنة بالأدبيات دون ادعاءات غير موثقة.','Explain contribution relative to literature; avoid unverified priority claims.'],
['recommendations','conclusion','پیشنهادها','التوصيات','Recommendations','پیشنهادهای برآمده از نتایج و محدودیت‌ها را ثبت کنید.','قدّم توصيات مستندة إلى النتائج والقيود.','Offer evidence-based recommendations and limitations.'],
['abstract','final','چکیده','الملخص','Abstract','پس از تکمیل مقاله، مسئله، هدف، روش و نتایج واقعی را خلاصه کنید.','لخّص المشكلة والهدف والمنهج والنتائج الفعلية.','Summarize the actual problem, aim, method and results.'],
['keywords','final','کلیدواژه‌ها','الكلمات المفتاحية','Keywords','۳ تا ۶ واژه دقیق؛ شیوه‌نامه مجله را بررسی کنید.','اختر ٣–٦ كلمات دقيقة وفق تعليمات المجلة.','Choose 3–6 precise keywords subject to journal rules.']
].map(([id,group,fa,ar,en,hfa,har,hen,view])=>({id,group,labels:{fa,ar,en},help:{fa:hfa,ar:har,en:hen},view}));
const groups={intro:['مقدمه','المقدمة','Introduction'],method:['روش‌شناسی','المنهجية','Methodology'],literature:['پیشینه و مبانی','الأدبيات والإطار','Literature & theory'],analysis:['تحلیل مضمون','تحليل الموضوعات','Thematic analysis'],findings:['یافته‌ها و بحث','النتائج والمناقشة','Findings & discussion'],conclusion:['نتیجه‌گیری','الخاتمة','Conclusion'],final:['چکیده و کلیدواژه‌ها','الملخص والكلمات','Abstract & keywords']};
const groupName=(g,l)=>tr(l,...groups[g]);
const keys=new Set(steps.map(s=>s.id));
const optional=new Set(['theory','discussion']);
const presets={
 journal:{name:['علمی‌پژوهشی فارسی','بحث علمي','Research journal'],font:'Times New Roman',size:13,margin:25,spacing:1.6,numbered:true,order:['intro','method','literature','analysis','findings','conclusion']},
 imrad:{name:['ساختار IMRaD','بنية IMRaD','IMRaD'],font:'Times New Roman',size:12,margin:25.4,spacing:2,numbered:false,order:['intro','literature','method','analysis','findings','conclusion']},
 qualitative:{name:['گزارش پژوهش کیفی','بحث نوعي','Qualitative report'],font:'Calibri',size:12,margin:25,spacing:1.5,numbered:true,order:['intro','literature','method','analysis','findings','conclusion']},
 compact:{name:['پیش‌نویس فشرده','مسودة مختصرة','Compact manuscript'],font:'Arial',size:11,margin:20,spacing:1.15,numbered:false,order:['intro','method','literature','analysis','findings','conclusion']}
};
const start=()=>({version:1,language:'fa',step:0,fields:{},confirmed:{},links:{},introMode:'guided',introText:'',authors:'',affiliation:'',journal:'',template:'journal',citationStyle:'apa',metadata:{},custom:{},reviewNotes:{},sample:false});
const state=p=>p.article||(p.article=start());
function validate(a){if(!a||a.version!==1||!['fa','ar','en'].includes(a.language)||!Number.isInteger(a.step)||a.step<0||a.step>steps.length||!['guided','integrated'].includes(a.introMode)||!Object.hasOwn(presets,a.template)||!OT.citationStyles.includes(a.citationStyle))throw Error('Invalid article configuration');
 const dict=(o,fn)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([k,v])=>fn(k,v));
 const str=(s,n)=>typeof s==='string'&&s.length<=n;
 if(!dict(a.fields,(k,v)=>keys.has(k)&&str(v,100000))||!dict(a.confirmed,(k,v)=>keys.has(k)&&str(v,100))||!dict(a.links,(k,v)=>keys.has(k)&&Array.isArray(v)&&v.length<=5000&&v.every(x=>str(x,100))&&new Set(v).size===v.length)||!dict(a.reviewNotes,(k,v)=>keys.has(k)&&str(v,100000)))throw Error('Invalid article content');
 for(const k of ['introText','authors','affiliation','journal'])if(!str(a[k],k==='introText'?100000:2000))throw Error('Invalid article metadata');
 if(!dict(a.metadata,(k,v)=>['domain','articleType','privacy','authorsNote','aiDisclosure'].includes(k)&&str(v,2000))||!dict(a.custom,(k,v)=>['font','size','margin','spacing','numbered','order'].includes(k)&&str(v,200))||typeof a.sample!=='boolean')throw Error('Invalid article options');
 return a;
}
function hash(value){const s=JSON.stringify(value);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16)}
function content(p,id){const a=state(p);return id==='title'?p.title:a.fields[id]||''}
function basis(p,id,digest){const a=state(p),i=steps.findIndex(s=>s.id===id),prev=steps.slice(0,i).map(s=>content(p,s.id));let payload=[a.language,content(p,id),prev,a.links[id]||[],a.introMode,a.introText];if(i>=13)payload.push(digest?.sources??hash(p.documents));if(i>=15)payload.push(digest?.coding??hash([p.segments,p.codes,p.themes,p.assignments,p.reviewed]));return hash(payload)}
function isConfirmed(p,id){return state(p).confirmed[id]===basis(p,id)}
function update(p,id,text){if(!keys.has(id)||typeof text!=='string'||text.length>(id==='title'?200:100000))throw Error('Invalid article text');const a=state(p);if(id==='title')p.title=text;else a.fields[id]=text}
function confirmStep(p,id){if(!keys.has(id))throw Error('Unknown step');const a=state(p);if(id==='title'&&/^(پژوهش جدید|New research)( \d+)?$/.test(p.title.trim()))throw Error(tr(a.language,'عنوان مشخص پژوهش را وارد کنید.','أدخل عنواناً محدداً للبحث.','Enter a specific research title.'));if(!content(p,id).trim()&&!optional.has(id)&&!(a.introMode==='integrated'&&steps.find(s=>s.id===id).group==='intro'&&id!=='title'&&a.introText.trim()))throw Error(tr(a.language,'ابتدا متن را وارد کنید.','أدخل النص أولاً.','Enter the text first.'));a.confirmed[id]=basis(p,id)}
function audit(p){const a=state(p),digest={sources:hash(p.documents),coding:hash([p.segments,p.codes,p.themes,p.assignments,p.reviewed])};return steps.map(s=>({id:s.id,filled:!!content(p,s.id).trim()||(a.introMode==='integrated'&&s.group==='intro'&&s.id!=='title'&&!!a.introText.trim()),confirmed:a.confirmed[s.id]===basis(p,s.id,digest),optional:optional.has(s.id),missingLinks:(a.links[s.id]||[]).filter(id=>!p.documents.some(d=>d.id===id))}))}
function dataSummary(p,l=state(p).language){const c=p.assignments.filter(x=>x.coder==='A');const b=p.themes.filter(x=>x.level==='base'),o=p.themes.filter(x=>x.level==='organizing'),g=p.themes.filter(x=>x.level==='global');return tr(l,
 'وضعیت ثبت‌شده پروژه: '+p.documents.length+' منبع، '+p.segments.length+' پاره‌گفتار، '+p.codes.length+' کد، '+c.length+' تخصیص کدگذار الف، '+b.length+' مضمون پایه، '+o.length+' مضمون سازمان‌دهنده و '+g.length+' مضمون فراگیر.',
 'حالة المشروع: '+p.documents.length+' مصادر، '+p.segments.length+' مقاطع، '+p.codes.length+' رموز، '+c.length+' ترميزات للباحث أ، '+b.length+' موضوعات أساسية، '+o.length+' منظمة، '+g.length+' شاملة.',
 'Recorded project: '+p.documents.length+' sources, '+p.segments.length+' excerpts, '+p.codes.length+' codes, '+c.length+' coder A assignments, '+b.length+' basic, '+o.length+' organizing and '+g.length+' global themes.')}
function sample(p){const a=state(p);a.sample=true;a.language='fa';a.template='journal';a.citationStyle='persian';a.authors='سید علی مرندی';const record=p.documents.find(d=>d.sourceType==='article');a.fields.problem='این تمرین آموزشی، مسئله وظایف و اختیارات رهبری از نگاه آیت‌الله خامنه‌ای را بر اساس مقاله منتشرشده بررسی می‌کند. متن حاضر بازسازی آموزشی است، نه متن اصلی مقاله.';a.fields.objectives='هدف اصلی: بازسازی شبکه مضامین وظایف و اختیارات رهبری بر پایه شواهد و جدول‌های مقاله منتشرشده.';a.fields.questions='وظایف و اختیارات رهبری در داده‌های مقاله چگونه در شبکه مضامین سازمان می‌یابند؟';a.fields.collection='اسنادی؛ داده‌ها از جدول‌های مقاله منتشرشده بازسازی شده‌اند.';a.fields.analysis='کیفی؛ تحلیل مضمون با رویکرد شبکه مضامین. این تمرین برای بازسازی داده‌ها با OpenThematic 2.0 انجام شده است.';a.fields.application=dataSummary(p,'fa')+' کدگذار الف بازتاب جدول‌های مقاله است، نه تحلیل مستقل جدید.';a.fields.validity='بازبینی مستقل کدگذار دوم انجام نشده است. ضریب کاپا بدون بازبینی معتبر گزارش نمی‌شود. دو بازسازی استنباطی شناسه‌ها در یادداشت‌ها ثبت شده و نیازمند تطبیق با اصل مقاله است.';a.fields.data=dataSummary(p,'fa');a.fields.coding='کدگذاری ثبت‌شده از جدول مضمون‌یابی مقاله بازسازی شده است.';a.fields.identify='مضامین پایه ثبت‌شده در جدول مقاله در محیط شبکه قابل بازبینی هستند.';a.fields.network=p.themes.filter(x=>x.level==='global').map(g=>g.name+'؛ '+p.themes.filter(x=>x.parent===g.id).map(o=>o.name).join('، ')).join('\n');a.fields.findings=a.fields.network;a.fields.conReview='این نمونه آموزشی، ساختار تحلیل مضمون ثبت‌شده در مقاله منتشرشده را به داده قابل ویرایش تبدیل می‌کند.';a.fields.keywords='رهبری؛ وظایف و اختیارات؛ تحلیل مضمون';if(record)for(const id of ['problem','collection','analysis','application','data','coding','identify','network','findings'])a.links[id]=[record.id];return a}
function template(a){const base=presets[a.template],c=a.custom||{},num=(k,min,max)=>c[k]!==undefined&&Number.isFinite(+c[k])&&+c[k]>=min&&+c[k]<=max?+c[k]:base[k],order=(c.order||'').split(',');return {...base,font:['Arial','Times New Roman','Calibri','Tahoma','Noto Sans Arabic'].includes(c.font)?c.font:base.font,size:num('size',10,18),margin:num('margin',10,40),spacing:num('spacing',1,2.5),numbered:c.numbered==='true'?true:c.numbered==='false'?false:base.numbered,order:order.length===6&&new Set(order).size===6&&order.every(x=>base.order.includes(x))?order:base.order}}
function assemble(p,{blind=false,evidence=false,allReferences=false}={}){const a=state(p),l=a.language,t=template(a),blocks=[],add=(kind,text)=>{if(text?.trim())blocks.push({kind,text})},used=new Set();
 const refIds=id=>(a.links[id]||[]).filter(x=>p.documents.some(d=>d.id===x));for(const s of steps)if(content(p,s.id).trim()||(a.introMode==='integrated'&&s.group==='intro'&&a.introText.trim()))for(const id of refIds(s.id))used.add(id);
 if(allReferences)for(const d of p.documents)used.add(d.id);if(evidence&&!blind)for(const d of p.documents.filter(d=>p.segments.some(s=>s.doc===d.id)))used.add(d.id);
 const sectionOrder=['abstract','keywords',...t.order.flatMap(g=>steps.filter(s=>s.group===g).map(s=>s.id))],ordered=[...new Set(sectionOrder.flatMap(id=>refIds(id)).filter(id=>used.has(id)))];for(const d of p.documents)if(used.has(d.id)&&!ordered.includes(d.id))ordered.push(d.id);const refs=ordered.map(id=>p.documents.find(d=>d.id===id)),cite=id=>{const i=refs.findIndex(d=>d.id===id);return i<0?'':OT.citation(refs[i],a.citationStyle,i+1).inText};
 const line=(id)=>{const txt=content(p,id).trim(),cs=refIds(id).map(cite).filter(Boolean);return txt+(cs.length?' '+cs.join(' '):'')};
 add('title',p.title);if(!blind){add('author',a.authors);add('author',a.affiliation)}if(a.sample)add('notice',tr(l,'بازسازی آموزشی مقاله منتشرشده؛ نه متن اصلی مقاله.','إعادة بناء تعليمية، وليست نص المقال الأصلي.','Educational reconstruction; not the original article.'));
 for(const id of ['abstract','keywords']){if(content(p,id).trim()){add('heading',steps.find(s=>s.id===id).labels[l]);add('paragraph',line(id))}}
 let section=0;for(const group of t.order){const list=steps.filter(s=>s.group===group&&s.id!=='title'&&content(p,s.id).trim());if(!list.length&&!(group==='intro'&&a.introMode==='integrated'&&a.introText.trim()))continue;add('heading',(t.numbered?++section+'. ':'')+groupName(group,l));if(group==='intro'&&a.introMode==='integrated'){add('paragraph',a.introText+' '+[...new Set(steps.filter(s=>s.group==='intro').flatMap(s=>refIds(s.id)))].map(cite).join(' '));continue}for(const s of list){add('subheading',s.labels[l]);add('paragraph',line(s.id))}}
 if(a.metadata.aiDisclosure)add('paragraph',tr(l,'شفافیت استفاده از هوش مصنوعی: ','الإفصاح عن الذكاء الاصطناعي: ','AI disclosure: ')+a.metadata.aiDisclosure);
 if(evidence&&!blind){add('heading',tr(l,'پیوست شواهد و شبکه مضامین','ملحق الأدلة والشبكات','Evidence and theme appendix'));add('paragraph',dataSummary(p,l)); const tables=OT.codingTables(p,'A'),packs=[
 [tr(l,'جدول پاره‌گفتارها','جدول المقاطع','Excerpt table'),tr(l,['شناسه','متن','منبع'],['المعرّف','النص','المصدر'],['Identifier','Text','Source']),tables.evidence],
 [tr(l,'جدول کدگذاری و مضمون‌یابی','جدول الترميز والموضوعات','Coding and theme table'),tr(l,['شناسه','کد','پایه','سازمان‌دهنده','فراگیر'],['المعرّف','الرمز','أساسي','منظم','شامل'],['Identifier','Code','Basic','Organizing','Global']),tables.findings],
 [tr(l,'جدول سلسله‌مراتب مضامین','جدول تسلسل الموضوعات','Theme hierarchy table'),tr(l,['مضمون پایه','مضمون سازمان‌دهنده','مضمون فراگیر'],['أساسي','منظم','شامل'],['Basic theme','Organizing theme','Global theme']),tables.hierarchy]
 ];for(const [heading,headers,rows] of packs){add('subheading',heading);blocks.push({kind:'table',headers,rows})}}
 if(refs.length){add('heading',tr(l,'منابع','المراجع','References'));refs.forEach((d,i)=>add('reference',OT.citation(d,a.citationStyle,i+1).bibliography))}
 return {language:l,layout:t,blocks,blind,sample:a.sample};
}
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
function html(doc){const {layout:t,language:l}=doc;const tag={title:'h1',heading:'h2',subheading:'h3',author:'p',notice:'p',paragraph:'p',reference:'p'};const body=doc.blocks.map(b=>b.kind==='table'?'<table><thead><tr>'+b.headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+b.rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'<'+tag[b.kind]+' class="'+b.kind+'">'+esc(b.text)+'</'+tag[b.kind]+'>').join('\n');return '<!doctype html><html lang="'+l+'" dir="'+(l==='en'?'ltr':'rtl')+'"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>'+esc(doc.blocks[0]?.text)+'</title><style>@page{size:A4;margin:'+t.margin+'mm}body{font-family:"'+t.font+'",Tahoma,Arial,sans-serif;font-size:'+t.size+'pt;line-height:'+t.spacing+';max-width:180mm;margin:20px auto;color:#111;background:white;padding:12px}p{white-space:pre-wrap;text-align:justify;overflow-wrap:anywhere}h1{text-align:center;font-size:1.5em}h2,h3{break-after:avoid}p.author{text-align:center}p.notice{font-style:italic}table{border-collapse:collapse;width:100%;font-size:.8em}td,th{border:1px solid #999;padding:5px;vertical-align:top;overflow-wrap:anywhere}tr{break-inside:avoid}thead{display:table-header-group}@media print{body{padding:0;margin:0;max-width:none}}</style></head><body>'+body+'</body></html>'}
function markdown(doc){return doc.blocks.map(b=>b.kind==='table'?[b.headers.map(cell).join(' | '),b.headers.map(()=> '---').join(' | '),...b.rows.map(r=>r.map(cell).join(' | '))].join('\n'):({title:'# ',heading:'## ',subheading:'### '}[b.kind]||'')+b.text).join('\n\n')}
const cell=s=>String(s).replace(/\\/g,'\\\\').replace(/\|/g,'\\|').replace(/\r?\n/g,' ');
function plain(doc){return doc.blocks.map(b=>b.kind==='table'?[b.headers,...b.rows].map(r=>r.join('\t')).join('\n'):b.text).join('\n\n')}
const tex=s=>String(s).replace(/[\\{}$&#_%~^]/g,c=>({'\\':'\\textbackslash{}','{':'\\{','}':'\\}','$':'\\$','&':'\\&','#':'\\#','_':'\\_','%':'\\%','~':'\\textasciitilde{}','^':'\\textasciicircum{}'}[c]));
function latex(doc){const rtl=doc.language!=='en';return '\\documentclass[12pt,a4paper]{article}\n\\usepackage[margin='+doc.layout.margin+'mm]{geometry}\n\\usepackage{fontspec}\n'+(rtl?'\\usepackage{polyglossia}\n\\setdefaultlanguage{'+(doc.language==='fa'?'farsi':'arabic')+'}\n\\newfontfamily\\'+(doc.language==='fa'?'farsi':'arabic')+'font[Script=Arabic]{Amiri}\n':'')+'\\begin{document}\n'+doc.blocks.map(b=>b.kind==='table'?'\\begin{itemize}\n'+b.rows.map(r=>'\\item '+tex(r.join(' — '))).join('\n')+'\n\\end{itemize}':b.kind==='title'?'\\begin{center}\\Large\\bfseries '+tex(b.text)+'\\end{center}':b.kind==='heading'?'\\section*{'+tex(b.text)+'}':b.kind==='subheading'?'\\subsection*{'+tex(b.text)+'}':tex(b.text).replace(/\n/g,'\n\n')).join('\n\n')+'\n\\end{document}\n'}
/* ZIP store (no compression) with CRC-32; creates a genuine minimal OOXML package offline. */
function zip(files){const enc=new TextEncoder(),chunks=[],central=[];let offset=0;const crc=b=>{let c=0xffffffff;for(const v of b){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0};const header=(n,values)=>{const b=new Uint8Array(n),d=new DataView(b.buffer);for(const [at,len,value] of values)d[len===2?'setUint16':'setUint32'](at,value,true);return b};for(const [name,source] of Object.entries(files)){const n=enc.encode(name),b=enc.encode(source),c=crc(b);const h=header(30,[[0,4,0x04034b50],[4,2,20],[6,2,0x800],[14,4,c],[18,4,b.length],[22,4,b.length],[26,2,n.length]]);const ch=header(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[8,2,0x800],[16,4,c],[20,4,b.length],[24,4,b.length],[28,2,n.length],[42,4,offset]]);chunks.push(h,n,b);central.push(ch,n);offset+=h.length+n.length+b.length}const size=central.reduce((s,b)=>s+b.length,0),end=header(22,[[0,4,0x06054b50],[8,2,Object.keys(files).length],[10,2,Object.keys(files).length],[12,4,size],[16,4,offset]]);const out=new Uint8Array(offset+size+22);let at=0;for(const b of [...chunks,...central,end]){out.set(b,at);at+=b.length}return out}
function docx(doc){const t=doc.layout,rtl=doc.language!=='en',xml=s=>esc(String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'')),p=(s,kind='paragraph')=>'<w:p><w:pPr>'+(rtl?'<w:bidi/>':'')+'<w:jc w:val="'+(['title','author'].includes(kind)?'center':['heading','subheading','reference'].includes(kind)?(rtl?'right':'left'):'both')+'"/><w:spacing w:after="120" w:line="'+Math.round(t.spacing*240)+'" w:lineRule="auto"/>'+(['heading','subheading'].includes(kind)?'<w:keepNext/><w:outlineLvl w:val="'+(kind==='heading'?0:1)+'"/>':'')+'</w:pPr><w:r><w:rPr><w:rFonts w:ascii="'+xml(t.font)+'" w:hAnsi="'+xml(t.font)+'" w:cs="Tahoma"/>'+(['title','heading','subheading'].includes(kind)?'<w:b/><w:bCs/>':'')+(rtl?'<w:rtl/>':'')+'<w:sz w:val="'+(kind==='title'?t.size*3:kind==='heading'?t.size*2+4:t.size*2)+'"/><w:szCs w:val="'+(kind==='title'?t.size*3:t.size*2)+'"/></w:rPr><w:t xml:space="preserve">'+xml(s)+'</w:t></w:r></w:p>';
 const body=doc.blocks.map(b=>b.kind==='table'?'<w:tbl><w:tblPr>'+(rtl?'<w:bidiVisual/>':'')+'<w:tblW w:w="5000" w:type="pct"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(k=>'<w:'+k+' w:val="single" w:sz="4" w:color="AAAAAA"/>').join('')+'</w:tblBorders></w:tblPr><w:tblGrid>'+b.headers.map(()=>'<w:gridCol w:w="'+Math.floor((11906-2*Math.round(t.margin*56.6929))/b.headers.length)+'"/>').join('')+'</w:tblGrid>'+[b.headers,...b.rows].map((r,i)=>'<w:tr>'+(i===0?'<w:trPr><w:tblHeader/></w:trPr>':'')+r.map(v=>'<w:tc><w:tcPr/>'+String(v).split(/\r?\n/).map(x=>p(x)).join('')+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>':b.text.split(/\r?\n/).map(x=>p(x,b.kind)).join('')).join('');
 const m=Math.round(t.margin*56.6929);return zip({'[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>','_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="'+m+'" w:right="'+m+'" w:bottom="'+m+'" w:left="'+m+'"/>'+(rtl?'<w:bidi/>':'')+'</w:sectPr></w:body></w:document>'})}
// Portable projection. Only coded text, code definitions, references and optional memos.
function evidenceIndex(p){
 const units=new Map(p.segments.map(s=>[s.id,s])),codes=new Map(p.codes.map(c=>[c.id,c]));
 const themes=new Map(p.themes.map(t=>[t.id,t])),docs=new Map(p.documents.map(d=>[d.id,d.title]));
 return p.assignments.map(a=>{
  const s=units.get(a.segment),c=codes.get(a.code),path=[];
  for(let t=themes.get(c.theme);t&&path.length<3;t=themes.get(t.parent))path.push(t.name);
  return {s,c,path,coder:a.coder,source:docs.get(s.doc)};
 });
}
function interchange(p,includeMemos=false){
 const uid=()=>globalThis.crypto.randomUUID();
 const attr=v=>String(v??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'�')
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/\n/g,'&#10;').replace(/\r/g,'&#13;').replace(/\t/g,'&#9;');
 const desc=v=>v?'<Description>'+attr(v)+'</Description>':'';
 const users={A:uid(),B:uid()},ids=new Map(),groups=new Map(),files={},docs=new Map();
 const book=p.codes.map(c=>{
  const id=uid();ids.set(c.id,id);
  return '<Code guid="'+id+'" name="'+attr(c.name)+'" isCodable="true">'+desc(c.description)+'</Code>';
 }).join('');
 for(const a of p.assignments){
  if(!groups.has(a.segment))groups.set(a.segment,new Map());
  const by=groups.get(a.segment);
  if(!by.has(a.coder))by.set(a.coder,[]);
  by.get(a.coder).push(a.code);
 }
 for(const s of p.segments){
  if(!docs.has(s.doc))docs.set(s.doc,{roots:[],units:[]});
  const d=docs.get(s.doc);if(!s.origin)d.roots.push(s);
  if(groups.has(s.id))d.units.push(s);
 }
 if(!docs.size||docs.size>65534)throw Error('QDPX requires 1–65534 text sources');
 let sources='';
 for(const d of p.documents){
  const data=docs.get(d.id);if(!data)continue;
  const id=uid(),positions=new Map(),lines=[];
  let offset=0;
  for(const s of data.roots){
   positions.set(s.id,{offset,text:s.text});lines.push(s.text);
   offset+=Array.from(s.text).length+1;
  }
  files['Sources/'+id+'.txt']=lines.join('\n');
  sources+='<TextSource guid="'+id+'" name="'+attr(d.title)+'" plainTextPath="internal://'+id+'.txt">';
  for(const s of data.units){
   const base=positions.get(s.origin?.segment||s.id);
   const from=base.offset+(s.origin?Array.from(base.text.slice(0,s.origin.start)).length:0);
   const to=from+Array.from(s.text).length;
   for(const [who,list] of groups.get(s.id)){
    const user=users[who];
    sources+='<PlainTextSelection guid="'+uid()+'" name="'+attr(s.ref)+'" startPosition="'+from+'" endPosition="'+to+'" creatingUser="'+user+'">'+desc(includeMemos?p.notes[s.id]:'');
    for(const code of list)sources+='<Coding guid="'+uid()+'" creatingUser="'+user+'"><CodeRef targetGUID="'+ids.get(code)+'"/></Coding>';
    sources+='</PlainTextSelection>';
   }
  }
  sources+='</TextSource>';
 }
 const people=Object.entries(users).map(([name,id])=>'<User guid="'+id+'" name="Coder '+name+'"/>').join('');
 files['project.qde']='<?xml version="1.0" encoding="UTF-8"?><Project xmlns="urn:QDA-XML:project:1.0" name="'+attr(p.title)+'" origin="OpenThematic"><Users>'+people+'</Users>'+(book?'<CodeBook><Codes>'+book+'</Codes></CodeBook>':'')+'<Sources>'+sources+'</Sources></Project>';
 return files;
}
function qdpx(p,notes=false){return zip(interchange(p,notes))}

function reviewData(p){
 const rows=new Map(p.segments.map(s=>[s.id,{s,A:[],B:[],both:false,diff:false}]));
 for(const r of evidenceIndex(p))rows.get(r.s.id)[r.coder].push(r);
 const stats=OT.agreementReport(p,'all');
 for(const u of stats.units){
  const r=rows.get(u.id);r.both=u.a&&u.b;
  const ids=new Set(r.A.map(x=>x.c.id));
  r.diff=r.both&&(r.B.length!==ids.size||r.B.some(x=>!ids.has(x.c.id)));
 }
 const units=[...rows.values()];
 return {units,stats,conflicts:units.filter(r=>r.diff)};
}
function researchReport(p,lang='fa',notes=false){
 const fa=lang==='fa',L=(a,b)=>fa?a:b,num=n=>n.toLocaleString(lang),{units,stats,conflicts}=reviewData(p);
 const docs=new Map(p.documents.map(d=>[d.id,d.title])),f=p.article?.fields||{};
 const intro=(k,v)=>v?'<section><h2>'+esc(k)+'</h2><p>'+esc(v)+'</p></section>':'';
 let out='<!doctype html><html lang="'+(fa?'fa':'en')+'" dir="'+(fa?'rtl':'ltr')+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(p.title)+'</title>';
 out+='<style>body{margin:0 auto;padding:24px;max-width:900px;background:#f3f7f6;color:#153835;font:16px/1.94 Tahoma,Arial,sans-serif;overflow-wrap:anywhere}header,section,article{background:white;border:1px solid #d6e5e2;border-radius:14px;padding:18px 24px;margin:12px 0}header{background:#124a45;color:white}h1{font-size:clamp(21px,4vw,30px)}h2{font-size:19px;color:#106154}h1,h2,p{margin:4px 0}p{white-space:pre-wrap}aside{display:flex;flex-wrap:wrap;gap:8px}aside span,a{color:#155a53;background:#def1ea;padding:5px 10px;border-radius:7px;display:inline-block}article{break-inside:avoid}article b{color:#0d685d}article em{font-size:13px;font-style:normal;color:#4c655f}blockquote{margin:10px 0;padding-inline-start:12px;border-inline-start:3px solid #388f83}.diff{background:#fff5da;border-color:#e4bd67}table{width:100%;font-size:14px;border-collapse:collapse}td,th{padding:7px;text-align:start;border-bottom:1px solid #dee9e6}small{display:block;color:#546460}article:target{outline:2px solid #14756d}@media(max-width:550px){body{padding:10px;font-size:15px}header,section,article{padding:14px}td,th{padding:4px;font-size:12px}}@media print{body{padding:0;background:white}header{background:white;color:#18463e}h2{break-after:avoid}section{break-inside:avoid}}</style>';
 out+='<header>OpenThematic · '+L('گزارش تحلیل مضمون','Thematic analysis')+'<h1>'+esc(p.title)+'</h1><aside>'+[[p.documents.length,L('منبع','sources')],[units.length,L('واحد','units')],[p.codes.length,L('کد','codes')],[stats.both,L('بازبینی مشترک','joint reviews')]].map(([n,s])=>'<span>'+num(n)+' '+s+'</span>').join('')+'</aside></header>';
 for(const k of ['questions','collection','analysis','application','validity','findings','discussion','conResults'])out+=intro(steps.find(s=>s.id===k).labels[fa?'fa':'en'],f[k]);
 if(stats.both&&stats.rows.length){
  out+='<section><h2>'+L('توافق دو کدگذار','Coder agreement')+'</h2><p>'+L('واحدهای دارای اختلاف در میان موارد بازبینی مشترک','Disagreements among jointly reviewed units')+' · '+num(conflicts.length)+' / '+num(stats.both)+'</p>';
  out+=units.map((r,i)=>r.diff?'<a href="#u'+i+'">'+esc(docs.get(r.s.doc))+' · '+esc(r.s.ref)+'</a> ':'').join('');
  out+='<table><thead><tr>'+[L('کد','Code'),L('توافق','Agreement'),L('کاپای کوهن','Cohen’s κ'),L('اختلاف','Disagreements')].map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>';
  for(const r of stats.rows)out+='<tr><td>'+esc(r.name)+'</td><td>'+r.observed.toLocaleString(lang,{style:'percent',maximumFractionDigits:1})+'</td><td>'+(r.kappa==null?'—':num(+r.kappa.toFixed(3)))+'</td><td>'+num(r.yn+r.ny)+'</td></tr>';
  out+='</tbody></table><small>'+L('هر کد جداگانه بررسی شده است. خط تیره یعنی کاپا تعریف نشده است.','Each code is assessed separately. A dash indicates undefined kappa.')+'</small></section>';
 }
 out+='<h2>'+L('شواهد و مسیر مضامین','Evidence and theme paths')+'</h2>';
 for(const [i,r] of units.entries()){
  const s=r.s,paths=new Map([...r.A,...r.B].map(x=>[x.c.id,x]));
  out+='<article id="u'+i+'" class="'+(r.diff?'diff':'')+'"><b>'+num(i+1)+' · '+esc(docs.get(s.doc))+' · '+esc(s.ref)+'</b> <em>'+(!r.both?L('بازبینی مشترک انجام نشده','Not jointly reviewed'):r.diff?L('اختلاف','Disagreement'):L('توافق','Agreement'))+'</em><blockquote dir="auto">'+esc(s.text)+'</blockquote>';
  for(const [id,x] of paths){
   const who=['A','B'].filter(k=>r[k].some(z=>z.c.id===id)).join(' + ');
   out+='<p><bdi>'+who+'</bdi> · '+[x.c.name,...x.path].map(esc).join(fa?' ← ':' → ')+'</p>';
  }
  if(!paths.size)out+=L('بدون کد','Uncoded');
  if(notes&&p.notes[s.id])out+='<small>'+esc(p.notes[s.id])+'</small>';
  out+='</article>';
 }
 return out+'</html>';
}

return {reviewData,researchReport,qdpx,interchange,evidenceIndex,steps,groups,groupName,presets,tr,start,state,validate,content,update,confirmStep,isConfirmed,audit,dataSummary,sample,template,assemble,html,markdown,plain,latex,docx};
});
