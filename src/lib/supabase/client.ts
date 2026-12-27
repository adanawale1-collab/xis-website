import {createBrowserClient} from "@supabase/ssr";
import {createClient as createPlainClient} from "@supabase/supabase-js";
const projectUrl="https://ysisqvhtnwjcaklmjxrp.supabase.co";
const publishableKey="sb_publishable_GD9Pi6ZgnDJIyyZKk_gllg_4Df1EN9p";
let browserClient: ReturnType<typeof createBrowserClient> | undefined;
export function createClient(){
  if(!browserClient){
    browserClient=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL||projectUrl,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||publishableKey);
  }
  return browserClient;
}

/** Only for requesting recovery emails. The default PKCE client ties the link to the
    requesting browser, so links opened in another browser, app or phone would fail. */
export function createRecoveryClient(){
  return createPlainClient(process.env.NEXT_PUBLIC_SUPABASE_URL||projectUrl,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||publishableKey,{
    auth:{flowType:"implicit",persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:"xis-recovery-request"},
  });
}
