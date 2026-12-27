// node tools/check_content.js [stop ...]   Checks lesson files for mistakes a learner would run into.
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'../app/src/main/assets/data');
global.window={};const ORDER=['sumatra','jakarta','yogyakarta','surabaya','bali','lombok','kalimantan','sulawesi','maluku','papua'];
for(const f of ORDER)if(fs.existsSync(`${dir}/${f}.js`))require(`${dir}/${f}.js`);
const S=window.STOPS,want=process.argv.slice(2),n=x=>String(x).toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const CAST=['hasan','sari','rani','dewi','budi','maya','agus','made','wayan','lalu','intan','andi','nona','yosef','you'];
let err=[],E=(...a)=>err.push(a.join(' '));const seen={},ens={};
for(const id of ORDER){const s=S[id];if(!s)continue;const on=!want.length||want.includes(id),e=(...a)=>{if(on)E(id,...a)};
  if(s.lessons.length!==6)e('needs 6 lessons');
  for(const k of ['id','name','place','title','intro','prefix','lessons','logbook'])if(!s[k])e('missing',k);
  s.lessons.forEach((l,i)=>{const L=l.id;if(l.id!==s.prefix+(i+1))e('lesson id',l.id);
    for(const k of ['title','sub','place','scene','why','words','checks','sents','culture','history'])if(!l[k])return e(L,'missing',k);
    if(l.words.length<8||l.words.length>11)e(L,'words',l.words.length);if(l.checks.length<3)e(L,'needs 3+ checks');if(l.sents.length!==5)e(L,'needs exactly 5 sentences');
    if(l.scene.lines.length<4||l.scene.lines.length>7)e(L,'scene lines',l.scene.lines.length);
    for(const x of l.scene.lines){if(!CAST.includes(x[0]))e(L,'speaker',x[0]);if(x.length!==3)e(L,'scene line shape')}
    const o=l.scene.choice.opts;if(o.length!==3||o[0][2]!==2||o.some(x=>x.length!==7||!CAST.includes(x[3])))e(L,'choice: 3 options of 7 items, first one is the best (2)');
    if(o.filter(x=>x[2]===2).length!==1)e(L,'choice: exactly one best answer');
    for(const w of l.words){const k=n(w[0]);if(w.length<3||w.length>5)e(L,'word shape',w[0]);if(seen[k])e(L,'word already taught in',seen[k],':',w[0]);else seen[k]=L;const m=n(w[1]);if(ens[m])e(L,'same English as',ens[m],':',w[1]);else ens[m]=w[0];if(w[4]&&!Array.isArray(w[4]))e(L,'alternatives must be a list',w[0])}
    for(const c of [...l.checks,[l.history.q[0],l.history.q[1],l.history.q[2]]]){if(!Array.isArray(c[1])||c[1].length<3||new Set(c[1].map(String)).size!==c[1].length)e(L,'check options',c[0]);if(!c[2])e(L,'check without explanation',c[0])}
    for(const x of l.sents){if(!Array.isArray(x[2])||typeof x[3]!=='string')e(L,'sentence shape',x[0]);else{const t=n(x[0]).split(' ');if(t.length<2||t.length>10)e(L,'sentence length',x[0]);if(t.includes(n(x[3])))e(L,'trap word is in the sentence',x[0]);if(/-/.test(x[3]))e(L,'trap with hyphen',x[3])}}
    const h=l.history;for(const k of ['year','key','title','text','q','trace'])if(!h[k])e(L,'history missing',k);if(!Array.isArray(h.text)||h.text.length<2||h.text.length>4)e(L,'history: 2-4 paragraphs');
    if(!l.why.rows.length||!l.why.deep)e(L,'why incomplete');if(!l.culture.title||!l.culture.text)e(L,'culture');
    if(/[—–]/.test(JSON.stringify(l).replace(/\w–\d/g,'')))e(L,'no dashes as punctuation, use a comma or colon');
  });
  if(!s.lessons.some(l=>l.family))e('one lesson needs a word family');
  for(const l of s.lessons)if(l.family){const f=l.family;if(!f.root||!f.rootEn||!f.note||f.members.length<4||f.members.some(m=>m.length!==4||!m[1].includes(f.root)&&!f.loose))e(l.id,'family: every member contains the root (or set loose:true when the first letter changes)')}
  const g=s.logbook;if(!g.prompt||!g.need||!g.model||!g.modelEn)e('logbook incomplete');else{for(const [a,r] of g.need)if(!new RegExp('\\b('+r+')\\b').test(n(g.model)))e('logbook model misses:',a);if(n(g.model).split(' ').length<(g.min||15))e('logbook model too short')}
}
console.log(err.length?err.join('\n'):'content ok: '+Object.keys(S).join(', ')+', '+Object.keys(seen).length+' words');process.exitCode=err.length?1:0;
