# CSS 重構紀錄

目標：可維護性同設計一致性；外觀、排版、responsive 同功能保持不變。分階段做，每階段驗證後建立 checkpoint，手機驗收批准先做下一階段。

## Checkpoints
- `a0e7bea` 時間表區：刪冇作用設定、減 `!important`
- `b48470b` 第一階段：Design tokens + 基本元素（見 style.css 最頂）

## style.css 結構（由上至下）
1. Design tokens：淺色 `:root`（所有 CSS 變數）
2. Design tokens：深色 `@media(prefers-color-scheme:dark){:root:not([data-theme="light"])}`
3. 基本元素（html、body、h1、button…）
4. 其餘規則（之後逐區整理）

新增或修改顏色、字體等變數，只改第 1、2 段。網站冇設定 `data-theme`，只跟系統深淺色。

## 第二階段（按鈕及標籤）
- 已修正：時間表餐廳行導航掣向左縮 32px（舊規則為已唔顯示嘅「詳情」掣留位），而家所有導航掣右邊對齊。
- 已修正：管理者版每日頭圖標題被右邊兩個掣擠上頭圖上半部，而家同大眾版一樣貼底。
- 按鈕／標籤規則嘅自動重構（刪冇作用設定、減 `!important`）兩輪修復後仍有差異，已全部還原，未採用。建議改為人手逐個元件重寫（會有可見變化，要先批准清單）。

## Design system（已批准方向，分三批）
規則：三個高度（大 44／標準 36／細 28）；保留功能上嘅形狀分別（唔係全部膠囊形）；HKD／AUD 保留 8px、T&D／J&J 保留 32 高、「估／已確認」保留 4px；字重保留主次層次；細掣擴大點擊範圍但唔可以重疊。
- 第一批（`c40877d`）：頭圖兩個掣 32×32 同一中線（形狀照舊）；⋯ 選單四個動作統一 44 高列表項目；準備頁 ⇅ 按期限 33→28 高。
- 第二批：分段選擇分兩類——甲類（頁面導航／版本：旅程總覽／詳細時間表、T&D／J&J、準備頁三個分頁）米色軌道＋選中深綠白字；乙類（卡片內選項：未訂／已訂、HKD／AUD、車程顯示）米色軌道＋選中白卡。全部未選中 500、選中 600；卡片內 32 高 13px；「今日 ›」統一 40 高 15px 600。
- 第三批（已完成，`da40b8f`）：標籤、文字連結、字重、點擊範圍。

## 準備頁倒數／行程詳情車程（分支 `fix/prep-countdown-drive-row`，已 merge：`046b08c`）
- 準備頁：移除 `#prepHero` 倒數卡同容器，連帶刪咗 4 條只服務佢嘅規則（3 個 `!important`）。今日頁倒數照舊。
- 詳情「車程」：改用詳情共用 `dl`／`dt`／`dd`（5.5em 標籤欄、13px、400），唔再有獨立底色框；「時間偏緊」獨立一行對齊數值。舊 `ul.drvdet` 只留畀「車程詳情」掣後備版。

## `!important` 清理（branch `css-imp-pilot`）
統計口徑：按個數計（`grep -o '!important' style.css | wc -l`），唔係按行數。
驗收：管理者／公眾版 × 淺色／深色 × 首頁、今日、準備、預算、D2、D5、D9（390px），加電腦版 1280；全頁截圖逐 pixel 一樣＋所有元素（連 ::before／::after）computed style 一樣；修改前 baseline 跑兩次確認穩定；validate.js PASS。
- 階段 0 死碼清理：刪 44 條空規則；刪 0 個元素符合嘅 `.dsum2 .navbtn`、`#view-trip .dsum2 .navbtn`、`.hlinks`、`.hicons`、`.dlinks`、`#home[data-mode=day]`（`data-mode` 一直係空字串）、`.tdsB`／`#todayIn .tdsB` 規則；多 selector 規則只刪死嗰個。`!important` 1,468 → 1,448。
- 預算頁 A／B 試點（baseline＝階段 0）：喺瀏覽器 CSSOM 逐條試「拎走 `!important`」同「刪除宣告」，再比較 `#budget` 全部元素 computed style（管理者／公眾版 × 淺色／深色 × 390／800／1280 × 預設／全部展開＋切換貨幣）。
  - 拎走 `!important`（13）：`#budget` padding-inline、margin-inline；`#budget .bsec` background、padding；`#budget li` border-radius、border、background；`details.bsec > summary…` font-family；`@media (max-width:760px) #budget` background、padding；`#budget .bctl input[type=number]` min-height、height、width。
  - 刪除被覆蓋嘅宣告（5）：`#budget .bsec` border（被卡片外觀規則 `border:0!important` 蓋）、box-shadow（被 `#budget *:not(.you)` 蓋）、border-radius；`#budget li` box-shadow；`.bcur.seg` 已選 background（同共用分段選擇值一樣）。
  - 保留（試咗會變）：`@media (min-width:820px) #budget` padding-inline、`#budget .bctl` display、`.bctl input[type=number]` border-radius／padding／background／font-size（輸給共用 input `!important` 規則，屬 C 類）、`.bcur.seg` 已選 box-shadow。
  - `!important` 1,448 → 1,430。
