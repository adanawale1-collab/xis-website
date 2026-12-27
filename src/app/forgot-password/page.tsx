import { EmailHelpForm } from '@/components/AccountRecovery';
import { pageMeta } from '@/lib/seo';
export const metadata = pageMeta({title:'Soo celi furaha sirta ah',description:'Codso link aad ku soo ceshato akoonkaaga XIS.',path:'/forgot-password',index:false});
export default function Page() { return <main><section><EmailHelpForm kind="recovery" /></section></main>; }
