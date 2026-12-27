/* The journey: map, lessons, review, timeline, logbook. Content lives in data/*.js */
{
const $=id=>document.getElementById(id),A=Object.assign;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));p=q}return p[b.length]};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const DAY=864e5,today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/DAY)};
const KEY='bahasa-journey-v1',GAPS=[1,3,7,21,60];
const ORDER=['sumatra','jakarta','yogyakarta','surabaya','bali','lombok','kalimantan','sulawesi','maluku','papua'];
const ST=ORDER.map(k=>window.STOPS[k]).filter(Boolean),ALL=ST.flatMap(x=>x.lessons),J=window.Joy;
const testId=x=>x.prefix+'-test',isTest=id=>/-test$/.test(id),stopOf=id=>ST.find(x=>id==testId(x)||x.lessons.some(l=>l.id==id));
/* photos: PHOTOS holds the pictures with their makers, SHOTS says which one belongs where */
const PH=window.PHOTOS||{},SH=window.SHOTS||{};
const pic=(k,cls='',lazy=1)=>{const x=PH[k];return x?`<figure class="ph ${cls}"><img src="photos/${k}.webp" alt="${esc(x.t)}"${lazy?' loading="lazy"':''} decoding="async"><figcaption>${esc(x.t)}<small>${esc(x.by)}, ${esc(x.lic)}</small></figcaption></figure>`:''};
const shot=(id,part)=>(SH[id]||{})[part];
// st: name, done{lessonId:best%}, run{id,i,ok,no}, srs{word:{b,d}}, log{stop:text}, days[]
let st={name:'',done:{},run:null,srs:{},log:{},view:'journey',stop:0};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s=='object')st=A(st,s)}catch(e){}
for(const k of ['done','srs','log'])if(!st[k]||typeof st[k]!='object')st[k]={};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const me=()=>st.name||'Alex',fill=s=>s.replace(/\{name\}/g,me());

/* ---- voice: Android app first, then the browser ---- */
const synth=window.speechSynthesis;let voice=null;
const findVoice=()=>{try{voice=(synth.getVoices()||[]).find(v=>/^(id|in)([-_]|$)/i.test(v.lang))||null}catch(e){}};
if(synth){findVoice();try{synth.addEventListener('voiceschanged',findVoice)}catch(e){}}
const canTalk=()=>{try{if(window.AndroidVoice)return window.AndroidVoice.ready()}catch(e){}return !!voice};
const talk=s=>{s=fill(s);try{if(window.AndroidVoice&&window.AndroidVoice.ready())return window.AndroidVoice.say(s)}catch(e){}
  if(!voice)return;synth.cancel();const u=new SpeechSynthesisUtterance(s);u.voice=voice;u.lang=voice.lang;u.rate=.85;synth.speak(u)};
const SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12" fill-rule="evenodd"/><path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const spk=(s,l='Listen')=>canTalk()?`<button type="button" class="spk" data-say="${esc(s)}">${SPK}${l}</button>`:'';
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)talk(b.dataset.say)});

