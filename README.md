# Gmail Reply Message Web App

這是一個互動式 RWD 網頁範例，使用 Google Apps Script 驗證 Google Sheet 內的 `user` 欄位。登入成功後，使用者可以送出訊息，系統會把訊息寫回同一列的 `message` 欄位，並寄 Gmail 確認信通知使用者已收到訊息。

## 檔案

- `index.html`：登入畫面與訊息輸入畫面
- `styles.css`：RWD 版面與視覺樣式
- `script.js`：呼叫 Google Apps Script 的前端 JavaScript
- `Code.gs`：Google Apps Script 後端程式

## Google Sheet 格式

Google Sheet ID：

```text
XXXXXXgggggaaaaaaaaa
```

`Sheet1` 第一列至少需要這些欄位：

```text
user | message
```

如果有另外建立 `email` 欄位，確認信會寄到 `email` 欄位；如果沒有 `email` 欄位，會寄到 `user` 欄位，所以 `user` 建議直接放 Gmail / Email。

## Google Apps Script 部署

1. 開啟 [Google Apps Script](https://script.google.com/)。
2. 建立新專案。
3. 將 `Code.gs` 的內容貼到 Apps Script 編輯器。
4. 確認 `SHEET_ID` 是你的 Google Sheet ID。
5. 部署為 Web App。
6. 執行身分選擇「我」。
7. 存取權限依需求選擇，例如「任何知道連結的人」。
8. 第一次執行時授權 Spreadsheet 與 MailApp 權限。

部署網址目前設定為：

```text
https://script.google.com/macros/s/ssssssssssssssss/exec
```

如果你重新部署後 URL 不同，請更新 `script.js` 內的 `GAS_ENDPOINT`。

## 使用方式

直接用瀏覽器開啟 `index.html`，輸入 Sheet1 `user` 欄位內存在的 Email，即可進入訊息畫面。

## GitHub Pages

此專案已準備使用 GitHub Pages 發布，網站網址：

```text
https://opticdesigner.github.io/Aicodex1/
```

發布來源使用 `gh-pages` 分支根目錄。
