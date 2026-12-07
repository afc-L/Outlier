{
const ROUNDS=7,SOLO_MS=25000,SATURN=500;
let roundMs=25000;
const TIERS=[
 {n:'Liftoff',p:10,c:'#2fae6a'},{n:'Low Orbit',p:20,c:'#3d97e0'},{n:'Moonshot',p:35,c:'#5b6cf0'},
 {n:'Red Planet',p:50,c:'#d9534f'},{n:'Gas Giant',p:75,c:'#c74bd6'},{n:'One in a Zillion',p:100,c:'#ff4f7b'}];
// The journey. p = points needed, d = real distance from Earth in km, c = marker colour
const WP=[
 {p:0,n:'Launch pad',d:0,c:'#86d08f'},{p:8,n:'Clouds',d:10,c:'#ffffff'},{p:20,n:'Edge of space',d:100,c:'#5aa9ff'},
 {p:40,n:'Space station',d:400,c:'#cbd5e1'},{p:90,n:'The Moon',d:384400,c:'#e5e7eb'},{p:180,n:'Mars',d:225e6,c:'#e4572e'},
 {p:260,n:'Asteroid belt',d:4e8,c:'#a8a29e'},{p:360,n:'Jupiter',d:6.3e8,c:'#d6a46b'},{p:SATURN,n:'Saturn',d:1.28e9,c:'#e8c98a'}];
const MAJOR=new Set([4,5,7,8]);
const COLORS=['#ff4f7b','#3d97e0','#2fae6a','#ff8a3d','#8a54e8','#14b8a6','#e0a800','#c74bd6','#64748b','#ef4444','#0ea5e9','#84cc16'];
const REACTS=['🔥','😂','😱','👏','🚀','🤯'];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const safeCol=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#64748b';
const store={get(k,d){try{const v=localStorage.getItem('outlier3-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('outlier3-'+k,JSON.stringify(v))}catch(e){}}};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};

/* ================= journey maths ================= */
function wOf(p){p=Math.max(0,Number(p)||0);if(p>=SATURN)return 8+Math.min(.6,(p-SATURN)/300);
 for(let i=0;i<WP.length-1;i++)if(p<WP[i+1].p)return i+(p-WP[i].p)/(WP[i+1].p-WP[i].p);return 8}
function distOf(p){p=Math.max(0,p);if(p>=SATURN)return WP[8].d*(1+(p-SATURN)/SATURN);
 for(let i=0;i<WP.length-1;i++)if(p<WP[i+1].p){const a=WP[i],b=WP[i+1],t=(p-a.p)/(b.p-a.p);return a.d===0?b.d*t:a.d*Math.pow(b.d/a.d,t)}return WP[8].d}
function fmtDist(d){if(d<1e6)return Math.round(d).toLocaleString('en-US')+' km';if(d<1e9)return Math.round(d/1e6).toLocaleString('en-US')+' million km';return (d/1e9).toFixed(2)+' billion km'}
function placeOf(p){let i=0;for(let k=0;k<WP.length;k++)if(p>=WP[k].p)i=k;return i}
function placeText(p){if(p>=SATURN)return 'Orbiting Saturn!';const i=placeOf(p),nx=WP[i+1];return `${i?'Past '+WP[i].n.replace(/^The /,'the '):'On the launch pad'} · ${nx.p-p} to ${nx.n.replace(/^The /,'the ')}`}

/* ================= categories ================= */
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/&/g,' and ').trim().replace(/^the\s+/,'').replace(/[^a-z0-9+#]/g,'');
const phon=k=>k.replace(/ph/g,'f').replace(/ck/g,'k').replace(/([a-z])\1+/g,'$1').replace(/y/g,'i').replace(/z/g,'s').replace(/ae/g,'e').replace(/qu/g,'kw');
// word forms: castling/castle, bobsledding/bobsled, figure skating/figure skate, curling/curl
const forms=k=>{const out=new Set();for(const m of [k,k.replace(/(ings|ing|ed|es|s)$/,'')]){if(m.length<3)continue;const t=m.replace(/e$/,'');out.add(t);out.add(t.replace(/([b-df-hj-np-tv-z])\1$/,'$1'))}return [...out].filter(x=>x.length>=4)};
const cap=s=>s.split(' ').map(w=>w&&!/^(and|of|the|de|di|dei|del|do|in|a|la|le|von|van|af|da|du|y)$/.test(w)?w[0].toUpperCase()+w.slice(1):w).join(' ').replace(/^./,c=>c.toUpperCase());
function buildCat(raw,date){
 if(!Array.isArray(raw)||raw.length<3||raw.length>7||!raw.every(x=>typeof x==='string'&&x.length<40000))return null;
 const [p,...tiers]=raw,map=new Map(),pmap=new Map(),smap=new Map(),list=[];
 tiers.forEach((s,t)=>s.split(',').forEach(item=>{
  const al=item.split('|').map(x=>x.trim()).filter(Boolean);if(!al.length)return;
  const e={d:cap(al[0]),t};let added=false;
  for(const a of al){const k=norm(a);if(k&&!map.has(k)){map.set(k,e);added=true;const ph=phon(k);if(ph.length>=4&&!pmap.has(ph))pmap.set(ph,e);for(const st of forms(k)){if(!smap.has(st))smap.set(st,e);else if(smap.get(st)!==e)smap.set(st,null)}}}
  if(added)list.push(e);
 }));
 if(!list.some(e=>e.t===0))return null;
 return {p:String(p).slice(0,80),raw,map,pmap,smap,list,date:date||null};
}
const CATS=[],seenP=new Set();
// extra.js adds answers to existing categories, keyed by prompt: {"Name a fruit": [tier0, ..., tier5]}
const EXTRA={};for(const [k,v] of Object.entries(window.OUTLIER_EXTRA||{}))if(Array.isArray(v))(EXTRA[norm(k)]=EXTRA[norm(k)]||[]).push(v);
function withExtra(raw){if(!Array.isArray(raw)||typeof raw[0]!=='string')return raw;const xs=EXTRA[norm(raw[0])];if(!xs)return raw;
 return [raw[0],...raw.slice(1).map((t,i)=>[t,...xs.map(x=>typeof x[i]==='string'?x[i]:'')].filter(Boolean).join(','))]}
function addCat(raw,date){const c=buildCat(withExtra(raw),date);if(!c)return;const k=norm(c.p);if(seenP.has(k))return;seenP.add(k);CATS.push(c)}
RAW.forEach(r=>addCat(r));
const DAILY=(Array.isArray(window.OUTLIER_DAILY)?window.OUTLIER_DAILY:[]).filter(x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Array.isArray(x.cats)).sort((a,b)=>a.date<b.date?-1:1);
DAILY.forEach(day=>day.cats.forEach(r=>addCat(r,day.date)));
const LATEST=DAILY.length?DAILY[DAILY.length-1].date:null;
const isNew=c=>!!c.date&&c.date===LATEST;

/* ================= autocorrect ================= */
function lev(a,b,max){
 if(Math.abs(a.length-b.length)>max)return max+1;
 let prev=Array.from({length:b.length+1},(_,i)=>i),pp=prev;
 for(let i=1;i<=a.length;i++){const cur=[i];let best=i;
  for(let j=1;j<=b.length;j++){cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
   if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])cur[j]=Math.min(cur[j],pp[j-2]+1);best=Math.min(best,cur[j])}
  if(best>max)return max+1;pp=prev;prev=cur}
 return prev[b.length];
}
const tol=n=>n<5?0:n<=7?1:n<=11?2:3;
// returns {e, auto:boolean} or {e:null, near:boolean}
function match(c,text){
 const k=norm(text);if(!c||!k)return {e:null};
 for(const v of [k,k.replace(/s$/,''),k+'s',k.replace(/es$/,'')])if(c.map.has(v))return {e:c.map.get(v),auto:false};
 // the category's own words ("pepper" for chili peppers, "horse" for horse breeds) are not answers
 if(!c.pw)c.pw=new Set(c.p.split(/\s+/).slice(1).map(norm).filter(w=>w.length>2).flatMap(w=>[w,...forms(w)]));
 if(c.pw.has(k)||forms(k).some(f=>c.pw.has(f)))return {e:null};
 if(c.smap)for(const f of forms(k))if(c.smap.get(f))return {e:c.smap.get(f),auto:true};
 if(k.length>=4){const ph=phon(k);if(c.pmap.has(ph))return {e:c.pmap.get(ph),auto:true}}
 const T=tol(k.length),M=T+1;let best=null,bk='',bd=M+1;
 for(const [key,e] of c.map){if(key.length<4)continue;const d=lev(k,key,M);
  if(d<bd||(d===bd&&best&&e.t<best.t)){bd=d;best=e;bk=key}}
 if(best&&bd<=T&&(bd<2||bk[0]===k[0]))return {e:best,auto:true};
 if(k.length>=5){
  const hits=new Set();for(const [key,e] of c.map)if(key.length-k.length<=10&&(key.startsWith(k)||(key.endsWith(k)&&k.length>=5)))hits.add(e);
  if(hits.size===1)return {e:[...hits][0],auto:true};
 }
 return {e:null,near:!!best&&k.length>=4&&bd<=M&&bd/k.length<=.34};
}
function pickCats(){
 const fresh=CATS.filter(isNew).sort(()=>Math.random()-.5).slice(0,2);
 const rest=CATS.filter(c=>!fresh.includes(c));
 for(let i=rest.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]]}
 return [...fresh,...rest].slice(0,ROUNDS).sort(()=>Math.random()-.5);
}
function hint(c){if(!c)return '';const com=c.list.filter(e=>e.t===0),rare=c.list.filter(e=>e.t>=4);
 return `Most people say <b>${esc(pick(com).d)}</b>${rare.length?` · Gas-giant level: <b>${esc(pick(rare).d)}</b>`:''}`}
function score(ent,left,ms,streak,r,echo){
 const mult=r===ROUNDS-1?2:1;
 if(!ent)return {base:0,quick:0,sb:0,mult,total:0,streak:0,echo:false};
 let base=TIERS[ent.t].p;if(echo)base=Math.round(base/2);
 const quick=left>=ms*0.6?Math.round(base*.25):0;
 const ns=ent.t>=2?streak+1:0,sb=ns>=2?Math.min(20,(ns-1)*5):0;
 return {base,quick,sb,mult,total:(base+quick+sb)*mult,streak:ns,echo:!!echo};
}

/* ================= sound ================= */
const SFX={ctx:null,on:store.get('sound',true),
 init(){if(this.ctx)return;try{this.ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}},
 tone(f,d=.12,type='sine',v=.12,delay=0,f2=0){const c=this.ctx;if(!c||!this.on)return;const t=c.currentTime+delay;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.05)},
 noise(d=.5,v=.2,f1=800,f2=200,delay=0){const c=this.ctx;if(!c||!this.on)return;const t=c.currentTime+delay;const b=c.createBuffer(1,Math.floor(c.sampleRate*d),c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const fl=c.createBiquadFilter();fl.type='bandpass';fl.Q.value=.8;fl.frequency.setValueAtTime(f1,t);fl.frequency.exponentialRampToValueAtTime(f2,t+d);const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl).connect(g).connect(c.destination);s.start(t)},
 key(){this.tone(1200+Math.random()*300,.025,'square',.015)},
 tick(p){this.tone(400+p*70,.05,'triangle',.07)},
 bad(){this.tone(190,.16,'sawtooth',.07);this.tone(150,.2,'sawtooth',.06,.08)},
 near(){this.tone(330,.12,'triangle',.08);this.tone(300,.14,'triangle',.07,.1)},
 fix(){this.tone(880,.06,'sine',.07);this.tone(1320,.08,'sine',.07,.05)},
 lock(){this.tone(520,.08,'triangle',.11);this.tone(780,.14,'triangle',.11,.06)},
 beep(hi){this.tone(hi?880:440,hi?.5:.18,'square',.07)},
 whoosh(){this.noise(1.1,.35,200,2500);this.tone(80,1,'sawtooth',.06,0,40)},
 prompt(){this.noise(.35,.12,3000,600);this.tone(300,.25,'sine',.06,0,600)},
 clock(){this.tone(1000,.04,'square',.05)},
 none(){this.tone(220,.3,'triangle',.08,0,110)},
 pass(){[660,880].forEach((f,i)=>this.tone(f,.18,'sine',.07,i*.09))},
 tier(t){const n=[523,659,784,988,1175,1397];for(let i=0;i<=t;i++)this.tone(n[i],.2,'triangle',.1,i*.07);
  if(t>=4)this.noise(.9,.18,400,3500,.2);
  if(t>=5)[1047,1319,1568,2093,2637].forEach((f,i)=>this.tone(f,.45,'sine',.08,.45+i*.08))},
 win(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>this.tone(f,.28,'triangle',.11,i*.12))},
 pop(){this.tone(500,.08,'sine',.08,0,1100)}
};
addEventListener('pointerdown',()=>SFX.init(),{passive:true});addEventListener('keydown',()=>SFX.init());
function muteLabel(){$('b-mute').textContent=SFX.on?'Sound on':'Sound off';$('b-mute').setAttribute('aria-pressed',String(!SFX.on))}
$('b-mute').addEventListener('click',()=>{SFX.on=!SFX.on;store.set('sound',SFX.on);muteLabel()});muteLabel();

