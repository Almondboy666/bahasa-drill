/* The journey: map, lessons, review, timeline, logbook. Content lives in data/*.js */
{
const $=id=>document.getElementById(id),A=Object.assign;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));p=q}return p[b.length]};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const DAY=864e5,today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/DAY)};
const KEY='bahasa-journey-v1',GAPS=[1,3,7,21,60];
const S=window.STOPS.sumatra;
// st: name, done{lessonId:best%}, run{id,i,ok,no}, srs{word:{b,d}}, log{stop:text}, days[]
let st={name:'',done:{},run:null,srs:{},log:{},view:'journey'};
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
  you:['You',face('#189aa0','#e2b48a','<path d="M13 18q1-10 11-10t11 10l4 1.500H13z" fill="#f6b02c"/>')]};
const line=([w,id,en],sh)=>`<div class="say${w=='you'?' me':''}">${w=='you'?'':WHO[w][1]}<div class="bub"${canTalk()?` data-say="${esc(id)}" role="button" tabindex="0"`:''}><b>${w=='you'?esc(me()):WHO[w][0]}</b><i lang="id">${esc(fill(id))}</i>${sh===false?'':`<small>${esc(fill(en))}</small>`}</div>${w=='you'?WHO.you[1]:''}</div>`;

/* ---- views ---- */
const V=['journey','practice','crew','timeline','logbook'],SUB={journey:'Learn the language, island by island.',practice:'Free practice with everything so far.',crew:'Who reaches the island first?',timeline:'Your timeline grows with every lesson.',logbook:'Write your own Bahasa.'};
function show(v){
  if(!V.includes(v))v='journey';st.view=v;save();document.body.classList.remove('inlesson');$('v-lesson').hidden=true;$('head').hidden=false;
  for(const x of V)$('v-'+x).hidden=x!=v;
  for(const b of document.querySelectorAll('.nav button'))b.dataset.v==v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
  $('sub').textContent=SUB[v];({journey:drawJourney,timeline:drawTime,logbook:drawLog,crew:()=>window.Crew&&Crew.draw()}[v]||(()=>{}))();scrollTo(0,0);
}
$('nav').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)show(b.dataset.v)});

