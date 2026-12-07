import React, { useMemo, useRef, useState } from "react";
import { US_STATE_SHAPES } from "./us-state-paths";
import type { PublicPoll } from "./public-poll";
import { SENATE_2028_EXPECTED_REGULAR_CONTESTS } from "../../config/senate-2028-regular-contests";

type Office = "president" | "senate" | "house";
const ABBR: Record<string,string> = {
"01":"AL","02":"AK","04":"AZ","05":"AR","06":"CA","08":"CO","09":"CT","10":"DE","11":"DC","12":"FL","13":"GA","15":"HI","16":"ID","17":"IL","18":"IN","19":"IA","20":"KS","21":"KY","22":"LA","23":"ME","24":"MD","25":"MA","26":"MI","27":"MN","28":"MS","29":"MO","30":"MT","31":"NE","32":"NV","33":"NH","34":"NJ","35":"NM","36":"NY","37":"NC","38":"ND","39":"OH","40":"OK","41":"OR","42":"PA","44":"RI","45":"SC","46":"SD","47":"TN","48":"TX","49":"UT","50":"VT","51":"VA","53":"WA","54":"WV","55":"WI","56":"WY"
};
const COLORS={base:"#17263B",hover:"#263B56",selected:"#D9A94F",stroke:"#40516A",ink:"#F1F4F8",muted:"#91A0B7",gold:"#E3B45B",blue:"#75A9D8"};
export default function USStateMap({office,polls,synthetic}:{office:Office;polls:PublicPoll[];synthetic:boolean}) {
 const [selectedId,setSelectedId]=useState("04");
 const [zoom,setZoom]=useState(1);
 const [pan,setPan]=useState({x:0,y:0});
 const [hovered,setHovered]=useState("");
 const drag=useRef<{x:number;y:number;panX:number;panY:number}|null>(null);
 const pointers=useRef(new Map<number,{x:number;y:number}>());
 const pinch=useRef<{distance:number;zoom:number}|null>(null);
 const selected=US_STATE_SHAPES.find(s=>s.id===selectedId) ?? US_STATE_SHAPES.find(s=>s.id==="06")!;
 const abbr=ABBR[selected.id] ?? "";
 const senateContest=SENATE_2028_EXPECTED_REGULAR_CONTESTS.find(c=>c.stateAbbreviation===abbr);
 const statePolls=useMemo(()=>polls.filter(p=>{
   const id=(p.race?.geographicId??"").toUpperCase();
   return id===abbr || id.startsWith(abbr+"-");
 }),[polls,abbr]);
 const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
 const zoomBy=(factor:number)=>setZoom(z=>clamp(Number((z*factor).toFixed(2)),1,4));
 function onWheel(e:React.WheelEvent<SVGSVGElement>){e.preventDefault();zoomBy(e.deltaY<0?1.12:0.89);}
 function onPointerDown(e:React.PointerEvent<SVGSVGElement>){
   if((e.target as Element).closest?.("[data-state-path]")) return;
   pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pointers.current.size===2){
     const pts=[...pointers.current.values()];
     pinch.current={distance:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y),zoom};
     drag.current=null;
   } else if(pointers.current.size===1){
     drag.current={x:e.clientX,y:e.clientY,panX:pan.x,panY:pan.y};
   }
   e.currentTarget.setPointerCapture(e.pointerId);
 }
 function onPointerMove(e:React.PointerEvent<SVGSVGElement>){
   if(!pointers.current.has(e.pointerId))return;
   pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pointers.current.size===2 && pinch.current){
     const pts=[...pointers.current.values()];
     const distance=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
     setZoom(clamp(pinch.current.zoom*(distance/(pinch.current.distance||1)),1,4));
   } else if(drag.current && pointers.current.size===1){
     const rect=e.currentTarget.getBoundingClientRect();
     const factor=960/rect.width;
     setPan({x:drag.current.panX+(e.clientX-drag.current.x)*factor,y:drag.current.panY+(e.clientY-drag.current.y)*factor});
   }
 }
 function onPointerUp(e:React.PointerEvent<SVGSVGElement>){
   pointers.current.delete(e.pointerId);
   if(pointers.current.size<2)pinch.current=null;
   if(pointers.current.size===0)drag.current=null;
   try{e.currentTarget.releasePointerCapture(e.pointerId);}catch{}
 }
 const reset=()=>{setZoom(1);setPan({x:0,y:0});};
 const detail=office==="senate"
   ? senateContest ? "Expected regular Class III seat · state confirmation pending" : "No regular Class III seat expected; special elections are tracked separately"
   : office==="house" ? "State selected · 121st Congress district boundaries not yet verified" : "State selected · awaiting verified state-level polling";
 return <div className="usc-map" style={{border:"1px solid #24344B",borderRadius:13,background:"linear-gradient(145deg,#0D192A,#0A1423)",overflow:"hidden"}}>
   <style>{`
    .usc-map button{font:inherit}.usc-map button:focus-visible,.usc-map [data-state-path]:focus-visible{outline:2px solid #E3B45B;outline-offset:3px}
    .usc-map .state-shape{fill:#17263B;stroke:#40516A;stroke-width:1.15;stroke-linejoin:round;vector-effect:non-scaling-stroke;cursor:pointer;transition:fill .14s,stroke .14s}
    .usc-map .state-shape:hover{fill:#263B56;stroke:#91A0B7}
    .usc-map .state-shape.is-selected{fill:#D9A94F;stroke:#F5D99A;stroke-width:1.8}
    .usc-map .map-control{width:34px;height:34px;border:1px solid #34465F;background:#142238;color:#F1F4F8;border-radius:8px;cursor:pointer}
    .usc-map .map-control:hover{border-color:#E3B45B;color:#E3B45B}
    .usc-map .state-pick{border:1px solid #34465F;background:#142238;color:#91A0B7;border-radius:7px;padding:7px 9px;cursor:pointer;font-size:10px}
    .usc-map .state-pick[aria-pressed=true]{border-color:#D9A94F;color:#F5D99A;background:rgba(217,169,79,.12)}
    @media(max-width:620px){.usc-map .map-head{align-items:flex-start!important;flex-direction:column}.usc-map .map-body{grid-template-columns:1fr!important}.usc-map .map-svg-wrap{min-height:250px!important}.usc-map .state-detail{min-height:unset!important}.usc-map .state-shortcuts{grid-template-columns:repeat(8,1fr)!important}}
   `}</style>
   <div className="map-head" style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",padding:"14px 15px",borderBottom:"1px solid #24344B"}}>
     <div><div style={{fontSize:10,letterSpacing:1.4,color:"#E3B45B",fontFamily:"ui-monospace,monospace"}}>INTERACTIVE STATE MAP</div><div style={{fontSize:12,color:"#91A0B7",marginTop:4}}>Select a state to inspect its 2028 election context</div></div>
     <div style={{display:"flex",alignItems:"center",gap:6}}><button className="map-control" aria-label="Zoom out" onClick={()=>zoomBy(.82)}>−</button><button className="map-control" aria-label="Reset map view" onClick={reset} style={{width:48,fontSize:10}}>RESET</button><button className="map-control" aria-label="Zoom in" onClick={()=>zoomBy(1.22)}>+</button></div>
   </div>
   <div className="map-body" style={{display:"grid",gridTemplateColumns:"minmax(0,1fr) 250px",gap:0}}>
     <div className="map-svg-wrap" style={{minWidth:0,minHeight:360,position:"relative",background:"radial-gradient(ellipse at 50% 45%,rgba(65,105,150,.13),transparent 65%)"}}>
       <svg viewBox="0 0 960 600" role="group" aria-label="Interactive map of the 50 U.S. states and District of Columbia. Use arrow keys or select a state." style={{width:"100%",height:"100%",minHeight:300,touchAction:"none",cursor:zoom>1?"grab":"default",display:"block"}} onWheel={onWheel} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
         <g transform={`translate(${pan.x} ${pan.y}) translate(480 300) scale(${zoom}) translate(-480 -300)`}>
           {US_STATE_SHAPES.map(s=><path key={s.id} data-state-path d={s.path} className={"state-shape"+(s.id===selectedId?" is-selected":"")} role="button" tabIndex={0} aria-label={s.name+", "+(ABBR[s.id]??"")} aria-pressed={s.id===selectedId} onClick={()=>setSelectedId(s.id)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setSelectedId(s.id);}if(e.key==="ArrowRight"||e.key==="ArrowDown"){e.preventDefault();const i=US_STATE_SHAPES.findIndex(x=>x.id===s.id);setSelectedId(US_STATE_SHAPES[(i+1)%US_STATE_SHAPES.length].id);}}} onMouseEnter={()=>setHovered(s.id)} onMouseLeave={()=>setHovered("")}><title>{s.name} ({ABBR[s.id]})</title></path>)}
         </g>
       </svg>
       <div style={{position:"absolute",left:12,bottom:10,fontSize:9,color:"#64748B",pointerEvents:"none"}}>Source: Census cartographic boundaries (2017) · Albers USA · Alaska/Hawaii insets not to scale</div>
       {hovered&&<div style={{position:"absolute",top:10,left:12,padding:"6px 9px",border:"1px solid #34465F",borderRadius:7,background:"#101B2D",color:"#F1F4F8",fontSize:10,pointerEvents:"none"}}>{US_STATE_SHAPES.find(s=>s.id===hovered)?.name}</div>}
     </div>
     <aside className="state-detail" aria-live="polite" style={{borderLeft:"1px solid #24344B",padding:16,minHeight:360,background:"rgba(16,27,45,.68)"}}>
       <div style={{fontSize:9,letterSpacing:1.3,color:"#E3B45B",fontFamily:"ui-monospace,monospace"}}>SELECTED STATE</div>
       <div style={{display:"flex",alignItems:"baseline",gap:8,marginTop:8}}><strong style={{fontFamily:"Georgia,serif",fontSize:26,fontWeight:500,color:"#F1F4F8"}}>{selected.name}</strong><span style={{fontSize:11,color:"#91A0B7"}}>{abbr}</span></div>
       <div style={{fontSize:10,color:"#91A0B7",lineHeight:1.55,marginTop:8}}>{detail}</div>
       <div style={{borderTop:"1px solid #24344B",marginTop:15,paddingTop:13}}>
         <div style={{fontSize:9,color:"#64748B",letterSpacing:1.1}}>POLLING RECORDS</div>
         <div style={{fontFamily:"Georgia,serif",fontSize:25,color:"#F1F4F8",marginTop:5}}>{statePolls.length}</div>
         <div style={{fontSize:10,color:"#91A0B7",lineHeight:1.5}}>{synthetic?"fictional demo fixture(s) — not real polling":statePolls.length?"approved record(s) loaded for this state":"No verified state-level polls loaded"}</div>
       </div>
       {office==="senate"&&<div style={{marginTop:14,padding:10,border:"1px solid #34465F",borderRadius:8,background:"#101B2D"}}>
         <div style={{fontSize:9,color:"#E3B45B",letterSpacing:1}}>2028 SENATE CONTEST</div>
         <div style={{fontSize:11,color:"#F1F4F8",marginTop:6}}>{senateContest?"Expected regular seat · Class III":"No expected regular seat"}</div>
         <div style={{fontSize:9,color:"#91A0B7",lineHeight:1.5,marginTop:5}}>{senateContest?"Awaiting state confirmation; candidates, filing rules and ballot access are not yet certified.":"Any special election is tracked separately and is not inferred here."}</div>
       </div>}
       {office==="house"&&<div style={{marginTop:14,padding:10,border:"1px solid #34465F",borderRadius:8,background:"#101B2D",fontSize:9,color:"#91A0B7",lineHeight:1.55}}>District boundaries are not drawn because 121st Congress geography and state plans must be confirmed first.</div>}
       <div style={{marginTop:14,fontSize:9,color:"#64748B",lineHeight:1.55}}>Map colour indicates selection only. No party lean, forecast or election outcome is inferred.</div>
     </aside>
   </div>
   <div style={{padding:"10px 14px 13px",borderTop:"1px solid #24344B"}}>
     <div style={{fontSize:9,color:"#64748B",letterSpacing:1,marginBottom:8}}>QUICK STATE SELECT</div>
     <div className="state-shortcuts" style={{display:"grid",gridTemplateColumns:"repeat(13,1fr)",gap:5}}>
       {US_STATE_SHAPES.map(s=><button key={s.id} className="state-pick" aria-pressed={s.id===selectedId} aria-label={"Select "+s.name} onClick={()=>setSelectedId(s.id)}>{ABBR[s.id]}</button>)}
     </div>
   </div>
 </div>;
}
