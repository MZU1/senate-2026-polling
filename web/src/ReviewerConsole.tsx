import React, { useCallback, useEffect, useMemo, useState } from "react";

type QueueKind = "polls" | "claims";
type QueueItem = Record<string, any> & { id?: number | string; pollId?: string; claimText?: string; claim_text?: string };

const API_BASE = String((import.meta as any).env?.VITE_REVIEW_API_BASE ?? (import.meta as any).env?.VITE_POLLING_API_BASE ?? "").replace(/\/$/, "");
const SYNTHETIC_MODE = String((import.meta as any).env?.VITE_SYNTHETIC_REVIEW_MODE ?? "").toLowerCase() === "true";
const palette = { bg:"#080F1D", panel:"#101B2D", panel2:"#142238", line:"#24344B", ink:"#F1F4F8", muted:"#91A0B7", faint:"#64748B", gold:"#E3B45B", blue:"#75A9D8", green:"#79B99B", red:"#D98B8B" };

function safeText(value: unknown, fallback = "Not disclosed"): string {
  if (value === null || value === undefined || value === "") return fallback;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return String(value);
  return JSON.stringify(value, null, 2);
}
function getPollId(item: QueueItem): string {
  return String(item.pollId ?? item.poll_id ?? item.id ?? "");
}
function getClaimId(item: QueueItem): string {
  return String(item.id ?? "");
}
function sourceFor(item: QueueItem): string | null {
  const value = item.provenance?.originalSourceUrl ?? item.originalSourceUrl ?? item.sourceUrl ?? item.source_url;
  if (typeof value !== "string") return null;
  try { const url = new URL(value); return url.protocol === "https:" ? url.href : null; } catch { return null; }
}
function rightsEvidenceFor(item: QueueItem): string | null {
  const value = item.provenance?.rightsEvidenceUrl ?? item.rightsEvidenceUrl ?? item.rights_evidence_url;
  if (typeof value !== "string") return null;
  try { const url = new URL(value); return url.protocol === "https:" ? url.href : null; } catch { return null; }
}

