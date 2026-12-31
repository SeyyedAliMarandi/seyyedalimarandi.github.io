const test=require('node:test'),a=require('node:assert/strict'),o=require('./core');
test('Arabic and Persian equivalent labels',()=>{
 const p=o.empty();o.addCode(p,'كِتاب يكم');a.throws(()=>o.addCode(p,'کتاب یکم'));a.throws(()=>o.addCode(p,'  '));a.equal(p.codes.length,1)
});
test('three levels, evidence and CSV',()=>{
 const p=o.empty();o.addDoc(p,'نمونه','متن اول\nمتن دوم');
 const g=o.addTheme(p,'فراگیر','global'),m=o.addTheme(p,'میانی','organizing',g.id),b=o.addTheme(p,'پایه','base',m.id);
 const c=o.addCode(p,'کد','شرح',b.id);
 o.applyCode(p,[p.segments[0].id],c.id,'A');a.equal(o.themeEvidence(p,g.id).units.length,1);a.match(o.csv(p),/متن اول/);a.equal(o.themeDiagnostics(p).unusedCodes.length,0);a.match(o.codebookRows(p)[0][2],/فراگیر/)
});
test('two coders, review invalidation',()=>{
 const p=o.empty();o.addDoc(p,'مثال','الف\nب');const c=o.addCode(p,'کد');
 for(const k of ['A','B']){o.toggle(p,p.segments[0].id,c.id,k);for(const s of p.segments)o.reviewed(p,s.id,k,true)}
 a.equal(o.agreement(p,c.id).kappa,1);o.toggle(p,p.segments[0].id,c.id,'B');a.equal(o.agreementReport(p).both,1)
});
