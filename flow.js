/* CASE-WISE QUESTIONS AND TIME ESTIMATE — edit freely.
   Each question: [key, text, options (null = typed answer), when (optional: ask only if this returns true)] */
const is = (f,k,re) => re.test(f[k]||"");
const QUESTIONS = {
 accident:[
  ["result","What did the accident cause?",["Only vehicle damage","Minor injury","Serious injury / fracture","Death"]],
  ["vehicle","Do you know the other vehicle's number?",["Yes","Partly","No, it was a hit-and-run"]],
  ["medical","Was the injured person treated at a hospital?",["Yes, government hospital","Yes, private hospital","No"],f=>is(f,"result",/injury/i)],
  ["earner","Was the person who died or was seriously hurt earning an income?",["Yes","No"],f=>is(f,"result",/serious|death/i)],
  ["insured","Is the other vehicle insured?",["Yes","No","Don't know"],f=>!is(f,"vehicle",/hit-and-run/i)]],
 theft:[
  ["item","What was stolen, and roughly what is it worth?",null],
  ["place","Where was it taken from?",["House or building","Vehicle","From my hand or body","The vehicle itself was stolen","Open place"]],
  ["id","Do you have its bill, IMEI or registration number?",["Yes","No"]],
  ["suspect","Do you suspect anyone, or is there CCTV nearby?",["I suspect someone","CCTV is there","Both","Neither"]]],
 robbery:[
  ["count","How many people were involved?",["1","2–4","5 or more","Not sure"]],
  ["weapon","Was a weapon shown or used?",["Yes","No"]],
  ["injury","Was anyone injured?",["No","Minor injury","Serious injury"]],
  ["loss","What was taken or demanded?",null],
  ["identify","Can you identify them?",["Yes, I know them","I can recognise them","No"]]],
 murder:[
  ["died","Did the victim die?",["Yes","No, injured"]],
  ["arrest","Has any suspect been arrested?",["Yes","No","No suspect yet"]],
  ["witness","Did anyone see it happen?",["Yes","No","Not sure"]],
  ["threat","Were there earlier threats or a dispute?",["Yes","No"]]],
 hurt:[
  ["level","What happened to you?",["Only threats or abuse","Minor injury","Fracture or serious injury"]],
  ["weapon","Was any weapon or object used?",["Yes","No"],f=>!is(f,"level",/threats/i)],
  ["medical","Did you get a medical examination?",["Yes, government hospital","Yes, private doctor","No"],f=>!is(f,"level",/threats/i)],
  ["record","Is there a recording, message or witness of the threat or attack?",["Yes","No"]],
  ["who","Who did it?",["Neighbour","Relative","Known person","Stranger"]]],
 cyber:[
  ["kind","What kind of online problem is it?",["Money taken (UPI / bank / card)","Account hacked","Fake profile or impersonation","Private photos or harassment"]],
  ["amount","How much money was lost, and on what date?",null,f=>is(f,"kind",/money/i)],
  ["reported","Have you reported it to 1930, your bank or cybercrime.gov.in?",["Yes","No"]],
  ["trace","Do you have the other side's number, account, UPI ID or profile link?",["Yes","No"]]],
 cheating:[
  ["amount","How much money or what property is involved?",null],
  ["proofdeal","Is the deal in writing?",["Signed agreement or receipt","Only messages","Only spoken"]],
  ["paid","How did you pay?",["Bank / UPI","Cheque","Cash"]],
  ["promise","What was promised, and what happened instead?",null]],
 cheque:[
  ["memo","When did you get the bank's return memo?",["Within the last 30 days","More than 30 days ago","Not yet received"]],
  ["amount","What is the cheque amount?",null],
  ["reason","Why was the cheque returned?",["Insufficient funds","Payment stopped","Account closed","Signature or other reason"]],
  ["debt","What was the cheque given for?",["Loan","Goods or services","Security","Other"]]],
 domestic:[
  ["safe","Are you safe right now?",["Yes","No","Not sure"]],
  ["kind","What has been happening?",["Physical violence","Mental or verbal abuse","Dowry demands","Several of these"]],
  ["need","What do you need most?",["Protection","A place to stay","Money / maintenance","Action against them"]],
  ["years","How long have you been married?",["Under 7 years","7 years or more","Not married / other relationship"]]],
 sexual:[
  ["safe","Is the affected person safe right now?",["Yes","No"]],
  ["age","Is the affected person under 18?",["Yes","No"]],
  ["type","Which of these fits best? (No details are needed.)",["Physical assault","Harassment or remarks","Stalking","Online or photos"]],
  ["work","Did it happen at a workplace?",["Yes","No"]]],
 kidnap:[
  ["age","Age of the missing person?",["Under 18","18 or above"]],
  ["since","How long have they been missing?",["Less than 24 hours","1–7 days","Longer","Already returned"]],
  ["call","Has there been any ransom call or message?",["Yes","No"]],
  ["suspect","Do you suspect anyone?",["Yes","No"]]],
 property:[
  ["issue","What is the problem?",["Someone occupied or entered it","Ownership / inheritance share","Sale or builder dispute","Tenant / landlord","Damage or break-in"]],
  ["title","Whose name is in the documents and land record?",["Mine","Family / joint","The other side","Unclear"]],
  ["possession","Who is using the property now?",["Me","The other side","Both"]],
  ["stay","Is there already a court case or stay order?",["Yes","No"]]],
 consumer:[
  ["what","What did you buy or pay for?",null],
  ["amount","How much did you pay?",["Up to ₹50 lakh","₹50 lakh to ₹2 crore","Above ₹2 crore"]],
  ["problem","What went wrong?",["Defective product","Poor or no service","Refund refused","Overcharged / misled"]],
  ["written","Have you complained to the seller in writing?",["Yes","No"]]],
 family:[
  ["want","What are you seeking?",["Divorce","Maintenance","Child custody","Several of these"]],
  ["consent","Does the other side agree?",["Yes, mutual","No","Not known"],f=>is(f,"want",/divorce|several/i)],
  ["children","Are there children under 18?",["Yes","No"]],
  ["apart","How long have you lived separately?",["Still together","Under 1 year","1 year or more"]]],
 other:[["who","Who is the other party?",null],["want","What outcome do you want?",null]]
};
const ACCUSED_QUESTIONS = [
 ["arrest","Have you been arrested or received a police notice or summons?",["Arrested","Notice / summons received","Neither"]],
 ["bail","Do you have bail?",["Yes","Applied","No"],f=>!is(f,"arrest",/neither/i)],
 ["side","In short, what is your side of what happened?",null],
 ["alibi","What can support your side?",["I was elsewhere","Witnesses","Documents or messages","CCTV","Nothing yet"]]
];
const PROOF_OPTIONS = {
 accident:["FIR / police report","Photos of spot or vehicles","Medical records and bills","Driving licence / RC / insurance","CCTV or dash-cam","Witnesses"],
 theft:["Purchase bill","IMEI / serial / RC","CCTV footage","Witnesses","Photos of break-in"],
 robbery:["Medical report","CCTV footage","Bills of items","Witnesses","Threat messages or calls"],
 murder:["FIR copy","Post-mortem / MLC","Witnesses","CCTV","Earlier threats recorded"],
 hurt:["Medical certificate (MLC)","Injury photos","Audio / video","Messages","Witnesses"],
 cyber:["Bank / UPI statement","Screenshots","Numbers or profile links","Cyber portal acknowledgement"],
 cheating:["Agreement / receipt","Bank transfer record","Messages / recordings","Witnesses"],
 cheque:["Original cheque","Bank return memo","Demand notice and postal proof","Loan / invoice proof"],
 domestic:["Medical records","Photos","Messages / recordings","Marriage proof","Witnesses"],
 sexual:["Medical report","Messages / call logs","CCTV","Witnesses","Age proof"],
 kidnap:["Recent photo","Age proof","Call records / messages","CCTV","Witnesses"],
 property:["Sale deed / will","Land record","Tax or utility receipts","Photos","Rent agreement"],
 consumer:["Bill / invoice","Warranty / contract","Written complaint","Photos / video"],
 family:["Marriage proof","Income proof","Children's birth certificates","Messages / records"],
 other:["Documents","Messages","Photos or video","Witnesses"]
};
const NON_FIR = {cheque:1, property:1, consumer:1, family:1};
function statusOptions(type){
 if(type==="cheque") return ["Nothing done yet","Demand notice sent","Case filed in court"];
 if(NON_FIR[type]) return ["Nothing done yet","Written complaint or legal notice sent","Case filed in court"];
 return ["Not registered yet","Complaint given, no FIR","FIR registered, police investigating","Charge sheet filed / case in court"];
}
const STAGE_Q = ["stage","What stage has the court case reached?",["Just filed / first hearings","Charges or issues framed","Witnesses being examined","Final arguments"]];
const STAGE_LEFT = [[/just filed/i,1],[/framed/i,.8],[/witness/i,.5],[/arguments/i,0]];
/* questions that fit the chosen case type and the person's role */
function followUps(types, role){
 const main=types[0];
 const list = /accused/i.test(role) ? ACCUSED_QUESTIONS : QUESTIONS[main];
 return list.map(([key,q,options,when])=>({id:key,q,options,when,follow:true}));
}