/* ================= skins, stats, achievements ================= */
const SKINS=[
 {n:'Classic',b:'#ffffff',f:'#ff4f7b',w:'#5aa9ff',fl:'#ff8a3d',req:null},
 {n:'Midnight',b:'#2b2f4a',f:'#7c5cff',w:'#a5f3fc',fl:'#7c5cff',req:'first'},
 {n:'Lunar',b:'#d4d4d8',f:'#52525b',w:'#fef9c3',fl:'#fde047',req:'moon'},
 {n:'Toxic',b:'#b6ff3b',f:'#15803d',w:'#14182b',fl:'#84cc16',req:'zil'},
 {n:'Ghost',b:'#e8f4ff',f:'#9fd4ff',w:'#ffffff',fl:'#9fd4ff',req:'perfect'},
 {n:'Comet',b:'#0ea5e9',f:'#f8fafc',w:'#fde047',fl:'#38bdf8',req:'quick'},
 {n:'Martian',b:'#e4572e',f:'#7c2d12',w:'#fed7aa',fl:'#f97316',req:'mars'},
 {n:'Royal',b:'#1e1b4b',f:'#ffd23f',w:'#ffd23f',fl:'#ffd23f',req:'win'},
 {n:'Ringed',b:'#e8c98a',f:'#9a6b2f',w:'#fff3d6',fl:'#ffb347',req:'saturn'}];
const ACH=[
 {id:'first',n:'First flight',d:'Finish a game',ok:s=>s.games>=1},
 {id:'moon',n:'Moonwalker',d:'Reach the Moon (90 pts) in one game',ok:s=>s.best>=90},
 {id:'zil',n:'One in a zillion',d:'Find a top-tier answer',ok:s=>s.zillions>=1},
 {id:'perfect',n:'Flawless',d:'Answer all 7 prompts in one game',ok:s=>s.perfect>=1},
 {id:'quick',n:'Quick draw',d:'Earn 10 speed bonuses',ok:s=>s.quick>=10},
 {id:'mars',n:'Red planet',d:'Reach Mars (180 pts) in one game',ok:s=>s.best>=180},
 {id:'win',n:'Top gun',d:'Win an online game',ok:s=>s.wins>=1},
 {id:'zil5',n:'Zillionaire',d:'Find 5 top-tier answers',ok:s=>s.zillions>=5},
 {id:'saturn',n:'Lord of the rings',d:'Reach Saturn (500 pts) in one game',ok:s=>s.best>=SATURN},
 {id:'vet',n:'Veteran',d:'Play 10 games',ok:s=>s.games>=10}];
// Progress handed over by an older copy during an update (see updater.js). Merging is safe to repeat:
// counters keep the higher value, achievements are combined, settings fill in only where unset.
(function carryOver(c){
 if(!c||typeof c!=='object')return;
 const st=store.get('stats',{}),cs=c.stats&&typeof c.stats==='object'?c.stats:{};
 for(const k of ['games','best','zillions','perfect','quick','wins','saturns'])if(Number.isFinite(cs[k])&&cs[k]>=0)st[k]=Math.max(+st[k]||0,Math.floor(cs[k]));
 store.set('stats',st);
 const ids=new Set(ACH.map(a=>a.id));
 store.set('ach',[...new Set([...store.get('ach',[]),...(Array.isArray(c.ach)?c.ach.filter(x=>ids.has(x)):[])])]);
 if(Number.isInteger(c.skin)&&store.get('skin',null)==null)store.set('skin',c.skin);
 if(typeof c.name==='string'&&store.get('name',null)==null)store.set('name',c.name.slice(0,16));
 if(typeof c.sound==='boolean'&&store.get('sound',null)==null)store.set('sound',c.sound);
})(window.OUTLIER_CARRY);
let stats=Object.assign({games:0,best:0,zillions:0,perfect:0,quick:0,wins:0,saturns:0},store.get('stats',{}));
let unlocked=new Set(store.get('ach',[]));
const skinOpen=i=>{const s=SKINS[i];return !!s&&(!s.req||unlocked.has(s.req))};
let mySkin=store.get('skin',0);if(!skinOpen(mySkin))mySkin=0;
function rocketSVG(sk){sk=sk||SKINS[0];return `<svg viewBox="0 0 42 64" aria-hidden="true"><g class="flame"><path d="M15 45h12c0 9-4 14-6 18-2-4-6-9-6-18z" fill="${sk.fl}"/><path d="M18 45h6c0 6-2 9-3 12-1-3-3-6-3-12z" fill="#fff6c8"/></g><path d="M21 2c9 8 12 20 11 34H10C9 22 12 10 21 2z" fill="${sk.b}"/><path d="M21 2c9 8 12 20 11 34h-6c1-14-1-25-5-34z" fill="#000" opacity=".13"/><circle cx="21" cy="22" r="5" fill="${sk.w}" stroke="#14182b" stroke-width="2"/><path d="M10 30 2 44l9-2zM32 30l8 14-9-2z" fill="${sk.f}"/><path d="M14 38h14l-3 6H17z" fill="#14182b"/></svg>`}
function renderHome(){
 $('stats').innerHTML=[['Best flight',`${stats.best} pts`],['Reached Saturn',`${stats.saturns}×`],['Zillions found',stats.zillions]].map(([a,b])=>`<div class="stat"><b>${b}</b><span>${a}</span></div>`).join('');
 $('bestchip').textContent=`Best: ${WP[placeOf(stats.best)].n}`;
 $('catcount').textContent=CATS.length;
 const nw=CATS.filter(isNew);
 $('newbar').innerHTML=nw.length?`<span>${nw.length} new prompts${LATEST===today()?' today':' ('+esc(LATEST)+')'}</span>${nw.map(c=>esc(c.p.replace(/^Name an? /,''))).join(' · ')}`:'';
 $('skins').innerHTML=SKINS.map((s,i)=>{const open=skinOpen(i),a=ACH.find(x=>x.id===s.req);
  return `<button class="skin ${i===mySkin?'sel':''} ${open?'':'locked'}" data-i="${i}" title="${open?s.n:'Locked: '+esc(a.d)}" aria-label="${s.n}${open?'':' (locked)'}">${rocketSVG(s)}<small>${open?s.n:'Locked'}</small></button>`}).join('');
 $('achs').innerHTML=ACH.map(a=>{const got=unlocked.has(a.id),sk=SKINS.find(s=>s.req===a.id);
  return `<div class="ach ${got?'got':''}"><i>${got?'★':'?'}</i><div><b>${a.n}</b><span>${a.d}${sk?` · unlocks ${sk.n} rocket`:''}</span></div></div>`}).join('');
 $('achsum').textContent=`Achievements (${unlocked.size}/${ACH.length})`;
}
function soloRacer(p){setRacers([{id:'me',name:myName(),color:COLORS[0],skin:mySkin,km:p}])}
$('skins').addEventListener('click',e=>{const b=e.target.closest('.skin');if(!b)return;const i=+b.dataset.i;
 if(!skinOpen(i)){SFX.bad();toast('🔒','Locked',b.title.replace('Locked: ',''));return}
 mySkin=i;store.set('skin',i);SFX.pop();renderHome();soloRacer(0)});
