# 私人文件本機化（Apps Script + IndexedDB）實作計劃

狀態：**計劃，未批准，未有任何程式修改**
Branch：`priv-docs`（由 `main` 0349695 開出，唔包含 `offline-fix`）

## 0. 目標及原則
- Google Drive 只作為**來源及備份**；旅行時喺網站內打開已下載嘅 PDF，唔需要 Drive app，亦唔需要網絡。
- 沿用現有架構：
  - Gmail 登入加登入鑰匙 `iceland-gsk`；
  - Apps Script `CONTENT_URL`；
  - 私人資料 `PRIV.DOCS`；
  - `DOCX` 模組；
  - 文件彈出框 `#docDlg`。
- 唔加第三方套件，包括 pdf.js。私人文件唔會放入 repository，亦唔會放入 Service Worker cache。
- 新功能先用開關收埋，只限 owner 使用，或者要網址帶 `#docdl` 先出現。咁 merge 之後就可以喺 iPhone 實機驗收，唔會影響其他人。驗收通過之後先全面開放。

## 1. 現況（已核對）
| 項目 | 現況 |
|---|---|
| 文件資料 | `gpull` 傳回私人資料，分段存入 localStorage `iceland-priv-N` |
| 文件項目 | `{id,type,d,t,...,qr:[dataURI],img:[dataURI],files:[[名稱,Drive網址]],link}` |
| PDF | 只有 Drive 連結，要喺 Google 登入咗嘅情況下先開到 |
| 登入失效 | `gpull` 傳回 `err:"sess"` 時會清走 gsk，並執行 `privWipe()` |
| 登出 | `logoutLocal()` 會通知 `gout`，並清走身分同 `iceland-priv-*` |
| Service Worker | 只處理同網域嘅 GET；POST 去 Apps Script 唔會經 SW。啟用新版時會刪除所有舊 cache |
| Apps Script 原始碼 | **唔喺 repo**。我未見過伺服器點樣按使用者篩選 `DOCS`，需要你提供或者確認 |

## 2. 資料設計

### 2.1 Apps Script（只限伺服器）
- 喺 `gpull` 嘅 `DOCS[*].files` 每個檔案加入 metadata：
  `{k:"<docId>:<idx>", n:名稱, size:bytes, mt:最後修改時間(ISO), mime}`
  - `size` 同 `mt` 嚟自 `DriveApp.getFileById(id).getSize()/getLastUpdated()`。
  - Drive 網址保留，作為後備。
- 新增 `op:"gfile"`：
  - 請求：`{op:"gfile", sk, k}`；
  - 回應：`{ok:1, k, n, mime, size, mt, b64}`，或者 `{err:"sess"|"deny"|"big"|"gone"|"fail"}`。
- **權限（第 5 點）**：
  - 用戶端只會送 `k`，即文件 id 加檔案序號，永遠唔會送 Drive fileId。
  - 伺服器用 `sk` 搵返使用者，重新計算**呢個使用者**嘅 `DOCS` 清單，確認 `k` 喺清單入面，先至用伺服器自己記錄嘅 fileId 讀檔。
  - 唔喺清單就回應 `deny`。
- 單一檔案上限暫定 **15 MB**（原檔大小），超過就回應 `big`，用戶端改用 Drive 後備。

### 2.2 用戶端 IndexedDB
- 資料庫 `iceland-docs`，有兩個 store：
  - `files`：key 係 `k`，值係 `{k, blob, n, mime, size, mt, at:下載時間, owner:hash(email)}`；
  - `meta`：記錄 `owner:hash(email)`，用嚟偵測切換使用者。
- 原生 IndexedDB，大約 60 行包裝：`open / get / put / del / clear / list`。
- 要求永久儲存：用 `navigator.storage.persist()`（Safari 17+ 支援），結果只用嚟提示，唔會阻止下載。

## 3. 功能

### 3.1 下載（第 1、2、4 點）
- 每個檔案一個「下載」或「更新」掣；文件清單頂部加一個「全部下載」。
- **一個檔案一個請求，逐個依次下載**，唔會同時發出：咁可以避開 Apps Script 同時執行上限，失敗亦只影響單一檔案。
- 狀態：`未下載 / 下載中 / 已下載（大小 · 最後更新日期） / 有新版 / 失敗（原因）`。
  - 比較 `mt`：伺服器版本比本機新，就顯示「有新版」。
  - 全部下載會顯示進度，例如「3/8」。
- **更新失敗保留舊檔**：新檔要完整收到，base64 解碼成功、大小一致，先至一次過 `put` 覆蓋。任何錯誤都唔會刪除舊檔。
- 網絡中斷、逾時（每個檔案 60 秒）同 `fail`：只標示失敗，可以重試；唔會自動重試超過 1 次。

### 3.2 開啟（第 3、8 點）
- 開啟次序：本機有檔就開本機 → 冇就有網絡時開 Drive 連結 → 再唔得就顯示「未下載，需要網絡」。
- iPhone 閱讀方式要**實機原型測試先決定**，候選三個：
  - A. 網站內全螢幕 `<dialog>`，用 `<iframe src=blob:>` 顯示，有自己嘅「關閉」掣。
  - B. `<a href=blob: download>` 交俾 iOS「快速查看」（Quick Look），有系統「完成」掣。
  - C. 新分頁開 `blob:` 網址。
  - 風險：加入主畫面版本冇網址列，C 可能令使用者卡住，冇得返回；A 喺部分 iOS 版本只顯示第一頁或者唔可以縮放。
- 決定標準：
  - 所有頁都睇到，而且可以放大；
  - 一定有關閉或返回，返回之後留喺原本頁面；
  - 飛行模式下開得到；
  - Safari 分頁版同主畫面版都通過。
