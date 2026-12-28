function l(n, i, t) {
  const e = document.createElement("button");
  return e.type = "button", e.textContent = i, e.onclick = () => t(e), n.append(e), e;
}
function f(n, i) {
  return l(n, "Copy", async (t) => {
    try {
      await navigator.clipboard.writeText(i()), t.textContent = "Copied";
    } catch {
      t.textContent = "Copy unavailable";
    }
    setTimeout(() => t.textContent = "Copy", 1800);
  });
}
let r, m = Promise.resolve();
function d(n) {
  return new Promise((i, t) => {
    const e = new MessageChannel(), s = setTimeout(() => {
      e.port1.close(), r == null || r.remove(), r = null, t(new Error("Diagram rendering timed out."));
    }, 15e3);
    e.port1.onmessage = ({ data: o }) => {
      clearTimeout(s), e.port1.close(), o.error ? t(new Error(o.error)) : i(o.svg);
    };
    const a = () => r.contentWindow.postMessage(n, "*", [e.port2]);
    if (r != null && r.isConnected) {
      a();
      return;
    }
    r = document.createElement("iframe"), r.title = "Mermaid renderer", r.setAttribute("sandbox", "allow-scripts"), r.setAttribute("aria-hidden", "true"), r.tabIndex = -1, r.style.cssText = "position:fixed;left:-2000px;top:0;width:1000px;height:1px;border:0;visibility:hidden", r.src = new URL("./diagram.html", import.meta.url).href, r.addEventListener("load", a, { once: !0 }), document.body.append(r);
  });
}
function p(n, i) {
  const t = document.createElement("img");
  t.alt = "Mermaid diagram", t.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(i);
  const e = document.createElement("div");
  e.className = "source-bar";
  let s = 100;
  function a(o) {
    s = Math.max(50, Math.min(400, s + o)), t.style.width = s + "%";
  }
  l(e, "−", () => a(-25)).setAttribute("aria-label", "Zoom out"), l(e, "+", () => a(25)).setAttribute("aria-label", "Zoom in"), n.requestFullscreen && l(e, "Fullscreen", () => document.fullscreenElement ? document.exitFullscreen() : n.requestFullscreen()), n.replaceChildren(e, t);
}
function b(n, i) {
  const t = document.createElement("div");
  if (t.setAttribute("role", "status"), n.replaceChildren(t), !i.trim()) {
    t.textContent = "Enter Mermaid source to preview a diagram.";
    return;
  }
  t.textContent = "Rendering diagram…";
  let e = !1, s = !1, a = !1, o;
  function u() {
    a || e || !s || (a = !0, m = m.then(async () => {
      if (a = !1, !(e || !s || !n.isConnected)) {
        o == null || o.disconnect();
        try {
          const c = await d(i);
          !e && n.isConnected && p(n, c);
        } catch (c) {
          t.textContent = c.message;
        }
      }
    }));
  }
  return typeof IntersectionObserver == "function" ? (o = new IntersectionObserver((c) => {
    s = c.at(-1).isIntersecting, u();
  }), o.observe(n)) : (s = !0, u()), () => {
    e = !0, o == null || o.disconnect();
  };
}
function h(n, i) {
  return typeof n == "string" && n.split(",").some((t) => {
    const [e, s = e] = t.split("-").map(Number);
    return i >= e && i <= s;
  });
}
export {
  l as b,
  f as c,
  b as d,
  h as m
};
