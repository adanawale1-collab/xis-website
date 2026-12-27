import {LoginForm} from "@/components/AuthForms";import {pageMeta} from "@/lib/seo";
export const metadata=pageMeta({title:"Gal akoonkaaga",description:"Xubnaha XIS halkan ka gal si aad u maamusho profile-kaaga, kaarka xubinnimada, ogeysiisyada iyo codbixinta.",path:"/login",index:false});
export default async function Login({searchParams}:{searchParams:Promise<{auth_error?:string}>}){const params=await searchParams;return <main><section><LoginForm authError={!!params.auth_error}/></section></main>}
