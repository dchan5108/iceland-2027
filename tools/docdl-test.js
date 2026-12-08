/* 私人文件本機化（階段 3）自動測試：下載、儲存、狀態、全部下載、失敗保留舊檔。
   只讀，唔會改網站檔案；用假 Apps Script 回應同假 PDF，冇任何真文件或登入憑證；外部網絡全部封鎖。
   用法：node tools/docdl-test.js（PASS exit 0；FAIL exit 1） */
const {chromium}=require(process.env.PW||'playwright');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.env.SITE||path.join(__dirname,'..');
const T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.jpg':'image/jpeg','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const PDF=Buffer.from('%PDF-1.4\n% fake test file\n%%EOF');
const PRIV=JSON.stringify({DOCS:[{id:'t1',type:'機票',d:1,date:'9/12',t:'測試文件',files:[['測試 A','https://drive.google.com/file/d/AAA/view'],['測試 B','https://drive.google.com/file/d/BBB/view']]}]});
let FM={'t1:0':{n:'測試 A',size:PDF.length,mt:'2027-01-01T00:00:00.000Z',mime:'application/pdf'},'t1:1':{n:'測試 B',size:PDF.length,mt:'2027-01-01T00:00:00.000Z',mime:'application/pdf'}};
let MODE={};   /* k → ok／fail／deny／bad */
const R=[];const ck=(ok,msg)=>{R.push([ok,msg]);console.log((ok?'✅ ':'❌ ')+msg)};
srv.listen(0,async()=>{const port=srv.address().port,URL0=`http://localhost:${port}/`;let b;
  try{b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
    const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
    await ctx.route(/^https?:\/\/(?!localhost)/,async r=>{const u=r.request().url();if(!/script\.google\.com/.test(u))return r.abort();
      let j={};try{j=JSON.parse(r.request().postData()||'{}')}catch(e){}
      if(j.op==='gpull')return r.fulfill({contentType:'application/json',body:JSON.stringify({ok:1,sv:13,role:'owner',email:'t@example.com',priv:PRIV,pv:1,fm:FM})});
      if(j.op==='gfile'){const m=MODE[j.k]||'ok';if(m==='deny')return r.fulfill({contentType:'application/json',body:'{"err":"deny","sv":13}'});if(m==='fail')return r.fulfill({contentType:'application/json',body:'{"err":"fail","sv":13}'});
        return r.fulfill({contentType:'application/json',body:JSON.stringify({ok:1,sv:13,k:j.k,n:FM[j.k].n,mime:'application/pdf',size:m==='bad'?PDF.length+5:PDF.length,mt:FM[j.k].mt,b64:PDF.toString('base64')})})}
      return r.fulfill({contentType:'application/json',body:'{"err":"op"}'})});
    const seed=(on,role)=>ctx.addInitScript(([p,on,role])=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');localStorage.clear();
      localStorage.setItem('iceland-gsk','test');localStorage.setItem('iceland-key','1');localStorage.setItem('iceland-role',role);localStorage.setItem('iceland-priv-0',p);if(on)localStorage.setItem('iceland-docdl','1');
      indexedDB.deleteDatabase('iceland-docs')},[PRIV,on,role]);
    const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await seed(true,'owner');
    await pg.goto(URL0);await pg.waitForTimeout(1500);
    const openDoc=async()=>{await pg.evaluate(()=>{const d=document.getElementById('docDlg');if(d&&d.open)d.close();const x=document.createElement('button');x.dataset.docs='t1';document.body.appendChild(x);x.click();x.remove()});await pg.waitForTimeout(300)};
    const st=k=>pg.evaluate(k=>{const b=document.querySelector(`#docDlg [data-dlget="${k}"],#docDlg [data-dlview="${k}"]`);const dd=b&&b.closest('dd');return dd?dd.firstChild.textContent.trim():''},k);
    const sum=()=>pg.evaluate(()=>{const d=document.querySelector('#docDlg .dlbox dd');return d?d.textContent:''});
    const idb=k=>pg.evaluate(k=>new Promise(ok=>{const q=indexedDB.open('iceland-docs',1);q.onsuccess=()=>{const g=q.result.transaction('files').objectStore('files').get(k);g.onsuccess=()=>ok(g.result?{size:g.result.size,blob:g.result.blob&&g.result.blob.size,mt:g.result.mt}:null)}}),k);
    const wait=()=>pg.waitForTimeout(500);
    await openDoc();
    ck(/已下載 0／2/.test(await sum()),'開啟文件：顯示「本機文件 已下載 0／2」');
    ck(await st('t1:0')==='未下載','未下載狀態');
    await pg.click('#docDlg [data-dlget="t1:0"]');await wait();
    ck(/^已下載（/.test(await st('t1:0')),'單一下載：狀態變「已下載（大小・日期）」');
    let o=await idb('t1:0');ck(o&&o.size===PDF.length&&o.blob===PDF.length,'單一下載：IndexedDB 有完整檔案');
    MODE['t1:0']='fail';await pg.click('#docDlg [data-dlget="t1:0"]');await wait();
    ck(/^失敗（伺服器出錯）/.test(await st('t1:0')),'更新失敗：顯示失敗原因');
    o=await idb('t1:0');ck(o&&o.blob===PDF.length,'更新失敗：舊檔保留');
    MODE['t1:1']='deny';await pg.click('#docDlg [data-dlget="t1:1"]');await wait();
    ck(/^失敗（冇權限）/.test(await st('t1:1'))&&!(await idb('t1:1')),'deny：顯示冇權限、唔會寫入');
    MODE['t1:1']='bad';await pg.click('#docDlg [data-dlget="t1:1"]');await wait();
    ck(/^失敗（檔案不完整）/.test(await st('t1:1'))&&!(await idb('t1:1')),'大小不符：顯示檔案不完整、唔會寫入');
    MODE={};await pg.click('#docDlg [data-dlall]');await pg.waitForTimeout(1200);
    ck(/已下載 2／2/.test(await sum())&&!!(await idb('t1:1')),'全部下載：兩個檔都下載');
    FM={...FM,'t1:0':{...FM['t1:0'],mt:'2027-02-01T00:00:00.000Z'}};await pg.reload();await pg.waitForTimeout(1500);await openDoc();
    ck(await st('t1:0')==='有新版','Drive 有較新版本：顯示「有新版」');
    const fr=await pg.evaluate(()=>{const b=document.querySelector('#docDlg [data-dlview="t1:1"]');if(b)b.click();return !!b});await wait();
    ck(fr&&await pg.evaluate(()=>!!document.querySelector('dialog.docdlg iframe')),'開啟本機檔案：網站內全螢幕');
    ck(!errs.length,'冇 JS 錯誤'+(errs.length?'：'+errs.join('｜'):''));
    /* 開關：未開啟或者唔係 owner 就冇本機文件功能 */
    for(const [on,role,lab] of [[false,'owner','未開啟 #docdl'],[true,'admin','admin 身分']]){const c2=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c2.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
      await c2.addInitScript(([p,on,role])=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');localStorage.setItem('iceland-gsk','test');localStorage.setItem('iceland-key','1');localStorage.setItem('iceland-role',role);localStorage.setItem('iceland-priv-0',p);if(on)localStorage.setItem('iceland-docdl','1')},[PRIV,on,role]);
      const p2=await c2.newPage();await p2.goto(URL0);await p2.waitForTimeout(1200);
      await p2.evaluate(()=>{const x=document.createElement('button');x.dataset.docs='t1';document.body.appendChild(x);x.click();x.remove()});await p2.waitForTimeout(300);
      ck(!(await p2.$('#docDlg .dlbox')),lab+'：冇本機文件功能');await c2.close()}
  }catch(e){ck(false,'測試本身出錯：'+(e&&e.message||e))}
  finally{if(b)await b.close();srv.close();const f=R.filter(x=>!x[0]).length;console.log(f?`FAIL（${f} 項）`:'PASS');process.exit(f?1:0)}});