- 用完即刻 `URL.revokeObjectURL`。

### 3.3 容量管理（第 9 點）
- 「帳戶及備份」加「本機文件」一區：
  - 總大小加 `navigator.storage.estimate()` 嘅可用空間；
  - 逐個刪除；
  - 「清除全部本機文件」，要確認先執行。
- 下載前先檢查估計可用空間，唔夠就停止並提示。

### 3.4 安全處理（第 6 點）
| 情況 | 處理 |
|---|---|
| 主動登出 | `logoutLocal()` 加 `docClear()`，清走整個 `iceland-docs` |
| 登入失效（`err:"sess"`） | `privWipe()` 加 `docClear()` |
| 離線 | **唔會清除**（同現有私人資料一樣），旅途中冇網絡都唔會失去文件 |
| 切換使用者 | 登入成功之後比較 `meta.owner`；唔同就先清除再用 |
| 權限被撤回 | 每次 `gpull` 成功之後，刪除本機有但新清單冇嘅 `k` |
| 唔係 owner/real/docs 角色 | 唔顯示下載功能 |
- 限制：本機檔案**冇加密**，拎到解咗鎖部手機嘅人就睇到，同截圖嘅風險一樣。前端隱藏唔等於安全隔離，真正嘅權限檢查喺 Apps Script。

### 3.5 Service Worker（第 10 點）
- 文件只放 IndexedDB，**唔放 Cache API**。SW `activate` 只會刪除 caches，唔會掂 IndexedDB，所以更新 SW 唔會影響已下載嘅文件。
- `sw.js` 預計唔使改；如果改咗 `app.js`，照例將 cache 版本加一。

## 4. Apps Script 限制評估（第 7 點）
| 項目 | 限制（Google 公開資料，實作前再核對） | 對策 |
|---|---|---|
| 每次執行時間 | 6 分鐘 | 一次只傳一個檔案，15 MB 以內約數秒 |
| 回應大小 | 冇明確上限，實際大約 50 MB | base64 會令大小增加約 33%，所以單檔上限 15 MB |
| 同時執行 | 每位使用者大約 30 個 | 用戶端逐個依次下載 |
| 每日配額 | 個人帳戶有 URL Fetch 同 Drive 讀取配額，7 人用量遠低於上限 | 失敗就回應 `fail`，用戶端標示可重試 |
| 重新部署 | 改 Apps Script 要新增部署版本；`CONTENT_URL` 不變 | 由你喺 Apps Script 介面貼上並部署 |
- 風險：
  - 現有 `gpull` 回應會略為增加，因為多咗 metadata，每個檔案幾十 bytes。
  - 讀取 metadata 要逐個 `getFileById`，檔案多嘅時候 `gpull` 會慢少少，可以用 `CacheService` 快取 6 小時。

## 5. 修改檔案
| 檔案 | 內容 |
|---|---|
| Apps Script（唔喺 repo） | `gpull` 加 metadata；新增 `gfile` 同權限檢查。我提供程式碼，由你貼上 |
| `app.js` | IndexedDB 包裝；`DOCX.open` 改為優先開本機；下載、狀態、全部下載；容量區；`privWipe`、`logoutLocal`、`gRefresh` 加清除或對比 |
| `style.css` | 狀態標籤同進度，沿用現有 `.mini`、`.dfile`、`.tok`、design tokens；唔加 `!important` |
| `sw.js` | 只係 cache 版本加一 |
| `tools/validate.js` | 可能加一項：私人資料唔可以喺 repo 檔案出現（例如 base64 PDF、Drive fileId） |
| `tools/` 測試腳本 | 新增一個 Playwright 測試，用假 `CONTENT_URL` 回應，**唔用真文件** |

## 6. 測試方案
- **自動（Playwright，模擬 Apps Script）**：
  1. 單一下載、全部下載、狀態、大小、日期都正確。
  2. 模擬回應 `fail` 或逾時：舊檔保留，狀態顯示失敗。
  3. 模擬回應 `deny`：唔會寫入檔案；清單移除咗嘅 `k` 會由本機刪除。
  4. `err:"sess"`、登出、切換使用者：`iceland-docs` 被清空。
  5. 離線：開到本機檔案，唔會清除。
  6. SW 由 v→v+1 更新：IndexedDB 保留。
  7. 容量顯示同清除功能。
  8. 公眾版或 pending 角色：冇下載功能。
- **Apps Script（要你配合）**：用自己帳戶同一個無權限帳戶各試一次 `gfile`；試一個大過 15 MB 嘅檔。
- **iPhone 實機（要你配合）**：
  - Safari 分頁版同主畫面版，各試 A/B/C 三種開法；
  - 飛行模式下開檔，關閉之後返回原頁；
  - 刪除 app 再加返之後嘅情況（預期要重新下載）。
- 未實機測試嘅項目，一律標示「未驗證」。

## 7. 建議分階段（每階段等你批准）
1. **iPhone 閱讀原型**：只加隱藏開關，用一個假 PDF（唔係私人文件）測試 A/B/C 三種開法，揀定閱讀方式。
2. **Apps Script**：`gpull` metadata 加 `gfile` 同權限檢查，你部署之後用兩個帳戶測試。
3. **用戶端下載、儲存、狀態**，加自動測試。
4. **開啟優先次序、安全清除、容量管理**，加自動測試。
5. 手機驗收 → merge → 移除開關。

## 8. 需要你決定或提供
- Apps Script 現有程式碼：我需要知道 `DOCS` 係咪已經按使用者篩選，同埋檔案點樣對應 Drive fileId。
- 單檔上限 15 MB 是否接受。
- 是否接受本機檔案唔加密（同截圖風險一樣）。