/* ---- faces ---- */
const face=(bg,skin,over,under='')=>`<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${bg}"/>${under}<path d="M8 48c1-10 8-13 16-13s15 3 16 13z" fill="#fff6e0"/><ellipse cx="24" cy="23" rx="10" ry="11.500" fill="${skin}"/><circle cx="20" cy="22.500" r="1.400" fill="#2b1a12"/><circle cx="28" cy="22.500" r="1.400" fill="#2b1a12"/><path d="M20 28.500q4 3 8 0" stroke="#2b1a12" stroke-width="1.600" fill="none" stroke-linecap="round"/>${over}</svg>`;
const WHO={
  hasan:['Pak Hasan',face('#8ccbc8','#b98055','<path d="M13 17q0-10 11-10t11 10z" fill="#1f2a33"/><path d="M19 26.500q5-2.500 10 0" stroke="#d8d3c8" stroke-width="2.400" fill="none" stroke-linecap="round"/>')],
  sari:['Bu Sari',face('#f6cf8b','#c48d60','<path d="M24 9c-9 0-12 7-12 14 0 8 4 15 12 16 8-1 12-8 12-16 0-7-3-14-12-14zm0 5c6 0 8.500 4 8.500 9S30 33.500 24 33.500 15.500 28 15.500 23 18 14 24 14z" fill="#c93f26" fill-rule="evenodd"/>')],
  rani:['Rani',face('#f2b5a0','#cf9a6c','<path d="M13 22c-1-10 4-15 11-15s12 5 11 15c-2-5-5-8-8-9-3 3-9 4-14 9z" fill="#2b1a12"/>','<path d="M12 40c-3-12-2-33 12-33s15 21 12 33z" fill="#2b1a12"/>')],
  dewi:['Bu Dewi',face('#b9d9a8','#c48d60','<path d="M13 21c0-9 5-13 11-13s11 4 11 13c-3-6-7-7-11-7s-8 1-11 7z" fill="#5a4a44"/><circle cx="24" cy="7" r="4.500" fill="#5a4a44"/>')],
  budi:['Budi',face('#a9cbe8','#c8935f','<path d="M13 19c0-8 5-12 11-12s11 4 11 12c-2-4-4-6-7-6-5 1-11 0-15 6z" fill="#1d1512"/>')],
  maya:['Mbak Maya',face('#e8c7d8','#c48d60','<path d="M13 22c-1-10 4-15 11-15s12 5 11 15c-2-6-5-9-11-9s-9 3-11 9z" fill="#2b1a12"/><circle cx="34" cy="13" r="5" fill="#2b1a12"/>')],
  agus:['Pak Agus',face('#d9d2b4','#b98055','<path d="M13 19c0-7 5-11 11-11s11 4 11 11c-3-3-6-4-11-4s-8 1-11 4z" fill="#d8d3c8"/><g fill="none" stroke="#333" stroke-width="1.300"><circle cx="20" cy="22.500" r="3.400"/><circle cx="28" cy="22.500" r="3.400"/></g>')],
  made:['Bli Made',face('#f6cf8b','#b98055','<path d="M12.500 18q0-9 11.500-10t11.500 10q-11-5-23 0z" fill="#fff"/><path d="M26 9l6-6 1 8z" fill="#fff"/>')],
  wayan:['Bu Wayan',face('#b9d9a8','#c48d60','<path d="M13 21c0-9 5-13 11-13s11 4 11 13c-3-6-7-7-11-7s-8 1-11 7z" fill="#2b1a12"/><circle cx="33" cy="12" r="3.500" fill="#fff"/><circle cx="33" cy="12" r="1.300" fill="#f6b02c"/>')],
  lalu:['Pak Lalu',face('#e9b27a','#a9744a','<path d="M12.500 18q0-10 11.500-10t11.500 10q-5-3-11.500-3t-11.500 3z" fill="#7b2f2f"/><path d="M20 26.500q4-2 8 0" stroke="#1d1512" stroke-width="2" fill="none"/>')],
  intan:['Intan',face('#8cc7a1','#cf9a6c','<path d="M12 18q1-10 12-10t12 10z" fill="#3f6b3a"/><path d="M10 18h28" stroke="#2f5230" stroke-width="3" stroke-linecap="round"/>','<path d="M13 40c-2-12 0-26 11-26s13 14 11 26z" fill="#1d1512"/>')],
  andi:['Pak Andi',face('#8ccbe0','#a9744a','<path d="M13 19c0-7 5-11 11-11s11 4 11 11c-3-4-6-5-11-5s-8 1-11 5z" fill="#1d1512"/><path d="M15 28q9 13 18 0q-2 8-9 8t-9-8z" fill="#1d1512"/>')],
  nona:['Oma Nona',face('#f2b5a0','#b98055','<path d="M12 23c-1-10 4-15 12-15s13 5 12 15c-3-6-6-8-12-8s-9 2-12 8z" fill="#efeae0"/><path d="M17 30q2 2 3 1M31 30q-2 2-3 1" stroke="#8a5a3a" stroke-width="1" fill="none"/>')],
  yosef:['Pak Yosef',face('#cfe3a9','#7a4a2c','<path d="M13 20c-1-9 4-13 11-13s12 4 11 13c-2-4-5-6-11-6s-9 2-11 6z" fill="#17100c"/><path d="M17 29q7 7 14 0q-1 7-7 7t-7-7z" fill="#17100c"/>')],
  you:['You',face('#189aa0','#e2b48a','<path d="M13 18q1-10 11-10t11 10l4 1.500H13z" fill="#f6b02c"/>')]};
const line=([w,id,en],sh)=>`<div class="say${w=='you'?' me':''}">${w=='you'?'':WHO[w][1]}<div class="bub"${canTalk()?` data-say="${esc(id)}" role="button" tabindex="0"`:''}><b>${w=='you'?esc(me()):WHO[w][0]}</b><i lang="id">${esc(fill(id))}</i>${sh===false?'':`<small>${esc(fill(en))}</small>`}</div>${w=='you'?WHO.you[1]:''}</div>`;

/* ---- views ---- */
const V=['journey','practice','crew','timeline','logbook'],SUB={journey:'Learn the language, island by island.',practice:'Free practice, as much as you like.',crew:'Who is ahead today?',timeline:'Your postcards and your timeline.',logbook:'Write your own Bahasa.'};
const HERO={journey:()=>shot(ST[sel]?ST[sel].id:'sumatra','hero')||'bromo',practice:()=>'rice',crew:()=>'market_float',timeline:()=>'borobudur',logbook:()=>'toba'};
function hero(v){const k=HERO[v]();const h=$('hero');if(!PH[k]||h.dataset.k==k)return;h.dataset.k=k;h.innerHTML=`<img src="photos/${k}.webp" alt="">`;$('herocred').textContent=`${PH[k].t}. Photo: ${PH[k].by}, ${PH[k].lic}`}
function show(v){
  if(!V.includes(v))v='journey';st.view=v;save();document.body.classList.remove('inlesson');$('v-lesson').hidden=true;$('head').hidden=false;
  for(const x of V)$('v-'+x).hidden=x!=v;
  for(const b of document.querySelectorAll('.nav button'))b.dataset.v==v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
  hero(v);$('sub').textContent=SUB[v];({journey:drawJourney,timeline:drawTime,logbook:drawLog,crew:()=>window.Crew&&Crew.draw()}[v]||(()=>{}))();scrollTo(0,0);
}
$('nav').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)show(b.dataset.v)});
/* progress from another device comes in here (sync.js) */
const LESSONS=new Set(ST.flatMap(S=>[...S.lessons.map(l=>l.id),testId(S)])),WORDSET=new Set(ALL.flatMap(l=>l.words).map(w=>w[0])),STOPIDS=new Set(ST.map(S=>S.id));
(window.Save=window.Save||{}).journey={get:()=>st,know:{lesson:k=>LESSONS.has(k),word:k=>WORDSET.has(k),stop:k=>STOPIDS.has(k),card:k=>!!(PH[k]&&PH[k].card)},
  set(x){
    const was=furthest();A(st,x);const now=furthest();if(now>was&&sel==was)sel=st.stop=now;save();if(run)return;   // never disturb a lesson
    const t=$('lt'),typing=t&&document.activeElement==t;
    if(st.view=='logbook'&&typing){const v=st.log[t.dataset.s]||'';if(t.value!=v)t.value=v}
    else if(st.view=='journey'){const m=$('mapbox').scrollLeft;drawJourney();$('mapbox').scrollLeft=m}
    else ({timeline:drawTime,logbook:drawLog}[st.view]||(()=>{}))();
  }};

