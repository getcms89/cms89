var fn = Object.defineProperty;
var ur = (e) => {
  throw TypeError(e);
};
var un = (e, t, r) => t in e ? fn(e, t, { enumerable: !0, configurable: !0, writable: !0, value: r }) : e[t] = r;
var R = (e, t, r) => un(e, typeof t != "symbol" ? t + "" : t, r), Ct = (e, t, r) => t.has(e) || ur("Cannot " + r);
var o = (e, t, r) => (Ct(e, t, "read from private field"), r ? r.call(e) : t.get(e)), P = (e, t, r) => t.has(e) ? ur("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, r), w = (e, t, r, n) => (Ct(e, t, "write to private field"), n ? n.call(e, r) : t.set(e, r), r), p = (e, t, r) => (Ct(e, t, "access private method"), r);
var cn = Array.isArray, dn = Array.prototype.indexOf, lt = Array.prototype.includes, hn = Array.from, br = Object.defineProperty, rt = Object.getOwnPropertyDescriptor, Rs = Object.getOwnPropertyDescriptors, _n = Object.prototype, vn = Array.prototype, pn = Object.getPrototypeOf, cr = Object.isExtensible;
const mn = () => {
};
function Ms(e) {
  return typeof (e == null ? void 0 : e.then) == "function";
}
function gn(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Sr() {
  var e, t, r = new Promise((n, s) => {
    e = n, t = s;
  });
  return { promise: r, resolve: e, reject: t };
}
function Fs(e, t) {
  if (Array.isArray(e))
    return e;
  if (t === void 0 || !(Symbol.iterator in e))
    return Array.from(e);
  const r = [];
  for (const n of e)
    if (r.push(n), r.length === t) break;
  return r;
}
const N = 2, Ve = 4, Ot = 8, Zt = 1 << 24, Z = 16, oe = 32, be = 64, jt = 128, Qt = 256, ee = 512, C = 1024, A = 2048, Y = 4096, W = 8192, L = 16384, ze = 32768, wt = 1 << 25, ot = 65536, Et = 1 << 17, yn = 1 << 18, Je = 1 << 19, wn = 1 << 20, Ns = 1 << 25, bt = 1 << 21, De = 1 << 22, we = 1 << 23, nt = Symbol("$state"), Tr = Symbol("component"), Ds = Symbol("legacy props"), Us = Symbol(""), En = Symbol("attributes"), bn = Symbol("class"), Sn = Symbol("style"), $e = Symbol("text"), pt = Symbol("form reset"), dt = new class extends Error {
  constructor() {
    super(...arguments);
    R(this, "name", "StaleReactionError");
    R(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
var Er;
const js = !!((Er = globalThis.document) != null && Er.contentType) && globalThis.document.contentType.includes("xml"), qs = 1, Bs = 2, Gs = 4, Vs = 8, Ys = 16, Hs = 1, zs = 4, Js = 8, Ks = 16, Ws = 1, $s = 2, Pr = {}, x = Symbol("uninitialized"), Tn = "http://www.w3.org/1999/xhtml", Xs = "http://www.w3.org/2000/svg", Zs = "@attach";
function Pn() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function Qs() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function An() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
function Ar(e) {
  return e === this.v;
}
function kn(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function kr(e) {
  return !kn(e, this.v);
}
function On() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function ei(e, t, r) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function In(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function xn() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Cn(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Rn() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function ti(e) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function Mn() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Fn() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Nn() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Dn() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
let q = null;
function Ye(e) {
  q = e;
}
function Un(e, t = !1, r) {
  q = { p: q, i: !1, c: null, e: null, s: e, x: null, r: T, l: null };
}
function Ln(e) {
  var t = q, r = t.e;
  if (r !== null) {
    t.e = null;
    for (var n of r)
      Kr(n);
  }
  return e !== void 0 && (t.x = e), t.i = !0, q = t.p, Or(e);
}
function Or(e = {}) {
  return br(e, Tr, { value: !0 }), e;
}
function Ir() {
  return !0;
}
let Ae = [];
function xr() {
  var e = Ae;
  Ae = [], gn(e);
}
function _e(e) {
  if (Ae.length === 0 && !st) {
    var t = Ae;
    queueMicrotask(() => {
      t === Ae && xr();
    });
  }
  Ae.push(e);
}
function jn() {
  for (; Ae.length > 0; )
    xr();
}
const qn = -7169;
function O(e, t) {
  e.f = e.f & qn | t;
}
function er(e) {
  (e.f & ee) !== 0 || e.deps === null ? O(e, C) : O(e, Y);
}
function Cr(e, t) {
  (e.f & A) !== 0 ? t.set(e, A) : (e.f & Y) !== 0 && t.get(e) !== A && t.set(e, Y), O(e, C);
}
function ri(e, t) {
  if (t) {
    const r = document.body;
    e.autofocus = !0, _e(() => {
      document.activeElement === r && e.focus();
    });
  }
}
let dr = !1;
function Bn() {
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
  $(null), fe(null);
  try {
    return e();
  } finally {
    $(t), fe(r);
  }
}
function ni(e, t, r, n = r) {
  e.addEventListener(t, () => Ke(r));
  const s = e[pt];
  s ? e[pt] = () => {
    s(), n(!0);
  } : e[pt] = () => n(!0), Bn();
}
function Gn(e, t, r, n) {
  const s = tr;
  var i = e.filter((d) => !d.settled), l = t.map(s);
  if (r.length === 0 && i.length === 0) {
    n(l);
    return;
  }
  var u = T, c = Vn(), a = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((d) => d.promise)) : null;
  function f(d) {
    if ((u.f & L) === 0) {
      c();
      try {
        n([...l, ...d]);
      } catch (_) {
        se(_, u);
      }
      St();
    }
  }
  var h = Rr();
  if (r.length === 0) {
    a.then(() => f([])).finally(h);
    return;
  }
  function v() {
    Promise.all(r.map((d) => Yn(d))).then(f).catch((d) => se(d, u)).finally(h);
  }
  a ? a.then(() => {
    if ((u.f & L) !== 0) {
      h();
      return;
    }
    c(), v(), St();
  }) : v();
}
function Vn() {
  var e = T, t = y, r = q, n = m;
  return function(i = !0) {
    fe(e), $(t), Ye(r), i && (e.f & L) === 0 && (n == null || n.activate(), n == null || n.apply());
  };
}
function St(e = !0) {
  fe(null), $(null), Ye(null), e && (m == null || m.deactivate());
}
function Rr() {
  var e = T, t = e.b, r = m, n = !!(t != null && t.is_rendered());
  return t == null || t.update_pending_count(1, r), r.increment(n, e), () => {
    t == null || t.update_pending_count(-1, r), r.decrement(n, e);
  };
}
function tr(e) {
  var t = N | A;
  return T !== null && (T.f |= Je), { ctx: q, deps: null, effects: null, equals: Ar, f: t, fn: e, reactions: null, rv: 0, v: x, wv: 0, parent: T, ac: null };
}
const Xe = Symbol("obsolete");
function Yn(e, t, r) {
  let n = T;
  n === null && On();
  var s = void 0, i = ht(x), l = !y, u = /* @__PURE__ */ new Set();
  return ss(() => {
    var d, _;
    var c = T, a = Sr();
    s = a.promise;
    try {
      Promise.resolve(e()).then(a.resolve, (g) => {
        g !== dt && a.reject(g);
      }).finally(St);
    } catch (g) {
      a.reject(g), St();
    }
    var f = m;
    if (l) {
      if ((c.f & ze) !== 0)
        var h = Rr();
      if ((d = n.b) != null && d.is_rendered())
        (_ = f.async_deriveds.get(c)) == null || _.reject(Xe);
      else
        for (const g of u.values())
          g.reject(Xe);
      u.add(a), f.async_deriveds.set(c, a);
    }
    const v = (g, S = void 0) => {
      h == null || h(), u.delete(a), S !== Xe && (f.activate(), S ? (i.f |= we, Pt(i, S)) : ((i.f & we) !== 0 && (i.f ^= we), Pt(i, g)), f.deactivate());
    };
    a.promise.then(v, (g) => v(null, g || "unknown"));
  }), Jr(() => {
    for (const c of u)
      c.reject(Xe);
  }), new Promise((c) => {
    function a(f) {
      function h() {
        f === s ? c(i) : a(s);
      }
      f.then(h, h);
    }
    a(s);
  });
}
function si(e) {
  const t = tr(e);
  return Qr(t), t;
}
function ii(e) {
  const t = tr(e);
  return t.equals = kr, t;
}
function Hn(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var r = 0; r < t.length; r += 1)
      ae(t[r]);
  }
}
function rr(e) {
  var t, r = T, n = e.parent;
  if (!Se && n !== null && e.v !== x && (n.f & (L | W)) !== 0)
    return Pn(), e.v;
  fe(n);
  try {
    Hn(e), t = nn(e);
  } finally {
    fe(r);
  }
  return t;
}
function Mr(e) {
  var t = rr(e);
  if (!e.equals(t) && (e.wv = tn(), (!(m != null && m.is_fork) || e.deps === null) && (m !== null ? (m.capture(e, t, !0), Ee == null || Ee.capture(e, t, !0)) : e.v = t, e.deps === null))) {
    O(e, C);
    return;
  }
  Se || (M !== null ? (ar() || m != null && m.is_fork) && M.set(e, t) : er(e));
}
function zn(e) {
  var t;
  if (e.effects !== null)
    for (const r of e.effects)
      (r.teardown || r.ac) && ((t = r.teardown) == null || t.call(r), r.ac !== null && Ke(() => {
        r.ac.abort(dt), r.ac = null;
      }), r.fn !== null && (r.teardown = mn), ft(r, 0), lr(r));
}
function Fr(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && He(t);
}
let Rt = null, Fe = null, m = null, Ee = null, M = null, qt = null, st = !1, Mt = !1, it = null, mt = null;
var hr = 0;
let Jn = 1;
var Ue, Le, je, ce, qe, de, ut, te, re, Be, Ie, E, Bt, Nr, Gt, Ze, Vt, Dr, Ur, Lr, Ne, Kn, Qe;
const At = class At {
  constructor() {
    P(this, E);
    R(this, "id", Jn++);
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
    P(this, ut, []);
    P(this, te, /* @__PURE__ */ new Map());
    P(this, re, /* @__PURE__ */ new Map());
    P(this, Be, /* @__PURE__ */ new Set());
    R(this, "is_fork", !1);
    P(this, Ie, !1);
    Fe === null ? Rt = Fe = this : (Fe.next = this, this.prev = Fe), Fe = this;
  }
  skip_effect(t) {
    o(this, re).has(t) || o(this, re).set(t, { d: [], m: [] }), o(this, Be).delete(t);
  }
  unskip_effect(t, r = (n) => this.schedule(n)) {
    var n = o(this, re).get(t);
    if (n) {
      o(this, re).delete(t);
      for (var s of n.d)
        O(s, A), r(s);
      for (s of n.m)
        O(s, Y), r(s);
    }
    o(this, Be).add(t);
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
    for (const r of o(this, Le)) r(this);
    o(this, Le).clear();
    for (const r of this.async_deriveds.values())
      r.reject(Xe);
    p(this, E, Qe).call(this), (t = o(this, qe)) == null || t.resolve();
  }
  register_created_effect(t) {
    o(this, ut).push(t);
  }
  increment(t, r) {
    if (w(this, je, o(this, je) + 1), t) {
      let n = o(this, ce).get(r) ?? 0;
      o(this, ce).set(r, n + 1);
    }
  }
  decrement(t, r) {
    if (w(this, je, o(this, je) - 1), t) {
      let n = o(this, ce).get(r) ?? 0;
      n === 1 ? o(this, ce).delete(r) : o(this, ce).set(r, n - 1);
    }
    o(this, Ie) || (w(this, Ie, !0), _e(() => {
      w(this, Ie, !1), this.linked && this.flush();
    }));
  }
  transfer_reactions(t) {
    for (const [r, n] of t)
      this.add_dirty_reaction(r, n);
    t.clear();
  }
  add_dirty_reaction(t, r) {
    (r === A || o(this, te).get(t) !== A) && o(this, te).set(t, r);
  }
  oncommit(t) {
    o(this, Ue).add(t);
  }
  ondiscard(t) {
    o(this, Le).add(t);
  }
  settled() {
    return (o(this, qe) ?? w(this, qe, Sr())).promise;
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
    o(this, de).push(t);
  }
};
Ue = new WeakMap(), Le = new WeakMap(), je = new WeakMap(), ce = new WeakMap(), qe = new WeakMap(), de = new WeakMap(), ut = new WeakMap(), te = new WeakMap(), re = new WeakMap(), Be = new WeakMap(), Ie = new WeakMap(), E = new WeakSet(), Bt = function() {
  if (this.is_fork) return !0;
  for (const t of o(this, ce).keys())
    if (!p(this, E, Nr).call(this, t))
      return !0;
  return !1;
}, Nr = function(t) {
  for (var r = t; r !== null; r = r.parent)
    if (o(this, re).has(r)) return !0;
  return !1;
}, Gt = function() {
  var t = [];
  for (const i of o(this, de))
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
  var u, c, a, f;
  this.started = !0;
  for (const [h, v] of o(this, te))
    O(h, v), this.schedule(h);
  this.apply();
  for (var t = it = [], r = [], n = mt = []; o(this, de).length > 0; ) {
    hr++ > 1e3 && (p(this, E, Qe).call(this), $n());
    for (const h of p(this, E, Gt).call(this))
      try {
        p(this, E, Vt).call(this, h, t, r);
      } catch (v) {
        throw Br(h), p(this, E, Bt).call(this) || this.discard(), v;
      }
  }
  if (m = null, n.length > 0) {
    var s = At.ensure();
    for (const h of n)
      s.schedule(h);
  }
  if (it = null, mt = null, p(this, E, Bt).call(this)) {
    p(this, E, Ne).call(this, r), p(this, E, Ne).call(this, t);
    for (const [h, v] of o(this, re))
      qr(h, v);
    n.length > 0 && p(u = m, E, Ze).call(u);
    return;
  }
  const i = p(this, E, Dr).call(this);
  if (i) {
    p(this, E, Ne).call(this, r), p(this, E, Ne).call(this, t), p(c = i, E, Lr).call(c, this);
    return;
  }
  o(this, te).clear();
  for (const h of o(this, Ue)) h(this);
  o(this, Ue).clear(), Ee = this, _r(r), _r(t), Ee = null, (a = o(this, qe)) == null || a.resolve();
  var l = m;
  o(this, je) === 0 && (o(this, de).length === 0 || l !== null) && p(this, E, Qe).call(this), l !== null && (ie.clear(), p(f = l, E, Ze).call(f));
}, Vt = function(t, r, n) {
  t.f ^= C;
  for (var s = t.first; s !== null; ) {
    var i = s.f, l = (i & (oe | be)) !== 0, u = l && (i & C) !== 0, c = u || (i & W) !== 0 || o(this, re).has(s);
    if (!c && s.fn !== null) {
      l ? s.f ^= C : (i & Ve) !== 0 ? r.push(s) : _t(s) && ((i & Z) !== 0 && this.add_dirty_reaction(s, Y), He(s));
      var a = s.first;
      if (a !== null) {
        s = a;
        continue;
      }
    }
    for (; s !== null; ) {
      var f = s.next;
      if (f !== null) {
        s = f;
        break;
      }
      s = s.parent;
    }
  }
}, Dr = function() {
  for (var t = this.prev; t !== null; t = t.prev)
    if (!t.is_fork && p(this, E, Ur).call(this, t)) return t;
  return null;
}, Ur = function(t) {
  for (const [r, [, n]] of this.current)
    if (!n && t.current.has(r))
      return !0;
  return !1;
}, Lr = function(t) {
  var n;
  for (const [s, i] of t.current)
    !this.previous.has(s) && t.previous.has(s) && this.previous.set(s, t.previous.get(s)), this.current.set(s, i);
  for (const [s, i] of t.async_deriveds) {
    const l = this.async_deriveds.get(s);
    l && i.promise.then(l.resolve).catch(l.reject);
  }
  t.async_deriveds.clear(), this.transfer_reactions(o(t, te));
  const r = (s) => {
    var i = s.reactions;
    if (i !== null && !((s.f & N) !== 0 && (s.f & (A | Y)) === 0))
      for (const c of i) {
        var l = c.f;
        if ((l & N) !== 0)
          r(c);
        else {
          var u = c;
          l & (De | Z) && !this.async_deriveds.has(u) && (o(this, te).delete(u), O(u, A), this.schedule(u));
        }
      }
  };
  for (const s of this.current.keys())
    r(s);
  this.oncommit(() => t.discard()), p(n = t, E, Qe).call(n), m = this, p(this, E, Ze).call(this);
}, Ne = function(t) {
  for (var r = 0; r < t.length; r += 1)
    Cr(t[r], o(this, te));
}, Kn = function() {
  var h, v;
  for (let d = Rt; d !== null; d = d.next) {
    var t = d.id < this.id, r = [];
    for (const [_, [g, S]] of this.current) {
      if (d.current.has(_)) {
        var n = d.current.get(_)[0];
        if (t && g !== n)
          d.current.set(_, [g, S]);
        else
          continue;
      }
      r.push(_);
    }
    if (t)
      for (const [_, g] of this.async_deriveds) {
        const S = d.async_deriveds.get(_);
        S && g.promise.then(S.resolve).catch(S.reject);
      }
    var s = [...d.current.keys()].filter((_) => !d.current.get(_)[1]);
    if (!(!d.started || s.length === 0)) {
      var i = s.filter((_) => !this.current.has(_));
      if (i.length === 0)
        t && d.discard();
      else if (r.length > 0) {
        if (t)
          for (const _ of o(this, Be))
            d.unskip_effect(_, (g) => {
              var S;
              (g.f & (Z | De)) !== 0 ? d.schedule(g) : p(S = d, E, Ne).call(S, [g]);
            });
        d.activate();
        var l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Map();
        for (var c of r)
          jr(c, i, l, u);
        u = /* @__PURE__ */ new Map();
        var a = [...d.current].filter(([_, g]) => {
          const S = this.current.get(_);
          return S ? S[0] !== g[0] || S[1] !== g[1] : !0;
        }).map(([_]) => _);
        if (a.length > 0)
          for (const _ of o(this, ut))
            (_.f & (L | W | Et)) === 0 && nr(_, a, u) && ((_.f & (De | Z)) !== 0 ? (O(_, A), d.schedule(_)) : d.add_dirty_reaction(_, A));
        if (o(d, de).length > 0 && !o(d, Ie)) {
          d.apply();
          for (var f of p(h = d, E, Gt).call(h))
            p(v = d, E, Vt).call(v, f, [], []);
        }
        d.deactivate();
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
function Wn(e) {
  var t = st, r = Ee;
  Ee = null, st = !0;
  try {
    for (var n; ; ) {
      if (jn(), m === null)
        return n;
      m.flush();
    }
  } finally {
    st = t, Ee = r;
  }
}
function $n() {
  try {
    Rn();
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
      if ((n.f & (L | W)) === 0 && _t(n) && (X = /* @__PURE__ */ new Set(), He(n), n.deps === null && n.first === null && n.nodes === null && n.teardown === null && n.ac === null && $r(n), (X == null ? void 0 : X.size) > 0)) {
        ie.clear();
        for (const s of X) {
          if ((s.f & (L | W)) !== 0) continue;
          const i = [s];
          let l = s.parent;
          for (; l !== null; )
            X.has(l) && (X.delete(l), i.push(l)), l = l.parent;
          for (let u = i.length - 1; u >= 0; u--) {
            const c = i[u];
            (c.f & (L | W)) === 0 && He(c);
          }
        }
        X.clear();
      }
    }
    X = null;
  }
}
function jr(e, t, r, n) {
  if (!r.has(e) && (r.add(e), e.reactions !== null))
    for (const s of e.reactions) {
      const i = s.f;
      (i & N) !== 0 ? jr(s, t, r, n) : (i & (De | Z)) !== 0 && (i & A) === 0 && nr(s, t, n) && (O(s, A), sr(s));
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
function qr(e, t) {
  if (!((e.f & oe) !== 0 && (e.f & C) !== 0)) {
    (e.f & A) !== 0 ? t.d.push(e) : (e.f & Y) !== 0 && t.m.push(e), O(e, C);
    for (var r = e.first; r !== null; )
      qr(r, t), r = r.next;
  }
}
function Br(e) {
  O(e, C);
  for (var t = e.first; t !== null; )
    Br(t), t = t.next;
}
let Tt = /* @__PURE__ */ new Set();
const ie = /* @__PURE__ */ new Map();
let Gr = !1;
function ht(e, t) {
  var r = { f: 0, v: e, reactions: null, equals: Ar, rv: 0, wv: 0 };
  return r;
}
function ve(e, t) {
  const r = ht(e);
  return Qr(r), r;
}
function ai(e, t = !1, r = !0) {
  const n = ht(e);
  return t || (n.equals = kr), n;
}
function me(e, t, r = !1) {
  y !== null && (!Q || (y.f & Et) !== 0) && Ir() && (y.f & (N | Z | De | Et)) !== 0 && (le === null || !le.has(e)) && Nn();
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
    e.wv = tn(), Pe = null, Yt = 0, Vr(e, A, r), Pe = null, T !== null && (T.f & C) !== 0 && (T.f & (oe | be)) === 0 && (z === null ? us([e]) : z.push(e)), !n.is_fork && Tt.size > 0 && !Gr && Xn();
  }
  return t;
}
function Xn() {
  Gr = !1;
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
function li(e, t = 1) {
  var r = ye(e), n = t === 1 ? r++ : r--;
  return me(e, r), n;
}
function at(e) {
  me(e, e.v + 1);
}
function Vr(e, t, r) {
  var n = e.reactions;
  if (n !== null) {
    var s = n.length;
    if (Yt += s, Yt > 1e5 && Pe === null && (Pe = /* @__PURE__ */ new Set()), Pe !== null) {
      if (Pe.has(e)) return;
      Pe.add(e);
    }
    for (var i = 0; i < s; i++) {
      var l = n[i], u = l.f, c = (u & A) === 0;
      if (c && O(l, t), (u & Et) !== 0)
        Tt.add(l);
      else if ((u & N) !== 0) {
        var a = l;
        M == null || M.delete(a), Vr(a, Y, r);
      } else if (c) {
        var f = l;
        (u & Z) !== 0 && X !== null && X.add(f), r !== null ? r.push(f) : sr(f);
      }
    }
  }
}
function et(e) {
  if (typeof e != "object" || e === null || nt in e || Tr in e)
    return e;
  const t = pn(e);
  if (t !== _n && t !== vn)
    return e;
  var r = /* @__PURE__ */ new Map(), n = cn(e), s = ve(0), i = Re, l = (u) => {
    if (Re === i)
      return u();
    var c = y, a = Re;
    $(null), gr(i);
    var f = u();
    return $(c), gr(a), f;
  };
  return n && r.set("length", ve(e.length)), new Proxy(e, { defineProperty(u, c, a) {
    (!("value" in a) || a.configurable === !1 || a.enumerable === !1 || a.writable === !1) && Mn();
    var f = r.get(c);
    return f === void 0 ? l(() => {
      var h = ve(a.value);
      return r.set(c, h), h;
    }) : me(f, a.value, !0), !0;
  }, deleteProperty(u, c) {
    var a = r.get(c);
    if (a === void 0) {
      if (c in u) {
        const f = l(() => ve(x));
        r.set(c, f), at(s);
      }
    } else
      me(a, x), at(s);
    return !0;
  }, get(u, c, a) {
    var d;
    if (c === nt)
      return e;
    var f = r.get(c), h = c in u;
    if (f === void 0 && (!h || (d = rt(u, c)) != null && d.writable) && (f = l(() => {
      var _ = et(h ? u[c] : x), g = ve(_);
      return g;
    }), r.set(c, f)), f !== void 0) {
      var v = ye(f);
      return v === x ? void 0 : v;
    }
    return Reflect.get(u, c, a);
  }, getOwnPropertyDescriptor(u, c) {
    var v;
    (v = this.has) == null || v.call(this, u, c);
    var a = Reflect.getOwnPropertyDescriptor(u, c), f = r.get(c);
    if (f !== void 0) {
      var h = ye(f);
      if (h === x)
        return;
      if (a && "value" in a)
        a.value = h;
      else
        return { enumerable: !0, configurable: !0, value: h, writable: !0 };
    }
    return a;
  }, has(u, c) {
    var v;
    if (c === nt)
      return !0;
    var a = r.get(c), f = a !== void 0 && a.v !== x || Reflect.has(u, c);
    if (a !== void 0 || (T !== null || y !== null) && (!f || (v = rt(u, c)) != null && v.writable)) {
      a === void 0 && (a = l(() => {
        var d = f ? et(u[c]) : x, _ = ve(d);
        return _;
      }), r.set(c, a));
      var h = ye(a);
      if (h === x)
        return !1;
    }
    return f;
  }, set(u, c, a, f) {
    var D;
    var h = r.get(c), v = c in u;
    if (n && c === "length")
      for (var d = a; d < h.v; d += 1) {
        var _ = r.get(d + "");
        _ !== void 0 ? me(_, x) : d in u && (_ = l(() => ve(x)), r.set(d + "", _));
      }
    if (h === void 0)
      (!v || (D = rt(u, c)) != null && D.writable) && (h = l(() => ve(void 0)), me(h, et(a)), r.set(c, h));
    else {
      v = h.v !== x;
      var g = l(() => et(a));
      me(h, g);
    }
    var S = Reflect.getOwnPropertyDescriptor(u, c);
    if (S != null && S.set && S.set.call(f, a), !v) {
      if (n && typeof c == "string") {
        var I = r.get("length"), k = Number(c);
        Number.isInteger(k) && k >= I.v && me(I, k + 1);
      }
      at(s);
    }
    return !0;
  }, ownKeys(u) {
    ye(s);
    var c = Reflect.ownKeys(u).filter((h) => {
      var v = r.get(h);
      return v === void 0 || v.v !== x;
    });
    for (var [a, f] of r)
      f.v !== x && !(a in u) && c.push(a);
    return c;
  }, setPrototypeOf() {
    Fn();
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
function oi(e, t) {
  return Object.is(vr(e), vr(t));
}
var pr, Zn, Yr, Hr;
function Qn() {
  if (pr === void 0) {
    pr = window, Zn = /Firefox/.test(navigator.userAgent);
    var e = Element.prototype, t = Node.prototype, r = Text.prototype;
    Yr = rt(t, "firstChild").get, Hr = rt(t, "nextSibling").get, cr(e) && (e[bn] = void 0, e[En] = null, e[Sn] = void 0, e.__e = void 0), cr(r) && (r[$e] = void 0);
  }
}
function zr(e = "") {
  return document.createTextNode(e);
}
function ir(e) {
  return Yr.call(e);
}
function It(e) {
  return Hr.call(e);
}
function fi(e, t) {
  return ir(e);
}
function ui(e, t = !1) {
  {
    var r = ir(e);
    return r instanceof Comment && r.data === "" ? It(r) : r;
  }
}
function ci(e, t = !1) {
  return ir(e);
}
function di(e, t = 1, r = !1) {
  let n = e;
  for (; t--; )
    n = It(n);
  return n;
}
function hi(e) {
  e.textContent = "";
}
function _i() {
  return !1;
}
function vi(e, t, r) {
  return t == null || t === Tn ? r ? document.createElement(e, { is: r }) : document.createElement(e) : r ? document.createElementNS(t, e, { is: r }) : document.createElementNS(t, e);
}
function es(e) {
  var t = T;
  if (t === null)
    return y.f |= we, e;
  if ((t.f & ze) === 0 && (t.f & Ve) === 0)
    throw e;
  se(e, t);
}
function se(e, t) {
  if (e === Pr)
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
function ts(e) {
  T === null && (y === null && Cn(), xn()), Se && In();
}
function rs(e, t) {
  var r = t.last;
  r === null ? t.last = t.first = e : (r.next = e, e.prev = r, t.last = e);
}
function ue(e, t) {
  var r = T;
  r !== null && (r.f & W) !== 0 && (e |= W);
  var n = { ctx: q, deps: null, nodes: null, f: e | A | ee, first: null, fn: t, last: null, next: null, parent: r, b: r && r.b, prev: null, teardown: null, wv: 0, ac: null };
  m == null || m.register_created_effect(n);
  var s = n;
  if ((e & Ve) !== 0)
    it !== null ? it.push(n) : Me.ensure().schedule(n);
  else if (t !== null) {
    try {
      He(n);
    } catch (l) {
      throw ae(n), l;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && (s.f & Je) === 0 && (s = s.first, (e & Z) !== 0 && (e & ot) !== 0 && s !== null && (s.f |= ot));
  }
  if (s !== null && (s.parent = r, r !== null && rs(s, r), y !== null && (y.f & N) !== 0 && (e & be) === 0)) {
    var i = y;
    (i.effects ?? (i.effects = [])).push(s);
  }
  return n;
}
function ar() {
  return y !== null && !Q;
}
function Jr(e) {
  const t = ue(Ot, null);
  return O(t, C), t.teardown = e, t;
}
function pi(e) {
  ts();
  var t = T.f, r = !y && (t & oe) !== 0 && q !== null && !q.i;
  if (r) {
    var n = q;
    (n.e ?? (n.e = [])).push(e);
  } else
    return Kr(e);
}
function Kr(e) {
  return ue(Ve | wn, e);
}
function ns(e) {
  Me.ensure();
  const t = ue(be | Je, e);
  return (r = {}) => new Promise((n) => {
    r.outro ? gt(t, () => {
      ae(t), n(void 0);
    }) : (ae(t), n(void 0));
  });
}
function mi(e) {
  return ue(Ve, e);
}
function ss(e) {
  return ue(De | Je, e);
}
function is(e, t = 0) {
  return ue(Ot | t, e);
}
function gi(e, t = [], r = [], n = []) {
  Gn(n, t, r, (s) => {
    ue(Ot, () => {
      e(...s.map(ye));
    });
  });
}
function as(e, t = 0) {
  var r = ue(Z | t, e);
  return r;
}
function yi(e, t = 0) {
  var r = ue(Zt | t, e);
  return r;
}
function Te(e) {
  return ue(oe | Je, e);
}
function Wr(e) {
  var t = e.teardown;
  if (t !== null) {
    const r = Se, n = y;
    mr(!0), $(null);
    try {
      t.call(null);
    } catch (s) {
      se(s, e.parent);
    } finally {
      mr(r), $(n);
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
function ls(e) {
  for (var t = e.first; t !== null; ) {
    var r = t.next;
    (t.f & oe) === 0 && ae(t), t = r;
  }
}
function ae(e, t = !0) {
  var r = !1;
  (t || (e.f & yn) !== 0) && e.nodes !== null && e.nodes.end !== null && (os(e.nodes.start, e.nodes.end), r = !0), e.f |= wt, lr(e, t && !r), ft(e, 0);
  var n = e.nodes && e.nodes.t;
  if (n !== null)
    for (const i of n)
      i.stop();
  Wr(e), e.f ^= wt, e.f |= L;
  var s = e.parent;
  s !== null && s.first !== null && $r(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.fn = e.nodes = e.ac = e.b = null;
}
function os(e, t) {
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
  e.f |= Qt, Xr(e, n, !0);
  var s = () => {
    r && ae(e), t && t();
  }, i = n.length;
  if (i > 0) {
    var l = () => --i || s();
    for (var u of n)
      u.out(l);
  } else
    s();
}
function Xr(e, t, r) {
  if ((e.f & W) === 0) {
    e.f ^= W;
    var n = e.nodes && e.nodes.t;
    if (n !== null)
      for (const u of n)
        (u.is_global || r) && t.push(u);
    for (var s = e.first; s !== null; ) {
      var i = s.next;
      if ((s.f & be) === 0) {
        var l = (s.f & ot) !== 0 || (s.f & oe) !== 0 && (e.f & Z) !== 0;
        Xr(s, t, l ? r : !1);
      }
      s = i;
    }
  }
}
function wi(e) {
  e.f &= ~Qt, Zr(e, !0);
}
function Zr(e, t) {
  if ((e.f & Qt) === 0 && (e.f & W) !== 0) {
    e.f ^= W, (e.f & C) === 0 && (O(e, A), Me.ensure().schedule(e));
    for (var r = e.first; r !== null; ) {
      var n = r.next, s = (r.f & ot) !== 0 || (r.f & oe) !== 0;
      Zr(r, s ? t : !1), r = n;
    }
    var i = e.nodes && e.nodes.t;
    if (i !== null)
      for (const l of i)
        (l.is_global || t) && l.in();
  }
}
function fs(e, t) {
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
function $(e) {
  y = e;
}
let T = null;
function fe(e) {
  T = e;
}
let le = null;
function Qr(e) {
  y !== null && ((y.f & bt) !== 0 || (y.f & N) !== 0) && (le ?? (le = /* @__PURE__ */ new Set())).add(e);
}
let j = null, V = 0, z = null;
function us(e) {
  z = e;
}
let en = 1, ke = 0, Re = ke;
function gr(e) {
  Re = e;
}
function tn() {
  return ++en;
}
function _t(e) {
  var t = e.f;
  if ((t & A) !== 0)
    return !0;
  if ((t & Y) !== 0) {
    for (var r = e.deps, n = r.length, s = 0; s < n; s++) {
      var i = r[s];
      if (_t(i) && Mr(i), i.wv > e.wv)
        return !0;
    }
    (t & ee) !== 0 && M === null && O(e, C);
  }
  return !1;
}
function rn(e, t, r = !0) {
  var n = e.reactions;
  if (n !== null && !(le !== null && le.has(e)))
    for (var s = 0; s < n.length; s++) {
      var i = n[s];
      (i.f & N) !== 0 ? rn(i, t, !1) : t === i && (r ? O(i, A) : (i.f & C) !== 0 && O(i, Y), sr(i));
    }
}
function nn(e) {
  var t = j, r = V, n = z, s = y, i = le, l = q, u = Q, c = Re, a = e.f;
  j = null, V = 0, z = null, y = (a & (oe | be)) === 0 ? e : null, le = null, Ye(e.ctx), Q = !1, Re = ++ke, e.ac !== null && (Ke(() => {
    e.ac.abort(dt);
  }), e.ac = null);
  try {
    e.f |= bt;
    var f = e.fn, h = f();
    e.f |= ze;
    var v = yr(e);
    if (Ir() && z !== null && !Q && v !== null && (e.f & (N | Y | A)) === 0)
      for (var d = 0; d < z.length; d++)
        rn(z[d], e);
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
    return yr(e), es(_);
  } finally {
    e.f ^= bt, j = t, V = r, z = n, y = s, le = i, Ye(l), Q = u, Re = c;
  }
}
function yr(e) {
  var s;
  var t = e.deps, r = m == null ? void 0 : m.is_fork;
  if (j !== null) {
    var n;
    if (r || ft(e, V), t !== null && V > 0)
      for (t.length = V + j.length, n = 0; n < j.length; n++)
        t[V + n] = j[n];
    else
      e.deps = t = j;
    if (ar() && (e.f & ee) !== 0)
      for (n = V; n < t.length; n++)
        ((s = t[n]).reactions ?? (s.reactions = [])).push(e);
  } else !r && t !== null && V < t.length && (ft(e, V), t.length = V);
  return t;
}
function cs(e, t) {
  let r = t.reactions;
  if (r !== null) {
    var n = dn.call(r, e);
    if (n !== -1) {
      var s = r.length - 1;
      s === 0 ? r = t.reactions = null : (r[n] = r[s], r.pop());
    }
  }
  if (r === null && (t.f & N) !== 0 && (j === null || !lt.call(j, t))) {
    var i = t;
    (i.f & ee) !== 0 && (i.f ^= ee), i.v !== x && er(i), i.ac !== null && Ke(() => {
      i.ac.abort(dt), i.ac = null, O(i, A);
    }), zn(i), ft(i, 0);
  }
}
function ft(e, t) {
  var r = e.deps;
  if (r !== null)
    for (var n = t; n < r.length; n++)
      cs(e, r[n]);
}
function He(e) {
  var t = e.f;
  if ((t & L) === 0) {
    O(e, C);
    var r = T;
    T = e;
    try {
      (t & (Z | Zt)) !== 0 ? ls(e) : lr(e), Wr(e);
      var n = nn(e);
      e.teardown = typeof n == "function" ? n : null, e.wv = en;
      var s;
    } finally {
      T = r;
    }
  }
}
async function Ei() {
  await Promise.resolve(), Wn();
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
    var l = e;
    if (Se) {
      var u = l.v;
      return ((l.f & C) === 0 && l.reactions !== null || an(l)) && (u = rr(l)), ie.set(l, u), u;
    }
    var c = (l.f & ee) === 0 && !Q && y !== null && (y.f & ee) !== 0, a = (l.f & ze) === 0;
    _t(l) && (c && (l.f |= ee), Mr(l)), c && !a && (Fr(l), sn(l));
  }
  if (M != null && M.has(e))
    return M.get(e);
  if ((e.f & we) !== 0)
    throw e.v;
  return e.v;
}
function sn(e) {
  if (e.f |= ee, e.deps !== null)
    for (const r of e.deps) {
      var t = r.reactions;
      t === null ? r.reactions = [e] : lt.call(t, e) || t.push(e), (r.f & N) !== 0 && (r.f & ee) === 0 && (Fr(r), sn(r));
    }
}
function an(e) {
  if (e.v === x) return !0;
  if (e.deps === null) return !1;
  for (const t of e.deps)
    if (ie.has(t) || (t.f & N) !== 0 && an(t))
      return !0;
  return !1;
}
function ds(e) {
  var t = Q;
  try {
    return Q = !0, e();
  } finally {
    Q = t;
  }
}
function bi(e) {
  return e.endsWith("capture") && e !== "gotpointercapture" && e !== "lostpointercapture";
}
const hs = ["beforeinput", "click", "change", "dblclick", "contextmenu", "focusin", "focusout", "input", "keydown", "keyup", "mousedown", "mousemove", "mouseout", "mouseover", "mouseup", "pointerdown", "pointermove", "pointerout", "pointerover", "pointerup", "touchend", "touchmove", "touchstart"];
function Si(e) {
  return hs.includes(e);
}
const _s = { formnovalidate: "formNoValidate", ismap: "isMap", nomodule: "noModule", playsinline: "playsInline", readonly: "readOnly", defaultvalue: "defaultValue", defaultchecked: "defaultChecked", srcobject: "srcObject", novalidate: "noValidate", allowfullscreen: "allowFullscreen", disablepictureinpicture: "disablePictureInPicture", disableremoteplayback: "disableRemotePlayback" };
function Ti(e) {
  return e = e.toLowerCase(), _s[e] ?? e;
}
const vs = ["touchstart", "touchmove"];
function ps(e) {
  return vs.includes(e);
}
const Oe = Symbol("events"), ln = /* @__PURE__ */ new Set(), Ht = /* @__PURE__ */ new Set();
function ms(e, t, r, n = {}) {
  function s(i) {
    if (n.capture || zt.call(t, i), !i.cancelBubble)
      return Ke(() => r == null ? void 0 : r.call(this, i));
  }
  return e.startsWith("pointer") || e.startsWith("touch") || e === "wheel" ? (s.__removed = !1, _e(() => {
    s.__removed || t.addEventListener(e, s, n);
  })) : t.addEventListener(e, s, n), s;
}
function Pi(e, t, r, n, s) {
  var i = { capture: n, passive: s }, l = ms(e, t, r, i);
  (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && Jr(() => {
    l.__removed = !0, t.removeEventListener(e, l, i);
  });
}
function Ai(e, t, r) {
  (t[Oe] ?? (t[Oe] = {}))[e] = r;
}
function ki(e) {
  for (var t = 0; t < e.length; t++)
    ln.add(e[t]);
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
  var l = 0, u = Ft === e && e[Oe];
  if (u) {
    var c = s.indexOf(u);
    if (c !== -1 && (t === document || t === window)) {
      e[Oe] = t;
      return;
    }
    var a = s.indexOf(t);
    if (a === -1)
      return;
    c <= a && (l = c);
  }
  if (i = s[l] || e.target, i !== t) {
    br(e, "currentTarget", { configurable: !0, get() {
      return i || r;
    } });
    var f = y, h = T;
    $(null), fe(null);
    try {
      for (var v, d = []; i !== null && i !== t; ) {
        try {
          var _ = (S = i[Oe]) == null ? void 0 : S[n];
          _ != null && (!i.disabled || e.target === i) && _.call(i, e);
        } catch (I) {
          v ? d.push(I) : v = I;
        }
        if (e.cancelBubble) break;
        l++, i = l < s.length ? s[l] : null;
      }
      if (v) {
        for (let I of d)
          queueMicrotask(() => {
            throw I;
          });
        throw v;
      }
    } finally {
      e[Oe] = t, delete e.currentTarget, $(f), fe(h);
    }
  }
}
function gs(e) {
  let t = 0, r = ht(0), n;
  return () => {
    ar() && (ye(r), is(() => (t === 0 && (n = ds(() => e(() => at(r)))), t += 1, () => {
      _e(() => {
        t -= 1, t === 0 && (n == null || n(), n = void 0, at(r));
      });
    })));
  };
}
var ys = ot | Je;
function ws(e, t, r, n) {
  new Es(e, t, r, n);
}
var J, Xt, K, xe, F, B, U, G, ne, Ce, ge, Ge, ct, he, kt, b, bs, Ss, Jt, pe, Ts, Kt, tt, yt, Wt, $t;
class Es {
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
    P(this, kt, gs(() => (w(this, he, ht(o(this, Ce))), () => {
      w(this, he, null);
    })));
    var i;
    w(this, J, t), w(this, K, r), w(this, xe, (l) => {
      var u = T;
      u.b = this, u.f |= jt, n(l);
    }), this.parent = T.b, this.transform_error = s ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((l) => l), w(this, F, as(() => {
      p(this, b, Kt).call(this);
    }, ys));
  }
  defer_effect(t) {
    Cr(t, o(this, ct));
  }
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!o(this, K).pending;
  }
  update_pending_count(t, r) {
    p(this, b, Wt).call(this, t, r), w(this, Ce, o(this, Ce) + t), !(!o(this, he) || o(this, Ge)) && (w(this, Ge, !0), _e(() => {
      w(this, Ge, !1), o(this, he) && Pt(o(this, he), o(this, Ce));
    }));
  }
  get_effect_pending() {
    return o(this, kt).call(this), ye(o(this, he));
  }
  error(t) {
    if (t === Pr || !o(this, K).onerror && !o(this, K).failed)
      throw t;
    m != null && m.is_fork ? (o(this, B) && m.skip_effect(o(this, B)), o(this, U) && m.skip_effect(o(this, U)), o(this, G) && m.skip_effect(o(this, G)), m.oncommit(() => {
      p(this, b, pe).call(this) || p(this, b, $t).call(this, t);
    })) : p(this, b, $t).call(this, t);
  }
}
J = new WeakMap(), Xt = new WeakMap(), K = new WeakMap(), xe = new WeakMap(), F = new WeakMap(), B = new WeakMap(), U = new WeakMap(), G = new WeakMap(), ne = new WeakMap(), Ce = new WeakMap(), ge = new WeakMap(), Ge = new WeakMap(), ct = new WeakMap(), he = new WeakMap(), kt = new WeakMap(), b = new WeakSet(), bs = function() {
  try {
    w(this, B, Te(() => o(this, xe).call(this, o(this, J))));
  } catch (t) {
    this.error(t);
  }
}, Ss = function(t) {
  const r = o(this, K).failed, { reset: n, invoke_onerror: s } = p(this, b, Jt).call(this, t);
  _e(s), r && w(this, G, Te(() => {
    r(o(this, J), () => t, () => n);
  }));
}, Jt = function(t) {
  var r = !1, n = !1;
  const s = () => {
    if (!p(this, b, pe).call(this)) {
      if (r) {
        An();
        return;
      }
      r = !0, n && Dn(), o(this, G) !== null && gt(o(this, G), () => {
        w(this, G, null);
      }), p(this, b, yt).call(this, () => {
        p(this, b, Kt).call(this);
      });
    }
  };
  return { reset: s, invoke_onerror: () => {
    var l, u;
    if (!p(this, b, pe).call(this))
      try {
        n = !0, (u = (l = o(this, K)).onerror) == null || u.call(l, t, s), n = !1;
      } catch (c) {
        se(c, o(this, F) && o(this, F).parent);
      }
  } };
}, pe = function() {
  return (o(this, F).f & (L | wt)) !== 0;
}, Ts = function() {
  const t = o(this, K).pending;
  t && (this.is_pending = !0, w(this, U, Te(() => t(o(this, J)))), _e(() => {
    if (!p(this, b, pe).call(this)) {
      var r = w(this, ne, document.createDocumentFragment()), n = zr(), s = !1;
      if (r.append(n), w(this, B, p(this, b, yt).call(this, () => {
        try {
          return Te(() => o(this, xe).call(this, n));
        } catch (i) {
          try {
            this.error(i), s = !0;
          } catch (l) {
            se(l, o(this, F).parent);
          }
          return null;
        }
      })), o(this, B) === null) {
        w(this, ne, null), s && p(this, b, tt).call(this, m);
        return;
      }
      o(this, ge) === 0 && (o(this, J).before(r), w(this, ne, null), gt(o(this, U), () => {
        w(this, U, null);
      }), p(this, b, tt).call(this, m));
    }
  }));
}, Kt = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), w(this, ge, 0), w(this, Ce, 0), w(this, B, Te(() => {
      o(this, xe).call(this, o(this, J));
    })), o(this, ge) > 0) {
      var t = w(this, ne, document.createDocumentFragment());
      fs(o(this, B), t);
      const r = o(this, K).pending;
      w(this, U, Te(() => r(o(this, J))));
    } else
      p(this, b, tt).call(this, m);
  } catch (r) {
    this.error(r);
  }
}, tt = function(t) {
  this.is_pending = !1, t.transfer_reactions(o(this, ct));
}, yt = function(t) {
  var r = T, n = y, s = q;
  fe(o(this, F)), $(o(this, F)), Ye(o(this, F).ctx);
  try {
    return Me.ensure(), t();
  } finally {
    fe(r), $(n), Ye(s);
  }
}, Wt = function(t, r) {
  var n;
  if (!this.has_pending_snippet()) {
    this.parent && p(n = this.parent, b, Wt).call(n, t, r);
    return;
  }
  w(this, ge, o(this, ge) + t), o(this, ge) === 0 && (p(this, b, tt).call(this, r), o(this, U) && gt(o(this, U), () => {
    w(this, U, null);
  }), o(this, ne) && (o(this, J).before(o(this, ne)), w(this, ne, null)));
}, $t = function(t) {
  o(this, B) && (ae(o(this, B)), w(this, B, null)), o(this, U) && (ae(o(this, U)), w(this, U, null)), o(this, G) && (ae(o(this, G)), w(this, G, null));
  let r = o(this, K).failed;
  const n = (s) => {
    if (p(this, b, pe).call(this)) return;
    const { reset: i, invoke_onerror: l } = p(this, b, Jt).call(this, s);
    l(), r && !p(this, b, pe).call(this) && w(this, G, p(this, b, yt).call(this, () => {
      try {
        return Te(() => {
          var u = T;
          u.b = this, u.f |= jt, r(o(this, J), () => s, () => i);
        });
      } catch (u) {
        return se(u, o(this, F).parent), null;
      }
    }));
  };
  _e(() => {
    if (!p(this, b, pe).call(this)) {
      var s;
      try {
        s = this.transform_error(t);
      } catch (i) {
        se(i, o(this, F) && o(this, F).parent);
        return;
      }
      s !== null && typeof s == "object" && typeof s.then == "function" ? s.then(n, (i) => se(i, o(this, F) && o(this, F).parent)) : n(s);
    }
  });
};
function Oi(e, t) {
  var r = t == null ? "" : typeof t == "object" ? `${t}` : t;
  r !== (e[$e] ?? (e[$e] = e.nodeValue)) && (e[$e] = r, e.nodeValue = `${r}`);
}
function Ps(e, t) {
  return As(e, t);
}
const vt = /* @__PURE__ */ new Map();
function As(e, { target: t, anchor: r, props: n = {}, events: s, context: i, intro: l = !0, transformError: u }) {
  Qn();
  var c = void 0, a = ns(() => {
    var f = r ?? t.appendChild(zr());
    ws(f, { pending: () => {
    } }, (d) => {
      Un({});
      var _ = q;
      i && (_.c = i), s && (n.$$events = s), c = e(d, n) || Or(), Ln();
    }, u);
    var h = /* @__PURE__ */ new Set(), v = (d) => {
      for (var _ = 0; _ < d.length; _++) {
        var g = d[_];
        if (!h.has(g)) {
          h.add(g);
          var S = ps(g);
          for (const D of [t, document]) {
            var I = vt.get(D);
            I === void 0 && (I = /* @__PURE__ */ new Map(), vt.set(D, I));
            var k = I.get(g);
            k === void 0 ? (D.addEventListener(g, zt, { passive: S }), I.set(g, 1)) : I.set(g, k + 1);
          }
        }
      }
    };
    return v(hn(ln)), Ht.add(v), () => {
      var S;
      for (var d of h)
        for (const I of [t, document]) {
          var _ = vt.get(I), g = _.get(d);
          --g == 0 ? (I.removeEventListener(d, zt), _.delete(d), _.size === 0 && vt.delete(I)) : _.set(d, g);
        }
      Ht.delete(v), f !== r && ((S = f.parentNode) == null || S.removeChild(f));
    };
  });
  return ks.set(c, a), c;
}
let ks = /* @__PURE__ */ new WeakMap();
const Os = 24, Ii = 1e5;
function Is(e, { filter: t = { kind: "all" }, search: r = "", offset: n = 0, limit: s = Os, pageId: i = null, contentType: l = "page", kind: u = null, sort: c = "newest", usage: a = "all", status: f = "active", focus: h = null, summary: v = !1 } = {}) {
  const d = new URL(e, "http://cms.local");
  for (const _ of ["search", "folderId", "contentType", "contentId", "kind", "sort", "usage", "status", "focus"]) d.searchParams.delete(_);
  return d.searchParams.set("offset", String(n)), d.searchParams.set("limit", String(s)), h && d.searchParams.set("focus", h), v ? d.searchParams.set("summary", "1") : d.searchParams.delete("summary"), ["image", "document", "video"].includes(u) && d.searchParams.set("kind", u), c !== "newest" && d.searchParams.set("sort", c), a !== "all" && d.searchParams.set("usage", a), f !== "active" && d.searchParams.set("status", f), r.trim() && d.searchParams.set("search", r.trim()), t.kind === "folder" && d.searchParams.set("folderId", t.id), t.kind === "unfiled" && d.searchParams.set("folderId", "unfiled"), t.kind === "page" && i && (d.searchParams.set("contentType", l), d.searchParams.set("contentId", i)), /^https?:\/\//.test(e) ? d.toString() : d.pathname + d.search;
}
function H(e, t) {
  return e.replace("{id}", encodeURIComponent(t));
}
function xi(e) {
  var t, r;
  return ((t = /^\/media\/images\/([a-f0-9]{64}\.(?:png|jpg|webp))$/.exec(e)) == null ? void 0 : t[1]) || ((r = /^\/media\/files\/([a-f0-9]{64}\.pdf)$/.exec(e)) == null ? void 0 : r[1]) || null;
}
function wr(e, t) {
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
function on(e) {
  return (e == null ? void 0 : e.kind) || ((e == null ? void 0 : e.mimeType) === "application/pdf" ? "document" : "image");
}
function Mi(e) {
  const t = on(e);
  return t === "video" ? e.provider === "vimeo" ? "Vimeo" : "YouTube" : t === "document" ? "PDF document" : "Image";
}
function Fi(e, t = "all") {
  const r = e.type || "", n = r === "application/pdf" || !r && /\.pdf$/i.test(e.name || ""), s = ["image/jpeg", "image/png", "image/webp"].includes(r) || !r && /\.(?:jpe?g|png|webp)$/i.test(e.name || "");
  return t === "video" ? "Add a YouTube or Vimeo link to save a video." : t === "image" && n ? "Choose a JPEG, PNG, or WebP image here." : t === "document" && !n ? "Choose a PDF document here." : !n && !s ? "Choose a JPEG, PNG, WebP, or PDF file." : e.size > (n ? 1e7 : 2e6) ? n ? "Choose a PDF below 10 MB." : "Choose an image below 2 MB." : "";
}
function Ni(e, { items: t, firstOffset: r, nextOffset: n, kindFilter: s, earlier: i, reset: l }) {
  const u = e.items.filter((c) => s === "all" || on(c) === s);
  return { items: l ? u : i ? wr(u, t) : wr(t, u), total: e.total, firstOffset: l || i ? e.offset : r, nextOffset: i ? n : e.offset + e.items.length };
}
function xs(e, { fetch: t = globalThis.fetch, timeoutMs: r = 2e4, uploadTimeoutMs: n = 12e4 } = {}) {
  const s = e.mediaAccountId;
  let i = !1;
  async function l(a, { signal: f, timeout: h = r, retryableUpload: v = !1, ...d } = {}) {
    const _ = new AbortController();
    let g = !1;
    const S = () => _.abort();
    f != null && f.aborted ? S() : f == null || f.addEventListener("abort", S, { once: !0 });
    const I = setTimeout(() => {
      g = !0, _.abort();
    }, h);
    try {
      const k = await t(a, { credentials: "same-origin", ...d, signal: _.signal, headers: { Accept: "application/json", "X-CSRF-Token": e.csrf, ...d.headers } });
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
        const xt = (Array.isArray(D.violations) ? D.violations : []).map((fr) => fr.title || fr.message).filter(Boolean).join(" ");
        throw Object.assign(new Error(D.message || xt || D.detail || "The media library could not complete this request."), { status: k.status });
      }
      return D;
    } catch (k) {
      throw g ? new Error(v ? "This upload took too long. Retry unfinished files to continue safely." : d.method && d.method !== "GET" ? "The request took too long. Check the library before retrying." : "The library took too long to respond. Please retry.") : k;
    } finally {
      clearTimeout(I), f == null || f.removeEventListener("abort", S);
    }
  }
  const u = (a, f) => ({ method: a, headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) }), c = (a) => a.item || a;
  return { async refreshSession(a = {}) {
    var h;
    if (!i) return;
    if (!e.mediaSessionUrl || !s)
      throw new Error("Sign in again, then reload this page before uploading. Completed uploads remain in your library.");
    const f = await l(e.mediaSessionUrl, a);
    if ((h = a.signal) != null && h.aborted) throw new DOMException("Aborted", "AbortError");
    if (f.accountId !== s)
      throw new Error("You are signed in to a different account. Sign in as the account that started this upload before retrying.");
    if (typeof f.csrf != "string" || !f.csrf)
      throw new Error("The session could not be renewed. Keep this page open and retry after signing in.");
    e.csrf = f.csrf, i = !1;
  }, list(a, f = {}) {
    return l(Is(e.mediaLibraryUrl, a), f);
  }, async folders(a = {}) {
    return (await l(e.mediaFoldersUrl, a)).folders;
  }, async item(a, f = {}) {
    return c(await l(H(e.mediaItemUrl || e.mediaMoveUrl, a), f));
  }, createFolder(a) {
    return l(e.mediaFoldersUrl, u("POST", { name: a }));
  }, renameFolder(a, f) {
    return l(H(e.mediaFolderUrl, a), u("PUT", { name: f }));
  }, async move(a, f, h = null) {
    return c(await l(H(e.mediaMoveUrl, a), u("PATCH", { folderId: f, ...h !== null ? { version: h } : {} })));
  }, async updateItem(a, f) {
    return c(await l(H(e.mediaMetadataUrl, a), u("PUT", f)));
  }, async archiveItem(a, f) {
    return c(await l(H(e.mediaArchiveUrl, a), u("POST", { version: f })));
  }, async restoreItem(a, f) {
    return c(await l(H(e.mediaRestoreUrl, a), u("POST", { version: f })));
  }, deleteItem(a, f) {
    return l(H(e.mediaDeleteUrl, a), u("POST", { version: f }));
  }, deleteFolder(a) {
    return l(H(e.mediaFolderUrl, a), { method: "DELETE" });
  }, async batch(a) {
    return (await l(e.mediaBatchUrl, u("POST", a))).items;
  }, async addVideo(a, f = "", h = null, v = {}) {
    return c(await l(e.mediaVideoUrl, { ...u("POST", { url: a, name: f, folderId: h }), ...v }));
  }, galleries({ search: a = "", offset: f = 0, limit: h = 24, status: v = "active" } = {}, d = {}) {
    const _ = new URL(e.galleryLibraryUrl, "http://cms.local");
    return _.searchParams.set("offset", String(f)), _.searchParams.set("limit", String(h)), _.searchParams.set("status", v), a.trim() ? _.searchParams.set("search", a.trim()) : _.searchParams.delete("search"), l(/^https?:\/\//.test(e.galleryLibraryUrl) ? _.toString() : _.pathname + _.search, d);
  }, async gallery(a, f = {}) {
    const h = await l(H(e.galleryItemUrl, a), f);
    return h.gallery || h;
  }, async createGallery(a, f = {}) {
    const h = await l(e.galleryLibraryUrl, { ...u("POST", a), ...f });
    return h.gallery || h;
  }, async updateGallery(a, f, h = {}) {
    const v = await l(H(e.galleryItemUrl, a), { ...u("PUT", f), ...h });
    return v.gallery || v;
  }, async archiveGallery(a, f, h = {}) {
    const v = await l(H(e.galleryArchiveUrl, a), { ...u("POST", { version: f }), ...h });
    return v.gallery || v;
  }, async restoreGallery(a, f, h = {}) {
    const v = await l(H(e.galleryRestoreUrl, a), { ...u("POST", { version: f }), ...h });
    return v.gallery || v;
  }, async upload(a, f = null, { uploadKey: h, checkDuplicate: v, ...d } = {}) {
    const _ = new FormData();
    return _.append(e.mediaUploadUrl ? "file" : "image", a), f && _.append("folderId", f), h && _.append("uploadKey", h), v && _.append("checkDuplicate", "1"), c(await l(e.mediaUploadUrl || e.imageUploadUrl, { ...d, method: "POST", body: _, timeout: n, retryableUpload: !!h }));
  } };
}
async function We(e, t, r) {
  try {
    const { default: n } = await t;
    e.replaceChildren(), Ps(n, { target: e, props: r });
  } catch (n) {
    const s = document.createElement("p");
    s.setAttribute("role", "alert"), s.textContent = "This control could not load. Reload the page to try again.", e.append(s), console.error(n);
  }
}
const Dt = document.querySelector("[data-editor-config]");
if (Dt) {
  const e = JSON.parse(Dt.dataset.editorConfig);
  We(Dt, import("./PageEditor-BSJhsZ7P.js"), { config: e });
}
const Ut = document.querySelector("[data-media-config]");
if (Ut) {
  const e = JSON.parse(Ut.dataset.mediaConfig);
  We(Ut, import("./MediaWorkspace-D3yLzxlR.js"), { config: e, media: xs(e) });
}
const Lt = document.querySelector("[data-navigation-config]");
if (Lt) {
  const e = JSON.parse(Lt.dataset.navigationConfig);
  We(Lt, import("./SiteNavigation-4OYqDJHX.js"), { config: e });
}
for (const e of document.querySelectorAll("[data-document-field]")) {
  const t = document.getElementById(e.dataset.documentField);
  if (!t) continue;
  const r = JSON.parse(e.dataset.documentConfig);
  We(e, import("./InlineDocumentField-D91mJxsT.js"), { field: t, config: r });
}
for (const e of document.querySelectorAll("[data-site-image-field]")) {
  const t = document.getElementById(e.dataset.siteImageField);
  if (!t) continue;
  const r = JSON.parse(e.dataset.siteImageConfig), n = e.dataset.siteImageLabel;
  We(e, import("./SiteImageField-dHRj2aK0.js"), { field: t, config: r, label: n });
}
for (const e of document.querySelectorAll("[data-site-links-field]")) {
  const t = document.getElementById(e.dataset.siteLinksField);
  t && We(e, import("./SiteLinksField-DAhvlzuv.js"), { field: t });
}
export {
  pr as $,
  mn as A,
  vi as B,
  zr as C,
  T as D,
  ot as E,
  xi as F,
  H as G,
  on as H,
  wr as I,
  Ms as J,
  _e as K,
  Ri as L,
  Pt as M,
  Xs as N,
  m as O,
  Me as P,
  St as Q,
  st as R,
  Wn as S,
  ht as T,
  x as U,
  Vn as V,
  rt as W,
  ti as X,
  zs as Y,
  L as Z,
  Js as _,
  pi as a,
  Hs as a0,
  tr as a1,
  ii as a2,
  Ks as a3,
  Se as a4,
  nt as a5,
  Ds as a6,
  ir as a7,
  Zn as a8,
  Ws as a9,
  Ti as aA,
  Ci as aB,
  Fi as aC,
  Mi as aD,
  Ii as aE,
  Ni as aF,
  Os as aG,
  q as aH,
  Or as aI,
  wt as aJ,
  Gs as aK,
  Ns as aL,
  ei as aM,
  hn as aN,
  qs as aO,
  Ys as aP,
  ai as aQ,
  Bs as aR,
  W as aS,
  oe as aT,
  Vs as aU,
  hi as aV,
  It as aW,
  $s as aa,
  wi as ab,
  ae as ac,
  gt as ad,
  Te as ae,
  fs as af,
  _i as ag,
  yi as ah,
  bn as ai,
  Sn as aj,
  ni as ak,
  cn as al,
  oi as am,
  Qs as an,
  Us as ao,
  En as ap,
  Tn as aq,
  pn as ar,
  Rs as as,
  js as at,
  Gn as au,
  Zs as av,
  Si as aw,
  bi as ax,
  ms as ay,
  ri as az,
  me as b,
  fi as c,
  ki as d,
  mi as e,
  gi as f,
  ye as g,
  Oi as h,
  Ai as i,
  Ln as j,
  ve as k,
  si as l,
  ui as m,
  Pi as n,
  ci as o,
  Un as p,
  et as q,
  is as r,
  di as s,
  Jr as t,
  ds as u,
  Ei as v,
  xs as w,
  li as x,
  as as y,
  Fs as z
};
