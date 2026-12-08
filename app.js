/* 網站主程式（原本內嵌喺 index.html）：改完記得改 index.html 入面 app.js?v= */
/* 內容由 Google Sheet 提供（住宿、注意事項）；未設定或讀不到就用內建內容 */
/* 共用錯誤回報：唔中斷程式，但唔再靜靜吞錯誤。記入 window.__ERRS（validate.js 會檢查）、console.error；管理者版另外用 index.html 嘅錯誤提示 */
const ERR=(where,e)=>{try{(window.__ERRS=window.__ERRS||[]).push(where+"："+(e&&e.message||e));console.error("["+where+"]",e);if(window.__showErr)window.__showErr(e,where)}catch(_){}};
const CONTENT_URL="https://script.google.com/macros/s/AKfycbwuZCkrGflec-ExDusHbFimbaRwYZKnAsoKMiTClL4_Ma44y9EKLw3DceMKc5Ao_cGT/exec";
const OVR_STAY=rows=>rows.map(r=>{const L=t=>String(t||"").split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const k=x.indexOf("|");return k<0?[x,""]:[x.slice(0,k).trim(),x.slice(k+1).trim()]});const la=parseFloat(r["緯度"]),lo=parseFloat(r["經度"]);return [r["晚"],r["地區"],r["狀態"]||"未訂",r["理由"]||"",L(r["最便宜（每行：名 | 說明）"]),L(r["最方便（每行：名 | 說明）"]),r["地圖連結"]||undefined,(isNaN(la)||isNaN(lo))?undefined:[la,lo]]}).filter(x=>x[0]);
const OVR_TIPS=rows=>{const g=[];rows.forEach(r=>{const h=r["分組"]||"其他";let x=g.find(y=>y[0]===h);if(!x){x=[h,[]];g.push(x)}x[1].push([r["項目"]||"",r["內容"]||""])});return g};
let SHCF={};
/* 行程頁 ‹ ›：按日子掣的次序去前／後一日（總表除外） */
/* 開啟記錄：只記登入的人（Gmail），在 gpull 時順帶記裝置類型 */
const devType=()=>{const u=navigator.userAgent||"";return /iPhone/.test(u)?"iPhone":/iPad/.test(u)?"iPad":/Android/.test(u)?(/Mobile/.test(u)?"Android 手機":"Android 平板"):/Macintosh/.test(u)?(navigator.maxTouchPoints>1?"iPad":"Mac"):/Windows/.test(u)?"Windows":"其他"};
/* 登入只用 Gmail：私人資料由 Apps Script 核對 Gmail 名單後傳回，網頁本身不再存任何加密資料。 */
/* 本機私人文件（IndexedDB iceland-docs）：登出、登入失效、切換使用者時成個刪走；離線唔會刪 */
function docClear(){try{indexedDB.deleteDatabase("iceland-docs")}catch(e){}}   /* iceland-docowner 保留：記住上次 gpull 嘅使用者，切換時先清 */
function privWipe(){docClear();try{["iceland-key","iceland-role","iceland-sync-user","iceland-sync-pass","iceland-fm"].forEach(k=>localStorage.removeItem(k));for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(/^iceland-priv-\d+$/.test(k))localStorage.removeItem(k)}}catch(e){}}
/* ===== Gmail 登入 =====
   GCLIENT：Google Cloud「OAuth 用戶端 ID」（公開的，不是密碼）。空白就不顯示「用 Google 登入」。
   登入後 Apps Script 核對 Gmail 名單，傳回私人資料和一條登入鑰匙（iceland-gsk），存在這部手機；之後打開網頁會在背景更新，沒有網絡就用手機已存的。 */
const GCLIENT="147893735528-nu3c7upfv480ciatt1u7fg2jm8ju8jcn.apps.googleusercontent.com";
function privStore(pt,role){const N=40000;let i=0;for(;i*N<pt.length;i++)localStorage.setItem("iceland-priv-"+i,pt.slice(i*N,(i+1)*N));for(let j=i;j<i+10;j++)localStorage.removeItem("iceland-priv-"+j);
  localStorage.setItem("iceland-key","1");localStorage.setItem("iceland-role",["owner","admin","real","docs","pending"].includes(role)?role:"pending")}
function gRefresh(sk){try{fetch(CONTENT_URL,{method:"POST",body:JSON.stringify({op:"gpull",sk,lm:/^#?dt5x-/.test(location.hash)?"":devType()})}).then(r=>r.json()).then(j=>{
  if(j&&j.err==="sess"){localStorage.removeItem("iceland-gsk");privWipe();try{sessionStorage.setItem("iceland-login-msg","登入已失效，請再用 Gmail 登入")}catch(e){}return}
  if(j&&j.ok){try{if(j.fm&&typeof j.fm==="object")localStorage.setItem("iceland-fm",JSON.stringify(j.fm))}catch(e){}try{/* 切換使用者：本機文件屬於另一個 Gmail 就先清走 */let h=5381;const em=String(j.email||"").toLowerCase();for(let i=0;i<em.length;i++)h=((h*33)^em.charCodeAt(i))>>>0;const ow=h.toString(36),o0=localStorage.getItem("iceland-docowner");if(em){if(o0&&o0!==ow)docClear();localStorage.setItem("iceland-docowner",ow)}}catch(e){}let old="";for(let i=0;;i++){const c=localStorage.getItem("iceland-priv-"+i);if(c==null||c==="")break;old+=c}
    const rc=localStorage.getItem("iceland-role")!==j.role;if(old!==j.priv||rc){privStore(j.priv,j.role);try{sessionStorage.setItem("iceland-login-msg",rc?(j.role==="pending"?"申請已收到，等管理員批准":"權限已更新"):"資料已更新")}catch(e){}
      /* 私人資料或身分有變：重新載入，令當次畫面即刻用新資料（例如團員唔再見到已隱藏嘅文件）；10 秒內唔重複，避免不停重載 */
      let last=0;try{last=+sessionStorage.getItem("iceland-priv-reload")||0}catch(e){}if(rc||Date.now()-last>10000){try{sessionStorage.setItem("iceland-priv-reload",String(Date.now()))}catch(e){}location.reload()}}}}).catch(()=>{})}catch(e){}}
async function privUnlock(){try{
  const gsk=localStorage.getItem("iceland-gsk");if(gsk){gRefresh(gsk);return}
  privWipe();   /* 只用 Gmail 登入：沒有登入鑰匙就清走舊的私人資料（包括以前用密碼登入留低的） */
}catch(e){}}
/* 試算表「每日行程」「住宿」是按行號對應：Apps Script 的版本（sver）和這個網頁不同，就先用網頁自己的行程和住宿 */
const PLAN_SEED="db6d18a2f0";
function __load(cb){
  const KEY="iceland-content-cache",fin={v:false};
  /* 內容只用網站本身（src/data）；Sheet 只保留訪問紀錄。要重新用 Sheet 內容：還原下面 o={...} 一行（見 backup src-preretime） */
  const done=c=>{SHCF={};const o={};try{cb(o)}catch(e){try{window.__showErr&&window.__showErr(e,"啟動")}catch(_){}throw e}};
  const cached=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){return null}};
  return done(null);   /* 唔再等 Apps Script 內容（反正冇用到），即刻開始顯示 */
}
/* 每日行程：試算表可改「時間」和「內容」（按序號對應現有行），結構、地點和路線不變 */
const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lss=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
/* 基底行程指紋：用來判斷行程有沒有改（DT 改動副本、程式新版提示共用） */
function baseSig(raw){const p=JSON.stringify([raw.plan,raw.real?raw.real.plan:null,raw.real?raw.real.arrive:null]);let h=5381;for(let i=0;i<p.length;i++)h=((h*33)^p.charCodeAt(i))>>>0;return h.toString(36)}
/* 程式行程有新版：比較程式文字（未套用 Sheet 前）和上次記錄，有改就出提示，由你選用新版還是保留 Sheet 版 */
let NVP=new Set();const NVSIG={};
function planNewVer(days){days.forEach(raw=>{const sig=baseSig(raw);NVSIG[raw.d]=sig;lss("iceland-codever-d"+raw.d,sig);lss("iceland-plan-src-d"+raw.d,"code")});return new Set()}
function nvBanner(raw){if(!NVP.has(raw.d))return"";const code=lsg("iceland-plan-src-d"+raw.d)==="code";
  return `<div class="dnote nv"><div class="dnh">行程有新版</div><p>程式的行程文字已更新。現在正在顯示${code?"程式新版":"Sheet 版本"}。</p><div class="row"><button type="button" class="mini" data-nv="code" data-d="${raw.d}">改用新版</button><button type="button" class="mini" data-nv="sheet" data-d="${raw.d}">保留 Sheet 版</button></div></div>`}
document.addEventListener("click",e=>{const n=e.target.closest&&e.target.closest("[data-nv]");if(!n)return;const d=n.dataset.d,m=n.dataset.nv;lss("iceland-codever-d"+d,NVSIG[d]||"");lss("iceland-plan-src-d"+d,m==="code"?"code":"sheet");location.reload()});
function applyPlan(days,rows){if(!rows||!rows.length)return;rows.forEach(r=>{const d=days.find(x=>x.d===+String(r["日"]||"").replace(/\D/g,""));if(!d||lsg("iceland-plan-src-d"+d.d)==="code")return;const i=+r["序"]-1;if(!(i>=0))return;const ver=String(r["版本"]||"全部");
  const ts=[];if(d.v){if(ver==="全部"||ver==="ok")ts.push(d.v.ok);if(ver==="全部"||ver==="redo")ts.push(d.v.redo)}else ts.push(d);
  ts.forEach(t=>{if(t&&t.plan&&t.plan[i]){if(r["時間"])t.plan[i][0]=r["時間"];const pl=x=>String(x).replace(/⟦[^⟧]*⟧/g,"").replace(/<details class='stinfo'>[\s\S]*?<\/details>/g,"").replace(/<[^>]+>/g,"").replace(/\s+/g,"");if(r["內容"]&&pl(r["內容"])!==pl(t.plan[i][1]))t.plan[i][1]=r["內容"]}})})}
function __start(OV){
const $=id=>document.getElementById(id);
/* English names after Chinese place names (added to the page text as it renders) */
/* 只放地方名（路牌、導航用得着）；活動和普通字不再自動加英文，免得每行太長 */
const ENN=[["哈爾格林姆大教堂","Hallgrímskirkja"],["火山內部","Þríhnúkagígur"],["地熱海灘","Nauthólsvík"],["番茄溫室","Friðheimar"],["書店酒吧","Hús máls og menningar"],["草皮教堂","Hofskirkja"],["米湖天然溫泉","Mývatn Nature Baths"],["埃爾德熔岩原","Eldhraun"],["雷尼斯黑沙灘","Reynisfjara"],["布迪爾黑教堂","Búðakirkja"],["格倫達菲厄澤","Grundarfjörður"],["埃伊爾斯塔濟","Egilsstaðir"],["斯科加爾瀑布","Skógafoss"],["水簾洞瀑布","Seljalandsfoss"],["草帽山瀑布","Kirkjufellsfoss"],["雷克雅維克","Reykjavík"],["博爾加內斯","Borgarnes"],["斯卡夫塔山","Skaftafell"],["小冰河湖","Fjallsárlón"],["眾神瀑布","Goðafoss"],["黛提瀑布","Dettifoss"],["黃金瀑布","Gullfoss"],["鑽石沙灘","Diamond Beach"],["羽毛峽谷","Fjaðrárgljúfur"],["藍色教堂","Blue Church"],["東部峽灣","East Fjords"],["胡薩維克","Húsavík"],["塞爾福斯","Selfoss"],["阿克雷里","Akureyri"],["迪霍拉里","Dyrhólaey"],["草帽山","Kirkjufell"],["西角山","Vestrahorn"],["蝙蝠山","Vestrahorn"],["滑板公路","Walter Mitty Road"],["冰河湖","Jökulsárlón"],["間歇泉","Geysir"],["彩虹街","Rainbow Street"],["黑瀑布","Svartifoss"],["藍湖","Blue Lagoon"],["赫本","Höfn"],["米湖","Mývatn"],["維克","Vík"]];
const ESC=x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
/* 中文名 → 「English 中文」：附近已經有英文就不再加；「中文 English」或者「中文（English）」會調轉 */
const ENP=ENN.map(([c,e])=>{const P=(c==="冰河湖"?"(?<!小)":c==="維克"?"(?<![薩雅])":"")+ESC(c)+(c==="米湖"?"(?!溫泉|天然)":c==="草帽山"?"(?!瀑布)":"");
  return [new RegExp(P+"\\s?[（(]?"+ESC(e).replace(/ /g," ?")+"[）)]?","g"),new RegExp(P,"g"),c,e]});
const ZHN=[["Hótel Skógafoss Bistro", "斯科加爾瀑布酒店餐廳"], ["Bæjarins Beztu Pylsur", "城中最好熱狗"], ["Reykjavík Street Food", "雷克雅維克街頭小吃"], ["Dirty Burger and Ribs", "髒漢堡"], ["Vogafjós Cowshed Café", "牛棚咖啡館"], ["Mia's Country Grill", "米亞鄉村燒烤"], ["Kirkjubæjarklaustur", "教堂鎮"], ["Earth Lagoon Mývatn", "米湖溫泉"], ["Reykjavík City Card", "雷克雅維克城市卡"], ["Hlaðan Veitingahús", "穀倉餐廳"], ["Settlement Center", "移民中心"], ["Lamb Street Food", "羊肉街頭小吃"], ["Smiðjan Brugghús", "鐵匠精釀餐廳"], ["Iceland Memories", "冰島回憶"], ["Eggin í Gleðivík", "快樂灣蛋雕塑"], ["Mai Thai Bistro", "泰菜館"], ["Landmannalaugar", "蘭德曼勞卡"], ["Fáskrúðsfjörður", "法斯克魯斯峽灣"], ["Hallgrímskirkja", "哈爾格林姆大教堂"], ["Kirkjufellsfoss", "草帽山瀑布"], ["Hjá Góðu Fólki", "好人餐廳"], ["Bæjarins Beztu", "城中最好熱狗"], ["Café Sumarlína", "夏日線咖啡館"], ["Grái Kötturinn", "灰貓餐廳"], ["Halldórs Kaffi", "哈爾多咖啡館"], ["Noodle Station", "麵站"], ["Hrafntinnusker", "黑曜石嶺"], ["Grandi Mathöll", "格蘭迪美食廣場"], ["Seljalandsfoss", "水簾洞瀑布"], ["Daddi's Pizza", "達迪薄餅"], ["Svarta Kaffið", "黑咖啡館"], ["Seyðisfjörður", "塞濟斯菲厄澤"], ["Seltjarnarnes", "塞爾蒂亞納內斯"], ["Geysir Center", "間歇泉中心"], ["Gamli Baukur", "老罐餐廳"], ["Tryggvaskáli", "特里格瓦舊屋餐廳"], ["Dirty Burger", "髒漢堡"], ["Kaffi Hornið", "角落咖啡館"], ["Earth Lagoon", "米湖溫泉"], ["Hafnarbúðin", "港口小吃店"], ["Hlöllabátar", "潛艇包店"], ["Fjallakaffi", "山中咖啡館"], ["Viking Café", "維京咖啡室"], ["Snæfellsnes", "斯奈山半島"], ["Hvolsvöllur", "赫沃斯沃呂爾"], ["Kolugljúfur", "巨人峽谷"], ["Reynisfjara", "雷尼斯黑沙灘"], ["Jökulsárlón", "冰河湖"], ["Fjallsárlón", "小冰河湖"], ["Egilsstaðir", "埃伊爾斯塔濟"], ["Sun Voyager", "太陽航海者雕塑"], ["Ingólfstorg", "英戈爾夫廣場"], ["Sægreifinn", "海鮮之王"], ["Brauð & Co", "布勞德麵包店"], ["Kaffi Krús", "克魯斯咖啡館"], ["Sky Lagoon", "天空溫泉"], ["Eystrahorn", "東角山"], ["Systrafoss", "姊妹瀑布"], ["Kirkjugólf", "教堂地板"], ["Djúpivogur", "都皮沃古爾"], ["Þingvellir", "辛格韋德利國家公園"], ["Skaftafell", "斯卡夫塔山"], ["Vestrahorn", "蝙蝠山"], ["Kirkjufell", "草帽山"], ["Svartifoss", "黑瀑布"], ["Suður Vík", "南維克餐廳"], ["Blue Café", "藍色咖啡室"], ["Lava Show", "熔岩秀"], ["Vök Baths", "沃克溫泉"], ["Stokksnes", "斯托克斯內斯"], ["Álftavatn", "天鵝湖"], ["Hjalteyri", "赫亞爾泰里"], ["Svínafell", "斯維納山"], ["Stuðlagil", "玄武岩峽谷"], ["Reykjavík", "雷克雅維克"], ["Skógafoss", "斯科加爾瀑布"], ["Dyrhólaey", "迪霍拉里"], ["Dettifoss", "黛提瀑布"], ["Borgarnes", "博爾加內斯"], ["Miðhraun", "米茲赫倫"], ["Sandholt", "桑德霍爾特麵包店"], ["Vogafjós", "牛棚咖啡館"], ["Langabúð", "長屋咖啡館"], ["The Café", "湖畔咖啡室"], ["Þórsmörk", "雷神谷"], ["Sundhöll", "市立泳池"], ["Akureyri", "阿克雷里"], ["Gullfoss", "黃金瀑布"], ["Goðafoss", "眾神瀑布"], ["Gleðivík", "快樂灣"], ["Freysnes", "弗雷斯內斯"], ["Messinn", "魚鍋餐廳"], ["Strikið", "頂樓餐廳"], ["Naustið", "船屋餐廳"], ["Pakkhús", "倉庫餐廳"], ["Hvalnes", "赫瓦爾內斯"], ["Emstrur", "恩斯特魯爾"], ["Selfoss", "塞爾福斯"], ["Húsavík", "胡薩維克"], ["Silfra", "絲芙拉裂縫"], ["Costco", "好市多"], ["Geysir", "間歇泉"], ["Mývatn", "米湖"], ["Perlan", "珍珠樓"], ["Skógar", "斯科加爾"], ["Harpa", "哈帕音樂廳"], ["Öræfi", "厄賴菲"], ["Mandi", "曼迪中東小吃"]];
const ZLB="A-Za-zÁÉÍÓÚÝÞÆÖÐáéíóúýþæöð'’";
const ZHRX=ZHN.map(([e,z])=>[new RegExp("(?<!["+ZLB+"])"+e.replace(/[.*+?^${}()|[\]\\&]/g,m=>m==="&"?"&":"\\"+m)+"(?!["+ZLB+"])","g"),z,e]);
/* 英文名前面補中文：前 25 字已有中文名、或者後面緊接中文就不補 */
const ZSW=ZHN.map(([e,z])=>[new RegExp(ESC(z)+"\\s?[（(]?"+ESC(e)+"(?!["+ZLB+"])[）)]?","g"),e,z]);
/* 英文名 → 「English 中文」：附近已經有中文名、或者後面緊接的中文是名字一部分，就不加 */
const ZLONG={};ZHN.forEach(([e])=>{ZLONG[e]=ZHN.map(x=>x[0]).filter(L=>L!==e&&L.includes(e))});
const inLong=(e,o,str)=>ZLONG[e].some(L=>{let k=-1;while((k=L.indexOf(e,k+1))>=0){if(str.slice(o-k,o-k+L.length)===L)return true}return false});
const addZh=t=>{if(!t||!/[A-Za-zÁÉÍÓÚÝÞÆÖ]/.test(t))return t;for(const [sw,e,z] of ZSW){if(t.includes(z))t=t.replace(sw,(m,o,str)=>(o>0&&/[\u4e00-\u9fff]/.test(str[o-1])?" ":"")+e+" "+z)}
  for(const [rx,z,e] of ZHRX){rx.lastIndex=0;t=t.replace(rx,(m,o,str)=>{
  const pre=str.slice(Math.max(0,o-25),o),post=str.slice(o+m.length),lead=(post.replace(/^\s+/,"").match(/^[\u4e00-\u9fff]{1,2}/)||[""])[0];
  if(inLong(e,o,str)||pre.includes(z)||post.slice(0,25).includes(z)||(lead&&z.includes(lead)))return m;return m+" "+z})}return t};
const lblZh=n=>{const b=String(n).replace(/（.*?）/g,"");if(/[一-鿿]/.test(b))return "";for(const [rx,z] of ZHRX){rx.lastIndex=0;if(rx.test(b))return z}return ""};
const ZZ=[...new Set(ZHN.map(x=>x[1]))];const inZh=(c,o,str)=>ZZ.some(z=>{if(z===c)return false;let k=-1;while((k=z.indexOf(c,k+1))>=0){if(str.slice(o-k,o-k+z.length)===z)return true}return false});
const addEn=t=>{t=addZh(t);if(!t||!/[\u4e00-\u9fff]/.test(t))return t;
  for(const [sw,rx,c,e] of ENP){t=t.replace(sw,(m,o,str)=>(o>0&&/[\u4e00-\u9fff]/.test(str[o-1])?" ":"")+e+" "+c);
    t=t.replace(rx,(m,o,str)=>{const pre=str.slice(Math.max(0,o-40),o),post=str.slice(o+m.length,o+m.length+40);if(inZh(c,o,str)||pre.includes(e)||post.includes(e))return m;return (/[\u4e00-\u9fff]$/.test(pre)?" ":"")+e+" "+m})}
  return t};
const enWalk=root=>{if(!root||root.nodeType!==1&&root.nodeType!==3)return;if(root.nodeType===3){const p=root.parentElement;if(p&&!p.closest("svg,script,style,textarea,select,input,.noen")){const v=addEn(root.data);if(v!==root.data)root.data=v}return}
  if(root.closest&&root.closest("svg,script,style,textarea,select,.noen"))return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const list=[];while(w.nextNode())list.push(w.currentNode);list.forEach(enWalk)};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){ERR("儲存 "+k,e)}}};
/* 私人資料（管理者專用）：公開網頁不包括含，登入同步後由 Google Sheet 下載，存在這部機（iceland-priv-0、-1…）；
   亦可以在「⋯ 工具」匯入 private-data.json。正規表示式用 {"__re":…} 儲存，讀入時還原。 */
let PRIV={};try{let t="",i=0;for(;;){const c=store.get("iceland-priv-"+i);if(c==null||c==="")break;t+=c;i++}if(t)PRIV=JSON.parse(t,(k,v)=>v&&typeof v==="object"&&typeof v.__re==="string"?new RegExp(v.__re,v.__f||""):v)||{}}catch(e){PRIV={};ERR("私人資料讀取",e)}
const HASPRIV=!!(PRIV&&PRIV.PRE);
/* 朋友原定行程（2026-10-20 群組）和網站版本對比；只限管理者（split_private 會抽走） */
const CMPX=(PRIV.CMPX||null);
let RECP={};try{RECP=JSON.parse(store.get("iceland-recp")||"{}")}catch(e){RECP={}}
/* Dorcas & Tebe: hand-edited timetables per day, rows [time, text, flag, stopKey] */
/* 改動按日儲存（iceland-edit-d5 等），各日獨立同步；舊版 iceland-edit 整份資料只作讀取（之後清空） */
let EDITS={};try{EDITS=JSON.parse(store.get("iceland-edit")||"{}")||{}}catch(e){EDITS={};ERR("改動讀取 iceland-edit",e)}
/* 逐日讀取：某日資料損壞只略過嗰日（原始資料保留），其他日子照常 */
try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),m=/^iceland-edit-d(\d+)$/.exec(k);if(!m)continue;const v=localStorage.getItem(k);if(!v){delete EDITS[m[1]];continue}try{const o=JSON.parse(v);if(o)EDITS[m[1]]=o}catch(e){delete EDITS[m[1]];ERR("改動讀取 "+k,e)}}}catch(e){ERR("改動讀取",e)}
const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const b64d=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g,"+").replace(/_/g,"/")))));
let SHARED=null;try{const q=new URLSearchParams(location.search).get("plan");if(q)SHARED=b64d(q)}catch(e){SHARED=null}
const EDV=()=>SHARED||EDITS;
/* 時間表「退房出發去 X／退房出發，前往 X…」一律只顯示「退房出發」（「｜」後的 AI 建議保留） */
{const CO=v=>{if(Array.isArray(v)){if(typeof v[1]==="string"&&/^退房出發/.test(v[1]))v[1]=v[1].replace(/^退房出發[^｜]*/,"退房出發");v.forEach(CO)}else if(v&&typeof v==="object")Object.values(v).forEach(CO)};try{CO(days)}catch(e){}try{CO(EDITS)}catch(e){}try{CO(SHARED)}catch(e){}}
let EDITING=null,EDAUTO=true;
/* Web Mercator (same as the CARTO tiles), scaled so 1° longitude = 88 units */
const WU=31680,mY=lat=>{const r=lat*Math.PI/180;return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*WU},MX0=(-24.6+180)/360*WU-8,MY0=mY(66.65)-10;
const P=(lon,lat)=>[(lon+180)/360*WU-MX0,mY(lat)-MY0];
/* Reykjavík city layer: only visible when zoomed right in (button 市區) */
const CITY=DATA.CITY;
/* 餐廳資料（REST：每間餐廳一份；DINE：每日用餐安排，只引用餐廳 ID） */
const REST=DATA.REST,DINE=DATA.DINE;
/* meal stops shown on the map for the selected day: [day, 早/午/晚, name, lon, lat, google search, 餐廳 ID]；由 DINE.map＋REST（座標、導航）生成 */
const MEALC="#e8a317";
const MEALS=Object.keys(DINE).map(Number).sort((a,b)=>a-b).flatMap(d=>(DINE[d].map||[]).filter(([,id])=>REST[id]&&REST[id].ll).map(([m,id,n,q])=>{const R=REST[id];return [d,m,n!=null?n:R.n,R.ll[0],R.ll[1],q!=null?q:R.q,id]}));/* 搵唔到餐廳或冇座標就唔畫（validate.js 會報錯） */
if(PRIV.MEALS&&!MEALS.some(m=>m[0]<=0))MEALS.unshift(...PRIV.MEALS);
const mealUrl=q=>/^https?:/.test(q)?q:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(/^-?\d+\.\d+,-?\d+\.\d+$/.test(q)?q:q+", Iceland")}`;
/* Google Maps 連結：直接連結（https）照用，其他當搜尋字 */
const gmHref=q=>/^https?:/.test(q)?q:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const CITYDT=DATA.CITYDT;
const coast=DATA.coast;
/* name, lon, lat, type, main label side, changed, inset label side (inset points get no label on the main map) */
const {pts,N,ROUTES}=window.TRIP;let days=window.TRIP.days;
/* 自訂地點（由 Google Maps 連結或座標加入）：key u<數字>，存在 iceland-upts，會同步 */
let UPTS={};try{UPTS=JSON.parse(store.get("iceland-upts")||"{}")||{}}catch(e){UPTS={}}
Object.keys(UPTS).forEach(k=>{const v=UPTS[k];if(/^u\d+$/.test(k)&&Array.isArray(v)&&isFinite(v[1])&&isFinite(v[2]))pts[k]=v});
const nm=k=>N[k]||pts[k][0].replace(/（.*）/,"");
/* 活動關鍵字判斷用：先刪走「唔做…」（例如「唔做冰浮」），避免當成有做嗰個活動 */
const actTx=s=>String(s).replace(/唔做[^，、；：。）)\s]*/g,"");
const L=(a,b,m,o={})=>({a,b,m,...o});
/* plan rows: [time, activity, flag]  flag: "m" meal, "c" changed.  Days 9 and 10 have two versions: ok = D8 hike went ahead, redo = D8 cancelled and redone on D9 */
(PRIV.Y||[]).forEach(([d,path,i,row])=>{const day=days.find(x=>x.d===d);let t=day;for(const k of (path||[]))t=t&&t[k];if(t&&t[i]&&t[i][2]==="y"&&!t[i][1])t[i]=row});
if(PRIV.BR&&PRIV.BR.length){const fix=o=>{if(Array.isArray(o))o.forEach((x,i)=>{if(typeof x==="string"&&x.includes("⟦#"))o[i]=x.replace(/⟦#(\d+)⟧/g,(m,n)=>PRIV.BR[+n]||"");else if(x&&typeof x==="object")fix(x)});else if(o&&typeof o==="object"&&!(o instanceof RegExp))for(const k in o){const x=o[k];if(typeof x==="string"&&x.includes("⟦#"))o[k]=x.replace(/⟦#(\d+)⟧/g,(m,n)=>PRIV.BR[+n]||"");else if(x&&typeof x==="object")fix(x)}};fix(days)}
if(PRIV.D0&&!days.some(x=>x.d===0)){const j=days.findIndex(x=>x.d>0);days.splice(j<0?days.length:j,0,PRIV.D0)}
NVP=planNewVer(days);applyPlan(days,OV.plan);
let scen=store.get("iceland-scen")==="redo"?"redo":"ok";
/* 每日切換掣（例如 D4 觀不觀鯨、D5 去不去藍色教堂、D6 日出／潮退／日落）：選了哪個，日程表、地圖、導航都跟住變 */
let VIEW={};try{VIEW=JSON.parse(store.get("iceland-view")||"{}")||{}}catch(e){VIEW={}}
function viewId(raw){if(!raw||!raw.view)return "";if(!REAL&&!DT){const j=raw.view.opts.find(o=>/J&J/.test(o.t));if(j)return j.id}const ids=raw.view.opts.map(o=>o.id),v=VIEW[raw.d];return ids.includes(v)?v:(raw.view.def||ids[0])}
let XLS=store.get("iceland-xls")==="1",XHL=store.get("iceland-xhl")==="1";
function xlsOpt(raw){if(!XLS||!raw||!raw.xls)return null;const cl=x=>String(x).replace(/<[^>]*>/g,""),P=[raw.plan,raw.real&&raw.real.plan,...((raw.view&&raw.view.opts)||[]).map(o=>o.plan),...Object.values(raw.v||{}).map(v=>v&&v.plan)].filter(Boolean).flat().map(r=>[String(r[0]),cl(r[1])]),st=t=>String(t).split("–")[0].trim(),mv=/^(退房|開去|出發|前往|到 )|開去|前往|出發去/;
 const out=raw.xls.plan.map(r=>{let a=r[1];if(XHL&&r[3]){const re=new RegExp(r[3],"i"),m=P.find(p=>re.test(p[1])&&!mv.test(p[1]))||P.find(p=>re.test(p[1])),n=!m?"T&D 冇":st(m[0])!==st(r[0])?`T&D ${m[0]}`:"";if(n)a=`<mark class="xdiff">${a}（${n}）</mark>`}return [r[0],a,r[2]||""]});
 if(XHL){const vo=raw.view&&raw.view.opts.find(o=>o.id===viewId(raw)),base=(vo&&vo.plan)||(raw.v&&raw.v.ok&&raw.v.ok.plan)||raw.plan||[],X=JSON.stringify(raw.xls.plan).toLowerCase(),mn=t=>{const m=String(t).match(/^(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
  base.filter(r=>r[1]&&r[2]!=="y"&&!/^(早餐|退房|開去|出發|前往|到 |開車)/.test(cl(r[1]))&&!/未定|待定/.test(cl(r[1]))&&!raw.xls.plan.some(x=>x[3]&&new RegExp(x[3],"i").test(cl(r[1])))).forEach(r=>{const t=cl(r[1]).split(/[（(]/)[0],k=[...(t.match(/[A-Za-zÀ-ÿðþæÐÞÆ']{4,}/g)||[]),...(t.match(/[\u4e00-\u9fff]{2,}/g)||[]).filter(z=>!/^(午餐|晚餐|早午餐|自由|住處|自己|市區|散步|可選)/.test(z))];if(!k.length||k.some(w=>X.includes(w.toLowerCase())))return;const m0=mn(r[0]),row=[r[0],`<mark class="xdiff xmiss">${cl(r[1])}（J&J 冇）</mark>`,""];let i=m0==null?-1:out.findIndex(x=>{const v=mn(x[0]);return v!=null&&v>m0});if(i<0)out.push(row);else out.splice(i,0,row)})}
 return {plan:out}}
/* 切換版本／情境後，將撳過嘅掣捲返原本畫面位置（上面內容變高變矮都唔跳） */
function PIN(b,fn){let sel=null,t0=0;try{const a=["data-xls","data-xhl","data-view","data-scen"].find(n=>b.hasAttribute(n));sel=`[${a}="${CSS.escape(b.getAttribute(a))}"]`;t0=b.getBoundingClientRect().top}catch(e){}
  const y=window.scrollY;fn();try{window.scrollTo(0,y);if(sel){const c=[...document.querySelectorAll(sel)].filter(x=>x.offsetParent);if(c.length){const d=x=>Math.abs(x.getBoundingClientRect().top-t0);c.sort((p,q)=>d(p)-d(q));window.scrollBy(0,c[0].getBoundingClientRect().top-t0)}}}catch(e){}}
function xlsBar(raw){if(!raw||!raw.xls||(!REAL&&!DT))return "";return `<div class="scenbox viewbox noen" role="group" aria-label="行程版本"><span class="sl">版本</span><div class="seg"><button type="button" data-xls="0" aria-pressed="${!XLS}">T&amp;D</button><button type="button" data-xls="1" aria-pressed="${XLS}">J&amp;J</button></div><div class="seg"${XLS?"":" style=\"visibility:hidden\" aria-hidden=\"true\""}><button type="button" data-xhl="1" aria-pressed="${XHL}"${XLS?"":" tabindex=\"-1\""}>標示不同</button></div></div>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-xls],[data-xhl]");if(!b)return;if(b.dataset.xls!=null){XLS=b.dataset.xls==="1";store.set("iceland-xls",XLS?"1":"0")}else{XHL=!XHL;store.set("iceland-xhl",XHL?"1":"0")}PIN(b,()=>{drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}})});
function viewOpt(raw){const xo=xlsOpt(raw);if(xo)return xo;try{if(!raw||!raw.view)return null;const o=raw.view.opts.find(x=>x.id===viewId(raw));if(!o)return null;let plan=o.plan,arrive=o.arrive;
  if(o.fn&&CHOICE_FN[o.fn]){const x=CHOICE_FN[o.fn](raw,{...raw,plan:o.base||raw.plan});plan=x.plan;arrive=x.arrive||raw.arrive}
  if(!plan&&!o.legs&&!arrive&&!o.notes)return null;const r={};if(plan)r.plan=plan;if(o.legs)r.legs=o.legs;if(arrive)r.arrive=arrive;if(o.notes)r.notes=o.notes;return r}catch(e){return null}}
/* 行程調整原因：只喺真實版／管理者版（REAL），預設摺埋 */
function adjWhy(raw){try{const w=REAL&&raw&&(window.TRIP.WHY||{})[raw.d];if(!w)return "";return w.map(([a,o,n,h,r])=>`<details class="more adjwhy noen"><summary>行程調整原因：${a}</summary><p><b>原本安排：</b>${o}</p><p><b>現時安排：</b>${n}</p>${r?`<p><b>${h}：</b>${r}</p>`:""}</details>`).join("")}catch(e){return ""}}
/* AI 建議提早出發：喺當日頂部用黃框顯示（所有版本） */
function aiEarly(raw){try{const vo=viewOpt(raw),p=(vo&&vo.plan)||(raw.v?((raw.v[scen]||raw.v.ok).plan):raw.plan)||[];
  const xs=p.map(r=>{const t=String(r[1]),i=t.indexOf("｜AI 建議");return i<0?null:[r[0],t.slice(i+1)]}).filter(Boolean);
  const e=x=>String(x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);return xs.map(([tm,t])=>`<div class="tmeta aisug noen">🤖 ${e(tm)}｜${e(t)}</div>`).join("")}catch(e){return ""}}
function viewBar(raw){if(!REAL&&!DT)return "";/* 公眾版：唔顯示版本切換 */const xb=xlsBar(raw);if(XLS&&raw.xls)return xb;if(!raw.view||raw.view.inline||(raw.v&&scen!=="ok"))return xb;const cur=viewId(raw);
  return xb+`<div class="scenbox viewbox noen" role="group" aria-label="${escA(raw.view.label)}"><span class="sl">${raw.view.label}</span><div class="seg">${raw.view.opts.map(o=>`<button type="button" data-view="${raw.d}|${o.id}" aria-pressed="${o.id===cur}">${o.t}</button>`).join("")}</div></div>${raw.d===6&&cur==="tide"?tideH(raw):""}`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-view]");if(!b)return;const k=b.dataset.view,q=k.indexOf("|");VIEW[k.slice(0,q)]=k.slice(q+1);store.set("iceland-view",JSON.stringify(VIEW));PIN(b,()=>{drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}})});
const ALL=99;
let sel=+(store.get("iceland-day2")??ALL);
/* time display */
const OFS=0;
/* 版本只看登入身分（Gmail）：owner／admin＝管理者版；real＝真實版；docs、pending＝公開版。不再用網址分版本。 */
const ROLE=(()=>{try{return localStorage.getItem("iceland-key")?(localStorage.getItem("iceland-role")||""):""}catch(e){return ""}})();
let OWNER=ROLE==="owner";let DT=ROLE==="owner"||ROLE==="admin";let REAL=DT||ROLE==="real";
/* 來源標籤：只標 AI 原創建議（不代表重要性或批准）；未知來源不標 */
let AIB=`<span class="ost ai" title="由 AI 原本提出">AI 建議</span>`,AIRX=Object.fromEntries(Object.entries(window.TRIP.AI||{}).map(([d,r])=>[d,new RegExp(r)]));
const isAI=(d,t)=>{const r=AIRX[d];return !!r&&r.test(String(t).replace(/<[^>]*>/g,"").split(/[（｜]/)[0])};
const MYFOOD=new RegExp([...Object.values(DATA.REST).flatMap(r=>r.my||[]),...DATA.MYKW].join("|"),"i")/* 「自己揀」餐廳：REST 嘅 my＋額外配對字 MYKW */,foodAI=n=>!MYFOOD.test(String(n))&&!/^(住處|自己煮|自備|超市)/.test(String(n));
const OST=(added,ai)=>`${ai?AIB:""}${added?`<span class="ost on">已加入行程</span>`:""}`;
try{["iceland-mode","iceland-dev","iceland-devnames","iceland-sync-user","iceland-sync-pass","iceland-sync-t"].forEach(k=>localStorage.removeItem(k))}catch(e){}
/* view-only preview of the other versions, reachable only from the Dorcas & Tebe link; nothing is saved while previewing */
const PV=(()=>{try{if(!DT)return "";const h=location.hash.replace("#","");return h==="dt5x-pub"?"pub":h==="dt5x-real"?"real":""}catch(e){return ""}})();
if(PV){REAL=PV==="real";DT=false;OWNER=false;store.set=()=>{}}
days=days.filter(x=>!x.dt||DT);
/* 公眾版內容隔離：大眾版（!REAL，包括管理者預覽公眾版）只顯示正式行程。
   喺渲染之前統一移除：AI 建議（行內「｜AI 建議…」、AI 來源標籤）、行程調整原因、原本時間比較、J 原版（Excel）行程比較同差異說明、內部筆記。
   真實版／管理者版唔受影響。只改記憶體入面嘅資料，原始檔唔變。 */
if(!REAL){
  const T=window.TRIP,INT=/跟 ?Excel|Excel ?原本|J 嘅 ?Excel|J 原本|跟 ?J&J|J&J ?\d|T&D ?\d/;
  /* 先做結構性移除（唔靠逐句過濾）：就算之後逐句過濾出錯，AI 標籤、調整原因、J&J 比較都唔會顯示 */
  try{const ph=d=>d.xls&&!(d.xls.plan||[]).some(r=>!/^待定$/.test(String(r[1]).trim()));T.days.forEach(d=>{if(ph(d))delete d.xls});days.forEach(d=>{if(ph(d))delete d.xls});
    T.WHY={};T.AI={};T.AIOPT=[];Object.keys(AIRX).forEach(k=>delete AIRX[k]);AIB="";XLS=true;XHL=false;/* 公眾版固定顯示 J&J 版本（冇切換、冇差異標示） */
  }catch(e){ERR("公眾版過濾",e)}
  try{
  const clean=s=>{if(s==="AI 建議")return "參考";let x=s.replace(/｜\s*AI\s*建議[^｜]*/g,"").replace(/（J 原本行程，可選）/g,"（可選）");
    if(INT.test(x))x=x.split(/(?<=[。；])/).filter(p=>!INT.test(p)).join("");return x};
  /* 逐句過濾出錯：有內部字眼嘅句子成句唔顯示（寧可少顯示），其餘照常 */
  const FALL=/AI\s*建議|🤖|原本|Excel|J&J|T&D|行程調整原因/;let bad=0;
  const safe=s=>{try{return clean(s)}catch(e){if(!bad++)ERR("公眾版過濾",e);return FALL.test(s)?"":s}};
  const isNote=v=>Array.isArray(v)&&typeof v[0]==="string"&&v.length<=2&&(v.length===1||typeof v[1]!=="string");
  const walk=o=>{if(Array.isArray(o)){for(let i=o.length-1;i>=0;i--){const v=o[i];if(typeof v==="string")o[i]=safe(v);else if(isNote(v)&&INT.test(v[0]))o.splice(i,1);else if(v&&typeof v==="object"&&!(v instanceof RegExp))walk(v)}}
    else if(o&&typeof o==="object"&&!(o instanceof RegExp)){for(const k of Object.keys(o)){const v=o[k];if(typeof v==="string")o[k]=safe(v);else if(v&&typeof v==="object"&&!(v instanceof RegExp))walk(v)}}};
  /* 遍歷本身出錯（未完成過濾）：嗰部分改用只認內部字眼嘅後備清理；後備都失敗就唔顯示嗰部分（寧可少顯示） */
  const isObj=v=>v&&typeof v==="object"&&!(v instanceof RegExp);
  const strip=o=>{if(Array.isArray(o)){for(let i=o.length-1;i>=0;i--){const v=o[i];if(typeof v==="string"){if(FALL.test(v))o[i]=""}else if(isNote(v)&&(INT.test(v[0])||FALL.test(v[0])))o.splice(i,1);else if(isObj(v))strip(v)}}
    else if(isObj(o)){for(const k of Object.keys(o)){const v=o[k];if(typeof v==="string"){if(FALL.test(v))o[k]=""}else if(isObj(v))strip(v)}}};
  const guard=(o,lab)=>{try{walk(o);return true}catch(e){ERR("公眾版過濾 "+lab,e);try{strip(o);return true}catch(e2){ERR("公眾版過濾後備 "+lab,e2);return false}}};
  const drop=new Set();T.days.forEach(d=>{if(!guard(d,"D"+d.d))drop.add(d)});days.forEach(d=>{if(!drop.has(d)&&!guard(d,"D"+d.d))drop.add(d)});
  if(drop.size){for(let i=T.days.length-1;i>=0;i--)if(drop.has(T.days[i]))T.days.splice(i,1);days=days.filter(d=>!drop.has(d))}
  for(const L of [window.DATA&&DATA.SP,window.DATA&&DATA.DLY,T.DLY])if(isObj(L))for(const k of Object.keys(L)){if(typeof L[k]==="string")L[k]=safe(L[k]);else if(isObj(L[k])&&!guard(L[k],k))delete L[k]}
  }catch(e){ERR("公眾版過濾",e)}}
/* 管理者版：D6 Ósland 日落、D7 鑽石沙灘、D5 T&D Stuðlagil 預設已加入（只做一次） */
try{if(DT){let ch=0;[[6,"osland6"],[7,"dusk7"],[5,"stud5t"]].forEach(([d,id])=>{if(store.get("iceland-seed-"+id)&&id!=="osland6")return;if(id==="osland6"&&(RECP[d]||[]).includes(id))return;/* D6 日落已冇掣：Ósland 固定加入 */RECP[d]=[...new Set([...(RECP[d]||[]),id])];store.set("iceland-seed-"+id,"1");ch=1});if(ch)store.set("iceland-recp",JSON.stringify(RECP))}}catch(e){}
const HASH0=location.hash;
window.addEventListener("hashchange",()=>{const h=location.hash.replace("#","");if(location.hash===HASH0)return;
  if(h==="dt5x-pub"||h==="dt5x-real")location.reload()});
const DTO="只限 Dorcas & Tebe";
/* ---- optional shared sync through a Google Sheet + Apps Script web app (set up under ⋯ 工具) ----
   synced: booking ticks, free-cancel dates, pre-departure checklist, emergency numbers, budget (incl. who paid) */
const SYNC={user:"",pass:"",url:"",ready:0,boot:1};/* 共用同步已取消（2026-11-06）：資料只存在每部機。要重開就改回做 (!PV&&SYNC.user&&SYNC.pass)?CONTENT_URL:"" */SYNC.url="";setTimeout(()=>{SYNC.boot=0},0);
const SYNCRX=/^iceland-(custom-d-?\d+|bkc|task|bcancel|pre|emer|pack|edit|budget-v\d+|edit-d\d+|edit-base-d\d+|shift-d-?\d+|edit-log-[\w-]+|stayinfo-\d+|cf|recp|upts|tide-\d+|txt-(notes-d\d+|tip-[\w%.-]+|sp-\w+|opt-[\w-]+|rec-d\d+))$/;
let SYNCT={};try{SYNCT=JSON.parse(localStorage.getItem("iceland-sync-t")||"{}")}catch(e){}
const syncQ=new Set();let syncTm=null,SYNCST={s:"",m:""};
const hhmm=()=>new Date().toLocaleTimeString("zh-HK",{hour:"2-digit",minute:"2-digit",hour12:false});
const syncSt=(s,m)=>{SYNCST={s,m};document.querySelectorAll(".syncst").forEach(e=>{e.className="syncst "+s;e.textContent=m})};
if(!PV){const _get=store.get,_set=store.set;store.set=(k,v)=>{const old=_get(k);_set(k,v);
  if(SYNC.url&&!SYNC.boot&&SYNCRX.test(k)&&old!==v){SYNCT[k]=Date.now();_set("iceland-sync-t",JSON.stringify(SYNCT));syncQ.add(k);clearTimeout(syncTm);syncTm=setTimeout(syncPush,1500)}}}
/* 程式自己改的同步資料（例如自動清走舊改動）：開機時都要記低，等它上載一次，其他機不會再收回舊版 */
function syncMark(k){if(!SYNC.url||!SYNCRX.test(k))return;SYNCT[k]=Date.now();try{localStorage.setItem("iceland-sync-t",JSON.stringify(SYNCT))}catch(e){}syncQ.add(k);clearTimeout(syncTm);syncTm=setTimeout(syncPush,1500)}
/* 登出：清走登入、身分和私人資料（行程改動等共用資料保留，下次登入再同步） */
function logoutLocal(){try{const sk=localStorage.getItem("iceland-gsk");if(sk)fetch(CONTENT_URL,{method:"POST",body:JSON.stringify({op:"gout",sk})}).catch(()=>{})}catch(e){}try{sessionStorage.removeItem("iceland-login-msg")}catch(e){}docClear();try{["iceland-sync-user","iceland-sync-pass","iceland-role","iceland-key","iceland-gsk","iceland-fm"].forEach(k=>localStorage.removeItem(k));for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(/^iceland-priv-\d+$/.test(k))localStorage.removeItem(k)}}catch(e){}}
/* 登入框（公開版、真實版、管理者版都有個小小的「登入」） */
function loginOpen(){if(document.querySelector("dialog.logindlg"))return;const d=document.createElement("dialog");d.className="logindlg";
  d.innerHTML=`<form method="dialog" id="lg-form"><h3>登入</h3><div id="lg-g" class="lgg"></div><p class="rhint" id="lg-gmsg"></p><div class="row"><button type="button" class="mini" id="lg-cancel">取消</button></div></form>`;
  document.body.appendChild(d);const close=()=>{try{d.close()}catch(e){}d.remove()};d.querySelector("#lg-cancel").onclick=close;
  if(d.showModal)d.showModal();else d.setAttribute("open","");gButton(d.querySelector("#lg-g"),d.querySelector("#lg-gmsg"))}
/* Google 登入按鈕（Google Identity Services）：拿到 Google 的身分證明後交給 Apps Script 核對 */
function gButton(box,msg){const go=()=>{try{google.accounts.id.initialize({client_id:GCLIENT,ux_mode:"popup",callback:async resp=>{msg.textContent="檢查中…";
    try{let j,raw="";try{const r=await fetch(CONTENT_URL,{method:"POST",body:JSON.stringify({op:"glogin",idt:resp.credential})});raw=await r.text();j=JSON.parse(raw)}
      catch(e){const t=String(raw||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();msg.textContent=raw?"Apps Script 出錯："+(t.match(/(?:Error|錯誤|Exception)[^.。]{0,160}/i)||[t.slice(0,160)])[0]:"連線失敗（"+(e&&e.message||e)+"）";return}
      if(j.ok){privStore(j.priv||"",j.role);localStorage.setItem("iceland-gsk",j.sk);["iceland-sync-user","iceland-sync-pass","iceland-sync-url"].forEach(k=>localStorage.removeItem(k));
        try{sessionStorage.setItem("iceland-landing","1");const lp=document.getElementById("landing");if(lp)lp.classList.add("out")}catch(e){}try{sessionStorage.setItem("iceland-login-msg",j.role==="pending"?"已登入，申請已提交，等管理員批准":"已登入")}catch(e){}msg.textContent="登入成功，載入中…";location.reload();return}
      msg.textContent=j.err==="gdeny"?`這個 Gmail（${j.email||""}）的申請未獲批准`:j.err==="gtoken"?"Google 登入失敗，請再試一次":(j.sv||0)<7?"Apps Script 未更新到新版本":"登入失敗："+(j.err||"")}catch(e){msg.textContent="連線失敗，請檢查網絡"}}});
    google.accounts.id.renderButton(box,{theme:"outline",size:"large",shape:"pill",text:"signin_with",locale:"zh-TW",width:260})}catch(e){msg.textContent="Google 登入載入失敗"}};
  if(window.google&&google.accounts&&google.accounts.id){go();return}
  let sc=document.getElementById("gsi-js");if(!sc){sc=document.createElement("script");sc.id="gsi-js";sc.src="https://accounts.google.com/gsi/client";sc.async=true;document.head.appendChild(sc)}
  sc.addEventListener("load",go);sc.addEventListener("error",()=>{msg.textContent="沒有網絡，未能載入 Google 登入"})}
async function syncPush(){if(!SYNC.url||!SYNC.ready||!syncQ.size)return;const items=[...syncQ].map(k=>({key:k,v:localStorage.getItem(k)||"",t:SYNCT[k]||Date.now()}));syncQ.clear();syncSt("","上載中…");
  try{const r=await fetch(SYNC.url,{method:"POST",body:JSON.stringify({u:SYNC.user,k:SYNC.pass,items})}),j=await r.json();if(j.err){syncSt("bad",j.err==="pass"?"通關密碼不正確":"同步出錯："+j.err);return}syncSt("ok","已同步 "+hhmm())}
  catch(e){items.forEach(x=>syncQ.add(x.key));syncSt("bad","上載失敗（沒有網絡？），改動留在這部機，稍後再試")}}
async function syncPull(){if(!SYNC.url)return;syncSt("","同步中…");
  try{const r=await fetch(SYNC.url,{method:"POST",body:JSON.stringify({op:"pull",u:SYNC.user,k:SYNC.pass})}),j=await r.json();
    if(j.err==="pass"){syncSt("bad","共用同步未連到：Apps Script 未認得這該連結（要更新 private.gs 再部署新版本）");return}
    if(0){try{sessionStorage.setItem("iceland-login-msg",j.sv?(j.cfg&&(!j.cfg.user||!j.cfg.pass)?"登入失敗：Apps Script 找不到 "+[!j.cfg.user&&"USER",!j.cfg.pass&&"PASS"].filter(Boolean).join("、")+"（要在同一個 Apps Script 專案的「指令碼屬性」設定）":"登入失敗：用戶名或者密碼不正確（留意大小楷）"+(j.cfg&&!j.cfg.owner?"。Apps Script 未設定 owner，暫時只可以用 PASS 登入":"")):"登入失敗：Google Sheet 的 Apps Script 仍然是舊版。請貼上新程式碼，再「管理部署 → 編輯 → 新版本」。舊版只接受 PASS，不接受 owner 密碼。")}catch(e){}if(ROLE||sessionStorage.getItem("iceland-login-try"))location.reload();else syncSt("bad","通關密碼不正確");return}
    if(j.err){syncSt("bad","同步出錯："+j.err);return}
    const D=j.data||{};let ch=0,chp=0;for(const k in D)if(/^iceland-priv-/.test(k))delete D[k];
    for(const k in D){if(!SYNCRX.test(k))continue;const x=D[k];const pv=/^iceland-priv-\d+$/.test(k);if(+x.t>(SYNCT[k]||0)||(pv&&localStorage.getItem(k)!==x.v&&!(x.v===""&&localStorage.getItem(k)==null))){if(localStorage.getItem(k)!==x.v){localStorage.setItem(k,x.v);ch=1;if(pv)chp=1}SYNCT[k]=+x.t}}
    for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(SYNCRX.test(k)&&!D[k]){SYNCT[k]=SYNCT[k]||Date.now();syncQ.add(k)}}
    for(const k in SYNCT)if(D[k]&&+D[k].t<SYNCT[k])syncQ.add(k);
    localStorage.setItem("iceland-sync-t",JSON.stringify(SYNCT));SYNC.ready=1;
    if(ch){let last=0;try{last=+sessionStorage.getItem("iceland-sync-rl")||0}catch(e){}
      if(chp||Date.now()-last>15000){try{sessionStorage.setItem("iceland-sync-rl",String(Date.now()))}catch(e){}location.reload();return}}
    syncSt("ok","已同步 "+hhmm());if(syncQ.size)syncPush()}
  catch(e){syncSt("bad","同步失敗（沒有網絡？），正在用這部機的資料");try{if(sessionStorage.getItem("iceland-login-try")){sessionStorage.removeItem("iceland-login-try");logoutLocal();const lb=document.querySelector(".loginbtn");if(lb)lb.textContent="登入";const n=document.createElement("p");n.className="loginmsg bad";n.setAttribute("role","status");n.textContent="登入失敗：連不到 Google Apps Script（檢查網絡；或者部署的存取權要選「所有人」）";const sub=document.querySelector(".hero .sub");if(sub)sub.insertAdjacentElement("afterend",n)}}catch(x){}}}
if(SYNC.url){setTimeout(syncPull,300);document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")syncPull()});setInterval(()=>{if(document.visibilityState==="visible")syncPull()},180000)}
const GAS_CODE="程式碼入面有登入帳戶，所以不會放在網頁。請用 Dorcas 另外給你的 apps-script-sync.gs。";
const TXSPF=[["t","名稱"],["d","介紹"],["park","停車"],["hours","營業時間"],["ticket","門票／收費"],["book","預約"],["stay","建議停留"],["when","最好時段"],["closed","休館"],["photo","拍照"],["dress","著衫"],["bag","行李"],["alt","後備"],["w","注意（每行一條）"]];
let TXEDIT=null,TXMSG="";
const txNotes=d=>{const o=txtGet("iceland-txt-notes-d"+d);return Array.isArray(o)?o:null};
const txTipKey=(g,it)=>"iceland-txt-tip-"+encodeURIComponent(g+"|"+it);
const txPrev=t=>{t=String(t||"").replace(/\s+/g," ").trim();return t.length>60?t.slice(0,60)+"…":t};
const txBtn=(attrs,label,cls="mini")=>`<button type="button" class="${cls}" ${attrs}>${label}</button>`;
function txtEditorBlock(){
  const ed=TXEDIT||{},isE=(t,id)=>ed.t===t&&String(ed.id)===String(id);
  const msg=TXMSG?`<p class="rhint" style="color:var(--ok)">${escA(TXMSG)}</p>`:"";
  /* A. 行程備註 */
  const dayRows=days.filter(d=>(TXB.notes[d.d]||[]).length||(d.notes||[]).length).map(d=>{
    const changed=!!txNotes(d.d),label=`D${d.d}｜${d.date||""}`;
    if(isE("notes",d.d))return `<li class="txi"><div class="txh"><b>${label}</b></div><div class="txedit"><div class="txnw">${(d.notes||[]).map(n=>`<textarea class="txn tx-note" rows="2">${escA(n[0])}</textarea>`).join("")}</div>
      <div class="row">${txBtn(`data-txe="add" data-t="notes"`,"＋加一條")}${txBtn(`data-txe="save" data-t="notes" data-id="${d.d}"`,"儲存")}${txBtn(`data-txe="cancel"`,"取消")}${changed?txBtn(`data-txe="reset" data-t="notes" data-id="${d.d}"`,"還原原版"):""}</div></div></li>`;
    return `<li class="txi"><div class="txh"><b>${label}</b>${changed?'<span class="txbadge">已改</span>':""}</div><div class="txp">${escA(txPrev((d.notes||[]).map(n=>n[0]).join("；")))}</div>${txBtn(`data-txe="open" data-t="notes" data-id="${d.d}"`,"編輯")}</li>`}).join("");
  /* B. 注意事項 */
  const tipRows=TIPS.map((g,gi)=>`<li class="txi"><div class="txh"><b>${escA(g[0])}</b></div></li>`+g[1].map((it,ii)=>{
    const changed=typeof txtGet(txTipKey(g[0],it[0]))==="string",id=g[0]+"|"+it[0];
    if(isE("tip",id))return `<li class="txi"><div class="txh"><b>${escA(it[0])}</b></div><div class="txedit"><textarea class="txn tx-tip" rows="3">${escA(it[1])}</textarea><div class="row">${txBtn(`data-txe="save" data-t="tip" data-id="${escA(id)}"`,"儲存")}${txBtn(`data-txe="cancel"`,"取消")}${changed?txBtn(`data-txe="reset" data-t="tip" data-id="${escA(id)}"`,"還原原版"):""}</div></div></li>`;
    return `<li class="txi"><div class="txh"><b>${escA(it[0])}</b>${changed?'<span class="txbadge">已改</span>':""}</div><div class="txp">${escA(txPrev(it[1]))}</div>${txBtn(`data-txe="open" data-t="tip" data-id="${escA(id)}"`,"編輯")}</li>`}).join("")).join("");
  /* C. 景點資料 */
  const spRows=Object.keys(SP).map(k=>{const sp=SP[k]||{},changed=!!txtGet("iceland-txt-sp-"+k),label=(pts[k]?pts[k][0]:k).replace(/（.*）/,"");
    if(isE("sp",k))return `<li class="txi"><div class="txh"><b>${escA(label)}</b></div><div class="txedit">${TXSPF.map(([f,l])=>`<label>${l}<textarea class="txn tx-sp" data-sf="${f}" rows="1">${escA(Array.isArray(sp[f])?sp[f].join("\n"):(sp[f]||""))}</textarea></label>`).join("")}
      <div class="row">${txBtn(`data-txe="save" data-t="sp" data-id="${k}"`,"儲存")}${txBtn(`data-txe="cancel"`,"取消")}${changed?txBtn(`data-txe="reset" data-t="sp" data-id="${k}"`,"還原原版"):""}</div></div></li>`;
    return `<li class="txi"><div class="txh"><b>${escA(label)}</b>${changed?'<span class="txbadge">已改</span>':""}</div><div class="txp">${escA(txPrev(sp.d||""))}</div>${txBtn(`data-txe="open" data-t="sp" data-id="${k}"`,"編輯")}</li>`}).join("");
  const sec=(title,hint,body)=>`<details class="txed"><summary>${title}</summary><p class="rhint">${hint}</p><ul class="txlist">${body}</ul></details>`;
  return `<h4>文字編輯（DT 版）</h4>${msg}
  ${sec("行程備註",`每日的備註，${days.length} 日`,dayRows)}
  ${sec("注意事項","按分組列出",tipRows)}
  ${sec("景點資料","選景點後改介紹、停車、時間、門票等",spRows)}`}
function refreshTx(){const w=document.getElementById("txedwrap");if(w){const o=[...w.querySelectorAll("details.txed")].map(d=>d.open);w.innerHTML=txtEditorBlock();w.querySelectorAll("details.txed").forEach((d,i)=>{d.open=o[i]!==false&&(o[i]||i===0)})}}
function txAfterSave(msg){TXMSG=msg;applyTxt();try{renderTips()}catch(err){};try{renderPanel()}catch(err){};TXEDIT=null;refreshTx()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#txedwrap [data-txe]");if(!b)return;const a=b.dataset.txe,t=b.dataset.t,id=b.dataset.id;
  if(a==="open"){TXEDIT={t,id};TXMSG="";refreshTx();return}
  if(a==="cancel"){TXEDIT=null;refreshTx();return}
  if(a==="add"){const w=b.closest(".txedit").querySelector(".txnw");const ta=document.createElement("textarea");ta.className="txn tx-note";ta.rows=2;ta.placeholder="寫一條備註";w.appendChild(ta);ta.focus();return}
  if(a==="reset"){store.set(t==="notes"?"iceland-txt-notes-d"+id:t==="tip"?txTipKey(...id.split("|").map((x,i)=>i?x:x)).replace(/^/,""):"iceland-txt-sp-"+id,"");
    if(t==="tip"){const [g,it]=id.split("|");store.set(txTipKey(g,it),"")}
    return txAfterSave("已還原原版")}
  if(a==="save"){const wrap=document.getElementById("txedwrap");
    if(t==="notes"){const k="iceland-txt-notes-d"+id,base=(TXB.notes[+id]||[]).map(n=>n[0]);const vals=[...wrap.querySelectorAll(".tx-note")].map(x=>x.value.trim()).filter(Boolean);
      store.set(k,vals.join("|")===base.join("|")?"":JSON.stringify(vals));return txAfterSave("已儲存")}
    if(t==="tip"){const [g,it]=id.split("|");const v=wrap.querySelector(".tx-tip").value.trim();const bs=TIPS_BASE(id);store.set(txTipKey(g,it),!v||v===bs?"":JSON.stringify(v));return txAfterSave("已儲存")}
    if(t==="sp"){const bs=TXB.sp[id]||{},o={};wrap.querySelectorAll(".tx-sp").forEach(x=>{const f=x.dataset.sf,v=x.value;const bv=Array.isArray(bs[f])?bs[f].join("\n"):(bs[f]||"");if(v!==bv)o[f]=f==="w"?v.split("\n").map(z=>z.trim()).filter(Boolean):v.trim()});
      store.set("iceland-txt-sp-"+id,Object.keys(o).length?JSON.stringify(o):"");return txAfterSave("已儲存")}}});
function TIPS_BASE(id){const [g,it]=id.split("|");const gg=TXB.tips.find(x=>x[0]===g);const ii=gg&&gg[1].find(x=>x[0]===it);return ii?ii[1]:""}
function ieB(kind,id,field,val){if(!DT||val==null||id==null)return "";return `<button type="button" class="ieb" data-ieb="1" data-iek="${kind}" data-ied="${escA(id)}" data-ief="${escA(field)}" data-ieval="${escA(val)}" title="修改文字" aria-label="修改文字"><svg class="ii" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button>`}
function ieOpen(b){
 document.querySelectorAll(".ied").forEach(x=>x.remove());
 const blk=b.closest("p,li,summary,.spt,h3")||b.parentElement;
 const ed=document.createElement("div");ed.className="ied";
 ed.dataset.iek=b.dataset.iek;ed.dataset.ied=b.dataset.ied;ed.dataset.ief=b.dataset.ief;
 ed.innerHTML=`<textarea class="ied-t" rows="3" aria-label="修改文字">${escA(b.dataset.ieval)}</textarea><div class="row"><button type="button" class="mini" data-iesave="1">儲存</button><button type="button" class="mini" data-iecancel="1">取消</button><button type="button" class="mini" data-iereset="1">還原原版</button></div>`;
 blk.insertAdjacentElement("afterend",ed);ed.querySelector("textarea").focus();
}
function ieSave(ed,reset){
 const kind=ed.dataset.iek,id=ed.dataset.ied,field=ed.dataset.ief;
 const v=reset?"":ed.querySelector("textarea").value.trim();
 try{
  if(kind==="notes"){const d=days.find(x=>String(x.d)===String(id));if(!d)return;const arr=d.notes.map(n=>n[0]);
   if(reset)arr[+field]=TXB.notes[+id][+field][0];else arr[+field]=v;
   store.set("iceland-txt-notes-d"+id,JSON.stringify(arr.filter(x=>String(x).trim())))}
  else{const key=kind==="tip"?"iceland-txt-tip-"+encodeURIComponent(id):kind==="sp"?"iceland-txt-sp-"+id:kind==="opt"?"iceland-txt-opt-"+id:"iceland-txt-rec-d"+id;
   if(kind==="tip"){store.set(key,reset||!v?"null":JSON.stringify(v));applyTxt();try{renderTips()}catch(e){}try{renderPanel()}catch(e){}return}
   const o=txtGet(key)||{};if(reset||!v)delete o[field];else o[field]=v;
   store.set(key,Object.keys(o).length?JSON.stringify(o):"null")}
 }catch(e){return}
 applyTxt();try{renderTips()}catch(e){}try{renderPanel()}catch(e){}
}
document.addEventListener("click",e=>{
 const b=e.target.closest&&e.target.closest("[data-ieb]");
 if(b){e.preventDefault();e.stopPropagation();ieOpen(b);return}
 const ed=e.target.closest&&e.target.closest(".ied");if(!ed)return;
 if(e.target.closest("[data-iesave]"))ieSave(ed,false);
 else if(e.target.closest("[data-iereset]"))ieSave(ed,true);
 else if(e.target.closest("[data-iecancel]"))ed.remove();
});
/* DT-only: sunrise trips shown in the timetable (view only; stored rows and sheet row numbers are not changed) */
const startMin=t=>{const m=String(t).match(/(\d{1,2}):(\d{2})/);return m?(+m[1])*60+ +m[2]:null};
function dtSunrise(day){const x=SUNRISE[day.d];if(!x||(x.scen&&x.scen!==scen))return null;if(day.d===6&&(tideEarly()||viewId(days.find(x=>x.d===6))!=="tide"))return null;
  const go=String(x.go).match(/^(\d{1,2}:\d{2})/),back=String(x.back).match(/^(\d{1,2}:\d{2})/);if(!go)return null;
  const tm=back?`${go[1]}–${back[1]}`:go[1];const m=startMin(go[1]);
  const txt=`日出：${x.spot}。${String(x.go).replace(/^\d{1,2}:\d{2} ?/,"")}${back?"；"+String(x.back).replace(/^\d{1,2}:\d{2} ?/,""):""}`;
  return {m,h:`<span class="t y">${tm}</span><span class="a y"><span class="ytag">日出</span>${txt}</span>`}}
/* 開啟記錄：載入、顯示、改名 */
async function visLoad(){const out=document.getElementById("vis-out");if(!out)return;out.innerHTML=`<p class="rhint">載入中…</p>`;
  try{const gsk=localStorage.getItem("iceland-gsk");if(!gsk){out.innerHTML=`<p class="rhint">要用 Gmail 登入先看到。</p>`;return}const r=await fetch(CONTENT_URL,{method:"POST",body:JSON.stringify({op:"visits",sk:gsk})}),j=await r.json();
    if(j.err==="owner"){out.innerHTML=`<p class="rhint">只有你自己的帳戶看到開啟記錄。</p>`;return}
    if(j.err){out.innerHTML=`<p class="rhint">讀取失敗：${escA(j.err)}</p>`;return}
    const V=j.visits||[];if(!V.length){out.innerHTML=`<p class="rhint">未有記錄（要部署新版 Apps Script 之後先開始記）。</p>`;return}
    const f=t=>new Date(t).toLocaleString("zh-HK",{hour12:false,month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});
    const M=V.filter(x=>x.who&&x.who!=="未登入");
    const row=(nmH,x)=>`<tr><td>${nmH}</td><td>${f(x.last)}<details><summary>最近 ${x.recent.length} 次</summary><small>${x.recent.map(t=>f(t)).join("<br>")}<br>第一次：${f(x.first)}</small></details></td><td>${x.n}</td></tr>`;
    const tab=(gn,L,h)=>!L.length?"":`<h4 class="visg">${gn}<small>${L.length} ${gn==="成員"?"人":"部裝置"}・${L.reduce((a,x)=>a+x.n,0)} 次</small></h4><div class="gtw" tabindex="0" role="region" aria-label="${gn}開啟記錄（可左右捲動）"><table class="vistab"><thead><tr><th>${gn==="成員"?"Gmail":"裝置"}</th><th>最近打開</th><th>次數</th></tr></thead><tbody>${L.map(h).join("")}</tbody></table></div>`;
    out.innerHTML=tab("成員",M,x=>row(`<b style="overflow-wrap:anywhere">${escA(x.who)}</b><small>${escA(x.role||"")}${x.type?"・"+escA(x.type):""}</small>`,x))}
  catch(e){out.innerHTML=`<p class="rhint">讀取失敗（沒有網絡？）</p>`}}
document.addEventListener("click",e=>{if(!e.target.closest)return;if(e.target.closest("#vis-load"))visLoad();});
document.addEventListener("click",e=>{const r=e.target.closest&&e.target.closest("[data-edrestore]");if(r){edRestore(+r.dataset.edrestore)}});
document.addEventListener("click",e=>{const r=e.target.closest&&e.target.closest("[data-eddel]");if(!r)return;let B=[];try{B=JSON.parse(store.get("iceland-edit-backups")||"[]")}catch(x){}
  if(r.dataset.eddel==="all")B=[];else B.splice(+r.dataset.eddel,1);store.set("iceland-edit-backups",JSON.stringify(B));location.reload()});
function grpHead(a,i){const f=x=>!!(x.food||x.lunch||x.meal);const o=a[i],mixed=a.some(f)&&a.some(x=>!f(x));let h="";
  if(mixed&&(i===0||f(o)!==f(a[i-1])))h+=`<div class="sub3">${f(o)?"美食":"景點"}</div>`;
  if(f(o)&&o.grp&&(i===0||!f(a[i-1])||a[i-1].grp!==o.grp))h+=`<div class="grp">${o.grp}</div>`;
  return h}
function privHTML(){return ""}
function memHTML(){return `<div class="row"><button type="button" class="mini" id="mem-load">看申請／成員</button></div><div id="mem-out"></div>`}
function memDraw(ms){const o=$("mem-out");if(!o)return;if(!ms.length){o.innerHTML=`<p class="rhint">未有人申請。</p>`;return}const E=DOCX.esc,L={docs:"文件",real:"真實版",reject:"拒絕"};
  const st=m=>m.st==="批准"?(m.lv==="真實版"?"真實版":"文件"):m.st||"待批";
  o.innerHTML=[...ms].sort((a,b)=>(a.st==="待批"?0:1)-(b.st==="待批"?0:1)||b.t-a.t).map(m=>`<div class="memr" style="padding:8px 0;border-bottom:.5px solid var(--line)"><b style="overflow-wrap:anywhere">${E(m.email)}</b> <small class="rhint">（${E(st(m))}）</small><div class="row" style="margin-top:4px">${["docs","real","reject"].map(a=>`<button type="button" class="mini" data-mset="${a}" data-em="${E(m.email)}">${a==="reject"&&m.st==="批准"?"撤銷":L[a]}</button>`).join("")}</div></div>`).join("")}
async function memCall(body){const o=$("mem-out");try{const r=await fetch(CONTENT_URL,{method:"POST",body:JSON.stringify(Object.assign({sk:localStorage.getItem("iceland-gsk")},body))});const j=await r.json();if(j.ok)memDraw(j.members||[]);else o.innerHTML=`<p class="rhint">${(j.sv||0)<7?"Apps Script 未更新到新版本":"讀取失敗："+DOCX.esc(j.err||"")}</p>`}catch(e){o.innerHTML=`<p class="rhint">連線失敗，請檢查網絡</p>`}}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#mem-load,[data-mset]");if(!t)return;if(t.id==="mem-load"){$("mem-out").innerHTML=`<p class="rhint">讀取中…</p>`;memCall({op:"members"});return}memCall({op:"mset",email:t.dataset.em,act:t.dataset.mset})});
function visHTML(){
  return `<div class="row"><button type="button" class="mini" id="vis-load">看開啟記錄</button></div><div id="vis-out"></div>`}

/* 管理者工具：用 OpenStreetMap 實際道路（OSRM）重新計每段車程，結果可以複製給 Claude 更新 */
function rcLegs(){const out=new Map(),add=(a,b,m,via)=>{if(!pts[a]||!pts[b]||a===b)return;via=(via||[]).filter(v=>VIAC[v]);const k=a+">"+b+(via.length?"|"+via.join(","):"");if(!out.has(k))out.set(k,{k,a,b,m,via})};
  days.forEach(raw=>{const Ls=[...(raw.legs||[])];if(raw.v)for(const x in raw.v)if(raw.v[x]&&raw.v[x].legs)Ls.push(...raw.v[x].legs);if(raw.view)raw.view.opts.forEach(o=>o.legs&&Ls.push(...o.legs));if(raw.real&&raw.real.legs)Ls.push(...raw.real.legs);if(raw.choice)raw.choice.opts.forEach(o=>o.legs&&Ls.push(...o.legs));
    Ls.forEach(l=>{if(!l||l.walk||l.ride||l.c2)return;add(l.a,l.b,l.m,l.via)});(raw.opt||[]).forEach(o=>{if(o.leg){add(o.leg.a,o.leg.to,o.leg.m1);add(o.leg.to,o.leg.b,o.leg.m2)}})});return [...out.values()]}
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("#rtcheck");if(!b)return;
  const legs=rcLegs(),d=document.createElement("dialog");d.className="logindlg rcdlg";d.innerHTML=`<h3>重新計車程</h3><p class="rhint">共 ${legs.length} 段，大約要 ${Math.ceil(legs.length*0.6/60)+1} 分鐘，正在計算不要閂。</p><p id="rcp">0 / ${legs.length}</p><div class="rcw"><table class="gt"><thead><tr><th>路段</th><th class="num">現時</th><th class="num">實際</th><th class="num">km</th></tr></thead><tbody id="rcb"></tbody></table></div><textarea id="rct" readonly rows="4" style="width:100%;font-size:12px"></textarea><div class="row"><button type="button" class="mini" id="rccp">複製結果（貼回給 Claude）</button><button type="button" class="mini" id="rcx">閂</button></div>`;
  document.body.appendChild(d);if(d.showModal)d.showModal();else d.setAttribute("open","");let stop=false;d.querySelector("#rcx").onclick=()=>{stop=true;d.close();d.remove()};
  const res={};d.querySelector("#rccp").onclick=async()=>{const t=d.querySelector("#rct").value;const ok=await copyText(t);d.querySelector("#rccp").textContent=ok?"✓ 已複製":"請長按上面文字複製"};
  for(let i=0;i<legs.length&&!stop;i++){const l=legs[i],c=[[pts[l.a][1],pts[l.a][2]],...l.via.map(v=>VIAC[v]),[pts[l.b][1],pts[l.b][2]]].map(([x,y])=>`${(+x).toFixed(5)},${(+y).toFixed(5)}`).join(";");
    let mins=null,km=null;try{const r=await fetch(`https://router.project-osrm.org/route/v1/driving/${c}?overview=false`);const j=await r.json();const rt=j.routes&&j.routes[0];if(rt){mins=Math.round(rt.duration/60);km=Math.round(rt.distance/1000)}}catch(err){}
    res[l.k]=[l.m,mins,km];const tr=document.createElement("tr");const df=mins==null?"":Math.abs(mins-l.m)>=10?" style=\"color:var(--warn);font-weight:700\"":"";tr.innerHTML=`<td>${nm(l.a)} → ${nm(l.b)}</td><td class="num">${l.m}</td><td class="num"${df}>${mins==null?"失敗":mins}</td><td class="num">${km==null?"":km}</td>`;d.querySelector("#rcb").appendChild(tr);
    d.querySelector("#rcp").textContent=`${i+1} / ${legs.length}`;d.querySelector("#rct").value="RC "+JSON.stringify(res);await new Promise(r=>setTimeout(r,450))}
  d.querySelector("#rcp").textContent=stop?"已停止":`完成：${legs.length} 段。紅色＝和現時相差 10 分鐘或以上。`});
function toolsHTML(){return `<details class="tools" id="tools"><summary aria-label="工具" title="工具"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg><span class="vh">工具</span></summary><div class="tmenu">
  <div class="tsec"><h4 class="tsh">行程工具</h4>
   ${DT?`<div class="row"><button type="button" class="mini" id="rtcheck">重新計車程（實際路線）</button></div>`:""}${DT?privHTML():""}${DT?edBackupHTML():""}
   ${DT?`<div class="row simrow"><input type="datetime-local" id="simv" value="${window.__SIM||"2027-09-20T08:30"}" min="2027-09-08T00:00" max="2027-09-24T23:59"><button type="button" class="mini" onclick="(function(){var v=document.getElementById('simv').value;if(!v)return;localStorage.setItem('iceland-sim',v.slice(0,16));location.reload()})()">模擬日子</button>${window.__SIM?`<button type="button" class="mini" onclick="simEnd()">結束模擬</button>`:""}</div>`:""}
   <div class="row"><a class="mini" href="#dt5x-pub">預覽公開版</a><a class="mini" href="#dt5x-real">預覽真實版</a></div></div>
  ${OWNER?`<div class="tsec"><h4 class="tsh">成員</h4>${memHTML()}${visHTML()}</div>`:""}
  <div class="tsec"><h4 class="tsh">帳戶及備份</h4>
   <div class="row">${ROLE?`<button type="button" class="mini" id="sy-off">登出</button>`:""}<button type="button" class="mini" id="bk-exp">匯出</button><label class="mini" style="cursor:pointer">匯入<input type="file" id="bk-imp" accept=".json,application/json" hidden></label></div></div>
  </div></details>`}
document.addEventListener("click",e=>{const t=document.getElementById("tools");if(t&&t.open&&!t.contains(e.target))t.open=false});
document.addEventListener("keydown",e=>{const t=document.getElementById("tools");if(e.key==="Escape"&&t&&t.open)t.open=false});
/* 下載 KML：用現在的行程、住宿和地圖位置即時生成（之後改了住宿，下載的就是新版本） */
function buildKML(){
 const ae=addEn, DS=days.map(R);
 const x=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
 const COL=["ff8c8c8c","ff1f6e8a","ff2e7d32","ff6a1b9a","ffc62828","ffef6c00","ff00838f","ff4527a0","ff283593","ff558b2f","ffad1457","ff0277bd","ff6d4c41"];
 // KML colours are aabbggrr
 const kc=h=>"ff"+h.slice(6,8)+h.slice(4,6)+h.slice(2,4);
 let styles=`<Style id="stay"><IconStyle><color>ff2e3fc4</color><scale>1.2</scale><Icon><href>https://maps.google.com/mapfiles/kml/paddle/red-circle.png</href></Icon></IconStyle></Style>
<Style id="spot"><IconStyle><color>ff8a6e1d</color><Icon><href>https://maps.google.com/mapfiles/kml/paddle/blu-circle.png</href></Icon></IconStyle></Style>
<Style id="opt"><IconStyle><Icon><href>https://maps.google.com/mapfiles/kml/paddle/ylw-circle.png</href></Icon></IconStyle></Style>`;
 DS.forEach(d=>{styles+=`<Style id="line${d.d}"><LineStyle><color>${kc(d.d>=0?COL[d.d]:"ff9e9e9e")}</color><width>4</width></LineStyle></Style>`});
 const desc=k=>{const p=SP[k];let h="";if(p){h+=`${ae(p.d)}<br>`;[["park","停車"],["hours","營業時間"],["ticket","門票／收費"],["book","預約"],["stay","建議停留"]].forEach(([f,l])=>{if(p[f])h+=`<b>${l}</b>：${p[f]}<br>`});(p.w||[]).forEach(t=>h+=`・${t}<br>`)}
   h+=`<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(Q[k]?Q[k]+", Iceland":pts[k][2]+","+pts[k][1])}">Google Maps 準確位置</a>`;if(PQ[k])h+=`<br><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PQ[k]+", Iceland")}">導航去停車場</a>`;return h};
 const pm=(name,k,style,extra="")=>{const [,lon,lat]=pts[k];return `<Placemark><name>${x(ae(name))}</name><styleUrl>#${style}</styleUrl><description><![CDATA[${extra}${desc(k)}]]></description><Point><coordinates>${lon},${lat},0</coordinates></Point></Placemark>`};
 let body="";
 DS.forEach(d=>{
  const keys=[];d.legs.forEach(l=>{if(!keys.includes(l.a))keys.push(l.a);if(!keys.includes(l.b))keys.push(l.b)});
  let f=`<Folder><name>${x(ae(`D${d.d} ${d.date}${d.stay?"｜住 "+d.stay:""}`))}</name>`;
  keys.forEach((k,i)=>{if(d.d>1&&i===0)return;const stay=pts[k][3]==="stay";
    f+=pm(`D${d.d}｜${pts[k][0].replace(/（.*）/,"")}`,k,stay?"stay":"spot",stay?"住宿未確定，位置只是示意。<br>":"")});
  (d.opt||[]).forEach(o=>{if(o.k)f+=pm(`D${d.d}｜（可選）${o.t}`,o.k,"opt",`${o.add}<br>${o.d}<br>`)});
  if(d.legs.length){const coords=[];d.legs.forEach((l,i)=>{if(i===0||coords[coords.length-1]!==l.a)coords.push(l.a);coords.push(l.b)});
    f+=`<Placemark><name>D${d.d} 路線（直線示意）</name><styleUrl>#line${d.d}</styleUrl><LineString><tessellate>1</tessellate><coordinates>${coords.map(k=>pts[k][1]+","+pts[k][2]+",0").join(" ")}</coordinates></LineString></Placemark>`}
  body+=f+"</Folder>"});
 const kml=`<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>2027 冰島</name><description>位置為約數；導航請按每個點的「Google Maps 準確位置」。路線為直線示意。</description>${styles}${body}</Document></kml>`;
 return kml;
}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("#sy-now,#sy-off,#bk-exp");if(!t)return;
  if(t.id==="sy-now"){syncPull();return}
  if(t.id==="sy-off"){if(!confirm("登出？私人資料會由這部機清走。"))return;logoutLocal();location.reload();return}
  if(t.id==="bk-exp"){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^iceland-/.test(k)&&k!=="iceland-sync-pass")o[k]=localStorage.getItem(k)}
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:"application/json"}));a.download="iceland-2027-backup.json";document.body.appendChild(a);a.click();a.remove()}});
document.addEventListener("change",e=>{if(e.target.id!=="bk-imp"||!e.target.files[0])return;const f=new FileReader();f.onload=()=>{try{const o=JSON.parse(f.result);if(!confirm("用備份檔取代這部機的資料？"))return;
  Object.keys(o).filter(k=>/^iceland-/.test(k)).forEach(k=>{localStorage.setItem(k,o[k]);if(SYNCRX.test(k)){SYNCT[k]=Date.now()}});localStorage.setItem("iceland-sync-t",JSON.stringify(SYNCT));location.reload()}catch(err){alert("讀不到這個檔案")}};f.readAsText(e.target.files[0])});
setTimeout(()=>{if(!SHARED)return;const bn=document.createElement("div");bn.className="pvbar on";bn.innerHTML=`<svg class="ii" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg> 你打開了一個分享的行程方案（只供看）　<a href="#" id="shapply">套用到我部機</a><a href="${location.pathname}">不要，再看我的</a>`;
  document.querySelector("h1").insertAdjacentElement("afterend",bn);document.getElementById("shapply").addEventListener("click",ev=>{ev.preventDefault();if(!confirm("用這個方案取代你部機的調整？"))return;EDITS=SHARED;store.set("iceland-edit",JSON.stringify(EDITS));location.href=location.pathname})},0);try{const vb=document.getElementById("vbadge");vb.textContent=(DT?"管理者版":REAL?"真實版":PV?"公開版":"")+(PV?"（預覽）":"");if(!vb.textContent)vb.remove();
  try{const msg=sessionStorage.getItem("iceland-login-msg");if(msg){setTimeout(()=>{try{sessionStorage.removeItem("iceland-login-msg")}catch(e){}},4000);const n=document.createElement("p");n.className="loginmsg";n.setAttribute("role","status");n.textContent=msg;const sub=document.querySelector(".hero .sub");if(sub)sub.insertAdjacentElement("afterend",n);setTimeout(()=>n.remove(),6000)}}catch(e){}
  /* 登入掣：放在標題右上角（搜尋掣旁邊），每頁、手機電腦都見到 */if(!DT&&!PV){const hs=document.getElementById("hsearch");if(hs){const lb=document.createElement("button");lb.type="button";lb.className="hlogin";lb.textContent=!ROLE?"登入":ROLE==="pending"?"申請中":"登出";lb.onclick=!ROLE?loginOpen:()=>{if(!confirm(ROLE==="pending"?"申請等緊管理員批准。要登出嗎？":"登出？"))return;logoutLocal();location.reload()};hs.parentNode.insertBefore(lb,hs)}}
  if(DT||PV){const b=document.createElement("div");b.className="pvbar"+(PV?" on":"");
    if(PV){b.innerHTML=`👀 你現在正在預覽「${PV==="pub"?"公開版":"真實版"}」：只供看，不會儲存任何改動　<a href="${location.pathname}">返回管理者版</a><a href="#dt5x-${PV==="pub"?"real":"pub"}">看${PV==="pub"?"真實版":"公開版"}</a>`;document.querySelector("h1").insertAdjacentElement("afterend",b)}
    else setTimeout(()=>{b.innerHTML=toolsHTML();document.querySelector("h1").insertAdjacentElement("afterend",b)},0)}}catch(e){}
const PRE=(PRIV.PRE||[]);
if(DT){days.unshift(...PRE);/* T&D 版 D1：唔跟大隊落機、坐 Flybus，直接去取車地點 */try{const d1=days.find(x=>x.d===1);if(d1){d1.plan=d1.plan.filter(r=>!/^大隊(下機 KEF|坐 Flybus)/.test(String(r[1])));if(d1.legs&&d1.legs[0]&&d1.legs[0].a==="kef")d1.legs=d1.legs.slice(1)}}catch(e){}/* T&D 版 D10：Friðheimar 之後直接去 Sky Lagoon，唔先返雷市住處 */try{const d10=days.find(x=>x.d===10);if(d10){const i=d10.plan.findIndex(r=>/^開回 Reykjavík/.test(String(r[1]))),j=d10.plan.findIndex(r=>/^出發去 Sky Lagoon/.test(String(r[1])));if(i>=0&&j>=i){d10.plan.splice(i,j-i+1,["13:20","直接開去 Sky Lagoon（導航約 1 小時 15 分鐘，經 Selfoss、Hellisheiði；唔先返 Reykjavík 雷克雅維克住處）","c"]);d10.plan=d10.plan.map(r=>/^Sky Lagoon 天空溫泉/.test(String(r[1]))?["15:00–17:00","Sky Lagoon 天空溫泉（預約 15:00 入場；14:50 前到達泊車、報到）",r[2]]:/^更衣，之後返 Reykjavík/.test(String(r[1]))?["17:00","更衣，之後去 Reykjavík 雷克雅維克住處入住（導航約 15 分鐘；入住時間要再確認）",r[2]]:r);d10.notes=(d10.notes||[]).map(n=>/^Sky Lagoon 17:30/.test(String(n[0]))?["Sky Lagoon 預約 15:00 入場（Friðheimar 13:20 出發直接去）",1]:n);d10.arrive="17:15";d10.legs=(d10.legs||[]).filter(l=>!(l.a==="fridh"&&l.b==="rvk")&&!(l.a==="rvk"&&l.b==="skyl")).flatMap(l=>l.a==="geys"&&l.b==="fridh"?[l,L("fridh","skyl",75,{c:1,via:["Selfoss","Hellisheiði"]})]:[l])}}}catch(e){}const v=+(store.get("iceland-day2")??ALL);if(days.some(x=>x.d===v))sel=v}
else{const i0=days.findIndex(x=>x.d===0);if(i0>=0)days.splice(i0,1);if(!days.some(x=>x.d===sel))sel=ALL}
/* 日期短寫：單日「9月14日（二）」；跨日「9月7–10日」（徒步等），手機標題不會太長 */
const dFmt=s=>{s=String(s||"");const m=s.match(/^(\d{1,2})\/(\d{1,2})[^–-]*[–-]\s*(\d{1,2})\/(\d{1,2})/);if(m)return m[1]===m[3]?`${m[1]}月${m[2]}–${m[4]}日`:`${m[1]}月${m[2]}日–${m[3]}月${m[4]}日`;return s.replace(/(\d{1,2})\/(\d{1,2})/g,"$1月$2日")};
/* Akureyri 散步／Ketilkaffi 早餐：步行導航（散步路線：海濱 → Hof 心形紅燈 → 教堂階梯 → Ketilkaffi） */
const D0W=[[/^早餐：Grái Kötturinn/,"Grái Kötturinn, Hverfisgata 16, Reykjavík"],[/^哈爾格林姆大教堂/,"Hallgrímskirkja, Reykjavík"],[/^彩虹街/,"Skólavörðustígur 20, Reykjavík"],[/^Laugavegur 逛街/,"Laugavegur 30, Reykjavík"],[/Reykjavik Roasters/,"Reykjavik Roasters, Reykjavík"],[/^Bæjarins Beztu/,"Bæjarins Beztu Pylsur, Tryggvagata 1, Reykjavík"],[/^Harpa/,"Harpa, Reykjavík"],[/^Sun Voyager/,"Sun Voyager, Reykjavík"],[/^Sundhöllin/,"Sundhöllin, Barónsstígur 45a, Reykjavík"],[/^Grótta/,"Grótta lighthouse, Seltjarnarnes","transit"],[/^Hús máls og menningar/,"Hús máls og menningar, Laugavegur 18, Reykjavík"],[/City Guesthouse/,"https://maps.app.goo.gl/ARMCfsAo3kQAzEQJ6"],[/Sandholt/,"Sandholt, Laugavegur 36, Reykjavík"],[/市政廳|Bus Stop|City Hall/,"Reykjavík City Hall, Tjarnargata 11, Reykjavík"]];
const RNAV=(a,dd)=>{const p=String(a).replace(/<[^>]*>/g,""),W="",G="https://www.google.com/maps/search/?api=1&query=";let u="";
  if(dd===1&&/^Zero Car/.test(p))return ` data-nav="https://maps.app.goo.gl/1h24Z1WEZmjBC1L17"`;
  if(dd===11&&/^雷克雅維克市區還車/.test(p))return ` data-nav="https://maps.app.goo.gl/1h24Z1WEZmjBC1L17"`;
    if(dd===12&&/^到 KEF/.test(p))return ` data-nav="${escA(G+enc("Keflavík International Airport"))}" data-bus="1"`;
  if(dd===0&&/^市中心 City Walk/.test(p))return ` data-nav="${escA("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent("Hallgrímskirkja, Reykjavík"))}" data-walk="1"`;
  if(dd<=0){const m=D0W.find(x=>x[0].test(p));if(m)return ` data-nav="${escA(/^https?:/.test(m[1])?m[1]:G+encodeURIComponent(m[1]))}"${m[2]?' data-bus="1"':' data-walk="1"'}`}
  if(/^Akureyri (早上|市區)散步/.test(p))u=G+enc(/Ketilkaffi/.test(p)?"Ketilkaffi, Akureyri":"Akureyrarkirkja, Akureyri")+"&waypoints="+enc(/Ketilkaffi/.test(p)?"Strandgata, Akureyri|Hof, Akureyri|Akureyrarkirkja":"Strandgata, Akureyri|Hof, Akureyri")+W;
  else if(/^早餐：Ketilkaffi/.test(p))u=G+enc("Ketilkaffi, Akureyri")+W;
  return u?` data-nav="${escA(u)}" data-walk="1"`:""};
/* 私人小行程（y 行）：「出發去 X／開回 X」也有導航 */
const YNAV=a=>{const m=String(a).replace(/<[^>]*>/g,"").match(/^(?:出發去|開一部車去|開車去|開去|開回)\s*([^\s（(，,]+)/);if(!m)return "";const nm0=m[1],k=Object.keys(pts).find(k=>String(pts[k][0]).includes(nm0)),q=k?qn(k):nm0+", Iceland";return ` data-nav="${escA(`https://www.google.com/maps/search/?api=1&query=${enc(q)}`)}"`};
const dLab=d=>d===-5?"H0":d===-4?"徒步":d<0?(days.find(x=>x.d===d)||{date:""}).date.replace(/（[^）]*）/g,"").replace(/\s/g,""):`D${d}`;
const shiftClock=s=>!OFS?s:s.replace(/(\d{1,2}):(\d{2})/g,(m,h,mi)=>{let t=+h*60+ +mi-OFS;if(t<0)t+=1440;return `${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}`});
const shiftBook=s=>!OFS?s:s.replace(/(預約(?:約)? ?)(\d{1,2}:\d{2})/g,(m,p,t)=>p+shiftClock(t));
const hr=s=>REAL?s:s.replace(/（實際車程約[^）]*）/g,"").replace(/，實際約 ?[\d小時分鐘 ]+/g,"");
const UR=a=>(a=String(a).replace(/⟦#\d+⟧/g,""),(DT||REAL)?a.replace(/[⟦⟧]/g,""):a.replace(/⟦[^⟧]*⟧/g,""));
const shl=(x,n)=>n?String(x).replace(/(\d{1,2}):(\d{2})/g,(m,h,mi)=>{const t=((+h*60+ +mi+n)%1440+1440)%1440;return String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0")}):x;
/* 舊「整日時間 ±30 分鐘」已改為「行程時間模擬」（只係模擬，唔改行程）；原本行程永遠不平移 */
const DSH=d=>0;try{Object.keys(localStorage).filter(k=>/^iceland-shift-d/.test(k)).forEach(k=>localStorage.removeItem(k))}catch(e){}
const EP=(plan,n=0)=>plan.filter(r=>DT||r[2]!=="y").map(([t,a,f])=>[shl(shiftClock(t),n),hr(shiftBook(UR(DT?a:a.replace(/：Dorcas & Tebe[^；]*；/,"：").replace(/；Dorcas & Tebe[^；]*/,"")))),f]);
const depI=pl=>{const f=(rx,y)=>(pl||[]).findIndex(r=>/^\d{1,2}:\d{2}$/.test(r[0])&&rx.test(r[1])&&(y||r[2]!=="y"));/* 「y」＝只有部分人去的早起支線，不當全團出發 */let i=f(/出發|取車/);if(i<0)i=f(/退房/);return i>=0?i:f(/出發|取車/,1)};
const toM=t=>{const [h,m]=t.split(":").map(Number);return h*60+m},toT=m=>`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
/* 自理早餐不顯示（指明去哪間吃先顯示） */
const BFX=r=>Array.isArray(r)&&/^早餐：/.test(String(r[1]))&&!/Grái Kötturinn|Ketilkaffi/.test(String(r[1]));
const noBF0=o=>o&&Array.isArray(o.plan)&&o.plan.some(BFX)?{...o,plan:o.plan.filter(r=>!BFX(r))}:o;
/* D&T 早起行程（似日出）：未加入就不顯示 D&T 專屬行 */
const EARLY=o=>{try{if(!o||!Array.isArray(o.plan)||!(o.opt||[]).some(x=>x.early))return o;const id=o.opt.find(x=>x.early).id;if((RECP[o.d]||[]).includes(id))return o;return {...o,plan:o.plan.filter(r=>r[2]!=="y").map(r=>/⟦[^⟧]*Stykkish/.test(String(r[1]))?[r[0],String(r[1]).replace(/⟦[^⟧]*⟧/g,""),...r.slice(2)]:r)}}catch(e){return o}};
const noBF=o=>EARLY(noBF0(o));
const R0=day0=>MSEL(R0x(day0));const R0x=day0=>{const day=REAL&&day0.real?{...day0,...day0.real}:day0;const x=day.v?((scen==="ok"&&viewOpt(day0))||day.v[scen]):viewOpt(day0);if(!x)return noBF(day);return noBF({...day,...x,notes:[...(x.notes||[]),...(day.notes||[])]})};
/* departure: firm = when the cars really leave; told = what everyone is told, always at least 30 minutes earlier */
/* Dorcas & Tebe version: picked extras change the route (via stops, D0 bus hops, D4 second car) */
const kmB=(a,b)=>{const [,x1,y1]=pts[a],[,x2,y2]=pts[b],r=Math.PI/180,dl=(y2-y1)*r,dn=(x2-x1)*r,h=Math.sin(dl/2)**2+Math.cos(y1*r)*Math.cos(y2*r)*Math.sin(dn/2)**2;return 6371*2*Math.asin(Math.sqrt(h))};
const estM=(a,b,city)=>Math.max(5,Math.round(kmB(a,b)*1.3/(city?25:65)*60/5)*5);
function legAdj(raw,d){
  if(!DT&&!REAL)return d;const ev=DT?edFresh(raw):null;
  /* edited day: route follows the edited rows, then picks below still apply on top */
  if(ev){const ks=ev.map(r=>r[3]).filter(k=>k&&pts[k]).filter((k,i,a)=>k!==a[i-1]);if(ks.length>1)d={...d,legs:ks.slice(1).map((k,i)=>{const o=d.legs.find(l=>l.a===ks[i]&&l.b===k);return o||L(ks[i],k,estM(ks[i],k),{c:1})})}}
  const ids=RECP[raw.d]||[];let legs=[...d.legs],extra={};
  /* optional stops on the road (days 5, 6): picked = detour through the stop; skip = drop the stop unless picked */
  const pk=oPicked(raw),rows=[...(raw.plan||[]),...((raw.real&&raw.real.plan)||[])];
  (OLEG[raw.d]||[]).forEach(g=>{const r=rows.find(x=>g.rx.test(x[1]));if(!r)return;const on=pk.includes(oKey(r[1]));
    if(g.skip){if(on)return;const i=legs.findIndex(l=>l.a===g.skip.a&&l.b===g.skip.via),j=legs.findIndex(l=>l.a===g.skip.via&&l.b===g.skip.b);if(i<0||j<0)return;legs.splice(i,j-i+1,L(g.skip.a,g.skip.b,g.skip.m,{c:1}));return}
    if(!on)return;const i=legs.findIndex(l=>l.b===g.b);if(i<0)return;const l0=legs[i];legs.splice(i,1,L(l0.a,g.to,g.m1,{c:1,pk:1}),L(g.to,g.b,g.m2,{c:1,pk:1}))});
  /* choice can swap a stop (e.g. 不浮潛: Silfra → Þingvellir) */
  const cO=raw.choice&&(!raw.choice.onlyView||viewId(raw)===raw.choice.onlyView)&&raw.choice.opts.find(x=>ids.includes("c:"+x.id)),rk=(cO&&cO.rk)||{},rkf=k=>rk[k]||k;
  if(cO&&cO.rk)legs=legs.map(l=>({...l,a:rkf(l.a),b:rkf(l.b),c:(rk[l.a]||rk[l.b])?1:l.c}));
  if(cO&&cO.legs)legs=cO.legs.map(l=>({...l}));
  
  /* optional stop already on the base route: dropped from the map unless picked */
  (raw.opt||[]).forEach(o=>{if(!o.off||!o.k||ids.includes(o.id))return;const i=legs.findIndex(l=>l.b===o.k),j=legs.findIndex(l=>l.a===o.k);if(i<0||j!==i+1)return;
    const a=legs[i].a,b=legs[j].b;legs.splice(i,2,L(a,b,legs[i].m+legs[j].m,{c:1,via:legs[j].via}))});
  if(!ids.length)return {...d,legs};
  const ins=(k,o)=>{if(!pts[k]||legs.some(l=>l.a===k||l.b===k))return;let bi=-1,bc=1e9;legs.forEach((l,i)=>{if(l.hide||!pts[l.a]||!pts[l.b])return;const c=kmB(l.a,k)+kmB(k,l.b)-kmB(l.a,l.b);if(c<bc){bc=c;bi=i}});if(bi<0)return;
    const l=legs[bi];legs.splice(bi,1,L(l.a,k,estM(l.a,k),{c:1,pk:1}),L(k,l.b,estM(k,l.b),{c:1,pk:1,via:l.via}))};
  (raw.opt||[]).forEach(o=>{if(!ids.includes(o.id)||o.off)return;if(o.vw&&!o.vw.includes(viewId(raw)))return;const g=o.leg;
    if(g){const ga=rkf(g.a),gb=rkf(g.b),i=legs.findIndex(l=>l.a===ga&&l.b===gb);if(i>=0){const l=legs[i];legs.splice(i,1,L(ga,g.to,g.m1,{c:1,pk:1,via:g.via1}),L(g.to,gb,g.m2,{c:1,pk:1,via:g.nov?undefined:l.via}));return}}
    if(o.k)ins(o.k,o)});
  if(raw.rec){const sel=raw.rec.filter(o=>o.k&&pts[o.k]&&ids.includes(o.id)).sort((a,b)=>a.ord-b.ord).map(o=>o.k);
    if(sel.length){const ch=["rvk",...sel,"rvk"];legs=ch.slice(1).map((k,i)=>L(ch[i],k,estM(ch[i],k,1),{pk:1,city:1}));extra.bus=1}}
  if(raw.wpick&&ids.includes("c:nowhale")){const wOn=w=>ids.includes("w:"+w.id);const M=raw.wpick.filter(w=>w.at==="m"&&wOn(w)).map(w=>w.id).filter(k=>pts[k]),Hn=raw.wpick.some(w=>w.at==="h"&&wOn(w));
    const gP=ids.includes("goda");const ch=!Hn?["akur",...(gP?["goda"]:[]),...M,"hver"]:["husa",...M,"hver"];
    if(ch){/* 不觀鯨：replace the whale-day legs from the first stop to Hverir (keep the legs before it and the Hverir→Mývatn leg) */
      const a0=legs.findIndex(l=>l.a===ch[0]),hv=legs.findIndex(l=>l.a==="hver");
      const pre=(a0>=0?legs.slice(0,a0):[]).map(l=>({...l,c2:1})),post=hv>=0?legs.slice(hv):[];
      const mid=ch.slice(1).map((k,i)=>L(ch[i],k,(ch[i]==="akur"&&k==="goda")?40:estM(ch[i],k),{c2:1}));
      legs=[...pre,...mid,...post]}}
  return {...d,legs,...extra};
}
const OLEG={5:[],
  6:[],
  12:[{rx:/^推薦：哈爾格林姆/,a:"rvk",b:"fuelk",to:"hallg",m1:10,m2:45},{rx:/^二選一（推薦）：Perlan/,a:"rvk",b:"fuelk",to:"perlan",m1:10,m2:45},{rx:/^二選一（推薦）：Tjörnin/,a:"rvk",b:"fuelk",to:"tjor",m1:10,m2:45}]};
const R=day0=>legAdj(day0,R1(day0));
const R1=day0=>{const d=R0(day0),x=day0.v?((scen==="ok"&&viewOpt(day0))||day0.v[scen]):viewOpt(day0),firmPl=x&&x.plan?x.plan:(day0.real?day0.real.plan:day0.plan),toldPl=x&&x.plan?x.plan:day0.plan;
  const fi=depI(firmPl),ti=depI(toldPl);if(fi<0||ti<0)return d;const firm=firmPl[fi][0],told=toT(Math.min(toM(toldPl[ti][0]),toM(firm)-30));
  if(REAL)return {...d,firmT:firm,toldT:told};const di=depI(d.plan);if(di<0)return d;const t2=day0.told&&!x?day0.told:told;const plan=d.plan.map((r,i)=>i===di?[t2,...r.slice(1)]:r);return {...d,plan}};

/* 用語：導航時間＝Google Maps 原始預計車程；行程預算＝導航時間加合理緩衝；停留時間＝喺景點／活動逗留嘅時間（唔包車程）。
   行程預算全站只用呢一條公式（按路段類型）：短途／市區（20 分鐘或以下）＋25%（最少 5）＋泊車 5；公路＋10%＋泊車 5；山路／山口再 +10；碎石路段再 +10；進位到 5 分鐘 */
const BUFK={GRAV:["kolu","vest","fjall","ytri","grjo","stud"],MTK:["seyd","gufu","hvera","raufar","viti","leir"],MT:/山口|Fjarðarheiði|Hellisheiði|Þrengsli|Öxi|Holtavörðuheiði|Möðrudal/,
  kind(k,txt,m){k=k||"";txt=String(txt||"");return {c:m<=20,g:this.GRAV.includes(k)||/碎石/.test(txt),mt:this.MTK.includes(k)||this.MT.test(txt)}},
  buf(m,t){let b=t.c?m+Math.max(5,Math.round(m*.25))+5:m+Math.round(m*.1)+5;if(t.mt)b+=10;if(t.g)b+=10;return Math.ceil(b/5)*5}};
const buf=(m,k,txt)=>BUFK.buf(m,BUFK.kind(k,txt,m));
/* 管理者版／真實版：「導航時間／行程預算」全站一個設定（舊「實際車程／預留時間」已合併）；公開版照舊用行程預算 */
let drv=REAL?(store.get("iceland-drvbuf")==="1"?"buf":"raw"):"buf";const dT=(m,k)=>drv==="raw"?m:buf(m,k);
/* 每日總車程（唯一計算）：公眾版用行程預算；真實版／管理者版跟「導航時間／行程預算」設定。時間表、總覽、今日頁、地圖路線卡共用 */
const drvTot=day=>Math.round((day&&day.legs||[]).filter(l=>!l.c2&&!l.walk&&!l.ride).reduce((a,l)=>a+dT(l.m||0,l.b),0));
const fmt=m=>m<60?`${m}分鐘`:(m%60?`${Math.floor(m/60)}小時${m%60}分鐘`:`${m/60}小時`);
const short=fmt;
const NS="http://www.w3.org/2000/svg", svg=$("map");
const el=(t,a,txt,par=svg)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;par.appendChild(e);return e};
/* interactive map: pan / pinch / wheel zoom, labels and pills keep a constant on-screen size */
const OFF={r:[0,0,"start"],l:[0,0,"end"],t:[0,0,"middle"],b:[0,0,"middle"]};
const FULL={x:0,y:10,w:1000,h:690};
let VB={...FULL},PD={},PRINT=false;
const dotc=k=>pts[k][3]==="stay"?"var(--stay)":"var(--spot)";
const lblEn=n=>{const x=n.replace(/（.*?）/g,"");const found=[];let rest=x;for(const [c,e] of ENN){if(rest.includes(c)&&!n.includes(e)){found.push([x.indexOf(c),e]);rest=rest.split(c).join("")}}return found.sort((p,q)=>p[0]-q[0]).map(f=>f[1]).join(" · ")};
/* hand-drawn style illustrations for the map stations (32×32) and food badges (20×20) */
const GR='<path d="M2 27.5H30" stroke="#93a993" stroke-width="1.4" stroke-linecap="round"/>';
const ICONS={
 volcano:'<path d="M4 26L12 12Q16 10 20 12L28 26Z" fill="#b89b84" stroke="#6b5a4c" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 12Q16 14 20 12" fill="none" stroke="#6b5a4c" stroke-width="1.2"/><path d="M13 8q-2-2 0-4q2-1 3 1q2-2 4 0q1 2-1 3" fill="#e2ddd5" stroke="#8a847b" stroke-width="1"/><path d="M14 19l3-3M18 22l2-2" stroke="#8e7563" stroke-width="1"/>'+GR,
 lagoon:'<ellipse cx="16" cy="22" rx="12" ry="5" fill="#a8cbc8" stroke="#5f8682" stroke-width="1.2"/><path d="M9 21q3-1.5 6 0t6 0" stroke="#eef6f4" stroke-width="1.2" fill="none"/><path d="M11 15q-2-3 0-5q2-2 0-5M16 14q-2-3 0-5q2-2 0-5M21 15q-2-3 0-5q2-2 0-5" stroke="#9aa7a5" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
 peak:'<path d="M5 25L15 7Q16 6 17 7L27 25Z" fill="#93a993" stroke="#55665a" stroke-width="1.2" stroke-linejoin="round"/><path d="M14 9.5L16 7L18 9.5Q16 10.6 14 9.5Z" fill="#f4f1ea"/><path d="M11 18Q16 15 21 18" stroke="#55665a" stroke-width="1" fill="none"/><path d="M3 21h5l1 6H2z" fill="#bcd3d8" stroke="#6f8f96" stroke-width="1"/>'+GR,
 canyon:'<path d="M3 27V12L10 10L13 27Z" fill="#c2a98d" stroke="#6b5a4c" stroke-width="1.2" stroke-linejoin="round"/><path d="M29 27V14L22 11L19 27Z" fill="#b39b80" stroke="#6b5a4c" stroke-width="1.2" stroke-linejoin="round"/><path d="M13 11h6l-1 16h-4z" fill="#bcd3d8" stroke="#6f8f96" stroke-width="1"/><path d="M15 13v12M17 13v12" stroke="#eef5f6" stroke-width="1"/>',
 whale:'<path d="M4 18Q6 10 16 11Q24 12 25 17L29 13Q30 17 27 20Q29 23 29 25L25 21Q21 25 12 24Q5 23 4 18Z" fill="#8798ad" stroke="#4e5d70" stroke-width="1.2" stroke-linejoin="round"/><path d="M7 20Q14 23 22 20" stroke="#e3e9f0" stroke-width="1.2" fill="none"/><circle cx="9" cy="16" r="1" fill="#2f3a46"/><path d="M12 9q-1-3-3-4M12 9q1-3 3-4" stroke="#8fb3c6" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M2 28.5q3-2 6 0t6 0t6 0t6 0t6 0" stroke="#8fb3c6" stroke-width="1.2" fill="none"/>',
 falls:'<path d="M2 9H30V13H2Z" fill="#a99a8a" stroke="#62574d" stroke-width="1.2"/><path d="M4 13H28L27 24H5Z" fill="#c8d8dc" stroke="#6f8f96" stroke-width="1"/><path d="M8 14v9M12 14v9M16 14v9M20 14v9M24 14v9" stroke="#f0f6f7" stroke-width="1.1"/><path d="M3 27q3-3 6 0q3-3 6 0q3-3 6 0q3-3 6 0" fill="#e6edef" stroke="#9fb4ba" stroke-width="1"/>',
 lighthouse:'<path d="M13 26L14.5 10H17.5L19 26Z" fill="#f2ece2" stroke="#6b5f55" stroke-width="1.2" stroke-linejoin="round"/><path d="M13.7 21H18.3L18 17.5H14Z" fill="#c58f78"/><rect x="14" y="7" width="4" height="3" fill="#e9c97f" stroke="#6b5f55" stroke-width="1"/><path d="M13.5 7L16 4.5L18.5 7Z" fill="#c58f78" stroke="#6b5f55" stroke-width="1"/><path d="M19.5 8L26 6M19.5 9.5L26 11M12.5 8L6 6M12.5 9.5L6 11" stroke="#d9b56c" stroke-width="1.2" stroke-linecap="round"/><path d="M5 27.5Q16 24 27 27.5" stroke="#8a8f86" stroke-width="1.4" fill="none"/>',
 iceberg:'<path d="M6 20L10 11L14 14L18 7L25 20Z" fill="#eef4f6" stroke="#6f8f96" stroke-width="1.2" stroke-linejoin="round"/><path d="M14 14L16 20M18 7L19 20" stroke="#b9d0d8" stroke-width="1"/><path d="M2 21H30" stroke="#8fb3c6" stroke-width="1.3"/><path d="M7 25Q16 28 25 25Q16 23.5 7 25Z" fill="#c9a27a" stroke="#6b5a4c" stroke-width="1"/><path d="M10 28.5L22 22" stroke="#6b5a4c" stroke-width="1.2"/><circle cx="16" cy="22.8" r="1.4" fill="#b5735f"/>',
 glacier:'<path d="M2 26L9 14L13 18L19 9L30 26Z" fill="#e8f0f2" stroke="#6f8f96" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 22l2-3M18 23l1-4M22 21l2-2" stroke="#9fc0cc" stroke-width="1.2"/><path d="M24 6L26 14" stroke="#6b5a4c" stroke-width="1.4" stroke-linecap="round"/><path d="M22 6.5Q24.5 5 27 6" stroke="#6b5a4c" stroke-width="1.6" fill="none" stroke-linecap="round"/>'+GR,
 stacks:'<path d="M8 24V12L10 9L12 12V24Z" fill="#6f6a66" stroke="#45413e" stroke-width="1"/><path d="M14 24V8L16.5 4L19 8V24Z" fill="#7a7470" stroke="#45413e" stroke-width="1"/><path d="M21 24V15L23 12L25 15V24Z" fill="#6f6a66" stroke="#45413e" stroke-width="1"/><path d="M2 25q3-2 6 0t6 0t6 0t6 0t6 0" stroke="#8fb3c6" stroke-width="1.3" fill="none"/><path d="M3 28.5H29" stroke="#55514d" stroke-width="2" stroke-linecap="round"/>',
 horse:'<path d="M7 16Q3 18 4 23" stroke="#5e4636" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M10 20L9 27M13 21L13 27M18 21L19 27M21 19L22 27" stroke="#5e4636" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="15" cy="17" rx="8" ry="4.5" fill="#b08a6e" stroke="#5e4636" stroke-width="1.2"/><path d="M21 15L25 8Q27 7 28 9L27 11L24 12L22 17Z" fill="#b08a6e" stroke="#5e4636" stroke-width="1.2" stroke-linejoin="round"/><path d="M22 13Q23 9 25 7.5" stroke="#5e4636" stroke-width="1.8" fill="none" stroke-linecap="round"/>'+GR,
 geyser:'<path d="M14 26Q13 16 15 7Q16 5 17 7Q19 16 18 26Z" fill="#cfe0e4" stroke="#6f8f96" stroke-width="1"/><path d="M9 10q-2-3 1-4q2-3 5-1q3-2 5 1q3 1 1 4" fill="#eef2f2" stroke="#9fb4ba" stroke-width="1"/><ellipse cx="16" cy="26.5" rx="11" ry="2.5" fill="#c9bfae" stroke="#6b5f55" stroke-width="1"/>',
 turf:'<path d="M3 26V17L8.5 11L14 17V26Z" fill="#e9e1d2" stroke="#6b5a4c" stroke-width="1.1" stroke-linejoin="round"/><path d="M2 17.5L8.5 10.5L15 17.5" fill="none" stroke="#7f9a6e" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M14 26V15L20.5 9L27 15V26Z" fill="#e9e1d2" stroke="#6b5a4c" stroke-width="1.1" stroke-linejoin="round"/><path d="M13 15.5L20.5 8.5L28 15.5" fill="none" stroke="#8faa92" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><rect x="7" y="20" width="3" height="6" fill="#a8876f"/><rect x="19" y="19" width="3" height="7" fill="#a8876f"/><path d="M2 27.5H30" stroke="#93a993" stroke-width="1.4" stroke-linecap="round"/>',
 cup:'<path d="M7 13H23V20Q23 26 15 26Q7 26 7 20Z" fill="#d9c3a5" stroke="#6b5a4c" stroke-width="1.2" stroke-linejoin="round"/><path d="M23 15Q28 15 28 18.5Q28 22 23 22" fill="none" stroke="#6b5a4c" stroke-width="1.4"/><path d="M11 10q-1.5-2.5 0-5M15 10q-1.5-2.5 0-5M19 10q-1.5-2.5 0-5" stroke="#a8a29a" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M5 27.5H27" stroke="#93a993" stroke-width="1.4" stroke-linecap="round"/>',
 church:'<path d="M14 26V8L16 4L18 8V26Z" fill="#e7e1d6" stroke="#6b6359" stroke-width="1.1" stroke-linejoin="round"/><path d="M14 13H12V17H10V20.5H8V26H14Z" fill="#ddd5c8" stroke="#6b6359" stroke-width="1" stroke-linejoin="round"/><path d="M18 13H20V17H22V20.5H24V26H18Z" fill="#ddd5c8" stroke="#6b6359" stroke-width="1" stroke-linejoin="round"/><path d="M16 9.5v3" stroke="#6b6359" stroke-width="1"/>'+GR
};
const FOODI={
 fish:'<path d="M3 10Q8 4 14 10Q8 16 3 10Z" fill="#e0a98a" stroke="#8a5a45" stroke-width="1"/><path d="M14 10L18 6.5V13.5Z" fill="#e0a98a" stroke="#8a5a45" stroke-width="1" stroke-linejoin="round"/><circle cx="6" cy="9.3" r=".8" fill="#4a2f25"/>',
 soup:'<path d="M7 8q-1-2 0-4M10 8q-1-2 0-4M13 8q-1-2 0-4" stroke="#a8a29a" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M3 10H17Q16 16 10 16Q4 16 3 10Z" fill="#e6c79c" stroke="#8a6a45" stroke-width="1"/>',
 pizza:'<path d="M3 5Q10 2 17 5L10 18Z" fill="#edc77e" stroke="#8a6a45" stroke-width="1" stroke-linejoin="round"/><circle cx="9" cy="7.5" r="1.2" fill="#c0634f"/><circle cx="12" cy="10" r="1.1" fill="#c0634f"/>',
 burger:'<path d="M3 9Q10 2 17 9Z" fill="#d9a46b" stroke="#7a5536" stroke-width="1"/><path d="M3 10H17" stroke="#93a993" stroke-width="1.6"/><rect x="3" y="11" width="14" height="2.6" rx="1.2" fill="#7a5040"/><path d="M3 14.5H17Q16 17 10 17Q4 17 3 14.5Z" fill="#d9a46b" stroke="#7a5536" stroke-width="1"/>',
 lobster:'<path d="M8.5 7Q5 5 4 3M11.5 7Q15 5 16 3" stroke="#7a4636" stroke-width="1.2" fill="none" stroke-linecap="round"/><circle cx="4" cy="3" r="1.6" fill="#d08a72" stroke="#7a4636" stroke-width=".8"/><circle cx="16" cy="3" r="1.6" fill="#d08a72" stroke="#7a4636" stroke-width=".8"/><path d="M10 6Q13 9 12 14Q10 17 8 14Q7 9 10 6Z" fill="#d08a72" stroke="#7a4636" stroke-width="1"/><path d="M8 16L10 18.5L12 16" fill="#d08a72" stroke="#7a4636" stroke-width=".8"/>',
 tomato:'<circle cx="10" cy="11.5" r="6" fill="#d77a66" stroke="#8a4636" stroke-width="1"/><path d="M7 6Q10 8 13 6Q10 4.5 7 6Z" fill="#93a993" stroke="#55665a" stroke-width=".8"/>',
 hotdog:'<path d="M2 11Q10 17 18 11Q18 15 10 16Q2 15 2 11Z" fill="#dcb07a" stroke="#7a5536" stroke-width="1"/><path d="M3 10.5Q10 13.5 17 10.5" stroke="#b56a50" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M5 10.8q1.5-1 3 0t3 0t3 0" stroke="#e8c45a" stroke-width=".9" fill="none"/>',
 sandwich:'<path d="M3 15L17 15L10 4Z" fill="#ead7b0" stroke="#8a6a45" stroke-width="1" stroke-linejoin="round"/><path d="M4.2 13H15.8" stroke="#93a993" stroke-width="1.4"/>'
};
const FOODN={fish:"海鮮",soup:"湯",pizza:"薄餅",burger:"漢堡",lobster:"龍蝦",tomato:"番茄湯",hotdog:"熱狗",sandwich:"自備午餐"};
/* one illustrated station per day; dx/dy = where the badge sits, in screen pixels from the spot */
const ST=[{d:1,k:"hvamm",ic:"lagoon",food:"fish",name:"Hvammsvík 溫泉",en:"Hvammsvík Hot Springs",dx:-52,dy:-24},
 {d:2,k:"kirk",ic:"peak",food:"soup",name:"草帽山",en:"Kirkjufell",dx:-6,dy:-58},
 {d:3,k:"kolu",ic:"falls",food:"burger",name:"巨人峽谷",en:"Kolugljúfur",dx:-14,dy:-58},
 {d:4,k:"goda",ic:"falls",food:"fish",name:"眾神瀑布",en:"Goðafoss",dx:-30,dy:-52},
 {d:5,k:"seyd",ic:"church",food:"lobster",name:"藍色教堂",en:"Seyðisfjörður",dx:34,dy:-52},
 {d:6,k:"jok",ic:"iceberg",food:"soup",name:"冰河湖",en:"Jökulsárlón",dx:22,dy:-56},
 {d:8,k:"hofsk",ic:"turf",food:"sandwich",name:"草皮教堂",en:"Hofskirkja",dx:-30,dy:50},
 {d:7,k:"skaf",ic:"glacier",food:"sandwich",name:"冰川攀冰",en:"Skaftafell",dx:-24,dy:-58},
 {d:9,k:"reyn",ic:"stacks",food:"burger",name:"黑沙灘",en:"Reynisfjara",dx:20,dy:-62},
 {d:10,k:"geys",ic:"geyser",food:"tomato",name:"間歇泉",en:"Geysir",dx:6,dy:-58},
 {d:10,k:"skyl",ic:"lagoon",food:"cup",name:"Sky Lagoon",en:"",dx:46,dy:34},
 {d:12,k:"rvk",ic:"church",food:"hotdog",name:"雷克雅維克",en:"Reykjavík",dx:-60,dy:-60}
];
if(PRIV.ST&&!ST.some(x=>x.d===0))ST.unshift(...PRIV.ST);
/* Morandi day colours: sage → grey-teal → periwinkle → mauve → dusty rose → terracotta */
const DCS=["#3f6f85","#3f6f85"];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("")};
const colAt=t=>{t=Math.max(0,Math.min(1,t));const s=t*(DCS.length-1),i=Math.min(DCS.length-2,Math.floor(s));return mix(DCS[i],DCS[i+1],s-i)};
const dayCol=d=>colAt(d/12);


const pathOf=a=>"M"+a.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join("L")+"Z";
const GLAC=[[-16.75,64.42,1.2,.27],[-20.15,64.66,.36,.12],[-18.85,64.82,.3,.11],[-19.1,63.66,.3,.08],[-19.62,63.63,.12,.04],[-15.3,64.7,.2,.06]];
const WAVES=[[-23.7,63.5],[-17.4,63.25],[-13.5,64.55],[-14.9,66.45],[-19.6,66.6],[-24.3,65.55],[-22.4,66.25],[-21.2,63.6]];
/* real road shapes from the free OSRM router (OpenStreetMap data, no key); each leg fetched once, kept on this device */
const decPoly=e=>{const out=[];let i=0,la=0,ln=0;while(i<e.length){for(const k of [0,1]){let b,sh=0,r=0;do{b=e.charCodeAt(i++)-63;r|=(b&31)<<sh;sh+=5}while(b>=32);const d=r&1?~(r>>1):r>>1;if(k)ln+=d;else la+=d}out.push({lat:la/1e5,lng:ln/1e5})}return out};
const VIAC={"Mosfellsbær":[-21.700,64.167],"Fáskrúðsfjörður":[-14.010,64.931],"Djúpalónssandur":[-23.900,64.753],"Flúðir":[-20.311,64.135],"博爾加內斯":[-21.920,64.540],"Hjá Góðu Fólki（午餐）":[-22.74126,64.84925],"Sky Lagoon":[-21.955,64.116]};
const OVRK=new Set();
const rtKey=l=>"iceland-osrm1-"+[l.a,...(l.via||[]).filter(v=>VIAC[v]),l.b].join(">")+(OVRK.size&&[l.a,l.b].some(k=>OVRK.has(k))?"@"+[l.a,l.b].filter(k=>OVRK.has(k)).map(k=>pts[k][1]+","+pts[k][2]).join("|"):"");
const RTC={};let rtQ=[],rtBusy=false,rtFail=0,rtRedraw=null;
function rtCached(l){const k=rtKey(l);if(RTC[k])return RTC[k];let c=null;try{c=localStorage.getItem(k)}catch(e){}return c?(RTC[k]=decPoly(c)):null}
function rtWant(l,prio){if(rtFail>=3||rtCached(l)||!pts[l.a]||!pts[l.b])return;const k=rtKey(l);if(rtQ.some(x=>x.k===k)){if(prio)rtQ=[rtQ.find(x=>x.k===k),...rtQ.filter(x=>x.k!==k)];return}
  const it={k,l};if(prio)rtQ.unshift(it);else rtQ.push(it);rtRun()}
function rtFetch(l){const c=[[pts[l.a][1],pts[l.a][2]],...(l.via||[]).filter(v=>VIAC[v]).map(v=>VIAC[v]),[pts[l.b][1],pts[l.b][2]]].map(([x,y])=>`${x.toFixed(5)},${y.toFixed(5)}`).join(";");
  return fetch(`https://router.project-osrm.org/route/v1/driving/${c}?overview=full&geometries=polyline`).then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.json()})
    .then(j=>{const g=j.routes&&j.routes[0]&&j.routes[0].geometry;if(!g)throw new Error("no route");try{localStorage.setItem(rtKey(l),g)}catch(e){}RTC[rtKey(l)]=decPoly(g);return RTC[rtKey(l)]})}
function rtRun(){if(rtBusy||!rtQ.length)return;rtBusy=true;const {l}=rtQ.shift();
  rtFetch(l).then(()=>{rtFail=0;clearTimeout(rtRedraw);rtRedraw=setTimeout(()=>{if(EDITING==null&&!PRINT){drawMap();dim();}},900)})
    .catch(()=>{rtFail++}).finally(()=>{rtBusy=false;setTimeout(rtRun,350)})}
const rtPts=l=>{const r=rtCached(l);if(!r)return null;const step=Math.max(1,Math.floor(r.length/160)),o=[];for(let i=0;i<r.length;i+=step)o.push(P(r[i].lng,r[i].lat));const e=r[r.length-1];o.push(P(e.lng,e.lat));return o};
const OKC=()=>getComputedStyle(document.documentElement).getPropertyValue("--ok").trim()||"#4f7d5c";

/* ===== 地形底圖：AWS Terrain Tiles（Mapzen terrarium，免 API key）→ 在瀏覽器計山影、高度色、海岸線和等高線；計一次就存在這部機 ===== */
const TERR_KEY="iceland-terrain-v1";let TERR=null,TERR_BUSY=false;
try{const v=JSON.parse(localStorage.getItem(TERR_KEY)||"null");if(v&&v.img&&v.coast)TERR=v}catch(e){}
/* d3 只喺第一次計地形時先載入（本機 d3c.js；載入唔到先用 CDN） */
const addJS=u=>new Promise((res,rej)=>{const sc=document.createElement("script");sc.src=u;sc.onload=res;sc.onerror=rej;document.head.appendChild(sc)});
const loadD3=()=>window.d3&&d3.contours?Promise.resolve():addJS("d3c.js?v=1").then(()=>{if(!(window.d3&&d3.contours))throw 0}).catch(()=>addJS("https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js"));
async function terrBuild(){if(TERR||TERR_BUSY||PRINT)return;TERR_BUSY=true;
  try{const z=7,n=2**z,lx=lon=>Math.floor((lon+180)/360*n),ly=lat=>{const r=lat*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n)};
    const x0=lx(-24.8),x1=lx(-13.0),y0=ly(66.8),y1=ly(63.1),W=(x1-x0+1)*256,H=(y1-y0+1)*256;
    const cv=document.createElement("canvas");cv.width=W;cv.height=H;const cx=cv.getContext("2d",{willReadFrequently:true});
    const one=(x,y)=>new Promise((res,rej)=>{const im=new Image();im.crossOrigin="anonymous";im.onload=()=>{cx.drawImage(im,(x-x0)*256,(y-y0)*256);res()};im.onerror=rej;im.src=`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`});
    const jobs=[];for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)jobs.push(one(x,y));await Promise.all(jobs);await loadD3();
    const px=cx.getImageData(0,0,W,H).data,E=new Float32Array(W*H);for(let i=0;i<W*H;i++)E[i]=px[i*4]*256+px[i*4+1]+px[i*4+2]/256-32768;
    /* 高度色（暖米白 → 灰綠 → 冰川白）× 柔和山影 */
    const HY=[[0,[241,236,224]],[150,[234,232,216]],[450,[219,225,207]],[800,[205,214,198]],[1050,[222,229,226]],[1250,[240,245,247]]];
    const tint=e=>{if(e<=HY[0][0])return HY[0][1];for(let i=1;i<HY.length;i++)if(e<=HY[i][0]){const [a,A]=HY[i-1],[b,B]=HY[i],t=(e-a)/(b-a);return A.map((v,j)=>v+(B[j]-v)*t)}return HY[HY.length-1][1]};
    const out=cx.createImageData(W,H),o=out.data,mpp=40075016*Math.cos(65*Math.PI/180)/(256*n),zf=2.2,az=315*Math.PI/180,al=50*Math.PI/180;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,e=E[i],xl=E[y*W+Math.max(0,x-1)],xr=E[y*W+Math.min(W-1,x+1)],yu=E[Math.max(0,y-1)*W+x],yd=E[Math.min(H-1,y+1)*W+x];
      const dzdx=(Math.max(0,xr)-Math.max(0,xl))/(2*mpp)*zf,dzdy=(Math.max(0,yd)-Math.max(0,yu))/(2*mpp)*zf,sl=Math.atan(Math.hypot(dzdx,dzdy)),as=Math.atan2(dzdy,-dzdx);
      let sh=Math.sin(al)*Math.cos(sl)+Math.cos(al)*Math.sin(sl)*Math.cos(az-as);sh=Math.max(0,Math.min(1,sh));const f=.7+.38*sh,c=tint(e);
      o[i*4]=Math.min(255,c[0]*f);o[i*4+1]=Math.min(255,c[1]*f);o[i*4+2]=Math.min(255,c[2]*f);o[i*4+3]=255}
    cx.putImageData(out,0,0);const img=cv.toDataURL("image/jpeg",.84);
    const tu=WU/n,X0=x0*tu-MX0,Y0=y0*tu-MY0;
    const ring2d=(rings,sc,minPts,tol)=>rings.map(poly=>poly.map(ring=>{if(ring.length<minPts)return "";let s="",lx2=1e9,ly2=1e9,m=0;ring.forEach(([gx,gy])=>{const X=X0+gx*sc,Y=Y0+gy*sc;if(m&&Math.abs(X-lx2)+Math.abs(Y-ly2)<tol)return;s+=(m?"L":"M")+X.toFixed(1)+","+Y.toFixed(1);lx2=X;ly2=Y;m++});return m>2?s+"Z":""}).join("")).join("");
    const cst=d3.contours().size([W,H]).thresholds([0.5])(Array.from(E,v=>v>0.5?1:0));
    const coast=ring2d(cst[0].coordinates,tu/256,8,.5);
    const ds=2,w2=W/ds|0,h2=H/ds|0,V=new Float64Array(w2*h2);for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){let a=0;for(let j=0;j<ds;j++)for(let i2=0;i2<ds;i2++)a+=E[(y*ds+j)*W+x*ds+i2];V[y*w2+x]=a/(ds*ds)}
    const th=[];for(let t=200;t<=2000;t+=200)th.push(t);
    const c=d3.contours().size([w2,h2]).thresholds(th)(V).map(k=>({v:k.value,d:ring2d(k.coordinates,tu/256*ds,6,1.1)})).filter(k=>k.d);
    TERR={img,x:X0,y:Y0,w:(x1-x0+1)*tu,h:(y1-y0+1)*tu,coast,c};
    try{localStorage.setItem(TERR_KEY,JSON.stringify(TERR))}catch(e){}
    drawMap();dim()}
  catch(e){}finally{TERR_BUSY=false}}
function drawMap(){
  svg.textContent="";
  const D=days.map(R),ptDays={};
  D.forEach(day=>day.legs.forEach(l=>[l.a,l.b].forEach(k=>(ptDays[k]=ptDays[k]||new Set()).add(day.d))));
  const dd=k=>[...(ptDays[k]||[])].join(" ");PD=ptDays;
  el("rect",{x:-3000,y:-3000,width:7000,height:7000,fill:"var(--sea)"});
  const defs=el("defs",{});
  defs.innerHTML=`<filter id="tilef" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.22"/><feComponentTransfer><feFuncR type="linear" slope="0.82" intercept="0.17"/><feFuncG type="linear" slope="0.82" intercept="0.17"/><feFuncB type="linear" slope="0.8" intercept="0.2"/></feComponentTransfer></filter><pattern id="paper" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M2 4l3-1M10 12l3-1M13 3l2 1M4 14l2-1M8 7l1.5 .5" stroke="#8f9a8f" stroke-width=".6" opacity=".35" fill="none"/></pattern>`+Object.entries(ICONS).map(([k,v])=>`<symbol id="ic-${k}" viewBox="0 0 32 32">${v}</symbol>`).join("")+Object.entries(FOODI).map(([k,v])=>`<symbol id="fd-${k}" viewBox="0 0 20 20">${v}</symbol>`).join("");
  if(0)WAVES.forEach(([lon,lat])=>{const [x,y]=P(lon,lat);el("path",{d:`M${x-12},${y}q3,-3 6,0t6,0t6,0t6,0`,fill:"none",stroke:"var(--coast)","stroke-width":1.1,opacity:.6,"stroke-linecap":"round","vector-effect":"non-scaling-stroke"})});
  const cp=coast.map(c=>P(...c)),c1=TERR&&TERR.coast?TERR.coast:pathOf(cp),c2=c1;
  el("path",{d:c1,fill:"none",stroke:"var(--coast)","stroke-width":9,opacity:.16,"stroke-linejoin":"round","vector-effect":"non-scaling-stroke"});
  el("path",{d:c1,fill:"var(--land)","fill-rule":"evenodd"});
  if(TERR){el("clipPath",{id:"landclip"},null,defs).innerHTML=`<path d="${c1}" fill-rule="evenodd"/>`;
    el("image",{href:TERR.img,x:TERR.x,y:TERR.y,width:TERR.w,height:TERR.h,preserveAspectRatio:"none","clip-path":"url(#landclip)",class:"terr"});
    const cg=el("g",{"clip-path":"url(#landclip)",class:"contours",fill:"none","stroke-linejoin":"round"});
    TERR.c.forEach(c=>el("path",{d:c.d,class:c.v%1000===0?"ci":"cm","vector-effect":"non-scaling-stroke"},null,cg))}
  else{GLAC.forEach(([lon,lat,rx,ry],i)=>{const ring=[];for(let a=0;a<24;a++){const t=a/24*Math.PI*2;ring.push(P(lon+Math.cos(t)*rx,lat+Math.sin(t)*ry))}
    el("path",{d:pathOf(ring),fill:"var(--ice)",stroke:"none",opacity:.9})});setTimeout(terrBuild,600)}
  el("path",{d:c1,fill:"none",stroke:"var(--coast)","stroke-width":1.1,"stroke-linejoin":"round","vector-effect":"non-scaling-stroke"});
  TILEG=el("g",{class:"tiles",filter:"url(#tilef)"});TILEKEY="";
  
  const pills=[],TOPL=[];
  D.forEach(day=>day.legs.forEach((g,j,arr)=>{
    if(g.ride&&day.d<0)return;   /* 徒步團巴士：不畫虛線 */
    const [x1,y1]=P(pts[g.a][1],pts[g.a][2]),[x2,y2]=P(pts[g.b][1],pts[g.b][2]),id=`lg${day.d}_${j}`,n=arr.length;
    const lg=el("linearGradient",{id,gradientUnits:"userSpaceOnUse",x1,y1,x2,y2},null,defs);
    el("stop",{offset:0,"stop-color":colAt((day.d+j/n)/13)},null,lg);el("stop",{offset:1,"stop-color":colAt((day.d+(j+1)/n)/13)},null,lg);
    const nd=g.walk||g.ride,rp=nd?null:rtPts(g);if(!rp&&!nd)rtWant(g,sel===day.d);
    const shp=rp?{tag:"path",a:{d:"M"+rp.map(q=>q[0].toFixed(1)+","+q[1].toFixed(1)).join("L"),fill:"none","stroke-linejoin":"round"}}:{tag:"line",a:{x1,y1,x2,y2}};
    const olEl=el(shp.tag,{...shp.a,stroke:"#ffffff","stroke-width":7.5,"stroke-linecap":"round",opacity:.95,"vector-effect":"non-scaling-stroke","data-day":day.d});
    const clEl=el(shp.tag,{...shp.a,stroke:g.walk?"var(--chg)":g.c2||g.pk?OKC():`url(#${id})`,"stroke-width":g.c2?3:g.pk?6:3.6,"stroke-linecap":"round","stroke-dasharray":g.walk?"none":g.c2?"2 5":g.ride||day.bus||day.d===12?"6 5":"none","vector-effect":"non-scaling-stroke","data-day":day.d});
    if(g.pk||g.c2)TOPL.push(olEl,clEl);
    const mid=rp?rp[Math.floor(rp.length/2)]:[(x1+x2)/2,(y1+y2)/2];
    if(g.walk)pills.push([mid[0],mid[1],"徒步 "+g.walk+" km",day.d]);else if(!g.ride&&(g.m>=30||(g.pk&&g.m>=20))&&!g.hide&&!g.city)pills.push([mid[0],mid[1],short(dT(g.m,g.b)),day.d]);
  }));
  const PK=d=>DT&&typeof RECP!=="undefined"?(RECP[d]||[]):[];
  const pickDot=(k,d)=>{if(!pts[k])return;const [name,lon,lat]=pts[k],[x,y]=P(lon,lat);
    const c=el("circle",{cx:x,cy:y,class:"pt opt picked","data-r":8.5,fill:OKC(),stroke:"#fff","stroke-width":2.5,"vector-effect":"non-scaling-stroke","data-days":String(d),"data-key":k});
    el("title",{},name+"（已選）",c);PD[k]=PD[k]||new Set([d]);
    const sd={lavash:"t",nauth:"b",skutu:"l",dimmu:"l"}[k]||"r";
    el("text",{class:"lbl pk","data-x":x,"data-y":y,"data-side":sd,"data-fs":12.5,"text-anchor":OFF[sd][2],"font-weight":700,fill:OKC(),"paint-order":"stroke",stroke:"var(--land)","stroke-linejoin":"round","font-family":"var(--sans)","data-days":String(d),"data-key":k},"✓ "+name.split(" ")[0])};
  days.forEach(day=>(day.opt||[]).forEach(o=>{if(!o.k)return;if(PK(day.d).includes(o.id)){pickDot(o.k,day.d);return}if(o.early)return;/* 早起行程未加入：地圖不顯示 */const [name,lon,lat]=pts[o.k],[x,y]=P(lon,lat);
    const c=el("circle",{cx:x,cy:y,class:"pt opt","data-r":5.5,fill:"var(--card)",stroke:"var(--meal)","stroke-width":2,"stroke-dasharray":"2 2","vector-effect":"non-scaling-stroke","data-days":String(day.d),"data-key":o.k});
    el("title",{},name+"（可選）",c);PD[o.k]=PD[o.k]||new Set([day.d])}));
  days.forEach(day=>{const ids=PK(day.d);if(!ids.length)return;
    (day.rec||[]).filter(o=>o.k&&ids.includes(o.id)).forEach(o=>pickDot(o.k,day.d));
    if(day.wpick&&ids.includes("c:nowhale"))day.wpick.filter(w=>ids.includes("w:"+w.id)).forEach(w=>pickDot(w.id,day.d))});
  for(const k in pts){
    if(!ptDays[k])continue;
    const [name,lon,lat,type,side,,iside]=pts[k],[x,y]=P(lon,lat),stay=type==="stay";
    el("circle",{cx:x,cy:y,class:"pt"+(stay?" stay":""),"data-r":stay?7:4.6,fill:dotc(k),stroke:"var(--land)","stroke-width":stay?2:1.4,"vector-effect":"non-scaling-stroke","data-days":dd(k),"data-key":k});
    const sd=side||iside;if(!sd)continue;
    const lt=el("text",{class:"lbl"+(stay?" stay":"")+(side?"":" dense"),"data-x":x,"data-y":y,"data-side":sd,"data-fs":stay?14:12.5,"text-anchor":OFF[sd][2],"font-weight":stay?700:500,fill:stay?"var(--stay)":"var(--fg)","paint-order":"stroke",stroke:"var(--land)","stroke-linejoin":"round","font-family":"var(--sans)","data-days":dd(k),"data-key":k},null);
    const nb=String(name).replace(/（.*?）/g,""),both=/[\u4e00-\u9fff]/.test(nb)&&/[A-Za-zÁÉÍÓÚÝÞÆÖáéíóúýþæöð]{3,}/.test(nb),en=both?"":lblEn(name),zh=lblZh(name);if(both)el("tspan",{},addEn(name),lt);else if(zh){el("tspan",{},name,lt);lt.dataset.en=1;el("tspan",{class:"en","font-weight":400},zh,lt)}else if(en){el("tspan",{},en,lt);lt.dataset.en=1;el("tspan",{class:"en","font-weight":400},name,lt)}else el("tspan",{},addEn(name),lt);
  }
  D.forEach(day=>{const sq=stopsOf(day).filter(k=>!k.startsWith("via:"));sq.forEach((k,i)=>{if(!pts[k]||(i===sq.length-1&&k===sq[0]&&i>0))return;const [x,y]=P(pts[k][1],pts[k][2]);
    const g=el("g",{class:"numb","data-nd":day.d,"data-x":x,"data-y":y});el("circle",{fill:dayCol(day.d),stroke:"#fff","stroke-width":1.5,"vector-effect":"non-scaling-stroke"},null,g);el("text",{"text-anchor":"middle",fill:"#fff","font-weight":700,"font-family":"var(--sans)"},String(i+1),g)})});
  const drawMeal=(d,m,n,lon,lat,q)=>{const [x,y]=P(lon,lat);
    const g=el("g",{class:"meal","data-md":d,"data-x":x,"data-y":y,style:"cursor:pointer"});el("title",{},`${m}餐：${addEn(n)}（按開 Google Maps）`,g);
    el("circle",{fill:MEALC,stroke:"#fff","stroke-width":1.6,"vector-effect":"non-scaling-stroke"},null,g);el("text",{"text-anchor":"middle",fill:"#fff","font-weight":700,"font-family":"var(--sans)"},m,g);
    el("text",{class:"mln","text-anchor":"start",fill:"#a36d00","font-weight":600,"paint-order":"stroke",stroke:"var(--land)","stroke-linejoin":"round","font-family":"var(--sans)"},addEn(n),g);
    g.addEventListener("click",ev=>{ev.stopPropagation();window.open(mealUrl(q),"_blank","noopener")})};
  MEALS.forEach(([d,m,n,lon,lat,q,id])=>{if(!days.some(x=>x.d===d)||!mealOn(d,m,n,id))return;drawMeal(d,m,n,lon,lat,q)});
  /* 揀咗唔同餐廳：有座標就喺地圖顯示揀咗嗰間（導航跟揀餐廳嘅導航） */
  {const ML1={早餐:"早",早午餐:"午",午餐:"午",晚餐:"晚"};Object.keys(MO).forEach(k=>{const d=+k;if(!days.some(x=>x.d===d))return;const seen=new Set();
    Object.keys(MO[k]).forEach(ml=>{try{const c=mselGet(d,ml);if(c==="")return;const o=MO[k][ml].o.find(x=>oid(x)===c),R=o&&REST[o.r];if(!R||!R.ll||!ML1[ml]||seen.has(o.r))return;
      if(MEALS.some(x=>x[0]===d&&x[6]===o.r&&mealOn(d,x[1],x[2],x[6])))return;seen.add(o.r);drawMeal(d,ML1[ml],R.n,R.ll[0],R.ll[1],o.q||R.q)}catch(e){}})})}
  [...CITY,...(DT?CITYDT:[])].forEach(([n,lon,lat])=>{const [x,y]=P(lon,lat);el("circle",{cx:x,cy:y,class:"pt city","data-r":3,fill:"var(--fg)",stroke:"var(--land)","stroke-width":1,"vector-effect":"non-scaling-stroke"});
    el("text",{class:"ctl","data-x":x,"data-y":y,fill:"var(--fg)","font-weight":600,"paint-order":"stroke",stroke:"var(--land)","stroke-linejoin":"round","font-family":"var(--sans)"},n)});
  pills.forEach(([x,y,t,d])=>{const g=el("g",{class:"pill","data-day":d,"data-x":x,"data-y":y,"data-n":[...t].reduce((n,c)=>n+(/[\u3400-\u9fff]/.test(c)?1.7:1),0)});
    el("rect",{rx:9,fill:"var(--pill)",stroke:dayCol(d),"stroke-width":1.4,"vector-effect":"non-scaling-stroke"},null,g);
    el("text",{"text-anchor":"middle","font-weight":500,fill:"var(--pill-fg)","font-family":"var(--sans)"},t,g);});
  ST.forEach(st=>{if(st.d===0&&!days.some(x=>x.d===0))return;const [x,y]=st.k?P(pts[st.k][1],pts[st.k][2]):P(st.lon,st.lat),c=dayCol(st.d);
    const g=el("g",{class:"st","data-day":st.d,"data-st":st.d,"data-x":x,"data-y":y,"data-dx":st.dx,"data-dy":st.dy,style:"cursor:pointer"});
    el("title",{},`D${st.d} ${st.en?st.en+" ":""}${st.name}・${FOODN[st.food]}`,g);
    el("line",{class:"sl",stroke:c,"stroke-width":1.3,"stroke-dasharray":"3 2.5","vector-effect":"non-scaling-stroke"},null,g);
    el("circle",{class:"sp",fill:c,stroke:"var(--land)","stroke-width":1.2,"vector-effect":"non-scaling-stroke"},null,g);
    el("circle",{class:"sb",fill:c,stroke:"#ffffff","stroke-width":2.6,"vector-effect":"non-scaling-stroke"},null,g);
    el("use",{class:"si",href:`#ic-${st.ic}`,style:"filter:brightness(0) invert(1)"},null,g).setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",`#ic-${st.ic}`);
    el("rect",{class:"sc",fill:"#ffffff",stroke:c,"stroke-width":1.2,"vector-effect":"non-scaling-stroke"},null,g);el("text",{class:"sct","text-anchor":"middle",fill:c,"font-weight":700,"font-family":"var(--sans)"},`D${st.d}`,g);
    el("circle",{class:"sf",fill:"#ffffff",stroke:c,"stroke-width":1.8,"vector-effect":"non-scaling-stroke"},null,g);
    el("use",{class:"sfi",href:`#fd-${st.food}`},null,g).setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",`#fd-${st.food}`);
    el("text",{class:"sn","text-anchor":"middle",fill:"var(--fg)","font-weight":700,"paint-order":"stroke",stroke:"var(--land)","stroke-linejoin":"round","font-family":"var(--sans)"},st.name,g);
    if(st.en)el("text",{class:"se","text-anchor":"middle",fill:"var(--muted)","paint-order":"stroke",stroke:"var(--land)","stroke-linejoin":"round","font-family":"var(--sans)"},st.en,g);
  });
  TOPL.forEach(e=>svg.appendChild(e));
  renderPickRoute(D);
  applyVB();
}
/* 已選可選行程路線列表（手繪地圖下面） */
function renderPickRoute(D){
  const box=$("pickroute");if(!box)return;
  const rows=[];
  D.forEach(day=>day.legs.forEach(g=>{if(!g.pk||g.hide)return;
    rows.push(`<li><b>${dLab(day.d)}</b> ${pts[g.a][0]} → ${pts[g.b][0]}<span class="prt">${short(dT(g.m,g.b))}</span></li>`)}));
  if(!rows.length){box.hidden=true;box.innerHTML="";return}
  box.hidden=false;
  box.innerHTML=`<h3>已選行程路線</h3><ol>${rows.join("")}</ol>`;
}
/* OpenStreetMap tiles softened to a light basemap (© OpenStreetMap contributors); the drawn coastline underneath shows when offline */
let TILEG=null,TILEKEY="",tileRaf=0;const TILES_ON=true;
function drawTiles(){tileRaf=0;if(!TILEG||!TILES_ON||PRINT)return;
  const cw=svg.clientWidth||1000,dpr=Math.min(2,window.devicePixelRatio||1),z=Math.max(4,Math.min(17,Math.round(Math.log2(WU*cw*dpr/(256*VB.w))))),n=2**z,tu=WU/n;
  const x0=Math.floor((VB.x+MX0)/tu),x1=Math.floor((VB.x+VB.w+MX0)/tu),y0=Math.max(0,Math.floor((VB.y+MY0)/tu)),y1=Math.min(n-1,Math.floor((VB.y+VB.h+MY0)/tu));
  const dk=document.documentElement.dataset.theme==="dark"||(document.documentElement.dataset.theme!=="light"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);
  if(z<9){if(TILEKEY){TILEG.replaceChildren();TILEKEY=""}return}
  const key=[z,x0,x1,y0,y1,dk].join(",");if(key===TILEKEY)return;TILEKEY=key;if((x1-x0+1)*(y1-y0+1)>120)return;
  const f=document.createDocumentFragment(),NS="http://www.w3.org/2000/svg";
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const im=document.createElementNS(NS,"image");
    im.setAttribute("href",`https://tile.openstreetmap.org/${z}/${((x%n)+n)%n}/${y}.png`);
    im.setAttribute("x",x*tu-MX0);im.setAttribute("y",y*tu-MY0);im.setAttribute("width",tu+.02);im.setAttribute("height",tu+.02);im.setAttribute("preserveAspectRatio","none");
    im.addEventListener("error",()=>im.remove());f.appendChild(im)}
  TILEG.replaceChildren(f)}
function applyVB(){try{svg.classList.toggle("farzoom",(svg.clientWidth||600)/VB.w<1.0)}catch(e){}
  svg.setAttribute("viewBox",`${VB.x} ${VB.y} ${VB.w} ${VB.h}`);if(!tileRaf)tileRaf=(window.requestAnimationFrame||(f=>setTimeout(f,16)))(drawTiles);
  const cw=svg.clientWidth||1000,k=PRINT?1:VB.w/cw,inDay=e=>sel!==ALL&&(e.dataset.days||e.dataset.day||"").split(" ").includes(String(sel));
  svg.querySelectorAll("circle.pt").forEach(c=>c.setAttribute("r",+c.dataset.r*k));
  svg.querySelectorAll("text.lbl").forEach(t=>{
    const fs=+t.dataset.fs,sd=t.dataset.side,gap=t.classList.contains("stay")?11:9;
    const dx={r:gap,l:-gap,t:0,b:0}[sd],dy={r:fs*.35,l:fs*.35,t:-gap,b:gap+fs*.8}[sd];
    t.setAttribute("font-size",fs*k);t.setAttribute("stroke-width",3.5*k);
    const two=t.dataset.en,lx=+t.dataset.x+dx*k,ly=+t.dataset.y+dy*k-(two&&sd==="t"?fs*.95*k:0)-(two&&(sd==="r"||sd==="l")?fs*.45*k:0);t.setAttribute("x",lx);t.setAttribute("y",ly);
    if(two){const [a1,a2]=t.children;a1.setAttribute("x",lx);a2.setAttribute("x",lx);a2.setAttribute("dy",fs*1.0*k);a2.setAttribute("font-size",fs*.78*k)}
    const stay=t.classList.contains("stay"),dense=t.classList.contains("dense");
    const show=sel===ALL?(stay?k<1.3:(!dense&&k<0.75)||k<0.5):(inDay(t)||(stay&&k<1.6));
    const stHide=sel!==ALL&&ST.some(x=>x.d===sel&&x.k===t.dataset.key);
    t.style.display=show&&!stHide?"":"none";});
  svg.querySelectorAll("g.numb").forEach(g=>{const on=sel!==ALL&&+g.dataset.nd===sel;g.style.display=on?"":"none";if(!on)return;const x=+g.dataset.x-9*k,y=+g.dataset.y-9*k;
    g.firstChild.setAttribute("cx",x);g.firstChild.setAttribute("cy",y);g.firstChild.setAttribute("r",7.5*k);g.lastChild.setAttribute("x",x);g.lastChild.setAttribute("y",y+3.4*k);g.lastChild.setAttribute("font-size",9.5*k)});
  svg.querySelectorAll("g.meal").forEach(g=>{const on=sel!==ALL&&+g.dataset.md===sel;g.style.display=on?"":"none";if(!on)return;const x=+g.dataset.x+10*k,y=+g.dataset.y+10*k,[c,t,lb]=g.children[1]?[g.querySelector("circle"),g.querySelectorAll("text")[0],g.querySelectorAll("text")[1]]:[];
    c.setAttribute("cx",x);c.setAttribute("cy",y);c.setAttribute("r",8*k);t.setAttribute("x",x);t.setAttribute("y",y+3.6*k);t.setAttribute("font-size",10*k);
    lb.setAttribute("x",x+11*k);lb.setAttribute("y",y+4*k);lb.setAttribute("font-size",10.5*k);lb.setAttribute("stroke-width",3*k)});
  svg.querySelectorAll("circle.city").forEach(c=>c.style.display=k<0.12?"":"none");
  svg.querySelectorAll("text.ctl").forEach(t=>{const on=k<0.12;t.style.display=on?"":"none";if(!on)return;t.setAttribute("x",+t.dataset.x+6*k);t.setAttribute("y",+t.dataset.y+4*k);t.setAttribute("font-size",11*k);t.setAttribute("stroke-width",3*k)});
  svg.querySelectorAll("g.pill").forEach(g=>{const x=+g.dataset.x,y=+g.dataset.y,n=+g.dataset.n,w=(n*7.4+12)*k,h=20*k;
    const r=g.firstChild,tx=g.lastChild;r.setAttribute("x",x-w/2);r.setAttribute("y",y-h/2);r.setAttribute("width",w);r.setAttribute("height",h);
    tx.setAttribute("x",x);tx.setAttribute("y",y+4.5*k);tx.setAttribute("font-size",12.5*k);
    g.style.display=(sel===ALL?k<0.8:inDay(g))?"":"none";});
  const A=(e,o)=>{for(const n in o)e.setAttribute(n,o[n])};
  const ss=sel===ALL?Math.min(1,Math.max(.66,cw/760)):1;
  svg.querySelectorAll("g.st").forEach(g=>{const kk=k*ss,x=+g.dataset.x,y=+g.dataset.y,cx=x+g.dataset.dx*kk*.7,cy=y+g.dataset.dy*kk*.7,R=11*kk,q=c=>g.querySelector(c);{const k=kk;
    A(q(".sl"),{x1:x,y1:y,x2:cx,y2:cy});A(q(".sp"),{cx:x,cy:y,r:3.2*k});A(q(".sb"),{cx,cy,r:R});A(q(".si"),{x:cx-14*k,y:cy-14*k,width:28*k,height:28*k});
    A(q(".sc"),{x:cx-R-6*k,y:cy-R-3*k,width:22*k,height:13*k,rx:6.5*k});A(q(".sct"),{x:cx,y:cy+3.4*k,"font-size":9.5*k});
    A(q(".sf"),{cx:cx+R*.78,cy:cy+R*.72,r:9.5*k});A(q(".sfi"),{x:cx+R*.78-6.5*k,y:cy+R*.72-6.5*k,width:13*k,height:13*k});
    const own=sel===ALL||+g.dataset.st===sel,sn=q(".sn"),se=q(".se");
    A(sn,{x:cx,y:cy+R+12*k,"font-size":11*k,"stroke-width":3.5*k});sn.style.display=own?"":"none";
    if(se){A(se,{x:cx,y:cy+R+24*k,"font-size":9*k,"stroke-width":3*k});se.style.display=own?"":"none"}}});
}
function aspect(){const r=svg.getBoundingClientRect();return r.width&&r.height?r.height/r.width:FULL.h/FULL.w}
function fit(b){const a=aspect();let w=Math.max(b.w,b.h/a,120),h=w*a;VB={x:b.x+b.w/2-w/2,y:b.y+b.h/2-h/2,w,h};applyVB()}
function zoomDay(d){
  if(d===ALL){fit(FULL);return}if(RMODE==="all"){fit({x:FULL.x-10,y:FULL.y-10,w:FULL.w+60,h:FULL.h+10});return}
  const day0=days.find(x=>x.d===d),ks=new Set();R(day0).legs.forEach(l=>{ks.add(l.a);ks.add(l.b)});
  if(DT&&typeof RECP!=="undefined"){const ids=RECP[d]||[];(day0.opt||[]).filter(o=>o.k&&ids.includes(o.id)).forEach(o=>ks.add(o.k));(day0.rec||[]).filter(o=>o.k&&ids.includes(o.id)&&pts[o.k]).forEach(o=>ks.add(o.k));
    if(day0.wpick&&ids.includes("c:nowhale"))day0.wpick.filter(w=>ids.includes("w:"+w.id)).forEach(w=>ks.add(w.id));if(!ks.size&&day0.rec)ks.add("rvk")}
  if(!ks.size){fit(FULL);return}
  const xy=[...ks].map(k=>P(pts[k][1],pts[k][2])),xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),pad=Math.min(60,Math.max(22,Math.max(x1-x0,y1-y0)*.5));
  const px=pad+55;fit({x:x0-px,y:y0-pad-30,w:x1-x0+px*2,h:y1-y0+pad*2+30+20});
}
function zoomAt(f,cx,cy){const r=svg.getBoundingClientRect(),ux=VB.x+(cx-r.left)/r.width*VB.w,uy=VB.y+(cy-r.top)/r.height*VB.h;
  const w=Math.min(Math.max(VB.w*f,10),1600),h=w*VB.h/VB.w;VB={x:ux-(ux-VB.x)*w/VB.w,y:uy-(uy-VB.y)*h/VB.h,w,h};applyVB()}
(function(){
  const ptrs=new Map();let moved=0,last=null,pinch=null;
  svg.addEventListener("pointerdown",e=>{svg.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;
    if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)}}});
  svg.addEventListener("pointermove",e=>{if(!ptrs.has(e.pointerId))return;const p=ptrs.get(e.pointerId),dx=e.clientX-p.x,dy=e.clientY-p.y;
    ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved+=Math.abs(dx)+Math.abs(dy);
    if(ptrs.size===1){const r=svg.getBoundingClientRect();VB.x-=dx/r.width*VB.w;VB.y-=dy/r.height*VB.h;applyVB()}
    else if(ptrs.size===2&&pinch){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(d>0){zoomAt(pinch.d/d,(a.x+b.x)/2,(a.y+b.y)/2);pinch.d=d}}});
  const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;
    if(e.type==="pointerup"&&moved<8&&ptrs.size===0){const t=document.elementFromPoint(e.clientX,e.clientY),st=t&&t.closest&&t.closest("[data-st]"),h=t&&t.closest&&t.closest("[data-key]");if(st){select(+st.dataset.st,false);return}if(h)showPop(h.dataset.key)}};
  svg.addEventListener("pointerup",up);svg.addEventListener("pointercancel",up);
  svg.addEventListener("wheel",e=>{e.preventDefault();zoomAt(e.deltaY>0?1.15:1/1.15,e.clientX,e.clientY)},{passive:false});
  svg.addEventListener("keydown",e=>{if(e.key==="+"||e.key==="=")zoomAt(.8,...ctr());else if(e.key==="-")zoomAt(1.25,...ctr())});
  window.addEventListener("resize",()=>zoomDay(sel));
})();
function ctr(){const r=svg.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
function showPop(k){
  const p=SP[k],ds=[...(PD[k]||[])].sort((a,b)=>a-b),name=pts[k][0].replace(/（.*）/,"");
  $("pop").innerHTML=`<div class="poph"><b>${p?p.t:name}</b><button type="button" class="popx" aria-label="關閉">×</button></div>${ds.length?`<div class="popd">${ds.map(d=>`<span>${dLab(d)}</span>`).join("")}</div>`:""}${p?`<p>${p.d}</p>${p.park?`<p class="ppark"><b>停車：</b>${p.park}</p>`:""}`:""}<div class="popb"><a class="btn" href="https://www.google.com/maps/search/?api=1&query=${enc(Q[k]||(pts[k]?pts[k][2]+","+pts[k][1]:name))}" target="_blank" rel="noopener">導航去這裡</a>${parkUrl(k)?`<a class="btn ghostb" href="${parkUrl(k)}" target="_blank" rel="noopener">導航去停車場</a>`:""}${ds.map(d=>`<button type="button" class="btn ghostb" data-pd="${d}" data-pk="${k}">${dLab(d)} 行程</button>`).join("")}</div>`;
  $("pop").hidden=false;
}

/* Google Maps directions, sunrise/sunset, moon */
const Q=DATA.Q;
const enc=s=>encodeURIComponent(/^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/.test(String(s))?s:s+", Iceland");
const VQ=DATA.VQ;
const vq=v=>v in VQ?VQ[v]:String(v).replace(/[（(][^）)]*[）)]/g,"").trim()||null;
const dir=(stops,mode)=>{const o=stops[0],d=stops[stops.length-1],w=stops.slice(1,-1);
  return `https://www.google.com/maps/search/?api=1&query=${enc(d)}`};
const stopsOf=day=>{const lg=day.legs.filter(l=>!l.c2);if(!lg.length)return[];const s=[lg[0].a];lg.forEach(l=>{(l.via||[]).forEach(v=>s.push("via:"+v));s.push(l.b)});return s};
const legUrl=l=>dir([qn(l.a),...(l.via||[]).map(vq).filter(Boolean),qn(l.b)],l.city?"transit":"");
const dayUrl=day=>{let s=stopsOf(day);
  /* 加入咗早起行程（例如 D3 Stykkishólmur）：全日導航先去早起景點再返出發點 */
  try{const eo=(day.opt||[]).find(x=>x.early&&x.k&&pts[x.k]);if(eo&&s.length&&(RECP[day.d]||[]).includes(eo.id)){const o=s[0],r=s.filter((k,i)=>i===0||k!==eo.k);s=[o,eo.k,o,...r.slice(1)]}}catch(e){}
  return s.length?dir(s.map(k=>k.startsWith("via:")?vq(k.slice(4)):qn(k)).filter(Boolean)):null};
const Rd=Math.PI/180;
function sunAt(Nd,lat,lon,rise,zen){const lh=lon/15,t=Nd+((rise?6:18)-lh)/24,M=0.9856*t-3.289;
  const Lg=(M+1.916*Math.sin(M*Rd)+0.020*Math.sin(2*M*Rd)+282.634+360)%360;
  let RA=(Math.atan(0.91764*Math.tan(Lg*Rd))/Rd+360)%360;RA=(RA+(Math.floor(Lg/90)-Math.floor(RA/90))*90)/15;
  const sd=0.39782*Math.sin(Lg*Rd),cd=Math.cos(Math.asin(sd));
  const ch=(Math.cos((zen||90.833)*Rd)-sd*Math.sin(lat*Rd))/(cd*Math.cos(lat*Rd));if(zen&&Math.abs(ch)>1)return null;
  let H=Math.acos(ch)/Rd;if(rise)H=360-H;H/=15;
  const UT=(((H+RA-0.06571*t-6.622-lh)%24)+24)%24;let h=Math.floor(UT),m=Math.round((UT-h)*60);if(m===60){h++;m=0}
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`}

/* aurora chance estimate from moonlight and city light; not a forecast */

function LIC(n){const P={car:'<path d="M5 16v-5l2-5h10l2 5v5zM5 16v2M19 16v2"/><path d="M8 13h.01M16 13h.01"/>',bus:'<rect x="5" y="4" width="14" height="13" rx="2"/><path d="M5 11h14M8 20v-3M16 20v-3"/>',walk:'<circle cx="13" cy="4.5" r="1.5"/><path d="M11 21l2-6-2-3 1-4 3 3 3 1M10 9l-2 4"/>',home:'<path d="M4 11l8-6 8 6v9H4z"/><path d="M10 20v-5h4v5"/>',rise:'<path d="M3 19h18M7 19a5 5 0 0 1 10 0M12 4v6M9 7l3-3 3 3"/>',set:'<path d="M3 19h18M7 19a5 5 0 0 1 10 0M12 4v6M9 7l3 3 3-3"/>',aur:'<path d="M3 17c3-8 6-10 9-10s6 2 9 10"/><path d="M6 17c2-5 4-6.5 6-6.5s4 1.5 6 6.5"/><path d="M12 3v1M5 6l.7.7M19 6l-.7.7"/>',phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',wx:'<path d="M8 6.5a3.5 3.5 0 0 1 6.3-1.2M6 4.5 5 3.5M10 2.5V1.5"/><path d="M7 19h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1.5A3.3 3.3 0 0 0 7 19z"/>',road:'<path d="M9 3 5 21M15 3l4 18M12 4v3M12 11v3M12 18v2"/>',warn:'<path d="M12 4 2.5 20h19z"/><path d="M12 10v4.5M12 17.5h.01"/>'};return `<svg class="lic" viewBox="0 0 24 24" aria-hidden="true">${P[n]||""}</svg>`}
const sunKey={"-5":"rvk","-4":"rvk","-3":"rvk","-2":"rvk","-1":"rvk",0:"rvk",1:"rvk",2:"midh",3:"akur",4:"myv",5:"egil",6:"hofn",7:"hjok",8:"vik",9:"self",10:"rvk",11:"rvk",12:"rvk"};
/* 極光加強（A 時間軸光暈＋B 極光資訊）：改成 false 就全部還原 */
const AURFX=true;
const AUR={
  /* 天文黑暗：太陽低於地平線 18°（天頂角 108°）；冰島全年 UTC+0 = Atlantic/Reykjavik */
  dark(Nd,lat,lon){const ds=sunAt(Nd,lat,lon,0,108),dw=sunAt(Nd,lat,lon,1,108),nw=sunAt(Nd+1,lat,lon,1,108);return {ds,dw,nw}},
  /* 時間軸條：日出 16%、日落 84%（跟現有漸變），其他時間按比例 */
  bar(Nd,lat,lon){if(!AURFX)return `<div class="sunbar"></div>`;
    try{const m=x=>+x.slice(0,2)*60+ +x.slice(3),r=m(sunAt(Nd,lat,lon,1)),st=m(sunAt(Nd,lat,lon,0)),d=AUR.dark(Nd,lat,lon);let g="";
      let h="";if(d.dw){const w=m(d.dw)/r*16;if(w>0.5){g+=`<i class="aurg" style="left:0;width:${w.toFixed(1)}%"></i>`;h+=`<i class="aurh" style="left:0;width:${(w+4).toFixed(1)}%"></i>`}}
      if(d.ds){const x=m(d.ds),l=x<st?100:84+(x-st)/(1440-st)*16;if(l<99.5){g+=`<i class="aurg aurr" style="left:${l.toFixed(1)}%;right:0"></i>`;h+=`<i class="aurh" style="left:${Math.max(0,l-4).toFixed(1)}%;right:0"></i>`}}
      return g?`<div class="aurw" data-d="${Nd-254}" aria-hidden="true">${h}<div class="sunbar aurfx">${g}</div></div>`:`<div class="sunbar"></div>`}catch(e){return `<div class="sunbar"></div>`}},
  /* 極光資訊（預設收起）：計算資料和即時預報分開標示 */
  info(d,Nd,lat,lon,name){if(!AURFX)return "";try{const k=AUR.dark(Nd,lat,lon),diff=(Date.parse(new Date(Date.UTC(2027,8,11+d)).toISOString().slice(0,10))-nowIS())/864e5;
      const dk=k.ds&&k.nw?`${k.ds<"12:00"?"翌日 ":""}${k.ds} – 翌日 ${k.nw}`:"今晚沒有天文黑暗";
      const cw=diff>15?"出發前 16 日內才有預報":diff<-1?"日子已過，沒有預報":"載入中…",kw=diff>3?"3 日內才有預報":diff<-1?"日子已過，沒有預報":"載入中…";
      return `<details class="aurx noen" data-d="${d}"><summary>${LIC("aur")}極光資訊</summary><dl>
<div><dt>今晚天文黑暗<em class="aurt">計算</em></dt><dd class="tnum">${dk}</dd></div>
<div><dt>雲量（天文黑暗時段）<em class="aurt aurp">預報</em></dt><dd data-aur="c">${cw}</dd></div>
<div><dt>極光活動 Kp<em class="aurt aurp">預報</em></dt><dd data-aur="k">${kw}</dd></div></dl>
<p>冰島時間・${DOCX.esc(String(name||"").replace(/（.*?）/g,"").trim())}。黑暗時段是計算值；雲量、Kp 是預報，會變。只有「今晚值得留意」時，日照條才會在天文黑暗時段出現淡綠光暈；不保證見到極光。</p></details>`}catch(e){return ""}},
  /* C：今晚提示（只在旅程期間）；同時考慮天文黑暗、雲量和 Kp；任何資料缺少就只顯示天文黑暗 */
  lvl(c,k,dk){if(!dk)return 0;if(c!=null&&c>=60)return 2;if(c==null||k==null)return 0;return k>=2?3:1},
  status(box,c,k,dk,d){const L=AUR.lvl(c,k,dk),W=["🔭 預測資料不足","🌙 極光活動偏低","☁️ 雲量較多","🌌 今晚值得留意"][L],cls=["al","al","al","ah"][L];
    const sm=[k!=null?`Kp ${Math.round(k*10)/10}`:"",c!=null?`雲量 ${c}%`:"",dk?`天文黑暗 ${dk}`:""].filter(Boolean).join(" · ");
    box.innerHTML=`<b class="${cls}">${W}</b><small>${sm}${sm?" · ":""}不保證見到極光</small>`;box.hidden=false;
    document.querySelectorAll(`.aurw[data-d="${d}"]`).forEach(x=>x.classList.toggle("on",L===3))},
  /* 由 TODAY.aur() 已拿到的數據填入（不會多 call API） */
  fill(d,c,k){if(!AURFX)return;document.querySelectorAll(`.aurx[data-d="${d}"]`).forEach(b=>{const C=b.querySelector('[data-aur="c"]'),K=b.querySelector('[data-aur="k"]');
    if(C&&C.textContent==="載入中…")C.textContent=c!=null?`平均 ${c}%`:"暫時拿不到";if(K&&K.textContent==="載入中…")K.textContent=k!=null?`最高 ${Math.round(k*10)/10}`:"暫時拿不到"})}
};

/* spotlight: t title, d intro, w cautions */
const SP=DATA.SP(REAL);
/* 徒步（Laugavegur）各站簡介：今日重點撳景點用 */
Object.entries({lmlg:"Laugavegur 徒步起點，海拔約 600 米。四周是彩色流紋岩山和黑曜石熔岩原，營地旁有天然溫泉可以浸泡。",
  hrafn:"全程最高點，約 1,100 米。路上有黑曜石碎片和冒煙的地熱孔，山坡長年有積雪；天氣變化快，大霧時要跟著路標走。",
  alft:"湖邊營地，山屋面向 Álftavatn 湖和綠色山丘。由高地下到這裡，景色由火山荒漠變成苔蘚和草地。",
  emst:"黑沙荒原中間的營地，附近有 Markarfljót 峽谷，可以順路走到峽谷邊看看。",
  thor:"Laugavegur 終點，海拔約 200 米。被三座冰川包圍的山谷，有樺樹林和冰河，是冰島最綠的高地之一。"}).forEach(([k,d])=>{if(!SP[k])SP[k]={t:pts[k]?String(pts[k][0]).replace(/（.*?）/g,"").trim():k,d};else if(!SP[k].d)SP[k].d=d});
/* which timetable rows a spot attaches to */
const SPKW=DATA.SPKW;
const NAVQ={dett:"https://maps.app.goo.gl/oNYhVgamqSEoWtSW8"};/* 黛提瀑布西岸停車場（862 柏油路，避開東岸 864 石路） */
const qn=k=>NAVQ[k]||Q[k]||(UPTS[k]?`${UPTS[k][2]},${UPTS[k][1]}`:null)||(pts[k]?`${pts[k][2]},${pts[k][1]}`:null)||k;
const PQ=DATA.PQ;
const parkUrl=k=>PQ[k]?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PQ[k]+", Iceland")}`:"";
/* toilets: "有" = there is one at the spot; otherwise the nearest option */
const WC={"grab": "沒有；博爾加內斯 Borgarnes 吃午餐時去", "glaum": "有（博物館，入場用）", "klaus": "鎮上油站或咖啡店", "bl": "有（入場後更衣室）", "hvamm": "有（入場後更衣室）", "graik": "有（店內，幫襯）", "icemem": "沒有；用附近咖啡店", "hall": "附近咖啡店或餐廳（幫襯）", "nauth": "有（更衣室，入場用）", "volc": "有（集合點小屋）", "ytri": "不肯定；最近較穩妥是 Vegamót 餐廳油站（54 號公路）", "budir": "沒有公廁；Hótel Búðir（幫襯）", "djup": "有（停車場洗手間）", "ingj": "沒有；最近是 Hellissandur 或 Ólafsvík 鎮", "kirk": "不肯定；最近較穩妥是格倫達菲厄澤 Grundarfjörður 鎮上油站（約 5 分鐘）", "borg": "有（餐廳，幫襯）", "stykk": "教堂沒有；鎮上港口一帶咖啡店或油站", "kolu": "沒有；最近是 1 號公路 Víðigerði 油站", "husa": "有（港口賞鯨公司售票處）", "geosea": "有（入場後）", "leir": "有（Krafla 停車場洗手間）", "goda": "有（Fosshóll 一帶，收費或幫襯）", "hver": "有（停車場，收費）", "dett": "有（西岸停車場）", "gufu": "沒有；藍色教堂所在的 Seyðisfjörður 鎮上用", "fask": "有（餐廳，幫襯）", "egg": "雕塑旁沒有；Djúpivogur 鎮上咖啡店或油站", "hvaln": "沒有；上一個是 Djúpivogur，下一個是赫本 Höfn（約 45 分鐘）", "petra": "有（博物館內）", "seyd": "鎮上咖啡店或油站", "vest": "有（Viking Café，入場費已包）", "jok": "有（停車場，可能收費）", "diam": "沒有；用對面冰河湖 Jökulsárlón 停車場", "fjall": "有（Frost 咖啡店旁）", "hof": "沒有固定公廁；最近是斯卡夫塔山 Skaftafell 遊客中心", "skaf": "有（遊客中心）", "svart": "步道沒有；出發前在遊客中心去", "eld": "沒有；最近是 Kirkjubæjarklaustur 油站", "fjad": "有（停車場，曾經有人遇到關閉）", "reyn": "有（Black Sand 餐廳旁，停車費已包）", "dyr": "有（停車場，收費約 200 ISK）", "solh": "有（停車場，可能收費）", "skog": "有（停車場旁，可能收費）", "skal": "有（馬場，參加者用）", "selj": "有（停車場，收費）", "gull": "有（上層遊客中心）", "geys": "有（Geysir Center 對面）", "silf": "有（P5 停車場）", "thing": "有（P1 遊客中心）", "skyl": "有（入場後）", "costco": "有（店內）"};
if(REAL)for(const k in WC)if(SP[k])SP[k].wc=WC[k];
/* sunrise outings (private version only): k = point used for the sunrise time */
const SUNRISE=DATA.SUNRISE;

const SPF=DATA.SPF;
const spDetail=k=>{const p=SP[k],pu=parkUrl(k);return `<div class="spd"><div class="spt">${p.t}</div><p>${p.d}${ieB("sp",k,"d",p.d)}</p><dl>${SPF.filter(([f])=>p[f]).map(([f,l])=>`<dt>${l}</dt><dd>${p[f]}${typeof p[f]==="string"?ieB("sp",k,f,p[f]):""}${f==="park"&&pu?` <a class="plink navpill" href="${pu}" target="_blank" rel="noopener">停車場</a>`:""}</dd>`).join("")}${p.w&&p.w.length?`<dt>注意事項</dt><dd><ul>${p.w.map(x=>`<li>${x}</li>`).join("")}</ul></dd>`:""}</dl>${p.map?`<a class="plink" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.map)}" target="_blank" rel="noopener">Google Maps ↗</a>`:""}</div>`};

let TIPS=[
 ["駕駛",[
  ["租車折扣", "epiciceland.net 列出的租車折扣：Lava 7%（代碼 EPICICELAND，可與 Lava 其他折扣疊加）、Europcar 10%（EPICICELAND）、Isak 4×4 11%（epiciceland）、Geysir 5%（EPICICELAND）；Go、Blue 用網頁連結自動套用。條款以租車公司為準，要出發前再核實。"],
   ["時間原則","每日出發時間以當日時間表為準，請準時；所有車程要在日落前完成，日落後不開車；晚餐在住處自己煮或去步行可到的餐廳。"],
  ["頭燈","任何時間都要開車頭燈，日頭都要；取車時確認是否自動開。"],
  ["測速相機","1 號公路有固定和流動測速相機。超速罰款由約 2 萬到 8 萬多 ISK，租車公司再收約 3,000–6,000 ISK 手續費，可能回國後才扣卡；即時繳交通常有約兩成半折扣。"],
  ["喝酒","血液酒精上限只是 0.02%，一罐啤酒都可能超標；開車那天一滴都不要喝，換人駕駛。"],
  ["交通規則","離開道路駕駛違法，罰款很重；一般速限是柏油路 90、碎石路 80、市區 50 公里；單線橋讓先到的車；路上常有羊；不要在路中停車拍照。"],
  ["加油","東部和北部油站較少，剩半缸就加；很多油站是自助的，要用有 PIN 碼的信用卡。無人油站入油前會先冷結信用卡一筆預授權，幾日後先退回，用額度夠的卡。"],
  ["兩部車","每部車都要有能開車的人，約好會合點；有些路段沒有電話訊號。"],
  ["不行碎石路","全程已避開碎石路；跟住每日路線行，不要跟導航抄捷徑，特別是 54 號公路 Skógarströnd、59、715、711、939 Öxi 和所有 F 字頭山路。景點入口有碎石支路的（例如 Ytri Tunga、Hvalnes 燈塔、迪霍拉里上層）會在時間表註明。"],["路況","每日出發前看 umferdin.is。"]]],
 ["停車",[
  ["繳費方法","很多景點停車場用車牌辨識收費：可以用 Parka 或 EasyPark app，或者現場機器繳費；記得選對停車場名稱。"],
  ["登記車牌","出發前在 app 登記兩部租車的車牌，兩部車要各自繳費。部分租車公司有自動停車繳費系統，可能要另外啟動，取車時問清楚。"],
  ["罰款","沒有繳費會收罰款，通常是停車費的三至四倍，會經租車公司扣你信用卡，可能回國後才扣。"],
  ["收費","南岸主要景點大多約 1,000 ISK 以內；Þingvellir 和 Geysir 約 1,000 ISK；同一日內 Þingvellir 不同停車場通用。"],
  ["雷克雅維克","市中心路邊分收費區，收費時間按路牌；用同一個 app 繳費。住處最好有免費停車位。"],
  ["不要亂停","不要停在路邊、草地或者苔蘚上，亦不要擋住單線路和農場閘口。"]]],
 ["廁所",[
  ["哪裡有","景點停車場、遊客中心、油站（N1、Olís）和餐廳；很多景點之間開整個小時都沒有廁所，見到就去。"],
  ["收費","很多要收費，約 200–500 ISK，多數可以刷卡，少數只收現金；在油站或餐廳買東西通常可以免費用。"],
  ["無人油站","Orkan、ÓB 這類無人油站通常沒有廁所。"],
  ["長車程日子","D3、D5、D6、D9 開車時間長，午餐地點和中途油站一定要去一次；每日卡片的景點詳情有寫每個景點有沒有廁所。"]]],
 ["天氣／溫度",[
  ["氣溫","9 月中下旬雷克雅維克日間大約 8–11°C、晚上 3–6°C；北部和東部再冷少少；冰川上接近 0°C，風大時體感更冷。"],
  ["日照","日出大約 06:30–07:10，日落大約 19:20–20:10，越後越早黑。"],
  ["強風","開車門要抓緊，車門被風吹壞通常不在租車保險範圍內；風速超過約 15 m/s 要小心駕駛。"],
  ["衣著","洋蔥式穿法，帶防風防水外套、防水褲、防水鞋、帽子和手套。"],
  ["查天氣","每日出發前看 vedur.is（天氣）和 safetravel.is（警告），天氣會變得很快。"]]],
 ["其他",[
  ["安全","緊急電話 112；出發前在 safetravel.is 登記行程。"],
  ["付款","幾乎全部可以刷卡，刷卡時選用 ISK 付款；小費不是必須。"],
  ["喝水","自來水可以直接喝，自備水壺。"]]]
];
if(OV.tips&&OV.tips.length)TIPS=OV.tips;
/* 文字覆寫（DT 版編輯，按項目存；空值 = 原版）：行程備註、注意事項、景點資料 */
let TXB=null;const txtGet=k=>{try{return JSON.parse(store.get(k)||"null")}catch(e){return null}};
function applyTxt(){
  if(!TXB)TXB={notes:Object.fromEntries(days.map(d=>[d.d,(d.notes||[]).map(n=>n.slice())])),sp:Object.fromEntries(Object.keys(SP).map(k=>[k,{...SP[k]}])),tips:TIPS.map(g=>[g[0],g[1].map(it=>it.slice())])};
  days.forEach(d=>{const o=txtGet("iceland-txt-notes-d"+d.d),b=TXB.notes[d.d]||[];d.notes=Array.isArray(o)?o.filter(t=>String(t).trim()).map((t,i)=>[t,(b[i]||[])[1]]):b.map(n=>n.slice())});
  for(const k in TXB.sp){const o=txtGet("iceland-txt-sp-"+k);SP[k]=o&&typeof o==="object"?{...TXB.sp[k],...o}:{...TXB.sp[k]}}
  TIPS.forEach((g,gi)=>g[1].forEach((it,ii)=>{const o=txtGet("iceland-txt-tip-"+encodeURIComponent(TXB.tips[gi][0]+"|"+TXB.tips[gi][1][ii][0]));it[1]=typeof o==="string"?o:TXB.tips[gi][1][ii][1]}));
}
/* ---- editable optional/recommendation text (base snapshot taken on first apply) ---- */
let TXBOPT=null;
function applyOpt(){
  if(!TXBOPT){TXBOPT={opt:{},rec:{}};days.forEach(d=>{d.recBase=d.recHint;(d.opt||[]).concat(d.rec||[]).forEach(o=>{if(o.id!=null&&!TXBOPT.opt[o.id])TXBOPT.opt[o.id]={t:o.t,add:o.add,d:o.d}})});TXBOPT.recHint=Object.fromEntries(days.map(d=>[d.d,d.recHint]))}
  days.forEach(d=>{const rh=txtGet("iceland-txt-rec-d"+d.d);d.recHint=(rh&&rh.hint!=null&&rh.hint!==""&&typeof rh==="object")?rh.hint:TXBOPT.recHint[d.d];
    (d.opt||[]).concat(d.rec||[]).forEach(o=>{const b=TXBOPT.opt[o.id];if(o.id==null||!b)return;const ov=txtGet("iceland-txt-opt-"+o.id)||{};o.t=ov.t||b.t;o.add=ov.add||b.add;o.d=ov.d||b.d})});
}
applyOpt();
applyTxt();
/* restaurant suggestions per day: [meal, name, note]; weekday checked against the 2027 date */
/* 每日推薦餐廳：[餐, 顯示名, 簡介, 餐廳 ID]，由 DINE＋REST 生成；H0、D0、D1 用 Reykjavík 共用庫（RVK） */
const EAT={},MUSTX={};
for(const d in DINE){const e=DINE[d].eat;if(e)EAT[d]=e.map(([m,id,n,t,must])=>{const nm=id&&n==null?(REST[id]||{}).n:n;if(must!=null)MUSTX[nm]=must;return [m,nm,t,id||null]})}
{const ML=DATA.RVK_ML,RD=DATA.RVK_DAY||{};[-5,0,1].forEach(d=>{EAT[d]=DATA.RVK.filter(id=>!RD[d]||RD[d].includes(id)).flatMap(id=>REST[id].rvk.m.map(m=>[m,REST[id].n,REST[id].rvk.t,id])).filter(e=>ML[d].includes(e[0]))})}
if(PRIV.EAT)for(const k in PRIV.EAT)if(!EAT[k])EAT[k]=PRIV.EAT[k];
/* must-order dishes shown under each restaurant */
/* 必點：有餐廳 ID 就用 REST；冇 ID（私人資料、自由文字）就用名對返 REST 嘅 n／mk */
const MUST={};for(const id in REST)if(REST[id].must!=null)(REST[id].mk||[REST[id].n]).forEach(k=>{MUST[k]=REST[id].must});Object.assign(MUST,MUSTX);
const mustTxt=(n,id)=>{const v=(id&&REST[id]&&REST[id].must)||MUST[n];return v?`<br><span class="must">必點：${v}</span>`:""};


const AURORA={4:[["Lagarfljót 湖邊（Egilsstaðir 市外）","Lagarfljót Egilsstaðir Iceland","離住宿（Egilsstaðir）約 5–10 分鐘（估計）"]],
5:[["Höfn 鎮外港口燈光較少位置","Höfn Iceland","離住宿（赫本）約 5–10 分鐘（估計）"],["Stokksnes／蝙蝠山 黑沙灘","Stokksnes Iceland","離住宿（赫本）約 22–30 分鐘（Höfn 以東約 22 分鐘；行程數據 30 分鐘）"]],
6:[["Jökulsárlón 冰河湖","Jökulsárlón Glacier Lagoon","離住宿（冰河湖附近）約 5–15 分鐘（估計）"],["Diamond Beach 鑽石沙灘","Diamond Beach Iceland","離住宿約 5–15 分鐘（估計）"]],
7:[["Jökulsárlón 冰河湖","Jökulsárlón Glacier Lagoon","離住宿（Hótel Jökulsárlón）約 5 分鐘（估計）"],["Diamond Beach 鑽石沙灘","Diamond Beach Iceland","離住宿約 5–10 分鐘（估計）"]],
8:[["Reynisfjara 黑沙灘","Reynisfjara Black Sand Beach","離住宿（Vík）約 10–15 分鐘（估計）"],["Dyrhólaey","Dyrhólaey Iceland","離住宿（Vík）約 20 分鐘（行程數據）"]],
11:[["Þingvellir 國家公園","Þingvellir National Park","離住宿（雷克雅維克）約 45–50 分鐘（估計；Silfra 段行程數據 50 分鐘）"]]};
const auroraHTML=day=>{const a=AURORA[day.d];if(!a)return"";
  return `<div class="dnote aur"><div class="dnh">極光地點</div><ul>${a.map(([n,q,dist])=>`<li><b>${n}</b>｜${dist}　<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}" target="_blank" rel="noopener">Google Map ↗</a></li>`).join("")}</ul></div>`};


const tipsHTML=()=>`<details class="tips"><summary>注意事項</summary>${TIPS.filter(([h])=>REAL||h!=="廁所").map(([h,items])=>`<h3 class="tiph">${h}</h3><dl>${items.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>`).join("")}</details>`;


const TAGS={v:"待大家決定",o:"可選",y:"",n:"不浮潛的人",w:"不觀鯨（可選）",g:"若不能去冰川健行"};
const SKIP=/^(開往|經 |沿東部|沿 54|由 BSÍ|全部人坐巴士|大隊坐機場巴士)/;
/* confirmed marks: tap the timeline dot (real versions only); saved on this device */
/* confirmed for everyone: edit this list (day number → patterns matching the plan row text) */
const CONFIRMED={1:[/大隊下機 KEF/],
 2:true,
 3:true,
 6:[/冰河湖獨木舟/],
 9:[/^Skógafoss 斯科加爾瀑布/,/^午餐：Skógar/,/^到 Brún/]};
if(PRIV.CONFIRMED)for(const k in PRIV.CONFIRMED)if(!(k in CONFIRMED))CONFIRMED[k]=PRIV.CONFIRMED[k];
const escA=x=>String(x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const BKRE=/預約|報到|集合|開團|check.?in|航班|Flybus|取車|還車|下機|起飛|渡輪|船班/i;
const KBLG="";
const kindOf=(t,a,f)=>{if(f==="m"||f==="y"||TAGS[f])return "";const s=String(a).replace(/<[^>]*>/g,"");const alt=/可選|若不能|不|如果/.test(s);if(BKRE.test(s)||(!alt&&/賞鯨|健行|開團|浮潛|騎馬/.test(s)))return "bk";if(/\d{1,2}:\d{2}/.test(String(t))&&!/^(早餐|午餐|晚餐|超市|出發|退房|抵達|前往|返回|沿|驅車|開車)/.test(s)&&!/住處|入住|休息|補給|開車|驅車/.test(s))return "fx";return ""};
const isConf=(d,a,f)=>{const c=CONFIRMED[d];if(c===true)return f!=="y";return (c||[]).some(re=>re.test(String(a).replace(/<[^>]*>/g,"")))};
let CF={};try{CF=JSON.parse(store.get("iceland-cf")||"{}")}catch(e){CF={}}
const cfKey=(d,t,a)=>{let h=0;const x=`${d}|${t}|${String(a).replace(/<[^>]*>/g,"")}`;for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return "c"+(h>>>0).toString(36)};
const cfCount=el=>{const art=el.closest("article");if(!art)return;const bs=[...art.querySelectorAll(".cfb")],n=bs.filter(b=>b.getAttribute("aria-pressed")==="true").length,c=art.querySelector(".cfc");if(c)c.innerHTML=`已確認 <b>${n}</b> / ${bs.length}`};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".cfb");if(!b)return;e.preventDefault();e.stopPropagation();const k=b.dataset.cf,on=!CF[k];if(on)CF[k]=1;else delete CF[k];store.set("iceland-cf",JSON.stringify(CF));
  b.setAttribute("aria-pressed",String(on));b.closest(".a").classList.toggle("cf",on);const t=b.closest(".a").previousElementSibling;if(t)t.classList.toggle("cf",on);cfCount(b)});
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest(".cfcopy");if(!b)return;
  const all=[...document.querySelectorAll('#panel .cfb[data-cf]')],on=all.filter(x=>x.getAttribute("aria-pressed")==="true").map(x=>x.dataset.txt);
  const txt=on.length?"請將以下行程標記為已確認（大家都見到）：\n"+on.map(x=>"・"+x).join("\n"):"";if(!txt){b.textContent="未有新剔的項目";setTimeout(()=>b.textContent="傳給 Claude",1800);return}
  try{await navigator.clipboard.writeText(txt);b.textContent="已複製，貼回給 Claude"}catch(err){window.prompt("複製以下文字：",txt)}setTimeout(()=>b.textContent="傳給 Claude",2500)});
const isDrv=t=>{t=String(t);return /^(沿|開車前往|前往|經|開車)/.test(t)&&/(車程|約|分鐘|小時|公路|｜)/.test(t)&&!/住宿|入住|休息|還車|機場|退房|午餐|晚餐|早餐|超市/.test(t)};
const drvTxt=a=>String(a).replace(/[（(]((?:車程)?約[^）)]*)[）)]/,"｜$1");
/* 景點資料配對次序：一般行先，「出發／前往 X」這類開車行排後（免得詳情跟了去出發行），特別標籤行最後 */
const rowRank=r=>(TAGS[r[2]]?2:0)+(/^(退房出發|退房|出發|前往|開車|開去|返回|南下|北上|駛往)/.test(String(r[1]).replace(/<[^>]*>/g,""))?1:0);
function rowStops(day,plan){
  const att=plan.map(()=>[]),order=plan.map((r,i)=>i).sort((a,b)=>rowRank(plan[a])-rowRank(plan[b]));
  for(const k in SPKW){for(const i of order){const txt=String(plan[i][1]).split("｜")[0];if(SKIP.test(txt))continue;if(SPKW[k].test(txt)){att[i].push(k);break}}}
  const out=plan.map(()=>null),sq=stopsOf(day).filter(k=>!k.startsWith("via:"));let last=-1;
  sq.forEach((k,i)=>{if(i===sq.length-1&&k===sq[0]&&i>0)return;const nm0=String(pts[k]?pts[k][0]:"").split(/[ （(]/)[0],en=String(Q[k]||"").split(/[ ,]/)[0];
    const okRow=j=>j>last&&plan[j][2]!=="y"&&out[j]==null&&!/第二部車/.test(plan[j][1])&&!isDrv(plan[j][1]);let j=-1;
    if(i===0){const dd=depI(plan);j=dd>=0?dd:-1}
    if(j<0&&i===sq.length-1&&pts[k]&&pts[k][3]==="stay")j=plan.findIndex((r,x)=>okRow(x)&&/^(入住|到[^，；]*(住處|入住)|到赫本|到維克|到雷克雅維克|到塞爾福斯|到埃伊爾斯塔濟)/.test(r[1]));
    if(j<0)j=plan.findIndex((r,x)=>okRow(x)&&att[x].includes(k));
    if(j<0&&nm0)j=plan.findIndex((r,x)=>okRow(x)&&String(r[1]).includes(nm0));
    if(j<0&&en&&en.length>3)j=plan.findIndex((r,x)=>okRow(x)&&String(r[1]).includes(en));
    if(j>=0){out[j]=k;last=j}});
  return out}
/* ===== 時間表自動計（RETIME）=====
   按每段車程（day.legs 的分鐘）由出發時間順住推：如果原本兩站之間的空檔不夠車程，就將之後所有時間順延。
   只會延後、不會早過原本時間；之前遲了，後面有多餘空檔就追回。預約／入住等固定時間（AT.lock）不郁，趕不切就出提示。
   設定：AT.on 開關；AT.use "raw"=導航時間、"buf"=行程預算、"set"=跟「導航時間／行程預算」設定；AT.lock 邊些行不郁。 */
const AT={on:true,use:"raw",lock:/預約|已訂|已確認|集合|報到|航班|起飛|下機|還車|賞鯨|觀鯨|健行|浮冰|冰浮|Kayak|獨木舟/i,
  min:l=>AT.use==="raw"?l.m:AT.use==="buf"?buf(l.m):dT(l.m),
  span:t=>{const m=String(t).match(/(\d{1,2}):(\d{2})(?:\s*[–-]\s*(\d{1,2}):(\d{2}))?/);if(!m)return null;const s=+m[1]*60+ +m[2];let e=m[3]!=null?+m[3]*60+ +m[4]:s;if(e<s)e+=1440;return {s,e}},
  /* 自動計時的提示（固定時間趕不切）；公開版不顯示 */
  warnH:day=>!day.rtWarn||!day.rtWarn.length||document.documentElement.classList.contains("pub")?"":`<div class="dnote rtw"><div class="dnh">按車程計：時間可能太緊</div><ul>${day.rtWarn.map(w=>`<li>${w}</li>`).join("")}</ul></div>`,
  isMove:a=>{const p=String(a).replace(/<[^>]*>/g,"");return isDrv(p)||/^(前往|開車|開去|出發|返回|駛往|沿|經|南下|北上)/.test(p)}};
function autoTime(day){try{
  if(!AT.on||!day||!day.plan||!day.legs)return day;
  if(day.plan.some(r=>/^自選行程/.test(String(r[1]))))return day;   /* 自己安排的日子不自動計 */
  const plan=day.plan.map(r=>[...r]),ks=rowStops(day,plan),dep=depI(plan);if(dep<0)return day;
  /* 「開去 X」這類開車行只是出發時間：個站交給下一行有時間的（真正到達那行）計 */
  ks.forEach((k,i)=>{if(!k||i===dep||!AT.isMove(plan[i][1]))return;const j=plan.findIndex((r,x)=>x>i&&!ks[x]&&r[2]!=="y"&&AT.span(r[0])&&!AT.isMove(r[1]));if(j>0){ks[j]=k;ks[i]=null}});
  const LG=day.legs.filter(l=>!l.c2&&l.m);let lp=0;
  /* 由上一站 a 行到 k：由 a 開始順住接駁（中間可以經沒有時間行的途經點），接不到就不計 */
  const rowK=new Set(ks.filter(Boolean));
  const legTo=(a,k)=>{const i0=LG.findIndex(l=>l.a===a);if(i0<0)return null;let s=0;for(let i=i0;i<LG.length&&i<i0+4;i++){if(i>i0&&LG[i].a!==LG[i-1].b)return null;s+=AT.min(LG[i]);if(LG[i].b===k)return s;if(rowK.has(LG[i].b))return null}return null};
  /* 固定時間：基底行程（時間＋內容同 trip.js 一樣）用 day.lk；改動過或者冇 lk 嘅行先用關鍵字 */
  const BD=(window.TRIP.days||[]).find(x=>x.d===day.d),BLK=BD&&BD.lk?new Set(BD.plan.filter(r=>BD.lk.includes(r[0])).map(r=>r[0]+"|"+r[1])):null,
    BALL=BD&&BD.lk?new Set(BD.plan.map(r=>r[0]+"|"+r[1])):null,
    isLk=i=>{const r0=day.plan[i],key=r0[0]+"|"+r0[1];if(BALL&&BALL.has(key))return BLK.has(key);const s=String(plan[i][1]);return AT.lock.test(actTx(s))&&!/出發/.test(s)};
  let delta=0,prevEnd=null,prevK=ks[dep]||stopsOf(day)[0],busy=0,mealX=0,mealN="",warn=[],moved=0;const map={};
  plan.forEach((r,i)=>{if(i<dep||r[2]==="y"||/第二部車/.test(r[1]))return;const sp=AT.span(r[0]);if(!sp)return;
    const k=ks[i];
    if(i===dep){prevEnd=sp.e;return}
    if(k&&prevEnd!=null){const need=legTo(prevK,k);if(need!=null){const gap=sp.s-prevEnd-busy;if(need<=gap&&mealX&&need>gap-mealX)warn.push(`${mealN} ${r[0]}：連${mealN.replace(/：.*/,"")}約 ${mealX} 分鐘計，車程可能唔夠時間`);if(need>gap)delta+=Math.ceil((need-gap)/5)*5;else delta=Math.max(0,delta-Math.floor((gap-need)/5)*5)  /* 空檔夠就補回之前遲了的時間 */}busy=0;mealX=0}
    else if(!AT.isMove(r[1])){busy+=sp.e-sp.s;if(r[2]==="m"&&sp.e===sp.s){mealX+=45;mealN=String(r[1]).replace(/<[^>]*>/g,"").split(/[（(，▾]/)[0].trim()}}   /* 只寫開始時間嘅餐：當約 45 分鐘，只出提示，唔改時間 */           /* 中途吃飯等：佔用時間，不當車程 */
    if(delta>0){if(isLk(i)){warn.push(`${String(r[1]).replace(/<[^>]*>/g,"").split(/[（(，]/)[0]} ${r[0]}：按車程可能遲 ${delta} 分鐘到`);delta=0}
      else{const nt=shiftT(r[0],delta);map[r[0]]=nt;r[0]=nt;moved=1}}
    if(k){prevEnd=sp.e;prevK=k}});          /* 用原本時間計空檔（之後整體順延，空檔不變） */
  /* 順延後時間次序倒轉（例如排喺固定預約之前嘅行遲過預約）：出提示 */
  {let lt=-1,l0=-1;plan.forEach((r,i)=>{if(i<dep||r[2]==="y"||/第二部車/.test(r[1]))return;const sp=AT.span(r[0]),s0=AT.span(day.plan[i][0]);if(!sp||!s0)return;if(sp.s<lt&&s0.s>=l0&&lt-sp.s<600)warn.push(`${String(r[1]).replace(/<[^>]*>/g,"").split(/[（(，]/)[0]} ${r[0]}：順延後早過上一行，次序要再睇`);lt=Math.max(lt,sp.s);l0=Math.max(l0,s0.s)})}
  if(!moved&&!warn.length)return day;
  const arrive=day.arrive&&map[day.arrive]?map[day.arrive].split(/\s*[–-]/)[0]:day.arrive;
  return {...day,plan,arrive,retimed:moved,rtWarn:warn}}catch(e){return day}}
/* 拆一行文字：名稱（第一個「（」或「，」之前）、一行簡介（括號第一句）、其餘（收入詳情）；住處詳情等 HTML 另外放 */
function splitRow(a){let html="";a=String(a).replace(/<details class='stinfo'>[\s\S]*?<\/details>/g,m=>{html+=m;return ""}).trim();
  if(/<(?!\/?b>)/.test(a))return {name:a,intro:"",more:"",html};
  let name=a,intro="",more="";const dp=(a.match(/^\d{1,2}\/\d{1,2}（[一二三四五六日]）\s*/)||[""])[0];const i=a.indexOf("（",dp.length);
  if(i>0){let d=0,j=i;for(;j<a.length;j++){if(a[j]==="（")d++;else if(a[j]==="）"){d--;if(!d)break}}
    const inside=a.slice(i+1,j),after=a.slice(j+1).replace(/^[；，、。\s]+/,"");const ps=inside.split("；");name=a.slice(0,i).trim();intro=ps[0];more=[...ps.slice(1),after].filter(Boolean).join("；")}
  const q=name.indexOf("：");if(q>1&&name.length>18&&!/^(早餐|午餐|晚餐|小吃)/.test(name)){const rest=name.slice(q+1).trim();name=name.slice(0,q).trim();if(intro)more=[intro,more].filter(Boolean).join("；");intro=rest}
  const c=name.indexOf("，");if(c>4&&name.length>16){const rest=name.slice(c+1).trim();name=name.slice(0,c).trim();if(intro){more=[intro,more].filter(Boolean).join("；");intro=rest}else intro=rest}
  if(/｜/.test(more))more=more.split("｜").map(x=>x.trim()).filter(Boolean).map(x=>"・"+x).join("<br>");
  return {name,intro,more,html}}

/* 徒步高度圖：資料在 day.prof = [[km, 海拔 m, 地名?], ...]；有地名的點當山屋／終點，最高點自動標示 */
function hikeProf(day){try{const P=day.prof;if(!P||P.length<2)return "";const W=340,H=132,L=8,Rr=8,T=24,B=30,km=P[P.length-1][0],ys=P.map(p=>p[1]),lo=Math.min(...ys)-80,hi=Math.max(...ys)+60;
  const X=k=>L+(W-L-Rr)*k/km,Y=m=>T+(H-T-B)*(1-(m-lo)/(hi-lo)),pt=P.map(p=>`${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`);
  const huts=P.filter(p=>p[2]),top=P.reduce((a,b)=>b[1]>a[1]?b:a),E=DOCX.esc,f=n=>n.toLocaleString("en");
  const stops=huts.filter((p,i)=>i===0||i===huts.length-1||!/sker/i.test(p[2])).filter(p=>p!==top||p===huts[0]);
  let seg="";for(let i=1;i<stops.length;i++){const a=stops[i-1][0],b=stops[i][0],cx=X((a+b)/2);seg+=`${i>1?`<line class="hpd" x1="${X(a)}" x2="${X(a)}" y1="${T-12}" y2="${H-B}"/>`:""}<text class="hpday" x="${cx}" y="${T-12}" text-anchor="middle">第 ${i+1} 日 · ${b-a} km</text>`}
  const lab=(p,i,n)=>`<circle class="hph" cx="${X(p[0])}" cy="${Y(p[1])}" r="3.5"/><text class="hpn" x="${X(p[0])}" y="${H-B+14}" text-anchor="${i===0?"start":i===n-1?"end":"middle"}">${E(p[2])}</text><text class="hpm" x="${X(p[0])}" y="${H-B+26}" text-anchor="${i===0?"start":i===n-1?"end":"middle"}">${f(p[1])} m</text>`;
  return `<figure class="hprof noen" aria-label="徒步高度圖"><svg viewBox="0 0 ${W} ${H}" role="img"><path class="hpa" d="M${X(0)},${H-B} L${pt.join(" L")} L${X(km)},${H-B}Z"/><polyline class="hpl" points="${pt.join(" ")}"/>${seg}${stops.map((p,i)=>lab(p,i,stops.length)).join("")}<circle class="hpt" cx="${X(top[0])}" cy="${Y(top[1])}" r="4"/><text class="hptx" x="${X(top[0])+6}" y="${Y(top[1])-4}">⛰ 最高約 ${f(top[1])} m</text></svg><figcaption>海拔示意 · 共 ${km} km</figcaption></figure>`}catch(e){return ""}}
function richRows(day){
  const plan=EP(day.plan,DSH(day.d)),att=plan.map(()=>({sp:[],eat:[]})),used=new Set();
  /* 中途「出發去下一站」：不當景點，只顯示做小小一行車程 */
  const dep0=depI(plan),isConn=i=>{const r=plan[i];if(!r||i===dep0||r[2]==="y"||r[2]==="m"||TAGS[r[2]])return false;const p=String(r[1]).replace(/<[^>]*>/g,"");return /^(前往|開車|開去|出發|返回|駛往|沿|經|南下|北上)/.test(p)&&!/^(早餐|午餐|晚餐|小吃)/.test(p)&&!/入住|抵達/.test(p.split(/[（(：]/)[0])};
  const order=plan.map((r,i)=>i).sort((a,b)=>rowRank(plan[a])-rowRank(plan[b]));
  for(const k in SPKW){for(const i of order){const txt=String(plan[i][1]).split("｜")[0];if(SKIP.test(txt))continue;if(SPKW[k].test(txt)){att[i].sp.push(k);used.add(k);break}}}
  /* map stop numbers (same as the map and the drive list) shown on the matching timetable rows */
  const SN={},SK={};if(day.ekeys){let n=0,pv=null;day.ekeys.forEach((k,i)=>{if(k&&pts[k]&&k!==pv){n++;SN[i]=n;SK[i]=k;pv=k}})}else{const sq=stopsOf(day).filter(k=>!k.startsWith("via:"));let last=-1;
    sq.forEach((k,i)=>{const rt=i===sq.length-1&&k===sq[0]&&i>0;/* 返回起點：唔編號，但照樣對應到行，開車行先有導航 */const nm0=String(pts[k]?pts[k][0]:"").split(/[ （(]/)[0],en=String(Q[k]||"").split(/[ ,]/)[0];
      const okRow=j=>j>last&&plan[j][2]!=="y"&&SN[j]==null&&!/第二部車/.test(plan[j][1])&&!isDrv(plan[j][1])&&!isConn(j);let j=-1;
      if(i===0){const d=depI(plan);if(d>=0)last=d;return}/* 起點：只用出發行；搵唔到都唔好向後搜，否則會食晒成日其他站 */
      if(j<0&&i===sq.length-1&&pts[k]&&pts[k][3]==="stay")j=plan.findIndex((r,x)=>okRow(x)&&/^(入住|到[^，；]*(住處|入住)|到赫本|到維克|到雷克雅維克|到塞爾福斯|到埃伊爾斯塔濟)/.test(r[1]));
      if(j<0&&rt)return;
      if(j<0)j=plan.findIndex((r,x)=>okRow(x)&&att[x].sp.includes(k));
      if(j<0&&nm0)j=plan.findIndex((r,x)=>okRow(x)&&String(r[1]).includes(nm0));
      if(j<0&&en&&en.length>3)j=plan.findIndex((r,x)=>okRow(x)&&String(r[1]).includes(en));
      if(j>=0){if(i>0){if(!rt)SN[j]=i+1;SK[j]=k}last=j}})}
  const NOE=((days.find(x=>x.d===day.d)||{}).noEat)||[],meals=(EAT[day.d]||[]).filter(e=>!NOE.includes(e[0])),done=new Set();
  plan.forEach((r,i)=>{if(r[2]==="y")return;const m=(r[1].match(/早餐|午餐|晚餐/)||[])[0];if(m&&!done.has(m)){const xs=meals.filter(e=>e[0]===m);if(xs.length){att[i].eat=xs;done.add(m)}}});
  const ebase=e=>String(e[1]).replace(/^划算・/,"").split(/[（(]/)[0].trim();
  plan.forEach((r,i)=>{if(r[2]!=="m"||att[i].eat.length)return;const p=String(r[1]);const hit=(EAT[day.d]||[]).filter(e=>{const b=ebase(e),w=b.split(/\s+/)[0];return w.length>3&&/[A-Za-z]/.test(w)&&p.includes(w)});if(hit.length)att[i].eat=hit});
  const left=meals.filter(e=>!done.has(e[0])&&!(day.rec||[]).some(o=>o.meal===e[0]));
  const PINI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  const eatQ=(n,id)=>{if(id&&REST[id]&&/^https?:/.test(REST[id].q||""))return REST[id].q;/* REST 有直接 Google Maps 連結就用連結 */n=String(n).replace(/^划算・/,"");const base=n.split(/[（(]/)[0].trim(),tw=(n.match(/[（(]([^）)]*)[）)]/)||[])[1]||"";if(/或|自己煮|簡單午餐|^不/.test(n)||!/[A-Za-zÀ-ÿðþæÐÞÆ]/.test(base))return null;
    const ml=id?MEALS.find(m=>m[6]===id&&m[5]):MEALS.find(m=>String(m[2]).split(" ")[0]===base.split(" ")[0]&&m[5]);if(ml)return /^https?:/.test(ml[5])?ml[5]:ml[5]+", Iceland";const lat=base.replace(/[\u3400-\u9fff]+/g,"").trim(),te=(ENN.find(([c])=>tw.includes(c))||[])[1]||(/[A-Za-z]/.test(tw)?tw:"");return `${lat}${te?" "+te:""}, Iceland`};
  const eatA=(n,id)=>{const q=eatQ(n,id),b=foodAI(n)?AIB:"";return (q?`<a class="gml" href="${gmHref(q)}" target="_blank" rel="noopener">${n}</a>`:n)+b};
  const eatList=xs=>`<div class="eatbox"><div class="eatm">推薦食肆（選一間就得）</div><ul>${xs.map(([m,n,t,id])=>`<li><b>${eatA(n,id)}</b>：${t}${mustTxt(n,id)}</li>`).join("")}</ul></div>`;
  /* 時間軸每行：名稱＋停留／車程＋一行簡介；其餘資料收在「詳情」 */
  const dep=depI(plan),LG=(day.legs||[]).filter(l=>!l.c2&&!l.hide),usedL=new Set(),PD={v:null};
  /* 開車行的目的地：之後第一個有地點的站；按這一行就導航去那裡 */
  const drvTo=i=>{if(day.d===-4)return "";{/* 目的地唔喺地圖站嘅開車行：直接用名搜尋導航 */const DNAV=[[/^退房（Old farm）出發去 Akureyri/,"Akureyri"],[/^開去 Polar Hestar/,"Grýtubakki II, Grenivík"]],ov=DNAV.find(([r])=>r.test(String(plan[i][1]).replace(/<[^>]*>/g,"")));if(ov)return ` data-nav="${escA(`https://www.google.com/maps/search/?api=1&query=${enc(ov[1])}`)}"`}let j=i+1;const pk=x=>plan[x][2]==="pk"&&att[x].sp[0]&&(pts[att[x].sp[0]]||Q[att[x].sp[0]]);/* 可選站（例如 Diamond Beach）：導航去佢，同標題一致 */while(j<plan.length&&!SK[j]&&!pk(j))j++;const k=j<plan.length?(SK[j]||(pk(j)?att[j].sp[0]:"")):"";if(!k||!(pts[k]||Q[k]))return "";const q=qn(k),lg0=(day.legs||[]).find(l=>l.b===k&&!l.walk);return ` data-to="${escA(k)}"${lg0&&lg0.m?` data-dm="${Math.round(lg0.m)}"`:""} data-nav="${escA(`https://www.google.com/maps/search/?api=1&query=${enc(q)}`)}"`};
  const driveTo=k=>{const i=LG.findIndex((l,x)=>!usedL.has(x)&&l.b===k);if(i<0)return 0;usedL.add(i);return LG[i]};
  const bodyA=plan.map(([t,a,f],i)=>{if(isConn(i)){if(SK[i])driveTo(SK[i]);const p=String(a).replace(/<[^>]*>/g,"");
      let tx=p.replace(/\s*[（(]\s*/," · ").replace(/[）)]\s*[：:，,]\s*/," · ").replace(/[）)]\s*$/,"").replace(/[）)]\s*/g," ").replace(/[；;]\s*/g," · ").replace(/\s+·/g," ·");
      if(!/\d+\s*(?:個)?小時|\d+\s*分鐘/.test(tx)){let j=i+1;while(j<plan.length&&!SK[j])j++;const lg=j<plan.length?LG.find((l,x)=>!usedL.has(x)&&l.b===SK[j]):null;if(lg&&lg.m)tx+=` · 約 ${fmt(lg.m)}`}
      const m0=String(t).match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/),du=m0?((+m0[3]*60+ +m0[4])-(+m0[1]*60+ +m0[2])+1440)%1440:0,lgm=(()=>{let j=i+1;while(j<plan.length&&!SK[j])j++;const lg=j<plan.length?LG.find((l,x)=>!usedL.has(x)&&l.b===SK[j]):null;return lg?lg.m:0})();
      const m1=String(t).match(/(\d{1,2}):(\d{2})/),pd=m1?(+m1[1]<12?0:+m1[1]<18?1:2):null;let sep="";if(pd!=null&&pd!==PD.v){PD.v=pd;sep=`<div class="tod tod${pd}" aria-hidden="true">${["早上","下午","晚上"][pd]}</div>`}
      {const sg=tx.split(" · ");if(sg.length>1&&/^(前往|開車|開去|出發|返回|駛往|沿|經|南下|北上)/.test(sg[0]))tx=sg.slice(1).join(" · ")}
      return `${sep}<span class="t cn">${t}</span><span class="a drv cn${du>=120||lgm>=120?" longd":""}"${drvTo(i)}><svg class="cnic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/></svg>${tx}${du>=120||lgm>=120?`<span class="alrt drvA">長途駕駛</span>`:""}</span>`}
    if(isDrv(a)){const hm=String(a).match(/(\d+(?:\.\d+)?)\s*(?:個)?小時/),lng=hm&&+hm[1]>=2;return `<span class="t"></span><span class="a drv${lng?" longd":""}"${drvTo(i)}>${drvTxt(a)}${lng?`<span class="alrt drvA">長途駕駛</span>`:""}</span>`}const x=att[i],kd=kindOf(t,a,f),tag=TAGS[f]?`<span class="ytag">${TAGS[f]}</span>`:"";
    const sp=splitRow(a),plain=String(a).replace(/<[^>]*>/g,""),meal=f==="m"||/^(早餐|午餐|晚餐|小吃)/.test(plain);
    const isDep0=i===dep,bk=(kd==="bk"||/獨木舟|Kayak|騎馬|冰川健行|Silfra 浮潛|預約\s*\d/.test(plain))&&!isDep0&&!meal,mv=/^(前往|開車|出發|退房|返回|駛往|沿|坐|經|南下|北上)/.test(plain),stayIn=/^(入住|抵達|到[^，；（]*(住處|入住|農場|酒店))|入住/.test(plain)&&!meal,isDep=i===dep,key=isDep||bk||stayIn,firm=isDep||bk;
    const m0=String(t).match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/),dur=m0?((+m0[3]*60+ +m0[4])-(+m0[1]*60+ +m0[2])+1440)%1440:0;
    const meta=[];if(dur&&!(()=>{const m=String(sp.name).match(/(\d+)\s*(?:個)?小時/);return m&&+m[1]*60===dur})())meta.push(meal||mv?`約 ${fmt(dur)}`:`停留約 ${fmt(dur)}`);
    if(SK[i]&&!(i>0&&isDrv(plan[i-1][1]))&&!(i>0&&isConn(i-1))){const lg=driveTo(SK[i]);if(lg&&lg.walk)meta.push(`徒步約 ${lg.walk} km`);else if(lg&&lg.ride)meta.push(`${lg.ride}約 ${fmt(lg.m)}`);else if(lg&&lg.m){let said=false;for(let q=i-1;q>=0;q--){if(SK[q]&&q!==dep0)break;if(isConn(q)){said=true;break}const pv=String(plan[q][1]).replace(/<[^>]*>/g,"");for(const pm of pv.matchAll(/(\d+)\s*(?:個)?小時\s*(?:(\d+)\s*分)?|(\d+)\s*分鐘/g)){const v=pm[1]?+pm[1]*60+(+pm[2]||0):+pm[3];if(Math.abs(v-lg.m)<=10||v===buf(lg.m)){said=true;break}}if(said||q===dep0)break}if(!said)meta.push(`車程約 ${fmt(lg.m)}`)}}else if(SK[i])driveTo(SK[i]);
    const sn=SN[i]?`<i class="snum" style="background:${dayCol(day.d)}" title="地圖第 ${SN[i]} 站">${SN[i]}</i>`:"";
    const lgM=+((meta.join(" ").match(/車程約 (?:(\d+)小時)?(?:(\d+)分鐘)?/)||[]).slice(1).reduce((a,v,q)=>a+(+v||0)*(q?1:60),0)),longD=(mv&&dur>=120)||lgM>=120;
    const al=[longD?`<span class="alrt drvA">長途駕駛</span>`:"",/潮/.test(plain)?`<span class="alrt tideA">潮汐</span>`:"",/4WD|4x4|4×4|四驅|F 路|F\d{2,3}\b/i.test(plain)?`<span class="alrt wdA">4WD</span>`:"",/碎石/.test(plain)?`<span class="alrt wdA">碎石路</span>`:["kolu","vest","fjall","ytri","grjo"].includes(SK[i])?`<span class="alrt wdA" title="入口最後一小段是碎石路，慢駛就得">短段碎石</span>`:"",/天黑/.test(plain)?`<span class="alrt darkA">會天黑</span>`:"",!bk&&/準時|報到/.test(plain)?`<span class="alrt bookA">要準時</span>`:""].join("");
    const svc=!meal&&/超市|油站|入油|加油|補給|Bónus|Krónan|Nettó/.test(plain),pri=!meal&&!svc&&!mv&&!stayIn&&!isDep&&(SN[i]||x.sp.length||(bk&&/健行|騎馬|浮潛|賞鯨|Whale|獨木舟|Kayak|Lagoon|溫泉/.test(plain)))&&f!=="pk"&&f!=="o";
    {const dm=x=>{const m=String(x).match(/(\d+)\s*(?:個)?小時\s*(?:(\d+)\s*分)?|(\d+)\s*分鐘/);return m?(m[1]?+m[1]*60+(+m[2]||0):+m[3]):null},mm=new Set(meta.map(dm).filter(v=>v!=null));
      if(sp.intro&&mm.size){sp.intro=String(sp.intro).replace(/(?:車程)?約\s*\d+\s*(?:個)?小時(?:\s*\d+\s*分(?:鐘)?)?|(?:車程)?約\s*\d+\s*分鐘/g,m=>mm.has(dm(m))?"":m).replace(/([；，、])\s*[；，、]+/g,"$1").replace(/（\s*）/g,"").replace(/^[\s；，、。:：]+|[\s；，、。:：]+$/g,"")}}
    if(/天黑/.test(plain)&&sp.intro)sp.intro=String(sp.intro).replace(/[，,；]?\s*最後一段會天黑/,"");
    const gk=x.sp[0]&&!meal?x.sp[0]:null,named=meal?x.eat.filter(e=>{const w=ebase(e).split(/\s+/)[0];return w.length>3&&plain.includes(w)}):[],gq=gk?enc(qn(gk)):named[0]&&eatQ(named[0][1],named[0][3])?eatQ(named[0][1],named[0][3]):null,head=`<div class="tl-h">${sn}${tag}<span class="tl-n">${sp.name}</span>${isAI(day.d,plain)||(meal&&!MYFOOD.test(plain)&&x.eat.some(e=>foodAI(e[1])&&plain.includes(String(e[1]).split(/[（(]/)[0].trim())))?AIB:""}${gq?`<a class="gpin" href="${gk?`https://www.google.com/maps/search/?api=1&query=${gq}`:gmHref(gq)}" target="_blank" rel="noopener" aria-label="在 Google Maps 看" title="Google Maps">${PINI}</a>`:""}${bk&&!/還車|取車|起飛|下機|抵達|Flybus|集合|入住|退房/.test(plain)?`<span class="bkb">預約</span>`:""}${al}</div>${meta.length?`<div class="tl-m">${meta.join(" · ")}</div>`:""}${sp.intro?`<div class="tl-d">${sp.intro}</div>`:""}`;
    const full=[sp.intro,sp.more].filter(Boolean).join("；"),longI=sp.intro&&sp.intro.length>22;
    const det=`${(longI||sp.more)?`<p class="tl-more">${full}</p>`:""}${sp.html}${x.eat.length&&!(meal&&x.sp.length)?eatList(x.eat):""}${(()=>{const h=(()=>{const g={};x.sp.forEach(k=>{const q=qn(k)||k,h=spDetail(k);if(!g[q]||h.length>g[q].length)g[q]=h});return Object.values(g).join("")})(),m=meal&&x.sp.length?x.eat.filter(e=>plain.includes(String(e[1]).split(/[（(：]/)[0].trim())).map(e=>mustTxt(e[1],e[3])).find(Boolean):"";return m?h.replace(/(<div class="spd"[^>]*>)/,`$1<p>${m.replace(/^<br>/,"")}</p>`):h})()}`;
    const inner0=!pri&&!((f==="pk"||meal)&&x.sp.length)?`${head}${sp.more&&!sp.html?`<div class="tl-d">${sp.more}</div>`:""}${sp.html&&f==="pk"?sp.html:""}${(()=>{const ns=x.eat.filter(([,n])=>!/^不/.test(n)).filter(([,n])=>{const b=String(n).split(/[（(]/)[0].trim(),w=b.split(/\s+/)[0];return !plain.includes(b)&&!(w.length>3&&plain.includes(w))});return ns.length?`<div class="tl-d eatl">推薦：${ns.map(e=>eatA(e[1],e[3])).join("／")}</div>`:""})()}${stayIn?stayDetH(day.d):""}${(DT||REAL)&&stayIn&&!/放行李/.test(plain)?`<button type="button" class="stlink" data-gostay="${day.d}">住宿預訂 ›</button>`:""}${named.length?`<details class="dsx"><summary class="dsm" title="詳情"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.4"/></svg><span class="vh">詳情</span></summary><div class="spd">${named.map(([m,n,t,id])=>`<div class="spt">${n}</div><p>${t}${mustTxt(n,id)}</p>`).join("")}</div></details>`:""}`:det.replace(/\s+/g,"")?`${head}<details class="dsx"${x.sp[0]?` data-spot="${x.sp[0]}"`:""}><summary class="dsm" title="詳情"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.4"/></svg><span class="vh">詳情</span></summary>${det}</details>`:head,inner=pri?`<div class="tl-card">${inner0}</div>`:inner0;
    const ck=cfKey(day.d,t,a),fix=isConf(day.d,a,f),on=fix||!!CF[ck]||!!SHCF[ck],btn="";
    const est=!firm&&/\d{1,2}:\d{2}/.test(String(t))?`<small class="est">預計</small>`:"";
    const m1=String(t).match(/(\d{1,2}):(\d{2})/),pd=m1?(+m1[1]<12?0:+m1[1]<18?1:2):null;let sep="";if(pd!=null&&pd!==PD.v){PD.v=pd;sep=`<div class="tod tod${pd}" aria-hidden="true">${["早上","下午","晚上"][pd]}</div>`}
    return `${sep}<span class="t${TAGS[f]?" y":""}${on?" cf":""}${key?" key":""}${pri?" pri":""}">${t}${est}</span><span class="a${f?" "+f:""}${meal?" meal":""}${svc?" svc":""}${pri?" pri":""}${longD?" longd":""}${f==="n"||f==="w"||f==="g"?" y":""}${on?" cf":""}${key?" key":""}"${SN[i]?` data-sn="${SN[i]}"`:""}${SK[i]?` data-sk="${SK[i]}"`:""}${isDep&&!SK[i]&&!isConn(i+1)?drvTo(i):""}${f==="y"&&!SK[i]?YNAV(a):""}${!isDep&&day.d!==-4&&(!SK[i]||day.d===0)&&f!=="y"?RNAV(a,day.d):""}>${btn}${inner}</span>`});
   /* 補開車行：某站前面沒有開車行（也不是早上出發那一行），就按車程自動加一行「開車去 X · 約 N」，出發時間＝上一行結束時間 */
   try{const sm=t=>{const m=String(t||"").match(/(\d{1,2}):(\d{2})(?:\s*[–-]\s*(\d{1,2}):(\d{2}))?/);return m?{s:+m[1]*60+ +m[2],e:m[3]!=null?+m[3]*60+ +m[4]:+m[1]*60+ +m[2]}:null},hm=x=>`${String(Math.floor(x/60)%24).padStart(2,"0")}:${String(x%60).padStart(2,"0")}`,
       du=x=>{x=Math.round(x);const h=Math.floor(x/60),m=x%60;return h?`${h} 小時${m?` ${m} 分鐘`:""}`:`${m} 分鐘`};
     plan.forEach((r,i)=>{const k=SK[i];if(!k||!pts[k]||i===0)return;let j=i-1;while(j>=0&&!plan[j])j--;if(j<0)return;
       if(isConn(j)||isDrv(plan[j][1])||j===dep)return;
       let ps=i-1;while(ps>=0&&!SK[ps])ps--;if(ps<0)return;for(let q=ps+1;q<i;q++){if(plan[q]&&plan[q][2]!=="m"&&!isConn(q))return}const lg=(day.legs||[]).find(l=>l.a===SK[ps]&&l.b===k&&!l.c2&&!l.walk&&!l.ride&&!l.city);if(!lg||!lg.m)return;
       const pv=sm(plan[j][0]),at=pv?pv.e:null,me=sm(r[0]);if(at!=null&&me&&Math.abs(at+lg.m-me.s)>20)return;const q=qn(k),nav=`https://www.google.com/maps/search/?api=1&query=${enc(q)}`,lng=lg.m>=120;
       const h=`<span class="t cn">${at!=null?hm(at):""}</span><span class="a drv cn auto${lng?" longd":""}" data-to="${escA(k)}" data-nav="${escA(nav)}"><svg class="cnic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/></svg>約 ${du(lg.m)}${lng?`<span class="alrt drvA">長途駕駛</span>`:""}</span>`;
       const b=bodyA[i];if(/^<div class="tod/.test(b)){const x=b.indexOf("</div>")+6;bodyA[i]=b.slice(0,x)+h+b.slice(x)}else bodyA[i]=h+b})}catch(e){}
  /* AI 建議同行程調整原因放入行程表（喺相關嗰行下面），版本掣上面唔再因版本變高度 */
  try{const E=x=>String(x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);let fa=-1;
    plan.forEach((r,i)=>{const t=String(r[1]),k=t.indexOf("｜AI 建議");if(k<0||bodyA[i]==null)return;if(fa<0)fa=i;bodyA[i]+=`<div class="tmeta aisug noen">🤖 ${E(r[0])}｜${E(t.slice(k+1))}</div>`});
    const w=adjWhy({d:day.d});if(w&&bodyA.length){const h=`<div style="grid-column:1/-1">${w}</div>`;if(fa>=0)bodyA[fa]+=h;else bodyA[0]=h+bodyA[0]}}catch(e){}
  {const CU=cuGet(day.d);if(CU.length&&bodyA.length){const sm=t=>{const m=String(t||"").match(/(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
    CU.forEach(x=>{const m=sm(x.t);let at=bodyA.length-1;if(m!=null){at=-1;plan.forEach((r,i)=>{const s0=sm(r[0]);if(s0!=null&&s0<=m)at=i})}
      const h=`<span class="t cu">${escA(x.t||"")}</span><span class="a cu noen"><div class="tl-h"><span class="tl-n">${escA(x.a||"")}</span><span class="cutag">自訂</span></div>${x.n?`<div class="tl-d">${escA(x.n)}</div>`:""}</span>`;
      if(at<0)bodyA[0]=h+bodyA[0];else bodyA[at]+=h})}}
  if(DT){const sr=dtSunrise(day);if(sr){let at=bodyA.length;for(let q=0;q<plan.length;q++){const m0=startMin(plan[q][0]);if(m0!=null&&m0>=sr.m){at=q;break}}bodyA.splice(at,0,sr.h)}}
  const body=bodyA.join("");
  const isOn=(t,a,f)=>isConf(day.d,a,f)||!!CF[cfKey(day.d,t,a)]||!!SHCF[cfKey(day.d,t,a)];const PL=plan.filter((r,i)=>!isConn(i)&&!isDrv(r[1])),nFix=PL.filter(([t,a,f])=>isConf(day.d,a,f)||!!SHCF[cfKey(day.d,t,a)]).length,nOn=PL.filter(([t,a,f])=>isOn(t,a,f)).length,showCf=DT||nFix;
  return `${KBLG}${false&&showCf?`<div class="cfbar"><span class="cfc">已確認 <b>${nOn}</b> / ${PL.length}</span>${DT?`<span>按圓圈確認</span>`:`<span>綠色 ✓ = 已確認</span>`}</div>`:""}${day.prof?hikeProf(day):""}<div class="sched rich">${body}</div>`;
}
const rows=p=>`<div class="sched">${EP(p).map(([t,a,f])=>{const kd=kindOf(t,a,f),kb="";return `<span class="t${TAGS[f]?" y":""}">${t}</span><span class="a${f?" "+f:""}${f==="n"||f==="w"||f==="g"?" y":""}">${TAGS[f]?`<span class="ytag">${TAGS[f]}</span>`:""}${kb}${a}</span>`}).join("")}</div>`;
/* D0 (Dorcas & Tebe): picked recommendations become the 10:00–18:00 timetable; picks saved on this device */
function wpickH(raw){if(!DT||!raw.wpick||cPicked(raw)!=="nowhale")return "";return raw.wpick.map(w=>{const on=(RECP[raw.d]||[]).includes("w:"+w.id);return `<label class="recpick"><input type="checkbox" data-recpick="${raw.d}|w:${w.id}"${on?" checked":""}><span class="vh">選</span></label><details><summary>${w.row}<span class="add">約 ${w.dur} 分鐘</span></summary><p>${w.at==="h"?"胡薩維克一帶":"米湖區"}（不觀鯨時第二部車可以去）</p></details>`}).join("")}
const recPicked=raw=>(RECP[raw.d]||[]).filter(id=>(raw.rec||[]).some(o=>o.id===id));
const optPicked=raw=>(RECP[raw.d]||[]).filter(id=>(raw.opt||[]).some(o=>o.id===id));
function optPlan(raw,day){
  const ids=optPicked(raw);if(!(DT||REAL)||!ids.length)return day;
  const tm=x=>{const [h,m]=x.split(":").map(Number);return h*60+m},tt=m=>`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
  const sh=(x,n)=>n?String(x).replace(/\b(\d{2}):(\d{2})\b/g,(_,h,m)=>tt(+h*60+ +m+n)):x;
  let plan=[...day.plan],arrive=day.arrive,miss=[];
  raw.opt.filter(o=>ids.includes(o.id)&&o.ins&&(!o.dt||DT)&&(!o.vw||o.vw.includes(viewId(raw)))).reverse().forEach(o=>{const s=o.ins,i=plan.findIndex(r=>s.anchor.test(r[1]));if(i<0){miss.push(o.t.split("（")[0]);return}
    let lab=s.at||s.label||"途中";if(!s.at&&s.dur!=null){const ends=String(plan[i][0]).match(/(\d{2}:\d{2})(?!.*\d{2}:\d{2})/);if(ends){const st=tm(ends[1])+(s.gap||0);lab=`${tt(st)}–${tt(st+s.dur)}`}}
    const row=[lab,o.d&&!(o.k&&SP[o.k])&&!(o.sp&&SP[o.sp])?`${s.row}<details class='stinfo'><summary>詳情</summary><p>${o.d}</p></details>`:s.row,"pk"];
    const RS=s.rows?s.rows.map(x=>[x[0],x[1],x[2]||"pk"]):[row];/* s.rows：一次插入幾行（例如 開車→景點→開車） */
    if(s.replace)plan.splice(i,1,...RS);else if(s.before)plan.splice(i,0,...RS);else plan.splice(i+1,0,...RS);
    const at=plan.indexOf(RS[RS.length-1]),na=arrive&&s.shift?sh(arrive,s.shift):arrive;
    plan=plan.map((r,j)=>{if(j<=at)return r;if(/晚餐/.test(r[1])&&/^\d{2}:\d{2}$/.test(r[0])&&na&&tm(r[0])>=tm(na)+15)return r;return [sh(r[0],s.shift||0),...r.slice(1)]});
    if(s.remove)plan=plan.filter(r=>RS.includes(r)||!s.remove.test(r[1]));
    arrive=na});
  if(miss.length)plan.push(["⚠",`這個版本排不到：${miss.join("、")}`,""]);
  return {...day,plan,arrive};
}
/* optional (可選) rows inside the timetable: picked ones are packed back to back, the rest dropped (Dorcas & Tebe version) */
const oKey=a=>"o:"+String(a).replace(/<[^>]*>/g,"").slice(0,24);
const oPicked=raw=>(RECP[raw.d]||[]).filter(x=>x.startsWith("o:"));
const cPicked=raw=>((RECP[raw.d]||[]).find(x=>x.startsWith("c:"))||"").slice(2);
/* D6 跟退潮時間：管理者填 Stokksnes 退潮時間（iceland-tide-6，會同步），蝙蝠山排在退潮前後；
   早上退潮 → 獨木舟照舊；中午退潮 → 先蝙蝠山，獨木舟改下晝；太遲／太早 → 用一般時間 */
const CHOICE_FN={tide6:(raw,day)=>tideD6(raw,day)};
/* 午餐／晚餐揀餐廳：撳時間表入面餐嗰行（尾有 ▾）彈出選擇；揀咗有詳情（SPKW）同導航；再撳已揀就取消。n＝行入面顯示嘅名，s＝一句簡介，q＝導航 */
/* 揀餐廳選項：由 DINE（每日安排）＋REST（餐廳資料）生成。選項 id（k／id／名）用嚟儲存揀選狀態，唔可以改；r＝餐廳 ID */
const MO={};for(const d in DINE){const mo=DINE[d].mo;if(!mo)continue;const M=MO[d]={};
  for(const ml in mo){const s=mo[ml];M[ml]={def:s.def,o:s.o.map(o=>{const R=REST[o.r]||{},n=o.n!=null?o.n:R.n,q=o.q!=null?o.q:(R.q||"");
    return o.k?{k:o.id,n,s:o.s,q,r:o.r}:o.id===n?{k:"",n,s:o.s,q,r:o.r}:{k:"",id:o.id,n,s:o.s,q,r:o.r}})}}}
const oid=o=>o.k||o.id||o.n;
/* 地圖餐廳標記跟返揀咗嘅餐廳：揀咗另一間（或者取消）就唔顯示原本個標記 */
function mealOn(d,m,n,id){try{const M=MO[d];if(!M)return true;
  const ms=({早:["早餐","早午餐"],午:["午餐","早午餐"],晚:["晚餐"]})[m]||[];const ml=ms.find(x=>M[x]);if(!ml)return true;
  const c=mselGet(d,ml);if(c==="")return true;const o=M[ml].o.find(x=>oid(x)===c);if(!o)return false;if(id&&o.r)return o.r===id;/* 有餐廳 ID 就用 ID；冇 ID（私人資料）先用名配對 */
  const W=s=>new Set((String(s||"").toLowerCase().match(/[a-zà-ÿðþæö']{4,}/g)||[]).filter(w=>!/^(hotel|hótel|restaurant|café|cafe|country|bistro)$/.test(w))),A=W(n);return [...W(o.n)].some(w=>A.has(w))}catch(e){return true}}
/* H0／D0／D1 Reykjavík 用餐：選項全部來自共用餐廳庫 DATA.RVK＋REST（按餐分類） */
try{const L=DATA.RVK.map(id=>({id,m:REST[id].rvk.m,n:REST[id].n,t:REST[id].rvk.t})),ML=DATA.RVK_ML,SPK=new Set(["graik","roast","bbp","hlemd","zhu","fine"]),DEF={"-5":{早午餐:"sandholt",午餐:"sandholt",晚餐:"svarta"},1:{早餐:"graik"}};
 [-5,0,1].forEach(d=>{const M=MO[d]=MO[d]||{};ML[d].forEach(m=>{const o=L.filter(r=>r.m.includes(m)).map(r=>({[SPK.has(r.id)?"k":"id"]:r.id,n:r.n,s:r.t,q:/^https?:/.test(REST[r.id].q||"")?REST[r.id].q:r.n.replace(/^划算・/,"").split(/[（(]/)[0].trim()+", Reykjavík",r:r.id}));/* REST 有直接 Google Maps 連結就用連結 */const x={def:(M[m]&&M[m].def)||(DEF[d]||{})[m]||"",o};M[m]=x;if(m==="午餐")M["早午餐"]={def:(DEF[d]||{})["早午餐"]||x.def,o}})})}catch(e){console.error(e)}
function mselGet(d,m){let S={};try{S=JSON.parse(store.get("iceland-meal")||"{}")||{}}catch(e){}const v=S[d+"|"+m];return v==null?MO[d][m].def:v}
function MSEL(d){try{const M=d&&MO[d.d];if(!M||!d.plan)return d;
  const plan=d.plan.map(r=>{const p=String(r[1]),mt=/^(早午餐|早餐|午餐|晚餐)/.exec(p);if(r[2]!=="m"||!mt||!M[mt[1]])return r;const c=mselGet(d.d,mt[1]),o=M[mt[1]].o.find(x=>oid(x)===c);return [r[0],o?`${mt[1]}：${o.n} ▾`:`${mt[1]}（可選） ▾`,r[2]]});
  return {...d,plan}}catch(e){return d}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-meal]");if(!b)return;e.preventDefault();e.stopPropagation();const [d,m,v]=b.dataset.meal.split("|");let S={};try{S=JSON.parse(store.get("iceland-meal")||"{}")||{}}catch(x){}S[d+"|"+m]=v;store.set("iceland-meal",JSON.stringify(S));{const sh=$("mealsheet");if(sh)sh.hidden=true}drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}},true);
/* 揀餐廳：Bottom Sheet（行程表只顯示時段、已揀餐廳、導航同「揀／更改」掣） */
function mealSheet(a){if(!REAL&&!DT)return false;/* 公眾版唯讀 */const SD=(a.closest&&a.closest("#today")&&typeof TODAY.d==="number")?TODAY.d:sel;/* 今日頁用今日嗰日，唔用行程頁選緊嘅日 */const t=a.textContent||"",mt=/(早午餐|早餐|午餐|晚餐)/.exec(t);if(!mt)return false;const M=MO[SD];if(!M||!M[mt[1]])return false;
 let sh=$("mealsheet");if(!sh){sh=document.createElement("div");sh.id="mealsheet";sh.className="msheet";sh.hidden=true;document.body.appendChild(sh);sh.addEventListener("click",e=>{if(e.target===sh||e.target.closest(".mpclose"))sh.hidden=true})}
 const ml=mt[1],cur=mselGet(SD,ml),m=document.createElement("div");m.className="msp dinpick noen";m.setAttribute("role","dialog");
 const S0=(()=>{try{return JSON.parse(store.get("iceland-meal")||"{}")||{}}catch(x){return {}}})(),oth=id=>Object.keys(S0).filter(k=>!k.startsWith(SD+"|")&&S0[k]===id).map(k=>dLab(+k.split("|")[0])).filter((v,i,A)=>A.indexOf(v)===i).join("、");
 m.style.cssText="";m.innerHTML=`<div class="dph">${M[ml].o.length} 間可選<small>再撳已揀嗰間就取消</small></div><ul>`+M[ml].o.map(o=>{const id=oid(o),on=id===cur,u=!o.q?"":/^https?:/.test(o.q)?o.q:"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(o.q),ot=oth(id);let dh="";try{dh=o.k&&SP[o.k]?spDetail(o.k):""}catch(x){}
  return `<li class="${on?"on":""}"><button type="button" data-meal="${SD}|${ml}|${on?"-":id}" aria-pressed="${on}"><b>${o.n}</b><small>${o.s}${ot?`<em>已揀：${ot}</em>`:""}</small></button>${u?`<a class="dpnav" href="${u}" target="_blank" rel="noopener">導航</a>`:""}${dh?`<details class="dsx dpd" data-spot="${o.k}"><summary title="詳情">ⓘ</summary>${dh}</details>`:""}</li>`}).join("")+`</ul>`;
 m.insertAdjacentHTML("afterbegin",`<div class="mph"><b>${dLab(SD)} ${ml}</b><button type="button" class="mpclose" aria-label="關閉">✕</button></div>`);sh.innerHTML="";sh.appendChild(m);sh.hidden=false;try{TIDY.all(m)}catch(x){}return true}
document.addEventListener("click",e=>{const pb=e.target.closest&&e.target.closest("[data-mpick]");if(pb){const a=pb.closest(".sched .a");if(a&&mealSheet(a)){e.preventDefault();e.stopPropagation()}return}
 if(e.target.closest("a,button,input,select,summary,details"))return;const a=e.target.closest(".sched .a");if(!a||!/▾/.test(a.textContent||""))return;if(mealSheet(a)){e.preventDefault();e.stopPropagation()}},true);
/* 預計退潮（2027-09-17 赫本）：用 2026 年 10–11 月預報的月潮間隙推算，接近滿月大潮；誤差約 ±1 小時，Stokksnes 在外海可能早少少 */
const TIDE_EST="10:10";
/* 選了「跟退潮」而退潮在早上：全組人已經早去蝙蝠山，不用再顯示「自己提早去影日出」 */
function tideEarly(){try{const raw=days.find(x=>x.d===6);if(!raw||viewId(raw)!=="tide")return false;const v=String(store.get("iceland-tide-6")||"")||TIDE_EST;const m=/^(\d{1,2}):(\d{2})$/.exec(v);if(!m)return false;const L=+m[1]*60+ +m[2];return L+90>=380&&Math.max(380,L-60)+60<=600&&Math.max(380,L-60)<480}catch(e){return false}}
function tideD6(raw,day){
  const T=x=>{const[h,m]=x.split(":").map(Number);return h*60+m},S=m=>`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
  const sv=String(store.get("iceland-tide-6")||""),est=!/^\d{1,2}:\d{2}$/.test(sv),v=est?TIDE_EST:sv,ok=true,base=day.plan,SUNSET=T("19:25"),DAWN=T("06:20");
  const warn=t=>({plan:[...base,["⚠",t,""]]});
  if(!ok)return warn("未填退潮時間：在下面「推薦／可選行程」填 Stokksnes 退潮時間，行程會自動跟住排");
  const L=T(v),VR=r=>[r,`Vestrahorn 蝙蝠山、Stokksnes 黑沙灘＋維京村落（退潮約 ${v}${est?"，預計，誤差約 ±1 小時":""}；前後 1 小時倒影最漂亮；入場先在 Viking Café 繳費）`,""];
  const iL=base.findIndex(r=>/^出發前往冰河湖/.test(r[1]));
  if(L+90<DAWN)return warn(`退潮 ${v} 太早（天未光），選「一般時間」`);
  let st=Math.max(DAWN,L-60);
  if(st+60<=T("10:00")){/* 上午：獨木舟照舊 11:30 */
    const en=Math.min(st+105,T("10:00")),early=st-15<T("07:30"),rows=[];
    rows.push(early?[S(st-50)+"–"+S(st-25),"早餐：預先準備早餐和熱飲，在住處簡單吃","m"]:[S(st-60)+"–"+S(st-25),"早餐：赫本住處自理","m"]);
    rows.push([S(st-15),"退房出發","c"]);rows.push(VR(S(st)+"–"+S(en)));
    if(en<T("09:45"))rows.push([S(en)+"–10:00","自由時間：Stokksnes 一帶再影，或者回赫本補給",""]);
    return {plan:[...rows,...base.slice(iL)]}}
  if(L<=T("14:30")){/* 中午退潮：先蝙蝠山，獨木舟改下晝 */
    const vs=L-60,ve=L+45,a=ve+75,k0=a+45,kS=k0+15,kE=kS+120,db=kE+15,rows=[];
    rows.push(["07:30–08:30","早餐：赫本住處自理","m"]);
    if(vs-25>T("09:15"))rows.push(["09:00–"+S(vs-25),"上午：Höfn 赫本自由時間（Ósland 小山散步、港口、超市補給）",""]);
    rows.push([S(vs-15),"退房出發","c"]);rows.push(VR(S(vs)+"–"+S(ve)));
    rows.push([S(ve),"出發前往冰河湖 Jökulsárlón（約 1 小時 15 分鐘）","c"]);
    rows.push([S(a)+"–"+S(a+40),"午餐：冰河湖 The Café，或自備野餐","m"]);
    rows.push([S(k0)+"–"+S(kS),"獨木舟集合地點報到及準備裝備","c"]);
    rows.push([S(kS)+"–"+S(kE),`冰河湖獨木舟（⚠ 要訂 ${S(kS)} 左右的班次；連換裝及講解約 2 小時）`,"c"]);
    if(db+30<=SUNSET+10)rows.push([S(db)+"–"+S(Math.min(db+60,SUNSET+10)),"Diamond Beach 鑽石沙灘（日落約 19:25）",""]);else rows.push(["⚠","獨木舟太遲完，Diamond Beach 改去 D8",""]);
    const ci=Math.max(Math.min(db+60,SUNSET+10),db)+20;rows.push([S(ci),"入住冰河湖附近住處（待定）","c"]);
    rows.push([S(Math.max(ci+45,T("19:30"))),"晚餐：住處或附近餐廳","m"]);
    if(kE>T("18:00"))rows.push(["⚠","獨木舟太遲完；可能沒有這麼晚的班次，和營運商確認",""]);
    return {plan:rows,arrive:S(ci)}}
  return warn(`退潮 ${v} 太遲，和獨木舟和日落撞，選「一般時間」（沒有倒影）`)}
function tideH(raw){if(raw.d!==6||!DT)return "";const v=String(store.get("iceland-tide-6")||"");/* 管理者：填了就取代預計時間 */
  return `<p class="rhint">Stokksnes 退潮時間（9/17；不填就用預計 ${TIDE_EST}）：<input type="time" data-tide="6" value="${escA(v)}" aria-label="Stokksnes 退潮時間"> <small>出發前大約一個月在 tide-forecast.com（Hornafjörður）查；網站時間是 GMT，即是冰島時間。只存在這部機。</small></p>`}
document.addEventListener("change",e=>{const c=e.target;if(!c.dataset||!c.dataset.tide)return;store.set("iceland-tide-"+c.dataset.tide,c.value||"");const y=window.scrollY;{drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}}try{window.scrollTo(0,y)}catch(err){}});
function choicePlan(raw,day){
  const id=cPicked(raw),o=DT&&raw.choice&&(!raw.choice.onlyView||viewId(raw)===raw.choice.onlyView)&&raw.choice.opts.find(x=>x.id===id);if(!o)return day;
  let plan=day.plan.filter(r=>!(o.drop||[]).some(re=>re.test(r[1])));
  plan=plan.map(r=>(o.norm||[]).some(re=>re.test(r[1]))?[r[0],r[1].replace(/^選法[一二]：/,""),"pk"]:r);
  if(o.plan)plan=o.plan.map(r=>[r[0],r[1],r[2]||""]);
  let fnArr=null;if(o.fn&&CHOICE_FN[o.fn]){const x=CHOICE_FN[o.fn](raw,{...day,plan});plan=x.plan;fnArr=x.arrive||null}
  if(o.swap){const i=plan.findIndex(r=>o.swap.re.test(r[1]));if(i>=0)plan.splice(i,1,...o.swap.rows.map(r=>[r[0],r[1],r[2]||"pk"]))}
  if(o.build&&raw.wpick){
    const tm=x=>{const [h,m]=x.split(":").map(Number);return h*60+m},tt=m=>`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
    const ids=[...(RECP[raw.d]||[]).filter(x=>x.startsWith("w:")).map(x=>x.slice(2))],sel=raw.wpick.filter(w=>ids.includes(w.id));
    const H=sel.filter(w=>w.at==="h"),M=sel.filter(w=>w.at==="m"),rows=[],warn=[],direct=!H.length;let t=tm(direct?"09:00":"10:45");const MEET=tm("17:10");const gP=(RECP[raw.d]||[]).includes("goda");
    const push=(a,b,txt,f)=>rows.push([b==null?tt(a):`${tt(a)}–${tt(b)}`,txt,f||"pk"]);
    const mvn=(lunch=false)=>{
      M.forEach(w=>{if(!lunch&&t>=tm("12:00")){push(t,t+45,"午餐：米湖區","m");t+=60;lunch=true}
        if(t+w.dur+15>MEET){warn.push(w.row);return}push(t,t+w.dur,w.row);t+=w.dur+15});
      if(!lunch){t=Math.max(t,tm("12:00"));if(t+45+15<=MEET){push(t,t+45,"午餐：米湖區","m");t+=60}}
      if(!M.length||t+30<MEET)push(t,MEET-15,M.length?"米湖區自由時間":"米湖區自由活動","");
      if(warn.length)rows.push(["⚠",`17:10 前做不，排不下：${warn.join("、")}`,""]);
      rows.push(["17:10","在 Hverir 和大隊會合","c"])};
    if(direct){/* no Húsavík extras: car 2 drives straight from Akureyri, Goðafoss is on the way */
      push(t,null,"第二部車由阿克雷里直接開去米湖區（不用去胡薩維克）","c");t+=45;
      if(gP){push(t,t+30,"眾神瀑布 Goðafoss（可選，順路）");t+=30+10}push(t,null,"開去米湖區（約 35 分鐘）","c");t+=35;mvn()}
    else{if(gP){push(tm("09:00"),null,"第二部車由阿克雷里出發，經 1 號公路去眾神瀑布","c");push(tm("09:45"),tm("09:45")+30,"眾神瀑布 Goðafoss（可選，順路）")}H.forEach(w=>{push(t,t+w.dur,w.row);t+=w.dur+15});
      if(M.length){let ate=false;if(t>=tm("12:15")){push(t,t+45,"午餐：胡薩維克港口","m");t+=60;ate=true}
        push(t,null,"開第二部車去米湖區（約 55 分鐘）","c");t+=55;mvn(ate)}}
    if(direct||M.length)plan=plan.filter(r=>!/^午餐：胡薩維克|^眾神瀑布/.test(r[1]));
    const k=plan.findIndex(r=>/^開第二部車：/.test(r[1]));if(k>=0)plan.splice(k,1,...rows);
  }
  return {...day,plan,...(fnArr||o.arrive?{arrive:fnArr||o.arrive}:{})};
}
function oPlan(raw,day){
  const picks=(DT||REAL)?oPicked(raw):[];if(!day.plan.some(r=>r[2]==="o"))return day;
  const tm=x=>{const [h,m]=x.split(":").map(Number);return h*60+m},tt=m=>`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
  const rng=r=>{const m=String(r[0]).match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);return m?[tm(m[1]),tm(m[2])]:null};
  const P=day.plan,out=[];let i=0;
  while(i<P.length){if(P[i][2]!=="o"){out.push(P[i]);i++;continue}
    let j=i;while(j<P.length&&P[j][2]==="o")j++;const grp=P.slice(i,j),a=rng(grp[0]),b=rng(grp[grp.length-1]);let t=a?a[0]:null;
    if(!picks.length){const lb=(grp.find(r=>r[3])||[])[3];if(lb)out.push([a&&b?`${tt(a[0])}–${tt(b[1])}`:grp[0][0],lb,""]);i=j;continue}   /* 沒有選可選活動：不寫「自由活動：自行安排」 */
    grp.filter(r=>picks.includes(oKey(r[1]))).forEach(r=>{const g=rng(r);if(t==null||!g){out.push([r[0],r[1],"pk"]);return}const d=g[1]-g[0];out.push([`${tt(t)}–${tt(t+d)}`,r[1],"pk"]);t+=d});
    i=j}
  return {...day,plan:out};
}
function recPlan(raw,day){
  day=optPlan(raw,oPlan(raw,choicePlan(raw,day)));
  if(!DT||!raw.rec)return day;const ids=recPicked(raw);if(!ids.length)return day;
  const tm=x=>{const [h,m]=x.split(":").map(Number);return h*60+m},tt=m=>`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
  const sel=raw.rec.filter(o=>ids.includes(o.id)).sort((a,b)=>a.ord-b.ord),hasLunch=sel.some(o=>o.lunch);
  let t=tm("10:00"),rows=[],warn=[];const END=tm("18:00"),GAP=15;
  const push=(a,b,txt,f,note)=>{rows.push([`${tt(a)}–${tt(b)}`,txt+(note?`（${note}）`:""),f||""])};
  sel.forEach((o,i)=>{
    if(!hasLunch&&!rows.some(r=>/^午餐/.test(r[1]))&&t>=tm("12:00")){push(t,t+60,"午餐：附近選一間","m");t+=60+GAP}
    let st=t;if(o.open&&st<tm(o.open))st=tm(o.open);if(st+o.dur>END){warn.push(o.row.split("（")[0].split("：")[0]);return}t=st;
    const end=t+o.dur;push(t,end,o.row,o.f,o.close&&end>tm(o.close)?`⚠ ${o.close} 關門，要早一點去`:"");
    t=end+GAP});
  if(!hasLunch&&!rows.some(r=>/^午餐/.test(r[1]))&&t<=tm("14:30")){push(t,t+60,"午餐：附近選一間","m");t+=60+GAP}
  if(warn.length)rows.push(["⚠",`時間不夠，排不下：${warn.join("、")}（18:00 前做不，可以減其他項目）`,""]);
  if(t-GAP<END-30)rows.push([`${tt(t-GAP)}–18:00`,"自由時間／回住處休息",""]);
  const i=day.plan.findIndex(r=>/^自由活動/.test(r[1]));if(i<0)return day;
  const plan=[...day.plan];plan.splice(i,1,...rows);return {...day,plan,recAuto:1};
}
document.addEventListener("change",e=>{const c=e.target;if(!c.dataset||!c.dataset.recpick)return;const k=c.dataset.recpick,q=k.indexOf("|"),d=k.slice(0,q),id=k.slice(q+1);const a=new Set(RECP[d]||[]);if(c.checked)a.add(id);else a.delete(id);RECP[d]=[...a];store.set("iceland-recp",JSON.stringify(RECP));const y=window.scrollY;{drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}}try{window.scrollTo(0,y)}catch(err){}});
document.addEventListener("change",e=>{const c=e.target;if(!c.dataset||!c.dataset.cpick)return;const k=c.dataset.cpick,q=k.indexOf("|"),d=k.slice(0,q),id=k.slice(q+1);RECP[d]=[...(RECP[d]||[]).filter(x=>!x.startsWith("c:")),"c:"+id];store.set("iceland-recp",JSON.stringify(RECP));const y=window.scrollY;{drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}}try{window.scrollTo(0,y)}catch(err){}});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-cclear]");if(!b)return;const d=b.dataset.cclear;RECP[d]=(RECP[d]||[]).filter(x=>!x.startsWith("c:"));store.set("iceland-recp",JSON.stringify(RECP));const y=window.scrollY;{drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}}try{window.scrollTo(0,y)}catch(err){}});
document.addEventListener("change",e=>{const sl=e.target.closest&&e.target.closest("select[data-sim]");if(!sl)return;SIMN[+sl.dataset.sim]=+sl.value;const y0=window.scrollY;renderPanel();try{window.scrollTo(0,y0)}catch(err){}});
document.addEventListener("click",e=>{const v=e.target.closest&&e.target.closest("[data-simb]");if(!v)return;const [d,bs]=v.dataset.simb.split("|");SIMB[+d]=bs;const y0=window.scrollY;renderPanel();try{window.scrollTo(0,y0)}catch(err){}});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-simreset]");if(!b)return;SIMN[+b.dataset.simreset]=0;SIMB[+b.dataset.simreset]="buf";const y0=window.scrollY;renderPanel();try{window.scrollTo(0,y0)}catch(err){}});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-recclear]");if(!b)return;{const k=b.dataset.recclear,keep=(RECP[k]||[]).filter(x=>/^sun/.test(x));if(keep.length)RECP[k]=keep;else delete RECP[k]}store.set("iceland-recp",JSON.stringify(RECP));const y=window.scrollY;{drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}}try{window.scrollTo(0,y)}catch(err){}});
/* collapsible sections in each day card; open state remembered on this device */
let SECSHUT=new Set();   /* 旅程期間自己收起「注意事項」就保持收起（只限今次打開網頁） */
let SECOPEN=new Set();try{SECOPEN=new Set(JSON.parse(store.get("iceland-sec")||"[]"))}catch(e){}
const SEC=(id,title,inner)=>String(inner).replace(/\s+/g,"")?`<details class="sec" data-sec="${id}"${SECOPEN.has(id)||(id==="info"&&!SECSHUT.has(id)&&(()=>{try{return HPHASE()===3}catch(e){return false}})())?" open":""}><summary>${title}</summary><div class="secb">${inner}</div></details>`:"";
document.addEventListener("toggle",e=>{const d=e.target;if(!d.classList||!d.classList.contains("sec"))return;if(d.open){SECOPEN.add(d.dataset.sec);SECSHUT.delete(d.dataset.sec)}else{SECOPEN.delete(d.dataset.sec);SECSHUT.add(d.dataset.sec)};store.set("iceland-sec",JSON.stringify([...SECOPEN]))},true);
/* 今日 mode: Iceland is UTC all year; ?now=2027-09-15T10:20Z lets you preview */
const TRIPY=2027;
const nowIS=()=>{try{const q=new URLSearchParams(location.search).get("now");if(q)return new Date(q)}catch(e){}return new Date()};
const dayRange=day=>{const m=[...String(day.date).matchAll(/(\d{1,2})\/(\d{1,2})/g)].map(x=>`${TRIPY}-${x[1].padStart(2,"0")}-${x[2].padStart(2,"0")}`);if(!m.length)return null;
  const r=String(day.date).match(/(\d{1,2})\/(\d{1,2})[^\d]*[–-]\s*(\d{1,2})\/(\d{1,2})/);return r?[m[0],m[1]]:[m[0],m[0]]};
const todayDay=()=>{const iso=nowIS().toISOString().slice(0,10);return days.find(d=>{const r=dayRange(d);return r&&iso>=r[0]&&iso<=r[1]})};
const fmtLeft=m=>m<60?`${m} 分鐘`:`${Math.floor(m/60)} 小時${m%60?` ${m%60} 分鐘`:""}`;
/* 有效行程行（跟版本、權限過濾，同行程頁時間表一樣用 EP）；k＝該行對應地點 */
const esc=x=>String(x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));   /* 提早定義：下一項首次渲染用到 */
const cl=x=>String(x).replace(/<[^>]*>/g,"").replace(/⟦[^⟧]*⟧/g,"").trim();   /* 純文字（去 HTML 及內部標記）；提早定義，今日行／下一項會喺首次渲染時用到 */
/* 主要行程行：唔計車程／出發／前往等輔助行（今日頁「下一項」「接下來」「明日首項」共用） */
const isMainRow=r=>{const t=String(r[0]||""),a=cl(r[1]);return !!a&&r[2]!=="m"?!(isDrv(a)||/^(前往|開車|開去|返回)/.test(a)||/^(出發|退房出發)/.test(a)&&!/[–-]/.test(t)):!!a};   /* 開去／前往有時段都係車程；「出發」只計單一時間（避免「出發健行 08:00–14:00」） */
function effRows(day){const ks=rowStops(day,day.plan),K=ks.filter((k,i)=>DT||day.plan[i][2]!=="y");return EP(day.plan,DSH(day.d)).map((r,i)=>({i,r,k:K[i]||null}))}
/* 今日「而家／下一項／日落」：行程頁今日行同今日頁下一項卡共用（SSOT） */
function nextInfo(day){
  const n=nowIS(),now=n.getUTCHours()*60+n.getUTCMinutes(),tm=x=>{const [h,m]=x.split(":").map(Number);return h*60+m},hm=x=>`${String(Math.floor(x/60)).padStart(2,"0")}:${String(x%60).padStart(2,"0")}`;
  const rows=effRows(day).map(({i,r,k})=>{const t=String(r[0]).match(/(\d{1,2}:\d{2})(?:\s*[–-]\s*(\d{1,2}:\d{2}))?/);return t?{i,k,f:r[2],m:isMainRow(r),a:tm(t[1]),b:t[2]?tm(t[2]):null,txt:String(r[1]).replace(/<[^>]*>/g,"").split("（")[0]}:null}).filter(Boolean);
  const cur=rows.find(r=>r.b!=null&&r.a<=now&&now<r.b),nx=rows.find(r=>r.a>now);
  const k=sunKey[day.d],ss=k?tm(sunAt(254+day.d,pts[k][2],pts[k][1],0)):null;
  const sh=t=>String(t).split(/[，；（(]/)[0];
  const M=rows.filter(r=>r.m),mcur=M.find(r=>r.b!=null&&r.a<=now&&now<r.b),mnx=M.find(r=>r.a>now);
  return {now,rows,cur,nx,M,mcur,mnx,dark:ss!=null&&now>=ss,hm,sh}}
/* 下一項（活動）＋下一站（景點）：今日頁卡同行程頁今日行共用判斷及標記 */
function nxHead(day,live){const I=nextInfo(day),E=esc,nx=live?I.nx:(I.M[0]||I.rows[0]||null);if(!nx)return {I,nx:null,st:null,h:""};
  const st=I.rows.slice(I.rows.indexOf(nx)).find(r=>r.k&&pts[r.k]&&r.f!=="m"&&!/^(出發|退房出發)/.test(r.txt))||null,left=live?nx.a-I.now:0;
  const h=`<div class="nxh"><b>${live?"下一項":"第一項"}</b>${live?`<span${left<=15?' class="soon"':""}>${fmtLeft(left)}後</span>`:""}</div><div class="nxm"><b>${I.hm(nx.a)}</b>${E(I.sh(nx.txt))}</div>${st&&st!==nx?`<div class="nxs">下一站 <b>${E(tripName(st.k))}</b></div>`:""}`;
  return {I,nx,st,h}}
function todayHTML(day){
  const td=todayDay();if(!td||td.d!==day.d)return "";
  const H=nxHead(day,true),dk=H.I.dark?`<div class="nxd late">已日落，不要再開長途</div>`:"";
  return H.h||dk?`<div class="today tdl noen">${H.h}${dk}</div>`:"";
}
setInterval(()=>{try{if(document.querySelector("#panel .today"))renderPanel()}catch(e){}},60000);
/* ---- 調整行程 (Dorcas & Tebe version) ---- */
const tmE=x=>{const m=String(x).match(/(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null},ttE=m=>`${String(Math.floor(((m%1440)+1440)%1440/60)).padStart(2,"0")}:${String(((m%60)+60)%60).padStart(2,"0")}`;
const shiftT=(t,n)=>String(t).replace(/(\d{1,2}):(\d{2})/g,(_,h,mi)=>ttE(+h*60+ +mi+n));
/* 基底行程有更新 → 自動清走舊的 DT 改動（備份在 iceland-edit-backups，可一鍵還原） */
/* 比較用：一行 = 時間｜內容（去走 HTML 和空白） */
const edKey=r=>String(r[0]||"").trim()+"｜"+String(r[1]||"").replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim();
const edBaseRows=raw=>{try{return EP(recPlan(raw,R(raw)).plan)}catch(e){return null}};
const edSame=(a,b)=>!!(a&&b)&&a.length===b.length&&a.every((r,i)=>edKey(r)===edKey(b[i]));
let EDCHK=0;
function edFresh(raw){const d=raw.d,ev=EDITS[d];if(!ev)return null;const cur=baseSig(raw),saved=store.get("iceland-edit-base-d"+d);if(saved===cur)return ev;
  if(EDCHK)return null;let same=false;EDCHK=1;try{same=edSame(ev,edBaseRows(raw))}finally{EDCHK=0}
  if(same){delete EDITS[d];try{EDSNAP&&delete EDSNAP[d]}catch(e){}store.set("iceland-edit-d"+d,"");store.set("iceland-edit-base-d"+d,"");try{syncMark("iceland-edit-d"+d);syncMark("iceland-edit-base-d"+d)}catch(e){}return null}
  try{const B=JSON.parse(store.get("iceland-edit-backups")||"[]");const js=JSON.stringify(ev);if(!B.some(x=>x.d===d&&JSON.stringify(x.rows)===js))B.unshift({d,t:Date.now(),base:saved||"",rows:ev});store.set("iceland-edit-backups",JSON.stringify(B.slice(0,20)))}catch(e){}
  delete EDITS[d];try{EDSNAP&&delete EDSNAP[d]}catch(e){}store.set("iceland-edit-d"+d,"");store.set("iceland-edit-base-d"+d,"");try{syncMark("iceland-edit-d"+d);syncMark("iceland-edit-base-d"+d)}catch(e){}return null}
function edRestore(i){let B=[];try{B=JSON.parse(store.get("iceland-edit-backups")||"[]")}catch(e){}const b=B[i];if(!b)return;const raw=days.find(x=>x.d===b.d);if(!raw)return;
  store.set("iceland-edit-d"+b.d,JSON.stringify(b.rows));store.set("iceland-edit-base-d"+b.d,baseSig(raw));B.splice(i,1);store.set("iceland-edit-backups",JSON.stringify(B));location.reload()}
function edBackupHTML(){let B=[];try{B=JSON.parse(store.get("iceland-edit-backups")||"[]")}catch(e){}if(!Array.isArray(B)||!B.length)return"";
  const L=edLogs(),fmt=t=>new Date(t).toLocaleString("zh-HK",{hour12:false,month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});
  const items=B.map((b,i)=>{const raw=days.find(x=>x.d===b.d),base=raw?edBaseRows(raw):null,rows=b.rows||[];
    const lg=L.find(e=>e.d===b.d&&e.t<=b.t&&e.after),when=lg?`改於 ${fmt(lg.t)}`:"改動時間不明";
    const bk=new Set((base||[]).map(edKey)),mk=new Set(rows.map(edKey));
    const mine=rows.filter(r=>!bk.has(edKey(r))),gone=(base||[]).filter(r=>!mk.has(edKey(r)));
    const same=base&&!mine.length&&!gone.length;
    const li=r=>`<li>${escA(String(r[0]||""))}　${escA(String(r[1]||"").replace(/<[^>]*>/g,""))}</li>`;
    const diff=same?`<p class="rhint">和現在行程一樣，沒有實際改動（可能只是按過「調整」或拖過次序）。可以直接刪除。</p>`
      :`<details class="edcmp"><summary>看有甚麼不同</summary>${mine.length?`<p class="rhint">只在你舊改動入面（${mine.length} 行）：</p><ul class="edmine">${mine.map(li).join("")}</ul>`:""}${gone.length?`<p class="rhint">現在行程有、你舊改動沒有（${gone.length} 行）：</p><ul class="edgone">${gone.map(li).join("")}</ul>`:""}</details>`;
    return `<li><b>D${b.d}</b>｜${when}｜清走於 ${fmt(b.t)}｜${rows.length} 行${diff}<div class="row"><button type="button" class="mini" data-edrestore="${i}">還原</button><button type="button" class="mini" data-eddel="${i}">刪除</button></div></li>`}).join("");
  return `<h4>已自動清走的舊改動（備份）</h4><p class="rhint">基底行程更新後，舊的「調整」副本會放在這裡。</p><ul class="edbk">${items}</ul><div class="row"><button type="button" class="mini" data-eddel="all">全部刪除</button></div>`}
function edPlan(raw,day){const ev=DT&&edFresh(raw);if(!ev)return day;const keys={};
  const plan=ev.map(r=>[r[0],r[1],r[2]||""]);const lastK=[...ev].reverse().find(r=>r[3]&&pts[r[3]]&&pts[r[3]][3]==="stay");
  return {...day,plan,ekeys:ev.map(r=>r[3]||""),arrive:lastK&&/^\d{1,2}:\d{2}$/.test(lastK[0])?lastK[0]:day.arrive,edited:1}}
function edSnap(){const o={};for(const d in EDITS)o[d]=JSON.stringify(EDITS[d]);return o}
let EDSNAP=edSnap();
/* 每次儲存：只寫改動了的日；同時加一筆改動記錄（之前／之後的行），記錄不會互相覆蓋 */
function edSave(){const now=edSnap(),log=[];
  new Set([...Object.keys(EDSNAP),...Object.keys(now)]).forEach(d=>{if((EDSNAP[d]||"")===(now[d]||""))return;
    const before=EDSNAP[d]?JSON.parse(EDSNAP[d]):null,after=now[d]?EDITS[d]:null;
    store.set("iceland-edit-d"+d,after?JSON.stringify(after):"");
    log.push({d:+d,t:Date.now(),before:before?before.map(r=>r.slice(0,3)):null,after:after?after.map(r=>r.slice(0,3)):null})});
  if(log.length)store.set("iceland-edit-log-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),JSON.stringify(log));
  if((store.get("iceland-edit")||"{}")!=="{}")store.set("iceland-edit","{}");
  EDSNAP=now}
function edLogs(){const L=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/^iceland-edit-log-/.test(k))continue;const x=JSON.parse(localStorage.getItem(k)||"null");if(Array.isArray(x))x.forEach(e=>L.push(e))}}catch(e){}return L.sort((a,b)=>b.t-a.t)}
function logHTML(d){const L=edLogs().filter(e=>e.d===+d).slice(0,10);if(!L.length)return "";
  const rowsTxt=a=>(a||[]).map(r=>r.filter(Boolean).join("　")).join(" ／ ");
  return `<details class="edlog"><summary>改動記錄（最近 ${L.length} 筆）</summary><ul>${L.map(e=>`<li>${new Date(e.t).toLocaleString("zh-HK",{hour12:false})}：${e.before?e.before.length:0} 行 → ${e.after?e.after.length:0} 行<br><small>之前：${escA(rowsTxt(e.before))}</small></li>`).join("")}</ul></details>`}
function edStart(raw){const day=recPlan(raw,R(raw)),plan=EP(day.plan),ks=rowStops(day,plan);
  if(!EDITS[raw.d])store.set("iceland-edit-base-d"+raw.d,baseSig(raw));if(!EDITS[raw.d])EDITS[raw.d]=plan.map((r,i)=>[r[0],String(r[1]).replace(/<[^>]*>/g,""),r[2]||"",ks[i]||""]);EDITING=raw.d;edSave()}
function edWarn(raw,day){if(!DT||!EDV()[raw.d])return "";const W=[],P=day.plan;let pe=null;
  P.forEach(r=>{const a=tmE(r[0]),m=String(r[0]).match(/[–-]\s*(\d{1,2}:\d{2})/),b=m?tmE(m[1]):null;if(a==null)return;
    if(pe!=null&&a<pe&&!/^(不|選法)/.test(r[1])&&!r[2])W.push(`${r[0]} ${String(r[1]).split("（")[0]}：和上一項時間重疊`);
    const bk=String(r[1]).match(/預約\s*(\d{1,2}:\d{2})/);if(bk&&tmE(bk[1])!==a)W.push(`${String(r[1]).split("（")[0]}：預約是 ${bk[1]}，現在排了 ${ttE(a)}`);
    pe=b!=null?b:a});
  const k=sunKey[raw.d];if(k&&day.arrive){const ss=tmE(sunAt(254+raw.d,pts[k][2],pts[k][1],0)),ar=tmE(day.arrive);if(ar!=null&&ss-ar<20)W.push(`到住處 ${day.arrive}，${ss-ar<0?"已經過了":"太貼近"}日落（${ttE(ss)}）`)}
  return `<div class="edw${W.length?" bad":""}"><b>${SHARED?"你正在看別人分享的方案（只供看）":"已經手動調整過"}</b>${W.length?`<ul>${W.map(x=>`<li>${x}</li>`).join("")}</ul>`:"<span>：沒有發現時間衝突</span>"}</div>`}
/* ---- 一鍵優化: lock confirmed / booked / check-in / check-out rows, reorder the rest by shortest drive,
   re-time with drive + original stay length, place lunch 12:00–13:30, check 09:00 / sunset / gravel; preview before applying ---- */
const OPLOCK=/退房|入住|check.?in|check.?out|取車|還車|預約|已訂|已確認|集合|航班|起飛|下機/i,OPLUNCH=/^(午餐|lunch)/i,GRAVELK=new Set(["kolu"]);
let OPTR=null;
function opLeg(raw,a,b){if(!a||!b||a===b)return 0;const l=R(raw).legs.find(l=>(l.a===a&&l.b===b)||(l.a===b&&l.b===a));return dT(l?l.m:estM(a,b),b)}
function opDur(r,def){const m=String(r[0]).match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);return m?Math.max(0,tmE(m[2])-tmE(m[1])):def}
const opKey=r=>r[3]&&pts[r[3]]?r[3]:null;
function opDrive(raw,rows){let t=0,last=null;rows.forEach(r=>{const k=opKey(r);if(k){if(last&&k!==last)t+=opLeg(raw,last,k);last=k}});return t}
function optimise(raw){
  const ev=EDITS[raw.d].map(r=>r.slice()),W=[];
  const hard=r=>OPLOCK.test(r[1])||isConf(raw.d,r[1],r[2])||(opKey(r)&&pts[r[3]][3]==="stay");
  const lunch=[],seq=[];
  ev.forEach((r,i)=>{if(OPLUNCH.test(String(r[1]).trim())&&!hard(r)){lunch.push(r);return}
    if(i===0||hard(r))seq.push({lock:1,hard:hard(r),rows:[r],k:opKey(r)});
    else if(opKey(r))seq.push({lock:0,rows:[r],k:r[3]});
    else seq[seq.length-1].rows.push(r)});
  if(seq.every(x=>x.lock)&&!lunch.length)return {d:raw.d,rows:ev,W:[],before:opDrive(raw,ev),after:opDrive(raw,ev),arrive:null,ss:null,allLocked:1};
  const out=[];let i=0;const l0=R(raw).legs[0];
  const lastKey=()=>{for(let j=out.length-1;j>=0;j--)if(out[j].k)return out[j].k;return l0?l0.a:null};
  while(i<seq.length){if(seq[i].lock){out.push(seq[i]);i++;continue}
    let j=i;while(j<seq.length&&!seq[j].lock)j++;const run=seq.slice(i,j),from=lastKey(),to=(seq.slice(j).find(x=>x.k)||{}).k||null;
    const cost=o=>{let c=0,p=from;o.forEach(x=>{c+=opLeg(raw,p,x.k);p=x.k});return c+(to?opLeg(raw,p,to):0)};
    let best=run;
    if(run.length>1&&run.length<=7){const perm=a=>a.length<2?[a]:a.flatMap((x,n)=>perm([...a.slice(0,n),...a.slice(n+1)]).map(q=>[x,...q]));let bc=cost(run);perm(run).forEach(o=>{const c=cost(o);if(c<bc){bc=c;best=o}})}
    else if(run.length>7){const left=[...run];best=[];let p=from;while(left.length){left.sort((a,b)=>opLeg(raw,p,a.k)-opLeg(raw,p,b.k));const x=left.shift();best.push(x);p=x.k}}
    out.push(...best);i=j}
  const rows=[];let cur=null,last=null,ate=!lunch.length,arrive=null;
  const putLunch=()=>{lunch.forEach(r=>{const rr=r.slice(),d=opDur(r,60);if(opKey(r)){if(last&&cur!=null)cur+=opLeg(raw,last,r[3]);last=r[3]}
      if(cur!=null&&tmE(r[0])!=null){rr[0]=`${ttE(cur)}–${ttE(cur+d)}`;if(cur<11*60+30||cur>13*60+30)W.push(`午餐排了 ${ttE(cur)}，不在 12:00–13:30 之內`);cur+=d}rows.push(rr)});ate=true};
  out.forEach((it,n)=>{
    if(!ate&&cur!=null&&n>0&&(cur>=11*60+30||(it.k&&pts[it.k][3]==="stay")||(cur>=11*60&&it.k&&cur+opLeg(raw,last,it.k)>13*60+30)))putLunch();
    let delta=0;
    it.rows.forEach((r,m)=>{const rr=r.slice(),t0=tmE(r[0]),rng=opDur(r,null)!=null,k=opKey(r),dur=opDur(r,it.lock||m>0?0:20);
      if(k){if(last&&cur!=null&&k!==last)cur+=opLeg(raw,last,k);last=k;if(pts[k][3]==="stay"&&cur!=null)arrive=cur}
      if(t0==null){rows.push(rr);return}
      if(m>0&&!k){const nt=shiftT(r[0],delta);rows.push([nt,...r.slice(1)]);const e=tmE(String(nt).split(/[–-]/).pop());if(e!=null&&cur!=null)cur=Math.max(cur,e);return}
      if(cur==null){cur=t0;if(n===0&&cur<9*60&&/出發|取車|退房/.test(r[1])){W.push(`出發 ${ttE(cur)} 早過 09:00，已改做 09:00`);cur=9*60}delta=cur-t0;rr[0]=shiftT(r[0],delta);rows.push(rr);cur+=dur;return}
      if(it.hard&&m===0){if(cur>t0+15)W.push(`${String(r[1]).split(/[（(；：]/)[0]}：預計 ${ttE(cur)} 先到，遲過固定時間 ${ttE(t0)}`);if(k&&pts[k][3]==="stay")arrive=cur;delta=0;cur=Math.max(cur,t0)+dur;rows.push(rr);return}
      delta=cur-t0;rr[0]=rng?`${ttE(cur)}–${ttE(cur+dur)}`:ttE(cur);rows.push(rr);cur+=dur})});
  if(!ate)putLunch();
  rows.forEach(r=>{const k=opKey(r);if((k&&GRAVELK.has(k))||/[經行]碎石路/.test(r[1]))W.push(`${k?pts[k][0]:String(r[1]).split(/[（(]/)[0]}：要經碎石路`)});
  const sk=sunKey[raw.d],ss=sk?sunAt(254+raw.d,pts[sk][2],pts[sk][1],0):null;if(ss&&arrive!=null&&tmE(ss)-arrive<20)W.push(`預計 ${ttE(arrive)} 先到住處，${tmE(ss)-arrive<0?"已經":"太貼近"}日落（${ss}）`);
  if(lunch.length===0)W.push("這天沒有「午餐」行，沒有自動排午餐");
  return {d:raw.d,rows,W:[...new Set(W)],before:opDrive(raw,ev),after:opDrive(raw,rows),arrive:arrive!=null?ttE(arrive):null,ss,allLocked:seq.every(x=>x.lock)}}
function opHTML(){if(!OPTR||OPTR.d!==EDITING)return "";const o=OPTR,ev=EDITS[o.d];
  const li=(r,mv)=>`<li${mv?' class="mv"':""}>${escA(r[0]||"")}　${escA(String(r[1]).split(/[（(]/)[0])}</li>`,same=JSON.stringify(ev)===JSON.stringify(o.rows);
  return `<div class="opcmp"><h4>⚡ 一鍵優化：先比較，再決定</h4>${o.allLocked?`<p class="opsum">這天全部行程已確認或有預約，沒有東西可以郁。</p>`:""}
   <p class="opsum">車程（預留時間）：${fmt(o.before)} → <b>${fmt(o.after)}</b>${o.after<o.before?`（省 ${fmt(o.before-o.after)}）`:""}${o.arrive?`・預計 ${o.arrive} 到住處${o.ss?`（日落 ${o.ss}）`:""}`:""}</p>
   ${o.W.length?`<ul class="opw">${o.W.map(x=>`<li>⚠ ${escA(x)}</li>`).join("")}</ul>`:o.allLocked?"":`<p class="opsum">✓ 09:00 後出發、日落前到、沒有碎石路</p>`}
   <div class="opcols"><div><h5>原本</h5><ol>${ev.map(r=>li(r)).join("")}</ol></div><div><h5>優化後（藍色 = 有改）</h5><ol>${o.rows.map((r,i)=>li(r,!ev[i]||ev[i][1]!==r[1]||ev[i][0]!==r[0])).join("")}</ol></div></div>
   <div class="edbar">${same?`<span>原本已經是最順，不用改</span>`:`<button type="button" class="mini edone" data-ed="opok">套用優化</button>`}<button type="button" class="mini" data-ed="opno">取消</button></div>
   <p class="rhint">已確認、有預約、入住退房、取還車不郁；其餘按最短車程重排。</p></div>`}
/* ===== 行程時間模擬（只限管理者）：揀提早／延後出發，睇預約趕唔趕得切。
   暫時、唔儲存、唔改原本行程或預約；重設即還原。預約／固定時間（AT.lock）永遠不郁；
   趕唔切先按次序建議：休息／自由時間 → 略過可選景點 → 縮短景點（最多縮到約六成）→ 縮短用餐（最少 30 分鐘）。 */
const SIMN={},SIMB={};   /* SIMB：車程基準，預設「行程預算」(buf)；可轉「導航時間」(nav) */
const SIM={
  fx:a=>AT.lock.test(actTx(a))&&!/出發/.test(a),
  rest:a=>/休息|自由活動|自訂行程|空檔|自選/.test(a),
  r5:x=>Math.round(x/5)*5,
  hm:x=>{x=((x%1440)+1440)%1440;return String(Math.floor(x/60)).padStart(2,"0")+":"+String(x%60).padStart(2,"0")},
  run(raw,n,bs){let day;try{day=R(raw)}catch(e){day=raw}const pl=EP(day.plan||[],0),di=depI(pl);if(di<0)return null;
    /* 車程：有路段資料就用（導航時間＝原始分鐘；行程預算＝加 DRV 路段緩衝），冇就當原本兩行之間嘅時間都係路程 */
    const ks=(()=>{try{return rowStops(day,day.plan||[])}catch(e){return []}})().slice(),LG=(day.legs||[]).filter(l=>!l.c2&&l.m);
    ks.forEach((k,i)=>{if(!k||i===di||!AT.isMove(String(pl[i]&&pl[i][1]||"")))return;const j=pl.findIndex((r,x)=>x>i&&!ks[x]&&r[2]!=="y"&&AT.span(r[0])&&!AT.isMove(r[1]));if(j>0){ks[j]=k;ks[i]=null}});
    const rk=new Set(ks.filter(Boolean));
    const legTo=(a,k)=>{const i0=LG.findIndex(l=>l.a===a);if(i0<0)return null;let m=0;for(let i=i0;i<LG.length&&i<i0+4;i++){if(i>i0&&LG[i].a!==LG[i-1].b)return null;m+=LG[i].m;if(LG[i].b===k)return m;if(rk.has(LG[i].b))return null}return null};
    const trav={};{let pk=ks[di]||(typeof stopsOf==="function"?stopsOf(day)[0]:null);ks.forEach((k,i)=>{if(i<=di||!k)return;const m=pk?legTo(pk,k):null;if(m)trav[i]=bs==="nav"?m:DRV.buf(m,DRV.kind(k,String(pl[i]&&pl[i][1]||""),m));pk=k})}
    const rows=pl.map((r,i)=>{const a=String(r[1]).replace(/<[^>]*>/g,"").replace(/⟦[^⟧]*⟧/g,""),sp=AT.span(r[0]);return {i,a,nm:a.split(/[（(]/)[0].trim(),f:r[2]||"",sp}}).filter(x=>x.sp&&x.f!=="y");
    const k0=rows.findIndex(x=>x.i>=di);if(k0<0)return null;
    rows.forEach((x,k)=>{x.d=x.sp.e-x.sp.s;const g0=k?x.sp.s-rows[k-1].sp.e:0;
      /* 由上一行完到呢行開始：有車程資料就計車程（其餘係空檔，可以用嚟追時間）；開車行本身嘅車程計喺下一行 */
      x.g=trav[x.i]!=null?trav[x.i]:Math.max(0,g0);x.ns=x.sp.s;x.ne=x.sp.e;x.cut=0;x.skip=0;
      x.mv=AT.isMove(x.a);x.fix=k>k0&&this.fx(x.a);x.dl=x.sp.s;x.meal=x.f==="m";x.opt=x.f==="o"||/可選/.test(x.a)});
    /* 報到時間（例如「11:30 前報到」）早過活動時間，就用報到時間做死線 */
    rows.forEach((x,k)=>{if(!x.fix)return;const tx=x.a+" "+(rows[k-1]?rows[k-1].a:""),m=tx.match(/(\d{1,2}):(\d{2})\s*前(?:到[^\s，；）]*)?報到/);if(m){const t=+m[1]*60+ +m[2];if(t<x.sp.s&&t>x.sp.s-120)x.dl=t}});
    for(let k=0;k<=k0;k++){rows[k].ns=rows[k].sp.s+n;rows[k].ne=rows[k].sp.e+n}
    let a=k0,res={late:0,adj:0,rows,fixed:[]};
    while(a<rows.length-1){let f=rows.findIndex((x,k)=>k>a&&x.fix);const end=f<0?rows.length:f,lo=a===k0?Math.min(n,0):0;
      /* 彈性行：唔早過原本時間（提早出發就最多早 n 分鐘），遲咗就順延 */
      const lay=()=>{let cur=rows[a].ne;for(let k=a+1;k<end;k++){const x=rows[k];x.ns=Math.max(x.sp.s+lo,cur+x.g);x.ne=x.ns+(x.skip?0:x.d-x.cut);cur=x.ne}return cur};
      let cur=lay();
      if(f>=0){const F=rows[f];let need=cur+F.g-F.dl;
        if(need>0){const mid=rows.slice(a+1,end).filter(x=>!x.mv&&x.d>0).sort((p,q)=>q.d-p.d);
          const steps=[[x=>this.rest(x.a)&&!x.meal,x=>x.d,0],[x=>x.opt&&!x.meal,x=>x.d,1],[x=>!x.meal&&!x.opt&&!this.rest(x.a),x=>x.d-Math.max(10,this.r5(x.d*.6)),0],[x=>x.meal,x=>x.d-Math.max(30,this.r5(x.d*.7)),0]];
          for(const [ok,cap,sk] of steps){for(const x of mid){cur=lay();need=cur+F.g-F.dl;if(need<=0)break;if(!ok(x)||x.skip)continue;const c=Math.max(0,cap(x)-x.cut);if(c<=0)continue;
              const o=[x.skip,x.cut];if(sk){x.skip=1;x.cut=x.d}else{x.cut+=Math.min(c,Math.ceil(need/5)*5)}
              const n2=lay()+F.g-F.dl;if(n2>=need){x.skip=o[0];x.cut=o[1]}else{if(!sk&&n2<0){x.cut=Math.max(o[1],x.cut+Math.floor(n2/5)*5)}res.adj=1}}}
          cur=lay()}
        const arr=cur+F.g,av=F.dl-arr;F.arr=arr;F.av=av;if(av<0)res.late=Math.max(res.late,-av);F.ns=F.sp.s;F.ne=F.sp.e;res.fixed.push(F);a=f}
      else a=rows.length-1}
    res.st=res.late?"bad":res.adj?"adj":"ok";return res},
  html(raw){const n=SIMN[raw.d]||0,bs=SIMB[raw.d]||"buf",E=DOCX.esc;let opts="";for(let v=-60;v<=60;v+=5)opts+=`<option value="${v}"${v===n?" selected":""}>${v>0?"延後 ":v<0?"提早 ":""}${v?Math.abs(v)+" 分鐘":"原本時間"}</option>`;
    const head=`<div class="simh"><b>行程時間模擬</b><label>出發 <select data-sim="${raw.d}">${opts}</select></label><span class="seg simseg"><button type="button" data-simb="${raw.d}|buf" aria-pressed="${bs==="buf"}" title="按當日行程鬆緊、景點數量同活動安排加入緩衝後嘅規劃車程">行程預算</button><button type="button" data-simb="${raw.d}|nav" aria-pressed="${bs==="nav"}" title="Google Maps 原始預計行車時間">導航時間</button></span>${n||bs!=="buf"?`<button type="button" class="mini" data-simreset="${raw.d}">重設</button>`:""}</div>`;
    const r=this.run(raw,n,bs);if(!r)return `<div class="simbox noen">${head}<p class="rhint">呢日冇出發時間，模擬唔到。</p></div>`;
    const L={ok:"🟢 行程仍然可行",adj:"🟡 部分景點時間要調整",bad:"🔴 有預約可能趕唔切"}[r.st];
    const li=r.rows.map(x=>{const ch=x.ns!==x.sp.s||x.ne!==x.sp.e,t0=AT.span&&this.hm(x.sp.s),t1=this.hm(x.ns);let tag="",c="";
      if(x.fix){const fl=(/未預約/.test(x.a)?"目標時間（未預約）":"預約固定")+(x.dl<x.sp.s?`（${this.hm(x.dl)} 前報到）`:"");tag=x.av>0?`${fl}・預計 ${this.hm(x.arr)} 到，尚餘 ${x.av} 分鐘`:x.av===0?`${fl}・預計 ${this.hm(x.arr)} 準時到，冇額外緩衝`:`${fl}・預計 ${this.hm(x.arr)} 到，可能遲 ${-x.av} 分鐘`;c=x.av>=0?"ok":"bad"}
      else if(x.skip){tag="建議略過";c="adj"}else if(x.cut){tag=`${x.meal?"用餐":this.rest(x.a)?"休息":"停留"}縮短 ${x.cut} 分鐘`;c="adj"}
      else if(!ch)return "";
      return `<li class="${c}"><span class="stm">${t0}${t1!==t0?` → ${t1}`:""}</span><span class="snm">${E(x.nm)}</span>${tag?`<em>${E(tag)}</em>`:""}</li>`}).join("");
    return `<div class="simbox noen sim-${r.st}">${head}<p class="simst">${L}</p><ol class="siml">${li}</ol><p class="rhint">按${bs==="nav"?"導航時間":"行程預算"}計。只係模擬：原本行程同預約時間冇改，亦唔係畀團友遲到；撳「重設」還原。</p></div>`}};
function shiftBar(d){const raw=days.find(x=>x.d===d);return raw?SIM.html(raw):""}
function edBar(raw){if(SHARED)return "";const ed=!!EDITS[raw.d];
  return `${shiftBar(raw.d)}<div class="edbar"><button type="button" class="mini" data-ed="start" data-d="${raw.d}">修改內容</button>${ed?`<button type="button" class="mini" data-ed="reset" data-d="${raw.d}">還原原版</button><button type="button" class="mini" data-ed="copy" data-d="${raw.d}">傳給 Claude</button><button type="button" class="mini" data-ed="share">分享方案連結</button>`:""}</div>`}
/* 讀 Google Maps 連結或座標：!3d!4d（地點本身）> q=/ll= > @中心點 > 純座標 > 度分秒 */
function parseLoc(s0){let s=String(s0||"").replace(/\+/g," ");try{s=decodeURIComponent(s)}catch(e){}s=s.trim();if(!s)return {err:"請貼 Google Maps 連結或座標"};
  if(/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(s)&&!/-?\d+\.\d+\s*,\s*-?\d+\.\d+/.test(s))return {err:"短連結（maps.app.goo.gl）網頁讀不到座標：請在 Google Maps 按住個地點，複製上面顯示的座標再貼過來；或者在電腦打開該連結，複製網址列的長連結"};
  const N="(-?\\d{1,3}(?:\\.\\d+)?)";let m,lat,lon;
  if((m=s.match(new RegExp("!3d"+N+"!4d"+N))))[lat,lon]=[+m[1],+m[2]];
  else if((m=s.match(new RegExp("[?&](?:q|query|ll|destination|center|daddr)="+N+"\\s*,\\s*"+N))))[lat,lon]=[+m[1],+m[2]];
  else if((m=s.match(new RegExp("@"+N+","+N))))[lat,lon]=[+m[1],+m[2]];
  else if((m=s.match(new RegExp("^\\s*\\(?"+N+"\\s*[,，\\s]\\s*"+N+"\\)?\\s*$"))))[lat,lon]=[+m[1],+m[2]];
  else if((m=s.match(/(\d{1,3})°\s*(\d{1,2})['′]\s*([\d.]+)["″]?\s*([NS])[\s,]+(\d{1,3})°\s*(\d{1,2})['′]\s*([\d.]+)["″]?\s*([EW])/i))){lat=(+m[1]+m[2]/60+m[3]/3600)*(/s/i.test(m[4])?-1:1);lon=(+m[5]+m[6]/60+m[7]/3600)*(/w/i.test(m[8])?-1:1)}
  else return {err:"找不到座標：請貼完整 Google Maps 連結，或者「64.1466, -21.9426」這麼的座標"};
  if(lat<0&&lon>60&&lon<70)[lat,lon]=[lon,lat];
  if(!(Math.abs(lat)<=90&&Math.abs(lon)<=180))return {err:"座標不正確"};
  const nm=(s.match(/\/place\/([^/@?]+)/)||[])[1];
  return {lat,lon,name:nm?nm.replace(/\s+/g," ").trim():"",far:!(lat>63&&lat<67&&lon>-25&&lon<-13)}}
/* 調次序之後重新計時：每行保留原本停留時間；前一行沒有變就保留原本的間隔，前一行變了先估車程（中間有「沿…公路」那類車程行就不再加）；有預約時間的行不會早過預約 */
const endOfR=r=>{const m=String(r[0]).match(/[–-]\s*(\d{1,2}:\d{2})/);return m?tmE(m[1]):tmE(r[0])};
function gapSnap(ev){const sn=new Map();let t=null;ev.forEach((r,j)=>{const a=tmE(r[0]);sn.set(r,{prev:j?ev[j-1]:null,gap:a!=null&&t!=null?a-t:null});if(a!=null)t=endOfR(r)});return sn}
function retime(ev,lo,sn){if(!EDAUTO||!ev.length)return;sn=sn||new Map();
  let t=null,pk=null;for(let j=lo-1;j>=0;j--){if(t==null&&tmE(ev[j][0])!=null)t=endOfR(ev[j]);if(pk==null&&ev[j][3]&&pts[ev[j][3]])pk=ev[j][3];if(t!=null&&pk!=null)break}
  for(let j=Math.max(0,lo);j<ev.length;j++){const r=ev[j],a=tmE(r[0]),hasK=r[3]&&pts[r[3]];if(a==null){if(hasK)pk=r[3];continue}
    const m=String(r[0]).match(/[–-]\s*(\d{1,2}:\d{2})/),dur=m?((tmE(m[1])-a+1440)%1440):0;
    if(t==null){t=a+dur;if(hasK)pk=r[3];continue}
    const info=sn.get(r),pv=j?ev[j-1]:null;let gap;
    if(info&&info.prev===pv&&info.gap!=null)gap=info.gap;
    else if(hasK&&pk&&pk!==r[3]&&!(pv&&isDrv(pv[1])))gap=estM(pk,r[3]);
    else gap=info&&info.gap!=null?Math.max(0,Math.min(info.gap,30)):10;
    const bk=String(r[1]).match(/預約\s*(\d{1,2}:\d{2})/);let st=t+gap;if(bk)st=Math.max(st,tmE(bk[1]));
    r[0]=m?`${ttE(st)}–${ttE(st+dur)}`:ttE(st);t=st+dur;if(hasK)pk=r[3]}}
function upListHTML(){const ks=Object.keys(UPTS);if(!ks.length)return "";return `<ul class="uplist">${ks.map(k=>`<li>${escA(UPTS[k][0])}（${(+UPTS[k][2]).toFixed(4)}, ${(+UPTS[k][1]).toFixed(4)}）<button type="button" class="mini" data-ed="delloc" data-k="${k}">刪除</button></li>`).join("")}</ul>`}
let EDPICK=null;
/* 由行的文字自動選地圖站點：選最長的地名配對（中文名、英文名、短名），吃飯／車程行不會配 */
let AKN=null;function autoKey(txt){const t=String(txt||"");if(!t||isDrv(t)||/^(早餐|午餐|晚餐|小吃)/.test(t))return "";
  if(!AKN){AKN=[];Object.keys(pts).forEach(k=>{if(/^via/.test(k))return;const full=pts[k][0],base=full.replace(/（.*?）/g,"").trim(),lat=base.replace(/[\u3000-\u9fff\uff00-\uffef]+/g," ").replace(/\s+/g," ").trim(),names=new Set([base,N[k]||"",lat,lblEn(full)||"",...(full.match(/（[A-Za-zÁÉÍÓÚÝÞÆÖáéíóúýþæöð][^）]{3,}）/g)||[]).map(x=>x.slice(1,-1)),...(base.match(/[\u4e00-\u9fff·・]{2,}/g)||[])].map(x=>String(x).trim()).filter(x=>/[\u4e00-\u9fff]{2,}/.test(x)||x.length>=5));names.forEach(n=>AKN.push([n,k]))});AKN.sort((a,b)=>b[0].length-a[0].length)}
  const hit=AKN.find(([n])=>t.includes(n));return hit?hit[1]:""}
function editorHTML(raw,day){const ev=EDITS[raw.d],top=[...new Set([...ev.map(r=>r[3]),...(R(raw).legs||[]).flatMap(l=>[l.a,l.b])].filter(k=>k&&pts[k]))],opts=Object.keys(pts).filter(k=>!/^via/.test(k)).sort((a,b)=>pts[a][0].localeCompare(pts[b][0],"zh-Hant"));
  return `<div class="editor"><p class="rhint"><b>修改 ${dLab(raw.d)}</b>：按住 ≡ 拖動排序。</p>
   <div class="edbar edtop"><button type="button" class="mini" data-ed="add">＋ 加一行</button><button type="button" class="mini" data-ed="opt">一鍵優化</button><label class="eauto"><input type="checkbox" id="edauto"${EDAUTO?" checked":""}> 改時間或者調次序時，之後的行程自動重新計時</label><button type="button" class="mini edone" data-ed="done">完成</button></div>
   ${ev.map((r,i)=>`<div class="er" data-i="${i}"><input class="et" value="${escA(r[0])}" aria-label="時間"><input class="ea" value="${escA(r[1])}" aria-label="內容">
     ${EDPICK===i?`<select class="ek" aria-label="地圖站點"><option value="">（不在地圖）</option><optgroup label="今日正在用">${top.map(k=>`<option value="${k}"${r[3]===k?" selected":""}>${escA(pts[k][0])}</option>`).join("")}</optgroup>${Object.keys(UPTS).length?`<optgroup label="自訂地點">${Object.keys(UPTS).map(k=>`<option value="${k}"${r[3]===k?" selected":""}>${escA(pts[k][0])}</option>`).join("")}</optgroup>`:""}<optgroup label="全部景點">${opts.filter(k=>!top.includes(k)&&!UPTS[k]).map(k=>`<option value="${k}"${r[3]===k?" selected":""}>${escA(pts[k][0])}</option>`).join("")}</optgroup></select>`:`<button type="button" class="ekc${r[3]&&pts[r[3]]?"":" none"}" data-ed="pick" data-i="${i}" title="${r[3]&&pts[r[3]]?escA(nm(r[3])):"加入地圖"}" aria-label="${r[3]&&pts[r[3]]?"地圖站點："+escA(nm(r[3])):"加入地圖"}"><svg class="ii" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg></button>`}
     <span class="eb"><button type="button" class="edrag" aria-label="拖動調次序" title="按住拖動調次序">≡</button><button type="button" data-ed="up" data-i="${i}" aria-label="上移">↑</button><button type="button" data-ed="down" data-i="${i}" aria-label="下移">↓</button><button type="button" data-ed="del" data-i="${i}" aria-label="刪除">✕</button></span></div>`).join("")}
   <details class="eadd"><summary><svg class="ii" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>加自訂地點（貼 Google Maps 連結或座標）</summary><div class="row"><input id="eloc" placeholder="例如 64.1466, -21.9426 或 Google Maps 連結" autocomplete="off"><input id="elocn" placeholder="名稱（可留空）" autocomplete="off"><button type="button" class="mini" data-ed="addloc">加入今日</button></div>
     <p class="elocmsg" id="elocmsg">手機最易：在 Google Maps 按住個地點 → 上面出現座標 → 按一下複製 → 貼在這裡。加了會排在最尾，再拖去正確的位置。</p>${upListHTML()}</details>
${opHTML()}${logHTML(raw.d)}</div>`}
document.addEventListener("change",e=>{const t=e.target;if(t.id==="edauto"){EDAUTO=t.checked;return}
  const row=t.closest&&t.closest(".editor .er");if(!row||EDITING==null)return;const ev=EDITS[EDITING],i=+row.dataset.i;
  if(t.classList.contains("et")){const old=ev[i][0],nv=t.value.trim(),d=tmE(nv)!=null&&tmE(old)!=null?tmE(nv)-tmE(old):0,oe=String(old).match(/[–-]\s*(\d{1,2}:\d{2})/),ne=nv.match(/[–-]\s*(\d{1,2}:\d{2})/);
    const dEnd=oe&&ne?tmE(ne[1])-tmE(oe[1]):d;ev[i][0]=nv;if(EDAUTO&&dEnd){for(let j=i+1;j<ev.length;j++)ev[j][0]=shiftT(ev[j][0],dEnd)}}
  if(t.classList.contains("ea")){ev[i][1]=t.value;if(!ev[i][3]){const k=autoKey(t.value);if(k)ev[i][3]=k}}
  if(t.classList.contains("ek")){ev[i][3]=t.value;EDPICK=null}
  OPTR=null;edSave();const y=window.scrollY;{drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}}try{window.scrollTo(0,y)}catch(err){}});
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-ed]");if(!b)return;const act=b.dataset.ed;
  const raw=days.find(x=>x.d===(b.dataset.d!=null?+b.dataset.d:EDITING));
  if(act==="start")edStart(raw);
  else if(act==="done"){EDITING=null;OPTR=null;EDPICK=null}
  else if(act==="opt"){if(EDITING==null)edStart(raw);OPTR=optimise(raw)}
  else if(act==="opok"){if(OPTR)EDITS[OPTR.d]=OPTR.rows.map(r=>r.slice());OPTR=null}
  else if(act==="opno")OPTR=null;
  else if(act==="reset"){if(!confirm("還原做原本的行程？你的改動會刪走。"))return;delete EDITS[raw.d];EDITING=null;edSave()}
  else if(act==="copy"){const ev=EDITS[raw.d];const txt=`請將 ${dLab(raw.d)}（${raw.date}）改成以下行程：\n`+ev.map(r=>`${r[0]}　${r[1]}${r[3]?`（地圖：${pts[r[3]][0]}）`:""}`).join("\n");
    try{await navigator.clipboard.writeText(txt);b.textContent="已複製，貼回給 Claude"}catch(err){window.prompt("複製以下文字：",txt)}return}
  else if(act==="share"){const url=location.origin+location.pathname+"?plan="+b64e(EDITS);try{await navigator.clipboard.writeText(url);b.textContent="已複製連結"}catch(err){window.prompt("複製以下連結：",url)}return}
  else{const ev=EDITS[EDITING],i=+b.dataset.i;
    if(act==="up"&&i>0){const sn=gapSnap(ev);[ev[i-1],ev[i]]=[ev[i],ev[i-1]];retime(ev,i-1,sn)}
    if(act==="down"&&i<ev.length-1){const sn=gapSnap(ev);[ev[i+1],ev[i]]=[ev[i],ev[i+1]];retime(ev,i,sn)}
    if(act==="pick"){EDPICK=i;const y=window.scrollY;renderPanel();try{window.scrollTo(0,y)}catch(err){}const sel=document.querySelector(".editor .ek");if(sel){try{sel.focus();sel.showPicker&&sel.showPicker()}catch(err){}}return}
    if(act==="addloc"){const inp=document.getElementById("eloc"),nmI=document.getElementById("elocn"),msg=document.getElementById("elocmsg"),r=parseLoc(inp&&inp.value);
      if(r.err){if(msg){msg.textContent=r.err;msg.className="elocmsg bad"}return}
      const name=(nmI&&nmI.value.trim())||r.name||"自訂地點",k="u"+Date.now();pts[k]=[name,+r.lon.toFixed(5),+r.lat.toFixed(5),"spot","r"];AKN=null;UPTS[k]=pts[k];store.set("iceland-upts",JSON.stringify(UPTS));
      let lk=null;for(let j=ev.length-1;j>=0;j--)if(ev[j][3]&&pts[ev[j][3]]){lk=ev[j][3];break}
      const lt=ev.length?tmE(String(ev[ev.length-1][0]).split(/[–-]/).pop()):null,st=lt!=null?lt+(lk?estM(lk,k):15):null;
      ev.push([st!=null?`${ttE(st)}–${ttE(st+45)}`:"",name+(r.far?"（不在冰島範圍，請核實）":""),"",k])}
    if(act==="delloc"){const k=b.dataset.k;if(!confirm("刪除這個自訂地點？用了它的行會變回「不在地圖」。"))return;delete UPTS[k];delete pts[k];AKN=null;store.set("iceland-upts",JSON.stringify(UPTS));Object.values(EDITS).forEach(rows=>(rows||[]).forEach(r=>{if(r[3]===k)r[3]=""}))}
    if(act==="del")ev.splice(i,1);
    if(act==="add"){const lt=ev.length?tmE(String(ev[ev.length-1][0]).split(/[–-]/).pop()):null;ev.push([lt!=null?ttE(lt+15):"",'新行程',"",""])}}
  edSave();const y=window.scrollY;{drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}}try{window.scrollTo(0,y)}catch(err){}});
/* 按住 ≡ 拖動調次序（滑鼠和手機都得）；放手後由改動位置開始重新計時 */
let DRG=null;
document.addEventListener("pointerdown",e=>{const h=e.target.closest&&e.target.closest(".edrag");if(!h||EDITING==null)return;const row=h.closest(".er");if(!row)return;e.preventDefault();
  DRG={row,from:+row.dataset.i,y0:e.clientY,to:+row.dataset.i,id:e.pointerId};row.classList.add("drg");try{h.setPointerCapture(e.pointerId)}catch(err){}});
document.addEventListener("pointermove",e=>{if(!DRG||e.pointerId!==DRG.id)return;e.preventDefault();DRG.row.style.transform=`translateY(${e.clientY-DRG.y0}px)`;
  if(e.clientY<70)window.scrollBy(0,-12);else if(e.clientY>window.innerHeight-70)window.scrollBy(0,12);
  const rows=[...document.querySelectorAll(".editor .er")].filter(r=>r!==DRG.row);let to=0;rows.forEach(r=>{const b=r.getBoundingClientRect();if(e.clientY>b.top+b.height/2)to++});DRG.to=to;
  rows.forEach((r,i)=>{r.classList.toggle("dropb",i===to);r.classList.toggle("dropa",to===rows.length&&i===rows.length-1)})},{passive:false});
function dragEnd(e){if(!DRG||(e&&e.pointerId!==DRG.id))return;const {from,to}=DRG;DRG.row.style.transform="";DRG.row.classList.remove("drg");document.querySelectorAll(".editor .er").forEach(r=>r.classList.remove("dropb","dropa"));DRG=null;
  if(EDITING==null||to===from)return;const ev=EDITS[EDITING],sn=gapSnap(ev),[it]=ev.splice(from,1);ev.splice(to,0,it);retime(ev,Math.min(from,to),sn);OPTR=null;edSave();const y=window.scrollY;{drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}}try{window.scrollTo(0,y)}catch(err){}}
document.addEventListener("pointerup",dragEnd);document.addEventListener("pointercancel",e=>{if(!DRG)return;DRG.to=DRG.from;dragEnd(e)});
/* 當日路線起點／終點名稱（行程頁每日卡、今日頁共用，避免兩頁唔同） */
const routeNN=k=>(k==='hjok'&&pts.jks&&(k='jks'),pts[k]?String(nm(k)).replace(/（.*/,''):'');
const routeEnds=day=>{const SQ=stopsOf(day).filter(k=>!k.startsWith('via:'));return [SQ[0],SQ[SQ.length-1]]};
function card(raw){
  const day=edPlan(raw,autoTime(recPlan(raw,R(raw)))),tot=drvTot(day),wkm=day.legs.reduce((s,l)=>s+(l.walk||0),0),k=sunKey[day.d],Nd=254+day.d,du=dayUrl(day);
  const SQ=stopsOf(day).filter(k=>!k.startsWith("via:")),NB=k=>{const i=SQ.indexOf(k);return i>=0&&i<20?String.fromCharCode(0x2460+i)+" ":""};
  const legs=day.legs.map(l=>`<a class="leg${l.c?" c":""}${l.c2?" c2":""}" href="${l.walk?dir([qn(l.a),qn(l.b)],"walking"):l.ride?dir([qn(l.a),qn(l.b)],"transit"):legUrl(l)}" target="_blank" rel="noopener"><span>${l.c2?"第二部車：":""}${l.c2?"":NB(l.a)}${nm(l.a)} → ${l.via?l.via.join(" → ")+" → ":""}${l.c2?"":NB(l.b)}${nm(l.b)}</span><b>${l.walk?`徒步約 ${l.walk} km`:l.ride?`${l.ride}約 ${fmt(l.m)}`:`${drv==="raw"?`約 ${fmt(l.m)}${l.was?`<span class="was">${l.was}</span>`:""}`:`${REAL?"行程預算約 ":"約 "}${fmt(buf(l.m,l.b))}${REAL?`<span class="was">導航時間約 ${fmt(l.m)}${l.was?"・"+l.was:""}</span>`:l.was?`<span class="was">${l.was}</span>`:""}`}`}</b></a>`).join("");
  const notes=(day.notes||[]).map((n,i)=>`<li>${hr(n[0])}${ieB("notes",day.d,i,n[0])}</li>`).join("");
  const wxH=REAL&&raw.wx?`<div class="dnote wx"><div class="dnh">天氣差的後備</div><p>${raw.wx}</p></div>`:"";
  const pubDep=false&&!REAL?(()=>{const i=depI(day.plan);return i>=0&&/^\d{1,2}:\d{2}$/.test(day.plan[i][0])?`<div class="golin"><span>出發：<b>${day.plan[i][0]}</b></span></div>`:""})():"";
  const pickH=(window.__PK=window.__PK||{})[raw.d]=`${DT&&raw.choice&&(!raw.choice.onlyView||viewId(raw)===raw.choice.onlyView)?`<div class="sub2">${raw.choice.label}</div><p class="rhint">${cPicked(raw)?` <button type="button" class="mini" data-cclear="${raw.d}">清除</button>`:""}</p><ul class="opick">${raw.choice.opts.map(o=>`<li><label><input type="radio" name="cp${raw.d}" data-cpick="${raw.d}|${o.id}"${cPicked(raw)===o.id?" checked":""}><span>${o.t}</span></label></li>`).join("")}</ul>`:""}
    ${(()=>{if(!DT&&!REAL)return "";const xv=raw.v?raw.v[scen]:null,os=((xv&&xv.plan)?xv.plan:(raw.real?raw.real.plan:raw.plan)).filter(r=>r[2]==="o");if(!os.length)return "";const pk=oPicked(raw);
      return `<div class="sub2">可選行程</div><p class="rhint">${pk.length?` <button type="button" class="mini" data-recclear="${raw.d}">全部清除</button>`:""}</p><ul class="opick">${os.map(r=>{const on=pk.includes(oKey(r[1])),ai=isAI(raw.d,r[1]),sg=String(r[1]).split("｜");return `<li><label><input type="checkbox" data-recpick="${raw.d}|${oKey(r[1])}"${on?" checked":""}><span>${sg[0]} ${OST(on,ai)}</span><small>${r[0]}</small></label>${sg.length>1?`<details class="odet"><summary>詳情</summary><ul>${sg.slice(1).map(t=>`<li>${t}</li>`).join("")}</ul></details>`:""}</li>`}).join("")}</ul>`})()}
    ${(raw.rec||[]).length?`<div class="sub2">推薦行程（${raw.recT}）</div>${raw.recHint?`<p class="rhint">${raw.recHint}${ieB("rec",raw.d,"hint",raw.recHint)}</p>`:""}${(DT||REAL)?`<p class="rhint">${recPicked(raw).length?` <button type="button" class="mini" data-recclear="${raw.d}">全部清除</button>`:""}</p>`:""}<div class="spots opts rec">${raw.rec.map((o,i,a)=>`${grpHead(a,i)}${(DT||REAL)&&o.id?`<label class="recpick"><input type="checkbox" data-recpick="${raw.d}|${o.id}"${recPicked(raw).includes(o.id)?" checked":""}><span class="vh">選</span></label>`:""}<details${o.k?` data-spot="${o.k}"`:""}><summary>${o.t}${ieB("opt",o.id,"t",o.t)}<span class="add">${o.add||""}</span>${ieB("opt",o.id,"add",o.add)}</summary>${o.meal?`<ul class="reat">${(EAT[raw.d]||[]).filter(e=>e[0]===o.meal).map(([m,n,t,id])=>`<li><b>${n}</b>：${t}${mustTxt(n,id)}</li>`).join("")}</ul>`:""}${o.k&&SP[o.k]?spDetail(o.k):o.d?`<p>${o.d}${ieB("opt",o.id,"d",o.d)}</p>`:""}</details>`).join("")}</div>`:""}
    ${(raw.opt||[]).some(o=>!o.sun&&(!o.dt||DT)&&(!o.vw||o.vw.includes(viewId(raw))))?`<div class="sub2">推薦可選（時間夠先去）</div>${(DT||REAL)?`<p class="rhint">${optPicked(raw).length?` <button type="button" class="mini" data-recclear="${raw.d}">全部清除</button>`:""}</p>`:""}<div class="spots opts">${raw.opt.filter(o=>!o.sun&&(!o.dt||DT)&&(!o.nodt||!DT)&&(!o.vw||o.vw.includes(viewId(raw)))).map((o,i,a)=>`${grpHead(a,i)}${(DT||REAL)&&o.id?`<label class="recpick"><input type="checkbox" data-recpick="${raw.d}|${o.id}"${optPicked(raw).includes(o.id)?" checked":""}><span class="vh">選</span></label>`:""}<details${o.k?` data-spot="${o.k}"`:""}><summary>${o.t}${ieB("opt",o.id,"t",o.t)}<span class="add">${o.add||""}</span>${ieB("opt",o.id,"add",o.add)}${OST((DT||REAL)&&optPicked(raw).includes(o.id),(window.TRIP.AIOPT||[]).includes(o.id))}</summary><p>${o.d}</p>${o.k&&SP[o.k]?spDetail(o.k):o.k?`<a href="https://www.google.com/maps/search/?api=1&query=${enc(qn(o.k))}" target="_blank" rel="noopener">在 Google Maps 打開</a>`:""}</details>`).join("")}${wpickH(raw)}</div>`:""}`;
  const infoH=`${nvBanner(raw)}${wxH}${(()=>{if(!REAL)return "";const all=[...new Set(day.legs.flatMap(l=>[l.a,l.b]))].filter(k=>WC[k]),ks=all.filter(k=>WC[k].startsWith("有"));return all.length?`<div class="dnote wc"><div class="dnh">廁所</div><p>${ks.length?ks.map(k=>nm(k)).join("、"):"景點沒有廁所，用午餐地點或油站"}</p></div>`:""})()}${notes?`<div class="dnote"><div class="dnh">當日注意事項</div><ul>${notes}</ul></div>`:""}${auroraHTML(day)}${AT.warnH(day)}`;
  const legsH=`<div class="links">${du?`<a href="${du}" target="_blank" rel="noopener">整日導航</a>`:""}<a href="https://en.vedur.is/weather/forecasts/areas/" target="_blank" rel="noopener">天氣</a><a href="https://umferdin.is/en" target="_blank" rel="noopener">路況</a><a href="https://safetravel.is/" target="_blank" rel="noopener">安全警告</a></div>${legs&&day.legs.every(l=>l.walk||l.ride)?`<div class="sub2">路段（徒步路線＋團體巴士，不用自己開車）</div>${legs}`:legs&&day.bus?`<div class="sub2">巴士路線（約數）</div>${legs}`:legs?`<div class="sub2">${drv==="raw"?"車程（導航時間）":(REAL?"車程（行程預算）":"車程")}</div>${legs}`:""}`;
  const SI=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const SUNI='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  const sunBtn=(()=>{const so=DT&&(raw.opt||[]).find(o=>o.sun&&!o.nobtn);if(so){const on=optPicked(raw).includes(so.id);return `<button type="button" class="sunbtn noen" data-suntog="${raw.d}|${so.id}" aria-pressed="${on}" title="${escA(so.t)}">${SI(SUNI)}<span>${so.lab||"日出"}</span></button>`}if(!DT||!raw.view||!raw.view.opts.some(o=>o.id==="sunrise"))return "";const on=viewId(raw)==="sunrise",back=raw.view.def&&raw.view.def!=="sunrise"?raw.view.def:raw.view.opts.find(o=>o.id!=="sunrise").id;
        return `<button type="button" class="sunbtn noen" data-view="${raw.d}|${on?back:"sunrise"}" aria-pressed="${on}" title="${on?"按一下取消日出行程":"按一下加入日出行程"}">${SI('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>')}<span>日出</span></button>`})();
  return `<article class="day${day.only?" dtonly":""}${day.d<1?" dtday":""}" data-d="${day.d}" style="--dc:${dayCol(day.d)}">
    <h3><span>${dLab(day.d)} · ${dFmt(day.date)}${day.d>=1?`<span class="dwx" data-wxd="${day.d}" hidden></span>`:""}</span>${wkm?`<small>徒步約 ${wkm} km（不用開車）</small>`:day.bus?"<small>未取車，坐巴士</small>":tot?`<small>${drv==="raw"?"導航時間約":(REAL?"行程預算車程約":"車程約")} ${fmt(tot)}</small>`:"<small>不用開車</small>"}${!REAL&&!DT?"":`<span class="h3act">${sunBtn}${String(pickH).replace(/\s+/g,"")?`<button type="button" class="optbtn" data-optdlg="${raw.d}">${SI('<path d="M4 6h10M4 12h10M4 18h7"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="12" r="2"/>')}<span>可選行程${(()=>{const n=(RECP[raw.d]||[]).filter(x=>!/^sun/.test(x)).length;return n?` · ${n}`:""})()}</span></button>`:""}<details class="dmore"><summary aria-label="更多" title="更多">⋯</summary><div class="dmm"><button type="button" class="cuopen" ${DT&&!SHARED?`data-addtog="${raw.d}" aria-expanded="${ADDOPEN.has(raw.d)}"`:`data-cuopen="${raw.d}"`}>${DT&&!SHARED&&ADDOPEN.has(raw.d)?"✏️ 收起調整":"✏️ 調整行程"}</button>${DT||REAL?`<button type="button" class="cpday" data-cpday="${raw.d}">📋 複製行程</button>`:""}<button type="button" data-shot="${raw.d}">📸 截圖行程</button>${REAL||DT?`<div class="dmseg"><span>車程顯示</span><span class="seg"><button type="button" data-drvbuf="0" aria-pressed="${drv!=="buf"}" title="Google Maps 原始預計行車時間">導航時間</button><button type="button" data-drvbuf="1" aria-pressed="${drv==="buf"}" title="導航時間加合理緩衝後嘅規劃車程">行程預算</button></span></div>`:""}</div></details></span>`}</h3>${(()=>{const fk=SQ[0],tk=SQ[SQ.length-1];if(!fk||!pts[fk])return "";const nn=routeNN,reg=fk===tk||!tk||nn(fk)===nn(tk)?nn(fk):`${nn(fk)} → ${nn(tk)}`,I=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
      const dl=day.legs.filter(l=>!l.c2&&!l.walk&&!l.ride),rawT=dl.reduce((a,l)=>a+l.m,0),lgMax=Math.max(0,...dl.map(l=>l.m));
      const pl=EP(day.plan,DSH(day.d)),sm=t=>{const m=String(t||"").match(/(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null},di=depI(pl),t0=di>=0?sm(pl[di][0]):null;
      let t1=null;pl.forEach(r=>{const p=String(r[1]).replace(/<[^>]*>/g,"");if(r[2]!=="y"&&/^(到|入住)|、入住|入住、/.test(p)&&sm(r[0])!=null)t1=sm(r[0])});if(t1==null&&day.arrive)t1=sm(day.arrive);
      const hm=x=>`${String(Math.floor(x/60)).padStart(2,"0")}:${String(x%60).padStart(2,"0")}`,whole=t0!=null&&t1!=null&&t1>t0?`${hm(t0)}–${hm(t1)}（約 ${fmt(t1-t0)}）`:"";
      const nBk=pl.filter(r=>{if(!r||r[2]==="y")return false;const p=String(r[1]).replace(/<[^>]*>/g,"").replace(/⟦[^⟧]*⟧/g,"");if(r[2]==="m"||/^(早餐|午餐|晚餐|小吃)/.test(p))return false;let kd="";try{kd=kindOf(r[0],r[1],r[2])}catch(e){}return (kd==="bk"||/獨木舟|Kayak|騎馬|冰川健行|Silfra 浮潛|預約\s*\d/.test(p))&&!/還車|取車|起飛|下機|抵達|Flybus|集合|入住|退房|出發/.test(p)}).length;
      const nSp=new Set(SQ.slice(1,-1).filter(k=>pts[k]&&pts[k][3]!=="stay"&&k!==fk&&k!==tk)).size;
      

      const dusk=day.arrive&&k&&pts[k]?(()=>{const arr=shl(shiftClock(day.arrive),DSH(day.d)),mm=x=>{const [h,m]=x.split(":").map(Number);return h*60+m};return mm(sunAt(Nd,pts[k][2],pts[k][1],0))-mm(arr)})():99;
      const stN=day.stay?String(day.stay).replace(/（.*$/,""):"",same=stN&&tk&&(()=>{const z=x=>x.replace(/住處|\s/g,""),p=z(stN),q=z(nn(tk));return p.startsWith(q)||q.startsWith(p)||stN.split(" ")[0]===nn(tk).split(" ")[0]})(),hs=I('<path d="M3 12l9-8 9 8"/><path d="M6 10v10h12V10"/>');
      const sh=x=>{x=Math.round(x);const h=Math.floor(x/60),m=x%60;return h?`${h} 小時${m?` ${m} 分`:""}`:`${m} 分`};
      return `<div class="dsum2"><ul><li title="路線">${I('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>')}<span>${same&&fk!==tk?`${nn(fk)} → <span class="rt">${nn(tk)} <i class="stin" title="住宿">${hs}</i></span>`:`${reg}${same?` <i class="stin" title="住宿">${hs}</i>`:""}`}</span></li></ul>
        <ul class="dstat2"><li title="${REAL&&rawT&&!wkm&&!day.bus?(drv==="buf"?"行程預算車程（導航時間 "+sh(rawT)+"）":"導航時間（純駕駛）"):REAL?"純駕駛":"行程預算車程"}">${I('<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/>')}<span>${wkm?`徒步 ${wkm} km`:day.bus?"坐巴士":rawT?`${sh(drvTot(day))}`:"不用開車"}</span></li></ul>
        ${dusk<20?`<div class="dlong">${I('<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.2v.3"/>')}<span class="noen">最後一段車程貼近日落，留意不要太遲出發。</span></div>`:""}
        <div class="dact"><button type="button" class="mapbtn" data-showmap="1" aria-label="看地圖">${I('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>')}<span>地圖</span></button></div></div>`})()}
    ${DT&&!SHARED&&ADDOPEN.has(raw.d)&&EDITING!==raw.d?(()=>{const cu=cuGet(raw.d);return `<div class="addp">${edBar(raw)}${cu.length?`<p class="rhint">另有 ${cu.length} 個自訂項目 <button type="button" class="mini" data-cuopen="${raw.d}">管理</button></p>`:""}</div>`})():""}
    ${(()=>{/* 下一項／出發時間／導航合併做一行（取代右下角浮動導航掣） */const tl=todayHTML(day),gl=REAL&&day.firmT?`<div class="golin g1 nxd"><span>通知<i class="gl-l">大家</i> <b>${day.toldT}</b><i class="gl-l"> 出發</i></span><span>最遲 <b class="late">${day.firmT}</b> 出發</span></div>`:"",nb=du&&(REAL||DT)?`<a class="navbtn" href="${du}" target="_blank" rel="noopener" aria-label="Google Maps 整日導航">${SI('<path d="M12 2l7 19-7-4-7 4z"/>')}<span>導航</span></a>`:"";return tl||gl||nb?`<div class="tnxrow">${tl}${gl}${nb}</div>`:""})()}${pubDep}${viewBar(raw)}${raw.d===7?scenH():raw.v?(scen==="redo"?`<p class="rhint scnote noen">D7 冰川健行取消，今日補做健行（喺 D7 改返「順利」）</p>`:""):""}
    ${DT&&EDITING===raw.d&&!SHARED?editorHTML(raw,day):`${edWarn(raw,day)}${richRows(day)}`}
    ${SEC("info",REAL?"注意事項、天氣後備、廁所":"注意事項",infoH)}
  </article>
  ${(()=>{const i=days.findIndex(x=>x.d===day.d),pv=days[i-1],nx=days[i+1],gh=' class="ghost" tabindex="-1" aria-hidden="true"';return `<div class="daynav"><button type="button"${pv?` data-go="${pv.d}"`:gh}>← ${pv?dLab(pv.d):""}</button><button type="button" data-go="${ALL}">看全部</button><button type="button"${nx?` data-go="${nx.d}"`:gh}>${nx?dLab(nx.d):""} →</button>`})()}</div>`;
}

/* 冰川健行情境：只在 D7–D8 和總覽顯示，不同地圖控制放在一起 */
const scenH=()=>`<div class="scenbox"><span class="sl">冰川健行（D7）</span><div class="seg"><button type="button" id="sc-ok" data-scen="ok" aria-pressed="${scen==="ok"}">順利</button><button type="button" id="sc-redo" data-scen="redo" aria-pressed="${scen==="redo"}">取消，D8 補做</button></div></div>`;
function cmpxH(){let CX;try{CX=CMPX}catch(e){return ""}if(!DT||!Array.isArray(CX)||!CX.length)return "";
  const cur=dt=>{const raw=days.find(x=>String(x.date).startsWith(dt+"（"));if(!raw)return "—";const day=R(raw);const r=day.summary||stopsOf(day).map(k=>k.startsWith("via:")?vq(k.slice(4)):nm(k)).filter(Boolean).filter((v,i,a)=>v!==a[i-1]).join(" → ");return `<b>${dLab(raw.d)}</b> ${r}${day.stay?`<small>住：${day.stay}</small>`:""}`};
  return `<details class="cmpx"><summary>原定行程 vs 網站版本 <small>只限管理者</small></summary><div class="gtw"><table class="gt cmpt"><thead><tr><th>日期</th><th>原定（10/20）</th><th>網站現在</th><th>分別</th></tr></thead><tbody>${CX.map(([dt,o,df,f])=>`<tr class="${f?"diff":""}"><td class="gn">${dt}</td><td>${o}</td><td>${cur(dt)}</td><td>${f?"⚠ ":""}${df}</td></tr>`).join("")}</tbody></table></div></details>`}
/* 總表頂：旅程封面（標題、日期、環島路線示意圖、摘要、少量提醒） */
function ovHero(){try{
  const N=days.filter(x=>x.d>=1).length;
  const now=nowIS(),dd=Math.ceil((Date.UTC(2027,8,12)-now)/864e5);
  let bk="";if(DT||REAL)try{const T=taskAll().map(t=>tStat(t).s).filter(x=>x!=="na"),ok=T.filter(x=>x==="done"||x==="recheck").length;bk=`<button type="button" class="ovh-go" data-ovprep="1">預訂 ${ok} / ${T.length} 已完成 ›</button>`}catch(e){}
  const ACT=["藍湖","斯奈山半島","米湖地熱區","賞鯨","冰河湖","冰川健行","黑沙灘","黃金圈"];
  return `<section class="ovhero noen"><div class="ovh-t"><small>2027 年 9 月 12–23 日</small><h2>冰島環島之旅</h2></div>
  ${bpassHTML()}${bk?`<div class="ovh-rem">${bk}</div>`:""}</section>`}catch(e){return ""}}
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-ovprep]"))view("prep")});
/* 總覽：整體安排（按地區分段；按一段去該日行程） */
function ovPlan(){const N=days.filter(x=>x.d>=1).length,dOf=k=>{const r=days.find(x=>x.d>=1&&(x.legs||[]).some(l=>l.a===k||l.b===k));return r?r.d:1};
  const RG=[[1,"Reykjavík"],[2,"Snæfellsnes"],[3,"Akureyri"],[4,"Mývatn"],[5,"East Fjords"],[6,"Jökulsárlón"],[8,"Vík"],[9,"Golden Circle"]];
  const HL=["goda","vest","jok","reyn","husa","geys"].filter(k=>pts[k]);
  const ic=p=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  return `<section class="hcard glance ovplan noen"><div class="glh"><h3>旅程一覽</h3></div>
  <div class="glst"><div>${ic('<path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>')}<b>${N}</b><small>天</small></div><div>${ic('<path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>')}<b class="sm">2,000</b><small>公里</small></div><div>${ic('<path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>')}<b>7</b><small>人</small></div><div>${ic('<path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/><path d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m10 0a2 2 0 104 0"/>')}<b>2</b><small>輛車</small></div></div>
  </section>`}
function overview(){
  return `<div class="ov">${days.map(raw=>{const day=R(raw),tot=drvTot(day),wkm=day.legs.reduce((s,l)=>s+(l.walk||0),0);
    const route=day.summary||stopsOf(day).map(k=>k.startsWith("via:")?vq(k.slice(4)):nm(k)).filter(Boolean).filter((v,i,a)=>v!==a[i-1]).join(" → ");
    /* 總表：每日一張細版頭格（路線大字、交通、住宿） */
    let rl="";try{rl=TODAY.routeLat(raw,day)}catch(e){rl=route}
    let ht="";try{const pl=TODAY.place[day.d]||"";ht=day.stay?TODAY.hotel(day.stay,pl):""}catch(e){ht=""}const mv=wkm?`🥾 徒步 ${wkm} km`:day.bus?"🚌 巴士":tot?`🚗 ${(x=>{const h=Math.floor(x/60),m=x%60;return h?`${h} 小時${m?` ${m} 分`:""}`:`${m} 分`})(Math.round(tot))}`:"🚶 不用開車";
    return `<button type="button" class="ovrow ovB noen${day.d<1?" dtday":""}" data-go="${day.d}" style="--dc:${dayCol(day.d)}"><span class="ovd"><b>${dLab(day.d)}</b><small>${String(day.date).replace(/（[^）]*）/g,"").replace(/\s+/g,"")}</small></span><span class="ovm"><b class="ovr">${rl||route}</b><small>${mv}${ht?` · 🏠 ${ht}`:""}</small></span><i class="chev" aria-hidden="true"></i></button>`}).join("")}</div>`;
}
var RMODE=(()=>{try{return store.get("iceland-rmode")==="all"?"all":"day"}catch(e){return "day"}})();
function dim(){try{window.__mrouteUpd&&window.__mrouteUpd()}catch(e){}const on=sel!==ALL&&RMODE!=="all";
  svg.querySelectorAll("[data-day]").forEach(e=>e.classList.toggle("dim",on&&+e.dataset.day!==sel));
  svg.querySelectorAll("[data-days]").forEach(e=>e.classList.toggle("dim",on&&!e.dataset.days.split(" ").includes(String(sel))));
  applyVB();
}
/* 一鍵複製當日行程：照住畫面上見到的時間表（即是現在這個版本、選了的選項）砌成純文字 */
function dayText(art){const h=art.querySelector("h3"),t=[];
  if(h){const a=h.querySelector("span"),b=h.querySelector("small");t.push((a?a.textContent:h.textContent).trim().replace(/\s+/g," ")+(b?"（"+b.textContent.trim()+"）":""))}
  t.push("");
  const cells=[...art.querySelectorAll(".sched.rich > .t, .sched.rich > .a")];let tm="";
  cells.forEach(c=>{if(c.classList.contains("t")){const x=c.cloneNode(true),e=x.querySelector(".est");if(e)e.remove();tm=x.textContent.trim()+(e?"（預計）":"");return}
    const n=c.querySelector(".tl-n"),cc=c.cloneNode(true);cc.querySelectorAll(".alrt").forEach(z=>z.remove());let tx=(n?n.textContent:cc.textContent).replace(/\s+/g," ").replace(/⟦[^⟧]*⟧/g,"").trim();
    if(tx)t.push((tm?tm+"　":"")+tx);tm=""});
  try{if(/^https?:/.test(location.protocol))t.push("",location.origin+location.pathname)}catch(e){}
  return t.join("\n").replace(/\n{3,}/g,"\n\n").trim()}
async function copyText(txt){try{await navigator.clipboard.writeText(txt);return true}catch(e){}
  try{const ta=document.createElement("textarea");ta.value=txt;ta.setAttribute("readonly","");ta.style.cssText="position:fixed;top:0;left:0;opacity:0";document.body.appendChild(ta);ta.select();const ok=document.execCommand("copy");ta.remove();return ok}catch(e){return false}}
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-cpday]");if(!b)return;const art=b.closest("article.day");if(!art)return;
  const txt=dayText(art),ok=await copyText(txt),o=b.textContent;b.textContent=ok?"✓ 已複製":"複製不到";b.disabled=true;setTimeout(()=>{b.textContent=o;b.disabled=false},1800);
  if(!ok){const d=document.createElement("dialog");d.className="logindlg";d.innerHTML=`<h3>複製行程</h3><p class="rhint">請長按下面文字全選，再複製。</p><textarea readonly rows="12" style="width:100%;font:inherit;font-size:13px">${escA(txt)}</textarea><div class="row"><button type="button" class="mini">關閉</button></div>`;document.body.appendChild(d);d.querySelector("button").onclick=()=>{d.close();d.remove()};if(d.showModal)d.showModal();else d.setAttribute("open","")}});

/* 自訂行程：和原本行程分開儲存（iceland-custom-dN）；登入了會同步，沒有登入就只存在這部機 */
var ADDOPEN=new Set();
/* 加入日出（可選日出行程）：按一下加入／取消 */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-suntog]");if(!b)return;const k=b.dataset.suntog,q=k.indexOf("|"),d=k.slice(0,q),id=k.slice(q+1);const a=new Set(RECP[d]||[]);if(a.has(id))a.delete(id);else a.add(id);RECP[d]=[...a];store.set("iceland-recp",JSON.stringify(RECP));const y=window.scrollY;{drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}}try{window.scrollTo(0,y)}catch(err){}});
/* 可選行程：浮動視窗 */
/* 今日重點：撳景點開一段小簡介 */
const SPV={skafv:{t:"斯卡夫塔山遊客中心",d:"瓦特納冰川國家公園南面的遊客中心，有餐飲、廁所和停車場；Svartifoss 和冰川舌步道都由這裡出發。"},fjallf:{t:"Fjallsárlón 冰浮",d:"穿上防水浮力衣，在 Fjallsárlón 浮冰之間的湖水仰臥漂浮；導遊講解並在旁看顧。"}};
/* 今日重點地點名：有座標用 nm()；只喺時間表文字搵到（例如 Diamond Beach、Þingvellir，冇 pts）就用景點簡介標題 */
const spNm=k=>N[k]||pts[k]?nm(k):(SP[k]&&SP[k].t)||k;
function spDlg(k,v){const old=document.querySelector("dialog.spdlg");if(old){old.close();old.remove()}const dlg=document.createElement("dialog");dlg.className="optdlg spdlg";
  const E=DOCX.esc,sv=SPV[v],name=sv?sv.t:String(spNm(k)).replace(/（.*?）/g,"").trim(),d=sv?sv.d:SP[k]&&SP[k].d?SP[k].d:"未有簡介。",art=window.LANDING?`<div class="spart">${LANDING.badge(v||k,112)}</div>`:"";
  dlg.innerHTML=`<div class="odh"><h3>${E(name)}</h3><button type="button" class="odx">完成</button></div><div class="odb">${art}<p class="spdesc">${d}</p></div>`;
  document.body.appendChild(dlg);dlg.querySelector(".odx").onclick=()=>dlg.close();dlg.addEventListener("close",()=>dlg.remove());dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
  if(dlg.showModal)dlg.showModal();else dlg.setAttribute("open","")}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-spk]");if(!b)return;e.preventDefault();spDlg(b.dataset.spk,b.dataset.art)});
function optDlg(d){const old=document.querySelector("dialog.optdlg");if(old){old.close();old.remove()}const dd=days.find(x=>x.d===d);const dlg=document.createElement("dialog");dlg.className="optdlg";
  const body=()=>(window.__PK||{})[d]||"";
  dlg.innerHTML=`<div class="odh"><h3>${dLab(d)} 可選行程</h3><button type="button" class="odx">完成</button></div><div class="odb">${body()}</div>`;
  document.body.appendChild(dlg);const refresh=()=>setTimeout(()=>{const b=dlg.querySelector(".odb");if(b&&dlg.open){const y=b.scrollTop;b.innerHTML=body();b.scrollTop=y}},40);
  dlg.addEventListener("change",refresh);dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest(".odx")){dlg.close();return}if(e.target.closest("[data-recclear],[data-cclear]"))refresh()});
  dlg.addEventListener("close",()=>dlg.remove());if(dlg.showModal)dlg.showModal();else dlg.setAttribute("open","")}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-optdlg]");if(b)optDlg(+b.dataset.optdlg)});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-addtog]");if(!b)return;const d=+b.dataset.addtog;if(ADDOPEN.has(d))ADDOPEN.delete(d);else ADDOPEN.add(d);const y=window.scrollY;renderPanel();try{window.scrollTo(0,y)}catch(err){}});
const cuKey=d=>"iceland-custom-d"+d;
function cuGet(d){try{const v=JSON.parse(store.get(cuKey(d))||"[]");return Array.isArray(v)?v.filter(x=>x&&x.a):[]}catch(e){return []}}
function cuSet(d,a){store.set(cuKey(d),a.length?JSON.stringify(a):"");try{syncMark(cuKey(d))}catch(e){}}
const cuT=v=>{v=String(v||"").trim().replace(/：/g,":");const m=v.match(/^(\d{1,2})[:.]?(\d{2})$/);return m?`${m[1].padStart(2,"0")}:${m[2]}`:v};
function cuOpen(d){const dd=days.find(x=>x.d===d);if(!dd)return;const dlg=document.createElement("dialog");dlg.className="logindlg cudlg noen";
  dlg.innerHTML=`<h3>${dLab(d)} ${dd.date}・自訂行程</h3><p class="rhint">${SYNC.url?"會同步給大家。":"只存在這部機。"}</p><div class="cubox"></div><div class="row"><button type="button" class="mini cux">完成</button></div>`;
  document.body.appendChild(dlg);const box=dlg.querySelector(".cubox");
  const draw=()=>{const a=cuGet(d);box.innerHTML=`${a.length?`<ol class="culist">${a.map((x,i)=>`<li><input class="cut" data-i="${i}" data-f="t" value="${escA(x.t||"")}" placeholder="時間" aria-label="時間"><input class="cua" data-i="${i}" data-f="a" value="${escA(x.a||"")}" aria-label="內容"><input class="cun" data-i="${i}" data-f="n" value="${escA(x.n||"")}" placeholder="備註（可留空）" aria-label="備註"><span class="cub"><button type="button" data-mv="${i}|-1" aria-label="上移"${i?"":" disabled"}>↑</button><button type="button" data-mv="${i}|1" aria-label="下移"${i<a.length-1?"":" disabled"}>↓</button><button type="button" data-del="${i}" aria-label="刪除" class="cudel">✕</button></span></li>`).join("")}</ol>`:`<p class="rhint">未有自訂項目。</p>`}
    <form class="cuform"><input name="t" placeholder="時間（例如 14:30，可留空）" aria-label="時間"><input name="a" placeholder="想加甚麼（例如 Vík 買手信）" required aria-label="內容"><button type="submit" class="mini">＋ 加入</button></form>`};
  draw();
  box.addEventListener("change",e=>{const t=e.target;if(t.dataset.i==null)return;const a=cuGet(d),i=+t.dataset.i;if(!a[i])return;a[i][t.dataset.f]=t.dataset.f==="t"?cuT(t.value):t.value.trim();if(!a[i].a)a.splice(i,1);cuSet(d,a);draw()});
  box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const a=cuGet(d);
    if(b.dataset.mv){const [i,dir]=b.dataset.mv.split("|").map(Number),j=i+dir;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];cuSet(d,a);draw()}
    else if(b.dataset.del!=null){a.splice(+b.dataset.del,1);cuSet(d,a);draw()}});
  box.addEventListener("submit",e=>{e.preventDefault();const f=e.target,a=cuGet(d),v=f.a.value.trim();if(!v)return;a.push({t:cuT(f.t.value),a:v});cuSet(d,a);draw();const n=box.querySelector(".cuform input[name=a]");if(n)n.focus()});
  const done=()=>{try{dlg.close()}catch(e){}dlg.remove();const y=window.scrollY;renderPanel();try{window.scrollTo(0,y)}catch(e){}};
  dlg.querySelector(".cux").onclick=done;dlg.addEventListener("cancel",e=>{e.preventDefault();done()});
  if(dlg.showModal)dlg.showModal();else dlg.setAttribute("open","")}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-cuopen]");if(b)cuOpen(+b.dataset.cuopen)});
/* ===== 時間表畫好之後的整理（每一步獨立，要改就改那一步） =====
   1. dedupeLines ：同一行入面重複的小字（短的包含在長的入面就刪短的）
   2. dedupeDetail：小字如果「詳情」已經講了就刪；未講就搬入詳情最頂
   3. stopNum     ：號碼放在景點名前面（手機版用，CSS 控制）
   4. oneButton   ：有詳情就收起 Google Maps 圓掣，連結放入詳情
   5. markRows    ：加 hasg／hasd class 給 CSS 用 */
const TIDY={
 N:x=>String(x||"").replace(/\s+/g,""),
 rows:root=>[...root.querySelectorAll(".sched.rich > .a")],
 own:(a,sel)=>[...a.querySelectorAll(sel)].filter(x=>!x.closest(".spd")),
 dedupeDetail(root){TIDY.rows(root).forEach(a=>{const sp0=a.querySelector(".spd");if(!sp0)return;let sp=[...a.querySelectorAll(".spd")].map(x=>TIDY.K(x.textContent)).join("");
   TIDY.own(a,".tl-d,.tl-more").forEach(d=>{if(!TIDY.N(d.textContent))return;const f=TIDY.fresh(d.textContent,sp);if(f.length){const p=document.createElement("p");p.className="spx0";
     if(f.length===String(d.textContent).split(/[，；。,;]/).filter(c=>TIDY.N(c)).length)p.innerHTML=d.innerHTML;else p.textContent=f.join("；");sp0.insertBefore(p,sp0.firstChild);sp+=TIDY.K(p.textContent)}d.remove()})})},
 /* 小字逐個分句（，；。）和詳情比較：詳情已經講了的分句不再重複（「不／不」當一樣；「要預約」只要詳情有「預約」就算） */
 K:x=>TIDY.N(x).replace(/不/g,"不"),
 has(sp,c){const k=TIDY.K(c);return sp.includes(k)||sp.includes(k.replace(/^(一定要|要先|要|建議|最好)/,""))},
 /* 未講過的分句（原文）；全部都講過就是空陣列 */
 fresh(text,sp){return String(text).split(/[，；。,;]/).map(c=>c.trim()).filter(c=>TIDY.N(c)&&!TIDY.has(sp,c))},
 dedupeLines(root){TIDY.rows(root).forEach(a=>{const ds=TIDY.own(a,".tl-d,.tl-more");ds.forEach(d=>{const t=TIDY.N(d.textContent);if(ds.some(o=>o!==d&&o.isConnected&&TIDY.N(o.textContent).length>t.length&&TIDY.N(o.textContent).includes(t)))d.remove()})})},
 stopNum(root){TIDY.rows(root).forEach(a=>{if(!a.dataset.sn)return;const h=a.querySelector(".tl-h")||a,n=document.createElement("i");n.className="snin";n.textContent=a.dataset.sn;h.insertBefore(n,h.querySelector(".tl-n,.ytag")||h.firstChild)})},
 oneButton(root){TIDY.rows(root).forEach(a=>{const g=a.querySelector(".gpin"),sp=a.querySelector(".spd");if(!g||!sp)return;
   if(!sp.querySelector('a[href*="google.com/maps"]')){const p=document.createElement("p");p.className="gml";p.innerHTML=`<a href="${g.getAttribute("href")}" target="_blank" rel="noopener">Google Maps ↗</a>`;sp.appendChild(p)}a.classList.add("nogpin")})},
 markRows(root){root.querySelectorAll(".sched .gpin").forEach(g=>{const r=g.closest(".tl-card")||g.closest(".a");if(r)r.classList.add("hasg")});root.querySelectorAll(".sched details.dsx").forEach(d=>{const r=d.parentElement;if(r)r.classList.add("hasd")})},
 all(root){["dedupeLines","dedupeDetail","stopNum","oneButton","markRows"].forEach(k=>{try{TIDY[k](root)}catch(e){ERR("後處理 TIDY."+k,e)}})}
};
function renderPanel(){if(sel!==ALL&&!days.some(x=>x.d===sel))sel=ALL;const P=$("panel");P.innerHTML=sel===ALL?overview():card(days.find(x=>x.d===sel));TIDY.all(P);try{setTimeout(dayWx,0)}catch(e){}}
function dShort(d){return ((days.find(x=>x.d===d)||{date:""}).date||"").replace(/（[^）]*）/g,"").replace(/\s/g,"")}
/* bottom-nav label: "D1 9/12" for one day, 每日行程 for all */
function navLab(){const b=$("tab-trip")&&$("tab-trip").querySelector("span");if(!b)return;const dd=sel!==ALL&&days.find(x=>x.d===sel);b.textContent="行程"}   /* 分頁名稱固定：今日・總覽・行程 */
function select(d,scroll){
  document.querySelectorAll("#map .selring").forEach(e=>e.remove());sel=d;store.set("iceland-day2",String(d));navLab();
  $("chips").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.d===d)));
  renderPanel();zoomDay(d);dim();rmSync();{const pp=$("pop");if(pp)pp.hidden=true}
  const cb=$("chips").querySelector(`[data-d="${d}"]`);if(cb&&cb.scrollIntoView)try{cb.scrollIntoView({block:"nearest",inline:"center"})}catch(e){}
  if(scroll){const rm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;$("chips").scrollIntoView({behavior:rm?"auto":"smooth",block:"start"})}
}
function setScen(s){
  scen=s;store.set("iceland-scen",s);
  document.querySelectorAll("[data-scen]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.scen===s)));
  drawMap();renderPanel();dim();
}
{const TD=todayDay();/* 日子掣：一行、一樣闊；D&T 自己的日子淺色；「總表」放最尾 */$("chips").innerHTML=[...days.map(x=>x.d)].map(d=>`<button type="button" data-d="${d}" aria-pressed="false" class="${d===ALL?"call":d<1?"cpre":""}${TD&&TD.d===d?" ctoday":""}"${d===ALL?"":` style="--dc:${dayCol(d)}" aria-label="${dLab(d)} ${dShort(d)}"`}>${d===ALL?"總表":dLab(d)}</button>`).join("")}
$("chips").addEventListener("click",e=>{const b=e.target.closest("button");if(b)select(+b.dataset.d)});
$("panel").addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)select(+b.dataset.go,true)});
$("pop").addEventListener("click",e=>{if(e.target.closest(".popx")){$("pop").hidden=true;return}
  const b=e.target.closest("[data-pd]");if(!b)return;const k=b.dataset.pk;select(+b.dataset.pd);
  const det=$("panel").querySelector(`details[data-spot="${k}"]`);if(det){det.open=true;det.scrollIntoView({block:"center"})}else $("panel").scrollIntoView({block:"start"})});
$("zin").addEventListener("click",()=>zoomAt(.7,...ctr()));$("zout").addEventListener("click",()=>zoomAt(1.4,...ctr()));$("zfit").addEventListener("click",()=>zoomDay(sel));$("zcity").addEventListener("click",()=>{const a=aspect(),w=19,h=w*a;VB={x:P(-21.975,64)[0]-w/2,y:P(0,64.143)[1]-h/2,w,h};applyVB()});

document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-scen]");if(b)PIN(b,()=>setScen(b.dataset.scen))});
function mapHint(){const e=$("maphint1");if(e)e.textContent=(REAL||DT)?(drv==="raw"?"現在顯示導航時間（Google Maps 原始車程）；點擊景點查看詳情。":"現在顯示行程預算（導航時間加緩衝）；點擊景點查看詳情。"):"點擊景點查看詳情；車程為約數。"}
function setDrv(v){drv=v;try{DRV.on=v==="buf"}catch(e){}mapHint();store.set("iceland-drvbuf",v==="buf"?"1":"0");$("dv-buf").setAttribute("aria-pressed",String(v==="buf"));$("dv-raw").setAttribute("aria-pressed",String(v==="raw"));{drawMap();renderPanel();dim();try{if(TODAY.box&&TODAY.box.offsetParent)TODAY.render()}catch(err){}}}
$("dv-buf").addEventListener("click",()=>setDrv("buf"));$("dv-raw").addEventListener("click",()=>setDrv("raw"));
if(REAL){$("drvgrp").hidden=false;document.querySelectorAll(".rawonly").forEach(e=>e.hidden=false)}$("dv-buf").setAttribute("aria-pressed",String(drv==="buf"));$("dv-raw").setAttribute("aria-pressed",String(drv==="raw"));
{const TD=todayDay();if(TD)sel=TD.d}if(!days.some(x=>x.d===sel))sel=(days.find(x=>x.d>=1)||days[0]).d;setScen(scen);select(sel);

/* changes summary: collapsed by default */


/* budget: one table — prices on the left, one column per person on the right */
const SRC={
 bl:["Blue Lagoon 2026 價目","https://www.bluelagoon.com/travel-professionals/BL-ratecard2026"],
 hvamm:["Hvammsvík 官網","https://hvammsvik.com/"],
 sky:["Cars Iceland：Sky Lagoon 價錢","https://carsiceland.com/post/sky-lagoon"],
 myv:["Arctic Adventures：Mývatn 溫泉","https://adventures.is/iceland/attractions/myvatn-nature-baths"],
 whale:["North Sailing 胡薩維克賞鯨","https://www.northsailing.is/project-category/husavik/"],
 kayak:["Nonni Travel：冰河湖獨木舟","https://nonnitravel.is/?p=7708"],
 silf:["Nonni Travel：Silfra 浮潛","https://nonnitravel.is/?p=7733"],
 stok:["Stokksnes 入場費","https://beyondthemoments.com/what-to-know-before-visiting-stokksnes-vestrahorn-in-iceland"],
 tun:["Go Car Rental：隧道費","https://www.gocarrental.is/useful-information/vadlaheidargoeng-tunnel"],
 km:["Blue Car Rental：2026 油價和里程稅","https://www.bluecarrental.is/blog/iceland-fuel-prices-2026-did-car-rental-get-cheaper/"],
 volc:["Inside the Volcano：行程資料","https://insidethevolcano.com/the-tour"],
 food:["isnet：2026 冰島每日開支","https://isnet.is/guides/iceland-budget-realistic-2026-daily-cost"]
};
/* scope: a = optional (only people ticked pay), p = every person, c = per car (shared), g = whole group (shared) */
const B_=(id,name,price,qty,scope,o={})=>({dt:!!o.dt,id,name,price,qty,scope,est:!!o.est,note:o.note||"",on:o.on!==false,src:o.src===undefined?id:o.src,def:o.def!==false,conf:!!o.conf});
/* budget categories can be collapsed; remembered on this device */
let BCOL=new Set();try{BCOL=new Set(JSON.parse(store.get("iceland-bcol")||"[]"))}catch(e){}
const bToggle=tr=>{const ci=+tr.dataset.ci,open=BCOL.has(ci);if(open)BCOL.delete(ci);else BCOL.add(ci);store.set("iceland-bcol",JSON.stringify([...BCOL]));
  tr.setAttribute("aria-expanded",String(open));tr.querySelector(".cari").textContent=open?"▾":"▸";document.querySelectorAll(`#budget tr[data-ci="${ci}"]:not(.cat)`).forEach(r=>r.hidden=!open)};
document.addEventListener("click",e=>{const tr=e.target.closest&&e.target.closest("#budget tr.cat");if(tr)bToggle(tr)});
document.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const tr=e.target.closest&&e.target.closest("#budget tr.cat");if(tr){e.preventDefault();bToggle(tr)}});
/* Dorcas & Tebe 自己嘅項目：唔寫名，用紫色表示 */
const DTBUD=(DT?(PRIV.BUDDT||[]):[]).map(x=>({...x,dt:true,name:String(x.name).replace(/^Dorcas\s*&\s*Tebe[：:]\s*/,"")}));
const BUD=[
 ["溫泉（自選，只計參加的人）",[B_("hvamm","Hvammsvík 溫泉 Classic（D1）",6900,1,"a",{note:"起價，以官網為準"}),B_("sky","Sky Lagoon Saman（D10）",13990,1,"a",{note:"2026 年起價；Pure 通行證已改名"}),B_("myvb","Mývatn Nature Baths（D4，可選）",0,1,"a",{on:false,def:false,note:"可選行程；價錢以官網為準，未填"})]],
 ["活動（自選，只計參加的人）",[B_("kayak","冰河湖獨木舟（D8）",18400,1,"a",{note:"列明 5–9 月開團，要向公司確認 9/19 11:00 有團（補做版 09:00）"}),B_("glac","Troll 冰川健行＋攀冰（D7）",31729,1,"a",{src:"",note:"ISK 31,290＋國家公園費 ISK 439；14:00 集合"}),B_("horse","Polar Hestar 騎馬（D4）",18000,1,"a",{est:1,src:"",note:"價錢待確認，以官網為準"}),B_("silf","Silfra 浮潛（D11）",22900,1,"a",{note:"現場集合，不含接送"})]],
 ["飲食和入場（每人都有）",[B_("stok","西角山入場費（D6）",800,1,"p"),B_("bf","早餐（超市）",1500,12,"p",{est:1,src:"",note:"每日"}),B_("lunch","午餐（出外吃）",3500,11,"p",{est:1,src:"food",note:"每餐，咖啡店午餐約 3,000"}),B_("dinner","晚餐（出外吃）",6500,10,"p",{est:1,src:"food",note:"每餐，中價主菜約 4,500–5,000，另加飲品"}),B_("lob","赫本小龍蝦晚餐（D6）",11000,1,"p",{est:1,src:""})]],
 ["交通（每車，全組平均分攤）",[B_("car","租車 Zero Car（9/12 市區取車，Fiskislóð 22；9/22 市區還車，11 日）",18000,11,"c",{est:1,src:"",note:"每日價錢，9 月下旬 SUV／大旅行車估價，待報價；7 人加行李要較大的車"}),B_("carins","租車保險（SCDW＋碎石 GP＋沙塵 SAAP）",4500,11,"c",{est:1,src:"",note:"每日；碎石和沙塵是冰島最常見損壞，不要省；有些公司已包在日租，比較時看總價"}),B_("drv2","第二司機",1000,11,"c",{est:1,src:"",note:"每日；有些公司免費，取車時加名；每部車最少 2 個人可以駕駛"}),B_("km","道路里程費（每公里）",7,2000,"c",{src:"km",note:"2026 年起每公里約 6.95 ISK，數量 = 公里；有些租車公司已計入日租，這麼就剔走"}),B_("fuel","油費（約 2,000 公里）",29000,1,"c",{est:1,src:"km",note:"約 2,000 km × 每百公里 7 公升 × 約 205 ISK/L（2026 年油稅減了）；Costco 入油較便宜（要會員卡）"}),B_("tun","Vaðlaheiðargöng 隧道費",2200,1,"c",{est:1,note:"約 USD 17，網上繳"}),B_("parka","Parka 月費",490,1,"c",{src:"",note:"每部車開一個月費，免每次約 89 ISK 手續費；用完取消續訂"}),B_("park","停車費和雜費",6000,1,"c",{est:1,src:""})]],
 ["住宿（全組平均分攤，按上面「住宿」切換）",[B_("midh","D2 Miðhraun - Lava Resort（4 房 apartment，已確定）",108900,1,"g",{src:"",conf:1,note:"已確定；按每人 HKD 1,000 × 7 人、1 ISK = 0.0643 HKD 計；酒店早餐要另外付費（每人約 EUR 18），預算按自己解決計"}),B_("air1","D1 9/12 雷克雅維克 Reykjavík",90000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費；市中心較貴；選有停車位"}),B_("air3","D3 9/14 Old farm – Íslandsbærinn（Akureyri 附近，已訂）",100700,1,"g",{on:false,conf:1,src:"",note:"Agoda 總價 HKD 6,475，按 1 ISK = 0.0643 HKD 換算；不可退款"}),B_("air4","D4 9/15 米湖 Mývatn",75000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費"}),B_("air5","D5 9/16 埃伊爾斯塔濟 Egilsstaðir",60000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費"}),B_("air6","D6 9/17 赫本 Höfn",60000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費"}),B_("air7","D7 9/18 Hótel Jökulsárlón",70000,1,"g",{on:false,est:1,src:"",note:"估價，以酒店報價為準"}),B_("air8","D8 9/19 維克 Vík（Vík Apartments／Hotel Vík í Mýrdal）",70000,1,"g",{on:false,est:1,src:"",note:"整間屋（7 人）估價，已計服務費"}),B_("air9","D9 9/20 Brún（Austurbyggð 3, Laugarás；未定）",55000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費"}),B_("air10","D10 9/21 雷克雅維克 Reykjavík",90000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費；和 D11 連住 2 晚"}),B_("air11","D11 9/22 雷克雅維克 Reykjavík（第 2 晚）",90000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費"}),B_("clean","Airbnb 清潔費",10000,9,"g",{on:false,est:1,src:"",note:"每次預訂收一次；冰河湖附近連住兩晚算一次"}),B_("hotel","酒店（7 人約 4 間房，Miðhraun 以外 10 晚）",90000,10,"g",{on:true,est:1,src:"food",note:"每晚，每間雙人房約 20,000–25,000；部分包早餐；Hótel Jökulsárlón 等可能更貴"}),...DTBUD.filter(x=>x.id!=="dthike")]],
 ...(DT?[["個人預算：出發前（只有你看到）",[B_("tins","旅遊保險",8000,1,"p",{est:1,src:"",note:"包醫療、行程取消、租車自負額（CDW excess）；約 HKD 500，按自己保單改"}),B_("sim","eSIM／漫遊數據",3000,1,"p",{est:1,src:"",note:"12 日約 5–10 GB；Síminn、Nova 當地卡或 eSIM"})]]]:[]),
 ...(DTBUD.some(x=>x.id==="dthike")?[["個人預算：額外（只計參加的人）",DTBUD.filter(x=>x.id==="dthike")]]:[]),
 ...(DT?[["個人預算：自己填（只有你看到）",[B_("flight","機票",0,1,"i",{src:"",note:"各自購買；用積分就填稅項"}),B_("own","其他自己的開支",0,1,"i",{src:"",note:"例如自己加的活動、行李超重"})]]]:[])
];
/* 個人預算：各自付的項目，不計入大家一起付的總數；只有終極管理者看到 */
const PERS=new Set(BUD.flatMap(([c,rs])=>/^個人預算/.test(c)?rs.map(r=>r.id):[]));
/* 機票預填：只限 owner 本人自己那格（私人資料由伺服器下載，網頁原始碼不含數字） */
const FLIND=(OWNER&&Array.isArray(PRIV.FLIND))?PRIV.FLIND:null;
const FOOD={out:{lunch:11,dinner:10}};
const fI=n=>Math.round(n).toLocaleString("en-US");

const rowsAll=BUD.flatMap(([,r])=>r),actRows=rowsAll.filter(r=>r.scope==="a"),indRows=rowsAll.filter(r=>r.scope==="i");
const KEY="iceland-budget-v15";
let st={};try{st=JSON.parse(store.get(KEY)||"{}")}catch(e){st={}}
["people","cars","hkd","aud","stay"].forEach(k=>{if(st[k]!=null&&$("b-"+k))$("b-"+k).value=st[k]});
let ACT=st.act&&typeof st.act==="object"?{...st.act}:{};
if(!(st.pay&&st.pay._def1)&&!st.d1)ACT.dthike=1;
/* 價錢：管理者自己改的照用；其他人只保留已訂的實際價錢，其餘跟網站最新數字 */
rowsAll.forEach(r=>{const x=(st.rows||{})[r.id];if(x&&(DT||ACT[r.id])){r.price=x.price;r.qty=x.qty;if(DT)r.on=x.on}});
if(st.food==="cook")rowsAll.forEach(r=>{if(FOOD.out[r.id]!=null)r.qty=FOOD.out[r.id]});   /* 不再自己煮：舊設定改回出外吃 */
/* 自己：參加的自選項目（MJ）、個人開支（MI）；舊版「每人一格」按以前揀的「我是」轉過來 */
const ME0=(()=>{const v=parseInt(store.get("iceland-me"),10);return Number.isInteger(v)?v:Number.isInteger(st.me)?st.me:0})();
const MJ={},MI={};
actRows.forEach(r=>{const o=(st.mj||{})[r.id],old=((st.join||{})[r.id]||[])[ME0];MJ[r.id]=typeof o==="boolean"?o:typeof old==="boolean"?old:(r.dt?DT:r.def)});
indRows.forEach(r=>{const o=(st.mi||{})[r.id],old=((st.ind||{})[r.id]||[])[ME0],v=o!==undefined?o:old;MI[r.id]=v==null||v===""||!(+v>0)?(o===undefined&&old===undefined&&r.price>0?r.price:null):+v});
try{if(FLIND&&!(MI.flight>0)&&+FLIND[0]>0)MI.flight=+FLIND[0]}catch(e){}
const scopeTxt={p:"每人",c:"每車，按人數平分",g:"全組，按人數平分",i:"自己填"};
let CUR=store.get("iceland-cur")==="AUD"?"AUD":"HKD";
const RO=!REAL&&!DT;
/* 公開版：只顯示每日行程和住宿（注意事項、旅行費用隱藏） */
if(RO)document.documentElement.classList.add("pub");if(DT)document.documentElement.classList.add("dt");
const rate=()=>CUR==="AUD"?(+$("b-aud").value||0):(+$("b-hkd").value||0),cvx=x=>`${CUR} ${fI(x*rate())}`;
const RCI=Object.fromEntries(BUD.flatMap(([,rs],ci)=>rs.map(r=>[r.id,ci])));
/* 簡單分類：住宿、交通、活動、飲食、其他 */
const CATN=["住宿","交通","活動","飲食","其他"];
const catOf=r=>{if(r.id==="flight")return 1;if(r.id==="stok")return 2;const g=BUD[RCI[r.id]][0];return /^住宿/.test(g)?0:/^交通/.test(g)?1:/^(溫泉|活動|額外)/.test(g)?2:/^飲食/.test(g)?3:4};
let built=0;
function build(){
  const cols=DT?5:4;
  const head=`<thead><tr>${DT?"<th>計</th>":""}<th class="item">項目</th><th class="num">單價 ISK</th><th class="num">數量</th><th class="num">我的份額</th></tr></thead>`;
  const body=BUD.map(([cat,rs],ci)=>`<tr class="cat" data-ci="${ci}" tabindex="0" role="button" aria-expanded="${!BCOL.has(ci)}"><td colspan="${cols}"><span class="cari">${BCOL.has(ci)?"▸":"▾"}</span>${cat}</td></tr>`+rs.map(r=>{
    const tag=ACT[r.id]||r.conf?'<span class="tag tagok">已確認</span>':r.est?'<span class="tag">估</span>':"";
    const pq=r.scope==="i"?`<td class="num muted" colspan="2">自己填</td>`:DT?`<td class="num"><input type="number" id="bp-${r.id}" min="0" step="100" value="${r.price}" aria-label="${r.name} 單價"></td><td class="num"><input type="number" class="qty" id="bq-${r.id}" min="0" step="1" value="${r.qty}" aria-label="${r.name} 數量"></td>`:`<td class="num">${r.price>0?fI(r.price):'<span class="muted">未有價錢</span>'}</td><td class="num">${r.qty}</td>`;
    const me=r.scope==="i"?`<td class="num"><input type="number" class="ind" id="mi-${r.id}" min="0" step="500" value="${MI[r.id]!=null?MI[r.id]:""}" placeholder="ISK" aria-label="我的${r.name}（ISK）"></td>`:r.scope==="a"?`<td class="num"><label class="bjn"><input type="checkbox" id="mj-${r.id}"${MJ[r.id]?" checked":""}> 參加</label><small id="ms-${r.id}"></small></td>`:`<td class="num share" id="ms-${r.id}"></td>`;
    return `<tr id="br-${r.id}"${r.dt?' class="dtr"':""} data-ci="${ci}"${BCOL.has(ci)?" hidden":""}>${DT?`<td><input type="checkbox" id="bc-${r.id}" aria-label="計算 ${r.name}"${r.on?" checked":""}></td>`:""}<td class="item">${r.name}${tag}<small>${r.scope==="a"?"只計參加的人・":r.scope==="i"?"":scopeTxt[r.scope]+"・"}${r.note}</small></td>${pq}${me}</tr>`}).join("")).join("");
  $("b-table").innerHTML=head+`<tbody>${body}</tbody>`;built=1;
}
/* 只計自己：已確認（已訂）／估算分開；未有價錢的項目列出來，不當 0 */
function calc(){
  const ppl=7,cars=2;/* 已確定：7 人、2 部車 */
  if(!built)build();
  if(DT)rowsAll.forEach(r=>{const c=$("bc-"+r.id);if(c)r.on=c.checked;if(r.scope!=="i"&&$("bp-"+r.id)){r.price=Math.max(0,+$("bp-"+r.id).value||0);r.qty=Math.max(0,+$("bq-"+r.id).value||0)}});
  actRows.forEach(r=>{const c=$("mj-"+r.id);if(c)MJ[r.id]=c.checked});
  indRows.forEach(r=>{const c=$("mi-"+r.id);if(c){const v=c.value.trim();MI[r.id]=v===""||!(+v>0)?null:+v}});
  const cat=CATN.map(()=>({v:0,it:[]})),miss=[],pers=[];let ok=0,est=0;
  rowsAll.forEach(r=>{
    const unit=r.price*r.qty,joined=r.scope!=="a"||MJ[r.id];let mine=null;
    if(r.scope==="i"){mine=MI[r.id];if(r.on&&r.id==="flight"&&mine==null&&!PERS.has(r.id))miss.push(r.name)}
    else if(r.on&&joined){if(unit>0)mine=r.scope==="p"||r.scope==="a"?unit:r.scope==="c"?unit*cars/ppl:unit/ppl;else miss.push(r.name.replace(/（.*?）/g,""))}
    const cell=$("ms-"+r.id);if(cell)cell.textContent=!r.on?"–":!joined?"":mine==null?"未有價錢":fI(mine);
    const tr=$("br-"+r.id);if(tr)tr.classList.toggle("off",!r.on||!joined);
    if(r.on&&mine!=null&&PERS.has(r.id)){pers.push([r.name,mine]);return}
    if(r.on&&mine!=null){const conf=!!(ACT[r.id]||r.conf),c=cat[catOf(r)];if(conf)ok+=mine;else est+=mine;c.v+=mine;c.it.push([r.name,mine,conf])}
  });
  const tot=ok+est;
  $("b-tot").innerHTML=`<div class="you"><small>大家一起付（每人）</small><b>${fI(tot)} ISK</b><small>約 ${cvx(tot)}</small><small>${ppl} 人平分共用費用</small></div><div><small>已確認</small><b>${fI(ok)} ISK</b><small>已訂好</small><small>約 ${cvx(ok)}</small></div><div><small>估算</small><b>${fI(est)} ISK</b><small>官網價或估計</small><small>約 ${cvx(est)}</small></div>`;
  const mb=$("b-miss");mb.hidden=!miss.length;mb.textContent=miss.length?`未有價錢（${miss.length} 項，未計入總額）：${miss.join("、")}`:"";
  document.querySelectorAll("[data-bcur]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.bcur===CUR)));
  const pT=pers.reduce((a,x)=>a+x[1],0),pH=DT?`<details class="mecat bpers"><summary><i style="background:var(--chg)"></i>個人預算（只有你看到）<span>${pT?fI(pT):"–"}<small class="bcv">${pT?"約 "+cvx(pT):""}</small></span></summary>${pers.length?`<ul>${pers.map(([n,v])=>`<li>${esc(n)}<span>${fI(v)}</span></li>`).join("")}</ul>`:""}</details>`:"";
  $("b-me").innerHTML=pH+cat.map((c,i)=>`<details class="mecat"><summary><i style="background:var(--pc${i})"></i>${CATN[i]}<span>${c.v?fI(c.v):"–"}<small class="bcv">${c.v?"約 "+cvx(c.v):""}</small></span></summary>${c.it.length?`<ul>${c.it.map(([n,v,cf])=>`<li>${esc(n)}${cf?"（已確認）":""}<span>${fI(v)}</span></li>`).join("")}</ul>`:""}</details>`).join("");
  store.set(KEY,JSON.stringify({people:ppl,cars,hkd:+$("b-hkd").value||0,aud:+$("b-aud").value||0,mj:MJ,mi:MI,act:ACT,d1:1,rows:Object.fromEntries(rowsAll.map(r=>[r.id,{price:r.price,qty:r.qty,on:r.on}]))}));
}
["bs-tbl"].forEach(id=>{const d=$(id);if(!d)return;const v=store.get("iceland-"+id);if(v==="1")d.open=true;d.addEventListener("toggle",()=>store.set("iceland-"+id,d.open?"1":"0"))});
$("budget").addEventListener("change",e=>{
  const t=e.target;if(t.id==="b-cur"){CUR=t.value;store.set("iceland-cur",CUR);calc();return}
  calc();
});
$("budget").addEventListener("input",e=>{if(e.target.type==="number")calc()});
$("budget").addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-bcur]");if(!b)return;CUR=b.dataset.bcur;store.set("iceland-cur",CUR);calc()});
if(DT)$("b-adm").hidden=false;if(RO&&$("ps-budget"))$("ps-budget").hidden=true;
const used=[...new Set(rowsAll.map(r=>r.src).filter(Boolean))].filter(k=>SRC[k]);
$("b-src").innerHTML="價錢來源（2026 年資料）："+used.map(k=>`<a href="${SRC[k][1]}" target="_blank" rel="noopener">${SRC[k][0]}</a>`).join(" · ")+"。匯率為約數。";
if(!RO)calc();

/* page tabs */
/* 注意事項: tickable pre-departure checklist, day-of rules, emergency info (editable numbers saved on this device) */
const PRECHK=DATA.PRECHK;
const TEL=n=>`<a href="tel:${n.replace(/ /g,"")}">${n}</a>`;
const EMFIX=[
 [TEL("112"),"所有緊急情況：警察、救護、火警、搜救；112 Iceland app 可以一鍵傳送 GPS 位置"],
 [TEL("1700"),`24 小時醫療諮詢（非緊急）；雷克雅維克一帶夜間醫生 Læknavaktin ${TEL("1770")}`],
 ["雷克雅維克急症",`Landspítali 醫院 Fossvogur 急症室：${TEL("+354 543 2000")}`],
 ["阿克雷里急症",`Sjúkrahúsið á Akureyri（Eyrarlandsvegur，入口 C，24 小時）：${TEL("+354 463 0800")}`],
 ["塞爾福斯急症","HSU 醫院（Árvegur, Selfoss）：先打 112 或 1700"],
 ["中國大使館",`中國駐冰島大使館：Bríetartún 1, 105 Reykjavík（is.china-embassy.gov.cn）；外交部全球領事保護熱線 ${TEL("+86 10 12308")}`],
 ["香港入境處",`「協助在外香港居民」24 小時熱線：${TEL("+852 1868")}`],
 ["澳洲",`Smartraveller 24 小時領事緊急中心：${TEL("+61 2 6261 3305")}`]];
const EMIN=[["rent1","租車 24 小時（車 1）"],["rent2","租車 24 小時（車 2）"],["ins","保險緊急援助"],["pol","保單號碼"]];
let PREK={},EMV={};try{PREK=JSON.parse(store.get("iceland-pre")||"{}")}catch(e){}try{EMV=JSON.parse(store.get("iceland-emer")||"{}")}catch(e){}

/* 注意事項分類用的圖示和額外內容 */
const TIC={car:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="16" r="1.4"/><circle cx="16.5" cy="16" r="1.4"/></svg>',
 wx:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z"/><path d="M9 21l1-2M13 21l1-2"/></svg>',
 safe:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
 tide:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 10c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 20c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/></svg>',
 sos:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
 info:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
 save:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16v12H4z"/><path d="M4 11h16M8 7V5h8v2"/></svg>',
 home:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 fee:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M14.5 9.2c-.4-.9-1.4-1.4-2.5-1.4-1.5 0-2.5.8-2.5 1.9 0 2.6 5 1.4 5 4.1 0 1.1-1.1 1.9-2.5 1.9-1.2 0-2.2-.6-2.6-1.5M12 6v1.8M12 16.2V18"/></svg>'};

let TCAT=(()=>{try{const v=store.get("iceland-tcat");return /^(home|drive|fee|wx|sos|misc|save)$/.test(v||"")?v:"home"}catch(e){return "home"}})();

function renderTips(){
  /* every subtitle is a <details>; keep whatever the user already opened when re-rendering */
  const keep=new Set([...$("tips").querySelectorAll("details[open][data-k]")].map(d=>d.dataset.k));
  const sec=(k,h,body)=>`<details class="tsec" data-k="${escA(k)}"${keep.has(k)?" open":""}><summary class="tiph">${h}</summary>${body}</details>`;
  const dl=rows=>`<dl class="tipsdl">${rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl>`;
  const saveTop=`<ol class="tsave">${TOPSAVE.map(([a,amt,b])=>`<li><b>${a}</b><span class="amt">${amt}</span><small>${b}</small></li>`).join("")}</ol>`;
  
  
  const giftDl=`<dl class="tipsdl">${GIFT.map(([n,pr,cheap,note])=>`<dt>${n}</dt><dd>${pr!=="—"?`<b>價錢：</b>${pr}<br>`:""}<b>${cheap.startsWith("最便宜")?"":"提提你："}</b>${cheap}<br><small>${note}</small></dd>`).join("")}</dl>`;
  const TIPX=/^(瘋狗浪|地熱區|溫泉禮儀|租車折扣|時間原則|兩部車|不行碎石路|路況|雷克雅維克|Reykjavík.*|哪裡有|不要亂停|登記車牌|長車程日子|安全|查天氣)$/,FEEK=/^(收費|繳費方法|罰款|測速相機|付款)$/;
  const grp=h=>(TIPS.find(([x])=>x===h)||[h,[]])[1];
  const TI=(h,fl)=>grp(h).filter(([a])=>!TIPX.test(a)&&(!fl||fl(a))).map(([a,b])=>[a,b,h,a]);
  const pick=(h,a,lab)=>{const it=grp(h).find(([x])=>x===a);return it?[[lab||a,it[1],h,a]]:[]};
  const tdl=xs=>`<dl class="tipsdl tgrid">${xs.map(([a,b,h,o])=>`<div><dt>${a}</dt><dd>${b}${h?ieB("tip",h+"|"+(o||a),"text",b):""}</dd></div>`).join("")}</dl>`;
  const homeH=(()=>{let TD=null;try{TD=todayDay()}catch(e){}const first=days.find(x=>x.d>=1),pre=nowIS()<new Date(Date.UTC(2027,8,12)),raw=TD||(pre?first:null);let dh="";
    if(raw){const day=R(raw),k=sunKey[day.d],Nd=254+day.d,ns=(day.notes||[]).filter(n=>!/虛線框/.test(n[0])).map(n=>`<li>${hr(n[0])}</li>`).join(""),tot=drvTot(day);
      dh=`<div class="thd"><div class="thd-h"><b>${TD?"今日・":""}D${day.d} ${day.date}</b><button type="button" class="stlink" data-goday="${day.d}">看行程 ›</button></div><ul class="thd-f">${DT&&k&&pts[k]?`<li>日出 ${sunAt(Nd,pts[k][2],pts[k][1],1)}・日落 ${sunAt(Nd,pts[k][2],pts[k][1],0)}</li>`:""}${tot?`<li>車程約 ${fmt(tot)}，日落前要開完</li>`:""}</ul>${ns?`<ul class="thd-n">${ns}</ul>`:""}</div>`}
    const OFF=[["天氣","vedur.is","https://en.vedur.is/"],["安全警告","safetravel.is","https://safetravel.is/"],["路況","umferdin.is・電話 1777","https://umferdin.is/en"],["極光預報","vedur.is","https://en.vedur.is/weather/forecasts/aurora/"]];
    window.__homeDh=dh;return `<h3 class="tht">官方資訊</h3><div class="thoff">${OFF.map(([a,b,u])=>`<a href="${u}" target="_blank" rel="noopener"><b>${a}</b><small>${b} ↗</small></a>`).join("")}</div>`})();
  const sosBody=`${sec("sos-own",`保險和租車緊急電話（自己填，只存在這部機）`,`<div class="emin">${EMIN.map(([k,l])=>`<label>${l}<input type="text" data-em="${k}" value="${escA(EMV[k]||"")}" placeholder="未填" inputmode="${k==="pol"?"text":"tel"}">${EMV[k]&&k!=="pol"?`<a href="tel:${escA(String(EMV[k]).replace(/[^\d+]/g,""))}">撥打</a>`:""}</label>`).join("")}</div>`)}`;
  const saveH=saveTop;const _saveOld=()=>`${SAVE.map(([h,items])=>{const it=items.filter(([a])=>!SAVEDUP.test(a)&&!SAVELOW.test(a)&&!/^7 人分工/.test(a));return it.length?sec("s:"+h,h==="優惠券與折扣"?"其他優惠":"其他小技巧",dl(it)):""}).join("")}${DT?sec("s:gift","特色手信",`<p class="bnote">價錢是參考，以店內為準。</p>${giftDl}`):""}`;
  const CATS=[["home","官方・緊急",TIC.home,`${homeH}${RO?"":sosBody}`],
   ["know","出發須知",TIC.car,`${tdl([
   ["🚗 自駕","全日開車頭燈；開車那天一滴酒都不要喝；速限柏油路 90、碎石路 80、市區 50；不要在路中停車拍照"],
   ["⛽ 入油","剩半缸就入；自助油站要用有 PIN 碼的信用卡"],
   ["🅿️ 停車","用 Parka app 或者現場機器付款；不給會經租車公司罰停車費三至四倍"],
   ["📸 超速","1 號公路很多測速相機，罰款約 2–8 萬 ISK"],
   ["🚻 廁所","很多要 200–500 ISK；在油站或者餐廳買東西通常可以免費用"],
   ["🌡️ 天氣","9 月日間約 8–11°C、夜晚 3–6°C；洋蔥式著法，帶防風防水外套"],
   ["💨 強風","開車門要抓實，車門給風吹壞通常不包括保險"]])}`],
   ["save","省錢",TIC.save,saveH]];
  if(RO)CATS.splice(2);   /* 大眾版：官方＋出發須知（沒有預算頁，所以不要省錢） */
  if(!CATS.some(c=>c[0]===TCAT))TCAT="home";
  $("tips").innerHTML=`<div class="pghead"><h2>連結</h2></div>
   <div class="tcatnav"${CATS.length<2?" hidden":""} role="tablist" aria-label="注意事項分類">${CATS.map(([k,h,ic])=>`<button type="button" role="tab" id="tt-${k}" aria-controls="tc-${k}" aria-selected="${TCAT===k}" class="tct tc-${k}" data-tcat="${k}">${ic}<b>${h}</b></button>`).join("")}</div>
   ${CATS.map(([k,h,ic,body])=>`<section class="tpanel tc-${k}" id="tc-${k}" role="tabpanel" aria-labelledby="tt-${k}"${TCAT===k?"":" hidden"}>${body}</section>`).join("")}`;
  $("tips").querySelectorAll("[data-tcat]").forEach(b=>b.addEventListener("click",()=>{TCAT=b.dataset.tcat;store.set("iceland-tcat",TCAT);$("tips").querySelectorAll("[data-tcat]").forEach(x=>x.setAttribute("aria-selected",String(x===b)));$("tips").querySelectorAll(".tpanel").forEach(p=>p.hidden=p.id!=="tc-"+TCAT)}));
  $("tips").querySelectorAll("[data-goday]").forEach(b=>b.onclick=()=>{view("trip");select(+b.dataset.goday)});
  $("tips").querySelectorAll("[data-gopre]").forEach(b=>b.onclick=()=>{PSUB="pre";view("prep")});}
document.addEventListener("change",e=>{const t=e.target;if(t.dataset&&t.dataset.pre){if(t.checked)PREK[t.dataset.pre]=1;else delete PREK[t.dataset.pre];store.set("iceland-pre",JSON.stringify(PREK));const li=t.closest("li");if(li)li.classList.toggle("done",t.checked);if(typeof bkProg==="function")bkProg();if(typeof prepDash==="function")try{prepDash()}catch(err){}}
  else if(t.dataset&&t.dataset.em){const v=t.value.trim();if(v)EMV[t.dataset.em]=v;else delete EMV[t.dataset.em];store.set("iceland-emer",JSON.stringify(EMV));renderTips()}});
/* guide page: money-saving tips, in-depth food picks, booking checklist */
const GIFT=[
 ["姆明杯 Moomin mug","約 EUR 27–30 一隻（約 4,000–4,500 ISK）","最便宜：赫爾辛基機場非申根區 Moomin Shop（近 Gate 40，另一間近 21–22 閘口），價錢和芬蘭市面差不多，非歐盟居民還可以免稅","芬蘭 Arabia 出品；回程 KEF → 赫爾辛基 → 香港會經過。易碎，放手提行李。"],
 ["火山冰塊（威士忌石）","9 粒裝約 USD 38（約 5,000 ISK）","最便宜：網上 icelandicstore.is 和雷克雅維克市區手信店比較一下價先買","用冰島東南部的輝長岩 gabbro 切成小方塊，雪冷後放入酒杯，冷酒不會溶水。好重，記得計行李重量。"],
 ["Fischersund 香水","50 ml 香水海外售價約 USD 195；固體香膏 10 g 約 USD 64；試用裝 2 ml 約 USD 7","最便宜：雷克雅維克市中心 Fischersund 街門市（原產地，滿 12,000 ISK 可以退稅）；海外代理通常貴","Sigur Rós 主音 Jónsi 和兄弟姊妹開的家族品牌，用冰島野生香草。門市可以試香；D0、D1 下晝或 D12 早上在市中心時去。"],
 ["退稅提提你","—","同一張收據滿 12,000 ISK 才可以退稅","香水、羊毛衫可以集中在同一間店買，離境前在 KEF 機場辦。"]];
const TOPSAVE=[
 ["酒在 KEF 下機買","酒錢大約省一半","到達大堂免稅店買全程的酒；之後只有 Vínbúðin 賣酒，貴、時間短、星期日不開"],
 ["退稅","最多拿回約 14%","同一張收據滿 12,000 ISK；羊毛衫、香水集中一間買；3 個月內帶出境，離境前在 KEF 辦"],
 ["溫泉早訂、選非熱門時段","每人省約 1,000–3,000 ISK","藍湖、Sky Lagoon 按時段浮動價；早訂、選早上或者傍晚時段通常便宜一點"],
 ["自助油站＋優惠鎖匙扣","每部車省約 1,500–2,500 ISK","Orkan、Atlantsolía、ÓB 較便宜；租車送的鎖匙扣每公升再減約 10 ISK；全程約 140 公升"],
 ["刷卡選 ISK","省約 3–5% 匯率差","不要選港幣／澳元結算；用沒有海外手續費的卡"]];
const SAVEDUP=/^(退稅|溫泉早訂|酒|喝水|刷卡|午餐出去吃)/,SAVELOW=/^(N1 預付卡|油桶|Reykjavík City Card|Appy Hour)/;
const SAVE=[
 ["優惠券與折扣",[
  ["Icelandic Coupons app","免費下載，有餐廳、酒吧、團體優惠，部分是 2 送 1；用之前看清楚有效日期和條件。"],
  ["油站優惠鎖匙扣","租車公司通常送 Olís／ÓB 或 Orkan 優惠鎖匙扣，取車時問；網上資料指 Orkan 卡每公升減約 12 ISK，Olís 卡每公升減幾 ISK 再送咖啡。"],
  ["Costco（Garðabær）","冰島最便宜的油和大包裝食品，但入場和入油都要出示會員卡；Costco 會籍全球通用，有澳洲或香港 Costco 卡的人記得帶。沒有人有卡就不用專登去，入油去 Orkan、Atlantsolía 等自助油站，買東西去 Bónus、Krónan。旁邊 IKEA 餐廳（Kauptún 4）不用會員，是冰島最便宜吃飯的地方之一。"],
  ["退稅（Tax Free）","同一張收據滿 12,000 ISK 可以申請退增值稅；買東西時拿退稅表，離境前在 KEF 機場蓋印和退款，貨品和收據要帶身。"],
  ["溫泉早訂","藍湖 Blue Lagoon、Sky Lagoon 價錢按時段浮動，越早訂、選非熱門時段通常越便宜。"],
  ["Reykjavík City Card（24 小時 6,100 ISK）","48 小時 8,500、72 小時 10,500 ISK。包市內巴士（不包括去機場的 55 號）、8 個市內泳池（包括 Laugardalslaug、Sundhöll）和 17 間博物館；Perlan 只有折扣，Lava Show 9 折。D1、D12 有車又在市區時間短，不划算。"],
  ["Appy Hour app","雷克雅維克 Reykjavík 的 happy hour：啤酒約 800–1,100 ISK，平時約 1,200–1,600 ISK。"]]],
 ["省錢小技巧",[
  ["超市","Bónus（粉紅豬標誌，通常最便宜）、Krónan、Nettó；小鎮沒有大超市，經博爾加內斯 Borgarnes、阿克雷里 Akureyri、埃伊爾斯塔濟 Egilsstaðir、赫本 Höfn、塞爾福斯 Selfoss 時一次過買。"],
  ["喝水","水龍頭水可以直接喝，每人帶一個水瓶，不用買瓶裝水。"],
  ["酒","下機在 KEF 到達大堂免稅店買最便宜；之後只有 Vínbúðin 賣酒，營業時間短，星期日不開。"],
  ["午餐出去吃、晚餐自己煮","很多餐廳午餐有每日例牌或湯任添；湯配麵包約 1,500–2,200 ISK，熱狗約 800 ISK。晚餐選有廚房的住處煮。"],
  ["油站食物","N1、Olís 有熱狗、湯和三文治，比餐廳便宜又快。"],
  ["7 人分工","買大包裝一齊分；兩部車各帶一個保冷袋；早餐材料、零食一次過買（有 Costco 會員卡就去 Costco，沒有就 Bónus）。"],
  ["入油","剩半缸就入；自助油站（Orkan、Atlantsolía、ÓB）較便宜；9/22 市區還車（18:00 前）前入滿。"],
  ["N1 預付卡","不會便宜一點：每公升價錢和用信用卡一樣，N1 本身還不是最便宜那間。它只是幫到忘記信用卡 PIN 的人（無人油站要 PIN），和避開銀行海外手續費；餘額不退，買 3,000／5,000／10,000 ISK 就要用。用沒有海外手續費、知 PIN 的信用卡就不用買。"],
  ["油桶","不划算：冰島各油站油價差不多，買個油桶都要錢；車廂放汽油有危險，租車公司亦未必准。環島 1 號公路沿途油站夠多，剩半缸就入就得。"],
  ["租車總價","2026 年起冰島租車可能按公里另收道路費，比較報價時要看總價。"],
  ["刷卡","刷卡時選用 ISK 付款，不要選港幣或澳元（貨幣轉換較貴）；用沒有海外手續費的卡。"],
  ["停車","兩部車都在同一個停車 app 登記，避免漏繳被罰（罰款約停車費三至四倍）。"],
  ["Parka 月費","Parka 每次繳費另收約 89 ISK 手續費；開月費 490 ISK 就不用逐次給。一個月泊 6 次或以上就抵：今次經斯奈山冰川國家公園、冰河湖、斯卡夫塔山 Skaftafell、Reynisfjara、Skógafoss、Geysir 等都用 Parka，兩部車加上一定超過。出發前在 app 確認月費包不包括兩部車；用完記得取消續訂。"]]]
];
/* bookings: [name, when, how, lead time, note] */
const BOOK=DATA.BOOK;
/* accommodation ideas per night: [night, area, status, why, cheaper options, convenient options] */
let STAYS=[
 ["9/12（D1）","雷克雅維克 Reykjavík","未訂","藍湖之後入住，第二天早上去斯奈山半島",[["市中心 Airbnb 整間公寓（3–4 房）","7 人分攤通常最便宜，有廚房"],["Loft HI Hostel（Bankastræti 7）","青年旅舍私人房，市中心"]],[["選有免費停車位的住處","市中心路邊停車要收費，兩部車選 101 區外圍（例如 Laugardalur）較易泊"]]],
 ["9/13（D2）","Miðhraun（斯奈山半島）","已選","Miðhraun - Lava Resort，4 房 apartment，酒店有餐廳",[],[]],
 ["9/14（D3）","Old farm – Íslandsbærinn（Akureyri 附近）","已訂","Agoda 預訂，不可退款；入住 17:00 起，退房 12:00 前",[],[]],
 ["9/15（D4）","米湖 Mývatn","未訂","全團騎馬、Goðafoss；住米湖",[["Reykjahlíð 一帶 Airbnb／小屋","有廚房，7 人分攤"]],[["Reykjahlíð 一帶酒店或民宿","晚餐去 Vogafjós 方便"]]],
 ["9/16（D5）","埃伊爾斯塔濟 Egilsstaðir","未訂","D6 早上去 Seyðisfjörður 藍色教堂，之後南下赫本；市內有超市和餐廳",[["Airbnb 整間屋","7 人選有廚房；市內走路或者開車幾分鐘去 Bónus／Nettó"]],[["Egilsstaðir 市中心酒店或民宿","去超市和餐廳方便；出發前比較價錢和評分"]]],
 ["9/17（D6）","赫本 Höfn","未訂","長途車程、蝙蝠山之後入住；晚餐走路去 Pakkhús；D7 早上去冰河湖獨木舟",[["Höfn HI Hostel","青年旅舍家庭房，有廚房"],["港口附近 Airbnb","走路去餐廳和港口"]],[["港口一帶酒店／民宿","晚餐不用開車"]]],
 ["9/18（D7）","Hótel Jökulsárlón（Reynivellir，冰河湖以東約 15 公里）","已選","獨木舟、冰川健行之後入住，住 1 晚。酒店有餐廳、酒吧、戶外熱水池、桑拿",[["Nónhamar Cottages（Hof）","獨立小木屋，有廚房；2 間大屋（每間 3 人）＋ 1 間小屋（2 人）"],["Litla-Hof Guesthouse（Hof）","平價民宿，共用浴室，另有小屋"]],[["Adventure Hotel Hof","三星酒店，包早餐，在 Hofskirkja 旁邊"],["Hotel Skaftafell（Freysnes）／Svínafell 一帶民宿","離健行集合點最近"]]],
 ["9/19（D8）","維克 Vík","未訂","D8 休整日之後入住；第二天早上去黑沙灘只要 15 分鐘",[["Vík Apartments","有廚房，7 人分攤"]],[["Hotel Vík í Mýrdal","鎮中心酒店，走路去餐廳"]]],
 ["9/20（D9）","Brún（Austurbyggð 3, Laugarás）","未定","未訂；Mr Iceland 已取消",[],[],"https://www.google.com/maps/search/?api=1&query=Austurbygg%C3%B0+3+Laugar%C3%A1s+Iceland"],
 ["9/21（D10）","雷克雅維克 Reykjavík","未訂","下晝入住，夜晚 Sky Lagoon；第二天 Silfra 浮潛（可選）",[["Airbnb 整間公寓（連住 2 晚）","和 D1 一樣，選有停車位的"]],[["市中心酒店","走路去 Hallgrímskirkja、熱狗和購物街"]]],
 ["9/22（D11）","雷克雅維克 Reykjavík（第 2 晚）","未訂","和 D10 同一間；第二天早上市區半日遊再去機場",[],[]]
];

/* booking checklist: ticks are saved on this device */
let BKC={};try{BKC=JSON.parse(store.get("iceland-bkc")||"{}")}catch(e){BKC={}}
/* booking → budget: once ticked, type the real price and who paid; the budget row switches from 估 to 已訂 */
const BKBUD=[[/^Hvammsvík/,"hvamm"],[/^胡薩維克.*賞鯨/,"whale"],[/^冰河湖 Jökulsárlón 獨木舟/,"kayak"],[/^Troll 冰川健行/,"glac"],[/^Polar Hestar 騎馬/,"horse"],[/^Silfra/,"silf"],[/^Sky Lagoon/,"sky"],[/^Vök/,"vok"],[/^租車/,"car"],[/^旅遊保險/,"tins"],[/^Laugavegur 高地徒步團/,"dthike"]];
if(OV.stays&&OV.stays.length){STAYS=OV.stays;
 STAYS.forEach(st=>{const m=String(st[0]).match(/D(\d+)(?:[–-]D?(\d+))?/);if(!m)return;const a=+m[1],b=m[2]?+m[2]:a;
  for(let n=a;n<=b;n++){const dy=days.find(x=>x.d===n);if(dy)dy.stay=st[1]}
  const dl=days.find(x=>x.d===b);if(st[7]&&dl){const lg=(dl.v?dl.v.ok.legs:dl.legs)||[];const k=lg.length?lg[lg.length-1].b:null;if(k&&pts[k]){pts[k][2]=st[7][0];pts[k][1]=st[7][1];OVRK.add(k)}}
 })}
const STAYBUD=["air1","midh","air3","air4","air5","air6","air7","air8","air9","air10","air11"];
const bkBud=n=>{const m=BKBUD.find(([rx])=>rx.test(String(n).trim()));return m?m[1]:null};
function actHTML(bid){const r=rowsAll.find(x=>x.id===bid);if(!r||RO)return "";const lab=r.scope==="c"?"每部車實際總價":r.scope==="g"?(r.qty>1?"每晚實際價錢":"實際總價"):"每人實際價錢";
  return `<div class="bkx bkact"><label><span>${lab}</span><span class="bkin"><input type="number" min="0" step="100" data-act="${bid}" value="${ACT[bid]?r.price:""}" placeholder="估 ${fI(r.price)}" aria-label="${lab}"><small>ISK</small></span></label>${ACT[bid]?'<span class="tag tagok">已計入旅行費用</span>':''}</div>`}
document.addEventListener("change",e=>{const t=e.target,bid=t.dataset&&t.dataset.act;if(!bid)return;const r=rowsAll.find(x=>x.id===bid);if(!r)return;
  if(t.dataset.act){if(t.value===""){delete ACT[bid]}else{r.price=Math.max(0,+t.value||0);if(r.scope==="c")r.qty=1;ACT[bid]=1;r.on=true}}
  built=0;calc();const w=t.closest(".bkact");if(w&&w.isConnected&&w.parentNode)try{w.outerHTML=actHTML(bid)}catch(err){}});
/* free-cancellation date per booking (bk id → yyyy-mm-dd) and latest-booking-date view */
let CANC={};try{CANC=JSON.parse(store.get("iceland-bcancel")||"{}")}catch(e){CANC={}}
let TASK={};try{TASK=JSON.parse(store.get("iceland-task")||"{}")||{}}catch(e){TASK={}}
let BKV=store.get("iceland-bkv")==="day"?"day":"dl";   /* 預設按期限，最急的排最前 */
let BKTOUCH=false;   /* 自己打開／收起過就不再自動打開第一組 */
const T0=new Date(Date.UTC(2027,8,12));
const isoD=d=>d.toISOString().slice(0,10),mdD=d=>`${d.getUTCMonth()+1}/${d.getUTCDate()}`;
function bkDue(r){if(r[5])return {d:new Date(r[5]+"T00:00:00Z")};const lt=String(r[3]||""),m=String(r[1]).match(/D(-?\d+)/);
  const at=m?new Date(Date.UTC(2027,8,11+ +m[1])):T0;if(/越早越好|訂機票後/.test(lt))return {asap:1};
  let n=null,x;if((x=lt.match(/(\d+)\s*[–-]\s*(\d+)\s*個月/)))n=+x[2]*30;else if((x=lt.match(/(\d+)\s*個月/)))n=+x[1]*30;
  else if((x=lt.match(/(\d+)\s*[–-]\s*(\d+)\s*星期/)))n=+x[2]*7;else if((x=lt.match(/(\d+)\s*星期/)))n=+x[1]*7;
  else if(/一兩日/.test(lt))n=2;else if(/幾日/.test(lt))n=4;else if(/一星期/.test(lt))n=7;if(n==null)return null;return {d:new Date(at-n*864e5)}}
const todayISO=()=>{const t=new Date();return new Date(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()))};
function cxHTML(id){let v=CANC[id]||"";if(!v)try{v=CANCDEF()[id]||""}catch(e){}let w="";if(v){const left=Math.round((new Date(v+"T00:00:00Z")-todayISO())/864e5);w=left<0?`<span class="cp">已過免費取消期</span>`:left<=14?`<span class="cw">還有 ${left} 日免費取消</span>`:""}
  return `<div class="bkx"><label>免費取消至 <input type="date" data-cx="${id}" value="${v}"></label>${w}</div>`}
document.addEventListener("change",e=>{const id=e.target.dataset&&e.target.dataset.cx;if(!id)return;if(e.target.value)CANC[id]=e.target.value;else delete CANC[id];store.set("iceland-bcancel",JSON.stringify(CANC));const w=e.target.closest(".bkx");if(w)w.outerHTML=cxHTML(id)});
function bkProg(){const all=taskAll().map(t=>tStat(t).s),c=k=>all.filter(x=>x===k).length,ok=c("done")+c("na");
  document.querySelectorAll("#bookp .bkc").forEach(e=>{const xs=[...e.closest("h3").nextElementSibling.querySelectorAll("li[data-ts]")];e.textContent=TKF==="all"?`${xs.filter(x=>/done|na/.test(x.dataset.ts)).length}/${xs.length}`:`${xs.length} 項`});
  const t=$("bkprog");if(t)t.innerHTML=`已訂 <b>${ok}</b> / ${all.length}${SYNC.url?"":`<small class="bklocal"> · 狀態只存在這部手機</small>`}<div class="bkbar"><i style="width:${all.length?Math.round(ok/all.length*100):0}%"></i></div>`;
  const f=$("tkf");if(f)f.innerHTML=(TKF==="stay"?`<button type="button" data-tkf="todo" class="tkstay" aria-label="取消只看住宿">只看住宿 ✕</button>`:`<span class="tkseg">${[["todo","未訂",all.length-ok],["done","已訂",ok],["all","全部",all.length]].map(([k,l,n])=>`<button type="button" data-tkf="${k}" aria-pressed="${TKF===k}">${l} <b>${n}</b></button>`).join("")}</span>`)+`<button type="button" class="tksort" data-bkv2="${BKV==="day"?"dl":"day"}" aria-label="轉排列方式">⇅ ${BKV==="day"?"按日子":"按期限"}</button>`;
  if(typeof prepDash==="function")try{prepDash()}catch(e){}}
/* 改狀態：同時更新舊剔格（BKC／PREK），等其他功能照用 */
document.addEventListener("change",e=>{const id=e.target.dataset&&e.target.dataset.task;if(!id)return;const v=e.target.value,on=v==="done"||v==="recheck";
  TASK[id]={s:v,t:Date.now()};store.set("iceland-task",JSON.stringify(TASK));
  if(/^(p\d+|fly)$/.test(id)){if(on)PREK[id]=1;else delete PREK[id];store.set("iceland-pre",JSON.stringify(PREK))}else if(!/^dtn/.test(id)){if(on)BKC[id]=1;else delete BKC[id];store.set("iceland-bkc",JSON.stringify(BKC))}
  const y=window.scrollY;try{renderGuide()}catch(err){}try{window.scrollTo(0,y)}catch(err){}try{if(typeof renderHome==="function"&&!$("home").hidden)renderHome()}catch(err){}});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tkf]");if(!b)return;TKF=b.dataset.tkf;const y=window.scrollY;renderGuide();try{window.scrollTo(0,y)}catch(err){}});
document.addEventListener("change",e=>{const id=e.target.dataset&&e.target.dataset.bk;if(!id)return;if(e.target.checked)BKC[id]=1;else delete BKC[id];store.set("iceland-bkc",JSON.stringify(BKC));const li=e.target.closest("li");li.classList.toggle("done",e.target.checked);{const cx=li.querySelector(".bkx:not(.bkact)");if(e.target.checked&&!cx&&!/不接受訂位/.test(li.textContent)){const m=li.querySelector(".bkmore")||li.querySelector(".bkm");m.insertAdjacentHTML("afterend",cxHTML(id))}else if(!e.target.checked&&cx)cx.remove()}const bid=bkBud((li.querySelector(".bkn")||{}).textContent||""),ex=li.querySelector(".bkact");if(bid){if(e.target.checked&&!ex)li.insertAdjacentHTML("beforeend",actHTML(bid));if(!e.target.checked&&ex)ex.remove()}bkProg()});
/* group booking items by the first day number in their date text; ids stay bk{category}_{row} so old ticks survive */
const BOOKDT=(PRIV.BOOKDT||["",[]]);
const BKHIDE=/^(不接受訂位|Vök Baths|GeoSea|Messinn|Settlement Center|Strikið|Vogafjós|Hof 一帶晚餐|旅遊保險|safetravel|再確認|Parka|離線地圖|eSIM|Lava Show|Perlan)/;
/* ===== 任務：事項、期限、狀態、連結 =====
   狀態：todo 未訂／未做、done 已訂／已做、recheck 要再確認、na 不用訂。存在 TASK（會同步）；舊的剔格（BKC／PREK）當做「已訂」。
   自動「要再確認」：免費取消期限前 14 日；受天氣影響的活動出發前 7 日（在那段時間再選「已訂」就當確認了）。 */
const TIMP=/^(租車|9\/\d+ 住宿|.*冰川健行|旅遊保險|駕駛執照|離線地圖)/,TWX=/獨木舟|冰川健行|賞鯨|冰浮|騎馬|浮潛/;
const PREDUE={"旅遊保險":"asap","駕駛執照":"2027-07-31","8 月尾再確認":"2027-08-31"},PREDEF="2027-08-29";
/* 徒步團免費取消期限：按名稱搵返嗰行（BOOKDT 行數會變） */
const CANCDEF=()=>{if(!DT)return {};const i=(BOOKDT[1]||[]).findIndex(r=>/Laugavegur/.test(r[0]));return i>=0?{[`bk${BOOK.length}_${i}`]:"2027-08-23"}:{}};
/* 已揀／已訂住宿：用官方網站（只限現有資料已有嘅網址）；冇就留空，唔再自動跳去 Airbnb 搜尋 */
/* D&T 自己嘅住宿：同一間（名一樣）喺「Dorcas & Tebe 預訂」再出現一次就合併成一張，資料（供應商、確認編號、條款）全部保留 */
const dtnKey=x=>String(x&&x[1]||"").split(/[，,（(]/)[0].trim(),
  dtnBk=x=>{const k=dtnKey(x);return k?(BOOKDT[1]||[]).map((r,ri)=>[r,ri]).filter(([r])=>String(r[0]).includes(k)):[]},
  dtnNote=x=>{const ps=[];const add=t=>String(t||"").split(/[；，]/).map(v=>v.trim().replace(/^已訂\s*/,"")).filter(Boolean).forEach(v=>{if(ps.includes(v)||(/^實付/.test(v)&&ps.some(p=>/^實付/.test(p))))return;ps.push(v)});add(x[3]);dtnBk(x).forEach(([r])=>add(r[4]));return ps.join("；")},
  dtnProv=x=>{const r=dtnBk(x).map(([r])=>r[2]).find(v=>v&&v!=="—");return r||""},
  dtnLink=x=>{if(x[4])return x[4];const k=dtnKey(x);const d=k&&(PRIV.DOCS||[]).find(o=>String(o.t||"").includes(k)&&o.files&&o.files[0]);return d?d.files[0][1]:""};
const STAYURL=[[/Miðhraun|Lava Resort/i,"https://lavaresort.is"],[/Mr Iceland/i,"https://mriceland.is"]],stayURL=t=>{const m=STAYURL.find(([r])=>r.test(t));return m?m[1]:""};
function taskAll(){const L=[],dn=n=>{const m=String(n).match(/D(-?\d+)/);return m?+m[1]:null};
  const link=t=>{t=String(t||"");const u=t.match(/\b([a-z0-9-]+\.(?:is|com|net|org|co\.uk))\b/i);if(u)return "https://"+u[1];const ph=t.match(/\+\d[\d ]{6,}/);return ph?"tel:"+ph[0].replace(/ /g,""):""};
  const cats=DT?[...BOOK,BOOKDT]:BOOK;
  const dupBk=new Set();if(DT)try{DTNIGHTS.forEach(x=>dtnBk(x).forEach(([r,ri])=>dupBk.add(ri)))}catch(e){}
  cats.forEach(([h,rows],ci)=>rows.forEach((r,ri)=>{if(BKHIDE.test(r[0])||r[0]==="不接受訂位"||r[0]==="住宿")return;if(ci===BOOK.length&&rows===BOOKDT[1]&&dupBk.has(ri))return;const id=`bk${ci}_${ri}`,d=dn(r[1]);
    L.push({id,kind:"bk",dt:ci===BOOK.length&&rows===BOOKDT[1],name:r[0],cat:h.replace(/（.*）/,""),day:d!=null&&d>=1?d:null,when:r[1],due:bkDue(r),link:link(r[2]),r,legacy:!!BKC[id]||/^已訂/.test(String(r[4]||""))})}));
  const PREHIDE=/^(溫泉用品|轉插和充電|信用卡|取車檢查|8 月尾再確認|預訂確認)$/;
  [...(DT&&FLIGHTS?[[["機票","每人自己買；按「航班」看航段"],"fly"]]:[]),...PRECHK.map((x,i)=>[x,"p"+i]).filter(([x])=>!PREHIDE.test(x[0]))].forEach(([[a,b],id])=>{
    const dd=PREDUE[a]||PREDEF;L.push({id,kind:"pre",name:a,note:b,day:null,due:dd==="asap"?{asap:1}:{d:new Date(dd+"T00:00:00Z"),sug:1},legacy:!!PREK[id]})});
  STAYS.forEach((x,i)=>{const id="stay"+i;let o=null;try{o=stayInfo(i,x[0])}catch(e){}const nm=o&&o.name?o.name:x[1].replace(/（.*?）/g,"");
    L.push({id,kind:"stay",si:i,name:`${x[0].replace(/（.*）/,"")} 住宿：${nm}`,disp:(d=>/^[A-Za-zÀ-ÿÞþÐð]/.test(d)?d.replace(/[\s\u4e00-\u9fff]+$/,""):d)(String(nm).replace(/\s*[（(][^）)]*[）)]\s*/g," ").trim()),sub:["住宿",(x[1].match(/第 ?\d+ ?晚/)||[""])[0]].filter(Boolean).join(" · "),note:x[2]==="已選"?"已選":"",day:dn(x[0]),due:{asap:1},legacy:!!BKC[id],
      link:(/^已(揀|選|訂)/.test(x[2])||BKC[id])?stayURL(x[1]+" "+nm):x[6]?"":`https://www.airbnb.com/s/${encodeURIComponent(x[1].split(/[：／（]/)[0].replace(/\s.*$/,""))}--Iceland/homes?adults=7`})});
  if(DT)try{DTNIGHTS.forEach((x,i)=>{const nt=dtnNote(x).split("；"),pv=dtnProv(x),area=String(x[1]).split(/[，,]/).slice(1).join("，").trim();
    L.push({id:"dtn"+i,kind:"dtn",name:`${x[0]} 住宿（D&T）：${x[1]}`,disp:dtnKey(x),sub:[x[0],"住宿",area].filter(Boolean).join("・"),dt:1,note:nt[0]||"",r:nt.length>1||pv?[x[1],"",pv||"—","—",nt.slice(1).join("；")]:null,day:null,due:null,link:x[4]||"",legacy:x[2]==="已訂",na0:x[2]==="已包"})})}catch(e){/* 開頁時 DTNIGHTS 可能未準備好 */}
  return L}
function tStat(t){const x=TASK[t.id],now=+todayISO();let s=x&&x.s?x.s:t.na0?"na":t.legacy?"done":"todo",auto="";
  if(s==="done"){const cx=CANC[t.id]||CANCDEF()[t.id];let from=null;
    if(cx){const c=new Date(cx+"T00:00:00Z"),left=Math.round((c-now)/864e5);if(left>=0&&left<=14){auto=`${mdD(c)} 前可以免費取消，確認要不要保留`;from=+c-14*864e5}}
    if(!auto&&t.day!=null&&TWX.test(actTx(t.name))){const dd=new Date(Date.UTC(2027,8,11+t.day)),left=Math.round((dd-now)/864e5);if(left>=0&&left<=7){auto="出發前 7 日：看天氣，確認有團和集合時間";from=+dd-7*864e5}}
    if(auto&&x&&x.t&&x.t>=from)auto="";if(auto)s="recheck"}
  return {s,auto}}
const TST={todo:["未訂","todo"],done:["已訂","ok"],recheck:["要再確認","chg"],na:["不用訂","na"]},TSTP={todo:"未做",done:"已做",recheck:"要再確認",na:"不用做"};
const tDue=(t,s)=>{if(s!=="todo"||!t.due)return "";if(t.due.asap)return `<b class="tkd">越早越好</b>`;const left=Math.round((t.due.d-todayISO())/864e5);
  return `<b class="tkd${left<0?" late":left<=30?" soon":""}">${left<0?"已過期限・":""}${t.due.sug?"建議 ":""}${t.due.d.getUTCFullYear()}/${mdD(t.due.d)} 前</b>`};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".tk-a .tkdet");if(!b)return;const m=b.nextElementSibling,o=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",String(o));if(m)m.hidden=!o});

/* ===== 旅程中：開車行一按就導航，前面的站自動打勾；右下角「繼續去」下一站 =====
   打勾只存在這部手機（iceland-done-日子）；旅程期間才顯示勾；導航任何時候都可以用 */
/* 地點名：只取外文名（例如 Vestrahorn），沒有就用原名 */
function tripName(k){try{if(Q[k])return String(Q[k]).replace(/,.*$/,"");const v=String(pts[k][0]).replace(/（.*）/,"");const m=v.match(/[A-Za-zÀ-ÿÞþÐðÆæ][^\u3400-\u9fff（(]*/);return (m?m[0]:v).trim()}catch(e){return ""}}
function tripLive(){try{if(!REAL&&!DT)return false;/* 公眾版唯讀：冇完成剔號／完成狀態 */return HPHASE()===3||store.get("iceland-ticktest")==="1"}catch(e){return false}}
function tripDone(d){try{return new Set(JSON.parse(store.get("iceland-done-"+d)||"[]"))}catch(e){return new Set()}}
function tripSave(d,S){try{store.set("iceland-done-"+d,JSON.stringify([...S].sort((a,b)=>a-b)))}catch(e){}}
function tripNavApply(root){try{(root||document).querySelectorAll("article.day[data-d]").forEach(art=>{const d=art.dataset.d,sc=art.querySelector(".sched.rich");if(!sc)return;
  const rows=[...sc.querySelectorAll(":scope>.a")],live=tripLive(),S=tripDone(d);
  rows.forEach((a,i)=>{a.dataset.ri=i;
    if(a.classList.contains("drv")&&a.dataset.nav&&!a.querySelector(".drvgo")){const g=document.createElement("a");g.className="drvgo";g.href=a.dataset.nav;g.target="_blank";g.rel="noopener";g.setAttribute("aria-label","導航去 "+(pts[a.dataset.to]?String(pts[a.dataset.to][0]).replace(/（.*）/,""):(Q[a.dataset.to]||"")));
      while(a.firstChild)g.appendChild(a.firstChild);g.insertAdjacentHTML("beforeend",'<span class="drvpill">導航</span>');a.appendChild(g);a.classList.add("hasnav")}
    if(d==="-4"&&!a.dataset.nav&&!a.classList.contains("drv")&&/Bus Stop #01|市政廳/.test(a.textContent)){a.dataset.nav="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent("Reykjavík City Hall, Tjarnargata 11, Reykjavík");a.dataset.walk="1"}   /* 徒步：集合點導航 */
    if(!a.dataset.nav&&a.classList.contains("m")&&MO[d]&&/▾/.test(a.textContent)){const mt=/(早午餐|早餐|午餐|晚餐)/.exec(a.textContent),M=mt&&MO[d][mt[1]],o=M&&M.o.find(x=>oid(x)===mselGet(d,mt[1]));if(o&&o.q){a.dataset.nav=/^https?:/.test(o.q)?o.q:"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(o.q);if(+d<1)a.dataset.walk="1"}if(M&&(REAL||DT)&&!a.querySelector(".mpick"))a.insertAdjacentHTML("beforeend",`<button type="button" class="mpick noen" data-mpick="1">${o?"更改":"揀餐廳"}</button>`)}   /* 已揀餐廳：行程表直接有導航；揀／更改開 Bottom Sheet */
    if(!a.classList.contains("drv")&&a.dataset.nav&&!a.querySelector(".depgo")){
      /* 早上出發：標題只寫「退房出發」，下面細字寫車程和路線（目的地就是下一行）；「出發，前往…」（例如可選景點、機場）照舊 */
      const tn=a.querySelector(".tl-n"),T=tn?tn.textContent.trim():"",mm=T.match(/^(退房出發|出發)(?:，(.*))?$/);let line="";
      if(tn&&mm&&!/^出發，前往/.test(T)){const fmt=x=>{const h=Math.floor(x/60),m=x%60;return h?`${h} 小時${m?` ${m} 分鐘`:""}`:`${m} 分鐘`};
        const note=(mm[2]||"").split("，").filter(x=>x&&!/^前往/.test(x)),ds=a.querySelectorAll(".tl-d");
        ds.forEach(d=>{const v=d.textContent.replace(/[，,]?\s*由[^，,]*?開車約 ?[\d小時分鐘 ]+$/,"").replace(/[，,]?\s*約 ?[\d小時分鐘 ]+$/,"").trim();if(!v)d.remove();else d.textContent=v});
        const dm=+a.dataset.dm;line=[dm?"約 "+fmt(dm):"",...note].filter(Boolean).join(" · ");tn.textContent=mm[1];tn.classList.add("noen")}
      a.insertAdjacentHTML("beforeend",`<a class="drvgo depgo${line?" depline":""}" href="${a.dataset.nav.replace(/"/g,"&quot;")}" target="_blank" rel="noopener">${line?`<span class="depm"><svg class="cnic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/></svg>${DOCX.esc(line)}</span>`:""}<span class="drvpill${a.dataset.walk||a.dataset.bus?" emo":""}">${a.dataset.walk?"🚶 導航":a.dataset.bus?"🚌 導航":"導航"}</span></a>`)}
    if(a.classList.contains("drv"))return;
    const t=a.previousElementSibling&&a.previousElementSibling.classList.contains("t")?a.previousElementSibling:null;
    if(live&&t&&!t.querySelector(".tick")){t.insertAdjacentHTML("beforeend",`<button type="button" class="tick noen" data-tick="${d}|${i}" aria-label="已到"></button>`)}
    const on=live&&S.has(i);a.classList.toggle("done",on);if(t){t.classList.toggle("done",on);const b=t.querySelector(".tick");if(b)b.setAttribute("aria-pressed",String(on))}});
  /* 右下角：繼續去第一個未到的站 */
  const nb=art.querySelector(".navbtn");if(!nb)return;if(!nb.dataset.day){nb.dataset.day=nb.getAttribute("href")||"";nb.dataset.lab=(nb.querySelector("span")||{}).textContent||"導航"}
  /* 下一個要去的站：第一個「目的地未打勾」的導航行 */
  const destOf=r=>{const i=+r.dataset.ri;const j=rows.findIndex((x,k)=>k>i&&!x.classList.contains("drv"));return j},nx=live?rows.find(r=>r.dataset.nav&&(()=>{const j=destOf(r);return j>=0&&!S.has(j)})()):null,sp=nb.querySelector("span");
  if(sp)sp.classList.add("noen");if(nx){nb.href=nx.dataset.nav;const n=tripName(nx.dataset.to);if(sp)sp.textContent=(S.size?"繼續去 ":"出發去 ")+String(n).split(/[\s（(]/)[0];nb.setAttribute("aria-label","繼續導航去 "+n)}
  else{nb.href=nb.dataset.day;if(sp)sp.textContent=nb.dataset.lab;nb.setAttribute("aria-label","Google Maps 整日導航")}})}catch(e){}}
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
  const b=t.closest(".tick");if(b&&!REAL&&!DT){e.preventDefault();return}if(b){e.preventDefault();e.stopPropagation();const [d,i]=b.dataset.tick.split("|"),S=tripDone(d);S.has(+i)?S.delete(+i):S.add(+i);tripSave(d,S);tripNavApply(b.closest("article.day")?.parentElement||document);return}
  const g=t.closest(".drvgo");if(g&&tripLive()){const a=g.closest(".a"),art=a.closest("article.day[data-d]");if(!art)return;const d=art.dataset.d,S=tripDone(d),me=+a.dataset.ri;
    const dep=g.classList.contains("depgo");art.querySelectorAll(".sched.rich>.a").forEach(r=>{const i=+r.dataset.ri;if((i<me||(dep&&i===me))&&!r.classList.contains("drv"))S.add(i)});tripSave(d,S);setTimeout(()=>tripNavApply(art.parentElement),50)}},true);
function TKOPEN(li){try{const b=li&&li.querySelector(".tkdet");if(b){b.setAttribute("aria-expanded","true");if(b.nextElementSibling)b.nextElementSibling.hidden=false}}catch(e){}}
function tLi(t){const {s,auto}=tStat(t),lab=t.kind==="pre"?TSTP:Object.fromEntries(Object.entries(TST).map(([k,v])=>[k,v[0]])),imp=TIMP.test(t.name),r=t.r;
  const more=r?[r[2]&&r[2]!=="—"&&`<dt>點訂</dt><dd>${r[2]}</dd>`,r[3]&&r[3]!=="—"&&`<dt>提早</dt><dd>${r[3]}</dd>`,r[4]&&`<dt>備註</dt><dd>${r[4]}</dd>`].filter(Boolean).join(""):"";
  const subI=(t.kind==="stay"||t.kind==="dtn")&&t.disp;const meta=[subI&&t.sub,subI&&imp&&`<b class="tkimpi">重要</b>`,t.kind==="bk"&&t.when,t.note,tDue(t,s),auto&&`<b class="tkr">${auto}</b>`].filter(Boolean).join(" · ");
  /* 已訂：免費取消日期、實際價錢（收起在 ⓘ） */
  const bkd=s==="done"||s==="recheck",payH=bkd?((t.kind==="bk"?cxHTML(t.id)+(bkBud(t.name)?actHTML(bkBud(t.name)):""):"")+(t.kind==="stay"&&STAYBUD[t.si]?actHTML(STAYBUD[t.si]):"")):"";
  /* 住宿：原本「每日住宿」的資料放入 ⓘ（為甚麼選、選擇、訂好的詳情、地圖） */
  let sx="";if(t.kind==="stay")try{const i=t.si,[night,area,status,why,cheap,conv,murl]=STAYS[i],b=s==="done"||s==="recheck",o=stayInfo(i,night);
    const map=murl||("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(String(o&&o.addr&&!/待|未列/.test(o.addr)?o.addr:area).replace(/：.*/,"").split("／")[0]+" Iceland"));
    sx=`<div class="tkst"><p>${why}</p>${stayInfoHTML(i,night,b)}${!b&&status!=="已選"&&(cheap.length||conv.length)?`<div class="opts">${cheap.length?`<div><b>最便宜</b><ul>${cheap.map(([n,x])=>`<li>${n}<small>${x}</small></li>`).join("")}</ul></div>`:""}${conv.length?`<div><b>最方便</b><ul>${conv.map(([n,x])=>`<li>${n}<small>${x}</small></li>`).join("")}</ul></div>`:""}</div>`:""}<a class="plink" href="${escA(map)}" target="_blank" rel="noopener">Google Maps ↗</a></div>`}catch(e){/* 開頁時住宿資料未準備好 */}
  return `<li class="tk tk-${s}${t.dt?" tkdt":""}" data-ts="${s}" data-tid="${t.id}"><div class="tk-h"><select class="tst st ${TST[s][1]}" data-task="${t.id}"${RO?" disabled":""} aria-label="狀態：${String(t.name).replace(/<[^>]*>/g,"")}">${Object.keys(TST).map(k=>`<option value="${k}"${k===s?" selected":""}>${lab[k]}</option>`).join("")}</select><span class="bkn${subI&&!/[\u4e00-\u9fff]/.test(t.disp)?" noen":""}">${subI?t.disp:t.name}</span>${imp&&!subI?`<span class="tkimp">重要</span>`:""}</div>
   ${meta?`<div class="bkm">${meta}</div>`:""}${t.link||more||sx||payH?`<div class="tk-a">${t.link?`<a class="tkln" href="${t.link}" target="_blank" rel="noopener">${t.link.startsWith("tel:")?"打電話":/airbnb/.test(t.link)?"Airbnb":/drive\.google/.test(t.link)?"確認信":t.kind==="stay"||t.kind==="dtn"?"官方網站":"去訂"} ↗</a>`:""}${more||sx||payH?`<button type="button" class="tkdet" aria-expanded="false">詳情</button><div class="bkmore tkmore" hidden>${payH}${more?`<dl>${more}</dl>`:""}${sx}</div>`:""}</div>`:""}
   ${t.id==="fly"?`<details class="flc"${FLYOPEN?" open":""}><summary>航班</summary>${FLIGHTS.replace(' id="g-fly"',"").replace('<h3 class="bkh">機票</h3>',"")}</details>`:""}
</li>`}
let TKF="todo";   /* 預設只看未訂／未做 */
const BKOPEN=new Set();   /* 打開了的任務分組（預設全部收起） */
function bkDays(){const all=taskAll().map(t=>({t,st:tStat(t).s})),imp=x=>TIMP.test(x.t.name)?0:1;
  const L=TKF==="all"?all:TKF==="stay"?all.filter(x=>/^(stay|dtn)$/.test(x.t.kind)):all.filter(x=>TKF==="done"?/^(done|na)$/.test(x.st):TKF==="todo"?!/^(done|na)$/.test(x.st):x.st===TKF);
  let first=!BKTOUCH;
  const grp=(head,xs,col)=>{if(!xs.length)return "";const op=TKF==="stay"||BKOPEN.has(head)||(first&&!(first=false));return `<h3 class="tiph bkday bkcol" role="button" tabindex="0" aria-expanded="${op}" data-g="${String(head).replace(/"/g,"&quot;")}"${col?` style="--dc:${col}"`:""}>${head}<span class="bkc"></span></h3><ul class="bkchk tkl"${op?"":" hidden"}>${xs.sort((a,b)=>imp(a)-imp(b)).map(x=>tLi(x.t)).join("")}</ul>`};
  if(!L.length)return `<p class="rhint">沒有這類項目。</p>`;
  if(BKV==="dl"){const late=[],asap=[],mon=new Map(),none=[],now=+todayISO();
    L.forEach(x=>{const d=x.t.due;if(x.st!=="todo"||!d)none.push(x);else if(d.asap)asap.push(x);else if(+d.d<now)late.push(x);else{const k=d.d.getUTCFullYear()*100+d.d.getUTCMonth()+1;if(!mon.has(k))mon.set(k,[]);mon.get(k).push(x)}});
    const byD=xs=>xs.sort((a,b)=>+a.t.due.d-+b.t.due.d);
    return grp("已過期限",byD(late))+grp("越早越好（現在就做）",asap)+[...mon.keys()].sort((a,b)=>a-b).map(k=>grp(`${Math.floor(k/100)} 年 ${k%100} 月前`,byD(mon.get(k)))).join("")+grp("已處理／沒有期限",none)}
  const g=new Map(),pre=[];L.forEach(x=>{const d=x.t.day;if(d==null)pre.push(x);else{if(!g.has(d))g.set(d,[]);g.get(d).push(x)}});
  return grp("出發前",pre)+[...g.keys()].sort((a,b)=>a-b).map(d=>{const day=days.find(x=>x.d===d);return grp(`<span class="bkd">D${d}</span>${day?day.date:""}`,g.get(d),dayCol(d))}).join("")}
let FLIGHTS="";
function renderGuide(){
  
  
  const FL=(PRIV.FL||[]);
  const TB=(PRIV.TB||{});
  const flights=DT?`<section id="g-fly"><h3 class="bkh">機票</h3><div class="gtw" tabindex="0" role="region" aria-label="表格（可左右捲動）"><table class="gt flt"><thead><tr><th>航段</th><th>Dorcas</th><th>Tebe</th></tr></thead><tbody>${FL.map(([seg,dt,no,tm,nt,bk])=>`<tr><td class="gn">${seg}</td><td>${bk?`<span class="st ${bk==="已訂"?"ok":"todo"}">${bk}</span><br>`:""}<b>${dt}・${no}</b><br>${tm}<br><small>${nt}</small></td><td>${TB[seg]||"—"}</td></tr>`).join("")}</tbody></table></div>
   ${PRIV.FLNOTE||""}</section>`:"";
  FLIGHTS=flights;$("bookp").innerHTML=`<section id="g-book"><h3 class="bkh">預訂</h3><div class="bkprog" id="bkprog"></div><div class="tkf" id="tkf" role="group" aria-label="篩選狀態"></div><div class="seg bkvt" role="group" aria-label="排列方式"><button type="button" data-bkv="day" aria-pressed="${BKV==="day"}">按行程日子</button><button type="button" data-bkv="dl" aria-pressed="${BKV==="dl"}">按期限</button></div>${bkDays()}</section>`;bkProg();
  $("bookp").querySelectorAll("[data-bkv]").forEach(b=>b.addEventListener("click",()=>{BKV=b.dataset.bkv;store.set("iceland-bkv",BKV);const y=window.scrollY;renderGuide();try{window.scrollTo(0,y)}catch(e){}}));
  $("bookp").querySelectorAll(".gnav a").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();const t=document.querySelector(a.getAttribute("href"));if(t)t.scrollIntoView({behavior:"smooth",block:"start"})}));
}
renderGuide();renderTips();
$("kmlbtn").addEventListener("click",()=>{try{const u=URL.createObjectURL(new Blob([buildKML()],{type:"application/vnd.google-earth.kml+xml;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download="iceland-2027-itinerary.kml";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},1500)}catch(e){$("kmlbtn").textContent="下載失敗，請稍後再試"}});
$("csvbtn").addEventListener("click",()=>{try{const doc=new DOMParser().parseFromString(buildKML(),"application/xml");const q=(el,t)=>{const x=el.getElementsByTagName(t)[0];return x?x.textContent:""};
 const rows=[["名稱","說明","緯度","經度","分組"]];
 [...doc.getElementsByTagName("Folder")].forEach(f=>{const fn=q(f,"name");[...f.getElementsByTagName("Placemark")].forEach(pm=>{if(!pm.getElementsByTagName("Point").length)return;const c=pm.getElementsByTagName("coordinates")[0];if(!c)return;const [lon,lat]=c.textContent.trim().split(",");rows.push([q(pm,"name"),q(pm,"description").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim(),lat,lon,fn])})});
 const csv="\uFEFF"+rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\r\n");
 const u=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download="iceland-2027-points.csv";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},1500)}catch(e){$("csvbtn").textContent="下載失敗，請稍後再試"}});
/* ---- 住宿 ---- */
const DTNIGHTS=(PRIV.DTNIGHTS||[]);
/* 訂好的住宿：顯示詳情（不再顯示推薦）；DT 版可以編輯，之後同步 */
const BKINFO=DATA.BKINFO;
const STAYINFO_FIELDS=DATA.STAYINFO_FIELDS;
let EDSTAY=null;
/* 9/20–9/21 改了住宿：以前存在第 9 行（Mr Iceland）的入住資料搬去第 8 行 */
try{if(!store.get("iceland-staymove-2026-10")){const a=store.get("iceland-stayinfo-8"),b=store.get("iceland-stayinfo-7");if(a&&/Mr Iceland/i.test(a)&&!b){store.set("iceland-stayinfo-7",a);store.set("iceland-stayinfo-8","");try{syncMark("iceland-stayinfo-7");syncMark("iceland-stayinfo-8")}catch(e){}}store.set("iceland-staymove-2026-10","1")}}catch(e){}
/* 住宿表加了 D8 Vík 一行：之前存在第 8–10 行的入住資料順延一行（只做一次） */
try{if(!store.get("iceland-staymove-2026-10b")){for(let k=9;k>=7;k--){const v=store.get("iceland-stayinfo-"+k);if(v){store.set("iceland-stayinfo-"+(k+1),v);store.set("iceland-stayinfo-"+k,"");try{syncMark("iceland-stayinfo-"+(k+1));syncMark("iceland-stayinfo-"+k)}catch(e){}}}store.set("iceland-staymove-2026-10b","1")}}catch(e){}
try{if(!store.get("iceland-staymove-2026-10c")){const v=store.get("iceland-stayinfo-3");if(v&&/Mývatn|米湖|Vogafjós|Fosshotel/i.test(v)){store.set("iceland-stayinfo-3-myvatn",v);store.set("iceland-stayinfo-3","");try{syncMark("iceland-stayinfo-3")}catch(e){}}store.set("iceland-staymove-2026-10c","1")}}catch(e){}
function stayInfo(i,night){let o=null;try{o=JSON.parse(store.get("iceland-stayinfo-"+i)||"null")}catch(e){}if(o)return o;try{return BKINFO[night]||null}catch(e){return null}}
function stayDetH(d){try{const i=STAYS.findIndex(x=>{const m=String(x[0]).match(/D(\d+)/);return m&&+m[1]===d});if(i<0)return "";const [night,area,status,why,,,murl]=STAYS[i],b=!!(typeof BKC!=="undefined"&&BKC["stay"+i]),o=stayInfo(i,night),name=o&&o.name?o.name:area;
  const st=b?"已訂":status==="已選"?"已選・未訂":status,href=murl||("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(String(o&&o.addr&&!/待|未列/.test(o.addr)?o.addr:area).replace(/：.*/,"").split("／")[0]+" Iceland"));
  return `<details class="dsx stdet"><summary class="dsm" title="住宿詳情"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.4"/></svg><span class="vh">住宿詳情</span></summary><div class="spd"><div class="spt">${name}</div><p><span class="st ${b?"ok":status==="已選"?"ok":"todo"}">${st}</span> ${why||""}</p>${o?`<dl>${STAYINFO_FIELDS.filter(([k])=>o[k]&&k!=="name"&&((REAL||DT)||!/policy|booking/.test(k))).map(([k,l])=>`<dt>${l}</dt><dd>${escA(o[k])}</dd>`).join("")}</dl>`:""}<a class="plink" href="${escA(href)}" target="_blank" rel="noopener">Google Maps ↗</a></div></details>`}catch(e){return ""}}
function stayInfoHTML(i,night,b){const o=stayInfo(i,night),ed=DT&&EDSTAY===i;
  if(!o&&!b)return "";
  if(ed)return `<div class="stinfo"><b>編輯住宿詳情</b>${STAYINFO_FIELDS.map(([k,l])=>`<label>${l}<textarea data-sf="${i}" data-k="${k}" rows="2">${escA((o&&o[k])||"")}</textarea></label>`).join("")}<div class="act"><button type="button" class="mini" data-sfsave="${i}">儲存</button><button type="button" class="mini" data-sfcancel="${i}">取消</button></div></div>`;
  return `<div class='stinfo'><b>訂好的住宿詳情</b>${o?`<dl>${STAYINFO_FIELDS.filter(([k])=>o[k]).map(([k,l])=>`<dt>${l}</dt><dd>${escA(o[k])}</dd>`).join("")}</dl>`:`<p class="rhint">詳情未填。</p>`}${DT?`<button type="button" class="mini" data-sfedit="${i}">編輯詳情</button>`:""}</div>`}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-sfedit],[data-sfsave],[data-sfcancel]");if(!t)return;
  if(t.dataset.sfedit!=null){EDSTAY=+t.dataset.sfedit}
  else if(t.dataset.sfcancel!=null){EDSTAY=null}
  else if(t.dataset.sfsave!=null){const i=+t.dataset.sfsave,o={};document.querySelectorAll(`textarea[data-sf="${i}"]`).forEach(x=>{o[x.dataset.k]=x.value.trim()});store.set("iceland-stayinfo-"+i,JSON.stringify(o));EDSTAY=null}
  const li=t.closest("li[data-tid]"),tid=li&&li.dataset.tid,y=window.scrollY;renderStays();try{renderGuide()}catch(err){}
  if(tid)TKOPEN(document.querySelector(`li[data-tid="${tid}"]`));try{window.scrollTo(0,y)}catch(err){}});
function renderStays(){
  const st=x=>x==="已選"?"ok":x==="建議改"?"chg":"todo",booked=i=>!!BKC["stay"+i];
  const dn=n=>{const m=String(n).match(/D(\d+)/);return m?+m[1]:null};
  const N=STAYS.length,done=STAYS.filter((_,i)=>booked(i)).length,picked=STAYS.filter(([,,s2],i)=>!booked(i)&&s2==="已選").length;
  const keep=new Set([...$("stays").querySelectorAll("details.stc[open]")].map(d=>d.dataset.i));
  const fee=i=>{if(RO||!STAYBUD[i]||typeof rowsAll==="undefined")return null;const r=rowsAll.find(x=>x.id===STAYBUD[i]);return r?{v:r.price*r.qty,act:!!ACT[r.id],est:r.est}:null};
  const fees=STAYS.map((_,i)=>fee(i)),feeT=fees.reduce((a,x)=>a+(x?x.v:0),0),ppl=7;
  const nav=(area,murl)=>murl?murl:"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(area.replace(/：.*/,"").split("／")[0]+" Iceland");
  const IC={bed:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/></svg>',pin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>'};
  $("stays").innerHTML=`<div class="pghead"><h2>每日住宿</h2><p>9/12–9/23 · ${N} 晚</p></div>
   <div class="sdash">
    <div class="sd-t"><small>已訂好</small><b>${done}<span>/ ${N} 晚</span></b><div class="sdbar"><i style="width:${Math.round(done/N*100)}%"></i></div></div>
    <div class="sd-t"><small>已選未訂</small><b>${picked}<span>晚</span></b><small class="sub">${N-done-picked} 晚還未選</small></div>
    ${true?"":`<div class="sd-t"><small>住宿預算（全組）</small><b>${fI(feeT)}<span>ISK</span></b><small class="sub">每人約 ${fI(feeT/ppl)} ISK・${cvx(feeT/ppl)}</small></div>`}
   </div>
   ${DT?`<details class="card2 dtn"><summary><h3 class="dtc">自己的晚上（9/6–9/11）</h3></summary><ul>${DTNIGHTS.map(x=>{const [d,a,s2]=x,n=dtnNote(x),u=dtnLink(x);return `<li><b>${d}</b> ${a}　<span class="st ${s2==="已包"||s2==="已訂"?"ok":"todo"}">${s2}</span><br><small>${n}</small>${u?` <a href="${escA(u)}" target="_blank" rel="noopener">確認信 ↗</a>`:""}</li>`}).join("")}</ul></details>`:""}
   <ol class="stl3">${STAYS.map(([night,area,status,why,cheap,conv,murl],i)=>{const d=dn(night),col=d!=null?dayCol(d):"var(--route)",b=booked(i),o=stayInfo(i,night),fe=fees[i];
     const nm0=o&&o.name?o.name:area,addr=o&&o.addr&&!/待|未列/.test(o.addr)?o.addr:"",stc=b?"ok":st(status),stt=b?"已訂":status==="已選"?"已選・未訂":status;
     return `<li class="sn" style="--dc:${col}"><div class="sn-d"><b>${night.replace(/（.*）/,"")}</b><small>${(night.match(/（(.*)）/)||["",""])[1]}</small></div>
      <details class="stc"${keep.has(String(i))?" open":""} data-i="${i}"><summary><div class="stc-h"><span class="stc-n">${nm0}</span><span class="st ${stc}">${stt}</span></div>
        <div class="stc-m">${addr?`<span>${IC.pin}${addr}</span>`:`<span>${IC.pin}${area.replace(/（.*）/,"")}</span>`}${fe&&fe.v?`<span class="fee">${IC.bed}${fI(fe.v)} ISK${fe.act?"（實際）":"（估）"}</span>`:""}</div></summary>
       <div class="stc-b"><p class="why">${why}</p>
        ${stayInfoHTML(i,night,b)}
        ${!b&&status!=="已選"&&(cheap.length||conv.length)?`<div class="opts">${cheap.length?`<div><b>最便宜</b><ul>${cheap.map(([n,t])=>`<li>${n}<small style="display:block;color:var(--muted)">${t}</small></li>`).join("")}</ul></div>`:""}${conv.length?`<div><b>最方便</b><ul>${conv.map(([n,t])=>`<li>${n}<small style="display:block;color:var(--muted)">${t}</small></li>`).join("")}</ul></div>`:""}</div>`:""}
        <div class="act"><label class="bkd2"><input type="checkbox" data-stay="${i}"${b?" checked":""}>已訂好</label>${b&&STAYBUD[i]?actHTML(STAYBUD[i]):""}<a class="stnav" href="${escA(nav(area,murl))}" target="_blank" rel="noopener">${IC.pin}地圖 ↗</a>${(b||/^已(揀|選|訂)/.test(status))?(stayURL(area+" "+nm0)?`<a href="${escA(stayURL(area+" "+nm0))}" target="_blank" rel="noopener">官方網站 ↗</a>`:DT?`<span class="rhint">訂房連結待確認</span>`:""):murl?"":`<a href="https://www.airbnb.com/s/${encodeURIComponent(area.split(/[：／（]/)[0].replace(/\s.*$/,""))}--Iceland/homes?adults=7" target="_blank" rel="noopener">Airbnb ↗</a>`}</div>
       </div></details></li>`}).join("")}</ol>`}
document.addEventListener("change",e=>{const i=e.target.dataset&&e.target.dataset.stay;if(i==null)return;if(e.target.checked)BKC["stay"+i]=1;else delete BKC["stay"+i];store.set("iceland-bkc",JSON.stringify(BKC));const y=window.scrollY;renderStays();try{window.scrollTo(0,y)}catch(err){}});
/* ---- 行李 ---- */
const PACK=DATA.PACK;
let PKS={};try{PKS=JSON.parse(store.get("iceland-pack")||"{}")}catch(e){}if(!Array.isArray(PKS.custom))PKS.custom=[];if(!PKS.t)PKS.t={};
const pkSave=()=>store.set("iceland-pack",JSON.stringify(PKS));
function renderPack(){const all=PACK.flatMap(([,xs],g)=>xs.map((_,i)=>`${g}_${i}`)).concat(PKS.custom.map((_,i)=>"c"+i)),pre=PRECHK.map((_,i)=>"p"+i);
  const n=all.filter(k=>PKS.t[k]).length+pre.filter(k=>PREK[k]).length,N=all.length+pre.length;
  const li=(k,a,b,on,attr)=>`<li class="${on?"done":""}"><label><input type="checkbox" ${attr}="${k}"${on?" checked":""}><span>${a}${b?`<small>${b}</small>`:""}</span></label></li>`;
  $("pack").innerHTML=`<div class="pghead"><h2>行李</h2><p>9 月中下旬：日間約 8–11°C，晚上 3–6°C，冰川上接近 0°C</p></div>
   <div class="pkprog"><div class="bar"><i style="width:${Math.round(n/N*100)}%"></i></div><span>${n}/${N}</span></div>
   ${(()=>{const card=(h,xs,g)=>`<div class="card2 pk"><h3>${h}<small>${xs.filter((_,i)=>PKS.t[`${g}_${i}`]).length}/${xs.length}</small></h3><ul>${xs.map(([a,b],i)=>li(`${g}_${i}`,a,b,!!PKS.t[`${g}_${i}`],"data-pk")).join("")}</ul></div>`;
   return `<h3 class="pkgh" id="pk-doc">${PIC.doc}證件與出發前要做</h3><div class="pkgrid">${card(PACK[0][0],PACK[0][1],0)}
   <div class="card2 pk prepd"><h3>出發前要做<small>${pre.filter(k=>PREK[k]).length}/${pre.length}</small></h3><ul>${PRECHK.map(([a,b],i)=>li("p"+i,a,b,!!PREK["p"+i],"data-pre")).join("")}</ul></div></div>
   <h3 class="pkgh" id="pk-gear">${PIC.gear}衣物裝備</h3><div class="pkgrid">
   ${PACK.map(([h,xs],g)=>g?card(h,xs,g):"").join("")}`})()}
   <div class="card2 pk"><h3>自己加<small>${PKS.custom.length} 件</small></h3><ul>${PKS.custom.map((a,i)=>`<li class="${PKS.t["c"+i]?"done":""}" style="display:flex"><label style="flex:1"><input type="checkbox" data-pk="c${i}"${PKS.t["c"+i]?" checked":""}><span>${escA(a)}</span></label><button type="button" class="pkx" data-pkdel="${i}" aria-label="刪除 ${escA(a)}">✕</button></li>`).join("")}</ul>
    <form class="add" id="pkadd"><input id="pkin" placeholder="例如：保溫瓶" maxlength="40" aria-label="新物品"><button type="submit" class="mini">加</button></form></div>
   </div>${SYNC.url?"":`<p class="bnote">剔了的只會記在這部裝置。</p>`}`;prepDash()}
document.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.pk;if(!k)return;if(e.target.checked)PKS.t[k]=1;else delete PKS.t[k];pkSave();const y=window.scrollY;renderPack();try{window.scrollTo(0,y)}catch(err){}});
document.addEventListener("submit",e=>{if(e.target.id!=="pkadd")return;e.preventDefault();const v=$("pkin").value.trim();if(!v)return;PKS.custom.push(v);pkSave();renderPack();$("pkin").focus()});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pkdel]");if(!b)return;const i=+b.dataset.pkdel;PKS.custom.splice(i,1);const t={};Object.keys(PKS.t).forEach(k=>{const m=/^c(\d+)$/.exec(k);if(!m)t[k]=1;else if(+m[1]<i)t[k]=1;else if(+m[1]>i)t["c"+(+m[1]-1)]=1});PKS.t=t;pkSave();renderPack()});

/* 出發準備：四類完成進度（證件、衣物裝備、交通、活動及預訂），讀取行李、出發前要做、預訂清單的剔選 */
const PIC={doc:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8 17h8"/></svg>',
 gear:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l4 2 4-2 4 4-3 3v9H7v-9L4 8z"/></svg>',
 car:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="16" r="1.4"/><circle cx="16.5" cy="16" r="1.4"/></svg>',
 act:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/></svg>'};
function prepDash(){const box=$("prep-dash");if(!box||!DT)return;
  const pk=g=>PACK[g][1].map((_,i)=>!!PKS.t[`${g}_${i}`]),pre=i=>!!PREK["p"+i],bk=(ci,ri)=>!!BKC[`bk${ci}_${ri}`];
  const bkAll=ci=>(BOOK[ci]?BOOK[ci][1]:[]).map((r,ri)=>r[0]==="不接受訂位"?null:bk(ci,ri)).filter(x=>x!==null);
  const C=[["doc","證件",[...pk(0),pre(0),pre(1),pre(2),pre(11),bk(3,2)],"pk-doc"],
   ["gear","衣物裝備",[...[1,2,3,4,5,6].flatMap(pk),pre(9),pre(10),...PKS.custom.map((_,i)=>!!PKS.t["c"+i])],"pk-gear"],
   ["car","交通",[bk(3,0),bk(3,5),bk(3,6),bk(3,7),pre(3),pre(4),pre(5),pre(6),pre(7)],"bookp"],
   ["act","活動及預訂",[...bkAll(0),...bkAll(1),...bkAll(2),bk(3,1),bk(3,3),bk(3,4),pre(8),...BOOKDT[1].map((_,ri)=>!!BKC[`bk4_${ri}`])],"bookp"]];
  const n=C.reduce((a,c)=>a+c[2].filter(Boolean).length,0),N=C.reduce((a,c)=>a+c[2].length,0),p=N?Math.round(n/N*100):0,R=34,L=2*Math.PI*R;
  box.innerHTML=`<div class="pdash2"><div class="pd-h"><b>準備進度 ${p}%</b><small>${n} / ${N} 項</small></div><div class="pd-bar"><i style="width:${p}%"></i></div><div class="pd-c">${C.map(([k,h,xs,go])=>{const d=xs.filter(Boolean).length;return `<a href="#${go}" class="pd-i${d===xs.length&&xs.length?" full":""}">${PIC[k]}<span>${h}</span><b>${d}/${xs.length}</b></a>`}).join("")}</div></div>`;
  box.querySelectorAll("a.pd-i").forEach(a=>a.onclick=e=>{e.preventDefault();const t=document.querySelector(a.getAttribute("href"));if(t)t.scrollIntoView({behavior:"smooth",block:"start"})});return;
  box.innerHTML=`<div class="pdash"><div class="pring"><svg viewBox="0 0 80 80" role="img" aria-label="整體完成 ${p}%"><circle cx="40" cy="40" r="${R}" class="pr0"/><circle cx="40" cy="40" r="${R}" class="pr1" stroke-dasharray="${(L*p/100).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 40 40)"/></svg><div><b>${p}%</b><small>${n} / ${N} 項</small></div></div>
   <div class="ptiles">${C.map(([k,h,xs,go])=>{const d=xs.filter(Boolean).length,q=xs.length?Math.round(d/xs.length*100):0;return `<a class="ptile pt-${k}${d===xs.length&&xs.length?" full":""}" href="#${go}">${PIC[k]}<span><b>${h}</b><small>${d} / ${xs.length}</small></span><i class="pbar"><i style="width:${q}%"></i></i></a>`}).join("")}</div></div>`;
  box.querySelectorAll("a.ptile").forEach(a=>a.onclick=e=>{e.preventDefault();const t=document.querySelector(a.getAttribute("href"));if(t)t.scrollIntoView({behavior:"smooth",block:"start"})})}
let PSUB=(()=>{try{const v=store.get("iceland-psub");return /^(book|pre|budget)$/.test(v||"")?v:"book"}catch(e){return "book"}})();
function prepSub(m){PSUB=m;store.set("iceland-psub",m);if(m==="stay")m="book";const P={book:"pp-book",pre:"pp-pre",budget:"budget"};if(m==="book")try{renderStays()}catch(e){}
  for(const k in P){const el=$(P[k]);if(el)el.hidden=k!==m;const b=$("ps-"+k);if(b)b.setAttribute("aria-selected",String(k===m))}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-psub]");if(b)prepSub(b.dataset.psub)});
/* 出發前要做：只是出發前要處理的事（不包括行李） */
var FLYOPEN=false;document.addEventListener("toggle",e=>{if(e.target.classList&&e.target.classList.contains("flc")&&(e.target.closest(".prelist")||e.target.closest(".bkchk")))FLYOPEN=e.target.open},true);
function renderPre(){const box=$("prep-pre");if(!box)return;const HIDE=/^(溫泉用品|轉插和充電)$/,it=[...(DT&&FLIGHTS?[[["機票","每人自己買；按「航班」看航段"],"fly"]]:[]),...PRECHK.map((x,i)=>[x,"p"+i]).filter(([x])=>!HIDE.test(x[0]))],n=it.filter(([,i])=>PREK[i]).length;
  box.innerHTML=`<div class="pdash2"><div class="pd-h"><b>已完成 ${n} / ${it.length}</b><small>${Math.round(n/it.length*100)}%</small></div><div class="pd-bar"><i style="width:${Math.round(n/it.length*100)}%"></i></div></div><ul class="prelist">${it.map(([[a,b],i])=>`<li class="${PREK[i]?"done":""}"><label><input type="checkbox" data-pre="${i}"${PREK[i]?" checked":""}><span><b>${a}</b><small>${b}</small></span></label>${i==="fly"?`<details class="flc"${FLYOPEN?" open":""}><summary>航班</summary>${FLIGHTS.replace(' id="g-fly"',"").replace('<h3 class="bkh">機票</h3>',"")}</details>`:""}</li>`).join("")}</ul>${SYNC.url?"":`<p class="bnote">剔了的只會記在這部裝置。</p>`}`}
function renderPrep(){try{renderGuide()}catch(e){}if(DT){$("pre-fly").innerHTML="";$("prep-fly").innerHTML=""}renderPre();const nav=document.querySelector("#prep .psub");if(nav&&RO){nav.hidden=true;nav.style.setProperty("display","none","important")}prepSub(PSUB)}
renderStays();if(DT)renderPack();renderPrep();$("tab-prep").hidden=false;   /* 準備頁大眾版都有 */
try{if(sel!==ALL)renderPanel()}catch(e){}
/* 公開版：只顯示行程和住宿 */
if(RO){$("tab-budget").hidden=true}
if(DT||REAL)$("tab-budget").hidden=false;
/* map can be collapsed; remembered on this device */
function mapTog(open){$("view-trip").classList.toggle("nomap",!open);$("maptog").setAttribute("aria-expanded",String(open));$("maptog").querySelector("span").textContent=open?"收起地圖":"顯示地圖";store.set(MAPCK(),open?"":"1")}
/* 收起地圖：手機和電腦分開記住（電腦預設並排顯示） */
function MAPCK(){return window.matchMedia&&matchMedia("(min-width:820px)").matches?"iceland-mapc-d":"iceland-mapc"}
$("maptog").addEventListener("click",()=>{const open=$("view-trip").classList.contains("nomap");mapTog(open);if(open){drawMap();dim()}});
if(store.get(MAPCK())==="1")mapTog(false);
try{matchMedia("(min-width:820px)").addEventListener("change",()=>{const c=store.get(MAPCK())==="1";if(c!==$("view-trip").classList.contains("nomap")){mapTog(!c);if(!c){try{drawMap();dim()}catch(e){}}}})}catch(e){}
/* 地圖：當日／全程路線（記住在這部機） */
function rmSync(){const a=sel===ALL||RMODE==="all",d=$("rm-day"),g=$("rm-all");if(!d)return;d.setAttribute("aria-pressed",String(!a));g.setAttribute("aria-pressed",String(a))}
function setRM(m){RMODE=m;store.set("iceland-rmode",m);if(m==="day"&&sel===ALL){const TD=todayDay(),last=+store.get("iceland-rmlast");select(TD?TD.d:days.some(x=>x.d===last)?last:(days.find(x=>x.d>0)||days[0]).d);return}zoomDay(sel);dim();rmSync()}
$("rm-day").addEventListener("click",()=>setRM("day"));$("rm-all").addEventListener("click",()=>setRM("all"));
document.addEventListener("click",e=>{const c=e.target.closest&&e.target.closest("#chips button");if(c&&c.dataset.d!==String(ALL))store.set("iceland-rmlast",c.dataset.d)});
rmSync();
/* 手機：行程／地圖切換（闊螢幕兩樣並排，不受影響） */
function mvSet(m,keep){const vt=$("view-trip");if(!(window.matchMedia&&matchMedia("(min-width:820px)").matches)){vt.classList.toggle("mvmap",m==="map");$("mv-list").setAttribute("aria-pressed",String(m!=="map"));$("mv-map").setAttribute("aria-pressed",String(m==="map"));if(m==="map"){mapTog(true);window.scrollTo(0,0);requestAnimationFrame(()=>{drawMap();zoomDay(sel);dim()})}else window.scrollTo(0,0);if(typeof navSync==="function")navSync();return}vt.classList.toggle("mvmap",m==="map");$("mv-list").setAttribute("aria-pressed",String(m!=="map"));$("mv-map").setAttribute("aria-pressed",String(m==="map"));if(!keep)store.set("iceland-mview",m);
  const top=()=>{const r=$("view-trip").getBoundingClientRect();window.scrollTo(0,Math.max(0,r.top+window.scrollY-8))};if(m==="map")requestAnimationFrame(()=>{top();drawMap();zoomDay(sel);dim()});else top();if(typeof navSync==="function")navSync()}
$("mv-list").addEventListener("click",()=>mvSet("list"));$("mv-map").addEventListener("click",()=>mvSet("map"));

document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-showmap]");if(!b)return;mvSet("map")});

function view(v){
  if(v==="tips"||v==="guide")v="links";if(v==="stay"){v=(DT||REAL)?"prep":"home";if(DT||REAL)PSUB="stay"}
  if(v==="book"||v==="pack"){PSUB=v==="book"?"book":"pre";v="prep"}
  if(v==="budget"&&!DT&&!REAL)v="trip";
  if(v==="today"&&$("tab-today").hidden)v="home";
  if(v==="tips"||v==="links"||v==="guide")v=(DT||REAL)?"prep":"home";   /* 連結頁已刪：內容分散去總覽／準備／預算 */
  if(!["home","trip","prep","budget","links","today"].includes(v))v="trip";
  if(v==="budget")PSUB="budget";else if(v==="prep"&&PSUB==="budget")PSUB=DT?"book":"pre";
  document.querySelector(".hero").classList.toggle("compact",!(v==="trip"||v==="home"));
  document.documentElement.dataset.page=v;
  $("home").hidden=v!=="home";$("today").hidden=v!=="today";if(v==="today")try{if(TODAY.box)TODAY.render()}catch(e){}/* 轉去今日頁時用最新切換重畫 */$("view-trip").hidden=v!=="trip";$("prep").hidden=!(v==="prep"||v==="budget");$("tips").hidden=v!=="links";$("stays").hidden=false;if(v==="prep"&&(PSUB==="stay"||PSUB==="book"))try{renderStays()}catch(e){}
  $("prep").classList.toggle("budonly",v==="budget");
  [["home","home"],["today","today"],["trip","trip"],["prep","prep"],["budget","budget"],["tips","links"]].forEach(([id,k])=>{const t=$("tab-"+id);if(t)t.setAttribute("aria-selected",String(v===k))});if(v==="home")$("tab-trip").setAttribute("aria-selected","true");if(v==="budget")$("tab-prep").setAttribute("aria-selected","true");document.querySelectorAll("[data-tsub]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tsub===v)));
  {const mc=$("mapcol"),dsk=matchMedia("(min-width:820px)").matches&&v==="home"&&$("homeMap");if(mc){if(dsk){if(mc.parentElement!==dsk)dsk.appendChild(mc)}else if(mc.parentElement!==$("view-trip"))$("view-trip").insertBefore(mc,$("panel"))}
   requestAnimationFrame(()=>{try{drawMap();if(v==="home"){let hd=null;try{hd=todayDay()}catch(e){}if(!hd||hd.d<1){const FB={x:FULL.x-20,y:FULL.y-20,w:FULL.w+40,h:FULL.h+60};fit(FB);setTimeout(()=>{try{fit(FB);applyVB()}catch(e){}},120);svg.querySelectorAll(".dim").forEach(e=>e.classList.remove("dim"));applyVB();return}hd=hd.d;zoomDay(hd);setTimeout(()=>{try{zoomDay(hd);applyVB()}catch(e){}},120);svg.querySelectorAll("[data-day]").forEach(e=>e.classList.toggle("dim",+e.dataset.day!==hd));svg.querySelectorAll("[data-days]").forEach(e=>e.classList.toggle("dim",!e.dataset.days.split(" ").includes(String(hd))));applyVB()}else{zoomDay(sel);dim();setTimeout(()=>{try{zoomDay(sel);applyVB()}catch(e){}},120)}}catch(e){}})}
  if(v==="home"){try{renderHome()}catch(e){}try{MARKDAYS($("home"))}catch(e){}}
  if(v==="today"){try{const L=TODAY.ids();let td=null;try{td=todayDay()}catch(e){}if(td&&L.includes(td.d))TODAY.d=td.d;else TODAY.d=L.includes(1)?1:L[0];$("today").innerHTML=`<div id="todayIn"></div>`;TODAY.render($("todayIn"))}catch(e){}}
  if(v==="today"){try{TODAY.render()}catch(e){}}
  if(v==="prep"||v==="budget"){if(DT)renderPack();renderPrep();try{TIPMOVE()}catch(e){}}
  if(v==="links")try{renderTips()}catch(e){}
  window.scrollTo(0,0);store.set("iceland-tab",v);
  if(typeof navSync==="function")navSync();
}
/* 總覽：旅程進度、重要提醒、環島路線（每日住宿在下面） */
/* 重要提醒「注意事項」：當日備註＋天氣警告，最多 3 點 */
/* 純文字：去走 HTML 標籤和 ⟦…⟧ 標記（重要提醒用） */
function remPick(raw,day){const sh=t=>String(t||"").replace(/（[^）]*）/g,"").split(/[；。]/)[0].trim(),out=[],add=t=>{t=sh(t);if(t&&!out.includes(t)&&out.length<3)out.push(t)};
  const SKIP=/^(大隊|虛線框|不|沒有車|酒店有|City Card|藍湖、)|所以沒有排入|和原本一樣|順路|累就|時間按/;
  const ALT=/取消|改去|改坐|改為|改成|補做|縮短|後備|就不去|如果.*(不|唔)/;   /* 今日注意不寫取消／後備安排 */
  if(raw.wx){const wc=cl(hr(raw.wx)).split(/[；。]/).map(x=>x.trim()).filter(x=>/風|雪|霧|浪|封|警告|濕滑/.test(x)&&!ALT.test(x));wc.forEach(add)}
  (day.notes||[]).map(n=>cl(hr(n[0]))).filter(n=>n&&!SKIP.test(n)&&!ALT.test(n)).forEach(add);
  return out}
/* 今日注意：按當日預報加天氣提示（16 日內才有預報） */
function wxTips(D){const c=D.weather_code[0],w=D.wind_speed_10m_max[0],g=D.wind_gusts_10m_max?D.wind_gusts_10m_max[0]:w,pr=D.precipitation_probability_max?D.precipitation_probability_max[0]:0,tn=D.temperature_2m_min[0],t=[];
  if(w>=15||g>=25)t.push(`大風（陣風 ${Math.round(g)} m/s）：下車時用手按住車門慢慢打開，一次開一邊；停車時車頭朝向風；開車減速，小心側風`);
  else if(w>=10||g>=18)t.push(`風大（陣風 ${Math.round(g)} m/s）：開車門時要握緊，慢慢打開，以免車門被風吹壞`);
  if(c>=95)t.push("有雷暴：避開山頂和空曠的地方");
  if((c>=71&&c<=77)||c===85||c===86)t.push("可能下雪：出發前看 umferdin.is 路況，慢駛");
  else if(pr>=60||(c>=51&&c<=67)||(c>=80&&c<=82))t.push("會下雨：步道和石面濕滑，穿防水外套和防滑鞋");
  if(c===45||c===48)t.push("有霧：開車頭燈、減速、保持車距");
  if(tn!=null&&tn<=1)t.push("清晨可能結冰：橋面和陰影處的路面要慢駛");
  return t}

document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-bkv2]");if(!b)return;BKV=b.dataset.bkv2;store.set("iceland-bkv",BKV);const y=window.scrollY;renderGuide();try{window.scrollTo(0,y)}catch(err){}});
let HOMEV="prep";
const HSEG=()=>`<div class="seg hseg" role="group" aria-label="總覽"><button type="button" data-hv="prep" aria-pressed="${HOMEV==="prep"}">準備</button><button type="button" data-hv="day" aria-pressed="${HOMEV==="day"}">今日行程</button></div>`;
const HSEGON=box=>box.querySelectorAll("[data-hv]").forEach(b=>b.onclick=()=>{if(HOMEV===b.dataset.hv)return;HOMEV=b.dataset.hv;if(HOMEV==="day"){const L=TODAY.ids();TODAY.d=DT?L[0]:(L.includes(1)?1:L[0])}renderHome();window.scrollTo(0,0)});
/* 原本「連結」頁的三部分：官方・緊急 → 總覽「更多」（在準備頁就放準備頁底）；出發須知 → 準備頁底；省錢 → 預算頁底 */
function TIPMOVE(){try{renderTips()}catch(e){return}const pn=k=>$("tc-"+k),wrap=(id,ic,t,k)=>{const box=$(id),p=pn(k);if(!box||!p)return false;p.hidden=false;
    const d=document.createElement("details");d.className="hcard tipcard";d.innerHTML=`<summary class="noen"><b>${ic} ${t}</b></summary>`;d.appendChild(p);box.replaceChildren(d);return true};
  const pg=document.documentElement.dataset.page;
  if(pg==="home"&&$("homeKnow")&&wrap("homeKnow","📖","出發須知","know")){const dd=$("homeKnow").querySelector("details");if(dd)dd.open=true}
  if(pg==="home"&&$("homeMore")){const p=pn("home");if(p){p.hidden=false;$("homeMore").replaceChildren(p)}}
  if(pg==="prep"){wrap("prepKnow","📖","出發須知","know")}
  if(pg==="budget"){wrap("budSave","💡","省錢貼士","save")}}
const HPHASE=()=>{const t=nowIS(),st=DT?Date.UTC(2027,8,5):Date.UTC(2027,8,12),en=Date.UTC(2027,8,24);return t>=en?1:t>=st?3:t>=st-7*864e5?2:1};
/* 總覽地圖：行程未定，暫時只放冰島輪廓（用 data.js 海岸線），不畫路線和地點；將來換插畫地圖 */
function ovSil(){try{const C=DATA.coast,k=Math.cos(65*Math.PI/180),P=C.map(([x,y])=>[x*k,-y]),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0,S=100/w;
  const Q=P.map(p=>[(p[0]-x0)*S+6,(p[1]-y0)*S+6]),f=v=>v.toFixed(1),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],m0=mid(Q[Q.length-1],Q[0]),d=`M${f(m0[0])} ${f(m0[1])}`+Q.map((p,i)=>{const m=mid(p,Q[(i+1)%Q.length]);return `Q${f(p[0])} ${f(p[1])} ${f(m[0])} ${f(m[1])}`}).join("")+"Z",H=(h*S+12).toFixed(1);
  return `<div class="ovsil"><svg viewBox="0 0 112 ${H}" role="img" aria-label="冰島輪廓"><defs><linearGradient id="ovsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sil1)"/><stop offset="1" stop-color="var(--sil2)"/></linearGradient></defs><path d="${d}" fill="url(#ovsg)" stroke="var(--sil3)" stroke-width=".5" stroke-linejoin="round"/></svg><div class="ovsil-t"><b>Iceland</b><span>路線地圖會在行程確定後加上</span></div></div>`}catch(e){return ""}}
function renderHome(){const box=$("homeTop");if(!box)return;$("home").dataset.mode="";{const mc=$("mapcol");if(mc&&box.contains(mc))($("homeMap")||$("view-trip")).appendChild(mc)}
  let TD=null;try{TD=todayDay()}catch(e){}const T0=Date.UTC(2027,8,12),dd=Math.ceil((T0-nowIS())/864e5),N=days.filter(x=>x.d>=1).length;
  const prog=TD&&TD.d>=1?`<div class="hbig">第 ${TD.d} 日<small> / ${N} 日</small></div><div class="hbar"><i style="width:${Math.round(TD.d/N*100)}%"></i></div><p class="hrem">今日係第 ${TD.d} 日 · 尚餘 ${N-TD.d} 日</p>`:dd>0?`<div class="hbig">${dd}<small> 日後出發</small></div><div class="hbar"><i style="width:0%"></i></div>`:`<div class="hbig">旅程完成</div>`;
  /* 重要提醒：今日（出發前就是第一日）的出發時間、重點行程、天氣 */
  const first=days.find(x=>x.d>=1),raw=TD||first;let rem="";
  if(raw){let day;try{day=R(raw)}catch(e){day=raw}const pl=EP(day.plan||[],DSH(raw.d));
    const di=depI(pl),ft=pl.find(r=>/^\d{1,2}:\d{2}/.test(String(r[0]))&&r[2]!=="m"),ev=r=>cl(r[1]).split(/[，；（(·]/)[0].replace(/\s*約\s*\d.*$/,"").trim().slice(0,22),tm=r=>(String(r[0]).match(/\d{1,2}:\d{2}/)||[""])[0],dr=di>=0?pl[di]:ft,l0=(day.legs||[]).find(l=>!l.c2&&pts[l.b]),evd=r=>{let e=ev(r);if(/出發$/.test(e)&&l0)e+=`去 ${withEn(String(pts[l0.b][0]).replace(/（.*?）/g,"").trim())}`;return e},dep=dr?`${REAL&&day.firmT?day.firmT:tm(dr)}・${evd(dr)}`.replace(/・$/,""):"";
    const ks=[...new Set((day.legs||[]).flatMap(l=>[l.a,l.b]))].filter(k=>pts[k]&&pts[k][3]!=="stay");
    const keyN=ks.map(k=>withEn(String(pts[k][0]).replace(/（.*?）/g,"").trim())).filter((v,i,a)=>a.indexOf(v)===i).slice(0,6);
    const notes=[...(day.notes||[]).filter(n=>!/虛線框/.test(n[0])).map(n=>hr(n[0])),...(raw.wx?[hr(raw.wx)]:[])].map(n=>`<li>${n}</li>`).join("");
    rem=`<div class="hrh"><b>${TD?"今日":"第一日"}・${dLab(raw.d)} ${raw.date||""}</b><button type="button" class="stlink" data-goday="${raw.d}">看行程 ›</button></div>
     <dl class="hrem">${dep?`<div><dt>出發時間</dt><dd>${dep}</dd></div>`:""}<div><dt>今日天氣</dt><dd id="hwx">讀取中…</dd></div>${keyN.length?`<div><dt>今日重點</dt><dd><ul class="hul">${keyN.map(n=>`<li>${n}</li>`).join("")}</ul></dd></div>`:""}${(()=>{const t=remPick(raw,day);return t.length?`<div><dt>注意事項</dt><dd><ul class="hul">${t.map(x=>`<li>${x}</li>`).join("")}</ul></dd></div>`:""})()}</dl>`;
    const sk=sunKey[raw.d]||((day.legs||[]).length?day.legs[day.legs.length-1].b:null);setTimeout(()=>homeWx(raw.d,sk),0)}
  const chain=[];days.filter(x=>x.d>=1).forEach(r=>{let day;try{day=R(r)}catch(e){day=r}const lg=(day.legs||[]).filter(l=>!l.c2);const k=lg.length?lg[lg.length-1].b:null;if(!k||!pts[k])return;const n=String(pts[k][0]).replace(/（.*?）/g,"").replace(/・.*$/,"").trim();
    if(chain.length&&chain[chain.length-1].n===n){chain[chain.length-1].d2=r.d;return}chain.push({n,d:r.d,d2:r.d})});
  const hero=`<section class="hcard hhero"><div class="hdate">2027 年 9 月 12–23 日${HPHASE()===1?`<span class="tpn"><button type="button" class="hgo" data-hv="day" aria-label="看今日行程" title="今日行程">›</button></span>`:""}</div>${prog}<p class="hmeta">${N} 日環島 · 7 人 · 約 2,000 km</p></section>`;
  let stH="";if(DT||REAL)try{const S=taskAll().filter(t=>t.kind==="stay").map(t=>tStat(t).s).filter(x=>x!=="na"),ok=S.filter(x=>x==="done"||x==="recheck").length;
    if(S.length)stH=`<section class="hcard hstay"><div class="hk">住宿預訂</div><div class="hsrow"><b>${ok}</b><small> / ${S.length} 晚已訂</small><button type="button" class="stlink" data-gotask="stay">看住宿 ›</button></div><div class="hbar"><i style="width:${Math.round(ok/S.length*100)}%"></i></div></section>`}catch(e){}
  /* 總覽分三段（出發日：管理者 9/5、朋友 9/12）：
     ① 準備期：倒數、住宿、未完成準備、連結、路線（不顯示行程）
     ② 出發前 7 日至前一日：第 1 日行程放最頂，之後是倒數和準備
     ③ 旅程期間：只顯示當日行程＋重要連結 */
  const PH=HPHASE(),LIVE=PH===3;
  const LINKS=`<section class="hcard hlinks"><div class="thd2"><b>🔗 常用連結</b></div><div class="hicons noen">
    <a href="tel:112"><i>📞</i><span>112</span></a>
    <a href="https://en.vedur.is/" target="_blank" rel="noopener"><i>🌤️</i><span>天氣</span></a>
    <a href="https://umferdin.is/en" target="_blank" rel="noopener"><i>🛣️</i><span>路況</span></a>
    <a href="https://safetravel.is/" target="_blank" rel="noopener"><i>⚠️</i><span>安全</span></a></div>
    </section>`;
  
  HOMEV="prep";   /* 總覽不再預覽每日行程：用「今日」分頁 */
  if(PH===2){const L=TODAY.ids();TODAY.d=DT?L[0]:(L.includes(1)?1:L[0])}
  box.innerHTML="";   /* 旅程總覽只顯示每日行程（MARKDAYS 加入） */
  {const sl=$("homeMapSlot");if(sl)sl.innerHTML=ovSil()}
  box.querySelectorAll("[data-hgo]").forEach(b=>b.onclick=()=>{view("trip");select(+b.dataset.hgo)});
  if($("homeToday"))try{TODAY.render($("homeToday"))}catch(e){}HSEGON(box);TIPMOVE();box.querySelectorAll("[data-goday]").forEach(b=>b.onclick=()=>{view("trip");select(+b.dataset.goday)});box.querySelectorAll("[data-gotask]").forEach(b=>b.onclick=()=>{TKF=b.dataset.gotask||"all";view("prep");try{renderGuide()}catch(e){}})}
/* 首頁「今日要做」：出發前＝最急的 3 件任務＋下一個重要日子；旅程期間＝今日有預約的活動 */
function homeTodo(TD,PH){if(!(DT||REAL)||typeof taskAll!=="function")return "";let T;try{T=taskAll().map(t=>({t,...tStat(t)}))}catch(e){/* 開頁時資料未準備好：稍後再畫 */if(!homeTodo.r){homeTodo.r=1;setTimeout(()=>{try{if(!$("home").hidden)renderHome()}catch(x){}},0)}return ""}
  const lab=x=>x.t.kind==="pre"?TSTP[x.s]:TST[x.s][0],chip=x=>`<span class="st ${TST[x.s][1]}">${lab(x)}</span>`,nm=x=>String(x.t.name).replace(/<[^>]*>/g,"");
  const now=+todayISO(),dd=x=>x.t.due&&x.t.due.d?+x.t.due.d:Infinity,trip=TD&&TD.d>=1;
  /* 旅程期間：今日行程已經在「重要提醒」，這裡只列還要處理（要再確認／未訂）的預訂 */
  const score=x=>x.s==="recheck"?0:x.s!=="todo"?9:trip?(x.t.day!=null&&x.t.day>=TD.d?1:9):!x.t.due?9:!x.t.due.asap&&dd(x)<now?1:x.t.due.asap?(TIMP.test(x.t.name)?2:3):4;
  const top=T.filter(x=>score(x)<9&&(trip||x.t.kind!=="stay")&&(!trip||x.t.day==null||x.t.day>=TD.d)).sort((a,b)=>score(a)-score(b)||(trip?(a.t.day||0)-(b.t.day||0):dd(a)-dd(b))).slice(0,3);
  const why=x=>x.s==="recheck"?x.auto||"要再確認":trip?(x.t.day!=null?`D${x.t.day}`:""):x.t.due.asap?"越早越好":`${dd(x)<now?"已過期限・":""}${x.t.due.sug?"建議 ":""}${mdD(x.t.due.d)} 前`;
  const ev=[];if(!trip)T.forEach(x=>{const c=(x.s==="done"||x.s==="recheck")&&(CANC[x.t.id]||CANCDEF()[x.t.id]);if(c){const d=new Date(c+"T00:00:00Z");if(+d>=now)ev.push([+d,`${mdD(d)}：${nm(x)} 免費取消截止`])}
    if(x.s==="todo"&&x.t.due&&x.t.due.d&&!x.t.due.sug&&dd(x)>=now)ev.push([dd(x),`${mdD(x.t.due.d)}：${nm(x)} 最遲要訂`])});
  ev.sort((a,b)=>a[0]-b[0]);const nTodo=T.filter(x=>x.s==="todo").length,nRe=T.filter(x=>x.s==="recheck").length;
  return `<section class="hcard htodo"><div class="hk">${trip?"今日要做":"未完成準備"}</div>${PH||""}${top.length?`<ul class="htl">${top.map(x=>`<li>${chip(x)}<span><b>${nm(x)}</b>${why(x)?`<small>${why(x)}</small>`:""}</span></li>`).join("")}</ul>`:`<p class="rhint">${trip?"沒有預訂要再處理。":"暫時沒有急要做的事。"}</p>`}
   <button type="button" class="stlink" data-gotask="all">全部預訂（未訂 ${nTodo}${nRe?`・要再確認 ${nRe}`:""}） ›</button></section>`}
/* 今日天氣：Open-Meteo（免費、免 API key）；只有 16 日內才有預報 */
const WXC={0:"晴",1:"大致晴",2:"部分有雲",3:"陰",45:"有霧",48:"有霧",51:"毛毛雨",53:"毛毛雨",55:"毛毛雨",61:"小雨",63:"雨",65:"大雨",66:"冷雨",67:"冷雨",71:"小雪",73:"雪",75:"大雪",77:"雪粒",80:"驟雨",81:"驟雨",82:"大驟雨",85:"陣雪",86:"大陣雪",95:"雷暴",96:"雷暴",99:"雷暴"};
function homeWx(d,k){const el=$("hwx");if(!el)return;const link=`<a href="https://en.vedur.is/weather/forecasts/areas/" target="_blank" rel="noopener">vedur.is ↗</a>`;
  const date=new Date(Date.UTC(2027,8,11+d)).toISOString().slice(0,10),diff=(Date.parse(date)-nowIS())/864e5;
  if(!k||!pts[k]){el.innerHTML=link;return}
  if(diff>15){el.innerHTML=`出發前 16 日內才有預報・${link}`;return}
  const ck="iceland-wx-"+date+"-"+k;try{const c=JSON.parse(sessionStorage.getItem(ck)||"null");if(c){el.innerHTML=c+"・"+link;return}}catch(e){}
  const [,lon,lat]=pts[k];fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&wind_speed_unit=ms&timezone=Atlantic%2FReykjavik&start_date=${date}&end_date=${date}`).then(r=>r.json()).then(j=>{const D=j&&j.daily;if(!D||!D.time||!D.time.length)throw 0;
    const t=`${WXC[D.weather_code[0]]||"—"}・${Math.round(D.temperature_2m_min[0])}–${Math.round(D.temperature_2m_max[0])}°C・降雨機會 ${D.precipitation_probability_max[0]??"—"}%・風 ${Math.round(D.wind_speed_10m_max[0])} m/s（${String(pts[k][0]).replace(/（.*?）/g,"")}）`;
    try{sessionStorage.setItem(ck,JSON.stringify(t))}catch(e){}const e2=$("hwx");if(e2)e2.innerHTML=t+"・"+link}).catch(()=>{const e2=$("hwx");if(e2)e2.innerHTML=`暫時讀不到預報・${link}`})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-hgo]");if(!b)return;view("trip");select(+b.dataset.hgo,true)});
/* 時間表：按景點，地圖定位；手機按一行展開／收起小字，按號碼直接看地圖 */
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;const row=t.closest("#panel .sched.rich > .a, #homeToday .sched.rich > .a");if(!row)return;const inHome=!!row.closest("#homeToday");
  if(t.closest("a,button,summary,input,select,label,.spd,details[open]"))return;const k=row.dataset.sk,mob=isMob();
  if(mob||inHome){if(!inHome&&(t.closest(".snum")||e.clientX-row.getBoundingClientRect().left<30)&&k&&pts[k]){mvSet("map");setTimeout(()=>focusSpot(k),180);return}(row.classList.contains("noexp")||(row.classList.toggle("open"),row.querySelectorAll("details.dsx").forEach(d=>d.open=row.classList.contains("open"))));return}
  (row.classList.contains("noexp")||(row.classList.toggle("open"),row.querySelectorAll("details.dsx").forEach(d=>d.open=row.classList.contains("open"))));
  if(k&&pts[k]){if($("view-trip").classList.contains("nomap")){mapTog(true);drawMap();dim()}focusSpot(k);document.querySelectorAll("#panel .sched.rich > .a.sel").forEach(x=>x.classList.remove("sel"));row.classList.add("sel")}});
/* 每日標題旁的天氣：出發前 16 日內才有預報 */
function dayWx(){document.querySelectorAll("#panel .dwx[data-wxd]").forEach(el=>{const d=+el.dataset.wxd,raw=days.find(x=>x.d===d);if(!raw)return;let day;try{day=R(raw)}catch(e){day=raw}
  const k=sunKey[d]||((day.legs||[]).length?day.legs[day.legs.length-1].b:null);if(!k||!pts[k])return;
  const date=new Date(Date.UTC(2027,8,11+d)).toISOString().slice(0,10),diff=(Date.parse(date)-nowIS())/864e5;if(diff>15||diff<-1)return;
  const show=t=>{el.textContent=t;el.hidden=false},ck="iceland-wxs-"+date+"-"+k;try{const c=JSON.parse(sessionStorage.getItem(ck)||"null");if(c){show(c);return}}catch(e){}
  const [,lon,lat]=pts[k];fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&wind_speed_unit=ms&timezone=Atlantic%2FReykjavik&start_date=${date}&end_date=${date}`).then(r=>r.json()).then(j=>{const D=j&&j.daily;if(!D||!D.time||!D.time.length)return;
    const t=`${WXC[D.weather_code[0]]||""} ${Math.round(D.temperature_2m_min[0])}–${Math.round(D.temperature_2m_max[0])}°C · 雨 ${D.precipitation_probability_max[0]??"—"}% · 風 ${Math.round(D.wind_speed_10m_max[0])} m/s`.trim();
    try{sessionStorage.setItem(ck,JSON.stringify(t))}catch(e){}show(t)}).catch(()=>{})})}
$("tab-trip").addEventListener("click",()=>TRIPTAB());
$("tab-budget").addEventListener("click",()=>view("budget"));
$("tab-tips").addEventListener("click",()=>view("tips"));
/* ===== 地圖介面：主要控制（＋－全圖）和進階控制（⋯）分開；景點資訊卡浮在地圖上；當日路線摘要 ===== */
(()=>{try{const box=document.querySelector(".mapbox"),ctl=document.querySelector(".mapctl");if(!box||!ctl)return;
  const mb=document.createElement("button");mb.type="button";mb.id="zmore";mb.setAttribute("aria-label","更多地圖設定");mb.setAttribute("aria-expanded","false");mb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/></svg>';ctl.appendChild(mb);
  const pn=document.createElement("div");pn.className="mpanel";pn.id="mpanel";pn.hidden=true;pn.setAttribute("role","dialog");pn.setAttribute("aria-label","地圖設定");
  pn.innerHTML='<div class="mph">路線顯示</div><div class="mprm"></div><div class="mph">快捷</div><div class="mpq"></div><div class="mph">圖例</div><div class="mplg"></div><div class="mpmore"></div>';
  box.appendChild(pn);
  const rm=box.querySelector(".rmode");if(rm)pn.querySelector(".mprm").appendChild(rm);
  const zf2=document.createElement("button");zf2.type="button";zf2.className="mpfit";zf2.textContent="顯示成段路線";zf2.addEventListener("click",()=>{$("zfit").click();tog(false)});pn.querySelector(".mpq").appendChild(zf2);
  const zc=$("zcity");if(zc)zc.remove();
  const lg=document.querySelector(".mleg");if(lg)pn.querySelector(".mplg").appendChild(lg);
  const h1=$("maphint1");if(h1)pn.querySelector(".mpmore").appendChild(h1);
  const mm=document.querySelector("details.mapmore");if(mm)pn.querySelector(".mpmore").appendChild(mm);
  const tog=o=>{pn.hidden=!o;mb.setAttribute("aria-expanded",String(o))};
  mb.addEventListener("click",e=>{e.stopPropagation();tog(pn.hidden)});
  document.addEventListener("click",e=>{if(!pn.hidden&&!pn.contains(e.target)&&e.target!==mb&&!mb.contains(e.target))tog(false)});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!pn.hidden)tog(false)});
  /* 手機：收起地圖掣（在地圖上） */
  const zc2=document.createElement("button");zc2.type="button";zc2.id="zcollapse";zc2.setAttribute("aria-label","收起地圖");zc2.title="收起地圖";zc2.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';zc2.addEventListener("click",()=>{mapTog(false)});ctl.appendChild(zc2);
  /* 手機地圖模式：返回行程 */
  const bk=document.createElement("button");bk.type="button";bk.className="mback";bk.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>行程</span>';bk.setAttribute("aria-label","返回行程");bk.addEventListener("click",()=>{mvSet("list");try{navSync()}catch(e){}});box.appendChild(bk);
  /* 景點資訊卡：浮在地圖底部 */
  const pop=$("pop");if(pop)box.appendChild(pop);
  /* 當日路線摘要 */
  const rc=document.createElement("div");rc.className="mroute";rc.id="mroute";rc.setAttribute("aria-live","polite");box.appendChild(rc);
  window.__mrouteUpd=()=>{try{if(sel===ALL){rc.innerHTML=`<b>全程</b><span>${days.filter(x=>x.d>0).length} 日 · 順時針環島</span>`;return}const raw=days.find(x=>x.d===sel);if(!raw){rc.innerHTML="";return}const day=R(raw),m=drvTot(day),ks=[...new Set((day.legs||[]).flatMap(l=>[l.a,l.b]))].filter(k=>pts[k]);
    rc.innerHTML=`<b>${dLab(sel)} · ${String(raw.date||"").replace(/（.*?）/,"")}</b><span>${m?`駕駛約 ${fmt(m)}`:"不用開車"}${ks.length?` · ${ks.length} 站`:""}</span>`}catch(e){}};
  window.__mrouteUpd()}catch(e){}})();

/* ===== 手機底部 Tab Bar（行程・地圖・住宿・更多）＋ Spotlight 式搜尋 ===== */
const isMob=()=>!(window.matchMedia&&matchMedia("(min-width:820px)").matches);
function navSync(){try{document.querySelectorAll(".bnav button[role=tab]").forEach(t=>t.classList.toggle("msel",t.getAttribute("aria-selected")==="true"))}catch(e){}}
$("tab-trip").addEventListener("click",()=>navSync());
$("tab-map").addEventListener("click",()=>{view("trip");mvSet("map");navSync()});
function moreSheet(open){let sh=$("moresheet");if(!sh){sh=document.createElement("div");sh.id="moresheet";sh.className="msheet";sh.hidden=true;document.body.appendChild(sh);
  sh.addEventListener("click",e=>{const b=e.target.closest("[data-mgo]");if(e.target===sh||e.target.closest(".mcancel")){moreSheet(false);return}if(b){moreSheet(false);$(b.dataset.mgo).click()}})}
  if(!open){sh.hidden=true;return}
  const it=[["tab-prep","出發準備","預訂清單、出發前要做、旅行費用"],["tab-tips","注意事項","今日提醒、自駕、天氣、緊急"]].filter(([id])=>!$(id).hidden);
  sh.innerHTML=`<div class="msp" role="dialog" aria-label="更多"><div class="mgrp">${it.map(([id,t,s])=>`<button type="button" data-mgo="${id}"><span>${$(id).querySelector("svg").outerHTML}</span><b>${t}<small>${s}</small></b><i aria-hidden="true">›</i></button>`).join("")}</div><button type="button" class="mcancel">取消</button></div>`;sh.hidden=false;try{sh.querySelector("button").focus()}catch(e){}}
$("tab-more").addEventListener("click",()=>moreSheet(true));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("moresheet")&&!$("moresheet").hidden)moreSheet(false)});
window.addEventListener("resize",navSync);

/* 搜尋：用現有行程、景點、住宿、注意事項資料；不分大小寫、忽略重音、多個字要全部對中 */
const SN0=x=>String(x==null?"":x).replace(/<[^>]+>/g," ").replace(/⟦[^⟧]*⟧/g,"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/ð/g,"d").replace(/þ/g,"th").replace(/æ/g,"ae").replace(/ø/g,"o").replace(/\s+/g," ").trim();
const PLAIN=x=>String(x==null?"":x).replace(/<details[\s\S]*?<\/details>/g,"").replace(/<[^>]+>/g,"").replace(/⟦[^⟧]*⟧/g,"").replace(/\s+/g," ").trim();
const withEn=n=>{try{return addEn(String(n))}catch(e){return String(n)}};
const SALIAS=[["4wd","4x4","4×4","四驅","f 路"],["極光","aurora","northern lights"],["溫泉","hot spring","lagoon","laug"],["瀑布","foss","waterfall"],["冰川","glacier","jokull"],["黑沙灘","black sand","reynisfjara"],["鯨","whale"],["潮汐","潮退","tide"],["日落","sunset"],["日出","sunrise"],["超市","bonus","kronan","netto"],["油站","n1","olis","入油"]].map(g=>g.map(x=>SN0(x)));
const sVar=w=>{const g=SALIAS.find(g=>g.some(x=>x===w));return g?g:[w]};
let SIDX=null;
function buildIdx(){const I=[],seen=new Set(),add=(cat,title,sub,act,extra)=>{const t=PLAIN(title);if(!t)return;const key=cat+"|"+SN0(t)+"|"+(act.d??"");if(seen.has(key))return;seen.add(key);I.push({cat,title:t,sub,act,h:SN0(t),x:SN0([t,sub,extra||""].join(" "))})};
  const DD=k=>[...(PD[k]||[])].sort((a,b)=>a-b);
  /* 景點 */
  Object.keys(pts).forEach(k=>{if(/^via/.test(k))return;const p=pts[k];if(p[3]==="stay")return;const ds=DD(k),nm1=withEn(String(p[0]).replace(/（.*?）/g,"").trim()),sp=SP[k];
    add("spot",nm1,[p[3]==="opt"?"可選景點":"景點",ds.length?ds.map(dLab).join("、"):""].filter(Boolean).join(" · "),{k,d:ds[0]},[p[0],sp&&sp.t,sp&&sp.d,Q[k]].join(" "))});
  days.forEach(raw=>{let day;try{day=R(raw)}catch(e){day=raw}const dl=dLab(raw.d),ks=[...new Set((day.legs||[]).flatMap(l=>[l.a,l.b]))].filter(k=>pts[k]),nn=k=>withEn(String(pts[k][0]).replace(/（.*?）/g,"").trim());
    /* 行程：每日 */
    const route=ks.length?(ks.length>1?`${nn(ks[0])} → ${nn(ks[ks.length-1])}`:nn(ks[0])):"";
    add("day",`${dl} · ${raw.date||""}`,route||PLAIN(raw.tag||""),{d:raw.d},[`day ${raw.d}`,`d${raw.d}`,ks.map(nn).join(" "),raw.stay||""].join(" "));
    /* 行程：每一行 */
    (day.plan||[]).forEach(r=>{if(!r||r[2]==="y")return;const t=PLAIN(r[1]);if(!t||/^(退房)?出發$/.test(t))return;add("item",withEn(t.length>64?t.slice(0,62)+"…":t),`${dl} · ${PLAIN(r[0])}`,{d:raw.d,q:t.slice(0,14)},t)});
    try{cuGet(raw.d).forEach(c=>add("item",c.a,`${dl} · ${c.t||""} · 自訂`,{d:raw.d,q:String(c.a).slice(0,14)}))}catch(e){}
    /* 備註 */
    (day.notes||raw.notes||[]).forEach(n=>{const t=PLAIN(Array.isArray(n)?n[0]:n);if(t)add("note",withEn(t.length>64?t.slice(0,62)+"…":t),`${dl} · 當日注意事項`,{d:raw.d,q:t.slice(0,14),sec:"info"},t)});
    if(raw.wx){const t=PLAIN(raw.wx);add("note",withEn(t.length>64?t.slice(0,62)+"…":t),`${dl} · 天氣後備`,{d:raw.d,q:t.slice(0,14),sec:"info"},t)}
    (raw.opt||[]).forEach(o=>{if(o.vw&&!o.vw.includes(viewId(raw)))return;add("note",withEn(PLAIN(o.t)),`${dl} · 推薦可選`,{d:raw.d,q:PLAIN(o.t).slice(0,12),add:1},PLAIN(o.d))})});
  /* 住宿 */
  STAYS.forEach((s,i)=>{let o=null;try{o=stayInfo(i,s[0])}catch(e){}const name=o&&o.name?o.name:s[1];add("stay",withEn(PLAIN(name)),`${PLAIN(s[0])} · ${s[2]}`,{i},[s[1],s[3],o&&o.addr].join(" "))});
  /* 注意事項（全站） */
  if(!RO)(TIPS||[]).forEach(([cat,items])=>(items||[]).forEach(([t,x])=>add("note",PLAIN(t),`注意事項 · ${cat}`,{tip:PLAIN(t)},PLAIN(x))));
  return I}
const SCAT=[["day","行程"],["item","行程"],["spot","景點"],["stay","住宿"],["note","備註"]];
const SICON={day:'<path d="M4 6h16M4 12h16M4 18h10"/>',item:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',spot:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',stay:'<path d="M3 12l9-8 9 8"/><path d="M6 10v10h12V10"/>',note:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/>'};
function srun(q){const t=SN0(q);if(!t)return[];if(!SIDX)SIDX=buildIdx();const terms=t.split(" ");const hits=[];
  SIDX.forEach(e=>{if(!terms.every(w=>sVar(w).some(v=>e.x.includes(v))))return;let sc=0;if(e.h.startsWith(t))sc+=30;else if(e.h.includes(t))sc+=20;else if(terms.every(w=>e.h.includes(w)))sc+=12;sc+={day:6,spot:5,stay:4,item:2,note:0}[e.cat];hits.push([sc,e])});
  hits.sort((a,b)=>b[0]-a[0]);return hits.map(h=>h[1])}
let SRES=[],SSEL=0;
function sOpen(){let o=$("spot");if(!o){o=document.createElement("div");o.id="spot";o.className="spot";o.hidden=true;o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","搜尋");
  o.innerHTML=`<div class="spp"><div class="spbar"><svg class="spi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="spq" type="search" placeholder="搜尋景點、日子、住宿或關鍵字" aria-label="搜尋" autocomplete="off" enterkeyhint="search"><button type="button" class="spclr" aria-label="清除文字" hidden>×</button><kbd class="spk">esc</kbd><button type="button" class="spx">取消</button></div><div class="spres" id="spres" role="listbox" aria-label="搜尋結果"></div></div>`;
  document.body.appendChild(o);const q=$("spq");
  q.addEventListener("input",()=>{o.querySelector(".spclr").hidden=!q.value;sRender(q.value)});
  q.addEventListener("keydown",e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(!SRES.length)return;SSEL=(SSEL+(e.key==="ArrowDown"?1:-1)+SRES.length)%SRES.length;sMark()}else if(e.key==="Enter"){e.preventDefault();if(SRES[SSEL])sGo(SRES[SSEL])}});
  o.querySelector(".spclr").addEventListener("click",()=>{q.value="";o.querySelector(".spclr").hidden=true;sRender("");q.focus()});
  o.querySelector(".spx").addEventListener("click",sClose);
  o.addEventListener("click",e=>{if(e.target===o){sClose();return}const r=e.target.closest("[data-si]");if(r)sGo(SRES[+r.dataset.si]);const s=e.target.closest("[data-sug]");if(s){q.value=s.dataset.sug;q.dispatchEvent(new Event("input"));q.focus()}})}
  SIDX=null;o.hidden=false;document.documentElement.classList.add("spon");const q=$("spq");sRender(q.value);setTimeout(()=>{try{q.focus();q.select()}catch(e){}},30)}
function sClose(){const o=$("spot");if(o)o.hidden=true;document.documentElement.classList.remove("spon");try{$("hsearch").focus({preventScroll:true})}catch(e){}}
function sRender(v){const box=$("spres");SSEL=0;
  if(!SN0(v)){SRES=[];const sug=["Dettifoss","D6","潮汐","預約","Höfn","溫泉"];box.innerHTML=`<div class="sphint"><p>可以搜景點、地名（中英冰島文都得）、日子（例如 D6、9/17）、住宿，或者關鍵字。</p><div class="spsug">${sug.map(x=>`<button type="button" data-sug="${escA(x)}">${escA(x)}</button>`).join("")}</div></div>`;return}
  const all=srun(v),groups={};all.forEach(e=>{const g=SCAT.find(c=>c[0]===e.cat)[1];(groups[g]=groups[g]||[]).push(e)});
  const order=[...new Set(all.map(e=>SCAT.find(c=>c[0]===e.cat)[1]))];SRES=[];
  if(!order.length){box.innerHTML=`<div class="spnone"><b>找不到「${escA(v.trim())}」</b><p>試一下用英文或冰島文地名、日子（D1–D12）或者短一點的關鍵字。</p></div>`;return}
  box.innerHTML=order.map(g=>{const xs=groups[g].slice(0,g==="行程"?8:6);return `<section><h4>${g}<small>${groups[g].length}</small></h4><ul>${xs.map(e=>{const i=SRES.push(e)-1;return `<li><button type="button" role="option" data-si="${i}" id="sr${i}"><span class="sic"><svg viewBox="0 0 24 24" aria-hidden="true">${SICON[e.cat]}</svg></span><span class="stx"><b>${escA(e.title)}</b>${e.sub?`<small>${escA(e.sub)}</small>`:""}</span><i aria-hidden="true">›</i></button></li>`}).join("")}</ul></section>`}).join("");sMark()}
function sMark(){document.querySelectorAll("#spres [data-si]").forEach(b=>{const on=+b.dataset.si===SSEL;b.classList.toggle("on",on);b.setAttribute("aria-selected",String(on));if(on)try{b.scrollIntoView({block:"nearest"})}catch(e){}})}
function locateIn(root,q){if(!root||!q)return null;const t=SN0(q);let best=null;root.querySelectorAll(".a,li,p,summary,.tl-n,dd,.spt,b").forEach(el=>{if(best&&best.contains(el)===false&&el.contains(best))return;if(SN0(el.textContent).includes(t)){if(!best||best.contains(el))best=el}});
  if(!best)return null;let d=best.closest("details");while(d){d.open=true;d=d.parentElement&&d.parentElement.closest("details")}const row=best.closest(".a")||best.closest("li")||best;row.classList.add("hit");setTimeout(()=>row.classList.remove("hit"),2600);try{row.scrollIntoView({block:"center"})}catch(e){}return row}
function focusSpot(k){const p=pts[k];if(!p)return;const [x,y]=P(p[1],p[2]),w=70,h=w*aspect();VB={x:x-w/2,y:y-h/2,w,h};applyVB();document.querySelectorAll("#map .selring").forEach(e=>e.remove());
  const ns="http://www.w3.org/2000/svg",c=document.createElementNS(ns,"circle");c.setAttribute("cx",x);c.setAttribute("cy",y);c.setAttribute("r",2.6);c.setAttribute("class","selring");c.setAttribute("vector-effect","non-scaling-stroke");svg.appendChild(c);try{if(SP[k])showPop(k)}catch(e){}}
function sGo(e){if(!e)return;sClose();const a=e.act;
  if(e.cat==="stay"){if(!(DT||REAL)){view("trip");const m=String((STAYS[a.i]||[])[0]).match(/D(\d+)/);if(m)select(+m[1]);navSync();return}
    TKF="stay";view("prep");try{renderGuide()}catch(err){}navSync();setTimeout(()=>{const li=document.querySelector(`li[data-tid="stay${a.i}"]`);if(li){TKOPEN(li);li.classList.add("hit");setTimeout(()=>li.classList.remove("hit"),2600);try{li.scrollIntoView({block:"center"})}catch(err){}}},60);return}
  if(a.tip){view((DT||REAL)?"prep":"home");navSync();setTimeout(()=>{document.querySelectorAll(".tipmv details").forEach(d=>d.open=true);const row=locateIn(document.querySelector(".pg:not([hidden])")||$("tips"),a.tip);const pn=row&&row.closest(".tpanel");if(pn&&pn.hidden){const m=[...pn.classList].find(c=>/^tc-/.test(c));const b=m&&$("tt-"+m.slice(3));if(b){b.click();setTimeout(()=>locateIn($("tips"),a.tip),60)}}},60);return}
  view("trip");
  if(e.cat==="spot"){if(a.d!=null&&a.d!==sel)select(a.d);if($("view-trip").classList.contains("nomap"))mapTog(true);if(isMob())mvSet("map");navSync();setTimeout(()=>focusSpot(a.k),isMob()?160:40);return}
  if(isMob())mvSet("list");if(a.d!==sel)select(a.d);navSync();
  setTimeout(()=>{if(e.cat==="day"){try{$("panel").scrollIntoView({block:"start"})}catch(err){}return}
    if(a.add&&!ADDOPEN.has(a.d)){ADDOPEN.add(a.d);renderPanel()}
    if(a.sec){const sd=$("panel").querySelector(`details.sec[data-sec="${a.sec}"]`);if(sd)sd.open=true}
    if(!locateIn($("panel"),a.q))try{$("panel").scrollIntoView({block:"start"})}catch(err){}},90)}
$("hsearch").addEventListener("click",sOpen);
document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&(e.key==="k"||e.key==="K")){e.preventDefault();const o=$("spot");if(o&&!o.hidden)sClose();else sOpen()}else if(e.key==="Escape"&&$("spot")&&!$("spot").hidden){e.preventDefault();sClose()}});
navSync();

["prep","stay","home"].forEach(k=>$("tab-"+k).addEventListener("click",()=>view(k)));
if(location.hash==="#prep")view("prep");if(location.hash==="#stay")view("stay");if(location.hash==="#pack")view("pack");
if(location.hash==="#book")view("book");if(location.hash==="#transport")view("trip");
if(location.hash==="#guide")view("tips");
if(location.hash==="#tips")view("tips");
if(location.hash==="#budget")view("budget");
if(!/^#(prep|stay|pack|book|transport|guide|tips|budget)$/.test(location.hash)){const pv=store.get("iceland-tab");view("home");setTimeout(()=>AUTOV(pv),0)}   /* 打開網站：先看總覽 */
if(/simple/.test(location.hash)){
  document.documentElement.classList.add("print","simple");
  drv="raw";sel=ALL;PRINT=true;VB={...FULL};drawMap();dim();
  const mini=raw=>{const day=R(raw),tot=day.legs.filter(l=>!l.walk&&!l.ride).reduce((a,l)=>a+l.m,0);
    return `<article class="sday"><h3>D${day.d} · ${day.date}<small>${day.bus?"坐巴士":tot?"車程約 "+fmt(tot):"不用開車"}</small></h3>${KBLG}${rows(day.plan.filter(r=>r[2]!=="y"))}${day.stay?`<div class="stayline">住：${day.stay}</div>`:""}</article>`};
  $("panel").innerHTML=`<div class="sgrid">${days.filter(x=>x.d!==0).map(mini).join("")}</div>`;
  document.querySelector(".sub").textContent="2027 年 9 月 12–23 日 · 7 人 · 車程為實際約數 · 健行順利版";
}
if(/print/.test(location.hash)){
  document.documentElement.classList.add("print");
  drv=/raw/.test(location.hash)?"raw":"buf";sel=ALL;PRINT=true;VB={...FULL};drawMap();dim();
  $("panel").innerHTML=tipsHTML()+days.map(card).join("");
  document.querySelectorAll("#panel details,details.more").forEach(x=>x.open=true);
  document.querySelector(".sub").textContent="2027 年 9 月 11–23 日 · 7 人 · "+(drv==="raw"?"導航時間版：車程未加緩衝（時間表本身已留有空檔）":"行程預算版")+" · 健行順利版";
}
try{enWalk(document.body);new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(enWalk))).observe(document.body,{childList:true,subtree:true})}catch(e){}
/* 無障礙：只圖示的按鈕，滑鼠停留時顯示文字說明 */
try{const tip=r=>{(r.querySelectorAll?r.querySelectorAll("button[aria-label]:not([title]),a[aria-label]:not([title])"):[]).forEach(b=>b.title=b.getAttribute("aria-label"))};tip(document);new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)tip(n.parentNode||n)}))).observe(document.body,{childList:true,subtree:true})}catch(e){}
/* offline: on the GitHub site a service worker keeps a copy of the page after the first visit */
const BUILD="2026-11-13-home3";
let STALE=false;try{STALE=localStorage.getItem("iceland-build")!==BUILD}catch(e){}
if(STALE&&navigator.onLine===false)STALE=false;   /* 離線時唔清快取，免得冇咗離線版本 */
if(STALE){(async()=>{let ok=false;try{if(navigator.serviceWorker){const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()))}if(self.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}localStorage.removeItem("iceland-content-cache");localStorage.setItem("iceland-build",BUILD);ok=true}catch(e){}if(ok)location.reload()})()}
try{if(!STALE&&"serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")&&!/claude/.test(location.hostname))navigator.serviceWorker.register("sw.js").catch(()=>{})}catch(e){}
try{if(/github\.io$/.test(location.hostname))$("kmlp").hidden=false}catch(e){}
try{$("upd").hidden=!OWNER;mapHint()}catch(e){}
try{if(DT&&!HASPRIV){const p=document.createElement("p");p.className="privwarn";p.textContent="按右上角「登入」才會顯示 H0–H5、D0、機票等私人資料。";const sub=document.querySelector(".hero .sub");if(sub)sub.insertAdjacentElement("afterend",p)}}catch(e){}
if(OVRK.size||(OV.stays&&OV.stays.length)){try{select(sel);renderStays();renderTips()}catch(e){}}

/* 由行程跳去準備頁時：頂部顯示「← 返回第 N 日」；按其他分頁就收起 */
function prepBack(d){const b=$("prepBack");if(!b)return;if(d==null){b.hidden=true;b.innerHTML="";return}
  b.innerHTML=`<button type="button" class="pbk" data-backday="${d}">‹ 返回${d>=1?`第 ${d} 日`:dLab(d)}行程</button>`;b.hidden=false}
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;const b=t.closest("[data-backday]");
  if(b){const d=+b.dataset.backday;prepBack(null);view("trip");try{select(d)}catch(err){}try{navSync()}catch(err){}try{window.scrollTo(0,0)}catch(err){}return}
  if(t.closest("[id^=tab-]"))prepBack(null)});
/* 時間表「住宿預訂 ›」：去任務清單（只看住宿），打開當晚 */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-gostay]");if(!b)return;const d=+b.dataset.gostay;
  prepBack(d);TKF="stay";view("prep");try{renderGuide()}catch(err){}try{navSync()}catch(err){}
  setTimeout(()=>{const i=STAYS.findIndex(x=>{const m=String(x[0]).match(/D(\d+)/);return m&&+m[1]===d});const li=i>=0&&document.querySelector(`li[data-tid="stay${i}"]`);if(li){TKOPEN(li);li.classList.add("hit");setTimeout(()=>li.classList.remove("hit"),2600);try{li.scrollIntoView({block:"center"})}catch(err){}}},60)});
/* ===== 票券及文件（DOCX）＋「今日」懶人頁（TODAY） =====
   票券資料放在私人資料 PRIV.DOCS（加密），每項：
   {id, type:"機票|住宿|門票|活動|租車", d:日子號碼, date:"9/5", t:標題, sub:副題, when:時間, ref:預訂編號,
    addr:地址, m:"配對時間表文字的 regex", note:備註, qr:[圖片 dataURI], img:[圖片 dataURI], email:"原本 email 文字", link:"網址"}
   要加新票券：只要在私人資料 DOCS 加一項，時間表、今日頁、票券清單會自動顯示 📎。 */
const DOCX={
  all:()=>Array.isArray(PRIV&&PRIV.DOCS)?PRIV.DOCS:[],
  re:x=>{try{return x.m?new RegExp(x.m,"i"):null}catch(e){return null}},
  match:txt=>DOCX.all().filter(x=>{const r=DOCX.re(x);return r&&r.test(txt)}),
  esc:s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),
  clip:(ds,cls)=>ds.length?`<button type="button" class="docb ${cls||""}" data-docs="${ds.map(x=>x.id).join(",")}" aria-label="看預訂文件"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.4 8.4a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6"/></svg>${ds.length>1?`<i>${ds.length}</i>`:""}</button>`:"",
  thumb:x=>x.qr&&x.qr[0]?`<img src="${x.qr[0]}" alt="">`:x.img&&x.img[0]?`<img src="${x.img[0]}" alt="">`:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>`,
  item:x=>`<button type="button" class="docit" data-docs="${x.id}"><span class="dth">${DOCX.thumb(x)}</span><span class="dtx"><b>${DOCX.esc(x.t)}</b><small><em class="dtag">${DOCX.esc(x.type||"文件")}</em>${DOCX.esc(x.sub||x.when||"")}</small></span>${(x.qr&&x.qr.length)||(x.img&&x.img.length)||x.email||(x.files&&x.files.length)?"":`<span class="dmiss">未有文件</span>`}</button>`,
  /* 全部票券：按日期／按類型 */
  listH(mode){const A=DOCX.all();if(!A.length)return `<p class="rhint">未有票券。訂好之後將確認 email、截圖或者 QR code 交給 Claude，就會加入這裡。</p>`;
    const key=mode==="type"?(x=>x.type||"其他"):(x=>x.date||"未定日子"),G=[];A.forEach(x=>{const k=key(x);let g=G.find(y=>y.k===k);if(!g)G.push(g={k,xs:[]});g.xs.push(x)});
    return G.map(g=>`<div class="dgrp"><div class="dgh"><b>${DOCX.esc(g.k)}</b><span>${g.xs.length}</span></div>${g.xs.map(DOCX.item).join("")}</div>`).join("")},
  /* 文件詳情（彈出） */
  open(ids){const xs=DOCX.all().filter(x=>ids.includes(x.id));if(!xs.length)return;let dl=$("docDlg");
    if(!dl){dl=document.createElement("dialog");dl.id="docDlg";dl.className="docdlg";document.body.appendChild(dl);dl.addEventListener("click",e=>{if(e.target===dl||e.target.closest(".docx"))dl.close();const c=e.target.closest("[data-copy]");if(c){try{navigator.clipboard.writeText(c.dataset.copy).then(()=>{c.textContent="已複製"},()=>{})}catch(err){}}const q=e.target.closest(".dqr img");if(q)q.classList.toggle("big");})}
    const E=DOCX.esc,one=x=>`<section class="dsec"><div class="dhd"><em class="dtag">${E(x.type||"文件")}</em><h3>${E(x.t)}</h3>${x.sub?`<p>${E(x.sub)}</p>`:""}</div>
      <dl class="ddl">${x.when?`<div><dt>時間</dt><dd>${E(x.when)}</dd></div>`:""}${x.ref?`<div><dt>預訂編號</dt><dd><b class="dref">${E(x.ref)}</b> <button type="button" class="dcp" data-copy="${E(x.ref)}">複製</button></dd></div>`:""}${x.addr?`<div><dt>地址</dt><dd>${E(x.addr)} <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.addr)}" target="_blank" rel="noopener">導航</a></dd></div>`:""}${x.note?`<div><dt>備註</dt><dd>${E(x.note)}</dd></div>`:""}</dl>
      ${(x.qr||[]).length?`<div class="dqr">${x.qr.map(s=>`<img src="${s}" alt="QR code">`).join("")}<small>按 QR code 放大；掃描前將手機光度較到最光</small></div>`:""}
      ${(x.img||[]).map(s=>`<img class="dimg" src="${s}" alt="">`).join("")}
      ${x.email?`<details class="dem"><summary>原本 email</summary><div>${E(x.email).replace(/\n/g,"<br>")}</div></details>`:""}
      ${(x.files||[]).length?`<div class="dfiles">${x.files.filter(([,u])=>/^https:\/\/drive\.google\.com\//.test(u)).map(([n,u])=>`<a class="dfile" href="${E(u)}" target="_blank" rel="noopener">📄 ${E(n)}</a>`).join("")}</div><small class="dfhint">文件在 Google Drive，要用你們的 Google 帳戶登入才看到；出發前在 Drive app 設為「離線可用」，沒有訊號都打得開。</small>`:""}
      ${x.link?`<a class="dlink" href="${E(x.link)}" target="_blank" rel="noopener">打開預訂網頁</a>`:""}
      ${!(x.qr||[]).length&&!(x.img||[]).length&&!x.email&&!(x.files||[]).length?`<p class="dmissp">未有確認 email／QR code：訂好之後交給 Claude 加入。</p>`:""}</section>`;
    dl.innerHTML=`<div class="dtop"><b>預訂文件</b><button type="button" class="docx" aria-label="關閉">×</button></div>${xs.map(one).join("")}`;try{dl.showModal()}catch(e){dl.setAttribute("open","")}},
  /* 在時間表每行加 📎 */
  /* 行程頁：當日票券放在時間表下面 */
  dayBox(root){const art=root&&root.querySelector("article.day");if(!art||typeof sel!=="number"||art.querySelector(".ddocs"))return;const ds=DOCX.all().filter(x=>x.d===sel);if(!ds.length)return;
    const h=`<section class="ddocs"><h4 class="noen">🎫 當日票券及文件</h4>${ds.map(DOCX.item).join("")}</section>`,sc=art.querySelector(".sched");if(sc)sc.insertAdjacentHTML("afterend",h);else art.insertAdjacentHTML("beforeend",h)},
  /* 時間表分類 emoji：景點用地圖編號；其他行用 emoji */
  cat(a,t){const x=t.replace(/\s+/g," ");if(a.classList.contains("m")||/^(早餐|午餐|晚餐|早午餐)/.test(x))return "🍽️";if(/起飛|抵達 KEF|下機|航班|機場/.test(x))return "✈️";if(/入住|住處|退房|返回.*住|回.*住處|酒店休息/.test(x))return "🏨";
    if(/溫泉|Lagoon|泳池|浸|Baths|GeoSea/.test(x))return "♨️";if(/超市|Bónus|Krónan|補給|買|入油|油站/.test(x))return "🛒";if(/取車|還車/.test(x))return "🔑";if(/^(出發|開車|前往|開去|沿|返|回)/.test(x)||a.classList.contains("c")&&/約 ?\d+ ?(小時|分鐘)/.test(x))return "🚗";
    if(/賞鯨|浮潛|騎馬|獨木舟|冰川健行|冰浮|隧道|團|報到|集合/.test(actTx(x)))return "🎟️";if(/徒步|第 \d 日/.test(x))return "🥾";if(/自由活動|自訂|自選|休息|散步|行街|逛街/.test(x))return "🚶";return ""},
  mark(root){try{root&&root.querySelectorAll(".sched.rich").forEach(x=>{x.classList.add("simp");
    /* 沒有可展開的內容（只得「約 40 分鐘」這類時長，時間欄已經有）就不顯示 › */
    x.querySelectorAll(":scope>.a").forEach(a=>{const dur=t=>/^(停留)?約 ?[\d小時分鐘 ]+$/.test(t),has=[...a.querySelectorAll(".tl-more,details.dsx")].some(e=>e.textContent.trim())||[...a.querySelectorAll(".tl-m,.tl-d")].some(e=>{const t=e.textContent.trim();return t&&!dur(t)});a.classList.toggle("noexp",!has);
      a.querySelectorAll(".tl-m").forEach(e=>{if(dur(e.textContent.trim()))e.classList.add("durx")});
      a.querySelectorAll("details.dsx .spd").forEach(sp=>{if(sp.dataset.ord)return;sp.dataset.ord=1;let dl=sp.querySelector(":scope>dl");if(!dl){dl=document.createElement("dl");sp.append(dl)}
        const P=["停留時間","預約","門票／收費","停車","廁所","營業時間","休館日","服裝／規定","行李"],HIDE=/^(停留時間|建議停留|建議時段|最佳拍照|替代景點)$/,pairs=[];
        /* 停留時間只喺行程行顯示，詳情唔再重複 */dl.querySelectorAll(":scope>dt").forEach(dt=>{const dd=dt.nextElementSibling;pairs.push([dt,dd])});
        pairs.sort((x,y)=>{const i=k=>{const n=P.indexOf(x===k?x[0].textContent.trim():y[0].textContent.trim());return n<0?99:n};const a1=P.indexOf(x[0].textContent.trim()),b1=P.indexOf(y[0].textContent.trim());return (a1<0?99:a1)-(b1<0?99:b1)});
        pairs.forEach(([dt,dd])=>{/* 資料寫「—」＝未有資料；免費／無／不用等有意思嘅值照顯示 */if(HIDE.test(dt.textContent.trim())||(dd&&/^[—–-]$/.test(dd.textContent.trim()))){dt.remove();dd&&dd.remove();return}dl.append(dt);dd&&dl.append(dd)});
        const ti=sp.querySelector(":scope>.spt");if(ti)ti.remove();
        const nz=v=>String(v).replace(/[\s，。、；：·・（）()]/g,""),ov=(a,b)=>{a=nz(a);b=nz(b);if(a.length<6)return 0;let h=0;for(let i=0;i<a.length-1;i++)if(b.includes(a.slice(i,i+2)))h++;return h/(a.length-1)};
        const desc=[...sp.querySelectorAll(":scope>p:not(.spx0)")].map(p=>p.textContent).join(" ");
        dl.querySelectorAll(":scope>dd").forEach(dd=>{if(dd.querySelector("a"))return;if(desc&&ov(dd.textContent,desc)>=0.9){const dt=dd.previousElementSibling;if(dt&&dt.tagName==="DT")dt.remove();dd.remove()}});
        const nt=sp.querySelector(":scope>.spx0");if(nt){const all=[...dl.querySelectorAll(":scope>dd")].map(x=>x.textContent).concat(desc);if(all.some(x=>ov(nt.textContent,x)>=0.85))nt.remove()}
        /* 統一格式：① 車程詳情＋注意事項 ② 地方簡介 ③ 預約、門票／收費、停車、廁所、營業時間…… */
        const top=document.createElement("div");top.className="sptop";sp.querySelectorAll(":scope>.spx0").forEach(n=>top.append(n));
        dl.querySelectorAll(":scope>dt").forEach(dt=>{if(dt.textContent.trim()!=="注意事項")return;const dd=dt.nextElementSibling;dt.remove();if(dd){const ul=dd.querySelector("ul");if(ul){ul.classList.add("spw");top.append(ul)}else if(dd.textContent.trim()){const q=document.createElement("p");q.innerHTML=dd.innerHTML;top.append(q)}dd.remove()}});
        const ps=[...sp.querySelectorAll(":scope>p:not(.spx0):not(.gml)")],intro=document.createElement("div");intro.className="spintro";
        if(ps.length){intro.innerHTML='<div class="sph">地方簡介</div>';ps.forEach(q=>intro.append(q))}
        sp.prepend(top);top.after(intro);intro.after(dl);if(!ps.length)intro.remove();SPTOP.head(top);
        const g=sp.querySelector(":scope>.gml");if(g)sp.append(g)})});
      /* 時間欄簡潔：每站只寫開始時間；開車行的時間寫進該行（「14:00 出發 · 約 1 小時」） */
      if(!x.dataset.tsimp){x.dataset.tsimp=1;x.querySelectorAll(":scope>.t").forEach(t=>{const n=t.firstChild;if(!n||n.nodeType!==3)return;const full=n.textContent.trim();
        if(t.classList.contains("cn")){const d=t.nextElementSibling;if(full&&d&&d.classList.contains("drv")){const sv=d.querySelector(".cnic");const hm=full.match(/\d{1,2}:\d{2}/);if(hm){const b=document.createElement("b");b.className="drvt";b.textContent=hm[0]+" 出發 · ";if(sv)sv.after(b);else d.prepend(b)}}n.textContent="";t.title=full;return}
        const nx=t.nextElementSibling;if(nx&&nx.querySelector(".bkb")){const r=full.match(/^(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);if(r){n.textContent=r[1];const e=document.createElement("small");e.className="tend noen";e.textContent="至 "+r[2];n.after(e);t.title=full}return}const m=full.match(/^(\d{1,2}:\d{2})\s*[–-]\s*\d{1,2}:\d{2}/);if(m){n.textContent=m[1];t.title=full}})}});tripNavApply(root)}catch(e){ERR("後處理 DOCX.mark 時間表",e)}
    /* 用「｜」分隔嘅行（例如徒步每日）：第一段做標題，其餘變成 1、2、3 步驟 */
    try{root&&root.querySelectorAll(".sched.rich > .a").forEach(a=>{const n=a.querySelector(".tl-n")||a.querySelector(".tl-h")||a;if(a.querySelector(".tsteps,.tmeta"))return;const t=n.textContent;if(!t.includes("｜"))return;const [h,...st]=t.split("｜").map(x=>x.trim()).filter(Boolean);
      n.textContent=h;n.classList.add("noen");const tl=a.querySelector(".tl-h")||n;if(st.length===1&&/^AI 建議/.test(st[0]))return;/* AI 建議只喺當日頂部黃框顯示一次 */tl.insertAdjacentHTML("afterend",st.length===1?`<div class="tmeta noen">${DOCX.esc(st[0])}</div>`:`<ol class="tsteps noen">${st.map(x=>`<li>${DOCX.esc(x)}</li>`).join("")}</ol>`)})}catch(e){ERR("後處理 DOCX.mark 步驟",e)}
    try{root&&root.querySelectorAll(".sched.simp > .a").forEach(a=>{const n=a.querySelector(".tl-n");if(!n||a.querySelector(".tsteps,.tmeta"))return;const h=a.querySelector(".tl-h")||a;if(h.querySelector(".tcat")||h.querySelector(".snin:not(:empty)"))return;const e=DOCX.cat(a,(n||a).textContent)||"📍";if(e)(n||h).insertAdjacentHTML("beforebegin",`<i class="tcat noen" aria-hidden="true">${e}</i>`)})}catch(e){}try{DOCX.dayBox(root)}catch(e){}if(!DOCX.all().length||!root)return;root.querySelectorAll(".sched .a").forEach(a=>{if(a.querySelector(".docb"))return;const ds=DOCX.match(a.textContent.split("\n")[0]);if(!ds.length)return;a.classList.add("hasdoc");a.insertAdjacentHTML("beforeend",DOCX.clip(ds,"inl docr"))})}
};
/* 準備頁：全部票券（按日期／按類型） */
DOCX.mode="date";DOCX.popen=false;
/* 任務分組：按標題打開／收起 */
const bkTog=h=>{const ul=h.nextElementSibling;if(!ul)return;const op=ul.hidden;ul.hidden=!op;h.setAttribute("aria-expanded",String(op));const g=h.dataset.g;BKTOUCH=true;if(op)BKOPEN.add(g);else BKOPEN.delete(g)};
document.addEventListener("click",e=>{const h=e.target.closest&&e.target.closest("#bookp h3.bkcol");if(h)bkTog(h)});
document.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const h=e.target.closest&&e.target.closest("#bookp h3.bkcol");if(h){e.preventDefault();bkTog(h)}});
DOCX.forTask=n=>DOCX.all().filter(x=>{try{return x.tk&&new RegExp(x.tk,"i").test(n)}catch(e){return false}});
DOCX.tcat=(id,n)=>/^(stay|dtn)/.test(id)?"🏨":id==="fly"?"✈️":/租車|駕駛|Parka|入油/.test(n)?"🚗":/保險/.test(n)?"🛡️":/app|eSIM|地圖|數據/i.test(n)?"📱":/餐廳|溫室|食|Friðheimar|Hjá|Hlaðan|Pakkhús/.test(n)?"🍽️":/溫泉|Lagoon/.test(n)?"♨️":"🎟️";
DOCX.taskMark=()=>{document.querySelectorAll("#bookp li[data-tid]").forEach(li=>{const n0=li.querySelector(".bkn");if(n0&&!li.querySelector(".tkcat"))n0.insertAdjacentHTML("beforebegin",`<i class="tkcat noen" aria-hidden="true">${DOCX.tcat(li.dataset.tid,n0.textContent)}</i>`)});
  document.querySelectorAll("#bookp li[data-tid]").forEach(li=>{const n=li.querySelector(".bkn");if(!n||li.querySelector(".docb"))return;const ds=DOCX.forTask(n.textContent.trim());if(ds.length)n.insertAdjacentHTML("afterend",DOCX.clip(ds,"inl"))})};
renderGuide=(f=>function(){const r=f.apply(this,arguments);try{DOCX.taskMark()}catch(e){ERR("後處理 DOCX.taskMark",e)}return r})(renderGuide);
DOCX.prep=()=>{const box=$("prep-docs");if(!box)return;try{DOCX.taskMark()}catch(e){}
  /* 票券已經跟住對應任務顯示（📎）；配對不到任務的先在這裡列出 */
  const left=DOCX.all().filter(x=>!x.tk);if(!left.length){box.innerHTML="";return}
  box.innerHTML=`<details class="tcard pdocs"${DOCX.popen?" open":""}><summary class="noen"><b>🎫 票券及文件</b><span class="pdn">${left.length} 張</span></summary>${left.map(DOCX.item).join("")}</details>`;
  box.querySelector("details").addEventListener("toggle",e=>{DOCX.popen=e.target.open});
  box.querySelectorAll("[data-dm]").forEach(b=>b.onclick=()=>{DOCX.mode=b.dataset.dm;DOCX.prep()})};
renderPrep=(f=>function(){const r=f.apply(this,arguments);try{DOCX.prep()}catch(e){ERR("後處理 DOCX.prep",e)}return r})(renderPrep);
/* ===== 私人文件本機化：階段 3 下載、儲存、狀態（只限 owner；網址帶過 #docdl 先開啟，#docdl-off 關閉；階段 5 先全面開放） =====
   檔案經 Apps Script gfile 傳回（base64），存入 IndexedDB「iceland-docs」，唔放 Service Worker 快取。key＝「文件id:序號」。 */
const DL={busy:new Set(),fail:{},have:{},msg:{},prog:"",
  on:(()=>{try{if(location.hash==="#docdl")localStorage.setItem("iceland-docdl","1");if(location.hash==="#docdl-off")localStorage.removeItem("iceland-docdl");return OWNER&&localStorage.getItem("iceland-docdl")==="1"}catch(e){return false}})(),
  fm:()=>{try{return JSON.parse(localStorage.getItem("iceland-fm")||"{}")||{}}catch(e){return {}}},
  db:null,
  open(){return DL.db||(DL.db=new Promise((ok,no)=>{const q=indexedDB.open("iceland-docs",1);q.onupgradeneeded=()=>{const d=q.result;if(!d.objectStoreNames.contains("files"))d.createObjectStore("files",{keyPath:"k"});if(!d.objectStoreNames.contains("meta"))d.createObjectStore("meta")};q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();DL.db=null};ok(d)};q.onerror=()=>no(q.error)}))},
  tx(st,mode,fn){return DL.open().then(d=>new Promise((ok,no)=>{const t=d.transaction(st,mode),s=t.objectStore(st),r=fn(s);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)}))},
  get:k=>DL.tx("files","readonly",s=>s.get(k)),
  put:o=>DL.tx("files","readwrite",s=>s.put(o)),
  list:()=>DL.tx("files","readonly",s=>s.getAll()),
  del:k=>DL.tx("files","readwrite",s=>s.delete(k)),
  /* 本機已有：只記資料，唔記內容 */
  /* 權限被撤回：伺服器清單（iceland-fm）冇嘅 key 就由本機刪走（未收過清單就唔郁） */
  load(){return DL.list().then(async xs=>{DL.have={};const raw=localStorage.getItem("iceland-fm"),fm=DL.fm();for(const x of (xs||[])){if(raw&&!fm[x.k]){try{await DL.del(x.k)}catch(e){}continue}DL.have[x.k]={size:x.size,mt:x.mt,at:x.at,mime:x.mime,n:x.n}}DL.paint()}).catch(e=>ERR("本機文件讀取",e))},
  used:()=>Object.values(DL.have).reduce((a,h)=>a+(h.size||0),0),
  /* 同一個檔（例如去程回程同一張電子機票）：名、大小、修改時間、類型都一樣就當同一個，唔使再下載 */
  sig:x=>x&&x.size&&x.mt?[x.n,x.size,x.mt,x.mime].join("|"):"",
  async rm(k){try{await DL.del(k)}catch(e){ERR("本機文件刪除",e)}delete DL.have[k];delete DL.fail[k];DL.paint()},
  rmAll(){if(!confirm("清除呢部機所有已下載嘅文件？之後要有網絡先可以再下載。"))return;docClear();DL.db=null;DL.have={};DL.fail={};DL.paint()},
  sz:n=>n>=1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB",
  dt:s=>{try{const d=new Date(s);return (d.getMonth()+1)+"/"+d.getDate()}catch(e){return ""}},
  why:{space:"手機空間不足",deny:"冇權限",big:"檔案太大（上限 15 MB）",gone:"檔案已不存在",sess:"登入已失效",fail:"伺服器出錯",net:"網絡中斷或逾時",bad:"檔案不完整",save:"儲存失敗"},
  /* 狀態：未下載／下載中／已下載（大小・日期）／有新版／失敗（原因） */
  st(k){const f=DL.fm()[k],h=DL.have[k];if(DL.busy.has(k))return ["下載中",""];if(DL.msg[k]&&!h)return [DL.msg[k],"下載"];if(DL.fail[k])return ["失敗（"+(DL.why[DL.fail[k]]||DL.fail[k])+"）","重試"];
    if(f&&f.gone)return h?["已下載（Drive 已冇呢個檔）",""]:["檔案已不存在",""];
    if(!h)return ["未下載","下載"];if(f&&f.mt&&h.mt&&f.mt>h.mt)return ["有新版","更新"];return ["已下載（"+DL.sz(h.size)+"・"+DL.dt(h.mt)+"）","更新"]},
  keys(){const fm=DL.fm(),ok=new Set(DOCX.all().flatMap(x=>(x.files||[]).map((_,i)=>x.id+":"+i)));return Object.keys(fm).filter(k=>ok.has(k)&&!fm[k].gone)},
  /* 下載一個：完整收到、解碼成功、大小一致先覆蓋；任何錯誤都唔會刪舊檔 */
  async fetch1(k){if(DL.busy.has(k))return;DL.busy.add(k);delete DL.fail[k];DL.paint();
    try{const fm=DL.fm(),f=fm[k],sg=DL.sig(f),twin=sg&&Object.keys(DL.have).find(x=>x!==k&&DL.sig(fm[x])===sg&&DL.have[x].mt===f.mt);
      if(twin){const o=await DL.get(twin);if(o&&o.blob){await DL.put({...o,k,at:new Date().toISOString()});DL.have[k]={...DL.have[twin]};delete DL.msg[k];return}}
      if(f&&f.size&&navigator.storage&&navigator.storage.estimate){try{const e=await navigator.storage.estimate();if(e.quota&&e.quota-(e.usage||0)<f.size*2)throw "space"}catch(e){if(e==="space")throw e}}
      const sk=localStorage.getItem("iceland-gsk");if(!sk)throw "sess";
      const ac=new AbortController(),to=setTimeout(()=>ac.abort(),60000);let j;
      try{const r=await fetch(CONTENT_URL,{method:"POST",body:JSON.stringify({op:"gfile",sk,k}),signal:ac.signal});j=await r.json()}catch(e){throw "net"}finally{clearTimeout(to)}
      if(!j||!j.ok)throw (j&&j.err)||"fail";
      let by;try{const s=atob(j.b64);by=new Uint8Array(s.length);for(let i=0;i<s.length;i++)by[i]=s.charCodeAt(i)}catch(e){throw "bad"}
      if(by.length!==j.size)throw "bad";
      try{await DL.put({k,blob:new Blob([by],{type:j.mime||"application/pdf"}),n:j.n,mime:j.mime,size:j.size,mt:j.mt,at:new Date().toISOString()})}catch(e){ERR("本機文件儲存",e);throw "save"}
      DL.have[k]={size:j.size,mt:j.mt,at:new Date().toISOString(),mime:j.mime,n:j.n};delete DL.msg[k];
      if(!DL.asked){DL.asked=1;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
    }catch(e){DL.fail[k]=typeof e==="string"?e:"fail"}finally{DL.busy.delete(k);DL.paint()}},
  /* 全部下載：逐個依次，唔會同時發出；只下載未下載、有新版或者失敗嘅 */
  async all(){if(DL.running)return;DL.running=1;try{const ks=DL.keys().filter(k=>{const t=DL.st(k)[1];return t==="下載"||t==="更新"&&DL.st(k)[0]==="有新版"||t==="重試"});
    for(let i=0;i<ks.length;i++){DL.prog=(i+1)+"/"+ks.length;await DL.fetch1(ks[i])}}finally{DL.running=0;DL.prog="";DL.paint()}},
  /* 開啟本機檔案：網站內全螢幕（階段 1 揀咗 A） */
  async view(k){let o;try{o=await DL.get(k)}catch(e){ERR("本機文件開啟",e)}if(!o||!o.blob)return;const u=URL.createObjectURL(o.blob),f=document.createElement("dialog");f.className="docdlg";
    f.style.cssText="box-sizing:border-box;width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;padding:0 !important;border-radius:0 !important;background:var(--card) !important;display:flex;flex-direction:column";
    f.innerHTML=`<div class="dtop"><b>${DOCX.esc(o.n||"文件")}</b><button type="button" class="docx" aria-label="關閉">×</button></div><iframe title="${DOCX.esc(o.n||"文件")}" src="${u}" style="flex:1;width:100%;border:0"></iframe>`;
    f.querySelector(".docx").onclick=()=>f.close();f.addEventListener("close",()=>{URL.revokeObjectURL(u);f.remove()});document.body.appendChild(f);f.showModal()},
  /* 喺文件彈出框加本機狀態 */
  deco(ids){const dl=$("docDlg");if(!dl||!dl.open)return;dl.dataset.dlids=ids.join(",");const E=DOCX.esc,fm=DL.fm();
    dl.querySelectorAll(".dlbox").forEach(n=>n.remove());
    const ks=DL.keys(),done=ks.filter(k=>DL.have[k]).length;
    const used=DL.used();
    dl.querySelector(".dtop").insertAdjacentHTML("afterend",`<section class="dsec dlbox"><dl class="ddl"><div><dt>本機文件</dt><dd>已下載 ${done}／${ks.length}${used?"・"+DL.sz(used):""}${DL.prog?"・下載中 "+DL.prog:""} <button type="button" class="dcp" data-dlall="1"${DL.running?" disabled":""}>全部下載</button>${used?` <button type="button" class="dcp" data-dlrmall="1">清除全部</button>`:""}</dd></div><div><dt>手機空間</dt><dd class="dlspace">—</dd></div></dl></section>`);
    try{navigator.storage.estimate().then(e=>{const n=dl.querySelector(".dlspace");if(n&&e&&e.quota)n.textContent="可用約 "+DL.sz(Math.max(0,e.quota-(e.usage||0)))}).catch(()=>{})}catch(e){}
    DOCX.all().filter(x=>ids.includes(x.id)).forEach((x,xi)=>{const sec=dl.querySelectorAll("section.dsec:not(.dlbox)")[xi];if(!sec||!(x.files||[]).length)return;
      /* Drive 連結掣：記低對應 key，撳嗰陣優先開本機 */
      const as=[...sec.querySelectorAll("a.dfile")];x.files.map((f,i)=>[f,i]).filter(([f])=>/^https:\/\/drive\.google\.com\//.test(f[1])).forEach(([,i],j)=>{if(as[j])as[j].dataset.dlk=x.id+":"+i});
      const hint=sec.querySelector(".dfhint");if(hint)hint.textContent="已下載嘅文件喺網站內開，冇網絡都睇到；未下載就要有網絡，經 Google Drive 開。";
      const rows=x.files.map(([n],i)=>{const k=x.id+":"+i;if(!fm[k])return "";const [s,b]=DL.st(k);return `<div><dt>${E(n)}</dt><dd>${E(s)}${DL.have[k]?` <button type="button" class="dcp" data-dlview="${E(k)}">開啟</button>`:""}${b?` <button type="button" class="dcp" data-dlget="${E(k)}"${DL.busy.has(k)?" disabled":""}>${b}</button>`:""}${DL.have[k]&&!DL.busy.has(k)?` <button type="button" class="dcp" data-dlrm="${E(k)}">刪除</button>`:""}</dd></div>`}).join("");
      if(rows)sec.insertAdjacentHTML("beforeend",`<dl class="ddl dlbox">${rows}</dl>`)})},
  paint(){const dl=$("docDlg");if(dl&&dl.open&&dl.dataset.dlids)DL.deco(dl.dataset.dlids.split(","))}};
if(DL.on){DL.load();
  DOCX.open=(f=>function(ids){f.apply(this,arguments);try{DL.deco(ids)}catch(e){ERR("本機文件狀態",e)}})(DOCX.open);
  document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-dlget],[data-dlall],[data-dlview],[data-dlrm],[data-dlrmall],a[data-dlk]");if(!t||!t.closest("#docDlg"))return;e.stopPropagation();
    /* 開啟次序：本機有就開本機 → 冇就有網絡時開 Drive → 再唔得就提示 */
    if(t.dataset.dlk){const k=t.dataset.dlk;if(DL.have[k]){e.preventDefault();DL.view(k)}else if(navigator.onLine===false){e.preventDefault();DL.msg[k]="未下載，需要網絡";DL.paint()}return}
    if(t.dataset.dlget)DL.fetch1(t.dataset.dlget);else if(t.dataset.dlview)DL.view(t.dataset.dlview);else if(t.dataset.dlrm)DL.rm(t.dataset.dlrm);else if(t.dataset.dlrmall)DL.rmAll();else DL.all()},true)}
/* 冰島日期（Atlantic/Reykjavik）→ 當日 00:00 UTC 毫秒 */
const isDay=t=>{try{return Date.parse(new Intl.DateTimeFormat("en-CA",{timeZone:"Atlantic/Reykjavik",year:"numeric",month:"2-digit",day:"2-digit"}).format(t))}catch(e){const d=new Date(t);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())}};
/* 冰島時間（上午 04:55:00），每秒更新 */
/* 今日頁（出發前）：每日一張圖＋2–3 個重點，左右滑；撳卡片去當日時間表 */
function DAYCARDS(){return days.filter(x=>x.d>=1).map(r=>{let day;try{day=R(r)}catch(e){ERR("每日重點 D"+r.d,e);day=r}const ks=[...new Set((day.legs||[]).filter(l=>!l.c2).flatMap(l=>[l.a,l.b]))].filter(k=>pts[k]&&pts[k][3]!=="stay"),ns=ks.map(k=>{const n=String(pts[k][0]).replace(/（.*?）/g,"").trim();const z=n.split(/\s+/).filter(w=>!/^[A-Za-zÀ-ÿÞþÐðÆæ’'.\-]+$/.test(w)).join(" ");return (z.match(/[\u4e00-\u9fff]/g)||[]).length>2?z:n}).filter((v,i,a)=>v&&a.indexOf(v)===i).slice(0,3);
  return `<button type="button" class="ovdcard" data-dc="${r.d}"><span class="ovdi" style="background-image:url(img/d${r.d}.jpg)"></span><span class="ovdt"><small>DAY ${String(r.d).padStart(2,"0")} · ${r.date||""}</small>${r.theme?`<b>${esc(r.theme)}</b>`:""}<span>${ns.map(esc).join(" · ")}</span></span></button>`}).join("")}
function ISCLK(){const t=new Date(nowIS()),H=t.getUTCHours(),p=n=>String(n).padStart(2,"0");return `${p(H)}:${p(t.getUTCMinutes())}:${p(t.getUTCSeconds())}`}
setInterval(()=>{const el=document.querySelectorAll("[data-istime]");if(el.length){const h=ISCLK();el.forEach(e=>e.innerHTML=h)}},1000);
function bpassHTML(){const now=nowIS(),t=new Date(now),H=t.getUTCHours(),hh=`<small>${H<12?"上午":"下午"}</small>${H%12||12}`,mm=String(t.getUTCMinutes()).padStart(2,"0");
  /* 倒數卡（F 款）：路線進度條；出發前＝準備進度，旅程中＝第幾日；階段按冰島日期 */
  const S=Date.UTC(2026,8,12),T0=Date.UTC(2027,8,12),T1=Date.UTC(2027,8,23),N=Math.round((T1-T0)/864e5)+1,td=isDay(now),
    st=td<T0?0:td===T0?1:td<T1?2:td===T1?3:4,dx=Math.round((td-T0)/864e5)+1,
    big=[`<em class="fcn">${Math.round((T0-td)/864e5)}</em><small class="fcu">日後出發</small>`,"冰島之旅正式開始！",`冰島之旅第 ${dx}\u00a0日`,"冰島之旅最後一日","冰島之旅圓滿結束 ✨"][st],
    p=st===0?Math.max(0,Math.min(100,(now-S)/(T0-S)*100)):st===4?100:dx/N*100,
    lab=st===0?["今日","出發 🇮🇸"]:st===4?["9月12日","9月23日"]:[st===3?`第 ${dx} / ${N} 日`:`還有 ${Math.round((T1-td)/864e5)} 日`,"9月23日"];
  return `<section class="fcd noen" aria-label="倒數"><div class="fcph" aria-hidden="true"></div><div class="fct"><b>${big}</b><span>9.12 — 9.23</span></div><div class="fcb"><i style="width:${p}%"></i>${st>=1&&st<=3?`<u class="car" style="left:${p}%">🚙</u>`:`<u style="left:${p}%">✈️</u>`}</div><div class="fcr"><span>${lab[0]}</span><span>${lab[1]}</span></div><div class="fcr fci"><small>冰島當地時間</small><em class="fctm" data-istime>${ISCLK()}</em></div></section>`}
/* 冰島午夜自動更新倒數卡（唔使重新載入）；返回分頁時亦更新 */
{const re=()=>document.querySelectorAll("section.fcd").forEach(el=>{try{el.outerHTML=bpassHTML()}catch(e){}});
 const tick=()=>{const n=new Date();let ms;try{const f=new Intl.DateTimeFormat("en-GB",{timeZone:"Atlantic/Reykjavik",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(n),g=k=>+f.find(x=>x.type===k).value;ms=(86400-(g("hour")*3600+g("minute")*60+g("second")))*1000-n.getMilliseconds()+500}catch(e){ms=864e5-(n%864e5)+500}
   setTimeout(()=>{re();tick()},Math.max(1000,ms))};tick();
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)re()})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-docs]");if(!b)return;e.preventDefault();e.stopPropagation();DOCX.open(b.dataset.docs.split(","))},true);
const SPTOP={
 head(top){if(!top)return;top.querySelectorAll(":scope>.sph").forEach(x=>x.remove());const d=top.querySelector(":scope>.drvdet"),n=[...top.children].find(x=>!x.classList.contains("drvdet"));
  if(!d&&!n){top.hidden=true;return}top.hidden=false;if(d)top.prepend(d);if(n)n.insertAdjacentHTML("beforebegin",`<div class="sph sph2">注意事項</div>`)},
 /* 把車程資料放入目的地「詳情」最頂；成功就 true */
 put(row,html){if(!row)return false;let spd=row.querySelector("details.dsx .spd");
  if(!spd){/* 目的地本身冇詳情：開一個新「詳情」，格式一樣 */const host=row.querySelector(".tl-card")||row;if(!row.querySelector(".tl-n")&&!row.querySelector(".tl-h"))return false;
   host.insertAdjacentHTML("beforeend",`<details class="dsx"><summary class="dsm" title="詳情"><span class="vh">詳情</span></summary><div class="spd" data-ord="1"></div></details>`);spd=host.querySelector(":scope>details.dsx .spd");row.classList.add("hasd")}let top=spd.querySelector(":scope>.sptop");if(!top){top=document.createElement("div");top.className="sptop";spd.prepend(top)}
  top.querySelectorAll(":scope>.drvdet").forEach(x=>x.remove());top.insertAdjacentHTML("afterbegin",html);SPTOP.head(top);row.classList.remove("noexp");return true}};
try{const _all=TIDY.all;TIDY.all=function(r){_all.call(TIDY,r);try{DOCX.mark(r)}catch(e){ERR("後處理 DOCX.mark",e)}}}catch(e){ERR("後處理接駁",e)}
/* ===== 車程：導航時間 ↔ 行程預算（同一條路段緩衝公式；只改顯示，不改行程時間）＋溫泉少於 2 小時提示 ===== */
const DRV={on:REAL&&drv==="buf",
  HOT:/Lagoon|溫泉|Nature Baths|GeoSea|泳池|Sundhöllin|Laugardalslaug|Nauthólsvík|地熱海灘|Vök|Hrunalaug|Seljavallalaug/i,
  NOHOT:/泊車、報到|只可以看|不可以浸|浸腳|出發去|開車|開去|回住處|^午餐|^晚餐|^早餐/,
  pm(s){const m=String(s).match(/約\s?(?:(\d+)\s?(?:個)?小時)?\s?(?:(\d+)\s?分(?:鐘)?)?/);if(!m||(!m[1]&&!m[2]))return null;return (+m[1]||0)*60+(+m[2]||0)},
  fm(x){const h=Math.floor(x/60),m=x%60;return h?`${h} 小時${m?` ${m} 分鐘`:""}`:`${m} 分鐘`},
  /* 緩衝：短途／市區（20 分鐘或以下）＋25%（最少 5 分鐘）＋泊車 5 分鐘；公路＋10%＋泊車 5 分鐘；山路／山口再加 10 分鐘；碎石路段再加 10 分鐘；最後進位到 5 分鐘 */
  kind:(k,txt,m)=>BUFK.kind(k,txt,m),buf:(m,t)=>BUFK.buf(m,t),
  why(t){return [t.c?"市區／短途：塞車、搵車位":"公路：慢車、修路、停車影相",t.mt?"山路／山口：彎多、霧":"",t.g?"碎石路段：要慢駛":""].filter(Boolean).join("；")},
  tm(s){const m=String(s).match(/(\d{1,2}):(\d{2})/g);return m?m.map(x=>{const [h,mi]=x.split(":").map(Number);return h*60+mi}):[]},
  wrap(el,k,txt,car){if(!el||el.dataset.dtw)return null;el.dataset.dtw=1;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,hit=null;
    while(n=w.nextNode()){if(n.parentElement.closest(".drvpill,.dtm,.alrt"))continue;const re=car?/(車程)約\s?(?:\d+\s?(?:個)?小時)?\s?(?:\d+\s?分(?:鐘)?)?/:/(車程)?約\s?(?:\d+\s?(?:個)?小時)?\s?(?:\d+\s?分(?:鐘)?)?/;const m=n.textContent.match(re);if(!m||!/\d/.test(m[0]))continue;   /* car：只包「車程約」，唔好包到「停留約」（停留時間唔加車程緩衝） */
      const mm=this.pm(m[0]);if(!mm)continue;const t=this.kind(k,txt,mm),b=this.buf(mm,t);const sp=document.createElement("span");sp.className="dtm";sp.dataset.m=mm;sp.dataset.b=b;sp.dataset.pre=m[1]||"";sp.title="行程預算緩衝："+this.why(t);
      const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);r.surroundContents(sp);hit=sp;break}
    return hit},
  show(root){(root||document).querySelectorAll(".drvdur").forEach(x=>{x.textContent=" · "+this.fm(this.on?+x.dataset.b:+x.dataset.m)});(root||document).querySelectorAll(".dtm").forEach(sp=>{const v=this.on?+sp.dataset.b:+sp.dataset.m;sp.textContent=this.on?`${sp.dataset.pre?"行程預算車程約 ":"行程預算約 "}${this.fm(v)}`:`${sp.dataset.pre}約 ${this.fm(v)}`;sp.classList.toggle("bufd",this.on)});
    (root||document).querySelectorAll("[data-drvbuf]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.drvbuf==="1")===this.on)));
    (root||document).querySelectorAll(".rushA").forEach(x=>x.hidden=!this.on)},
  apply(root){if(!(DT||REAL)||!root)return;root.querySelectorAll(".sched.rich").forEach(sc=>{if(sc.dataset.drv)return;sc.dataset.drv=1;
    const kids=[...sc.children],late=[],hot=[];let last=null;
    kids.forEach((el,ix)=>{if(el.classList.contains("t")){const ts=this.tm(el.textContent);if(ts.length)last=ts[0];return}
      if(!el.classList.contains("a"))return;const tEl=el.previousElementSibling&&el.previousElementSibling.classList.contains("t")?el.previousElementSibling:null,ts=tEl?this.tm(tEl.textContent):[];
      const txt=el.textContent,k=el.dataset.to||el.dataset.sk||"";
      /* 溫泉：少於 2 小時就標出 */
      const nm=(el.querySelector(".tl-n")||el).textContent;if(this.HOT.test(nm)&&!this.NOHOT.test(nm)&&ts.length>=2){const du=(ts[1]-ts[0]+1440)%1440;if(du<120){hot.push(nm.trim());const h=el.querySelector(".tl-h")||el;h.insertAdjacentHTML("beforeend",`<span class="alrt hotA noen" title="溫泉最少預 2 小時（換衫、沖身、浸、休息）">溫泉只得 ${this.fm(du)}</span>`)}}
      /* 開車：出發行、自動開車行、早上出發細字 */
      const box=el.classList.contains("drv")?el.querySelector(".drvgo")||el:el.querySelector(".depline .depm");
      /* 同一段路：出發行同到達行要用同一個路段資料（出發行文字＋到達行文字、到達站），兩邊數字先一致 */
      const nA=(()=>{for(let j=ix+1;j<kids.length;j++)if(kids[j].classList.contains("a"))return kids[j];return null})(),pA=(()=>{for(let j=ix-1;j>=0;j--)if(kids[j].classList.contains("a"))return kids[j];return null})();
      const kTo=nA?(nA.dataset.sk||el.dataset.to||k):(el.dataset.to||k),txOut=txt+" "+(nA?nA.textContent:""),txIn=(pA?pA.textContent:"")+" "+txt;
      const sp=box?this.wrap(box,el.dataset.to||kTo,txOut):null;el.querySelectorAll(".tl-m").forEach(m=>{if(/車程約/.test(m.textContent))this.wrap(m,el.dataset.sk||k,txIn,1)});
      if(!sp)return;let dep=null;const dt=el.querySelector(".drvt");if(dt){const x=this.tm(dt.textContent);if(x.length)dep=x[0]}
      if(dep==null)dep=ts.length?ts[ts.length>1&&!el.classList.contains("drv")&&!box.closest(".depline")?1:0]:last;if(dep==null)return;
      let nxt=null;for(let j=ix+1;j<kids.length;j++){if(kids[j].classList.contains("t")){const x=this.tm(kids[j].textContent);if(x.length){nxt=x[0];break}}}
      if(nxt==null)return;const gap=(nxt-dep+1440)%1440,b=+sp.dataset.b,m=+sp.dataset.m;
      if(b-gap>=15&&gap>=m-5){const over=b-gap;late.push(over);sp.insertAdjacentHTML("afterend",`<span class="alrt rushA noen" title="按行程預算車程計，同下一項之間緩衝唔夠">時間偏緊 ${this.fm(over)}</span>`)}});
    const mx=late.length?Math.max(...late):0,rushed=mx>=30||late.length>=3;
    const warn=[late.length?`按行程預算：${late.length} 段時間偏緊，最多差 ${this.fm(mx)}`:"",hot.length?`溫泉少於 2 小時：${hot.join("、")}`:""].filter(Boolean).join("；");
    const art=sc.closest("article.day"),dd=art?+art.dataset.d:NaN,x=(window.TRIP.DLY||{})[dd],E=DOCX.esc;
    const wl=warn?`<p class="dwarn2">${E(warn)}</p>`:"";   /* 「時間偏緊／溫泉」提示同延誤點算合併 */
    const dly=x?`<div class="dlyx dlyp noen" hidden><div class="dlyh"><b>⏱ 延誤應變</b><button type="button" class="mini" data-dlyclose="1">收起</button></div>${wl}<p><b>必去：</b>${x.m.map(E).join("、")}</p><p><b>可彈性：</b>${x.o.map(E).join("、")}</p><ol>${x.s.map(v=>`<li>${E(v)}</li>`).join("")}</ol><p><b>到達：</b>${E(x.i)}</p><p class="dlyn">只係建議，行程同活動時間唔會自動改。</p></div>`:"";
    const seg=`<span class="drvseg" title="導航時間：Google Maps 原始預計行車時間；行程預算：按當日行程鬆緊、景點數量同活動安排加入緩衝後嘅規劃車程"><span class="dsl">車程</span><span class="seg"><button type="button" data-drvbuf="0" title="Google Maps 原始預計行車時間">導航時間</button><button type="button" data-drvbuf="1" title="按當日行程鬆緊、景點數量同活動安排加入緩衝後嘅規劃車程">行程預算</button></span></span>`;
    /* 「導航時間｜行程預算」切換同提示預設收埋喺「車程詳情」 */
    /* 「延誤應變」入口放喺每日標題「⋯」選單；內容預設收埋，撳先喺出發格下面打開 */
    const panel=dly||(warn?`<div class="dlyx dlyp noen" hidden><div class="dlyh"><b>⏱ 延誤應變</b><button type="button" class="mini" data-dlyclose="1">收起</button></div>${wl}</div>`:"");
    const host=art?art.querySelector(":scope>.golin.g1,:scope>.tnxrow .golin.g1"):null,hostA=host&&(host.closest(".tnxrow")||host);
    if(host){host.classList.add("drvc");const lt=host.querySelector("b.late");if(lt)lt.title="最遲出發只係提醒，唔會自動改行程"}
    if(panel){(hostA||sc).insertAdjacentHTML(host?"afterend":"beforebegin",panel);const mm=art&&art.querySelector(".dmm");if(mm&&!mm.querySelector("[data-dlyopen]")){const bt=`<button type="button" data-dlyopen="1">⏱️ 延誤應變${warn?"<small class=\"dlydot\">時間偏緊</small>":""}</button>`,sg=mm.querySelector(".dmseg");sg?sg.insertAdjacentHTML("beforebegin",bt):mm.insertAdjacentHTML("beforeend",bt)}}});
    this.show(root)}};
/* 車程資訊預設收起：出發行只顯示「出發時間 → 目的地」，撳「車程詳情」先見導航時間同預留行車時間（行程預算）；資料同計算唔變 */
const DRVF={
  car:a=>((a.dataset.raw||a.textContent).match(/第[一二]部車/)||[""])[0],
  destEl(a,kids,ix){const c=this.car(a);for(let j=ix+1;j<kids.length;j++){const x=kids[j];if(!x.classList.contains("a"))continue;const cx=this.car(x);if(c&&cx&&cx!==c)continue;if(x.querySelector(".tl-n"))return x}return null},
  dest(a,kids,ix){const c=this.car(a);for(let j=ix+1;j<kids.length;j++){const x=kids[j];if(!x.classList.contains("a"))continue;const cx=this.car(x);if(c&&cx&&cx!==c)continue;   /* 分車：跳過另一部車嘅行 */
      if(x.dataset.sk&&x.dataset.sk===a.dataset.to&&pts[x.dataset.sk]){const t0=String(pts[x.dataset.sk][0]).split(/[（(・]/)[0].trim();if(t0)return t0}
      const n=x.querySelector(".tl-n");if(n){let s0=n.textContent.replace(/^[\s\d]+/,"");if(/^[早午晚]餐[：:]/.test(s0))s0=s0.replace(/^[早午晚]餐[：:]\s*/,"")+" 食飯";const t=s0.split(/[（(：:]/)[0].trim();if(t)return t}}const k=a.dataset.to;return k&&pts[k]?String(pts[k][0]).split(/[（(・]/)[0].trim():""},
  fold(root){root.querySelectorAll(".sched.rich").forEach(sc=>{const kids=[...sc.children];const pd={};kids.forEach((a,ix)=>{if(!a.classList.contains("a")||a.dataset.fold)return;a.dataset.fold=1;const cr=this.car(a)||"*",hadDrv=!!(pd[cr]||(cr!=="*"&&pd["*"]));pd[cr]=false;if(cr==="*")Object.keys(pd).forEach(k=>pd[k]=false);let prevDrv=false;
    let host=null,sp=null,notes="",al=null,txt="";const dest=this.dest(a,kids,ix);
    /* 分車：行內文字有「第一部車／第二部車」就喺標題加小標籤 */
    {const cm=(a.dataset.raw||a.textContent).match(/第[一二]部車/),h=a.querySelector(".tl-h");if(cm&&h&&!h.querySelector(".carchip"))h.insertAdjacentHTML("beforeend",`<span class="carchip noen">${cm[0]}</span>`)}
    const dm=a.querySelector(".depline .depm");
    if(dm){host=dm.closest(".depline");sp=dm.querySelector(".dtm");al=dm.querySelector(".alrt");txt=dm.textContent;
      notes=[...dm.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join("").replace(/^\s*約\s?[\d小時分鐘 ]+/,"").replace(/^\s*[·・]\s*/,"").trim();
      const ic=dm.querySelector("svg");dm.innerHTML="";if(ic)dm.appendChild(ic);const c2=((txt.match(/第[一二]部車/)||[""])[0]+" ").trimStart();dm.insertAdjacentHTML("beforeend",`<span class="dgo">${c2}${dest?"前往 "+DOCX.esc(dest):"出發"}</span>`)}
    else if(a.classList.contains("drv")){const g=a.querySelector("a.drvgo");if(g){host=g;sp=g.querySelector(".dtm");txt=g.textContent;const t=g.querySelector(".drvt");
        [...g.childNodes].forEach(n=>{if(n.nodeType===3){notes+=n.textContent;n.remove()}});notes=notes.replace(/^\s*約\s?[\d小時分鐘 ]+/,"").replace(/^\s*[·・]\s*/,"").trim();
        if(sp)sp.remove();g.querySelectorAll(".alrt").forEach(x=>{al=al||x;x.remove()});if(t)t.textContent=(((txt+notes).match(/第[一二]部車/)||[""])[0]+" ").trimStart()+t.textContent.replace(/\s*·\s*$/,"")+(dest?` → ${dest}`:"")}}
    if(host&&sp&&sp.dataset.m&&!host.querySelector(".drvdur")){const tg=host.querySelector(".drvt")||host.querySelector(".dgo");if(tg){const f=tg.firstChild;if(f&&f.nodeType===3)f.textContent=f.textContent.replace(/ → .*$/,"").replace(/前往 .*$/,"出發")}   /* 有車程就唔重複目的地 */
      if(tg)tg.insertAdjacentHTML("beforeend",`<small class="drvdur" data-m="${sp.dataset.m}" data-b="${sp.dataset.b||sp.dataset.m}"> · ${DRV.fm(DRV.on?+(sp.dataset.b||sp.dataset.m):+sp.dataset.m)}</small>`)}
    const isDep=!!host;a.querySelectorAll(".tl-m").forEach(m=>{if(!/車程約/.test(m.textContent))return;const s2=m.querySelector(".dtm");if(!sp&&s2)sp=s2;if(!txt)txt=(m.textContent.match(/車程約[^·]*/)||[""])[0];
      if(s2){const pv=s2.previousSibling;if(pv&&pv.nodeType===3)pv.textContent=pv.textContent.replace(/\s*·\s*$/,"");s2.remove()}else m.textContent=m.textContent.replace(/\s*·?\s*車程約[^·]*/,"");
      m.querySelectorAll(".alrt.rushA").forEach(x=>{al=al||x;x.remove()});if(!m.textContent.trim())m.remove();if(!host)host=a.querySelector(".tl-h")});
    if(isDep){prevDrv=true;pd[cr]=true}if(!isDep&&hadDrv)return;   /* 上一行已經有出發／開車行：到達行唔再重複 */
    if(!host||(!sp&&!/約/.test(txt)))return;
    const E=DOCX.esc,fm=DRV.fm.bind(DRV),L=[];let v="",vt="";
    if(sp&&(DT||REAL)){v=`約 ${fm(+sp.dataset.m)}${+sp.dataset.b>+sp.dataset.m?`（預留 ${fm(+sp.dataset.b)}）`:""}`;vt=sp.title||"";L.push(`<li title="${E(vt)}"><span>車程</span><b>${v}</b></li>`)}
    else{const m=String(txt).match(/約\s?\d+(?:\.\d+)?(?:\s?[–-]\s?\d+(?:\.\d+)?)?\s?(?:(?:個)?小時(?:\s?\d+\s?分(?:鐘)?)?|分(?:鐘)?)/);if(m){v=E(m[0].trim());L.push(`<li><span>車程</span><b>${v}</b></li>`)}}
    /* 備註只係重講車程（例如「開車約 1 小時」「導航約 50 分鐘」「導航」）就唔再顯示；有路線／駕駛提示嘅保留 */
    if(v&&!String(notes).replace(/約?\s?\d+(?:\.\d+)?(?:\s?[–-]\s?\d+(?:\.\d+)?)?\s?(?:(?:個)?小時(?:\s?\d+\s?分(?:鐘)?)?|分(?:鐘)?)/g,"").replace(/開車|導航|車程|約|[\s，,·・]/g,""))notes="";
    const aw=al&&(DT||REAL)?al.outerHTML.replace(" hidden=\"\"",""):"";
    if(aw)L.push(`<li class="dw">${aw}</li>`);
    if(notes)L.push(`<li class="dn">${E(notes)}</li>`);
    if(!L.length)return;
    /* 車程詳情同「詳情」合併：有目的地詳情就放入去，用詳情同一款 dt／dd 欄位；冇先保留「車程詳情」掣 */
    const tgt=isDep?this.destEl(a,kids,ix):a;if(SPTOP.put(tgt,`<dl class="drvdet in noen"><dt>車程</dt><dd${vt?` title="${E(vt)}"`:""}>${v}${aw}${notes?`<span class="dn">${E(notes)}</span>`:""}</dd></dl>`))return;
    host.insertAdjacentHTML("afterend",`<button type="button" class="drvtog noen" aria-expanded="false">車程詳情</button><ul class="drvdet noen" hidden>${L.join("")}</ul>`)})})}};
/* 浮動「導航」掣：畫面已經見到某一行嘅導航掣時，縮細做圖示，唔好遮住 */
/* 一按截圖行程：html-to-image（本地檔）影當日卡，出預覽：手機長按圖片儲存，或者撳「分享／儲存」 */
const loadH2C=()=>window.htmlToImage?Promise.resolve():new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="html-to-image.js?v=1.11.11";sc.onload=res;sc.onerror=()=>rej(new Error("載入截圖工具失敗"));document.head.appendChild(sc)});
/* 簡化版行程圖：直接用 canvas 寫字，所有手機都得 */
const shotDraw=art=>new Promise((res,rej)=>{try{const cs=getComputedStyle(document.documentElement),V=(k,d)=>(cs.getPropertyValue(k)||"").trim()||d;
 const bg=V("--bg","#f6f4ee"),fg=V("--fg","#1c2430"),mu=V("--muted","#5b6470"),ac=getComputedStyle(art).getPropertyValue("--dc").trim()||"#3f6f85",card=V("--card","#ffffff");
 const W=390,P=18,R=2,FF='-apple-system,"PingFang HK","Noto Sans TC","Microsoft JhengHei",sans-serif';
 const h3=art.querySelector("h3"),title=h3?h3.innerText.split("\n")[0].trim():"",sub=[...art.querySelectorAll(".viewbox")].map(v=>{const l=v.querySelector(".sl"),b=v.querySelector("button[aria-pressed=true]");return b?(l?l.textContent.trim()+"：":"")+b.textContent.trim():""}).filter(Boolean).join("　");
 const rows=[];let lastT="";const sc=art.querySelector(".sched.rich");if(!sc)throw new Error("搵唔到行程");
 [...sc.children].forEach(x=>{if(x.classList.contains("t")){lastT=(x.title||x.textContent||"").trim().match(/\d{1,2}:\d{2}/)?.[0]||"";return}if(!x.classList.contains("a"))return;
  const drv=x.classList.contains("drv");let t=lastT,tx="";
  if(drv){const dt=x.querySelector(".drvt");if(dt){const m=dt.textContent.match(/\d{1,2}:\d{2}/);if(m)t=m[0]}const g=x.querySelector(".drvgo")||x;tx="🚗 "+g.innerText.split("\n")[0].replace(/^\s*\d{1,2}:\d{2}\s*出發\s*[·→]?\s*/,"").replace(/導航|車程詳情/g,"").trim();if(!/^🚗\s*(→|前往|約)/.test(tx))tx="🚗 "+tx.replace(/^🚗\s*/,"")}
  else{const n=x.querySelector(".tl-n");tx=(n?n.textContent:x.innerText.split("\n")[0]).replace(/導航|住宿預訂 ›/g,"").replace(/^\s*\d+\s*/,"").trim();const dg=x.querySelector(".dgo");if(dg)tx+="（"+dg.textContent.trim()+"）"}
  if(tx)rows.push({t,tx,drv});lastT=""});
 const c=document.createElement("canvas"),g=c.getContext("2d"),wrap=(s,w,font)=>{g.font=font;const out=[];let line="";for(const ch of s){if(g.measureText(line+ch).width>w&&line){out.push(line);line=ch}else line+=ch}if(line)out.push(line);return out};
 const fT=`700 20px ${FF}`,fS=`500 14px ${FF}`,fR=`600 15px ${FF}`,fD=`500 13px ${FF}`,TW=52,TX=P+TW,AW=W-TX-P;let H=P+30+(sub?22:0)+12;
 const L=rows.map(r=>{const ls=wrap(r.tx,AW,r.drv?fD:fR);const h=ls.length*(r.drv?18:21)+(r.drv?8:12);H+=h;return {...r,ls,h}});H+=P+18;
 c.width=W*R;c.height=H*R;g.scale(R,R);g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=ac;g.fillRect(0,0,W,5);
 let y=P+22;g.fillStyle=fg;g.font=fT;g.textBaseline="alphabetic";g.fillText(title,P,y);if(sub){y+=22;g.fillStyle=mu;g.font=fS;g.fillText(sub,P,y)}y+=14;
 g.strokeStyle="rgba(127,127,127,.25)";g.lineWidth=1;
 L.forEach(r=>{const lh=r.drv?18:21;let yy=y+(r.drv?14:16);if(r.t){g.fillStyle=r.drv?mu:fg;g.font=r.drv?fD:`700 15px ${FF}`;g.fillText(r.t,P,yy)}
  g.fillStyle=r.drv?mu:fg;g.font=r.drv?fD:fR;r.ls.forEach(l=>{g.fillText(l,TX,yy);yy+=lh});y+=r.h;if(!r.drv){g.beginPath();g.moveTo(TX,y-4);g.lineTo(W-P,y-4);g.stroke()}});
 g.fillStyle=mu;g.font=`500 11px ${FF}`;g.fillText("Iceland 2027",P,H-P+4);
 c.toBlob(b=>b?res(b):rej(new Error("畫圖失敗")),"image/png")}catch(e){rej(e)}});
const shotView=(url,blob,name)=>{const ov=document.createElement("div");ov.className="shotov";ov.innerHTML=`<div class="shotbar"><span>長按圖片儲存</span><button type="button" data-sh="1">分享／儲存</button><button type="button" data-sh="0">關閉</button></div><img alt="${name}" src="${url}">`;document.body.appendChild(ov);
 ov.addEventListener("click",async e=>{const b=e.target.closest("[data-sh]");if(!b)return;if(b.dataset.sh==="0"){ov.remove();URL.revokeObjectURL(url);return}
  const f=new File([blob],name,{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]})}catch(_){}}else{const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()}})};
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-shot]");if(!b)return;e.preventDefault();const art=b.closest("article.day");if(!art)return;const dm=art.querySelector("details.dmore");if(dm)dm.open=false;const old=b.textContent;b.textContent="截圖中…";
 try{await loadH2C();const bg=getComputedStyle(document.body).backgroundColor||"#fff";const base={pixelRatio:Math.min(2,window.devicePixelRatio||2),backgroundColor:bg,filter:el=>!(el.matches&&(el.matches("details.dmore,.h3act,[data-shot]")||getComputedStyle(el).position==="fixed"))};
  let blob=null,err=null;try{await htmlToImage.toBlob(art,base)}catch(_){}/* iOS Safari 頭一次常漏圖，先影一次熱身 */
  try{blob=await htmlToImage.toBlob(art,base)}catch(x){err=x}
  if(!blob){try{blob=await htmlToImage.toBlob(art,{...base,skipFonts:true,pixelRatio:1})}catch(x){err=x}}
  if(!blob){try{blob=await shotDraw(art)}catch(x){err=x}}/* 手機瀏覽器影唔到（例如 iPhone 回傳空白）：改用簡化版行程圖 */
  if(!blob)throw err||new Error("冇圖");
  shotView(URL.createObjectURL(blob),blob,`iceland-D${art.dataset.d}.png`);
 }catch(err){console.error("shot",err);alert("截圖失敗："+((err&&(err.message||err.type||err.name))||err||"未知")+"\n請用手機截圖，並把這句話傳給我")}finally{b.textContent=old}});
document.addEventListener("click",e=>{const o=e.target.closest&&e.target.closest("[data-dlyopen]"),c=e.target.closest&&e.target.closest("[data-dlyclose]");if(!o&&!c)return;const art=(o||c).closest("article.day");const p=art&&art.querySelector(".dlyp");if(!p)return;e.preventDefault();
  if(o){const dm=art.querySelector("details.dmore");if(dm)dm.open=false;p.hidden=!p.hidden;if(!p.hidden)try{p.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(err){}}else p.hidden=true},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".drvtog");if(!b)return;e.preventDefault();e.stopPropagation();const d=b.nextElementSibling,o=b.getAttribute("aria-expanded")!=="true";b.setAttribute("aria-expanded",String(o));if(d)d.hidden=!o},true);
try{const _a2=TIDY.all;TIDY.all=function(r){_a2.call(TIDY,r);try{DRV.apply(r)}catch(e){ERR("後處理 DRV.apply",e)}try{DRVF.fold(r)}catch(e){ERR("後處理 DRVF.fold",e)}try{TSPLIT(r)}catch(e){ERR("後處理 TSPLIT",e)}}}catch(e){ERR("後處理接駁",e)}
/* 長景點名：括號部分拆做次標題（只改顯示，textContent 不變） */
function TSPLIT(root){(root||document).querySelectorAll(".sched.rich .tl-n:not([data-sp])").forEach(n=>{n.dataset.sp=1;if(n.textContent.length<16)return;const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let x;while((x=w.nextNode())){const i=x.textContent.search(/[（(]/);if(i>0){const r=x.splitText(i),sb=document.createElement("span");sb.className="tl-sub";r.before(sb);sb.appendChild(r);break}}})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-drvbuf]");if(!b)return;e.preventDefault();e.stopPropagation();const y0=window.scrollY;setDrv(b.dataset.drvbuf==="1"?"buf":"raw");try{window.scrollTo(0,y0)}catch(err){}},true);


const TODAY={d:null,docMode:"date",
  ids:()=>[...document.querySelectorAll("#chips button[data-d]")].map(b=>+b.dataset.d).filter(d=>days.some(x=>x.d===d)),
  start(){let t=null;try{t=todayDay()}catch(e){}const L=TODAY.ids();if(t&&L.includes(t.d))return t.d;return L.includes(1)?1:L[0]},
  dayOf(raw){let day;try{day=edPlan(raw,autoTime(recPlan(raw,R(raw))))}catch(e){ERR("今日頁有效行程 D"+(raw&&raw.d),e);try{day=R(raw)}catch(e2){day=raw}}return day},
  navUrl:k=>pts[k]?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(Q[k]?Q[k]+", Iceland":pts[k][2]+","+pts[k][1])}`:"",
  routeUrl(day){const lg=(day.legs||[]).filter(l=>!l.c2&&!l.walk&&pts[l.a]&&pts[l.b]);if(!lg.length)return "";const ks=[lg[0].a,...lg.map(l=>l.b)].filter((k,i,a)=>i===0||k!==a[i-1]);
    const s=ks.map(k=>Q[k]||pts[k][2]+","+pts[k][1]);return dir(s.length>10?[s[0],...s.slice(1,9),s[s.length-1]]:s)},
  /* 今晚住：住宿（酒店原名，不翻譯）＋地方 */
  place:{"-5":"Reykjavík 雷克雅維克","-4":"高地 Landmannalaugar → Þórsmörk",0:"Reykjavík 雷克雅維克",1:"Reykjavík 雷克雅維克",2:"Snæfellsnes 斯奈山半島",3:"Akureyri 阿克雷里",4:"Egilsstaðir 埃伊爾斯塔濟",5:"Höfn 赫本",6:"Jökulsárlón 冰河湖",7:"Jökulsárlón 冰河湖",8:"Vík 維克",9:"Hvolsvöllur 附近",10:"Reykjavík 雷克雅維克",11:"Reykjavík 雷克雅維克"},
  hotel(stay,pl){if(/待訂|未訂/.test(String(stay||"")))return "未訂";/* 先認狀態，再刪括號 */let h=String(stay||"").replace(/（[^）]*）/g,"").split(/[，,；]/)[0].trim();const lat=String(pl).replace(/[\u4e00-\u9fff].*$/,"").trim();
    if(/[A-Za-zÀ-ÿ]/.test(h)){h=h.replace(/[\u4e00-\u9fff]+/g,"").replace(/\s{2,}/g," ").trim();if(!h||h===lat)return "未訂"}else if(!/山屋/.test(h))return "未訂";return h},
  /* 每日頭格（設計 B）：路線大字、車程＋住宿、右上天氣、日照條 */
  wxIcon:c=>c==null?"":c===0?"☀️":c<=2?"🌤️":c===3?"☁️":c<=48?"🌫️":c<=67?"🌧️":c<=77?"❄️":c<=82?"🌦️":c<=86?"🌨️":"⛈️",
  headB(raw,day,ds,o){const E=DOCX.esc,lat=t=>String(t).replace(/[\u4e00-\u9fff（）()「」，、]+/g," ").replace(/\s{2,}/g," ").trim();
    const toLat=t=>{const x=lat(t);if(x)return x;const z=String(t).replace(/[（(][^）)]*[）)]/g,"").trim(),hit=ENN.find(([c])=>z.includes(c));return hit?hit[1]:z};
    const lis=ds?[...ds.querySelectorAll("ul > li > span")].map(x=>x.textContent.trim()):[];let rt=lis[0]||(o&&o.rt)||"";rt=rt.split("→").map(toLat).filter(Boolean).join(" → ");if((day.legs||[]).some(l=>l.walk)||!rt)rt=lat(TODAY.place[raw.d]||"").replace(/^\s*→\s*/,"");
    const drv=lis[1]||(o&&o.drv)||"",stay=raw.stay||"",pl=TODAY.place[raw.d]||"",ht=stay?TODAY.hotel(stay,pl):"",sd=DOCX.all().filter(x=>x.type==="住宿"&&x.d===raw.d);
    const k=sunKey[raw.d]||((day.legs||[]).length?day.legs[day.legs.length-1].b:null),p=pts[k];let sun="";
    const part=o&&o.part;let rs="";/* part：今日頁分拆——sum＝路線／車程／住宿；env＝天氣、日出日落（冇日照條）、極光；冇 part＝行程頁完整頭條 */
    if(p){const r=sunAt(254+raw.d,p[2],p[1],1),st=sunAt(254+raw.d,p[2],p[1],0),m=x=>+x.slice(0,2)*60+ +x.slice(3),L=m(st)-m(r);rs=`<span class="tsun noen"><span>${LIC("rise")}${r}</span><span>${LIC("set")}${st}</span></span>`;sun=part==="env"?AUR.info(raw.d,254+raw.d,p[2],p[1],p[0]):`<div class="sunlab"><span>${LIC("rise")}${r}</span><span>日照 ${Math.floor(L/60)} 小時 ${L%60} 分</span><span>${LIC("set")}${st}</span></div>${AUR.bar(254+raw.d,p[2],p[1])}${AUR.info(raw.d,254+raw.d,p[2],p[1],p[0])}`}
    const dhL=`<div class="dhL${part==="sum"?" noen":""}">${!part&&day.tag?`<div class="dhRw"><div class="dhR">${E(rt||lat(pl))}</div><span class="vtag">${E(day.tag)}</span></div>`:`<div class="dhR">${E(rt||lat(pl))}</div>`}<div class="dhS"><span>${drv?`${LIC(/徒步/.test(drv)?"walk":/巴士/.test(drv)?"bus":"car")}${E(drv)}`:LIC("walk")+"不用開車"}</span><span>${LIC("home")}${ht?E(ht):"—"}${/已訂/.test(stay)?` <em class="tok">已訂</em>`:""}${DOCX.clip(sd)}</span></div></div>`,dhW=`<div class="dhW" data-twx><b></b><span>16 日內有預報</span></div>`;
    if(part==="sum")return dhL;if(part==="env")return `<div class="dhB tenvr noen">${dhW}${rs}</div>${sun}<div class="dhA" data-taur hidden></div>`;
    return `<div class="dhB noen">${dhL}${dhW}</div>${sun}<div class="dhA" data-taur hidden></div>`},
  /* 每日資料（舊：一大格）：已經改用 headB */
  info(raw,day){const E=DOCX.esc,k=sunKey[raw.d]||((day.legs||[]).length?day.legs[day.legs.length-1].b:null),p=pts[k],stay=raw.stay||"",pl=TODAY.place[raw.d]||"",ht=stay?TODAY.hotel(stay,pl):"",sd=DOCX.all().filter(x=>x.type==="住宿"&&x.d===raw.d);
    return `<dl class="dinfo noen">${ht?`<div><dt>住宿</dt><dd>${E(ht)}${/已訂/.test(stay)?` <em class="tok">已訂</em>`:""}${DOCX.clip(sd)}</dd></div>`:""}<div><dt>天氣</dt><dd data-twx>⏳ 出發前 16 日內才有預報</dd></div>${p?`<div><dt>日出日落</dt><dd class="tnum">${sunAt(254+raw.d,p[2],p[1],1)} · <span class="tset">${sunAt(254+raw.d,p[2],p[1],0)}</span></dd></div>`:""}</dl>`},
  routeLat(raw,day){const lat=t=>String(t).replace(/[\u4e00-\u9fff（）()「」，、]+/g," ").replace(/\s{2,}/g," ").trim(),toLat=t=>{const x=lat(t);if(x)return x;const z=String(t).replace(/[（(][^）)]*[）)]/g,"").trim(),hit=ENN.find(([c])=>z.includes(c));return hit?hit[1]:z};
    if((day.legs||[]).some(l=>l.walk))return lat(TODAY.place[raw.d]||"");const L=(day.legs||[]).filter(l=>!l.c2);if(!L.length)return lat(TODAY.place[raw.d]||"");
    /* 起點／終點是住宿（酒店、農場）就寫地方名，例如 Vík → Hvolsvöllur，不寫 Mr Iceland */
    /* 起點／終點：同行程頁每日卡一樣用實際路段（routeEnds／routeNN），唔再用寫死嘅 TODAY.place */
    const [fk,tk]=routeEnds(day);if(!fk||!pts[fk])return lat(TODAY.place[raw.d]||"");const a=toLat(routeNN(fk)),b=toLat(routeNN(tk||fk));return a===b?a:`${a} → ${b}`},
  sum(day){const ks=[...new Set((day.legs||[]).filter(l=>!l.c2).flatMap(l=>[l.a,l.b]))].filter(k=>pts[k]&&pts[k][3]!=="stay");return ks.map(k=>String(pts[k][0]).replace(/（.*?）/g,"").trim()).filter((v,i,a)=>a.indexOf(v)===i).slice(0,5).join(" · ")},
  title:a=>{const t=cl(a).replace(/^\d{1,2}\/\d{1,2}(（[^）]*）)?\s*/,"");return (t.split(/[（(；]/)[0].replace(/\s*約\s*\d.*$/,"").trim()||t.slice(0,30))},
  tiles(raw,day){const E=DOCX.esc,k=sunKey[raw.d]||((day.legs||[]).length?day.legs[day.legs.length-1].b:null),p=pts[k];
    const st=STAYS.find(x=>new RegExp("（D"+raw.d+"）").test(x[0])),sd=DOCX.all().filter(x=>x.type==="住宿"&&x.d===raw.d),stay=raw.stay||(st?st[1]:"");
    const pl=TODAY.place[raw.d]||"",ht=TODAY.hotel(stay,pl);
    const stayT=stay?`<div class="tt tstay noen"><dl class="tsdl"><dt>住宿</dt><dd>${E(ht)}${/已訂/.test(stay)?` <em class="tok">已訂</em>`:""}${DOCX.clip(sd)}</dd>${sd[0]&&sd[0].ref?`<dt>編號</dt><dd>${E(sd[0].ref)}</dd>`:""}</dl></div>`:"";
    const sun=p?`<div class="tt"><div class="tk noen tkt">日出 · 日落</div><div class="tv tnum noen">${sunAt(254+raw.d,p[2],p[1],1)} · <span class="tset">${sunAt(254+raw.d,p[2],p[1],0)}</span></div></div>`:"";
    const wx=`<div class="tt"><div class="tk noen tkt">天氣預報</div><div class="tv" data-twx>⏳</div><small class="noen">出發前 16 日內才有預報</small></div>`;
    return `<div class="tgrid2">${stayT}${wx}${sun}</div>`},
  /* root：今日頁 box 或者行程頁當日卡；天氣只填入呢個容器（兩頁同時存在都唔會互相搶） */
  wx(raw,day,root){const R=root||document,k=sunKey[raw.d]||((day.legs||[]).length?day.legs[day.legs.length-1].b:null);if(!k||!pts[k])return;
    const date=new Date(Date.UTC(2027,8,11+raw.d)).toISOString().slice(0,10),diff=(Date.parse(date)-nowIS())/864e5;if(diff>15||diff<-1)return;
    const [,lon,lat]=pts[k];try{TODAY.aur(raw,day,lat,lon,date,diff,R)}catch(e){}fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max&wind_speed_unit=ms&timezone=Atlantic%2FReykjavik&start_date=${date}&end_date=${date}`).then(r=>r.json()).then(j=>{const D=j&&j.daily;const a=R.querySelector("[data-twx]");if(!D||!D.time||!D.time.length||!a||!a.isConnected)return;
      a.innerHTML=`<b title="${WXC[D.weather_code[0]]||""}">${TODAY.wxIcon(D.weather_code[0])}</b><span>${Math.round(D.temperature_2m_max[0])}° / ${Math.round(D.temperature_2m_min[0])}°</span><small>風 ${Math.round(D.wind_speed_10m_max[0])} m/s</small>`;
      try{const tp=wxTips(D),bx=TODAY.box;if(tp.length&&bx&&R===bx){let sec=bx.querySelector(".tnotes");if(!sec){const q=bx.querySelector(".tquick")||bx.querySelector(".tdsB");if(!q)return;q.insertAdjacentHTML("afterend",`<section class="tcard tnotes noen"><div class="thd2"><b>⚠️ 今日注意</b></div><ul></ul></section>`);sec=bx.querySelector(".tnotes")}
        sec.querySelector("ul").insertAdjacentHTML("afterbegin",tp.map(x=>`<li class="twxtip">${DOCX.esc(x)}</li>`).join(""))}}catch(e){}}).catch(()=>{})},
  /* 今晚極光：雲量（Open-Meteo，晚上 22:00–02:00 平均）＋ Kp 指數（NOAA SWPC，只有 3 日內預報）；拿不到就不顯示 */
  aur(raw,day,lat,lon,date,diff,R){const box=(R||document).querySelector("[data-taur]");if(!box)return;const nx=new Date(Date.parse(date)+864e5).toISOString().slice(0,10);
    let dk=null,ca=date+"T22",cb=nx+"T02";if(AURFX){try{const z=AUR.dark(254+raw.d,lat,lon);if(z.ds&&z.nw){dk=`${z.ds}–${z.nw}`;ca=(z.ds<"12:00"?nx:date)+"T"+z.ds.slice(0,2);cb=nx+"T"+z.nw.slice(0,2)}}catch(e){}}
    const cl=fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=cloud_cover&timezone=GMT&start_date=${date}&end_date=${nx}`).then(r=>r.json()).then(j=>{const h=j&&j.hourly;if(!h||!h.time)return null;const v=h.time.map((t,i)=>[t,h.cloud_cover[i]]).filter(([t])=>t>=ca&&t<=cb).map(x=>x[1]).filter(x=>x!=null);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null}).catch(()=>null);
    const kp=diff>3?Promise.resolve(null):fetch("https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json").then(r=>r.json()).then(j=>{const rows=(Array.isArray(j)?j:[]).map(r=>Array.isArray(r)?{t:r[0],k:r[1]}:{t:r.time_tag,k:r.kp}).filter(r=>/^\d{4}-/.test(String(r.t)));
      const a=Date.parse(date+"T21:00:00Z"),b=Date.parse(nx+"T03:00:00Z"),v=rows.filter(r=>{const t=Date.parse(String(r.t).replace(" ","T")+(String(r.t).endsWith("Z")?"":"Z"));return t>=a&&t<b}).map(r=>+r.k).filter(x=>!isNaN(x));return v.length?Math.max(...v):null}).catch(()=>null);
    Promise.all([cl,kp]).then(([c,k])=>{try{AUR.fill(raw.d,c,k)}catch(e){}if(!box.isConnected)return;if(AURFX){if(TODAY.live&&TODAY.live())AUR.status(box,c,k,dk,raw.d);return}if(c==null&&k==null)return;
      const lv=c!=null&&c>=80?0:k==null?(c<40?1:0):k>=4&&(c==null||c<50)?2:k>=3&&(c==null||c<70)?1:k>=2&&(c==null||c<40)?1:0;
      const word=k==null?(lv?"天空清，有機會":"雲多，機會低"):["機會低","有機會","機會高"][lv];
      box.innerHTML=`🌌 今晚極光 <b class="${["al","am","ah"][lv]}">${word}</b><small>${[k!=null?`Kp ${Math.round(k*10)/10}`:"",c!=null?`雲量 ${c}%`:""].filter(Boolean).join(" · ")}${k==null?" · 極光指數 3 日內才有":""}</small>`;box.hidden=false})},
  /* 時間表：直接用行程頁同一個時間表（同一款式、按一行展開詳情） */
  sched(raw){try{const w=document.createElement("div");w.innerHTML=card(raw);try{TIDY.all(w)}catch(e){}const sc=w.querySelector(".sched");if(!sc)return "";sc.classList.add("simp");return sc.outerHTML}catch(e){return ""}},
  /* （舊）下一站：保留做參考，沒有再用 */
  rows(raw,day){const ks=rowStops(day,day.plan),keep=day.plan.map((r,i)=>DT||r[2]!=="y"),K=ks.filter((k,i)=>keep[i]),pl=EP(day.plan,DSH(raw.d));
    return pl.map((r,i)=>{const t=String(r[0]||""),a=cl(r[1]);if(!a)return "";const k=K[i],drv=isDrv(a)||/^(前往|開車|開去|出發|退房出發|返回)/.test(a)&&r[2]==="c"&&!/[–-]/.test(t);
      if(drv){const a0=a.replace(/<[^>]*>/g,"").split("；")[0],du=a0.match(/約\s?(\d+(?:\.\d+)?\s?(?:個)?小時(?:\s?\d+\s?分(?:鐘)?)?|\d+\s?分(?:鐘)?)/);return `<li class="tdrv"><span class="tt0">${E0(t)}</span><span class="tdx">🚗 ${E0(du?(/^退房/.test(a0)?"退房出發":"出發")+" · "+du[1].replace(/分$/,"分鐘"):a0)}</span></li>`}
      const nu=k&&r[2]!=="m"?TODAY.navUrl(k):"",ds=DOCX.match(a);
      return `<li class="${r[2]==="m"?"tmeal":""}"><span class="tt0">${E0(t)}</span><span class="tnm">${r[2]==="m"?"🍽️ ":""}${E0(TODAY.title(a))}${DOCX.clip(ds)}</span>${nu?`<a class="tnav noen" href="${nu}" target="_blank" rel="noopener" aria-label="導航" title="導航"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l7 18-7-4-7 4z"/></svg></a>`:""}</li>`}).join("")},
  /* 今日重點：路線、出發時間、3–5 個主要停留點（住宿在上面的格） */
  /* 今日頁「下一項」卡：下一項＋倒數＋出發時間＋導航，合併做一張（取代舊出發時間卡） */
  dep(raw,day,live,ru){try{const ER=effRows(day),pl=ER.map(x=>x.r),di=depI(pl),t=di>=0?(String(pl[di][0]).match(/\d{1,2}:\d{2}/)||[""])[0]:"",E=DOCX.esc;
    const H=nxHead(day,live),I=H.I,nx=H.nx,dt=REAL&&day.firmT?day.firmT:t,dm=/^\d{1,2}:\d{2}$/.test(dt||"")?tmE(dt):null,past=live&&dm!=null&&I.now>dm;
    const dl=past?"":REAL&&day.firmT?`<span>通知 <b>${day.toldT}</b></span><span>最遲 <b class="late">${day.firmT}</b> 出發</span>`:t?`<span><b>${t}</b> 出發</span>`:"";
    /* 下一項＋接下來兩項（主要行程，唔重複下一項）；只按時間表，唔推斷實際位置 */
    const end=live&&!nx,after=nx?I.M.filter(r=>r!==nx&&r.a>nx.a).slice(0,2):[];
    let go="";try{const hike=(day.legs||[]).some(l=>l.walk),u=!hike&&H.st?TODAY.navUrl(H.st.k):"";if(u)go=`<a class="navbtn" href="${u.replace(/"/g,"&quot;")}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l7 18-7-4-7 4z"/></svg><span>導航去 ${E(tripName(H.st.k))}</span></a>`}catch(e){}
    const acts=`<div class="tbtns tnxa">${ru?`<a class="troute tlink noen" href="${ru}" target="_blank" rel="noopener">當日路線</a>`:""}<button type="button" class="tfull2" data-tfull="${raw.d}">完整時間表 ›</button></div>`;
    if(!nx&&!dl&&!end)return "";
    return `<section class="tcard tdep tnx noen">${H.h}${end?`<div class="nxm">今日預定行程已結束</div>`:""}${dl?`<div class="golin g1 drvc nxd">${dl}</div>`:""}${live&&I.dark?`<div class="nxd late">已日落，不要再開長途</div>`:""}${after.length?`<ol class="tnxl" aria-label="接下來">${after.map(r=>`<li><b>${I.hm(r.a)}</b>${E(I.sh(r.txt))}</li>`).join("")}</ol>`:""}${go}${acts}</section>`}catch(e){return ""}},
  /* 今日頁快捷列：112／天氣／路況／安全（資料同 QLINKS） */
  links(){return `<nav class="tqlinks noen" aria-label="緊急及路況">${QLINKS.map(x=>`<a href="${x.h}"${QLA(x)}>${LIC(x.ic)}<span>${x.t}</span></a>`).join("")}</nav>`},
  /* 今日頁只顯示目前版本；切換喺行程頁 */
  ver(raw){if(!REAL&&!DT)return "";const P=[];if(raw.xls)P.push(XLS?"J&amp;J":"T&amp;D");if(!(XLS&&raw.xls)&&raw.view&&!raw.view.inline&&!(raw.v&&scen!=="ok")){const o=raw.view.opts.find(o=>o.id===viewId(raw));if(o)P.push(o.t)}
    return P.length?`<button type="button" class="tver noen" data-tfull="${raw.d}">版本 <b>${P.join(" · ")}</b> ›</button>`:""},
  /* 同一地點：當日做活動用活動插畫，只是路過／停留用景點插畫 */
  art(k,day){const tx=(day.plan||[]).map(r=>r[1]).join(" ");if(k==="skaf"&&!/攀冰|健行/.test(tx))return "skafv";if(k==="fjall"&&/冰浮/.test(actTx(tx)))return "fjallf";return k},
  quick(raw,day){try{const E=DOCX.esc,rt=TODAY.routeLat(raw,day),pl=day.plan||[],di=depI(pl),dep=REAL&&day.firmT?day.firmT:di>=0?(String(pl[di][0]).match(/\d{1,2}:\d{2}/)||[""])[0]:"";
    const ks=[...new Set((day.legs||[]).filter(l=>!l.c2&&!l.hide).flatMap(l=>[l.a,l.b]))].filter((k,i,A)=>pts[k]&&pts[k][3]!=="stay"&&!(i===A.length-1&&i>0)),st=ks.map(k=>String(nm(k)).replace(/（.*?）/g,"").trim()).filter((v,i,a)=>v&&a.indexOf(v)===i).slice(0,5);
    let kk=ks.filter(k=>Q[k]||pts[k]);try{const RS=new Set(rowStops(day,pl).filter(Boolean));if(RS.size)kk=kk.filter(k=>RS.has(k))}catch(e){}/* 今日重點只列時間表入面有嘅地點（途經地方唔計） */
    /* 沒有車程的日子（H0、D0 市區）：由時間表文字找景點 */
    if(!kk.length){const sk=/^(早餐|午餐|晚餐|入住|退房)/;(pl||[]).forEach(r=>{const tx=cl(String(r[1]||"")).split("｜")[0];if(!tx||r[2]==="m"||sk.test(tx))return;
      const hit=Object.keys(SPKW).find(k=>SPKW[k].test(tx))||Object.keys(SP).find(k=>pts[k]&&pts[k][3]!=="stay"&&(()=>{const n=String(pts[k][0]).split(/[ （(]/)[0];return n.length>=4&&tx.includes(n)})());
      if(hit&&!kk.includes(hit))kk.push(hit)});kk=kk.slice(0,5)}
    const bd=kk.map(k=>{const v=TODAY.art(k,day);return [k,SPV[v]?SPV[v].t:String(spNm(k)).replace(/（.*?）/g,"").trim(),v]});
    if(!bd.length)return "";
    return `<section class="tcard tquick noen"><div class="thd2"><b>📍 今日重點</b></div>${bd.length?`<div class="bdgs noen" style="--n:${bd.length}">${bd.map(([k,n,v])=>`<button type="button" class="bdg" data-k="${k}" data-spk="${k}" data-art="${v}">${window.LANDING?LANDING.badge(v,72):""}<span>${E(n)}</span></button>`).join("")}</div>`:""}</section>`}catch(e){return ""}},
  render(bx){const box=bx||TODAY.box||$("homeToday");if(!box)return;TODAY.box=box;if(nowIS()<Date.UTC(2027,8,12)){box.innerHTML=bpassHTML()+`<section class="ovdc" aria-label="每日重點"><h3 class="ovmt">每日重點</h3><div class="ovdcs">${DAYCARDS()}</div></section>`;box.querySelectorAll("[data-dc]").forEach(b=>b.onclick=()=>{store.set("iceland-tsub","trip");view("trip");select(+b.dataset.dc);window.scrollTo(0,0)});return}const L=TODAY.ids();if(TODAY.d==null||(!L.includes(TODAY.d)&&!(L.length===0&&days.some(x=>x.d===TODAY.d))))TODAY.d=TODAY.start();
    /* 非管理者：旅程期間只顯示當日行程；未出發顯示「行程預覽」（可換日）；旅程完結顯示完成狀態 */
    let PVN="";if(!DT){let t0=null;try{t0=todayDay()}catch(e){}const pre=nowIS()<Date.UTC(2027,8,12);
      if(t0&&L.includes(t0.d)){TODAY.d=t0.d}
      else if(pre&&L.length){TODAY.d=L.includes(1)?1:L[0];PVN=`<p class="muted pvnote">旅程尚未開始（9月12日出發）。以下為第一日行程預覽，旅程開始後會自動顯示當日行程。</p>`}
      else{box.innerHTML=`<section class="tcard thero"><div class="tsub noen">旅程已完成</div><h2 class="tdate">冰島 2027 旅程已完成</h2><p class="muted">整段行程可在「行程」查看。</p></section>`;return}}
    const raw=days.find(x=>x.d===TODAY.d);if(!raw){box.innerHTML="";return}
    const day=TODAY.dayOf(raw),ru=TODAY.routeUrl(day),E=DOCX.esc;
    const dt=new Date(Date.UTC(2027,8,11+raw.d)),wd="日一二三四五六"[dt.getUTCDay()],td=(()=>{try{return todayDay()}catch(e){return null}})();
    const dd=DOCX.all().filter(x=>x.d===raw.d),docs=dd.length?`<section class="tcard"><div class="thd2 noen"><b>🎫 今日票券及文件</b></div>${dd.map(DOCX.item).join("")}</section>`:"";
    box.innerHTML=`<section class="tcard thero" data-d="${raw.d}">${td&&td.d===raw.d?"":`<div class="tsub noen">行程預覽</div>`}<div class="tdrow"><h2 class="tdate">${dLab(raw.d)} · ${dFmt(raw.date)||`9月${dt.getUTCDate()}日（${wd}）`}</h2>${TODAY.ver(raw)}</div>${(()=>{const m=drvTot(day),h=Math.floor(m/60),mi=m%60;return TODAY.headB(raw,day,null,{part:"sum",rt:TODAY.routeLat(raw,day),drv:m?`${h?h+" 小時":""}${mi?(h?" ":"")+mi+" 分":""}`:""})})()}${PVN}<div class="chips tchips noen" role="group" aria-label="選擇日子"${DT?"":" hidden"}>${L.map(d=>{const r=days.find(x=>x.d===d)||{};return `<button type="button" data-tday="${d}" aria-pressed="${d===raw.d}"${td&&td.d===d?' class="istoday"':""}>${dLab(d)}</button>`}).join("")}</div>
      ${DT&&td&&L.includes(td.d)&&td.d!==raw.d?`<div class="tbtns"><button type="button" data-tgo="now">今日</button></div>`:""}</section>${TODAY.quick(raw,day)}${TODAY.dep(raw,day,!!(td&&td.d===raw.d),ru)}<section class="tcard tenv">${TODAY.headB(raw,day,null,{part:"env"})}</section>
      ${(()=>{let t=[];try{t=remPick(raw,day)}catch(e){}return t.length?`<section class="tcard tnotes noen"><div class="thd2"><b>⚠️ 今日注意</b></div><ul>${t.map(x=>`<li>${x}</li>`).join("")}</ul></section>`:""})()}${TODAY.links()}${docs}`;/* 次序：摘要→今日重點→下一站→天氣極光→今日注意→快捷 */
    box.querySelectorAll("[data-tfull]").forEach(b=>b.onclick=()=>{view("trip");select(+b.dataset.tfull)});
    try{const tc=box.querySelector(".thero .tchips"),th=tc&&tc.closest(".thero");if(th)th.before(tc)}catch(e){}box.querySelectorAll("[data-tday]").forEach(b=>b.onclick=()=>{TODAY.d=+b.dataset.tday;TODAY.render()});{const c=box.querySelector('.tchips [aria-pressed="true"]'),w=c&&c.parentElement;if(c&&w&&w.offsetParent)w.scrollLeft=c.offsetLeft-(w.clientWidth-c.offsetWidth)/2}/* 只橫向捲日子列，唔郁成頁 */
    box.querySelectorAll("[data-tgo]").forEach(b=>b.onclick=()=>{TODAY.d=td.d;TODAY.render()});
    box.querySelectorAll("[data-tfull]").forEach(b=>b.onclick=()=>{view("trip");select(+b.dataset.tfull);window.scrollTo(0,0)});
    
    try{const tn=box.querySelector(".tnx");if(td&&td.d===raw.d&&tn&&!nextInfo(day).nx)TODAY.tmr(box,raw,tn)}catch(e){}/* 今日預定行程已結束：顯示明日預覽 */
    TODAY.wx(raw,day,box)}
};
const E0=s=>DOCX.esc(s);
/* ===== 導航：3 個主分頁（準備／今日／行程）；行程分「旅程總覽／詳細時間表」；按日期自動揀頁 ===== */
TODAY.tmr=(box,raw,after)=>{const L=TODAY.ids(),q=L.indexOf(raw.d),n=q>=0&&q+1<L.length?days.find(x=>x.d===L[q+1]):null;if(!n)return;/* 只用可見日子；最後一日冇明日 */let nd=n;try{nd=TODAY.dayOf(n)}catch(e){}let rt="";try{rt=TODAY.routeLat(n,nd)||""}catch(e){}
  const pl=effRows(nd).map(x=>x.r).filter(r=>/^\d{1,2}:\d{2}/.test(String(r[0]))&&isMainRow(r)).slice(0,1).map(r=>`<li><b>${(String(r[0]).match(/\d{1,2}:\d{2}/)||[""])[0]}</b> ${DOCX.esc(cl(r[1]).split(/[，；（(]/)[0].slice(0,36))}</li>`).join("");
  const d=document.createElement("section");d.className="tcard tmr noen";d.innerHTML=`<div class="thd2"><b>明日行程</b><span>${dLab(n.d)} · ${dFmt(n.date)||""}</span></div>${rt?`<p class="tmr-rt">${DOCX.esc(String(rt).replace(/<[^>]*>/g,""))}</p>`:""}${pl?`<ul>${pl}</ul>`:""}<button type="button" class="tfull2" data-tmr="${n.d}">看明日詳細時間表 ›</button>`;
  after?after.after(d):box.appendChild(d);d.querySelector("[data-tmr]").onclick=()=>{store.set("iceland-tsub","trip");view("trip");select(n.d);window.scrollTo(0,0)}};
function MARKDAYS(root){let td=null;try{td=todayDay()}catch(e){}if(!root)return;try{const hb=$("homeTop");if(hb&&!hb.querySelector(".ovdays")){const w=document.createElement("section");w.className="hcard ovdays noen";w.innerHTML=`<h3 class="ovdh">每日行程</h3>${overview()}`;hb.appendChild(w);w.querySelectorAll("[data-go]").forEach(b=>b.onclick=e=>{e.stopPropagation();store.set("iceland-tsub","trip");view("trip");select(+b.dataset.go);window.scrollTo(0,0)})}}catch(e){}root.querySelectorAll("[data-hgo],[data-goday],.ovdays [data-go]").forEach(b=>{const d=+(b.dataset.hgo||b.dataset.goday||b.dataset.go);b.classList.toggle("dtoday",!!td&&d===td.d);b.classList.toggle("dpast",!!td&&td.d>=1&&d<td.d)})}
function TRIPTAB(){let td=null;try{td=todayDay()}catch(e){}if(HPHASE()===3&&td){store.set("iceland-tsub","trip");view("trip");try{select(td.d)}catch(e){}}else view(store.get("iceland-tsub")==="trip"?"trip":"home");try{navSync()}catch(e){}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tsub]");if(!b)return;const v=b.dataset.tsub;store.set("iceland-tsub",v);view(v);if(v==="trip"){let td=null;try{td=todayDay()}catch(err){}if(HPHASE()===3&&td)try{select(td.d)}catch(err){}}try{navSync()}catch(err){}});
function AUTOV(pv){let v=null;try{if(sessionStorage.getItem("iceland-auto"))v=pv||store.get("iceland-tab")}catch(e){}
  if(!v){const P=HPHASE(),en=Date.UTC(2027,8,24);v=nowIS()>=en?"home":"today";try{sessionStorage.setItem("iceland-auto","1")}catch(e){}}
  if(v==="prep"&&$("tab-prep").hidden)v="home";if(v==="today"&&$("tab-today").hidden)v="home";if(!["home","trip","prep","budget","today"].includes(v))v="home";view(v);try{navSync()}catch(e){}}

/* 「今日」tab：旅程期間（9/5–9/24）才出現；管理者版一直顯示做預覽 */
TODAY.live=()=>HPHASE()===3;
TODAY.show=true;   /* 「今日」是獨立分頁：旅程中自動顯示當日；總覽一直保留 */
{const tb=$("tab-today");tb.hidden=!TODAY.show;const sp=tb.querySelector("span");if(sp)sp.textContent="今日"}
$("tab-today").addEventListener("click",()=>view("today"));
/* ===== 總覽併入行程：頂部倒數／旅程進度；每日加住宿、天氣、日出日落；旅程期間加四個連結 ===== */
function tripHero(){const box=$("tripHero");if(!box)return;const PH=HPHASE();if(PH!==3){box.innerHTML="";return}const N=days.filter(x=>x.d>=1).length;let TD=null;try{TD=todayDay()}catch(e){}
  const dd=Math.ceil((Date.UTC(2027,8,12)-nowIS())/864e5);
  const main=PH===3&&TD?(TD.d>=1?`第 ${TD.d} 日<small> / ${N} 日</small>`:`${dLab(TD.d)}<small> 你和 Tebe 的行程</small>`):dd>0?`${dd}<small> 日後出發</small>`:`旅程完成`;
  const pct=PH===3&&TD&&TD.d>=1?Math.round(TD.d/N*100):0;
  box.innerHTML=`<section class="hcard thhero noen" title="2027 年 9 月 12–23 日 · ${N} 日環島 · 7 人"><div class="thrw"><div class="thbig">${main}</div><div class="hbar" aria-hidden="true"><i style="width:${pct}%"></i></div>${PH===3&&TD&&sel!==TD.d?`<button type="button" class="thnow" data-thnow>今日 ›</button>`:""}</div></section>`;
  const b=box.querySelector("[data-thnow]");if(b)b.onclick=()=>{select(TD.d,true)}}
/* 緊急及路況連結：只喺今日頁快捷列顯示（UX P3 由行程頁移走） */
const QLINKS=[{ic:"phone",h:"tel:112",t:"112"},{ic:"wx",h:"https://en.vedur.is/",t:"天氣"},{ic:"road",h:"https://umferdin.is/en",t:"路況"},{ic:"warn",h:"https://safetravel.is/",t:"安全"}];
const QLA=x=>/^tel:/.test(x.h)?"":' target="_blank" rel="noopener"';
DOCX.dayTiles=root=>{const art=root&&root.querySelector("article.day");if(!art||typeof sel!=="number"||art.querySelector(".dhB"))return;const raw=days.find(x=>x.d===sel);if(!raw)return;
  /* 行程頁頭條借用今日頁天氣／極光：天氣只填入當日卡（art），唔改今日頁狀態 */const day=TODAY.dayOf(raw);const ds=art.querySelector(".dsum2");if(ds){ds.classList.add("dsB");ds.insertAdjacentHTML("afterbegin",TODAY.headB(raw,day,ds))}else{const h3=art.querySelector("h3");if(h3)h3.insertAdjacentHTML("afterend",`<div class="dsum2 dsB">${TODAY.headB(raw,day,null)}</div>`)}
  /* 版本／情境掣統一放喺出發通知下面（所有日子同一位置） */try{const an=art.querySelector(":scope>.tnxrow")||art.querySelector(".golin.g1")||art.querySelector(".tdep");if(an)[...art.querySelectorAll(".scenbox")].reverse().forEach(b=>an.after(b))}catch(e){}
  try{TODAY.wx(raw,day,art)}catch(e){}try{tripHero()}catch(e){}};
{const _m=DOCX.mark;DOCX.mark=function(r){_m.call(DOCX,r);try{DOCX.dayTiles(r)}catch(e){ERR("後處理 DOCX.dayTiles",e)}}}
/* 首次載入：第 1772 行嘅渲染早過 TIDY／DOCX 後處理接上，所以全部接好之後再渲染一次面板（同轉日子後一致） */try{renderPanel()}catch(e){}
try{tripHero()}catch(e){}
/* 得一個 tab（大眾版）就收起底部導航 */
try{const vt=[...document.querySelectorAll(".bnav [role=tab]")].filter(b=>!b.hidden);if(vt.length<=1)document.documentElement.classList.add("nonav")}catch(e){}
/* 旅程期間打開網站：直接去今日 */
try{const TD=todayDay();if(TD&&HPHASE()===3&&!sessionStorage.getItem("iceland-auto-today")){sessionStorage.setItem("iceland-auto-today","1");select(TD.d)}}catch(e){}

try{if(!$("home").hidden)renderHome()}catch(e){}
/* 倒數封面：每個分頁開啟時出現一次，按「直接瀏覽」或登入後進入 */
/* 已登入（有 Gmail 工作階段＋角色）就直接進入，不顯示封面 */
const AUTHED=(()=>{try{return !!(localStorage.getItem("iceland-gsk")&&ROLE)}catch(e){return false}})();
try{if(window.LANDING&&!AUTHED&&!document.getElementById("landing")){
  const n=nowIS(),left=Math.ceil((Date.UTC(2027,8,12)-n)/864e5),td=todayDay(),o={left:Math.max(0,left),role:false,gButton};
  if(td){const raw=td,dt=new Date(Date.UTC(2027,8,11+raw.d)),k=(raw.legs||[]).flatMap(l=>[l.a,l.b]).find(k=>pts[k]&&pts[k][3]==="spot");o.trip=true;o.dayKey=k;o.dateTxt="週"+"日一二三四五六"[dt.getUTCDay()]+" 9月"+dt.getUTCDate()+"日";o.dayTxt=dLab(raw.d)}
  LANDING.show(o)}}catch(e){}
}
privUnlock().then(()=>__load(__start),()=>__load(__start));
/* 私人文件本機化：階段 1 閱讀方式原型（只限網址帶 #docdl；用即場產生嘅 3 頁假 PDF，冇任何私人文件；階段 5 會移除） */
(()=>{if(location.hash!=="#docdl")return;
  const pdf=()=>{const o=[],kids=[];o[1]="<< /Type /Catalog /Pages 2 0 R >>";o[3]="<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
    for(let i=1;i<=3;i++){const c=4+(i-1)*2,p=c+1,tx=[`BT /F1 28 Tf 60 760 Td (ICELAND 2027 TEST PDF) Tj ET`,`BT /F1 40 Tf 60 680 Td (Page ${i} / 3) Tj ET`];
      for(let y=600;y>80;y-=14)tx.push(`BT /F1 7 Tf 60 ${y} Td (Small text for zoom test - page ${i} - line ${(600-y)/14+1} - The quick brown fox jumps over the lazy dog.) Tj ET`);
      const s=tx.join("\n");o[c]=`<< /Length ${s.length} >>\nstream\n${s}\nendstream`;o[p]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${c} 0 R >>`;kids.push(p+" 0 R")}
    o[2]=`<< /Type /Pages /Kids [${kids.join(" ")}] /Count 3 >>`;let out="%PDF-1.4\n";const off=[];
    for(let i=1;i<o.length;i++){off[i]=out.length;out+=`${i} 0 obj\n${o[i]}\nendobj\n`}
    const x=out.length;out+=`xref\n0 ${o.length}\n0000000000 65535 f \n`+off.slice(1).map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${o.length} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
    return new Blob([out],{type:"application/pdf"})};
  const url=()=>URL.createObjectURL(pdf()),later=u=>setTimeout(()=>URL.revokeObjectURL(u),60000);
  const open=()=>{let dl=document.getElementById("docdlTest");if(!dl){dl=document.createElement("dialog");dl.id="docdlTest";dl.className="docdlg";document.body.appendChild(dl)}
    dl.innerHTML=`<div class="dtop"><b>文件閱讀測試</b><button type="button" class="docx" aria-label="關閉">×</button></div><section class="dsec"><p>用一個 3 頁假 PDF 試三種開法（唔涉及私人文件）。每種都試：三頁都睇到、可以放大、有關閉／返回、返回後留喺呢度；再開飛行模式重試。</p><div class="dfiles"><button type="button" class="dfile" data-dl="a">A. 網站內全螢幕</button><button type="button" class="dfile" data-dl="b">B. 快速查看</button><button type="button" class="dfile" data-dl="c">C. 新分頁</button></div></section>`;
    dl.onclick=e=>{if(e.target===dl||e.target.closest(".docx")){dl.close();return}const b=e.target.closest("[data-dl]");if(!b)return;const m=b.dataset.dl,u=url();
      if(m==="a"){const f=document.createElement("dialog");f.className="docdlg";f.style.cssText="box-sizing:border-box;width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;padding:0 !important;border-radius:0 !important;background:var(--card) !important;display:flex;flex-direction:column";
        f.innerHTML=`<div class="dtop"><b>A. 網站內全螢幕</b><button type="button" class="docx" aria-label="關閉">×</button></div><iframe title="測試 PDF" src="${u}" style="flex:1;width:100%;border:0"></iframe>`;
        f.querySelector(".docx").onclick=()=>f.close();f.addEventListener("close",()=>{URL.revokeObjectURL(u);f.remove()});document.body.appendChild(f);f.showModal()}
      else if(m==="b"){const a=document.createElement("a");a.href=u;a.download="iceland-test.pdf";document.body.appendChild(a);a.click();a.remove();later(u)}
      else{window.open(u,"_blank");later(u)}};
    try{dl.showModal()}catch(e){dl.setAttribute("open","")}};
  setTimeout(open,800)})();
