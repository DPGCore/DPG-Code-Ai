"use strict";

/* =====================================================
   DPG CODE AI
   Browser-only API storage using localStorage
===================================================== */


/* ================= ELEMENTS ================= */

const chat = document.getElementById("chat");
const welcome = document.getElementById("welcome");

const promptBox = document.getElementById("prompt");
const sendBtn = document.getElementById("sendBtn");

const themeBtn = document.getElementById("themeBtn");
const newChatBtn = document.getElementById("newChatBtn");
const settingsBtn = document.getElementById("settingsBtn");

const settingsModal = document.getElementById("settingsModal");
const closeSettings = document.getElementById("closeSettings");

const saveSettingsBtn =
  document.getElementById("saveSettingsBtn");

const testApiBtn =
  document.getElementById("testApiBtn");

const removeApiBtn =
  document.getElementById("removeApiBtn");

const apiStatus =
  document.getElementById("apiStatus");

const aiNameInput =
  document.getElementById("aiName");

const apiUrlInput =
  document.getElementById("apiUrl");

const apiKeyInput =
  document.getElementById("apiKey");

const modelInput =
  document.getElementById("modelName");


/* ================= STORAGE KEYS ================= */

const STORAGE = {
  aiName: "dpg-ai-name",
  apiUrl: "dpg-api-url",
  apiKey: "dpg-api-key",
  model: "dpg-model",
  theme: "dpg-theme"
};


/* ================= THEME ================= */

function loadTheme() {

  const theme =
    localStorage.getItem(STORAGE.theme);

  if (theme === "dark") {

    document.body.classList.add("dark");

    themeBtn.textContent = "☀️";

  } else {

    document.body.classList.remove("dark");

    themeBtn.textContent = "🌙";

  }
}

loadTheme();


themeBtn.addEventListener("click", () => {

  const isDark =
    document.body.classList.toggle("dark");

  localStorage.setItem(
    STORAGE.theme,
    isDark ? "dark" : "light"
  );

  themeBtn.textContent =
    isDark ? "☀️" : "🌙";
});


/* ================= SETTINGS ================= */

function openSettings() {

  /*
    IMPORTANT:
    Values are loaded from localStorage.
    Nothing gets deleted just by opening Settings.
  */

  aiNameInput.value =
    localStorage.getItem(STORAGE.aiName) ||
    "DPG Code AI";

  apiUrlInput.value =
    localStorage.getItem(STORAGE.apiUrl) ||
    "";

  apiKeyInput.value =
    localStorage.getItem(STORAGE.apiKey) ||
    "";

  modelInput.value =
    localStorage.getItem(STORAGE.model) ||
    "";

  apiStatus.textContent = "";

  settingsModal.classList.remove("hidden");
}


function closeSettingsModal() {

  settingsModal.classList.add("hidden");
}


settingsBtn.addEventListener(
  "click",
  openSettings
);


closeSettings.addEventListener(
  "click",
  closeSettingsModal
);


/* Click outside modal to close */

settingsModal.addEventListener(
  "click",
  (event) => {

    if (event.target === settingsModal) {
      closeSettingsModal();
    }

  }
);


/* ESC closes settings */

document.addEventListener(
  "keydown",
  (event) => {

    if (
      event.key === "Escape" &&
      !settingsModal.classList.contains("hidden")
    ) {

      closeSettingsModal();

    }

  }
);


/* ================= SAVE API ================= */

saveSettingsBtn.addEventListener(
  "click",
  saveAPI
);


function saveAPI() {

  const aiName =
    aiNameInput.value.trim();

  const apiUrl =
    apiUrlInput.value.trim();

  const apiKey =
    apiKeyInput.value.trim();

  const model =
    modelInput.value.trim();


  if (!apiUrl) {

    showStatus(
      "❌ Enter an API URL.",
      true
    );

    return;
  }


  if (!model) {

    showStatus(
      "❌ Enter a model name.",
      true
    );

    return;
  }


  /*
    SAVE everything.

    Nothing will remove these values
    unless Remove API is pressed.
  */

  localStorage.setItem(
    STORAGE.aiName,
    aiName || "DPG Code AI"
  );

  localStorage.setItem(
    STORAGE.apiUrl,
    apiUrl
  );

  localStorage.setItem(
    STORAGE.apiKey,
    apiKey
  );

  localStorage.setItem(
    STORAGE.model,
    model
  );


  showStatus(
    "✅ API saved successfully."
  );
}