/* ---- map ---- */
const px=(lo,la)=>[((lo-94.300)*25).toFixed(1),((7.600-la)*25).toFixed(1)];
const L={sumatra:'95.3,5.6 97.5,5.2 98.7,3.8 100.3,2.6 101.5,1.8 103,.5 103.8,-.9 104.6,-1.9 105.9,-2.9 105.8,-4.5 105.7,-5.8 104.6,-5.8 103.4,-4.9 102.2,-3.8 101,-2.5 100.4,-1.1 99.2,.3 98.7,1.7 97.6,2.7 96.3,3.8 95.4,4.8',java:'105.2,-6.8 106,-5.9 107,-6 108.4,-6.6 109.5,-6.9 110.8,-6.4 111.6,-6.7 112.7,-6.9 113.2,-7.7 114.4,-7.8 114.5,-8.7 113,-8.4 111.5,-8.3 110,-7.9 108.5,-7.8 106.8,-7.4',mad:'112.8,-7.1 114,-6.9 113.8,-7.2',bali:'114.6,-8.2 115.2,-8.1 115.7,-8.4 115.2,-8.8',lombok:'115.9,-8.4 116.4,-8.25 116.7,-8.5 116.4,-8.9 115.9,-8.8',sumbawa:'116.9,-8.5 117.7,-8.3 118.3,-8.3 119.1,-8.5 118.3,-8.8 117,-9.1',flores:'119.9,-8.5 121.5,-8.5 122.9,-8.2 122.7,-8.6 121.2,-8.9 119.9,-8.8',sumba:'119,-9.5 120,-9.4 120.8,-10 120.3,-10.3 119.3,-9.9',timor:'123.5,-10.3 124.5,-9.2 126,-8.5 127.2,-8.4 126,-9.1 124.6,-10.1',borneo:'109,1.5 109.6,2 111.3,2.4 113,3.2 114.2,4.6 116,6 117,6.9 118.5,5.6 119.2,5.2 118,4.2 117.8,2.8 118.9,1 117.6,.5 117.4,-.8 116.4,-1.8 116.3,-3.2 115,-4 114.5,-3.5 113,-3.1 111.7,-3.4 110.2,-2.9 109.9,-1.3 109.1,-.3 109,.6',sulawesi:'119.8,.8 121,1.3 123,.95 124.6,1.6 125.2,1.5 124.4,.4 123,.5 121.2,.45 120.2,.3 120.1,-.7 121,-1.4 121.9,-.9 123.3,-.9 123.2,-1.1 121.7,-1.9 122.4,-3.2 122.9,-4.2 122.2,-4.8 121.5,-4.4 121.1,-2.8 120.4,-3 120.4,-5.5 119.5,-5.5 119.6,-4 118.9,-3 119.2,-2 119.8,-.8 119.7,.2',halma:'127.5,1 128,2 127.9,1.1 128.7,1.4 128.1,.5 128.6,.3 128,0 128.3,-.8 127.7,-.2',seram:'128,-3.2 129.5,-2.8 130.8,-3.3 130,-3.5 128.3,-3.4',buru:'126.1,-3.2 127.1,-3.2 126.9,-3.8 126.2,-3.6',papua:'131,-.9 132.4,-.4 133.9,-.8 134.2,-2.4 135,-3.3 136.5,-2.2 137.8,-1.5 139.5,-2.3 141,-2.6 141,-9.1 139.5,-8.2 138.2,-8.3 138.9,-7 138,-5.6 136,-4.6 134.2,-3.9 133,-4.1 132.8,-3 133.8,-2.4 132.4,-2.2 131.2,-1.5'};
const PINS=[['Sumatra',104.75,-2.98,'Greetings and introductions','sumatra'],['Jakarta',106.8,-6.2,'Family, numbers and possession'],['Yogyakarta',110.3,-7.7,'Questions, the clock and the days'],['Surabaya',112.7,-7.3,'Past, present and future'],['Bali',115.2,-8.5,'Asking the way and travelling'],['Lombok',117,-8.6,'Bargaining and ordering food'],['Kalimantan',113.9,-1.2,'Describing and comparing'],['Sulawesi',119.7,-5,'Verbs with ber- and me-'],['Maluku',129.9,-4.500,'Telling a story'],['Papua',137.6,-4,'Opinions and real conversations']];
const LAB={Sumatra:[-64,6],Jakarta:[14,-27],Yogyakarta:[-8,42],Surabaya:[6,-27],Bali:[-8,42],Lombok:[40,42]};
let sel=0;
function curve(s){const p=s.split(' ').map(x=>px(...x.split(',').map(Number)).map(Number)),n=p.length;let d='';
  for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];d+=(i?'Q':`M${(p[n-1][0]+a[0])/2},${(p[n-1][1]+a[1])/2}Q`)+`${a[0]},${a[1]} ${(a[0]+b[0])/2},${(a[1]+b[1])/2}`}return d+'Z'}
