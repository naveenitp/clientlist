const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CK="smsSheetCfg",TK="smsTheme";
const cfg=()=>{try{return JSON.parse(localStorage.getItem(CK))||{}}catch(e){return{}}};
const ok=()=>{const c=cfg();return !!(c.url&&c.key)};
const isAdded=h=>/^added$/i.test(h);
const typeOf=h=>/date|joined|since|expiry|renew/i.test(h)?"date":/credit|amount|count|qty|balance|price/i.test(h)?"number":"text";
const hue=s=>[...String(s)].reduce((a,c)=>a+c.charCodeAt(0)*7,0)%360;
const ini=s=>String(s||"?").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"?";
const avatar=s=>`<div class="av" style="background:linear-gradient(135deg,hsl(${hue(s)} 75% 55%),hsl(${(hue(s)+50)%360} 75% 45%))">${esc(ini(s))}</div>`;
function toast(m){let t=$("toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast panel";document.body.appendChild(t)}t.textContent=m;t.classList.add("on");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("on"),2400)}
function setTheme(t){document.documentElement.dataset.theme=t;localStorage.setItem(TK,t);document.querySelectorAll("[data-t]").forEach(b=>b.classList.toggle("on",b.dataset.t===t))}
async function api(action,data={}){
  const c=cfg();let r;
  try{
    r=action==="list"?await fetch(c.url+"?key="+encodeURIComponent(c.key)+"&t="+Date.now())
      :await fetch(c.url,{method:"POST",body:JSON.stringify({key:c.key,action,...data})});
    const j=await r.json();if(j.error)throw new Error(j.error==="unauthorized"?"Wrong secret key.":j.error);return j;
  }catch(e){throw e instanceof TypeError||e instanceof SyntaxError?new Error("Could not reach Google Sheets. Check the Web app URL and that access is set to “Anyone”."):e}
}
function openModal(html){const o=document.createElement("div");o.className="ov";o.innerHTML='<div class="md panel">'+html+"</div>";document.body.appendChild(o);o._close=()=>o.remove();o.addEventListener("mousedown",e=>{if(e.target===o)o.remove()});return o}
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".ov").forEach(o=>o.remove())});
function openSettings(){
  const c=cfg();
  const o=openModal(`<h2>Connect Google Sheet</h2><label>Web app URL</label><input id="sU" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(c.url||"")}"><label>Secret key</label><input id="sK" type="password" value="${esc(c.key||"")}"><div class="sub" style="margin-top:10px">Saved only in this browser.</div><div class="ft"><button id="sX">Cancel</button><button class="p" id="sS">Save &amp; reload</button></div>`);
  o.querySelector("#sX").onclick=o._close;
  o.querySelector("#sS").onclick=()=>{const url=o.querySelector("#sU").value.trim(),key=o.querySelector("#sK").value.trim();
    if(!/^https:\/\/script\.google\.com\//.test(url)||!key)return toast("Enter a valid URL and key");
    localStorage.setItem(CK,JSON.stringify({url,key}));location.reload()};
}
const connectHTML=()=>`<div class="empty panel">Connect your Google Sheet first.<br><br><button class="p" onclick="openSettings()">Connect Google Sheet</button></div>`;
function mountNav(active){
  $("nav").className="nav panel";
  $("nav").innerHTML=`<span class="brand">SMS Clients</span><a class="l${active==="add"?" on":""}" href="index.html">+ Add client</a><a class="l${active==="list"?" on":""}" href="clients.html">Clients</a><span class="sp"></span><div class="themes"><button data-t="glass">Glass</button><button data-t="neu">Neumorphic</button><button data-t="cyber">Cyber</button></div><button onclick="openSettings()">⚙ Sheet</button>`;
  $("nav").querySelector(".themes").onclick=e=>{if(e.target.dataset.t)setTheme(e.target.dataset.t)};
  setTheme(localStorage.getItem(TK)||"glass");
}