/* ---- map: NASA satellite picture, 94 to 142 east and 8 north to 12 south ---- */
const MW=1200,MH=500,px=(lo,la)=>[(lo-94)/48*MW,(8-la)/20*MH];
const PINS=[['Sumatra',104.75,-2.98,-58,4],['Jakarta',106.83,-6.18,-8,-24],['Yogyakarta',110.37,-7.8,-14,36],['Surabaya',112.75,-7.26,6,-24],['Bali',115.1,-8.65,-6,37],['Lombok',117.1,-8.7,42,37],['Kalimantan',113.9,-1.6,0,38],['Sulawesi',119.6,-4.9,0,38],['Maluku',129.9,-4.53,0,38],['Papua',137.5,-4,0,38]];
let sel=Math.min(ST.length-1,Math.max(0,+st.stop||0));
const lessonNo=S=>{let i=0;while(i<S.lessons.length&&S.lessons[i].id in st.done)i++;return i};
const stopDone=S=>testId(S) in st.done,stopOpen=i=>i<ST.length&&(i==0||stopDone(ST[i-1]));
const furthest=()=>{let i=0;while(i<ST.length-1&&stopDone(ST[i]))i++;return i};
const way=[[99.4,4.6],...PINS.map(p=>[p[1],p[2]])];
function boatAt(n){const f=Math.min(PINS.length,n/7),i=Math.min(PINS.length-1,Math.floor(f)),t=f-i,a=px(...way[i]),b=px(...way[i+1]);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
function drawMap(){
  const lane='M'+PINS.map(p=>px(p[1],p[2]).map(v=>v.toFixed(1)).join(',')).join('L'),C=window.Crew,used={};
  const fleet=[...(C?C.players().filter(p=>!p.me):[]),{me:true,name:me(),lessons:Object.keys(st.done).length,id:'me'}].sort((a,b)=>a.lessons-b.lessons);
  const boats=fleet.map(p=>{const [x,y]=boatAt(p.lessons),k=used[p.lessons]=(used[p.lessons]||0)+1;return `<g class="bt" transform="translate(${(x+8+(k-1)*34).toFixed(1)},${(y-74-(k-1)*40).toFixed(1)})"><image href="photos/boat.webp" width="64" height="64"/><text x="32" y="-2">${esc(p.name)}</text><circle cx="54" cy="56" r="7" fill="${C?C.color(p):'#c93f26'}" stroke="#fff" stroke-width="2"/></g>`}).join('');
  $('mapbox').innerHTML=`<div class="mapin"><img src="photos/map.webp" alt="Satellite map of Indonesia" width="1200" height="500"><svg viewBox="0 0 ${MW} ${MH}" role="group" aria-label="Your stops"><path class="sealane" d="${lane}"/>${PINS.map((p,i)=>{const [x,y]=px(p[1],p[2]),op=stopOpen(i),d=ST[i]&&stopDone(ST[i]);return `<g class="pin${d?' done':op?' on':''}${i==sel?' sel':''}" data-p="${i}" tabindex="0" role="button" aria-label="${p[0]}${op?'':', locked'}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle r="${i==sel?21:17}"/><text class="n" y="6">${d?'✓':i+1}</text><text class="l" x="${p[3]}" y="${p[4]}"${p[3]<-40?' text-anchor="end"':''}>${p[0]}</text></g>`}).join('')}${boats}</svg></div>`;
}
const centre=()=>{const b=$('mapbox'),w=b.scrollWidth,[x]=px(PINS[sel][1],PINS[sel][2]);b.scrollLeft=x/MW*w-b.clientWidth/2};
addEventListener('crew',()=>{if(!$('v-journey').hidden){const x=$('mapbox').scrollLeft;drawMap();$('mapbox').scrollLeft=x}});
const pinGo=e=>{const g=e.target.closest('.pin');if(!g||(e.type=='keydown'&&e.key!='Enter'))return;sel=+g.dataset.p;st.stop=sel;save();const x=$('mapbox').scrollLeft;drawJourney();$('mapbox').scrollLeft=x;hero('journey')};
$('mapbox').addEventListener('click',pinGo);$('mapbox').addEventListener('keydown',pinGo);
const due=()=>Object.keys(st.srs).filter(k=>st.srs[k].d<=today()&&wordOf(k));
function stats(){const g=J.state(),d=due().length;$('jstats').innerHTML=`<span class="stat ring" style="--g:${Math.min(1,g.n/g.goal)}">Today <b>${g.n}</b>/${g.goal}</span>${g.days?`<span class="stat"><b>${g.days}</b> day${g.days==1?'':'s'} in a row</span>`:''}<span class="stat"><b lang="id">${esc(g.rank[1])}</b> ${esc(g.rank[2])}</span>${d?`<span class="stat">Review <b>${d}</b></span>`:''}`}
const running=id=>st.run&&st.run.id==id&&st.run.i>0;
function drawJourney(){
  if(sel>=PINS.length)sel=0;stats();drawMap();
  const f=ST[furthest()],n0=lessonNo(f),nx=f.lessons[n0],id=nx?nx.id:testId(f),all=ST.every(stopDone);
  $('nx1').innerHTML=all?'<p style="margin:0"><b lang="id">Luar biasa!</b> You finished the whole first voyage.</p>':`<button type="button" class="les now" data-l="${id}"><span class="no">${nx?n0+1:'★'}</span><span><b>${esc(nx?nx.title:'Test: '+f.name)}</b><small>${esc(f.name)}: ${esc(nx?nx.sub:'twenty questions, you need 80%.')}</small></span><span class="go">${running(id)?'Continue':'Start'}</span></button>`;
  const S=ST[sel],d=due().length;
  if(!S){$('stop').innerHTML=`<h2>${PINS[sel][0]}</h2><p>This stop is not ready yet.</p>`;return}
  const open=stopOpen(sel),n=lessonNo(S),N=S.lessons.length;
  const row=(id,no,t,s2,op)=>{const ok=id in st.done,now=op&&!ok;return `<li><button type="button" class="les${ok?' ok':now?' now':''}" data-l="${id}" ${op?'':'disabled'}><span class="no">${ok?'✓':no}</span><span><b>${esc(t)}</b><small>${esc(s2)}</small></span><span class="go">${running(id)?'Continue':ok?st.done[id]+'%':now?'Start':''}</span></button></li>`};
  $('stop').innerHTML=`<h2>${esc(S.title)}</h2>${pic(shot(S.id,'stop')||shot(S.id,'hero'),'wide')}<p>${esc(S.intro)}</p>${open?'':`<p class="note"><b>Locked.</b> Pass the test of ${esc(ST[sel-1].name)} to sail here.</p>`}${d?`<button type="button" class="les now" data-l="review"><span class="no">${d}</span><span><b>Review first</b><small>${d==1?'One word is':d+' words are'} about to slip away. Catch ${d==1?'it':'them'} now.</small></span><span class="go">Start</span></button>`:''}
  <ol class="path">${S.lessons.map((l,i)=>row(l.id,i+1,l.title,l.sub,open&&i<=n)).join('')}${row(testId(S),'★','Harbour test','Twenty questions. You need 80%.',open&&n>=N)}</ol>
  ${stopDone(S)?`<p class="note">Stop finished! ${st.log[S.id]?'':'There is a letter to write in your logbook.'}</p>`:''}${canTalk()?'':'<p class="note">Listening exercises are off: this device has no Indonesian voice. On Android you can add one under Settings, Text-to-speech.</p>'}
  <p class="note">You are called <b>${esc(me())}</b> in the story. <button type="button" class="chip" id="rename">Change name</button></p>`;
  $('rename').onclick=()=>askName(()=>show('journey'));
}
for(const x of ['stop','nx1'])$(x).addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b&&!b.disabled)start(b.dataset.l)});
addEventListener('joy',()=>{if(!$('v-journey').hidden)stats()});

