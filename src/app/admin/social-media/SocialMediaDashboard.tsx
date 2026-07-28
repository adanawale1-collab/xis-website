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
  facebook_caption: string | null;
  website_content: string | null;
  website_post_id: string | null;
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
  sources: Array<{ title: string; sourceType: string; url?: string }>;
};

const labels: Record<string, string> = {
  draft: "Draft",
  pending_approval: "Pending approval",
  approved: "Approved",
  scheduled: "Scheduled",
  published: "Published",
  failed: "Failed",
  rejected: "Rejected",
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
  const [aiResearch, setAiResearch] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [selectedPostId, setSelectedPostId] = useState("");
  const [editPost, setEditPost] = useState<Post | null>(null);
  const [deletePost, setDeletePost] = useState<Post | null>(null);
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantMessages, setAssistantMessages] = useState([
    "Hello. You can ask me to show posts awaiting approval, approve the selected post, or publish the selected post.",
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
      setMessage(payload.error || "The dashboard could not be loaded.");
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
      body: JSON.stringify({ topic: aiTopic, research: aiResearch }),
    });
    const payload = await response.json();
    if (!response.ok) setMessage(payload.error || "AI-gu wuu fashilmay.");
    else {
      setDraft(payload.draft);
      setTab("samee");
      setMessage(
        payload.researchUsed
          ? `AI completed research and prepared a draft${payload.researchSourceCount ? ` (${payload.researchSourceCount} sources)` : ""}. Review the sources, then submit it for approval.`
          : "AI prepared a draft. Review it before saving.",
      );
    }
    setAiLoading(false);
  }

  async function uploadImage(file: File) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Only JPG, PNG, or WEBP images are allowed.");
    }
    if (file.size > 8 * 1024 * 1024) {
      throw new Error("The image must not exceed 8MB.");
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
    setMessage("Saving…");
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
      setMessage(submit ? "The post was sent for approval." : "The draft was saved.");
      setTab("qoraallo");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Saving failed.");
    }
  }

  async function runAction(action: string, postId: string, extra = {}) {
    setMessage("Processing command…");
    const response = await fetch(`/api/social/posts/${postId}/action`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
    });
    const payload = await response.json();
    if (!response.ok) setMessage(payload.error || "Amarku wuu fashilmay.");
    else {
      setMessage("Command completed.");
      await load();
    }
    return response.ok;
  }

  async function handleAssistant(event: FormEvent) {
    event.preventDefault();
    const command = assistantInput.trim();
    if (!command) return;
    setAssistantMessages((all) => [...all, `Adiga: ${command}`]);
    setAssistantInput("");
    const lower = command.toLowerCase();

    const wantsNewDraft =
      lower.includes("samee") ||
      lower.includes("diyaari") ||
      lower.includes("war saxaafadeed") ||
      lower.includes("qoraal cusub") ||
      lower.includes("qor ") ||
      lower.startsWith("qor") ||
      lower.includes("curi");

    if (wantsNewDraft) {
      setAiLoading(true);
      setAssistantMessages((all) => [
        ...all,
        "Assistant: I am researching the topic and preparing a draft for your review. It will not be published automatically.",
      ]);
      try {
        const response = await fetch("/api/social/ai/generate", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ topic: command, research: true }),
        });
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.error || "AI-gu wuu fashilmay.");
        }
        setAiTopic(command);
        setDraft(payload.draft);
        setMessage(
          payload.researchUsed
            ? `The assistant completed research and prepared a draft${payload.researchSourceCount ? ` (${payload.researchSourceCount} sources)` : ""}. Review the sources and text, then submit it for approval.`
            : "The assistant prepared a draft. Review it before saving.",
        );
        setAssistantMessages((all) => [
          ...all,
          "Assistant: A new draft is ready. I opened Create Post so you can review, save, and submit it for approval.",
        ]);
        setTab("samee");
      } catch (error) {
        setAssistantMessages((all) => [
          ...all,
          `Assistant: The draft could not be created — ${error instanceof Error ? error.message : "an error occurred"}.`,
        ]);
      } finally {
        setAiLoading(false);
      }
      return;
    }

    if (lower.includes("sugaya") || lower.includes("ansixinta i tus")) {
      const pending = overview.posts.filter(
        (post) => post.status === "pending_approval",
      );
      setAssistantMessages((all) => [
        ...all,
        pending.length
          ? `Assistant: ${pending.length} posts are pending approval: ${pending.map((post) => post.title).join(" • ")}`
          : "Assistant: There are no posts currently pending approval.",
      ]);
      setTab("qoraallo");
      return;
    }
    if (!selectedPost) {
      setAssistantMessages((all) => [
        ...all,
        "Assistant: Select a post from the list first.",
      ]);
      return;
    }
    if (lower.includes("ansixi")) {
      setPendingCommand({
        action: "approve",
        postId: selectedPost.id,
        description: `Approve “${selectedPost.title}”`,
      });
    } else if (lower.includes("publish") || lower.includes("daabac")) {
      setPendingCommand({
        action: "publish_now",
        postId: selectedPost.id,
        description: `Publish “${selectedPost.title}” now`,
      });
    } else if (lower.includes("qabyo")) {
      setPendingCommand({
        action: "return_to_draft",
        postId: selectedPost.id,
        description: `Return “${selectedPost.title}” to draft`,
      });
    } else {
      setAssistantMessages((all) => [
        ...all,
        "Assistant: Ask me to create a press release, or select an existing post to approve, return to draft, or publish.",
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
        ? `Assistant: Completed — ${command.description}.`
        : `Assistant: Could not complete — ${command.description}. Check the error message.`,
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
          ["dulmar", "Overview"],
          ["samee", "Create Post"],
          ["ai", "AI Content Generator"],
          ["qoraallo", "Posts & Approval"],
          ["calendar", "Content Calendar"],
          ["assistant", "XIS Assistant"],
          ["xiriir", "Facebook Connection"],
        ].map(([id, label]) => (
          <button
            key={id}
            className={tab === id ? "active" : ""}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
        <Link href="/admin">← Admin dashboard</Link>
      </aside>

      <section className="social-main">
        <header className="social-header">
          <div>
            <p className="eyebrow">Admin dashboard</p>
            <h1>AI Social Media Automation</h1>
            <span>
              {overview.fullName} · {overview.role === "owner" ? "Owner" : overview.role === "admin" ? "Admin" : "Editor"}
            </span>
          </div>
          <div className={`connection ${overview.facebook ? "connected" : ""}`}>
            <span />
            {overview.facebook
              ? `${overview.facebook.display_name} is connected`
              : "Facebook is not connected"}
          </div>
        </header>

        {message && <div className="social-message">{message}</div>}
        {loading && <div className="social-loading">Loading data…</div>}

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
                <p className="eyebrow">One workspace, two channels</p>
                <h2>Publish one consistent message to Facebook and the XIS website</h2>
                <p>
                  AI prepares a draft. An editor reviews it. The owner or an
                  administrator approves it, and then the system publishes it.
                </p>
              </div>
              <button className="primary" onClick={() => setTab("ai")}>
                Start a new post
              </button>
            </div>
          </>
        )}

        {tab === "ai" && (
          <div className="social-card">
            <p className="eyebrow">Research + official XIS information</p>
            <h2>AI Content Generator</h2>
            <label>
              What should the post be about?
              <textarea
                rows={6}
                value={aiTopic}
                onChange={(event) => setAiTopic(event.target.value)}
                placeholder="Example: Explain how the XIS programme will help young people find employment…"
              />
            </label>
            <label className="research-option">
              <input
                type="checkbox"
                checked={aiResearch}
                onChange={(event) => setAiResearch(event.target.checked)}
              />
              Research current information online and use reliable sources
            </label>
            <p>
              AI only prepares a draft. An administrator must review the sources
              and approve it before anything is published.
            </p>
            <button
              className="primary"
              onClick={generateDraft}
              disabled={aiLoading || !aiTopic.trim()}
            >
              {aiLoading ? "AI is preparing…" : "Generate with AI"}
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
            <p className="eyebrow">{draft ? "AI draft — review" : "New post"}</p>
            <h2>Create Post</h2>
            <div className="form-grid">
              <label>
                Title
                <input name="title" required defaultValue={draft?.title || ""} />
              </label>
              <label>
                Topic category
                <input name="category" placeholder="Youth" />
              </label>
            </div>
            <label>
              Short summary
              <textarea name="summary" rows={3} defaultValue={draft?.summary || ""} />
            </label>
            <label>
              Facebook copy
              <textarea
                name="facebookCaption"
                rows={7}
                defaultValue={draft?.facebookCaption || ""}
              />
            </label>
            <label>
              Website content
              <textarea
                name="websiteContent"
                rows={12}
                defaultValue={draft?.websiteContent || ""}
              />
            </label>
            <div className="form-grid">
              <label>
                Publishing destination
                <select name="destination" defaultValue="both">
                  <option value="both">Facebook and Website</option>
                  <option value="facebook">Facebook only</option>
                  <option value="website">Website only</option>
                </select>
              </label>
              <label>
                Tags (separate with commas)
                <input name="tags" defaultValue={draft?.tags?.join(", ") || ""} />
              </label>
            </div>
            <div className="form-grid">
              <label>
                Upload image
                <input name="featuredImage" type="file" accept=".jpg,.jpeg,.png,.webp" />
              </label>
              <label>
                Or image URL
                <input name="featuredImageUrl" type="url" />
              </label>
            </div>
            <label>
              Image alt text
              <input name="featuredImageAlt" />
            </label>
            {draft?.sources?.length ? (
              <div className="source-list">
                <strong>AI sources — open and verify before approval:</strong>
                {draft.sources.map((source, index) => (
                  source.url ? (
                    <a
                      key={`${source.title}-${index}`}
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {source.title}
                    </a>
                  ) : (
                    <span key={`${source.title}-${index}`}>{source.title}</span>
                  )
                ))}
              </div>
            ) : null}
            <div className="form-actions">
              <button className="secondary" type="submit">
                Save Draft
              </button>
              <button
                className="primary"
                type="button"
                onClick={(event) => {
                  const formElement = event.currentTarget.closest("form");
                  if (formElement) void savePost(formElement, true);
                }}
              >
                Send for Approval
              </button>
            </div>
          </form>
        )}

        {tab === "qoraallo" && (
          <div className="social-card">
            <div className="card-heading">
              <div>
                <p className="eyebrow">Approval Queue</p>
                <h2>Posts</h2>
              </div>
              <select
                value={selectedPostId}
                onChange={(event) => setSelectedPostId(event.target.value)}
                aria-label="Select post"
              >
                <option value="">Select post</option>
                {overview.posts.map((post) => (
                  <option key={post.id} value={post.id}>
                    {post.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="post-list">
              {overview.posts.length === 0 ? (
                <p>No posts have been created yet.</p>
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
                      <p>{post.summary || "No summary provided."}</p>
                      <small>
                        {post.publish_to_facebook ? "Facebook" : ""}
                        {post.publish_to_facebook && post.publish_to_website ? " + " : ""}
                        {post.publish_to_website ? "Website" : ""}
                      </small>
                    </div>
                    <div className="post-actions">
                      {post.status === "draft" && (
                        <button onClick={() => runAction("submit", post.id)}>
                          Send for approval
                        </button>
                      )}
                      {canPublish && post.status === "pending_approval" && (
                        <>
                          <button onClick={() => runAction("approve", post.id)}>
                            Approve
                          </button>
                          <button
                            onClick={() =>
                              runAction("request_changes", post.id, {
                                reason: "Revision is required.",
                              })
                            }
                          >
                            Request changes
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
                                description: `Publish “${post.title}” now`,
                              });
                              setTab("assistant");
                            }}
                          >
                            Publish now
                          </button>
                        )}
                      {canPublish && post.status === "published" && (
                        <>
                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              setEditPost(post);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="danger"
                            onClick={(event) => {
                              event.stopPropagation();
                              setDeletePost(post);
                            }}
                          >
                            Delete
                          </button>
                        </>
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
            <h2>Scheduled posts</h2>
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
                <p>No posts have been scheduled yet.</p>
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
                  Schedule selected post
                  <input name="scheduledAt" type="datetime-local" required />
                </label>
                <button className="primary">Schedule</button>
              </form>
            )}
          </div>
        )}

        {tab === "assistant" && (
          <div className="assistant-grid">
            <div className="social-card assistant-card">
              <p className="eyebrow">Manage the workflow in plain English</p>
              <h2>XIS Assistant</h2>
              <p>
                Describe a new topic in plain English. The assistant researches it
                and prepares a draft for your review and approval before publication.
              </p>
              <label>
                Related post (optional when creating a new post)
                <select
                  value={selectedPostId}
                  onChange={(event) => setSelectedPostId(event.target.value)}
                >
                  <option value="">Select post</option>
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
                  <strong>Confirmation required</strong>
                  <p>{pendingCommand.description}</p>
                  <div>
                    <button className="primary" onClick={confirmAssistantCommand}>
                      Confirm command
                    </button>
                    <button onClick={() => setPendingCommand(null)}>Cancel</button>
                  </div>
                </div>
              )}
              <form className="assistant-input" onSubmit={handleAssistant}>
                <input
                  value={assistantInput}
                  onChange={(event) => setAssistantInput(event.target.value)}
                  placeholder="Example: draft a press release about an agreed election"
                  disabled={aiLoading}
                />
                <button className="primary" disabled={aiLoading}>
                  {aiLoading ? "Researching…" : "Send"}
                </button>
              </form>
            </div>
          </div>
        )}

        {tab === "xiriir" && (
          <div className="social-card">
            <p className="eyebrow">Official Meta Graph API</p>
            <h2>Facebook Page Connection</h2>
            {overview.facebook ? (
              <>
                <div className="facebook-account">
                  <strong>{overview.facebook.display_name}</strong>
                  <span>Page ID: {overview.facebook.external_account_id}</span>
                  <span className="connected-label">Connection is working</span>
                </div>
                {overview.role === "owner" && (
                  <button
                    className="danger"
                    onClick={async () => {
                      if (!confirm("Are you sure you want to disconnect the Facebook Page?")) return;
                      await fetch("/api/social/meta/disconnect", { method: "POST" });
                      await load();
                    }}
                  >
                    Disconnect Facebook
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
              <p>Only the owner can connect the Facebook Page.</p>
            )}
            <div className="meta-help">
              <strong>Meta Redirect URI</strong>
              <code>https://xis.so/api/social/meta/callback</code>
              <strong>Data deletion URL</strong>
              <code>https://xis.so/api/meta/data-deletion</code>
            </div>
          </div>
        )}

        {editPost && (
          <div className="social-modal-backdrop" role="presentation">
            <form
              className="social-modal"
              onSubmit={async (event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const ok = await runAction("edit_published", editPost.id, {
                  target: form.get("target"),
                  title: form.get("title"),
                  summary: form.get("summary"),
                  facebookCaption: form.get("facebookCaption"),
                  websiteContent: form.get("websiteContent"),
                });
                if (ok) setEditPost(null);
              }}
            >
              <div className="social-modal-heading">
                <div>
                  <p className="eyebrow">Published post</p>
                  <h2>Edit post</h2>
                </div>
                <button type="button" onClick={() => setEditPost(null)} aria-label="Close">
                  ×
                </button>
              </div>
              <label>
                Update destination
                <select
                  name="target"
                  defaultValue={
                    editPost.publish_to_facebook && editPost.publish_to_website
                      ? "both"
                      : editPost.publish_to_facebook
                        ? "facebook"
                        : "website"
                  }
                >
                  {editPost.publish_to_facebook && editPost.publish_to_website && (
                    <option value="both">Facebook and Website</option>
                  )}
                  {editPost.publish_to_facebook && (
                    <option value="facebook">Facebook only</option>
                  )}
                  {editPost.publish_to_website && (
                    <option value="website">Website only</option>
                  )}
                </select>
              </label>
              <label>
                Title
                <input name="title" required defaultValue={editPost.title} />
              </label>
              <label>
                Summary
                <textarea name="summary" rows={3} defaultValue={editPost.summary || ""} />
              </label>
              {editPost.publish_to_facebook && (
                <label>
                  Facebook copy
                  <textarea
                    name="facebookCaption"
                    rows={6}
                    defaultValue={editPost.facebook_caption || ""}
                  />
                </label>
              )}
              {editPost.publish_to_website && (
                <label>
                  Website content
                  <textarea
                    name="websiteContent"
                    rows={9}
                    defaultValue={editPost.website_content || ""}
                  />
                </label>
              )}
              <div className="social-modal-actions">
                <button type="button" onClick={() => setEditPost(null)}>
                  Cancel
                </button>
                <button className="primary" type="submit">
                  Save changes
                </button>
              </div>
            </form>
          </div>
        )}

        {deletePost && (
          <div className="social-modal-backdrop" role="presentation">
            <form
              className="social-modal"
              onSubmit={async (event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const ok = await runAction("delete_published", deletePost.id, {
                  target: form.get("target"),
                  confirmationTitle: form.get("confirmationTitle"),
                });
                if (ok) setDeletePost(null);
              }}
            >
              <div className="social-modal-heading">
                <div>
                  <p className="eyebrow">Two-step confirmation</p>
                  <h2>Delete post</h2>
                </div>
                <button type="button" onClick={() => setDeletePost(null)} aria-label="Close">
                  ×
                </button>
              </div>
              <div className="delete-warning">
                This deletes the post from the destination you choose. An audit copy
                remains in the audit log, but the public will no longer see it.
              </div>
              <label>
                Delete from
                <select
                  name="target"
                  defaultValue={
                    deletePost.publish_to_facebook && deletePost.publish_to_website
                      ? "both"
                      : deletePost.publish_to_facebook
                        ? "facebook"
                        : "website"
                  }
                >
                  {deletePost.publish_to_facebook && deletePost.publish_to_website && (
                    <option value="both">Facebook and Website</option>
                  )}
                  {deletePost.publish_to_facebook && (
                    <option value="facebook">Facebook only</option>
                  )}
                  {deletePost.publish_to_website && (
                    <option value="website">Website only</option>
                  )}
                </select>
              </label>
              <label>
                To confirm, type this title:
                <strong>{deletePost.title}</strong>
                <input
                  name="confirmationTitle"
                  required
                  autoComplete="off"
                  placeholder="Type the exact title here"
                />
              </label>
              <div className="social-modal-actions">
                <button type="button" onClick={() => setDeletePost(null)}>
                  Cancel
                </button>
                <button className="danger danger-solid" type="submit">
                  Yes, delete
                </button>
              </div>
            </form>
          </div>
        )}
      </section>
    </main>
  );
}
