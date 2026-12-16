import test from 'node:test';
import assert from 'node:assert/strict';
import {guideJsonLd} from '../src/lib/guide-schema.ts';
test('article data matches visible facts and canonical without invented dates/authors',()=>{
 const json=JSON.parse(guideJsonLd({slug:'example',title:'A guide',description:'A factual guide.',date:'2026-12-06',language:'so'}));
 const [article,breadcrumb]=json['@graph'];
 assert.equal(article['@type'],'Article');assert.equal(article.headline,'A guide');assert.equal(article.datePublished,'2026-12-06');
 assert.ok(article.url.endsWith('/guides/example'));assert.equal(article.mainEntityOfPage['@id'],article.url);assert.equal(article.inLanguage,'so');
 assert.equal(article.author,undefined);assert.equal(article.dateModified,undefined);assert.equal(article.image,undefined);
 assert.equal(breadcrumb['@type'],'BreadcrumbList');assert.equal(breadcrumb.itemListElement.at(-1).item,article.url);
});
test('keeps supplied update date and escapes script closing content without losing text',()=>{
 const raw=guideJsonLd({slug:'safe',title:'</script><img src=x>',description:'A & B',date:'2026-12-06',updated:'2026-12-13'});
 assert.ok(!raw.includes('<'));const article=JSON.parse(raw)['@graph'][0];assert.equal(article.headline,'</script><img src=x>');assert.equal(article.dateModified,'2026-12-13');
});