export default function ReviewerConsole() {
  const [kind, setKind] = useState<QueueKind>("polls");
  const [queues, setQueues] = useState<Record<QueueKind, QueueItem[]>>({ polls: [], claims: [] });
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [reviewer, setReviewer] = useState("");
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [lastLoaded, setLastLoaded] = useState<string | null>(null);

  const refresh = useCallback(async (preserveNotice = false) => {
    if (SYNTHETIC_MODE) {
      // The offline demo flag must never expose live reviewer records or permit decisions.
      setQueues({ polls: [], claims: [] });
      setReviewer("");
      setLastLoaded(null);
      setError("");
      setNotice("");
      setLoading(false);
      return;
    }
    if (!API_BASE) { setError("Review API is not configured. Set VITE_REVIEW_API_BASE at build time."); return; }
    setLoading(true); setError(""); if (!preserveNotice) setNotice("");
    try {
      const [pollResponse, claimResponse] = await Promise.all([
        fetch(API_BASE + "/api/admin/review-queue?limit=100", { credentials: "include", cache: "no-store" }),
        fetch(API_BASE + "/api/admin/grok-claim-reviews?limit=100", { credentials: "include", cache: "no-store" })
      ]);
      const [pollPayload, claimPayload] = await Promise.all([pollResponse.json(), claimResponse.json()]);
      if (!pollResponse.ok || !claimResponse.ok) {
        const failed = !pollResponse.ok ? pollResponse : claimResponse;
        const payload = !pollResponse.ok ? pollPayload : claimPayload;
        if (failed.status === 401) throw new Error("Cloudflare Access heeft deze reviewer niet geauthenticeerd. Controleer de Access-sessie en toegestane revieweridentiteit.");
        if (failed.status === 403) throw new Error("De aanvraag is geweigerd door de origin- of requestbeveiliging.");
        if (failed.status === 503) throw new Error("De reviewservice is nog niet geactiveerd. Controleer Cloudflare-configuratie en database-migratie 007.");
        throw new Error(typeof payload.error === "string" ? payload.error : "Unable to load review queues (HTTP " + failed.status + ").");
      }
      if (!Array.isArray(pollPayload.pending) || !Array.isArray(claimPayload.pending)) throw new Error("Unexpected review queue response.");
      setQueues({ polls: pollPayload.pending, claims: claimPayload.pending });
      setReviewer(String(pollPayload.reviewer?.email ?? claimPayload.reviewer?.email ?? ""));
      setLastLoaded(new Date().toISOString());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load review queues.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    document.title = "Private Review Desk · U.S. Election Center";
    let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robots) { robots = document.createElement("meta"); robots.name = "robots"; document.head.appendChild(robots); }
    robots.content = "noindex, nofollow, noarchive";
    return () => { document.title = "U.S. Election Center — 2028"; };
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const items = queues[kind];
  const pendingTotal = queues.polls.length + queues.claims.length;
  const title = kind === "polls" ? "Poll intake" : "Grok claim review";

  async function decide(item: QueueItem, status: "approved" | "rejected") {
    if (SYNTHETIC_MODE) {
      setError("Reviewer decisions are disabled in offline synthetic demo mode.");
      return;
    }
    const id = kind === "polls" ? getPollId(item) : getClaimId(item);
    const reason = (reasons[id] ?? "").trim();
    if (!id || reason.length < 12 || reason.length > 1000) { setError("Geef per beslissing een controleerbare toelichting van 12 tot 1000 tekens."); return; }
    setBusyId(id); setError(""); setNotice("");
    try {
      const path = kind === "polls" ? "/api/admin/polls/" + encodeURIComponent(id) + "/review" : "/api/admin/grok-claim-reviews/" + encodeURIComponent(id) + "/review";
      const response = await fetch(API_BASE + path, {
        method: "POST", credentials: "include", cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, reason })
      });
      const payload = await response.json();
      if (!response.ok) {
        if (response.status === 401) throw new Error("Cloudflare Access-sessie verlopen of reviewer niet geautoriseerd.");
        if (response.status === 403) throw new Error("Beslissing geweigerd: origin of requesttype niet toegestaan.");
        if (response.status === 503) throw new Error("Reviewservice niet geactiveerd; database-migratie 007 of Access-configuratie ontbreekt.");
        throw new Error(typeof payload.error === "string" ? payload.error : "Review decision failed (HTTP " + response.status + ").");
      }
      setReasons(current => { const next = { ...current }; delete next[id]; return next; });
      setNotice((status === "approved" ? "Approved" : "Rejected") + " · " + id + " · recorded for " + safeText(payload.reviewedBy, reviewer || "reviewer"));
      await refresh(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save review decision."); }
    finally { setBusyId(""); }
  }

  return <main style={{minHeight:"100vh",background:"radial-gradient(ellipse at 50% -18%, rgba(71,112,159,.22), transparent 50%), "+palette.bg,color:palette.ink,fontFamily:"Inter,ui-sans-serif,system-ui,-apple-system,sans-serif"}}>
    <style>{`
      *{box-sizing:border-box}.rc-shell{max-width:1180px;margin:0 auto;padding:28px 24px 60px}
      .rc-card{background:linear-gradient(145deg,rgba(20,34,56,.96),rgba(15,26,43,.96));border:1px solid ${palette.line};border-radius:14px}
      .rc-muted{color:${palette.muted}}.rc-eyebrow{color:${palette.gold};font:10px ui-monospace,monospace;letter-spacing:1.7px;text-transform:uppercase}
      .rc-tab{background:transparent;color:${palette.muted};border:1px solid ${palette.line};border-radius:9px;padding:11px 15px;cursor:pointer}
      .rc-tab[aria-pressed="true"]{color:${palette.ink};border-color:rgba(227,180,91,.65);background:rgba(227,180,91,.1)}
      .rc-button{border:1px solid ${palette.line};border-radius:8px;padding:9px 13px;background:${palette.panel2};color:${palette.ink};cursor:pointer;font-weight:650}
      .rc-button:disabled{opacity:.45;cursor:not-allowed}.rc-button.approve{border-color:rgba(121,185,155,.45);color:${palette.green}}.rc-button.reject{border-color:rgba(217,139,139,.45);color:${palette.red}}
      .rc-reason{width:100%;min-height:76px;resize:vertical;border:1px solid ${palette.line};border-radius:9px;background:${palette.bg};color:${palette.ink};padding:11px;font:12px/1.6 Inter,system-ui,sans-serif}
      .rc-pre{white-space:pre-wrap;overflow-wrap:anywhere;font:11px/1.55 ui-monospace,monospace;color:${palette.muted};margin:7px 0 0}
      a{color:${palette.blue}}button:focus-visible,a:focus-visible,textarea:focus-visible{outline:2px solid ${palette.gold};outline-offset:3px}
      @media(max-width:680px){.rc-shell{padding:18px 12px 40px}.rc-actions{flex-direction:column}.rc-actions button{width:100%}}
    `}</style>
    {SYNTHETIC_MODE && <div role="alert" style={{position:"sticky",top:0,zIndex:20,background:"#F3C969",color:"#241B0A",padding:"11px 16px",textAlign:"center",fontSize:11,fontWeight:800,letterSpacing:".08em"}}>SYNTHETIC DEMO MODE — REVIEW API DISABLED · NO REVIEW DATA LOADED</div>}
    <div className="rc-shell">
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:14,borderBottom:"1px solid "+palette.line,paddingBottom:20,flexWrap:"wrap"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:38,height:38,display:"grid",placeItems:"center",border:"1px solid rgba(227,180,91,.5)",borderRadius:11,color:palette.gold,fontFamily:"Georgia,serif",fontSize:20}}>E</div>
          <div><div style={{fontWeight:700,fontSize:13}}>U.S. Election Center</div><div className="rc-muted" style={{fontSize:11,marginTop:3}}>Private editorial review console</div></div>
        </div>
        <div style={{fontSize:10,border:"1px solid "+palette.line,borderRadius:30,padding:"8px 11px",color:palette.muted}}>PRIVATE WORKSPACE · 2028 CYCLE</div>
      </header>

      <section style={{padding:"34px 0 22px"}}>
        <div className="rc-eyebrow">Human oversight · source-first decisions</div>
        <h1 style={{fontFamily:"Georgia,serif",fontWeight:500,fontSize:38,letterSpacing:-.8,margin:"9px 0 8px"}}>Review desk<span style={{color:palette.gold}}>.</span></h1>
        <p className="rc-muted" style={{fontSize:13,lineHeight:1.7,maxWidth:760,margin:0}}>Every approval or rejection is recorded with the authenticated reviewer identity and a reason. Poll publication and Grok claim approval are separate decisions. Nothing is published automatically.</p>
      </section>

      <section className="rc-card" style={{padding:16,display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",marginBottom:15}}>
        <div><div className="rc-eyebrow">Authenticated reviewer</div><div style={{fontSize:13,fontWeight:650,marginTop:6}}>{reviewer || "Identity not yet verified"}</div><div className="rc-muted" style={{fontSize:10,marginTop:4}}>Identity is displayed only after the protected API confirms it.</div></div>
        <div style={{display:"flex",alignItems:"center",gap:12}}><div style={{textAlign:"right"}}><div style={{fontFamily:"Georgia,serif",fontSize:25}}>{pendingTotal}</div><div className="rc-muted" style={{fontSize:9}}>LOADED PENDING ITEMS</div></div><button className="rc-button" onClick={()=>void refresh()} disabled={loading||SYNTHETIC_MODE}>{SYNTHETIC_MODE?"Offline demo · refresh disabled":loading?"Refreshing…":"Refresh queues"}</button></div>
      </section>

      {error && <div role="alert" style={{padding:13,border:"1px solid rgba(217,139,139,.4)",background:"rgba(217,139,139,.08)",borderRadius:10,color:"#F0B4B4",fontSize:12,marginBottom:13}}>{error}</div>}
      {notice && <div role="status" style={{padding:13,border:"1px solid rgba(121,185,155,.4)",background:"rgba(121,185,155,.08)",borderRadius:10,color:palette.green,fontSize:12,marginBottom:13}}>{notice}</div>}
      {SYNTHETIC_MODE && <div className="rc-card" style={{padding:16,color:palette.gold,fontSize:12,lineHeight:1.6}}>Offline synthetic mode is active. The reviewer API is disabled; no reviewer records are loaded and no decisions can be submitted. Use the passing database and authenticated HTTP integration tests as evidence for reviewer workflow behavior.</div>}
      {!API_BASE && !SYNTHETIC_MODE && <div className="rc-card" style={{padding:16,color:palette.gold,fontSize:12}}>Review API not configured. This console cannot connect until VITE_REVIEW_API_BASE is set.</div>}

      <nav aria-label="Review queues" style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
        <button className="rc-tab" aria-pressed={kind==="polls"} onClick={()=>setKind("polls")}>Poll intake <b style={{color:palette.ink,marginLeft:7}}>{queues.polls.length}</b></button>
        <button className="rc-tab" aria-pressed={kind==="claims"} onClick={()=>setKind("claims")}>Grok claims <b style={{color:palette.ink,marginLeft:7}}>{queues.claims.length}</b></button>
      </nav>

      <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:10,margin:"0 2px 11px"}}>
        <div><div className="rc-eyebrow">{kind==="polls"?"Source & licence validation":"AI factual-claim validation"}</div><h2 style={{fontFamily:"Georgia,serif",fontWeight:500,fontSize:23,margin:"5px 0"}}>{title}</h2></div>
        <span className="rc-muted" style={{fontSize:10}}>{items.length} pending · max 100 loaded</span>
      </div>

      {loading && items.length===0 ? <div className="rc-card" style={{padding:22,color:palette.muted,fontSize:12}}>Loading protected review queues…</div> : null}
      {!SYNTHETIC_MODE && !loading && items.length===0 && !error ? <div className="rc-card" style={{padding:24,textAlign:"center"}}><div style={{fontFamily:"Georgia,serif",fontSize:20}}>Queue is clear.</div><p className="rc-muted" style={{fontSize:12,margin:"7px 0 0"}}>No pending {kind==="polls"?"poll submissions":"Grok claims"} were returned by the protected API.</p></div> : null}

      <div style={{display:"grid",gap:12}}>
        {items.map((item,index)=>{
          const id=kind==="polls"?getPollId(item):getClaimId(item);
          const source=sourceFor(item);
          const rightsEvidence=rightsEvidenceFor(item);
          const reason=reasons[id]??"";
          const claimText=safeText(item.claimText??item.claim_text,"Claim text unavailable");
          const evidence=item.evidenceSnapshot??item.evidence_snapshot;
          const cited=item.citedPollIds??item.cited_poll_ids??[];
          const eligible=item.eligibleCitedPollIds??item.eligible_cited_poll_ids??[];
          return <article className="rc-card" key={id||index} style={{padding:17}}>
            <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"flex-start",flexWrap:"wrap"}}>
              <div><div className="rc-eyebrow">{kind==="polls"?"POLL RECORD":"GROK CLAIM"} · {id||"ID unavailable"}</div><div style={{fontSize:14,fontWeight:700,marginTop:7}}>{kind==="polls"?safeText(item.pollsterName??item.pollster_name??item.pollsterId??item.pollster_id,"Unknown pollster"):claimText}</div></div>
              <span style={{fontSize:9,color:palette.gold,border:"1px solid rgba(227,180,91,.3)",borderRadius:20,padding:"6px 8px"}}>PENDING REVIEW</span>
            </div>

            {kind==="polls" ? <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:8,marginTop:13}}>
              {[
                ["Race",item.raceId??item.race_id],["Geography",item.geographicId??item.geographic_id??item.race?.geographicId],
                ["Field dates",[item.fieldStart??item.field_start,item.fieldEnd??item.field_end].filter(Boolean).join(" – ")],
                ["Sample",item.sampleSize??item.sample_size],["Population",item.population],["Licence",item.provenance?.license??item.license],
                ["Permitted uses",item.provenance?.rightsScope??item.rights_scope],
                ["Permission granted",item.provenance?.permissionGrantedAt??item.permission_granted_at],
                ["Source grade",item.provenance?.sourceGrade??item.source_grade],["Sponsor",item.sponsor]
              ].map(([label,value])=><div key={String(label)} style={{background:palette.panel2,borderRadius:8,padding:10}}><div className="rc-muted" style={{fontSize:9}}>{label}</div><div style={{fontSize:11,fontWeight:650,marginTop:5}}>{safeText(value)}</div></div>)}
              {rightsEvidence ? <a href={rightsEvidence} target="_blank" rel="noreferrer" style={{fontSize:11,display:"inline-block",marginTop:10}}>Open licence / written-permission evidence ↗</a> : <div role="alert" style={{fontSize:10,color:palette.red,marginTop:10}}>No HTTPS rights-evidence URL recorded. Do not approve this record.</div>}
            </div> : <div style={{display:"grid",gap:9,marginTop:13}}>
              <div style={{background:palette.panel2,borderRadius:9,padding:11}}><div className="rc-muted" style={{fontSize:9}}>RACE · ANALYSIS</div><div style={{fontSize:11,marginTop:5}}>{safeText(item.raceId??item.race_id)} · {safeText(item.analysisId??item.analysis_id)}</div></div>
              <div><div className="rc-muted" style={{fontSize:9}}>CITED POLL IDS</div><div className="rc-pre">{safeText(cited,"None")}</div></div>
              <div><div className="rc-muted" style={{fontSize:9}}>ELIGIBLE CITATIONS</div><div className="rc-pre">{safeText(eligible,"None")}</div></div>
              {Array.isArray(evidence) && evidence.length > 0 && <div style={{display:"grid",gap:7}}>
                <div className="rc-muted" style={{fontSize:9}}>SOURCE EVIDENCE</div>
                {evidence.map((entry:any,i:number)=>{
                  const href = typeof entry?.sourceUrl === "string" && entry.sourceUrl.startsWith("https://") ? entry.sourceUrl : null;
                  return <div key={entry.pollId??i} style={{padding:10,border:"1px solid "+palette.line,borderRadius:8}}>
                    <div style={{fontSize:11,fontWeight:650}}>{safeText(entry.pollsterName,"Unknown pollster")} · {safeText(entry.pollId)}</div>
                    <div className="rc-muted" style={{fontSize:10,marginTop:4}}>Field dates: {safeText([entry.fieldStart,entry.fieldEnd].filter(Boolean).join(" – "))} · n={safeText(entry.sampleSize)} · {safeText(entry.population)}</div>
                    {href && <a href={href} target="_blank" rel="noopener noreferrer" style={{fontSize:10,display:"inline-block",marginTop:6}}>Open cited poll source ↗</a>}
                  </div>;
                })}
              </div>}
              <details><summary style={{cursor:"pointer",fontSize:10,color:palette.blue}}>Inspect complete stored evidence snapshot</summary><pre className="rc-pre">{safeText(evidence)}</pre></details>
            </div>}

            {source && <div style={{fontSize:10,marginTop:12}}><a href={source} target="_blank" rel="noreferrer">Open original source ↗</a></div>}
            {kind==="polls" && Array.isArray(item.candidates) && <div style={{display:"flex",gap:7,flexWrap:"wrap",marginTop:11}}>{item.candidates.map((candidate:any,i:number)=><span key={candidate.name??i} style={{fontSize:10,background:palette.panel2,padding:"6px 8px",borderRadius:7}}>{safeText(candidate.name)} · {safeText(candidate.party)} · {safeText(candidate.share)}%</span>)}</div>}
            {kind==="polls" && <details style={{marginTop:10}}><summary style={{cursor:"pointer",fontSize:10,color:palette.blue}}>Inspect methodology & provenance</summary><pre className="rc-pre">{safeText(item.methodologyDisclosure,"No methodology disclosure stored")}{"\n\n"}{safeText(item.provenance,"No provenance object stored")}</pre></details>}

            <div style={{borderTop:"1px solid "+palette.line,marginTop:15,paddingTop:13}}>
              <label htmlFor={"reason-"+kind+"-"+id} style={{display:"block",fontSize:10,fontWeight:650,marginBottom:7}}>Reviewer rationale <span className="rc-muted" style={{fontWeight:400}}>· required, at least 12 characters</span></label>
              <textarea id={"reason-"+kind+"-"+id} className="rc-reason" value={reason} onChange={event=>setReasons(current=>({...current,[id]:event.target.value}))} maxLength={1000} placeholder={kind==="polls"?"Explain source authenticity, licence, methodology and any limitations…":"Explain whether the claim is directly supported by the cited evidence…"} disabled={busyId===id}/>
              <div className="rc-actions" style={{display:"flex",justifyContent:"flex-end",gap:8,marginTop:10}}>
                <button className="rc-button reject" disabled={busyId===id||reason.trim().length<12} onClick={()=>void decide(item,"rejected")}>{busyId===id?"Saving…":"Reject"}</button>
                <button className="rc-button approve" disabled={busyId===id||reason.trim().length<8} onClick={()=>void decide(item,"approved")}>{busyId===id?"Saving…":"Approve"}</button>
              </div>
            </div>
          </article>;
        })}
      </div>
      <footer className="rc-muted" style={{borderTop:"1px solid "+palette.line,marginTop:25,paddingTop:14,fontSize:10,display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap"}}>
        <span>U.S. Election Center · Private reviewer workspace</span>
        <span>{lastLoaded?"Last refreshed "+new Date(lastLoaded).toLocaleString():"No successful refresh yet"}</span>
      </footer>
    </div>
  </main>;
}
