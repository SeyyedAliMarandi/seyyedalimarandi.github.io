/* OpenThematic core.js @ dbf1a374483bff925cc3873ed0a938abbdaffce7
https://github.com/SeyyedAliMarandi/OpenThematic
MIT License

Copyright (c) 2026 OpenThematic contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
(function(){
const module={exports:{}};
/* OpenThematic — dependency-free research data model */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OT=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const SCHEMA=1;
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const norm=s=>String(s??'').normalize('NFKC').replace(/ي|ى/g,'ی').replace(/ك/g,'ک').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/\u200c/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
const text=(v,max=1000000)=>typeof v==='string'&&v.length<=max;
const tuple=(...v)=>JSON.stringify(v);
const empty=()=>({schema:SCHEMA,title:'پژوهش جدید',documents:[],segments:[],codes:[],themes:[],assignments:[],notes:{},reviewed:[],translations:{},settings:{style:'apa',language:'fa',theme:'light',density:'comfortable',translationTarget:'fa',chartType:'bar'}});
function addSource(p,meta,parts=[]){
 const d={id:id(),title:String(meta.title??'').trim(),citation:String(meta.citation??''),sourceType:String(meta.sourceType??''),year:String(meta.year??''),doi:String(meta.doi??''),isbn:String(meta.isbn??''),url:String(meta.url??''),provider:String(meta.provider??'')};for(const k of ['authors','publisher','journal','volume','issue','pages']){d[k]=Array.isArray(meta[k])?meta[k].join('; '):String(meta[k]??'');if(!text(d[k],1000))throw Error('Invalid bibliographic details')}
 if(p.documents.length>=50000||!d.title||!text(d.title,500)||!text(d.citation,2000)||!text(d.sourceType,100)||!text(d.year,20)||!text(d.doi,300)||!text(d.isbn,100)||!text(d.url,2000)||!text(d.provider,100))throw Error('Invalid source metadata');
 if(!Array.isArray(parts)||parts.length>10000||p.segments.length+parts.length>50000)throw Error('Too many segments');
 const segments=parts.map((s,i)=>{if(!s||!text(s.text)||!s.text.trim()||!text(s.ref??'',500))throw Error('Invalid source segment');return{id:id(),doc:d.id,text:s.text,ref:s.ref||String(i+1)}});
 if(meta.citationName){if(!text(meta.citationName,1000))throw Error('Invalid citation name');d.citationName=meta.citationName;}if(!d.isbn)delete d.isbn;p.documents.push(d);p.segments.push(...segments);return d
}
function addDoc(p,title,source,meta={}){const lines=String(source).split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(!lines.length)throw Error('Text is empty');return addSource(p,{...meta,title},lines.map((text,i)=>({text,ref:String(i+1)})))}
function addCode(p,name,description='',theme=null){name=String(name).trim();if(p.codes.length>=50000||!norm(name)||!text(name,500)||!text(description,2000)||p.codes.some(c=>norm(c.name)===norm(name)))throw Error('Code must be unique, nonempty and within limits');if(theme&&!p.themes.some(t=>t.id===theme&&t.level==='base'))throw Error('Invalid theme');let c={id:id(),name,description,theme};p.codes.push(c);return c}
function addTheme(p,name,level,parent=null){name=String(name).trim();const up={base:'organizing',organizing:'global',global:null};if(p.themes.length>=50000||!name||!text(name,500)||!Object.hasOwn(up,level)||parent&&!p.themes.some(t=>t.id===parent&&t.level===up[level]))throw Error('Invalid theme');const t={id:id(),name,level,parent};p.themes.push(t);return t}
function toggle(p,segment,code,coder){if(!p.segments.some(s=>s.id===segment)||!p.codes.some(c=>c.id===code)||!['A','B'].includes(coder))throw Error('Bad assignment');const i=p.assignments.findIndex(a=>a.segment===segment&&a.code===code&&a.coder===coder);if(i>=0)p.assignments.splice(i,1);else p.assignments.push({segment,code,coder});p.reviewed=p.reviewed.filter(r=>r.segment!==segment||r.coder!==coder);}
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
function csv(p){return '\uFEFF'+[['Document','Reference','Text','Coder A','Coder B','Basic themes','Memo'],...rows(p)].map(r=>r.map(csvCell).join(',')).join('\r\n')}
function applyCode(p,segments,code,coder){if(!p.codes.some(c=>c.id===code)||!['A','B'].includes(coder)||segments.some(id=>!p.segments.some(s=>s.id===id)))throw Error('Invalid batch');let n=0;for(const id of new Set(segments)){if(!p.assignments.some(a=>a.segment===id&&a.code===code&&a.coder===coder)){toggle(p,id,code,coder);n++}}return n}
function themeEvidence(p,theme,coder='A'){
 if(!p.themes.some(t=>t.id===theme)||!['A','B'].includes(coder))throw Error('Invalid theme');const tm=new Map(p.themes.map(t=>[t.id,t])),ids=new Set([theme]);for(const t of p.themes){let parent=t.parent;while(parent){if(parent===theme){ids.add(t.id);break}parent=tm.get(parent)?.parent}}const codes=p.codes.filter(c=>ids.has(c.theme)),set=new Set(codes.map(c=>c.id)),by=new Map();for(const a of p.assignments){if(a.coder!==coder||!set.has(a.code))continue;if(!by.has(a.segment))by.set(a.segment,[]);by.get(a.segment).push(a.code)}return{codes,units:p.segments.filter(s=>by.has(s.id)).map(s=>({segment:s,codes:by.get(s.id)}))}
}
function themeDiagnostics(p,coder='A'){const used=new Set(p.assignments.filter(a=>a.coder===coder).map(a=>a.code)),codedRoots=new Set(),byId=new Map(p.segments.map(s=>[s.id,s]));for(const a of p.assignments.filter(a=>a.coder===coder)){const s=byId.get(a.segment);if(s)codedRoots.add(s.origin?.segment||s.id)}return{undefinedCodes:p.codes.filter(c=>!c.description?.trim()).map(c=>c.id),unassignedCodes:p.codes.filter(c=>!c.theme).map(c=>c.id),unusedCodes:p.codes.filter(c=>!used.has(c.id)).map(c=>c.id),orphanThemes:p.themes.filter(t=>t.level!=='global'&&!t.parent).map(t=>t.id),uncodedRoots:p.segments.filter(s=>!s.origin&&!codedRoots.has(s.id)).map(s=>s.id)}}
function codebookRows(p){return p.codes.map(c=>{const path=[];let t=p.themes.find(t=>t.id===c.theme);while(t){path.push(t.name);t=p.themes.find(x=>x.id===t.parent)}return[c.name,c.description||'',path.join(' → '),...['A','B'].map(coder=>p.assignments.filter(a=>a.code===c.id&&a.coder===coder).length)]})}
return {norm,empty,addDoc,addSource,addCode,addTheme,toggle,applyCode,rows,csv,themeEvidence,themeDiagnostics,reviewed,agreement,agreementReport,codebookRows};
});

const open=module.exports, host=globalThis.OT;
const names=['agreementReport','themeEvidence','themeDiagnostics'];
if(!host || !names.every(k=>Object.getOwnPropertyDescriptor(host,k)?.writable))return;
const sample=open.empty();
open.addDoc(sample,'Sample','A\nB');
const root=open.addTheme(sample,'Theme','global');
const code=open.addCode(sample,'Code');
for(const c of ['A','B']){
 open.toggle(sample,sample.segments[0].id,code.id,c);
 for(const u of sample.segments)open.reviewed(sample,u.id,c,true);
}
const args=[[sample],[sample,root.id],[sample]];
if(!names.every((k,i)=>JSON.stringify(host[k](...args[i]))===JSON.stringify(open[k](...args[i]))))return;
for(const k of names)host[k]=open[k];
const link=document.getElementById('ot-public-core');
if(link){
 link.textContent='OpenThematic · dbf1a37';
 link.title='OpenThematic — agreement, theme evidence and diagnostics';
 link.dataset.active='true';
}
})();