/* ---- building a lesson ---- */
const WORDS=ALL.flatMap(l=>l.words.map(w=>Object.assign(w,{l:l.id}))),allWords=()=>WORDS,WMAP=new Map(WORDS.map(w=>[w[0],w])),wordOf=id=>WMAP.get(id);
function wordMc(w){const S=stopOf(w.l),pool=shuffle(S.lessons.flatMap(l=>l.words).filter(x=>x[0]!=w[0]&&x[1]!=w[1])).slice(0,3);return{t:'mc',lab:'What does this mean?',q:w[0],big:1,say:w[0],opts:[w[1],...pool.map(x=>x[1])],why:w[2],w:w[0]}}
const wordType=w=>({t:'type',lab:'How do you say this in Bahasa?',q:w[1],big:1,ans:[w[0],...(w[4]||[])],why:w[2],w:w[0]});
const build=s=>({t:'build',lab:'Build the sentence:',q:s[1],ans:[s[0],...s[2]],trap:s[3]});
const write=s=>({t:'type',lab:'Write in Bahasa:',q:s[1],ans:[s[0],...s[2]]});
const hear=s=>({t:'type',lab:'Write what you hear:',hear:s[0],q:'',ans:[s[0]],after:s[1]});
const check=c=>({t:'mc',lab:'Choose the best answer:',q:c[0],opts:c[1],why:c[2]});
function steps(id){
  if(id=='review')return shuffle(due()).slice(0,20).map(wordOf).filter(Boolean).map(wordType);
  if(isTest(id)){const L=stopOf(id).lessons,p=(f,n)=>shuffle(L.flatMap(f)).slice(0,n);return shuffle([...p(l=>l.words.map(wordType),5),...p(l=>l.checks.map(check),4),...p(l=>l.sents.map(build),4),...p(l=>l.sents.map(write),3),...p(l=>[check([l.history.q[0],l.history.q[1],l.history.q[2]])],4)])}
  const l=ALL.find(x=>x.id==id),h=Math.ceil(l.words.length/2),w1=l.words.slice(0,h),w2=l.words.slice(h),s=l.sents;
  return [{t:'scene',l},{t:'choice',l},{t:'why',l},...w1.map(w=>({t:'word',w})),...w1.map(wordMc),...(l.family?[{t:'family',l}]:[]),...w2.map(w=>({t:'word',w})),...w2.map(wordMc),
    ...l.checks.map(check),...s.slice(0,3).map(build),{t:'history',l},check([l.history.q[0],l.history.q[1],l.history.q[2]]),...l.words.map(wordType),...(canTalk()?s.slice(0,2).map(hear):[]),...s.slice(3).map(build),...s.slice(0,3).map(write),{t:'culture',l}];
}

