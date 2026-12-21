import { W as Y, X as B, Y as m, g as l, q as M, b as h, D as q, Z as x, _ as y, u as N, a0 as U, a1 as O, a2 as Z, a3 as $, a4 as w, a5 as z, a6 as C } from "./main-CQLw9ZEQ.js";
let o = !1;
function G(r) {
  var a = o;
  try {
    return o = !1, [r(), o];
  } finally {
    o = a;
  }
}
function X(r, a, f, i) {
  var A;
  var D = !0, u = (f & y) !== 0, S = (f & $) !== 0, v = i, c = !0, P = void 0, I = () => S && D ? (P ?? (P = O(i)), l(P)) : (c && (c = !1, v = S ? N(i) : i), v);
  let t;
  if (u) {
    var L = z in r || C in r;
    t = ((A = Y(r, a)) == null ? void 0 : A.set) ?? (L && a in r ? (e) => r[a] = e : void 0);
  }
  var n, b = !1;
  u ? [n, b] = G(() => r[a]) : n = r[a], n === void 0 && i !== void 0 && (n = I(), t && (B(), t(n)));
  var s;
  if (s = () => {
    var e = r[a];
    return e === void 0 ? I() : (c = !0, e);
  }, (f & m) === 0)
    return s;
  if (t) {
    var R = r.$$legacy;
    return (function(e, d) {
      return arguments.length > 0 ? ((!d || R || b) && t(d ? s() : e), e) : s();
    });
  }
  var g = !1, _ = ((f & U) !== 0 ? O : Z)(() => (g = !1, s()));
  u && l(_);
  var T = q;
  return (function(e, d) {
    if (arguments.length > 0) {
      const E = d ? l(_) : u ? M(e) : e;
      return h(_, E), g = !0, v !== void 0 && (v = E), e;
    }
    return w && g || (T.f & x) !== 0 ? _.v : l(_);
  });
}
export {
  X as p
};
