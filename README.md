# Pocket AI — Your private assistant, right on your device

A pocket-sized AI chat that runs right in your browser—on a phone or PC. Pick
a sample prompt, download the small model, and start chatting. Your messages
stay on your device.

Pocket AI uses the open `SmolLM2-360M-Instruct` model through WebLLM/WebGPU.
It is not Claude and is much less capable than Claude.

## Devices

The app checks for WebGPU and picks the smaller 4-bit model variant when the
GPU supports it, or a more compatible variant otherwise. It is designed for
modern desktop and mobile browsers with WebGPU. On an iPhone 14 Pro Max, use a
recent iOS version and Safari; support depends on the iOS/WebGPU version. On a
PC, use a recent Chrome or Edge browser with WebGPU enabled. Older browsers or
devices without WebGPU cannot run this app.

The first launch downloads a few hundred megabytes of model files; use Wi-Fi
and keep the page open until setup finishes. The browser caches the model for
later use.

## Run it

### Try it online

Enable Pages once in the repository's **Settings → Pages**: choose **Deploy
from a branch**, select `main` and `/(root)`, then save. When publishing
finishes, open <https://ryonkhosraviani-gif.github.io/pocket-local-ai/> on a
phone or PC. On iPhone, open it in Safari and choose **Share → Add to Home
Screen** to install it.

### Run your own copy

Serve this folder over HTTPS and open its URL in a supported browser. For
local testing, browsers allow WebGPU on `localhost`; run:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000` on the same computer. To use a phone, deploy
to an HTTPS host so the phone can securely access it.

1. Open the page in a supported browser.
2. Click or tap **Download model** and keep the page open until setup finishes.
3. Choose a sample prompt or type your own. Press **Enter** to send; use
   **Shift+Enter** for a new line on a keyboard.

Inference happens in the browser on your device. The first page load imports
the WebLLM runtime from esm.run, and the model files are fetched from the
model host; chat prompts are not sent to either service. Use **New chat** to
clear the in-memory conversation. Keep the app open while the model loads.
Clearing browser website data may remove the cached model.

## Model and device notes

- Model: `SmolLM2-360M-Instruct` (Q4F16 or Q4F32 variant selected for GPU support)
- Runtime: WebLLM 0.2.87, WebGPU
- Chat history is held in memory only and is cleared when the page is reset.
- This is a browser app, not a native iOS/Windows/macOS app. It requires a
  compatible WebGPU browser and is not guaranteed to run on every device.
