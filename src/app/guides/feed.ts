import localArticles from "./articles.json";
import {cache} from "react";
export type WeeklyGuide={slug:string;title:string;seoTitle:string;description:string;date:string;updated?:string;language:string;sections:{heading:string;paragraphs:string[]}[];sources:string[]};

const SOURCE="https://bizirank.bizicore.com/api/public-guides/xis";
const HOST="xis.so";
function valid(a:unknown):a is WeeklyGuide{
 if(!a||typeof a!=="object")return false;
 const v=a as Record<string,unknown>;
 return typeof v.slug==="string"&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.slug)&&v.slug.length<=100&&typeof v.title==="string"&&v.title.length<=200&&typeof v.seoTitle==="string"&&typeof v.description==="string"&&typeof v.date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v.date)&&typeof v.language==="string"&&Array.isArray(v.sections)&&v.sections.length>=3&&v.sections.length<=12&&v.sections.every(s=>s&&typeof s.heading==="string"&&Array.isArray(s.paragraphs)&&s.paragraphs.length>0&&s.paragraphs.every((p:unknown)=>typeof p==="string"))&&Array.isArray(v.sources)&&v.sources.length>0&&v.sources.every(u=>{try{const url=new URL(u);return url.protocol==="https:"&&!url.username&&!url.password&&url.hostname.replace(/^www\./,"")===HOST;}catch{return false;}});
}
export const weeklyGuides=cache(async ():Promise<WeeklyGuide[]>=>{
 try{const r=await fetch(SOURCE,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(6000)});
  if(!r.ok)return [];const data=await r.json();if(data.version!==1||!Array.isArray(data.articles))return [];
  return data.articles.slice(0,100).filter(valid);
 }catch{return [];}
});

type Guide=WeeklyGuide;
export const getGuides=cache(async ():Promise<Guide[]>=>{const remote=await weeklyGuides();const local:Guide[]=localArticles;const seen=new Set(local.map(a=>a.slug));return [...remote.filter(a=>!seen.has(a.slug)),...local];});
