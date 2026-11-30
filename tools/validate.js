#!/usr/bin/env node
/* 行程資料完整性驗證工具（只讀，唔會改任何資料）
   用法：node tools/validate.js            → 簡潔 PASS／FAIL 報告
         node tools/validate.js --all      → 連 WARN 細節全部列出
   需要：Node 18+、Playwright 同 Chrome（環境變數 PW＝playwright 路徑，CHROME＝chrome 路徑）。
   合理例外寫入 tools/validate-exceptions.json：{ "問題代碼": "原因" }，報告會列做「例外」而唔當錯誤。 */
const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.resolve(__dirname,'..');
const PW=process.env.PW||'/opt/npm-tools/node_modules/playwright';
const CHROME=process.env.CHROME||'/usr/bin/google-chrome';
const ALL=process.argv.includes('--all');
let EXC={};try{EXC=JSON.parse(fs.readFileSync(path.join(__dirname,'validate-exceptions.json'),'utf8'))}catch(e){}

/* ---------- 結果收集 ---------- */
const SECT={S1:"ID 及引用",S2:"座標、導航及景點詳情",S3:"時間表／今日／地圖／搜尋一致性",S4:"J&J／T&D 版本完整性",S5:"公眾版內容過濾",S6:"時間順序、重疊及自動計時"};
const R=[];// {s, level:'FAIL'|'WARN', code, msg}
const add=(s,level,code,msg)=>R.push({s,level:EXC[code]?'EXC':level,code,msg,why:EXC[code]});

/* ---------- 靜態資料 ---------- */
global.window={};
eval(fs.readFileSync(path.join(ROOT,'data.js'),'utf8'));eval(fs.readFileSync(path.join(ROOT,'trip.js'),'utf8'));
const D=window.DATA,T=window.TRIP,pts=T.pts,dayIds=new Set(T.days.map(d=>d.d));
const tm=s=>{const m=String(s).match(/^(\d{1,2}):(\d{2})(?:\s*[–-]\s*(\d{1,2}):(\d{2}))?/);if(!m)return null;const a=+m[1]*60+ +m[2];let b=m[3]?+m[3]*60+ +m[4]:a;if(b<a)b+=1440;return {s:a,e:b}};
const fmt=x=>String(x).replace(/<[^>]*>/g,'').slice(0,26);

// S1 引用
for(const [k,legs] of Object.entries(T.ROUTES||{}))(legs||[]).forEach((l,i)=>{for(const e of ['a','b'])if(!pts[l[e]])add('S1','FAIL',`S1:route:${k}:${i}:${e}`,`ROUTES.${k}[${i}].${e}="${l[e]}" 唔喺 pts`)});
T.days.forEach(d=>{(d.legs||[]).forEach((l,i)=>{for(const e of ['a','b'])if(!pts[l[e]])add('S1','FAIL',`S1:legs:d${d.d}:${i}:${e}`,`D${d.d} legs[${i}].${e}="${l[e]}" 唔喺 pts`)});
  (d.opt||[]).forEach(o=>{if(o.k&&!pts[o.k])add('S1','FAIL',`S1:opt:d${d.d}:${o.id}`,`D${d.d} 可選行程 ${o.id} 用咗唔存在嘅地點 "${o.k}"`)});
  const ids=(d.opt||[]).map(o=>o.id),dup=ids.filter((x,i)=>ids.indexOf(x)!==i);if(dup.length)add('S1','FAIL',`S1:optdup:d${d.d}`,`D${d.d} 可選行程 ID 重複：${[...new Set(dup)].join(',')}`)});
