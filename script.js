const GAS_ENDPOINT = "https://script.google.com/macros/s/AKfycbw_WUfnA8F0YDNYae7i9vtMFGL36Mum5njQGGeniAsVDNB0vWuulCrDqdfrmCLWopbU/exec";
const STORAGE_KEY = "gmailReplyUser";

const loginView = document.querySelector("#loginView");
const messageView = document.querySelector("#messageView");
const loginForm = document.querySelector("#loginForm");
const messageForm = document.querySelector("#messageForm");
const userInput = document.querySelector("#userInput");
const messageInput = document.querySelector("#messageInput");
const signedInUser = document.querySelector("#signedInUser");
const loginStatus = document.querySelector("#loginStatus");
const messageStatus = document.querySelector("#messageStatus");
const loginButton = document.querySelector("#loginButton");
const sendButton = document.querySelector("#sendButton");
const logoutButton = document.querySelector("#logoutButton");

function setStatus(element, message, type = "") {
  element.textContent = message;
  element.classList.toggle("is-error", type === "error");
  element.classList.toggle("is-success", type === "success");
}

function showLogin() {
  sessionStorage.removeItem(STORAGE_KEY);
  signedInUser.textContent = "";
  messageInput.value = "";
  loginView.classList.remove("is-hidden");
  messageView.classList.add("is-hidden");
  userInput.focus();
}

function showMessage(user) {
  sessionStorage.setItem(STORAGE_KEY, user);
  signedInUser.textContent = user;
  loginView.classList.add("is-hidden");
  messageView.classList.remove("is-hidden");
  messageInput.focus();
}

async function callGas(payload) {
  const body = new URLSearchParams(payload);
  const response = await fetch(GAS_ENDPOINT, {
    method: "POST",
    body
  });

  if (!response.ok) {
    throw new Error("伺服器沒有回應，請稍後再試。");
  }

  const result = await response.json();
  if (!result.ok) {
    throw new Error(result.message || "操作失敗，請確認資料後再試。");
  }

  return result;
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const user = userInput.value.trim();

  if (!user) {
    setStatus(loginStatus, "請輸入使用者 Email。", "error");
    return;
  }

  loginButton.disabled = true;
  setStatus(loginStatus, "驗證中...");

  try {
    const result = await callGas({ action: "login", user });
    showMessage(result.user || user);
    setStatus(loginStatus, "");
    setStatus(messageStatus, "登入成功，可以輸入訊息。", "success");
  } catch (error) {
    setStatus(loginStatus, error.message, "error");
  } finally {
    loginButton.disabled = false;
  }
});

messageForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const user = sessionStorage.getItem(STORAGE_KEY);
  const message = messageInput.value.trim();

  if (!user) {
    showLogin();
    setStatus(loginStatus, "請重新登入。", "error");
    return;
  }

  if (!message) {
    setStatus(messageStatus, "請輸入訊息內容。", "error");
    return;
  }

  sendButton.disabled = true;
  setStatus(messageStatus, "送出中...");

  try {
    await callGas({ action: "sendMessage", user, message });
    messageInput.value = "";
    setStatus(messageStatus, "已收到你的訊息，確認信已寄出。", "success");
  } catch (error) {
    setStatus(messageStatus, error.message, "error");
  } finally {
    sendButton.disabled = false;
  }
});

logoutButton.addEventListener("click", () => {
  setStatus(loginStatus, "");
  setStatus(messageStatus, "");
  showLogin();
});

const rememberedUser = sessionStorage.getItem(STORAGE_KEY);
if (rememberedUser) {
  showMessage(rememberedUser);
} else {
  showLogin();
}
