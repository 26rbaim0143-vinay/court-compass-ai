/* Court Compass AI. Runs fully in the browser: no login, no cookies, no storage. */
const $ = id => document.getElementById(id);
const el = (tag, props={}, ...kids) => { const n=Object.assign(document.createElement(tag),props); n.append(...kids.filter(k=>k!=null)); return n; };

/* ---------- live date (India time) ---------- */
const istISO = () => new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date());
const nice = iso => new Date(iso+"T00:00:00Z").toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
function showDate(){ $("today").textContent = "Today: " + nice(istISO()); }
showDate(); setInterval(showDate, 60000);

const STATE_NAMES = STATS.states[2024].split("\n").map(l=>l.split("|")[0]).sort();

/* ---------- conversation ---------- */
let A, queue, current, picked;
const STEPS = [
 {id:"state", q:"Namaste! I will ask about your case and then prepare a report.\n\nWhich state or union territory do you belong to?", type:"state"},
 {id:"date", q:"When did the incident happen?", type:"date"},
 {id:"story", q:"Briefly, what happened? (A few sentences. Please leave out names, phone numbers and ID numbers.)"}
];
/* asked after the case type is known */
function caseSteps(types){
 return [{id:"role", q:"What is your role in this matter?", options:["I am the affected person","A family member / witness","I am accused"]}];
}
function statusStep(main){
 return {id:"reg", q:NON_FIR[main]?"What has been done about it so far?":"Has the case been registered with the police?", options:statusOptions(main)};
}
function say(text, who="bot", extra=""){ const m=el("div",{className:`msg ${who} ${extra}`,textContent:text}); $("chat").append(m); $("chat").scrollTop=$("chat").scrollHeight; }

function ask(){
 current = queue.shift(); while(current?.when && !current.when(A.f)) current = queue.shift(); picked = new Set();
 if(!current) return finish();
 say(current.q);
 const chips=$("chips"), input=$("text"); chips.replaceChildren(); input.value=""; input.type="text"; input.placeholder="Type your answer…";
 if(current.type==="state"){
  const s=el("select",{ariaLabel:"State or union territory"}, el("option",{value:"",textContent:"Choose your state / UT…"}), ...STATE_NAMES.map(n=>el("option",{textContent:n})));
  s.onchange=()=>s.value&&answer(s.value); chips.append(s);
 } else if(current.type==="date"){ input.type="date"; input.max=istISO(); input.min="1950-01-01"; }
 else if(current.options){
  current.options.forEach(o=>{ const b=el("button",{type:"button",className:"chip",textContent:o});
   b.onclick=()=>{ if(!current.multi) return answer(o); picked.has(o)?picked.delete(o):picked.add(o); b.classList.toggle("on"); };
   chips.append(b); });
 }
}

$("composer").onsubmit = e => {
 e.preventDefault();
 const t=$("text").value.trim(); let v=t;
 if(current?.multi) v=[...picked, t].filter(Boolean).join(", ");
 if(v) answer(v);
};