// 所有車程段（包括版本、可選行程、情況入面嘅 legs）
T.days.forEach(d=>{const walk=(o,where)=>{if(Array.isArray(o))o.forEach((x,i)=>walk(x,where));else if(o&&typeof o==='object'){if(typeof o.a==='string'&&typeof o.b==='string'&&('m' in o||'m1' in o||'to' in o)){for(const e of ['a','b','to'])if(o[e]&&!pts[o[e]])add('S1','FAIL',`S1:leg:d${d.d}:${o.a}-${o.b}`,`D${d.d} 車程段 ${o.a}→${o.b} 用咗唔存在嘅地點 "${o[e]}"`)}else for(const [k,v] of Object.entries(o))if(k!=='legs'||where!=='top')walk(v,'in')}};walk(d,'top')});
const optIds=new Set(T.days.flatMap(d=>(d.opt||[]).map(o=>o.id)));
(T.AIOPT||[]).forEach(id=>{if(!optIds.has(id))add('S1','WARN',`S1:aiopt:${id}`,`AI 可選行程標籤「${id}」搵唔到對應可選行程（可能係舊資料）`)});
for(const [nm,o] of [['AI',T.AI],['DLY',T.DLY],['WHY',T.WHY]])for(const k of Object.keys(o||{}))if(!dayIds.has(+k))add('S1','FAIL',`S1:${nm}:${k}`,`TRIP.${nm} 有 D${k}，但冇呢日`);
// 餐廳：DINE 引用嘅餐廳 ID 要喺 REST；DINE 日子要存在；共用庫 RVK 要有 rvk 資料
const RS=D.REST||{};for(const [d,x] of Object.entries(D.DINE||{})){if(!dayIds.has(+d))add('S1','FAIL',`S1:dineday:${d}`,`DINE 有 D${d}，但冇呢日`);
  (x.map||[]).forEach(([m,id])=>{if(!RS[id])add('S1','FAIL',`S1:dinemap:${d}:${m}`,`DINE D${d} 地圖標記用咗唔存在嘅餐廳 "${id}"`);else if(!RS[id].ll)add('S1','FAIL',`S1:dinell:${d}:${id}`,`DINE D${d} 地圖標記「${id}」冇座標`)});
  (x.eat||[]).forEach(([m,id])=>{if(id&&!RS[id])add('S1','FAIL',`S1:dineeat:${d}:${id}`,`DINE D${d} 推薦用咗唔存在嘅餐廳 "${id}"`)});
  for(const [ml,o] of Object.entries(x.mo||{}))(o.o||[]).forEach(p=>{if(!RS[p.r])add('S1','FAIL',`S1:dinemo:${d}:${p.id}`,`DINE D${d}${ml} 選項「${p.id}」用咗唔存在嘅餐廳 "${p.r}"`)})}
{const used=new Set(D.RVK||[]);for(const x of Object.values(D.DINE||{})){(x.map||[]).forEach(e=>used.add(e[1]));(x.eat||[]).forEach(e=>e[1]&&used.add(e[1]));for(const o of Object.values(x.mo||{}))(o.o||[]).forEach(p=>used.add(p.r))}
  for(const id of used){const r=RS[id];if(r&&!r.type&&!r.ll)add('S2','FAIL',`S2:restll:${id}`,`餐廳「${r.n}」有用喺行程／推薦／揀選，但冇座標（自己煮、待訂除外）`)}
  const un=Object.keys(RS).filter(id=>!used.has(id)&&!RS[id].type&&!RS[id].ll);if(un.length)add('S2','WARN','S2:restll:unused',`${un.length} 間只有必點資料、冇用喺行程嘅餐廳冇座標：${un.join(',')}`)}
const rv=D.RVK||[],rvd=rv.filter((x,i)=>rv.indexOf(x)!==i);if(rvd.length)add('S1','FAIL','S1:rvkdup',`RVK ID 重複：${rvd.join(',')}`);rv.forEach(id=>{if(!RS[id]||!RS[id].rvk)add('S1','FAIL',`S1:rvk:${id}`,`RVK 共用庫「${id}」喺 REST 冇 rvk 資料`)});
const QK=Object.keys(D.Q||{}),PQK=Object.keys(D.PQ||{}),SK=Object.keys(D.SPKW||{});
// pts 座標重複
const seen={};for(const [k,v] of Object.entries(pts)){const key=(+v[1]).toFixed(4)+','+(+v[2]).toFixed(4);if(seen[key])add('S1','WARN',`S1:ptdup:${seen[key]}:${k}`,`地點 ${seen[key]} 同 ${k} 座標完全一樣`);else seen[key]=k}

// S2 座標
for(const [k,v] of Object.entries(pts)){const lon=+v[1],lat=+v[2];if(!(lon>-25&&lon<-13&&lat>63&&lat<67))add('S2','FAIL',`S2:coord:${k}`,`地點 ${k}「${fmt(v[0])}」座標 ${lon},${lat} 唔喺冰島範圍`)}
for(const [id,r] of Object.entries(RS))if(r.ll){const [lon,lat]=r.ll;if(!(lon>-25&&lon<-13&&lat>63&&lat<67))add('S2','FAIL',`S2:restcoord:${id}`,`餐廳「${r.n}」座標唔喺冰島範圍`)}
[...QK,...PQK].forEach(k=>{if(!pts[k]&&!SK.includes(k))add('S2','WARN',`S2:q:${k}`,`導航查詢 "${k}" 冇對應地點（可能係餐廳或已刪地點）`)});

