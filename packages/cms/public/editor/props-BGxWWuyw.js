import { V as Y, W as m, X as B, g as l, m as M, b as $, C as h, Y as x, Z as y, a as C, _ as N, $ as O, a0 as U, a1 as Z, a2 as q, a3 as w, a4 as z } from "./main-_ERURwQ8.js";
let o = !1;
function G(r) {
  var a = o;
  try {
    return o = !1, [r(), o];
  } finally {
    o = a;
  }
}
function W(r, a, f, i) {
  var A;
  var L = !0, v = (f & y) !== 0, S = (f & Z) !== 0, u = i, c = !0, P = void 0, I = () => S && L ? (P ?? (P = O(i)), l(P)) : (c && (c = !1, u = S ? C(i) : i), u);
  let t;
  if (v) {
    var R = w in r || z in r;
    t = ((A = Y(r, a)) == null ? void 0 : A.set) ?? (R && a in r ? (e) => r[a] = e : void 0);
  }
  var n, b = !1;
  v ? [n, b] = G(() => r[a]) : n = r[a], n === void 0 && i !== void 0 && (n = I(), t && (m(), t(n)));
  var s;
  if (s = () => {
    var e = r[a];
    return e === void 0 ? I() : (c = !0, e);
  }, (f & B) === 0)
    return s;
  if (t) {
    var T = r.$$legacy;
    return (function(e, d) {
      return arguments.length > 0 ? ((!d || T || b) && t(d ? s() : e), e) : s();
    });
  }
  var g = !1, _ = ((f & N) !== 0 ? O : U)(() => (g = !1, s()));
  v && l(_);
  var D = h;
  return (function(e, d) {
    if (arguments.length > 0) {
      const E = d ? l(_) : v ? M(e) : e;
      return $(_, E), g = !0, u !== void 0 && (u = E), e;
    }
    return q && g || (D.f & x) !== 0 ? _.v : l(_);
  });
}
export {
  W as p
};