/* ---- running a lesson ---- */
let run=null,phase='ask',cur=null;
function start(id){
  if(id=='su1'&&!st.name)return askName(()=>start('su1'));
  const r=st.run&&st.run.id==id?st.run:null;
  run={id,q:steps(id),i:0,ok:0,no:0,again:[]};
  if(r&&!isTest(id)&&id!='review'){run.i=Math.min(r.i,run.q.length-1);run.ok=r.ok;run.no=r.no}
  if(!run.q.length)return show('journey');
  openLesson();step();
}
function openLesson(){document.body.classList.add('inlesson');for(const v of V)$('v-'+v).hidden=true;$('head').hidden=true;$('v-lesson').hidden=false}
function quit(){if(window.speechSynthesis)try{synth.cancel()}catch(e){}run=null;cur=null;show('journey')}
$('lx').addEventListener('click',quit);
function bar(){const p=run?Math.min(1,run.i/(run.q.length)):1;$('lbar').style.width=p*100+'%';$('lsea').style.setProperty('--p',p)}
function step(){
  if(run.i>=run.q.length)return finish();
  cur=run.q[run.i];phase='ask';if(!isTest(run.id)&&run.id!='review'&&!cur.re){st.run={id:run.id,i:run.i,ok:run.ok,no:run.no};save()}
  bar();({scene:cScene,choice:cChoice,why:cWhy,word:cWord,family:cFamily,history:cHistory,culture:cCulture,mc:cMc,type:cType,build:cBuild}[cur.t])();scrollTo(0,0);
}
const next=()=>{run.i++;step()};
const put=h=>{const c=$('lcard');c.innerHTML=h;c.classList.remove('pop','shake')};
const go=(l='Continue')=>`<div class="foot2"><button type="button" class="main" id="go">${l}</button></div>`;
const bindGo=f=>{$('go').addEventListener('click',f||next);$('go').focus({preventScroll:true})};
function cScene(){const s=cur.l.scene;let n=1;const draw=()=>{put(`<div class="dir">${esc(cur.l.place)}</div><h2>${esc(cur.l.title)}</h2>${pic(shot(cur.l.id,'scene'),'',0)}<p class="set">${esc(s.set)}</p>${s.lines.slice(0,n).map(x=>line(x)).join('')}${go(n<s.lines.length?'Next line':'Continue')}`);talk(s.lines[n-1][1]);bindGo(()=>{if(n<s.lines.length){n++;draw();$('go').scrollIntoView({block:'nearest'})}else next()})};draw()}
function cChoice(){const c=cur.l.scene.choice,o=shuffle(c.opts.map((_,i)=>i));
  put(`<div class="dir">Your turn</div><h2>${esc(c.q)}</h2><div class="opts" id="lo">${o.map((i,n)=>`<button type="button" class="opt" data-i="${i}"><b>${n+1}</b><span lang="id">${esc(c.opts[i][0])}</span></button>`).join('')}</div><div id="lf" aria-live="polite"></div>`);
  $('lo').addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b||phase!='ask')return;phase='done';const x=c.opts[+b.dataset.i];for(const k of $('lo').children){k.disabled=true}b.classList.add(x[2]==2?'good':x[2]?'':'no');x[2]==2?J.good():J.tap();
    $('lf').innerHTML=`<div style="margin-top:16px">${line(['you',x[0],x[1]])}${line([x[3],x[4],x[5]])}</div><div class="fb"><span class="${x[2]?'ok':'bad'}">${['Oops!','Understandable.','Betul! Just right.'][x[2]]}</span><span class="why">${esc(x[6])}</span>${x[2]<2?`<span class="tip">Best answer: <b lang="id">${esc(c.opts[0][0])}</b> ${esc(c.opts[0][6])}</span>`:''}</div>${go()}`;talk(x[4]);bindGo();$('go').scrollIntoView({block:'nearest'})})}
function cWhy(){const w=cur.l.why;put(`<div class="dir">The logic</div><h2>${esc(w.title)}</h2><p>${esc(w.body)}</p><div class="blocks">${w.rows.map(r=>`<div class="blk"><b lang="id">${esc(r[0])}</b><span>${esc(r[1])}</span><small>${esc(r[2]||'')}</small></div>`).join('')}</div><details class="deep"><summary>Go deeper</summary><p>${esc(w.deep)}</p></details>${go()}`);bindGo()}
function cWord(){const w=cur.w;put(`<div class="dir">New word</div>${pic((window.WORDSHOTS||{})[w[0]],'',0)}<div class="word"><p class="prompt" lang="id">${esc(w[0])}</p><p class="en">${esc(w[1])}</p>${w[2]?`<p class="tp">${esc(w[2])}</p>`:''}${w[3]?`<span class="org">From ${esc(w[3])}</span>`:''}<p style="margin-top:14px">${spk(w[0])}</p></div>${go()}`);talk(w[0]);bindGo()}
function cFamily(){const f=cur.l.family;put(`<div class="dir">Word family</div><h2>One root, five words</h2><div class="tree"><span class="root" lang="id">${esc(f.root)}</span><p class="rootn">${esc(f.rootEn)}</p><div class="twigs">${f.members.map(m=>`<div class="twig"${canTalk()?` data-say="${esc(m[1])}"`:''}><b lang="id">${esc(m[1]).replace(esc(f.root),`<em>${esc(f.root)}</em>`)}</b><span>${esc(m[2])}</span><small>${esc(m[3])}</small></div>`).join('')}</div></div><p class="note" style="margin-top:12px">${esc(f.note)}</p>${go()}`);bindGo()}
function cHistory(){const h=cur.l.history;put(`<div class="dir">History of ${esc(stopOf(cur.l.id).name)}</div>${pic(shot(cur.l.id,'history'),'',0)}<h2>${esc(h.year)}: ${esc(h.title)}</h2>${h.text.map(p=>`<p>${esc(p)}</p>`).join('')}<p><b>In the language today:</b> ${esc(h.trace)}</p>${go()}`);bindGo()}
function cCulture(){const c=cur.l.culture;put(`<div class="dir">How people do it</div>${pic(shot(cur.l.id,'culture'),'',0)}<h2>${esc(c.title)}</h2><p>${esc(c.text)}</p>${go('Finish')}`);bindGo()}