const lessonNo=()=>{let i=0;while(i<S.lessons.length&&S.lessons[i].id in st.done)i++;return i};
const stopDone=()=>'su-test' in st.done;
function drawMap(){
  const lane='M'+PINS.map(p=>px(p[1],p[2]).join(',')).join('L');
  // everyone's boat sails down the strait of Malacca to Palembang
  const way=[[98.6,5.4],[100.6,3.6],[102.6,2.3],[104.5,1],[105.6,-1.2],[106.9,-3]],C=window.Crew,mine={me:true,name:me(),lessons:C?C.mine():lessonNo(),id:'me'};
  const fleet=[...(C?C.players().filter(p=>!p.me):[]),mine].sort((a,b)=>a.lessons-b.lessons),used={};
  const boats=C?fleet.map(p=>{const f=Math.min(1,p.lessons/(S.lessons.length+1))*(way.length-1),i=Math.min(way.length-2,Math.floor(f)),t=f-i,[x,y]=px(way[i][0]+(way[i+1][0]-way[i][0])*t,way[i][1]+(way[i+1][1]-way[i][1])*t).map(Number),k=used[p.lessons]=(used[p.lessons]||0)+1;return `<g class="bt" transform="translate(${x+(k-1)*30},${y-(k-1)*46})">${C.boat(C.color(p),52)}<text x="56" y="30">${esc(p.name)}</text></g>`}).join(''):'';
  $('mapbox').innerHTML=`<svg width="780" height="304" viewBox="0 0 1180 460" role="group" aria-label="Map of Indonesia">${Object.keys(L).map(k=>`<path class="isl${k=='sumatra'?' on':''}" d="${curve(L[k])}"/>`).join('')}<path class="sealane" d="${lane}"/>${PINS.map((p,i)=>{const [x,y]=px(p[1],p[2]),o=LAB[p[0]]||[0,44];return `<g class="pin${i==0?(stopDone()?' done':' on'):''}" data-p="${i}" tabindex="0" role="button" aria-label="${p[0]}${i?', not open yet':''}" transform="translate(${x},${y})"><circle r="${i==sel?23:19}"/><text class="n" y="6">${i==0&&stopDone()?'✓':i+1}</text><text x="${o[0]}" y="${o[1]}">${p[0]}</text></g>`}).join('')}${boats}</svg>`;
}
addEventListener('crew',()=>{if(!$('v-journey').hidden){const x=$('mapbox').scrollLeft;drawMap();$('mapbox').scrollLeft=x}});
const pinGo=e=>{const g=e.target.closest('.pin');if(!g||(e.type=='keydown'&&e.key!='Enter'))return;sel=+g.dataset.p;const x=$('mapbox').scrollLeft;drawJourney();$('mapbox').scrollLeft=x};
$('mapbox').addEventListener('click',pinGo);$('mapbox').addEventListener('keydown',pinGo);
const due=()=>Object.keys(st.srs).filter(k=>st.srs[k].d<=today());
function drawJourney(){
  const n=lessonNo(),N=S.lessons.length,words=Object.keys(st.srs).length,d=due().length;
  $('jstats').innerHTML=`<span class="stat">Lessons <b>${n}</b>/${N}</span><span class="stat">Words met <b>${words}</b></span><span class="stat">To review <b>${d}</b></span>`;
  drawMap();
  const nx=S.lessons[n],id=nx?nx.id:'su-test',go1=st.run&&st.run.id==id&&st.run.i>0;$('nx1').innerHTML=nx||!stopDone()?`<button type="button" class="les now" data-l="${id}"><span class="no">${nx?n+1:'★'}</span><span><b>${esc(nx?nx.title:'Harbour test')}</b><small>${esc(nx?nx.sub:'Twenty questions. You need 80%.')}</small></span><span class="go">${go1?'Continue':'Start'}</span></button>`:'<p style="margin:0">Sumatra is finished. Selamat!</p>';
  if(sel){const p=PINS[sel];$('stop').innerHTML=`<h2>${p[0]}</h2><p>${p[3]}.</p><p class="note">This stop is not built yet. Sumatra is open now.</p><div class="foot2"><button type="button" id="back0">Back to Sumatra</button></div>`;$('back0').onclick=()=>{sel=0;drawJourney()};return}
  const row=(id,no,t,s,open)=>{const ok=id in st.done,now=open&&!ok,run=st.run&&st.run.id==id&&st.run.i>0;return `<li><button type="button" class="les${ok?' ok':now?' now':''}" data-l="${id}" ${open?'':'disabled'}><span class="no">${ok?'✓':no}</span><span><b>${esc(t)}</b><small>${esc(s)}</small></span><span class="go">${run?'Continue':ok?st.done[id]+'%':now?'Start':''}</span></button></li>`};
  $('stop').innerHTML=`<h2>${esc(S.title)}</h2><p>${esc(S.intro)}</p>${d?`<button type="button" class="les now" data-l="review"><span class="no">${d}</span><span><b>Review first</b><small>${d==1?'One word is':d+' words are'} about to slip away. Catch ${d==1?'it':'them'} now.</small></span><span class="go">Start</span></button>`:''}
  <ol class="path">${S.lessons.map((l,i)=>row(l.id,i+1,l.title,l.sub,i<=n)).join('')}${row('su-test','★','Harbour test','Twenty questions. You need 80%.',n>=N)}</ol>
  ${stopDone()?'<p class="note">Stop finished! Now write to Bu Sari in your logbook.</p>':''}${canTalk()?'':'<p class="note">Listening exercises are off: this device has no Indonesian voice. On Android you can add one under Settings, Text-to-speech.</p>'}
  <p class="note">You are called <b>${esc(me())}</b> in the story. <button type="button" class="chip" id="rename">Change name</button></p>`;
  $('rename').onclick=()=>askName(()=>show('journey'));
}
for(const x of ['stop','nx1'])$(x).addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b&&!b.disabled)start(b.dataset.l)});