- 階段 2 批次 1（A 類：導航、地圖、首頁、準備、今日、日子選擇、卡片、按鈕、對話框、其他）：199 個候選用 `tools/trial.js`（`MODE=group`、`SCOPE=@cand`）成批試，57 個畫面全部一次通過，冇需要拆分；1 個（`#view-trip:not(.nomap)>*:not(.mapcol)` grid-column，電腦版）因為 CSSOM 序列化同原文唔同（`*` 被省略）配對唔到，保留原規則。實際寫入 198 個（只刪 `!important` 字眼，冇改其他內容），`!important` 1,430 → 1,232。
- 階段 2 批次 2（A 類：每日頭格、時間表）：116 個候選成批試（61 個畫面：D0–D12 全部日子 × 管理者淺色／深色、公眾版淺色；今日頁 06:00／10:00／22:00、9/12、出發前 9/1、最後一日 22:00；1280／800px），有差異就對半拆。通過 113 個；保留 3 個：`body .wrap>.hero` padding-inline（電腦版，拎走會變）、`.day,.card2,…` `-webkit-backdrop-filter` 同 `#today .thero>*:last-child…` margin-bottom（CSSOM 配對唔到，未能試）。實際寫入 113 個（只刪 `!important` 字眼），`!important` 1,232 → 1,119。
- 階段 2 批次 3（B 類：導航／分頁列）：98 個候選，2 個（`.bnav` background，有兩條一模一樣 selector 嘅規則）冇試。其餘 96 個用 `trial.js` `MODE=seq`（按原文次序累積試：先試刪除宣告，唔得再試拎走 `!important`），53 個畫面（390／560／561／760／761／819／820／900／999／1000／1099／1100／1280px；各分頁選中狀態、未選中 hover、1280 收起側欄）。注意：逐條獨立試會出錯——幾條重複宣告逐條刪都冇變，一齊刪就冇咗（例如 `.sbtog` 顯示），所以改用累積試。通過 58 個，再排除 6 個涉及未測試狀態（`html.print .bnav`、`.sbtog:hover`、`.wrap>#stays` ×4）。實際：刪除 51 個被覆蓋嘅宣告、拎走 1 個 `!important`，連帶刪 7 條變空嘅規則；`!important` 1,119 → 1,067。
- 階段 2 批次 4（B 類：日子選擇、地圖、今日頁）：93 個候選，`MODE=seq`（累積試，先刪除、唔得再拎走 `!important`），49 個畫面（各日子選中、列表／地圖切換、地圖分頁、819／820／1280px、今日頁出發前 9/1、旅程中 9/12、9/20 06:00／10:00／22:00、最後一日 9/23 22:00、旅程後 9/25）。通過 64 個，排除 8 個涉及未測試狀態（`#tips`、`.htl small`、`.thd`、`body .wrap>#stays／#budget／#pack`）。第一次寫入後完整驗收發現 D0 出發前日子掣選中時（`#chips button.cpre[aria-pressed="true"]`）背景／字色變咗——各畫面分開累積試通過，但合併後唔成立；修復 1 輪：保留呢 2 個宣告。實際：刪除 47 個被覆蓋宣告、拎走 7 個 `!important`，連帶刪 6 條變空嘅規則；`!important` 1,067 → 1,013。
- 階段 2 批次 5（B 類：首頁、準備頁、卡片、按鈕、對話框、其他）：94 個候選，8 個（同一 selector＋屬性喺多條規則，例如 `#homeL`、`#home #homeTop` grid-template-columns、`.navbtn` background／color）冇試；86 個用 `MODE=seq` 試（37 個畫面），通過 44，排除 7 個涉及未測試狀態（hover、password／search／url／tel／textarea、`.bkact`、`.bppl`、`.ddocs h4`、`.hrh b`）。修復 1 輪：首頁總覽「今日」行背景（`.ovrow.ovB`、`.ovdays .ovrow.dtoday` background）保留。實際：刪除 30 個被覆蓋宣告、拎走 5 個 `!important`，連帶刪 6 條變空嘅規則；`!important` 1,012 → 977。
  - baseline 更新：近期功能修正（日子列、預算、今日重點）令大部分畫面 computed style 改變，所以批次 5 改用 `main@a74ef64` 做 baseline（跑兩次）；`1fd3a54` 嘅舊 baseline 保留做紀錄。
  - **精簡驗收（用戶批准）**：批次 5 嘅 37 個畫面（首頁、準備頁＋展開、預算、今日、更多、貼士、住宿、D5；390／820／1000／1280px；管理者／公眾版 × 深淺色；出發前、旅程後）＋抽樣 18 個其他畫面（今日、D0／D2／D5／D9、地圖、預算；390／800／1280；深淺色、公眾版）全部截圖同 computed style 一樣；validate.js PASS。**冇全量重跑原有 199 個畫面**（第一次寫入時嘅全量驗收因環境重啟同用戶要求節省用量而中止）。
