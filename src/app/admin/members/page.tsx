"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "../admin.css";

type Member = {
  id: string;
  full_name: string;
  phone: string | null;
  country: string | null;
  city: string | null;
  region: string | null;
  role: string;
  membership_status: string;
  membership_number: string | null;
  created_at: string;
};

const adminRoles = ["national_executive", "super_admin"];

export default function MembersAdmin() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      location.href = "/login?next=/admin/members";
      return;
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userData.user.id)
      .single();
    if (!profile || !adminRoles.includes(profile.role)) {
      setLoading(false);
      return;
    }
    setAllowed(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("id,full_name,phone,country,city,region,role,membership_status,membership_number,created_at")
      .order("created_at", { ascending: false });
    if (error) setMessage(`Xogta lama soo qaadi karin: ${error.message}`);
    setMembers((data || []) as Member[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const visible = useMemo(
    () =>
      members.filter((member) => {
        const matchesStatus = filter === "all" || member.membership_status === filter;
        const text = `${member.full_name} ${member.phone || ""} ${member.country || ""} ${member.membership_number || ""}`.toLowerCase();
        return matchesStatus && text.includes(search.toLowerCase());
      }),
    [members, filter, search],
  );

  async function setStatus(member: Member, status: string) {
    const label = status === "verified" ? "xaqiijiso" : status === "rejected" ? "diido" : "hakiso";
    if (!confirm(`Ma hubtaa inaad ${label} ${member.full_name}?`)) return;
    setMessage("Isbeddelka waa la kaydinayaa…");
    const { error } = await createClient().rpc("admin_set_membership_status", {
      p_member_id: member.id,
      p_status: status,
    });
    if (error) {
      setMessage(`Isbeddelku ma hirgelin: ${error.message}`);
      return;
    }
    setMessage(`${member.full_name}: xaaladda waa la beddelay.`);
    await load();
  }

  async function logout() {
    await createClient().auth.signOut();
    location.href = "/";
  }

  if (loading) return <main className="admin-state">Xubnaha ayaa la soo qaadayaa…</main>;
  if (!allowed)
    return (
      <main className="admin-state">
        <h1>Gelitaan lama oggola</h1>
        <p>Qaybtan waxaa geli kara maamulka sare oo keliya.</p>
      </main>
    );

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <h2>XIS Admin</h2>
        <Link href="/admin">Doorashooyinka</Link>
        <strong>Xubnaha</strong>
        <Link href="/admin/users">Awoodaha Users</Link>
        <Link href="/admin/regions">Laamaha</Link>
        <Link href="/admin/audit">Audit Logs</Link>
        <Link href="/admin/candidates">Musharrixiinta</Link>
        <Link href="/admin/leaders">Hoggaanka</Link>
        <Link href="/admin/news">Wararka</Link>
        <Link href="/admin/documents">Dukumentiyada</Link>
        <button className="admin-logout" onClick={logout}>Ka bax</button>
      </aside>
      <div className="admin-main">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Dashboard-ka maamulka</div>
            <h1>Maamulka xubnaha</h1>
          </div>
          <Link className="btn btn-outline" href="/admin">Doorashooyinka</Link>
        </div>
        {message && <div className="admin-message">{message}</div>}
        <div className="member-metrics">
          <div><strong>{members.length}</strong><span>Dhammaan</span></div>
          <div><strong>{members.filter((m) => m.membership_status === "pending").length}</strong><span>Sugaya</span></div>
          <div><strong>{members.filter((m) => m.membership_status === "verified").length}</strong><span>La xaqiijiyey</span></div>
        </div>
        <div className="member-toolbar">
          <input aria-label="Raadi xubnaha" placeholder="Magac, telefoon ama lambar ku raadi…" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select aria-label="Kala saar xaaladda" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">Dhammaan xaaladaha</option>
            <option value="pending">Sugaya</option>
            <option value="verified">La xaqiijiyey</option>
            <option value="rejected">La diiday</option>
            <option value="suspended">La hakiyey</option>
          </select>
        </div>
        <div className="member-list">
          {visible.length === 0 ? <div className="admin-card">Xubno ku habboon raadinta lama helin.</div> : visible.map((member) => (
            <article className="member-row" key={member.id}>
              <div className="member-info">
                <strong>{member.full_name}</strong>
                <span>{member.phone || "Telefoon lama gelin"} · {member.city || "Magaalo lama gelin"}, {member.country || "Waddan lama gelin"}</span>
                <small>{member.region || "Qurba-joog / Maamul Goboleed lama dooran"} · {new Date(member.created_at).toLocaleDateString()}</small>
              </div>
              <div className="member-identity">
                <span className={`member-status ${member.membership_status}`}>{member.membership_status}</span>
                <strong>{member.membership_number || "Lambar wali ma leh"}</strong>
              </div>
              <div className="member-actions">
                {member.membership_status !== "verified" && <button className="approve" onClick={() => setStatus(member, "verified")}>Xaqiiji</button>}
                {member.membership_status !== "rejected" && <button onClick={() => setStatus(member, "rejected")}>Diid</button>}
                {member.membership_status === "verified" && <button onClick={() => setStatus(member, "suspended")}>Haki</button>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
