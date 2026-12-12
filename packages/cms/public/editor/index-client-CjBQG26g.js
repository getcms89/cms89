import { aj as E, M as o, q as _, a as i, r as y, aF as S, ag as b, aG as m, C as w, aH as M, a3 as T, u as x } from "./main-_ERURwQ8.js";
function B(a) {
  throw new Error("https://svelte.dev/e/lifecycle_outside_component");
}
function G(a, e, t = e) {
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
function O(a, e, t = e) {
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
  return a === e || (a == null ? void 0 : a[T]) === e;
}
function Y(a = m(), e, t, s) {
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
function j(a) {
  S === null && B(), x(() => {
    const e = i(a);
    if (typeof e == "function") return e;
  });
}
export {
  G as a,
  Y as b,
  O as c,
  j as o
};
