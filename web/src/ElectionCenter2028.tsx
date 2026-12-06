import React, { useEffect, useMemo, useState } from "react";
import { ELECTIONS_2028, type ElectionOffice } from "../../config/elections";
import { ELECTION_2028_READINESS, type ElectionReadinessItem } from "../../config/election-readiness";
import { SENATE_2028_EXPECTED_REGULAR_CONTESTS } from "../../config/senate-2028-regular-contests";
import { PRESIDENTIAL_PRIMARY_CALENDAR } from "../../config/presidential-primary-calendar";
import { DEMOCRATIC_EARLY_WINDOW_2028 } from "../../config/democratic-early-window-2028";
import { DEMOCRATIC_STATE_IMPLEMENTATION_2028 } from "../../config/democratic-state-implementation-2028";
import { REPUBLICAN_EARLY_WINDOW_2028, REPUBLICAN_RULE_16_2028_FRAMEWORK } from "../../config/republican-early-window-2028";

const C = { bg:"#080F1D", panel:"#101B2D", panel2:"#142238", line:"#24344B", ink:"#F1F4F8", muted:"#91A0B7", faint:"#64748B", gold:"#E3B45B", blue:"#75A9D8", green:"#79B99B" };
const API_BASE = String((import.meta as any).env?.VITE_POLLING_API_BASE ?? "").replace(/\/$/, "");
const SYNTHETIC_MODE = String((import.meta as any).env?.VITE_SYNTHETIC_REVIEW_MODE ?? "").toLowerCase() === "true";
type PublicPoll = { pollId: string; race: { geographicId: string | null }; methodologyDisclosure: { sampleMethod: string | null; sampleFrame: string | null; humanResponseCount: number | null; aiUsed: boolean | null; aiTasks: string[] | null; aiOversight: string | null; weightingNote: string | null; dataQualityNote: string | null; limitationsNote: string | null }; pollsterName: string; sponsor: string | null; recordSourceUrl: string; originalSourceUrl: string; fieldStart: string | null; fieldEnd: string | null; sampleSize: number | null; population: string; candidates: Array<{ name: string; party: string; share: number }>; methodologyNote: string | null; provenance: { license: string; reviewStatus: string; rightsEvidencePublicUrl: string | null; rightsScope: string[] } };

const syntheticPoll = (
  pollId: string,
  geographicId: string | null,
  pollsterName: string,
  fieldStart: string,
  fieldEnd: string,
  sampleSize: number,
  candidates: Array<{ name: string; party: string; share: number }>
): PublicPoll => ({
  pollId,
  race: { geographicId },
  methodologyDisclosure: {
    sampleMethod: "fictional synthetic test panel",
    sampleFrame: "fictional test universe — no real respondents",
    humanResponseCount: sampleSize,
    aiUsed: false,
    aiTasks: [],
    aiOversight: "not applicable — synthetic fixture",
    weightingNote: "No statistical inference; values are invented for interface testing",
    dataQualityNote: "Synthetic fixture only; not collected from voters",
    limitationsNote: "Not a real poll, survey, forecast or election result",
  },
  pollsterName,
  sponsor: null,
  recordSourceUrl: `https://records.example/synthetic/${pollId.toLowerCase()}`,
  originalSourceUrl: `https://polls.example/synthetic/${pollId.toLowerCase()}`,
  fieldStart,
  fieldEnd,
  sampleSize,
  population: "synthetic_fixture",
  candidates,
  methodologyNote: "FICTIONAL DEMO DATA — invented names and percentages; no respondents or real poll exist.",
  provenance: {
    license: "SYNTHETIC_TEST_ONLY",
    reviewStatus: "synthetic_fixture",
    rightsEvidencePublicUrl: null,
    rightsScope: [],
  },
});

const SYNTHETIC_POLL_FIXTURES: Record<ElectionOffice, PublicPoll[]> = {
  president: [
    syntheticPoll("SYN-POLL-UI-PRES-001", null, "Civic Lantern Lab (fictional)", "2028-04-03", "2028-04-05", 1200, [
      { name: "Alex Morgan (fictional)", party: "D", share: 48 },
      { name: "Jordan Ellis (fictional)", party: "R", share: 46 },
    ]),
  ],
  senate: [
    syntheticPoll("SYN-POLL-UI-SEN-AZ-001", "AZ", "Northstar Survey Lab (fictional)", "2028-05-04", "2028-05-06", 850, [
      { name: "Taylor Brooks (fictional)", party: "D", share: 47 },
      { name: "Casey Rivera (fictional)", party: "R", share: 45 },
    ]),
    syntheticPoll("SYN-POLL-UI-SEN-NH-001", "NH", "Civic Lantern Lab (fictional)", "2028-05-08", "2028-05-10", 920, [
      { name: "Avery Bennett (fictional)", party: "D", share: 46 },
      { name: "Morgan Parker (fictional)", party: "R", share: 44 },
    ]),
  ],
  house: [
    syntheticPoll("SYN-POLL-UI-HOUSE-CA07-001", "CA-07", "Northstar Survey Lab (fictional)", "2028-06-02", "2028-06-04", 600, [
      { name: "Jamie Quinn (fictional)", party: "D", share: 49 },
      { name: "Riley Carter (fictional)", party: "R", share: 43 },
    ]),
  ],
};
const offices: { id: ElectionOffice; label: string; short: string; note: string }[] = [
  { id:"president", label:"President", short:"PRESIDENTIAL", note:"National and state-level polling" },
  { id:"senate", label:"U.S. Senate", short:"SENATE", note:"State contests with a confirmed seat up" },
  { id:"house", label:"U.S. House", short:"HOUSE", note:"Individual congressional districts" },
];
const sources = [
  { name:"Federal Election Commission", detail:"Campaign finance filings and registered committees", url:"https://www.fec.gov/data/" },
  { name:"U.S. Census Bureau", detail:"Official state and congressional district geography", url:"https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html" },
  { name:"State election offices", detail:"Candidate filing, ballot access and certified results", url:"https://www.usa.gov/voting" },
  { name:"AAPOR standards", detail:"Poll methodology, sample disclosure and AI transparency", url:"https://aapor.org/standards-and-ethics/" },
];

