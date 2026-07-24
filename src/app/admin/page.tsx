"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "./admin.css";

type Election = {
  id: string;
  title_so: string;
  description_so: string | null;
  starts_at: string;
  ends_at: string;
  status: string;
  results_visibility: string;
  turnout_visibility: string;
  eligible_voters: number;
};
type Candidate = {
  id: string;
  election_id: string;
  display_name: string;
  manifesto_so: string | null;
  photo_path: string | null;
  sort_order: number;
};
const adminRoles = [
  "regional_leader",
  "district_leader",
  "national_executive",
  "super_admin",
];

export default function Admin() {
  const [loading, setLoading] = useState(true),
    [allowed, setAllowed] = useState(false),
    [role, setRole] = useState(""),
    [message, setMessage] = useState("");
  const [elections, setElections] = useState<Election[]>([]),
    [candidates, setCandidates] = useState<Candidate[]>([]),
    [selectedId, setSelectedId] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        location.href = "/login?next=/admin";
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      if (profileError) throw profileError;
      if (!profile || !adminRoles.includes(profile.role)) {
        setAllowed(false);
        return;
      }

      setRole(profile.role);
      setAllowed(true);
      const [{ data: e, error: electionError }, { data: c, error: candidateError }] = await Promise.all([
        supabase
          .from("elections")
          .select("id,title_so,description_so,starts_at,ends_at,status,results_visibility,turnout_visibility,eligible_voters")
          .order("created_at", { ascending: false }),
        supabase
          .from("election_candidates")
          .select("id,election_id,display_name,manifesto_so,photo_path,sort_order")
          .order("sort_order"),
      ]);
      if (electionError) throw electionError;
      if (candidateError) throw candidateError;

      const electionList = (e || []) as Election[];
      setElections(electionList);
      setCandidates((c || []) as Candidate[]);
      setSelectedId((current) => current || electionList[0]?.id || "");
    } catch (error) {
      setAllowed(false);
      setMessage(error instanceof Error ? error.message : "Xiriirka maamulka ayaa fashilmay.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);
  const selected = useMemo(
    () => elections.find((x) => x.id === selectedId) || null,
    [elections, selectedId],
  );
  const selectedCandidates = useMemo(
    () => candidates.filter((x) => x.election_id === selectedId),
    [candidates, selectedId],
  );
  async function createElection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Waa la kaydinayaa…");
    const form = new FormData(event.currentTarget);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { count } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("membership_status", "verified");
    const { error } = await supabase
      .from("elections")
      .insert({
        title_so: String(form.get("title_so")),
        description_so: String(form.get("description_so") || ""),
        starts_at: new Date(String(form.get("starts_at"))).toISOString(),
        ends_at: new Date(String(form.get("ends_at"))).toISOString(),
        status: "scheduled",
        results_visibility: String(form.get("results_visibility")),
        turnout_visibility: "public",
        is_public: true,
        eligible_voters: count || 0,
        created_by: user?.id,
      });
    if (error) {
      setMessage(`Khalad: ${error.message}`);
      return;
    }
    event.currentTarget.reset();
    setMessage("Doorashada waa la abuuray.");
    await load();
  }
  async function addCandidate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) {
      return;
    }
    if (
      selected.status === "open" ||
      ["closed", "certified"].includes(selected.status)
    ) {
      setMessage("Musharrax laguma dari karo doorasho bilaabatay.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const { error } = await createClient()
      .from("election_candidates")
      .insert({
        election_id: selected.id,
        display_name: String(form.get("display_name")),
        manifesto_so: String(form.get("manifesto_so") || ""),
        photo_path: String(form.get("photo_path") || "") || null,
        sort_order: selectedCandidates.length,
      });
    if (error) {
      setMessage(`Khalad: ${error.message}`);
      return;
    }
    event.currentTarget.reset();
    setMessage("Musharraxa waa lagu daray.");
    await load();
  }
  async function changeStatus(status: string) {
    if (!selected) return;
    if (status === "open" && selectedCandidates.length < 2) {
      setMessage("Ugu yaraan laba musharrax geli ka hor furitaanka.");
      return;
    }
    const now = new Date();
    if (
      status === "open" &&
      (now < new Date(selected.starts_at) || now > new Date(selected.ends_at))
    ) {
      setMessage(
        "Waqtiga hadda jira waa inuu u dhexeeyaa bilowga iyo dhammaadka doorashada.",
      );
      return;
    }
    const { error } = await createClient()
      .from("elections")
      .update({
        status,
        certified_at: status === "certified" ? new Date().toISOString() : null,
      })
      .eq("id", selected.id);
    if (error) {
      setMessage(`Khalad: ${error.message}`);
      return;
    }
    setMessage(`Xaaladda waxaa loo beddelay: ${status}.`);
    await load();
  }
  async function removeCandidate(id: string) {
    if (!selected || ["open", "closed", "certified"].includes(selected.status))
      return;
    const { error } = await createClient()
      .from("election_candidates")
      .delete()
      .eq("id", id);
    if (error) {
      setMessage(`Khalad: ${error.message}`);
      return;
    }
    setMessage("Musharraxa waa laga saaray.");
    await load();
  }
  async function logout() {
    setMessage("Waa lagaa saaraya…");
    const { error } = await createClient().auth.signOut();
    if (error) {
      setMessage(`Ka bixitaanku ma hirgelin: ${error.message}`);
      return;
    }
    location.href = "/";
  }
  if (loading)
    return <main className="admin-state">Maamulka ayaa la hubinayaa…</main>;
  if (!allowed)
    return (
      <main className="admin-state">
        <h1>{message ? "Maamulka lama soo qaadi karin" : "Gelitaan lama oggola"}</h1>
        <p>{message || "Qaybtan waxaa geli kara maamulka XIS oo keliya."}</p>
        {message && <button className="btn btn-primary" onClick={load}>Dib u tijaabi</button>}
        {!message && <Link className="btn btn-primary" href="/">Bogga hore</Link>}
      </main>
    );
  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <h2>XIS Admin</h2>
        <strong>Doorashooyinka</strong>
        <Link href="/admin/members">Xubnaha</Link>
        <Link href="/admin/users">Awoodaha Users</Link>
        <Link href="/admin/regions">Laamaha</Link>
        <Link href="/admin/audit">Audit Logs</Link>
        <Link href="/admin/candidates">Musharrixiinta</Link>
        <Link href="/admin/leaders">Hoggaanka</Link>
        <Link href="/admin/news">Wararka</Link>
        <Link href="/admin/documents">Dukumentiyada</Link>
        <Link href="/admin/social-media">AI Social Media</Link>
        <button className="admin-logout" onClick={logout}>
          Ka bax
        </button>
      </aside>
      <div className="admin-main">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Dashboard-ka maamulka</div>
            <h1>Maamulka doorashooyinka</h1>
          </div>
          <div className="admin-heading-actions">
            <Link className="btn btn-outline" href="/elections">
              Eeg bogga dadweynaha
            </Link>
            <button className="btn btn-primary" onClick={logout}>
              Ka bax
            </button>
          </div>
        </div>
        {role === "super_admin" && <section className="super-admin-tools" aria-label="Awoodaha Super Admin"><h2>Dhammaan awoodaha Super Admin</h2><div><Link href="/admin/members"><strong>Xogta xubinnimada</strong><span>Arag, raadi, xaqiiji, diid ama haki xubnaha.</span></Link><Link href="/admin/users"><strong>Users iyo awoodaha</strong><span>Magacaab shaqaale iyo maamulayaal.</span></Link><Link href="/admin"><strong>Doorashooyinka</strong><span>Abuur, fur, xir oo ansixi doorasho.</span></Link><Link href="/admin/candidates"><strong>Musharrixiinta</strong><span>Ku dar sawir iyo xogta musharraxa.</span></Link><Link href="/admin/leaders"><strong>Hoggaanka</strong><span>Maamul hoggaanka xisbiga.</span></Link><Link href="/admin/regions"><strong>7 Maamul Goboleed</strong><span>Maamul gobollada iyo laamaha dibadda.</span></Link><Link href="/admin/news"><strong>Wararka</strong><span>Qor oo daabac wararka.</span></Link><Link href="/admin/social-media"><strong>AI Social Media</strong><span>Samee, ansixi, jadwal oo daabac qoraallada Facebook iyo website-ka.</span></Link><Link href="/admin/documents"><strong>Dukumentiyada</strong><span>Geli oo maamul faylasha.</span></Link><Link href="/admin/audit"><strong>Audit Logs</strong><span>La soco ficillada maamulka.</span></Link></div></section>}
        <div className="admin-warning">
          OTP-ga email iyo SMS wali lama hawlgelin ilaa adeegyada dirista la
          xiro. Ha furin doorasho rasmi ah kahor tijaabada amniga.
        </div>
        {message && <div className="admin-message">{message}</div>}
        <section className="admin-grid">
          <form className="admin-card" onSubmit={createElection}>
            <h2>Abuur doorasho</h2>
            <label>
              Cinwaanka
              <input name="title_so" required />
            </label>
            <label>
              Faahfaahin
              <textarea name="description_so" rows={3} />
            </label>
            <div className="two-fields">
              <label>
                Bilow
                <input name="starts_at" type="datetime-local" required />
              </label>
              <label>
                Dhammaad
                <input name="ends_at" type="datetime-local" required />
              </label>
            </div>
            <label>
              Goorta natiijada la arko
              <select
                name="results_visibility"
                defaultValue="public_after_close"
              >
                <option value="public_after_close">Marka la xiro</option>
                <option value="public_live">Live — dadweynaha</option>
                <option value="members_live">Live — xubnaha</option>
                <option value="private">Qarsoodi</option>
              </select>
            </label>
            <button className="btn btn-primary">Abuur doorashada</button>
          </form>
          <div className="admin-card">
            <h2>Doorashooyinka jira</h2>
            {elections.length === 0 ? (
              <p>Wali doorasho lama abuurin.</p>
            ) : (
              <label>
                Dooro
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                >
                  {elections.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.title_so} — {e.status}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {selected && (
              <>
                <div className="election-summary">
                  <strong>{selected.title_so}</strong>
                  <span>Xaalad: {selected.status}</span>
                  <span>Xubnaha xaqa leh: {selected.eligible_voters}</span>
                  <span>
                    {new Date(selected.starts_at).toLocaleString()} →{" "}
                    {new Date(selected.ends_at).toLocaleString()}
                  </span>
                </div>
                <div className="status-actions">
                  <button onClick={() => changeStatus("scheduled")}>
                    Jadwal
                  </button>
                  <button onClick={() => changeStatus("open")}>Fur</button>
                  <button onClick={() => changeStatus("closed")}>Xir</button>
                  <button onClick={() => changeStatus("certified")}>
                    Ansixi
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
        {selected && (
          <section className="admin-grid">
            <form className="admin-card" onSubmit={addCandidate}>
              <h2>Ku dar musharrax</h2>
              <label>
                Magaca
                <input name="display_name" required />
              </label>
              <label>
                Barnaamijka musharraxa
                <textarea name="manifesto_so" rows={4} />
              </label>
              <label>
                Link-ga sawirka (ikhtiyaari)
                <input name="photo_path" type="url" placeholder="https://…" />
              </label>
              <button className="btn btn-primary">Ku dar</button>
            </form>
            <div className="admin-card">
              <h2>Musharrixiinta ({selectedCandidates.length})</h2>
              {selectedCandidates.length === 0 ? (
                <p>Wali musharrax laguma darin.</p>
              ) : (
                <div className="candidate-admin-list">
                  {selectedCandidates.map((candidate) => (
                    <div key={candidate.id}>
                      <span>
                        <strong>{candidate.display_name}</strong>
                        <small>
                          {candidate.manifesto_so || "Barnaamij lama gelin"}
                        </small>
                      </span>
                      <button
                        onClick={() => removeCandidate(candidate.id)}
                        disabled={["open", "closed", "certified"].includes(
                          selected.status,
                        )}
                      >
                        Ka saar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