// S4 版本（靜態）
T.days.forEach(d=>{
  if(d.xls){const pl=d.xls.plan||[];const real=pl.filter(r=>!/^待定$/.test(String(r[1]).trim()));
    if(!pl.length)add('S4','FAIL',`S4:xlsempty:d${d.d}`,`D${d.d} J&J 版本冇任何行程`);
    else if(real.length<=1)add('S4','WARN',`S4:xlsthin:d${d.d}`,`D${d.d} J&J 版本得 ${pl.length} 行（「${fmt(pl[0][0])} ${fmt(pl[0][1])}」），公眾版會${real.length?'只顯示呢行':'改用主行程'}`);
    pl.forEach((r,i)=>{if(r[3]){try{new RegExp(r[3],'i')}catch(e){add('S4','FAIL',`S4:xlsre:d${d.d}:${i}`,`D${d.d} J&J 第 ${i+1} 行比較規則唔正確`)}}})}
  if(d.view){const ids=d.view.opts.map(o=>o.id);if(d.view.def&&!ids.includes(d.view.def))add('S4','FAIL',`S4:viewdef:d${d.d}`,`D${d.d} 版本預設 "${d.view.def}" 唔喺選項`);
    d.view.opts.forEach(o=>{if((!o.plan||!o.plan.length)&&o.id!==d.view.def)add('S4','FAIL',`S4:viewplan:d${d.d}:${o.id}`,`D${d.d} 版本「${o.t}」冇行程`)});
    if(!d.view.opts.some(o=>/J&J/.test(o.t)))add('S4','WARN',`S4:nojj:d${d.d}`,`D${d.d} 有版本切換但冇 J&J 選項，公眾版會用預設`)}});

// S6 時間（靜態：每個版本嘅行程）
const plans=d=>[['主行程',d.plan],...(d.view?d.view.opts.map(o=>['版本 '+o.t,o.plan]):[]),...(d.xls?[['J&J',d.xls.plan]]:[]),...Object.entries(d.v||{}).map(([k,v])=>['情況 '+k,v&&v.plan])].filter(x=>x[1]&&x[1].length);
T.days.forEach(d=>plans(d).forEach(([lab,pl])=>{let prev=null;pl.forEach((r,i)=>{if(r[2]==='y'||/第二部車/.test(r[1]))return;const t=tm(r[0]);if(!t)return;
  if(prev){if(t.s<prev.t.s)add('S6','FAIL',`S6:order:d${d.d}:${lab}:${r[0]}`,`D${d.d} ${lab}：「${r[0]} ${fmt(r[1])}」早過上一行「${prev.r[0]}」`);
    else if(prev.t.e>t.s)add('S6','WARN',`S6:overlap:d${d.d}:${lab}:${prev.r[0]}`,`D${d.d} ${lab}：「${prev.r[0]} ${fmt(prev.r[1])}」同「${r[0]} ${fmt(r[1])}」時間重疊`)}
  prev={t,r}})}));

/* ---------- 瀏覽器檢查 ---------- */
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
const NAV=async([view])=>{const $=s=>document.querySelector(s),click=e=>{try{e&&e.click()}catch(x){}};
  if(view==='today')click($('#tab-today'));else{click($('#tab-trip'));click($('#mv-list'));click($('[data-tsub="trip"]'));click($(`#chips button[data-d="${view.slice(1)}"]`))}
  await new Promise(r=>setTimeout(r,300))};
