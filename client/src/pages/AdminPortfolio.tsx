import { useMemo, useState } from "react";
import { Archive, ArrowLeft, ArrowDown, ArrowUp, Check, ExternalLink, Loader2, Plus, Save, ShieldAlert } from "lucide-react";
import { Link } from "wouter";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { createEmptyPortfolioDraft, draftFromPortfolioRecord, formatPortfolioDateInput, parsePortfolioDateInput, toPortfolioInput, type PortfolioDraft, type PortfolioRecord } from "@/lib/portfolioEditor";
import type { PortfolioStatus } from "@/lib/portfolioPresentation";

const statusOptions: Array<{ value: PortfolioStatus; label: string }> = [
  { value: "live", label: "Live product" },
  { value: "building", label: "Building" },
  { value: "pilot", label: "Pilot" },
  { value: "incubation", label: "Incubation" },
  { value: "paused", label: "Paused" },
  { value: "archived", label: "Archived" },
];

export default function AdminPortfolio() {
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();
  const isAdmin = user?.role === "admin";
  const portfolioQuery = trpc.portfolio.adminList.useQuery(undefined, { enabled: isAdmin });
  const [activeId, setActiveId] = useState<number | "new" | null>(null);
  const [draft, setDraft] = useState<PortfolioDraft | null>(null);
  const createMutation = trpc.portfolio.create.useMutation({ onSuccess: async () => { await utils.portfolio.adminList.invalidate(); await utils.portfolio.list.invalidate(); } });
  const updateMutation = trpc.portfolio.update.useMutation({ onSuccess: async () => { await utils.portfolio.adminList.invalidate(); await utils.portfolio.list.invalidate(); } });
  const archiveMutation = trpc.portfolio.archive.useMutation({ onSuccess: async () => { await utils.portfolio.adminList.invalidate(); await utils.portfolio.list.invalidate(); } });
  const reorderMutation = trpc.portfolio.reorder.useMutation({ onSuccess: async () => { await utils.portfolio.adminList.invalidate(); await utils.portfolio.list.invalidate(); } });
  const projects = portfolioQuery.data ?? [];
  const busy = createMutation.isPending || updateMutation.isPending || archiveMutation.isPending || reorderMutation.isPending;
  const formError = createMutation.error?.message || updateMutation.error?.message || archiveMutation.error?.message || reorderMutation.error?.message;

  const activeProject = useMemo(() => projects.find((project) => project.id === activeId) ?? null, [activeId, projects]);

  const beginNew = () => {
    setActiveId("new");
    setDraft(createEmptyPortfolioDraft((projects.at(-1)?.sortOrder ?? 0) + 1));
  };
  const beginEdit = (project: PortfolioRecord) => {
    setActiveId(project.id!);
    setDraft(draftFromPortfolioRecord(project));
  };
  const updateDraft = <K extends keyof PortfolioDraft>(key: K, value: PortfolioDraft[K]) => setDraft((current) => current ? { ...current, [key]: value } : current);
  const save = async () => {
    if (!draft) return;
    const input = toPortfolioInput(draft);
    if (draft.id) {
      await updateMutation.mutateAsync({ id: draft.id, ...input });
    } else {
      await createMutation.mutateAsync(input);
    }
    setActiveId(null);
    setDraft(null);
  };
  const changeOrder = async (project: { id?: number; sortOrder: number }, direction: -1 | 1) => {
    if (!project.id) return;
    const target = projects.find((item) => item.sortOrder === project.sortOrder + direction);
    if (!target) return;
    await reorderMutation.mutateAsync({ id: project.id, sortOrder: target.sortOrder });
    await reorderMutation.mutateAsync({ id: target.id, sortOrder: project.sortOrder });
  };

  if (loading) return <main className="admin-portfolio-page admin-portfolio-page--center"><Loader2 className="animate-spin" size={22} /> Loading protected workspace…</main>;
  if (!user) return <main className="admin-portfolio-page admin-portfolio-page--center"><div className="admin-access"><ShieldAlert size={30} /><p className="admin-eyebrow">StartBD / Owner workspace</p><h1>Sign in to manage the portfolio.</h1><p>The catalogue is publicly visible, but publishing controls are restricted to the StartBD owner.</p><Button onClick={() => startLogin()}>Sign in to continue</Button><Link href="/ecosystem">Return to the public portfolio</Link></div></main>;
  if (!isAdmin) return <main className="admin-portfolio-page admin-portfolio-page--center"><div className="admin-access"><ShieldAlert size={30} /><p className="admin-eyebrow">StartBD / Restricted workspace</p><h1>This account does not have portfolio permissions.</h1><p>Ask the project owner to assign the administrator role before managing venture records.</p><Link href="/ecosystem">Return to the public portfolio</Link></div></main>;

  return <main className="admin-portfolio-page">
    <header className="admin-portfolio-header"><div><p className="admin-eyebrow">StartBD Ecosystem / Owner workspace</p><h1>Portfolio control room</h1><p>Manage the public catalogue with status-aware records, validated links, and clear publication controls.</p></div><Link href="/ecosystem" className="admin-back"><ArrowLeft size={15} /> Public portfolio</Link></header>
    <section className="admin-portfolio-layout">
      <aside className="admin-project-list"><div className="admin-list-heading"><div><b>{projects.length}</b><span>Portfolio records</span></div><Button onClick={beginNew} disabled={busy}><Plus size={15} /> Add venture</Button></div>{portfolioQuery.isLoading && <p className="admin-empty">Loading records…</p>}{portfolioQuery.isError && <p className="admin-empty admin-empty--error">Portfolio records are unavailable. Please refresh and try again.</p>}<div className="admin-project-items">{projects.map((project) => <button type="button" key={project.id} className={activeProject?.id === project.id ? "admin-project selected" : "admin-project"} onClick={() => beginEdit(project)}><span className={`admin-project__status admin-project__status--${project.status}`}></span><span><b>{project.name}</b><small>{project.category} · {project.status}</small></span><em>#{String(project.sortOrder).padStart(2, "0")}</em></button>)}</div></aside>
      <section className="admin-editor" aria-live="polite">{!draft ? <div className="admin-editor__empty"><Plus size={24} /><h2>Select a venture or add a new one.</h2><p>Each public record must be explicit about its status. Keep product links empty until the live destination has been validated.</p><Button onClick={beginNew}><Plus size={15} /> Add first record</Button></div> : <form onSubmit={(event) => { event.preventDefault(); void save(); }}><div className="admin-editor__top"><div><p className="admin-eyebrow">{draft.id ? "Edit portfolio record" : "New portfolio record"}</p><h2>{draft.name || "Untitled venture"}</h2></div><div className="admin-editor__actions"><Button type="button" variant="outline" onClick={() => { setDraft(null); setActiveId(null); }} disabled={busy}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? <Loader2 className="animate-spin" size={15} /> : <Save size={15} />}{draft.id ? "Save changes" : "Create venture"}</Button></div></div>{formError && <p className="admin-form-error">{formError}</p>}<div className="admin-form-grid"><label>Name<input required value={draft.name} onChange={(event) => updateDraft("name", event.target.value)} placeholder="Venture name" /></label><label>Slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={draft.slug} onChange={(event) => updateDraft("slug", event.target.value)} placeholder="venture-name" /></label><label>Category<input required value={draft.category} onChange={(event) => updateDraft("category", event.target.value)} placeholder="AI SaaS, Bangla AI, Tourism…" /></label><label>Market scope<input required value={draft.marketScope} onChange={(event) => updateDraft("marketScope", event.target.value)} placeholder="Global or Bangladesh" /></label><label>Status<select value={draft.status} onChange={(event) => updateDraft("status", event.target.value as PortfolioStatus)}>{statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label><label>Portfolio order<input required type="number" min="0" max="999" value={draft.sortOrder} onChange={(event) => updateDraft("sortOrder", Number(event.target.value))} /></label><label>Source-check date<input type="date" value={formatPortfolioDateInput(draft.verifiedAt)} onChange={(event) => updateDraft("verifiedAt", parsePortfolioDateInput(event.target.value))} /></label><label className="admin-form-grid__full">Public product URL <input type="url" value={draft.canonicalUrl} onChange={(event) => updateDraft("canonicalUrl", event.target.value)} placeholder="https://example.com (live products only)" /></label><label className="admin-form-grid__full">Evidence URL <input type="url" value={draft.evidenceUrl} onChange={(event) => updateDraft("evidenceUrl", event.target.value)} placeholder="https://example.com/evidence (optional)" /></label><label className="admin-form-grid__full">Source-attributed preview asset <input value={draft.coverImageUrl} onChange={(event) => updateDraft("coverImageUrl", event.target.value)} placeholder="/manus-storage/venture-preview.webp (optional)" /></label><label className="admin-form-grid__full">Short description<textarea required minLength={20} maxLength={600} value={draft.shortDescription} onChange={(event) => updateDraft("shortDescription", event.target.value)} placeholder="What is the venture and who is it for?" rows={4} /></label><label className="admin-form-grid__full">Approved proof or next milestone <textarea maxLength={600} value={draft.proofText} onChange={(event) => updateDraft("proofText", event.target.value)} placeholder="State only owner-approved, supportable proof or a next milestone." rows={3} /></label></div><div className="admin-toggles"><label><input type="checkbox" checked={draft.isPublic} onChange={(event) => updateDraft("isPublic", event.target.checked)} /><span><b>Publish publicly</b><small>Hide a record without deleting it.</small></span></label><label><input type="checkbox" checked={draft.featured} onChange={(event) => updateDraft("featured", event.target.checked)} /><span><b>Feature on Ecosystem page</b><small>Use this for a limited number of lead ventures.</small></span></label></div>{draft.id && <div className="admin-danger-zone"><div><b>Record controls</b><p>Reorder without changing content, or archive to remove this venture from the public catalogue.</p></div><div><Button type="button" variant="outline" onClick={() => void changeOrder(draft, -1)} disabled={busy || draft.sortOrder <= 1}><ArrowUp size={15} /> Move up</Button><Button type="button" variant="outline" onClick={() => void changeOrder(draft, 1)} disabled={busy}><ArrowDown size={15} /> Move down</Button><Button type="button" variant="outline" className="admin-archive" onClick={() => { if (window.confirm(`Archive ${draft.name}? This removes it from the public catalogue.`)) void archiveMutation.mutateAsync({ id: draft.id! }).then(() => { setDraft(null); setActiveId(null); }); }} disabled={busy}><Archive size={15} /> Archive</Button></div></div>}<p className="admin-form-note"><Check size={15} /> Record the source-check date whenever you validate a public product or evidence URL. Preview assets must be uploaded to <code>/manus-storage/</code> and documented as source-attributed rather than treated as proof of ownership or performance. External links should be HTTPS and descriptions should avoid unapproved revenue, customer, compliance, rating, or performance claims.</p></form>}</section>
    </section>
  </main>;
}
