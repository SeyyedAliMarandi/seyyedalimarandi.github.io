# OpenThematic

هستهٔ مستقل تحلیل مضمون فارسی و عربی. هر سطر غیرخالی یک واحد تحلیل است. داده‌ها در حافظه می‌مانند. خروجی CSV شامل متن اصلی است و باید محرمانه نگهداری شود.

Standalone MIT thematic analysis engine. No network or dependencies. Run node --test on Node 24. Use only in-memory projects created by empty(). The caller handles storage. Agreement uses units reviewed by both coders after the last relevant change. Undefined kappa is null.

```js
const ot = require('./core');
const p = ot.empty();
ot.addDoc(p,'نمونه','گفت‌وگو آزاد بود');
const code = ot.addCode(p,'آزادی بیان');
ot.toggle(p,p.segments[0].id,code.id,'A');
console.log(ot.csv(p));
```
See core.test.js for three-level themes and coder review.
