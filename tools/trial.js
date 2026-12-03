#!/usr/bin/env node
/* CSS 候選試驗（只讀，唔改檔案）：喺瀏覽器 CSSOM 暫時改規則，比較 computed style，搵出可以安全改嘅候選
   用法：node tools/trial.js <候選.json> <結果.json> [設定.json]
   候選：[{"sel":"#budget li","p":"background","media":"","op":"flag"|"del"}, ...]
     op flag＝拎走 !important；del＝刪除宣告。sel／media 要同 style.css 原文一樣（空白、引號唔計）
   模式（環境變數 MODE）：
     each（預設）：逐條試
     group：成批一齊試，有差異就對半拆開再試，直至搵出有問題嘅候選
     seq：按次序累積試（已通過嘅保持套用，再試下一條），避免多條宣告互相抵消；同一 sel＋p＋media 一旦通過，後面同 key 嘅候選（例如 flag 版）會跳過
   SCOPE＝CSS selector：只比較嗰個元素同佢入面嘅元素；SCOPE=@cand：只比較候選規則配對到嘅元素、佢哋嘅父元素同子孫（較快）；SCOPE=@each：每次只比較被試候選配對到嘅元素（繼承屬性連子孫），最快，但唔包排版連鎖影響，一定要靠最後 snap2 驗收；預設成份文件
   設定格式同 tools/snap2.js；SITE、PW、CHROME 環境變數同 snap2.js 一樣。
   注意：結果只係篩選，最後一定要改 style.css 再用 snap2.js／cmp.js 驗收。 */
