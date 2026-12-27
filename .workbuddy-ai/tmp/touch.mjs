// Reusable touch helper for iPhone-Safari-style emulation in headless Chrome.
// Usage: import { launchPhone } from "./touch.mjs";
import { launchChrome } from "./cdp2.mjs";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1";

export async function launchPhone(w = 390, h = 844) {
  const b = await launchChrome(w, h);
  // Mobile viewport with device pixel ratio 3, like an iPhone.
  await b.send("Emulation.setDeviceMetricsOverride", {
    width: w,
    height: h,
    deviceScaleFactor: 3,
    mobile: true,
    screenWidth: w,
    screenHeight: h,
  });
  await b.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await b.send("Emulation.setUserAgentOverride", { userAgent: IPHONE_UA });
  await b.send("Emulation.setEmitTouchEventsForMouse", { enabled: true, configuration: "mobile" });
  await b.send("Emulation.setDeviceOrientationOverride", { alpha: 0, beta: 0, gamma: 0 }).catch(() => {});

  const touch = (type, x, y) =>
    b.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1, radiusX: 8, radiusY: 8, force: 1 }],
    });

  const api = {
    ...b,
    touch,
    async tap(x, y) {
      await touch("touchStart", x, y);
      await sleep(45);
      await touch("touchEnd", x, y);
    },
    // Scroll the element into the viewport (like a user scrolling with a finger),
    // wait for the scroll to settle, then tap its centre using real touch input.
    async tapEl(selector, { match = null, scroll = true } = {}) {
      const box = await api.loc(selector, { match, scroll });
      if (!box) throw new Error("element not found: " + selector);
      await api.tap(box.cx, box.cy);
      return box;
    },
    async loc(selector, { match = null, scroll = true } = {}) {
      const box = await b.eval(`(() => {
        const els = [...document.querySelectorAll(${JSON.stringify(selector)})].filter(e => e.getClientRects().length > 0);
        const el = ${match === null ? "els[0]" : `els.find(e => (${match})(e))`};
        if (!el) return null;
        if (${scroll}) el.scrollIntoView({ block: 'center', inline: 'nearest' });
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const top = document.elementFromPoint(cx, cy);
        return { cx, cy, rect: [r.left, r.top, r.width, r.height], inViewport: cy > 0 && cy < innerHeight,
          hitOk: !!top && (el.contains(top) || top.contains(el)),
          topTag: top ? top.tagName : null, topTestId: top ? top.getAttribute('data-testid') : null };
      })()`);
      if (box) await sleep(650); // let scroll-into-view settle before tapping
      if (box && scroll) {
        // Re-measure after the scroll (position may still be animating).
        const again = await b.eval(`(() => {
          const els = [...document.querySelectorAll(${JSON.stringify(selector)})].filter(e => e.getClientRects().length > 0);
          const el = ${match === null ? "els[0]" : `els.find(e => (${match})(e))`};
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          const top = document.elementFromPoint(cx, cy);
          return { cx, cy, rect: [r.left, r.top, r.width, r.height], hitOk: !!top && (el.contains(top) || top.contains(el)), topTag: top ? top.tagName : null, topTestId: top ? top.getAttribute('data-testid') : null };
        })()`);
        return again;
      }
      return box;
    },
    // Finger swipe from (x1,y1) to (x2,y2) in `steps` moves, ending with touchEnd.
    async swipe(x1, y1, x2, y2, { steps = 10, stepMs = 16 } = {}) {
      await touch("touchStart", x1, y1);
      for (let i = 1; i <= steps; i++) {
        await sleep(stepMs);
        await touch("touchMove", x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps);
      }
      await sleep(30);
      await touch("touchEnd", x2, y2);
    },
  };
  return api;
}