function recordGame(total,hist,won){
 stats.games++;stats.best=Math.max(stats.best,total);if(total>=SATURN)stats.saturns++;
 stats.zillions+=hist.filter(h=>h.ent&&h.ent.t===5).length;
 stats.quick+=hist.filter(h=>h.s&&h.s.quick>0).length;
 if(hist.length===ROUNDS&&hist.every(h=>h.ent))stats.perfect++;
 if(won)stats.wins++;
 store.set('stats',stats);
 const fresh=ACH.filter(a=>!unlocked.has(a.id)&&a.ok(stats));
 fresh.forEach((a,i)=>{unlocked.add(a.id);const sk=SKINS.find(s=>s.req===a.id);setTimeout(()=>{toast('★',a.n,a.d+(sk?` · ${sk.n} rocket unlocked!`:''));SFX.tier(3)},1200+i*900)});
 store.set('ach',[...unlocked]);renderHome();return fresh;
}
function toast(icon,title,text){const t=document.createElement('div');t.className='toast';t.innerHTML=`<i>${esc(icon)}</i><div><b>${esc(title)}</b>${esc(text)}</div>`;$('toasts').appendChild(t);setTimeout(()=>t.remove(),4600)}

/* ================= space world ================= */
const sky=$('sky'),sc=sky.getContext('2d'),fxc=$('fx'),fc=fxc.getContext('2d');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=0,H=0,DPR=1,U=1;
function resize(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;U=clamp(Math.min(W,H*1.4)/1100,.55,1.3);
 for(const c of [sky,fxc]){c.width=W*DPR;c.height=H*DPR;c.style.width=W+'px';c.style.height=H+'px'}
 sc.setTransform(DPR,0,0,DPR,0,0);fc.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();
let camW=0,tgtW=0;
const yOf=w=>H*.74-(w-camW)*H*.9;
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const WORLD=[];
for(let i=0;i<46;i++)WORLD.push({k:'cloud',w:.15+rnd()*1.3,x:rnd(),s:.6+rnd()*1.3,v:(rnd()-.5)*.000006});
for(let i=0;i<7;i++)WORLD.push({k:'balloon',w:.12+rnd()*.5,x:rnd(),s:.7+rnd()*.6,c:['#ff4f7b','#ffd23f','#3d97e0','#2fae6a','#8a54e8','#ff8a3d'][i%6],v:(rnd()-.5)*.00001});
for(let i=0;i<6;i++)WORLD.push({k:'birds',w:.03+rnd()*.18,x:rnd(),s:.8+rnd()*.5,v:.00002+rnd()*.00003});
for(let i=0;i<5;i++)WORLD.push({k:'plane',w:.8+rnd()*.5,x:rnd(),s:.8+rnd()*.5,v:(rnd()<.5?-1:1)*(.00003+rnd()*.00004)});
WORLD.push({k:'jet',w:1.45,x:.3,s:1,v:.00009},{k:'wb',w:1.65,x:.82,s:1},{k:'wb',w:1.85,x:.2,s:.8});
for(let i=0;i<14;i++)WORLD.push({k:'sat',w:2.3+rnd()*1.3,x:rnd(),s:.7+rnd()*.6,v:(rnd()<.5?-1:1)*(.000008+rnd()*.00002)});
WORLD.push({k:'iss',w:3,x:.72,s:1.3,v:.00001},{k:'moon',w:4,x:.76,s:1},{k:'mars',w:5,x:.24,s:1});
for(let i=0;i<46;i++)WORLD.push({k:'rock',w:5.6+rnd()*1.1,x:rnd(),s:.4+rnd()*1.3,r:rnd()*6,sh:Array.from({length:7},()=>.7+rnd()*.5),v:(rnd()-.5)*.00002});
WORLD.push({k:'probe',w:6.3,x:.6,s:1,v:.000006},{k:'jupiter',w:7,x:.74,s:1},{k:'saturn',w:8,x:.5,s:1});
const STARS=Array.from({length:260},()=>({x:rnd(),y:rnd(),r:rnd()*1.5+.3,p:rnd()*6}));
let meteors=[],parts=[];
const SKYK=[[0,[79,176,255],[196,236,255]],[.8,[52,140,235],[160,214,255]],[1.5,[28,70,160],[90,140,220]],[2,[12,22,70],[40,60,140]],[2.6,[5,7,26],[20,20,64]],[5,[4,5,18],[26,12,34]],[8.6,[8,5,22],[34,22,40]]];
function skyCol(w){for(let i=1;i<SKYK.length;i++)if(w<=SKYK[i][0]){const a=SKYK[i-1],b=SKYK[i],t=(w-a[0])/(b[0]-a[0]);return [1,2].map(j=>a[j].map((v,k)=>Math.round(v+(b[j][k]-v)*t)))}const l=SKYK[SKYK.length-1];return [l[1],l[2]]}
function ell(x,y,rx,ry){sc.beginPath();sc.ellipse(x,y,rx,ry,0,0,Math.PI*2);sc.fill()}
function planet(x,y,r,c1,c2,c3){const g=sc.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);g.addColorStop(0,c1);g.addColorStop(.7,c2);g.addColorStop(1,c3);sc.fillStyle=g;ell(x,y,r,r)}
function drawObj(o,x,y,t){
 const R=Math.min(W,H);
 if(o.k==='moon'){const r=R*.17;planet(x,y,r,'#fafafa','#d4d4d8','#71717a');sc.fillStyle='rgba(113,113,122,.45)';[[-.3,-.2,.18],[.25,.3,.22],[.35,-.35,.1],[-.1,.45,.09],[-.45,.25,.12]].forEach(([a,b,c])=>ell(x+a*r,y+b*r,c*r,c*r));return}
 if(o.k==='mars'){const r=R*.14;planet(x,y,r,'#fdba74','#e4572e','#7c2d12');sc.fillStyle='rgba(124,45,18,.4)';ell(x-r*.2,y+r*.1,r*.5,r*.14);ell(x+r*.3,y-r*.3,r*.2,r*.08);sc.fillStyle='rgba(255,255,255,.85)';ell(x,y-r*.88,r*.28,r*.09);return}
 if(o.k==='jupiter'){const r=R*.3;sc.save();sc.beginPath();sc.arc(x,y,r,0,Math.PI*2);sc.clip();planet(x,y,r,'#fde7c8','#d6a46b','#7c4a1d');
  const bands=['#b7794a','#f3d3a8','#a4643a','#e9c08f','#c48852','#f6dcb5','#9a5a30'];bands.forEach((c,i)=>{sc.fillStyle=c;sc.globalAlpha=.55;sc.fillRect(x-r,y-r+(i+.5)*r*2/7.5+Math.sin(t/2000+i)*2,r*2,r*.12)});
  sc.globalAlpha=.9;sc.fillStyle='#b5482b';ell(x+r*.3,y+r*.28,r*.16,r*.09);sc.globalAlpha=1;
  const sh=sc.createRadialGradient(x-r*.3,y-r*.3,r*.2,x,y,r*1.05);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.55)');sc.fillStyle=sh;sc.fillRect(x-r,y-r,r*2,r*2);sc.restore();return}
 if(o.k==='saturn'){const r=R*.2;const ring=(front)=>{sc.save();sc.translate(x,y);sc.rotate(-.18);sc.beginPath();sc.ellipse(0,0,r*2.2,r*.55,0,front?0:Math.PI,front?Math.PI:Math.PI*2);sc.lineWidth=r*.28;sc.strokeStyle='rgba(232,201,138,.85)';sc.stroke();sc.beginPath();sc.ellipse(0,0,r*1.75,r*.43,0,front?0:Math.PI,front?Math.PI:Math.PI*2);sc.lineWidth=r*.1;sc.strokeStyle='rgba(180,140,80,.8)';sc.stroke();sc.restore()};
  ring(false);sc.save();sc.beginPath();sc.arc(x,y,r,0,Math.PI*2);sc.clip();planet(x,y,r,'#fff3d6','#e8c98a','#8a6430');['#d8b072','#f3dfb0','#c9a463'].forEach((c,i)=>{sc.fillStyle=c;sc.globalAlpha=.5;sc.fillRect(x-r,y-r*.5+i*r*.4,r*2,r*.14)});sc.globalAlpha=1;sc.restore();ring(true);return}
 const s=o.s*U;sc.save();sc.translate(x,y);sc.scale(s,s);
 switch(o.k){
 case 'cloud':{const a=clamp(1-camW/1.8,0,1)*.9;sc.fillStyle=`rgba(255,255,255,${a})`;ell(0,0,70,26);ell(-38,6,40,20);ell(40,6,44,20);ell(-10,-18,38,26);ell(24,-12,30,22);sc.fillStyle=`rgba(200,220,245,${a*.6})`;ell(0,16,80,10);break}
 case 'balloon':{sc.fillStyle=o.c;ell(0,0,26,32);sc.fillStyle='rgba(255,255,255,.35)';ell(-8,-8,8,14);sc.strokeStyle='#5b4636';sc.lineWidth=1.5;sc.beginPath();sc.moveTo(-14,26);sc.lineTo(-6,44);sc.moveTo(14,26);sc.lineTo(6,44);sc.stroke();sc.fillStyle='#8b5e3c';sc.fillRect(-8,44,16,11);break}
 case 'birds':{sc.strokeStyle='rgba(30,40,60,.7)';sc.lineWidth=2;for(let i=0;i<5;i++){const bx=i*16-30,by=Math.sin(i*1.7)*8,fl=Math.sin(t/120+i)*5;sc.beginPath();sc.moveTo(bx-7,by-fl);sc.quadraticCurveTo(bx-3,by-2,bx,by);sc.quadraticCurveTo(bx+3,by-2,bx+7,by-fl);sc.stroke()}break}
 case 'plane':case 'jet':{const d=o.v<0?-1:1;sc.scale(d,1);sc.strokeStyle='rgba(255,255,255,.7)';sc.lineWidth=3;sc.beginPath();sc.moveTo(-30,0);sc.lineTo(-260,2);sc.stroke();sc.fillStyle=o.k==='jet'?'#1f2937':'#f8fafc';sc.beginPath();sc.ellipse(0,0,34,6,0,0,Math.PI*2);sc.fill();sc.beginPath();sc.moveTo(-4,0);sc.lineTo(-16,18);sc.lineTo(-8,18);sc.lineTo(10,0);sc.moveTo(-4,0);sc.lineTo(-16,-14);sc.lineTo(-8,-14);sc.lineTo(10,0);sc.moveTo(-28,0);sc.lineTo(-36,-12);sc.lineTo(-30,-12);sc.lineTo(-22,0);sc.fill();sc.fillStyle='#ff4f7b';sc.fillRect(-36,-12,6,4);break}
 case 'wb':{sc.fillStyle='rgba(255,255,255,.95)';ell(0,0,22,26);sc.strokeStyle='rgba(255,255,255,.7)';sc.beginPath();sc.moveTo(0,26);sc.lineTo(0,70);sc.stroke();sc.fillStyle='#ff8a3d';sc.fillRect(-6,70,12,10);break}
 case 'sat':{sc.rotate(Math.sin(t/3000+o.x*9)*.3);sc.fillStyle='#cbd5e1';sc.fillRect(-8,-6,16,12);sc.fillStyle='#1d4ed8';sc.fillRect(-36,-5,24,10);sc.fillRect(12,-5,24,10);sc.strokeStyle='#93c5fd';sc.lineWidth=1;sc.strokeRect(-36,-5,24,10);sc.strokeRect(12,-5,24,10);if(Math.sin(t/300+o.x*20)>.6){sc.fillStyle='#ef4444';ell(0,-9,2.5,2.5)}break}
 case 'iss':{sc.fillStyle='#e2e8f0';sc.fillRect(-60,-3,120,6);sc.fillRect(-10,-12,20,24);sc.fillStyle='#b45309';for(const px of [-56,-36,24,44]){sc.fillRect(px,-34,12,28);sc.fillRect(px,6,12,28)}sc.fillStyle='#f8fafc';ell(0,16,8,6);break}
 case 'rock':{sc.rotate(o.r+t/4000*(o.v>0?1:-1));sc.fillStyle='#78716c';sc.beginPath();o.sh.forEach((m,i)=>{const a=i/7*Math.PI*2;sc.lineTo(Math.cos(a)*18*m,Math.sin(a)*18*m)});sc.closePath();sc.fill();sc.fillStyle='rgba(255,255,255,.18)';ell(-5,-5,6,4);sc.fillStyle='rgba(0,0,0,.25)';ell(5,4,4,3);break}
 case 'probe':{sc.fillStyle='#f1f5f9';ell(0,0,18,7);sc.strokeStyle='#cbd5e1';sc.lineWidth=2;sc.beginPath();sc.moveTo(0,0);sc.lineTo(0,26);sc.moveTo(0,0);sc.lineTo(-24,14);sc.stroke();sc.fillStyle='#fbbf24';sc.fillRect(-4,4,8,8);break}
 }
 sc.restore();
}
const hillY=(x,gy)=>gy-Math.sin(x/240)*22-Math.sin(x/71)*5;
function drawGround(){
 const gy=yOf(0)+40;if(gy>H+300)return;
 sc.fillStyle='#86d08f';sc.beginPath();sc.moveTo(0,gy-40);for(let x=0;x<=W+40;x+=40)sc.lineTo(x,gy-40-Math.sin(x/170+1)*30-Math.sin(x/53)*6);sc.lineTo(W,H+900);sc.lineTo(0,H+900);sc.fill();
 sc.fillStyle='#4fae6b';sc.beginPath();sc.moveTo(0,gy);for(let x=0;x<=W+40;x+=40)sc.lineTo(x,hillY(x,gy));sc.lineTo(W,H+900);sc.lineTo(0,H+900);sc.fill();
 sc.fillStyle='#2f8a4f';for(let x=12;x<W;x+=34){const ty=hillY(x,gy)+4,h=14+((x*7)%13);sc.beginPath();sc.moveTo(x-7,ty);sc.lineTo(x,ty-h);sc.lineTo(x+7,ty);sc.fill()}
 const tx=W*.88,ty=hillY(tx,gy);sc.strokeStyle='#e11d48';sc.lineWidth=3;sc.beginPath();for(let i=0;i<6;i++){sc.moveTo(tx,ty-i*16);sc.lineTo(tx+14,ty-(i+1)*16);sc.moveTo(tx+14,ty-i*16);sc.lineTo(tx,ty-(i+1)*16)}sc.moveTo(tx,ty);sc.lineTo(tx,ty-96);sc.moveTo(tx+14,ty);sc.lineTo(tx+14,ty-96);sc.stroke();sc.fillStyle='#475569';sc.fillRect(tx-26,ty-4,66,8);
}
function frame(t){
 camW+=(tgtW-camW)*(RM?1:.03);
 const [top,bot]=skyCol(camW),g=sc.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgb(${top})`);g.addColorStop(1,`rgb(${bot})`);sc.fillStyle=g;sc.fillRect(0,0,W,H);
 document.body.style.background=`rgb(${top})`;
 const sa=clamp((camW-1.2)/1,0,1);
 if(sa>0){
  for(const s of STARS){sc.fillStyle=`rgba(255,255,255,${sa*(.55+.45*Math.sin(t/700+s.p))})`;sc.fillRect(s.x*W,(s.y*H+camW*H*.15)%H,s.r,s.r)}
  const na=clamp((camW-4.5)/2,0,1);if(na>0){const ng=sc.createRadialGradient(W*.2,H*.3,0,W*.2,H*.3,W*.5);ng.addColorStop(0,`rgba(140,60,200,${.18*na})`);ng.addColorStop(1,'rgba(0,0,0,0)');sc.fillStyle=ng;sc.fillRect(0,0,W,H)}
  const aa=clamp(1-Math.abs(camW-2.1)/.6,0,1);if(aa>0)for(let b=0;b<3;b++){sc.beginPath();const by=H*(.25+b*.12);sc.moveTo(0,by);for(let x=0;x<=W+20;x+=20)sc.lineTo(x,by+Math.sin(x/140+t/1400+b)*28+Math.sin(x/60+t/900)*8);sc.lineTo(W,by+120);sc.lineTo(0,by+120);const ag=sc.createLinearGradient(0,by-30,0,by+120);ag.addColorStop(0,`rgba(${b===1?'190,90,255':'60,255,170'},${.32*aa})`);ag.addColorStop(1,'rgba(0,0,0,0)');sc.fillStyle=ag;sc.fill()}
  if(!RM&&Math.random()<.012*sa)meteors.push({x:Math.random()*W,y:Math.random()*H*.5,vx:-6-Math.random()*6,vy:3+Math.random()*3,l:1});
 }
 meteors=meteors.filter(m=>{m.x+=m.vx;m.y+=m.vy;m.l-=.02;const mg=sc.createLinearGradient(m.x,m.y,m.x-m.vx*10,m.y-m.vy*10);mg.addColorStop(0,`rgba(255,255,255,${Math.max(0,m.l)})`);mg.addColorStop(1,'rgba(255,255,255,0)');sc.strokeStyle=mg;sc.lineWidth=2;sc.beginPath();sc.moveTo(m.x,m.y);sc.lineTo(m.x-m.vx*10,m.y-m.vy*10);sc.stroke();return m.l>0});
 // Earth falling away below
 const la=clamp((camW-1.7)/.6,0,1)*clamp((4.2-camW)/.8,0,1);if(la>0){const R=W*2.2,cy=H+R-H*.22*la;const lg=sc.createRadialGradient(W/2,cy,R*.97,W/2,cy,R*1.03);lg.addColorStop(0,'rgba(40,110,220,1)');lg.addColorStop(.5,`rgba(120,200,255,${.9*la})`);lg.addColorStop(1,'rgba(120,200,255,0)');sc.globalAlpha=la;sc.fillStyle=lg;ell(W/2,cy,R*1.03,R*1.03);sc.fillStyle='#1d4f9a';ell(W/2,cy,R*.97,R*.97);sc.fillStyle='rgba(47,174,106,.6)';ell(W*.3,cy-R*.97+H*.05,W*.22,H*.03);ell(W*.75,cy-R*.97+H*.04,W*.15,H*.02);sc.globalAlpha=1}
 const ea=clamp((camW-4.2)/.6,0,1);if(ea>0){sc.globalAlpha=ea;planet(W*.1,H*.9,7*U,'#bfdbfe','#2563eb','#1e3a8a');sc.fillStyle='rgba(255,255,255,.7)';sc.font=`700 ${Math.round(11*U+2)}px "Nunito Sans",sans-serif`;sc.fillText('Earth',W*.1+12*U,H*.9+4);sc.globalAlpha=1}
 drawGround();
 for(const o of WORLD){const y=yOf(o.w),big=/moon|mars|jupiter|saturn/.test(o.k);if(y<-(big?H*.7:160)||y>H+(big?H*.7:160))continue;const x=big?o.x*W:(((o.x+(o.v||0)*t)%1.3+1.3)%1.3-.15)*W;drawObj(o,x,y,t)}
 const sp=tgtW-camW;if(sp>.03&&!RM){sc.strokeStyle=`rgba(255,255,255,${clamp(sp*1.5,0,.5)})`;sc.lineWidth=2;for(let i=0;i<26;i++){const lx=(i*173)%W,ly=((t*1.6+i*211)%(H+200))-100;sc.beginPath();sc.moveTo(lx,ly);sc.lineTo(lx,ly+40+sp*120);sc.stroke()}}
 fc.clearRect(0,0,W,H);
 parts=parts.filter(p=>{p.vx*=.99;p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;p.life-=p.dec;if(p.life<=0||p.y>H+40)return false;
  fc.globalAlpha=Math.min(1,p.life*1.5);fc.fillStyle=p.c;if(p.sq){fc.save();fc.translate(p.x,p.y);fc.rotate(p.rot);fc.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);fc.restore()}else{fc.beginPath();fc.arc(p.x,p.y,Math.max(.1,p.s*p.life),0,Math.PI*2);fc.fill()}return true});
 fc.globalAlpha=1;
 requestAnimationFrame(frame);
}
const CONF=['#ff4f7b','#ff8a3d','#ffd23f','#2fae6a','#3d97e0','#8a54e8','#ffffff','#e8c98a'];
function burst(x,y,n,cols,o={}){if(RM)return;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(o.sp||7)*(.3+Math.random());parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||2),g:o.g??.18,life:1,dec:.012+Math.random()*.014,c:cols[i%cols.length],s:o.s||3+Math.random()*4,rot:Math.random()*6,vr:(Math.random()-.5)*.4,sq:o.sq})}}
function burstAt(el,n,cols,o){const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,n,cols,o)}
function confetti(n=180){if(RM)return;for(let i=0;i<n;i++)parts.push({x:Math.random()*W,y:-20-Math.random()*H*.4,vx:(Math.random()-.5)*4,vy:2+Math.random()*3,g:.04,life:1,dec:.0035,c:pick(CONF),s:7+Math.random()*6,rot:Math.random()*6,vr:(Math.random()-.5)*.3,sq:true})}
function shake(){const w=$('wrap');w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake')}
requestAnimationFrame(frame);

/* ================= altimeter race ================= */
const mq=matchMedia('(max-width:720px)');
$('scale').innerHTML=WP.map((w,i)=>`<div class="mark ${MAJOR.has(i)?'':'minor'}"><b><i style="background:${w.c}"></i>${w.n.replace(/^The /,'')}</b><span>${w.p} pts</span></div>`).join('');
let racers=new Map(),myId='me',myPts=0;
const fracOf=p=>Math.min(1,wOf(p)/8);
function setRacers(list){
 for(const [id,r] of racers)if(!list.some(x=>x.id===id)){r.el.remove();racers.delete(id)}
 list.forEach((p,i)=>{let r=racers.get(p.id);
  if(!r){const el=document.createElement('div');el.className='racer';$('scale').appendChild(el);r={el,sk:-1};racers.set(p.id,r)}
  const lab=list.length>1?`<b style="background:${safeCol(p.color)}">${esc(String(p.name||'?').slice(0,8))}</b>`:'';
  const sk=SKINS[p.skin]?p.skin:0;
  if(r.sk!==sk||r.lab!==lab){r.el.innerHTML=rocketSVG(SKINS[sk])+lab;r.sk=sk;r.lab=lab}
  if(r.km!==undefined&&p.km>r.km){r.el.classList.add('boost');clearTimeout(r.bt);r.bt=setTimeout(()=>r.el.classList.remove('boost'),1700)}
  r.i=i;r.km=Number(p.km)||0;r.el.classList.toggle('me',p.id===myId);r.el.style.zIndex=p.id===myId?5:1});
 placeRacers();
}
function placeRacers(){
 document.querySelectorAll('.mark').forEach((m,i)=>{const f=i/8*100;if(mq.matches){m.style.bottom='';m.style.left=f*.86+'%'}else{m.style.left='0';m.style.bottom=f+'%'}});
 for(const r of racers.values()){const f=fracOf(r.km)*100;
  if(mq.matches){r.el.style.bottom='';r.el.style.right='';r.el.style.left=(f*.86+3)+'%';r.el.style.top=(22+(r.i%3)*24)+'px'}
  else{r.el.style.top='';r.el.style.left='';r.el.style.right=(6+(r.i%4)*30)+'px';r.el.style.bottom=f+'%'}}
}
mq.addEventListener('change',placeRacers);
function setMyAlt(p,announce){
 const prev=myPts;myPts=p;tgtW=wOf(p);
 const el=$('kmv'),from=+el.textContent||0,t0=performance.now();
 const step=n=>{const k=Math.min(1,(n-t0)/1400);el.textContent=Math.round(from+(p-from)*(1-(1-k)**3));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step);
 $('kmlabel').textContent=placeText(p);
 if(announce&&p>prev){const a=placeOf(prev),b=placeOf(p);
  if(b>a&&b>=2){if(b===8){setTimeout(()=>{toast('🪐','You reached Saturn!','Mission accomplished. '+fmtDist(distOf(p))+' from Earth.');SFX.win();confetti(240);shake()},1300)}
   else setTimeout(()=>{toast('✦',`Passed ${WP[b].n.replace(/^The /,'the ')}`,`${fmtDist(WP[b].d)} from Earth`);SFX.pass()},1300)}}
}

/* ================= screens ================= */
$('tierlist').innerHTML=TIERS.map(t=>`<div class="tier" style="background:${t.c}"><span>${t.n}</span><span>${t.p}</span></div>`).join('');
let G=null;
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id==='s-'+id));
 $('reactbar').style.display=(G&&G.mode!=='solo'&&(id==='reveal'||id==='final'))?'flex':'none'}
function dots(r){$('dots').innerHTML=Array.from({length:ROUNDS},(_,i)=>`<i class="${i<r?'done':i===r?'now':''} ${i===ROUNDS-1&&i>r?'dbl':''}"></i>`).join('')}
const myName=()=>($('name').value.trim()||'Pilot').slice(0,16);
$('name').value=store.get('name','');
$('name').addEventListener('change',()=>{store.set('name',$('name').value.trim());soloRacer(0)});

/* ================= countdown ================= */
function countdown(cb){
 const o=$('cd');o.style.display='grid';let n=3;
 const step=()=>{o.innerHTML=n>0?`<span>${n}</span>`:`<span class="lift">LIFTOFF</span>`;
  if(n>0){SFX.beep(false);n--;setTimeout(step,800)}
  else{SFX.beep(true);SFX.whoosh();shake();burst(W/2,H*.6,70,['#ff8a3d','#ffd23f','#ff4f7b','#fff'],{sp:12,up:4});setTimeout(()=>{o.style.display='none';cb()},700)}};
 step();
}

/* ================= round runner ================= */
let tick=null,deadline=0,onTimeout=null,lastSec=0;
function startRound(cat,r,ms,timeoutCb,pl){
 G.r=r;G.cat=cat;G.ms=ms;G.locked=false;G.lastAuto=null;onTimeout=timeoutCb;
 $('rlabel').textContent=`Round ${r+1} of ${ROUNDS}`;dots(r);
 $('dblbanner').style.display=r===ROUNDS-1?'block':'none';
 $('newtag').style.display=cat.fresh||isNew(cat)?'inline-block':'none';
 $('newtag').textContent=(cat.date&&cat.date===today())||cat.fresh==='today'?'New today':'New prompt';
 const pr=$('prompt');pr.textContent=cat.p;pr.classList.remove('in');void pr.offsetWidth;pr.classList.add('in');SFX.prompt();
 $('ans').value='';$('ans').disabled=false;$('b-send').disabled=false;
 $('pmsg').textContent='';$('pmsg').className='msg';
 renderLocks(pl||[],[]);
 show('play');setTimeout(()=>$('ans').focus(),60);
 deadline=performance.now()+ms;lastSec=Math.ceil(ms/1000);cancelAnimationFrame(tick);
 const loop=()=>{const left=Math.max(0,deadline-performance.now()),sec=Math.ceil(left/1000);
  $('tbar').style.transform=`scaleX(${left/ms})`;$('secs').textContent=sec;
  const low=left<5500;$('timer').classList.toggle('low',low);$('secs').classList.toggle('low',low);
  if(sec!==lastSec){lastSec=sec;if(low&&sec>0&&!G.locked)SFX.clock()}
  if(left<=0){lockUI();const cb=onTimeout;onTimeout=null;cb&&cb();return}
  tick=requestAnimationFrame(loop)};
 loop();
}
function lockUI(){if(G)G.locked=true;$('ans').disabled=true;$('b-send').disabled=true;cancelAnimationFrame(tick)}
function renderLocks(pl,ids){if(G)G.pl=pl;$('locks').innerHTML=pl.length>1?pl.map(p=>{const on=ids.includes(p.id);return `<span class="${on?'in':''}" style="${on?'background:'+safeCol(p.color):''}">${on?'✓ ':''}${esc(p.name)}</span>`}).join(''):''}
$('ans').addEventListener('input',()=>{SFX.key();$('ans').classList.remove('shakex')});
$('ansform').addEventListener('submit',e=>{
 e.preventDefault();if(!G||G.locked)return;
 const txt=$('ans').value.trim();if(!txt)return;
 const m=match(G.cat,txt),left=deadline-performance.now(),a=$('ans');
 if(!m.e){a.classList.remove('shakex');void a.offsetWidth;a.classList.add('shakex');
  if(m.near){SFX.near();$('pmsg').textContent=`So close! Check your spelling of “${txt}”.`}
  else{SFX.bad();$('pmsg').textContent=`“${txt}” isn't on the flight list. Try another!`}
  $('pmsg').className='msg bad';a.select();return}
 lockUI();onTimeout=null;SFX.lock();if(m.auto)SFX.fix();burstAt($('b-send'),24,['#ff8a3d','#ffd23f','#fff'],{sp:5});
 G.lastAuto=m.auto?txt:null;
 if(m.auto){a.value=m.e.d}
 if(G.mode==='solo')soloReveal(m.e,left,G.lastAuto);
 else{$('pmsg').innerHTML=`Locked in: <b>${esc(m.e.d)}</b>${m.auto?` <span class="auto">✎ autocorrected</span>`:''}. Waiting for the crew…`;$('pmsg').className='msg ok';
  if(G.mode==='host')hostAnswer('host',txt);else send({t:'answer',r:G.r,text:txt})}
});

