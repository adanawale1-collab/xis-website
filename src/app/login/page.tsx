import {LoginForm} from "@/components/AuthForms";import {pageMeta} from "@/lib/seo";
export const metadata=pageMeta({title:"Gal akoonkaaga",description:"Xubnaha XIS halkan ka gal si aad u maamusho profile-kaaga, kaarka xubinnimada, ogeysiisyada iyo codbixinta.",path:"/login",index:false});
export default function Login(){return <main><section><LoginForm/></section></main>}