/* questions */
function mark(ok){if(cur.re){if(!ok)requeue();return}ok?run.ok++:run.no++;
  if(run.id=='review'&&cur.w){const s=st.srs[cur.w];if(ok){s.b=Math.min(s.b+1,GAPS.length-1);s.d=today()+GAPS[s.b]}else{s.b=0;s.d=today()+1}save()}
  if(!ok&&!test())requeue()}
function requeue(){const c=A({},cur,{re:1});let at=run.i+4;const e=run.q.findIndex((x,i)=>i>run.i&&x.t=='culture');if(e>0)at=Math.min(at,e);run.q.splice(Math.min(at,run.q.length),0,c)}
const wig=ok=>{const c=$('lcard');void c.offsetWidth;c.classList.add(ok?'pop':'shake')};
const test=()=>isTest(run.id);
const fbk=(ok,ans)=>{const w=ok?J.good():J.bad();return `<span class="${ok?'ok':'bad'}"><b class="cheer" lang="id">${esc(w.id)}</b> ${ok?esc(w.en)+(w.run>=3?` <i class="streak">${w.run} in a row</i>`:''):'Not quite.'}</span>${ok&&!cur.after?'':` ${ok?'':'It is:'} <span class="ans" lang="id">${esc(ans)}</span>`}${cur.after?`<span class="tip">${esc(cur.after)}</span>`:''}${cur.why?`<span class="why">💡 ${esc(cur.why)}</span>`:''}${!ok&&!test()?'<span class="tip">This one comes back in a moment.</span>':''}`};
const head=()=>`<div class="meta"><span>${cur.re?'One more time':test()?`Question ${run.i+1} of ${run.q.length}`:'Practice'}</span></div><div class="dir">${cur.lab}</div>${cur.q?`<p class="prompt${cur.big?'':' s'}">${esc(cur.q)}</p>`:''}`;
function cMc(){const o=shuffle(cur.opts.map((_,i)=>i));cur.o=o;put(`${head()}${cur.say?`<p>${spk(cur.say)}</p>`:''}<div class="opts" id="lo">${o.map((i,n)=>`<button type="button" class="opt" data-i="${i}"><b>${n+1}</b><span>${esc(cur.opts[i])}</span></button>`).join('')}</div><div class="fb" id="lf" aria-live="polite"></div><div id="lg"></div>`);
  $('lo').addEventListener('click',e=>{const b=e.target.closest('.opt');if(b)pick(+b.dataset.i)})}
function pick(i){if(phase!='ask')return;phase='done';const ok=i===0;for(const b of $('lo').children){const n=+b.dataset.i;b.disabled=true;if(n===0)b.classList.add('good');else if(n===i)b.classList.add('no')}
  $('lf').innerHTML=fbk(ok,cur.opts[0]);mark(ok);wig(ok);$('lg').innerHTML=go();bindGo();$('go').scrollIntoView({block:'nearest'})}
document.addEventListener('keydown',e=>{if(!run||!cur||cur.t!='mc'||phase!='ask'||e.ctrlKey||e.metaKey||e.altKey)return;const n=+e.key;if(n>=1&&n<=cur.o.length){e.preventDefault();pick(cur.o[n-1])}});
function cType(){put(`${head()}${cur.hear?`<p>${spk(cur.hear,'Play again')}</p>`:''}<form class="row" id="lform"><input type="text" id="lin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer"><button>Check</button></form><div class="fb" id="lf" aria-live="polite"></div><div id="lg"><button type="button" class="ghost" id="lskip">I don't know</button></div>`);
  if(cur.hear)talk(cur.hear);const inp=$('lin');inp.focus({preventScroll:true});
  const end=ok=>{phase='done';inp.disabled=true;$('lform').lastElementChild.disabled=true;$('lf').innerHTML=fbk(ok,cur.ans[0]);mark(ok);wig(ok);if(!cur.hear)talk(cur.ans[0]);$('lg').innerHTML=go();bindGo();$('go').scrollIntoView({block:'nearest'})};
  $('lskip').addEventListener('click',()=>{if(phase!='done')end(false)});
  $('lform').addEventListener('submit',e=>{e.preventDefault();if(phase=='done')return;const v=norm(inp.value);if(!v)return;const a=cur.ans.map(norm);
    if(a.includes(v))return end(true);
    if(phase=='ask'&&a.some(x=>x.length>=4&&lev(x,v)<=(x.length>14?2:1))&&!allWords().some(w=>norm(w[0])==v)){phase='near';$('lf').innerHTML='<span class="bad">Almost!</span> Check the spelling and try once more.';inp.select();return}
    end(false)})}
// names keep their capital: every word that has one in the middle of some sentence
const NAMES=new Set(['Rani','Kak','Bapak','Ibu','Pak','Bu',...ALL.flatMap(l=>l.sents).flatMap(s=>s[0].replace(/[?.!,]/g,'').split(/\s+/).slice(1)).filter(w=>/^[A-Z]/.test(w))]);
function cBuild(){const ws=cur.ans[0].replace(/[?.!,]/g,'').split(/\s+/).map(w=>NAMES.has(w)?w:w.toLowerCase());if(cur.trap)ws.push(cur.trap);
  const tiles=shuffle(ws);let used=[];put(`${head()}<div class="line" id="ll" aria-label="Your sentence"></div><div class="tiles" id="lp"></div><div class="fb" id="lf" aria-live="polite"></div><div id="lg"><div class="foot2"><button type="button" class="main" id="lc">Check</button><button type="button" class="ghost" id="lskip">I don't know</button></div></div>`);
  const draw=()=>{$('ll').innerHTML=used.map((t,n)=>`<button type="button" class="tile" data-n="${n}">${esc(tiles[t])}</button>`).join('');$('lp').innerHTML=tiles.map((w,i)=>used.includes(i)?'':`<button type="button" class="tile" data-i="${i}">${esc(w)}</button>`).join('')};draw();
  $('ll').addEventListener('click',e=>{const b=e.target.closest('.tile');if(b&&phase=='ask'){used.splice(+b.dataset.n,1);draw()}});
  $('lp').addEventListener('click',e=>{const b=e.target.closest('.tile');if(b&&phase=='ask'){used.push(+b.dataset.i);draw()}});
  const end=ok=>{phase='done';$('lf').innerHTML=fbk(ok,cur.ans[0]);mark(ok);wig(ok);talk(cur.ans[0]);$('lg').innerHTML=go();bindGo();$('go').scrollIntoView({block:'nearest'})};
  $('lskip').addEventListener('click',()=>{if(phase=='ask')end(false)});
  $('lc').addEventListener('click',()=>{if(phase=='ask'&&used.length)end(cur.ans.map(norm).includes(norm(used.map(i=>tiles[i]).join(' '))))})}