/* ================= reveal animation ================= */
function renderReveal(o){
 $('rvbody').innerHTML=`<p class="rvprompt">${esc(o.prompt)}</p><h2 class="rvans">${o.a?esc(o.a):"Time's up!"}${o.auto?` <span class="auto">✎ autocorrected from “${esc(o.auto)}”</span>`:''}</h2>
 <div class="badge" id="badge">${o.t>=0?'Measuring…':'No fuel'}</div>
 <div class="big"><span id="count">+0</span> pts</div><div class="bon" id="bon"></div>
 <div id="rvrest" style="visibility:hidden"><div class="hint">${o.hintHtml}</div>${o.extra||''}</div>`;
 const badge=$('badge'),done=()=>{
  $('rvrest').style.visibility='';$('rvrest').classList.add('fade');
  const s=o.s,c=$('count'),t0=performance.now();
  const step=n=>{const k=Math.min(1,(n-t0)/700);c.textContent='+'+Math.round(s.total*k);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step);
  const ch=[];if(s.echo)ch.push(['e','Echo: half points']);if(s.quick)ch.push(['q',`⚡ Quick draw +${s.quick}`]);if(s.sb)ch.push(['s',`🔥 Streak ×${s.streak} +${s.sb}`]);if(s.mult>1&&s.total)ch.push(['d','Double fuel ×2']);
  $('bon').innerHTML=ch.map(([k,t],i)=>`<span class="${k}" style="animation-delay:${.15+i*.15}s">${esc(t)}</span>`).join('');
  o.after&&o.after();
 };
 if(o.t<0){badge.classList.add('land');SFX.none();setTimeout(done,300);return}
 const steps=12+o.t;let i=0;
 const spin=()=>{const k=((o.t-steps+i)%6+6)%6;badge.textContent=TIERS[k].n;badge.style.background=TIERS[k].c;
  if(i>=steps){badge.classList.add('land');if(o.t===5)badge.classList.add('t5');
   SFX.tier(o.t);const T=TIERS[o.t];burstAt(badge,14+o.t*14,[T.c,'#fff','#ffd23f'],{sp:5+o.t*1.6});
   if(o.t>=4)shake();if(o.t===5){confetti();toast('🚀','One in a zillion!',`${o.a}: almost nobody says that.`)}
   done();return}
  SFX.tick(i%6);i++;setTimeout(spin,40+i*i*.9)};
 spin();
}
function missionBar(p){return `<div class="mission" title="Progress to Saturn"><i style="width:${Math.min(100,p/SATURN*100).toFixed(1)}%"></i></div><p class="mute" style="font-size:14px">${esc(placeText(p))} · ${fmtDist(distOf(p))} from Earth</p>`}

