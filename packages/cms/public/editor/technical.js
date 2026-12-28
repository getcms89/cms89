import { d as E, c as h, m as k } from "./source-tools-B87n5WO0.js";
for (const t of document.querySelectorAll("[data-source-block]")) {
  const a = t.querySelector("pre code"), r = a.textContent;
  if (t.dataset.sourceBlock === "mermaid") {
    const n = document.createElement("div");
    n.className = "diagram-preview";
    const c = document.createElement("details"), o = document.createElement("summary");
    o.textContent = "Diagram source", c.append(o, a.parentElement), t.append(n, c), E(n, r);
    continue;
  }
  h(t.querySelector(".source-bar"), () => r);
  const { language: i, highlight: m, lines: p } = t.dataset;
  !i && !m && p !== "yes" || import("./tokens-BygUN24Q.js").then(({ tokens: n }) => {
    const c = document.createDocumentFragment();
    let o = 0;
    function d() {
      const e = document.createElement("span");
      return e.className = "source-line", k(m, ++o) && e.classList.add("marked-line"), c.append(e), e;
    }
    let s = d();
    n(r, i, (e, f) => {
      e.split(`
`).forEach((u, g) => {
        if (g && (s.append(`
`), s = d()), !u) return;
        const l = document.createElement("span");
        l.className = f, l.textContent = u, s.append(l);
      });
    }), a.replaceChildren(c);
  });
}
