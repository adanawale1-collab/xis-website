"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "../admin.css";

type Leader = {
  id: string;
  full_name: string;
  title_so: string;
  title_en: string | null;
  biography_so: string | null;
  biography_en: string | null;
  photo_path: string | null;
  sort_order: number;
  status: "draft" | "published";
};

const roles = ["staff", "regional_leader", "district_leader", "national_executive", "super_admin"];

export default function LeadersAdmin() {
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<Leader | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      location.href = "/login?next=/admin/leaders";
      return;
    }
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (!profile || !roles.includes(profile.role)) {
      setLoading(false);
      return;
    }
    setAllowed(true);
    const { data, error } = await supabase
      .from("leaders")
      .select("id,full_name,title_so,title_en,biography_so,biography_en,photo_path,sort_order,status")
      .order("sort_order")
      .order("full_name");
    if (error) setMessage(error.message);
    setLeaders((data || []) as Leader[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const file = values.get("photo") as File;
    const supabase = createClient();
    let photo = editing?.photo_path || null;
    let uploaded: string | null = null;
    setMessage("Saving...");

    if (file?.size) {
      if (file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setMessage("Upload a JPEG, PNG, or WebP image smaller than 5 MB.");
        return;
      }
      uploaded = `leaders/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase() || "jpg"}`;
      const { error } = await supabase.storage.from("public-media").upload(uploaded, file, { contentType: file.type });
      if (error) {
        setMessage(error.message);
        return;
      }
      photo = uploaded;
    }

    const record = {
      full_name: String(values.get("full_name")),
      title_so: String(values.get("title_so")),
      title_en: String(values.get("title_en") || "") || null,
      biography_so: String(values.get("biography_so") || "") || null,
      biography_en: String(values.get("biography_en") || "") || null,
      photo_path: photo,
      sort_order: Number(values.get("sort_order")) || 0,
      status: String(values.get("status")),
    };
    const { error } = editing
      ? await supabase.from("leaders").update(record).eq("id", editing.id)
      : await supabase.from("leaders").insert(record);
    if (error) {
      if (uploaded) await supabase.storage.from("public-media").remove([uploaded]);
      setMessage(error.message);
      return;
    }
    if (editing?.photo_path && uploaded) {
      await supabase.storage.from("public-media").remove([editing.photo_path]);
    }
    form.reset();
    setEditing(null);
    setMessage(editing ? "Leader details updated." : "Leader added.");
    await load();
  }

  async function changeStatus(id: string, value: Leader["status"]) {
    const { error } = await createClient().from("leaders").update({ status: value }).eq("id", id);
    if (error) setMessage(error.message);
    else {
      setMessage(value === "published" ? "Leader published." : "Leader hidden.");
      await load();
    }
  }

  async function remove(leader: Leader) {
    if (!confirm(`Delete ${leader.full_name}?`)) return;
    const supabase = createClient();
    const { error } = await supabase.from("leaders").delete().eq("id", leader.id);
    if (error) {
      setMessage(error.message);
      return;
    }
    if (leader.photo_path) await supabase.storage.from("public-media").remove([leader.photo_path]);
    setEditing(null);
    setMessage("Leader deleted.");
    await load();
  }

  async function logout() {
    await createClient().auth.signOut();
    location.href = "/";
  }

  const imageUrl = (path: string | null) =>
    path ? createClient().storage.from("public-media").getPublicUrl(path).data.publicUrl : "";

  if (loading) return <main className="admin-state">Loading leaders...</main>;
  if (!allowed) return <main className="admin-state"><h1>Access denied</h1></main>;

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <h2>XIS Admin</h2>
        <Link href="/admin">Elections</Link>
        <Link href="/admin/members">Members</Link>
        <Link href="/admin/candidates">Candidates</Link>
        <strong>Leadership</strong>
        <Link href="/admin/news">News</Link>
        <Link href="/admin/documents">Documents</Link>
        <button className="admin-logout" onClick={logout}>Log out</button>
      </aside>
      <div className="admin-main">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Admin dashboard</div>
            <h1>Leadership management</h1>
          </div>
          <Link className="btn btn-outline" href="/leadership">View public page</Link>
        </div>
        {message && <div className="admin-message" role="status">{message}</div>}
        <section className="admin-grid">
          <form className="admin-card" onSubmit={save} key={editing?.id || "new"}>
            <h2>{editing ? "Edit leader" : "Add leader"}</h2>
            <label>Full name<input name="full_name" required defaultValue={editing?.full_name} /></label>
            <div className="two-fields">
              <label>Position (Somali)<input name="title_so" required defaultValue={editing?.title_so} /></label>
              <label>Position (English)<input name="title_en" defaultValue={editing?.title_en || ""} /></label>
            </div>
            <label>Biography (Somali)<textarea name="biography_so" rows={4} defaultValue={editing?.biography_so || ""} /></label>
            <label>Biography (English)<textarea name="biography_en" rows={4} defaultValue={editing?.biography_en || ""} /></label>
            <div className="two-fields">
              <label>Display order<input name="sort_order" type="number" min="0" defaultValue={editing?.sort_order || 0} /></label>
              <label>Status
                <select name="status" defaultValue={editing?.status || "draft"}>
                  <option value="draft">Draft — hidden</option>
                  <option value="published">Published — public</option>
                </select>
              </label>
            </div>
            <label>Photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" /></label>
            <div className="member-actions">
              <button className="btn btn-primary">{editing ? "Save changes" : "Save leader"}</button>
              {editing && <button type="button" onClick={() => setEditing(null)}>Cancel</button>}
            </div>
          </form>
          <div className="admin-card">
            <h2>Leaders ({leaders.length})</h2>
            {leaders.length === 0 ? <p>No leaders have been added yet.</p> : (
              <div className="candidate-admin-cards">
                {leaders.map((leader) => (
                  <article key={leader.id}>
                    {leader.photo_path
                      ? <Image src={imageUrl(leader.photo_path)} alt={leader.full_name} width={82} height={92} />
                      : <div className="candidate-placeholder">XIS</div>}
                    <div>
                      <strong>{leader.full_name}</strong>
                      <span>{leader.title_en || leader.title_so}</span>
                      <small>Order: {leader.sort_order} · {leader.status}</small>
                      <div className="member-actions">
                        <button className="approve" onClick={() => setEditing(leader)}>Edit</button>
                        {leader.status === "published"
                          ? <button onClick={() => changeStatus(leader.id, "draft")}>Hide</button>
                          : <button onClick={() => changeStatus(leader.id, "published")}>Publish</button>}
                        <button onClick={() => remove(leader)}>Delete</button>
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