/* ---- building a lesson ---- */
const allWords=()=>S.lessons.flatMap(l=>l.words),wordOf=id=>allWords().find(w=>w[0]==id);
function wordMc(w){const pool=shuffle(allWords().filter(x=>x[0]!=w[0]&&x[1]!=w[1])).slice(0,3);return{t:'mc',lab:'What does this mean?',q:w[0],big:1,say:w[0],opts:[w[1],...pool.map(x=>x[1])],why:w[2],w:w[0]}}
const wordType=w=>({t:'type',lab:'How do you say this in Bahasa?',q:w[1],big:1,ans:[w[0],...(w[4]||[])],why:w[2],w:w[0]});
const build=s=>({t:'build',lab:'Build the sentence:',q:s[1],ans:[s[0],...s[2]],trap:s[3]});
const write=s=>({t:'type',lab:'Write in Bahasa:',q:s[1],ans:[s[0],...s[2]]});
const hear=s=>({t:'type',lab:'Write what you hear:',hear:s[0],q:'',ans:[s[0]],after:s[1]});
const check=c=>({t:'mc',lab:'Choose the best answer:',q:c[0],opts:c[1],why:c[2]});
function steps(id){
  if(id=='review')return shuffle(due()).slice(0,20).map(wordOf).filter(Boolean).map(wordType);
  if(id=='su-test'){const L=S.lessons,p=(f,n)=>shuffle(L.flatMap(f)).slice(0,n);return shuffle([...p(l=>l.words.map(wordType),5),...p(l=>l.checks.map(check),4),...p(l=>l.sents.map(build),4),...p(l=>l.sents.map(write),3),...p(l=>[check([l.history.q[0],l.history.q[1],l.history.q[2]])],4)])}
  const l=S.lessons.find(x=>x.id==id),h=Math.ceil(l.words.length/2),w1=l.words.slice(0,h),w2=l.words.slice(h),s=l.sents;
  return [{t:'scene',l},{t:'choice',l},{t:'why',l},...w1.map(w=>({t:'word',w})),...w1.map(wordMc),...(l.family?[{t:'family',l}]:[]),...w2.map(w=>({t:'word',w})),...w2.map(wordMc),
    ...l.checks.map(check),...s.slice(0,3).map(build),{t:'history',l},check([l.history.q[0],l.history.q[1],l.history.q[2]]),...l.words.map(wordType),...(canTalk()?s.slice(0,2).map(hear):[]),...s.slice(3).map(build),...s.slice(0,3).map(write),{t:'culture',l}];
}