/* ================= solo ================= */
function newSolo(){
 leaveOnline();myId='me';myPts=0;
 G={mode:'solo',cats:pickCats(),hist:[],total:0,streak:0};setMyAlt(0);soloRacer(0);
 countdown(()=>soloRound(0));
}
function soloRound(r){startRound(G.cats[r],r,SOLO_MS,()=>soloReveal(null,0,null))}
function soloReveal(ent,left,auto){
 const s=score(ent,left,SOLO_MS,G.streak,G.r,false);G.streak=s.streak;G.total+=s.total;G.hist.push({p:G.cat.p,ent,s});
 $('rvlabel').textContent=`Round ${G.r+1} of ${ROUNDS}`;$('rvnext').textContent=`${G.total} pts · ${SATURN-G.total>0?(SATURN-G.total)+' to Saturn':'at Saturn!'}`;
 $('b-next').style.display='';$('b-next').textContent=G.r+1<ROUNDS?'Next prompt':'See results';$('b-next').disabled=true;
 show('reveal');
 renderReveal({prompt:G.cat.p,a:ent&&ent.d,t:ent?ent.t:-1,s,auto,hintHtml:hint(G.cat),extra:missionBar(G.total),after:()=>{
  setMyAlt(G.total,true);soloRacer(G.total);$('b-next').disabled=false;$('b-next').focus()}});
}
$('b-next').addEventListener('click',()=>{if(G&&G.mode==='solo'){G.r+1<ROUNDS?soloRound(G.r+1):soloFinal()}});
function rank(p){if(p>=SATURN)return 'Mission complete: you reached Saturn!';const i=placeOf(p),nx=WP[i+1];return `You made it ${i?'past '+WP[i].n.replace(/^The /,'the '):'off the pad'}. ${SATURN-p} pts short of Saturn.`}
function historyHtml(h){return `<div class="history">${h.map((x,i)=>`<div style="animation-delay:${i*.06}s"><span>${esc(x.p||'')}</span><span>${x.ent?`${esc(x.ent.d)} <span class="pill" style="background:${TIERS[x.ent.t]?TIERS[x.ent.t].c:'#666'}">${Number(x.s&&x.s.total)||0}</span>`:'—'}</span></div>`).join('')}</div>`}
function countTo(el,v){const t0=performance.now();const st=n=>{const k=Math.min(1,(n-t0)/1500);el.textContent=Math.round(v*(1-(1-k)**3));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
function soloFinal(){
 const prevBest=stats.best;recordGame(G.total,G.hist,false);
 $('fbody').innerHTML=`<h2>${G.total>=SATURN?'Mission complete!':'Flight over'}</h2><div class="big grad"><span id="ftot">0</span> pts</div>
 <p><b>${esc(rank(G.total))}</b>${G.total>prevBest?' <span class="pill" style="background:#ff8a3d">New personal best!</span>':''}</p>${missionBar(G.total)}${historyHtml(G.hist)}`;
 countTo($('ftot'),G.total);
 $('b-again').style.display='';$('b-again').textContent='Fly again';$('fmsg').textContent='';show('final');
 if(G.total>=SATURN||G.total>prevBest){SFX.win();confetti(220)}
}
const SQ=['🟩','🟦','🟪','🟥','💜','🚀'];
function shareText(){return `Outlier · ${G.total} pts${G.total>=SATURN?' 🪐 reached Saturn!':''}\n${G.hist.map(h=>h.ent?SQ[h.ent.t]:'⬛').join('')}\n${rank(G.total)}`}
$('b-share').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(shareText());$('fmsg').textContent='Copied! Paste it to your friends.'}catch(e){$('fmsg').textContent=shareText()}});
$('b-again').addEventListener('click',()=>{if(G&&G.mode==='host')hostRestart();else newSolo()});
$('b-home').addEventListener('click',()=>{leaveOnline();G=null;myId='me';myPts=0;setMyAlt(0);soloRacer(0);renderHome();show('home')});
$('b-solo').addEventListener('click',newSolo);