function finish(){
  const n=run.ok+run.no,p=n?Math.round(run.ok/n*100):100,id=run.id,isT=isTest(id),pass=!isT||p>=80,l=ALL.find(x=>x.id==id),S=stopOf(id),first=!(id in st.done);cur=null;bar();
  let fresh=0;
  if(id!='review'&&pass){st.done[id]=Math.max(st.done[id]||0,p);if(l)for(const w of l.words)if(!st.srs[w[0]]){st.srs[w[0]]={b:0,d:today()+1};fresh++}}
  if(st.run&&st.run.id==id)st.run=null;save();
  if(window.Crew&&pass)Crew.sync(id=='review'?'':isT?'Harbour test '+S.name:l.title);
  const last=isT&&ST[ST.length-1]==S,nextS=isT&&ST[ST.indexOf(S)+1];
  const T=isT?(pass?last?'You sailed the whole route!':`${S.name} is yours!`:'Not there yet'):id=='review'?'Review done':p==100?'Perfect lesson!':'Lesson done!';
  const txt=isT?(pass?(nextS?`${nextS.name} is open now. `:'')+'There is a letter to write in your logbook.':'You need 80%. Repeat the lesson that felt hardest and try again. The questions change every time.'):id=='review'?'The words you knew stay away longer now. The others come back tomorrow.':`Your words come back tomorrow, then after 3 and 7 days, so they stay. New on your timeline: ${l.history.title}.`;
  if(pass){J.fanfare();J.petals(isT?90:45)}
  const cards=Object.keys(PH).filter(k=>PH[k].card),gift=pass&&(first||id=='review')&&cards.some(c=>!J.state().cards.includes(c));
  if(isT&&pass&&nextS){sel=ST.indexOf(nextS);st.stop=sel;save()}
  put(`<div class="done"><p>${esc(T)}</p></div><div class="res"><div><b>${p}%</b>right first time</div><div><b>${run.ok}</b>of ${n} questions</div><div><b>${fresh||Object.keys(st.srs).length}</b>${fresh?'new words':'words met'}</div></div><p>${esc(txt)}</p>${gift?`<div class="gift"><p><b>A gift from the islands.</b> Pick a basket!</p><div class="baskets">${[0,1,2].map(i=>`<button type="button" class="bask" aria-label="Basket ${i+1}"><svg viewBox="0 0 80 70" aria-hidden="true"><path d="M18 30Q40-8 62 30" fill="none" stroke="#8a5a2b" stroke-width="5"/><path d="M8 30H72L63 64Q40 72 17 64Z" fill="#d9a04f"/><path d="M8 30H72M12 41H68M15 52H65M24 30l5 37M40 30v39M56 30l-5 37" stroke="#8a5a2b" stroke-width="2.500" fill="none"/></svg></button>`).join('')}</div></div>`:''}${go(isT&&pass?'Open my logbook':'Back to the map')}`);
  const g=document.querySelector('#lcard .gift');if(g)g.addEventListener('click',e=>{if(!e.target.closest('.bask'))return;const k=J.card(cards);if(!k)return;const x=PH[k];g.innerHTML=`<p><b>New postcard!</b> ${J.state().cards.length} of ${cards.length} in your album.</p>${pic(k,'postcard',0)}<p>${esc(x.card)}</p>`;J.gong();J.bar(5,.15);J.bar(7,.3);J.petals(24);g.scrollIntoView({block:'nearest'})},{once:false});
  run=null;$('lbar').style.width='100%';$('lsea').style.setProperty('--p',1);bindGo(()=>{if(isT&&pass)logSel=S.id;show(isT&&pass?'logbook':'journey')});scrollTo(0,0);
}
function askName(then){openLesson();run=null;cur=null;$('lbar').style.width='0';$('lsea').style.setProperty('--p',0);put(`<div class="dir">Before you board</div><h2>What should people call you?</h2><p>The people in the story will use this name. It stays on this device.</p><form class="row" id="nf"><input type="text" id="nm" maxlength="20" autocomplete="given-name" aria-label="Your name" value="${esc(st.name)}"><button>OK</button></form>`);$('nm').focus({preventScroll:true});
  $('nf').addEventListener('submit',e=>{e.preventDefault();const v=$('nm').value.trim();if(!v)return;st.name=v;save();then()})}

