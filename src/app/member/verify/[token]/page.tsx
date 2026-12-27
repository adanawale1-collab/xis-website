"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
type Card={full_name:string;membership_number:string;membership_status:string;country:string|null;region:string|null;membership_issued_at:string};
export default function Verify(){
 const {token}=useParams<{token:string}>();
 return <CardVerification key={token} token={token}/>;
}
function CardVerification({token}:{token:string}){
 const [card,setCard]=useState<Card|null>(null),[loading,setLoading]=useState(true),[failed,setFailed]=useState(false);
 useEffect(()=>{
  let active=true;
  async function run(){
   try {
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token))return;
    const {data,error}=await createClient().rpc('verify_membership_card',{card_token:token});
    if(active){setFailed(!!error);setCard(!error&&Array.isArray(data)&&data.length?data[0] as Card:null);}
   }catch{if(active)setFailed(true);}
   finally{if(active)setLoading(false);}
  }
  void run();return()=>{active=false;};
 },[token]);
 return <main><div className="page-hero"><div className="container"><div className="eyebrow">Xaqiijinta Kaarka XIS</div><h1>{loading?'Waa la hubinayaa…':failed?'Xaqiijinta lama dhammeystirin':card?'Kaarku waa ansax':'Kaarkan lama xaqiijin'}</h1></div></div><section><div className="container verify-card">
 {!loading&&card?<div className="panel"><div className="verified-mark">✓</div><h2>{card.full_name}</h2><p className="card-number">{card.membership_number}</p><p><strong>Xaaladda:</strong> Xubin la xaqiijiyey</p><p><strong>Waddanka:</strong> {card.country||'—'}</p><p><strong>Maamul Goboleed / Laan:</strong> {card.region||'Qurba-joog'}</p></div>:!loading&&<div className="notice" role={failed?'alert':'status'}>{failed?'Server-ka lama xiriiri karo. Dib u cusboonaysii bogga si aad mar kale u hubiso.':'QR Code-kan ma aha kaar xubinimo oo XIS ansax ah.'}</div>}
 </div></section></main>;
}
