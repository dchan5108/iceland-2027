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
const SECT={S1:"ID 及引用",S2:"座標、導航及景點詳情",S3:"時間表／今日／地圖／搜尋一致性",S4:"J&J／T&D 版本完整性",S5:"公眾版內容過濾",S6:"時間順序、重疊及自動計時",S7:"渲染、狀態及容錯（架構基線）"};
const R=[];// {s, level:'FAIL'|'WARN'|'EXC'|'KNOWN', code, msg}
/* 已知失敗（修復前 baseline）：代碼開頭符合就列做「已知」，唔計入錯誤；修好之後要喺呢度刪走，否則會出提示。 */
const KNOWN={};
const knownOf=code=>Object.keys(KNOWN).find(k=>code.startsWith(k));
const add=(s,level,code,msg)=>{const kn=level==='FAIL'&&!EXC[code]&&knownOf(code);R.push({s,level:EXC[code]?'EXC':kn?'KNOWN':level,code,msg,why:EXC[code]||(kn&&KNOWN[kn])})};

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
  const open=async(role,{sim='2027-09-20T10:00',hash='',xls=false,pre=null,poison=false,poisonw=0,poisons=false,gas=null}={})=>{const ctx=await b.newContext({viewport:{width:390,height:844}});
    await ctx.addInitScript(([role,sim,xls,pre,poison,poisonw,poisons])=>{try{if(poison)window.__POISON=1;if(poisonw)window.__POISONW=poisonw;if(poisons)window.__POISONS=1;/* 只喺第一次載入放測試資料；頁面自己重新載入時保留狀態 */if(sessionStorage.getItem('__vseed'))return;sessionStorage.setItem('__vseed','1');localStorage.clear();if(role!=='pub'){localStorage.setItem('iceland-key','1');localStorage.setItem('iceland-role',role);localStorage.setItem('iceland-gsk','x')}if(sim)localStorage.setItem('iceland-sim',sim);if(xls)localStorage.setItem('iceland-xls','1');localStorage.setItem('iceland-build','2026-11-13-home3');for(const k in pre||{})localStorage.setItem(k,pre[k])}catch(e){}},[role,sim,xls,pre,poison,poisonw,poisons]);
    const p=await ctx.newPage();p.on('dialog',d=>d.dismiss().catch(()=>{}));const errs=[],gasOps=[];p.on('pageerror',e=>errs.push(e.message));
    await p.route(u=>!u.toString().startsWith('http://localhost:'),r=>r.abort());
    /* S7 測試用：模擬 Apps Script 回應（唔會連真正後端） */if(gas)await p.route(/script\.google\.com/,r=>{try{gasOps.push(JSON.parse(r.request().postData()||'{}').op)}catch(e){}r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(gas)})});/* 用 ctx.route：Service Worker 代取或快取 app.js 時都會注入（page.route 攔唔到 SW 請求） */await ctx.route(/app\.js/,async r=>{const res=await r.fetch();let t=await res.text();t=t.replace('const oid=o=>o.k||o.id||o.n;','const oid=o=>o.k||o.id||o.n;window.__VAL={get MO(){return MO},get pts(){return pts},get days(){return days},get SP(){return SP},viewOpt,rowStops,autoTime,get TODAY(){return TODAY},select,renderPanel,get drv(){return drv},dT,baseSig,get edBaseRows(){return edBaseRows},get PRIV(){return PRIV}};');
      /* S7 測試用：只有 window.__POISON 先會令公眾版過濾中途出錯（模擬過濾失敗），平時冇作用 */t=t.replace('const clean=s=>{','const clean=s=>{if(window.__POISON&&++window.__POISON>40)throw new Error("validate:poison");');
      /* window.__POISONW＝日子：遍歷嗰日途中出錯（已過濾一部分）；__POISONS：後備清理都出錯 */t=t.replace('const walk=o=>{','const walk=o=>{if(window.__POISONW){if(o&&o.d===window.__POISONW)window.__inW=1;else if(window.__inW&&Array.isArray(o)){window.__inW=0;throw new Error("validate:poison-walk")}}');t=t.replace('const strip=o=>{','const strip=o=>{if(window.__POISONS&&o&&o.d===window.__POISONW)throw new Error("validate:poison-strip");');r.fulfill({response:res,body:t})});await p.goto(BASE+hash,{waitUntil:'load'});await p.waitForTimeout(1200);return {ctx,p,errs,gasOps}};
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

  // S7：渲染、狀態及容錯（架構修改前 baseline；所有資料只存在測試瀏覽器，唔會掂正式 localStorage 或私人資料）
  const SIM5='2027-09-16T10:00',settle=p=>p.waitForTimeout(1500);
  const panelHTML=p=>p.evaluate(()=>document.getElementById('panel')?.innerHTML||'');
  /* 錯誤回報（app.js ERR → window.__ERRS）：正常情況應該冇 */
  const errsOf=p=>p.evaluate(()=>window.__ERRS||[]);
  const noErr=async(X,code,lab)=>{const e=await errsOf(X.p);if(e.length)add('S7','FAIL',`S7:report:${code}`,`${lab}：有錯誤回報 ${e.length} 個（${e[0].slice(0,60)}）`)};
  // 1. 今日頁狀態獨立：行程頁轉日子唔應改 TODAY.d
  {const X=await open('owner',{sim:SIM5});const r=await X.p.evaluate(()=>{const {TODAY,select}=window.__VAL;TODAY.d=3;select(7);return TODAY.d});
    if(r!==3)add('S7','FAIL','S7:todayd:owner',`管理者版：今日頁揀 D3 後，行程頁轉去 D7，今日頁狀態變成 D${r}`);await X.ctx.close()}
  // 2. 總車程一致：每頁顯示嘅總車程 = 按現行設定（公眾版行程預算；管理者版跟切換）計嘅數；同一張卡唔重複
  const mins=s=>{const m=String(s||'').match(/(\d+)\s*小時(?:\s*(\d+)\s*分)?|(\d+)\s*分/);return m?(+m[1]||0)*60+(+m[2]||+m[3]||0):null};
  for(const [lab,role,pre] of [['公眾版','pub',null],['管理者版（導航時間）','owner',null],['管理者版（行程預算）','owner',{'iceland-drvbuf':'1'}]]){
    const X=await open(role,{sim:SIM5,pre});const tag=lab.replace(/[（）]/g,'');
    const exp=await X.p.evaluate(()=>{const {days,TODAY,dT}=window.__VAL;const o={};days.filter(d=>d.d>=1).forEach(raw=>{const day=TODAY.dayOf(raw);o[raw.d]=Math.round(day.legs.filter(l=>!l.c2&&!l.walk&&!l.ride).reduce((s,l)=>s+dT(l.m,l.b),0))});return o});
    await X.p.evaluate(()=>window.__VAL.select(99));
    const ov=await X.p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('#panel .ov [data-go]')].map(b=>[b.dataset.go,(b.querySelector('.ovm small')?.textContent||'').match(/🚗\s*([^·]+)/)?.[1]||''])));
    for(const d of Object.keys(exp).map(Number)){if(!exp[d])continue;
      await X.p.evaluate(NAV,['d'+d]);
      const c=await X.p.evaluate(()=>{const a=document.querySelector('#panel article.day');if(!a)return null;return {h3:a.querySelector('h3 small')?.textContent||'',hd:a.querySelector('.dhS span')?.textContent||'',st:a.querySelector('.dstat2 li span')?.textContent||'',mr:document.querySelector('#mroute span')?.textContent||''}});
      if(!c){add('S7','WARN',`S7:nocard:${tag}:d${d}`,`${lab} D${d} 搵唔到時間表卡`);continue}
      const shown=[['時間表標題',c.h3],['頭條',c.hd],['車程統計',c.st],['地圖路線卡',c.mr],['總覽',ov[d]]].map(([w,t])=>[w,mins(t)]).filter(x=>x[1]!=null);
      const bad=shown.filter(([,v])=>Math.abs(v-exp[d])>1);
      if(bad.length)add('S7','FAIL',`S7:drv:${tag}:d${d}`,`${lab} D${d} 總車程應為 ${exp[d]} 分：${bad.map(([w,v])=>`${w} ${v}`).join('、')}`);
      const inCard=shown.filter(([w])=>w!=='總覽'&&w!=='地圖路線卡'),vals=new Set(inCard.map(x=>x[1]));
      if(vals.size>1)add('S7','FAIL',`S7:drv:dup:${tag}:d${d}`,`${lab} D${d} 同一張卡顯示 ${vals.size} 個唔同總車程（${inCard.map(([w,v])=>`${w} ${v}`).join('、')}）`)}
    // 今日頁（模擬 D5）
    await X.p.evaluate(NAV,['today']);const td=await X.p.evaluate(()=>{const t=document.querySelector('#today .thero');return t?{d:+t.dataset.d,v:document.querySelector('#today .thero .dhS span')?.textContent||''}:null});
    if(td&&exp[td.d]){const v=mins(td.v);if(v!=null&&Math.abs(v-exp[td.d])>1)add('S7','FAIL',`S7:drv:${tag}:today`,`${lab} 今日頁 D${td.d} 總車程 ${v} 分，應為 ${exp[td.d]} 分`)}
    else add('S7','WARN',`S7:notoday:${tag}`,`${lab} 未能讀取今日頁總車程`);
    if(X.errs.length)add('S7','FAIL',`S7:jserr:${tag}`,`${lab} JavaScript 出錯：${X.errs[0].slice(0,80)}`);
    await noErr(X,tag,lab);await X.ctx.close()}
  // 3. 首次載入 = 重新渲染 = 轉日子再返嚟（等非同步完成後比較）
  for(const [lab,role] of [['公眾版','pub'],['管理者版','owner']]){const X=await open(role,{sim:SIM5,pre:{'iceland-day2':'5'}});await settle(X.p);
    const a=await panelHTML(X.p);await X.p.evaluate(()=>window.__VAL.renderPanel());await settle(X.p);const b2=await panelHTML(X.p);
    await X.p.evaluate(()=>{window.__VAL.select(7);window.__VAL.select(5)});await settle(X.p);const c2=await panelHTML(X.p);
    if(!a)add('S7','FAIL',`S7:first:${role}`,`${lab} 首次載入冇時間表`);
    else{if(a!==b2)add('S7','FAIL',`S7:rerender:${role}`,`${lab} D5 首次載入同重新渲染結果唔同`);if(a!==c2)add('S7','FAIL',`S7:reselect:${role}`,`${lab} D5 首次載入同轉日子再返嚟結果唔同`)}
    await noErr(X,'rerender:'+role,lab);await X.ctx.close()}
  // 4. 既有 localStorage：一日有改動（應正常顯示）＋幾個損壞 JSON（應容錯，其他資料唔受影響）
  {const B=await open('owner',{sim:SIM5});const base=await B.p.evaluate(()=>{const {days,baseSig,edBaseRows}=window.__VAL;const raw=days.find(x=>x.d===5);const rows=edBaseRows(raw);if(!rows)return null;
      const i=rows.findIndex(r=>r[2]!=='c'&&String(r[1]).length>2);if(i<0)return null;const ev=rows.map(r=>[...r]);ev[i][1]=String(ev[i][1]).replace(/<[^>]*>/g,'')+'【驗證改動】';return {sig:baseSig(raw),ev}});
    const ref={};for(const d of [4,6])ref[d]=(await B.p.evaluate(NAV,['d'+d]),await schedText(B.p));await B.ctx.close();
    if(!base)add('S7','WARN','S7:fixture','未能建立改動測試資料');
    else{const ed=JSON.stringify(base.ev),good={'iceland-edit-d5':ed,'iceland-edit-base-d5':base.sig},bad={'iceland-edit-d6':'{壞','iceland-view':'{壞','iceland-recp':'[壞','iceland-meal':'{壞','iceland-budget-v15':'{壞','iceland-upts':'壞'};
      for(const [lab,pre,tag] of [['正常改動',good,'edit'],['正常改動＋損壞 JSON',{...good,...bad},'corrupt']]){const X=await open('owner',{sim:SIM5,pre});
        if(X.errs.length)add('S7','FAIL',`S7:${tag}:jserr`,`${lab}：頁面出錯 ${X.errs[0].slice(0,80)}`);
        await X.p.evaluate(NAV,['d5']);const t5=await X.p.evaluate(()=>document.querySelector('#panel .sched')?.innerText||'');
        if(!t5.includes('驗證改動'))add('S7','FAIL',`S7:${tag}:trip`,`${lab}：D5 改動冇喺時間表顯示`);
        const tt=await X.p.evaluate(()=>JSON.stringify(window.__VAL.TODAY.dayOf(window.__VAL.days.find(x=>x.d===5)).plan));
        if(!tt.includes('驗證改動'))add('S7','FAIL',`S7:${tag}:today`,`${lab}：D5 改動冇用喺今日頁有效行程`);
        for(const d of [4,6]){await X.p.evaluate(NAV,['d'+d]);const t=await schedText(X.p);if(!t)add('S7','FAIL',`S7:${tag}:d${d}`,`${lab}：D${d} 冇時間表`);else if(t!==ref[d])add('S7','FAIL',`S7:${tag}:d${d}`,`${lab}：D${d} 時間表同正常情況唔同`)}
        const kept=await X.p.evaluate(()=>localStorage.getItem('iceland-edit-d5'));if(kept!==ed)add('S7','FAIL',`S7:${tag}:kept`,`${lab}：載入後 D5 改動資料被改寫或清走`);
        if(tag==='edit')await noErr(X,'edit',lab);
        else{const e=await errsOf(X.p);if(!e.some(x=>/改動讀取 iceland-edit-d6/.test(x)))add('S7','FAIL','S7:corrupt:report',`${lab}：損壞改動冇錯誤回報`);
          const k6=await X.p.evaluate(()=>localStorage.getItem('iceland-edit-d6'));if(k6!=='{壞')add('S7','FAIL','S7:corrupt:raw','損壞嘅原始改動資料被改寫或清走')}
        await X.ctx.close()}}}
  // 5. 公眾版過濾中途出錯：內部內容都唔應出現
  {const X=await open('pub',{sim:SIM5,poison:true});const hit=await X.p.evaluate(()=>window.__POISON||0);
    if(hit<=40)add('S7','WARN','S7:poison','模擬過濾出錯未有觸發，測試無效');
    else{const leak={};for(const d of DAYS){await X.p.evaluate(NAV,['d'+d]);const h=await X.p.evaluate(()=>document.getElementById('panel')?.innerHTML||'');for(const [k,re] of Object.entries(MARK)){const n=(h.match(re)||[]).length;if(n)leak[k]=(leak[k]||0)+n}}
      const why=await X.p.evaluate(()=>Object.keys((window.TRIP&&window.TRIP.WHY)||{}).length);if(why)leak['TRIP.WHY']=why;
      if(Object.keys(leak).length)add('S7','FAIL','S7:filterfail:pub',`公眾版過濾出錯後顯示內部內容：${Object.entries(leak).map(([k,n])=>`${k} ${n}`).join('、')}`);
      const e=await errsOf(X.p);if(!e.some(x=>/公眾版過濾/.test(x)))add('S7','FAIL','S7:filterfail:report','公眾版過濾出錯冇錯誤回報');
      if(X.errs.length)add('S7','FAIL','S7:filterfail:jserr',`公眾版過濾出錯後頁面出錯：${X.errs[0].slice(0,80)}`)}
    await X.ctx.close()}
  // 5b. 公眾版過濾遍歷途中出錯：嗰日用後備清理；後備都失敗就唔顯示嗰日
  {const PD=(T.days.find(d=>!d.dt&&d.d>=1&&/AI\s*建議|原本|J 原本|Excel/.test(JSON.stringify(d)))||{}).d;
    if(!PD)add('S7','WARN','S7:walkfail:none','搵唔到有內部內容嘅日子，未能測試遍歷出錯');
    else for(const [lab,opt,tag] of [['遍歷出錯',{poisonw:PD},'walk'],['遍歷及後備都出錯',{poisonw:PD,poisons:true},'strip']]){const X=await open('pub',{sim:SIM5,...opt});
      const e=await errsOf(X.p),hasDay=await X.p.evaluate(d=>!!document.querySelector(`#chips button[data-d="${d}"]`),PD);
      if(!e.some(x=>x.includes('公眾版過濾 D'+PD)))add('S7','FAIL',`S7:walkfail:${tag}:report`,`${lab}（D${PD}）：冇錯誤回報，測試可能無效`);
      if(tag==='walk'&&!hasDay)add('S7','FAIL','S7:walkfail:walk:day',`${lab}：D${PD} 後備清理成功，但成日唔見咗`);
      if(tag==='strip'&&hasDay)add('S7','FAIL','S7:walkfail:strip:day',`${lab}：D${PD} 未完成過濾，但仍然顯示`);
      const leak={};for(const d of DAYS){if(tag==='strip'&&d===PD)continue;await X.p.evaluate(NAV,['d'+d]);const h=await X.p.evaluate(()=>document.getElementById('panel')?.innerHTML||'');for(const [k,re] of Object.entries(MARK)){const n=(h.match(re)||[]).length;if(n)leak[`D${d} ${k}`]=n}}
      await X.p.evaluate(NAV,['today']);const ht=await X.p.evaluate(()=>document.querySelector('#today')?.innerHTML||'');for(const [k,re] of Object.entries(MARK)){const n=(ht.match(re)||[]).length;if(n)leak[`今日頁 ${k}`]=n}
      if(Object.keys(leak).length)add('S7','FAIL',`S7:walkfail:${tag}:leak`,`${lab}（D${PD}）後顯示內部內容：${Object.entries(leak).map(([k,n])=>`${k} ${n}`).join('、')}`);
      if(X.errs.length)add('S7','FAIL',`S7:walkfail:${tag}:jserr`,`${lab}：頁面出錯 ${X.errs[0].slice(0,80)}`);
      await X.ctx.close()}}
  // 5c. 私人資料更新：團員同步後，當次畫面即刻唔再用舊資料（例如已隱藏嘅文件），亦唔會不停重載
  {const oldP=JSON.stringify({DOCS:[{id:'h0stay',t:'舊'},{id:'v1',t:'保留'}]}),newP=JSON.stringify({DOCS:[{id:'v1',t:'保留'}]});
    const X=await open('real',{sim:SIM5,pre:{'iceland-priv-0':oldP},gas:{ok:1,sv:11,role:'real',email:'m@example.com',priv:newP,pv:1}});
    /* 等重新載入完成（第二次同步之後新頁面已讀入私人資料；PRIV={} 係重載途中嘅空值，唔當就緒），最多 8 秒 */for(let i=0;i<16;i++){await X.p.waitForTimeout(500);try{if(X.gasOps.length>=2&&await X.p.evaluate(()=>!!(window.__VAL&&window.__VAL.PRIV&&window.__VAL.PRIV.DOCS)))break}catch(e){}}await X.p.waitForTimeout(300);
    const r=await X.p.evaluate(()=>({ls:localStorage.getItem('iceland-priv-0')||'',mem:JSON.stringify(window.__VAL&&window.__VAL.PRIV||{})}));
    if(r.ls.includes('h0stay'))add('S7','FAIL','S7:privsync:ls','私人資料更新後 localStorage 仍有舊文件');
    if(r.mem.includes('h0stay'))add('S7','FAIL','S7:privsync:mem','私人資料更新後當次畫面仍用舊文件');
    if(!r.mem.includes('v1'))add('S7','FAIL','S7:privsync:keep','私人資料更新後新資料冇載入');
    if(X.gasOps.length>2)add('S7','FAIL','S7:privsync:loop',`私人資料更新後重複重載（${X.gasOps.length} 次同步）`);
    if(X.errs.length)add('S7','FAIL','S7:privsync:jserr',`私人資料更新後頁面出錯：${X.errs[0].slice(0,80)}`);
    await X.ctx.close()}
  // 5d. 今日頁同行程頁：路線名稱一致、兩頁天氣都有填（模擬日子用示範天氣）
  {const X=await open('owner',{sim:SIM5});const days=await X.p.evaluate(()=>window.__VAL.days.filter(d=>d.d>=1).map(d=>d.d));
    for(const d of days){await X.p.evaluate(d=>{const T=window.__VAL.TODAY;T.d=d;T.render()},d);await X.p.evaluate(NAV,['d'+d]);await X.p.waitForTimeout(400);
      const r=await X.p.evaluate(()=>({t:document.querySelector('#today .dhR')?.textContent||'',p:document.querySelector('#panel article.day .dhR')?.textContent||''}));
      if(r.t&&r.p&&r.t!==r.p)add('S7','FAIL',`S7:route:d${d}`,`D${d} 今日頁路線「${r.t}」同行程頁「${r.p}」唔同`)}
    await X.p.evaluate(()=>{const T=window.__VAL.TODAY;T.d=5;T.render()});await X.p.evaluate(NAV,['d5']);await X.p.waitForTimeout(1200);
    const w=await X.p.evaluate(()=>[...document.querySelectorAll('[data-twx]')].map(e=>(e.closest('#today')?'今日頁':'行程頁')+'|'+e.textContent.trim()));
    w.forEach(x=>{const [where,t]=x.split('|');if(!/°/.test(t))add('S7','FAIL',`S7:wx:${where}`,`${where}天氣冇填（${t.slice(0,20)}）`)});
    if(w.length<2)add('S7','WARN','S7:wx:count',`只搵到 ${w.length} 個天氣格`);
    await X.ctx.close()}
  // 6. S5 補充：公眾版總覽同今日頁都唔應有內部內容
  {const X=await open('pub',{sim:SIM5});for(const v of ['d99','today']){await X.p.evaluate(NAV,[v]);const h=await X.p.evaluate(v=>(v==='today'?document.querySelector('#today'):document.getElementById('panel'))?.innerHTML||'',v);
      for(const [k,re] of Object.entries(MARK)){const n=(h.match(re)||[]).length;if(n)add('S5','FAIL',`S5:leak:${v}:${k}`,`公眾版${v==='today'?'今日頁':'總覽'}出現「${k}」${n} 次`)}}
    await noErr(X,'pub','公眾版總覽／今日頁');await X.ctx.close()}
  for(const k of Object.keys(KNOWN))if(!R.some(x=>x.level==='KNOWN'&&x.code.startsWith(k)))add('S7','WARN',`S7:knownfixed:${k}`,`已知失敗「${KNOWN[k]}」冇再出現，請喺 KNOWN 刪走`);
  await b.close();srv.close();report()})().catch(e=>{console.error('驗證工具本身出錯：',e.message);srv.close();process.exit(2)});