/* ================= online (PeerJS, host authoritative) ================= */
const PREFIX='outlier-game-v3-';
let peer=null,hostConn=null,players=[],hostTimer=null,nextTimer=null,countdownTimer=null;
// Several STUN servers find a direct route between players; the TURN relay helps when networks block direct routes.
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'},
 {urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]};
function peerOpts(){const q=new URLSearchParams(location.search).get('peer');if(!q)return {debug:0,config:ICE};const [host,port]=q.split(':');return {host,port:+port||9000,path:'/',secure:false,debug:0,config:ICE}}
const NET_HELP='Make sure everyone has the newest Outlier and is online. If it still fails, try joining from the website (afc-l.github.io/outlier) or the same Wi-Fi: some school, work and mobile networks block game connections.';
const online=()=>typeof Peer!=='undefined';
function err(m){$('homeerr').textContent=m}
function send(d){try{hostConn&&hostConn.open&&hostConn.send(d)}catch(e){}}
function bcast(d){for(const p of players)if(p.conn&&p.conn.open)try{p.conn.send(d)}catch(e){}}
function renderPlayers(list){$('plist').innerHTML=list.map(p=>`<li class="${p.id===myId?'you':''}" style="border-color:${safeCol(p.color)}">${rocketSVG(SKINS[p.skin])}${esc(p.name)}${p.id===myId?' (you)':''}${p.on===false?' · left':''}</li>`).join('');
 if(!G||!G.started)setRacers(list.filter(p=>p.on!==false).map(p=>({...p,km:0})))}
/* ---- relay fallback: school and work networks often block direct (WebRTC) connections.
   Messages then travel through public Nostr relays over secure websockets (port 443, like any website). ---- */
const RELAYS=['wss://relay.damus.io','wss://nos.lol','wss://relay.primal.net','wss://relay.nostr.band','wss://nostr.mom','wss://relay.snort.social'];
const RKIND=21777;
function relayUrls(){const q=new URLSearchParams(location.search).get('relay');return q?q.split(','):RELAYS}
const canRelay=()=>!!(window.NostrLite&&window.WebSocket);
let hub=null,pingTimer=null,roomGen=0;
function makeHub(room,me,onMsg){
 const NL=window.NostrLite,sk=NL.generateSecretKey(),pk=NL.getPublicKey(sk),seen=new Set(),socks=[],tag='outlier3-'+room,waiters=[];
 const h={me,open:false,closed:false,
  whenOpen(f){h.open?f():waiters.push(f)},
  send(to,d){if(h.closed)return;let ev;try{ev=NL.finalizeEvent({kind:RKIND,created_at:Math.floor(Date.now()/1000),tags:[['t',tag]],content:JSON.stringify({f:me,to,d})},sk)}catch(e){return}
   const m=JSON.stringify(['EVENT',ev]);for(const so of socks)if(so.readyState===1)try{so.send(m)}catch(e){}},
  close(){h.closed=true;for(const so of socks)try{so.close()}catch(e){}socks.length=0}};
 for(const url of relayUrls()){let so;try{so=new WebSocket(url)}catch(e){continue}socks.push(so);
  so.onopen=()=>{if(h.closed)return so.close();so.send(JSON.stringify(['REQ','o',{kinds:[RKIND],'#t':[tag],since:Math.floor(Date.now()/1000)-30}]));
   if(!h.open){h.open=true;waiters.splice(0).forEach(f=>f())}};
  so.onmessage=e=>{if(h.closed)return;let m;try{m=JSON.parse(e.data)}catch(x){return}
   if(!Array.isArray(m)||m[0]!=='EVENT'||!m[2]||typeof m[2]!=='object')return;const ev=m[2];
   if(ev.kind!==RKIND||ev.pubkey===pk||seen.has(ev.id))return;seen.add(ev.id);
   let c;try{c=JSON.parse(ev.content)}catch(x){return}
   if(!c||typeof c!=='object'||(c.to!==me&&c.to!=='*'))return;onMsg(String(c.f),c.d,ev.pubkey)};
  so.onerror=()=>{}}
 return h;
}
// A relay connection that looks like a PeerJS DataConnection, so host and guest code work with either.
function relayConn(h,peerId,pk){const L={};const c={peer:peerId,pk,open:true,relay:true,last:Date.now(),
 on(ev,f){(L[ev]=L[ev]||[]).push(f);return c},
 send(d){if(c.open)h.send(peerId,d)},
 fire(ev,x){for(const f of L[ev]||[])try{f(x)}catch(e){}},
 drop(){if(!c.open)return;c.open=false;c.fire('close')},
 close(){if(!c.open)return;h.send(peerId,{t:'bye'});c.drop()}};return c}