/* ---- running a lesson ---- */
let run=null,phase='ask',cur=null;
function start(id){
  if(id=='su1'&&!st.name)return askName(()=>start('su1'));
  const r=st.run&&st.run.id==id?st.run:null;
  run={id,q:steps(id),i:0,ok:0,no:0,again:[]};
  if(r&&id!='su-test'&&id!='review'){run.i=Math.min(r.i,run.q.length-1);run.ok=r.ok;run.no=r.no}
  if(!run.q.length)return show('journey');
  openLesson();step();
}
function openLesson(){document.body.classList.add('inlesson');for(const v of V)$('v-'+v).hidden=true;$('head').hidden=true;$('v-lesson').hidden=false}
function quit(){if(window.speechSynthesis)try{synth.cancel()}catch(e){}run=null;cur=null;show('journey')}
$('lx').addEventListener('click',quit);
function bar(){const p=run?Math.min(1,run.i/(run.q.length)):1;$('lbar').style.width=p*100+'%';$('lsea').style.setProperty('--p',p)}
function step(){
  if(run.i>=run.q.length)return finish();
  cur=run.q[run.i];phase='ask';if(run.id!='su-test'&&run.id!='review'&&!cur.re){st.run={id:run.id,i:run.i,ok:run.ok,no:run.no};save()}
  bar();({scene:cScene,choice:cChoice,why:cWhy,word:cWord,family:cFamily,history:cHistory,culture:cCulture,mc:cMc,type:cType,build:cBuild}[cur.t])();scrollTo(0,0);
}
const next=()=>{run.i++;step()};
const put=h=>{const c=$('lcard');c.innerHTML=h;c.classList.remove('pop','shake')};
const go=(l='Continue')=>`<div class="foot2"><button type="button" class="main" id="go">${l}</button></div>`;
const bindGo=f=>{$('go').addEventListener('click',f||next);$('go').focus({preventScroll:true})};
function cScene(){const s=cur.l.scene;let n=1;const draw=()=>{put(`<div class="dir">${esc(cur.l.place)}</div><h2>${esc(cur.l.title)}</h2><p class="set">${esc(s.set)}</p>${s.lines.slice(0,n).map(x=>line(x)).join('')}${go(n<s.lines.length?'Next line':'Continue')}`);talk(s.lines[n-1][1]);bindGo(()=>{if(n<s.lines.length){n++;draw();$('go').scrollIntoView({block:'nearest'})}else next()})};draw()}
function cChoice(){const c=cur.l.scene.choice,o=shuffle(c.opts.map((_,i)=>i));
  put(`<div class="dir">Your turn</div><h2>${esc(c.q)}</h2><div class="opts" id="lo">${o.map((i,n)=>`<button type="button" class="opt" data-i="${i}"><b>${n+1}</b><span lang="id">${esc(c.opts[i][0])}</span></button>`).join('')}</div><div id="lf" aria-live="polite"></div>`);
  $('lo').addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b||phase!='ask')return;phase='done';const x=c.opts[+b.dataset.i];for(const k of $('lo').children){k.disabled=true}b.classList.add(x[2]==2?'good':x[2]?'':'no');
    $('lf').innerHTML=`<div style="margin-top:16px">${line(['you',x[0],x[1]])}${line([x[3],x[4],x[5]])}</div><div class="fb"><span class="${x[2]?'ok':'bad'}">${['Oops!','Understandable.','Betul! Just right.'][x[2]]}</span><span class="why">${esc(x[6])}</span>${x[2]<2?`<span class="tip">Best answer: <b lang="id">${esc(c.opts[0][0])}</b> ${esc(c.opts[0][6])}</span>`:''}</div>${go()}`;talk(x[4]);bindGo();$('go').scrollIntoView({block:'nearest'})})}