function report(){const out=[];let fail=0,known=0;
  for(const [s,name] of Object.entries(SECT)){const f=R.filter(x=>x.s===s&&x.level==='FAIL'),w=R.filter(x=>x.s===s&&x.level==='WARN'),e=R.filter(x=>x.s===s&&x.level==='EXC'),kn=R.filter(x=>x.s===s&&x.level==='KNOWN');fail+=f.length;known+=kn.length;
    out.push(`${f.length?'❌ FAIL':w.length?'⚠️  WARN':'✅ PASS'}  ${s} ${name}${f.length?`　錯誤 ${f.length}`:''}${w.length?`　提示 ${w.length}`:''}${kn.length?`　已知失敗 ${kn.length}`:''}${e.length?`　例外 ${e.length}`:''}`);
    f.forEach(x=>out.push(`      ✗ ${x.msg}`));kn.forEach(x=>out.push(`      ◇ ${x.msg}（已知：${x.why}）`));(ALL?w:w.slice(0,5)).forEach(x=>out.push(`      · ${x.msg}`));if(!ALL&&w.length>5)out.push(`      · …另外 ${w.length-5} 項（加 --all 睇晒）`);
    if(ALL)e.forEach(x=>out.push(`      ○ ${x.msg}（例外：${x.why}）`))}
  out.push('',(fail?`結果：FAIL（${fail} 個錯誤）`:'結果：PASS（冇錯誤；提示只供參考）')+(known?`；已知失敗 ${known} 項（修復前 baseline）`:''));console.log(out.join('\n'));process.exit(fail?1:0)}