/* ---- album and timeline ---- */
function drawTime(){
  const cards=Object.keys(PH).filter(k=>PH[k].card),mine=J.state().cards.filter(k=>PH[k]).reverse();
  $('album').innerHTML=`<h2>Your album</h2><p>${mine.length} of ${cards.length} postcards. You find one after every new lesson and every review.</p>${mine.length?`<div class="album">${mine.map(k=>`<button type="button" class="thumb" data-k="${k}" aria-label="${esc(PH[k].t)}"><img src="photos/${k}.webp" alt="" loading="lazy" decoding="async"></button>`).join('')}</div><div id="big" aria-live="polite"></div>`:'<p class="note">Finish your first lesson to open a basket.</p>'}<details class="deep"><summary>Who took these photos?</summary><p>All photos come from Wikimedia Commons, where photographers share their work freely. Several won a competition or were chosen as picture of the year. Photos were made smaller. The boat is a museum model of a pinisi on Bintan island, photographed by Lajmmoore (CC BY-SA 4.0) and cut out of its background. The satellite map is by NASA.</p><ul class="cred">${Object.keys(PH).map(k=>`<li><a href="${esc(PH[k].url)}" target="_blank" rel="noopener">${esc(PH[k].t)}</a>: ${esc(PH[k].by)}, ${esc(PH[k].lic)}</li>`).join('')}</ul></details>`;
  const groups=ST.map((S,i)=>[S,S.lessons.filter(l=>l.id in st.done).length,i]).filter(([S,n,i])=>stopOpen(i));
  $('time').innerHTML=`<h2>Your timeline</h2><p>Every lesson opens one moment in the story of Indonesia.</p>${groups.map(([S,n])=>`<h3 class="tlh">${esc(S.name)} <small>${n} of 6</small></h3><ol class="tl">${S.lessons.map(l=>l.id in st.done?`<li><span class="yr">${esc(l.history.year)}</span><h3>${esc(l.history.title)}</h3><p>${esc(l.history.text[0])}</p><details class="deep"><summary>Read it all</summary>${pic(shot(l.id,'history'))}${l.history.text.slice(1).map(p=>`<p>${esc(p)}</p>`).join('')}<p><b>In the language:</b> ${esc(l.history.trace)}</p></details></li>`:`<li class="lock"><span class="yr">${esc(l.history.year)}</span>Opens with the lesson "${esc(l.title)}"</li>`).join('')}</ol>`).join('')}<p class="note">${groups.length<ST.length?`The story goes on in ${esc(ST.slice(groups.length).map(x=>x.name).join(', '))}.`:''}</p>`;
}
$('album').addEventListener('click',e=>{const b=e.target.closest('.thumb');if(!b)return;const k=b.dataset.k;$('big').innerHTML=pic(k,'postcard',0)+`<p>${esc(PH[k].card)}</p>`;J.tap();$('big').scrollIntoView({block:'nearest'})});
/* ---- logbook ---- */
let logSel='';
function drawLog(){
  const ready=ST.filter(S=>lessonNo(S)>=S.lessons.length);
  if(!ready.length){const f=ST[0];$('log').innerHTML=`<h2>Your logbook</h2><p>After the six lessons on ${esc(f.name)} you write your first letter in Bahasa here. You have done ${lessonNo(f)} of 6.</p><div class="foot2"><button type="button" id="lj">Go to the journey</button></div>`;$('lj').onclick=()=>show('journey');return}
  const S=ready.find(x=>x.id==logSel)||ready[ready.length-1],g=S.logbook,min=g.min||15;logSel=S.id;
  $('log').innerHTML=`${ready.length>1?`<div class="chips" id="lsel">${ready.map(x=>`<button type="button" class="chip" data-s="${x.id}" aria-pressed="${x==S}">${esc(x.name)}</button>`).join('')}</div>`:''}<h2>${esc(S.name)}: your letter</h2><p>${esc(g.prompt)}</p><textarea id="lt" data-s="${S.id}" lang="id" spellcheck="false" aria-label="Your letter">${esc(st.log[S.id]||'')}</textarea><ul class="need" id="ln"></ul><div class="foot2"><button type="button" id="lcopy">Copy for my teacher</button></div><p class="note" id="lmsg" aria-live="polite">Saved on this device while you type. The list checks whether something is there, not whether it is correct: ask your teacher for that.</p><details class="deep" style="margin-top:14px"><summary>Show an example letter</summary><p lang="id">${esc(g.model)}</p><p class="note">${esc(g.modelEn)}</p></details>`;
  if($('lsel'))$('lsel').onclick=e=>{const b=e.target.closest('[data-s]');if(b){logSel=b.dataset.s;drawLog()}};
  let had=0;const t=$('lt'),chk=()=>{const v=norm(t.value),n=v?v.split(' ').length:0,L=[...g.need.map(([l,r])=>[l,new RegExp('\\b('+r+')\\b').test(v)]),[`At least ${min} words (now ${n})`,n>=min]],y=L.filter(x=>x[1]).length;$('ln').innerHTML=L.map(([l,o])=>`<li class="${o?'y':''}">${esc(l)}</li>`).join('');return[y,L.length]};had=chk()[0];
  t.addEventListener('input',()=>{st.log[S.id]=t.value;save();const [y,all]=chk();if(y>had){if(y==all){J.fanfare();J.petals(40);J.toast('Suratmu selesai!','Your letter is complete',true)}else J.bar(Math.min(9,y+2))}had=y});
  $('lcopy').addEventListener('click',async()=>{let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){t.select();try{ok=document.execCommand('copy')}catch(x){}}$('lmsg').textContent=ok?'Copied. Paste it in a message to your teacher.':'Copying did not work. Select the text and copy it yourself.'});
}
addEventListener('pageshow',()=>{if(!run&&st.view=='journey'&&!$('v-journey').hidden)drawJourney()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('v-journey').hidden)drawJourney()});
$('snd').addEventListener('click',()=>{J.toggle();snd()});const snd=()=>{$('snd').setAttribute('aria-pressed',String(!J.mute));$('snd').setAttribute('aria-label',J.mute?'Sound is off':'Sound is on')};snd();
show(st.view);centre();addEventListener('load',centre);
}