/* ================= REMOVE API ================= */

removeApiBtn.addEventListener(
  "click",
  removeAPI
);


function removeAPI() {

  const confirmed =
    window.confirm(
      "Are you sure you want to remove the saved API?"
    );


  if (!confirmed) {
    return;
  }


  /*
    Remove ONLY API configuration.
    Theme and AI name remain saved.
  */

  localStorage.removeItem(
    STORAGE.apiUrl
  );

  localStorage.removeItem(
    STORAGE.apiKey
  );

  localStorage.removeItem(
    STORAGE.model
  );


  /*
    Clear visible fields too.
  */

  apiUrlInput.value = "";
  apiKeyInput.value = "";
  modelInput.value = "";


  showStatus(
    "🗑️ API removed successfully."
  );
}


/* ================= STATUS ================= */

function showStatus(message, isError = false) {

  apiStatus.textContent = message;

  apiStatus.style.color =
    isError
      ? "var(--danger)"
      : "var(--muted)";
}


/* ================= API TEST ================= */

testApiBtn.addEventListener(
  "click",
  testAPI
);


async function testAPI() {

  const apiUrl =
    apiUrlInput.value.trim();

  const apiKey =
    apiKeyInput.value.trim();

  const model =
    modelInput.value.trim();


  if (!apiUrl) {

    showStatus(
      "❌ Enter an API URL.",
      true
    );

    return;
  }


  if (!model) {

    showStatus(
      "❌ Enter a model name.",
      true
    );

    return;
  }


  testApiBtn.disabled = true;

  showStatus(
    "Testing API connection..."
  );


  try {

    const response =
      await fetch(apiUrl, {

        method: "POST",

        headers: buildHeaders(apiKey),

        body: JSON.stringify({

          model: model,

          messages: [
            {
              role: "user",
              content: "Reply only with OK."
            }
          ],

          temperature: 0

        })

      });


    if (!response.ok) {

      throw await createAPIError(response);
    }


    const data =
      await response.json();

    const answer =
      extractAIResponse(data);


    if (!answer) {

      throw new Error(
        "API connected, but returned no readable answer."
      );
    }


    showStatus(
      "✅ API connection works."
    );


  } catch (error) {

    showStatus(
      "❌ " + error.message,
      true
    );

  } finally {

    testApiBtn.disabled = false;

  }
}


/* ================= HEADERS ================= */

function buildHeaders(apiKey) {

  const headers = {
    "Content-Type": "application/json"
  };


  if (apiKey) {

    headers["Authorization"] =
      `Bearer ${apiKey}`;

  }


  return headers;
}


/* ================= API ERROR ================= */

async function createAPIError(response) {

  let message =
    `API request failed (${response.status})`;


  try {

    const data =
      await response.json();


    if (data?.error) {

      if (
        typeof data.error === "string"
      ) {

        message = data.error;

      } else {

        message =
          data.error.message ||
          message;

      }

    }

  } catch (_) {
    // Server didn't return JSON.
  }


  return new Error(message);
}


/* ================= SEND ================= */

sendBtn.addEventListener(
  "click",
  sendMessage
);


promptBox.addEventListener(
  "keydown",
  (event) => {

    /*
      Enter = Send
      Shift + Enter = New line
    */

    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {

      event.preventDefault();

      sendMessage();

    }

  }
);


/* ================= AUTO RESIZE ================= */

promptBox.addEventListener(
  "input",
  autoResize
);


function autoResize() {

  promptBox.style.height = "auto";

  promptBox.style.height =
    Math.min(
      promptBox.scrollHeight,
      150
    ) + "px";
}


/* ================= SEND MESSAGE ================= */

