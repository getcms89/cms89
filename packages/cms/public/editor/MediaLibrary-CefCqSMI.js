import { B as gh, p as Ds, i as A, d as wn, s as D, c as S, f as M, e as ks, a as Zi, b as cd, t as fo, g as Ys, h as ns, k as ta } from "./disclose-version-DnKMrAoz.js";
import { b as Yt, a as qn, o as vh } from "./index-client-CjBQG26g.js";
import { x as bh, d as pr, p as Vi, s as y, c as C, b as v, g as c, e as T, f as O, n as $i, h as I, i as ji, j as P, k as Q, o as _, aA as ho, l as ft, aB as yh, G as ei, aC as po, a as ls, m as kn, u as hs, q as fn, aD as ps, D as Ll, L as na, H as Fl, aE as Xs, F as kh } from "./main-_ERURwQ8.js";
import { e as ti, i as _i } from "./each-Bpu6Cb45.js";
import { p as ae } from "./props-BGxWWuyw.js";
const wh = Symbol("NaN");
function xh(n, e, t) {
  var i = new gh(n);
  bh(() => {
    var r = e();
    r !== r && (r = wh), i.ensure(r, t);
  });
}
function Gt(n) {
  this.content = n;
}
Gt.prototype = { constructor: Gt, find: function(n) {
  for (var e = 0; e < this.content.length; e += 2) if (this.content[e] === n) return e;
  return -1;
}, get: function(n) {
  var e = this.find(n);
  return e == -1 ? void 0 : this.content[e + 1];
}, update: function(n, e, t) {
  var i = t && t != n ? this.remove(t) : this, r = i.find(n), s = i.content.slice();
  return r == -1 ? s.push(t || n, e) : (s[r + 1] = e, t && (s[r] = t)), new Gt(s);
}, remove: function(n) {
  var e = this.find(n);
  if (e == -1) return this;
  var t = this.content.slice();
  return t.splice(e, 2), new Gt(t);
}, addToStart: function(n, e) {
  return new Gt([n, e].concat(this.remove(n).content));
}, addToEnd: function(n, e) {
  var t = this.remove(n).content.slice();
  return t.push(n, e), new Gt(t);
}, addBefore: function(n, e, t) {
  var i = this.remove(e), r = i.content.slice(), s = i.find(n);
  return r.splice(s == -1 ? r.length : s, 0, e, t), new Gt(r);
}, forEach: function(n) {
  for (var e = 0; e < this.content.length; e += 2) n(this.content[e], this.content[e + 1]);
}, prepend: function(n) {
  return n = Gt.from(n), n.size ? new Gt(n.content.concat(this.subtract(n).content)) : this;
}, append: function(n) {
  return n = Gt.from(n), n.size ? new Gt(this.subtract(n).content.concat(n.content)) : this;
}, subtract: function(n) {
  var e = this;
  n = Gt.from(n);
  for (var t = 0; t < n.content.length; t += 2) e = e.remove(n.content[t]);
  return e;
}, toObject: function() {
  var n = {};
  return this.forEach(function(e, t) {
    n[e] = t;
  }), n;
}, get size() {
  return this.content.length >> 1;
} };
Gt.from = function(n) {
  if (n instanceof Gt) return n;
  var e = [];
  if (n) for (var t in n) e.push(t, n[t]);
  return new Gt(e);
};
function dd(n, e, t) {
  for (let i = 0; ; i++) {
    if (i == n.childCount || i == e.childCount) return n.childCount == e.childCount ? null : t;
    let r = n.child(i), s = e.child(i);
    if (r == s) {
      t += r.nodeSize;
      continue;
    }
    if (!r.sameMarkup(s)) return t;
    if (r.isText && r.text != s.text) {
      let o = r.text, a = s.text, l = 0;
      for (; o[l] == a[l]; l++) t++;
      return l && l < o.length && l < a.length && hd(o.charCodeAt(l - 1)) && fd(o.charCodeAt(l)) && t--, t;
    }
    if (r.content.size || s.content.size) {
      let o = dd(r.content, s.content, t + 1);
      if (o != null) return o;
    }
    t += r.nodeSize;
  }
}
function ud(n, e, t, i) {
  for (let r = n.childCount, s = e.childCount; ; ) {
    if (r == 0 || s == 0) return r == s ? null : { a: t, b: i };
    let o = n.child(--r), a = e.child(--s), l = o.nodeSize;
    if (o == a) {
      t -= l, i -= l;
      continue;
    }
    if (!o.sameMarkup(a)) return { a: t, b: i };
    if (o.isText && o.text != a.text) {
      let d = o.text, u = a.text, f = d.length, h = u.length;
      for (; f > 0 && h > 0 && d[f - 1] == u[h - 1]; )
        f--, h--, t--, i--;
      return f && h && f < d.length && hd(d.charCodeAt(f - 1)) && fd(d.charCodeAt(f)) && (t++, i++), { a: t, b: i };
    }
    if (o.content.size || a.content.size) {
      let d = ud(o.content, a.content, t - 1, i - 1);
      if (d) return d;
    }
    t -= l, i -= l;
  }
}
function fd(n) {
  return n >= 56320 && n < 57344;
}
function hd(n) {
  return n >= 55296 && n < 56320;
}
class N {
  constructor(e, t) {
    if (this.content = e, this.size = t || 0, t == null) for (let i = 0; i < e.length; i++) this.size += e[i].nodeSize;
  }
  nodesBetween(e, t, i, r = 0, s) {
    for (let o = 0, a = 0; a < t; o++) {
      let l = this.content[o], d = a + l.nodeSize;
      if (d > e && i(l, r + a, s || null, o) !== !1 && l.content.size) {
        let u = a + 1;
        l.nodesBetween(Math.max(0, e - u), Math.min(l.content.size, t - u), i, r + u);
      }
      a = d;
    }
  }
  descendants(e) {
    this.nodesBetween(0, this.size, e);
  }
  textBetween(e, t, i, r) {
    let s = "", o = !0;
    return this.nodesBetween(e, t, (a, l) => {
      let d = a.isText ? a.text.slice(Math.max(e, l) - l, t - l) : a.isLeaf ? r ? typeof r == "function" ? r(a) : r : a.type.spec.leafText ? a.type.spec.leafText(a) : "" : "";
      a.isBlock && (a.isLeaf && d || a.isTextblock) && i && (o ? o = !1 : s += i), s += d;
    }, 0), s;
  }
  append(e) {
    if (!e.size) return this;
    if (!this.size) return e;
    let t = this.lastChild, i = e.firstChild, r = this.content.slice(), s = 0;
    for (t.isText && t.sameMarkup(i) && (r[r.length - 1] = t.withText(t.text + i.text), s = 1); s < e.content.length; s++) r.push(e.content[s]);
    return new N(r, this.size + e.size);
  }
  cut(e, t = this.size) {
    if (e == 0 && t == this.size) return this;
    let i = [], r = 0;
    if (t > e) for (let s = 0, o = 0; o < t; s++) {
      let a = this.content[s], l = o + a.nodeSize;
      l > e && ((o < e || l > t) && (a.isText ? a = a.cut(Math.max(0, e - o), Math.min(a.text.length, t - o)) : a = a.cut(Math.max(0, e - o - 1), Math.min(a.content.size, t - o - 1))), i.push(a), r += a.nodeSize), o = l;
    }
    return new N(i, r);
  }
  cutByIndex(e, t) {
    return e == t ? N.empty : e == 0 && t == this.content.length ? this : new N(this.content.slice(e, t));
  }
  replaceChild(e, t) {
    let i = this.content[e];
    if (i == t) return this;
    let r = this.content.slice(), s = this.size + t.nodeSize - i.nodeSize;
    return r[e] = t, new N(r, s);
  }
  addToStart(e) {
    return new N([e].concat(this.content), this.size + e.nodeSize);
  }
  addToEnd(e) {
    return new N(this.content.concat(e), this.size + e.nodeSize);
  }
  eq(e) {
    if (this.content.length != e.content.length) return !1;
    for (let t = 0; t < this.content.length; t++) if (!this.content[t].eq(e.content[t])) return !1;
    return !0;
  }
  get firstChild() {
    return this.content.length ? this.content[0] : null;
  }
  get lastChild() {
    return this.content.length ? this.content[this.content.length - 1] : null;
  }
  get childCount() {
    return this.content.length;
  }
  child(e) {
    let t = this.content[e];
    if (!t) throw new RangeError("Index " + e + " out of range for " + this);
    return t;
  }
  maybeChild(e) {
    return this.content[e] || null;
  }
  forEach(e) {
    for (let t = 0, i = 0; t < this.content.length; t++) {
      let r = this.content[t];
      e(r, i, t), i += r.nodeSize;
    }
  }
  findDiffStart(e, t = 0) {
    return dd(this, e, t);
  }
  findDiffEnd(e, t = this.size, i = e.size) {
    return ud(this, e, t, i);
  }
  findIndex(e) {
    if (e == 0) return Qs(0, e);
    if (e == this.size) return Qs(this.content.length, e);
    if (e > this.size || e < 0) throw new RangeError(`Position ${e} outside of fragment (${this})`);
    for (let t = 0, i = 0; ; t++) {
      let r = this.child(t), s = i + r.nodeSize;
      if (s >= e)
        return s == e ? Qs(t + 1, s) : Qs(t, i);
      i = s;
    }
  }
  toString() {
    return "<" + this.toStringInner() + ">";
  }
  toStringInner() {
    return this.content.join(", ");
  }
  toJSON() {
    return this.content.length ? this.content.map((e) => e.toJSON()) : null;
  }
  static fromJSON(e, t) {
    if (!t) return N.empty;
    if (!Array.isArray(t)) throw new RangeError("Invalid input for Fragment.fromJSON");
    return N.fromArray(t.map(e.nodeFromJSON));
  }
  static fromArray(e) {
    if (!e.length) return N.empty;
    let t, i = 0;
    for (let r = 0; r < e.length; r++) {
      let s = e[r];
      i += s.nodeSize, r && s.isText && e[r - 1].sameMarkup(s) ? (t || (t = e.slice(0, r)), t[t.length - 1] = s.withText(t[t.length - 1].text + s.text)) : t && t.push(s);
    }
    return new N(t || e, i);
  }
  static from(e) {
    if (!e) return N.empty;
    if (e instanceof N) return e;
    if (Array.isArray(e)) return this.fromArray(e);
    if (e.attrs) return new N([e], e.nodeSize);
    throw new RangeError("Can not convert " + e + " to a Fragment" + (e.nodesBetween ? " (looks like multiple versions of prosemirror-model were loaded)" : ""));
  }
}
N.empty = new N([], 0);
const ia = { index: 0, offset: 0 };
function Qs(n, e) {
  return ia.index = n, ia.offset = e, ia;
}
function mo(n, e) {
  if (n === e) return !0;
  if (!(n && typeof n == "object") || !(e && typeof e == "object")) return !1;
  let t = Array.isArray(n);
  if (Array.isArray(e) != t) return !1;
  if (t) {
    if (n.length != e.length) return !1;
    for (let i = 0; i < n.length; i++) if (!mo(n[i], e[i])) return !1;
  } else {
    for (let i in n) if (!(i in e) || !mo(n[i], e[i])) return !1;
    for (let i in e) if (!(i in n)) return !1;
  }
  return !0;
}
let Je = class ya {
  constructor(e, t) {
    this.type = e, this.attrs = t;
  }
  addToSet(e) {
    let t, i = !1;
    for (let r = 0; r < e.length; r++) {
      let s = e[r];
      if (this.eq(s)) return e;
      if (this.type.excludes(s.type))
        t || (t = e.slice(0, r));
      else {
        if (s.type.excludes(this.type))
          return e;
        !i && s.type.rank > this.type.rank && (t || (t = e.slice(0, r)), t.push(this), i = !0), t && t.push(s);
      }
    }
    return t || (t = e.slice()), i || t.push(this), t;
  }
  removeFromSet(e) {
    for (let t = 0; t < e.length; t++) if (this.eq(e[t])) return e.slice(0, t).concat(e.slice(t + 1));
    return e;
  }
  isInSet(e) {
    for (let t = 0; t < e.length; t++) if (this.eq(e[t])) return !0;
    return !1;
  }
  eq(e) {
    return this == e || this.type == e.type && mo(this.attrs, e.attrs);
  }
  toJSON() {
    let e = { type: this.type.name };
    for (let t in this.attrs) {
      e.attrs = this.attrs;
      break;
    }
    return e;
  }
  static fromJSON(e, t) {
    if (!t) throw new RangeError("Invalid input for Mark.fromJSON");
    let i = e.marks[t.type];
    if (!i) throw new RangeError(`There is no mark type ${t.type} in this schema`);
    return i.create(t.attrs);
  }
  static sameSet(e, t) {
    if (e == t) return !0;
    if (e.length != t.length) return !1;
    for (let i = 0; i < e.length; i++) if (!e[i].eq(t[i])) return !1;
    return !0;
  }
  static setFrom(e) {
    if (!e || Array.isArray(e) && e.length == 0) return ya.none;
    if (e instanceof ya) return [e];
    let t = e.slice();
    return t.sort((i, r) => i.type.rank - r.type.rank), t;
  }
};
Je.none = [];
class ws extends Error {
}
class U {
  constructor(e, t, i) {
    this.content = e, this.openStart = t, this.openEnd = i;
  }
  get size() {
    return this.content.size - this.openStart - this.openEnd;
  }
  insertAt(e, t) {
    let i = md(this.content, e + this.openStart, t, this.openStart + 1, this.openEnd + 1);
    return i && new U(i, this.openStart, this.openEnd);
  }
  removeBetween(e, t) {
    return new U(pd(this.content, e + this.openStart, t + this.openStart), this.openStart, this.openEnd);
  }
  eq(e) {
    return this.content.eq(e.content) && this.openStart == e.openStart && this.openEnd == e.openEnd;
  }
  toString() {
    return this.content + "(" + this.openStart + "," + this.openEnd + ")";
  }
  toJSON() {
    if (!this.content.size) return null;
    let e = { content: this.content.toJSON() };
    return this.openStart > 0 && (e.openStart = this.openStart), this.openEnd > 0 && (e.openEnd = this.openEnd), e;
  }
  static fromJSON(e, t) {
    if (!t) return U.empty;
    let i = t.openStart || 0, r = t.openEnd || 0;
    if (typeof i != "number" || typeof r != "number") throw new RangeError("Invalid input for Slice.fromJSON");
    return new U(N.fromJSON(e, t.content), i, r);
  }
  static maxOpen(e, t = !0) {
    let i = 0, r = 0;
    for (let s = e.firstChild; s && !s.isLeaf && (t || !s.type.spec.isolating); s = s.firstChild) i++;
    for (let s = e.lastChild; s && !s.isLeaf && (t || !s.type.spec.isolating); s = s.lastChild) r++;
    return new U(e, i, r);
  }
}
U.empty = new U(N.empty, 0, 0);
function pd(n, e, t) {
  let { index: i, offset: r } = n.findIndex(e), s = n.maybeChild(i), { index: o, offset: a } = n.findIndex(t);
  if (r == e || s.isText) {
    if (a != t && !n.child(o).isText) throw new RangeError("Removing non-flat range");
    return n.cut(0, e).append(n.cut(t));
  }
  if (i != o) throw new RangeError("Removing non-flat range");
  return n.replaceChild(i, s.copy(pd(s.content, e - r - 1, t - r - 1)));
}
function md(n, e, t, i, r, s) {
  let { index: o, offset: a } = n.findIndex(e), l = n.maybeChild(o);
  if (a == e || l.isText)
    return s && i <= 0 && r <= 0 && !s.canReplace(o, o, t) ? null : n.cut(0, e).append(t).append(n.cut(e));
  let d = md(l.content, e - a - 1, t, o == 0 ? i - 1 : 0, o == n.childCount - 1 ? r - 1 : 0, l);
  return d && n.replaceChild(o, l.copy(d));
}
function Sh(n, e, t) {
  if (t.openStart > n.depth) throw new ws("Inserted content deeper than insertion position");
  if (n.depth - t.openStart != e.depth - t.openEnd) throw new ws("Inconsistent open depths");
  return gd(n, e, t, 0);
}
function gd(n, e, t, i) {
  let r = n.index(i), s = n.node(i);
  if (r == e.index(i) && i < n.depth - t.openStart) {
    let o = gd(n, e, t, i + 1);
    return s.copy(s.content.replaceChild(r, o));
  } else if (t.content.size)
    if (!t.openStart && !t.openEnd && n.depth == i && e.depth == i) {
      let o = n.parent, a = o.content;
      return rr(o, a.cut(0, n.parentOffset).append(t.content).append(a.cut(e.parentOffset)));
    } else {
      let { start: o, end: a } = Ch(t, n);
      return rr(s, bd(n, o, a, e, i));
    }
  else return rr(s, go(n, e, i));
}
function vd(n, e) {
  if (!e.type.compatibleContent(n.type)) throw new ws("Cannot join " + e.type.name + " onto " + n.type.name);
}
function ka(n, e, t) {
  let i = n.node(t);
  return vd(i, e.node(t)), i;
}
function ir(n, e) {
  let t = e.length - 1;
  t >= 0 && n.isText && n.sameMarkup(e[t]) ? e[t] = n.withText(e[t].text + n.text) : e.push(n);
}
function ms(n, e, t, i) {
  let r = (e || n).node(t), s = 0, o = e ? e.index(t) : r.childCount;
  n && (s = n.index(t), n.depth > t ? s++ : n.textOffset && (ir(n.nodeAfter, i), s++));
  for (let a = s; a < o; a++) ir(r.child(a), i);
  e && e.depth == t && e.textOffset && ir(e.nodeBefore, i);
}
function rr(n, e) {
  if (!n.type.validContent(e)) throw new ws("Invalid content for node " + n.type.name);
  return n.copy(e);
}
function bd(n, e, t, i, r) {
  let s = n.depth > r && ka(n, e, r + 1), o = i.depth > r && ka(t, i, r + 1), a = [];
  return ms(null, n, r, a), s && o && e.index(r) == t.index(r) ? (vd(s, o), ir(rr(s, bd(n, e, t, i, r + 1)), a)) : (s && ir(rr(s, go(n, e, r + 1)), a), ms(e, t, r, a), o && ir(rr(o, go(t, i, r + 1)), a)), ms(i, null, r, a), new N(a);
}
function go(n, e, t) {
  let i = [];
  if (ms(null, n, t, i), n.depth > t) {
    let r = ka(n, e, t + 1);
    ir(rr(r, go(n, e, t + 1)), i);
  }
  return ms(e, null, t, i), new N(i);
}
function Ch(n, e) {
  let t = e.depth - n.openStart, r = e.node(t).copy(n.content);
  for (let s = t - 1; s >= 0; s--) r = e.node(s).copy(N.from(r));
  return { start: r.resolveNoCache(n.openStart + t), end: r.resolveNoCache(r.content.size - n.openEnd - t) };
}
class xs {
  constructor(e, t, i) {
    this.pos = e, this.path = t, this.parentOffset = i, this.depth = t.length / 3 - 1;
  }
  resolveDepth(e) {
    return e == null ? this.depth : e < 0 ? this.depth + e : e;
  }
  get parent() {
    return this.node(this.depth);
  }
  get doc() {
    return this.node(0);
  }
  node(e) {
    return this.path[this.resolveDepth(e) * 3];
  }
  index(e) {
    return this.path[this.resolveDepth(e) * 3 + 1];
  }
  indexAfter(e) {
    return e = this.resolveDepth(e), this.index(e) + (e == this.depth && !this.textOffset ? 0 : 1);
  }
  start(e) {
    return e = this.resolveDepth(e), e == 0 ? 0 : this.path[e * 3 - 1] + 1;
  }
  end(e) {
    return e = this.resolveDepth(e), this.start(e) + this.node(e).content.size;
  }
  before(e) {
    if (e = this.resolveDepth(e), !e) throw new RangeError("There is no position before the top-level node");
    return e == this.depth + 1 ? this.pos : this.path[e * 3 - 1];
  }
  after(e) {
    if (e = this.resolveDepth(e), !e) throw new RangeError("There is no position after the top-level node");
    return e == this.depth + 1 ? this.pos : this.path[e * 3 - 1] + this.path[e * 3].nodeSize;
  }
  get textOffset() {
    return this.pos - this.path[this.path.length - 1];
  }
  get nodeAfter() {
    let e = this.parent, t = this.index(this.depth);
    if (t == e.childCount) return null;
    let i = this.pos - this.path[this.path.length - 1], r = e.child(t);
    return i ? e.child(t).cut(i) : r;
  }
  get nodeBefore() {
    let e = this.index(this.depth), t = this.pos - this.path[this.path.length - 1];
    return t ? this.parent.child(e).cut(0, t) : e == 0 ? null : this.parent.child(e - 1);
  }
  posAtIndex(e, t) {
    t = this.resolveDepth(t);
    let i = this.path[t * 3], r = t == 0 ? 0 : this.path[t * 3 - 1] + 1;
    for (let s = 0; s < e; s++) r += i.child(s).nodeSize;
    return r;
  }
  marks() {
    let e = this.parent, t = this.index();
    if (e.content.size == 0) return Je.none;
    if (this.textOffset) return e.child(t).marks;
    let i = e.maybeChild(t - 1), r = e.maybeChild(t);
    if (!i) {
      let a = i;
      i = r, r = a;
    }
    let s = i.marks;
    for (var o = 0; o < s.length; o++) s[o].type.spec.inclusive === !1 && (!r || !s[o].isInSet(r.marks)) && (s = s[o--].removeFromSet(s));
    return s;
  }
  marksAcross(e) {
    let t = this.parent.maybeChild(this.index());
    if (!t || !t.isInline) return null;
    let i = t.marks, r = e.parent.maybeChild(e.index());
    for (var s = 0; s < i.length; s++) i[s].type.spec.inclusive === !1 && (!r || !i[s].isInSet(r.marks)) && (i = i[s--].removeFromSet(i));
    return i;
  }
  sharedDepth(e) {
    for (let t = this.depth; t > 0; t--) if (this.start(t) <= e && this.end(t) >= e) return t;
    return 0;
  }
  blockRange(e = this, t) {
    if (e.pos < this.pos) return e.blockRange(this);
    for (let i = this.depth - (this.parent.inlineContent || this.pos == e.pos ? 1 : 0); i >= 0; i--) if (e.pos <= this.end(i) && (!t || t(this.node(i)))) return new vo(this, e, i);
    return null;
  }
  sameParent(e) {
    return this.pos - this.parentOffset == e.pos - e.parentOffset;
  }
  max(e) {
    return e.pos > this.pos ? e : this;
  }
  min(e) {
    return e.pos < this.pos ? e : this;
  }
  toString() {
    let e = "";
    for (let t = 1; t <= this.depth; t++) e += (e ? "/" : "") + this.node(t).type.name + "_" + this.index(t - 1);
    return e + ":" + this.parentOffset;
  }
  static resolve(e, t) {
    if (!(t >= 0 && t <= e.content.size)) throw new RangeError("Position " + t + " out of range");
    let i = [], r = 0, s = t;
    for (let o = e; ; ) {
      let { index: a, offset: l } = o.content.findIndex(s), d = s - l;
      if (i.push(o, a, r + l), !d || (o = o.child(a), o.isText)) break;
      s = d - 1, r += l + 1;
    }
    return new xs(t, i, s);
  }
  static resolveCached(e, t) {
    let i = Vl.get(e);
    if (i)
      for (let s = 0; s < i.elts.length; s++) {
        let o = i.elts[s];
        if (o.pos == t) return o;
      }
    else
      Vl.set(e, i = new Mh());
    let r = i.elts[i.i] = xs.resolve(e, t);
    return i.i = (i.i + 1) % Eh, r;
  }
}
class Mh {
  constructor() {
    this.elts = [], this.i = 0;
  }
}
const Eh = 12, Vl = /* @__PURE__ */ new WeakMap();
class vo {
  constructor(e, t, i) {
    this.$from = e, this.$to = t, this.depth = i;
  }
  get start() {
    return this.$from.before(this.depth + 1);
  }
  get end() {
    return this.$to.after(this.depth + 1);
  }
  get parent() {
    return this.$from.node(this.depth);
  }
  get startIndex() {
    return this.$from.index(this.depth);
  }
  get endIndex() {
    return this.$to.indexAfter(this.depth);
  }
}
const Th = /* @__PURE__ */ Object.create(null);
let sr = class wa {
  constructor(e, t, i, r = Je.none) {
    this.type = e, this.attrs = t, this.marks = r, this.content = i || N.empty;
  }
  get children() {
    return this.content.content;
  }
  get nodeSize() {
    return this.isLeaf ? 1 : 2 + this.content.size;
  }
  get childCount() {
    return this.content.childCount;
  }
  child(e) {
    return this.content.child(e);
  }
  maybeChild(e) {
    return this.content.maybeChild(e);
  }
  forEach(e) {
    this.content.forEach(e);
  }
  nodesBetween(e, t, i, r = 0) {
    this.content.nodesBetween(e, t, i, r, this);
  }
  descendants(e) {
    this.nodesBetween(0, this.content.size, e);
  }
  get textContent() {
    return this.isLeaf && this.type.spec.leafText ? this.type.spec.leafText(this) : this.textBetween(0, this.content.size, "");
  }
  textBetween(e, t, i, r) {
    return this.content.textBetween(e, t, i, r);
  }
  get firstChild() {
    return this.content.firstChild;
  }
  get lastChild() {
    return this.content.lastChild;
  }
  eq(e) {
    return this == e || this.sameMarkup(e) && this.content.eq(e.content);
  }
  sameMarkup(e) {
    return this.hasMarkup(e.type, e.attrs, e.marks);
  }
  hasMarkup(e, t, i) {
    return this.type == e && mo(this.attrs, t || e.defaultAttrs || Th) && Je.sameSet(this.marks, i || Je.none);
  }
  copy(e = null) {
    return e == this.content ? this : new wa(this.type, this.attrs, e, this.marks);
  }
  mark(e) {
    return e == this.marks ? this : new wa(this.type, this.attrs, this.content, e);
  }
  cut(e, t = this.content.size) {
    return e == 0 && t == this.content.size ? this : this.copy(this.content.cut(e, t));
  }
  slice(e, t = this.content.size, i = !1) {
    if (e == t) return U.empty;
    let r = this.resolve(e), s = this.resolve(t), o = i ? 0 : r.sharedDepth(t), a = r.start(o), d = r.node(o).content.cut(r.pos - a, s.pos - a);
    return new U(d, r.depth - o, s.depth - o);
  }
  replace(e, t, i) {
    return Sh(this.resolve(e), this.resolve(t), i);
  }
  nodeAt(e) {
    for (let t = this; ; ) {
      let { index: i, offset: r } = t.content.findIndex(e);
      if (t = t.maybeChild(i), !t) return null;
      if (r == e || t.isText) return t;
      e -= r + 1;
    }
  }
  childAfter(e) {
    let { index: t, offset: i } = this.content.findIndex(e);
    return { node: this.content.maybeChild(t), index: t, offset: i };
  }
  childBefore(e) {
    if (e == 0) return { node: null, index: 0, offset: 0 };
    let { index: t, offset: i } = this.content.findIndex(e);
    if (i < e) return { node: this.content.child(t), index: t, offset: i };
    let r = this.content.child(t - 1);
    return { node: r, index: t - 1, offset: i - r.nodeSize };
  }
  resolve(e) {
    return xs.resolveCached(this, e);
  }
  resolveNoCache(e) {
    return xs.resolve(this, e);
  }
  rangeHasMark(e, t, i) {
    let r = !1;
    return t > e && this.nodesBetween(e, t, (s) => (i.isInSet(s.marks) && (r = !0), !r)), r;
  }
  get isBlock() {
    return this.type.isBlock;
  }
  get isTextblock() {
    return this.type.isTextblock;
  }
  get inlineContent() {
    return this.type.inlineContent;
  }
  get isInline() {
    return this.type.isInline;
  }
  get isText() {
    return this.type.isText;
  }
  get isLeaf() {
    return this.type.isLeaf;
  }
  get isAtom() {
    return this.type.isAtom;
  }
  toString() {
    if (this.type.spec.toDebugString) return this.type.spec.toDebugString(this);
    let e = this.type.name;
    return this.content.size && (e += "(" + this.content.toStringInner() + ")"), yd(this.marks, e);
  }
  contentMatchAt(e) {
    let t = this.type.contentMatch.matchFragment(this.content, 0, e);
    if (!t) throw new Error("Called contentMatchAt on a node with invalid content");
    return t;
  }
  canReplace(e, t, i = N.empty, r = 0, s = i.childCount) {
    let o = this.contentMatchAt(e).matchFragment(i, r, s), a = o && o.matchFragment(this.content, t);
    if (!a || !a.validEnd) return !1;
    for (let l = r; l < s; l++) if (!this.type.allowsMarks(i.child(l).marks)) return !1;
    return !0;
  }
  canReplaceWith(e, t, i, r) {
    if (r && !this.type.allowsMarks(r)) return !1;
    let s = this.contentMatchAt(e).matchType(i), o = s && s.matchFragment(this.content, t);
    return o ? o.validEnd : !1;
  }
  canAppend(e) {
    return e.content.size ? this.canReplace(this.childCount, this.childCount, e.content) : this.type.compatibleContent(e.type);
  }
  check() {
    this.type.checkContent(this.content), jl(this.type.attrs, this.attrs, "node", this.type.name);
    let e = Je.none;
    for (let t = 0; t < this.marks.length; t++) {
      let i = this.marks[t];
      jl(i.type.attrs, i.attrs, "mark", i.type.name), e = i.addToSet(e);
    }
    if (!Je.sameSet(e, this.marks)) throw new RangeError(`Invalid collection of marks for node ${this.type.name}: ${this.marks.map((t) => t.type.name)}`);
    this.content.forEach((t) => t.check());
  }
  toJSON() {
    let e = { type: this.type.name };
    for (let t in this.attrs) {
      e.attrs = this.attrs;
      break;
    }
    return this.content.size && (e.content = this.content.toJSON()), this.marks.length && (e.marks = this.marks.map((t) => t.toJSON())), e;
  }
  static fromJSON(e, t) {
    if (!t) throw new RangeError("Invalid input for Node.fromJSON");
    let i;
    if (t.marks) {
      if (!Array.isArray(t.marks)) throw new RangeError("Invalid mark data for Node.fromJSON");
      i = t.marks.map(e.markFromJSON);
    }
    if (t.type == "text") {
      if (typeof t.text != "string") throw new RangeError("Invalid text node in JSON");
      return e.text(t.text, i);
    }
    let r = N.fromJSON(e, t.content);
    return e.nodeType(t.type).create(t.attrs, r, i);
  }
};
sr.prototype.text = void 0;
class bo extends sr {
  constructor(e, t, i, r) {
    if (super(e, t, null, r), !i) throw new RangeError("Empty text nodes are not allowed");
    this.text = i;
  }
  toString() {
    return this.type.spec.toDebugString ? this.type.spec.toDebugString(this) : yd(this.marks, JSON.stringify(this.text));
  }
  get textContent() {
    return this.text;
  }
  textBetween(e, t) {
    return this.text.slice(e, t);
  }
  get nodeSize() {
    return this.text.length;
  }
  mark(e) {
    return e == this.marks ? this : new bo(this.type, this.attrs, this.text, e);
  }
  withText(e) {
    return e == this.text ? this : new bo(this.type, this.attrs, e, this.marks);
  }
  cut(e = 0, t = this.text.length) {
    return e == 0 && t == this.text.length ? this : this.withText(this.text.slice(e, t));
  }
  eq(e) {
    return this.sameMarkup(e) && this.text == e.text;
  }
  toJSON() {
    let e = super.toJSON();
    return e.text = this.text, e;
  }
}
function yd(n, e) {
  for (let t = n.length - 1; t >= 0; t--) e = n[t].type.name + "(" + e + ")";
  return e;
}
function jl(n, e, t, i) {
  for (let r in e) if (!(r in n)) throw new RangeError(`Unsupported attribute ${r} for ${t} of type ${i}`);
  for (let r in n)
    n[r].validate && n[r].validate(e[r]);
}
class cr {
  constructor(e) {
    this.validEnd = e, this.next = [], this.wrapCache = [];
  }
  static parse(e, t) {
    let i = new Nh(e, t);
    if (i.next == null) return cr.empty;
    let r = kd(i);
    i.next && i.err("Unexpected trailing text");
    let s = Ph(Rh(r));
    return Bh(s, i), s;
  }
  matchType(e) {
    for (let t = 0; t < this.next.length; t++) if (this.next[t].type == e) return this.next[t].next;
    return null;
  }
  matchFragment(e, t = 0, i = e.childCount) {
    let r = this;
    for (let s = t; r && s < i; s++) r = r.matchType(e.child(s).type);
    return r;
  }
  get inlineContent() {
    return this.next.length != 0 && this.next[0].type.isInline;
  }
  get defaultType() {
    for (let e = 0; e < this.next.length; e++) {
      let { type: t } = this.next[e];
      if (!(t.isText || t.hasRequiredAttrs())) return t;
    }
    return null;
  }
  compatible(e) {
    for (let t = 0; t < this.next.length; t++) for (let i = 0; i < e.next.length; i++) if (this.next[t].type == e.next[i].type) return !0;
    return !1;
  }
  fillBefore(e, t = !1, i = 0) {
    let r = [this];
    function s(o, a) {
      let l = o.matchFragment(e, i);
      if (l && (!t || l.validEnd)) return N.from(a.map((d) => d.createAndFill()));
      for (let d = 0; d < o.next.length; d++) {
        let { type: u, next: f } = o.next[d];
        if (!(u.isText || u.hasRequiredAttrs()) && r.indexOf(f) == -1) {
          r.push(f);
          let h = s(f, a.concat(u));
          if (h) return h;
        }
      }
      return null;
    }
    return s(this, []);
  }
  findWrapping(e) {
    for (let i = 0; i < this.wrapCache.length; i += 2) if (this.wrapCache[i] == e) return this.wrapCache[i + 1];
    let t = this.computeWrapping(e);
    return this.wrapCache.push(e, t), t;
  }
  computeWrapping(e) {
    let t = /* @__PURE__ */ Object.create(null), i = [{ match: this, type: null, via: null }];
    for (; i.length; ) {
      let r = i.shift(), s = r.match;
      if (s.matchType(e)) {
        let o = [];
        for (let a = r; a.type; a = a.via) o.push(a.type);
        return o.reverse();
      }
      for (let o = 0; o < s.next.length; o++) {
        let { type: a, next: l } = s.next[o];
        !a.isLeaf && !a.hasRequiredAttrs() && !(a.name in t) && (!r.type || l.validEnd) && (i.push({ match: a.contentMatch, type: a, via: r }), t[a.name] = !0);
      }
    }
    return null;
  }
  get edgeCount() {
    return this.next.length;
  }
  edge(e) {
    if (e >= this.next.length) throw new RangeError(`There's no ${e}th edge in this content match`);
    return this.next[e];
  }
  toString() {
    let e = [];
    function t(i) {
      e.push(i);
      for (let r = 0; r < i.next.length; r++) e.indexOf(i.next[r].next) == -1 && t(i.next[r].next);
    }
    return t(this), e.map((i, r) => {
      let s = r + (i.validEnd ? "*" : " ") + " ";
      for (let o = 0; o < i.next.length; o++) s += (o ? ", " : "") + i.next[o].type.name + "->" + e.indexOf(i.next[o].next);
      return s;
    }).join(`
`);
  }
}
cr.empty = new cr(!0);
class Nh {
  constructor(e, t) {
    this.string = e, this.nodeTypes = t, this.inline = null, this.pos = 0, this.tokens = e.split(/\s*(?=\b|\W|$)/), this.tokens[this.tokens.length - 1] == "" && this.tokens.pop(), this.tokens[0] == "" && this.tokens.shift();
  }
  get next() {
    return this.tokens[this.pos];
  }
  eat(e) {
    return this.next == e && (this.pos++ || !0);
  }
  err(e) {
    throw new SyntaxError(e + " (in content expression '" + this.string + "')");
  }
}
function kd(n) {
  let e = [];
  do
    e.push(Oh(n));
  while (n.eat("|"));
  return e.length == 1 ? e[0] : { type: "choice", exprs: e };
}
function Oh(n) {
  let e = [];
  do
    e.push(Ah(n));
  while (n.next && n.next != ")" && n.next != "|");
  return e.length == 1 ? e[0] : { type: "seq", exprs: e };
}
function Ah(n) {
  let e = Ih(n);
  for (; ; )
    if (n.eat("+")) e = { type: "plus", expr: e };
    else if (n.eat("*")) e = { type: "star", expr: e };
    else if (n.eat("?")) e = { type: "opt", expr: e };
    else if (n.eat("{")) e = Dh(n, e);
    else break;
  return e;
}
function Wl(n) {
  /\D/.test(n.next) && n.err("Expected number, got '" + n.next + "'");
  let e = Number(n.next);
  return n.pos++, e;
}
function Dh(n, e) {
  let t = Wl(n), i = t;
  return n.eat(",") && (n.next != "}" ? i = Wl(n) : i = -1), n.eat("}") || n.err("Unclosed braced range"), { type: "range", min: t, max: i, expr: e };
}
function _h(n, e) {
  let t = n.nodeTypes, i = t[e];
  if (i) return [i];
  let r = [];
  for (let s in t) {
    let o = t[s];
    o.isInGroup(e) && r.push(o);
  }
  return r.length == 0 && n.err("No node type or group '" + e + "' found"), r;
}
function Ih(n) {
  if (n.eat("(")) {
    let e = kd(n);
    return n.eat(")") || n.err("Missing closing paren"), e;
  } else if (/\W/.test(n.next))
    n.err("Unexpected token '" + n.next + "'");
  else {
    let e = _h(n, n.next).map((t) => (n.inline == null ? n.inline = t.isInline : n.inline != t.isInline && n.err("Mixing inline and block content"), { type: "name", value: t }));
    return n.pos++, e.length == 1 ? e[0] : { type: "choice", exprs: e };
  }
}
function Rh(n) {
  let e = [[]];
  return r(s(n, 0), t()), e;
  function t() {
    return e.push([]) - 1;
  }
  function i(o, a, l) {
    let d = { term: l, to: a };
    return e[o].push(d), d;
  }
  function r(o, a) {
    o.forEach((l) => l.to = a);
  }
  function s(o, a) {
    if (o.type == "choice")
      return o.exprs.reduce((l, d) => l.concat(s(d, a)), []);
    if (o.type == "seq")
      for (let l = 0; ; l++) {
        let d = s(o.exprs[l], a);
        if (l == o.exprs.length - 1) return d;
        r(d, a = t());
      }
    else if (o.type == "star") {
      let l = t();
      return i(a, l), r(s(o.expr, l), l), [i(l)];
    } else if (o.type == "plus") {
      let l = t();
      return r(s(o.expr, a), l), r(s(o.expr, l), l), [i(l)];
    } else {
      if (o.type == "opt")
        return [i(a)].concat(s(o.expr, a));
      if (o.type == "range") {
        let l = a;
        for (let d = 0; d < o.min; d++) {
          let u = t();
          r(s(o.expr, l), u), l = u;
        }
        if (o.max == -1)
          r(s(o.expr, l), l);
        else
          for (let d = o.min; d < o.max; d++) {
            let u = t();
            i(l, u), r(s(o.expr, l), u), l = u;
          }
        return [i(l)];
      } else {
        if (o.type == "name")
          return [i(a, void 0, o.value)];
        throw new Error("Unknown expr type");
      }
    }
  }
}
function wd(n, e) {
  return e - n;
}
function Ul(n, e) {
  let t = [];
  return i(e), t.sort(wd);
  function i(r) {
    let s = n[r];
    if (s.length == 1 && !s[0].term) return i(s[0].to);
    t.push(r);
    for (let o = 0; o < s.length; o++) {
      let { term: a, to: l } = s[o];
      !a && t.indexOf(l) == -1 && i(l);
    }
  }
}
function Ph(n) {
  let e = /* @__PURE__ */ Object.create(null);
  return t(Ul(n, 0));
  function t(i) {
    let r = [];
    i.forEach((o) => {
      n[o].forEach(({ term: a, to: l }) => {
        if (!a) return;
        let d;
        for (let u = 0; u < r.length; u++) r[u][0] == a && (d = r[u][1]);
        Ul(n, l).forEach((u) => {
          d || r.push([a, d = []]), d.indexOf(u) == -1 && d.push(u);
        });
      });
    });
    let s = e[i.join(",")] = new cr(i.indexOf(n.length - 1) > -1);
    for (let o = 0; o < r.length; o++) {
      let a = r[o][1].sort(wd);
      s.next.push({ type: r[o][0], next: e[a.join(",")] || t(a) });
    }
    return s;
  }
}
function Bh(n, e) {
  for (let t = 0, i = [n]; t < i.length; t++) {
    let r = i[t], s = !r.validEnd, o = [];
    for (let a = 0; a < r.next.length; a++) {
      let { type: l, next: d } = r.next[a];
      o.push(l.name), s && !(l.isText || l.hasRequiredAttrs()) && (s = !1), i.indexOf(d) == -1 && i.push(d);
    }
    s && e.err("Only non-generatable nodes (" + o.join(", ") + ") in a required position (see https://prosemirror.net/docs/guide/#generatable)");
  }
}
function xd(n) {
  let e = /* @__PURE__ */ Object.create(null);
  for (let t in n) {
    let i = n[t];
    if (!i.hasDefault) return null;
    e[t] = i.default;
  }
  return e;
}
function Sd(n, e) {
  let t = /* @__PURE__ */ Object.create(null);
  for (let i in n) {
    let r = n[i], s = e && e[i];
    if (s === void 0)
      if (r.hasDefault) s = r.default;
      else throw new RangeError("No value supplied for attribute " + i);
    else r.validate && r.validate(s);
    t[i] = s;
  }
  return t;
}
function Cd(n, e) {
  let t = /* @__PURE__ */ Object.create(null);
  if (e) for (let i in e) t[i] = new Lh(n, i, e[i]);
  return t;
}
let xa = class Md {
  constructor(e, t, i) {
    this.name = e, this.schema = t, this.spec = i, this.markSet = null, this.groups = i.group ? i.group.split(" ") : [], this.attrs = Cd(e, i.attrs), this.defaultAttrs = xd(this.attrs), this.contentMatch = null, this.inlineContent = null, this.isBlock = !(i.inline || e == "text"), this.isText = e == "text";
  }
  get isInline() {
    return !this.isBlock;
  }
  get isTextblock() {
    return this.isBlock && this.inlineContent;
  }
  get isLeaf() {
    return this.contentMatch == cr.empty;
  }
  get isAtom() {
    return this.isLeaf || !!this.spec.atom;
  }
  isInGroup(e) {
    return this.groups.indexOf(e) > -1;
  }
  get whitespace() {
    return this.spec.whitespace || (this.spec.code ? "pre" : "normal");
  }
  hasRequiredAttrs() {
    for (let e in this.attrs) if (this.attrs[e].isRequired) return !0;
    return !1;
  }
  compatibleContent(e) {
    return this == e || this.contentMatch.compatible(e.contentMatch);
  }
  computeAttrs(e) {
    return !e && this.defaultAttrs ? this.defaultAttrs : Sd(this.attrs, e);
  }
  create(e = null, t, i) {
    if (this.isText) throw new Error("NodeType.create can't construct text nodes");
    return new sr(this, this.computeAttrs(e), N.from(t), Je.setFrom(i));
  }
  createChecked(e = null, t, i) {
    return t = N.from(t), this.checkContent(t), new sr(this, this.computeAttrs(e), t, Je.setFrom(i));
  }
  createAndFill(e = null, t, i) {
    if (e = this.computeAttrs(e), t = N.from(t), t.size) {
      let o = this.contentMatch.fillBefore(t);
      if (!o) return null;
      t = o.append(t);
    }
    let r = this.contentMatch.matchFragment(t), s = r && r.fillBefore(N.empty, !0);
    return s ? new sr(this, e, t.append(s), Je.setFrom(i)) : null;
  }
  validContent(e) {
    let t = this.contentMatch.matchFragment(e);
    if (!t || !t.validEnd) return !1;
    for (let i = 0; i < e.childCount; i++) if (!this.allowsMarks(e.child(i).marks)) return !1;
    return !0;
  }
  checkContent(e) {
    if (!this.validContent(e)) throw new RangeError(`Invalid content for node ${this.name}: ${e.toString().slice(0, 50)}`);
  }
  checkAttrs(e) {
  }
  allowsMarkType(e) {
    return this.markSet == null || this.markSet.indexOf(e) > -1;
  }
  allowsMarks(e) {
    if (this.markSet == null) return !0;
    for (let t = 0; t < e.length; t++) if (!this.allowsMarkType(e[t].type)) return !1;
    return !0;
  }
  allowedMarks(e) {
    if (this.markSet == null) return e;
    let t;
    for (let i = 0; i < e.length; i++)
      this.allowsMarkType(e[i].type) ? t && t.push(e[i]) : t || (t = e.slice(0, i));
    return t ? t.length ? t : Je.none : e;
  }
  static compile(e, t) {
    let i = /* @__PURE__ */ Object.create(null);
    e.forEach((s, o) => i[s] = new Md(s, t, o));
    let r = t.spec.topNode || "doc";
    if (!i[r]) throw new RangeError("Schema is missing its top node type ('" + r + "')");
    if (!i.text) throw new RangeError("Every schema needs a 'text' type");
    for (let s in i.text.attrs) throw new RangeError("The text node type should not have attributes");
    return i;
  }
};
function zh(n, e, t) {
  let i = t.split("|");
  return (r) => {
    let s = r === null ? "null" : typeof r;
    if (i.indexOf(s) < 0) throw new RangeError(`Expected value of type ${i} for attribute ${e} on type ${n}, got ${s}`);
  };
}
class Lh {
  constructor(e, t, i) {
    this.hasDefault = Object.prototype.hasOwnProperty.call(i, "default"), this.default = i.default, this.validate = typeof i.validate == "string" ? zh(e, t, i.validate) : i.validate;
  }
  get isRequired() {
    return !this.hasDefault;
  }
}
class Do {
  constructor(e, t, i, r) {
    this.name = e, this.rank = t, this.schema = i, this.spec = r, this.attrs = Cd(e, r.attrs), this.excluded = null;
    let s = xd(this.attrs);
    this.instance = s ? new Je(this, s) : null;
  }
  create(e = null) {
    return !e && this.instance ? this.instance : new Je(this, Sd(this.attrs, e));
  }
  static compile(e, t) {
    let i = /* @__PURE__ */ Object.create(null), r = 0;
    return e.forEach((s, o) => i[s] = new Do(s, r++, t, o)), i;
  }
  removeFromSet(e) {
    for (var t = 0; t < e.length; t++) e[t].type == this && (e = e.slice(0, t).concat(e.slice(t + 1)), t--);
    return e;
  }
  isInSet(e) {
    for (let t = 0; t < e.length; t++) if (e[t].type == this) return e[t];
  }
  excludes(e) {
    return this.excluded.indexOf(e) > -1;
  }
}
class oo {
  constructor(e) {
    this.linebreakReplacement = null, this.cached = /* @__PURE__ */ Object.create(null);
    let t = this.spec = {};
    for (let r in e) t[r] = e[r];
    t.nodes = Gt.from(e.nodes), t.marks = Gt.from(e.marks || {}), this.nodes = xa.compile(this.spec.nodes, this), this.marks = Do.compile(this.spec.marks, this);
    let i = /* @__PURE__ */ Object.create(null);
    for (let r in this.nodes) {
      if (r in this.marks) throw new RangeError(r + " can not be both a node and a mark");
      let s = this.nodes[r], o = s.spec.content || "", a = s.spec.marks;
      if (s.contentMatch = i[o] || (i[o] = cr.parse(o, this.nodes)), s.inlineContent = s.contentMatch.inlineContent, s.spec.linebreakReplacement) {
        if (this.linebreakReplacement) throw new RangeError("Multiple linebreak nodes defined");
        if (!s.isInline || !s.isLeaf) throw new RangeError("Linebreak replacement nodes must be inline leaf nodes");
        this.linebreakReplacement = s;
      }
      s.markSet = a == "_" ? null : a ? ql(this, a.split(" ")) : a == "" || !s.inlineContent ? [] : null;
    }
    for (let r in this.marks) {
      let s = this.marks[r], o = s.spec.excludes;
      s.excluded = o == null ? [s] : o == "" ? [] : ql(this, o.split(" "));
    }
    this.nodeFromJSON = (r) => sr.fromJSON(this, r), this.markFromJSON = (r) => Je.fromJSON(this, r), this.topNodeType = this.nodes[this.spec.topNode || "doc"], this.cached.wrappings = /* @__PURE__ */ Object.create(null);
  }
  node(e, t = null, i, r) {
    if (typeof e == "string") e = this.nodeType(e);
    else if (e instanceof xa) {
      if (e.schema != this) throw new RangeError("Node type from different schema used (" + e.name + ")");
    } else throw new RangeError("Invalid node type: " + e);
    return e.createChecked(t, i, r);
  }
  text(e, t) {
    let i = this.nodes.text;
    return new bo(i, i.defaultAttrs, e, Je.setFrom(t));
  }
  mark(e, t) {
    return typeof e == "string" && (e = this.marks[e]), e.create(t);
  }
  nodeType(e) {
    let t = this.nodes[e];
    if (!t) throw new RangeError("Unknown node type: " + e);
    return t;
  }
}
function ql(n, e) {
  let t = [];
  for (let i = 0; i < e.length; i++) {
    let r = e[i], s = n.marks[r], o = s;
    if (s)
      t.push(s);
    else
      for (let a in n.marks) {
        let l = n.marks[a];
        (r == "_" || l.spec.group && l.spec.group.split(" ").indexOf(r) > -1) && t.push(o = l);
      }
    if (!o) throw new SyntaxError("Unknown mark type: '" + e[i] + "'");
  }
  return t;
}
function Fh(n) {
  return n.tag != null;
}
function Vh(n) {
  return n.style != null;
}
class Ri {
  constructor(e, t) {
    this.schema = e, this.rules = t, this.tags = [], this.styles = [];
    let i = this.matchedStyles = [];
    t.forEach((r) => {
      if (Fh(r))
        this.tags.push(r);
      else if (Vh(r)) {
        let s = /[^=]*/.exec(r.style)[0];
        i.indexOf(s) < 0 && i.push(s), this.styles.push(r);
      }
    }), this.normalizeLists = !this.tags.some((r) => {
      if (!/^(ul|ol)\b/.test(r.tag) || !r.node) return !1;
      let s = e.nodes[r.node];
      return s.contentMatch.matchType(s);
    });
  }
  parse(e, t = {}) {
    let i = new Hl(this, t, !1);
    return i.addAll(e, Je.none, t.from, t.to), i.finish();
  }
  parseSlice(e, t = {}) {
    let i = new Hl(this, t, !0);
    return i.addAll(e, Je.none, t.from, t.to), U.maxOpen(i.finish());
  }
  matchTag(e, t, i) {
    for (let r = i ? this.tags.indexOf(i) + 1 : 0; r < this.tags.length; r++) {
      let s = this.tags[r];
      if (Uh(e, s.tag) && (s.namespace === void 0 || e.namespaceURI == s.namespace) && (!s.context || t.matchesContext(s.context))) {
        if (s.getAttrs) {
          let o = s.getAttrs(e);
          if (o === !1) continue;
          s.attrs = o || void 0;
        }
        return s;
      }
    }
  }
  matchStyle(e, t, i, r) {
    for (let s = r ? this.styles.indexOf(r) + 1 : 0; s < this.styles.length; s++) {
      let o = this.styles[s], a = o.style;
      if (!(a.indexOf(e) != 0 || o.context && !i.matchesContext(o.context) || a.length > e.length && (a.charCodeAt(e.length) != 61 || a.slice(e.length + 1) != t))) {
        if (o.getAttrs) {
          let l = o.getAttrs(t);
          if (l === !1) continue;
          o.attrs = l || void 0;
        }
        return o;
      }
    }
  }
  static schemaRules(e) {
    let t = [];
    function i(r) {
      let s = r.priority == null ? 50 : r.priority, o = 0;
      for (; o < t.length; o++) {
        let a = t[o];
        if ((a.priority == null ? 50 : a.priority) < s) break;
      }
      t.splice(o, 0, r);
    }
    for (let r in e.marks) {
      let s = e.marks[r].spec.parseDOM;
      s && s.forEach((o) => {
        i(o = Jl(o)), o.mark || o.ignore || o.clearMark || (o.mark = r);
      });
    }
    for (let r in e.nodes) {
      let s = e.nodes[r].spec.parseDOM;
      s && s.forEach((o) => {
        i(o = Jl(o)), o.node || o.ignore || o.mark || (o.node = r);
      });
    }
    return t;
  }
  static fromSchema(e) {
    return e.cached.domParser || (e.cached.domParser = new Ri(e, Ri.schemaRules(e)));
  }
}
const Ed = { address: !0, article: !0, aside: !0, blockquote: !0, body: !0, canvas: !0, dd: !0, div: !0, dl: !0, fieldset: !0, figcaption: !0, figure: !0, footer: !0, form: !0, h1: !0, h2: !0, h3: !0, h4: !0, h5: !0, h6: !0, header: !0, hgroup: !0, hr: !0, li: !0, noscript: !0, ol: !0, output: !0, p: !0, pre: !0, section: !0, table: !0, tfoot: !0, ul: !0 }, jh = { head: !0, noscript: !0, object: !0, script: !0, style: !0, title: !0 }, Td = { ol: !0, ul: !0 }, Ss = 1, Sa = 2, gs = 4;
function Kl(n, e, t) {
  return e != null ? (e ? Ss : 0) | (e === "full" ? Sa : 0) : n && n.whitespace == "pre" ? Ss | Sa : t & ~gs;
}
class Zs {
  constructor(e, t, i, r, s, o) {
    this.type = e, this.attrs = t, this.marks = i, this.solid = r, this.options = o, this.content = [], this.activeMarks = Je.none, this.match = s || (o & gs ? null : e.contentMatch);
  }
  findWrapping(e) {
    if (!this.match) {
      if (!this.type) return [];
      let t = this.type.contentMatch.fillBefore(N.from(e));
      if (t)
        this.match = this.type.contentMatch.matchFragment(t);
      else {
        let i = this.type.contentMatch, r;
        return (r = i.findWrapping(e.type)) ? (this.match = i, r) : null;
      }
    }
    return this.match.findWrapping(e.type);
  }
  finish(e) {
    if (!(this.options & Ss)) {
      let i = this.content[this.content.length - 1], r;
      if (i && i.isText && (r = /[ \t\r\n\u000c]+$/.exec(i.text))) {
        let s = i;
        i.text.length == r[0].length ? this.content.pop() : this.content[this.content.length - 1] = s.withText(s.text.slice(0, s.text.length - r[0].length));
      }
    }
    let t = N.from(this.content);
    return !e && this.match && (t = t.append(this.match.fillBefore(N.empty, !0))), this.type ? this.type.create(this.attrs, t, this.marks) : t;
  }
  inlineContext(e) {
    return this.type ? this.type.inlineContent : this.content.length ? this.content[0].isInline : e.parentNode && !Ed.hasOwnProperty(e.parentNode.nodeName.toLowerCase());
  }
}
class Hl {
  constructor(e, t, i) {
    this.parser = e, this.options = t, this.isOpen = i, this.open = 0, this.localPreserveWS = !1;
    let r = t.topNode, s, o = Kl(null, t.preserveWhitespace, 0) | (i ? gs : 0);
    r ? s = new Zs(r.type, r.attrs, Je.none, !0, t.topMatch || r.type.contentMatch, o) : i ? s = new Zs(null, null, Je.none, !0, null, o) : s = new Zs(e.schema.topNodeType, null, Je.none, !0, null, o), this.nodes = [s], this.find = t.findPositions, this.needsBlock = !1;
  }
  get top() {
    return this.nodes[this.open];
  }
  addDOM(e, t) {
    e.nodeType == 3 ? this.addTextNode(e, t) : e.nodeType == 1 && this.addElement(e, t);
  }
  addTextNode(e, t) {
    let i = e.nodeValue, r = this.top, s = r.options & Sa ? "full" : this.localPreserveWS || (r.options & Ss) > 0, { schema: o } = this.parser;
    if (s === "full" || r.inlineContext(e) || /[^ \t\r\n\u000c]/.test(i)) {
      if (s)
        if (s === "full")
          i = i.replace(/\r\n?/g, `
`);
        else if (o.linebreakReplacement && /[\r\n]/.test(i) && this.top.findWrapping(o.linebreakReplacement.create())) {
          let a = i.split(/\r?\n|\r/);
          for (let l = 0; l < a.length; l++)
            l && this.insertNode(o.linebreakReplacement.create(), t, !0), a[l] && this.insertNode(o.text(a[l]), t, !/\S/.test(a[l]));
          i = "";
        } else
          i = i.replace(/\r?\n|\r/g, " ");
      else if (i = i.replace(/[ \t\r\n\u000c]+/g, " "), /^[ \t\r\n\u000c]/.test(i) && this.open == this.nodes.length - 1) {
        let a = r.content[r.content.length - 1], l = e.previousSibling;
        (!a || l && l.nodeName == "BR" || a.isText && /[ \t\r\n\u000c]$/.test(a.text)) && (i = i.slice(1));
      }
      i && this.insertNode(o.text(i), t, !/\S/.test(i)), this.findInText(e);
    } else
      this.findInside(e);
  }
  addElement(e, t, i) {
    let r = this.localPreserveWS, s = this.top;
    (e.tagName == "PRE" || /pre/.test(e.style && e.style.whiteSpace)) && (this.localPreserveWS = !0);
    let o = e.nodeName.toLowerCase(), a;
    Td.hasOwnProperty(o) && this.parser.normalizeLists && Wh(e);
    let l = this.options.ruleFromNode && this.options.ruleFromNode(e) || (a = this.parser.matchTag(e, this, i));
    e: if (l ? l.ignore : jh.hasOwnProperty(o))
      this.findInside(e), this.ignoreFallback(e, t);
    else if (!l || l.skip || l.closeParent) {
      l && l.closeParent ? this.open = Math.max(0, this.open - 1) : l && l.skip.nodeType && (e = l.skip);
      let d, u = this.needsBlock;
      if (Ed.hasOwnProperty(o))
        s.content.length && s.content[0].isInline && this.open && (this.open--, s = this.top), d = !0, s.type || (this.needsBlock = !0);
      else if (!e.firstChild) {
        this.leafFallback(e, t);
        break e;
      }
      let f = l && l.skip ? t : this.readStyles(e, t);
      f && this.addAll(e, f), d && this.sync(s), this.needsBlock = u;
    } else {
      let d = this.readStyles(e, t);
      d && this.addElementByRule(e, l, d, l.consuming === !1 ? a : void 0);
    }
    this.localPreserveWS = r;
  }
  leafFallback(e, t) {
    e.nodeName == "BR" && this.top.type && this.top.type.inlineContent && this.addTextNode(e.ownerDocument.createTextNode(`
`), t);
  }
  ignoreFallback(e, t) {
    e.nodeName == "BR" && (!this.top.type || !this.top.type.inlineContent) && this.findPlace(this.parser.schema.text("-"), t, !0);
  }
  readStyles(e, t) {
    let i = e.style;
    if (i && i.length) for (let r = 0; r < this.parser.matchedStyles.length; r++) {
      let s = this.parser.matchedStyles[r], o = i.getPropertyValue(s);
      if (o) for (let a = void 0; ; ) {
        let l = this.parser.matchStyle(s, o, this, a);
        if (!l) break;
        if (l.ignore) return null;
        if (l.clearMark ? t = t.filter((d) => !l.clearMark(d)) : t = t.concat(this.parser.schema.marks[l.mark].create(l.attrs)), l.consuming === !1) a = l;
        else break;
      }
    }
    return t;
  }
  addElementByRule(e, t, i, r) {
    let s, o;
    if (t.node)
      if (o = this.parser.schema.nodes[t.node], o.isLeaf)
        this.insertNode(o.create(t.attrs), i, e.nodeName == "BR") || this.leafFallback(e, i);
      else {
        let l = this.enter(o, t.attrs || null, i, t.preserveWhitespace);
        l && (s = !0, i = l);
      }
    else {
      let l = this.parser.schema.marks[t.mark];
      i = i.concat(l.create(t.attrs));
    }
    let a = this.top;
    if (o && o.isLeaf)
      this.findInside(e);
    else if (r)
      this.addElement(e, i, r);
    else if (t.getContent)
      this.findInside(e), t.getContent(e, this.parser.schema).forEach((l) => this.insertNode(l, i, !1));
    else {
      let l = e;
      typeof t.contentElement == "string" ? l = e.querySelector(t.contentElement) : typeof t.contentElement == "function" ? l = t.contentElement(e) : t.contentElement && (l = t.contentElement), this.findAround(e, l, !0), this.addAll(l, i), this.findAround(e, l, !1);
    }
    s && this.sync(a) && this.open--;
  }
  addAll(e, t, i, r) {
    let s = i || 0;
    for (let o = i ? e.childNodes[i] : e.firstChild, a = r == null ? null : e.childNodes[r]; o != a; o = o.nextSibling, ++s)
      this.findAtPoint(e, s), this.addDOM(o, t);
    this.findAtPoint(e, s);
  }
  findPlace(e, t, i) {
    let r, s;
    for (let o = this.open, a = 0; o >= 0; o--) {
      let l = this.nodes[o], d = l.findWrapping(e);
      if (d && (!r || r.length > d.length + a) && (r = d, s = l, !d.length))
        break;
      if (l.solid) {
        if (i) break;
        a += 2;
      }
    }
    if (!r) return null;
    this.sync(s);
    for (let o = 0; o < r.length; o++) t = this.enterInner(r[o], null, t, !1);
    return t;
  }
  insertNode(e, t, i) {
    if (e.isInline && this.needsBlock && !this.top.type) {
      let s = this.textblockFromContext();
      s && (t = this.enterInner(s, null, t));
    }
    let r = this.findPlace(e, t, i);
    if (r) {
      this.closeExtra();
      let s = this.top;
      s.match && (s.match = s.match.matchType(e.type));
      let o = Je.none;
      for (let a of r.concat(e.marks)) (s.type ? s.type.allowsMarkType(a.type) : Gl(a.type, e.type)) && (o = a.addToSet(o));
      return s.content.push(e.mark(o)), !0;
    }
    return !1;
  }
  enter(e, t, i, r) {
    let s = this.findPlace(e.create(t), i, !1);
    return s && (s = this.enterInner(e, t, i, !0, r)), s;
  }
  enterInner(e, t, i, r = !1, s) {
    this.closeExtra();
    let o = this.top;
    o.match = o.match && o.match.matchType(e);
    let a = Kl(e, s, o.options);
    o.options & gs && o.content.length == 0 && (a |= gs);
    let l = Je.none;
    return i = i.filter((d) => (o.type ? o.type.allowsMarkType(d.type) : Gl(d.type, e)) ? (l = d.addToSet(l), !1) : !0), this.nodes.push(new Zs(e, t, l, r, null, a)), this.open++, i;
  }
  closeExtra(e = !1) {
    let t = this.nodes.length - 1;
    if (t > this.open) {
      for (; t > this.open; t--) this.nodes[t - 1].content.push(this.nodes[t].finish(e));
      this.nodes.length = this.open + 1;
    }
  }
  finish() {
    return this.open = 0, this.closeExtra(this.isOpen), this.nodes[0].finish(!!(this.isOpen || this.options.topOpen));
  }
  sync(e) {
    for (let t = this.open; t >= 0; t--) {
      if (this.nodes[t] == e)
        return this.open = t, !0;
      this.localPreserveWS && (this.nodes[t].options |= Ss);
    }
    return !1;
  }
  get currentPos() {
    this.closeExtra();
    let e = 0;
    for (let t = this.open; t >= 0; t--) {
      let i = this.nodes[t].content;
      for (let r = i.length - 1; r >= 0; r--) e += i[r].nodeSize;
      t && e++;
    }
    return e;
  }
  findAtPoint(e, t) {
    if (this.find) for (let i = 0; i < this.find.length; i++)
      this.find[i].node == e && this.find[i].offset == t && (this.find[i].pos = this.currentPos);
  }
  findInside(e) {
    if (this.find) for (let t = 0; t < this.find.length; t++)
      this.find[t].pos == null && e.nodeType == 1 && e.contains(this.find[t].node) && (this.find[t].pos = this.currentPos);
  }
  findAround(e, t, i) {
    if (e != t && this.find) for (let r = 0; r < this.find.length; r++)
      this.find[r].pos == null && e.nodeType == 1 && e.contains(this.find[r].node) && t.compareDocumentPosition(this.find[r].node) & (i ? 2 : 4) && (this.find[r].pos = this.currentPos);
  }
  findInText(e) {
    if (this.find) for (let t = 0; t < this.find.length; t++)
      this.find[t].node == e && (this.find[t].pos = this.currentPos - (e.nodeValue.length - this.find[t].offset));
  }
  matchesContext(e) {
    if (e.indexOf("|") > -1) return e.split(/\s*\|\s*/).some(this.matchesContext, this);
    let t = e.split("/"), i = this.options.context, r = !this.isOpen && (!i || i.parent.type == this.nodes[0].type), s = -(i ? i.depth + 1 : 0) + (r ? 0 : 1), o = (a, l) => {
      for (; a >= 0; a--) {
        let d = t[a];
        if (d == "") {
          if (a == t.length - 1 || a == 0) continue;
          for (; l >= s; l--) if (o(a - 1, l)) return !0;
          return !1;
        } else {
          let u = l > 0 || l == 0 && r ? this.nodes[l].type : i && l >= s ? i.node(l - s).type : null;
          if (!u || u.name != d && !u.isInGroup(d)) return !1;
          l--;
        }
      }
      return !0;
    };
    return o(t.length - 1, this.open);
  }
  textblockFromContext() {
    let e = this.options.context;
    if (e) for (let t = e.depth; t >= 0; t--) {
      let i = e.node(t).contentMatchAt(e.indexAfter(t)).defaultType;
      if (i && i.isTextblock && i.defaultAttrs) return i;
    }
    for (let t in this.parser.schema.nodes) {
      let i = this.parser.schema.nodes[t];
      if (i.isTextblock && i.defaultAttrs) return i;
    }
  }
}
function Wh(n) {
  for (let e = n.firstChild, t = null; e; e = e.nextSibling) {
    let i = e.nodeType == 1 ? e.nodeName.toLowerCase() : null;
    i && Td.hasOwnProperty(i) && t ? (t.appendChild(e), e = t) : i == "li" ? t = e : i && (t = null);
  }
}
function Uh(n, e) {
  return (n.matches || n.msMatchesSelector || n.webkitMatchesSelector || n.mozMatchesSelector).call(n, e);
}
function Jl(n) {
  let e = {};
  for (let t in n) e[t] = n[t];
  return e;
}
function Gl(n, e) {
  let t = e.schema.nodes;
  for (let i in t) {
    let r = t[i];
    if (!r.allowsMarkType(n)) continue;
    let s = [], o = (a) => {
      s.push(a);
      for (let l = 0; l < a.edgeCount; l++) {
        let { type: d, next: u } = a.edge(l);
        if (d == e || s.indexOf(u) < 0 && o(u)) return !0;
      }
    };
    if (o(r.contentMatch)) return !0;
  }
}
class mr {
  constructor(e, t) {
    this.nodes = e, this.marks = t;
  }
  serializeFragment(e, t = {}, i) {
    i || (i = $s(t).createDocumentFragment());
    let r = i, s = [];
    return e.forEach((o) => {
      if (s.length || o.marks.length) {
        let a = 0, l = 0;
        for (; a < s.length && l < o.marks.length; ) {
          let d = o.marks[l];
          if (!this.marks[d.type.name]) {
            l++;
            continue;
          }
          if (!d.eq(s[a][0]) || d.type.spec.spanning === !1) break;
          a++, l++;
        }
        for (; a < s.length; ) r = s.pop()[1];
        for (; l < o.marks.length; ) {
          let d = o.marks[l++], u = this.serializeMark(d, o.isInline, t);
          u && (s.push([d, r]), r.appendChild(u.dom), r = u.contentDOM || u.dom);
        }
      }
      r.appendChild(this.serializeNodeInner(o, t));
    }), i;
  }
  serializeNodeInner(e, t) {
    if (e.isText) return $s(t).createTextNode(e.text);
    let { dom: i, contentDOM: r } = ao($s(t), this.nodes[e.type.name](e), null, e.attrs);
    if (r) {
      if (e.isLeaf) throw new RangeError("Content hole not allowed in a leaf node spec");
      this.serializeFragment(e.content, t, r);
    }
    return i;
  }
  serializeNode(e, t = {}) {
    let i = this.serializeNodeInner(e, t);
    for (let r = e.marks.length - 1; r >= 0; r--) {
      let s = this.serializeMark(e.marks[r], e.isInline, t);
      s && ((s.contentDOM || s.dom).appendChild(i), i = s.dom);
    }
    return i;
  }
  serializeMark(e, t, i = {}) {
    let r = this.marks[e.type.name];
    return r && ao($s(i), r(e, t), null, e.attrs);
  }
  static renderSpec(e, t, i = null, r) {
    return typeof t == "string" ? { dom: e.createTextNode(t) } : ao(e, t, i, r);
  }
  static fromSchema(e) {
    return e.cached.domSerializer || (e.cached.domSerializer = new mr(this.nodesFromSchema(e), this.marksFromSchema(e)));
  }
  static nodesFromSchema(e) {
    let t = Yl(e.nodes);
    return t.text || (t.text = (i) => i.text), t;
  }
  static marksFromSchema(e) {
    return Yl(e.marks);
  }
}
function Yl(n) {
  let e = {};
  for (let t in n) {
    let i = n[t].spec.toDOM;
    i && (e[t] = i);
  }
  return e;
}
function $s(n) {
  return n.document || window.document;
}
const Xl = /* @__PURE__ */ new WeakMap();
function qh(n) {
  let e = Xl.get(n);
  return e === void 0 && Xl.set(n, e = Kh(n)), e;
}
function Kh(n) {
  let e = null;
  function t(i) {
    if (i && typeof i == "object")
      if (Array.isArray(i))
        if (typeof i[0] == "string")
          e || (e = []), e.push(i);
        else
          for (let r = 0; r < i.length; r++) t(i[r]);
      else
        for (let r in i) t(i[r]);
  }
  return t(n), e;
}
function ao(n, e, t, i) {
  if (e.nodeType == 1) return { dom: e };
  if (e.dom && e.dom.nodeType == 1) return e;
  let r = e[0], s;
  if (typeof r != "string") throw new RangeError("Invalid array passed to renderSpec");
  if (i && (s = qh(i)) && s.indexOf(e) > -1) throw new RangeError("Using an array from an attribute object as a DOM spec. This may be an attempted cross site scripting attack.");
  let o = r.indexOf(" ");
  o > 0 && (t = r.slice(0, o), r = r.slice(o + 1));
  let a, l = t ? n.createElementNS(t, r) : n.createElement(r), d = e[1], u = 1;
  if (d && typeof d == "object" && d.nodeType == null && !Array.isArray(d)) {
    u = 2;
    for (let f in d) if (d[f] != null) {
      let h = f.indexOf(" ");
      h > 0 ? l.setAttributeNS(f.slice(0, h), f.slice(h + 1), d[f]) : f == "style" && l.style ? l.style.cssText = d[f] : l.setAttribute(f, d[f]);
    }
  }
  for (let f = u; f < e.length; f++) {
    let h = e[f];
    if (h === 0) {
      if (f < e.length - 1 || f > u) throw new RangeError("Content hole must be the only child of its parent node");
      return { dom: l, contentDOM: l };
    } else if (typeof h == "string")
      l.appendChild(n.createTextNode(h));
    else {
      let { dom: p, contentDOM: m } = ao(n, h, t, i);
      if (l.appendChild(p), m) {
        if (a) throw new RangeError("Multiple content holes");
        a = m;
      }
    }
  }
  return { dom: l, contentDOM: a };
}
const Nd = 65535, Od = Math.pow(2, 16);
function Hh(n, e) {
  return n + e * Od;
}
function Ql(n) {
  return n & Nd;
}
function Jh(n) {
  return (n - (n & Nd)) / Od;
}
const Ad = 1, Dd = 2, lo = 4, _d = 8;
class Ca {
  constructor(e, t, i) {
    this.pos = e, this.delInfo = t, this.recover = i;
  }
  get deleted() {
    return (this.delInfo & _d) > 0;
  }
  get deletedBefore() {
    return (this.delInfo & (Ad | lo)) > 0;
  }
  get deletedAfter() {
    return (this.delInfo & (Dd | lo)) > 0;
  }
  get deletedAcross() {
    return (this.delInfo & lo) > 0;
  }
}
class On {
  constructor(e, t = !1) {
    if (this.ranges = e, this.inverted = t, !e.length && On.empty) return On.empty;
  }
  recover(e) {
    let t = 0, i = Ql(e);
    if (!this.inverted) for (let r = 0; r < i; r++) t += this.ranges[r * 3 + 2] - this.ranges[r * 3 + 1];
    return this.ranges[i * 3] + t + Jh(e);
  }
  mapResult(e, t = 1) {
    return this._map(e, t, !1);
  }
  map(e, t = 1) {
    return this._map(e, t, !0);
  }
  _map(e, t, i) {
    let r = 0, s = this.inverted ? 2 : 1, o = this.inverted ? 1 : 2;
    for (let a = 0; a < this.ranges.length; a += 3) {
      let l = this.ranges[a] - (this.inverted ? r : 0);
      if (l > e) break;
      let d = this.ranges[a + s], u = this.ranges[a + o], f = l + d;
      if (e <= f) {
        let h = d ? e == l ? -1 : e == f ? 1 : t : t, p = l + r + (h < 0 ? 0 : u);
        if (i) return p;
        let m = e == (t < 0 ? l : f) ? null : Hh(a / 3, e - l), b = 0;
        return d && (b |= e == l ? Dd : e == f ? Ad : lo, (t < 0 ? e != l : e != f) && (b |= _d)), new Ca(p, b, m);
      }
      r += u - d;
    }
    return i ? e + r : new Ca(e + r, 0, null);
  }
  touches(e, t) {
    let i = 0, r = Ql(t), s = this.inverted ? 2 : 1, o = this.inverted ? 1 : 2;
    for (let a = 0; a < this.ranges.length; a += 3) {
      let l = this.ranges[a] - (this.inverted ? i : 0);
      if (l > e) break;
      let d = this.ranges[a + s], u = l + d;
      if (e <= u && a == r * 3) return !0;
      i += this.ranges[a + o] - d;
    }
    return !1;
  }
  forEach(e) {
    let t = this.inverted ? 2 : 1, i = this.inverted ? 1 : 2;
    for (let r = 0, s = 0; r < this.ranges.length; r += 3) {
      let o = this.ranges[r], a = o - (this.inverted ? s : 0), l = o + (this.inverted ? 0 : s), d = this.ranges[r + t], u = this.ranges[r + i];
      e(a, a + d, l, l + u), s += u - d;
    }
  }
  invert() {
    return new On(this.ranges, !this.inverted);
  }
  toString() {
    return (this.inverted ? "-" : "") + JSON.stringify(this.ranges);
  }
  static offset(e) {
    return e == 0 ? On.empty : new On(e < 0 ? [0, -e, 0] : [0, 0, e]);
  }
}
On.empty = new On([]);
class Cs {
  constructor(e, t, i = 0, r = e ? e.length : 0) {
    this.mirror = t, this.from = i, this.to = r, this._maps = e || [], this.ownData = !(e || t);
  }
  get maps() {
    return this._maps;
  }
  slice(e = 0, t = this.maps.length) {
    return new Cs(this._maps, this.mirror, e, t);
  }
  appendMap(e, t) {
    this.ownData || (this._maps = this._maps.slice(), this.mirror = this.mirror && this.mirror.slice(), this.ownData = !0), this.to = this._maps.push(e), t != null && this.setMirror(this._maps.length - 1, t);
  }
  appendMapping(e) {
    for (let t = 0, i = this._maps.length; t < e._maps.length; t++) {
      let r = e.getMirror(t);
      this.appendMap(e._maps[t], r != null && r < t ? i + r : void 0);
    }
  }
  getMirror(e) {
    if (this.mirror) {
      for (let t = 0; t < this.mirror.length; t++) if (this.mirror[t] == e) return this.mirror[t + (t % 2 ? -1 : 1)];
    }
  }
  setMirror(e, t) {
    this.mirror || (this.mirror = []), this.mirror.push(e, t);
  }
  appendMappingInverted(e) {
    for (let t = e.maps.length - 1, i = this._maps.length + e._maps.length; t >= 0; t--) {
      let r = e.getMirror(t);
      this.appendMap(e._maps[t].invert(), r != null && r > t ? i - r - 1 : void 0);
    }
  }
  invert() {
    let e = new Cs();
    return e.appendMappingInverted(this), e;
  }
  map(e, t = 1) {
    if (this.mirror) return this._map(e, t, !0);
    for (let i = this.from; i < this.to; i++) e = this._maps[i].map(e, t);
    return e;
  }
  mapResult(e, t = 1) {
    return this._map(e, t, !1);
  }
  _map(e, t, i) {
    let r = 0;
    for (let s = this.from; s < this.to; s++) {
      let o = this._maps[s], a = o.mapResult(e, t);
      if (a.recover != null) {
        let l = this.getMirror(s);
        if (l != null && l > s && l < this.to) {
          s = l, e = this._maps[l].recover(a.recover);
          continue;
        }
      }
      r |= a.delInfo, e = a.pos;
    }
    return i ? e : new Ca(e, r, null);
  }
}
const ra = /* @__PURE__ */ Object.create(null);
class At {
  getMap() {
    return On.empty;
  }
  merge(e) {
    return null;
  }
  static fromJSON(e, t) {
    if (!t || !t.stepType) throw new RangeError("Invalid input for Step.fromJSON");
    let i = ra[t.stepType];
    if (!i) throw new RangeError(`No step type ${t.stepType} defined`);
    return i.fromJSON(e, t);
  }
  static jsonID(e, t) {
    if (e in ra) throw new RangeError("Duplicate use of step JSON ID " + e);
    return ra[e] = t, t.prototype.jsonID = e, t;
  }
}
class kt {
  constructor(e, t) {
    this.doc = e, this.failed = t;
  }
  static ok(e) {
    return new kt(e, null);
  }
  static fail(e) {
    return new kt(null, e);
  }
  static fromReplace(e, t, i, r) {
    try {
      return kt.ok(e.replace(t, i, r));
    } catch (s) {
      if (s instanceof ws) return kt.fail(s.message);
      throw s;
    }
  }
}
function qa(n, e, t) {
  let i = [];
  for (let r = 0; r < n.childCount; r++) {
    let s = n.child(r);
    s.content.size && (s = s.copy(qa(s.content, e, s))), s.isInline && (s = e(s, t, r)), i.push(s);
  }
  return N.fromArray(i);
}
class pi extends At {
  constructor(e, t, i) {
    super(), this.from = e, this.to = t, this.mark = i;
  }
  apply(e) {
    let t = e.slice(this.from, this.to), i = e.resolve(this.from), r = i.node(i.sharedDepth(this.to)), s = new U(qa(t.content, (o, a) => !o.isAtom || !a.type.allowsMarkType(this.mark.type) ? o : o.mark(this.mark.addToSet(o.marks)), r), t.openStart, t.openEnd);
    return kt.fromReplace(e, this.from, this.to, s);
  }
  invert(e) {
    let t = [];
    return e.nodesBetween(this.from, this.to, (i, r) => {
      if (i.isInline && i.isAtom) {
        let s = this.mark.addToSet(i.marks);
        if (!Je.sameSet(s, i.marks)) {
          let o = Math.max(this.from, r), a = Math.min(this.to, r + i.nodeSize);
          yo(ni, o, a, this.mark, t);
          for (let l of i.marks) l.isInSet(s) || yo(pi, o, a, l, t);
        }
      }
    }), t.length == 1 ? t[0] : new or(t);
  }
  map(e) {
    let t = e.map(this.from, 1), i = e.map(this.to, -1);
    return t >= i ? null : new pi(t, i, this.mark);
  }
  merge(e) {
    return e instanceof pi && e.mark.eq(this.mark) && this.from <= e.to && this.to >= e.from ? new pi(Math.min(this.from, e.from), Math.max(this.to, e.to), this.mark) : null;
  }
  toJSON() {
    return { stepType: "addMark", mark: this.mark.toJSON(), from: this.from, to: this.to };
  }
  static fromJSON(e, t) {
    if (typeof t.from != "number" || typeof t.to != "number") throw new RangeError("Invalid input for AddMarkStep.fromJSON");
    return new pi(t.from, t.to, e.markFromJSON(t.mark));
  }
}
At.jsonID("addMark", pi);
class ni extends At {
  constructor(e, t, i) {
    super(), this.from = e, this.to = t, this.mark = i;
  }
  apply(e) {
    let t = e.slice(this.from, this.to), i = new U(qa(t.content, (r) => r.mark(this.mark.removeFromSet(r.marks)), e), t.openStart, t.openEnd);
    return kt.fromReplace(e, this.from, this.to, i);
  }
  invert(e) {
    let t = [];
    return e.nodesBetween(this.from, this.to, (i, r) => {
      i.isInline && i.isAtom && this.mark.isInSet(i.marks) && yo(pi, Math.max(this.from, r), Math.min(this.to, r + i.nodeSize), this.mark, t);
    }), t.length == 1 ? t[0] : new or(t);
  }
  map(e) {
    let t = e.map(this.from, 1), i = e.map(this.to, -1);
    return t >= i ? null : new ni(t, i, this.mark);
  }
  merge(e) {
    return e instanceof ni && e.mark.eq(this.mark) && this.from <= e.to && this.to >= e.from ? new ni(Math.min(this.from, e.from), Math.max(this.to, e.to), this.mark) : null;
  }
  toJSON() {
    return { stepType: "removeMark", mark: this.mark.toJSON(), from: this.from, to: this.to };
  }
  static fromJSON(e, t) {
    if (typeof t.from != "number" || typeof t.to != "number") throw new RangeError("Invalid input for RemoveMarkStep.fromJSON");
    return new ni(t.from, t.to, e.markFromJSON(t.mark));
  }
}
At.jsonID("removeMark", ni);
function yo(n, e, t, i, r) {
  let s = r.length ? r[r.length - 1] : null;
  s && s instanceof n && s.to == e && s.mark.eq(i) ? r[r.length - 1] = new n(s.from, t, i) : r.push(new n(e, t, i));
}
class or extends At {
  constructor(e) {
    super(), this.steps = e;
  }
  apply(e) {
    for (let t of this.steps) {
      let i = t.apply(e);
      if (!i.doc) return i;
      e = i.doc;
    }
    return new kt(e, null);
  }
  invert(e) {
    return new or(this.steps.map((t) => t.invert(e)));
  }
  map(e) {
    let t = [];
    for (let i of this.steps) {
      let r = i.map(e);
      r && t.push(r);
    }
    return t.length ? new or(t) : null;
  }
  toJSON() {
    return { stepType: "markSet", steps: this.steps.map((e) => e.toJSON()) };
  }
  static fromJSON(e, t) {
    if (!Array.isArray(t.steps) || !t.steps.every((i) => i.stepType == "addMark" || i.stepType == "removeMark")) throw new RangeError("Invalid JSON for MarkSetStep");
    return new or(t.steps.map((i) => At.fromJSON(e, i)));
  }
}
At.jsonID("markSet", or);
class Ii extends At {
  constructor(e, t) {
    super(), this.pos = e, this.mark = t;
  }
  apply(e) {
    let t = e.nodeAt(this.pos);
    if (!t) return kt.fail("No node at mark step's position");
    let i = t.type.create(t.attrs, null, this.mark.addToSet(t.marks));
    return kt.fromReplace(e, this.pos, this.pos + 1, new U(N.from(i), 0, t.isLeaf ? 0 : 1));
  }
  invert(e) {
    let t = e.nodeAt(this.pos);
    if (t) {
      let i = this.mark.addToSet(t.marks);
      if (i.length == t.marks.length) {
        for (let r = 0; r < t.marks.length; r++) if (!t.marks[r].isInSet(i)) return new Ii(this.pos, t.marks[r]);
        return new Ii(this.pos, this.mark);
      }
    }
    return new dr(this.pos, this.mark);
  }
  map(e) {
    let t = e.mapResult(this.pos, 1);
    return t.deletedAfter ? null : new Ii(t.pos, this.mark);
  }
  toJSON() {
    return { stepType: "addNodeMark", pos: this.pos, mark: this.mark.toJSON() };
  }
  static fromJSON(e, t) {
    if (typeof t.pos != "number") throw new RangeError("Invalid input for AddNodeMarkStep.fromJSON");
    return new Ii(t.pos, e.markFromJSON(t.mark));
  }
}
At.jsonID("addNodeMark", Ii);
class dr extends At {
  constructor(e, t) {
    super(), this.pos = e, this.mark = t;
  }
  apply(e) {
    let t = e.nodeAt(this.pos);
    if (!t) return kt.fail("No node at mark step's position");
    let i = t.type.create(t.attrs, null, this.mark.removeFromSet(t.marks));
    return kt.fromReplace(e, this.pos, this.pos + 1, new U(N.from(i), 0, t.isLeaf ? 0 : 1));
  }
  invert(e) {
    let t = e.nodeAt(this.pos);
    return !t || !this.mark.isInSet(t.marks) ? this : new Ii(this.pos, this.mark);
  }
  map(e) {
    let t = e.mapResult(this.pos, 1);
    return t.deletedAfter ? null : new dr(t.pos, this.mark);
  }
  toJSON() {
    return { stepType: "removeNodeMark", pos: this.pos, mark: this.mark.toJSON() };
  }
  static fromJSON(e, t) {
    if (typeof t.pos != "number") throw new RangeError("Invalid input for RemoveNodeMarkStep.fromJSON");
    return new dr(t.pos, e.markFromJSON(t.mark));
  }
}
At.jsonID("removeNodeMark", dr);
class yt extends At {
  constructor(e, t, i, r = !1) {
    super(), this.from = e, this.to = t, this.slice = i, this.structure = r;
  }
  apply(e) {
    return this.structure && Ma(e, this.from, this.to) ? kt.fail("Structure replace would overwrite content") : kt.fromReplace(e, this.from, this.to, this.slice);
  }
  getMap() {
    return new On([this.from, this.to - this.from, this.slice.size]);
  }
  invert(e) {
    return new yt(this.from, this.from + this.slice.size, e.slice(this.from, this.to));
  }
  map(e) {
    let t = e.mapResult(this.to, -1), i = this.from == this.to && yt.MAP_BIAS < 0 ? t : e.mapResult(this.from, 1);
    return i.deletedAcross && t.deletedAcross ? null : new yt(i.pos, Math.max(i.pos, t.pos), this.slice, this.structure);
  }
  merge(e) {
    if (!(e instanceof yt) || e.structure || this.structure) return null;
    if (this.from + this.slice.size == e.from && !this.slice.openEnd && !e.slice.openStart) {
      let t = this.slice.size + e.slice.size == 0 ? U.empty : new U(this.slice.content.append(e.slice.content), this.slice.openStart, e.slice.openEnd);
      return new yt(this.from, this.to + (e.to - e.from), t, this.structure);
    } else if (e.to == this.from && !this.slice.openStart && !e.slice.openEnd) {
      let t = this.slice.size + e.slice.size == 0 ? U.empty : new U(e.slice.content.append(this.slice.content), e.slice.openStart, this.slice.openEnd);
      return new yt(e.from, this.to, t, this.structure);
    } else
      return null;
  }
  toJSON() {
    let e = { stepType: "replace", from: this.from, to: this.to };
    return this.slice.size && (e.slice = this.slice.toJSON()), this.structure && (e.structure = !0), e;
  }
  static fromJSON(e, t) {
    if (typeof t.from != "number" || typeof t.to != "number") throw new RangeError("Invalid input for ReplaceStep.fromJSON");
    return new yt(t.from, t.to, U.fromJSON(e, t.slice), !!t.structure);
  }
}
yt.MAP_BIAS = 1;
At.jsonID("replace", yt);
class Ft extends At {
  constructor(e, t, i, r, s, o, a = !1) {
    super(), this.from = e, this.to = t, this.gapFrom = i, this.gapTo = r, this.slice = s, this.insert = o, this.structure = a;
  }
  apply(e) {
    if (this.structure && (Ma(e, this.from, this.gapFrom) || Ma(e, this.gapTo, this.to))) return kt.fail("Structure gap-replace would overwrite content");
    let t = e.slice(this.gapFrom, this.gapTo);
    if (t.openStart || t.openEnd) return kt.fail("Gap is not a flat range");
    let i = this.slice.insertAt(this.insert, t.content);
    return i ? kt.fromReplace(e, this.from, this.to, i) : kt.fail("Content does not fit in gap");
  }
  getMap() {
    return new On([this.from, this.gapFrom - this.from, this.insert, this.gapTo, this.to - this.gapTo, this.slice.size - this.insert]);
  }
  invert(e) {
    let t = this.gapTo - this.gapFrom;
    return new Ft(this.from, this.from + this.slice.size + t, this.from + this.insert, this.from + this.insert + t, e.slice(this.from, this.to).removeBetween(this.gapFrom - this.from, this.gapTo - this.from), this.gapFrom - this.from, this.structure);
  }
  map(e) {
    let t = e.mapResult(this.from, 1), i = e.mapResult(this.to, -1), r = this.from == this.gapFrom ? t.pos : e.map(this.gapFrom, -1), s = this.to == this.gapTo ? i.pos : e.map(this.gapTo, 1);
    return t.deletedAcross && i.deletedAcross || r < t.pos || s > i.pos ? null : new Ft(t.pos, i.pos, r, s, this.slice, this.insert, this.structure);
  }
  toJSON() {
    let e = { stepType: "replaceAround", from: this.from, to: this.to, gapFrom: this.gapFrom, gapTo: this.gapTo, insert: this.insert };
    return this.slice.size && (e.slice = this.slice.toJSON()), this.structure && (e.structure = !0), e;
  }
  static fromJSON(e, t) {
    if (typeof t.from != "number" || typeof t.to != "number" || typeof t.gapFrom != "number" || typeof t.gapTo != "number" || typeof t.insert != "number") throw new RangeError("Invalid input for ReplaceAroundStep.fromJSON");
    return new Ft(t.from, t.to, t.gapFrom, t.gapTo, U.fromJSON(e, t.slice), t.insert, !!t.structure);
  }
}
At.jsonID("replaceAround", Ft);
function Ma(n, e, t) {
  let i = n.resolve(e), r = t - e, s = i.depth;
  for (; r > 0 && s > 0 && i.indexAfter(s) == i.node(s).childCount; )
    s--, r--;
  if (r > 0) {
    let o = i.node(s).maybeChild(i.indexAfter(s));
    for (; r > 0; ) {
      if (!o || o.isLeaf) return !0;
      o = o.firstChild, r--;
    }
  }
  return !1;
}
function Gh(n, e, t, i) {
  let r = [];
  n.doc.nodesBetween(e, t, (s, o, a) => {
    if (!s.isInline) return;
    let l = s.marks;
    if (!i.isInSet(l) && a.type.allowsMarkType(i.type)) {
      let d = Math.max(o, e), u = Math.min(o + s.nodeSize, t);
      yo(pi, d, u, i, r);
    }
  }), r.forEach((s) => n.step(s));
}
function Yh(n, e, t, i) {
  let r = [], s = 0;
  n.doc.nodesBetween(e, t, (o, a) => {
    if (!o.isInline || !o.isAtom) return;
    s++;
    let l = null;
    if (i instanceof Do) {
      let d = o.marks, u;
      for (; u = i.isInSet(d); )
        (l || (l = [])).push(u), d = u.removeFromSet(d);
    } else i ? i.isInSet(o.marks) && (l = [i]) : l = o.marks;
    if (l && l.length) {
      let d = Math.min(a + o.nodeSize, t);
      for (let u = 0; u < l.length; u++) {
        let f = l[u], h;
        for (let p = 0; p < r.length; p++) {
          let m = r[p];
          m.step == s - 1 && f.eq(r[p].style) && (h = m);
        }
        h ? (h.to = d, h.step = s) : r.push({ style: f, from: Math.max(a, e), to: d, step: s });
      }
    }
  }), r.forEach((o) => n.step(new ni(o.from, o.to, o.style)));
}
function Ka(n, e, t, i = t.contentMatch, r = !0) {
  let s = n.doc.nodeAt(e), o = [], a = e + 1;
  for (let l = 0; l < s.childCount; l++) {
    let d = s.child(l), u = a + d.nodeSize, f = i.matchType(d.type);
    if (!f)
      o.push(new yt(a, u, U.empty));
    else {
      i = f;
      for (let h = 0; h < d.marks.length; h++) t.allowsMarkType(d.marks[h].type) || n.step(new ni(a, u, d.marks[h]));
      if (r && d.isText && t.whitespace != "pre") {
        let h, p = /\r?\n|\r/g, m;
        for (; h = p.exec(d.text); )
          m || (m = new U(N.from(t.schema.text(" ", t.allowedMarks(d.marks))), 0, 0)), o.push(new yt(a + h.index, a + h.index + h[0].length, m));
      }
    }
    a = u;
  }
  if (!i.validEnd) {
    let l = i.fillBefore(N.empty, !0);
    n.replace(a, a, new U(l, 0, 0));
  }
  for (let l = o.length - 1; l >= 0; l--) n.step(o[l]);
}
function Xh(n, e, t) {
  return (e == 0 || n.canReplace(e, n.childCount)) && (t == n.childCount || n.canReplace(0, t));
}
function jr(n) {
  let t = n.parent.content.cutByIndex(n.startIndex, n.endIndex);
  for (let i = n.depth, r = 0, s = 0; ; --i) {
    let o = n.$from.node(i), a = n.$from.index(i) + r, l = n.$to.indexAfter(i) - s;
    if (i < n.depth && o.canReplace(a, l, t)) return i;
    if (i == 0 || o.type.spec.isolating || !Xh(o, a, l)) break;
    a && (r = 1), l < o.childCount && (s = 1);
  }
  return null;
}
function Qh(n, e, t) {
  let { $from: i, $to: r, depth: s } = e, o = i.before(s + 1), a = r.after(s + 1), l = o, d = a, u = N.empty, f = 0;
  for (let m = s, b = !1; m > t; m--) b || i.index(m) > 0 ? (b = !0, u = N.from(i.node(m).copy(u)), f++) : l--;
  let h = N.empty, p = 0;
  for (let m = s, b = !1; m > t; m--) b || r.after(m + 1) < r.end(m) ? (b = !0, h = N.from(r.node(m).copy(h)), p++) : d++;
  n.step(new Ft(l, d, o, a, new U(u.append(h), f, p), u.size - f, !0));
}
function Ha(n, e, t = null, i = n) {
  let r = Zh(n, e), s = r && $h(i, e);
  return s ? r.map(Zl).concat({ type: e, attrs: t }).concat(s.map(Zl)) : null;
}
function Zl(n) {
  return { type: n, attrs: null };
}
function Zh(n, e) {
  let { parent: t, startIndex: i, endIndex: r } = n, s = t.contentMatchAt(i).findWrapping(e);
  if (!s) return null;
  let o = s.length ? s[0] : e;
  return t.canReplaceWith(i, r, o) ? s : null;
}
function $h(n, e) {
  let { parent: t, startIndex: i, endIndex: r } = n, s = t.child(i), o = e.contentMatch.findWrapping(s.type);
  if (!o) return null;
  let l = (o.length ? o[o.length - 1] : e).contentMatch;
  for (let d = i; l && d < r; d++) l = l.matchType(t.child(d).type);
  return !l || !l.validEnd ? null : o;
}
function ep(n, e, t) {
  let i = N.empty;
  for (let o = t.length - 1; o >= 0; o--) {
    if (i.size) {
      let a = t[o].type.contentMatch.matchFragment(i);
      if (!a || !a.validEnd) throw new RangeError("Wrapper type given to Transform.wrap does not form valid content of its parent wrapper");
    }
    i = N.from(t[o].type.create(t[o].attrs, i));
  }
  let r = e.start, s = e.end;
  n.step(new Ft(r, s, r, s, new U(i, 0, 0), t.length, !0));
}
function tp(n, e, t, i, r) {
  if (!i.isTextblock) throw new RangeError("Type given to setBlockType should be a textblock");
  let s = n.steps.length;
  n.doc.nodesBetween(e, t, (o, a) => {
    let l = typeof r == "function" ? r(o) : r;
    if (o.isTextblock && !o.hasMarkup(i, l) && np(n.doc, n.mapping.slice(s).map(a), i)) {
      let d = null;
      if (i.schema.linebreakReplacement) {
        let p = i.whitespace == "pre", m = !!i.contentMatch.matchType(i.schema.linebreakReplacement);
        p && !m ? d = !1 : !p && m && (d = !0);
      }
      d === !1 && Rd(n, o, a, s), Ka(n, n.mapping.slice(s).map(a, 1), i, void 0, d === null);
      let u = n.mapping.slice(s), f = u.map(a, 1), h = u.map(a + o.nodeSize, 1);
      return n.step(new Ft(f, h, f + 1, h - 1, new U(N.from(i.create(l, null, o.marks)), 0, 0), 1, !0)), d === !0 && Id(n, o, a, s), !1;
    }
  });
}
function Id(n, e, t, i) {
  e.forEach((r, s) => {
    if (r.isText) {
      let o, a = /\r?\n|\r/g;
      for (; o = a.exec(r.text); ) {
        let l = n.mapping.slice(i).map(t + 1 + s + o.index);
        n.replaceWith(l, l + 1, e.type.schema.linebreakReplacement.create());
      }
    }
  });
}
function Rd(n, e, t, i) {
  e.forEach((r, s) => {
    if (r.type == r.type.schema.linebreakReplacement) {
      let o = n.mapping.slice(i).map(t + 1 + s);
      n.replaceWith(o, o + 1, e.type.schema.text(`
`));
    }
  });
}
function np(n, e, t) {
  let i = n.resolve(e), r = i.index();
  return i.parent.canReplaceWith(r, r + 1, t);
}
function ip(n, e, t, i, r) {
  let s = n.doc.nodeAt(e);
  if (!s) throw new RangeError("No node at given position");
  t || (t = s.type);
  let o = t.create(i, null, r || s.marks);
  if (s.isLeaf) return n.replaceWith(e, e + s.nodeSize, o);
  if (!t.validContent(s.content)) throw new RangeError("Invalid content for node type " + t.name);
  n.step(new Ft(e, e + s.nodeSize, e + 1, e + s.nodeSize - 1, new U(N.from(o), 0, 0), 1, !0));
}
function bi(n, e, t = 1, i) {
  let r = n.resolve(e), s = r.depth - t, o = i && i[i.length - 1] || r.parent;
  if (s < 0 || r.parent.type.spec.isolating || !r.parent.canReplace(r.index(), r.parent.childCount) || !o.type.validContent(r.parent.content.cutByIndex(r.index(), r.parent.childCount))) return !1;
  for (let d = r.depth - 1, u = t - 2; d > s; d--, u--) {
    let f = r.node(d), h = r.index(d);
    if (f.type.spec.isolating) return !1;
    let p = f.content.cutByIndex(h, f.childCount), m = i && i[u + 1];
    m && (p = p.replaceChild(0, m.type.create(m.attrs)));
    let b = i && i[u] || f;
    if (!f.canReplace(h + 1, f.childCount) || !b.type.validContent(p)) return !1;
  }
  let a = r.indexAfter(s), l = i && i[0];
  return r.node(s).canReplaceWith(a, a, l ? l.type : r.node(s + 1).type);
}
function rp(n, e, t = 1, i) {
  let r = n.doc.resolve(e), s = N.empty, o = N.empty;
  for (let a = r.depth, l = r.depth - t, d = t - 1; a > l; a--, d--) {
    s = N.from(r.node(a).copy(s));
    let u = i && i[d];
    o = N.from(u ? u.type.create(u.attrs, o) : r.node(a).copy(o));
  }
  n.step(new yt(e, e, new U(s.append(o), t, t), !0));
}
function Wi(n, e) {
  let t = n.resolve(e), i = t.index();
  return Pd(t.nodeBefore, t.nodeAfter) && t.parent.canReplace(i, i + 1);
}
function sp(n, e) {
  e.content.size || n.type.compatibleContent(e.type);
  let t = n.contentMatchAt(n.childCount), { linebreakReplacement: i } = n.type.schema;
  for (let r = 0; r < e.childCount; r++) {
    let s = e.child(r), o = s.type == i ? n.type.schema.nodes.text : s.type;
    if (t = t.matchType(o), !t || !n.type.allowsMarks(s.marks)) return !1;
  }
  return t.validEnd;
}
function Pd(n, e) {
  return !!(n && e && !n.isLeaf && sp(n, e));
}
function _o(n, e, t = -1) {
  let i = n.resolve(e);
  for (let r = i.depth; ; r--) {
    let s, o, a = i.index(r);
    if (r == i.depth ? (s = i.nodeBefore, o = i.nodeAfter) : t > 0 ? (s = i.node(r + 1), a++, o = i.node(r).maybeChild(a)) : (s = i.node(r).maybeChild(a - 1), o = i.node(r + 1)), s && !s.isTextblock && Pd(s, o) && i.node(r).canReplace(a, a + 1)) return e;
    if (r == 0) break;
    e = t < 0 ? i.before(r) : i.after(r);
  }
}
function op(n, e, t) {
  let i = null, { linebreakReplacement: r } = n.doc.type.schema, s = n.doc.resolve(e - t), o = s.node().type;
  if (r && o.inlineContent) {
    let u = o.whitespace == "pre", f = !!o.contentMatch.matchType(r);
    u && !f ? i = !1 : !u && f && (i = !0);
  }
  let a = n.steps.length;
  if (i === !1) {
    let u = n.doc.resolve(e + t);
    Rd(n, u.node(), u.before(), a);
  }
  o.inlineContent && Ka(n, e + t - 1, o, s.node().contentMatchAt(s.index()), i == null);
  let l = n.mapping.slice(a), d = l.map(e - t);
  if (n.step(new yt(d, l.map(e + t, -1), U.empty, !0)), i === !0) {
    let u = n.doc.resolve(d);
    Id(n, u.node(), u.before(), n.steps.length);
  }
  return n;
}
function ap(n, e, t) {
  let i = n.resolve(e);
  if (i.parent.canReplaceWith(i.index(), i.index(), t)) return e;
  if (i.parentOffset == 0) for (let r = i.depth - 1; r >= 0; r--) {
    let s = i.index(r);
    if (i.node(r).canReplaceWith(s, s, t)) return i.before(r + 1);
    if (s > 0) return null;
  }
  if (i.parentOffset == i.parent.content.size) for (let r = i.depth - 1; r >= 0; r--) {
    let s = i.indexAfter(r);
    if (i.node(r).canReplaceWith(s, s, t)) return i.after(r + 1);
    if (s < i.node(r).childCount) return null;
  }
  return null;
}
function lp(n, e, t) {
  let i = n.resolve(e);
  if (!t.content.size) return e;
  let r = t.content;
  for (let s = 0; s < t.openStart; s++) r = r.firstChild.content;
  for (let s = 1; s <= (t.openStart == 0 && t.size ? 2 : 1); s++)
    for (let o = i.depth; o >= 0; o--) {
      let a = o == i.depth ? 0 : i.pos <= (i.start(o + 1) + i.end(o + 1)) / 2 ? -1 : 1, l = i.index(o) + (a > 0 ? 1 : 0), d = i.node(o), u = !1;
      if (s == 1)
        u = d.canReplace(l, l, r);
      else {
        let f = d.contentMatchAt(l).findWrapping(r.firstChild.type);
        u = f && d.canReplaceWith(l, l, f[0]);
      }
      if (u) return a == 0 ? i.pos : a < 0 ? i.before(o + 1) : i.after(o + 1);
    }
  return null;
}
function Io(n, e, t = e, i = U.empty) {
  if (e == t && !i.size) return null;
  let r = n.resolve(e), s = n.resolve(t);
  return Bd(r, s, i) ? new yt(e, t, i) : new cp(r, s, i).fit();
}
function Bd(n, e, t) {
  return !t.openStart && !t.openEnd && n.start() == e.start() && n.parent.canReplace(n.index(), e.index(), t.content);
}
class cp {
  constructor(e, t, i) {
    this.$from = e, this.$to = t, this.unplaced = i, this.frontier = [], this.placed = N.empty;
    for (let r = 0; r <= e.depth; r++) {
      let s = e.node(r);
      this.frontier.push({ type: s.type, match: s.contentMatchAt(e.indexAfter(r)) });
    }
    for (let r = e.depth; r > 0; r--) this.placed = N.from(e.node(r).copy(this.placed));
  }
  get depth() {
    return this.frontier.length - 1;
  }
  fit() {
    for (; this.unplaced.size; ) {
      let d = this.findFittable();
      d ? this.placeNodes(d) : this.openMore() || this.dropNode();
    }
    let e = this.mustMoveInline(), t = this.placed.size - this.depth - this.$from.depth, i = this.$from, r = this.close(e < 0 ? this.$to : i.doc.resolve(e));
    if (!r) return null;
    let s = this.placed, o = i.depth, a = r.depth;
    for (; o && a && s.childCount == 1; )
      s = s.firstChild.content, o--, a--;
    let l = new U(s, o, a);
    return e > -1 ? new Ft(i.pos, e, this.$to.pos, this.$to.end(), l, t) : l.size || i.pos != this.$to.pos ? new yt(i.pos, r.pos, l) : null;
  }
  findFittable() {
    let e = this.unplaced.openStart;
    for (let t = this.unplaced.content, i = 0, r = this.unplaced.openEnd; i < e; i++) {
      let s = t.firstChild;
      if (t.childCount > 1 && (r = 0), s.type.spec.isolating && r <= i) {
        e = i;
        break;
      }
      t = s.content;
    }
    for (let t = 1; t <= 2; t++)
      for (let i = t == 1 ? e : this.unplaced.openStart; i >= 0; i--) {
        let r, s = null;
        i ? (s = $l(this.unplaced.content, i - 1).firstChild, r = s.content) : r = this.unplaced.content;
        let o = r.firstChild;
        for (let a = this.depth; a >= 0; a--) {
          let { type: l, match: d } = this.frontier[a], u, f = null;
          if (t == 1 && (o ? d.matchType(o.type) || (f = d.fillBefore(N.from(o), !1)) : s && l.compatibleContent(s.type))) return { sliceDepth: i, frontierDepth: a, parent: s, inject: f };
          if (t == 2 && o && (u = d.findWrapping(o.type))) return { sliceDepth: i, frontierDepth: a, parent: s, wrap: u };
          if (s && d.matchType(s.type)) break;
        }
      }
  }
  openMore() {
    let { content: e, openStart: t, openEnd: i } = this.unplaced;
    return ec(e, -1) <= t ? !1 : (this.unplaced.size > 1 && ec(e, 1) > i && i++, this.unplaced = new U(e, t + 1, i), !0);
  }
  dropNode() {
    let { content: e, openStart: t, openEnd: i } = this.unplaced, r = $l(e, t);
    if (r.childCount <= 1 && t > 0) {
      let s = e.size - t <= t + r.size;
      this.unplaced = new U(cs(e, t - 1, 1), t - 1, s ? t - 1 : i);
    } else
      this.unplaced = new U(cs(e, t, 1), t, i);
  }
  placeNodes({ sliceDepth: e, frontierDepth: t, parent: i, inject: r, wrap: s }) {
    for (; this.depth > t; ) this.closeFrontierNode();
    if (s) for (let b = 0; b < s.length; b++) this.openFrontierNode(s[b]);
    let o = this.unplaced, a = i ? i.content : o.content, l = o.openStart - e, d = 0, u = [], { match: f, type: h } = this.frontier[t];
    if (r) {
      for (let b = 0; b < r.childCount; b++) u.push(r.child(b));
      f = f.matchFragment(r);
    }
    let p = a.size + e - (o.content.size - o.openEnd);
    for (; d < a.childCount; ) {
      let b = a.child(d), k = f.matchType(b.type);
      if (!k) break;
      d++, (d > 1 || l == 0 || b.content.size) && (f = k, u.push(zd(b.mark(h.allowedMarks(b.marks)), d == 1 ? l : 0, d == a.childCount ? p : -1)));
    }
    let m = d == a.childCount;
    m || (p = -1), this.placed = ds(this.placed, t, N.from(u)), this.frontier[t].match = f, m && p < 0 && i && i.type == this.frontier[this.depth].type && this.frontier.length > 1 && this.closeFrontierNode();
    for (let b = 0, k = a; b < p; b++) {
      let x = k.lastChild;
      this.frontier.push({ type: x.type, match: x.contentMatchAt(x.childCount) }), k = x.content;
    }
    this.unplaced = m ? e == 0 ? U.empty : new U(cs(o.content, e - 1, 1), e - 1, p < 0 ? o.openEnd : e - 1) : new U(cs(o.content, e, d), o.openStart, o.openEnd);
  }
  mustMoveInline() {
    if (!this.$to.parent.isTextblock) return -1;
    let e = this.frontier[this.depth], t;
    if (!e.type.isTextblock || !sa(this.$to, this.$to.depth, e.type, e.match, !1) || this.$to.depth == this.depth && (t = this.findCloseLevel(this.$to)) && t.depth == this.depth) return -1;
    let { depth: i } = this.$to, r = this.$to.after(i);
    for (; i > 1 && r == this.$to.end(--i); ) ++r;
    return r;
  }
  findCloseLevel(e) {
    e: for (let t = Math.min(this.depth, e.depth); t >= 0; t--) {
      let { match: i, type: r } = this.frontier[t], s = t < e.depth && e.end(t + 1) == e.pos + (e.depth - (t + 1)), o = sa(e, t, r, i, s);
      if (o) {
        for (let a = t - 1; a >= 0; a--) {
          let { match: l, type: d } = this.frontier[a], u = sa(e, a, d, l, !0);
          if (!u || u.childCount) continue e;
        }
        return { depth: t, fit: o, move: s ? e.doc.resolve(e.after(t + 1)) : e };
      }
    }
  }
  close(e) {
    let t = this.findCloseLevel(e);
    if (!t) return null;
    for (; this.depth > t.depth; ) this.closeFrontierNode();
    t.fit.childCount && (this.placed = ds(this.placed, t.depth, t.fit)), e = t.move;
    for (let i = t.depth + 1; i <= e.depth; i++) {
      let r = e.node(i), s = r.type.contentMatch.fillBefore(r.content, !0, e.index(i));
      this.openFrontierNode(r.type, r.attrs, s);
    }
    return e;
  }
  openFrontierNode(e, t = null, i) {
    let r = this.frontier[this.depth];
    r.match = r.match.matchType(e), this.placed = ds(this.placed, this.depth, N.from(e.create(t, i))), this.frontier.push({ type: e, match: e.contentMatch });
  }
  closeFrontierNode() {
    let t = this.frontier.pop().match.fillBefore(N.empty, !0);
    t.childCount && (this.placed = ds(this.placed, this.frontier.length, t));
  }
}
function cs(n, e, t) {
  return e == 0 ? n.cutByIndex(t, n.childCount) : n.replaceChild(0, n.firstChild.copy(cs(n.firstChild.content, e - 1, t)));
}
function ds(n, e, t) {
  return e == 0 ? n.append(t) : n.replaceChild(n.childCount - 1, n.lastChild.copy(ds(n.lastChild.content, e - 1, t)));
}
function $l(n, e) {
  for (let t = 0; t < e; t++) n = n.firstChild.content;
  return n;
}
function zd(n, e, t) {
  if (e <= 0) return n;
  let i = n.content;
  return e > 1 && (i = i.replaceChild(0, zd(i.firstChild, e - 1, i.childCount == 1 ? t - 1 : 0))), e > 0 && (i = n.type.contentMatch.fillBefore(i).append(i), t <= 0 && (i = i.append(n.type.contentMatch.matchFragment(i).fillBefore(N.empty, !0)))), n.copy(i);
}
function sa(n, e, t, i, r) {
  let s = n.node(e), o = r ? n.indexAfter(e) : n.index(e);
  if (o == s.childCount && !t.compatibleContent(s.type)) return null;
  let a = i.fillBefore(s.content, !0, o);
  return a && !dp(t, s.content, o) ? a : null;
}
function dp(n, e, t) {
  for (let i = t; i < e.childCount; i++) if (!n.allowsMarks(e.child(i).marks)) return !0;
  return !1;
}
function up(n) {
  return n.spec.defining || n.spec.definingForContent;
}
function ec(n, e) {
  for (let t = 0; ; t++) {
    let i = e < 0 ? n.firstChild : n.lastChild;
    if (!i || i.isAtom) return t;
    n = i.content;
  }
}
function fp(n, e, t, i) {
  if (!i.size) return n.deleteRange(e, t);
  let r = n.doc.resolve(e), s = n.doc.resolve(t);
  if (Bd(r, s, i)) return n.step(new yt(e, t, i));
  let o = Fd(r, s);
  o[o.length - 1] == 0 && o.pop();
  let a = -(r.depth + 1);
  o.unshift(a);
  for (let h = r.depth, p = r.pos - 1; h > 0; h--, p--) {
    let m = r.node(h).type.spec;
    if (m.defining || m.definingAsContext || m.isolating) break;
    o.indexOf(h) > -1 ? a = h : r.before(h) == p && o.splice(1, 0, -h);
  }
  let l = o.indexOf(a), d = [], u = i.openStart;
  for (let h = i.content, p = 0; ; p++) {
    let m = h.firstChild;
    if (d.push(m), p == i.openStart) break;
    h = m.content;
  }
  for (let h = u - 1; h >= 0; h--) {
    let p = d[h], m = up(p.type);
    if (m && !p.sameMarkup(r.node(Math.abs(a) - 1))) u = h;
    else if (m || !p.type.isTextblock) break;
  }
  for (let h = i.openStart; h >= 0; h--) {
    let p = (h + u + 1) % (i.openStart + 1), m = d[p];
    if (m)
      for (let b = 0; b < o.length; b++) {
        let k = o[(b + l) % o.length], x = !0;
        k < 0 && (x = !1, k = -k);
        let z = r.node(k - 1), B = r.index(k - 1);
        if (z.canReplaceWith(B, B, m.type, m.marks)) return n.replace(r.before(k), x ? s.after(k) : t, new U(Ld(i.content, 0, i.openStart, p), p, i.openEnd));
      }
  }
  let f = n.steps.length;
  for (let h = o.length - 1; h >= 0 && (n.replace(e, t, i), !(n.steps.length > f)); h--) {
    let p = o[h];
    p < 0 || (e = r.before(p), t = s.after(p));
  }
}
function Ld(n, e, t, i, r) {
  if (e < t) {
    let s = n.firstChild;
    n = n.replaceChild(0, s.copy(Ld(s.content, e + 1, t, i, s)));
  }
  if (e > i) {
    let s = r.contentMatchAt(0), o = s.fillBefore(n).append(n);
    n = o.append(s.matchFragment(o).fillBefore(N.empty, !0));
  }
  return n;
}
function hp(n, e, t, i) {
  if (!i.isInline && e == t && n.doc.resolve(e).parent.content.size) {
    let r = ap(n.doc, e, i.type);
    r != null && (e = t = r);
  }
  n.replaceRange(e, t, new U(N.from(i), 0, 0));
}
function pp(n, e, t) {
  let i = n.doc.resolve(e), r = n.doc.resolve(t);
  if (i.parent.isTextblock && r.parent.isTextblock && i.start() != r.start() && i.parentOffset == 0 && r.parentOffset == 0) {
    let o = i.sharedDepth(t), a = !1;
    for (let l = i.depth; l > o; l--) i.node(l).type.spec.isolating && (a = !0);
    for (let l = r.depth; l > o; l--) r.node(l).type.spec.isolating && (a = !0);
    if (!a) {
      for (let l = i.depth; l > 0 && e == i.start(l); l--) e = i.before(l);
      for (let l = r.depth; l > 0 && t == r.start(l); l--) t = r.before(l);
      i = n.doc.resolve(e), r = n.doc.resolve(t);
    }
  }
  let s = Fd(i, r);
  for (let o = 0; o < s.length; o++) {
    let a = s[o], l = o == s.length - 1;
    if (l && a == 0 || i.node(a).type.contentMatch.validEnd) return n.delete(i.start(a), r.end(a));
    if (a > 0 && (l || i.node(a - 1).canReplace(i.index(a - 1), r.indexAfter(a - 1)))) return n.delete(i.before(a), r.after(a));
  }
  for (let o = 1; o <= i.depth && o <= r.depth; o++)
    if (e - i.start(o) == i.depth - o && t > i.end(o) && r.end(o) - t != r.depth - o && i.start(o - 1) == r.start(o - 1) && i.node(o - 1).canReplace(i.index(o - 1), r.index(o - 1))) return n.delete(i.before(o), t);
  n.delete(e, t);
}
function Fd(n, e) {
  let t = [], i = Math.min(n.depth, e.depth);
  for (let r = i; r >= 0; r--) {
    let s = n.start(r);
    if (s < n.pos - (n.depth - r) || e.end(r) > e.pos + (e.depth - r) || n.node(r).type.spec.isolating || e.node(r).type.spec.isolating) break;
    (s == e.start(r) || r == n.depth && r == e.depth && n.parent.inlineContent && e.parent.inlineContent && r && e.start(r - 1) == s - 1) && t.push(r);
  }
  return t;
}
class Ir extends At {
  constructor(e, t, i) {
    super(), this.pos = e, this.attr = t, this.value = i;
  }
  apply(e) {
    let t = e.nodeAt(this.pos);
    if (!t) return kt.fail("No node at attribute step's position");
    let i = /* @__PURE__ */ Object.create(null);
    for (let s in t.attrs) i[s] = t.attrs[s];
    i[this.attr] = this.value;
    let r = t.type.create(i, null, t.marks);
    return kt.fromReplace(e, this.pos, this.pos + 1, new U(N.from(r), 0, t.isLeaf ? 0 : 1));
  }
  getMap() {
    return On.empty;
  }
  invert(e) {
    return new Ir(this.pos, this.attr, e.nodeAt(this.pos).attrs[this.attr]);
  }
  map(e) {
    let t = e.mapResult(this.pos, 1);
    return t.deletedAfter ? null : new Ir(t.pos, this.attr, this.value);
  }
  toJSON() {
    return { stepType: "attr", pos: this.pos, attr: this.attr, value: this.value };
  }
  static fromJSON(e, t) {
    if (typeof t.pos != "number" || typeof t.attr != "string") throw new RangeError("Invalid input for AttrStep.fromJSON");
    return new Ir(t.pos, t.attr, t.value);
  }
}
At.jsonID("attr", Ir);
class Ms extends At {
  constructor(e, t) {
    super(), this.attr = e, this.value = t;
  }
  apply(e) {
    let t = /* @__PURE__ */ Object.create(null);
    for (let r in e.attrs) t[r] = e.attrs[r];
    t[this.attr] = this.value;
    let i = e.type.create(t, e.content, e.marks);
    return kt.ok(i);
  }
  getMap() {
    return On.empty;
  }
  invert(e) {
    return new Ms(this.attr, e.attrs[this.attr]);
  }
  map(e) {
    return this;
  }
  toJSON() {
    return { stepType: "docAttr", attr: this.attr, value: this.value };
  }
  static fromJSON(e, t) {
    if (typeof t.attr != "string") throw new RangeError("Invalid input for DocAttrStep.fromJSON");
    return new Ms(t.attr, t.value);
  }
}
At.jsonID("docAttr", Ms);
let Pr = class extends Error {
};
Pr = function n(e) {
  let t = Error.call(this, e);
  return t.__proto__ = n.prototype, t;
};
Pr.prototype = Object.create(Error.prototype);
Pr.prototype.constructor = Pr;
Pr.prototype.name = "TransformError";
class Vd {
  constructor(e) {
    this.doc = e, this.steps = [], this.docs = [], this.mapping = new Cs();
  }
  get before() {
    return this.docs.length ? this.docs[0] : this.doc;
  }
  step(e) {
    let t = this.maybeStep(e);
    if (t.failed) throw new Pr(t.failed);
    return this;
  }
  maybeStep(e) {
    let t = e.apply(this.doc);
    return t.failed || this.addStep(e, t.doc), t;
  }
  get docChanged() {
    return this.steps.length > 0;
  }
  changedRange() {
    let e = 1e9, t = -1e9;
    for (let i = 0; i < this.mapping.maps.length; i++) {
      let r = this.mapping.maps[i];
      i && (e = r.map(e, 1), t = r.map(t, -1)), r.forEach((s, o, a, l) => {
        e = Math.min(e, a), t = Math.max(t, l);
      });
    }
    return e == 1e9 ? null : { from: e, to: t };
  }
  addStep(e, t) {
    this.docs.push(this.doc), this.steps.push(e), this.mapping.appendMap(e.getMap()), this.doc = t;
  }
  replace(e, t = e, i = U.empty) {
    let r = Io(this.doc, e, t, i);
    return r && this.step(r), this;
  }
  replaceWith(e, t, i) {
    return this.replace(e, t, new U(N.from(i), 0, 0));
  }
  delete(e, t) {
    return this.replace(e, t, U.empty);
  }
  insert(e, t) {
    return this.replaceWith(e, e, t);
  }
  replaceRange(e, t, i) {
    return fp(this, e, t, i), this;
  }
  replaceRangeWith(e, t, i) {
    return hp(this, e, t, i), this;
  }
  deleteRange(e, t) {
    return pp(this, e, t), this;
  }
  lift(e, t) {
    return Qh(this, e, t), this;
  }
  join(e, t = 1) {
    return op(this, e, t), this;
  }
  wrap(e, t) {
    return ep(this, e, t), this;
  }
  setBlockType(e, t = e, i, r = null) {
    return tp(this, e, t, i, r), this;
  }
  setNodeMarkup(e, t, i = null, r) {
    return ip(this, e, t, i, r), this;
  }
  setNodeAttribute(e, t, i) {
    return this.step(new Ir(e, t, i)), this;
  }
  setDocAttribute(e, t) {
    return this.step(new Ms(e, t)), this;
  }
  addNodeMark(e, t) {
    return this.step(new Ii(e, t)), this;
  }
  removeNodeMark(e, t) {
    let i = this.doc.nodeAt(e);
    if (!i) throw new RangeError("No node at position " + e);
    if (t instanceof Je)
      t.isInSet(i.marks) && this.step(new dr(e, t));
    else {
      let r = i.marks, s, o = [];
      for (; s = t.isInSet(r); )
        o.push(new dr(e, s)), r = s.removeFromSet(r);
      for (let a = o.length - 1; a >= 0; a--) this.step(o[a]);
    }
    return this;
  }
  split(e, t = 1, i) {
    return rp(this, e, t, i), this;
  }
  addMark(e, t, i) {
    return Gh(this, e, t, i), this;
  }
  removeMark(e, t, i) {
    return Yh(this, e, t, i), this;
  }
  clearIncompatible(e, t, i) {
    return Ka(this, e, t, i), this;
  }
}
const oa = /* @__PURE__ */ Object.create(null);
class Me {
  constructor(e, t, i) {
    this.$anchor = e, this.$head = t, this.ranges = i || [new mp(e.min(t), e.max(t))];
  }
  get anchor() {
    return this.$anchor.pos;
  }
  get head() {
    return this.$head.pos;
  }
  get from() {
    return this.$from.pos;
  }
  get to() {
    return this.$to.pos;
  }
  get $from() {
    return this.ranges[0].$from;
  }
  get $to() {
    return this.ranges[0].$to;
  }
  get empty() {
    let e = this.ranges;
    for (let t = 0; t < e.length; t++) if (e[t].$from.pos != e[t].$to.pos) return !1;
    return !0;
  }
  content() {
    return this.$from.doc.slice(this.from, this.to, !0);
  }
  replace(e, t = U.empty) {
    let i = t.content.lastChild, r = null;
    for (let a = 0; a < t.openEnd; a++)
      r = i, i = i.lastChild;
    let s = e.steps.length, o = this.ranges;
    for (let a = 0; a < o.length; a++) {
      let { $from: l, $to: d } = o[a], u = e.mapping.slice(s);
      e.replaceRange(u.map(l.pos), u.map(d.pos), a ? U.empty : t), a == 0 && ic(e, s, (i ? i.isInline : r && r.isTextblock) ? -1 : 1);
    }
  }
  replaceWith(e, t) {
    let i = e.steps.length, r = this.ranges;
    for (let s = 0; s < r.length; s++) {
      let { $from: o, $to: a } = r[s], l = e.mapping.slice(i), d = l.map(o.pos), u = l.map(a.pos);
      s ? e.deleteRange(d, u) : (e.replaceRangeWith(d, u, t), ic(e, i, t.isInline ? -1 : 1));
    }
  }
  static findFrom(e, t, i = !1) {
    let r = e.parent.inlineContent ? new de(e) : Or(e.node(0), e.parent, e.pos, e.index(), t, i);
    if (r) return r;
    for (let s = e.depth - 1; s >= 0; s--) {
      let o = t < 0 ? Or(e.node(0), e.node(s), e.before(s + 1), e.index(s), t, i) : Or(e.node(0), e.node(s), e.after(s + 1), e.index(s) + 1, t, i);
      if (o) return o;
    }
    return null;
  }
  static near(e, t = 1) {
    return this.findFrom(e, t) || this.findFrom(e, -t) || new An(e.node(0));
  }
  static atStart(e) {
    return Or(e, e, 0, 0, 1) || new An(e);
  }
  static atEnd(e) {
    return Or(e, e, e.content.size, e.childCount, -1) || new An(e);
  }
  static fromJSON(e, t) {
    if (!t || !t.type) throw new RangeError("Invalid input for Selection.fromJSON");
    let i = oa[t.type];
    if (!i) throw new RangeError(`No selection type ${t.type} defined`);
    return i.fromJSON(e, t);
  }
  static jsonID(e, t) {
    if (e in oa) throw new RangeError("Duplicate use of selection JSON ID " + e);
    return oa[e] = t, t.prototype.jsonID = e, t;
  }
  getBookmark() {
    return de.between(this.$anchor, this.$head).getBookmark();
  }
}
Me.prototype.visible = !0;
class mp {
  constructor(e, t) {
    this.$from = e, this.$to = t;
  }
}
let tc = !1;
function nc(n) {
  !tc && !n.parent.inlineContent && (tc = !0, console.warn("TextSelection endpoint not pointing into a node with inline content (" + n.parent.type.name + ")"));
}
class de extends Me {
  constructor(e, t = e) {
    nc(e), nc(t), super(e, t);
  }
  get $cursor() {
    return this.$anchor.pos == this.$head.pos ? this.$head : null;
  }
  map(e, t) {
    let i = e.resolve(t.map(this.head));
    if (!i.parent.inlineContent) return Me.near(i);
    let r = e.resolve(t.map(this.anchor));
    return new de(r.parent.inlineContent ? r : i, i);
  }
  replace(e, t = U.empty) {
    if (super.replace(e, t), t == U.empty) {
      let i = this.$from.marksAcross(this.$to);
      i && e.ensureMarks(i);
    }
  }
  eq(e) {
    return e instanceof de && e.anchor == this.anchor && e.head == this.head;
  }
  getBookmark() {
    return new Ro(this.anchor, this.head);
  }
  toJSON() {
    return { type: "text", anchor: this.anchor, head: this.head };
  }
  static fromJSON(e, t) {
    if (typeof t.anchor != "number" || typeof t.head != "number") throw new RangeError("Invalid input for TextSelection.fromJSON");
    return new de(e.resolve(t.anchor), e.resolve(t.head));
  }
  static create(e, t, i = t) {
    let r = e.resolve(t);
    return new this(r, i == t ? r : e.resolve(i));
  }
  static between(e, t, i) {
    let r = e.pos - t.pos;
    if ((!i || r) && (i = r >= 0 ? 1 : -1), !t.parent.inlineContent) {
      let s = Me.findFrom(t, i, !0) || Me.findFrom(t, -i, !0);
      if (s) t = s.$head;
      else return Me.near(t, i);
    }
    return e.parent.inlineContent || (r == 0 ? e = t : (e = (Me.findFrom(e, -i, !0) || Me.findFrom(e, i, !0)).$anchor, e.pos < t.pos != r < 0 && (e = t))), new de(e, t);
  }
}
Me.jsonID("text", de);
class Ro {
  constructor(e, t) {
    this.anchor = e, this.head = t;
  }
  map(e) {
    return new Ro(e.map(this.anchor), e.map(this.head));
  }
  resolve(e) {
    return de.between(e.resolve(this.anchor), e.resolve(this.head));
  }
}
class re extends Me {
  constructor(e) {
    let t = e.nodeAfter, i = e.node(0).resolve(e.pos + t.nodeSize);
    super(e, i), this.node = t;
  }
  map(e, t) {
    let { deleted: i, pos: r } = t.mapResult(this.anchor), s = e.resolve(r);
    return i ? Me.near(s) : new re(s);
  }
  content() {
    return new U(N.from(this.node), 0, 0);
  }
  eq(e) {
    return e instanceof re && e.anchor == this.anchor;
  }
  toJSON() {
    return { type: "node", anchor: this.anchor };
  }
  getBookmark() {
    return new Ja(this.anchor);
  }
  static fromJSON(e, t) {
    if (typeof t.anchor != "number") throw new RangeError("Invalid input for NodeSelection.fromJSON");
    return new re(e.resolve(t.anchor));
  }
  static create(e, t) {
    return new re(e.resolve(t));
  }
  static isSelectable(e) {
    return !e.isText && e.type.spec.selectable !== !1;
  }
}
re.prototype.visible = !1;
Me.jsonID("node", re);
class Ja {
  constructor(e) {
    this.anchor = e;
  }
  map(e) {
    let { deleted: t, pos: i } = e.mapResult(this.anchor);
    return t ? new Ro(i, i) : new Ja(i);
  }
  resolve(e) {
    let t = e.resolve(this.anchor), i = t.nodeAfter;
    return i && re.isSelectable(i) ? new re(t) : Me.near(t);
  }
}
class An extends Me {
  constructor(e) {
    super(e.resolve(0), e.resolve(e.content.size));
  }
  replace(e, t = U.empty) {
    if (t == U.empty) {
      e.delete(0, e.doc.content.size);
      let i = Me.atStart(e.doc);
      i.eq(e.selection) || e.setSelection(i);
    } else
      super.replace(e, t);
  }
  toJSON() {
    return { type: "all" };
  }
  static fromJSON(e) {
    return new An(e);
  }
  map(e) {
    return new An(e);
  }
  eq(e) {
    return e instanceof An;
  }
  getBookmark() {
    return gp;
  }
}
Me.jsonID("all", An);
const gp = { map() {
  return this;
}, resolve(n) {
  return new An(n);
} };
function Or(n, e, t, i, r, s = !1) {
  if (e.inlineContent) return de.create(n, t);
  for (let o = i - (r > 0 ? 0 : 1); r > 0 ? o < e.childCount : o >= 0; o += r) {
    let a = e.child(o);
    if (a.isAtom) {
      if (!s && re.isSelectable(a))
        return re.create(n, t - (r < 0 ? a.nodeSize : 0));
    } else {
      let l = Or(n, a, t + r, r < 0 ? a.childCount : 0, r, s);
      if (l) return l;
    }
    t += a.nodeSize * r;
  }
  return null;
}
function ic(n, e, t) {
  let i = n.steps.length - 1;
  if (i < e) return;
  let r = n.steps[i];
  if (!(r instanceof yt || r instanceof Ft)) return;
  let s = n.mapping.maps[i], o;
  s.forEach((a, l, d, u) => {
    o == null && (o = u);
  }), n.setSelection(Me.near(n.doc.resolve(o), t));
}
const rc = 1, eo = 2, sc = 4;
class vp extends Vd {
  constructor(e) {
    super(e.doc), this.curSelectionFor = 0, this.updated = 0, this.meta = /* @__PURE__ */ Object.create(null), this.time = Date.now(), this.curSelection = e.selection, this.storedMarks = e.storedMarks;
  }
  get selection() {
    return this.curSelectionFor < this.steps.length && (this.curSelection = this.curSelection.map(this.doc, this.mapping.slice(this.curSelectionFor)), this.curSelectionFor = this.steps.length), this.curSelection;
  }
  setSelection(e) {
    if (e.$from.doc != this.doc) throw new RangeError("Selection passed to setSelection must point at the current document");
    return this.curSelection = e, this.curSelectionFor = this.steps.length, this.updated = (this.updated | rc) & ~eo, this.storedMarks = null, this;
  }
  get selectionSet() {
    return (this.updated & rc) > 0;
  }
  setStoredMarks(e) {
    return this.storedMarks = e, this.updated |= eo, this;
  }
  ensureMarks(e) {
    return Je.sameSet(this.storedMarks || this.selection.$from.marks(), e) || this.setStoredMarks(e), this;
  }
  addStoredMark(e) {
    return this.ensureMarks(e.addToSet(this.storedMarks || this.selection.$head.marks()));
  }
  removeStoredMark(e) {
    return this.ensureMarks(e.removeFromSet(this.storedMarks || this.selection.$head.marks()));
  }
  get storedMarksSet() {
    return (this.updated & eo) > 0;
  }
  addStep(e, t) {
    super.addStep(e, t), this.updated = this.updated & ~eo, this.storedMarks = null;
  }
  setTime(e) {
    return this.time = e, this;
  }
  replaceSelection(e) {
    return this.selection.replace(this, e), this;
  }
  replaceSelectionWith(e, t = !0) {
    let i = this.selection;
    return t && (e = e.mark(this.storedMarks || (i.empty ? i.$from.marks() : i.$from.marksAcross(i.$to) || Je.none))), i.replaceWith(this, e), this;
  }
  deleteSelection() {
    return this.selection.replace(this), this;
  }
  insertText(e, t, i) {
    let r = this.doc.type.schema;
    if (t == null)
      return e ? this.replaceSelectionWith(r.text(e), !0) : this.deleteSelection();
    {
      if (i == null && (i = t), !e) return this.deleteRange(t, i);
      let s = this.storedMarks;
      if (!s) {
        let o = this.doc.resolve(t);
        s = i == t ? o.marks() : o.marksAcross(this.doc.resolve(i));
      }
      return this.replaceRangeWith(t, i, r.text(e, s)), !this.selection.empty && this.selection.to == t + e.length && this.setSelection(Me.near(this.selection.$to)), this;
    }
  }
  setMeta(e, t) {
    return this.meta[typeof e == "string" ? e : e.key] = t, this;
  }
  getMeta(e) {
    return this.meta[typeof e == "string" ? e : e.key];
  }
  get isGeneric() {
    for (let e in this.meta) return !1;
    return !0;
  }
  scrollIntoView() {
    return this.updated |= sc, this;
  }
  get scrolledIntoView() {
    return (this.updated & sc) > 0;
  }
}
function oc(n, e) {
  return !e || !n ? n : n.bind(e);
}
class us {
  constructor(e, t, i) {
    this.name = e, this.init = oc(t.init, i), this.apply = oc(t.apply, i);
  }
}
const bp = [new us("doc", { init(n) {
  return n.doc || n.schema.topNodeType.createAndFill();
}, apply(n) {
  return n.doc;
} }), new us("selection", { init(n, e) {
  return n.selection || Me.atStart(e.doc);
}, apply(n) {
  return n.selection;
} }), new us("storedMarks", { init(n) {
  return n.storedMarks || null;
}, apply(n, e, t, i) {
  return i.selection.$cursor ? n.storedMarks : null;
} }), new us("scrollToSelection", { init() {
  return 0;
}, apply(n, e) {
  return n.scrolledIntoView ? e + 1 : e;
} })];
class aa {
  constructor(e, t) {
    this.schema = e, this.plugins = [], this.pluginsByKey = /* @__PURE__ */ Object.create(null), this.fields = bp.slice(), t && t.forEach((i) => {
      if (this.pluginsByKey[i.key]) throw new RangeError("Adding different instances of a keyed plugin (" + i.key + ")");
      this.plugins.push(i), this.pluginsByKey[i.key] = i, i.spec.state && this.fields.push(new us(i.key, i.spec.state, i));
    });
  }
}
class mi {
  constructor(e) {
    this.config = e;
  }
  get schema() {
    return this.config.schema;
  }
  get plugins() {
    return this.config.plugins;
  }
  apply(e) {
    return this.applyTransaction(e).state;
  }
  filterTransaction(e, t = -1) {
    for (let i = 0; i < this.config.plugins.length; i++) if (i != t) {
      let r = this.config.plugins[i];
      if (r.spec.filterTransaction && !r.spec.filterTransaction.call(r, e, this)) return !1;
    }
    return !0;
  }
  applyTransaction(e) {
    if (!this.filterTransaction(e)) return { state: this, transactions: [] };
    let t = [e], i = this.applyInner(e), r = null;
    for (; ; ) {
      let s = !1;
      for (let o = 0; o < this.config.plugins.length; o++) {
        let a = this.config.plugins[o];
        if (a.spec.appendTransaction) {
          let l = r ? r[o].n : 0, d = r ? r[o].state : this, u = l < t.length && a.spec.appendTransaction.call(a, l ? t.slice(l) : t, d, i);
          if (u && i.filterTransaction(u, o)) {
            if (u.setMeta("appendedTransaction", e), !r) {
              r = [];
              for (let f = 0; f < this.config.plugins.length; f++) r.push(f < o ? { state: i, n: t.length } : { state: this, n: 0 });
            }
            t.push(u), i = i.applyInner(u), s = !0;
          }
          r && (r[o] = { state: i, n: t.length });
        }
      }
      if (!s) return { state: i, transactions: t };
    }
  }
  applyInner(e) {
    if (!e.before.eq(this.doc)) throw new RangeError("Applying a mismatched transaction");
    let t = new mi(this.config), i = this.config.fields;
    for (let r = 0; r < i.length; r++) {
      let s = i[r];
      t[s.name] = s.apply(e, this[s.name], this, t);
    }
    return t;
  }
  get tr() {
    return new vp(this);
  }
  static create(e) {
    let t = new aa(e.doc ? e.doc.type.schema : e.schema, e.plugins), i = new mi(t);
    for (let r = 0; r < t.fields.length; r++) i[t.fields[r].name] = t.fields[r].init(e, i);
    return i;
  }
  reconfigure(e) {
    let t = new aa(this.schema, e.plugins), i = t.fields, r = new mi(t);
    for (let s = 0; s < i.length; s++) {
      let o = i[s].name;
      r[o] = this.hasOwnProperty(o) ? this[o] : i[s].init(e, r);
    }
    return r;
  }
  toJSON(e) {
    let t = { doc: this.doc.toJSON(), selection: this.selection.toJSON() };
    if (this.storedMarks && (t.storedMarks = this.storedMarks.map((i) => i.toJSON())), e && typeof e == "object") for (let i in e) {
      if (i == "doc" || i == "selection") throw new RangeError("The JSON fields `doc` and `selection` are reserved");
      let r = e[i], s = r.spec.state;
      s && s.toJSON && (t[i] = s.toJSON.call(r, this[r.key]));
    }
    return t;
  }
  static fromJSON(e, t, i) {
    if (!t) throw new RangeError("Invalid input for EditorState.fromJSON");
    if (!e.schema) throw new RangeError("Required config field 'schema' missing");
    let r = new aa(e.schema, e.plugins), s = new mi(r);
    return r.fields.forEach((o) => {
      if (o.name == "doc")
        s.doc = sr.fromJSON(e.schema, t.doc);
      else if (o.name == "selection")
        s.selection = Me.fromJSON(s.doc, t.selection);
      else if (o.name == "storedMarks")
        t.storedMarks && (s.storedMarks = t.storedMarks.map(e.schema.markFromJSON));
      else {
        if (i) for (let a in i) {
          let l = i[a], d = l.spec.state;
          if (l.key == o.name && d && d.fromJSON && Object.prototype.hasOwnProperty.call(t, a)) {
            s[o.name] = d.fromJSON.call(l, e, t[a], s);
            return;
          }
        }
        s[o.name] = o.init(e, s);
      }
    }), s;
  }
}
function jd(n, e, t) {
  for (let i in n) {
    let r = n[i];
    r instanceof Function ? r = r.bind(e) : i == "handleDOMEvents" && (r = jd(r, e, {})), t[i] = r;
  }
  return t;
}
class _n {
  constructor(e) {
    this.spec = e, this.props = {}, e.props && jd(e.props, this, this.props), this.key = e.key ? e.key.key : Wd("plugin");
  }
  getState(e) {
    return e[this.key];
  }
}
const la = /* @__PURE__ */ Object.create(null);
function Wd(n) {
  return n in la ? n + "$" + ++la[n] : (la[n] = 0, n + "$");
}
class Gn {
  constructor(e = "key") {
    this.key = Wd(e);
  }
  get(e) {
    return e.config.pluginsByKey[this.key];
  }
  getState(e) {
    return e[this.key];
  }
}
function yp(n, e = ["doc", "section", "column"]) {
  const t = n.selection.$from;
  for (let i = t.depth; i >= 0; i--) {
    const r = t.node(i);
    if (!e.includes(r.type.name)) continue;
    const s = t.index(i), o = r.maybeChild(s);
    let l = i === 0 ? 0 : t.start(i);
    for (let u = 0; u < s; u++) l += r.child(u).nodeSize;
    const d = (o == null ? void 0 : o.type.name) === "paragraph" && o.content.size === 0;
    return { parent: r, depth: i, index: s, from: d ? l : l + ((o == null ? void 0 : o.nodeSize) || 0), to: d ? l + o.nodeSize : l + ((o == null ? void 0 : o.nodeSize) || 0) };
  }
  return null;
}
function Ud(n, e, { containers: t = ["doc", "section", "column"], selectInside: i = !1 } = {}) {
  const r = yp(n, t);
  if (!r || !e.length) return null;
  const s = N.fromArray(e), o = r.parent.content.findIndex(r.from - (r.depth === 0 ? 0 : n.selection.$from.start(r.depth))).index, a = r.parent.content.findIndex(r.to - (r.depth === 0 ? 0 : n.selection.$from.start(r.depth))).index;
  if (!r.parent.canReplace(o, a, s)) return null;
  n.replaceWith(r.from, r.to, s);
  const l = i ? r.from + 1 : r.from + s.size - 1;
  return n.setSelection(de.near(n.doc.resolve(Math.min(n.doc.content.size, l)))), { from: r.from, to: r.from + s.size };
}
function f1(n, e) {
  var i;
  const t = n.selection;
  if (((i = t.node) == null ? void 0 : i.type.name) === e) return t.from;
  for (let r = t.$from.depth; r > 0; r--) if (t.$from.node(r).type.name === e) return t.$from.before(r);
  return null;
}
var ac = Object.defineProperty, kp = (n, e) => {
  let t = {};
  for (var i in n) ac(t, i, { get: n[i], enumerable: !0 });
  return ac(t, Symbol.toStringTag, { value: "Module" }), t;
};
const qd = (n, e) => n.selection.empty ? !1 : (e && e(n.tr.deleteSelection().scrollIntoView()), !0);
function Kd(n, e) {
  let { $cursor: t } = n.selection;
  return !t || (e ? !e.endOfTextblock("backward", n) : t.parentOffset > 0) ? null : t;
}
const Hd = (n, e, t) => {
  let i = Kd(n, t);
  if (!i) return !1;
  let r = Ga(i);
  if (!r) {
    let o = i.blockRange(), a = o && jr(o);
    return a == null ? !1 : (e && e(n.tr.lift(o, a).scrollIntoView()), !0);
  }
  let s = r.nodeBefore;
  if (tu(n, r, e, -1)) return !0;
  if (i.parent.content.size == 0 && (Br(s, "end") || re.isSelectable(s)))
    for (let o = i.depth; ; o--) {
      let a = Io(n.doc, i.before(o), i.after(o), U.empty);
      if (a && a.slice.size < a.to - a.from) {
        if (e) {
          let l = n.tr.step(a);
          l.setSelection(Br(s, "end") ? Me.findFrom(l.doc.resolve(l.mapping.map(r.pos, -1)), -1) : re.create(l.doc, r.pos - s.nodeSize)), e(l.scrollIntoView());
        }
        return !0;
      }
      if (o == 1 || i.node(o - 1).childCount > 1) break;
    }
  return s.isAtom && r.depth == i.depth - 1 ? (e && e(n.tr.delete(r.pos - s.nodeSize, r.pos).scrollIntoView()), !0) : !1;
}, wp = (n, e, t) => {
  let i = Kd(n, t);
  if (!i) return !1;
  let r = Ga(i);
  return r ? Jd(n, r, e) : !1;
}, xp = (n, e, t) => {
  let i = Yd(n, t);
  if (!i) return !1;
  let r = Ya(i);
  return r ? Jd(n, r, e) : !1;
};
function Jd(n, e, t) {
  let i = e.nodeBefore, r = i, s = e.pos - 1;
  for (; !r.isTextblock; s--) {
    if (r.type.spec.isolating) return !1;
    let u = r.lastChild;
    if (!u) return !1;
    r = u;
  }
  let o = e.nodeAfter, a = o, l = e.pos + 1;
  for (; !a.isTextblock; l++) {
    if (a.type.spec.isolating) return !1;
    let u = a.firstChild;
    if (!u) return !1;
    a = u;
  }
  let d = Io(n.doc, s, l, U.empty);
  if (!d || d.from != s || d instanceof yt && d.slice.size >= l - s) return !1;
  if (t) {
    let u = n.tr.step(d);
    u.setSelection(de.create(u.doc, s)), t(u.scrollIntoView());
  }
  return !0;
}
function Br(n, e, t = !1) {
  for (let i = n; i; i = e == "start" ? i.firstChild : i.lastChild) {
    if (i.isTextblock) return !0;
    if (t && i.childCount != 1) return !1;
  }
  return !1;
}
const Gd = (n, e, t) => {
  let { $head: i, empty: r } = n.selection, s = i;
  if (!r) return !1;
  if (i.parent.isTextblock) {
    if (t ? !t.endOfTextblock("backward", n) : i.parentOffset > 0) return !1;
    s = Ga(i);
  }
  let o = s && s.nodeBefore;
  return !o || !re.isSelectable(o) ? !1 : (e && e(n.tr.setSelection(re.create(n.doc, s.pos - o.nodeSize)).scrollIntoView()), !0);
};
function Ga(n) {
  if (!n.parent.type.spec.isolating) for (let e = n.depth - 1; e >= 0; e--) {
    if (n.index(e) > 0) return n.doc.resolve(n.before(e + 1));
    if (n.node(e).type.spec.isolating) break;
  }
  return null;
}
function Yd(n, e) {
  let { $cursor: t } = n.selection;
  return !t || (e ? !e.endOfTextblock("forward", n) : t.parentOffset < t.parent.content.size) ? null : t;
}
const Xd = (n, e, t) => {
  let i = Yd(n, t);
  if (!i) return !1;
  let r = Ya(i);
  if (!r) return !1;
  let s = r.nodeAfter;
  if (tu(n, r, e, 1)) return !0;
  if (i.parent.content.size == 0 && (Br(s, "start") || re.isSelectable(s))) {
    let o = Io(n.doc, i.before(), i.after(), U.empty);
    if (o && o.slice.size < o.to - o.from) {
      if (e) {
        let a = n.tr.step(o);
        a.setSelection(Br(s, "start") ? Me.findFrom(a.doc.resolve(a.mapping.map(r.pos)), 1) : re.create(a.doc, a.mapping.map(r.pos))), e(a.scrollIntoView());
      }
      return !0;
    }
  }
  return s.isAtom && r.depth == i.depth - 1 ? (e && e(n.tr.delete(r.pos, r.pos + s.nodeSize).scrollIntoView()), !0) : !1;
}, Qd = (n, e, t) => {
  let { $head: i, empty: r } = n.selection, s = i;
  if (!r) return !1;
  if (i.parent.isTextblock) {
    if (t ? !t.endOfTextblock("forward", n) : i.parentOffset < i.parent.content.size) return !1;
    s = Ya(i);
  }
  let o = s && s.nodeAfter;
  return !o || !re.isSelectable(o) ? !1 : (e && e(n.tr.setSelection(re.create(n.doc, s.pos)).scrollIntoView()), !0);
};
function Ya(n) {
  if (!n.parent.type.spec.isolating) for (let e = n.depth - 1; e >= 0; e--) {
    let t = n.node(e);
    if (n.index(e) + 1 < t.childCount) return n.doc.resolve(n.after(e + 1));
    if (t.type.spec.isolating) break;
  }
  return null;
}
const Sp = (n, e) => {
  let t = n.selection, i = t instanceof re, r;
  if (i) {
    if (t.node.isTextblock || !Wi(n.doc, t.from)) return !1;
    r = t.from;
  } else if (r = _o(n.doc, t.from, -1), r == null) return !1;
  if (e) {
    let s = n.tr.join(r);
    i && s.setSelection(re.create(s.doc, r - n.doc.resolve(r).nodeBefore.nodeSize)), e(s.scrollIntoView());
  }
  return !0;
}, Cp = (n, e) => {
  let t = n.selection, i;
  if (t instanceof re) {
    if (t.node.isTextblock || !Wi(n.doc, t.to)) return !1;
    i = t.to;
  } else if (i = _o(n.doc, t.to, 1), i == null) return !1;
  return e && e(n.tr.join(i).scrollIntoView()), !0;
}, Mp = (n, e) => {
  let { $from: t, $to: i } = n.selection, r = t.blockRange(i), s = r && jr(r);
  return s == null ? !1 : (e && e(n.tr.lift(r, s).scrollIntoView()), !0);
}, Zd = (n, e) => {
  let { $head: t, $anchor: i } = n.selection;
  return !t.parent.type.spec.code || !t.sameParent(i) ? !1 : (e && e(n.tr.insertText(`
`).scrollIntoView()), !0);
};
function Xa(n) {
  for (let e = 0; e < n.edgeCount; e++) {
    let { type: t } = n.edge(e);
    if (t.isTextblock && !t.hasRequiredAttrs()) return t;
  }
  return null;
}
const Ep = (n, e) => {
  let { $head: t, $anchor: i } = n.selection;
  if (!t.parent.type.spec.code || !t.sameParent(i)) return !1;
  let r = t.node(-1), s = t.indexAfter(-1), o = Xa(r.contentMatchAt(s));
  if (!o || !r.canReplaceWith(s, s, o)) return !1;
  if (e) {
    let a = t.after(), l = n.tr.replaceWith(a, a, o.createAndFill());
    l.setSelection(Me.near(l.doc.resolve(a), 1)), e(l.scrollIntoView());
  }
  return !0;
}, $d = (n, e) => {
  let t = n.selection, { $from: i, $to: r } = t;
  if (t instanceof An || i.parent.inlineContent || r.parent.inlineContent) return !1;
  let s = Xa(r.parent.contentMatchAt(r.indexAfter()));
  if (!s || !s.isTextblock) return !1;
  if (e) {
    let o = (!i.parentOffset && r.index() < r.parent.childCount ? i : r).pos, a = n.tr.insert(o, s.createAndFill());
    a.setSelection(de.create(a.doc, o + 1)), e(a.scrollIntoView());
  }
  return !0;
}, eu = (n, e) => {
  let { $cursor: t } = n.selection;
  if (!t || t.parent.content.size) return !1;
  if (t.depth > 1 && t.after() != t.end(-1)) {
    let s = t.before();
    if (bi(n.doc, s))
      return e && e(n.tr.split(s).scrollIntoView()), !0;
  }
  let i = t.blockRange(), r = i && jr(i);
  return r == null ? !1 : (e && e(n.tr.lift(i, r).scrollIntoView()), !0);
};
function Tp(n) {
  return (e, t) => {
    if (e.selection instanceof re && e.selection.node.isBlock) {
      let { $from: p } = e.selection;
      return !p.parentOffset || !bi(e.doc, p.pos) ? !1 : (t && t(e.tr.split(p.pos).scrollIntoView()), !0);
    }
    if (!e.selection.$from.depth) return !1;
    let i = e.tr;
    !e.selection.empty && (e.selection instanceof de || e.selection instanceof An) && i.deleteSelection();
    let { $from: r } = i.selection, s = i.steps.length, o = [], a, l, d = !1, u = !1;
    for (let p = r.depth; ; p--)
      if (r.node(p).isBlock) {
        d = r.end(p) == r.pos + (r.depth - p), u = r.start(p) == r.pos - (r.depth - p), l = Xa(r.node(p - 1).contentMatchAt(r.indexAfter(p - 1))), o.unshift(d && l ? { type: l } : null), a = p;
        break;
      } else {
        if (p == 1) return !1;
        o.unshift(null);
      }
    let f = r.pos, h = bi(i.doc, f, o.length, o);
    if (h || (o[0] = l ? { type: l } : null, h = bi(i.doc, f, o.length, o)), !h) return !1;
    if (i.split(f, o.length, o), !d && u && r.node(a).type != l) {
      let p = i.mapping.slice(s), m = p.map(r.before(a)), b = i.doc.resolve(m);
      l && r.node(a - 1).canReplaceWith(b.index(), b.index() + 1, l) && i.setNodeMarkup(p.map(r.before(a)), l);
    }
    return t && t(i.scrollIntoView()), !0;
  };
}
const Np = Tp(), Op = (n, e) => {
  let { $from: t, to: i } = n.selection, r, s = t.sharedDepth(i);
  return s == 0 ? !1 : (r = t.before(s), e && e(n.tr.setSelection(re.create(n.doc, r))), !0);
};
function Ap(n, e, t) {
  let i = e.nodeBefore, r = e.nodeAfter, s = e.index();
  return !i || !r || !i.type.compatibleContent(r.type) ? !1 : !i.content.size && e.parent.canReplace(s - 1, s) ? (t && t(n.tr.delete(e.pos - i.nodeSize, e.pos).scrollIntoView()), !0) : !e.parent.canReplace(s, s + 1) || !(r.isTextblock || Wi(n.doc, e.pos)) ? !1 : (t && t(n.tr.join(e.pos).scrollIntoView()), !0);
}
function tu(n, e, t, i) {
  let r = e.nodeBefore, s = e.nodeAfter, o, a, l = r.type.spec.isolating || s.type.spec.isolating;
  if (!l && Ap(n, e, t)) return !0;
  let d = !l && e.parent.canReplace(e.index(), e.index() + 1);
  if (d && (o = (a = r.contentMatchAt(r.childCount)).findWrapping(s.type)) && a.matchType(o[0] || s.type).validEnd) {
    if (t) {
      let p = e.pos + s.nodeSize, m = N.empty;
      for (let x = o.length - 1; x >= 0; x--) m = N.from(o[x].create(null, m));
      m = N.from(r.copy(m));
      let b = n.tr.step(new Ft(e.pos - 1, p, e.pos, p, new U(m, 1, 0), o.length, !0)), k = b.doc.resolve(p + 2 * o.length);
      k.nodeAfter && k.nodeAfter.type == r.type && Wi(b.doc, k.pos) && b.join(k.pos), t(b.scrollIntoView());
    }
    return !0;
  }
  let u = s.type.spec.isolating || i > 0 && l ? null : Me.findFrom(e, 1), f = u && u.$from.blockRange(u.$to), h = f && jr(f);
  if (h != null && h >= e.depth)
    return t && t(n.tr.lift(f, h).scrollIntoView()), !0;
  if (d && Br(s, "start", !0) && Br(r, "end")) {
    let p = r, m = [];
    for (; m.push(p), !p.isTextblock; )
      p = p.lastChild;
    let b = s, k = 1;
    for (; !b.isTextblock; b = b.firstChild) k++;
    if (p.canReplace(p.childCount, p.childCount, b.content)) {
      if (t) {
        let x = N.empty;
        for (let B = m.length - 1; B >= 0; B--) x = N.from(m[B].copy(x));
        let z = n.tr.step(new Ft(e.pos - m.length, e.pos + s.nodeSize, e.pos + k, e.pos + s.nodeSize - k, new U(x, m.length, 0), 0, !0));
        t(z.scrollIntoView());
      }
      return !0;
    }
  }
  return !1;
}
function nu(n) {
  return function(e, t) {
    let i = e.selection, r = n < 0 ? i.$from : i.$to, s = r.depth;
    for (; r.node(s).isInline; ) {
      if (!s) return !1;
      s--;
    }
    return r.node(s).isTextblock ? (t && t(e.tr.setSelection(de.create(e.doc, n < 0 ? r.start(s) : r.end(s)))), !0) : !1;
  };
}
const Dp = nu(-1), _p = nu(1);
function Ip(n, e = null) {
  return function(t, i) {
    let { $from: r, $to: s } = t.selection, o = r.blockRange(s), a = o && Ha(o, n, e);
    return a ? (i && i(t.tr.wrap(o, a).scrollIntoView()), !0) : !1;
  };
}
function lc(n, e = null) {
  return function(t, i) {
    let r = !1;
    for (let s = 0; s < t.selection.ranges.length && !r; s++) {
      let { $from: { pos: o }, $to: { pos: a } } = t.selection.ranges[s];
      t.doc.nodesBetween(o, a, (l, d) => {
        if (r) return !1;
        if (!(!l.isTextblock || l.hasMarkup(n, e)))
          if (l.type == n)
            r = !0;
          else {
            let u = t.doc.resolve(d), f = u.index();
            r = u.parent.canReplaceWith(f, f + 1, n);
          }
      });
    }
    if (!r) return !1;
    if (i) {
      let s = t.tr;
      for (let o = 0; o < t.selection.ranges.length; o++) {
        let { $from: { pos: a }, $to: { pos: l } } = t.selection.ranges[o];
        s.setBlockType(a, l, n, e);
      }
      i(s.scrollIntoView());
    }
    return !0;
  };
}
function Qa(...n) {
  return function(e, t, i) {
    for (let r = 0; r < n.length; r++) if (n[r](e, t, i)) return !0;
    return !1;
  };
}
Qa(qd, Hd, Gd);
Qa(qd, Xd, Qd);
Qa(Zd, $d, eu, Np);
typeof navigator < "u" ? /Mac|iP(hone|[oa]d)/.test(navigator.platform) : typeof os < "u" && os.platform && os.platform() == "darwin";
function Rp(n, e = null) {
  return function(t, i) {
    let { $from: r, $to: s } = t.selection, o = r.blockRange(s);
    if (!o) return !1;
    let a = i ? t.tr : null;
    return Pp(a, o, n, e) ? (i && i(a.scrollIntoView()), !0) : !1;
  };
}
function Pp(n, e, t, i = null) {
  let r = !1, s = e, o = e.$from.doc;
  if (e.depth >= 2 && e.$from.node(e.depth - 1).type.compatibleContent(t) && e.startIndex == 0) {
    if (e.$from.index(e.depth - 1) == 0) return !1;
    let l = o.resolve(e.start - 2);
    s = new vo(l, l, e.depth), e.endIndex < e.parent.childCount && (e = new vo(e.$from, o.resolve(e.$to.end(e.depth)), e.depth)), r = !0;
  }
  let a = Ha(s, t, i, e);
  return a ? (n && Bp(n, e, a, r, t), !0) : !1;
}
function Bp(n, e, t, i, r) {
  let s = N.empty;
  for (let u = t.length - 1; u >= 0; u--) s = N.from(t[u].type.create(t[u].attrs, s));
  n.step(new Ft(e.start - (i ? 2 : 0), e.end, e.start, e.end, new U(s, 0, 0), t.length, !0));
  let o = 0;
  for (let u = 0; u < t.length; u++) t[u].type == r && (o = u + 1);
  let a = t.length - o, l = e.start + t.length - (i ? 2 : 0), d = e.parent;
  for (let u = e.startIndex, f = e.endIndex, h = !0; u < f; u++, h = !1)
    !h && a && bi(n.doc, l, a) && (n.split(l, a), l += 2 * a), l += d.child(u).nodeSize;
  return n;
}
function ko(n, e) {
  return n instanceof xa ? e == n : n.indexOf(e) > -1;
}
function zp(n) {
  return function(e, t) {
    let { $from: i, $to: r } = e.selection, s = i.blockRange(r, (o) => o.childCount > 0 && ko(n, o.firstChild.type));
    return s ? t ? ko(n, i.node(s.depth - 1).type) ? Lp(e, t, s) : Fp(e, t, s) : !0 : !1;
  };
}
function Lp(n, e, t) {
  let i = n.tr, r = t.end, s = t.$to.end(t.depth), o = t.parent.child(t.endIndex - 1).type;
  r < s && (i.step(new Ft(r - 1, s, r, s, new U(N.from(o.create(null, t.parent.copy())), 1, 0), 1, !0)), t = new vo(i.doc.resolve(t.$from.pos), i.doc.resolve(s), t.depth));
  const a = jr(t);
  if (a == null) return !1;
  i.lift(t, a);
  let l = i.doc.resolve(i.mapping.map(r, -1) - 1);
  return Wi(i.doc, l.pos) && l.nodeBefore.type == l.nodeAfter.type && i.join(l.pos), e(i.scrollIntoView()), !0;
}
function Fp(n, e, t) {
  let i = n.tr, r = t.parent;
  for (let p = t.end, m = t.endIndex - 1, b = t.startIndex; m > b; m--)
    p -= r.child(m).nodeSize, i.delete(p - 1, p + 1);
  let s = i.doc.resolve(t.start), o = s.nodeAfter;
  if (i.mapping.map(t.end) != t.start + s.nodeAfter.nodeSize) return !1;
  let a = t.startIndex == 0, l = t.endIndex == r.childCount, d = s.node(-1), u = s.index(-1);
  if (!d.canReplace(u + (a ? 0 : 1), u + 1, o.content.append(l ? N.empty : N.from(r)))) return !1;
  let f = s.pos, h = f + o.nodeSize;
  return i.step(new Ft(f - (a ? 1 : 0), h + (l ? 1 : 0), f + 1, h - 1, new U((a ? N.empty : N.from(r.copy(N.empty))).append(l ? N.empty : N.from(r.copy(N.empty))), a ? 0 : 1, l ? 0 : 1), a ? 0 : 1)), e(i.scrollIntoView()), !0;
}
function Vp(n) {
  return function(e, t) {
    let { $from: i, $to: r } = e.selection, s = i.blockRange(r, (d) => d.childCount > 0 && ko(n, d.firstChild.type));
    if (!s) return !1;
    let o = s.startIndex;
    if (o == 0) return !1;
    let a = s.parent, l = a.child(o - 1);
    if (!ko(n, l.type)) return !1;
    if (t) {
      let d = l.lastChild && l.lastChild.type == a.type, u = N.from(d ? l.lastChild.lastChild.type.create() : null), f = new U(N.from(l.type.create(null, N.from(a.type.create(null, u)))), d ? 3 : 1, 0), h = s.start, p = s.end;
      t(e.tr.step(new Ft(h - (d ? 3 : 1), p, h, p, f, 1, !0)).scrollIntoView());
    }
    return !0;
  };
}
const Xt = function(n) {
  for (var e = 0; ; e++)
    if (n = n.previousSibling, !n) return e;
}, zr = function(n) {
  let e = n.assignedSlot || n.parentNode;
  return e && e.nodeType == 11 ? e.host : e;
};
let Ea = null;
const hi = function(n, e, t) {
  let i = Ea || (Ea = document.createRange());
  return i.setEnd(n, t ?? n.nodeValue.length), i.setStart(n, e || 0), i;
}, jp = function() {
  Ea = null;
}, ur = function(n, e, t, i) {
  return t && (cc(n, e, t, i, -1) || cc(n, e, t, i, 1));
}, Wp = /^(img|br|input|textarea|hr)$/i;
function cc(n, e, t, i, r) {
  for (var s; ; ) {
    if (n == t && e == i) return !0;
    if (e == (r < 0 ? 0 : ln(n))) {
      let o = n.parentNode;
      if (!o || !ne(o) || _s(n) || Wp.test(n.nodeName) || n.contentEditable == "false") return !1;
      e = Xt(n) + (r < 0 ? 0 : 1), n = o;
    } else if (ne(n)) {
      let o = n.childNodes[e + (r < 0 ? -1 : 0)];
      if (ne(o) && o.contentEditable == "false")
        if (!((s = o.pmViewDesc) === null || s === void 0) && s.ignoreForSelection) e += r;
        else return !1;
      else
        n = o, e = r < 0 ? ln(n) : 0;
    } else
      return !1;
  }
}
function ln(n) {
  return n.nodeType == 3 ? n.nodeValue.length : n.childNodes.length;
}
function ne(n) {
  return n.nodeType == 1;
}
function Ot(n) {
  return n.nodeType == 3;
}
function fr(n, e) {
  return e ? n.contains(ne(e) ? e : e.parentNode) : !1;
}
function Up(n, e) {
  for (; ; ) {
    if (Ot(n) && e) return n;
    if (ne(n) && e > 0) {
      if (n.contentEditable == "false") return null;
      n = n.childNodes[e - 1], e = ln(n);
    } else if (n.parentNode && !_s(n))
      e = Xt(n), n = n.parentNode;
    else
      return null;
  }
}
function qp(n, e) {
  for (; ; ) {
    if (Ot(n) && e < n.nodeValue.length) return n;
    if (ne(n) && e < n.childNodes.length) {
      if (n.contentEditable == "false") return null;
      n = n.childNodes[e], e = 0;
    } else if (n.parentNode && !_s(n))
      e = Xt(n) + 1, n = n.parentNode;
    else
      return null;
  }
}
function Kp(n, e, t) {
  for (let i = e == 0, r = e == ln(n); i || r; ) {
    if (n == t) return !0;
    let s = Xt(n);
    if (n = n.parentNode, !n) return !1;
    i = i && s == 0, r = r && s == ln(n);
  }
}
function _s(n) {
  let e;
  for (let t = n; t && !(e = t.pmViewDesc); t = t.parentNode) ;
  return e && e.node && e.node.isBlock && (e.dom == n || e.contentDOM == n);
}
const Po = function(n) {
  return n.focusNode && ur(n.focusNode, n.focusOffset, n.anchorNode, n.anchorOffset);
};
function Hp(n, e) {
  let t = document.createEvent("Event");
  return t.initEvent("keydown", !0, !0), t.keyCode = n, t.key = t.code = e, t;
}
function Jp(n) {
  let e = n.activeElement;
  for (; e && e.shadowRoot; ) e = e.shadowRoot.activeElement;
  return e;
}
function Gp(n, e, t) {
  if (n.caretPositionFromPoint)
    try {
      let i = n.caretPositionFromPoint(e, t);
      if (i) return { node: i.offsetNode, offset: Math.min(ln(i.offsetNode), i.offset) };
    } catch {
    }
  if (n.caretRangeFromPoint) {
    let i = n.caretRangeFromPoint(e, t);
    if (i) return { node: i.startContainer, offset: Math.min(ln(i.startContainer), i.startOffset) };
  }
}
const ri = typeof navigator < "u" ? navigator : null, dc = typeof document < "u" ? document : null, Ui = ri && ri.userAgent || "", Ta = /Edge\/(\d+)/.exec(Ui), iu = /MSIE \d/.exec(Ui), Na = /Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(Ui), xn = !!(iu || Na || Ta), Pi = iu ? document.documentMode : Na ? +Na[1] : Ta ? +Ta[1] : 0, Dn = !xn && /gecko\/(\d+)/i.test(Ui);
Dn && +(/Firefox\/(\d+)/.exec(Ui) || [0, 0])[1];
const Oa = !xn && /Chrome\/(\d+)/.exec(Ui), Zt = !!Oa, ru = Oa ? +Oa[1] : 0, cn = !xn && !!ri && /Apple Computer/.test(ri.vendor), Lr = cn && (/Mobile\/\w+/.test(Ui) || !!ri && ri.maxTouchPoints > 2), Bn = Lr || (ri ? /Mac/.test(ri.platform) : !1), su = ri ? /Win/.test(ri.platform) : !1, gi = /Android \d/.test(Ui), Bo = !!dc && "webkitFontSmoothing" in dc.documentElement.style, Yp = Bo ? +(/\bAppleWebKit\/(\d+)/.exec(navigator.userAgent) || [0, 0])[1] : 0;
function Xp(n) {
  let e = n.defaultView && n.defaultView.visualViewport;
  return e ? { left: 0, right: e.width, top: 0, bottom: e.height } : { left: 0, right: n.documentElement.clientWidth, top: 0, bottom: n.documentElement.clientHeight };
}
function fi(n, e) {
  return typeof n == "number" ? n : n[e];
}
function Qp(n) {
  let e = n.getBoundingClientRect(), t = e.width / n.offsetWidth || 1, i = e.height / n.offsetHeight || 1;
  return { left: e.left, right: e.left + n.clientWidth * t, top: e.top, bottom: e.top + n.clientHeight * i };
}
function uc(n, e, t) {
  if (!Aa(e) && e.left == 0) return;
  let i = n.someProp("scrollThreshold") || 0, r = n.someProp("scrollMargin") || 5, s = n.dom.ownerDocument;
  for (let o = t || n.dom; o; ) {
    if (!ne(o)) {
      o = zr(o);
      continue;
    }
    let a = o == s.body, l = a ? Xp(s) : Qp(o), d = 0, u = 0;
    if (e.top < l.top + fi(i, "top") ? u = -(l.top - e.top + fi(r, "top")) : e.bottom > l.bottom - fi(i, "bottom") && (u = e.bottom - e.top > l.bottom - l.top ? e.top + fi(r, "top") - l.top : e.bottom - l.bottom + fi(r, "bottom")), e.left < l.left + fi(i, "left") ? d = -(l.left - e.left + fi(r, "left")) : e.right > l.right - fi(i, "right") && (d = e.right - l.right + fi(r, "right")), d || u)
      if (a)
        s.defaultView.scrollBy(d, u);
      else {
        let h = o.scrollLeft, p = o.scrollTop;
        u && (o.scrollTop += u), d && (o.scrollLeft += d);
        let m = o.scrollLeft - h, b = o.scrollTop - p;
        e = { left: e.left - m, top: e.top - b, right: e.right - m, bottom: e.bottom - b };
      }
    let f = a ? "fixed" : getComputedStyle(o).position;
    if (/^(fixed|sticky)$/.test(f)) break;
    o = f == "absolute" ? o.offsetParent : zr(o);
  }
}
function Zp(n) {
  let e = n.dom.getBoundingClientRect(), t = Math.max(0, e.top), i, r;
  for (let s = (e.left + e.right) / 2, o = t + 1; o < Math.min(innerHeight, e.bottom); o += 5) {
    let a = n.root.elementFromPoint(s, o);
    if (!a || a == n.dom || !n.dom.contains(a)) continue;
    let l = a.getBoundingClientRect();
    if (l.top >= t - 20) {
      i = a, r = l.top;
      break;
    }
  }
  return { refDOM: i, refTop: r, stack: ou(n.dom) };
}
function ou(n) {
  let e = [], t = n.ownerDocument;
  for (let i = n; i && (e.push({ dom: i, top: i.scrollTop, left: i.scrollLeft }), n != t); i = zr(i))
    ;
  return e;
}
function $p({ refDOM: n, refTop: e, stack: t }) {
  let i = n ? n.getBoundingClientRect().top : 0;
  au(t, i == 0 ? 0 : i - e);
}
function au(n, e) {
  for (let t = 0; t < n.length; t++) {
    let { dom: i, top: r, left: s } = n[t];
    i.scrollTop != r + e && (i.scrollTop = r + e), i.scrollLeft != s && (i.scrollLeft = s);
  }
}
let Mr = null;
function em(n) {
  if (n.setActive) return n.setActive();
  if (Mr) return n.focus(Mr);
  let e = ou(n);
  n.focus(Mr == null ? { get preventScroll() {
    return Mr = { preventScroll: !0 }, !0;
  } } : void 0), Mr || (Mr = !1, au(e, 0));
}
function lu(n, e) {
  let t, i = 2e8, r, s = 0, o = e.top, a = e.top, l, d;
  for (let u = n.firstChild, f = 0; u; u = u.nextSibling, f++) {
    let h;
    if (ne(u)) h = u.getClientRects();
    else if (Ot(u)) h = hi(u).getClientRects();
    else continue;
    for (let p = 0; p < h.length; p++) {
      let m = h[p];
      if (m.top <= o && m.bottom >= a) {
        o = Math.max(m.bottom, o), a = Math.min(m.top, a);
        let b = m.left > e.left ? m.left - e.left : m.right < e.left ? e.left - m.right : 0;
        if (b < i) {
          t = u, i = b, r = b && Ot(t) ? { left: m.right < e.left ? m.right : m.left, top: e.top } : e, ne(u) && b && (s = f + (e.left >= (m.left + m.right) / 2 ? 1 : 0));
          continue;
        }
      } else m.top > e.top && !l && m.left <= e.left && m.right >= e.left && (l = u, d = { left: Math.max(m.left, Math.min(m.right, e.left)), top: m.top });
      !t && (e.left >= m.right && e.top >= m.top || e.left >= m.left && e.top >= m.bottom) && (s = f + 1);
    }
  }
  return !t && l && (t = l, r = d, i = 0), t && Ot(t) ? tm(t, r) : !t || i ? { node: n, offset: s } : lu(t, r);
}
function tm(n, e) {
  let t = n.nodeValue.length, i = document.createRange(), r;
  for (let s = 0; s < t; s++) {
    i.setEnd(n, s + 1), i.setStart(n, s);
    let o = Ti(i, 1);
    if (o.top != o.bottom && Za(e, o)) {
      r = { node: n, offset: s + (e.left >= (o.left + o.right) / 2 ? 1 : 0) };
      break;
    }
  }
  return i.detach(), r || { node: n, offset: 0 };
}
function Za(n, e) {
  return n.left >= e.left - 1 && n.left <= e.right + 1 && n.top >= e.top - 1 && n.top <= e.bottom + 1;
}
function nm(n, e) {
  let t = n.parentNode;
  return t && /^li$/i.test(t.nodeName) && e.left < n.getBoundingClientRect().left ? t : n;
}
function im(n, e, t) {
  let { node: i, offset: r } = lu(e, t), s = -1;
  if (ne(i) && !i.firstChild) {
    let o = i.getBoundingClientRect();
    s = o.left != o.right && t.left > (o.left + o.right) / 2 ? 1 : -1;
  }
  return n.docView.posFromDOM(i, r, s);
}
function rm(n, e, t, i) {
  let r = -1;
  for (let s = e, o = !1; s != n.dom; ) {
    let a = n.docView.nearestDesc(s, !0), l;
    if (!a) return null;
    if (ne(a.dom) && (a.node.isBlock && a.parent || !a.contentDOM) && ((l = a.dom.getBoundingClientRect()).width || l.height) && (a.node.isBlock && a.parent && !/^T(R|BODY|HEAD|FOOT)$/.test(a.dom.nodeName) && (!o && l.left > i.left || l.top > i.top ? r = a.posBefore : (!o && l.right < i.left || l.bottom < i.top) && (r = a.posAfter), o = !0), !a.contentDOM && r < 0 && !a.node.isText))
      return (a.node.isBlock ? i.top < (l.top + l.bottom) / 2 : i.left < (l.left + l.right) / 2) ? a.posBefore : a.posAfter;
    s = a.dom.parentNode;
  }
  return r > -1 ? r : n.docView.posFromDOM(e, t, -1);
}
function cu(n, e, t) {
  let i = n.childNodes.length;
  if (i && t.top < t.bottom)
    for (let r = Math.max(0, Math.min(i - 1, Math.floor(i * (e.top - t.top) / (t.bottom - t.top)) - 2)), s = r; ; ) {
      let o = n.childNodes[s];
      if (ne(o)) {
        let a = o.getClientRects();
        for (let l = 0; l < a.length; l++) {
          let d = a[l];
          if (Za(e, d)) return cu(o, e, d);
        }
      }
      if ((s = (s + 1) % i) == r) break;
    }
  return n;
}
function sm(n, e) {
  let t = n.dom.ownerDocument, i, r = 0, s = Gp(t, e.left, e.top);
  s && ({ node: i, offset: r } = s);
  let o = (n.root.elementFromPoint ? n.root : t).elementFromPoint(e.left, e.top), a;
  if (!o || !n.dom.contains(o)) {
    let d = n.dom.getBoundingClientRect();
    if (!Za(e, d) || (o = cu(n.dom, e, d), !o)) return null;
  }
  if (cn)
    for (let d = o; i && d; d = zr(d)) d.draggable && (i = void 0);
  if (o = nm(o, e), i) {
    if (Dn && ne(i) && (r = Math.min(r, i.childNodes.length), r < i.childNodes.length)) {
      let u = i.childNodes[r], f;
      u.nodeName == "IMG" && (f = u.getBoundingClientRect()).right <= e.left && f.bottom > e.top && r++;
    }
    let d;
    Bo && r && ne(i) && ne(d = i.childNodes[r - 1]) && d.contentEditable == "false" && d.getBoundingClientRect().top >= e.top && r--, i == n.dom && r == i.childNodes.length - 1 && ne(i.lastChild) && e.top > i.lastChild.getBoundingClientRect().bottom ? a = n.state.doc.content.size : (r == 0 || !ne(i) || i.childNodes[r - 1].nodeName != "BR") && (a = rm(n, i, r, e));
  }
  a == null && (a = im(n, o, e));
  let l = n.docView.nearestDesc(o, !0);
  return { pos: a, inside: l ? l.posAtStart - l.border : -1 };
}
function Aa(n) {
  return n.top < n.bottom || n.left < n.right;
}
function Ti(n, e) {
  let t = n.getClientRects();
  if (t.length) {
    let i = t[e < 0 ? 0 : t.length - 1];
    if (Aa(i)) return i;
  }
  return Array.prototype.find.call(t, Aa) || n.getBoundingClientRect();
}
const om = /[\u0590-\u05f4\u0600-\u06ff\u0700-\u08ac]/;
function du(n, e, t) {
  let { node: i, offset: r, atom: s } = n.docView.domFromPos(e, t < 0 ? -1 : 1), o = Bo || Dn;
  if (Ot(i))
    if (o && (om.test(i.nodeValue) || (t < 0 ? !r : r == i.nodeValue.length))) {
      let l = Ti(hi(i, r, r), t);
      if (Dn && r && /\s/.test(i.nodeValue[r - 1]) && r < i.nodeValue.length) {
        let d = Ti(hi(i, r - 1, r - 1), -1);
        if (d.top == l.top) {
          let u = Ti(hi(i, r, r + 1), -1);
          if (u.top != l.top) return is(u, u.left < d.left);
        }
      }
      return l;
    } else {
      let l = r, d = r, u = t < 0 ? 1 : -1;
      return t < 0 && !r ? (d++, u = -1) : t >= 0 && r == i.nodeValue.length ? (l--, u = 1) : t < 0 ? l-- : d++, is(Ti(hi(i, l, d), u), u < 0);
    }
  if (!n.state.doc.resolve(e - (s || 0)).parent.inlineContent) {
    if (s == null && r && (t < 0 || r == ln(i))) {
      let l = i.childNodes[r - 1];
      if (ne(l)) return ca(l.getBoundingClientRect(), !1);
    }
    if (s == null && r < ln(i)) {
      let l = i.childNodes[r];
      if (ne(l)) return ca(l.getBoundingClientRect(), !0);
    }
    return ca(i.getBoundingClientRect(), t >= 0);
  }
  if (s == null && r && (t < 0 || r == ln(i))) {
    let l = i.childNodes[r - 1], d = Ot(l) ? hi(l, ln(l) - (o ? 0 : 1)) : ne(l) && (l.nodeName != "BR" || !l.nextSibling) ? l : null;
    if (d) return is(Ti(d, 1), !1);
  }
  if (s == null && r < ln(i)) {
    let l = i.childNodes[r];
    for (; l.pmViewDesc && l.pmViewDesc.ignoreForCoords; ) l = l.nextSibling;
    let d = l ? Ot(l) ? hi(l, 0, o ? 0 : 1) : ne(l) ? l : null : null;
    if (d) return is(Ti(d, -1), !0);
  }
  return is(Ti(Ot(i) ? hi(i) : i, -t), t >= 0);
}
function is(n, e) {
  if (n.width == 0) return n;
  let t = e ? n.left : n.right;
  return { top: n.top, bottom: n.bottom, left: t, right: t };
}
function ca(n, e) {
  if (n.height == 0) return n;
  let t = e ? n.top : n.bottom;
  return { top: t, bottom: t, left: n.left, right: n.right };
}
function uu(n, e, t) {
  let i = n.state, r = n.root.activeElement;
  i != e && n.updateState(e), r != n.dom && n.focus();
  try {
    return t();
  } finally {
    i != e && n.updateState(i), r != n.dom && r && r.focus();
  }
}
function am(n, e, t) {
  let i = e.selection, r = t == "up" ? i.$from : i.$to;
  return uu(n, e, () => {
    let { node: s } = n.docView.domFromPos(r.pos, t == "up" ? -1 : 1);
    for (; ; ) {
      let a = n.docView.nearestDesc(s, !0);
      if (!a) break;
      if (a.node.isBlock) {
        s = a.contentDOM || a.dom;
        break;
      }
      s = a.dom.parentNode;
    }
    let o = du(n, r.pos, 1);
    for (let a = s.firstChild; a; a = a.nextSibling) {
      let l;
      if (ne(a)) l = a.getClientRects();
      else if (Ot(a)) l = hi(a, 0, a.nodeValue.length).getClientRects();
      else continue;
      for (let d = 0; d < l.length; d++) {
        let u = l[d];
        if (u.bottom > u.top + 1 && (t == "up" ? o.top - u.top > (u.bottom - o.top) * 2 : u.bottom - o.bottom > (o.bottom - u.top) * 2)) return !1;
      }
    }
    return !0;
  });
}
const lm = /[\u0590-\u08ac]/;
function cm(n, e, t) {
  let { $head: i } = e.selection;
  if (!i.parent.isTextblock) return !1;
  let r = i.parentOffset, s = !r, o = r == i.parent.content.size, a = n.domSelection();
  return a ? !lm.test(i.parent.textContent) || !a.modify ? t == "left" || t == "backward" ? s : o : uu(n, e, () => {
    let { focusNode: l, focusOffset: d, anchorNode: u, anchorOffset: f } = n.domSelectionRange(), h = a.caretBidiLevel;
    a.modify("move", t, "character");
    let p = i.depth ? n.docView.domAfterPos(i.before()) : n.dom, { focusNode: m, focusOffset: b } = n.domSelectionRange(), k = m && !fr(p, m) || l == m && d == b;
    try {
      a.collapse(u, f), l && (l != u || d != f) && a.extend && a.extend(l, d);
    } catch {
    }
    return h != null && (a.caretBidiLevel = h), k;
  }) : i.pos == i.start() || i.pos == i.end();
}
let fc = null, hc = null, pc = !1;
function dm(n, e, t) {
  return fc == e && hc == t ? pc : (fc = e, hc = t, pc = t == "up" || t == "down" ? am(n, e, t) : cm(n, e, t));
}
const zn = 0, mc = 1, er = 2, Jn = 3;
class Is {
  constructor(e, t, i, r) {
    this.parent = e, this.children = t, this.dom = i, this.contentDOM = r, this.dirty = zn, i.pmViewDesc = this;
  }
  matchesWidget(e) {
    return !1;
  }
  matchesMark(e) {
    return !1;
  }
  matchesNode(e, t, i) {
    return !1;
  }
  matchesHack(e) {
    return !1;
  }
  parseRule(e) {
    return null;
  }
  stopEvent(e) {
    return !1;
  }
  get size() {
    let e = 0;
    for (let t = 0; t < this.children.length; t++) e += this.children[t].size;
    return e;
  }
  get border() {
    return 0;
  }
  destroy() {
    this.parent = void 0, this.dom.pmViewDesc == this && (this.dom.pmViewDesc = void 0);
    for (let e = 0; e < this.children.length; e++) this.children[e].destroy();
  }
  posBeforeChild(e) {
    for (let t = 0, i = this.posAtStart; ; t++) {
      let r = this.children[t];
      if (r == e) return i;
      i += r.size;
    }
  }
  get posBefore() {
    return this.parent.posBeforeChild(this);
  }
  get posAtStart() {
    return this.parent ? this.parent.posBeforeChild(this) + this.border : 0;
  }
  get posAfter() {
    return this.posBefore + this.size;
  }
  get posAtEnd() {
    return this.posAtStart + this.size - 2 * this.border;
  }
  localPosFromDOM(e, t, i) {
    if (this.contentDOM && fr(this.contentDOM, e))
      if (i < 0) {
        let s, o;
        if (e == this.contentDOM)
          s = e.childNodes[t - 1];
        else {
          for (; e.parentNode != this.contentDOM; ) e = e.parentNode;
          s = e.previousSibling;
        }
        for (; s && !((o = s.pmViewDesc) && o.parent == this); ) s = s.previousSibling;
        return s ? this.posBeforeChild(o) + o.size : this.posAtStart;
      } else {
        let s, o;
        if (e == this.contentDOM)
          s = e.childNodes[t];
        else {
          for (; e.parentNode != this.contentDOM; ) e = e.parentNode;
          s = e.nextSibling;
        }
        for (; s && !((o = s.pmViewDesc) && o.parent == this); ) s = s.nextSibling;
        return s ? this.posBeforeChild(o) : this.posAtEnd;
      }
    let r;
    if (e == this.dom && this.contentDOM)
      r = t > Xt(this.contentDOM);
    else if (this.contentDOM && this.contentDOM != this.dom && this.dom.contains(this.contentDOM)) {
      let s = e.compareDocumentPosition(this.contentDOM);
      s & 16 ? r = t > Array.from(e.childNodes).findIndex((o) => o.contains(this.contentDOM)) : r = !(s & 4);
    } else if (this.dom.firstChild) {
      if (t == 0) for (let s = e; ; s = s.parentNode) {
        if (s == this.dom) {
          r = !1;
          break;
        }
        if (s.previousSibling) break;
      }
      if (r == null && t == e.childNodes.length) for (let s = e; ; s = s.parentNode) {
        if (s == this.dom) {
          r = !0;
          break;
        }
        if (s.nextSibling) break;
      }
    }
    return r ?? i > 0 ? this.posAtEnd : this.posAtStart;
  }
  nearestDesc(e, t = !1) {
    for (let i = !0, r = e; r; r = r.parentNode) {
      let s = this.getDesc(r), o;
      if (s && (!t || s.node))
        if (i && (o = s.nodeDOM) && !(ne(o) ? fr(o, e) : o == e)) i = !1;
        else return s;
    }
  }
  getDesc(e) {
    let t = e.pmViewDesc;
    for (let i = t; i; i = i.parent) if (i == this) return t;
  }
  posFromDOM(e, t, i) {
    for (let r = e; r; r = r.parentNode) {
      let s = this.getDesc(r);
      if (s) return s.localPosFromDOM(e, t, i);
    }
    return -1;
  }
  descAt(e) {
    for (let t = 0, i = 0; t < this.children.length; t++) {
      let r = this.children[t], s = i + r.size;
      if (i == e && s != i) {
        for (; !r.border && r.children.length; )
          for (let o = 0; o < r.children.length; o++) {
            let a = r.children[o];
            if (a.size) {
              r = a;
              break;
            }
          }
        return r;
      }
      if (e < s) return r.descAt(e - i - r.border);
      i = s;
    }
  }
  domFromPos(e, t) {
    if (!this.contentDOM) return { node: this.dom, offset: 0, atom: e + 1 };
    let i = 0, r = 0;
    for (let s = 0; i < this.children.length; i++) {
      let o = this.children[i], a = s + o.size;
      if (a > e) {
        r = e - s;
        break;
      }
      s = a;
    }
    if (r) return this.children[i].domFromPos(r - this.children[i].border, t);
    for (; i > 0; i--) {
      let s = this.children[i - 1];
      if (s.size || !(s instanceof hu || s instanceof fu && s.side >= 0)) break;
    }
    if (t <= 0) {
      let s, o = !0;
      for (; s = i ? this.children[i - 1] : null, !(!s || s.dom.parentNode == this.contentDOM); i--, o = !1)
        ;
      return s && t && o && !s.border && !s.domAtom ? s.domFromPos(s.size, t) : { node: this.contentDOM, offset: s ? Xt(s.dom) + 1 : 0 };
    } else {
      let s, o = !0;
      for (; s = i < this.children.length ? this.children[i] : null, !(!s || s.dom.parentNode == this.contentDOM); i++, o = !1)
        ;
      return s && o && !s.border && !s.domAtom ? s.domFromPos(0, t) : { node: this.contentDOM, offset: s ? Xt(s.dom) : this.contentDOM.childNodes.length };
    }
  }
  parseRange(e, t, i = 0) {
    if (this.children.length == 0) return { node: this.contentDOM, from: e, to: t, fromOffset: 0, toOffset: this.contentDOM.childNodes.length };
    let r = -1, s = -1;
    for (let o = i, a = 0; ; a++) {
      let l = this.children[a], d = o + l.size;
      if (r == -1 && e <= d) {
        let u = o + l.border;
        if (e >= u && t <= d - l.border && l.node && l.contentDOM && this.contentDOM.contains(l.contentDOM)) return l.parseRange(e, t, u);
        e = o;
        for (let f = a; f > 0; f--) {
          let h = this.children[f - 1];
          if (h.size && h.dom.parentNode == this.contentDOM && !h.emptyChildAt(1)) {
            r = Xt(h.dom) + 1;
            break;
          }
          e -= h.size;
        }
        r == -1 && (r = 0);
      }
      if (r > -1 && (d > t || a == this.children.length - 1)) {
        t = d;
        for (let u = a + 1; u < this.children.length; u++) {
          let f = this.children[u];
          if (f.size && f.dom.parentNode == this.contentDOM && !f.emptyChildAt(-1)) {
            s = Xt(f.dom);
            break;
          }
          t += f.size;
        }
        s == -1 && (s = this.contentDOM.childNodes.length);
        break;
      }
      o = d;
    }
    return { node: this.contentDOM, from: e, to: t, fromOffset: r, toOffset: s };
  }
  emptyChildAt(e) {
    if (this.border || !this.contentDOM || !this.children.length) return !1;
    let t = this.children[e < 0 ? 0 : this.children.length - 1];
    return t.size == 0 || t.emptyChildAt(e);
  }
  domAfterPos(e) {
    let { node: t, offset: i } = this.domFromPos(e, 0);
    if (!ne(t) || i == t.childNodes.length) throw new RangeError("No node after pos " + e);
    return t.childNodes[i];
  }
  setSelection(e, t, i, r = !1) {
    let s = Math.min(e, t), o = Math.max(e, t);
    for (let p = 0, m = 0; p < this.children.length; p++) {
      let b = this.children[p], k = m + b.size;
      if (s > m && o < k) return b.setSelection(e - m - b.border, t - m - b.border, i, r);
      m = k;
    }
    let a = this.domFromPos(e, e ? -1 : 1), l = t == e ? a : this.domFromPos(t, t ? -1 : 1), d = i.root.getSelection(), u = i.domSelectionRange(), f = !1;
    if ((Dn || cn) && e == t) {
      let { node: p, offset: m } = a;
      if (Ot(p)) {
        if (f = !!(m && p.nodeValue[m - 1] == `
`), f && m == p.nodeValue.length)
          for (let b = p, k; b; b = b.parentNode) {
            if (k = b.nextSibling) {
              k.nodeName == "BR" && (a = l = { node: k.parentNode, offset: Xt(k) + 1 });
              break;
            }
            let x = b.pmViewDesc;
            if (x && x.node && x.node.isBlock) break;
          }
      } else {
        let b = p.childNodes[m - 1];
        f = b && (b.nodeName == "BR" || b.contentEditable == "false");
      }
    }
    if (Dn && u.focusNode && u.focusNode != l.node && ne(u.focusNode)) {
      let p = u.focusNode.childNodes[u.focusOffset];
      p && p.contentEditable == "false" && (r = !0);
    }
    if (!(r || f && cn) && ur(a.node, a.offset, u.anchorNode, u.anchorOffset) && ur(l.node, l.offset, u.focusNode, u.focusOffset)) return;
    let h = !1;
    if ((d.extend || e == t) && !(f && Dn)) {
      d.collapse(a.node, a.offset);
      try {
        e != t && d.extend(l.node, l.offset), h = !0;
      } catch {
      }
    }
    if (!h) {
      if (e > t) {
        let m = a;
        a = l, l = m;
      }
      let p = document.createRange();
      p.setEnd(l.node, l.offset), p.setStart(a.node, a.offset), d.removeAllRanges(), d.addRange(p);
    }
  }
  ignoreMutation(e) {
    return !this.contentDOM && e.type != "selection";
  }
  get contentLost() {
    return this.contentDOM && this.contentDOM != this.dom && !this.dom.contains(this.contentDOM);
  }
  markDirty(e, t) {
    for (let i = 0, r = 0; r < this.children.length; r++) {
      let s = this.children[r], o = i + s.size;
      if (i == o ? e <= o && t >= i : e < o && t > i) {
        let a = i + s.border, l = o - s.border;
        if (e >= a && t <= l) {
          this.dirty = e == i || t == o ? er : mc, e == a && t == l && (s.contentLost || s.dom.parentNode != this.contentDOM) ? s.dirty = Jn : s.markDirty(e - a, t - a);
          return;
        } else
          s.dirty = s.dom == s.contentDOM && s.dom.parentNode == this.contentDOM && !s.children.length ? er : Jn;
      }
      i = o;
    }
    this.dirty = er;
  }
  markParentsDirty() {
    let e = 1;
    for (let t = this.parent; t; t = t.parent, e++) {
      let i = e == 1 ? er : mc;
      t.dirty < i && (t.dirty = i);
    }
  }
  get domAtom() {
    return !1;
  }
  get ignoreForCoords() {
    return !1;
  }
  get ignoreForSelection() {
    return !1;
  }
  isText(e) {
    return !1;
  }
}
class fu extends Is {
  constructor(e, t, i, r) {
    let s, o = t.type.toDOM;
    if (typeof o == "function" && (o = o(i, () => {
      if (!s) return r;
      if (s.parent) return s.parent.posBeforeChild(s);
    })), !t.type.spec.raw) {
      let a = ne(o) ? o : document.createElement("span");
      a != o && (a.appendChild(o), o = a), a.hasAttribute("contenteditable") || (a.contentEditable = "false"), a.classList.add("ProseMirror-widget");
    }
    super(e, [], o, null), this.widget = t, this.widget = t, s = this;
  }
  matchesWidget(e) {
    return this.dirty == zn && e.type.eq(this.widget.type);
  }
  parseRule() {
    return { ignore: !0 };
  }
  stopEvent(e) {
    let t = this.widget.spec.stopEvent;
    return t ? t(e) : !1;
  }
  ignoreMutation(e) {
    return e.type != "selection" || this.widget.spec.ignoreSelection;
  }
  destroy() {
    this.widget.type.destroy(this.dom), super.destroy();
  }
  get domAtom() {
    return !0;
  }
  get ignoreForSelection() {
    return !!this.widget.type.spec.relaxedSide;
  }
  get side() {
    return this.widget.type.side;
  }
}
class um extends Is {
  constructor(e, t, i, r) {
    super(e, [], t, null), this.textDOM = i, this.text = r;
  }
  get size() {
    return this.text.length;
  }
  localPosFromDOM(e, t) {
    return e != this.textDOM ? this.posAtStart + (t ? this.size : 0) : this.posAtStart + t;
  }
  domFromPos(e) {
    return { node: this.textDOM, offset: e };
  }
  ignoreMutation(e) {
    return e.type === "characterData" && e.target.nodeValue == e.oldValue;
  }
}
class Bi extends Is {
  constructor(e, t, i, r, s) {
    super(e, [], i, r), this.mark = t, this.spec = s;
  }
  static create(e, t, i, r) {
    let s = r.nodeViews[t.type.name], o = s && s(t, r, i);
    return (!o || !o.dom) && (o = mr.renderSpec(document, t.type.spec.toDOM(t, i), null, t.attrs)), new Bi(e, t, o.dom, o.contentDOM || o.dom, o);
  }
  parseRule() {
    return this.dirty & Jn || this.mark.type.spec.reparseInView ? null : { mark: this.mark.type.name, attrs: this.mark.attrs, contentElement: this.contentDOM };
  }
  matchesMark(e) {
    return this.dirty != Jn && this.mark.eq(e);
  }
  markDirty(e, t) {
    if (super.markDirty(e, t), this.dirty != zn) {
      let i = this.parent;
      for (; !i.node; ) i = i.parent;
      i.dirty < this.dirty && (i.dirty = this.dirty), this.dirty = zn;
    }
  }
  slice(e, t, i) {
    let r = Bi.create(this.parent, this.mark, !0, i), s = this.children, o = this.size;
    t < o && (s = _a(s, t, o, i)), e > 0 && (s = _a(s, 0, e, i));
    for (let a = 0; a < s.length; a++) s[a].parent = r;
    return r.children = s, r;
  }
  ignoreMutation(e) {
    return this.spec.ignoreMutation ? this.spec.ignoreMutation(e) : super.ignoreMutation(e);
  }
  destroy() {
    this.spec.destroy && this.spec.destroy(), super.destroy();
  }
}
class zi extends Is {
  constructor(e, t, i, r, s, o, a) {
    super(e, [], s, o), this.node = t, this.outerDeco = i, this.innerDeco = r, this.nodeDOM = a;
  }
  static create(e, t, i, r, s, o) {
    let a = s.nodeViews[t.type.name], l, d = a && a(t, s, () => {
      if (!l) return o;
      if (l.parent) return l.parent.posBeforeChild(l);
    }, i, r), u = d && d.dom, f = d && d.contentDOM;
    if (t.isText) {
      if (!u) u = document.createTextNode(t.text);
      else if (!Ot(u)) throw new RangeError("Text must be rendered as a DOM text node");
    } else u || ({ dom: u, contentDOM: f } = mr.renderSpec(document, t.type.spec.toDOM(t), null, t.attrs));
    !f && !t.isText && u.nodeName != "BR" && (u.hasAttribute("contenteditable") || (u.contentEditable = "false"), t.type.spec.draggable && (u.draggable = !0));
    let h = u;
    return u = gu(u, i, t), d ? l = new fm(e, t, i, r, u, f || null, h, d) : t.isText ? new zo(e, t, i, r, u, h) : new zi(e, t, i, r, u, f || null, h);
  }
  parseRule(e) {
    if (this.node.type.spec.reparseInView) return null;
    let t = { node: this.node.type.name, attrs: this.node.attrs };
    if (this.node.type.whitespace == "pre" && (t.preserveWhitespace = "full"), !this.contentDOM)
      t.getContent = () => this.node.content;
    else if (!this.contentLost)
      t.contentElement = this.contentDOM;
    else {
      for (let i = this.children.length - 1; i >= 0; i--) {
        let r = this.children[i];
        if (this.dom.contains(r.dom.parentNode)) {
          t.contentElement = r.dom.parentNode;
          break;
        }
      }
      if (!t.contentElement) {
        let i = e && e.find((r) => ne(r) && e.indexOf(r.parentNode) < 0 && this.dom.contains(r));
        i ? t.contentElement = i : t.getContent = () => N.empty;
      }
    }
    return t;
  }
  matchesNode(e, t, i) {
    return this.dirty == zn && e.eq(this.node) && wo(t, this.outerDeco) && i.eq(this.innerDeco);
  }
  get size() {
    return this.node.nodeSize;
  }
  get border() {
    return this.node.isLeaf ? 0 : 1;
  }
  updateChildren(e, t) {
    let i = this.node.inlineContent, r = t, s = e.composing ? this.localCompositionInfo(e, t) : null, o = s && s.pos > -1 ? s : null, a = s && s.pos < 0, l = new pm(this, o && o.node, e), d = this.node.inlineContent, u = d && this.node.isBlock;
    vm(this.node, this.innerDeco, (f, h, p) => {
      f.spec.marks ? l.syncToMarks(f.spec.marks, i, e, h) : f.type.side >= 0 && !p && l.syncToMarks(h == this.node.childCount ? Je.none : this.node.child(h).marks, i, e, h), l.placeWidget(f, e, r);
    }, (f, h, p, m) => {
      l.syncToMarks(f.marks, i, e, m), u && f.isAtom && !f.isText && l.addHackNode("IMG", l.top);
      let b;
      l.findNodeMatch(f, h, p, m) || a && e.state.selection.from > r && e.state.selection.to < r + f.nodeSize && (b = l.findIndexWithChild(s.node)) > -1 && l.updateNodeAt(f, h, p, b, e) || l.updateNextNode(f, h, p, e, m, r) || l.addNode(f, h, p, e, r), r += f.nodeSize, d && (u = f.isAtom && !f.isText);
    }), l.syncToMarks([], i, e, 0), this.node.isTextblock && l.addTextblockHacks(), l.destroyRest(), (l.changed || this.dirty == er) && (o && this.protectLocalComposition(e, o), pu(this.contentDOM, this.children, e), Lr && bm(this.dom));
  }
  localCompositionInfo(e, t) {
    let { from: i, to: r } = e.state.selection;
    if (!(e.state.selection instanceof de) || i < t || r > t + this.node.content.size) return null;
    let s = e.input.compositionNode;
    if (!s || !this.dom.contains(s.parentNode)) return null;
    if (this.node.inlineContent) {
      let o = s.nodeValue, a = ym(this.node.content, o, i - t, r - t);
      return a < 0 ? null : { node: s, pos: a, text: o };
    } else
      return { node: s, pos: -1, text: "" };
  }
  protectLocalComposition(e, { node: t, pos: i, text: r }) {
    if (this.getDesc(t)) return;
    let s = t;
    for (; s.parentNode != this.contentDOM; s = s.parentNode) {
      for (; s.previousSibling; ) s.parentNode.removeChild(s.previousSibling);
      for (; s.nextSibling; ) s.parentNode.removeChild(s.nextSibling);
      s.pmViewDesc && (s.pmViewDesc = void 0);
    }
    let o = new um(this, s, t, r);
    e.input.compositionNodes.push(o), this.children = _a(this.children, i, i + r.length, e, o);
  }
  update(e, t, i, r) {
    return this.dirty == Jn || !e.sameMarkup(this.node) ? !1 : (this.updateInner(e, t, i, r), !0);
  }
  updateInner(e, t, i, r) {
    this.updateOuterDeco(t), this.node = e, this.innerDeco = i, this.contentDOM && this.updateChildren(r, this.posAtStart), this.dirty = zn;
  }
  updateOuterDeco(e) {
    if (wo(e, this.outerDeco)) return;
    let t = !ne(this.nodeDOM), i = this.dom;
    this.dom = mu(this.dom, this.nodeDOM, Da(this.outerDeco, this.node, t), Da(e, this.node, t)), this.dom != i && (i.pmViewDesc = void 0, this.dom.pmViewDesc = this), this.outerDeco = e;
  }
  selectNode() {
    ne(this.nodeDOM) && (this.nodeDOM.classList.add("ProseMirror-selectednode"), (this.contentDOM || !this.node.type.spec.draggable) && (this.nodeDOM.draggable = !0));
  }
  deselectNode() {
    ne(this.nodeDOM) && (this.nodeDOM.classList.remove("ProseMirror-selectednode"), (this.contentDOM || !this.node.type.spec.draggable) && this.nodeDOM.removeAttribute("draggable"));
  }
  get domAtom() {
    return this.node.isAtom;
  }
}
function gc(n, e, t, i, r) {
  gu(i, e, n);
  let s = new zi(void 0, n, e, t, i, i, i);
  return s.contentDOM && s.updateChildren(r, 0), s;
}
class zo extends zi {
  constructor(e, t, i, r, s, o) {
    super(e, t, i, r, s, null, o);
  }
  parseRule() {
    let e = this.nodeDOM.parentNode;
    for (; e && e != this.dom && !e.pmIsDeco; ) e = e.parentNode;
    return { skip: e || !0 };
  }
  update(e, t, i, r) {
    return this.dirty == Jn || this.dirty != zn && !this.inParent() || !e.sameMarkup(this.node) ? !1 : (this.updateOuterDeco(t), (this.dirty != zn || e.text != this.node.text) && e.text != this.nodeDOM.nodeValue && (this.nodeDOM.nodeValue = e.text, r.trackWrites == this.nodeDOM && (r.trackWrites = null)), this.node = e, this.dirty = zn, !0);
  }
  inParent() {
    let e = this.parent.contentDOM;
    for (let t = this.nodeDOM; t; t = t.parentNode) if (t == e) return !0;
    return !1;
  }
  domFromPos(e) {
    return { node: this.nodeDOM, offset: e };
  }
  localPosFromDOM(e, t, i) {
    return e == this.nodeDOM ? this.posAtStart + Math.min(t, this.node.text.length) : super.localPosFromDOM(e, t, i);
  }
  ignoreMutation(e) {
    return e.type != "characterData" && e.type != "selection";
  }
  slice(e, t, i) {
    let r = this.node.cut(e, t), s = document.createTextNode(r.text);
    return new zo(this.parent, r, this.outerDeco, this.innerDeco, s, s);
  }
  markDirty(e, t) {
    super.markDirty(e, t), this.dom != this.nodeDOM && (e == 0 || t == this.nodeDOM.nodeValue.length) && (this.dirty = Jn);
  }
  get domAtom() {
    return !1;
  }
  isText(e) {
    return this.node.text == e;
  }
}
class hu extends Is {
  parseRule() {
    return { ignore: !0 };
  }
  matchesHack(e) {
    return this.dirty == zn && this.dom.nodeName == e;
  }
  get domAtom() {
    return !0;
  }
  get ignoreForCoords() {
    return this.dom.nodeName == "IMG";
  }
}
class fm extends zi {
  constructor(e, t, i, r, s, o, a, l) {
    super(e, t, i, r, s, o, a), this.spec = l;
  }
  update(e, t, i, r) {
    if (this.dirty == Jn) return !1;
    if (this.spec.update && (this.node.type == e.type || this.spec.multiType)) {
      let s = this.spec.update(e, t, i);
      return s && this.updateInner(e, t, i, r), s;
    } else return !this.contentDOM && !e.isLeaf ? !1 : super.update(e, t, i, r);
  }
  selectNode() {
    this.spec.selectNode ? this.spec.selectNode() : super.selectNode();
  }
  deselectNode() {
    this.spec.deselectNode ? this.spec.deselectNode() : super.deselectNode();
  }
  setSelection(e, t, i, r) {
    this.spec.setSelection ? this.spec.setSelection(e, t, i.root) : super.setSelection(e, t, i, r);
  }
  destroy() {
    this.spec.destroy && this.spec.destroy(), super.destroy();
  }
  stopEvent(e) {
    return this.spec.stopEvent ? this.spec.stopEvent(e) : !1;
  }
  ignoreMutation(e) {
    return this.spec.ignoreMutation ? this.spec.ignoreMutation(e) : super.ignoreMutation(e);
  }
}
function pu(n, e, t) {
  let i = n.firstChild, r = !1;
  for (let s = 0; s < e.length; s++) {
    let o = e[s], a = o.dom;
    if (a.parentNode == n) {
      for (; a != i; )
        i = vc(i), r = !0;
      i = i.nextSibling;
    } else
      r = !0, n.insertBefore(a, i);
    if (o instanceof Bi) {
      let l = i ? i.previousSibling : n.lastChild;
      pu(o.contentDOM, o.children, t), i = l ? l.nextSibling : n.firstChild;
    }
  }
  for (; i; )
    i = vc(i), r = !0;
  r && t.trackWrites == n && (t.trackWrites = null);
}
const vs = function(n) {
  n && (this.nodeName = n);
};
vs.prototype = /* @__PURE__ */ Object.create(null);
const tr = [new vs()];
function Da(n, e, t) {
  if (n.length == 0) return tr;
  let i = t ? tr[0] : new vs(), r = [i];
  for (let s = 0; s < n.length; s++) {
    let o = n[s].type.attrs;
    if (o) {
      o.nodeName && r.push(i = new vs(o.nodeName));
      for (let a in o) {
        let l = o[a];
        l != null && (t && r.length == 1 && r.push(i = new vs(e.isInline ? "span" : "div")), a == "class" ? i.class = (i.class ? i.class + " " : "") + l : a == "style" ? i.style = (i.style ? i.style + ";" : "") + l : a != "nodeName" && (i[a] = l));
      }
    }
  }
  return r;
}
function mu(n, e, t, i) {
  if (t == tr && i == tr) return e;
  let r = e;
  for (let s = 0; s < i.length; s++) {
    let o = i[s], a = t[s];
    if (s) {
      let l;
      a && a.nodeName == o.nodeName && r != n && (l = r.parentNode) && l.nodeName.toLowerCase() == o.nodeName || (l = document.createElement(o.nodeName), l.pmIsDeco = !0, l.appendChild(r), a = tr[0]), r = l;
    }
    hm(r, a || tr[0], o);
  }
  return r;
}
function hm(n, e, t) {
  for (let i in e) i != "class" && i != "style" && i != "nodeName" && !(i in t) && n.removeAttribute(i);
  for (let i in t) i != "class" && i != "style" && i != "nodeName" && t[i] != e[i] && n.setAttribute(i, t[i]);
  if (e.class != t.class) {
    let i = e.class ? e.class.split(" ").filter(Boolean) : [], r = t.class ? t.class.split(" ").filter(Boolean) : [];
    for (let s = 0; s < i.length; s++) r.indexOf(i[s]) == -1 && n.classList.remove(i[s]);
    for (let s = 0; s < r.length; s++) i.indexOf(r[s]) == -1 && n.classList.add(r[s]);
    n.classList.length == 0 && n.removeAttribute("class");
  }
  if (e.style != t.style) {
    if (e.style) {
      let i = /\s*([\w\-\xa1-\uffff]+)\s*:(?:"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\(.*?\)|[^;])*/g, r;
      for (; r = i.exec(e.style); ) n.style.removeProperty(r[1]);
    }
    t.style && (n.style.cssText += t.style);
  }
}
function gu(n, e, t) {
  return mu(n, n, tr, Da(e, t, !ne(n)));
}
function wo(n, e) {
  if (n.length != e.length) return !1;
  for (let t = 0; t < n.length; t++) if (!n[t].type.eq(e[t].type)) return !1;
  return !0;
}
function vc(n) {
  let e = n.nextSibling;
  return n.parentNode.removeChild(n), e;
}
class pm {
  constructor(e, t, i) {
    this.lock = t, this.view = i, this.index = 0, this.stack = [], this.changed = !1, this.top = e, this.preMatch = mm(e.node.content, e);
  }
  destroyBetween(e, t) {
    if (e != t) {
      for (let i = e; i < t; i++) this.top.children[i].destroy();
      this.top.children.splice(e, t - e), this.changed = !0;
    }
  }
  destroyRest() {
    this.destroyBetween(this.index, this.top.children.length);
  }
  syncToMarks(e, t, i, r) {
    let s = 0, o = this.stack.length >> 1, a = Math.min(o, e.length);
    for (; s < a && (s == o - 1 ? this.top : this.stack[s + 1 << 1]).matchesMark(e[s]) && e[s].type.spec.spanning !== !1; ) s++;
    for (; s < o; )
      this.destroyRest(), this.top.dirty = zn, this.index = this.stack.pop(), this.top = this.stack.pop(), o--;
    for (; o < e.length; ) {
      this.stack.push(this.top, this.index + 1);
      let l = -1, d = this.top.children.length;
      r < this.preMatch.index && (d = Math.min(this.index + 3, d));
      for (let u = this.index; u < d; u++) {
        let f = this.top.children[u];
        if (f.matchesMark(e[o]) && !this.isLocked(f.dom)) {
          l = u;
          break;
        }
      }
      if (l < 0 && this.index < this.top.children.length) {
        let u = this.top.children[this.index];
        u instanceof Bi && u.dirty != Jn && u.mark.type == e[o].type && u.spec.update && !this.isLocked(u.dom) && u.spec.update(e[o]) && (u.mark = e[o], l = this.index, this.changed = !0);
      }
      if (l > -1)
        l > this.index && (this.changed = !0, this.destroyBetween(this.index, l)), this.top = this.top.children[this.index];
      else {
        let u = Bi.create(this.top, e[o], t, i);
        this.top.children.splice(this.index, 0, u), this.top = u, this.changed = !0;
      }
      this.index = 0, o++;
    }
  }
  findNodeMatch(e, t, i, r) {
    let s = -1, o;
    if (r >= this.preMatch.index && (o = this.preMatch.matches[r - this.preMatch.index]).parent == this.top && o.matchesNode(e, t, i))
      s = this.top.children.indexOf(o, this.index);
    else
      for (let a = this.index, l = Math.min(this.top.children.length, a + 5); a < l; a++) {
        let d = this.top.children[a];
        if (d.matchesNode(e, t, i) && !this.preMatch.matched.has(d)) {
          s = a;
          break;
        }
      }
    return s < 0 ? !1 : (this.destroyBetween(this.index, s), this.index++, !0);
  }
  updateNodeAt(e, t, i, r, s) {
    let o = this.top.children[r];
    return o.dirty == Jn && o.dom == o.contentDOM && (o.dirty = er), o.update(e, t, i, s) ? (this.destroyBetween(this.index, r), this.index++, !0) : !1;
  }
  findIndexWithChild(e) {
    for (; ; ) {
      let t = e.parentNode;
      if (!t) return -1;
      if (t == this.top.contentDOM) {
        let i = e.pmViewDesc;
        if (i) {
          for (let r = this.index; r < this.top.children.length; r++)
            if (this.top.children[r] == i) return r;
        }
        return -1;
      }
      e = t;
    }
  }
  updateNextNode(e, t, i, r, s, o) {
    for (let a = this.index; a < this.top.children.length; a++) {
      let l = this.top.children[a];
      if (l instanceof zi) {
        let d = this.preMatch.matched.get(l);
        if (d != null && d != s) return !1;
        let u = l.dom, f, h = this.isLocked(u) && !(e.isText && l.node && l.node.isText && l.nodeDOM.nodeValue == e.text && l.dirty != Jn && wo(t, l.outerDeco));
        if (!h && l.update(e, t, i, r))
          return this.destroyBetween(this.index, a), l.dom != u && (this.changed = !0), this.index++, !0;
        if (!h && (f = this.recreateWrapper(l, e, t, i, r, o)))
          return this.destroyBetween(this.index, a), this.top.children[this.index] = f, f.contentDOM && (f.dirty = er, f.updateChildren(r, o + 1), f.dirty = zn), this.changed = !0, this.index++, !0;
        break;
      }
    }
    return !1;
  }
  recreateWrapper(e, t, i, r, s, o) {
    if (e.dirty || t.isAtom || !e.children.length || !e.node.content.eq(t.content) || !wo(i, e.outerDeco) || !r.eq(e.innerDeco)) return null;
    let a = zi.create(this.top, t, i, r, s, o);
    if (a.contentDOM) {
      a.children = e.children, e.children = [];
      for (let l of a.children) l.parent = a;
    }
    return e.destroy(), a;
  }
  addNode(e, t, i, r, s) {
    let o = zi.create(this.top, e, t, i, r, s);
    o.contentDOM && o.updateChildren(r, s + 1), this.top.children.splice(this.index++, 0, o), this.changed = !0;
  }
  placeWidget(e, t, i) {
    let r = this.index < this.top.children.length ? this.top.children[this.index] : null;
    if (r && r.matchesWidget(e) && (e == r.widget || !r.widget.type.toDOM.parentNode))
      this.index++;
    else {
      let s = new fu(this.top, e, t, i);
      this.top.children.splice(this.index++, 0, s), this.changed = !0;
    }
  }
  addTextblockHacks() {
    let e = this.top.children[this.index - 1], t = this.top;
    for (; e instanceof Bi; )
      t = e, e = t.children[t.children.length - 1];
    (!e || !(e instanceof zo) || /\n$/.test(e.node.text) || this.view.requiresGeckoHackNode && /\s$/.test(e.node.text)) && ((cn || Zt) && e && e.dom.contentEditable == "false" && this.addHackNode("IMG", t), this.addHackNode("BR", this.top));
  }
  addHackNode(e, t) {
    if (t == this.top && this.index < t.children.length && t.children[this.index].matchesHack(e))
      this.index++;
    else {
      let i = document.createElement(e);
      e == "IMG" && (i.className = "ProseMirror-separator", i.alt = ""), e == "BR" && (i.className = "ProseMirror-trailingBreak");
      let r = new hu(this.top, [], i, null);
      t != this.top ? t.children.push(r) : t.children.splice(this.index++, 0, r), this.changed = !0;
    }
  }
  isLocked(e) {
    return this.lock && (e == this.lock || ne(e) && e.contains(this.lock.parentNode));
  }
}
function mm(n, e) {
  let t = e, i = t.children.length, r = n.childCount, s = /* @__PURE__ */ new Map(), o = [];
  e: for (; r > 0; ) {
    let a;
    for (; ; )
      if (i) {
        let d = t.children[i - 1];
        if (d instanceof Bi)
          t = d, i = d.children.length;
        else {
          a = d, i--;
          break;
        }
      } else {
        if (t == e)
          break e;
        i = t.parent.children.indexOf(t), t = t.parent;
      }
    let l = a.node;
    if (l) {
      if (l != n.child(r - 1)) break;
      --r, s.set(a, r), o.push(a);
    }
  }
  return { index: r, matched: s, matches: o.reverse() };
}
function gm(n, e) {
  return n.type.side - e.type.side;
}
function vm(n, e, t, i) {
  let r = e.locals(n), s = 0;
  if (r.length == 0) {
    for (let d = 0; d < n.childCount; d++) {
      let u = n.child(d);
      i(u, r, e.forChild(s, u), d), s += u.nodeSize;
    }
    return;
  }
  let o = 0, a = [], l = null;
  for (let d = 0; ; ) {
    let u, f;
    for (; o < r.length && r[o].to == s; ) {
      let k = r[o++];
      k.widget && (u ? (f || (f = [u])).push(k) : u = k);
    }
    if (u)
      if (f) {
        f.sort(gm);
        for (let k = 0; k < f.length; k++) t(f[k], d, !!l);
      } else
        t(u, d, !!l);
    let h, p;
    if (l)
      p = -1, h = l, l = null;
    else if (d < n.childCount)
      p = d, h = n.child(d++);
    else
      break;
    for (let k = 0; k < a.length; k++) a[k].to <= s && a.splice(k--, 1);
    for (; o < r.length && r[o].from <= s && r[o].to > s; ) a.push(r[o++]);
    let m = s + h.nodeSize;
    if (h.isText) {
      let k = m;
      o < r.length && r[o].from < k && (k = r[o].from);
      for (let x = 0; x < a.length; x++) a[x].to < k && (k = a[x].to);
      k < m && (l = h.cut(k - s), h = h.cut(0, k - s), m = k, p = -1);
    } else
      for (; o < r.length && r[o].to < m; ) o++;
    let b = h.isInline && !h.isLeaf ? a.filter((k) => !k.inline) : a.slice();
    i(h, b, e.forChild(s, h), p), s = m;
  }
}
function bm(n) {
  if (n.nodeName == "UL" || n.nodeName == "OL") {
    let e = n.style.cssText;
    n.style.cssText = e + "; list-style: square !important", window.getComputedStyle(n).listStyle, n.style.cssText = e;
  }
}
function ym(n, e, t, i) {
  for (let r = 0, s = 0; r < n.childCount && s <= i; ) {
    let o = n.child(r++), a = s;
    if (s += o.nodeSize, !o.isText) continue;
    let l = o.text;
    for (; r < n.childCount; ) {
      let d = n.child(r++);
      if (s += d.nodeSize, !d.isText) break;
      l += d.text;
    }
    if (s >= t) {
      if (s >= i && l.slice(i - e.length - a, i - a) == e) return i - e.length;
      let d = a < i ? l.lastIndexOf(e, i - a - 1) : -1;
      if (d >= 0 && d + e.length + a >= t) return a + d;
      if (t == i && l.length >= i + e.length - a && l.slice(i - a, i - a + e.length) == e) return i;
    }
  }
  return -1;
}
function _a(n, e, t, i, r) {
  let s = [];
  for (let o = 0, a = 0; o < n.length; o++) {
    let l = n[o], d = a, u = a += l.size;
    d >= t || u <= e ? s.push(l) : (d < e && s.push(l.slice(0, e - d, i)), r && (s.push(r), r = void 0), u > t && s.push(l.slice(t - d, l.size, i)));
  }
  return s;
}
function $a(n, e = null) {
  let t = n.domSelectionRange(), i = n.state.doc;
  if (!t.focusNode) return null;
  let r = n.docView.nearestDesc(t.focusNode), s = r && r.size == 0, o = n.docView.posFromDOM(t.focusNode, t.focusOffset, 1);
  if (o < 0) return null;
  let a = i.resolve(o), l, d;
  if (Po(t)) {
    for (l = o; r && !r.node; ) r = r.parent;
    if (r && r.node.isAtom && re.isSelectable(r.node) && r.parent && !(r.node.isInline && Kp(t.focusNode, t.focusOffset, r.dom))) {
      let f = r.posBefore;
      d = new re(o == f ? a : i.resolve(f));
    } else if (Dn && e == "key" && o > n.state.selection.to && ne(t.focusNode) && t.focusOffset == t.focusNode.childNodes.length && r && r.posAtStart > n.state.selection.to)
      for (let f = t.focusNode; ; f = f.parentNode) {
        if (getComputedStyle(f).overflow != "visible") {
          d = Me.findFrom(i.resolve(r.posAtStart), 1);
          break;
        }
        if (f == r.dom || f.nextSibling || !f.parentNode || !ne(f.parentNode)) break;
      }
  } else {
    if (t instanceof n.dom.ownerDocument.defaultView.Selection && t.rangeCount > 1) {
      let f = o, h = o;
      for (let p = 0; p < t.rangeCount; p++) {
        let m = t.getRangeAt(p);
        f = Math.min(f, n.docView.posFromDOM(m.startContainer, m.startOffset, 1)), h = Math.max(h, n.docView.posFromDOM(m.endContainer, m.endOffset, -1));
      }
      if (f < 0) return null;
      [l, o] = h == n.state.selection.anchor ? [h, f] : [f, h], a = i.resolve(o);
    } else
      l = n.docView.posFromDOM(t.anchorNode, t.anchorOffset, 1);
    if (l < 0) return null;
  }
  let u = i.resolve(l);
  if (!d) {
    let f = e == "pointer" || n.state.selection.head < a.pos && !s ? 1 : -1;
    d = el(n, u, a, f);
  }
  return d;
}
function vu(n) {
  return n.editable ? n.hasFocus() : yu(n) && document.activeElement && document.activeElement.contains(n.dom);
}
function yi(n, e = !1) {
  let t = n.state.selection;
  if (bu(n, t), !vu(n)) return;
  let i = n.input.mouseDown;
  if (!e && Zt && i) {
    let r = n.domSelectionRange(), s = n.domObserver.currentSelection;
    if (r.anchorNode && s.anchorNode && ur(r.anchorNode, r.anchorOffset, s.anchorNode, s.anchorOffset) && i.delaySelUpdate()) {
      n.domObserver.setCurSelection();
      return;
    }
  }
  if (n.domObserver.disconnectSelection(), n.cursorWrapper)
    wm(n);
  else {
    let { anchor: r, head: s } = t, o, a;
    bc && !(t instanceof de) && (t.$from.parent.inlineContent || (o = yc(n, t.from)), !t.empty && !t.$from.parent.inlineContent && (a = yc(n, t.to))), n.docView.setSelection(r, s, n, e), bc && (o && kc(o), a && kc(a)), t.visible ? n.dom.classList.remove("ProseMirror-hideselection") : (n.dom.classList.add("ProseMirror-hideselection"), "onselectionchange" in document && km(n));
  }
  n.domObserver.setCurSelection(), n.domObserver.connectSelection();
}
const bc = cn || Zt && ru < 63;
function yc(n, e) {
  let { node: t, offset: i } = n.docView.domFromPos(e, 0), r = i < t.childNodes.length ? t.childNodes[i] : null, s = i ? t.childNodes[i - 1] : null;
  if (cn && r && r.contentEditable == "false") return da(r);
  if ((!r || r.contentEditable == "false") && (!s || s.contentEditable == "false")) {
    if (r) return da(r);
    if (s) return da(s);
  }
}
function da(n) {
  return n.contentEditable = "true", cn && n.draggable && (n.draggable = !1, n.wasDraggable = !0), n;
}
function kc(n) {
  n.contentEditable = "false", n.wasDraggable && (n.draggable = !0, n.wasDraggable = null);
}
function km(n) {
  let e = n.dom.ownerDocument;
  e.removeEventListener("selectionchange", n.input.hideSelectionGuard);
  let t = n.domSelectionRange(), i = t.anchorNode, r = t.anchorOffset;
  e.addEventListener("selectionchange", n.input.hideSelectionGuard = () => {
    (t.anchorNode != i || t.anchorOffset != r) && (e.removeEventListener("selectionchange", n.input.hideSelectionGuard), setTimeout(() => {
      (!vu(n) || n.state.selection.visible) && n.dom.classList.remove("ProseMirror-hideselection");
    }, 20));
  });
}
function wm(n) {
  let e = n.domSelection();
  if (!e) return;
  let t = n.cursorWrapper.dom, i = t.nodeName == "IMG";
  i ? e.collapse(t.parentNode, Xt(t) + 1) : e.collapse(t, 0), !i && !n.state.selection.visible && xn && Pi <= 11 && (t.disabled = !0, t.disabled = !1);
}
function bu(n, e) {
  if (e instanceof re) {
    let t = n.docView.descAt(e.from);
    t != n.lastSelectedViewDesc && (wc(n), t && t.selectNode(), n.lastSelectedViewDesc = t);
  } else
    wc(n);
}
function wc(n) {
  n.lastSelectedViewDesc && (n.lastSelectedViewDesc.parent && n.lastSelectedViewDesc.deselectNode(), n.lastSelectedViewDesc = void 0);
}
function el(n, e, t, i) {
  return n.someProp("createSelectionBetween", (r) => r(n, e, t)) || de.between(e, t, i);
}
function xc(n) {
  return n.editable && !n.hasFocus() ? !1 : yu(n);
}
function yu(n) {
  let e = n.domSelectionRange();
  if (!e.anchorNode) return !1;
  try {
    return fr(n.dom, e.anchorNode) && (n.editable || fr(n.dom, e.focusNode));
  } catch {
    return !1;
  }
}
function xm(n) {
  let e = n.docView.domFromPos(n.state.selection.anchor, 0), t = n.domSelectionRange();
  return ur(e.node, e.offset, t.anchorNode, t.anchorOffset);
}
function Ia(n, e) {
  let { $anchor: t, $head: i } = n.selection, r = e > 0 ? t.max(i) : t.min(i), s = r.parent.inlineContent ? r.depth ? n.doc.resolve(e > 0 ? r.after() : r.before()) : null : r;
  return s && Me.findFrom(s, e);
}
function Ni(n, e) {
  return n.dispatch(n.state.tr.setSelection(e).scrollIntoView()), !0;
}
function Sc(n, e, t) {
  let i = n.state.selection;
  if (i instanceof de)
    if (t.indexOf("s") > -1) {
      let { $head: r } = i, s = r.textOffset ? null : e < 0 ? r.nodeBefore : r.nodeAfter;
      if (!s || s.isText || !s.isLeaf) return !1;
      let o = n.state.doc.resolve(r.pos + s.nodeSize * (e < 0 ? -1 : 1));
      return Ni(n, new de(i.$anchor, o));
    } else if (i.empty) {
      if (n.endOfTextblock(e > 0 ? "forward" : "backward")) {
        let r = Ia(n.state, e);
        return r && r instanceof re ? Ni(n, r) : !1;
      } else if (!Bn || t.indexOf("m") < 0) {
        let r = i.$head, s = r.textOffset ? null : e < 0 ? r.nodeBefore : r.nodeAfter, o;
        if (!s || s.isText) return !1;
        let a = e < 0 ? r.pos - s.nodeSize : r.pos;
        return s.isAtom || (o = n.docView.descAt(a)) && !o.contentDOM ? re.isSelectable(s) ? Ni(n, new re(e < 0 ? n.state.doc.resolve(r.pos - s.nodeSize) : r)) : Ni(n, new de(n.state.doc.resolve(e < 0 ? a : a + s.nodeSize))) : !1;
      }
    } else return !1;
  else {
    if (i instanceof re && i.node.isInline)
      return Ni(n, new de(e > 0 ? i.$to : i.$from));
    {
      let r = Ia(n.state, e);
      return r ? Ni(n, r) : !1;
    }
  }
}
function bs(n, e) {
  let t = n.pmViewDesc;
  return t ? t.size == 0 && (e < 0 || n.nextSibling || n.nodeName != "BR") : ne(n) && n.contentEditable == "false";
}
function Er(n, e) {
  return e < 0 ? Sm(n) : Cm(n);
}
function Sm(n) {
  let e = n.domSelectionRange(), t = e.focusNode, i = e.focusOffset;
  if (!t) return;
  let r, s, o = !1;
  for (Dn && ne(t) && i < ln(t) && bs(t.childNodes[i], -1) && (o = !0); ; )
    if (i > 0) {
      if (!ne(t)) break;
      let a = t.childNodes[i - 1];
      if (bs(a, -1))
        r = t, s = --i;
      else if (Ot(a))
        t = a, i = t.nodeValue.length;
      else
        break;
    } else {
      if (ku(t))
        break;
      {
        let a = t.previousSibling;
        for (; a && bs(a, -1); )
          r = t.parentNode, s = Xt(a), a = a.previousSibling;
        if (a)
          t = a, i = ln(t);
        else {
          if (t = t.parentNode, t == n.dom) break;
          i = 0;
        }
      }
    }
  o ? Ra(n, t, i) : r && Ra(n, r, s);
}
function Cm(n) {
  let e = n.domSelectionRange(), t = e.focusNode, i = e.focusOffset;
  if (!t) return;
  let r = ln(t), s, o;
  for (; ; )
    if (i < r) {
      if (!ne(t)) break;
      let a = t.childNodes[i];
      if (bs(a, 1))
        s = t, o = ++i;
      else
        break;
    } else {
      if (ku(t))
        break;
      {
        let a = t.nextSibling;
        for (; a && bs(a, 1); )
          s = a.parentNode, o = Xt(a) + 1, a = a.nextSibling;
        if (a)
          t = a, i = 0, r = ln(t);
        else {
          if (t = t.parentNode, t == n.dom) break;
          i = r = 0;
        }
      }
    }
  s && Ra(n, s, o);
}
function ku(n) {
  let e = n.pmViewDesc;
  return e && e.node && e.node.isBlock;
}
function Mm(n, e) {
  for (; n && e == n.childNodes.length && !_s(n); )
    e = Xt(n) + 1, n = n.parentNode;
  for (; n && e < n.childNodes.length; ) {
    let t = n.childNodes[e];
    if (Ot(t)) return t;
    if (ne(t) && t.contentEditable == "false") break;
    n = t, e = 0;
  }
}
function Em(n, e) {
  for (; n && !e && !_s(n); )
    e = Xt(n), n = n.parentNode;
  for (; n && e; ) {
    let t = n.childNodes[e - 1];
    if (Ot(t)) return t;
    if (ne(t) && t.contentEditable == "false") break;
    n = t, e = n.childNodes.length;
  }
}
function Ra(n, e, t) {
  if (!Ot(e)) {
    let o, a;
    (a = Mm(e, t)) ? (e = a, t = 0) : (o = Em(e, t)) && (e = o, t = o.nodeValue.length);
  }
  let i = n.domSelection(), r = n.domSelectionRange();
  if (!i) return;
  Po(r) ? i.collapse(e, t) : i.extend && (i.collapse(r.anchorNode, r.anchorOffset), i.extend(e, t)), n.domObserver.setCurSelection();
  let { state: s } = n;
  setTimeout(() => {
    n.state == s && yi(n);
  }, 50);
}
function Cc(n, e) {
  let t = n.state.doc.resolve(e);
  if (!(Zt || su) && t.parent.inlineContent) {
    let s = n.coordsAtPos(e);
    if (e > t.start()) {
      let o = n.coordsAtPos(e - 1), a = (o.top + o.bottom) / 2;
      if (a > s.top && a < s.bottom && Math.abs(o.left - s.left) > 1) return o.left < s.left ? "ltr" : "rtl";
    }
    if (e < t.end()) {
      let o = n.coordsAtPos(e + 1), a = (o.top + o.bottom) / 2;
      if (a > s.top && a < s.bottom && Math.abs(o.left - s.left) > 1) return o.left > s.left ? "ltr" : "rtl";
    }
  }
  let i = n.dom;
  for (let s = t.depth; s > 0; s--) if (t.node(s).isBlock) {
    i = n.nodeDOM(t.before(s)) || i;
    break;
  }
  return getComputedStyle(i).direction == "rtl" ? "rtl" : "ltr";
}
function Mc(n, e, t) {
  let i = n.state.selection;
  if (i instanceof de && !i.empty || t.indexOf("s") > -1 || Bn && t.indexOf("m") > -1) return !1;
  let { $from: r, $to: s } = i;
  if (!r.parent.inlineContent || n.endOfTextblock(e < 0 ? "up" : "down")) {
    let o = Ia(n.state, e);
    if (o && o instanceof re) return Ni(n, o);
  }
  if (!r.parent.inlineContent) {
    let o = e < 0 ? r : s, a = i instanceof An ? Me.near(o, e) : Me.findFrom(o, e);
    return a ? Ni(n, a) : !1;
  }
  return !1;
}
function Ec(n, e) {
  if (!(n.state.selection instanceof de)) return !0;
  let { $head: t, $anchor: i, empty: r } = n.state.selection;
  if (!t.sameParent(i)) return !0;
  if (!r) return !1;
  if (n.endOfTextblock(e > 0 ? "forward" : "backward")) return !0;
  let s = !t.textOffset && (e < 0 ? t.nodeBefore : t.nodeAfter);
  if (s && !s.isText) {
    let o = n.state.tr;
    return e < 0 ? o.delete(t.pos - s.nodeSize, t.pos) : o.delete(t.pos, t.pos + s.nodeSize), n.dispatch(o), !0;
  }
  return !1;
}
function Tc(n, e, t) {
  n.domObserver.stop(), e.contentEditable = t, n.domObserver.start();
}
function Tm(n) {
  if (!cn || n.state.selection.$head.parentOffset > 0) return !1;
  let { focusNode: e, focusOffset: t } = n.domSelectionRange();
  if (e && ne(e) && t == 0 && e.firstChild && ne(e.firstChild) && e.firstChild.contentEditable == "false") {
    let i = e.firstChild;
    Tc(n, i, "true"), setTimeout(() => Tc(n, i, "false"), 20);
  }
  return !1;
}
function Nm(n) {
  let e = "";
  return n.ctrlKey && (e += "c"), n.metaKey && (e += "m"), n.altKey && (e += "a"), n.shiftKey && (e += "s"), e;
}
function Om(n, e) {
  let t = e.keyCode, i = Nm(e);
  if (t == 8 || Bn && t == 72 && i == "c")
    return Ec(n, -1) || Er(n, -1);
  if (t == 46 && !e.shiftKey || Bn && t == 68 && i == "c")
    return Ec(n, 1) || Er(n, 1);
  if (t == 13 || t == 27)
    return !0;
  if (t == 37 || Bn && t == 66 && i == "c") {
    let r = t == 37 ? Cc(n, n.state.selection.from) == "ltr" ? -1 : 1 : -1;
    return Sc(n, r, i) || Er(n, r);
  } else if (t == 39 || Bn && t == 70 && i == "c") {
    let r = t == 39 ? Cc(n, n.state.selection.from) == "ltr" ? 1 : -1 : 1;
    return Sc(n, r, i) || Er(n, r);
  } else {
    if (t == 38 || Bn && t == 80 && i == "c")
      return Mc(n, -1, i) || Er(n, -1);
    if (t == 40 || Bn && t == 78 && i == "c")
      return Tm(n) || Mc(n, 1, i) || Er(n, 1);
    if (i == (Bn ? "m" : "c") && (t == 66 || t == 73 || t == 89 || t == 90))
      return !0;
  }
  return !1;
}
function tl(n, e) {
  n.someProp("transformCopied", (p) => {
    e = p(e, n);
  });
  let t = [], { content: i, openStart: r, openEnd: s } = e;
  for (; r > 1 && s > 1 && i.childCount == 1 && i.firstChild.childCount == 1; ) {
    r--, s--;
    let p = i.firstChild;
    t.push(p.type.name, p.attrs != p.type.defaultAttrs ? p.attrs : null), i = p.content;
  }
  let o = n.someProp("clipboardSerializer") || mr.fromSchema(n.state.schema), a = Eu(), l = a.createElement("div");
  l.appendChild(o.serializeFragment(i, { document: a }));
  let d = l.firstChild, u, f = 0;
  for (; d && ne(d) && (u = Mu[d.nodeName.toLowerCase()]); ) {
    for (let p = u.length - 1; p >= 0; p--) {
      let m = a.createElement(u[p]);
      for (; l.firstChild; ) m.appendChild(l.firstChild);
      l.appendChild(m), f++;
    }
    d = l.firstChild;
  }
  d && ne(d) && d.setAttribute("data-pm-slice", `${r} ${s}${f ? ` -${f}` : ""} ${JSON.stringify(t)}`);
  let h = n.someProp("clipboardTextSerializer", (p) => p(e, n)) || e.content.textBetween(0, e.content.size, `

`);
  return { dom: l, text: h, slice: e };
}
function wu(n, e, t, i, r) {
  let s = r.parent.type.spec.code, o, a;
  if (!t && !e) return null;
  let l = !!e && (i || s || !t);
  if (l) {
    if (n.someProp("transformPastedText", (h) => {
      e = h(e, s || i, n);
    }), s)
      return a = new U(N.from(n.state.schema.text(e.replace(/\r\n?/g, `
`))), 0, 0), n.someProp("transformPasted", (h) => {
        a = h(a, n, !0);
      }), a;
    let f = n.someProp("clipboardTextParser", (h) => h(e, r, i, n));
    if (f)
      a = f;
    else {
      let h = r.marks(), { schema: p } = n.state, m = mr.fromSchema(p);
      o = document.createElement("div"), e.split(/(?:\r\n?|\n)+/).forEach((b) => {
        let k = o.appendChild(document.createElement("p"));
        b && k.appendChild(m.serializeNode(p.text(b, h)));
      });
    }
  } else
    n.someProp("transformPastedHTML", (f) => {
      t = f(t, n);
    }), o = Im(t), Bo && Rm(o);
  let d = o && o.querySelector("[data-pm-slice]"), u = d && /^(\d+) (\d+)(?: -(\d+))? (.*)/.exec(d.getAttribute("data-pm-slice") || "");
  if (u && u[3]) for (let f = +u[3]; f > 0; f--) {
    let h = o.firstChild;
    for (; h && !ne(h); ) h = h.nextSibling;
    if (!h) break;
    o = h;
  }
  if (a || (a = (n.someProp("clipboardParser") || n.someProp("domParser") || Ri.fromSchema(n.state.schema)).parseSlice(o, { preserveWhitespace: !!(l || u), context: r, ruleFromNode(h) {
    return h.nodeName == "BR" && !h.nextSibling && h.parentNode && !Am.test(h.parentNode.nodeName) ? { ignore: !0 } : null;
  } })), u)
    a = Pm(Nc(a, +u[1], +u[2]), u[4]);
  else if (a = U.maxOpen(Dm(a.content, r), !0), a.openStart || a.openEnd) {
    let f = 0, h = 0;
    for (let p = a.content.firstChild; f < a.openStart && !p.type.spec.isolating; f++, p = p.firstChild)
      ;
    for (let p = a.content.lastChild; h < a.openEnd && !p.type.spec.isolating; h++, p = p.lastChild)
      ;
    a = Nc(a, f, h);
  }
  return n.someProp("transformPasted", (f) => {
    a = f(a, n, l);
  }), a;
}
const Am = /^(a|abbr|acronym|b|cite|code|del|em|i|ins|kbd|label|output|q|ruby|s|samp|span|strong|sub|sup|time|u|tt|var)$/i;
function Dm(n, e) {
  if (n.childCount < 2) return n;
  for (let t = e.depth; t >= 0; t--) {
    let r = e.node(t).contentMatchAt(e.index(t)), s, o = [];
    if (n.forEach((a) => {
      if (!o) return;
      let l = r.findWrapping(a.type), d;
      if (!l) return o = null;
      if (d = o.length && s.length && Su(l, s, a, o[o.length - 1], 0))
        o[o.length - 1] = d;
      else {
        o.length && (o[o.length - 1] = Cu(o[o.length - 1], s.length));
        let u = xu(a, l);
        o.push(u), r = r.matchType(u.type), s = l;
      }
    }), o) return N.from(o);
  }
  return n;
}
function xu(n, e, t = 0) {
  for (let i = e.length - 1; i >= t; i--) n = e[i].create(null, N.from(n));
  return n;
}
function Su(n, e, t, i, r) {
  if (r < n.length && r < e.length && n[r] == e[r]) {
    let s = Su(n, e, t, i.lastChild, r + 1);
    if (s) return i.copy(i.content.replaceChild(i.childCount - 1, s));
    if (i.contentMatchAt(i.childCount).matchType(r == n.length - 1 ? t.type : n[r + 1])) return i.copy(i.content.append(N.from(xu(t, n, r + 1))));
  }
}
function Cu(n, e) {
  if (e == 0) return n;
  let t = n.content.replaceChild(n.childCount - 1, Cu(n.lastChild, e - 1)), i = n.contentMatchAt(n.childCount).fillBefore(N.empty, !0);
  return n.copy(t.append(i));
}
function Pa(n, e, t, i, r, s) {
  let o = e < 0 ? n.firstChild : n.lastChild, a = o.content;
  return n.childCount > 1 && (s = 0), r < i - 1 && (a = Pa(a, e, t, i, r + 1, s)), r >= t && (a = e < 0 ? o.contentMatchAt(0).fillBefore(a, s <= r).append(a) : a.append(o.contentMatchAt(o.childCount).fillBefore(N.empty, !0))), n.replaceChild(e < 0 ? 0 : n.childCount - 1, o.copy(a));
}
function Nc(n, e, t) {
  return e < n.openStart && (n = new U(Pa(n.content, -1, e, n.openStart, 0, n.openEnd), e, n.openEnd)), t < n.openEnd && (n = new U(Pa(n.content, 1, t, n.openEnd, 0, 0), n.openStart, t)), n;
}
const Mu = { thead: ["table"], tbody: ["table"], tfoot: ["table"], caption: ["table"], colgroup: ["table"], col: ["table", "colgroup"], tr: ["table", "tbody"], td: ["table", "tbody", "tr"], th: ["table", "tbody", "tr"] };
function Eu() {
  return document.implementation.createHTMLDocument("title");
}
let rs = null;
function _m(n) {
  let e = window.trustedTypes;
  if (!e) return n;
  if (!rs) {
    if (rs = e.defaultPolicy) try {
      return rs.createHTML(n);
    } catch {
    }
    rs = e.createPolicy("ProseMirrorClipboard", { createHTML: (t) => t });
  }
  return rs.createHTML(n);
}
function Im(n) {
  let e = /^(\s*<meta [^>]*>)*/.exec(n);
  e && (n = n.slice(e[0].length));
  let t = Eu(), i = t.body, r = /<([a-z][^>\s]+)/i.exec(n), s;
  if ((s = r && Mu[r[1].toLowerCase()]) && (n = s.map((o) => "<" + o + ">").join("") + n + s.map((o) => "</" + o + ">").reverse().join("")), i.innerHTML = _m(n), s) for (let o = 0; o < s.length; o++) i = i.querySelector(s[o]) || i;
  for (let o = 0; o < t.styleSheets.length; o++) {
    let a = t.styleSheets[o];
    for (let l = 0; l < a.rules.length; l++) {
      let d = a.rules[l];
      if (d instanceof CSSStyleRule) {
        let u = i.querySelectorAll(d.selectorText);
        for (let f = 0; f < u.length; f++) u[f].style.cssText += d.style.cssText;
      }
    }
  }
  return i;
}
function Rm(n) {
  let e = n.querySelectorAll(Zt ? "span:not([class]):not([style])" : "span.Apple-converted-space");
  for (let t = 0; t < e.length; t++) {
    let i = e[t];
    i.childNodes.length == 1 && i.textContent == " " && i.parentNode && i.parentNode.replaceChild(n.ownerDocument.createTextNode(" "), i);
  }
}
function Pm(n, e) {
  if (!n.size) return n;
  let t = n.content.firstChild.type.schema, i;
  try {
    i = JSON.parse(e);
  } catch {
    return n;
  }
  let { content: r, openStart: s, openEnd: o } = n;
  for (let a = i.length - 2; a >= 0; a -= 2) {
    let l = t.nodes[i[a]];
    if (!l || l.hasRequiredAttrs()) break;
    try {
      r = N.from(l.create(i[a + 1], r));
    } catch {
      break;
    }
    s++, o++;
  }
  return new U(r, s, o);
}
const hn = {}, pn = {}, Bm = { touchstart: !0, touchmove: !0 };
class zm {
  constructor() {
    this.shiftKey = !1, this.mouseDown = null, this.lastKeyCode = null, this.lastKeyCodeTime = 0, this.lastKeyDispatched = !1, this.lastClick = { time: 0, x: 0, y: 0, type: "", button: 0 }, this.lastSelectionOrigin = null, this.lastSelectionTime = 0, this.lastIOSEnter = 0, this.lastIOSEnterFallbackTimeout = -1, this.lastFocus = 0, this.lastTouch = 0, this.lastChromeDelete = 0, this.composing = !1, this.compositionNode = null, this.composingTimeout = -1, this.compositionNodes = [], this.compositionEndedAt = -2e8, this.compositionID = 1, this.badSafariComposition = !1, this.compositionPendingChanges = 0, this.domChangeCount = 0, this.eventHandlers = /* @__PURE__ */ Object.create(null), this.hideSelectionGuard = null;
  }
}
function Lm(n) {
  for (let e in hn) {
    let t = hn[e];
    n.dom.addEventListener(e, n.input.eventHandlers[e] = (i) => {
      Vm(n, i) && !nl(n, i) && (n.editable || !(i.type in pn)) && t(n, i);
    }, Bm[e] ? { passive: !0 } : void 0);
  }
  cn && n.dom.addEventListener("input", () => null), Ba(n);
}
function vi(n, e) {
  n.input.lastSelectionOrigin = e, n.input.lastSelectionTime = Date.now();
}
function Fm(n) {
  n.input.mouseDown && n.input.mouseDown.done(), n.domObserver.stop();
  for (let e in n.input.eventHandlers) n.dom.removeEventListener(e, n.input.eventHandlers[e]);
  clearTimeout(n.input.composingTimeout), clearTimeout(n.input.lastIOSEnterFallbackTimeout);
}
function Ba(n) {
  n.someProp("handleDOMEvents", (e) => {
    for (let t in e) n.input.eventHandlers[t] || n.dom.addEventListener(t, n.input.eventHandlers[t] = (i) => nl(n, i));
  });
}
function nl(n, e) {
  return n.someProp("handleDOMEvents", (t) => {
    let i = t[e.type];
    return i ? i(n, e) || e.defaultPrevented : !1;
  });
}
function Vm(n, e) {
  if (!e.bubbles) return !0;
  if (e.defaultPrevented) return !1;
  for (let t = e.target; t != n.dom; t = t.parentNode) if (!t || t.nodeType == 11 || t.pmViewDesc && t.pmViewDesc.stopEvent(e)) return !1;
  return !0;
}
function jm(n, e) {
  !nl(n, e) && hn[e.type] && (n.editable || !(e.type in pn)) && hn[e.type](n, e);
}
function Ai(n, e) {
  let { input: t } = n;
  return t.lastKeyDispatched || n.composing ? !1 : (t.lastKeyDispatched = !0, typeof e == "string" && (e = Hp(e == "Backspace" ? 8 : 13, e)), n.someProp("handleKeyDown", (i) => i(n, e)));
}
pn.keydown = (n, e) => {
  let t = e;
  if (n.input.shiftKey = t.keyCode == 16 || t.shiftKey, !Au(n) && (n.input.lastKeyCode = t.keyCode, n.input.lastKeyCodeTime = Date.now(), n.input.lastKeyDispatched = !1, !(gi && Zt && t.keyCode == 13)))
    if (t.keyCode != 229 && n.domObserver.forceFlush(), Lr && t.keyCode == 13 && !t.ctrlKey && !t.altKey && !t.metaKey) {
      let i = Date.now();
      n.input.lastIOSEnter = i, n.input.lastIOSEnterFallbackTimeout = setTimeout(() => {
        n.input.lastIOSEnter == i && (Ai(n, "Enter"), n.input.lastIOSEnter = 0);
      }, 200);
    } else Ai(n, t) || Om(n, t) ? t.preventDefault() : vi(n, "key");
};
pn.keyup = (n, e) => {
  e.keyCode == 16 && (n.input.shiftKey = !1);
};
pn.keypress = (n, e) => {
  let t = e;
  if (Au(n) || !t.charCode || t.ctrlKey && !t.altKey || Bn && t.metaKey) return;
  if (n.someProp("handleKeyPress", (r) => r(n, t))) {
    t.preventDefault();
    return;
  }
  let i = n.state.selection;
  if (!(i instanceof de) || !i.$from.sameParent(i.$to)) {
    let r = String.fromCharCode(t.charCode), s = () => n.state.tr.insertText(r).scrollIntoView();
    !/[\r\n]/.test(r) && !n.someProp("handleTextInput", (o) => o(n, i.$from.pos, i.$to.pos, r, s)) && n.dispatch(s()), t.preventDefault();
  }
};
function Rs(n) {
  return { left: n.clientX, top: n.clientY };
}
function Wm(n, e) {
  let t = e.x - n.clientX, i = e.y - n.clientY;
  return t * t + i * i < 100;
}
function il(n, e, t, i, r) {
  if (i == -1) return !1;
  let s = n.state.doc.resolve(i);
  for (let o = s.depth + 1; o > 0; o--)
    if (n.someProp(e, (a) => o > s.depth ? a(n, t, s.nodeAfter, s.before(o), r, !0) : a(n, t, s.node(o), s.before(o), r, !1))) return !0;
  return !1;
}
function Ps(n, e, t) {
  if (n.focused || n.focus(), n.state.selection.eq(e)) return;
  let i = n.state.tr.setSelection(e);
  i.setMeta("pointer", !0), n.dispatch(i);
}
function Um(n, e) {
  if (e == -1) return !1;
  let t = n.state.doc.resolve(e), i = t.nodeAfter;
  return i && i.isAtom && re.isSelectable(i) ? (Ps(n, new re(t)), !0) : !1;
}
function qm(n, e) {
  if (e == -1) return !1;
  let t = n.state.selection, i, r;
  t instanceof re && (i = t.node);
  let s = n.state.doc.resolve(e);
  for (let o = s.depth + 1; o > 0; o--) {
    let a = o > s.depth ? s.nodeAfter : s.node(o);
    if (re.isSelectable(a)) {
      i && t.$from.depth > 0 && o >= t.$from.depth && s.before(t.$from.depth + 1) == t.$from.pos ? r = s.before(t.$from.depth) : r = s.before(o);
      break;
    }
  }
  return r != null ? (Ps(n, re.create(n.state.doc, r)), !0) : !1;
}
function Km(n, e, t, i, r) {
  return il(n, "handleClickOn", e, t, i) || n.someProp("handleClick", (s) => s(n, e, i)) || (r ? qm(n, t) : Um(n, t));
}
function Hm(n, e, t, i) {
  return il(n, "handleDoubleClickOn", e, t, i) || n.someProp("handleDoubleClick", (r) => r(n, e, i));
}
function Jm(n, e, t, i) {
  return il(n, "handleTripleClickOn", e, t, i) || n.someProp("handleTripleClick", (r) => r(n, e, i)) || Gm(n, t, i);
}
function Gm(n, e, t) {
  if (t.button != 0) return !1;
  let i = Tu(n, e, !0), r = n.state.doc;
  return i ? (Ps(n, i), i instanceof de && r.eq(n.state.doc) && (n.input.mouseDown = new Xm(n, i)), !0) : !1;
}
function Tu(n, e, t) {
  let i = n.state.doc;
  if (e == -1) return i.inlineContent ? de.create(i, 0, i.content.size) : null;
  let r = i.resolve(e);
  for (let s = r.depth + 1; s > 0; s--) {
    let o = s > r.depth ? r.nodeAfter : r.node(s), a = r.before(s);
    if (o.inlineContent) return de.create(i, a + 1, a + 1 + o.content.size);
    if (t && re.isSelectable(o)) return re.create(i, a);
  }
  return null;
}
function rl(n) {
  return xo(n);
}
const Nu = Bn ? "metaKey" : "ctrlKey";
hn.mousedown = (n, e) => {
  let t = e;
  n.input.shiftKey = t.shiftKey;
  let i = rl(n), r = Date.now(), s = "singleClick";
  r - n.input.lastClick.time < 500 && Wm(t, n.input.lastClick) && !t[Nu] && n.input.lastClick.button == t.button && (n.input.lastClick.type == "singleClick" ? s = "doubleClick" : n.input.lastClick.type == "doubleClick" && (s = "tripleClick")), n.input.lastClick = { time: r, x: t.clientX, y: t.clientY, type: s, button: t.button }, n.input.mouseDown && n.input.mouseDown.done();
  let o = n.posAtCoords(Rs(t));
  o && (s == "singleClick" ? n.input.mouseDown = new Ym(n, o, t, !!i) : (s == "doubleClick" ? Hm : Jm)(n, o.pos, o.inside, t) ? t.preventDefault() : vi(n, "pointer"));
};
class Ou {
  constructor(e) {
    this.view = e, this.mightDrag = null, e.root.addEventListener("mouseup", this.up = this.up.bind(this)), e.root.addEventListener("mousemove", this.move = this.move.bind(this));
  }
  up(e) {
    this.done();
  }
  move(e) {
    e.buttons == 0 && this.done();
  }
  done() {
    this.view.root.removeEventListener("mouseup", this.up), this.view.root.removeEventListener("mousemove", this.move), this.view.input.mouseDown == this && (this.view.input.mouseDown = null);
  }
  delaySelUpdate() {
    return !1;
  }
}
class Ym extends Ou {
  constructor(e, t, i, r) {
    super(e), this.pos = t, this.event = i, this.flushed = r, this.delayedSelectionSync = !1, this.startDoc = e.state.doc, this.selectNode = !!i[Nu], this.allowDefault = i.shiftKey;
    let s, o;
    if (t.inside > -1)
      s = e.state.doc.nodeAt(t.inside), o = t.inside;
    else {
      let u = e.state.doc.resolve(t.pos);
      s = u.parent, o = u.depth ? u.before() : 0;
    }
    const a = r ? null : i.target, l = a ? e.docView.nearestDesc(a, !0) : null;
    this.target = l && ne(l.nodeDOM) ? l.nodeDOM : null;
    let { selection: d } = e.state;
    i.button == 0 && (s.type.spec.draggable && s.type.spec.selectable !== !1 || d instanceof re && d.from <= o && d.to > o) && (this.mightDrag = { node: s, pos: o, addAttr: !!(this.target && !this.target.draggable), setUneditable: !!(this.target && Dn && !this.target.hasAttribute("contentEditable")) }), this.target && this.mightDrag && (this.mightDrag.addAttr || this.mightDrag.setUneditable) && (this.view.domObserver.stop(), this.mightDrag.addAttr && (this.target.draggable = !0), this.mightDrag.setUneditable && setTimeout(() => {
      this.view.input.mouseDown == this && this.target.setAttribute("contentEditable", "false");
    }, 20), this.view.domObserver.start()), vi(e, "pointer");
  }
  done() {
    super.done(), this.mightDrag && this.target && (this.view.domObserver.stop(), this.mightDrag.addAttr && this.target.removeAttribute("draggable"), this.mightDrag.setUneditable && this.target.removeAttribute("contentEditable"), this.view.domObserver.start()), this.delayedSelectionSync && setTimeout(() => {
      this.view.isDestroyed || yi(this.view);
    });
  }
  up(e) {
    if (this.done(), !this.view.dom.contains(e.target)) return;
    let t = this.pos;
    this.view.state.doc != this.startDoc && (t = this.view.posAtCoords(Rs(e))), this.updateAllowDefault(e), this.allowDefault || !t ? vi(this.view, "pointer") : Km(this.view, t.pos, t.inside, e, this.selectNode) ? e.preventDefault() : e.button == 0 && (this.flushed || cn && this.mightDrag && !this.mightDrag.node.isAtom || Zt && !this.view.state.selection.visible && Math.min(Math.abs(t.pos - this.view.state.selection.from), Math.abs(t.pos - this.view.state.selection.to)) <= 2) ? (Ps(this.view, Me.near(this.view.state.doc.resolve(t.pos))), e.preventDefault()) : vi(this.view, "pointer");
  }
  move(e) {
    this.updateAllowDefault(e), vi(this.view, "pointer"), super.move(e);
  }
  updateAllowDefault(e) {
    !this.allowDefault && (Math.abs(this.event.x - e.clientX) > 4 || Math.abs(this.event.y - e.clientY) > 4) && (this.allowDefault = !0);
  }
  delaySelUpdate() {
    return this.allowDefault ? (this.delayedSelectionSync = !0, !0) : !1;
  }
}
class Xm extends Ou {
  constructor(e, t) {
    super(e), this.startSelection = t, this.startDoc = e.state.doc;
  }
  move(e) {
    if (e.buttons == 0 || this.view.isDestroyed || !this.view.state.doc.eq(this.startDoc)) {
      this.done();
      return;
    }
    e.preventDefault(), vi(this.view, "pointer");
    let t = this.view.posAtCoords(Rs(e)), i = t && Tu(this.view, t.inside, !1);
    if (!i) return;
    let { doc: r } = this.view.state, s = this.startSelection, [o, a] = i.from < s.from ? [s.to, i.from] : [s.from, i.to];
    Ps(this.view, de.create(r, o, a));
  }
}
hn.touchstart = (n) => {
  n.input.lastTouch = Date.now(), rl(n), vi(n, "pointer");
};
hn.touchmove = (n) => {
  n.input.lastTouch = Date.now(), vi(n, "pointer");
};
hn.contextmenu = (n) => rl(n);
function Au(n, e) {
  return n.composing ? !0 : cn && Math.abs(Date.now() - n.input.compositionEndedAt) < 500 ? (n.input.compositionEndedAt = -2e8, !0) : !1;
}
const Qm = gi ? 5e3 : -1;
pn.compositionstart = pn.compositionupdate = (n) => {
  if (!n.composing) {
    n.domObserver.flush();
    let { state: e } = n, t = e.selection.$to;
    if (e.selection instanceof de && e.selection.empty && (e.storedMarks || !t.textOffset && t.parentOffset && t.nodeBefore.marks.some((i) => i.type.spec.inclusive === !1) || Zt && su && Zm(n)))
      n.markCursor = n.state.storedMarks || t.marks(), xo(n, !0), n.markCursor = null;
    else if (xo(n, !e.selection.empty), Dn && e.selection.empty && t.parentOffset && !t.textOffset && t.nodeBefore.marks.length) {
      let i = n.domSelectionRange();
      for (let r = i.focusNode, s = i.focusOffset; r && ne(r) && s != 0; ) {
        let o = s < 0 ? r.lastChild : r.childNodes[s - 1];
        if (!o) break;
        if (Ot(o)) {
          let a = n.domSelection();
          a && a.collapse(o, o.nodeValue.length);
          break;
        } else
          r = o, s = -1;
      }
    }
    n.input.composing = !0;
  }
  Du(n, Qm);
};
function Zm(n) {
  let { focusNode: e, focusOffset: t } = n.domSelectionRange();
  if (!e || !ne(e) || t >= e.childNodes.length) return !1;
  let i = e.childNodes[t];
  return ne(i) && i.contentEditable == "false";
}
pn.compositionend = (n, e) => {
  n.composing && (n.input.composing = !1, n.input.compositionEndedAt = Date.now(), n.input.compositionPendingChanges = n.domObserver.pendingRecords().length ? n.input.compositionID : 0, n.input.compositionNode = null, n.input.badSafariComposition ? n.domObserver.forceFlush() : n.input.compositionPendingChanges && Promise.resolve().then(() => n.domObserver.flush()), n.input.compositionID++, Du(n, 20));
};
function Du(n, e) {
  clearTimeout(n.input.composingTimeout), e > -1 && (n.input.composingTimeout = setTimeout(() => xo(n), e));
}
function _u(n) {
  for (n.composing && (n.input.composing = !1, n.input.compositionEndedAt = Date.now()); n.input.compositionNodes.length > 0; ) n.input.compositionNodes.pop().markParentsDirty();
}
function $m(n) {
  let e = n.domSelectionRange();
  if (!e.focusNode) return null;
  let t = Up(e.focusNode, e.focusOffset), i = qp(e.focusNode, e.focusOffset);
  if (t && i && t != i) {
    let r = i.pmViewDesc, s = n.domObserver.lastChangedTextNode;
    if (t == s || i == s) return s;
    if (!r || !r.isText(i.nodeValue))
      return i;
    if (n.input.compositionNode == i) {
      let o = t.pmViewDesc;
      if (!(!o || !o.isText(t.nodeValue))) return i;
    }
  }
  return t || i;
}
function xo(n, e = !1) {
  if (!(gi && n.domObserver.flushingSoon >= 0)) {
    if (n.domObserver.forceFlush(), _u(n), e || n.docView && n.docView.dirty) {
      let t = $a(n), i = n.state.selection;
      return t && !t.eq(i) ? n.dispatch(n.state.tr.setSelection(t)) : (n.markCursor || e) && !i.$from.node(i.$from.sharedDepth(i.to)).inlineContent ? n.dispatch(n.state.tr.deleteSelection()) : n.updateState(n.state), !0;
    }
    return !1;
  }
}
function eg(n, e) {
  if (!n.dom.parentNode) return;
  let t = n.dom.parentNode.appendChild(document.createElement("div"));
  t.appendChild(e), t.style.cssText = "position: fixed; left: -10000px; top: 10px";
  let i = getSelection(), r = document.createRange();
  r.selectNodeContents(e), n.dom.blur(), i.removeAllRanges(), i.addRange(r), setTimeout(() => {
    t.parentNode && t.parentNode.removeChild(t), n.focus();
  }, 50);
}
const Es = xn && Pi < 15 || Lr && Yp < 604;
hn.copy = pn.cut = (n, e) => {
  let t = e, i = n.state.selection, r = t.type == "cut";
  if (i.empty) return;
  let s = Es ? null : t.clipboardData, o = i.content(), { dom: a, text: l } = tl(n, o);
  s ? (t.preventDefault(), s.clearData(), s.setData("text/html", a.innerHTML), s.setData("text/plain", l)) : eg(n, a), r && n.dispatch(n.state.tr.deleteSelection().scrollIntoView().setMeta("uiEvent", "cut"));
};
function tg(n) {
  return n.openStart == 0 && n.openEnd == 0 && n.content.childCount == 1 ? n.content.firstChild : null;
}
function ng(n, e) {
  if (!n.dom.parentNode) return;
  let t = n.input.shiftKey || n.state.selection.$from.parent.type.spec.code, i = n.dom.parentNode.appendChild(document.createElement(t ? "textarea" : "div"));
  t || (i.contentEditable = "true"), i.style.cssText = "position: fixed; left: -10000px; top: 10px", i.focus();
  let r = n.input.shiftKey && n.input.lastKeyCode != 45;
  setTimeout(() => {
    n.focus(), i.parentNode && i.parentNode.removeChild(i), t ? Ts(n, i.value, null, r, e) : Ts(n, i.textContent, i.innerHTML, r, e);
  }, 50);
}
function Ts(n, e, t, i, r) {
  let s = wu(n, e, t, i, n.state.selection.$from);
  if (n.someProp("handlePaste", (l) => l(n, r, s || U.empty))) return !0;
  if (!s) return !1;
  let o = tg(s), a = o ? n.state.tr.replaceSelectionWith(o, i) : n.state.tr.replaceSelection(s);
  return n.dispatch(a.scrollIntoView().setMeta("paste", !0).setMeta("uiEvent", "paste")), !0;
}
function Iu(n) {
  let e = n.getData("text/plain") || n.getData("Text");
  if (e) return e;
  let t = n.getData("text/uri-list");
  return t ? t.replace(/\r?\n/g, " ") : "";
}
pn.paste = (n, e) => {
  let t = e;
  if (n.composing && !gi) return;
  let i = Es ? null : t.clipboardData, r = n.input.shiftKey && n.input.lastKeyCode != 45;
  i && Ts(n, Iu(i), i.getData("text/html"), r, t) ? t.preventDefault() : ng(n, t);
};
class Ru {
  constructor(e, t, i) {
    this.slice = e, this.move = t, this.node = i;
  }
}
const ig = Bn ? "altKey" : "ctrlKey";
function Pu(n, e) {
  let t;
  return n.someProp("dragCopies", (i) => {
    t = t || i(e);
  }), t != null ? !t : !e[ig];
}
hn.dragstart = (n, e) => {
  let t = e, i = n.input.mouseDown;
  if (i && i.done(), !t.dataTransfer) return;
  let r = n.state.selection, s = r.empty ? null : n.posAtCoords(Rs(t)), o;
  if (!(s && s.pos >= r.from && s.pos <= (r instanceof re ? r.to - 1 : r.to))) {
    if (i && i.mightDrag)
      o = re.create(n.state.doc, i.mightDrag.pos);
    else if (t.target && ne(t.target)) {
      let f = n.docView.nearestDesc(t.target, !0);
      f && f.node.type.spec.draggable && f != n.docView && (o = re.create(n.state.doc, f.posBefore));
    }
  }
  let a = (o || n.state.selection).content(), { dom: l, text: d, slice: u } = tl(n, a);
  (!t.dataTransfer.files.length || !Zt || ru > 120) && t.dataTransfer.clearData(), t.dataTransfer.setData(Es ? "Text" : "text/html", l.innerHTML), t.dataTransfer.effectAllowed = "copyMove", Es || t.dataTransfer.setData("text/plain", d), n.dragging = new Ru(u, Pu(n, t), o);
};
hn.dragend = (n) => {
  let e = n.dragging;
  window.setTimeout(() => {
    n.dragging == e && (n.dragging = null);
  }, 50);
};
pn.dragover = pn.dragenter = (n, e) => e.preventDefault();
pn.drop = (n, e) => {
  try {
    rg(n, e, n.dragging);
  } finally {
    n.dragging = null;
  }
};
function rg(n, e, t) {
  if (!e.dataTransfer) return;
  let i = n.posAtCoords(Rs(e));
  if (!i) return;
  let r = n.state.doc.resolve(i.pos), s = t && t.slice;
  s ? n.someProp("transformPasted", (p) => {
    s = p(s, n, !1);
  }) : s = wu(n, Iu(e.dataTransfer), Es ? null : e.dataTransfer.getData("text/html"), !1, r);
  let o = !!(t && Pu(n, e));
  if (n.someProp("handleDrop", (p) => p(n, e, s || U.empty, o))) {
    e.preventDefault();
    return;
  }
  if (!s) return;
  e.preventDefault();
  let a = s ? lp(n.state.doc, r.pos, s) : r.pos;
  a == null && (a = r.pos);
  let l = n.state.tr;
  if (o) {
    let { node: p } = t;
    p ? p.replace(l) : l.deleteSelection();
  }
  let d = l.mapping.map(a), u = s.openStart == 0 && s.openEnd == 0 && s.content.childCount == 1, f = l.doc;
  if (u ? l.replaceRangeWith(d, d, s.content.firstChild) : l.replaceRange(d, d, s), l.doc.eq(f)) return;
  let h = l.doc.resolve(d);
  if (u && re.isSelectable(s.content.firstChild) && h.nodeAfter && h.nodeAfter.sameMarkup(s.content.firstChild))
    l.setSelection(new re(h));
  else {
    let p = l.mapping.map(a);
    l.mapping.maps[l.mapping.maps.length - 1].forEach((m, b, k, x) => p = x), l.setSelection(el(n, h, l.doc.resolve(p)));
  }
  n.focus(), n.dispatch(l.setMeta("uiEvent", "drop"));
}
hn.focus = (n) => {
  if (n.input.lastFocus = Date.now(), !n.focused) {
    n.domObserver.stop(), n.dom.classList.add("ProseMirror-focused"), n.domObserver.start(), n.focused = !0;
    let e = n.domSelectionRange();
    if (!n.domObserver.currentSelection.eq(e)) {
      let { focusNode: t, focusOffset: i } = e;
      setTimeout(() => {
        let r = n.domSelectionRange();
        r.focusNode == t && r.focusOffset == i && n.docView && n.hasFocus() && yi(n);
      }, 20);
    }
  }
};
hn.blur = (n, e) => {
  let t = e;
  n.focused && (n.domObserver.stop(), n.dom.classList.remove("ProseMirror-focused"), n.domObserver.start(), t.relatedTarget && n.dom.contains(t.relatedTarget) && n.domObserver.currentSelection.clear(), n.focused = !1);
};
hn.beforeinput = (n, e) => {
  if (gi && e.inputType == "deleteContentBackward") {
    n.domObserver.flushSoon();
    let { domChangeCount: i } = n.input;
    setTimeout(() => {
      if (n.input.domChangeCount != i || n.domObserver.pendingRecords().length || (n.dom.blur(), n.focus(), Ai(n, "Backspace"))) return;
      let { $cursor: r } = n.state.selection;
      r && r.pos > 0 && n.dispatch(n.state.tr.delete(r.pos - 1, r.pos).scrollIntoView());
    }, 50);
  }
};
for (let n in pn) hn[n] = pn[n];
function Ns(n, e) {
  if (n == e) return !0;
  for (let t in n) if (n[t] !== e[t]) return !1;
  for (let t in e) if (!(t in n)) return !1;
  return !0;
}
class za {
  constructor(e) {
    this.frag = e, this.index = 0, this.off = 0;
  }
  nodeAt(e) {
    for (; this.off <= e && this.index < this.frag.childCount; ) {
      let t = this.frag.child(this.index);
      if (this.off == e) return t;
      this.off += t.nodeSize, this.index++;
    }
    return null;
  }
}
class So {
  constructor(e, t) {
    this.toDOM = e, this.spec = t || ar, this.side = this.spec.side || 0;
  }
  map(e, t, i, r) {
    let { pos: s, deleted: o } = e.mapResult(t.from + r, this.side < 0 ? -1 : 1);
    return o ? null : new Hn(s - i, s - i, this);
  }
  valid() {
    return !0;
  }
  eq(e) {
    return this == e || e instanceof So && (this.spec.key && this.spec.key == e.spec.key || this.toDOM == e.toDOM && Ns(this.spec, e.spec));
  }
  destroy(e) {
    this.spec.destroy && this.spec.destroy(e);
  }
}
class Li {
  constructor(e, t) {
    this.attrs = e, this.spec = t || ar;
  }
  map(e, t, i, r) {
    let s = e.map(t.from + r, this.spec.inclusiveStart ? -1 : 1) - i, o = e.map(t.to + r, this.spec.inclusiveEnd ? 1 : -1) - i;
    return s >= o ? null : new Hn(s, o, this);
  }
  valid(e, t) {
    return t.from < t.to;
  }
  eq(e) {
    return this == e || e instanceof Li && Ns(this.attrs, e.attrs) && Ns(this.spec, e.spec);
  }
  static is(e) {
    return e.type instanceof Li;
  }
  destroy() {
  }
}
class sl {
  constructor(e, t) {
    this.attrs = e, this.spec = t || ar;
  }
  map(e, t, i, r) {
    let s = e.mapResult(t.from + r, 1);
    if (s.deleted) return null;
    let o = e.mapResult(t.to + r, -1);
    return o.deleted || o.pos <= s.pos ? null : new Hn(s.pos - i, o.pos - i, this);
  }
  valid(e, t, i) {
    let r = i.nodeAt(t.from);
    return !!r && !r.isText && t.from + r.nodeSize == t.to;
  }
  eq(e) {
    return this == e || e instanceof sl && Ns(this.attrs, e.attrs) && Ns(this.spec, e.spec);
  }
  destroy() {
  }
}
class Hn {
  constructor(e, t, i) {
    this.from = e, this.to = t, this.type = i;
  }
  copy(e, t) {
    return new Hn(e, t, this.type);
  }
  eq(e, t = 0) {
    return this.type.eq(e.type) && this.from + t == e.from && this.to + t == e.to;
  }
  map(e, t, i) {
    return this.type.map(e, this, t, i);
  }
  static widget(e, t, i) {
    return new Hn(e, e, new So(t, i));
  }
  static inline(e, t, i, r) {
    return new Hn(e, t, new Li(i, r));
  }
  static node(e, t, i, r) {
    return new Hn(e, t, new sl(i, r));
  }
  get spec() {
    return this.type.spec;
  }
  get inline() {
    return this.type instanceof Li;
  }
  get widget() {
    return this.type instanceof So;
  }
}
const Ar = [], ar = {};
class ht {
  constructor(e, t) {
    this.local = e.length ? e : Ar, this.children = t.length ? t : Ar;
  }
  static create(e, t) {
    return t.length ? Co(t, e, 0, ar) : an;
  }
  find(e, t, i) {
    let r = [];
    return this.findInner(e ?? 0, t ?? 1e9, r, 0, i), r;
  }
  findInner(e, t, i, r, s) {
    for (let o = 0; o < this.local.length; o++) {
      let a = this.local[o];
      a.from <= t && a.to >= e && (!s || s(a.spec)) && i.push(a.copy(a.from + r, a.to + r));
    }
    for (let o = 0; o < this.children.length; o += 3)
      if (this.children[o] < t && this.children[o + 1] > e) {
        let a = this.children[o] + 1;
        this.children[o + 2].findInner(e - a, t - a, i, r + a, s);
      }
  }
  map(e, t, i) {
    return this == an || e.maps.length == 0 ? this : this.mapInner(e, t, 0, 0, i || ar);
  }
  mapInner(e, t, i, r, s) {
    let o;
    if (this.local.length) {
      let a = new za(t.content);
      for (let l = 0; l < this.local.length; l++) {
        let d = this.local[l].map(e, i, r);
        d && d.type.valid(t, d, a) ? (o || (o = [])).push(d) : s.onRemove && s.onRemove(this.local[l].spec);
      }
    }
    return this.children.length ? sg(this.children, o || [], e, t, i, r, s) : o ? new ht(o.sort(lr), Ar) : an;
  }
  add(e, t) {
    return t.length ? this == an ? ht.create(e, t) : this.addInner(e, t, 0) : this;
  }
  addInner(e, t, i) {
    let r, s = 0;
    e.forEach((a, l) => {
      let d = l + i, u;
      if (u = zu(t, a, d)) {
        for (r || (r = this.children.slice()); s < r.length && r[s] < l; ) s += 3;
        r[s] == l ? r[s + 2] = r[s + 2].addInner(a, u, d + 1) : r.splice(s, 0, l, l + a.nodeSize, Co(u, a, d + 1, ar)), s += 3;
      }
    });
    let o = Bu(s ? Lu(t) : t, -i);
    if (o.length) {
      let a = new za(e.content);
      for (let l = 0; l < o.length; l++) o[l].type.valid(e, o[l], a) || o.splice(l--, 1);
    }
    return new ht(o.length ? this.local.concat(o).sort(lr) : this.local, r || this.children);
  }
  remove(e) {
    return e.length == 0 || this == an ? this : this.removeInner(e, 0);
  }
  removeInner(e, t) {
    let i = this.children, r = this.local;
    for (let s = 0; s < i.length; s += 3) {
      let o, a = i[s] + t, l = i[s + 1] + t;
      for (let u = 0, f; u < e.length; u++) (f = e[u]) && f.from > a && f.to < l && (e[u] = null, (o || (o = [])).push(f));
      if (!o) continue;
      i == this.children && (i = this.children.slice());
      let d = i[s + 2].removeInner(o, a + 1);
      d != an ? i[s + 2] = d : (i.splice(s, 3), s -= 3);
    }
    if (r.length) {
      for (let s = 0, o; s < e.length; s++) if (o = e[s])
        for (let a = 0; a < r.length; a++) r[a].eq(o, t) && (r == this.local && (r = this.local.slice()), r.splice(a--, 1));
    }
    return i == this.children && r == this.local ? this : r.length || i.length ? new ht(r, i) : an;
  }
  forChild(e, t) {
    if (this == an) return this;
    if (t.isLeaf) return ht.empty;
    let i, r;
    for (let a = 0; a < this.children.length; a += 3) if (this.children[a] >= e) {
      this.children[a] == e && (i = this.children[a + 2]);
      break;
    }
    let s = e + 1, o = s + t.content.size;
    for (let a = 0; a < this.local.length; a++) {
      let l = this.local[a];
      if (l.from < o && l.to > s && l.type instanceof Li) {
        let d = Math.max(s, l.from) - s, u = Math.min(o, l.to) - s;
        d < u && (r || (r = [])).push(l.copy(d, u));
      }
    }
    if (r) {
      let a = new ht(r.sort(lr), Ar);
      return i ? new Di([a, i]) : a;
    }
    return i || an;
  }
  eq(e) {
    if (this == e) return !0;
    if (!(e instanceof ht) || this.local.length != e.local.length || this.children.length != e.children.length) return !1;
    for (let t = 0; t < this.local.length; t++) if (!this.local[t].eq(e.local[t])) return !1;
    for (let t = 0; t < this.children.length; t += 3) if (this.children[t] != e.children[t] || this.children[t + 1] != e.children[t + 1] || !this.children[t + 2].eq(e.children[t + 2])) return !1;
    return !0;
  }
  locals(e) {
    return ol(this.localsInner(e));
  }
  localsInner(e) {
    if (this == an) return Ar;
    if (e.inlineContent || !this.local.some(Li.is)) return this.local;
    let t = [];
    for (let i = 0; i < this.local.length; i++)
      this.local[i].type instanceof Li || t.push(this.local[i]);
    return t;
  }
  forEachSet(e) {
    e(this);
  }
}
ht.empty = new ht([], []);
ht.removeOverlap = ol;
const an = ht.empty;
class Di {
  constructor(e) {
    this.members = e;
  }
  map(e, t) {
    const i = this.members.map((r) => r.map(e, t, ar));
    return Di.from(i);
  }
  forChild(e, t) {
    if (t.isLeaf) return ht.empty;
    let i = [];
    for (let r = 0; r < this.members.length; r++) {
      let s = this.members[r].forChild(e, t);
      s != an && (s instanceof Di ? i = i.concat(s.members) : i.push(s));
    }
    return Di.from(i);
  }
  eq(e) {
    if (!(e instanceof Di) || e.members.length != this.members.length) return !1;
    for (let t = 0; t < this.members.length; t++) if (!this.members[t].eq(e.members[t])) return !1;
    return !0;
  }
  locals(e) {
    let t, i = !0;
    for (let r = 0; r < this.members.length; r++) {
      let s = this.members[r].localsInner(e);
      if (s.length)
        if (!t)
          t = s;
        else {
          i && (t = t.slice(), i = !1);
          for (let o = 0; o < s.length; o++) t.push(s[o]);
        }
    }
    return t ? ol(i ? t : t.sort(lr)) : Ar;
  }
  static from(e) {
    switch (e.length) {
      case 0:
        return an;
      case 1:
        return e[0];
      default:
        return new Di(e.every((t) => t instanceof ht) ? e : e.reduce((t, i) => t.concat(i instanceof ht ? i : i.members), []));
    }
  }
  forEachSet(e) {
    for (let t = 0; t < this.members.length; t++) this.members[t].forEachSet(e);
  }
}
function sg(n, e, t, i, r, s, o) {
  let a = n.slice();
  for (let d = 0, u = s; d < t.maps.length; d++) {
    let f = 0;
    t.maps[d].forEach((h, p, m, b) => {
      let k = b - m - (p - h);
      for (let x = 0; x < a.length; x += 3) {
        let z = a[x + 1];
        if (z < 0 || h > z + u - f) continue;
        let B = a[x] + u - f;
        p >= B ? a[x + 1] = h <= B ? -2 : -1 : h >= u && k && (a[x] += k, a[x + 1] += k);
      }
      f += k;
    }), u = t.maps[d].map(u, -1);
  }
  let l = !1;
  for (let d = 0; d < a.length; d += 3) if (a[d + 1] < 0) {
    if (a[d + 1] == -2) {
      l = !0, a[d + 1] = -1;
      continue;
    }
    let u = t.map(n[d] + s), f = u - r;
    if (f < 0 || f >= i.content.size) {
      l = !0;
      continue;
    }
    let h = t.map(n[d + 1] + s, -1), p = h - r, { index: m, offset: b } = i.content.findIndex(f), k = i.maybeChild(m);
    if (k && b == f && b + k.nodeSize == p) {
      let x = a[d + 2].mapInner(t, k, u + 1, n[d] + s + 1, o);
      x != an ? (a[d] = f, a[d + 1] = p, a[d + 2] = x) : (a[d + 1] = -2, l = !0);
    } else
      l = !0;
  }
  if (l) {
    let d = og(a, n, e, t, r, s, o), u = Co(d, i, 0, o);
    e = u.local;
    for (let f = 0; f < a.length; f += 3) a[f + 1] < 0 && (a.splice(f, 3), f -= 3);
    for (let f = 0, h = 0; f < u.children.length; f += 3) {
      let p = u.children[f];
      for (; h < a.length && a[h] < p; ) h += 3;
      a.splice(h, 0, u.children[f], u.children[f + 1], u.children[f + 2]);
    }
  }
  return new ht(e.sort(lr), a);
}
function Bu(n, e) {
  if (!e || !n.length) return n;
  let t = [];
  for (let i = 0; i < n.length; i++) {
    let r = n[i];
    t.push(new Hn(r.from + e, r.to + e, r.type));
  }
  return t;
}
function og(n, e, t, i, r, s, o) {
  function a(l, d) {
    for (let u = 0; u < l.local.length; u++) {
      let f = l.local[u].map(i, r, d);
      f ? t.push(f) : o.onRemove && o.onRemove(l.local[u].spec);
    }
    for (let u = 0; u < l.children.length; u += 3) a(l.children[u + 2], l.children[u] + d + 1);
  }
  for (let l = 0; l < n.length; l += 3) n[l + 1] == -1 && a(n[l + 2], e[l] + s + 1);
  return t;
}
function zu(n, e, t) {
  if (e.isLeaf) return null;
  let i = t + e.nodeSize, r = null;
  for (let s = 0, o; s < n.length; s++)
    (o = n[s]) && o.from > t && o.to < i && ((r || (r = [])).push(o), n[s] = null);
  return r;
}
function Lu(n) {
  let e = [];
  for (let t = 0; t < n.length; t++) n[t] != null && e.push(n[t]);
  return e;
}
function Co(n, e, t, i) {
  let r = [], s = !1;
  e.forEach((a, l) => {
    let d = zu(n, a, l + t);
    if (d) {
      s = !0;
      let u = Co(d, a, t + l + 1, i);
      u != an && r.push(l, l + a.nodeSize, u);
    }
  });
  let o = Bu(s ? Lu(n) : n, -t).sort(lr);
  if (o.length) {
    let a = new za(e.content);
    for (let l = 0; l < o.length; l++) o[l].type.valid(e, o[l], a) || (i.onRemove && i.onRemove(o[l].spec), o.splice(l--, 1));
  }
  return o.length || r.length ? new ht(o, r) : an;
}
function lr(n, e) {
  return n.from - e.from || n.to - e.to;
}
function ol(n) {
  let e = n;
  for (let t = 0; t < e.length - 1; t++) {
    let i = e[t];
    if (i.from != i.to) for (let r = t + 1; r < e.length; r++) {
      let s = e[r];
      if (s.from == i.from) {
        s.to != i.to && (e == n && (e = n.slice()), e[r] = s.copy(s.from, i.to), Oc(e, r + 1, s.copy(i.to, s.to)));
        continue;
      } else {
        s.from < i.to && (e == n && (e = n.slice()), e[t] = i.copy(i.from, s.from), Oc(e, r, i.copy(s.from, i.to)));
        break;
      }
    }
  }
  return e;
}
function Oc(n, e, t) {
  for (; e < n.length && lr(t, n[e]) > 0; ) e++;
  n.splice(e, 0, t);
}
function ua(n) {
  let e = [];
  return n.someProp("decorations", (t) => {
    let i = t(n.state);
    i && i != an && e.push(i);
  }), n.cursorWrapper && e.push(ht.create(n.state.doc, [n.cursorWrapper.deco])), Di.from(e);
}
const ag = { childList: !0, characterData: !0, characterDataOldValue: !0, attributes: !0, attributeOldValue: !0, subtree: !0 }, lg = xn && Pi <= 11;
class cg {
  constructor() {
    this.anchorNode = null, this.anchorOffset = 0, this.focusNode = null, this.focusOffset = 0;
  }
  set(e) {
    this.anchorNode = e.anchorNode, this.anchorOffset = e.anchorOffset, this.focusNode = e.focusNode, this.focusOffset = e.focusOffset;
  }
  clear() {
    this.anchorNode = this.focusNode = null;
  }
  eq(e) {
    return e.anchorNode == this.anchorNode && e.anchorOffset == this.anchorOffset && e.focusNode == this.focusNode && e.focusOffset == this.focusOffset;
  }
}
class dg {
  constructor(e, t) {
    this.view = e, this.handleDOMChange = t, this.queue = [], this.flushingSoon = -1, this.observer = null, this.currentSelection = new cg(), this.onCharData = null, this.suppressingSelectionUpdates = !1, this.lastChangedTextNode = null, this.observer = window.MutationObserver && new window.MutationObserver((i) => {
      for (let r = 0; r < i.length; r++) this.queue.push(i[r]);
      xn && Pi <= 11 && i.some((r) => r.type == "childList" && r.removedNodes.length || r.type == "characterData" && r.oldValue.length > r.target.nodeValue.length) ? this.flushSoon() : cn && e.composing && i.some((r) => r.type == "childList" && r.target.nodeName == "TR") ? (e.input.badSafariComposition = !0, this.flushSoon()) : this.flush();
    }), lg && (this.onCharData = (i) => {
      this.queue.push({ target: i.target, type: "characterData", oldValue: i.prevValue }), this.flushSoon();
    }), this.onSelectionChange = this.onSelectionChange.bind(this);
  }
  flushSoon() {
    this.flushingSoon < 0 && (this.flushingSoon = window.setTimeout(() => {
      this.flushingSoon = -1, this.flush();
    }, 20));
  }
  forceFlush() {
    this.flushingSoon > -1 && (window.clearTimeout(this.flushingSoon), this.flushingSoon = -1, this.flush());
  }
  start() {
    this.observer && (this.observer.takeRecords(), this.observer.observe(this.view.dom, ag)), this.onCharData && this.view.dom.addEventListener("DOMCharacterDataModified", this.onCharData), this.connectSelection();
  }
  stop() {
    if (this.observer) {
      let e = this.observer.takeRecords();
      if (e.length) {
        for (let t = 0; t < e.length; t++) this.queue.push(e[t]);
        window.setTimeout(() => this.flush(), 20);
      }
      this.observer.disconnect();
    }
    this.onCharData && this.view.dom.removeEventListener("DOMCharacterDataModified", this.onCharData), this.disconnectSelection();
  }
  connectSelection() {
    this.view.dom.ownerDocument.addEventListener("selectionchange", this.onSelectionChange);
  }
  disconnectSelection() {
    this.view.dom.ownerDocument.removeEventListener("selectionchange", this.onSelectionChange);
  }
  suppressSelectionUpdates() {
    this.suppressingSelectionUpdates = !0, setTimeout(() => this.suppressingSelectionUpdates = !1, 50);
  }
  onSelectionChange() {
    if (xc(this.view)) {
      if (this.suppressingSelectionUpdates) return yi(this.view);
      if (xn && Pi <= 11 && !this.view.state.selection.empty) {
        let e = this.view.domSelectionRange();
        if (e.focusNode && ur(e.focusNode, e.focusOffset, e.anchorNode, e.anchorOffset)) return this.flushSoon();
      }
      this.flush();
    }
  }
  setCurSelection() {
    this.currentSelection.set(this.view.domSelectionRange());
  }
  ignoreSelectionChange(e) {
    if (!e.focusNode) return !0;
    let t = /* @__PURE__ */ new Set(), i;
    for (let s = e.focusNode; s; s = zr(s)) t.add(s);
    for (let s = e.anchorNode; s; s = zr(s)) if (t.has(s)) {
      i = s;
      break;
    }
    let r = i && this.view.docView.nearestDesc(i);
    if (r && r.ignoreMutation({ type: "selection", target: Ot(i) ? i.parentNode : i }))
      return this.setCurSelection(), !0;
  }
  pendingRecords() {
    if (this.observer) for (let e of this.observer.takeRecords()) this.queue.push(e);
    return this.queue;
  }
  flush() {
    let { view: e } = this;
    if (!e.docView || this.flushingSoon > -1) return;
    let t = this.pendingRecords();
    t.length && (this.queue = []);
    let i, r = !1;
    !this.suppressingSelectionUpdates && xc(e) && (i = e.domSelectionRange(), r = !this.currentSelection.eq(i) && !this.ignoreSelectionChange(i));
    let s = -1, o = -1, a = !1, l = [];
    if (e.editable)
      for (let u = 0; u < t.length; u++) {
        let f = this.registerMutation(t[u], l);
        f && (s = s < 0 ? f.from : Math.min(f.from, s), o = o < 0 ? f.to : Math.max(f.to, o), f.typeOver && (a = !0));
      }
    if (l.some((u) => u.nodeName == "BR") && (e.input.lastKeyCode == 8 || e.input.lastKeyCode == 46 || Zt && (e.composing || e.input.compositionEndedAt > Date.now() - 50) && t.some((u) => u.type == "childList" && u.removedNodes.length))) {
      for (let u of l) if (u.nodeName == "BR" && u.parentNode) {
        let f = u.nextSibling;
        for (; f && ne(f); ) {
          if (f.contentEditable == "false") {
            u.parentNode.removeChild(u);
            break;
          }
          f = f.firstChild;
        }
      }
    } else if (Dn && l.length) {
      let u = l.filter((f) => f.nodeName == "BR");
      if (u.length == 2) {
        let [f, h] = u;
        f.parentNode && f.parentNode.parentNode == h.parentNode ? h.remove() : f.remove();
      } else {
        let { focusNode: f } = this.currentSelection;
        for (let h of u) {
          let p = h.parentNode;
          p && p.nodeName == "LI" && (!f || hg(e, f) != p) && h.remove();
        }
      }
    }
    let d = null;
    s < 0 && r && e.input.lastFocus > Date.now() - 200 && Math.max(e.input.lastTouch, e.input.lastClick.time) < Date.now() - 300 && Po(i) && (d = $a(e)) && d.eq(Me.near(e.state.doc.resolve(0), 1)) ? (e.input.lastFocus = 0, yi(e), this.currentSelection.set(i), e.scrollToSelection()) : (s > -1 || r) && (s > -1 && (e.docView.markDirty(s, o), ug(e)), e.input.badSafariComposition && (e.input.badSafariComposition = !1, pg(e, l)), this.handleDOMChange(s, o, a, l), e.docView && e.docView.dirty ? e.updateState(e.state) : i && !this.currentSelection.eq(i) && yi(e), i && this.currentSelection.set(i));
  }
  registerMutation(e, t) {
    if (t.indexOf(e.target) > -1) return null;
    let i = this.view.docView.nearestDesc(e.target);
    if (e.type == "attributes" && (i == this.view.docView || e.attributeName == "contenteditable" || e.attributeName == "style" && !e.oldValue && !e.target.getAttribute("style")) || !i || i.ignoreMutation(e)) return null;
    if (e.type == "childList") {
      for (let u = 0; u < e.addedNodes.length; u++) {
        let f = e.addedNodes[u];
        t.push(f), Ot(f) && (this.lastChangedTextNode = f);
      }
      if (i.contentDOM && i.contentDOM != i.dom && !i.contentDOM.contains(e.target)) return { from: i.posBefore, to: i.posAfter };
      let r = e.previousSibling, s = e.nextSibling;
      if (xn && Pi <= 11 && e.addedNodes.length)
        for (let u = 0; u < e.addedNodes.length; u++) {
          let { previousSibling: f, nextSibling: h } = e.addedNodes[u];
          (!f || Array.prototype.indexOf.call(e.addedNodes, f) < 0) && (r = f), (!h || Array.prototype.indexOf.call(e.addedNodes, h) < 0) && (s = h);
        }
      let o = r && r.parentNode == e.target ? Xt(r) + 1 : 0, a = i.localPosFromDOM(e.target, o, -1), l = s && s.parentNode == e.target ? Xt(s) : e.target.childNodes.length, d = i.localPosFromDOM(e.target, l, 1);
      return { from: a, to: d };
    } else return e.type == "attributes" ? { from: i.posAtStart - i.border, to: i.posAtEnd + i.border } : (this.lastChangedTextNode = e.target, { from: i.posAtStart, to: i.posAtEnd, typeOver: e.target.nodeValue == e.oldValue });
  }
}
let Ac = /* @__PURE__ */ new WeakMap(), Dc = !1;
function ug(n) {
  if (!Ac.has(n) && (Ac.set(n, null), ["normal", "nowrap", "pre-line"].indexOf(getComputedStyle(n.dom).whiteSpace) !== -1)) {
    if (n.requiresGeckoHackNode = Dn, Dc) return;
    console.warn("ProseMirror expects the CSS white-space property to be set, preferably to 'pre-wrap'. It is recommended to load style/prosemirror.css from the prosemirror-view package."), Dc = !0;
  }
}
function _c(n, e) {
  let t = e.startContainer, i = e.startOffset, r = e.endContainer, s = e.endOffset, o = n.domAtPos(n.state.selection.anchor);
  return ur(o.node, o.offset, r, s) && ([t, i, r, s] = [r, s, t, i]), { anchorNode: t, anchorOffset: i, focusNode: r, focusOffset: s };
}
function fg(n, e) {
  if (e.getComposedRanges) {
    let r = e.getComposedRanges(n.root)[0];
    if (r) return _c(n, r);
  }
  let t;
  function i(r) {
    r.preventDefault(), r.stopImmediatePropagation(), t = r.getTargetRanges()[0];
  }
  return n.dom.addEventListener("beforeinput", i, !0), document.execCommand("indent"), n.dom.removeEventListener("beforeinput", i, !0), t ? _c(n, t) : null;
}
function hg(n, e) {
  for (let t = e.parentNode; t && t != n.dom; t = t.parentNode) {
    let i = n.docView.nearestDesc(t, !0);
    if (i && i.node.isBlock) return t;
  }
  return null;
}
function pg(n, e) {
  var t;
  let { focusNode: i, focusOffset: r } = n.domSelectionRange();
  for (let s of e)
    if (((t = s.parentNode) === null || t === void 0 ? void 0 : t.nodeName) == "TR") {
      let o = s.nextSibling;
      for (; o && o.nodeName != "TD" && o.nodeName != "TH"; ) o = o.nextSibling;
      if (o) {
        let a = o;
        for (; ; ) {
          let l = a.firstChild;
          if (!l || !ne(l) || l.contentEditable == "false" || /^(BR|IMG)$/.test(l.nodeName)) break;
          a = l;
        }
        a.insertBefore(s, a.firstChild), i == s && n.domSelection().collapse(s, r);
      } else
        s.parentNode.removeChild(s);
    }
}
function mg(n, e, t, i) {
  let { node: r, fromOffset: s, toOffset: o, from: a, to: l } = n.docView.parseRange(e, t), d = n.domSelectionRange(), u, f = d.anchorNode;
  if (f && fr(n.dom, f) && (u = [{ node: f, offset: d.anchorOffset }], Po(d) || u.push({ node: d.focusNode, offset: d.focusOffset })), Zt && n.input.lastKeyCode === 8)
    for (let x = o; x > s; x--) {
      let z = r.childNodes[x - 1], B = z.pmViewDesc;
      if (z.nodeName == "BR" && !B) {
        o = x;
        break;
      }
      if (!B || B.size) break;
    }
  let h = n.state.doc, p = n.someProp("domParser") || Ri.fromSchema(n.state.schema), m = h.resolve(a), b = null, k = p.parse(r, { topNode: m.parent, topMatch: m.parent.contentMatchAt(m.index()), topOpen: !0, from: s, to: o, preserveWhitespace: m.parent.type.whitespace == "pre" ? "full" : !0, findPositions: u, ruleFromNode: gg(i), context: m });
  if (u && u[0].pos != null) {
    let x = u[0].pos, z = u[1] && u[1].pos;
    z == null && (z = x), b = { anchor: x + a, head: z + a };
  }
  return { doc: k, sel: b, from: a, to: l };
}
const gg = (n) => (e) => {
  let t = e.pmViewDesc;
  if (t)
    return t.parseRule(n);
  if (e.nodeName == "BR" && e.parentNode) {
    if (cn && /^(ul|ol)$/i.test(e.parentNode.nodeName)) {
      let i = document.createElement("div");
      return i.appendChild(document.createElement("li")), { skip: i };
    } else if (e.parentNode.lastChild == e || cn && /^(tr|table)$/i.test(e.parentNode.nodeName))
      return { ignore: !0 };
  } else if (e.nodeName == "IMG" && e.getAttribute("mark-placeholder"))
    return { ignore: !0 };
  return null;
}, vg = /^(a|abbr|acronym|b|bd[io]|big|br|button|cite|code|data(list)?|del|dfn|em|i|img|ins|kbd|label|map|mark|meter|output|q|ruby|s|samp|small|span|strong|su[bp]|time|u|tt|var)$/i;
function bg(n, e, t, i, r) {
  let s = n.input.compositionPendingChanges || (n.composing ? n.input.compositionID : 0);
  if (n.input.compositionPendingChanges = 0, e < 0) {
    let H = n.input.lastSelectionTime > Date.now() - 50 ? n.input.lastSelectionOrigin : null, L = $a(n, H);
    if (L && !n.state.selection.eq(L)) {
      if (Zt && gi && n.input.lastKeyCode === 13 && Date.now() - 100 < n.input.lastKeyCodeTime && Ai(n, "Enter")) return;
      let Z = n.state.tr.setSelection(L);
      H == "pointer" ? Z.setMeta("pointer", !0) : H == "key" && Z.scrollIntoView(), s && Z.setMeta("composition", s), n.dispatch(Z);
    }
    return;
  }
  let o = n.state.doc.resolve(e), a = o.sharedDepth(t);
  e = o.before(a + 1), t = n.state.doc.resolve(t).after(a + 1);
  let l = n.state.selection, d = mg(n, e, t, r), u = n.state.doc, f = u.slice(d.from, d.to), h, p;
  n.input.lastKeyCode === 8 && Date.now() - 100 < n.input.lastKeyCodeTime ? (h = n.state.selection.to, p = "end") : (h = n.state.selection.from, p = "start"), n.input.lastKeyCode = null;
  let m = xg(f.content, d.doc.content, d.from, h, p);
  if (m && n.input.domChangeCount++, (Lr && n.input.lastIOSEnter > Date.now() - 225 || gi) && r.some((H) => ne(H) && !vg.test(H.nodeName)) && (!m || m.endA >= m.endB) && Ai(n, "Enter")) {
    n.input.lastIOSEnter = 0;
    return;
  }
  if (!m)
    if (i && l instanceof de && !l.empty && l.$head.sameParent(l.$anchor) && !n.composing && !(d.sel && d.sel.anchor != d.sel.head))
      m = { start: l.from, endA: l.to, endB: l.to };
    else {
      if (d.sel) {
        let H = Ic(n, n.state.doc, d.sel);
        if (H && !H.eq(n.state.selection)) {
          let L = n.state.tr.setSelection(H);
          s && L.setMeta("composition", s), n.dispatch(L);
        }
      }
      return;
    }
  n.state.selection.from < n.state.selection.to && m.start == m.endB && n.state.selection instanceof de && (m.start > n.state.selection.from && m.start <= n.state.selection.from + 2 && n.state.selection.from >= d.from ? m.start = n.state.selection.from : m.endA < n.state.selection.to && m.endA >= n.state.selection.to - 2 && n.state.selection.to <= d.to && (m.endB += n.state.selection.to - m.endA, m.endA = n.state.selection.to)), xn && Pi <= 11 && m.endB == m.start + 1 && m.endA == m.start && m.start > d.from && d.doc.textBetween(m.start - d.from - 1, m.start - d.from + 1) == "  " && (m.start--, m.endA--, m.endB--);
  let b = d.doc.resolveNoCache(m.start - d.from), k = d.doc.resolveNoCache(m.endB - d.from), x = u.resolve(m.start), z = b.sameParent(k) && b.parent.inlineContent && x.end() >= m.endA;
  if ((Lr && n.input.lastIOSEnter > Date.now() - 225 && (!z || r.some((H) => H.nodeName == "DIV" || H.nodeName == "P")) || !z && wg(d.doc, b.pos, k.pos)) && Ai(n, "Enter")) {
    n.input.lastIOSEnter = 0;
    return;
  }
  if (n.state.selection.anchor > m.start && (z ? m.endA > m.start && m.endB == m.start : kg(u, m.start, m.endA, b, k)) && Ai(n, "Backspace")) {
    gi && Zt && n.domObserver.suppressSelectionUpdates();
    return;
  }
  Zt && m.endB == m.start && (n.input.lastChromeDelete = Date.now()), gi && !z && b.start() != k.start() && k.parentOffset == 0 && b.depth == k.depth && d.sel && d.sel.anchor == d.sel.head && d.sel.head == m.endA && (m.endB -= 2, k = d.doc.resolveNoCache(m.endB - d.from), setTimeout(() => Ai(n, "Enter"), 20));
  let B = m.start, R = m.endA, J = (H) => {
    let L = H || n.state.tr.replace(B, R, d.doc.slice(m.start - d.from, m.endB - d.from));
    if (d.sel) {
      let Z = Ic(n, L.doc, d.sel);
      Z && !(Zt && n.composing && Z.empty && (m.start != m.endB || n.input.lastChromeDelete < Date.now() - 100) && (Z.head == B || Z.head == L.mapping.map(R) - 1) || xn && Z.empty && Z.head == B) && L.setSelection(Z);
    }
    return s && L.setMeta("composition", s), L.scrollIntoView();
  }, oe;
  if (z)
    if (b.pos == k.pos) {
      xn && Pi <= 11 && b.parentOffset == 0 && (n.domObserver.suppressSelectionUpdates(), setTimeout(() => yi(n), 20));
      let H = J(n.state.tr.delete(B, R)), L = u.resolve(m.start).marksAcross(u.resolve(m.endA));
      L && H.ensureMarks(L), n.dispatch(H);
    } else if (m.endA == m.endB && (oe = yg(b.parent.content.cut(b.parentOffset, k.parentOffset), x.parent.content.cut(x.parentOffset, m.endA - x.start())))) {
      let H = J(n.state.tr);
      oe.type == "add" ? H.addMark(B, R, oe.mark) : H.removeMark(B, R, oe.mark), n.dispatch(H);
    } else if (b.parent.child(b.index()).isText && b.index() == k.index() - (k.textOffset ? 0 : 1)) {
      let H = b.parent.textBetween(b.parentOffset, k.parentOffset), L = () => J(n.state.tr.insertText(H, B, R));
      n.someProp("handleTextInput", (Z) => Z(n, B, R, H, L)) || n.dispatch(L());
    } else
      n.dispatch(J());
  else
    n.dispatch(J());
}
function Ic(n, e, t) {
  return Math.max(t.anchor, t.head) > e.content.size ? null : el(n, e.resolve(t.anchor), e.resolve(t.head));
}
function yg(n, e) {
  let t = n.firstChild.marks, i = e.firstChild.marks, r = t, s = i, o, a, l;
  for (let u = 0; u < i.length; u++) r = i[u].removeFromSet(r);
  for (let u = 0; u < t.length; u++) s = t[u].removeFromSet(s);
  if (r.length == 1 && s.length == 0)
    a = r[0], o = "add", l = (u) => u.mark(a.addToSet(u.marks));
  else if (r.length == 0 && s.length == 1)
    a = s[0], o = "remove", l = (u) => u.mark(a.removeFromSet(u.marks));
  else
    return null;
  let d = [];
  for (let u = 0; u < e.childCount; u++) d.push(l(e.child(u)));
  if (N.from(d).eq(n)) return { mark: a, type: o };
}
function kg(n, e, t, i, r) {
  if (t - e <= r.pos - i.pos || fa(i, !0, !1) < r.pos) return !1;
  let s = n.resolve(e);
  if (!i.parent.inlineContent) {
    let a = s.nodeAfter;
    return a != null && t == e + a.nodeSize;
  }
  if (s.parentOffset < s.parent.content.size || !s.parent.isTextblock) return !1;
  let o = n.resolve(fa(s, !0, !0));
  return !o.parent.isTextblock || o.pos > t || fa(o, !0, !1) < t ? !1 : i.parent.content.cut(i.parentOffset).eq(o.parent.content);
}
function wg(n, e, t) {
  let i = 0, r = 0;
  return n.nodesBetween(e, t, (s, o) => {
    s.isTextblock && o >= e && o < t ? i++ : (s.isText ? /\S/.test(s.text.slice(Math.max(0, e - o), Math.min(s.nodeSize, t - o))) : s.isLeaf) && r++;
  }), r == 0 && i == 1;
}
function fa(n, e, t) {
  let i = n.depth, r = e ? n.end() : n.pos;
  for (; i > 0 && (e || n.indexAfter(i) == n.node(i).childCount); )
    i--, r++, e = !1;
  if (t) {
    let s = n.node(i).maybeChild(n.indexAfter(i));
    for (; s && !s.isLeaf; )
      s = s.firstChild, r++;
  }
  return r;
}
function xg(n, e, t, i, r) {
  let s = n.findDiffStart(e, t), o = t + n.size, a = t + e.size;
  if (s == null) return null;
  let { a: l, b: d } = n.findDiffEnd(e, o, a);
  if (r == "end") {
    let u = Math.max(0, s - Math.min(l, d));
    i -= l + u - s;
  }
  if (l < s && o < a) {
    let u = i <= s && i >= l ? s - i : 0;
    s -= u, d = s + (d - l), l = s;
  } else if (d < s) {
    let u = i <= s && i >= d ? s - i : 0;
    s -= u, l = s + (l - d), d = s;
  }
  return { start: s, endA: l, endB: d };
}
class Fu {
  constructor(e, t) {
    this._root = null, this.focused = !1, this.trackWrites = null, this.mounted = !1, this.markCursor = null, this.cursorWrapper = null, this.lastSelectedViewDesc = void 0, this.input = new zm(), this.prevDirectPlugins = [], this.pluginViews = [], this.requiresGeckoHackNode = !1, this.dragging = null, this._props = t, this.state = t.state, this.directPlugins = t.plugins || [], this.directPlugins.forEach(Lc), this.dispatch = this.dispatch.bind(this), this.dom = e && e.mount || document.createElement("div"), e && (e.appendChild ? e.appendChild(this.dom) : typeof e == "function" ? e(this.dom) : e.mount && (this.mounted = !0)), this.editable = Bc(this), Pc(this), this.nodeViews = zc(this), this.docView = gc(this.state.doc, Rc(this), ua(this), this.dom, this), this.domObserver = new dg(this, (i, r, s, o) => bg(this, i, r, s, o)), this.domObserver.start(), Lm(this), this.updatePluginViews();
  }
  get composing() {
    return this.input.composing;
  }
  get props() {
    if (this._props.state != this.state) {
      let e = this._props;
      this._props = {};
      for (let t in e) this._props[t] = e[t];
      this._props.state = this.state;
    }
    return this._props;
  }
  update(e) {
    e.handleDOMEvents != this._props.handleDOMEvents && Ba(this);
    let t = this._props;
    this._props = e, e.plugins && (e.plugins.forEach(Lc), this.directPlugins = e.plugins), this.updateStateInner(e.state, t);
  }
  setProps(e) {
    let t = {};
    for (let i in this._props) t[i] = this._props[i];
    t.state = this.state;
    for (let i in e) t[i] = e[i];
    this.update(t);
  }
  updateState(e) {
    this.updateStateInner(e, this._props);
  }
  updateStateInner(e, t) {
    var i;
    let r = this.state, s = !1, o = !1;
    e.storedMarks && this.composing && (_u(this), o = !0), this.state = e;
    let a = r.plugins != e.plugins || this._props.plugins != t.plugins;
    if (a || this._props.plugins != t.plugins || this._props.nodeViews != t.nodeViews) {
      let p = zc(this);
      Cg(p, this.nodeViews) && (this.nodeViews = p, s = !0);
    }
    (a || t.handleDOMEvents != this._props.handleDOMEvents) && Ba(this), this.editable = Bc(this), Pc(this);
    let l = ua(this), d = Rc(this), u = r.plugins != e.plugins && !r.doc.eq(e.doc) ? "reset" : e.scrollToSelection > r.scrollToSelection ? "to selection" : "preserve", f = s || !this.docView.matchesNode(e.doc, d, l);
    (f || !e.selection.eq(r.selection)) && (o = !0);
    let h = u == "preserve" && o && this.dom.style.overflowAnchor == null && Zp(this);
    if (o) {
      this.domObserver.stop();
      let p = f && (xn || Zt) && !this.composing && !r.selection.empty && !e.selection.empty && Sg(r.selection, e.selection);
      if (f) {
        let b = Zt ? this.trackWrites = this.domSelectionRange().focusNode : null;
        this.composing && (this.input.compositionNode = $m(this)), (s || !this.docView.update(e.doc, d, l, this)) && (this.docView.updateOuterDeco(d), this.docView.destroy(), this.docView = gc(e.doc, d, l, this.dom, this)), b && (!this.trackWrites || !this.dom.contains(this.trackWrites)) && (p = !0);
      }
      let m = this.input.mouseDown;
      p || !(m && this.domObserver.currentSelection.eq(this.domSelectionRange()) && xm(this) && m.delaySelUpdate()) ? yi(this, p) : (bu(this, e.selection), this.domObserver.setCurSelection()), this.domObserver.start();
    }
    this.updatePluginViews(r), !((i = this.dragging) === null || i === void 0) && i.node && !r.doc.eq(e.doc) && this.updateDraggedNode(this.dragging, r), u == "reset" ? this.dom.scrollTop = 0 : u == "to selection" ? this.scrollToSelection() : h && $p(h);
  }
  scrollToSelection() {
    let e = this.domSelectionRange().focusNode;
    if (!(!e || !fr(this.dom, e))) {
      if (!this.someProp("handleScrollToSelection", (t) => t(this))) if (this.state.selection instanceof re) {
        let t = this.docView.domAfterPos(this.state.selection.from);
        ne(t) && uc(this, t.getBoundingClientRect(), e);
      } else
        uc(this, this.coordsAtPos(this.state.selection.head, 1), e);
    }
  }
  destroyPluginViews() {
    let e;
    for (; e = this.pluginViews.pop(); ) e.destroy && e.destroy();
  }
  updatePluginViews(e) {
    if (!e || e.plugins != this.state.plugins || this.directPlugins != this.prevDirectPlugins) {
      this.prevDirectPlugins = this.directPlugins, this.destroyPluginViews();
      for (let t = 0; t < this.directPlugins.length; t++) {
        let i = this.directPlugins[t];
        i.spec.view && this.pluginViews.push(i.spec.view(this));
      }
      for (let t = 0; t < this.state.plugins.length; t++) {
        let i = this.state.plugins[t];
        i.spec.view && this.pluginViews.push(i.spec.view(this));
      }
    } else
      for (let t = 0; t < this.pluginViews.length; t++) {
        let i = this.pluginViews[t];
        i.update && i.update(this, e);
      }
  }
  updateDraggedNode(e, t) {
    let i = e.node, r = -1;
    if (i.from < this.state.doc.content.size && this.state.doc.nodeAt(i.from) == i.node)
      r = i.from;
    else {
      let s = i.from + (this.state.doc.content.size - t.doc.content.size);
      (s > 0 && s < this.state.doc.content.size && this.state.doc.nodeAt(s)) == i.node && (r = s);
    }
    this.dragging = new Ru(e.slice, e.move, r < 0 ? void 0 : re.create(this.state.doc, r));
  }
  someProp(e, t) {
    let i = this._props && this._props[e], r;
    if (i != null && (r = t ? t(i) : i)) return r;
    for (let o = 0; o < this.directPlugins.length; o++) {
      let a = this.directPlugins[o].props[e];
      if (a != null && (r = t ? t(a) : a)) return r;
    }
    let s = this.state.plugins;
    if (s) for (let o = 0; o < s.length; o++) {
      let a = s[o].props[e];
      if (a != null && (r = t ? t(a) : a)) return r;
    }
  }
  hasFocus() {
    if (xn) {
      let e = this.root.activeElement;
      if (e == this.dom) return !0;
      if (!e || !this.dom.contains(e)) return !1;
      for (; e && this.dom != e && this.dom.contains(e); ) {
        if (e.contentEditable == "false") return !1;
        e = e.parentElement;
      }
      return !0;
    }
    return this.root.activeElement == this.dom;
  }
  focus() {
    this.domObserver.stop(), this.editable && em(this.dom), yi(this), this.domObserver.start();
  }
  get root() {
    let e = this._root;
    if (e == null) {
      for (let t = this.dom.parentNode; t; t = t.parentNode)
        if (t.nodeType == 9 || t.nodeType == 11 && t.host)
          return t.getSelection || (Object.getPrototypeOf(t).getSelection = () => t.ownerDocument.getSelection()), this._root = t;
    }
    return e || document;
  }
  updateRoot() {
    this._root = null;
  }
  posAtCoords(e) {
    return sm(this, e);
  }
  coordsAtPos(e, t = 1) {
    return du(this, e, t);
  }
  domAtPos(e, t = 0) {
    return this.docView.domFromPos(e, t);
  }
  nodeDOM(e) {
    let t = this.docView.descAt(e);
    return t ? t.nodeDOM : null;
  }
  posAtDOM(e, t, i = -1) {
    let r = this.docView.posFromDOM(e, t, i);
    if (r == null) throw new RangeError("DOM position not inside the editor");
    return r;
  }
  endOfTextblock(e, t) {
    return dm(this, t || this.state, e);
  }
  pasteHTML(e, t) {
    return Ts(this, "", e, !1, t || new ClipboardEvent("paste"));
  }
  pasteText(e, t) {
    return Ts(this, e, null, !0, t || new ClipboardEvent("paste"));
  }
  serializeForClipboard(e) {
    return tl(this, e);
  }
  destroy() {
    this.docView && (Fm(this), this.destroyPluginViews(), this.mounted ? (this.docView.update(this.state.doc, [], ua(this), this), this.dom.textContent = "") : this.dom.parentNode && this.dom.parentNode.removeChild(this.dom), this.docView.destroy(), this.docView = null, jp());
  }
  get isDestroyed() {
    return this.docView == null;
  }
  dispatchEvent(e) {
    return jm(this, e);
  }
  domSelectionRange() {
    let e = this.dom.isConnected !== !1 && this.domSelection();
    return e ? cn && this.root.nodeType === 11 && Jp(this.dom.ownerDocument) == this.dom && fg(this, e) || e : { focusNode: null, focusOffset: 0, anchorNode: null, anchorOffset: 0 };
  }
  domSelection() {
    return this.root.getSelection();
  }
}
Fu.prototype.dispatch = function(n) {
  let e = this._props.dispatchTransaction;
  e ? e.call(this, n) : this.updateState(this.state.apply(n));
};
function Rc(n) {
  let e = /* @__PURE__ */ Object.create(null);
  return e.class = "ProseMirror", e.contenteditable = String(n.editable), n.someProp("attributes", (t) => {
    if (typeof t == "function" && (t = t(n.state)), t) for (let i in t)
      i == "class" ? e.class += " " + t[i] : i == "style" ? e.style = (e.style ? e.style + ";" : "") + t[i] : !e[i] && i != "contenteditable" && i != "nodeName" && (e[i] = String(t[i]));
  }), e.translate || (e.translate = "no"), [Hn.node(0, n.state.doc.content.size, e)];
}
function Pc(n) {
  if (n.markCursor) {
    let e = document.createElement("img");
    e.className = "ProseMirror-separator", e.setAttribute("mark-placeholder", "true"), e.setAttribute("alt", ""), n.cursorWrapper = { dom: e, deco: Hn.widget(n.state.selection.from, e, { raw: !0, marks: n.markCursor }) };
  } else
    n.cursorWrapper = null;
}
function Bc(n) {
  return !n.someProp("editable", (e) => e(n.state) === !1);
}
function Sg(n, e) {
  let t = Math.min(n.$anchor.sharedDepth(n.head), e.$anchor.sharedDepth(e.head));
  return n.$anchor.start(t) != e.$anchor.start(t);
}
function zc(n) {
  let e = /* @__PURE__ */ Object.create(null);
  function t(i) {
    for (let r in i) Object.prototype.hasOwnProperty.call(e, r) || (e[r] = i[r]);
  }
  return n.someProp("nodeViews", t), n.someProp("markViews", t), e;
}
function Cg(n, e) {
  let t = 0, i = 0;
  for (let r in n) {
    if (n[r] != e[r]) return !0;
    t++;
  }
  for (let r in e) i++;
  return t != i;
}
function Lc(n) {
  if (n.spec.state || n.spec.filterTransaction || n.spec.appendTransaction) throw new RangeError("Plugins passed directly to the view must not have a state component");
}
var Fi = { 8: "Backspace", 9: "Tab", 10: "Enter", 12: "NumLock", 13: "Enter", 16: "Shift", 17: "Control", 18: "Alt", 20: "CapsLock", 27: "Escape", 32: " ", 33: "PageUp", 34: "PageDown", 35: "End", 36: "Home", 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown", 44: "PrintScreen", 45: "Insert", 46: "Delete", 59: ";", 61: "=", 91: "Meta", 92: "Meta", 106: "*", 107: "+", 108: ",", 109: "-", 110: ".", 111: "/", 144: "NumLock", 145: "ScrollLock", 160: "Shift", 161: "Shift", 162: "Control", 163: "Control", 164: "Alt", 165: "Alt", 173: "-", 186: ";", 187: "=", 188: ",", 189: "-", 190: ".", 191: "/", 192: "`", 219: "[", 220: "\\", 221: "]", 222: "'" }, Mo = { 48: ")", 49: "!", 50: "@", 51: "#", 52: "$", 53: "%", 54: "^", 55: "&", 56: "*", 57: "(", 59: ":", 61: "+", 173: "_", 186: ":", 187: "+", 188: "<", 189: "_", 190: ">", 191: "?", 192: "~", 219: "{", 220: "|", 221: "}", 222: '"' }, Mg = typeof navigator < "u" && /Mac/.test(navigator.platform), Eg = typeof navigator < "u" && /MSIE \d|Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(navigator.userAgent);
for (var Qt = 0; Qt < 10; Qt++) Fi[48 + Qt] = Fi[96 + Qt] = String(Qt);
for (var Qt = 1; Qt <= 24; Qt++) Fi[Qt + 111] = "F" + Qt;
for (var Qt = 65; Qt <= 90; Qt++)
  Fi[Qt] = String.fromCharCode(Qt + 32), Mo[Qt] = String.fromCharCode(Qt);
for (var ha in Fi) Mo.hasOwnProperty(ha) || (Mo[ha] = Fi[ha]);
function Tg(n) {
  var e = Mg && n.metaKey && n.shiftKey && !n.ctrlKey && !n.altKey || Eg && n.shiftKey && n.key && n.key.length == 1 || n.key == "Unidentified", t = !e && n.key || (n.shiftKey ? Mo : Fi)[n.keyCode] || n.key || "Unidentified";
  return t == "Esc" && (t = "Escape"), t == "Del" && (t = "Delete"), t == "Left" && (t = "ArrowLeft"), t == "Up" && (t = "ArrowUp"), t == "Right" && (t = "ArrowRight"), t == "Down" && (t = "ArrowDown"), t;
}
const Ng = typeof navigator < "u" && /Mac|iP(hone|[oa]d)/.test(navigator.platform), Og = typeof navigator < "u" && /Win/.test(navigator.platform);
function Ag(n) {
  let e = n.split(/-(?!$)/), t = e[e.length - 1];
  t == "Space" && (t = " ");
  let i, r, s, o;
  for (let a = 0; a < e.length - 1; a++) {
    let l = e[a];
    if (/^(cmd|meta|m)$/i.test(l)) o = !0;
    else if (/^a(lt)?$/i.test(l)) i = !0;
    else if (/^(c|ctrl|control)$/i.test(l)) r = !0;
    else if (/^s(hift)?$/i.test(l)) s = !0;
    else if (/^mod$/i.test(l))
      Ng ? o = !0 : r = !0;
    else throw new Error("Unrecognized modifier name: " + l);
  }
  return i && (t = "Alt-" + t), r && (t = "Ctrl-" + t), o && (t = "Meta-" + t), s && (t = "Shift-" + t), t;
}
function Dg(n) {
  let e = /* @__PURE__ */ Object.create(null);
  for (let t in n) e[Ag(t)] = n[t];
  return e;
}
function pa(n, e, t = !0) {
  return e.altKey && (n = "Alt-" + n), e.ctrlKey && (n = "Ctrl-" + n), e.metaKey && (n = "Meta-" + n), t && e.shiftKey && (n = "Shift-" + n), n;
}
function _g(n) {
  return new _n({ props: { handleKeyDown: Ig(n) } });
}
function Ig(n) {
  let e = Dg(n);
  return function(t, i) {
    let r = Tg(i), s, o = e[pa(r, i)];
    if (o && o(t.state, t.dispatch, t)) return !0;
    if (r.length == 1 && r != " ") {
      if (i.shiftKey) {
        let a = e[pa(r, i, !1)];
        if (a && a(t.state, t.dispatch, t)) return !0;
      }
      if ((i.altKey || i.metaKey || i.ctrlKey) && !(Og && i.ctrlKey && i.altKey) && (s = Fi[i.keyCode]) && s != r) {
        let a = e[pa(s, i)];
        if (a && a(t.state, t.dispatch, t)) return !0;
      }
    }
    return !1;
  };
}
var Eo = 200, Vt = function() {
};
Vt.prototype.append = function(e) {
  return e.length ? (e = Vt.from(e), !this.length && e || e.length < Eo && this.leafAppend(e) || this.length < Eo && e.leafPrepend(this) || this.appendInner(e)) : this;
};
Vt.prototype.prepend = function(e) {
  return e.length ? Vt.from(e).append(this) : this;
};
Vt.prototype.appendInner = function(e) {
  return new Rg(this, e);
};
Vt.prototype.slice = function(e, t) {
  return e === void 0 && (e = 0), t === void 0 && (t = this.length), e >= t ? Vt.empty : this.sliceInner(Math.max(0, e), Math.min(this.length, t));
};
Vt.prototype.get = function(e) {
  if (!(e < 0 || e >= this.length))
    return this.getInner(e);
};
Vt.prototype.forEach = function(e, t, i) {
  t === void 0 && (t = 0), i === void 0 && (i = this.length), t <= i ? this.forEachInner(e, t, i, 0) : this.forEachInvertedInner(e, t, i, 0);
};
Vt.prototype.map = function(e, t, i) {
  t === void 0 && (t = 0), i === void 0 && (i = this.length);
  var r = [];
  return this.forEach(function(s, o) {
    return r.push(e(s, o));
  }, t, i), r;
};
Vt.from = function(e) {
  return e instanceof Vt ? e : e && e.length ? new Vu(e) : Vt.empty;
};
var Vu = (function(n) {
  function e(i) {
    n.call(this), this.values = i;
  }
  n && (e.__proto__ = n), e.prototype = Object.create(n && n.prototype), e.prototype.constructor = e;
  var t = { length: { configurable: !0 }, depth: { configurable: !0 } };
  return e.prototype.flatten = function() {
    return this.values;
  }, e.prototype.sliceInner = function(r, s) {
    return r == 0 && s == this.length ? this : new e(this.values.slice(r, s));
  }, e.prototype.getInner = function(r) {
    return this.values[r];
  }, e.prototype.forEachInner = function(r, s, o, a) {
    for (var l = s; l < o; l++)
      if (r(this.values[l], a + l) === !1)
        return !1;
  }, e.prototype.forEachInvertedInner = function(r, s, o, a) {
    for (var l = s - 1; l >= o; l--)
      if (r(this.values[l], a + l) === !1)
        return !1;
  }, e.prototype.leafAppend = function(r) {
    if (this.length + r.length <= Eo)
      return new e(this.values.concat(r.flatten()));
  }, e.prototype.leafPrepend = function(r) {
    if (this.length + r.length <= Eo)
      return new e(r.flatten().concat(this.values));
  }, t.length.get = function() {
    return this.values.length;
  }, t.depth.get = function() {
    return 0;
  }, Object.defineProperties(e.prototype, t), e;
})(Vt);
Vt.empty = new Vu([]);
var Rg = (function(n) {
  function e(t, i) {
    n.call(this), this.left = t, this.right = i, this.length = t.length + i.length, this.depth = Math.max(t.depth, i.depth) + 1;
  }
  return n && (e.__proto__ = n), e.prototype = Object.create(n && n.prototype), e.prototype.constructor = e, e.prototype.flatten = function() {
    return this.left.flatten().concat(this.right.flatten());
  }, e.prototype.getInner = function(i) {
    return i < this.left.length ? this.left.get(i) : this.right.get(i - this.left.length);
  }, e.prototype.forEachInner = function(i, r, s, o) {
    var a = this.left.length;
    if (r < a && this.left.forEachInner(i, r, Math.min(s, a), o) === !1 || s > a && this.right.forEachInner(i, Math.max(r - a, 0), Math.min(this.length, s) - a, o + a) === !1)
      return !1;
  }, e.prototype.forEachInvertedInner = function(i, r, s, o) {
    var a = this.left.length;
    if (r > a && this.right.forEachInvertedInner(i, r - a, Math.max(s, a) - a, o + a) === !1 || s < a && this.left.forEachInvertedInner(i, Math.min(r, a), s, o) === !1)
      return !1;
  }, e.prototype.sliceInner = function(i, r) {
    if (i == 0 && r == this.length)
      return this;
    var s = this.left.length;
    return r <= s ? this.left.slice(i, r) : i >= s ? this.right.slice(i - s, r - s) : this.left.slice(i, s).append(this.right.slice(0, r - s));
  }, e.prototype.leafAppend = function(i) {
    var r = this.right.leafAppend(i);
    if (r)
      return new e(this.left, r);
  }, e.prototype.leafPrepend = function(i) {
    var r = this.left.leafPrepend(i);
    if (r)
      return new e(r, this.right);
  }, e.prototype.appendInner = function(i) {
    return this.left.depth >= Math.max(this.right.depth, i.depth) + 1 ? new e(this.left, new e(this.right, i)) : new e(this, i);
  }, e;
})(Vt);
const Pg = 500;
class Kn {
  constructor(e, t) {
    this.items = e, this.eventCount = t;
  }
  popEvent(e, t) {
    if (this.eventCount == 0) return null;
    let i = this.items.length;
    for (; ; i--)
      if (this.items.get(i - 1).selection) {
        --i;
        break;
      }
    let r, s;
    t && (r = this.remapping(i, this.items.length), s = r.maps.length);
    let o = e.tr, a, l, d = [], u = [];
    return this.items.forEach((f, h) => {
      if (!f.step) {
        r || (r = this.remapping(i, h + 1), s = r.maps.length), s--, u.push(f);
        return;
      }
      if (r) {
        u.push(new $n(f.map));
        let p = f.step.map(r.slice(s)), m;
        p && o.maybeStep(p).doc && (m = o.mapping.maps[o.mapping.maps.length - 1], d.push(new $n(m, void 0, void 0, d.length + u.length))), s--, m && r.appendMap(m, s);
      } else
        o.maybeStep(f.step);
      if (f.selection)
        return a = r ? f.selection.map(r.slice(s)) : f.selection, l = new Kn(this.items.slice(0, i).append(u.reverse().concat(d)), this.eventCount - 1), !1;
    }, this.items.length, 0), { remaining: l, transform: o, selection: a };
  }
  addTransform(e, t, i, r) {
    let s = [], o = this.eventCount, a = this.items, l = !r && a.length ? a.get(a.length - 1) : null;
    for (let u = 0; u < e.steps.length; u++) {
      let f = e.steps[u].invert(e.docs[u]), h = new $n(e.mapping.maps[u], f, t), p;
      (p = l && l.merge(h)) && (h = p, u ? s.pop() : a = a.slice(0, a.length - 1)), s.push(h), t && (o++, t = void 0), r || (l = h);
    }
    let d = o - i.depth;
    return d > zg && (a = Bg(a, d), o -= d), new Kn(a.append(s), o);
  }
  remapping(e, t) {
    let i = new Cs();
    return this.items.forEach((r, s) => {
      let o = r.mirrorOffset != null && s - r.mirrorOffset >= e ? i.maps.length - r.mirrorOffset : void 0;
      i.appendMap(r.map, o);
    }, e, t), i;
  }
  addMaps(e) {
    return this.eventCount == 0 ? this : new Kn(this.items.append(e.map((t) => new $n(t))), this.eventCount);
  }
  rebased(e, t) {
    if (!this.eventCount) return this;
    t = Math.min(this.items.length, t);
    let i = [], r = this.items.length - t, s = e.mapping, o = e.steps.length, a = this.eventCount;
    this.items.forEach((h) => {
      h.selection && a--;
    }, r);
    let l = t;
    this.items.forEach((h) => {
      let p = s.getMirror(--l);
      if (p == null) return;
      o = Math.min(o, p);
      let m = s.maps[p];
      if (h.step) {
        let b = e.steps[p].invert(e.docs[p]), k = h.selection && h.selection.map(s.slice(l + 1, p));
        k && a++, i.push(new $n(m, b, k));
      } else
        i.push(new $n(m));
    }, r);
    let d = [];
    for (let h = t; h < o; h++) d.push(new $n(s.maps[h]));
    let u = this.items.slice(0, r).append(d).append(i), f = new Kn(u, a);
    return f.emptyItemCount() > Pg && (f = f.compress(this.items.length - i.length)), f;
  }
  emptyItemCount() {
    let e = 0;
    return this.items.forEach((t) => {
      t.step || e++;
    }), e;
  }
  compress(e = this.items.length) {
    let t = this.remapping(0, e), i = t.maps.length, r = [], s = 0;
    return this.items.forEach((o, a) => {
      if (a >= e)
        r.push(o), o.selection && s++;
      else if (o.step) {
        let l = o.step.map(t.slice(i)), d = l && l.getMap();
        if (i--, d && t.appendMap(d, i), l) {
          let u = o.selection && o.selection.map(t.slice(i));
          u && s++;
          let f = new $n(d.invert(), l, u), h, p = r.length - 1;
          (h = r.length && r[p].merge(f)) ? r[p] = h : r.push(f);
        }
      } else o.map && i--;
    }, this.items.length, 0), new Kn(Vt.from(r.reverse()), s);
  }
}
Kn.empty = new Kn(Vt.empty, 0);
function Bg(n, e) {
  let t;
  return n.forEach((i, r) => {
    if (i.selection && e-- == 0)
      return t = r, !1;
  }), n.slice(t);
}
class $n {
  constructor(e, t, i, r) {
    this.map = e, this.step = t, this.selection = i, this.mirrorOffset = r;
  }
  merge(e) {
    if (this.step && e.step && !e.selection) {
      let t = e.step.merge(this.step);
      if (t) return new $n(t.getMap().invert(), t, this.selection);
    }
  }
}
class Oi {
  constructor(e, t, i, r, s) {
    this.done = e, this.undone = t, this.prevRanges = i, this.prevTime = r, this.prevComposition = s;
  }
}
const zg = 20;
function Lg(n, e, t, i) {
  let r = t.getMeta(ii), s;
  if (r) return r.historyState;
  t.getMeta(ju) && (n = new Oi(n.done, n.undone, null, 0, -1));
  let o = t.getMeta("appendedTransaction");
  if (t.steps.length == 0)
    return n;
  if (o && o.getMeta(ii))
    return o.getMeta(ii).redo ? new Oi(n.done.addTransform(t, void 0, i, co(e)), n.undone, Fc(t.mapping.maps), n.prevTime, n.prevComposition) : new Oi(n.done, n.undone.addTransform(t, void 0, i, co(e)), null, n.prevTime, n.prevComposition);
  if (t.getMeta("addToHistory") !== !1 && !(o && o.getMeta("addToHistory") === !1)) {
    let a = t.getMeta("composition"), l = n.prevTime == 0 || !o && n.prevComposition != a && (n.prevTime < (t.time || 0) - i.newGroupDelay || !Fg(t, n.prevRanges)), d = o ? ma(n.prevRanges, t.mapping) : Fc(t.mapping.maps);
    return new Oi(n.done.addTransform(t, l ? e.selection.getBookmark() : void 0, i, co(e)), Kn.empty, d, t.time, a ?? n.prevComposition);
  } else return (s = t.getMeta("rebased")) ? new Oi(n.done.rebased(t, s), n.undone.rebased(t, s), ma(n.prevRanges, t.mapping), n.prevTime, n.prevComposition) : new Oi(n.done.addMaps(t.mapping.maps), n.undone.addMaps(t.mapping.maps), ma(n.prevRanges, t.mapping), n.prevTime, n.prevComposition);
}
function Fg(n, e) {
  if (!e) return !1;
  if (!n.docChanged) return !0;
  let t = !1;
  return n.mapping.maps[0].forEach((i, r) => {
    for (let s = 0; s < e.length; s += 2) i <= e[s + 1] && r >= e[s] && (t = !0);
  }), t;
}
function Fc(n) {
  let e = [];
  for (let t = n.length - 1; t >= 0 && e.length == 0; t--) n[t].forEach((i, r, s, o) => e.push(s, o));
  return e;
}
function ma(n, e) {
  if (!n) return null;
  let t = [];
  for (let i = 0; i < n.length; i += 2) {
    let r = e.map(n[i], 1), s = e.map(n[i + 1], -1);
    r <= s && t.push(r, s);
  }
  return t;
}
function Vg(n, e, t) {
  let i = co(e), r = ii.get(e).spec.config, s = (t ? n.undone : n.done).popEvent(e, i);
  if (!s) return null;
  let o = s.selection.resolve(s.transform.doc), a = (t ? n.done : n.undone).addTransform(s.transform, e.selection.getBookmark(), r, i), l = new Oi(t ? a : s.remaining, t ? s.remaining : a, null, 0, -1);
  return s.transform.setSelection(o).setMeta(ii, { redo: t, historyState: l });
}
let ga = !1, Vc = null;
function co(n) {
  let e = n.plugins;
  if (Vc != e) {
    ga = !1, Vc = e;
    for (let t = 0; t < e.length; t++) if (e[t].spec.historyPreserveItems) {
      ga = !0;
      break;
    }
  }
  return ga;
}
function qi(n) {
  return n.setMeta(ju, !0);
}
const ii = new Gn("history"), ju = new Gn("closeHistory");
function h1(n = {}) {
  return n = { depth: n.depth || 100, newGroupDelay: n.newGroupDelay || 500 }, new _n({ key: ii, state: { init() {
    return new Oi(Kn.empty, Kn.empty, null, 0, -1);
  }, apply(e, t, i) {
    return Lg(t, i, e, n);
  } }, config: n, props: { handleDOMEvents: { beforeinput(e, t) {
    let i = t.inputType, r = i == "historyUndo" ? jg : i == "historyRedo" ? Wg : null;
    return !r || !e.editable ? !1 : (t.preventDefault(), r(e.state, e.dispatch));
  } } } });
}
function Wu(n, e) {
  return (t, i) => {
    let r = ii.getState(t);
    if (!r || (n ? r.undone : r.done).eventCount == 0) return !1;
    if (i) {
      let s = Vg(r, t, n);
      s && i(e ? s.scrollIntoView() : s);
    }
    return !0;
  };
}
const jg = Wu(!1, !0), Wg = Wu(!0, !0);
function p1(n) {
  let e = ii.getState(n);
  return e ? e.done.eventCount : 0;
}
function m1(n) {
  let e = ii.getState(n);
  return e ? e.undone.eventCount : 0;
}
function g1(n) {
  return n.getMeta(ii) != null;
}
function Lo(n) {
  const { state: e, transaction: t } = n;
  let { selection: i } = t, { doc: r } = t, { storedMarks: s } = t;
  return { ...e, apply: e.apply.bind(e), applyTransaction: e.applyTransaction.bind(e), plugins: e.plugins, schema: e.schema, reconfigure: e.reconfigure.bind(e), toJSON: e.toJSON.bind(e), get storedMarks() {
    return s;
  }, get selection() {
    return i;
  }, get doc() {
    return r;
  }, get tr() {
    return i = t.selection, r = t.doc, s = t.storedMarks, t;
  } };
}
var Rr = class Uu {
  constructor(e) {
    this.editor = e.editor, this.rawCommands = this.editor.extensionManager.commands, this.customState = e.state;
  }
  get hasCustomState() {
    return !!this.customState;
  }
  get state() {
    return this.customState || this.editor.state;
  }
  get commands() {
    const { rawCommands: e, editor: t, state: i } = this, { view: r } = t, { tr: s } = i, o = this.buildProps(s);
    return Object.fromEntries(Object.entries(e).map(([a, l]) => [a, (...u) => {
      const f = l(...u)(o);
      return !s.getMeta("preventDispatch") && !this.hasCustomState && r.dispatch(s), f;
    }]));
  }
  get chain() {
    return () => this.createChain();
  }
  get can() {
    return () => this.createCan();
  }
  createChain(e, t = !0) {
    const { rawCommands: i, editor: r, state: s } = this, { view: o } = r, a = [], l = !!e, d = e || s.tr, u = () => (!l && t && !d.getMeta("preventDispatch") && !this.hasCustomState && o.dispatch(d), a.every((h) => h === !0)), f = { ...Object.fromEntries(Object.entries(i).map(([h, p]) => [h, (...b) => {
      const k = this.buildProps(d, t), x = p(...b)(k);
      return a.push(x), f;
    }])), run: u };
    return f;
  }
  static createFakeChain() {
    const e = new Proxy({}, { get: (t, i) => {
      if (i !== "then")
        return i === "run" ? () => !1 : () => e;
    } });
    return e;
  }
  createCan(e) {
    const { rawCommands: t, state: i } = this, r = !1, s = e || i.tr, o = this.buildProps(s, r);
    return { ...Object.fromEntries(Object.entries(t).map(([a, l]) => [a, (...d) => l(...d)({ ...o, dispatch: void 0 })])), chain: () => this.createChain(s, r) };
  }
  static createFallbackCan() {
    const e = Uu.createFakeChain();
    return new Proxy({ chain: () => e }, { get: (t, i) => {
      if (i !== "then")
        return i === "chain" ? t.chain : () => !1;
    } });
  }
  buildProps(e, t = !0) {
    const { rawCommands: i, editor: r, state: s } = this, { view: o } = r, a = { tr: e, editor: r, view: o, state: Lo({ state: s, transaction: e }), dispatch: t ? () => {
    } : void 0, chain: () => this.createChain(e, t), can: () => this.createCan(e), get commands() {
      return Object.fromEntries(Object.entries(i).map(([l, d]) => [l, (...u) => d(...u)(a)]));
    } };
    return a;
  }
};
const Ug = () => ({ editor: n, view: e }) => (requestAnimationFrame(() => {
  if (!n.isDestroyed) {
    var t;
    e.dom.blur(), (t = window) === null || t === void 0 || (t = t.getSelection()) === null || t === void 0 || t.removeAllRanges();
  }
}), !0), qg = (n = !0) => ({ commands: e }) => e.setContent("", { emitUpdate: n }), Kg = () => ({ state: n, tr: e, dispatch: t }) => {
  const { selection: i } = e, { ranges: r } = i;
  return t && r.forEach(({ $from: s, $to: o }) => {
    n.doc.nodesBetween(s.pos, o.pos, (a, l) => {
      if (a.type.isText) return;
      const { doc: d, mapping: u } = e, f = d.resolve(u.map(l)), h = d.resolve(u.map(l + a.nodeSize)), p = f.blockRange(h);
      if (!p) return;
      const m = jr(p);
      if (a.type.isTextblock) {
        const { defaultType: b } = f.parent.contentMatchAt(f.index());
        e.setNodeMarkup(p.start, b);
      }
      (m || m === 0) && e.lift(p, m);
    });
  }), !0;
}, Hg = (n) => (e) => n(e), Jg = () => ({ state: n, dispatch: e }) => $d(n, e), Gg = (n, e) => ({ editor: t, tr: i }) => {
  const { state: r } = t, s = r.doc.slice(n.from, n.to);
  i.deleteRange(n.from, n.to);
  const o = i.mapping.map(e);
  return i.insert(o, s.content), i.setSelection(new de(i.doc.resolve(Math.max(o - 1, 0)))), !0;
}, Yg = () => ({ tr: n, dispatch: e }) => {
  const { selection: t } = n, i = t.$anchor.node();
  if (i.content.size > 0) return !1;
  const r = n.selection.$anchor;
  for (let s = r.depth; s > 0; s -= 1) if (r.node(s).type === i.type) {
    if (e) {
      const o = r.before(s), a = r.after(s);
      n.delete(o, a).scrollIntoView();
    }
    return !0;
  }
  return !1;
};
function jt(n, e) {
  if (typeof n == "string") {
    if (!e.nodes[n]) throw Error(`There is no node type named '${n}'. Maybe you forgot to add the extension?`);
    return e.nodes[n];
  }
  return n;
}
const Xg = (n) => ({ tr: e, state: t, dispatch: i }) => {
  const r = jt(n, t.schema), s = e.selection.$anchor;
  for (let o = s.depth; o > 0; o -= 1) if (s.node(o).type === r) {
    if (i) {
      const a = s.before(o), l = s.after(o);
      e.delete(a, l).scrollIntoView();
    }
    return !0;
  }
  return !1;
}, Qg = (n) => ({ tr: e, dispatch: t }) => {
  const { from: i, to: r } = n;
  return t && e.delete(i, r), !0;
}, Zg = (n) => n.content ? /^text(\*|\+)/.test(n.content) : !1, jc = (n, e, t) => {
  if (!n.parent.isInline || t === "left" && n.pos > n.start() || t === "right" && n.pos < n.end()) return n.pos;
  const i = e.nodes[n.parent.type.name].spec;
  return Zg(i) ? t === "left" ? n.start() - 1 : n.end() + 1 : n.pos;
}, $g = (n, e, t) => ({ from: jc(n, t, "left"), to: jc(e, t, "right") }), ev = () => ({ state: n, dispatch: e }) => {
  if (n.selection.empty) return !1;
  if (e) {
    const t = n.tr, { ranges: i } = n.selection, r = n.selection instanceof de ? n.selection.$from.marksAcross(n.selection.$to) : null, s = t.steps.length;
    i.forEach((o) => {
      const a = t.mapping.slice(s), l = t.doc.resolve(a.map(o.$from.pos)), d = t.doc.resolve(a.map(o.$to.pos)), { from: u, to: f } = $g(l, d, n.schema);
      t.deleteRange(u, f);
    }), t.selection.empty || t.setSelection(de.near(t.doc.resolve(t.selection.from))), r && t.ensureMarks(r), t.scrollIntoView(), e(t);
  }
  return !0;
}, tv = () => ({ commands: n }) => n.keyboardShortcut("Enter"), nv = () => ({ state: n, dispatch: e }) => Ep(n, e);
function al(n) {
  return Object.prototype.toString.call(n) === "[object RegExp]";
}
function To(n, e, t = { strict: !0 }) {
  const i = Object.keys(e);
  return i.length ? i.every((r) => t.strict ? e[r] === n[r] : al(e[r]) ? e[r].test(n[r]) : e[r] === n[r]) : !0;
}
function qu(n, e, t = {}) {
  return n.find((i) => i.type === e && To(Object.fromEntries(Object.keys(t).map((r) => [r, i.attrs[r]])), t));
}
function Wc(n, e, t = {}) {
  return !!qu(n, e, t);
}
function ll(n, e, t) {
  if (!n || !e) return;
  let i = n.parent.childAfter(n.parentOffset);
  if ((!i.node || !i.node.marks.some((l) => l.type === e)) && (i = n.parent.childBefore(n.parentOffset)), !i.node || !i.node.marks.some((l) => l.type === e)) return;
  if (!t) {
    const l = i.node.marks.find((d) => d.type === e);
    l && (t = l.attrs);
  }
  if (!qu([...i.node.marks], e, t)) return;
  let r = i.index, s = n.start() + i.offset, o = r + 1, a = s + i.node.nodeSize;
  for (; r > 0 && Wc([...n.parent.child(r - 1).marks], e, t); )
    r -= 1, s -= n.parent.child(r).nodeSize;
  for (; o < n.parent.childCount && Wc([...n.parent.child(o).marks], e, t); )
    a += n.parent.child(o).nodeSize, o += 1;
  return { from: s, to: a };
}
function ki(n, e) {
  if (typeof n == "string") {
    if (!e.marks[n]) throw Error(`There is no mark type named '${n}'. Maybe you forgot to add the extension?`);
    return e.marks[n];
  }
  return n;
}
const iv = (n, e) => ({ tr: t, state: i, dispatch: r }) => {
  const s = ki(n, i.schema), { doc: o, selection: a } = t, { $from: l, from: d, to: u } = a;
  if (r) {
    const f = ll(l, s, e);
    if (f && f.from <= d && f.to >= u) {
      const h = de.create(o, f.from, f.to);
      t.setSelection(h);
    }
  }
  return !0;
}, rv = (n) => (e) => {
  const t = typeof n == "function" ? n(e) : n;
  for (let i = 0; i < t.length; i += 1) if (t[i](e)) return !0;
  return !1;
};
function Ku(n) {
  return n instanceof de;
}
function nr(n = 0, e = 0, t = 0) {
  return Math.min(Math.max(n, e), t);
}
function La(n, e = null) {
  if (!e) return null;
  const t = Me.atStart(n), i = Me.atEnd(n);
  if (e === "start" || e === !0) return t;
  if (e === "end") return i;
  const r = t.from, s = i.to;
  return e === "all" ? de.create(n, nr(0, r, s), nr(n.content.size, r, s)) : de.create(n, nr(e, r, s), nr(e, r, s));
}
function Uc() {
  return ["Android"].includes(navigator.platform) || /android/i.test(navigator.userAgent);
}
function No() {
  return ["iPad Simulator", "iPhone Simulator", "iPod Simulator", "iPad", "iPhone", "iPod"].includes(navigator.platform) || navigator.userAgent.includes("Mac") && "ontouchend" in document;
}
function sv() {
  return typeof navigator < "u" ? /^((?!chrome|android).)*safari/i.test(navigator.userAgent) : !1;
}
const ov = (n = null, e = {}) => ({ editor: t, view: i, tr: r, dispatch: s }) => {
  e = { scrollIntoView: !0, ...e };
  const o = () => {
    (No() || Uc()) && i.dom.focus(), sv() && !No() && !Uc() && i.dom.focus({ preventScroll: !0 }), requestAnimationFrame(() => {
      t.isDestroyed || (i.focus(), e != null && e.scrollIntoView && t.commands.scrollIntoView());
    });
  };
  try {
    if (i.hasFocus() && n === null || n === !1) return !0;
  } catch {
    return !1;
  }
  if (s && n === null && !Ku(t.state.selection))
    return o(), !0;
  const a = La(r.doc, n) || t.state.selection, l = t.state.selection.eq(a);
  return s && (l || r.setSelection(a), l && r.storedMarks && r.setStoredMarks(r.storedMarks), o()), !0;
}, av = (n, e) => (t) => n.every((i, r) => e(i, { ...t, index: r })), lv = (n, e) => ({ tr: t, commands: i }) => i.insertContentAt({ from: t.selection.from, to: t.selection.to }, n, e), Hu = (n) => {
  const e = n.childNodes;
  for (let t = e.length - 1; t >= 0; t -= 1) {
    const i = e[t];
    i.nodeType === 3 && i.nodeValue && /^(\n\s\s|\n)$/.test(i.nodeValue) ? n.removeChild(i) : i.nodeType === 1 && Hu(i);
  }
  return n;
};
function to(n) {
  if (typeof window > "u") throw new Error("[tiptap error]: there is no window object available, so this function cannot be used");
  const e = `<body>${n}</body>`, t = new window.DOMParser().parseFromString(e, "text/html").body;
  return Hu(t);
}
function Ju(n) {
  return typeof (n == null ? void 0 : n.nodesBetween) == "function";
}
function Fr(n, e, t) {
  if (Ju(n)) return n;
  const i = typeof n == "object" && n !== null;
  t = { slice: !0, parseOptions: {}, ...t };
  const r = typeof n == "string";
  if (i) try {
    if (Array.isArray(n) && n.length > 0) return N.fromArray(n.map((o) => e.nodeFromJSON(o)));
    const s = e.nodeFromJSON(n);
    return t.errorOnInvalidContent && s.check(), s;
  } catch (s) {
    if (t.errorOnInvalidContent) throw new Error("[tiptap error]: Invalid JSON content", { cause: s });
    return console.warn("[tiptap warn]: Invalid content.", "Passed value:", n, "Error:", s), Fr("", e, t);
  }
  if (r) {
    if (t.errorOnInvalidContent) {
      let o = !1, a = "";
      const l = new oo({ topNode: e.spec.topNode, marks: e.spec.marks, nodes: e.spec.nodes.append({ __tiptap__private__unknown__catch__all__node: { content: "inline*", group: "block", parseDOM: [{ tag: "*", getAttrs: (d) => (o = !0, a = typeof d == "string" ? d : d.outerHTML, null) }] } }) });
      if (t.slice ? Ri.fromSchema(l).parseSlice(to(n), t.parseOptions) : Ri.fromSchema(l).parse(to(n), t.parseOptions), t.errorOnInvalidContent && o) throw new Error("[tiptap error]: Invalid HTML content", { cause: new Error(`Invalid element found: ${a}`) });
    }
    const s = Ri.fromSchema(e);
    return t.slice ? s.parseSlice(to(n), t.parseOptions).content : s.parse(to(n), t.parseOptions);
  }
  return Fr("", e, t);
}
function Gu(n) {
  return !("type" in n);
}
function Yu(n, e, t) {
  const i = n.steps.length - 1;
  if (i < e) return;
  const r = n.steps[i];
  if (!(r instanceof yt || r instanceof Ft)) return;
  const s = n.mapping.maps[i];
  let o = 0;
  s.forEach((a, l, d, u) => {
    o === 0 && (o = u);
  }), n.setSelection(Me.near(n.doc.resolve(o), t));
}
const cv = (n, e, t) => ({ tr: i, dispatch: r, editor: s }) => {
  if (r) {
    t = { parseOptions: s.options.parseOptions, updateSelection: !0, applyInputRules: !1, applyPasteRules: !1, ...t };
    let a;
    const l = (k) => {
      s.emit("contentError", { editor: s, error: k, disableCollaboration: () => {
        "collaboration" in s.storage && typeof s.storage.collaboration == "object" && s.storage.collaboration && (s.storage.collaboration.isDisabled = !0);
      } });
    }, d = { preserveWhitespace: "full", ...t.parseOptions };
    if (!t.errorOnInvalidContent && !s.options.enableContentCheck && s.options.emitContentError) try {
      Fr(e, s.schema, { parseOptions: d, errorOnInvalidContent: !0 });
    } catch (k) {
      l(k);
    }
    try {
      var o;
      a = Fr(e, s.schema, { parseOptions: d, errorOnInvalidContent: (o = t.errorOnInvalidContent) !== null && o !== void 0 ? o : s.options.enableContentCheck });
    } catch (k) {
      return l(k), !1;
    }
    let { from: u, to: f } = typeof n == "number" ? { from: n, to: n } : { from: n.from, to: n.to }, h = !0, p = !0;
    const m = Gu(a) ? a.content : [a];
    if (m.forEach((k) => {
      k.check(), h = h ? k.isText && k.marks.length === 0 : !1, p = p ? k.isBlock : !1;
    }), u === f && p) {
      const { parent: k } = i.doc.resolve(u);
      k.isTextblock && !k.type.spec.code && !k.childCount && (u -= 1, f += 1);
    }
    let b;
    if (h)
      Array.isArray(e) ? b = e.map((k) => k.text || "").join("") : Ju(e) ? b = m.map((k) => {
        var x;
        return (x = k.text) !== null && x !== void 0 ? x : "";
      }).join("") : typeof e == "object" && e && e.text ? b = e.text : b = e, i.insertText(b, u, f);
    else {
      b = N.from(m);
      const k = i.doc.resolve(u), x = k.node(), z = k.parentOffset === 0, B = x.isText || x.isTextblock, R = x.content.size > 0;
      z && B && R && p && (u = Math.max(0, u - 1)), i.replaceWith(u, f, m);
    }
    t.updateSelection && Yu(i, i.steps.length - 1, -1), t.applyInputRules && i.setMeta("applyInputRules", { from: u, text: b }), t.applyPasteRules && i.setMeta("applyPasteRules", { from: u, text: b });
  }
  return !0;
};
function Xu(n) {
  for (let e = 0; e < n.edgeCount; e += 1) {
    const { type: t } = n.edge(e);
    if (t.isTextblock && !t.hasRequiredAttrs()) return t;
  }
  return null;
}
const dv = (n = {}) => ({ tr: e, dispatch: t, editor: i }) => {
  const { pos: r, attrs: s, content: o, updateSelection: a = !0 } = n;
  let l;
  typeof r == "number" ? l = e.doc.resolve(r) : r ? l = r : l = e.selection.$from;
  const d = Xu(l.parent.contentMatchAt(l.index()));
  if (!d) return !1;
  const u = Object.keys(d.spec.attrs || {}), f = s ? Object.fromEntries(Object.entries(s).filter(([p]) => u.includes(p))) : {};
  let h;
  if (o) {
    const p = Fr(o, i.schema);
    h = d.createAndFill(f, p);
  } else h = d.createAndFill(f);
  return h ? (t && (e.insert(l.pos, h), a && Yu(e, e.steps.length - 1, -1)), !0) : !1;
}, uv = () => ({ state: n, dispatch: e }) => Sp(n, e), fv = () => ({ state: n, dispatch: e }) => Cp(n, e), hv = () => ({ state: n, dispatch: e }) => Hd(n, e), pv = () => ({ state: n, dispatch: e }) => Xd(n, e), Qu = (n, e) => {
  const t = n.resolve(e), i = t.nodeBefore, r = t.nodeAfter;
  return !i || !r ? !1 : !i.type.spec.isolating && !r.type.spec.isolating;
}, mv = () => ({ state: n, dispatch: e, tr: t }) => {
  try {
    const i = _o(n.doc, n.selection.$from.pos, -1);
    return i == null || !Qu(n.doc, i) ? !1 : (t.join(i, 2), e && e(t), !0);
  } catch {
    return !1;
  }
}, gv = () => ({ state: n, dispatch: e, tr: t }) => {
  try {
    const i = _o(n.doc, n.selection.$from.pos, 1);
    return i == null || !Qu(n.doc, i) ? !1 : (t.join(i, 2), e && e(t), !0);
  } catch {
    return !1;
  }
}, vv = () => ({ state: n, dispatch: e }) => wp(n, e), bv = () => ({ state: n, dispatch: e }) => xp(n, e);
function Zu() {
  return typeof navigator < "u" ? /Mac/.test(navigator.platform) : !1;
}
function yv(n) {
  const e = n.split(/-(?!$)/);
  let t = e[e.length - 1];
  t === "Space" && (t = " ");
  let i, r, s, o;
  for (let a = 0; a < e.length - 1; a += 1) {
    const l = e[a];
    if (/^(cmd|meta|m)$/i.test(l)) o = !0;
    else if (/^a(lt)?$/i.test(l)) i = !0;
    else if (/^(c|ctrl|control)$/i.test(l)) r = !0;
    else if (/^s(hift)?$/i.test(l)) s = !0;
    else if (/^mod$/i.test(l))
      No() || Zu() ? o = !0 : r = !0;
    else throw new Error(`Unrecognized modifier name: ${l}`);
  }
  return i && (t = `Alt-${t}`), r && (t = `Ctrl-${t}`), o && (t = `Meta-${t}`), s && (t = `Shift-${t}`), t;
}
const kv = (n) => ({ editor: e, view: t, tr: i, dispatch: r }) => {
  const s = yv(n).split(/-(?!$)/), o = s.find((d) => !["Alt", "Ctrl", "Meta", "Shift"].includes(d)), a = new KeyboardEvent("keydown", { key: o === "Space" ? " " : o, altKey: s.includes("Alt"), ctrlKey: s.includes("Ctrl"), metaKey: s.includes("Meta"), shiftKey: s.includes("Shift"), bubbles: !0, cancelable: !0 }), l = e.captureTransaction(() => {
    t.someProp("handleKeyDown", (d) => d(t, a));
  });
  return l == null || l.steps.forEach((d) => {
    const u = d.map(i.mapping);
    u && r && i.maybeStep(u);
  }), !0;
};
function Os(n, e, t = {}) {
  const { from: i, to: r, empty: s } = n.selection, o = e ? jt(e, n.schema) : null, a = [];
  n.doc.nodesBetween(i, r, (u, f) => {
    if (u.isText) return;
    const h = Math.max(i, f), p = Math.min(r, f + u.nodeSize);
    a.push({ node: u, from: h, to: p });
  });
  const l = r - i, d = a.filter((u) => o ? o.name === u.node.type.name : !0).filter((u) => To(u.node.attrs, t, { strict: !1 }));
  return s ? !!d.length : d.reduce((u, f) => u + f.to - f.from, 0) >= l;
}
const wv = (n, e = {}) => ({ state: t, dispatch: i }) => Os(t, jt(n, t.schema), e) ? Mp(t, i) : !1, xv = () => ({ state: n, dispatch: e }) => eu(n, e), Sv = (n) => ({ state: e, dispatch: t }) => {
  const i = jt(n, e.schema);
  return zp(i)(e, t);
}, Cv = () => ({ state: n, dispatch: e }) => Zd(n, e);
function Fo(n, e) {
  return e.nodes[n] ? "node" : e.marks[n] ? "mark" : null;
}
function qc(n, e) {
  const t = typeof e == "string" ? [e] : e;
  return Object.keys(n).reduce((i, r) => (t.includes(r) || (i[r] = n[r]), i), {});
}
const Mv = (n, e) => ({ tr: t, state: i, dispatch: r }) => {
  let s = null, o = null;
  const a = Fo(typeof n == "string" ? n : n.name, i.schema);
  if (!a) return !1;
  a === "node" && (s = jt(n, i.schema)), a === "mark" && (o = ki(n, i.schema));
  let l = !1;
  return t.selection.ranges.forEach((d) => {
    i.doc.nodesBetween(d.$from.pos, d.$to.pos, (u, f) => {
      s && s === u.type && (l = !0, r && t.setNodeMarkup(f, void 0, qc(u.attrs, e))), o && u.marks.length && u.marks.forEach((h) => {
        o === h.type && (l = !0, r && t.addMark(f, f + u.nodeSize, o.create(qc(h.attrs, e))));
      });
    });
  }), l;
}, Ev = () => ({ tr: n, dispatch: e }) => (e && n.scrollIntoView(), !0), Tv = () => ({ tr: n, dispatch: e }) => {
  if (e) {
    const t = new An(n.doc);
    n.setSelection(t);
  }
  return !0;
}, Nv = () => ({ state: n, dispatch: e }) => Gd(n, e), Ov = () => ({ state: n, dispatch: e }) => Qd(n, e), Av = () => ({ state: n, dispatch: e }) => Op(n, e), Dv = () => ({ state: n, dispatch: e }) => _p(n, e), _v = () => ({ state: n, dispatch: e }) => Dp(n, e);
function Fa(n, e, t = {}, i = {}) {
  return Fr(n, e, { slice: !1, parseOptions: t, errorOnInvalidContent: i.errorOnInvalidContent });
}
const Iv = (n, { errorOnInvalidContent: e, emitUpdate: t = !0, parseOptions: i = {} } = {}) => ({ editor: r, tr: s, dispatch: o, commands: a }) => {
  const { doc: l } = s;
  if (i.preserveWhitespace !== "full") {
    const d = Fa(n, r.schema, i, { errorOnInvalidContent: e ?? r.options.enableContentCheck });
    if (o) {
      const u = Gu(d) ? d.content : [d];
      s.replaceWith(0, l.content.size, u).setMeta("preventUpdate", !t);
    }
    return !0;
  }
  return o && s.setMeta("preventUpdate", !t), a.insertContentAt({ from: 0, to: l.content.size }, n, { parseOptions: i, errorOnInvalidContent: e ?? r.options.enableContentCheck });
};
function $u(n, e) {
  const t = ki(e, n.schema), { from: i, to: r, empty: s } = n.selection, o = [];
  s ? (n.storedMarks && o.push(...n.storedMarks), o.push(...n.selection.$head.marks())) : n.doc.nodesBetween(i, r, (l) => {
    o.push(...l.marks);
  });
  const a = o.find((l) => l.type.name === t.name);
  return a ? { ...a.attrs } : {};
}
function Rv(n, e) {
  const t = new Vd(n);
  return e.forEach((i) => {
    i.steps.forEach((r) => {
      t.step(r);
    });
  }), t;
}
function v1(n, e, t) {
  const i = [];
  return n.nodesBetween(e.from, e.to, (r, s) => {
    t(r) && i.push({ node: r, pos: s });
  }), i;
}
function Pv(n, e) {
  for (let t = n.depth; t > 0; t -= 1) {
    const i = n.node(t);
    if (e(i)) return { pos: t > 0 ? n.before(t) : 0, start: n.start(t), depth: t, node: i };
  }
}
function Vo(n) {
  return (e) => Pv(e.$from, n);
}
function X(n, e, t) {
  return n.config[e] === void 0 && n.parent ? X(n.parent, e, t) : typeof n.config[e] == "function" ? n.config[e].bind({ ...t, parent: n.parent ? X(n.parent, e, t) : null }) : n.config[e];
}
function cl(n) {
  return n.map((e) => {
    const t = X(e, "addExtensions", { name: e.name, options: e.options, storage: e.storage });
    return t ? [e, ...cl(t())] : e;
  }).flat(10);
}
function dl(n, e) {
  const t = mr.fromSchema(e).serializeFragment(n), i = document.implementation.createHTMLDocument().createElement("div");
  return i.appendChild(t), i.innerHTML;
}
function ef(n, e) {
  const t = /* @__PURE__ */ new Map();
  for (const r of n) {
    var i;
    const s = (i = t.get(r.type)) !== null && i !== void 0 ? i : /* @__PURE__ */ new Map();
    s.set(r.name, r), t.set(r.type, s);
  }
  return [...Object.values(e.nodes), ...Object.values(e.marks)].flatMap((r) => {
    var s;
    return Object.entries((s = r.spec.attrs) !== null && s !== void 0 ? s : {}).map(([o, a]) => {
      var l;
      const d = (l = t.get(r.name)) === null || l === void 0 ? void 0 : l.get(o), u = Object.hasOwn(a, "default");
      return { type: r.name, name: o, attribute: { rendered: !0, renderHTML: null, parseHTML: null, keepOnSplit: !0, ...d == null ? void 0 : d.attribute, default: a.default, isRequired: !u, validate: a.validate } };
    });
  });
}
const Bv = { content: "string", marks: "string", group: "string", inline: "boolean", atom: "boolean", selectable: "boolean", draggable: "boolean", code: "boolean", whitespace: ["pre", "normal"], definingAsContext: "boolean", definingForContent: "boolean", defining: "boolean", isolating: "boolean", linebreakReplacement: "boolean" }, zv = { inclusive: "boolean", excludes: "string", group: "string", spanning: "boolean", code: "boolean" };
function Lv(n, e, t) {
  return Object.fromEntries(Object.entries(e).flatMap(([i, r]) => {
    const s = n[i];
    if (s === void 0) return [];
    if (!(typeof r == "string" ? typeof s === r : typeof s == "string" && r.includes(s))) throw new RangeError(`Invalid schemaSpec field '${t}.${i}'`);
    return [[i, s]];
  }));
}
function Kc(n, e, t, i) {
  return { ...Object.fromEntries(Object.entries(e).filter(([r]) => r !== "attrs" && !Object.hasOwn(i, r))), ...Lv(t, i, n), attrs: t.attrs };
}
function Hc(n, e, t) {
  for (const i of Object.keys(e)) if (!Object.hasOwn(n, i)) throw new RangeError(`schemaSpec requires a local ${t} extension named '${i}'`);
  for (const i of Object.keys(n)) if (!Object.hasOwn(e, i)) throw new RangeError(`Local ${t} extension '${i}' is not in schemaSpec`);
}
function Fv(n, e) {
  Hc(n.nodes, e.nodes, "node"), Hc(n.marks, e.marks, "mark");
  let t = e.spec.nodes, i = e.spec.marks;
  return e.spec.nodes.forEach((r, s) => {
    t = t.update(r, Kc(r, n.nodes[r], s, Bv));
  }), e.spec.marks.forEach((r, s) => {
    i = i.update(r, Kc(r, n.marks[r], s, zv));
  }), { topNode: e.topNodeType.name, nodes: t, marks: i };
}
function tf(n) {
  const e = n.filter((t, i) => n.indexOf(t) !== i);
  return Array.from(new Set(e));
}
function Vr(n) {
  return { baseExtensions: n.filter((e) => e.type === "extension"), nodeExtensions: n.filter((e) => e.type === "node"), markExtensions: n.filter((e) => e.type === "mark") };
}
function ul(n) {
  const e = [], { nodeExtensions: t, markExtensions: i } = Vr(n), r = [...t, ...i], s = { default: null, validate: void 0, rendered: !0, renderHTML: null, parseHTML: null, keepOnSplit: !0, isRequired: !1 }, o = t.filter((d) => d.name !== "text").map((d) => d.name), a = i.map((d) => d.name), l = [...o, ...a];
  return n.forEach((d) => {
    const u = X(d, "addGlobalAttributes", { name: d.name, options: d.options, storage: d.storage, extensions: r });
    u && u().forEach((f) => {
      let h;
      Array.isArray(f.types) ? h = f.types : f.types === "*" ? h = l : f.types === "nodes" ? h = o : f.types === "marks" ? h = a : h = [], h.forEach((p) => {
        Object.entries(f.attributes).forEach(([m, b]) => {
          e.push({ type: p, name: m, attribute: { ...s, ...b } });
        });
      });
    });
  }), r.forEach((d) => {
    const u = X(d, "addAttributes", { name: d.name, options: d.options, storage: d.storage });
    if (!u) return;
    const f = u();
    Object.entries(f).forEach(([h, p]) => {
      const m = { ...s, ...p };
      typeof (m == null ? void 0 : m.default) == "function" && (m.default = m.default()), m != null && m.isRequired && (m == null ? void 0 : m.default) === void 0 && delete m.default, e.push({ type: d.name, name: h, attribute: m });
    });
  }), e;
}
function Va(n) {
  return typeof n == "function";
}
function qe(n, e = void 0, ...t) {
  return Va(n) ? e ? n.bind(e)(...t) : n(...t) : n;
}
function Vv(n = {}) {
  return Object.keys(n).length === 0 && n.constructor === Object;
}
function jv(n) {
  const e = [];
  let t = "", i = !1, r = !1, s = 0;
  const o = n.length;
  for (let a = 0; a < o; a += 1) {
    const l = n[a];
    if (l === "'" && !r) {
      i = !i, t += l;
      continue;
    }
    if (l === '"' && !i) {
      r = !r, t += l;
      continue;
    }
    if (!i && !r) {
      if (l === "(") {
        s += 1, t += l;
        continue;
      }
      if (l === ")" && s > 0) {
        s -= 1, t += l;
        continue;
      }
      if (l === ";" && s === 0) {
        e.push(t), t = "";
        continue;
      }
    }
    t += l;
  }
  return t && e.push(t), e;
}
function Jc(n) {
  const e = [], t = jv(n || ""), i = t.length;
  for (let r = 0; r < i; r += 1) {
    const s = t[r], o = s.indexOf(":");
    if (o === -1) continue;
    const a = s.slice(0, o).trim(), l = s.slice(o + 1).trim();
    a && l && e.push([a, l]);
  }
  return e;
}
function Wv(...n) {
  return n.filter((e) => !!e).reduce((e, t) => {
    const i = { ...e };
    return Object.entries(t).forEach(([r, s]) => {
      if (r === "__proto__") {
        Object.defineProperty(i, r, { configurable: !0, enumerable: !0, value: s, writable: !0 });
        return;
      }
      if (!i[r]) {
        i[r] = s;
        return;
      }
      if (r === "class") {
        const o = s ? String(s).split(" ") : [], a = i[r] ? i[r].split(" ") : [], l = o.filter((d) => !a.includes(d));
        i[r] = [...a, ...l].join(" ");
      } else if (r === "style") {
        const o = new Map([...Jc(i[r]), ...Jc(s)]);
        i[r] = Array.from(o.entries()).map(([a, l]) => `${a}: ${l}`).join("; ");
      } else i[r] = s;
    }), i;
  }, {});
}
function Oo(n, e) {
  return e.filter((t) => t.type === n.type.name).filter((t) => t.attribute.rendered).map((t) => t.attribute.renderHTML ? t.attribute.renderHTML(n.attrs) || {} : { [t.name]: n.attrs[t.name] }).reduce((t, i) => Wv(t, i), {});
}
function Uv(n) {
  return typeof n != "string" ? n : n.match(/^[+-]?(?:\d*\.)?\d+$/) ? Number(n) : n === "true" ? !0 : n === "false" ? !1 : n;
}
function Gc(n, e) {
  return "style" in n ? n : { ...n, getAttrs: (t) => {
    const i = n.getAttrs ? n.getAttrs(t) : n.attrs;
    if (i === !1) return !1;
    const r = e.reduce((s, o) => {
      const a = o.attribute.parseHTML ? o.attribute.parseHTML(t) : Uv(t.getAttribute(o.name));
      return a == null ? s : { ...s, [o.name]: a };
    }, {});
    return { ...i, ...r };
  } };
}
function Yc(n) {
  return Object.fromEntries(Object.entries(n).filter(([e, t]) => e === "attrs" && Vv(t) ? !1 : t != null));
}
function Xc(n) {
  var e, t;
  const i = {};
  return !(!(n == null || (e = n.attribute) === null || e === void 0) && e.isRequired) && "default" in ((n == null ? void 0 : n.attribute) || {}) && (i.default = n.attribute.default), (n == null || (t = n.attribute) === null || t === void 0 ? void 0 : t.validate) !== void 0 && (i.validate = n.attribute.validate), [n.name, i];
}
function Qc(n, e, t = ul(n)) {
  var i;
  const { nodeExtensions: r, markExtensions: s } = Vr(n);
  return { topNode: (i = r.find((o) => X(o, "topNode"))) === null || i === void 0 ? void 0 : i.name, nodes: Object.fromEntries(r.map((o) => {
    const a = t.filter((p) => p.type === o.name), l = { name: o.name, options: o.options, storage: o.storage, editor: e }, d = Yc({ ...n.reduce((p, m) => {
      const b = X(m, "extendNodeSchema", l);
      return { ...p, ...b ? b(o) : {} };
    }, {}), content: qe(X(o, "content", l)), marks: qe(X(o, "marks", l)), group: qe(X(o, "group", l)), inline: qe(X(o, "inline", l)), atom: qe(X(o, "atom", l)), selectable: qe(X(o, "selectable", l)), draggable: qe(X(o, "draggable", l)), code: qe(X(o, "code", l)), whitespace: qe(X(o, "whitespace", l)), linebreakReplacement: qe(X(o, "linebreakReplacement", l)), defining: qe(X(o, "defining", l)), isolating: qe(X(o, "isolating", l)), attrs: Object.fromEntries(a.map(Xc)) }), u = qe(X(o, "parseHTML", l));
    u && (d.parseDOM = u.map((p) => Gc(p, a)));
    const f = X(o, "renderHTML", l);
    f && (d.toDOM = (p) => f({ node: p, HTMLAttributes: Oo(p, a) }));
    const h = X(o, "renderText", l);
    return h && (d.toText = h), [o.name, d];
  })), marks: Object.fromEntries(s.map((o) => {
    const a = t.filter((h) => h.type === o.name), l = { name: o.name, options: o.options, storage: o.storage, editor: e }, d = Yc({ ...n.reduce((h, p) => {
      const m = X(p, "extendMarkSchema", l);
      return { ...h, ...m ? m(o) : {} };
    }, {}), inclusive: qe(X(o, "inclusive", l)), excludes: qe(X(o, "excludes", l)), group: qe(X(o, "group", l)), spanning: qe(X(o, "spanning", l)), code: qe(X(o, "code", l)), attrs: Object.fromEntries(a.map(Xc)) }), u = qe(X(o, "parseHTML", l));
    u && (d.parseDOM = u.map((h) => Gc(h, a)));
    const f = X(o, "renderHTML", l);
    return f && (d.toDOM = (h) => f({ mark: h, HTMLAttributes: Oo(h, a) })), [o.name, d];
  })) };
}
function qv(n, e, t) {
  if (t === void 0) return new oo(Qc(n, e));
  const i = tf(n.filter((o) => o.type !== "extension").map((o) => o.name));
  if (i.length) throw new RangeError(`Duplicate local schema types: ${i.join(", ")}`);
  const r = new oo(t), s = Qc(n, e, ef(ul(n), r));
  return new oo(Fv(s, r));
}
function ys(n) {
  return n.sort((t, i) => {
    const r = X(t, "priority") || 100, s = X(i, "priority") || 100;
    return r > s ? -1 : r < s ? 1 : 0;
  });
}
function nf(n) {
  const e = ys(cl(n)), t = tf(e.map((i) => i.name));
  return t.length && console.warn(`[tiptap warn]: Duplicate extension names found: [${t.map((i) => `'${i}'`).join(", ")}]. This can lead to issues.`), e;
}
function rf(n, e, t) {
  const { from: i, to: r } = e, { blockSeparator: s = `

`, textSerializers: o = {} } = t || {};
  let a = "";
  return n.nodesBetween(i, r, (l, d, u, f) => {
    l.isBlock && d > i && (a += s);
    const h = o == null ? void 0 : o[l.type.name];
    if (h)
      return u && (a += h({ node: l, pos: d, parent: u, index: f, range: e })), !1;
    if (l.isText) {
      var p;
      a += l == null || (p = l.text) === null || p === void 0 ? void 0 : p.slice(Math.max(i, d) - d, r - d);
    }
  }), a;
}
function Kv(n, e) {
  return rf(n, { from: 0, to: n.content.size }, e);
}
function sf(n) {
  return Object.fromEntries(Object.entries(n.nodes).filter(([, e]) => e.spec.toText).map(([e, t]) => [e, t.spec.toText]));
}
function Hv(n, e) {
  const t = jt(e, n.schema), { from: i, to: r } = n.selection, s = [];
  n.doc.nodesBetween(i, r, (a) => {
    s.push(a);
  });
  const o = s.reverse().find((a) => a.type.name === t.name);
  return o ? { ...o.attrs } : {};
}
function Jv(n, e) {
  const t = Fo(typeof e == "string" ? e : e.name, n.schema);
  return t === "node" ? Hv(n, e) : t === "mark" ? $u(n, e) : {};
}
function Gv(n, e = JSON.stringify) {
  const t = {};
  return n.filter((i) => {
    const r = e(i);
    return Object.prototype.hasOwnProperty.call(t, r) ? !1 : t[r] = !0;
  });
}
function Yv(n) {
  const e = Gv(n);
  return e.length === 1 ? e : e.filter((t, i) => !e.filter((r, s) => s !== i).some((r) => t.oldRange.from >= r.oldRange.from && t.oldRange.to <= r.oldRange.to && t.newRange.from >= r.newRange.from && t.newRange.to <= r.newRange.to));
}
function of(n) {
  const { mapping: e, steps: t } = n, i = [], r = e.invert();
  return e.maps.forEach((s, o) => {
    const a = [];
    if (s.ranges.length)
      s.forEach((d, u) => {
        a.push({ from: d, to: u });
      });
    else {
      const { from: d, to: u } = t[o];
      if (d === void 0 || u === void 0) return;
      a.push({ from: d, to: u });
    }
    const l = e.slice(o);
    a.forEach(({ from: d, to: u }) => {
      const f = l.map(d, -1), h = l.map(u), p = r.map(f, -1), m = r.map(h);
      i.push({ oldRange: { from: p, to: m }, newRange: { from: f, to: h } });
    });
  }), Yv(i);
}
function af(n, e, t) {
  const i = [];
  return n === e ? t.resolve(n).marks().forEach((r) => {
    const s = ll(t.resolve(n), r.type);
    s && i.push({ mark: r, ...s });
  }) : t.nodesBetween(n, e, (r, s) => {
    !r || (r == null ? void 0 : r.nodeSize) === void 0 || i.push(...r.marks.map((o) => ({ from: s, to: s + r.nodeSize, mark: o })));
  }), i;
}
const b1 = (n, e, t, i = 20) => {
  const r = n.doc.resolve(t);
  let s = i, o = null;
  for (; s > 0 && o === null; ) {
    const a = r.node(s);
    (a == null ? void 0 : a.type.name) === e ? o = a : s -= 1;
  }
  return [o, s];
}, y1 = (n) => {
  const e = n.depth - 1;
  if (e < 0) return null;
  const t = n.index(e);
  return t === 0 ? null : n.node(e).child(t - 1);
};
function Tr(n, e) {
  return e.nodes[n] || e.marks[n] || null;
}
function uo(n, e, t) {
  return Object.fromEntries(Object.entries(t).filter(([i]) => {
    const r = n.find((s) => s.type === e && s.name === i);
    return r ? r.attribute.keepOnSplit : !1;
  }));
}
const Xv = (n, e = 500) => {
  let t = "";
  const i = n.parentOffset;
  return n.parent.nodesBetween(Math.max(0, i - e), i, (r, s, o, a) => {
    var l, d;
    const u = ((l = (d = r.type.spec).toText) === null || l === void 0 ? void 0 : l.call(d, { node: r, pos: s, parent: o, index: a })) || r.textContent || "%leaf%";
    t += r.isAtom && !r.isText ? u : u.slice(0, Math.max(0, i - s));
  }), t;
};
function ja(n, e, t = {}) {
  const { empty: i, ranges: r } = n.selection, s = e ? ki(e, n.schema) : null;
  if (i) return !!(n.storedMarks || n.selection.$from.marks()).filter((u) => s ? s.name === u.type.name : !0).find((u) => To(u.attrs, t, { strict: !1 }));
  let o = 0;
  const a = [];
  if (r.forEach(({ $from: u, $to: f }) => {
    const h = u.pos, p = f.pos;
    n.doc.nodesBetween(h, p, (m, b) => {
      if (s && m.inlineContent && !m.type.allowsMarkType(s)) return !1;
      if (!m.isText && !m.marks.length) return;
      const k = Math.max(h, b), x = Math.min(p, b + m.nodeSize), z = x - k;
      o += z, a.push(...m.marks.map((B) => ({ mark: B, from: k, to: x })));
    });
  }), o === 0) return !1;
  const l = a.filter((u) => s ? s.name === u.mark.type.name : !0).filter((u) => To(u.mark.attrs, t, { strict: !1 })).reduce((u, f) => u + f.to - f.from, 0), d = a.filter((u) => s ? u.mark.type !== s && u.mark.type.excludes(s) : !0).reduce((u, f) => u + f.to - f.from, 0);
  return (l > 0 ? l + d : l) >= o;
}
function Qv(n, e, t = {}) {
  if (!e) return Os(n, null, t) || ja(n, null, t);
  const i = Fo(e, n.schema);
  return i === "node" ? Os(n, e, t) : i === "mark" ? ja(n, e, t) : !1;
}
const k1 = (n, e) => {
  const { $from: t, $to: i, $anchor: r } = n.selection;
  if (e) {
    const s = Vo((a) => a.type.name === e)(n.selection);
    if (!s) return !1;
    const o = n.doc.resolve(s.pos + 1);
    return r.pos + 1 === o.end();
  }
  return !(i.parentOffset < i.parent.nodeSize - 2 || t.pos !== i.pos);
}, w1 = (n) => {
  const { $from: e, $to: t } = n.selection;
  return !(e.parentOffset > 0 || e.pos !== t.pos);
};
function Zc(n, e) {
  return Array.isArray(e) ? e.some((t) => (typeof t == "string" ? t : t.name) === n.name) : e;
}
function ss(n, e) {
  const { nodeExtensions: t } = Vr(e), i = t.find((s) => s.name === n);
  if (!i) return !1;
  const r = qe(X(i, "group", { name: i.name, options: i.options, storage: i.storage }));
  return typeof r != "string" ? !1 : r.split(" ").includes("list");
}
function fl(n, { checkChildren: e = !0, ignoreWhitespace: t = !1 } = {}) {
  if (t) {
    if (n.type.name === "hardBreak") return !0;
    if (n.isText) {
      var i;
      return !/\S/.test((i = n.text) !== null && i !== void 0 ? i : "");
    }
  }
  if (n.isText) return !n.text;
  if (n.isAtom || n.isLeaf) return !1;
  if (n.content.childCount === 0) return !0;
  if (e) {
    let r = !0;
    return n.content.forEach((s) => {
      r !== !1 && (fl(s, { ignoreWhitespace: t, checkChildren: e }) || (r = !1));
    }), r;
  }
  return !1;
}
function x1(n) {
  return n instanceof re;
}
function Zv(n) {
  if (n === null || typeof n != "object") return !1;
  const e = n;
  return !(typeof e.apply != "function" || typeof e.getMap != "function" || typeof e.invert != "function" || typeof e.map != "function" || typeof e.merge != "function" || typeof e.toJSON != "function");
}
function $v(n) {
  if (n === null || typeof n != "object") return !1;
  const e = n;
  if (!Zv(e)) return !1;
  const t = e.toJSON();
  return !(t === null || typeof t != "object" || t.stepType !== "replace");
}
var lf = class cf {
  constructor(e) {
    this.position = e;
  }
  static fromJSON(e) {
    return new cf(e.position);
  }
  toJSON() {
    return { position: this.position };
  }
};
function eb(n, e) {
  const t = e.mapping.mapResult(n.position);
  return { position: new lf(t.pos), mapResult: t };
}
function tb(n) {
  return new lf(n);
}
function nb(n, e, t) {
  const { selection: i } = e;
  let r = null;
  if (Ku(i) && (r = i.$cursor), r) {
    var s;
    const a = (s = n.storedMarks) !== null && s !== void 0 ? s : r.marks();
    return r.parent.type.allowsMarkType(t) && (!!t.isInSet(a) || !a.some((l) => l.type.excludes(t)));
  }
  const { ranges: o } = i;
  return o.some(({ $from: a, $to: l }) => {
    let d = a.depth === 0 ? n.doc.inlineContent && n.doc.type.allowsMarkType(t) : !1;
    return n.doc.nodesBetween(a.pos, l.pos, (u, f, h) => {
      if (d) return !1;
      if (u.isInline) {
        const p = !h || h.type.allowsMarkType(t), m = !!t.isInSet(u.marks) || !u.marks.some((b) => b.type.excludes(t));
        d = p && m;
      }
      return !d;
    }), d;
  });
}
const ib = (n, e = {}) => ({ tr: t, state: i, dispatch: r }) => {
  const { selection: s } = t, { empty: o, ranges: a } = s, l = ki(n, i.schema);
  if (r)
    if (o) {
      const d = $u(i, l);
      t.addStoredMark(l.create({ ...d, ...e }));
    } else a.forEach((d) => {
      const u = d.$from.pos, f = d.$to.pos;
      i.doc.nodesBetween(u, f, (h, p) => {
        const m = Math.max(p, u), b = Math.min(p + h.nodeSize, f);
        h.marks.find((k) => k.type === l) ? h.marks.forEach((k) => {
          l === k.type && t.addMark(m, b, l.create({ ...k.attrs, ...e }));
        }) : t.addMark(m, b, l.create(e));
      });
    });
  return nb(i, t, l);
}, rb = (n, e) => ({ tr: t }) => (t.setMeta(n, e), !0), sb = (n, e = {}) => ({ state: t, dispatch: i, chain: r }) => {
  const s = jt(n, t.schema);
  let o;
  return t.selection.$anchor.sameParent(t.selection.$head) && (o = t.selection.$anchor.parent.attrs), s.isTextblock ? r().command(({ commands: a }) => lc(s, { ...o, ...e })(t) ? !0 : a.clearNodes()).command(({ state: a }) => lc(s, { ...o, ...e })(a, i)).run() : (console.warn('[tiptap warn]: Currently "setNode()" only supports text block nodes.'), !1);
}, ob = (n) => ({ tr: e, dispatch: t }) => {
  if (t) {
    const { doc: i } = e, r = nr(n, 0, i.content.size), s = re.create(i, r);
    e.setSelection(s);
  }
  return !0;
}, ab = (n, e) => ({ tr: t, state: i, dispatch: r }) => {
  const { selection: s } = i;
  let o, a;
  return typeof e == "number" ? (o = e, a = e) : e && "from" in e && "to" in e ? (o = e.from, a = e.to) : (o = s.from, a = s.to), r && t.doc.nodesBetween(o, a, (l, d) => {
    l.isText || t.setNodeMarkup(d, void 0, { ...l.attrs, dir: n });
  }), !0;
}, lb = (n) => ({ tr: e, dispatch: t }) => {
  if (t) {
    const { doc: i } = e, { from: r, to: s } = typeof n == "number" ? { from: n, to: n } : n, o = de.atStart(i).from, a = de.atEnd(i).to, l = nr(r, o, a), d = nr(s, o, a), u = de.create(i, l, d);
    e.setSelection(u);
  }
  return !0;
}, cb = (n) => ({ state: e, dispatch: t }) => {
  const i = jt(n, e.schema);
  return Vp(i)(e, t);
};
function $c(n, e) {
  const t = n.storedMarks || n.selection.$to.parentOffset && n.selection.$from.marks();
  if (t) {
    const i = t.filter((r) => e == null ? void 0 : e.includes(r.type.name));
    n.tr.ensureMarks(i);
  }
}
const db = ({ keepMarks: n = !0 } = {}) => ({ tr: e, state: t, dispatch: i, editor: r }) => {
  const { selection: s, doc: o } = e, { $from: a, $to: l } = s, d = r.extensionManager.attributes, u = uo(d, a.node().type.name, a.node().attrs);
  if (s instanceof re && s.node.isBlock)
    return !a.parentOffset || !bi(o, a.pos) ? !1 : (i && (n && $c(t, r.extensionManager.splittableMarks), e.split(a.pos).scrollIntoView()), !0);
  if (!a.parent.isBlock) return !1;
  const f = l.parentOffset === l.parent.content.size, h = a.depth === 0 ? void 0 : Xu(a.node(-1).contentMatchAt(a.indexAfter(-1)));
  let p = f && h ? [{ type: h, attrs: u }] : void 0;
  const m = s instanceof de && !s.empty ? mi.create({ doc: e.doc, selection: s }).tr.deleteSelection() : null, b = m ? m.doc : e.doc, k = m ? m.mapping.map(a.pos) : a.pos;
  let x = bi(b, k, 1, p);
  if (!p && !x && bi(b, k, 1, h ? [{ type: h }] : void 0) && (x = !0, p = h ? [{ type: h, attrs: u }] : void 0), i) {
    if (x) {
      const z = e.steps.length;
      if (s instanceof de && e.deleteSelection(), e.split(e.mapping.slice(z).map(a.pos), 1, p), h && !f && !a.parentOffset && a.parent.type !== h) {
        const B = e.mapping.slice(z).map(a.before()), R = e.doc.resolve(B);
        a.node(-1).canReplaceWith(R.index(), R.index() + 1, h) && e.setNodeMarkup(e.mapping.slice(z).map(a.before()), h);
      }
    }
    n && $c(t, r.extensionManager.splittableMarks), e.scrollIntoView();
  }
  return x;
}, ub = (n, e = {}) => ({ tr: t, state: i, dispatch: r, editor: s }) => {
  const o = jt(n, i.schema), { $from: a, $to: l } = i.selection, d = i.selection.node;
  if (d && d.isBlock || a.depth < 2 || !a.sameParent(l)) return !1;
  const u = a.node(-1);
  if (u.type !== o) return !1;
  const f = s.extensionManager.attributes;
  if (a.parent.content.size === 0 && a.node(-1).childCount === a.indexAfter(-1)) {
    if (a.depth === 2 || a.node(-3).type !== o || a.index(-2) !== a.node(-2).childCount - 1) return !1;
    if (r) {
      var h;
      let R = N.empty;
      const J = a.index(-1) ? 1 : a.index(-2) ? 2 : 3;
      for (let Y = a.depth - J; Y >= a.depth - 3; Y -= 1) R = N.from(a.node(Y).copy(R));
      const oe = a.indexAfter(-1) < a.node(-2).childCount ? 1 : a.indexAfter(-2) < a.node(-3).childCount ? 2 : 3, H = { ...uo(f, a.node().type.name, a.node().attrs), ...e }, L = ((h = o.contentMatch.defaultType) === null || h === void 0 ? void 0 : h.createAndFill(H)) || void 0;
      R = R.append(N.from(o.createAndFill(null, L) || void 0));
      const Z = a.before(a.depth - (J - 1));
      t.replace(Z, a.after(-oe), new U(R, 4 - J, 0));
      let se = -1;
      t.doc.nodesBetween(Z, t.doc.content.size, (Y, le) => {
        if (se > -1) return !1;
        Y.isTextblock && Y.content.size === 0 && (se = le + 1);
      }), se > -1 && t.setSelection(de.near(t.doc.resolve(se))), t.scrollIntoView();
    }
    return !0;
  }
  const p = l.pos === a.end() ? u.contentMatchAt(0).defaultType : null, m = { ...uo(f, u.type.name, u.attrs), ...e }, b = { ...uo(f, a.node().type.name, a.node().attrs), ...e }, k = a.parentOffset === 0 && a.index(-1) === 0, x = a.before(-1);
  t.delete(a.pos, l.pos);
  const z = k ? u.attrs : m, B = p ? [{ type: o, attrs: z }, { type: p, attrs: b }] : [{ type: o, attrs: z }];
  if (!bi(t.doc, a.pos, 2)) return !1;
  if (r) {
    const { selection: R, storedMarks: J } = i, { splittableMarks: oe } = s.extensionManager, H = J || R.$to.parentOffset && R.$from.marks();
    if (t.split(a.pos, 2, B).scrollIntoView(), k && t.setNodeMarkup(x, void 0, m), !H || !r) return !0;
    const L = H.filter((Z) => oe.includes(Z.type.name));
    t.ensureMarks(L);
  }
  return !0;
};
function df(n, e, t) {
  if (!n.validContent(e)) return null;
  try {
    return n.create(t, e);
  } catch {
    return null;
  }
}
function hl(n, e) {
  if (n.pendingContent.length === 0) return !0;
  const t = df(e, N.from(n.pendingContent));
  return t ? (n.items.push(t), n.pendingContent = [], !0) : !1;
}
function fb(n, e, t) {
  return t.validContent(N.from([...e.pendingContent, n])) ? (e.pendingContent.push(n), !0) : !hl(e, t) || !t.validContent(N.from(n)) ? !1 : (e.pendingContent.push(n), !0);
}
function hb(n, e, t, i) {
  const r = i(n, t);
  if (!r) return !1;
  const s = df(t.listType, N.from(r), n.attrs);
  return s ? t.itemType.validContent(N.from([...e.pendingContent, s])) ? (e.pendingContent.push(s), !0) : hl(e, t.itemType) ? (e.items.push(...r), !0) : !1 : !1;
}
function pb(n, e, t) {
  const i = { items: [], pendingContent: [] };
  for (let r = 0; r < n.childCount; r += 1) {
    const s = n.child(r);
    if (!(e.isListNode(s) ? hb(s, i, e, t) : fb(s, i, e.itemType))) return null;
  }
  return hl(i, e.itemType) ? i.items : null;
}
function uf(n, e) {
  const t = [];
  for (let i = 0; i < n.childCount; i += 1) {
    const r = pb(n.child(i), e, uf);
    if (!r) return null;
    t.push(...r);
  }
  return t;
}
function ed(n, e) {
  let t = null;
  return n.descendants((i, r) => i !== e ? !0 : (t = r, !1)), t;
}
function td(n) {
  return !n || n === "1" ? null : n;
}
function ff(n, e) {
  return td(n) === td(e);
}
const no = (n, e) => {
  const t = Vo((s) => s.type === e)(n.selection);
  if (!t) return !0;
  const i = n.doc.resolve(Math.max(0, t.pos - 1)).before(t.depth);
  if (i === void 0) return !0;
  const r = n.doc.nodeAt(i);
  return !(t.node.type === (r == null ? void 0 : r.type) && Wi(n.doc, t.pos)) || !ff(t.node.attrs.type, r == null ? void 0 : r.attrs.type) || n.join(t.pos), !0;
}, io = (n, e) => {
  const t = Vo((s) => s.type === e)(n.selection);
  if (!t) return !0;
  const i = n.doc.resolve(t.start).after(t.depth);
  if (i === void 0) return !0;
  const r = n.doc.nodeAt(i);
  return !(t.node.type === (r == null ? void 0 : r.type) && Wi(n.doc, i)) || !ff(t.node.attrs.type, r == null ? void 0 : r.attrs.type) || n.join(i), !0;
};
function mb(n) {
  const e = n.doc, t = e.firstChild;
  if (!t) return null;
  const i = e.resolve(1), r = e.resolve(t.nodeSize - 1);
  return de.between(i, r);
}
const gb = (n, e, t, i = {}) => ({ editor: r, tr: s, state: o, dispatch: a, chain: l, commands: d, can: u }) => {
  const { extensions: f, splittableMarks: h } = r.extensionManager, p = jt(n, o.schema), m = jt(e, o.schema), { selection: b, storedMarks: k } = o, { $from: x, $to: z } = b, B = x.blockRange(z), R = k || b.$to.parentOffset && b.$from.marks();
  if (!B) return !1;
  const J = Vo(($e) => ss($e.type.name, f))(b), oe = b.from === 0 && b.to === o.doc.content.size, H = o.doc.content.content, L = H.length === 1 ? H[0] : null, Z = oe && L && ss(L.type.name, f) ? { node: L, pos: 0 } : null, se = J ?? Z, Y = !!J && B.depth >= 1 && B.depth - J.depth <= 1, le = !!Z;
  if ((Y || le) && se) {
    if (se.node.type === p)
      return oe && le ? l().command(({ tr: $e, dispatch: fe }) => {
        const Re = mb($e);
        return Re ? ($e.setSelection(Re), fe && fe($e), !0) : !1;
      }).liftListItem(m).run() : d.liftListItem(m);
    if (ss(se.node.type.name, f) && p.validContent(se.node.content)) return l().command(() => (s.setNodeMarkup(se.pos, p), !0)).command(() => no(s, p)).command(() => io(s, p)).run();
    if (ss(se.node.type.name, f)) {
      var je;
      const $e = (je = se.node.firstChild) === null || je === void 0 ? void 0 : je.type;
      if ($e && $e !== m) {
        const fe = uf(se.node, { listType: p, itemType: m, isListNode: (K) => ss(K.type.name, f) }), Re = fe ? N.from(fe) : null;
        return !Re || !p.validContent(Re) ? !1 : l().command(() => {
          const { $anchor: K, $head: ge } = s.selection, ze = K.parent, wt = ge.parent, $t = K.parentOffset, en = ge.parentOffset;
          let pe;
          try {
            pe = p.create(i, Re);
          } catch {
            return !1;
          }
          if (s.replaceWith(se.pos, se.pos + se.node.nodeSize, pe), ze.inlineContent && wt.inlineContent) {
            const Ie = ed(pe, ze), ce = ed(pe, wt);
            if (Ie !== null && ce !== null) {
              const he = se.pos + Ie + 2 + $t, xe = se.pos + ce + 2 + en;
              s.setSelection(de.create(s.doc, he, xe));
            }
          }
          return !0;
        }).command(() => no(s, p)).command(() => io(s, p)).run();
      }
    }
  }
  return !t || !R || !a ? l().command(() => u().wrapInList(p, i) ? !0 : d.clearNodes()).wrapInList(p, i).command(() => no(s, p)).command(() => io(s, p)).run() : l().command(() => {
    const $e = u().wrapInList(p, i), fe = R.filter((Re) => h.includes(Re.type.name));
    return s.ensureMarks(fe), $e ? !0 : d.clearNodes();
  }).wrapInList(p, i).command(() => no(s, p)).command(() => io(s, p)).run();
}, vb = (n, e = {}, t = {}) => ({ state: i, commands: r }) => {
  const { extendEmptyMarkRange: s = !1 } = t, o = ki(n, i.schema);
  return ja(i, o, e) ? r.unsetMark(o, { extendEmptyMarkRange: s }) : r.setMark(o, e);
}, bb = (n, e, t = {}) => ({ state: i, commands: r }) => {
  const s = jt(n, i.schema), o = jt(e, i.schema), a = Os(i, s, t);
  let l;
  return i.selection.$anchor.sameParent(i.selection.$head) && (l = i.selection.$anchor.parent.attrs), a ? r.setNode(o, l) : r.setNode(s, { ...l, ...t });
}, yb = (n, e = {}) => ({ state: t, commands: i }) => {
  const r = jt(n, t.schema);
  return Os(t, r, e) ? i.lift(r) : i.wrapIn(r, e);
}, kb = () => ({ state: n, dispatch: e }) => {
  const t = n.plugins;
  for (let i = 0; i < t.length; i += 1) {
    const r = t[i];
    let s;
    if (r.spec.isInputRules && (s = r.getState(n))) {
      if (e) {
        const o = n.tr, a = s.transform;
        for (let l = a.steps.length - 1; l >= 0; l -= 1) o.step(a.steps[l].invert(a.docs[l]));
        if (s.text) {
          const l = o.doc.resolve(s.from).marks();
          o.replaceWith(s.from, s.to, n.schema.text(s.text, l));
        } else o.delete(s.from, s.to);
      }
      return !0;
    }
  }
  return !1;
}, wb = (n = {}) => ({ tr: e, dispatch: t, editor: i }) => {
  const { ignoreClearable: r = !1 } = n, { selection: s } = e, { empty: o, ranges: a } = s;
  if (o) return !0;
  const { nonClearableMarks: l } = i.extensionManager;
  if (t) {
    const d = Object.values(i.schema.marks).filter((u) => r || !l.includes(u.name));
    a.forEach((u) => {
      for (const f of d) e.removeMark(u.$from.pos, u.$to.pos, f);
    });
  }
  return !0;
}, xb = (n, e = {}) => ({ tr: t, state: i, dispatch: r }) => {
  const { extendEmptyMarkRange: s = !1 } = e, { selection: o } = t, a = ki(n, i.schema), { $from: l, empty: d, ranges: u } = o;
  if (!r) return !0;
  if (d && s) {
    var f;
    let { from: h, to: p } = o;
    const m = ll(l, a, (f = l.marks().find((b) => b.type === a)) === null || f === void 0 ? void 0 : f.attrs);
    m && (h = m.from, p = m.to), t.removeMark(h, p, a);
  } else u.forEach((h) => {
    t.removeMark(h.$from.pos, h.$to.pos, a);
  });
  return t.removeStoredMark(a), !0;
}, Sb = (n) => ({ tr: e, state: t, dispatch: i }) => {
  const { selection: r } = t;
  let s, o;
  return typeof n == "number" ? (s = n, o = n) : n && "from" in n && "to" in n ? (s = n.from, o = n.to) : (s = r.from, o = r.to), i && e.doc.nodesBetween(s, o, (a, l) => {
    if (a.isText) return;
    const d = { ...a.attrs };
    delete d.dir, e.setNodeMarkup(l, void 0, d);
  }), !0;
}, Cb = (n, e = {}) => ({ tr: t, state: i, dispatch: r }) => {
  let s = null, o = null;
  const a = Fo(typeof n == "string" ? n : n.name, i.schema);
  if (!a) return !1;
  a === "node" && (s = jt(n, i.schema)), a === "mark" && (o = ki(n, i.schema));
  let l = !1;
  return t.selection.ranges.forEach((d) => {
    const u = d.$from.pos, f = d.$to.pos;
    let h, p, m, b;
    t.selection.empty ? i.doc.nodesBetween(u, f, (k, x) => {
      s && s === k.type && (l = !0, m = Math.max(x, u), b = Math.min(x + k.nodeSize, f), h = x, p = k);
    }) : i.doc.nodesBetween(u, f, (k, x) => {
      x < u && s && s === k.type && (l = !0, m = Math.max(x, u), b = Math.min(x + k.nodeSize, f), h = x, p = k), x >= u && x <= f && (s && s === k.type && (l = !0, r && t.setNodeMarkup(x, void 0, { ...k.attrs, ...e })), o && k.marks.length && k.marks.forEach((z) => {
        if (o === z.type && (l = !0, r)) {
          const B = Math.max(x, u), R = Math.min(x + k.nodeSize, f);
          t.addMark(B, R, o.create({ ...z.attrs, ...e }));
        }
      }));
    }), p && (h !== void 0 && r && t.setNodeMarkup(h, void 0, { ...p.attrs, ...e }), o && p.marks.length && p.marks.forEach((k) => {
      o === k.type && r && t.addMark(m, b, o.create({ ...k.attrs, ...e }));
    }));
  }), l;
}, Dr = new Gn("__tiptap_decorations__"), Mb = (n) => ({ tr: e, dispatch: t }) => (t && e.setMeta(Dr, { type: "force", name: n }), !0), Eb = (n, e = {}) => ({ state: t, dispatch: i }) => {
  const r = jt(n, t.schema);
  return Ip(r, e)(t, i);
}, Tb = (n, e = {}) => ({ state: t, dispatch: i }) => {
  const r = jt(n, t.schema);
  return Rp(r, e)(t, i);
};
var Nb = kp({ blur: () => Ug, clearContent: () => qg, clearNodes: () => Kg, command: () => Hg, createParagraphNear: () => Jg, cut: () => Gg, deleteCurrentNode: () => Yg, deleteNode: () => Xg, deleteRange: () => Qg, deleteSelection: () => ev, enter: () => tv, exitCode: () => nv, extendMarkRange: () => iv, first: () => rv, focus: () => ov, forEach: () => av, insertContent: () => lv, insertContentAt: () => cv, insertDefaultBlock: () => dv, joinBackward: () => hv, joinDown: () => fv, joinForward: () => pv, joinItemBackward: () => mv, joinItemForward: () => gv, joinTextblockBackward: () => vv, joinTextblockForward: () => bv, joinUp: () => uv, keyboardShortcut: () => kv, lift: () => wv, liftEmptyBlock: () => xv, liftListItem: () => Sv, newlineInCode: () => Cv, resetAttributes: () => Mv, scrollIntoView: () => Ev, selectAll: () => Tv, selectNodeBackward: () => Nv, selectNodeForward: () => Ov, selectParentNode: () => Av, selectTextblockEnd: () => Dv, selectTextblockStart: () => _v, setContent: () => Iv, setMark: () => ib, setMeta: () => rb, setNode: () => sb, setNodeSelection: () => ob, setTextDirection: () => ab, setTextSelection: () => lb, sinkListItem: () => cb, splitBlock: () => db, splitListItem: () => ub, toggleList: () => gb, toggleMark: () => vb, toggleNode: () => bb, toggleWrap: () => yb, undoInputRule: () => kb, unsetAllMarks: () => wb, unsetMark: () => xb, unsetTextDirection: () => Sb, updateAttributes: () => Cb, updateDecorations: () => Mb, wrapIn: () => Eb, wrapInList: () => Tb });
const _r = /* @__PURE__ */ new WeakMap();
function Ob(n, e) {
  var t;
  _r.set(n, ((t = _r.get(n)) !== null && t !== void 0 ? t : 0) + 1);
  try {
    return e();
  } finally {
    var i;
    const r = ((i = _r.get(n)) !== null && i !== void 0 ? i : 1) - 1;
    r > 0 ? _r.set(n, r) : _r.delete(n);
  }
}
function Ab(n) {
  return _r.has(n);
}
var Db = class {
  constructor() {
    this.callbacks = {};
  }
  on(n, e) {
    return this.callbacks[n] || (this.callbacks[n] = []), this.callbacks[n].push(e), this;
  }
  emit(n, ...e) {
    const t = this.callbacks[n];
    return t && t.forEach((i) => i.apply(this, e)), this;
  }
  off(n, e) {
    const t = this.callbacks[n];
    return t && (e ? this.callbacks[n] = t.filter((i) => i !== e) : delete this.callbacks[n]), this;
  }
  once(n, e) {
    const t = (...i) => {
      this.off(n, t), e.apply(this, i);
    };
    return this.on(n, t);
  }
  removeAllListeners() {
    this.callbacks = {};
  }
};
const hf = typeof process < "u" && process.env.NODE_ENV !== "production";
function _b(n) {
  return n.kind === "widget";
}
function pf(n, e) {
  const t = [], i = /* @__PURE__ */ new Set();
  for (const r of n)
    r.kind === "widget" && _b(r) && i.add(r.key), t.push(r.toPMDecoration(e));
  return { decorations: t, widgetKeys: i };
}
function Ib(n, e, t) {
  const { decorations: i, widgetKeys: r } = pf(e, t);
  return { set: ht.create(n, i), widgetKeys: r };
}
function mf({ position: n, from: e, to: t, docSize: i }) {
  return n < e ? !1 : n < t ? !0 : n === t && t === i;
}
function Rb({ decorations: n, from: e, to: t, docSize: i, extensionName: r, warnedExtensions: s }) {
  return n.filter((o) => mf({ position: o.anchor, from: e, to: t, docSize: i }) ? !0 : (o.anchor === t || s.has(r) || (s.add(r), console.warn(`[tiptap warn]: Extension "${r}" returned a decoration outside the requested range [${e}, ${t}). It was ignored.`)), !1));
}
function gf(n) {
  var e;
  const t = (e = n.spec) === null || e === void 0 ? void 0 : e.key;
  return typeof t == "string" ? t : void 0;
}
function Pb(n) {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map();
  for (const o of n.find()) {
    var i, r, s;
    const a = gf(o);
    if (!a) continue;
    const l = (i = o.spec.extensionName) !== null && i !== void 0 ? i : "unknown", d = (r = e.get(a)) !== null && r !== void 0 ? r : /* @__PURE__ */ new Set();
    d.add(l), e.set(a, d), t.set(a, ((s = t.get(a)) !== null && s !== void 0 ? s : 0) + 1);
  }
  return Array.from(e, ([o, a]) => ({ key: o, extensions: a })).filter(({ key: o }) => {
    var a;
    return ((a = t.get(o)) !== null && a !== void 0 ? a : 0) > 1;
  });
}
function vf(n) {
  return n.jsonID === "attr";
}
function Bb(n) {
  let e = !1;
  if (n.getMap().forEach(() => {
    e = !0;
  }), e || vf(n)) return !0;
  const t = n;
  return typeof t.from == "number" && typeof t.to == "number";
}
function zb(n, e) {
  let t = null, i = 0, r = 0;
  for (let s = 0; s < n.childCount && !(r > e.to); s += 1) {
    const o = r + n.child(s).nodeSize;
    o >= e.from && (t === null && (t = r), i = o), r = o;
  }
  return t === null ? null : { from: t, to: i };
}
function Lb(n, e) {
  if (n.steps.some((s) => !Bb(s))) return { type: "full" };
  const t = of(n).map(({ newRange: s }) => s);
  n.steps.forEach((s, o) => {
    if (!vf(s)) return;
    const a = n.mapping.slice(o);
    t.push({ from: a.map(s.pos, -1), to: a.map(s.pos + 1) });
  });
  const i = [];
  for (const s of t) {
    const o = zb(e, s);
    o && i.push(o);
  }
  i.sort((s, o) => s.from - o.from);
  const r = [];
  for (const s of i) {
    const o = r[r.length - 1];
    o && s.from <= o.to ? o.to = Math.max(o.to, s.to) : r.push({ ...s });
  }
  return { type: "ranges", ranges: r };
}
function bf(n, e, t, i) {
  return n.map(e, t, { onRemove: (r) => {
    const s = r == null ? void 0 : r.key;
    typeof s == "string" && i.delete(s);
  } });
}
function Fb(n, e, t) {
  var i, r;
  const s = (i = e.decorationSetsByExtension[n]) !== null && i !== void 0 ? i : ht.empty, o = new Set((r = e.widgetKeysByExtension[n]) !== null && r !== void 0 ? r : []);
  return { set: bf(s, t.mapping, t.doc, o), widgetKeys: o };
}
function nd(n, e) {
  const t = Object.values(e).flatMap((i) => i.find());
  return ht.create(n, t);
}
function id(n) {
  const e = /* @__PURE__ */ new Set();
  for (const t of Object.values(n)) for (const i of t) e.add(i);
  return e;
}
function Vb(n, e) {
  var t;
  switch ((t = e.update) !== null && t !== void 0 ? t : "document") {
    case "document":
      if (e.createInRange) throw new Error(`[tiptap error]: Extension "${n}" provides createInRange() but does not use the "changedRanges" decoration update strategy.`);
      return;
    case "changedRanges":
      if (!e.createInRange) throw new Error(`[tiptap error]: Extension "${n}" uses the "changedRanges" decoration update strategy but does not provide createInRange().`);
      return;
    case "manual":
      if (e.createInRange) throw new Error(`[tiptap error]: Extension "${n}" uses the "manual" decoration update strategy, which is not compatible with createInRange(). createInRange() requires the "changedRanges" strategy.`);
      if (e.shouldUpdate) throw new Error(`[tiptap error]: Extension "${n}" cannot combine the "manual" decoration update strategy with shouldUpdate().`);
      return;
    default:
      throw new Error(`[tiptap error]: Extension "${n}" uses an unknown decoration update strategy. Expected "document", "changedRanges", or "manual".`);
  }
}
function jb(n, e, t) {
  return t ? !0 : n.update === "manual" ? !1 : n.shouldUpdate ? n.shouldUpdate(e) : e.tr.docChanged;
}
const Wb = /* @__PURE__ */ new Set();
var Ub = class {
  constructor(n) {
    this.warnedWidgetKeys = /* @__PURE__ */ new Set(), this.warnedOutOfRangeExtensions = /* @__PURE__ */ new Set(), this.handleBeforeTransaction = ({ nextState: e }) => {
      const t = Dr.getState(e);
      t && this.warnDuplicateWidgetKeys(t);
    }, this.editor = n.editor, this.entries = this.resolveEntries(n.entries), this.entries.forEach(({ name: e, spec: t }) => Vb(e, t)), this.plugin = this.entries.length > 0 ? this.createPlugin() : null, this.editor.on("beforeTransaction", this.handleBeforeTransaction);
  }
  destroy() {
    this.editor.off("beforeTransaction", this.handleBeforeTransaction);
  }
  liveWidgetKeys() {
    var n, e;
    return (n = (e = Dr.getState(this.editor.state)) === null || e === void 0 ? void 0 : e.widgetKeys) !== null && n !== void 0 ? n : Wb;
  }
  get mountedView() {
    return this.editor.isDestroyed ? null : this.editor.view;
  }
  resolveEntries(n) {
    const e = [];
    for (const { name: t, addDecorations: i } of n) {
      const r = i();
      r && e.push({ name: t, spec: r });
    }
    return e;
  }
  createPlugin() {
    const { editor: n, entries: e } = this;
    return new _n({ key: Dr, state: { init: (t, i) => {
      const r = {}, s = {};
      for (const { name: a, spec: l } of e) {
        const { set: d, widgetKeys: u } = this.buildFullSet(a, l, i);
        r[a] = d, s[a] = u;
      }
      const o = { decorationSetsByExtension: r, widgetKeysByExtension: s, mergedDecorationSet: this.buildMergedSet(i.doc, r), widgetKeys: id(s) };
      return this.warnDuplicateWidgetKeys(o), o;
    }, apply: (t, i, r, s) => {
      const o = t.getMeta(Dr), a = (o == null ? void 0 : o.type) === "force" && !o.name, l = (o == null ? void 0 : o.type) === "force" ? o.name : void 0, d = {}, u = {}, f = /* @__PURE__ */ new Set();
      return Ob(n, () => {
        for (const { name: h, spec: p } of e) {
          const m = a || l === h;
          if (jb(p, { editor: n, tr: t, oldState: r, newState: s }, m))
            if (p.update === "changedRanges" && t.docChanged && !m) {
              const b = this.applyChangedRangesRecompute(h, p, i, t, s);
              d[h] = b.set, u[h] = b.widgetKeys, f.add(h);
            } else {
              const { set: b, widgetKeys: k } = this.buildFullSet(h, p, s);
              d[h] = b, u[h] = k, f.add(h);
            }
          else {
            const b = Fb(h, i, t);
            d[h] = b.set, u[h] = b.widgetKeys;
          }
        }
      }), f.size === 0 && !t.docChanged ? i : { decorationSetsByExtension: d, widgetKeysByExtension: u, mergedDecorationSet: this.mergeAfterApply({ entries: e, previous: i, tr: t, decorationSetsByExtension: d, recomputedNames: f }), widgetKeys: id(u) };
    } }, props: { decorations(t) {
      var i, r;
      return (i = (r = Dr.getState(t)) === null || r === void 0 ? void 0 : r.mergedDecorationSet) !== null && i !== void 0 ? i : ht.empty;
    } } });
  }
  applyChangedRangesRecompute(n, e, t, i, r) {
    const s = Lb(i, r.doc);
    return s.type === "full" ? this.buildFullSet(n, e, r) : this.rebuildRanges(n, e, t, i, r, s.ranges);
  }
  rebuildRanges(n, e, t, i, r, s) {
    var o, a;
    const l = (o = t.decorationSetsByExtension[n]) !== null && o !== void 0 ? o : ht.empty, d = new Set((a = t.widgetKeysByExtension[n]) !== null && a !== void 0 ? a : []);
    let u = bf(l, i.mapping, i.doc, d);
    const f = r.doc.content.size;
    for (const { from: h, to: p } of s) {
      const m = u.find(h, p).filter((x) => mf({ position: x.from, from: h, to: p, docSize: f }));
      for (const x of m) {
        const z = gf(x);
        z && d.delete(z);
      }
      u = u.remove(m);
      const { decorations: b, widgetKeys: k } = pf(Rb({ decorations: this.runCreate(n, "createInRange", () => e.createInRange({ editor: this.editor, state: r, view: this.mountedView, from: h, to: p })), from: h, to: p, docSize: f, extensionName: n, warnedExtensions: this.warnedOutOfRangeExtensions }), n);
      u = u.add(r.doc, b);
      for (const x of k) d.add(x);
    }
    return { set: u, widgetKeys: d };
  }
  buildFullSet(n, e, t) {
    const i = this.runCreate(n, "create", () => e.create({ editor: this.editor, state: t, view: this.mountedView }));
    return Ib(t.doc, i, n);
  }
  runCreate(n, e, t) {
    try {
      return t();
    } catch (i) {
      return console.error(`[tiptap error]: Extension "${n}" threw in \`addDecorations().${e}()\`. Its decorations were dropped for this update.`, i), [];
    }
  }
  warnDuplicateWidgetKeys(n) {
    if (!hf) return;
    if (n.widgetKeys.size === 0) {
      this.warnedWidgetKeys.clear();
      return;
    }
    const e = Pb(n.mergedDecorationSet), t = new Set(e.map(({ key: i }) => i));
    for (const { key: i, extensions: r } of e) {
      if (this.warnedWidgetKeys.has(i)) continue;
      const s = Array.from(r).map((o) => `"${o}"`).join(", ");
      console.warn(`[tiptap warn]: Duplicate widget decoration key "${i}" in extension${r.size === 1 ? "" : "s"} ${s}. Widget decoration keys must be globally unique, otherwise ProseMirror misplaces the widget DOM. Use a stable, unique key (e.g. \`comment-\${id}\`).`);
    }
    this.warnedWidgetKeys = t;
  }
  buildMergedSet(n, e) {
    const t = Object.keys(e);
    return t.length === 1 ? e[t[0]] : nd(n, e);
  }
  mergeAfterApply({ entries: n, previous: e, tr: t, decorationSetsByExtension: i, recomputedNames: r }) {
    return n.length === 1 ? i[n[0].name] : r.size === 0 ? e.mergedDecorationSet.map(t.mapping, t.doc) : nd(t.doc, i);
  }
};
function S1(n, e) {
  const { selection: t } = n, { $from: i } = t;
  if (t instanceof re) {
    const s = i.index();
    return i.parent.canReplaceWith(s, s + 1, e);
  }
  let r = i.depth;
  for (; r >= 0; ) {
    const s = i.index(r);
    if (i.node(r).contentMatchAt(s).matchType(e)) return !0;
    r -= 1;
  }
  return !1;
}
function qb(n, e, t) {
  const i = document.querySelector("style[data-tiptap-style]");
  if (i !== null) return i;
  const r = document.createElement("style");
  return e && r.setAttribute("nonce", e), r.setAttribute("data-tiptap-style", ""), r.innerHTML = n, document.getElementsByTagName("head")[0].appendChild(r), r;
}
function Kb(n) {
  return typeof n == "number";
}
function Hb(n) {
  return Object.prototype.toString.call(n).slice(8, -1);
}
function ro(n) {
  return Hb(n) !== "Object" ? !1 : n.constructor === Object && Object.getPrototypeOf(n) === Object.prototype;
}
function C1(n) {
  return typeof n == "string" && n.trim().length > 0 && !/[;{}]/.test(n);
}
function Jb(n, e) {
  return n.replace(/^[ \t]*/, (t) => {
    let r = 0;
    for (const s of t) r += s === "	" ? 4 - r % 4 : 1;
    return " ".repeat(Math.max(0, r - e));
  });
}
function Gb(n, e) {
  const t = `text
${n}
`, i = e(t)[0];
  return ((i == null ? void 0 : i.type) === "paragraph" || (i == null ? void 0 : i.type) === "text") && i.raw === t;
}
function Yb(n, e, t) {
  var i;
  const r = e.split(`
`), s = (i = t.isParagraphContinuation) !== null && i !== void 0 ? i : ((a) => Gb(a, t.blockTokens));
  let o = 0;
  for (const a of r) {
    if (!a.trim() || !s(a)) break;
    o += 1;
  }
  return { mainContent: [n, ...r.slice(0, o).map((a) => a.trimStart())].join(`
`), nestedContent: r.slice(o).join(`
`) };
}
function M1(n, e, t) {
  const i = n.split(`
`), r = [];
  let s = "", o = 0;
  const a = e.baseIndentSize || 2;
  for (; o < i.length; ) {
    const u = i[o], f = u.match(e.itemPattern);
    if (!f) {
      if (r.length > 0) break;
      if (u.trim() === "") {
        o += 1, s = `${s}${u}
`;
        continue;
      } else return;
    }
    const h = e.extractItemData(f), { indentLevel: p, mainContent: m } = h;
    s = `${s}${u}
`;
    const b = [m];
    for (o += 1; o < i.length; ) {
      var l;
      const B = i[o];
      if (B.trim() === "") {
        var d;
        const R = i.slice(o + 1).findIndex((J) => J.trim() !== "");
        if (R === -1) break;
        if ((((d = i[o + 1 + R].match(/^(\s*)/)) === null || d === void 0 || (d = d[1]) === null || d === void 0 ? void 0 : d.length) || 0) > p) {
          b.push(B), s = `${s}${B}
`, o += 1;
          continue;
        } else break;
      }
      if ((((l = B.match(/^(\s*)/)) === null || l === void 0 || (l = l[1]) === null || l === void 0 ? void 0 : l.length) || 0) > p)
        b.push(B), s = `${s}${B}
`, o += 1;
      else break;
    }
    let k;
    const x = b.slice(1);
    if (x.length > 0) {
      const B = Yb(m, x.map((J) => Jb(J, p + a)).join(`
`), t);
      h.mainContent = B.mainContent;
      const R = B.nestedContent;
      R.trim() && (e.customNestedParser ? k = e.customNestedParser(R) : k = t.blockTokens(R));
    }
    const z = e.createToken(h, k);
    r.push(z);
  }
  if (r.length !== 0)
    return { items: r, raw: s.slice(0, n.length) };
}
const rd = 4;
function sd(n) {
  let e = 0;
  for (const t of n) e = t === "	" ? e + rd - e % rd : e + 1;
  return e;
}
function E1(n, e, t, i, r) {
  if (!n || !Array.isArray(n.content)) return "";
  const s = typeof t == "function" ? t(i) : t, [o, ...a] = n.content, l = e.renderChildren([o]);
  let d = `${s}${r != null && r.indentMainContent ? l.split(`
`).map((u, f) => f === 0 ? u : e.indent(u)).join(`
`) : l}`;
  return a && a.length > 0 && a.forEach((u, f) => {
    var h, p;
    const m = (h = (p = e.renderChild) === null || p === void 0 ? void 0 : p.call(e, u, f + 1)) !== null && h !== void 0 ? h : e.renderChildren([u]);
    if (m != null) {
      const b = (x) => {
        if (!(r != null && r.alignNestedToPrefix)) return e.indent(x);
        const z = e.indent(""), B = sd(s);
        return (sd(z) >= B ? z : " ".repeat(B)) + x;
      }, k = m.split(`
`).map((x) => b(x || "")).join(`
`);
      d += u.type === "paragraph" ? `

${k}` : `
${k}`;
    }
  }), d;
}
function yf(n, e) {
  const t = { ...n };
  return ro(n) && ro(e) && Object.keys(e).forEach((i) => {
    ro(e[i]) && ro(n[i]) ? t[i] = yf(n[i], e[i]) : t[i] = e[i];
  }), t;
}
function Xb(n, e, t = {}) {
  const { state: i } = e, { doc: r, tr: s } = i, o = n;
  r.descendants((a, l) => {
    const d = s.mapping.map(l), u = s.mapping.map(l) + a.nodeSize;
    let f = null;
    if (a.marks.forEach((p) => {
      if (p !== o) return !1;
      f = p;
    }), !f) return;
    let h = !1;
    if (Object.keys(t).forEach((p) => {
      t[p] !== f.attrs[p] && (h = !0);
    }), h) {
      const p = n.type.create({ ...n.attrs, ...t });
      s.removeMark(d, u, n.type), s.addMark(d, u, p);
    }
  }), s.docChanged && e.view.dispatch(s);
}
var jo = class {
  constructor(n) {
    var e;
    this.find = n.find, this.handler = n.handler, this.undoable = (e = n.undoable) !== null && e !== void 0 ? e : !0;
  }
};
const Qb = (n, e) => {
  if (al(e)) return e.exec(n);
  const t = e(n);
  if (!t) return null;
  const i = [t.text];
  return i.index = t.index, i.input = n, i.data = t.data, t.replaceWith && (t.text.includes(t.replaceWith) || console.warn('[tiptap warn]: "inputRuleMatch.replaceWith" must be part of "inputRuleMatch.text".'), i.push(t.replaceWith)), i;
};
function Zb(n) {
  const { editor: e, from: t, to: i, text: r, insertText: s } = n;
  if (!s) return { inputTransaction: null, tr: e.view.state.tr };
  const o = e.view.state.tr.insertText(r, t, i);
  return { inputTransaction: o, tr: mi.create({ doc: o.doc, selection: o.selection, storedMarks: o.storedMarks }).tr };
}
function $b(n) {
  const { editor: e, from: t, to: i, text: r, rule: s, match: o, plugin: a, insertText: l } = n, { view: d } = e, { inputTransaction: u, tr: f } = Zb({ editor: e, from: t, to: i, text: r, insertText: l }), h = u ? t + r.length : i, p = Lo({ state: d.state, transaction: f }), m = { from: t - (o[0].length - r.length), to: h }, { commands: b, chain: k, can: x } = new Rr({ editor: e, state: p });
  return s.handler({ state: p, range: m, match: o, commands: b, chain: k, can: x }) === null || !f.steps.length ? !1 : (u && (d.dispatch(u), !d.state.doc.eq(u.doc)) || (qi(f), f.setMeta("inputRule", !0), s.undoable && f.setMeta(a, { transform: f, from: t, to: h, text: r }), d.dispatch(f)), !0);
}
function ey(n, e, t) {
  const i = e[0].length - t.length;
  if (i <= 0) return !0;
  const r = n.parentOffset - i;
  return r >= 0 && n.parent.textBetween(r, n.parentOffset) === e[0].slice(0, i);
}
function so(n) {
  var e;
  const { editor: t, from: i, to: r, text: s, rules: o, plugin: a, insertText: l } = n, { view: d } = t;
  if (d.composing) return !1;
  const u = d.state.doc.resolve(i);
  if (u.parent.type.spec.code || !((e = u.nodeBefore || u.nodeAfter) === null || e === void 0) && e.marks.find((h) => h.type.spec.code)) return !1;
  const f = Xv(u) + s;
  for (const h of o) {
    const p = Qb(f, h.find);
    if (!(!p || !ey(u, p, s)) && $b({ editor: t, from: i, to: r, text: s, rule: h, match: p, plugin: a, insertText: l }))
      return !0;
  }
  return !1;
}
function ty(n) {
  const { editor: e, rules: t } = n, i = new _n({ state: { init() {
    return null;
  }, apply(r, s, o) {
    const a = r.getMeta(i);
    if (a) return a;
    const l = r.getMeta("applyInputRules");
    return l && setTimeout(() => {
      let { text: d } = l;
      typeof d == "string" ? d = d : d = dl(N.from(d), o.schema);
      const { from: u } = l, f = u + d.length;
      so({ editor: e, from: u, to: f, text: d, rules: t, plugin: i });
    }), r.selectionSet || r.docChanged ? null : s;
  } }, props: { handleTextInput(r, s, o, a) {
    return so({ editor: e, from: s, to: o, text: a, rules: t, plugin: i, insertText: !0 });
  }, handleDOMEvents: { compositionend: (r) => (setTimeout(() => {
    const { $cursor: s } = r.state.selection;
    s && so({ editor: e, from: s.pos, to: s.pos, text: "", rules: t, plugin: i });
  }), !1) }, handleKeyDown(r, s) {
    if (s.key !== "Enter") return !1;
    const { $cursor: o } = r.state.selection;
    return o ? so({ editor: e, from: o.pos, to: o.pos, text: `
`, rules: t, plugin: i }) : !1;
  } }, isInputRules: !0 });
  return i;
}
var pl = class {
  constructor(n = {}) {
    this.type = "extendable", this.parent = null, this.child = null, this.name = "", this.config = { name: this.name }, this.config = { ...this.config, ...n }, this.name = this.config.name;
  }
  get options() {
    return { ...qe(X(this, "addOptions", { name: this.name })) };
  }
  get storage() {
    return { ...qe(X(this, "addStorage", { name: this.name, options: this.options })) };
  }
  configure(n = {}) {
    const e = this.extend({ ...this.config, addOptions: () => yf(this.options, n) });
    return e.name = this.name, e.parent = this.parent, this.child = null, e;
  }
  extend(n = {}) {
    const e = new this.constructor({ ...this.config, ...n });
    return e.parent = this, this.child = e, e.name = "name" in n ? n.name : e.parent.name, e;
  }
}, ny = class kf extends pl {
  constructor(...e) {
    super(...e), this.type = "mark";
  }
  static create(e = {}) {
    const t = typeof e == "function" ? e() : e;
    return new kf(t);
  }
  static handleExit({ editor: e, mark: t }) {
    const { tr: i } = e.state, r = e.state.selection.$from;
    if (r.pos === r.end()) {
      const s = r.marks();
      if (!s.find((a) => (a == null ? void 0 : a.type.name) === t.name)) return !1;
      const o = s.find((a) => (a == null ? void 0 : a.type.name) === t.name);
      return o && i.removeStoredMark(o), i.insertText(" ", r.pos), e.view.dispatch(i), !0;
    }
    return !1;
  }
  configure(e) {
    return super.configure(e);
  }
  extend(e) {
    const t = typeof e == "function" ? e() : e;
    return super.extend(t);
  }
}, iy = class {
  constructor(n) {
    this.find = n.find, this.handler = n.handler;
  }
};
const ry = (n, e, t) => {
  if (al(e)) return [...n.matchAll(e)];
  const i = e(n, t);
  return i ? i.map((r) => {
    const s = [r.text];
    return s.index = r.index, s.input = n, s.data = r.data, r.replaceWith && (r.text.includes(r.replaceWith) || console.warn('[tiptap warn]: "pasteRuleMatch.replaceWith" must be part of "pasteRuleMatch.text".'), s.push(r.replaceWith)), s;
  }) : [];
};
function sy(n) {
  const { editor: e, state: t, from: i, to: r, rule: s, pasteEvent: o, dropEvent: a } = n, { commands: l, chain: d, can: u } = new Rr({ editor: e, state: t }), f = [];
  return t.doc.nodesBetween(i, r, (h, p) => {
    var m, b, k, x;
    if (!((m = h.type) === null || m === void 0 || (m = m.spec) === null || m === void 0) && m.code || !(h.isText || h.isTextblock || h.isInline)) return;
    const z = (b = (k = (x = h.content) === null || x === void 0 ? void 0 : x.size) !== null && k !== void 0 ? k : h.nodeSize) !== null && b !== void 0 ? b : 0, B = Math.max(i, p), R = Math.min(r, p + z);
    if (B >= R) return;
    const J = h.isText ? h.text || "" : h.textBetween(B - p, R - p, void 0, "￼");
    ry(J, s.find, o).forEach((oe) => {
      if (oe.index === void 0) return;
      const H = B + oe.index + 1, L = H + oe[0].length, Z = { from: t.tr.mapping.map(H), to: t.tr.mapping.map(L) }, se = s.handler({ state: t, range: Z, match: oe, commands: l, chain: d, can: u, pasteEvent: o, dropEvent: a });
      f.push(se);
    });
  }), f.every((h) => h !== null);
}
let Nr = null;
const oy = (n) => {
  var e;
  const t = new ClipboardEvent("paste", { clipboardData: new DataTransfer() });
  return (e = t.clipboardData) === null || e === void 0 || e.setData("text/html", n), t;
};
function ay(n) {
  const { editor: e, rules: t } = n;
  let i = null, r = !1, s = !1, o = typeof ClipboardEvent < "u" ? new ClipboardEvent("paste") : null, a;
  try {
    a = typeof DragEvent < "u" ? new DragEvent("drop") : null;
  } catch {
    a = null;
  }
  const l = ({ state: d, from: u, to: f, rule: h, pasteEvt: p }) => {
    const m = d.tr, b = Lo({ state: d, transaction: m });
    if (!(!sy({ editor: e, state: b, from: Math.max(u - 1, 0), to: f.b - 1, rule: h, pasteEvent: p, dropEvent: a }) || !m.steps.length)) {
      try {
        a = typeof DragEvent < "u" ? new DragEvent("drop") : null;
      } catch {
        a = null;
      }
      return o = typeof ClipboardEvent < "u" ? new ClipboardEvent("paste") : null, m;
    }
  };
  return e.on("destroy", () => {
    Nr === e && (Nr = null);
  }), t.map((d) => new _n({ view(u) {
    const f = (p) => {
      var m;
      i = !((m = u.dom.parentElement) === null || m === void 0) && m.contains(p.target) ? u.dom.parentElement : null, i && (Nr = e);
    }, h = () => {
      Nr && (Nr = null);
    };
    return window.addEventListener("dragstart", f), window.addEventListener("dragend", h), { destroy() {
      window.removeEventListener("dragstart", f), window.removeEventListener("dragend", h);
    } };
  }, props: { handleDOMEvents: { drop: (u, f) => {
    if (s = i === u.dom.parentElement, a = f, !s) {
      const h = Nr;
      h != null && h.isEditable && setTimeout(() => {
        if (h.isDestroyed) return;
        const p = h.state.selection;
        p && h.commands.deleteRange({ from: p.from, to: p.to });
      }, 10);
    }
    return !1;
  }, paste: (u, f) => {
    var h;
    const p = (h = f.clipboardData) === null || h === void 0 ? void 0 : h.getData("text/html");
    return o = f, r = !!(p != null && p.includes("data-pm-slice")), !1;
  } } }, appendTransaction: (u, f, h) => {
    const p = u[0], m = p.getMeta("uiEvent") === "paste" && !r, b = p.getMeta("uiEvent") === "drop" && !s, k = p.getMeta("applyPasteRules"), x = !!k;
    if (!m && !b && !x) return;
    if (x) {
      let { text: R } = k;
      typeof R == "string" ? R = R : R = dl(N.from(R), h.schema);
      const { from: J } = k, oe = J + R.length, H = oy(R);
      return l({ rule: d, state: h, from: J, to: { b: oe }, pasteEvt: H });
    }
    const z = f.doc.content.findDiffStart(h.doc.content), B = f.doc.content.findDiffEnd(h.doc.content);
    if (!(!Kb(z) || !B || z === B.b))
      return l({ rule: d, state: h, from: z, to: B, pasteEvt: o });
  } }));
}
var Wo = class {
  constructor(n, e) {
    this.splittableMarks = [], this.nonClearableMarks = [], this.decorationManager = null, this.editor = e, this.baseExtensions = n, this.extensions = nf(n), this.hasSchemaSpec = e.options.schemaSpec !== void 0, this.schema = qv(this.extensions, e, e.options.schemaSpec), this.setupExtensions();
  }
  get commands() {
    return this.extensions.reduce((n, e) => {
      const t = X(e, "addCommands", { name: e.name, options: e.options, storage: this.editor.extensionStorage[e.name], editor: this.editor, type: Tr(e.name, this.schema) });
      return t ? { ...n, ...t() } : n;
    }, {});
  }
  get plugins() {
    const { editor: n } = this, e = ys([...this.extensions].reverse()).flatMap((i) => {
      const r = { name: i.name, options: i.options, storage: this.editor.extensionStorage[i.name], editor: n, type: Tr(i.name, this.schema) }, s = [], o = X(i, "addKeyboardShortcuts", r);
      let a = {};
      if (i.type === "mark" && X(i, "exitable", r) && (a.ArrowRight = () => ny.handleExit({ editor: n, mark: i })), o) {
        const h = Object.fromEntries(Object.entries(o()).map(([p, m]) => [p, () => m({ editor: n })]));
        a = { ...a, ...h };
      }
      const l = _g(a);
      s.push(l);
      const d = X(i, "addInputRules", r);
      if (Zc(i, n.options.enableInputRules) && d) {
        const h = d();
        if (h && h.length) {
          const p = ty({ editor: n, rules: h }), m = Array.isArray(p) ? p : [p];
          s.push(...m);
        }
      }
      const u = X(i, "addPasteRules", r);
      if (Zc(i, n.options.enablePasteRules) && u) {
        const h = u();
        if (h && h.length) {
          const p = ay({ editor: n, rules: h });
          s.push(...p);
        }
      }
      const f = X(i, "addProseMirrorPlugins", r);
      if (f) {
        const h = f();
        s.push(...h);
      }
      return s;
    }), t = this.createDecorationPlugin();
    return t && e.push(t), e;
  }
  createDecorationPlugin() {
    var n;
    const { editor: e } = this;
    (n = this.decorationManager) === null || n === void 0 || n.destroy();
    const t = [];
    return this.extensions.forEach((i) => {
      const r = X(i, "addDecorations", { name: i.name, options: i.options, storage: this.editor.extensionStorage[i.name], editor: e, type: Tr(i.name, this.schema) });
      r && t.push({ name: i.name, addDecorations: r });
    }), this.decorationManager = new Ub({ editor: e, entries: t }), this.decorationManager.plugin;
  }
  get attributes() {
    const n = ul(this.extensions);
    return this.hasSchemaSpec ? ef(n, this.schema) : n;
  }
  get nodeViews() {
    const { editor: n } = this, { nodeExtensions: e } = Vr(this.extensions);
    return Object.fromEntries(e.filter((t) => !!X(t, "addNodeView")).map((t) => {
      const i = this.attributes.filter((a) => a.type === t.name), r = X(t, "addNodeView", { name: t.name, options: t.options, storage: this.editor.extensionStorage[t.name], editor: n, type: jt(t.name, this.schema) });
      if (!r) return [];
      const s = r();
      if (!s) return [];
      const o = (a, l, d, u, f) => {
        const h = Oo(a, i);
        return s({ node: a, view: l, getPos: d, decorations: u, innerDecorations: f, editor: n, extension: t, HTMLAttributes: h });
      };
      return [t.name, o];
    }));
  }
  dispatchTransaction(n) {
    const { editor: e } = this;
    return ys([...this.extensions].reverse()).reduceRight((t, i) => {
      const r = { name: i.name, options: i.options, storage: this.editor.extensionStorage[i.name], editor: e, type: Tr(i.name, this.schema) }, s = X(i, "dispatchTransaction", r);
      return s ? (o) => {
        s.call(r, { transaction: o, next: t });
      } : t;
    }, n);
  }
  transformPastedHTML(n) {
    const { editor: e } = this;
    return ys([...this.extensions]).reduce((t, i) => {
      const r = { name: i.name, options: i.options, storage: this.editor.extensionStorage[i.name], editor: e, type: Tr(i.name, this.schema) }, s = X(i, "transformPastedHTML", r);
      return s ? (o, a) => {
        const l = t(o, a);
        return s.call(r, l);
      } : t;
    }, n || ((t) => t));
  }
  get markViews() {
    const { editor: n } = this, { markExtensions: e } = Vr(this.extensions);
    return Object.fromEntries(e.filter((t) => !!X(t, "addMarkView")).map((t) => {
      const i = this.attributes.filter((o) => o.type === t.name), r = X(t, "addMarkView", { name: t.name, options: t.options, storage: this.editor.extensionStorage[t.name], editor: n, type: ki(t.name, this.schema) });
      if (!r) return [];
      const s = (o, a, l) => {
        const d = Oo(o, i);
        return r()({ mark: o, view: a, inline: l, editor: n, extension: t, HTMLAttributes: d, updateAttributes: (u) => {
          Xb(o, n, u);
        } });
      };
      return [t.name, s];
    }));
  }
  destroy() {
    var n;
    (n = this.decorationManager) === null || n === void 0 || n.destroy(), this.extensions.forEach((e) => {
      let t = e;
      for (; t.parent; ) {
        const i = t.parent;
        i.child === t && (i.child = null), t = i;
      }
    }), this.extensions = [], this.baseExtensions = [], this.decorationManager = null, this.schema = null, this.editor = null;
  }
  setupExtensions() {
    const n = this.extensions;
    this.editor.extensionStorage = Object.fromEntries(n.map((e) => [e.name, e.storage])), n.forEach((e) => {
      const t = { name: e.name, options: e.options, storage: this.editor.extensionStorage[e.name], editor: this.editor, type: Tr(e.name, this.schema) };
      if (e.type === "mark") {
        var i, r;
        (!((i = qe(X(e, "keepOnSplit", t))) !== null && i !== void 0) || i) && this.splittableMarks.push(e.name), !((r = qe(X(e, "clearable", t))) !== null && r !== void 0) || r || this.nonClearableMarks.push(e.name);
      }
      const s = X(e, "onBeforeCreate", t), o = X(e, "onCreate", t), a = X(e, "onUpdate", t), l = X(e, "onSelectionUpdate", t), d = X(e, "onTransaction", t), u = X(e, "onFocus", t), f = X(e, "onBlur", t), h = X(e, "onDestroy", t);
      s && this.editor.on("beforeCreate", s), o && this.editor.on("create", o), a && this.editor.on("update", a), l && this.editor.on("selectionUpdate", l), d && this.editor.on("transaction", d), u && this.editor.on("focus", u), f && this.editor.on("blur", f), h && this.editor.on("destroy", h);
    });
  }
};
Wo.resolve = nf;
Wo.sort = ys;
Wo.flatten = cl;
var si = class wf extends pl {
  constructor(...e) {
    super(...e), this.type = "extension";
  }
  static create(e = {}) {
    const t = typeof e == "function" ? e() : e;
    return new wf(t);
  }
  configure(e) {
    return super.configure(e);
  }
  extend(e) {
    const t = typeof e == "function" ? e() : e;
    return super.extend(t);
  }
};
const ly = si.create({ name: "clipboardTextSerializer", addOptions() {
  return { blockSeparator: void 0 };
}, addProseMirrorPlugins() {
  return [new _n({ key: new Gn("clipboardTextSerializer"), props: { clipboardTextSerializer: () => {
    const { editor: n } = this, { state: e, schema: t } = n, { doc: i, selection: r } = e, s = sf(t), { blockSeparator: o } = this.options, a = { ...o !== void 0 ? { blockSeparator: o } : {}, textSerializers: s };
    return [...r.ranges].sort((l, d) => l.$from.pos - d.$from.pos).map(({ $from: l, $to: d }) => rf(i, { from: l.pos, to: d.pos }, a)).join(o ?? `

`);
  } } })];
} }), cy = si.create({ name: "commands", addCommands() {
  return { ...Nb };
} }), dy = si.create({ name: "delete", onUpdate({ transaction: n, appendedTransactions: e }) {
  var t, i;
  const r = () => {
    var s, o, a;
    if ((s = (o = this.editor.options.coreExtensionOptions) === null || o === void 0 || (o = o.delete) === null || o === void 0 || (a = o.filterTransaction) === null || a === void 0 ? void 0 : a.call(o, n)) !== null && s !== void 0 ? s : n.getMeta("y-sync$")) return;
    const l = Rv(n.before, [n, ...e]);
    of(l).forEach((u) => {
      l.mapping.mapResult(u.oldRange.from).deletedAfter && l.mapping.mapResult(u.oldRange.to).deletedBefore && l.before.nodesBetween(u.oldRange.from, u.oldRange.to, (f, h) => {
        const p = h + f.nodeSize - 2, m = u.oldRange.from <= h && p <= u.oldRange.to;
        this.editor.emit("delete", { type: "node", node: f, from: h, to: p, newFrom: l.mapping.map(h), newTo: l.mapping.map(p), deletedRange: u.oldRange, newRange: u.newRange, partial: !m, editor: this.editor, transaction: n, combinedTransform: l });
      });
    });
    const d = l.mapping;
    l.steps.forEach((u, f) => {
      if (u instanceof ni) {
        var h, p;
        const m = d.slice(f).map(u.from, -1), b = d.slice(f).map(u.to), k = d.invert().map(m, -1), x = d.invert().map(b), z = m > 0 ? (h = l.doc.nodeAt(m - 1)) === null || h === void 0 ? void 0 : h.marks.some((R) => R.eq(u.mark)) : !1, B = (p = l.doc.nodeAt(b)) === null || p === void 0 ? void 0 : p.marks.some((R) => R.eq(u.mark));
        this.editor.emit("delete", { type: "mark", mark: u.mark, from: u.from, to: u.to, deletedRange: { from: k, to: x }, newRange: { from: m, to: b }, partial: !!(B || z), editor: this.editor, transaction: n, combinedTransform: l });
      }
    });
  };
  !((t = (i = this.editor.options.coreExtensionOptions) === null || i === void 0 || (i = i.delete) === null || i === void 0 ? void 0 : i.async) !== null && t !== void 0) || t ? setTimeout(r, 0) : r();
} }), uy = si.create({ name: "drop", addProseMirrorPlugins() {
  return [new _n({ key: new Gn("tiptapDrop"), props: { handleDrop: (n, e, t, i) => {
    this.editor.emit("drop", { editor: this.editor, event: e, slice: t, moved: i });
  } } })];
} }), fy = si.create({ name: "editable", addProseMirrorPlugins() {
  return [new _n({ key: new Gn("editable"), props: { editable: () => this.editor.options.editable } })];
} }), hy = new Gn("focusEvents"), py = si.create({ name: "focusEvents", addProseMirrorPlugins() {
  const { editor: n } = this;
  return [new _n({ key: hy, props: { handleDOMEvents: { focus: (e, t) => {
    n.isFocused = !0;
    const i = n.state.tr.setMeta("focus", { event: t }).setMeta("addToHistory", !1);
    return e.dispatch(i), !1;
  }, blur: (e, t) => {
    n.isFocused = !1;
    const i = n.state.tr.setMeta("blur", { event: t }).setMeta("addToHistory", !1);
    return e.dispatch(i), !1;
  } } } })];
} }), my = si.create({ name: "keymap", addKeyboardShortcuts() {
  const n = () => this.editor.commands.first(({ commands: o }) => [() => o.undoInputRule(), () => o.command(({ tr: a }) => {
    const { selection: l, doc: d } = a, { empty: u, $anchor: f } = l, { pos: h, parent: p } = f, m = f.parent.isTextblock && h > 0 ? a.doc.resolve(h - 1) : f, b = m.parent.type.spec.isolating, k = f.pos - f.parentOffset, x = b && m.parent.childCount === 1 ? k === f.pos : Me.atStart(d).from === h;
    return !u || !p.type.isTextblock || p.textContent.length || !x || x && f.parent.type.name === "paragraph" ? !1 : o.clearNodes();
  }), () => o.deleteSelection(), () => o.joinBackward(), () => o.selectNodeBackward()]), e = () => this.editor.commands.first(({ commands: o }) => [() => o.deleteSelection(), () => o.deleteCurrentNode(), () => o.joinForward(), () => o.selectNodeForward()]), i = { Enter: () => this.editor.commands.first(({ commands: o }) => [() => o.newlineInCode(), () => o.createParagraphNear(), () => o.liftEmptyBlock(), () => o.splitBlock()]), "Mod-Enter": () => this.editor.commands.exitCode(), Backspace: n, "Mod-Backspace": n, "Shift-Backspace": n, Delete: e, "Mod-Delete": e, "Mod-a": () => this.editor.commands.selectAll() }, r = { ...i }, s = { ...i, "Ctrl-h": n, "Alt-Backspace": n, "Ctrl-d": e, "Ctrl-Alt-Backspace": e, "Alt-Delete": e, "Alt-d": e, "Ctrl-a": () => this.editor.commands.selectTextblockStart(), "Ctrl-e": () => this.editor.commands.selectTextblockEnd() };
  return No() || Zu() ? s : r;
}, addProseMirrorPlugins() {
  return [new _n({ key: new Gn("clearDocument"), appendTransaction: (n, e, t) => {
    if (n.some((p) => p.getMeta("composition"))) return;
    const i = n.some((p) => p.docChanged) && !e.doc.eq(t.doc), r = n.some((p) => p.getMeta("preventClearDocument"));
    if (!i || r) return;
    const { empty: s, from: o, to: a } = e.selection, l = Me.atStart(e.doc).from, d = Me.atEnd(e.doc).to;
    if (s || !(o === l && a === d) || !fl(t.doc)) return;
    const u = t.tr, f = Lo({ state: t, transaction: u }), { commands: h } = new Rr({ editor: this.editor, state: f });
    if (h.clearNodes(), !!u.steps.length)
      return u;
  } })];
} }), gy = si.create({ name: "paste", addProseMirrorPlugins() {
  return [new _n({ key: new Gn("tiptapPaste"), props: { handlePaste: (n, e, t) => {
    this.editor.emit("paste", { editor: this.editor, event: e, slice: t });
  } } })];
} }), vy = si.create({ name: "tabindex", addOptions() {
  return { value: void 0 };
}, addProseMirrorPlugins() {
  return [new _n({ key: new Gn("tabindex"), props: { attributes: () => {
    var n;
    return !this.editor.isEditable && this.options.value === void 0 ? {} : { tabindex: (n = this.options.value) !== null && n !== void 0 ? n : "0" };
  } } })];
} }), by = si.create({ name: "textDirection", addOptions() {
  return { direction: void 0 };
}, addGlobalAttributes() {
  if (!this.options.direction) return [];
  const { nodeExtensions: n } = Vr(this.extensions);
  return [{ types: n.filter((e) => e.name !== "text").map((e) => e.name), attributes: { dir: { default: this.options.direction, parseHTML: (e) => {
    const t = e.getAttribute("dir");
    return t && (t === "ltr" || t === "rtl" || t === "auto") ? t : this.options.direction;
  }, renderHTML: (e) => e.dir ? { dir: e.dir } : {} } } }];
}, addProseMirrorPlugins() {
  return [new _n({ key: new Gn("textDirection"), props: { attributes: () => {
    const n = this.options.direction;
    return n ? { dir: n } : {};
  } } })];
} });
let od = !1;
function yy(n) {
  if (od) return;
  od = !0;
  let e;
  try {
    const t = yt.fromJSON(n, { from: 0, to: 0 });
    if (!$v(t)) return;
    e = t.slice.content;
  } catch {
    return;
  }
  e instanceof N || console.warn("[tiptap warn]: prosemirror-model is loaded more than once. Wrapping and splitting nodes will fail. Deduplicate it in your lock file, or alias it to a single copy in your bundler.");
}
var ky = class fs {
  get name() {
    return this.node.type.name;
  }
  constructor(e, t, i = !1, r = null) {
    this.currentNode = null, this.actualDepth = null, this.isBlock = i, this.resolvedPos = e, this.editor = t, this.currentNode = r;
  }
  get node() {
    return this.currentNode || this.resolvedPos.node();
  }
  get element() {
    return this.editor.view.domAtPos(this.pos).node;
  }
  get depth() {
    var e;
    return (e = this.actualDepth) !== null && e !== void 0 ? e : this.resolvedPos.depth;
  }
  get pos() {
    return this.resolvedPos.pos;
  }
  get content() {
    return this.node.content;
  }
  set content(e) {
    let t = this.from, i = this.to;
    if (this.isBlock) {
      if (this.content.size === 0) {
        console.error(`You can’t set content on a block node. Tried to set content on ${this.name} at ${this.pos}`);
        return;
      }
      t = this.from + 1, i = this.to - 1;
    }
    this.editor.commands.insertContentAt({ from: t, to: i }, e);
  }
  get attributes() {
    return this.node.attrs;
  }
  get textContent() {
    return this.node.textContent;
  }
  get size() {
    return this.node.nodeSize;
  }
  get from() {
    return this.isBlock ? this.pos : this.resolvedPos.start(this.resolvedPos.depth);
  }
  get range() {
    return { from: this.from, to: this.to };
  }
  get to() {
    return this.isBlock ? this.pos + this.size : this.resolvedPos.end(this.resolvedPos.depth) + (this.node.isText ? 0 : 1);
  }
  get parent() {
    if (this.depth === 0) return null;
    const e = this.resolvedPos.start(this.resolvedPos.depth - 1), t = this.resolvedPos.doc.resolve(e);
    return new fs(t, this.editor);
  }
  get before() {
    let e = this.resolvedPos.doc.resolve(this.from - (this.isBlock ? 1 : 2));
    return e.depth !== this.depth && (e = this.resolvedPos.doc.resolve(this.from - 3)), new fs(e, this.editor);
  }
  get after() {
    let e = this.resolvedPos.doc.resolve(this.to + (this.isBlock ? 2 : 1));
    return e.depth !== this.depth && (e = this.resolvedPos.doc.resolve(this.to + 3)), new fs(e, this.editor);
  }
  get children() {
    const e = [];
    return this.node.content.forEach((t, i) => {
      const r = t.isBlock && !t.isTextblock, s = t.isAtom && !t.isText, o = t.isInline, a = this.pos + i + (s ? 0 : 1);
      if (a < 0 || a > this.resolvedPos.doc.nodeSize - 2) return;
      const l = this.resolvedPos.doc.resolve(a);
      if (!r && !o && l.depth <= this.depth) return;
      const d = new fs(l, this.editor, r, r || o ? t : null);
      r && (d.actualDepth = this.depth + 1), e.push(d);
    }), e;
  }
  get firstChild() {
    return this.children[0] || null;
  }
  get lastChild() {
    const e = this.children;
    return e[e.length - 1] || null;
  }
  closest(e, t = {}) {
    let i = null, r = this.parent;
    for (; r && !i; ) {
      if (r.node.type.name === e)
        if (Object.keys(t).length > 0) {
          const s = r.node.attrs, o = Object.keys(t);
          for (let a = 0; a < o.length; a += 1) {
            const l = o[a];
            if (s[l] !== t[l]) break;
          }
        } else i = r;
      r = r.parent;
    }
    return i;
  }
  querySelector(e, t = {}) {
    return this.querySelectorAll(e, t, !0)[0] || null;
  }
  querySelectorAll(e, t = {}, i = !1) {
    let r = [];
    if (!this.children || this.children.length === 0) return r;
    const s = Object.keys(t);
    return this.children.forEach((o) => {
      i && r.length > 0 || (o.node.type.name === e && s.every((a) => t[a] === o.node.attrs[a]) && r.push(o), !(i && r.length > 0) && (r = r.concat(o.querySelectorAll(e, t, i))));
    }), r;
  }
  setAttribute(e) {
    const { tr: t } = this.editor.state;
    t.setNodeMarkup(this.from, void 0, { ...this.node.attrs, ...e }), this.editor.view.dispatch(t);
  }
};
const wy = `.ProseMirror {
  position: relative;
}

.ProseMirror {
  word-wrap: break-word;
  white-space: pre-wrap;
  white-space: break-spaces;
  -webkit-font-variant-ligatures: none;
  font-variant-ligatures: none;
  font-feature-settings: "liga" 0; /* the above doesn't seem to work in Edge */
}

.ProseMirror [contenteditable="false"] {
  white-space: normal;
}

.ProseMirror [contenteditable="false"] [contenteditable="true"] {
  white-space: pre-wrap;
}

.ProseMirror pre {
  white-space: pre-wrap;
}

img.ProseMirror-separator {
  display: inline !important;
  border: none !important;
  margin: 0 !important;
  width: 0 !important;
  height: 0 !important;
}

.ProseMirror-gapcursor {
  display: none;
  pointer-events: none;
  position: absolute;
  margin: 0;
}

.ProseMirror-gapcursor:after {
  content: "";
  display: block;
  position: absolute;
  top: -2px;
  width: 20px;
  border-top: 1px solid black;
  animation: ProseMirror-cursor-blink 1.1s steps(2, start) infinite;
}

@keyframes ProseMirror-cursor-blink {
  to {
    visibility: hidden;
  }
}

.ProseMirror-hideselection *::selection {
  background: transparent;
}

.ProseMirror-hideselection *::-moz-selection {
  background: transparent;
}

.ProseMirror-hideselection * {
  caret-color: transparent;
}

.ProseMirror-focused .ProseMirror-gapcursor {
  display: block;
}`;
var T1 = class extends Db {
  constructor(n = {}) {
    super(), this.css = null, this.className = "tiptap", this.editorView = null, this.isFocused = !1, this.destroyed = !1, this.isInitialized = !1, this.extensionStorage = {}, this.instanceId = Math.random().toString(36).slice(2, 9), this.hasWarnedStaleDecorationRead = !1, this.options = { element: typeof document < "u" ? document.createElement("div") : null, content: "", injectCSS: !0, injectNonce: void 0, extensions: [], autofocus: !1, editable: !0, textDirection: void 0, editorProps: {}, parseOptions: {}, coreExtensionOptions: {}, enableInputRules: !0, enablePasteRules: !0, enableCoreExtensions: !0, enableContentCheck: !1, emitContentError: !1, onBeforeCreate: () => null, onCreate: () => null, onMount: () => null, onUnmount: () => null, onUpdate: () => null, onSelectionUpdate: () => null, onTransaction: () => null, onFocus: () => null, onBlur: () => null, onDestroy: () => null, onContentError: ({ error: t }) => {
      throw t;
    }, onPaste: () => null, onDrop: () => null, onDelete: () => null, enableExtensionDispatchTransaction: !0 }, this.isCapturingTransaction = !1, this.capturedTransaction = null, this.utils = { getUpdatedPosition: eb, createMappablePosition: tb }, this.setOptions(n), this.createExtensionManager(), this.createCommandManager(), this.createSchema(), this.on("beforeCreate", this.options.onBeforeCreate), this.emit("beforeCreate", { editor: this }), this.on("mount", this.options.onMount), this.on("unmount", this.options.onUnmount), this.on("contentError", this.options.onContentError), this.on("create", this.options.onCreate), this.on("update", this.options.onUpdate), this.on("selectionUpdate", this.options.onSelectionUpdate), this.on("transaction", this.options.onTransaction), this.on("focus", this.options.onFocus), this.on("blur", this.options.onBlur), this.on("destroy", this.options.onDestroy), this.on("drop", ({ event: t, slice: i, moved: r }) => this.options.onDrop(t, i, r)), this.on("paste", ({ event: t, slice: i }) => this.options.onPaste(t, i)), this.on("delete", this.options.onDelete);
    const e = this.createDoc();
    if (!this.editorState) {
      const t = La(e, this.options.autofocus);
      this.editorState = mi.create({ doc: e, schema: this.schema, selection: t || void 0 });
    }
    yy(this.schema), this.options.element && this.mount(this.options.element);
  }
  mount(n) {
    if (typeof document > "u") throw new Error("[tiptap error]: The editor cannot be mounted because there is no 'document' defined in this environment.");
    this.createView(n), this.emit("mount", { editor: this }), this.css && !document.head.contains(this.css) && document.head.appendChild(this.css), window.setTimeout(() => {
      this.isDestroyed || (this.options.autofocus !== !1 && this.options.autofocus !== null && this.commands.focus(this.options.autofocus), this.emit("create", { editor: this }), this.isInitialized = !0);
    }, 0);
  }
  unmount() {
    if (this.editorView) {
      this.editorState = this.editorView.state;
      const n = this.editorView.dom;
      n != null && n.editor && delete n.editor, this.editorView.destroy();
    }
    if (this.editorView = null, this.isInitialized = !1, this.css && !document.querySelectorAll(`.${this.className}`).length) try {
      typeof this.css.remove == "function" ? this.css.remove() : this.css.parentNode && this.css.parentNode.removeChild(this.css);
    } catch (n) {
      console.warn("Failed to remove CSS element:", n);
    }
    this.css = null, this.emit("unmount", { editor: this });
  }
  get storage() {
    return this.extensionStorage;
  }
  get commands() {
    return this.commandManager.commands;
  }
  chain() {
    return this.commandManager ? this.commandManager.chain() : Rr.createFakeChain();
  }
  can() {
    return this.commandManager ? this.commandManager.can() : Rr.createFallbackCan();
  }
  injectCSS() {
    this.options.injectCSS && typeof document < "u" && (this.css = qb(wy, this.options.injectNonce));
  }
  setOptions(n = {}) {
    this.options = { ...this.options, ...n }, !(!this.editorView || !this.state || this.isDestroyed) && (this.options.editorProps && this.view.setProps({ ...this.options.editorProps, attributes: this.getEditorViewAttributes() }), this.view.updateState(this.state));
  }
  setEditable(n, e = !0) {
    this.setOptions({ editable: n }), e && this.emit("update", { editor: this, transaction: this.state.tr, appendedTransactions: [] });
  }
  get isEditable() {
    return this.options.editable && this.view && this.view.editable;
  }
  get view() {
    return this.editorView ? this.editorView : new Proxy({ state: this.editorState, updateState: (n) => {
      this.editorState = n;
    }, dispatch: (n) => {
      this.dispatchTransaction(n);
    }, composing: !1, dragging: null, editable: !0, isDestroyed: !1 }, { get: (n, e) => {
      if (this.editorView) return this.editorView[e];
      if (e === "state") return this.editorState;
      if (e in n) return Reflect.get(n, e);
      throw new Error(`[tiptap error]: The editor view is not available. Cannot access view['${e}']. The editor may not be mounted yet.`);
    } });
  }
  get state() {
    return hf && !this.hasWarnedStaleDecorationRead && Ab(this) && (this.hasWarnedStaleDecorationRead = !0, console.warn("[tiptap warn]: `editor.state` was read while decoration `create()` was running. It returns the pre-transaction document. Use the `state` argument passed to `create()` instead. Helpers like `editor.isActive()` read `editor.state` too, so pass `state` to their standalone versions instead of calling them on the editor.")), this.editorView && (this.editorState = this.view.state), this.editorState;
  }
  registerPlugin(n, e) {
    const t = Va(e) ? e(n, [...this.state.plugins]) : [...this.state.plugins, n], i = this.state.reconfigure({ plugins: t });
    return this.view.updateState(i), i;
  }
  unregisterPlugin(n) {
    if (this.isDestroyed) return;
    const e = this.state.plugins;
    let t = e;
    if ([].concat(n).forEach((r) => {
      const s = typeof r == "string" ? `${r}$` : r.key;
      t = t.filter((o) => !o.key.startsWith(s));
    }), e.length === t.length) return;
    const i = this.state.reconfigure({ plugins: t });
    return this.view.updateState(i), i;
  }
  createExtensionManager() {
    var n, e;
    const t = [...this.options.enableCoreExtensions ? [fy, ly.configure({ blockSeparator: (n = this.options.coreExtensionOptions) === null || n === void 0 || (n = n.clipboardTextSerializer) === null || n === void 0 ? void 0 : n.blockSeparator }), cy, py, my, vy.configure({ value: (e = this.options.coreExtensionOptions) === null || e === void 0 || (e = e.tabindex) === null || e === void 0 ? void 0 : e.value }), uy, gy, dy, by.configure({ direction: this.options.textDirection })].filter((i) => typeof this.options.enableCoreExtensions == "object" ? this.options.enableCoreExtensions[i.name] !== !1 : !0) : [], ...this.options.extensions].filter((i) => ["extension", "node", "mark"].includes(i == null ? void 0 : i.type));
    this.extensionManager = new Wo(t, this);
  }
  createCommandManager() {
    this.commandManager = new Rr({ editor: this });
  }
  createSchema() {
    this.schema = this.extensionManager.schema;
  }
  createDoc() {
    let n;
    try {
      n = Fa(this.options.content, this.schema, this.options.parseOptions, { errorOnInvalidContent: this.options.enableContentCheck });
    } catch (e) {
      if (!(e instanceof Error) || !["[tiptap error]: Invalid JSON content", "[tiptap error]: Invalid HTML content"].includes(e.message)) throw e;
      const t = Fa(this.options.content, this.schema, this.options.parseOptions, { errorOnInvalidContent: !1 });
      return this.editorState = mi.create({ doc: t, schema: this.schema, selection: La(t, this.options.autofocus) || void 0 }), this.emit("contentError", { editor: this, error: e, disableCollaboration: () => {
        "collaboration" in this.storage && typeof this.storage.collaboration == "object" && this.storage.collaboration && (this.storage.collaboration.isDisabled = !0), this.options.extensions = this.options.extensions.filter((i) => i.name !== "collaboration"), this.createExtensionManager();
      } }), this.editorState.doc;
    }
    return n;
  }
  getEditorViewAttributes() {
    var n;
    const e = (n = this.options.editorProps) === null || n === void 0 ? void 0 : n.attributes;
    return Va(e) ? (t) => ({ role: "textbox", ...e(t) }) : { role: "textbox", ...e };
  }
  createView(n) {
    const { editorProps: e, enableExtensionDispatchTransaction: t } = this.options, i = e.dispatchTransaction || this.dispatchTransaction.bind(this), r = t ? this.extensionManager.dispatchTransaction(i) : i, s = e.transformPastedHTML, o = this.extensionManager.transformPastedHTML(s);
    this.editorView = new Fu(n, { ...e, attributes: this.getEditorViewAttributes(), dispatchTransaction: r, transformPastedHTML: o, state: this.editorState, markViews: this.extensionManager.markViews, nodeViews: this.extensionManager.nodeViews });
    const a = this.state.reconfigure({ plugins: this.extensionManager.plugins });
    this.view.updateState(a), this.prependClass(), this.injectCSS();
    const l = this.view.dom;
    l.editor = this;
  }
  createNodeViews() {
    this.view.isDestroyed || this.view.setProps({ markViews: this.extensionManager.markViews, nodeViews: this.extensionManager.nodeViews });
  }
  prependClass() {
    this.view.dom.className = `${this.className} ${this.view.dom.className}`;
  }
  captureTransaction(n) {
    this.isCapturingTransaction = !0, n(), this.isCapturingTransaction = !1;
    const e = this.capturedTransaction;
    return this.capturedTransaction = null, e;
  }
  dispatchTransaction(n) {
    if (this.view.isDestroyed) return;
    if (this.isCapturingTransaction) {
      if (!this.capturedTransaction) {
        this.capturedTransaction = n;
        return;
      }
      n.steps.forEach((d) => {
        var u;
        return (u = this.capturedTransaction) === null || u === void 0 ? void 0 : u.step(d);
      });
      return;
    }
    const { state: e, transactions: t } = this.state.applyTransaction(n), i = !this.state.selection.eq(e.selection), r = t.includes(n), s = this.state;
    if (this.emit("beforeTransaction", { editor: this, transaction: n, nextState: e }), !r) return;
    this.view.updateState(e), this.emit("transaction", { editor: this, transaction: n, appendedTransactions: t.slice(1) }), i && this.emit("selectionUpdate", { editor: this, transaction: n });
    const o = t.findLast((d) => d.getMeta("focus") || d.getMeta("blur")), a = o == null ? void 0 : o.getMeta("focus"), l = o == null ? void 0 : o.getMeta("blur");
    a && this.emit("focus", { editor: this, event: a.event, transaction: o }), l && this.emit("blur", { editor: this, event: l.event, transaction: o }), !(n.getMeta("preventUpdate") || !t.some((d) => d.docChanged) || s.doc.eq(e.doc)) && this.emit("update", { editor: this, transaction: n, appendedTransactions: t.slice(1) });
  }
  getAttributes(n) {
    return Jv(this.state, n);
  }
  isActive(n, e) {
    const t = typeof n == "string" ? n : null, i = typeof n == "string" ? e : n;
    return Qv(this.state, t, i);
  }
  getJSON() {
    return this.state.doc.toJSON();
  }
  getHTML() {
    return dl(this.state.doc.content, this.schema);
  }
  getText(n) {
    const { blockSeparator: e = `

`, textSerializers: t = {} } = n || {};
    return Kv(this.state.doc, { blockSeparator: e, textSerializers: { ...sf(this.schema), ...t } });
  }
  get isEmpty() {
    return fl(this.state.doc);
  }
  destroy() {
    this.destroyed || (this.destroyed = !0, this.emit("destroy"), this.unmount(), this.removeAllListeners(), this.extensionManager.destroy(), this.extensionManager = null, this.schema = null, this.commandManager = null, this.extensionStorage = {});
  }
  get isDestroyed() {
    var n, e;
    return (n = (e = this.editorView) === null || e === void 0 ? void 0 : e.isDestroyed) !== null && n !== void 0 ? n : !0;
  }
  $node(n, e) {
    var t;
    return ((t = this.$doc) === null || t === void 0 ? void 0 : t.querySelector(n, e)) || null;
  }
  $nodes(n, e) {
    var t;
    return ((t = this.$doc) === null || t === void 0 ? void 0 : t.querySelectorAll(n, e)) || null;
  }
  $pos(n) {
    const e = this.state.doc.resolve(n), t = n > 0 && e.nodeAfter && !e.nodeAfter.isText && e.nodeAfter.isAtom ? e.nodeAfter : null;
    return new ky(e, this, !1, t);
  }
  get $doc() {
    return this.$pos(0);
  }
};
function N1(n) {
  return new jo({ find: n.find, handler: ({ state: e, range: t, match: i }) => {
    const r = qe(n.getAttributes, void 0, i);
    if (r === !1 || r === null) return null;
    const { tr: s } = e, o = i[i.length - 1], a = i[0];
    if (o) {
      const l = a.search(/\S/), d = t.from + a.indexOf(o), u = d + o.length;
      if (af(t.from, t.to, e.doc).filter((h) => h.mark.type.excluded.find((p) => p === n.type && p !== h.mark.type)).filter((h) => h.to > d).length) return null;
      u < t.to && s.delete(u, t.to), d > t.from && s.delete(t.from + l, d);
      const f = t.from + l + o.length;
      s.addMark(t.from + l, f, n.type.create(r || {})), s.removeStoredMark(n.type);
    }
  }, undoable: n.undoable });
}
function O1(n) {
  return new jo({ find: n.find, handler: ({ state: e, range: t, match: i }) => {
    const r = qe(n.getAttributes, void 0, i) || {}, { tr: s } = e, o = t.from;
    let a = t.to;
    const l = n.type.create(r);
    if (i[1]) {
      let d = o + i[0].lastIndexOf(i[1]);
      d > a ? d = a : a = d + i[1].length;
      const u = i[0][i[0].length - 1];
      s.insertText(u, o + i[0].length - 1), s.replaceWith(d, a, l);
    } else if (i[0]) {
      const d = n.type.isInline ? o : o - 1;
      s.insert(d, n.type.create(r)).delete(s.mapping.map(o), s.mapping.map(a));
    }
    s.scrollIntoView();
  }, undoable: n.undoable });
}
function A1(n) {
  return new jo({ find: n.find, handler: ({ state: e, range: t, match: i }) => {
    const r = e.doc.resolve(t.from), s = qe(n.getAttributes, void 0, i) || {};
    if (!r.node(-1).canReplaceWith(r.index(-1), r.indexAfter(-1), n.type)) return null;
    e.tr.delete(t.from, t.to).setBlockType(t.from, t.from, n.type, s);
  }, undoable: n.undoable });
}
function D1(n) {
  return new jo({ find: n.find, handler: ({ state: e, range: t, match: i, chain: r }) => {
    const s = qe(n.getAttributes, void 0, i) || {}, o = e.tr.delete(t.from, t.to), a = o.doc.resolve(t.from).blockRange(), l = a && Ha(a, n.type, s);
    if (!l) return null;
    if (o.wrap(a, l), n.keepMarks && n.editor) {
      const { selection: u, storedMarks: f } = e, { splittableMarks: h } = n.editor.extensionManager, p = f || u.$to.parentOffset && u.$from.marks();
      if (p) {
        const m = p.filter((b) => h.includes(b.type.name));
        o.ensureMarks(m);
      }
    }
    if (n.keepAttributes) {
      const u = n.type.name === "bulletList" || n.type.name === "orderedList" ? "listItem" : "taskList";
      r().updateAttributes(u, s).run();
    }
    const d = o.doc.resolve(t.from - 1).nodeBefore;
    d && d.type === n.type && Wi(o.doc, t.from - 1) && (!n.joinPredicate || n.joinPredicate(i, d)) && o.join(t.from - 1);
  }, undoable: n.undoable });
}
var ml = class xf extends pl {
  constructor(...e) {
    super(...e), this.type = "node";
  }
  static create(e = {}) {
    const t = typeof e == "function" ? e() : e;
    return new xf(t);
  }
  configure(e) {
    return super.configure(e);
  }
  extend(e) {
    const t = typeof e == "function" ? e() : e;
    return super.extend(t);
  }
};
function _1(n) {
  return new iy({ find: n.find, handler: ({ state: e, range: t, match: i, pasteEvent: r }) => {
    const s = qe(n.getAttributes, void 0, i, r);
    if (s === !1 || s === null) return null;
    const { tr: o } = e, a = i[i.length - 1], l = i[0];
    let d = t.to;
    if (a) {
      const u = l.search(/\S/), f = t.from + l.indexOf(a), h = f + a.length;
      if (af(t.from, t.to, e.doc).filter((p) => p.mark.type.excluded.find((m) => m === n.type && m !== p.mark.type)).filter((p) => p.to > f).length) return null;
      h < t.to && o.delete(h, t.to), f > t.from && o.delete(t.from + u, f), d = t.from + u + a.length, o.addMark(t.from + u, d, n.type.create(s || {})), i.index !== void 0 && i.input !== void 0 && i.index + i[0].length >= i.input.length || o.removeStoredMark(n.type);
    }
  } });
}
function Wr(n) {
  if (typeof n != "string" || !n || n.length > 2e3 || /[\x00-\x20\x7f\\]/.test(n)) return !1;
  if (n.startsWith("/")) return !n.startsWith("//");
  if (!/^https?:\/\//i.test(n)) return !1;
  try {
    const e = new URL(n);
    return !!e.hostname && !e.username && !e.password;
  } catch {
    return !1;
  }
}
function Ao(n, e) {
  return Number.isInteger(n) && Number.isInteger(e) && n > 0 && e > 0 && n <= 2e7 && e <= 2e7 && n * e <= 2e7;
}
function As(n = {}) {
  const e = Ao(n.naturalWidth, n.naturalHeight);
  return { width: Number.isInteger(n.width) && n.width >= 10 && n.width <= 100 ? n.width : null, rotation: [0, 90, 180, 270].includes(n.rotation) && (e || ![90, 270].includes(n.rotation)) ? n.rotation : 0, flipX: n.flipX === !0, flipY: n.flipY === !0, imageAlign: ["left", "center", "right"].includes(n.imageAlign) ? n.imageAlign : "center", naturalWidth: e ? n.naturalWidth : null, naturalHeight: e ? n.naturalHeight : null };
}
function Sf(n, e = Wr) {
  const t = As(n), i = { class: "content-image", "data-type": "imageBlock", "data-size": ["small", "medium", "full"].includes(n.size) ? n.size : "full" };
  t.width !== null && (i["data-width"] = String(t.width), i.style = "--image-width: " + t.width + "%"), t.rotation && (i["data-rotation"] = String(t.rotation)), t.flipX && (i["data-flip-x"] = "true"), t.flipY && (i["data-flip-y"] = "true"), n.zoom === !1 && (i["data-zoom"] = "false"), t.imageAlign !== "center" && (i["data-image-align"] = t.imageAlign);
  const r = { class: "image-frame" };
  return t.naturalWidth !== null && (i["data-natural-width"] = String(t.naturalWidth), i["data-natural-height"] = String(t.naturalHeight), r.class += " has-dimensions", r.style = "--image-aspect: " + t.naturalWidth + " / " + t.naturalHeight + "; --image-ratio: " + t.naturalWidth / t.naturalHeight), { figureAttrs: i, frameAttrs: r, imageAttrs: { src: e(n.src) ? n.src : null, alt: n.alt || "", loading: "lazy", decoding: "async", draggable: "false" } };
}
function xy(n, e, t, i = "right", r = "center") {
  const s = Number.isFinite(n) ? n : 100;
  return !Number.isFinite(e) || !Number.isFinite(t) || t <= 0 ? Math.max(10, Math.min(100, Math.round(s))) : Math.max(10, Math.min(100, Math.round(s + (i === "left" ? -1 : 1) * (r === "center" ? 2 : 1) * e / t * 100)));
}
function Sy(n, e, t = {}) {
  return ({ state: i, tr: r, dispatch: s }) => {
    if (!Number.isInteger(n) || n < 0 || n >= i.doc.content.size) return !1;
    const o = i.doc.nodeAt(n);
    if ((o == null ? void 0 : o.type.name) !== "image") return !1;
    const a = { ...o.attrs, ...As(o.attrs) };
    if ("naturalWidth" in t || "naturalHeight" in t) {
      if (!Ao(t.naturalWidth, t.naturalHeight)) return !1;
      a.naturalWidth = t.naturalWidth, a.naturalHeight = t.naturalHeight;
    }
    if (e === "resize") {
      if (!Number.isInteger(t.width) || t.width < 10 || t.width > 100) return !1;
      a.width = t.width;
    } else if (e === "rotateLeft" || e === "rotateRight")
      a.rotation = (a.rotation + (e === "rotateLeft" ? 270 : 90)) % 360;
    else if (e === "flipX" || e === "flipY") a[e] = !a[e];
    else if (e === "align") {
      if (!["left", "center", "right"].includes(t.imageAlign)) return !1;
      a.imageAlign = t.imageAlign;
    } else if (e === "caption") {
      if (typeof t.caption != "string" || [...t.caption].length > 1e3) return !1;
      a.caption = t.caption;
    } else if (e === "reset")
      Object.assign(a, { width: null, size: "full", rotation: 0, flipX: !1, flipY: !1, imageAlign: "center" });
    else return !1;
    return [90, 270].includes(a.rotation) && !Ao(a.naturalWidth, a.naturalHeight) || Object.keys(a).every((l) => a[l] === o.attrs[l]) ? !1 : (s && (r.setNodeMarkup(n, null, a).setSelection(re.create(r.doc, n)), s(qi(r).scrollIntoView())), !0);
  };
}
function va(n, e, t = {}) {
  for (const i of Object.keys(t)) i in e || n.removeAttribute(i);
  for (const [i, r] of Object.entries(e))
    r == null ? n.removeAttribute(i) : n.getAttribute(i) !== String(r) && n.setAttribute(i, String(r));
  return e;
}
class Cy {
  constructor({ node: e, editor: t, view: i, getPos: r, isImageSource: s }) {
    Object.assign(this, { node: e, editor: t, view: i, getPos: r, isImageSource: s }), this.dom = document.createElement("figure"), this.dom.contentEditable = "false", this.frame = document.createElement("div"), this.image = document.createElement("img"), this.caption = document.createElement("figcaption"), this.frame.append(this.image), this.dom.append(this.frame, this.caption), this.toolbar = document.createElement("div"), this.toolbar.className = "image-tools image-ui", this.toolbar.setAttribute("role", "toolbar"), this.toolbar.setAttribute("aria-label", "Image adjustments"), this.dom.append(this.toolbar), this.buttons = [];
    for (const [u, f, h] of [["rotateLeft", "Rotate image left", "↶"], ["rotateRight", "Rotate image right", "↷"], ["flipX", "Flip image horizontally", "⇆"], ["flipY", "Flip image vertically", "⇅"], ["reset", "Reset image adjustments", "⟲"]]) {
      const p = document.createElement("button");
      p.type = "button", p.textContent = h, p.title = f, p.setAttribute("aria-label", f), p.addEventListener("pointerdown", (m) => m.preventDefault()), p.addEventListener("click", () => this.adjust(u)), this.toolbar.append(p), this.buttons.push({ button: p, action: u });
    }
    this.alignmentButtons = [];
    const o = document.createElement("div");
    o.className = "image-alignment-tools", o.setAttribute("role", "group"), o.setAttribute("aria-label", "Image alignment");
    for (const u of ["left", "center", "right"]) {
      const f = document.createElement("button");
      f.type = "button", f.title = "Align image " + u, f.setAttribute("aria-label", f.title);
      const h = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      for (const [b, k] of Object.entries({ viewBox: "0 0 24 24", width: "18", height: "18", fill: "none", stroke: "currentColor", "stroke-width": "1.7", "aria-hidden": "true" })) h.setAttribute(b, k);
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path"), m = u === "left" ? 3 : u === "center" ? 7 : 11;
      p.setAttribute("d", "M3 4h18 M" + m + " 8h10v8H" + m + "z M3 20h18"), h.append(p), f.append(h), f.addEventListener("pointerdown", (b) => b.preventDefault()), f.addEventListener("click", () => this.adjust("align", { imageAlign: u })), o.append(f), this.alignmentButtons.push({ button: f, align: u });
    }
    this.toolbar.append(o), this.captionButton = document.createElement("button"), this.captionButton.type = "button", this.captionButton.className = "image-caption-toggle", this.captionButton.addEventListener("pointerdown", (u) => u.preventDefault()), this.captionButton.addEventListener("click", () => this.editCaption()), this.toolbar.append(this.captionButton), this.captionEditor = document.createElement("div"), this.captionEditor.className = "image-caption-editor image-ui", this.captionEditor.hidden = !0;
    const a = document.createElement("label");
    a.textContent = "Image caption", this.captionInput = document.createElement("textarea"), this.captionInput.rows = 2, this.captionInput.maxLength = 2e3, this.captionInput.placeholder = "Write a caption…", a.append(this.captionInput);
    const l = document.createElement("div");
    l.className = "image-caption-actions", this.captionSave = document.createElement("button"), this.captionSave.type = "button", this.captionSave.textContent = "Save caption", this.captionSave.title = "Save caption · Ctrl/⌘+Enter", this.captionSave.addEventListener("click", () => this.finishCaption(!0, !0)), this.captionCancel = document.createElement("button"), this.captionCancel.type = "button", this.captionCancel.textContent = "Cancel", this.captionCancel.addEventListener("click", () => this.finishCaption(!1, !0)), l.append(this.captionSave, this.captionCancel), this.captionEditor.append(a, l), this.dom.append(this.captionEditor);
    const d = () => {
      const u = [...this.captionInput.value];
      u.length > 1e3 && (this.captionInput.value = u.slice(0, 1e3).join(""));
    };
    this.captionInput.addEventListener("input", (u) => {
      u.isComposing || d();
    }), this.captionInput.addEventListener("compositionend", d), this.captionInput.addEventListener("keydown", (u) => {
      u.isComposing || u.keyCode === 229 || (u.key === "Escape" && (u.preventDefault(), u.stopPropagation(), this.finishCaption(!1, !0)), u.key === "Enter" && !u.isComposing && (u.ctrlKey || u.metaKey) && (u.preventDefault(), this.finishCaption(!0, !0)), u.key.toLowerCase() === "s" && (u.ctrlKey || u.metaKey) && this.finishCaption(!0, !1));
    }), this.captionEditor.addEventListener("focusout", (u) => {
      this.editingCaption && !this.captionEditor.contains(u.relatedTarget) && this.finishCaption(!0, !1);
    }), this.caption.classList.add("image-caption-display"), this.caption.addEventListener("click", () => this.editCaption()), this.caption.addEventListener("keydown", (u) => {
      (u.key === "Enter" || u.key === " ") && (u.preventDefault(), this.editCaption());
    }), this.widthLabel = document.createElement("span"), this.widthLabel.className = "image-width-label", this.toolbar.append(this.widthLabel), this.status = document.createElement("span"), this.status.className = "sr-only", this.status.setAttribute("role", "status"), this.dom.append(this.status), this.handles = [];
    for (const u of ["left", "right"]) {
      const f = document.createElement("button");
      f.type = "button", f.className = "image-resize-handle image-resize-" + u + " image-ui", f.setAttribute("aria-label", "Resize image from " + u), f.title = "Drag to resize · Left/Right arrows adjust width · Shift changes by 10%", f.addEventListener("pointerdown", (h) => this.startResize(h, u)), f.addEventListener("keydown", (h) => {
        if (!this.editor.isEditable || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(h.key)) return;
        h.preventDefault(), h.stopPropagation();
        const p = this.percent(), m = h.key === "Home" ? 10 : h.key === "End" ? 100 : Math.max(10, Math.min(100, p + (h.key === "ArrowRight" ? 1 : -1) * (h.shiftKey ? 10 : 1)));
        this.adjust("resize", { width: m });
      }), this.dom.append(f), this.handles.push({ handle: f, side: u });
    }
    this.onLoad = () => {
      Ao(this.image.naturalWidth, this.image.naturalHeight) && (this.dimensions = { naturalWidth: this.image.naturalWidth, naturalHeight: this.image.naturalHeight }, this.paint());
    }, this.onError = () => {
      this.dimensions = null, this.paint();
    }, this.image.addEventListener("load", this.onLoad), this.image.addEventListener("error", this.onError), this.onTransaction = ({ transaction: u }) => {
      this.resizing && u.docChanged && this.finishResize(!1), this.controls();
    }, t.on("transaction", this.onTransaction), this.observer = new ResizeObserver(() => this.controls()), this.observer.observe(this.frame), this.frameId = requestAnimationFrame(() => {
      this.dom.parentElement && this.observer.observe(this.dom.parentElement), this.controls();
    }), this.paint();
  }
  percent() {
    return As(this.node.attrs).width ?? { small: 45, medium: 70, full: 100 }[this.node.attrs.size] ?? 100;
  }
  knownDimensions() {
    const e = As(this.node.attrs);
    return this.dimensions || (e.naturalWidth ? { naturalWidth: e.naturalWidth, naturalHeight: e.naturalHeight } : null);
  }
  availableWidth() {
    const e = this.dom.parentElement;
    if (!e) return 0;
    const t = getComputedStyle(e);
    return Math.max(0, e.clientWidth - (parseFloat(t.paddingLeft) || 0) - (parseFloat(t.paddingRight) || 0));
  }
  controls() {
    var i;
    const e = this.editor.isEditable;
    this.dom.classList.toggle("image-is-readonly", !e);
    for (const { button: r, action: s } of this.buttons) {
      const o = (this.node.attrs.rotation || 0) + (s === "rotateLeft" ? 270 : 90);
      r.disabled = !e || s.startsWith("rotate") && [90, 270].includes(o % 360) && !this.knownDimensions(), (s === "flipX" || s === "flipY") && r.setAttribute("aria-pressed", String(this.node.attrs[s] === !0));
    }
    for (const { button: r, align: s } of this.alignmentButtons)
      r.disabled = !e, r.setAttribute("aria-pressed", String((this.node.attrs.imageAlign || "center") === s)), r.title = "Align image " + s + (this.percent() === 100 ? " · Reduce image width to see its position" : "");
    this.captionButton.disabled = !e, this.captionButton.textContent = this.node.attrs.caption ? "Caption" : "Add caption", this.captionButton.setAttribute("aria-label", this.node.attrs.caption ? "Edit image caption" : "Add image caption"), this.captionButton.setAttribute("aria-expanded", String(!!this.editingCaption)), this.captionInput.disabled = !e, this.captionSave.disabled = !e, this.caption.tabIndex = e ? 0 : -1, this.caption.setAttribute("role", e ? "button" : "note"), this.caption.setAttribute("aria-label", e ? "Edit image caption: " + (this.node.attrs.caption || "") : "Image caption");
    for (const { handle: r } of this.handles)
      r.disabled = !e, r.style.top = Math.max(0, (this.frame.getBoundingClientRect().height - 32) / 2) + "px";
    this.widthLabel.textContent = (((i = this.resizing) == null ? void 0 : i.width) ?? this.percent()) + "%";
    const t = this.availableWidth();
    t && (this.toolbar.style.maxWidth = t + "px");
  }
  paint() {
    const e = { ...this.node.attrs, ...this.knownDimensions() || {} }, t = Sf(e, this.isImageSource);
    this.figureAttrs = va(this.dom, t.figureAttrs, this.figureAttrs), this.dom.contentEditable = "false", this.dom.classList.toggle("ProseMirror-selectednode", !!this.selected), this.dom.classList.toggle("image-is-resizing", !!this.resizing), this.dom.classList.toggle("image-is-captioning", !!this.editingCaption), this.frameAttrs = va(this.frame, t.frameAttrs, this.frameAttrs), this.image.getAttribute("src") !== t.imageAttrs.src && (this.dimensions = null), this.imageAttrs = va(this.image, t.imageAttrs, this.imageAttrs), this.caption.textContent = this.node.attrs.caption || "", this.caption.hidden = !this.node.attrs.caption || !!this.editingCaption, this.captionEditor.hidden = !this.editingCaption, this.resizing && this.dom.style.setProperty("--image-width", this.resizing.width + "%"), this.controls();
  }
  editCaption() {
    if (!this.editor.isEditable || this.editingCaption) return;
    const e = this.getPos();
    typeof e == "number" && (this.editor.commands.setNodeSelection(e), this.editingCaption = !0, this.captionOriginal = this.node.attrs.caption || "", this.captionInput.value = this.captionOriginal, this.paint(), this.captionInput.focus(), this.captionInput.setSelectionRange(this.captionInput.value.length, this.captionInput.value.length));
  }
  finishCaption(e, t) {
    if (!this.editingCaption) return;
    const i = this.captionInput.value;
    this.editingCaption = !1, e && this.editor.isEditable && i !== this.captionOriginal && this.adjust("caption", { caption: i }, { focus: !1 }), this.paint(), t && this.view.focus();
  }
  adjust(e, t = {}, { focus: i = !0 } = {}) {
    var l, d;
    if (!this.editor.isEditable) return !1;
    const r = this.getPos();
    if (typeof r != "number") return !1;
    const s = this.dom.contains(document.activeElement) && ((d = (l = document.activeElement).closest) != null && d.call(l, ".image-ui")) ? document.activeElement : null, o = { ...this.knownDimensions() || {}, ...t }, a = this.editor.commands.command(Sy(r, e, o));
    return a && (i && (s != null && s.isConnected ? s.focus() : this.view.focus()), this.status.textContent = e === "resize" ? "Image width " + t.width + " percent." : "Image updated."), a;
  }
  startResize(e, t) {
    if (!this.editor.isEditable || e.button !== 0 || this.resizing) return;
    e.preventDefault(), e.stopPropagation();
    const i = this.availableWidth();
    i && (this.resizing = { pointerId: e.pointerId, handle: e.currentTarget, startX: e.clientX, startWidth: this.percent(), containerWidth: i, side: t, align: this.node.attrs.imageAlign || "center", width: this.percent() }, this.resizing.handle.setPointerCapture(e.pointerId), this.dom.classList.add("image-is-resizing"), this.move = (r) => {
      if (!this.resizing || r.pointerId !== this.resizing.pointerId) return;
      r.preventDefault();
      const s = this.resizing;
      s.width = xy(s.startWidth, r.clientX - s.startX, s.containerWidth, s.side, s.align), this.dom.style.setProperty("--image-width", s.width + "%"), this.widthLabel.textContent = s.width + "%";
    }, this.up = (r) => {
      this.resizing && r.pointerId === this.resizing.pointerId && this.finishResize(!0);
    }, this.cancel = () => this.finishResize(!1), this.key = (r) => {
      r.key === "Escape" ? (r.preventDefault(), r.stopPropagation(), this.finishResize(!1)) : r.key === "Tab" && this.finishResize(!1);
    }, window.addEventListener("pointermove", this.move, { passive: !1 }), window.addEventListener("pointerup", this.up), window.addEventListener("pointercancel", this.cancel), window.addEventListener("keydown", this.key, !0), window.addEventListener("blur", this.cancel));
  }
  finishResize(e) {
    if (!this.resizing) return;
    const t = this.resizing;
    this.resizing = null, window.removeEventListener("pointermove", this.move), window.removeEventListener("pointerup", this.up), window.removeEventListener("pointercancel", this.cancel), window.removeEventListener("keydown", this.key, !0), window.removeEventListener("blur", this.cancel), t.handle.hasPointerCapture(t.pointerId) && t.handle.releasePointerCapture(t.pointerId), this.paint(), e && t.width !== t.startWidth && this.editor.isEditable ? this.adjust("resize", { width: t.width }) : this.status.textContent = "Image resize cancelled.";
  }
  update(e) {
    return e.type !== this.node.type ? !1 : (e.attrs.src !== this.node.attrs.src && (this.dimensions = null), this.editingCaption && (e.attrs.src !== this.node.attrs.src || e.attrs.caption !== this.captionOriginal) && (this.editingCaption = !1), this.node = e, this.paint(), !0);
  }
  selectNode() {
    this.selected = !0, this.dom.classList.add("ProseMirror-selectednode");
  }
  deselectNode() {
    this.selected = !1, this.dom.classList.remove("ProseMirror-selectednode");
  }
  stopEvent(e) {
    var t, i;
    return !!((i = (t = e.target).closest) != null && i.call(t, ".image-ui, .image-caption-display"));
  }
  ignoreMutation(e) {
    return e.type !== "selection";
  }
  destroy() {
    this.editingCaption = !1, this.finishResize(!1), cancelAnimationFrame(this.frameId), this.observer.disconnect(), this.editor.off("transaction", this.onTransaction), this.image.removeEventListener("load", this.onLoad), this.image.removeEventListener("error", this.onError);
  }
}
const I1 = ml.create({ name: "image", group: "block", atom: !0, selectable: !0, addOptions() {
  return { isImageSource: Wr };
}, addAttributes() {
  return { src: { default: "" }, alt: { default: "" }, caption: { default: "" }, zoom: { default: !0 }, size: { default: "full" }, width: { default: null }, rotation: { default: 0 }, flipX: { default: !1 }, flipY: { default: !1 }, imageAlign: { default: "center" }, naturalWidth: { default: null }, naturalHeight: { default: null } };
}, parseHTML() {
  const n = (e) => {
    var i, r, s;
    const t = ((i = e.querySelector("img")) == null ? void 0 : i.getAttribute("src")) || "";
    return this.options.isImageSource(t) ? { src: t, alt: ((r = e.querySelector("img")) == null ? void 0 : r.getAttribute("alt")) || "", caption: ((s = e.querySelector("figcaption")) == null ? void 0 : s.textContent) || "", zoom: e.dataset.zoom !== "false", size: e.dataset.size || "full", ...As({ width: e.dataset.width ? Number(e.dataset.width) : null, rotation: Number(e.dataset.rotation || 0), flipX: e.dataset.flipX === "true", flipY: e.dataset.flipY === "true", imageAlign: e.dataset.imageAlign || "center", naturalWidth: e.dataset.naturalWidth ? Number(e.dataset.naturalWidth) : null, naturalHeight: e.dataset.naturalHeight ? Number(e.dataset.naturalHeight) : null }) } : !1;
  };
  return [{ tag: 'figure[data-type="imageBlock"]', getAttrs: n }, { tag: "figure.content-image", getAttrs: n }];
}, renderHTML({ node: n }) {
  const { figureAttrs: e, frameAttrs: t, imageAttrs: i } = Sf(n.attrs, this.options.isImageSource);
  return ["figure", { ...e, contenteditable: "false" }, ["div", t, ["img", i]], ...n.attrs.caption ? [["figcaption", n.attrs.caption]] : []];
}, addNodeView() {
  return (n) => new Cy({ ...n, isImageSource: this.options.isImageSource });
} });
function My(n, e) {
  return ({ editor: t, state: i, tr: r, dispatch: s }) => {
    var a;
    if ((t == null ? void 0 : t.isEditable) === !1 || !i.schema.nodes.image || !i.schema.nodes.paragraph || !e || !Number.isInteger(e.from) || !Number.isInteger(e.to) || e.from < 0 || e.to < e.from || e.to > i.doc.content.size) return !1;
    const o = ((a = t == null ? void 0 : t.extensionManager.extensions.find((l) => l.name === "image")) == null ? void 0 : a.options.isImageSource) || Wr;
    if (!n || typeof n != "object" || Array.isArray(n) || !o(n.src)) return !1;
    if (s) {
      r.delete(e.from, e.to);
      const l = i.schema.nodes.image.create(n), d = i.schema.nodes.paragraph.create();
      if (!Ud(r, [l, d])) return !1;
      r.scrollIntoView(), s(qi(r));
    }
    return !0;
  };
}
function Ey(n, e) {
  return ({ editor: t, state: i, tr: r, dispatch: s }) => {
    var a;
    if ((t == null ? void 0 : t.isEditable) === !1 || !Number.isInteger(n) || n < 0 || n >= i.doc.childCount || i.doc.child(n).type.name !== "image" || !e || typeof e != "object" || Array.isArray(e)) return !1;
    const o = ((a = t == null ? void 0 : t.extensionManager.extensions.find((l) => l.name === "image")) == null ? void 0 : a.options.isImageSource) || Wr;
    if ("src" in e && !o(e.src) || Object.keys(e).every((l) => e[l] === i.doc.child(n).attrs[l])) return !1;
    if (s) {
      let l = 0;
      for (let d = 0; d < n; d++) l += i.doc.child(d).nodeSize;
      s(qi(r.setNodeMarkup(l, null, { ...i.doc.child(n).attrs, ...e })));
    }
    return !0;
  };
}
function Ty(n, e) {
  return ({ editor: t, state: i, tr: r, dispatch: s }) => {
    var l;
    const o = Number.isInteger(n) && n >= 0 && n < i.doc.content.size ? i.doc.nodeAt(n) : null;
    if ((t == null ? void 0 : t.isEditable) === !1 || (o == null ? void 0 : o.type.name) !== "image" || !e || typeof e != "object" || Array.isArray(e)) return !1;
    const a = ((l = t == null ? void 0 : t.extensionManager.extensions.find((d) => d.name === "image")) == null ? void 0 : l.options.isImageSource) || Wr;
    return "src" in e && !a(e.src) || Object.keys(e).every((d) => e[d] === o.attrs[d]) ? !1 : (s && s(qi(r.setNodeMarkup(n, null, { ...o.attrs, ...e }))), !0);
  };
}
const Cf = Wr;
function hr(n) {
  var a, l;
  if (typeof n != "string" || (n = n.trim(), !n || n.length > 2048 || /[\x00-\x20\x7f\\]/.test(n))) return null;
  /^[a-z][a-z0-9+.-]*:/i.test(n) || (n = "https://" + n);
  let e;
  try {
    e = new URL(n);
  } catch {
    return null;
  }
  if (!["http:", "https:"].includes(e.protocol) || e.username || e.password || e.port) return null;
  const t = e.hostname.toLowerCase();
  if (/:[0-9]+$/.test(((a = /^[a-z][a-z0-9+.-]*:\/\/([^/?#]*)/i.exec(n)) == null ? void 0 : a[1]) || "")) return null;
  const i = e.pathname.replace(/\/$/, "");
  let r;
  if (["youtu.be", "www.youtu.be"].includes(t) ? r = i.slice(1) : ["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(t) && (r = i === "/watch" ? e.searchParams.get("v") : (l = /^\/(?:embed|shorts|live)\/([^/]+)$/.exec(i)) == null ? void 0 : l[1]), r !== void 0 && /^[a-zA-Z0-9_-]{11}$/.test(r || ""))
    return { provider: "youtube", sourceUrl: "https://www.youtube.com/watch?v=" + r, embedUrl: "https://www.youtube-nocookie.com/embed/" + r };
  if (!["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(t)) return null;
  const s = /^\/(?:video\/)?([1-9][0-9]{0,11})(?:\/([a-fA-F0-9]{6,32}))?$/.exec(i);
  if (!s) return null;
  const o = (s[2] || e.searchParams.get("h") || "").toLowerCase();
  return o && !/^[a-f0-9]{6,32}$/.test(o) ? null : { provider: "vimeo", sourceUrl: "https://vimeo.com/" + s[1] + (o ? "/" + o : ""), embedUrl: "https://player.vimeo.com/video/" + s[1] + (o ? "?h=" + o : "") };
}
function Mf(n) {
  return !Number.isSafeInteger(n) || n < 1 ? "PDF" : n < 1024 ? n + " B" : n < 1024 * 1024 ? Math.ceil(n / 1024) + " KB" : (n / (1024 * 1024)).toFixed(1) + " MB";
}
function Wa(n, e) {
  return n && e(n.src) && typeof n.name == "string" && n.name.length <= 255 && typeof n.title == "string" && n.title.length <= 255 && Number.isSafeInteger(n.size) && n.size >= 0 && n.size <= 1e8;
}
function Ua(n) {
  return n && hr(n.src) && typeof n.title == "string" && n.title.length <= 255 && typeof n.caption == "string" && n.caption.length <= 1e3 && (!n.mediaId || /^[a-f0-9]{64}\.vid$/.test(n.mediaId));
}
function Ef(n, e) {
  const t = document.createElement("figure");
  t.className = "content-" + e + " editor-media-placeholder", t.contentEditable = "false";
  const i = document.createElement("span");
  i.className = "media-card-icon";
  const r = document.createElement("span");
  r.className = "media-card-copy";
  const s = document.createElement("strong"), o = document.createElement("small"), a = document.createElement("figcaption");
  function l(d) {
    const u = d.attrs, f = e === "video" ? hr(u.src) : null;
    i.textContent = e === "file" ? "PDF" : "▶", s.textContent = u.title || (e === "file" ? u.name || "PDF document" : "Video"), o.textContent = e === "file" ? Mf(u.size) + " · " + (u.name || "PDF document") : ((f == null ? void 0 : f.provider) === "youtube" ? "YouTube" : "Vimeo") + " · " + ((f == null ? void 0 : f.sourceUrl) || "Video"), a.textContent = u.caption || "", a.hidden = !u.caption;
  }
  return r.append(s, o), t.append(i, r, a), l(n), { dom: t, update(d) {
    return d.type !== n.type ? !1 : (n = d, l(d), !0);
  } };
}
const R1 = ml.create({ name: "file", group: "rootBlock", atom: !0, selectable: !0, addOptions() {
  return { isFileSource: Cf };
}, addAttributes() {
  return { src: { default: "" }, name: { default: "" }, title: { default: "" }, size: { default: 0 } };
}, parseHTML() {
  return [{ tag: "figure.content-file", getAttrs: (n) => {
    var t;
    const e = { src: ((t = n.querySelector("a")) == null ? void 0 : t.getAttribute("href")) || "", name: n.dataset.name || "", title: n.dataset.title || "", size: Number(n.dataset.size || 0) };
    return Wa(e, this.options.isFileSource) ? e : !1;
  } }];
}, renderHTML({ node: n }) {
  const e = n.attrs, t = Wa(e, this.options.isFileSource);
  return ["figure", { class: "content-file", "data-type": "fileBlock", "data-name": e.name, "data-title": e.title, "data-size": e.size }, ["a", { href: t ? e.src : null, download: e.name || "", class: "media-file-card" }, ["span", { class: "media-card-icon", "aria-hidden": "true" }, "PDF"], ["span", { class: "media-card-copy" }, ["strong", e.title || e.name || "PDF document"], ["small", Mf(e.size)]], ["span", { class: "media-card-download", "aria-hidden": "true" }, "↓"]]];
}, addNodeView() {
  return ({ node: n }) => Ef(n, "file");
} }), P1 = ml.create({ name: "video", group: "rootBlock", atom: !0, selectable: !0, addAttributes() {
  return { src: { default: "" }, mediaId: { default: "" }, title: { default: "" }, caption: { default: "" } };
}, parseHTML() {
  return [{ tag: "figure.content-video", getAttrs: (n) => {
    var i;
    const e = { src: n.dataset.source || "", mediaId: n.dataset.mediaId || "", title: n.dataset.title || "", caption: ((i = n.querySelector("figcaption")) == null ? void 0 : i.textContent) || "" }, t = hr(e.src);
    return Ua(e) ? { ...e, src: t.sourceUrl } : !1;
  } }];
}, renderHTML({ node: n }) {
  const e = n.attrs, t = Ua(e) ? hr(e.src) : null;
  return ["figure", { class: "content-video", "data-type": "videoBlock", "data-source": (t == null ? void 0 : t.sourceUrl) || "", "data-media-id": e.mediaId || "", "data-title": e.title }, ...t ? [["div", { class: "video-frame" }, ["iframe", { src: t.embedUrl, title: e.title || (t.provider === "youtube" ? "YouTube video" : "Vimeo video"), loading: "lazy", referrerpolicy: "strict-origin-when-cross-origin", allow: "fullscreen; picture-in-picture; encrypted-media", allowfullscreen: "true" }]]] : [], ...e.caption ? [["figcaption", e.caption]] : []];
}, addNodeView() {
  return ({ node: n }) => Ef(n, "video");
} });
function gl(n, e, t) {
  var r;
  if (!["file", "video"].includes(e) || !t || typeof t != "object" || Array.isArray(t)) return !1;
  if (e === "video") return Ua({ title: "", caption: "", ...t });
  const i = ((r = n == null ? void 0 : n.extensionManager.extensions.find((s) => s.name === "file")) == null ? void 0 : r.options.isFileSource) || Cf;
  return Wa({ name: "", title: "", size: 0, ...t }, i);
}
function Ny(n, e, t) {
  return ({ editor: i, state: r, tr: s, dispatch: o }) => {
    if ((i == null ? void 0 : i.isEditable) === !1 || !r.schema.nodes[n] || !r.schema.nodes.paragraph || !t || !Number.isInteger(t.from) || !Number.isInteger(t.to) || t.from < 0 || t.to < t.from || t.to > r.doc.content.size || !gl(i, n, e)) return !1;
    if (o) {
      s.delete(t.from, t.to);
      const a = n === "video" ? { ...e, src: hr(e.src).sourceUrl } : e, l = r.schema.nodes[n].create(a), d = r.schema.nodes.paragraph.create();
      if (!Ud(s, [l, d])) return !1;
      s.scrollIntoView(), o(qi(s));
    }
    return !0;
  };
}
function Oy(n, e, t) {
  return ({ editor: i, state: r, tr: s, dispatch: o }) => {
    if ((i == null ? void 0 : i.isEditable) === !1 || !Number.isInteger(e) || e < 0 || e >= r.doc.childCount || r.doc.child(e).type.name !== n || !gl(i, n, { ...r.doc.child(e).attrs, ...t })) return !1;
    const a = { ...r.doc.child(e).attrs, ...t };
    if (n === "video" && (a.src = hr(a.src).sourceUrl), Object.keys(a).every((l) => a[l] === r.doc.child(e).attrs[l])) return !1;
    if (o) {
      let l = 0;
      for (let d = 0; d < e; d++) l += r.doc.child(d).nodeSize;
      o(qi(s.setNodeMarkup(l, null, a)));
    }
    return !0;
  };
}
function Ay(n, e, t) {
  return ({ editor: i, state: r, tr: s, dispatch: o }) => {
    const a = Number.isInteger(e) && e >= 0 && e < r.doc.content.size ? r.doc.nodeAt(e) : null;
    if ((i == null ? void 0 : i.isEditable) === !1 || (a == null ? void 0 : a.type.name) !== n || !gl(i, n, { ...a.attrs, ...t })) return !1;
    const l = { ...a.attrs, ...t };
    return n === "video" && (l.src = hr(l.src).sourceUrl), Object.keys(l).every((d) => l[d] === a.attrs[d]) ? !1 : (o && o(qi(s.setNodeMarkup(e, null, l))), !0);
  };
}
var Dy = M('<button type="button" class="media-outline-button"> </button>'), _y = M('<progress aria-label="Upload progress"></progress>'), Iy = M('<button type="button" class="button button-small"> </button>'), Ry = M('<button type="button" class="media-outline-button">Retry unfinished files</button>'), Py = M('<button type="button" class="media-text-button">Clear results</button>'), By = M('<div class="media-upload-queue-actions"><!> <!> <!></div>'), zy = M('<img alt="" loading="lazy" decoding="async"/>'), Ly = M("<span> </span>"), Fy = M('<p class="media-upload-message"> </p>'), Vy = M('<span class="media-upload-selected">· Selected</span>'), jy = M('<button type="button" class="media-text-button">Review</button>'), Wy = M('<li><span class="media-upload-file-preview" aria-hidden="true"><!></span> <div class="media-upload-file-copy"><strong> </strong><small> </small><!></div> <div class="media-upload-file-status"><span> <!></span><!></div></li>'), Uy = M('<section class="media-upload-queue" aria-label="Upload results"><div class="media-upload-summary" tabindex="-1"><div><strong role="status" aria-live="polite" aria-atomic="true"> </strong><p> </p></div> <!> <!></div> <!> <ul></ul></section>'), qy = M('<div role="group" aria-label="Upload files"><div class="media-upload-heading"><h3> </h3><p> </p></div> <div><span class="media-upload-drop-icon" aria-hidden="true">↑</span> <div class="media-upload-drop-copy"><strong> </strong><p>Up to 20 files at a time. Upload starts immediately.</p></div> <button type="button" class="button button-small">Choose files</button> <input class="media-upload-file-input" type="file" multiple="" tabindex="-1" aria-label="Choose files to upload"/> <p class="media-upload-limits"> </p></div> <!> <p class="media-upload-explainer">Files are saved to the library as they finish. Insert them into your content when you are ready.</p></div>');
function Ky(n, e) {
  const t = Ds();
  Vi(e, !0);
  let i = ae(e, "kind", 3, "all"), r = ae(e, "busy", 3, !1), s = ae(e, "checkingSession", 3, !1), o = ae(e, "collectionName", 3, ""), a = ae(e, "items", 19, () => []), l = ae(e, "onretry", 3, null), d = ae(e, "onclear", 3, null), u = ae(e, "onview", 3, null), f = ae(e, "onreview", 3, null), h = ae(e, "continueLabel", 3, "View uploaded files"), p = ae(e, "selectedIds", 19, () => []), m = P(!1), b = P(void 0), k = P(void 0);
  const x = Q(() => i() === "document" ? "application/pdf,.pdf" : i() === "image" ? "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" : "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp,application/pdf,.pdf"), z = Q(() => a().filter((G) => G.status === "saved").length), B = Q(() => a().filter((G) => G.status === "failed").length), R = Q(() => a().filter((G) => ["queued", "uploading", "stopped"].includes(G.status)).length), J = Q(() => a().findIndex((G) => G.status === "uploading") + 1), oe = Q(() => a().some((G) => G.status === "queued" || G.retryable && ["failed", "stopped"].includes(G.status))), H = Q(() => s() ? "Checking your session…" : r() ? "Uploading " + (c(J) || c(z) + c(B) + 1) + " of " + a().length : c(R) ? "Upload stopped" : c(B) ? "Upload finished with " + c(B) + " " + (c(B) === 1 ? "file to review" : "files to review") : c(z) + " " + (c(z) === 1 ? "file saved" : "files saved")), L = (G) => {
    var We, vt;
    return ((We = G.media) == null ? void 0 : We.kind) === "document" || /\.pdf$/i.test(G.name) ? "PDF" : /\.(jpe?g|png|webp)$/i.test(G.name) || ((vt = G.media) == null ? void 0 : vt.kind) === "image" ? "Image" : "File";
  }, Z = (G) => ({ queued: "Waiting", uploading: "Uploading…", saved: "Saved", failed: "Failed", stopped: "Stopped" })[G] || G;
  function se() {
    var G, We;
    (G = c(k)) == null || G.focus({ preventScroll: !0 }), (We = c(k)) == null || We.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function Y(G) {
    const We = Array.from(G.currentTarget.files || []);
    G.currentTarget.value = "", We.length && !r() && e.onfiles(We);
  }
  function le(G) {
    var We, vt, Ye;
    return Array.from(((We = G.dataTransfer) == null ? void 0 : We.types) || []).includes("Files") || !!((Ye = (vt = G.dataTransfer) == null ? void 0 : vt.files) != null && Ye.length);
  }
  function je(G) {
    le(G) && (G.preventDefault(), G.dataTransfer && (G.dataTransfer.dropEffect = r() ? "none" : "copy"), v(m, !r()));
  }
  function $e(G) {
    G.currentTarget.contains(G.relatedTarget) || v(m, !1);
  }
  function fe(G) {
    var vt;
    if (!le(G)) return;
    G.preventDefault(), v(m, !1);
    const We = Array.from(((vt = G.dataTransfer) == null ? void 0 : vt.files) || []);
    We.length && !r() && e.onfiles(We);
  }
  var Re = { focusResults: se }, K = qy();
  let ge;
  var ze = C(K), wt = C(ze), $t = _(wt, !0), en = y(wt), pe = _(en, !0), Ie = y(ze, 2);
  let ce;
  var he = y(C(Ie), 2), xe = C(he), pt = _(xe, !0), Ne = y(he, 2), Ae = y(Ne, 2);
  Yt(Ae, (G) => v(b, G), () => c(b));
  var Ge = y(Ae, 2), mn = _(Ge, !0), Ur = y(Ie, 2);
  {
    var Sn = (G) => {
      var We = Uy(), vt = C(We), Ye = C(vt), Wt = C(Ye), dn = _(Wt, !0), q = y(Wt), tn = _(q), gn = y(Ye, 2);
      {
        var wi = (Xe) => {
          var ie = Dy(), Et = _(ie, !0);
          T(() => O(Et, s() ? "Stop checking" : "Stop uploading")), I("click", ie, function(...Dt) {
            var Ee;
            (Ee = e.onstop) == null || Ee.apply(this, Dt);
          }), S(Xe, ie);
        };
        A(gn, (Xe) => {
          r() && Xe(wi);
        });
      }
      var mt = y(gn, 2);
      {
        var Se = (Xe) => {
          var ie = _y();
          T(() => {
            D(ie, "max", a().length), ks(ie, s() || a().length === 1 ? void 0 : c(z) + c(B));
          }), S(Xe, ie);
        };
        A(mt, (Xe) => {
          r() && Xe(Se);
        });
      }
      Yt(vt, (Xe) => v(k, Xe), () => c(k));
      var nn = y(vt, 2);
      {
        var Cn = (Xe) => {
          var ie = By(), Et = C(ie);
          {
            var Dt = (st) => {
              var xt = Iy(), Kt = _(xt, !0);
              T(() => O(Kt, h())), I("click", xt, () => u()()), S(st, xt);
            };
            A(Et, (st) => {
              c(z) && u() && st(Dt);
            });
          }
          var Ee = y(Et, 2);
          {
            var Ut = (st) => {
              var xt = Ry();
              I("click", xt, function(...Kt) {
                var E;
                (E = l()) == null || E.apply(this, Kt);
              }), S(st, xt);
            };
            A(Ee, (st) => {
              l() && c(oe) && st(Ut);
            });
          }
          var qt = y(Ee, 2);
          {
            var _t = (st) => {
              var xt = Py();
              I("click", xt, function(...Kt) {
                var E;
                (E = d()) == null || E.apply(this, Kt);
              }), S(st, xt);
            };
            A(qt, (st) => {
              d() && st(_t);
            });
          }
          S(Xe, ie);
        };
        A(nn, (Xe) => {
          r() || Xe(Cn);
        });
      }
      var rn = y(nn, 2);
      ti(rn, 21, a, (Xe) => Xe.id, (Xe, ie) => {
        var Et = Wy(), Dt = C(Et), Ee = C(Dt);
        {
          var Ut = (me) => {
            var Fe = zy();
            T(() => D(Fe, "src", c(ie).media.thumbnailSrc)), S(me, Fe);
          }, qt = (me) => {
            var Fe = Ly(), It = _(Fe, !0);
            T((St) => O(It, St), [() => L(c(ie)) === "PDF" ? "PDF" : L(c(ie)) === "Image" ? "▧" : "↥"]), S(me, Fe);
          };
          A(Ee, (me) => {
            var Fe;
            c(ie).status === "saved" && ((Fe = c(ie).media) != null && Fe.thumbnailSrc) ? me(Ut) : me(qt, -1);
          });
        }
        var _t = y(Dt, 2), st = C(_t), xt = _(st, !0), Kt = y(st), E = _(Kt), F = y(Kt);
        {
          var Le = (me) => {
            var Fe = Fy(), It = _(Fe, !0);
            T(() => O(It, c(ie).message)), S(me, Fe);
          };
          A(F, (me) => {
            c(ie).message && me(Le);
          });
        }
        var De = y(_t, 2), Ke = C(De), et = C(Ke), sn = y(et);
        {
          var un = (me) => {
            var Fe = Vy();
            S(me, Fe);
          }, rt = Q(() => c(ie).status === "saved" && c(ie).media && p().includes(c(ie).media.id));
          A(sn, (me) => {
            c(rt) && me(un);
          });
        }
        var vn = y(Ke);
        {
          var Mn = (me) => {
            var Fe = jy();
            T(() => D(Fe, "aria-label", "Review " + c(ie).name)), I("click", Fe, () => f()(c(ie).media)), S(me, Fe);
          };
          A(vn, (me) => {
            !r() && c(ie).status === "saved" && c(ie).media && f() && me(Mn);
          });
        }
        T((me, Fe, It, St) => {
          D(Et, "data-upload-status", c(ie).status), D(Et, "data-selected", me), O(xt, c(ie).name), O(E, `${Fe ?? ""} · ${It ?? ""}`), O(et, St);
        }, [() => c(ie).media && p().includes(c(ie).media.id) ? "true" : void 0, () => L(c(ie)), () => ho(c(ie).bytes), () => Z(c(ie).status)]), S(Xe, Et);
      }), T(() => {
        O(dn, c(H)), O(tn, `${c(z) ?? ""} saved · ${c(B) ?? ""} failed · ${c(R) ?? ""} remaining`);
      }), S(G, We);
    };
    A(Ur, (G) => {
      a().length && G(Sn);
    });
  }
  return T(() => {
    ge = wn(K, 1, "media-upload-panel", null, ge, { "is-dragging": c(m) }), O($t, i() === "image" ? "Add images" : i() === "document" ? "Add PDF documents" : "Add files to your library"), O(pe, o() ? "New files are added to " + o() + "." : "Saved to your site library. Collections are optional."), ce = wn(Ie, 1, "media-upload-dropzone", null, ce, { "is-busy": r() }), O(pt, s() ? "Checking your session" : r() ? "Your files are uploading" : "Drop files here"), Ne.disabled = r(), D(Ne, "aria-controls", t + "-files"), D(Ne, "aria-describedby", t + "-limits"), D(Ae, "id", t + "-files"), D(Ae, "accept", c(x)), Ae.disabled = r(), D(Ae, "aria-describedby", t + "-limits"), D(Ge, "id", t + "-limits"), O(mn, i() === "document" ? "PDF · Up to 10 MB each" : i() === "image" ? "JPEG, PNG, WebP · Up to 2 MB and 20 megapixels each" : "Images: JPEG, PNG, WebP · 2 MB / 20 megapixels each. PDFs: 10 MB each.");
  }), $i("dragover", K, je), $i("dragleave", K, $e), $i("drop", K, fe), I("click", Ne, () => {
    var G;
    return (G = c(b)) == null ? void 0 : G.click();
  }), I("change", Ae, Y), S(n, K), ji(Re);
}
pr(["click", "change"]);
var ad = M("<li> </li>"), Hy = M("<option> </option>"), Jy = M('<button type="button" class="media-outline-button">Restore selected</button>'), Gy = M('<button type="button" class="media-outline-button">Archive selected</button><p class="media-bulk-note">Archiving hides files from new selections. Existing content keeps working.</p>', 1), Yy = M('<div class="media-discard media-delete-confirm" role="alert"><strong> </strong><p>They are removed from the library and from the server. This cannot be undone.</p><div><button type="button" class="media-danger-button">Delete permanently</button><button type="button" class="media-text-button">Keep files</button></div></div>'), Xy = M('<p class="media-bulk-note"> </p>'), Qy = M('<button type="button" class="media-text-button media-danger-text">Delete selected…</button><!>', 1), Zy = M('<p class="media-bulk-note">Select 1–20 active images to create a gallery.</p>'), $y = M('<button type="button" class="button button-small">Create gallery</button><!>', 1), e0 = M('<ul class="media-bulk-names"><!><!></ul> <label>Collection<select aria-label="Collection for selected files"><option disabled="">Choose collection</option><option>No collection</option><!></select></label> <button type="button" class="media-outline-button">Move selected</button> <!> <div class="media-bulk-delete"><!></div> <!>', 1), t0 = M('<button type="button" class="media-outline-button">Reload library</button>'), n0 = M('<div class="media-metadata-error" role="alert"><p> </p><!></div>'), i0 = M('<aside class="media-placement media-bulk-panel" tabindex="-1" aria-label="Selected files"><button type="button" class="media-text-button media-back-to-library">← Back to files</button> <h3> </h3> <div class="media-bulk-selection"><button type="button" class="media-text-button"> </button><button type="button" class="media-text-button">Clear selection</button></div> <p class="media-bulk-note">Choose files in the results. Load more to include additional visible files.</p> <!> <!></aside>');
function r0(n, e) {
  Vi(e, !0);
  let t = ae(e, "panel", 15), i = ae(e, "folder", 15), r = P("");
  const s = Q(() => e.selected.map((R) => R.id + ":" + R.version).join(",")), o = Q(() => !!c(s) && c(r) === c(s)), a = Q(() => e.selected.filter((R) => (R.usages || []).length).length);
  var l = i0(), d = C(l), u = y(d, 2), f = _(u), h = y(u, 2), p = C(h), m = _(p), b = y(p), k = y(h, 4);
  {
    var x = (R) => {
      var J = e0(), oe = ft(J), H = C(oe);
      ti(H, 17, () => e.selected.slice(0, 5), _i, (ce, he) => {
        var xe = ad(), pt = _(xe, !0);
        T(() => O(pt, c(he).name)), S(ce, xe);
      });
      var L = y(H);
      {
        var Z = (ce) => {
          var he = ad(), xe = _(he);
          T(() => O(xe, `+${e.selected.length - 5} more`)), S(ce, he);
        };
        A(L, (ce) => {
          e.selected.length > 5 && ce(Z);
        });
      }
      var se = y(oe, 2), Y = y(C(se)), le = C(Y);
      le.value = le.__value = "__choose__";
      var je = y(le);
      je.value = je.__value = "";
      var $e = y(je);
      ti($e, 17, () => e.folders, _i, (ce, he, xe, pt) => {
        var Ne = Hy(), Ae = _(Ne, !0), Ge = {};
        T(() => {
          O(Ae, c(he).name), Ge !== (Ge = c(he).id) && (Ne.value = (Ne.__value = Ge) ?? "");
        }), S(ce, Ne);
      }), Zi(Y);
      var fe = y(se, 2), Re = y(fe, 2);
      {
        var K = (ce) => {
          var he = Jy();
          T(() => he.disabled = e.busy || e.conflict), I("click", he, () => e.onbatch("restore")), S(ce, he);
        }, ge = (ce) => {
          var he = Gy(), xe = ft(he);
          T(() => xe.disabled = e.busy || e.conflict), I("click", xe, () => e.onbatch("archive")), S(ce, he);
        };
        A(Re, (ce) => {
          e.archived ? ce(K) : ce(ge, -1);
        });
      }
      var ze = y(Re, 2), wt = C(ze);
      {
        var $t = (ce) => {
          var he = Yy(), xe = C(he), pt = _(xe), Ne = y(xe, 2), Ae = C(Ne), Ge = y(Ae);
          T(() => {
            O(pt, `Delete ${e.selected.length === 1 ? "this file" : "these " + e.selected.length + " files"} for good?`), Ae.disabled = e.busy || e.conflict, Ge.disabled = e.busy;
          }), I("click", Ae, () => e.onbatch("delete")), I("click", Ge, () => {
            v(r, "");
          }), S(ce, he);
        }, en = (ce) => {
          var he = Qy(), xe = ft(he), pt = y(xe);
          {
            var Ne = (Ae) => {
              var Ge = Xy(), mn = _(Ge);
              T(() => O(mn, `${c(a) ?? ""} of the selected files ${c(a) === 1 ? "is" : "are"} still used. Only unused files
                        can be deleted. Filter by Usage: Unused to find them.`)), S(Ae, Ge);
            };
            A(pt, (Ae) => {
              c(a) && Ae(Ne);
            });
          }
          T(() => xe.disabled = e.busy || e.conflict || c(a) > 0), I("click", xe, () => {
            v(r, c(s), !0);
          }), S(ce, he);
        };
        A(wt, (ce) => {
          c(o) ? ce($t) : ce(en, -1);
        });
      }
      var pe = y(ze, 2);
      {
        var Ie = (ce) => {
          var he = $y(), xe = ft(he), pt = y(xe);
          {
            var Ne = (Ae) => {
              var Ge = Zy();
              S(Ae, Ge);
            };
            A(pt, (Ae) => {
              e.canCreateGallery || Ae(Ne);
            });
          }
          T(() => xe.disabled = e.busy || !e.canCreateGallery), I("click", xe, function(...Ae) {
            var Ge;
            (Ge = e.oncreategallery) == null || Ge.apply(this, Ae);
          }), S(ce, he);
        };
        A(pe, (ce) => {
          e.galleryAvailable && ce(Ie);
        });
      }
      T(() => {
        Y.disabled = e.busy, fe.disabled = e.busy || e.conflict || i() === "__choose__";
      }), cd(Y, i), I("click", fe, () => e.onbatch("move")), S(R, J);
    };
    A(k, (R) => {
      e.selected.length && R(x);
    });
  }
  var z = y(k, 2);
  {
    var B = (R) => {
      var J = n0(), oe = C(J), H = _(oe, !0), L = y(oe);
      {
        var Z = (se) => {
          var Y = t0();
          I("click", Y, function(...le) {
            var je;
            (je = e.onreload) == null || je.apply(this, le);
          }), S(se, Y);
        };
        A(L, (se) => {
          e.conflict && se(Z);
        });
      }
      T(() => O(H, e.error)), S(R, J);
    };
    A(z, (R) => {
      e.error && R(B);
    });
  }
  Yt(l, (R) => t(R), () => t()), T(() => {
    D(l, "id", e.id), O(f, `${e.selected.length ?? ""} ${e.selected.length === 1 ? "file" : "files"} selected`), p.disabled = e.busy || !e.visibleCount, O(m, `Select visible${e.visibleCount > e.limit ? " (up to " + e.limit + ")" : ""}`), b.disabled = e.busy || !e.selected.length;
  }), I("click", d, function(...R) {
    var J;
    (J = e.onback) == null || J.apply(this, R);
  }), I("click", p, function(...R) {
    var J;
    (J = e.onselectvisible) == null || J.apply(this, R);
  }), I("click", b, function(...R) {
    var J;
    (J = e.onclear) == null || J.apply(this, R);
  }), S(n, l), ji();
}
pr(["click"]);
var s0 = M("<a> </a>"), o0 = M("<strong> </strong>"), a0 = M("<li><!><small> <!></small></li>"), l0 = M("<ul></ul>"), c0 = M("<p>Not used in saved content yet.</p>"), d0 = M('<div class="media-usage"><span class="media-section-label">Used in</span><!></div>');
function u0(n, e) {
  Vi(e, !0);
  let t = ae(e, "usages", 19, () => []), i = ae(e, "editUrl", 3, null);
  const r = { page: "Page", post: "Post", gallery: "Gallery", pattern: "Pattern", theme: "Theme area" }, s = (f) => Object.hasOwn(r, f) ? r[f] : f, o = (f) => f.draft && f.published ? "Draft and live" : f.published ? "Live" : "Draft";
  var a = d0(), l = y(C(a));
  {
    var d = (f) => {
      var h = l0();
      ti(h, 21, t, _i, (p, m) => {
        const b = Q(() => {
          var L;
          return (L = i()) == null ? void 0 : L(c(m));
        });
        var k = a0(), x = C(k);
        {
          var z = (L) => {
            var Z = s0(), se = _(Z, !0);
            T(() => {
              D(Z, "href", c(b)), O(se, c(m).title);
            }), S(L, Z);
          }, B = (L) => {
            var Z = o0(), se = _(Z, !0);
            T(() => O(se, c(m).title)), S(L, Z);
          };
          A(x, (L) => {
            c(b) ? L(z) : L(B, -1);
          });
        }
        var R = y(x), J = C(R), oe = y(J);
        {
          var H = (L) => {
            var Z = fo();
            T((se) => O(Z, `· ${se ?? ""}`), [() => o(c(m))]), S(L, Z);
          };
          A(oe, (L) => {
            (c(m).draft || c(m).published) && L(H);
          });
        }
        T((L) => O(J, L), [() => s(c(m).type)]), S(p, k);
      }), S(f, h);
    }, u = (f) => {
      var h = c0();
      S(f, h);
    };
    A(l, (f) => {
      var h;
      (h = t()) != null && h.length ? f(d) : f(u, -1);
    });
  }
  S(n, a), ji();
}
var f0 = M(`<div class="media-upload-panel media-video-link"><div class="media-upload-heading"><span aria-hidden="true">▷</span><h3>Add a video link</h3><p>Paste a YouTube or Vimeo link. Save it once, then reuse the video across your site.</p></div> <label>Video link</label> <input type="url" placeholder="https://www.youtube.com/watch?v=…"/> <p class="microcopy">Use the video's page or share link. No embed code or file upload needed.</p> <label>Library name <span class="muted">(optional)</span></label> <input type="text" maxlength="200" placeholder="A memorable name for this video"/> <button type="button" class="button media-upload-button"> </button></div>`);
function h0(n, e) {
  const t = Ds();
  Vi(e, !0);
  let i = ae(e, "url", 15, ""), r = ae(e, "name", 15, ""), s = ae(e, "busy", 3, !1), o;
  function a() {
    o == null || o.focus();
  }
  var l = { focus: a }, d = f0(), u = y(C(d), 2), f = y(u, 2);
  Yt(f, (k) => o = k, () => o);
  var h = y(f, 4), p = y(h, 2), m = y(p, 2), b = _(m, !0);
  return T((k) => {
    D(u, "for", t + "-url"), D(f, "id", t + "-url"), f.disabled = s(), D(h, "for", t + "-name"), D(p, "id", t + "-name"), p.disabled = s(), m.disabled = k, O(b, s() ? "Saving video…" : "Save video to library");
  }, [() => s() || !i().trim()]), I("keydown", f, (k) => {
    k.key === "Enter" && (k.preventDefault(), i().trim() && !s() && e.onsave());
  }), qn(f, i), I("keydown", p, (k) => {
    k.key === "Enter" && (k.preventDefault(), i().trim() && !s() && e.onsave());
  }), qn(p, r), I("click", m, function(...k) {
    var x;
    (x = e.onsave) == null || x.apply(this, k);
  }), S(n, d), ji(l);
}
pr(["keydown", "click"]);
const p0 = () => globalThis.crypto.randomUUID().replaceAll("-", "");
class m0 {
  constructor({ upload: e, onItem: t = () => {
  }, onState: i = () => {
  }, onComplete: r = () => {
  }, makeKey: s = p0 }) {
    this.upload = e, this.onItem = t, this.onState = i, this.onComplete = r, this.makeKey = s, this.entries = [], this.running = !1, this.stopped = !1, this.destroyed = !1, this.controller = null;
  }
  state() {
    const e = this.entries.map(({ key: t, file: i, status: r, message: s, retryable: o, media: a }) => ({ id: t, name: i.name, bytes: i.size, status: r, message: s, retryable: o, media: a }));
    return { items: e, running: this.running, saved: e.filter((t) => t.status === "saved").length, failed: e.filter((t) => t.status === "failed").length, stopped: this.stopped };
  }
  notify() {
    this.destroyed || this.onState(this.state());
  }
  async start(e, { folderId: t = null, kind: i = "all" } = {}) {
    if (this.running || !e.length) return null;
    if (e.length > 20) throw new Error("Choose up to 20 files at a time.");
    return this.folderId = t, this.kind = i, this.entries = e.map((r) => ({ key: this.makeKey(), file: r, status: "queued", message: "", retryable: !0, media: null })), this.run();
  }
  async retry() {
    if (this.running) return null;
    for (const e of this.entries)
      e.retryable && ["failed", "stopped"].includes(e.status) && (e.status = "queued", e.message = "");
    return this.run();
  }
  async run() {
    if (this.destroyed || !this.entries.some((t) => t.status === "queued")) return null;
    this.running = !0, this.stopped = !1, this.notify();
    try {
      for (const t of this.entries) {
        if (this.stopped || this.destroyed) break;
        if (t.status !== "queued") continue;
        const i = yh(t.file, this.kind);
        if (i) {
          t.status = "failed", t.message = i, t.retryable = !1, this.notify();
          continue;
        }
        t.status = "uploading", t.message = "", this.controller = new AbortController(), this.notify();
        try {
          const r = await this.upload(t.file, this.folderId, { signal: this.controller.signal, uploadKey: t.key });
          if (this.destroyed) return null;
          t.status = "saved", t.retryable = !1, t.media = r;
          try {
            await this.onItem(r);
          } catch {
            t.message = "Saved. Refresh the library to view this item.";
          }
        } catch (r) {
          if (this.destroyed) return null;
          t.status = this.stopped ? "stopped" : "failed", t.message = this.stopped ? "Stopped. Retry to continue." : r.message || "This file could not be uploaded.", t.retryable = ![400, 413, 415, 422].includes(r.status), [401, 403].includes(r.status) && (this.stopped = !0);
        } finally {
          this.controller = null, this.notify();
        }
      }
    } finally {
      this.running = !1, this.notify();
    }
    if (this.destroyed) return null;
    const e = this.state();
    return await this.onComplete(e), e;
  }
  stop() {
    var e;
    this.stopped = !0, (e = this.controller) == null || e.abort();
  }
  clear() {
    this.running || (this.entries = [], this.notify());
  }
  dispose() {
    this.destroyed = !0, this.stop();
  }
}
var g0 = M('<img alt="" loading="lazy" decoding="async"/>'), v0 = M('<span><span aria-hidden="true"> </span><small> </small></span>'), b0 = M('<span class="media-selected-check" aria-hidden="true">✓</span>'), y0 = M("<time> </time>"), k0 = M('<li><button type="button"><span class="media-image-thumb"><!> <!></span> <span class="media-item-copy"><strong> </strong><small> <!></small></span> <span class="media-item-state"><span> </span><!></span></button></li>'), w0 = M('<ul aria-label="Media"></ul>');
function x0(n, e) {
  Vi(e, !0);
  let t = ae(e, "view", 3, "grid"), i = ae(e, "standalone", 3, !1), r = ae(e, "bulk", 3, !1), s = ae(e, "busy", 3, !1), o = ae(e, "excludedIds", 19, () => []), a = ae(e, "multiple", 3, !1);
  const l = (h) => h ? new Intl.DateTimeFormat(void 0, { dateStyle: "medium" }).format(new Date(h)) : "", d = (h) => {
    var p;
    return (h.usages || []).some((m) => m.published) ? "Live" : (p = h.usages) != null && p.length ? "In use" : "Unused";
  };
  var u = w0();
  let f;
  ti(u, 21, () => e.items, (h) => h.id, (h, p) => {
    var m = k0(), b = C(m);
    let k;
    var x = C(b), z = C(x);
    {
      var B = (pe) => {
        var Ie = g0();
        T(() => D(Ie, "src", c(p).thumbnailSrc || c(p).src)), S(pe, Ie);
      }, R = Q(() => ei(c(p)) === "image"), J = (pe) => {
        var Ie = v0();
        let ce;
        var he = C(Ie), xe = _(he, !0), pt = y(he), Ne = _(pt, !0);
        T((Ae, Ge, mn) => {
          ce = wn(Ie, 1, "media-kind-thumbnail", null, ce, { "is-video": Ae }), O(xe, Ge), O(Ne, mn);
        }, [() => ei(c(p)) === "video", () => ei(c(p)) === "video" ? "▷" : "PDF", () => po(c(p))]), S(pe, Ie);
      };
      A(z, (pe) => {
        c(R) ? pe(B) : pe(J, -1);
      });
    }
    var oe = y(z, 2);
    {
      var H = (pe) => {
        var Ie = b0();
        S(pe, Ie);
      }, L = Q(() => e.isSelected(c(p)));
      A(oe, (pe) => {
        c(L) && pe(H);
      });
    }
    var Z = y(x, 2), se = C(Z), Y = _(se, !0), le = y(se), je = C(le), $e = y(je);
    {
      var fe = (pe) => {
        var Ie = fo();
        T((ce) => O(Ie, `· ${ce ?? ""}`), [() => ho(c(p).bytes)]), S(pe, Ie);
      }, Re = Q(() => ei(c(p)) !== "video");
      A($e, (pe) => {
        c(Re) && pe(fe);
      });
    }
    var K = y(Z, 2), ge = C(K);
    let ze;
    var wt = _(ge, !0), $t = y(ge);
    {
      var en = (pe) => {
        var Ie = y0(), ce = _(Ie, !0);
        T((he) => {
          D(Ie, "datetime", c(p).createdAt), O(ce, he);
        }, [() => l(c(p).createdAt)]), S(pe, Ie);
      };
      A($t, (pe) => {
        t() === "list" && c(p).createdAt && pe(en);
      });
    }
    T((pe, Ie, ce, he, xe, pt, Ne, Ae) => {
      D(b, "data-media-id", c(p).id), D(b, "aria-pressed", pe), D(b, "aria-label", Ie), D(b, "title", ce), b.disabled = he, k = wn(b, 1, "", null, k, { selected: xe }), O(Y, c(p).name), O(je, pt), ze = wn(ge, 1, "media-usage-badge", null, ze, { "is-live": Ne }), O(wt, Ae);
    }, [() => e.isSelected(c(p)), () => (r() ? e.isSelected(c(p)) ? "Deselect " : "Select " : i() ? "View details for " : "Choose ") + c(p).name, () => a() && o().includes(c(p).id) ? "Already in this gallery" : void 0, () => s() || a() && o().includes(c(p).id), () => e.isSelected(c(p)), () => ei(c(p)) === "image" ? c(p).width + " × " + c(p).height : po(c(p)), () => d(c(p)) === "Live", () => c(p).archived ? "Archived" : d(c(p))]), I("click", b, (pe) => e.onchoose(c(p), pe)), S(h, m);
  }), T(() => f = wn(u, 1, "media-image-grid", null, f, { "media-list-view": t() === "list" })), S(n, u), ji();
}
pr(["click"]);
var S0 = M('<p class="media-copy-status" role="status"> </p>'), C0 = M('<a target="_blank" rel="noopener noreferrer"> </a>'), M0 = M("<a>Download original</a>"), E0 = M('<p class="media-access-note"><strong> </strong> </p>'), T0 = M('<p class="media-access-note">Archived. Existing placements keep working.</p>'), N0 = M('<label>Default alternative text<input maxlength="500" placeholder="Describe the image, or leave empty for decoration"/></label>'), O0 = M('<label>Default caption<textarea maxlength="1000" rows="3" placeholder="Optional context for new insertions"></textarea></label>'), A0 = M("<div><dt>Original file</dt><dd> </dd></div>"), D0 = M("<div><dt>Added</dt><dd><time> </time></dd></div>"), _0 = M('<div class="media-discard media-delete-confirm" role="alert"><strong> </strong><p>The file is removed from the library and from the server. This cannot be undone.</p><div><button type="button" class="media-danger-button"> </button><button type="button" class="media-text-button">Keep file</button></div></div>'), I0 = M('<button type="button" class="media-text-button media-danger-text">Delete permanently</button><p> </p>', 1), R0 = M('<div class="media-asset-delete"><!></div>'), P0 = M('<button type="button" class="media-outline-button">Reload latest details</button>'), B0 = M('<div class="media-metadata-error" role="alert"><p> </p><!></div>'), z0 = M('<div class="media-discard" role="alert"><strong>Discard unsaved library details?</strong><p>Your changes have not been saved.</p><div><button type="button" class="media-outline-button">Discard changes</button><button type="button" class="media-text-button">Keep editing</button></div></div>'), L0 = M('<section class="media-asset-details" aria-label="Library details"><div class="media-url-field"><label> </label> <div><input class="media-copy-link" readonly=""/><button type="button" class="media-outline-button">Copy URL</button></div></div> <!> <div class="media-original-actions"><!><!></div> <!> <!> <fieldset class="media-metadata-fields"><legend>Library details</legend> <label>Library name<input maxlength="200"/></label> <!> <!> <p class="media-defaults-note">Defaults fill new insertions. Existing pages and galleries keep their own text.</p> <button type="button" class="button button-small"> </button></fieldset> <dl class="media-file-details"><!> <!></dl> <div class="media-asset-archive"><button type="button" class="media-text-button"> </button><p> </p></div> <!> <!> <!></section>');
function F0(n, e) {
  const t = Ds();
  Vi(e, !0);
  let i = ae(e, "ondeleted", 3, null), r = ae(e, "ondirtychange", 3, () => {
  }), s = ae(e, "onbusychange", 3, () => {
  });
  const o = ls(() => ({ name: e.item.name || "", alt: e.item.alt || "", caption: e.item.caption || "" }));
  let a = P(kn(o.name)), l = P(kn(o.alt)), d = P(kn(o.caption)), u = P(!1), f = P(""), h = P(!1), p = P(null), m = P(!1), b = P(""), k = P(void 0), x = P(void 0), z = P(void 0), B = P(void 0), R = P(void 0);
  const J = Q(() => ei(e.item)), oe = Q(() => c(a) !== o.name || c(l) !== o.alt || c(d) !== o.caption), H = Q(() => (e.item.usages || []).some((E) => E.published)), L = Q(() => new Set((e.item.usages || []).map((E) => E.type + ":" + E.id)).size), Z = Q(() => new URL(e.item.src, window.location.href).href);
  hs(() => {
    r()(c(oe));
  }), hs(() => {
    if (c(u))
      return s()(!0), () => s()(!1);
  }), hs(() => {
    if (!c(oe)) return;
    const E = (F) => {
      F.preventDefault(), F.returnValue = "";
    };
    return window.addEventListener("beforeunload", E), () => window.removeEventListener("beforeunload", E);
  });
  function se(E) {
    return c(u) ? !1 : c(oe) ? (v(p, E, !0), fn().then(() => {
      var F;
      return (F = c(x)) == null ? void 0 : F.focus();
    }), !1) : (E == null || E(), !0);
  }
  async function Y() {
    if (!(c(u) || c(h) || e.item.archived || !c(oe))) {
      v(u, !0), v(f, "");
      try {
        const E = await e.media.updateItem(e.item.id, { version: e.item.version, name: c(a).trim(), alt: c(l), caption: c(d) });
        e.onupdated(E);
      } catch (E) {
        v(h, E.status === 409), v(f, c(h) ? "This item changed elsewhere. Your edits are still here. Reload the latest details before saving again." : E.message || "The details could not be saved.", !0);
      } finally {
        v(u, !1);
      }
    }
  }
  async function le() {
    if (!(c(u) || c(oe))) {
      v(u, !0), v(f, "");
      try {
        e.onupdated(await (e.item.archived ? e.media.restoreItem(e.item.id, e.item.version) : e.media.archiveItem(e.item.id, e.item.version)));
      } catch (E) {
        v(h, E.status === 409), v(f, E.message || "The item could not be updated.", !0);
      } finally {
        v(u, !1);
      }
    }
  }
  function je() {
    c(u) || c(oe) || c(L) || (v(m, !0), fn().then(() => {
      var E;
      return (E = c(z)) == null ? void 0 : E.focus();
    }));
  }
  function $e() {
    v(m, !1), fn().then(() => {
      var E;
      return (E = c(B)) == null ? void 0 : E.focus();
    });
  }
  async function fe() {
    var E;
    if (!(c(u) || c(oe) || c(L))) {
      v(u, !0), v(f, "");
      try {
        await e.media.deleteItem(e.item.id, e.item.version), (E = i()) == null || E(e.item);
      } catch (F) {
        v(m, !1), v(h, F.status === 409), v(f, F.message || "The item could not be deleted.", !0);
      } finally {
        v(u, !1);
      }
    }
  }
  async function Re() {
    var E, F;
    try {
      await navigator.clipboard.writeText(c(Z)), v(b, c(J) !== "video" && !c(H) ? "File URL copied. Editors must sign in to open it." : "URL copied.", !0);
    } catch {
      v(b, "Copy the selected URL."), (E = c(k)) == null || E.focus(), (F = c(k)) == null || F.select();
    }
  }
  var K = { requestLeave: se }, ge = L0(), ze = C(ge), wt = C(ze), $t = _(wt, !0), en = y(wt, 2), pe = C(en);
  Yt(pe, (E) => v(k, E), () => c(k));
  var Ie = y(pe), ce = y(ze, 2);
  {
    var he = (E) => {
      var F = S0(), Le = _(F, !0);
      T(() => O(Le, c(b))), S(E, F);
    };
    A(ce, (E) => {
      c(b) && E(he);
    });
  }
  var xe = y(ce, 2), pt = C(xe);
  {
    var Ne = (E) => {
      var F = C0(), Le = _(F, !0);
      T(() => {
        D(F, "href", e.item.src), O(Le, c(J) === "video" ? "Open video ↗" : "Open original ↗");
      }), S(E, F);
    };
    A(pt, (E) => {
      c(J) !== "document" && E(Ne);
    });
  }
  var Ae = y(pt);
  {
    var Ge = (E) => {
      var F = M0();
      T(() => {
        D(F, "href", e.item.src), D(F, "download", e.item.filename || e.item.name);
      }), S(E, F);
    };
    A(Ae, (E) => {
      c(J) !== "video" && E(Ge);
    });
  }
  var mn = y(xe, 2);
  {
    var Ur = (E) => {
      var F = E0(), Le = C(F), De = _(Le, !0), Ke = y(Le);
      T(() => {
        O(De, c(H) ? "Live file" : "Not published"), O(Ke, ` · ${c(H) ? "Visitors can open this file." : "Visible to editors until used in published content."}`);
      }), S(E, F);
    };
    A(mn, (E) => {
      c(J) !== "video" && E(Ur);
    });
  }
  var Sn = y(mn, 2);
  {
    var G = (E) => {
      var F = T0();
      S(E, F);
    };
    A(Sn, (E) => {
      e.item.archived && E(G);
    });
  }
  var We = y(Sn, 2), vt = y(C(We), 2), Ye = y(C(vt));
  Yt(Ye, (E) => v(R, E), () => c(R));
  var Wt = y(vt, 2);
  {
    var dn = (E) => {
      var F = N0(), Le = y(C(F));
      T(() => {
        D(F, "for", t + "-alt"), D(Le, "id", t + "-alt");
      }), qn(Le, () => c(l), (De) => v(l, De)), S(E, F);
    };
    A(Wt, (E) => {
      c(J) === "image" && E(dn);
    });
  }
  var q = y(Wt, 2);
  {
    var tn = (E) => {
      var F = O0(), Le = y(C(F));
      T(() => {
        D(F, "for", t + "-caption"), D(Le, "id", t + "-caption");
      }), qn(Le, () => c(d), (De) => v(d, De)), S(E, F);
    };
    A(q, (E) => {
      c(J) !== "document" && E(tn);
    });
  }
  var gn = y(q, 4), wi = _(gn, !0), mt = y(We, 2), Se = C(mt);
  {
    var nn = (E) => {
      var F = A0(), Le = y(C(F)), De = _(Le, !0);
      T(() => O(De, e.item.filename)), S(E, F);
    };
    A(Se, (E) => {
      e.item.filename && E(nn);
    });
  }
  var Cn = y(Se, 2);
  {
    var rn = (E) => {
      var F = D0(), Le = y(C(F)), De = C(Le), Ke = _(De, !0);
      T((et) => {
        D(De, "datetime", e.item.createdAt), O(Ke, et);
      }, [() => new Intl.DateTimeFormat(void 0, { dateStyle: "medium" }).format(new Date(e.item.createdAt))]), S(E, F);
    };
    A(Cn, (E) => {
      e.item.createdAt && E(rn);
    });
  }
  var Xe = y(mt, 2), ie = C(Xe), Et = _(ie, !0), Dt = y(ie), Ee = _(Dt, !0), Ut = y(Xe, 2);
  {
    var qt = (E) => {
      var F = R0(), Le = C(F);
      {
        var De = (et) => {
          var sn = _0(), un = C(sn), rt = _(un), vn = y(un, 2), Mn = C(vn), me = _(Mn, !0), Fe = y(Mn);
          Yt(Fe, (It) => v(z, It), () => c(z)), T(() => {
            O(rt, `Delete “${e.item.name ?? ""}” for good?`), Mn.disabled = c(u), O(me, c(u) ? "Deleting…" : "Delete permanently"), Fe.disabled = c(u);
          }), I("click", Mn, fe), I("click", Fe, $e), S(et, sn);
        }, Ke = (et) => {
          var sn = I0(), un = ft(sn);
          Yt(un, (Mn) => v(B, Mn), () => c(B));
          var rt = y(un), vn = _(rt, !0);
          T(() => {
            un.disabled = c(u) || c(oe) || c(h) || c(L) > 0, O(vn, c(L) ? "Used in " + c(L) + (c(L) === 1 ? " place" : " places") + ". Remove it from there first, or archive it instead." : "Not used anywhere. Removes the file for good.");
          }), I("click", un, je), S(et, sn);
        };
        A(Le, (et) => {
          c(m) ? et(De) : et(Ke, -1);
        });
      }
      S(E, F);
    };
    A(Ut, (E) => {
      i() && E(qt);
    });
  }
  var _t = y(Ut, 2);
  {
    var st = (E) => {
      var F = B0(), Le = C(F), De = _(Le, !0), Ke = y(Le);
      {
        var et = (sn) => {
          var un = P0();
          I("click", un, () => se(e.onreload)), S(sn, un);
        };
        A(Ke, (sn) => {
          c(h) && sn(et);
        });
      }
      T(() => O(De, c(f))), S(E, F);
    };
    A(_t, (E) => {
      c(f) && E(st);
    });
  }
  var xt = y(_t, 2);
  {
    var Kt = (E) => {
      var F = z0(), Le = y(C(F), 2), De = C(Le), Ke = y(De);
      Yt(Ke, (et) => v(x, et), () => c(x)), I("click", De, () => {
        const et = c(p);
        v(p, null), et == null || et();
      }), I("click", Ke, () => {
        v(p, null), fn().then(() => {
          var et;
          return (et = c(R)) == null ? void 0 : et.focus();
        });
      }), S(E, F);
    };
    A(xt, (E) => {
      c(p) && E(Kt);
    });
  }
  return T((E) => {
    D(wt, "for", t + "-url"), O($t, c(J) === "video" ? "Video URL" : "File URL"), D(pe, "id", t + "-url"), ks(pe, c(Z)), We.disabled = c(u) || e.item.archived, D(vt, "for", t + "-name"), D(Ye, "id", t + "-name"), gn.disabled = E, O(wi, c(u) ? "Saving…" : "Save library details"), ie.disabled = c(u) || c(oe) || c(h), O(Et, c(u) ? "Saving…" : e.item.archived ? "Restore media" : "Archive media"), O(Ee, e.item.archived ? "Restore to choose this item in new content." : "Hide from new selections. Existing content keeps working.");
  }, [() => !c(oe) || !c(a).trim() || c(h)]), I("click", pe, (E) => E.currentTarget.select()), I("click", Ie, Re), qn(Ye, () => c(a), (E) => v(a, E)), I("click", gn, Y), I("click", ie, le), S(n, ge), ji(K);
}
pr(["click"]);
var V0 = M('<p class="image-adjustment-hint svelte-wbyke2">Rotation is available when the image finishes loading.</p>'), j0 = M('<button type="button" class="svelte-wbyke2"> </button>'), W0 = M('<fieldset class="image-adjustments svelte-wbyke2"><legend class="svelte-wbyke2">Image adjustments</legend> <label class="image-width-heading svelte-wbyke2">Width <span class="svelte-wbyke2"> </span></label> <div class="image-width-controls svelte-wbyke2"><input type="range" min="10" max="100" step="1" aria-label="Image width" class="svelte-wbyke2"/> <div class="image-width-number svelte-wbyke2"><input type="number" min="10" max="100" step="1" aria-label="Image width percent" class="svelte-wbyke2"/><span aria-hidden="true" class="svelte-wbyke2">%</span></div></div> <span class="image-adjustment-label svelte-wbyke2">Orientation <small class="svelte-wbyke2"> </small></span> <div class="image-orientation-controls svelte-wbyke2"><button type="button" title="Rotate 90° counterclockwise" aria-label="Rotate image left" class="svelte-wbyke2"><span aria-hidden="true" class="svelte-wbyke2">↶</span> Rotate left</button> <button type="button" title="Rotate 90° clockwise" aria-label="Rotate image right" class="svelte-wbyke2"><span aria-hidden="true" class="svelte-wbyke2">↷</span> Rotate right</button> <button type="button" aria-label="Flip image horizontally" class="svelte-wbyke2"><span aria-hidden="true" class="svelte-wbyke2">↔</span> Flip horizontal</button> <button type="button" aria-label="Flip image vertically" class="svelte-wbyke2"><span aria-hidden="true" class="svelte-wbyke2">↕</span> Flip vertical</button></div> <!> <span class="image-adjustment-label svelte-wbyke2">Position</span> <div class="image-position-controls svelte-wbyke2" role="group" aria-label="Image position"></div> <button type="button" class="image-reset-adjustments svelte-wbyke2">Reset adjustments</button></fieldset>');
function U0(n, e) {
  const t = Ds();
  Vi(e, !0);
  let i = ae(e, "value", 31, () => kn({ width: null, rotation: 0, flipX: !1, flipY: !1, imageAlign: "center" })), r = ae(e, "size", 15, "full"), s = ae(e, "disabled", 3, !1), o = ae(e, "canRotate", 3, !1);
  const a = t + "-image-width", l = Q(() => i().width ?? ({ small: 45, medium: 70, full: 100 }[r()] || 100));
  function d(K) {
    const ge = K.currentTarget.valueAsNumber;
    Number.isFinite(ge) && ge >= 10 && ge <= 100 && i({ ...i(), width: Math.round(ge) });
  }
  function u(K) {
    const ge = K.currentTarget.valueAsNumber;
    Number.isFinite(ge) && i({ ...i(), width: Math.max(10, Math.min(100, Math.round(ge))) }), K.currentTarget.value = String(i().width ?? c(l));
  }
  function f(K) {
    !s() && o() && i({ ...i(), rotation: (i().rotation + K + 360) % 360 });
  }
  function h() {
    i({ width: null, rotation: 0, flipX: !1, flipY: !1, imageAlign: "center" }), r("full");
  }
  var p = W0(), m = y(C(p), 2), b = y(C(m)), k = _(b), x = y(m, 2), z = C(x), B = y(z, 2), R = C(B), J = y(x, 2), oe = y(C(J)), H = _(oe), L = y(J, 2), Z = C(L), se = y(Z, 2), Y = y(se, 2), le = y(Y, 2), je = y(L, 2);
  {
    var $e = (K) => {
      var ge = V0();
      S(K, ge);
    };
    A(je, (K) => {
      o() || K($e);
    });
  }
  var fe = y(je, 4);
  ti(fe, 20, () => ["left", "center", "right"], _i, (K, ge) => {
    var ze = j0(), wt = _(ze, !0);
    T(($t) => {
      D(ze, "aria-label", "Align image " + ge), D(ze, "aria-pressed", i().imageAlign === ge), O(wt, $t);
    }, [() => ge[0].toUpperCase() + ge.slice(1)]), I("click", ze, () => {
      i({ ...i(), imageAlign: ge });
    }), S(K, ze);
  });
  var Re = y(fe, 2);
  T(() => {
    p.disabled = s(), D(m, "for", a), O(k, `${c(l) ?? ""}%`), D(z, "id", a), ks(z, c(l)), ks(R, c(l)), O(H, `${i().rotation ?? ""}°`), Z.disabled = s() || !o(), se.disabled = s() || !o(), D(Y, "aria-pressed", i().flipX), D(le, "aria-pressed", i().flipY);
  }), I("input", z, d), I("input", R, d), I("change", R, u), I("click", Z, () => f(-90)), I("click", se, () => f(90)), I("click", Y, () => {
    i({ ...i(), flipX: !i().flipX });
  }), I("click", le, () => {
    i({ ...i(), flipY: !i().flipY });
  }), I("click", Re, h), S(n, p), ji();
}
pr(["input", "change", "click"]);
const q0 = /^[a-f0-9]{64}\.(jpg|png|webp|pdf|vid)$/, ba = /^[a-f0-9]{32}$/, as = (n, e, t, i) => t.includes(n.get(e)) ? n.get(e) : i;
function B1(n) {
  const e = n.searchParams, t = e.get("gallery"), i = e.get("folderId"), r = e.get("offset") || "";
  return { galleries: e.get("view") === "galleries" || ba.test(t || ""), gallery: ba.test(t || "") ? t : null, asset: q0.test(e.get("asset") || "") ? e.get("asset") : null, tab: as(e, "view", ["upload", "video"], "library"), search: (e.get("q") || "").slice(0, 200), filter: i === "unfiled" ? { kind: "unfiled" } : ba.test(i || "") ? { kind: "folder", id: i } : { kind: "all" }, kind: as(e, "kind", ["image", "document", "video"], "all"), status: as(e, "status", ["archived"], "active"), usage: as(e, "usage", ["unused", "live"], "all"), sort: as(e, "sort", ["oldest", "name", "size"], "newest"), offset: /^\d{1,6}$/.test(r) && Number(r) <= ps ? Number(r) : 0 };
}
function Tf({ tab: n, asset: e, search: t, filter: i, kind: r, status: s, usage: o, sort: a, offset: l }) {
  return { view: n !== "library" && n, asset: n === "library" && e, q: t == null ? void 0 : t.trim(), folderId: (i == null ? void 0 : i.kind) === "folder" ? i.id : (i == null ? void 0 : i.kind) === "unfiled" && "unfiled", kind: r !== "all" && r, status: s !== "active" && s, usage: o !== "all" && o, sort: a !== "newest" && a, offset: n === "library" && l <= ps && l };
}
function K0(n, e, t = window.location.href) {
  const i = new URL(n, t);
  i.searchParams.set("back[from]", "media");
  for (const [r, s] of Object.entries(Tf(e)))
    s && r !== "view" && i.searchParams.set("back[" + (r === "status" ? "mediaStatus" : r) + "]", s);
  return i.pathname + i.search + i.hash;
}
function z1(n) {
  try {
    const e = new URL(window.location.href), t = e.searchParams, i = { ...Tf(n), gallery: n.gallery };
    for (const [r, s] of Object.entries(i))
      s ? t.set(r, s) : t.delete(r);
    e.href !== window.location.href && window.history.replaceState(window.history.state, "", e);
  } catch {
  }
}
var H0 = M('<div class="image-dialog-heading"><div><p class="eyebrow">Your site’s media</p><h2> </h2><p class="media-library-intro">Upload once. Reuse across pages and posts. Collections are optional.</p></div> <button type="button" class="icon-button">×</button></div>'), J0 = M('<button type="button" role="tab"> </button>'), G0 = M('<div class="media-library-tabs" role="tablist" tabindex="-1" aria-label="Media source"></div>'), Y0 = M('<button type="button" class="media-mobile-folders">Browse collections <span aria-hidden="true"> </span></button>'), ld = M('<button type="button"> </button>'), X0 = M('<button type="button"><span> </span><small> </small></button>'), Q0 = M('<details class="media-collection-tools media-collection-delete"><summary>Delete collection</summary> <div class="media-folder-create"><p> </p> <button type="button" class="media-danger-button"> </button></div></details>'), Z0 = M('<details class="media-collection-tools"><summary>Rename collection</summary> <div class="media-folder-create"><label>Collection name</label> <input type="text" maxlength="80"/> <button type="button" class="media-outline-button">Save name</button></div></details> <!>', 1), $0 = M('<p class="media-inline-error" role="alert"> </p><button type="button" class="media-text-button">Reload collections</button>', 1), ek = M('<div class="media-kind-filters" role="group" aria-label="Media type"></div>'), tk = M('<label>Usage<select aria-label="Filter by usage"><option>Any usage</option><option>Unused</option><option>Used in live content</option></select></label> <label>Sort<select aria-label="Sort media"><option>Newest first</option><option>Oldest first</option><option>Name A–Z</option><option>Largest files</option></select></label>', 1), nk = M('<div class="media-browser-actions"><button type="button" class="media-outline-button"> </button> <button type="button" class="media-outline-button"> </button></div>'), ik = M('<div class="media-browse-controls"><!></div>'), rk = M('<div class="media-browse-controls media-extra-filters"><!> <label>Status<select aria-label="Filter by status"><option>Active</option><option>Archived</option></select></label></div>'), sk = M('<div class="media-mobile-selection"><span role="status"> </span><button type="button" class="media-outline-button">Actions ↓</button></div>'), ok = M('<div class="media-library-error" role="alert"><p> </p><button type="button" class="media-outline-button">Retry file details</button> <button type="button" class="media-text-button">Dismiss</button></div>'), ak = M('<p class="media-loading" role="status">Opening file details…</p>'), lk = M('<p class="media-browser-note"> </p>'), ck = M('<div class="media-library-error" role="alert"><p> </p><button type="button" class="media-outline-button">Retry loading media</button></div>'), dk = M('<div class="media-filter-summary"><span role="status"> </span><button type="button" class="media-text-button">Clear filters</button></div>'), uk = M("<p>Try another search or clear the filters to browse the library.</p>"), fk = M('<button type="button" class="media-outline-button">Upload files</button>'), hk = M('<button type="button" class="media-outline-button">Add video link</button>'), pk = M("<p> </p><div><!><!></div>", 1), mk = M('<div class="media-library-empty"><h4> </h4> <!></div>'), gk = M('<p class="media-loading" role="status">Loading media…</p>'), vk = M('<button type="button" class="media-outline-button">Load earlier files</button>'), bk = M('<button type="button" class="media-outline-button"> </button>'), yk = M('<div class="media-pagination"><!><span> </span><!></div>'), kk = M('<div class="media-library-panel"><aside aria-label="Browse media"><!> <span class="media-section-label">Library</span> <button type="button"> </button> <!> <button type="button">No collection</button> <span class="media-section-label">Collections</span> <!> <details class="media-collection-tools"><summary>New collection</summary> <div class="media-folder-create"><label>Collection name</label> <input type="text" maxlength="80" placeholder="For example, Brand assets"/> <button type="button" class="media-outline-button"> </button></div></details> <!> <!></aside> <section class="media-image-browser" tabindex="-1"><div class="media-browser-heading"><h3> </h3><label class="sr-only">Search media</label><input type="search" maxlength="200" placeholder="Search media"/></div> <!> <div class="media-results-toolbar"><!> <!> <div class="media-view-controls" role="group" aria-label="Media view"><button type="button" aria-label="Grid view">▦ <span>Grid</span></button><button type="button" aria-label="List view">☷ <span>List</span></button></div> <!></div> <!> <!> <!> <!> <!> <!> <!> <!> <!></section></div>'), wk = M('<div class="media-source-panel" role="tabpanel"><!></div>'), xk = M('<div class="media-inspector-paging" role="group" aria-label="Browse file details"><button type="button" class="media-outline-button" aria-label="Previous file">←</button> <span role="status"> </span> <button type="button" class="media-outline-button" aria-label="Next file">→</button></div>'), Sk = M('<div class="media-inspector-heading"><h3>File details</h3><button type="button" class="media-outline-button" aria-label="Close file details">×</button></div> <!>', 1), Ck = M('<img class="media-manager-preview" alt=""/>'), Mk = M("<figcaption> </figcaption>"), Ek = M('<div class="image-adjustment-preview writing-document svelte-1sngmk0"><figure class="content-image"><div><img/></div> <!></figure></div>'), Tk = M('<a class="media-outline-button">Download PDF ↗</a>'), Nk = M('<div class="media-document-preview"><span aria-hidden="true">PDF</span><strong> </strong><small> </small><!></div>'), Ok = M('<iframe allow="fullscreen; picture-in-picture" allowfullscreen="" referrerpolicy="strict-origin-when-cross-origin"></iframe>'), Ak = M('<button type="button" aria-label="Preview video"><span aria-hidden="true">▷</span>Preview video</button>'), Dk = M('<div class="media-video-preview"><!></div> <p class="microcopy"> </p>', 1), _k = M('<div class="media-selected-info"><strong> </strong><small> <!><!></small></div>'), Ik = M('<p class="media-selected-info"> </p>'), Rk = M(`<p class="media-placement-note">Choose several images. Set their order, captions, and alternative text in the
                                    gallery's next step.</p>`), Pk = M('<label>Caption<input maxlength="1000" placeholder="A little context, if it helps"/></label> <label>Display size<select><option>Full content width</option><option>Medium</option><option>Small</option></select></label> <label>When readers select this image <select><option>Open a larger view</option><option>Keep the image in place</option></select></label> <!> <p class="media-placement-note">These image settings apply to this placement only.</p>', 1), Bk = M('<p class="media-placement-note"> </p>'), zk = M('<label>Alternative text<input maxlength="500" placeholder="Describe what matters in the image"/></label><p class="microcopy">Leave empty for decoration.</p> <!>', 1), Lk = M('<label>Caption<input maxlength="1000" placeholder="A little context, if it helps"/></label>'), Fk = M('<label> <input maxlength="200"/></label> <!> <p class="media-placement-note"> </p>', 1), Vk = M("<div><dt>Added</dt><dd> </dd></div>"), jk = M('<dl class="media-file-details"><div><dt>Type</dt><dd> </dd></div><!></dl> <p class="media-placement-note">Placement text and presentation are set when you insert this item into content.</p>', 1), Wk = M("<option> </option>"), Uk = M('<details class="media-selected-folder"><summary>Organize in a collection</summary><label>Collection<select><option>No collection</option><!></select></label><button type="button" class="media-outline-button"> </button></details> <!>', 1), qk = M('<button type="button" class="media-text-button media-back-to-library">← Back to library</button> <!> <!> <!> <!> <!>', 1), Kk = M(`<div class="media-placement-empty"><span aria-hidden="true">▧</span><h3> </h3><p>Select an item to see its details and where it is used. Organize it into a collection
                                whenever you need.</p></div>`), Hk = M('<aside class="media-placement" tabindex="-1"><!></aside>'), Jk = M(`<div class="media-discard media-upload-discard svelte-1sngmk0" tabindex="-1" role="alertdialog" aria-modal="false"><strong> </strong><p>Saved files stay in your library. Any unfinished files will no longer be available to retry in this
                    batch.</p><div><button type="button" class="media-outline-button"> </button><button type="button" class="media-text-button">Keep current batch</button></div></div>`), Gk = M('<p class="media-archived-choice">This item is archived. Existing placements keep working. <button type="button" class="media-text-button">Restore to use</button></p>'), Yk = M('· <button type="button" class="media-text-button">Clear selection</button>', 1), Xk = M('<p class="media-selection-count" role="status"> <!></p>'), Qk = M('<p class="media-inline-error" role="alert"> </p>'), Zk = M('<p class="media-saved-notice" role="status"> </p>'), $k = M("<p>Media is shared with this site. Collections do not affect existing links.</p>"), e1 = M('<div class="image-dialog-actions"><button type="button" class="button button-secondary"> </button><button class="button button-primary" type="submit"> </button></div>'), t1 = M('<div class="media-library-footer"><div><!><!><!></div> <!></div>'), n1 = M('<form><!> <!> <div><div class="media-library-main"><!></div> <!></div> <!> <!></form>'), i1 = M('<div class="media-heading-actions"><button type="button" class="button button-secondary" data-media-tab="video">Add video link</button><button type="button" class="button" data-media-tab="upload">Add media</button></div>'), r1 = M('<div class="page-heading"><div><h1> </h1><p class="muted"> </p></div> <!></div> <section aria-label="Site media library"><!></section>', 1), s1 = M('<dialog class="image-dialog media-library-dialog"><!></dialog>');
function o1(n, e) {
  const t = Ds();
  Vi(e, !0);
  const i = (g) => {
    var w = n1(), W = C(w);
    {
      var te = (Ue) => {
        var Te = H0(), Ct = C(Te), ot = y(C(Ct)), Qe = _(ot, !0), He = y(Ct, 2);
        T(() => {
          O(Qe, c(oi) ? "Edit " + c(Fs) : c(rt) ? "Choose gallery images" : c(vn) ? m() === "Use featured image" ? "Choose a featured image" : "Choose an image" : c(fe) === "video" ? "Choose a video" : c(fe) === "document" ? "Choose a PDF" : "Choose an image"), D(He, "aria-label", c(Ut) ? "Stop upload and close media dialog" : "Close media dialog"), He.disabled = c(qt) || c(_t) || c(st);
        }), I("click", He, Xo), S(Ue, Te);
      };
      A(W, (Ue) => {
        d() || Ue(te);
      });
    }
    var Pe = y(W, 2);
    {
      var ct = (Ue) => {
        var Te = G0();
        ti(Te, 21, () => c(Jr), _i, (Ct, ot) => {
          var Qe = J0(), He = _(Qe, !0);
          T(() => {
            D(Qe, "id", t + "-media-tab-" + c(ot)), D(Qe, "data-media-tab", c(ot)), Qe.disabled = c($), D(Qe, "aria-selected", c(le) === c(ot)), D(Qe, "aria-controls", t + "-media-panel-" + c(ot)), D(Qe, "tabindex", c(le) === c(ot) ? 0 : -1), O(He, c(ot) === "library" ? "Library" : c(ot) === "upload" ? "Upload files" : "Video link");
          }), I("click", Qe, () => Hi(c(ot))), S(Ct, Qe);
        }), I("keydown", Te, sh), S(Ue, Te);
      };
      A(Pe, (Ue) => {
        (!d() || c(le) !== "library") && Ue(ct);
      });
    }
    var Bt = y(Pe, 2);
    let En;
    var li = C(Bt), Qo = C(li);
    {
      var Yr = (Ue) => {
        var Te = kk(), Ct = C(Te);
        let ot;
        var Qe = C(Ct);
        {
          var He = (V) => {
            var j = Y0(), ee = y(C(j)), ve = _(ee, !0);
            T(() => {
              D(j, "aria-expanded", c(gn)), O(ve, c(gn) ? "−" : "+");
            }), I("click", j, () => {
              v(gn, !c(gn));
            }), S(V, j);
          };
          A(Qe, (V) => {
            d() && V(He);
          });
        }
        var tt = y(Qe, 4);
        let Tn;
        var Pn = _(tt, !0), Tt = y(tt, 2);
        {
          var kr = (V) => {
            var j = ld();
            let ee;
            var ve = _(j, !0);
            T(() => {
              D(j, "aria-pressed", c(Se).kind === "page"), j.disabled = c($), ee = wn(j, 1, "", null, ee, { active: c(Se).kind === "page" }), O(ve, "Used in this " + c(oe));
            }), I("click", j, () => br({ kind: "page" })), S(V, j);
          };
          A(Tt, (V) => {
            var j;
            !d() && ((j = e.config.page) == null ? void 0 : j.version) > 0 && V(kr);
          });
        }
        var ci = y(Tt, 2);
        let wr;
        var nt = y(ci, 4);
        ti(nt, 17, () => c(tn), _i, (V, j) => {
          var ee = X0();
          let ve;
          var be = C(ee), we = _(be, !0), Nt = y(be), Mt = _(Nt, !0);
          T(() => {
            D(ee, "aria-pressed", c(Se).kind === "folder" && c(Se).id === c(j).id), ee.disabled = c($), ve = wn(ee, 1, "", null, ve, { active: c(Se).kind === "folder" && c(Se).id === c(j).id }), O(we, c(j).name), D(Nt, "title", c(St) === "archived" ? "Archived media in this collection" : "Active media in this collection"), O(Mt, c(St) === "archived" ? c(j).archivedCount ?? 0 : c(j).count ?? 0);
          }), I("click", ee, () => br({ kind: "folder", id: c(j).id })), S(V, ee);
        });
        var gt = y(nt, 2), zt = y(C(gt), 2), Ci = C(zt), Nn = y(Ci, 2), jn = y(Nn, 2), di = _(jn, !0), Xn = y(gt, 2);
        {
          var $o = (V) => {
            var j = Z0(), ee = ft(j), ve = y(C(ee), 2), be = C(ve), we = y(be, 2), Nt = y(we, 2), Mt = y(ee, 2);
            {
              var lt = (it) => {
                var yn = Q0(), Yi = y(C(yn), 2), ui = C(Yi), Xi = _(ui), Mi = y(ui, 2), Ei = _(Mi, !0);
                T(() => {
                  O(Xi, `Deletes “${c(ai).name ?? ""}”. ${c(Rf) === 1 ? "Its file stays in the library and keeps working." : "Its files stay in the library and keep working."}`), Mi.disabled = c($), O(Ei, c(qt) ? "Deleting…" : "Delete");
                }), I("click", Mi, Gf), S(it, yn);
              };
              A(Mt, (it) => {
                d() && typeof e.media.deleteFolder == "function" && it(lt);
              });
            }
            T((it) => {
              D(be, "for", t + "-media-rename-folder"), D(we, "id", t + "-media-rename-folder"), we.disabled = c($), Nt.disabled = it;
            }, [() => c($) || !c(E).trim() || c(E).trim() === c(ai).name]), I("keydown", we, (it) => {
              it.key === "Enter" && (it.preventDefault(), Us(!0));
            }), qn(we, () => c(E), (it) => v(E, it)), I("click", Nt, () => Us(!0)), S(V, j);
          };
          A(Xn, (V) => {
            c(ai) && V($o);
          });
        }
        var ea = y(Xn, 2);
        {
          var Ce = (V) => {
            var j = $0(), ee = ft(j), ve = _(ee, !0), be = y(ee);
            T(() => O(ve, c(Dt))), I("click", be, Yn), S(V, j);
          };
          A(ea, (V) => {
            c(Dt) && V(Ce);
          });
        }
        var _e = y(Ct, 2), Ze = C(_e), dt = C(Ze), ut = _(dt, !0), Ve = y(dt), ke = y(Ve), Be = y(Ze, 2);
        {
          var ue = (V) => {
            var j = ek();
            ti(j, 20, () => [["all", "All"], ["image", "Images"], ["video", "Videos"], ["document", "PDFs"]], _i, (ee, ve) => {
              var be = ld(), we = _(be, !0);
              T(() => {
                D(be, "aria-pressed", c(Re) === ve[0]), be.disabled = c($), O(we, ve[1]);
              }), I("click", be, () => ih(ve[0])), S(ee, be);
            }), S(V, j);
          };
          A(Be, (V) => {
            c(fe) === "all" && V(ue);
          });
        }
        var ye = y(Be, 2);
        {
          const V = (j) => {
            var ee = tk(), ve = ft(ee), be = y(C(ve)), we = C(be);
            we.value = we.__value = "all";
            var Nt = y(we);
            Nt.value = Nt.__value = "unused";
            var Mt = y(Nt);
            Mt.value = Mt.__value = "live";
            var lt;
            Zi(be);
            var it = y(ve, 2), yn = y(C(it)), Yi = C(yn);
            Yi.value = Yi.__value = "newest";
            var ui = y(Yi);
            ui.value = ui.__value = "oldest";
            var Xi = y(ui);
            Xi.value = Xi.__value = "name";
            var Mi = y(Xi);
            Mi.value = Mi.__value = "size";
            var Ei;
            Zi(yn), T(() => {
              be.disabled = c($), lt !== (lt = c(It)) && (be.value = (be.__value = lt) ?? "", ns(be, lt)), yn.disabled = c($), Ei !== (Ei = c(Fe)) && (yn.value = (yn.__value = Ei) ?? "", ns(yn, Ei));
            }), I("change", be, (es) => Jo("usage", es.currentTarget.value)), I("change", yn, (es) => Jo("sort", es.currentTarget.value)), S(j, ee);
          };
          var Oe = C(ye);
          {
            var at = (j) => {
              var ee = nk(), ve = C(ee), be = _(ve), we = y(ve, 2), Nt = _(we, !0);
              T(() => {
                D(ve, "aria-controls", t + "-filters"), D(ve, "aria-expanded", c(wi)), O(be, `Filters${c(St) === "archived" || c(It) !== "all" || c(Fe) !== "newest" ? " •" : ""}`), we.disabled = c($), D(we, "aria-pressed", c(bn)), O(Nt, c(bn) ? "Finish selection" : "Select files");
              }), I("click", ve, () => {
                v(wi, !c(wi));
              }), I("click", we, jf), S(j, ee);
            };
            A(Oe, (j) => {
              d() && j(at);
            });
          }
          var Ht = y(Oe, 2);
          {
            var on = (j) => {
              var ee = ik(), ve = C(ee);
              V(ve), S(j, ee);
            };
            A(Ht, (j) => {
              d() || j(on);
            });
          }
          var Lt = y(Ht, 2), Jt = C(Lt), Qn = y(Jt), Gi = y(Lt, 2);
          {
            var Wn = (j) => {
              var ee = rk(), ve = C(ee);
              V(ve);
              var be = y(ve, 2), we = y(C(be)), Nt = C(we);
              Nt.value = Nt.__value = "active";
              var Mt = y(Nt);
              Mt.value = Mt.__value = "archived";
              var lt;
              Zi(we), T(() => {
                D(ee, "id", t + "-filters"), D(ee, "hidden", !c(wi)), we.disabled = c($), lt !== (lt = c(St)) && (we.value = (we.__value = lt) ?? "", ns(we, lt));
              }), I("change", we, (it) => Jo("status", it.currentTarget.value)), S(j, ee);
            };
            A(Gi, (j) => {
              d() && j(Wn);
            });
          }
          T((j) => {
            D(Jt, "aria-pressed", c(Bs) === "grid"), D(Qn, "aria-pressed", c(Bs) === "list");
          }, [() => c($) || !c(Kt).trim()]), I("click", Jt, () => Nl("grid")), I("click", Qn, () => Nl("list"));
        }
        var xr = y(ye, 2);
        {
          var Xr = (V) => {
            var j = sk(), ee = C(j), ve = _(ee), be = y(ee);
            T(() => {
              O(ve, `${c(Rt).length ?? ""} selected`), D(be, "aria-controls", t + "-selected-files");
            }), I("click", be, Vf), S(V, j);
          };
          A(xr, (V) => {
            d() && c(bn) && V(Xr);
          });
        }
        var Qr = y(xr, 2);
        {
          var Sr = (V) => {
            var j = ok(), ee = C(j), ve = _(ee, !0), be = y(ee), we = y(be, 2);
            T(() => O(ve, c($e))), I("click", be, Ml), I("click", we, vr), S(V, j);
          }, Js = (V) => {
            var j = ak();
            S(V, j);
          };
          A(Qr, (V) => {
            c($e) ? V(Sr) : c(je) && V(Js, 1);
          });
        }
        var Zn = y(Qr, 2);
        {
          var Zr = (V) => {
            var j = lk(), ee = _(j);
            T(() => O(ee, `Media used in the saved draft or live version of this ${c(oe) ?? ""}. New
                                    placements appear here after saving.`)), S(V, j);
          };
          A(Zn, (V) => {
            c(Se).kind === "page" && V(Zr);
          });
        }
        var $r = y(Zn, 2);
        {
          var Cr = (V) => {
            var j = ck(), ee = C(j), ve = _(ee, !0), be = y(ee);
            T(() => O(ve, c(Et))), I("click", be, () => {
              var we;
              return bt(!0, c(rn), ((we = c(q)) == null ? void 0 : we.id) || c(je));
            }), S(V, j);
          };
          A($r, (V) => {
            c(Et) && V(Cr);
          });
        }
        var Gs = y($r, 2);
        {
          var Un = (V) => {
            var j = dk(), ee = C(j), ve = _(ee), be = y(ee);
            T((we) => O(ve, `${c(Cn) ?? ""}
                                        ${c(Cn) === 1 ? "result" : "results"}${we ?? ""}${c(St) === "archived" ? " · Archived" : ""}${c(It) === "unused" ? " · Unused" : c(It) === "live" ? " · Used in live content" : ""}`), [() => c(nn).trim() ? " for “" + c(nn).trim() + "”" : ""]), I("click", be, Lf), S(V, j);
          };
          A(Gs, (V) => {
            c(Uo) && !c(ie) && !c(Et) && V(Un);
          });
        }
        var Pl = y(Gs, 2);
        {
          var fh = (V) => {
            var j = mk(), ee = C(j), ve = _(ee, !0), be = y(ee, 2);
            {
              var we = (Mt) => {
                var lt = uk();
                S(Mt, lt);
              }, Nt = (Mt) => {
                var lt = pk(), it = ft(lt), yn = _(it, !0), Yi = y(it), ui = C(Yi);
                {
                  var Xi = (Qi) => {
                    var ts = fk();
                    I("click", ts, () => Hi("upload")), S(Qi, ts);
                  };
                  A(ui, (Qi) => {
                    c(fe) !== "video" && Qi(Xi);
                  });
                }
                var Mi = y(ui);
                {
                  var Ei = (Qi) => {
                    var ts = hk();
                    I("click", ts, () => Hi("video")), S(Qi, ts);
                  }, es = Q(() => ["all", "video"].includes(c(fe)));
                  A(Mi, (Qi) => {
                    c(es) && Qi(Ei);
                  });
                }
                T(() => O(yn, c(fe) === "video" ? "Add a YouTube or Vimeo link to get started." : "Upload a file to use it across your site.")), S(Mt, lt);
              };
              A(be, (Mt) => {
                c(Uo) ? Mt(we) : Mt(Nt, -1);
              });
            }
            T((Mt) => O(ve, Mt), [() => c(nn).trim() ? "No media matches your search." : c(St) === "archived" ? "No archived media here." : c(Se).kind === "page" ? "No media saved on this " + c(oe) + " yet." : c(Uo) ? "No matching media." : "Your library is empty."]), S(V, j);
          };
          A(Pl, (V) => {
            !c(ie) && !c(Et) && !c(mt).length && V(fh);
          });
        }
        var Bl = y(Pl, 2);
        {
          let V = Q(() => d() && c(bn));
          x0(Bl, { get items() {
            return c(mt);
          }, get view() {
            return c(Bs);
          }, get standalone() {
            return d();
          }, get bulk() {
            return c(V);
          }, get busy() {
            return c($);
          }, get excludedIds() {
            return p();
          }, get multiple() {
            return c(rt);
          }, isSelected: Of, onchoose: (j, ee) => js(j, !1, d() && ee.detail === 0) });
        }
        var zl = y(Bl, 2);
        {
          var hh = (V) => {
            var j = gk();
            S(V, j);
          };
          A(zl, (V) => {
            c(ie) && V(hh);
          });
        }
        var ph = y(zl, 2);
        {
          var mh = (V) => {
            var j = yk(), ee = C(j);
            {
              var ve = (lt) => {
                var it = vk();
                T(() => it.disabled = c(ie) || c($)), I("click", it, El), S(lt, it);
              };
              A(ee, (lt) => {
                c(qo) && lt(ve);
              });
            }
            var be = y(ee), we = _(be), Nt = y(be);
            {
              var Mt = (lt) => {
                var it = bk(), yn = _(it, !0);
                T(() => {
                  it.disabled = c(ie) || c($), O(yn, c(ie) ? "Loading…" : "Load more");
                }), I("click", it, () => bt(!1)), S(lt, it);
              };
              A(Nt, (lt) => {
                c(Ko) && lt(Mt);
              });
            }
            T(() => O(we, `${(c(rn) > 0 ? c(rn) + 1 + "–" + c(Xe) : c(mt).length) ?? ""} of ${c(Cn) ?? ""}
                                        items`)), S(V, j);
          };
          A(ph, (V) => {
            c(mt).length && V(mh);
          });
        }
        Yt(_e, (V) => v(L, V), () => c(L)), T((V) => {
          D(Te, "id", t + "-media-panel-library"), D(Te, "role", d() ? "region" : "tabpanel"), D(Te, "aria-label", d() ? "Browse files" : void 0), D(Te, "aria-labelledby", d() ? void 0 : t + "-media-tab-library"), ot = wn(Ct, 1, "media-folder-sidebar", null, ot, { collapsed: d() && !c(gn) }), D(tt, "aria-pressed", c(Se).kind === "all"), tt.disabled = c($), Tn = wn(tt, 1, "", null, Tn, { active: c(Se).kind === "all" }), O(Pn, c(wl)), D(ci, "aria-pressed", c(Se).kind === "unfiled"), ci.disabled = c($), wr = wn(ci, 1, "", null, wr, { active: c(Se).kind === "unfiled" }), D(Ci, "for", t + "-media-new-folder"), D(Nn, "id", t + "-media-new-folder"), Nn.disabled = c($), jn.disabled = V, O(di, c(qt) ? "Saving…" : "Create collection"), D(_e, "aria-label", c(xl)), O(ut, c(xl)), D(Ve, "for", t + "-media-image-search"), D(ke, "id", t + "-media-image-search"), ks(ke, c(nn));
        }, [() => c($) || !c(Kt).trim()]), I("click", tt, () => br({ kind: "all" })), I("click", ci, () => br({ kind: "unfiled" })), I("keydown", Nn, (V) => {
          V.key === "Enter" && (V.preventDefault(), Us());
        }), qn(Nn, () => c(Kt), (V) => v(Kt, V)), I("click", jn, () => Us()), I("input", ke, Ff), I("keydown", ke, (V) => {
          V.key === "Enter" && (V.preventDefault(), bt(!0));
        }), S(Ue, Te);
      }, qs = (Ue) => {
        var Te = wk(), Ct = C(Te);
        {
          var ot = (He) => {
            {
              let tt = Q(() => {
                var Tt;
                return ((Tt = c(ai)) == null ? void 0 : Tt.name) || "";
              }), Tn = Q(() => d() ? [] : c(rt) ? c(me).map((Tt) => Tt.id) : c(q) ? [c(q).id] : []), Pn = Q(() => c(rt) ? null : _l);
              Yt(Ky(He, { get kind() {
                return c(fe);
              }, get busy() {
                return c($);
              }, get checkingSession() {
                return c(he);
              }, get collectionName() {
                return c(tt);
              }, get items() {
                return c(Ae);
              }, get selectedIds() {
                return c(Tn);
              }, onfiles: $f, onstop: Yo, onretry: eh, onclear: th, onview: _l, get onreview() {
                return c(Pn);
              }, get continueLabel() {
                return c(Ur);
              } }), (Tt) => v(xe, Tt, !0), () => c(xe));
            }
          }, Qe = (He) => {
            Yt(h0(He, { get busy() {
              return c($);
            }, onsave: nh, get url() {
              return c(en);
            }, set url(tt) {
              v(en, tt, !0);
            }, get name() {
              return c(pe);
            }, set name(tt) {
              v(pe, tt, !0);
            } }), (tt) => v(ce, tt, !0), () => c(ce));
          };
          A(Ct, (He) => {
            c(le) === "upload" ? He(ot) : He(Qe, -1);
          });
        }
        T(() => {
          D(Te, "id", t + "-media-panel-" + c(le)), D(Te, "aria-labelledby", t + "-media-tab-" + c(le));
        }), S(Ue, Te);
      };
      A(Qo, (Ue) => {
        c(le) === "library" ? Ue(Yr) : Ue(qs, -1);
      });
    }
    var Zo = y(li, 2);
    {
      var Ji = (Ue) => {
        {
          let Te = Q(() => t + "-selected-files"), Ct = Q(() => c(St) === "archived"), ot = Q(() => !!z());
          r0(Ue, { get id() {
            return c(Te);
          }, get selected() {
            return c(Rt);
          }, get visibleCount() {
            return c(mt).length;
          }, limit: gr, get folders() {
            return c(tn);
          }, get busy() {
            return c($);
          }, get conflict() {
            return c(Kr);
          }, get error() {
            return c(Ki);
          }, get archived() {
            return c(Ct);
          }, get galleryAvailable() {
            return c(ot);
          }, get canCreateGallery() {
            return c(yl);
          }, onback: Tl, onselectvisible: Uf, onclear: Vn, onbatch: qf, oncreategallery: Hf, onreload: Kf, get panel() {
            return c(se);
          }, set panel(Qe) {
            v(se, Qe, !0);
          }, get folder() {
            return c(zs);
          }, set folder(Qe) {
            v(zs, Qe, !0);
          } });
        }
      }, Ks = (Ue) => {
        var Te = Hk(), Ct = C(Te);
        {
          var ot = (He) => {
            var tt = qk(), Tn = ft(tt), Pn = y(Tn, 2);
            {
              var Tt = (Ce) => {
                var _e = Sk(), Ze = ft(_e), dt = y(C(Ze)), ut = y(Ze, 2);
                {
                  var Ve = (ke) => {
                    var Be = xk(), ue = C(Be), ye = y(ue, 2), Oe = _(ye), at = y(ye, 2);
                    T(() => {
                      ue.disabled = c($) || c(ie) || c(Fn) === 0 && !c(qo), O(Oe, `${c(rn) + c(Fn) + 1} of ${c(Cn) ?? ""}`), at.disabled = c($) || c(ie) || !c(Pf);
                    }), I("click", ue, () => Cl(-1)), I("click", at, () => Cl(1)), S(ke, Be);
                  };
                  A(ut, (ke) => {
                    c(Fn) >= 0 && c(Cn) > 1 && ke(Ve);
                  });
                }
                T(() => dt.disabled = c($)), I("click", dt, zf), S(Ce, _e);
              };
              A(Pn, (Ce) => {
                d() && Ce(Tt);
              });
            }
            var kr = y(Pn, 2);
            {
              var ci = (Ce) => {
                var _e = Ys(), Ze = ft(_e);
                {
                  var dt = (Ve) => {
                    var ke = Ck();
                    T(() => {
                      var Be;
                      return D(ke, "src", d() ? ((Be = c(q)) == null ? void 0 : Be.previewSrc) || c(K) : c(K));
                    }), $i("load", ke, kl), S(Ve, ke);
                  }, ut = (Ve) => {
                    var ke = Ek();
                    let Be;
                    var ue = C(ke), ye = C(ue);
                    let Oe;
                    var at = _(ye), Ht = y(ye, 2);
                    {
                      var on = (Lt) => {
                        var Jt = Mk(), Qn = _(Jt, !0);
                        T(() => O(Qn, c(G))), S(Lt, Jt);
                      };
                      A(Ht, (Lt) => {
                        c(G) && Lt(on);
                      });
                    }
                    T(() => {
                      Be = ta(ke, "", Be, { "--preview-max-width": c(Ln) ? 180 * c(Df) + "px" : "100%" }), D(ue, "data-size", c(We)), D(ue, "data-rotation", c(Ye).rotation || void 0), D(ue, "data-flip-x", c(Ye).flipX ? "true" : void 0), D(ue, "data-flip-y", c(Ye).flipY ? "true" : void 0), D(ue, "data-image-align", c(Ye).imageAlign === "center" ? void 0 : c(Ye).imageAlign), ta(ue, c(Ye).width === null ? void 0 : "--image-width:" + c(Ye).width + "%"), Oe = wn(ye, 1, "image-frame", null, Oe, { "has-dimensions": c(Ln) }), ta(ye, c(Ln) ? "--image-aspect:" + c(Wt) + " / " + c(dn) + ";--image-ratio:" + c(Wt) / c(dn) : void 0), D(at, "src", c(K)), D(at, "alt", c(Sn));
                    }), $i("load", at, kl), S(Ve, ke);
                  };
                  A(Ze, (Ve) => {
                    d() || c(vn) ? Ve(dt) : Ve(ut, -1);
                  });
                }
                S(Ce, _e);
              }, wr = (Ce) => {
                var _e = Nk(), Ze = y(C(_e)), dt = _(Ze, !0), ut = y(Ze), Ve = _(ut, !0), ke = y(ut);
                {
                  var Be = (ue) => {
                    var ye = Tk();
                    T(() => {
                      D(ye, "href", c(K)), D(ye, "download", c(ze) || !0);
                    }), S(ue, ye);
                  };
                  A(ke, (ue) => {
                    (!d() || typeof e.media.updateItem != "function") && ue(Be);
                  });
                }
                T((ue) => {
                  O(dt, c(ge) || c(ze)), O(Ve, ue);
                }, [() => ho(c(wt))]), S(Ce, _e);
              }, nt = (Ce) => {
                var _e = Dk(), Ze = ft(_e), dt = C(Ze);
                {
                  var ut = (ue) => {
                    var ye = Ok();
                    T(() => {
                      D(ye, "src", c(q).embedUrl), D(ye, "title", c(ge) || "Video preview");
                    }), S(ue, ye);
                  }, Ve = (ue) => {
                    var ye = Ak();
                    T(() => {
                      var Oe;
                      return ye.disabled = c($) || !((Oe = c(q)) != null && Oe.embedUrl);
                    }), I("click", ye, () => {
                      v(Ie, !0);
                    }), S(ue, ye);
                  };
                  A(dt, (ue) => {
                    var ye;
                    c(Ie) && ((ye = c(q)) != null && ye.embedUrl) ? ue(ut) : ue(Ve, -1);
                  });
                }
                var ke = y(Ze, 2), Be = _(ke);
                T(() => {
                  var ue;
                  return O(Be, `${((ue = c(q)) == null ? void 0 : ue.provider) === "vimeo" ? "Vimeo" : "YouTube"} video. The player loads only when
                                you preview it.`);
                }), S(Ce, _e);
              };
              A(kr, (Ce) => {
                c(Pt) === "image" ? Ce(ci) : c(Pt) === "document" ? Ce(wr, 1) : c(Pt) === "video" && Ce(nt, 2);
              });
            }
            var gt = y(kr, 2);
            {
              var zt = (Ce) => {
                var _e = _k(), Ze = C(_e), dt = _(Ze, !0), ut = y(Ze), Ve = C(ut), ke = y(Ve);
                {
                  var Be = (Oe) => {
                    var at = fo();
                    T(() => O(at, `· ${c(q).width ?? ""} × ${c(q).height ?? ""}`)), S(Oe, at);
                  };
                  A(ke, (Oe) => {
                    c(Pt) === "image" && Oe(Be);
                  });
                }
                var ue = y(ke);
                {
                  var ye = (Oe) => {
                    var at = fo();
                    T((Ht) => O(at, `· ${Ht ?? ""}`), [() => ho(c(q).bytes)]), S(Oe, at);
                  };
                  A(ue, (Oe) => {
                    c(Pt) !== "video" && Oe(ye);
                  });
                }
                T((Oe) => {
                  O(dt, c(q).name), O(Ve, Oe);
                }, [() => po(c(q))]), S(Ce, _e);
              }, Ci = (Ce) => {
                var _e = Ik(), Ze = _(_e);
                T(() => O(Ze, `Current ${c(oe) ?? ""} ${c(Fs) ?? ""}`)), S(Ce, _e);
              };
              A(gt, (Ce) => {
                c(q) ? Ce(zt) : Ce(Ci, -1);
              });
            }
            var Nn = y(gt, 2);
            {
              var jn = (Ce) => {
                var _e = Ys(), Ze = ft(_e);
                {
                  var dt = (ke) => {
                    var Be = Rk();
                    S(ke, Be);
                  }, ut = (ke) => {
                    var Be = zk(), ue = ft(Be), ye = y(C(ue)), Oe = y(ue, 3);
                    {
                      var at = (on) => {
                        var Lt = Pk(), Jt = ft(Lt), Qn = y(C(Jt)), Gi = y(Jt, 2), Wn = y(C(Gi)), xr = C(Wn);
                        xr.value = xr.__value = "full";
                        var Xr = y(xr);
                        Xr.value = Xr.__value = "medium";
                        var Qr = y(Xr);
                        Qr.value = Qr.__value = "small";
                        var Sr;
                        Zi(Wn);
                        var Js = y(Gi, 2), Zn = y(C(Js)), Zr = C(Zn);
                        Zr.value = Zr.__value = "enlarge";
                        var $r = y(Zr);
                        $r.value = $r.__value = "inline";
                        var Cr;
                        Zi(Zn);
                        var Gs = y(Js, 2);
                        U0(Gs, { get disabled() {
                          return c($);
                        }, get canRotate() {
                          return c(Ln);
                        }, get value() {
                          return c(Ye);
                        }, set value(Un) {
                          v(Ye, Un);
                        }, get size() {
                          return c(We);
                        }, set size(Un) {
                          v(We, Un, !0);
                        } }), T(() => {
                          Qn.disabled = c($), Wn.disabled = c($), Sr !== (Sr = c(We)) && (Wn.value = (Wn.__value = Sr) ?? "", ns(Wn, Sr)), Zn.disabled = c($), Cr !== (Cr = c(vt) ? "enlarge" : "inline") && (Zn.value = Zn.__value = Cr, ns(Zn, Cr));
                        }), qn(Qn, () => c(G), (Un) => v(G, Un)), I("change", Wn, (Un) => {
                          v(We, Un.currentTarget.value, !0), v(Ye, { ...c(Ye), width: null });
                        }), I("change", Zn, (Un) => v(vt, Un.currentTarget.value === "enlarge")), S(on, Lt);
                      }, Ht = (on) => {
                        var Lt = Bk(), Jt = _(Lt, !0);
                        T(() => O(Jt, m() === "Use featured image" ? "Used as this post’s header and card thumbnail. The library original stays unchanged." : "The image is reused without changing its other placements.")), S(on, Lt);
                      };
                      A(Oe, (on) => {
                        c(vn) ? on(Ht, -1) : on(at);
                      });
                    }
                    T(() => ye.disabled = c($)), qn(ye, () => c(Sn), (on) => v(Sn, on)), S(ke, Be);
                  }, Ve = (ke) => {
                    var Be = Fk(), ue = ft(Be), ye = C(ue), Oe = y(ye), at = y(ue, 2);
                    {
                      var Ht = (Jt) => {
                        var Qn = Lk(), Gi = y(C(Qn));
                        T(() => Gi.disabled = c($)), qn(Gi, () => c(G), (Wn) => v(G, Wn)), S(Jt, Qn);
                      };
                      A(at, (Jt) => {
                        c(Pt) === "video" && Jt(Ht);
                      });
                    }
                    var on = y(at, 2), Lt = _(on, !0);
                    T(() => {
                      O(ye, c(Pt) === "document" ? "Link text" : "Video title"), Oe.disabled = c($), D(Oe, "placeholder", c(ze)), O(Lt, c(Pt) === "document" ? "Readers get a clear download card with the document name and size." : "The video is embedded responsively. Title and caption apply to this placement.");
                    }), qn(Oe, () => c(ge), (Jt) => v(ge, Jt)), S(ke, Be);
                  };
                  A(Ze, (ke) => {
                    c(Pt) === "image" && c(rt) ? ke(dt) : c(Pt) === "image" ? ke(ut, 1) : ke(Ve, -1);
                  });
                }
                S(Ce, _e);
              }, di = (Ce) => {
                var _e = Ys(), Ze = ft(_e);
                xh(Ze, () => c(q).id + ":" + c(q).version, (dt) => {
                  {
                    let ut = Q(() => d() ? Jf : null);
                    Yt(F0(dt, { get item() {
                      return c(q);
                    }, get media() {
                      return e.media;
                    }, onupdated: Ol, get ondeleted() {
                      return c(ut);
                    }, onreload: Yf, ondirtychange: (Ve) => {
                      v(In, Ve, !0);
                    }, onbusychange: If }), (Ve) => v(Rn, Ve, !0), () => c(Rn));
                  }
                }), S(Ce, _e);
              }, Xn = (Ce) => {
                var _e = jk(), Ze = ft(_e), dt = C(Ze), ut = y(C(dt)), Ve = _(ut, !0), ke = y(dt);
                {
                  var Be = (ue) => {
                    var ye = Vk(), Oe = y(C(ye)), at = _(Oe, !0);
                    T((Ht) => O(at, Ht), [() => new Intl.DateTimeFormat(void 0, { dateStyle: "medium" }).format(new Date(c(q).createdAt))]), S(ue, ye);
                  };
                  A(ke, (ue) => {
                    c(q).createdAt && ue(Be);
                  });
                }
                T((ue) => O(Ve, ue), [() => c(Pt) === "video" ? po(c(q)) : c(q).mimeType]), S(Ce, _e);
              };
              A(Nn, (Ce) => {
                d() ? c(q) && typeof e.media.updateItem == "function" ? Ce(di, 1) : c(q) && Ce(Xn, 2) : Ce(jn);
              });
            }
            var $o = y(Nn, 2);
            {
              var ea = (Ce) => {
                var _e = Uk(), Ze = ft(_e), dt = y(C(Ze)), ut = y(C(dt)), Ve = C(ut);
                Ve.value = Ve.__value = "";
                var ke = y(Ve);
                ti(ke, 17, () => c(tn), _i, (Oe, at) => {
                  var Ht = Wk(), on = _(Ht, !0), Lt = {};
                  T(() => {
                    O(on, c(at).name), Lt !== (Lt = c(at).id) && (Ht.value = (Ht.__value = Lt) ?? "");
                  }), S(Oe, Ht);
                }), Zi(ut);
                var Be = y(dt), ue = _(Be, !0), ye = y(Ze, 2);
                {
                  let Oe = Q(() => d() ? Bf : null);
                  u0(ye, { get usages() {
                    return c(q).usages;
                  }, get editUrl() {
                    return c(Oe);
                  } });
                }
                T(() => {
                  ut.disabled = c($) || c(In) || c(q).archived, Be.disabled = c($) || c(In) || c(q).archived || c(xt) === (c(q).folderId || ""), O(ue, c(_t) ? "Saving…" : "Update collection");
                }), cd(ut, () => c(xt), (Oe) => v(xt, Oe)), I("click", Be, Zf), S(Ce, _e);
              };
              A($o, (Ce) => {
                c(q) && Ce(ea);
              });
            }
            I("click", Tn, Tl), S(He, tt);
          }, Qe = (He) => {
            var tt = Kk(), Tn = y(C(tt)), Pn = _(Tn, !0);
            T(() => O(Pn, d() ? "Media details" : "Choose your " + (c(fe) === "document" ? "PDF" : c(fe) === "video" ? "video" : "image"))), S(He, tt);
          };
          A(Ct, (He) => {
            c(K) ? He(ot) : He(Qe, -1);
          });
        }
        Yt(Te, (He) => v(Z, He), () => c(Z)), T(() => D(Te, "aria-label", d() ? "Media details" : c(Pt) === "image" ? "Image placement" : "Media placement")), S(Ue, Te);
      };
      A(Zo, (Ue) => {
        c(le) === "library" && d() && c(bn) ? Ue(Ji) : c(le) === "library" && (!d() || c(K)) && Ue(Ks, 1);
      });
    }
    var yr = y(Bt, 2);
    {
      var Hs = (Ue) => {
        var Te = Jk(), Ct = C(Te), ot = _(Ct, !0), Qe = y(Ct), He = y(Qe), tt = C(He), Tn = _(tt, !0), Pn = y(tt);
        Yt(Te, (Tt) => v(pt, Tt), () => c(pt)), T(() => {
          D(Te, "aria-describedby", t + "-upload-discard-description"), D(Te, "aria-label", c(Ne).title), O(ot, c(Ne).title), D(Qe, "id", t + "-upload-discard-description"), O(Tn, c(Ne).label);
        }), I("keydown", Te, (Tt) => {
          Tt.key === "Escape" && (Tt.preventDefault(), Tt.stopPropagation(), Go());
        }), I("click", tt, Qf), I("click", Pn, Go), S(Ue, Te);
      };
      A(yr, (Ue) => {
        c(Ne) && Ue(Hs);
      });
    }
    var dh = y(yr, 2);
    {
      var uh = (Ue) => {
        var Te = t1(), Ct = C(Te), ot = C(Ct);
        {
          var Qe = (nt) => {
            var gt = Gk(), zt = y(C(gt));
            T(() => zt.disabled = c($)), I("click", zt, Xf), S(nt, gt);
          };
          A(ot, (nt) => {
            c(xi) && nt(Qe);
          });
        }
        var He = y(ot);
        {
          var tt = (nt) => {
            var gt = Xk(), zt = C(gt), Ci = y(zt);
            {
              var Nn = (jn) => {
                var di = Yk(), Xn = y(ft(di));
                T(() => Xn.disabled = c($)), I("click", Xn, () => {
                  v(me, []);
                }), S(jn, di);
              };
              A(Ci, (jn) => {
                c(me).length && jn(Nn);
              });
            }
            T(() => O(zt, `${c(me).length ?? ""} of ${c(Mn) ?? ""} images selected`)), S(nt, gt);
          };
          A(He, (nt) => {
            c(rt) && nt(tt);
          });
        }
        var Tn = y(He);
        {
          var Pn = (nt) => {
            var gt = Qk(), zt = _(gt, !0);
            T(() => O(zt, c(Ee))), S(nt, gt);
          }, Tt = (nt) => {
            var gt = Zk(), zt = _(gt, !0);
            T(() => O(zt, c(F))), S(nt, gt);
          }, kr = (nt) => {
            var gt = $k();
            S(nt, gt);
          };
          A(Tn, (nt) => {
            c(Ee) ? nt(Pn) : c(F) ? nt(Tt, 1) : nt(kr, -1);
          });
        }
        var ci = y(Ct, 2);
        {
          var wr = (nt) => {
            var gt = e1(), zt = C(gt), Ci = _(zt, !0), Nn = y(zt), jn = _(Nn, !0);
            T(() => {
              var di, Xn;
              zt.disabled = c(qt) || c(_t) || c(st), O(Ci, c(Ut) ? "Stop and close" : "Cancel"), Nn.disabled = c($) || !c(rt) && c(le) !== "library" || (c(rt) ? !c(me).length : !c(K)) || ((di = c(q)) == null ? void 0 : di.archived) && !c(oi) && ((Xn = b()) == null ? void 0 : Xn.src) !== c(K), O(jn, c(rt) ? "Add " + c(me).length + " " + (c(me).length === 1 ? "image" : "images") : c(vn) ? m() : c(oi) ? "Save " + c(Fs) + " details" : "Insert " + c(Fs));
            }), I("click", zt, Xo), S(nt, gt);
          };
          A(ci, (nt) => {
            d() || nt(wr);
          });
        }
        S(Ue, Te);
      };
      A(dh, (Ue) => {
        (!d() || c(Ee) || c(F)) && Ue(uh);
      });
    }
    T(() => {
      D(w, "aria-busy", c($)), En = wn(Bt, 1, "media-library-body", null, En, { "without-placement": c(le) !== "library" || d() && !c(K) && !c(bn) });
    }), $i("submit", w, rh), S(g, w);
  };
  let r = ae(e, "editor", 3, null), s = ae(e, "index", 3, null), o = ae(e, "position", 3, null), a = ae(e, "range", 3, null), l = ae(e, "onclose", 3, () => {
  }), d = ae(e, "standalone", 3, !1), u = ae(e, "onSelectImage", 3, null), f = ae(e, "onSelectImages", 3, null), h = ae(e, "maxSelection", 3, 20), p = ae(e, "excludedIds", 19, () => []), m = ae(e, "selectionLabel", 3, "Use featured image"), b = ae(e, "initialImage", 3, null), k = ae(e, "kind", 3, "image"), x = ae(e, "initialSource", 3, ""), z = ae(e, "onCreateGallery", 3, null), B = ae(e, "initialLocation", 3, null), R = ae(e, "onlocationchange", 3, null), J = ae(e, "oninspectorbusychange", 3, null);
  const oe = Q(() => e.config.mediaContentLabel || (e.config.mediaContentType === "post" ? "post" : "page"));
  let H = P(void 0), L = P(void 0), Z = P(void 0), se = P(void 0);
  const Y = ls(() => B());
  let le = P(kn((Y == null ? void 0 : Y.tab) || "library")), je = P(kn((Y == null ? void 0 : Y.tab) === "library" ? Y.asset : null)), $e = P("");
  const fe = Q(() => d() ? "all" : typeof u() == "function" || typeof f() == "function" ? "image" : k() === "file" ? "document" : k());
  let Re = P(kn(ls(() => d() ? (Y == null ? void 0 : Y.kind) || "all" : typeof u() == "function" || typeof f() == "function" ? "image" : k() === "file" ? "document" : k()))), K = P(""), ge = P(""), ze = P(""), wt = P(0), $t = P(""), en = P(""), pe = P(""), Ie = P(!1), ce = P(void 0), he = P(!1), xe = P(void 0), pt = P(void 0), Ne = P(null), Ae = P([]), Ge = 0;
  const mn = Q(() => c(Ae).some((g) => ["queued", "uploading", "stopped"].includes(g.status) || g.status === "failed" && g.retryable)), Ur = Q(() => d() ? "View uploaded files" : c(rt) ? "Review selected images" : "Continue to " + (c(fe) === "document" ? "PDF" : "image") + " details");
  let Sn = P(""), G = P(""), We = P("full"), vt = P(!0), Ye = P({ width: null, rotation: 0, flipX: !1, flipY: !1, imageAlign: "center" }), Wt = P(null), dn = P(null), q = P(null), tn = P([]), gn = P(!1), wi = P(kn(!!Y && (Y.status === "archived" || Y.usage !== "all" || Y.sort !== "newest"))), mt = P([]), Se = P((Y == null ? void 0 : Y.filter) || { kind: "all" }), nn = P(kn((Y == null ? void 0 : Y.search) || "")), Cn = P(0), rn = P(kn((Y == null ? void 0 : Y.offset) || 0)), Xe = P(0), ie = P(!1), Et = P(""), Dt = P(""), Ee = P(""), Ut = P(!1), qt = P(!1), _t = P(!1), st = P(!1), xt = P(""), Kt = P(""), E = P(""), F = P(""), Le, De, Ke = !1;
  const et = new na(), sn = new na(), un = new na(), rt = Q(() => typeof f() == "function"), vn = Q(() => typeof u() == "function" || c(rt)), Mn = Q(() => Math.max(1, Math.min(20, Number.isInteger(h()) ? h() : 20)));
  let me = P([]), Fe = P(kn((Y == null ? void 0 : Y.sort) || "newest")), It = P(kn((Y == null ? void 0 : Y.usage) || "all")), St = P(kn((Y == null ? void 0 : Y.status) || "active"));
  const vl = "cms89.media.view";
  function Nf() {
    try {
      return localStorage.getItem(vl) === "list" ? "list" : "grid";
    } catch {
      return "grid";
    }
  }
  let Bs = P(kn(ls(Nf))), bn = P(!1), Rt = P([]), zs = P("__choose__"), qr = P(!1), Ki = P(""), Kr = P(!1), In = P(!1), Rn = P(void 0), bl = P(!1), xi = P(null);
  const gr = 60, yl = Q(() => !!z() && c(Rt).length > 0 && c(Rt).length <= 20 && c(Rt).every((g) => ei(g) === "image" && !g.archived)), Of = (g) => d() && c(bn) ? c(Rt).some((w) => w.id === g.id) : c(rt) ? c(me).some((w) => w.id === g.id) : c(K) === g.src, oi = Q(() => !d() && !c(vn) && (o() !== null || s() !== null)), Hr = ls(() => {
    var g, w;
    return o() !== null ? (g = r()) == null ? void 0 : g.state.doc.nodeAt(o()) : s() !== null ? (w = r()) == null ? void 0 : w.state.doc.maybeChild(s()) : null;
  }), Af = () => o() !== null ? r().state.doc.nodeAt(o()) === Hr : r().state.doc.maybeChild(s()) === Hr, Ln = Q(() => Number.isInteger(c(Wt)) && c(Wt) > 0 && Number.isInteger(c(dn)) && c(dn) > 0 && c(Wt) * c(dn) <= 2e7), Df = Q(() => c(Ln) ? [90, 270].includes(c(Ye).rotation) ? c(dn) / c(Wt) : c(Wt) / c(dn) : 1);
  function Ls(g, w, W = !1) {
    c(Ln) && !W || !Number.isInteger(g) || !Number.isInteger(w) || g < 1 || w < 1 || g * w > 2e7 || (v(Wt, g, !0), v(dn, w, !0));
  }
  function kl(g) {
    const w = g.currentTarget;
    w.currentSrc && w.currentSrc !== new URL(c(K), window.location.href).href || Ls(w.naturalWidth, w.naturalHeight, !0);
  }
  function _f(g) {
    v(Ye, { width: Number.isInteger(g.width) && g.width >= 10 && g.width <= 100 ? g.width : null, rotation: [0, 90, 180, 270].includes(g.rotation) ? g.rotation : 0, flipX: g.flipX === !0, flipY: g.flipY === !0, imageAlign: ["left", "center", "right"].includes(g.imageAlign) ? g.imageAlign : "center" }), Ls(g.naturalWidth, g.naturalHeight);
  }
  const $ = Q(() => c(Ut) || c(he) || c(qt) || c(_t) || c(st) || c(qr) || c(bl));
  function If(g) {
    var w;
    v(bl, g, !0), (w = J()) == null || w(g);
  }
  const ai = Q(() => c(Se).kind === "folder" ? c(tn).find((g) => g.id === c(Se).id) : null), Rf = Q(() => {
    var g, w;
    return (((g = c(ai)) == null ? void 0 : g.count) ?? 0) + (((w = c(ai)) == null ? void 0 : w.archivedCount) ?? 0);
  }), wl = Q(() => c(fe) === "image" ? "All images" : c(fe) === "document" ? "All PDFs" : c(fe) === "video" ? "All videos" : "All media"), xl = Q(() => {
    var g;
    return c(Se).kind === "page" ? "Used in this " + c(oe) : c(Se).kind === "unfiled" ? "No collection" : ((g = c(ai)) == null ? void 0 : g.name) || c(wl);
  }), Pt = Q(() => c(q) ? ei(c(q)) : c(fe)), Jr = Q(() => ["library", ...c(fe) !== "video" ? ["upload"] : [], ...["all", "video"].includes(c(fe)) ? ["video"] : []]), Fs = Q(() => c(Pt) === "video" ? "video" : c(Pt) === "document" ? "PDF" : "image"), Uo = Q(() => !!c(nn).trim() || c(Se).kind !== "all" || c(Re) !== c(fe) || c(It) !== "all" || c(St) !== "active"), Fn = Q(() => d() && c(q) ? c(mt).findIndex((g) => g.id === c(q).id) : -1), Vs = Q(() => c(rn) + Math.floor(Math.max(0, c(Fn)) / Xs) * Xs), Sl = Q(() => {
    var g;
    return { tab: c(le), asset: c(bn) ? null : ((g = c(q)) == null ? void 0 : g.id) || c(je), search: c(nn), filter: c(Se), kind: c(Re), status: c(St), usage: c(It), sort: c(Fe), offset: c(Vs) };
  }), qo = Q(() => c(rn) > 0 && c(rn) - Xs <= ps), Ko = Q(() => c(Xe) < c(Cn) && c(Xe) <= ps), Pf = Q(() => c(Fn) >= 0 && (c(Fn) + 1 < c(mt).length || c(Ko)));
  hs(() => {
    var g;
    (g = R()) == null || g(c(Sl));
  });
  function Bf(g) {
    const w = { site: e.config.siteSettingsUrl, page: e.config.pageEditUrl, post: e.config.postEditUrl, gallery: e.config.galleryEditUrl, pattern: e.config.patternEditUrl, theme: e.config.themeAreasUrl }[g.type];
    if (typeof w != "string") return null;
    const W = kh(w, g.id);
    return ["page", "post"].includes(g.type) ? K0(W, c(Sl)) : W;
  }
  async function Cl(g) {
    var te, Pe;
    const w = (te = c(q)) == null ? void 0 : te.id;
    if (c($) || c(ie) || !w || c(Fn) < 0 || (g === 1 && c(Fn) + 1 === c(mt).length && c(Ko) && await bt(!1), g === -1 && c(Fn) === 0 && c(qo) && await El(), ((Pe = c(q)) == null ? void 0 : Pe.id) !== w || c(Fn) < 0 || c(Et))) return;
    const W = c(mt)[c(Fn) + g];
    W && js(W, !1, !0);
  }
  async function Ml() {
    v($e, "");
    try {
      const g = await sn.run((te) => e.media.item(c(je), { signal: te }));
      if (g.stale || Ke) return;
      const w = g.value;
      Gr(w, !1, !0);
      const W = w.archived ? "archived" : "active";
      c(St) !== W && (v(St, W, !0), bt(!0, 0, w.id));
    } catch (g) {
      Ke || v($e, g.status === 404 ? "This file is no longer in the library." : "The file details could not be loaded.", !0);
    }
  }
  function vr() {
    sn.cancel(), v(je, null), v($e, "");
  }
  function zf() {
    const g = () => {
      var W;
      const w = (W = c(q)) == null ? void 0 : W.id;
      v(q, null), v(K, ""), v(In, !1), v(F, ""), vr(), fn().then(() => {
        var Pe, ct;
        (ct = Array.from(((Pe = c(L)) == null ? void 0 : Pe.querySelectorAll("[data-media-id]")) || []).find((Bt) => Bt.dataset.mediaId === w) || c(L)) == null || ct.focus();
      });
    };
    c(Rn) ? c(Rn).requestLeave(g) : g();
  }
  function Lf() {
    Vn(), v(nn, ""), v(Se, { kind: "all" }), v(Re, c(fe), !0), v(It, "all"), v(St, "active"), v(E, ""), bt(!0), fn().then(() => {
      var g, w;
      return (w = (g = c(L)) == null ? void 0 : g.querySelector("input[type=search]")) == null ? void 0 : w.focus();
    });
  }
  function El() {
    return bt(!1, Math.max(0, c(rn) - Xs));
  }
  async function bt(g = !0, w = g ? 0 : c(Xe), W = null) {
    clearTimeout(Le), v(ie, !0), v(Et, "");
    const te = !g && w < c(rn);
    g && (v(mt, []), v(Cn, 0), v(rn, w, !0), v(Xe, w, !0));
    try {
      const Pe = await et.run((En) => {
        var li;
        return e.media.list({ filter: c(Se), search: c(nn), offset: Math.min(w, ps), pageId: (li = e.config.page) == null ? void 0 : li.id, contentType: e.config.mediaContentType || "page", kind: c(Re) === "all" ? null : c(Re), sort: c(Fe), usage: c(It), status: c(St), focus: W }, { signal: En });
      });
      if (Pe.stale || Ke) return;
      const ct = Pe.value;
      if (g && w > 0 && !ct.items.length) return bt(!0);
      const Bt = ct.items.filter((En) => c(Re) === "all" || ei(En) === c(Re));
      if (v(mt, g ? Bt : te ? Fl(Bt, c(mt)) : Fl(c(mt), Bt)), v(Cn, ct.total, !0), (g || te) && v(rn, ct.offset, !0), te || v(Xe, ct.offset + ct.items.length), c(q) && !c(In)) {
        const En = ct.items.find((li) => li.id === c(q).id);
        En && (!Number.isInteger(c(q).version) || Number.isInteger(En.version) && En.version >= c(q).version) && v(q, En);
      }
      v(ie, !1);
    } catch (Pe) {
      if (Ke) return;
      v(Et, Pe.message === "Failed to fetch" ? "Could not reach the media library. Check your connection and retry." : Pe.message, !0), v(ie, !1);
    }
  }
  async function Yn() {
    var g;
    v(Dt, "");
    try {
      const w = await un.run((W) => e.media.folders({ signal: W }));
      if (w.stale || Ke) return;
      v(tn, w.value), c(Se).kind === "folder" && !c(E) && v(E, ((g = c(tn).find((W) => W.id === c(Se).id)) == null ? void 0 : g.name) || "", !0);
    } catch (w) {
      Ke || v(Dt, w.message, !0);
    }
  }
  async function Ho(g, w = Ll(g)) {
    if (w)
      try {
        const W = await sn.run((te) => e.media.item(w, { signal: te }));
        if (W.stale || Ke || g !== c(K)) return;
        v(q, W.value), v(xt, c(q).folderId || "", !0);
      } catch (W) {
        W.status !== 404 && !Ke && v(F, "Placement details are available here; library information could not be loaded.");
      }
  }
  function br(g) {
    var W;
    Vn();
    const w = c(gn) && window.innerWidth <= 720;
    v(gn, !1), v(Se, g), v(E, g.kind === "folder" && ((W = c(tn).find((te) => te.id === g.id)) == null ? void 0 : W.name) || "", !0), bt(!0), w && fn().then(() => {
      var te;
      return (te = c(L)) == null ? void 0 : te.focus();
    });
  }
  function Ff(g) {
    Vn(), v(nn, g.currentTarget.value, !0), et.cancel(), v(ie, !0), clearTimeout(Le), Le = setTimeout(() => bt(!0), 300);
  }
  function js(g, w = !1, W = !1) {
    var te;
    return d() && c(bn) ? (Wf(g), !0) : d() && ((te = c(q)) == null ? void 0 : te.id) === g.id && c(In) ? !0 : d() && g.src !== c(K) && c(Rn) ? (c(Rn).requestLeave(() => Gr(g, w, W)), !0) : Gr(g, w, W);
  }
  function Gr(g, w = !1, W = !1) {
    var Pe;
    if (g.archived && !d() && !(c(oi) && c(K) === g.src) && !(c(vn) && ((Pe = b()) == null ? void 0 : Pe.src) === g.src))
      return v(xi, g), v(Ee, "This item is archived. Restore it before adding it to new content."), v(F, ""), !1;
    if (c(fe) !== "all" && ei(g) !== c(fe)) return;
    if (c(rt)) {
      if (p().includes(g.id)) return;
      const ct = c(me).some((Bt) => Bt.id === g.id);
      if (!ct && c(me).length >= c(Mn)) {
        v(Ee, "Choose up to " + c(Mn) + " images. Remove a selection to add another.");
        return;
      }
      v(me, ct ? w ? c(me) : c(me).filter((Bt) => Bt.id !== g.id) : [...c(me), g]);
    }
    return vr(), c(K) !== g.src && (v(Sn, g.alt || "", !0), v(G, g.caption || "", !0), v(ge, g.name, !0), v(Ye, { ...c(Ye), rotation: 0, flipX: !1, flipY: !1 }), v(Wt, null), v(dn, null)), v(q, g), Ls(g.width, g.height), v(K, g.src, !0), v(xt, g.folderId || "", !0), v(ze, g.filename || g.name, !0), v(wt, g.bytes || 0, !0), v($t, g.id, !0), v(Ie, !1), v(Ee, ""), v(F, ""), v(xi, null), v(In, !1), c(rt) || fn().then(() => {
      var ct, Bt;
      (window.innerWidth <= 720 || W) && ((ct = c(Z)) == null || ct.scrollIntoView({ block: "nearest" }), (Bt = c(Z)) == null || Bt.focus({ preventScroll: !0 }));
    }), !0;
  }
  function Vf() {
    var g, w;
    (g = c(se)) == null || g.scrollIntoView({ behavior: "smooth", block: "start" }), (w = c(se)) == null || w.focus({ preventScroll: !0 });
  }
  function Tl() {
    var g, w;
    (g = c(L)) == null || g.scrollIntoView({ behavior: "smooth", block: "start" }), (w = c(L)) == null || w.focus({ preventScroll: !0 });
  }
  function Vn() {
    v(Rt, []), v(zs, "__choose__"), v(Kr, !1), v(Ki, "");
  }
  function Nl(g) {
    v(Bs, g, !0);
    try {
      localStorage.setItem(vl, g);
    } catch {
    }
  }
  function Jo(g, w) {
    Vn(), g === "sort" ? v(Fe, w, !0) : g === "usage" ? v(It, w, !0) : v(St, w, !0), bt(!0);
  }
  function jf() {
    const g = () => {
      vr(), v(In, !1), v(bn, !c(bn)), Vn();
    };
    c(Rn) ? c(Rn).requestLeave(g) : g();
  }
  function Wf(g) {
    c(Rt).some((w) => w.id === g.id) ? v(Rt, c(Rt).filter((w) => w.id !== g.id)) : c(Rt).length >= gr ? v(Ki, "Choose up to " + gr + " files for one action.") : (v(Rt, [...c(Rt), g]), v(Ki, ""));
  }
  function Uf() {
    v(Rt, c(mt).slice(0, gr)), v(Ki, c(mt).length > gr ? "Selected the first " + gr + " visible files. Run one batch, then select more." : "", !0);
  }
  async function qf(g) {
    if (!(c($) || !c(Rt).length || c(Kr))) {
      v(qr, !0), v(Ki, "");
      try {
        const w = c(Rt).length;
        await e.media.batch({ items: c(Rt).map(({ id: W, version: te }) => ({ id: W, version: te })), action: g, ...g === "move" ? { folderId: c(zs) || null } : {} }), Vn(), v(q, null), v(K, ""), v(In, !1), v(F, w + " " + (w === 1 ? "file" : "files") + (g === "move" ? " organized." : g === "archive" ? " archived. Existing content keeps working." : g === "delete" ? " deleted permanently." : " restored.")), await Promise.all([bt(!0), Yn()]);
      } catch (w) {
        v(Kr, w.status === 409), v(Ki, c(Kr) ? "Some selected files changed. Your selection is still here. Reload the library and review them before retrying." : w.message || "The selected files could not be updated.", !0);
      } finally {
        v(qr, !1);
      }
    }
  }
  function Kf() {
    Vn(), bt(!0);
  }
  function Hf() {
    !c(yl) || c($) || z()([...c(Rt)]);
  }
  function Ol(g) {
    var W;
    const w = (W = c(q)) == null ? void 0 : W.archived;
    v(q, g), v(K, g.src, !0), v(ge, g.name, !0), v(ze, g.filename || g.name, !0), v(mt, c(mt).map((te) => te.id === g.id ? g : te)), v(In, !1), v(F, g.archived ? "Media archived. Existing content keeps working." : w ? "Media restored." : "Library details saved.", !0), bt(!0, c(Vs), g.id), Yn();
  }
  function Jf(g) {
    const w = c(Vs);
    v(q, null), v(K, ""), v(In, !1), vr(), v(F, "“" + g.name + "” was deleted."), bt(!0, w), Yn(), fn().then(() => {
      var W;
      return (W = c(L)) == null ? void 0 : W.focus();
    });
  }
  async function Gf() {
    if (c($) || !c(ai)) return;
    const g = c(ai);
    v(qt, !0), v(Dt, "");
    try {
      await e.media.deleteFolder(g.id), v(tn, c(tn).filter((w) => w.id !== g.id)), br({ kind: "all" }), v(F, "Collection “" + g.name + "” deleted. Its files are still in the library."), Yn();
    } catch (w) {
      v(Dt, w.message || "The collection could not be deleted.", !0);
    } finally {
      v(qt, !1);
    }
  }
  async function Yf() {
    if (c(q))
      try {
        const g = await e.media.item(c(q).id);
        Ol(g);
      } catch (g) {
        v(Ee, g.message || "The latest details could not be loaded.", !0);
      }
  }
  async function Xf() {
    if (!(!c(xi) || c($))) {
      v(_t, !0), v(Ee, "");
      try {
        const g = await e.media.restoreItem(c(xi).id, c(xi).version);
        v(xi, null), Gr(g), v(F, "Media restored. It is ready to reuse."), await bt(!0);
      } catch (g) {
        v(Ee, g.message || "The item could not be restored.", !0);
      } finally {
        v(_t, !1);
      }
    }
  }
  function Ws(g, w, W) {
    return v(Ne, { title: g, label: w, next: W }), fn().then(() => {
      var te, Pe;
      (te = c(pt)) == null || te.scrollIntoView({ behavior: "smooth", block: "nearest" }), (Pe = c(pt)) == null || Pe.focus({ preventScroll: !0 });
    }), !1;
  }
  function Qf() {
    var w;
    const g = (w = c(Ne)) == null ? void 0 : w.next;
    v(Ne, null), g == null || g();
  }
  function Go() {
    v(Ne, null), fn().then(() => {
      var g;
      return (g = c(xe)) == null ? void 0 : g.focusResults();
    });
  }
  function Al(g = l()) {
    if (c(qt) || c(_t) || c(st) || c(qr)) return !1;
    const w = () => c(Ut) || c(mn) ? Ws("Leave unfinished uploads?", c(Ut) || c(he) ? "Stop and close" : "Leave uploads", () => {
      Yo(), g == null || g();
    }) : (Yo(), g == null || g(), !0);
    return c(Rn) ? c(Rn).requestLeave(w) : w();
  }
  hs(() => {
    if (!c(Ut) && !c(mn)) return;
    const g = (w) => {
      w.preventDefault(), w.returnValue = "";
    };
    return window.addEventListener("beforeunload", g), () => window.removeEventListener("beforeunload", g);
  });
  async function Us(g = !1) {
    if (c($)) return;
    const w = (g ? c(E) : c(Kt)).trim();
    if (!w) {
      v(Dt, "Give the collection a name.");
      return;
    }
    v(qt, !0), v(Dt, "");
    try {
      const W = await (g ? e.media.renameFolder(c(Se).id, w) : e.media.createFolder(w));
      v(tn, [...c(tn).filter((te) => te.id !== W.id), W].sort((te, Pe) => te.name.localeCompare(Pe.name))), g || v(Kt, ""), Yn(), br({ kind: "folder", id: W.id });
    } catch (W) {
      v(Dt, W.message, !0);
    } finally {
      v(qt, !1);
    }
  }
  async function Zf() {
    if (!(c($) || !c(q))) {
      v(_t, !0), v(Ee, "");
      try {
        v(q, await e.media.move(c(q).id, c(xt) || null, c(q).version)), v(F, "Collection updated. Existing placements keep working."), Yn(), bt(!0, c(Vs), c(q).id);
      } catch (g) {
        v(Ee, g.message, !0);
      } finally {
        v(_t, !1);
      }
    }
  }
  const Si = new m0({ upload: (g, w, W) => e.media.upload(g, w, W), onState: (g) => {
    v(Ae, g.items), v(Ut, g.running, !0);
  }, onItem: (g) => {
    c(rt) && !c(me).some((w) => w.id === g.id) && c(me).length >= c(Mn) ? Ge++ : js(g, !0);
  }, onComplete: async (g) => {
    var w;
    Ke || (v(Ee, g.failed ? g.failed + " " + (g.failed === 1 ? "file could" : "files could") + " not be uploaded. See the per-file results above." : "", !0), c(xi) && v(Ee, "This item is archived. Restore it before adding it to new content."), v(F, g.saved ? (g.saved === 1 ? "File saved" : g.saved + " files saved") + " in your reusable media library." + (Ge ? " " + Ge + " extra " + (Ge === 1 ? "image was" : "images were") + " saved without selecting; your gallery selection is full." : "") : "", !0), g.stopped && v(F, c(F) + ((c(F) ? " " : "") + "Upload stopped. Completed files remain saved; retry unfinished files to continue.")), g.saved && Yn(), await fn(), !c(Ne) && !c(Ut) && c(le) === "upload" && ((w = c(xe)) == null || w.focusResults()));
  } });
  async function Dl(g) {
    Si.clear(), v(Ee, ""), v(F, ""), Ge = 0, v(bn, !1), Vn();
    try {
      await Si.start(g, { folderId: c(Se).kind === "folder" ? c(Se).id : null, kind: c(fe) });
    } catch (w) {
      v(Ee, w.message, !0);
    }
  }
  function $f(g) {
    if (!(c($) || !g.length)) {
      if (g.length > 20) {
        v(Ee, "Choose up to 20 files at a time. No files from this selection were uploaded.");
        return;
      }
      return c(mn) ? Ws("Replace unfinished uploads?", "Replace batch", () => Dl(g)) : Dl(g);
    }
  }
  async function eh() {
    var w, W, te;
    if (c($)) return;
    v(Ne, null), v(Ee, ""), v(F, ""), v(he, !0);
    const g = new AbortController();
    De = g;
    try {
      return await ((W = (w = e.media).refreshSession) == null ? void 0 : W.call(w, { signal: g.signal })), Ke || g.signal.aborted ? void 0 : (v(he, !1), await Si.retry());
    } catch (Pe) {
      !Ke && !g.signal.aborted && (v(Ee, Pe.message || "Your session could not be checked. Please retry.", !0), await fn(), (te = c(xe)) == null || te.focusResults());
    } finally {
      De === g && (De = null), v(he, !1);
    }
  }
  function th() {
    const g = () => {
      Si.clear(), v(Ee, ""), v(F, "");
    };
    if (c(mn)) return Ws("Clear unfinished uploads?", "Clear batch", g);
    g();
  }
  async function _l(g = null) {
    var W, te;
    if (c($) || (g && ((W = c(q)) == null ? void 0 : W.id) === g.id && c(q).version >= g.version && (g = c(q)), g && Gr(g, !0) === !1)) return;
    v(nn, ""), v(It, "all"), v(Fe, "newest"), v(Se, Si.folderId ? { kind: "folder", id: Si.folderId } : { kind: "all" }), v(St, d() && ((te = c(q)) != null && te.archived) ? "archived" : "active", !0), d() && v(Re, "all"), v(le, "library"), await fn();
    const w = (d() ? g : !c(rt) && c(K)) ? c(Z) : c(L);
    w == null || w.scrollIntoView({ behavior: "smooth", block: "start" }), w == null || w.focus({ preventScroll: !0 }), await bt(!0);
  }
  function Yo() {
    Si.stop(), De == null || De.abort();
  }
  function Xo() {
    c(qt) || c(_t) || c(st) || c(qr) || Al(l());
  }
  async function nh() {
    if (!(c($) || !c(en).trim())) {
      v(Ut, !0), v(Ee, ""), v(F, ""), De = new AbortController();
      try {
        const g = await e.media.addVideo(c(en).trim(), c(pe).trim(), c(Se).kind === "folder" ? c(Se).id : null, { signal: De.signal });
        if (Ke || De.signal.aborted) return;
        js(g), v(F, g.archived ? d() ? "This video is already archived. Restore it to reuse." : "" : d() ? "Video saved. Reuse it from any page or post." : "Video saved in your library. Choose Insert video when you are ready.", !0), g.archived && d() && v(St, "archived"), v(en, ""), v(pe, ""), v(nn, ""), c(Se).kind !== "folder" && v(Se, { kind: "all" }), d() && v(Re, "video"), v(le, "library"), bt(!0), Yn();
      } catch (g) {
        Ke || v(Ee, g.name === "AbortError" ? "The request was interrupted. Check the library before retrying." : g.message, !0);
      } finally {
        v(Ut, !1), De = null;
      }
    }
  }
  async function Hi(g) {
    const w = async () => {
      var W, te, Pe, ct;
      c(je) && g !== c(le) && vr(), v(In, !1), v(le, g, !0), g !== "library" && (v(bn, !1), Vn()), await fn(), g === "video" ? (W = c(ce)) == null || W.focus() : d() && g === "upload" ? (Pe = (te = c(H)) == null ? void 0 : te.querySelector(".media-upload-dropzone button")) == null || Pe.focus() : d() && g === "library" && ((ct = c(L)) == null || ct.focus());
    };
    g !== c(le) && c(Rn) ? c(Rn).requestLeave(w) : await w();
  }
  function ih(g) {
    Vn(), v(Re, g, !0), bt(!0);
  }
  function rh(g) {
    if (g.preventDefault(), !(c($) || d())) {
      if (c(mn) && (c(rt) ? c(me).length : c(K))) return Ws("Leave unfinished uploads?", c(rt) ? "Add images and close" : "Insert and close", Il);
      Il();
    }
  }
  function Il() {
    if (!(c($) || d())) {
      if (v(Ee, ""), c(rt)) {
        if (!c(me).length) {
          v(Ee, "Choose at least one image.");
          return;
        }
        f()(c(me)), l()();
        return;
      }
      if (!c(K)) {
        v(Ee, "Choose media from the library or add something new.");
        return;
      }
      v(st, !0);
      try {
        if (c(oi) && !Af()) throw new Error("This block changed. Close the picker and reopen its settings.");
        if (c(Pt) === "document" || c(Pt) === "video") {
          const W = c(Pt) === "document" ? "file" : "video", te = c(Pt) === "document" ? { src: c(K), name: c(ze), title: c(ge).trim() || c(ze), size: c(wt) } : { mediaId: c($t), src: c(K), title: c(ge).trim() || c(ze), caption: c(G) };
          if (!r().chain().focus().command(c(oi) ? o() !== null ? Ay(W, o(), te) : Oy(W, s(), te) : Ny(W, te, a())).run()) throw new Error("The media could not be inserted. Close the picker and try again.");
          l()();
          return;
        }
        if ([90, 270].includes(c(Ye).rotation) && !c(Ln)) throw new Error("Wait for the image to load before saving its rotation.");
        const g = { src: c(K), alt: c(Sn), caption: c(G), size: c(We), zoom: c(vt), ...c(Ye), naturalWidth: c(Ln) ? c(Wt) : null, naturalHeight: c(Ln) ? c(dn) : null };
        if (c(vn)) {
          u()({ src: c(K), alt: c(Sn), naturalWidth: c(Ln) ? c(Wt) : null, naturalHeight: c(Ln) ? c(dn) : null }), l()();
          return;
        }
        if (!r().chain().focus().command(c(oi) ? o() !== null ? Ty(o(), g) : Ey(s(), g) : My(g, a())).run()) throw new Error("The image could not be inserted. Close the picker and try again.");
        l()();
      } catch (g) {
        v(Ee, g.message, !0);
      } finally {
        v(st, !1);
      }
    }
  }
  async function sh(g) {
    var w;
    c($) || !["ArrowLeft", "ArrowRight"].includes(g.key) || (g.preventDefault(), await Hi(c(Jr)[(c(Jr).indexOf(c(le)) + (g.key === "ArrowRight" ? 1 : c(Jr).length - 1)) % c(Jr).length]), (w = c(H).querySelector('[data-media-tab="' + c(le) + '"]')) == null || w.focus());
  }
  vh(() => {
    if (c(vn) && b() && (v(K, b().src, !0), v(Sn, b().alt || "", !0), Ls(b().naturalWidth, b().naturalHeight), Ho(c(K))), c(oi)) {
      const g = (Hr == null ? void 0 : Hr.attrs) || {};
      v(K, g.src, !0), v(G, g.caption || "", !0), c(fe) === "image" ? (v(Sn, g.alt, !0), v(We, g.size, !0), v(vt, g.zoom !== !1), _f(g), Ho(c(K))) : (v(ge, g.title || g.name || "", !0), v(ze, g.name || g.title || "", !0), v(wt, g.size || 0, !0), v($t, g.mediaId || "", !0), Ho(c(K), c($t) || Ll(c(K))));
    }
    return c(je) && Ml(), x() && ["all", "video"].includes(c(fe)) && (v(en, x()), Hi("video")), d() || c(H).showModal(), Yn(), bt(!0, c(rn), c(je)), () => {
      Ke = !0, clearTimeout(Le), et.cancel(), sn.cancel(), un.cancel(), Si.dispose(), De == null || De.abort();
    };
  });
  var oh = { requestClose: Al }, Rl = Ys(), ah = ft(Rl);
  {
    var lh = (g) => {
      var w = r1(), W = ft(w), te = C(W), Pe = C(te), ct = _(Pe, !0), Bt = y(Pe), En = _(Bt, !0), li = y(te, 2);
      {
        var Qo = (Ji) => {
          var Ks = i1(), yr = C(Ks), Hs = y(yr);
          T(() => {
            yr.disabled = c($), Hs.disabled = c($);
          }), I("click", yr, () => Hi("video")), I("click", Hs, () => Hi("upload")), S(Ji, Ks);
        };
        A(li, (Ji) => {
          c(le) === "library" && Ji(Qo);
        });
      }
      var Yr = y(W, 2);
      let qs;
      var Zo = C(Yr);
      i(Zo), Yt(Yr, (Ji) => v(H, Ji), () => c(H)), T(() => {
        O(ct, c(le) === "upload" ? "Add media" : c(le) === "video" ? "Add video link" : "Media"), O(En, c(le) === "library" ? "Upload JPEG, PNG, WebP or PDF files, or link a YouTube or Vimeo video." : c(le) === "upload" ? "Upload JPEG, PNG, WebP or PDF files." : "Save a YouTube or Vimeo video to your library."), qs = wn(Yr, 1, "image-dialog media-library-dialog media-manager", null, qs, { "media-upload-view": c(le) === "upload", "media-short-library": c(le) === "library" && !c(K) && !c(bn) && !c(ie) && c(Cn) <= 6 && c(tn).length <= 6 });
      }), S(g, w);
    }, ch = (g) => {
      var w = s1(), W = C(w);
      i(W), Yt(w, (te) => v(H, te), () => c(H)), T(() => D(w, "aria-label", c(oi) ? "Media details and library" : "Choose media")), $i("cancel", w, (te) => {
        te.preventDefault(), c(Ne) ? Go() : Xo();
      }), S(g, w);
    };
    A(ah, (g) => {
      d() ? g(lh) : g(ch, -1);
    });
  }
  return S(n, Rl), ji(oh);
}
pr(["click", "keydown", "input", "change"]);
const L1 = Object.freeze(Object.defineProperty({ __proto__: null, default: o1 }, Symbol.toStringTag, { value: "Module" }));
export {
  Vd as $,
  g1 as A,
  v1 as B,
  af as C,
  ht as D,
  si as E,
  N as F,
  Jv as G,
  iy as H,
  jo as I,
  M1 as J,
  E1 as K,
  Oo as L,
  o1 as M,
  re as N,
  Os as O,
  _n as P,
  y1 as Q,
  yt as R,
  U as S,
  de as T,
  wp as U,
  w1 as V,
  k1 as W,
  xp as X,
  b1 as Y,
  jt as Z,
  mp as _,
  Ig as a,
  Pv as a0,
  C1 as a1,
  qi as a2,
  mi as a3,
  Ud as a4,
  Lo as a5,
  p1 as a6,
  m1 as a7,
  Wr as a8,
  P1 as a9,
  R1 as aa,
  I1 as ab,
  T1 as ac,
  hr as ad,
  f1 as ae,
  L1 as af,
  Hn as b,
  Me as c,
  lp as d,
  Gn as e,
  qe as f,
  X as g,
  h1 as h,
  Wg as i,
  fl as j,
  xh as k,
  of as l,
  x1 as m,
  ml as n,
  D1 as o,
  Wv as p,
  ny as q,
  B1 as r,
  _1 as s,
  N1 as t,
  jg as u,
  A1 as v,
  z1 as w,
  O1 as x,
  S1 as y,
  Rv as z
};
