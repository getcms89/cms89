import { C as D, y as j, aJ as W, g as H, M as Y, O as ee, aK as C, ae as L, aL as ne, ag as re, a2 as fe, al as ae, aM as q, aN as ie, aO as le, aP as ue, T as Z, aQ as oe, Z as se, ab as $, ad as y, aR as O, K as ve, aS as ce, aT as de, aU as pe, af as te, ac as ge, aV as he } from "./main-DjWZs5Hv.js";
function Ce(e, r) {
  return r;
}
function _e(e, r, u) {
  for (var s = [], v = r.length, i, o = r.length, c = 0; c < v; c++) {
    let E = r[c];
    y(E, () => {
      if (i) {
        if (i.pending.delete(E), i.done.add(E), i.pending.size === 0) {
          var p = e.outrogroups;
          V(e, q(i.done)), p.delete(i), p.size === 0 && (e.outrogroups = null);
        }
      } else
        o -= 1;
    }, !1);
  }
  if (o === 0) {
    var a = s.length === 0 && u !== null && e.pending.size === 0;
    if (a) {
      var d = u, f = d.parentNode;
      pe(f), f.append(d), e.items.clear();
    }
    V(e, r, !a);
  } else
    i = { pending: new Set(r), done: /* @__PURE__ */ new Set() }, (e.outrogroups ?? (e.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function V(e, r, u = !0) {
  var s;
  if (e.pending.size > 0) {
    s = /* @__PURE__ */ new Set();
    for (const o of e.pending.values())
      for (const c of o)
        s.add(e.items.get(c).e);
  }
  for (var v = 0; v < r.length; v++) {
    var i = r[v];
    if (s != null && s.has(i)) {
      i.f |= C;
      const o = document.createDocumentFragment();
      te(i, o);
    } else
      ge(r[v], u);
  }
}
var G;
function Se(e, r, u, s, v, i = null) {
  var o = e, c = /* @__PURE__ */ new Map(), a = (r & W) !== 0;
  if (a) {
    var d = e;
    o = d.appendChild(D());
  }
  var f = null, E = fe(() => {
    var g = u();
    return ae(g) ? g : g == null ? [] : q(g);
  }), p = /* @__PURE__ */ new Map(), t = !0;
  function I(g) {
    if ((l.effect.f & se) === 0) {
      l.pending.delete(g);
      var w = H(E);
      l.fallback = f, Ee(l, w, o, r, s), f !== null && (w.length === 0 ? (f.f & C) === 0 ? $(f) : (f.f ^= C, R(f, null, o)) : y(f, () => {
        f = null;
      }));
    }
  }
  function M(g) {
    l.pending.delete(g);
  }
  var n = j(() => {
    for (var g = H(E), w = g.length, h = /* @__PURE__ */ new Set(), S = ee, b = re(), _ = 0; _ < w; _ += 1) {
      var x = g[_], k = s(x, _), m = t ? null : c.get(k);
      m ? (m.v && Y(m.v, x), m.i && Y(m.i, _), b && S.unskip_effect(m.e)) : (m = me(c, t ? o : G ?? (G = D()), x, k, _, v, r, u), t || (m.e.f |= C), c.set(k, m)), h.add(k);
    }
    if (w === 0 && i && !f && (t ? f = L(() => i(o)) : (f = L(() => i(G ?? (G = D()))), f.f |= C)), w > h.size && ne(), !t)
      if (p.set(S, h), b) {
        for (const [z, F] of c)
          h.has(z) || S.skip_effect(F.e);
        S.oncommit(I), S.ondiscard(M);
      } else
        I(S);
    H(E);
  }), l = { effect: n, items: c, pending: p, outrogroups: null, fallback: f };
  t = !1;
}
function N(e) {
  for (; e !== null && (e.f & ce) === 0; )
    e = e.next;
  return e;
}
function Ee(e, r, u, s, v) {
  var m, z, F, B, K, U, J, P, Q;
  var i = (s & de) !== 0, o = r.length, c = e.items, a = N(e.effect.first), d, f = null, E, p = [], t = [], I, M, n, l;
  if (i)
    for (l = 0; l < o; l += 1)
      I = r[l], M = v(I, l), n = c.get(M).e, (n.f & C) === 0 && ((z = (m = n.nodes) == null ? void 0 : m.a) == null || z.measure(), (E ?? (E = /* @__PURE__ */ new Set())).add(n));
  for (l = 0; l < o; l += 1) {
    if (I = r[l], M = v(I, l), n = c.get(M).e, e.outrogroups !== null)
      for (const T of e.outrogroups)
        T.pending.delete(n), T.done.delete(n);
    if ((n.f & O) !== 0 && ($(n), i && ((B = (F = n.nodes) == null ? void 0 : F.a) == null || B.unfix(), (E ?? (E = /* @__PURE__ */ new Set())).delete(n))), (n.f & C) !== 0)
      if (n.f ^= C, n === a)
        R(n, null, u);
      else {
        var g = f ? f.next : a;
        n === e.effect.last && (e.effect.last = n.prev), n.prev && (n.prev.next = n.next), n.next && (n.next.prev = n.prev), A(e, f, n), A(e, n, g), R(n, g, u), f = n, p = [], t = [], a = N(f.next);
        continue;
      }
    if (n !== a) {
      if (d !== void 0 && d.has(n)) {
        if (p.length < t.length) {
          var w = t[0], h;
          f = w.prev;
          var S = p[0], b = p[p.length - 1];
          for (h = 0; h < p.length; h += 1)
            R(p[h], w, u);
          for (h = 0; h < t.length; h += 1)
            d.delete(t[h]);
          A(e, S.prev, b.next), A(e, f, S), A(e, b, w), a = w, f = b, l -= 1, p = [], t = [];
        } else
          d.delete(n), R(n, a, u), A(e, n.prev, n.next), A(e, n, f === null ? e.effect.first : f.next), A(e, f, n), f = n;
        continue;
      }
      for (p = [], t = []; a !== null && a !== n; )
        (d ?? (d = /* @__PURE__ */ new Set())).add(a), t.push(a), a = N(a.next);
      if (a === null)
        continue;
    }
    (n.f & C) === 0 && p.push(n), f = n, a = N(n.next);
  }
  if (e.outrogroups !== null) {
    for (const T of e.outrogroups)
      T.pending.size === 0 && (V(e, q(T.done)), (K = e.outrogroups) == null || K.delete(T));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (a !== null || d !== void 0) {
    var _ = [];
    if (d !== void 0)
      for (n of d)
        (n.f & O) === 0 && _.push(n);
    for (; a !== null; )
      (a.f & O) === 0 && a !== e.fallback && _.push(a), a = N(a.next);
    var x = _.length;
    if (x > 0) {
      var k = (s & W) !== 0 && o === 0 ? u : null;
      if (i) {
        for (l = 0; l < x; l += 1)
          (J = (U = _[l].nodes) == null ? void 0 : U.a) == null || J.measure();
        for (l = 0; l < x; l += 1)
          (Q = (P = _[l].nodes) == null ? void 0 : P.a) == null || Q.fix();
      }
      _e(e, _, k);
    }
  }
  i && ve(() => {
    var T, X;
    if (E !== void 0)
      for (n of E)
        (X = (T = n.nodes) == null ? void 0 : T.a) == null || X.apply();
  });
}
function me(e, r, u, s, v, i, o, c) {
  var a = (o & ie) !== 0 ? (o & le) === 0 ? ue(u, !1, !1) : Z(u) : null, d = (o & oe) !== 0 ? Z(v) : null;
  return { v: a, i: d, e: L(() => (i(r, a ?? u, d ?? v, c), () => {
    e.delete(s);
  })) };
}
function R(e, r, u) {
  if (e.nodes)
    for (var s = e.nodes.start, v = e.nodes.end, i = r && (r.f & C) === 0 ? r.nodes.start : u; s !== null; ) {
      var o = he(s);
      if (i.before(s), s === v)
        return;
      s = o;
    }
}
function A(e, r, u) {
  r === null ? e.effect.first = u : r.next = u, u === null ? e.effect.last = r : u.prev = r;
}
export {
  Se as e,
  Ce as i
};