function relayIn(c,d){c.last=Date.now();if(!d||typeof d!=='object')return;if(d.t==='ping')return;if(d.t==='bye')return c.drop();c.fire('data',d)}
function startPings(){clearInterval(pingTimer);pingTimer=setInterval(()=>{
 const conns=G&&G.mode==='host'?players.map(p=>p.conn):[hostConn];
 for(const c of conns)if(c&&c.relay&&c.open){c.send({t:'ping'});if(Date.now()-c.last>20000)c.drop()}},4000)}
function leaveOnline(){
 clearTimeout(hostTimer);clearTimeout(nextTimer);clearInterval(countdownTimer);
 try{hostConn&&hostConn.close()}catch(e){}try{peer&&peer.destroy()}catch(e){}
 for(const p of players)if(p.conn&&p.conn.relay)try{p.conn.close()}catch(e){}
 clearInterval(pingTimer);try{hub&&hub.close()}catch(e){}
 peer=null;hostConn=null;hub=null;players=[];
}
$('b-leave').addEventListener('click',()=>{leaveOnline();G=null;myId='me';soloRacer(0);show('home')});
const pubList=()=>players.map(p=>({id:p.id,name:p.name,color:p.color,skin:p.skin,on:p.on}));

$('reactbar').innerHTML=REACTS.map(e=>`<button data-e="${e}" aria-label="React ${e}">${e}</button>`).join('');
$('reactbar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!G)return;const em=b.dataset.e;
 if(G.mode==='host')hostReact('host',em);else send({t:'react',e:em});b.disabled=true;setTimeout(()=>b.disabled=false,700)});
const reactLog={};
function hostReact(id,em){if(!REACTS.includes(em))return;const now=Date.now(),rc=reactLog[id]||(reactLog[id]=[]);while(rc.length&&now-rc[0]>3000)rc.shift();if(rc.length>=5)return;rc.push(now);
 const p=players.find(x=>x.id===id);if(!p)return;const m={t:'react',e:em,name:p.name,color:p.color};bcast(m);floatReact(m)}
function floatReact(m){if(!REACTS.includes(m.e))return;const f=document.createElement('div');f.className='floater';f.style.left=(8+Math.random()*80)+'%';f.style.setProperty('--r',(Math.random()*40-20)+'deg');
 f.innerHTML=`${m.e}<small style="background:${safeCol(m.color)}">${esc(m.name)}</small>`;$('floaters').appendChild(f);SFX.pop();setTimeout(()=>f.remove(),2900)}

