const SHEET_ID = "XXXXXXgggggaaaaaaaaa";
const SHEET_NAME = "Sheet1";
const USER_HEADER = "user";
const MESSAGE_HEADER = "message";
const EMAIL_HEADER = "email";

function doPost(e) {
  try {
    const params = e && e.parameter ? e.parameter : {};
    const action = String(params.action || "").trim();

    if (action === "login") {
      return jsonResponse(loginUser_(params.user));
    }

    if (action === "sendMessage") {
      return jsonResponse(saveMessageAndReply_(params.user, params.message));
    }

    return jsonResponse({
      ok: false,
      message: "未知的操作。"
    });
  } catch (error) {
    return jsonResponse({
      ok: false,
      message: error.message || "伺服器發生錯誤。"
    });
  }
}

function doGet() {
  return jsonResponse({
    ok: true,
    message: "Google Apps Script is running."
  });
}

function loginUser_(user) {
  const cleanUser = normalize_(user);
  if (!cleanUser) {
    return {
      ok: false,
      message: "請輸入使用者 Email。"
    };
  }

  const match = findUserRow_(cleanUser);
  if (!match) {
    return {
      ok: false,
      message: "找不到此使用者，請確認 Email 是否已登錄。"
    };
  }

  return {
    ok: true,
    user: match.user
  };
}

function saveMessageAndReply_(user, message) {
  const cleanUser = normalize_(user);
  const cleanMessage = String(message || "").trim();

  if (!cleanUser) {
    return {
      ok: false,
      message: "請重新登入。"
    };
  }

  if (!cleanMessage) {
    return {
      ok: false,
      message: "請輸入訊息內容。"
    };
  }

  const match = findUserRow_(cleanUser);
  if (!match) {
    return {
      ok: false,
      message: "找不到此使用者，請重新登入。"
    };
  }

  const sheet = match.sheet;
  sheet.getRange(match.row, match.messageColumn).setValue(cleanMessage);
  sheet.getRange(match.row, match.messageColumn).setNote("Last updated: " + new Date().toISOString());

  const recipient = match.email || match.user;
  MailApp.sendEmail({
    to: recipient,
    subject: "已收到你的訊息",
    body: [
      "您好，",
      "",
      "我們已收到你輸入的訊息：",
      cleanMessage,
      "",
      "此信件由 Google Apps Script 自動寄出。"
    ].join("\n")
  });

  return {
    ok: true,
    message: "訊息已儲存並寄出確認信。"
  };
}

function findUserRow_(user) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error("找不到工作表：" + SHEET_NAME);
  }

  const values = sheet.getDataRange().getValues();
  if (values.length < 2) {
    throw new Error("Sheet1 沒有可驗證的使用者資料。");
  }

  const headers = values[0].map(function(header) {
    return normalize_(header);
  });
  const userIndex = headers.indexOf(USER_HEADER);
  const messageIndex = headers.indexOf(MESSAGE_HEADER);
  const emailIndex = headers.indexOf(EMAIL_HEADER);

  if (userIndex === -1) {
    throw new Error("Sheet1 第一列必須包含 user 欄位。");
  }

  if (messageIndex === -1) {
    throw new Error("Sheet1 第一列必須包含 message 欄位。");
  }

  for (let i = 1; i < values.length; i += 1) {
    const rowUser = normalize_(values[i][userIndex]);
    if (rowUser === user) {
      return {
        sheet: sheet,
        row: i + 1,
        user: String(values[i][userIndex]).trim(),
        email: emailIndex === -1 ? "" : String(values[i][emailIndex] || "").trim(),
        messageColumn: messageIndex + 1
      };
    }
  }

  return null;
}

function normalize_(value) {
  return String(value || "").trim().toLowerCase();
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