function cWhy(){const w=cur.l.why;put(`<div class="dir">The logic</div><h2>${esc(w.title)}</h2><p>${esc(w.body)}</p><div class="blocks">${w.rows.map(r=>`<div class="blk"><b lang="id">${esc(r[0])}</b><span>${esc(r[1])}</span><small>${esc(r[2]||'')}</small></div>`).join('')}</div><details class="deep"><summary>Go deeper</summary><p>${esc(w.deep)}</p></details>${go()}`);bindGo()}
function cWord(){const w=cur.w;put(`<div class="dir">New word</div><div class="word"><p class="prompt" lang="id">${esc(w[0])}</p><p class="en">${esc(w[1])}</p>${w[2]?`<p class="tp">${esc(w[2])}</p>`:''}${w[3]?`<span class="org">From ${esc(w[3])}</span>`:''}<p style="margin-top:14px">${spk(w[0])}</p></div>${go()}`);talk(w[0]);bindGo()}
function cFamily(){const f=cur.l.family;put(`<div class="dir">Word family</div><h2>One root, five words</h2><div class="tree"><span class="root" lang="id">${esc(f.root)}</span><p class="rootn">${esc(f.rootEn)}</p><div class="twigs">${f.members.map(m=>`<div class="twig"${canTalk()?` data-say="${esc(m[1])}"`:''}><b lang="id">${esc(m[1]).replace(esc(f.root),`<em>${esc(f.root)}</em>`)}</b><span>${esc(m[2])}</span><small>${esc(m[3])}</small></div>`).join('')}</div></div><p class="note" style="margin-top:12px">${esc(f.note)}</p>${go()}`);bindGo()}
const HARB='<svg class="stone" viewBox="0 0 600 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="600" height="150" fill="#e9b27a"/><circle cx="430" cy="66" r="30" fill="#ffe9b0"/><path d="M0 92Q90 58 190 84T400 78T600 90V150H0z" fill="#7a5a4a"/><path d="M0 104H600V150H0z" fill="#157c87"/><path d="M110 112q50 14 120 0l-14 20h-92z" fill="#4a2413"/><path d="M168 112V42" stroke="#4a2413" stroke-width="4"/><path d="M172 46q46 20 40 58h-40zM164 54q-34 18-32 50h32z" fill="#fff6e0"/><path d="M330 118q34 10 80 0l-10 14h-62z" fill="#4a2413"/><path d="M368 118V72" stroke="#4a2413" stroke-width="3"/><path d="M371 75q30 14 26 38h-26z" fill="#f6b02c"/><path d="M20 126q20-5 40 0t40 0M260 138q20-5 40 0t40 0M470 126q20-5 40 0t40 0" stroke="#8fdcd6" stroke-width="2.500" fill="none"/></svg>';
function cHistory(){const h=cur.l.history;put(`<div class="dir">History of Sumatra</div>${HARB}<h2>${esc(h.year)}: ${esc(h.title)}</h2>${h.text.map(p=>`<p>${esc(p)}</p>`).join('')}<p><b>In the language today:</b> ${esc(h.trace)}</p>${go()}`);bindGo()}
function cCulture(){const c=cur.l.culture;put(`<div class="dir">How people do it</div><h2>${esc(c.title)}</h2><p>${esc(c.text)}</p>${go('Finish')}`);bindGo()}

/* questions */
function mark(ok){if(cur.re){if(!ok)requeue();return}ok?run.ok++:run.no++;
  if(run.id=='review'&&cur.w){const s=st.srs[cur.w];if(ok){s.b=Math.min(s.b+1,GAPS.length-1);s.d=today()+GAPS[s.b]}else{s.b=0;s.d=today()+1}save()}
  if(!ok&&run.id!='su-test')requeue()}
