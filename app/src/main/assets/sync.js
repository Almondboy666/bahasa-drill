/* One journey on every device. Each part of the app hands over its progress (window.Save.*); this file merges it with
   the copy on the server. Merging looks at what changed here and what changed there since the last time, so nothing is lost. */
{
const KEY='bahasa-sync-v1',obj=x=>x&&typeof x=='object'&&!Array.isArray(x)?x:{};
const load=()=>{try{return obj(JSON.parse(localStorage.getItem(KEY)))}catch(e){return{}}};
let S=Object.assign({dev:'',v:0,base:null,tot:{},day:0,n:{}},load());
if(!S.dev)S.dev=Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(36)).join('').slice(0,9);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const sorted=x=>x&&typeof x=='object'?Array.isArray(x)?x.map(sorted):Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
const str=x=>x===undefined?'':JSON.stringify(sorted(x)),same=(a,b)=>str(a)==str(b);
const sum=(m,not)=>Object.keys(m).reduce((a,k)=>k==not?a:a+m[k],0);
const int=(x,max)=>Math.min(max,Math.max(0,Math.floor(Number(x))||0));
/* what comes from the server is only trusted after this */
function tidy(d,know){
  d=obj(d);const pick=(m,ok,f)=>{const o={};for(const k of Object.keys(obj(m)))if(ok(k)){const v=f(m[k]);if(v!==undefined)o[k]=v}return o};
  const dev=k=>/^[a-z0-9]{4,12}$/.test(k),r=obj(d.run);
  return{f:1,name:String(d.name||'').slice(0,40),done:pick(d.done,know.lesson,v=>int(v,100)),srs:pick(d.srs,know.word,v=>({b:int(obj(v).b,4),d:int(obj(v).d,99999)})),
    log:pick(d.log,know.stop,v=>typeof v=='string'?v.slice(0,20000):undefined),run:know.lesson(r.id)?{id:r.id,i:int(r.i,500),ok:int(r.ok,500),no:int(r.no,500)}:null,
    p:pick(d.p,k=>k.length<=80&&k!='__proto__',v=>int(v,1e4)),pbest:int(d.pbest,1e5),best:int(d.best,1e5),last:int(d.last,99999),days:int(d.days,99999),
    cards:[...new Set(Array.isArray(d.cards)?d.cards.filter(know.card):[])].sort(),tot:pick(d.tot,dev,v=>int(v,1e7)),day:int(d.day,99999),n:pick(d.n,dev,v=>int(v,1e5))};
}
/* per item: changed on one side, then take that side. Changed on both, then the rule decides. */
function three(b,l,r,rule){const o={};b=obj(b);for(const k of new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])){
  const v=same(l[k],r[k])||same(r[k],b[k])?l[k]:same(l[k],b[k])?r[k]:l[k]===undefined?r[k]:r[k]===undefined?l[k]:rule(l[k],r[k]);if(v!==undefined)o[k]=v}return o}
const most=(a,b)=>{const o={...a};for(const k in b)o[k]=Math.max(o[k]||0,b[k]);return o};
const letters=(a,b)=>{const x=a.trim(),y=b.trim();return x.includes(y)?a:y.includes(x)?b:a+'\n\n'+b};
function merge(b,l,r){
  b=obj(b);const [new_,old]=l.last>=r.last?[l,r]:[r,l];
  const o={f:1,name:l.name==b.name&&r.name?r.name:l.name||r.name,done:three({},l.done,r.done,Math.max),srs:three(b.srs,l.srs,r.srs,(x,y)=>x.d>y.d||(x.d==y.d&&x.b>=y.b)?x:y),log:three(b.log,l.log,r.log,letters),
    run:same(l.run,b.run||null)?r.run:l.run,p:three(b.p,l.p,r.p,Math.max),pbest:Math.max(l.pbest,r.pbest),best:Math.max(l.best,r.best),last:new_.last,
    days:old.last&&old.last>=new_.last-new_.days?Math.max(new_.days,old.days+new_.last-old.last):new_.days,cards:[...new Set([...l.cards,...r.cards])].sort(),
    tot:most(l.tot,r.tot),day:Math.max(l.day,r.day),n:l.day==r.day?most(l.n,r.n):l.day>r.day?l.n:r.n};
  if(o.run&&o.run.id in o.done&&!(o.run.id in(same(o.run,l.run)?l:r).done))o.run=null;   // finished on the other device
  return o;
}
function local(){
  const a=window.Save,j=a.journey.get(),p=a.practice.get(),y=a.joy.get(),n=S.day==y.day?S.n:{};
  return{f:1,name:j.name||'',done:{...j.done},srs:sorted(j.srs),log:{...j.log},run:j.run?{...j.run}:null,p:{...p.p},pbest:p.best||0,best:y.best||0,last:y.last||0,days:y.days||0,cards:y.cards.slice().sort(),
    tot:{...S.tot,[S.dev]:Math.max(S.tot[S.dev]||0,y.total-sum(S.tot,S.dev))},day:y.day||0,n:{...n,[S.dev]:Math.max(n[S.dev]||0,y.n-sum(n,S.dev))}};
}
function put(d){
  const a=window.Save;S.tot=d.tot;S.day=d.day;S.n=d.n;save();
  a.joy.set({best:d.best,last:d.last,days:d.days,cards:d.cards.slice(),total:sum(d.tot),day:d.day,n:sum(d.n)});a.practice.set({p:{...d.p},best:d.pbest});
  a.journey.set({name:d.name,done:{...d.done},srs:sorted(d.srs),log:{...d.log},run:d.run?{...d.run}:null});
}
window.Sync={merge,tidy,local,get v(){return S.v},ready:()=>!!(window.Save&&Save.journey&&Save.practice&&Save.joy),
  changed:()=>!same(local(),S.base),
  sent(d,v){S.base=d;S.v=v;S.tot=most(S.tot,d.tot);if(S.day==d.day)S.n=most(S.n,d.n);else if(d.day>S.day){S.day=d.day;S.n={...d.n}}save()},
  /* a newer copy from the server; true when something changed on this device */
  got(raw,v){if(!raw){S.base=null;S.v=v;save();return false}
    const r=tidy(raw,Save.journey.know),l=local(),m=merge(S.base,l,r),ch=!same(m,l);if(ch)put(m);S.base=r;S.v=v;save();return ch},
  forget(){S.base=null;S.v=0;save()}};
save();
}
