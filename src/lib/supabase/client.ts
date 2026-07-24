import {createBrowserClient} from "@supabase/ssr";
const projectUrl="https://ysisqvhtnwjcaklmjxrp.supabase.co";
const publishableKey="sb_publishable_GD9Pi6ZgnDJIyyZKk_gllg_4Df1EN9p";
let browserClient: ReturnType<typeof createBrowserClient> | undefined;
export function createClient(){
  if(!browserClient){
    browserClient=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL||projectUrl,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||publishableKey);
  }
  return browserClient;
}