// HOST
$('b-host').addEventListener('click',()=>{err('');if(!online())return err('Online play needs an internet connection.');createRoom(0)});
document.querySelectorAll('#timeseg button').forEach(b=>b.addEventListener('click',()=>{roundMs=+b.dataset.ms;document.querySelectorAll('#timeseg button').forEach(x=>x.classList.toggle('on',x===b));SFX.pop();bcast({t:'cfg',ms:roundMs})}));
function createRoom(tries){
 const code=Array.from({length:4},()=>'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random()*23)]).join('');
 leaveOnline();$('b-host').disabled=true;err('');
 const ready=()=>{if(G&&G.mode==='host'&&G.code===code)return;$('b-host').disabled=false;err('');myId='host';
  players=[{id:'host',name:myName(),color:COLORS[0],skin:mySkin,total:0,on:true,streak:0,hist:[]}];
  G={mode:'host',code,started:false};
  $('roomcode').textContent=code;$('lobbytitle').textContent='Room ready';
  $('lobbyhost').style.display='';$('lobbywait').style.display='none';$('b-start').style.display='';
  hostLobby();show('lobby');SFX.pop();startPings()};
 // direct connections (PeerJS)
 if(online()){
  peer=new Peer(PREFIX+code,peerOpts());
  peer.on('open',ready);
  peer.on('error',e=>{if(e.type==='unavailable-id'&&tries<4&&!(G&&G.mode==='host'))return createRoom(tries+1)});
  peer.on('disconnected',()=>{const me=peer;setTimeout(()=>{if(me===peer&&me&&!me.destroyed&&me.disconnected)try{me.reconnect()}catch(e){}},1500)});
  peer.on('connection',hostConn_);
 }
 // relay connections
 if(canRelay()){
  const rc=new Map();
  hub=makeHub(code,'host',(f,d,pk)=>{
   let c=rc.get(f);
   if(!c){if(!d||typeof d!=='object')return;
    if(d.t==='knock'){hub.send(f,{t:'here'});return}
    if(d.t!=='hello')return;
    c=relayConn(hub,f,pk);rc.set(f,c);hostConn_(c)}
   if(c.pk!==pk)return;relayIn(c,d)});
  hub.whenOpen(ready);
 }
 const gen=++roomGen;setTimeout(()=>{if(gen===roomGen&&!(G&&G.mode==='host'&&G.code===code)&&$('b-host').disabled){$('b-host').disabled=false;err('Could not reach the game servers. Check your internet connection and try again.')}},15000);
}
function hostConn_(conn){
 conn.on('data',d=>hostRecv(conn,d));
 conn.on('close',()=>{const p=players.find(x=>x.conn===conn);if(!p||!G)return;
  if(G.started){p.on=false;checkAllIn()}else players=players.filter(x=>x!==p);hostLobby()});
}
function hostLobby(){
 const list=pubList();renderPlayers(list);bcast({t:'lobby',players:list,ms:roundMs});
 const n=players.filter(p=>p.on).length;$('b-start').disabled=n<2;
 $('lobbymsg').textContent=n<2?'Waiting for at least one more pilot…':`${n} pilots on the pad. First stop: the Moon. Final stop: Saturn.`;
}
function hostRecv(conn,d){
 if(!d||typeof d!=='object')return;
 if(d.t==='hello'){
  if(players.some(p=>p.conn===conn))return;
  if(G.started){conn.send({t:'nope',m:'That game has already launched. Wait for the next one!'});setTimeout(()=>conn.close(),300);return}
  if(players.length>=12){conn.send({t:'nope',m:'That room is full.'});setTimeout(()=>conn.close(),300);return}
  let name=String(d.name||'Pilot').slice(0,16).trim()||'Pilot';const base=name;let n=2;while(players.some(p=>p.name===name))name=base+' '+n++;
  const used=new Set(players.map(p=>p.color)),color=COLORS.find(c=>!used.has(c))||pick(COLORS);
  const skin=SKINS[d.skin|0]?d.skin|0:0;
  players.push({id:conn.peer,name,conn,color,skin,total:0,on:true,streak:0,hist:[]});conn.send({t:'you',id:conn.peer});hostLobby();SFX.pop();return}
 const p=players.find(x=>x.conn===conn);if(!p)return;
 if(d.t==='answer')hostAnswer(p.id,d.text,d.r);
 else if(d.t==='react')hostReact(p.id,d.e);
}
$('b-start').addEventListener('click',()=>{if(!G||G.mode!=='host')return;G.started=true;G.cats=pickCats();
 for(const p of players){p.total=0;p.hist=[];p.streak=0}hostRound(0)});
function hostRestart(){players=players.filter(p=>p.on);for(const p of players){p.total=0;p.hist=[];p.streak=0}
 G.started=false;myPts=0;setMyAlt(0);bcast({t:'reset'});hostLobby();$('lobbytitle').textContent='Room ready';show('lobby')}
function hostRound(r){
 G.r=r;G.answers={};G.open=true;
 const cd=r===0?3200:0,pl=pubList().filter(p=>p.on),cat=G.cats[r];
 bcast({t:'round',r,cat:cat.raw,fresh:isNew(cat)?(cat.date===today()?'today':'new'):'',ms:roundMs,cd,pl});
 G.rStart=performance.now()+cd;
 beginRound(cat,r,roundMs,cd,pl);
 clearTimeout(hostTimer);hostTimer=setTimeout(hostEndRound,cd+roundMs+1500);
}
function beginRound(cat,r,ms,cd,pl){
 const go=()=>startRound(cat,r,ms,()=>{$('pmsg').textContent="Time's up! Waiting for results…";$('pmsg').className='msg'},pl);
 if(cd){myPts=0;setMyAlt(0);setRacers(pl.map(p=>({...p,km:0})));countdown(go)}else go();
}
function hostAnswer(id,text,r){
 if(!G.open||(r!==undefined&&r!==G.r)||G.answers[id])return;
 const left=G.rStart+roundMs-performance.now();if(left<-1500)return;
 const raw=String(text||'').slice(0,60),m=match(G.cats[G.r],raw);if(!m.e)return;
 G.answers[id]={ent:m.e,left:Math.max(0,left),auto:m.auto?raw:null};
 const ids=Object.keys(G.answers);bcast({t:'locked',ids});if(G.pl)renderLocks(G.pl,ids);if(id!=='host')SFX.pop();
 checkAllIn();
}
function checkAllIn(){if(G&&G.open&&players.filter(p=>p.on).every(p=>G.answers[p.id])){clearTimeout(hostTimer);hostTimer=setTimeout(hostEndRound,700)}}
function hostEndRound(){
 if(!G.open)return;G.open=false;
 const counts={};for(const id in G.answers){const d=G.answers[id].ent.d;counts[d]=(counts[d]||0)+1}
 const cat=G.cats[G.r];
 const res=players.map(p=>{const a=G.answers[p.id],e=a?a.ent:null;
  const s=score(e,a?a.left:0,roundMs,p.streak,G.r,!!(e&&counts[e.d]>1));
  p.streak=s.streak;p.total+=s.total;p.hist.push({p:cat.p,ent:e,s});
  return {id:p.id,name:p.name,color:p.color,skin:p.skin,a:e?e.d:null,t:e?e.t:-1,auto:a&&a.auto,s,total:p.total}});
 const msg={t:'reveal',r:G.r,p:cat.p,res,last:G.r+1>=ROUNDS};
 bcast(msg);onlineReveal(msg);
 clearTimeout(nextTimer);nextTimer=setTimeout(()=>{
  if(G.r+1<ROUNDS)hostRound(G.r+1);
  else{const fin={t:'final',board:players.map(p=>({id:p.id,name:p.name,color:p.color,skin:p.skin,on:p.on,total:p.total})),hist:players.map(p=>({id:p.id,h:p.hist.map(x=>({p:x.p,a:x.ent?x.ent.d:null,t:x.ent?x.ent.t:-1,s:x.s}))}))};bcast(fin);onlineFinal(fin)}
 },10500);
}

// GUEST
$('b-join').addEventListener('click',joinRoom);
$('joincode').addEventListener('keydown',e=>{if(e.key==='Enter')joinRoom()});
function joinRoom(){
 err('');const code=$('joincode').value.trim().toUpperCase();
 if(!/^[A-Z]{4}$/.test(code))return err('Room codes are 4 letters.');
 if(!online()&&!canRelay())return err('Online play needs an internet connection.');
 leaveOnline();$('b-join').disabled=true;$('homeerr').textContent='Connecting to room '+code+'…';
 let done=false,relayStarted=false;const timers=[];
 const fail=m=>{if(done)return;done=true;timers.forEach(clearTimeout);$('b-join').disabled=false;err(m);leaveOnline();if(G&&G.mode==='guest'){G=null;myId='me';soloRacer(0);show('home')}};
 const connected=(conn,via)=>{if(done){try{conn.close()}catch(e){}return}done=true;timers.forEach(clearTimeout);
  // keep only the path that worked
  if(via==='relay'){try{peer&&peer.destroy()}catch(e){}peer=null}else{try{hub&&hub.close()}catch(e){}hub=null}
  hostConn=conn;$('b-join').disabled=false;err('');
  G={mode:'guest',via};conn.send({t:'hello',name:myName(),skin:mySkin});
  $('lobbytitle').textContent='Room '+code;$('lobbyhost').style.display='none';$('lobbywait').style.display='';
  $('b-start').style.display='none';$('lobbymsg').textContent='';show('lobby');SFX.pop();startPings();
  conn.on('data',guestRecv);
  conn.on('close',()=>{if(G&&G.mode==='guest'&&!G.done){G.done=true;err('The host left the game.');leaveOnline();G=null;myId='me';soloRacer(0);show('home')}})};
 const tryRelay=()=>{if(relayStarted||done||!canRelay())return;relayStarted=true;
  const gid='g'+Math.random().toString(36).slice(2,10);let hostPk=null,knocks=0;
  hub=makeHub(code,gid,(f,d,pk)=>{if(f!=='host'||done&&!(hostConn&&hostConn.relay))return;
   if(!hostPk){if(!d||d.t!=='here')return;hostPk=pk;connected(relayConn(hub,'host',pk),'relay');return}
   if(pk===hostPk&&hostConn&&hostConn.relay)relayIn(hostConn,d)});
  hub.whenOpen(()=>{const knock=()=>{if(done||hostPk)return;hub.send('host',{t:'knock'});if(++knocks<8)timers.push(setTimeout(knock,1500))};knock()});
  timers.push(setTimeout(()=>fail('No room '+code+' found. Check the code, and make sure the host is still on the room screen and has the newest Outlier.'),20000))};
 // direct connection first; the relay takes over if it fails or is slow (blocked networks)
 if(online()){
  peer=new Peer(undefined,peerOpts());
  peer.on('error',()=>tryRelay());
  peer.on('open',()=>{const pc=peer.connect(PREFIX+code,{reliable:true});pc.on('open',()=>connected(pc,'direct'));pc.on('error',()=>tryRelay())});
  timers.push(setTimeout(tryRelay,5000));
 }else tryRelay();
 if(!canRelay())timers.push(setTimeout(()=>fail('Could not connect to room '+code+'. '+NET_HELP),25000));
}
function guestRecv(d){
 if(!d||typeof d!=='object'||!G)return;
 switch(d.t){
 case 'you':myId=String(d.id);break;
 case 'nope':G.done=true;err(String(d.m||''));leaveOnline();G=null;myId='me';soloRacer(0);show('home');break;
 case 'lobby':renderPlayers(Array.isArray(d.players)?d.players:[]);if(d.ms)$('lobbymsg').textContent=`Timer: ${Math.round(d.ms/1000)}s per prompt`;break;
 case 'cfg':$('lobbymsg').textContent=`Timer: ${Math.round(d.ms/1000)}s per prompt`;break;
 case 'reset':G.done=false;G.started=false;myPts=0;setMyAlt(0);show('lobby');break;
 case 'round':{const cat=buildCat(d.cat);if(!cat)break;cat.fresh=d.fresh==='today'?'today':d.fresh==='new'?'new':'';G.started=true;
  beginRound(cat,d.r|0,clamp(d.ms|0,5000,60000),clamp(d.cd|0,0,4000),Array.isArray(d.pl)?d.pl:[]);break}
 case 'locked':if(G.pl&&Array.isArray(d.ids)){renderLocks(G.pl,d.ids);if(!d.ids.includes(myId))SFX.pop()}break;
 case 'reveal':if(Array.isArray(d.res))onlineReveal(d);break;
 case 'react':floatReact(d);break;
 case 'final':if(Array.isArray(d.board)&&d.board.length){G.done=true;onlineFinal(d)}break;
 }
}

// shared online views
function onlineReveal(m){
 lockUI();onTimeout=null;
 const me=m.res.find(x=>x.id===myId);
 const rows=[...m.res].sort((a,b)=>b.s.total-a.s.total).map(x=>`<tr class="${x.id===myId?'you':''}"><td><span class="dot" style="background:${safeCol(x.color)}"></span>${esc(x.name)}</td><td>${x.a?esc(x.a):'<span class="mute">—</span>'}${x.s.echo?' <span class="pill" style="background:#7a8099">echo</span>':''}</td><td>${TIERS[x.t]?`<span class="pill" style="background:${TIERS[x.t].c}">${TIERS[x.t].n}</span>`:''}</td><td class="n">+${Number(x.s.total)||0}</td></tr>`).join('');
 $('rvlabel').textContent=`Round ${(m.r|0)+1} of ${ROUNDS}`;
 $('b-next').style.display='none';show('reveal');
 const myTot=me?Number(me.total)||0:0;
 renderReveal({prompt:String(m.p||''),a:me&&me.a,t:me&&TIERS[me.t]?me.t:-1,auto:me&&me.auto?String(me.auto):null,s:me?me.s:score(null,0,1,0,m.r,false),hintHtml:hint(G.cat),
  extra:`<table><thead><tr><th>Pilot</th><th>Answer</th><th>Tier</th><th class="n">pts</th></tr></thead><tbody>${rows}</tbody></table>${missionBar(myTot)}`,
  after:()=>{if(me)setMyAlt(myTot,true);setRacers(m.res.map(x=>({id:x.id,name:x.name,color:x.color,skin:x.skin,km:x.total})))}});
 let n=10;clearInterval(countdownTimer);const lab=()=>{$('rvnext').textContent=m.last?`Results in ${n}s`:`Next prompt in ${n}s`};lab();
 countdownTimer=setInterval(()=>{n--;if(n<=0)clearInterval(countdownTimer);else lab()},1000);
}
function board(list){const s=[...list].sort((a,b)=>b.total-a.total);
 return `<div class="history">${s.map((p,i)=>`<div class="${p.id===myId?'you':''}" style="animation-delay:${i*.08}s"><span><span class="dot" style="background:${safeCol(p.color)}"></span>${i+1}. ${esc(p.name)}${p.id===myId?' (you)':''}</span><span><b>${Number(p.total)||0} pts</b>${p.total>=SATURN?' 🪐':''}</span></div>`).join('')}</div>`}
function onlineFinal(f){
 clearInterval(countdownTimer);
 const s=[...f.board].sort((a,b)=>b.total-a.total),top=s[0].total,winners=s.filter(p=>p.total===top);
 const iWon=winners.some(p=>p.id===myId);
 const mine=((f.hist||[]).find(h=>h.id===myId)||{h:[]}).h;
 G.hist=mine.map(x=>({p:String(x.p||''),ent:TIERS[x.t]?{d:String(x.a),t:x.t}:null,s:x.s}));G.total=Number((s.find(p=>p.id===myId)||{total:0}).total)||0;
 const order=[s[1],s[0],s[2]],hts=[124,156,104];
 const pod=`<div class="podium">${order.map((p,i)=>p?`<div><div class="nm" style="font-weight:900;margin-bottom:4px">${esc(p.name)}</div><div class="pod" style="background:${safeCol(p.color)};height:${hts[i]}px">${rocketSVG(SKINS[p.skin])}<div class="sc">${Number(p.total)||0}</div></div></div>`:'<div></div>').join('')}</div>`;
 const sat=s.filter(p=>p.total>=SATURN).map(p=>p.name);
 $('fbody').innerHTML=`<h2>Game over</h2>
 <div class="winner ${iWon?'grad':''}">${iWon?(winners.length>1?'You tied for the win!':'You win! 🚀'):esc(winners.map(w=>w.name).join(' & '))+(winners.length>1?' tie for the win!':' wins!')}</div>
 <p class="mute">${sat.length?'🪐 Reached Saturn: '+esc(sat.join(', ')):'Nobody reached Saturn this time.'}</p>
 ${pod}${board(f.board)}<h3 style="margin:16px 0 4px">Your flight</h3>${missionBar(G.total)}${historyHtml(G.hist)}`;
 $('b-again').style.display=G.mode==='host'?'':'none';$('b-again').textContent='Rematch with this room';
 $('fmsg').textContent=G.mode==='guest'?'Stay here for a rematch, or head home.':'';
 show('final');setRacers(f.board.map(p=>({...p,km:p.total})));
 recordGame(G.total,G.hist,iWon&&winners.length===1);
 if(iWon){SFX.win();confetti(260)}else{SFX.tier(2);confetti(60)}
}
$('b-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('roomcode').textContent);$('lobbymsg').textContent='Code copied!'}catch(e){$('lobbymsg').textContent='Code: '+$('roomcode').textContent}});

/* ================= init ================= */
renderHome();setMyAlt(0);soloRacer(0);
window.__outlier={get via(){return G&&G.via},leave:()=>leaveOnline(),match,CATS,norm,setMyAlt,wOf,distOf};
}