const MARK={"AI 建議":/AI 建議/g,"🤖":/🤖/g,"原本時間":/原本 ?\d{1,2}:\d{2}|（原本|原本安排/g,"行程調整原因":/行程調整原因/g,"J 原版／Excel":/J 原本|J 嘅 ?Excel|跟 ?Excel|Excel ?原本|跟 ?J&J/g,"版本切換":/data-xls=|data-view=|標示不同/g};
(async()=>{
  await new Promise(r=>srv.listen(0,r));const BASE=`http://localhost:${srv.address().port}/index.html`;
  const {chromium}=require(PW);const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
  const open=async(role,{sim='2027-09-20T10:00',hash='',xls=false}={})=>{const ctx=await b.newContext({viewport:{width:390,height:844}});
    await ctx.addInitScript(([role,sim,xls])=>{try{localStorage.clear();if(role!=='pub'){localStorage.setItem('iceland-key','1');localStorage.setItem('iceland-role',role);localStorage.setItem('iceland-gsk','x')}if(sim)localStorage.setItem('iceland-sim',sim);if(xls)localStorage.setItem('iceland-xls','1');localStorage.setItem('iceland-build','2026-11-13-home3')}catch(e){}},[role,sim,xls]);
    const p=await ctx.newPage();p.on('dialog',d=>d.dismiss().catch(()=>{}));const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.route(u=>!u.toString().startsWith('http://localhost:'),r=>r.abort());await p.route(/app\.js/,async r=>{const res=await r.fetch();let t=await res.text();t=t.replace('const oid=o=>o.k||o.id||o.n;','const oid=o=>o.k||o.id||o.n;window.__VAL={get MO(){return MO},get pts(){return pts},get days(){return days},get SP(){return SP},viewOpt,rowStops,autoTime};');r.fulfill({response:res,body:t})});await p.goto(BASE+hash,{waitUntil:'load'});await p.waitForTimeout(1200);return {ctx,p,errs}};
  const DAYS=T.days.filter(d=>!d.dt&&d.d>=1).map(d=>d.d);
  const schedText=p=>p.evaluate(()=>{const s=[...document.querySelectorAll('.sched')].find(x=>x.getBoundingClientRect().height>0);return s?[...s.querySelectorAll(':scope>.t')].map(t=>t.textContent.trim().slice(0,5))+'|'+[...s.querySelectorAll('.tl-n')].map(n=>n.textContent.trim()).join('¦'):''});

  // 管理者：S1（餐廳選項）、S2（導航連結、景點詳情）、S3（地圖、搜尋）、S6（自動計時）
  const A=await open('owner');
  const own=await A.p.evaluate(()=>{const {MO,pts,days,SP,viewOpt,rowStops,autoTime}=window.__VAL;const out={mo:[],stops:[],warn:[],sp:[],meal:[]};
    for(const [d,M] of Object.entries(MO))for(const [ml,o] of Object.entries(M)){const ids=(o.o||[]).map(x=>x.k||x.id||x.n);const dup=ids.filter((x,i)=>ids.indexOf(x)!==i);if(dup.length)out.mo.push(`D${d}${ml} 選項 ID 重複：${[...new Set(dup)].join(',')}`);if(o.def&&!ids.includes(o.def)&&o.def!=='')out.mo.push(`D${d}${ml} 預設 "${o.def}" 唔喺選項`)}
    for(const [d,x] of Object.entries(DATA.DINE||{}))(x.map||[]).forEach(([m,id])=>{try{const M=MO[d];const ms=({早:['早餐','早午餐'],午:['午餐','早午餐'],晚:['晚餐']})[m]||[];const ml=ms.find(x=>M&&M[x]);if(ml&&!M[ml].o.some(o=>o.r===id))out.meal.push(`地圖餐廳標記 D${d}${m}「${id}」唔係任何 ${ml} 選項`)}catch(e){}});
    days.filter(d=>!d.dt&&d.d>=1).forEach(raw=>{try{const x=viewOpt(raw),day=x?{...raw,plan:x.plan}:raw;const ks=rowStops(day,day.plan).filter(Boolean);
      ks.forEach(k=>{if(!pts[k])out.stops.push(`D${raw.d} 時間表用咗唔存在嘅地點 "${k}"`);else if(!SP[k]&&pts[k][3]==='spot')out.sp.push(`D${raw.d} 地點 ${k}「${String(pts[k][0]).slice(0,18)}」冇景點詳情`)});
      const r=autoTime(day);if(r&&r.rtWarn&&r.rtWarn.length)r.rtWarn.forEach(w=>out.warn.push(`D${raw.d}｜${String(w).replace(/<[^>]*>/g,'').slice(0,70)}`))}catch(e){out.warn.push(`D${raw.d} 自動計時出錯：${e.message}`)}});
    return out});
  own.mo.forEach(m=>add('S1','FAIL','S1:mo:'+m,m));own.meal.forEach(m=>add('S1','WARN','S1:meal:'+m,m));own.stops.forEach(m=>add('S3','FAIL','S3:stop:'+m,m));own.sp.forEach(m=>add('S2','WARN','S2:sp:'+m,m));own.warn.forEach(m=>add('S6','WARN','S6:auto:'+m,m));
  const tripTxt={},tripAll={};
  for(const d of DAYS){await A.p.evaluate(NAV,['d'+d]);
    const bad=await A.p.evaluate(()=>{const s=[...document.querySelectorAll('.sched')].find(x=>x.getBoundingClientRect().height>0);if(!s)return ['冇時間表'];return [...s.querySelectorAll('a.drvgo,a.gpin')].filter(a=>!/^https:\/\//.test(a.getAttribute('href')||'')).map(a=>`導航掣冇連結（${(a.closest('.a')?.querySelector('.tl-n')?.textContent||a.textContent).trim().slice(0,16)}）`)});
    bad.forEach(m=>add('S2','FAIL',`S2:nav:d${d}:${m}`,`D${d} ${m}`));tripTxt[d]=await schedText(A.p);tripAll[d]=await A.p.evaluate(()=>{const s=[...document.querySelectorAll('.sched')].find(x=>x.getBoundingClientRect().height>0);return (s?s.innerText:'')+' '+(document.querySelector('#panel')?.innerText||'')})}
  // 搜尋
  await A.p.evaluate(()=>document.querySelector('#hsearch')?.click());await A.p.waitForTimeout(300);
  const names=[...new Set(DAYS.flatMap(d=>[]))];
  const stopNames=await A.p.evaluate(()=>{const {pts,days,viewOpt,rowStops}=window.__VAL;return [...new Set(days.filter(d=>!d.dt&&d.d>=1).flatMap(raw=>{try{const x=viewOpt(raw),day=x?{...raw,plan:x.plan}:raw;return rowStops(day,day.plan).filter(k=>k&&pts[k]).map(k=>String(pts[k][0]).split(/[（(]/)[0].trim())}catch(e){return []}}))]});
  for(const n of stopNames){const hit=await A.p.evaluate(async n=>{const q=document.querySelector('#spq');if(!q)return -1;q.value=n.split(' ')[0];q.dispatchEvent(new Event('input'));await new Promise(r=>setTimeout(r,60));return document.querySelectorAll('#spres > *').length},n);
    if(hit===0)add('S3','WARN',`S3:search:${n}`,`搜尋「${n.split(' ')[0]}」搵唔到結果`);if(hit===-1){add('S3','WARN','S3:search:none','搵唔到搜尋框，未能檢查搜尋');break}}
  if(A.errs.length)A.errs.slice(0,3).forEach(e=>add('S3','FAIL','S3:jserr:'+e.slice(0,40),`管理者版 JavaScript 出錯：${e.slice(0,80)}`));
  await A.ctx.close();
  // 今日頁 vs 時間表（每日用模擬日期）：今日重點地點要喺當日時間表、「最遲出發」要同時間表第一行一樣
  for(const d of DAYS){const dt=new Date(Date.UTC(2027,8,11+d)).toISOString().slice(0,10);const X=await open('owner',{sim:dt+'T07:00'});
    await X.p.evaluate(NAV,['today']);const td=await X.p.evaluate(N=>{const t=document.querySelector('#today');if(!t)return null;const dep=t.querySelector('.tdep');const {days,viewOpt,rowStops}=window.__VAL;
      const raw=days.find(x=>x.d===N);let rs=[];try{const x=viewOpt(raw),day=x?{...raw,plan:x.plan}:raw;rs=rowStops(day,day.plan).filter(Boolean)}catch(e){}
      return {keys:[...t.querySelectorAll('.tquick [data-k]')].map(b=>[b.dataset.k,b.textContent.trim()]),rs,dep:dep?dep.textContent:''}},d);
    if(!td)add('S3','WARN',`S3:today:d${d}`,`D${d} 搵唔到今日頁`);
    else{const nm=(tripAll[d]||'');td.keys.forEach(([k,n])=>{const key=n.replace(/[（(].*$/,'').trim(),toks=key.split(/\s+/).filter(x=>x.length>=2);if(!nm.includes(key)&&!toks.some(x=>nm.includes(x)))add('S3','WARN',`S3:todayitem:d${d}:${k}`,`D${d} 今日重點「${n}」唔喺當日時間表`)});
      const m=td.dep.match(/最遲\s*(\d{1,2}:\d{2})/);if(m&&!(tripTxt[d]||'').includes(m[1])&&!(tripAll[d]||'').includes(m[1]))add('S3','FAIL',`S3:todaydep:d${d}`,`D${d} 今日頁「最遲 ${m[1]} 出發」喺時間表搵唔到呢個時間`)}
    await X.ctx.close()}

  // S4、S5：公眾版、預覽公開版、真實版
  const P=await open('pub'),V=await open('owner',{hash:'#dt5x-pub'}),RL=await open('real'),J=await open('owner',{xls:true});
  const cnt={pub:{},real:{}};
  for(const d of DAYS){
    for(const [lab,X] of [['pub',P],['real',RL]]){await X.p.evaluate(NAV,['d'+d]);const h=await X.p.evaluate(()=>{const c=document.body.cloneNode(true);c.querySelectorAll('script').forEach(s=>s.remove());return c.innerHTML});
      for(const [k,re] of Object.entries(MARK)){const n=(h.match(re)||[]).length;cnt[lab][k]=(cnt[lab][k]||0)+n;if(lab==='pub'&&n)add('S5','FAIL',`S5:leak:d${d}:${k}`,`公眾版 D${d} 出現「${k}」${n} 次`)}}
    const ui=await P.p.evaluate(()=>({tick:document.querySelectorAll('.sched .tick').length,mpick:document.querySelectorAll('.sched .mpick').length,done:document.querySelectorAll('.sched .done').length}));
    if(ui.tick||ui.mpick||ui.done)add('S5','FAIL',`S5:ro:d${d}`,`公眾版 D${d} 唔係唯讀（剔號 ${ui.tick}、更改 ${ui.mpick}、完成 ${ui.done}）`);
    await V.p.evaluate(NAV,['d'+d]);const a=await schedText(P.p),v=await schedText(V.p);if(a!==v)add('S5','FAIL',`S5:preview:d${d}`,`D${d} 預覽公開版同真正公眾版唔一致`);
    const raw=T.days.find(x=>x.d===d);if(raw.xls&&(raw.xls.plan||[]).some(r=>!/^待定$/.test(String(r[1]).trim()))){await J.p.evaluate(NAV,['d'+d]);const jj=await schedText(J.p);
      if((a.split('|')[1]||'')!==(jj.split('|')[1]||''))add('S4','FAIL',`S4:pubjj:d${d}`,`D${d} 公眾版顯示嘅唔係 J&J 版本`)}}
  for(const k of Object.keys(MARK))if(k!=='J 原版／Excel'&&!cnt.real[k])add('S5','WARN',`S5:real0:${k}`,`真實版完全冇「${k}」，可能過濾過頭`);
  for(const X of [P,V,RL,J])await X.ctx.close();
  await b.close();srv.close();report()})().catch(e=>{console.error('驗證工具本身出錯：',e.message);srv.close();process.exit(2)});

function report(){const out=[];let fail=0;
  for(const [s,name] of Object.entries(SECT)){const f=R.filter(x=>x.s===s&&x.level==='FAIL'),w=R.filter(x=>x.s===s&&x.level==='WARN'),e=R.filter(x=>x.s===s&&x.level==='EXC');fail+=f.length;
    out.push(`${f.length?'❌ FAIL':w.length?'⚠️  WARN':'✅ PASS'}  ${s} ${name}${f.length?`　錯誤 ${f.length}`:''}${w.length?`　提示 ${w.length}`:''}${e.length?`　例外 ${e.length}`:''}`);
    f.forEach(x=>out.push(`      ✗ ${x.msg}`));(ALL?w:w.slice(0,5)).forEach(x=>out.push(`      · ${x.msg}`));if(!ALL&&w.length>5)out.push(`      · …另外 ${w.length-5} 項（加 --all 睇晒）`);
    if(ALL)e.forEach(x=>out.push(`      ○ ${x.msg}（例外：${x.why}）`))}
  out.push('',fail?`結果：FAIL（${fail} 個錯誤）`:'結果：PASS（冇錯誤；提示只供參考）');console.log(out.join('\n'));process.exit(fail?1:0)}
