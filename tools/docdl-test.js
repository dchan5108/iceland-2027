/* 私人文件本機化（階段 3–4）自動測試：下載、儲存、狀態、全部下載、失敗保留舊檔；優先開本機、刪除、清除、同檔去重、權限撤回、登入失效／切換使用者清除。
   只讀，唔會改網站檔案；用假 Apps Script 回應同假 PDF，冇任何真文件或登入憑證；外部網絡全部封鎖。
   用法：node tools/docdl-test.js（PASS exit 0；FAIL exit 1） */
const {chromium}=require(process.env.PW||'playwright');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.env.SITE||path.join(__dirname,'..');
const T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.jpg':'image/jpeg','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const PDF=Buffer.from('%PDF-1.4\n% fake test file\n%%EOF');
const PRIV=JSON.stringify({DOCS:[{id:'t1',type:'機票',d:1,date:'9/12',t:'測試文件',files:[['測試 A','https://drive.google.com/file/d/AAA/view'],['測試 B','https://drive.google.com/file/d/BBB/view']]},{id:'t2',type:'機票',d:12,date:'9/23',t:'測試回程',files:[['測試 A','https://drive.google.com/file/d/AAA/view']]}]});
let FM={'t1:0':{n:'測試 A',size:PDF.length,mt:'2027-01-01T00:00:00.000Z',mime:'application/pdf'},'t1:1':{n:'測試 B',size:PDF.length,mt:'2027-01-01T00:00:00.000Z',mime:'application/pdf'},'t2:0':{n:'測試 A',size:PDF.length,mt:'2027-01-01T00:00:00.000Z',mime:'application/pdf'}};
let GP={};let NF=0;   /* GP：gpull 額外欄位（模擬登入失效／另一個使用者）；NF：gfile 次數 */
let MODE={};   /* k → ok／fail／deny／bad */
const R=[];const ck=(ok,msg)=>{R.push([ok,msg]);console.log((ok?'✅ ':'❌ ')+msg)};
srv.listen(0,async()=>{const port=srv.address().port,URL0=`http://localhost:${port}/`;let b;
  try{b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
    const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
    await ctx.route(/^https?:\/\/(?!localhost)/,async r=>{const u=r.request().url();if(!/script\.google\.com/.test(u))return r.abort();
      let j={};try{j=JSON.parse(r.request().postData()||'{}')}catch(e){}
      if(j.op==='gpull')return r.fulfill({contentType:'application/json',body:JSON.stringify(GP.err?{err:GP.err}:{ok:1,sv:13,role:'owner',email:GP.email||'t@example.com',priv:PRIV,pv:1,fm:FM})});
      if(j.op==='gfile'){NF++;const m=MODE[j.k]||'ok';if(m==='deny')return r.fulfill({contentType:'application/json',body:'{"err":"deny","sv":13}'});if(m==='fail')return r.fulfill({contentType:'application/json',body:'{"err":"fail","sv":13}'});
        return r.fulfill({contentType:'application/json',body:JSON.stringify({ok:1,sv:13,k:j.k,n:FM[j.k].n,mime:'application/pdf',size:m==='bad'?PDF.length+5:PDF.length,mt:FM[j.k].mt,b64:PDF.toString('base64')})})}
      return r.fulfill({contentType:'application/json',body:'{"err":"op"}'})});
    const seed=(on,role)=>ctx.addInitScript(([p,on,role])=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');localStorage.clear();
      localStorage.setItem('iceland-gsk','test');localStorage.setItem('iceland-key','1');localStorage.setItem('iceland-role',role);localStorage.setItem('iceland-priv-0',p);if(on)localStorage.setItem('iceland-docdl','1');
      indexedDB.deleteDatabase('iceland-docs')},[PRIV,on,role]);
    const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await seed(true,'owner');
    await pg.goto(URL0);await pg.waitForTimeout(1500);
    const openDoc=async(id='t1')=>{await pg.evaluate(id=>{const d=document.getElementById('docDlg');if(d&&d.open)d.close();const x=document.createElement('button');x.dataset.docs=id;document.body.appendChild(x);x.click();x.remove()},id);await pg.waitForTimeout(300)};
    const st=k=>pg.evaluate(k=>{const b=document.querySelector(`#docDlg [data-dlget="${k}"],#docDlg [data-dlview="${k}"]`);const dd=b&&b.closest('dd');return dd?dd.firstChild.textContent.trim():''},k);
    const sum=()=>pg.evaluate(()=>{const d=document.querySelector('#docDlg .dlbox dd');return d?d.textContent:''});
    const idb=k=>pg.evaluate(k=>new Promise(ok=>{const q=indexedDB.open('iceland-docs',1);q.onsuccess=()=>{const d=q.result;if(!d.objectStoreNames.contains('files')){d.close();indexedDB.deleteDatabase('iceland-docs');return ok(null)}/* 測試唔可以留低空資料庫 */const g=d.transaction('files').objectStore('files').get(k);g.onsuccess=()=>{d.close();ok(g.result?{size:g.result.size,blob:g.result.blob&&g.result.blob.size,mt:g.result.mt}:null)}}}),k);
    const wait=()=>pg.waitForTimeout(500);
    await openDoc();
    ck(/已下載 0／3/.test(await sum()),'開啟文件：顯示「本機文件 已下載 0／3」');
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
    ck(/已下載 3／3/.test(await sum())&&!!(await idb('t1:1'))&&!!(await idb('t2:0')),'全部下載：全部檔案下載');
    FM={...FM,'t1:0':{...FM['t1:0'],mt:'2027-02-01T00:00:00.000Z'}};await pg.reload();await pg.waitForTimeout(1500);await openDoc();
    ck(await st('t1:0')==='有新版','Drive 有較新版本：顯示「有新版」');
    const fr=await pg.evaluate(()=>{const b=document.querySelector('#docDlg [data-dlview="t1:1"]');if(b)b.click();return !!b});await wait();
    ck(fr&&await pg.evaluate(()=>!!document.querySelector('dialog.docdlg iframe')),'開啟本機檔案：網站內全螢幕');
    /* 階段 4（先將 t1:0 改返同 t2:0 一樣，用嚟測試同檔去重） */
    FM={...FM,'t1:0':{...FM['t1:0'],mt:'2027-01-01T00:00:00.000Z'}};await pg.reload();await pg.waitForTimeout(1500);await openDoc();
    await pg.evaluate(()=>{const a=document.querySelector('#docDlg a[data-dlk="t1:1"]');a&&a.click()});await wait();
    ck(await pg.evaluate(()=>[...document.querySelectorAll('dialog.docdlg')].some(d=>d.open&&d.querySelector('iframe'))),'撳 Drive 連結：本機有就喺網站內開');
    await pg.evaluate(()=>[...document.querySelectorAll('dialog.docdlg')].forEach(d=>d.querySelector('iframe')&&d.close()));await openDoc('t2');
    await pg.click('#docDlg [data-dlrm="t2:0"]');await wait();ck(!(await idb('t2:0'))&&await st('t2:0')==='未下載',"刪除單一檔案");
    NF=0;await openDoc('t2');await pg.click('#docDlg [data-dlget="t2:0"]');await wait();
    ck(NF===0&&!!(await idb('t2:0')),'同一個檔（去程回程同一張）：用本機副本，唔再下載');
    await ctx.setOffline(true);await pg.click('#docDlg [data-dlrm="t2:0"]');await wait();
    await pg.evaluate(()=>{const a=document.querySelector('#docDlg a[data-dlk="t2:0"]');a&&a.click()});await wait();
    ck(await st('t2:0')==='未下載，需要網絡','離線而未下載：提示「未下載，需要網絡」');await ctx.setOffline(false);
    FM={...FM};delete FM['t1:1'];await pg.reload();await pg.waitForTimeout(1500);await pg.reload();await pg.waitForTimeout(1500);
    ck(!(await idb('t1:1'))&&!!(await idb('t1:0')),'權限撤回：伺服器清單冇嘅檔案由本機刪走，其他保留');
    FM['t1:1']={n:'測試 B',size:PDF.length,mt:'2027-01-01T00:00:00.000Z',mime:'application/pdf'};
    pg.once('dialog',d=>d.accept());await openDoc();await pg.click('#docDlg [data-dlrmall]');await wait();
    ck(!(await idb('t1:0'))&&/已下載 0／2/.test(await sum()),'清除全部（要確認）');
    await pg.click('#docDlg [data-dlget="t1:0"]');await wait();ck(!!(await idb('t1:0')),'清除後可以再下載');
    GP={email:'other@example.com'};await pg.reload();await pg.waitForTimeout(2500);
    ck(!(await idb('t1:0')),'切換另一個 Gmail：本機文件清走');GP={};
    await openDoc();await pg.click('#docDlg [data-dlget="t1:0"]');await wait();
    GP={err:'sess'};await pg.reload();await pg.waitForTimeout(2500);
    ck(!(await idb('t1:0')),'登入失效：本機文件清走');GP={};
    ck(!errs.length,'冇 JS 錯誤'+(errs.length?'：'+errs.join('｜'):''));
    /* 開關：未開啟或者唔係 owner 就冇本機文件功能 */
    for(const [on,role,lab] of [[false,'owner','未開啟 #docdl'],[true,'admin','admin 身分']]){const c2=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c2.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
      await c2.addInitScript(([p,on,role])=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');localStorage.setItem('iceland-gsk','test');localStorage.setItem('iceland-key','1');localStorage.setItem('iceland-role',role);localStorage.setItem('iceland-priv-0',p);if(on)localStorage.setItem('iceland-docdl','1')},[PRIV,on,role]);
      const p2=await c2.newPage();await p2.goto(URL0);await p2.waitForTimeout(1200);
      await p2.evaluate(()=>{const x=document.createElement('button');x.dataset.docs='t1';document.body.appendChild(x);x.click();x.remove()});await p2.waitForTimeout(300);
      ck(!(await p2.$('#docDlg .dlbox')),lab+'：冇本機文件功能');await c2.close()}
  }catch(e){ck(false,'測試本身出錯：'+(e&&e.message||e))}
  finally{if(b)await b.close();srv.close();const f=R.filter(x=>!x[0]).length;console.log(f?`FAIL（${f} 項）`:'PASS');process.exit(f?1:0)}});
