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

const adminRoles = ["regional_leader", "district_leader", "national_executive", "super_admin"];

export default function Admin() {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [elections, setElections] = useState<Election[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedId, setSelectedId] = useState("");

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
      const [{ data: electionData, error: electionError }, { data: candidateData, error: candidateError }] =
        await Promise.all([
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

      const electionList = (electionData || []) as Election[];
      setElections(electionList);
      setCandidates((candidateData || []) as Candidate[]);
      setSelectedId((current) => current || electionList[0]?.id || "");
    } catch (error) {
      setAllowed(false);
      setMessage(error instanceof Error ? error.message : "The admin dashboard could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  const selected = useMemo(
    () => elections.find((election) => election.id === selectedId) || null,
    [elections, selectedId],
  );
  const selectedCandidates = useMemo(
    () => candidates.filter((candidate) => candidate.election_id === selectedId),
    [candidates, selectedId],
  );

  async function createElection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Saving...");
    const form = new FormData(event.currentTarget);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { count } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("membership_status", "verified");
    const { error } = await supabase.from("elections").insert({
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
      setMessage(`Error: ${error.message}`);
      return;
    }
    event.currentTarget.reset();
    setMessage("Election created successfully.");
    await load();
  }

  async function addCandidate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    if (selected.status === "open" || ["closed", "certified"].includes(selected.status)) {
      setMessage("Candidates cannot be added after an election has started.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const { error } = await createClient().from("election_candidates").insert({
      election_id: selected.id,
      display_name: String(form.get("display_name")),
      manifesto_so: String(form.get("manifesto_so") || ""),
      photo_path: String(form.get("photo_path") || "") || null,
      sort_order: selectedCandidates.length,
    });
    if (error) {
      setMessage(`Error: ${error.message}`);
      return;
    }
    event.currentTarget.reset();
    setMessage("Candidate added successfully.");
    await load();
  }

  async function changeStatus(status: string) {
    if (!selected) return;
    if (status === "open" && selectedCandidates.length < 2) {
      setMessage("Add at least two candidates before opening the election.");
      return;
    }
    const now = new Date();
    if (status === "open" && (now < new Date(selected.starts_at) || now > new Date(selected.ends_at))) {
      setMessage("The current time must be between the election start and end times.");
      return;
    }
    const { error } = await createClient()
      .from("elections")
      .update({ status, certified_at: status === "certified" ? new Date().toISOString() : null })
      .eq("id", selected.id);
    if (error) {
      setMessage(`Error: ${error.message}`);
      return;
    }
    setMessage(`Election status changed to ${status}.`);
    await load();
  }

  async function removeCandidate(id: string) {
    if (!selected || ["open", "closed", "certified"].includes(selected.status)) return;
    const { error } = await createClient().from("election_candidates").delete().eq("id", id);
    if (error) {
      setMessage(`Error: ${error.message}`);
      return;
    }
    setMessage("Candidate removed.");
    await load();
  }

  async function logout() {
    setMessage("Signing out...");
    const { error } = await createClient().auth.signOut();
    if (error) {
      setMessage(`Sign out failed: ${error.message}`);
      return;
    }
    location.href = "/";
  }

  if (loading) return <main className="admin-state">Checking administrator access...</main>;
  if (!allowed) {
    return (
      <main className="admin-state">
        <h1>{message ? "The admin dashboard could not be loaded" : "Access denied"}</h1>
        <p>{message || "Only authorized XIS administrators can access this area."}</p>
        {message ? (
          <button className="btn btn-primary" onClick={load}>Try again</button>
        ) : (
          <Link className="btn btn-primary" href="/">Home</Link>
        )}
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <h2>XIS Admin</h2>
        <strong>Elections</strong>
        <Link href="/admin/members">Members</Link>
        <Link href="/admin/users">Users & Roles</Link>
        <Link href="/admin/regions">Branches</Link>
        <Link href="/admin/audit">Audit Logs</Link>
        <Link href="/admin/candidates">Candidates</Link>
        <Link href="/admin/leaders">Leadership</Link>
        <Link href="/admin/news">News</Link>
        <Link href="/admin/documents">Documents</Link>
        <Link href="/admin/social-media">AI Social Media</Link>
        <button className="admin-logout" onClick={logout}>Sign out</button>
      </aside>

      <div className="admin-main">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Administration dashboard</div>
            <h1>Election management</h1>
          </div>
          <div className="admin-heading-actions">
            <Link className="btn btn-outline" href="/elections">View public page</Link>
            <button className="btn btn-primary" onClick={logout}>Sign out</button>
          </div>
        </div>

        {role === "super_admin" && (
          <section className="super-admin-tools" aria-label="Super Admin tools">
            <h2>Super Admin tools</h2>
            <div>
              <Link href="/admin/members"><strong>Membership records</strong><span>View, search, verify, reject, or suspend members.</span></Link>
              <Link href="/admin/users"><strong>Users and roles</strong><span>Assign staff and administrator roles.</span></Link>
              <Link href="/admin"><strong>Elections</strong><span>Create, open, close, and certify elections.</span></Link>
              <Link href="/admin/candidates"><strong>Candidates</strong><span>Add candidate photos and profiles.</span></Link>
              <Link href="/admin/leaders"><strong>Leadership</strong><span>Manage party leadership.</span></Link>
              <Link href="/admin/regions"><strong>7 Federal Member States</strong><span>Manage regions and international branches.</span></Link>
              <Link href="/admin/news"><strong>News</strong><span>Write and publish news.</span></Link>
              <Link href="/admin/social-media"><strong>AI Social Media</strong><span>Create, approve, schedule, and publish Facebook and website posts.</span></Link>
              <Link href="/admin/documents"><strong>Documents</strong><span>Upload and manage files.</span></Link>
              <Link href="/admin/audit"><strong>Audit Logs</strong><span>Review administrator activity.</span></Link>
            </div>
          </section>
        )}

        <div className="admin-warning">
          Email and SMS OTP are not active until delivery services are connected. Do not open an official election before security testing is complete.
        </div>
        {message && <div className="admin-message">{message}</div>}

        <section className="admin-grid">
          <form className="admin-card" onSubmit={createElection}>
            <h2>Create election</h2>
            <label>Title<input name="title_so" required /></label>
            <label>Description<textarea name="description_so" rows={3} /></label>
            <div className="two-fields">
              <label>Starts<input name="starts_at" type="datetime-local" required /></label>
              <label>Ends<input name="ends_at" type="datetime-local" required /></label>
            </div>
            <label>
              Results visibility
              <select name="results_visibility" defaultValue="public_after_close">
                <option value="public_after_close">After the election closes</option>
                <option value="public_live">Live — public</option>
                <option value="members_live">Live — members only</option>
                <option value="private">Private</option>
              </select>
            </label>
            <button className="btn btn-primary">Create election</button>
          </form>

          <div className="admin-card">
            <h2>Existing elections</h2>
            {elections.length === 0 ? (
              <p>No elections have been created.</p>
            ) : (
              <label>
                Select election
                <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
                  {elections.map((election) => (
                    <option key={election.id} value={election.id}>{election.title_so} — {election.status}</option>
                  ))}
                </select>
              </label>
            )}
            {selected && (
              <>
                <div className="election-summary">
                  <strong>{selected.title_so}</strong>
                  <span>Status: {selected.status}</span>
                  <span>Eligible members: {selected.eligible_voters}</span>
                  <span>{new Date(selected.starts_at).toLocaleString()} → {new Date(selected.ends_at).toLocaleString()}</span>
                </div>
                <div className="status-actions">
                  <button onClick={() => changeStatus("scheduled")}>Schedule</button>
                  <button onClick={() => changeStatus("open")}>Open</button>
                  <button onClick={() => changeStatus("closed")}>Close</button>
                  <button onClick={() => changeStatus("certified")}>Certify</button>
                </div>
              </>
            )}
          </div>
        </section>

        {selected && (
          <section className="admin-grid">
            <form className="admin-card" onSubmit={addCandidate}>
              <h2>Add candidate</h2>
              <label>Name<input name="display_name" required /></label>
              <label>Candidate manifesto<textarea name="manifesto_so" rows={4} /></label>
              <label>Photo URL (optional)<input name="photo_path" type="url" placeholder="https://..." /></label>
              <button className="btn btn-primary">Add candidate</button>
            </form>
            <div className="admin-card">
              <h2>Candidates ({selectedCandidates.length})</h2>
              {selectedCandidates.length === 0 ? (
                <p>No candidates have been added.</p>
              ) : (
                <div className="candidate-admin-list">
                  {selectedCandidates.map((candidate) => (
                    <div key={candidate.id}>
                      <span>
                        <strong>{candidate.display_name}</strong>
                        <small>{candidate.manifesto_so || "No manifesto provided"}</small>
                      </span>
                      <button
                        onClick={() => removeCandidate(candidate.id)}
                        disabled={["open", "closed", "certified"].includes(selected.status)}
                      >
                        Remove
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
