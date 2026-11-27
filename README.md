# 直播點名網站：部署說明（Firebase + GitHub + Vercel）

## 檔案說明
| 檔案 | 用途 | 需要修改嗎 |
|---|---|---|
| index.html | 網站本體（前台 / 後台 / 直播畫面） | 不用 |
| firebase-shim.js | Google 登入與即時資料庫連接 | 不用 |
| config.js | Firebase 專案設定、管理員名單 | **要** |
| firestore.rules | 資料庫安全規則（貼到 Firebase 主控台） | **要**（管理員名單） |
| vercel.json | Vercel 快取設定 | 不用 |

## 一、Firebase（登入與資料庫）
1. 到 https://console.firebase.google.com 建立專案（建議用公司的 Google 帳號）。
2. 專案首頁點「</>」新增網頁應用程式，複製畫面上的 `firebaseConfig`，貼到 `config.js`。
3. 左側「Authentication」→ 開始使用 →「Sign-in method」→ 啟用「Google」。
4. 左側「Firestore Database」→ 建立資料庫 → 位置選 `asia-east1`（台灣）→ 正式版模式。
5. Firestore →「規則」分頁 → 把 `firestore.rules` 全部內容貼上（先把管理員 email 改成你的）→ 發布。
6. `config.js` 的 `ADMIN_EMAILS` 填上同樣的管理員 Google 帳號。

## 二、GitHub（放程式碼）
1. 登入 https://github.com → 右上角「+」→ New repository → 取名（例如 `rollcall`）→ Create repository。
2. 在新 repo 頁面點「uploading an existing file」，把所有檔案拖進去 → Commit changes。

## 三、Vercel（上線網址）
1. 到 https://vercel.com 用 GitHub 帳號登入。
2. Add New → Project → Import 剛剛的 repo（看不到的話，點「Adjust GitHub App Permissions」授權）。
3. Framework Preset 選「Other」，其他不用改 → Deploy。
4. 完成後會拿到 `https://專案名.vercel.app` 網址。

## 四、回 Firebase 加授權網域（沒做會無法登入）
Authentication →「設定」→「已授權網域」→ 新增 `專案名.vercel.app`（之後綁公司網域也要加）。

## 五、三個網址
- 前台（觀眾）：`https://專案名.vercel.app`
- 後台（主播）：`https://專案名.vercel.app/#admin`（需用管理員帳號登入）
- 直播畫面：`https://專案名.vercel.app/#stream`（**不需登入**，可直接放 OBS「瀏覽器來源」）

第一次上線是全新資料庫：請先到後台設定標題、機率、特別獎並上傳圖片。

## 之後要修改
在 GitHub 上編輯或重新上傳檔案，Vercel 會自動重新部署，約 1 分鐘生效。

## 注意事項
- **新增或移除管理員**：`config.js` 和 Firebase 主控台的規則兩邊都要改。
- **App 內建瀏覽器**：YouTube / Twitch 等 App 內開啟的網頁，Google 會擋登入，請觀眾改用 Chrome 或 Safari。
- **後台保持開啟**：召喚期間分數由後台寫入，主播後台請保持開著，且只用一個後台視窗操作。
- **Vercel 方案**：Hobby（免費）方案限非商業個人使用，公司活動請使用 Pro 方案，或改用 Firebase Hosting。
- **Firebase 用量**：免費方案有每日讀寫上限。同時在線人數多時讀取量會快速增加，正式活動前建議升級 Blaze 方案並設定預算警示。
