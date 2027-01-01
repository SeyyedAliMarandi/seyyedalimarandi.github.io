/* OpenThematic — dependency-free research data model */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OT=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const SCHEMA=1;
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const norm=s=>String(s??'').normalize('NFKC').replace(/ي|ى/g,'ی').replace(/ك/g,'ک').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/\u200c/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
const text=(v,max=1000000)=>typeof v==='string'&&v.length<=max;
const safeId=v=>text(v,100)&&/^[A-Za-z0-9][A-Za-z0-9_.:-]*$/.test(v)&&!Object.hasOwn(Object.prototype,v);
const tuple=(...v)=>JSON.stringify(v);
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const unique=(xs,key)=>new Set(xs.map(key)).size===xs.length;
const empty=()=>({schema:SCHEMA,title:'پژوهش جدید',documents:[],segments:[],codes:[],themes:[],assignments:[],notes:{},reviewed:[],translations:{},settings:{style:'apa',language:'fa',theme:'light',density:'comfortable',translationTarget:'fa',chartType:'bar'}});
function validate(p){
 if(!p||p.schema!==SCHEMA||!text(p.title,200)||!['documents','segments','codes','themes','assignments'].every(k=>Array.isArray(p[k]))||!p.notes||typeof p.notes!=='object'||Array.isArray(p.notes))throw Error('Invalid project format');
 const sets={};
 for(const k of ['documents','segments','codes','themes']){const a=p[k];if(a.length>50000)throw Error('Project too large');sets[k]=new Set();for(const o of a){if(!o||!safeId(o.id)||sets[k].has(o.id))throw Error('Invalid/duplicate ID');sets[k].add(o.id)}}
 for(const d of p.documents)if(!text(d.title,500)||!d.title.trim()||!text(d.citation??'',2000)||!text(d.sourceType??'',100)||!text(d.year??'',20)||!text(d.doi??'',300)||!text(d.url??'',2000)||!text(d.provider??'',100))throw Error('Invalid document');
 for(const d of p.documents){for(const k of ['authors','publisher','journal','volume','issue','pages'])if(!text(d[k]??'',1000))throw Error('Invalid bibliographic details')}
 for(const s of p.segments)if(!sets.documents.has(s.doc)||!text(s.text)||!s.text.trim()||!text(s.ref??'',500))throw Error('Invalid segment');
 for(const t of p.themes)if(!text(t.name,500)||!t.name.trim()||!['base','organizing','global'].includes(t.level)||!(t.parent==null||sets.themes.has(t.parent)))throw Error('Invalid theme');
 const ranks={base:0,organizing:1,global:2};
 for(const t of p.themes)if(t.parent&&ranks[p.themes.find(x=>x.id===t.parent).level]!==ranks[t.level]+1)throw Error('Invalid theme hierarchy');
 for(const c of p.codes)if(!text(c.name,500)||!norm(c.name)||!text(c.description??'',2000)||!(c.theme==null||p.themes.some(t=>t.id===c.theme&&t.level==='base')))throw Error('Invalid code');
 if(!unique(p.codes,c=>norm(c.name)))throw Error('Duplicate code name');
 const seen=new Set();for(const a of p.assignments){if(!a||!sets.segments.has(a.segment)||!sets.codes.has(a.code)||!['A','B'].includes(a.coder)||seen.has(tuple(a.segment,a.code,a.coder)))throw Error('Invalid assignment');seen.add(tuple(a.segment,a.code,a.coder))}
 for(const [k,v] of Object.entries(p.notes))if(!sets.segments.has(k)||!text(v))throw Error('Invalid note');
 if(p.reviewed===undefined)p.reviewed=[];if(!Array.isArray(p.reviewed)||p.reviewed.some(r=>!r||!sets.segments.has(r.segment)||!['A','B'].includes(r.coder)||!text(r.revision??'',100))||!unique(p.reviewed,r=>tuple(r.segment,r.coder)))throw Error('Invalid review');
 if(p.translations!==undefined){if(!p.translations||typeof p.translations!=='object'||Array.isArray(p.translations))throw Error('Invalid translations');for(const [id,langs] of Object.entries(p.translations)){if(!sets.segments.has(id)||!langs||typeof langs!=='object'||Array.isArray(langs))throw Error('Invalid translation reference');for(const [lang,value] of Object.entries(langs))if(!/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(lang)||!text(value))throw Error('Invalid translation')}}
 if(p.settings!==undefined){if(!p.settings||typeof p.settings!=='object'||Array.isArray(p.settings))throw Error('Invalid settings');for(const [k,v] of Object.entries(p.settings))if(!text(v,100))throw Error('Invalid setting')}
 for(const d of p.documents){if(!text(d.group??'',200)||norm(d.group)==='__ungrouped__'||!Array.isArray(d.attributes??[])||(d.attributes??[]).some(a=>!a||!text(a.name,100)||!a.name.trim()||!text(a.value,500))||new Set((d.attributes??[]).map(a=>norm(a.name))).size!==(d.attributes??[]).length)throw Error('Invalid source attributes')}
 const byId=new Map(p.segments.map(s=>[s.id,s]));for(const s of p.segments){if(s.origin!=null){const o=s.origin,b=byId.get(o.segment);if(!plain(o)||!b||b.origin||b.doc!==s.doc||b.ref!==s.ref||!Number.isInteger(o.start)||!Number.isInteger(o.end)||o.start<0||o.end>b.text.length||o.start>=o.end||b.text.slice(o.start,o.end)!==s.text)throw Error('Invalid quotation origin')}}
 if(!unique(p.segments.filter(s=>s.origin),s=>tuple(s.origin.segment,s.origin.start,s.origin.end)))throw Error('Duplicate quotation span');
 if(p.research!==undefined){const r=p.research;if(!r||!Array.isArray(r.journal)||!Array.isArray(r.summaries)||!Array.isArray(r.paraphrases))throw Error('Invalid research notes');for(const j of r.journal)if(!j||!safeId(j.id)||!text(j.date,50)||!text(j.text))throw Error('Invalid journal');for(const a of r.paraphrases)if(!a||!sets.segments.has(a.segment)||!text(a.text)||!text(a.revision,100))throw Error('Invalid paraphrase');for(const a of r.summaries)if(!a||!sets.documents.has(a.document)||!sets.codes.has(a.code)||!['A','B'].includes(a.coder)||!text(a.text)||!text(a.revision,100))throw Error('Invalid summary');if(!unique(r.journal,j=>j.id)||!unique(r.paraphrases,a=>a.segment)||!unique(r.summaries,a=>tuple(a.document,a.code,a.coder)))throw Error('Duplicate research record');if(r.themeReadings!==undefined){if(!Array.isArray(r.themeReadings)||r.themeReadings.some(a=>!a||!sets.themes.has(a.theme)||!['A','B'].includes(a.coder)||!text(a.claim,20000)||!a.claim.trim()||!text(a.scope,20000)||!text(a.revision,100)||!text(a.linkRevision,100)||!Array.isArray(a.links)||a.links.length>5000||a.links.some(l=>!l||!sets.segments.has(l.segment)||!['support','counter','qualify'].includes(l.role)||!text(l.note,2000))||!unique(a.links,l=>l.segment))||!unique(r.themeReadings,a=>tuple(a.theme,a.coder)))throw Error('Invalid theme interpretation')}if(r.lexicon!==undefined&&(!Array.isArray(r.lexicon)||r.lexicon.length>1000||r.lexicon.some(x=>!x||!safeId(x.id)||!text(x.name,200)||!x.name.trim()||!text(x.note,2000)||!Array.isArray(x.variants)||!x.variants.length||x.variants.length>100||x.variants.some(v=>!text(v,500)||!tokenize(v).length||tokenize(v).length>30)||!unique(x.variants,v=>v))||!unique(r.lexicon,x=>x.id)||!unique(r.lexicon,x=>norm(x.name))))throw Error('Invalid concept dictionary')}
 if(p.article!==undefined){
 const a=p.article,allowed=['title','problem','importance','objectives','questions','hypothesis','type','approach','collection','analysis','methodSource','application','validity','literature','theory','data','coding','identify','network','explore','summarize','interpret','findings','discussion','conProblem','conReview','conResults','novelty','recommendations','abstract','keywords'];
 const map=(v,f)=>plain(v)&&Object.entries(v).every(([k,x])=>f(k,x));
 if(!plain(a)||a.version!==1||!['fa','ar','en'].includes(a.language)||!Number.isInteger(a.step)||a.step<0||a.step>allowed.length||!['guided','integrated'].includes(a.introMode)||!['journal','imrad','qualitative','compact'].includes(a.template)||!['apa','chicago','mla','harvard','ieee','vancouver','persian'].includes(a.citationStyle)||typeof a.sample!=='boolean'||!text(a.introText,100000)||!['authors','affiliation','journal'].every(k=>text(a[k],2000))||!map(a.fields,(k,x)=>allowed.includes(k)&&text(x,100000))||!map(a.confirmed,(k,x)=>allowed.includes(k)&&text(x,100))||!map(a.reviewNotes,(k,x)=>allowed.includes(k)&&text(x,100000))||!map(a.links,(k,x)=>allowed.includes(k)&&Array.isArray(x)&&x.length<=5000&&x.every(safeId)&&new Set(x).size===x.length)||!map(a.metadata,(k,x)=>['domain','articleType','privacy','authorsNote','aiDisclosure'].includes(k)&&text(x,2000))||!map(a.custom,(k,x)=>['font','size','margin','spacing','numbered','order'].includes(k)&&text(x,200)))throw Error('Invalid article data');
 }
 return p;
}
// A workspace contains isolated, validated project copies. No data are shared by reference.
function workspace(project=empty()){const w={format:'openthematic-workspace-v1',active:'',projects:[]};addProject(w,project);return w}
function validateWorkspace(w){
 if(!w||w.format!=='openthematic-workspace-v1'||!Array.isArray(w.projects)||!w.projects.length||w.projects.length>100)throw Error('Invalid workspace (1–100 projects required)');
 const ids=new Set();for(const r of w.projects){if(!r||!safeId(r.id)||ids.has(r.id))throw Error('Invalid workspace project ID');ids.add(r.id);validate(r.project)}
 if(!ids.has(w.active))throw Error('Unknown active project');return w
}
function addProject(w,project=empty()){if(w.projects.length>=100)throw Error('Workspace supports up to 100 projects');const r={id:id(),project:validate(JSON.parse(JSON.stringify(project)))};w.projects.push(r);w.active=r.id;return r}
function activeProject(w){const r=w.projects.find(x=>x.id===w.active);if(!r)throw Error('Unknown active project');return r}
function selectProject(w,projectId){if(!w.projects.some(r=>r.id===projectId))throw Error('Unknown project');w.active=projectId;return activeProject(w)}
function removeProject(w,projectId){if(w.projects.length<=1)throw Error('Keep at least one project');if(!w.projects.some(r=>r.id===projectId))throw Error('Unknown project');w.projects=w.projects.filter(r=>r.id!==projectId);if(w.active===projectId)w.active=w.projects[0].id;return activeProject(w)}
function mergeWorkspace(w,incoming){validateWorkspace(w);validateWorkspace(incoming);if(w.projects.length+incoming.projects.length>100)throw Error('Workspace supports up to 100 projects');const copy=incoming.projects.map(r=>({id:id(),project:validate(JSON.parse(JSON.stringify(r.project)))}));const idx=incoming.projects.findIndex(r=>r.id===incoming.active);w.projects.push(...copy);w.active=copy[idx].id;return activeProject(w)}
function addSource(p,meta,parts=[]){
 const d={id:id(),title:String(meta.title??'').trim(),citation:String(meta.citation??''),sourceType:String(meta.sourceType??''),year:String(meta.year??''),doi:String(meta.doi??''),url:String(meta.url??''),provider:String(meta.provider??'')};for(const k of ['authors','publisher','journal','volume','issue','pages']){d[k]=Array.isArray(meta[k])?meta[k].join('; '):String(meta[k]??'');if(!text(d[k],1000))throw Error('Invalid bibliographic details')}
 if(p.documents.length>=50000||!d.title||!text(d.title,500)||!text(d.citation,2000)||!text(d.sourceType,100)||!text(d.year,20)||!text(d.doi,300)||!text(d.url,2000)||!text(d.provider,100))throw Error('Invalid source metadata');
 if(!Array.isArray(parts)||parts.length>10000||p.segments.length+parts.length>50000)throw Error('Too many segments');
 const segments=parts.map((s,i)=>{if(!s||!text(s.text)||!s.text.trim()||!text(s.ref??'',500))throw Error('Invalid source segment');return{id:id(),doc:d.id,text:s.text,ref:s.ref||String(i+1)}});
 p.documents.push(d);p.segments.push(...segments);return d
}
function addDoc(p,title,source,meta={}){const lines=String(source).split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(!lines.length)throw Error('Text is empty');return addSource(p,{...meta,title},lines.map((text,i)=>({text,ref:String(i+1)})))}
function addSourceText(p,doc,source){if(!p.documents.some(d=>d.id===doc))throw Error('Unknown source');const lines=String(source).split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(!lines.length||lines.length>10000||p.segments.length+lines.length>50000||lines.some(s=>!text(s)))throw Error('Invalid source text');const offset=p.segments.filter(s=>s.doc===doc&&!s.origin).length;p.segments.push(...lines.map((text,i)=>({id:id(),doc,text,ref:String(offset+i+1)})))}
function parseRIS(input){
 const rows=[];let d={};for(const line of String(input).split(/\r?\n/)){const m=line.match(/^([A-Z0-9]{2})  -\s*(.*)$/);if(!m)continue;const [,k,v]=m;if(k==='TY')d={sourceType:v,authors:[]};else if(k==='ER'){if(d.title)rows.push({...d,citation:[d.authors?.join(', '),d.year,d.journal,d.doi].filter(Boolean).join(' · '),provider:'RIS'});d={}}else if(['TI','T1','CT'].includes(k))d.title=d.title||v;else if(['AU','A1'].includes(k))(d.authors??=[]).push(v);else if(['PY','Y1'].includes(k))d.year=v.slice(0,4);else if(k==='PB')d.publisher=v;else if(k==='VL')d.volume=v;else if(k==='IS')d.issue=v;else if(k==='SP')d.pages=v;else if(k==='EP')d.pages=(d.pages?d.pages+'–':'')+v;else if(k==='DO')d.doi=v;else if(k==='UR')d.url=v;else if(['JO','JF','T2'].includes(k))d.journal=v;}return rows;
}
function parseCSL(input){const x=JSON.parse(input);if(!Array.isArray(x))throw Error('Expected CSL JSON array');return x.filter(x=>x&&typeof x.title==='string').map(x=>{const authors=(Array.isArray(x.author)?x.author:[]).map(a=>a.literal||[a.family,a.given].filter(Boolean).join(', ')).join('; '),year=String(x.issued?.['date-parts']?.[0]?.[0]??'');return{title:x.title,year,authors,publisher:x.publisher||'',journal:x['container-title']||'',volume:x.volume||'',issue:x.issue||'',pages:x.page||'',sourceType:x.type||'',citation:[authors,year,x['container-title'],x.DOI].filter(Boolean).join(' · '),doi:x.DOI||'',url:x.URL||'',provider:'CSL JSON'}})}
const citationStyles=['apa','chicago','mla','harvard','ieee','vancouver','persian'];
function citation(d,style='apa',index=1,locator=''){
 const authors=String(d.authors||'').split(/[;؛]/).map(s=>s.trim()).filter(Boolean),surname=a=>/[,،，]/.test(a)?a.split(/[,،，]/,1)[0].trim():a.trim().split(/\s+/).pop(),short=authors.length>2?surname(authors[0])+' et al.':authors.map(surname).join(' & '),author=authors.join('; '),year=d.year||'n.d.',title=d.title||'',venue=[d.journal,(d.volume||'')+(d.issue?'('+d.issue+')':''),d.pages].filter(Boolean).join(', '),publication=venue||d.publisher||'',link=d.doi?'https://doi.org/'+d.doi.replace(/^https?:\/\/doi\.org\//i,''):d.url||'',who=short||title,loc=locator?(!/^(p\.|pp\.|¶|ص|table|sheet|شناسه|ID|code|کد)/i.test(locator)?'p. '+locator:locator):'',join=(...x)=>x.filter(Boolean).join('. '),a=author||title,t=author?title:'';
 let inText,bib;
 switch(style){
 case 'ieee':inText='['+index+(loc?', '+loc:'')+']';bib='['+index+'] '+join(a,t,publication,d.year,link);break;
 case 'vancouver':inText='('+index+(loc?', '+loc:'')+')';bib=index+'. '+join(a,t,publication,d.year,link);break;
 case 'mla':inText='('+who+(locator?' '+locator.replace(/^p\.\s*/,''):'')+')';bib=join(a,author?'“'+title+'”':'',publication,d.year,link);break;
 case 'chicago':inText='('+who+' '+year+(loc?', '+loc:'')+')';bib=join(a,d.year,t,publication,link);break;
 case 'harvard':inText='('+who+', '+year+(loc?', '+loc:'')+')';bib=join(a+' ('+year+')',t,publication,link);break;
 case 'persian':inText='('+who+'، '+(d.year||'بی‌تا')+(locator?'، '+locator:'')+')';bib=[a,d.year?'('+d.year+')':'(بی‌تا)',t,publication,link].filter(Boolean).join('، ');break;
 default:inText='('+who+', '+year+(loc?', '+loc:'')+')';bib=join(a+' ('+year+')',t,publication,link);
 }return{inText,bibliography:bib,missing:['authors','year'].filter(k=>!d[k])}
}
function setTranslations(p,entries,language){if(!/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(language)||!Array.isArray(entries))throw Error('Invalid translation');for(const x of entries)if(!p.segments.some(s=>s.id===x.id)||!text(x.text)||!x.text.trim())throw Error('Invalid translation result');p.translations??={};for(const x of entries){p.translations[x.id]??={};p.translations[x.id][language]=x.text}}
function parseCSV(input){let rows=[],row=[],cell='',quoted=false;const x=String(input).replace(/^\uFEFF/,'');for(let i=0;i<x.length;i++){const c=x[i];if(c==='"'){if(quoted&&x[i+1]==='"'){cell+='"';i++}else quoted=!quoted}else if(!quoted&&(c===','||c==='\n'||c==='\r')){row.push(cell);cell='';if(c!==','){if(c==='\r'&&x[i+1]==='\n')i++;rows.push(row);row=[]}}else cell+=c;}if(quoted)throw Error('Unclosed CSV quote');if(cell||row.length){row.push(cell);rows.push(row)}return rows}
function addCode(p,name,description='',theme=null){name=String(name).trim();if(p.codes.length>=50000||!norm(name)||!text(name,500)||!text(description,2000)||p.codes.some(c=>norm(c.name)===norm(name)))throw Error('Code must be unique, nonempty and within limits');if(theme&&!p.themes.some(t=>t.id===theme&&t.level==='base'))throw Error('Invalid theme');let c={id:id(),name,description,theme};p.codes.push(c);return c}
function editCode(p,code,name,description='',theme=null){const c=p.codes.find(c=>c.id===code);name=String(name).trim();if(!c||!norm(name)||!text(name,500)||!text(description,2000)||p.codes.some(x=>x.id!==code&&norm(x.name)===norm(name))||theme&&!p.themes.some(t=>t.id===theme&&t.level==='base'))throw Error('Invalid or duplicate code');Object.assign(c,{name,description,theme:theme||null});pruneReviews(p);return c}
function addTheme(p,name,level,parent=null){name=String(name).trim();const up={base:'organizing',organizing:'global',global:null};if(p.themes.length>=50000||!name||!text(name,500)||!Object.hasOwn(up,level)||parent&&!p.themes.some(t=>t.id===parent&&t.level===up[level]))throw Error('Invalid theme');const t={id:id(),name,level,parent};p.themes.push(t);return t}
function editSegment(p,segment,ref,body){const s=p.segments.find(s=>s.id===segment);if(!s||s.origin||p.segments.some(x=>x.origin?.segment===s.id)||!text(ref,500)||!text(body)||!body.trim())throw Error('Invalid or linked segment');if(s.text!==body&&p.translations)delete p.translations[s.id];s.ref=ref;s.text=body;pruneReviews(p);return s}
function toggle(p,segment,code,coder){if(!p.segments.some(s=>s.id===segment)||!p.codes.some(c=>c.id===code)||!['A','B'].includes(coder))throw Error('Bad assignment');const i=p.assignments.findIndex(a=>a.segment===segment&&a.code===code&&a.coder===coder);if(i>=0)p.assignments.splice(i,1);else p.assignments.push({segment,code,coder});p.reviewed=p.reviewed.filter(r=>r.segment!==segment||r.coder!==coder);}
// A review is valid only for the exact text, source, codebook and coder decisions reviewed.
function fingerprint(value){const str=JSON.stringify(value);let a=2166136261,b=0x9e3779b9;for(let i=0;i<str.length;i++){a=Math.imul(a^str.charCodeAt(i),16777619);b=Math.imul(b^str.charCodeAt(i),2246822519)}return (a>>>0).toString(16)+':'+(b>>>0).toString(16)+':'+str.length}
function bookRevision(p){return fingerprint([p.codes,p.themes])}
function reviewRevision(p,segment,coder,book=bookRevision(p)){const s=p.segments.find(s=>s.id===segment);return s?fingerprint([book,s,p.documents.find(d=>d.id===s.doc),p.assignments.filter(a=>a.segment===segment&&a.coder===coder).map(a=>a.code).sort()]):null}
function isReviewed(p,segment,coder,book=bookRevision(p)){const r=p.reviewed.find(r=>r.segment===segment&&r.coder===coder);return Boolean(r?.revision&&r.revision===reviewRevision(p,segment,coder,book))}
function pruneReviews(p){const book=bookRevision(p);p.reviewed=p.reviewed.filter(r=>r.revision&&r.revision===reviewRevision(p,r.segment,r.coder,book))}
function reviewed(p,segment,coder,value){if(!p.segments.some(s=>s.id===segment)||!['A','B'].includes(coder))throw Error('Invalid review');p.reviewed=p.reviewed.filter(r=>r.segment!==segment||r.coder!==coder);if(value)p.reviewed.push({segment,coder,revision:reviewRevision(p,segment,coder)});}
function agreementReport(p,scope='all'){
 if(!['all','original'].includes(scope))throw Error('Invalid agreement scope');
 const eligible=p.segments.filter(s=>scope==='all'||!s.origin),book=bookRevision(p),markers=new Map(p.reviewed.map(r=>[tuple(r.segment,r.coder),r])),docs=new Map(p.documents.map(d=>[d.id,d])),assign=new Map();
 for(const a of p.assignments){const k=tuple(a.segment,a.coder);if(!assign.has(k))assign.set(k,new Set());assign.get(k).add(a.code)}
 const valid=(s,c)=>{const k=tuple(s.id,c),r=markers.get(k);return Boolean(r?.revision&&r.revision===fingerprint([book,s,docs.get(s.doc),[...(assign.get(k)||[])].sort()]))};
 const units=eligible.map(s=>({id:s.id,a:valid(s,'A'),b:valid(s,'B')})),both=units.filter(u=>u.a&&u.b),n=both.length, counts=new Map(p.codes.map(c=>[c.id,{yy:0,yn:0,ny:0}]));
 for(const u of both){const a=assign.get(tuple(u.id,'A'))||new Set(),b=assign.get(tuple(u.id,'B'))||new Set();for(const c of a){const x=counts.get(c);if(x)x[b.has(c)?'yy':'yn']++}for(const c of b)if(!a.has(c)&&counts.has(c))counts.get(c).ny++}
 const rows=p.codes.map(c=>{const {yy,yn,ny}=counts.get(c.id),nn=n-yy-yn-ny;if(!n)return {id:c.id,name:c.name,n,yy,yn,ny,nn,observed:null,kappa:null};const po=(yy+nn)/n,pa=(yy+yn)/n,pb=(yy+ny)/n,pe=pa*pb+(1-pa)*(1-pb);return{id:c.id,name:c.name,n,yy,yn,ny,nn,observed:po,kappa:Math.abs(1-pe)<1e-12?null:(po-pe)/(1-pe)}});
 return {scope,total:eligible.length,original:p.segments.filter(s=>!s.origin).length,quotations:p.segments.filter(s=>s.origin).length,reviewedA:units.filter(u=>u.a).length,reviewedB:units.filter(u=>u.b).length,both:n,units,rows}
}
function agreement(p,code){const row=agreementReport(p).rows.find(r=>r.id===code);if(!row)throw Error('Unknown code');const {id,name,...result}=row;return result}
function csvCell(s){s=String(s??'');if(/^[\s]*[=+@\-\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function reportIdentifiers(p){const raw=s=>String(s.ref||'').replace(/^شناسه\s+/,'');const frequencies=new Map(),reserved=new Set(p.segments.map(s=>'unit:'+s.id));for(const s of p.segments.filter(s=>!s.origin))frequencies.set(raw(s),(frequencies.get(raw(s))||0)+1);return new Map(p.segments.map(s=>[s.id,!s.origin&&raw(s)&&frequencies.get(raw(s))===1&&!reserved.has(raw(s))?raw(s):'unit:'+s.id]))}
function rows(p){const ids=reportIdentifiers(p);return p.segments.map(s=>{const d=p.documents.find(d=>d.id===s.doc);let codes=coder=>p.assignments.filter(a=>a.segment===s.id&&a.coder===coder).map(a=>p.codes.find(c=>c.id===a.code)?.name).join('; ');let themes=[...new Set(p.assignments.filter(a=>a.segment===s.id).map(a=>p.codes.find(c=>c.id===a.code)?.theme).filter(Boolean).map(t=>p.themes.find(x=>x.id===t)?.name))].join('; ');return[d.title,ids.get(s.id).startsWith('unit:')?s.ref+' · '+ids.get(s.id):s.ref,s.text,codes('A'),codes('B'),themes,p.notes[s.id]||'']})}
function codingTables(p,coder='A'){
 const tm=new Map(p.themes.map(t=>[t.id,t])),cs=new Map(p.codes.map(c=>[c.id,c])),ss=new Map(p.segments.map(s=>[s.id,s])),ds=new Map(p.documents.map(d=>[d.id,d]));
 const chain=t=>{const o=tm.get(t?.parent),g=tm.get(o?.parent);return [t?.name||'',o?.name||'',g?.name||'']};
 const ids=reportIdentifiers(p),identifier=s=>ids.get(s.id);
 return {evidence:p.segments.map(s=>[identifier(s),s.text,ds.get(s.doc)?.title||'']),
 findings:p.assignments.filter(a=>a.coder===coder).map(a=>{const c=cs.get(a.code),s=ss.get(a.segment);return [identifier(s),c.name,...chain(tm.get(c.theme))]}),
 hierarchy:p.themes.filter(t=>t.level==='base').map(chain)};
}
function provenanceRows(p){const ids=reportIdentifiers(p),ds=new Map(p.documents.map(d=>[d.id,d]));return p.segments.map(s=>[s.id,s.doc,ds.get(s.doc)?.title||'',s.ref||'',s.origin?'quotation':'original',s.origin?.segment||s.id,s.origin?.start??0,s.origin?.end??s.text.length,s.text,ids.get(s.id)])}
function csv(p){return '\uFEFF'+[['Document','Reference','Text','Coder A','Coder B','Basic themes','Memo'],...rows(p)].map(r=>r.map(csvCell).join(',')).join('\r\n')}

// A reviewer receives only the frozen source, segmentation and codebook, not prior work.
const copyObject=(x)=>JSON.parse(JSON.stringify(x));
const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(o,k)).map(k=>[k,copyObject(o[k])]));
function reviewerBasis(p){return {
 documents:p.documents.map(d=>({...pick(d,['id','title','citation','sourceType','year','doi','url','provider','authors','publisher','journal','volume','issue','pages','group']),...(d.attributes?{attributes:d.attributes.map(a=>pick(a,['name','value']))}:{})})),
 segments:p.segments.map(s=>({...pick(s,['id','doc','ref','text']),...(s.origin?{origin:pick(s.origin,['segment','start','end'])}:{})})),
 codes:p.codes.map(c=>pick(c,['id','name','description','theme'])),themes:p.themes.map(t=>pick(t,['id','name','level','parent']))
}}
function reviewerCopy(p){validate(p);const out=empty();out.title=p.title;Object.assign(out,reviewerBasis(p));out.settings={...out.settings,language:p.settings?.language==='en'?'en':'fa'};return validate(out)}
function revisionKey(p){
 const sortKeys=x=>Array.isArray(x)?x.map(sortKeys):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sortKeys(x[k])])):x;
 return JSON.stringify(sortKeys(reviewerBasis(p)));
}
function reviewMerge(p,incoming,source='A',target='B',{replace=false,preview=false}={}){
 validate(p);validate(incoming);
 if(!['A','B'].includes(source)||!['A','B'].includes(target))throw Error('Invalid coder');
 if(revisionKey(p)!==revisionKey(incoming))throw Error('Source, segments or codebook revision differs; merge blocked');
 const assignments=incoming.assignments.filter(a=>a.coder===source).map(a=>({segment:a.segment,code:a.code,coder:target}));
 const reviewed=incoming.reviewed.filter(r=>r.coder===source&&isReviewed(incoming,r.segment,source)).map(r=>({segment:r.segment,coder:target}));
 if(!assignments.length&&!reviewed.length)throw Error('No reviewer work to import');
 const old=p.assignments.filter(a=>a.coder===target),oldReviews=p.reviewed.filter(r=>r.coder===target);
 const signature=(arr)=>arr.map(a=>[a.segment,a.code??''].join('|')).sort().join('\n');
 const conflict=Boolean(old.length||oldReviews.length)&&(signature(old)!==signature(assignments)||signature(oldReviews)!==signature(reviewed));
 const result={assignments:assignments.length,reviewed:reviewed.length,previousAssignments:old.length,previousReviews:oldReviews.length,conflict};
 if(preview)return result;
 if(conflict&&!replace)throw Error('Target coder already has different work; explicit replacement required');
 // Never merge or overwrite memos, original text, other coder results, or settings.
 p.assignments=[...p.assignments.filter(a=>a.coder!==target),...assignments];
 p.reviewed=p.reviewed.filter(r=>r.coder!==target);for(const r of reviewed)p.reviewed.push({...r,revision:reviewRevision(p,r.segment,target)});
 return result;
}
function retrieve(p,{query='',code='',codes=[],mode='any',document='',group='',ungrouped=false,attribute='',value='',coder='A',memoOnly=false}={}){
 const q=norm(query), selected=[...new Set([code,...codes].filter(Boolean))], ds=new Map(p.documents.map(d=>[d.id,d])), map=new Map();for(const a of p.assignments){if(a.coder!==coder)continue;if(!map.has(a.segment))map.set(a.segment,new Set());map.get(a.segment).add(a.code)}
 return p.segments.filter(s=>{const d=ds.get(s.doc),has=c=>map.get(s.id)?.has(c),match=!selected.length||(mode==='all'?selected.every(has):mode==='none'?!selected.some(has):selected.some(has));return match&&(!document||s.doc===document)&&(!group||norm(d?.group)===norm(group))&&(!ungrouped||!norm(d?.group))&&(!attribute||(d?.attributes??[]).some(a=>norm(a.name)===norm(attribute)&&(!value||norm(a.value)===norm(value))))&&(!memoOnly||Boolean(p.notes[s.id]?.trim()))&&(!q||norm([s.text,s.ref,p.notes[s.id],d?.title,d?.citation].join(' ')).includes(q))});
}
function extractQuote(p,segment,start,end){const s=p.segments.find(x=>x.id===segment);if(!s||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>s.text.length||start>=end||!s.text.slice(start,end).trim())throw Error('Select a nonempty passage');if((start>0&&/[\uDC00-\uDFFF]/.test(s.text[start]))||(end<s.text.length&&/[\uDC00-\uDFFF]/.test(s.text[end])))throw Error('Select whole Unicode characters');if(start===0&&end===s.text.length)return s;const base=s.origin?p.segments.find(x=>x.id===s.origin.segment):s,offset=s.origin?.start??0;start+=offset;end+=offset;const old=p.segments.find(x=>x.origin?.segment===base.id&&x.origin.start===start&&x.origin.end===end);if(old)return old;if(p.segments.length>=50000)throw Error('Quotation limit reached');const q={id:id(),doc:base.doc,ref:base.ref,text:base.text.slice(start,end),origin:{segment:base.id,start,end}};p.segments.push(q);return q}
function removeQuote(p,segment){if(!p.segments.some(s=>s.id===segment&&s.origin))throw Error('Not a quotation');p.segments=p.segments.filter(s=>s.id!==segment);p.assignments=p.assignments.filter(a=>a.segment!==segment);p.reviewed=p.reviewed.filter(a=>a.segment!==segment);delete p.notes[segment];if(p.translations)delete p.translations[segment];pruneResearch(p)}
function applyCode(p,segments,code,coder){if(!p.codes.some(c=>c.id===code)||!['A','B'].includes(coder)||segments.some(id=>!p.segments.some(s=>s.id===id)))throw Error('Invalid batch');let n=0;for(const id of new Set(segments)){if(!p.assignments.some(a=>a.segment===id&&a.code===code&&a.coder===coder)){toggle(p,id,code,coder);n++}}return n}
function setSourceAttributes(d,group,attributes){if(!text(group,200)||norm(group)==='__ungrouped__'||!Array.isArray(attributes)||attributes.some(a=>!a||!text(a.name,100)||!a.name.trim()||!text(a.value,500))||new Set(attributes.map(a=>norm(a.name))).size!==attributes.length)throw Error('Invalid or duplicate attributes');d.group=group.trim();d.attributes=attributes.map(a=>({name:a.name.trim(),value:a.value.trim()}))}
function mergeCodes(p,source,target){if(source===target||![source,target].every(id=>p.codes.some(c=>c.id===id)))throw Error('Invalid merge');const existing=new Set(p.assignments.filter(a=>a.code===target).map(a=>JSON.stringify([a.segment,a.coder])));for(const a of p.assignments.filter(a=>a.code===source)){const k=JSON.stringify([a.segment,a.coder]);if(!existing.has(k)){p.assignments.push({...a,code:target});existing.add(k)}}p.assignments=p.assignments.filter(a=>a.code!==source);p.codes=p.codes.filter(c=>c.id!==source);pruneResearch(p);pruneReviews(p)}
function research(p){return p.research??={journal:[],summaries:[],paraphrases:[]}}
function pruneResearch(p){if(!p.research)return;const r=p.research;r.summaries=r.summaries.filter(a=>p.documents.some(d=>d.id===a.document)&&p.codes.some(c=>c.id===a.code));r.paraphrases=r.paraphrases.filter(a=>p.segments.some(s=>s.id===a.segment));if(r.themeReadings)r.themeReadings=r.themeReadings.filter(a=>p.themes.some(t=>t.id===a.theme)).map(a=>({...a,links:a.links.filter(l=>p.segments.some(s=>s.id===l.segment))}))}
function addJournal(p,body){if(!text(body)||!body.trim())throw Error('Empty journal entry');const e={id:id(),date:new Date().toISOString(),text:body.trim()};research(p).journal.push(e);return e}
function summaryRevision(p,document,code,coder){return fingerprint([p.documents.find(d=>d.id===document),p.codes.find(c=>c.id===code),retrieve(p,{document,code,coder})])}
function saveSummary(p,document,code,coder,body){if(!p.documents.some(d=>d.id===document)||!p.codes.some(c=>c.id===code)||!['A','B'].includes(coder)||!text(body)||!body.trim())throw Error('Invalid summary');let r=research(p);r.summaries=r.summaries.filter(a=>a.document!==document||a.code!==code||a.coder!==coder);r.summaries.push({document,code,coder,text:body,revision:summaryRevision(p,document,code,coder)})}
function saveParaphrase(p,segment,body){const s=p.segments.find(s=>s.id===segment);if(!s||!text(body))throw Error('Invalid paraphrase');let r=research(p);r.paraphrases=r.paraphrases.filter(a=>a.segment!==segment);if(body.trim())r.paraphrases.push({segment,text:body,revision:fingerprint(s)})}
function paraphrase(p,segment){const a=p.research?.paraphrases.find(a=>a.segment===segment);return a?{...a,stale:a.revision!==fingerprint(p.segments.find(s=>s.id===segment))}:null}
function wordFrequencies(p,{document='',group='',stopWords=[]}={}){const counts=new Map(),stop=new Set(stopWords.map(norm));for(const s of retrieve(p,{document,group}).filter(s=>!s.origin)){for(const w of s.text.match(/[\p{L}\p{M}]+(?:\u200c[\p{L}\p{M}]+)*/gu)||[]){const k=norm(w);if(k&&!stop.has(k))counts.set(k,(counts.get(k)||0)+1)}}return [...counts].map(([word,count])=>({word,count})).sort((a,b)=>b.count-a.count||a.word.localeCompare(b.word))}
// Orthographic operations preserve original UTF-16 offsets; no automatic stemming.
// Standard folds Persian/Arabic yeh and kaf, removes Arabic combining marks/tatweel,
// and normalizes digits. Expanded additionally folds alef variants and alef maqsura.
function lexicalKey(raw,profile='standard',joiner='ignore'){
 if(!['exact','standard','expanded'].includes(profile)||!['ignore','preserve','split'].includes(joiner))throw Error('Invalid orthographic profile');
 let s=String(raw);if(profile==='exact')return joiner==='ignore'?s.replace(/[\u200c\u200d]/g,''):s;
 s=s.normalize('NFKC').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/\u0640/g,'').replace(/[\p{M}]/gu,m=>/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff]/u.test(m)?'':m).replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)-(d.charCodeAt(0)>=0x6f0?0x6f0:0x660))).toLowerCase();
 if(profile==='expanded')s=s.replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ی');
 return joiner==='ignore'?s.replace(/[\u200c\u200d]/g,''):s;
}
function tokenize(value,{profile='standard',joiner='ignore'}={}){
 lexicalKey('',profile,joiner);
 const raw=String(value),pattern=joiner==='split'?/[\p{L}\p{N}\p{M}]+/gu:/[\p{L}\p{N}\p{M}]+(?:[\u200c\u200d][\p{L}\p{N}\p{M}]+)*/gu,found=[];
 for(const m of raw.matchAll(pattern)){const key=lexicalKey(m[0],profile,joiner);if(key&&/[\p{L}\p{N}]/u.test(key))found.push({key,raw:m[0],start:m.index,end:m.index+m[0].length})}return found
}
function corpus(p,{document='',group=''}={}){return retrieve(p,{document,group}).filter(s=>!s.origin)}
function lexicalStats(p,{document='',group='',profile='standard',joiner='ignore',stopWords=[],ngram=1}={}){
 if(![1,2,3].includes(ngram)||!Array.isArray(stopWords))throw Error('Invalid frequency options');
 const opts={profile,joiner},stop=new Set(stopWords.flatMap(w=>tokenize(w,opts).map(w=>w.key))),counts=new Map();let totalTokens=0,totalWindows=0,eligibleWindows=0;
 const source=corpus(p,{document,group}),documents=new Set(source.map(s=>s.doc));
 for(const s of source){const t=tokenize(s.text,opts);totalTokens+=t.length;for(let i=0;i+ngram<=t.length;i++){
  const group=t.slice(i,i+ngram),words=group.map(x=>x.key);
  // Only consecutive tokens separated by whitespace or joiners; no cross-punctuation n-grams.
  if(group.slice(1).some((x,j)=>!/^[\s\u200c\u200d]*$/u.test(s.text.slice(group[j].end,x.start))))continue;
  totalWindows++;if(words.some(w=>stop.has(w)))continue;eligibleWindows++;
  const key=words.join(' '),raw=s.text.slice(group[0].start,group.at(-1).end);let x=counts.get(key);if(!x){x={word:key,count:0,documents:new Set(),variants:new Set()};counts.set(key,x)}x.count++;x.documents.add(s.doc);if(x.variants.size<8)x.variants.add(raw)
 }}
 return{profile,joiner,ngram,totalTokens,totalWindows,eligibleWindows,documents:documents.size,rows:[...counts.values()].map(x=>({word:x.word,count:x.count,documents:x.documents.size,per1000:totalWindows?1000*x.count/totalWindows:0,variants:[...x.variants]})).sort((a,b)=>b.count-a.count||a.word.localeCompare(b.word,'fa'))}
}
function concordance(p,query,options={}){return conceptConcordance(p,[query],options)}
function conceptConcordance(p,terms,{document='',group='',profile='standard',joiner='ignore',window=6,limit=500}={}){
 if(!Number.isInteger(window)||window<1||window>20||!Number.isInteger(limit)||limit<1||limit>2000||!Array.isArray(terms)||!terms.length||terms.length>100)throw Error('Invalid concordance limits');
 const opts={profile,joiner},patterns=new Map();for(const term of terms){if(!text(term,500))throw Error('Invalid search form');const q=tokenize(term,opts).map(t=>t.key);if(!q.length||q.length>30)throw Error('Enter 1–30 search tokens per form');if(!patterns.has(q[0]))patterns.set(q[0],[]);const a=patterns.get(q[0]);if(!a.some(x=>tuple(...x.q)===tuple(...q)))a.push({q,term})}
 const rows=[];let total=0;const ds=new Map(p.documents.map(d=>[d.id,d]));
 for(const s of corpus(p,{document,group})){const t=tokenize(s.text,opts);for(let i=0;i<t.length;i++){for(const {q,term} of patterns.get(t[i].key)||[]){if(i+q.length>t.length||!q.every((w,j)=>t[i+j].key===w))continue;if(q.slice(1).some((_,j)=>!/^[\s\u200c\u200d]*$/u.test(s.text.slice(t[i+j].end,t[i+j+1].start))))continue;total++;if(rows.length>=limit)continue;const start=t[i].start,end=t[i+q.length-1].end,lo=t[Math.max(0,i-window)].start,hi=t[Math.min(t.length-1,i+q.length-1+window)].end;
 rows.push({segment:s.id,document:s.doc,source:ds.get(s.doc)?.title||'',ref:s.ref,start,end,before:s.text.slice(lo,start),match:s.text.slice(start,end),after:s.text.slice(end,hi),term,revision:fingerprint(s)})}}}
 return{total,rows,truncated:total>rows.length,profile,joiner}
}
function saveLexicon(p,name,variants,note='',existing=null){
 name=String(name).trim();if(!text(name,200)||!name||!text(note,2000)||!Array.isArray(variants)||!variants.length||variants.length>100||variants.some(v=>!text(v,500)||!tokenize(v).length||tokenize(v).length>30))throw Error('Invalid manual concept dictionary');const r=research(p);r.lexicon??=[];if(existing&&!r.lexicon.some(x=>x.id===existing))throw Error('Unknown concept');if(r.lexicon.some(x=>x.id!==existing&&norm(x.name)===norm(name)))throw Error('Duplicate concept name');if(!existing&&r.lexicon.length>=1000)throw Error('Concept limit reached');
 const c={id:existing||id(),name,variants:[...new Set(variants.map(v=>v.trim()))],note};r.lexicon=r.lexicon.filter(x=>x.id!==c.id);r.lexicon.push(c);return c
}
function codeConcordance(p,hits,code,coder){
 if(!Array.isArray(hits)||!hits.length||hits.length>2000||!p.codes.some(c=>c.id===code)||!['A','B'].includes(coder))throw Error('Invalid selected matches');
 const byId=new Map(p.segments.map(s=>[s.id,s])),spanKeys=new Set(p.segments.filter(s=>s.origin).map(s=>tuple(s.origin.segment,s.origin.start,s.origin.end))),newKeys=new Set();
 for(const h of hits){const s=byId.get(h.segment);if(!s||s.origin||fingerprint(s)!==h.revision||!Number.isInteger(h.start)||!Number.isInteger(h.end)||h.start<0||h.end>s.text.length||h.start>=h.end||s.text.slice(h.start,h.end)!==h.match||!h.match.trim()||/[\uDC00-\uDFFF]/.test(s.text[h.start]||'')||/[\uDC00-\uDFFF]/.test(s.text[h.end]||''))throw Error('Stale or invalid match; repeat the search');const k=tuple(h.segment,h.start,h.end);if(!spanKeys.has(k)&&!(h.start===0&&h.end===s.text.length))newKeys.add(k)}
 if(p.segments.length+newKeys.size>50000)throw Error('Quotation limit reached');
 const ids=hits.map(h=>extractQuote(p,h.segment,h.start,h.end).id);return{created:newKeys.size,assigned:applyCode(p,ids,code,coder),ids:[...new Set(ids)]}
}
function spanRelations(p,{left,right,coder='A',relation='overlap',distance=20,document='',group='',includeOriginal=false,limit=1000}={}){
 if(!p.codes.some(c=>c.id===left)||!p.codes.some(c=>c.id===right)||!['A','B'].includes(coder)||!['overlap','contains','near'].includes(relation)||!Number.isInteger(distance)||distance<0||distance>1000||!Number.isInteger(limit)||limit<1||limit>5000)throw Error('Invalid spatial query');
 const roots=new Map(corpus(p,{document,group}).map(s=>[s.id,s])),units=new Map(p.segments.map(s=>[s.id,s])),spans=new Map();for(const a of p.assignments){if(a.coder!==coder||![left,right].includes(a.code))continue;const s=units.get(a.segment),root=s.origin?.segment||s.id;if(!roots.has(root)||(!includeOriginal&&!s.origin))continue;let x=spans.get(root);if(!x){x={left:[],right:[]};spans.set(root,x)}const item={id:s.id,start:s.origin?.start??0,end:s.origin?.end??s.text.length,text:s.text};if(a.code===left)x.left.push(item);if(a.code===right)x.right.push(item)}
 let total=0,seenRoots=new Set(),rows=[],comparisons=0;for(const [root,group] of spans){for(const a of group.left)for(const b of group.right){if(++comparisons>2000000)throw Error('Spatial query too broad; restrict source or group');if(a.id===b.id||(left===right&&relation!=='contains'&&a.id>b.id))continue;const intersection=Math.max(0,Math.min(a.end,b.end)-Math.max(a.start,b.start)),gap=Math.max(0,Math.max(a.start,b.start)-Math.min(a.end,b.end));const hit=relation==='overlap'?intersection>0:relation==='contains'?a.start<=b.start&&a.end>=b.end:intersection===0&&gap<=distance;if(!hit)continue;total++;seenRoots.add(root);if(rows.length<limit)rows.push({root,document:roots.get(root).doc,ref:roots.get(root).ref,left:a,right:b,intersection,gap})}}
 return{total,roots:seenRoots.size,rows,truncated:total>rows.length,relation,distance}
}
function intervalLength(spans){const a=[...spans].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let start=-1,end=-1,total=0;for(const [l,r] of a){if(l>end){if(start>=0)total+=end-start;start=l;end=r}else end=Math.max(end,r)}return total+(start>=0?end-start:0)}
function mergedIntervals(spans){const result=[];for(const [l,r] of [...spans].sort((a,b)=>a[0]-b[0]||a[1]-b[1])){const prev=result.at(-1);if(prev&&l<=prev[1])prev[1]=Math.max(prev[1],r);else result.push([l,r])}return result}
function spanAgreement(p,{code,document='',group='',includeOriginal=false}={}){
 if(!p.codes.some(c=>c.id===code))throw Error('Choose a code');const roots=corpus(p,{document,group}),map=new Map(roots.map(s=>[s.id,{segment:s,A:[],B:[]}])),units=new Map(p.segments.map(s=>[s.id,s]));
 for(const a of p.assignments){if(a.code!==code)continue;const s=units.get(a.segment),r=map.get(s.origin?.segment||s.id);if(!r||(!includeOriginal&&!s.origin))continue;r[a.coder].push([s.origin?.start??0,s.origin?.end??s.text.length])}
 let aLength=0,bLength=0,intersection=0;const rows=[];for(const [id,r] of map){const a=mergedIntervals(r.A),b=mergedIntervals(r.B),aa=intervalLength(a),bb=intervalLength(b);let both=0,i=0,j=0;while(i<a.length&&j<b.length){both+=Math.max(0,Math.min(a[i][1],b[j][1])-Math.max(a[i][0],b[j][0]));if(a[i][1]<b[j][1])i++;else j++}aLength+=aa;bLength+=bb;intersection+=both;if(aa||bb)rows.push({root:id,document:r.segment.doc,ref:r.segment.ref,a:aa,b:bb,intersection:both,union:aa+bb-both})}
 const union=aLength+bLength-intersection;return{eligibleRoots:roots.length,positiveRoots:rows.length,a:aLength,b:bLength,intersection,union,jaccard:union?intersection/union:null,dice:aLength+bLength?2*intersection/(aLength+bLength):null,rows}
}
function comparison(p,{coder='A',attribute='',document=''}={}){
 if(!['A','B'].includes(coder))throw Error('Invalid coder');const docs=new Map(p.documents.map(d=>[d.id,d])),rootMap=new Map(corpus(p,{document}).map(s=>[s.id,s])),units=new Map(p.segments.map(s=>[s.id,s])),groups=new Map(),rootGroup=new Map();
 for(const s of rootMap.values()){const d=docs.get(s.doc),v=attribute?(d.attributes||[]).find(a=>norm(a.name)===norm(attribute))?.value:d.group,label=v?.trim()||'',key=label?tuple('value',norm(label)):tuple('missing');if(!groups.has(key))groups.set(key,{key,label,documents:new Set(),units:0,characters:0,codes:new Map()});const g=groups.get(key);g.documents.add(s.doc);g.units++;g.characters+=s.text.length;rootGroup.set(s.id,g)}
 for(const a of p.assignments){if(a.coder!==coder)continue;const s=units.get(a.segment),r=s.origin?.segment||s.id,g=rootGroup.get(r);if(!g)continue;if(!g.codes.has(a.code))g.codes.set(a.code,{units:new Set(),documents:new Set(),roots:new Map()});const c=g.codes.get(a.code);c.units.add(s.id);c.documents.add(s.doc);if(!c.roots.has(r))c.roots.set(r,[]);c.roots.get(r).push([s.origin?.start??0,s.origin?.end??s.text.length])}
 if(groups.size*p.codes.length>200000)throw Error('Comparison too broad; restrict source or choose a coarser grouping');const result=[];for(const g of groups.values())for(const c of p.codes){const x=g.codes.get(c.id),chars=x?[...x.roots.values()].reduce((n,r)=>n+intervalLength(r),0):0;result.push({group:g.label,code:c.name,codeId:c.id,documents:g.documents.size,documentHits:x?.documents.size||0,rootUnits:g.units,rootHits:x?.roots.size||0,codedUnits:x?.units.size||0,characters:g.characters,coveredCharacters:chars,documentRate:g.documents.size?(x?.documents.size||0)/g.documents.size:0,characterRate:g.characters?chars/g.characters:0})}return result
}
function themeEvidence(p,theme,coder='A'){
 if(!p.themes.some(t=>t.id===theme)||!['A','B'].includes(coder))throw Error('Invalid theme');const tm=new Map(p.themes.map(t=>[t.id,t])),ids=new Set([theme]);for(const t of p.themes){let parent=t.parent;while(parent){if(parent===theme){ids.add(t.id);break}parent=tm.get(parent)?.parent}}const codes=p.codes.filter(c=>ids.has(c.theme)),set=new Set(codes.map(c=>c.id)),by=new Map();for(const a of p.assignments){if(a.coder!==coder||!set.has(a.code))continue;if(!by.has(a.segment))by.set(a.segment,[]);by.get(a.segment).push(a.code)}return{codes,units:p.segments.filter(s=>by.has(s.id)).map(s=>({segment:s,codes:by.get(s.id)}))}
}
function themeRevision(p,theme,coder){const x=themeEvidence(p,theme,coder);return fingerprint([p.themes,p.codes,x.units,p.documents.filter(d=>x.units.some(u=>u.segment.doc===d.id))])}
function linksRevision(p,links){const ss=new Map(p.segments.map(s=>[s.id,s])),ds=new Map(p.documents.map(d=>[d.id,d]));return fingerprint(links.map(l=>{const s=ss.get(l.segment);return [s,ds.get(s?.doc)]}))}
function saveThemeReading(p,theme,coder,claim,scope,links){
 if(!text(claim,20000)||!claim.trim()||!text(scope,20000)||!Array.isArray(links)||links.length>5000||links.some(l=>!l)||!unique(links,l=>l.segment))throw Error('Invalid theme interpretation');
 themeEvidence(p,theme,coder);const units=new Set(p.segments.map(s=>s.id));if(links.some(l=>!l||!units.has(l.segment)||!['support','counter','qualify'].includes(l.role)||!text(l.note,2000)))throw Error('Invalid evidence link');
 const r=research(p);r.themeReadings??=[];r.themeReadings=r.themeReadings.filter(a=>a.theme!==theme||a.coder!==coder);r.themeReadings.push({theme,coder,claim,scope,links:copyObject(links),revision:themeRevision(p,theme,coder),linkRevision:linksRevision(p,links)})
}
function themeReading(p,theme,coder){const a=p.research?.themeReadings?.find(a=>a.theme===theme&&a.coder===coder);return a?{...a,stale:a.revision!==themeRevision(p,theme,coder)||a.linkRevision!==linksRevision(p,a.links)}:null}
function themeDiagnostics(p,coder='A'){const used=new Set(p.assignments.filter(a=>a.coder===coder).map(a=>a.code)),codedRoots=new Set(),byId=new Map(p.segments.map(s=>[s.id,s]));for(const a of p.assignments.filter(a=>a.coder===coder)){const s=byId.get(a.segment);if(s)codedRoots.add(s.origin?.segment||s.id)}return{undefinedCodes:p.codes.filter(c=>!c.description?.trim()).map(c=>c.id),unassignedCodes:p.codes.filter(c=>!c.theme).map(c=>c.id),unusedCodes:p.codes.filter(c=>!used.has(c.id)).map(c=>c.id),orphanThemes:p.themes.filter(t=>t.level!=='global'&&!t.parent).map(t=>t.id),uncodedRoots:p.segments.filter(s=>!s.origin&&!codedRoots.has(s.id)).map(s=>s.id)}}
function splitCode(p,source,target,segments,coder){if(source===target||!['A','B'].includes(coder)||![source,target].every(id=>p.codes.some(c=>c.id===id))||!Array.isArray(segments)||!segments.length)throw Error('Invalid split');const chosen=new Set(segments);if([...chosen].some(id=>!p.assignments.some(a=>a.segment===id&&a.code===source&&a.coder===coder)))throw Error('Selected evidence is not assigned to source code');applyCode(p,[...chosen],target,coder);p.assignments=p.assignments.filter(a=>!(a.code===source&&a.coder===coder&&chosen.has(a.segment)));p.reviewed=p.reviewed.filter(r=>!(r.coder===coder&&chosen.has(r.segment)));return chosen.size}
function codebookRows(p){return p.codes.map(c=>{const path=[];let t=p.themes.find(t=>t.id===c.theme);while(t){path.push(t.name);t=p.themes.find(x=>x.id===t.parent)}return[c.name,c.description||'',path.join(' → '),...['A','B'].map(coder=>p.assignments.filter(a=>a.code===c.id&&a.coder===coder).length)]})}
// A page locator is explicit when the reference starts with a page prefix; otherwise group as its own location.
function pageKey(s){const m=String(s.ref||'').match(/^(?:ص\.?|صفحه|p\.?|page)\s*([0-9۰-۹٠-٩]+)/i);return m?s.doc+'|'+m[1].replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)-(d.charCodeAt(0)>=0x6f0?0x6f0:0x660))).replace(/^0+(?=\d)/,''):s.doc+'|other'}
function matrix(p,mode='document',coder='A'){
 const docs=new Map(p.documents.map(d=>[d.id,d])),groups=new Map(),segments=new Map();
 for(const s of p.segments){const key=mode==='page'?pageKey(s):mode==='group'?(norm(docs.get(s.doc)?.group)||'__ungrouped__'):s.doc;segments.set(s.id,key);if(!groups.has(key)){const ref=mode==='page'?key.split('|').at(-1):'';groups.set(key,{key,label:mode==='group'?(docs.get(s.doc)?.group||'—'):mode==='page'?(docs.get(s.doc)?.title.slice(0,25)+' · '+(ref==='other'?'—':ref)):docs.get(s.doc)?.title||key})}}
 const columns=[...groups.values()],counts=new Map();
 for(const a of p.assignments){if(a.coder!==coder||!segments.has(a.segment))continue;const key=tuple(a.code,segments.get(a.segment));counts.set(key,(counts.get(key)||0)+1)}
 return {columns,rows:p.codes.map(c=>({id:c.id,label:c.name,counts:columns.map(g=>counts.get(tuple(c.id,g.key))||0)}))};
}
function analytics(p,coder='A'){
 if(!['A','B'].includes(coder))throw Error('Invalid coder');
 const unique=new Map(p.segments.map(s=>[s.id,new Set()]));for(const a of p.assignments)if(a.coder===coder)unique.get(a.segment)?.add(a.code);
 const order=new Map(p.codes.map((c,i)=>[c.id,i])),frequency=p.codes.map(c=>({id:c.id,name:c.name,count:0})),pairCounts=new Map();
 for(const set of unique.values()){const indexes=[...set].map(c=>order.get(c)).filter(i=>i!==undefined).sort((a,b)=>a-b);for(const i of indexes)frequency[i].count++;for(let j=0;j<indexes.length;j++)for(let k=j+1;k<indexes.length;k++){const key=tuple(indexes[j],indexes[k]);pairCounts.set(key,(pairCounts.get(key)||0)+1)}}
 const pairs=[...pairCounts].map(([key,count])=>{const [i,j]=JSON.parse(key);return{a:frequency[i].name,b:frequency[j].name,count}});
 const coded=[...unique.values()].filter(s=>s.size).length,reviewedCount=new Set(p.reviewed.filter(r=>r.coder===coder&&isReviewed(p,r.segment,coder)).map(r=>r.segment)).size;
 const documents=p.documents.map(d=>{const segs=p.segments.filter(s=>s.doc===d.id);return{title:d.title,total:segs.length,coded:segs.filter(s=>unique.get(s.id).size).length}});
 return {total:p.segments.length,coded,reviewed:reviewedCount,frequency:frequency.sort((a,b)=>b.count-a.count),pairs:pairs.sort((a,b)=>b.count-a.count),documents};
}
function sourceRows(p){return p.documents.map(d=>[d.title,d.sourceType||'',d.year||'',d.citation||'',p.segments.filter(s=>s.doc===d.id).length])}
function csvRows(rows,heads){return '\uFEFF'+[heads,...rows].map(r=>r.map(csvCell).join(',')).join('\r\n')}

