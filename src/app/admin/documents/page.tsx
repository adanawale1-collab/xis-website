"use client";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "../admin.css";
type Doc = {
  id: string;
  title_so: string;
  category: string;
  file_path: string;
  storage_bucket: string;
  is_public: boolean;
  created_at: string;
};
const roles = [
  "staff",
  "regional_leader",
  "district_leader",
  "national_executive",
  "super_admin",
];
export default function DocumentsAdmin() {
  const [docs, setDocs] = useState<Doc[]>([]),
    [loading, setLoading] = useState(true),
    [allowed, setAllowed] = useState(false),
    [message, setMessage] = useState("");
  const load = useCallback(async () => {
    const s = createClient();
    const {
      data: { user },
    } = await s.auth.getUser();
    if (!user) {
      location.href = "/login?next=/admin/documents";
      return;
    }
    const { data: p } = await s
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (!p || !roles.includes(p.role)) {
      setLoading(false);
      return;
    }
    setAllowed(true);
    const { data, error } = await s
      .from("documents")
      .select(
        "id,title_so,category,file_path,storage_bucket,is_public,created_at",
      )
      .order("created_at", { ascending: false });
    if (error) setMessage(error.message);
    setDocs((data || []) as Doc[]);
    setLoading(false);
  }, []);
  useEffect(() => {
    const t = setTimeout(load, 0);
    return () => clearTimeout(t);
  }, [load]);
  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      v = new FormData(form),
      file = v.get("file") as File,
      isPublic = v.get("visibility") === "public",
      bucket = isPublic ? "public-media" : "private-documents",
      s = createClient();
    if (!file?.size) {
      setMessage("Please select a document.");
      return;
    }
    if (
      file.size > 10 * 1024 * 1024 ||
      !["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(
        file.type,
      )
    ) {
      setMessage("Upload a PDF, JPEG, PNG, or WebP file smaller than 10MB.");
      return;
    }
    setMessage("Uploading document…");
    const path = `documents/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase() || "pdf"}`;
    const { error: uploadError } = await s.storage
      .from(bucket)
      .upload(path, file, { contentType: file.type });
    if (uploadError) {
      setMessage(uploadError.message);
      return;
    }
    const {
      data: { user },
    } = await s.auth.getUser();
    const { error } = await s
      .from("documents")
      .insert({
        title_so: String(v.get("title_so")),
        category: String(v.get("category")),
        file_path: path,
        storage_bucket: bucket,
        is_public: isPublic,
        uploaded_by: user?.id,
      });
    if (error) {
      await s.storage.from(bucket).remove([path]);
      setMessage(error.message);
      return;
    }
    form.reset();
    setMessage("Document saved.");
    await load();
  }
  async function openDoc(d: Doc) {
    const s = createClient();
    if (d.storage_bucket === "private-documents") {
      const { data, error } = await s.storage
        .from(d.storage_bucket)
        .createSignedUrl(d.file_path, 300);
      if (error) {
        setMessage(error.message);
        return;
      }
      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    } else
      window.open(
        s.storage.from(d.storage_bucket).getPublicUrl(d.file_path).data
          .publicUrl,
        "_blank",
        "noopener,noreferrer",
      );
  }
  async function remove(d: Doc) {
    if (!confirm(`Delete “${d.title_so}”?`)) return;
    const s = createClient(),
      { error } = await s.from("documents").delete().eq("id", d.id);
    if (error) {
      setMessage(error.message);
      return;
    }
    await s.storage.from(d.storage_bucket).remove([d.file_path]);
    setMessage("Document deleted.");
    await load();
  }
  async function logout() {
    await createClient().auth.signOut();
    location.href = "/";
  }
  if (loading)
    return (
      <main className="admin-state">Loading documents…</main>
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
        <Link href="/admin/candidates">Candidates</Link>
        <Link href="/admin/leaders">Leadership</Link>
        <Link href="/admin/news">News</Link>
        <strong>Documents</strong>
        <button className="admin-logout" onClick={logout}>
          Sign out
        </button>
      </aside>
      <div className="admin-main">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Admin dashboard</div>
            <h1>Document management</h1>
          </div>
          <Link className="btn btn-outline" href="/documents">
            Public library
          </Link>
        </div>
        {message && <div className="admin-message">{message}</div>}
        <section className="admin-grid">
          <form className="admin-card" onSubmit={upload}>
            <h2>Upload document</h2>
            <label>
              Title
              <input name="title_so" required />
            </label>
            <label>
              Category
              <select name="category">
                <option>Constitution</option>
                <option>Political Programme</option>
                <option>Election Rules</option>
                <option>Report</option>
                <option>Finance</option>
                <option>Meetings</option>
                <option>Other</option>
              </select>
            </label>
            <label>
              Visibility
              <select name="visibility">
                <option value="public">Public</option>
                <option value="private">Administrators only</option>
              </select>
            </label>
            <label>
              File
              <input
                name="file"
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                required
              />
            </label>
            <button className="btn btn-primary">Upload document</button>
          </form>
          <div className="admin-card">
            <h2>Documents ({docs.length})</h2>
            <div className="document-admin-list">
              {docs.length === 0 ? (
                <p>No documents have been added yet.</p>
              ) : (
                docs.map((d) => (
                  <article key={d.id}>
                    <div className="document-icon">PDF</div>
                    <div>
                      <strong>{d.title_so}</strong>
                      <small>
                        {d.category} · {d.is_public ? "Dadweyne" : "Qarsoodi"} ·{" "}
                        {new Date(d.created_at).toLocaleDateString()}
                      </small>
                      <div className="member-actions">
                        <button className="approve" onClick={() => openDoc(d)}>
                          Fur
                        </button>
                        <button onClick={() => remove(d)}>Delete</button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
