# 楚漢相爭 RPG：劉邦五幕闖關

國小高年級歷史選擇式角色扮演網頁遊戲。玩家扮演劉邦，經歷鴻門宴、漢王與棧道、蕭何追韓信、楚漢對峙、垓下之戰五幕。

- 老師白板：https://frankwang570208-create.github.io/chuhan-rpg/
- 學生平板：掃白板上的 QR code（`student.html?room=房號`）

## 模式
- **個人模式**：每幕三個抉擇，改變「民心」「漢軍士氣」，選錯太多會遊戲結束。
- **全班白板模式**：4～6 組；老師按「討論計時」後才能作答；揭曉計分、劇情照史書走、選錯後果框、排行榜。
- **學生平板連線**（全班模式右下「開啟學生平板連線」）：每人一台平板掃 QR 加入（房號、座號、名字、組別）；計時開始後組員點選項「建議」，小隊長看到建議後送出本組答案，白板自動收到；每題輪換小隊長；揭曉後平板顯示史書做法與得分。老師也可以在白板上手動代按。

## 連線設定（Firebase，只需做一次）
1. https://console.firebase.google.com → 新增專案（例如 chuhan-rpg）。
2. 建構 → Authentication → 開始使用 → 登入方式 → 啟用「匿名」。
3. 建構 → Realtime Database → 建立資料庫（位置選 asia-southeast1 新加坡）→ 鎖定模式。
4. Realtime Database → 規則 → 貼上 `firebase-rules.json` 的內容 → 發布。
5. 專案設定 → 一般 → 你的應用程式 → 新增網頁應用程式 → 複製 `firebaseConfig`，貼到 `sync.js` 的 `window.FIREBASE_CONFIG`。

本機測試（不需 Firebase）：白板開 `index.html?local=1`，學生分頁開 `student.html?room=房號&local=1`（同一台電腦的瀏覽器分頁）。

注意：claude.ai 的網頁預覽會擋外部連線，學生平板連線請用 GitHub 網址。
