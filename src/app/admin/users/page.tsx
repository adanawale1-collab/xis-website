"use client";
import Link from "next/link";
import {useCallback,useEffect,useMemo,useState} from "react";
import {createClient} from "@/lib/supabase/client";
import "../admin.css";

type User={id:string;full_name:string;phone:string|null;country:string|null;role:string;membership_status:string;membership_number:string|null;created_at:string};
const roleOptions=[
 {value:"member",label:"Xubin caadi ah",help:"Ma geli karo maamulka."},
 {value:"verified_member",label:"Xubin la xaqiijiyey",help:"Xubin la xaqiijiyey, maamulka ma geli karo."},
 {value:"staff",label:"Shaqaale",help:"Warar, musharrixiin, hoggaan iyo dukumentiyo."},
 {value:"district_leader",label:"Maamule Degmo",help:"Maamulka nuxurka xisbiga."},
 {value:"regional_leader",label:"Maamule Gobol",help:"Maamulka nuxurka iyo laanta gobolka."},
 {value:"national_executive",label:"Maamulka Sare",help:"Xubnaha, doorashooyinka iyo nuxurka."},
 {value:"super_admin",label:"Super Admin",help:"Dhammaan awoodaha, oo ay ku jirto magacaabista maamulka."},
] as const;
export default function UsersAdmin(){
 const[users,setUsers]=useState<User[]>([]),[loading,setLoading]=useState(true),[allowed,setAllowed]=useState(false),[search,setSearch]=useState(""),[message,setMessage]=useState("");
 const load=useCallback(async()=>{const s=createClient(),{data:{user}}=await s.auth.getUser();if(!user){location.href="/login?next=/admin/users";return}const{data:me}=await s.from("profiles").select("role").eq("id",user.id).single();if(me?.role!=="super_admin"){setLoading(false);return}setAllowed(true);const{data,error}=await s.from("profiles").select("id,full_name,phone,country,role,membership_status,membership_number,created_at").order("created_at",{ascending:false});if(error)setMessage(error.message);setUsers((data||[])as User[]);setLoading(false)},[]);
 useEffect(()=>{const t=setTimeout(load,0);return()=>clearTimeout(t)},[load]);
 const visible=useMemo(()=>users.filter(u=>`${u.full_name} ${u.phone||""} ${u.membership_number||""} ${u.role}`.toLowerCase().includes(search.toLowerCase())),[users,search]);
 async function changeRole(user:User,role:string){const label=roleOptions.find(r=>r.value===role)?.label||role;if(user.role===role)return;if(!confirm(`Ma hubtaa inaad ${user.full_name} siiso awoodda: ${label}?`))return;setMessage("Awoodda waa la beddelayaa…");const{error}=await createClient().rpc("super_admin_set_user_role",{p_user_id:user.id,p_role:role});if(error){setMessage(`Isbeddelku ma hirgelin: ${error.message}`);return}setMessage(`${user.full_name} hadda waa ${label}.`);await load()}
 async function logout(){await createClient().auth.signOut();location.href="/"}
 if(loading)return <main className="admin-state">Isticmaalayaasha ayaa la soo qaadayaa…</main>;if(!allowed)return <main className="admin-state"><h1>Gelitaan lama oggola</h1><p>Super Admin keliya ayaa qaybtan geli kara.</p></main>;
 return <main className="admin-shell"><aside className="admin-sidebar"><h2>XIS Admin</h2><Link href="/admin">Doorashooyinka</Link><Link href="/admin/members">Xubnaha</Link><strong>Awoodaha Users</strong><Link href="/admin/candidates">Musharrixiinta</Link><Link href="/admin/leaders">Hoggaanka</Link><Link href="/admin/news">Wararka</Link><Link href="/admin/documents">Dukumentiyada</Link><button className="admin-logout" onClick={logout}>Ka bax</button></aside><div className="admin-main"><div className="admin-heading"><div><div className="eyebrow">Super Admin</div><h1>Maamulka awoodaha users-ka</h1></div><Link className="btn btn-outline" href="/admin/members">Maamulka xubnaha</Link></div>{message&&<div className="admin-message" role="status">{message}</div>}<div className="admin-warning">Qofka waa inuu marka hore iska diiwaangeliyo website-ka. Kadib waxaad halkan uga magacaabi kartaa shaqaale ama maamule.</div><div className="role-guide">{roleOptions.slice(2).map(r=><div key={r.value}><strong>{r.label}</strong><span>{r.help}</span></div>)}</div><div className="member-toolbar"><input aria-label="Raadi users" placeholder="Magac, telefoon ama lambar ku raadi…" value={search} onChange={e=>setSearch(e.target.value)}/><span className="role-count">{visible.length} users</span></div><div className="member-list">{visible.map(u=><article className="member-row role-row" key={u.id}><div className="member-info"><strong>{u.full_name}</strong><span>{u.phone||"Telefoon ma leh"} · {u.country||"Waddan ma leh"}</span><small>{u.membership_number||"Lambar wali ma leh"} · {u.membership_status}</small></div><div className="member-identity"><span className="member-status verified">{roleOptions.find(r=>r.value===u.role)?.label||u.role}</span></div><label className="role-select-label">Awoodda<select value={u.role} onChange={e=>changeRole(u,e.target.value)}>{roleOptions.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select></label></article>)}</div></div></main>
}