function detect(text){
 const t=" "+text.toLowerCase()+" ";
 const hit = k => /^[\x20-\x7e]+$/.test(k) ? new RegExp("\\b"+k.replace(/[-/]/g,"[- ]?")+"(s|ed|ing|ment|ted|ten)?\\b").test(t) : t.includes(k);
 return Object.entries(CASES).map(([id,c])=>[id,c.keys.filter(hit).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
}

function answer(v){
 if(!current) return;
 const step=current;
 if(step.id==="state" && !STATE_NAMES.includes(v)){
  const m=STATE_NAMES.find(n=>n.toLowerCase()===v.toLowerCase());
  if(!m) return say("Please choose your state from the list."); v=m;
 }
 if(step.type==="date" && (v>istISO() || v<"1950-01-01")) return say("Please pick a date that is not in the future.");
 say(step.type==="date"?nice(v):v,"me");
 current=null;

 if(step.id==="story"){
  A.story=v;
  if(/suicid|kill myself|end my life|want to die|आत्महत्या/i.test(v)) say("I'm really sorry you are carrying this. You deserve support right now: call Tele-MANAS 14416 or 112, and if you can, ask someone you trust to stay with you.","bot","alert");
  let found=detect(v);
  if(found.includes("accident")){
   if(!/beat|assault|punch|slap|threat|fight|attack|maar|पीट/i.test(v)) found=found.filter(i=>i!=="hurt");
   if(!/murder|stab|shot|हत्या/i.test(v)) found=found.filter(i=>i!=="murder");
   found=["accident",...found.filter(i=>i!=="accident")];
  }
  A.types=found.length?found:["other"];
  const labels=Object.entries(CASES).map(([id,c])=>c.name);
  queue.unshift({id:"types",multi:true,options:labels,preset:A.types,
   q:`This looks like: ${A.types.map(i=>CASES[i].name).join(", ")}.\nPress Send to accept, or tap the types that fit and then Send.`});
 } else if(step.id==="types"){
  const chosen=Object.keys(CASES).filter(i=>v.includes(CASES[i].name));
  if(chosen.length) A.types=chosen.sort((a,b)=>((A.types.indexOf(a)+1)||99)-((A.types.indexOf(b)+1)||99));
  queue.push(...caseSteps(A.types));
 } else if(step.id==="role"){
  A.role=v; const main=A.types[0];
  queue.push(statusStep(main));
 } else if(step.id==="reg"){
  A.reg=v; const main=A.types[0];
  if(/in court/i.test(v)) queue.push({id:STAGE_Q[0],q:STAGE_Q[1],options:STAGE_Q[2],follow:true});
  queue.push(...followUps(A.types,A.role));
  queue.push({id:"proof", q:"What proofs do you have? Tap all that apply, then Send. You can also type others.", options:[...PROOF_OPTIONS[main],"Nothing yet"], multi:true});
 } else if(step.follow){ A.f[step.id]=v; A.follow.push([step.q,v]); }
 else A[step.id]=v;

 if(step.id==="safe" && !/^yes$/i.test(v)) say("Your safety comes first. Call 112 now (women: 181, child: 1098).","bot","alert");
 ask();
 if(step.id==="story" && current?.preset){
  picked=new Set(current.preset.map(i=>CASES[i].name));
  [...$("chips").children].forEach(b=>b.classList.toggle("on",picked.has(b.textContent)));
 }
}

function start(){
 A={follow:[],types:[],f:{}}; queue=[...STEPS];
 $("chat").replaceChildren(); $("report").hidden=true; $("report").replaceChildren(); $("composer").hidden=false;
 ask();
}

/* ---------- charts ---------- */
function rows(year){ return Object.fromEntries(STATS.states[year].split("\n").map(l=>{const [n,...v]=l.split("|"); return [n,v.map(Number)];})); }
function years(){ const first=Math.min(...Object.keys(STATS.states).map(Number)), now=Number(istISO().slice(0,4));
 return Array.from({length:now-first+1},(_,i)=>first+i); }
/* Years without official figures are filled with estimates and marked as such.
   Estimate = average of the published years. Adding real figures to stats.js replaces the estimate. */
function fill(Y, get){
 const real=Y.map(get);
 const avg=k=>{const v=real.filter(d=>d&&d[k]!=null).map(d=>d[k]); return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null;};
 const sent=avg(0), disp=avg(1); let pend=null;
 return real.map((d,i)=>{
  if(d){ pend=d[2]; return {v:d,est:false,official:false}; }
  const next=real[i+1]; let official=false;
  if(next&&next.every(x=>x!=null)){ pend=next[1]+next[2]-next[0]; official=true; } /* next report states what was carried over */
  else if(pend!=null&&sent!=null&&disp!=null) pend=Math.max(0,pend+sent-disp);
  return {v:[sent,disp,pend],est:true,official};
 });
}
/* NCRB state tables do not split these by offence, so: all-India offence figure x the state's share of all cases. */
function stateShare(offence, state){ return y=>{
 const o=STATS.offences[offence][y]; if(!o||!STATS.states[y]) return null;
 const all=Object.values(rows(y)), mine=rows(y)[state];
 return o.map((v,k)=>v==null?null:Math.round(v*mine[k]/all.reduce((a,r)=>a+r[k],0)));
};}
function chart(title, get, allEstimated=false){
 const Y=years(), F=fill(Y,get); if(allEstimated) F.forEach(x=>{x.est=true;x.official=false;});
 const data=F.map(x=>x.v), max=Math.max(1,...data.flatMap(d=>d?[d[0]||0,d[1]||0]:[]));
 const NS="http://www.w3.org/2000/svg", W=640,H=270,base=220,slot=(W-20)/Y.length, bw=Math.min(44,slot/3);
 const svg=document.createElementNS(NS,"svg"); svg.setAttribute("viewBox",`0 0 ${W} ${H}`); svg.setAttribute("class","chart"); svg.setAttribute("role","img"); svg.setAttribute("aria-label",title);
 const add=(tag,attrs,text)=>{const n=document.createElementNS(NS,tag); for(const k in attrs)n.setAttribute(k,attrs[k]); if(text!=null)n.textContent=text; svg.append(n); return n;};
 const fmt=n=>n.toLocaleString("en-IN");
 add("line",{x1:10,x2:W-10,y1:base,y2:base,stroke:"#99a"});
 Y.forEach((y,i)=>{ const cx=10+slot*i+slot/2, d=data[i];
  add("text",{x:cx,y:base+20,"text-anchor":"middle","font-size":13,fill:"#14203d"},y);
  const est=F[i].est;
  if(est) add("text",{x:cx,y:base+36,"text-anchor":"middle","font-size":11,fill:"#56617d"},"estimate");
  [[d[0],"#2a62c9",-bw-1,"New cases sent to court"],[d[1],"#c4721a",1,"Cases disposed"]].forEach(([v,color,dx,name],k)=>{
   if(v==null) return; const h=Math.max(2,v/max*180);
   add("rect",{x:cx+dx,y:base-h,width:bw,height:h,rx:3,fill:color,"fill-opacity":est?0.3:1,stroke:color,"stroke-width":est?1.5:0,"stroke-dasharray":est?"5 3":"none"}).append(Object.assign(document.createElementNS(NS,"title"),{textContent:`${y} · ${name}: ${fmt(v)}${est?" (estimate)":""}`}));
   add("text",{x:cx+dx+bw/2,y:base-h-5-(k&&Y.length>3?11:0),"text-anchor":"middle","font-size":11,fill:"#14203d"},(est?"≈":"")+(v>=1e5?(v/1e5).toFixed(2)+"L":fmt(v)));
  });
 });
 const table=el("table",{},el("tr",{},...["Year","New to court","Disposed","Pending at year end","Figures"].map(h=>el("th",{textContent:h}))),
  ...Y.map((y,i)=>el("tr",{},el("td",{textContent:y}),...[0,1,2].map(k=>el("td",{textContent:data[i][k]!=null?(F[i].est&&!(k===2&&F[i].official)?"≈ ":"")+fmt(data[i][k]):"—"})),el("td",{textContent:!F[i].est?"Official":F[i].official?"Estimate (pending is official)":"Estimate"}))));
 const legend=el("div",{className:"legend",innerHTML:'<span><i style="background:#2a62c9"></i>New cases sent to court</span><span><i style="background:#c4721a"></i>Cases disposed (decided or closed)</span><span>Faded, dashed bars = estimate</span>'});
 return el("div",{},el("h3",{textContent:title}),legend,svg,table);
}

/* ---------- report ---------- */
const card=(title,...kids)=>el("div",{className:"card"},el("h2",{textContent:title}),...kids);
const list=items=>el("ul",{},...items.map(t=>el("li",{textContent:t})));
const para=(t,cls="")=>el("p",{textContent:t,className:cls});

function finish(){
 $("chips").replaceChildren(); $("composer").hidden=true;
 say("Thank you. Your report is ready below. ⬇");
 const R=$("report"), isNew=A.date>=NEW_LAW_DATE, types=A.types.map(i=>CASES[i]), main=types[0];

 /* 1 */
 const info=[["State / UT",A.state],["Date of incident",nice(A.date)],["What happened",A.story],["Your role",A.role],["Case status",A.reg],["Proofs you have",A.proof],["Case type",types.map(t=>t.name).join(", ")],...A.follow];
 R.append(card("1) Information you gave", el("table",{},...info.map(([k,v])=>el("tr",{},el("th",{textContent:k}),el("td",{textContent:v}))))));

 /* 2 */
 const law=card("2) Applicable laws and sections",
  para(isNew?"The incident is on or after 1 July 2024, so the new codes apply: BNS (offences), BNSS (procedure), BSA (evidence).":"The incident is before 1 July 2024, so the older IPC applies to the offence. Procedure may follow CrPC or BNSS depending on when the case began."));
 types.forEach(t=>law.append(el("h3",{textContent:t.name}),list(isNew?t.bns:t.ipc)));
 law.append(para("These are possible sections based on your description. Police and the court decide the final ones.","small"));
 R.append(law);

 /* 3 */
 const need=[...new Set([...types.flatMap(t=>t.ev),...(NON_FIR[A.types[0]]?ALWAYS_EVIDENCE.slice(0,2):ALWAYS_EVIDENCE)])];
 if(types.length && /records|message|cctv|video|photo/i.test(A.proof)) need.push("Certificate for electronic evidence ("+(isNew?"BSA s.63":"Evidence Act s.65B")+")");
 const ev=card("3) Evidence required", para("Tick what you already hold:"));
 if(/accused/i.test(A.role)) ev.append(para("This lists the evidence usually relied on in such cases. As an accused, collect what supports your side and discuss each item with your lawyer.","small"));
 [...new Set(need)].forEach(t=>ev.append(el("label",{className:"check"},el("input",{type:"checkbox"}),t)));
 const tips=types.flatMap(t=>t.tips);
 if(!NON_FIR[A.types[0]] && /not registered|no FIR/i.test(A.reg)) tips.unshift(isNew?"To register: give written information at any police station (Zero FIR) under BNSS 173. If refused, write to the Superintendent of Police, then approach the Magistrate (BNSS 175(3)).":"To register: give written information to the police. If refused, write to the Superintendent of Police, then approach a Magistrate. A lawyer can confirm which procedure applies to an older incident.");
 if(/accused/i.test(A.role)) tips.unshift("As an accused: speak to a criminal lawyer before giving statements, ask about bail or anticipatory bail, and collect proof of where you were. Do not contact or pressure witnesses.");
 if(tips.length) ev.append(el("h3",{textContent:"What to do next"}),list(tips));
 R.append(ev);

 /* 4 */
 const e=estimate(A.types[0],A.f,A.reg,A.state), num=n=>n.toLocaleString("en-IN");
 const after=d=>nice(new Date(Date.parse(istISO())+d*864e5).toISOString().slice(0,10));
 const [lo,likely,hi]=e.total;
 R.append(card("4) Estimated time to final judgement",
  para(`About ${num(likely)} days from today`,"big"),
  para(`Likely around ${after(likely)}. Faster cases: ${num(lo)} days. Slower cases: ${num(hi)} days or more.`),
  el("table",{},el("tr",{},...["Stage still ahead","Faster","Typical","Slower"].map(h=>el("th",{textContent:h}))),
   ...e.parts.map(p=>el("tr",{},el("td",{textContent:p[0]}),...p.slice(1).map(d=>el("td",{textContent:num(d)+" days"}))))),
  el("h3",{textContent:"How this was worked out"}),
  list([e.criminal?"Trial time starts from NCRB 2024 all-India durations of completed trials for this court level.":"There are no official figures loaded for this kind of case, so these are rough planning ranges.",...e.factors,"Investigation times and the multipliers are this site's own rules of thumb, not official figures."]),
  para("No one can predict a judgement date. Adjournments and appeals can add years, and a settlement or Lok Adalat can end a case much sooner.","small"),
  e.criminal&&isNew?el("div",{},el("h3",{textContent:"Time limits written in the BNSS"}),list(["Police to tell the victim about progress within 90 days","Charges to be framed within 60 days of the first hearing on charge","Judgment within 30 days after arguments end (can extend to 45)"]),para("Courts often exceed these.","small")):null));

 /* 5 */
 const g=card("5) Cases in court: received and solved", chart(`${A.state}: all IPC/BNS criminal cases`, y=>STATS.states[y]?rows(y)[A.state]:null));
 const done=new Set(), missing=[];
 types.forEach(t=>{ const ids=[].concat(t.stat||[]);
  if(!ids.length) missing.push(t.name);
  ids.forEach(id=>{ if(done.has(id)) return; done.add(id); const o=STATS.offences[id];
   g.append(chart(`${A.state}: ${o.label} (estimate)`, stateShare(id,A.state), true), chart(`${o.label}: all India`, y=>o[y])); });
 });
 if(missing.length) g.append(para(`No case-count graph for: ${missing.join(", ")}. This site has no court figures for this type, and the criminal-case graph above does not measure it. For pending civil and family cases, see the NJDG link below.`));
 g.append(para("State graphs for a single offence are estimates: the all-India figure multiplied by the state's share of all IPC/BNS cases. The real state figure may be quite different. Years marked ≈ or estimate are not official. L = lakh.","small"));
 const src=el("p",{className:"small"},"Sources: ");
 for(const y in STATS.sources) src.append(el("a",{href:STATS.sources[y],target:"_blank",rel:"noopener",textContent:`NCRB ${y} `}));
 src.append(el("a",{href:"https://njdg.ecourts.gov.in/",target:"_blank",rel:"noopener",textContent:"· Live pendency (NJDG)"}));
 g.append(src); R.append(g);

 R.append(aiCard(info));
 R.append(el("div",{className:"actions"},el("button",{textContent:"Print / save as PDF",onclick:()=>print()}),el("button",{textContent:"Start again",onclick:start})));
 R.hidden=false;
 window.onReport?.([...R.querySelectorAll(":scope > .card")].slice(0,4).map(c=>({h:c.querySelector("h2").textContent,text:[...c.children].slice(1).map(n=>n.innerText).join("\n")})), types.map(t=>t.name).join(", ")+" · "+A.state);
 R.firstChild.scrollIntoView({behavior:"smooth"});
}

/* ---------- optional free AI second opinion (needs functions/api/ai.js + a key) ---------- */
function aiCard(info){
 const box=el("div",{id:"ai",hidden:true});
 const ok=el("input",{type:"checkbox"}), out=para(""), btn=el("button",{textContent:"Get AI second opinion"});
 out.style.whiteSpace="pre-wrap";
 const c=card("Optional: AI second opinion",el("label",{className:"check"},ok,"I agree to send the answers above to Google's Gemini AI. On the free plan Google may keep and review them, so I have removed names and numbers."),el("div",{className:"actions"},btn),out);
 box.append(c);
 btn.onclick=async()=>{
  if(!ok.checked){ out.textContent="Please tick the box first."; return; }
  btn.disabled=true; out.textContent="Thinking…";
  try{
   const r=await fetch("/api/ai",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({today:istISO(),answers:info})});
   const j=await r.json(); if(!r.ok||!j.text) throw 0; out.textContent=j.text+"\n\n(AI-generated. It can be wrong; check section numbers with a lawyer.)";
  }catch{ out.textContent="The free AI is busy or has reached today's limit. Your report above is complete without it."; }
  btn.disabled=false;
 };
 fetch("/api/ai").then(r=>r.json()).then(j=>{ box.hidden=!j.ready; }).catch(()=>{});
 return box;
}
start();
