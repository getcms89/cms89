var ln = Object.defineProperty;
var fr = (e) => {
  throw TypeError(e);
};
var on = (e, t, r) => t in e ? ln(e, t, { enumerable: !0, configurable: !0, writable: !0, value: r }) : e[t] = r;
var R = (e, t, r) => on(e, typeof t != "symbol" ? t + "" : t, r), Ct = (e, t, r) => t.has(e) || fr("Cannot " + r);
var l = (e, t, r) => (Ct(e, t, "read from private field"), r ? r.call(e) : t.get(e)), P = (e, t, r) => t.has(e) ? fr("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, r), w = (e, t, r, n) => (Ct(e, t, "write to private field"), n ? n.call(e, r) : t.set(e, r), r), p = (e, t, r) => (Ct(e, t, "access private method"), r);
var un = Array.isArray, fn = Array.prototype.indexOf, lt = Array.prototype.includes, cn = Array.from, Er = Object.defineProperty, rt = Object.getOwnPropertyDescriptor, Cs = Object.getOwnPropertyDescriptors, dn = Object.prototype, hn = Array.prototype, _n = Object.getPrototypeOf, cr = Object.isExtensible;
const vn = () => {
};
function Rs(e) {
  return typeof (e == null ? void 0 : e.then) == "function";
}
function pn(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function br() {
  var e, t, r = new Promise((n, s) => {
    e = n, t = s;
  });
  return { promise: r, resolve: e, reject: t };
}
function Ms(e, t) {
  if (Array.isArray(e))
    return e;
  if (t === void 0 || !(Symbol.iterator in e))
    return Array.from(e);
  const r = [];
  for (const n of e)
    if (r.push(n), r.length === t) break;
  return r;
}
const N = 2, Ve = 4, Ot = 8, Zt = 1 << 24, Z = 16, oe = 32, be = 64, jt = 128, Qt = 256, ee = 512, C = 1024, A = 2048, Y = 4096, $ = 8192, L = 16384, ze = 32768, wt = 1 << 25, ot = 65536, Et = 1 << 17, mn = 1 << 18, Je = 1 << 19, gn = 1 << 20, Fs = 1 << 25, bt = 1 << 21, De = 1 << 22, we = 1 << 23, nt = Symbol("$state"), Sr = Symbol("component"), Ns = Symbol("legacy props"), Ds = Symbol(""), yn = Symbol("attributes"), wn = Symbol("class"), En = Symbol("style"), We = Symbol("text"), pt = Symbol("form reset"), dt = new class extends Error {
  constructor() {
    super(...arguments);
    R(this, "name", "StaleReactionError");
    R(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
var wr;
const Ls = !!((wr = globalThis.document) != null && wr.contentType) && globalThis.document.contentType.includes("xml"), js = 1, qs = 2, Bs = 4, Gs = 8, Vs = 16, Ys = 1, Hs = 4, zs = 8, Js = 16, Ks = 1, $s = 2, Tr = {}, x = Symbol("uninitialized"), bn = "http://www.w3.org/1999/xhtml", Ws = "http://www.w3.org/2000/svg", Xs = "@attach";
function Sn() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function Zs() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Tn() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
function Pr(e) {
  return e === this.v;
}
function Pn(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Ar(e) {
  return !Pn(e, this.v);
}
function An() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Qs(e, t, r) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function kn(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function On() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function In(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function xn() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function ei(e) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function Cn() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Rn() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Mn() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Fn() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
let q = null;
function Ye(e) {
  q = e;
}
function Nn(e, t = !1, r) {
  q = { p: q, i: !1, c: null, e: null, s: e, x: null, r: T, l: null };
}
function Dn(e) {
  var t = q, r = t.e;
  if (r !== null) {
    t.e = null;
    for (var n of r)
      Jr(n);
  }
  return e !== void 0 && (t.x = e), t.i = !0, q = t.p, kr(e);
}
function kr(e = {}) {
  return Er(e, Sr, { value: !0 }), e;
}
function Or() {
  return !0;
}
let Ae = [];
function Ir() {
  var e = Ae;
  Ae = [], pn(e);
}
function _e(e) {
  if (Ae.length === 0 && !st) {
    var t = Ae;
    queueMicrotask(() => {
      t === Ae && Ir();
    });
  }
  Ae.push(e);
}
function Un() {
  for (; Ae.length > 0; )
    Ir();
}
const Ln = -7169;
function O(e, t) {
  e.f = e.f & Ln | t;
}
function er(e) {
  (e.f & ee) !== 0 || e.deps === null ? O(e, C) : O(e, Y);
}
function xr(e, t) {
  (e.f & A) !== 0 ? t.set(e, A) : (e.f & Y) !== 0 && t.get(e) !== A && t.set(e, Y), O(e, C);
}
function ti(e, t) {
  if (t) {
    const r = document.body;
    e.autofocus = !0, _e(() => {
      document.activeElement === r && e.focus();
    });
  }
}
let dr = !1;
function jn() {
  dr || (dr = !0, document.addEventListener("reset", (e) => {
    Promise.resolve().then(() => {
      var t;
      if (!e.defaultPrevented)
        for (const r of e.target.elements)
          (t = r[pt]) == null || t.call(r);
    });
  }, { capture: !0 }));
}
function Ke(e) {
  var t = y, r = T;
  W(null), ue(null);
  try {
    return e();
  } finally {
    W(t), ue(r);
  }
}
function ri(e, t, r, n = r) {
  e.addEventListener(t, () => Ke(r));
  const s = e[pt];
  s ? e[pt] = () => {
    s(), n(!0);
  } : e[pt] = () => n(!0), jn();
}
function qn(e, t, r, n) {
  const s = tr;
  var i = e.filter((c) => !c.settled), o = t.map(s);
  if (r.length === 0 && i.length === 0) {
    n(o);
    return;
  }
  var f = T, d = Bn(), a = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((c) => c.promise)) : null;
  function u(c) {
    if ((f.f & L) === 0) {
      d();
      try {
        n([...o, ...c]);
      } catch (_) {
        se(_, f);
      }
      St();
    }
  }
  var h = Cr();
  if (r.length === 0) {
    a.then(() => u([])).finally(h);
    return;
  }
  function v() {
    Promise.all(r.map((c) => Gn(c))).then(u).catch((c) => se(c, f)).finally(h);
  }
  a ? a.then(() => {
    if ((f.f & L) !== 0) {
      h();
      return;
    }
    d(), v(), St();
  }) : v();
}
function Bn() {
  var e = T, t = y, r = q, n = m;
  return function(i = !0) {
    ue(e), W(t), Ye(r), i && (e.f & L) === 0 && (n == null || n.activate(), n == null || n.apply());
  };
}
function St(e = !0) {
  ue(null), W(null), Ye(null), e && (m == null || m.deactivate());
}
function Cr() {
  var e = T, t = e.b, r = m, n = !!(t != null && t.is_rendered());
  return t == null || t.update_pending_count(1, r), r.increment(n, e), () => {
    t == null || t.update_pending_count(-1, r), r.decrement(n, e);
  };
}
function tr(e) {
  var t = N | A;
  return T !== null && (T.f |= Je), { ctx: q, deps: null, effects: null, equals: Pr, f: t, fn: e, reactions: null, rv: 0, v: x, wv: 0, parent: T, ac: null };
}
const Xe = Symbol("obsolete");
function Gn(e, t, r) {
  let n = T;
  n === null && An();
  var s = void 0, i = ht(x), o = !y, f = /* @__PURE__ */ new Set();
  return rs(() => {
    var c, _;
    var d = T, a = br();
    s = a.promise;
    try {
      Promise.resolve(e()).then(a.resolve, (g) => {
        g !== dt && a.reject(g);
      }).finally(St);
    } catch (g) {
      a.reject(g), St();
    }
    var u = m;
    if (o) {
      if ((d.f & ze) !== 0)
        var h = Cr();
      if ((c = n.b) != null && c.is_rendered())
        (_ = u.async_deriveds.get(d)) == null || _.reject(Xe);
      else
        for (const g of f.values())
          g.reject(Xe);
      f.add(a), u.async_deriveds.set(d, a);
    }
    const v = (g, S = void 0) => {
      h == null || h(), f.delete(a), S !== Xe && (u.activate(), S ? (i.f |= we, Pt(i, S)) : ((i.f & we) !== 0 && (i.f ^= we), Pt(i, g)), u.deactivate());
    };
    a.promise.then(v, (g) => v(null, g || "unknown"));
  }), zr(() => {
    for (const d of f)
      d.reject(Xe);
  }), new Promise((d) => {
    function a(u) {
      function h() {
        u === s ? d(i) : a(s);
      }
      u.then(h, h);
    }
    a(s);
  });
}
function ni(e) {
  const t = tr(e);
  return Zr(t), t;
}
function si(e) {
  const t = tr(e);
  return t.equals = Ar, t;
}
function Vn(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var r = 0; r < t.length; r += 1)
      ae(t[r]);
  }
}
function rr(e) {
  var t, r = T, n = e.parent;
  if (!Se && n !== null && e.v !== x && (n.f & (L | $)) !== 0)
    return Sn(), e.v;
  ue(n);
  try {
    Vn(e), t = rn(e);
  } finally {
    ue(r);
  }
  return t;
}
function Rr(e) {
  var t = rr(e);
  if (!e.equals(t) && (e.wv = en(), (!(m != null && m.is_fork) || e.deps === null) && (m !== null ? (m.capture(e, t, !0), Ee == null || Ee.capture(e, t, !0)) : e.v = t, e.deps === null))) {
    O(e, C);
    return;
  }
  Se || (M !== null ? (ar() || m != null && m.is_fork) && M.set(e, t) : er(e));
}
function Yn(e) {
  var t;
  if (e.effects !== null)
    for (const r of e.effects)
      (r.teardown || r.ac) && ((t = r.teardown) == null || t.call(r), r.ac !== null && Ke(() => {
        r.ac.abort(dt), r.ac = null;
      }), r.fn !== null && (r.teardown = vn), ut(r, 0), lr(r));
}
function Mr(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && He(t);
}
let Rt = null, Fe = null, m = null, Ee = null, M = null, qt = null, st = !1, Mt = !1, it = null, mt = null;
var hr = 0;
let Hn = 1;
var Ue, Le, je, ce, qe, de, ft, te, re, Be, Ie, E, Bt, Fr, Gt, Ze, Vt, Nr, Dr, Ur, Ne, zn, Qe;
const At = class At {
  constructor() {
    P(this, E);
    R(this, "id", Hn++);
    R(this, "started", !1);
    R(this, "linked", !0);
    R(this, "prev", null);
    R(this, "next", null);
    R(this, "async_deriveds", /* @__PURE__ */ new Map());
    R(this, "current", /* @__PURE__ */ new Map());
    R(this, "previous", /* @__PURE__ */ new Map());
    P(this, Ue, /* @__PURE__ */ new Set());
    P(this, Le, /* @__PURE__ */ new Set());
    P(this, je, 0);
    P(this, ce, /* @__PURE__ */ new Map());
    P(this, qe, null);
    P(this, de, []);
    P(this, ft, []);
    P(this, te, /* @__PURE__ */ new Map());
    P(this, re, /* @__PURE__ */ new Map());
    P(this, Be, /* @__PURE__ */ new Set());
    R(this, "is_fork", !1);
    P(this, Ie, !1);
    Fe === null ? Rt = Fe = this : (Fe.next = this, this.prev = Fe), Fe = this;
  }
  skip_effect(t) {
    l(this, re).has(t) || l(this, re).set(t, { d: [], m: [] }), l(this, Be).delete(t);
  }
  unskip_effect(t, r = (n) => this.schedule(n)) {
    var n = l(this, re).get(t);
    if (n) {
      l(this, re).delete(t);
      for (var s of n.d)
        O(s, A), r(s);
      for (s of n.m)
        O(s, Y), r(s);
    }
    l(this, Be).add(t);
  }
  capture(t, r, n = !1) {
    t.v !== x && !this.previous.has(t) && this.previous.set(t, t.v), (t.f & we) === 0 && (this.current.set(t, [r, n]), M == null || M.set(t, r)), this.is_fork || (t.v = r);
  }
  activate() {
    m = this;
  }
  deactivate() {
    m = null, M = null;
  }
  flush() {
    try {
      Mt = !0, m = this, p(this, E, Ze).call(this);
    } finally {
      hr = 0, qt = null, it = null, mt = null, Mt = !1, m = null, M = null, ie.clear();
    }
  }
  discard() {
    var t;
    for (const r of l(this, Le)) r(this);
    l(this, Le).clear();
    for (const r of this.async_deriveds.values())
      r.reject(Xe);
    p(this, E, Qe).call(this), (t = l(this, qe)) == null || t.resolve();
  }
  register_created_effect(t) {
    l(this, ft).push(t);
  }
  increment(t, r) {
    if (w(this, je, l(this, je) + 1), t) {
      let n = l(this, ce).get(r) ?? 0;
      l(this, ce).set(r, n + 1);
    }
  }
  decrement(t, r) {
    if (w(this, je, l(this, je) - 1), t) {
      let n = l(this, ce).get(r) ?? 0;
      n === 1 ? l(this, ce).delete(r) : l(this, ce).set(r, n - 1);
    }
    l(this, Ie) || (w(this, Ie, !0), _e(() => {
      w(this, Ie, !1), this.linked && this.flush();
    }));
  }
  transfer_reactions(t) {
    for (const [r, n] of t)
      this.add_dirty_reaction(r, n);
    t.clear();
  }
  add_dirty_reaction(t, r) {
    (r === A || l(this, te).get(t) !== A) && l(this, te).set(t, r);
  }
  oncommit(t) {
    l(this, Ue).add(t);
  }
  ondiscard(t) {
    l(this, Le).add(t);
  }
  settled() {
    return (l(this, qe) ?? w(this, qe, br())).promise;
  }
  static ensure() {
    if (m === null) {
      const t = m = new At();
      !Mt && !st && _e(() => {
        t.started || t.flush();
      });
    }
    return m;
  }
  apply() {
    {
      M = null;
      return;
    }
  }
  schedule(t) {
    var r;
    if (qt = t, (r = t.b) != null && r.is_pending && (t.f & (Ve | Ot | Zt)) !== 0 && (t.f & ze) === 0) {
      t.b.defer_effect(t);
      return;
    }
    l(this, de).push(t);
  }
};
Ue = new WeakMap(), Le = new WeakMap(), je = new WeakMap(), ce = new WeakMap(), qe = new WeakMap(), de = new WeakMap(), ft = new WeakMap(), te = new WeakMap(), re = new WeakMap(), Be = new WeakMap(), Ie = new WeakMap(), E = new WeakSet(), Bt = function() {
  if (this.is_fork) return !0;
  for (const t of l(this, ce).keys())
    if (!p(this, E, Fr).call(this, t))
      return !0;
  return !1;
}, Fr = function(t) {
  for (var r = t; r !== null; r = r.parent)
    if (l(this, re).has(r)) return !0;
  return !1;
}, Gt = function() {
  var t = [];
  for (const i of l(this, de))
    if (!((i.f & L) !== 0 || (i.f & (A | Y)) === 0)) {
      for (var r = i, n = !1; r.parent !== null; ) {
        r = r.parent;
        var s = r.f;
        if ((s & (be | oe)) !== 0) {
          if ((s & C) === 0) {
            n = !0;
            break;
          }
          r.f ^= C;
        }
      }
      n || t.push(r);
    }
  return w(this, de, []), t;
}, Ze = function() {
  var f, d, a, u;
  this.started = !0;
  for (const [h, v] of l(this, te))
    O(h, v), this.schedule(h);
  this.apply();
  for (var t = it = [], r = [], n = mt = []; l(this, de).length > 0; ) {
    hr++ > 1e3 && (p(this, E, Qe).call(this), Kn());
    for (const h of p(this, E, Gt).call(this))
      try {
        p(this, E, Vt).call(this, h, t, r);
      } catch (v) {
        throw qr(h), p(this, E, Bt).call(this) || this.discard(), v;
      }
  }
  if (m = null, n.length > 0) {
    var s = At.ensure();
    for (const h of n)
      s.schedule(h);
  }
  if (it = null, mt = null, p(this, E, Bt).call(this)) {
    p(this, E, Ne).call(this, r), p(this, E, Ne).call(this, t);
    for (const [h, v] of l(this, re))
      jr(h, v);
    n.length > 0 && p(f = m, E, Ze).call(f);
    return;
  }
  const i = p(this, E, Nr).call(this);
  if (i) {
    p(this, E, Ne).call(this, r), p(this, E, Ne).call(this, t), p(d = i, E, Ur).call(d, this);
    return;
  }
  l(this, te).clear();
  for (const h of l(this, Ue)) h(this);
  l(this, Ue).clear(), Ee = this, _r(r), _r(t), Ee = null, (a = l(this, qe)) == null || a.resolve();
  var o = m;
  l(this, je) === 0 && (l(this, de).length === 0 || o !== null) && p(this, E, Qe).call(this), o !== null && (ie.clear(), p(u = o, E, Ze).call(u));
}, Vt = function(t, r, n) {
  t.f ^= C;
  for (var s = t.first; s !== null; ) {
    var i = s.f, o = (i & (oe | be)) !== 0, f = o && (i & C) !== 0, d = f || (i & $) !== 0 || l(this, re).has(s);
    if (!d && s.fn !== null) {
      o ? s.f ^= C : (i & Ve) !== 0 ? r.push(s) : _t(s) && ((i & Z) !== 0 && this.add_dirty_reaction(s, Y), He(s));
      var a = s.first;
      if (a !== null) {
        s = a;
        continue;
      }
    }
    for (; s !== null; ) {
      var u = s.next;
      if (u !== null) {
        s = u;
        break;
      }
      s = s.parent;
    }
  }
}, Nr = function() {
  for (var t = this.prev; t !== null; t = t.prev)
    if (!t.is_fork && p(this, E, Dr).call(this, t)) return t;
  return null;
}, Dr = function(t) {
  for (const [r, [, n]] of this.current)
    if (!n && t.current.has(r))
      return !0;
  return !1;
}, Ur = function(t) {
  var n;
  for (const [s, i] of t.current)
    !this.previous.has(s) && t.previous.has(s) && this.previous.set(s, t.previous.get(s)), this.current.set(s, i);
  for (const [s, i] of t.async_deriveds) {
    const o = this.async_deriveds.get(s);
    o && i.promise.then(o.resolve).catch(o.reject);
  }
  t.async_deriveds.clear(), this.transfer_reactions(l(t, te));
  const r = (s) => {
    var i = s.reactions;
    if (i !== null && !((s.f & N) !== 0 && (s.f & (A | Y)) === 0))
      for (const d of i) {
        var o = d.f;
        if ((o & N) !== 0)
          r(d);
        else {
          var f = d;
          o & (De | Z) && !this.async_deriveds.has(f) && (l(this, te).delete(f), O(f, A), this.schedule(f));
        }
      }
  };
  for (const s of this.current.keys())
    r(s);
  this.oncommit(() => t.discard()), p(n = t, E, Qe).call(n), m = this, p(this, E, Ze).call(this);
}, Ne = function(t) {
  for (var r = 0; r < t.length; r += 1)
    xr(t[r], l(this, te));
}, zn = function() {
  var h, v;
  for (let c = Rt; c !== null; c = c.next) {
    var t = c.id < this.id, r = [];
    for (const [_, [g, S]] of this.current) {
      if (c.current.has(_)) {
        var n = c.current.get(_)[0];
        if (t && g !== n)
          c.current.set(_, [g, S]);
        else
          continue;
      }
      r.push(_);
    }
    if (t)
      for (const [_, g] of this.async_deriveds) {
        const S = c.async_deriveds.get(_);
        S && g.promise.then(S.resolve).catch(S.reject);
      }
    var s = [...c.current.keys()].filter((_) => !c.current.get(_)[1]);
    if (!(!c.started || s.length === 0)) {
      var i = s.filter((_) => !this.current.has(_));
      if (i.length === 0)
        t && c.discard();
      else if (r.length > 0) {
        if (t)
          for (const _ of l(this, Be))
            c.unskip_effect(_, (g) => {
              var S;
              (g.f & (Z | De)) !== 0 ? c.schedule(g) : p(S = c, E, Ne).call(S, [g]);
            });
        c.activate();
        var o = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Map();
        for (var d of r)
          Lr(d, i, o, f);
        f = /* @__PURE__ */ new Map();
        var a = [...c.current].filter(([_, g]) => {
          const S = this.current.get(_);
          return S ? S[0] !== g[0] || S[1] !== g[1] : !0;
        }).map(([_]) => _);
        if (a.length > 0)
          for (const _ of l(this, ft))
            (_.f & (L | $ | Et)) === 0 && nr(_, a, f) && ((_.f & (De | Z)) !== 0 ? (O(_, A), c.schedule(_)) : c.add_dirty_reaction(_, A));
        if (l(c, de).length > 0 && !l(c, Ie)) {
          c.apply();
          for (var u of p(h = c, E, Gt).call(h))
            p(v = c, E, Vt).call(v, u, [], []);
        }
        c.deactivate();
      }
    }
  }
}, Qe = function() {
  if (this.linked) {
    var t = this.prev, r = this.next;
    t === null ? Rt = r : t.next = r, r === null ? Fe = t : r.prev = t, this.linked = !1;
  }
};
let Me = At;
function Jn(e) {
  var t = st, r = Ee;
  Ee = null, st = !0;
  try {
    for (var n; ; ) {
      if (Un(), m === null)
        return n;
      m.flush();
    }
  } finally {
    st = t, Ee = r;
  }
}
function Kn() {
  try {
    xn();
  } catch (e) {
    se(e, qt);
  }
}
let X = null;
function _r(e) {
  var t = e.length;
  if (t !== 0) {
    for (var r = 0; r < t; ) {
      var n = e[r++];
      if ((n.f & (L | $)) === 0 && _t(n) && (X = /* @__PURE__ */ new Set(), He(n), n.deps === null && n.first === null && n.nodes === null && n.teardown === null && n.ac === null && $r(n), (X == null ? void 0 : X.size) > 0)) {
        ie.clear();
        for (const s of X) {
          if ((s.f & (L | $)) !== 0) continue;
          const i = [s];
          let o = s.parent;
          for (; o !== null; )
            X.has(o) && (X.delete(o), i.push(o)), o = o.parent;
          for (let f = i.length - 1; f >= 0; f--) {
            const d = i[f];
            (d.f & (L | $)) === 0 && He(d);
          }
        }
        X.clear();
      }
    }
    X = null;
  }
}
function Lr(e, t, r, n) {
  if (!r.has(e) && (r.add(e), e.reactions !== null))
    for (const s of e.reactions) {
      const i = s.f;
      (i & N) !== 0 ? Lr(s, t, r, n) : (i & (De | Z)) !== 0 && (i & A) === 0 && nr(s, t, n) && (O(s, A), sr(s));
    }
}
function nr(e, t, r) {
  const n = r.get(e);
  if (n !== void 0) return n;
  if (e.deps !== null)
    for (const s of e.deps) {
      if (lt.call(t, s))
        return !0;
      if ((s.f & N) !== 0 && nr(s, t, r))
        return r.set(s, !0), !0;
    }
  return r.set(e, !1), !1;
}
function sr(e) {
  m.schedule(e);
}
function jr(e, t) {
  if (!((e.f & oe) !== 0 && (e.f & C) !== 0)) {
    (e.f & A) !== 0 ? t.d.push(e) : (e.f & Y) !== 0 && t.m.push(e), O(e, C);
    for (var r = e.first; r !== null; )
      jr(r, t), r = r.next;
  }
}
function qr(e) {
  O(e, C);
  for (var t = e.first; t !== null; )
    qr(t), t = t.next;
}
let Tt = /* @__PURE__ */ new Set();
const ie = /* @__PURE__ */ new Map();
let Br = !1;
function ht(e, t) {
  var r = { f: 0, v: e, reactions: null, equals: Pr, rv: 0, wv: 0 };
  return r;
}
function ve(e, t) {
  const r = ht(e);
  return Zr(r), r;
}
function ii(e, t = !1, r = !0) {
  const n = ht(e);
  return t || (n.equals = Ar), n;
}
function me(e, t, r = !1) {
  y !== null && (!Q || (y.f & Et) !== 0) && Or() && (y.f & (N | Z | De | Et)) !== 0 && (le === null || !le.has(e)) && Mn();
  let n = r ? et(t) : t;
  return Pt(e, n, mt);
}
var Pe = null, Yt = 0;
function Pt(e, t, r = null) {
  if (!e.equals(t)) {
    Se ? ie.set(e, t) : ie.has(e) || ie.set(e, e.v);
    var n = Me.ensure();
    if (n.capture(e, t), (e.f & N) !== 0) {
      const s = e;
      (e.f & A) !== 0 && rr(s), M === null && er(s);
    }
    e.wv = en(), Pe = null, Yt = 0, Gr(e, A, r), Pe = null, T !== null && (T.f & C) !== 0 && (T.f & (oe | be)) === 0 && (z === null ? os([e]) : z.push(e)), !n.is_fork && Tt.size > 0 && !Br && $n();
  }
  return t;
}
function $n() {
  Br = !1;
  for (const e of Tt) {
    (e.f & C) !== 0 && O(e, Y);
    let t;
    try {
      t = _t(e);
    } catch {
      t = !0;
    }
    t && He(e);
  }
  Tt.clear();
}
function ai(e, t = 1) {
  var r = ye(e), n = t === 1 ? r++ : r--;
  return me(e, r), n;
}
function at(e) {
  me(e, e.v + 1);
}
function Gr(e, t, r) {
  var n = e.reactions;
  if (n !== null) {
    var s = n.length;
    if (Yt += s, Yt > 1e5 && Pe === null && (Pe = /* @__PURE__ */ new Set()), Pe !== null) {
      if (Pe.has(e)) return;
      Pe.add(e);
    }
    for (var i = 0; i < s; i++) {
      var o = n[i], f = o.f, d = (f & A) === 0;
      if (d && O(o, t), (f & Et) !== 0)
        Tt.add(o);
      else if ((f & N) !== 0) {
        var a = o;
        M == null || M.delete(a), Gr(a, Y, r);
      } else if (d) {
        var u = o;
        (f & Z) !== 0 && X !== null && X.add(u), r !== null ? r.push(u) : sr(u);
      }
    }
  }
}
function et(e) {
  if (typeof e != "object" || e === null || nt in e || Sr in e)
    return e;
  const t = _n(e);
  if (t !== dn && t !== hn)
    return e;
  var r = /* @__PURE__ */ new Map(), n = un(e), s = ve(0), i = Re, o = (f) => {
    if (Re === i)
      return f();
    var d = y, a = Re;
    W(null), gr(i);
    var u = f();
    return W(d), gr(a), u;
  };
  return n && r.set("length", ve(e.length)), new Proxy(e, { defineProperty(f, d, a) {
    (!("value" in a) || a.configurable === !1 || a.enumerable === !1 || a.writable === !1) && Cn();
    var u = r.get(d);
    return u === void 0 ? o(() => {
      var h = ve(a.value);
      return r.set(d, h), h;
    }) : me(u, a.value, !0), !0;
  }, deleteProperty(f, d) {
    var a = r.get(d);
    if (a === void 0) {
      if (d in f) {
        const u = o(() => ve(x));
        r.set(d, u), at(s);
      }
    } else
      me(a, x), at(s);
    return !0;
  }, get(f, d, a) {
    var c;
    if (d === nt)
      return e;
    var u = r.get(d), h = d in f;
    if (u === void 0 && (!h || (c = rt(f, d)) != null && c.writable) && (u = o(() => {
      var _ = et(h ? f[d] : x), g = ve(_);
      return g;
    }), r.set(d, u)), u !== void 0) {
      var v = ye(u);
      return v === x ? void 0 : v;
    }
    return Reflect.get(f, d, a);
  }, getOwnPropertyDescriptor(f, d) {
    var v;
    (v = this.has) == null || v.call(this, f, d);
    var a = Reflect.getOwnPropertyDescriptor(f, d), u = r.get(d);
    if (u !== void 0) {
      var h = ye(u);
      if (h === x)
        return;
      if (a && "value" in a)
        a.value = h;
      else
        return { enumerable: !0, configurable: !0, value: h, writable: !0 };
    }
    return a;
  }, has(f, d) {
    var v;
    if (d === nt)
      return !0;
    var a = r.get(d), u = a !== void 0 && a.v !== x || Reflect.has(f, d);
    if (a !== void 0 || (T !== null || y !== null) && (!u || (v = rt(f, d)) != null && v.writable)) {
      a === void 0 && (a = o(() => {
        var c = u ? et(f[d]) : x, _ = ve(c);
        return _;
      }), r.set(d, a));
      var h = ye(a);
      if (h === x)
        return !1;
    }
    return u;
  }, set(f, d, a, u) {
    var D;
    var h = r.get(d), v = d in f;
    if (n && d === "length")
      for (var c = a; c < h.v; c += 1) {
        var _ = r.get(c + "");
        _ !== void 0 ? me(_, x) : c in f && (_ = o(() => ve(x)), r.set(c + "", _));
      }
    if (h === void 0)
      (!v || (D = rt(f, d)) != null && D.writable) && (h = o(() => ve(void 0)), me(h, et(a)), r.set(d, h));
    else {
      v = h.v !== x;
      var g = o(() => et(a));
      me(h, g);
    }
    var S = Reflect.getOwnPropertyDescriptor(f, d);
    if (S != null && S.set && S.set.call(u, a), !v) {
      if (n && typeof d == "string") {
        var I = r.get("length"), k = Number(d);
        Number.isInteger(k) && k >= I.v && me(I, k + 1);
      }
      at(s);
    }
    return !0;
  }, ownKeys(f) {
    ye(s);
    var d = Reflect.ownKeys(f).filter((h) => {
      var v = r.get(h);
      return v === void 0 || v.v !== x;
    });
    for (var [a, u] of r)
      u.v !== x && !(a in f) && d.push(a);
    return d;
  }, setPrototypeOf() {
    Rn();
  } });
}
function vr(e) {
  try {
    if (e !== null && typeof e == "object" && nt in e)
      return e[nt];
  } catch {
  }
  return e;
}
function li(e, t) {
  return Object.is(vr(e), vr(t));
}
var pr, Wn, Vr, Yr;
function Xn() {
  if (pr === void 0) {
    pr = window, Wn = /Firefox/.test(navigator.userAgent);
    var e = Element.prototype, t = Node.prototype, r = Text.prototype;
    Vr = rt(t, "firstChild").get, Yr = rt(t, "nextSibling").get, cr(e) && (e[wn] = void 0, e[yn] = null, e[En] = void 0, e.__e = void 0), cr(r) && (r[We] = void 0);
  }
}
function Hr(e = "") {
  return document.createTextNode(e);
}
function ir(e) {
  return Vr.call(e);
}
function It(e) {
  return Yr.call(e);
}
function oi(e, t) {
  return ir(e);
}
function ui(e, t = !1) {
  {
    var r = ir(e);
    return r instanceof Comment && r.data === "" ? It(r) : r;
  }
}
function fi(e, t = !1) {
  return ir(e);
}
function ci(e, t = 1, r = !1) {
  let n = e;
  for (; t--; )
    n = It(n);
  return n;
}
function di(e) {
  e.textContent = "";
}
function hi() {
  return !1;
}
function _i(e, t, r) {
  return t == null || t === bn ? r ? document.createElement(e, { is: r }) : document.createElement(e) : r ? document.createElementNS(t, e, { is: r }) : document.createElementNS(t, e);
}
function Zn(e) {
  var t = T;
  if (t === null)
    return y.f |= we, e;
  if ((t.f & ze) === 0 && (t.f & Ve) === 0)
    throw e;
  se(e, t);
}
function se(e, t) {
  if (e === Tr)
    throw e;
  if (!(t !== null && (t.f & L) !== 0)) {
    for (; t !== null; ) {
      if ((t.f & jt) !== 0 && (t.f & (L | wt)) === 0) {
        if ((t.f & ze) === 0)
          throw e;
        try {
          t.b.error(e);
          return;
        } catch (r) {
          e = r;
        }
      }
      t = t.parent;
    }
    throw e;
  }
}
function Qn(e) {
  T === null && (y === null && In(), On()), Se && kn();
}
function es(e, t) {
  var r = t.last;
  r === null ? t.last = t.first = e : (r.next = e, e.prev = r, t.last = e);
}
function fe(e, t) {
  var r = T;
  r !== null && (r.f & $) !== 0 && (e |= $);
  var n = { ctx: q, deps: null, nodes: null, f: e | A | ee, first: null, fn: t, last: null, next: null, parent: r, b: r && r.b, prev: null, teardown: null, wv: 0, ac: null };
  m == null || m.register_created_effect(n);
  var s = n;
  if ((e & Ve) !== 0)
    it !== null ? it.push(n) : Me.ensure().schedule(n);
  else if (t !== null) {
    try {
      He(n);
    } catch (o) {
      throw ae(n), o;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && (s.f & Je) === 0 && (s = s.first, (e & Z) !== 0 && (e & ot) !== 0 && s !== null && (s.f |= ot));
  }
  if (s !== null && (s.parent = r, r !== null && es(s, r), y !== null && (y.f & N) !== 0 && (e & be) === 0)) {
    var i = y;
    (i.effects ?? (i.effects = [])).push(s);
  }
  return n;
}
function ar() {
  return y !== null && !Q;
}
function zr(e) {
  const t = fe(Ot, null);
  return O(t, C), t.teardown = e, t;
}
function vi(e) {
  Qn();
  var t = T.f, r = !y && (t & oe) !== 0 && q !== null && !q.i;
  if (r) {
    var n = q;
    (n.e ?? (n.e = [])).push(e);
  } else
    return Jr(e);
}
function Jr(e) {
  return fe(Ve | gn, e);
}
function ts(e) {
  Me.ensure();
  const t = fe(be | Je, e);
  return (r = {}) => new Promise((n) => {
    r.outro ? gt(t, () => {
      ae(t), n(void 0);
    }) : (ae(t), n(void 0));
  });
}
function pi(e) {
  return fe(Ve, e);
}
function rs(e) {
  return fe(De | Je, e);
}
function ns(e, t = 0) {
  return fe(Ot | t, e);
}
function mi(e, t = [], r = [], n = []) {
  qn(n, t, r, (s) => {
    fe(Ot, () => {
      e(...s.map(ye));
    });
  });
}
function ss(e, t = 0) {
  var r = fe(Z | t, e);
  return r;
}
function gi(e, t = 0) {
  var r = fe(Zt | t, e);
  return r;
}
function Te(e) {
  return fe(oe | Je, e);
}
function Kr(e) {
  var t = e.teardown;
  if (t !== null) {
    const r = Se, n = y;
    mr(!0), W(null);
    try {
      t.call(null);
    } catch (s) {
      se(s, e.parent);
    } finally {
      mr(r), W(n);
    }
  }
}
function lr(e, t = !1) {
  var r = e.first;
  for (e.first = e.last = null; r !== null; ) {
    const s = r.ac;
    s !== null && Ke(() => {
      s.abort(dt);
    });
    var n = r.next;
    (r.f & be) !== 0 ? r.parent = null : ae(r, t), r = n;
  }
}
function is(e) {
  for (var t = e.first; t !== null; ) {
    var r = t.next;
    (t.f & oe) === 0 && ae(t), t = r;
  }
}
function ae(e, t = !0) {
  var r = !1;
  (t || (e.f & mn) !== 0) && e.nodes !== null && e.nodes.end !== null && (as(e.nodes.start, e.nodes.end), r = !0), e.f |= wt, lr(e, t && !r), ut(e, 0);
  var n = e.nodes && e.nodes.t;
  if (n !== null)
    for (const i of n)
      i.stop();
  Kr(e), e.f ^= wt, e.f |= L;
  var s = e.parent;
  s !== null && s.first !== null && $r(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.fn = e.nodes = e.ac = e.b = null;
}
function as(e, t) {
  for (; e !== null; ) {
    var r = e === t ? null : It(e);
    e.remove(), e = r;
  }
}
function $r(e) {
  var t = e.parent, r = e.prev, n = e.next;
  r !== null && (r.next = n), n !== null && (n.prev = r), t !== null && (t.first === e && (t.first = n), t.last === e && (t.last = r));
}
function gt(e, t, r = !0) {
  var n = [];
  e.f |= Qt, Wr(e, n, !0);
  var s = () => {
    r && ae(e), t && t();
  }, i = n.length;
  if (i > 0) {
    var o = () => --i || s();
    for (var f of n)
      f.out(o);
  } else
    s();
}
function Wr(e, t, r) {
  if ((e.f & $) === 0) {
    e.f ^= $;
    var n = e.nodes && e.nodes.t;
    if (n !== null)
      for (const f of n)
        (f.is_global || r) && t.push(f);
    for (var s = e.first; s !== null; ) {
      var i = s.next;
      if ((s.f & be) === 0) {
        var o = (s.f & ot) !== 0 || (s.f & oe) !== 0 && (e.f & Z) !== 0;
        Wr(s, t, o ? r : !1);
      }
      s = i;
    }
  }
}
function yi(e) {
  e.f &= ~Qt, Xr(e, !0);
}
function Xr(e, t) {
  if ((e.f & Qt) === 0 && (e.f & $) !== 0) {
    e.f ^= $, (e.f & C) === 0 && (O(e, A), Me.ensure().schedule(e));
    for (var r = e.first; r !== null; ) {
      var n = r.next, s = (r.f & ot) !== 0 || (r.f & oe) !== 0;
      Xr(r, s ? t : !1), r = n;
    }
    var i = e.nodes && e.nodes.t;
    if (i !== null)
      for (const o of i)
        (o.is_global || t) && o.in();
  }
}
function ls(e, t) {
  if (e.nodes)
    for (var r = e.nodes.start, n = e.nodes.end; r !== null; ) {
      var s = r === n ? null : It(r);
      t.append(r), r = s;
    }
}
let Se = !1;
function mr(e) {
  Se = e;
}
let y = null, Q = !1;
function W(e) {
  y = e;
}
let T = null;
function ue(e) {
  T = e;
}
let le = null;
function Zr(e) {
  y !== null && ((y.f & bt) !== 0 || (y.f & N) !== 0) && (le ?? (le = /* @__PURE__ */ new Set())).add(e);
}
let j = null, V = 0, z = null;
function os(e) {
  z = e;
}
let Qr = 1, ke = 0, Re = ke;
function gr(e) {
  Re = e;
}
function en() {
  return ++Qr;
}
function _t(e) {
  var t = e.f;
  if ((t & A) !== 0)
    return !0;
  if ((t & Y) !== 0) {
    for (var r = e.deps, n = r.length, s = 0; s < n; s++) {
      var i = r[s];
      if (_t(i) && Rr(i), i.wv > e.wv)
        return !0;
    }
    (t & ee) !== 0 && M === null && O(e, C);
  }
  return !1;
}
function tn(e, t, r = !0) {
  var n = e.reactions;
  if (n !== null && !(le !== null && le.has(e)))
    for (var s = 0; s < n.length; s++) {
      var i = n[s];
      (i.f & N) !== 0 ? tn(i, t, !1) : t === i && (r ? O(i, A) : (i.f & C) !== 0 && O(i, Y), sr(i));
    }
}
function rn(e) {
  var t = j, r = V, n = z, s = y, i = le, o = q, f = Q, d = Re, a = e.f;
  j = null, V = 0, z = null, y = (a & (oe | be)) === 0 ? e : null, le = null, Ye(e.ctx), Q = !1, Re = ++ke, e.ac !== null && (Ke(() => {
    e.ac.abort(dt);
  }), e.ac = null);
  try {
    e.f |= bt;
    var u = e.fn, h = u();
    e.f |= ze;
    var v = yr(e);
    if (Or() && z !== null && !Q && v !== null && (e.f & (N | Y | A)) === 0)
      for (var c = 0; c < z.length; c++)
        tn(z[c], e);
    if (s !== null && s !== e) {
      if (ke++, s.deps !== null)
        for (let _ = 0; _ < r; _ += 1)
          s.deps[_].rv = ke;
      if (t !== null)
        for (const _ of t)
          _.rv = ke;
      z !== null && (n === null ? n = z : n.push(...z));
    }
    return (e.f & we) !== 0 && (e.f ^= we), h;
  } catch (_) {
    return yr(e), Zn(_);
  } finally {
    e.f ^= bt, j = t, V = r, z = n, y = s, le = i, Ye(o), Q = f, Re = d;
  }
}
function yr(e) {
  var s;
  var t = e.deps, r = m == null ? void 0 : m.is_fork;
  if (j !== null) {
    var n;
    if (r || ut(e, V), t !== null && V > 0)
      for (t.length = V + j.length, n = 0; n < j.length; n++)
        t[V + n] = j[n];
    else
      e.deps = t = j;
    if (ar() && (e.f & ee) !== 0)
      for (n = V; n < t.length; n++)
        ((s = t[n]).reactions ?? (s.reactions = [])).push(e);
  } else !r && t !== null && V < t.length && (ut(e, V), t.length = V);
  return t;
}
function us(e, t) {
  let r = t.reactions;
  if (r !== null) {
    var n = fn.call(r, e);
    if (n !== -1) {
      var s = r.length - 1;
      s === 0 ? r = t.reactions = null : (r[n] = r[s], r.pop());
    }
  }
  if (r === null && (t.f & N) !== 0 && (j === null || !lt.call(j, t))) {
    var i = t;
    (i.f & ee) !== 0 && (i.f ^= ee), i.v !== x && er(i), i.ac !== null && Ke(() => {
      i.ac.abort(dt), i.ac = null, O(i, A);
    }), Yn(i), ut(i, 0);
  }
}
function ut(e, t) {
  var r = e.deps;
  if (r !== null)
    for (var n = t; n < r.length; n++)
      us(e, r[n]);
}
function He(e) {
  var t = e.f;
  if ((t & L) === 0) {
    O(e, C);
    var r = T;
    T = e;
    try {
      (t & (Z | Zt)) !== 0 ? is(e) : lr(e), Kr(e);
      var n = rn(e);
      e.teardown = typeof n == "function" ? n : null, e.wv = Qr;
      var s;
    } finally {
      T = r;
    }
  }
}
async function wi() {
  await Promise.resolve(), Jn();
}
function ye(e) {
  var t = e.f, r = (t & N) !== 0;
  if (y !== null && !Q) {
    var n = T !== null && (T.f & L) !== 0;
    if (!n && (le === null || !le.has(e))) {
      var s = y.deps;
      if ((y.f & bt) !== 0)
        e.rv < ke && (e.rv = ke, j === null && s !== null && s[V] === e ? V++ : j === null ? j = [e] : j.push(e));
      else {
        y.deps ?? (y.deps = []), lt.call(y.deps, e) || y.deps.push(e);
        var i = e.reactions;
        i === null ? e.reactions = [y] : lt.call(i, y) || i.push(y);
      }
    }
  }
  if (Se && ie.has(e))
    return ie.get(e);
  if (r) {
    var o = e;
    if (Se) {
      var f = o.v;
      return ((o.f & C) === 0 && o.reactions !== null || sn(o)) && (f = rr(o)), ie.set(o, f), f;
    }
    var d = (o.f & ee) === 0 && !Q && y !== null && (y.f & ee) !== 0, a = (o.f & ze) === 0;
    _t(o) && (d && (o.f |= ee), Rr(o)), d && !a && (Mr(o), nn(o));
  }
  if (M != null && M.has(e))
    return M.get(e);
  if ((e.f & we) !== 0)
    throw e.v;
  return e.v;
}
function nn(e) {
  if (e.f |= ee, e.deps !== null)
    for (const r of e.deps) {
      var t = r.reactions;
      t === null ? r.reactions = [e] : lt.call(t, e) || t.push(e), (r.f & N) !== 0 && (r.f & ee) === 0 && (Mr(r), nn(r));
    }
}
function sn(e) {
  if (e.v === x) return !0;
  if (e.deps === null) return !1;
  for (const t of e.deps)
    if (ie.has(t) || (t.f & N) !== 0 && sn(t))
      return !0;
  return !1;
}
function fs(e) {
  var t = Q;
  try {
    return Q = !0, e();
  } finally {
    Q = t;
  }
}
function Ei(e) {
  return e.endsWith("capture") && e !== "gotpointercapture" && e !== "lostpointercapture";
}
const cs = ["beforeinput", "click", "change", "dblclick", "contextmenu", "focusin", "focusout", "input", "keydown", "keyup", "mousedown", "mousemove", "mouseout", "mouseover", "mouseup", "pointerdown", "pointermove", "pointerout", "pointerover", "pointerup", "touchend", "touchmove", "touchstart"];
function bi(e) {
  return cs.includes(e);
}
const ds = { formnovalidate: "formNoValidate", ismap: "isMap", nomodule: "noModule", playsinline: "playsInline", readonly: "readOnly", defaultvalue: "defaultValue", defaultchecked: "defaultChecked", srcobject: "srcObject", novalidate: "noValidate", allowfullscreen: "allowFullscreen", disablepictureinpicture: "disablePictureInPicture", disableremoteplayback: "disableRemotePlayback" };
function Si(e) {
  return e = e.toLowerCase(), ds[e] ?? e;
}
const hs = ["touchstart", "touchmove"];
function _s(e) {
  return hs.includes(e);
}
const Oe = Symbol("events"), an = /* @__PURE__ */ new Set(), Ht = /* @__PURE__ */ new Set();
function vs(e, t, r, n = {}) {
  function s(i) {
    if (n.capture || zt.call(t, i), !i.cancelBubble)
      return Ke(() => r == null ? void 0 : r.call(this, i));
  }
  return e.startsWith("pointer") || e.startsWith("touch") || e === "wheel" ? (s.__removed = !1, _e(() => {
    s.__removed || t.addEventListener(e, s, n);
  })) : t.addEventListener(e, s, n), s;
}
function Ti(e, t, r, n, s) {
  var i = { capture: n, passive: s }, o = vs(e, t, r, i);
  (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && zr(() => {
    o.__removed = !0, t.removeEventListener(e, o, i);
  });
}
function Pi(e, t, r) {
  (t[Oe] ?? (t[Oe] = {}))[e] = r;
}
function Ai(e) {
  for (var t = 0; t < e.length; t++)
    an.add(e[t]);
  for (var r of Ht)
    r(e);
}
let Ft = null, Nt = !1;
function zt(e) {
  var g, S;
  var t = this, r = t.ownerDocument, n = e.type, s = ((g = e.composedPath) == null ? void 0 : g.call(e)) || [], i = s[0] || e.target;
  Ft = e, Nt || (Nt = !0, setTimeout(() => {
    Nt = !1, Ft = null;
  }));
  var o = 0, f = Ft === e && e[Oe];
  if (f) {
    var d = s.indexOf(f);
    if (d !== -1 && (t === document || t === window)) {
      e[Oe] = t;
      return;
    }
    var a = s.indexOf(t);
    if (a === -1)
      return;
    d <= a && (o = d);
  }
  if (i = s[o] || e.target, i !== t) {
    Er(e, "currentTarget", { configurable: !0, get() {
      return i || r;
    } });
    var u = y, h = T;
    W(null), ue(null);
    try {
      for (var v, c = []; i !== null && i !== t; ) {
        try {
          var _ = (S = i[Oe]) == null ? void 0 : S[n];
          _ != null && (!i.disabled || e.target === i) && _.call(i, e);
        } catch (I) {
          v ? c.push(I) : v = I;
        }
        if (e.cancelBubble) break;
        o++, i = o < s.length ? s[o] : null;
      }
      if (v) {
        for (let I of c)
          queueMicrotask(() => {
            throw I;
          });
        throw v;
      }
    } finally {
      e[Oe] = t, delete e.currentTarget, W(u), ue(h);
    }
  }
}
function ps(e) {
  let t = 0, r = ht(0), n;
  return () => {
    ar() && (ye(r), ns(() => (t === 0 && (n = fs(() => e(() => at(r)))), t += 1, () => {
      _e(() => {
        t -= 1, t === 0 && (n == null || n(), n = void 0, at(r));
      });
    })));
  };
}
var ms = ot | Je;
function gs(e, t, r, n) {
  new ys(e, t, r, n);
}
var J, Xt, K, xe, F, B, U, G, ne, Ce, ge, Ge, ct, he, kt, b, ws, Es, Jt, pe, bs, Kt, tt, yt, $t, Wt;
class ys {
  constructor(t, r, n, s) {
    P(this, b);
    R(this, "parent");
    R(this, "is_pending", !1);
    R(this, "transform_error");
    P(this, J);
    P(this, Xt, null);
    P(this, K);
    P(this, xe);
    P(this, F);
    P(this, B, null);
    P(this, U, null);
    P(this, G, null);
    P(this, ne, null);
    P(this, Ce, 0);
    P(this, ge, 0);
    P(this, Ge, !1);
    P(this, ct, /* @__PURE__ */ new Map());
    P(this, he, null);
    P(this, kt, ps(() => (w(this, he, ht(l(this, Ce))), () => {
      w(this, he, null);
    })));
    var i;
    w(this, J, t), w(this, K, r), w(this, xe, (o) => {
      var f = T;
      f.b = this, f.f |= jt, n(o);
    }), this.parent = T.b, this.transform_error = s ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((o) => o), w(this, F, ss(() => {
      p(this, b, Kt).call(this);
    }, ms));
  }
  defer_effect(t) {
    xr(t, l(this, ct));
  }
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!l(this, K).pending;
  }
  update_pending_count(t, r) {
    p(this, b, $t).call(this, t, r), w(this, Ce, l(this, Ce) + t), !(!l(this, he) || l(this, Ge)) && (w(this, Ge, !0), _e(() => {
      w(this, Ge, !1), l(this, he) && Pt(l(this, he), l(this, Ce));
    }));
  }
  get_effect_pending() {
    return l(this, kt).call(this), ye(l(this, he));
  }
  error(t) {
    if (t === Tr || !l(this, K).onerror && !l(this, K).failed)
      throw t;
    m != null && m.is_fork ? (l(this, B) && m.skip_effect(l(this, B)), l(this, U) && m.skip_effect(l(this, U)), l(this, G) && m.skip_effect(l(this, G)), m.oncommit(() => {
      p(this, b, pe).call(this) || p(this, b, Wt).call(this, t);
    })) : p(this, b, Wt).call(this, t);
  }
}
J = new WeakMap(), Xt = new WeakMap(), K = new WeakMap(), xe = new WeakMap(), F = new WeakMap(), B = new WeakMap(), U = new WeakMap(), G = new WeakMap(), ne = new WeakMap(), Ce = new WeakMap(), ge = new WeakMap(), Ge = new WeakMap(), ct = new WeakMap(), he = new WeakMap(), kt = new WeakMap(), b = new WeakSet(), ws = function() {
  try {
    w(this, B, Te(() => l(this, xe).call(this, l(this, J))));
  } catch (t) {
    this.error(t);
  }
}, Es = function(t) {
  const r = l(this, K).failed, { reset: n, invoke_onerror: s } = p(this, b, Jt).call(this, t);
  _e(s), r && w(this, G, Te(() => {
    r(l(this, J), () => t, () => n);
  }));
}, Jt = function(t) {
  var r = !1, n = !1;
  const s = () => {
    if (!p(this, b, pe).call(this)) {
      if (r) {
        Tn();
        return;
      }
      r = !0, n && Fn(), l(this, G) !== null && gt(l(this, G), () => {
        w(this, G, null);
      }), p(this, b, yt).call(this, () => {
        p(this, b, Kt).call(this);
      });
    }
  };
  return { reset: s, invoke_onerror: () => {
    var o, f;
    if (!p(this, b, pe).call(this))
      try {
        n = !0, (f = (o = l(this, K)).onerror) == null || f.call(o, t, s), n = !1;
      } catch (d) {
        se(d, l(this, F) && l(this, F).parent);
      }
  } };
}, pe = function() {
  return (l(this, F).f & (L | wt)) !== 0;
}, bs = function() {
  const t = l(this, K).pending;
  t && (this.is_pending = !0, w(this, U, Te(() => t(l(this, J)))), _e(() => {
    if (!p(this, b, pe).call(this)) {
      var r = w(this, ne, document.createDocumentFragment()), n = Hr(), s = !1;
      if (r.append(n), w(this, B, p(this, b, yt).call(this, () => {
        try {
          return Te(() => l(this, xe).call(this, n));
        } catch (i) {
          try {
            this.error(i), s = !0;
          } catch (o) {
            se(o, l(this, F).parent);
          }
          return null;
        }
      })), l(this, B) === null) {
        w(this, ne, null), s && p(this, b, tt).call(this, m);
        return;
      }
      l(this, ge) === 0 && (l(this, J).before(r), w(this, ne, null), gt(l(this, U), () => {
        w(this, U, null);
      }), p(this, b, tt).call(this, m));
    }
  }));
}, Kt = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), w(this, ge, 0), w(this, Ce, 0), w(this, B, Te(() => {
      l(this, xe).call(this, l(this, J));
    })), l(this, ge) > 0) {
      var t = w(this, ne, document.createDocumentFragment());
      ls(l(this, B), t);
      const r = l(this, K).pending;
      w(this, U, Te(() => r(l(this, J))));
    } else
      p(this, b, tt).call(this, m);
  } catch (r) {
    this.error(r);
  }
}, tt = function(t) {
  this.is_pending = !1, t.transfer_reactions(l(this, ct));
}, yt = function(t) {
  var r = T, n = y, s = q;
  ue(l(this, F)), W(l(this, F)), Ye(l(this, F).ctx);
  try {
    return Me.ensure(), t();
  } finally {
    ue(r), W(n), Ye(s);
  }
}, $t = function(t, r) {
  var n;
  if (!this.has_pending_snippet()) {
    this.parent && p(n = this.parent, b, $t).call(n, t, r);
    return;
  }
  w(this, ge, l(this, ge) + t), l(this, ge) === 0 && (p(this, b, tt).call(this, r), l(this, U) && gt(l(this, U), () => {
    w(this, U, null);
  }), l(this, ne) && (l(this, J).before(l(this, ne)), w(this, ne, null)));
}, Wt = function(t) {
  l(this, B) && (ae(l(this, B)), w(this, B, null)), l(this, U) && (ae(l(this, U)), w(this, U, null)), l(this, G) && (ae(l(this, G)), w(this, G, null));
  let r = l(this, K).failed;
  const n = (s) => {
    if (p(this, b, pe).call(this)) return;
    const { reset: i, invoke_onerror: o } = p(this, b, Jt).call(this, s);
    o(), r && !p(this, b, pe).call(this) && w(this, G, p(this, b, yt).call(this, () => {
      try {
        return Te(() => {
          var f = T;
          f.b = this, f.f |= jt, r(l(this, J), () => s, () => i);
        });
      } catch (f) {
        return se(f, l(this, F).parent), null;
      }
    }));
  };
  _e(() => {
    if (!p(this, b, pe).call(this)) {
      var s;
      try {
        s = this.transform_error(t);
      } catch (i) {
        se(i, l(this, F) && l(this, F).parent);
        return;
      }
      s !== null && typeof s == "object" && typeof s.then == "function" ? s.then(n, (i) => se(i, l(this, F) && l(this, F).parent)) : n(s);
    }
  });
};
function ki(e, t) {
  var r = t == null ? "" : typeof t == "object" ? `${t}` : t;
  r !== (e[We] ?? (e[We] = e.nodeValue)) && (e[We] = r, e.nodeValue = `${r}`);
}
function Ss(e, t) {
  return Ts(e, t);
}
const vt = /* @__PURE__ */ new Map();
function Ts(e, { target: t, anchor: r, props: n = {}, events: s, context: i, intro: o = !0, transformError: f }) {
  Xn();
  var d = void 0, a = ts(() => {
    var u = r ?? t.appendChild(Hr());
    gs(u, { pending: () => {
    } }, (c) => {
      Nn({});
      var _ = q;
      i && (_.c = i), s && (n.$$events = s), d = e(c, n) || kr(), Dn();
    }, f);
    var h = /* @__PURE__ */ new Set(), v = (c) => {
      for (var _ = 0; _ < c.length; _++) {
        var g = c[_];
        if (!h.has(g)) {
          h.add(g);
          var S = _s(g);
          for (const D of [t, document]) {
            var I = vt.get(D);
            I === void 0 && (I = /* @__PURE__ */ new Map(), vt.set(D, I));
            var k = I.get(g);
            k === void 0 ? (D.addEventListener(g, zt, { passive: S }), I.set(g, 1)) : I.set(g, k + 1);
          }
        }
      }
    };
    return v(cn(an)), Ht.add(v), () => {
      var S;
      for (var c of h)
        for (const I of [t, document]) {
          var _ = vt.get(I), g = _.get(c);
          --g == 0 ? (I.removeEventListener(c, zt), _.delete(c), _.size === 0 && vt.delete(I)) : _.set(c, g);
        }
      Ht.delete(v), u !== r && ((S = u.parentNode) == null || S.removeChild(u));
    };
  });
  return Ps.set(d, a), d;
}
let Ps = /* @__PURE__ */ new WeakMap();
const As = 24, Oi = 1e5;
function ks(e, { filter: t = { kind: "all" }, search: r = "", offset: n = 0, limit: s = As, pageId: i = null, contentType: o = "page", kind: f = null, sort: d = "newest", usage: a = "all", status: u = "active", focus: h = null, summary: v = !1 } = {}) {
  const c = new URL(e, "http://cms.local");
  for (const _ of ["search", "folderId", "contentType", "contentId", "kind", "sort", "usage", "status", "focus"]) c.searchParams.delete(_);
  return c.searchParams.set("offset", String(n)), c.searchParams.set("limit", String(s)), h && c.searchParams.set("focus", h), v ? c.searchParams.set("summary", "1") : c.searchParams.delete("summary"), ["image", "document", "video"].includes(f) && c.searchParams.set("kind", f), d !== "newest" && c.searchParams.set("sort", d), a !== "all" && c.searchParams.set("usage", a), u !== "active" && c.searchParams.set("status", u), r.trim() && c.searchParams.set("search", r.trim()), t.kind === "folder" && c.searchParams.set("folderId", t.id), t.kind === "unfiled" && c.searchParams.set("folderId", "unfiled"), t.kind === "page" && i && (c.searchParams.set("contentType", o), c.searchParams.set("contentId", i)), /^https?:\/\//.test(e) ? c.toString() : c.pathname + c.search;
}
function H(e, t) {
  return e.replace("{id}", encodeURIComponent(t));
}
function Ii(e) {
  var t, r;
  return ((t = /^\/media\/images\/([a-f0-9]{64}\.(?:png|jpg|webp))$/.exec(e)) == null ? void 0 : t[1]) || ((r = /^\/media\/files\/([a-f0-9]{64}\.pdf)$/.exec(e)) == null ? void 0 : r[1]) || null;
}
function xi(e, t) {
  const r = new Map(e.map((n) => [n.id, n]));
  for (const n of t) r.set(n.id, n);
  return [...r.values()];
}
function Ci(e) {
  return !Number.isFinite(e) || e < 0 ? "" : e < 1e3 ? e + " B" : e < 1e6 ? (e / 1e3).toFixed(e < 1e4 ? 1 : 0) + " KB" : (e / 1e6).toFixed(1) + " MB";
}
class Ri {
  constructor() {
    R(this, "sequence", 0);
    R(this, "controller", null);
  }
  async run(t) {
    var s;
    (s = this.controller) == null || s.abort();
    const r = ++this.sequence, n = this.controller = new AbortController();
    try {
      const i = await t(n.signal);
      return r === this.sequence && !n.signal.aborted ? { value: i, stale: !1 } : { stale: !0 };
    } catch (i) {
      if (r !== this.sequence || n.signal.aborted) return { stale: !0 };
      throw i;
    }
  }
  cancel() {
    var t;
    this.sequence++, (t = this.controller) == null || t.abort();
  }
}
function Os(e) {
  return (e == null ? void 0 : e.kind) || ((e == null ? void 0 : e.mimeType) === "application/pdf" ? "document" : "image");
}
function Mi(e) {
  const t = Os(e);
  return t === "video" ? e.provider === "vimeo" ? "Vimeo" : "YouTube" : t === "document" ? "PDF document" : "Image";
}
function Fi(e, t = "all") {
  const r = e.type || "", n = r === "application/pdf" || !r && /\.pdf$/i.test(e.name || ""), s = ["image/jpeg", "image/png", "image/webp"].includes(r) || !r && /\.(?:jpe?g|png|webp)$/i.test(e.name || "");
  return t === "video" ? "Add a YouTube or Vimeo link to save a video." : t === "image" && n ? "Choose a JPEG, PNG, or WebP image here." : t === "document" && !n ? "Choose a PDF document here." : !n && !s ? "Choose a JPEG, PNG, WebP, or PDF file." : e.size > (n ? 1e7 : 2e6) ? n ? "Choose a PDF below 10 MB." : "Choose an image below 2 MB." : "";
}
function Is(e, { fetch: t = globalThis.fetch, timeoutMs: r = 2e4, uploadTimeoutMs: n = 12e4 } = {}) {
  const s = e.mediaAccountId;
  let i = !1;
  async function o(a, { signal: u, timeout: h = r, retryableUpload: v = !1, ...c } = {}) {
    const _ = new AbortController();
    let g = !1;
    const S = () => _.abort();
    u != null && u.aborted ? S() : u == null || u.addEventListener("abort", S, { once: !0 });
    const I = setTimeout(() => {
      g = !0, _.abort();
    }, h);
    try {
      const k = await t(a, { credentials: "same-origin", ...c, signal: _.signal, headers: { Accept: "application/json", "X-CSRF-Token": e.csrf, ...c.headers } });
      if (k.redirected || k.status === 401 || k.status === 403)
        throw i = !0, Object.assign(new Error("Your session expired. Sign in again in another tab, then retry. Keep this page open."), { status: k.redirected ? 401 : k.status });
      if (k.status === 413)
        throw Object.assign(new Error("The server rejected this file size. Images can be up to 2 MB and PDFs up to 10 MB; your hosting upload limit may be lower."), { status: 413 });
      const D = await k.json().catch((or) => {
        if (_.signal.aborted) throw or;
        const xt = k.status === 415 ? "This file type is not supported. Choose a JPEG, PNG, WebP, or PDF file." : "The media library returned an unreadable response. Please retry.";
        throw Object.assign(new Error(xt), { status: k.status });
      });
      if (!D || typeof D != "object" || Array.isArray(D)) throw Object.assign(new Error("The media library returned an unreadable response. Please retry."), { status: k.status });
      if (!k.ok) {
        const xt = (Array.isArray(D.violations) ? D.violations : []).map((ur) => ur.title || ur.message).filter(Boolean).join(" ");
        throw Object.assign(new Error(D.message || xt || D.detail || "The media library could not complete this request."), { status: k.status });
      }
      return D;
    } catch (k) {
      throw g ? new Error(v ? "This upload took too long. Retry unfinished files to continue safely." : c.method && c.method !== "GET" ? "The request took too long. Check the library before retrying." : "The library took too long to respond. Please retry.") : k;
    } finally {
      clearTimeout(I), u == null || u.removeEventListener("abort", S);
    }
  }
  const f = (a, u) => ({ method: a, headers: { "Content-Type": "application/json" }, body: JSON.stringify(u) }), d = (a) => a.item || a;
  return { async refreshSession(a = {}) {
    var h;
    if (!i) return;
    if (!e.mediaSessionUrl || !s)
      throw new Error("Sign in again, then reload this page before uploading. Completed uploads remain in your library.");
    const u = await o(e.mediaSessionUrl, a);
    if ((h = a.signal) != null && h.aborted) throw new DOMException("Aborted", "AbortError");
    if (u.accountId !== s)
      throw new Error("You are signed in to a different account. Sign in as the account that started this upload before retrying.");
    if (typeof u.csrf != "string" || !u.csrf)
      throw new Error("The session could not be renewed. Keep this page open and retry after signing in.");
    e.csrf = u.csrf, i = !1;
  }, list(a, u = {}) {
    return o(ks(e.mediaLibraryUrl, a), u);
  }, async folders(a = {}) {
    return (await o(e.mediaFoldersUrl, a)).folders;
  }, async item(a, u = {}) {
    return d(await o(H(e.mediaItemUrl || e.mediaMoveUrl, a), u));
  }, createFolder(a) {
    return o(e.mediaFoldersUrl, f("POST", { name: a }));
  }, renameFolder(a, u) {
    return o(H(e.mediaFolderUrl, a), f("PUT", { name: u }));
  }, async move(a, u, h = null) {
    return d(await o(H(e.mediaMoveUrl, a), f("PATCH", { folderId: u, ...h !== null ? { version: h } : {} })));
  }, async updateItem(a, u) {
    return d(await o(H(e.mediaMetadataUrl, a), f("PUT", u)));
  }, async archiveItem(a, u) {
    return d(await o(H(e.mediaArchiveUrl, a), f("POST", { version: u })));
  }, async restoreItem(a, u) {
    return d(await o(H(e.mediaRestoreUrl, a), f("POST", { version: u })));
  }, deleteItem(a, u) {
    return o(H(e.mediaDeleteUrl, a), f("POST", { version: u }));
  }, deleteFolder(a) {
    return o(H(e.mediaFolderUrl, a), { method: "DELETE" });
  }, async batch(a) {
    return (await o(e.mediaBatchUrl, f("POST", a))).items;
  }, async addVideo(a, u = "", h = null, v = {}) {
    return d(await o(e.mediaVideoUrl, { ...f("POST", { url: a, name: u, folderId: h }), ...v }));
  }, galleries({ search: a = "", offset: u = 0, limit: h = 24, status: v = "active" } = {}, c = {}) {
    const _ = new URL(e.galleryLibraryUrl, "http://cms.local");
    return _.searchParams.set("offset", String(u)), _.searchParams.set("limit", String(h)), _.searchParams.set("status", v), a.trim() ? _.searchParams.set("search", a.trim()) : _.searchParams.delete("search"), o(/^https?:\/\//.test(e.galleryLibraryUrl) ? _.toString() : _.pathname + _.search, c);
  }, async gallery(a, u = {}) {
    const h = await o(H(e.galleryItemUrl, a), u);
    return h.gallery || h;
  }, async createGallery(a, u = {}) {
    const h = await o(e.galleryLibraryUrl, { ...f("POST", a), ...u });
    return h.gallery || h;
  }, async updateGallery(a, u, h = {}) {
    const v = await o(H(e.galleryItemUrl, a), { ...f("PUT", u), ...h });
    return v.gallery || v;
  }, async archiveGallery(a, u, h = {}) {
    const v = await o(H(e.galleryArchiveUrl, a), { ...f("POST", { version: u }), ...h });
    return v.gallery || v;
  }, async restoreGallery(a, u, h = {}) {
    const v = await o(H(e.galleryRestoreUrl, a), { ...f("POST", { version: u }), ...h });
    return v.gallery || v;
  }, async upload(a, u = null, { uploadKey: h, checkDuplicate: v, ...c } = {}) {
    const _ = new FormData();
    return _.append(e.mediaUploadUrl ? "file" : "image", a), u && _.append("folderId", u), h && _.append("uploadKey", h), v && _.append("checkDuplicate", "1"), d(await o(e.mediaUploadUrl || e.imageUploadUrl, { ...c, method: "POST", body: _, timeout: n, retryableUpload: !!h }));
  } };
}
async function $e(e, t, r) {
  try {
    const { default: n } = await t;
    e.replaceChildren(), Ss(n, { target: e, props: r });
  } catch (n) {
    const s = document.createElement("p");
    s.setAttribute("role", "alert"), s.textContent = "This control could not load. Reload the page to try again.", e.append(s), console.error(n);
  }
}
const Dt = document.querySelector("[data-editor-config]");
if (Dt) {
  const e = JSON.parse(Dt.dataset.editorConfig);
  $e(Dt, import("./PageEditor-BxFc7cRC.js"), { config: e });
}
const Ut = document.querySelector("[data-media-config]");
if (Ut) {
  const e = JSON.parse(Ut.dataset.mediaConfig);
  $e(Ut, import("./MediaWorkspace-p57QISHy.js"), { config: e, media: Is(e) });
}
const Lt = document.querySelector("[data-navigation-config]");
if (Lt) {
  const e = JSON.parse(Lt.dataset.navigationConfig);
  $e(Lt, import("./SiteNavigation-JnB3tRke.js"), { config: e });
}
for (const e of document.querySelectorAll("[data-document-field]")) {
  const t = document.getElementById(e.dataset.documentField);
  if (!t) continue;
  const r = JSON.parse(e.dataset.documentConfig);
  $e(e, import("./InlineDocumentField-SC8De0dM.js"), { field: t, config: r });
}
for (const e of document.querySelectorAll("[data-site-image-field]")) {
  const t = document.getElementById(e.dataset.siteImageField);
  if (!t) continue;
  const r = JSON.parse(e.dataset.siteImageConfig), n = e.dataset.siteImageLabel;
  $e(e, import("./SiteImageField-DqpqJjqI.js"), { field: t, config: r, label: n });
}
for (const e of document.querySelectorAll("[data-site-links-field]")) {
  const t = document.getElementById(e.dataset.siteLinksField);
  t && $e(e, import("./SiteLinksField-CdnAOZNE.js"), { field: t });
}
export {
  pr as $,
  vn as A,
  _i as B,
  Hr as C,
  T as D,
  ot as E,
  Ii as F,
  H as G,
  Os as H,
  xi as I,
  Rs as J,
  _e as K,
  Ri as L,
  Pt as M,
  Ws as N,
  m as O,
  Me as P,
  St as Q,
  st as R,
  Jn as S,
  ht as T,
  x as U,
  Bn as V,
  rt as W,
  ei as X,
  Hs as Y,
  L as Z,
  zs as _,
  vi as a,
  Ys as a0,
  tr as a1,
  si as a2,
  Js as a3,
  Se as a4,
  nt as a5,
  Ns as a6,
  ir as a7,
  Wn as a8,
  Ks as a9,
  Si as aA,
  Ci as aB,
  Fi as aC,
  Mi as aD,
  Oi as aE,
  As as aF,
  q as aG,
  kr as aH,
  wt as aI,
  Bs as aJ,
  Fs as aK,
  Qs as aL,
  cn as aM,
  js as aN,
  Vs as aO,
  ii as aP,
  qs as aQ,
  $ as aR,
  oe as aS,
  Gs as aT,
  di as aU,
  It as aV,
  $s as aa,
  yi as ab,
  ae as ac,
  gt as ad,
  Te as ae,
  ls as af,
  hi as ag,
  gi as ah,
  wn as ai,
  En as aj,
  ri as ak,
  un as al,
  li as am,
  Zs as an,
  Ds as ao,
  yn as ap,
  bn as aq,
  _n as ar,
  Cs as as,
  Ls as at,
  qn as au,
  Xs as av,
  bi as aw,
  Ei as ax,
  vs as ay,
  ti as az,
  me as b,
  oi as c,
  Ai as d,
  pi as e,
  mi as f,
  ye as g,
  ki as h,
  Pi as i,
  Dn as j,
  ve as k,
  ni as l,
  ui as m,
  Ti as n,
  fi as o,
  Nn as p,
  et as q,
  ns as r,
  ci as s,
  zr as t,
  fs as u,
  wi as v,
  Is as w,
  ai as x,
  ss as y,
  Ms as z
};
