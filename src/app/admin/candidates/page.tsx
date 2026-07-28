"use client";
import Link from "next/link";
import Image from "next/image";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "../admin.css";
type Candidate = {
  id: string;
  full_name: string;
  position_so: string;
  region_id: number | null;
  biography_so: string | null;
  manifesto_so: string | null;
  photo_path: string | null;
  video_url: string | null;
  status: string;
};
const regions = [
  { id: 1, name: "Banaadir" },
  { id: 2, name: "Galmudug" },
  { id: 3, name: "Puntland" },
  { id: 4, name: "Jubbaland" },
  { id: 5, name: "Hirshabelle" },
  { id: 6, name: "Koonfur Galbeed" },
  { id: 7, name: "Waqooyi Bari" },
];
const adminRoles = [
  "staff",
  "regional_leader",
  "district_leader",
  "national_executive",
  "super_admin",
];
export default function CandidatesAdmin() {
  const [candidates, setCandidates] = useState<Candidate[]>([]),
    [loading, setLoading] = useState(true),
    [allowed, setAllowed] = useState(false),
    [message, setMessage] = useState("");
  const load = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      location.href = "/login?next=/admin/candidates";
      return;
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (!profile || !adminRoles.includes(profile.role)) {
      setLoading(false);
      return;
    }
    setAllowed(true);
    const { data, error } = await supabase
      .from("candidates")
      .select(
        "id,full_name,position_so,region_id,biography_so,manifesto_so,photo_path,video_url,status",
      )
      .order("created_at", { ascending: false });
    if (error) setMessage(`Unable to load data: ${error.message}`);
    setCandidates((data || []) as Candidate[]);
    setLoading(false);
  }, []);
  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);
  async function createCandidate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget,
      values = new FormData(form),
      file = values.get("photo") as File,
      supabase = createClient();
    let photoPath: string | null = null;
    setMessage("Saving candidate…");
    if (file?.size) {
      if (file.size > 5 * 1024 * 1024) {
        setMessage("The image must be smaller than 5MB.");
        return;
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setMessage("Please upload a JPEG, PNG, or WebP image.");
        return;
      }
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      photoPath = `candidates/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage
        .from("public-media")
        .upload(photoPath, file, { contentType: file.type });
      if (error) {
        setMessage(`Unable to upload image: ${error.message}`);
        return;
      }
    }
    const { error } = await supabase
      .from("candidates")
      .insert({
        full_name: String(values.get("full_name")),
        position_so: String(values.get("position_so")),
        region_id: Number(values.get("region_id")) || null,
        biography_so: String(values.get("biography_so") || ""),
        manifesto_so: String(values.get("manifesto_so") || ""),
        video_url: String(values.get("video_url") || "") || null,
        photo_path: photoPath,
        status: String(values.get("status")),
      });
    if (error) {
      if (photoPath)
        await supabase.storage.from("public-media").remove([photoPath]);
      setMessage(`Unable to save candidate: ${error.message}`);
      return;
    }
    form.reset();
    setMessage("Candidate added.");
    await load();
  }
  async function setStatus(id: string, status: string) {
    const { error } = await createClient()
      .from("candidates")
      .update({ status })
      .eq("id", id);
    if (error) {
      setMessage(`Unable to change status: ${error.message}`);
      return;
    }
    setMessage(
      status === "published"
        ? "Candidate published."
        : "Candidate hidden.",
    );
    await load();
  }
  async function remove(candidate: Candidate) {
    if (!confirm(`Are you sure you want to delete ${candidate.full_name}?`)) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("candidates")
      .delete()
      .eq("id", candidate.id);
    if (error) {
      setMessage(`Could not delete: ${error.message}`);
      return;
    }
    if (candidate.photo_path)
      await supabase.storage
        .from("public-media")
        .remove([candidate.photo_path]);
    setMessage("Candidate deleted.");
    await load();
  }
  async function logout() {
    await createClient().auth.signOut();
    location.href = "/";
  }
  function photoUrl(path: string | null) {
    return path
      ? createClient().storage.from("public-media").getPublicUrl(path).data
          .publicUrl
      : "";
  }
  if (loading)
    return (
      <main className="admin-state">Loading candidates…</main>
    );
  if (!allowed)
    return (
      <main className="admin-state">
        <h1>Access denied</h1>
      </main>
    );
  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <h2>XIS Admin</h2>
        <Link href="/admin">Elections</Link>
        <Link href="/admin/members">Members</Link>
        <Link href="/admin/users">User Roles &amp; Permissions</Link>
        <strong>Candidates</strong>
        <Link href="/admin/leaders">Leadership</Link>
        <Link href="/admin/news">News</Link>
        <Link href="/admin/documents">Documents</Link>
        <button className="admin-logout" onClick={logout}>
          Sign out
        </button>
      </aside>
      <div className="admin-main">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Admin dashboard</div>
            <h1>Candidate management</h1>
          </div>
          <Link className="btn btn-outline" href="/candidates">
            View public page
          </Link>
        </div>
        {message && <div className="admin-message">{message}</div>}
        <section className="admin-grid">
          <form className="admin-card" onSubmit={createCandidate}>
            <h2>Add candidate</h2>
            <label>
              Full name
              <input name="full_name" required />
            </label>
            <label>
              Position sought
              <input
                name="position_so"
                required
                placeholder="Example: XIS Chairperson"
              />
            </label>
            <label>
              Federal Member State
              <select name="region_id" defaultValue="">
                <option value="">National / Diaspora</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Biography
              <textarea name="biography_so" rows={3} />
            </label>
            <label>
              Candidate manifesto
              <textarea name="manifesto_so" rows={4} />
            </label>
            <label>
              Video ololaha (ikhtiyaari)
              <input name="video_url" type="url" placeholder="https://…" />
            </label>
            <label>
              Candidate photo
              <input
                name="photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
              />
            </label>
            <label>
              Status
              <select name="status" defaultValue="draft">
                <option value="draft">Draft — hidden</option>
                <option value="published">Published — public</option>
              </select>
            </label>
            <button className="btn btn-primary">Save candidate</button>
          </form>
          <div className="admin-card">
            <h2>Candidates ({candidates.length})</h2>
            {candidates.length === 0 ? (
              <p>No candidates have been added yet.</p>
            ) : (
              <div className="candidate-admin-cards">
                {candidates.map((c) => (
                  <article key={c.id}>
                    {c.photo_path ? (
                      <Image src={photoUrl(c.photo_path)} alt={c.full_name} width={82} height={92} />
                    ) : (
                      <div className="candidate-placeholder">XIS</div>
                    )}
                    <div>
                      <strong>{c.full_name}</strong>
                      <span>{c.position_so}</span>
                      <small>
                        {regions.find((r) => r.id === c.region_id)?.name ||
                          "National / Diaspora"}{" "}
                        · {c.status}
                      </small>
                      <div className="member-actions">
                        {c.status !== "published" ? (
                          <button
                            className="approve"
                            onClick={() => setStatus(c.id, "published")}
                          >
                            Publish
                          </button>
                        ) : (
                          <button onClick={() => setStatus(c.id, "draft")}>
                            Hide
                          </button>
                        )}
                        <button onClick={() => remove(c)}>Delete</button>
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
