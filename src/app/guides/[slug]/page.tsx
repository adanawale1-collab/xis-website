import { guideJsonLd } from "@/lib/guide-schema";
import Link from "next/link";
import { notFound } from "next/navigation";
import {getGuides} from "../feed";
export const dynamic="force-dynamic";
import styles from "../guides.module.css";
import { pageMeta } from "@/lib/seo";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const articles=await getGuides();const a=articles.find(a=>a.slug===slug);if(!a)return {};const meta=pageMeta({title:a.seoTitle,description:a.description,path:"/guides/"+a.slug}); return {...meta,openGraph:{...meta.openGraph,type:"article",publishedTime:a.date}};}
export default async function Guide({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const articles=await getGuides();const a=articles.find(a=>a.slug===slug);if(!a)notFound();return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:guideJsonLd(a)}}/><main lang="so" className={styles.page}><Link href="/guides">← Hagitaannada</Link><article><header><p className={styles.eyebrow}>XIS</p><h1>{a.title}</h1><p><time dateTime={a.date}>{a.date}</time></p><p>{a.description}</p></header>{a.sections.map(s=><section key={s.heading}><h2>{s.heading}</h2>{s.paragraphs.map(p=><p key={p}>{p}</p>)}</section>)}<section><h2>Ilaha</h2><ul>{a.sources.map(url=><li key={url}><a href={url}>{new URL(url).hostname+new URL(url).pathname}</a></li>)}</ul></section></article><nav aria-label="Hagitaanno kale"><h2>Hagitaanno kale</h2><ul>{articles.filter(o=>o.slug!==a.slug).map(o=><li key={o.slug}><Link href={"/guides/"+o.slug}>{o.title}</Link></li>)}</ul></nav></main></>}
