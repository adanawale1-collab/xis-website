import { EmailHelpForm } from '@/components/AccountRecovery';
import { pageMeta } from '@/lib/seo';
export const metadata = pageMeta({title:'Dib u dir xaqiijinta email-ka',description:'Dib u codso email-ka xaqiijinta akoonkaaga XIS.',path:'/resend-confirmation',index:false});
export default function Page() { return <main><section><EmailHelpForm kind="confirmation" /></section></main>; }
