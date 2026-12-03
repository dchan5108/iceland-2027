#!/usr/bin/env node
/* CSS 外觀快照（只讀）：全頁截圖＋所有元素 computed style（連 ::before／::after）
   用法：node tools/snap2.js <輸出目錄> [設定.json]
   - 網站目錄預設係 repo 根目錄（環境變數 SITE 可改，例如另一個版本嘅 git archive）
   - 設定：[[角色, "light"|"dark", 闊度, [畫面...], 模擬時間（可選，預設 "2027-09-20T10:00"）], ...]；角色 owner／pub；畫面見下面 go()
   - 需要 Playwright（環境變數 PW＝playwright 路徑；CHROME＝Chrome 路徑，唔設就用 Playwright 自帶）
   - 為咗結果穩定：固定時間 2027-09-20 10:00、封鎖外部網絡、唔用 Service Worker、
     每個畫面用新分頁、比較前暫停動畫、computed style 排序、去走伺服器 port */
const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
if(!process.argv[2]){console.error('用法：node tools/snap2.js <輸出目錄> [設定.json]');process.exit(2)}
const ROOT=path.resolve(process.env.SITE||path.join(__dirname,'..')),OUT=path.resolve(process.argv[2]);
const PW=process.env.PW||'playwright',LAUNCH={args:['--no-sandbox'],...(process.env.CHROME?{executablePath:process.env.CHROME}:{})};
const V8=['home','today','prep','budget','budgetx','d2','d5','d9'];
const CFG=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')):[['owner','light',390,V8],['owner','dark',390,V8],['pub','light',390,V8],['pub','dark',390,V8],['owner','light',1280,['home','budget','budgetx','d5']],['pub','dark',1280,['budget','budgetx']],['owner','light',800,['budget','budgetx','home']]];
if((OUT+path.sep).startsWith(ROOT+path.sep)){console.error('輸出目錄唔可以喺網站目錄入面（截圖會被 commit 或者上載）');process.exit(2)}
fs.mkdirSync(OUT,{recursive:true});
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
const SNAP=()=>{try{document.getAnimations().forEach(a=>{a.pause();a.currentTime=0})}catch(e){}
  const H=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
  const st=c=>{const a=[];for(let i=0;i<c.length;i++){const k=c[i];a.push(k+':'+c.getPropertyValue(k))}return a.sort().join(';').replace(/localhost:\d+/g,'localhost')+';'};
  const out=[];for(const e of document.querySelectorAll('*')){const id=e.tagName+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).join('.'):'');
    let s=st(getComputedStyle(e));for(const p of ['::before','::after']){const c=getComputedStyle(e,p);if(c.content&&c.content!=='none')s+=p+st(c)}out.push(id+'|'+H(s))}
  return out};
const go=require('./snap-views.js');
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const BASE=`http://localhost:${srv.address().port}/index.html`;
  const {chromium}=require(PW);const b=await chromium.launch(LAUNCH);const R={};
  for(const [role,cs,w,VIEWS,SIM='2027-09-20T10:00'] of CFG){const ctx=await b.newContext({viewport:{width:w,height:844},colorScheme:cs,serviceWorkers:'block'});
    await ctx.addInitScript(([role,SIM])=>{localStorage.clear();if(role!=='pub'){localStorage.setItem('iceland-key','1');localStorage.setItem('iceland-role',role);localStorage.setItem('iceland-gsk','x')}localStorage.setItem('iceland-sim',SIM);localStorage.setItem('iceland-build','2026-11-13-home3')},[role,SIM]);
    const seen={};
    for(const v of VIEWS){const p=await ctx.newPage();await p.clock.setFixedTime(new Date(SIM+':00'));const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss().catch(()=>{}));
      await p.route(u=>!u.toString().startsWith('http://localhost:'),r=>r.abort());await p.goto(BASE,{waitUntil:'load'});await p.waitForTimeout(1500);
      let K=`${role}_${cs}_${w}_${v}`+(SIM==='2027-09-20T10:00'?'':'_'+SIM.replace(/\D/g,'').slice(4)).replace(/[^\w.-]+/g,'-');seen[K]=(seen[K]||0)+1;if(seen[K]>1)K+='_'+seen[K];
      await go(p,v);R[K]={css:await p.evaluate(SNAP)};const img=await p.screenshot({fullPage:true,animations:'disabled',caret:'hide'});
      R[K].png=crypto.createHash('md5').update(img).digest('hex');R[K].errs=errs;fs.writeFileSync(path.join(OUT,K+'.png'),img);await p.close();process.stderr.write('.')}
    await ctx.close()}
  fs.writeFileSync(path.join(OUT,'r.json'),JSON.stringify(R));await b.close();srv.close();process.stderr.write('\n')})().catch(e=>{console.error(e.message);process.exit(2)});