- 階段 2 批次 6（B 類：每日頭格／頭圖）：原有 119 個候選，6 個已唔存在、2 個同一 selector＋屬性喺多條規則冇試；精簡策略排除 37 個（跨元件 selector、`.hero` 封面／頁頭狀態、電腦版 `body .wrap`、貼士／預訂字體、已選中日落掣）同 17 個涉及未測試狀態（`#homeToday`、`#today>.tchips`）；57 個用 `MODE=seq` 試（15 個畫面），通過 44。修復 1 輪：未選中日落掣 `.day h3 .h3act .sunbtn` background、color 保留（D12「日出」）。實際：刪除 38 個被覆蓋宣告、拎走 4 個 `!important`，連帶刪 9 條變空規則同 1 個空 `@media`；`!important` 977 → 935。
  - baseline：D7「日落」、D8 版本標籤移位之後嘅 `css-p2-b6@c8e76f6`（跑兩次一致）。
  - **精簡驗收**：批次 6 嘅 15 個畫面（今日、D2／D5／D7／D8／D12、D5 地圖模式；390／820／1280；管理者深淺色、公眾版）＋抽樣 16 個其他畫面（首頁、準備、預算、D0／D2／D3／D7／D8／D9／D10／D12；390／820／1280；深淺色、公眾版）截圖同 computed style 全部一樣；validate.js PASS。冇全量重跑。