function requeue(){const c=A({},cur,{re:1});let at=run.i+4;const e=run.q.findIndex((x,i)=>i>run.i&&x.t=='culture');if(e>0)at=Math.min(at,e);run.q.splice(Math.min(at,run.q.length),0,c)}
const wig=ok=>{const c=$('lcard');void c.offsetWidth;c.classList.add(ok?'pop':'shake')};
const test=()=>run.id=='su-test';
const fbk=(ok,ans)=>`<span class="${ok?'ok':'bad'}">${ok?'Betul! ✓':'Not quite.'}</span>${ok&&!cur.after?'':` ${ok?'':'It is:'} <span class="ans" lang="id">${esc(ans)}</span>`}${cur.after?`<span class="tip">${esc(cur.after)}</span>`:''}${cur.why?`<span class="why">💡 ${esc(cur.why)}</span>`:''}${!ok&&!test()?'<span class="tip">This one comes back in a moment.</span>':''}`;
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
const PROPER=/^(Palembang|Rani|Sari|Hasan|Amsterdam|Belanda|Indonesia|Bahasa|Bapak|Ibu|Anda|Pak|Bu|Kak)$/;
function cBuild(){const ws=cur.ans[0].replace(/[?.!,]/g,'').split(/\s+/).map(w=>PROPER.test(w)?w:w.toLowerCase());if(cur.trap)ws.push(cur.trap);
  const tiles=shuffle(ws);let used=[];put(`${head()}<div class="line" id="ll" aria-label="Your sentence"></div><div class="tiles" id="lp"></div><div class="fb" id="lf" aria-live="polite"></div><div id="lg"><div class="foot2"><button type="button" class="main" id="lc">Check</button><button type="button" class="ghost" id="lskip">I don't know</button></div></div>`);
  const draw=()=>{$('ll').innerHTML=used.map((t,n)=>`<button type="button" class="tile" data-n="${n}">${esc(tiles[t])}</button>`).join('');$('lp').innerHTML=tiles.map((w,i)=>used.includes(i)?'':`<button type="button" class="tile" data-i="${i}">${esc(w)}</button>`).join('')};draw();
  $('ll').addEventListener('click',e=>{const b=e.target.closest('.tile');if(b&&phase=='ask'){used.splice(+b.dataset.n,1);draw()}});
  $('lp').addEventListener('click',e=>{const b=e.target.closest('.tile');if(b&&phase=='ask'){used.push(+b.dataset.i);draw()}});
  const end=ok=>{phase='done';$('lf').innerHTML=fbk(ok,cur.ans[0]);mark(ok);wig(ok);talk(cur.ans[0]);$('lg').innerHTML=go();bindGo();$('go').scrollIntoView({block:'nearest'})};
  $('lskip').addEventListener('click',()=>{if(phase=='ask')end(false)});
  $('lc').addEventListener('click',()=>{if(phase=='ask'&&used.length)end(cur.ans.map(norm).includes(norm(used.map(i=>tiles[i]).join(' '))))})}

function finish(){
  const n=run.ok+run.no,p=n?Math.round(run.ok/n*100):100,id=run.id,isT=id=='su-test',pass=!isT||p>=80,l=S.lessons.find(x=>x.id==id);cur=null;bar();
  let fresh=0;
  if(id!='review'&&pass){st.done[id]=Math.max(st.done[id]||0,p);if(l)for(const w of l.words)if(!st.srs[w[0]]){st.srs[w[0]]={b:0,d:today()+1};fresh++}}
  if(st.run&&st.run.id==id)st.run=null;save();
  if(window.Crew&&pass)Crew.sync(id=='review'?'':isT?'Harbour test Sumatra':l.title);
  const T=isT?(pass?'You passed the harbour test!':'Not there yet'):id=='review'?'Review done':'Lesson done!';
  const txt=isT?(pass?'Sumatra is yours. One thing left: write to Bu Sari in your logbook.':'You need 80%. Repeat the lesson that felt hardest and try again. The questions change every time.'):id=='review'?'The words you knew stay away longer now. The others come back tomorrow.':`Your words come back tomorrow, then after 3 and 7 days, so they stay. New on your timeline: ${l.history.title}.`;
  put(`<div class="done"><p>${T}</p></div><div class="res"><div><b>${p}%</b>right first time</div><div><b>${run.ok}</b>of ${n} questions</div><div><b>${fresh||Object.keys(st.srs).length}</b>${fresh?'new words':'words met'}</div></div><p>${esc(txt)}</p>${go(isT&&pass?'Open my logbook':'Back to the map')}`);
  run=null;$('lbar').style.width='100%';$('lsea').style.setProperty('--p',1);bindGo(()=>show(isT&&pass?'logbook':'journey'));scrollTo(0,0);
}
function askName(then){openLesson();run=null;cur=null;$('lbar').style.width='0';$('lsea').style.setProperty('--p',0);put(`<div class="dir">Before you board</div><h2>What should people call you?</h2><p>The people in the story will use this name. It stays on this device.</p><form class="row" id="nf"><input type="text" id="nm" maxlength="20" autocomplete="given-name" aria-label="Your name" value="${esc(st.name)}"><button>OK</button></form>`);$('nm').focus({preventScroll:true});
  $('nf').addEventListener('submit',e=>{e.preventDefault();const v=$('nm').value.trim();if(!v)return;st.name=v;save();then()})}