async function sendMessage() {

  const text =
    promptBox.value.trim();


  if (!text || sendBtn.disabled) {
    return;
  }


  const apiUrl =
    localStorage.getItem(
      STORAGE.apiUrl
    );

  const apiKey =
    localStorage.getItem(
      STORAGE.apiKey
    ) || "";

  const model =
    localStorage.getItem(
      STORAGE.model
    );


  /*
    No API:
    open Settings instead of creating
    a fake AI response.
  */

  if (!apiUrl || !model) {

    openSettings();

    showStatus(
      "Add your API URL and model to start chatting."
    );

    return;
  }


  welcome.style.display = "none";


  addUserMessage(text);


  promptBox.value = "";

  autoResize();


  sendBtn.disabled = true;


  const loading =
    addLoadingMessage();


  try {

    const response =
      await fetch(apiUrl, {

        method: "POST",

        headers: buildHeaders(apiKey),

        body: JSON.stringify({

          model: model,

          messages: [

            {
              role: "system",

              content:
                `
You are DPG Code AI.

You are a helpful AI assistant
specialized in programming and general questions.

Give clear and accurate answers.

For coding requests:
- Understand the request.
- Provide clean code.
- Check obvious syntax errors.
- Check obvious logic problems.
- Do not claim code is guaranteed perfect.
`
            },

            {
              role: "user",
              content: text
            }

          ]

        })

      });


    if (!response.ok) {

      throw await createAPIError(response);

    }


    const data =
      await response.json();


    const answer =
      extractAIResponse(data);


    if (!answer) {

      throw new Error(
        "The API returned an empty response."
      );

    }


    loading.remove();


    addAIMessage(answer);


  } catch (error) {

    loading.remove();


    addAIMessage(
      "❌ " + error.message
    );


  } finally {

    sendBtn.disabled = false;

    promptBox.focus();

  }
}


/* ================= EXTRACT RESPONSE ================= */

function extractAIResponse(data) {

  /*
    OpenAI-compatible format
  */

  if (
    typeof data?.choices?.[0]?.message?.content ===
    "string"
  ) {

    return data.choices[0]
      .message
      .content
      .trim();

  }


  /*
    Some APIs return output_text
  */

  if (
    typeof data?.output_text === "string"
  ) {

    return data.output_text.trim();

  }


  /*
    Some APIs return output[]
  */

  if (
    Array.isArray(data?.output)
  ) {

    const parts = [];


    for (const item of data.output) {

      if (!Array.isArray(item?.content)) {
        continue;
      }


      for (const part of item.content) {

        if (
          typeof part?.text === "string"
        ) {

          parts.push(part.text);

        }

      }

    }


    if (parts.length) {

      return parts.join("\n").trim();

    }

  }


  return "";
}


/* ================= USER MESSAGE ================= */

function addUserMessage(text) {

  const wrapper =
    document.createElement("div");

  wrapper.className =
    "message user-message";


  const content =
    document.createElement("div");

  content.className =
    "message-content";


  const textElement =
    document.createElement("div");

  textElement.className =
    "message-text";

  textElement.textContent =
    text;


  content.appendChild(
    textElement
  );

  wrapper.appendChild(
    content
  );

  chat.appendChild(
    wrapper
  );


  scrollToBottom();
}


/* ================= LOADING ================= */

function addLoadingMessage() {

  const wrapper =
    document.createElement("div");

  wrapper.className =
    "message";


  const avatar =
    document.createElement("div");

  avatar.className =
    "avatar";

  avatar.textContent =
    "🐉";


  const content =
    document.createElement("div");

  content.className =
    "message-content";


  const name =
    document.createElement("div");

  name.className =
    "message-name";

  name.textContent =
    getAIName();


  const loading =
    document.createElement("div");

  loading.className =
    "message-text";


  loading.innerHTML =
    `
      <span class="loading-dots">
        <span></span>
        <span></span>
        <span></span>
      </span>
    `;


  content.appendChild(name);
  content.appendChild(loading);

  wrapper.appendChild(avatar);
  wrapper.appendChild(content);

  chat.appendChild(wrapper);

  scrollToBottom();


  return wrapper;
}


/* ================= AI MESSAGE ================= */

