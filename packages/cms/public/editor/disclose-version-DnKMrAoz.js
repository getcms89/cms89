var we = Object.defineProperty;
var J = (e) => {
  throw TypeError(e);
};
var Ce = (e, r, t) => r in e ? we(e, r, { enumerable: !0, configurable: !0, writable: !0, value: t }) : e[r] = t;
var Q = (e, r, t) => Ce(e, typeof r != "symbol" ? r + "" : r, t), x = (e, r, t) => r.has(e) || J("Cannot " + t);
var o = (e, r, t) => (x(e, r, "read from private field"), t ? t.call(e) : r.get(e)), w = (e, r, t) => r.has(e) ? J("Cannot add the same private member more than once") : r instanceof WeakSet ? r.add(e) : r.set(e, t), ee = (e, r, t, a) => (x(e, r, "write to private field"), a ? a.call(e, t) : r.set(e, t), t);
import { A as Le, B as m, a5 as te, a6 as Oe, C as Me, a7 as Ie, a8 as Pe, a9 as re, aa as V, ab as Ve, ac as y, M as U, ad as Re, ae as ke, x as He, E as je, af as ce, ag as X, ah as ae, ai as ie, t as Fe, aj as Ue, ak as de, al as ve, am as me, an as ye, ao as Ge, ap as $e, aq as Be, ar as De, as as D, at as qe, g as Ye, au as ze, av as We, aw as Ke, h as Xe, d as Ze, ax as Je, ay as Qe, az as xe, U as et } from "./main-_ERURwQ8.js";
var oe;
const Y = ((oe = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : oe.trustedTypes) && globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function tt(e) {
  return (Y == null ? void 0 : Y.createHTML(e)) ?? e;
}
function rt(e) {
  var r = Le("template");
  return r.innerHTML = tt(e.replaceAll("<!>", "<!---->")), r.content;
}
function G(e, r) {
  var t = Me;
  t.nodes === null && (t.nodes = { start: e, end: r, a: null, t: null });
}
function At(e, r) {
  var t = (r & Ie) !== 0, a = (r & Pe) !== 0, i, f = !e.startsWith("<!>");
  return () => {
    i === void 0 && (i = rt(f ? e : "<!>" + e), t || (i = te(i)));
    var s = a || Oe ? document.importNode(i, !0) : i.cloneNode(!0);
    if (t) {
      var u = te(s), l = s.lastChild;
      G(u, l);
    } else
      G(s, s);
    return s;
  };
}
function Tt(e = "") {
  {
    var r = m(e + "");
    return G(r, r), r;
  }
}
function Et() {
  var e = document.createDocumentFragment(), r = document.createComment(""), t = m();
  return e.append(r, t), G(r, t), e;
}
function St(e, r) {
  e !== null && e.before(r);
}
function Nt() {
  var e;
  return (e = window.__svelte ?? (window.__svelte = {})).uid ?? (e.uid = 1), `c${window.__svelte.uid++}`;
}
var S, N, E, O, j, F, B;
class at {
  constructor(r, t = !0) {
    Q(this, "anchor");
    w(this, S, /* @__PURE__ */ new Map());
    w(this, N, /* @__PURE__ */ new Map());
    w(this, E, /* @__PURE__ */ new Map());
    w(this, O, /* @__PURE__ */ new Set());
    w(this, j, !0);
    w(this, F, (r) => {
      if (o(this, S).has(r)) {
        var t = o(this, S).get(r), a = o(this, N).get(t);
        if (a)
          re(a), o(this, O).delete(t);
        else {
          var i = o(this, E).get(t);
          i && (re(i.effect), o(this, N).set(t, i.effect), o(this, E).delete(t), i.fragment.lastChild.remove(), this.anchor.before(i.fragment), a = i.effect);
        }
        for (const [f, s] of o(this, S)) {
          if (o(this, S).delete(f), f === r)
            break;
          const u = o(this, E).get(s);
          u && (V(u.effect), o(this, E).delete(s));
        }
        for (const [f, s] of o(this, N)) {
          if (f === t || o(this, O).has(f)) continue;
          const u = () => {
            if (Array.from(o(this, S).values()).includes(f)) {
              var n = document.createDocumentFragment();
              Re(s, n), n.append(m()), o(this, E).set(f, { effect: s, fragment: n });
            } else
              V(s);
            o(this, O).delete(f), o(this, N).delete(f);
          };
          o(this, j) || !a ? (o(this, O).add(f), Ve(s, u, !1)) : u();
        }
      }
    });
    w(this, B, (r) => {
      o(this, S).delete(r);
      const t = Array.from(o(this, S).values());
      for (const [a, i] of o(this, E))
        t.includes(a) || (V(i.effect), o(this, E).delete(a));
    });
    this.anchor = r, ee(this, j, t);
  }
  ensure(r, t) {
    var a = U, i = ke();
    if (t && !o(this, N).has(r) && !o(this, E).has(r))
      if (i) {
        var f = document.createDocumentFragment(), s = m();
        f.append(s), o(this, E).set(r, { effect: y(() => t(s)), fragment: f });
      } else
        o(this, N).set(r, y(() => t(this.anchor)));
    if (o(this, S).set(a, r), i) {
      for (const [u, l] of o(this, N))
        u === r ? a.unskip_effect(l) : a.skip_effect(l);
      for (const [u, l] of o(this, E))
        u === r ? a.unskip_effect(l.effect) : a.skip_effect(l.effect);
      a.oncommit(o(this, F)), a.ondiscard(o(this, B));
    } else
      o(this, F).call(this, a);
  }
}
S = new WeakMap(), N = new WeakMap(), E = new WeakMap(), O = new WeakMap(), j = new WeakMap(), F = new WeakMap(), B = new WeakMap();
function wt(e, r, t = !1) {
  var a = new at(e), i = t ? je : 0;
  function f(s, u) {
    a.ensure(s, u);
  }
  He(() => {
    var s = !1;
    r((u, l = 0) => {
      s = !0, f(l, u);
    }), s || f(-1, null);
  }, i);
}
function it(e, r) {
  var t = void 0, a;
  ce(() => {
    t !== (t = r()) && (a && (V(a), a = null), t && (a = y(() => {
      X(() => t(e));
    })));
  });
}
function he(e) {
  var r, t, a = "";
  if (typeof e == "string" || typeof e == "number") a += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var i = e.length;
    for (r = 0; r < i; r++) e[r] && (t = he(e[r])) && (a && (a += " "), a += t);
  } else for (t in e) e[t] && (a && (a += " "), a += t);
  return a;
}
function ft() {
  for (var e, r, t = 0, a = "", i = arguments.length; t < i; t++) (e = arguments[t]) && (r = he(e)) && (a && (a += " "), a += r);
  return a;
}
function st(e) {
  return typeof e == "object" ? ft(e) : e ?? "";
}
const fe = [...` 	
\r\f \v\uFEFF`];
function ut(e, r, t) {
  var a = e == null ? "" : "" + e;
  if (r && (a = a ? a + " " + r : r), t) {
    for (var i of Object.keys(t))
      if (t[i])
        a = a ? a + " " + i : i;
      else if (a.length)
        for (var f = i.length, s = 0; (s = a.indexOf(i, s)) >= 0; ) {
          var u = s + f;
          (s === 0 || fe.includes(a[s - 1])) && (u === a.length || fe.includes(a[u])) ? a = (s === 0 ? "" : a.substring(0, s)) + a.substring(u + 1) : s = u;
        }
  }
  return a === "" ? null : a;
}
function se(e, r = !1) {
  var t = r ? " !important;" : ";", a = "";
  for (var i of Object.keys(e)) {
    var f = e[i];
    f != null && f !== "" && (a += " " + i + ": " + f + t);
  }
  return a;
}
function z(e) {
  return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
function nt(e, r) {
  if (r) {
    var t = "", a, i;
    if (Array.isArray(r) ? (a = r[0], i = r[1]) : a = r, e) {
      e = String(e).replaceAll(/\/\*.*?\*\//g, "").trim();
      var f = !1, s = 0, u = !1, l = [];
      a && l.push(...Object.keys(a).map(z)), i && l.push(...Object.keys(i).map(z));
      var n = 0, g = -1;
      const L = e.length;
      for (var _ = 0; _ < L; _++) {
        var v = e[_];
        if (u ? v === "/" && e[_ - 1] === "*" && (u = !1) : f ? f === v && (f = !1) : v === "/" && e[_ + 1] === "*" ? u = !0 : v === '"' || v === "'" ? f = v : v === "(" ? s++ : v === ")" && s--, !u && f === !1 && s === 0) {
          if (v === ":" && g === -1)
            g = _;
          else if (v === ";" || _ === L - 1) {
            if (g !== -1) {
              var C = z(e.substring(n, g).trim());
              if (!l.includes(C)) {
                v !== ";" && _++;
                var h = e.substring(n, _).trim();
                t += " " + h + ";";
              }
            }
            n = _ + 1, g = -1;
          }
        }
      }
    }
    return a && (t += se(a)), i && (t += se(i, !0)), t = t.trim(), t === "" ? null : t;
  }
  return e == null ? null : String(e);
}
function ot(e, r, t, a, i, f) {
  var s = e[ae];
  if (s !== t || s === void 0) {
    var u = ut(t, a, f);
    u == null ? e.removeAttribute("class") : r ? e.className = u : e.setAttribute("class", u), e[ae] = t;
  } else if (f && i !== f)
    for (var l in f) {
      var n = !!f[l];
      (i == null || n !== !!i[l]) && e.classList.toggle(l, n);
    }
  return f;
}
function W(e, r = {}, t, a) {
  for (var i in t) {
    var f = t[i];
    r[i] !== f && (t[i] == null ? e.style.removeProperty(i) : e.style.setProperty(i, f, a));
  }
}
function lt(e, r, t, a) {
  var i = e[ie];
  if (i !== r) {
    var f = nt(r, a);
    f == null ? e.removeAttribute("style") : e.style.cssText = f, e[ie] = r;
  } else a && (Array.isArray(a) ? (W(e, t == null ? void 0 : t[0], a[0]), W(e, t == null ? void 0 : t[1], a[1], "important")) : W(e, t, a));
  return a;
}
function _e(e, r) {
  r ? e.hasAttribute("selected") || e.setAttribute("selected", "") : e.removeAttribute("selected");
}
function ue(e, r) {
  var t = !("__defaultValue" in e);
  !t && e.__defaultValue === r || (e.__defaultValue = r, be(e, !t || "__value" in e));
}
function be(e, r) {
  var t = e.__defaultValue, a = e.multiple, i = a ? t ?? [] : null;
  if (!(a && !de(i))) {
    var f = e.selectedIndex, s = r && a ? new Set(e.selectedOptions) : null;
    for (var u of e.options) {
      var l = R(u);
      _e(u, a ? i.includes(l) : ve(l, t));
    }
    if (r)
      if (s !== null)
        for (u of e.options) {
          var n = s.has(u);
          u.selected !== n && (u.selected = n);
        }
      else e.selectedIndex !== f && (e.selectedIndex = f);
  }
}
function $(e, r, t = !1) {
  if (e.multiple) {
    if (r == null)
      return;
    if (!de(r))
      return me();
    for (var a of e.options)
      a.selected = r.includes(R(a));
    return;
  }
  for (a of e.options) {
    var i = R(a);
    if (ve(i, r)) {
      a.selected = !0;
      return;
    }
  }
  (!t || r !== void 0) && (e.selectedIndex = -1);
}
function ct(e) {
  var r = new MutationObserver((t) => {
    t.every(dt) || ("__defaultValue" in e && be(e, !1), "__value" in e && $(e, e.__value));
  });
  r.observe(e, { childList: !0, subtree: !0, attributes: !0, attributeFilter: ["value"] }), Fe(() => {
    r.disconnect();
  });
}
function Ct(e, r, t = r) {
  var a = /* @__PURE__ */ new WeakSet(), i = !0;
  Ue(e, "change", (f) => {
    var s = f ? "[selected]" : ":checked", u;
    if (e.multiple)
      u = [].map.call(e.querySelectorAll(s), R);
    else {
      var l = e.querySelector(s) ?? e.querySelector("option:not([disabled])");
      u = l && R(l);
    }
    t(u), e.__value = u, U !== null && a.add(U);
  }), X(() => {
    var f = r();
    if (e === document.activeElement) {
      var s = U;
      if (a.has(s))
        return;
    }
    if ($(e, f, i), i && f === void 0) {
      var u = e.querySelector(":checked");
      u !== null && (f = R(u), t(f));
    }
    e.__value = f, i = !1;
  });
}
function R(e) {
  return "__value" in e ? e.__value : e.value;
}
function dt(e) {
  if (e.target.closest("selectedcontent") !== null)
    return !0;
  if (e.type === "childList") {
    var r = [...e.addedNodes, ...e.removedNodes];
    return r.length > 0 && r.every((t) => t.nodeName === "SELECTEDCONTENT");
  }
  return !1;
}
const k = Symbol("class"), H = Symbol("style"), ge = Symbol("is custom element"), pe = Symbol("is html"), vt = D ? "input" : "INPUT", ht = D ? "option" : "OPTION", Ae = D ? "select" : "SELECT", Te = D ? "progress" : "PROGRESS";
function Lt(e, r) {
  var t = q(e);
  t.value === (t.value = r ?? void 0) || e.value === r && (r !== 0 || e.nodeName !== Te) || (e.value = r ?? "");
}
function Ot(e, r) {
  var t = q(e);
  t.checked !== (t.checked = r ?? void 0) && (e.checked = r);
}
function K(e, r, t, a) {
  var i = q(e), f = i[r];
  f !== (i[r] = t) && (r === "loading" && (e[ye] = t), t == null ? e.removeAttribute(r) : typeof t != "string" && Ee(e).has(r) ? e[r] = t : e.setAttribute(r, t));
}
function _t(e, r, t, a, i = !1, f = !1) {
  var s = q(e), u = s[ge], l = !s[pe], n = r || {}, g = e.nodeName === ht, _ = e.nodeName === Ae;
  try {
    for (var v in r)
      !(v in t) && v[0] + v[1] !== "$$" && (t[v] = null);
    t.class ? t.class = st(t.class) : (a || t[k]) && (t.class = null), t[H] && (t.style ?? (t.style = null));
    var C = Ee(e);
    if (e.nodeName === vt && "type" in t && ("value" in t || "__value" in t)) {
      var h = t.type;
      (h !== n.type || h === void 0 && e.hasAttribute("type")) && (n.type = h, K(e, "type", h, f));
    }
    for (const d in t) {
      let c = t[d];
      if (g && d === "value" && c == null) {
        e.value = e.__value = "", n[d] = c;
        continue;
      }
      if (d === "class") {
        var L = e.namespaceURI === "http://www.w3.org/1999/xhtml";
        ot(e, L, c, a, r == null ? void 0 : r[k], t[k]), n[d] = c, n[k] = t[k];
        continue;
      }
      if (d === "style") {
        lt(e, c, r == null ? void 0 : r[H], t[H]), n[d] = c, n[H] = t[H];
        continue;
      }
      var M = n[d];
      if (!(c === M && !(c === void 0 && e.hasAttribute(d)))) {
        n[d] = c;
        var I = d[0] + d[1];
        if (I !== "$$")
          if (I === "on") {
            const T = {}, P = "$$" + d;
            let p = d.slice(2);
            var A = We(p);
            if (Ke(p) && (p = p.slice(0, -7), T.capture = !0), !A && M) {
              if (c != null) continue;
              e.removeEventListener(p, n[P], T), n[P] = null;
            }
            if (A)
              Xe(p, e, c), Ze([p]);
            else if (c != null) {
              let Se = function(Ne) {
                n[d].call(this, Ne);
              };
              n[P] = Je(p, e, Se, T);
            }
          } else if (d === "style")
            K(e, d, c);
          else if (d === "autofocus")
            Qe(e, !!c);
          else if (!u && (d === "__value" || d === "value" && c != null))
            e.__value = c, (M == null || e.value !== c || c === 0 && e.nodeName === Te) && (e.value = c);
          else if (d === "selected" && g)
            _e(e, c);
          else {
            var b = d;
            l || (b = xe(b));
            var Z = b === "defaultValue" || b === "defaultChecked";
            if (_ && b === "defaultValue") continue;
            if (c == null && !u && !Z)
              if (s[d] = null, b === "value" || b === "checked") {
                let T = e;
                const P = r === void 0;
                if (b === "value") {
                  let p = T.defaultValue;
                  T.removeAttribute(b), T.defaultValue = p, T.value = T.__value = P ? p : null;
                } else {
                  let p = T.defaultChecked;
                  T.removeAttribute(b), T.defaultChecked = p, T.checked = P ? p : !1;
                }
              } else
                e.removeAttribute(d);
            else Z || (u || typeof c != "string") && C.has(b) ? (e[b] = c, b in s && (s[b] = et)) : typeof c != "function" && K(e, b, c, f);
          }
      }
    }
  } finally {
  }
  return n;
}
function Mt(e, r, t = [], a = [], i = [], f, s = !1, u = !1) {
  qe(i, t, a, (l) => {
    var n = void 0, g = {}, _ = e.nodeName === Ae, v = !1;
    if (ce(() => {
      var h = r(...l.map(Ye)), L = _t(e, n, h, f, s, u);
      if (v && _) {
        var M = e;
        "defaultValue" in h && ue(M, h.defaultValue), "value" in h && $(M, h.value);
      }
      for (let A of Object.getOwnPropertySymbols(g))
        h[A] || V(g[A]);
      for (let A of Object.getOwnPropertySymbols(h)) {
        var I = h[A];
        A.description === ze && (!n || I !== n[A]) && (g[A] && V(g[A]), g[A] = y(() => it(e, () => I))), L[A] = I;
      }
      n = L;
    }), _) {
      var C = e;
      X(() => {
        var h = n;
        "defaultValue" in h && ue(C, h.defaultValue), $(C, h.value, !0), ct(C);
      });
    }
    v = !0;
  });
}
function q(e) {
  var r;
  return e[r = Ge] ?? (e[r] = { [ge]: e.nodeName.includes("-"), [pe]: e.namespaceURI === $e });
}
var ne = /* @__PURE__ */ new Map();
function Ee(e) {
  var r = e.getAttribute("is") || e.nodeName, t = ne.get(r);
  if (t) return t;
  ne.set(r, t = /* @__PURE__ */ new Set());
  for (var a, i = e, f = Element.prototype; f !== i; ) {
    a = De(i);
    for (var s in a)
      a[s].set && s !== "innerHTML" && s !== "textContent" && s !== "innerText" && t.add(s);
    i = Be(i);
  }
  return t;
}
const bt = "5";
var le;
typeof window < "u" && ((le = window.__svelte ?? (window.__svelte = {})).v ?? (le.v = /* @__PURE__ */ new Set())).add(bt);
export {
  at as B,
  ct as a,
  Ct as b,
  St as c,
  ot as d,
  Lt as e,
  At as f,
  Et as g,
  $ as h,
  wt as i,
  Ot as j,
  lt as k,
  G as l,
  Mt as m,
  Nt as p,
  K as s,
  Tt as t
};