function renderAnalystAnswer(
  answer: string,
  evidence: Array<{ pollId: string; sourceUrl: string; pollsterName: string }>
) {
  const byPollId = new Map(evidence.map(item => [item.pollId, item]));
  return answer.split(/(\[poll_[A-Fa-f0-9]{8}\])/g).map((part, index) => {
    const match = part.match(/^\[(poll_[A-Fa-f0-9]{8})\]$/);
    const source = match ? byPollId.get(match[1]) : undefined;
    if (!source) return part;
    return <a key={index} href={source.sourceUrl} target="_blank" rel="noreferrer"
      className="ec-source" title={source.pollsterName + " · " + source.pollId}
      aria-label={"Open source for " + source.pollsterName + " poll " + source.pollId}
      style={{fontWeight:700,textDecoration:"underline",textUnderlineOffset:3}}>
      {part}
    </a>;
  });
}

export default function ElectionCenter2028() {
  const [office,setOffice] = useState<ElectionOffice>("president");
  const [showNotes,setShowNotes] = useState(false);
  const [publicPolls,setPublicPolls] = useState<PublicPoll[]>([]);
  const [pollLoad,setPollLoad] = useState("unconfigured");
  const [pollError,setPollError] = useState("");
  const [analystQuestion,setAnalystQuestion] = useState("");
  const [analystStatus,setAnalystStatus] = useState<"idle"|"loading"|"error"|"ready">("idle");
  const [analystError,setAnalystError] = useState("");
  const [analystResult,setAnalystResult] = useState<{answer:string;model:string;analyzedAt:string;evidence:Array<{pollId:string;sourceUrl:string;pollsterName:string}>;pollCount:number;citationAudit?:{validPollIds:string[];invalidPollIds:string[];hasUnverifiedCitations:boolean};claimCitationAudit?:{checkedSentences:number;citedSentences:number;uncitedSentences:string[];coveragePercent:number;hasUncitedClaims:boolean};humanReview?:{analysisId:string;queuedClaimCount:number}}|null>(null);
  const selected = useMemo(() => offices.find(x=>x.id===office)!,[office]);
  const election = ELECTIONS_2028.find(x=>x.office===office)!;
  useEffect(() => {
    if (SYNTHETIC_MODE) {
      // Synthetic demo mode is an offline fixture source: never contact the live polling API.
      setPublicPolls(SYNTHETIC_POLL_FIXTURES[office]);
      setPollError("");
      setPollLoad("ready");
      setAnalystStatus("idle");
      setAnalystResult(null);
      return;
    }
    if (!API_BASE) { setPublicPolls([]); setPollLoad("unconfigured"); return; }
    const controller = new AbortController();
    setPollLoad("loading"); setPollError(""); setPublicPolls([]);
    const endpoint = API_BASE + "/api/polls/details?raceId=" + encodeURIComponent(office + "_2028");
    fetch(endpoint, { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error("Polling API returned HTTP " + response.status);
      return response.json();
    }).then(payload => {
      if (!Array.isArray(payload.polls)) throw new Error("Polling API response did not contain a polls list");
      setPublicPolls(payload.polls as PublicPoll[]); setPollLoad("ready");
    }).catch(error => {
      if (error?.name !== "AbortError") { setPollLoad("error"); setPollError(error instanceof Error ? error.message : "Unable to load public poll records"); }
    });
    return () => controller.abort();
  }, [office]);
  const analystEnabled = !SYNTHETIC_MODE && Boolean(API_BASE) && pollLoad === "ready" && publicPolls.length > 0;
  async function submitAnalystQuestion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!analystEnabled || analystQuestion.trim().length < 8) return;
    setAnalystStatus("loading"); setAnalystError(""); setAnalystResult(null);
    try {
      const response = await fetch(API_BASE + "/api/analysis/election-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ raceId: office + "_2028", question: analystQuestion.trim() }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "Grok analysis is currently unavailable");
      setAnalystResult(payload); setAnalystStatus("ready");
    } catch (error) {
      setAnalystError(error instanceof Error ? error.message : "Unable to contact the Grok analyst");
      setAnalystStatus("error");
    }
  }
  return <div style={{minHeight:"100vh",color:C.ink,background:"radial-gradient(ellipse at 50% -18%, rgba(71,112,159,.22), transparent 50%), "+C.bg,fontFamily:"Inter,ui-sans-serif,system-ui,-apple-system,sans-serif"}}>
    <style>{`
      *{box-sizing:border-box}button:focus-visible,a:focus-visible{outline:2px solid ${C.gold};outline-offset:3px}
      .ec-shell{max-width:1240px;margin:0 auto;padding:28px 26px 56px}
      .ec-tab{border:1px solid ${C.line};background:transparent;color:${C.muted};border-radius:9px;padding:12px 17px;text-align:left;cursor:pointer;transition:.18s;min-width:150px}
      .ec-tab[aria-pressed="true"]{color:${C.ink};border-color:rgba(227,180,91,.65);background:linear-gradient(135deg,rgba(227,180,91,.14),rgba(227,180,91,.04));box-shadow:inset 0 0 0 1px rgba(227,180,91,.12)}
      .ec-card{background:linear-gradient(145deg,rgba(20,34,56,.96),rgba(15,26,43,.96));border:1px solid ${C.line};border-radius:15px}
      .ec-eyebrow{color:${C.gold};font:10px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:1.8px;text-transform:uppercase}
      .ec-muted{color:${C.muted}}.ec-source{color:${C.blue};text-decoration:none}.ec-source:hover{text-decoration:underline}
      @media(max-width:760px){.ec-shell{padding:20px 14px 40px}.ec-tabs{display:grid!important;grid-template-columns:1fr 1fr}.ec-tab{min-width:0}.ec-metrics{grid-template-columns:1fr 1fr!important}.ec-content{grid-template-columns:1fr!important}.ec-heading{font-size:35px!important}}
    `}</style>
    {SYNTHETIC_MODE && <div role="alert" style={{position:"sticky",top:0,zIndex:20,background:"#F3C969",color:"#241B0A",padding:"11px 16px",textAlign:"center",fontSize:11,fontWeight:800,letterSpacing:".08em"}}>SYNTHETIC TEST DATA — NOT REAL POLLING · STAGING / DEMO ONLY</div>}
    <div className="ec-shell">
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,paddingBottom:24,borderBottom:"1px solid "+C.line}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:38,height:38,display:"grid",placeItems:"center",border:"1px solid rgba(227,180,91,.5)",borderRadius:11,color:C.gold,fontFamily:"Georgia,serif",fontSize:20}}>E</div>
          <div><div style={{fontSize:13,fontWeight:700}}>U.S. Election Center</div><div style={{color:C.faint,fontSize:11,marginTop:3}}>Independent polling & election data</div></div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8,border:"1px solid "+C.line,background:C.panel,padding:"8px 11px",borderRadius:30,color:C.muted,fontSize:11}}><span style={{width:7,height:7,borderRadius:9,background:C.gold}}/>2028 ELECTION CYCLE</div>
      </header>
      <section style={{padding:"43px 0 30px"}}>
        <div className="ec-eyebrow">Tuesday · November 7, 2028</div>
        <h1 className="ec-heading" style={{fontFamily:"Georgia,Times New Roman,serif",fontWeight:500,fontSize:48,letterSpacing:-1.6,lineHeight:1.08,margin:"13px 0 12px"}}>The road to <span style={{color:C.gold,fontStyle:"italic"}}>2028.</span></h1>
        <p style={{maxWidth:650,color:C.muted,fontSize:15,lineHeight:1.7,margin:0}}>Explore the presidential race, control of the Senate and every contest for the House. Verified polling and official election information will be added as reliable sources publish it.</p>
      </section>
      <section className="ec-tabs" aria-label="Choose an election" style={{display:"flex",gap:9,flexWrap:"wrap",marginBottom:18}}>
        {offices.map(item=><button key={item.id} className="ec-tab" aria-pressed={office===item.id} onClick={()=>setOffice(item.id)}>
          <div style={{font:"10px ui-monospace,monospace",letterSpacing:1.3,color:office===item.id?C.gold:C.faint}}>{item.short}</div>
          <div style={{fontSize:16,fontWeight:650,marginTop:7}}>{item.label}</div><div style={{fontSize:11,color:C.muted,marginTop:5}}>{item.note}</div>
        </button>)}
      </section>
      <section className="ec-metrics" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:18}}>
        <Metric label={SYNTHETIC_MODE?"Synthetic demo polls":"Verified 2028 polls"} value={pollLoad==="ready"?String(publicPolls.length):"—"} detail={SYNTHETIC_MODE?"Fictional UI fixtures only":pollLoad==="ready"?"Approved public records":pollLoad==="error"?"API unavailable":"Awaiting API status"}/>
        <Metric label={office==="senate"?"Expected regular Senate seats":"Election areas"} value={office==="senate"?String(SENATE_2028_EXPECTED_REGULAR_CONTESTS.length):"3"} detail={office==="senate"?"Class III · state confirmation pending":"President · Senate · House"}/>
        <Metric label="Data status" value="Preparing" detail="No unverified figures displayed"/>
      </section>
      <section className="ec-card" aria-labelledby="grok-analyst-heading" style={{padding:20,marginBottom:14}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12,flexWrap:"wrap"}}>
          <div>
            <div className="ec-eyebrow">Powered by Grok · Evidence-bounded AI</div>
            <h2 id="grok-analyst-heading" style={{fontFamily:"Georgia,serif",fontWeight:500,fontSize:23,margin:"7px 0 5px"}}>Ask the Election Analyst.</h2>
            <p className="ec-muted" style={{fontSize:11,lineHeight:1.6,margin:0,maxWidth:680}}>{SYNTHETIC_MODE?"Synthetic demo mode is offline: fictional fixture records are shown for interface testing, and live Grok requests are disabled. No real polling or model output is used.":"Grok analyzes only approved, licence-cleared polling records for the selected 2028 election. It distinguishes reported results from interpretation and links its evidence. It does not invent missing polls or forecast results."}</p>
          </div>
          <span style={{fontSize:9,color:analystEnabled?C.green:C.gold,border:"1px solid "+(analystEnabled?"rgba(121,185,155,.35)":"rgba(227,180,91,.3)"),borderRadius:20,padding:"6px 9px",whiteSpace:"nowrap"}}>{SYNTHETIC_MODE?"SYNTHETIC · LIVE GROK OFF":analystEnabled?"EVIDENCE AVAILABLE":"AWAITING VERIFIED POLLS"}</span>
        </div>
        <form onSubmit={submitAnalystQuestion} style={{display:"grid",gap:10,marginTop:15}}>
          <label htmlFor="grok-analyst-question" className="ec-muted" style={{fontSize:10,fontWeight:650}}>Your question about the {selected.label} race</label>
          <textarea id="grok-analyst-question" value={analystQuestion} onChange={event=>setAnalystQuestion(event.target.value)} maxLength={600} minLength={8} rows={3} placeholder="Example: What do the latest approved polls show, and how comparable are their methods?" disabled={!analystEnabled||analystStatus==="loading"} style={{width:"100%",resize:"vertical",border:"1px solid "+C.line,borderRadius:10,background:C.panel,color:C.ink,padding:12,font:"12px/1.6 Inter,system-ui,sans-serif"}}/>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"}}>
            <span className="ec-muted" style={{fontSize:10}}>{SYNTHETIC_MODE?"Fictional fixtures loaded · live Grok calls disabled":analystEnabled?publicPolls.length+" approved public poll record(s) loaded":!API_BASE?"Polling API is not configured.":pollLoad==="loading"?"Checking approved poll records…":pollLoad==="error"?"Polling API could not be reached.":"The analyst activates when approved 2028 polls are available."}</span>
            <button type="submit" disabled={!analystEnabled||analystStatus==="loading"||analystQuestion.trim().length<8} style={{border:"1px solid rgba(227,180,91,.45)",borderRadius:9,padding:"10px 15px",background:analystEnabled?"rgba(227,180,91,.12)":C.panel2,color:analystEnabled?C.gold:C.faint,fontWeight:650,fontSize:11,cursor:analystEnabled?"pointer":"not-allowed",opacity:analystStatus==="loading"?.7:1}}>{analystStatus==="loading"?"Grok is analyzing…":"Analyze with Grok"}</button>
          </div>
        </form>
        {analystError&&<div role="alert" style={{marginTop:12,padding:11,borderRadius:9,border:"1px solid rgba(227,130,110,.3)",color:"#E9A394",fontSize:11}}>{analystError}</div>}
        {analystResult&&<div style={{marginTop:16,padding:15,border:"1px solid "+C.line,borderRadius:11,background:C.panel}}>
          <div style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap",marginBottom:10}}><span className="ec-eyebrow">Grok analysis · {analystResult.model}</span><span className="ec-muted" style={{fontSize:9}}>Evidence set: {analystResult.pollCount} polls</span></div>
          <div style={{whiteSpace:"pre-wrap",fontSize:12,lineHeight:1.75,color:C.ink}}>{renderAnalystAnswer(analystResult.answer, analystResult.evidence)}</div>
          {analystResult.citationAudit?.hasUnverifiedCitations&&<div role="alert" style={{marginTop:10,padding:10,border:"1px solid rgba(227,130,110,.35)",borderRadius:8,color:"#E9A394",fontSize:10,lineHeight:1.5}}>Citation check: Grok referenced poll ID(s) not present in the supplied evidence: {analystResult.citationAudit.invalidPollIds.join(", ")}. Treat those references as unverified.</div>}
          {analystResult.citationAudit&&!analystResult.citationAudit.hasUnverifiedCitations&&<div style={{marginTop:10,color:C.green,fontSize:10}}>Citation check passed · {analystResult.citationAudit.validPollIds.length} verified poll ID reference(s) matched the supplied evidence.</div>}
          {analystResult.claimCitationAudit?.hasUncitedClaims&&<div role="alert" style={{marginTop:10,padding:10,border:"1px solid rgba(227,180,91,.4)",borderRadius:8,color:C.gold,fontSize:10,lineHeight:1.55}}>
            Claim citation coverage: {analystResult.claimCitationAudit.coveragePercent}% ({analystResult.claimCitationAudit.citedSentences}/{analystResult.claimCitationAudit.checkedSentences} checked sentences). Some sentences lack a matching poll citation. Review before relying on these claims.
            <ul style={{margin:"7px 0 0",paddingLeft:17}}>{analystResult.claimCitationAudit.uncitedSentences.slice(0,2).map((sentence,index)=><li key={index}>{sentence}</li>)}</ul>
          </div>}
          {analystResult.claimCitationAudit&&!analystResult.claimCitationAudit.hasUncitedClaims&&<div style={{marginTop:8,color:C.green,fontSize:10}}>Claim citation coverage: 100% of checked sentences include a supplied poll reference. This checks citation presence, not whether the source proves the claim.</div>}
          {analystResult.humanReview&&<div style={{marginTop:10,padding:10,border:"1px solid rgba(117,169,216,.35)",borderRadius:8,color:C.blue,fontSize:10,lineHeight:1.55}}>
            {analystResult.humanReview.queuedClaimCount>0
              ? analystResult.humanReview.queuedClaimCount+" claim(s) added to the private human-review queue. This AI briefing is not human-approved and is not publishable."
              : "No long-form claims were detected for the human-review queue. This AI briefing is still not human-approved or publishable."}
            <div style={{color:C.faint,fontSize:9,marginTop:4}}>Review reference: {analystResult.humanReview.analysisId}</div>
          </div>}
          <div style={{borderTop:"1px solid "+C.line,marginTop:13,paddingTop:10}}>
            <div className="ec-eyebrow" style={{marginBottom:7}}>Evidence supplied to Grok</div>
            {analystResult.evidence.map(item=><a key={item.pollId} className="ec-source" href={item.sourceUrl} target="_blank" rel="noreferrer" style={{display:"block",fontSize:10,padding:"5px 0"}}>{item.pollsterName} · {item.pollId} ↗</a>)}
          </div>
          <p className="ec-muted" style={{fontSize:9,lineHeight:1.5,margin:"12px 0 0"}}>AI-generated analysis, not an official forecast or election result. Verify the linked poll releases before relying on a conclusion.</p>
        </div>}
      </section>
      <DataReadiness />
      <section className="ec-card" style={{padding:20,marginBottom:14}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}>
          <div><div className="ec-eyebrow">The verification desk</div><h2 style={{fontFamily:"Georgia,serif",fontWeight:500,fontSize:23,margin:"7px 0 4px"}}>From source to published poll.</h2><p className="ec-muted" style={{fontSize:12,lineHeight:1.6,margin:0,maxWidth:650}}>A poll is published only after its original release, election cycle, race, field dates and reported figures can be checked. Aggregator feeds help us discover records; they do not automatically make a record publishable.</p></div>
          <a className="ec-source" href="https://aapor.org/standards-and-ethics/" target="_blank" rel="noreferrer" style={{fontSize:11}}>AAPOR methodology standard ↗</a>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:10,marginTop:17}} className="ec-metrics">
          {[["01 · DISCOVER","Find candidate records","Public feeds and pollster releases"],["02 · VERIFY","Check the original poll","Pollster, sponsor, dates and methodology"],["03 · PUBLISH","Keep a full audit trail","Corrections, attribution and cycle checks"]].map(([step,title,detail])=><div key={step} style={{padding:14,border:"1px solid "+C.line,borderRadius:11,background:C.panel}}><div className="ec-eyebrow">{step}</div><div style={{fontSize:13,fontWeight:650,marginTop:8}}>{title}</div><div className="ec-muted" style={{fontSize:11,lineHeight:1.5,marginTop:5}}>{detail}</div></div>)}
        </div>
        <div style={{display:"flex",gap:10,alignItems:"flex-start",padding:"12px 13px",marginTop:13,border:"1px solid rgba(227,180,91,.28)",borderRadius:10,background:"rgba(227,180,91,.06)"}}>
          <span style={{color:C.gold,fontSize:15}}>!</span><div><div style={{fontSize:12,fontWeight:650}}>ElectionsUSA: discovery only, not an automatic import</div><div className="ec-muted" style={{fontSize:11,lineHeight:1.55,marginTop:3}}>The inspected 2028 feed includes Wikipedia-attributed rows. We will not treat its averages or every listed record as verified polling. Original poll releases and reuse terms must be checked before publication.</div></div>
        </div>
      </section>
      <section className="ec-content" style={{display:"grid",gridTemplateColumns:"minmax(0,1.55fr) minmax(280px,.85fr)",gap:14}}>
        <div className="ec-card" style={{minHeight:365,padding:22,position:"relative",overflow:"hidden"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12}}>
            <div><div className="ec-eyebrow">{selected.short} · 2028</div><h2 style={{fontFamily:"Georgia,serif",fontWeight:500,fontSize:25,margin:"7px 0 4px"}}>{selected.label} overview</h2><div className="ec-muted" style={{fontSize:12}}>{selected.note}</div></div>
            <span style={{border:"1px solid "+C.line,borderRadius:30,padding:"6px 9px",color:C.gold,fontSize:10,whiteSpace:"nowrap"}}>SETUP PHASE</span>
          </div>
          <div style={{height:1,background:C.line,margin:"19px 0"}}/>
          <div style={{minHeight:190,display:"grid",placeItems:"center",textAlign:"center",padding:20,border:"1px dashed rgba(145,160,183,.28)",borderRadius:12,background:"radial-gradient(ellipse at center,rgba(71,112,159,.10),transparent 68%)"}}>
            <div><div style={{width:46,height:46,margin:"0 auto 13px",borderRadius:14,display:"grid",placeItems:"center",background:C.panel2,color:C.gold,fontSize:21}}>⌖</div>
              <div style={{fontSize:14,fontWeight:650}}>Verified race map in preparation</div>
              <p style={{maxWidth:410,color:C.muted,fontSize:12,lineHeight:1.65,margin:"7px auto 0"}}>{office==="house"?"The 2026 Census geography is for the 120th Congress (CD120), not the 2028 House. District boundaries will be added only after the appropriate 121st Congress geography and state plans are confirmed.":office==="senate"?"34 expected regular Class III seats are identified. Each state’s 2028 contest, primary calendar and ballot certification still require confirmation; special elections are tracked separately.":"National and state polling views will appear when qualifying public polls are available."}</p>
            </div>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",gap:10,marginTop:14,color:C.faint,fontSize:10}}><span>Geography: {election.geography==="congressional_district"?"Congressional district":"State + national"}</span><span>Election day: {election.electionDay}</span></div>
        </div>
        <aside style={{display:"flex",flexDirection:"column",gap:14}}>
          <div className="ec-card" style={{padding:19}}><div className="ec-eyebrow">Data integrity</div><h3 style={{fontSize:16,margin:"8px 0 12px"}}>No numbers without sources.</h3>
            {["Source-linked|Every poll must link to its original release.","Methodology visible|Field dates, sample and population shown when published.","Historical data separated|2026 results won't be mixed into 2028 polling.","AI disclosed|Synthetic or modelled responses are never presented as human polling."].map((v)=><div key={v} style={{display:"flex",gap:9,alignItems:"flex-start",padding:"10px 0",borderTop:"1px solid "+C.line}}><span style={{color:C.green}}>✓</span><div><div style={{fontSize:12,fontWeight:600}}>{v.split("|")[0]}</div><div className="ec-muted" style={{fontSize:11,marginTop:3}}>{v.split("|")[1]}</div></div></div>)}
          </div>
          <div className="ec-card" style={{padding:19}}><div className="ec-eyebrow">Reference data</div><h3 style={{fontSize:16,margin:"8px 0 7px"}}>Official sources</h3><p className="ec-muted" style={{fontSize:11,lineHeight:1.55,margin:"0 0 10px"}}>Primary references for committees, geography and ballot information.</p>
            {sources.map(source=><a key={source.name} className="ec-source" href={source.url} target="_blank" rel="noreferrer" style={{display:"block",padding:"9px 0",borderTop:"1px solid "+C.line}}><div style={{fontSize:12,fontWeight:650}}>{source.name} ↗</div><div className="ec-muted" style={{fontSize:10,marginTop:3}}>{source.detail}</div></a>)}
          </div>
        </aside>
      </section>
      {office==="president" && <section className="ec-card" style={{padding:20,marginTop:14}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12,flexWrap:"wrap"}}>
          <div><div className="ec-eyebrow">Party nominating calendar · DNC approved</div><h2 style={{fontFamily:"Georgia,serif",fontWeight:500,fontSize:23,margin:"7px 0 5px"}}>Democratic early window.</h2><p className="ec-muted" style={{fontSize:11,lineHeight:1.6,margin:0,maxWidth:650}}>A separate party calendar approved by the full DNC on August 15, 2026. These are Democratic nominating-contest dates, not state-certified election dates and not Republican primary dates.</p></div>
          <span style={{fontSize:9,color:C.blue,border:"1px solid rgba(117,169,216,.3)",borderRadius:20,padding:"6px 9px",whiteSpace:"nowrap"}}>6 DNC-APPROVED CONTESTS</span>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:9,marginTop:15}} className="ec-primary-grid">
          {DEMOCRATIC_EARLY_WINDOW_2028.map(contest=><article key={contest.abbreviation} style={{padding:13,border:"1px solid "+C.line,borderRadius:10,background:C.panel,minWidth:0}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}><span style={{fontSize:12,fontWeight:650}}>{contest.sequence}. {contest.state}</span><span style={{fontSize:9,color:C.blue}}>DNC APPROVED</span></div>
            <div style={{fontFamily:"Georgia,serif",fontSize:22,marginTop:8,color:C.ink}}>{new Date(contest.date+"T12:00:00Z").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"})}</div>
            <div className="ec-muted" style={{fontSize:10,lineHeight:1.5,marginTop:7}}>{contest.notes}</div>
            <a className="ec-source" href={contest.sourceUrl} target="_blank" rel="noreferrer" style={{display:"inline-block",fontSize:10,marginTop:9}}>Official DNC approval ↗</a>
          </article>)}
        </div>
        <div style={{borderTop:"1px solid "+C.line,marginTop:15,paddingTop:14}}>
          <div className="ec-eyebrow">State-law implementation · six early states</div>
          <div className="ec-muted" style={{fontSize:10,lineHeight:1.5,marginTop:5}}>The DNC date and the state-administered primary are not necessarily the same event. These checks show the current legal position, not final state-party certification.</div>
          <div style={{display:"grid",gap:7,marginTop:10}}>
            {DEMOCRATIC_STATE_IMPLEMENTATION_2028.map(state=><div key={state.abbreviation} style={{display:"grid",gridTemplateColumns:"minmax(110px,.7fr) minmax(0,2fr) auto",gap:10,alignItems:"center",padding:"9px 10px",border:"1px solid "+C.line,borderRadius:9,background:C.panel}}>
              <div><div style={{fontSize:11,fontWeight:650}}>{state.state}</div><div className="ec-muted" style={{fontSize:9,marginTop:3}}>DNC {new Date(state.dncApprovedDate+"T12:00:00Z").toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"})}</div></div>
              <div className="ec-muted" style={{fontSize:10,lineHeight:1.45}}>{state.currentStateLawSummary}</div>
              <span style={{fontSize:8,color:state.status==="state_law_date_matches_party_date"?C.green:C.gold,whiteSpace:"nowrap",border:"1px solid "+(state.status==="state_law_date_matches_party_date"?"rgba(121,185,155,.25)":"rgba(227,180,91,.25)"),borderRadius:20,padding:"5px 7px"}}>{state.status==="state_law_date_matches_party_date"?"DATE MATCH":state.status==="state_law_may_force_earlier_date"?"DATE CONFLICT":state.status==="state_law_date_differs_party_process_required"?"METHOD REQUIRED":state.status==="party_may_choose_primary_or_alternative_method"?"PARTY CHOICE":"PARTY PROCESS"}</span>
            </div>)}
          </div>
          <div className="ec-muted" style={{fontSize:9,lineHeight:1.5,marginTop:9}}>All six implementation records are non-publishable pending final DNC-approved state plans and election-office notices.</div>
        </div>
        <div className="ec-muted" style={{fontSize:10,lineHeight:1.55,marginTop:12}}>State election-office calendars and party implementation are checked separately. No DNC party date is automatically treated as a state-administered primary.</div>
      </section>}
      {office==="president" && <section className="ec-card" style={{padding:20,marginTop:14}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12,flexWrap:"wrap"}}>
          <div><div className="ec-eyebrow">Party nominating calendar · RNC framework</div><h2 style={{fontFamily:"Georgia,serif",fontWeight:500,fontSize:23,margin:"7px 0 5px"}}>Republican early-state order.</h2><p className="ec-muted" style={{fontSize:11,lineHeight:1.6,margin:0,maxWidth:650}}>The RNC approved the sequence on September 10, 2026. Exact 2028 contest dates have not been announced in the cited source and are intentionally not estimated.</p></div>
          <span style={{fontSize:9,color:C.blue,border:"1px solid rgba(117,169,216,.3)",borderRadius:20,padding:"6px 9px",whiteSpace:"nowrap"}}>ORDER APPROVED · DATES TBD</span>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:9,marginTop:15}} className="ec-primary-grid">
          {REPUBLICAN_EARLY_WINDOW_2028.map(state=><article key={state.abbreviation} style={{padding:13,border:"1px solid "+C.line,borderRadius:10,background:C.panel,minWidth:0}}>
            <div style={{fontSize:9,color:C.blue}}>SEQUENCE {state.sequence}</div>
            <div style={{fontSize:13,fontWeight:650,marginTop:6}}>{state.state}</div>
            <div style={{fontFamily:"Georgia,serif",fontSize:18,marginTop:8,color:C.ink}}>Date TBD</div>
            <div className="ec-muted" style={{fontSize:10,lineHeight:1.5,marginTop:6}}>Earliest under current Rule 16: Jan 1, 2028</div>
          </article>)}
        </div>
        <div className="ec-muted" style={{fontSize:10,lineHeight:1.6,marginTop:12}}>Current Rule 16: other states may not hold delegate processes before March 1; processes before March 15 must use proportional allocation. State-party delegate rules are due to the RNC by October 1, 2027. These are current 2024-convention rules and must be rechecked for amendments.</div>
        <div style={{display:"flex",gap:14,flexWrap:"wrap",fontSize:10,marginTop:9}}><a className="ec-source" href={REPUBLICAN_EARLY_WINDOW_2028[0].orderSourceUrl} target="_blank" rel="noreferrer">Iowa GOP announcement ↗</a><a className="ec-source" href={REPUBLICAN_RULE_16_2028_FRAMEWORK.sourceUrl} target="_blank" rel="noreferrer">RNC Rule 16 ↗</a></div>
      </section>}
      {office==="president" && <section className="ec-card" style={{padding:20,marginTop:14}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12,flexWrap:"wrap"}}>
          <div><div className="ec-eyebrow">Official election calendar · partial</div><h2 style={{fontFamily:"Georgia,serif",fontWeight:500,fontSize:23,margin:"7px 0 5px"}}>Presidential primaries already on the calendar.</h2><p className="ec-muted" style={{fontSize:11,lineHeight:1.6,margin:0,maxWidth:650}}>A verified subset of dates published by state election authorities. This is not a complete national calendar; states not shown remain unverified, not unscheduled.</p></div>
          <span style={{fontSize:9,color:C.gold,border:"1px solid rgba(227,180,91,.3)",borderRadius:20,padding:"6px 9px",whiteSpace:"nowrap"}}>{PRESIDENTIAL_PRIMARY_CALENDAR.length} VERIFIED STATE PAGES</span>
        </div>
        <div className="ec-primary-grid" style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:9,marginTop:15}}>
          {PRESIDENTIAL_PRIMARY_CALENDAR.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.jurisdiction.localeCompare(b.jurisdiction)).map(primary=><article key={primary.abbreviation} style={{padding:13,border:"1px solid "+C.line,borderRadius:10,background:C.panel,minWidth:0}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
              <span style={{fontSize:12,fontWeight:650}}>{primary.jurisdiction}</span>
              <span style={{fontSize:9,color:primary.verification!=="official_date_published"?C.gold:C.green,whiteSpace:"nowrap"}}>{primary.verification==="official_date_published_subject_to_change"?"SUBJECT TO CHANGE":primary.verification==="official_statutory_date_conditional"?"PARTY CONTEST CONDITIONAL":"OFFICIAL DATE"}</span>
            </div>
            <div style={{fontFamily:"Georgia,serif",fontSize:23,marginTop:8,color:C.ink}}>{new Date(primary.date+"T12:00:00Z").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"})}</div>
            <div className="ec-muted" style={{fontSize:10,lineHeight:1.45,marginTop:3}}>{primary.primaryType}</div>
            <div className="ec-muted" style={{fontSize:10,lineHeight:1.5,marginTop:7}}>{primary.notes}</div>
            <a className="ec-source" href={primary.sourceUrl} target="_blank" rel="noreferrer" style={{display:"inline-block",fontSize:10,marginTop:9}}>Official state source ↗</a>
          </article>)}
        </div>
        <style>{'@media(max-width:600px){.ec-primary-grid{grid-template-columns:1fr!important}}'}</style>
        <div className="ec-muted" style={{fontSize:10,lineHeight:1.55,marginTop:12}}>All dates remain non-publishable pending editorial recheck. Texas lists March 7, 2028 but explicitly warns that the date may change in the 2027 legislative session.</div>
      </section>}
      <section className="ec-card" style={{padding:20,marginTop:14}}>
        <div className="ec-eyebrow">Verified public polling</div>
        <h2 style={{fontFamily:"Georgia,serif",fontWeight:500,fontSize:23,margin:"7px 0 5px"}}>Published poll records</h2>
        <p className="ec-muted" style={{fontSize:12,lineHeight:1.6,margin:"0 0 14px"}}>Records are fetched from the public API across all geographies for the selected 2028 race. Only approved, reuse-cleared records are returned.</p>
        {pollLoad==="loading" ? <div className="ec-muted" style={{fontSize:12}}>Checking the public polling record…</div> : null}
        {pollLoad==="unconfigured" ? <div className="ec-muted" style={{fontSize:12}}>Polling API not connected. Set VITE_POLLING_API_BASE at build time to enable verified records.</div> : null}
        {pollLoad==="error" ? <div style={{fontSize:12,color:"#E3B45B"}}>Public polling data temporarily unavailable: {pollError}. Data is not assumed to be zero.</div> : null}
        {pollLoad==="ready" && publicPolls.length===0 ? <div className="ec-muted" style={{fontSize:12}}>No approved 2028 poll records are currently available for this race.</div> : null}
        {pollLoad==="ready" && publicPolls.length>0 ? <div style={{display:"grid",gap:10}}>
          <div style={{fontSize:11,color:SYNTHETIC_MODE?C.gold:C.green}}>{SYNTHETIC_MODE?"SYNTHETIC FIXTURES · NOT REAL POLLING":publicPolls.length+" approved records · all geographies"}</div>
          {publicPolls.map(poll=><article key={poll.pollId} style={{padding:14,border:"1px solid "+C.line,borderRadius:11,background:C.panel}}>
            <div style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap"}}><b style={{fontSize:13}}>{poll.pollsterName}{poll.sponsor ? " · sponsored by "+poll.sponsor : ""}</b><span style={{fontSize:10,color:SYNTHETIC_MODE?C.gold:C.green}}>{SYNTHETIC_MODE?"SYNTHETIC FIXTURE · NOT A REAL POLL":"APPROVED · "+poll.provenance.license}</span></div>
            <div className="ec-muted" style={{fontSize:11,marginTop:5}}>{poll.race.geographicId || "National"} · {poll.fieldStart || "Field dates undisclosed"}{poll.fieldEnd && poll.fieldEnd!==poll.fieldStart ? " – "+poll.fieldEnd : ""} · {poll.sampleSize!==null ? "n="+poll.sampleSize.toLocaleString() : "Sample not disclosed"} · {poll.population}</div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:10}}>{poll.candidates.map(candidate=><span key={candidate.name} style={{fontSize:11,padding:"6px 9px",borderRadius:7,background:C.panel2}}>{candidate.name}: <b>{candidate.share}%</b></span>)}</div>
            {poll.methodologyNote ? <p className="ec-muted" style={{fontSize:11,lineHeight:1.5,margin:"9px 0 0"}}>{poll.methodologyNote}</p> : null}
            <div className="ec-muted" style={{fontSize:10,lineHeight:1.55,marginTop:8}}>Method: {poll.methodologyDisclosure.sampleMethod || "not disclosed"} · Human responses: {poll.methodologyDisclosure.humanResponseCount ?? "not disclosed"} · AI use: {poll.methodologyDisclosure.aiUsed===null?"not disclosed":poll.methodologyDisclosure.aiUsed?"disclosed":"not reported"}</div>
            <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:10,fontSize:10}}><a className="ec-source" href={poll.originalSourceUrl} target="_blank" rel="noreferrer">Original poll release ↗</a><a className="ec-source" href={poll.recordSourceUrl} target="_blank" rel="noreferrer">Data record ↗</a>{SYNTHETIC_MODE ? <span className="ec-muted">Fictional fixture · no real rights claim</span> : poll.provenance.rightsEvidencePublicUrl ? <a className="ec-source" href={poll.provenance.rightsEvidencePublicUrl} target="_blank" rel="noreferrer">Public licence evidence ↗</a> : <span className="ec-muted">Rights evidence checked by reviewers</span>}</div>
            <div className="ec-muted" style={{fontSize:9,lineHeight:1.5,marginTop:6}}>Verified use scopes: {poll.provenance.rightsScope.join(", ") || "not disclosed"}</div>
          </article>)}
        </div> : null}
      </section>
      <section className="ec-card" style={{padding:20,marginTop:14}}>
        <div className="ec-eyebrow">Public record standard</div>
        <h2 style={{fontFamily:"Georgia,serif",fontWeight:500,fontSize:23,margin:"7px 0 5px"}}>Every published poll carries its evidence.</h2>
        <p className="ec-muted" style={{fontSize:12,lineHeight:1.65,margin:"0 0 15px",maxWidth:760}}>The public record is designed to show the original pollster release alongside the data, with methodology disclosures and reuse terms. A field that the pollster has not disclosed stays marked as not disclosed; it is never guessed.</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:10}} className="ec-metrics">
          {[
            ["SOURCE & ATTRIBUTION","Original release · sponsor · source link","Visitors can trace a number back to its publisher."],
            ["FIELDWORK & SAMPLE","Dates · sample size · population · margin of error","Only values stated in the source are displayed."],
            ["METHOD & AI DISCLOSURE","Sample frame · human response count · AI use","AI-generated responses are never passed off as human polling."],
            ["WEIGHTING & LIMITATIONS","Weighting notes · data quality · limitations","Important caveats remain attached to the record."],
            ["REUSE & REVIEW","Licence · source grade · review status","Only approved, reuse-cleared records enter public views."],
            ["CORRECTIONS","Superseded record reference","Corrections preserve lineage instead of silently overwriting history."]
          ].map(([label,title,detail])=><div key={label} style={{padding:13,border:"1px solid "+C.line,borderRadius:11,background:C.panel}}>
            <div className="ec-eyebrow">{label}</div><div style={{fontSize:12,fontWeight:650,marginTop:8}}>{title}</div><div className="ec-muted" style={{fontSize:11,lineHeight:1.55,marginTop:5}}>{detail}</div>
          </div>)}
        </div>
        <div style={{fontSize:10,color:C.faint,marginTop:12}}>No live 2028 poll records are connected to this screen yet. This panel describes the publication standard, not current poll results.</div>
      </section>
      <footer style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10,borderTop:"1px solid "+C.line,marginTop:25,paddingTop:17,color:C.faint,fontSize:10}}>
        <span>U.S. Election Center · 2028 cycle</span><button onClick={()=>setShowNotes(v=>!v)} style={{background:"none",border:0,color:C.blue,cursor:"pointer",padding:4}}>{showNotes?"Hide":"View"} data notes</button><span>2026 cycle retained separately as historical data</span>
      </footer>
      {showNotes&&<div className="ec-card" style={{padding:16,marginTop:12,color:C.muted,fontSize:11,lineHeight:1.7}}>2028 race rosters, candidate lists, district boundaries, primary calendars, polling averages and forecasts remain unpublished or unverified in this build. Missing information is intentionally not estimated. The FEC committee register is not a complete ballot list. House district geometry must be checked against the legally applicable 121st Congress boundaries before use.</div>}
    </div>
  </div>;
}
function Metric({label,value,detail}:{label:string;value:string;detail:string}) {
  return <div className="ec-card" style={{padding:"16px 18px"}}><div style={{color:C.muted,font:"10px ui-monospace,monospace",letterSpacing:1.1,textTransform:"uppercase"}}>{label}</div><div style={{fontFamily:"Georgia,serif",fontSize:27,marginTop:8,color:C.ink}}>{value}</div><div style={{color:C.muted,fontSize:10,marginTop:4}}>{detail}</div></div>;
}


