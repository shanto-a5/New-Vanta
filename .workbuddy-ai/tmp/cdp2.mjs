import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const CHROME = process.env.VANTA_BROWSER || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = Number(process.env.VANTA_CDP_PORT || 9333);
export async function launchChrome(width = 1440, height = 900) {
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), "vanta-cdp-"));
  const proc = spawn(CHROME, ["--headless=new","--disable-gpu","--no-first-run","--no-default-browser-check","--hide-scrollbars","--force-color-profile=srgb",`--remote-debugging-port=${PORT}`,`--user-data-dir=${userDir}`,`--window-size=${width},${height}`,"about:blank"], { stdio: "ignore" });
  let target = null;
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 250));
    try { const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); target = list.find((t) => t.type === "page"); if (target) break; } catch {}
  }
  if (!target) throw new Error("Chrome did not start");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let id = 0; const pending = new Map(); const consoleMessages = []; const failedRequests = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { const { resolve, reject } = pending.get(msg.id); pending.delete(msg.id); if (msg.error) reject(new Error(JSON.stringify(msg.error))); else resolve(msg.result); return; }
    if (msg.method === "Runtime.consoleAPICalled" && ["error","warning"].includes(msg.params.type)) consoleMessages.push({ type: msg.params.type, text: msg.params.args.map((a) => a.value ?? a.description ?? "").join(" ") });
    if (msg.method === "Runtime.exceptionThrown") consoleMessages.push({ type: "exception", text: msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text });
    if (msg.method === "Network.responseReceived" && msg.params.response.status >= 400) failedRequests.push({ status: msg.params.response.status, url: msg.params.response.url });
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const msgId = ++id; pending.set(msgId, { resolve, reject }); ws.send(JSON.stringify({ id: msgId, method, params })); });
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  const api = {
    send, consoleMessages, failedRequests,
    async setViewport(w, h, mobile = false) { await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile }); },
    async goto(url, waitMs = 1200) {
      await send("Page.navigate", { url });
      for (let i = 0; i < 80; i++) { await new Promise((r) => setTimeout(r, 200)); try { if ((await api.eval("document.readyState")) === "complete") break; } catch {} }
      await new Promise((r) => setTimeout(r, waitMs));
    },
    async eval(expression) {
      const res = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
      return res.result.value;
    },
    async mouseClick(x, y) {
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
      await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
      await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
    },
    async clickSelector(selector, text = null) {
      const box = await api.eval(`(() => {
        const els = [...document.querySelectorAll(${JSON.stringify(selector)})].filter(e => e.getClientRects().length > 0);
        const el = ${text === null ? "els[0]" : `els.find(e => e.textContent.trim() === ${JSON.stringify(text)})`};
        if (!el) return null;
        el.scrollIntoView({ block: 'center' });
        const b = el.getBoundingClientRect();
        const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        const top = document.elementFromPoint(cx, cy);
        return { x: cx, y: cy, hit: top ? (el.contains(top) || top.contains(el)) : false, topTag: top?.tagName, topText: top?.textContent?.trim().slice(0, 30) };
      })()`);
      if (!box) throw new Error("selector not found: " + selector);
      await api.mouseClick(box.x, box.y);
      return box;
    },
    async screenshot(file) {
      const res = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, Buffer.from(res.data, "base64"));
      return file;
    },
    async close() { try { ws.close(); } catch {} try { proc.kill(); } catch {} },
  };
  return api;
}
