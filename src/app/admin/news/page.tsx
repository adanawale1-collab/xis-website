"use client";
import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "../admin.css";
type Post = {
  id: string;
  slug: string;
  title_so: string;
  excerpt_so: string | null;
  body_so: string | null;
  cover_path: string | null;
  status: string;
  published_at: string | null;
  created_at: string;
};
const roles = [
  "staff",
  "regional_leader",
  "district_leader",
  "national_executive",
  "super_admin",
];
function makeSlug(v: string) {
  return (
    v
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 70) || `war-${Date.now()}`
  );
}
export default function NewsAdmin() {
  const [posts, setPosts] = useState<Post[]>([]),
    [loading, setLoading] = useState(true),
    [allowed, setAllowed] = useState(false),
    [message, setMessage] = useState("");
  const load = useCallback(async () => {
    const s = createClient();
    const {
      data: { user },
    } = await s.auth.getUser();
    if (!user) {
      location.href = "/login?next=/admin/news";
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
      .from("posts")
      .select(
        "id,slug,title_so,excerpt_so,body_so,cover_path,status,published_at,created_at",
      )
      .order("created_at", { ascending: false });
    if (error) setMessage(error.message);
    setPosts((data || []) as Post[]);
    setLoading(false);
  }, []);
  useEffect(() => {
    const t = setTimeout(load, 0);
    return () => clearTimeout(t);
  }, [load]);
  async function createPost(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      v = new FormData(form),
      file = v.get("cover") as File,
      s = createClient();
    const {
      data: { user },
    } = await s.auth.getUser();
    let cover: string | null = null;
    setMessage("Saving article…");
    if (file?.size) {
      if (
        file.size > 5 * 1024 * 1024 ||
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      ) {
        setMessage("Upload a JPEG, PNG, or WebP image smaller than 5MB.");
        return;
      }
      cover = `news/${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase() || "jpg"}`;
      const { error } = await s.storage
        .from("public-media")
        .upload(cover, file, { contentType: file.type });
      if (error) {
        setMessage(error.message);
        return;
      }
    }
    const status = String(v.get("status")),
      title = String(v.get("title_so"));
    const { error } = await s
      .from("posts")
      .insert({
        author_id: user?.id,
        slug: `${makeSlug(title)}-${Date.now().toString().slice(-5)}`,
        title_so: title,
        excerpt_so: String(v.get("excerpt_so") || ""),
        body_so: String(v.get("body_so") || ""),
        cover_path: cover,
        status,
        published_at: status === "published" ? new Date().toISOString() : null,
      });
    if (error) {
      if (cover) await s.storage.from("public-media").remove([cover]);
      setMessage(error.message);
      return;
    }
    form.reset();
    setMessage("Article saved.");
    await load();
  }
  async function change(p: Post, status: string) {
    const { error } = await createClient()
      .from("posts")
      .update({
        status,
        published_at:
          status === "published"
            ? p.published_at || new Date().toISOString()
            : null,
      })
      .eq("id", p.id);
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage(
      status === "published"
        ? "Article published."
        : "Article hidden.",
    );
    await load();
  }
  async function remove(p: Post) {
    if (!confirm(`Delete “${p.title_so}”?`)) return;
    const s = createClient(),
      { error } = await s.from("posts").delete().eq("id", p.id);
    if (error) {
      setMessage(error.message);
      return;
    }
    if (p.cover_path)
      await s.storage.from("public-media").remove([p.cover_path]);
    setMessage("Article deleted.");
    await load();
  }
  function url(p: string | null) {
    return p
      ? createClient().storage.from("public-media").getPublicUrl(p).data
          .publicUrl
      : "";
  }
  async function logout() {
    await createClient().auth.signOut();
    location.href = "/";
  }
  if (loading)
    return <main className="admin-state">Loading news…</main>;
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
        <strong>News</strong>
        <Link href="/admin/documents">Documents</Link>
        <button className="admin-logout" onClick={logout}>
          Sign out
        </button>
      </aside>
      <div className="admin-main">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Admin dashboard</div>
            <h1>News management</h1>
          </div>
          <Link className="btn btn-outline" href="/news">
            View public page
          </Link>
        </div>
        {message && <div className="admin-message">{message}</div>}
        <section className="admin-grid">
          <form className="admin-card" onSubmit={createPost}>
            <h2>Write a new article</h2>
            <label>
              Title
              <input name="title_so" required />
            </label>
            <label>
              Short summary
              <textarea name="excerpt_so" rows={3} required />
            </label>
            <label>
              Maqaalka oo buuxa
              <textarea name="body_so" rows={10} required />
            </label>
            <label>
              News image
              <input
                name="cover"
                type="file"
                accept="image/jpeg,image/png,image/webp"
              />
            </label>
            <label>
              Status
              <select name="status" defaultValue="draft">
                <option value="draft">Draft — hidden</option>
                <option value="published">Publish now</option>
              </select>
            </label>
            <button className="btn btn-primary">Save article</button>
          </form>
          <div className="admin-card">
            <h2>News ({posts.length})</h2>
            <div className="news-admin-list">
              {posts.length === 0 ? (
                <p>No articles have been written yet.</p>
              ) : (
                posts.map((p) => (
                  <article key={p.id}>
                    {p.cover_path ? (
                      <Image
                        src={url(p.cover_path)}
                        alt=""
                        width={100}
                        height={75}
                      />
                    ) : (
                      <div className="candidate-placeholder">XIS</div>
                    )}
                    <div>
                      <strong>{p.title_so}</strong>
                      <small>
                        {p.status} ·{" "}
                        {new Date(
                          p.published_at || p.created_at,
                        ).toLocaleDateString()}
                      </small>
                      <div className="member-actions">
                        {p.status === "published" ? (
                          <button onClick={() => change(p, "draft")}>
                            Hide
                          </button>
                        ) : (
                          <button
                            className="approve"
                            onClick={() => change(p, "published")}
                          >
                            Publish
                          </button>
                        )}
                        <button onClick={() => remove(p)}>Delete</button>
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
