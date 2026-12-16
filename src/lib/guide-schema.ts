type Guide={slug:string;title:string;description:string;date:string;updated?:string;language?:string;screenshot?:{src:string}};
const site='https://xis.so';
/** Only facts already visible on the article; unknown authors and dates are omitted. */
export function guideJsonLd(a:Guide){
 const url=site+'/guides/'+a.slug;
 return JSON.stringify({'@context':'https://schema.org','@graph':[
  {'@type':'Article','@id':url+'#article',url,mainEntityOfPage:{'@type':'WebPage','@id':url},headline:a.title,description:a.description,datePublished:a.date,...(a.updated?{dateModified:a.updated}:{}),inLanguage:a.language||'so',publisher:{'@type':'Organization',name:'XIS',url:site},...(a.screenshot?{image:[new URL(a.screenshot.src,site).href]}:{})},
  {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'XIS',item:site+'/'},{'@type':'ListItem',position:2,name:'Guides',item:site+'/guides'},{'@type':'ListItem',position:3,name:a.title,item:url}]}
 ]}).replace(/</g,'\\u003c');
}