const READINESS_OFFICES: Array<{ id: string; label: string; description: string }> = [
  { id: "president_2028", label: "President", description: "National and state-level election evidence" },
  { id: "senate_2028", label: "U.S. Senate", description: "Regular and special state contests" },
  { id: "house_2028", label: "U.S. House", description: "121st Congress district geography and contests" },
];

const READINESS_STATUS: Record<string, { label: string; color: string; background: string }> = {
  authority_identified: { label: "Authority identified", color: C.blue, background: "rgba(117,169,216,.10)" },
  cycle_data_pending: { label: "2028 data pending", color: C.gold, background: "rgba(227,180,91,.10)" },
  awaiting_official_release: { label: "Awaiting official release", color: C.gold, background: "rgba(227,180,91,.10)" },
};

function DataReadiness() {
  return <section className="ec-card" aria-labelledby="data-readiness-heading" style={{padding:20,marginBottom:14}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:14,flexWrap:"wrap"}}>
      <div>
        <div className="ec-eyebrow">Data readiness · 2028 cycle</div>
        <h2 id="data-readiness-heading" style={{fontFamily:"Georgia,serif",fontWeight:500,fontSize:25,margin:"7px 0 5px"}}>What is verified — and what is still missing.</h2>
        <p className="ec-muted" style={{fontSize:12,lineHeight:1.65,margin:0,maxWidth:720}}>This register tracks the official authorities identified and the cycle-specific evidence still required before anything can be published. An authority link is not proof that its 2028 data has already been released or verified.</p>
      </div>
      <span style={{border:"1px solid rgba(227,180,91,.35)",borderRadius:30,padding:"7px 10px",color:C.gold,fontSize:10,whiteSpace:"nowrap"}}>PUBLICATION GATES CLOSED</span>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:11,marginTop:17}} className="ec-readiness-grid">
      {READINESS_OFFICES.map(office => {
        const items = ELECTION_2028_READINESS.filter(item => item.electionId === office.id);
        const authorityNames = Array.from(new Set(items.flatMap(item => item.authorities.map(authority => authority.name))));
        const reviewedDates = items.map(item => item.reviewedAt).sort();
        const latestReview = reviewedDates[reviewedDates.length - 1];
        const pendingCount = items.filter(item => item.status !== "authority_identified").length;
        return <article key={office.id} style={{border:"1px solid "+C.line,borderRadius:12,background:C.panel,padding:14,minWidth:0}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
            <div><div className="ec-eyebrow">{office.id.replace("_2028","").toUpperCase()} · 2028</div><h3 style={{fontSize:15,margin:"7px 0 3px"}}>{office.label}</h3><div className="ec-muted" style={{fontSize:10,lineHeight:1.45}}>{office.description}</div></div>
            <span style={{fontSize:9,color:C.gold,border:"1px solid rgba(227,180,91,.28)",borderRadius:20,padding:"5px 7px",whiteSpace:"nowrap"}}>BLOCKED</span>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginTop:13}}>
            <div style={{background:C.panel2,borderRadius:8,padding:9}}><div className="ec-muted" style={{fontSize:9}}>Evidence gates</div><div style={{fontFamily:"Georgia,serif",fontSize:21,marginTop:3}}>{items.length}</div></div>
            <div style={{background:C.panel2,borderRadius:8,padding:9}}><div className="ec-muted" style={{fontSize:9}}>Pending gates</div><div style={{fontFamily:"Georgia,serif",fontSize:21,marginTop:3,color:C.gold}}>{pendingCount}</div></div>
          </div>
          <div style={{fontSize:10,color:C.muted,lineHeight:1.5,marginTop:10}}>Authorities identified: <b style={{color:C.ink}}>{authorityNames.length}</b> · Registry reviewed: <b style={{color:C.ink}}>{latestReview ? new Date(latestReview+"T12:00:00Z").toLocaleDateString("en-US",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}) : "Not reviewed"}</b></div>
          <div style={{borderTop:"1px solid "+C.line,marginTop:11,paddingTop:9}}>
            {items.map(item => <ReadinessGate key={item.id} item={item} />)}
          </div>
        </article>;
      })}
    </div>
    <div style={{display:"flex",gap:9,alignItems:"flex-start",marginTop:13,padding:"11px 12px",borderRadius:9,border:"1px solid "+C.line,background:"rgba(145,160,183,.045)"}}>
      <span style={{color:C.blue,fontSize:14}}>i</span>
      <p className="ec-muted" style={{fontSize:10,lineHeight:1.6,margin:0}}>“Registry reviewed” is the date this checklist was last reviewed, not a live check of every linked website. Source release dates and retrieval timestamps will be recorded separately when real source adapters are connected. None of these gates can approve publication by itself.</p>
    </div>
    <style>{`@media(max-width:900px){.ec-readiness-grid{grid-template-columns:1fr!important}}`}</style>
  </section>;
}