/* ---------- time estimate ---------- */
const TRIAL_EDGES=[0,365,1095,1825,3650,5475];
function percentile(b,p){
 const total=b.reduce((a,x)=>a+x,0); let cum=0;
 for(let i=0;i<b.length;i++){ const s=b[i]/total; if(cum+s>=p) return TRIAL_EDGES[i]+(p-cum)/s*(TRIAL_EDGES[i+1]-TRIAL_EDGES[i]); cum+=s; }
 return TRIAL_EDGES[5];
}
const OTHER_RANGES={civil:[730,1460,2555],consumer:[180,450,900],family:[365,730,1460],mutual:[180,240,540],cheque:[180,540,1095],mact:[365,900,1825]};
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
/* returns {parts:[[stage,low,likely,high]], total:[low,likely,high], factors:[text]} */
function estimate(type, f, status, state){
 let court=CASES[type].court;
 if(type==="family" && /mutual/i.test(f.consent||"")) court="mutual";
 const inCourt=/in court/i.test(status), parts=[], factors=[];
 const left = inCourt ? (STAGE_LEFT.find(([re])=>re.test(f.stage||""))||[0,1])[1] : 1;
 const criminal=!!STATS.duration[court];
 if(criminal && !inCourt){
  const serious=court!=="magistrate" || /death|serious|fracture/i.test((f.result||"")+(f.level||"")+(f.injury||""));
  const inv = /investigating/i.test(status) ? [15,60,150] : serious ? [90,150,270] : [60,90,180];
  parts.push(["Police investigation and charge sheet",...inv]);
 }
 if(court==="cheque" && !inCourt) parts.push(["Demand notice and waiting period",20,45,75]);
 if(left===0) parts.push(["Arguments and judgement",15,45,120]);
 else {
  let t = criminal ? [.25,.5,.75].map(p=>percentile(STATS.duration[court],p)) : OTHER_RANGES[court];
  if(criminal){
   const all=Object.values(rows(2024)), sum=k=>all.reduce((a,r)=>a+r[k],0), india=sum(1)/(sum(1)+sum(2));
   const [,d,p]=rows(2024)[state], mine=d/(d+p);
   const sf=clamp(Math.sqrt(india/mine),.75,1.5);
   factors.push(`${state} courts disposed of ${(100*mine).toFixed(1)}% of their criminal cases in 2024 (India: ${(100*india).toFixed(1)}%), so trial time is multiplied by ${sf.toFixed(2)}.`);
   let of=1; const id=[].concat(CASES[type].stat||[])[0], o=id&&STATS.offences[id][2024];
   if(o){ const share=o[1]/(o[1]+o[2]); of=clamp(Math.sqrt(india/share),.8,1.3);
    factors.push(`${STATS.offences[id].label}: ${(100*share).toFixed(1)}% disposed across India, multiplier ${of.toFixed(2)}.`); }
   t=t.map(x=>x*sf*of);
  }
  if(left<1) factors.push(`Your case is past the early stage, so about ${Math.round(left*100)}% of the trial time is counted.`);
  parts.push([criminal?"Trial up to judgement":"Court proceedings up to order",...t.map(x=>Math.round(x*left))]);
 }
 const total=[1,2,3].map(k=>parts.reduce((a,p)=>a+p[k],0));
 return {parts,total,factors,criminal};
}
