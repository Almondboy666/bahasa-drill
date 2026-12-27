/* Joy: sounds, compliments, streaks, daily goal, ranks and surprises. Loaded before the pages that use it. */
{
const KEY='bahasa-joy-v1',$=id=>document.getElementById(id);
let j={mute:false,day:0,n:0,days:0,last:0,best:0,cards:[],total:0,rank:0};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s=='object')j=Object.assign(j,s)}catch(e){}
if(!Array.isArray(j.cards))j.cards=[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(j))}catch(e){}};
const today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const GOAL=30;
/* ---- sound: a small gamelan. Notes follow the slendro scale, each bar has a slightly detuned twin so it shimmers. ---- */
let ac=null;const SCALE=[0,2.4,4.800,7.200,9.600,12,14.400,16.800,19.200,21.600,24];
const ctx=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state=='suspended')ac.resume();return ac}catch(e){return null}};
function bar(step,at=0,vol=.22,len=1.1,base=440){
  const a=ctx();if(!a||j.mute)return;const t=a.currentTime+at,f=base*2**(SCALE[Math.max(0,Math.min(SCALE.length-1,step))]/12);
  for(const [m,v,l] of [[1,1,1],[1.007,.7,1],[2.76,.32,.35],[5.4,.12,.15]]){const o=a.createOscillator(),g=a.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+len*l);o.connect(g).connect(a.destination);o.start(t);o.stop(t+len*l+.05)}
}
const gong=(at=0,vol=.3)=>bar(0,at,vol,3.2,98);
const buzz=p=>{try{navigator.vibrate&&!j.mute&&navigator.vibrate(p)}catch(e){}};
addEventListener('pointerdown',ctx,{once:true});
/* ---- words of praise: you learn them on the way ---- */
const P1=[['Betul!','Correct!'],['Bagus!','Good!'],['Mantap!','Solid!'],['Pintar!','Smart!'],['Tepat!','Exactly!'],['Sip!','Nice one!'],['Asyik!','Fun!'],['Oke banget!','Very okay!']],
 P2=[['Keren!','Cool!'],['Hebat!','Great!'],['Jago!','You\'re a pro!'],['Lancar!','Fluent!'],['Mantap jiwa!','Awesome!'],['Kamu bisa!','You can do it!']],
 P3=[['Luar biasa!','Extraordinary!'],['Gila, keren!','Crazy good!'],['Sempurna!','Perfect!'],['Juara!','Champion!'],['Dahsyat!','Tremendous!']],
 UP=[['Hampir!','Almost!'],['Tidak apa-apa!','No problem!'],['Coba lagi!','Try again!'],['Santai saja!','Take it easy!'],['Pelan-pelan!','Slowly does it!']];
let lastP='';const pickP=a=>{let x;do x=a[Math.floor(Math.random()*a.length)];while(a.length>1&&x[0]==lastP);lastP=x[0];return x};
const RANKS=[[0,'Penumpang','Passenger'],[60,'Pelaut','Sailor'],[200,'Nelayan','Fisherman'],[450,'Juru mudi','Helmsman'],[900,'Nakhoda','Captain'],[1800,'Penjelajah','Explorer'],[3500,'Laksamana','Admiral']];
const rankOf=n=>{let i=0;while(i+1<RANKS.length&&n>=RANKS[i+1][0])i++;return i};
/* ---- petals ---- */
function petals(n){
  if(calm())return;const box=document.createElement('div');box.className='petals';box.setAttribute('aria-hidden','true');
  const C=['#fff','#ffd9e2','#f6b02c','#ff9468','#fff6e0'];
  box.innerHTML=Array.from({length:n},()=>`<i style="left:${Math.random()*100}%;background:${C[Math.floor(Math.random()*C.length)]};--x:${(Math.random()*160-80).toFixed(0)}px;--r:${(Math.random()*720-360).toFixed(0)}deg;animation-duration:${(1.6+Math.random()*1.6).toFixed(2)}s;animation-delay:${(Math.random()*.35).toFixed(2)}s"></i>`).join('');
  document.body.append(box);setTimeout(()=>box.remove(),3800);
}
let tt=0;function toast(a,b,big){
  let t=$('praise');if(!t){t=document.createElement('div');t.id='praise';t.setAttribute('role','status');document.body.append(t)}
  t.className=big?'big':'';t.innerHTML='<b lang="id"></b><span></span>';t.firstChild.textContent=a;t.lastChild.textContent=b;void t.offsetWidth;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),big?2400:1300);
}
(window.Save=window.Save||{}).joy={get:()=>j,set(x){Object.assign(j,x);j.rank=Math.max(j.rank,rankOf(j.total));save();dispatchEvent(new Event('joy'))}};
let run=0;
const Joy=window.Joy={
  get mute(){return j.mute},toggle(){j.mute=!j.mute;save();if(!j.mute)Joy.tap();return j.mute},
  tap(){bar(2,0,.1,.3)},
  good(){
    run++;const d=today();if(j.day!=d){j.day=d;j.n=0}j.n++;j.total++;if(run>j.best)j.best=run;
    const s=(run-1)%8;bar(s,0);bar(s+2,.09,.18);buzz(18);
    const goal=j.n==GOAL,r=rankOf(j.total),up=r>j.rank;j.rank=Math.max(j.rank,r);
    if(j.n==1){const gap=d-j.last;j.days=gap==1||(gap==2&&j.days>1)?j.days+1:gap==0?j.days:1;j.last=d}
    save();let x;
    if(up){x=['Naik pangkat: '+RANKS[r][1]+'!','You are now a '+RANKS[r][2].toLowerCase()];Joy.fanfare();petals(60);toast(...x,true)}
    else if(goal){x=['Target tercapai!','Daily goal reached: '+GOAL+' right answers'];Joy.fanfare();petals(50);toast(...x,true)}
    else if(run>=5&&run%5==0){x=pickP(P3);[0,2,4,6].forEach((k,i)=>bar(s%4+k,.18+i*.07,.16));petals(run>=10?45:26);buzz([20,40,30]);toast(x[0],run+' in a row!',true)}
    else x=pickP(run>=3?P2:P1);
    dispatchEvent(new Event('joy'));return{id:x[0],en:x[1],run};
  },
  bad(){run=0;bar(1,0,.12,.5,220);bar(0,.13,.12,.7,220);buzz([12,50,12]);const x=pickP(UP);return{id:x[0],en:x[1],run}},
  fanfare(){gong();[0,2,4,5,7,9].forEach((k,i)=>bar(k,.1+i*.09,.2,1.4));bar(5,.75,.2,2);bar(10,.75,.16,2);buzz([30,60,30,60,60])},
  petals,toast,gong,bar,
  state(){const d=today(),r=rankOf(j.total),nx=RANKS[r+1];return{n:j.day==d?j.n:0,goal:GOAL,days:d-j.last<=(j.days>1?2:1)?j.days:0,best:j.best,total:j.total,rank:RANKS[r],next:nx,to:nx?nx[0]-j.total:0,cards:j.cards}},
  /* a surprise postcard: never the same one twice until you have them all */
  card(all){const left=all.filter(c=>!j.cards.includes(c));if(!left.length)return null;const c=left[Math.floor(Math.random()*left.length)];j.cards.push(c);save();return c}
};
}