function ReadinessGate({item}:{item:ElectionReadinessItem}) {
  const status = READINESS_STATUS[item.status] ?? READINESS_STATUS.cycle_data_pending;
  return <details style={{borderBottom:"1px solid "+C.line,padding:"9px 0"}}>
    <summary style={{cursor:"pointer",listStyle:"none",display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
      <span style={{fontSize:11,fontWeight:650,color:C.ink,lineHeight:1.4}}>{item.area.replace(/_/g," ")}</span>
      <span style={{fontSize:9,color:status.color,background:status.background,borderRadius:20,padding:"5px 7px",whiteSpace:"nowrap"}}>{status.label}</span>
    </summary>
    <p className="ec-muted" style={{fontSize:10,lineHeight:1.55,margin:"8px 0"}}>{item.note}</p>
    <div style={{fontSize:9,color:C.faint,textTransform:"uppercase",letterSpacing:1,marginBottom:5}}>Required evidence</div>
    <ul style={{paddingLeft:16,margin:"0 0 9px",color:C.muted,fontSize:10,lineHeight:1.55}}>{item.requiredEvidence.map(evidence=><li key={evidence} style={{marginBottom:3}}>{evidence}</li>)}</ul>
    <div style={{fontSize:9,color:C.faint,textTransform:"uppercase",letterSpacing:1,marginBottom:5}}>Official authorities / references</div>
    <div style={{display:"grid",gap:6}}>{item.authorities.map(authority=><a key={authority.name+authority.url} href={authority.url} target="_blank" rel="noreferrer" className="ec-source" style={{fontSize:10,lineHeight:1.45}}>{authority.name} ↗<span className="ec-muted" style={{display:"block",fontSize:9}}>{authority.role}</span></a>)}</div>
  </details>;
}
