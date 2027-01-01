/* OPTIONAL LOGIN AND HISTORY (Firebase Authentication + Firestore, through their web APIs).
   Guests can use the whole site without this. The config below is public by design;
   the Firestore rules let each user reach only their own reports. Passwords are never stored by this site. */
(function(){
const CFG = {
  apiKey: "AIzaSyCECbVAJb57-2hTy2nFzAXkdP2qBiOuKTQ",
  projectId: "court-compass-ai"
};
const AUTH = "https://identitytoolkit.googleapis.com/v1/accounts:";
const DB = "https://firestore.googleapis.com/v1/projects/" + CFG.projectId + "/databases/(default)/documents/";
const KEY = "cc_session";
let session = null, idToken = "", expires = 0;
try { session = JSON.parse(localStorage.getItem(KEY)); } catch {}

const box = document.getElementById("account");
const make = (tag, props={}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const button = (text, onclick, cls="chip") => make("button", {type:"button", className:cls, textContent:text, onclick});
const status = make("p", {className:"small"}); status.setAttribute("role", "status");
const say = t => { status.textContent = t; };

const MESSAGES = {
  EMAIL_EXISTS:"This email already has an account. Please log in.",
  INVALID_LOGIN_CREDENTIALS:"Wrong email or password.",
  INVALID_EMAIL:"Please enter a valid email address.",
  WEAK_PASSWORD:"Use a password of at least 6 characters.",
  MISSING_PASSWORD:"Please enter your password.",
  TOO_MANY_ATTEMPTS_TRY_LATER:"Too many attempts. Please try again later.",
  CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"For safety, log out, log in again and then delete the account."
};
async function call(url, options){
  const r = await fetch(url, options), j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const code = (j.error?.message || "").split(" ")[0];
    throw Object.assign(new Error(MESSAGES[code] || "Could not connect to your account. Please try again."), {code, http:r.status});
  }
  return j;
}
const auth = (action, body) => call(AUTH + action + "?key=" + CFG.apiKey, {method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify(body)});

function keep(refreshToken, uid, email){
  session = {refreshToken, uid, email};
  try { localStorage.setItem(KEY, JSON.stringify(session)); } catch {}
}
function forget(){
  session = null; idToken = ""; expires = 0;
  try { localStorage.removeItem(KEY); } catch {}
}
async function token(){
  if (idToken && Date.now() < expires) return idToken;
  try {
    const j = await call("https://securetoken.googleapis.com/v1/token?key=" + CFG.apiKey, {method:"POST",
      headers:{"content-type":"application/x-www-form-urlencoded"},
      body:new URLSearchParams({grant_type:"refresh_token", refresh_token:session.refreshToken})});
    idToken = j.id_token; expires = Date.now() + 3300000; keep(j.refresh_token, session.uid, session.email);
    return idToken;
  } catch (e) {
    if (/TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|USER_DISABLED/.test(e.code)) { forget(); draw(); say("Please log in again."); }
    throw e;
  }
}
const db = async (path, options={}) => call(DB + path, {...options, headers:{"content-type":"application/json", authorization:"Bearer " + await token()}});
const mine = () => "users/" + session.uid + "/reports";

/* called by app.js when a report is ready */
window.onReport = async function(cards, title){
  if (!session) return;
  try {
    await db(mine(), {method:"POST", body:JSON.stringify({fields:{
      title:{stringValue:title}, created:{timestampValue:new Date().toISOString()}, cards:{stringValue:JSON.stringify(cards)}}})});
    say("This report is saved in your history.");
  } catch (e) { say("This report could not be saved. " + e.message); }
};

async function allReports(){
  let docs = [], page = "";
  do {
    const j = await db(mine() + "?pageSize=100" + (page ? "&pageToken=" + encodeURIComponent(page) : ""));
    docs = docs.concat(j.documents || []); page = j.nextPageToken;
  } while (page);
  return docs.sort((a, b) => (b.fields.created?.timestampValue || "").localeCompare(a.fields.created?.timestampValue || ""));
}
const remove = name => db(mine() + "/" + name.split("/").pop(), {method:"DELETE"});

async function history(list){
  list.replaceChildren(); say("Loading your history…");
  try {
    const docs = await allReports();
    say(docs.length ? "" : "No saved reports yet. Finish a case while logged in and it will appear here.");
    docs.forEach(d => {
      const when = new Date(d.fields.created.timestampValue).toLocaleString("en-IN", {dateStyle:"medium", timeStyle:"short"});
      const item = make("details", {className:"saved"}, make("summary", {textContent:when + " · " + d.fields.title.stringValue}));
      JSON.parse(d.fields.cards.stringValue).forEach(c => item.append(make("h3", {textContent:c.h}), make("p", {className:"savedtext", textContent:c.text})));
      item.append(button("Delete this report", async () => {
        if (!confirm("Delete this saved report?")) return;
        try { await remove(d.name); item.remove(); say("Report deleted."); } catch (e) { say(e.message); }
      }));
      list.append(item);
    });
  } catch (e) { say(e.message); }
}

function draw(){
  box.replaceChildren();
  if (session) {
    const list = make("div");
    box.append(
      make("p", {}, "Logged in as " + session.email),
      make("div", {className:"actions"},
        button("My history", () => history(list)),
        button("Log out", () => { forget(); draw(); say("Logged out."); start(); }),
        button("Delete my account", async () => {
          if (!confirm("Delete your account and all saved reports? This cannot be undone.")) return;
          try {
            for (const d of await allReports()) await remove(d.name);
            await auth("delete", {idToken:await token()});
            forget(); draw(); say("Your account and history are deleted."); start();
          } catch (e) { say(e.message); }
        })),
      list, status);
    return;
  }
  const email = make("input", {type:"email", placeholder:"Email", autocomplete:"email", ariaLabel:"Email"});
  const password = make("input", {type:"password", placeholder:"Password (6 or more characters)", autocomplete:"current-password", ariaLabel:"Password"});
  const agree = make("input", {type:"checkbox"});
  const enter = async signingUp => {
    if (signingUp && !agree.checked) return say("To create an account, tick the consent box.");
    if (!email.value.trim() || !password.value) return say("Enter your email and password.");
    say("Please wait…");
    try {
      const j = await auth(signingUp ? "signUp" : "signInWithPassword", {email:email.value.trim(), password:password.value, returnSecureToken:true});
      idToken = j.idToken; expires = Date.now() + 3300000; keep(j.refreshToken, j.localId, j.email);
      draw(); say("You are logged in. Reports you finish from now on are saved.");
    } catch (e) { say(e.message); }
  };
  const form = make("form", {onsubmit:e => { e.preventDefault(); enter(false); }},
    email, password,
    make("label", {className:"check"}, agree, "New account: I agree that my case answers and reports are saved in Google Firebase until I delete them."),
    make("div", {className:"actions"},
      make("button", {type:"submit", className:"chip", textContent:"Log in"}),
      button("Create account", () => enter(true)),
      button("Forgot password", async () => {
        if (!email.value.trim()) return say("Type your email first.");
        try { await auth("sendOobCode", {requestType:"PASSWORD_RESET", email:email.value.trim()}); say("If that email has an account, a reset link has been sent. Check spam too."); }
        catch (e) { say(e.message); }
      })));
  box.append(make("details", {}, make("summary", {textContent:"Log in to save your history (optional)"}), form), status);
}
draw();
})();
