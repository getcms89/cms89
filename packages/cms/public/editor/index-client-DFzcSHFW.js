import { ak as E, O as o, v as _, u as i, r as y, aG as S, e as b, aH as m, D as w, aI as M, a5 as O, a as T } from "./main-CgK37ROP.js";
function x(a) {
  throw new Error("https://svelte.dev/e/lifecycle_outside_component");
}
function D(a, e, t = e) {
  var s = /* @__PURE__ */ new WeakSet();
  E(a, "input", async (f) => {
    var c = f ? a.defaultValue : a.value;
    if (c = d(a) ? h(c) : c, t(c), o !== null && s.add(o), await _(), c !== (c = e())) {
      var n = a.selectionStart, r = a.selectionEnd, l = a.value.length;
      if (a.value = c ?? "", r !== null) {
        var v = a.value.length;
        n === r && r === l && v > l ? (a.selectionStart = v, a.selectionEnd = v) : (a.selectionStart = n, a.selectionEnd = Math.min(r, v));
      }
    }
  }), i(e) == null && a.value && (t(d(a) ? h(a.value) : a.value), o !== null && s.add(o)), y(() => {
    var f = e();
    if (a === document.activeElement) {
      var c = o;
      if (s.has(c))
        return;
    }
    d(a) && f === h(a.value) || a.type === "date" && !f && !a.value || f !== a.value && (a.value = f ?? "");
  });
}
function G(a, e, t = e) {
  E(a, "change", (s) => {
    var f = s ? a.defaultChecked : a.checked;
    t(f);
  }), i(e) == null && t(a.checked), y(() => {
    var s = e();
    a.checked = !!s;
  });
}
function d(a) {
  var e = a.type;
  return e === "number" || e === "range";
}
function h(a) {
  return a === "" ? null : +a;
}
function k(a, e) {
  return a === e || (a == null ? void 0 : a[O]) === e;
}
function I(a = m(), e, t, s) {
  var f = S.r, c = w;
  return b(() => {
    var n, r;
    return y(() => {
      n = r, r = [], i(() => {
        k(t(...r), a) || (e(a, ...r), n && k(t(...n), a) && e(null, ...n));
      });
    }), () => {
      let l = c;
      for (; l !== f && l.parent !== null && l.parent.f & M; )
        l = l.parent;
      const v = () => {
        r && k(t(...r), a) && e(null, ...r);
      }, u = l.teardown;
      l.teardown = () => {
        v(), u == null || u();
      };
    };
  }), a;
}
function Y(a) {
  S === null && x(), T(() => {
    const e = i(a);
    if (typeof e == "function") return e;
  });
}
export {
  D as a,
  I as b,
  G as c,
  Y as o
};
