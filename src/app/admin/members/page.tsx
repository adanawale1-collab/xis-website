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
    if (error) setMessage(`Unable to load data: ${error.message}`);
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
    const label = status === "verified" ? "verify" : status === "rejected" ? "reject" : "suspend";
    if (!confirm(`Are you sure you want to ${label} ${member.full_name}?`)) return;
    setMessage("Saving changes…");
    const { error } = await createClient().rpc("admin_set_membership_status", {
      p_member_id: member.id,
      p_status: status,
    });
    if (error) {
      setMessage(`Changes could not be saved: ${error.message}`);
      return;
    }
    setMessage(`${member.full_name}: status updated.`);
    await load();
  }

  async function logout() {
    await createClient().auth.signOut();
    location.href = "/";
  }

  if (loading) return <main className="admin-state">Loading members…</main>;
  if (!allowed)
    return (
      <main className="admin-state">
        <h1>Access denied</h1>
        <p>Only senior administrators can access this section.</p>
      </main>
    );

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <h2>XIS Admin</h2>
        <Link href="/admin">Elections</Link>
        <strong>Members</strong>
        <Link href="/admin/users">User Roles &amp; Permissions</Link>
        <Link href="/admin/regions">Branches</Link>
        <Link href="/admin/audit">Audit Logs</Link>
        <Link href="/admin/candidates">Candidates</Link>
        <Link href="/admin/leaders">Leadership</Link>
        <Link href="/admin/news">News</Link>
        <Link href="/admin/documents">Documents</Link>
        <button className="admin-logout" onClick={logout}>Sign out</button>
      </aside>
      <div className="admin-main">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Admin dashboard</div>
            <h1>Member management</h1>
          </div>
          <Link className="btn btn-outline" href="/admin">Elections</Link>
        </div>
        {message && <div className="admin-message">{message}</div>}
        <div className="member-metrics">
          <div><strong>{members.length}</strong><span>Total</span></div>
          <div><strong>{members.filter((m) => m.membership_status === "pending").length}</strong><span>Pending</span></div>
          <div><strong>{members.filter((m) => m.membership_status === "verified").length}</strong><span>Verified</span></div>
        </div>
        <div className="member-toolbar">
          <input aria-label="Search members" placeholder="Search by name, phone, or membership number…" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select aria-label="Filter by status" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
        <div className="member-list">
          {visible.length === 0 ? <div className="admin-card">No members match your search.</div> : visible.map((member) => (
            <article className="member-row" key={member.id}>
              <div className="member-info">
                <strong>{member.full_name}</strong>
                <span>{member.phone || "No phone number"} · {member.city || "No city"}, {member.country || "No country"}</span>
                <small>{member.region || "Diaspora / no federal member state selected"} · {new Date(member.created_at).toLocaleDateString()}</small>
              </div>
              <div className="member-identity">
                <span className={`member-status ${member.membership_status}`}>{member.membership_status}</span>
                <strong>{member.membership_number || "No membership number yet"}</strong>
              </div>
              <div className="member-actions">
                {member.membership_status !== "verified" && <button className="approve" onClick={() => setStatus(member, "verified")}>Verify</button>}
                {member.membership_status !== "rejected" && <button onClick={() => setStatus(member, "rejected")}>Reject</button>}
                {member.membership_status === "verified" && <button onClick={() => setStatus(member, "suspended")}>Suspend</button>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