/* ---- timeline ---- */
const LATER=[['1619','Batavia','Opens in Jakarta'],['9th century','Borobudur','Opens in Yogyakarta'],['1945','The battle for independence','Opens in Surabaya'],['1621','Nutmeg and the Banda islands','Opens in Maluku']];
function drawTime(){
  const open=S.lessons.filter(l=>l.id in st.done).length;
  $('time').innerHTML=`<h2>From Sriwijaya to today</h2><p>${open?`You have opened ${open} of ${S.lessons.length} moments on Sumatra.`:'Finish your first lesson to open the first moment.'}</p><ol class="tl">${S.lessons.map(l=>l.id in st.done?`<li><span class="yr">${esc(l.history.year)}</span><h3>${esc(l.history.title)}</h3><p>${esc(l.history.text[0])}</p><p><b>In the language:</b> ${esc(l.history.trace)}</p><details class="deep"><summary>Read it all</summary>${l.history.text.slice(1).map(p=>`<p>${esc(p)}</p>`).join('')}</details></li>`:`<li class="lock"><span class="yr">${esc(l.history.year)}</span>Opens with the lesson "${esc(l.title)}"</li>`).join('')}</ol><h2>Later on your journey</h2><ol class="tl">${LATER.map(x=>`<li class="lock"><span class="yr">${x[0]}</span>${x[1]}. ${x[2]}.</li>`).join('')}</ol>`;
}
/* ---- logbook ---- */
function drawLog(){
  const g=S.logbook,open=lessonNo()>=S.lessons.length;
  if(!open){$('log').innerHTML=`<h2>Your logbook</h2><p>After the six lessons on Sumatra you write your first letter in Bahasa here. You have done ${lessonNo()} of 6.</p><div class="foot2"><button type="button" id="lj">Go to the journey</button></div>`;$('lj').onclick=()=>show('journey');return}
  $('log').innerHTML=`<h2>Sumatra: a letter to Bu Sari</h2><p>${esc(g.prompt)}</p><textarea id="lt" lang="id" spellcheck="false" aria-label="Your letter">${esc(st.log.sumatra||'')}</textarea><ul class="need" id="ln"></ul><div class="foot2"><button type="button" id="lcopy">Copy for my teacher</button></div><p class="note" id="lmsg" aria-live="polite">Saved on this device while you type. The list checks whether something is there, not whether it is correct: ask your teacher for that.</p><details class="deep" style="margin-top:14px"><summary>Show an example letter</summary><p lang="id">${esc(g.model)}</p><p class="note">${esc(g.modelEn)}</p></details>`;
  const t=$('lt'),chk=()=>{const v=norm(t.value),n=v?v.split(' ').length:0;$('ln').innerHTML=g.need.map(([l,r])=>`<li class="${new RegExp('\\b('+r+')\\b').test(v)?'y':''}">${esc(l)}</li>`).join('')+`<li class="${n>=15?'y':''}">At least 15 words (now ${n})</li>`};chk();
  t.addEventListener('input',()=>{st.log.sumatra=t.value;save();chk()});
  $('lcopy').addEventListener('click',async()=>{let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){t.select();try{ok=document.execCommand('copy')}catch(x){}}$('lmsg').textContent=ok?'Copied. Paste it in a message to your teacher.':'Copying did not work. Select the text and copy it yourself.'});
}
addEventListener('pageshow',()=>{if(!run&&st.view=='journey'&&!$('v-journey').hidden)drawJourney()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('v-journey').hidden)drawJourney()});
show(st.view);
const mb=$('mapbox');mb.scrollLeft=0;
}