const enc=new TextEncoder(),dec=new TextDecoder();
function bytesTo64(b){let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)}
function from64(s){return Uint8Array.from(atob(s),x=>x.charCodeAt(0))}
async function key(pass,salt){if(!globalThis.crypto?.subtle)throw Error('Web Crypto unavailable; launch on localhost');if(typeof pass!=='string'||pass.length<12)throw Error('Passphrase must have at least 12 characters');const k=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(p,pass,format){const payload=JSON.stringify(p);const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pass,salt),enc.encode(payload));return JSON.stringify({format,kdf:'PBKDF2-SHA256',iterations:600000,salt:bytesTo64(salt),iv:bytesTo64(iv),ciphertext:bytesTo64(new Uint8Array(ciphertext))})}
async function unseal(s,pass,format){const o=JSON.parse(s);if(o.format!==format||o.iterations!==600000||o.kdf!=='PBKDF2-SHA256')throw Error('Unsupported encrypted format');const salt=from64(o.salt),iv=from64(o.iv);if(salt.length!==16||iv.length!==12)throw Error('Invalid encryption parameters');const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},await key(pass,salt),from64(o.ciphertext));return JSON.parse(dec.decode(plain))}
async function encrypt(p,pass){return seal(validate(p),pass,'openthematic-encrypted-v1')}
async function decrypt(s,pass){return validate(await unseal(s,pass,'openthematic-encrypted-v1'))}
async function encryptWorkspace(w,pass){return seal(validateWorkspace(w),pass,'openthematic-workspace-encrypted-v1')}
async function decryptWorkspace(s,pass){return validateWorkspace(await unseal(s,pass,'openthematic-workspace-encrypted-v1'))}
return {empty,validate,workspace,validateWorkspace,addProject,activeProject,selectProject,removeProject,mergeWorkspace,encryptWorkspace,decryptWorkspace,reviewerCopy,reviewMerge,norm,citation,citationStyles,setTranslations,addDoc,addSource,addSourceText,parseRIS,parseCSL,parseCSV,addCode,editCode,addTheme,editSegment,toggle,reviewed,isReviewed,pruneReviews,agreement,agreementReport,provenanceRows,codingTables,rows,csv,csvCell,csvRows,sourceRows,extractQuote,removeQuote,applyCode,setSourceAttributes,mergeCodes,pruneResearch,addJournal,summaryRevision,saveSummary,saveParaphrase,paraphrase,wordFrequencies,lexicalKey,tokenize,lexicalStats,concordance,conceptConcordance,saveLexicon,codeConcordance,spanRelations,spanAgreement,comparison,themeEvidence,themeRevision,saveThemeReading,themeReading,themeDiagnostics,splitCode,codebookRows,retrieve,pageKey,matrix,analytics,encrypt,decrypt};
});
