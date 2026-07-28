"use client";
import Link from "next/link";
import {useCallback,useEffect,useMemo,useState} from "react";
import {createClient} from "@/lib/supabase/client";
import "../admin.css";

type User={id:string;full_name:string;phone:string|null;country:string|null;role:string;membership_status:string;membership_number:string|null;created_at:string};
const roleOptions=[
 {value:"member",label:"Member",help:"Cannot access the administration area."},
 {value:"verified_member",label:"Verified Member",help:"Verified member without administration access."},
 {value:"staff",label:"Staff",help:"Manage news, candidates, leadership and documents."},
 {value:"district_leader",label:"District Administrator",help:"Manage party content."},
 {value:"regional_leader",label:"Regional Administrator",help:"Manage content and the regional branch."},
 {value:"national_executive",label:"National Executive",help:"Manage members, elections and content."},
 {value:"super_admin",label:"Super Admin",help:"Full access, including assigning administration roles."},
] as const;
export default function UsersAdmin(){
 const[users,setUsers]=useState<User[]>([]),[loading,setLoading]=useState(true),[allowed,setAllowed]=useState(false),[search,setSearch]=useState(""),[message,setMessage]=useState("");
 const load=useCallback(async()=>{const s=createClient(),{data:{user}}=await s.auth.getUser();if(!user){location.href="/login?next=/admin/users";return}const{data:me}=await s.from("profiles").select("role").eq("id",user.id).single();if(me?.role!=="super_admin"){setLoading(false);return}setAllowed(true);const{data,error}=await s.from("profiles").select("id,full_name,phone,country,role,membership_status,membership_number,created_at").order("created_at",{ascending:false});if(error)setMessage(error.message);setUsers((data||[])as User[]);setLoading(false)},[]);
 useEffect(()=>{const t=setTimeout(load,0);return()=>clearTimeout(t)},[load]);
 const visible=useMemo(()=>users.filter(u=>`${u.full_name} ${u.phone||""} ${u.membership_number||""} ${u.role}`.toLowerCase().includes(search.toLowerCase())),[users,search]);
 async function changeRole(user:User,role:string){const label=roleOptions.find(r=>r.value===role)?.label||role;if(user.role===role)return;if(!confirm(`Are you sure you want to assign ${label} to ${user.full_name}?`))return;setMessage("Updating role…");const{error}=await createClient().rpc("super_admin_set_user_role",{p_user_id:user.id,p_role:role});if(error){setMessage(`The role could not be updated: ${error.message}`);return}setMessage(`${user.full_name} is now ${label}.`);await load()}
 async function logout(){await createClient().auth.signOut();location.href="/"}
 if(loading)return <main className="admin-state">Loading users…</main>;if(!allowed)return <main className="admin-state"><h1>Access denied</h1><p>Only a Super Admin can access this section.</p></main>;
 return <main className="admin-shell"><aside className="admin-sidebar"><h2>XIS Admin</h2><Link href="/admin">Elections</Link><Link href="/admin/members">Members</Link><strong>User Roles</strong><Link href="/admin/candidates">Candidates</Link><Link href="/admin/leaders">Leadership</Link><Link href="/admin/news">News</Link><Link href="/admin/documents">Documents</Link><button className="admin-logout" onClick={logout}>Sign out</button></aside><div className="admin-main"><div className="admin-heading"><div><div className="eyebrow">Super Admin</div><h1>User Roles & Permissions</h1></div><Link className="btn btn-outline" href="/admin/members">Manage Members</Link></div>{message&&<div className="admin-message" role="status">{message}</div>}<div className="admin-warning">A person must register on the website first. You can then assign them a staff or administrator role here.</div><div className="role-guide">{roleOptions.slice(2).map(r=><div key={r.value}><strong>{r.label}</strong><span>{r.help}</span></div>)}</div><div className="member-toolbar"><input aria-label="Search users" placeholder="Search by name, phone or membership number…" value={search} onChange={e=>setSearch(e.target.value)}/><span className="role-count">{visible.length} users</span></div><div className="member-list">{visible.map(u=><article className="member-row role-row" key={u.id}><div className="member-info"><strong>{u.full_name}</strong><span>{u.phone||"No phone"} · {u.country||"No country"}</span><small>{u.membership_number||"No membership number yet"} · {u.membership_status}</small></div><div className="member-identity"><span className="member-status verified">{roleOptions.find(r=>r.value===u.role)?.label||u.role}</span></div><label className="role-select-label">Role<select value={u.role} onChange={e=>changeRole(u,e.target.value)}>{roleOptions.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}</select></label></article>)}</div></div></main>
}
