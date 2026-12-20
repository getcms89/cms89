import { B as ch, p as _s, i as _, d as kn, s as D, c as x, a as zi, h as Dr, f as C, e as bs, b as ld, t as uo, g as Js, k as ta } from "./disclose-version-MkTQMcCq.js";
import { b as rn, a as $n, o as dh } from "./index-client-B6FBkcaS.js";
import { y as uh, d as Yi, p as Ti, s as y, c as M, b as v, g as c, f as E, h as N, n as ar, i as R, j as _i, k as P, l as Z, o as I, aB as zr, m as nt, aC as fh, H as wi, aD as fo, u as ss, q as bn, a as us, v as yn, aE as fs, F as zl, L as na, aF as hh, aG as Gs, z as ph, G as mh } from "./main-CU3_KTij.js";
import { e as Kn, i as ui } from "./each-BKEXfnP3.js";
import { p as ne } from "./props-Dhu4MgII.js";
const gh = Symbol("NaN");
function vh(n, e, t) {
  var i = new ch(n);
  uh(() => {
    var r = e();
    r !== r && (r = gh), i.ensure(r, t);
  });
}
function nn(n) {
  this.content = n;
}
nn.prototype = { constructor: nn, find: function(n) {
  for (var e = 0; e < this.content.length; e += 2) if (this.content[e] === n) return e;
  return -1;
}, get: function(n) {
  var e = this.find(n);
  return e == -1 ? void 0 : this.content[e + 1];
}, update: function(n, e, t) {
  var i = t && t != n ? this.remove(t) : this, r = i.find(n), s = i.content.slice();
  return r == -1 ? s.push(t || n, e) : (s[r + 1] = e, t && (s[r] = t)), new nn(s);
}, remove: function(n) {
  var e = this.find(n);
  if (e == -1) return this;
  var t = this.content.slice();
  return t.splice(e, 2), new nn(t);
}, addToStart: function(n, e) {
  return new nn([n, e].concat(this.remove(n).content));
}, addToEnd: function(n, e) {
  var t = this.remove(n).content.slice();
  return t.push(n, e), new nn(t);
}, addBefore: function(n, e, t) {
  var i = this.remove(e), r = i.content.slice(), s = i.find(n);
  return r.splice(s == -1 ? r.length : s, 0, e, t), new nn(r);
}, forEach: function(n) {
  for (var e = 0; e < this.content.length; e += 2) n(this.content[e], this.content[e + 1]);
}, prepend: function(n) {
  return n = nn.from(n), n.size ? new nn(n.content.concat(this.subtract(n).content)) : this;
}, append: function(n) {
  return n = nn.from(n), n.size ? new nn(this.subtract(n).content.concat(n.content)) : this;
}, subtract: function(n) {
  var e = this;
  n = nn.from(n);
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
nn.from = function(n) {
  if (n instanceof nn) return n;
  var e = [];
  if (n) for (var t in n) e.push(t, n[t]);
  return new nn(e);
};
function cd(n, e, t) {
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
      return l && l < o.length && l < a.length && fd(o.charCodeAt(l - 1)) && ud(o.charCodeAt(l)) && t--, t;
    }
    if (r.content.size || s.content.size) {
      let o = cd(r.content, s.content, t + 1);
      if (o != null) return o;
    }
    t += r.nodeSize;
  }
}
function dd(n, e, t, i) {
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
      return f && h && f < d.length && fd(d.charCodeAt(f - 1)) && ud(d.charCodeAt(f)) && (t++, i++), { a: t, b: i };
    }
    if (o.content.size || a.content.size) {
      let d = dd(o.content, a.content, t - 1, i - 1);
      if (d) return d;
    }
    t -= l, i -= l;
  }
}
function ud(n) {
  return n >= 56320 && n < 57344;
}
function fd(n) {
  return n >= 55296 && n < 56320;
}
class T {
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
    return new T(r, this.size + e.size);
  }
  cut(e, t = this.size) {
    if (e == 0 && t == this.size) return this;
    let i = [], r = 0;
    if (t > e) for (let s = 0, o = 0; o < t; s++) {
      let a = this.content[s], l = o + a.nodeSize;
      l > e && ((o < e || l > t) && (a.isText ? a = a.cut(Math.max(0, e - o), Math.min(a.text.length, t - o)) : a = a.cut(Math.max(0, e - o - 1), Math.min(a.content.size, t - o - 1))), i.push(a), r += a.nodeSize), o = l;
    }
    return new T(i, r);
  }
  cutByIndex(e, t) {
    return e == t ? T.empty : e == 0 && t == this.content.length ? this : new T(this.content.slice(e, t));
  }
  replaceChild(e, t) {
    let i = this.content[e];
    if (i == t) return this;
    let r = this.content.slice(), s = this.size + t.nodeSize - i.nodeSize;
    return r[e] = t, new T(r, s);
  }
  addToStart(e) {
    return new T([e].concat(this.content), this.size + e.nodeSize);
  }
  addToEnd(e) {
    return new T(this.content.concat(e), this.size + e.nodeSize);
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
    return cd(this, e, t);
  }
  findDiffEnd(e, t = this.size, i = e.size) {
    return dd(this, e, t, i);
  }
  findIndex(e) {
    if (e == 0) return Ys(0, e);
    if (e == this.size) return Ys(this.content.length, e);
    if (e > this.size || e < 0) throw new RangeError(`Position ${e} outside of fragment (${this})`);
    for (let t = 0, i = 0; ; t++) {
      let r = this.child(t), s = i + r.nodeSize;
      if (s >= e)
        return s == e ? Ys(t + 1, s) : Ys(t, i);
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
    if (!t) return T.empty;
    if (!Array.isArray(t)) throw new RangeError("Invalid input for Fragment.fromJSON");
    return T.fromArray(t.map(e.nodeFromJSON));
  }
  static fromArray(e) {
    if (!e.length) return T.empty;
    let t, i = 0;
    for (let r = 0; r < e.length; r++) {
      let s = e[r];
      i += s.nodeSize, r && s.isText && e[r - 1].sameMarkup(s) ? (t || (t = e.slice(0, r)), t[t.length - 1] = s.withText(t[t.length - 1].text + s.text)) : t && t.push(s);
    }
    return new T(t || e, i);
  }
  static from(e) {
    if (!e) return T.empty;
    if (e instanceof T) return e;
    if (Array.isArray(e)) return this.fromArray(e);
    if (e.attrs) return new T([e], e.nodeSize);
    throw new RangeError("Can not convert " + e + " to a Fragment" + (e.nodesBetween ? " (looks like multiple versions of prosemirror-model were loaded)" : ""));
  }
}
T.empty = new T([], 0);
const ia = { index: 0, offset: 0 };
function Ys(n, e) {
  return ia.index = n, ia.offset = e, ia;
}
function ho(n, e) {
  if (n === e) return !0;
  if (!(n && typeof n == "object") || !(e && typeof e == "object")) return !1;
  let t = Array.isArray(n);
  if (Array.isArray(e) != t) return !1;
  if (t) {
    if (n.length != e.length) return !1;
    for (let i = 0; i < n.length; i++) if (!ho(n[i], e[i])) return !1;
  } else {
    for (let i in n) if (!(i in e) || !ho(n[i], e[i])) return !1;
    for (let i in e) if (!(i in n)) return !1;
  }
  return !0;
}
let Xe = class ya {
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
    return this == e || this.type == e.type && ho(this.attrs, e.attrs);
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
Xe.none = [];
class ys extends Error {
}
class J {
  constructor(e, t, i) {
    this.content = e, this.openStart = t, this.openEnd = i;
  }
  get size() {
    return this.content.size - this.openStart - this.openEnd;
  }
  insertAt(e, t) {
    let i = pd(this.content, e + this.openStart, t, this.openStart + 1, this.openEnd + 1);
    return i && new J(i, this.openStart, this.openEnd);
  }
  removeBetween(e, t) {
    return new J(hd(this.content, e + this.openStart, t + this.openStart), this.openStart, this.openEnd);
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
    if (!t) return J.empty;
    let i = t.openStart || 0, r = t.openEnd || 0;
    if (typeof i != "number" || typeof r != "number") throw new RangeError("Invalid input for Slice.fromJSON");
    return new J(T.fromJSON(e, t.content), i, r);
  }
  static maxOpen(e, t = !0) {
    let i = 0, r = 0;
    for (let s = e.firstChild; s && !s.isLeaf && (t || !s.type.spec.isolating); s = s.firstChild) i++;
    for (let s = e.lastChild; s && !s.isLeaf && (t || !s.type.spec.isolating); s = s.lastChild) r++;
    return new J(e, i, r);
  }
}
J.empty = new J(T.empty, 0, 0);
function hd(n, e, t) {
  let { index: i, offset: r } = n.findIndex(e), s = n.maybeChild(i), { index: o, offset: a } = n.findIndex(t);
  if (r == e || s.isText) {
    if (a != t && !n.child(o).isText) throw new RangeError("Removing non-flat range");
    return n.cut(0, e).append(n.cut(t));
  }
  if (i != o) throw new RangeError("Removing non-flat range");
  return n.replaceChild(i, s.copy(hd(s.content, e - r - 1, t - r - 1)));
}
function pd(n, e, t, i, r, s) {
  let { index: o, offset: a } = n.findIndex(e), l = n.maybeChild(o);
  if (a == e || l.isText)
    return s && i <= 0 && r <= 0 && !s.canReplace(o, o, t) ? null : n.cut(0, e).append(t).append(n.cut(e));
  let d = pd(l.content, e - a - 1, t, o == 0 ? i - 1 : 0, o == n.childCount - 1 ? r - 1 : 0, l);
  return d && n.replaceChild(o, l.copy(d));
}
function bh(n, e, t) {
  if (t.openStart > n.depth) throw new ys("Inserted content deeper than insertion position");
  if (n.depth - t.openStart != e.depth - t.openEnd) throw new ys("Inconsistent open depths");
  return md(n, e, t, 0);
}
function md(n, e, t, i) {
  let r = n.index(i), s = n.node(i);
  if (r == e.index(i) && i < n.depth - t.openStart) {
    let o = md(n, e, t, i + 1);
    return s.copy(s.content.replaceChild(r, o));
  } else if (t.content.size)
    if (!t.openStart && !t.openEnd && n.depth == i && e.depth == i) {
      let o = n.parent, a = o.content;
      return fr(o, a.cut(0, n.parentOffset).append(t.content).append(a.cut(e.parentOffset)));
    } else {
      let { start: o, end: a } = yh(t, n);
      return fr(s, vd(n, o, a, e, i));
    }
  else return fr(s, po(n, e, i));
}
function gd(n, e) {
  if (!e.type.compatibleContent(n.type)) throw new ys("Cannot join " + e.type.name + " onto " + n.type.name);
}
function ka(n, e, t) {
  let i = n.node(t);
  return gd(i, e.node(t)), i;
}
function ur(n, e) {
  let t = e.length - 1;
  t >= 0 && n.isText && n.sameMarkup(e[t]) ? e[t] = n.withText(e[t].text + n.text) : e.push(n);
}
function hs(n, e, t, i) {
  let r = (e || n).node(t), s = 0, o = e ? e.index(t) : r.childCount;
  n && (s = n.index(t), n.depth > t ? s++ : n.textOffset && (ur(n.nodeAfter, i), s++));
  for (let a = s; a < o; a++) ur(r.child(a), i);
  e && e.depth == t && e.textOffset && ur(e.nodeBefore, i);
}
function fr(n, e) {
  if (!n.type.validContent(e)) throw new ys("Invalid content for node " + n.type.name);
  return n.copy(e);
}
function vd(n, e, t, i, r) {
  let s = n.depth > r && ka(n, e, r + 1), o = i.depth > r && ka(t, i, r + 1), a = [];
  return hs(null, n, r, a), s && o && e.index(r) == t.index(r) ? (gd(s, o), ur(fr(s, vd(n, e, t, i, r + 1)), a)) : (s && ur(fr(s, po(n, e, r + 1)), a), hs(e, t, r, a), o && ur(fr(o, po(t, i, r + 1)), a)), hs(i, null, r, a), new T(a);
}
function po(n, e, t) {
  let i = [];
  if (hs(null, n, t, i), n.depth > t) {
    let r = ka(n, e, t + 1);
    ur(fr(r, po(n, e, t + 1)), i);
  }
  return hs(e, null, t, i), new T(i);
}
function yh(n, e) {
  let t = e.depth - n.openStart, r = e.node(t).copy(n.content);
  for (let s = t - 1; s >= 0; s--) r = e.node(s).copy(T.from(r));
  return { start: r.resolveNoCache(n.openStart + t), end: r.resolveNoCache(r.content.size - n.openEnd - t) };
}
class ks {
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
    if (e.content.size == 0) return Xe.none;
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
    for (let i = this.depth - (this.parent.inlineContent || this.pos == e.pos ? 1 : 0); i >= 0; i--) if (e.pos <= this.end(i) && (!t || t(this.node(i)))) return new mo(this, e, i);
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
    return new ks(t, i, s);
  }
  static resolveCached(e, t) {
    let i = Fl.get(e);
    if (i)
      for (let s = 0; s < i.elts.length; s++) {
        let o = i.elts[s];
        if (o.pos == t) return o;
      }
    else
      Fl.set(e, i = new kh());
    let r = i.elts[i.i] = ks.resolve(e, t);
    return i.i = (i.i + 1) % wh, r;
  }
}
class kh {
  constructor() {
    this.elts = [], this.i = 0;
  }
}
const wh = 12, Fl = /* @__PURE__ */ new WeakMap();
class mo {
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
const xh = /* @__PURE__ */ Object.create(null);
let hr = class wa {
  constructor(e, t, i, r = Xe.none) {
    this.type = e, this.attrs = t, this.marks = r, this.content = i || T.empty;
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
    return this.type == e && ho(this.attrs, t || e.defaultAttrs || xh) && Xe.sameSet(this.marks, i || Xe.none);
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
    if (e == t) return J.empty;
    let r = this.resolve(e), s = this.resolve(t), o = i ? 0 : r.sharedDepth(t), a = r.start(o), d = r.node(o).content.cut(r.pos - a, s.pos - a);
    return new J(d, r.depth - o, s.depth - o);
  }
  replace(e, t, i) {
    return bh(this.resolve(e), this.resolve(t), i);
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
    return ks.resolveCached(this, e);
  }
  resolveNoCache(e) {
    return ks.resolve(this, e);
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
    return this.content.size && (e += "(" + this.content.toStringInner() + ")"), bd(this.marks, e);
  }
  contentMatchAt(e) {
    let t = this.type.contentMatch.matchFragment(this.content, 0, e);
    if (!t) throw new Error("Called contentMatchAt on a node with invalid content");
    return t;
  }
  canReplace(e, t, i = T.empty, r = 0, s = i.childCount) {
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
    this.type.checkContent(this.content), Ll(this.type.attrs, this.attrs, "node", this.type.name);
    let e = Xe.none;
    for (let t = 0; t < this.marks.length; t++) {
      let i = this.marks[t];
      Ll(i.type.attrs, i.attrs, "mark", i.type.name), e = i.addToSet(e);
    }
    if (!Xe.sameSet(e, this.marks)) throw new RangeError(`Invalid collection of marks for node ${this.type.name}: ${this.marks.map((t) => t.type.name)}`);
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
    let r = T.fromJSON(e, t.content);
    return e.nodeType(t.type).create(t.attrs, r, i);
  }
};
hr.prototype.text = void 0;
class go extends hr {
  constructor(e, t, i, r) {
    if (super(e, t, null, r), !i) throw new RangeError("Empty text nodes are not allowed");
    this.text = i;
  }
  toString() {
    return this.type.spec.toDebugString ? this.type.spec.toDebugString(this) : bd(this.marks, JSON.stringify(this.text));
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
    return e == this.marks ? this : new go(this.type, this.attrs, this.text, e);
  }
  withText(e) {
    return e == this.text ? this : new go(this.type, this.attrs, e, this.marks);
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
function bd(n, e) {
  for (let t = n.length - 1; t >= 0; t--) e = n[t].type.name + "(" + e + ")";
  return e;
}
function Ll(n, e, t, i) {
  for (let r in e) if (!(r in n)) throw new RangeError(`Unsupported attribute ${r} for ${t} of type ${i}`);
  for (let r in n)
    n[r].validate && n[r].validate(e[r]);
}
class vr {
  constructor(e) {
    this.validEnd = e, this.next = [], this.wrapCache = [];
  }
  static parse(e, t) {
    let i = new Sh(e, t);
    if (i.next == null) return vr.empty;
    let r = yd(i);
    i.next && i.err("Unexpected trailing text");
    let s = Oh(_h(r));
    return Ah(s, i), s;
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
      if (l && (!t || l.validEnd)) return T.from(a.map((d) => d.createAndFill()));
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
vr.empty = new vr(!0);
class Sh {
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
function yd(n) {
  let e = [];
  do
    e.push(Ch(n));
  while (n.eat("|"));
  return e.length == 1 ? e[0] : { type: "choice", exprs: e };
}
function Ch(n) {
  let e = [];
  do
    e.push(Mh(n));
  while (n.next && n.next != ")" && n.next != "|");
  return e.length == 1 ? e[0] : { type: "seq", exprs: e };
}
function Mh(n) {
  let e = Th(n);
  for (; ; )
    if (n.eat("+")) e = { type: "plus", expr: e };
    else if (n.eat("*")) e = { type: "star", expr: e };
    else if (n.eat("?")) e = { type: "opt", expr: e };
    else if (n.eat("{")) e = Eh(n, e);
    else break;
  return e;
}
function Vl(n) {
  /\D/.test(n.next) && n.err("Expected number, got '" + n.next + "'");
  let e = Number(n.next);
  return n.pos++, e;
}
function Eh(n, e) {
  let t = Vl(n), i = t;
  return n.eat(",") && (n.next != "}" ? i = Vl(n) : i = -1), n.eat("}") || n.err("Unclosed braced range"), { type: "range", min: t, max: i, expr: e };
}
function Nh(n, e) {
  let t = n.nodeTypes, i = t[e];
  if (i) return [i];
  let r = [];
  for (let s in t) {
    let o = t[s];
    o.isInGroup(e) && r.push(o);
  }
  return r.length == 0 && n.err("No node type or group '" + e + "' found"), r;
}
function Th(n) {
  if (n.eat("(")) {
    let e = yd(n);
    return n.eat(")") || n.err("Missing closing paren"), e;
  } else if (/\W/.test(n.next))
    n.err("Unexpected token '" + n.next + "'");
  else {
    let e = Nh(n, n.next).map((t) => (n.inline == null ? n.inline = t.isInline : n.inline != t.isInline && n.err("Mixing inline and block content"), { type: "name", value: t }));
    return n.pos++, e.length == 1 ? e[0] : { type: "choice", exprs: e };
  }
}
function _h(n) {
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
function kd(n, e) {
  return e - n;
}
function jl(n, e) {
  let t = [];
  return i(e), t.sort(kd);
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
function Oh(n) {
  let e = /* @__PURE__ */ Object.create(null);
  return t(jl(n, 0));
  function t(i) {
    let r = [];
    i.forEach((o) => {
      n[o].forEach(({ term: a, to: l }) => {
        if (!a) return;
        let d;
        for (let u = 0; u < r.length; u++) r[u][0] == a && (d = r[u][1]);
        jl(n, l).forEach((u) => {
          d || r.push([a, d = []]), d.indexOf(u) == -1 && d.push(u);
        });
      });
    });
    let s = e[i.join(",")] = new vr(i.indexOf(n.length - 1) > -1);
    for (let o = 0; o < r.length; o++) {
      let a = r[o][1].sort(kd);
      s.next.push({ type: r[o][0], next: e[a.join(",")] || t(a) });
    }
    return s;
  }
}
function Ah(n, e) {
  for (let t = 0, i = [n]; t < i.length; t++) {
    let r = i[t], s = !r.validEnd, o = [];
    for (let a = 0; a < r.next.length; a++) {
      let { type: l, next: d } = r.next[a];
      o.push(l.name), s && !(l.isText || l.hasRequiredAttrs()) && (s = !1), i.indexOf(d) == -1 && i.push(d);
    }
    s && e.err("Only non-generatable nodes (" + o.join(", ") + ") in a required position (see https://prosemirror.net/docs/guide/#generatable)");
  }
}
function wd(n) {
  let e = /* @__PURE__ */ Object.create(null);
  for (let t in n) {
    let i = n[t];
    if (!i.hasDefault) return null;
    e[t] = i.default;
  }
  return e;
}
function xd(n, e) {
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
function Sd(n, e) {
  let t = /* @__PURE__ */ Object.create(null);
  if (e) for (let i in e) t[i] = new Ih(n, i, e[i]);
  return t;
}
let xa = class Cd {
  constructor(e, t, i) {
    this.name = e, this.schema = t, this.spec = i, this.markSet = null, this.groups = i.group ? i.group.split(" ") : [], this.attrs = Sd(e, i.attrs), this.defaultAttrs = wd(this.attrs), this.contentMatch = null, this.inlineContent = null, this.isBlock = !(i.inline || e == "text"), this.isText = e == "text";
  }
  get isInline() {
    return !this.isBlock;
  }
  get isTextblock() {
    return this.isBlock && this.inlineContent;
  }
  get isLeaf() {
    return this.contentMatch == vr.empty;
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
    return !e && this.defaultAttrs ? this.defaultAttrs : xd(this.attrs, e);
  }
  create(e = null, t, i) {
    if (this.isText) throw new Error("NodeType.create can't construct text nodes");
    return new hr(this, this.computeAttrs(e), T.from(t), Xe.setFrom(i));
  }
  createChecked(e = null, t, i) {
    return t = T.from(t), this.checkContent(t), new hr(this, this.computeAttrs(e), t, Xe.setFrom(i));
  }
  createAndFill(e = null, t, i) {
    if (e = this.computeAttrs(e), t = T.from(t), t.size) {
      let o = this.contentMatch.fillBefore(t);
      if (!o) return null;
      t = o.append(t);
    }
    let r = this.contentMatch.matchFragment(t), s = r && r.fillBefore(T.empty, !0);
    return s ? new hr(this, e, t.append(s), Xe.setFrom(i)) : null;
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
    return t ? t.length ? t : Xe.none : e;
  }
  static compile(e, t) {
    let i = /* @__PURE__ */ Object.create(null);
    e.forEach((s, o) => i[s] = new Cd(s, t, o));
    let r = t.spec.topNode || "doc";
    if (!i[r]) throw new RangeError("Schema is missing its top node type ('" + r + "')");
    if (!i.text) throw new RangeError("Every schema needs a 'text' type");
    for (let s in i.text.attrs) throw new RangeError("The text node type should not have attributes");
    return i;
  }
};
function Dh(n, e, t) {
  let i = t.split("|");
  return (r) => {
    let s = r === null ? "null" : typeof r;
    if (i.indexOf(s) < 0) throw new RangeError(`Expected value of type ${i} for attribute ${e} on type ${n}, got ${s}`);
  };
}
class Ih {
  constructor(e, t, i) {
    this.hasDefault = Object.prototype.hasOwnProperty.call(i, "default"), this.default = i.default, this.validate = typeof i.validate == "string" ? Dh(e, t, i.validate) : i.validate;
  }
  get isRequired() {
    return !this.hasDefault;
  }
}
class _o {
  constructor(e, t, i, r) {
    this.name = e, this.rank = t, this.schema = i, this.spec = r, this.attrs = Sd(e, r.attrs), this.excluded = null;
    let s = wd(this.attrs);
    this.instance = s ? new Xe(this, s) : null;
  }
  create(e = null) {
    return !e && this.instance ? this.instance : new Xe(this, xd(this.attrs, e));
  }
  static compile(e, t) {
    let i = /* @__PURE__ */ Object.create(null), r = 0;
    return e.forEach((s, o) => i[s] = new _o(s, r++, t, o)), i;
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
class so {
  constructor(e) {
    this.linebreakReplacement = null, this.cached = /* @__PURE__ */ Object.create(null);
    let t = this.spec = {};
    for (let r in e) t[r] = e[r];
    t.nodes = nn.from(e.nodes), t.marks = nn.from(e.marks || {}), this.nodes = xa.compile(this.spec.nodes, this), this.marks = _o.compile(this.spec.marks, this);
    let i = /* @__PURE__ */ Object.create(null);
    for (let r in this.nodes) {
      if (r in this.marks) throw new RangeError(r + " can not be both a node and a mark");
      let s = this.nodes[r], o = s.spec.content || "", a = s.spec.marks;
      if (s.contentMatch = i[o] || (i[o] = vr.parse(o, this.nodes)), s.inlineContent = s.contentMatch.inlineContent, s.spec.linebreakReplacement) {
        if (this.linebreakReplacement) throw new RangeError("Multiple linebreak nodes defined");
        if (!s.isInline || !s.isLeaf) throw new RangeError("Linebreak replacement nodes must be inline leaf nodes");
        this.linebreakReplacement = s;
      }
      s.markSet = a == "_" ? null : a ? Wl(this, a.split(" ")) : a == "" || !s.inlineContent ? [] : null;
    }
    for (let r in this.marks) {
      let s = this.marks[r], o = s.spec.excludes;
      s.excluded = o == null ? [s] : o == "" ? [] : Wl(this, o.split(" "));
    }
    this.nodeFromJSON = (r) => hr.fromJSON(this, r), this.markFromJSON = (r) => Xe.fromJSON(this, r), this.topNodeType = this.nodes[this.spec.topNode || "doc"], this.cached.wrappings = /* @__PURE__ */ Object.create(null);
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
    return new go(i, i.defaultAttrs, e, Xe.setFrom(t));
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
function Wl(n, e) {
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
function Rh(n) {
  return n.tag != null;
}
function Ph(n) {
  return n.style != null;
}
class Ui {
  constructor(e, t) {
    this.schema = e, this.rules = t, this.tags = [], this.styles = [];
    let i = this.matchedStyles = [];
    t.forEach((r) => {
      if (Rh(r))
        this.tags.push(r);
      else if (Ph(r)) {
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
    let i = new ql(this, t, !1);
    return i.addAll(e, Xe.none, t.from, t.to), i.finish();
  }
  parseSlice(e, t = {}) {
    let i = new ql(this, t, !0);
    return i.addAll(e, Xe.none, t.from, t.to), J.maxOpen(i.finish());
  }
  matchTag(e, t, i) {
    for (let r = i ? this.tags.indexOf(i) + 1 : 0; r < this.tags.length; r++) {
      let s = this.tags[r];
      if (Fh(e, s.tag) && (s.namespace === void 0 || e.namespaceURI == s.namespace) && (!s.context || t.matchesContext(s.context))) {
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
        i(o = Kl(o)), o.mark || o.ignore || o.clearMark || (o.mark = r);
      });
    }
    for (let r in e.nodes) {
      let s = e.nodes[r].spec.parseDOM;
      s && s.forEach((o) => {
        i(o = Kl(o)), o.node || o.ignore || o.mark || (o.node = r);
      });
    }
    return t;
  }
  static fromSchema(e) {
    return e.cached.domParser || (e.cached.domParser = new Ui(e, Ui.schemaRules(e)));
  }
}
const Md = { address: !0, article: !0, aside: !0, blockquote: !0, body: !0, canvas: !0, dd: !0, div: !0, dl: !0, fieldset: !0, figcaption: !0, figure: !0, footer: !0, form: !0, h1: !0, h2: !0, h3: !0, h4: !0, h5: !0, h6: !0, header: !0, hgroup: !0, hr: !0, li: !0, noscript: !0, ol: !0, output: !0, p: !0, pre: !0, section: !0, table: !0, tfoot: !0, ul: !0 }, Bh = { head: !0, noscript: !0, object: !0, script: !0, style: !0, title: !0 }, Ed = { ol: !0, ul: !0 }, ws = 1, Sa = 2, ps = 4;
function Ul(n, e, t) {
  return e != null ? (e ? ws : 0) | (e === "full" ? Sa : 0) : n && n.whitespace == "pre" ? ws | Sa : t & ~ps;
}
class Xs {
  constructor(e, t, i, r, s, o) {
    this.type = e, this.attrs = t, this.marks = i, this.solid = r, this.options = o, this.content = [], this.activeMarks = Xe.none, this.match = s || (o & ps ? null : e.contentMatch);
  }
  findWrapping(e) {
    if (!this.match) {
      if (!this.type) return [];
      let t = this.type.contentMatch.fillBefore(T.from(e));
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
    if (!(this.options & ws)) {
      let i = this.content[this.content.length - 1], r;
      if (i && i.isText && (r = /[ \t\r\n\u000c]+$/.exec(i.text))) {
        let s = i;
        i.text.length == r[0].length ? this.content.pop() : this.content[this.content.length - 1] = s.withText(s.text.slice(0, s.text.length - r[0].length));
      }
    }
    let t = T.from(this.content);
    return !e && this.match && (t = t.append(this.match.fillBefore(T.empty, !0))), this.type ? this.type.create(this.attrs, t, this.marks) : t;
  }
  inlineContext(e) {
    return this.type ? this.type.inlineContent : this.content.length ? this.content[0].isInline : e.parentNode && !Md.hasOwnProperty(e.parentNode.nodeName.toLowerCase());
  }
}
class ql {
  constructor(e, t, i) {
    this.parser = e, this.options = t, this.isOpen = i, this.open = 0, this.localPreserveWS = !1;
    let r = t.topNode, s, o = Ul(null, t.preserveWhitespace, 0) | (i ? ps : 0);
    r ? s = new Xs(r.type, r.attrs, Xe.none, !0, t.topMatch || r.type.contentMatch, o) : i ? s = new Xs(null, null, Xe.none, !0, null, o) : s = new Xs(e.schema.topNodeType, null, Xe.none, !0, null, o), this.nodes = [s], this.find = t.findPositions, this.needsBlock = !1;
  }
  get top() {
    return this.nodes[this.open];
  }
  addDOM(e, t) {
    e.nodeType == 3 ? this.addTextNode(e, t) : e.nodeType == 1 && this.addElement(e, t);
  }
  addTextNode(e, t) {
    let i = e.nodeValue, r = this.top, s = r.options & Sa ? "full" : this.localPreserveWS || (r.options & ws) > 0, { schema: o } = this.parser;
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
    Ed.hasOwnProperty(o) && this.parser.normalizeLists && zh(e);
    let l = this.options.ruleFromNode && this.options.ruleFromNode(e) || (a = this.parser.matchTag(e, this, i));
    e: if (l ? l.ignore : Bh.hasOwnProperty(o))
      this.findInside(e), this.ignoreFallback(e, t);
    else if (!l || l.skip || l.closeParent) {
      l && l.closeParent ? this.open = Math.max(0, this.open - 1) : l && l.skip.nodeType && (e = l.skip);
      let d, u = this.needsBlock;
      if (Md.hasOwnProperty(o))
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
      let o = Xe.none;
      for (let a of r.concat(e.marks)) (s.type ? s.type.allowsMarkType(a.type) : Hl(a.type, e.type)) && (o = a.addToSet(o));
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
    let a = Ul(e, s, o.options);
    o.options & ps && o.content.length == 0 && (a |= ps);
    let l = Xe.none;
    return i = i.filter((d) => (o.type ? o.type.allowsMarkType(d.type) : Hl(d.type, e)) ? (l = d.addToSet(l), !1) : !0), this.nodes.push(new Xs(e, t, l, r, null, a)), this.open++, i;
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
      this.localPreserveWS && (this.nodes[t].options |= ws);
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
function zh(n) {
  for (let e = n.firstChild, t = null; e; e = e.nextSibling) {
    let i = e.nodeType == 1 ? e.nodeName.toLowerCase() : null;
    i && Ed.hasOwnProperty(i) && t ? (t.appendChild(e), e = t) : i == "li" ? t = e : i && (t = null);
  }
}
function Fh(n, e) {
  return (n.matches || n.msMatchesSelector || n.webkitMatchesSelector || n.mozMatchesSelector).call(n, e);
}
function Kl(n) {
  let e = {};
  for (let t in n) e[t] = n[t];
  return e;
}
function Hl(n, e) {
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
class xr {
  constructor(e, t) {
    this.nodes = e, this.marks = t;
  }
  serializeFragment(e, t = {}, i) {
    i || (i = Qs(t).createDocumentFragment());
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
    if (e.isText) return Qs(t).createTextNode(e.text);
    let { dom: i, contentDOM: r } = oo(Qs(t), this.nodes[e.type.name](e), null, e.attrs);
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
    return r && oo(Qs(i), r(e, t), null, e.attrs);
  }
  static renderSpec(e, t, i = null, r) {
    return typeof t == "string" ? { dom: e.createTextNode(t) } : oo(e, t, i, r);
  }
  static fromSchema(e) {
    return e.cached.domSerializer || (e.cached.domSerializer = new xr(this.nodesFromSchema(e), this.marksFromSchema(e)));
  }
  static nodesFromSchema(e) {
    let t = Jl(e.nodes);
    return t.text || (t.text = (i) => i.text), t;
  }
  static marksFromSchema(e) {
    return Jl(e.marks);
  }
}
function Jl(n) {
  let e = {};
  for (let t in n) {
    let i = n[t].spec.toDOM;
    i && (e[t] = i);
  }
  return e;
}
function Qs(n) {
  return n.document || window.document;
}
const Gl = /* @__PURE__ */ new WeakMap();
function Lh(n) {
  let e = Gl.get(n);
  return e === void 0 && Gl.set(n, e = Vh(n)), e;
}
function Vh(n) {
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
function oo(n, e, t, i) {
  if (e.nodeType == 1) return { dom: e };
  if (e.dom && e.dom.nodeType == 1) return e;
  let r = e[0], s;
  if (typeof r != "string") throw new RangeError("Invalid array passed to renderSpec");
  if (i && (s = Lh(i)) && s.indexOf(e) > -1) throw new RangeError("Using an array from an attribute object as a DOM spec. This may be an attempted cross site scripting attack.");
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
      let { dom: p, contentDOM: m } = oo(n, h, t, i);
      if (l.appendChild(p), m) {
        if (a) throw new RangeError("Multiple content holes");
        a = m;
      }
    }
  }
  return { dom: l, contentDOM: a };
}
const Nd = 65535, Td = Math.pow(2, 16);
function jh(n, e) {
  return n + e * Td;
}
function Yl(n) {
  return n & Nd;
}
function Wh(n) {
  return (n - (n & Nd)) / Td;
}
const _d = 1, Od = 2, ao = 4, Ad = 8;
class Ca {
  constructor(e, t, i) {
    this.pos = e, this.delInfo = t, this.recover = i;
  }
  get deleted() {
    return (this.delInfo & Ad) > 0;
  }
  get deletedBefore() {
    return (this.delInfo & (_d | ao)) > 0;
  }
  get deletedAfter() {
    return (this.delInfo & (Od | ao)) > 0;
  }
  get deletedAcross() {
    return (this.delInfo & ao) > 0;
  }
}
class Dn {
  constructor(e, t = !1) {
    if (this.ranges = e, this.inverted = t, !e.length && Dn.empty) return Dn.empty;
  }
  recover(e) {
    let t = 0, i = Yl(e);
    if (!this.inverted) for (let r = 0; r < i; r++) t += this.ranges[r * 3 + 2] - this.ranges[r * 3 + 1];
    return this.ranges[i * 3] + t + Wh(e);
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
        let m = e == (t < 0 ? l : f) ? null : jh(a / 3, e - l), b = 0;
        return d && (b |= e == l ? Od : e == f ? _d : ao, (t < 0 ? e != l : e != f) && (b |= Ad)), new Ca(p, b, m);
      }
      r += u - d;
    }
    return i ? e + r : new Ca(e + r, 0, null);
  }
  touches(e, t) {
    let i = 0, r = Yl(t), s = this.inverted ? 2 : 1, o = this.inverted ? 1 : 2;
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
    return new Dn(this.ranges, !this.inverted);
  }
  toString() {
    return (this.inverted ? "-" : "") + JSON.stringify(this.ranges);
  }
  static offset(e) {
    return e == 0 ? Dn.empty : new Dn(e < 0 ? [0, -e, 0] : [0, 0, e]);
  }
}
Dn.empty = new Dn([]);
class xs {
  constructor(e, t, i = 0, r = e ? e.length : 0) {
    this.mirror = t, this.from = i, this.to = r, this._maps = e || [], this.ownData = !(e || t);
  }
  get maps() {
    return this._maps;
  }
  slice(e = 0, t = this.maps.length) {
    return new xs(this._maps, this.mirror, e, t);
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
    let e = new xs();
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
class qt {
  getMap() {
    return Dn.empty;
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
class _t {
  constructor(e, t) {
    this.doc = e, this.failed = t;
  }
  static ok(e) {
    return new _t(e, null);
  }
  static fail(e) {
    return new _t(null, e);
  }
  static fromReplace(e, t, i, r) {
    try {
      return _t.ok(e.replace(t, i, r));
    } catch (s) {
      if (s instanceof ys) return _t.fail(s.message);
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
  return T.fromArray(i);
}
class xi extends qt {
  constructor(e, t, i) {
    super(), this.from = e, this.to = t, this.mark = i;
  }
  apply(e) {
    let t = e.slice(this.from, this.to), i = e.resolve(this.from), r = i.node(i.sharedDepth(this.to)), s = new J(qa(t.content, (o, a) => !o.isAtom || !a.type.allowsMarkType(this.mark.type) ? o : o.mark(this.mark.addToSet(o.marks)), r), t.openStart, t.openEnd);
    return _t.fromReplace(e, this.from, this.to, s);
  }
  invert(e) {
    let t = [];
    return e.nodesBetween(this.from, this.to, (i, r) => {
      if (i.isInline && i.isAtom) {
        let s = this.mark.addToSet(i.marks);
        if (!Xe.sameSet(s, i.marks)) {
          let o = Math.max(this.from, r), a = Math.min(this.to, r + i.nodeSize);
          vo(fi, o, a, this.mark, t);
          for (let l of i.marks) l.isInSet(s) || vo(xi, o, a, l, t);
        }
      }
    }), t.length == 1 ? t[0] : new pr(t);
  }
  map(e) {
    let t = e.map(this.from, 1), i = e.map(this.to, -1);
    return t >= i ? null : new xi(t, i, this.mark);
  }
  merge(e) {
    return e instanceof xi && e.mark.eq(this.mark) && this.from <= e.to && this.to >= e.from ? new xi(Math.min(this.from, e.from), Math.max(this.to, e.to), this.mark) : null;
  }
  toJSON() {
    return { stepType: "addMark", mark: this.mark.toJSON(), from: this.from, to: this.to };
  }
  static fromJSON(e, t) {
    if (typeof t.from != "number" || typeof t.to != "number") throw new RangeError("Invalid input for AddMarkStep.fromJSON");
    return new xi(t.from, t.to, e.markFromJSON(t.mark));
  }
}
qt.jsonID("addMark", xi);
class fi extends qt {
  constructor(e, t, i) {
    super(), this.from = e, this.to = t, this.mark = i;
  }
  apply(e) {
    let t = e.slice(this.from, this.to), i = new J(qa(t.content, (r) => r.mark(this.mark.removeFromSet(r.marks)), e), t.openStart, t.openEnd);
    return _t.fromReplace(e, this.from, this.to, i);
  }
  invert(e) {
    let t = [];
    return e.nodesBetween(this.from, this.to, (i, r) => {
      i.isInline && i.isAtom && this.mark.isInSet(i.marks) && vo(xi, Math.max(this.from, r), Math.min(this.to, r + i.nodeSize), this.mark, t);
    }), t.length == 1 ? t[0] : new pr(t);
  }
  map(e) {
    let t = e.map(this.from, 1), i = e.map(this.to, -1);
    return t >= i ? null : new fi(t, i, this.mark);
  }
  merge(e) {
    return e instanceof fi && e.mark.eq(this.mark) && this.from <= e.to && this.to >= e.from ? new fi(Math.min(this.from, e.from), Math.max(this.to, e.to), this.mark) : null;
  }
  toJSON() {
    return { stepType: "removeMark", mark: this.mark.toJSON(), from: this.from, to: this.to };
  }
  static fromJSON(e, t) {
    if (typeof t.from != "number" || typeof t.to != "number") throw new RangeError("Invalid input for RemoveMarkStep.fromJSON");
    return new fi(t.from, t.to, e.markFromJSON(t.mark));
  }
}
qt.jsonID("removeMark", fi);
function vo(n, e, t, i, r) {
  let s = r.length ? r[r.length - 1] : null;
  s && s instanceof n && s.to == e && s.mark.eq(i) ? r[r.length - 1] = new n(s.from, t, i) : r.push(new n(e, t, i));
}
class pr extends qt {
  constructor(e) {
    super(), this.steps = e;
  }
  apply(e) {
    for (let t of this.steps) {
      let i = t.apply(e);
      if (!i.doc) return i;
      e = i.doc;
    }
    return new _t(e, null);
  }
  invert(e) {
    return new pr(this.steps.map((t) => t.invert(e)));
  }
  map(e) {
    let t = [];
    for (let i of this.steps) {
      let r = i.map(e);
      r && t.push(r);
    }
    return t.length ? new pr(t) : null;
  }
  toJSON() {
    return { stepType: "markSet", steps: this.steps.map((e) => e.toJSON()) };
  }
  static fromJSON(e, t) {
    if (!Array.isArray(t.steps) || !t.steps.every((i) => i.stepType == "addMark" || i.stepType == "removeMark")) throw new RangeError("Invalid JSON for MarkSetStep");
    return new pr(t.steps.map((i) => qt.fromJSON(e, i)));
  }
}
qt.jsonID("markSet", pr);
class Wi extends qt {
  constructor(e, t) {
    super(), this.pos = e, this.mark = t;
  }
  apply(e) {
    let t = e.nodeAt(this.pos);
    if (!t) return _t.fail("No node at mark step's position");
    let i = t.type.create(t.attrs, null, this.mark.addToSet(t.marks));
    return _t.fromReplace(e, this.pos, this.pos + 1, new J(T.from(i), 0, t.isLeaf ? 0 : 1));
  }
  invert(e) {
    let t = e.nodeAt(this.pos);
    if (t) {
      let i = this.mark.addToSet(t.marks);
      if (i.length == t.marks.length) {
        for (let r = 0; r < t.marks.length; r++) if (!t.marks[r].isInSet(i)) return new Wi(this.pos, t.marks[r]);
        return new Wi(this.pos, this.mark);
      }
    }
    return new br(this.pos, this.mark);
  }
  map(e) {
    let t = e.mapResult(this.pos, 1);
    return t.deletedAfter ? null : new Wi(t.pos, this.mark);
  }
  toJSON() {
    return { stepType: "addNodeMark", pos: this.pos, mark: this.mark.toJSON() };
  }
  static fromJSON(e, t) {
    if (typeof t.pos != "number") throw new RangeError("Invalid input for AddNodeMarkStep.fromJSON");
    return new Wi(t.pos, e.markFromJSON(t.mark));
  }
}
qt.jsonID("addNodeMark", Wi);
class br extends qt {
  constructor(e, t) {
    super(), this.pos = e, this.mark = t;
  }
  apply(e) {
    let t = e.nodeAt(this.pos);
    if (!t) return _t.fail("No node at mark step's position");
    let i = t.type.create(t.attrs, null, this.mark.removeFromSet(t.marks));
    return _t.fromReplace(e, this.pos, this.pos + 1, new J(T.from(i), 0, t.isLeaf ? 0 : 1));
  }
  invert(e) {
    let t = e.nodeAt(this.pos);
    return !t || !this.mark.isInSet(t.marks) ? this : new Wi(this.pos, this.mark);
  }
  map(e) {
    let t = e.mapResult(this.pos, 1);
    return t.deletedAfter ? null : new br(t.pos, this.mark);
  }
  toJSON() {
    return { stepType: "removeNodeMark", pos: this.pos, mark: this.mark.toJSON() };
  }
  static fromJSON(e, t) {
    if (typeof t.pos != "number") throw new RangeError("Invalid input for RemoveNodeMarkStep.fromJSON");
    return new br(t.pos, e.markFromJSON(t.mark));
  }
}
qt.jsonID("removeNodeMark", br);
class Tt extends qt {
  constructor(e, t, i, r = !1) {
    super(), this.from = e, this.to = t, this.slice = i, this.structure = r;
  }
  apply(e) {
    return this.structure && Ma(e, this.from, this.to) ? _t.fail("Structure replace would overwrite content") : _t.fromReplace(e, this.from, this.to, this.slice);
  }
  getMap() {
    return new Dn([this.from, this.to - this.from, this.slice.size]);
  }
  invert(e) {
    return new Tt(this.from, this.from + this.slice.size, e.slice(this.from, this.to));
  }
  map(e) {
    let t = e.mapResult(this.to, -1), i = this.from == this.to && Tt.MAP_BIAS < 0 ? t : e.mapResult(this.from, 1);
    return i.deletedAcross && t.deletedAcross ? null : new Tt(i.pos, Math.max(i.pos, t.pos), this.slice, this.structure);
  }
  merge(e) {
    if (!(e instanceof Tt) || e.structure || this.structure) return null;
    if (this.from + this.slice.size == e.from && !this.slice.openEnd && !e.slice.openStart) {
      let t = this.slice.size + e.slice.size == 0 ? J.empty : new J(this.slice.content.append(e.slice.content), this.slice.openStart, e.slice.openEnd);
      return new Tt(this.from, this.to + (e.to - e.from), t, this.structure);
    } else if (e.to == this.from && !this.slice.openStart && !e.slice.openEnd) {
      let t = this.slice.size + e.slice.size == 0 ? J.empty : new J(e.slice.content.append(this.slice.content), e.slice.openStart, this.slice.openEnd);
      return new Tt(e.from, this.to, t, this.structure);
    } else
      return null;
  }
  toJSON() {
    let e = { stepType: "replace", from: this.from, to: this.to };
    return this.slice.size && (e.slice = this.slice.toJSON()), this.structure && (e.structure = !0), e;
  }
  static fromJSON(e, t) {
    if (typeof t.from != "number" || typeof t.to != "number") throw new RangeError("Invalid input for ReplaceStep.fromJSON");
    return new Tt(t.from, t.to, J.fromJSON(e, t.slice), !!t.structure);
  }
}
Tt.MAP_BIAS = 1;
qt.jsonID("replace", Tt);
class Zt extends qt {
  constructor(e, t, i, r, s, o, a = !1) {
    super(), this.from = e, this.to = t, this.gapFrom = i, this.gapTo = r, this.slice = s, this.insert = o, this.structure = a;
  }
  apply(e) {
    if (this.structure && (Ma(e, this.from, this.gapFrom) || Ma(e, this.gapTo, this.to))) return _t.fail("Structure gap-replace would overwrite content");
    let t = e.slice(this.gapFrom, this.gapTo);
    if (t.openStart || t.openEnd) return _t.fail("Gap is not a flat range");
    let i = this.slice.insertAt(this.insert, t.content);
    return i ? _t.fromReplace(e, this.from, this.to, i) : _t.fail("Content does not fit in gap");
  }
  getMap() {
    return new Dn([this.from, this.gapFrom - this.from, this.insert, this.gapTo, this.to - this.gapTo, this.slice.size - this.insert]);
  }
  invert(e) {
    let t = this.gapTo - this.gapFrom;
    return new Zt(this.from, this.from + this.slice.size + t, this.from + this.insert, this.from + this.insert + t, e.slice(this.from, this.to).removeBetween(this.gapFrom - this.from, this.gapTo - this.from), this.gapFrom - this.from, this.structure);
  }
  map(e) {
    let t = e.mapResult(this.from, 1), i = e.mapResult(this.to, -1), r = this.from == this.gapFrom ? t.pos : e.map(this.gapFrom, -1), s = this.to == this.gapTo ? i.pos : e.map(this.gapTo, 1);
    return t.deletedAcross && i.deletedAcross || r < t.pos || s > i.pos ? null : new Zt(t.pos, i.pos, r, s, this.slice, this.insert, this.structure);
  }
  toJSON() {
    let e = { stepType: "replaceAround", from: this.from, to: this.to, gapFrom: this.gapFrom, gapTo: this.gapTo, insert: this.insert };
    return this.slice.size && (e.slice = this.slice.toJSON()), this.structure && (e.structure = !0), e;
  }
  static fromJSON(e, t) {
    if (typeof t.from != "number" || typeof t.to != "number" || typeof t.gapFrom != "number" || typeof t.gapTo != "number" || typeof t.insert != "number") throw new RangeError("Invalid input for ReplaceAroundStep.fromJSON");
    return new Zt(t.from, t.to, t.gapFrom, t.gapTo, J.fromJSON(e, t.slice), t.insert, !!t.structure);
  }
}
qt.jsonID("replaceAround", Zt);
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
function Uh(n, e, t, i) {
  let r = [];
  n.doc.nodesBetween(e, t, (s, o, a) => {
    if (!s.isInline) return;
    let l = s.marks;
    if (!i.isInSet(l) && a.type.allowsMarkType(i.type)) {
      let d = Math.max(o, e), u = Math.min(o + s.nodeSize, t);
      vo(xi, d, u, i, r);
    }
  }), r.forEach((s) => n.step(s));
}
function qh(n, e, t, i) {
  let r = [], s = 0;
  n.doc.nodesBetween(e, t, (o, a) => {
    if (!o.isInline || !o.isAtom) return;
    s++;
    let l = null;
    if (i instanceof _o) {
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
  }), r.forEach((o) => n.step(new fi(o.from, o.to, o.style)));
}
function Ka(n, e, t, i = t.contentMatch, r = !0) {
  let s = n.doc.nodeAt(e), o = [], a = e + 1;
  for (let l = 0; l < s.childCount; l++) {
    let d = s.child(l), u = a + d.nodeSize, f = i.matchType(d.type);
    if (!f)
      o.push(new Tt(a, u, J.empty));
    else {
      i = f;
      for (let h = 0; h < d.marks.length; h++) t.allowsMarkType(d.marks[h].type) || n.step(new fi(a, u, d.marks[h]));
      if (r && d.isText && t.whitespace != "pre") {
        let h, p = /\r?\n|\r/g, m;
        for (; h = p.exec(d.text); )
          m || (m = new J(T.from(t.schema.text(" ", t.allowedMarks(d.marks))), 0, 0)), o.push(new Tt(a + h.index, a + h.index + h[0].length, m));
      }
    }
    a = u;
  }
  if (!i.validEnd) {
    let l = i.fillBefore(T.empty, !0);
    n.replace(a, a, new J(l, 0, 0));
  }
  for (let l = o.length - 1; l >= 0; l--) n.step(o[l]);
}
function Kh(n, e, t) {
  return (e == 0 || n.canReplace(e, n.childCount)) && (t == n.childCount || n.canReplace(0, t));
}
function Jr(n) {
  let t = n.parent.content.cutByIndex(n.startIndex, n.endIndex);
  for (let i = n.depth, r = 0, s = 0; ; --i) {
    let o = n.$from.node(i), a = n.$from.index(i) + r, l = n.$to.indexAfter(i) - s;
    if (i < n.depth && o.canReplace(a, l, t)) return i;
    if (i == 0 || o.type.spec.isolating || !Kh(o, a, l)) break;
    a && (r = 1), l < o.childCount && (s = 1);
  }
  return null;
}
function Hh(n, e, t) {
  let { $from: i, $to: r, depth: s } = e, o = i.before(s + 1), a = r.after(s + 1), l = o, d = a, u = T.empty, f = 0;
  for (let m = s, b = !1; m > t; m--) b || i.index(m) > 0 ? (b = !0, u = T.from(i.node(m).copy(u)), f++) : l--;
  let h = T.empty, p = 0;
  for (let m = s, b = !1; m > t; m--) b || r.after(m + 1) < r.end(m) ? (b = !0, h = T.from(r.node(m).copy(h)), p++) : d++;
  n.step(new Zt(l, d, o, a, new J(u.append(h), f, p), u.size - f, !0));
}
function Ha(n, e, t = null, i = n) {
  let r = Jh(n, e), s = r && Gh(i, e);
  return s ? r.map(Xl).concat({ type: e, attrs: t }).concat(s.map(Xl)) : null;
}
function Xl(n) {
  return { type: n, attrs: null };
}
function Jh(n, e) {
  let { parent: t, startIndex: i, endIndex: r } = n, s = t.contentMatchAt(i).findWrapping(e);
  if (!s) return null;
  let o = s.length ? s[0] : e;
  return t.canReplaceWith(i, r, o) ? s : null;
}
function Gh(n, e) {
  let { parent: t, startIndex: i, endIndex: r } = n, s = t.child(i), o = e.contentMatch.findWrapping(s.type);
  if (!o) return null;
  let l = (o.length ? o[o.length - 1] : e).contentMatch;
  for (let d = i; l && d < r; d++) l = l.matchType(t.child(d).type);
  return !l || !l.validEnd ? null : o;
}
function Yh(n, e, t) {
  let i = T.empty;
  for (let o = t.length - 1; o >= 0; o--) {
    if (i.size) {
      let a = t[o].type.contentMatch.matchFragment(i);
      if (!a || !a.validEnd) throw new RangeError("Wrapper type given to Transform.wrap does not form valid content of its parent wrapper");
    }
    i = T.from(t[o].type.create(t[o].attrs, i));
  }
  let r = e.start, s = e.end;
  n.step(new Zt(r, s, r, s, new J(i, 0, 0), t.length, !0));
}
function Xh(n, e, t, i, r) {
  if (!i.isTextblock) throw new RangeError("Type given to setBlockType should be a textblock");
  let s = n.steps.length;
  n.doc.nodesBetween(e, t, (o, a) => {
    let l = typeof r == "function" ? r(o) : r;
    if (o.isTextblock && !o.hasMarkup(i, l) && Qh(n.doc, n.mapping.slice(s).map(a), i)) {
      let d = null;
      if (i.schema.linebreakReplacement) {
        let p = i.whitespace == "pre", m = !!i.contentMatch.matchType(i.schema.linebreakReplacement);
        p && !m ? d = !1 : !p && m && (d = !0);
      }
      d === !1 && Id(n, o, a, s), Ka(n, n.mapping.slice(s).map(a, 1), i, void 0, d === null);
      let u = n.mapping.slice(s), f = u.map(a, 1), h = u.map(a + o.nodeSize, 1);
      return n.step(new Zt(f, h, f + 1, h - 1, new J(T.from(i.create(l, null, o.marks)), 0, 0), 1, !0)), d === !0 && Dd(n, o, a, s), !1;
    }
  });
}
function Dd(n, e, t, i) {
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
function Id(n, e, t, i) {
  e.forEach((r, s) => {
    if (r.type == r.type.schema.linebreakReplacement) {
      let o = n.mapping.slice(i).map(t + 1 + s);
      n.replaceWith(o, o + 1, e.type.schema.text(`
`));
    }
  });
}
function Qh(n, e, t) {
  let i = n.resolve(e), r = i.index();
  return i.parent.canReplaceWith(r, r + 1, t);
}
function Zh(n, e, t, i, r) {
  let s = n.doc.nodeAt(e);
  if (!s) throw new RangeError("No node at given position");
  t || (t = s.type);
  let o = t.create(i, null, r || s.marks);
  if (s.isLeaf) return n.replaceWith(e, e + s.nodeSize, o);
  if (!t.validContent(s.content)) throw new RangeError("Invalid content for node type " + t.name);
  n.step(new Zt(e, e + s.nodeSize, e + 1, e + s.nodeSize - 1, new J(T.from(o), 0, 0), 1, !0));
}
function Ei(n, e, t = 1, i) {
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
function $h(n, e, t = 1, i) {
  let r = n.doc.resolve(e), s = T.empty, o = T.empty;
  for (let a = r.depth, l = r.depth - t, d = t - 1; a > l; a--, d--) {
    s = T.from(r.node(a).copy(s));
    let u = i && i[d];
    o = T.from(u ? u.type.create(u.attrs, o) : r.node(a).copy(o));
  }
  n.step(new Tt(e, e, new J(s.append(o), t, t), !0));
}
function Xi(n, e) {
  let t = n.resolve(e), i = t.index();
  return Rd(t.nodeBefore, t.nodeAfter) && t.parent.canReplace(i, i + 1);
}
function ep(n, e) {
  e.content.size || n.type.compatibleContent(e.type);
  let t = n.contentMatchAt(n.childCount), { linebreakReplacement: i } = n.type.schema;
  for (let r = 0; r < e.childCount; r++) {
    let s = e.child(r), o = s.type == i ? n.type.schema.nodes.text : s.type;
    if (t = t.matchType(o), !t || !n.type.allowsMarks(s.marks)) return !1;
  }
  return t.validEnd;
}
function Rd(n, e) {
  return !!(n && e && !n.isLeaf && ep(n, e));
}
function Oo(n, e, t = -1) {
  let i = n.resolve(e);
  for (let r = i.depth; ; r--) {
    let s, o, a = i.index(r);
    if (r == i.depth ? (s = i.nodeBefore, o = i.nodeAfter) : t > 0 ? (s = i.node(r + 1), a++, o = i.node(r).maybeChild(a)) : (s = i.node(r).maybeChild(a - 1), o = i.node(r + 1)), s && !s.isTextblock && Rd(s, o) && i.node(r).canReplace(a, a + 1)) return e;
    if (r == 0) break;
    e = t < 0 ? i.before(r) : i.after(r);
  }
}
function tp(n, e, t) {
  let i = null, { linebreakReplacement: r } = n.doc.type.schema, s = n.doc.resolve(e - t), o = s.node().type;
  if (r && o.inlineContent) {
    let u = o.whitespace == "pre", f = !!o.contentMatch.matchType(r);
    u && !f ? i = !1 : !u && f && (i = !0);
  }
  let a = n.steps.length;
  if (i === !1) {
    let u = n.doc.resolve(e + t);
    Id(n, u.node(), u.before(), a);
  }
  o.inlineContent && Ka(n, e + t - 1, o, s.node().contentMatchAt(s.index()), i == null);
  let l = n.mapping.slice(a), d = l.map(e - t);
  if (n.step(new Tt(d, l.map(e + t, -1), J.empty, !0)), i === !0) {
    let u = n.doc.resolve(d);
    Dd(n, u.node(), u.before(), n.steps.length);
  }
  return n;
}
function np(n, e, t) {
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
function ip(n, e, t) {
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
function Ao(n, e, t = e, i = J.empty) {
  if (e == t && !i.size) return null;
  let r = n.resolve(e), s = n.resolve(t);
  return Pd(r, s, i) ? new Tt(e, t, i) : new rp(r, s, i).fit();
}
function Pd(n, e, t) {
  return !t.openStart && !t.openEnd && n.start() == e.start() && n.parent.canReplace(n.index(), e.index(), t.content);
}
class rp {
  constructor(e, t, i) {
    this.$from = e, this.$to = t, this.unplaced = i, this.frontier = [], this.placed = T.empty;
    for (let r = 0; r <= e.depth; r++) {
      let s = e.node(r);
      this.frontier.push({ type: s.type, match: s.contentMatchAt(e.indexAfter(r)) });
    }
    for (let r = e.depth; r > 0; r--) this.placed = T.from(e.node(r).copy(this.placed));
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
    let l = new J(s, o, a);
    return e > -1 ? new Zt(i.pos, e, this.$to.pos, this.$to.end(), l, t) : l.size || i.pos != this.$to.pos ? new Tt(i.pos, r.pos, l) : null;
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
        i ? (s = Ql(this.unplaced.content, i - 1).firstChild, r = s.content) : r = this.unplaced.content;
        let o = r.firstChild;
        for (let a = this.depth; a >= 0; a--) {
          let { type: l, match: d } = this.frontier[a], u, f = null;
          if (t == 1 && (o ? d.matchType(o.type) || (f = d.fillBefore(T.from(o), !1)) : s && l.compatibleContent(s.type))) return { sliceDepth: i, frontierDepth: a, parent: s, inject: f };
          if (t == 2 && o && (u = d.findWrapping(o.type))) return { sliceDepth: i, frontierDepth: a, parent: s, wrap: u };
          if (s && d.matchType(s.type)) break;
        }
      }
  }
  openMore() {
    let { content: e, openStart: t, openEnd: i } = this.unplaced;
    return Zl(e, -1) <= t ? !1 : (this.unplaced.size > 1 && Zl(e, 1) > i && i++, this.unplaced = new J(e, t + 1, i), !0);
  }
  dropNode() {
    let { content: e, openStart: t, openEnd: i } = this.unplaced, r = Ql(e, t);
    if (r.childCount <= 1 && t > 0) {
      let s = e.size - t <= t + r.size;
      this.unplaced = new J(as(e, t - 1, 1), t - 1, s ? t - 1 : i);
    } else
      this.unplaced = new J(as(e, t, 1), t, i);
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
      d++, (d > 1 || l == 0 || b.content.size) && (f = k, u.push(Bd(b.mark(h.allowedMarks(b.marks)), d == 1 ? l : 0, d == a.childCount ? p : -1)));
    }
    let m = d == a.childCount;
    m || (p = -1), this.placed = ls(this.placed, t, T.from(u)), this.frontier[t].match = f, m && p < 0 && i && i.type == this.frontier[this.depth].type && this.frontier.length > 1 && this.closeFrontierNode();
    for (let b = 0, k = a; b < p; b++) {
      let w = k.lastChild;
      this.frontier.push({ type: w.type, match: w.contentMatchAt(w.childCount) }), k = w.content;
    }
    this.unplaced = m ? e == 0 ? J.empty : new J(as(o.content, e - 1, 1), e - 1, p < 0 ? o.openEnd : e - 1) : new J(as(o.content, e, d), o.openStart, o.openEnd);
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
    t.fit.childCount && (this.placed = ls(this.placed, t.depth, t.fit)), e = t.move;
    for (let i = t.depth + 1; i <= e.depth; i++) {
      let r = e.node(i), s = r.type.contentMatch.fillBefore(r.content, !0, e.index(i));
      this.openFrontierNode(r.type, r.attrs, s);
    }
    return e;
  }
  openFrontierNode(e, t = null, i) {
    let r = this.frontier[this.depth];
    r.match = r.match.matchType(e), this.placed = ls(this.placed, this.depth, T.from(e.create(t, i))), this.frontier.push({ type: e, match: e.contentMatch });
  }
  closeFrontierNode() {
    let t = this.frontier.pop().match.fillBefore(T.empty, !0);
    t.childCount && (this.placed = ls(this.placed, this.frontier.length, t));
  }
}
function as(n, e, t) {
  return e == 0 ? n.cutByIndex(t, n.childCount) : n.replaceChild(0, n.firstChild.copy(as(n.firstChild.content, e - 1, t)));
}
function ls(n, e, t) {
  return e == 0 ? n.append(t) : n.replaceChild(n.childCount - 1, n.lastChild.copy(ls(n.lastChild.content, e - 1, t)));
}
function Ql(n, e) {
  for (let t = 0; t < e; t++) n = n.firstChild.content;
  return n;
}
function Bd(n, e, t) {
  if (e <= 0) return n;
  let i = n.content;
  return e > 1 && (i = i.replaceChild(0, Bd(i.firstChild, e - 1, i.childCount == 1 ? t - 1 : 0))), e > 0 && (i = n.type.contentMatch.fillBefore(i).append(i), t <= 0 && (i = i.append(n.type.contentMatch.matchFragment(i).fillBefore(T.empty, !0)))), n.copy(i);
}
function sa(n, e, t, i, r) {
  let s = n.node(e), o = r ? n.indexAfter(e) : n.index(e);
  if (o == s.childCount && !t.compatibleContent(s.type)) return null;
  let a = i.fillBefore(s.content, !0, o);
  return a && !sp(t, s.content, o) ? a : null;
}
function sp(n, e, t) {
  for (let i = t; i < e.childCount; i++) if (!n.allowsMarks(e.child(i).marks)) return !0;
  return !1;
}
function op(n) {
  return n.spec.defining || n.spec.definingForContent;
}
function Zl(n, e) {
  for (let t = 0; ; t++) {
    let i = e < 0 ? n.firstChild : n.lastChild;
    if (!i || i.isAtom) return t;
    n = i.content;
  }
}
function ap(n, e, t, i) {
  if (!i.size) return n.deleteRange(e, t);
  let r = n.doc.resolve(e), s = n.doc.resolve(t);
  if (Pd(r, s, i)) return n.step(new Tt(e, t, i));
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
    let p = d[h], m = op(p.type);
    if (m && !p.sameMarkup(r.node(Math.abs(a) - 1))) u = h;
    else if (m || !p.type.isTextblock) break;
  }
  for (let h = i.openStart; h >= 0; h--) {
    let p = (h + u + 1) % (i.openStart + 1), m = d[p];
    if (m)
      for (let b = 0; b < o.length; b++) {
        let k = o[(b + l) % o.length], w = !0;
        k < 0 && (w = !1, k = -k);
        let B = r.node(k - 1), L = r.index(k - 1);
        if (B.canReplaceWith(L, L, m.type, m.marks)) return n.replace(r.before(k), w ? s.after(k) : t, new J(zd(i.content, 0, i.openStart, p), p, i.openEnd));
      }
  }
  let f = n.steps.length;
  for (let h = o.length - 1; h >= 0 && (n.replace(e, t, i), !(n.steps.length > f)); h--) {
    let p = o[h];
    p < 0 || (e = r.before(p), t = s.after(p));
  }
}
function zd(n, e, t, i, r) {
  if (e < t) {
    let s = n.firstChild;
    n = n.replaceChild(0, s.copy(zd(s.content, e + 1, t, i, s)));
  }
  if (e > i) {
    let s = r.contentMatchAt(0), o = s.fillBefore(n).append(n);
    n = o.append(s.matchFragment(o).fillBefore(T.empty, !0));
  }
  return n;
}
function lp(n, e, t, i) {
  if (!i.isInline && e == t && n.doc.resolve(e).parent.content.size) {
    let r = np(n.doc, e, i.type);
    r != null && (e = t = r);
  }
  n.replaceRange(e, t, new J(T.from(i), 0, 0));
}
function cp(n, e, t) {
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
class Fr extends qt {
  constructor(e, t, i) {
    super(), this.pos = e, this.attr = t, this.value = i;
  }
  apply(e) {
    let t = e.nodeAt(this.pos);
    if (!t) return _t.fail("No node at attribute step's position");
    let i = /* @__PURE__ */ Object.create(null);
    for (let s in t.attrs) i[s] = t.attrs[s];
    i[this.attr] = this.value;
    let r = t.type.create(i, null, t.marks);
    return _t.fromReplace(e, this.pos, this.pos + 1, new J(T.from(r), 0, t.isLeaf ? 0 : 1));
  }
  getMap() {
    return Dn.empty;
  }
  invert(e) {
    return new Fr(this.pos, this.attr, e.nodeAt(this.pos).attrs[this.attr]);
  }
  map(e) {
    let t = e.mapResult(this.pos, 1);
    return t.deletedAfter ? null : new Fr(t.pos, this.attr, this.value);
  }
  toJSON() {
    return { stepType: "attr", pos: this.pos, attr: this.attr, value: this.value };
  }
  static fromJSON(e, t) {
    if (typeof t.pos != "number" || typeof t.attr != "string") throw new RangeError("Invalid input for AttrStep.fromJSON");
    return new Fr(t.pos, t.attr, t.value);
  }
}
qt.jsonID("attr", Fr);
class Ss extends qt {
  constructor(e, t) {
    super(), this.attr = e, this.value = t;
  }
  apply(e) {
    let t = /* @__PURE__ */ Object.create(null);
    for (let r in e.attrs) t[r] = e.attrs[r];
    t[this.attr] = this.value;
    let i = e.type.create(t, e.content, e.marks);
    return _t.ok(i);
  }
  getMap() {
    return Dn.empty;
  }
  invert(e) {
    return new Ss(this.attr, e.attrs[this.attr]);
  }
  map(e) {
    return this;
  }
  toJSON() {
    return { stepType: "docAttr", attr: this.attr, value: this.value };
  }
  static fromJSON(e, t) {
    if (typeof t.attr != "string") throw new RangeError("Invalid input for DocAttrStep.fromJSON");
    return new Ss(t.attr, t.value);
  }
}
qt.jsonID("docAttr", Ss);
let jr = class extends Error {
};
jr = function n(e) {
  let t = Error.call(this, e);
  return t.__proto__ = n.prototype, t;
};
jr.prototype = Object.create(Error.prototype);
jr.prototype.constructor = jr;
jr.prototype.name = "TransformError";
class Ld {
  constructor(e) {
    this.doc = e, this.steps = [], this.docs = [], this.mapping = new xs();
  }
  get before() {
    return this.docs.length ? this.docs[0] : this.doc;
  }
  step(e) {
    let t = this.maybeStep(e);
    if (t.failed) throw new jr(t.failed);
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
  replace(e, t = e, i = J.empty) {
    let r = Ao(this.doc, e, t, i);
    return r && this.step(r), this;
  }
  replaceWith(e, t, i) {
    return this.replace(e, t, new J(T.from(i), 0, 0));
  }
  delete(e, t) {
    return this.replace(e, t, J.empty);
  }
  insert(e, t) {
    return this.replaceWith(e, e, t);
  }
  replaceRange(e, t, i) {
    return ap(this, e, t, i), this;
  }
  replaceRangeWith(e, t, i) {
    return lp(this, e, t, i), this;
  }
  deleteRange(e, t) {
    return cp(this, e, t), this;
  }
  lift(e, t) {
    return Hh(this, e, t), this;
  }
  join(e, t = 1) {
    return tp(this, e, t), this;
  }
  wrap(e, t) {
    return Yh(this, e, t), this;
  }
  setBlockType(e, t = e, i, r = null) {
    return Xh(this, e, t, i, r), this;
  }
  setNodeMarkup(e, t, i = null, r) {
    return Zh(this, e, t, i, r), this;
  }
  setNodeAttribute(e, t, i) {
    return this.step(new Fr(e, t, i)), this;
  }
  setDocAttribute(e, t) {
    return this.step(new Ss(e, t)), this;
  }
  addNodeMark(e, t) {
    return this.step(new Wi(e, t)), this;
  }
  removeNodeMark(e, t) {
    let i = this.doc.nodeAt(e);
    if (!i) throw new RangeError("No node at position " + e);
    if (t instanceof Xe)
      t.isInSet(i.marks) && this.step(new br(e, t));
    else {
      let r = i.marks, s, o = [];
      for (; s = t.isInSet(r); )
        o.push(new br(e, s)), r = s.removeFromSet(r);
      for (let a = o.length - 1; a >= 0; a--) this.step(o[a]);
    }
    return this;
  }
  split(e, t = 1, i) {
    return $h(this, e, t, i), this;
  }
  addMark(e, t, i) {
    return Uh(this, e, t, i), this;
  }
  removeMark(e, t, i) {
    return qh(this, e, t, i), this;
  }
  clearIncompatible(e, t, i) {
    return Ka(this, e, t, i), this;
  }
}
const oa = /* @__PURE__ */ Object.create(null);
class Te {
  constructor(e, t, i) {
    this.$anchor = e, this.$head = t, this.ranges = i || [new dp(e.min(t), e.max(t))];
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
  replace(e, t = J.empty) {
    let i = t.content.lastChild, r = null;
    for (let a = 0; a < t.openEnd; a++)
      r = i, i = i.lastChild;
    let s = e.steps.length, o = this.ranges;
    for (let a = 0; a < o.length; a++) {
      let { $from: l, $to: d } = o[a], u = e.mapping.slice(s);
      e.replaceRange(u.map(l.pos), u.map(d.pos), a ? J.empty : t), a == 0 && tc(e, s, (i ? i.isInline : r && r.isTextblock) ? -1 : 1);
    }
  }
  replaceWith(e, t) {
    let i = e.steps.length, r = this.ranges;
    for (let s = 0; s < r.length; s++) {
      let { $from: o, $to: a } = r[s], l = e.mapping.slice(i), d = l.map(o.pos), u = l.map(a.pos);
      s ? e.deleteRange(d, u) : (e.replaceRangeWith(d, u, t), tc(e, i, t.isInline ? -1 : 1));
    }
  }
  static findFrom(e, t, i = !1) {
    let r = e.parent.inlineContent ? new de(e) : Ir(e.node(0), e.parent, e.pos, e.index(), t, i);
    if (r) return r;
    for (let s = e.depth - 1; s >= 0; s--) {
      let o = t < 0 ? Ir(e.node(0), e.node(s), e.before(s + 1), e.index(s), t, i) : Ir(e.node(0), e.node(s), e.after(s + 1), e.index(s) + 1, t, i);
      if (o) return o;
    }
    return null;
  }
  static near(e, t = 1) {
    return this.findFrom(e, t) || this.findFrom(e, -t) || new In(e.node(0));
  }
  static atStart(e) {
    return Ir(e, e, 0, 0, 1) || new In(e);
  }
  static atEnd(e) {
    return Ir(e, e, e.content.size, e.childCount, -1) || new In(e);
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
Te.prototype.visible = !0;
class dp {
  constructor(e, t) {
    this.$from = e, this.$to = t;
  }
}
let $l = !1;
function ec(n) {
  !$l && !n.parent.inlineContent && ($l = !0, console.warn("TextSelection endpoint not pointing into a node with inline content (" + n.parent.type.name + ")"));
}
class de extends Te {
  constructor(e, t = e) {
    ec(e), ec(t), super(e, t);
  }
  get $cursor() {
    return this.$anchor.pos == this.$head.pos ? this.$head : null;
  }
  map(e, t) {
    let i = e.resolve(t.map(this.head));
    if (!i.parent.inlineContent) return Te.near(i);
    let r = e.resolve(t.map(this.anchor));
    return new de(r.parent.inlineContent ? r : i, i);
  }
  replace(e, t = J.empty) {
    if (super.replace(e, t), t == J.empty) {
      let i = this.$from.marksAcross(this.$to);
      i && e.ensureMarks(i);
    }
  }
  eq(e) {
    return e instanceof de && e.anchor == this.anchor && e.head == this.head;
  }
  getBookmark() {
    return new Do(this.anchor, this.head);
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
      let s = Te.findFrom(t, i, !0) || Te.findFrom(t, -i, !0);
      if (s) t = s.$head;
      else return Te.near(t, i);
    }
    return e.parent.inlineContent || (r == 0 ? e = t : (e = (Te.findFrom(e, -i, !0) || Te.findFrom(e, i, !0)).$anchor, e.pos < t.pos != r < 0 && (e = t))), new de(e, t);
  }
}
Te.jsonID("text", de);
class Do {
  constructor(e, t) {
    this.anchor = e, this.head = t;
  }
  map(e) {
    return new Do(e.map(this.anchor), e.map(this.head));
  }
  resolve(e) {
    return de.between(e.resolve(this.anchor), e.resolve(this.head));
  }
}
class se extends Te {
  constructor(e) {
    let t = e.nodeAfter, i = e.node(0).resolve(e.pos + t.nodeSize);
    super(e, i), this.node = t;
  }
  map(e, t) {
    let { deleted: i, pos: r } = t.mapResult(this.anchor), s = e.resolve(r);
    return i ? Te.near(s) : new se(s);
  }
  content() {
    return new J(T.from(this.node), 0, 0);
  }
  eq(e) {
    return e instanceof se && e.anchor == this.anchor;
  }
  toJSON() {
    return { type: "node", anchor: this.anchor };
  }
  getBookmark() {
    return new Ja(this.anchor);
  }
  static fromJSON(e, t) {
    if (typeof t.anchor != "number") throw new RangeError("Invalid input for NodeSelection.fromJSON");
    return new se(e.resolve(t.anchor));
  }
  static create(e, t) {
    return new se(e.resolve(t));
  }
  static isSelectable(e) {
    return !e.isText && e.type.spec.selectable !== !1;
  }
}
se.prototype.visible = !1;
Te.jsonID("node", se);
class Ja {
  constructor(e) {
    this.anchor = e;
  }
  map(e) {
    let { deleted: t, pos: i } = e.mapResult(this.anchor);
    return t ? new Do(i, i) : new Ja(i);
  }
  resolve(e) {
    let t = e.resolve(this.anchor), i = t.nodeAfter;
    return i && se.isSelectable(i) ? new se(t) : Te.near(t);
  }
}
class In extends Te {
  constructor(e) {
    super(e.resolve(0), e.resolve(e.content.size));
  }
  replace(e, t = J.empty) {
    if (t == J.empty) {
      e.delete(0, e.doc.content.size);
      let i = Te.atStart(e.doc);
      i.eq(e.selection) || e.setSelection(i);
    } else
      super.replace(e, t);
  }
  toJSON() {
    return { type: "all" };
  }
  static fromJSON(e) {
    return new In(e);
  }
  map(e) {
    return new In(e);
  }
  eq(e) {
    return e instanceof In;
  }
  getBookmark() {
    return up;
  }
}
Te.jsonID("all", In);
const up = { map() {
  return this;
}, resolve(n) {
  return new In(n);
} };
function Ir(n, e, t, i, r, s = !1) {
  if (e.inlineContent) return de.create(n, t);
  for (let o = i - (r > 0 ? 0 : 1); r > 0 ? o < e.childCount : o >= 0; o += r) {
    let a = e.child(o);
    if (a.isAtom) {
      if (!s && se.isSelectable(a))
        return se.create(n, t - (r < 0 ? a.nodeSize : 0));
    } else {
      let l = Ir(n, a, t + r, r < 0 ? a.childCount : 0, r, s);
      if (l) return l;
    }
    t += a.nodeSize * r;
  }
  return null;
}
function tc(n, e, t) {
  let i = n.steps.length - 1;
  if (i < e) return;
  let r = n.steps[i];
  if (!(r instanceof Tt || r instanceof Zt)) return;
  let s = n.mapping.maps[i], o;
  s.forEach((a, l, d, u) => {
    o == null && (o = u);
  }), n.setSelection(Te.near(n.doc.resolve(o), t));
}
const nc = 1, Zs = 2, ic = 4;
class fp extends Ld {
  constructor(e) {
    super(e.doc), this.curSelectionFor = 0, this.updated = 0, this.meta = /* @__PURE__ */ Object.create(null), this.time = Date.now(), this.curSelection = e.selection, this.storedMarks = e.storedMarks;
  }
  get selection() {
    return this.curSelectionFor < this.steps.length && (this.curSelection = this.curSelection.map(this.doc, this.mapping.slice(this.curSelectionFor)), this.curSelectionFor = this.steps.length), this.curSelection;
  }
  setSelection(e) {
    if (e.$from.doc != this.doc) throw new RangeError("Selection passed to setSelection must point at the current document");
    return this.curSelection = e, this.curSelectionFor = this.steps.length, this.updated = (this.updated | nc) & ~Zs, this.storedMarks = null, this;
  }
  get selectionSet() {
    return (this.updated & nc) > 0;
  }
  setStoredMarks(e) {
    return this.storedMarks = e, this.updated |= Zs, this;
  }
  ensureMarks(e) {
    return Xe.sameSet(this.storedMarks || this.selection.$from.marks(), e) || this.setStoredMarks(e), this;
  }
  addStoredMark(e) {
    return this.ensureMarks(e.addToSet(this.storedMarks || this.selection.$head.marks()));
  }
  removeStoredMark(e) {
    return this.ensureMarks(e.removeFromSet(this.storedMarks || this.selection.$head.marks()));
  }
  get storedMarksSet() {
    return (this.updated & Zs) > 0;
  }
  addStep(e, t) {
    super.addStep(e, t), this.updated = this.updated & ~Zs, this.storedMarks = null;
  }
  setTime(e) {
    return this.time = e, this;
  }
  replaceSelection(e) {
    return this.selection.replace(this, e), this;
  }
  replaceSelectionWith(e, t = !0) {
    let i = this.selection;
    return t && (e = e.mark(this.storedMarks || (i.empty ? i.$from.marks() : i.$from.marksAcross(i.$to) || Xe.none))), i.replaceWith(this, e), this;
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
      return this.replaceRangeWith(t, i, r.text(e, s)), !this.selection.empty && this.selection.to == t + e.length && this.setSelection(Te.near(this.selection.$to)), this;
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
    return this.updated |= ic, this;
  }
  get scrolledIntoView() {
    return (this.updated & ic) > 0;
  }
}
function rc(n, e) {
  return !e || !n ? n : n.bind(e);
}
class cs {
  constructor(e, t, i) {
    this.name = e, this.init = rc(t.init, i), this.apply = rc(t.apply, i);
  }
}
const hp = [new cs("doc", { init(n) {
  return n.doc || n.schema.topNodeType.createAndFill();
}, apply(n) {
  return n.doc;
} }), new cs("selection", { init(n, e) {
  return n.selection || Te.atStart(e.doc);
}, apply(n) {
  return n.selection;
} }), new cs("storedMarks", { init(n) {
  return n.storedMarks || null;
}, apply(n, e, t, i) {
  return i.selection.$cursor ? n.storedMarks : null;
} }), new cs("scrollToSelection", { init() {
  return 0;
}, apply(n, e) {
  return n.scrolledIntoView ? e + 1 : e;
} })];
class aa {
  constructor(e, t) {
    this.schema = e, this.plugins = [], this.pluginsByKey = /* @__PURE__ */ Object.create(null), this.fields = hp.slice(), t && t.forEach((i) => {
      if (this.pluginsByKey[i.key]) throw new RangeError("Adding different instances of a keyed plugin (" + i.key + ")");
      this.plugins.push(i), this.pluginsByKey[i.key] = i, i.spec.state && this.fields.push(new cs(i.key, i.spec.state, i));
    });
  }
}
class Si {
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
    let t = new Si(this.config), i = this.config.fields;
    for (let r = 0; r < i.length; r++) {
      let s = i[r];
      t[s.name] = s.apply(e, this[s.name], this, t);
    }
    return t;
  }
  get tr() {
    return new fp(this);
  }
  static create(e) {
    let t = new aa(e.doc ? e.doc.type.schema : e.schema, e.plugins), i = new Si(t);
    for (let r = 0; r < t.fields.length; r++) i[t.fields[r].name] = t.fields[r].init(e, i);
    return i;
  }
  reconfigure(e) {
    let t = new aa(this.schema, e.plugins), i = t.fields, r = new Si(t);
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
    let r = new aa(e.schema, e.plugins), s = new Si(r);
    return r.fields.forEach((o) => {
      if (o.name == "doc")
        s.doc = hr.fromJSON(e.schema, t.doc);
      else if (o.name == "selection")
        s.selection = Te.fromJSON(s.doc, t.selection);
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
function Vd(n, e, t) {
  for (let i in n) {
    let r = n[i];
    r instanceof Function ? r = r.bind(e) : i == "handleDOMEvents" && (r = Vd(r, e, {})), t[i] = r;
  }
  return t;
}
class Pn {
  constructor(e) {
    this.spec = e, this.props = {}, e.props && Vd(e.props, this, this.props), this.key = e.key ? e.key.key : jd("plugin");
  }
  getState(e) {
    return e[this.key];
  }
}
const la = /* @__PURE__ */ Object.create(null);
function jd(n) {
  return n in la ? n + "$" + ++la[n] : (la[n] = 0, n + "$");
}
class ni {
  constructor(e = "key") {
    this.key = jd(e);
  }
  get(e) {
    return e.config.pluginsByKey[this.key];
  }
  getState(e) {
    return e[this.key];
  }
}
function pp(n, e = ["doc", "section", "column"]) {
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
function Wd(n, e, { containers: t = ["doc", "section", "column"], selectInside: i = !1 } = {}) {
  const r = pp(n, t);
  if (!r || !e.length) return null;
  const s = T.fromArray(e), o = r.parent.content.findIndex(r.from - (r.depth === 0 ? 0 : n.selection.$from.start(r.depth))).index, a = r.parent.content.findIndex(r.to - (r.depth === 0 ? 0 : n.selection.$from.start(r.depth))).index;
  if (!r.parent.canReplace(o, a, s)) return null;
  n.replaceWith(r.from, r.to, s);
  const l = i ? r.from + 1 : r.from + s.size - 1;
  return n.setSelection(de.near(n.doc.resolve(Math.min(n.doc.content.size, l)))), { from: r.from, to: r.from + s.size };
}
function Sk(n, e) {
  var i;
  const t = n.selection;
  if (((i = t.node) == null ? void 0 : i.type.name) === e) return t.from;
  for (let r = t.$from.depth; r > 0; r--) if (t.$from.node(r).type.name === e) return t.$from.before(r);
  return null;
}
var sc = Object.defineProperty, mp = (n, e) => {
  let t = {};
  for (var i in n) sc(t, i, { get: n[i], enumerable: !0 });
  return sc(t, Symbol.toStringTag, { value: "Module" }), t;
};
const Ud = (n, e) => n.selection.empty ? !1 : (e && e(n.tr.deleteSelection().scrollIntoView()), !0);
function qd(n, e) {
  let { $cursor: t } = n.selection;
  return !t || (e ? !e.endOfTextblock("backward", n) : t.parentOffset > 0) ? null : t;
}
const Kd = (n, e, t) => {
  let i = qd(n, t);
  if (!i) return !1;
  let r = Ga(i);
  if (!r) {
    let o = i.blockRange(), a = o && Jr(o);
    return a == null ? !1 : (e && e(n.tr.lift(o, a).scrollIntoView()), !0);
  }
  let s = r.nodeBefore;
  if (eu(n, r, e, -1)) return !0;
  if (i.parent.content.size == 0 && (Wr(s, "end") || se.isSelectable(s)))
    for (let o = i.depth; ; o--) {
      let a = Ao(n.doc, i.before(o), i.after(o), J.empty);
      if (a && a.slice.size < a.to - a.from) {
        if (e) {
          let l = n.tr.step(a);
          l.setSelection(Wr(s, "end") ? Te.findFrom(l.doc.resolve(l.mapping.map(r.pos, -1)), -1) : se.create(l.doc, r.pos - s.nodeSize)), e(l.scrollIntoView());
        }
        return !0;
      }
      if (o == 1 || i.node(o - 1).childCount > 1) break;
    }
  return s.isAtom && r.depth == i.depth - 1 ? (e && e(n.tr.delete(r.pos - s.nodeSize, r.pos).scrollIntoView()), !0) : !1;
}, gp = (n, e, t) => {
  let i = qd(n, t);
  if (!i) return !1;
  let r = Ga(i);
  return r ? Hd(n, r, e) : !1;
}, vp = (n, e, t) => {
  let i = Gd(n, t);
  if (!i) return !1;
  let r = Ya(i);
  return r ? Hd(n, r, e) : !1;
};
function Hd(n, e, t) {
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
  let d = Ao(n.doc, s, l, J.empty);
  if (!d || d.from != s || d instanceof Tt && d.slice.size >= l - s) return !1;
  if (t) {
    let u = n.tr.step(d);
    u.setSelection(de.create(u.doc, s)), t(u.scrollIntoView());
  }
  return !0;
}
function Wr(n, e, t = !1) {
  for (let i = n; i; i = e == "start" ? i.firstChild : i.lastChild) {
    if (i.isTextblock) return !0;
    if (t && i.childCount != 1) return !1;
  }
  return !1;
}
const Jd = (n, e, t) => {
  let { $head: i, empty: r } = n.selection, s = i;
  if (!r) return !1;
  if (i.parent.isTextblock) {
    if (t ? !t.endOfTextblock("backward", n) : i.parentOffset > 0) return !1;
    s = Ga(i);
  }
  let o = s && s.nodeBefore;
  return !o || !se.isSelectable(o) ? !1 : (e && e(n.tr.setSelection(se.create(n.doc, s.pos - o.nodeSize)).scrollIntoView()), !0);
};
function Ga(n) {
  if (!n.parent.type.spec.isolating) for (let e = n.depth - 1; e >= 0; e--) {
    if (n.index(e) > 0) return n.doc.resolve(n.before(e + 1));
    if (n.node(e).type.spec.isolating) break;
  }
  return null;
}
function Gd(n, e) {
  let { $cursor: t } = n.selection;
  return !t || (e ? !e.endOfTextblock("forward", n) : t.parentOffset < t.parent.content.size) ? null : t;
}
const Yd = (n, e, t) => {
  let i = Gd(n, t);
  if (!i) return !1;
  let r = Ya(i);
  if (!r) return !1;
  let s = r.nodeAfter;
  if (eu(n, r, e, 1)) return !0;
  if (i.parent.content.size == 0 && (Wr(s, "start") || se.isSelectable(s))) {
    let o = Ao(n.doc, i.before(), i.after(), J.empty);
    if (o && o.slice.size < o.to - o.from) {
      if (e) {
        let a = n.tr.step(o);
        a.setSelection(Wr(s, "start") ? Te.findFrom(a.doc.resolve(a.mapping.map(r.pos)), 1) : se.create(a.doc, a.mapping.map(r.pos))), e(a.scrollIntoView());
      }
      return !0;
    }
  }
  return s.isAtom && r.depth == i.depth - 1 ? (e && e(n.tr.delete(r.pos, r.pos + s.nodeSize).scrollIntoView()), !0) : !1;
}, Xd = (n, e, t) => {
  let { $head: i, empty: r } = n.selection, s = i;
  if (!r) return !1;
  if (i.parent.isTextblock) {
    if (t ? !t.endOfTextblock("forward", n) : i.parentOffset < i.parent.content.size) return !1;
    s = Ya(i);
  }
  let o = s && s.nodeAfter;
  return !o || !se.isSelectable(o) ? !1 : (e && e(n.tr.setSelection(se.create(n.doc, s.pos)).scrollIntoView()), !0);
};
function Ya(n) {
  if (!n.parent.type.spec.isolating) for (let e = n.depth - 1; e >= 0; e--) {
    let t = n.node(e);
    if (n.index(e) + 1 < t.childCount) return n.doc.resolve(n.after(e + 1));
    if (t.type.spec.isolating) break;
  }
  return null;
}
const bp = (n, e) => {
  let t = n.selection, i = t instanceof se, r;
  if (i) {
    if (t.node.isTextblock || !Xi(n.doc, t.from)) return !1;
    r = t.from;
  } else if (r = Oo(n.doc, t.from, -1), r == null) return !1;
  if (e) {
    let s = n.tr.join(r);
    i && s.setSelection(se.create(s.doc, r - n.doc.resolve(r).nodeBefore.nodeSize)), e(s.scrollIntoView());
  }
  return !0;
}, yp = (n, e) => {
  let t = n.selection, i;
  if (t instanceof se) {
    if (t.node.isTextblock || !Xi(n.doc, t.to)) return !1;
    i = t.to;
  } else if (i = Oo(n.doc, t.to, 1), i == null) return !1;
  return e && e(n.tr.join(i).scrollIntoView()), !0;
}, kp = (n, e) => {
  let { $from: t, $to: i } = n.selection, r = t.blockRange(i), s = r && Jr(r);
  return s == null ? !1 : (e && e(n.tr.lift(r, s).scrollIntoView()), !0);
}, Qd = (n, e) => {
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
const wp = (n, e) => {
  let { $head: t, $anchor: i } = n.selection;
  if (!t.parent.type.spec.code || !t.sameParent(i)) return !1;
  let r = t.node(-1), s = t.indexAfter(-1), o = Xa(r.contentMatchAt(s));
  if (!o || !r.canReplaceWith(s, s, o)) return !1;
  if (e) {
    let a = t.after(), l = n.tr.replaceWith(a, a, o.createAndFill());
    l.setSelection(Te.near(l.doc.resolve(a), 1)), e(l.scrollIntoView());
  }
  return !0;
}, Zd = (n, e) => {
  let t = n.selection, { $from: i, $to: r } = t;
  if (t instanceof In || i.parent.inlineContent || r.parent.inlineContent) return !1;
  let s = Xa(r.parent.contentMatchAt(r.indexAfter()));
  if (!s || !s.isTextblock) return !1;
  if (e) {
    let o = (!i.parentOffset && r.index() < r.parent.childCount ? i : r).pos, a = n.tr.insert(o, s.createAndFill());
    a.setSelection(de.create(a.doc, o + 1)), e(a.scrollIntoView());
  }
  return !0;
}, $d = (n, e) => {
  let { $cursor: t } = n.selection;
  if (!t || t.parent.content.size) return !1;
  if (t.depth > 1 && t.after() != t.end(-1)) {
    let s = t.before();
    if (Ei(n.doc, s))
      return e && e(n.tr.split(s).scrollIntoView()), !0;
  }
  let i = t.blockRange(), r = i && Jr(i);
  return r == null ? !1 : (e && e(n.tr.lift(i, r).scrollIntoView()), !0);
};
function xp(n) {
  return (e, t) => {
    if (e.selection instanceof se && e.selection.node.isBlock) {
      let { $from: p } = e.selection;
      return !p.parentOffset || !Ei(e.doc, p.pos) ? !1 : (t && t(e.tr.split(p.pos).scrollIntoView()), !0);
    }
    if (!e.selection.$from.depth) return !1;
    let i = e.tr;
    !e.selection.empty && (e.selection instanceof de || e.selection instanceof In) && i.deleteSelection();
    let { $from: r } = i.selection, s = i.steps.length, o = [], a, l, d = !1, u = !1;
    for (let p = r.depth; ; p--)
      if (r.node(p).isBlock) {
        d = r.end(p) == r.pos + (r.depth - p), u = r.start(p) == r.pos - (r.depth - p), l = Xa(r.node(p - 1).contentMatchAt(r.indexAfter(p - 1))), o.unshift(d && l ? { type: l } : null), a = p;
        break;
      } else {
        if (p == 1) return !1;
        o.unshift(null);
      }
    let f = r.pos, h = Ei(i.doc, f, o.length, o);
    if (h || (o[0] = l ? { type: l } : null, h = Ei(i.doc, f, o.length, o)), !h) return !1;
    if (i.split(f, o.length, o), !d && u && r.node(a).type != l) {
      let p = i.mapping.slice(s), m = p.map(r.before(a)), b = i.doc.resolve(m);
      l && r.node(a - 1).canReplaceWith(b.index(), b.index() + 1, l) && i.setNodeMarkup(p.map(r.before(a)), l);
    }
    return t && t(i.scrollIntoView()), !0;
  };
}
const Sp = xp(), Cp = (n, e) => {
  let { $from: t, to: i } = n.selection, r, s = t.sharedDepth(i);
  return s == 0 ? !1 : (r = t.before(s), e && e(n.tr.setSelection(se.create(n.doc, r))), !0);
};
function Mp(n, e, t) {
  let i = e.nodeBefore, r = e.nodeAfter, s = e.index();
  return !i || !r || !i.type.compatibleContent(r.type) ? !1 : !i.content.size && e.parent.canReplace(s - 1, s) ? (t && t(n.tr.delete(e.pos - i.nodeSize, e.pos).scrollIntoView()), !0) : !e.parent.canReplace(s, s + 1) || !(r.isTextblock || Xi(n.doc, e.pos)) ? !1 : (t && t(n.tr.join(e.pos).scrollIntoView()), !0);
}
function eu(n, e, t, i) {
  let r = e.nodeBefore, s = e.nodeAfter, o, a, l = r.type.spec.isolating || s.type.spec.isolating;
  if (!l && Mp(n, e, t)) return !0;
  let d = !l && e.parent.canReplace(e.index(), e.index() + 1);
  if (d && (o = (a = r.contentMatchAt(r.childCount)).findWrapping(s.type)) && a.matchType(o[0] || s.type).validEnd) {
    if (t) {
      let p = e.pos + s.nodeSize, m = T.empty;
      for (let w = o.length - 1; w >= 0; w--) m = T.from(o[w].create(null, m));
      m = T.from(r.copy(m));
      let b = n.tr.step(new Zt(e.pos - 1, p, e.pos, p, new J(m, 1, 0), o.length, !0)), k = b.doc.resolve(p + 2 * o.length);
      k.nodeAfter && k.nodeAfter.type == r.type && Xi(b.doc, k.pos) && b.join(k.pos), t(b.scrollIntoView());
    }
    return !0;
  }
  let u = s.type.spec.isolating || i > 0 && l ? null : Te.findFrom(e, 1), f = u && u.$from.blockRange(u.$to), h = f && Jr(f);
  if (h != null && h >= e.depth)
    return t && t(n.tr.lift(f, h).scrollIntoView()), !0;
  if (d && Wr(s, "start", !0) && Wr(r, "end")) {
    let p = r, m = [];
    for (; m.push(p), !p.isTextblock; )
      p = p.lastChild;
    let b = s, k = 1;
    for (; !b.isTextblock; b = b.firstChild) k++;
    if (p.canReplace(p.childCount, p.childCount, b.content)) {
      if (t) {
        let w = T.empty;
        for (let L = m.length - 1; L >= 0; L--) w = T.from(m[L].copy(w));
        let B = n.tr.step(new Zt(e.pos - m.length, e.pos + s.nodeSize, e.pos + k, e.pos + s.nodeSize - k, new J(w, m.length, 0), 0, !0));
        t(B.scrollIntoView());
      }
      return !0;
    }
  }
  return !1;
}
function tu(n) {
  return function(e, t) {
    let i = e.selection, r = n < 0 ? i.$from : i.$to, s = r.depth;
    for (; r.node(s).isInline; ) {
      if (!s) return !1;
      s--;
    }
    return r.node(s).isTextblock ? (t && t(e.tr.setSelection(de.create(e.doc, n < 0 ? r.start(s) : r.end(s)))), !0) : !1;
  };
}
const Ep = tu(-1), Np = tu(1);
function Tp(n, e = null) {
  return function(t, i) {
    let { $from: r, $to: s } = t.selection, o = r.blockRange(s), a = o && Ha(o, n, e);
    return a ? (i && i(t.tr.wrap(o, a).scrollIntoView()), !0) : !1;
  };
}
function oc(n, e = null) {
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
Qa(Ud, Kd, Jd);
Qa(Ud, Yd, Xd);
Qa(Qd, Zd, $d, Sp);
typeof navigator < "u" ? /Mac|iP(hone|[oa]d)/.test(navigator.platform) : typeof os < "u" && os.platform && os.platform() == "darwin";
function _p(n, e = null) {
  return function(t, i) {
    let { $from: r, $to: s } = t.selection, o = r.blockRange(s);
    if (!o) return !1;
    let a = i ? t.tr : null;
    return Op(a, o, n, e) ? (i && i(a.scrollIntoView()), !0) : !1;
  };
}
function Op(n, e, t, i = null) {
  let r = !1, s = e, o = e.$from.doc;
  if (e.depth >= 2 && e.$from.node(e.depth - 1).type.compatibleContent(t) && e.startIndex == 0) {
    if (e.$from.index(e.depth - 1) == 0) return !1;
    let l = o.resolve(e.start - 2);
    s = new mo(l, l, e.depth), e.endIndex < e.parent.childCount && (e = new mo(e.$from, o.resolve(e.$to.end(e.depth)), e.depth)), r = !0;
  }
  let a = Ha(s, t, i, e);
  return a ? (n && Ap(n, e, a, r, t), !0) : !1;
}
function Ap(n, e, t, i, r) {
  let s = T.empty;
  for (let u = t.length - 1; u >= 0; u--) s = T.from(t[u].type.create(t[u].attrs, s));
  n.step(new Zt(e.start - (i ? 2 : 0), e.end, e.start, e.end, new J(s, 0, 0), t.length, !0));
  let o = 0;
  for (let u = 0; u < t.length; u++) t[u].type == r && (o = u + 1);
  let a = t.length - o, l = e.start + t.length - (i ? 2 : 0), d = e.parent;
  for (let u = e.startIndex, f = e.endIndex, h = !0; u < f; u++, h = !1)
    !h && a && Ei(n.doc, l, a) && (n.split(l, a), l += 2 * a), l += d.child(u).nodeSize;
  return n;
}
function bo(n, e) {
  return n instanceof xa ? e == n : n.indexOf(e) > -1;
}
function Dp(n) {
  return function(e, t) {
    let { $from: i, $to: r } = e.selection, s = i.blockRange(r, (o) => o.childCount > 0 && bo(n, o.firstChild.type));
    return s ? t ? bo(n, i.node(s.depth - 1).type) ? Ip(e, t, s) : Rp(e, t, s) : !0 : !1;
  };
}
function Ip(n, e, t) {
  let i = n.tr, r = t.end, s = t.$to.end(t.depth), o = t.parent.child(t.endIndex - 1).type;
  r < s && (i.step(new Zt(r - 1, s, r, s, new J(T.from(o.create(null, t.parent.copy())), 1, 0), 1, !0)), t = new mo(i.doc.resolve(t.$from.pos), i.doc.resolve(s), t.depth));
  const a = Jr(t);
  if (a == null) return !1;
  i.lift(t, a);
  let l = i.doc.resolve(i.mapping.map(r, -1) - 1);
  return Xi(i.doc, l.pos) && l.nodeBefore.type == l.nodeAfter.type && i.join(l.pos), e(i.scrollIntoView()), !0;
}
function Rp(n, e, t) {
  let i = n.tr, r = t.parent;
  for (let p = t.end, m = t.endIndex - 1, b = t.startIndex; m > b; m--)
    p -= r.child(m).nodeSize, i.delete(p - 1, p + 1);
  let s = i.doc.resolve(t.start), o = s.nodeAfter;
  if (i.mapping.map(t.end) != t.start + s.nodeAfter.nodeSize) return !1;
  let a = t.startIndex == 0, l = t.endIndex == r.childCount, d = s.node(-1), u = s.index(-1);
  if (!d.canReplace(u + (a ? 0 : 1), u + 1, o.content.append(l ? T.empty : T.from(r)))) return !1;
  let f = s.pos, h = f + o.nodeSize;
  return i.step(new Zt(f - (a ? 1 : 0), h + (l ? 1 : 0), f + 1, h - 1, new J((a ? T.empty : T.from(r.copy(T.empty))).append(l ? T.empty : T.from(r.copy(T.empty))), a ? 0 : 1, l ? 0 : 1), a ? 0 : 1)), e(i.scrollIntoView()), !0;
}
function Pp(n) {
  return function(e, t) {
    let { $from: i, $to: r } = e.selection, s = i.blockRange(r, (d) => d.childCount > 0 && bo(n, d.firstChild.type));
    if (!s) return !1;
    let o = s.startIndex;
    if (o == 0) return !1;
    let a = s.parent, l = a.child(o - 1);
    if (!bo(n, l.type)) return !1;
    if (t) {
      let d = l.lastChild && l.lastChild.type == a.type, u = T.from(d ? l.lastChild.lastChild.type.create() : null), f = new J(T.from(l.type.create(null, T.from(a.type.create(null, u)))), d ? 3 : 1, 0), h = s.start, p = s.end;
      t(e.tr.step(new Zt(h - (d ? 3 : 1), p, h, p, f, 1, !0)).scrollIntoView());
    }
    return !0;
  };
}
const sn = function(n) {
  for (var e = 0; ; e++)
    if (n = n.previousSibling, !n) return e;
}, Ur = function(n) {
  let e = n.assignedSlot || n.parentNode;
  return e && e.nodeType == 11 ? e.host : e;
};
let Ea = null;
const ki = function(n, e, t) {
  let i = Ea || (Ea = document.createRange());
  return i.setEnd(n, t ?? n.nodeValue.length), i.setStart(n, e || 0), i;
}, Bp = function() {
  Ea = null;
}, yr = function(n, e, t, i) {
  return t && (ac(n, e, t, i, -1) || ac(n, e, t, i, 1));
}, zp = /^(img|br|input|textarea|hr)$/i;
function ac(n, e, t, i, r) {
  for (var s; ; ) {
    if (n == t && e == i) return !0;
    if (e == (r < 0 ? 0 : dn(n))) {
      let o = n.parentNode;
      if (!o || !ie(o) || Os(n) || zp.test(n.nodeName) || n.contentEditable == "false") return !1;
      e = sn(n) + (r < 0 ? 0 : 1), n = o;
    } else if (ie(n)) {
      let o = n.childNodes[e + (r < 0 ? -1 : 0)];
      if (ie(o) && o.contentEditable == "false")
        if (!((s = o.pmViewDesc) === null || s === void 0) && s.ignoreForSelection) e += r;
        else return !1;
      else
        n = o, e = r < 0 ? dn(n) : 0;
    } else
      return !1;
  }
}
function dn(n) {
  return n.nodeType == 3 ? n.nodeValue.length : n.childNodes.length;
}
function ie(n) {
  return n.nodeType == 1;
}
function Ut(n) {
  return n.nodeType == 3;
}
function kr(n, e) {
  return e ? n.contains(ie(e) ? e : e.parentNode) : !1;
}
function Fp(n, e) {
  for (; ; ) {
    if (Ut(n) && e) return n;
    if (ie(n) && e > 0) {
      if (n.contentEditable == "false") return null;
      n = n.childNodes[e - 1], e = dn(n);
    } else if (n.parentNode && !Os(n))
      e = sn(n), n = n.parentNode;
    else
      return null;
  }
}
function Lp(n, e) {
  for (; ; ) {
    if (Ut(n) && e < n.nodeValue.length) return n;
    if (ie(n) && e < n.childNodes.length) {
      if (n.contentEditable == "false") return null;
      n = n.childNodes[e], e = 0;
    } else if (n.parentNode && !Os(n))
      e = sn(n) + 1, n = n.parentNode;
    else
      return null;
  }
}
function Vp(n, e, t) {
  for (let i = e == 0, r = e == dn(n); i || r; ) {
    if (n == t) return !0;
    let s = sn(n);
    if (n = n.parentNode, !n) return !1;
    i = i && s == 0, r = r && s == dn(n);
  }
}
function Os(n) {
  let e;
  for (let t = n; t && !(e = t.pmViewDesc); t = t.parentNode) ;
  return e && e.node && e.node.isBlock && (e.dom == n || e.contentDOM == n);
}
const Io = function(n) {
  return n.focusNode && yr(n.focusNode, n.focusOffset, n.anchorNode, n.anchorOffset);
};
function jp(n, e) {
  let t = document.createEvent("Event");
  return t.initEvent("keydown", !0, !0), t.keyCode = n, t.key = t.code = e, t;
}
function Wp(n) {
  let e = n.activeElement;
  for (; e && e.shadowRoot; ) e = e.shadowRoot.activeElement;
  return e;
}
function Up(n, e, t) {
  if (n.caretPositionFromPoint)
    try {
      let i = n.caretPositionFromPoint(e, t);
      if (i) return { node: i.offsetNode, offset: Math.min(dn(i.offsetNode), i.offset) };
    } catch {
    }
  if (n.caretRangeFromPoint) {
    let i = n.caretRangeFromPoint(e, t);
    if (i) return { node: i.startContainer, offset: Math.min(dn(i.startContainer), i.startOffset) };
  }
}
const pi = typeof navigator < "u" ? navigator : null, lc = typeof document < "u" ? document : null, Qi = pi && pi.userAgent || "", Na = /Edge\/(\d+)/.exec(Qi), nu = /MSIE \d/.exec(Qi), Ta = /Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(Qi), Nn = !!(nu || Ta || Na), qi = nu ? document.documentMode : Ta ? +Ta[1] : Na ? +Na[1] : 0, Rn = !Nn && /gecko\/(\d+)/i.test(Qi);
Rn && +(/Firefox\/(\d+)/.exec(Qi) || [0, 0])[1];
const _a = !Nn && /Chrome\/(\d+)/.exec(Qi), an = !!_a, iu = _a ? +_a[1] : 0, un = !Nn && !!pi && /Apple Computer/.test(pi.vendor), qr = un && (/Mobile\/\w+/.test(Qi) || !!pi && pi.maxTouchPoints > 2), qn = qr || (pi ? /Mac/.test(pi.platform) : !1), ru = pi ? /Win/.test(pi.platform) : !1, Ci = /Android \d/.test(Qi), Ro = !!lc && "webkitFontSmoothing" in lc.documentElement.style, qp = Ro ? +(/\bAppleWebKit\/(\d+)/.exec(navigator.userAgent) || [0, 0])[1] : 0;
function Kp(n) {
  let e = n.defaultView && n.defaultView.visualViewport;
  return e ? { left: 0, right: e.width, top: 0, bottom: e.height } : { left: 0, right: n.documentElement.clientWidth, top: 0, bottom: n.documentElement.clientHeight };
}
function yi(n, e) {
  return typeof n == "number" ? n : n[e];
}
function Hp(n) {
  let e = n.getBoundingClientRect(), t = e.width / n.offsetWidth || 1, i = e.height / n.offsetHeight || 1;
  return { left: e.left, right: e.left + n.clientWidth * t, top: e.top, bottom: e.top + n.clientHeight * i };
}
function cc(n, e, t) {
  if (!Oa(e) && e.left == 0) return;
  let i = n.someProp("scrollThreshold") || 0, r = n.someProp("scrollMargin") || 5, s = n.dom.ownerDocument;
  for (let o = t || n.dom; o; ) {
    if (!ie(o)) {
      o = Ur(o);
      continue;
    }
    let a = o == s.body, l = a ? Kp(s) : Hp(o), d = 0, u = 0;
    if (e.top < l.top + yi(i, "top") ? u = -(l.top - e.top + yi(r, "top")) : e.bottom > l.bottom - yi(i, "bottom") && (u = e.bottom - e.top > l.bottom - l.top ? e.top + yi(r, "top") - l.top : e.bottom - l.bottom + yi(r, "bottom")), e.left < l.left + yi(i, "left") ? d = -(l.left - e.left + yi(r, "left")) : e.right > l.right - yi(i, "right") && (d = e.right - l.right + yi(r, "right")), d || u)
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
    o = f == "absolute" ? o.offsetParent : Ur(o);
  }
}
function Jp(n) {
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
  return { refDOM: i, refTop: r, stack: su(n.dom) };
}
function su(n) {
  let e = [], t = n.ownerDocument;
  for (let i = n; i && (e.push({ dom: i, top: i.scrollTop, left: i.scrollLeft }), n != t); i = Ur(i))
    ;
  return e;
}
function Gp({ refDOM: n, refTop: e, stack: t }) {
  let i = n ? n.getBoundingClientRect().top : 0;
  ou(t, i == 0 ? 0 : i - e);
}
function ou(n, e) {
  for (let t = 0; t < n.length; t++) {
    let { dom: i, top: r, left: s } = n[t];
    i.scrollTop != r + e && (i.scrollTop = r + e), i.scrollLeft != s && (i.scrollLeft = s);
  }
}
let Tr = null;
function Yp(n) {
  if (n.setActive) return n.setActive();
  if (Tr) return n.focus(Tr);
  let e = su(n);
  n.focus(Tr == null ? { get preventScroll() {
    return Tr = { preventScroll: !0 }, !0;
  } } : void 0), Tr || (Tr = !1, ou(e, 0));
}
function au(n, e) {
  let t, i = 2e8, r, s = 0, o = e.top, a = e.top, l, d;
  for (let u = n.firstChild, f = 0; u; u = u.nextSibling, f++) {
    let h;
    if (ie(u)) h = u.getClientRects();
    else if (Ut(u)) h = ki(u).getClientRects();
    else continue;
    for (let p = 0; p < h.length; p++) {
      let m = h[p];
      if (m.top <= o && m.bottom >= a) {
        o = Math.max(m.bottom, o), a = Math.min(m.top, a);
        let b = m.left > e.left ? m.left - e.left : m.right < e.left ? e.left - m.right : 0;
        if (b < i) {
          t = u, i = b, r = b && Ut(t) ? { left: m.right < e.left ? m.right : m.left, top: e.top } : e, ie(u) && b && (s = f + (e.left >= (m.left + m.right) / 2 ? 1 : 0));
          continue;
        }
      } else m.top > e.top && !l && m.left <= e.left && m.right >= e.left && (l = u, d = { left: Math.max(m.left, Math.min(m.right, e.left)), top: m.top });
      !t && (e.left >= m.right && e.top >= m.top || e.left >= m.left && e.top >= m.bottom) && (s = f + 1);
    }
  }
  return !t && l && (t = l, r = d, i = 0), t && Ut(t) ? Xp(t, r) : !t || i ? { node: n, offset: s } : au(t, r);
}
function Xp(n, e) {
  let t = n.nodeValue.length, i = document.createRange(), r;
  for (let s = 0; s < t; s++) {
    i.setEnd(n, s + 1), i.setStart(n, s);
    let o = Bi(i, 1);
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
function Qp(n, e) {
  let t = n.parentNode;
  return t && /^li$/i.test(t.nodeName) && e.left < n.getBoundingClientRect().left ? t : n;
}
function Zp(n, e, t) {
  let { node: i, offset: r } = au(e, t), s = -1;
  if (ie(i) && !i.firstChild) {
    let o = i.getBoundingClientRect();
    s = o.left != o.right && t.left > (o.left + o.right) / 2 ? 1 : -1;
  }
  return n.docView.posFromDOM(i, r, s);
}
function $p(n, e, t, i) {
  let r = -1;
  for (let s = e, o = !1; s != n.dom; ) {
    let a = n.docView.nearestDesc(s, !0), l;
    if (!a) return null;
    if (ie(a.dom) && (a.node.isBlock && a.parent || !a.contentDOM) && ((l = a.dom.getBoundingClientRect()).width || l.height) && (a.node.isBlock && a.parent && !/^T(R|BODY|HEAD|FOOT)$/.test(a.dom.nodeName) && (!o && l.left > i.left || l.top > i.top ? r = a.posBefore : (!o && l.right < i.left || l.bottom < i.top) && (r = a.posAfter), o = !0), !a.contentDOM && r < 0 && !a.node.isText))
      return (a.node.isBlock ? i.top < (l.top + l.bottom) / 2 : i.left < (l.left + l.right) / 2) ? a.posBefore : a.posAfter;
    s = a.dom.parentNode;
  }
  return r > -1 ? r : n.docView.posFromDOM(e, t, -1);
}
function lu(n, e, t) {
  let i = n.childNodes.length;
  if (i && t.top < t.bottom)
    for (let r = Math.max(0, Math.min(i - 1, Math.floor(i * (e.top - t.top) / (t.bottom - t.top)) - 2)), s = r; ; ) {
      let o = n.childNodes[s];
      if (ie(o)) {
        let a = o.getClientRects();
        for (let l = 0; l < a.length; l++) {
          let d = a[l];
          if (Za(e, d)) return lu(o, e, d);
        }
      }
      if ((s = (s + 1) % i) == r) break;
    }
  return n;
}
function em(n, e) {
  let t = n.dom.ownerDocument, i, r = 0, s = Up(t, e.left, e.top);
  s && ({ node: i, offset: r } = s);
  let o = (n.root.elementFromPoint ? n.root : t).elementFromPoint(e.left, e.top), a;
  if (!o || !n.dom.contains(o)) {
    let d = n.dom.getBoundingClientRect();
    if (!Za(e, d) || (o = lu(n.dom, e, d), !o)) return null;
  }
  if (un)
    for (let d = o; i && d; d = Ur(d)) d.draggable && (i = void 0);
  if (o = Qp(o, e), i) {
    if (Rn && ie(i) && (r = Math.min(r, i.childNodes.length), r < i.childNodes.length)) {
      let u = i.childNodes[r], f;
      u.nodeName == "IMG" && (f = u.getBoundingClientRect()).right <= e.left && f.bottom > e.top && r++;
    }
    let d;
    Ro && r && ie(i) && ie(d = i.childNodes[r - 1]) && d.contentEditable == "false" && d.getBoundingClientRect().top >= e.top && r--, i == n.dom && r == i.childNodes.length - 1 && ie(i.lastChild) && e.top > i.lastChild.getBoundingClientRect().bottom ? a = n.state.doc.content.size : (r == 0 || !ie(i) || i.childNodes[r - 1].nodeName != "BR") && (a = $p(n, i, r, e));
  }
  a == null && (a = Zp(n, o, e));
  let l = n.docView.nearestDesc(o, !0);
  return { pos: a, inside: l ? l.posAtStart - l.border : -1 };
}
function Oa(n) {
  return n.top < n.bottom || n.left < n.right;
}
function Bi(n, e) {
  let t = n.getClientRects();
  if (t.length) {
    let i = t[e < 0 ? 0 : t.length - 1];
    if (Oa(i)) return i;
  }
  return Array.prototype.find.call(t, Oa) || n.getBoundingClientRect();
}
const tm = /[\u0590-\u05f4\u0600-\u06ff\u0700-\u08ac]/;
function cu(n, e, t) {
  let { node: i, offset: r, atom: s } = n.docView.domFromPos(e, t < 0 ? -1 : 1), o = Ro || Rn;
  if (Ut(i))
    if (o && (tm.test(i.nodeValue) || (t < 0 ? !r : r == i.nodeValue.length))) {
      let l = Bi(ki(i, r, r), t);
      if (Rn && r && /\s/.test(i.nodeValue[r - 1]) && r < i.nodeValue.length) {
        let d = Bi(ki(i, r - 1, r - 1), -1);
        if (d.top == l.top) {
          let u = Bi(ki(i, r, r + 1), -1);
          if (u.top != l.top) return ts(u, u.left < d.left);
        }
      }
      return l;
    } else {
      let l = r, d = r, u = t < 0 ? 1 : -1;
      return t < 0 && !r ? (d++, u = -1) : t >= 0 && r == i.nodeValue.length ? (l--, u = 1) : t < 0 ? l-- : d++, ts(Bi(ki(i, l, d), u), u < 0);
    }
  if (!n.state.doc.resolve(e - (s || 0)).parent.inlineContent) {
    if (s == null && r && (t < 0 || r == dn(i))) {
      let l = i.childNodes[r - 1];
      if (ie(l)) return ca(l.getBoundingClientRect(), !1);
    }
    if (s == null && r < dn(i)) {
      let l = i.childNodes[r];
      if (ie(l)) return ca(l.getBoundingClientRect(), !0);
    }
    return ca(i.getBoundingClientRect(), t >= 0);
  }
  if (s == null && r && (t < 0 || r == dn(i))) {
    let l = i.childNodes[r - 1], d = Ut(l) ? ki(l, dn(l) - (o ? 0 : 1)) : ie(l) && (l.nodeName != "BR" || !l.nextSibling) ? l : null;
    if (d) return ts(Bi(d, 1), !1);
  }
  if (s == null && r < dn(i)) {
    let l = i.childNodes[r];
    for (; l.pmViewDesc && l.pmViewDesc.ignoreForCoords; ) l = l.nextSibling;
    let d = l ? Ut(l) ? ki(l, 0, o ? 0 : 1) : ie(l) ? l : null : null;
    if (d) return ts(Bi(d, -1), !0);
  }
  return ts(Bi(Ut(i) ? ki(i) : i, -t), t >= 0);
}
function ts(n, e) {
  if (n.width == 0) return n;
  let t = e ? n.left : n.right;
  return { top: n.top, bottom: n.bottom, left: t, right: t };
}
function ca(n, e) {
  if (n.height == 0) return n;
  let t = e ? n.top : n.bottom;
  return { top: t, bottom: t, left: n.left, right: n.right };
}
function du(n, e, t) {
  let i = n.state, r = n.root.activeElement;
  i != e && n.updateState(e), r != n.dom && n.focus();
  try {
    return t();
  } finally {
    i != e && n.updateState(i), r != n.dom && r && r.focus();
  }
}
function nm(n, e, t) {
  let i = e.selection, r = t == "up" ? i.$from : i.$to;
  return du(n, e, () => {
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
    let o = cu(n, r.pos, 1);
    for (let a = s.firstChild; a; a = a.nextSibling) {
      let l;
      if (ie(a)) l = a.getClientRects();
      else if (Ut(a)) l = ki(a, 0, a.nodeValue.length).getClientRects();
      else continue;
      for (let d = 0; d < l.length; d++) {
        let u = l[d];
        if (u.bottom > u.top + 1 && (t == "up" ? o.top - u.top > (u.bottom - o.top) * 2 : u.bottom - o.bottom > (o.bottom - u.top) * 2)) return !1;
      }
    }
    return !0;
  });
}
const im = /[\u0590-\u08ac]/;
function rm(n, e, t) {
  let { $head: i } = e.selection;
  if (!i.parent.isTextblock) return !1;
  let r = i.parentOffset, s = !r, o = r == i.parent.content.size, a = n.domSelection();
  return a ? !im.test(i.parent.textContent) || !a.modify ? t == "left" || t == "backward" ? s : o : du(n, e, () => {
    let { focusNode: l, focusOffset: d, anchorNode: u, anchorOffset: f } = n.domSelectionRange(), h = a.caretBidiLevel;
    a.modify("move", t, "character");
    let p = i.depth ? n.docView.domAfterPos(i.before()) : n.dom, { focusNode: m, focusOffset: b } = n.domSelectionRange(), k = m && !kr(p, m) || l == m && d == b;
    try {
      a.collapse(u, f), l && (l != u || d != f) && a.extend && a.extend(l, d);
    } catch {
    }
    return h != null && (a.caretBidiLevel = h), k;
  }) : i.pos == i.start() || i.pos == i.end();
}
let dc = null, uc = null, fc = !1;
function sm(n, e, t) {
  return dc == e && uc == t ? fc : (dc = e, uc = t, fc = t == "up" || t == "down" ? nm(n, e, t) : rm(n, e, t));
}
const Hn = 0, hc = 1, lr = 2, ti = 3;
class As {
  constructor(e, t, i, r) {
    this.parent = e, this.children = t, this.dom = i, this.contentDOM = r, this.dirty = Hn, i.pmViewDesc = this;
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
    if (this.contentDOM && kr(this.contentDOM, e))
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
      r = t > sn(this.contentDOM);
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
        if (i && (o = s.nodeDOM) && !(ie(o) ? kr(o, e) : o == e)) i = !1;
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
      if (s.size || !(s instanceof fu || s instanceof uu && s.side >= 0)) break;
    }
    if (t <= 0) {
      let s, o = !0;
      for (; s = i ? this.children[i - 1] : null, !(!s || s.dom.parentNode == this.contentDOM); i--, o = !1)
        ;
      return s && t && o && !s.border && !s.domAtom ? s.domFromPos(s.size, t) : { node: this.contentDOM, offset: s ? sn(s.dom) + 1 : 0 };
    } else {
      let s, o = !0;
      for (; s = i < this.children.length ? this.children[i] : null, !(!s || s.dom.parentNode == this.contentDOM); i++, o = !1)
        ;
      return s && o && !s.border && !s.domAtom ? s.domFromPos(0, t) : { node: this.contentDOM, offset: s ? sn(s.dom) : this.contentDOM.childNodes.length };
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
            r = sn(h.dom) + 1;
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
            s = sn(f.dom);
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
    if (!ie(t) || i == t.childNodes.length) throw new RangeError("No node after pos " + e);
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
    if ((Rn || un) && e == t) {
      let { node: p, offset: m } = a;
      if (Ut(p)) {
        if (f = !!(m && p.nodeValue[m - 1] == `
`), f && m == p.nodeValue.length)
          for (let b = p, k; b; b = b.parentNode) {
            if (k = b.nextSibling) {
              k.nodeName == "BR" && (a = l = { node: k.parentNode, offset: sn(k) + 1 });
              break;
            }
            let w = b.pmViewDesc;
            if (w && w.node && w.node.isBlock) break;
          }
      } else {
        let b = p.childNodes[m - 1];
        f = b && (b.nodeName == "BR" || b.contentEditable == "false");
      }
    }
    if (Rn && u.focusNode && u.focusNode != l.node && ie(u.focusNode)) {
      let p = u.focusNode.childNodes[u.focusOffset];
      p && p.contentEditable == "false" && (r = !0);
    }
    if (!(r || f && un) && yr(a.node, a.offset, u.anchorNode, u.anchorOffset) && yr(l.node, l.offset, u.focusNode, u.focusOffset)) return;
    let h = !1;
    if ((d.extend || e == t) && !(f && Rn)) {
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
          this.dirty = e == i || t == o ? lr : hc, e == a && t == l && (s.contentLost || s.dom.parentNode != this.contentDOM) ? s.dirty = ti : s.markDirty(e - a, t - a);
          return;
        } else
          s.dirty = s.dom == s.contentDOM && s.dom.parentNode == this.contentDOM && !s.children.length ? lr : ti;
      }
      i = o;
    }
    this.dirty = lr;
  }
  markParentsDirty() {
    let e = 1;
    for (let t = this.parent; t; t = t.parent, e++) {
      let i = e == 1 ? lr : hc;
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
class uu extends As {
  constructor(e, t, i, r) {
    let s, o = t.type.toDOM;
    if (typeof o == "function" && (o = o(i, () => {
      if (!s) return r;
      if (s.parent) return s.parent.posBeforeChild(s);
    })), !t.type.spec.raw) {
      let a = ie(o) ? o : document.createElement("span");
      a != o && (a.appendChild(o), o = a), a.hasAttribute("contenteditable") || (a.contentEditable = "false"), a.classList.add("ProseMirror-widget");
    }
    super(e, [], o, null), this.widget = t, this.widget = t, s = this;
  }
  matchesWidget(e) {
    return this.dirty == Hn && e.type.eq(this.widget.type);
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
class om extends As {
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
class Ki extends As {
  constructor(e, t, i, r, s) {
    super(e, [], i, r), this.mark = t, this.spec = s;
  }
  static create(e, t, i, r) {
    let s = r.nodeViews[t.type.name], o = s && s(t, r, i);
    return (!o || !o.dom) && (o = xr.renderSpec(document, t.type.spec.toDOM(t, i), null, t.attrs)), new Ki(e, t, o.dom, o.contentDOM || o.dom, o);
  }
  parseRule() {
    return this.dirty & ti || this.mark.type.spec.reparseInView ? null : { mark: this.mark.type.name, attrs: this.mark.attrs, contentElement: this.contentDOM };
  }
  matchesMark(e) {
    return this.dirty != ti && this.mark.eq(e);
  }
  markDirty(e, t) {
    if (super.markDirty(e, t), this.dirty != Hn) {
      let i = this.parent;
      for (; !i.node; ) i = i.parent;
      i.dirty < this.dirty && (i.dirty = this.dirty), this.dirty = Hn;
    }
  }
  slice(e, t, i) {
    let r = Ki.create(this.parent, this.mark, !0, i), s = this.children, o = this.size;
    t < o && (s = Da(s, t, o, i)), e > 0 && (s = Da(s, 0, e, i));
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
class Hi extends As {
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
      else if (!Ut(u)) throw new RangeError("Text must be rendered as a DOM text node");
    } else u || ({ dom: u, contentDOM: f } = xr.renderSpec(document, t.type.spec.toDOM(t), null, t.attrs));
    !f && !t.isText && u.nodeName != "BR" && (u.hasAttribute("contenteditable") || (u.contentEditable = "false"), t.type.spec.draggable && (u.draggable = !0));
    let h = u;
    return u = mu(u, i, t), d ? l = new am(e, t, i, r, u, f || null, h, d) : t.isText ? new Po(e, t, i, r, u, h) : new Hi(e, t, i, r, u, f || null, h);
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
        let i = e && e.find((r) => ie(r) && e.indexOf(r.parentNode) < 0 && this.dom.contains(r));
        i ? t.contentElement = i : t.getContent = () => T.empty;
      }
    }
    return t;
  }
  matchesNode(e, t, i) {
    return this.dirty == Hn && e.eq(this.node) && yo(t, this.outerDeco) && i.eq(this.innerDeco);
  }
  get size() {
    return this.node.nodeSize;
  }
  get border() {
    return this.node.isLeaf ? 0 : 1;
  }
  updateChildren(e, t) {
    let i = this.node.inlineContent, r = t, s = e.composing ? this.localCompositionInfo(e, t) : null, o = s && s.pos > -1 ? s : null, a = s && s.pos < 0, l = new cm(this, o && o.node, e), d = this.node.inlineContent, u = d && this.node.isBlock;
    fm(this.node, this.innerDeco, (f, h, p) => {
      f.spec.marks ? l.syncToMarks(f.spec.marks, i, e, h) : f.type.side >= 0 && !p && l.syncToMarks(h == this.node.childCount ? Xe.none : this.node.child(h).marks, i, e, h), l.placeWidget(f, e, r);
    }, (f, h, p, m) => {
      l.syncToMarks(f.marks, i, e, m), u && f.isAtom && !f.isText && l.addHackNode("IMG", l.top);
      let b;
      l.findNodeMatch(f, h, p, m) || a && e.state.selection.from > r && e.state.selection.to < r + f.nodeSize && (b = l.findIndexWithChild(s.node)) > -1 && l.updateNodeAt(f, h, p, b, e) || l.updateNextNode(f, h, p, e, m, r) || l.addNode(f, h, p, e, r), r += f.nodeSize, d && (u = f.isAtom && !f.isText);
    }), l.syncToMarks([], i, e, 0), this.node.isTextblock && l.addTextblockHacks(), l.destroyRest(), (l.changed || this.dirty == lr) && (o && this.protectLocalComposition(e, o), hu(this.contentDOM, this.children, e), qr && hm(this.dom));
  }
  localCompositionInfo(e, t) {
    let { from: i, to: r } = e.state.selection;
    if (!(e.state.selection instanceof de) || i < t || r > t + this.node.content.size) return null;
    let s = e.input.compositionNode;
    if (!s || !this.dom.contains(s.parentNode)) return null;
    if (this.node.inlineContent) {
      let o = s.nodeValue, a = pm(this.node.content, o, i - t, r - t);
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
    let o = new om(this, s, t, r);
    e.input.compositionNodes.push(o), this.children = Da(this.children, i, i + r.length, e, o);
  }
  update(e, t, i, r) {
    return this.dirty == ti || !e.sameMarkup(this.node) ? !1 : (this.updateInner(e, t, i, r), !0);
  }
  updateInner(e, t, i, r) {
    this.updateOuterDeco(t), this.node = e, this.innerDeco = i, this.contentDOM && this.updateChildren(r, this.posAtStart), this.dirty = Hn;
  }
  updateOuterDeco(e) {
    if (yo(e, this.outerDeco)) return;
    let t = !ie(this.nodeDOM), i = this.dom;
    this.dom = pu(this.dom, this.nodeDOM, Aa(this.outerDeco, this.node, t), Aa(e, this.node, t)), this.dom != i && (i.pmViewDesc = void 0, this.dom.pmViewDesc = this), this.outerDeco = e;
  }
  selectNode() {
    ie(this.nodeDOM) && (this.nodeDOM.classList.add("ProseMirror-selectednode"), (this.contentDOM || !this.node.type.spec.draggable) && (this.nodeDOM.draggable = !0));
  }
  deselectNode() {
    ie(this.nodeDOM) && (this.nodeDOM.classList.remove("ProseMirror-selectednode"), (this.contentDOM || !this.node.type.spec.draggable) && this.nodeDOM.removeAttribute("draggable"));
  }
  get domAtom() {
    return this.node.isAtom;
  }
}
function pc(n, e, t, i, r) {
  mu(i, e, n);
  let s = new Hi(void 0, n, e, t, i, i, i);
  return s.contentDOM && s.updateChildren(r, 0), s;
}
class Po extends Hi {
  constructor(e, t, i, r, s, o) {
    super(e, t, i, r, s, null, o);
  }
  parseRule() {
    let e = this.nodeDOM.parentNode;
    for (; e && e != this.dom && !e.pmIsDeco; ) e = e.parentNode;
    return { skip: e || !0 };
  }
  update(e, t, i, r) {
    return this.dirty == ti || this.dirty != Hn && !this.inParent() || !e.sameMarkup(this.node) ? !1 : (this.updateOuterDeco(t), (this.dirty != Hn || e.text != this.node.text) && e.text != this.nodeDOM.nodeValue && (this.nodeDOM.nodeValue = e.text, r.trackWrites == this.nodeDOM && (r.trackWrites = null)), this.node = e, this.dirty = Hn, !0);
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
    return new Po(this.parent, r, this.outerDeco, this.innerDeco, s, s);
  }
  markDirty(e, t) {
    super.markDirty(e, t), this.dom != this.nodeDOM && (e == 0 || t == this.nodeDOM.nodeValue.length) && (this.dirty = ti);
  }
  get domAtom() {
    return !1;
  }
  isText(e) {
    return this.node.text == e;
  }
}
class fu extends As {
  parseRule() {
    return { ignore: !0 };
  }
  matchesHack(e) {
    return this.dirty == Hn && this.dom.nodeName == e;
  }
  get domAtom() {
    return !0;
  }
  get ignoreForCoords() {
    return this.dom.nodeName == "IMG";
  }
}
class am extends Hi {
  constructor(e, t, i, r, s, o, a, l) {
    super(e, t, i, r, s, o, a), this.spec = l;
  }
  update(e, t, i, r) {
    if (this.dirty == ti) return !1;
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
function hu(n, e, t) {
  let i = n.firstChild, r = !1;
  for (let s = 0; s < e.length; s++) {
    let o = e[s], a = o.dom;
    if (a.parentNode == n) {
      for (; a != i; )
        i = mc(i), r = !0;
      i = i.nextSibling;
    } else
      r = !0, n.insertBefore(a, i);
    if (o instanceof Ki) {
      let l = i ? i.previousSibling : n.lastChild;
      hu(o.contentDOM, o.children, t), i = l ? l.nextSibling : n.firstChild;
    }
  }
  for (; i; )
    i = mc(i), r = !0;
  r && t.trackWrites == n && (t.trackWrites = null);
}
const ms = function(n) {
  n && (this.nodeName = n);
};
ms.prototype = /* @__PURE__ */ Object.create(null);
const cr = [new ms()];
function Aa(n, e, t) {
  if (n.length == 0) return cr;
  let i = t ? cr[0] : new ms(), r = [i];
  for (let s = 0; s < n.length; s++) {
    let o = n[s].type.attrs;
    if (o) {
      o.nodeName && r.push(i = new ms(o.nodeName));
      for (let a in o) {
        let l = o[a];
        l != null && (t && r.length == 1 && r.push(i = new ms(e.isInline ? "span" : "div")), a == "class" ? i.class = (i.class ? i.class + " " : "") + l : a == "style" ? i.style = (i.style ? i.style + ";" : "") + l : a != "nodeName" && (i[a] = l));
      }
    }
  }
  return r;
}
function pu(n, e, t, i) {
  if (t == cr && i == cr) return e;
  let r = e;
  for (let s = 0; s < i.length; s++) {
    let o = i[s], a = t[s];
    if (s) {
      let l;
      a && a.nodeName == o.nodeName && r != n && (l = r.parentNode) && l.nodeName.toLowerCase() == o.nodeName || (l = document.createElement(o.nodeName), l.pmIsDeco = !0, l.appendChild(r), a = cr[0]), r = l;
    }
    lm(r, a || cr[0], o);
  }
  return r;
}
function lm(n, e, t) {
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
function mu(n, e, t) {
  return pu(n, n, cr, Aa(e, t, !ie(n)));
}
function yo(n, e) {
  if (n.length != e.length) return !1;
  for (let t = 0; t < n.length; t++) if (!n[t].type.eq(e[t].type)) return !1;
  return !0;
}
function mc(n) {
  let e = n.nextSibling;
  return n.parentNode.removeChild(n), e;
}
class cm {
  constructor(e, t, i) {
    this.lock = t, this.view = i, this.index = 0, this.stack = [], this.changed = !1, this.top = e, this.preMatch = dm(e.node.content, e);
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
      this.destroyRest(), this.top.dirty = Hn, this.index = this.stack.pop(), this.top = this.stack.pop(), o--;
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
        u instanceof Ki && u.dirty != ti && u.mark.type == e[o].type && u.spec.update && !this.isLocked(u.dom) && u.spec.update(e[o]) && (u.mark = e[o], l = this.index, this.changed = !0);
      }
      if (l > -1)
        l > this.index && (this.changed = !0, this.destroyBetween(this.index, l)), this.top = this.top.children[this.index];
      else {
        let u = Ki.create(this.top, e[o], t, i);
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
    return o.dirty == ti && o.dom == o.contentDOM && (o.dirty = lr), o.update(e, t, i, s) ? (this.destroyBetween(this.index, r), this.index++, !0) : !1;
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
      if (l instanceof Hi) {
        let d = this.preMatch.matched.get(l);
        if (d != null && d != s) return !1;
        let u = l.dom, f, h = this.isLocked(u) && !(e.isText && l.node && l.node.isText && l.nodeDOM.nodeValue == e.text && l.dirty != ti && yo(t, l.outerDeco));
        if (!h && l.update(e, t, i, r))
          return this.destroyBetween(this.index, a), l.dom != u && (this.changed = !0), this.index++, !0;
        if (!h && (f = this.recreateWrapper(l, e, t, i, r, o)))
          return this.destroyBetween(this.index, a), this.top.children[this.index] = f, f.contentDOM && (f.dirty = lr, f.updateChildren(r, o + 1), f.dirty = Hn), this.changed = !0, this.index++, !0;
        break;
      }
    }
    return !1;
  }
  recreateWrapper(e, t, i, r, s, o) {
    if (e.dirty || t.isAtom || !e.children.length || !e.node.content.eq(t.content) || !yo(i, e.outerDeco) || !r.eq(e.innerDeco)) return null;
    let a = Hi.create(this.top, t, i, r, s, o);
    if (a.contentDOM) {
      a.children = e.children, e.children = [];
      for (let l of a.children) l.parent = a;
    }
    return e.destroy(), a;
  }
  addNode(e, t, i, r, s) {
    let o = Hi.create(this.top, e, t, i, r, s);
    o.contentDOM && o.updateChildren(r, s + 1), this.top.children.splice(this.index++, 0, o), this.changed = !0;
  }
  placeWidget(e, t, i) {
    let r = this.index < this.top.children.length ? this.top.children[this.index] : null;
    if (r && r.matchesWidget(e) && (e == r.widget || !r.widget.type.toDOM.parentNode))
      this.index++;
    else {
      let s = new uu(this.top, e, t, i);
      this.top.children.splice(this.index++, 0, s), this.changed = !0;
    }
  }
  addTextblockHacks() {
    let e = this.top.children[this.index - 1], t = this.top;
    for (; e instanceof Ki; )
      t = e, e = t.children[t.children.length - 1];
    (!e || !(e instanceof Po) || /\n$/.test(e.node.text) || this.view.requiresGeckoHackNode && /\s$/.test(e.node.text)) && ((un || an) && e && e.dom.contentEditable == "false" && this.addHackNode("IMG", t), this.addHackNode("BR", this.top));
  }
  addHackNode(e, t) {
    if (t == this.top && this.index < t.children.length && t.children[this.index].matchesHack(e))
      this.index++;
    else {
      let i = document.createElement(e);
      e == "IMG" && (i.className = "ProseMirror-separator", i.alt = ""), e == "BR" && (i.className = "ProseMirror-trailingBreak");
      let r = new fu(this.top, [], i, null);
      t != this.top ? t.children.push(r) : t.children.splice(this.index++, 0, r), this.changed = !0;
    }
  }
  isLocked(e) {
    return this.lock && (e == this.lock || ie(e) && e.contains(this.lock.parentNode));
  }
}
function dm(n, e) {
  let t = e, i = t.children.length, r = n.childCount, s = /* @__PURE__ */ new Map(), o = [];
  e: for (; r > 0; ) {
    let a;
    for (; ; )
      if (i) {
        let d = t.children[i - 1];
        if (d instanceof Ki)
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
function um(n, e) {
  return n.type.side - e.type.side;
}
function fm(n, e, t, i) {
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
        f.sort(um);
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
      for (let w = 0; w < a.length; w++) a[w].to < k && (k = a[w].to);
      k < m && (l = h.cut(k - s), h = h.cut(0, k - s), m = k, p = -1);
    } else
      for (; o < r.length && r[o].to < m; ) o++;
    let b = h.isInline && !h.isLeaf ? a.filter((k) => !k.inline) : a.slice();
    i(h, b, e.forChild(s, h), p), s = m;
  }
}
function hm(n) {
  if (n.nodeName == "UL" || n.nodeName == "OL") {
    let e = n.style.cssText;
    n.style.cssText = e + "; list-style: square !important", window.getComputedStyle(n).listStyle, n.style.cssText = e;
  }
}
function pm(n, e, t, i) {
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
function Da(n, e, t, i, r) {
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
  if (Io(t)) {
    for (l = o; r && !r.node; ) r = r.parent;
    if (r && r.node.isAtom && se.isSelectable(r.node) && r.parent && !(r.node.isInline && Vp(t.focusNode, t.focusOffset, r.dom))) {
      let f = r.posBefore;
      d = new se(o == f ? a : i.resolve(f));
    } else if (Rn && e == "key" && o > n.state.selection.to && ie(t.focusNode) && t.focusOffset == t.focusNode.childNodes.length && r && r.posAtStart > n.state.selection.to)
      for (let f = t.focusNode; ; f = f.parentNode) {
        if (getComputedStyle(f).overflow != "visible") {
          d = Te.findFrom(i.resolve(r.posAtStart), 1);
          break;
        }
        if (f == r.dom || f.nextSibling || !f.parentNode || !ie(f.parentNode)) break;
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
function gu(n) {
  return n.editable ? n.hasFocus() : bu(n) && document.activeElement && document.activeElement.contains(n.dom);
}
function Ni(n, e = !1) {
  let t = n.state.selection;
  if (vu(n, t), !gu(n)) return;
  let i = n.input.mouseDown;
  if (!e && an && i) {
    let r = n.domSelectionRange(), s = n.domObserver.currentSelection;
    if (r.anchorNode && s.anchorNode && yr(r.anchorNode, r.anchorOffset, s.anchorNode, s.anchorOffset) && i.delaySelUpdate()) {
      n.domObserver.setCurSelection();
      return;
    }
  }
  if (n.domObserver.disconnectSelection(), n.cursorWrapper)
    gm(n);
  else {
    let { anchor: r, head: s } = t, o, a;
    gc && !(t instanceof de) && (t.$from.parent.inlineContent || (o = vc(n, t.from)), !t.empty && !t.$from.parent.inlineContent && (a = vc(n, t.to))), n.docView.setSelection(r, s, n, e), gc && (o && bc(o), a && bc(a)), t.visible ? n.dom.classList.remove("ProseMirror-hideselection") : (n.dom.classList.add("ProseMirror-hideselection"), "onselectionchange" in document && mm(n));
  }
  n.domObserver.setCurSelection(), n.domObserver.connectSelection();
}
const gc = un || an && iu < 63;
function vc(n, e) {
  let { node: t, offset: i } = n.docView.domFromPos(e, 0), r = i < t.childNodes.length ? t.childNodes[i] : null, s = i ? t.childNodes[i - 1] : null;
  if (un && r && r.contentEditable == "false") return da(r);
  if ((!r || r.contentEditable == "false") && (!s || s.contentEditable == "false")) {
    if (r) return da(r);
    if (s) return da(s);
  }
}
function da(n) {
  return n.contentEditable = "true", un && n.draggable && (n.draggable = !1, n.wasDraggable = !0), n;
}
function bc(n) {
  n.contentEditable = "false", n.wasDraggable && (n.draggable = !0, n.wasDraggable = null);
}
function mm(n) {
  let e = n.dom.ownerDocument;
  e.removeEventListener("selectionchange", n.input.hideSelectionGuard);
  let t = n.domSelectionRange(), i = t.anchorNode, r = t.anchorOffset;
  e.addEventListener("selectionchange", n.input.hideSelectionGuard = () => {
    (t.anchorNode != i || t.anchorOffset != r) && (e.removeEventListener("selectionchange", n.input.hideSelectionGuard), setTimeout(() => {
      (!gu(n) || n.state.selection.visible) && n.dom.classList.remove("ProseMirror-hideselection");
    }, 20));
  });
}
function gm(n) {
  let e = n.domSelection();
  if (!e) return;
  let t = n.cursorWrapper.dom, i = t.nodeName == "IMG";
  i ? e.collapse(t.parentNode, sn(t) + 1) : e.collapse(t, 0), !i && !n.state.selection.visible && Nn && qi <= 11 && (t.disabled = !0, t.disabled = !1);
}
function vu(n, e) {
  if (e instanceof se) {
    let t = n.docView.descAt(e.from);
    t != n.lastSelectedViewDesc && (yc(n), t && t.selectNode(), n.lastSelectedViewDesc = t);
  } else
    yc(n);
}
function yc(n) {
  n.lastSelectedViewDesc && (n.lastSelectedViewDesc.parent && n.lastSelectedViewDesc.deselectNode(), n.lastSelectedViewDesc = void 0);
}
function el(n, e, t, i) {
  return n.someProp("createSelectionBetween", (r) => r(n, e, t)) || de.between(e, t, i);
}
function kc(n) {
  return n.editable && !n.hasFocus() ? !1 : bu(n);
}
function bu(n) {
  let e = n.domSelectionRange();
  if (!e.anchorNode) return !1;
  try {
    return kr(n.dom, e.anchorNode) && (n.editable || kr(n.dom, e.focusNode));
  } catch {
    return !1;
  }
}
function vm(n) {
  let e = n.docView.domFromPos(n.state.selection.anchor, 0), t = n.domSelectionRange();
  return yr(e.node, e.offset, t.anchorNode, t.anchorOffset);
}
function Ia(n, e) {
  let { $anchor: t, $head: i } = n.selection, r = e > 0 ? t.max(i) : t.min(i), s = r.parent.inlineContent ? r.depth ? n.doc.resolve(e > 0 ? r.after() : r.before()) : null : r;
  return s && Te.findFrom(s, e);
}
function Fi(n, e) {
  return n.dispatch(n.state.tr.setSelection(e).scrollIntoView()), !0;
}
function wc(n, e, t) {
  let i = n.state.selection;
  if (i instanceof de)
    if (t.indexOf("s") > -1) {
      let { $head: r } = i, s = r.textOffset ? null : e < 0 ? r.nodeBefore : r.nodeAfter;
      if (!s || s.isText || !s.isLeaf) return !1;
      let o = n.state.doc.resolve(r.pos + s.nodeSize * (e < 0 ? -1 : 1));
      return Fi(n, new de(i.$anchor, o));
    } else if (i.empty) {
      if (n.endOfTextblock(e > 0 ? "forward" : "backward")) {
        let r = Ia(n.state, e);
        return r && r instanceof se ? Fi(n, r) : !1;
      } else if (!qn || t.indexOf("m") < 0) {
        let r = i.$head, s = r.textOffset ? null : e < 0 ? r.nodeBefore : r.nodeAfter, o;
        if (!s || s.isText) return !1;
        let a = e < 0 ? r.pos - s.nodeSize : r.pos;
        return s.isAtom || (o = n.docView.descAt(a)) && !o.contentDOM ? se.isSelectable(s) ? Fi(n, new se(e < 0 ? n.state.doc.resolve(r.pos - s.nodeSize) : r)) : Fi(n, new de(n.state.doc.resolve(e < 0 ? a : a + s.nodeSize))) : !1;
      }
    } else return !1;
  else {
    if (i instanceof se && i.node.isInline)
      return Fi(n, new de(e > 0 ? i.$to : i.$from));
    {
      let r = Ia(n.state, e);
      return r ? Fi(n, r) : !1;
    }
  }
}
function gs(n, e) {
  let t = n.pmViewDesc;
  return t ? t.size == 0 && (e < 0 || n.nextSibling || n.nodeName != "BR") : ie(n) && n.contentEditable == "false";
}
function _r(n, e) {
  return e < 0 ? bm(n) : ym(n);
}
function bm(n) {
  let e = n.domSelectionRange(), t = e.focusNode, i = e.focusOffset;
  if (!t) return;
  let r, s, o = !1;
  for (Rn && ie(t) && i < dn(t) && gs(t.childNodes[i], -1) && (o = !0); ; )
    if (i > 0) {
      if (!ie(t)) break;
      let a = t.childNodes[i - 1];
      if (gs(a, -1))
        r = t, s = --i;
      else if (Ut(a))
        t = a, i = t.nodeValue.length;
      else
        break;
    } else {
      if (yu(t))
        break;
      {
        let a = t.previousSibling;
        for (; a && gs(a, -1); )
          r = t.parentNode, s = sn(a), a = a.previousSibling;
        if (a)
          t = a, i = dn(t);
        else {
          if (t = t.parentNode, t == n.dom) break;
          i = 0;
        }
      }
    }
  o ? Ra(n, t, i) : r && Ra(n, r, s);
}
function ym(n) {
  let e = n.domSelectionRange(), t = e.focusNode, i = e.focusOffset;
  if (!t) return;
  let r = dn(t), s, o;
  for (; ; )
    if (i < r) {
      if (!ie(t)) break;
      let a = t.childNodes[i];
      if (gs(a, 1))
        s = t, o = ++i;
      else
        break;
    } else {
      if (yu(t))
        break;
      {
        let a = t.nextSibling;
        for (; a && gs(a, 1); )
          s = a.parentNode, o = sn(a) + 1, a = a.nextSibling;
        if (a)
          t = a, i = 0, r = dn(t);
        else {
          if (t = t.parentNode, t == n.dom) break;
          i = r = 0;
        }
      }
    }
  s && Ra(n, s, o);
}
function yu(n) {
  let e = n.pmViewDesc;
  return e && e.node && e.node.isBlock;
}
function km(n, e) {
  for (; n && e == n.childNodes.length && !Os(n); )
    e = sn(n) + 1, n = n.parentNode;
  for (; n && e < n.childNodes.length; ) {
    let t = n.childNodes[e];
    if (Ut(t)) return t;
    if (ie(t) && t.contentEditable == "false") break;
    n = t, e = 0;
  }
}
function wm(n, e) {
  for (; n && !e && !Os(n); )
    e = sn(n), n = n.parentNode;
  for (; n && e; ) {
    let t = n.childNodes[e - 1];
    if (Ut(t)) return t;
    if (ie(t) && t.contentEditable == "false") break;
    n = t, e = n.childNodes.length;
  }
}
function Ra(n, e, t) {
  if (!Ut(e)) {
    let o, a;
    (a = km(e, t)) ? (e = a, t = 0) : (o = wm(e, t)) && (e = o, t = o.nodeValue.length);
  }
  let i = n.domSelection(), r = n.domSelectionRange();
  if (!i) return;
  Io(r) ? i.collapse(e, t) : i.extend && (i.collapse(r.anchorNode, r.anchorOffset), i.extend(e, t)), n.domObserver.setCurSelection();
  let { state: s } = n;
  setTimeout(() => {
    n.state == s && Ni(n);
  }, 50);
}
function xc(n, e) {
  let t = n.state.doc.resolve(e);
  if (!(an || ru) && t.parent.inlineContent) {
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
function Sc(n, e, t) {
  let i = n.state.selection;
  if (i instanceof de && !i.empty || t.indexOf("s") > -1 || qn && t.indexOf("m") > -1) return !1;
  let { $from: r, $to: s } = i;
  if (!r.parent.inlineContent || n.endOfTextblock(e < 0 ? "up" : "down")) {
    let o = Ia(n.state, e);
    if (o && o instanceof se) return Fi(n, o);
  }
  if (!r.parent.inlineContent) {
    let o = e < 0 ? r : s, a = i instanceof In ? Te.near(o, e) : Te.findFrom(o, e);
    return a ? Fi(n, a) : !1;
  }
  return !1;
}
function Cc(n, e) {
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
function Mc(n, e, t) {
  n.domObserver.stop(), e.contentEditable = t, n.domObserver.start();
}
function xm(n) {
  if (!un || n.state.selection.$head.parentOffset > 0) return !1;
  let { focusNode: e, focusOffset: t } = n.domSelectionRange();
  if (e && ie(e) && t == 0 && e.firstChild && ie(e.firstChild) && e.firstChild.contentEditable == "false") {
    let i = e.firstChild;
    Mc(n, i, "true"), setTimeout(() => Mc(n, i, "false"), 20);
  }
  return !1;
}
function Sm(n) {
  let e = "";
  return n.ctrlKey && (e += "c"), n.metaKey && (e += "m"), n.altKey && (e += "a"), n.shiftKey && (e += "s"), e;
}
function Cm(n, e) {
  let t = e.keyCode, i = Sm(e);
  if (t == 8 || qn && t == 72 && i == "c")
    return Cc(n, -1) || _r(n, -1);
  if (t == 46 && !e.shiftKey || qn && t == 68 && i == "c")
    return Cc(n, 1) || _r(n, 1);
  if (t == 13 || t == 27)
    return !0;
  if (t == 37 || qn && t == 66 && i == "c") {
    let r = t == 37 ? xc(n, n.state.selection.from) == "ltr" ? -1 : 1 : -1;
    return wc(n, r, i) || _r(n, r);
  } else if (t == 39 || qn && t == 70 && i == "c") {
    let r = t == 39 ? xc(n, n.state.selection.from) == "ltr" ? 1 : -1 : 1;
    return wc(n, r, i) || _r(n, r);
  } else {
    if (t == 38 || qn && t == 80 && i == "c")
      return Sc(n, -1, i) || _r(n, -1);
    if (t == 40 || qn && t == 78 && i == "c")
      return xm(n) || Sc(n, 1, i) || _r(n, 1);
    if (i == (qn ? "m" : "c") && (t == 66 || t == 73 || t == 89 || t == 90))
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
  let o = n.someProp("clipboardSerializer") || xr.fromSchema(n.state.schema), a = Mu(), l = a.createElement("div");
  l.appendChild(o.serializeFragment(i, { document: a }));
  let d = l.firstChild, u, f = 0;
  for (; d && ie(d) && (u = Cu[d.nodeName.toLowerCase()]); ) {
    for (let p = u.length - 1; p >= 0; p--) {
      let m = a.createElement(u[p]);
      for (; l.firstChild; ) m.appendChild(l.firstChild);
      l.appendChild(m), f++;
    }
    d = l.firstChild;
  }
  d && ie(d) && d.setAttribute("data-pm-slice", `${r} ${s}${f ? ` -${f}` : ""} ${JSON.stringify(t)}`);
  let h = n.someProp("clipboardTextSerializer", (p) => p(e, n)) || e.content.textBetween(0, e.content.size, `

`);
  return { dom: l, text: h, slice: e };
}
function ku(n, e, t, i, r) {
  let s = r.parent.type.spec.code, o, a;
  if (!t && !e) return null;
  let l = !!e && (i || s || !t);
  if (l) {
    if (n.someProp("transformPastedText", (h) => {
      e = h(e, s || i, n);
    }), s)
      return a = new J(T.from(n.state.schema.text(e.replace(/\r\n?/g, `
`))), 0, 0), n.someProp("transformPasted", (h) => {
        a = h(a, n, !0);
      }), a;
    let f = n.someProp("clipboardTextParser", (h) => h(e, r, i, n));
    if (f)
      a = f;
    else {
      let h = r.marks(), { schema: p } = n.state, m = xr.fromSchema(p);
      o = document.createElement("div"), e.split(/(?:\r\n?|\n)+/).forEach((b) => {
        let k = o.appendChild(document.createElement("p"));
        b && k.appendChild(m.serializeNode(p.text(b, h)));
      });
    }
  } else
    n.someProp("transformPastedHTML", (f) => {
      t = f(t, n);
    }), o = Tm(t), Ro && _m(o);
  let d = o && o.querySelector("[data-pm-slice]"), u = d && /^(\d+) (\d+)(?: -(\d+))? (.*)/.exec(d.getAttribute("data-pm-slice") || "");
  if (u && u[3]) for (let f = +u[3]; f > 0; f--) {
    let h = o.firstChild;
    for (; h && !ie(h); ) h = h.nextSibling;
    if (!h) break;
    o = h;
  }
  if (a || (a = (n.someProp("clipboardParser") || n.someProp("domParser") || Ui.fromSchema(n.state.schema)).parseSlice(o, { preserveWhitespace: !!(l || u), context: r, ruleFromNode(h) {
    return h.nodeName == "BR" && !h.nextSibling && h.parentNode && !Mm.test(h.parentNode.nodeName) ? { ignore: !0 } : null;
  } })), u)
    a = Om(Ec(a, +u[1], +u[2]), u[4]);
  else if (a = J.maxOpen(Em(a.content, r), !0), a.openStart || a.openEnd) {
    let f = 0, h = 0;
    for (let p = a.content.firstChild; f < a.openStart && !p.type.spec.isolating; f++, p = p.firstChild)
      ;
    for (let p = a.content.lastChild; h < a.openEnd && !p.type.spec.isolating; h++, p = p.lastChild)
      ;
    a = Ec(a, f, h);
  }
  return n.someProp("transformPasted", (f) => {
    a = f(a, n, l);
  }), a;
}
const Mm = /^(a|abbr|acronym|b|cite|code|del|em|i|ins|kbd|label|output|q|ruby|s|samp|span|strong|sub|sup|time|u|tt|var)$/i;
function Em(n, e) {
  if (n.childCount < 2) return n;
  for (let t = e.depth; t >= 0; t--) {
    let r = e.node(t).contentMatchAt(e.index(t)), s, o = [];
    if (n.forEach((a) => {
      if (!o) return;
      let l = r.findWrapping(a.type), d;
      if (!l) return o = null;
      if (d = o.length && s.length && xu(l, s, a, o[o.length - 1], 0))
        o[o.length - 1] = d;
      else {
        o.length && (o[o.length - 1] = Su(o[o.length - 1], s.length));
        let u = wu(a, l);
        o.push(u), r = r.matchType(u.type), s = l;
      }
    }), o) return T.from(o);
  }
  return n;
}
function wu(n, e, t = 0) {
  for (let i = e.length - 1; i >= t; i--) n = e[i].create(null, T.from(n));
  return n;
}
function xu(n, e, t, i, r) {
  if (r < n.length && r < e.length && n[r] == e[r]) {
    let s = xu(n, e, t, i.lastChild, r + 1);
    if (s) return i.copy(i.content.replaceChild(i.childCount - 1, s));
    if (i.contentMatchAt(i.childCount).matchType(r == n.length - 1 ? t.type : n[r + 1])) return i.copy(i.content.append(T.from(wu(t, n, r + 1))));
  }
}
function Su(n, e) {
  if (e == 0) return n;
  let t = n.content.replaceChild(n.childCount - 1, Su(n.lastChild, e - 1)), i = n.contentMatchAt(n.childCount).fillBefore(T.empty, !0);
  return n.copy(t.append(i));
}
function Pa(n, e, t, i, r, s) {
  let o = e < 0 ? n.firstChild : n.lastChild, a = o.content;
  return n.childCount > 1 && (s = 0), r < i - 1 && (a = Pa(a, e, t, i, r + 1, s)), r >= t && (a = e < 0 ? o.contentMatchAt(0).fillBefore(a, s <= r).append(a) : a.append(o.contentMatchAt(o.childCount).fillBefore(T.empty, !0))), n.replaceChild(e < 0 ? 0 : n.childCount - 1, o.copy(a));
}
function Ec(n, e, t) {
  return e < n.openStart && (n = new J(Pa(n.content, -1, e, n.openStart, 0, n.openEnd), e, n.openEnd)), t < n.openEnd && (n = new J(Pa(n.content, 1, t, n.openEnd, 0, 0), n.openStart, t)), n;
}
const Cu = { thead: ["table"], tbody: ["table"], tfoot: ["table"], caption: ["table"], colgroup: ["table"], col: ["table", "colgroup"], tr: ["table", "tbody"], td: ["table", "tbody", "tr"], th: ["table", "tbody", "tr"] };
function Mu() {
  return document.implementation.createHTMLDocument("title");
}
let ns = null;
function Nm(n) {
  let e = window.trustedTypes;
  if (!e) return n;
  if (!ns) {
    if (ns = e.defaultPolicy) try {
      return ns.createHTML(n);
    } catch {
    }
    ns = e.createPolicy("ProseMirrorClipboard", { createHTML: (t) => t });
  }
  return ns.createHTML(n);
}
function Tm(n) {
  let e = /^(\s*<meta [^>]*>)*/.exec(n);
  e && (n = n.slice(e[0].length));
  let t = Mu(), i = t.body, r = /<([a-z][^>\s]+)/i.exec(n), s;
  if ((s = r && Cu[r[1].toLowerCase()]) && (n = s.map((o) => "<" + o + ">").join("") + n + s.map((o) => "</" + o + ">").reverse().join("")), i.innerHTML = Nm(n), s) for (let o = 0; o < s.length; o++) i = i.querySelector(s[o]) || i;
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
function _m(n) {
  let e = n.querySelectorAll(an ? "span:not([class]):not([style])" : "span.Apple-converted-space");
  for (let t = 0; t < e.length; t++) {
    let i = e[t];
    i.childNodes.length == 1 && i.textContent == " " && i.parentNode && i.parentNode.replaceChild(n.ownerDocument.createTextNode(" "), i);
  }
}
function Om(n, e) {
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
      r = T.from(l.create(i[a + 1], r));
    } catch {
      break;
    }
    s++, o++;
  }
  return new J(r, s, o);
}
const wn = {}, xn = {}, Am = { touchstart: !0, touchmove: !0 };
class Dm {
  constructor() {
    this.shiftKey = !1, this.mouseDown = null, this.lastKeyCode = null, this.lastKeyCodeTime = 0, this.lastKeyDispatched = !1, this.lastClick = { time: 0, x: 0, y: 0, type: "", button: 0 }, this.lastSelectionOrigin = null, this.lastSelectionTime = 0, this.lastIOSEnter = 0, this.lastIOSEnterFallbackTimeout = -1, this.lastFocus = 0, this.lastTouch = 0, this.lastChromeDelete = 0, this.composing = !1, this.compositionNode = null, this.composingTimeout = -1, this.compositionNodes = [], this.compositionEndedAt = -2e8, this.compositionID = 1, this.badSafariComposition = !1, this.compositionPendingChanges = 0, this.domChangeCount = 0, this.eventHandlers = /* @__PURE__ */ Object.create(null), this.hideSelectionGuard = null;
  }
}
function Im(n) {
  for (let e in wn) {
    let t = wn[e];
    n.dom.addEventListener(e, n.input.eventHandlers[e] = (i) => {
      Pm(n, i) && !nl(n, i) && (n.editable || !(i.type in xn)) && t(n, i);
    }, Am[e] ? { passive: !0 } : void 0);
  }
  un && n.dom.addEventListener("input", () => null), Ba(n);
}
function Mi(n, e) {
  n.input.lastSelectionOrigin = e, n.input.lastSelectionTime = Date.now();
}
function Rm(n) {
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
function Pm(n, e) {
  if (!e.bubbles) return !0;
  if (e.defaultPrevented) return !1;
  for (let t = e.target; t != n.dom; t = t.parentNode) if (!t || t.nodeType == 11 || t.pmViewDesc && t.pmViewDesc.stopEvent(e)) return !1;
  return !0;
}
function Bm(n, e) {
  !nl(n, e) && wn[e.type] && (n.editable || !(e.type in xn)) && wn[e.type](n, e);
}
function Vi(n, e) {
  let { input: t } = n;
  return t.lastKeyDispatched || n.composing ? !1 : (t.lastKeyDispatched = !0, typeof e == "string" && (e = jp(e == "Backspace" ? 8 : 13, e)), n.someProp("handleKeyDown", (i) => i(n, e)));
}
xn.keydown = (n, e) => {
  let t = e;
  if (n.input.shiftKey = t.keyCode == 16 || t.shiftKey, !_u(n) && (n.input.lastKeyCode = t.keyCode, n.input.lastKeyCodeTime = Date.now(), n.input.lastKeyDispatched = !1, !(Ci && an && t.keyCode == 13)))
    if (t.keyCode != 229 && n.domObserver.forceFlush(), qr && t.keyCode == 13 && !t.ctrlKey && !t.altKey && !t.metaKey) {
      let i = Date.now();
      n.input.lastIOSEnter = i, n.input.lastIOSEnterFallbackTimeout = setTimeout(() => {
        n.input.lastIOSEnter == i && (Vi(n, "Enter"), n.input.lastIOSEnter = 0);
      }, 200);
    } else Vi(n, t) || Cm(n, t) ? t.preventDefault() : Mi(n, "key");
};
xn.keyup = (n, e) => {
  e.keyCode == 16 && (n.input.shiftKey = !1);
};
xn.keypress = (n, e) => {
  let t = e;
  if (_u(n) || !t.charCode || t.ctrlKey && !t.altKey || qn && t.metaKey) return;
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
function Ds(n) {
  return { left: n.clientX, top: n.clientY };
}
function zm(n, e) {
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
function Is(n, e, t) {
  if (n.focused || n.focus(), n.state.selection.eq(e)) return;
  let i = n.state.tr.setSelection(e);
  i.setMeta("pointer", !0), n.dispatch(i);
}
function Fm(n, e) {
  if (e == -1) return !1;
  let t = n.state.doc.resolve(e), i = t.nodeAfter;
  return i && i.isAtom && se.isSelectable(i) ? (Is(n, new se(t)), !0) : !1;
}
function Lm(n, e) {
  if (e == -1) return !1;
  let t = n.state.selection, i, r;
  t instanceof se && (i = t.node);
  let s = n.state.doc.resolve(e);
  for (let o = s.depth + 1; o > 0; o--) {
    let a = o > s.depth ? s.nodeAfter : s.node(o);
    if (se.isSelectable(a)) {
      i && t.$from.depth > 0 && o >= t.$from.depth && s.before(t.$from.depth + 1) == t.$from.pos ? r = s.before(t.$from.depth) : r = s.before(o);
      break;
    }
  }
  return r != null ? (Is(n, se.create(n.state.doc, r)), !0) : !1;
}
function Vm(n, e, t, i, r) {
  return il(n, "handleClickOn", e, t, i) || n.someProp("handleClick", (s) => s(n, e, i)) || (r ? Lm(n, t) : Fm(n, t));
}
function jm(n, e, t, i) {
  return il(n, "handleDoubleClickOn", e, t, i) || n.someProp("handleDoubleClick", (r) => r(n, e, i));
}
function Wm(n, e, t, i) {
  return il(n, "handleTripleClickOn", e, t, i) || n.someProp("handleTripleClick", (r) => r(n, e, i)) || Um(n, t, i);
}
function Um(n, e, t) {
  if (t.button != 0) return !1;
  let i = Eu(n, e, !0), r = n.state.doc;
  return i ? (Is(n, i), i instanceof de && r.eq(n.state.doc) && (n.input.mouseDown = new Km(n, i)), !0) : !1;
}
function Eu(n, e, t) {
  let i = n.state.doc;
  if (e == -1) return i.inlineContent ? de.create(i, 0, i.content.size) : null;
  let r = i.resolve(e);
  for (let s = r.depth + 1; s > 0; s--) {
    let o = s > r.depth ? r.nodeAfter : r.node(s), a = r.before(s);
    if (o.inlineContent) return de.create(i, a + 1, a + 1 + o.content.size);
    if (t && se.isSelectable(o)) return se.create(i, a);
  }
  return null;
}
function rl(n) {
  return ko(n);
}
const Nu = qn ? "metaKey" : "ctrlKey";
wn.mousedown = (n, e) => {
  let t = e;
  n.input.shiftKey = t.shiftKey;
  let i = rl(n), r = Date.now(), s = "singleClick";
  r - n.input.lastClick.time < 500 && zm(t, n.input.lastClick) && !t[Nu] && n.input.lastClick.button == t.button && (n.input.lastClick.type == "singleClick" ? s = "doubleClick" : n.input.lastClick.type == "doubleClick" && (s = "tripleClick")), n.input.lastClick = { time: r, x: t.clientX, y: t.clientY, type: s, button: t.button }, n.input.mouseDown && n.input.mouseDown.done();
  let o = n.posAtCoords(Ds(t));
  o && (s == "singleClick" ? n.input.mouseDown = new qm(n, o, t, !!i) : (s == "doubleClick" ? jm : Wm)(n, o.pos, o.inside, t) ? t.preventDefault() : Mi(n, "pointer"));
};
class Tu {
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
class qm extends Tu {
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
    this.target = l && ie(l.nodeDOM) ? l.nodeDOM : null;
    let { selection: d } = e.state;
    i.button == 0 && (s.type.spec.draggable && s.type.spec.selectable !== !1 || d instanceof se && d.from <= o && d.to > o) && (this.mightDrag = { node: s, pos: o, addAttr: !!(this.target && !this.target.draggable), setUneditable: !!(this.target && Rn && !this.target.hasAttribute("contentEditable")) }), this.target && this.mightDrag && (this.mightDrag.addAttr || this.mightDrag.setUneditable) && (this.view.domObserver.stop(), this.mightDrag.addAttr && (this.target.draggable = !0), this.mightDrag.setUneditable && setTimeout(() => {
      this.view.input.mouseDown == this && this.target.setAttribute("contentEditable", "false");
    }, 20), this.view.domObserver.start()), Mi(e, "pointer");
  }
  done() {
    super.done(), this.mightDrag && this.target && (this.view.domObserver.stop(), this.mightDrag.addAttr && this.target.removeAttribute("draggable"), this.mightDrag.setUneditable && this.target.removeAttribute("contentEditable"), this.view.domObserver.start()), this.delayedSelectionSync && setTimeout(() => {
      this.view.isDestroyed || Ni(this.view);
    });
  }
  up(e) {
    if (this.done(), !this.view.dom.contains(e.target)) return;
    let t = this.pos;
    this.view.state.doc != this.startDoc && (t = this.view.posAtCoords(Ds(e))), this.updateAllowDefault(e), this.allowDefault || !t ? Mi(this.view, "pointer") : Vm(this.view, t.pos, t.inside, e, this.selectNode) ? e.preventDefault() : e.button == 0 && (this.flushed || un && this.mightDrag && !this.mightDrag.node.isAtom || an && !this.view.state.selection.visible && Math.min(Math.abs(t.pos - this.view.state.selection.from), Math.abs(t.pos - this.view.state.selection.to)) <= 2) ? (Is(this.view, Te.near(this.view.state.doc.resolve(t.pos))), e.preventDefault()) : Mi(this.view, "pointer");
  }
  move(e) {
    this.updateAllowDefault(e), Mi(this.view, "pointer"), super.move(e);
  }
  updateAllowDefault(e) {
    !this.allowDefault && (Math.abs(this.event.x - e.clientX) > 4 || Math.abs(this.event.y - e.clientY) > 4) && (this.allowDefault = !0);
  }
  delaySelUpdate() {
    return this.allowDefault ? (this.delayedSelectionSync = !0, !0) : !1;
  }
}
class Km extends Tu {
  constructor(e, t) {
    super(e), this.startSelection = t, this.startDoc = e.state.doc;
  }
  move(e) {
    if (e.buttons == 0 || this.view.isDestroyed || !this.view.state.doc.eq(this.startDoc)) {
      this.done();
      return;
    }
    e.preventDefault(), Mi(this.view, "pointer");
    let t = this.view.posAtCoords(Ds(e)), i = t && Eu(this.view, t.inside, !1);
    if (!i) return;
    let { doc: r } = this.view.state, s = this.startSelection, [o, a] = i.from < s.from ? [s.to, i.from] : [s.from, i.to];
    Is(this.view, de.create(r, o, a));
  }
}
wn.touchstart = (n) => {
  n.input.lastTouch = Date.now(), rl(n), Mi(n, "pointer");
};
wn.touchmove = (n) => {
  n.input.lastTouch = Date.now(), Mi(n, "pointer");
};
wn.contextmenu = (n) => rl(n);
function _u(n, e) {
  return n.composing ? !0 : un && Math.abs(Date.now() - n.input.compositionEndedAt) < 500 ? (n.input.compositionEndedAt = -2e8, !0) : !1;
}
const Hm = Ci ? 5e3 : -1;
xn.compositionstart = xn.compositionupdate = (n) => {
  if (!n.composing) {
    n.domObserver.flush();
    let { state: e } = n, t = e.selection.$to;
    if (e.selection instanceof de && e.selection.empty && (e.storedMarks || !t.textOffset && t.parentOffset && t.nodeBefore.marks.some((i) => i.type.spec.inclusive === !1) || an && ru && Jm(n)))
      n.markCursor = n.state.storedMarks || t.marks(), ko(n, !0), n.markCursor = null;
    else if (ko(n, !e.selection.empty), Rn && e.selection.empty && t.parentOffset && !t.textOffset && t.nodeBefore.marks.length) {
      let i = n.domSelectionRange();
      for (let r = i.focusNode, s = i.focusOffset; r && ie(r) && s != 0; ) {
        let o = s < 0 ? r.lastChild : r.childNodes[s - 1];
        if (!o) break;
        if (Ut(o)) {
          let a = n.domSelection();
          a && a.collapse(o, o.nodeValue.length);
          break;
        } else
          r = o, s = -1;
      }
    }
    n.input.composing = !0;
  }
  Ou(n, Hm);
};
function Jm(n) {
  let { focusNode: e, focusOffset: t } = n.domSelectionRange();
  if (!e || !ie(e) || t >= e.childNodes.length) return !1;
  let i = e.childNodes[t];
  return ie(i) && i.contentEditable == "false";
}
xn.compositionend = (n, e) => {
  n.composing && (n.input.composing = !1, n.input.compositionEndedAt = Date.now(), n.input.compositionPendingChanges = n.domObserver.pendingRecords().length ? n.input.compositionID : 0, n.input.compositionNode = null, n.input.badSafariComposition ? n.domObserver.forceFlush() : n.input.compositionPendingChanges && Promise.resolve().then(() => n.domObserver.flush()), n.input.compositionID++, Ou(n, 20));
};
function Ou(n, e) {
  clearTimeout(n.input.composingTimeout), e > -1 && (n.input.composingTimeout = setTimeout(() => ko(n), e));
}
function Au(n) {
  for (n.composing && (n.input.composing = !1, n.input.compositionEndedAt = Date.now()); n.input.compositionNodes.length > 0; ) n.input.compositionNodes.pop().markParentsDirty();
}
function Gm(n) {
  let e = n.domSelectionRange();
  if (!e.focusNode) return null;
  let t = Fp(e.focusNode, e.focusOffset), i = Lp(e.focusNode, e.focusOffset);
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
function ko(n, e = !1) {
  if (!(Ci && n.domObserver.flushingSoon >= 0)) {
    if (n.domObserver.forceFlush(), Au(n), e || n.docView && n.docView.dirty) {
      let t = $a(n), i = n.state.selection;
      return t && !t.eq(i) ? n.dispatch(n.state.tr.setSelection(t)) : (n.markCursor || e) && !i.$from.node(i.$from.sharedDepth(i.to)).inlineContent ? n.dispatch(n.state.tr.deleteSelection()) : n.updateState(n.state), !0;
    }
    return !1;
  }
}
function Ym(n, e) {
  if (!n.dom.parentNode) return;
  let t = n.dom.parentNode.appendChild(document.createElement("div"));
  t.appendChild(e), t.style.cssText = "position: fixed; left: -10000px; top: 10px";
  let i = getSelection(), r = document.createRange();
  r.selectNodeContents(e), n.dom.blur(), i.removeAllRanges(), i.addRange(r), setTimeout(() => {
    t.parentNode && t.parentNode.removeChild(t), n.focus();
  }, 50);
}
const Cs = Nn && qi < 15 || qr && qp < 604;
wn.copy = xn.cut = (n, e) => {
  let t = e, i = n.state.selection, r = t.type == "cut";
  if (i.empty) return;
  let s = Cs ? null : t.clipboardData, o = i.content(), { dom: a, text: l } = tl(n, o);
  s ? (t.preventDefault(), s.clearData(), s.setData("text/html", a.innerHTML), s.setData("text/plain", l)) : Ym(n, a), r && n.dispatch(n.state.tr.deleteSelection().scrollIntoView().setMeta("uiEvent", "cut"));
};
function Xm(n) {
  return n.openStart == 0 && n.openEnd == 0 && n.content.childCount == 1 ? n.content.firstChild : null;
}
function Qm(n, e) {
  if (!n.dom.parentNode) return;
  let t = n.input.shiftKey || n.state.selection.$from.parent.type.spec.code, i = n.dom.parentNode.appendChild(document.createElement(t ? "textarea" : "div"));
  t || (i.contentEditable = "true"), i.style.cssText = "position: fixed; left: -10000px; top: 10px", i.focus();
  let r = n.input.shiftKey && n.input.lastKeyCode != 45;
  setTimeout(() => {
    n.focus(), i.parentNode && i.parentNode.removeChild(i), t ? Ms(n, i.value, null, r, e) : Ms(n, i.textContent, i.innerHTML, r, e);
  }, 50);
}
function Ms(n, e, t, i, r) {
  let s = ku(n, e, t, i, n.state.selection.$from);
  if (n.someProp("handlePaste", (l) => l(n, r, s || J.empty))) return !0;
  if (!s) return !1;
  let o = Xm(s), a = o ? n.state.tr.replaceSelectionWith(o, i) : n.state.tr.replaceSelection(s);
  return n.dispatch(a.scrollIntoView().setMeta("paste", !0).setMeta("uiEvent", "paste")), !0;
}
function Du(n) {
  let e = n.getData("text/plain") || n.getData("Text");
  if (e) return e;
  let t = n.getData("text/uri-list");
  return t ? t.replace(/\r?\n/g, " ") : "";
}
xn.paste = (n, e) => {
  let t = e;
  if (n.composing && !Ci) return;
  let i = Cs ? null : t.clipboardData, r = n.input.shiftKey && n.input.lastKeyCode != 45;
  i && Ms(n, Du(i), i.getData("text/html"), r, t) ? t.preventDefault() : Qm(n, t);
};
class Iu {
  constructor(e, t, i) {
    this.slice = e, this.move = t, this.node = i;
  }
}
const Zm = qn ? "altKey" : "ctrlKey";
function Ru(n, e) {
  let t;
  return n.someProp("dragCopies", (i) => {
    t = t || i(e);
  }), t != null ? !t : !e[Zm];
}
wn.dragstart = (n, e) => {
  let t = e, i = n.input.mouseDown;
  if (i && i.done(), !t.dataTransfer) return;
  let r = n.state.selection, s = r.empty ? null : n.posAtCoords(Ds(t)), o;
  if (!(s && s.pos >= r.from && s.pos <= (r instanceof se ? r.to - 1 : r.to))) {
    if (i && i.mightDrag)
      o = se.create(n.state.doc, i.mightDrag.pos);
    else if (t.target && ie(t.target)) {
      let f = n.docView.nearestDesc(t.target, !0);
      f && f.node.type.spec.draggable && f != n.docView && (o = se.create(n.state.doc, f.posBefore));
    }
  }
  let a = (o || n.state.selection).content(), { dom: l, text: d, slice: u } = tl(n, a);
  (!t.dataTransfer.files.length || !an || iu > 120) && t.dataTransfer.clearData(), t.dataTransfer.setData(Cs ? "Text" : "text/html", l.innerHTML), t.dataTransfer.effectAllowed = "copyMove", Cs || t.dataTransfer.setData("text/plain", d), n.dragging = new Iu(u, Ru(n, t), o);
};
wn.dragend = (n) => {
  let e = n.dragging;
  window.setTimeout(() => {
    n.dragging == e && (n.dragging = null);
  }, 50);
};
xn.dragover = xn.dragenter = (n, e) => e.preventDefault();
xn.drop = (n, e) => {
  try {
    $m(n, e, n.dragging);
  } finally {
    n.dragging = null;
  }
};
function $m(n, e, t) {
  if (!e.dataTransfer) return;
  let i = n.posAtCoords(Ds(e));
  if (!i) return;
  let r = n.state.doc.resolve(i.pos), s = t && t.slice;
  s ? n.someProp("transformPasted", (p) => {
    s = p(s, n, !1);
  }) : s = ku(n, Du(e.dataTransfer), Cs ? null : e.dataTransfer.getData("text/html"), !1, r);
  let o = !!(t && Ru(n, e));
  if (n.someProp("handleDrop", (p) => p(n, e, s || J.empty, o))) {
    e.preventDefault();
    return;
  }
  if (!s) return;
  e.preventDefault();
  let a = s ? ip(n.state.doc, r.pos, s) : r.pos;
  a == null && (a = r.pos);
  let l = n.state.tr;
  if (o) {
    let { node: p } = t;
    p ? p.replace(l) : l.deleteSelection();
  }
  let d = l.mapping.map(a), u = s.openStart == 0 && s.openEnd == 0 && s.content.childCount == 1, f = l.doc;
  if (u ? l.replaceRangeWith(d, d, s.content.firstChild) : l.replaceRange(d, d, s), l.doc.eq(f)) return;
  let h = l.doc.resolve(d);
  if (u && se.isSelectable(s.content.firstChild) && h.nodeAfter && h.nodeAfter.sameMarkup(s.content.firstChild))
    l.setSelection(new se(h));
  else {
    let p = l.mapping.map(a);
    l.mapping.maps[l.mapping.maps.length - 1].forEach((m, b, k, w) => p = w), l.setSelection(el(n, h, l.doc.resolve(p)));
  }
  n.focus(), n.dispatch(l.setMeta("uiEvent", "drop"));
}
wn.focus = (n) => {
  if (n.input.lastFocus = Date.now(), !n.focused) {
    n.domObserver.stop(), n.dom.classList.add("ProseMirror-focused"), n.domObserver.start(), n.focused = !0;
    let e = n.domSelectionRange();
    if (!n.domObserver.currentSelection.eq(e)) {
      let { focusNode: t, focusOffset: i } = e;
      setTimeout(() => {
        let r = n.domSelectionRange();
        r.focusNode == t && r.focusOffset == i && n.docView && n.hasFocus() && Ni(n);
      }, 20);
    }
  }
};
wn.blur = (n, e) => {
  let t = e;
  n.focused && (n.domObserver.stop(), n.dom.classList.remove("ProseMirror-focused"), n.domObserver.start(), t.relatedTarget && n.dom.contains(t.relatedTarget) && n.domObserver.currentSelection.clear(), n.focused = !1);
};
wn.beforeinput = (n, e) => {
  if (Ci && e.inputType == "deleteContentBackward") {
    n.domObserver.flushSoon();
    let { domChangeCount: i } = n.input;
    setTimeout(() => {
      if (n.input.domChangeCount != i || n.domObserver.pendingRecords().length || (n.dom.blur(), n.focus(), Vi(n, "Backspace"))) return;
      let { $cursor: r } = n.state.selection;
      r && r.pos > 0 && n.dispatch(n.state.tr.delete(r.pos - 1, r.pos).scrollIntoView());
    }, 50);
  }
};
for (let n in xn) wn[n] = xn[n];
function Es(n, e) {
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
class wo {
  constructor(e, t) {
    this.toDOM = e, this.spec = t || mr, this.side = this.spec.side || 0;
  }
  map(e, t, i, r) {
    let { pos: s, deleted: o } = e.mapResult(t.from + r, this.side < 0 ? -1 : 1);
    return o ? null : new ei(s - i, s - i, this);
  }
  valid() {
    return !0;
  }
  eq(e) {
    return this == e || e instanceof wo && (this.spec.key && this.spec.key == e.spec.key || this.toDOM == e.toDOM && Es(this.spec, e.spec));
  }
  destroy(e) {
    this.spec.destroy && this.spec.destroy(e);
  }
}
class Ji {
  constructor(e, t) {
    this.attrs = e, this.spec = t || mr;
  }
  map(e, t, i, r) {
    let s = e.map(t.from + r, this.spec.inclusiveStart ? -1 : 1) - i, o = e.map(t.to + r, this.spec.inclusiveEnd ? 1 : -1) - i;
    return s >= o ? null : new ei(s, o, this);
  }
  valid(e, t) {
    return t.from < t.to;
  }
  eq(e) {
    return this == e || e instanceof Ji && Es(this.attrs, e.attrs) && Es(this.spec, e.spec);
  }
  static is(e) {
    return e.type instanceof Ji;
  }
  destroy() {
  }
}
class sl {
  constructor(e, t) {
    this.attrs = e, this.spec = t || mr;
  }
  map(e, t, i, r) {
    let s = e.mapResult(t.from + r, 1);
    if (s.deleted) return null;
    let o = e.mapResult(t.to + r, -1);
    return o.deleted || o.pos <= s.pos ? null : new ei(s.pos - i, o.pos - i, this);
  }
  valid(e, t, i) {
    let r = i.nodeAt(t.from);
    return !!r && !r.isText && t.from + r.nodeSize == t.to;
  }
  eq(e) {
    return this == e || e instanceof sl && Es(this.attrs, e.attrs) && Es(this.spec, e.spec);
  }
  destroy() {
  }
}
class ei {
  constructor(e, t, i) {
    this.from = e, this.to = t, this.type = i;
  }
  copy(e, t) {
    return new ei(e, t, this.type);
  }
  eq(e, t = 0) {
    return this.type.eq(e.type) && this.from + t == e.from && this.to + t == e.to;
  }
  map(e, t, i) {
    return this.type.map(e, this, t, i);
  }
  static widget(e, t, i) {
    return new ei(e, e, new wo(t, i));
  }
  static inline(e, t, i, r) {
    return new ei(e, t, new Ji(i, r));
  }
  static node(e, t, i, r) {
    return new ei(e, t, new sl(i, r));
  }
  get spec() {
    return this.type.spec;
  }
  get inline() {
    return this.type instanceof Ji;
  }
  get widget() {
    return this.type instanceof wo;
  }
}
const Rr = [], mr = {};
class bt {
  constructor(e, t) {
    this.local = e.length ? e : Rr, this.children = t.length ? t : Rr;
  }
  static create(e, t) {
    return t.length ? xo(t, e, 0, mr) : cn;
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
    return this == cn || e.maps.length == 0 ? this : this.mapInner(e, t, 0, 0, i || mr);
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
    return this.children.length ? eg(this.children, o || [], e, t, i, r, s) : o ? new bt(o.sort(gr), Rr) : cn;
  }
  add(e, t) {
    return t.length ? this == cn ? bt.create(e, t) : this.addInner(e, t, 0) : this;
  }
  addInner(e, t, i) {
    let r, s = 0;
    e.forEach((a, l) => {
      let d = l + i, u;
      if (u = Bu(t, a, d)) {
        for (r || (r = this.children.slice()); s < r.length && r[s] < l; ) s += 3;
        r[s] == l ? r[s + 2] = r[s + 2].addInner(a, u, d + 1) : r.splice(s, 0, l, l + a.nodeSize, xo(u, a, d + 1, mr)), s += 3;
      }
    });
    let o = Pu(s ? zu(t) : t, -i);
    if (o.length) {
      let a = new za(e.content);
      for (let l = 0; l < o.length; l++) o[l].type.valid(e, o[l], a) || o.splice(l--, 1);
    }
    return new bt(o.length ? this.local.concat(o).sort(gr) : this.local, r || this.children);
  }
  remove(e) {
    return e.length == 0 || this == cn ? this : this.removeInner(e, 0);
  }
  removeInner(e, t) {
    let i = this.children, r = this.local;
    for (let s = 0; s < i.length; s += 3) {
      let o, a = i[s] + t, l = i[s + 1] + t;
      for (let u = 0, f; u < e.length; u++) (f = e[u]) && f.from > a && f.to < l && (e[u] = null, (o || (o = [])).push(f));
      if (!o) continue;
      i == this.children && (i = this.children.slice());
      let d = i[s + 2].removeInner(o, a + 1);
      d != cn ? i[s + 2] = d : (i.splice(s, 3), s -= 3);
    }
    if (r.length) {
      for (let s = 0, o; s < e.length; s++) if (o = e[s])
        for (let a = 0; a < r.length; a++) r[a].eq(o, t) && (r == this.local && (r = this.local.slice()), r.splice(a--, 1));
    }
    return i == this.children && r == this.local ? this : r.length || i.length ? new bt(r, i) : cn;
  }
  forChild(e, t) {
    if (this == cn) return this;
    if (t.isLeaf) return bt.empty;
    let i, r;
    for (let a = 0; a < this.children.length; a += 3) if (this.children[a] >= e) {
      this.children[a] == e && (i = this.children[a + 2]);
      break;
    }
    let s = e + 1, o = s + t.content.size;
    for (let a = 0; a < this.local.length; a++) {
      let l = this.local[a];
      if (l.from < o && l.to > s && l.type instanceof Ji) {
        let d = Math.max(s, l.from) - s, u = Math.min(o, l.to) - s;
        d < u && (r || (r = [])).push(l.copy(d, u));
      }
    }
    if (r) {
      let a = new bt(r.sort(gr), Rr);
      return i ? new ji([a, i]) : a;
    }
    return i || cn;
  }
  eq(e) {
    if (this == e) return !0;
    if (!(e instanceof bt) || this.local.length != e.local.length || this.children.length != e.children.length) return !1;
    for (let t = 0; t < this.local.length; t++) if (!this.local[t].eq(e.local[t])) return !1;
    for (let t = 0; t < this.children.length; t += 3) if (this.children[t] != e.children[t] || this.children[t + 1] != e.children[t + 1] || !this.children[t + 2].eq(e.children[t + 2])) return !1;
    return !0;
  }
  locals(e) {
    return ol(this.localsInner(e));
  }
  localsInner(e) {
    if (this == cn) return Rr;
    if (e.inlineContent || !this.local.some(Ji.is)) return this.local;
    let t = [];
    for (let i = 0; i < this.local.length; i++)
      this.local[i].type instanceof Ji || t.push(this.local[i]);
    return t;
  }
  forEachSet(e) {
    e(this);
  }
}
bt.empty = new bt([], []);
bt.removeOverlap = ol;
const cn = bt.empty;
class ji {
  constructor(e) {
    this.members = e;
  }
  map(e, t) {
    const i = this.members.map((r) => r.map(e, t, mr));
    return ji.from(i);
  }
  forChild(e, t) {
    if (t.isLeaf) return bt.empty;
    let i = [];
    for (let r = 0; r < this.members.length; r++) {
      let s = this.members[r].forChild(e, t);
      s != cn && (s instanceof ji ? i = i.concat(s.members) : i.push(s));
    }
    return ji.from(i);
  }
  eq(e) {
    if (!(e instanceof ji) || e.members.length != this.members.length) return !1;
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
    return t ? ol(i ? t : t.sort(gr)) : Rr;
  }
  static from(e) {
    switch (e.length) {
      case 0:
        return cn;
      case 1:
        return e[0];
      default:
        return new ji(e.every((t) => t instanceof bt) ? e : e.reduce((t, i) => t.concat(i instanceof bt ? i : i.members), []));
    }
  }
  forEachSet(e) {
    for (let t = 0; t < this.members.length; t++) this.members[t].forEachSet(e);
  }
}
function eg(n, e, t, i, r, s, o) {
  let a = n.slice();
  for (let d = 0, u = s; d < t.maps.length; d++) {
    let f = 0;
    t.maps[d].forEach((h, p, m, b) => {
      let k = b - m - (p - h);
      for (let w = 0; w < a.length; w += 3) {
        let B = a[w + 1];
        if (B < 0 || h > B + u - f) continue;
        let L = a[w] + u - f;
        p >= L ? a[w + 1] = h <= L ? -2 : -1 : h >= u && k && (a[w] += k, a[w + 1] += k);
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
      let w = a[d + 2].mapInner(t, k, u + 1, n[d] + s + 1, o);
      w != cn ? (a[d] = f, a[d + 1] = p, a[d + 2] = w) : (a[d + 1] = -2, l = !0);
    } else
      l = !0;
  }
  if (l) {
    let d = tg(a, n, e, t, r, s, o), u = xo(d, i, 0, o);
    e = u.local;
    for (let f = 0; f < a.length; f += 3) a[f + 1] < 0 && (a.splice(f, 3), f -= 3);
    for (let f = 0, h = 0; f < u.children.length; f += 3) {
      let p = u.children[f];
      for (; h < a.length && a[h] < p; ) h += 3;
      a.splice(h, 0, u.children[f], u.children[f + 1], u.children[f + 2]);
    }
  }
  return new bt(e.sort(gr), a);
}
function Pu(n, e) {
  if (!e || !n.length) return n;
  let t = [];
  for (let i = 0; i < n.length; i++) {
    let r = n[i];
    t.push(new ei(r.from + e, r.to + e, r.type));
  }
  return t;
}
function tg(n, e, t, i, r, s, o) {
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
function Bu(n, e, t) {
  if (e.isLeaf) return null;
  let i = t + e.nodeSize, r = null;
  for (let s = 0, o; s < n.length; s++)
    (o = n[s]) && o.from > t && o.to < i && ((r || (r = [])).push(o), n[s] = null);
  return r;
}
function zu(n) {
  let e = [];
  for (let t = 0; t < n.length; t++) n[t] != null && e.push(n[t]);
  return e;
}
function xo(n, e, t, i) {
  let r = [], s = !1;
  e.forEach((a, l) => {
    let d = Bu(n, a, l + t);
    if (d) {
      s = !0;
      let u = xo(d, a, t + l + 1, i);
      u != cn && r.push(l, l + a.nodeSize, u);
    }
  });
  let o = Pu(s ? zu(n) : n, -t).sort(gr);
  if (o.length) {
    let a = new za(e.content);
    for (let l = 0; l < o.length; l++) o[l].type.valid(e, o[l], a) || (i.onRemove && i.onRemove(o[l].spec), o.splice(l--, 1));
  }
  return o.length || r.length ? new bt(o, r) : cn;
}
function gr(n, e) {
  return n.from - e.from || n.to - e.to;
}
function ol(n) {
  let e = n;
  for (let t = 0; t < e.length - 1; t++) {
    let i = e[t];
    if (i.from != i.to) for (let r = t + 1; r < e.length; r++) {
      let s = e[r];
      if (s.from == i.from) {
        s.to != i.to && (e == n && (e = n.slice()), e[r] = s.copy(s.from, i.to), Nc(e, r + 1, s.copy(i.to, s.to)));
        continue;
      } else {
        s.from < i.to && (e == n && (e = n.slice()), e[t] = i.copy(i.from, s.from), Nc(e, r, i.copy(s.from, i.to)));
        break;
      }
    }
  }
  return e;
}
function Nc(n, e, t) {
  for (; e < n.length && gr(t, n[e]) > 0; ) e++;
  n.splice(e, 0, t);
}
function ua(n) {
  let e = [];
  return n.someProp("decorations", (t) => {
    let i = t(n.state);
    i && i != cn && e.push(i);
  }), n.cursorWrapper && e.push(bt.create(n.state.doc, [n.cursorWrapper.deco])), ji.from(e);
}
const ng = { childList: !0, characterData: !0, characterDataOldValue: !0, attributes: !0, attributeOldValue: !0, subtree: !0 }, ig = Nn && qi <= 11;
class rg {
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
class sg {
  constructor(e, t) {
    this.view = e, this.handleDOMChange = t, this.queue = [], this.flushingSoon = -1, this.observer = null, this.currentSelection = new rg(), this.onCharData = null, this.suppressingSelectionUpdates = !1, this.lastChangedTextNode = null, this.observer = window.MutationObserver && new window.MutationObserver((i) => {
      for (let r = 0; r < i.length; r++) this.queue.push(i[r]);
      Nn && qi <= 11 && i.some((r) => r.type == "childList" && r.removedNodes.length || r.type == "characterData" && r.oldValue.length > r.target.nodeValue.length) ? this.flushSoon() : un && e.composing && i.some((r) => r.type == "childList" && r.target.nodeName == "TR") ? (e.input.badSafariComposition = !0, this.flushSoon()) : this.flush();
    }), ig && (this.onCharData = (i) => {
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
    this.observer && (this.observer.takeRecords(), this.observer.observe(this.view.dom, ng)), this.onCharData && this.view.dom.addEventListener("DOMCharacterDataModified", this.onCharData), this.connectSelection();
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
    if (kc(this.view)) {
      if (this.suppressingSelectionUpdates) return Ni(this.view);
      if (Nn && qi <= 11 && !this.view.state.selection.empty) {
        let e = this.view.domSelectionRange();
        if (e.focusNode && yr(e.focusNode, e.focusOffset, e.anchorNode, e.anchorOffset)) return this.flushSoon();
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
    for (let s = e.focusNode; s; s = Ur(s)) t.add(s);
    for (let s = e.anchorNode; s; s = Ur(s)) if (t.has(s)) {
      i = s;
      break;
    }
    let r = i && this.view.docView.nearestDesc(i);
    if (r && r.ignoreMutation({ type: "selection", target: Ut(i) ? i.parentNode : i }))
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
    !this.suppressingSelectionUpdates && kc(e) && (i = e.domSelectionRange(), r = !this.currentSelection.eq(i) && !this.ignoreSelectionChange(i));
    let s = -1, o = -1, a = !1, l = [];
    if (e.editable)
      for (let u = 0; u < t.length; u++) {
        let f = this.registerMutation(t[u], l);
        f && (s = s < 0 ? f.from : Math.min(f.from, s), o = o < 0 ? f.to : Math.max(f.to, o), f.typeOver && (a = !0));
      }
    if (l.some((u) => u.nodeName == "BR") && (e.input.lastKeyCode == 8 || e.input.lastKeyCode == 46 || an && (e.composing || e.input.compositionEndedAt > Date.now() - 50) && t.some((u) => u.type == "childList" && u.removedNodes.length))) {
      for (let u of l) if (u.nodeName == "BR" && u.parentNode) {
        let f = u.nextSibling;
        for (; f && ie(f); ) {
          if (f.contentEditable == "false") {
            u.parentNode.removeChild(u);
            break;
          }
          f = f.firstChild;
        }
      }
    } else if (Rn && l.length) {
      let u = l.filter((f) => f.nodeName == "BR");
      if (u.length == 2) {
        let [f, h] = u;
        f.parentNode && f.parentNode.parentNode == h.parentNode ? h.remove() : f.remove();
      } else {
        let { focusNode: f } = this.currentSelection;
        for (let h of u) {
          let p = h.parentNode;
          p && p.nodeName == "LI" && (!f || lg(e, f) != p) && h.remove();
        }
      }
    }
    let d = null;
    s < 0 && r && e.input.lastFocus > Date.now() - 200 && Math.max(e.input.lastTouch, e.input.lastClick.time) < Date.now() - 300 && Io(i) && (d = $a(e)) && d.eq(Te.near(e.state.doc.resolve(0), 1)) ? (e.input.lastFocus = 0, Ni(e), this.currentSelection.set(i), e.scrollToSelection()) : (s > -1 || r) && (s > -1 && (e.docView.markDirty(s, o), og(e)), e.input.badSafariComposition && (e.input.badSafariComposition = !1, cg(e, l)), this.handleDOMChange(s, o, a, l), e.docView && e.docView.dirty ? e.updateState(e.state) : i && !this.currentSelection.eq(i) && Ni(e), i && this.currentSelection.set(i));
  }
  registerMutation(e, t) {
    if (t.indexOf(e.target) > -1) return null;
    let i = this.view.docView.nearestDesc(e.target);
    if (e.type == "attributes" && (i == this.view.docView || e.attributeName == "contenteditable" || e.attributeName == "style" && !e.oldValue && !e.target.getAttribute("style")) || !i || i.ignoreMutation(e)) return null;
    if (e.type == "childList") {
      for (let u = 0; u < e.addedNodes.length; u++) {
        let f = e.addedNodes[u];
        t.push(f), Ut(f) && (this.lastChangedTextNode = f);
      }
      if (i.contentDOM && i.contentDOM != i.dom && !i.contentDOM.contains(e.target)) return { from: i.posBefore, to: i.posAfter };
      let r = e.previousSibling, s = e.nextSibling;
      if (Nn && qi <= 11 && e.addedNodes.length)
        for (let u = 0; u < e.addedNodes.length; u++) {
          let { previousSibling: f, nextSibling: h } = e.addedNodes[u];
          (!f || Array.prototype.indexOf.call(e.addedNodes, f) < 0) && (r = f), (!h || Array.prototype.indexOf.call(e.addedNodes, h) < 0) && (s = h);
        }
      let o = r && r.parentNode == e.target ? sn(r) + 1 : 0, a = i.localPosFromDOM(e.target, o, -1), l = s && s.parentNode == e.target ? sn(s) : e.target.childNodes.length, d = i.localPosFromDOM(e.target, l, 1);
      return { from: a, to: d };
    } else return e.type == "attributes" ? { from: i.posAtStart - i.border, to: i.posAtEnd + i.border } : (this.lastChangedTextNode = e.target, { from: i.posAtStart, to: i.posAtEnd, typeOver: e.target.nodeValue == e.oldValue });
  }
}
let Tc = /* @__PURE__ */ new WeakMap(), _c = !1;
function og(n) {
  if (!Tc.has(n) && (Tc.set(n, null), ["normal", "nowrap", "pre-line"].indexOf(getComputedStyle(n.dom).whiteSpace) !== -1)) {
    if (n.requiresGeckoHackNode = Rn, _c) return;
    console.warn("ProseMirror expects the CSS white-space property to be set, preferably to 'pre-wrap'. It is recommended to load style/prosemirror.css from the prosemirror-view package."), _c = !0;
  }
}
function Oc(n, e) {
  let t = e.startContainer, i = e.startOffset, r = e.endContainer, s = e.endOffset, o = n.domAtPos(n.state.selection.anchor);
  return yr(o.node, o.offset, r, s) && ([t, i, r, s] = [r, s, t, i]), { anchorNode: t, anchorOffset: i, focusNode: r, focusOffset: s };
}
function ag(n, e) {
  if (e.getComposedRanges) {
    let r = e.getComposedRanges(n.root)[0];
    if (r) return Oc(n, r);
  }
  let t;
  function i(r) {
    r.preventDefault(), r.stopImmediatePropagation(), t = r.getTargetRanges()[0];
  }
  return n.dom.addEventListener("beforeinput", i, !0), document.execCommand("indent"), n.dom.removeEventListener("beforeinput", i, !0), t ? Oc(n, t) : null;
}
function lg(n, e) {
  for (let t = e.parentNode; t && t != n.dom; t = t.parentNode) {
    let i = n.docView.nearestDesc(t, !0);
    if (i && i.node.isBlock) return t;
  }
  return null;
}
function cg(n, e) {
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
          if (!l || !ie(l) || l.contentEditable == "false" || /^(BR|IMG)$/.test(l.nodeName)) break;
          a = l;
        }
        a.insertBefore(s, a.firstChild), i == s && n.domSelection().collapse(s, r);
      } else
        s.parentNode.removeChild(s);
    }
}
function dg(n, e, t, i) {
  let { node: r, fromOffset: s, toOffset: o, from: a, to: l } = n.docView.parseRange(e, t), d = n.domSelectionRange(), u, f = d.anchorNode;
  if (f && kr(n.dom, f) && (u = [{ node: f, offset: d.anchorOffset }], Io(d) || u.push({ node: d.focusNode, offset: d.focusOffset })), an && n.input.lastKeyCode === 8)
    for (let w = o; w > s; w--) {
      let B = r.childNodes[w - 1], L = B.pmViewDesc;
      if (B.nodeName == "BR" && !L) {
        o = w;
        break;
      }
      if (!L || L.size) break;
    }
  let h = n.state.doc, p = n.someProp("domParser") || Ui.fromSchema(n.state.schema), m = h.resolve(a), b = null, k = p.parse(r, { topNode: m.parent, topMatch: m.parent.contentMatchAt(m.index()), topOpen: !0, from: s, to: o, preserveWhitespace: m.parent.type.whitespace == "pre" ? "full" : !0, findPositions: u, ruleFromNode: ug(i), context: m });
  if (u && u[0].pos != null) {
    let w = u[0].pos, B = u[1] && u[1].pos;
    B == null && (B = w), b = { anchor: w + a, head: B + a };
  }
  return { doc: k, sel: b, from: a, to: l };
}
const ug = (n) => (e) => {
  let t = e.pmViewDesc;
  if (t)
    return t.parseRule(n);
  if (e.nodeName == "BR" && e.parentNode) {
    if (un && /^(ul|ol)$/i.test(e.parentNode.nodeName)) {
      let i = document.createElement("div");
      return i.appendChild(document.createElement("li")), { skip: i };
    } else if (e.parentNode.lastChild == e || un && /^(tr|table)$/i.test(e.parentNode.nodeName))
      return { ignore: !0 };
  } else if (e.nodeName == "IMG" && e.getAttribute("mark-placeholder"))
    return { ignore: !0 };
  return null;
}, fg = /^(a|abbr|acronym|b|bd[io]|big|br|button|cite|code|data(list)?|del|dfn|em|i|img|ins|kbd|label|map|mark|meter|output|q|ruby|s|samp|small|span|strong|su[bp]|time|u|tt|var)$/i;
function hg(n, e, t, i, r) {
  let s = n.input.compositionPendingChanges || (n.composing ? n.input.compositionID : 0);
  if (n.input.compositionPendingChanges = 0, e < 0) {
    let F = n.input.lastSelectionTime > Date.now() - 50 ? n.input.lastSelectionOrigin : null, z = $a(n, F);
    if (z && !n.state.selection.eq(z)) {
      if (an && Ci && n.input.lastKeyCode === 13 && Date.now() - 100 < n.input.lastKeyCodeTime && Vi(n, "Enter")) return;
      let V = n.state.tr.setSelection(z);
      F == "pointer" ? V.setMeta("pointer", !0) : F == "key" && V.scrollIntoView(), s && V.setMeta("composition", s), n.dispatch(V);
    }
    return;
  }
  let o = n.state.doc.resolve(e), a = o.sharedDepth(t);
  e = o.before(a + 1), t = n.state.doc.resolve(t).after(a + 1);
  let l = n.state.selection, d = dg(n, e, t, r), u = n.state.doc, f = u.slice(d.from, d.to), h, p;
  n.input.lastKeyCode === 8 && Date.now() - 100 < n.input.lastKeyCodeTime ? (h = n.state.selection.to, p = "end") : (h = n.state.selection.from, p = "start"), n.input.lastKeyCode = null;
  let m = vg(f.content, d.doc.content, d.from, h, p);
  if (m && n.input.domChangeCount++, (qr && n.input.lastIOSEnter > Date.now() - 225 || Ci) && r.some((F) => ie(F) && !fg.test(F.nodeName)) && (!m || m.endA >= m.endB) && Vi(n, "Enter")) {
    n.input.lastIOSEnter = 0;
    return;
  }
  if (!m)
    if (i && l instanceof de && !l.empty && l.$head.sameParent(l.$anchor) && !n.composing && !(d.sel && d.sel.anchor != d.sel.head))
      m = { start: l.from, endA: l.to, endB: l.to };
    else {
      if (d.sel) {
        let F = Ac(n, n.state.doc, d.sel);
        if (F && !F.eq(n.state.selection)) {
          let z = n.state.tr.setSelection(F);
          s && z.setMeta("composition", s), n.dispatch(z);
        }
      }
      return;
    }
  n.state.selection.from < n.state.selection.to && m.start == m.endB && n.state.selection instanceof de && (m.start > n.state.selection.from && m.start <= n.state.selection.from + 2 && n.state.selection.from >= d.from ? m.start = n.state.selection.from : m.endA < n.state.selection.to && m.endA >= n.state.selection.to - 2 && n.state.selection.to <= d.to && (m.endB += n.state.selection.to - m.endA, m.endA = n.state.selection.to)), Nn && qi <= 11 && m.endB == m.start + 1 && m.endA == m.start && m.start > d.from && d.doc.textBetween(m.start - d.from - 1, m.start - d.from + 1) == "  " && (m.start--, m.endA--, m.endB--);
  let b = d.doc.resolveNoCache(m.start - d.from), k = d.doc.resolveNoCache(m.endB - d.from), w = u.resolve(m.start), B = b.sameParent(k) && b.parent.inlineContent && w.end() >= m.endA;
  if ((qr && n.input.lastIOSEnter > Date.now() - 225 && (!B || r.some((F) => F.nodeName == "DIV" || F.nodeName == "P")) || !B && gg(d.doc, b.pos, k.pos)) && Vi(n, "Enter")) {
    n.input.lastIOSEnter = 0;
    return;
  }
  if (n.state.selection.anchor > m.start && (B ? m.endA > m.start && m.endB == m.start : mg(u, m.start, m.endA, b, k)) && Vi(n, "Backspace")) {
    Ci && an && n.domObserver.suppressSelectionUpdates();
    return;
  }
  an && m.endB == m.start && (n.input.lastChromeDelete = Date.now()), Ci && !B && b.start() != k.start() && k.parentOffset == 0 && b.depth == k.depth && d.sel && d.sel.anchor == d.sel.head && d.sel.head == m.endA && (m.endB -= 2, k = d.doc.resolveNoCache(m.endB - d.from), setTimeout(() => Vi(n, "Enter"), 20));
  let L = m.start, j = m.endA, te = (F) => {
    let z = F || n.state.tr.replace(L, j, d.doc.slice(m.start - d.from, m.endB - d.from));
    if (d.sel) {
      let V = Ac(n, z.doc, d.sel);
      V && !(an && n.composing && V.empty && (m.start != m.endB || n.input.lastChromeDelete < Date.now() - 100) && (V.head == L || V.head == z.mapping.map(j) - 1) || Nn && V.empty && V.head == L) && z.setSelection(V);
    }
    return s && z.setMeta("composition", s), z.scrollIntoView();
  }, K;
  if (B)
    if (b.pos == k.pos) {
      Nn && qi <= 11 && b.parentOffset == 0 && (n.domObserver.suppressSelectionUpdates(), setTimeout(() => Ni(n), 20));
      let F = te(n.state.tr.delete(L, j)), z = u.resolve(m.start).marksAcross(u.resolve(m.endA));
      z && F.ensureMarks(z), n.dispatch(F);
    } else if (m.endA == m.endB && (K = pg(b.parent.content.cut(b.parentOffset, k.parentOffset), w.parent.content.cut(w.parentOffset, m.endA - w.start())))) {
      let F = te(n.state.tr);
      K.type == "add" ? F.addMark(L, j, K.mark) : F.removeMark(L, j, K.mark), n.dispatch(F);
    } else if (b.parent.child(b.index()).isText && b.index() == k.index() - (k.textOffset ? 0 : 1)) {
      let F = b.parent.textBetween(b.parentOffset, k.parentOffset), z = () => te(n.state.tr.insertText(F, L, j));
      n.someProp("handleTextInput", (V) => V(n, L, j, F, z)) || n.dispatch(z());
    } else
      n.dispatch(te());
  else
    n.dispatch(te());
}
function Ac(n, e, t) {
  return Math.max(t.anchor, t.head) > e.content.size ? null : el(n, e.resolve(t.anchor), e.resolve(t.head));
}
function pg(n, e) {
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
  if (T.from(d).eq(n)) return { mark: a, type: o };
}
function mg(n, e, t, i, r) {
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
function gg(n, e, t) {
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
function vg(n, e, t, i, r) {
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
    this._root = null, this.focused = !1, this.trackWrites = null, this.mounted = !1, this.markCursor = null, this.cursorWrapper = null, this.lastSelectedViewDesc = void 0, this.input = new Dm(), this.prevDirectPlugins = [], this.pluginViews = [], this.requiresGeckoHackNode = !1, this.dragging = null, this._props = t, this.state = t.state, this.directPlugins = t.plugins || [], this.directPlugins.forEach(Bc), this.dispatch = this.dispatch.bind(this), this.dom = e && e.mount || document.createElement("div"), e && (e.appendChild ? e.appendChild(this.dom) : typeof e == "function" ? e(this.dom) : e.mount && (this.mounted = !0)), this.editable = Rc(this), Ic(this), this.nodeViews = Pc(this), this.docView = pc(this.state.doc, Dc(this), ua(this), this.dom, this), this.domObserver = new sg(this, (i, r, s, o) => hg(this, i, r, s, o)), this.domObserver.start(), Im(this), this.updatePluginViews();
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
    this._props = e, e.plugins && (e.plugins.forEach(Bc), this.directPlugins = e.plugins), this.updateStateInner(e.state, t);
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
    e.storedMarks && this.composing && (Au(this), o = !0), this.state = e;
    let a = r.plugins != e.plugins || this._props.plugins != t.plugins;
    if (a || this._props.plugins != t.plugins || this._props.nodeViews != t.nodeViews) {
      let p = Pc(this);
      yg(p, this.nodeViews) && (this.nodeViews = p, s = !0);
    }
    (a || t.handleDOMEvents != this._props.handleDOMEvents) && Ba(this), this.editable = Rc(this), Ic(this);
    let l = ua(this), d = Dc(this), u = r.plugins != e.plugins && !r.doc.eq(e.doc) ? "reset" : e.scrollToSelection > r.scrollToSelection ? "to selection" : "preserve", f = s || !this.docView.matchesNode(e.doc, d, l);
    (f || !e.selection.eq(r.selection)) && (o = !0);
    let h = u == "preserve" && o && this.dom.style.overflowAnchor == null && Jp(this);
    if (o) {
      this.domObserver.stop();
      let p = f && (Nn || an) && !this.composing && !r.selection.empty && !e.selection.empty && bg(r.selection, e.selection);
      if (f) {
        let b = an ? this.trackWrites = this.domSelectionRange().focusNode : null;
        this.composing && (this.input.compositionNode = Gm(this)), (s || !this.docView.update(e.doc, d, l, this)) && (this.docView.updateOuterDeco(d), this.docView.destroy(), this.docView = pc(e.doc, d, l, this.dom, this)), b && (!this.trackWrites || !this.dom.contains(this.trackWrites)) && (p = !0);
      }
      let m = this.input.mouseDown;
      p || !(m && this.domObserver.currentSelection.eq(this.domSelectionRange()) && vm(this) && m.delaySelUpdate()) ? Ni(this, p) : (vu(this, e.selection), this.domObserver.setCurSelection()), this.domObserver.start();
    }
    this.updatePluginViews(r), !((i = this.dragging) === null || i === void 0) && i.node && !r.doc.eq(e.doc) && this.updateDraggedNode(this.dragging, r), u == "reset" ? this.dom.scrollTop = 0 : u == "to selection" ? this.scrollToSelection() : h && Gp(h);
  }
  scrollToSelection() {
    let e = this.domSelectionRange().focusNode;
    if (!(!e || !kr(this.dom, e))) {
      if (!this.someProp("handleScrollToSelection", (t) => t(this))) if (this.state.selection instanceof se) {
        let t = this.docView.domAfterPos(this.state.selection.from);
        ie(t) && cc(this, t.getBoundingClientRect(), e);
      } else
        cc(this, this.coordsAtPos(this.state.selection.head, 1), e);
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
    this.dragging = new Iu(e.slice, e.move, r < 0 ? void 0 : se.create(this.state.doc, r));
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
    if (Nn) {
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
    this.domObserver.stop(), this.editable && Yp(this.dom), Ni(this), this.domObserver.start();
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
    return em(this, e);
  }
  coordsAtPos(e, t = 1) {
    return cu(this, e, t);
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
    return sm(this, t || this.state, e);
  }
  pasteHTML(e, t) {
    return Ms(this, "", e, !1, t || new ClipboardEvent("paste"));
  }
  pasteText(e, t) {
    return Ms(this, e, null, !0, t || new ClipboardEvent("paste"));
  }
  serializeForClipboard(e) {
    return tl(this, e);
  }
  destroy() {
    this.docView && (Rm(this), this.destroyPluginViews(), this.mounted ? (this.docView.update(this.state.doc, [], ua(this), this), this.dom.textContent = "") : this.dom.parentNode && this.dom.parentNode.removeChild(this.dom), this.docView.destroy(), this.docView = null, Bp());
  }
  get isDestroyed() {
    return this.docView == null;
  }
  dispatchEvent(e) {
    return Bm(this, e);
  }
  domSelectionRange() {
    let e = this.dom.isConnected !== !1 && this.domSelection();
    return e ? un && this.root.nodeType === 11 && Wp(this.dom.ownerDocument) == this.dom && ag(this, e) || e : { focusNode: null, focusOffset: 0, anchorNode: null, anchorOffset: 0 };
  }
  domSelection() {
    return this.root.getSelection();
  }
}
Fu.prototype.dispatch = function(n) {
  let e = this._props.dispatchTransaction;
  e ? e.call(this, n) : this.updateState(this.state.apply(n));
};
function Dc(n) {
  let e = /* @__PURE__ */ Object.create(null);
  return e.class = "ProseMirror", e.contenteditable = String(n.editable), n.someProp("attributes", (t) => {
    if (typeof t == "function" && (t = t(n.state)), t) for (let i in t)
      i == "class" ? e.class += " " + t[i] : i == "style" ? e.style = (e.style ? e.style + ";" : "") + t[i] : !e[i] && i != "contenteditable" && i != "nodeName" && (e[i] = String(t[i]));
  }), e.translate || (e.translate = "no"), [ei.node(0, n.state.doc.content.size, e)];
}
function Ic(n) {
  if (n.markCursor) {
    let e = document.createElement("img");
    e.className = "ProseMirror-separator", e.setAttribute("mark-placeholder", "true"), e.setAttribute("alt", ""), n.cursorWrapper = { dom: e, deco: ei.widget(n.state.selection.from, e, { raw: !0, marks: n.markCursor }) };
  } else
    n.cursorWrapper = null;
}
function Rc(n) {
  return !n.someProp("editable", (e) => e(n.state) === !1);
}
function bg(n, e) {
  let t = Math.min(n.$anchor.sharedDepth(n.head), e.$anchor.sharedDepth(e.head));
  return n.$anchor.start(t) != e.$anchor.start(t);
}
function Pc(n) {
  let e = /* @__PURE__ */ Object.create(null);
  function t(i) {
    for (let r in i) Object.prototype.hasOwnProperty.call(e, r) || (e[r] = i[r]);
  }
  return n.someProp("nodeViews", t), n.someProp("markViews", t), e;
}
function yg(n, e) {
  let t = 0, i = 0;
  for (let r in n) {
    if (n[r] != e[r]) return !0;
    t++;
  }
  for (let r in e) i++;
  return t != i;
}
function Bc(n) {
  if (n.spec.state || n.spec.filterTransaction || n.spec.appendTransaction) throw new RangeError("Plugins passed directly to the view must not have a state component");
}
var Gi = { 8: "Backspace", 9: "Tab", 10: "Enter", 12: "NumLock", 13: "Enter", 16: "Shift", 17: "Control", 18: "Alt", 20: "CapsLock", 27: "Escape", 32: " ", 33: "PageUp", 34: "PageDown", 35: "End", 36: "Home", 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown", 44: "PrintScreen", 45: "Insert", 46: "Delete", 59: ";", 61: "=", 91: "Meta", 92: "Meta", 106: "*", 107: "+", 108: ",", 109: "-", 110: ".", 111: "/", 144: "NumLock", 145: "ScrollLock", 160: "Shift", 161: "Shift", 162: "Control", 163: "Control", 164: "Alt", 165: "Alt", 173: "-", 186: ";", 187: "=", 188: ",", 189: "-", 190: ".", 191: "/", 192: "`", 219: "[", 220: "\\", 221: "]", 222: "'" }, So = { 48: ")", 49: "!", 50: "@", 51: "#", 52: "$", 53: "%", 54: "^", 55: "&", 56: "*", 57: "(", 59: ":", 61: "+", 173: "_", 186: ":", 187: "+", 188: "<", 189: "_", 190: ">", 191: "?", 192: "~", 219: "{", 220: "|", 221: "}", 222: '"' }, kg = typeof navigator < "u" && /Mac/.test(navigator.platform), wg = typeof navigator < "u" && /MSIE \d|Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(navigator.userAgent);
for (var on = 0; on < 10; on++) Gi[48 + on] = Gi[96 + on] = String(on);
for (var on = 1; on <= 24; on++) Gi[on + 111] = "F" + on;
for (var on = 65; on <= 90; on++)
  Gi[on] = String.fromCharCode(on + 32), So[on] = String.fromCharCode(on);
for (var ha in Gi) So.hasOwnProperty(ha) || (So[ha] = Gi[ha]);
function xg(n) {
  var e = kg && n.metaKey && n.shiftKey && !n.ctrlKey && !n.altKey || wg && n.shiftKey && n.key && n.key.length == 1 || n.key == "Unidentified", t = !e && n.key || (n.shiftKey ? So : Gi)[n.keyCode] || n.key || "Unidentified";
  return t == "Esc" && (t = "Escape"), t == "Del" && (t = "Delete"), t == "Left" && (t = "ArrowLeft"), t == "Up" && (t = "ArrowUp"), t == "Right" && (t = "ArrowRight"), t == "Down" && (t = "ArrowDown"), t;
}
const Sg = typeof navigator < "u" && /Mac|iP(hone|[oa]d)/.test(navigator.platform), Cg = typeof navigator < "u" && /Win/.test(navigator.platform);
function Mg(n) {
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
      Sg ? o = !0 : r = !0;
    else throw new Error("Unrecognized modifier name: " + l);
  }
  return i && (t = "Alt-" + t), r && (t = "Ctrl-" + t), o && (t = "Meta-" + t), s && (t = "Shift-" + t), t;
}
function Eg(n) {
  let e = /* @__PURE__ */ Object.create(null);
  for (let t in n) e[Mg(t)] = n[t];
  return e;
}
function pa(n, e, t = !0) {
  return e.altKey && (n = "Alt-" + n), e.ctrlKey && (n = "Ctrl-" + n), e.metaKey && (n = "Meta-" + n), t && e.shiftKey && (n = "Shift-" + n), n;
}
function Ng(n) {
  return new Pn({ props: { handleKeyDown: Tg(n) } });
}
function Tg(n) {
  let e = Eg(n);
  return function(t, i) {
    let r = xg(i), s, o = e[pa(r, i)];
    if (o && o(t.state, t.dispatch, t)) return !0;
    if (r.length == 1 && r != " ") {
      if (i.shiftKey) {
        let a = e[pa(r, i, !1)];
        if (a && a(t.state, t.dispatch, t)) return !0;
      }
      if ((i.altKey || i.metaKey || i.ctrlKey) && !(Cg && i.ctrlKey && i.altKey) && (s = Gi[i.keyCode]) && s != r) {
        let a = e[pa(s, i)];
        if (a && a(t.state, t.dispatch, t)) return !0;
      }
    }
    return !1;
  };
}
var Co = 200, $t = function() {
};
$t.prototype.append = function(e) {
  return e.length ? (e = $t.from(e), !this.length && e || e.length < Co && this.leafAppend(e) || this.length < Co && e.leafPrepend(this) || this.appendInner(e)) : this;
};
$t.prototype.prepend = function(e) {
  return e.length ? $t.from(e).append(this) : this;
};
$t.prototype.appendInner = function(e) {
  return new _g(this, e);
};
$t.prototype.slice = function(e, t) {
  return e === void 0 && (e = 0), t === void 0 && (t = this.length), e >= t ? $t.empty : this.sliceInner(Math.max(0, e), Math.min(this.length, t));
};
$t.prototype.get = function(e) {
  if (!(e < 0 || e >= this.length))
    return this.getInner(e);
};
$t.prototype.forEach = function(e, t, i) {
  t === void 0 && (t = 0), i === void 0 && (i = this.length), t <= i ? this.forEachInner(e, t, i, 0) : this.forEachInvertedInner(e, t, i, 0);
};
$t.prototype.map = function(e, t, i) {
  t === void 0 && (t = 0), i === void 0 && (i = this.length);
  var r = [];
  return this.forEach(function(s, o) {
    return r.push(e(s, o));
  }, t, i), r;
};
$t.from = function(e) {
  return e instanceof $t ? e : e && e.length ? new Lu(e) : $t.empty;
};
var Lu = (function(n) {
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
    if (this.length + r.length <= Co)
      return new e(this.values.concat(r.flatten()));
  }, e.prototype.leafPrepend = function(r) {
    if (this.length + r.length <= Co)
      return new e(r.flatten().concat(this.values));
  }, t.length.get = function() {
    return this.values.length;
  }, t.depth.get = function() {
    return 0;
  }, Object.defineProperties(e.prototype, t), e;
})($t);
$t.empty = new Lu([]);
var _g = (function(n) {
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
})($t);
const Og = 500;
class Zn {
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
        u.push(new di(f.map));
        let p = f.step.map(r.slice(s)), m;
        p && o.maybeStep(p).doc && (m = o.mapping.maps[o.mapping.maps.length - 1], d.push(new di(m, void 0, void 0, d.length + u.length))), s--, m && r.appendMap(m, s);
      } else
        o.maybeStep(f.step);
      if (f.selection)
        return a = r ? f.selection.map(r.slice(s)) : f.selection, l = new Zn(this.items.slice(0, i).append(u.reverse().concat(d)), this.eventCount - 1), !1;
    }, this.items.length, 0), { remaining: l, transform: o, selection: a };
  }
  addTransform(e, t, i, r) {
    let s = [], o = this.eventCount, a = this.items, l = !r && a.length ? a.get(a.length - 1) : null;
    for (let u = 0; u < e.steps.length; u++) {
      let f = e.steps[u].invert(e.docs[u]), h = new di(e.mapping.maps[u], f, t), p;
      (p = l && l.merge(h)) && (h = p, u ? s.pop() : a = a.slice(0, a.length - 1)), s.push(h), t && (o++, t = void 0), r || (l = h);
    }
    let d = o - i.depth;
    return d > Dg && (a = Ag(a, d), o -= d), new Zn(a.append(s), o);
  }
  remapping(e, t) {
    let i = new xs();
    return this.items.forEach((r, s) => {
      let o = r.mirrorOffset != null && s - r.mirrorOffset >= e ? i.maps.length - r.mirrorOffset : void 0;
      i.appendMap(r.map, o);
    }, e, t), i;
  }
  addMaps(e) {
    return this.eventCount == 0 ? this : new Zn(this.items.append(e.map((t) => new di(t))), this.eventCount);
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
        k && a++, i.push(new di(m, b, k));
      } else
        i.push(new di(m));
    }, r);
    let d = [];
    for (let h = t; h < o; h++) d.push(new di(s.maps[h]));
    let u = this.items.slice(0, r).append(d).append(i), f = new Zn(u, a);
    return f.emptyItemCount() > Og && (f = f.compress(this.items.length - i.length)), f;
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
          let f = new di(d.invert(), l, u), h, p = r.length - 1;
          (h = r.length && r[p].merge(f)) ? r[p] = h : r.push(f);
        }
      } else o.map && i--;
    }, this.items.length, 0), new Zn($t.from(r.reverse()), s);
  }
}
Zn.empty = new Zn($t.empty, 0);
function Ag(n, e) {
  let t;
  return n.forEach((i, r) => {
    if (i.selection && e-- == 0)
      return t = r, !1;
  }), n.slice(t);
}
class di {
  constructor(e, t, i, r) {
    this.map = e, this.step = t, this.selection = i, this.mirrorOffset = r;
  }
  merge(e) {
    if (this.step && e.step && !e.selection) {
      let t = e.step.merge(this.step);
      if (t) return new di(t.getMap().invert(), t, this.selection);
    }
  }
}
class Li {
  constructor(e, t, i, r, s) {
    this.done = e, this.undone = t, this.prevRanges = i, this.prevTime = r, this.prevComposition = s;
  }
}
const Dg = 20;
function Ig(n, e, t, i) {
  let r = t.getMeta(hi), s;
  if (r) return r.historyState;
  t.getMeta(Vu) && (n = new Li(n.done, n.undone, null, 0, -1));
  let o = t.getMeta("appendedTransaction");
  if (t.steps.length == 0)
    return n;
  if (o && o.getMeta(hi))
    return o.getMeta(hi).redo ? new Li(n.done.addTransform(t, void 0, i, lo(e)), n.undone, zc(t.mapping.maps), n.prevTime, n.prevComposition) : new Li(n.done, n.undone.addTransform(t, void 0, i, lo(e)), null, n.prevTime, n.prevComposition);
  if (t.getMeta("addToHistory") !== !1 && !(o && o.getMeta("addToHistory") === !1)) {
    let a = t.getMeta("composition"), l = n.prevTime == 0 || !o && n.prevComposition != a && (n.prevTime < (t.time || 0) - i.newGroupDelay || !Rg(t, n.prevRanges)), d = o ? ma(n.prevRanges, t.mapping) : zc(t.mapping.maps);
    return new Li(n.done.addTransform(t, l ? e.selection.getBookmark() : void 0, i, lo(e)), Zn.empty, d, t.time, a ?? n.prevComposition);
  } else return (s = t.getMeta("rebased")) ? new Li(n.done.rebased(t, s), n.undone.rebased(t, s), ma(n.prevRanges, t.mapping), n.prevTime, n.prevComposition) : new Li(n.done.addMaps(t.mapping.maps), n.undone.addMaps(t.mapping.maps), ma(n.prevRanges, t.mapping), n.prevTime, n.prevComposition);
}
function Rg(n, e) {
  if (!e) return !1;
  if (!n.docChanged) return !0;
  let t = !1;
  return n.mapping.maps[0].forEach((i, r) => {
    for (let s = 0; s < e.length; s += 2) i <= e[s + 1] && r >= e[s] && (t = !0);
  }), t;
}
function zc(n) {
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
function Pg(n, e, t) {
  let i = lo(e), r = hi.get(e).spec.config, s = (t ? n.undone : n.done).popEvent(e, i);
  if (!s) return null;
  let o = s.selection.resolve(s.transform.doc), a = (t ? n.done : n.undone).addTransform(s.transform, e.selection.getBookmark(), r, i), l = new Li(t ? a : s.remaining, t ? s.remaining : a, null, 0, -1);
  return s.transform.setSelection(o).setMeta(hi, { redo: t, historyState: l });
}
let ga = !1, Fc = null;
function lo(n) {
  let e = n.plugins;
  if (Fc != e) {
    ga = !1, Fc = e;
    for (let t = 0; t < e.length; t++) if (e[t].spec.historyPreserveItems) {
      ga = !0;
      break;
    }
  }
  return ga;
}
function Zi(n) {
  return n.setMeta(Vu, !0);
}
const hi = new ni("history"), Vu = new ni("closeHistory");
function Ck(n = {}) {
  return n = { depth: n.depth || 100, newGroupDelay: n.newGroupDelay || 500 }, new Pn({ key: hi, state: { init() {
    return new Li(Zn.empty, Zn.empty, null, 0, -1);
  }, apply(e, t, i) {
    return Ig(t, i, e, n);
  } }, config: n, props: { handleDOMEvents: { beforeinput(e, t) {
    let i = t.inputType, r = i == "historyUndo" ? Bg : i == "historyRedo" ? zg : null;
    return !r || !e.editable ? !1 : (t.preventDefault(), r(e.state, e.dispatch));
  } } } });
}
function ju(n, e) {
  return (t, i) => {
    let r = hi.getState(t);
    if (!r || (n ? r.undone : r.done).eventCount == 0) return !1;
    if (i) {
      let s = Pg(r, t, n);
      s && i(e ? s.scrollIntoView() : s);
    }
    return !0;
  };
}
const Bg = ju(!1, !0), zg = ju(!0, !0);
function Mk(n) {
  let e = hi.getState(n);
  return e ? e.done.eventCount : 0;
}
function Ek(n) {
  let e = hi.getState(n);
  return e ? e.undone.eventCount : 0;
}
function Nk(n) {
  return n.getMeta(hi) != null;
}
function Bo(n) {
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
var Lr = class Wu {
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
      const k = this.buildProps(d, t), w = p(...b)(k);
      return a.push(w), f;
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
    const e = Wu.createFakeChain();
    return new Proxy({ chain: () => e }, { get: (t, i) => {
      if (i !== "then")
        return i === "chain" ? t.chain : () => !1;
    } });
  }
  buildProps(e, t = !0) {
    const { rawCommands: i, editor: r, state: s } = this, { view: o } = r, a = { tr: e, editor: r, view: o, state: Bo({ state: s, transaction: e }), dispatch: t ? () => {
    } : void 0, chain: () => this.createChain(e, t), can: () => this.createCan(e), get commands() {
      return Object.fromEntries(Object.entries(i).map(([l, d]) => [l, (...u) => d(...u)(a)]));
    } };
    return a;
  }
};
const Fg = () => ({ editor: n, view: e }) => (requestAnimationFrame(() => {
  if (!n.isDestroyed) {
    var t;
    e.dom.blur(), (t = window) === null || t === void 0 || (t = t.getSelection()) === null || t === void 0 || t.removeAllRanges();
  }
}), !0), Lg = (n = !0) => ({ commands: e }) => e.setContent("", { emitUpdate: n }), Vg = () => ({ state: n, tr: e, dispatch: t }) => {
  const { selection: i } = e, { ranges: r } = i;
  return t && r.forEach(({ $from: s, $to: o }) => {
    n.doc.nodesBetween(s.pos, o.pos, (a, l) => {
      if (a.type.isText) return;
      const { doc: d, mapping: u } = e, f = d.resolve(u.map(l)), h = d.resolve(u.map(l + a.nodeSize)), p = f.blockRange(h);
      if (!p) return;
      const m = Jr(p);
      if (a.type.isTextblock) {
        const { defaultType: b } = f.parent.contentMatchAt(f.index());
        e.setNodeMarkup(p.start, b);
      }
      (m || m === 0) && e.lift(p, m);
    });
  }), !0;
}, jg = (n) => (e) => n(e), Wg = () => ({ state: n, dispatch: e }) => Zd(n, e), Ug = (n, e) => ({ editor: t, tr: i }) => {
  const { state: r } = t, s = r.doc.slice(n.from, n.to);
  i.deleteRange(n.from, n.to);
  const o = i.mapping.map(e);
  return i.insert(o, s.content), i.setSelection(new de(i.doc.resolve(Math.max(o - 1, 0)))), !0;
}, qg = () => ({ tr: n, dispatch: e }) => {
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
function en(n, e) {
  if (typeof n == "string") {
    if (!e.nodes[n]) throw Error(`There is no node type named '${n}'. Maybe you forgot to add the extension?`);
    return e.nodes[n];
  }
  return n;
}
const Kg = (n) => ({ tr: e, state: t, dispatch: i }) => {
  const r = en(n, t.schema), s = e.selection.$anchor;
  for (let o = s.depth; o > 0; o -= 1) if (s.node(o).type === r) {
    if (i) {
      const a = s.before(o), l = s.after(o);
      e.delete(a, l).scrollIntoView();
    }
    return !0;
  }
  return !1;
}, Hg = (n) => ({ tr: e, dispatch: t }) => {
  const { from: i, to: r } = n;
  return t && e.delete(i, r), !0;
}, Jg = (n) => n.content ? /^text(\*|\+)/.test(n.content) : !1, Lc = (n, e, t) => {
  if (!n.parent.isInline || t === "left" && n.pos > n.start() || t === "right" && n.pos < n.end()) return n.pos;
  const i = e.nodes[n.parent.type.name].spec;
  return Jg(i) ? t === "left" ? n.start() - 1 : n.end() + 1 : n.pos;
}, Gg = (n, e, t) => ({ from: Lc(n, t, "left"), to: Lc(e, t, "right") }), Yg = () => ({ state: n, dispatch: e }) => {
  if (n.selection.empty) return !1;
  if (e) {
    const t = n.tr, { ranges: i } = n.selection, r = n.selection instanceof de ? n.selection.$from.marksAcross(n.selection.$to) : null, s = t.steps.length;
    i.forEach((o) => {
      const a = t.mapping.slice(s), l = t.doc.resolve(a.map(o.$from.pos)), d = t.doc.resolve(a.map(o.$to.pos)), { from: u, to: f } = Gg(l, d, n.schema);
      t.deleteRange(u, f);
    }), t.selection.empty || t.setSelection(de.near(t.doc.resolve(t.selection.from))), r && t.ensureMarks(r), t.scrollIntoView(), e(t);
  }
  return !0;
}, Xg = () => ({ commands: n }) => n.keyboardShortcut("Enter"), Qg = () => ({ state: n, dispatch: e }) => wp(n, e);
function al(n) {
  return Object.prototype.toString.call(n) === "[object RegExp]";
}
function Mo(n, e, t = { strict: !0 }) {
  const i = Object.keys(e);
  return i.length ? i.every((r) => t.strict ? e[r] === n[r] : al(e[r]) ? e[r].test(n[r]) : e[r] === n[r]) : !0;
}
function Uu(n, e, t = {}) {
  return n.find((i) => i.type === e && Mo(Object.fromEntries(Object.keys(t).map((r) => [r, i.attrs[r]])), t));
}
function Vc(n, e, t = {}) {
  return !!Uu(n, e, t);
}
function ll(n, e, t) {
  if (!n || !e) return;
  let i = n.parent.childAfter(n.parentOffset);
  if ((!i.node || !i.node.marks.some((l) => l.type === e)) && (i = n.parent.childBefore(n.parentOffset)), !i.node || !i.node.marks.some((l) => l.type === e)) return;
  if (!t) {
    const l = i.node.marks.find((d) => d.type === e);
    l && (t = l.attrs);
  }
  if (!Uu([...i.node.marks], e, t)) return;
  let r = i.index, s = n.start() + i.offset, o = r + 1, a = s + i.node.nodeSize;
  for (; r > 0 && Vc([...n.parent.child(r - 1).marks], e, t); )
    r -= 1, s -= n.parent.child(r).nodeSize;
  for (; o < n.parent.childCount && Vc([...n.parent.child(o).marks], e, t); )
    a += n.parent.child(o).nodeSize, o += 1;
  return { from: s, to: a };
}
function Oi(n, e) {
  if (typeof n == "string") {
    if (!e.marks[n]) throw Error(`There is no mark type named '${n}'. Maybe you forgot to add the extension?`);
    return e.marks[n];
  }
  return n;
}
const Zg = (n, e) => ({ tr: t, state: i, dispatch: r }) => {
  const s = Oi(n, i.schema), { doc: o, selection: a } = t, { $from: l, from: d, to: u } = a;
  if (r) {
    const f = ll(l, s, e);
    if (f && f.from <= d && f.to >= u) {
      const h = de.create(o, f.from, f.to);
      t.setSelection(h);
    }
  }
  return !0;
}, $g = (n) => (e) => {
  const t = typeof n == "function" ? n(e) : n;
  for (let i = 0; i < t.length; i += 1) if (t[i](e)) return !0;
  return !1;
};
function qu(n) {
  return n instanceof de;
}
function dr(n = 0, e = 0, t = 0) {
  return Math.min(Math.max(n, e), t);
}
function Fa(n, e = null) {
  if (!e) return null;
  const t = Te.atStart(n), i = Te.atEnd(n);
  if (e === "start" || e === !0) return t;
  if (e === "end") return i;
  const r = t.from, s = i.to;
  return e === "all" ? de.create(n, dr(0, r, s), dr(n.content.size, r, s)) : de.create(n, dr(e, r, s), dr(e, r, s));
}
function jc() {
  return ["Android"].includes(navigator.platform) || /android/i.test(navigator.userAgent);
}
function Eo() {
  return ["iPad Simulator", "iPhone Simulator", "iPod Simulator", "iPad", "iPhone", "iPod"].includes(navigator.platform) || navigator.userAgent.includes("Mac") && "ontouchend" in document;
}
function ev() {
  return typeof navigator < "u" ? /^((?!chrome|android).)*safari/i.test(navigator.userAgent) : !1;
}
const tv = (n = null, e = {}) => ({ editor: t, view: i, tr: r, dispatch: s }) => {
  e = { scrollIntoView: !0, ...e };
  const o = () => {
    (Eo() || jc()) && i.dom.focus(), ev() && !Eo() && !jc() && i.dom.focus({ preventScroll: !0 }), requestAnimationFrame(() => {
      t.isDestroyed || (i.focus(), e != null && e.scrollIntoView && t.commands.scrollIntoView());
    });
  };
  try {
    if (i.hasFocus() && n === null || n === !1) return !0;
  } catch {
    return !1;
  }
  if (s && n === null && !qu(t.state.selection))
    return o(), !0;
  const a = Fa(r.doc, n) || t.state.selection, l = t.state.selection.eq(a);
  return s && (l || r.setSelection(a), l && r.storedMarks && r.setStoredMarks(r.storedMarks), o()), !0;
}, nv = (n, e) => (t) => n.every((i, r) => e(i, { ...t, index: r })), iv = (n, e) => ({ tr: t, commands: i }) => i.insertContentAt({ from: t.selection.from, to: t.selection.to }, n, e), Ku = (n) => {
  const e = n.childNodes;
  for (let t = e.length - 1; t >= 0; t -= 1) {
    const i = e[t];
    i.nodeType === 3 && i.nodeValue && /^(\n\s\s|\n)$/.test(i.nodeValue) ? n.removeChild(i) : i.nodeType === 1 && Ku(i);
  }
  return n;
};
function $s(n) {
  if (typeof window > "u") throw new Error("[tiptap error]: there is no window object available, so this function cannot be used");
  const e = `<body>${n}</body>`, t = new window.DOMParser().parseFromString(e, "text/html").body;
  return Ku(t);
}
function Hu(n) {
  return typeof (n == null ? void 0 : n.nodesBetween) == "function";
}
function Kr(n, e, t) {
  if (Hu(n)) return n;
  const i = typeof n == "object" && n !== null;
  t = { slice: !0, parseOptions: {}, ...t };
  const r = typeof n == "string";
  if (i) try {
    if (Array.isArray(n) && n.length > 0) return T.fromArray(n.map((o) => e.nodeFromJSON(o)));
    const s = e.nodeFromJSON(n);
    return t.errorOnInvalidContent && s.check(), s;
  } catch (s) {
    if (t.errorOnInvalidContent) throw new Error("[tiptap error]: Invalid JSON content", { cause: s });
    return console.warn("[tiptap warn]: Invalid content.", "Passed value:", n, "Error:", s), Kr("", e, t);
  }
  if (r) {
    if (t.errorOnInvalidContent) {
      let o = !1, a = "";
      const l = new so({ topNode: e.spec.topNode, marks: e.spec.marks, nodes: e.spec.nodes.append({ __tiptap__private__unknown__catch__all__node: { content: "inline*", group: "block", parseDOM: [{ tag: "*", getAttrs: (d) => (o = !0, a = typeof d == "string" ? d : d.outerHTML, null) }] } }) });
      if (t.slice ? Ui.fromSchema(l).parseSlice($s(n), t.parseOptions) : Ui.fromSchema(l).parse($s(n), t.parseOptions), t.errorOnInvalidContent && o) throw new Error("[tiptap error]: Invalid HTML content", { cause: new Error(`Invalid element found: ${a}`) });
    }
    const s = Ui.fromSchema(e);
    return t.slice ? s.parseSlice($s(n), t.parseOptions).content : s.parse($s(n), t.parseOptions);
  }
  return Kr("", e, t);
}
function Ju(n) {
  return !("type" in n);
}
function Gu(n, e, t) {
  const i = n.steps.length - 1;
  if (i < e) return;
  const r = n.steps[i];
  if (!(r instanceof Tt || r instanceof Zt)) return;
  const s = n.mapping.maps[i];
  let o = 0;
  s.forEach((a, l, d, u) => {
    o === 0 && (o = u);
  }), n.setSelection(Te.near(n.doc.resolve(o), t));
}
const rv = (n, e, t) => ({ tr: i, dispatch: r, editor: s }) => {
  if (r) {
    t = { parseOptions: s.options.parseOptions, updateSelection: !0, applyInputRules: !1, applyPasteRules: !1, ...t };
    let a;
    const l = (k) => {
      s.emit("contentError", { editor: s, error: k, disableCollaboration: () => {
        "collaboration" in s.storage && typeof s.storage.collaboration == "object" && s.storage.collaboration && (s.storage.collaboration.isDisabled = !0);
      } });
    }, d = { preserveWhitespace: "full", ...t.parseOptions };
    if (!t.errorOnInvalidContent && !s.options.enableContentCheck && s.options.emitContentError) try {
      Kr(e, s.schema, { parseOptions: d, errorOnInvalidContent: !0 });
    } catch (k) {
      l(k);
    }
    try {
      var o;
      a = Kr(e, s.schema, { parseOptions: d, errorOnInvalidContent: (o = t.errorOnInvalidContent) !== null && o !== void 0 ? o : s.options.enableContentCheck });
    } catch (k) {
      return l(k), !1;
    }
    let { from: u, to: f } = typeof n == "number" ? { from: n, to: n } : { from: n.from, to: n.to }, h = !0, p = !0;
    const m = Ju(a) ? a.content : [a];
    if (m.forEach((k) => {
      k.check(), h = h ? k.isText && k.marks.length === 0 : !1, p = p ? k.isBlock : !1;
    }), u === f && p) {
      const { parent: k } = i.doc.resolve(u);
      k.isTextblock && !k.type.spec.code && !k.childCount && (u -= 1, f += 1);
    }
    let b;
    if (h)
      Array.isArray(e) ? b = e.map((k) => k.text || "").join("") : Hu(e) ? b = m.map((k) => {
        var w;
        return (w = k.text) !== null && w !== void 0 ? w : "";
      }).join("") : typeof e == "object" && e && e.text ? b = e.text : b = e, i.insertText(b, u, f);
    else {
      b = T.from(m);
      const k = i.doc.resolve(u), w = k.node(), B = k.parentOffset === 0, L = w.isText || w.isTextblock, j = w.content.size > 0;
      B && L && j && p && (u = Math.max(0, u - 1)), i.replaceWith(u, f, m);
    }
    t.updateSelection && Gu(i, i.steps.length - 1, -1), t.applyInputRules && i.setMeta("applyInputRules", { from: u, text: b }), t.applyPasteRules && i.setMeta("applyPasteRules", { from: u, text: b });
  }
  return !0;
};
function Yu(n) {
  for (let e = 0; e < n.edgeCount; e += 1) {
    const { type: t } = n.edge(e);
    if (t.isTextblock && !t.hasRequiredAttrs()) return t;
  }
  return null;
}
const sv = (n = {}) => ({ tr: e, dispatch: t, editor: i }) => {
  const { pos: r, attrs: s, content: o, updateSelection: a = !0 } = n;
  let l;
  typeof r == "number" ? l = e.doc.resolve(r) : r ? l = r : l = e.selection.$from;
  const d = Yu(l.parent.contentMatchAt(l.index()));
  if (!d) return !1;
  const u = Object.keys(d.spec.attrs || {}), f = s ? Object.fromEntries(Object.entries(s).filter(([p]) => u.includes(p))) : {};
  let h;
  if (o) {
    const p = Kr(o, i.schema);
    h = d.createAndFill(f, p);
  } else h = d.createAndFill(f);
  return h ? (t && (e.insert(l.pos, h), a && Gu(e, e.steps.length - 1, -1)), !0) : !1;
}, ov = () => ({ state: n, dispatch: e }) => bp(n, e), av = () => ({ state: n, dispatch: e }) => yp(n, e), lv = () => ({ state: n, dispatch: e }) => Kd(n, e), cv = () => ({ state: n, dispatch: e }) => Yd(n, e), Xu = (n, e) => {
  const t = n.resolve(e), i = t.nodeBefore, r = t.nodeAfter;
  return !i || !r ? !1 : !i.type.spec.isolating && !r.type.spec.isolating;
}, dv = () => ({ state: n, dispatch: e, tr: t }) => {
  try {
    const i = Oo(n.doc, n.selection.$from.pos, -1);
    return i == null || !Xu(n.doc, i) ? !1 : (t.join(i, 2), e && e(t), !0);
  } catch {
    return !1;
  }
}, uv = () => ({ state: n, dispatch: e, tr: t }) => {
  try {
    const i = Oo(n.doc, n.selection.$from.pos, 1);
    return i == null || !Xu(n.doc, i) ? !1 : (t.join(i, 2), e && e(t), !0);
  } catch {
    return !1;
  }
}, fv = () => ({ state: n, dispatch: e }) => gp(n, e), hv = () => ({ state: n, dispatch: e }) => vp(n, e);
function Qu() {
  return typeof navigator < "u" ? /Mac/.test(navigator.platform) : !1;
}
function pv(n) {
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
      Eo() || Qu() ? o = !0 : r = !0;
    else throw new Error(`Unrecognized modifier name: ${l}`);
  }
  return i && (t = `Alt-${t}`), r && (t = `Ctrl-${t}`), o && (t = `Meta-${t}`), s && (t = `Shift-${t}`), t;
}
const mv = (n) => ({ editor: e, view: t, tr: i, dispatch: r }) => {
  const s = pv(n).split(/-(?!$)/), o = s.find((d) => !["Alt", "Ctrl", "Meta", "Shift"].includes(d)), a = new KeyboardEvent("keydown", { key: o === "Space" ? " " : o, altKey: s.includes("Alt"), ctrlKey: s.includes("Ctrl"), metaKey: s.includes("Meta"), shiftKey: s.includes("Shift"), bubbles: !0, cancelable: !0 }), l = e.captureTransaction(() => {
    t.someProp("handleKeyDown", (d) => d(t, a));
  });
  return l == null || l.steps.forEach((d) => {
    const u = d.map(i.mapping);
    u && r && i.maybeStep(u);
  }), !0;
};
function Ns(n, e, t = {}) {
  const { from: i, to: r, empty: s } = n.selection, o = e ? en(e, n.schema) : null, a = [];
  n.doc.nodesBetween(i, r, (u, f) => {
    if (u.isText) return;
    const h = Math.max(i, f), p = Math.min(r, f + u.nodeSize);
    a.push({ node: u, from: h, to: p });
  });
  const l = r - i, d = a.filter((u) => o ? o.name === u.node.type.name : !0).filter((u) => Mo(u.node.attrs, t, { strict: !1 }));
  return s ? !!d.length : d.reduce((u, f) => u + f.to - f.from, 0) >= l;
}
const gv = (n, e = {}) => ({ state: t, dispatch: i }) => Ns(t, en(n, t.schema), e) ? kp(t, i) : !1, vv = () => ({ state: n, dispatch: e }) => $d(n, e), bv = (n) => ({ state: e, dispatch: t }) => {
  const i = en(n, e.schema);
  return Dp(i)(e, t);
}, yv = () => ({ state: n, dispatch: e }) => Qd(n, e);
function zo(n, e) {
  return e.nodes[n] ? "node" : e.marks[n] ? "mark" : null;
}
function Wc(n, e) {
  const t = typeof e == "string" ? [e] : e;
  return Object.keys(n).reduce((i, r) => (t.includes(r) || (i[r] = n[r]), i), {});
}
const kv = (n, e) => ({ tr: t, state: i, dispatch: r }) => {
  let s = null, o = null;
  const a = zo(typeof n == "string" ? n : n.name, i.schema);
  if (!a) return !1;
  a === "node" && (s = en(n, i.schema)), a === "mark" && (o = Oi(n, i.schema));
  let l = !1;
  return t.selection.ranges.forEach((d) => {
    i.doc.nodesBetween(d.$from.pos, d.$to.pos, (u, f) => {
      s && s === u.type && (l = !0, r && t.setNodeMarkup(f, void 0, Wc(u.attrs, e))), o && u.marks.length && u.marks.forEach((h) => {
        o === h.type && (l = !0, r && t.addMark(f, f + u.nodeSize, o.create(Wc(h.attrs, e))));
      });
    });
  }), l;
}, wv = () => ({ tr: n, dispatch: e }) => (e && n.scrollIntoView(), !0), xv = () => ({ tr: n, dispatch: e }) => {
  if (e) {
    const t = new In(n.doc);
    n.setSelection(t);
  }
  return !0;
}, Sv = () => ({ state: n, dispatch: e }) => Jd(n, e), Cv = () => ({ state: n, dispatch: e }) => Xd(n, e), Mv = () => ({ state: n, dispatch: e }) => Cp(n, e), Ev = () => ({ state: n, dispatch: e }) => Np(n, e), Nv = () => ({ state: n, dispatch: e }) => Ep(n, e);
function La(n, e, t = {}, i = {}) {
  return Kr(n, e, { slice: !1, parseOptions: t, errorOnInvalidContent: i.errorOnInvalidContent });
}
const Tv = (n, { errorOnInvalidContent: e, emitUpdate: t = !0, parseOptions: i = {} } = {}) => ({ editor: r, tr: s, dispatch: o, commands: a }) => {
  const { doc: l } = s;
  if (i.preserveWhitespace !== "full") {
    const d = La(n, r.schema, i, { errorOnInvalidContent: e ?? r.options.enableContentCheck });
    if (o) {
      const u = Ju(d) ? d.content : [d];
      s.replaceWith(0, l.content.size, u).setMeta("preventUpdate", !t);
    }
    return !0;
  }
  return o && s.setMeta("preventUpdate", !t), a.insertContentAt({ from: 0, to: l.content.size }, n, { parseOptions: i, errorOnInvalidContent: e ?? r.options.enableContentCheck });
};
function Zu(n, e) {
  const t = Oi(e, n.schema), { from: i, to: r, empty: s } = n.selection, o = [];
  s ? (n.storedMarks && o.push(...n.storedMarks), o.push(...n.selection.$head.marks())) : n.doc.nodesBetween(i, r, (l) => {
    o.push(...l.marks);
  });
  const a = o.find((l) => l.type.name === t.name);
  return a ? { ...a.attrs } : {};
}
function _v(n, e) {
  const t = new Ld(n);
  return e.forEach((i) => {
    i.steps.forEach((r) => {
      t.step(r);
    });
  }), t;
}
function Tk(n, e, t) {
  const i = [];
  return n.nodesBetween(e.from, e.to, (r, s) => {
    t(r) && i.push({ node: r, pos: s });
  }), i;
}
function Ov(n, e) {
  for (let t = n.depth; t > 0; t -= 1) {
    const i = n.node(t);
    if (e(i)) return { pos: t > 0 ? n.before(t) : 0, start: n.start(t), depth: t, node: i };
  }
}
function Fo(n) {
  return (e) => Ov(e.$from, n);
}
function ee(n, e, t) {
  return n.config[e] === void 0 && n.parent ? ee(n.parent, e, t) : typeof n.config[e] == "function" ? n.config[e].bind({ ...t, parent: n.parent ? ee(n.parent, e, t) : null }) : n.config[e];
}
function cl(n) {
  return n.map((e) => {
    const t = ee(e, "addExtensions", { name: e.name, options: e.options, storage: e.storage });
    return t ? [e, ...cl(t())] : e;
  }).flat(10);
}
function dl(n, e) {
  const t = xr.fromSchema(e).serializeFragment(n), i = document.implementation.createHTMLDocument().createElement("div");
  return i.appendChild(t), i.innerHTML;
}
function $u(n, e) {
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
const Av = { content: "string", marks: "string", group: "string", inline: "boolean", atom: "boolean", selectable: "boolean", draggable: "boolean", code: "boolean", whitespace: ["pre", "normal"], definingAsContext: "boolean", definingForContent: "boolean", defining: "boolean", isolating: "boolean", linebreakReplacement: "boolean" }, Dv = { inclusive: "boolean", excludes: "string", group: "string", spanning: "boolean", code: "boolean" };
function Iv(n, e, t) {
  return Object.fromEntries(Object.entries(e).flatMap(([i, r]) => {
    const s = n[i];
    if (s === void 0) return [];
    if (!(typeof r == "string" ? typeof s === r : typeof s == "string" && r.includes(s))) throw new RangeError(`Invalid schemaSpec field '${t}.${i}'`);
    return [[i, s]];
  }));
}
function Uc(n, e, t, i) {
  return { ...Object.fromEntries(Object.entries(e).filter(([r]) => r !== "attrs" && !Object.hasOwn(i, r))), ...Iv(t, i, n), attrs: t.attrs };
}
function qc(n, e, t) {
  for (const i of Object.keys(e)) if (!Object.hasOwn(n, i)) throw new RangeError(`schemaSpec requires a local ${t} extension named '${i}'`);
  for (const i of Object.keys(n)) if (!Object.hasOwn(e, i)) throw new RangeError(`Local ${t} extension '${i}' is not in schemaSpec`);
}
function Rv(n, e) {
  qc(n.nodes, e.nodes, "node"), qc(n.marks, e.marks, "mark");
  let t = e.spec.nodes, i = e.spec.marks;
  return e.spec.nodes.forEach((r, s) => {
    t = t.update(r, Uc(r, n.nodes[r], s, Av));
  }), e.spec.marks.forEach((r, s) => {
    i = i.update(r, Uc(r, n.marks[r], s, Dv));
  }), { topNode: e.topNodeType.name, nodes: t, marks: i };
}
function ef(n) {
  const e = n.filter((t, i) => n.indexOf(t) !== i);
  return Array.from(new Set(e));
}
function Hr(n) {
  return { baseExtensions: n.filter((e) => e.type === "extension"), nodeExtensions: n.filter((e) => e.type === "node"), markExtensions: n.filter((e) => e.type === "mark") };
}
function ul(n) {
  const e = [], { nodeExtensions: t, markExtensions: i } = Hr(n), r = [...t, ...i], s = { default: null, validate: void 0, rendered: !0, renderHTML: null, parseHTML: null, keepOnSplit: !0, isRequired: !1 }, o = t.filter((d) => d.name !== "text").map((d) => d.name), a = i.map((d) => d.name), l = [...o, ...a];
  return n.forEach((d) => {
    const u = ee(d, "addGlobalAttributes", { name: d.name, options: d.options, storage: d.storage, extensions: r });
    u && u().forEach((f) => {
      let h;
      Array.isArray(f.types) ? h = f.types : f.types === "*" ? h = l : f.types === "nodes" ? h = o : f.types === "marks" ? h = a : h = [], h.forEach((p) => {
        Object.entries(f.attributes).forEach(([m, b]) => {
          e.push({ type: p, name: m, attribute: { ...s, ...b } });
        });
      });
    });
  }), r.forEach((d) => {
    const u = ee(d, "addAttributes", { name: d.name, options: d.options, storage: d.storage });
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
function Ge(n, e = void 0, ...t) {
  return Va(n) ? e ? n.bind(e)(...t) : n(...t) : n;
}
function Pv(n = {}) {
  return Object.keys(n).length === 0 && n.constructor === Object;
}
function Bv(n) {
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
function Kc(n) {
  const e = [], t = Bv(n || ""), i = t.length;
  for (let r = 0; r < i; r += 1) {
    const s = t[r], o = s.indexOf(":");
    if (o === -1) continue;
    const a = s.slice(0, o).trim(), l = s.slice(o + 1).trim();
    a && l && e.push([a, l]);
  }
  return e;
}
function zv(...n) {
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
        const o = new Map([...Kc(i[r]), ...Kc(s)]);
        i[r] = Array.from(o.entries()).map(([a, l]) => `${a}: ${l}`).join("; ");
      } else i[r] = s;
    }), i;
  }, {});
}
function No(n, e) {
  return e.filter((t) => t.type === n.type.name).filter((t) => t.attribute.rendered).map((t) => t.attribute.renderHTML ? t.attribute.renderHTML(n.attrs) || {} : { [t.name]: n.attrs[t.name] }).reduce((t, i) => zv(t, i), {});
}
function Fv(n) {
  return typeof n != "string" ? n : n.match(/^[+-]?(?:\d*\.)?\d+$/) ? Number(n) : n === "true" ? !0 : n === "false" ? !1 : n;
}
function Hc(n, e) {
  return "style" in n ? n : { ...n, getAttrs: (t) => {
    const i = n.getAttrs ? n.getAttrs(t) : n.attrs;
    if (i === !1) return !1;
    const r = e.reduce((s, o) => {
      const a = o.attribute.parseHTML ? o.attribute.parseHTML(t) : Fv(t.getAttribute(o.name));
      return a == null ? s : { ...s, [o.name]: a };
    }, {});
    return { ...i, ...r };
  } };
}
function Jc(n) {
  return Object.fromEntries(Object.entries(n).filter(([e, t]) => e === "attrs" && Pv(t) ? !1 : t != null));
}
function Gc(n) {
  var e, t;
  const i = {};
  return !(!(n == null || (e = n.attribute) === null || e === void 0) && e.isRequired) && "default" in ((n == null ? void 0 : n.attribute) || {}) && (i.default = n.attribute.default), (n == null || (t = n.attribute) === null || t === void 0 ? void 0 : t.validate) !== void 0 && (i.validate = n.attribute.validate), [n.name, i];
}
function Yc(n, e, t = ul(n)) {
  var i;
  const { nodeExtensions: r, markExtensions: s } = Hr(n);
  return { topNode: (i = r.find((o) => ee(o, "topNode"))) === null || i === void 0 ? void 0 : i.name, nodes: Object.fromEntries(r.map((o) => {
    const a = t.filter((p) => p.type === o.name), l = { name: o.name, options: o.options, storage: o.storage, editor: e }, d = Jc({ ...n.reduce((p, m) => {
      const b = ee(m, "extendNodeSchema", l);
      return { ...p, ...b ? b(o) : {} };
    }, {}), content: Ge(ee(o, "content", l)), marks: Ge(ee(o, "marks", l)), group: Ge(ee(o, "group", l)), inline: Ge(ee(o, "inline", l)), atom: Ge(ee(o, "atom", l)), selectable: Ge(ee(o, "selectable", l)), draggable: Ge(ee(o, "draggable", l)), code: Ge(ee(o, "code", l)), whitespace: Ge(ee(o, "whitespace", l)), linebreakReplacement: Ge(ee(o, "linebreakReplacement", l)), defining: Ge(ee(o, "defining", l)), isolating: Ge(ee(o, "isolating", l)), attrs: Object.fromEntries(a.map(Gc)) }), u = Ge(ee(o, "parseHTML", l));
    u && (d.parseDOM = u.map((p) => Hc(p, a)));
    const f = ee(o, "renderHTML", l);
    f && (d.toDOM = (p) => f({ node: p, HTMLAttributes: No(p, a) }));
    const h = ee(o, "renderText", l);
    return h && (d.toText = h), [o.name, d];
  })), marks: Object.fromEntries(s.map((o) => {
    const a = t.filter((h) => h.type === o.name), l = { name: o.name, options: o.options, storage: o.storage, editor: e }, d = Jc({ ...n.reduce((h, p) => {
      const m = ee(p, "extendMarkSchema", l);
      return { ...h, ...m ? m(o) : {} };
    }, {}), inclusive: Ge(ee(o, "inclusive", l)), excludes: Ge(ee(o, "excludes", l)), group: Ge(ee(o, "group", l)), spanning: Ge(ee(o, "spanning", l)), code: Ge(ee(o, "code", l)), attrs: Object.fromEntries(a.map(Gc)) }), u = Ge(ee(o, "parseHTML", l));
    u && (d.parseDOM = u.map((h) => Hc(h, a)));
    const f = ee(o, "renderHTML", l);
    return f && (d.toDOM = (h) => f({ mark: h, HTMLAttributes: No(h, a) })), [o.name, d];
  })) };
}
function Lv(n, e, t) {
  if (t === void 0) return new so(Yc(n, e));
  const i = ef(n.filter((o) => o.type !== "extension").map((o) => o.name));
  if (i.length) throw new RangeError(`Duplicate local schema types: ${i.join(", ")}`);
  const r = new so(t), s = Yc(n, e, $u(ul(n), r));
  return new so(Rv(s, r));
}
function vs(n) {
  return n.sort((t, i) => {
    const r = ee(t, "priority") || 100, s = ee(i, "priority") || 100;
    return r > s ? -1 : r < s ? 1 : 0;
  });
}
function tf(n) {
  const e = vs(cl(n)), t = ef(e.map((i) => i.name));
  return t.length && console.warn(`[tiptap warn]: Duplicate extension names found: [${t.map((i) => `'${i}'`).join(", ")}]. This can lead to issues.`), e;
}
function nf(n, e, t) {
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
function Vv(n, e) {
  return nf(n, { from: 0, to: n.content.size }, e);
}
function rf(n) {
  return Object.fromEntries(Object.entries(n.nodes).filter(([, e]) => e.spec.toText).map(([e, t]) => [e, t.spec.toText]));
}
function jv(n, e) {
  const t = en(e, n.schema), { from: i, to: r } = n.selection, s = [];
  n.doc.nodesBetween(i, r, (a) => {
    s.push(a);
  });
  const o = s.reverse().find((a) => a.type.name === t.name);
  return o ? { ...o.attrs } : {};
}
function Wv(n, e) {
  const t = zo(typeof e == "string" ? e : e.name, n.schema);
  return t === "node" ? jv(n, e) : t === "mark" ? Zu(n, e) : {};
}
function Uv(n, e = JSON.stringify) {
  const t = {};
  return n.filter((i) => {
    const r = e(i);
    return Object.prototype.hasOwnProperty.call(t, r) ? !1 : t[r] = !0;
  });
}
function qv(n) {
  const e = Uv(n);
  return e.length === 1 ? e : e.filter((t, i) => !e.filter((r, s) => s !== i).some((r) => t.oldRange.from >= r.oldRange.from && t.oldRange.to <= r.oldRange.to && t.newRange.from >= r.newRange.from && t.newRange.to <= r.newRange.to));
}
function sf(n) {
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
  }), qv(i);
}
function of(n, e, t) {
  const i = [];
  return n === e ? t.resolve(n).marks().forEach((r) => {
    const s = ll(t.resolve(n), r.type);
    s && i.push({ mark: r, ...s });
  }) : t.nodesBetween(n, e, (r, s) => {
    !r || (r == null ? void 0 : r.nodeSize) === void 0 || i.push(...r.marks.map((o) => ({ from: s, to: s + r.nodeSize, mark: o })));
  }), i;
}
const _k = (n, e, t, i = 20) => {
  const r = n.doc.resolve(t);
  let s = i, o = null;
  for (; s > 0 && o === null; ) {
    const a = r.node(s);
    (a == null ? void 0 : a.type.name) === e ? o = a : s -= 1;
  }
  return [o, s];
}, Ok = (n) => {
  const e = n.depth - 1;
  if (e < 0) return null;
  const t = n.index(e);
  return t === 0 ? null : n.node(e).child(t - 1);
};
function Or(n, e) {
  return e.nodes[n] || e.marks[n] || null;
}
function co(n, e, t) {
  return Object.fromEntries(Object.entries(t).filter(([i]) => {
    const r = n.find((s) => s.type === e && s.name === i);
    return r ? r.attribute.keepOnSplit : !1;
  }));
}
const Kv = (n, e = 500) => {
  let t = "";
  const i = n.parentOffset;
  return n.parent.nodesBetween(Math.max(0, i - e), i, (r, s, o, a) => {
    var l, d;
    const u = ((l = (d = r.type.spec).toText) === null || l === void 0 ? void 0 : l.call(d, { node: r, pos: s, parent: o, index: a })) || r.textContent || "%leaf%";
    t += r.isAtom && !r.isText ? u : u.slice(0, Math.max(0, i - s));
  }), t;
};
function ja(n, e, t = {}) {
  const { empty: i, ranges: r } = n.selection, s = e ? Oi(e, n.schema) : null;
  if (i) return !!(n.storedMarks || n.selection.$from.marks()).filter((u) => s ? s.name === u.type.name : !0).find((u) => Mo(u.attrs, t, { strict: !1 }));
  let o = 0;
  const a = [];
  if (r.forEach(({ $from: u, $to: f }) => {
    const h = u.pos, p = f.pos;
    n.doc.nodesBetween(h, p, (m, b) => {
      if (s && m.inlineContent && !m.type.allowsMarkType(s)) return !1;
      if (!m.isText && !m.marks.length) return;
      const k = Math.max(h, b), w = Math.min(p, b + m.nodeSize), B = w - k;
      o += B, a.push(...m.marks.map((L) => ({ mark: L, from: k, to: w })));
    });
  }), o === 0) return !1;
  const l = a.filter((u) => s ? s.name === u.mark.type.name : !0).filter((u) => Mo(u.mark.attrs, t, { strict: !1 })).reduce((u, f) => u + f.to - f.from, 0), d = a.filter((u) => s ? u.mark.type !== s && u.mark.type.excludes(s) : !0).reduce((u, f) => u + f.to - f.from, 0);
  return (l > 0 ? l + d : l) >= o;
}
function Hv(n, e, t = {}) {
  if (!e) return Ns(n, null, t) || ja(n, null, t);
  const i = zo(e, n.schema);
  return i === "node" ? Ns(n, e, t) : i === "mark" ? ja(n, e, t) : !1;
}
const Ak = (n, e) => {
  const { $from: t, $to: i, $anchor: r } = n.selection;
  if (e) {
    const s = Fo((a) => a.type.name === e)(n.selection);
    if (!s) return !1;
    const o = n.doc.resolve(s.pos + 1);
    return r.pos + 1 === o.end();
  }
  return !(i.parentOffset < i.parent.nodeSize - 2 || t.pos !== i.pos);
}, Dk = (n) => {
  const { $from: e, $to: t } = n.selection;
  return !(e.parentOffset > 0 || e.pos !== t.pos);
};
function Xc(n, e) {
  return Array.isArray(e) ? e.some((t) => (typeof t == "string" ? t : t.name) === n.name) : e;
}
function is(n, e) {
  const { nodeExtensions: t } = Hr(e), i = t.find((s) => s.name === n);
  if (!i) return !1;
  const r = Ge(ee(i, "group", { name: i.name, options: i.options, storage: i.storage }));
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
function Ik(n) {
  return n instanceof se;
}
function Jv(n) {
  if (n === null || typeof n != "object") return !1;
  const e = n;
  return !(typeof e.apply != "function" || typeof e.getMap != "function" || typeof e.invert != "function" || typeof e.map != "function" || typeof e.merge != "function" || typeof e.toJSON != "function");
}
function Gv(n) {
  if (n === null || typeof n != "object") return !1;
  const e = n;
  if (!Jv(e)) return !1;
  const t = e.toJSON();
  return !(t === null || typeof t != "object" || t.stepType !== "replace");
}
var af = class lf {
  constructor(e) {
    this.position = e;
  }
  static fromJSON(e) {
    return new lf(e.position);
  }
  toJSON() {
    return { position: this.position };
  }
};
function Yv(n, e) {
  const t = e.mapping.mapResult(n.position);
  return { position: new af(t.pos), mapResult: t };
}
function Xv(n) {
  return new af(n);
}
function Qv(n, e, t) {
  const { selection: i } = e;
  let r = null;
  if (qu(i) && (r = i.$cursor), r) {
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
const Zv = (n, e = {}) => ({ tr: t, state: i, dispatch: r }) => {
  const { selection: s } = t, { empty: o, ranges: a } = s, l = Oi(n, i.schema);
  if (r)
    if (o) {
      const d = Zu(i, l);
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
  return Qv(i, t, l);
}, $v = (n, e) => ({ tr: t }) => (t.setMeta(n, e), !0), eb = (n, e = {}) => ({ state: t, dispatch: i, chain: r }) => {
  const s = en(n, t.schema);
  let o;
  return t.selection.$anchor.sameParent(t.selection.$head) && (o = t.selection.$anchor.parent.attrs), s.isTextblock ? r().command(({ commands: a }) => oc(s, { ...o, ...e })(t) ? !0 : a.clearNodes()).command(({ state: a }) => oc(s, { ...o, ...e })(a, i)).run() : (console.warn('[tiptap warn]: Currently "setNode()" only supports text block nodes.'), !1);
}, tb = (n) => ({ tr: e, dispatch: t }) => {
  if (t) {
    const { doc: i } = e, r = dr(n, 0, i.content.size), s = se.create(i, r);
    e.setSelection(s);
  }
  return !0;
}, nb = (n, e) => ({ tr: t, state: i, dispatch: r }) => {
  const { selection: s } = i;
  let o, a;
  return typeof e == "number" ? (o = e, a = e) : e && "from" in e && "to" in e ? (o = e.from, a = e.to) : (o = s.from, a = s.to), r && t.doc.nodesBetween(o, a, (l, d) => {
    l.isText || t.setNodeMarkup(d, void 0, { ...l.attrs, dir: n });
  }), !0;
}, ib = (n) => ({ tr: e, dispatch: t }) => {
  if (t) {
    const { doc: i } = e, { from: r, to: s } = typeof n == "number" ? { from: n, to: n } : n, o = de.atStart(i).from, a = de.atEnd(i).to, l = dr(r, o, a), d = dr(s, o, a), u = de.create(i, l, d);
    e.setSelection(u);
  }
  return !0;
}, rb = (n) => ({ state: e, dispatch: t }) => {
  const i = en(n, e.schema);
  return Pp(i)(e, t);
};
function Qc(n, e) {
  const t = n.storedMarks || n.selection.$to.parentOffset && n.selection.$from.marks();
  if (t) {
    const i = t.filter((r) => e == null ? void 0 : e.includes(r.type.name));
    n.tr.ensureMarks(i);
  }
}
const sb = ({ keepMarks: n = !0 } = {}) => ({ tr: e, state: t, dispatch: i, editor: r }) => {
  const { selection: s, doc: o } = e, { $from: a, $to: l } = s, d = r.extensionManager.attributes, u = co(d, a.node().type.name, a.node().attrs);
  if (s instanceof se && s.node.isBlock)
    return !a.parentOffset || !Ei(o, a.pos) ? !1 : (i && (n && Qc(t, r.extensionManager.splittableMarks), e.split(a.pos).scrollIntoView()), !0);
  if (!a.parent.isBlock) return !1;
  const f = l.parentOffset === l.parent.content.size, h = a.depth === 0 ? void 0 : Yu(a.node(-1).contentMatchAt(a.indexAfter(-1)));
  let p = f && h ? [{ type: h, attrs: u }] : void 0;
  const m = s instanceof de && !s.empty ? Si.create({ doc: e.doc, selection: s }).tr.deleteSelection() : null, b = m ? m.doc : e.doc, k = m ? m.mapping.map(a.pos) : a.pos;
  let w = Ei(b, k, 1, p);
  if (!p && !w && Ei(b, k, 1, h ? [{ type: h }] : void 0) && (w = !0, p = h ? [{ type: h, attrs: u }] : void 0), i) {
    if (w) {
      const B = e.steps.length;
      if (s instanceof de && e.deleteSelection(), e.split(e.mapping.slice(B).map(a.pos), 1, p), h && !f && !a.parentOffset && a.parent.type !== h) {
        const L = e.mapping.slice(B).map(a.before()), j = e.doc.resolve(L);
        a.node(-1).canReplaceWith(j.index(), j.index() + 1, h) && e.setNodeMarkup(e.mapping.slice(B).map(a.before()), h);
      }
    }
    n && Qc(t, r.extensionManager.splittableMarks), e.scrollIntoView();
  }
  return w;
}, ob = (n, e = {}) => ({ tr: t, state: i, dispatch: r, editor: s }) => {
  const o = en(n, i.schema), { $from: a, $to: l } = i.selection, d = i.selection.node;
  if (d && d.isBlock || a.depth < 2 || !a.sameParent(l)) return !1;
  const u = a.node(-1);
  if (u.type !== o) return !1;
  const f = s.extensionManager.attributes;
  if (a.parent.content.size === 0 && a.node(-1).childCount === a.indexAfter(-1)) {
    if (a.depth === 2 || a.node(-3).type !== o || a.index(-2) !== a.node(-2).childCount - 1) return !1;
    if (r) {
      var h;
      let j = T.empty;
      const te = a.index(-1) ? 1 : a.index(-2) ? 2 : 3;
      for (let H = a.depth - te; H >= a.depth - 3; H -= 1) j = T.from(a.node(H).copy(j));
      const K = a.indexAfter(-1) < a.node(-2).childCount ? 1 : a.indexAfter(-2) < a.node(-3).childCount ? 2 : 3, F = { ...co(f, a.node().type.name, a.node().attrs), ...e }, z = ((h = o.contentMatch.defaultType) === null || h === void 0 ? void 0 : h.createAndFill(F)) || void 0;
      j = j.append(T.from(o.createAndFill(null, z) || void 0));
      const V = a.before(a.depth - (te - 1));
      t.replace(V, a.after(-K), new J(j, 4 - te, 0));
      let oe = -1;
      t.doc.nodesBetween(V, t.doc.content.size, (H, re) => {
        if (oe > -1) return !1;
        H.isTextblock && H.content.size === 0 && (oe = re + 1);
      }), oe > -1 && t.setSelection(de.near(t.doc.resolve(oe))), t.scrollIntoView();
    }
    return !0;
  }
  const p = l.pos === a.end() ? u.contentMatchAt(0).defaultType : null, m = { ...co(f, u.type.name, u.attrs), ...e }, b = { ...co(f, a.node().type.name, a.node().attrs), ...e }, k = a.parentOffset === 0 && a.index(-1) === 0, w = a.before(-1);
  t.delete(a.pos, l.pos);
  const B = k ? u.attrs : m, L = p ? [{ type: o, attrs: B }, { type: p, attrs: b }] : [{ type: o, attrs: B }];
  if (!Ei(t.doc, a.pos, 2)) return !1;
  if (r) {
    const { selection: j, storedMarks: te } = i, { splittableMarks: K } = s.extensionManager, F = te || j.$to.parentOffset && j.$from.marks();
    if (t.split(a.pos, 2, L).scrollIntoView(), k && t.setNodeMarkup(w, void 0, m), !F || !r) return !0;
    const z = F.filter((V) => K.includes(V.type.name));
    t.ensureMarks(z);
  }
  return !0;
};
function cf(n, e, t) {
  if (!n.validContent(e)) return null;
  try {
    return n.create(t, e);
  } catch {
    return null;
  }
}
function hl(n, e) {
  if (n.pendingContent.length === 0) return !0;
  const t = cf(e, T.from(n.pendingContent));
  return t ? (n.items.push(t), n.pendingContent = [], !0) : !1;
}
function ab(n, e, t) {
  return t.validContent(T.from([...e.pendingContent, n])) ? (e.pendingContent.push(n), !0) : !hl(e, t) || !t.validContent(T.from(n)) ? !1 : (e.pendingContent.push(n), !0);
}
function lb(n, e, t, i) {
  const r = i(n, t);
  if (!r) return !1;
  const s = cf(t.listType, T.from(r), n.attrs);
  return s ? t.itemType.validContent(T.from([...e.pendingContent, s])) ? (e.pendingContent.push(s), !0) : hl(e, t.itemType) ? (e.items.push(...r), !0) : !1 : !1;
}
function cb(n, e, t) {
  const i = { items: [], pendingContent: [] };
  for (let r = 0; r < n.childCount; r += 1) {
    const s = n.child(r);
    if (!(e.isListNode(s) ? lb(s, i, e, t) : ab(s, i, e.itemType))) return null;
  }
  return hl(i, e.itemType) ? i.items : null;
}
function df(n, e) {
  const t = [];
  for (let i = 0; i < n.childCount; i += 1) {
    const r = cb(n.child(i), e, df);
    if (!r) return null;
    t.push(...r);
  }
  return t;
}
function Zc(n, e) {
  let t = null;
  return n.descendants((i, r) => i !== e ? !0 : (t = r, !1)), t;
}
function $c(n) {
  return !n || n === "1" ? null : n;
}
function uf(n, e) {
  return $c(n) === $c(e);
}
const eo = (n, e) => {
  const t = Fo((s) => s.type === e)(n.selection);
  if (!t) return !0;
  const i = n.doc.resolve(Math.max(0, t.pos - 1)).before(t.depth);
  if (i === void 0) return !0;
  const r = n.doc.nodeAt(i);
  return !(t.node.type === (r == null ? void 0 : r.type) && Xi(n.doc, t.pos)) || !uf(t.node.attrs.type, r == null ? void 0 : r.attrs.type) || n.join(t.pos), !0;
}, to = (n, e) => {
  const t = Fo((s) => s.type === e)(n.selection);
  if (!t) return !0;
  const i = n.doc.resolve(t.start).after(t.depth);
  if (i === void 0) return !0;
  const r = n.doc.nodeAt(i);
  return !(t.node.type === (r == null ? void 0 : r.type) && Xi(n.doc, i)) || !uf(t.node.attrs.type, r == null ? void 0 : r.attrs.type) || n.join(i), !0;
};
function db(n) {
  const e = n.doc, t = e.firstChild;
  if (!t) return null;
  const i = e.resolve(1), r = e.resolve(t.nodeSize - 1);
  return de.between(i, r);
}
const ub = (n, e, t, i = {}) => ({ editor: r, tr: s, state: o, dispatch: a, chain: l, commands: d, can: u }) => {
  const { extensions: f, splittableMarks: h } = r.extensionManager, p = en(n, o.schema), m = en(e, o.schema), { selection: b, storedMarks: k } = o, { $from: w, $to: B } = b, L = w.blockRange(B), j = k || b.$to.parentOffset && b.$from.marks();
  if (!L) return !1;
  const te = Fo((Ae) => is(Ae.type.name, f))(b), K = b.from === 0 && b.to === o.doc.content.size, F = o.doc.content.content, z = F.length === 1 ? F[0] : null, V = K && z && is(z.type.name, f) ? { node: z, pos: 0 } : null, oe = te ?? V, H = !!te && L.depth >= 1 && L.depth - te.depth <= 1, re = !!V;
  if ((H || re) && oe) {
    if (oe.node.type === p)
      return K && re ? l().command(({ tr: Ae, dispatch: ae }) => {
        const Le = db(Ae);
        return Le ? (Ae.setSelection(Le), ae && ae(Ae), !0) : !1;
      }).liftListItem(m).run() : d.liftListItem(m);
    if (is(oe.node.type.name, f) && p.validContent(oe.node.content)) return l().command(() => (s.setNodeMarkup(oe.pos, p), !0)).command(() => eo(s, p)).command(() => to(s, p)).run();
    if (is(oe.node.type.name, f)) {
      var De;
      const Ae = (De = oe.node.firstChild) === null || De === void 0 ? void 0 : De.type;
      if (Ae && Ae !== m) {
        const ae = df(oe.node, { listType: p, itemType: m, isListNode: (Y) => is(Y.type.name, f) }), Le = ae ? T.from(ae) : null;
        return !Le || !p.validContent(Le) ? !1 : l().command(() => {
          const { $anchor: Y, $head: we } = s.selection, Qe = Y.parent, yt = we.parent, Kt = Y.parentOffset, Ht = we.parentOffset;
          let ke;
          try {
            ke = p.create(i, Le);
          } catch {
            return !1;
          }
          if (s.replaceWith(oe.pos, oe.pos + oe.node.nodeSize, ke), Qe.inlineContent && yt.inlineContent) {
            const Re = Zc(ke, Qe), Ct = Zc(ke, yt);
            if (Re !== null && Ct !== null) {
              const Mt = oe.pos + Re + 2 + Kt, fe = oe.pos + Ct + 2 + Ht;
              s.setSelection(de.create(s.doc, Mt, fe));
            }
          }
          return !0;
        }).command(() => eo(s, p)).command(() => to(s, p)).run();
      }
    }
  }
  return !t || !j || !a ? l().command(() => u().wrapInList(p, i) ? !0 : d.clearNodes()).wrapInList(p, i).command(() => eo(s, p)).command(() => to(s, p)).run() : l().command(() => {
    const Ae = u().wrapInList(p, i), ae = j.filter((Le) => h.includes(Le.type.name));
    return s.ensureMarks(ae), Ae ? !0 : d.clearNodes();
  }).wrapInList(p, i).command(() => eo(s, p)).command(() => to(s, p)).run();
}, fb = (n, e = {}, t = {}) => ({ state: i, commands: r }) => {
  const { extendEmptyMarkRange: s = !1 } = t, o = Oi(n, i.schema);
  return ja(i, o, e) ? r.unsetMark(o, { extendEmptyMarkRange: s }) : r.setMark(o, e);
}, hb = (n, e, t = {}) => ({ state: i, commands: r }) => {
  const s = en(n, i.schema), o = en(e, i.schema), a = Ns(i, s, t);
  let l;
  return i.selection.$anchor.sameParent(i.selection.$head) && (l = i.selection.$anchor.parent.attrs), a ? r.setNode(o, l) : r.setNode(s, { ...l, ...t });
}, pb = (n, e = {}) => ({ state: t, commands: i }) => {
  const r = en(n, t.schema);
  return Ns(t, r, e) ? i.lift(r) : i.wrapIn(r, e);
}, mb = () => ({ state: n, dispatch: e }) => {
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
}, gb = (n = {}) => ({ tr: e, dispatch: t, editor: i }) => {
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
}, vb = (n, e = {}) => ({ tr: t, state: i, dispatch: r }) => {
  const { extendEmptyMarkRange: s = !1 } = e, { selection: o } = t, a = Oi(n, i.schema), { $from: l, empty: d, ranges: u } = o;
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
}, bb = (n) => ({ tr: e, state: t, dispatch: i }) => {
  const { selection: r } = t;
  let s, o;
  return typeof n == "number" ? (s = n, o = n) : n && "from" in n && "to" in n ? (s = n.from, o = n.to) : (s = r.from, o = r.to), i && e.doc.nodesBetween(s, o, (a, l) => {
    if (a.isText) return;
    const d = { ...a.attrs };
    delete d.dir, e.setNodeMarkup(l, void 0, d);
  }), !0;
}, yb = (n, e = {}) => ({ tr: t, state: i, dispatch: r }) => {
  let s = null, o = null;
  const a = zo(typeof n == "string" ? n : n.name, i.schema);
  if (!a) return !1;
  a === "node" && (s = en(n, i.schema)), a === "mark" && (o = Oi(n, i.schema));
  let l = !1;
  return t.selection.ranges.forEach((d) => {
    const u = d.$from.pos, f = d.$to.pos;
    let h, p, m, b;
    t.selection.empty ? i.doc.nodesBetween(u, f, (k, w) => {
      s && s === k.type && (l = !0, m = Math.max(w, u), b = Math.min(w + k.nodeSize, f), h = w, p = k);
    }) : i.doc.nodesBetween(u, f, (k, w) => {
      w < u && s && s === k.type && (l = !0, m = Math.max(w, u), b = Math.min(w + k.nodeSize, f), h = w, p = k), w >= u && w <= f && (s && s === k.type && (l = !0, r && t.setNodeMarkup(w, void 0, { ...k.attrs, ...e })), o && k.marks.length && k.marks.forEach((B) => {
        if (o === B.type && (l = !0, r)) {
          const L = Math.max(w, u), j = Math.min(w + k.nodeSize, f);
          t.addMark(L, j, o.create({ ...B.attrs, ...e }));
        }
      }));
    }), p && (h !== void 0 && r && t.setNodeMarkup(h, void 0, { ...p.attrs, ...e }), o && p.marks.length && p.marks.forEach((k) => {
      o === k.type && r && t.addMark(m, b, o.create({ ...k.attrs, ...e }));
    }));
  }), l;
}, Pr = new ni("__tiptap_decorations__"), kb = (n) => ({ tr: e, dispatch: t }) => (t && e.setMeta(Pr, { type: "force", name: n }), !0), wb = (n, e = {}) => ({ state: t, dispatch: i }) => {
  const r = en(n, t.schema);
  return Tp(r, e)(t, i);
}, xb = (n, e = {}) => ({ state: t, dispatch: i }) => {
  const r = en(n, t.schema);
  return _p(r, e)(t, i);
};
var Sb = mp({ blur: () => Fg, clearContent: () => Lg, clearNodes: () => Vg, command: () => jg, createParagraphNear: () => Wg, cut: () => Ug, deleteCurrentNode: () => qg, deleteNode: () => Kg, deleteRange: () => Hg, deleteSelection: () => Yg, enter: () => Xg, exitCode: () => Qg, extendMarkRange: () => Zg, first: () => $g, focus: () => tv, forEach: () => nv, insertContent: () => iv, insertContentAt: () => rv, insertDefaultBlock: () => sv, joinBackward: () => lv, joinDown: () => av, joinForward: () => cv, joinItemBackward: () => dv, joinItemForward: () => uv, joinTextblockBackward: () => fv, joinTextblockForward: () => hv, joinUp: () => ov, keyboardShortcut: () => mv, lift: () => gv, liftEmptyBlock: () => vv, liftListItem: () => bv, newlineInCode: () => yv, resetAttributes: () => kv, scrollIntoView: () => wv, selectAll: () => xv, selectNodeBackward: () => Sv, selectNodeForward: () => Cv, selectParentNode: () => Mv, selectTextblockEnd: () => Ev, selectTextblockStart: () => Nv, setContent: () => Tv, setMark: () => Zv, setMeta: () => $v, setNode: () => eb, setNodeSelection: () => tb, setTextDirection: () => nb, setTextSelection: () => ib, sinkListItem: () => rb, splitBlock: () => sb, splitListItem: () => ob, toggleList: () => ub, toggleMark: () => fb, toggleNode: () => hb, toggleWrap: () => pb, undoInputRule: () => mb, unsetAllMarks: () => gb, unsetMark: () => vb, unsetTextDirection: () => bb, updateAttributes: () => yb, updateDecorations: () => kb, wrapIn: () => wb, wrapInList: () => xb });
const Br = /* @__PURE__ */ new WeakMap();
function Cb(n, e) {
  var t;
  Br.set(n, ((t = Br.get(n)) !== null && t !== void 0 ? t : 0) + 1);
  try {
    return e();
  } finally {
    var i;
    const r = ((i = Br.get(n)) !== null && i !== void 0 ? i : 1) - 1;
    r > 0 ? Br.set(n, r) : Br.delete(n);
  }
}
function Mb(n) {
  return Br.has(n);
}
var Eb = class {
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
const ff = typeof process < "u" && process.env.NODE_ENV !== "production";
function Nb(n) {
  return n.kind === "widget";
}
function hf(n, e) {
  const t = [], i = /* @__PURE__ */ new Set();
  for (const r of n)
    r.kind === "widget" && Nb(r) && i.add(r.key), t.push(r.toPMDecoration(e));
  return { decorations: t, widgetKeys: i };
}
function Tb(n, e, t) {
  const { decorations: i, widgetKeys: r } = hf(e, t);
  return { set: bt.create(n, i), widgetKeys: r };
}
function pf({ position: n, from: e, to: t, docSize: i }) {
  return n < e ? !1 : n < t ? !0 : n === t && t === i;
}
function _b({ decorations: n, from: e, to: t, docSize: i, extensionName: r, warnedExtensions: s }) {
  return n.filter((o) => pf({ position: o.anchor, from: e, to: t, docSize: i }) ? !0 : (o.anchor === t || s.has(r) || (s.add(r), console.warn(`[tiptap warn]: Extension "${r}" returned a decoration outside the requested range [${e}, ${t}). It was ignored.`)), !1));
}
function mf(n) {
  var e;
  const t = (e = n.spec) === null || e === void 0 ? void 0 : e.key;
  return typeof t == "string" ? t : void 0;
}
function Ob(n) {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map();
  for (const o of n.find()) {
    var i, r, s;
    const a = mf(o);
    if (!a) continue;
    const l = (i = o.spec.extensionName) !== null && i !== void 0 ? i : "unknown", d = (r = e.get(a)) !== null && r !== void 0 ? r : /* @__PURE__ */ new Set();
    d.add(l), e.set(a, d), t.set(a, ((s = t.get(a)) !== null && s !== void 0 ? s : 0) + 1);
  }
  return Array.from(e, ([o, a]) => ({ key: o, extensions: a })).filter(({ key: o }) => {
    var a;
    return ((a = t.get(o)) !== null && a !== void 0 ? a : 0) > 1;
  });
}
function gf(n) {
  return n.jsonID === "attr";
}
function Ab(n) {
  let e = !1;
  if (n.getMap().forEach(() => {
    e = !0;
  }), e || gf(n)) return !0;
  const t = n;
  return typeof t.from == "number" && typeof t.to == "number";
}
function Db(n, e) {
  let t = null, i = 0, r = 0;
  for (let s = 0; s < n.childCount && !(r > e.to); s += 1) {
    const o = r + n.child(s).nodeSize;
    o >= e.from && (t === null && (t = r), i = o), r = o;
  }
  return t === null ? null : { from: t, to: i };
}
function Ib(n, e) {
  if (n.steps.some((s) => !Ab(s))) return { type: "full" };
  const t = sf(n).map(({ newRange: s }) => s);
  n.steps.forEach((s, o) => {
    if (!gf(s)) return;
    const a = n.mapping.slice(o);
    t.push({ from: a.map(s.pos, -1), to: a.map(s.pos + 1) });
  });
  const i = [];
  for (const s of t) {
    const o = Db(e, s);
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
function vf(n, e, t, i) {
  return n.map(e, t, { onRemove: (r) => {
    const s = r == null ? void 0 : r.key;
    typeof s == "string" && i.delete(s);
  } });
}
function Rb(n, e, t) {
  var i, r;
  const s = (i = e.decorationSetsByExtension[n]) !== null && i !== void 0 ? i : bt.empty, o = new Set((r = e.widgetKeysByExtension[n]) !== null && r !== void 0 ? r : []);
  return { set: vf(s, t.mapping, t.doc, o), widgetKeys: o };
}
function ed(n, e) {
  const t = Object.values(e).flatMap((i) => i.find());
  return bt.create(n, t);
}
function td(n) {
  const e = /* @__PURE__ */ new Set();
  for (const t of Object.values(n)) for (const i of t) e.add(i);
  return e;
}
function Pb(n, e) {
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
function Bb(n, e, t) {
  return t ? !0 : n.update === "manual" ? !1 : n.shouldUpdate ? n.shouldUpdate(e) : e.tr.docChanged;
}
const zb = /* @__PURE__ */ new Set();
var Fb = class {
  constructor(n) {
    this.warnedWidgetKeys = /* @__PURE__ */ new Set(), this.warnedOutOfRangeExtensions = /* @__PURE__ */ new Set(), this.handleBeforeTransaction = ({ nextState: e }) => {
      const t = Pr.getState(e);
      t && this.warnDuplicateWidgetKeys(t);
    }, this.editor = n.editor, this.entries = this.resolveEntries(n.entries), this.entries.forEach(({ name: e, spec: t }) => Pb(e, t)), this.plugin = this.entries.length > 0 ? this.createPlugin() : null, this.editor.on("beforeTransaction", this.handleBeforeTransaction);
  }
  destroy() {
    this.editor.off("beforeTransaction", this.handleBeforeTransaction);
  }
  liveWidgetKeys() {
    var n, e;
    return (n = (e = Pr.getState(this.editor.state)) === null || e === void 0 ? void 0 : e.widgetKeys) !== null && n !== void 0 ? n : zb;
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
    return new Pn({ key: Pr, state: { init: (t, i) => {
      const r = {}, s = {};
      for (const { name: a, spec: l } of e) {
        const { set: d, widgetKeys: u } = this.buildFullSet(a, l, i);
        r[a] = d, s[a] = u;
      }
      const o = { decorationSetsByExtension: r, widgetKeysByExtension: s, mergedDecorationSet: this.buildMergedSet(i.doc, r), widgetKeys: td(s) };
      return this.warnDuplicateWidgetKeys(o), o;
    }, apply: (t, i, r, s) => {
      const o = t.getMeta(Pr), a = (o == null ? void 0 : o.type) === "force" && !o.name, l = (o == null ? void 0 : o.type) === "force" ? o.name : void 0, d = {}, u = {}, f = /* @__PURE__ */ new Set();
      return Cb(n, () => {
        for (const { name: h, spec: p } of e) {
          const m = a || l === h;
          if (Bb(p, { editor: n, tr: t, oldState: r, newState: s }, m))
            if (p.update === "changedRanges" && t.docChanged && !m) {
              const b = this.applyChangedRangesRecompute(h, p, i, t, s);
              d[h] = b.set, u[h] = b.widgetKeys, f.add(h);
            } else {
              const { set: b, widgetKeys: k } = this.buildFullSet(h, p, s);
              d[h] = b, u[h] = k, f.add(h);
            }
          else {
            const b = Rb(h, i, t);
            d[h] = b.set, u[h] = b.widgetKeys;
          }
        }
      }), f.size === 0 && !t.docChanged ? i : { decorationSetsByExtension: d, widgetKeysByExtension: u, mergedDecorationSet: this.mergeAfterApply({ entries: e, previous: i, tr: t, decorationSetsByExtension: d, recomputedNames: f }), widgetKeys: td(u) };
    } }, props: { decorations(t) {
      var i, r;
      return (i = (r = Pr.getState(t)) === null || r === void 0 ? void 0 : r.mergedDecorationSet) !== null && i !== void 0 ? i : bt.empty;
    } } });
  }
  applyChangedRangesRecompute(n, e, t, i, r) {
    const s = Ib(i, r.doc);
    return s.type === "full" ? this.buildFullSet(n, e, r) : this.rebuildRanges(n, e, t, i, r, s.ranges);
  }
  rebuildRanges(n, e, t, i, r, s) {
    var o, a;
    const l = (o = t.decorationSetsByExtension[n]) !== null && o !== void 0 ? o : bt.empty, d = new Set((a = t.widgetKeysByExtension[n]) !== null && a !== void 0 ? a : []);
    let u = vf(l, i.mapping, i.doc, d);
    const f = r.doc.content.size;
    for (const { from: h, to: p } of s) {
      const m = u.find(h, p).filter((w) => pf({ position: w.from, from: h, to: p, docSize: f }));
      for (const w of m) {
        const B = mf(w);
        B && d.delete(B);
      }
      u = u.remove(m);
      const { decorations: b, widgetKeys: k } = hf(_b({ decorations: this.runCreate(n, "createInRange", () => e.createInRange({ editor: this.editor, state: r, view: this.mountedView, from: h, to: p })), from: h, to: p, docSize: f, extensionName: n, warnedExtensions: this.warnedOutOfRangeExtensions }), n);
      u = u.add(r.doc, b);
      for (const w of k) d.add(w);
    }
    return { set: u, widgetKeys: d };
  }
  buildFullSet(n, e, t) {
    const i = this.runCreate(n, "create", () => e.create({ editor: this.editor, state: t, view: this.mountedView }));
    return Tb(t.doc, i, n);
  }
  runCreate(n, e, t) {
    try {
      return t();
    } catch (i) {
      return console.error(`[tiptap error]: Extension "${n}" threw in \`addDecorations().${e}()\`. Its decorations were dropped for this update.`, i), [];
    }
  }
  warnDuplicateWidgetKeys(n) {
    if (!ff) return;
    if (n.widgetKeys.size === 0) {
      this.warnedWidgetKeys.clear();
      return;
    }
    const e = Ob(n.mergedDecorationSet), t = new Set(e.map(({ key: i }) => i));
    for (const { key: i, extensions: r } of e) {
      if (this.warnedWidgetKeys.has(i)) continue;
      const s = Array.from(r).map((o) => `"${o}"`).join(", ");
      console.warn(`[tiptap warn]: Duplicate widget decoration key "${i}" in extension${r.size === 1 ? "" : "s"} ${s}. Widget decoration keys must be globally unique, otherwise ProseMirror misplaces the widget DOM. Use a stable, unique key (e.g. \`comment-\${id}\`).`);
    }
    this.warnedWidgetKeys = t;
  }
  buildMergedSet(n, e) {
    const t = Object.keys(e);
    return t.length === 1 ? e[t[0]] : ed(n, e);
  }
  mergeAfterApply({ entries: n, previous: e, tr: t, decorationSetsByExtension: i, recomputedNames: r }) {
    return n.length === 1 ? i[n[0].name] : r.size === 0 ? e.mergedDecorationSet.map(t.mapping, t.doc) : ed(t.doc, i);
  }
};
function Rk(n, e) {
  const { selection: t } = n, { $from: i } = t;
  if (t instanceof se) {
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
function Lb(n, e, t) {
  const i = document.querySelector("style[data-tiptap-style]");
  if (i !== null) return i;
  const r = document.createElement("style");
  return e && r.setAttribute("nonce", e), r.setAttribute("data-tiptap-style", ""), r.innerHTML = n, document.getElementsByTagName("head")[0].appendChild(r), r;
}
function Vb(n) {
  return typeof n == "number";
}
function jb(n) {
  return Object.prototype.toString.call(n).slice(8, -1);
}
function no(n) {
  return jb(n) !== "Object" ? !1 : n.constructor === Object && Object.getPrototypeOf(n) === Object.prototype;
}
function Pk(n) {
  return typeof n == "string" && n.trim().length > 0 && !/[;{}]/.test(n);
}
function Wb(n, e) {
  return n.replace(/^[ \t]*/, (t) => {
    let r = 0;
    for (const s of t) r += s === "	" ? 4 - r % 4 : 1;
    return " ".repeat(Math.max(0, r - e));
  });
}
function Ub(n, e) {
  const t = `text
${n}
`, i = e(t)[0];
  return ((i == null ? void 0 : i.type) === "paragraph" || (i == null ? void 0 : i.type) === "text") && i.raw === t;
}
function qb(n, e, t) {
  var i;
  const r = e.split(`
`), s = (i = t.isParagraphContinuation) !== null && i !== void 0 ? i : ((a) => Ub(a, t.blockTokens));
  let o = 0;
  for (const a of r) {
    if (!a.trim() || !s(a)) break;
    o += 1;
  }
  return { mainContent: [n, ...r.slice(0, o).map((a) => a.trimStart())].join(`
`), nestedContent: r.slice(o).join(`
`) };
}
function Bk(n, e, t) {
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
      const L = i[o];
      if (L.trim() === "") {
        var d;
        const j = i.slice(o + 1).findIndex((te) => te.trim() !== "");
        if (j === -1) break;
        if ((((d = i[o + 1 + j].match(/^(\s*)/)) === null || d === void 0 || (d = d[1]) === null || d === void 0 ? void 0 : d.length) || 0) > p) {
          b.push(L), s = `${s}${L}
`, o += 1;
          continue;
        } else break;
      }
      if ((((l = L.match(/^(\s*)/)) === null || l === void 0 || (l = l[1]) === null || l === void 0 ? void 0 : l.length) || 0) > p)
        b.push(L), s = `${s}${L}
`, o += 1;
      else break;
    }
    let k;
    const w = b.slice(1);
    if (w.length > 0) {
      const L = qb(m, w.map((te) => Wb(te, p + a)).join(`
`), t);
      h.mainContent = L.mainContent;
      const j = L.nestedContent;
      j.trim() && (e.customNestedParser ? k = e.customNestedParser(j) : k = t.blockTokens(j));
    }
    const B = e.createToken(h, k);
    r.push(B);
  }
  if (r.length !== 0)
    return { items: r, raw: s.slice(0, n.length) };
}
const nd = 4;
function id(n) {
  let e = 0;
  for (const t of n) e = t === "	" ? e + nd - e % nd : e + 1;
  return e;
}
function zk(n, e, t, i, r) {
  if (!n || !Array.isArray(n.content)) return "";
  const s = typeof t == "function" ? t(i) : t, [o, ...a] = n.content, l = e.renderChildren([o]);
  let d = `${s}${r != null && r.indentMainContent ? l.split(`
`).map((u, f) => f === 0 ? u : e.indent(u)).join(`
`) : l}`;
  return a && a.length > 0 && a.forEach((u, f) => {
    var h, p;
    const m = (h = (p = e.renderChild) === null || p === void 0 ? void 0 : p.call(e, u, f + 1)) !== null && h !== void 0 ? h : e.renderChildren([u]);
    if (m != null) {
      const b = (w) => {
        if (!(r != null && r.alignNestedToPrefix)) return e.indent(w);
        const B = e.indent(""), L = id(s);
        return (id(B) >= L ? B : " ".repeat(L)) + w;
      }, k = m.split(`
`).map((w) => b(w || "")).join(`
`);
      d += u.type === "paragraph" ? `

${k}` : `
${k}`;
    }
  }), d;
}
function bf(n, e) {
  const t = { ...n };
  return no(n) && no(e) && Object.keys(e).forEach((i) => {
    no(e[i]) && no(n[i]) ? t[i] = bf(n[i], e[i]) : t[i] = e[i];
  }), t;
}
function Kb(n, e, t = {}) {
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
var Lo = class {
  constructor(n) {
    var e;
    this.find = n.find, this.handler = n.handler, this.undoable = (e = n.undoable) !== null && e !== void 0 ? e : !0;
  }
};
const Hb = (n, e) => {
  if (al(e)) return e.exec(n);
  const t = e(n);
  if (!t) return null;
  const i = [t.text];
  return i.index = t.index, i.input = n, i.data = t.data, t.replaceWith && (t.text.includes(t.replaceWith) || console.warn('[tiptap warn]: "inputRuleMatch.replaceWith" must be part of "inputRuleMatch.text".'), i.push(t.replaceWith)), i;
};
function Jb(n) {
  const { editor: e, from: t, to: i, text: r, insertText: s } = n;
  if (!s) return { inputTransaction: null, tr: e.view.state.tr };
  const o = e.view.state.tr.insertText(r, t, i);
  return { inputTransaction: o, tr: Si.create({ doc: o.doc, selection: o.selection, storedMarks: o.storedMarks }).tr };
}
function Gb(n) {
  const { editor: e, from: t, to: i, text: r, rule: s, match: o, plugin: a, insertText: l } = n, { view: d } = e, { inputTransaction: u, tr: f } = Jb({ editor: e, from: t, to: i, text: r, insertText: l }), h = u ? t + r.length : i, p = Bo({ state: d.state, transaction: f }), m = { from: t - (o[0].length - r.length), to: h }, { commands: b, chain: k, can: w } = new Lr({ editor: e, state: p });
  return s.handler({ state: p, range: m, match: o, commands: b, chain: k, can: w }) === null || !f.steps.length ? !1 : (u && (d.dispatch(u), !d.state.doc.eq(u.doc)) || (Zi(f), f.setMeta("inputRule", !0), s.undoable && f.setMeta(a, { transform: f, from: t, to: h, text: r }), d.dispatch(f)), !0);
}
function Yb(n, e, t) {
  const i = e[0].length - t.length;
  if (i <= 0) return !0;
  const r = n.parentOffset - i;
  return r >= 0 && n.parent.textBetween(r, n.parentOffset) === e[0].slice(0, i);
}
function io(n) {
  var e;
  const { editor: t, from: i, to: r, text: s, rules: o, plugin: a, insertText: l } = n, { view: d } = t;
  if (d.composing) return !1;
  const u = d.state.doc.resolve(i);
  if (u.parent.type.spec.code || !((e = u.nodeBefore || u.nodeAfter) === null || e === void 0) && e.marks.find((h) => h.type.spec.code)) return !1;
  const f = Kv(u) + s;
  for (const h of o) {
    const p = Hb(f, h.find);
    if (!(!p || !Yb(u, p, s)) && Gb({ editor: t, from: i, to: r, text: s, rule: h, match: p, plugin: a, insertText: l }))
      return !0;
  }
  return !1;
}
function Xb(n) {
  const { editor: e, rules: t } = n, i = new Pn({ state: { init() {
    return null;
  }, apply(r, s, o) {
    const a = r.getMeta(i);
    if (a) return a;
    const l = r.getMeta("applyInputRules");
    return l && setTimeout(() => {
      let { text: d } = l;
      typeof d == "string" ? d = d : d = dl(T.from(d), o.schema);
      const { from: u } = l, f = u + d.length;
      io({ editor: e, from: u, to: f, text: d, rules: t, plugin: i });
    }), r.selectionSet || r.docChanged ? null : s;
  } }, props: { handleTextInput(r, s, o, a) {
    return io({ editor: e, from: s, to: o, text: a, rules: t, plugin: i, insertText: !0 });
  }, handleDOMEvents: { compositionend: (r) => (setTimeout(() => {
    const { $cursor: s } = r.state.selection;
    s && io({ editor: e, from: s.pos, to: s.pos, text: "", rules: t, plugin: i });
  }), !1) }, handleKeyDown(r, s) {
    if (s.key !== "Enter") return !1;
    const { $cursor: o } = r.state.selection;
    return o ? io({ editor: e, from: o.pos, to: o.pos, text: `
`, rules: t, plugin: i }) : !1;
  } }, isInputRules: !0 });
  return i;
}
var pl = class {
  constructor(n = {}) {
    this.type = "extendable", this.parent = null, this.child = null, this.name = "", this.config = { name: this.name }, this.config = { ...this.config, ...n }, this.name = this.config.name;
  }
  get options() {
    return { ...Ge(ee(this, "addOptions", { name: this.name })) };
  }
  get storage() {
    return { ...Ge(ee(this, "addStorage", { name: this.name, options: this.options })) };
  }
  configure(n = {}) {
    const e = this.extend({ ...this.config, addOptions: () => bf(this.options, n) });
    return e.name = this.name, e.parent = this.parent, this.child = null, e;
  }
  extend(n = {}) {
    const e = new this.constructor({ ...this.config, ...n });
    return e.parent = this, this.child = e, e.name = "name" in n ? n.name : e.parent.name, e;
  }
}, Qb = class yf extends pl {
  constructor(...e) {
    super(...e), this.type = "mark";
  }
  static create(e = {}) {
    const t = typeof e == "function" ? e() : e;
    return new yf(t);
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
}, Zb = class {
  constructor(n) {
    this.find = n.find, this.handler = n.handler;
  }
};
const $b = (n, e, t) => {
  if (al(e)) return [...n.matchAll(e)];
  const i = e(n, t);
  return i ? i.map((r) => {
    const s = [r.text];
    return s.index = r.index, s.input = n, s.data = r.data, r.replaceWith && (r.text.includes(r.replaceWith) || console.warn('[tiptap warn]: "pasteRuleMatch.replaceWith" must be part of "pasteRuleMatch.text".'), s.push(r.replaceWith)), s;
  }) : [];
};
function ey(n) {
  const { editor: e, state: t, from: i, to: r, rule: s, pasteEvent: o, dropEvent: a } = n, { commands: l, chain: d, can: u } = new Lr({ editor: e, state: t }), f = [];
  return t.doc.nodesBetween(i, r, (h, p) => {
    var m, b, k, w;
    if (!((m = h.type) === null || m === void 0 || (m = m.spec) === null || m === void 0) && m.code || !(h.isText || h.isTextblock || h.isInline)) return;
    const B = (b = (k = (w = h.content) === null || w === void 0 ? void 0 : w.size) !== null && k !== void 0 ? k : h.nodeSize) !== null && b !== void 0 ? b : 0, L = Math.max(i, p), j = Math.min(r, p + B);
    if (L >= j) return;
    const te = h.isText ? h.text || "" : h.textBetween(L - p, j - p, void 0, "￼");
    $b(te, s.find, o).forEach((K) => {
      if (K.index === void 0) return;
      const F = L + K.index + 1, z = F + K[0].length, V = { from: t.tr.mapping.map(F), to: t.tr.mapping.map(z) }, oe = s.handler({ state: t, range: V, match: K, commands: l, chain: d, can: u, pasteEvent: o, dropEvent: a });
      f.push(oe);
    });
  }), f.every((h) => h !== null);
}
let Ar = null;
const ty = (n) => {
  var e;
  const t = new ClipboardEvent("paste", { clipboardData: new DataTransfer() });
  return (e = t.clipboardData) === null || e === void 0 || e.setData("text/html", n), t;
};
function ny(n) {
  const { editor: e, rules: t } = n;
  let i = null, r = !1, s = !1, o = typeof ClipboardEvent < "u" ? new ClipboardEvent("paste") : null, a;
  try {
    a = typeof DragEvent < "u" ? new DragEvent("drop") : null;
  } catch {
    a = null;
  }
  const l = ({ state: d, from: u, to: f, rule: h, pasteEvt: p }) => {
    const m = d.tr, b = Bo({ state: d, transaction: m });
    if (!(!ey({ editor: e, state: b, from: Math.max(u - 1, 0), to: f.b - 1, rule: h, pasteEvent: p, dropEvent: a }) || !m.steps.length)) {
      try {
        a = typeof DragEvent < "u" ? new DragEvent("drop") : null;
      } catch {
        a = null;
      }
      return o = typeof ClipboardEvent < "u" ? new ClipboardEvent("paste") : null, m;
    }
  };
  return e.on("destroy", () => {
    Ar === e && (Ar = null);
  }), t.map((d) => new Pn({ view(u) {
    const f = (p) => {
      var m;
      i = !((m = u.dom.parentElement) === null || m === void 0) && m.contains(p.target) ? u.dom.parentElement : null, i && (Ar = e);
    }, h = () => {
      Ar && (Ar = null);
    };
    return window.addEventListener("dragstart", f), window.addEventListener("dragend", h), { destroy() {
      window.removeEventListener("dragstart", f), window.removeEventListener("dragend", h);
    } };
  }, props: { handleDOMEvents: { drop: (u, f) => {
    if (s = i === u.dom.parentElement, a = f, !s) {
      const h = Ar;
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
    const p = u[0], m = p.getMeta("uiEvent") === "paste" && !r, b = p.getMeta("uiEvent") === "drop" && !s, k = p.getMeta("applyPasteRules"), w = !!k;
    if (!m && !b && !w) return;
    if (w) {
      let { text: j } = k;
      typeof j == "string" ? j = j : j = dl(T.from(j), h.schema);
      const { from: te } = k, K = te + j.length, F = ty(j);
      return l({ rule: d, state: h, from: te, to: { b: K }, pasteEvt: F });
    }
    const B = f.doc.content.findDiffStart(h.doc.content), L = f.doc.content.findDiffEnd(h.doc.content);
    if (!(!Vb(B) || !L || B === L.b))
      return l({ rule: d, state: h, from: B, to: L, pasteEvt: o });
  } }));
}
var Vo = class {
  constructor(n, e) {
    this.splittableMarks = [], this.nonClearableMarks = [], this.decorationManager = null, this.editor = e, this.baseExtensions = n, this.extensions = tf(n), this.hasSchemaSpec = e.options.schemaSpec !== void 0, this.schema = Lv(this.extensions, e, e.options.schemaSpec), this.setupExtensions();
  }
  get commands() {
    return this.extensions.reduce((n, e) => {
      const t = ee(e, "addCommands", { name: e.name, options: e.options, storage: this.editor.extensionStorage[e.name], editor: this.editor, type: Or(e.name, this.schema) });
      return t ? { ...n, ...t() } : n;
    }, {});
  }
  get plugins() {
    const { editor: n } = this, e = vs([...this.extensions].reverse()).flatMap((i) => {
      const r = { name: i.name, options: i.options, storage: this.editor.extensionStorage[i.name], editor: n, type: Or(i.name, this.schema) }, s = [], o = ee(i, "addKeyboardShortcuts", r);
      let a = {};
      if (i.type === "mark" && ee(i, "exitable", r) && (a.ArrowRight = () => Qb.handleExit({ editor: n, mark: i })), o) {
        const h = Object.fromEntries(Object.entries(o()).map(([p, m]) => [p, () => m({ editor: n })]));
        a = { ...a, ...h };
      }
      const l = Ng(a);
      s.push(l);
      const d = ee(i, "addInputRules", r);
      if (Xc(i, n.options.enableInputRules) && d) {
        const h = d();
        if (h && h.length) {
          const p = Xb({ editor: n, rules: h }), m = Array.isArray(p) ? p : [p];
          s.push(...m);
        }
      }
      const u = ee(i, "addPasteRules", r);
      if (Xc(i, n.options.enablePasteRules) && u) {
        const h = u();
        if (h && h.length) {
          const p = ny({ editor: n, rules: h });
          s.push(...p);
        }
      }
      const f = ee(i, "addProseMirrorPlugins", r);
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
      const r = ee(i, "addDecorations", { name: i.name, options: i.options, storage: this.editor.extensionStorage[i.name], editor: e, type: Or(i.name, this.schema) });
      r && t.push({ name: i.name, addDecorations: r });
    }), this.decorationManager = new Fb({ editor: e, entries: t }), this.decorationManager.plugin;
  }
  get attributes() {
    const n = ul(this.extensions);
    return this.hasSchemaSpec ? $u(n, this.schema) : n;
  }
  get nodeViews() {
    const { editor: n } = this, { nodeExtensions: e } = Hr(this.extensions);
    return Object.fromEntries(e.filter((t) => !!ee(t, "addNodeView")).map((t) => {
      const i = this.attributes.filter((a) => a.type === t.name), r = ee(t, "addNodeView", { name: t.name, options: t.options, storage: this.editor.extensionStorage[t.name], editor: n, type: en(t.name, this.schema) });
      if (!r) return [];
      const s = r();
      if (!s) return [];
      const o = (a, l, d, u, f) => {
        const h = No(a, i);
        return s({ node: a, view: l, getPos: d, decorations: u, innerDecorations: f, editor: n, extension: t, HTMLAttributes: h });
      };
      return [t.name, o];
    }));
  }
  dispatchTransaction(n) {
    const { editor: e } = this;
    return vs([...this.extensions].reverse()).reduceRight((t, i) => {
      const r = { name: i.name, options: i.options, storage: this.editor.extensionStorage[i.name], editor: e, type: Or(i.name, this.schema) }, s = ee(i, "dispatchTransaction", r);
      return s ? (o) => {
        s.call(r, { transaction: o, next: t });
      } : t;
    }, n);
  }
  transformPastedHTML(n) {
    const { editor: e } = this;
    return vs([...this.extensions]).reduce((t, i) => {
      const r = { name: i.name, options: i.options, storage: this.editor.extensionStorage[i.name], editor: e, type: Or(i.name, this.schema) }, s = ee(i, "transformPastedHTML", r);
      return s ? (o, a) => {
        const l = t(o, a);
        return s.call(r, l);
      } : t;
    }, n || ((t) => t));
  }
  get markViews() {
    const { editor: n } = this, { markExtensions: e } = Hr(this.extensions);
    return Object.fromEntries(e.filter((t) => !!ee(t, "addMarkView")).map((t) => {
      const i = this.attributes.filter((o) => o.type === t.name), r = ee(t, "addMarkView", { name: t.name, options: t.options, storage: this.editor.extensionStorage[t.name], editor: n, type: Oi(t.name, this.schema) });
      if (!r) return [];
      const s = (o, a, l) => {
        const d = No(o, i);
        return r()({ mark: o, view: a, inline: l, editor: n, extension: t, HTMLAttributes: d, updateAttributes: (u) => {
          Kb(o, n, u);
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
      const t = { name: e.name, options: e.options, storage: this.editor.extensionStorage[e.name], editor: this.editor, type: Or(e.name, this.schema) };
      if (e.type === "mark") {
        var i, r;
        (!((i = Ge(ee(e, "keepOnSplit", t))) !== null && i !== void 0) || i) && this.splittableMarks.push(e.name), !((r = Ge(ee(e, "clearable", t))) !== null && r !== void 0) || r || this.nonClearableMarks.push(e.name);
      }
      const s = ee(e, "onBeforeCreate", t), o = ee(e, "onCreate", t), a = ee(e, "onUpdate", t), l = ee(e, "onSelectionUpdate", t), d = ee(e, "onTransaction", t), u = ee(e, "onFocus", t), f = ee(e, "onBlur", t), h = ee(e, "onDestroy", t);
      s && this.editor.on("beforeCreate", s), o && this.editor.on("create", o), a && this.editor.on("update", a), l && this.editor.on("selectionUpdate", l), d && this.editor.on("transaction", d), u && this.editor.on("focus", u), f && this.editor.on("blur", f), h && this.editor.on("destroy", h);
    });
  }
};
Vo.resolve = tf;
Vo.sort = vs;
Vo.flatten = cl;
var mi = class kf extends pl {
  constructor(...e) {
    super(...e), this.type = "extension";
  }
  static create(e = {}) {
    const t = typeof e == "function" ? e() : e;
    return new kf(t);
  }
  configure(e) {
    return super.configure(e);
  }
  extend(e) {
    const t = typeof e == "function" ? e() : e;
    return super.extend(t);
  }
};
const iy = mi.create({ name: "clipboardTextSerializer", addOptions() {
  return { blockSeparator: void 0 };
}, addProseMirrorPlugins() {
  return [new Pn({ key: new ni("clipboardTextSerializer"), props: { clipboardTextSerializer: () => {
    const { editor: n } = this, { state: e, schema: t } = n, { doc: i, selection: r } = e, s = rf(t), { blockSeparator: o } = this.options, a = { ...o !== void 0 ? { blockSeparator: o } : {}, textSerializers: s };
    return [...r.ranges].sort((l, d) => l.$from.pos - d.$from.pos).map(({ $from: l, $to: d }) => nf(i, { from: l.pos, to: d.pos }, a)).join(o ?? `

`);
  } } })];
} }), ry = mi.create({ name: "commands", addCommands() {
  return { ...Sb };
} }), sy = mi.create({ name: "delete", onUpdate({ transaction: n, appendedTransactions: e }) {
  var t, i;
  const r = () => {
    var s, o, a;
    if ((s = (o = this.editor.options.coreExtensionOptions) === null || o === void 0 || (o = o.delete) === null || o === void 0 || (a = o.filterTransaction) === null || a === void 0 ? void 0 : a.call(o, n)) !== null && s !== void 0 ? s : n.getMeta("y-sync$")) return;
    const l = _v(n.before, [n, ...e]);
    sf(l).forEach((u) => {
      l.mapping.mapResult(u.oldRange.from).deletedAfter && l.mapping.mapResult(u.oldRange.to).deletedBefore && l.before.nodesBetween(u.oldRange.from, u.oldRange.to, (f, h) => {
        const p = h + f.nodeSize - 2, m = u.oldRange.from <= h && p <= u.oldRange.to;
        this.editor.emit("delete", { type: "node", node: f, from: h, to: p, newFrom: l.mapping.map(h), newTo: l.mapping.map(p), deletedRange: u.oldRange, newRange: u.newRange, partial: !m, editor: this.editor, transaction: n, combinedTransform: l });
      });
    });
    const d = l.mapping;
    l.steps.forEach((u, f) => {
      if (u instanceof fi) {
        var h, p;
        const m = d.slice(f).map(u.from, -1), b = d.slice(f).map(u.to), k = d.invert().map(m, -1), w = d.invert().map(b), B = m > 0 ? (h = l.doc.nodeAt(m - 1)) === null || h === void 0 ? void 0 : h.marks.some((j) => j.eq(u.mark)) : !1, L = (p = l.doc.nodeAt(b)) === null || p === void 0 ? void 0 : p.marks.some((j) => j.eq(u.mark));
        this.editor.emit("delete", { type: "mark", mark: u.mark, from: u.from, to: u.to, deletedRange: { from: k, to: w }, newRange: { from: m, to: b }, partial: !!(L || B), editor: this.editor, transaction: n, combinedTransform: l });
      }
    });
  };
  !((t = (i = this.editor.options.coreExtensionOptions) === null || i === void 0 || (i = i.delete) === null || i === void 0 ? void 0 : i.async) !== null && t !== void 0) || t ? setTimeout(r, 0) : r();
} }), oy = mi.create({ name: "drop", addProseMirrorPlugins() {
  return [new Pn({ key: new ni("tiptapDrop"), props: { handleDrop: (n, e, t, i) => {
    this.editor.emit("drop", { editor: this.editor, event: e, slice: t, moved: i });
  } } })];
} }), ay = mi.create({ name: "editable", addProseMirrorPlugins() {
  return [new Pn({ key: new ni("editable"), props: { editable: () => this.editor.options.editable } })];
} }), ly = new ni("focusEvents"), cy = mi.create({ name: "focusEvents", addProseMirrorPlugins() {
  const { editor: n } = this;
  return [new Pn({ key: ly, props: { handleDOMEvents: { focus: (e, t) => {
    n.isFocused = !0;
    const i = n.state.tr.setMeta("focus", { event: t }).setMeta("addToHistory", !1);
    return e.dispatch(i), !1;
  }, blur: (e, t) => {
    n.isFocused = !1;
    const i = n.state.tr.setMeta("blur", { event: t }).setMeta("addToHistory", !1);
    return e.dispatch(i), !1;
  } } } })];
} }), dy = mi.create({ name: "keymap", addKeyboardShortcuts() {
  const n = () => this.editor.commands.first(({ commands: o }) => [() => o.undoInputRule(), () => o.command(({ tr: a }) => {
    const { selection: l, doc: d } = a, { empty: u, $anchor: f } = l, { pos: h, parent: p } = f, m = f.parent.isTextblock && h > 0 ? a.doc.resolve(h - 1) : f, b = m.parent.type.spec.isolating, k = f.pos - f.parentOffset, w = b && m.parent.childCount === 1 ? k === f.pos : Te.atStart(d).from === h;
    return !u || !p.type.isTextblock || p.textContent.length || !w || w && f.parent.type.name === "paragraph" ? !1 : o.clearNodes();
  }), () => o.deleteSelection(), () => o.joinBackward(), () => o.selectNodeBackward()]), e = () => this.editor.commands.first(({ commands: o }) => [() => o.deleteSelection(), () => o.deleteCurrentNode(), () => o.joinForward(), () => o.selectNodeForward()]), i = { Enter: () => this.editor.commands.first(({ commands: o }) => [() => o.newlineInCode(), () => o.createParagraphNear(), () => o.liftEmptyBlock(), () => o.splitBlock()]), "Mod-Enter": () => this.editor.commands.exitCode(), Backspace: n, "Mod-Backspace": n, "Shift-Backspace": n, Delete: e, "Mod-Delete": e, "Mod-a": () => this.editor.commands.selectAll() }, r = { ...i }, s = { ...i, "Ctrl-h": n, "Alt-Backspace": n, "Ctrl-d": e, "Ctrl-Alt-Backspace": e, "Alt-Delete": e, "Alt-d": e, "Ctrl-a": () => this.editor.commands.selectTextblockStart(), "Ctrl-e": () => this.editor.commands.selectTextblockEnd() };
  return Eo() || Qu() ? s : r;
}, addProseMirrorPlugins() {
  return [new Pn({ key: new ni("clearDocument"), appendTransaction: (n, e, t) => {
    if (n.some((p) => p.getMeta("composition"))) return;
    const i = n.some((p) => p.docChanged) && !e.doc.eq(t.doc), r = n.some((p) => p.getMeta("preventClearDocument"));
    if (!i || r) return;
    const { empty: s, from: o, to: a } = e.selection, l = Te.atStart(e.doc).from, d = Te.atEnd(e.doc).to;
    if (s || !(o === l && a === d) || !fl(t.doc)) return;
    const u = t.tr, f = Bo({ state: t, transaction: u }), { commands: h } = new Lr({ editor: this.editor, state: f });
    if (h.clearNodes(), !!u.steps.length)
      return u;
  } })];
} }), uy = mi.create({ name: "paste", addProseMirrorPlugins() {
  return [new Pn({ key: new ni("tiptapPaste"), props: { handlePaste: (n, e, t) => {
    this.editor.emit("paste", { editor: this.editor, event: e, slice: t });
  } } })];
} }), fy = mi.create({ name: "tabindex", addOptions() {
  return { value: void 0 };
}, addProseMirrorPlugins() {
  return [new Pn({ key: new ni("tabindex"), props: { attributes: () => {
    var n;
    return !this.editor.isEditable && this.options.value === void 0 ? {} : { tabindex: (n = this.options.value) !== null && n !== void 0 ? n : "0" };
  } } })];
} }), hy = mi.create({ name: "textDirection", addOptions() {
  return { direction: void 0 };
}, addGlobalAttributes() {
  if (!this.options.direction) return [];
  const { nodeExtensions: n } = Hr(this.extensions);
  return [{ types: n.filter((e) => e.name !== "text").map((e) => e.name), attributes: { dir: { default: this.options.direction, parseHTML: (e) => {
    const t = e.getAttribute("dir");
    return t && (t === "ltr" || t === "rtl" || t === "auto") ? t : this.options.direction;
  }, renderHTML: (e) => e.dir ? { dir: e.dir } : {} } } }];
}, addProseMirrorPlugins() {
  return [new Pn({ key: new ni("textDirection"), props: { attributes: () => {
    const n = this.options.direction;
    return n ? { dir: n } : {};
  } } })];
} });
let rd = !1;
function py(n) {
  if (rd) return;
  rd = !0;
  let e;
  try {
    const t = Tt.fromJSON(n, { from: 0, to: 0 });
    if (!Gv(t)) return;
    e = t.slice.content;
  } catch {
    return;
  }
  e instanceof T || console.warn("[tiptap warn]: prosemirror-model is loaded more than once. Wrapping and splitting nodes will fail. Deduplicate it in your lock file, or alias it to a single copy in your bundler.");
}
var my = class ds {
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
    return new ds(t, this.editor);
  }
  get before() {
    let e = this.resolvedPos.doc.resolve(this.from - (this.isBlock ? 1 : 2));
    return e.depth !== this.depth && (e = this.resolvedPos.doc.resolve(this.from - 3)), new ds(e, this.editor);
  }
  get after() {
    let e = this.resolvedPos.doc.resolve(this.to + (this.isBlock ? 2 : 1));
    return e.depth !== this.depth && (e = this.resolvedPos.doc.resolve(this.to + 3)), new ds(e, this.editor);
  }
  get children() {
    const e = [];
    return this.node.content.forEach((t, i) => {
      const r = t.isBlock && !t.isTextblock, s = t.isAtom && !t.isText, o = t.isInline, a = this.pos + i + (s ? 0 : 1);
      if (a < 0 || a > this.resolvedPos.doc.nodeSize - 2) return;
      const l = this.resolvedPos.doc.resolve(a);
      if (!r && !o && l.depth <= this.depth) return;
      const d = new ds(l, this.editor, r, r || o ? t : null);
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
const gy = `.ProseMirror {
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
var Fk = class extends Eb {
  constructor(n = {}) {
    super(), this.css = null, this.className = "tiptap", this.editorView = null, this.isFocused = !1, this.destroyed = !1, this.isInitialized = !1, this.extensionStorage = {}, this.instanceId = Math.random().toString(36).slice(2, 9), this.hasWarnedStaleDecorationRead = !1, this.options = { element: typeof document < "u" ? document.createElement("div") : null, content: "", injectCSS: !0, injectNonce: void 0, extensions: [], autofocus: !1, editable: !0, textDirection: void 0, editorProps: {}, parseOptions: {}, coreExtensionOptions: {}, enableInputRules: !0, enablePasteRules: !0, enableCoreExtensions: !0, enableContentCheck: !1, emitContentError: !1, onBeforeCreate: () => null, onCreate: () => null, onMount: () => null, onUnmount: () => null, onUpdate: () => null, onSelectionUpdate: () => null, onTransaction: () => null, onFocus: () => null, onBlur: () => null, onDestroy: () => null, onContentError: ({ error: t }) => {
      throw t;
    }, onPaste: () => null, onDrop: () => null, onDelete: () => null, enableExtensionDispatchTransaction: !0 }, this.isCapturingTransaction = !1, this.capturedTransaction = null, this.utils = { getUpdatedPosition: Yv, createMappablePosition: Xv }, this.setOptions(n), this.createExtensionManager(), this.createCommandManager(), this.createSchema(), this.on("beforeCreate", this.options.onBeforeCreate), this.emit("beforeCreate", { editor: this }), this.on("mount", this.options.onMount), this.on("unmount", this.options.onUnmount), this.on("contentError", this.options.onContentError), this.on("create", this.options.onCreate), this.on("update", this.options.onUpdate), this.on("selectionUpdate", this.options.onSelectionUpdate), this.on("transaction", this.options.onTransaction), this.on("focus", this.options.onFocus), this.on("blur", this.options.onBlur), this.on("destroy", this.options.onDestroy), this.on("drop", ({ event: t, slice: i, moved: r }) => this.options.onDrop(t, i, r)), this.on("paste", ({ event: t, slice: i }) => this.options.onPaste(t, i)), this.on("delete", this.options.onDelete);
    const e = this.createDoc();
    if (!this.editorState) {
      const t = Fa(e, this.options.autofocus);
      this.editorState = Si.create({ doc: e, schema: this.schema, selection: t || void 0 });
    }
    py(this.schema), this.options.element && this.mount(this.options.element);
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
    return this.commandManager ? this.commandManager.chain() : Lr.createFakeChain();
  }
  can() {
    return this.commandManager ? this.commandManager.can() : Lr.createFallbackCan();
  }
  injectCSS() {
    this.options.injectCSS && typeof document < "u" && (this.css = Lb(gy, this.options.injectNonce));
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
    return ff && !this.hasWarnedStaleDecorationRead && Mb(this) && (this.hasWarnedStaleDecorationRead = !0, console.warn("[tiptap warn]: `editor.state` was read while decoration `create()` was running. It returns the pre-transaction document. Use the `state` argument passed to `create()` instead. Helpers like `editor.isActive()` read `editor.state` too, so pass `state` to their standalone versions instead of calling them on the editor.")), this.editorView && (this.editorState = this.view.state), this.editorState;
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
    const t = [...this.options.enableCoreExtensions ? [ay, iy.configure({ blockSeparator: (n = this.options.coreExtensionOptions) === null || n === void 0 || (n = n.clipboardTextSerializer) === null || n === void 0 ? void 0 : n.blockSeparator }), ry, cy, dy, fy.configure({ value: (e = this.options.coreExtensionOptions) === null || e === void 0 || (e = e.tabindex) === null || e === void 0 ? void 0 : e.value }), oy, uy, sy, hy.configure({ direction: this.options.textDirection })].filter((i) => typeof this.options.enableCoreExtensions == "object" ? this.options.enableCoreExtensions[i.name] !== !1 : !0) : [], ...this.options.extensions].filter((i) => ["extension", "node", "mark"].includes(i == null ? void 0 : i.type));
    this.extensionManager = new Vo(t, this);
  }
  createCommandManager() {
    this.commandManager = new Lr({ editor: this });
  }
  createSchema() {
    this.schema = this.extensionManager.schema;
  }
  createDoc() {
    let n;
    try {
      n = La(this.options.content, this.schema, this.options.parseOptions, { errorOnInvalidContent: this.options.enableContentCheck });
    } catch (e) {
      if (!(e instanceof Error) || !["[tiptap error]: Invalid JSON content", "[tiptap error]: Invalid HTML content"].includes(e.message)) throw e;
      const t = La(this.options.content, this.schema, this.options.parseOptions, { errorOnInvalidContent: !1 });
      return this.editorState = Si.create({ doc: t, schema: this.schema, selection: Fa(t, this.options.autofocus) || void 0 }), this.emit("contentError", { editor: this, error: e, disableCollaboration: () => {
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
    return Wv(this.state, n);
  }
  isActive(n, e) {
    const t = typeof n == "string" ? n : null, i = typeof n == "string" ? e : n;
    return Hv(this.state, t, i);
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
    return Vv(this.state.doc, { blockSeparator: e, textSerializers: { ...rf(this.schema), ...t } });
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
    return new my(e, this, !1, t);
  }
  get $doc() {
    return this.$pos(0);
  }
};
function Lk(n) {
  return new Lo({ find: n.find, handler: ({ state: e, range: t, match: i }) => {
    const r = Ge(n.getAttributes, void 0, i);
    if (r === !1 || r === null) return null;
    const { tr: s } = e, o = i[i.length - 1], a = i[0];
    if (o) {
      const l = a.search(/\S/), d = t.from + a.indexOf(o), u = d + o.length;
      if (of(t.from, t.to, e.doc).filter((h) => h.mark.type.excluded.find((p) => p === n.type && p !== h.mark.type)).filter((h) => h.to > d).length) return null;
      u < t.to && s.delete(u, t.to), d > t.from && s.delete(t.from + l, d);
      const f = t.from + l + o.length;
      s.addMark(t.from + l, f, n.type.create(r || {})), s.removeStoredMark(n.type);
    }
  }, undoable: n.undoable });
}
function Vk(n) {
  return new Lo({ find: n.find, handler: ({ state: e, range: t, match: i }) => {
    const r = Ge(n.getAttributes, void 0, i) || {}, { tr: s } = e, o = t.from;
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
function jk(n) {
  return new Lo({ find: n.find, handler: ({ state: e, range: t, match: i }) => {
    const r = e.doc.resolve(t.from), s = Ge(n.getAttributes, void 0, i) || {};
    if (!r.node(-1).canReplaceWith(r.index(-1), r.indexAfter(-1), n.type)) return null;
    e.tr.delete(t.from, t.to).setBlockType(t.from, t.from, n.type, s);
  }, undoable: n.undoable });
}
function Wk(n) {
  return new Lo({ find: n.find, handler: ({ state: e, range: t, match: i, chain: r }) => {
    const s = Ge(n.getAttributes, void 0, i) || {}, o = e.tr.delete(t.from, t.to), a = o.doc.resolve(t.from).blockRange(), l = a && Ha(a, n.type, s);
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
    d && d.type === n.type && Xi(o.doc, t.from - 1) && (!n.joinPredicate || n.joinPredicate(i, d)) && o.join(t.from - 1);
  }, undoable: n.undoable });
}
var ml = class wf extends pl {
  constructor(...e) {
    super(...e), this.type = "node";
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
function Uk(n) {
  return new Zb({ find: n.find, handler: ({ state: e, range: t, match: i, pasteEvent: r }) => {
    const s = Ge(n.getAttributes, void 0, i, r);
    if (s === !1 || s === null) return null;
    const { tr: o } = e, a = i[i.length - 1], l = i[0];
    let d = t.to;
    if (a) {
      const u = l.search(/\S/), f = t.from + l.indexOf(a), h = f + a.length;
      if (of(t.from, t.to, e.doc).filter((p) => p.mark.type.excluded.find((m) => m === n.type && m !== p.mark.type)).filter((p) => p.to > f).length) return null;
      h < t.to && o.delete(h, t.to), f > t.from && o.delete(t.from + u, f), d = t.from + u + a.length, o.addMark(t.from + u, d, n.type.create(s || {})), i.index !== void 0 && i.input !== void 0 && i.index + i[0].length >= i.input.length || o.removeStoredMark(n.type);
    }
  } });
}
function Gr(n) {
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
function To(n, e) {
  return Number.isInteger(n) && Number.isInteger(e) && n > 0 && e > 0 && n <= 2e7 && e <= 2e7 && n * e <= 2e7;
}
function Ts(n = {}) {
  const e = To(n.naturalWidth, n.naturalHeight);
  return { width: Number.isInteger(n.width) && n.width >= 10 && n.width <= 100 ? n.width : null, rotation: [0, 90, 180, 270].includes(n.rotation) && (e || ![90, 270].includes(n.rotation)) ? n.rotation : 0, flipX: n.flipX === !0, flipY: n.flipY === !0, imageAlign: ["left", "center", "right"].includes(n.imageAlign) ? n.imageAlign : "center", naturalWidth: e ? n.naturalWidth : null, naturalHeight: e ? n.naturalHeight : null };
}
function xf(n, e = Gr) {
  const t = Ts(n), i = { class: "content-image", "data-type": "imageBlock", "data-size": ["small", "medium", "full"].includes(n.size) ? n.size : "full" };
  t.width !== null && (i["data-width"] = String(t.width), i.style = "--image-width: " + t.width + "%"), t.rotation && (i["data-rotation"] = String(t.rotation)), t.flipX && (i["data-flip-x"] = "true"), t.flipY && (i["data-flip-y"] = "true"), n.zoom === !1 && (i["data-zoom"] = "false"), t.imageAlign !== "center" && (i["data-image-align"] = t.imageAlign);
  const r = { class: "image-frame" };
  return t.naturalWidth !== null && (i["data-natural-width"] = String(t.naturalWidth), i["data-natural-height"] = String(t.naturalHeight), r.class += " has-dimensions", r.style = "--image-aspect: " + t.naturalWidth + " / " + t.naturalHeight + "; --image-ratio: " + t.naturalWidth / t.naturalHeight), { figureAttrs: i, frameAttrs: r, imageAttrs: { src: e(n.src) ? n.src : null, alt: n.alt || "", loading: "lazy", decoding: "async", draggable: "false" } };
}
function vy(n, e, t, i = "right", r = "center") {
  const s = Number.isFinite(n) ? n : 100;
  return !Number.isFinite(e) || !Number.isFinite(t) || t <= 0 ? Math.max(10, Math.min(100, Math.round(s))) : Math.max(10, Math.min(100, Math.round(s + (i === "left" ? -1 : 1) * (r === "center" ? 2 : 1) * e / t * 100)));
}
function by(n, e, t = {}) {
  return ({ state: i, tr: r, dispatch: s }) => {
    if (!Number.isInteger(n) || n < 0 || n >= i.doc.content.size) return !1;
    const o = i.doc.nodeAt(n);
    if ((o == null ? void 0 : o.type.name) !== "image") return !1;
    const a = { ...o.attrs, ...Ts(o.attrs) };
    if ("naturalWidth" in t || "naturalHeight" in t) {
      if (!To(t.naturalWidth, t.naturalHeight)) return !1;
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
    return [90, 270].includes(a.rotation) && !To(a.naturalWidth, a.naturalHeight) || Object.keys(a).every((l) => a[l] === o.attrs[l]) ? !1 : (s && (r.setNodeMarkup(n, null, a).setSelection(se.create(r.doc, n)), s(Zi(r).scrollIntoView())), !0);
  };
}
function va(n, e, t = {}) {
  for (const i of Object.keys(t)) i in e || n.removeAttribute(i);
  for (const [i, r] of Object.entries(e))
    r == null ? n.removeAttribute(i) : n.getAttribute(i) !== String(r) && n.setAttribute(i, String(r));
  return e;
}
class yy {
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
      To(this.image.naturalWidth, this.image.naturalHeight) && (this.dimensions = { naturalWidth: this.image.naturalWidth, naturalHeight: this.image.naturalHeight }, this.paint());
    }, this.onError = () => {
      this.dimensions = null, this.paint();
    }, this.image.addEventListener("load", this.onLoad), this.image.addEventListener("error", this.onError), this.onTransaction = ({ transaction: u }) => {
      this.resizing && u.docChanged && this.finishResize(!1), this.controls();
    }, t.on("transaction", this.onTransaction), this.observer = new ResizeObserver(() => this.controls()), this.observer.observe(this.frame), this.frameId = requestAnimationFrame(() => {
      this.dom.parentElement && this.observer.observe(this.dom.parentElement), this.controls();
    }), this.paint();
  }
  percent() {
    return Ts(this.node.attrs).width ?? { small: 45, medium: 70, full: 100 }[this.node.attrs.size] ?? 100;
  }
  knownDimensions() {
    const e = Ts(this.node.attrs);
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
    const e = { ...this.node.attrs, ...this.knownDimensions() || {} }, t = xf(e, this.isImageSource);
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
    const s = this.dom.contains(document.activeElement) && ((d = (l = document.activeElement).closest) != null && d.call(l, ".image-ui")) ? document.activeElement : null, o = { ...this.knownDimensions() || {}, ...t }, a = this.editor.commands.command(by(r, e, o));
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
      s.width = vy(s.startWidth, r.clientX - s.startX, s.containerWidth, s.side, s.align), this.dom.style.setProperty("--image-width", s.width + "%"), this.widthLabel.textContent = s.width + "%";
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
const qk = ml.create({ name: "image", group: "block", atom: !0, selectable: !0, addOptions() {
  return { isImageSource: Gr };
}, addAttributes() {
  return { src: { default: "" }, alt: { default: "" }, caption: { default: "" }, zoom: { default: !0 }, size: { default: "full" }, width: { default: null }, rotation: { default: 0 }, flipX: { default: !1 }, flipY: { default: !1 }, imageAlign: { default: "center" }, naturalWidth: { default: null }, naturalHeight: { default: null } };
}, parseHTML() {
  const n = (e) => {
    var i, r, s;
    const t = ((i = e.querySelector("img")) == null ? void 0 : i.getAttribute("src")) || "";
    return this.options.isImageSource(t) ? { src: t, alt: ((r = e.querySelector("img")) == null ? void 0 : r.getAttribute("alt")) || "", caption: ((s = e.querySelector("figcaption")) == null ? void 0 : s.textContent) || "", zoom: e.dataset.zoom !== "false", size: e.dataset.size || "full", ...Ts({ width: e.dataset.width ? Number(e.dataset.width) : null, rotation: Number(e.dataset.rotation || 0), flipX: e.dataset.flipX === "true", flipY: e.dataset.flipY === "true", imageAlign: e.dataset.imageAlign || "center", naturalWidth: e.dataset.naturalWidth ? Number(e.dataset.naturalWidth) : null, naturalHeight: e.dataset.naturalHeight ? Number(e.dataset.naturalHeight) : null }) } : !1;
  };
  return [{ tag: 'figure[data-type="imageBlock"]', getAttrs: n }, { tag: "figure.content-image", getAttrs: n }];
}, renderHTML({ node: n }) {
  const { figureAttrs: e, frameAttrs: t, imageAttrs: i } = xf(n.attrs, this.options.isImageSource);
  return ["figure", { ...e, contenteditable: "false" }, ["div", t, ["img", i]], ...n.attrs.caption ? [["figcaption", n.attrs.caption]] : []];
}, addNodeView() {
  return (n) => new yy({ ...n, isImageSource: this.options.isImageSource });
} });
function ky(n, e) {
  return ({ editor: t, state: i, tr: r, dispatch: s }) => {
    var a;
    if ((t == null ? void 0 : t.isEditable) === !1 || !i.schema.nodes.image || !i.schema.nodes.paragraph || !e || !Number.isInteger(e.from) || !Number.isInteger(e.to) || e.from < 0 || e.to < e.from || e.to > i.doc.content.size) return !1;
    const o = ((a = t == null ? void 0 : t.extensionManager.extensions.find((l) => l.name === "image")) == null ? void 0 : a.options.isImageSource) || Gr;
    if (!n || typeof n != "object" || Array.isArray(n) || !o(n.src)) return !1;
    if (s) {
      r.delete(e.from, e.to);
      const l = i.schema.nodes.image.create(n), d = i.schema.nodes.paragraph.create();
      if (!Wd(r, [l, d])) return !1;
      r.scrollIntoView(), s(Zi(r));
    }
    return !0;
  };
}
function wy(n, e) {
  return ({ editor: t, state: i, tr: r, dispatch: s }) => {
    var a;
    if ((t == null ? void 0 : t.isEditable) === !1 || !Number.isInteger(n) || n < 0 || n >= i.doc.childCount || i.doc.child(n).type.name !== "image" || !e || typeof e != "object" || Array.isArray(e)) return !1;
    const o = ((a = t == null ? void 0 : t.extensionManager.extensions.find((l) => l.name === "image")) == null ? void 0 : a.options.isImageSource) || Gr;
    if ("src" in e && !o(e.src) || Object.keys(e).every((l) => e[l] === i.doc.child(n).attrs[l])) return !1;
    if (s) {
      let l = 0;
      for (let d = 0; d < n; d++) l += i.doc.child(d).nodeSize;
      s(Zi(r.setNodeMarkup(l, null, { ...i.doc.child(n).attrs, ...e })));
    }
    return !0;
  };
}
function xy(n, e) {
  return ({ editor: t, state: i, tr: r, dispatch: s }) => {
    var l;
    const o = Number.isInteger(n) && n >= 0 && n < i.doc.content.size ? i.doc.nodeAt(n) : null;
    if ((t == null ? void 0 : t.isEditable) === !1 || (o == null ? void 0 : o.type.name) !== "image" || !e || typeof e != "object" || Array.isArray(e)) return !1;
    const a = ((l = t == null ? void 0 : t.extensionManager.extensions.find((d) => d.name === "image")) == null ? void 0 : l.options.isImageSource) || Gr;
    return "src" in e && !a(e.src) || Object.keys(e).every((d) => e[d] === o.attrs[d]) ? !1 : (s && s(Zi(r.setNodeMarkup(n, null, { ...o.attrs, ...e }))), !0);
  };
}
const Sf = Gr;
function wr(n) {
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
function Cf(n) {
  return !Number.isSafeInteger(n) || n < 1 ? "PDF" : n < 1024 ? n + " B" : n < 1024 * 1024 ? Math.ceil(n / 1024) + " KB" : (n / (1024 * 1024)).toFixed(1) + " MB";
}
function Wa(n, e) {
  return n && e(n.src) && typeof n.name == "string" && n.name.length <= 255 && typeof n.title == "string" && n.title.length <= 255 && Number.isSafeInteger(n.size) && n.size >= 0 && n.size <= 1e8;
}
function Ua(n) {
  return n && wr(n.src) && typeof n.title == "string" && n.title.length <= 255 && typeof n.caption == "string" && n.caption.length <= 1e3 && (!n.mediaId || /^[a-f0-9]{64}\.vid$/.test(n.mediaId));
}
function Mf(n, e) {
  const t = document.createElement("figure");
  t.className = "content-" + e + " editor-media-placeholder", t.contentEditable = "false";
  const i = document.createElement("span");
  i.className = "media-card-icon";
  const r = document.createElement("span");
  r.className = "media-card-copy";
  const s = document.createElement("strong"), o = document.createElement("small"), a = document.createElement("figcaption");
  function l(d) {
    const u = d.attrs, f = e === "video" ? wr(u.src) : null;
    i.textContent = e === "file" ? "PDF" : "▶", s.textContent = u.title || (e === "file" ? u.name || "PDF document" : "Video"), o.textContent = e === "file" ? Cf(u.size) + " · " + (u.name || "PDF document") : ((f == null ? void 0 : f.provider) === "youtube" ? "YouTube" : "Vimeo") + " · " + ((f == null ? void 0 : f.sourceUrl) || "Video"), a.textContent = u.caption || "", a.hidden = !u.caption;
  }
  return r.append(s, o), t.append(i, r, a), l(n), { dom: t, update(d) {
    return d.type !== n.type ? !1 : (n = d, l(d), !0);
  } };
}
const Kk = ml.create({ name: "file", group: "rootBlock", atom: !0, selectable: !0, addOptions() {
  return { isFileSource: Sf };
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
  return ["figure", { class: "content-file", "data-type": "fileBlock", "data-name": e.name, "data-title": e.title, "data-size": e.size }, ["a", { href: t ? e.src : null, download: e.name || "", class: "media-file-card" }, ["span", { class: "media-card-icon", "aria-hidden": "true" }, "PDF"], ["span", { class: "media-card-copy" }, ["strong", e.title || e.name || "PDF document"], ["small", Cf(e.size)]], ["span", { class: "media-card-download", "aria-hidden": "true" }, "↓"]]];
}, addNodeView() {
  return ({ node: n }) => Mf(n, "file");
} }), Hk = ml.create({ name: "video", group: "rootBlock", atom: !0, selectable: !0, addAttributes() {
  return { src: { default: "" }, mediaId: { default: "" }, title: { default: "" }, caption: { default: "" } };
}, parseHTML() {
  return [{ tag: "figure.content-video", getAttrs: (n) => {
    var i;
    const e = { src: n.dataset.source || "", mediaId: n.dataset.mediaId || "", title: n.dataset.title || "", caption: ((i = n.querySelector("figcaption")) == null ? void 0 : i.textContent) || "" }, t = wr(e.src);
    return Ua(e) ? { ...e, src: t.sourceUrl } : !1;
  } }];
}, renderHTML({ node: n }) {
  const e = n.attrs, t = Ua(e) ? wr(e.src) : null;
  return ["figure", { class: "content-video", "data-type": "videoBlock", "data-source": (t == null ? void 0 : t.sourceUrl) || "", "data-media-id": e.mediaId || "", "data-title": e.title }, ...t ? [["div", { class: "video-frame" }, ["iframe", { src: t.embedUrl, title: e.title || (t.provider === "youtube" ? "YouTube video" : "Vimeo video"), loading: "lazy", referrerpolicy: "strict-origin-when-cross-origin", allow: "fullscreen; picture-in-picture; encrypted-media", allowfullscreen: "true" }]]] : [], ...e.caption ? [["figcaption", e.caption]] : []];
}, addNodeView() {
  return ({ node: n }) => Mf(n, "video");
} });
function gl(n, e, t) {
  var r;
  if (!["file", "video"].includes(e) || !t || typeof t != "object" || Array.isArray(t)) return !1;
  if (e === "video") return Ua({ title: "", caption: "", ...t });
  const i = ((r = n == null ? void 0 : n.extensionManager.extensions.find((s) => s.name === "file")) == null ? void 0 : r.options.isFileSource) || Sf;
  return Wa({ name: "", title: "", size: 0, ...t }, i);
}
function Sy(n, e, t) {
  return ({ editor: i, state: r, tr: s, dispatch: o }) => {
    if ((i == null ? void 0 : i.isEditable) === !1 || !r.schema.nodes[n] || !r.schema.nodes.paragraph || !t || !Number.isInteger(t.from) || !Number.isInteger(t.to) || t.from < 0 || t.to < t.from || t.to > r.doc.content.size || !gl(i, n, e)) return !1;
    if (o) {
      s.delete(t.from, t.to);
      const a = n === "video" ? { ...e, src: wr(e.src).sourceUrl } : e, l = r.schema.nodes[n].create(a), d = r.schema.nodes.paragraph.create();
      if (!Wd(s, [l, d])) return !1;
      s.scrollIntoView(), o(Zi(s));
    }
    return !0;
  };
}
function Cy(n, e, t) {
  return ({ editor: i, state: r, tr: s, dispatch: o }) => {
    if ((i == null ? void 0 : i.isEditable) === !1 || !Number.isInteger(e) || e < 0 || e >= r.doc.childCount || r.doc.child(e).type.name !== n || !gl(i, n, { ...r.doc.child(e).attrs, ...t })) return !1;
    const a = { ...r.doc.child(e).attrs, ...t };
    if (n === "video" && (a.src = wr(a.src).sourceUrl), Object.keys(a).every((l) => a[l] === r.doc.child(e).attrs[l])) return !1;
    if (o) {
      let l = 0;
      for (let d = 0; d < e; d++) l += r.doc.child(d).nodeSize;
      o(Zi(s.setNodeMarkup(l, null, a)));
    }
    return !0;
  };
}
function My(n, e, t) {
  return ({ editor: i, state: r, tr: s, dispatch: o }) => {
    const a = Number.isInteger(e) && e >= 0 && e < r.doc.content.size ? r.doc.nodeAt(e) : null;
    if ((i == null ? void 0 : i.isEditable) === !1 || (a == null ? void 0 : a.type.name) !== n || !gl(i, n, { ...a.attrs, ...t })) return !1;
    const l = { ...a.attrs, ...t };
    return n === "video" && (l.src = wr(l.src).sourceUrl), Object.keys(l).every((d) => l[d] === a.attrs[d]) ? !1 : (o && o(Zi(s.setNodeMarkup(e, null, l))), !0);
  };
}
const ro = 20;
var Ey = C("<option> </option>"), Ny = C('<label class="media-upload-folder">Collection for new files <select><option>No collection</option><!></select></label>'), Ty = C("<p>Saved to your site library. Collections are optional.</p>"), _y = C('<button type="button" class="media-outline-button"> </button>'), Oy = C('<progress aria-label="Upload progress"></progress>'), Ay = C('<button type="button" class="button button-small"> </button>'), Dy = C('<button type="button" class="media-outline-button">Retry unfinished files</button>'), Iy = C('<button type="button" class="media-text-button">Clear results</button>'), Ry = C('<div class="media-upload-queue-actions"><!> <!> <!></div>'), Py = C('<img alt="" loading="lazy" decoding="async"/>'), By = C("<span> </span>"), zy = C('<p class="media-upload-message"> </p>'), Fy = C('<button type="button" class="button button-small">Reuse existing</button>'), Ly = C("<small>Already in this gallery</small>"), Vy = C('<div class="media-upload-queue-actions"><!> <button type="button" class="media-outline-button">Save separate copy</button></div>'), jy = C('<span class="media-upload-selected">· Selected</span>'), Wy = C('<button type="button" class="media-text-button">Review</button>'), Uy = C('<li><span class="media-upload-file-preview" aria-hidden="true"><!></span> <div class="media-upload-file-copy"><strong> </strong><small> </small><!> <!></div> <div class="media-upload-file-status"><span> <!></span><!></div></li>'), qy = C('<section class="media-upload-queue" aria-label="Upload results"><div class="media-upload-summary" tabindex="-1"><div><strong role="status" aria-live="polite" aria-atomic="true"> </strong><p> </p></div> <!> <!></div> <!> <ul></ul></section>'), Ky = C('<div role="group" aria-label="Upload files"><div class="media-upload-heading"><h3> </h3><!></div> <div><span class="media-upload-drop-icon" aria-hidden="true">↑</span> <div class="media-upload-drop-copy"><strong> </strong><p>Up to 20 files at a time. Upload starts immediately.</p></div> <button type="button" class="button button-small">Choose files</button> <input class="media-upload-file-input" type="file" multiple="" tabindex="-1" aria-label="Choose files to upload"/> <p class="media-upload-limits"> </p></div> <!> <p class="media-upload-explainer">Files are saved to the library as they finish. Insert them into your content when you are ready.</p></div>');
function Hy(n, e) {
  const t = _s();
  Ti(e, !0);
  let i = ne(e, "kind", 3, "all"), r = ne(e, "busy", 3, !1), s = ne(e, "checkingSession", 3, !1), o = ne(e, "folders", 19, () => []), a = ne(e, "excludedIds", 19, () => []), l = ne(e, "collectionId", 15, ""), d = ne(e, "items", 19, () => []), u = ne(e, "onretry", 3, null), f = ne(e, "onclear", 3, null), h = ne(e, "onview", 3, null), p = ne(e, "onreview", 3, null), m = ne(e, "continueLabel", 3, "View uploaded files"), b = ne(e, "selectedIds", 19, () => []), k = P(!1), w = P(void 0), B = P(void 0);
  const L = Z(() => i() === "document" ? "application/pdf,.pdf" : i() === "image" ? "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" : "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp,application/pdf,.pdf"), j = Z(() => d().filter((U) => U.status === "saved").length), te = Z(() => d().filter((U) => U.status === "failed").length), K = Z(() => d().filter((U) => U.status === "duplicate").length), F = Z(() => d().filter((U) => ["queued", "uploading", "stopped"].includes(U.status)).length), z = Z(() => d().findIndex((U) => U.status === "uploading") + 1), V = Z(() => d().some((U) => U.status === "queued" || U.retryable && ["failed", "stopped"].includes(U.status))), oe = Z(() => s() ? "Checking your session…" : r() ? "Uploading " + (c(z) || c(j) + c(te) + 1) + " of " + d().length : c(K) ? "Review matching files" : c(F) ? "Upload stopped" : c(te) ? "Upload finished with " + c(te) + " " + (c(te) === 1 ? "file to review" : "files to review") : c(j) + " " + (c(j) === 1 ? "file saved" : "files saved")), H = (U) => {
    var Ce, A;
    return ((Ce = U.media) == null ? void 0 : Ce.kind) === "document" || /\.pdf$/i.test(U.name) ? "PDF" : /\.(jpe?g|png|webp)$/i.test(U.name) || ((A = U.media) == null ? void 0 : A.kind) === "image" ? "Image" : "File";
  }, re = (U) => ({ queued: "Waiting", uploading: "Uploading…", saved: "Saved", failed: "Failed", stopped: "Stopped", duplicate: "Already in library" })[U] || U;
  function De() {
    var U, Ce;
    (U = c(B)) == null || U.focus({ preventScroll: !0 }), (Ce = c(B)) == null || Ce.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function Ae(U) {
    const Ce = Array.from(U.currentTarget.files || []);
    U.currentTarget.value = "", Ce.length && !r() && e.onfiles(Ce);
  }
  function ae(U) {
    var Ce, A, Ze;
    return Array.from(((Ce = U.dataTransfer) == null ? void 0 : Ce.types) || []).includes("Files") || !!((Ze = (A = U.dataTransfer) == null ? void 0 : A.files) != null && Ze.length);
  }
  function Le(U) {
    ae(U) && (U.preventDefault(), U.dataTransfer && (U.dataTransfer.dropEffect = r() ? "none" : "copy"), v(k, !r()));
  }
  function Y(U) {
    U.currentTarget.contains(U.relatedTarget) || v(k, !1);
  }
  function we(U) {
    var A;
    if (!ae(U)) return;
    U.preventDefault(), v(k, !1);
    const Ce = Array.from(((A = U.dataTransfer) == null ? void 0 : A.files) || []);
    Ce.length && !r() && e.onfiles(Ce);
  }
  var Qe = { focusResults: De }, yt = Ky();
  let Kt;
  var Ht = M(yt), ke = M(Ht), Re = I(ke, !0), Ct = y(ke);
  {
    var Mt = (U) => {
      var Ce = Ny(), A = y(M(Ce)), Ze = M(A);
      Ze.value = Ze.__value = "";
      var hn = y(Ze);
      Kn(hn, 17, o, ui, (it, zn) => {
        var me = Ey(), ii = I(me, !0), At = {};
        E(() => {
          N(ii, c(zn).name), At !== (At = c(zn).id) && (me.value = (me.__value = At) ?? "");
        }), x(it, me);
      });
      var Tn;
      zi(A), E(() => {
        A.disabled = r() || c(V) || !!c(K), Tn !== (Tn = l()) && (A.value = (A.__value = Tn) ?? "", Dr(A, Tn));
      }), R("change", A, (it) => l(it.currentTarget.value)), x(U, Ce);
    }, fe = (U) => {
      var Ce = Ty();
      x(U, Ce);
    };
    _(Ct, (U) => {
      o().length ? U(Mt) : U(fe, -1);
    });
  }
  var Se = y(Ht, 2);
  let ye;
  var kt = y(M(Se), 2), pt = M(kt), Ue = I(pt, !0), lt = y(kt, 2), Ot = y(lt, 2);
  rn(Ot, (U) => v(w, U), () => c(w));
  var fn = y(Ot, 2), Bn = I(fn, !0), Ai = y(Se, 2);
  {
    var wt = (U) => {
      var Ce = qy(), A = M(Ce), Ze = M(A), hn = M(Ze), Tn = I(hn, !0), it = y(hn), zn = I(it), me = y(Ze, 2);
      {
        var ii = (Ye) => {
          var le = _y(), Ne = I(le, !0);
          E(() => N(Ne, s() ? "Stop checking" : "Stop uploading")), R("click", le, function(...Vt) {
            var Dt;
            (Dt = e.onstop) == null || Dt.apply(this, Vt);
          }), x(Ye, le);
        };
        _(me, (Ye) => {
          r() && Ye(ii);
        });
      }
      var At = y(me, 2);
      {
        var pn = (Ye) => {
          var le = Oy();
          E(() => {
            D(le, "max", d().length), bs(le, s() || d().length === 1 ? void 0 : c(j) + c(te));
          }), x(Ye, le);
        };
        _(At, (Ye) => {
          r() && Ye(pn);
        });
      }
      rn(A, (Ye) => v(B, Ye), () => c(B));
      var Jt = y(A, 2);
      {
        var Jn = (Ye) => {
          var le = Ry(), Ne = M(le);
          {
            var Vt = (Et) => {
              var It = Ay(), Ie = I(It, !0);
              E(() => N(Ie, m())), R("click", It, () => h()()), x(Et, It);
            };
            _(Ne, (Et) => {
              c(j) && h() && Et(Vt);
            });
          }
          var Dt = y(Ne, 2);
          {
            var jt = (Et) => {
              var It = Dy();
              R("click", It, function(...Ie) {
                var O;
                (O = u()) == null || O.apply(this, Ie);
              }), x(Et, It);
            };
            _(Dt, (Et) => {
              u() && c(V) && Et(jt);
            });
          }
          var _n = y(Dt, 2);
          {
            var tn = (Et) => {
              var It = Iy();
              R("click", It, function(...Ie) {
                var O;
                (O = f()) == null || O.apply(this, Ie);
              }), x(Et, It);
            };
            _(_n, (Et) => {
              f() && Et(tn);
            });
          }
          x(Ye, le);
        };
        _(Jt, (Ye) => {
          r() || Ye(Jn);
        });
      }
      var Gt = y(Jt, 2);
      Kn(Gt, 21, d, (Ye) => Ye.id, (Ye, le) => {
        var Ne = Uy(), Vt = M(Ne), Dt = M(Vt);
        {
          var jt = (qe) => {
            var ut = Py();
            E(() => D(ut, "src", c(le).media.thumbnailSrc)), x(qe, ut);
          }, _n = (qe) => {
            var ut = By(), On = I(ut, !0);
            E((Pt) => N(On, Pt), [() => H(c(le)) === "PDF" ? "PDF" : H(c(le)) === "Image" ? "▧" : "↥"]), x(qe, ut);
          };
          _(Dt, (qe) => {
            var ut;
            (ut = c(le).media) != null && ut.thumbnailSrc ? qe(jt) : qe(_n, -1);
          });
        }
        var tn = y(Vt, 2), Et = M(tn), It = I(Et, !0), Ie = y(Et), O = I(Ie), G = y(Ie);
        {
          var ue = (qe) => {
            var ut = zy(), On = I(ut, !0);
            E(() => N(On, c(le).message)), x(qe, ut);
          };
          _(G, (qe) => {
            c(le).message && qe(ue);
          });
        }
        var mt = y(G, 2);
        {
          var Yt = (qe) => {
            var ut = Vy(), On = M(ut);
            {
              var Pt = (An) => {
                var Ln = Fy();
                E(() => Ln.disabled = r()), R("click", Ln, () => e.onduplicate(c(le).id, !0)), x(An, Ln);
              }, mn = Z(() => c(le).media && !a().includes(c(le).media.id)), Sr = (An) => {
                var Ln = Ly();
                x(An, Ln);
              };
              _(On, (An) => {
                c(mn) ? An(Pt) : c(le).media && An(Sr, 1);
              });
            }
            var Di = y(On, 2);
            E(() => Di.disabled = r()), R("click", Di, () => e.onduplicate(c(le).id, !1)), x(qe, ut);
          };
          _(mt, (qe) => {
            c(le).status === "duplicate" && qe(Yt);
          });
        }
        var ct = y(tn, 2), Pe = M(ct), dt = M(Pe), Fn = y(dt);
        {
          var rt = (qe) => {
            var ut = jy();
            x(qe, ut);
          }, Xt = Z(() => c(le).status === "saved" && c(le).media && b().includes(c(le).media.id));
          _(Fn, (qe) => {
            c(Xt) && qe(rt);
          });
        }
        var Rt = y(Pe);
        {
          var gt = (qe) => {
            var ut = Wy();
            E(() => D(ut, "aria-label", "Review " + c(le).name)), R("click", ut, () => p()(c(le).media)), x(qe, ut);
          };
          _(Rt, (qe) => {
            !r() && c(le).status === "saved" && c(le).media && p() && qe(gt);
          });
        }
        E((qe, ut, On, Pt) => {
          D(Ne, "data-upload-status", c(le).status), D(Ne, "data-selected", qe), N(It, c(le).name), N(O, `${ut ?? ""} · ${On ?? ""}`), N(dt, Pt);
        }, [() => c(le).media && b().includes(c(le).media.id) ? "true" : void 0, () => H(c(le)), () => zr(c(le).bytes), () => re(c(le).status)]), x(Ye, Ne);
      }), E(() => {
        N(Tn, c(oe)), N(zn, `${c(j) ?? ""} saved · ${c(te) ?? ""} failed · ${c(F) + c(K)} remaining`);
      }), x(U, Ce);
    };
    _(Ai, (U) => {
      d().length && U(wt);
    });
  }
  return E(() => {
    Kt = kn(yt, 1, "media-upload-panel", null, Kt, { "is-dragging": c(k) }), N(Re, i() === "image" ? "Add images" : i() === "document" ? "Add PDF documents" : "Add files to your library"), ye = kn(Se, 1, "media-upload-dropzone", null, ye, { "is-busy": r() }), N(Ue, s() ? "Checking your session" : r() ? "Your files are uploading" : "Drop files here"), lt.disabled = r(), D(lt, "aria-controls", t + "-files"), D(lt, "aria-describedby", t + "-limits"), D(Ot, "id", t + "-files"), D(Ot, "accept", c(L)), Ot.disabled = r(), D(Ot, "aria-describedby", t + "-limits"), D(fn, "id", t + "-limits"), N(Bn, i() === "document" ? "PDF · Up to 10 MB each" : i() === "image" ? "JPEG, PNG, WebP · Up to 2 MB and 20 megapixels each" : "Images: JPEG, PNG, WebP · 2 MB / 20 megapixels each. PDFs: 10 MB each.");
  }), ar("dragover", yt, Le), ar("dragleave", yt, Y), ar("drop", yt, we), R("click", lt, () => {
    var U;
    return (U = c(w)) == null ? void 0 : U.click();
  }), R("change", Ot, Ae), x(n, yt), _i(Qe);
}
Yi(["change", "click"]);
var Jy = C('<details class="media-collection-tools media-collection-delete"><summary>Delete collection</summary> <div class="media-folder-create"><p> </p> <button type="button" class="media-danger-button"> </button></div></details>'), Gy = C('<details class="media-collection-tools"><summary>Rename collection</summary> <div class="media-folder-create"><label>Collection name</label> <input type="text" maxlength="80"/> <button type="button" class="media-outline-button">Save name</button></div></details> <!>', 1), Yy = C('<p class="media-inline-error" role="alert"> </p><button type="button" class="media-text-button">Reload collections</button>', 1), Xy = C('<details class="media-collection-tools"><summary>New collection</summary> <div class="media-folder-create"><label>Collection name</label> <input type="text" maxlength="80" placeholder="For example, Brand assets"/> <button type="button" class="media-outline-button"> </button></div></details> <!> <!>', 1);
function Qy(n, e) {
  Ti(e, !0);
  let t = ne(e, "newFolderName", 15), i = ne(e, "renameFolderName", 15);
  const r = Z(() => {
    var k, w;
    return (((k = e.activeFolder) == null ? void 0 : k.count) ?? 0) + (((w = e.activeFolder) == null ? void 0 : w.archivedCount) ?? 0);
  });
  var s = Xy(), o = nt(s), a = y(M(o), 2), l = M(a), d = y(l, 2), u = y(d, 2), f = I(u, !0), h = y(o, 2);
  {
    var p = (k) => {
      var w = Gy(), B = nt(w), L = y(M(B), 2), j = M(L), te = y(j, 2), K = y(te, 2), F = y(B, 2);
      {
        var z = (V) => {
          var oe = Jy(), H = y(M(oe), 2), re = M(H), De = I(re), Ae = y(re, 2), ae = I(Ae, !0);
          E(() => {
            N(De, `Deletes “${e.activeFolder.name ?? ""}”. ${c(r) === 1 ? "Its file stays in the library and keeps working." : "Its files stay in the library and keep working."}`), Ae.disabled = e.busy, N(ae, e.folderBusy ? "Deleting…" : "Delete");
          }), R("click", Ae, function(...Le) {
            var Y;
            (Y = e.deleteCollection) == null || Y.apply(this, Le);
          }), x(V, oe);
        };
        _(F, (V) => {
          e.standalone && typeof e.media.deleteFolder == "function" && V(z);
        });
      }
      E((V) => {
        D(j, "for", e.instanceId + "-media-rename-folder"), D(te, "id", e.instanceId + "-media-rename-folder"), te.disabled = e.busy, K.disabled = V;
      }, [() => e.busy || !i().trim() || i().trim() === e.activeFolder.name]), R("keydown", te, (V) => {
        V.key === "Enter" && (V.preventDefault(), e.folderAction(!0));
      }), $n(te, i), R("click", K, () => e.folderAction(!0)), x(k, w);
    };
    _(h, (k) => {
      e.activeFolder && k(p);
    });
  }
  var m = y(h, 2);
  {
    var b = (k) => {
      var w = Yy(), B = nt(w), L = I(B, !0), j = y(B);
      E(() => N(L, e.folderError)), R("click", j, function(...te) {
        var K;
        (K = e.loadFolders) == null || K.apply(this, te);
      }), x(k, w);
    };
    _(m, (k) => {
      e.folderError && k(b);
    });
  }
  E((k) => {
    D(l, "for", e.instanceId + "-media-new-folder"), D(d, "id", e.instanceId + "-media-new-folder"), d.disabled = e.busy, u.disabled = k, N(f, e.folderBusy ? "Saving…" : "Create collection");
  }, [() => e.busy || !t().trim()]), R("keydown", d, (k) => {
    k.key === "Enter" && (k.preventDefault(), e.folderAction());
  }), $n(d, t), R("click", u, () => e.folderAction()), x(n, s), _i();
}
Yi(["keydown", "click"]);
const Vr = 60;
function Zy(n, e) {
  return n.some((t) => t.id === e.id) ? { items: n.filter((t) => t.id !== e.id), error: "" } : n.length >= Vr ? { items: n, error: "Choose up to " + Vr + " files for one action." } : { items: [...n, e], error: "" };
}
function $y(n) {
  return { items: n.slice(0, Vr), error: n.length > Vr ? "Selected the first " + Vr + " visible files. Run one batch, then select more." : "" };
}
async function e0(n, e, t, i) {
  const r = e.length;
  return await n.batch({ items: e.map(({ id: s, version: o }) => ({ id: s, version: o })), action: t, ...t === "move" ? { folderId: i || null } : {} }), r + " " + (r === 1 ? "file" : "files") + (t === "move" ? " organized." : t === "archive" ? " archived. Existing content keeps working." : t === "delete" ? " deleted permanently." : " restored.");
}
var t0 = C('<p class="media-bulk-note" role="status"> </p>'), sd = C("<li> </li>"), n0 = C("<option> </option>"), i0 = C('<button type="button" class="media-outline-button">Restore selected</button>'), r0 = C('<button type="button" class="media-outline-button">Archive selected</button><p class="media-bulk-note">Archiving hides files from new selections. Existing content keeps working.</p>', 1), s0 = C(`<div class="media-discard media-delete-confirm" role="alert"><strong> </strong><p>Check links pasted by hand or shared outside the CMS. They aren't tracked. This cannot be
                        undone.</p><div><button type="button" class="media-danger-button">Delete permanently</button><button type="button" class="media-text-button">Keep files</button></div></div>`), o0 = C('<p class="media-bulk-note"> </p>'), a0 = C('<button type="button" class="media-text-button media-danger-text">Delete selected…</button><!>', 1), l0 = C('<p class="media-bulk-note">Select 1–20 active images to create a gallery.</p>'), c0 = C('<button type="button" class="button button-small">Create gallery</button><!>', 1), d0 = C('<ul class="media-bulk-names"><!><!></ul> <label>Collection<select aria-label="Collection for selected files"><option disabled="">Choose collection</option><option>No collection</option><!></select></label> <button type="button" class="media-outline-button">Move selected</button> <!> <div class="media-bulk-delete"><!></div> <!>', 1), u0 = C('<button type="button" class="media-outline-button">Reload library</button>'), f0 = C('<div class="media-metadata-error" role="alert"><p> </p><!></div>'), h0 = C('<aside class="media-placement media-bulk-panel" tabindex="-1" aria-label="Selected files"><button type="button" class="media-text-button media-back-to-library">← Back to files</button> <h3> </h3> <!> <div class="media-bulk-selection"><button type="button" class="media-text-button"> </button><button type="button" class="media-text-button">Clear selection</button></div> <p class="media-bulk-note">Choose files in the results. Load more to include additional visible files.</p> <!> <!></aside>');
function p0(n, e) {
  Ti(e, !0);
  let t = ne(e, "panel", 15), i = ne(e, "folder", 15), r = P(null);
  const s = Z(() => e.selected.length > 0 && c(r) === e.selected), o = Z(() => e.selected.filter((K) => (K.usages || []).length).length), a = Z(() => e.selected.reduce((K, F) => K + (F.bytes || 0), 0));
  var l = h0(), d = M(l), u = y(d, 2), f = I(u), h = y(u, 2);
  {
    var p = (K) => {
      var F = t0(), z = I(F);
      E((V) => N(z, `Selected file sizes · ${V ?? ""}`), [() => zr(c(a))]), x(K, F);
    };
    _(h, (K) => {
      e.selected.length && K(p);
    });
  }
  var m = y(h, 2), b = M(m), k = I(b), w = y(b), B = y(m, 4);
  {
    var L = (K) => {
      var F = d0(), z = nt(F), V = M(z);
      Kn(V, 17, () => e.selected.slice(0, 5), ui, (fe, Se) => {
        var ye = sd(), kt = I(ye, !0);
        E(() => N(kt, c(Se).name)), x(fe, ye);
      });
      var oe = y(V);
      {
        var H = (fe) => {
          var Se = sd(), ye = I(Se);
          E(() => N(ye, `+${e.selected.length - 5} more`)), x(fe, Se);
        };
        _(oe, (fe) => {
          e.selected.length > 5 && fe(H);
        });
      }
      var re = y(z, 2), De = y(M(re)), Ae = M(De);
      Ae.value = Ae.__value = "__choose__";
      var ae = y(Ae);
      ae.value = ae.__value = "";
      var Le = y(ae);
      Kn(Le, 17, () => e.folders, ui, (fe, Se, ye, kt) => {
        var pt = n0(), Ue = I(pt, !0), lt = {};
        E(() => {
          N(Ue, c(Se).name), lt !== (lt = c(Se).id) && (pt.value = (pt.__value = lt) ?? "");
        }), x(fe, pt);
      }), zi(De);
      var Y = y(re, 2), we = y(Y, 2);
      {
        var Qe = (fe) => {
          var Se = i0();
          E(() => Se.disabled = e.busy || e.conflict), R("click", Se, () => e.onbatch("restore")), x(fe, Se);
        }, yt = (fe) => {
          var Se = r0(), ye = nt(Se);
          E(() => ye.disabled = e.busy || e.conflict), R("click", ye, () => e.onbatch("archive")), x(fe, Se);
        };
        _(we, (fe) => {
          e.archived ? fe(Qe) : fe(yt, -1);
        });
      }
      var Kt = y(we, 2), Ht = M(Kt);
      {
        var ke = (fe) => {
          var Se = s0(), ye = M(Se), kt = I(ye), pt = y(ye, 2), Ue = M(pt), lt = y(Ue);
          E(() => {
            N(kt, `Delete ${e.selected.length === 1 ? "this file" : "these " + e.selected.length + " files"} for good?`), Ue.disabled = e.busy || e.conflict, lt.disabled = e.busy;
          }), R("click", Ue, () => e.onbatch("delete")), R("click", lt, () => {
            v(r, null);
          }), x(fe, Se);
        }, Re = (fe) => {
          var Se = a0(), ye = nt(Se), kt = y(ye);
          {
            var pt = (Ue) => {
              var lt = o0(), Ot = I(lt);
              E(() => N(Ot, `${c(o) ?? ""} of the selected files ${c(o) === 1 ? "is" : "are"} still used. Only unused files
                        can be deleted. Filter by Usage: Unused to find them.`)), x(Ue, lt);
            };
            _(kt, (Ue) => {
              c(o) && Ue(pt);
            });
          }
          E(() => ye.disabled = e.busy || e.conflict || c(o) > 0), R("click", ye, () => {
            v(r, e.selected);
          }), x(fe, Se);
        };
        _(Ht, (fe) => {
          c(s) ? fe(ke) : fe(Re, -1);
        });
      }
      var Ct = y(Kt, 2);
      {
        var Mt = (fe) => {
          var Se = c0(), ye = nt(Se), kt = y(ye);
          {
            var pt = (Ue) => {
              var lt = l0();
              x(Ue, lt);
            };
            _(kt, (Ue) => {
              e.canCreateGallery || Ue(pt);
            });
          }
          E(() => ye.disabled = e.busy || !e.canCreateGallery), R("click", ye, function(...Ue) {
            var lt;
            (lt = e.oncreategallery) == null || lt.apply(this, Ue);
          }), x(fe, Se);
        };
        _(Ct, (fe) => {
          e.galleryAvailable && fe(Mt);
        });
      }
      E(() => {
        De.disabled = e.busy, Y.disabled = e.busy || e.conflict || i() === "__choose__";
      }), ld(De, i), R("click", Y, () => e.onbatch("move")), x(K, F);
    };
    _(B, (K) => {
      e.selected.length && K(L);
    });
  }
  var j = y(B, 2);
  {
    var te = (K) => {
      var F = f0(), z = M(F), V = I(z, !0), oe = y(z);
      {
        var H = (re) => {
          var De = u0();
          R("click", De, function(...Ae) {
            var ae;
            (ae = e.onreload) == null || ae.apply(this, Ae);
          }), x(re, De);
        };
        _(oe, (re) => {
          e.conflict && re(H);
        });
      }
      E(() => N(V, e.error)), x(K, F);
    };
    _(j, (K) => {
      e.error && K(te);
    });
  }
  rn(l, (K) => t(K), () => t()), E(() => {
    D(l, "id", e.id), N(f, `${e.selected.length ?? ""} ${e.selected.length === 1 ? "file" : "files"} selected`), b.disabled = e.busy || !e.visibleCount, N(k, `Select visible${e.visibleCount > e.limit ? " (up to " + e.limit + ")" : ""}`), w.disabled = e.busy || !e.selected.length;
  }), R("click", d, function(...K) {
    var F;
    (F = e.onback) == null || F.apply(this, K);
  }), R("click", b, function(...K) {
    var F;
    (F = e.onselectvisible) == null || F.apply(this, K);
  }), R("click", w, function(...K) {
    var F;
    (F = e.onclear) == null || F.apply(this, K);
  }), x(n, l), _i();
}
Yi(["click"]);
var m0 = C("<a> </a>"), g0 = C("<strong> </strong>"), v0 = C("<li><!><small> <!></small></li>"), b0 = C("<ul></ul>"), y0 = C("<p>Not used in saved content yet.</p>"), k0 = C('<div class="media-usage"><span class="media-section-label">Used in</span><!></div>');
function od(n, e) {
  Ti(e, !0);
  let t = ne(e, "usages", 19, () => []), i = ne(e, "editUrl", 3, null);
  const r = { page: "Page", post: "Post", gallery: "Gallery", pattern: "Pattern", theme: "Theme area", revision: "Revision history" }, s = (f) => Object.hasOwn(r, f) ? r[f] : f, o = (f) => f.draft && f.published ? "Draft and live" : f.published ? "Live" : "Draft";
  var a = k0(), l = y(M(a));
  {
    var d = (f) => {
      var h = b0();
      Kn(h, 21, t, ui, (p, m) => {
        const b = Z(() => {
          var z;
          return (z = i()) == null ? void 0 : z(c(m));
        });
        var k = v0(), w = M(k);
        {
          var B = (z) => {
            var V = m0(), oe = I(V, !0);
            E(() => {
              D(V, "href", c(b)), N(oe, c(m).title);
            }), x(z, V);
          }, L = (z) => {
            var V = g0(), oe = I(V, !0);
            E(() => N(oe, c(m).title)), x(z, V);
          };
          _(w, (z) => {
            c(b) ? z(B) : z(L, -1);
          });
        }
        var j = y(w), te = M(j), K = y(te);
        {
          var F = (z) => {
            var V = uo();
            E((oe) => N(V, `· ${oe ?? ""}`), [() => o(c(m))]), x(z, V);
          };
          _(K, (z) => {
            (c(m).draft || c(m).published) && z(F);
          });
        }
        E((z) => N(te, z), [() => s(c(m).type)]), x(p, k);
      }), x(f, h);
    }, u = (f) => {
      var h = y0();
      x(f, h);
    };
    _(l, (f) => {
      var h;
      (h = t()) != null && h.length ? f(d) : f(u, -1);
    });
  }
  x(n, a), _i();
}
var w0 = C(`<div class="media-upload-panel media-video-link"><div class="media-upload-heading"><span aria-hidden="true">▷</span><h3>Add a video link</h3><p>Paste a YouTube or Vimeo link. Save it once, then reuse the video across your site.</p></div> <label>Video link</label> <input type="url" placeholder="https://www.youtube.com/watch?v=…"/> <p class="microcopy">Use the video's page or share link. No embed code or file upload needed.</p> <label>Library name <span class="muted">(optional)</span></label> <input type="text" maxlength="200" placeholder="A memorable name for this video"/> <button type="button" class="button media-upload-button"> </button></div>`);
function x0(n, e) {
  const t = _s();
  Ti(e, !0);
  let i = ne(e, "url", 15, ""), r = ne(e, "name", 15, ""), s = ne(e, "busy", 3, !1), o;
  function a() {
    o == null || o.focus();
  }
  var l = { focus: a }, d = w0(), u = y(M(d), 2), f = y(u, 2);
  rn(f, (k) => o = k, () => o);
  var h = y(f, 4), p = y(h, 2), m = y(p, 2), b = I(m, !0);
  return E((k) => {
    D(u, "for", t + "-url"), D(f, "id", t + "-url"), f.disabled = s(), D(h, "for", t + "-name"), D(p, "id", t + "-name"), p.disabled = s(), m.disabled = k, N(b, s() ? "Saving video…" : "Save video to library");
  }, [() => s() || !i().trim()]), R("keydown", f, (k) => {
    k.key === "Enter" && (k.preventDefault(), i().trim() && !s() && e.onsave());
  }), $n(f, i), R("keydown", p, (k) => {
    k.key === "Enter" && (k.preventDefault(), i().trim() && !s() && e.onsave());
  }), $n(p, r), R("click", m, function(...k) {
    var w;
    (w = e.onsave) == null || w.apply(this, k);
  }), x(n, d), _i(l);
}
Yi(["keydown", "click"]);
const S0 = () => globalThis.crypto.randomUUID().replaceAll("-", "");
class C0 {
  constructor({ upload: e, onItem: t = () => {
  }, onState: i = () => {
  }, onComplete: r = () => {
  }, makeKey: s = S0 }) {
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
  resolveDuplicate(e, t) {
    const i = this.entries.find((r) => r.key === e);
    if (!(this.running || (i == null ? void 0 : i.status) !== "duplicate" || t && !i.media))
      return i.reuseId = t ? i.media.id : null, i.status = "queued", this.run([i]);
  }
  async run(e = this.entries) {
    if (this.destroyed || !this.entries.some((i) => i.status === "queued")) return null;
    this.running = !0, this.stopped = !1, this.notify();
    try {
      for (const i of e) {
        if (this.stopped || this.destroyed) break;
        if (i.status !== "queued") continue;
        const r = fh(i.file, this.kind);
        if (r) {
          i.status = "failed", i.message = r, i.retryable = !1, this.notify();
          continue;
        }
        i.status = "uploading", i.message = "", this.controller = new AbortController(), this.notify();
        try {
          const s = await this.upload(i.file, this.folderId, { signal: this.controller.signal, uploadKey: i.key, checkDuplicate: i.reuseId === void 0, reuseId: i.reuseId });
          if (this.destroyed) return null;
          if (i.reuseId && s.archived) {
            this.unavailable(i);
            continue;
          }
          if (s.duplicate) {
            i.status = "duplicate", i.media = s.duplicate, i.message = "Identical to “" + i.media.name + "”. Reusing keeps its current collection.";
            continue;
          }
          i.reuseId && (i.message = "Reused from your library."), i.status = "saved", i.retryable = !1, i.media = s;
          try {
            await this.onItem(s);
          } catch {
            i.message = "Saved. Refresh the library to view this item.";
          }
        } catch (s) {
          if (this.destroyed) return null;
          if (i.reuseId && [404, 410].includes(s.status)) {
            this.unavailable(i);
            continue;
          }
          i.status = this.stopped ? "stopped" : "failed", i.message = this.stopped ? "Stopped. Retry to continue." : s.message || "This file could not be uploaded.", i.retryable = ![400, 413, 415, 422].includes(s.status), [401, 403].includes(s.status) && (this.stopped = !0);
        } finally {
          this.controller = null, this.notify();
        }
      }
    } finally {
      this.running = !1, this.notify();
    }
    if (this.destroyed) return null;
    const t = this.state();
    return await this.onComplete(t), t;
  }
  unavailable(e) {
    e.status = "duplicate", e.media = null, e.message = "The original is no longer available. Save a separate copy or clear the results.";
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
var M0 = C('<img alt="" loading="lazy" decoding="async"/>'), E0 = C('<span><span aria-hidden="true"> </span><small> </small></span>'), N0 = C('<span class="media-selected-check" aria-hidden="true">✓</span>'), T0 = C("<time> </time>"), _0 = C('<li><button type="button"><span class="media-image-thumb"><!> <!></span> <span class="media-item-copy"><strong> </strong><small> <!></small></span> <span class="media-item-state"><span> </span><!></span></button></li>'), O0 = C('<ul aria-label="Media"></ul>');
function A0(n, e) {
  Ti(e, !0);
  let t = ne(e, "view", 3, "grid"), i = ne(e, "standalone", 3, !1), r = ne(e, "bulk", 3, !1), s = ne(e, "busy", 3, !1), o = ne(e, "excludedIds", 19, () => []), a = ne(e, "multiple", 3, !1);
  const l = (h) => h ? new Intl.DateTimeFormat(void 0, { dateStyle: "medium" }).format(new Date(h)) : "", d = (h) => {
    var p, m, b;
    return (h.usages || []).some((k) => k.published) ? "Live" : ((m = (p = h.usages) == null ? void 0 : p[0]) == null ? void 0 : m.type) === "revision" ? "History only" : (b = h.usages) != null && b.length ? "In use" : "Unused";
  };
  var u = O0();
  let f;
  Kn(u, 21, () => e.items, (h) => h.id, (h, p) => {
    var m = _0(), b = M(m);
    let k;
    var w = M(b), B = M(w);
    {
      var L = (ke) => {
        var Re = M0();
        E(() => D(Re, "src", c(p).thumbnailSrc || c(p).src)), x(ke, Re);
      }, j = Z(() => wi(c(p)) === "image"), te = (ke) => {
        var Re = E0();
        let Ct;
        var Mt = M(Re), fe = I(Mt, !0), Se = y(Mt), ye = I(Se, !0);
        E((kt, pt, Ue) => {
          Ct = kn(Re, 1, "media-kind-thumbnail", null, Ct, { "is-video": kt }), N(fe, pt), N(ye, Ue);
        }, [() => wi(c(p)) === "video", () => wi(c(p)) === "video" ? "▷" : "PDF", () => fo(c(p))]), x(ke, Re);
      };
      _(B, (ke) => {
        c(j) ? ke(L) : ke(te, -1);
      });
    }
    var K = y(B, 2);
    {
      var F = (ke) => {
        var Re = N0();
        x(ke, Re);
      }, z = Z(() => e.isSelected(c(p)));
      _(K, (ke) => {
        c(z) && ke(F);
      });
    }
    var V = y(w, 2), oe = M(V), H = I(oe, !0), re = y(oe), De = M(re), Ae = y(De);
    {
      var ae = (ke) => {
        var Re = uo();
        E((Ct) => N(Re, `· ${Ct ?? ""}`), [() => zr(c(p).bytes)]), x(ke, Re);
      }, Le = Z(() => wi(c(p)) !== "video");
      _(Ae, (ke) => {
        c(Le) && ke(ae);
      });
    }
    var Y = y(V, 2), we = M(Y);
    let Qe;
    var yt = I(we, !0), Kt = y(we);
    {
      var Ht = (ke) => {
        var Re = T0(), Ct = I(Re, !0);
        E((Mt) => {
          D(Re, "datetime", c(p).createdAt), N(Ct, Mt);
        }, [() => l(c(p).createdAt)]), x(ke, Re);
      };
      _(Kt, (ke) => {
        t() === "list" && c(p).createdAt && ke(Ht);
      });
    }
    E((ke, Re, Ct, Mt, fe, Se, ye, kt) => {
      D(b, "data-media-id", c(p).id), D(b, "aria-pressed", ke), D(b, "aria-label", Re), D(b, "title", Ct), b.disabled = Mt, k = kn(b, 1, "", null, k, { selected: fe }), N(H, c(p).name), N(De, Se), Qe = kn(we, 1, "media-usage-badge", null, Qe, { "is-live": ye }), N(yt, kt);
    }, [() => e.isSelected(c(p)), () => (r() ? e.isSelected(c(p)) ? "Deselect " : "Select " : i() ? "View details for " : "Choose ") + c(p).name, () => a() && o().includes(c(p).id) ? "Already in this gallery" : void 0, () => s() || a() && o().includes(c(p).id), () => e.isSelected(c(p)), () => wi(c(p)) === "image" ? c(p).width + " × " + c(p).height : fo(c(p)), () => d(c(p)) === "Live", () => c(p).archived ? "Archived" : d(c(p))]), R("click", b, (ke) => e.onchoose(c(p), ke)), x(h, m);
  }), E(() => f = kn(u, 1, "media-image-grid", null, f, { "media-list-view": t() === "list" })), x(n, u), _i();
}
Yi(["click"]);
var D0 = C('<p class="media-copy-status" role="status"> </p>'), I0 = C('<a target="_blank" rel="noopener noreferrer"> </a>'), R0 = C("<a>Download original</a>"), P0 = C('<p class="media-access-note"><strong> </strong> </p>'), B0 = C('<p class="media-access-note">Archived. Existing placements keep working.</p>'), z0 = C('<label>Default alternative text<input maxlength="500" placeholder="Describe the image, or leave empty for decoration"/></label>'), F0 = C('<label>Default caption<textarea maxlength="1000" rows="3" placeholder="Optional context for new insertions"></textarea></label>'), L0 = C("<div><dt>Original file</dt><dd> </dd></div>"), V0 = C("<div><dt>Added</dt><dd><time> </time></dd></div>"), j0 = C(`<div class="media-discard media-delete-confirm" role="alert"><strong> </strong><p>Check links pasted by hand or shared outside the CMS. They aren't tracked. This cannot be
                        undone.</p><div><button type="button" class="media-danger-button"> </button><button type="button" class="media-text-button">Keep file</button></div></div>`), W0 = C('<button type="button" class="media-text-button media-danger-text">Delete permanently</button><p> </p>', 1), U0 = C('<div class="media-asset-delete"><!></div>'), q0 = C('<button type="button" class="media-outline-button"> </button>'), K0 = C('<div class="media-metadata-error" role="alert"><p> </p><!></div>'), H0 = C('<div class="media-discard" role="alert"><strong>Discard unsaved library details?</strong><p>Your changes have not been saved.</p><div><button type="button" class="media-outline-button">Discard changes</button><button type="button" class="media-text-button">Keep editing</button></div></div>'), J0 = C('<section class="media-asset-details" aria-label="Library details"><div class="media-url-field"><label> </label> <div><input class="media-copy-link" readonly=""/><button type="button" class="media-outline-button">Copy URL</button></div></div> <!> <div class="media-original-actions"><!><!></div> <!> <!> <fieldset class="media-metadata-fields"><legend>Library details</legend> <label>Library name<input maxlength="200"/></label> <!> <!> <p class="media-defaults-note">Defaults fill new insertions. Existing pages and galleries keep their own text.</p> <button type="button" class="button button-small"> </button></fieldset> <dl class="media-file-details"><!> <!></dl> <div class="media-asset-archive"><button type="button" class="media-text-button"> </button><p> </p></div> <!> <!> <!></section>');
function G0(n, e) {
  const t = _s();
  Ti(e, !0);
  let i = ne(e, "ondeleted", 3, null), r = ne(e, "ondirtychange", 3, () => {
  }), s = ne(e, "moving", 3, !1), o = ne(e, "onbusychange", 3, () => {
  });
  const a = ss(() => ({ name: e.item.name || "", alt: e.item.alt || "", caption: e.item.caption || "" }));
  let l = P(bn(a.name)), d = P(bn(a.alt)), u = P(bn(a.caption)), f = P(!1);
  const h = Z(() => c(p) || s());
  let p = P(!1), m = P(""), b = P(!1), k = P(null), w = P(!1), B = P(""), L = P(void 0), j = P(void 0), te = P(void 0), K = P(void 0), F = P(void 0);
  const z = Z(() => wi(e.item)), V = Z(() => c(l) !== a.name || c(d) !== a.alt || c(u) !== a.caption), oe = Z(() => (e.item.usages || []).some((O) => O.published)), H = Z(() => new Set((e.item.usages || []).map((O) => O.type + ":" + O.id)).size), re = Z(() => new URL(e.item.src, window.location.href).href);
  us(() => {
    r()(c(V));
  }), us(() => {
    if (c(p))
      return o()(!0), () => o()(!1);
  }), us(() => {
    if (!c(V)) return;
    const O = (G) => {
      G.preventDefault(), G.returnValue = "";
    };
    return window.addEventListener("beforeunload", O), () => window.removeEventListener("beforeunload", O);
  });
  function De(O) {
    return c(h) ? !1 : c(V) ? (v(k, O, !0), yn().then(() => {
      var G;
      return (G = c(j)) == null ? void 0 : G.focus();
    }), !1) : (O == null || O(), !0);
  }
  async function Ae() {
    v(f, !0);
    try {
      await e.onreload();
    } finally {
      v(f, !1);
    }
  }
  async function ae() {
    if (!(c(h) || c(b) || e.item.archived || !c(V))) {
      v(k, null), v(p, !0), v(m, "");
      try {
        const O = await e.media.updateItem(e.item.id, { version: e.item.version, name: c(l).trim(), alt: c(d), caption: c(u) });
        e.onupdated(O);
      } catch (O) {
        v(b, O.status === 409), v(m, c(b) ? "This item changed elsewhere. Your edits are still here. Reload the latest details before saving again." : O.message || "The details could not be saved.", !0);
      } finally {
        v(p, !1);
      }
    }
  }
  async function Le() {
    if (!(c(h) || c(V))) {
      v(k, null), v(p, !0), v(m, "");
      try {
        e.onupdated(await (e.item.archived ? e.media.restoreItem(e.item.id, e.item.version) : e.media.archiveItem(e.item.id, e.item.version)));
      } catch (O) {
        v(b, O.status === 409), v(m, O.message || "The item could not be updated.", !0);
      } finally {
        v(p, !1);
      }
    }
  }
  function Y() {
    c(h) || c(V) || c(H) || (v(w, !0), yn().then(() => {
      var O;
      return (O = c(te)) == null ? void 0 : O.focus();
    }));
  }
  function we() {
    v(w, !1), yn().then(() => {
      var O;
      return (O = c(K)) == null ? void 0 : O.focus();
    });
  }
  async function Qe() {
    var O;
    if (!(c(h) || c(V) || c(H))) {
      v(k, null), v(p, !0), v(m, "");
      try {
        await e.media.deleteItem(e.item.id, e.item.version), (O = i()) == null || O(e.item);
      } catch (G) {
        v(w, !1), v(b, G.status === 409), v(m, G.message || "The item could not be deleted.", !0);
      } finally {
        v(p, !1);
      }
    }
  }
  async function yt() {
    var O, G;
    try {
      await navigator.clipboard.writeText(c(re)), v(B, c(z) !== "video" && !c(oe) ? "File URL copied. Editors must sign in to open it." : "URL copied.", !0);
    } catch {
      v(B, "Copy the selected URL."), (O = c(L)) == null || O.focus(), (G = c(L)) == null || G.select();
    }
  }
  var Kt = { requestLeave: De }, Ht = J0(), ke = M(Ht), Re = M(ke), Ct = I(Re, !0), Mt = y(Re, 2), fe = M(Mt);
  rn(fe, (O) => v(L, O), () => c(L));
  var Se = y(fe), ye = y(ke, 2);
  {
    var kt = (O) => {
      var G = D0(), ue = I(G, !0);
      E(() => N(ue, c(B))), x(O, G);
    };
    _(ye, (O) => {
      c(B) && O(kt);
    });
  }
  var pt = y(ye, 2), Ue = M(pt);
  {
    var lt = (O) => {
      var G = I0(), ue = I(G, !0);
      E(() => {
        D(G, "href", e.item.src), N(ue, c(z) === "video" ? "Open video ↗" : "Open original ↗");
      }), x(O, G);
    };
    _(Ue, (O) => {
      c(z) !== "document" && O(lt);
    });
  }
  var Ot = y(Ue);
  {
    var fn = (O) => {
      var G = R0();
      E(() => {
        D(G, "href", e.item.src), D(G, "download", e.item.filename || e.item.name);
      }), x(O, G);
    };
    _(Ot, (O) => {
      c(z) !== "video" && O(fn);
    });
  }
  var Bn = y(pt, 2);
  {
    var Ai = (O) => {
      var G = P0(), ue = M(G), mt = I(ue, !0), Yt = y(ue);
      E(() => {
        N(mt, c(oe) ? "Live file" : "Not published"), N(Yt, ` · ${c(oe) ? "Visitors can open this file." : "Visible to editors until used in published content."}`);
      }), x(O, G);
    };
    _(Bn, (O) => {
      c(z) !== "video" && O(Ai);
    });
  }
  var wt = y(Bn, 2);
  {
    var U = (O) => {
      var G = B0();
      x(O, G);
    };
    _(wt, (O) => {
      e.item.archived && O(U);
    });
  }
  var Ce = y(wt, 2), A = y(M(Ce), 2), Ze = y(M(A));
  rn(Ze, (O) => v(F, O), () => c(F));
  var hn = y(A, 2);
  {
    var Tn = (O) => {
      var G = z0(), ue = y(M(G));
      E(() => {
        D(G, "for", t + "-alt"), D(ue, "id", t + "-alt");
      }), $n(ue, () => c(d), (mt) => v(d, mt)), x(O, G);
    };
    _(hn, (O) => {
      c(z) === "image" && O(Tn);
    });
  }
  var it = y(hn, 2);
  {
    var zn = (O) => {
      var G = F0(), ue = y(M(G));
      E(() => {
        D(G, "for", t + "-caption"), D(ue, "id", t + "-caption");
      }), $n(ue, () => c(u), (mt) => v(u, mt)), x(O, G);
    };
    _(it, (O) => {
      c(z) !== "document" && O(zn);
    });
  }
  var me = y(it, 4), ii = I(me, !0), At = y(Ce, 2), pn = M(At);
  {
    var Jt = (O) => {
      var G = L0(), ue = y(M(G)), mt = I(ue, !0);
      E(() => N(mt, e.item.filename)), x(O, G);
    };
    _(pn, (O) => {
      e.item.filename && O(Jt);
    });
  }
  var Jn = y(pn, 2);
  {
    var Gt = (O) => {
      var G = V0(), ue = y(M(G)), mt = M(ue), Yt = I(mt, !0);
      E((ct) => {
        D(mt, "datetime", e.item.createdAt), N(Yt, ct);
      }, [() => new Intl.DateTimeFormat(void 0, { dateStyle: "medium" }).format(new Date(e.item.createdAt))]), x(O, G);
    };
    _(Jn, (O) => {
      e.item.createdAt && O(Gt);
    });
  }
  var Ye = y(At, 2), le = M(Ye), Ne = I(le, !0), Vt = y(le), Dt = I(Vt, !0), jt = y(Ye, 2);
  {
    var _n = (O) => {
      var G = U0(), ue = M(G);
      {
        var mt = (ct) => {
          var Pe = j0(), dt = M(Pe), Fn = I(dt), rt = y(dt, 2), Xt = M(rt), Rt = I(Xt, !0), gt = y(Xt);
          rn(gt, (qe) => v(te, qe), () => c(te)), E(() => {
            N(Fn, `Delete “${e.item.name ?? ""}” for good?`), Xt.disabled = c(h), N(Rt, c(p) ? "Deleting…" : "Delete permanently"), gt.disabled = c(h);
          }), R("click", Xt, Qe), R("click", gt, we), x(ct, Pe);
        }, Yt = (ct) => {
          var Pe = W0(), dt = nt(Pe);
          rn(dt, (Xt) => v(K, Xt), () => c(K));
          var Fn = y(dt), rt = I(Fn, !0);
          E(() => {
            var Xt, Rt;
            dt.disabled = c(h) || c(V) || c(b) || c(H) > 0, N(rt, ((Rt = (Xt = e.item.usages) == null ? void 0 : Xt[0]) == null ? void 0 : Rt.type) === "revision" ? "Kept for revision history. Archive this file to hide it from new selections." : c(H) ? "Used in " + c(H) + (c(H) === 1 ? " place" : " places") + ". Remove it from there first, or archive it instead." : "Not used anywhere. Removes the file for good.");
          }), R("click", dt, Y), x(ct, Pe);
        };
        _(ue, (ct) => {
          c(w) ? ct(mt) : ct(Yt, -1);
        });
      }
      x(O, G);
    };
    _(jt, (O) => {
      i() && O(_n);
    });
  }
  var tn = y(jt, 2);
  {
    var Et = (O) => {
      var G = K0(), ue = M(G), mt = I(ue, !0), Yt = y(ue);
      {
        var ct = (Pe) => {
          var dt = q0(), Fn = I(dt, !0);
          E(() => {
            dt.disabled = s() || c(f), N(Fn, c(f) ? "Reloading…" : "Reload latest details");
          }), R("click", dt, () => De(Ae)), x(Pe, dt);
        };
        _(Yt, (Pe) => {
          c(b) && Pe(ct);
        });
      }
      E(() => N(mt, c(m))), x(O, G);
    };
    _(tn, (O) => {
      c(m) && O(Et);
    });
  }
  var It = y(tn, 2);
  {
    var Ie = (O) => {
      var G = H0(), ue = y(M(G), 2), mt = M(ue), Yt = y(mt);
      rn(Yt, (ct) => v(j, ct), () => c(j)), R("click", mt, () => {
        if (c(h) || !c(k)) return;
        const ct = c(k);
        v(k, null), ct == null || ct();
      }), R("click", Yt, () => {
        v(k, null), yn().then(() => {
          var ct;
          return (ct = c(F)) == null ? void 0 : ct.focus();
        });
      }), x(O, G);
    };
    _(It, (O) => {
      c(k) && O(Ie);
    });
  }
  return E((O) => {
    D(Re, "for", t + "-url"), N(Ct, c(z) === "video" ? "Video URL" : "File URL"), D(fe, "id", t + "-url"), bs(fe, c(re)), Ce.disabled = c(h) || c(f) || e.item.archived, D(A, "for", t + "-name"), D(Ze, "id", t + "-name"), me.disabled = O, N(ii, c(p) ? "Saving…" : "Save library details"), le.disabled = c(h) || c(V) || c(b), N(Ne, c(p) ? "Saving…" : e.item.archived ? "Restore media" : "Archive media"), N(Dt, e.item.archived ? "Restore to choose this item in new content." : "Hide from new selections. Existing content keeps working.");
  }, [() => !c(V) || !c(l).trim() || c(b)]), R("click", fe, (O) => O.currentTarget.select()), R("click", Se, yt), $n(Ze, () => c(l), (O) => v(l, O)), R("click", me, ae), R("click", le, Le), x(n, Ht), _i(Kt);
}
Yi(["click"]);
var Y0 = C('<p class="image-adjustment-hint svelte-wbyke2">Rotation is available when the image finishes loading.</p>'), X0 = C('<button type="button" class="svelte-wbyke2"> </button>'), Q0 = C('<fieldset class="image-adjustments svelte-wbyke2"><legend class="svelte-wbyke2">Image adjustments</legend> <label class="image-width-heading svelte-wbyke2">Width <span class="svelte-wbyke2"> </span></label> <div class="image-width-controls svelte-wbyke2"><input type="range" min="10" max="100" step="1" aria-label="Image width" class="svelte-wbyke2"/> <div class="image-width-number svelte-wbyke2"><input type="number" min="10" max="100" step="1" aria-label="Image width percent" class="svelte-wbyke2"/><span aria-hidden="true" class="svelte-wbyke2">%</span></div></div> <span class="image-adjustment-label svelte-wbyke2">Orientation <small class="svelte-wbyke2"> </small></span> <div class="image-orientation-controls svelte-wbyke2"><button type="button" title="Rotate 90° counterclockwise" aria-label="Rotate image left" class="svelte-wbyke2"><span aria-hidden="true" class="svelte-wbyke2">↶</span> Rotate left</button> <button type="button" title="Rotate 90° clockwise" aria-label="Rotate image right" class="svelte-wbyke2"><span aria-hidden="true" class="svelte-wbyke2">↷</span> Rotate right</button> <button type="button" aria-label="Flip image horizontally" class="svelte-wbyke2"><span aria-hidden="true" class="svelte-wbyke2">↔</span> Flip horizontal</button> <button type="button" aria-label="Flip image vertically" class="svelte-wbyke2"><span aria-hidden="true" class="svelte-wbyke2">↕</span> Flip vertical</button></div> <!> <span class="image-adjustment-label svelte-wbyke2">Position</span> <div class="image-position-controls svelte-wbyke2" role="group" aria-label="Image position"></div> <button type="button" class="image-reset-adjustments svelte-wbyke2">Reset adjustments</button></fieldset>');
function Z0(n, e) {
  const t = _s();
  Ti(e, !0);
  let i = ne(e, "value", 31, () => bn({ width: null, rotation: 0, flipX: !1, flipY: !1, imageAlign: "center" })), r = ne(e, "size", 15, "full"), s = ne(e, "disabled", 3, !1), o = ne(e, "canRotate", 3, !1);
  const a = t + "-image-width", l = Z(() => i().width ?? ({ small: 45, medium: 70, full: 100 }[r()] || 100));
  function d(Y) {
    const we = Y.currentTarget.valueAsNumber;
    Number.isFinite(we) && we >= 10 && we <= 100 && i({ ...i(), width: Math.round(we) });
  }
  function u(Y) {
    const we = Y.currentTarget.valueAsNumber;
    Number.isFinite(we) && i({ ...i(), width: Math.max(10, Math.min(100, Math.round(we))) }), Y.currentTarget.value = String(i().width ?? c(l));
  }
  function f(Y) {
    !s() && o() && i({ ...i(), rotation: (i().rotation + Y + 360) % 360 });
  }
  function h() {
    i({ width: null, rotation: 0, flipX: !1, flipY: !1, imageAlign: "center" }), r("full");
  }
  var p = Q0(), m = y(M(p), 2), b = y(M(m)), k = I(b), w = y(m, 2), B = M(w), L = y(B, 2), j = M(L), te = y(w, 2), K = y(M(te)), F = I(K), z = y(te, 2), V = M(z), oe = y(V, 2), H = y(oe, 2), re = y(H, 2), De = y(z, 2);
  {
    var Ae = (Y) => {
      var we = Y0();
      x(Y, we);
    };
    _(De, (Y) => {
      o() || Y(Ae);
    });
  }
  var ae = y(De, 4);
  Kn(ae, 20, () => ["left", "center", "right"], ui, (Y, we) => {
    var Qe = X0(), yt = I(Qe, !0);
    E((Kt) => {
      D(Qe, "aria-label", "Align image " + we), D(Qe, "aria-pressed", i().imageAlign === we), N(yt, Kt);
    }, [() => we[0].toUpperCase() + we.slice(1)]), R("click", Qe, () => {
      i({ ...i(), imageAlign: we });
    }), x(Y, Qe);
  });
  var Le = y(ae, 2);
  E(() => {
    p.disabled = s(), D(m, "for", a), N(k, `${c(l) ?? ""}%`), D(B, "id", a), bs(B, c(l)), bs(j, c(l)), N(F, `${i().rotation ?? ""}°`), V.disabled = s() || !o(), oe.disabled = s() || !o(), D(H, "aria-pressed", i().flipX), D(re, "aria-pressed", i().flipY);
  }), R("input", B, d), R("input", j, d), R("change", j, u), R("click", V, () => f(-90)), R("click", oe, () => f(90)), R("click", H, () => {
    i({ ...i(), flipX: !i().flipX });
  }), R("click", re, () => {
    i({ ...i(), flipY: !i().flipY });
  }), R("click", Le, h), x(n, p), _i();
}
Yi(["input", "change", "click"]);
const $0 = /^[a-f0-9]{64}\.(jpg|png|webp|pdf|vid)$/, ba = /^[a-f0-9]{32}$/, rs = (n, e, t, i) => t.includes(n.get(e)) ? n.get(e) : i;
function Jk(n) {
  const e = n.searchParams, t = e.get("gallery"), i = e.get("folderId"), r = e.get("offset") || "";
  return { galleries: e.get("view") === "galleries" || ba.test(t || ""), gallery: ba.test(t || "") ? t : null, asset: $0.test(e.get("asset") || "") ? e.get("asset") : null, tab: rs(e, "view", ["upload", "video"], "library"), search: (e.get("q") || "").slice(0, 200), filter: i === "unfiled" ? { kind: "unfiled" } : ba.test(i || "") ? { kind: "folder", id: i } : { kind: "all" }, kind: rs(e, "kind", ["image", "document", "video"], "all"), status: rs(e, "status", ["archived"], "active"), usage: rs(e, "usage", ["unused", "history", "live"], "all"), sort: rs(e, "sort", ["oldest", "name", "size"], "newest"), offset: /^\d{1,6}$/.test(r) && Number(r) <= fs ? Number(r) : 0 };
}
function Ef({ tab: n, asset: e, search: t, filter: i, kind: r, status: s, usage: o, sort: a, offset: l }) {
  return { view: n !== "library" && n, asset: n === "library" && e, q: t == null ? void 0 : t.trim(), folderId: (i == null ? void 0 : i.kind) === "folder" ? i.id : (i == null ? void 0 : i.kind) === "unfiled" && "unfiled", kind: r !== "all" && r, status: s !== "active" && s, usage: o !== "all" && o, sort: a !== "newest" && a, offset: n === "library" && l <= fs && l };
}
function e1(n, e, t = window.location.href) {
  const i = new URL(n, t);
  i.searchParams.set("back[from]", "media");
  for (const [r, s] of Object.entries(Ef(e)))
    s && r !== "view" && i.searchParams.set("back[" + (r === "status" ? "mediaStatus" : r) + "]", s);
  return i.pathname + i.search + i.hash;
}
function Gk(n) {
  try {
    const e = new URL(window.location.href), t = e.searchParams, i = { ...Ef(n), gallery: n.gallery };
    for (const [r, s] of Object.entries(i))
      s ? t.set(r, s) : t.delete(r);
    e.href !== window.location.href && window.history.replaceState(window.history.state, "", e);
  } catch {
  }
}
var t1 = C('<div class="image-dialog-heading"><div><p class="eyebrow">Your site’s media</p><h2> </h2><p class="media-library-intro">Upload once. Reuse across pages and posts. Collections are optional.</p></div> <button type="button" class="icon-button">×</button></div>'), n1 = C('<button type="button" role="tab"> </button>'), i1 = C('<div class="media-library-tabs" role="tablist" tabindex="-1" aria-label="Media source"></div>'), r1 = C('<button type="button" class="media-mobile-folders">Browse collections <span aria-hidden="true"> </span></button>'), s1 = C("<small> </small>"), o1 = C('<button type="button"><span> </span><!></button>'), a1 = C('<p class="media-storage"> </p>'), l1 = C("<!> <!>", 1), ad = C('<button type="button"> </button>'), c1 = C('<button type="button"> </button> <!> <button type="button">No collection</button>', 1), d1 = C('<button type="button"><span> </span><small> </small></button>'), u1 = C('<div class="media-kind-filters" role="group" aria-label="Media type"></div>'), f1 = C('<label>Usage<select aria-label="Filter by usage"><option>Any usage</option><option>Unused</option><option>History only</option><option>Used in live content</option></select></label> <label>Sort<select aria-label="Sort media"><option>Newest first</option><option>Oldest first</option><option>Name A–Z</option><option>Largest files</option></select></label>', 1), h1 = C('<div class="media-browser-actions"><button type="button" class="media-outline-button"> </button> <button type="button" class="media-outline-button"> </button></div>'), p1 = C('<div class="media-browse-controls"><!></div>'), m1 = C('<div class="media-browse-controls media-extra-filters"><!> <label>Status<select aria-label="Filter by status"><option>Active</option><option>Archived</option></select></label></div>'), g1 = C('<div class="media-mobile-selection"><span role="status"> </span><button type="button" class="media-outline-button">Actions ↓</button></div>'), v1 = C('<div class="media-library-error" role="alert"><p> </p><button type="button" class="media-outline-button">Retry file details</button> <button type="button" class="media-text-button">Dismiss</button></div>'), b1 = C('<p class="media-loading" role="status">Opening file details…</p>'), y1 = C('<p class="media-browser-note"> </p>'), k1 = C('<div class="media-library-error" role="alert"><p> </p><button type="button" class="media-outline-button">Retry loading media</button></div>'), w1 = C('<div class="media-filter-summary"><span role="status"> </span><button type="button" class="media-text-button">Clear filters</button></div>'), x1 = C("<p>Try another search or clear the filters to browse the library.</p>"), S1 = C('<button type="button" class="media-outline-button">Upload files</button>'), C1 = C('<button type="button" class="media-outline-button">Add video link</button>'), M1 = C("<p> </p><div><!><!></div>", 1), E1 = C('<div class="media-library-empty"><h4> </h4> <!></div>'), N1 = C('<p class="media-loading" role="status">Loading media…</p>'), T1 = C('<button type="button" class="media-outline-button">Load earlier files</button>'), _1 = C('<button type="button" class="media-outline-button"> </button>'), O1 = C('<div class="media-pagination"><!><span> </span><!></div>'), A1 = C('<div class="media-library-panel"><aside aria-label="Browse media"><!> <span class="media-section-label">Library</span> <!> <span class="media-section-label">Collections</span> <!> <!></aside> <section class="media-image-browser" tabindex="-1"><div class="media-browser-heading"><h3> </h3><label class="sr-only">Search media</label><input type="search" maxlength="200" placeholder="Search media"/></div> <!> <div class="media-results-toolbar"><!> <!> <div class="media-view-controls" role="group" aria-label="Media view"><button type="button" aria-label="Grid view">▦ <span>Grid</span></button><button type="button" aria-label="List view">☷ <span>List</span></button></div> <!></div> <!> <!> <!> <!> <!> <!> <!> <!> <!></section></div>'), D1 = C('<div class="media-source-panel" role="tabpanel"><!></div>'), I1 = C('<div class="media-inspector-paging" role="group" aria-label="Browse file details"><button type="button" class="media-outline-button" aria-label="Previous file">←</button> <span role="status"> </span> <button type="button" class="media-outline-button" aria-label="Next file">→</button></div>'), R1 = C('<div class="media-inspector-heading"><h3>File details</h3><button type="button" class="media-outline-button" aria-label="Close file details">×</button></div> <!>', 1), P1 = C('<img class="media-manager-preview" alt=""/>'), B1 = C("<figcaption> </figcaption>"), z1 = C('<div class="image-adjustment-preview writing-document svelte-1sngmk0"><figure class="content-image"><div><img/></div> <!></figure></div>'), F1 = C('<a class="media-outline-button">Download PDF ↗</a>'), L1 = C('<div class="media-document-preview"><span aria-hidden="true">PDF</span><strong> </strong><small> </small><!></div>'), V1 = C('<iframe allow="fullscreen; picture-in-picture" allowfullscreen="" referrerpolicy="strict-origin-when-cross-origin"></iframe>'), j1 = C('<button type="button" aria-label="Preview video"><span aria-hidden="true">▷</span>Preview video</button>'), W1 = C('<div class="media-video-preview"><!></div> <p class="microcopy"> </p>', 1), U1 = C('<div class="media-selected-info"><strong> </strong><small> <!><!></small></div>'), q1 = C('<p class="media-selected-info"> </p>'), K1 = C(`<p class="media-placement-note">Choose several images. Set their order, captions, and alternative text in the
                                    gallery's next step.</p>`), H1 = C('<label>Caption<input maxlength="1000" placeholder="A little context, if it helps"/></label> <label>Display size<select><option>Full content width</option><option>Medium</option><option>Small</option></select></label> <label>When readers select this image <select><option>Open a larger view</option><option>Keep the image in place</option></select></label> <!> <p class="media-placement-note">These image settings apply to this placement only.</p>', 1), J1 = C('<p class="media-placement-note"> </p>'), G1 = C('<label>Alternative text<input maxlength="500" placeholder="Describe what matters in the image"/></label><p class="microcopy">Leave empty for decoration.</p> <!>', 1), Y1 = C('<label>Caption<input maxlength="1000" placeholder="A little context, if it helps"/></label>'), X1 = C('<label> <input maxlength="200"/></label> <!> <p class="media-placement-note"> </p>', 1), Q1 = C("<div><dt>Added</dt><dd> </dd></div>"), Z1 = C('<dl class="media-file-details"><div><dt>Type</dt><dd> </dd></div><!></dl> <p class="media-placement-note">Placement text and presentation are set when you insert this item into content.</p>', 1), $1 = C("<option> </option>"), ek = C('<details class="media-selected-folder"><summary>Organize in a collection</summary><label>Collection<select><option>No collection</option><!></select></label><button type="button" class="media-outline-button"> </button></details> <!>', 1), tk = C('<button type="button" class="media-text-button media-back-to-library">← Back to library</button> <!> <!> <!> <!> <!> <!>', 1), nk = C(`<div class="media-placement-empty"><span aria-hidden="true">▧</span><h3> </h3><p>Select an item to see its details and where it is used. Organize it into a collection
                                whenever you need.</p></div>`), ik = C('<aside class="media-placement" tabindex="-1"><!></aside>'), rk = C(`<div class="media-discard media-upload-discard svelte-1sngmk0" tabindex="-1" role="alertdialog" aria-modal="false"><strong> </strong><p>Saved files stay in your library. Any unfinished files will no longer be available to retry in this
                    batch.</p><div><button type="button" class="media-outline-button"> </button><button type="button" class="media-text-button">Keep current batch</button></div></div>`), sk = C('<p class="media-archived-choice">This item is archived. Existing placements keep working. <button type="button" class="media-text-button">Restore to use</button></p>'), ok = C('· <button type="button" class="media-text-button">Clear selection</button>', 1), ak = C('<p class="media-selection-count" role="status"> <!></p>'), lk = C('<p class="media-inline-error" role="alert"> </p>'), ck = C('<p class="media-saved-notice" role="status"> </p>'), dk = C("<p>Media is shared with this site. Collections do not affect existing links.</p>"), uk = C('<div class="image-dialog-actions"><button type="button" class="button button-secondary"> </button><button class="button button-primary" type="submit"> </button></div>'), fk = C('<div class="media-library-footer"><div><!><!><!></div> <!></div>'), hk = C('<form><!> <!> <div><div class="media-library-main"><!></div> <!></div> <!> <!></form>'), pk = C('<div class="media-heading-actions"><button type="button" class="button button-secondary" data-media-tab="video">Add video link</button><button type="button" class="button" data-media-tab="upload">Add media</button></div>'), mk = C('<div class="page-heading"><div><h1> </h1><p class="muted"> </p></div> <!></div> <section aria-label="Site media library"><!></section>', 1), gk = C('<dialog class="image-dialog media-library-dialog"><!></dialog>');
function vk(n, e) {
  var Bl;
  const t = _s();
  Ti(e, !0);
  const i = (g) => {
    var S = hk(), W = M(S);
    {
      var $ = (Ke) => {
        var _e = t1(), zt = M(_e), ft = y(M(zt)), st = I(ft, !0), ze = y(zt, 2);
        E(() => {
          N(st, c(gi) ? "Edit " + c(Bs) : c(Pe) ? "Choose gallery images" : c(dt) ? m() === "Use featured image" ? "Choose a featured image" : "Choose an image" : c(ae) === "video" ? "Choose a video" : c(ae) === "document" ? "Choose a PDF" : "Choose an image"), D(ze, "aria-label", c(Vt) ? "Stop upload and close media dialog" : "Close media dialog"), ze.disabled = c(Dt) || c(jt) || c(_n);
        }), R("click", ze, Xo), x(Ke, _e);
      };
      _(W, (Ke) => {
        d() || Ke($);
      });
    }
    var Me = y(W, 2);
    {
      var $e = (Ke) => {
        var _e = i1();
        Kn(_e, 21, () => c(Xr), ui, (zt, ft) => {
          var st = n1(), ze = I(st, !0);
          E(() => {
            D(st, "id", t + "-media-tab-" + c(ft)), D(st, "data-media-tab", c(ft)), st.disabled = c(ce), D(st, "aria-selected", c(re) === c(ft)), D(st, "aria-controls", t + "-media-panel-" + c(ft)), D(st, "tabindex", c(re) === c(ft) ? 0 : -1), N(ze, c(ft) === "library" ? "Library" : c(ft) === "upload" ? "Upload files" : "Video link");
          }), R("click", st, () => tr(c(ft))), x(zt, st);
        }), R("keydown", _e, nh), x(Ke, _e);
      };
      _(Me, (Ke) => {
        (!d() || c(re) !== "library") && Ke($e);
      });
    }
    var Be = y(Me, 2);
    let Vn;
    var Vs = M(Be), Qo = M(Vs);
    {
      var Zr = (Ke) => {
        var _e = A1(), zt = M(_e);
        let ft;
        var st = M(zt);
        {
          var ze = (q) => {
            var X = r1(), Q = y(M(X)), ge = I(Q, !0);
            E(() => {
              D(X, "aria-expanded", c(hn)), N(ge, c(hn) ? "−" : "+");
            }), R("click", X, () => {
              v(hn, !c(hn));
            }), x(q, X);
          };
          _(st, (q) => {
            d() && q(ze);
          });
        }
        var xt = y(st, 4);
        {
          var jn = (q) => {
            var X = l1(), Q = nt(X);
            Kn(Q, 17, () => kl, ui, (pe, ot) => {
              var xe = Z(() => ph(c(ot), 2));
              let We = () => c(xe)[0], at = () => c(xe)[1];
              var vt = o1();
              let vn;
              var Qn = M(vt), rr = I(Qn, !0), sr = y(Qn);
              {
                var Nr = (ci) => {
                  var En = s1(), or = I(En, !0);
                  E(() => N(or, c(zn)[We()])), x(ci, En);
                };
                _(sr, (ci) => {
                  c(zn) && ci(Nr);
                });
              }
              E(() => {
                vn = kn(vt, 1, "media-shortcut", null, vn, { active: c(Wo) === We() }), D(vt, "aria-label", at()), vt.disabled = c(ce), D(vt, "aria-pressed", c(Wo) === We()), N(rr, at());
              }), R("click", vt, () => Ml(We())), x(pe, vt);
            });
            var ge = y(Q, 2);
            {
              var be = (pe) => {
                var ot = a1(), xe = I(ot);
                E((We) => N(xe, `${We ?? ""} of originals, including archives`), [() => zr(c(zn).bytes)]), x(pe, ot);
              };
              _(ge, (pe) => {
                c(zn) && pe(be);
              });
            }
            x(q, X);
          }, ln = (q) => {
            var X = c1(), Q = nt(X);
            let ge;
            var be = I(Q, !0), pe = y(Q, 2);
            {
              var ot = (at) => {
                var vt = ad();
                let vn;
                var Qn = I(vt, !0);
                E(() => {
                  D(vt, "aria-pressed", c(me).kind === "page"), vt.disabled = c(ce), vn = kn(vt, 1, "", null, vn, { active: c(me).kind === "page" }), N(Qn, "Used in this " + c(K));
                }), R("click", vt, () => er({ kind: "page" })), x(at, vt);
              };
              _(pe, (at) => {
                var vt;
                !d() && ((vt = e.config.page) == null ? void 0 : vt.version) > 0 && at(ot);
              });
            }
            var xe = y(pe, 2);
            let We;
            E(() => {
              D(Q, "aria-pressed", c(me).kind === "all"), Q.disabled = c(ce), ge = kn(Q, 1, "", null, ge, { active: c(me).kind === "all" }), N(be, c(yl)), D(xe, "aria-pressed", c(me).kind === "unfiled"), xe.disabled = c(ce), We = kn(xe, 1, "", null, We, { active: c(me).kind === "unfiled" });
            }), R("click", Q, () => er({ kind: "all" })), R("click", xe, () => er({ kind: "unfiled" })), x(q, X);
          };
          _(xt, (q) => {
            d() ? q(jn) : q(ln, -1);
          });
        }
        var Wn = y(xt, 4);
        Kn(Wn, 17, () => c(Ze), ui, (q, X) => {
          var Q = d1();
          let ge;
          var be = M(Q), pe = I(be, !0), ot = y(be), xe = I(ot, !0);
          E(() => {
            D(Q, "aria-pressed", c(me).kind === "folder" && c(me).id === c(X).id), Q.disabled = c(ce), ge = kn(Q, 1, "", null, ge, { active: c(me).kind === "folder" && c(me).id === c(X).id }), N(pe, c(X).name), D(ot, "title", c(gt) === "archived" ? "Archived media in this collection" : "Active media in this collection"), N(xe, c(gt) === "archived" ? c(X).archivedCount ?? 0 : c(X).count ?? 0);
          }), R("click", Q, () => er({ kind: "folder", id: c(X).id })), x(q, Q);
        });
        var Mr = y(Wn, 2);
        Qy(Mr, { get standalone() {
          return d();
        }, get media() {
          return e.media;
        }, get instanceId() {
          return t;
        }, get activeFolder() {
          return c(Ps);
        }, get busy() {
          return c(ce);
        }, get folderBusy() {
          return c(Dt);
        }, get folderError() {
          return c(le);
        }, loadFolders: ri, folderAction: Yf, deleteCollection: Kf, get newFolderName() {
          return c(Et);
        }, set newFolderName(q) {
          v(Et, q, !0);
        }, get renameFolderName() {
          return c(It);
        }, set renameFolderName(q) {
          v(It, q, !0);
        } });
        var ir = y(zt, 2), Er = M(ir), et = M(Er), Nt = I(et, !0), Wt = y(et), oi = y(Wt), ai = y(Er, 2);
        {
          var vi = (q) => {
            var X = u1();
            Kn(X, 20, () => [["all", "All"], ["image", "Images"], ["video", "Videos"], ["document", "PDFs"]], ui, (Q, ge) => {
              var be = ad(), pe = I(be, !0);
              E(() => {
                D(be, "aria-pressed", c(Le) === ge[0]), be.disabled = c(ce), N(pe, ge[1]);
              }), R("click", be, () => eh(ge[0])), x(Q, be);
            }), x(q, X);
          };
          _(ai, (q) => {
            c(ae) === "all" && q(vi);
          });
        }
        var Xn = y(ai, 2);
        {
          const q = (X) => {
            var Q = f1(), ge = nt(Q), be = y(M(ge)), pe = M(be);
            pe.value = pe.__value = "all";
            var ot = y(pe);
            ot.value = ot.__value = "unused";
            var xe = y(ot);
            xe.value = xe.__value = "history";
            var We = y(xe);
            We.value = We.__value = "live";
            var at;
            zi(be);
            var vt = y(ge, 2), vn = y(M(vt)), Qn = M(vn);
            Qn.value = Qn.__value = "newest";
            var rr = y(Qn);
            rr.value = rr.__value = "oldest";
            var sr = y(rr);
            sr.value = sr.__value = "name";
            var Nr = y(sr);
            Nr.value = Nr.__value = "size";
            var ci;
            zi(vn), E(() => {
              be.disabled = c(ce), at !== (at = c(Rt)) && (be.value = (be.__value = at) ?? "", Dr(be, at)), vn.disabled = c(ce), ci !== (ci = c(Xt)) && (vn.value = (vn.__value = ci) ?? "", Dr(vn, ci));
            }), R("change", be, (En) => Jo("usage", En.currentTarget.value)), R("change", vn, (En) => Jo("sort", En.currentTarget.value)), x(X, Q);
          };
          var li = M(Xn);
          {
            var $o = (X) => {
              var Q = h1(), ge = M(Q), be = I(ge), pe = y(ge, 2), ot = I(pe, !0);
              E(() => {
                D(ge, "aria-controls", t + "-filters"), D(ge, "aria-expanded", c(Tn)), N(be, `Filters${c(gt) === "archived" || c(Rt) !== "all" || c(Xt) !== "newest" ? " •" : ""}`), pe.disabled = c(ce), D(pe, "aria-pressed", c(Pt)), N(ot, c(Pt) ? "Finish selection" : "Select files");
              }), R("click", ge, () => {
                v(Tn, !c(Tn));
              }), R("click", pe, Ff), x(X, Q);
            };
            _(li, (X) => {
              d() && X($o);
            });
          }
          var qs = y(li, 2);
          {
            var ea = (X) => {
              var Q = p1(), ge = M(Q);
              q(ge), x(X, Q);
            };
            _(qs, (X) => {
              d() || X(ea);
            });
          }
          var Ks = y(qs, 2), ve = M(Ks), Fe = y(ve), tt = y(Ks, 2);
          {
            var St = (X) => {
              var Q = m1(), ge = M(Q);
              q(ge);
              var be = y(ge, 2), pe = y(M(be)), ot = M(pe);
              ot.value = ot.__value = "active";
              var xe = y(ot);
              xe.value = xe.__value = "archived";
              var We;
              zi(pe), E(() => {
                D(Q, "id", t + "-filters"), D(Q, "hidden", !c(Tn)), pe.disabled = c(ce), We !== (We = c(gt)) && (pe.value = (pe.__value = We) ?? "", Dr(pe, We));
              }), R("change", pe, (at) => Jo("status", at.currentTarget.value)), x(X, Q);
            };
            _(tt, (X) => {
              d() && X(St);
            });
          }
          E(() => {
            D(ve, "aria-pressed", c(On) === "grid"), D(Fe, "aria-pressed", c(On) === "list");
          }), R("click", ve, () => Tl("grid")), R("click", Fe, () => Tl("list"));
        }
        var ht = y(Xn, 2);
        {
          var He = (q) => {
            var X = g1(), Q = M(X), ge = I(Q), be = y(Q);
            E(() => {
              N(ge, `${c(mn).length ?? ""} selected`), D(be, "aria-controls", t + "-selected-files");
            }), R("click", be, zf), x(q, X);
          };
          _(ht, (q) => {
            d() && c(Pt) && q(He);
          });
        }
        var Oe = y(ht, 2);
        {
          var Ve = (q) => {
            var X = v1(), Q = M(X), ge = I(Q, !0), be = y(Q), pe = y(be, 2);
            E(() => N(ge, c(Ae))), R("click", be, Cl), R("click", pe, $i), x(q, X);
          }, he = (q) => {
            var X = b1();
            x(q, X);
          };
          _(Oe, (q) => {
            c(Ae) ? q(Ve) : c(De) && q(he, 1);
          });
        }
        var Ee = y(Oe, 2);
        {
          var Je = (q) => {
            var X = y1(), Q = I(X);
            E(() => N(Q, `Media used in the saved draft or live version of this ${c(K) ?? ""}. New
                                    placements appear here after saving.`)), x(q, X);
          };
          _(Ee, (q) => {
            c(me).kind === "page" && q(Je);
          });
        }
        var je = y(Ee, 2);
        {
          var Mn = (q) => {
            var X = k1(), Q = M(X), ge = I(Q, !0), be = y(Q);
            E(() => N(ge, c(Ye))), R("click", be, () => {
              var pe;
              return Bt(!0, c(Jt), ((pe = c(A)) == null ? void 0 : pe.id) || c(De));
            }), x(q, X);
          };
          _(je, (q) => {
            c(Ye) && q(Mn);
          });
        }
        var Ft = y(je, 2);
        {
          var gn = (q) => {
            var X = w1(), Q = M(X), ge = I(Q), be = y(Q);
            E((pe) => N(ge, `${c(pn) ?? ""}
                                        ${c(pn) === 1 ? "result" : "results"}${pe ?? ""}${c(gt) === "archived" ? " · Archived" : ""}${c(Rt) === "unused" ? " · Unused" : c(Rt) === "history" ? " · Kept for revision history" : c(Rt) === "live" ? " · Used in live content" : ""}`), [() => c(At).trim() ? " for “" + c(At).trim() + "”" : ""]), R("click", be, Pf), x(q, X);
          };
          _(Ft, (q) => {
            c(Uo) && !c(Gt) && !c(Ye) && q(gn);
          });
        }
        var Lt = y(Ft, 2);
        {
          var bi = (q) => {
            var X = E1(), Q = M(X), ge = I(Q, !0), be = y(Q, 2);
            {
              var pe = (xe) => {
                var We = x1();
                x(xe, We);
              }, ot = (xe) => {
                var We = M1(), at = nt(We), vt = I(at, !0), vn = y(at), Qn = M(vn);
                {
                  var rr = (En) => {
                    var or = S1();
                    R("click", or, () => tr("upload")), x(En, or);
                  };
                  _(Qn, (En) => {
                    c(ae) !== "video" && En(rr);
                  });
                }
                var sr = y(Qn);
                {
                  var Nr = (En) => {
                    var or = C1();
                    R("click", or, () => tr("video")), x(En, or);
                  }, ci = Z(() => ["all", "video"].includes(c(ae)));
                  _(sr, (En) => {
                    c(ci) && En(Nr);
                  });
                }
                E(() => N(vt, c(ae) === "video" ? "Add a YouTube or Vimeo link to get started." : "Upload a file to use it across your site.")), x(xe, We);
              };
              _(be, (xe) => {
                c(Uo) ? xe(pe) : xe(ot, -1);
              });
            }
            E((xe) => N(ge, xe), [() => c(At).trim() ? "No media matches your search." : c(gt) === "archived" ? "No archived media here." : c(me).kind === "page" ? "No media saved on this " + c(K) + " yet." : c(Uo) ? "No matching media." : "Your library is empty."]), x(q, X);
          };
          _(Lt, (q) => {
            !c(Gt) && !c(Ye) && !c(it).length && q(bi);
          });
        }
        var Pi = y(Lt, 2);
        {
          let q = Z(() => d() && c(Pt));
          A0(Pi, { get items() {
            return c(it);
          }, get view() {
            return c(On);
          }, get standalone() {
            return d();
          }, get bulk() {
            return c(q);
          }, get busy() {
            return c(ce);
          }, get excludedIds() {
            return p();
          }, get multiple() {
            return c(Pe);
          }, isSelected: Nf, onchoose: (X, Q) => Fs(X, !1, d() && Q.detail === 0) });
        }
        var Un = y(Pi, 2);
        {
          var $r = (q) => {
            var X = N1();
            x(q, X);
          };
          _(Un, (q) => {
            c(Gt) && q($r);
          });
        }
        var es = y(Un, 2);
        {
          var Hs = (q) => {
            var X = O1(), Q = M(X);
            {
              var ge = (We) => {
                var at = T1();
                E(() => at.disabled = c(Gt) || c(ce)), R("click", at, El), x(We, at);
              };
              _(Q, (We) => {
                c(qo) && We(ge);
              });
            }
            var be = y(Q), pe = I(be), ot = y(be);
            {
              var xe = (We) => {
                var at = _1(), vt = I(at, !0);
                E(() => {
                  at.disabled = c(Gt) || c(ce), N(vt, c(Gt) ? "Loading…" : "Load more");
                }), R("click", at, () => Bt(!1)), x(We, at);
              };
              _(ot, (We) => {
                c(Ko) && We(xe);
              });
            }
            E(() => N(pe, `${(c(Jt) > 0 ? c(Jt) + 1 + "–" + c(Jn) : c(it).length) ?? ""} of ${c(pn) ?? ""}
                                        items`)), x(q, X);
          };
          _(es, (q) => {
            c(it).length && q(Hs);
          });
        }
        rn(ir, (q) => v(z, q), () => c(z)), E(() => {
          D(_e, "id", t + "-media-panel-library"), D(_e, "role", d() ? "region" : "tabpanel"), D(_e, "aria-label", d() ? "Browse files" : void 0), D(_e, "aria-labelledby", d() ? void 0 : t + "-media-tab-library"), ft = kn(zt, 1, "media-folder-sidebar", null, ft, { collapsed: d() && !c(hn) }), D(ir, "aria-label", c(wl)), N(Nt, c(wl)), D(Wt, "for", t + "-media-image-search"), D(oi, "id", t + "-media-image-search"), bs(oi, c(At));
        }), R("input", oi, Bf), R("keydown", oi, (q) => {
          q.key === "Enter" && (q.preventDefault(), Bt(!0));
        }), x(Ke, _e);
      }, js = (Ke) => {
        var _e = D1(), zt = M(_e);
        {
          var ft = (ze) => {
            {
              let xt = Z(() => d() ? [] : c(Pe) ? c(rt).map((ln) => ln.id) : c(A) ? [c(A).id] : []), jn = Z(() => c(Pe) ? null : Il);
              rn(Hy(ze, { get kind() {
                return c(ae);
              }, get busy() {
                return c(ce);
              }, get checkingSession() {
                return c(Mt);
              }, get folders() {
                return c(Ze);
              }, get excludedIds() {
                return p();
              }, onduplicate: Dl, get items() {
                return c(kt);
              }, get selectedIds() {
                return c(xt);
              }, onfiles: Qf, onstop: Yo, onretry: () => Dl(), onclear: Zf, onview: Il, get onreview() {
                return c(jn);
              }, get continueLabel() {
                return c(lt);
              }, get collectionId() {
                return c(ii);
              }, set collectionId(ln) {
                v(ii, ln, !0);
              } }), (ln) => v(fe, ln, !0), () => c(fe));
            }
          }, st = (ze) => {
            rn(x0(ze, { get busy() {
              return c(ce);
            }, onsave: $f, get url() {
              return c(Ht);
            }, set url(xt) {
              v(Ht, xt, !0);
            }, get name() {
              return c(ke);
            }, set name(xt) {
              v(ke, xt, !0);
            } }), (xt) => v(Ct, xt, !0), () => c(Ct));
          };
          _(zt, (ze) => {
            c(re) === "upload" ? ze(ft) : ze(st, -1);
          });
        }
        E(() => {
          D(_e, "id", t + "-media-panel-" + c(re)), D(_e, "aria-labelledby", t + "-media-tab-" + c(re));
        }), x(Ke, _e);
      };
      _(Qo, (Ke) => {
        c(re) === "library" ? Ke(Zr) : Ke(js, -1);
      });
    }
    var Zo = y(Vs, 2);
    {
      var nr = (Ke) => {
        {
          let _e = Z(() => t + "-selected-files"), zt = Z(() => c(Ln) ? "Some selected files changed. Your selection is still here. Reload the library and review them before retrying." : c(An)), ft = Z(() => c(gt) === "archived"), st = Z(() => !!B());
          p0(Ke, { get id() {
            return c(_e);
          }, get selected() {
            return c(mn);
          }, get visibleCount() {
            return c(it).length;
          }, get limit() {
            return Vr;
          }, get folders() {
            return c(Ze);
          }, get busy() {
            return c(ce);
          }, get conflict() {
            return c(Ln);
          }, get error() {
            return c(zt);
          }, get archived() {
            return c(ft);
          }, get galleryAvailable() {
            return c(st);
          }, get canCreateGallery() {
            return c(vl);
          }, onback: Nl, onselectvisible: Vf, onclear: si, onbatch: jf, oncreategallery: Uf, onreload: Wf, get panel() {
            return c(oe);
          }, set panel(ze) {
            v(oe, ze, !0);
          }, get folder() {
            return c(Sr);
          }, set folder(ze) {
            v(Sr, ze, !0);
          } });
        }
      }, Ws = (Ke) => {
        var _e = ik(), zt = M(_e);
        {
          var ft = (ze) => {
            var xt = tk(), jn = nt(xt), ln = y(jn, 2);
            {
              var Wn = (ve) => {
                var Fe = R1(), tt = nt(Fe), St = y(M(tt)), ht = y(tt, 2);
                {
                  var He = (Oe) => {
                    var Ve = I1(), he = M(Ve), Ee = y(he, 2), Je = I(Ee), je = y(Ee, 2);
                    E(() => {
                      he.disabled = c(ce) || c(Gt) || c(Yn) === 0 && !c(qo), N(Je, `${c(Jt) + c(Yn) + 1} of ${c(pn) ?? ""}`), je.disabled = c(ce) || c(Gt) || !c(Df);
                    }), R("click", he, () => Sl(-1)), R("click", je, () => Sl(1)), x(Oe, Ve);
                  };
                  _(ht, (Oe) => {
                    c(Yn) >= 0 && c(pn) > 1 && Oe(He);
                  });
                }
                E(() => St.disabled = c(ce)), R("click", St, Rf), x(ve, Fe);
              };
              _(ln, (ve) => {
                d() && ve(Wn);
              });
            }
            var Mr = y(ln, 2);
            {
              var ir = (ve) => {
                var Fe = Js(), tt = nt(Fe);
                {
                  var St = (He) => {
                    var Oe = P1();
                    E(() => {
                      var Ve;
                      return D(Oe, "src", d() ? ((Ve = c(A)) == null ? void 0 : Ve.previewSrc) || c(Y) : c(Y));
                    }), ar("load", Oe, bl), x(He, Oe);
                  }, ht = (He) => {
                    var Oe = z1();
                    let Ve;
                    var he = M(Oe), Ee = M(he);
                    let Je;
                    var je = I(Ee), Mn = y(Ee, 2);
                    {
                      var Ft = (gn) => {
                        var Lt = B1(), bi = I(Lt, !0);
                        E(() => N(bi, c(fn))), x(gn, Lt);
                      };
                      _(Mn, (gn) => {
                        c(fn) && gn(Ft);
                      });
                    }
                    E(() => {
                      Ve = ta(Oe, "", Ve, { "--preview-max-width": c(Gn) ? 180 * c(_f) + "px" : "100%" }), D(he, "data-size", c(Bn)), D(he, "data-rotation", c(wt).rotation || void 0), D(he, "data-flip-x", c(wt).flipX ? "true" : void 0), D(he, "data-flip-y", c(wt).flipY ? "true" : void 0), D(he, "data-image-align", c(wt).imageAlign === "center" ? void 0 : c(wt).imageAlign), ta(he, c(wt).width === null ? void 0 : "--image-width:" + c(wt).width + "%"), Je = kn(Ee, 1, "image-frame", null, Je, { "has-dimensions": c(Gn) }), ta(Ee, c(Gn) ? "--image-aspect:" + c(U) + " / " + c(Ce) + ";--image-ratio:" + c(U) / c(Ce) : void 0), D(je, "src", c(Y)), D(je, "alt", c(Ot));
                    }), ar("load", je, bl), x(He, Oe);
                  };
                  _(tt, (He) => {
                    d() || c(dt) ? He(St) : He(ht, -1);
                  });
                }
                x(ve, Fe);
              }, Er = (ve) => {
                var Fe = L1(), tt = y(M(Fe)), St = I(tt, !0), ht = y(tt), He = I(ht, !0), Oe = y(ht);
                {
                  var Ve = (he) => {
                    var Ee = F1();
                    E(() => {
                      D(Ee, "href", c(Y)), D(Ee, "download", c(Qe) || !0);
                    }), x(he, Ee);
                  };
                  _(Oe, (he) => {
                    (!d() || typeof e.media.updateItem != "function") && he(Ve);
                  });
                }
                E((he) => {
                  N(St, c(we) || c(Qe)), N(He, he);
                }, [() => zr(c(yt))]), x(ve, Fe);
              }, et = (ve) => {
                var Fe = W1(), tt = nt(Fe), St = M(tt);
                {
                  var ht = (he) => {
                    var Ee = V1();
                    E(() => {
                      D(Ee, "src", c(A).embedUrl), D(Ee, "title", c(we) || "Video preview");
                    }), x(he, Ee);
                  }, He = (he) => {
                    var Ee = j1();
                    E(() => {
                      var Je;
                      return Ee.disabled = c(ce) || !((Je = c(A)) != null && Je.embedUrl);
                    }), R("click", Ee, () => {
                      v(Re, !0);
                    }), x(he, Ee);
                  };
                  _(St, (he) => {
                    var Ee;
                    c(Re) && ((Ee = c(A)) != null && Ee.embedUrl) ? he(ht) : he(He, -1);
                  });
                }
                var Oe = y(tt, 2), Ve = I(Oe);
                E(() => {
                  var he;
                  return N(Ve, `${((he = c(A)) == null ? void 0 : he.provider) === "vimeo" ? "Vimeo" : "YouTube"} video. The player loads only when
                                you preview it.`);
                }), x(ve, Fe);
              };
              _(Mr, (ve) => {
                c(Qt) === "image" ? ve(ir) : c(Qt) === "document" ? ve(Er, 1) : c(Qt) === "video" && ve(et, 2);
              });
            }
            var Nt = y(Mr, 2);
            {
              var Wt = (ve) => {
                var Fe = U1(), tt = M(Fe), St = I(tt, !0), ht = y(tt), He = M(ht), Oe = y(He);
                {
                  var Ve = (Je) => {
                    var je = uo();
                    E(() => N(je, `· ${c(A).width ?? ""} × ${c(A).height ?? ""}`)), x(Je, je);
                  };
                  _(Oe, (Je) => {
                    c(Qt) === "image" && Je(Ve);
                  });
                }
                var he = y(Oe);
                {
                  var Ee = (Je) => {
                    var je = uo();
                    E((Mn) => N(je, `· ${Mn ?? ""}`), [() => zr(c(A).bytes)]), x(Je, je);
                  };
                  _(he, (Je) => {
                    c(Qt) !== "video" && Je(Ee);
                  });
                }
                E((Je) => {
                  N(St, c(A).name), N(He, Je);
                }, [() => fo(c(A))]), x(ve, Fe);
              }, oi = (ve) => {
                var Fe = q1(), tt = I(Fe);
                E(() => N(tt, `Current ${c(K) ?? ""} ${c(Bs) ?? ""}`)), x(ve, Fe);
              };
              _(Nt, (ve) => {
                c(A) ? ve(Wt) : ve(oi, -1);
              });
            }
            var ai = y(Nt, 2);
            {
              var vi = (ve) => {
                od(ve, { get usages() {
                  return c(A).usages;
                }, editUrl: If });
              };
              _(ai, (ve) => {
                d() && c(A) && ve(vi);
              });
            }
            var Xn = y(ai, 2);
            {
              var li = (ve) => {
                var Fe = Js(), tt = nt(Fe);
                {
                  var St = (Oe) => {
                    var Ve = K1();
                    x(Oe, Ve);
                  }, ht = (Oe) => {
                    var Ve = G1(), he = nt(Ve), Ee = y(M(he)), Je = y(he, 3);
                    {
                      var je = (Ft) => {
                        var gn = H1(), Lt = nt(gn), bi = y(M(Lt)), Pi = y(Lt, 2), Un = y(M(Pi)), $r = M(Un);
                        $r.value = $r.__value = "full";
                        var es = y($r);
                        es.value = es.__value = "medium";
                        var Hs = y(es);
                        Hs.value = Hs.__value = "small";
                        var q;
                        zi(Un);
                        var X = y(Pi, 2), Q = y(M(X)), ge = M(Q);
                        ge.value = ge.__value = "enlarge";
                        var be = y(ge);
                        be.value = be.__value = "inline";
                        var pe;
                        zi(Q);
                        var ot = y(X, 2);
                        Z0(ot, { get disabled() {
                          return c(ce);
                        }, get canRotate() {
                          return c(Gn);
                        }, get value() {
                          return c(wt);
                        }, set value(xe) {
                          v(wt, xe);
                        }, get size() {
                          return c(Bn);
                        }, set size(xe) {
                          v(Bn, xe, !0);
                        } }), E(() => {
                          bi.disabled = c(ce), Un.disabled = c(ce), q !== (q = c(Bn)) && (Un.value = (Un.__value = q) ?? "", Dr(Un, q)), Q.disabled = c(ce), pe !== (pe = c(Ai) ? "enlarge" : "inline") && (Q.value = Q.__value = pe, Dr(Q, pe));
                        }), $n(bi, () => c(fn), (xe) => v(fn, xe)), R("change", Un, (xe) => {
                          v(Bn, xe.currentTarget.value, !0), v(wt, { ...c(wt), width: null });
                        }), R("change", Q, (xe) => v(Ai, xe.currentTarget.value === "enlarge")), x(Ft, gn);
                      }, Mn = (Ft) => {
                        var gn = J1(), Lt = I(gn, !0);
                        E(() => N(Lt, m() === "Use featured image" ? "Used as this post’s header and card thumbnail. The library original stays unchanged." : "The image is reused without changing its other placements.")), x(Ft, gn);
                      };
                      _(Je, (Ft) => {
                        c(dt) ? Ft(Mn, -1) : Ft(je);
                      });
                    }
                    E(() => Ee.disabled = c(ce)), $n(Ee, () => c(Ot), (Ft) => v(Ot, Ft)), x(Oe, Ve);
                  }, He = (Oe) => {
                    var Ve = X1(), he = nt(Ve), Ee = M(he), Je = y(Ee), je = y(he, 2);
                    {
                      var Mn = (Lt) => {
                        var bi = Y1(), Pi = y(M(bi));
                        E(() => Pi.disabled = c(ce)), $n(Pi, () => c(fn), (Un) => v(fn, Un)), x(Lt, bi);
                      };
                      _(je, (Lt) => {
                        c(Qt) === "video" && Lt(Mn);
                      });
                    }
                    var Ft = y(je, 2), gn = I(Ft, !0);
                    E(() => {
                      N(Ee, c(Qt) === "document" ? "Link text" : "Video title"), Je.disabled = c(ce), D(Je, "placeholder", c(Qe)), N(gn, c(Qt) === "document" ? "Readers get a clear download card with the document name and size." : "The video is embedded responsively. Title and caption apply to this placement.");
                    }), $n(Je, () => c(we), (Lt) => v(we, Lt)), x(Oe, Ve);
                  };
                  _(tt, (Oe) => {
                    c(Qt) === "image" && c(Pe) ? Oe(St) : c(Qt) === "image" ? Oe(ht, 1) : Oe(He, -1);
                  });
                }
                x(ve, Fe);
              }, $o = (ve) => {
                var Fe = Js(), tt = nt(Fe);
                vh(tt, () => c(A).id + ":" + c(A).version, (St) => {
                  {
                    let ht = Z(() => d() ? qf : null);
                    rn(G0(St, { get moving() {
                      return c(jt);
                    }, get item() {
                      return c(A);
                    }, get media() {
                      return e.media;
                    }, onupdated: _l, get ondeleted() {
                      return c(ht);
                    }, onreload: Hf, ondirtychange: (He) => {
                      v(Sn, He, !0);
                    }, onbusychange: Af }), (He) => v(Cn, He, !0), () => c(Cn));
                  }
                }), x(ve, Fe);
              }, qs = (ve) => {
                var Fe = Z1(), tt = nt(Fe), St = M(tt), ht = y(M(St)), He = I(ht, !0), Oe = y(St);
                {
                  var Ve = (he) => {
                    var Ee = Q1(), Je = y(M(Ee)), je = I(Je, !0);
                    E((Mn) => N(je, Mn), [() => new Intl.DateTimeFormat(void 0, { dateStyle: "medium" }).format(new Date(c(A).createdAt))]), x(he, Ee);
                  };
                  _(Oe, (he) => {
                    c(A).createdAt && he(Ve);
                  });
                }
                E((he) => N(He, he), [() => c(Qt) === "video" ? fo(c(A)) : c(A).mimeType]), x(ve, Fe);
              };
              _(Xn, (ve) => {
                d() ? c(A) && typeof e.media.updateItem == "function" ? ve($o, 1) : c(A) && ve(qs, 2) : ve(li);
              });
            }
            var ea = y(Xn, 2);
            {
              var Ks = (ve) => {
                var Fe = ek(), tt = nt(Fe), St = y(M(tt)), ht = y(M(St)), He = M(ht);
                He.value = He.__value = "";
                var Oe = y(He);
                Kn(Oe, 17, () => c(Ze), ui, (je, Mn) => {
                  var Ft = $1(), gn = I(Ft, !0), Lt = {};
                  E(() => {
                    N(gn, c(Mn).name), Lt !== (Lt = c(Mn).id) && (Ft.value = (Ft.__value = Lt) ?? "");
                  }), x(je, Ft);
                }), zi(ht);
                var Ve = y(St), he = I(Ve, !0), Ee = y(tt, 2);
                {
                  var Je = (je) => {
                    od(je, { get usages() {
                      return c(A).usages;
                    } });
                  };
                  _(Ee, (je) => {
                    d() || je(Je);
                  });
                }
                E(() => {
                  ht.disabled = c(ce) || c(Sn) || c(A).archived, Ve.disabled = c(ce) || c(Sn) || c(A).archived || c(tn) === (c(A).folderId || ""), N(he, c(jt) ? "Saving…" : "Update collection");
                }), ld(ht, () => c(tn), (je) => v(tn, je)), R("click", Ve, Xf), x(ve, Fe);
              };
              _(ea, (ve) => {
                c(A) && ve(Ks);
              });
            }
            R("click", jn, Nl), x(ze, xt);
          }, st = (ze) => {
            var xt = nk(), jn = y(M(xt)), ln = I(jn, !0);
            E(() => N(ln, d() ? "Media details" : "Choose your " + (c(ae) === "document" ? "PDF" : c(ae) === "video" ? "video" : "image"))), x(ze, xt);
          };
          _(zt, (ze) => {
            c(Y) ? ze(ft) : ze(st, -1);
          });
        }
        rn(_e, (ze) => v(V, ze), () => c(V)), E(() => D(_e, "aria-label", d() ? "Media details" : c(Qt) === "image" ? "Image placement" : "Media placement")), x(Ke, _e);
      };
      _(Zo, (Ke) => {
        c(re) === "library" && d() && c(Pt) ? Ke(nr) : c(re) === "library" && (!d() || c(Y)) && Ke(Ws, 1);
      });
    }
    var Cr = y(Be, 2);
    {
      var Us = (Ke) => {
        var _e = rk(), zt = M(_e), ft = I(zt, !0), st = y(zt), ze = y(st), xt = M(ze), jn = I(xt, !0), ln = y(xt);
        rn(_e, (Wn) => v(Se, Wn), () => c(Se)), E(() => {
          D(_e, "aria-describedby", t + "-upload-discard-description"), D(_e, "aria-label", c(ye).title), N(ft, c(ye).title), D(st, "id", t + "-upload-discard-description"), N(jn, c(ye).label);
        }), R("keydown", _e, (Wn) => {
          Wn.key === "Escape" && (Wn.preventDefault(), Wn.stopPropagation(), Go());
        }), R("click", xt, Gf), R("click", ln, Go), x(Ke, _e);
      };
      _(Cr, (Ke) => {
        c(ye) && Ke(Us);
      });
    }
    var ah = y(Cr, 2);
    {
      var lh = (Ke) => {
        var _e = fk(), zt = M(_e), ft = M(zt);
        {
          var st = (et) => {
            var Nt = sk(), Wt = y(M(Nt));
            E(() => Wt.disabled = c(ce)), R("click", Wt, Jf), x(et, Nt);
          };
          _(ft, (et) => {
            c(Ii) && et(st);
          });
        }
        var ze = y(ft);
        {
          var xt = (et) => {
            var Nt = ak(), Wt = M(Nt), oi = y(Wt);
            {
              var ai = (vi) => {
                var Xn = ok(), li = y(nt(Xn));
                E(() => li.disabled = c(ce)), R("click", li, () => {
                  v(rt, []);
                }), x(vi, Xn);
              };
              _(oi, (vi) => {
                c(rt).length && vi(ai);
              });
            }
            E(() => N(Wt, `${c(rt).length ?? ""} of ${c(Fn) ?? ""} images selected`)), x(et, Nt);
          };
          _(ze, (et) => {
            c(Pe) && et(xt);
          });
        }
        var jn = y(ze);
        {
          var ln = (et) => {
            var Nt = lk(), Wt = I(Nt, !0);
            E(() => N(Wt, c(Ne))), x(et, Nt);
          }, Wn = (et) => {
            var Nt = ck(), Wt = I(Nt, !0);
            E(() => N(Wt, c(Ie))), x(et, Nt);
          }, Mr = (et) => {
            var Nt = dk();
            x(et, Nt);
          };
          _(jn, (et) => {
            c(Ne) ? et(ln) : c(Ie) ? et(Wn, 1) : et(Mr, -1);
          });
        }
        var ir = y(zt, 2);
        {
          var Er = (et) => {
            var Nt = uk(), Wt = M(Nt), oi = I(Wt, !0), ai = y(Wt), vi = I(ai, !0);
            E(() => {
              var Xn, li;
              Wt.disabled = c(Dt) || c(jt) || c(_n), N(oi, c(Vt) ? "Stop and close" : "Cancel"), ai.disabled = c(ce) || !c(Pe) && c(re) !== "library" || (c(Pe) ? !c(rt).length : !c(Y)) || ((Xn = c(A)) == null ? void 0 : Xn.archived) && !c(gi) && ((li = b()) == null ? void 0 : li.src) !== c(Y), N(vi, c(Pe) ? "Add " + c(rt).length + " " + (c(rt).length === 1 ? "image" : "images") : c(dt) ? m() : c(gi) ? "Save " + c(Bs) + " details" : "Insert " + c(Bs));
            }), R("click", Wt, Xo), x(et, Nt);
          };
          _(ir, (et) => {
            d() || et(Er);
          });
        }
        x(Ke, _e);
      };
      _(ah, (Ke) => {
        (!d() || c(Ne) || c(Ie)) && Ke(lh);
      });
    }
    E(() => {
      D(S, "aria-busy", c(ce)), Vn = kn(Be, 1, "media-library-body", null, Vn, { "without-placement": c(re) !== "library" || d() && !c(Y) && !c(Pt) });
    }), ar("submit", S, th), x(g, S);
  };
  let r = ne(e, "editor", 3, null), s = ne(e, "index", 3, null), o = ne(e, "position", 3, null), a = ne(e, "range", 3, null), l = ne(e, "onclose", 3, () => {
  }), d = ne(e, "standalone", 3, !1), u = ne(e, "onSelectImage", 3, null), f = ne(e, "onSelectImages", 3, null), h = ne(e, "maxSelection", 3, ro), p = ne(e, "excludedIds", 19, () => []), m = ne(e, "selectionLabel", 3, "Use featured image"), b = ne(e, "initialImage", 3, null), k = ne(e, "kind", 3, "image"), w = ne(e, "initialSource", 3, ""), B = ne(e, "onCreateGallery", 3, null), L = ne(e, "initialLocation", 3, null), j = ne(e, "onlocationchange", 3, null), te = ne(e, "oninspectorbusychange", 3, null);
  const K = Z(() => e.config.mediaContentLabel || (e.config.mediaContentType === "post" ? "post" : "page"));
  let F = P(void 0), z = P(void 0), V = P(void 0), oe = P(void 0);
  const H = ss(() => L());
  let re = P(bn((H == null ? void 0 : H.tab) || "library")), De = P(bn((H == null ? void 0 : H.tab) === "library" ? H.asset : null)), Ae = P("");
  const ae = Z(() => d() ? "all" : typeof u() == "function" || typeof f() == "function" ? "image" : k() === "file" ? "document" : k());
  let Le = P(bn(ss(() => d() && (H != null && H.kind) ? H.kind : c(ae)))), Y = P(""), we = P(""), Qe = P(""), yt = P(0), Kt = P(""), Ht = P(""), ke = P(""), Re = P(!1), Ct = P(void 0), Mt = P(!1), fe = P(void 0), Se = P(void 0), ye = P(null), kt = P([]), pt = 0;
  const Ue = Z(() => c(kt).some((g) => ["queued", "uploading", "stopped", "duplicate"].includes(g.status) || g.status === "failed" && g.retryable)), lt = Z(() => d() ? "View uploaded files" : c(Pe) ? "Review selected images" : "Continue to " + (c(ae) === "document" ? "PDF" : "image") + " details");
  let Ot = P(""), fn = P(""), Bn = P("full"), Ai = P(!0), wt = P({ width: null, rotation: 0, flipX: !1, flipY: !1, imageAlign: "center" }), U = P(null), Ce = P(null), A = P(null), Ze = P([]), hn = P(!1), Tn = P(bn(!!H && (H.status === "archived" || H.usage !== "all" || H.sort !== "newest"))), it = P([]), zn = P(null), me = P((H == null ? void 0 : H.filter) || { kind: "all" }), ii = P(bn(((Bl = H == null ? void 0 : H.filter) == null ? void 0 : Bl.id) || "")), At = P(bn((H == null ? void 0 : H.search) || "")), pn = P(0), Jt = P(bn((H == null ? void 0 : H.offset) || 0)), Jn = P(0), Gt = P(!1), Ye = P(""), le = P(""), Ne = P(""), Vt = P(!1), Dt = P(!1), jt = P(!1), _n = P(!1), tn = P(""), Et = P(""), It = P(""), Ie = P(""), O, G, ue = !1;
  const mt = new na(), Yt = new na(), ct = new na(), Pe = Z(() => typeof f() == "function"), dt = Z(() => typeof u() == "function" || c(Pe)), Fn = Z(() => Math.max(1, Math.min(ro, Number.isInteger(h()) ? h() : ro)));
  let rt = P([]), Xt = P(bn((H == null ? void 0 : H.sort) || "newest")), Rt = P(bn((H == null ? void 0 : H.usage) || "all")), gt = P(bn((H == null ? void 0 : H.status) || "active"));
  const qe = "cms89.media.view";
  function ut() {
    try {
      return localStorage.getItem(qe) === "list" ? "list" : "grid";
    } catch {
      return "grid";
    }
  }
  let On = P(bn(ss(ut))), Pt = P(!1), mn = P([]), Sr = P("__choose__"), Di = P(!1), An = P(""), Ln = P(!1), Sn = P(!1), Cn = P(void 0), jo = P(!1), Ii = P(null);
  const vl = Z(() => !c(Ln) && !!B() && c(mn).length > 0 && c(mn).length <= ro && c(mn).every((g) => wi(g) === "image" && !g.archived)), Nf = (g) => d() && c(Pt) ? c(mn).some((S) => S.id === g.id) : c(Pe) ? c(rt).some((S) => S.id === g.id) : c(Y) === g.src, gi = Z(() => !d() && !c(dt) && (o() !== null || s() !== null)), Yr = ss(() => {
    var g, S;
    return o() !== null ? (g = r()) == null ? void 0 : g.state.doc.nodeAt(o()) : s() !== null ? (S = r()) == null ? void 0 : S.state.doc.maybeChild(s()) : null;
  }), Tf = () => o() !== null ? r().state.doc.nodeAt(o()) === Yr : r().state.doc.maybeChild(s()) === Yr, Gn = Z(() => Number.isInteger(c(U)) && c(U) > 0 && Number.isInteger(c(Ce)) && c(Ce) > 0 && c(U) * c(Ce) <= 2e7), _f = Z(() => c(Gn) ? [90, 270].includes(c(wt).rotation) ? c(Ce) / c(U) : c(U) / c(Ce) : 1);
  function Rs(g, S, W = !1) {
    c(Gn) && !W || !Number.isInteger(g) || !Number.isInteger(S) || g < 1 || S < 1 || g * S > 2e7 || (v(U, g, !0), v(Ce, S, !0));
  }
  function bl(g) {
    const S = g.currentTarget;
    S.currentSrc && S.currentSrc !== new URL(c(Y), window.location.href).href || Rs(S.naturalWidth, S.naturalHeight, !0);
  }
  function Of(g) {
    v(wt, { width: Number.isInteger(g.width) && g.width >= 10 && g.width <= 100 ? g.width : null, rotation: [0, 90, 180, 270].includes(g.rotation) ? g.rotation : 0, flipX: g.flipX === !0, flipY: g.flipY === !0, imageAlign: ["left", "center", "right"].includes(g.imageAlign) ? g.imageAlign : "center" }), Rs(g.naturalWidth, g.naturalHeight);
  }
  const ce = Z(() => c(Vt) || c(Mt) || c(Dt) || c(jt) || c(_n) || c(Di) || c(jo));
  function Af(g) {
    var S;
    v(jo, g, !0), (S = te()) == null || S(g);
  }
  const Ps = Z(() => c(me).kind === "folder" ? c(Ze).find((g) => g.id === c(me).id) : null), yl = Z(() => c(ae) === "image" ? "All images" : c(ae) === "document" ? "All PDFs" : c(ae) === "video" ? "All videos" : "All media"), kl = [["active", "All media"], ["unfiled", "No collection"], ["unused", "Unused"], ["history", "History only"], ["archived", "Archived"]], Wo = Z(() => c(gt) === "archived" ? "archived" : c(Rt) !== "all" ? c(Rt) : c(me).kind === "all" ? "active" : c(me).kind), wl = Z(() => {
    var g, S;
    return c(me).kind === "page" ? "Used in this " + c(K) : c(me).kind === "unfiled" ? "No collection" : ((g = c(Ps)) == null ? void 0 : g.name) || d() && ((S = kl.find(([W]) => W === c(Wo))) == null ? void 0 : S[1]) || c(yl);
  }), Qt = Z(() => c(A) ? wi(c(A)) : c(ae)), Xr = Z(() => ["library", ...c(ae) !== "video" ? ["upload"] : [], ...["all", "video"].includes(c(ae)) ? ["video"] : []]), Bs = Z(() => c(Qt) === "video" ? "video" : c(Qt) === "document" ? "PDF" : "image"), Uo = Z(() => !!c(At).trim() || c(me).kind !== "all" || c(Le) !== c(ae) || c(Rt) !== "all" || c(gt) !== "active"), Yn = Z(() => d() && c(A) ? c(it).findIndex((g) => g.id === c(A).id) : -1), zs = Z(() => c(Jt) + Math.floor(Math.max(0, c(Yn)) / Gs) * Gs), xl = Z(() => {
    var g;
    return { tab: c(re), asset: c(Pt) ? null : ((g = c(A)) == null ? void 0 : g.id) || c(De), search: c(At), filter: c(me), kind: c(Le), status: c(gt), usage: c(Rt), sort: c(Xt), offset: c(zs) };
  }), qo = Z(() => c(Jt) > 0 && c(Jt) - Gs <= fs), Ko = Z(() => c(Jn) < c(pn) && c(Jn) <= fs), Df = Z(() => c(Yn) >= 0 && (c(Yn) + 1 < c(it).length || c(Ko)));
  us(() => {
    var g;
    (g = j()) == null || g(c(xl));
  });
  function If(g) {
    const S = { site: e.config.siteSettingsUrl, page: e.config.pageEditUrl, post: e.config.postEditUrl, gallery: e.config.galleryEditUrl, pattern: e.config.patternEditUrl, theme: e.config.themeAreasUrl }[g.type];
    if (typeof S != "string") return null;
    const W = mh(S, g.id);
    return ["page", "post"].includes(g.type) ? e1(W, c(xl)) : W;
  }
  async function Sl(g) {
    var $, Me;
    const S = ($ = c(A)) == null ? void 0 : $.id;
    if (c(ce) || c(Gt) || !S || c(Yn) < 0 || (g === 1 && c(Yn) + 1 === c(it).length && c(Ko) && await Bt(!1), g === -1 && c(Yn) === 0 && c(qo) && await El(), ((Me = c(A)) == null ? void 0 : Me.id) !== S || c(Yn) < 0 || c(Ye))) return;
    const W = c(it)[c(Yn) + g];
    W && Fs(W, !1, !0);
  }
  async function Cl() {
    v(Ae, "");
    try {
      const g = await Yt.run(($) => e.media.item(c(De), { signal: $ }));
      if (g.stale || ue) return;
      const S = g.value;
      Qr(S, !1, !0);
      const W = S.archived ? "archived" : "active";
      c(gt) !== W && (v(gt, W, !0), Bt(!0, 0, S.id));
    } catch (g) {
      ue || v(Ae, g.status === 404 ? "This file is no longer in the library." : "The file details could not be loaded.", !0);
    }
  }
  function $i() {
    Yt.cancel(), v(De, null), v(Ae, "");
  }
  function Rf() {
    const g = () => {
      var W;
      const S = (W = c(A)) == null ? void 0 : W.id;
      v(A, null), v(Y, ""), v(Sn, !1), v(Ie, ""), $i(), yn().then(() => {
        var Me, $e;
        ($e = Array.from(((Me = c(z)) == null ? void 0 : Me.querySelectorAll("[data-media-id]")) || []).find((Be) => Be.dataset.mediaId === S) || c(z)) == null || $e.focus();
      });
    };
    c(Cn) ? c(Cn).requestLeave(g) : g();
  }
  function Ml(g) {
    const S = () => {
      d() && (v(A, null), v(Y, ""), v(Sn, !1), $i()), v(At, ""), v(Le, c(ae), !0), v(Rt, g === "unused" || g === "history" ? g : "all", !0), v(gt, g === "archived" ? "archived" : "active", !0), er({ kind: g === "unfiled" ? "unfiled" : "all" });
    };
    c(Cn) ? c(Cn).requestLeave(S) : S();
  }
  function Pf() {
    Ml("active"), yn().then(() => {
      var g, S;
      return (S = (g = c(z)) == null ? void 0 : g.querySelector("input[type=search]")) == null ? void 0 : S.focus();
    });
  }
  function El() {
    return Bt(!1, Math.max(0, c(Jt) - Gs));
  }
  async function Bt(g = !0, S = g ? 0 : c(Jn), W = null) {
    clearTimeout(O), v(Gt, !0), v(Ye, "");
    const $ = !g && S < c(Jt);
    g && (v(it, []), v(pn, 0), v(Jt, S, !0), v(Jn, S, !0));
    try {
      const Me = await mt.run((Be) => {
        var Vn;
        return e.media.list({ filter: c(me), search: c(At), offset: Math.min(S, fs), pageId: (Vn = e.config.page) == null ? void 0 : Vn.id, contentType: e.config.mediaContentType || "page", kind: c(Le) === "all" ? null : c(Le), sort: c(Xt), usage: c(Rt), status: c(gt), focus: W, summary: d() }, { signal: Be });
      });
      if (Me.stale || ue) return;
      const $e = Me.value;
      if (v(zn, $e.summary ?? null), g && S > 0 && !$e.items.length) return Bt(!0);
      if (((Be) => {
        v(it, Be.items), v(pn, Be.total, !0), v(Jt, Be.firstOffset, !0), v(Jn, Be.nextOffset, !0);
      })(hh($e, { items: c(it), firstOffset: c(Jt), nextOffset: c(Jn), kindFilter: c(Le), earlier: $, reset: g })), c(A) && !c(Sn) && !c(jt) && !c(jo)) {
        const Be = $e.items.find((Vn) => Vn.id === c(A).id);
        Be && (!Number.isInteger(c(A).version) || Number.isInteger(Be.version) && Be.version >= c(A).version) && (c(tn) === (c(A).folderId || "") && v(tn, Be.folderId || "", !0), v(A, Be));
      }
      v(Gt, !1);
    } catch (Me) {
      if (ue) return;
      v(Ye, Me.message === "Failed to fetch" ? "Could not reach the media library. Check your connection and retry." : Me.message, !0), v(Gt, !1);
    }
  }
  async function ri() {
    var g;
    v(le, "");
    try {
      const S = await ct.run((W) => e.media.folders({ signal: W }));
      if (S.stale || ue) return;
      v(Ze, S.value), c(me).kind === "folder" && !c(It) && v(It, ((g = c(Ze).find((W) => W.id === c(me).id)) == null ? void 0 : g.name) || "", !0);
    } catch (S) {
      ue || v(le, S.message, !0);
    }
  }
  async function Ho(g, S = zl(g)) {
    if (S)
      try {
        const W = await Yt.run(($) => e.media.item(S, { signal: $ }));
        if (W.stale || ue || g !== c(Y)) return;
        v(A, W.value), v(tn, c(A).folderId || "", !0);
      } catch (W) {
        W.status !== 404 && !ue && v(Ie, "Placement details are available here; library information could not be loaded.");
      }
  }
  function er(g) {
    var W;
    si();
    const S = c(hn) && window.innerWidth <= 720;
    v(hn, !1), v(me, g), v(It, g.kind === "folder" && ((W = c(Ze).find(($) => $.id === g.id)) == null ? void 0 : W.name) || "", !0), Bt(!0), S && yn().then(() => {
      var $;
      return ($ = c(z)) == null ? void 0 : $.focus();
    });
  }
  function Bf(g) {
    si(), v(At, g.currentTarget.value, !0), mt.cancel(), v(it, []), v(pn, 0), v(Gt, !0), clearTimeout(O), O = setTimeout(() => Bt(!0), 300);
  }
  function Fs(g, S = !1, W = !1) {
    var $;
    return d() && c(Pt) ? (Lf(g), !0) : d() && (($ = c(A)) == null ? void 0 : $.id) === g.id && c(Sn) ? !0 : d() && g.src !== c(Y) && c(Cn) ? (c(Cn).requestLeave(() => Qr(g, S, W)), !0) : Qr(g, S, W);
  }
  function Qr(g, S = !1, W = !1) {
    var Me;
    if (g.archived && !d() && !(c(gi) && c(Y) === g.src) && !(c(dt) && ((Me = b()) == null ? void 0 : Me.src) === g.src))
      return v(Ii, g), v(Ne, "This item is archived. Restore it before adding it to new content."), v(Ie, ""), !1;
    if (c(ae) !== "all" && wi(g) !== c(ae)) return;
    if (c(Pe)) {
      if (p().includes(g.id)) return;
      const $e = c(rt).some((Be) => Be.id === g.id);
      if (!$e && c(rt).length >= c(Fn)) {
        v(Ne, "Choose up to " + c(Fn) + " images. Remove a selection to add another.");
        return;
      }
      v(rt, $e ? S ? c(rt) : c(rt).filter((Be) => Be.id !== g.id) : [...c(rt), g]);
    }
    return $i(), c(Y) !== g.src && (v(Ot, g.alt || "", !0), v(fn, g.caption || "", !0), v(we, g.name, !0), v(wt, { ...c(wt), rotation: 0, flipX: !1, flipY: !1 }), v(U, null), v(Ce, null)), v(A, g), Rs(g.width, g.height), v(Y, g.src, !0), v(tn, g.folderId || "", !0), v(Qe, g.filename || g.name, !0), v(yt, g.bytes || 0, !0), v(Kt, g.id, !0), v(Re, !1), v(Ne, ""), v(Ie, ""), v(Ii, null), v(Sn, !1), c(Pe) || yn().then(() => {
      var $e, Be;
      (window.innerWidth <= 720 || W) && (($e = c(V)) == null || $e.scrollIntoView({ block: "nearest" }), (Be = c(V)) == null || Be.focus({ preventScroll: !0 }));
    }), !0;
  }
  function zf() {
    var g, S;
    (g = c(oe)) == null || g.scrollIntoView({ behavior: "smooth", block: "start" }), (S = c(oe)) == null || S.focus({ preventScroll: !0 });
  }
  function Nl() {
    var g, S;
    (g = c(z)) == null || g.scrollIntoView({ behavior: "smooth", block: "start" }), (S = c(z)) == null || S.focus({ preventScroll: !0 });
  }
  function si() {
    v(mn, []), v(Sr, "__choose__"), v(Ln, !1), v(An, "");
  }
  function Tl(g) {
    v(On, g, !0);
    try {
      localStorage.setItem(qe, g);
    } catch {
    }
  }
  function Jo(g, S) {
    si(), g === "sort" ? v(Xt, S, !0) : g === "usage" ? v(Rt, S, !0) : v(gt, S, !0), Bt(!0);
  }
  function Ff() {
    const g = () => {
      $i(), v(Sn, !1), v(Pt, !c(Pt)), si();
    };
    c(Cn) ? c(Cn).requestLeave(g) : g();
  }
  function Lf(g) {
    ((S) => {
      v(mn, S.items), v(An, S.error, !0);
    })(Zy(c(mn), g));
  }
  function Vf() {
    ((g) => {
      v(mn, g.items), v(An, g.error, !0);
    })($y(c(it)));
  }
  async function jf(g) {
    if (!(c(ce) || !c(mn).length || c(Ln))) {
      v(Di, !0), v(An, "");
      try {
        v(Ie, await e0(e.media, c(mn), g, c(Sr)), !0), si(), v(A, null), v(Y, ""), v(Sn, !1), await Promise.all([Bt(!0), ri()]);
      } catch (S) {
        v(Ln, S.status === 409), v(An, S.message || "The selected files could not be updated.", !0);
      } finally {
        v(Di, !1);
      }
    }
  }
  function Wf() {
    si(), Bt(!0);
  }
  function Uf() {
    !c(vl) || c(ce) || B()([...c(mn)]);
  }
  function _l(g) {
    var W, $;
    if (ue || ((W = c(A)) == null ? void 0 : W.id) !== g.id) return;
    const S = ($ = c(A)) == null ? void 0 : $.archived;
    v(A, g), v(Y, g.src, !0), v(we, g.name, !0), v(Qe, g.filename || g.name, !0), v(it, c(it).map((Me) => Me.id === g.id ? g : Me)), v(Sn, !1), v(Ie, g.archived ? "Media archived. Existing content keeps working." : S ? "Media restored." : "Library details saved.", !0), Bt(!0, c(zs), g.id), ri();
  }
  function qf(g) {
    var W;
    if (ue || ((W = c(A)) == null ? void 0 : W.id) !== g.id) return;
    const S = c(zs);
    v(A, null), v(Y, ""), v(Sn, !1), $i(), v(Ie, "“" + g.name + "” was deleted."), Bt(!0, S), ri(), yn().then(() => {
      var $;
      return ($ = c(z)) == null ? void 0 : $.focus();
    });
  }
  async function Kf() {
    if (c(ce) || !c(Ps)) return;
    const g = c(Ps);
    v(Dt, !0), v(le, "");
    try {
      await e.media.deleteFolder(g.id), v(Ze, c(Ze).filter((S) => S.id !== g.id)), er({ kind: "all" }), v(Ie, "Collection “" + g.name + "” deleted. Its files are still in the library."), ri();
    } catch (S) {
      v(le, S.message || "The collection could not be deleted.", !0);
    } finally {
      v(Dt, !1);
    }
  }
  async function Hf() {
    if (!c(A)) return;
    const g = c(A);
    try {
      const S = await Yt.run((W) => e.media.item(g.id, { signal: W }));
      if (S.stale || ue || c(A) !== g) return;
      v(tn, S.value.folderId || "", !0), _l(S.value);
    } catch (S) {
      !ue && c(A) === g && v(Ne, S.message || "The latest details could not be loaded.", !0);
    }
  }
  async function Jf() {
    if (!c(Ii) || c(ce)) return;
    const g = c(Ii);
    v(jt, !0), v(Ne, "");
    try {
      const S = await e.media.restoreItem(g.id, g.version);
      if (ue || c(Ii) !== g) return;
      v(Ii, null), Qr(S), v(Ie, "Media restored. It is ready to reuse."), await Bt(!0);
    } catch (S) {
      v(Ne, S.message || "The item could not be restored.", !0);
    } finally {
      v(jt, !1);
    }
  }
  function Ls(g, S, W) {
    return v(ye, { title: g, label: S, next: W }), yn().then(() => {
      var $, Me;
      ($ = c(Se)) == null || $.scrollIntoView({ behavior: "smooth", block: "nearest" }), (Me = c(Se)) == null || Me.focus({ preventScroll: !0 });
    }), !1;
  }
  function Gf() {
    var S;
    const g = (S = c(ye)) == null ? void 0 : S.next;
    v(ye, null), g == null || g();
  }
  function Go() {
    v(ye, null), yn().then(() => {
      var g;
      return (g = c(fe)) == null ? void 0 : g.focusResults();
    });
  }
  function Ol(g = l()) {
    if (c(Dt) || c(jt) || c(_n) || c(Di)) return !1;
    const S = () => c(Vt) || c(Ue) ? Ls("Leave unfinished uploads?", c(Vt) || c(Mt) ? "Stop and close" : "Leave uploads", () => {
      Yo(), g == null || g();
    }) : (Yo(), g == null || g(), !0);
    return c(Cn) ? c(Cn).requestLeave(S) : S();
  }
  us(() => {
    if (!c(Vt) && !c(Ue)) return;
    const g = (S) => {
      S.preventDefault(), S.returnValue = "";
    };
    return window.addEventListener("beforeunload", g), () => window.removeEventListener("beforeunload", g);
  });
  async function Yf(g = !1) {
    if (c(ce)) return;
    const S = (g ? c(It) : c(Et)).trim();
    if (!S) {
      v(le, "Give the collection a name.");
      return;
    }
    v(Dt, !0), v(le, "");
    try {
      const W = await (g ? e.media.renameFolder(c(me).id, S) : e.media.createFolder(S));
      v(Ze, [...c(Ze).filter(($) => $.id !== W.id), W].sort(($, Me) => $.name.localeCompare(Me.name))), g || v(Et, ""), ri(), er({ kind: "folder", id: W.id });
    } catch (W) {
      v(le, W.message, !0);
    } finally {
      v(Dt, !1);
    }
  }
  async function Xf() {
    if (c(ce) || !c(A) || c(Sn)) return;
    const g = c(A);
    v(jt, !0), v(Ne, "");
    try {
      const S = await e.media.move(g.id, c(tn) || null, g.version);
      if (ue || c(A) !== g) return;
      v(A, S), v(Ie, "Collection updated. Existing placements keep working."), ri(), Bt(!0, c(zs), c(A).id);
    } catch (S) {
      v(Ne, S.message, !0);
    } finally {
      v(jt, !1);
    }
  }
  const Ri = new C0({ upload: async (g, S, { reuseId: W, ...$ }) => W ? e.media.item(W, { signal: $.signal }) : e.media.upload(g, S, $), onState: (g) => {
    v(kt, g.items), v(Vt, g.running, !0);
  }, onItem: (g) => {
    c(Pe) && !c(rt).some((S) => S.id === g.id) && c(rt).length >= c(Fn) ? pt++ : Fs(g, !0);
  }, onComplete: async (g) => {
    var S;
    ue || (v(Ne, g.failed ? g.failed + " " + (g.failed === 1 ? "file could" : "files could") + " not be uploaded. See the per-file results above." : "", !0), c(Ii) && v(Ne, "This item is archived. Restore it before adding it to new content."), v(Ie, g.saved ? (g.saved === 1 ? "File saved" : g.saved + " files saved") + " in your reusable media library." + (pt ? " " + pt + " extra " + (pt === 1 ? "image was" : "images were") + " saved without selecting; your gallery selection is full." : "") : "", !0), g.stopped && v(Ie, c(Ie) + ((c(Ie) ? " " : "") + "Upload stopped. Completed files remain saved; retry unfinished files to continue.")), g.saved && ri(), await yn(), !c(ye) && !c(Vt) && c(re) === "upload" && ((S = c(fe)) == null || S.focusResults()));
  } });
  async function Al(g) {
    Ri.clear(), v(Ne, ""), v(Ie, ""), pt = 0, v(Pt, !1), si();
    try {
      await Ri.start(g, { folderId: c(ii) || null, kind: c(ae) });
    } catch (S) {
      v(Ne, S.message, !0);
    }
  }
  function Qf(g) {
    if (!(c(ce) || !g.length)) {
      if (g.length > 20) {
        v(Ne, "Choose up to 20 files at a time. No files from this selection were uploaded.");
        return;
      }
      return c(Ue) ? Ls("Replace unfinished uploads?", "Replace batch", () => Al(g)) : Al(g);
    }
  }
  async function Dl(g, S) {
    var $, Me, $e;
    if (c(ce)) return;
    v(ye, null), v(Ne, ""), v(Ie, ""), v(Mt, !0);
    const W = new AbortController();
    G = W;
    try {
      return await ((Me = ($ = e.media).refreshSession) == null ? void 0 : Me.call($, { signal: W.signal })), ue || W.signal.aborted ? void 0 : (v(Mt, !1), await (g ? Ri.resolveDuplicate(g, S) : Ri.retry()));
    } catch (Be) {
      !ue && !W.signal.aborted && (v(Ne, Be.message || "Your session could not be checked. Please retry.", !0), await yn(), ($e = c(fe)) == null || $e.focusResults());
    } finally {
      G === W && (G = null), v(Mt, !1);
    }
  }
  function Zf() {
    const g = () => {
      Ri.clear(), v(Ne, ""), v(Ie, "");
    };
    if (c(Ue)) return Ls("Clear unfinished uploads?", "Clear batch", g);
    g();
  }
  async function Il(g = null) {
    var Me, $e, Be;
    if (c(ce) || (g && ((Me = c(A)) == null ? void 0 : Me.id) === g.id && c(A).version >= g.version && (g = c(A)), g && Qr(g, !0) === !1)) return;
    v(At, ""), v(Rt, "all"), v(Xt, "newest");
    const S = g ? g.folderId : Ri.folderId, W = !g && c(kt).some((Vn) => Vn.status === "saved" && Vn.media.folderId !== S);
    v(me, S && !W ? { kind: "folder", id: S } : { kind: "all" }), v(gt, d() && (($e = c(A)) != null && $e.archived) ? "archived" : "active", !0), d() && v(Le, "all"), v(re, "library"), await yn();
    const $ = (d() ? g : !c(Pe) && c(Y)) ? c(V) : c(z);
    $ == null || $.scrollIntoView({ behavior: "smooth", block: "start" }), $ == null || $.focus({ preventScroll: !0 }), await Bt(!0, 0, (Be = c(A)) == null ? void 0 : Be.id);
  }
  function Yo() {
    Ri.stop(), G == null || G.abort();
  }
  function Xo() {
    c(Dt) || c(jt) || c(_n) || c(Di) || Ol(l());
  }
  async function $f() {
    if (!(c(ce) || !c(Ht).trim())) {
      v(Vt, !0), v(Ne, ""), v(Ie, ""), G = new AbortController();
      try {
        const g = await e.media.addVideo(c(Ht).trim(), c(ke).trim(), c(me).kind === "folder" ? c(me).id : null, { signal: G.signal });
        if (ue || G.signal.aborted) return;
        Fs(g), v(Ie, g.archived ? d() ? "This video is already archived. Restore it to reuse." : "" : d() ? "Video saved. Reuse it from any page or post." : "Video saved in your library. Choose Insert video when you are ready.", !0), g.archived && d() && v(gt, "archived"), v(Ht, ""), v(ke, ""), v(At, ""), c(me).kind !== "folder" && v(me, { kind: "all" }), d() && v(Le, "video"), v(re, "library"), Bt(!0), ri();
      } catch (g) {
        ue || v(Ne, g.name === "AbortError" ? "The request was interrupted. Check the library before retrying." : g.message, !0);
      } finally {
        v(Vt, !1), G = null;
      }
    }
  }
  async function tr(g) {
    const S = async () => {
      var W, $, Me, $e;
      c(De) && g !== c(re) && $i(), g === "upload" && !c(Ue) && v(ii, c(me).kind === "folder" ? c(me).id : "", !0), v(Sn, !1), v(re, g, !0), g !== "library" && (v(Pt, !1), si()), await yn(), g === "video" ? (W = c(Ct)) == null || W.focus() : d() && g === "upload" ? (Me = ($ = c(F)) == null ? void 0 : $.querySelector(".media-upload-dropzone button")) == null || Me.focus() : d() && g === "library" && (($e = c(z)) == null || $e.focus());
    };
    g !== c(re) && c(Cn) ? c(Cn).requestLeave(S) : await S();
  }
  function eh(g) {
    si(), v(Le, g, !0), Bt(!0);
  }
  function th(g) {
    if (g.preventDefault(), !(c(ce) || d())) {
      if (c(Ue) && (c(Pe) ? c(rt).length : c(Y))) return Ls("Leave unfinished uploads?", c(Pe) ? "Add images and close" : "Insert and close", Rl);
      Rl();
    }
  }
  function Rl() {
    if (!(c(ce) || d())) {
      if (v(Ne, ""), c(Pe)) {
        if (!c(rt).length) {
          v(Ne, "Choose at least one image.");
          return;
        }
        f()(c(rt)), l()();
        return;
      }
      if (!c(Y)) {
        v(Ne, "Choose media from the library or add something new.");
        return;
      }
      v(_n, !0);
      try {
        if (c(gi) && !Tf()) throw new Error("This block changed. Close the picker and reopen its settings.");
        if (c(Qt) === "document" || c(Qt) === "video") {
          const W = c(Qt) === "document" ? "file" : "video", $ = c(Qt) === "document" ? { src: c(Y), name: c(Qe), title: c(we).trim() || c(Qe), size: c(yt) } : { mediaId: c(Kt), src: c(Y), title: c(we).trim() || c(Qe), caption: c(fn) };
          if (!r().chain().focus().command(c(gi) ? o() !== null ? My(W, o(), $) : Cy(W, s(), $) : Sy(W, $, a())).run()) throw new Error("The media could not be inserted. Close the picker and try again.");
          l()();
          return;
        }
        if ([90, 270].includes(c(wt).rotation) && !c(Gn)) throw new Error("Wait for the image to load before saving its rotation.");
        const g = { src: c(Y), alt: c(Ot), caption: c(fn), size: c(Bn), zoom: c(Ai), ...c(wt), naturalWidth: c(Gn) ? c(U) : null, naturalHeight: c(Gn) ? c(Ce) : null };
        if (c(dt)) {
          u()({ src: c(Y), alt: c(Ot), naturalWidth: c(Gn) ? c(U) : null, naturalHeight: c(Gn) ? c(Ce) : null }), l()();
          return;
        }
        if (!r().chain().focus().command(c(gi) ? o() !== null ? xy(o(), g) : wy(s(), g) : ky(g, a())).run()) throw new Error("The image could not be inserted. Close the picker and try again.");
        l()();
      } catch (g) {
        v(Ne, g.message, !0);
      } finally {
        v(_n, !1);
      }
    }
  }
  async function nh(g) {
    var S;
    c(ce) || !["ArrowLeft", "ArrowRight"].includes(g.key) || (g.preventDefault(), await tr(c(Xr)[(c(Xr).indexOf(c(re)) + (g.key === "ArrowRight" ? 1 : c(Xr).length - 1)) % c(Xr).length]), (S = c(F).querySelector('[data-media-tab="' + c(re) + '"]')) == null || S.focus());
  }
  dh(() => {
    if (c(dt) && b() && (v(Y, b().src, !0), v(Ot, b().alt || "", !0), Rs(b().naturalWidth, b().naturalHeight), Ho(c(Y))), c(gi)) {
      const g = (Yr == null ? void 0 : Yr.attrs) || {};
      v(Y, g.src, !0), v(fn, g.caption || "", !0), c(ae) === "image" ? (v(Ot, g.alt, !0), v(Bn, g.size, !0), v(Ai, g.zoom !== !1), Of(g), Ho(c(Y))) : (v(we, g.title || g.name || "", !0), v(Qe, g.name || g.title || "", !0), v(yt, g.size || 0, !0), v(Kt, g.mediaId || "", !0), Ho(c(Y), c(Kt) || zl(c(Y))));
    }
    return c(De) && Cl(), w() && ["all", "video"].includes(c(ae)) && (v(Ht, w()), tr("video")), d() || c(F).showModal(), ri(), Bt(!0, c(Jt), c(De)), () => {
      ue = !0, clearTimeout(O), mt.cancel(), Yt.cancel(), ct.cancel(), Ri.dispose(), G == null || G.abort();
    };
  });
  var ih = { requestClose: Ol }, Pl = Js(), rh = nt(Pl);
  {
    var sh = (g) => {
      var S = mk(), W = nt(S), $ = M(W), Me = M($), $e = I(Me, !0), Be = y(Me), Vn = I(Be, !0), Vs = y($, 2);
      {
        var Qo = (nr) => {
          var Ws = pk(), Cr = M(Ws), Us = y(Cr);
          E(() => {
            Cr.disabled = c(ce), Us.disabled = c(ce);
          }), R("click", Cr, () => tr("video")), R("click", Us, () => tr("upload")), x(nr, Ws);
        };
        _(Vs, (nr) => {
          c(re) === "library" && nr(Qo);
        });
      }
      var Zr = y(W, 2);
      let js;
      var Zo = M(Zr);
      i(Zo), rn(Zr, (nr) => v(F, nr), () => c(F)), E(() => {
        N($e, c(re) === "upload" ? "Add media" : c(re) === "video" ? "Add video link" : "Media"), N(Vn, c(re) === "library" ? "Upload JPEG, PNG, WebP or PDF files, or link a YouTube or Vimeo video." : c(re) === "upload" ? "Upload JPEG, PNG, WebP or PDF files." : "Save a YouTube or Vimeo video to your library."), js = kn(Zr, 1, "image-dialog media-library-dialog media-manager", null, js, { "media-upload-view": c(re) === "upload", "media-short-library": c(re) === "library" && !c(Y) && !c(Pt) && !c(Gt) && c(pn) <= 6 && c(Ze).length <= 6 });
      }), x(g, S);
    }, oh = (g) => {
      var S = gk(), W = M(S);
      i(W), rn(S, ($) => v(F, $), () => c(F)), E(() => D(S, "aria-label", c(gi) ? "Media details and library" : "Choose media")), ar("cancel", S, ($) => {
        $.preventDefault(), c(ye) ? Go() : Xo();
      }), x(g, S);
    };
    _(rh, (g) => {
      d() ? g(sh) : g(oh, -1);
    });
  }
  return x(n, Pl), _i(ih);
}
Yi(["click", "keydown", "input", "change"]);
const Yk = Object.freeze(Object.defineProperty({ __proto__: null, default: vk }, Symbol.toStringTag, { value: "Module" }));
export {
  dp as $,
  _v as A,
  Nk as B,
  Tk as C,
  bt as D,
  Si as E,
  T as F,
  of as G,
  Wv as H,
  Zb as I,
  Lo as J,
  Bk as K,
  zk as L,
  vk as M,
  se as N,
  No as O,
  Pn as P,
  Ns as Q,
  Tt as R,
  J as S,
  de as T,
  Ok as U,
  gp as V,
  Dk as W,
  Ak as X,
  vp as Y,
  _k as Z,
  en as _,
  Tg as a,
  Ld as a0,
  Ov as a1,
  Pk as a2,
  Zi as a3,
  Wd as a4,
  Bo as a5,
  Mk as a6,
  Ek as a7,
  Gr as a8,
  ro as a9,
  Hk as aa,
  Kk as ab,
  qk as ac,
  Fk as ad,
  wr as ae,
  Sk as af,
  Yk as ag,
  ei as b,
  Te as c,
  ip as d,
  mi as e,
  ni as f,
  Ge as g,
  ee as h,
  Ck as i,
  zg as j,
  vh as k,
  fl as l,
  sf as m,
  Ik as n,
  ml as o,
  Wk as p,
  zv as q,
  Jk as r,
  Qb as s,
  Uk as t,
  Bg as u,
  Lk as v,
  Gk as w,
  jk as x,
  Vk as y,
  Rk as z
};