function addAIMessage(text) {

  const wrapper =
    document.createElement("div");

  wrapper.className =
    "message";


  const avatar =
    document.createElement("div");

  avatar.className =
    "avatar";

  avatar.textContent =
    "🐉";


  const content =
    document.createElement("div");

  content.className =
    "message-content";


  const name =
    document.createElement("div");

  name.className =
    "message-name";

  name.textContent =
    getAIName();


  const messageText =
    document.createElement("div");

  messageText.className =
    "message-text";


  renderResponse(
    messageText,
    text
  );


  const actions =
    document.createElement("div");

  actions.className =
    "message-actions";


  /* Copy */

  const copyButton =
    document.createElement("button");

  copyButton.textContent =
    "📋 Copy";


  copyButton.addEventListener(
    "click",
    async () => {

      try {

        await navigator.clipboard.writeText(
          text
        );

        copyButton.textContent =
          "✓ Copied";

        setTimeout(() => {

          copyButton.textContent =
            "📋 Copy";

        }, 1200);

      } catch (_) {

        copyButton.textContent =
          "Copy failed";

      }

    }
  );


  /* Regenerate */

  const regenerateButton =
    document.createElement("button");

  regenerateButton.textContent =
    "↻ Regenerate";


  regenerateButton.addEventListener(
    "click",
    regenerateLastMessage
  );


  actions.appendChild(copyButton);
  actions.appendChild(regenerateButton);


  content.appendChild(name);
  content.appendChild(messageText);
  content.appendChild(actions);

  wrapper.appendChild(avatar);
  wrapper.appendChild(content);

  chat.appendChild(wrapper);


  scrollToBottom();

  return wrapper;
}


/* ================= CODE RENDERING ================= */

function renderResponse(
  element,
  text
) {

  const regex =
    /```([a-zA-Z0-9_+-]*)\s*\n?([\s\S]*?)```/g;


  let lastIndex = 0;

  let match;


  while (
    (match = regex.exec(text)) !== null
  ) {

    const normalText =
      text.substring(
        lastIndex,
        match.index
      );


    if (normalText) {

      appendText(
        element,
        normalText
      );

    }


    const language =
      match[1] || "code";

    const code =
      match[2];


    const block =
      document.createElement("div");

    block.className =
      "code-block";


    const header =
      document.createElement("div");

    header.className =
      "code-header";


    const languageLabel =
      document.createElement("span");

    languageLabel.textContent =
      language;


    const copy =
      document.createElement("button");

    copy.className =
      "copy-code";

    copy.textContent =
      "Copy";


    copy.addEventListener(
      "click",
      async () => {

        try {

          await navigator.clipboard.writeText(
            code
          );

          copy.textContent =
            "Copied!";

          setTimeout(() => {

            copy.textContent =
              "Copy";

          }, 1200);

        } catch (_) {

          copy.textContent =
            "Failed";

        }

      }
    );


    header.appendChild(
      languageLabel
    );

    header.appendChild(
      copy
    );


    const pre =
      document.createElement("pre");


    const codeElement =
      document.createElement("code");


    codeElement.textContent =
      code;


    pre.appendChild(
      codeElement
    );


    block.appendChild(
      header
    );

    block.appendChild(
      pre
    );


    element.appendChild(
      block
    );


    lastIndex =
      regex.lastIndex;
  }


  const remaining =
    text.substring(lastIndex);


  if (remaining) {

    appendText(
      element,
      remaining
    );

  }
}


/* ================= SAFE TEXT ================= */

function appendText(
  parent,
  text
) {

  const div =
    document.createElement("div");

  div.textContent =
    text;

  parent.appendChild(div);
}


/* ================= AI NAME ================= */

function getAIName() {

  return (
    localStorage.getItem(
      STORAGE.aiName
    ) ||
    "DPG Code AI"
  );
}


/* ================= REGENERATE ================= */

function regenerateLastMessage() {

  const userMessages =
    chat.querySelectorAll(
      ".user-message"
    );


  if (!userMessages.length) {
    return;
  }


  const lastUser =
    userMessages[
      userMessages.length - 1
    ];


  const text =
    lastUser
      .querySelector(".message-text")
      ?.textContent
      ?.trim();


  if (!text) {
    return;
  }


  promptBox.value =
    text;

  autoResize();

  sendMessage();
}


/* ================= NEW CHAT ================= */

newChatBtn.addEventListener(
  "click",
  () => {

    chat.innerHTML = "";

    welcome.style.display =
      "flex";

    promptBox.value =
      "";

    autoResize();

    promptBox.focus();

  }
);


/* ================= SUGGESTIONS ================= */

document
  .querySelectorAll(".suggestions button")
  .forEach(button => {

    button.addEventListener(
      "click",
      () => {

        const prompt =
          button.dataset.prompt;

        promptBox.value =
          prompt;

        autoResize();

        promptBox.focus();

      }
    );

  });


/* ================= SCROLL ================= */

function scrollToBottom() {

  requestAnimationFrame(() => {

    window.scrollTo({

      top:
        document.documentElement.scrollHeight,

      behavior:
        "smooth"

    });

  });
}