- 階段 2 批次 7（B 類：時間表）：原有 136 個候選全部仍然存在；精簡策略排除 70 個（地圖 `.rmode`／`.mapctl`、貼士／準備分頁 `.tcatnav`／`.psub`、`⋯` 選單 `.dmm`、`.tipmv`／`.tlist`、`.mvseg`／`.srow`、`:hover`、`#homeToday` 等跨元件或未覆蓋狀態），3 個 selector 部分冇配對排除；63 個用 `MODE=seq SCOPE=@each` 試（8 個畫面；`@cand` 太慢，19 個畫面試咗約 20 分鐘只完成 3 個），通過 38。
  - 第一次寫入（38 個）：時間表排版有差異（`@each` 唔包連鎖影響）。修復 1 輪：保留 9 個——`.sched.rich>.a[data-sn]::before` content（≤560px）、`.sched.rich.simp>.t` border、`.sched.rich.simp>.a` border-top、`.sched.rich.simp>.t.cn` border-top、`.scenbox .seg button` border／background／color、`.scenbox .seg button[aria-pressed="true"]` background／color。
  - 修復後仍有 1 處差異：隱藏嘅第二組版本切換（`.scenbox.viewbox>.seg~.seg`，闊度 0，截圖冇變但 computed style 唔同），按規則還原 4 個（background、padding、button padding、button border），冇再做第二輪修復。
  - 實際：刪除 20 個被覆蓋宣告、拎走 5 個 `!important`，連帶刪 1 條變空規則（`.dnote{}`）；`!important` 935 → 910。
  - baseline：`main@d039090`（跑兩次一致）。
  - **精簡驗收**：批次 7 嘅 20 個畫面（D2／D5／D7／D8／D9／D12、今日；D5 時間表展開一行、D7 切換「取消，D8 補做」版本；390／820／1280；管理者深淺色、公眾版深淺色）＋抽樣 15 個其他畫面（首頁、準備、預算、D0／D2／D3／D7／D8／D9／D10／D11／D12、今日；390／820／1280；深淺色、公眾版）截圖同 computed style 全部一樣；validate.js PASS。冇全量重跑；可選行程對話框、`⋯` 選單打開狀態未測（相關候選已排除）。
- 階段 2 結束（2026-12-04）：style.css 910 個；剩餘分類同共同衝突源頭原記錄於「改善清單進度」（該文件已停用）。
- 一次性唯讀重新分類（2026-12-04，`main@eddd285`）：原有 322 個未充分測試候選，用 53 個新畫面（600／820／1000px、出發前／旅程後、側欄收起、時間表展開、版本切換、⋯ 選單、可選行程對話框、搜尋、地點簡介）重新分類，新分到類 72 個（A 多餘 27、B 39、C 5、D 1）；250 個仍然未覆蓋。
- 階段 3B 死碼清理（獨立 commit）：靜態確認全部 JS／HTML（包括動態生成 HTML）都冇輸出 `#homeToday`（只有 `$("homeToday")` 查找，從未建立）、`.tlist`、`.bpass`／`.bpg`／`.bpw`（`bpassHTML` 只輸出 `.fcd` 系列）、`.day h3 .vtag`（D8 標籤已搬出 `h3`）；刪 55 條全死規則、99 個 selector 部分，多 selector 規則只刪死嗰部分，註解保留；`!important` 910 → 889。
- 階段 3B A／B 清理：66 個候選排除 11 個（`.btn:not(.ghostb)`、通用 `dialog`／`dialog .btn`／`dialog button.mini`：影響登入、文件等未測對話框）、12 個（selector 部分冇配對：`.simbox select`、`.day>.addp`、`#today .fcd,#prep .fcd`、`.hk,.tt .tk…,.tsub`）；A 類 16 個 `MODE=group` 一次通過；B 類 27 個 `MODE=seq` 通過 11。修復 1 輪：手機闊度搜尋框 `#spot #spq` background 保留。實際：拎走 16 個 `!important`、刪 10 個被覆蓋宣告、刪 1 條變空規則；`!important` 889 → 863。
  - 驗收：受影響狀態 17 個畫面（可選行程對話框 390／820 深淺色、地點簡介、搜尋 390／820／1280、側欄收起 1280、1000px、今日頁旅程後、準備、更多）＋抽樣 19 個其他畫面（首頁、預算、D2／D5／D7／D8／D12、貼士、住宿、地圖、公眾版、出發前）computed style 全部一樣；截圖只有 820px 搜尋畫面不一致（baseline 自己跑兩次都唔一致，屬動畫波動）；validate.js PASS。冇全量回歸。

## 主題色重設計（決定記錄，2026-12-10）
- 主色：A1 峽灣藍 `#1f5f7a`（淺色輔助 `#d9ecf1`）；冷白底 `#f3f6f7`、卡片 `#fff`、玄武岩深灰字 `#1f2a30`。
- 刪除標題「ICELAND 2027」附近背景嘅金色等高線（`--topo`）。
- Logo 重新設計：草圖比較中，未定案。
- 刪除首頁提示「按右上角「登入」才會顯示 H0–H5、D0、機票等私人資料。」。
