# 驗證工具

`node tools/validate.js`：檢查行程資料完整性，只讀，唔會改任何檔案。加 `--all` 會列出全部提示同例外。

| 代碼 | 檢查內容 |
|---|---|
| S1 | 地點、車程段、可選行程、餐廳 ID 及引用（重複、缺失） |
| S2 | 座標範圍、導航連結、景點詳情 |
| S3 | 時間表、今日頁、地圖地點、搜尋一致 |
| S4 | J&J／T&D 版本完整，公眾版顯示 J&J |
| S5 | 公眾版冇內部內容（行程頁、總覽、今日頁）、唯讀、同管理者預覽一致 |
| S6 | 時間順序、重疊、自動計時提示 |
| S7 | 渲染、狀態及容錯（架構基線）：今日頁狀態獨立、總車程一致、首次載入＝重新渲染、既有改動及損壞 JSON、公眾版過濾出錯隔離 |

- ❌ FAIL＝錯誤，要處理；⚠️ WARN＝提示，可能合理；◇ 已知失敗＝已記錄、未修復嘅問題（唔計入錯誤）。
- 確認合理嘅提示，可以將報告入面嘅代碼加入 `tools/validate-exceptions.json`，例如 `{"S4:xlsthin:d12":"J&J 第 12 日本身只係自由活動"}`，之後會列做「例外」。
- 需要 Playwright 同 Chrome；路徑唔同可以用環境變數 `PW`、`CHROME` 指定。

## 執行
- `node tools/validate.js`：PASS 時 exit code 0，有 FAIL 時 1，工具本身出錯時 2。
- 全部檢查用 Playwright 喺本機開網站（390×844），約需幾分鐘；外部網絡全部封鎖，唔會連 Apps Script。
- 每個測試瀏覽器開始時清空 localStorage，再放入測試資料；唔會改你瀏覽器或手機入面嘅正式資料。

## S7 測試內容
| 測試 | 檢查 |
|---|---|
| 今日頁狀態 | 今日頁揀咗某日後，行程頁轉日子唔應改今日頁（`TODAY.d`） |
| 總車程 | 公眾版、管理者版（導航時間／行程預算）：時間表標題、頭條、車程統計、地圖路線卡、總覽、今日頁顯示同一數值；同一張卡唔應有兩個唔同總車程 |
| 重新渲染 | 首次載入、重新渲染、轉去第二日再返嚟，D5 時間表完全一樣 |
| 既有改動 | 預先放入 D5 改動：時間表同今日頁都用到，資料唔會被清走 |
| 損壞 JSON | 改動＋6 個損壞資料：冇 JS 錯誤、其他日子正常、D5 改動仍然顯示 |
| 過濾出錯 | 模擬公眾版過濾中途出錯（只喺測試入面），內部內容都唔應出現，而且有錯誤回報 |
| 遍歷出錯 | 模擬公眾版過濾遍歷某日途中出錯：嗰日用後備清理，唔顯示內部內容；後備都出錯就唔顯示嗰日 |
| 私人資料更新 | 模擬 Apps Script 回傳新私人資料：當次畫面即刻用新資料（舊文件唔再出現），唔會不停重載 |
| 兩頁一致 | 今日頁同行程頁每日路線名稱一樣；兩頁天氣格都有填（模擬日子） |
| 錯誤回報 | app.js 嘅 `ERR()` 會記入 `window.__ERRS`：正常情況應該係 0；損壞改動同過濾出錯應該有回報 |

## 已知失敗（`KNOWN`）
- 喺 `validate.js` 頂部 `KNOWN` 列出：代碼開頭符合就列做「◇ 已知失敗」並寫明預計修復階段，唔計入錯誤，結果仍然可以 PASS。
- 用嚟建立修復前 baseline：修復某項之後，將對應代碼由 `KNOWN` 刪走。如果已知失敗冇再出現但仍然留喺 `KNOWN`，報告會出提示提醒刪走。
- `KNOWN` 只用於已確認、有修復計劃嘅問題；合理而唔需要修嘅情況繼續用 `validate-exceptions.json`。

# CSS 外觀驗收工具（`snap2.js`／`cmp.js`／`trial.js`）

用嚟證明 CSS 清理「外觀零變化」：比較全頁截圖（逐 pixel）同所有元素嘅 computed style（連 `::before`／`::after`）。全部只讀，唔會改網站檔案。

- 依賴：Node 18+、Playwright。`PW`＝playwright 路徑（預設 `require('playwright')`），`CHROME`＝Chrome 路徑（唔設就用 Playwright 自帶）。
- `SITE`＝要測試嘅網站目錄（預設 repo 根目錄）。比較舊版本：`git archive <commit> | tar x -C <目錄>`，再用 `SITE=<目錄>`。
- 輸出（截圖、`r.json`）一定要放 repo 以外，`snap2.js` 會拒絕 repo 入面嘅輸出目錄。網站唔會載入 `tools/`，Service Worker 亦唔會快取（`sw.js` 只快取網站本身請求嘅檔案）。
- 穩定措施：固定時間 2027-09-20 10:00、封鎖外部網絡、唔用 Service Worker、每個畫面用新分頁、暫停動畫、computed style 排序、去走伺服器 port。
- 測試資料只放喺測試瀏覽器 localStorage（假角色），冇登入憑證。

| 工具 | 用途 |
|---|---|
| `snap2.js <輸出目錄> [設定.json]` | 影快照。預設 41 個畫面：管理者／公眾版 × 淺色／深色 390px（首頁、今日、準備、預算、預算展開、D2、D5、D9）＋ 1280／800px |
| `cmp.js <baseline1> <baseline2> <修改後>` | baseline 兩次要一樣（穩定），修改後要同 baseline 一樣；全部通過 exit 0 |
| `trial.js <候選.json> <結果.json> [設定.json]` | 喺瀏覽器 CSSOM 暫時改規則（`op`：`flag` 拎走 `!important`、`del` 刪宣告），篩選邊啲候選唔影響 computed style。`MODE=group` 成批試、有差異就對半拆；`SCOPE=<selector>` 只比較某部分。**只係篩選，最後一定要改 style.css 再用 snap2／cmp 驗收** |
| `snap-views.js` | 共用：打開指定畫面（`home`、`today`、`dN`、`budgetx`、`budgetedit`、`<畫面>@hover=<CSS>` 等） |

設定格式：`[["owner","light",390,["home","d5"]],["pub","dark",1280,["budget"]]]`

典型流程：
```
SITE=/tmp/base node tools/snap2.js /tmp/s/b1
SITE=/tmp/base node tools/snap2.js /tmp/s/b2
node tools/snap2.js /tmp/s/after          # 改咗 style.css 之後
node tools/cmp.js /tmp/s/b1 /tmp/s/b2 /tmp/s/after
node tools/validate.js
```

# 私人文件本機化測試（`docdl-test.js`）

`node tools/docdl-test.js`：用假 Apps Script 回應同假 PDF 測試下載、IndexedDB 儲存、狀態、全部下載、失敗保留舊檔、deny、大小不符、有新版、本機開啟、優先開本機、刪除、清除全部、同檔去重、離線提示、權限撤回、切換使用者及登入失效清除，文件只喺網站內開（冇 Google Drive 連結），同埋 admin／團員身分都有功能。只讀，冇真文件或登入憑證；PASS exit 0，FAIL exit 1。Playwright 路徑唔同可以用 `PW`、`CHROME`。
