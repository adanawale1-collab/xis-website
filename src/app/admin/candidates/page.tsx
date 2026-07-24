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
  { id: 1, name: "Gobolka Banaadir" },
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
    if (error) setMessage(`Xogta lama soo qaadi karin: ${error.message}`);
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
    setMessage("Musharraxa waa la kaydinayaa…");
    if (file?.size) {
      if (file.size > 5 * 1024 * 1024) {
        setMessage("Sawirku waa inuu ka yar yahay 5MB.");
        return;
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setMessage("Sawirka JPEG, PNG ama WebP keliya geli.");
        return;
      }
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      photoPath = `candidates/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage
        .from("public-media")
        .upload(photoPath, file, { contentType: file.type });
      if (error) {
        setMessage(`Sawirka lama gelin: ${error.message}`);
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
      setMessage(`Musharraxa lama kaydin: ${error.message}`);
      return;
    }
    form.reset();
    setMessage("Musharraxa waa lagu daray.");
    await load();
  }
  async function setStatus(id: string, status: string) {
    const { error } = await createClient()
      .from("candidates")
      .update({ status })
      .eq("id", id);
    if (error) {
      setMessage(`Xaaladda lama beddelin: ${error.message}`);
      return;
    }
    setMessage(
      status === "published"
        ? "Musharraxa waa la daabacay."
        : "Musharraxa waa la qariyey.",
    );
    await load();
  }
  async function remove(candidate: Candidate) {
    if (!confirm(`Ma hubtaa inaad tirtirto ${candidate.full_name}?`)) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("candidates")
      .delete()
      .eq("id", candidate.id);
    if (error) {
      setMessage(`Lama tirtirin: ${error.message}`);
      return;
    }
    if (candidate.photo_path)
      await supabase.storage
        .from("public-media")
        .remove([candidate.photo_path]);
    setMessage("Musharraxa waa la tirtiray.");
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
      <main className="admin-state">Musharrixiinta ayaa la soo qaadayaa…</main>
    );
  if (!allowed)
    return (
      <main className="admin-state">
        <h1>Gelitaan lama oggola</h1>
      </main>
    );
  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <h2>XIS Admin</h2>
        <Link href="/admin">Doorashooyinka</Link>
        <Link href="/admin/members">Xubnaha</Link>
        <Link href="/admin/users">Awoodaha Users</Link>
        <strong>Musharrixiinta</strong>
        <Link href="/admin/leaders">Hoggaanka</Link>
        <Link href="/admin/news">Wararka</Link>
        <Link href="/admin/documents">Dukumentiyada</Link>
        <button className="admin-logout" onClick={logout}>
          Ka bax
        </button>
      </aside>
      <div className="admin-main">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Dashboard-ka maamulka</div>
            <h1>Maamulka musharrixiinta</h1>
          </div>
          <Link className="btn btn-outline" href="/candidates">
            Eeg bogga dadweynaha
          </Link>
        </div>
        {message && <div className="admin-message">{message}</div>}
        <section className="admin-grid">
          <form className="admin-card" onSubmit={createCandidate}>
            <h2>Ku dar musharrax</h2>
            <label>
              Magaca buuxa
              <input name="full_name" required />
            </label>
            <label>
              Jagada uu u tartamayo
              <input
                name="position_so"
                required
                placeholder="Tusaale: Guddoomiyaha XIS"
              />
            </label>
            <label>
              Maamul Goboleed
              <select name="region_id" defaultValue="">
                <option value="">Qaran / Qurba-joog</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Taariikh nololeed
              <textarea name="biography_so" rows={3} />
            </label>
            <label>
              Barnaamijka musharraxa
              <textarea name="manifesto_so" rows={4} />
            </label>
            <label>
              Video ololaha (ikhtiyaari)
              <input name="video_url" type="url" placeholder="https://…" />
            </label>
            <label>
              Sawirka musharraxa
              <input
                name="photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
              />
            </label>
            <label>
              Xaaladda
              <select name="status" defaultValue="draft">
                <option value="draft">Draft — qarsoon</option>
                <option value="published">Daabac — dadweynaha</option>
              </select>
            </label>
            <button className="btn btn-primary">Kaydi musharraxa</button>
          </form>
          <div className="admin-card">
            <h2>Musharrixiinta ({candidates.length})</h2>
            {candidates.length === 0 ? (
              <p>Wali musharrax lama gelin.</p>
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
                          "Qaran / Qurba-joog"}{" "}
                        · {c.status}
                      </small>
                      <div className="member-actions">
                        {c.status !== "published" ? (
                          <button
                            className="approve"
                            onClick={() => setStatus(c.id, "published")}
                          >
                            Daabac
                          </button>
                        ) : (
                          <button onClick={() => setStatus(c.id, "draft")}>
                            Qari
                          </button>
                        )}
                        <button onClick={() => remove(c)}>Tirtir</button>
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
