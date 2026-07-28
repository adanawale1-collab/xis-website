"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "../admin.css";

type Region = {
  id: number;
  name_so: string;
  name_en: string;
};

type Branch = {
  id: string;
  name_so: string;
  country: string;
  city: string | null;
  branch_type: string;
  leader_name: string | null;
  status: string;
};

const allowedRoles = ["staff", "regional_leader", "district_leader", "national_executive", "super_admin"];

export default function RegionsAdmin() {
  const [regions, setRegions] = useState<Region[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      location.href = "/login?next=/admin/regions";
      return;
    }
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (!profile || !allowedRoles.includes(profile.role)) {
      setLoading(false);
      return;
    }
    setAllowed(true);
    const [{ data: regionData }, { data: branchData }] = await Promise.all([
      supabase.from("regions").select("id,name_so,name_en").order("id"),
      supabase.from("branches").select("id,name_so,country,city,branch_type,leader_name,status").order("created_at", { ascending: false }),
    ]);
    setRegions((regionData || []) as Region[]);
    setBranches((branchData || []) as Branch[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const { error } = await createClient().from("branches").insert({
      name_so: String(values.get("name_so")),
      name_en: String(values.get("name_en")) || null,
      country: String(values.get("country")),
      city: String(values.get("city")) || null,
      branch_type: String(values.get("branch_type")),
      region_id: Number(values.get("region_id")) || null,
      leader_name: String(values.get("leader_name")) || null,
      contact_email: String(values.get("contact_email")) || null,
      contact_phone: String(values.get("contact_phone")) || null,
      description_so: String(values.get("description_so")) || null,
      status: String(values.get("status")),
    });
    if (error) {
      setMessage(error.message);
      return;
    }
    form.reset();
    setMessage("Branch saved.");
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this branch?")) return;
    const { error } = await createClient().from("branches").delete().eq("id", id);
    if (error) setMessage(error.message);
    else {
      setMessage("Branch deleted.");
      await load();
    }
  }

  if (loading) return <main className="admin-state">Loading branches...</main>;
  if (!allowed) return <main className="admin-state"><h1>Access denied</h1></main>;

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <h2>XIS Admin</h2>
        <Link href="/admin">Elections</Link>
        <Link href="/admin/members">Members</Link>
        <Link href="/admin/users">User permissions</Link>
        <strong>Branches</strong>
        <Link href="/admin/audit">Audit logs</Link>
      </aside>
      <div className="admin-main">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Admin dashboard</div>
            <h1>Federal member states and branches</h1>
          </div>
          <Link className="btn btn-outline" href="/regions">View public page</Link>
        </div>
        {message && <div className="admin-message">{message}</div>}
        <section className="admin-grid">
          <form className="admin-card" onSubmit={add}>
            <h2>Add branch</h2>
            <label>Name (Somali)<input name="name_so" required /></label>
            <label>Name (English)<input name="name_en" /></label>
            <div className="two-fields">
              <label>Country<input name="country" required /></label>
              <label>City<input name="city" /></label>
            </div>
            <label>Branch type
              <select name="branch_type">
                <option value="diaspora">Diaspora branch</option>
                <option value="regional">Federal member state</option>
                <option value="district">District</option>
              </select>
            </label>
            <label>Federal member state
              <select name="region_id">
                <option value="">None</option>
                {regions.map((region) => <option key={region.id} value={region.id}>{region.name_en || region.name_so}</option>)}
              </select>
            </label>
            <label>Branch leader<input name="leader_name" /></label>
            <div className="two-fields">
              <label>Email<input name="contact_email" type="email" /></label>
              <label>Phone<input name="contact_phone" /></label>
            </div>
            <label>Description (Somali)<textarea name="description_so" rows={3} /></label>
            <label>Status
              <select name="status">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </label>
            <button className="btn btn-primary">Save branch</button>
          </form>
          <div className="admin-card">
            <h2>Branches ({branches.length})</h2>
            {branches.length === 0 ? <p>No branches have been added yet.</p> : (
              <div className="document-admin-list">
                {branches.map((branch) => (
                  <article key={branch.id}>
                    <div className="document-icon">XIS</div>
                    <div>
                      <strong>{branch.name_so}</strong>
                      <small>{branch.city || "—"}, {branch.country} · {branch.branch_type} · {branch.status}</small>
                      <span>{branch.leader_name || "No branch leader assigned"}</span>
                      <div className="member-actions">
                        <button onClick={() => remove(branch.id)}>Delete</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