const fs=require('fs'),path=require('path'),http=require('http');
if(process.argv.length<4){console.error('用法：node tools/trial.js <候選.json> <結果.json> [設定.json]');process.exit(2)}
const ROOT=path.resolve(process.env.SITE||path.join(__dirname,'..'));const CAND=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const PW=process.env.PW||'playwright',LAUNCH={args:['--no-sandbox'],...(process.env.CHROME?{executablePath:process.env.CHROME}:{})};
const MODE=process.env.MODE||'each',SCOPE=process.env.SCOPE||'';
const CFG=process.argv[4]?JSON.parse(fs.readFileSync(process.argv[4],'utf8')):[['owner','light',390,['budget','budgetx']]];
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,s)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
const go=require('./snap-views.js');
const PAGE=([CAND,MODE,SCOPE])=>{const norm=s=>String(s).replace(/@media/g,'').replace(/[\s"']/g,'');
  const host=x=>x.replace(/::?(before|after|placeholder|marker|selection|-webkit-[\w-]+)/g,'').replace(/:(hover|focus|focus-visible|focus-within|active)/g,'');
  const roots=()=>{if(SCOPE!=='@cand')return [...document.querySelectorAll(SCOPE)];const set=new Set();CAND.forEach(c=>{try{document.querySelectorAll(host(c.sel)).forEach(e=>set.add(e))}catch(x){}});return [...set]};
  const els=()=>SCOPE?[...new Set(roots().flatMap(e=>[e.parentElement||e,e,...e.querySelectorAll('*')]))]:[...document.querySelectorAll('*')];
  const snap=()=>{try{document.getAnimations().forEach(a=>{a.pause();a.currentTime=0})}catch(e){}const one=c=>{const a=[];for(let i=0;i<c.length;i++)a.push(c[i]+':'+c.getPropertyValue(c[i]));return a.sort().join(';')};
    return els().map(e=>{let s=one(getComputedStyle(e));for(const p of ['::before','::after']){const c=getComputedStyle(e,p);if(c.content&&c.content!=='none')s+=p+one(c)}return s})};
  const sh=[...document.styleSheets].find(x=>/style\.css/.test(x.href||''));const rules=[];const walk=(rs,m)=>{for(const r of rs){if(r.type===4){walk(r.cssRules,m.concat(r.media.mediaText));continue}if(r.type===1)rules.push([r,m.join(' & ')])}};walk(sh.cssRules,[]);
  const find=c=>{const h=rules.find(([r,m])=>norm(r.selectorText)===norm(c.sel)&&norm(m)===norm(c.media)&&r.style.getPropertyPriority(c.p)==='important');return h&&h[0]};
  const base=SCOPE==='@each'?[]:snap();const same=x=>x.length===base.length&&x.every((v,i)=>v===base[i]);
  const apply=list=>{const saved=list.map(c=>{const r=find(c);return [r,r&&r.style.cssText]});list.forEach(c=>{const r=find(c);if(!r)return;const v=r.style.getPropertyValue(c.p);if(c.op==='del')r.style.removeProperty(c.p);else r.style.setProperty(c.p,v,'')});return ()=>saved.forEach(([r,t])=>{if(r)r.style.cssText=t})};
  const INH=/^(color|font|line-height|letter-spacing|text-|white-space|word-|visibility|cursor|direction|list-style|quotes|tab-size|-webkit-text)/;
  const own=list=>{const set=new Set();list.forEach(c=>{try{document.querySelectorAll(host(c.sel)).forEach(e=>{set.add(e);if(INH.test(c.p))e.querySelectorAll('*').forEach(x=>set.add(x))})}catch(x){}});return [...set]};
  const test=list=>{if(SCOPE==='@each'){const E=own(list);const one=c=>{const a=[];for(let i=0;i<c.length;i++)a.push(c[i]+':'+c.getPropertyValue(c[i]));return a.sort().join(';')};const sn=()=>E.map(e=>{let s=one(getComputedStyle(e));for(const p of ['::before','::after']){const c=getComputedStyle(e,p);if(c.content&&c.content!=='none')s+=p+one(c)}return s});const b=sn();const undo=apply(list);const a=sn();undo();return a.every((v,i)=>v===b[i])}
    const undo=apply(list);const ok=same(snap());undo();return ok};
  const bad=new Set(),missing=[];CAND.forEach((c,i)=>{if(!find(c)){missing.push(i);bad.add(i)}});
  const idx=CAND.map((c,i)=>i).filter(i=>!bad.has(i));let runs=0;
  const rec=ids=>{if(!ids.length)return;runs++;if(test(ids.map(i=>CAND[i])))return;if(ids.length===1){bad.add(ids[0]);return}const h=ids.length>>1;rec(ids.slice(0,h));rec(ids.slice(h))};
  const key=c=>c.sel+'|'+c.p+'|'+c.media;
  if(MODE==='group')rec(idx);
  else if(MODE==='seq'){const acc=[],done=new Set();idx.forEach(i=>{const c=CAND[i];if(done.has(key(c))){bad.add(i);return}runs++;if(test(acc.concat([c]))){acc.push(c);done.add(key(c))}else bad.add(i)})}
  else idx.forEach(i=>{runs++;if(!test([CAND[i]]))bad.add(i)});
  const restored=SCOPE==='@each'?true:same(snap());return {bad:[...bad],missing,runs,restored}};
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const BASE=`http://localhost:${srv.address().port}/index.html`;
  const {chromium}=require(PW);const b=await chromium.launch(LAUNCH);const R={};const badAll=new Set();
  for(const [role,cs,w,VIEWS,SIM='2027-09-20T10:00'] of CFG){const ctx=await b.newContext({viewport:{width:w,height:844},colorScheme:cs,serviceWorkers:'block'});
    await ctx.addInitScript(([role,SIM])=>{localStorage.clear();if(role!=='pub'){localStorage.setItem('iceland-key','1');localStorage.setItem('iceland-role',role);localStorage.setItem('iceland-gsk','x')}localStorage.setItem('iceland-sim',SIM);localStorage.setItem('iceland-build','2026-11-13-home3')},[role,SIM]);
    for(const v of VIEWS){const p=await ctx.newPage();await p.clock.setFixedTime(new Date(SIM+':00'));p.on('dialog',d=>d.dismiss().catch(()=>{}));
      await p.route(u=>!u.toString().startsWith('http://localhost:'),r=>r.abort());await p.goto(BASE,{waitUntil:'load'});await p.waitForTimeout(1500);await go(p,v);
      const r=await p.evaluate(PAGE,[CAND,MODE,SCOPE]);R[`${role}_${cs}_${w}_${v}`+(SIM==='2027-09-20T10:00'?'':'_'+SIM.replace(/\D/g,'').slice(4))]=r;r.bad.forEach(i=>badAll.add(i));await p.close();process.stderr.write('.')}
    await ctx.close()}
  const out={通過:CAND.filter((c,i)=>!badAll.has(i)),唔通過:CAND.filter((c,i)=>badAll.has(i)),畫面:R};
  fs.writeFileSync(process.argv[3],JSON.stringify(out,null,1));console.log(`通過 ${out.通過.length}／唔通過 ${out.唔通過.length}`);await b.close();srv.close()})().catch(e=>{console.error(e.message);process.exit(2)});
