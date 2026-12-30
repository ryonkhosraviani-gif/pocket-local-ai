const MODEL_ID_F16 = "SmolLM2-360M-Instruct-q4f16_1-MLC";
const MODEL_ID_F32 = "SmolLM2-360M-Instruct-q4f32_1-MLC";
const SYSTEM_PROMPT =
  "You are Pocket AI, a helpful and concise assistant running locally on a phone. Be clear about uncertainty. You are not Claude.";

const statusDot = document.querySelector("#status-dot");
const statusTitle = document.querySelector("#status-title");
const statusDetail = document.querySelector("#status-detail");
const loadButton = document.querySelector("#load-button");
const loadProgress = document.querySelector("#load-progress");
const conversation = document.querySelector("#conversation");
const welcome = document.querySelector("#welcome");
const form = document.querySelector("#chat-form");
const input = document.querySelector("#message-input");
const sendButton = document.querySelector("#send-button");
const clearButton = document.querySelector("#clear-button");

let engine;
let modelId = MODEL_ID_F32;
let messages = [{ role: "system", content: SYSTEM_PROMPT }];
let canRun = false;
let isLoading = false;
let isGenerating = false;

function setStatus(title, detail, state = "") {
  statusTitle.textContent = title;
  statusDetail.textContent = detail;
  statusDot.className = `status-dot ${state}`.trim();
}

function appendMessage(role, content = "") {
  welcome.hidden = true;
  const element = document.createElement("div");
  element.className = `message ${role}`;
  element.textContent = content;
  conversation.append(element);
  conversation.scrollTop = conversation.scrollHeight;
  return element;
}

function setBusy(busy) {
  isGenerating = busy;
  input.disabled = busy || !engine;
  sendButton.disabled = busy || !engine || !input.value.trim();
  clearButton.disabled = busy;
}

async function checkDevice() {
  if (!window.isSecureContext) {
    setStatus("Secure connection required", "Open this app over HTTPS.", "error");
    return;
  }
  if (!navigator.gpu) {
    setStatus("This browser can’t run the model", "Try a recent Safari, Chrome, or Edge with WebGPU enabled.", "error");
    return;
  }
  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      setStatus("GPU unavailable", "This browser could not access a supported graphics device.", "error");
      return;
    }
    modelId = adapter.features.has("shader-f16") ? MODEL_ID_F16 : MODEL_ID_F32;
    canRun = true;
    setStatus(
      "Ready to set up",
      modelId === MODEL_ID_F16
        ? "SmolLM2 · optimized small model"
        : "SmolLM2 · compatible model for this GPU",
      "ready",
    );
    loadButton.disabled = false;
  } catch (error) {
    setStatus("Could not check GPU", error.message, "error");
  }
}

async function loadModel() {
  if (!canRun || isLoading || engine) return;
  isLoading = true;
  loadButton.disabled = true;
  loadButton.textContent = "Preparing…";
  loadProgress.hidden = false;
  loadProgress.value = 0;
  setStatus("Setting up your assistant…", "Keep this page open while the model downloads.");
  try {
    const { CreateMLCEngine } = await import(
      "https://esm.run/@mlc-ai/web-llm@0.2.87"
    );
    engine = await CreateMLCEngine(modelId, {
      initProgressCallback: ({ progress, text }) => {
        loadProgress.value = progress;
        setStatus("Preparing model…", text || "Downloading model files.");
      },
    });
    isLoading = false;
    loadProgress.hidden = true;
    setStatus("Ready · on-device", "Your messages are processed on this device.", "ready");
    loadButton.textContent = "Ready";
    input.disabled = false;
    input.placeholder = "Ask Pocket AI anything…";
    input.focus();
    sendButton.disabled = !input.value.trim();
  } catch (error) {
    isLoading = false;
    loadProgress.hidden = true;
    setStatus("Model could not load", error.message || "Check your connection and available storage.", "error");
    loadButton.textContent = "Try again";
    loadButton.disabled = !canRun;
  }
}

async function sendMessage(event) {
  event.preventDefault();
  const content = input.value.trim();
  if (!content || !engine || isGenerating) return;

  input.value = "";
  input.style.height = "auto";
  setBusy(true);
  messages.push({ role: "user", content });
  appendMessage("user", content);
  const reply = appendMessage("assistant");
  let response = "";

  try {
    const recentMessages = messages.slice(0, 1).concat(messages.slice(-8));
    const stream = await engine.chat.completions.create({
      messages: recentMessages,
      max_tokens: 256,
      temperature: 0.7,
      stream: true,
    });
    for await (const chunk of stream) {
      response += chunk.choices[0]?.delta?.content || "";
      reply.textContent = response;
      conversation.scrollTop = conversation.scrollHeight;
    }
    messages.push({ role: "assistant", content: response });
  } catch (error) {
    reply.classList.add("error");
    reply.textContent = `Generation failed: ${error.message || "unknown error"}`;
    messages.pop();
  } finally {
    setBusy(false);
    input.focus();
  }
}

loadButton.addEventListener("click", loadModel);
form.addEventListener("submit", sendMessage);
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
  sendButton.disabled = !engine || isGenerating || !input.value.trim();
});
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});
clearButton.addEventListener("click", () => {
  if (isGenerating) return;
  messages = [{ role: "system", content: SYSTEM_PROMPT }];
  conversation.querySelectorAll(".message").forEach((message) => message.remove());
  welcome.hidden = false;
  input.value = "";
  input.style.height = "auto";
  sendButton.disabled = true;
});

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => {
    input.value = button.dataset.prompt;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    if (engine) {
      form.requestSubmit();
    } else if (canRun && !isLoading) {
      setStatus("Ready to set up", "Tap Download model to start this sample prompt.", "ready");
      loadButton.focus();
    }
  });
});

checkDevice();
