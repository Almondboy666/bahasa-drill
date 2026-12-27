/* The crew: usernames, scoreboard, boats on the map, notifications. Talks to server/worker.js. */
{
const API=(()=>{try{return localStorage.getItem('bahasa-test-api')}catch(e){}})()||'https://bahasa-drill.almondboy666.workers.dev';
const KEY='bahasa-crew-v1',$=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let cr={code:'',token:'',board:null,sent:'',at:0,tab:'all',push:false};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s=='object')cr=Object.assign(cr,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(cr))}catch(e){}};
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}};
const native=()=>window.AndroidApp;
const inClaude=/claude/.test(location.hostname);
async function call(path,body,keep){
  const r=await fetch(API+path,{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'application/json'},keepalive:!!keep});
  let j={};try{j=await r.json()}catch(e){}
  if(!r.ok)throw Object.assign(new Error(j.error||'The scoreboard does not answer.'),{status:r.status,j});return j;
}
/* 50 a lesson, 100 a harbour test, 5 for everything you know by heart */
function score(){
  const p=read('bahasa-stampen-en-v2').p||{},j=read('bahasa-journey-v1'),w=new Set(),s=new Set(),g=new Set();
  for(const k in p)if(p[k]>=3){let m;if(m=/^(?:nl|id):(.+)$/.exec(k))w.add(m[1].toLowerCase());else if(m=/^s[fei]:(\d+)$/.exec(k))s.add(m[1]);else if(/^g[qxb]:/.test(k))g.add(k)}
  for(const k in j.srs||{})if(j.srs[k].b>=1)w.add(k.toLowerCase());
  const d=Object.keys(j.done||{}),t=d.filter(x=>/-test$/.test(x)).length,l=d.length;
  return{lessons:l,words:w.size,sentences:s.size,grammar:g.size,points:(l-t)*50+t*100+5*(w.size+s.size+g.size)};
}
const Crew=window.Crew={joined:()=>!!cr.token,players:()=>cr.board?cr.board.players:[],mine:()=>score().lessons,
async sync(did,keep){
  if(!cr.token)return;const s=score(),sig=JSON.stringify(s);
  if(!did&&sig==cr.sent&&Date.now()-cr.at<6e4)return;
  try{const b=await call('/sync',{code:cr.code,token:cr.token,score:s,did:did||''},keep);cr.board=b;cr.sent=sig;cr.at=Date.now();save();draw();dispatchEvent(new Event('crew'))}
  catch(e){if(e.status==403||e.status==404){out();msg('You are no longer in this crew.')}else if(!$('v-crew').hidden)msg('No connection. You see the last known scores.')}
}};
function out(){cr={code:'',token:'',board:null,sent:'',at:0,tab:'all',push:false};save();try{native()&&native().account('','','')}catch(e){}draw();dispatchEvent(new Event('crew'))}
const msg=t=>{const m=$('cmsg');if(m)m.textContent=t};
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<3?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};
const BOAT=(c,s=40)=>`<svg viewBox="0 0 48 40" width="${s}" height="${s*40/48}" aria-hidden="true"><path class="ml" d="M23 31V5"/><path class="sl" d="M24 4Q42 12 41 27L24 28Z"/><path d="M24 16Q36 18 40.500 22L41 27L24 28Z" fill="${c}"/><path d="M3 27Q8 30 23 30T45 26Q41 37 32 37H15Q7 37 3 27Z" fill="${c}"/></svg>`;
const COL=['#c93f26','#7b4bb3','#1f7a4a','#d9860f','#1c6fb0','#b3337a','#5b6f6c','#8a5a2b'];
Crew.color=p=>p.me?COL[0]:COL[1+Crew.players().filter(x=>!x.me).findIndex(x=>x.id==p.id)%7];Crew.boat=BOAT;
function draw(){
  const v=$('crewp');if(!v||$('v-crew').hidden)return;
  if(inClaude){v.innerHTML='<h2>Your crew</h2><p>The scoreboard works in the app on your phone and on the website, not in this preview.</p>';return}
  if(!cr.token){
    const n=read('bahasa-journey-v1').name||'';
    v.innerHTML=`<h2>Learn together</h2><p>Start a crew and share the code. You see each other's boats on the map and who is ahead.</p>
    <form id="cf"><label class="lb" for="cn">Your username</label><input type="text" id="cn" maxlength="16" autocomplete="off" value="${esc(n)}">
    <label class="lb" for="cc">Crew code (only if you have one)</label><input type="text" id="cc" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-2345">
    <div class="foot2"><button class="main" id="cgo">Start a new crew</button></div></form><p class="note" id="cmsg" aria-live="polite"></p>
    <p class="note">Your username and scores are stored on the scoreboard server and only shown to people with your code. You can delete them any time.</p>`;
    const lab=()=>$('cgo').textContent=$('cc').value.trim()?'Join this crew':'Start a new crew';$('cc').addEventListener('input',lab);
    $('cf').addEventListener('submit',e=>{e.preventDefault();enter(false)});return}
  const w=cr.tab=='week',ps=Crew.players().slice().sort((a,b)=>w?b.week-a.week||b.points-a.points:b.points-a.points),top=Math.max(1,...ps.map(p=>w?p.week:p.points));
  const code=cr.code.slice(0,4)+'-'+cr.code.slice(4);
  v.innerHTML=`<h2>Scoreboard</h2><div class="chips" id="ct"><button type="button" class="chip" data-t="all" aria-pressed="${!w}">All time</button><button type="button" class="chip" data-t="week" aria-pressed="${w}">This week</button></div>
  <ol class="board">${ps.map((p,i)=>{const n=w?p.week:p.points;return`<li class="${p.me?'me':''}"><div class="who"><span class="rk">${i+1}</span><b>${esc(p.name)}${p.me?' (you)':''}</b><span class="pt">${n} pts</span></div><div class="lane"><i style="width:${n/top*100}%"></i><span style="left:calc((100% - 40px)*${n/top})">${BOAT(Crew.color(p))}</span></div><small>${p.lessons} lesson${p.lessons==1?'':'s'}, ${p.words} word${p.words==1?'':'s'}, ${p.sentences} sentence${p.sentences==1?'':'s'}, ${p.grammar} grammar. Active ${ago(p.seen)}.</small></li>`}).join('')}</ol>
  ${ps.length<2?'<p>You are alone on the water. Send your code to someone!</p>':''}
  <div class="codebox"><span>Crew code</span><b>${code}</b></div><div class="foot2"><button type="button" class="main" id="cshare">Copy invitation</button></div>
  <p class="note" id="cmsg" aria-live="polite">${cr.at?'Updated '+ago(cr.at)+'.':''}</p>
  <h2 style="margin-top:20px">Notifications</h2><p>Get a message when someone overtakes you or finishes a lesson. Three a day at most.</p><div id="cp"></div>
  <details class="deep" style="margin-top:14px"><summary>How points work</summary><p>50 for a lesson, 100 for a harbour test and 5 for every word, sentence or grammar card you know by heart. "This week" starts on Monday, so everyone has a fair chance.</p></details>
  <button type="button" class="ghost" id="cleave">Leave crew and delete my scores</button>`;
  $('ct').onclick=e=>{const b=e.target.closest('[data-t]');if(b){cr.tab=b.dataset.t;save();draw()}};
  $('cshare').onclick=async()=>{const t=`Join my crew in Bahasa Drill! Code: ${code}\nhttps://almondboy666.github.io/bahasa-drill/\niPhone: open the link in Safari, tap Share, then "Add to Home Screen". Open the app with the new icon, tap Crew and fill in the code.`;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(x){}a.remove()}msg(ok?'Copied. Paste it in a message.':'Copying did not work. Send the code yourself.')};
  let arm=0;$('cleave').onclick=async e=>{const b=e.currentTarget;if(!arm){arm=1;b.textContent='Are you sure? Tap again';setTimeout(()=>{arm=0;b.textContent='Leave crew and delete my scores'},4000);return}
    try{await call('/leave',{code:cr.code,token:cr.token});out()}catch(x){if(x.status==403||x.status==404)out();else msg('No connection, so nothing was deleted. Try again later.')}};
  drawPush();
}
async function enter(mine){
  const name=$('cn').value.trim(),code=$('cc').value.trim(),b=$('cgo');if(!name){msg('Choose a username first.');$('cn').focus();return}
  if(code&&code.replace(/[^a-z0-9]/gi,'').length!=8){msg('A crew code has 8 letters and numbers.');return}
  b.disabled=true;msg('Connecting…');
  try{const r=await call(code?'/join':'/create',{name,code,mine});cr.code=r.code;cr.token=r.token;cr.board=r;cr.sent='';save();try{native()&&native().account(API,cr.code,cr.token)}catch(e){}draw();Crew.sync()}
  catch(e){b.disabled=false;if(e.j&&e.j.taken){msg('');$('cmsg').innerHTML=`There is already a ${esc(e.j.taken)} in this crew. <button type="button" class="chip" id="cme">That's me, on another device</button> Otherwise, pick another name.`;$('cme').onclick=()=>enter(true)}else msg(e.status?e.message:'No connection. Are you online?')}
}
/* ---- notifications ---- */
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const allowed=()=>{try{if(native())return native().canNotify()}catch(e){}return'Notification'in window&&Notification.permission=='granted'&&cr.push};
function drawPush(){
  const d=$('cp');if(!d)return;const ios=/iPhone|iPad/.test(navigator.userAgent),can=native()||('serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window);
  if(allowed()){d.innerHTML=`<p class="on">✓ Notifications are on.${native()?' Your phone checks about once an hour.':''}</p>`;return}
  if(!can){d.innerHTML=`<p class="note">${ios?'First put this app on your home screen: tap Share, then "Add to Home Screen". Open it with the new icon and come back here.':'This browser cannot show notifications.'}</p>`;return}
  d.innerHTML='<button type="button" id="con">Turn on notifications</button>';$('con').onclick=turnOn;
}
async function turnOn(){
  if(native()){try{native().askNotify()}catch(e){}return}
  try{
    if(await Notification.requestPermission()!='granted'){msg('Notifications are blocked. You can allow them in the settings of your phone.');return}
    msg('One moment…');const reg=await navigator.serviceWorker.ready,k=await(await fetch(API+'/key')).json(),old=await reg.pushManager.getSubscription();if(old)await old.unsubscribe();
    const j=(await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:un64(k.key)})).toJSON();
    await call('/push',{code:cr.code,token:cr.token,sub:{endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth}});cr.push=true;save();msg('Done!');drawPush();
  }catch(e){msg('That did not work: '+(e.message||'unknown error'))}
}
window.notifyChanged=()=>drawPush();   // called by the Android app after the permission question
Crew.draw=()=>{draw();Crew.sync()};
if(cr.token)try{native()&&native().account(API,cr.code,cr.token)}catch(e){}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(JSON.stringify(score())!=cr.sent)Crew.sync('',true)}else Crew.sync()});
setTimeout(()=>Crew.sync(),1200);
}
