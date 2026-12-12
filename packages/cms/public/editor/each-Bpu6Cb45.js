import { B as D, x as j, aI as Z, g as H, K as X, M as ee, aJ as S, ac as L, aK as ne, ae as re, a0 as fe, ak as ae, aL as q, aM as ie, aN as le, aO as ue, S as G, aP as oe, Y as se, a9 as $, ab as y, aQ as O, J as ve, aR as ce, aS as de, aT as pe, ad as te, aa as ge, aU as he } from "./main-_ERURwQ8.js";
function Se(e, r) {
  return r;
}
function _e(e, r, u) {
  for (var s = [], v = r.length, i, o = r.length, c = 0; c < v; c++) {
    let E = r[c];
    y(E, () => {
      if (i) {
        if (i.pending.delete(E), i.done.add(E), i.pending.size === 0) {
          var p = e.outrogroups;
          B(e, q(i.done)), p.delete(i), p.size === 0 && (e.outrogroups = null);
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
    B(e, r, !a);
  } else
    i = { pending: new Set(r), done: /* @__PURE__ */ new Set() }, (e.outrogroups ?? (e.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function B(e, r, u = !0) {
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
      i.f |= S;
      const o = document.createDocumentFragment();
      te(i, o);
    } else
      ge(r[v], u);
  }
}
var W;
function Ce(e, r, u, s, v, i = null) {
  var o = e, c = /* @__PURE__ */ new Map(), a = (r & Z) !== 0;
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
      l.fallback = f, Ee(l, w, o, r, s), f !== null && (w.length === 0 ? (f.f & S) === 0 ? $(f) : (f.f ^= S, R(f, null, o)) : y(f, () => {
        f = null;
      }));
    }
  }
  function k(g) {
    l.pending.delete(g);
  }
  var n = j(() => {
    for (var g = H(E), w = g.length, h = /* @__PURE__ */ new Set(), C = ee, M = re(), _ = 0; _ < w; _ += 1) {
      var x = g[_], b = s(x, _), m = t ? null : c.get(b);
      m ? (m.v && X(m.v, x), m.i && X(m.i, _), M && C.unskip_effect(m.e)) : (m = me(c, t ? o : W ?? (W = D()), x, b, _, v, r, u), t || (m.e.f |= S), c.set(b, m)), h.add(b);
    }
    if (w === 0 && i && !f && (t ? f = L(() => i(o)) : (f = L(() => i(W ?? (W = D()))), f.f |= S)), w > h.size && ne(), !t)
      if (p.set(C, h), M) {
        for (const [z, F] of c)
          h.has(z) || C.skip_effect(F.e);
        C.oncommit(I), C.ondiscard(k);
      } else
        I(C);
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
  var m, z, F, J, K, U, V, Y, P;
  var i = (s & de) !== 0, o = r.length, c = e.items, a = N(e.effect.first), d, f = null, E, p = [], t = [], I, k, n, l;
  if (i)
    for (l = 0; l < o; l += 1)
      I = r[l], k = v(I, l), n = c.get(k).e, (n.f & S) === 0 && ((z = (m = n.nodes) == null ? void 0 : m.a) == null || z.measure(), (E ?? (E = /* @__PURE__ */ new Set())).add(n));
  for (l = 0; l < o; l += 1) {
    if (I = r[l], k = v(I, l), n = c.get(k).e, e.outrogroups !== null)
      for (const T of e.outrogroups)
        T.pending.delete(n), T.done.delete(n);
    if ((n.f & O) !== 0 && ($(n), i && ((J = (F = n.nodes) == null ? void 0 : F.a) == null || J.unfix(), (E ?? (E = /* @__PURE__ */ new Set())).delete(n))), (n.f & S) !== 0)
      if (n.f ^= S, n === a)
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
          var C = p[0], M = p[p.length - 1];
          for (h = 0; h < p.length; h += 1)
            R(p[h], w, u);
          for (h = 0; h < t.length; h += 1)
            d.delete(t[h]);
          A(e, C.prev, M.next), A(e, f, C), A(e, M, w), a = w, f = M, l -= 1, p = [], t = [];
        } else
          d.delete(n), R(n, a, u), A(e, n.prev, n.next), A(e, n, f === null ? e.effect.first : f.next), A(e, f, n), f = n;
        continue;
      }
      for (p = [], t = []; a !== null && a !== n; )
        (d ?? (d = /* @__PURE__ */ new Set())).add(a), t.push(a), a = N(a.next);
      if (a === null)
        continue;
    }
    (n.f & S) === 0 && p.push(n), f = n, a = N(n.next);
  }
  if (e.outrogroups !== null) {
    for (const T of e.outrogroups)
      T.pending.size === 0 && (B(e, q(T.done)), (K = e.outrogroups) == null || K.delete(T));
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
      var b = (s & Z) !== 0 && o === 0 ? u : null;
      if (i) {
        for (l = 0; l < x; l += 1)
          (V = (U = _[l].nodes) == null ? void 0 : U.a) == null || V.measure();
        for (l = 0; l < x; l += 1)
          (P = (Y = _[l].nodes) == null ? void 0 : Y.a) == null || P.fix();
      }
      _e(e, _, b);
    }
  }
  i && ve(() => {
    var T, Q;
    if (E !== void 0)
      for (n of E)
        (Q = (T = n.nodes) == null ? void 0 : T.a) == null || Q.apply();
  });
}
function me(e, r, u, s, v, i, o, c) {
  var a = (o & ie) !== 0 ? (o & le) === 0 ? ue(u, !1, !1) : G(u) : null, d = (o & oe) !== 0 ? G(v) : null;
  return { v: a, i: d, e: L(() => (i(r, a ?? u, d ?? v, c), () => {
    e.delete(s);
  })) };
}
function R(e, r, u) {
  if (e.nodes)
    for (var s = e.nodes.start, v = e.nodes.end, i = r && (r.f & S) === 0 ? r.nodes.start : u; s !== null; ) {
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
  Ce as e,
  Se as i
};
