"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Role = "owner" | "admin" | "editor";
type Post = {
  id: string;
  title: string;
  summary: string | null;
  status: string;
  scheduled_at: string | null;
  published_at: string | null;
  publish_to_facebook: boolean;
  publish_to_website: boolean;
  featured_image_url: string | null;
  created_at: string;
};
type Overview = {
  role: Role;
  fullName: string;
  counts: Record<string, number>;
  posts: Post[];
  facebook: {
    id: string;
    display_name: string;
    external_account_id: string;
    is_active: boolean;
  } | null;
};
type Draft = {
  title: string;
  facebookCaption: string;
  websiteContent: string;
  summary: string;
  callToAction: string;
  tags: string[];
  imageIdea: string;
  imagePrompt: string;
  recommendedTime: string;
  objective: string;
  audience: string;
  sources: Array<{ title: string; sourceType: string }>;
};

const labels: Record<string, string> = {
  draft: "Qabyo",
  pending_approval: "Sugaya ansixin",
  approved: "La ansixiyay",
  scheduled: "La jadwaleeyay",
  published: "La daabacay",
  failed: "Khaldamay",
  rejected: "La diiday",
};

export function SocialMediaDashboard({
  initialRole,
  initialName,
}: {
  initialRole: Role;
  initialName: string;
}) {
  const [overview, setOverview] = useState<Overview>({
    role: initialRole,
    fullName: initialName,
    counts: {},
    posts: [],
    facebook: null,
  });
  const [tab, setTab] = useState("dulmar");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [aiTopic, setAiTopic] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [selectedPostId, setSelectedPostId] = useState("");
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantMessages, setAssistantMessages] = useState([
    "Salaan. Waxaad igu dhihi kartaa: “I tus qoraallada sugaya ansixinta”, “ansixi qoraalka la doortay”, ama “qoraalka la doortay publish garee”.",
  ]);
  const [pendingCommand, setPendingCommand] = useState<{
    action: string;
    postId: string;
    description: string;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const response = await fetch("/api/social/overview", { cache: "no-store" });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error || "Dashboard-ka lama soo qaadi karin.");
    } else {
      setOverview(payload);
      setSelectedPostId((current) => current || payload.posts[0]?.id || "");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  const selectedPost = useMemo(
    () => overview.posts.find((post) => post.id === selectedPostId) || null,
    [overview.posts, selectedPostId],
  );

  async function generateDraft() {
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    setMessage("");
    const response = await fetch("/api/social/ai/generate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ topic: aiTopic }),
    });
    const payload = await response.json();
    if (!response.ok) setMessage(payload.error || "AI-gu wuu fashilmay.");
    else {
      setDraft(payload.draft);
      setTab("samee");
      setMessage("AI-gu wuxuu diyaariyay qabyo. Hubi ka hor kaydinta.");
    }
    setAiLoading(false);
  }

  async function uploadImage(file: File) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("JPG, PNG ama WEBP keliya ayaa la oggol yahay.");
    }
    if (file.size > 8 * 1024 * 1024) {
      throw new Error("Sawirku kama weynaan karo 8MB.");
    }
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${extension}`;
    const supabase = createClient();
    const { error } = await supabase.storage
      .from("social-media")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    return supabase.storage.from("social-media").getPublicUrl(path).data.publicUrl;
  }

  async function savePost(formElement: HTMLFormElement, submit = false) {
    setMessage("Waa la kaydinayaa…");
    const form = new FormData(formElement);
    let imageUrl = String(form.get("featuredImageUrl") || "");
    const file = form.get("featuredImage");
    try {
      if (file instanceof File && file.size) imageUrl = await uploadImage(file);
      const response = await fetch("/api/social/posts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          facebookCaption: form.get("facebookCaption"),
          websiteContent: form.get("websiteContent"),
          summary: form.get("summary"),
          category: form.get("category"),
          tags: String(form.get("tags") || "")
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          destination: form.get("destination"),
          featuredImageUrl: imageUrl,
          featuredImageAlt: form.get("featuredImageAlt"),
          submitForApproval: submit,
          aiGenerated: Boolean(draft),
          aiSources: draft?.sources || [],
          objective: draft?.objective,
          audience: draft?.audience,
          callToAction: draft?.callToAction,
          imageIdea: draft?.imageIdea,
          imagePrompt: draft?.imagePrompt,
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error);
      formElement.reset();
      setDraft(null);
      setMessage(submit ? "Qoraalka ansixin ayaa loo diray." : "Qabyo ahaan waa la kaydiyay.");
      setTab("qoraallo");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Kaydintu way fashilantay.");
    }
  }

  async function runAction(action: string, postId: string, extra = {}) {
    setMessage("Amarka waa la fulinayaa…");
    const response = await fetch(`/api/social/posts/${postId}/action`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
    });
    const payload = await response.json();
    if (!response.ok) setMessage(payload.error || "Amarku wuu fashilmay.");
    else {
      setMessage("Amarka waa la fuliyay.");
      await load();
    }
    return response.ok;
  }

  function handleAssistant(event: FormEvent) {
    event.preventDefault();
    const command = assistantInput.trim();
    if (!command) return;
    setAssistantMessages((all) => [...all, `Adiga: ${command}`]);
    setAssistantInput("");
    const lower = command.toLowerCase();

    if (lower.includes("sugaya") || lower.includes("ansixinta i tus")) {
      const pending = overview.posts.filter(
        (post) => post.status === "pending_approval",
      );
      setAssistantMessages((all) => [
        ...all,
        pending.length
          ? `Kaaliyaha: ${pending.length} qoraal ayaa sugaya ansixin: ${pending.map((post) => post.title).join(" • ")}`
          : "Kaaliyaha: Ma jiro qoraal hadda sugaya ansixin.",
      ]);
      setTab("qoraallo");
      return;
    }
    if (!selectedPost) {
      setAssistantMessages((all) => [
        ...all,
        "Kaaliyaha: Marka hore qoraal ka dooro liiska.",
      ]);
      return;
    }
    if (lower.includes("ansixi")) {
      setPendingCommand({
        action: "approve",
        postId: selectedPost.id,
        description: `Ansixi “${selectedPost.title}”`,
      });
    } else if (lower.includes("publish") || lower.includes("daabac")) {
      setPendingCommand({
        action: "publish_now",
        postId: selectedPost.id,
        description: `Hadda daabac “${selectedPost.title}”`,
      });
    } else if (lower.includes("qabyo")) {
      setPendingCommand({
        action: "return_to_draft",
        postId: selectedPost.id,
        description: `Qabyo ugu celi “${selectedPost.title}”`,
      });
    } else {
      setAssistantMessages((all) => [
        ...all,
        "Kaaliyaha: Waxaan fahmaa tusidda qoraallada, ansixinta, qabyo ku celinta iyo daabacaadda. Qoraalka ka dooro liiska kore.",
      ]);
    }
  }

  async function confirmAssistantCommand() {
    if (!pendingCommand) return;
    const command = pendingCommand;
    const ok = await runAction(command.action, command.postId);
    setAssistantMessages((all) => [
      ...all,
      ok
        ? `Kaaliyaha: Waa la fuliyay — ${command.description}.`
        : `Kaaliyaha: Lama fulin — ${command.description}. Eeg fariinta khaladka.`,
    ]);
    setPendingCommand(null);
  }

  const canPublish = overview.role !== "editor";

  return (
    <main className="social-shell">
      <aside className="social-sidebar">
        <Link className="social-brand" href="/admin">
          <span>XIS</span>
          <small>AI Social Media</small>
        </Link>
        {[
          ["dulmar", "Dulmar"],
          ["samee", "Samee Qoraal"],
          ["ai", "AI Content Generator"],
          ["qoraallo", "Qoraallo iyo Ansixin"],
          ["calendar", "Content Calendar"],
          ["assistant", "Kaaliyaha XIS"],
          ["xiriir", "Xiriirka Facebook"],
        ].map(([id, label]) => (
          <button
            key={id}
            className={tab === id ? "active" : ""}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
        <Link href="/admin">← Maamulka guud</Link>
      </aside>

      <section className="social-main">
        <header className="social-header">
          <div>
            <p className="eyebrow">Dashboard-ka maamulka</p>
            <h1>AI Social Media Automation</h1>
            <span>
              {overview.fullName} · {overview.role === "owner" ? "Owner" : overview.role === "admin" ? "Admin" : "Editor"}
            </span>
          </div>
          <div className={`connection ${overview.facebook ? "connected" : ""}`}>
            <span />
            {overview.facebook
              ? `${overview.facebook.display_name} waa xiriirsan yahay`
              : "Facebook wali lama xiriirin"}
          </div>
        </header>

        {message && <div className="social-message">{message}</div>}
        {loading && <div className="social-loading">Xogta waa la soo qaadayaa…</div>}

        {tab === "dulmar" && (
          <>
            <div className="metric-grid">
              {["draft", "pending_approval", "approved", "scheduled", "published", "failed"].map(
                (status) => (
                  <button key={status} onClick={() => setTab("qoraallo")}>
                    <strong>{overview.counts[status] || 0}</strong>
                    <span>{labels[status]}</span>
                  </button>
                ),
              )}
            </div>
            <div className="social-card welcome-card">
              <div>
                <p className="eyebrow">Hal meel, laba goobood</p>
                <h2>Facebook iyo website-ka XIS fariin isku mid ah</h2>
                <p>
                  AI-gu wuxuu sameeyaa qabyo. Editor ayaa hubiya. Owner ama Admin
                  ayaa ansixiya, kadib nidaamka ayaa daabaca.
                </p>
              </div>
              <button className="primary" onClick={() => setTab("ai")}>
                Bilow qoraal cusub
              </button>
            </div>
          </>
        )}

        {tab === "ai" && (
          <div className="social-card">
            <p className="eyebrow">Qabyo ku salaysan xogta rasmiga ah</p>
            <h2>AI Content Generator</h2>
            <label>
              Maxaad rabtaa in qoraalku ka hadlo?
              <textarea
                rows={6}
                value={aiTopic}
                onChange={(event) => setAiTopic(event.target.value)}
                placeholder="Tusaale: Sharax sida barnaamijka XIS uu dhalinyarada uga caawinayo shaqo-abuurka…"
              />
            </label>
            <button
              className="primary"
              onClick={generateDraft}
              disabled={aiLoading || !aiTopic.trim()}
            >
              {aiLoading ? "AI-gu waa diyaarinayaa…" : "AI Qoraal Ha Sameeyo"}
            </button>
          </div>
        )}

        {tab === "samee" && (
          <form
            className="social-card social-form"
            onSubmit={(event) => {
              event.preventDefault();
              void savePost(event.currentTarget, false);
            }}
          >
            <p className="eyebrow">{draft ? "Qabyo AI ah — hubi" : "Qoraal cusub"}</p>
            <h2>Samee Qoraal</h2>
            <div className="form-grid">
              <label>
                Cinwaan
                <input name="title" required defaultValue={draft?.title || ""} />
              </label>
              <label>
                Kooxda mawduuca
                <input name="category" placeholder="Dhalinyarada" />
              </label>
            </div>
            <label>
              Summary gaaban
              <textarea name="summary" rows={3} defaultValue={draft?.summary || ""} />
            </label>
            <label>
              Qoraalka Facebook
              <textarea
                name="facebookCaption"
                rows={7}
                defaultValue={draft?.facebookCaption || ""}
              />
            </label>
            <label>
              Qoraalka website-ka
              <textarea
                name="websiteContent"
                rows={12}
                defaultValue={draft?.websiteContent || ""}
              />
            </label>
            <div className="form-grid">
              <label>
                Goobta lagu daabacayo
                <select name="destination" defaultValue="both">
                  <option value="both">Facebook iyo Website</option>
                  <option value="facebook">Facebook oo keliya</option>
                  <option value="website">Website oo keliya</option>
                </select>
              </label>
              <label>
                Tags (kala saar comma)
                <input name="tags" defaultValue={draft?.tags?.join(", ") || ""} />
              </label>
            </div>
            <div className="form-grid">
              <label>
                Sawir soo geli
                <input name="featuredImage" type="file" accept=".jpg,.jpeg,.png,.webp" />
              </label>
              <label>
                Ama link-ga sawirka
                <input name="featuredImageUrl" type="url" />
              </label>
            </div>
            <label>
              Alt text-ka sawirka
              <input name="featuredImageAlt" />
            </label>
            {draft?.sources?.length ? (
              <div className="source-list">
                <strong>Sources-ka AI:</strong>
                {draft.sources.map((source, index) => (
                  <span key={`${source.title}-${index}`}>{source.title}</span>
                ))}
              </div>
            ) : null}
            <div className="form-actions">
              <button className="secondary" type="submit">
                Kaydi Qabyo
              </button>
              <button
                className="primary"
                type="button"
                onClick={(event) => {
                  const formElement = event.currentTarget.closest("form");
                  if (formElement) void savePost(formElement, true);
                }}
              >
                U Dir Ansixin
              </button>
            </div>
          </form>
        )}

        {tab === "qoraallo" && (
          <div className="social-card">
            <div className="card-heading">
              <div>
                <p className="eyebrow">Approval Queue</p>
                <h2>Qoraallada</h2>
              </div>
              <select
                value={selectedPostId}
                onChange={(event) => setSelectedPostId(event.target.value)}
                aria-label="Dooro qoraal"
              >
                <option value="">Dooro qoraal</option>
                {overview.posts.map((post) => (
                  <option key={post.id} value={post.id}>
                    {post.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="post-list">
              {overview.posts.length === 0 ? (
                <p>Wali qoraal lama samayn.</p>
              ) : (
                overview.posts.map((post) => (
                  <article
                    key={post.id}
                    className={selectedPostId === post.id ? "selected" : ""}
                    onClick={() => setSelectedPostId(post.id)}
                  >
                    <div>
                      <span className={`status status-${post.status}`}>
                        {labels[post.status] || post.status}
                      </span>
                      <h3>{post.title}</h3>
                      <p>{post.summary || "Summary lama gelin."}</p>
                      <small>
                        {post.publish_to_facebook ? "Facebook" : ""}
                        {post.publish_to_facebook && post.publish_to_website ? " + " : ""}
                        {post.publish_to_website ? "Website" : ""}
                      </small>
                    </div>
                    <div className="post-actions">
                      {post.status === "draft" && (
                        <button onClick={() => runAction("submit", post.id)}>
                          Ansixin u dir
                        </button>
                      )}
                      {canPublish && post.status === "pending_approval" && (
                        <>
                          <button onClick={() => runAction("approve", post.id)}>
                            Ansixi
                          </button>
                          <button
                            onClick={() =>
                              runAction("request_changes", post.id, {
                                reason: "Dib u eegis ayaa loo baahan yahay.",
                              })
                            }
                          >
                            Isbeddel codso
                          </button>
                        </>
                      )}
                      {canPublish &&
                        ["approved", "scheduled", "failed"].includes(post.status) && (
                          <button
                            className="primary"
                            onClick={() => {
                              setPendingCommand({
                                action: "publish_now",
                                postId: post.id,
                                description: `Hadda daabac “${post.title}”`,
                              });
                              setTab("assistant");
                            }}
                          >
                            Daabac hadda
                          </button>
                        )}
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        )}

        {tab === "calendar" && (
          <div className="social-card">
            <p className="eyebrow">Content Calendar</p>
            <h2>Qoraallada la jadwaleeyay</h2>
            <div className="calendar-list">
              {overview.posts.filter((post) => post.status === "scheduled").length ? (
                overview.posts
                  .filter((post) => post.status === "scheduled")
                  .map((post) => (
                    <article key={post.id}>
                      <time>{post.scheduled_at ? new Date(post.scheduled_at).toLocaleString("so-SO") : ""}</time>
                      <strong>{post.title}</strong>
                    </article>
                  ))
              ) : (
                <p>Wali qoraal lama jadwalayn.</p>
              )}
            </div>
            {canPublish && selectedPost?.status === "approved" && (
              <form
                className="schedule-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  void runAction("schedule", selectedPost.id, {
                    scheduledAt: form.get("scheduledAt"),
                  });
                }}
              >
                <label>
                  Jadwal qoraalka la doortay
                  <input name="scheduledAt" type="datetime-local" required />
                </label>
                <button className="primary">Jadwal</button>
              </form>
            )}
          </div>
        )}

        {tab === "assistant" && (
          <div className="assistant-grid">
            <div className="social-card assistant-card">
              <p className="eyebrow">Af-Soomaali kula hadal workflow-ga</p>
              <h2>Kaaliyaha XIS</h2>
              <label>
                Qoraalka amarku khuseeyo
                <select
                  value={selectedPostId}
                  onChange={(event) => setSelectedPostId(event.target.value)}
                >
                  <option value="">Dooro qoraal</option>
                  {overview.posts.map((post) => (
                    <option key={post.id} value={post.id}>
                      {post.title} — {labels[post.status]}
                    </option>
                  ))}
                </select>
              </label>
              <div className="assistant-messages">
                {assistantMessages.map((item, index) => (
                  <p key={index}>{item}</p>
                ))}
              </div>
              {pendingCommand && (
                <div className="command-confirm">
                  <strong>Xaqiijin ayaa loo baahan yahay</strong>
                  <p>{pendingCommand.description}</p>
                  <div>
                    <button className="primary" onClick={confirmAssistantCommand}>
                      Xaqiiji amarka
                    </button>
                    <button onClick={() => setPendingCommand(null)}>Jooji</button>
                  </div>
                </div>
              )}
              <form className="assistant-input" onSubmit={handleAssistant}>
                <input
                  value={assistantInput}
                  onChange={(event) => setAssistantInput(event.target.value)}
                  placeholder="Tusaale: qoraalka la doortay publish garee"
                />
                <button className="primary">Dir</button>
              </form>
            </div>
          </div>
        )}

        {tab === "xiriir" && (
          <div className="social-card">
            <p className="eyebrow">Meta Graph API rasmi ah</p>
            <h2>Xiriirka Facebook Page</h2>
            {overview.facebook ? (
              <>
                <div className="facebook-account">
                  <strong>{overview.facebook.display_name}</strong>
                  <span>Page ID: {overview.facebook.external_account_id}</span>
                  <span className="connected-label">Xiriirku waa shaqaynayaa</span>
                </div>
                {overview.role === "owner" && (
                  <button
                    className="danger"
                    onClick={async () => {
                      if (!confirm("Ma hubtaa inaad Facebook Page-ka ka goyso?")) return;
                      await fetch("/api/social/meta/disconnect", { method: "POST" });
                      await load();
                    }}
                  >
                    Ka gooy Facebook
                  </button>
                )}
              </>
            ) : overview.role === "owner" ? (
              <Link
                className="primary button-link"
                href="/api/social/meta/connect"
                prefetch={false}
              >
                Connect Facebook Page
              </Link>
            ) : (
              <p>Owner-ka ayaa xiriirin kara Facebook Page-ka.</p>
            )}
            <div className="meta-help">
              <strong>Meta Redirect URI</strong>
              <code>https://xis.so/api/social/meta/callback</code>
              <strong>Data deletion URL</strong>
              <code>https://xis.so/api/meta/data-deletion</code>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
