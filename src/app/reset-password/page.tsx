import { ResetPasswordForm } from '@/components/AccountRecovery';
import { pageMeta } from '@/lib/seo';
export const metadata = pageMeta({title:'Deji fure cusub',description:'Deji fure sir ah oo cusub akoonkaaga XIS.',path:'/reset-password',index:false});
export default function Page() { return <main><ResetPasswordForm /></main>; }
