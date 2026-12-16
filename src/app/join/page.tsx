import { publicDescriptions } from "@/lib/public-descriptions";
import {JoinForm} from "@/components/AuthForms";import {pageMeta} from "@/lib/seo";
export const metadata=pageMeta({title:"Ku biir XIS — xubin noqo",description: publicDescriptions.join,path:"/join"});
export default function Join(){return <main><div className="page-hero"><div className="container"><div className="eyebrow">Xubin noqo · Meel kasta oo dunida ah</div><h1>Ku biir XIS</h1><p>Qof kasta oo Soomaali ah oo jira 15 sano ama ka weyn wuu is-diiwaangelin karaa, waddan kasta oo uu dunida ka joogo.</p></div></div><section><JoinForm/></section></main>}
