import { B as ks, p as Sn, i as ge, d as Wt, k as mt, s as Q, c as z, f as G, a as $a, h as eo, e as qr, g as Ao } from "./disclose-version-U2U7M-yh.js";
import { o as en, b as Qe, a as sn, c as to } from "./index-client-BvQ-slnX.js";
import { y as vs, E as _s, d as gt, p as ct, b as w, g as u, m as Ye, s as k, f as Y, i as S, c as M, h as J, n as Ke, j as dt, k as q, v as Qn, o as X, l as le, z as xo, A as Vt, a as gn, u as Lt, x as Qo, q as on } from "./main-p--Y49vd.js";
import { p as ke } from "./props-Ddt3fRGt.js";
import { P as Oe, d as Es, F as Je, S as kt, T as fe, a as jr, N as hn, D as ft, b as Rt, c as it, e as Xe, f as ht, g as Gr, h as Ur, i as Cs, j as As, u as xs, l as Kr, m as Vr, n as Jr, o as Ce, p as ln, q as Se, s as Pt, t as Ot, v as Xt, x as no, y as Ds, z as Bs, A as Ss, B as Ms, R as Ts, C as Ls, G as Xr, H as Rs, I as Ps, J as Hs, K as Zo, L as Yr, O as Is, Q as Zn, U as Ns, V as zs, W as Ws, X as Os, Y as qs, Z as js, _ as Gs, $ as Us, a0 as Qr, a1 as $n, a2 as Ks, a3 as Pe, E as Zr, a4 as En, a5 as $r, a6 as Vs, a7 as Js, a8 as Do, a9 as jn, aa as Xs, ab as Ys, ac as Qs, ad as Zs, ae as $s, af as el, ag as tl, M as nl } from "./MediaLibrary-CcbUZnUh.js";
import { e as Ve, i as ut } from "./each-DHnf6b9g.js";
import { r as al, i as ei, a as ol, G as rl } from "./GalleriesWorkspace-cG-jDrIC.js";
function Gn(e, t, ...n) {
  var a = new ks(e);
  vs(() => {
    const o = t() ?? null;
    a.ensure(o, o && ((r) => o(r, ...n)));
  }, _s);
}
function il(e = {}) {
  return new Oe({ view(t) {
    return new sl(t, e);
  } });
}
class sl {
  constructor(t, n) {
    var a;
    this.editorView = t, this.cursorPos = null, this.element = null, this.timeout = -1, this.lastDragEvent = null, this.width = (a = n.width) !== null && a !== void 0 ? a : 1, this.color = n.color === !1 ? void 0 : n.color || "black", this.class = n.class, this.handlers = ["dragover", "dragend", "drop", "dragleave"].map((o) => {
      let r = (i) => {
        this[o](i);
      };
      return t.dom.addEventListener(o, r), { name: o, handler: r };
    });
  }
  destroy() {
    this.setCursor(null), this.handlers.forEach(({ name: t, handler: n }) => this.editorView.dom.removeEventListener(t, n));
  }
  update(t, n) {
    if (this.cursorPos != null && n.doc != t.state.doc)
      if (this.lastDragEvent) {
        let a = this.computeTarget(this.lastDragEvent);
        a == this.cursorPos ? this.updateOverlay() : this.setCursor(a);
      } else
        this.updateOverlay();
  }
  setCursor(t) {
    t != this.cursorPos && (this.cursorPos = t, t == null ? (this.element.parentNode.removeChild(this.element), this.element = null) : this.updateOverlay());
  }
  updateOverlay() {
    let t = this.editorView.state.doc.resolve(this.cursorPos), n = !t.parent.inlineContent, a, o = this.editorView.dom, r = o.getBoundingClientRect(), i = r.width / o.offsetWidth, s = r.height / o.offsetHeight;
    if (n) {
      let h = t.nodeBefore, p = t.nodeAfter;
      if (h || p) {
        let m = this.editorView.nodeDOM(this.cursorPos - (h ? h.nodeSize : 0));
        if (m) {
          let f = m.getBoundingClientRect(), F = h ? f.bottom : f.top;
          h && p && (F = (F + this.editorView.nodeDOM(this.cursorPos).getBoundingClientRect().top) / 2);
          let g = this.width / 2 * s;
          a = { left: f.left, right: f.right, top: F - g, bottom: F + g };
        }
      }
    }
    if (!a) {
      let h = this.editorView.coordsAtPos(this.cursorPos), p = this.width / 2 * i;
      a = { left: h.left - p, right: h.left + p, top: h.top, bottom: h.bottom };
    }
    let l = this.editorView.dom.offsetParent;
    this.element || (this.element = l.appendChild(document.createElement("div")), this.class && (this.element.className = this.class), this.element.style.cssText = "position: absolute; z-index: 50; pointer-events: none;", this.color && (this.element.style.backgroundColor = this.color)), this.element.classList.toggle("prosemirror-dropcursor-block", n), this.element.classList.toggle("prosemirror-dropcursor-inline", !n);
    let c, d;
    if (!l || l == document.body && getComputedStyle(l).position == "static")
      c = -pageXOffset, d = -pageYOffset;
    else {
      let h = l.getBoundingClientRect(), p = h.width / l.offsetWidth, m = h.height / l.offsetHeight;
      c = h.left - l.scrollLeft * p, d = h.top - l.scrollTop * m;
    }
    this.element.style.left = (a.left - c) / i + "px", this.element.style.top = (a.top - d) / s + "px", this.element.style.width = (a.right - a.left) / i + "px", this.element.style.height = (a.bottom - a.top) / s + "px";
  }
  scheduleRemoval(t) {
    clearTimeout(this.timeout), this.timeout = setTimeout(() => this.setCursor(null), t);
  }
  computeTarget(t) {
    let n = this.editorView.posAtCoords({ left: t.clientX, top: t.clientY }), a = n && n.inside >= 0 && this.editorView.state.doc.nodeAt(n.inside), o = a && a.type.spec.disableDropCursor, r = typeof o == "function" ? o(this.editorView, n, t) : o;
    if (!n || r) return null;
    let i = n.pos;
    if (this.editorView.dragging && this.editorView.dragging.slice) {
      let s = Es(this.editorView.state.doc, i, this.editorView.dragging.slice);
      s != null && (i = s);
    }
    return i;
  }
  dragover(t) {
    if (!this.editorView.editable) return;
    this.lastDragEvent = t;
    let n = this.computeTarget(t);
    n != null && (this.setCursor(n), this.scheduleRemoval(5e3));
  }
  dragend() {
    this.scheduleRemoval(20);
  }
  drop() {
    this.scheduleRemoval(20);
  }
  dragleave(t) {
    this.editorView.dom.contains(t.relatedTarget) || this.setCursor(null);
  }
}
class Le extends it {
  constructor(t) {
    super(t, t);
  }
  map(t, n) {
    let a = t.resolve(n.map(this.head));
    return Le.valid(a) ? new Le(a) : it.near(a);
  }
  content() {
    return kt.empty;
  }
  eq(t) {
    return t instanceof Le && t.head == this.head;
  }
  toJSON() {
    return { type: "gapcursor", pos: this.head };
  }
  static fromJSON(t, n) {
    if (typeof n.pos != "number") throw new RangeError("Invalid input for GapCursor.fromJSON");
    return new Le(t.resolve(n.pos));
  }
  getBookmark() {
    return new Bo(this.anchor);
  }
  static valid(t) {
    let n = t.parent;
    if (n.inlineContent || !ll(t) || !ul(t)) return !1;
    let a = n.type.spec.allowGapCursor;
    if (a != null) return a;
    let o = n.contentMatchAt(t.index()).defaultType;
    return o && o.isTextblock;
  }
  static findGapCursorFrom(t, n, a = !1) {
    e: for (; ; ) {
      if (!a && Le.valid(t)) return t;
      let o = t.pos, r = null;
      for (let i = t.depth; ; i--) {
        let s = t.node(i);
        if (n > 0 ? t.indexAfter(i) < s.childCount : t.index(i) > 0) {
          r = s.child(n > 0 ? t.indexAfter(i) : t.index(i) - 1);
          break;
        } else if (i == 0)
          return null;
        o += n;
        let l = t.doc.resolve(o);
        if (Le.valid(l)) return l;
      }
      for (; ; ) {
        let i = n > 0 ? r.firstChild : r.lastChild;
        if (!i) {
          if (r.isAtom && !r.isText && !hn.isSelectable(r)) {
            t = t.doc.resolve(o + r.nodeSize * n), a = !1;
            continue e;
          }
          break;
        }
        r = i, o += n;
        let s = t.doc.resolve(o);
        if (Le.valid(s)) return s;
      }
      return null;
    }
  }
}
Le.prototype.visible = !1;
Le.findFrom = Le.findGapCursorFrom;
it.jsonID("gapcursor", Le);
class Bo {
  constructor(t) {
    this.pos = t;
  }
  map(t) {
    return new Bo(t.map(this.pos));
  }
  resolve(t) {
    let n = t.resolve(this.pos);
    return Le.valid(n) ? new Le(n) : it.near(n);
  }
}
function ti(e) {
  return e.isAtom || e.spec.isolating || e.spec.createGapCursor;
}
function ll(e) {
  for (let t = e.depth; t >= 0; t--) {
    let n = e.index(t), a = e.node(t);
    if (n == 0) {
      if (a.type.spec.isolating) return !0;
      continue;
    }
    for (let o = a.child(n - 1); ; o = o.lastChild) {
      if (o.childCount == 0 && !o.inlineContent || ti(o.type)) return !0;
      if (o.inlineContent) return !1;
    }
  }
  return !0;
}
function ul(e) {
  for (let t = e.depth; t >= 0; t--) {
    let n = e.indexAfter(t), a = e.node(t);
    if (n == a.childCount) {
      if (a.type.spec.isolating) return !0;
      continue;
    }
    for (let o = a.child(n); ; o = o.firstChild) {
      if (o.childCount == 0 && !o.inlineContent || ti(o.type)) return !0;
      if (o.inlineContent) return !1;
    }
  }
  return !0;
}
function cl() {
  return new Oe({ props: { decorations: ml, createSelectionBetween(e, t, n) {
    return t.pos == n.pos && Le.valid(n) ? new Le(n) : null;
  }, handleClick: hl, handleKeyDown: dl, handleDOMEvents: { beforeinput: pl } } });
}
const dl = jr({ ArrowLeft: Mn("horiz", -1), ArrowRight: Mn("horiz", 1), ArrowUp: Mn("vert", -1), ArrowDown: Mn("vert", 1) });
function Mn(e, t) {
  const n = e == "vert" ? t > 0 ? "down" : "up" : t > 0 ? "right" : "left";
  return function(a, o, r) {
    let i = a.selection, s = t > 0 ? i.$to : i.$from, l = i.empty;
    if (i instanceof fe) {
      if (!r.endOfTextblock(n) || s.depth == 0) return !1;
      l = !1, s = a.doc.resolve(t > 0 ? s.after() : s.before());
    }
    let c = Le.findGapCursorFrom(s, t, l);
    return c ? (o && o(a.tr.setSelection(new Le(c))), !0) : !1;
  };
}
function hl(e, t, n) {
  if (!e || !e.editable) return !1;
  let a = e.state.doc.resolve(t);
  if (!Le.valid(a)) return !1;
  let o = e.posAtCoords({ left: n.clientX, top: n.clientY });
  return o && o.inside > -1 && hn.isSelectable(e.state.doc.nodeAt(o.inside)) ? !1 : (e.dispatch(e.state.tr.setSelection(new Le(a))), !0);
}
function pl(e, t) {
  if (t.inputType != "insertCompositionText" || !(e.state.selection instanceof Le)) return !1;
  let { $from: n } = e.state.selection, a = n.parent.contentMatchAt(n.index()).findWrapping(e.state.schema.nodes.text);
  if (!a) return !1;
  let o = Je.empty;
  for (let i = a.length - 1; i >= 0; i--) o = Je.from(a[i].createAndFill(null, o));
  let r = e.state.tr.replace(n.pos, n.pos, new kt(o, 0, 0));
  return r.setSelection(fe.near(r.doc.resolve(n.pos + 1))), e.dispatch(r), !1;
}
function ml(e) {
  if (!(e.selection instanceof Le)) return null;
  let t = document.createElement("div");
  return t.className = "ProseMirror-gapcursor", ft.create(e.doc, [Rt.widget(e.selection.head, t, { key: "gapcursor" })]);
}
Xe.create({ name: "characterCount", addOptions() {
  return { limit: null, autoTrim: !0, mode: "textSize", textCounter: (e) => e.length, wordCounter: (e) => e.split(" ").filter((t) => t !== "").length };
}, addStorage() {
  return { characters: () => 0, words: () => 0 };
}, onBeforeCreate() {
  this.storage.characters = (e) => {
    const t = (e == null ? void 0 : e.node) || this.editor.state.doc;
    if (((e == null ? void 0 : e.mode) || this.options.mode) === "textSize") {
      const n = t.textBetween(0, t.content.size, void 0, " ");
      return this.options.textCounter(n);
    }
    return t.nodeSize;
  }, this.storage.words = (e) => {
    const t = (e == null ? void 0 : e.node) || this.editor.state.doc, n = t.textBetween(0, t.content.size, " ", " ");
    return this.options.wordCounter(n);
  };
}, addProseMirrorPlugins() {
  let e = !1;
  return [new Oe({ key: new ht("characterCount"), appendTransaction: (t, n, a) => {
    if (e) return;
    const o = this.options.limit, r = this.options.autoTrim;
    if (o == null || o === 0 || r === !1) {
      e = !0;
      return;
    }
    const i = this.storage.characters({ node: a.doc });
    if (i > o) {
      const s = i - o, l = 0, c = s;
      console.warn(`[CharacterCount] Initial content exceeded limit of ${o} characters. Content was automatically trimmed.`);
      const d = a.tr.deleteRange(l, c);
      return e = !0, d;
    }
    e = !0;
  }, filterTransaction: (t, n) => {
    const a = this.options.limit;
    if (!t.docChanged || a === 0 || a === null || a === void 0) return !0;
    const o = this.storage.characters({ node: n.doc }), r = this.storage.characters({ node: t.doc });
    if (r <= a || o > a && r > a && r <= o) return !0;
    if (o > a && r > a && r > o || !t.getMeta("paste")) return !1;
    const i = t.selection.$head.pos, s = i - (r - a), l = i;
    return t.deleteRange(s, l), !(this.storage.characters({ node: t.doc }) > a);
  } })];
} });
const fl = Xe.create({ name: "dropCursor", addOptions() {
  return { color: "currentColor", width: 1, class: void 0 };
}, addProseMirrorPlugins() {
  return [il(this.options)];
} });
Xe.create({ name: "focus", addOptions() {
  return { className: "has-focus", mode: "all" };
}, addProseMirrorPlugins() {
  return [new Oe({ key: new ht("focus"), props: { decorations: ({ doc: e, selection: t }) => {
    const { isEditable: n, isFocused: a } = this.editor, { anchor: o } = t, r = [];
    if (!n || !a) return ft.create(e, []);
    let i = 0;
    this.options.mode === "deepest" && e.descendants((l, c) => {
      if (!l.isText) {
        if (!(o >= c && o <= c + l.nodeSize - 1)) return !1;
        i += 1;
      }
    });
    let s = 0;
    return e.descendants((l, c) => {
      if (l.isText || !(o >= c && o <= c + l.nodeSize - 1)) return !1;
      if (s += 1, this.options.mode === "deepest" && i - s > 0 || this.options.mode === "shallowest" && s > 1) return this.options.mode === "deepest";
      r.push(Rt.node(c, c + l.nodeSize, { class: this.options.className }));
    }), ft.create(e, r);
  } } })];
} });
const gl = Xe.create({ name: "gapCursor", addProseMirrorPlugins() {
  return [cl()];
}, extendNodeSchema(e) {
  var t;
  const n = { name: e.name, options: e.options, storage: e.storage };
  return { allowGapCursor: (t = Gr(Ur(e, "allowGapCursor", n))) !== null && t !== void 0 ? t : null };
} }), ni = "placeholder", $o = new ht("tiptap__placeholder");
function ai(e) {
  const { editor: t, placeholder: n, dataAttribute: a, pos: o, node: r, isEmptyDoc: i, hasAnchor: s, classes: { emptyNode: l, emptyEditor: c } } = e, d = [l];
  return i && d.push(c), Rt.node(o, o + r.nodeSize, { class: d.join(" "), [a]: typeof n == "function" ? n({ editor: t, node: r, pos: o, hasAnchor: s }) : n });
}
function oi(e, t) {
  return typeof e == "function" ? e(t) : e;
}
function ri({ editor: e, options: t, dataAttribute: n, doc: a, selection: o, from: r, to: i }) {
  const { anchor: s } = o, l = [], c = e.isEmpty;
  return a.nodesBetween(r, i, (d, h) => {
    const p = s >= h && s <= h + d.nodeSize, m = !d.isLeaf && Kr(d);
    return d.type.isTextblock && (p || !t.showOnlyCurrent) && m && l.push(ai({ editor: e, isEmptyDoc: c, dataAttribute: n, hasAnchor: p, placeholder: t.placeholder, classes: { emptyEditor: t.emptyEditorClass, emptyNode: oi(t.emptyNodeClass, { editor: e, node: d, pos: h, hasAnchor: p }) }, node: d, pos: h })), t.includeChildren;
  }), l;
}
function ii({ editor: e, options: t, dataAttribute: n, doc: a, selection: o }) {
  if (!(e.isEditable || !t.showOnlyWhenEditable)) return null;
  const { anchor: r } = o, i = [], s = e.isEmpty;
  if (t.showOnlyCurrent && !t.includeChildren) {
    const l = a.resolve(r), c = l.depth > 0 ? l.node(1) : l.nodeAfter, d = l.depth > 0 ? l.before(1) : r;
    if (c && c.type.isTextblock && Kr(c)) {
      const h = r >= d && r <= d + c.nodeSize;
      i.push(ai({ editor: e, isEmptyDoc: s, dataAttribute: n, hasAnchor: h, placeholder: t.placeholder, classes: { emptyEditor: t.emptyEditorClass, emptyNode: oi(t.emptyNodeClass, { editor: e, node: c, pos: d, hasAnchor: h }) }, node: c, pos: d }));
    }
  } else i.push(...ri({ editor: e, options: t, dataAttribute: n, doc: a, selection: o, from: 0, to: a.content.size }));
  return ft.create(a, i);
}
function Fn(e, t) {
  const n = e.resolve(t);
  if (n.depth === 0) {
    var a;
    const r = (a = n.nodeAfter) !== null && a !== void 0 ? a : n.nodeBefore;
    if (!r) return { from: t, to: t };
    const i = n.nodeAfter ? t : t - r.nodeSize;
    return { from: i, to: i + r.nodeSize };
  }
  const o = n.before(1);
  return { from: o, to: o + n.node(1).nodeSize };
}
function bn(e, t) {
  return { from: Math.max(0, t.from - 1), to: Math.min(e.content.size, t.to - 1) };
}
function Fl(e, t, n) {
  const a = [];
  return e.forEach((o, r) => {
    const i = r, s = i + o.nodeSize, l = i + 1, c = s + 1;
    l < n && c > t && a.push({ from: i, to: s });
  }), a;
}
function bl(e) {
  if (e.length === 0) return [];
  const t = [...e].sort((a, o) => a.from - o.from), n = [{ ...t[0] }];
  for (let a = 1; a < t.length; a += 1) {
    const o = n[n.length - 1], r = t[a];
    r.from <= o.to ? o.to = Math.max(o.to, r.to) : n.push({ ...r });
  }
  return n;
}
function yl(e, t) {
  const n = Fl(e, t.from, t.to);
  return n.push(bn(e, Fn(e, t.from))), t.to > t.from ? n.push(bn(e, Fn(e, Math.min(t.to, e.content.size + 1) - 1))) : t.from < e.content.size + 1 && n.push(bn(e, Fn(e, Math.min(t.from + 1, e.content.size)))), n;
}
function wl(e, t, n) {
  const a = [];
  if (e.docChanged) {
    const o = Vr(e);
    for (const r of o) a.push(...yl(n.doc, r.newRange));
  }
  return e.selectionSet && (a.push(bn(n.doc, Fn(n.doc, e.mapping.map(t.selection.anchor)))), a.push(bn(n.doc, Fn(n.doc, n.selection.anchor)))), bl(a);
}
function kl(e, t, n) {
  const a = Math.max(0, Math.min(e, n.content.size));
  return { from: a, to: Math.max(a, Math.min(t, n.content.size)) };
}
function vl({ decorations: e, ranges: t, editor: n, options: a, dataAttribute: o, doc: r, selection: i }) {
  let s = e;
  for (const l of t) {
    const { from: c, to: d } = kl(l.from, l.to, r), h = s.find(c, d).filter((m) => m.from >= c && m.to <= d);
    h.length && (s = s.remove(h));
    const p = ri({ editor: n, options: a, dataAttribute: o, doc: r, selection: i, from: c, to: d });
    p.length && (s = s.add(r, p));
  }
  return s;
}
function _l({ editor: e, options: t, dataAttribute: n }) {
  return { init(a, o) {
    const r = ii({ editor: e, options: t, dataAttribute: n, doc: o.doc, selection: o.selection });
    return r ?? ft.empty;
  }, apply(a, o, r, i) {
    return !a.docChanged && !a.selectionSet ? o : vl({ decorations: o.map(a.mapping, a.doc), ranges: wl(a, r, i), editor: e, options: t, dataAttribute: n, doc: i.doc, selection: i.selection });
  } };
}
function El(e) {
  return e.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9-]/g, "").replace(/^[0-9-]+/, "").replace(/^-+/, "").toLowerCase();
}
function Cl({ editor: e, options: t }) {
  const n = t.dataAttribute ? `data-${El(t.dataAttribute)}` : `data-${ni}`, a = t.showOnlyCurrent && !t.includeChildren;
  return new Oe({ key: $o, ...a ? {} : { state: _l({ editor: e, options: t, dataAttribute: n }) }, props: { decorations: a ? ({ doc: o, selection: r }) => ii({ editor: e, options: t, dataAttribute: n, doc: o, selection: r }) : (o) => {
    var r;
    return t.showOnlyWhenEditable && !e.isEditable ? ft.empty : (r = $o.getState(o)) !== null && r !== void 0 ? r : ft.empty;
  } } });
}
const Al = Xe.create({ name: "placeholder", addOptions() {
  return { emptyEditorClass: "is-editor-empty", emptyNodeClass: "is-empty", dataAttribute: ni, placeholder: "Write something …", showOnlyWhenEditable: !0, showOnlyCurrent: !0, includeChildren: !1 };
}, addProseMirrorPlugins() {
  return [Cl({ editor: this.editor, options: this.options })];
} });
function ao(e, t) {
  return !e.selection.empty && !Jr(e.selection) && t.isEditable;
}
function xl(e, t) {
  return ao(e, t) && !t.isFocused && !t.view.dragging;
}
function Dl() {
  var e;
  (e = window.getSelection()) === null || e === void 0 || e.removeAllRanges();
}
function Bl(e) {
  e.focus();
}
Xe.create({ name: "selection", addOptions() {
  return { className: "selection" };
}, addProseMirrorPlugins() {
  const { editor: e, options: t } = this;
  return [new Oe({ key: new ht("selection"), props: { decorations(n) {
    return xl(n, e) ? ft.create(n.doc, [Rt.inline(n.selection.from, n.selection.to, { class: t.className })]) : null;
  }, handleDOMEvents: { blur(n) {
    return ao(n.state, e) && Dl(), !1;
  }, focus(n) {
    return ao(n.state, e) && requestAnimationFrame(() => {
      !e.isDestroyed && n.hasFocus() && Bl(n);
    }), !1;
  } } } })];
} });
function er({ types: e, node: t }) {
  return t && Array.isArray(e) && e.includes(t.type) || (t == null ? void 0 : t.type) === e;
}
const Sl = Xe.create({ name: "trailingNode", addOptions() {
  return { node: void 0, notAfter: [] };
}, addProseMirrorPlugins() {
  var e;
  const t = new ht(this.name), n = this.options.node || ((e = this.editor.schema.topNodeType.contentMatch.defaultType) === null || e === void 0 ? void 0 : e.name) || "paragraph", a = Object.entries(this.editor.schema.nodes).map(([, o]) => o).filter((o) => (this.options.notAfter || []).concat(n).includes(o.name));
  return [new Oe({ key: t, appendTransaction: (o, r, i) => {
    const { doc: s, tr: l, schema: c } = i, d = t.getState(i), h = s.content.size, p = c.nodes[n];
    if (!o.some((m) => m.getMeta("skipTrailingNode")) && d)
      return l.insert(h, p.create());
  }, state: { init: (o, r) => {
    const i = r.tr.doc.lastChild;
    return !er({ node: i, types: a });
  }, apply: (o, r) => {
    if (!o.docChanged || o.getMeta("__uniqueIDTransaction")) return r;
    const i = o.doc.lastChild;
    return !er({ node: i, types: a });
  } } })];
} }), Ml = Xe.create({ name: "undoRedo", addOptions() {
  return { depth: 100, newGroupDelay: 500 };
}, addCommands() {
  return { undo: () => ({ state: e, dispatch: t }) => xs(e, t), redo: () => ({ state: e, dispatch: t }) => As(e, t) };
}, addProseMirrorPlugins() {
  return [Cs(this.options)];
}, addKeyboardShortcuts() {
  return { "Mod-z": () => this.editor.commands.undo(), "Shift-Mod-z": () => this.editor.commands.redo(), "Mod-y": () => this.editor.commands.redo(), "Mod-я": () => this.editor.commands.undo(), "Shift-Mod-я": () => this.editor.commands.redo() };
} });
var Tl = Al;
const si = /* @__PURE__ */ new WeakSet(), li = /* @__PURE__ */ new WeakSet();
function qt(e) {
  const t = e;
  return si.add(t), t;
}
function oo(e) {
  return Array.isArray(e) && si.has(e);
}
function ui(e) {
  return e.flatMap((t) => t == null ? [] : Array.isArray(t) && li.has(t) && !oo(t) ? ui(t) : [t]);
}
function Ll(e, t) {
  if (e === "slot") return 0;
  if (e instanceof Function) {
    const o = e(t);
    return Array.isArray(o) && !oo(o) && !li.has(o) ? qt(o) : o;
  }
  const { children: n, ...a } = t ?? {};
  if (e === "svg") throw new Error("SVG elements are not supported in the JSX syntax, use the array syntax instead");
  if (Array.isArray(n)) {
    if (oo(n)) return qt([e, a, n]);
    if (n.length === 0) return qt([e, a]);
    const o = ui(n);
    return o.length === 0 ? qt([e, a]) : qt([e, a, ...o]);
  }
  return n != null ? qt([e, a, n]) : qt([e, a]);
}
const ea = (e, t) => Ll(e, t), Rl = (e, t) => {
  var n;
  const { state: a } = e, { selection: o } = a;
  if (!o.empty) return !1;
  const { $from: r } = o;
  if (r.parentOffset !== 0) return !1;
  const i = r.depth - 1;
  if (i < 0) return !1;
  const s = r.node(i), l = r.index(i);
  if (l === 0) return !1;
  if (s.type === t) return e.commands.lift(t.name);
  const c = s.child(l - 1);
  if (c.type !== t || !(!((n = c.lastChild) === null || n === void 0) && n.isTextblock)) return !1;
  const d = r.before() - 1 - 1;
  return e.commands.command(({ tr: h, dispatch: p }) => {
    if (!p) return !0;
    const m = r.parent.content, f = new kt(m, 0, 0);
    return h.replace(d, r.after(), f), h.setSelection(fe.create(h.doc, d + m.size)), h.scrollIntoView(), p(h), !0;
  });
}, Pl = /^\s*>\s$/, Hl = Ce.create({ name: "blockquote", addOptions() {
  return { HTMLAttributes: {} };
}, content: "block+", group: "block", defining: !0, parseHTML() {
  return [{ tag: "blockquote" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ea("blockquote", { ...Se(this.options.HTMLAttributes, e), children: ea("slot", {}) });
}, parseMarkdown: (e, t) => {
  var n;
  const a = (n = t.parseBlockChildren) !== null && n !== void 0 ? n : t.parseChildren;
  return t.createNode("blockquote", void 0, a(e.tokens || []));
}, renderMarkdown: (e, t) => {
  if (!e.content) return "";
  const n = ">", a = [];
  return e.content.forEach((o, r) => {
    var i, s;
    const l = ((i = (s = t.renderChild) === null || s === void 0 ? void 0 : s.call(t, o, r)) !== null && i !== void 0 ? i : t.renderChildren([o])).split(`
`).map((c) => c.trim() === "" ? n : `${n} ${c}`);
    a.push(l.join(`
`));
  }), a.join(`
${n}
`);
}, addCommands() {
  return { setBlockquote: () => ({ commands: e }) => e.wrapIn(this.name), toggleBlockquote: () => ({ commands: e }) => e.toggleWrap(this.name), unsetBlockquote: () => ({ commands: e }) => e.lift(this.name) };
}, addKeyboardShortcuts() {
  return { "Mod-Shift-b": () => this.editor.commands.toggleBlockquote(), Backspace: () => Rl(this.editor, this.type) };
}, addInputRules() {
  return [ln({ find: Pl, type: this.type })];
} }), Il = /(?:^|\s)(\*\*(?!\s+\*\*)((?:[^*]+))\*\*(?!\s+\*\*))$/, Nl = /(?:^|\s)(\*\*(?!\s+\*\*)((?:[^*]+))\*\*(?!\s+\*\*))/g, zl = /(?:^|\s)(__(?!\s+__)((?:[^_]+))__(?!\s+__))$/, Wl = /(?:^|\s)(__(?!\s+__)((?:[^_]+))__(?!\s+__))/g, Ol = Pt.create({ name: "bold", addOptions() {
  return { HTMLAttributes: {} };
}, parseHTML() {
  return [{ tag: "strong" }, { tag: "b", getAttrs: (e) => e.style.fontWeight !== "normal" && null }, { style: "font-weight=400", clearMark: (e) => e.type.name === this.name }, { style: "font-weight", getAttrs: (e) => /^(bold(er)?|[5-9]\d{2,})$/.test(e) && null }];
}, renderHTML({ HTMLAttributes: e }) {
  return ea("strong", { ...Se(this.options.HTMLAttributes, e), children: ea("slot", {}) });
}, markdownTokenName: "strong", parseMarkdown: (e, t) => t.applyMark("bold", t.parseInline(e.tokens || [])), markdownOptions: { htmlReopen: { open: "<strong>", close: "</strong>" } }, renderMarkdown: (e, t) => `**${t.renderChildren(e)}**`, addCommands() {
  return { setBold: () => ({ commands: e }) => e.setMark(this.name), toggleBold: () => ({ commands: e }) => e.toggleMark(this.name), unsetBold: () => ({ commands: e }) => e.unsetMark(this.name) };
}, addKeyboardShortcuts() {
  return { "Mod-b": () => this.editor.commands.toggleBold(), "Mod-B": () => this.editor.commands.toggleBold() };
}, addInputRules() {
  return [Xt({ find: Il, type: this.type }), Xt({ find: zl, type: this.type })];
}, addPasteRules() {
  return [Ot({ find: Nl, type: this.type }), Ot({ find: Wl, type: this.type })];
} }), ql = (e) => {
  const t = /`([^`]+)`(?!`)$/.exec(e);
  return !t || t.index > 0 && e[t.index - 1] === "`" ? null : { index: t.index, text: t[0], replaceWith: t[1] };
}, jl = (e) => {
  const t = /`([^`]+)`(?!`)/g, n = [];
  let a;
  for (; (a = t.exec(e)) !== null; )
    a.index > 0 && e[a.index - 1] === "`" || n.push({ index: a.index, text: a[0], replaceWith: a[1] });
  return n;
};
function Gl(e) {
  const t = new Set((e.match(/`+/g) || []).map((a) => a.length));
  let n = 1;
  for (; t.has(n); ) n += 1;
  return n;
}
const Ul = Pt.create({ name: "code", addOptions() {
  return { HTMLAttributes: {} };
}, excludes: "_", code: !0, exitable: !0, parseHTML() {
  return [{ tag: "code" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["code", Se(this.options.HTMLAttributes, e), 0];
}, markdownTokenName: "codespan", parseMarkdown: (e, t) => t.applyMark("code", [{ type: "text", text: e.text || "" }]), renderMarkdown: (e, t, n) => {
  var a;
  if (!e.content) return "";
  const o = typeof (n == null || (a = n.meta) === null || a === void 0 ? void 0 : a.markText) == "string" ? n.meta.markText : "", r = "`".repeat(Gl(o)), i = o.startsWith("`") || o.endsWith("`") ? " " : "";
  return `${r}${i}${t.renderChildren(e.content)}${i}${r}`;
}, addCommands() {
  return { setCode: () => ({ commands: e }) => e.setMark(this.name), toggleCode: () => ({ commands: e }) => e.toggleMark(this.name), unsetCode: () => ({ commands: e }) => e.unsetMark(this.name) };
}, addKeyboardShortcuts() {
  return { "Mod-e": () => this.editor.commands.toggleCode() };
}, addInputRules() {
  return [Xt({ find: ql, type: this.type })];
}, addPasteRules() {
  return [Ot({ find: jl, type: this.type })];
} }), ja = 4, Kl = /^```([a-z]+)?[\s\n]$/, Vl = /^~~~([a-z]+)?[\s\n]$/, Jl = Ce.create({ name: "codeBlock", addOptions() {
  return { languageClassPrefix: "language-", exitOnTripleEnter: !0, exitOnArrowDown: !0, exitOnArrowUp: !0, defaultLanguage: null, enableTabIndentation: !1, tabSize: ja, HTMLAttributes: {} };
}, content: "text*", marks: "", group: "block", code: !0, defining: !0, addAttributes() {
  return { language: { default: this.options.defaultLanguage, parseHTML: (e) => {
    var t;
    const { languageClassPrefix: n } = this.options;
    if (!n) return null;
    const a = [...((t = e.firstElementChild) === null || t === void 0 ? void 0 : t.classList) || []].filter((o) => o.startsWith(n)).map((o) => o.replace(n, ""))[0];
    return a || null;
  }, rendered: !1 } };
}, parseHTML() {
  return [{ tag: "pre", preserveWhitespace: "full" }];
}, renderHTML({ node: e, HTMLAttributes: t }) {
  return ["pre", Se(this.options.HTMLAttributes, t), ["code", { class: e.attrs.language ? this.options.languageClassPrefix + e.attrs.language : null }, 0]];
}, markdownTokenName: "code", parseMarkdown: (e, t) => {
  var n, a;
  return ((n = e.raw) === null || n === void 0 ? void 0 : n.startsWith("```")) === !1 && ((a = e.raw) === null || a === void 0 ? void 0 : a.startsWith("~~~")) === !1 && e.codeBlockStyle !== "indented" ? [] : t.createNode("codeBlock", { language: e.lang || null }, e.text ? [t.createTextNode(e.text)] : []);
}, renderMarkdown: (e, t) => {
  var n;
  let a = "";
  const o = ((n = e.attrs) === null || n === void 0 ? void 0 : n.language) || "";
  return e.content ? a = [`\`\`\`${o}`, t.renderChildren(e.content), "```"].join(`
`) : a = `\`\`\`${o}

\`\`\``, a;
}, addCommands() {
  return { setCodeBlock: (e) => ({ commands: t }) => t.setNode(this.name, e), toggleCodeBlock: (e) => ({ commands: t }) => t.toggleNode(this.name, "paragraph", e) };
}, addKeyboardShortcuts() {
  return { "Mod-Alt-c": () => this.editor.commands.toggleCodeBlock(), Backspace: () => {
    const { empty: e, $anchor: t } = this.editor.state.selection, n = t.pos === 1;
    return !e || t.parent.type.name !== this.name ? !1 : n || !t.parent.textContent.length ? this.editor.commands.clearNodes() : !1;
  }, Tab: ({ editor: e }) => {
    var t;
    if (!this.options.enableTabIndentation) return !1;
    const n = (t = this.options.tabSize) !== null && t !== void 0 ? t : ja, { state: a } = e, { selection: o } = a, { $from: r, empty: i } = o;
    if (r.parent.type !== this.type) return !1;
    const s = " ".repeat(n);
    return i ? e.commands.insertContent(s) : e.commands.command(({ tr: l }) => {
      const { from: c, to: d } = o, h = a.doc.textBetween(c, d, `
`, `
`).split(`
`).map((p) => s + p).join(`
`);
      return l.replaceWith(c, d, a.schema.text(h)), !0;
    });
  }, "Shift-Tab": ({ editor: e }) => {
    var t;
    if (!this.options.enableTabIndentation) return !1;
    const n = (t = this.options.tabSize) !== null && t !== void 0 ? t : ja, { state: a } = e, { selection: o } = a, { $from: r, empty: i } = o;
    return r.parent.type !== this.type ? !1 : i ? e.commands.command(({ tr: s }) => {
      var l;
      const { pos: c } = r, d = r.start(), h = r.end(), p = a.doc.textBetween(d, h, `
`, `
`).split(`
`);
      let m = 0, f = 0;
      const F = c - d;
      for (let P = 0; P < p.length; P += 1) {
        if (f + p[P].length >= F) {
          m = P;
          break;
        }
        f += p[P].length + 1;
      }
      const g = ((l = p[m].match(/^ */)) === null || l === void 0 ? void 0 : l[0]) || "", y = Math.min(g.length, n);
      if (y === 0) return !0;
      let b = d;
      for (let P = 0; P < m; P += 1) b += p[P].length + 1;
      return s.delete(b, b + y), c - b <= y && s.setSelection(fe.create(s.doc, b)), !0;
    }) : e.commands.command(({ tr: s }) => {
      const { from: l, to: c } = o, d = a.doc.textBetween(l, c, `
`, `
`).split(`
`).map((h) => {
        var p;
        const m = ((p = h.match(/^ */)) === null || p === void 0 ? void 0 : p[0]) || "", f = Math.min(m.length, n);
        return h.slice(f);
      }).join(`
`);
      return s.replaceWith(l, c, a.schema.text(d)), !0;
    });
  }, Enter: ({ editor: e }) => {
    if (!this.options.exitOnTripleEnter) return !1;
    const { state: t } = e, { selection: n } = t, { $from: a, empty: o } = n;
    if (!o || a.parent.type !== this.type) return !1;
    const r = a.parentOffset === a.parent.nodeSize - 2, i = a.parent.textContent.endsWith(`

`);
    return !r || !i ? !1 : e.chain().command(({ tr: s }) => (s.delete(a.pos - 2, a.pos), !0)).exitCode().run();
  }, ArrowUp: ({ editor: e }) => {
    if (!this.options.exitOnArrowUp) return !1;
    const { state: t } = e, { selection: n } = t, { $from: a, empty: o } = n;
    if (!o || a.parent.type !== this.type || a.parentOffset !== 0) return !1;
    const r = a.before();
    return r > 0 ? !1 : e.commands.insertDefaultBlock({ pos: r });
  }, ArrowDown: ({ editor: e }) => {
    if (!this.options.exitOnArrowDown) return !1;
    const { state: t } = e, { selection: n, doc: a } = t, { $from: o, empty: r } = n;
    if (!r || o.parent.type !== this.type || o.parentOffset !== o.parent.nodeSize - 2) return !1;
    const i = o.after();
    return i === void 0 ? !1 : a.nodeAt(i) ? e.commands.command(({ tr: s }) => (s.setSelection(it.near(a.resolve(i))), !0)) : e.commands.exitCode();
  } };
}, addInputRules() {
  return [no({ find: Kl, type: this.type, getAttributes: (e) => ({ language: e[1] }) }), no({ find: Vl, type: this.type, getAttributes: (e) => ({ language: e[1] }) })];
}, addProseMirrorPlugins() {
  return [new Oe({ key: new ht("codeBlockVSCodeHandler"), props: { handlePaste: (e, t) => {
    if (!t.clipboardData || this.editor.isActive(this.type.name)) return !1;
    const n = t.clipboardData.getData("text/plain"), a = t.clipboardData.getData("vscode-editor-data"), o = a ? JSON.parse(a) : void 0, r = o == null ? void 0 : o.mode;
    if (!n || !r) return !1;
    const { tr: i, schema: s } = e.state, l = s.text(n.replace(/\r\n?/g, `
`));
    return i.replaceSelectionWith(this.type.create({ language: r }, l)), i.selection.$from.parent.type !== this.type && i.setSelection(fe.near(i.doc.resolve(Math.max(0, i.selection.from - 2)))), i.setMeta("paste", !0), e.dispatch(i), !0;
  } } })];
} }), Xl = Ce.create({ name: "doc", topNode: !0, content: "block+", renderMarkdown: (e, t) => e.content ? t.renderChildren(e.content, `

`) : "" }), Yl = Ce.create({ name: "hardBreak", markdownTokenName: "br", addOptions() {
  return { keepMarks: !0, HTMLAttributes: {} };
}, inline: !0, group: "inline", selectable: !1, linebreakReplacement: !0, parseHTML() {
  return [{ tag: "br" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["br", Se(this.options.HTMLAttributes, e)];
}, renderText() {
  return `
`;
}, renderMarkdown: () => `  
`, parseMarkdown: () => ({ type: "hardBreak" }), addCommands() {
  return { setHardBreak: () => ({ commands: e, chain: t, state: n, editor: a }) => e.first([() => e.exitCode(), () => e.command(() => {
    const { selection: o, storedMarks: r } = n;
    if (o.$from.parent.type.spec.isolating) return !1;
    const { keepMarks: i } = this.options, { splittableMarks: s } = a.extensionManager, l = r || o.$to.parentOffset && o.$from.marks();
    return t().insertContent({ type: this.name }).command(({ tr: c, dispatch: d }) => {
      if (d && l && i) {
        const h = l.filter((p) => s.includes(p.type.name));
        c.ensureMarks(h);
      }
      return !0;
    }).scrollIntoView().run();
  })]) };
}, addKeyboardShortcuts() {
  return { "Mod-Enter": () => this.editor.commands.setHardBreak(), "Shift-Enter": () => this.editor.commands.setHardBreak() };
} }), Ql = Ce.create({ name: "heading", addOptions() {
  return { levels: [1, 2, 3, 4, 5, 6], HTMLAttributes: {} };
}, content: "inline*", group: "block", defining: !0, addAttributes() {
  return { level: { default: 1, rendered: !1 } };
}, parseHTML() {
  return this.options.levels.map((e) => ({ tag: `h${e}`, attrs: { level: e } }));
}, renderHTML({ node: e, HTMLAttributes: t }) {
  return [`h${this.options.levels.includes(e.attrs.level) ? e.attrs.level : this.options.levels[0]}`, Se(this.options.HTMLAttributes, t), 0];
}, parseMarkdown(e, t) {
  const n = e.depth || 1;
  return this.options.levels.includes(n) ? t.createNode("heading", { level: n }, t.parseInline(e.tokens || [])) : t.createNode("paragraph", void 0, t.parseInline(e.tokens || []));
}, renderMarkdown: (e, t) => {
  var n;
  const a = !((n = e.attrs) === null || n === void 0) && n.level ? parseInt(e.attrs.level, 10) : 1, o = "#".repeat(a);
  return e.content ? `${o} ${t.renderChildren(e.content)}` : "";
}, addCommands() {
  return { setHeading: (e) => ({ commands: t }) => this.options.levels.includes(e.level) ? t.setNode(this.name, e) : !1, toggleHeading: (e) => ({ commands: t }) => this.options.levels.includes(e.level) ? t.toggleNode(this.name, "paragraph", e) : !1 };
}, addKeyboardShortcuts() {
  return this.options.levels.reduce((e, t) => ({ ...e, [`Mod-Alt-${t}`]: () => this.editor.commands.toggleHeading({ level: t }) }), {});
}, addInputRules() {
  return this.options.levels.map((e) => no({ find: new RegExp(`^(#{${Math.min(...this.options.levels)},${e}})\\s$`), type: this.type, getAttributes: { level: e } }));
} }), Zl = Ce.create({ name: "horizontalRule", addOptions() {
  return { HTMLAttributes: {}, nextNodeType: "paragraph" };
}, group: "block", parseHTML() {
  return [{ tag: "hr" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["hr", Se(this.options.HTMLAttributes, e)];
}, markdownTokenName: "hr", parseMarkdown: (e, t) => t.createNode("horizontalRule"), renderMarkdown: () => "---", addCommands() {
  return { setHorizontalRule: () => ({ chain: e, state: t }) => {
    if (!Bs(t, t.schema.nodes[this.name])) return !1;
    const { selection: n } = t, { $to: a } = n, o = e();
    return Jr(n) ? o.insertContentAt(a.pos, { type: this.name }) : o.insertContent({ type: this.name }), o.command(({ state: r, tr: i, dispatch: s }) => {
      if (s) {
        const { $to: l } = i.selection, c = l.end();
        if (l.nodeAfter)
          l.nodeAfter.isTextblock ? i.setSelection(fe.create(i.doc, l.pos + 1)) : l.nodeAfter.isBlock ? i.setSelection(hn.create(i.doc, l.pos)) : i.setSelection(fe.create(i.doc, l.pos));
        else {
          const d = r.schema.nodes[this.options.nextNodeType] || l.parent.type.contentMatch.defaultType, h = d == null ? void 0 : d.create();
          h && (i.insert(c, h), i.setSelection(fe.create(i.doc, c + 1)));
        }
        i.scrollIntoView();
      }
      return !0;
    }).run();
  } };
}, addInputRules() {
  return [Ds({ find: /^(?:---|—-|___\s|\*\*\*\s)$/, type: this.type })];
} }), $l = /(?:^|\s)(\*(?!\s+\*)((?:[^*]+))\*(?!\s+\*))$/, eu = /(?:^|\s)(\*(?!\s+\*)((?:[^*]+))\*(?!\s+\*))/g, tu = /(?:^|\s)(_(?!\s+_)((?:[^_]+))_(?!\s+_))$/, nu = /(?:^|\s)(_(?!\s+_)((?:[^_]+))_(?!\s+_))/g, au = Pt.create({ name: "italic", addOptions() {
  return { HTMLAttributes: {} };
}, parseHTML() {
  return [{ tag: "em" }, { tag: "i", getAttrs: (e) => e.style.fontStyle !== "normal" && null }, { style: "font-style=normal", clearMark: (e) => e.type.name === this.name }, { style: "font-style=italic" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["em", Se(this.options.HTMLAttributes, e), 0];
}, addCommands() {
  return { setItalic: () => ({ commands: e }) => e.setMark(this.name), toggleItalic: () => ({ commands: e }) => e.toggleMark(this.name), unsetItalic: () => ({ commands: e }) => e.unsetMark(this.name) };
}, markdownTokenName: "em", parseMarkdown: (e, t) => t.applyMark("italic", t.parseInline(e.tokens || [])), markdownOptions: { htmlReopen: { open: "<em>", close: "</em>" } }, renderMarkdown: (e, t) => `*${t.renderChildren(e)}*`, addKeyboardShortcuts() {
  return { "Mod-i": () => this.editor.commands.toggleItalic(), "Mod-I": () => this.editor.commands.toggleItalic() };
}, addInputRules() {
  return [Xt({ find: $l, type: this.type }), Xt({ find: tu, type: this.type })];
}, addPasteRules() {
  return [Ot({ find: eu, type: this.type }), Ot({ find: nu, type: this.type })];
} }), ou = "aaa1rp3bb0ott3vie4c1le2ogado5udhabi7c0ademy5centure6ountant0s9o1tor4d0s1ult4e0g1ro2tna4f0l1rica5g0akhan5ency5i0g1rbus3force5tel5kdn3l0ibaba4pay4lfinanz6state5y2sace3tom5m0azon4ericanexpress7family11x2fam3ica3sterdam8nalytics7droid5quan4z2o0l2partments8p0le4q0uarelle8r0ab1mco4chi3my2pa2t0e3s0da2ia2sociates9t0hleta5torney7u0ction5di0ble3o3spost5thor3o0s4w0s2x0a2z0ure5ba0by2idu3namex4d1k2r0celona5laycard4s5efoot5gains6seball5ketball8uhaus5yern5b0c1t1va3cg1n2d1e0ats2uty4er2rlin4st0buy5t2f1g1h0arti5i0ble3d1ke2ng0o3o1z2j1lack0friday9ockbuster8g1omberg7ue3m0s1w2n0pparibas9o0ats3ehringer8fa2m1nd2o0k0ing5sch2tik2on4t1utique6x2r0adesco6idgestone9oadway5ker3ther5ussels7s1t1uild0ers6siness6y1zz3v1w1y1z0h3ca0b1fe2l0l1vinklein9m0era3p2non3petown5ital0one8r0avan4ds2e0er0s4s2sa1e1h1ino4t0ering5holic7ba1n1re3c1d1enter4o1rn3f0a1d2g1h0anel2nel4rity4se2t2eap3intai5ristmas6ome4urch5i0priani6rcle4sco3tadel4i0c2y3k1l0aims4eaning6ick2nic1que6othing5ud3ub0med6m1n1o0ach3des3ffee4llege4ogne5m0mbank4unity6pany2re3uter5sec4ndos3struction8ulting7tact3ractors9oking4l1p2rsica5untry4pon0s4rses6pa2r0edit0card4union9icket5own3s1uise0s6u0isinella9v1w1x1y0mru3ou3z2dad1nce3ta1e1ing3sun4y2clk3ds2e0al0er2s3gree4livery5l1oitte5ta3mocrat6ntal2ist5si0gn4v2hl2iamonds6et2gital5rect0ory7scount3ver5h2y2j1k1m1np2o0cs1tor4g1mains5t1wnload7rive4tv2ubai3pont4rban5vag2r2z2earth3t2c0o2deka3u0cation8e1g1mail3erck5nergy4gineer0ing9terprises10pson4quipment8r0icsson6ni3s0q1tate5t1u0rovision8s2vents5xchange6pert3osed4ress5traspace10fage2il1rwinds6th3mily4n0s2rm0ers5shion4t3edex3edback6rrari3ero6i0delity5o2lm2nal1nce1ial7re0stone6mdale6sh0ing5t0ness6j1k1lickr3ghts4r2orist4wers5y2m1o0o0d1tball6rd1ex2sale4um3undation8x2r0ee1senius7l1ogans4ntier7tr2ujitsu5n0d2rniture7tbol5yi3ga0l0lery3o1up4me0s3p1rden4y2b0iz3d0n2e0a1nt0ing5orge5f1g0ee3h1i0ft0s3ves2ing5l0ass3e1obal2o4m0ail3bh2o1x2n1odaddy5ld0point6f2odyear5g0le4p1t1v2p1q1r0ainger5phics5tis4een3ipe3ocery4up4s1t1u0cci3ge2ide2tars5ru3w1y2hair2mburg5ngout5us3bo2dfc0bank7ealth0care8lp1sinki6re1mes5iphop4samitsu7tachi5v2k0t2m1n1ockey4ldings5iday5medepot5goods5s0ense7nda3rse3spital5t0ing5t0els3mail5use3w2r1sbc3t1u0ghes5yatt3undai7ibm2cbc2e1u2d1e0ee3fm2kano4l1m0amat4db2mo0bilien9n0c1dustries8finiti5o2g1k1stitute6urance4e4t0ernational10uit4vestments10o1piranga7q1r0ish4s0maili5t0anbul7t0au2v3jaguar4va3cb2e0ep2tzt3welry6io2ll2m0p2nj2o0bs1urg4t1y2p0morgan6rs3uegos6kaufen5ddi3e0rryhotels6properties14fh2g1h1i0a1ds2m1ndle4tchen5wi3m1n1oeln3matsu5sher5p0mg2n2r0d1ed3uokgroup8w1y0oto4z2la0caixa5mborghini8er3nd0rover6xess5salle5t0ino3robe5w0yer5b1c1ds2ease3clerc5frak4gal2o2xus4gbt3i0dl2fe0insurance9style7ghting6ke2lly3mited4o2ncoln4k2ve1ing5k1lc1p2oan0s3cker3us3l1ndon4tte1o3ve3pl0financial11r1s1t0d0a3u0ndbeck6xe1ury5v1y2ma0drid4if1son4keup4n0agement7go3p1rket0ing3s4riott5shalls7ttel5ba2c0kinsey7d1e0d0ia3et2lbourne7me1orial6n0u2rck0msd7g1h1iami3crosoft7l1ni1t2t0subishi9k1l0b1s2m0a2n1o0bi0le4da2e1i1m1nash3ey2ster5rmon3tgage6scow4to0rcycles9v0ie4p1q1r1s0d2t0n1r2u0seum3ic4v1w1x1y1z2na0b1goya4me2vy3ba2c1e0c1t0bank4flix4work5ustar5w0s2xt0direct7us4f0l2g0o2hk2i0co2ke1on3nja3ssan1y5l1o0kia3rton4w0ruz3tv4p1r0a1w2tt2u1yc2z2obi1server7ffice5kinawa6layan0group9lo3m0ega4ne1g1l0ine5oo2pen3racle3nge4g0anic5igins6saka4tsuka4t2vh3pa0ge2nasonic7ris2s1tners4s1y3y2ccw3e0t2f0izer5g1h0armacy6d1ilips5one2to0graphy6s4ysio5ics1tet2ures6d1n0g1k2oneer5zza4k1l0ace2y0station9umbing5s3m1n0c2ohl2ker3litie5rn2st3r0axi3ess3ime3o0d0uctions8f1gressive8mo2perties3y5tection8u0dential9s1t1ub2w0c2y2qa1pon3uebec3st5racing4dio4e0ad1lestate6tor2y4cipes5d0umbrella9hab3ise0n3t2liance6n0t0als5pair3ort3ublican8st0aurant8view0s5xroth6ich0ardli6oh3l1o1p2o0cks3deo3gers4om3s0vp3u0gby3hr2n2w0e2yukyu6sa0arland6fe0ty4kura4le1on3msclub4ung5ndvik0coromant12ofi4p1rl2s1ve2xo3b0i1s2c0b1haeffler7midt4olarships8ol3ule3warz5ience5ot3d1e0arch3t2cure1ity6ek2lect4ner3rvices6ven3w1x0y3fr2g1h0angrila6rp3ell3ia1ksha5oes2p0ping5uji3w3i0lk2na1gles5te3j1k0i0n2y0pe4l0ing4m0art3ile4n0cf3o0ccer3ial4ftbank4ware6hu2lar2utions7ng1y2y2pa0ce3ort2t3r0l2s1t0ada2ples4r1tebank4farm7c0group6ockholm6rage3e3ream4udio2y3yle4u0cks3pplies3y2ort5rf1gery5zuki5v1watch4iss4x1y0dney4stems6z2tab1ipei4lk2obao4rget4tamotors6r2too4x0i3c0i2d0k2eam2ch0nology8l1masek5nnis4va3f1g1h0d1eater2re6iaa2ckets5enda4ps2res2ol4j0maxx4x2k0maxx5l1m0all4n1o0day3kyo3ols3p1ray3shiba5tal3urs3wn2yota3s3r0ade1ing4ining5vel0ers0insurance16ust3v2t1ube2i1nes3shu4v0s2w1z2ua1bank3s2g1k1nicom3versity8o2ol2ps2s1y1z2va0cations7na1guard7c1e0gas3ntures6risign5mögensberater2ung14sicherung10t2g1i0ajes4deo3g1king4llas4n1p1rgin4sa1ion4va1o3laanderen9n1odka3lvo3te1ing3o2yage5u2wales2mart4ter4ng0gou5tch0es6eather0channel12b0cam3er2site5d0ding5ibo2r3f1hoswho6ien2ki2lliamhill9n0dows4e1ners6me2oodside6rk0s2ld3w2s1tc1f3xbox3erox4ihuan4n2xx2yz3yachts4hoo3maxun5ndex5e1odobashi7ga2kohama6u0tube6t1un3za0ppos4ra3ero3ip2m1one3uerich6w2", ru = "ελ1υ2бг1ел3дети4ею2католик6ом3мкд2он1сква6онлайн5рг3рус2ф2сайт3рб3укр3қаз3հայ3ישראל5קום3ابوظبي5رامكو5لاردن4بحرين5جزائر5سعودية6عليان5مغرب5مارات5یران5بارت2زار4يتك3ھارت5تونس4سودان3رية5شبكة4عراق2ب2مان4فلسطين6قطر3كاثوليك6وم3مصر2ليسيا5وريتانيا7قع4همراه5پاکستان7ڀارت4कॉम3नेट3भारत0म्3ोत5संगठन5বাংলা5ভারত2ৰত4ਭਾਰਤ4ભારત4ଭାରତ4இந்தியா6லங்கை6சிங்கப்பூர்11భారత్5ಭಾರತ4ഭാരതം5ලංකා4คอม3ไทย3ລາວ3გე2みんな3アマゾン4クラウド4グーグル4コム2ストア3セール3ファッション6ポイント4世界2中信1国1國1文网3亚马逊3企业2佛山2信息2健康2八卦2公司1益2台湾1灣2商城1店1标2嘉里0大酒店5在线2大拿2天主教3娱乐2家電2广东2微博2慈善2我爱你3手机2招聘2政务1府2新加坡2闻2时尚2書籍2机构2淡马锡3游戏2澳門2点看2移动2组织机构4网址1店1站1络2联通2谷歌2购物2通販2集团2電訊盈科4飞利浦3食品2餐厅2香格里拉3港2닷넷1컴2삼성2한국2", ro = "numeric", io = "ascii", so = "alpha", yn = "asciinumeric", fn = "alphanumeric", lo = "domain", ci = "emoji", iu = "scheme", su = "slashscheme", Ga = "whitespace";
function lu(e, t) {
  return e in t || (t[e] = []), t[e];
}
function Ut(e, t, n) {
  t[ro] && (t[yn] = !0, t[fn] = !0), t[io] && (t[yn] = !0, t[so] = !0), t[yn] && (t[fn] = !0), t[so] && (t[fn] = !0), t[fn] && (t[lo] = !0), t[ci] && (t[lo] = !0);
  for (const a in t) {
    const o = lu(a, n);
    o.indexOf(e) < 0 && o.push(e);
  }
}
function uu(e, t) {
  const n = {};
  for (const a in t)
    t[a].indexOf(e) >= 0 && (n[a] = !0);
  return n;
}
function rt(e = null) {
  this.j = {}, this.jr = [], this.jd = null, this.t = e;
}
rt.groups = {};
rt.prototype = { accepts() {
  return !!this.t;
}, go(e) {
  const t = this, n = t.j[e];
  if (n)
    return n;
  for (let a = 0; a < t.jr.length; a++) {
    const o = t.jr[a][0], r = t.jr[a][1];
    if (r && o.test(e))
      return r;
  }
  return t.jd;
}, has(e, t = !1) {
  return t ? e in this.j : !!this.go(e);
}, ta(e, t, n, a) {
  for (let o = 0; o < e.length; o++)
    this.tt(e[o], t, n, a);
}, tr(e, t, n, a) {
  a = a || rt.groups;
  let o;
  return t && t.j ? o = t : (o = new rt(t), n && a && Ut(t, n, a)), this.jr.push([e, o]), o;
}, ts(e, t, n, a) {
  let o = this;
  const r = e.length;
  if (!r)
    return o;
  for (let i = 0; i < r - 1; i++)
    o = o.tt(e[i]);
  return o.tt(e[r - 1], t, n, a);
}, tt(e, t, n, a) {
  a = a || rt.groups;
  const o = this;
  if (t && t.j)
    return o.j[e] = t, t;
  const r = t;
  let i, s = o.go(e);
  if (s ? (i = new rt(), Object.assign(i.j, s.j), i.jr.push.apply(i.jr, s.jr), i.jd = s.jd, i.t = s.t) : i = new rt(), r) {
    if (a)
      if (i.t && typeof i.t == "string") {
        const l = Object.assign(uu(i.t, a), n);
        Ut(r, l, a);
      } else n && Ut(r, n, a);
    i.t = r;
  }
  return o.j[e] = i, i;
} };
const se = (e, t, n, a, o) => e.ta(t, n, a, o), Te = (e, t, n, a, o) => e.tr(t, n, a, o), tr = (e, t, n, a, o) => e.ts(t, n, a, o), A = (e, t, n, a, o) => e.tt(t, n, a, o), St = "WORD", uo = "UWORD", di = "ASCIINUMERICAL", hi = "ALPHANUMERICAL", Cn = "LOCALHOST", co = "TLD", ho = "UTLD", Un = "SCHEME", tn = "SLASH_SCHEME", So = "NUM", po = "WS", Mo = "NL", wn = "OPENBRACE", kn = "CLOSEBRACE", ta = "OPENBRACKET", na = "CLOSEBRACKET", aa = "OPENPAREN", oa = "CLOSEPAREN", ra = "OPENANGLEBRACKET", ia = "CLOSEANGLEBRACKET", sa = "FULLWIDTHLEFTPAREN", la = "FULLWIDTHRIGHTPAREN", ua = "LEFTCORNERBRACKET", ca = "RIGHTCORNERBRACKET", da = "LEFTWHITECORNERBRACKET", ha = "RIGHTWHITECORNERBRACKET", pa = "FULLWIDTHLESSTHAN", ma = "FULLWIDTHGREATERTHAN", fa = "AMPERSAND", ga = "APOSTROPHE", Fa = "ASTERISK", It = "AT", ba = "BACKSLASH", ya = "BACKTICK", wa = "CARET", Kt = "COLON", To = "COMMA", ka = "DOLLAR", Ct = "DOT", va = "EQUALS", Lo = "EXCLAMATION", bt = "HYPHEN", vn = "PERCENT", _a = "PIPE", Ea = "PLUS", rn = "POUND", Gt = "QUERY", Ro = "QUOTE", pi = "FULLWIDTHMIDDLEDOT", Po = "SEMI", At = "SLASH", _n = "TILDE", Ca = "UNDERSCORE", mi = "EMOJI", Aa = "SYM";
var fi = Object.freeze({ __proto__: null, ALPHANUMERICAL: hi, AMPERSAND: fa, APOSTROPHE: ga, ASCIINUMERICAL: di, ASTERISK: Fa, AT: It, BACKSLASH: ba, BACKTICK: ya, CARET: wa, CLOSEANGLEBRACKET: ia, CLOSEBRACE: kn, CLOSEBRACKET: na, CLOSEPAREN: oa, COLON: Kt, COMMA: To, DOLLAR: ka, DOT: Ct, EMOJI: mi, EQUALS: va, EXCLAMATION: Lo, FULLWIDTHGREATERTHAN: ma, FULLWIDTHLEFTPAREN: sa, FULLWIDTHLESSTHAN: pa, FULLWIDTHMIDDLEDOT: pi, FULLWIDTHRIGHTPAREN: la, HYPHEN: bt, LEFTCORNERBRACKET: ua, LEFTWHITECORNERBRACKET: da, LOCALHOST: Cn, NL: Mo, NUM: So, OPENANGLEBRACKET: ra, OPENBRACE: wn, OPENBRACKET: ta, OPENPAREN: aa, PERCENT: vn, PIPE: _a, PLUS: Ea, POUND: rn, QUERY: Gt, QUOTE: Ro, RIGHTCORNERBRACKET: ca, RIGHTWHITECORNERBRACKET: ha, SCHEME: Un, SEMI: Po, SLASH: At, SLASH_SCHEME: tn, SYM: Aa, TILDE: _n, TLD: co, UNDERSCORE: Ca, UTLD: ho, UWORD: uo, WORD: St, WS: po });
const xt = /[a-z]/;
let nn = /[a-z]/i, Kn = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]|\u{FE0F}/u;
try {
  nn = new RegExp("\\p{L}", "u"), Kn = new RegExp("\\p{Emoji}", "u");
} catch {
}
const Dt = /\d/, Ua = /\s/, nr = "\r", Ka = `
`, cu = "️", du = "‍", Va = "￼";
let Tn = null, Ln = null;
function hu(e = []) {
  const t = {};
  rt.groups = t;
  const n = new rt();
  Tn == null && (Tn = ar(ou)), Ln == null && (Ln = ar(ru)), A(n, "'", ga), A(n, "{", wn), A(n, "}", kn), A(n, "[", ta), A(n, "]", na), A(n, "(", aa), A(n, ")", oa), A(n, "<", ra), A(n, ">", ia), A(n, "（", sa), A(n, "）", la), A(n, "「", ua), A(n, "」", ca), A(n, "『", da), A(n, "』", ha), A(n, "＜", pa), A(n, "＞", ma), A(n, "&", fa), A(n, "*", Fa), A(n, "@", It), A(n, "`", ya), A(n, "^", wa), A(n, ":", Kt), A(n, ",", To), A(n, "$", ka), A(n, ".", Ct), A(n, "=", va), A(n, "!", Lo), A(n, "-", bt), A(n, "%", vn), A(n, "|", _a), A(n, "+", Ea), A(n, "#", rn), A(n, "?", Gt), A(n, '"', Ro), A(n, "/", At), A(n, ";", Po), A(n, "~", _n), A(n, "_", Ca), A(n, "\\", ba), A(n, "・", pi);
  const a = Te(n, Dt, So, { [ro]: !0 });
  Te(a, Dt, a);
  const o = Te(a, xt, di, { [yn]: !0 }), r = Te(a, nn, hi, { [fn]: !0 }), i = Te(n, xt, St, { [io]: !0 });
  Te(i, Dt, o), Te(i, xt, i), Te(o, Dt, o), Te(o, xt, o);
  const s = Te(n, nn, uo, { [so]: !0 });
  Te(s, xt), Te(s, Dt, r), Te(s, nn, s), Te(r, Dt, r), Te(r, xt), Te(r, nn, r);
  const l = A(n, Ka, Mo, { [Ga]: !0 }), c = A(n, nr, po, { [Ga]: !0 }), d = Te(n, Ua, po, { [Ga]: !0 });
  A(n, Va, d), A(c, Ka, l), A(c, Va, d), Te(c, Ua, d), A(d, nr), A(d, Ka), Te(d, Ua, d), A(d, Va, d);
  const h = Te(n, Kn, mi, { [ci]: !0 });
  A(h, "#"), Te(h, Kn, h), A(h, cu, h);
  const p = A(h, du);
  A(p, "#"), Te(p, Kn, h);
  const m = [[xt, i], [Dt, o]], f = [[xt, null], [nn, s], [Dt, r]];
  for (let F = 0; F < Tn.length; F++)
    Ht(n, Tn[F], co, St, m);
  for (let F = 0; F < Ln.length; F++)
    Ht(n, Ln[F], ho, uo, f);
  Ut(co, { tld: !0, ascii: !0 }, t), Ut(ho, { utld: !0, alpha: !0 }, t), Ht(n, "file", Un, St, m), Ht(n, "mailto", Un, St, m), Ht(n, "http", tn, St, m), Ht(n, "https", tn, St, m), Ht(n, "ftp", tn, St, m), Ht(n, "ftps", tn, St, m), Ut(Un, { scheme: !0, ascii: !0 }, t), Ut(tn, { slashscheme: !0, ascii: !0 }, t), e = e.sort((F, g) => F[0] > g[0] ? 1 : -1);
  for (let F = 0; F < e.length; F++) {
    const g = e[F][0], b = e[F][1] ? { [iu]: !0 } : { [su]: !0 };
    g.indexOf("-") >= 0 ? b[lo] = !0 : xt.test(g) ? Dt.test(g) ? b[yn] = !0 : b[io] = !0 : b[ro] = !0, tr(n, g, g, b);
  }
  return tr(n, "localhost", Cn, { ascii: !0 }), n.jd = new rt(Aa), { start: n, tokens: Object.assign({ groups: t }, fi) };
}
function gi(e, t) {
  const n = pu(t.replace(/[A-Z]/g, (s) => s.toLowerCase())), a = n.length, o = [];
  let r = 0, i = 0;
  for (; i < a; ) {
    let s = e, l = null, c = 0, d = null, h = -1, p = -1;
    for (; i < a && (l = s.go(n[i])); )
      s = l, s.accepts() ? (h = 0, p = 0, d = s) : h >= 0 && (h += n[i].length, p++), c += n[i].length, r += n[i].length, i++;
    r -= h, i -= p, c -= h, o.push({ t: d.t, v: t.slice(r - c, r), s: r - c, e: r });
  }
  return o;
}
function pu(e) {
  const t = [], n = e.length;
  let a = 0;
  for (; a < n; ) {
    let o = e.charCodeAt(a), r, i = o < 55296 || o > 56319 || a + 1 === n || (r = e.charCodeAt(a + 1)) < 56320 || r > 57343 ? e[a] : e.slice(a, a + 2);
    t.push(i), a += i.length;
  }
  return t;
}
function Ht(e, t, n, a, o) {
  let r;
  const i = t.length;
  for (let s = 0; s < i - 1; s++) {
    const l = t[s];
    e.j[l] ? r = e.j[l] : (r = new rt(a), r.jr = o.slice(), e.j[l] = r), e = r;
  }
  return r = new rt(n), r.jr = o.slice(), e.j[t[i - 1]] = r, r;
}
function ar(e) {
  const t = [], n = [];
  let a = 0, o = "0123456789";
  for (; a < e.length; ) {
    let r = 0;
    for (; o.indexOf(e[a + r]) >= 0; )
      r++;
    if (r > 0) {
      t.push(n.join(""));
      for (let i = parseInt(e.substring(a, a + r), 10); i > 0; i--)
        n.pop();
      a += r;
    } else
      n.push(e[a]), a++;
  }
  return t;
}
const An = { defaultProtocol: "http", events: null, format: or, formatHref: or, nl2br: !1, tagName: "a", target: null, rel: null, validate: !0, truncate: 1 / 0, className: null, attributes: null, ignoreTags: [], ignoreClasses: [], render: null };
function Ho(e, t = null) {
  let n = Object.assign({}, An);
  e && (n = Object.assign(n, e instanceof Ho ? e.o : e));
  const a = n.ignoreTags, o = [];
  for (let r = 0; r < a.length; r++)
    o.push(a[r].toUpperCase());
  this.o = n, t && (this.defaultRender = t), this.ignoreTags = o, this.ignoreClasses = n.ignoreClasses.slice();
}
Ho.prototype = { o: An, ignoreTags: [], ignoreClasses: [], isIgnoredClass(e) {
  if (typeof e != "string" || this.ignoreClasses.length === 0)
    return !1;
  const t = e.split(/\s+/);
  for (let n = 0; n < t.length; n++)
    if (this.ignoreClasses.indexOf(t[n]) >= 0)
      return !0;
  return !1;
}, defaultRender(e) {
  return e;
}, check(e) {
  return this.get("validate", e.toString(), e);
}, get(e, t, n) {
  const a = t != null;
  let o = this.o[e];
  return o && (typeof o == "object" ? (o = n.t in o ? o[n.t] : An[e], typeof o == "function" && a && (o = o(t, n))) : typeof o == "function" && a && (o = o(t, n.t, n)), o);
}, getObj(e, t, n) {
  let a = this.o[e];
  return typeof a == "function" && t != null && (a = a(t, n.t, n)), a;
}, render(e) {
  const t = e.render(this);
  return (this.get("render", null, e) || this.defaultRender)(t, e.t, e);
} };
function or(e) {
  return e;
}
function Fi(e, t) {
  this.t = "token", this.v = e, this.tk = t;
}
Fi.prototype = { isLink: !1, toString() {
  return this.v;
}, toHref(e) {
  return this.toString();
}, toFormattedString(e) {
  const t = this.toString(), n = e.get("truncate", t, this), a = e.get("format", t, this);
  return n && a.length > n ? a.substring(0, n) + "…" : a;
}, toFormattedHref(e) {
  return e.get("formatHref", this.toHref(e.get("defaultProtocol")), this);
}, startIndex() {
  return this.tk[0].s;
}, endIndex() {
  return this.tk[this.tk.length - 1].e;
}, toObject(e = An.defaultProtocol) {
  return { type: this.t, value: this.toString(), isLink: this.isLink, href: this.toHref(e), start: this.startIndex(), end: this.endIndex() };
}, toFormattedObject(e) {
  return { type: this.t, value: this.toFormattedString(e), isLink: this.isLink, href: this.toFormattedHref(e), start: this.startIndex(), end: this.endIndex() };
}, validate(e) {
  return e.get("validate", this.toString(), this);
}, render(e) {
  const t = this, n = this.toHref(e.get("defaultProtocol")), a = e.get("formatHref", n, this), o = e.get("tagName", n, t), r = this.toFormattedString(e), i = {}, s = e.get("className", n, t), l = e.get("target", n, t), c = e.get("rel", n, t), d = e.getObj("attributes", n, t), h = e.getObj("events", n, t);
  return i.href = a, s && (i.class = s), l && (i.target = l), c && (i.rel = c), d && Object.assign(i, d), { tagName: o, attributes: i, content: r, eventListeners: h };
} };
function Pa(e, t) {
  class n extends Fi {
    constructor(o, r) {
      super(o, r), this.t = e;
    }
  }
  for (const a in t)
    n.prototype[a] = t[a];
  return n.t = e, n;
}
const mu = Pa("email", { isLink: !0, toHref() {
  return "mailto:" + this.toString();
} }), rr = Pa("text"), fu = Pa("nl"), Rn = Pa("url", { isLink: !0, toHref(e = An.defaultProtocol) {
  return this.hasProtocol() ? this.v : `${e}://${this.v}`;
}, hasProtocol() {
  const e = this.tk;
  return e.length >= 2 && e[0].t !== Cn && e[1].t === Kt;
} }), Ft = (e) => new rt(e);
function gu({ groups: e }) {
  const t = e.domain.concat([fa, Fa, It, ba, ya, wa, ka, va, bt, So, vn, _a, Ea, rn, At, Aa, _n, Ca]), n = [ga, Kt, To, Ct, Lo, vn, Gt, Ro, Po, ra, ia, wn, kn, na, ta, aa, oa, sa, la, ua, ca, da, ha, pa, ma], a = [fa, ga, Fa, ba, ya, wa, ka, va, bt, wn, kn, vn, _a, Ea, rn, Gt, At, Aa, _n, Ca], o = Ft(), r = A(o, _n);
  se(r, a, r), se(r, e.domain, r);
  const i = Ft(), s = Ft(), l = Ft();
  se(o, e.domain, i), se(o, e.scheme, s), se(o, e.slashscheme, l), se(i, a, r), se(i, e.domain, i);
  const c = A(i, It);
  A(r, It, c), A(s, It, c), A(l, It, c);
  const d = A(r, Ct);
  se(d, a, r), se(d, e.domain, r);
  const h = Ft();
  se(c, e.domain, h), se(h, e.domain, h);
  const p = A(h, Ct);
  se(p, e.domain, h);
  const m = Ft(mu);
  se(p, e.tld, m), se(p, e.utld, m), A(c, Cn, m);
  const f = A(h, bt);
  A(f, bt, f), se(f, e.domain, h), se(m, e.domain, h), A(m, Ct, p), A(m, bt, f);
  const F = A(i, bt), g = A(i, Ct);
  A(F, bt, F), se(F, e.domain, i), se(g, a, r), se(g, e.domain, i);
  const y = Ft(Rn);
  se(g, e.tld, y), se(g, e.utld, y), se(y, e.domain, i), se(y, a, r), A(y, Ct, g), A(y, bt, F), A(y, It, c);
  const b = A(y, Kt), P = Ft(Rn);
  se(b, e.numeric, P);
  const _ = Ft(Rn), x = Ft();
  se(_, t, _), se(_, n, x), se(x, t, _), se(x, n, x), A(y, At, _), A(P, At, _), A(y, Gt, x), A(y, rn, _), A(P, Gt, x), A(P, rn, _);
  const U = A(s, Kt), j = A(l, Kt), D = A(j, At), C = A(D, At);
  se(s, e.domain, i), A(s, Ct, g), A(s, bt, F), se(l, e.domain, i), A(l, Ct, g), A(l, bt, F), se(U, e.domain, _), A(U, At, _), A(U, Gt, _), se(C, e.domain, _), se(C, t, _), A(C, At, _);
  const R = [[wn, kn], [ta, na], [aa, oa], [ra, ia], [sa, la], [ua, ca], [da, ha], [pa, ma]];
  for (let E = 0; E < R.length; E++) {
    const [ee, I] = R[E], re = A(_, ee);
    A(x, ee, re);
    const ue = Ft(Rn);
    se(re, t, ue);
    const de = Ft();
    se(re, n, de), A(re, I, _), se(ue, t, ue), se(ue, n, de), se(de, t, ue), se(de, n, de), A(ue, I, _), A(de, I, _);
  }
  return A(o, Cn, y), A(o, Mo, fu), { start: o, tokens: fi };
}
function Fu(e, t, n) {
  let a = n.length, o = 0, r = [], i = [];
  const s = [];
  for (; o < a; ) {
    let l = e, c = null, d = null, h = 0, p = null, m = -1, f = [];
    for (; o < a && !(c = l.go(n[o].t)); )
      i.push(n[o++]);
    for (; o < a && (d = c || l.go(n[o].t)); )
      if (c = null, l = d, o++, h++, l.accepts())
        m = 0, p = l, f = [];
      else if (m >= 0 && m++, f.push(l), s[o] && s[o].has(l))
        break;
    for (let F = 0, g = o - f.length + 1; F < f.length; F++, g++)
      (s[g] || (s[g] = /* @__PURE__ */ new Set())).add(f[F]);
    if (m < 0)
      o -= h, o < a && (i.push(n[o]), o++);
    else {
      i.length > 0 && (r.push(Ja(rr, t, i)), i = []), o -= m, h -= m;
      const F = p.t, g = n.slice(o - h, o);
      r.push(Ja(F, t, g));
    }
  }
  return i.length > 0 && r.push(Ja(rr, t, i)), r;
}
function Ja(e, t, n) {
  const a = n[0].s, o = n[n.length - 1].e, r = t.slice(a, o);
  return new e(r, n);
}
const bu = typeof console < "u" && console && console.warn || (() => {
}), yu = "until manual call of linkify.init(). Register all schemes and plugins before invoking linkify the first time.", De = { scanner: null, parser: null, tokenQueue: [], pluginQueue: [], customSchemes: [], initialized: !1 };
function wu() {
  return rt.groups = {}, De.scanner = null, De.parser = null, De.tokenQueue = [], De.pluginQueue = [], De.customSchemes = [], De.initialized = !1, De;
}
function ir(e, t = !1) {
  if (De.initialized && bu(`linkifyjs: already initialized - will not register custom scheme "${e}" ${yu}`), !/^[0-9a-z]+(-[0-9a-z]+)*$/.test(e))
    throw new Error(`linkifyjs: incorrect scheme format.
1. Must only contain digits, lowercase ASCII letters or "-"
2. Cannot start or end with "-"
3. "-" cannot repeat`);
  De.customSchemes.push([e, t]);
}
function ku() {
  De.scanner = hu(De.customSchemes);
  for (let e = 0; e < De.tokenQueue.length; e++)
    De.tokenQueue[e][1]({ scanner: De.scanner });
  De.parser = gu(De.scanner.tokens);
  for (let e = 0; e < De.pluginQueue.length; e++)
    De.pluginQueue[e][1]({ scanner: De.scanner, parser: De.parser });
  return De.initialized = !0, De;
}
function Io(e) {
  return De.initialized || ku(), Fu(De.parser.start, e, gi(De.scanner.start, e));
}
Io.scan = gi;
function bi(e, t = null, n = null) {
  if (t && typeof t == "object") {
    if (n)
      throw Error(`linkifyjs: Invalid link type ${t}; must be a string`);
    n = t, t = null;
  }
  const a = new Ho(n), o = Io(e), r = [];
  for (let i = 0; i < o.length; i++) {
    const s = o[i];
    s.isLink && (!t || s.t === t) && a.check(s) && r.push(s.toFormattedObject(a));
  }
  return r;
}
const Ha = "[\0-   ᠎ -\u2029 　]", vu = new RegExp(Ha), _u = new RegExp(`${Ha}$`), Eu = new RegExp(`${Ha}+$`), Cu = new RegExp(Ha, "g");
function Au(e, t, n) {
  var a, o;
  const r = e.doc.resolve(t.to);
  if (!(!((a = r.nodeBefore) === null || a === void 0) && a.isText)) return;
  const i = (o = e.doc.textBetween(t.from, t.to, "￼", "￼").match(Eu)) === null || o === void 0 ? void 0 : o[0];
  if (!i) return;
  const s = t.to - i.length, l = Xr(s, t.to, e.doc).filter((h) => h.mark.type === n);
  if (!l.length) return;
  const { nodeAfter: c } = r;
  if (c && l.some((h) => h.mark.isInSet(c.marks))) return;
  const d = e.storedMarks;
  e.removeMark(s, t.to, n), e.setStoredMarks(d), e.selection.empty && e.selection.from === t.to && e.removeStoredMark(n);
}
function xu(e) {
  return e.length === 1 ? e[0].isLink : e.length === 3 && e[1].isLink ? ["()", "[]"].includes(e[0].value + e[2].value) : !1;
}
function Du(e) {
  return new Oe({ key: new ht("autolink"), appendTransaction: (t, n, a) => {
    const o = t.some((l) => l.docChanged) && !n.doc.eq(a.doc), r = t.some((l) => l.getMeta("preventAutolink"));
    if (!o || r) return;
    const { tr: i } = a, s = Ss(n.doc, [...t]);
    if (!t.some(Ms)) {
      const l = [];
      s.steps.forEach((c, d) => {
        if (!(c instanceof Ts) || !c.slice.size) return;
        const h = s.mapping.slice(d + 1), p = h.map(c.from, 1), m = h.map(c.from + c.slice.size, -1);
        p < m && l.push({ from: p, to: m });
      }), l.sort((c, d) => d.to - c.to), l.forEach((c) => Au(i, c, e.type));
    }
    if (Vr(s).forEach(({ newRange: l }) => {
      const c = Ls(a.doc, l, (p) => p.isTextblock);
      let d, h;
      if (c.length > 1)
        d = c[0], h = a.doc.textBetween(d.pos, d.pos + d.node.nodeSize, void 0, " ");
      else if (c.length) {
        const p = a.doc.textBetween(l.from, l.to, " ", " ");
        if (!_u.test(p)) return;
        d = c[0], h = a.doc.textBetween(d.pos, l.to, void 0, " ");
      }
      if (d && h) {
        const p = h.split(vu).filter(Boolean);
        if (p.length <= 0) return !1;
        const m = p[p.length - 1], f = d.pos + h.lastIndexOf(m);
        if (!m) return !1;
        const F = Io(m).map((g) => g.toObject(e.defaultProtocol));
        if (!xu(F)) return !1;
        F.filter((g) => g.isLink).map((g) => ({ ...g, from: f + g.start + 1, to: f + g.end + 1 })).filter((g) => a.schema.marks.code ? !a.doc.rangeHasMark(g.from, g.to, a.schema.marks.code) : !0).filter((g) => e.validate(g.value)).filter((g) => e.shouldAutoLink(g.value)).forEach((g) => {
          Xr(g.from, g.to, a.doc).some((y) => y.mark.type === e.type) || i.addMark(g.from, g.to, e.type.create({ href: g.href }));
        });
      }
    }), !!i.steps.length)
      return i;
  } });
}
function Bu(e) {
  return new Oe({ key: new ht("handleClickLink"), props: { handleClick: (t, n, a) => {
    if (a.button !== 0 || !t.editable) return !1;
    let o = null;
    if (a.target instanceof HTMLAnchorElement) o = a.target;
    else {
      const l = a.target;
      if (!l) return !1;
      const c = e.editor.view.dom;
      o = l.closest("a"), o && !c.contains(o) && (o = null);
    }
    if (!o) return !1;
    let r = !1;
    if (e.enableClickSelection && (r = e.editor.commands.extendMarkRange(e.type.name)), e.openOnClick) {
      var i, s;
      const l = Rs(t.state, e.type.name), c = (i = o.href) !== null && i !== void 0 ? i : l.href, d = (s = o.target) !== null && s !== void 0 ? s : l.target;
      c && (window.open(c, d), r = !0);
    }
    return r;
  } } });
}
const Su = /\[([^[\]]+)\]\(((?:[^\s()]|\([^\s()]*\))+)(?:\s+(?:(["'])(.*?)\3|“(.*?)”|‘(.*?)’))?\)$/, Mu = /\[([^[\]]+)\]\(((?:[^\s()]|\([^\s()]*\))+)(?:\s+(?:(["'])(.*?)\3|“(.*?)”|‘(.*?)’))?\)/g;
function yi(e, t) {
  let n = 0;
  for (let a = t - 1; a >= 0 && e[a] === "\\"; a -= 1) n += 1;
  return n % 2 === 1;
}
function Tu(e, t) {
  let n = 0, a = 0;
  for (; a < t; ) {
    if (e[a] !== "`") {
      a += 1;
      continue;
    }
    if (n === 0 && yi(e, a)) {
      a += 1;
      continue;
    }
    let o = 0;
    for (; a < t && e[a] === "`"; )
      o += 1, a += 1;
    n === 0 ? n = o : o === n && (n = 0);
  }
  return n > 0;
}
function wi(e, t, n) {
  var a, o;
  const [, r, i] = t;
  return (t.index ? e[t.index - 1] : void 0) === "!" || yi(e, (a = t.index) !== null && a !== void 0 ? a : 0) || Tu(e, (o = t.index) !== null && o !== void 0 ? o : 0) ? !1 : !!r.trim() && n(i);
}
function ki(e) {
  var t, n;
  const [a, o, r, , i, s, l] = e, c = (t = i ?? s) !== null && t !== void 0 ? t : l;
  return { index: (n = e.index) !== null && n !== void 0 ? n : 0, text: a, replaceWith: o, data: { href: r, title: c || null, markdown: !0 } };
}
function Lu(e, t) {
  return e.index < t.index + t.text.length && t.index < e.index + e.text.length;
}
function vi(e) {
  var t, n, a;
  return { href: (t = e.data) === null || t === void 0 ? void 0 : t.href, title: (n = (a = e.data) === null || a === void 0 ? void 0 : a.title) !== null && n !== void 0 ? n : null };
}
function Ru(e) {
  const t = Xt({ find: (n) => {
    const a = Su.exec(n);
    return !a || !wi(n, a, e.isAllowedHref) ? null : ki(a);
  }, type: e.type, getAttributes: vi });
  return new Hs({ find: t.find, handler: (n) => {
    const a = t.handler(n);
    return a !== null && n.state.tr.steps.length && n.state.tr.setMeta("preventAutolink", !0), a;
  } });
}
function Pu(e) {
  const t = Ot({ find: (n) => {
    var a, o;
    const r = [];
    for (const s of n.matchAll(Mu)) wi(n, s, e.isAllowedHref) && r.push(ki(s));
    const i = ((a = (o = e.findPlainUrls) === null || o === void 0 ? void 0 : o.call(e, n)) !== null && a !== void 0 ? a : []).filter((s) => !r.some((l) => Lu(l, s)));
    return [...r, ...i];
  }, type: e.type, getAttributes: vi });
  return new Ps({ find: t.find, handler: (n) => {
    var a;
    const o = t.handler(n);
    return o !== null && n.state.tr.steps.length && (!((a = n.match.data) === null || a === void 0) && a.markdown) && n.state.tr.setMeta("preventAutolink", !0), o;
  } });
}
function Hu(e) {
  return new Oe({ key: new ht("handlePasteLink"), props: { handlePaste: (t, n, a) => {
    const { shouldAutoLink: o } = e, { state: r } = t, { selection: i } = r, { empty: s } = i;
    if (s) return !1;
    let l = "";
    a.content.forEach((d) => {
      l += d.textContent;
    });
    const c = bi(l, { defaultProtocol: e.defaultProtocol }).find((d) => d.isLink && d.value === l);
    return !l || !c || o !== void 0 && !o(c.value) ? !1 : e.editor.commands.setMark(e.type, { href: c.href });
  } } });
}
function Bt(e, t) {
  const n = ["http", "https", "ftp", "ftps", "mailto", "tel", "callto", "sms", "cid", "xmpp"];
  return t && t.forEach((a) => {
    const o = typeof a == "string" ? a : a.scheme;
    o && n.push(o);
  }), !e || e.replace(Cu, "").match(new RegExp(`^(?:(?:${n.map((a) => a.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")).join("|")}):|[^a-z]|[a-z0-9+.\\-]+(?:[^a-z+.\\-:]|$))`, "i"));
}
const Iu = Pt.create({ name: "link", priority: 1e3, keepOnSplit: !1, exitable: !0, onCreate() {
  this.options.validate && !this.options.shouldAutoLink && (this.options.shouldAutoLink = this.options.validate, console.warn("The `validate` option is deprecated. Rename to the `shouldAutoLink` option instead.")), this.options.protocols.forEach((e) => {
    if (typeof e == "string") {
      ir(e);
      return;
    }
    ir(e.scheme, e.optionalSlashes);
  });
}, onDestroy() {
  wu();
}, inclusive() {
  return this.options.autolink;
}, addOptions() {
  return { openOnClick: !0, enableClickSelection: !1, linkOnPaste: !0, markdownLinks: !1, autolink: !0, protocols: [], defaultProtocol: "http", HTMLAttributes: { target: "_blank", rel: "noopener noreferrer nofollow", class: null }, isAllowedUri: (e, t) => !!Bt(e, t.protocols), validate: (e) => !!e, shouldAutoLink: (e) => {
    const t = /^[a-z][a-z0-9+.-]*:\/\//i.test(e), n = /^[a-z][a-z0-9+.-]*:/i.test(e);
    if (t || n && !e.includes("@")) return !0;
    const a = (e.includes("@") ? e.split("@").pop() : e).split(/[/?#:]/)[0];
    return !(/^\d{1,3}(\.\d{1,3}){3}$/.test(a) || !/\./.test(a));
  } };
}, addAttributes() {
  var e, t, n;
  return { href: { default: null, parseHTML(a) {
    return a.getAttribute("href");
  } }, target: { default: (e = this.options.HTMLAttributes.target) !== null && e !== void 0 ? e : null }, rel: { default: (t = this.options.HTMLAttributes.rel) !== null && t !== void 0 ? t : null }, class: { default: (n = this.options.HTMLAttributes.class) !== null && n !== void 0 ? n : null }, title: { default: null } };
}, parseHTML() {
  return [{ tag: "a[href]", getAttrs: (e) => {
    const t = e.getAttribute("href");
    return !t || !this.options.isAllowedUri(t, { defaultValidate: (n) => !!Bt(n, this.options.protocols), protocols: this.options.protocols, defaultProtocol: this.options.defaultProtocol }) ? !1 : null;
  } }];
}, renderHTML({ HTMLAttributes: e }) {
  return this.options.isAllowedUri(e.href, { defaultValidate: (t) => !!Bt(t, this.options.protocols), protocols: this.options.protocols, defaultProtocol: this.options.defaultProtocol }) ? ["a", Se(this.options.HTMLAttributes, e), 0] : ["a", Se(this.options.HTMLAttributes, { ...e, href: "" }), 0];
}, markdownTokenName: "link", parseMarkdown: (e, t) => t.applyMark("link", t.parseInline(e.tokens || []), { href: e.href, title: e.title || null }), renderMarkdown: (e, t) => {
  var n, a, o, r;
  const i = (n = (a = e.attrs) === null || a === void 0 ? void 0 : a.href) !== null && n !== void 0 ? n : "", s = (o = (r = e.attrs) === null || r === void 0 ? void 0 : r.title) !== null && o !== void 0 ? o : "", l = t.renderChildren(e);
  return s ? `[${l}](${i} "${s}")` : `[${l}](${i})`;
}, addCommands() {
  return { setLink: (e) => ({ chain: t }) => {
    const { href: n } = e;
    return this.options.isAllowedUri(n, { defaultValidate: (a) => !!Bt(a, this.options.protocols), protocols: this.options.protocols, defaultProtocol: this.options.defaultProtocol }) ? t().setMark(this.name, e).setMeta("preventAutolink", !0).run() : !1;
  }, toggleLink: (e) => ({ chain: t }) => {
    const { href: n } = e || {};
    return n && !this.options.isAllowedUri(n, { defaultValidate: (a) => !!Bt(a, this.options.protocols), protocols: this.options.protocols, defaultProtocol: this.options.defaultProtocol }) ? !1 : t().toggleMark(this.name, e, { extendEmptyMarkRange: !0 }).setMeta("preventAutolink", !0).run();
  }, unsetLink: () => ({ chain: e }) => e().unsetMark(this.name, { extendEmptyMarkRange: !0 }).setMeta("preventAutolink", !0).run() };
}, addInputRules() {
  return this.options.markdownLinks ? [Ru({ type: this.type, isAllowedHref: (e) => this.options.isAllowedUri(e, { defaultValidate: (t) => !!Bt(t, this.options.protocols), protocols: this.options.protocols, defaultProtocol: this.options.defaultProtocol }) })] : [];
}, addPasteRules() {
  const e = (t) => {
    const n = [];
    if (t) {
      const { protocols: a, defaultProtocol: o } = this.options;
      bi(t).filter((r) => r.isLink && this.options.isAllowedUri(r.value, { defaultValidate: (i) => !!Bt(i, a), protocols: a, defaultProtocol: o })).forEach((r) => {
        this.options.shouldAutoLink(r.value) && n.push({ text: r.value, data: { href: r.href }, index: r.start });
      });
    }
    return n;
  };
  return this.options.markdownLinks ? [Pu({ type: this.type, isAllowedHref: (t) => this.options.isAllowedUri(t, { defaultValidate: (n) => !!Bt(n, this.options.protocols), protocols: this.options.protocols, defaultProtocol: this.options.defaultProtocol }), findPlainUrls: e })] : [Ot({ find: e, type: this.type, getAttributes: (t) => {
    var n;
    return { href: (n = t.data) === null || n === void 0 ? void 0 : n.href };
  } })];
}, addProseMirrorPlugins() {
  const e = [], { protocols: t, defaultProtocol: n } = this.options;
  return this.options.autolink && e.push(Du({ type: this.type, defaultProtocol: this.options.defaultProtocol, validate: (a) => this.options.isAllowedUri(a, { defaultValidate: (o) => !!Bt(o, t), protocols: t, defaultProtocol: n }), shouldAutoLink: this.options.shouldAutoLink })), e.push(Bu({ type: this.type, editor: this.editor, openOnClick: this.options.openOnClick === "whenNotEditable" ? !0 : this.options.openOnClick, enableClickSelection: this.options.enableClickSelection })), this.options.linkOnPaste && e.push(Hu({ editor: this.editor, defaultProtocol: this.options.defaultProtocol, type: this.type, shouldAutoLink: this.options.shouldAutoLink })), e;
} }), Nu = "listItem", sr = "textStyle", lr = /^\s*([-+*])\s$/, _i = Ce.create({ name: "bulletList", addOptions() {
  return { itemTypeName: "listItem", HTMLAttributes: {}, keepMarks: !1, keepAttributes: !1 };
}, group: "block list", content() {
  return `${this.options.itemTypeName}+`;
}, parseHTML() {
  return [{ tag: "ul" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["ul", Se(this.options.HTMLAttributes, e), 0];
}, markdownTokenName: "list", parseMarkdown: (e, t) => e.type !== "list" || e.ordered ? [] : { type: "bulletList", content: e.items ? t.parseChildren(e.items) : [] }, renderMarkdown: (e, t) => e.content ? t.renderChildren(e.content, `
`) : "", markdownOptions: { indentsContent: !0 }, addCommands() {
  return { toggleBulletList: () => ({ commands: e, chain: t }) => this.options.keepAttributes ? t().toggleList(this.name, this.options.itemTypeName, this.options.keepMarks).updateAttributes(Nu, this.editor.getAttributes(sr)).run() : e.toggleList(this.name, this.options.itemTypeName, this.options.keepMarks) };
}, addKeyboardShortcuts() {
  return { "Mod-Shift-8": () => this.editor.commands.toggleBulletList() };
}, addInputRules() {
  let e = ln({ find: lr, type: this.type });
  return (this.options.keepMarks || this.options.keepAttributes) && (e = ln({ find: lr, type: this.type, keepMarks: this.options.keepMarks, keepAttributes: this.options.keepAttributes, getAttributes: () => this.editor.getAttributes(sr), editor: this.editor })), [e];
} }), zu = (e, t, n) => {
  const { selection: a } = e;
  if (!a.empty) return null;
  const { $from: o } = a;
  if (!o.parent.isTextblock || o.parentOffset !== o.parent.content.size) return null;
  let r = -1;
  for (let m = o.depth; m > 0; m -= 1) if (o.node(m).type.name === t) {
    r = m;
    break;
  }
  if (r < 0) return null;
  const i = o.node(r), s = o.index(r);
  if (s + 1 >= i.childCount) return null;
  const l = i.child(s + 1);
  if (!n.includes(l.type.name)) return null;
  const c = e.schema.nodes[t];
  let d = !1;
  if (l.forEach((m) => {
    m.type === c && m.childCount > 1 && (d = !0);
  }), !d) return null;
  const h = e.doc.resolve(o.after()).nodeAfter;
  if (!h || !n.includes(h.type.name)) return null;
  const p = [];
  return h.forEach((m) => {
    p.push(m);
  }), p.length === 0 ? null : { listItemDepth: r, nestedList: h, nestedListPos: o.after(), insertPos: o.after(r), items: p };
}, Wu = (e, t, n, a) => {
  const o = zu(e, n, a);
  if (!o) return !1;
  const { selection: r } = e, { nestedList: i, nestedListPos: s, insertPos: l, items: c } = o, d = e.tr;
  d.delete(s, s + i.nodeSize);
  const h = d.mapping.map(l);
  return d.insert(h, Je.from(c)), d.setSelection(r.map(d.doc, d.mapping)), t && t(d), !0;
}, Ou = (e, t, n) => Wu(e.state, e.view.dispatch, t, n), Ei = (e, t) => Xe.create({ name: `${e}BranchingDeleteKeymap`, priority: 101, addKeyboardShortcuts() {
  const n = () => Ou(this.editor, e, t);
  return { Delete: n, "Mod-Delete": n };
} }), Ci = [[1e3, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]], Pn = "abcdefghijklmnopqrstuvwxyz", Ai = String.raw`\d+|[ivxlcdmIVXLCDM]+|${"[a-zA-Z]{1,2}"}`;
function Ia(e) {
  let t = e, n = "";
  for (const [a, o] of Ci) for (; t >= a; )
    n += o, t -= a;
  return n;
}
function No(e) {
  return Ia(e).toUpperCase();
}
function xi(e) {
  const t = e.toLowerCase();
  let n = 0, a = 0;
  for (; n < t.length; ) {
    let o = !1;
    for (const [r, i] of Ci) if (t.startsWith(i, n)) {
      a += r, n += i.length, o = !0;
      break;
    }
    if (!o) return 0;
  }
  return a;
}
function qu(e) {
  if (!/^[ivxlcdmIVXLCDM]+$/.test(e)) return !1;
  const t = xi(e);
  return t <= 0 ? !1 : (e === e.toLowerCase() ? Ia(t) : No(t)) === e;
}
function ju(e) {
  const t = e.toLowerCase();
  if (t.length === 1) return t.charCodeAt(0) - 97 + 1;
  if (t.length === 2) {
    const n = t.charCodeAt(0) - 97, a = t.charCodeAt(1) - 97;
    return (n + 1) * 26 + a + 1;
  }
  return 0;
}
function xa(e) {
  if (e <= 26) return Pn[e - 1];
  const t = Math.floor((e - 1) / 26) - 1, n = (e - 1) % 26;
  return t < 0 ? Pn[n] : Pn[t] + Pn[n];
}
function Na(e) {
  if (!(!e || /^\d+$/.test(e))) {
    if (qu(e)) return e === e.toLowerCase() ? "i" : "I";
    if (/^[a-z]{1,2}$/.test(e)) return "a";
    if (/^[A-Z]{1,2}$/.test(e)) return "A";
  }
}
function zo(e) {
  if (/^\d+$/.test(e)) return parseInt(e, 10);
  const t = Na(e);
  if (t === "i" || t === "I") return xi(e);
  if (t === "a" || t === "A") {
    const a = ju(e);
    return a > 0 ? a : 1;
  }
  const n = parseInt(e, 10);
  return Number.isNaN(n) ? 1 : n;
}
function Gu(e, t) {
  if (e === "numeric") return String(t);
  switch (e) {
    case "a":
      return xa(t);
    case "A":
      return xa(t).toUpperCase();
    case "i":
      return Ia(t);
    case "I":
      return No(t);
    default:
      return String(t);
  }
}
function Uu(e) {
  var t;
  if (e.length === 0) return !1;
  const n = (t = Na(e[0])) !== null && t !== void 0 ? t : "numeric", a = zo(e[0]);
  if (a < 1) return !1;
  for (let o = 0; o < e.length; o++) {
    const r = Gu(n, a + o);
    if (e[o] !== r) return !1;
  }
  return !0;
}
function Ku(e) {
  return { type: Na(e), start: zo(e) };
}
function Vu(e) {
  const { type: t, start: n } = Ku(e), a = {};
  return t && (a.type = t), n !== 1 && (a.start = n), a;
}
function Ju(e, t, n = ". ") {
  const a = t + 1;
  if (!e || e === "1") return `${a}${n}`;
  switch (e) {
    case "a":
      return `${xa(a)}${n}`;
    case "A":
      return `${xa(a).toUpperCase()}${n}`;
    case "i":
      return `${Ia(a)}${n}`;
    case "I":
      return `${No(a)}${n}`;
    default:
      return `${a}${n}`;
  }
}
function Xu(e) {
  return !e[0] || e[0].type === "paragraph" ? e : [{ type: "paragraph", content: [] }, ...e];
}
function Yu(e) {
  var t, n;
  const a = (t = e.content) === null || t === void 0 ? void 0 : t[0];
  return (a == null ? void 0 : a.type) === "paragraph" && !(!((n = a.content) === null || n === void 0) && n.length);
}
const Qu = "&nbsp;", ur = 1, Zu = (e) => {
  var t;
  return ((t = e == null ? void 0 : e.level) !== null && t !== void 0 ? t : ur) > ur;
};
function $u(e) {
  var t, n;
  const a = (t = e.tokens) === null || t === void 0 ? void 0 : t[0];
  return !!(e.text && ((n = e.tokens) === null || n === void 0 ? void 0 : n.length) === 1 && (a == null ? void 0 : a.type) === "list" && a.ordered && a.raw === e.text);
}
function ec(e, t) {
  return t.tokenizeInline ? t.parseInline(t.tokenizeInline(e)) : t.parseInline([{ type: "text", raw: e, text: e }]);
}
const Wo = Ce.create({ name: "listItem", addOptions() {
  return { HTMLAttributes: {}, bulletListTypeName: "bulletList", orderedListTypeName: "orderedList" };
}, content: "paragraph block*", defining: !0, parseHTML() {
  return [{ tag: "li" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["li", Se(this.options.HTMLAttributes, e), 0];
}, markdownTokenName: "list_item", parseMarkdown: (e, t) => {
  var n;
  if (e.type !== "list_item") return [];
  const a = (n = t.parseBlockChildren) !== null && n !== void 0 ? n : t.parseChildren;
  let o = [];
  if (e.tokens && e.tokens.length > 0) {
    if ($u(e)) return { type: "listItem", content: [{ type: "paragraph", content: ec(e.text || "", t) }] };
    const [i, ...s] = e.tokens;
    if (i.type === "heading") {
      var r;
      return { type: "listItem", content: [{ type: "paragraph", content: t.parseInline((r = i.tokens) !== null && r !== void 0 ? r : []) }, ...s.length > 0 ? a(s) : []] };
    }
    if (e.tokens.some((l) => l.type === "paragraph")) o = a(e.tokens);
    else if (i.type === "text" && i.tokens && i.tokens.length > 0) {
      if (o = [{ type: "paragraph", content: t.parseInline(i.tokens) }], e.tokens.length > 1) {
        const l = a(e.tokens.slice(1));
        o.push(...l);
      }
    } else o = a(e.tokens);
  }
  return o.length === 0 && (o = [{ type: "paragraph", content: [] }]), { type: "listItem", content: Xu(o) };
}, renderMarkdown: (e, t, n) => {
  const a = (i) => {
    if (i.parentType === "bulletList") return "- ";
    if (i.parentType === "orderedList") {
      var s, l;
      const c = ((s = i.meta) === null || s === void 0 || (s = s.parentAttrs) === null || s === void 0 ? void 0 : s.start) || 1;
      return Ju((l = i.meta) === null || l === void 0 || (l = l.parentAttrs) === null || l === void 0 ? void 0 : l.type, c - 1 + (i.index || 0), ". ");
    }
    return "- ";
  }, o = Yr(e, t, a, n, { alignNestedToPrefix: (n == null ? void 0 : n.parentType) === "orderedList" });
  if (!Yu(e) || !Zu(n)) return o;
  const r = a(n);
  return `${r}${Qu}${o.slice(r.length)}`;
}, addExtensions() {
  return [Ei(this.name, [this.options.bulletListTypeName, this.options.orderedListTypeName])];
}, addKeyboardShortcuts() {
  return { Enter: () => this.editor.commands.splitListItem(this.name), Tab: () => this.editor.commands.sinkListItem(this.name), "Shift-Tab": () => this.editor.commands.liftListItem(this.name) };
} }), Oo = (e, t) => {
  const { $from: n } = t.selection, a = Gs(e, t.schema);
  let o = null, r = n.depth, i = n.pos, s = null;
  for (; r > 0 && s === null; )
    o = n.node(r), o.type === a ? s = r : (r -= 1, i -= 1);
  return s === null ? null : { $pos: t.doc.resolve(i), depth: s };
}, Di = (e, t) => {
  const n = Oo(e, t);
  if (!n) return !1;
  const [, a] = js(t, e, n.$pos.pos + 4);
  return a;
}, tc = (e, t, n) => {
  const { $anchor: a } = e.selection, o = Math.max(0, a.pos - 2), r = e.doc.resolve(o).node();
  return !(!r || !n.includes(r.type.name));
}, cr = (e, t, n) => {
  if (e.commands.undoInputRule()) return !0;
  if (e.state.selection.from !== e.state.selection.to) return !1;
  if (!Zn(e.state, t) && tc(e.state, t, n)) {
    const { $anchor: r } = e.state.selection, i = e.state.doc.resolve(r.before() - 1), s = [];
    i.node().descendants((d, h) => {
      d.type.name === t && s.push({ node: d, pos: h });
    });
    const l = s.at(-1);
    if (!l) return !1;
    const c = e.state.doc.resolve(i.start() + l.pos + 1);
    return e.chain().command(({ tr: d }) => {
      const h = c.end();
      return d.delete(r.before(), r.after()).insert(h, r.parent), d.setSelection(fe.create(d.doc, h + 1)), !0;
    }).command(({ state: d, dispatch: h }) => (zs(d, h), !0)).run();
  }
  if (!Zn(e.state, t) || !Ws(e.state)) return !1;
  const { $from: a } = e.state.selection, o = a.depth - 1;
  return a.node(o).type !== e.schema.nodes[t] || a.index(o) !== 0 ? !1 : e.chain().liftListItem(t).run();
}, nc = (e, t) => {
  const n = Di(e, t), a = Oo(e, t);
  return !a || !n ? !1 : n > a.depth;
}, ac = (e, t) => {
  const n = Di(e, t), a = Oo(e, t);
  return !a || !n ? !1 : n < a.depth;
}, dr = (e, t) => !Zn(e.state, t) || !Os(e.state, t) || !e.state.selection.empty ? !1 : nc(t, e.state) ? e.chain().focus(e.state.selection.from + 4).lift(t).joinBackward().run() : ac(t, e.state) ? e.commands.command(({ state: n, dispatch: a }) => qs(n, a)) : e.commands.joinItemForward(), oc = (e, t, n) => {
  const { state: a } = e, { selection: o } = a;
  if (!o.empty) return !1;
  const { $from: r } = o;
  if (r.parentOffset !== 0 || !r.parent.isTextblock || Zn(a, t)) return !1;
  const i = Ns(r);
  if (!i || !n.includes(i.type.name)) return !1;
  const s = i.lastChild;
  if (!s || s.type.name !== t) return !1;
  const l = r.parent;
  if (!s.canReplace(s.childCount, s.childCount, Je.from(l))) return !1;
  const c = r.before(), d = r.after(), h = c - 2;
  return e.commands.command(({ tr: p, dispatch: m }) => (m && (p.delete(c, d).insert(h, Je.from(l)), p.setSelection(fe.create(p.doc, h + 1)), p.scrollIntoView()), !0));
}, Bi = Xe.create({ name: "listKeymap", addOptions() {
  return { listTypes: [{ itemName: "listItem", wrapperNames: ["bulletList", "orderedList"] }, { itemName: "taskItem", wrapperNames: ["taskList"] }] };
}, addKeyboardShortcuts() {
  return { Delete: ({ editor: e }) => {
    let t = !1;
    return this.options.listTypes.forEach(({ itemName: n }) => {
      e.state.schema.nodes[n] !== void 0 && dr(e, n) && (t = !0);
    }), t;
  }, "Mod-Delete": ({ editor: e }) => {
    let t = !1;
    return this.options.listTypes.forEach(({ itemName: n }) => {
      e.state.schema.nodes[n] !== void 0 && dr(e, n) && (t = !0);
    }), t;
  }, Backspace: ({ editor: e }) => {
    let t = !1;
    return this.options.listTypes.forEach(({ itemName: n, wrapperNames: a }) => {
      e.state.schema.nodes[n] !== void 0 && cr(e, n, a) && (t = !0);
    }), t;
  }, "Mod-Backspace": ({ editor: e }) => {
    let t = !1;
    return this.options.listTypes.forEach(({ itemName: n, wrapperNames: a }) => {
      e.state.schema.nodes[n] !== void 0 && cr(e, n, a) && (t = !0);
    }), t;
  }, Tab: ({ editor: e }) => {
    for (const { itemName: t, wrapperNames: n } of this.options.listTypes)
      if (e.state.schema.nodes[t] !== void 0 && oc(e, t, n))
        return !0;
    return !1;
  } };
} }), Da = new RegExp(`^(\\s*)(${Ai})([.)])\\s+(.*)$`), rc = /^\s/, an = { heading: /^#{1,6}(?:\s|$)/, bulletItem: /^[-+*]\s+/, codeFence: /^(?:```|~~~)/, blockMath: /^\$\$/, thematicBreak: /^(?:(?:-[ \t]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})$/ };
function ic(e) {
  return Da.test(e.trimStart());
}
function sc(e) {
  const t = e.trimStart();
  return an.bulletItem.test(t) || ic(t) || an.heading.test(t) || an.thematicBreak.test(t) && !t.startsWith("-") || /^>\s?/.test(t) || an.codeFence.test(t) || an.blockMath.test(t);
}
function lc(e) {
  return Object.values(an).some((t) => t.test(e));
}
function uc(e) {
  const t = [], n = [];
  let a = !1;
  return e.forEach((o) => {
    if (a) {
      n.push(o);
      return;
    }
    if (o.trim() === "") {
      a = !0, n.push(o);
      return;
    }
    if (t.length > 0 && sc(o)) {
      a = !0, n.push(o);
      return;
    }
    t.push(o);
  }), { paragraphLines: t, blockLines: n };
}
function hr(e) {
  const t = [];
  let n = 0, a = 0;
  for (; n < e.length; ) {
    const o = e[n], r = o.match(Da);
    if (!r) break;
    const [, i, s, l, c] = r, d = i.length, h = parseInt(s, 10), p = isNaN(h) ? Na(s) : void 0, m = isNaN(h) ? zo(s) : h, f = [c];
    let F = n + 1;
    const g = [o];
    let y = !1;
    for (; F < e.length; ) {
      const b = e[F];
      if (b.match(Da)) break;
      if (b.trim() === "")
        g.push(b), f.push(""), y = !0, F += 1;
      else if (b.match(rc)) {
        const P = b.length - b.trimStart().length, _ = d + s.length + 1;
        g.push(b), f.push(b.slice(Math.min(P, _))), F += 1;
      } else {
        if (y || lc(b)) break;
        g.push(b), f.push(b), F += 1;
      }
    }
    t.push({ indent: d, number: m, type: p, content: f.join(`
`).trim(), contentLines: f, raw: g.join(`
`) }), a = F, n = F;
  }
  return [t, a];
}
const cc = new RegExp(`^(${Ai})([.)])\\s+(.+)$`);
function dc(e) {
  const t = e.split(`
`).filter((a) => a.trim().length > 0);
  if (t.length === 0) return null;
  const n = [];
  for (const a of t) {
    const o = a.trim().match(cc);
    if (!o) return null;
    n.push({ marker: o[1], content: o[3] });
  }
  return Uu(n.map((a) => a.marker)) ? { type: "orderedList", attrs: Vu(n[0].marker), content: n.map((a) => ({ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: a.content }] }] })) } : null;
}
function Si(e, t, n) {
  const a = [];
  let o = 0;
  for (; o < e.length; ) {
    const r = e[o];
    if (r.indent === t) {
      const { paragraphLines: i, blockLines: s } = uc(r.contentLines), l = i.join(`
`).trim(), c = [];
      l && c.push({ type: "paragraph", raw: l, tokens: n.inlineTokens(l) });
      const d = s.join(`
`).trim();
      if (d) {
        const m = n.blockTokens(d);
        c.push(...m);
      }
      let h = o + 1;
      const p = [];
      for (; h < e.length && e[h].indent > t; )
        p.push(e[h]), h += 1;
      if (p.length > 0) {
        const m = Si(p, Math.min(...p.map((f) => f.indent)), n);
        c.push({ type: "list", ordered: !0, start: p[0].number, typeMarker: p[0].type, items: m, raw: p.map((f) => f.raw).join(`
`) });
      }
      a.push({ type: "list_item", raw: r.raw, tokens: c }), o = h;
    } else o += 1;
  }
  return a;
}
function hc(e, t) {
  return e.map((n) => {
    if (n.type !== "list_item") return t.parseChildren([n])[0];
    const a = [];
    return n.tokens && n.tokens.length > 0 && n.tokens.forEach((o) => {
      if (o.type === "paragraph" || o.type === "list" || o.type === "blockquote" || o.type === "code") a.push(...t.parseChildren([o]));
      else if (o.type === "text" && o.tokens) {
        const r = t.parseChildren([o]);
        a.push({ type: "paragraph", content: r });
      } else {
        const r = t.parseChildren([o]);
        r.length > 0 && a.push(...r);
      }
    }), { type: "listItem", content: a };
  });
}
const pc = 64;
function pr(e, t) {
  const n = [];
  let a = 0;
  for (; n.length < t; ) {
    const o = e.indexOf(`
`, a);
    if (o === -1)
      return n.push(e.slice(a)), n;
    n.push(e.slice(a, o)), a = o + 1;
  }
  return n;
}
function mc(e) {
  const t = e.indexOf(`
`), n = t === -1 ? e : e.slice(0, t);
  if (!Da.test(n)) return [[], 0, []];
  let a = pc, o = pr(e, a), r = hr(o);
  for (; r[1] === o.length && o.length === a; )
    a *= 2, o = pr(e, a), r = hr(o);
  return [r[0], r[1], o];
}
const fc = "listItem", mr = "textStyle", fr = /^(\d+)\.\s$/;
function gr(e) {
  const t = e.match(/list-style-type\s*:\s*([^;]+)/i);
  if (!t) return null;
  switch (t[1].trim().toLowerCase()) {
    case "upper-roman":
      return "I";
    case "lower-roman":
      return "i";
    case "upper-alpha":
    case "upper-latin":
      return "A";
    case "lower-alpha":
    case "lower-latin":
      return "a";
    default:
      return null;
  }
}
const Mi = Ce.create({ name: "orderedList", addOptions() {
  return { itemTypeName: "listItem", HTMLAttributes: {}, keepMarks: !1, keepAttributes: !1 };
}, group: "block list", content() {
  return `${this.options.itemTypeName}+`;
}, addAttributes() {
  return { start: { default: 1, parseHTML: (e) => e.hasAttribute("start") ? parseInt(e.getAttribute("start") || "", 10) : 1 }, type: { default: null, parseHTML: (e) => {
    const t = e.getAttribute("type");
    if (t) return t;
    const n = e.getAttribute("style");
    if (n) {
      const o = gr(n);
      if (o) return o;
    }
    const a = e.querySelector("li");
    if (a) {
      const o = a.getAttribute("style");
      if (o) {
        const r = gr(o);
        if (r) return r;
      }
    }
    return null;
  } } };
}, parseHTML() {
  return [{ tag: "ol" }];
}, renderHTML({ HTMLAttributes: e }) {
  const { start: t, type: n, ...a } = e, o = Se(this.options.HTMLAttributes, a);
  return t !== 1 && (o.start = t), n && n !== "1" && (o.type = n), ["ol", o, 0];
}, markdownTokenName: "list", parseMarkdown: (e, t) => {
  if (e.type !== "list" || !e.ordered) return [];
  const n = e.start || 1, a = e.typeMarker, o = e.items ? hc(e.items, t) : [], r = {};
  return n !== 1 && (r.start = n), a && (r.type = a), Object.keys(r).length > 0 ? { type: "orderedList", attrs: r, content: o } : { type: "orderedList", content: o };
}, renderMarkdown: (e, t) => e.content ? t.renderChildren(e.content, `
`) : "", markdownTokenizer: { name: "orderedList", level: "block", start: () => -1, tokenize: (e, t, n) => {
  var a, o;
  const [r, i, s] = mc(e);
  if (r.length === 0) return;
  const l = Si(r, r[0].indent, n);
  if (l.length !== 0)
    return { type: "list", ordered: !0, start: ((a = r[0]) === null || a === void 0 ? void 0 : a.number) || 1, typeMarker: (o = r[0]) === null || o === void 0 ? void 0 : o.type, items: l, raw: s.slice(0, i).join(`
`) };
} }, markdownOptions: { indentsContent: !0 }, addCommands() {
  return { toggleOrderedList: () => ({ commands: e, chain: t }) => this.options.keepAttributes ? t().toggleList(this.name, this.options.itemTypeName, this.options.keepMarks).updateAttributes(fc, this.editor.getAttributes(mr)).run() : e.toggleList(this.name, this.options.itemTypeName, this.options.keepMarks) };
}, addKeyboardShortcuts() {
  return { "Mod-Shift-7": () => this.editor.commands.toggleOrderedList() };
}, addProseMirrorPlugins() {
  return [new Oe({ props: { handlePaste: (e, t) => {
    var n, a;
    const o = (n = t.clipboardData) === null || n === void 0 ? void 0 : n.getData("text/html");
    if (o != null && o.trim()) return !1;
    const r = (a = t.clipboardData) === null || a === void 0 ? void 0 : a.getData("text/plain");
    if (!r) return !1;
    const i = dc(r);
    if (!i) return !1;
    try {
      const s = e.state.schema.nodeFromJSON(i), l = e.state.tr.replaceSelectionWith(s);
      return e.dispatch(l), !0;
    } catch {
      return !1;
    }
  } } })];
}, addInputRules() {
  const e = (n, a) => (!a.attrs.type || a.attrs.type === "1") && a.childCount + a.attrs.start === +n[1];
  let t = ln({ find: fr, type: this.type, getAttributes: (n) => ({ start: +n[1] }), joinPredicate: e });
  return (this.options.keepMarks || this.options.keepAttributes) && (t = ln({ find: fr, type: this.type, keepMarks: this.options.keepMarks, keepAttributes: this.options.keepAttributes, getAttributes: (n) => ({ start: +n[1], ...this.editor.getAttributes(mr) }), joinPredicate: e, editor: this.editor })), [t];
} }), gc = /^\s*(\[([( |x])?\])\s$/, Fc = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0", bc = (e, t, n) => {
  var a;
  return (n == null || (a = n.checkboxLabel) === null || a === void 0 ? void 0 : a.call(n, e, t)) || `Task item checkbox for ${e.textContent || "empty task item"}`;
}, Ti = Ce.create({ name: "taskItem", addOptions() {
  return { nested: !1, HTMLAttributes: {}, taskListTypeName: "taskList", a11y: void 0 };
}, content() {
  return this.options.nested ? "paragraph block*" : "paragraph+";
}, defining: !0, addAttributes() {
  return { checked: { default: !1, keepOnSplit: !1, parseHTML: (e) => {
    const t = e.getAttribute("data-checked");
    return t === "" || t === "true";
  }, renderHTML: (e) => ({ "data-checked": e.checked }) } };
}, parseHTML() {
  return [{ tag: `li[data-type="${this.name}"]`, priority: 51, contentElement: (e) => {
    var t;
    return (t = e.querySelector("div")) !== null && t !== void 0 ? t : e;
  } }];
}, renderHTML({ node: e, HTMLAttributes: t }) {
  return ["li", Se(this.options.HTMLAttributes, t, { "data-type": this.name }), ["label", ["input", { type: "checkbox", checked: e.attrs.checked ? "checked" : null }], ["span"]], ["div", 0]];
}, parseMarkdown: (e, t) => {
  const n = [];
  if (e.tokens && e.tokens.length > 0 ? n.push(t.createNode("paragraph", {}, t.parseInline(e.tokens))) : e.text ? n.push(t.createNode("paragraph", {}, [t.createNode("text", { text: e.text })])) : n.push(t.createNode("paragraph", {}, [])), e.nestedTokens && e.nestedTokens.length > 0) {
    const a = t.parseChildren(e.nestedTokens);
    n.push(...a);
  }
  return t.createNode("taskItem", { checked: e.checked || !1 }, n);
}, renderMarkdown: (e, t) => {
  var n;
  const a = `- [${!((n = e.attrs) === null || n === void 0) && n.checked ? "x" : " "}] `;
  return Yr(e, t, a, void 0, { indentMainContent: !0 });
}, addExtensions() {
  return this.options.nested ? [Ei(this.name, [this.options.taskListTypeName])] : [];
}, addKeyboardShortcuts() {
  const e = { Enter: () => this.editor.commands.splitListItem(this.name), "Shift-Tab": () => this.editor.commands.liftListItem(this.name) };
  return this.options.nested ? { ...e, Tab: () => this.editor.commands.sinkListItem(this.name) } : e;
}, addNodeView() {
  return ({ node: e, HTMLAttributes: t, getPos: n, editor: a }) => {
    const o = document.createElement("li"), r = document.createElement("label"), i = document.createElement("span"), s = document.createElement("input"), l = document.createElement("div");
    i.style.cssText = Fc;
    const c = (h) => {
      const p = bc(h, h.attrs.checked, this.options.a11y);
      s.setAttribute("aria-label", p), i.textContent = p;
    };
    c(e), r.contentEditable = "false", s.type = "checkbox", s.addEventListener("mousedown", (h) => h.preventDefault()), s.addEventListener("change", (h) => {
      if (!a.isEditable && !this.options.onReadOnlyChecked) {
        s.checked = !s.checked;
        return;
      }
      const { checked: p } = h.target;
      a.isEditable && typeof n == "function" && a.chain().focus(void 0, { scrollIntoView: !1 }).command(({ tr: m }) => {
        const f = n();
        if (typeof f != "number") return !1;
        const F = m.doc.nodeAt(f);
        return m.setNodeMarkup(f, void 0, { ...F == null ? void 0 : F.attrs, checked: p }), !0;
      }).run(), !a.isEditable && this.options.onReadOnlyChecked && (this.options.onReadOnlyChecked(e, p) || (s.checked = !s.checked));
    }), Object.entries(this.options.HTMLAttributes).forEach(([h, p]) => {
      o.setAttribute(h, p);
    }), o.dataset.checked = e.attrs.checked, s.checked = e.attrs.checked, r.append(s, i), o.append(r, l), Object.entries(t).forEach(([h, p]) => {
      o.setAttribute(h, p);
    });
    let d = new Set(Object.keys(t));
    return { dom: o, contentDOM: l, update: (h) => {
      if (h.type !== this.type) return !1;
      o.dataset.checked = h.attrs.checked, s.checked = h.attrs.checked, c(h);
      const p = a.extensionManager.attributes, m = Is(h, p), f = new Set(Object.keys(m)), F = this.options.HTMLAttributes;
      return d.forEach((g) => {
        f.has(g) || (g in F ? o.setAttribute(g, F[g]) : o.removeAttribute(g));
      }), Object.entries(m).forEach(([g, y]) => {
        y == null ? g in F ? o.setAttribute(g, F[g]) : o.removeAttribute(g) : o.setAttribute(g, y);
      }), d = f, !0;
    } };
  };
}, addInputRules() {
  return [ln({ find: gc, type: this.type, getAttributes: (e) => ({ checked: e[e.length - 1] === "x" }) })];
} }), Li = Ce.create({ name: "taskList", addOptions() {
  return { itemTypeName: "taskItem", HTMLAttributes: {} };
}, group: "block list", content() {
  return `${this.options.itemTypeName}+`;
}, parseHTML() {
  return [{ tag: `ul[data-type="${this.name}"]`, priority: 51 }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["ul", Se(this.options.HTMLAttributes, e, { "data-type": this.name }), 0];
}, parseMarkdown: (e, t) => t.createNode("taskList", {}, t.parseChildren(e.items || [])), renderMarkdown: (e, t) => e.content ? t.renderChildren(e.content, `
`) : "", markdownTokenizer: { name: "taskList", level: "block", start(e) {
  var t;
  const n = (t = e.match(/^\s*[-+*]\s+\[([ xX])\]\s+/)) === null || t === void 0 ? void 0 : t.index;
  return n !== void 0 ? n : -1;
}, tokenize(e, t, n) {
  const a = (r) => {
    const i = Zo(r, { itemPattern: /^(\s*)([-+*])\s+\[([ xX])\]\s+(.*)$/, extractItemData: (s) => ({ indentLevel: s[1].length, mainContent: s[4], checked: s[3].toLowerCase() === "x" }), createToken: (s, l) => ({ type: "taskItem", raw: "", mainContent: s.mainContent, indentLevel: s.indentLevel, checked: s.checked, text: s.mainContent, tokens: n.inlineTokens(s.mainContent), nestedTokens: l }), customNestedParser: a }, n);
    if (i) {
      const s = { type: "taskList", raw: i.raw, items: i.items }, l = r.slice(i.raw.length);
      return l.trim() ? [s, ...n.blockTokens(l)] : [s];
    }
    return n.blockTokens(r);
  }, o = Zo(e, { itemPattern: /^(\s*)([-+*])\s+\[([ xX])\]\s+(.*)$/, extractItemData: (r) => ({ indentLevel: r[1].length, mainContent: r[4], checked: r[3].toLowerCase() === "x" }), createToken: (r, i) => ({ type: "taskItem", raw: "", mainContent: r.mainContent, indentLevel: r.indentLevel, checked: r.checked, text: r.mainContent, tokens: n.inlineTokens(r.mainContent), nestedTokens: i }), customNestedParser: a }, n);
  if (o)
    return { type: "taskList", raw: o.raw, items: o.items };
} }, markdownOptions: { indentsContent: !0 }, addCommands() {
  return { toggleTaskList: () => ({ commands: e }) => e.toggleList(this.name, this.options.itemTypeName) };
}, addKeyboardShortcuts() {
  return { "Mod-Shift-9": () => this.editor.commands.toggleTaskList() };
} });
Xe.create({ name: "listKit", addExtensions() {
  const e = [];
  return this.options.bulletList !== !1 && e.push(_i.configure(this.options.bulletList)), this.options.listItem !== !1 && e.push(Wo.configure(this.options.listItem)), this.options.listKeymap !== !1 && e.push(Bi.configure(this.options.listKeymap)), this.options.orderedList !== !1 && e.push(Mi.configure(this.options.orderedList)), this.options.taskItem !== !1 && e.push(Ti.configure(this.options.taskItem)), this.options.taskList !== !1 && e.push(Li.configure(this.options.taskList)), e;
} });
const Hn = "&nbsp;", Xa = " ", yc = Ce.create({ name: "paragraph", priority: 1e3, addOptions() {
  return { HTMLAttributes: {} };
}, group: "block", content: "inline*", parseHTML() {
  return [{ tag: "p" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["p", Se(this.options.HTMLAttributes, e), 0];
}, parseMarkdown: (e, t) => {
  const n = e.tokens || [];
  if (n.length === 1 && n[0].type === "image") return t.parseChildren([n[0]]);
  const a = t.parseInline(n);
  return n.length === 1 && n[0].type === "text" && (n[0].raw === Hn || n[0].text === Hn || n[0].raw === Xa || n[0].text === Xa) && a.length === 1 && a[0].type === "text" && (a[0].text === Hn || a[0].text === Xa) ? t.createNode("paragraph", void 0, []) : t.createNode("paragraph", void 0, a);
}, renderMarkdown: (e, t, n) => {
  if (!e) return "";
  const a = Array.isArray(e.content) ? e.content : [];
  if (a.length === 0) {
    var o, r;
    const i = Array.isArray(n == null || (o = n.previousNode) === null || o === void 0 ? void 0 : o.content) ? n.previousNode.content : [];
    return (n == null || (r = n.previousNode) === null || r === void 0 ? void 0 : r.type) === "paragraph" && i.length === 0 ? Hn : "";
  }
  return t.renderChildren(a);
}, addCommands() {
  return { setParagraph: () => ({ commands: e }) => e.setNode(this.name) };
}, addKeyboardShortcuts() {
  return { "Mod-Alt-0": () => this.editor.commands.setParagraph() };
} }), wc = /(?:^|\s)(~~(?!\s+~~)((?:[^~]+))~~(?!\s+~~))$/, kc = /(?:^|\s)(~~(?!\s+~~)((?:[^~]+))~~(?!\s+~~))/g, vc = Pt.create({ name: "strike", addOptions() {
  return { HTMLAttributes: {} };
}, parseHTML() {
  return [{ tag: "s" }, { tag: "del" }, { tag: "strike" }, { style: "text-decoration", consuming: !1, getAttrs: (e) => e.includes("line-through") ? {} : !1 }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["s", Se(this.options.HTMLAttributes, e), 0];
}, markdownTokenName: "del", parseMarkdown: (e, t) => t.applyMark("strike", t.parseInline(e.tokens || [])), renderMarkdown: (e, t) => `~~${t.renderChildren(e)}~~`, addCommands() {
  return { setStrike: () => ({ commands: e }) => e.setMark(this.name), toggleStrike: () => ({ commands: e }) => e.toggleMark(this.name), unsetStrike: () => ({ commands: e }) => e.unsetMark(this.name) };
}, addKeyboardShortcuts() {
  return { "Mod-Shift-s": () => this.editor.commands.toggleStrike() };
}, addInputRules() {
  return [Xt({ find: wc, type: this.type })];
}, addPasteRules() {
  return [Ot({ find: kc, type: this.type })];
} }), _c = Ce.create({ name: "text", group: "inline", parseMarkdown: (e) => ({ type: "text", text: e.text || "" }), renderMarkdown: (e) => e.text || "" }), Ec = Pt.create({ name: "underline", addOptions() {
  return { HTMLAttributes: {} };
}, parseHTML() {
  return [{ tag: "u" }, { style: "text-decoration", consuming: !1, getAttrs: (e) => e.includes("underline") ? {} : !1 }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["u", Se(this.options.HTMLAttributes, e), 0];
}, parseMarkdown(e, t) {
  return t.applyMark(this.name || "underline", t.parseInline(e.tokens || []));
}, renderMarkdown(e, t) {
  return `<u>${t.renderChildren(e)}</u>`;
}, markdownTokenizer: { name: "underline", level: "inline", start(e) {
  return e.toLowerCase().indexOf("<u>");
}, tokenize(e, t, n) {
  if (!/^<u>/i.test(e)) return;
  const a = /\\[\s\S]|`+|<\/u>/gi;
  a.lastIndex = 3;
  let o = a.exec(e);
  for (; o; ) {
    if (o[0].startsWith("`")) {
      const r = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/.exec(e.slice(o.index));
      r && (a.lastIndex = o.index + r[0].length);
    } else if (!o[0].startsWith("\\")) {
      const r = e.slice(3, o.index);
      return r ? { type: "underline", raw: e.slice(0, a.lastIndex), text: r, tokens: n.inlineTokens(r) } : void 0;
    }
    o = a.exec(e);
  }
} }, addCommands() {
  return { setUnderline: () => ({ commands: e }) => e.setMark(this.name), toggleUnderline: () => ({ commands: e }) => e.toggleMark(this.name), unsetUnderline: () => ({ commands: e }) => e.unsetMark(this.name) };
}, addKeyboardShortcuts() {
  return { "Mod-u": () => this.editor.commands.toggleUnderline(), "Mod-U": () => this.editor.commands.toggleUnderline() };
} }), Cc = Xe.create({ name: "starterKit", addExtensions() {
  const e = [];
  if (this.options.bold !== !1 && e.push(Ol.configure(this.options.bold)), this.options.blockquote !== !1 && e.push(Hl.configure(this.options.blockquote)), this.options.bulletList !== !1 && e.push(_i.configure(this.options.bulletList)), this.options.code !== !1 && e.push(Ul.configure(this.options.code)), this.options.codeBlock !== !1 && e.push(Jl.configure(this.options.codeBlock)), this.options.document !== !1 && e.push(Xl.configure(this.options.document)), this.options.dropcursor !== !1 && e.push(fl.configure(this.options.dropcursor)), this.options.gapcursor !== !1 && e.push(gl.configure(this.options.gapcursor)), this.options.hardBreak !== !1 && e.push(Yl.configure(this.options.hardBreak)), this.options.heading !== !1 && e.push(Ql.configure(this.options.heading)), this.options.undoRedo !== !1 && e.push(Ml.configure(this.options.undoRedo)), this.options.horizontalRule !== !1 && e.push(Zl.configure(this.options.horizontalRule)), this.options.italic !== !1 && e.push(au.configure(this.options.italic)), this.options.listItem !== !1 && e.push(Wo.configure(this.options.listItem)), this.options.listKeymap !== !1) {
    var t;
    e.push(Bi.configure((t = this.options) === null || t === void 0 ? void 0 : t.listKeymap));
  }
  if (this.options.link !== !1) {
    var n;
    e.push(Iu.configure((n = this.options) === null || n === void 0 ? void 0 : n.link));
  }
  if (this.options.orderedList !== !1 && e.push(Mi.configure(this.options.orderedList)), this.options.paragraph !== !1 && e.push(yc.configure(this.options.paragraph)), this.options.strike !== !1 && e.push(vc.configure(this.options.strike)), this.options.text !== !1 && e.push(_c.configure(this.options.text)), this.options.underline !== !1) {
    var a;
    e.push(Ec.configure((a = this.options) === null || a === void 0 ? void 0 : a.underline));
  }
  if (this.options.trailingNode !== !1) {
    var o;
    e.push(Sl.configure((o = this.options) === null || o === void 0 ? void 0 : o.trailingNode));
  }
  return e;
} });
var Ac = Cc;
let mo, fo;
if (typeof WeakMap < "u") {
  let e = /* @__PURE__ */ new WeakMap();
  mo = (t) => e.get(t), fo = (t, n) => (e.set(t, n), n);
} else {
  const e = [];
  let n = 0;
  mo = (a) => {
    for (let o = 0; o < e.length; o += 2) if (e[o] == a) return e[o + 1];
  }, fo = (a, o) => (n == 10 && (n = 0), e[n++] = a, e[n++] = o);
}
var we = class {
  constructor(e, t, n, a) {
    this.width = e, this.height = t, this.map = n, this.problems = a;
  }
  findCell(e) {
    for (let t = 0; t < this.map.length; t++) {
      const n = this.map[t];
      if (n != e) continue;
      const a = t % this.width, o = t / this.width | 0;
      let r = a + 1, i = o + 1;
      for (let s = 1; r < this.width && this.map[t + s] == n; s++) r++;
      for (let s = 1; i < this.height && this.map[t + this.width * s] == n; s++) i++;
      return { left: a, top: o, right: r, bottom: i };
    }
    throw new RangeError(`No cell with offset ${e} found`);
  }
  colCount(e) {
    for (let t = 0; t < this.map.length; t++) if (this.map[t] == e) return t % this.width;
    throw new RangeError(`No cell with offset ${e} found`);
  }
  nextCell(e, t, n) {
    const { left: a, right: o, top: r, bottom: i } = this.findCell(e);
    return t == "horiz" ? (n < 0 ? a == 0 : o == this.width) ? null : this.map[r * this.width + (n < 0 ? a - 1 : o)] : (n < 0 ? r == 0 : i == this.height) ? null : this.map[a + this.width * (n < 0 ? r - 1 : i)];
  }
  rectBetween(e, t) {
    const { left: n, right: a, top: o, bottom: r } = this.findCell(e), { left: i, right: s, top: l, bottom: c } = this.findCell(t);
    return { left: Math.min(n, i), top: Math.min(o, l), right: Math.max(a, s), bottom: Math.max(r, c) };
  }
  cellsInRect(e) {
    const t = [], n = {};
    for (let a = e.top; a < e.bottom; a++) for (let o = e.left; o < e.right; o++) {
      const r = a * this.width + o, i = this.map[r];
      n[i] || (n[i] = !0, !(o == e.left && o && this.map[r - 1] == i || a == e.top && a && this.map[r - this.width] == i) && t.push(i));
    }
    return t;
  }
  positionAt(e, t, n) {
    for (let a = 0, o = 0; ; a++) {
      const r = o + n.child(a).nodeSize;
      if (a == e) {
        let i = t + e * this.width;
        const s = (e + 1) * this.width;
        for (; i < s && this.map[i] < o; ) i++;
        return i == s ? r - 1 : this.map[i];
      }
      o = r;
    }
  }
  static get(e) {
    return mo(e) || fo(e, xc(e));
  }
};
function xc(e) {
  if (e.type.spec.tableRole != "table") throw new RangeError("Not a table node: " + e.type.name);
  const t = Dc(e), n = e.childCount, a = [];
  let o = 0, r = null;
  const i = [];
  for (let c = 0, d = t * n; c < d; c++) a[c] = 0;
  for (let c = 0, d = 0; c < n; c++) {
    const h = e.child(c);
    d++;
    for (let f = 0; ; f++) {
      for (; o < a.length && a[o] != 0; ) o++;
      if (f == h.childCount) break;
      const F = h.child(f), { colspan: g, rowspan: y, colwidth: b } = F.attrs;
      for (let P = 0; P < y; P++) {
        if (P + c >= n) {
          (r || (r = [])).push({ type: "overlong_rowspan", pos: d, n: y - P });
          break;
        }
        const _ = o + P * t;
        for (let x = 0; x < g; x++) {
          a[_ + x] == 0 ? a[_ + x] = d : (r || (r = [])).push({ type: "collision", row: c, pos: d, n: g - x });
          const U = b && b[x];
          if (U) {
            const j = (_ + x) % t * 2, D = i[j];
            D == null || D != U && i[j + 1] == 1 ? (i[j] = U, i[j + 1] = 1) : D == U && i[j + 1]++;
          }
        }
      }
      o += g, d += F.nodeSize;
    }
    const p = (c + 1) * t;
    let m = 0;
    for (; o < p; ) a[o++] == 0 && m++;
    m && (r || (r = [])).push({ type: "missing", row: c, n: m }), d++;
  }
  (t === 0 || n === 0) && (r || (r = [])).push({ type: "zero_sized" });
  const s = new we(t, n, a, r);
  let l = !1;
  for (let c = 0; !l && c < i.length; c += 2) i[c] != null && i[c + 1] < n && (l = !0);
  return l && Bc(s, i, e), s;
}
function Dc(e) {
  let t = -1, n = !1;
  for (let a = 0; a < e.childCount; a++) {
    const o = e.child(a);
    let r = 0;
    if (n) for (let i = 0; i < a; i++) {
      const s = e.child(i);
      for (let l = 0; l < s.childCount; l++) {
        const c = s.child(l);
        i + c.attrs.rowspan > a && (r += c.attrs.colspan);
      }
    }
    for (let i = 0; i < o.childCount; i++) {
      const s = o.child(i);
      r += s.attrs.colspan, s.attrs.rowspan > 1 && (n = !0);
    }
    t == -1 ? t = r : t != r && (t = Math.max(t, r));
  }
  return t;
}
function Bc(e, t, n) {
  e.problems || (e.problems = []);
  const a = {};
  for (let o = 0; o < e.map.length; o++) {
    const r = e.map[o];
    if (a[r]) continue;
    a[r] = !0;
    const i = n.nodeAt(r);
    if (!i) throw new RangeError(`No cell with offset ${r} found`);
    let s = null;
    const l = i.attrs;
    for (let c = 0; c < l.colspan; c++) {
      const d = t[(o + c) % e.width * 2];
      d != null && (!l.colwidth || l.colwidth[c] != d) && ((s || (s = Sc(l)))[c] = d);
    }
    s && e.problems.unshift({ type: "colwidth mismatch", pos: r, colwidth: s });
  }
}
function Sc(e) {
  if (e.colwidth) return e.colwidth.slice();
  const t = [];
  for (let n = 0; n < e.colspan; n++) t.push(0);
  return t;
}
function Ze(e) {
  let t = e.cached.tableNodeTypes;
  if (!t) {
    t = e.cached.tableNodeTypes = {};
    for (const n in e.nodes) {
      const a = e.nodes[n], o = a.spec.tableRole;
      o && (t[o] = a);
    }
  }
  return t;
}
const Nt = new ht("selectingCells");
function Yt(e) {
  for (let t = e.depth - 1; t > 0; t--) if (e.node(t).type.spec.tableRole == "row") return e.node(0).resolve(e.before(t + 1));
  return null;
}
function Mc(e) {
  for (let t = e.depth; t > 0; t--) {
    const n = e.node(t).type.spec.tableRole;
    if (n === "cell" || n === "header_cell") return e.node(t);
  }
  return null;
}
function vt(e) {
  const t = e.selection.$head;
  for (let n = t.depth; n > 0; n--) if (t.node(n).type.spec.tableRole == "row") return !0;
  return !1;
}
function za(e) {
  const t = e.selection;
  if ("$anchorCell" in t && t.$anchorCell) return t.$anchorCell.pos > t.$headCell.pos ? t.$anchorCell : t.$headCell;
  if ("node" in t && t.node && t.node.type.spec.tableRole == "cell") return t.$anchor;
  const n = Yt(t.$head) || Tc(t.$head);
  if (n) return n;
  throw new RangeError(`No cell found around position ${t.head}`);
}
function Tc(e) {
  for (let t = e.nodeAfter, n = e.pos; t; t = t.firstChild, n++) {
    const a = t.type.spec.tableRole;
    if (a == "cell" || a == "header_cell") return e.doc.resolve(n);
  }
  for (let t = e.nodeBefore, n = e.pos; t; t = t.lastChild, n--) {
    const a = t.type.spec.tableRole;
    if (a == "cell" || a == "header_cell") return e.doc.resolve(n - t.nodeSize);
  }
}
function go(e) {
  return e.parent.type.spec.tableRole == "row" && !!e.nodeAfter;
}
function Lc(e) {
  return e.node(0).resolve(e.pos + e.nodeAfter.nodeSize);
}
function qo(e, t) {
  return e.depth == t.depth && e.pos >= t.start(-1) && e.pos <= t.end(-1);
}
function Ri(e, t, n) {
  const a = e.node(-1), o = we.get(a), r = e.start(-1), i = o.nextCell(e.pos - r, t, n);
  return i == null ? null : e.node(0).resolve(r + i);
}
function Qt(e, t, n = 1) {
  const a = { ...e, colspan: e.colspan - n };
  return a.colwidth && (a.colwidth = a.colwidth.slice(), a.colwidth.splice(t, n), a.colwidth.some((o) => o > 0) || (a.colwidth = null)), a;
}
function Pi(e, t, n = 1) {
  const a = { ...e, colspan: e.colspan + n };
  if (a.colwidth) {
    a.colwidth = a.colwidth.slice();
    for (let o = 0; o < n; o++) a.colwidth.splice(t, 0, 0);
  }
  return a;
}
function Rc(e, t, n) {
  const a = Ze(t.type.schema).header_cell;
  for (let o = 0; o < e.height; o++) if (t.nodeAt(e.map[n + o * e.width]).type != a) return !1;
  return !0;
}
var Fe = class Mt extends it {
  constructor(t, n = t) {
    const a = t.node(-1), o = we.get(a), r = t.start(-1), i = o.rectBetween(t.pos - r, n.pos - r), s = t.node(0), l = o.cellsInRect(i).filter((d) => d != n.pos - r);
    l.unshift(n.pos - r);
    const c = l.map((d) => {
      const h = a.nodeAt(d);
      if (!h) throw new RangeError(`No cell with offset ${d} found`);
      const p = r + d + 1;
      return new Us(s.resolve(p), s.resolve(p + h.content.size));
    });
    super(c[0].$from, c[0].$to, c), this.$anchorCell = t, this.$headCell = n;
  }
  map(t, n) {
    const a = t.resolve(n.map(this.$anchorCell.pos)), o = t.resolve(n.map(this.$headCell.pos));
    if (go(a) && go(o) && qo(a, o)) {
      const r = this.$anchorCell.node(-1) != a.node(-1);
      return r && this.isRowSelection() ? Mt.rowSelection(a, o) : r && this.isColSelection() ? Mt.colSelection(a, o) : new Mt(a, o);
    }
    return fe.between(a, o);
  }
  content() {
    const t = this.$anchorCell.node(-1), n = we.get(t), a = this.$anchorCell.start(-1), o = n.rectBetween(this.$anchorCell.pos - a, this.$headCell.pos - a), r = {}, i = [];
    for (let l = o.top; l < o.bottom; l++) {
      const c = [];
      for (let d = l * n.width + o.left, h = o.left; h < o.right; h++, d++) {
        const p = n.map[d];
        if (r[p]) continue;
        r[p] = !0;
        const m = n.findCell(p);
        let f = t.nodeAt(p);
        if (!f) throw new RangeError(`No cell with offset ${p} found`);
        const F = o.left - m.left, g = m.right - o.right;
        if (F > 0 || g > 0) {
          let y = f.attrs;
          if (F > 0 && (y = Qt(y, 0, F)), g > 0 && (y = Qt(y, y.colspan - g, g)), m.left < o.left) {
            if (f = f.type.createAndFill(y), !f) throw new RangeError(`Could not create cell with attrs ${JSON.stringify(y)}`);
          } else f = f.type.create(y, f.content);
        }
        if (m.top < o.top || m.bottom > o.bottom) {
          const y = { ...f.attrs, rowspan: Math.min(m.bottom, o.bottom) - Math.max(m.top, o.top) };
          m.top < o.top ? f = f.type.createAndFill(y) : f = f.type.create(y, f.content);
        }
        c.push(f);
      }
      i.push(t.child(l).copy(Je.from(c)));
    }
    const s = this.isColSelection() && this.isRowSelection() ? t : i;
    return new kt(Je.from(s), 1, 1);
  }
  replace(t, n = kt.empty) {
    const a = t.steps.length, o = this.ranges;
    for (let i = 0; i < o.length; i++) {
      const { $from: s, $to: l } = o[i], c = t.mapping.slice(a);
      t.replace(c.map(s.pos), c.map(l.pos), i ? kt.empty : n);
    }
    const r = it.findFrom(t.doc.resolve(t.mapping.slice(a).map(this.to)), -1);
    r && t.setSelection(r);
  }
  replaceWith(t, n) {
    this.replace(t, new kt(Je.from(n), 0, 0));
  }
  forEachCell(t) {
    const n = this.$anchorCell.node(-1), a = we.get(n), o = this.$anchorCell.start(-1), r = a.cellsInRect(a.rectBetween(this.$anchorCell.pos - o, this.$headCell.pos - o));
    for (let i = 0; i < r.length; i++) t(n.nodeAt(r[i]), o + r[i]);
  }
  isColSelection() {
    const t = this.$anchorCell.index(-1), n = this.$headCell.index(-1);
    if (Math.min(t, n) > 0) return !1;
    const a = t + this.$anchorCell.nodeAfter.attrs.rowspan, o = n + this.$headCell.nodeAfter.attrs.rowspan;
    return Math.max(a, o) == this.$headCell.node(-1).childCount;
  }
  static colSelection(t, n = t) {
    const a = t.node(-1), o = we.get(a), r = t.start(-1), i = o.findCell(t.pos - r), s = o.findCell(n.pos - r), l = t.node(0);
    return i.top <= s.top ? (i.top > 0 && (t = l.resolve(r + o.map[i.left])), s.bottom < o.height && (n = l.resolve(r + o.map[o.width * (o.height - 1) + s.right - 1]))) : (s.top > 0 && (n = l.resolve(r + o.map[s.left])), i.bottom < o.height && (t = l.resolve(r + o.map[o.width * (o.height - 1) + i.right - 1]))), new Mt(t, n);
  }
  isRowSelection() {
    const t = this.$anchorCell.node(-1), n = we.get(t), a = this.$anchorCell.start(-1), o = n.colCount(this.$anchorCell.pos - a), r = n.colCount(this.$headCell.pos - a);
    if (Math.min(o, r) > 0) return !1;
    const i = o + this.$anchorCell.nodeAfter.attrs.colspan, s = r + this.$headCell.nodeAfter.attrs.colspan;
    return Math.max(i, s) == n.width;
  }
  eq(t) {
    return t instanceof Mt && t.$anchorCell.pos == this.$anchorCell.pos && t.$headCell.pos == this.$headCell.pos;
  }
  static rowSelection(t, n = t) {
    const a = t.node(-1), o = we.get(a), r = t.start(-1), i = o.findCell(t.pos - r), s = o.findCell(n.pos - r), l = t.node(0);
    return i.left <= s.left ? (i.left > 0 && (t = l.resolve(r + o.map[i.top * o.width])), s.right < o.width && (n = l.resolve(r + o.map[o.width * (s.top + 1) - 1]))) : (s.left > 0 && (n = l.resolve(r + o.map[s.top * o.width])), i.right < o.width && (t = l.resolve(r + o.map[o.width * (i.top + 1) - 1]))), new Mt(t, n);
  }
  toJSON() {
    return { type: "cell", anchor: this.$anchorCell.pos, head: this.$headCell.pos };
  }
  static fromJSON(t, n) {
    return new Mt(t.resolve(n.anchor), t.resolve(n.head));
  }
  static create(t, n, a = n) {
    return new Mt(t.resolve(n), t.resolve(a));
  }
  getBookmark() {
    return new Pc(this.$anchorCell.pos, this.$headCell.pos);
  }
};
Fe.prototype.visible = !1;
it.jsonID("cell", Fe);
var Pc = class Hi {
  constructor(t, n) {
    this.anchor = t, this.head = n;
  }
  map(t) {
    return new Hi(t.map(this.anchor), t.map(this.head));
  }
  resolve(t) {
    const n = t.resolve(this.anchor), a = t.resolve(this.head);
    return n.parent.type.spec.tableRole == "row" && a.parent.type.spec.tableRole == "row" && n.index() < n.parent.childCount && a.index() < a.parent.childCount && qo(n, a) ? new Fe(n, a) : it.near(a, 1);
  }
};
function Hc(e) {
  if (!(e.selection instanceof Fe)) return null;
  const t = [];
  return e.selection.forEachCell((n, a) => {
    t.push(Rt.node(a, a + n.nodeSize, { class: "selectedCell" }));
  }), ft.create(e.doc, t);
}
function Ic({ $from: e, $to: t }) {
  if (e.pos == t.pos || e.pos < t.pos - 6) return !1;
  let n = e.pos, a = t.pos, o = e.depth;
  for (; o >= 0 && !(e.after(o + 1) < e.end(o)); o--, n++) ;
  for (let r = t.depth; r >= 0 && !(t.before(r + 1) > t.start(r)); r--, a--) ;
  return n == a && /row|table/.test(e.node(o).type.spec.tableRole);
}
function Nc({ $from: e, $to: t }) {
  let n, a;
  for (let o = e.depth; o > 0; o--) {
    const r = e.node(o);
    if (r.type.spec.tableRole === "cell" || r.type.spec.tableRole === "header_cell") {
      n = r;
      break;
    }
  }
  for (let o = t.depth; o > 0; o--) {
    const r = t.node(o);
    if (r.type.spec.tableRole === "cell" || r.type.spec.tableRole === "header_cell") {
      a = r;
      break;
    }
  }
  return n !== a && t.parentOffset === 0;
}
function zc(e, t, n) {
  const a = (t || e).selection, o = (t || e).doc;
  let r, i;
  if (a instanceof hn && (i = a.node.type.spec.tableRole)) {
    if (i == "cell" || i == "header_cell") r = Fe.create(o, a.from);
    else if (i == "row") {
      const s = o.resolve(a.from + 1);
      r = Fe.rowSelection(s, s);
    } else if (!n) {
      const s = we.get(a.node), l = a.from + 1, c = l + s.map[s.width * s.height - 1];
      r = Fe.create(o, l + 1, c);
    }
  } else a instanceof fe && Ic(a) ? r = fe.create(o, a.from) : a instanceof fe && Nc(a) && (r = fe.create(o, a.$from.start(), a.$from.end()));
  return r && (t || (t = e.tr)).setSelection(r), t;
}
const Wc = new ht("fix-tables");
function Ii(e, t, n, a) {
  const o = e.childCount, r = t.childCount;
  e: for (let i = 0, s = 0; i < r; i++) {
    const l = t.child(i);
    for (let c = s, d = Math.min(o, i + 3); c < d; c++) if (e.child(c) == l) {
      s = c + 1, n += l.nodeSize;
      continue e;
    }
    a(l, n), s < o && e.child(s).sameMarkup(l) ? Ii(e.child(s), l, n + 1, a) : l.nodesBetween(0, l.content.size, a, n + 1), n += l.nodeSize;
  }
}
function Ni(e, t) {
  let n;
  const a = (o, r) => {
    o.type.spec.tableRole == "table" && (n = Oc(e, o, r, n));
  };
  return t ? t.doc != e.doc && Ii(t.doc, e.doc, 0, a) : e.doc.descendants(a), n;
}
function Oc(e, t, n, a) {
  const o = we.get(t);
  if (!o.problems) return a;
  a || (a = e.tr);
  const r = [];
  for (let l = 0; l < o.height; l++) r.push(0);
  for (let l = 0; l < o.problems.length; l++) {
    const c = o.problems[l];
    if (c.type == "collision") {
      const d = t.nodeAt(c.pos);
      if (!d) continue;
      const h = d.attrs;
      for (let p = 0; p < h.rowspan; p++) r[c.row + p] += c.n;
      a.setNodeMarkup(a.mapping.map(n + 1 + c.pos), null, Qt(h, h.colspan - c.n, c.n));
    } else if (c.type == "missing") r[c.row] += c.n;
    else if (c.type == "overlong_rowspan") {
      const d = t.nodeAt(c.pos);
      if (!d) continue;
      a.setNodeMarkup(a.mapping.map(n + 1 + c.pos), null, { ...d.attrs, rowspan: d.attrs.rowspan - c.n });
    } else if (c.type == "colwidth mismatch") {
      const d = t.nodeAt(c.pos);
      if (!d) continue;
      a.setNodeMarkup(a.mapping.map(n + 1 + c.pos), null, { ...d.attrs, colwidth: c.colwidth });
    } else if (c.type == "zero_sized") {
      const d = a.mapping.map(n);
      a.delete(d, d + t.nodeSize);
    }
  }
  let i, s;
  for (let l = 0; l < r.length; l++) r[l] && (i == null && (i = l), s = l);
  for (let l = 0, c = n + 1; l < o.height; l++) {
    const d = t.child(l), h = c + d.nodeSize, p = r[l];
    if (p > 0) {
      let m = "cell";
      d.firstChild && (m = d.firstChild.type.spec.tableRole);
      const f = [];
      for (let g = 0; g < p; g++) {
        const y = Ze(e.schema)[m].createAndFill();
        y && f.push(y);
      }
      const F = (l == 0 || i == l - 1) && s == l ? c + 1 : h - 1;
      a.insert(a.mapping.map(F), f);
    }
    c = h;
  }
  return a.setMeta(Wc, { fixTables: !0 });
}
function _t(e) {
  const t = e.selection, n = za(e), a = n.node(-1), o = n.start(-1), r = we.get(a);
  return { ...t instanceof Fe ? r.rectBetween(t.$anchorCell.pos - o, t.$headCell.pos - o) : r.findCell(n.pos - o), tableStart: o, map: r, table: a };
}
function zi(e, { map: t, tableStart: n, table: a }, o) {
  let r = o > 0 ? -1 : 0;
  Rc(t, a, o + r) && (r = o == 0 || o == t.width ? null : 0);
  for (let i = 0; i < t.height; i++) {
    const s = i * t.width + o;
    if (o > 0 && o < t.width && t.map[s - 1] == t.map[s]) {
      const l = t.map[s], c = a.nodeAt(l);
      e.setNodeMarkup(e.mapping.map(n + l), null, Pi(c.attrs, o - t.colCount(l))), i += c.attrs.rowspan - 1;
    } else {
      const l = r == null ? Ze(a.type.schema).cell : a.nodeAt(t.map[s + r]).type, c = t.positionAt(i, o, a);
      e.insert(e.mapping.map(n + c), l.createAndFill());
    }
  }
  return e;
}
function qc(e, t) {
  if (!vt(e)) return !1;
  if (t) {
    const n = _t(e);
    t(zi(e.tr, n, n.left));
  }
  return !0;
}
function Wi(e, t) {
  if (!vt(e)) return !1;
  if (t) {
    const n = _t(e);
    t(zi(e.tr, n, n.right));
  }
  return !0;
}
function jc(e, { map: t, table: n, tableStart: a }, o) {
  const r = e.mapping.maps.length;
  for (let i = 0; i < t.height; ) {
    const s = i * t.width + o, l = t.map[s], c = n.nodeAt(l), d = c.attrs;
    if (o > 0 && t.map[s - 1] == l || o < t.width - 1 && t.map[s + 1] == l) e.setNodeMarkup(e.mapping.slice(r).map(a + l), null, Qt(d, o - t.colCount(l)));
    else {
      const h = e.mapping.slice(r).map(a + l);
      e.delete(h, h + c.nodeSize);
    }
    i += d.rowspan;
  }
}
function Gc(e, t) {
  if (!vt(e)) return !1;
  if (t) {
    const n = _t(e), a = e.tr;
    if (n.left == 0 && n.right == n.map.width) return !1;
    for (let o = n.right - 1; jc(a, n, o), o != n.left; o--) {
      const r = n.tableStart ? a.doc.nodeAt(n.tableStart - 1) : a.doc;
      if (!r) throw new RangeError("No table found");
      n.table = r, n.map = we.get(r);
    }
    t(a);
  }
  return !0;
}
function Uc(e, t, n) {
  var a;
  const o = Ze(t.type.schema).header_cell;
  for (let r = 0; r < e.width; r++) if (((a = t.nodeAt(e.map[r + n * e.width])) === null || a === void 0 ? void 0 : a.type) != o) return !1;
  return !0;
}
function Oi(e, { map: t, tableStart: n, table: a }, o) {
  let r = n;
  for (let c = 0; c < o; c++) r += a.child(c).nodeSize;
  const i = [];
  let s = o > 0 ? -1 : 0;
  Uc(t, a, o + s) && (s = o == 0 || o == t.height ? null : 0);
  for (let c = 0, d = t.width * o; c < t.width; c++, d++) if (o > 0 && o < t.height && t.map[d] == t.map[d - t.width]) {
    const h = t.map[d], p = a.nodeAt(h).attrs;
    e.setNodeMarkup(n + h, null, { ...p, rowspan: p.rowspan + 1 }), c += p.colspan - 1;
  } else {
    var l;
    const h = s == null ? Ze(a.type.schema).cell : (l = a.nodeAt(t.map[d + s * t.width])) === null || l === void 0 ? void 0 : l.type, p = h == null ? void 0 : h.createAndFill();
    p && i.push(p);
  }
  return e.insert(r, Ze(a.type.schema).row.create(null, i)), e;
}
function Kc(e, t) {
  if (!vt(e)) return !1;
  if (t) {
    const n = _t(e);
    t(Oi(e.tr, n, n.top));
  }
  return !0;
}
function qi(e, t) {
  if (!vt(e)) return !1;
  if (t) {
    const n = _t(e);
    t(Oi(e.tr, n, n.bottom));
  }
  return !0;
}
function Vc(e, { map: t, table: n, tableStart: a }, o) {
  let r = 0;
  for (let c = 0; c < o; c++) r += n.child(c).nodeSize;
  const i = r + n.child(o).nodeSize, s = e.mapping.maps.length;
  e.delete(r + a, i + a);
  const l = /* @__PURE__ */ new Set();
  for (let c = 0, d = o * t.width; c < t.width; c++, d++) {
    const h = t.map[d];
    if (!l.has(h)) {
      if (l.add(h), o > 0 && h == t.map[d - t.width]) {
        const p = n.nodeAt(h).attrs;
        e.setNodeMarkup(e.mapping.slice(s).map(h + a), null, { ...p, rowspan: p.rowspan - 1 }), c += p.colspan - 1;
      } else if (o < t.height && h == t.map[d + t.width]) {
        const p = n.nodeAt(h), m = p.attrs, f = p.type.create({ ...m, rowspan: p.attrs.rowspan - 1 }, p.content), F = t.positionAt(o + 1, c, n);
        e.insert(e.mapping.slice(s).map(a + F), f), c += m.colspan - 1;
      }
    }
  }
}
function Jc(e, t) {
  if (!vt(e)) return !1;
  if (t) {
    const n = _t(e), a = e.tr;
    if (n.top == 0 && n.bottom == n.map.height) return !1;
    for (let o = n.bottom - 1; Vc(a, n, o), o != n.top; o--) {
      const r = n.tableStart ? a.doc.nodeAt(n.tableStart - 1) : a.doc;
      if (!r) throw new RangeError("No table found");
      n.table = r, n.map = we.get(n.table);
    }
    t(a);
  }
  return !0;
}
function Fr(e) {
  const t = e.content;
  return t.childCount == 1 && t.child(0).isTextblock && t.child(0).childCount == 0;
}
function Xc({ width: e, height: t, map: n }, a) {
  let o = a.top * e + a.left, r = o, i = (a.bottom - 1) * e + a.left, s = o + (a.right - a.left - 1);
  for (let l = a.top; l < a.bottom; l++) {
    if (a.left > 0 && n[r] == n[r - 1] || a.right < e && n[s] == n[s + 1]) return !0;
    r += e, s += e;
  }
  for (let l = a.left; l < a.right; l++) {
    if (a.top > 0 && n[o] == n[o - e] || a.bottom < t && n[i] == n[i + e]) return !0;
    o++, i++;
  }
  return !1;
}
function Ba(e, t) {
  const n = e.selection;
  if (!(n instanceof Fe) || n.$anchorCell.pos == n.$headCell.pos) return !1;
  const a = _t(e), { map: o } = a;
  if (Xc(o, a)) return !1;
  if (t) {
    const r = e.tr, i = {};
    let s = Je.empty, l, c;
    for (let d = a.top; d < a.bottom; d++) for (let h = a.left; h < a.right; h++) {
      const p = o.map[d * o.width + h], m = a.table.nodeAt(p);
      if (!(i[p] || !m))
        if (i[p] = !0, l == null)
          l = p, c = m;
        else {
          Fr(m) || (s = s.append(m.content));
          const f = r.mapping.map(p + a.tableStart);
          r.delete(f, f + m.nodeSize);
        }
    }
    if (l == null || c == null) return !0;
    if (r.setNodeMarkup(l + a.tableStart, null, { ...Pi(c.attrs, c.attrs.colspan, a.right - a.left - c.attrs.colspan), rowspan: a.bottom - a.top }), s.size > 0) {
      const d = l + 1 + c.content.size, h = Fr(c) ? l + 1 : d;
      r.replaceWith(h + a.tableStart, d + a.tableStart, s);
    }
    r.setSelection(new Fe(r.doc.resolve(l + a.tableStart))), t(r);
  }
  return !0;
}
function br(e, t) {
  const n = Ze(e.schema);
  return Yc(({ node: a }) => n[a.type.spec.tableRole])(e, t);
}
function Yc(e) {
  return (t, n) => {
    const a = t.selection;
    let o, r;
    if (a instanceof Fe) {
      if (a.$anchorCell.pos != a.$headCell.pos) return !1;
      o = a.$anchorCell.nodeAfter, r = a.$anchorCell.pos;
    } else {
      var i;
      if (o = Mc(a.$from), !o) return !1;
      r = (i = Yt(a.$from)) === null || i === void 0 ? void 0 : i.pos;
    }
    if (o == null || r == null || o.attrs.colspan == 1 && o.attrs.rowspan == 1) return !1;
    if (n) {
      let s = o.attrs;
      const l = [], c = s.colwidth;
      s.rowspan > 1 && (s = { ...s, rowspan: 1 }), s.colspan > 1 && (s = { ...s, colspan: 1 });
      const d = _t(t), h = t.tr;
      for (let m = 0; m < d.right - d.left; m++) l.push(c ? { ...s, colwidth: c && c[m] ? [c[m]] : null } : s);
      let p;
      for (let m = d.top; m < d.bottom; m++) {
        let f = d.map.positionAt(m, d.left, d.table);
        m == d.top && (f += o.nodeSize);
        for (let F = d.left, g = 0; F < d.right; F++, g++)
          F == d.left && m == d.top || h.insert(p = h.mapping.map(f + d.tableStart, 1), e({ node: o, row: m, col: F }).createAndFill(l[g]));
      }
      h.setNodeMarkup(r, e({ node: o, row: d.top, col: d.left }), l[0]), a instanceof Fe && h.setSelection(new Fe(h.doc.resolve(a.$anchorCell.pos), p ? h.doc.resolve(p) : void 0)), n(h);
    }
    return !0;
  };
}
function Qc(e, t) {
  return function(n, a) {
    if (!vt(n)) return !1;
    const o = za(n);
    if (o.nodeAfter.attrs[e] === t) return !1;
    if (a) {
      const r = n.tr;
      n.selection instanceof Fe ? n.selection.forEachCell((i, s) => {
        i.attrs[e] !== t && r.setNodeMarkup(s, null, { ...i.attrs, [e]: t });
      }) : r.setNodeMarkup(o.pos, null, { ...o.nodeAfter.attrs, [e]: t }), a(r);
    }
    return !0;
  };
}
function Zc(e) {
  return function(t, n) {
    if (!vt(t)) return !1;
    if (n) {
      const a = Ze(t.schema), o = _t(t), r = t.tr, i = o.map.cellsInRect(e == "column" ? { left: o.left, top: 0, right: o.right, bottom: o.map.height } : e == "row" ? { left: 0, top: o.top, right: o.map.width, bottom: o.bottom } : o), s = i.map((l) => o.table.nodeAt(l));
      for (let l = 0; l < i.length; l++) s[l].type == a.header_cell && r.setNodeMarkup(o.tableStart + i[l], a.cell, s[l].attrs);
      if (r.steps.length === 0) for (let l = 0; l < i.length; l++) r.setNodeMarkup(o.tableStart + i[l], a.header_cell, s[l].attrs);
      n(r);
    }
    return !0;
  };
}
function yr(e, t, n) {
  const a = t.map.cellsInRect({ left: 0, top: 0, right: e == "row" ? t.map.width : 1, bottom: e == "column" ? t.map.height : 1 });
  for (let o = 0; o < a.length; o++) {
    const r = t.table.nodeAt(a[o]);
    if (r && r.type !== n.header_cell) return !1;
  }
  return !0;
}
function xn(e, t) {
  return t = t || { useDeprecatedLogic: !1 }, t.useDeprecatedLogic ? Zc(e) : function(n, a) {
    if (!vt(n)) return !1;
    if (a) {
      const o = Ze(n.schema), r = _t(n), i = n.tr, s = yr("row", r, o), l = yr("column", r, o), c = (e === "column" ? s : e === "row" && l) ? 1 : 0, d = e == "column" ? { left: 0, top: c, right: 1, bottom: r.map.height } : e == "row" ? { left: c, top: 0, right: r.map.width, bottom: 1 } : r, h = e == "column" ? l ? o.cell : o.header_cell : e == "row" ? s ? o.cell : o.header_cell : o.cell;
      r.map.cellsInRect(d).forEach((p) => {
        const m = p + r.tableStart, f = i.doc.nodeAt(m);
        f && i.setNodeMarkup(m, h, f.attrs);
      }), a(i);
    }
    return !0;
  };
}
xn("row", { useDeprecatedLogic: !0 });
xn("column", { useDeprecatedLogic: !0 });
const $c = xn("cell", { useDeprecatedLogic: !0 });
function ed(e, t) {
  if (t < 0) {
    const n = e.nodeBefore;
    if (n) return e.pos - n.nodeSize;
    for (let a = e.index(-1) - 1, o = e.before(); a >= 0; a--) {
      const r = e.node(-1).child(a), i = r.lastChild;
      if (i) return o - 1 - i.nodeSize;
      o -= r.nodeSize;
    }
  } else {
    if (e.index() < e.parent.childCount - 1) return e.pos + e.nodeAfter.nodeSize;
    const n = e.node(-1);
    for (let a = e.indexAfter(-1), o = e.after(); a < n.childCount; a++) {
      const r = n.child(a);
      if (r.childCount) return o + 1;
      o += r.nodeSize;
    }
  }
  return null;
}
function wr(e) {
  return function(t, n) {
    if (!vt(t)) return !1;
    const a = ed(za(t), e);
    if (a == null) return !1;
    if (n) {
      const o = t.doc.resolve(a);
      n(t.tr.setSelection(fe.between(o, Lc(o))).scrollIntoView());
    }
    return !0;
  };
}
function td(e, t) {
  const n = e.selection.$anchor;
  for (let a = n.depth; a > 0; a--) if (n.node(a).type.spec.tableRole == "table")
    return t && t(e.tr.delete(n.before(a), n.after(a)).scrollIntoView()), !0;
  return !1;
}
function In(e, t) {
  const n = e.selection;
  if (!(n instanceof Fe)) return !1;
  if (t) {
    const a = e.tr, o = Ze(e.schema).cell.createAndFill().content;
    n.forEachCell((r, i) => {
      r.content.eq(o) || a.replace(a.mapping.map(i + 1), a.mapping.map(i + r.nodeSize - 1), new kt(o, 0, 0));
    }), a.docChanged && t(a);
  }
  return !0;
}
function nd(e) {
  if (e.size === 0) return null;
  let { content: t, openStart: n, openEnd: a } = e;
  for (; t.childCount == 1 && (n > 0 && a > 0 || t.child(0).type.spec.tableRole == "table"); )
    n--, a--, t = t.child(0).content;
  const o = t.child(0), r = o.type.spec.tableRole, i = o.type.schema, s = [];
  if (r == "row") for (let l = 0; l < t.childCount; l++) {
    let c = t.child(l).content;
    const d = l ? 0 : Math.max(0, n - 1), h = l < t.childCount - 1 ? 0 : Math.max(0, a - 1);
    (d || h) && (c = Fo(Ze(i).row, new kt(c, d, h)).content), s.push(c);
  }
  else if (r == "cell" || r == "header_cell") s.push(n || a ? Fo(Ze(i).row, new kt(t, n, a)).content : t);
  else return null;
  return ad(i, s);
}
function ad(e, t) {
  const n = [];
  for (let o = 0; o < t.length; o++) {
    const r = t[o];
    for (let i = r.childCount - 1; i >= 0; i--) {
      const { rowspan: s, colspan: l } = r.child(i).attrs;
      for (let c = o; c < o + s; c++) n[c] = (n[c] || 0) + l;
    }
  }
  let a = 0;
  for (let o = 0; o < n.length; o++) a = Math.max(a, n[o]);
  for (let o = 0; o < n.length; o++)
    if (o >= t.length && t.push(Je.empty), n[o] < a) {
      const r = Ze(e).cell.createAndFill(), i = [];
      for (let s = n[o]; s < a; s++) i.push(r);
      t[o] = t[o].append(Je.from(i));
    }
  return { height: t.length, width: a, rows: t };
}
function Fo(e, t) {
  const n = e.createAndFill();
  return new Qr(n).replace(0, n.content.size, t).doc;
}
function od({ width: e, height: t, rows: n }, a, o) {
  if (e != a) {
    const r = [], i = [];
    for (let s = 0; s < n.length; s++) {
      const l = n[s], c = [];
      for (let d = r[s] || 0, h = 0; d < a; h++) {
        let p = l.child(h % l.childCount);
        d + p.attrs.colspan > a && (p = p.type.createChecked(Qt(p.attrs, p.attrs.colspan, d + p.attrs.colspan - a), p.content)), c.push(p), d += p.attrs.colspan;
        for (let m = 1; m < p.attrs.rowspan; m++) r[s + m] = (r[s + m] || 0) + p.attrs.colspan;
      }
      i.push(Je.from(c));
    }
    n = i, e = a;
  }
  if (t != o) {
    const r = [];
    for (let i = 0, s = 0; i < o; i++, s++) {
      const l = [], c = n[s % t];
      for (let d = 0; d < c.childCount; d++) {
        let h = c.child(d);
        i + h.attrs.rowspan > o && (h = h.type.create({ ...h.attrs, rowspan: Math.max(1, o - h.attrs.rowspan) }, h.content)), l.push(h);
      }
      r.push(Je.from(l));
    }
    n = r, t = o;
  }
  return { width: e, height: t, rows: n };
}
function rd(e, t, n, a, o, r, i) {
  const s = e.doc.type.schema, l = Ze(s);
  let c, d;
  if (o > t.width) for (let h = 0, p = 0; h < t.height; h++) {
    const m = n.child(h);
    p += m.nodeSize;
    const f = [];
    let F;
    m.lastChild == null || m.lastChild.type == l.cell ? F = c || (c = l.cell.createAndFill()) : F = d || (d = l.header_cell.createAndFill());
    for (let g = t.width; g < o; g++) f.push(F);
    e.insert(e.mapping.slice(i).map(p - 1 + a), f);
  }
  if (r > t.height) {
    const h = [];
    for (let f = 0, F = (t.height - 1) * t.width; f < Math.max(t.width, o); f++) {
      const g = f >= t.width ? !1 : n.nodeAt(t.map[F + f]).type == l.header_cell;
      h.push(g ? d || (d = l.header_cell.createAndFill()) : c || (c = l.cell.createAndFill()));
    }
    const p = l.row.create(null, Je.from(h)), m = [];
    for (let f = t.height; f < r; f++) m.push(p);
    e.insert(e.mapping.slice(i).map(a + n.nodeSize - 2), m);
  }
  return !!(c || d);
}
function kr(e, t, n, a, o, r, i, s) {
  if (i == 0 || i == t.height) return !1;
  let l = !1;
  for (let c = o; c < r; c++) {
    const d = i * t.width + c, h = t.map[d];
    if (t.map[d - t.width] == h) {
      l = !0;
      const p = n.nodeAt(h), { top: m, left: f } = t.findCell(h);
      e.setNodeMarkup(e.mapping.slice(s).map(h + a), null, { ...p.attrs, rowspan: i - m }), e.insert(e.mapping.slice(s).map(t.positionAt(i, f, n)), p.type.createAndFill({ ...p.attrs, rowspan: m + p.attrs.rowspan - i })), c += p.attrs.colspan - 1;
    }
  }
  return l;
}
function vr(e, t, n, a, o, r, i, s) {
  if (i == 0 || i == t.width) return !1;
  let l = !1;
  for (let c = o; c < r; c++) {
    const d = c * t.width + i, h = t.map[d];
    if (t.map[d - 1] == h) {
      l = !0;
      const p = n.nodeAt(h), m = t.colCount(h), f = e.mapping.slice(s).map(h + a);
      e.setNodeMarkup(f, null, Qt(p.attrs, i - m, p.attrs.colspan - (i - m))), e.insert(f + p.nodeSize, p.type.createAndFill(Qt(p.attrs, 0, i - m))), c += p.attrs.rowspan - 1;
    }
  }
  return l;
}
function _r(e, t, n, a, o) {
  let r = n ? e.doc.nodeAt(n - 1) : e.doc;
  if (!r) throw new Error("No table found");
  let i = we.get(r);
  const { top: s, left: l } = a, c = l + o.width, d = s + o.height, h = e.tr;
  let p = 0;
  function m() {
    if (r = n ? h.doc.nodeAt(n - 1) : h.doc, !r) throw new Error("No table found");
    i = we.get(r), p = h.mapping.maps.length;
  }
  rd(h, i, r, n, c, d, p) && m(), kr(h, i, r, n, l, c, s, p) && m(), kr(h, i, r, n, l, c, d, p) && m(), vr(h, i, r, n, s, d, l, p) && m(), vr(h, i, r, n, s, d, c, p) && m();
  for (let f = s; f < d; f++) {
    const F = i.positionAt(f, l, r), g = i.positionAt(f, c, r);
    h.replace(h.mapping.slice(p).map(F + n), h.mapping.slice(p).map(g + n), new kt(o.rows[f - s], 0, 0));
  }
  m(), h.setSelection(new Fe(h.doc.resolve(n + i.positionAt(s, l, r)), h.doc.resolve(n + i.positionAt(d - 1, c - 1, r)))), t(h);
}
const id = jr({ ArrowLeft: Nn("horiz", -1), ArrowRight: Nn("horiz", 1), ArrowUp: Nn("vert", -1), ArrowDown: Nn("vert", 1), "Shift-ArrowLeft": zn("horiz", -1), "Shift-ArrowRight": zn("horiz", 1), "Shift-ArrowUp": zn("vert", -1), "Shift-ArrowDown": zn("vert", 1), Backspace: In, "Mod-Backspace": In, Delete: In, "Mod-Delete": In });
function Vn(e, t, n) {
  return n.eq(e.selection) ? !1 : (t && t(e.tr.setSelection(n).scrollIntoView()), !0);
}
function Nn(e, t) {
  return (n, a, o) => {
    if (!o) return !1;
    const r = n.selection;
    if (r instanceof Fe) return Vn(n, a, it.near(r.$headCell, t));
    if (e != "horiz" && !r.empty) return !1;
    const i = ji(o, e, t);
    if (i == null) return !1;
    if (e == "horiz") return Vn(n, a, it.near(n.doc.resolve(r.head + t), t));
    {
      const s = n.doc.resolve(i), l = Ri(s, e, t);
      let c;
      return l ? c = it.near(l, 1) : t < 0 ? c = it.near(n.doc.resolve(s.before(-1)), -1) : c = it.near(n.doc.resolve(s.after(-1)), 1), Vn(n, a, c);
    }
  };
}
function zn(e, t) {
  return (n, a, o) => {
    if (!o) return !1;
    const r = n.selection;
    let i;
    if (r instanceof Fe) i = r;
    else {
      const l = ji(o, e, t);
      if (l == null) return !1;
      i = new Fe(n.doc.resolve(l));
    }
    const s = Ri(i.$headCell, e, t);
    return s ? Vn(n, a, new Fe(i.$anchorCell, s)) : !1;
  };
}
function sd(e, t) {
  const n = e.state.doc, a = Yt(n.resolve(t));
  return a ? (e.dispatch(e.state.tr.setSelection(new Fe(a))), !0) : !1;
}
function ld(e, t, n) {
  if (!vt(e.state)) return !1;
  let a = nd(n);
  const o = e.state.selection;
  if (o instanceof Fe) {
    a || (a = { width: 1, height: 1, rows: [Je.from(Fo(Ze(e.state.schema).cell, n))] });
    const r = o.$anchorCell.node(-1), i = o.$anchorCell.start(-1), s = we.get(r).rectBetween(o.$anchorCell.pos - i, o.$headCell.pos - i);
    return a = od(a, s.right - s.left, s.bottom - s.top), _r(e.state, e.dispatch, i, s, a), !0;
  } else if (a) {
    const r = za(e.state), i = r.start(-1);
    return _r(e.state, e.dispatch, i, we.get(r.node(-1)).findCell(r.pos - i), a), !0;
  } else return !1;
}
function ud(e, t) {
  var n;
  if (t.button != 0 || t.ctrlKey || t.metaKey) return;
  const a = Er(e, t.target);
  let o;
  if (t.shiftKey && e.state.selection instanceof Fe)
    r(e.state.selection.$anchorCell, t), t.preventDefault();
  else if (t.shiftKey && a && (o = Yt(e.state.selection.$anchor)) != null && ((n = Ya(e, t)) === null || n === void 0 ? void 0 : n.pos) != o.pos)
    r(o, t), t.preventDefault();
  else if (!a) return;
  function r(l, c) {
    let d = Ya(e, c);
    const h = Nt.getState(e.state) == null;
    if (!d || !qo(l, d)) if (h) d = l;
    else return;
    const p = new Fe(l, d);
    if (h || !e.state.selection.eq(p)) {
      const m = e.state.tr.setSelection(p);
      h && m.setMeta(Nt, l.pos), e.dispatch(m);
    }
  }
  function i() {
    e.root.removeEventListener("mouseup", i), e.root.removeEventListener("dragstart", i), e.root.removeEventListener("mousemove", s), Nt.getState(e.state) != null && e.dispatch(e.state.tr.setMeta(Nt, -1));
  }
  function s(l) {
    const c = l, d = Nt.getState(e.state);
    let h;
    if (d != null) h = e.state.doc.resolve(d);
    else if (Er(e, c.target) != a && (h = Ya(e, t), !h))
      return i();
    h && r(h, c);
  }
  e.root.addEventListener("mouseup", i), e.root.addEventListener("dragstart", i), e.root.addEventListener("mousemove", s);
}
function ji(e, t, n) {
  if (!(e.state.selection instanceof fe)) return null;
  const { $head: a } = e.state.selection;
  for (let o = a.depth - 1; o >= 0; o--) {
    const r = a.node(o);
    if ((n < 0 ? a.index(o) : a.indexAfter(o)) != (n < 0 ? 0 : r.childCount)) return null;
    if (r.type.spec.tableRole == "cell" || r.type.spec.tableRole == "header_cell") {
      const i = a.before(o), s = t == "vert" ? n > 0 ? "down" : "up" : n > 0 ? "right" : "left";
      return e.endOfTextblock(s) ? i : null;
    }
  }
  return null;
}
function Er(e, t) {
  for (; t && t != e.dom; t = t.parentNode) if (t.nodeName == "TD" || t.nodeName == "TH") return t;
  return null;
}
function Ya(e, t) {
  const n = e.posAtCoords({ left: t.clientX, top: t.clientY });
  if (!n) return null;
  let { inside: a, pos: o } = n;
  return a >= 0 && Yt(e.state.doc.resolve(a)) || Yt(e.state.doc.resolve(o));
}
var cd = class {
  constructor(t, n) {
    this.node = t, this.defaultCellMinWidth = n, this.dom = document.createElement("div"), this.dom.className = "tableWrapper", this.table = this.dom.appendChild(document.createElement("table")), this.table.style.setProperty("--default-cell-min-width", `${n}px`), this.colgroup = this.table.appendChild(document.createElement("colgroup")), bo(t, this.colgroup, this.table, n), this.contentDOM = this.table.appendChild(document.createElement("tbody"));
  }
  update(t) {
    return t.type != this.node.type ? !1 : (this.node = t, bo(t, this.colgroup, this.table, this.defaultCellMinWidth), !0);
  }
  ignoreMutation(t) {
    return t.type == "attributes" && (t.target == this.table || this.colgroup.contains(t.target));
  }
};
function bo(e, t, n, a, o, r) {
  let i = 0, s = !0, l = t.firstChild;
  const c = e.firstChild;
  if (c) {
    for (let h = 0, p = 0; h < c.childCount; h++) {
      const { colspan: m, colwidth: f } = c.child(h).attrs;
      for (let F = 0; F < m; F++, p++) {
        const g = o == p ? r : f && f[F], y = g ? g + "px" : "";
        if (i += g || a, g || (s = !1), l)
          l.style.width != y && (l.style.width = y), l = l.nextSibling;
        else {
          const b = document.createElement("col");
          b.style.width = y, t.appendChild(b);
        }
      }
    }
    for (; l; ) {
      var d;
      const h = l.nextSibling;
      (d = l.parentNode) === null || d === void 0 || d.removeChild(l), l = h;
    }
    s ? (n.style.width = i + "px", n.style.minWidth = "") : (n.style.width = "", n.style.minWidth = i + "px");
  }
}
const st = new ht("tableColumnResizing");
function dd({ handleWidth: e = 5, cellMinWidth: t = 25, defaultCellMinWidth: n = 100, View: a = cd, lastColumnResizable: o = !0 } = {}) {
  const r = new Oe({ key: st, state: { init(i, s) {
    var l;
    const c = (l = r.spec) === null || l === void 0 || (l = l.props) === null || l === void 0 ? void 0 : l.nodeViews, d = Ze(s.schema).table.name;
    return a && c && (c[d] = (h, p) => new a(h, n, p)), new hd(-1, !1);
  }, apply(i, s) {
    return s.apply(i);
  } }, props: { attributes: (i) => {
    const s = st.getState(i);
    return s && s.activeHandle > -1 ? { class: "resize-cursor" } : {};
  }, handleDOMEvents: { mousemove: (i, s) => {
    pd(i, s, e, o);
  }, mouseleave: (i) => {
    md(i);
  }, mousedown: (i, s) => {
    fd(i, s, t, n);
  } }, decorations: (i) => {
    const s = st.getState(i);
    if (s && s.activeHandle > -1) return wd(i, s.activeHandle);
  }, nodeViews: {} } });
  return r;
}
var hd = class Jn {
  constructor(t, n) {
    this.activeHandle = t, this.dragging = n;
  }
  apply(t) {
    const n = this, a = t.getMeta(st);
    if (a && a.setHandle != null) return new Jn(a.setHandle, !1);
    if (a && a.setDragging !== void 0) return new Jn(n.activeHandle, a.setDragging);
    if (n.activeHandle > -1 && t.docChanged) {
      let o = t.mapping.map(n.activeHandle, -1);
      return go(t.doc.resolve(o)) || (o = -1), new Jn(o, n.dragging);
    }
    return n;
  }
};
function pd(e, t, n, a) {
  if (!e.editable) return;
  const o = st.getState(e.state);
  if (o && !o.dragging) {
    const r = Fd(t.target);
    let i = -1;
    if (r) {
      const { left: s, right: l } = r.getBoundingClientRect();
      t.clientX - s <= n ? i = Cr(e, t, "left", n) : l - t.clientX <= n && (i = Cr(e, t, "right", n));
    }
    if (i != o.activeHandle) {
      if (!a && i !== -1) {
        const s = e.state.doc.resolve(i), l = s.node(-1), c = we.get(l), d = s.start(-1);
        if (c.colCount(s.pos - d) + s.nodeAfter.attrs.colspan - 1 == c.width - 1) return;
      }
      Gi(e, i);
    }
  }
}
function md(e) {
  if (!e.editable) return;
  const t = st.getState(e.state);
  t && t.activeHandle > -1 && !t.dragging && Gi(e, -1);
}
function fd(e, t, n, a) {
  var o;
  if (!e.editable) return !1;
  const r = (o = e.dom.ownerDocument.defaultView) !== null && o !== void 0 ? o : window, i = st.getState(e.state);
  if (!i || i.activeHandle == -1 || i.dragging) return !1;
  const s = e.state.doc.nodeAt(i.activeHandle), l = gd(e, i.activeHandle, s.attrs);
  e.dispatch(e.state.tr.setMeta(st, { setDragging: { startX: t.clientX, startWidth: l } }));
  function c(h) {
    r.removeEventListener("mouseup", c), r.removeEventListener("mousemove", d);
    const p = st.getState(e.state);
    p != null && p.dragging && (bd(e, p.activeHandle, Ar(p.dragging, h, n)), e.dispatch(e.state.tr.setMeta(st, { setDragging: null })));
  }
  function d(h) {
    if (!h.which) return c(h);
    const p = st.getState(e.state);
    if (p && p.dragging) {
      const m = Ar(p.dragging, h, n);
      xr(e, p.activeHandle, m, a);
    }
  }
  return xr(e, i.activeHandle, l, a), r.addEventListener("mouseup", c), r.addEventListener("mousemove", d), t.preventDefault(), !0;
}
function gd(e, t, { colspan: n, colwidth: a }) {
  const o = a && a[a.length - 1];
  if (o) return o;
  const r = e.domAtPos(t);
  let i = r.node.childNodes[r.offset].offsetWidth, s = n;
  if (a)
    for (let l = 0; l < n; l++) a[l] && (i -= a[l], s--);
  return i / s;
}
function Fd(e) {
  for (; e && e.nodeName != "TD" && e.nodeName != "TH"; ) e = e.classList && e.classList.contains("ProseMirror") ? null : e.parentNode;
  return e;
}
function Cr(e, t, n, a) {
  const o = n == "right" ? -a : a, r = e.posAtCoords({ left: t.clientX + o, top: t.clientY });
  if (!r) return -1;
  const { pos: i } = r, s = Yt(e.state.doc.resolve(i));
  if (!s) return -1;
  if (n == "right") return s.pos;
  const l = we.get(s.node(-1)), c = s.start(-1), d = l.map.indexOf(s.pos - c);
  return d % l.width == 0 ? -1 : c + l.map[d - 1];
}
function Ar(e, t, n) {
  const a = t.clientX - e.startX;
  return Math.max(n, e.startWidth + a);
}
function Gi(e, t) {
  e.dispatch(e.state.tr.setMeta(st, { setHandle: t }));
}
function bd(e, t, n) {
  const a = e.state.doc.resolve(t), o = a.node(-1), r = we.get(o), i = a.start(-1), s = r.colCount(a.pos - i) + a.nodeAfter.attrs.colspan - 1, l = e.state.tr;
  for (let c = 0; c < r.height; c++) {
    const d = c * r.width + s;
    if (c && r.map[d] == r.map[d - r.width]) continue;
    const h = r.map[d], p = o.nodeAt(h).attrs, m = p.colspan == 1 ? 0 : s - r.colCount(h);
    if (p.colwidth && p.colwidth[m] == n) continue;
    const f = p.colwidth ? p.colwidth.slice() : yd(p.colspan);
    f[m] = n, l.setNodeMarkup(i + h, null, { ...p, colwidth: f });
  }
  l.docChanged && e.dispatch(l);
}
function xr(e, t, n, a) {
  const o = e.state.doc.resolve(t), r = o.node(-1), i = o.start(-1), s = we.get(r).colCount(o.pos - i) + o.nodeAfter.attrs.colspan - 1;
  let l = e.domAtPos(o.start(-1)).node;
  for (; l && l.nodeName != "TABLE"; ) l = l.parentNode;
  l && bo(r, l.firstChild, l, a, s, n);
}
function yd(e) {
  return Array(e).fill(0);
}
function wd(e, t) {
  const n = [], a = e.doc.resolve(t), o = a.node(-1);
  if (!o) return ft.empty;
  const r = we.get(o), i = a.start(-1), s = r.colCount(a.pos - i) + a.nodeAfter.attrs.colspan - 1;
  for (let c = 0; c < r.height; c++) {
    const d = s + c * r.width;
    if ((s == r.width - 1 || r.map[d] != r.map[d + 1]) && (c == 0 || r.map[d] != r.map[d - r.width])) {
      var l;
      const h = r.map[d], p = i + h + o.nodeAt(h).nodeSize - 1, m = document.createElement("div");
      m.className = "column-resize-handle", !((l = st.getState(e)) === null || l === void 0) && l.dragging && n.push(Rt.node(i + h, i + h + o.nodeAt(h).nodeSize, { class: "column-resize-dragging" })), n.push(Rt.widget(p, m));
    }
  }
  return ft.create(e.doc, n);
}
function kd({ allowTableNodeSelection: e = !1 } = {}) {
  return new Oe({ key: Nt, state: { init() {
    return null;
  }, apply(t, n) {
    const a = t.getMeta(Nt);
    if (a != null) return a == -1 ? null : a;
    if (n == null || !t.docChanged) return n;
    const { deleted: o, pos: r } = t.mapping.mapResult(n);
    return o ? null : r;
  } }, props: { decorations: Hc, handleDOMEvents: { mousedown: ud }, createSelectionBetween(t) {
    return Nt.getState(t.state) != null ? t.state.selection : null;
  }, handleTripleClick: sd, handleKeyDown: id, handlePaste: ld }, appendTransaction(t, n, a) {
    return zc(a, Ni(a, n), e);
  } });
}
function Dn(e) {
  return e === "left" || e === "right" || e === "center" ? e : null;
}
function vd(e) {
  const t = (e.style.textAlign || "").trim().toLowerCase(), n = (e.getAttribute("align") || "").trim().toLowerCase();
  return Dn(t || n);
}
function _d(e) {
  return Dn(e == null ? void 0 : e.align);
}
function Ui() {
  return { default: null, parseHTML: (e) => vd(e), renderHTML: (e) => {
    const t = Dn(e.align);
    return Ks(t) ? { style: `text-align: ${t}` } : {};
  } };
}
function Ed(e) {
  var t;
  const n = e.parentElement, a = e.closest("table");
  if (!n || !a) return null;
  const o = Array.from(n.children).indexOf(e), r = (t = a.querySelectorAll("colgroup > col")[o]) === null || t === void 0 ? void 0 : t.getAttribute("width");
  return r ? [parseInt(r, 10)] : null;
}
function Ki(e) {
  const t = e.getAttribute("colwidth");
  return t ? t.split(",").map((n) => parseInt(n, 10)) : Ed(e);
}
const Cd = /[ \t\r\n\f]+/g;
function Vi(e) {
  var t;
  return e.children.length > 0 ? !1 : ((t = e.textContent) !== null && t !== void 0 ? t : "").replace(Cd, "") === "";
}
function Ji(e) {
  const t = e.createAndFill();
  if (!t) throw new Error(`[tiptap error]: "${e.name}" has no default content to backfill.`);
  return t.content;
}
function Sa(e, t, n) {
  if (!(n in t)) return;
  const a = t[n];
  (a === 1 || a === "1" || a === null || a === void 0) && delete e[n];
}
const Xi = Ce.create({ name: "tableCell", addOptions() {
  return { HTMLAttributes: {} };
}, content: "block+", addAttributes() {
  return { colspan: { default: 1 }, rowspan: { default: 1 }, colwidth: { default: null, parseHTML: Ki }, align: Ui() };
}, tableRole: "cell", isolating: !0, parseHTML() {
  return [{ tag: "td", getAttrs: (e) => Vi(e) ? {} : !1, getContent: (e, t) => Ji(t.nodes[this.name]) }, { tag: "td" }];
}, renderHTML({ HTMLAttributes: e }) {
  const t = Se(this.options.HTMLAttributes, e);
  return Sa(t, e, "colspan"), Sa(t, e, "rowspan"), ["td", t, 0];
} }), Yi = Ce.create({ name: "tableHeader", addOptions() {
  return { HTMLAttributes: {} };
}, content: "block+", addAttributes() {
  return { colspan: { default: 1 }, rowspan: { default: 1 }, colwidth: { default: null, parseHTML: Ki }, align: Ui() };
}, tableRole: "header_cell", isolating: !0, parseHTML() {
  return [{ tag: "th", getAttrs: (e) => Vi(e) ? {} : !1, getContent: (e, t) => Ji(t.nodes[this.name]) }, { tag: "th" }];
}, renderHTML({ HTMLAttributes: e }) {
  const t = Se(this.options.HTMLAttributes, e);
  return Sa(t, e, "colspan"), Sa(t, e, "rowspan"), ["th", t, 0];
} }), Ad = Ce.create({ name: "tableRow", addOptions() {
  return { HTMLAttributes: {} };
}, content: "(tableCell | tableHeader)*", tableRole: "row", parseHTML() {
  return [{ tag: "tr" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["tr", Se(this.options.HTMLAttributes, e), 0];
} });
function yo(e, t) {
  return t ? ["width", `${Math.max(t, e)}px`] : ["min-width", `${e}px`];
}
function Dr(e, t, n, a, o, r) {
  let i = 0, s = !0, l = t.firstChild;
  const c = e.firstChild;
  if (c !== null) for (let p = 0, m = 0; p < c.childCount; p += 1) {
    const { colspan: f, colwidth: F } = c.child(p).attrs;
    for (let g = 0; g < f; g += 1, m += 1) {
      const y = o === m ? r : F && F[g], b = y ? `${y}px` : "";
      if (i += y || a, y || (s = !1), l) {
        if (l.style.width !== b) {
          const [P, _] = yo(a, y);
          l.style.setProperty(P, _);
        }
        l = l.nextSibling;
      } else {
        const P = document.createElement("col"), [_, x] = yo(a, y);
        P.style.setProperty(_, x), t.appendChild(P);
      }
    }
  }
  for (; l; ) {
    var d;
    const p = l.nextSibling;
    (d = l.parentNode) === null || d === void 0 || d.removeChild(l), l = p;
  }
  const h = e.attrs.style && typeof e.attrs.style == "string" && /\bwidth\s*:/i.test(e.attrs.style);
  s && !h ? (n.style.width = `${i}px`, n.style.minWidth = "") : (n.style.width = "", n.style.minWidth = `${i}px`);
}
var Qi = class {
  constructor(e, t, n, a = {}) {
    this.node = e, this.cellMinWidth = t, this.dom = document.createElement("div"), this.dom.className = "tableWrapper", this.table = this.dom.appendChild(document.createElement("table"));
    for (const [o, r] of Object.entries(a)) r != null && (o === "style" ? this.table.style.cssText = String(r) : this.table.setAttribute(o, String(r)));
    e.attrs.style && (this.table.style.cssText = e.attrs.style), this.colgroup = this.table.appendChild(document.createElement("colgroup")), Dr(e, this.colgroup, this.table, t), this.contentDOM = this.table.appendChild(document.createElement("tbody"));
  }
  update(e) {
    return e.sameMarkup(this.node) ? (this.node = e, Dr(e, this.colgroup, this.table, this.cellMinWidth), !0) : !1;
  }
  ignoreMutation(e) {
    const t = e.target, n = this.dom.contains(t), a = this.contentDOM.contains(t);
    return !!(n && !a && (e.type === "attributes" || e.type === "childList" || e.type === "characterData"));
  }
};
function xd(e, t, n, a) {
  let o = 0, r = !0;
  const i = [], s = e.firstChild;
  if (!s) return {};
  for (let d = 0, h = 0; d < s.childCount; d += 1) {
    const { colspan: p, colwidth: m } = s.child(d).attrs;
    for (let f = 0; f < p; f += 1, h += 1) {
      const F = n === h ? a : m && m[f];
      o += F || t, F || (r = !1);
      const [g, y] = yo(t, F);
      i.push(["col", { style: `${g}: ${y}` }]);
    }
  }
  const l = r ? `${o}px` : "", c = r ? "" : `${o}px`;
  return { colgroup: ["colgroup", {}, ...i], tableWidth: l, tableMinWidth: c };
}
function Br(e, t) {
  return e.createAndFill();
}
function Dd(e) {
  if (e.cached.tableNodeTypes) return e.cached.tableNodeTypes;
  const t = {};
  return Object.keys(e.nodes).forEach((n) => {
    const a = e.nodes[n];
    a.spec.tableRole && (t[a.spec.tableRole] = a);
  }), e.cached.tableNodeTypes = t, t;
}
function Bd(e, t, n, a, o) {
  const r = Dd(e), i = [], s = [];
  for (let c = 0; c < n; c += 1) {
    const d = Br(r.cell);
    if (d && s.push(d), a) {
      const h = Br(r.header_cell);
      h && i.push(h);
    }
  }
  const l = [];
  for (let c = 0; c < t; c += 1) l.push(r.row.createChecked(null, a && c === 0 ? i : s));
  return r.table.createChecked(null, l);
}
function Zi(e) {
  return e instanceof Fe;
}
const Wn = ({ editor: e }) => {
  const { selection: t } = e.state;
  if (!Zi(t)) return !1;
  let n = 0;
  const a = $n(t.ranges[0].$from, (o) => o.type.name === "table");
  return a == null || a.node.descendants((o) => {
    if (o.type.name === "table") return !1;
    ["tableCell", "tableHeader"].includes(o.type.name) && (n += 1);
  }), n !== t.ranges.length ? !1 : (e.commands.deleteTable(), !0);
};
function Sr(e, t) {
  const n = e.mapping.map(t), a = $n(e.selection.$from, (i) => i.type.name === "table");
  if ((a == null ? void 0 : a.pos) === n) return;
  const o = e.doc.nodeAt(n);
  if (!o) return;
  const r = n + o.nodeSize - 1;
  e.setSelection(fe.near(e.doc.resolve(r), -1));
}
function Sd(e) {
  let t = "", n = 0;
  for (; n < e.length; ) {
    if (e[n] === "\\" && n + 1 < e.length) {
      t += e[n] + e[n + 1], n += 2;
      continue;
    }
    if (e[n] !== "`") {
      t += e[n++];
      continue;
    }
    let a = 0;
    for (; n + a < e.length && e[n + a] === "`"; ) a += 1;
    let o = n + a, r = !1;
    for (; o < e.length; ) {
      if (e[o] !== "`") {
        o += 1;
        continue;
      }
      let i = 0;
      for (; o + i < e.length && e[o + i] === "`"; ) i += 1;
      if (i === a) {
        const s = e.slice(n + a, o);
        t += e.slice(n, n + a) + s.replace(/\\\||\|/g, (l) => l === "|" ? "\\|" : l) + e.slice(o, o + a), n = o + a, r = !0;
        break;
      }
      o += i;
    }
    r || (t += e.slice(n, n + a), n += a);
  }
  return t;
}
function Md(e) {
  return e.split(`
`).map((t) => !t.includes("|") || !t.includes("`") ? t : Sd(t)).join(`
`);
}
function Td(e) {
  return (e || "").replaceAll("", " ").replace(/\s+/g, " ").trim();
}
function Mr(e, t) {
  return t ? e.split(t).join(`
`) : e;
}
function Ld(e) {
  return e.replace(/\\.|\|/g, (t) => t === "|" ? "\\|" : t);
}
function Rd(e, t, n = {}) {
  if (!e || !e.content || e.content.length === 0) return "";
  const a = [];
  e.content.forEach((p) => {
    const m = [];
    p.content && p.content.forEach((f) => {
      let F = "";
      f.content && Array.isArray(f.content) && f.content.length > 1 ? F = f.content.map((P) => Mr(t.renderChildren(P), n.cellLineSeparator)).join(`
`) : F = Mr(f.content ? t.renderChildren(f.content) : "", n.cellLineSeparator);
      const g = Ld(Td(F.replace(/[ \t]*\r?\n[ \t]*/g, "<br>"))), y = f.type === "tableHeader", b = _d(f.attrs);
      m.push({ text: g, isHeader: y, align: b });
    }), a.push(m);
  });
  const o = a.reduce((p, m) => Math.max(p, m.length), 0);
  if (o === 0) return "";
  const r = Array.from({ length: o }).fill(0);
  a.forEach((p) => {
    for (let f = 0; f < o; f += 1) {
      var m;
      const F = (((m = p[f]) === null || m === void 0 ? void 0 : m.text) || "").length;
      F > r[f] && (r[f] = F), r[f] < 3 && (r[f] = 3);
    }
  });
  const i = (p, m) => p + " ".repeat(Math.max(0, m - p.length)), s = a[0], l = s.some((p) => p.isHeader), c = Array.from({ length: o }).fill(null);
  a.forEach((p) => {
    for (let f = 0; f < o; f += 1) {
      var m;
      !c[f] && (!((m = p[f]) === null || m === void 0) && m.align) && (c[f] = p[f].align);
    }
  });
  let d = `
`;
  const h = Array.from({ length: o }).map((p, m) => l && s[m] && s[m].text || "");
  return d += `| ${h.map((p, m) => i(p, r[m])).join(" | ")} |
`, d += `| ${r.map((p, m) => {
    const f = Math.max(3, p), F = c[m];
    return F === "left" ? `:${"-".repeat(f)}` : F === "right" ? `${"-".repeat(f)}:` : F === "center" ? `:${"-".repeat(f)}:` : "-".repeat(f);
  }).join(" | ")} |
`, (l ? a.slice(1) : a).forEach((p) => {
    d += `| ${Array.from({ length: o }).fill(0).map((m, f) => i(p[f] && p[f].text || "", r[f])).join(" | ")} |
`;
  }), d;
}
const Pd = new ht("preserveCellSelectionOnContextMenu");
function Hd(e, t) {
  const n = e.posAtCoords({ left: t.clientX, top: t.clientY });
  if (n) return n.pos;
  if (!(t.target instanceof Node)) return null;
  try {
    return e.posAtDOM(t.target, 0);
  } catch {
    return null;
  }
}
function Id(e, t) {
  let n = !1;
  return e.forEachCell((a, o) => {
    t >= o && t < o + a.nodeSize && (n = !0);
  }), n;
}
function Nd() {
  return new Oe({ key: Pd, props: { handleDOMEvents: { mousedown(e, t) {
    if (t.button !== 2) return !1;
    const { selection: n } = e.state;
    if (!Zi(n) || n.ranges.length < 2) return !1;
    const a = Hd(e, t);
    return a == null || !Id(n, a) ? !1 : (t.preventDefault(), !0);
  } } } });
}
const $i = Ce.create({ name: "table", addOptions() {
  return { HTMLAttributes: {}, resizable: !1, renderWrapper: !1, handleWidth: 5, cellMinWidth: 25, View: Qi, lastColumnResizable: !0, allowTableNodeSelection: !1 };
}, content: "tableRow+", tableRole: "table", isolating: !0, group: "block", parseHTML() {
  return [{ tag: "table" }];
}, renderHTML({ node: e, HTMLAttributes: t }) {
  const { colgroup: n, tableWidth: a, tableMinWidth: o } = xd(e, this.options.cellMinWidth), r = t.style;
  function i() {
    return r || (a ? `width: ${a}` : `min-width: ${o}`);
  }
  const s = ["table", Se(this.options.HTMLAttributes, t, { style: i() }), n, ["tbody", 0]];
  return this.options.renderWrapper ? ["div", { class: "tableWrapper" }, s] : s;
}, parseMarkdown: (e, t) => {
  const n = [], a = Array.isArray(e.align) ? e.align : [];
  if (e.header) {
    const o = [];
    e.header.forEach((r, i) => {
      var s;
      const l = Dn((s = a[i]) !== null && s !== void 0 ? s : r.align), c = l ? { align: l } : {};
      o.push(t.createNode("tableHeader", c, [{ type: "paragraph", content: t.parseInline(r.tokens) }]));
    }), n.push(t.createNode("tableRow", {}, o));
  }
  return e.rows && e.rows.forEach((o) => {
    const r = [];
    o.forEach((i, s) => {
      var l;
      const c = Dn((l = a[s]) !== null && l !== void 0 ? l : i.align), d = c ? { align: c } : {};
      r.push(t.createNode("tableCell", d, [{ type: "paragraph", content: t.parseInline(i.tokens) }]));
    }), n.push(t.createNode("tableRow", {}, r));
  }), t.createNode("table", void 0, n);
}, renderMarkdown: (e, t) => Rd(e, t), markdownTokenizer: { name: "table", level: "block", start: (e) => {
  const t = e.split(`
`);
  if (t.length < 2) return -1;
  const n = t[1];
  return !/^[ \t|:]*-[ \t|:-]*$/.test(n) || !n.includes("|") ? -1 : t[0].includes("|") ? 0 : -1;
}, tokenize(e, t, n) {
  const a = e.indexOf(`

`), o = a >= 0 ? e.slice(0, a) : e, r = o.split(`
`);
  if (r.length < 2) return;
  const i = r[1];
  if (!/^[ \t|:]*-[ \t|:-]*$/.test(i) || !i.includes("|")) return;
  const s = Md(o);
  if (s === o) return;
  const l = n.blockTokens(s)[0];
  if ((l == null ? void 0 : l.type) !== "table" || !l.raw) return;
  const c = l.raw.split(`
`).length, d = e.split(`
`).slice(0, c).join(`
`);
  return { ...l, raw: d };
} }, addCommands() {
  return { insertTable: ({ rows: e = 3, cols: t = 3, withHeaderRow: n = !0 } = {}) => ({ tr: a, dispatch: o, editor: r }) => {
    const i = Bd(r.schema, e, t, n);
    if (o) {
      const s = a.selection.from + 1;
      a.replaceSelectionWith(i).scrollIntoView().setSelection(fe.near(a.doc.resolve(s)));
    }
    return !0;
  }, addColumnBefore: () => ({ state: e, dispatch: t }) => qc(e, t), addColumnAfter: () => ({ state: e, dispatch: t }) => Wi(e, t), deleteColumn: () => ({ state: e, dispatch: t }) => {
    const n = $n(e.selection.$from, (a) => a.type.name === "table");
    return Gc(e, t && ((a) => {
      n && Sr(a, n.pos), t(a);
    }));
  }, addRowBefore: () => ({ state: e, dispatch: t }) => Kc(e, t), addRowAfter: () => ({ state: e, dispatch: t }) => qi(e, t), deleteRow: () => ({ state: e, dispatch: t }) => {
    const n = $n(e.selection.$from, (a) => a.type.name === "table");
    return Jc(e, t && ((a) => {
      n && Sr(a, n.pos), t(a);
    }));
  }, deleteTable: () => ({ state: e, dispatch: t }) => td(e, t), mergeCells: () => ({ state: e, dispatch: t }) => Ba(e, t), splitCell: () => ({ state: e, dispatch: t }) => br(e, t), toggleHeaderColumn: () => ({ state: e, dispatch: t }) => xn("column")(e, t), toggleHeaderRow: () => ({ state: e, dispatch: t }) => xn("row")(e, t), toggleHeaderCell: () => ({ state: e, dispatch: t }) => $c(e, t), mergeOrSplit: () => ({ state: e, dispatch: t }) => Ba(e, t) ? !0 : br(e, t), setCellAttribute: (e, t) => ({ state: n, dispatch: a }) => Qc(e, t)(n, a), goToNextCell: () => ({ state: e, dispatch: t }) => wr(1)(e, t), goToPreviousCell: () => ({ state: e, dispatch: t }) => wr(-1)(e, t), fixTables: () => ({ state: e, dispatch: t }) => (t && Ni(e), !0), setCellSelection: (e) => ({ tr: t, dispatch: n }) => {
    if (n) {
      const a = Fe.create(t.doc, e.anchorCell, e.headCell);
      t.setSelection(a);
    }
    return !0;
  } };
}, addKeyboardShortcuts() {
  return { Tab: () => this.editor.commands.goToNextCell() ? !0 : this.editor.can().addRowAfter() ? this.editor.chain().addRowAfter().goToNextCell().run() : !1, "Shift-Tab": () => this.editor.commands.goToPreviousCell(), Backspace: Wn, "Mod-Backspace": Wn, Delete: Wn, "Mod-Delete": Wn };
}, addProseMirrorPlugins() {
  return [...this.options.resizable && this.editor.isEditable ? [dd({ handleWidth: this.options.handleWidth, cellMinWidth: this.options.cellMinWidth, defaultCellMinWidth: this.options.cellMinWidth, View: null, lastColumnResizable: this.options.lastColumnResizable })] : [], kd({ allowTableNodeSelection: this.options.allowTableNodeSelection }), Nd()];
}, addNodeView() {
  const e = this.options.View;
  return e ? ({ node: t, view: n, HTMLAttributes: a }) => {
    const o = Se(this.options.HTMLAttributes, a);
    return new e(t, this.options.cellMinWidth, n, o);
  } : null;
}, extendNodeSchema(e) {
  const t = { name: e.name, options: e.options, storage: e.storage };
  return { tableRole: Gr(Ur(e, "tableRole", t)) };
} }), zd = Xe.create({ name: "tableKit", addExtensions() {
  const e = [];
  return this.options.table !== !1 && e.push($i.configure(this.options.table)), this.options.tableCell !== !1 && e.push(Xi.configure(this.options.tableCell)), this.options.tableHeader !== !1 && e.push(Yi.configure(this.options.tableHeader)), this.options.tableRow !== !1 && e.push(Ad.configure(this.options.tableRow)), e;
} });
function un(e, t, n, a = 6) {
  const r = Math.min(t.width, Math.max(0, n.width - 16)), i = Math.min(t.height, Math.max(0, n.height - 16)), s = e.bottom + a, l = s + i <= n.height - 8 ? s : e.top - i - a;
  return { x: Math.max(8, Math.min(n.width - r - 8, e.left)), y: Math.max(8, Math.min(n.height - i - 8, l)) };
}
const Tr = (e, t) => {
  if (typeof e != "string") return !1;
  const n = e.split(",");
  if (n.length !== t || n.some((o) => !/^-?[0-9]+(?:\.[0-9]+)?$/.test(o))) return !1;
  const a = n.map(Number);
  return t === 2 ? Math.abs(a[0]) <= 90 && Math.abs(a[1]) <= 180 : Math.abs(a[0]) <= 180 && Math.abs(a[2]) <= 180 && Math.abs(a[1]) <= 90 && Math.abs(a[3]) <= 90 && a[0] < a[2] && a[1] < a[3];
};
function Bn(e) {
  if (typeof e != "string") return null;
  const t = e.trim();
  if (!t || t.length > 2e3 || /[\x00-\x20\x7f\x22\x27\x3c\x3e\\]/.test(t)) return null;
  const n = t.match(/^https:\/\/([^/?#]+)([^?#]*)(\?[^#]*)?$/i);
  if (!n || n[1].includes("@") || n[1].includes(":") || /%(?:2f|5c|00|0a|0d)|(?:^|\/)\.\.?(\/|$)/i.test(n[2])) return null;
  let a;
  try {
    a = new URL(t);
  } catch {
    return null;
  }
  const o = a.hostname.toLowerCase(), r = a.pathname, i = a.search, s = "https://" + o + r + i;
  if (o === "calendar.google.com" && r === "/calendar/embed") {
    const c = a.searchParams.getAll("src"), d = /[\x00-\x1f\x7f]/;
    if (c.length && c.length <= 10 && c.every((h) => h.trim() && h.length <= 300 && !d.test(h))) return { sourceUrl: s, embedUrl: s, provider: "google-calendar" };
  }
  const l = r.match(/^(\/associations\/[a-z0-9][a-z0-9-]*\/(?:adhesions|evenements|formulaires|collectes|boutiques)\/[a-z0-9][a-z0-9-]*)(\/widget(?:-vignette|-bouton|-compteur)?)?\/?$/);
  if (["helloasso.com", "www.helloasso.com"].includes(o) && l) {
    const c = "https://www.helloasso.com" + l[1];
    return { sourceUrl: c + (l[2] || "") + i, embedUrl: c + (l[2] || "/widget") + i, provider: "helloasso" };
  }
  return ["openstreetmap.org", "www.openstreetmap.org"].includes(o) && r === "/export/embed.html" && Tr(a.searchParams.get("bbox"), 4) && (!a.searchParams.has("marker") || Tr(a.searchParams.get("marker"), 2)) ? { sourceUrl: s, embedUrl: s, provider: "openstreetmap" } : o === "eepurl.com" && /^\/[a-zA-Z0-9_-]+\/?$/.test(r) || /^[a-z0-9-]+(?:\.us[0-9]+)?\.list-manage\.com$/.test(o) && r.replace(/\/$/, "") === "/subscribe" && a.searchParams.has("u") && a.searchParams.has("id") || ["mailchi.mp", "www.mailchi.mp"].includes(o) && /^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)?\/?$/.test(r) ? { sourceUrl: s, embedUrl: null, provider: "mailchimp" } : null;
}
const Wd = { section: [["tone", "Background", [["default", "Default"], ["subtle", "Subtle"], ["accent", "Accent"]]], ["width", "Width", [["content", "Content"], ["wide", "Wide"]]], ["spacing", "Spacing", [["compact", "Compact"], ["normal", "Normal"], ["spacious", "Spacious"]]]], columns: [["layout", "Layout", [["two", "Two equal columns"], ["left-wide", "Wide left column"], ["right-wide", "Wide right column"], ["three", "Three equal columns"]]]], button: [["label", "Button text", 120], ["href", "Link", 2e3], ["variant", "Style", [["primary", "Primary"], ["secondary", "Secondary"]]], ["align", "Alignment", [["left", "Left"], ["center", "Center"], ["right", "Right"]]]], linkCard: [["title", "Title", 160], ["description", "Description", 500], ["href", "Link", 2e3]], embed: [["title", "Accessible title", 160], ["url", "Provider link or embed code", 8e3]] };
class jo {
  constructor({ node: t, editor: n, view: a, getPos: o, mediaDetailsKinds: r = [] }) {
    if (Object.assign(this, { node: t, editor: n, view: a, getPos: o, mediaDetailsKinds: r }), this.document = a.dom.ownerDocument, this.dom = this.document.createElement(t.type.name === "section" ? "section" : "div"), this.dom.className = "composer-" + (t.type.name === "linkCard" ? "link-card" : t.type.name) + " editor-composer-node", this.container = ["section", "columns", "column"].includes(t.type.name), this.inputs = [], t.type.name !== "column" && this.createControls(), this.container) {
      if (this.contentDOM = this.document.createElement("div"), this.contentDOM.className = t.type.name === "section" ? "composer-section-inner" : t.type.name === "columns" ? "composer-columns-content" : "composer-column-content", this.dom.append(this.contentDOM), t.type.name === "column" || t.type.name === "section") {
        const i = this.document.createElement("button");
        i.className = "composer-add-content", i.type = "button", i.contentEditable = "false", i.textContent = "+ Add content", i.addEventListener("click", () => {
          this.editor.commands.command(Ud(this.position())) && this.editor.commands.focus();
        }), this.dom.append(i), this.addButton = i, this.mediaButton = this.document.createElement("button"), this.mediaButton.type = "button", this.mediaButton.contentEditable = "false", this.mediaButton.className = "composer-media-details", this.mediaButton.hidden = !0, this.mediaButton.addEventListener("pointerdown", (s) => s.preventDefault()), this.mediaButton.addEventListener("click", () => {
          var l;
          const s = this.editor.state.selection;
          this.editor.isEditable && this.mediaDetailsKinds.includes((l = s.node) == null ? void 0 : l.type.name) && this.editor.emit("mediaDetailsRequested", { kind: s.node.type.name, position: s.from });
        }), this.dom.append(this.mediaButton);
      }
    } else
      this.dom.contentEditable = "false", this.preview = this.document.createElement("div"), this.preview.className = "composer-block-preview", this.preview.addEventListener("click", () => {
        var i;
        this.editor.isEditable && (this.options.open = !0, (i = this.inputs[0]) == null || i.input.focus());
      }), this.dom.prepend(this.preview);
    this.render(), this.onEditable = () => this.refreshControls(), n.on("transaction", this.onEditable), n.on("update", this.onEditable);
  }
  position() {
    try {
      return this.getPos();
    } catch {
      return null;
    }
  }
  createControls() {
    this.options = this.document.createElement("details"), this.options.className = "composer-local-controls", this.options.contentEditable = "false";
    const t = this.document.createElement("summary");
    t.textContent = Go[this.node.type.name] + " settings", this.options.append(t);
    const n = this.document.createElement("div");
    n.className = "composer-settings-panel";
    for (const [r, i, s] of Wd[this.node.type.name] || []) {
      const l = this.document.createElement("label"), c = this.document.createElement("span");
      c.textContent = i;
      const d = this.document.createElement(Array.isArray(s) ? "select" : r === "description" ? "textarea" : "input");
      if (d.dataset.composerSetting = r, Array.isArray(s)) for (const [h, p] of s) {
        const m = this.document.createElement("option");
        m.value = h, m.textContent = p, d.append(m);
      }
      else
        d.maxLength = s, (r === "href" || r === "url") && (d.placeholder = r === "url" ? "Paste a provider link or iframe code" : "https://… or /page");
      d.addEventListener("change", () => {
        if (!this.editor.isEditable) {
          this.refreshControls();
          return;
        }
        let h = d.value;
        if (r === "url" && h.trim().startsWith("<")) {
          const f = this.document.createElement("template");
          f.innerHTML = h;
          const F = f.content.querySelectorAll("iframe");
          F.length === 1 && F[0].getAttribute("src") && (h = F[0].getAttribute("src"));
        }
        if (r === "url" && h.trim()) {
          const f = Bn(h);
          f && (h = f.sourceUrl);
        }
        const p = this.node.attrs[r] === h, m = this.editor.commands.command(jd(this.position(), { [r]: h }));
        this.error.textContent = m || p ? "" : r === "url" ? "Paste a supported Google Calendar, HelloAsso, OpenStreetMap or Mailchimp link or embed code." : "Enter valid text and an http, https, mailto, /path or #anchor link.", d.setAttribute("aria-invalid", String(!m && !p));
      }), l.append(c, d), n.append(l), this.inputs.push({ key: r, input: d });
    }
    this.error = this.document.createElement("p"), this.error.className = "composer-setting-error", this.error.setAttribute("role", "status"), n.append(this.error);
    const a = this.document.createElement("div");
    if (a.className = "composer-local-actions", this.container) {
      const r = this.document.createElement("button");
      r.type = "button", r.textContent = this.node.type.name === "columns" ? "Stack content" : "Ungroup section", r.addEventListener("click", () => this.editor.commands.command(Gd(this.position()))), a.append(r);
    } else {
      const r = this.document.createElement("button");
      r.type = "button", r.textContent = "Duplicate", r.addEventListener("click", () => this.duplicate()), a.append(r);
      const i = this.document.createElement("button");
      i.type = "button", i.textContent = "Remove", i.className = "danger-text", i.addEventListener("click", () => this.remove()), a.append(i);
    }
    const o = this.document.createElement("button");
    o.type = "button", o.textContent = "Done", o.addEventListener("click", () => {
      this.options.open = !1, this.editor.commands.focus();
    }), a.append(o), n.append(a), this.options.append(n), this.dom.append(this.options), !this.container && (this.node.attrs.label === "Button" || this.node.attrs.title === "Useful link" || this.node.attrs.url === "") && (this.options.open = !0);
  }
  duplicate() {
    const t = this.position();
    if (!this.editor.isEditable || t === null) return;
    const n = this.editor.state.tr.insert(t + this.node.nodeSize, this.node);
    n.setSelection(hn.create(n.doc, t + this.node.nodeSize)), this.view.dispatch(Pe(n));
  }
  remove() {
    const t = this.position();
    if (!this.editor.isEditable || t === null) return;
    const n = this.editor.state.tr;
    n.doc.resolve(t).parent.childCount === 1 ? n.replaceWith(t, t + this.node.nodeSize, this.editor.schema.nodes.paragraph.create()) : n.delete(t, t + this.node.nodeSize), n.setSelection(fe.near(n.doc.resolve(Math.min(t, n.doc.content.size)))), this.view.dispatch(Pe(n));
  }
  refreshControls() {
    var n, a;
    const t = this.editor.isEditable;
    for (const { key: o, input: r } of this.inputs)
      r.disabled = !t, this.document.activeElement !== r && (r.value = String(this.node.attrs[o] ?? ""));
    for (const o of ((n = this.options) == null ? void 0 : n.querySelectorAll("button")) || []) o.disabled = !t;
    if (this.addButton && (this.addButton.hidden = !t), this.mediaButton) {
      const o = this.editor.state.selection, r = o.node && o.$from.parent.type === this.node.type && o.$from.start(o.$from.depth) - 1 === this.position(), i = (a = o.node) == null ? void 0 : a.type.name;
      this.mediaButton.hidden = !t || !r || !this.mediaDetailsKinds.includes(i), this.mediaButton.textContent = "Edit " + (i === "file" ? "file" : i || "media") + " details";
    }
    this.options && (this.options.hidden = !t);
  }
  render() {
    const { attrs: t, type: n } = this.node;
    for (const a of ["tone", "width", "spacing", "layout", "align"]) t[a] !== void 0 && (this.dom.dataset[a] = t[a]);
    if (this.preview) {
      this.preview.replaceChildren();
      const a = this.document.createElement("strong"), o = this.document.createElement("span");
      if (n.name === "button")
        a.className = "composer-button-link", a.dataset.variant = t.variant, a.textContent = t.label, o.textContent = t.href;
      else if (n.name === "linkCard")
        a.className = "composer-link-card-title", a.textContent = t.title, o.className = "composer-link-card-description", o.textContent = t.description || t.href;
      else {
        const r = Bn(t.url);
        a.textContent = t.title || "Embedded content", o.textContent = r ? r.provider + " · " + r.sourceUrl : "Paste a Google Calendar, HelloAsso, OpenStreetMap or Mailchimp URL in Embed settings.";
      }
      this.preview.append(a, o);
    }
    this.refreshControls();
  }
  update(t) {
    return t.type !== this.node.type ? !1 : (this.node = t, this.render(), !0);
  }
  stopEvent(t) {
    var n, a;
    return !!((n = this.options) != null && n.contains(t.target)) || t.target === this.addButton || t.target === this.mediaButton || !!((a = this.preview) != null && a.contains(t.target));
  }
  ignoreMutation(t) {
    return !this.contentDOM || !this.contentDOM.contains(t.target);
  }
  destroy() {
    this.editor.off("transaction", this.onEditable), this.editor.off("update", this.onEditable);
  }
}
const wo = ["two", "three", "left-wide", "right-wide"], es = "paragraph | heading | bulletList | orderedList | taskList | blockquote | codeBlock | horizontalRule | callout | table | image | gallery | file | video | dynamicBlock | button | linkCard | embed", Xn = (e, t, n) => t.includes(e) ? e : n, Od = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/, jt = (e, t) => typeof e == "string" && Array.from(e).length <= t && !Od.test(e), Go = { section: "Section", columns: "Columns", button: "Button", linkCard: "Link card", embed: "Embed" };
function cn(e, t) {
  return e === "section" ? ["default", "subtle", "accent"].includes(t.tone) && ["content", "wide"].includes(t.width) && ["compact", "normal", "spacious"].includes(t.spacing) : e === "columns" ? wo.includes(t.layout) : e === "button" ? jt(t.label, 120) && t.label.trim() !== "" && jt(t.href, 2e3) && ko(t.href) && ["primary", "secondary"].includes(t.variant) && ["left", "center", "right"].includes(t.align) : e === "linkCard" ? jt(t.title, 160) && t.title.trim() !== "" && jt(t.description, 500) && jt(t.href, 2e3) && ko(t.href) : e === "embed" && jt(t.title, 160) && t.title.trim() !== "" && jt(t.url, 2e3) && (t.url === "" || !!Bn(t.url));
}
function qd(e) {
  return ({ editor: t, state: n, tr: a, dispatch: o }) => {
    if (!(t != null && t.isEditable) || !n.schema.nodes[e] || !Go[e]) return !1;
    const r = () => n.schema.nodes.paragraph.create();
    let i;
    e === "section" ? i = n.schema.nodes.section.create(null, [r()]) : e === "columns" ? i = n.schema.nodes.columns.create(null, [n.schema.nodes.column.create(null, [r()]), n.schema.nodes.column.create(null, [r()])]) : i = n.schema.nodes[e].create();
    const s = e === "section" ? ["doc"] : e === "columns" ? ["doc", "section"] : ["doc", "section", "column"];
    if (!o) {
      const l = Zr.create({ schema: n.schema, doc: a.doc, selection: a.selection }).tr;
      return !!En(l, [i, r()], { containers: s, selectInside: e === "section" || e === "columns" });
    }
    return En(a, [i, r()], { containers: s, selectInside: e === "section" || e === "columns" }) ? (o(Pe(a.scrollIntoView())), !0) : !1;
  };
}
function jd(e, t) {
  return ({ editor: n, state: a, tr: o, dispatch: r }) => {
    if (!(n != null && n.isEditable) || !Number.isInteger(e) || e < 0 || e >= o.doc.content.size) return !1;
    const i = o.doc.nodeAt(e);
    if (!i || !Go[i.type.name]) return !1;
    const s = { ...i.attrs, ...t };
    if (!cn(i.type.name, s) || (i.type.name === "embed" && s.url && (s.url = Bn(s.url).sourceUrl), JSON.stringify(s) === JSON.stringify(i.attrs))) return !1;
    if (r) {
      if (i.type.name === "columns") {
        const l = s.layout === "three" ? 3 : 2, c = [];
        for (i.forEach((d) => c.push(d)); c.length < l; ) c.push(a.schema.nodes.column.create(null, [a.schema.nodes.paragraph.create()]));
        for (; c.length > l; ) {
          const d = c.pop(), h = c.pop();
          c.push(a.schema.nodes.column.create(null, h.content.append(d.content)));
        }
        o.replaceWith(e, e + i.nodeSize, i.type.create(s, c));
      } else o.setNodeMarkup(e, null, s);
      r(Pe(o));
    }
    return !0;
  };
}
function Gd(e) {
  return ({ editor: t, tr: n, dispatch: a }) => {
    const o = Number.isInteger(e) ? n.doc.nodeAt(e) : null;
    if (!(t != null && t.isEditable) || !o || !["section", "columns"].includes(o.type.name)) return !1;
    const r = [];
    o.forEach((l) => {
      o.type.name === "columns" ? l.forEach((c) => r.push(c)) : r.push(l);
    });
    const i = n.doc.resolve(e).parent, s = n.doc.resolve(e).index();
    return i.canReplace(s, s + 1, Je.fromArray(r)) ? (a && (n.replaceWith(e, e + o.nodeSize, r), n.setSelection(fe.near(n.doc.resolve(e + 1))), a(Pe(n))), !0) : !1;
  };
}
function Ud(e) {
  return ({ editor: t, tr: n, state: a, dispatch: o }) => {
    const r = Number.isInteger(e) ? n.doc.nodeAt(e) : null;
    if (!(t != null && t.isEditable) || !r || !["section", "column"].includes(r.type.name)) return !1;
    const i = r.lastChild;
    let s = e + r.nodeSize - 1;
    return (i == null ? void 0 : i.type.name) === "paragraph" && !i.content.size ? s -= i.nodeSize : o && n.insert(s, a.schema.nodes.paragraph.create()), o && (n.setSelection(fe.near(n.doc.resolve(s + 1))).scrollIntoView(), o(Pe(n))), !0;
  };
}
function Kd(e, t) {
  return Object.fromEntries(Object.entries(t).map(([n, a]) => [n, e.dataset[n] || a]));
}
const Wa = (e) => new jo(e), Vd = Ce.create({ addOptions() {
  return { mediaDetailsKinds: [] };
}, name: "section", group: "composerRoot", content: "(" + es + " | columns)+", defining: !0, isolating: !0, addAttributes() {
  return { tone: { default: "default" }, width: { default: "content" }, spacing: { default: "normal" } };
}, parseHTML() {
  return [{ tag: "section.composer-section", contentElement: ".composer-section-inner", getAttrs: (e) => ({ tone: Xn(e.dataset.tone, ["default", "subtle", "accent"], "default"), width: Xn(e.dataset.width, ["content", "wide"], "content"), spacing: Xn(e.dataset.spacing, ["compact", "normal", "spacious"], "normal") }) }];
}, renderHTML({ node: e }) {
  return ["section", { class: "composer-section", "data-tone": e.attrs.tone, "data-width": e.attrs.width, "data-spacing": e.attrs.spacing }, ["div", { class: "composer-section-inner" }, 0]];
}, addNodeView() {
  return (e) => new jo({ ...e, mediaDetailsKinds: this.options.mediaDetailsKinds });
} }), Jd = Ce.create({ name: "columns", group: "composerRoot", content: "column{2,3}", defining: !0, isolating: !0, addAttributes() {
  return { layout: { default: "two" } };
}, parseHTML() {
  return [{ tag: "div.composer-columns", getAttrs: (e) => ({ layout: Xn(e.dataset.layout, wo, e.children.length === 3 ? "three" : "two") }) }];
}, renderHTML({ node: e }) {
  return ["div", { class: "composer-columns", "data-layout": e.attrs.layout }, 0];
}, addNodeView() {
  return Wa;
}, addProseMirrorPlugins() {
  return [new Oe({ filterTransaction: (e) => {
    if (!e.docChanged) return !0;
    let t = !0;
    return e.doc.descendants((n) => {
      n.type.name === "columns" && (!wo.includes(n.attrs.layout) || n.childCount !== (n.attrs.layout === "three" ? 3 : 2)) && (t = !1);
    }), t;
  } })];
} }), Xd = Ce.create({ addOptions() {
  return { mediaDetailsKinds: [] };
}, name: "column", content: "(" + es + ")+", defining: !0, isolating: !0, parseHTML() {
  return [{ tag: "div.composer-column" }];
}, renderHTML() {
  return ["div", { class: "composer-column" }, 0];
}, addNodeView() {
  return (e) => new jo({ ...e, mediaDetailsKinds: this.options.mediaDetailsKinds });
} }), Yd = Ce.create({ name: "button", group: "rootBlock", atom: !0, selectable: !0, addAttributes() {
  return { label: { default: "Button" }, href: { default: "/" }, variant: { default: "primary" }, align: { default: "left" } };
}, parseHTML() {
  return [{ tag: "div.composer-button", getAttrs: (e) => {
    const t = e.querySelector("a"), n = { label: (t == null ? void 0 : t.textContent) || "Button", href: (t == null ? void 0 : t.getAttribute("href")) || "/", variant: (t == null ? void 0 : t.dataset.variant) || "primary", align: e.dataset.align || "left" };
    return cn("button", n) ? n : !1;
  } }];
}, renderHTML({ node: e }) {
  return ["div", { class: "composer-button", "data-align": e.attrs.align }, ["a", { class: "composer-button-link", "data-variant": e.attrs.variant, href: cn("button", e.attrs) ? e.attrs.href : null }, e.attrs.label]];
}, addNodeView() {
  return Wa;
} }), Qd = Ce.create({ name: "linkCard", group: "rootBlock", atom: !0, selectable: !0, addAttributes() {
  return { title: { default: "Useful link" }, description: { default: "" }, href: { default: "/" } };
}, parseHTML() {
  return [{ tag: "a.composer-link-card", priority: 100, getAttrs: (e) => {
    var n, a;
    const t = { title: ((n = e.querySelector(".composer-link-card-title")) == null ? void 0 : n.textContent) || e.textContent || "Useful link", description: ((a = e.querySelector(".composer-link-card-description")) == null ? void 0 : a.textContent) || "", href: e.getAttribute("href") || "/" };
    return cn("linkCard", t) ? t : !1;
  } }];
}, renderHTML({ node: e }) {
  return ["a", { class: "composer-link-card", href: cn("linkCard", e.attrs) ? e.attrs.href : null }, ["strong", { class: "composer-link-card-title" }, e.attrs.title], ["span", { class: "composer-link-card-description" }, e.attrs.description]];
}, addNodeView() {
  return Wa;
} }), Zd = Ce.create({ name: "embed", group: "rootBlock", atom: !0, selectable: !0, addAttributes() {
  return { url: { default: "" }, title: { default: "Embedded content" } };
}, parseHTML() {
  return [{ tag: "figure.composer-embed", getAttrs: (e) => {
    const t = Kd(e, { url: "", title: "Embedded content" });
    return cn("embed", t) ? t : !1;
  } }];
}, renderHTML({ node: e }) {
  const t = Bn(e.attrs.url);
  return ["figure", { class: "composer-embed", "data-url": (t == null ? void 0 : t.sourceUrl) || "", "data-title": e.attrs.title }, ["a", { href: (t == null ? void 0 : t.sourceUrl) || null }, e.attrs.title || "Embedded content"]];
}, addNodeView() {
  return Wa;
} }), $d = [Vd, Jd, Xd, Yd, Qd, Zd], Uo = ["info", "tip", "warning", "success"], eh = [...[["section", "Section", "Group content with theme-controlled spacing and background", "▤"], ["columns", "Columns", "Arrange content side by side", "▥"], ["button", "Button", "Add a clear call to action", "↗"], ["linkCard", "Link card", "Present a useful link with a description", "▣"], ["embed", "Embed", "Add a calendar, membership widget, map or signup link", "◫"]].map(([e, t, n, a]) => ({ id: e, label: t, hint: n, glyph: a, apply: (o) => o.command(qd(e)) })), { id: "paragraph", label: "Text", hint: "Just start writing", glyph: "T", apply: (e) => e.setParagraph() }, { id: "heading1", label: "Display heading", hint: "The main title of a landing page", glyph: "H₁", apply: (e) => e.setHeading({ level: 1 }) }, { id: "heading2", label: "Heading", hint: "Start a new section", glyph: "H₂", apply: (e) => e.setHeading({ level: 2 }) }, { id: "heading3", label: "Subheading", hint: "A little more structure", glyph: "H₃", apply: (e) => e.setHeading({ level: 3 }) }, { id: "bulletList", label: "Bullet list", hint: "A list without an order", glyph: "•", apply: (e) => e.toggleBulletList() }, { id: "orderedList", label: "Numbered list", hint: "One thing after another", glyph: "1.", apply: (e) => e.toggleOrderedList() }, { id: "taskList", label: "Checklist", hint: "Tasks you can tick off", glyph: "☑", apply: (e) => e.toggleTaskList() }, { id: "image", label: "Image", hint: "Upload a picture with a caption", glyph: "▧", action: "image" }, { id: "gallery", label: "Gallery", hint: "Arrange reusable images in a grid or slideshow", glyph: "▥", action: "gallery" }, { id: "file", label: "File", hint: "Upload or reuse a PDF document", glyph: "⇩", action: "file" }, { id: "video", label: "Video", hint: "Embed a YouTube or Vimeo video", glyph: "▶", action: "video" }, { id: "patterns", label: "Patterns", hint: "Insert saved blocks from your library", glyph: "▣", action: "patterns" }, { id: "table", label: "Table", hint: "Compare ideas in rows and columns", glyph: "▦", apply: (e) => e.insertTable({ rows: 3, cols: 3, withHeaderRow: !0 }) }, { id: "callout", label: "Callout", hint: "Highlight a note, tip, or warning", glyph: "!", apply: (e) => e.toggleWrap("callout", { tone: "info" }) }, { id: "blockquote", label: "Quote", hint: "Make a thought stand out", glyph: "“", apply: (e) => e.toggleBlockquote() }, { id: "codeBlock", label: "Code", hint: "Keep code as code", glyph: "</>", apply: (e) => e.toggleCodeBlock() }, { id: "horizontalRule", label: "Divider", hint: "Give your ideas some space", glyph: "—", apply: (e) => e.setHorizontalRule() }];
function ko(e) {
  return !e || e.length > 2e3 || /[\x00-\x20\x7f\\\\]/.test(e) ? !1 : e.startsWith("#") || e.startsWith("/") && !e.startsWith("//") || /^(https?:\/\/[^/]+|mailto:[^@]+@[^@]+)/i.test(e);
}
const Ko = [["gray", "Gray", "#687466"], ["brown", "Brown", "#8b6244"], ["orange", "Orange", "#a95b26"], ["green", "Green", "#2f704c"], ["blue", "Blue", "#3169a4"], ["purple", "Purple", "#7952a1"], ["red", "Red", "#b54040"], ["pink", "Pink", "#a5437e"]], Vo = [["gray", "Gray", "#edf0ea"], ["brown", "Brown", "#efe2d4"], ["orange", "Orange", "#fff0d5"], ["yellow", "Yellow", "#fff2ad"], ["green", "Green", "#e0f1df"], ["blue", "Blue", "#dfedfb"], ["purple", "Purple", "#ece4f7"], ["pink", "Pink", "#fae2ef"]];
function ts(e, t, n, a) {
  return Pt.create({ name: e, addAttributes() {
    return { tone: { default: n[0][0], parseHTML: (o) => n.some(([r]) => r === o.getAttribute(t)) ? o.getAttribute(t) : n[0][0], renderHTML: (o) => ({ [t]: o.tone }) } };
  }, parseHTML() {
    return [{ tag: a + "[" + t + "]" }];
  }, renderHTML({ HTMLAttributes: o }) {
    return [a, o, 0];
  } });
}
const th = ts("textColor", "data-text-color", Ko, "span"), nh = ts("highlight", "data-highlight", Vo, "mark"), ah = Pt.create({ name: "superscript", excludes: "subscript", parseHTML() {
  return [{ tag: "sup" }];
}, renderHTML() {
  return ["sup", 0];
} }), oh = Pt.create({ name: "subscript", excludes: "superscript", parseHTML() {
  return [{ tag: "sub" }];
}, renderHTML() {
  return ["sub", 0];
} });
function rh(e, t) {
  return ({ state: n, tr: a, dispatch: o }) => {
    const r = n.doc.childCount;
    if (!Number.isInteger(e) || !Number.isInteger(t) || e < 0 || e >= r || t < 0 || t > r) return !1;
    const i = t > e ? t - 1 : t;
    if (i === e) return !1;
    if (o) {
      const s = [];
      n.doc.forEach((c) => s.push(c)), s.splice(i, 0, s.splice(e, 1)[0]);
      let l = 0;
      for (let c = 0; c < i; c++) l += s[c].nodeSize;
      a.replaceWith(0, n.doc.content.size, s), a.setSelection(fe.near(a.doc.resolve(l + 1))).scrollIntoView(), o(Pe(a));
    }
    return !0;
  };
}
function Qa(e, t = null) {
  return ({ state: n, tr: a, dispatch: o }) => {
    const r = t ?? n.selection.$from.index(0), i = [];
    if (n.doc.forEach((l) => i.push(l)), !i[r]) return !1;
    let s = r;
    if (e === "up" || e === "down") {
      if (s += e === "up" ? -1 : 1, s < 0 || s >= i.length) return !1;
      [i[r], i[s]] = [i[s], i[r]];
    } else if (e === "duplicate")
      s++, i.splice(s, 0, i[r]);
    else if (e === "remove")
      i.splice(r, 1), i.length || i.push(n.schema.nodes.paragraph.create()), s = Math.min(r, i.length - 1);
    else if (e === "after")
      s++, i.splice(s, 0, n.schema.nodes.paragraph.create());
    else return !1;
    if (o) {
      let l = 0;
      for (let c = 0; c < s; c++) l += i[c].nodeSize;
      a.replaceWith(0, n.doc.content.size, i), a.setSelection(fe.near(a.doc.resolve(l + 1))).scrollIntoView(), o(Pe(a));
    }
    return !0;
  };
}
const ns = [["paragraph", "Text"], ["heading2", "Heading"], ["heading3", "Subheading"], ["bulletList", "Bullet list"], ["orderedList", "Numbered list"], ["taskList", "Checklist"], ["blockquote", "Quote"], ["callout", "Callout"]], pn = ["bulletList", "orderedList", "taskList"], Lr = (e) => ["paragraph", "heading"].includes(e.type.name), On = (e) => Array.from({ length: e.childCount }, (t, n) => e.child(n));
function ih(e, t, n) {
  const a = e.type.name;
  if (!["paragraph", "heading", "blockquote", "callout", ...pn].includes(a)) return null;
  let o = pn.includes(a) ? On(e).flatMap(On) : ["blockquote", "callout"].includes(a) ? On(e) : [e], r;
  if (t === "paragraph" || t.startsWith("heading")) {
    if (!o.every(Lr)) return null;
    r = o.map((i) => t === "paragraph" ? n.nodes.paragraph.create({ textAlign: i.attrs.textAlign ?? null }, i.content) : n.nodes.heading.create({ level: Number(t.slice(-1)), textAlign: i.attrs.textAlign ?? null }, i.content));
  } else if (pn.includes(t)) {
    const i = t === "taskList" ? "taskItem" : "listItem";
    let s;
    if (pn.includes(a))
      s = On(e).map((l) => n.nodes[i].create(t === "taskList" ? { checked: l.attrs.checked === !0 } : null, l.content));
    else {
      if (!o.every(Lr)) return null;
      s = o.map((l) => n.nodes[i].create(t === "taskList" ? { checked: !1 } : null, n.nodes.paragraph.create({ textAlign: l.attrs.textAlign ?? null }, l.content)));
    }
    r = [n.nodes[t].create(null, s)];
  } else if (t === "blockquote" || t === "callout") {
    pn.includes(a) && (o = [e]);
    const i = Je.from(o);
    if (!n.nodes[t].validContent(i)) return null;
    r = [n.nodes[t].create(t === "callout" ? { tone: e.attrs.tone || "info" } : null, i)];
  } else return null;
  return r.length === 1 && r[0].eq(e) ? null : r;
}
function sh(e, t) {
  return ({ state: n, tr: a, dispatch: o }) => {
    if (e < 0 || e >= n.doc.childCount) return !1;
    const r = n.doc.child(e), i = ih(r, t, n.schema);
    if (!i) return !1;
    if (o) {
      let s = 0;
      for (let l = 0; l < e; l++) s += n.doc.child(l).nodeSize;
      a.replaceWith(s, s + r.nodeSize, i), a.setSelection(fe.near(a.doc.resolve(s + 1))).scrollIntoView(), o(Pe(a));
    }
    return !0;
  };
}
const vo = ["left", "center", "right", "justify"], lh = Xe.create({ name: "textAlignment", addGlobalAttributes() {
  return [{ types: ["paragraph", "heading"], attributes: { textAlign: { default: null, parseHTML: (e) => {
    const t = e.getAttribute("data-text-align") || e.style.textAlign;
    return vo.includes(t) && t !== "left" ? t : null;
  }, renderHTML: (e) => vo.includes(e.textAlign) && e.textAlign !== "left" ? { "data-text-align": e.textAlign } : {} } } }];
} });
function uh(e) {
  return ({ state: t, tr: n, dispatch: a }) => {
    if (!vo.includes(e)) return !1;
    const o = /* @__PURE__ */ new Set();
    for (const r of t.selection.ranges) {
      const i = r.$from.pos, s = r.$to.pos;
      if (i === s)
        for (let l = r.$from.depth; l > 0; l--) {
          const c = r.$from.node(l);
          if (["paragraph", "heading"].includes(c.type.name)) {
            o.add(r.$from.before(l));
            break;
          }
        }
      else
        t.doc.nodesBetween(i, s, (l, c) => {
          ["paragraph", "heading"].includes(l.type.name) && s !== c + 1 && o.add(c);
        });
    }
    if (!o.size) return !1;
    if (a) {
      const r = e === "left" ? null : e;
      for (const i of o) {
        const s = n.doc.nodeAt(i);
        s.attrs.textAlign !== r && n.setNodeMarkup(i, null, { ...s.attrs, textAlign: r });
      }
      n.docChanged && a(Pe(n));
    }
    return !0;
  };
}
function ch(e, t) {
  var a;
  if (!Number.isInteger(t) || t < 0 || t >= e.doc.content.size || !["tableCell", "tableHeader"].includes((a = e.doc.nodeAt(t)) == null ? void 0 : a.type.name)) return null;
  const n = e.selection;
  if (n instanceof Fe) {
    let o = !1;
    if (n.forEachCell((r, i) => {
      i === t && (o = !0);
    }), o) return n;
  }
  return Fe.create(e.doc, t);
}
function as(e, t) {
  var o;
  if (!Ba(e)) return !1;
  if (!t) return !0;
  const n = _t(e), a = [];
  for (let r = n.left; r < n.right; r++) {
    let i = 0;
    for (let s = 0; s < n.map.height && !i; s++) {
      const l = n.map.map[s * n.map.width + r];
      i = ((o = n.table.nodeAt(l).attrs.colwidth) == null ? void 0 : o[r - n.map.findCell(l).left]) || 0;
    }
    a.push(i);
  }
  return Ba(e, (r) => {
    const i = r.selection.$anchorCell.pos, s = r.doc.nodeAt(i);
    r.setNodeMarkup(i, null, { ...s.attrs, colwidth: a.some(Boolean) ? a : null }), t(r);
  });
}
function dh(e, t, n) {
  return ({ editor: a, state: o, tr: r, dispatch: i }) => {
    if ((a == null ? void 0 : a.isEditable) === !1 || !Number.isInteger(e) || e < 0 || e >= r.doc.content.size || !Number.isInteger(t)) return !1;
    const s = r.doc.nodeAt(e);
    if ((s == null ? void 0 : s.type.name) !== "table" || !["right", "below"].includes(n)) return !1;
    const l = we.get(s), c = t - e - 1;
    if (!l.map.includes(c)) return !1;
    const d = l.findCell(c), h = n === "below" ? d.bottom : d.top, p = n === "right" ? d.right : d.left;
    if (h >= l.height || p >= l.width) return !1;
    r.setSelection(Fe.create(r.doc, t, e + 1 + l.map[h * l.width + p]));
    const m = $r({ state: o, transaction: r });
    return as(m, i ? (f) => i(Pe(f)) : void 0);
  };
}
function _o(e, t, n, a) {
  if (!Number.isInteger(t) || t < 0 || t >= e.doc.content.size || !["row", "column"].includes(n) || !Number.isInteger(a)) return null;
  const o = e.doc.nodeAt(t);
  if ((o == null ? void 0 : o.type.name) !== "table") return null;
  const r = we.get(o);
  if (a < 0 || a >= (n === "row" ? r.height : r.width)) return null;
  const i = r.map[n === "row" ? a * r.width : a], s = e.doc.resolve(t + 1 + i);
  return n === "row" ? Fe.rowSelection(s) : Fe.colSelection(s);
}
function Ma(e, t) {
  if ((e == null ? void 0 : e.type.name) !== "table" || !["row", "column"].includes(t)) return !1;
  const n = we.get(e);
  return t === "row" ? n.height < 100 && n.width * (n.height + 1) <= 1e3 : n.width < 20 && (n.width + 1) * n.height <= 1e3;
}
function hh(e, t) {
  return ({ editor: n, state: a, tr: o, dispatch: r }) => {
    if ((n == null ? void 0 : n.isEditable) === !1 || !Number.isInteger(e) || e < 0 || e >= o.doc.content.size) return !1;
    const i = o.doc.nodeAt(e);
    if (!Ma(i, t)) return !1;
    const s = we.get(i), l = _o({ doc: o.doc }, e, t, (t === "row" ? s.height : s.width) - 1);
    o.setSelection(l);
    const c = $r({ state: a, transaction: o }), h = (t === "row" ? qi : Wi)(c, r ? () => {
    } : void 0);
    if (h && r) {
      const p = we.get(o.doc.nodeAt(e)), m = p.map[t === "row" ? (p.height - 1) * p.width : p.width - 1];
      o.setSelection(fe.near(o.doc.resolve(e + 2 + m))), r(Pe(o));
    }
    return h;
  };
}
function ph(e) {
  return ({ state: t, tr: n, dispatch: a }) => {
    if (!["upper", "lower", "title"].includes(e)) return !1;
    const o = t.selection, r = [];
    if (o.empty && o.$from.parent.isTextblock)
      r.push({ from: o.$from.start(), to: o.$from.end() });
    else for (const s of o.ranges) r.push({ from: s.$from.pos, to: s.$to.pos });
    const i = [];
    for (const s of r)
      t.doc.nodesBetween(s.from, s.to, (l, c) => {
        if (!l.isTextblock) return;
        const d = Math.max(s.from, c + 1), h = Math.min(s.to, c + 1 + l.content.size);
        if (d >= h) return !1;
        const p = t.doc.textBetween(d, h, "", "￼"), m = p.toLowerCase(), f = p.toUpperCase(), F = new Set(e === "title" ? [...new Intl.Segmenter("en", { granularity: "word" }).segment(p)].filter((_) => _.isWordLike).map((_) => _.index) : []), g = /* @__PURE__ */ new Map();
        let y = 0, b = 0, P = 0;
        for (const _ of p) {
          const x = _.toLowerCase().length, U = _.toUpperCase().length;
          g.set(y, e === "upper" ? f.slice(P, P + U) : e === "title" && F.has(y) ? _.toUpperCase() : m.slice(b, b + x)), y += _.length, b += x, P += U;
        }
        return t.doc.nodesBetween(d, h, (_, x) => {
          if (!_.isText) return;
          const U = Math.max(d, x), j = Math.min(h, x + _.nodeSize), D = _.text.slice(U - x, j - x);
          let C = "", R = U - d;
          for (const E of D)
            C += g.get(R) ?? E, R += E.length;
          C !== D && i.push({ from: U, to: j, text: C, marks: _.marks });
        }), !1;
      });
    if (!i.length) return !1;
    if (a) {
      for (const l of i.reverse()) n.replaceWith(l.from, l.to, t.schema.text(l.text, l.marks));
      const s = r[0];
      n.setSelection(fe.create(n.doc, n.mapping.map(s.from, -1), n.mapping.map(r.at(-1).to, 1))), a(Pe(n));
    }
    return !0;
  };
}
const mh = [["em-dash", "Em dash", "—", "dash punctuation"], ["en-dash", "En dash", "–", "range dash punctuation"], ["ellipsis", "Ellipsis", "…", "dots punctuation"], ["copyright", "Copyright", "©", "copyright legal"], ["trademark", "Trademark", "™", "brand legal"], ["degree", "Degree sign", "°", "temperature angle"], ["arrow", "Right arrow", "→", "arrow direction"], ["check", "Check mark", "✓", "tick done"], ["sparkles", "Sparkles", "✨", "emoji sparkle"], ["lightbulb", "Light bulb", "💡", "emoji idea"], ["warning", "Warning sign", "⚠", "emoji warning"], ["heart", "Heart", "♥", "emoji love"]], os = (e) => typeof e == "string" && /^[a-z][a-z0-9_.-]{0,79}$/.test(e), rs = (e) => typeof e == "string" && /^[a-z][a-zA-Z0-9_]{0,39}$/.test(e), Rr = (e) => e === null ? "" : String(e);
function dn(e) {
  return !e || typeof e != "object" || Array.isArray(e) ? {} : Object.fromEntries(Object.entries(e).slice(0, 20).filter(([t, n]) => rs(t) && (n === null || typeof n == "boolean" || typeof n == "string" && n.length <= 500 || typeof n == "number" && Number.isFinite(n))));
}
function fh(e) {
  const t = /* @__PURE__ */ new Set();
  return e.map((n) => {
    if (!os(n == null ? void 0 : n.name) || !n.label || t.has(n.name)) throw new Error("Custom blocks need unique names and labels.");
    return t.add(n.name), { ...n, maxInstances: Number.isInteger(n.maxInstances) ? Math.max(1, Math.min(10, n.maxInstances)) : 10, defaults: dn(n.defaults), fields: (n.fields || []).filter((a) => rs(a.key) && ["select", "number", "checkbox", "text", "textarea"].includes(a.type)) };
  });
}
const is = (e) => {
  var t;
  return ((t = e == null ? void 0 : e.storage.dynamicBlock) == null ? void 0 : t.definitions) || [];
}, Zt = (e, t) => is(e).find((n) => n.name === t);
function Ta(e, t) {
  const n = [];
  return e.descendants((a) => {
    a.type.name === "dynamicBlock" && a.attrs.name === t.name && n.push({ ...t.defaults, ...a.attrs.settings });
  }), n;
}
function ss(e, t, n = {}) {
  var a;
  return { ...e.defaults, ...dn((a = e.defaultsForDocument) == null ? void 0 : a.call(e, { document: t })), ...dn(n) };
}
function ls(e, t) {
  const n = Ta(e, t);
  let a = 0;
  return e.descendants((o) => {
    o.type.name === "dynamicBlock" && a++;
  }), a <= 10 && n.length <= t.maxInstances && (!t.validateInstances || t.validateInstances(n));
}
function Jo(e, t, n = e == null ? void 0 : e.state.doc) {
  const a = Zt(e, t);
  if (!a || !n) return !1;
  const o = Ta(n, a);
  let r = 0;
  return n.descendants((i) => {
    i.type.name === "dynamicBlock" && r++;
  }), r < 10 && o.length < a.maxInstances && (!a.validateInstances || a.validateInstances([...o, ss(a, n)]));
}
const gh = (e, t) => {
  var n;
  return ((n = Zt(e, t.attrs.name)) == null ? void 0 : n.label) || "Unavailable block";
};
function Fh(e, t = {}) {
  return ({ editor: n, state: a, tr: o, dispatch: r }) => {
    const i = Zt(n, e);
    if (!(n != null && n.isEditable) || !i || !a.schema.nodes.dynamicBlock || !Jo(n, e, o.doc)) return !1;
    const s = a.schema.nodes.dynamicBlock.create({ name: e, settings: ss(i, o.doc, t) }), l = a.schema.nodes.paragraph.create();
    return !En(o, [s, l]) || !ls(o.doc, i) ? !1 : (r && r(Pe(o.scrollIntoView())), !0);
  };
}
function bh(e, t) {
  return ({ editor: n, state: a, tr: o, dispatch: r }) => {
    if (!(n != null && n.isEditable) || !Number.isInteger(e) || e < 0 || e >= a.doc.content.size || !["doc", "section", "column"].includes(a.doc.resolve(e).parent.type.name)) return !1;
    const i = a.doc.nodeAt(e);
    if ((i == null ? void 0 : i.type.name) !== "dynamicBlock" || !Zt(n, i.attrs.name)) return !1;
    const s = { ...i.attrs.settings, ...dn(t) };
    return JSON.stringify(s) === JSON.stringify(i.attrs.settings) || (o.setNodeMarkup(e, null, { ...i.attrs, settings: s }), !ls(o.doc, Zt(n, i.attrs.name))) ? !1 : (r && r(Pe(o)), !0);
  };
}
class yh {
  constructor({ node: t, editor: n, getPos: a, storage: o, view: r }) {
    var h;
    Object.assign(this, { node: t, editor: n, getPos: a, storage: o, view: r });
    const i = r.dom.ownerDocument;
    this.document = i, this.dom = i.createElement("section"), this.dom.className = "dynamic-block-node", this.dom.contentEditable = "false", this.dom.dataset.type = "dynamicBlock";
    const s = i.createElement("div");
    s.className = "dynamic-block-heading", this.label = i.createElement("strong");
    const l = i.createElement("span");
    l.className = "dynamic-block-badge", l.textContent = "Live content", s.append(this.label, l), this.preview = i.createElement("div"), this.preview.className = "dynamic-block-preview", this.options = i.createElement("details"), this.options.className = "dynamic-block-settings";
    const c = i.createElement("summary");
    c.textContent = "Block settings", this.controls = i.createElement("div"), this.controls.className = "dynamic-block-fields", this.options.append(c, this.controls);
    const d = (h = this.definition()) == null ? void 0 : h.help;
    if (d) {
      const p = i.createElement("p");
      p.textContent = d, p.className = "dynamic-block-help", this.options.append(p);
    }
    this.dom.append(s, this.preview, this.options), this.fields = [], this.renderFields(), this.refresh(), o.views.add(this);
  }
  definition() {
    return Zt(this.editor, this.node.attrs.name);
  }
  renderFields() {
    const t = this.definition();
    for (const n of (t == null ? void 0 : t.fields) || []) {
      const a = this.document.createElement("label"), o = this.document.createElement("span");
      o.textContent = n.label;
      const r = this.document.createElement(n.type === "select" ? "select" : n.type === "textarea" ? "textarea" : "input");
      if (n.type === "select") for (const i of n.options || []) {
        const s = this.document.createElement("option");
        s.value = Rr(i.value), s.textContent = i.label, r.append(s);
      }
      else
        n.type !== "textarea" && (r.type = n.type), (n.type === "text" || n.type === "textarea") && (r.maxLength = Number.isInteger(n.maxLength) ? Math.max(1, Math.min(500, n.maxLength)) : 500, n.type === "textarea" && (r.rows = 3)), n.type === "number" && (n.min !== void 0 && (r.min = String(n.min)), n.max !== void 0 && (r.max = String(n.max)), r.step = String(n.step || 1));
      r.dataset.setting = n.key, r.addEventListener("change", () => {
        if (!this.editor.isEditable) {
          this.refreshControls();
          return;
        }
        let i = n.type === "checkbox" ? r.checked : r.value;
        if ((n.type === "text" || n.type === "textarea") && i.length > r.maxLength) {
          this.refreshControls();
          return;
        }
        if (n.type === "number") {
          if (i = Number(i), !Number.isFinite(i) || !Number.isInteger(i)) {
            this.refreshControls();
            return;
          }
          n.min !== void 0 && (i = Math.max(n.min, i)), n.max !== void 0 && (i = Math.min(n.max, i));
        }
        if (n.type === "select") {
          const l = (n.options || []).find((c) => Rr(c.value) === i);
          if (!l) return;
          i = l.value;
        }
        const s = this.getPos();
        typeof s == "number" && this.editor.commands.command(bh(s, { [n.key]: i })), this.refreshControls();
      }), a.append(o, r), this.controls.append(a), this.fields.push({ field: n, input: r });
    }
    this.options.hidden = !this.fields.length;
  }
  refreshControls() {
    var t;
    for (const { field: n, input: a } of this.fields) {
      const o = Object.hasOwn(this.node.attrs.settings, n.key) ? this.node.attrs.settings[n.key] : (t = this.definition()) == null ? void 0 : t.defaults[n.key];
      a.disabled = !(this.editor.options.editable && this.view.editable), n.type === "checkbox" ? a.checked = o === !0 : a.value = String(o ?? "");
    }
  }
  refresh() {
    var a;
    const t = this.definition();
    this.dom.dataset.blockName = this.node.attrs.name, this.label.textContent = (t == null ? void 0 : t.label) || "Unavailable block: " + this.node.attrs.name, this.preview.replaceChildren();
    const n = (a = t == null ? void 0 : t.renderPreview) == null ? void 0 : a.call(t, { node: this.node, document: this.document });
    if (n && n.ownerDocument === this.document && typeof n.nodeType == "number") this.preview.append(n);
    else {
      const o = this.document.createElement("p");
      o.textContent = t ? "Live content appears here when you preview or publish." : "This block is preserved. Its plugin or editor extension is unavailable. Re-enable it to edit this block.", this.preview.append(o);
    }
    this.refreshControls();
  }
  update(t) {
    if (t.type.name !== "dynamicBlock" || t.attrs.name !== this.node.attrs.name) return !1;
    const n = JSON.stringify(t.attrs) !== JSON.stringify(this.node.attrs);
    return this.node = t, n ? this.refresh() : this.refreshControls(), !0;
  }
  selectNode() {
    this.dom.classList.add("ProseMirror-selectednode");
  }
  deselectNode() {
    this.dom.classList.remove("ProseMirror-selectednode");
  }
  stopEvent(t) {
    var n, a;
    return !!((a = (n = t.target).closest) != null && a.call(n, ".dynamic-block-settings"));
  }
  ignoreMutation() {
    return !0;
  }
  destroy() {
    this.storage.views.delete(this);
  }
}
const wh = Ce.create({ name: "dynamicBlock", group: "rootBlock", atom: !0, selectable: !0, draggable: !0, addOptions() {
  return { customBlocks: [] };
}, addStorage() {
  return { definitions: fh(this.options.customBlocks), views: /* @__PURE__ */ new Set() };
}, addAttributes() {
  return { name: { default: "" }, settings: { default: {} } };
}, parseHTML() {
  return [{ tag: 'section[data-type="dynamicBlock"]', getAttrs: (e) => {
    if (!os(e.dataset.blockName)) return !1;
    try {
      return { name: e.dataset.blockName, settings: dn(JSON.parse(e.dataset.blockSettings || "{}")) };
    } catch {
      return !1;
    }
  } }];
}, renderHTML({ node: e }) {
  return ["section", { "data-type": "dynamicBlock", "data-block-name": e.attrs.name, "data-block-settings": JSON.stringify(dn(e.attrs.settings)) }, "Live content: " + e.attrs.name];
}, addNodeView() {
  return (e) => new yh({ ...e, storage: this.storage });
}, addProseMirrorPlugins() {
  const e = this.storage;
  return [new Oe({ filterTransaction: (t, n) => {
    if (!t.docChanged) return !0;
    let a = 0;
    return t.doc.descendants((o) => {
      o.type.name === "dynamicBlock" && a++;
    }), a > 10 ? !1 : e.definitions.every((o) => {
      const r = Ta(t.doc, o), i = Ta(n.doc, o);
      return (r.length <= o.maxInstances || r.length <= i.length) && (!o.validateInstances || o.validateInstances(r));
    });
  }, view: () => ({ update: () => {
    for (const t of e.views) t.refreshControls();
  } }) })];
} }), mn = (e, t, n, a, o = "") => ({ id: e, label: t, glyph: n, group: "Formatting", hint: "Format selected text or what you type next", keywords: o, apply: (r) => r[a]() }), us = [...eh.map((e) => ({ ...e, group: "Blocks", external: e.action || null })), { id: "heading4", label: "Small heading", glyph: "H₄", group: "Blocks", hint: "Heading level 4", apply: (e) => e.setHeading({ level: 4 }) }, mn("bold", "Bold", "B", "toggleBold", "strong"), mn("italic", "Italic", "I", "toggleItalic", "emphasis"), mn("underline", "Underline", "U", "toggleUnderline"), mn("strike", "Strikethrough", "S", "toggleStrike", "strike crossed out"), mn("code", "Inline code", "‹›", "toggleCode", "monospace"), { id: "link", label: "Link", glyph: "↗", group: "Formatting", hint: "Add or edit a link", external: "link", apply: (e, t) => e.extendMarkRange("link").setLink({ href: t.href }) }, { id: "unlink", label: "Remove link", glyph: "↗", group: "Formatting", hint: "Keep the text and remove its link", apply: (e) => e.extendMarkRange("link").unsetLink() }, ...[["superscript", "Superscript", "x²"], ["subscript", "Subscript", "x₂"]].map(([e, t, n]) => ({ id: e, label: t, glyph: n, group: "Formatting", hint: "Format selected text or what you type next", apply: (a) => a.toggleMark(e) })), { id: "clearFormatting", label: "Clear formatting", glyph: "Tx", group: "Formatting", hint: "Remove inline styles and links", keywords: "reset plain", apply: (e) => e.unsetAllMarks() }, ...Ko.map(([e, t, n]) => ({ id: "textColor:" + e, label: t + " text", glyph: "A", color: n, group: "Text color", hint: "Set text color to " + t.toLowerCase(), apply: (a) => a.setMark("textColor", { tone: e }) })), { id: "defaultTextColor", label: "Default text color", glyph: "A", group: "Text color", hint: "Reset text color", apply: (e) => e.unsetMark("textColor") }, ...Vo.map(([e, t, n]) => ({ id: "highlight:" + e, label: t + " highlight", glyph: "▰", color: n, group: "Highlight", hint: "Highlight text in " + t.toLowerCase(), apply: (a) => a.setMark("highlight", { tone: e }) })), { id: "removeHighlight", label: "Remove highlight", glyph: "▱", group: "Highlight", hint: "Remove the highlight background", apply: (e) => e.unsetMark("highlight") }, ...["left", "center", "right", "justify"].map((e) => ({ id: "align:" + e, label: e === "justify" ? "Justify text" : "Align " + e, glyph: { left: "≡", center: "≡", right: "≡", justify: "☰" }[e], group: "Alignment", hint: "Align selected paragraphs and headings", apply: (t) => t.command(uh(e)) })), ...[["upperCase", "Uppercase", "upper"], ["lowerCase", "Lowercase", "lower"], ["titleCase", "Title case", "title"]].map(([e, t, n]) => ({ id: e, label: t, glyph: "Aa", group: "Writing", hint: "Change selected text, or the current paragraph", keywords: "case transform", apply: (a) => a.command(ph(n)) })), ...mh.map(([e, t, n, a]) => ({ id: "symbol:" + e, label: t, glyph: n, group: "Symbols", hint: "Insert " + n, keywords: "special character " + a, apply: (o) => o.insertContent({ type: "text", text: n }) })), { id: "blockAfter", label: "Add text below", glyph: "＋", group: "Block actions", hint: "Add a paragraph below the whole block", apply: (e) => e.command(Qa("after")) }, { id: "blockDuplicate", label: "Duplicate block", glyph: "⧉", group: "Block actions", hint: "Duplicate the whole block", apply: (e) => e.command(Qa("duplicate")) }, { id: "blockRemove", label: "Delete block", glyph: "×", group: "Block actions", hint: "Delete the whole block · Undo to restore", danger: !0, apply: (e) => e.command(Qa("remove")) }, ...ns.map(([e, t]) => ({ id: "convert:" + e, label: "Convert to " + t.toLowerCase(), glyph: "↪", group: "Turn into", hint: "Convert the whole block while preserving its content", apply: (n) => n.command((a) => sh(a.state.selection.$from.index(0), e)(a)) })), ...[["row", "Append row"], ["column", "Append column"]].map(([e, t]) => ({ id: "tableAppend:" + e, label: t, glyph: "＋", group: "Table", hint: "Add at the bottom or right edge of this table", requires: "table", grow: e, apply: (n) => n.command(Eh(e)) })), ...Uo.map((e) => ({ id: "callout:" + e, label: e[0].toUpperCase() + e.slice(1) + " callout", glyph: "!", group: "Block actions", hint: "Change this callout’s style", requires: "callout", apply: (t) => t.updateAttributes("callout", { tone: e }) })), ...[["tableRowBefore", "Insert row above", "addRowBefore", "row"], ["tableRowAfter", "Insert row below", "addRowAfter", "row"], ["tableColumnBefore", "Insert column before", "addColumnBefore", "column"], ["tableColumnAfter", "Insert column after", "addColumnAfter", "column"], ["tableDeleteRow", "Delete row", "deleteRow"], ["tableDeleteColumn", "Delete column", "deleteColumn"], ["tableToggleHeading", "Toggle heading cells", "toggleHeaderCell"], ["tableSplit", "Split cell", "splitCell"]].map(([e, t, n, a]) => ({ id: e, label: t, glyph: "▦", group: "Table", hint: "Edit the table at the cursor", requires: "table", grow: a, danger: t.startsWith("Delete"), apply: (o) => o[n]() })), ...[["auto", "Automatic", null], ["on", "Pin when possible", !0], ["off", "Scroll with the table", !1]].map(([e, t, n]) => ({ id: "tablePin:" + e, label: t, glyph: "▦", group: "Table", hint: "Pin the first column for readers on small screens", requires: "table", pinFirstColumn: n, apply: (a) => a.command(({ state: o, tr: r, dispatch: i }) => {
  const s = Oa(o);
  return s ? (i && s.table.attrs.pinFirstColumn !== n && r.setNodeAttribute(s.tablePos, "pinFirstColumn", n), !0) : !1;
}) })), { id: "tableMerge", label: "Merge selected cells", glyph: "▦", group: "Table", hint: "Merge a rectangular cell selection", requires: "table", apply: (e) => e.command(({ state: t, dispatch: n }) => as(t, n)) }, ...[["right", "Merge with cell to right"], ["below", "Merge with cell below"]].map(([e, t]) => ({ id: "tableMerge:" + e, label: t, glyph: "▦", group: "Table", hint: "Merge an adjacent cell and keep all text", requires: "table", apply: (n) => n.command(Ch(e)) })), { id: "imageDetails", label: "Image details", glyph: "▧", group: "Block actions", hint: "Edit image, alternative text, caption, and size", requires: "image", external: "imageDetails" }, ...["file", "video", "gallery"].map((e) => ({ id: e + "Details", label: e === "file" ? "File details" : e === "gallery" ? "Gallery details" : "Video details", glyph: e === "file" ? "⇩" : e === "gallery" ? "▥" : "▶", group: "Block actions", hint: "Replace this " + e + " or edit its details", requires: e, external: e + "Details" })), { id: "undo", label: "Undo", glyph: "↶", group: "History", hint: "Undo your last edit", apply: (e) => e.undo() }, { id: "redo", label: "Redo", glyph: "↷", group: "History", hint: "Redo your last undone edit", apply: (e) => e.redo() }, { id: "find", label: "Find and replace", glyph: "⌕", group: "Editor", hint: "Search and replace document content", keywords: "search", external: "find" }], kh = new Map(us.map((e) => [e.id, e]));
function cs(e) {
  return is(e).map((t) => ({ id: "dynamic:" + t.name, label: t.label, glyph: t.glyph || "▦", group: "Blocks", hint: t.description || "Insert live content", keywords: t.keywords || "", apply: (n) => n.command(Fh(t.name)) }));
}
const qe = (e, t = null) => kh.get(e) || cs(t).find((n) => n.id === e);
function vh(e = "", t = null) {
  const n = e.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return [...us, ...cs(t)].filter((a) => {
    const o = a.id.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[:_-]/g, " "), r = /^heading([234])$/.exec(a.id), i = r ? " h" + r[1] + " heading " + r[1] : "", s = (a.label + " " + a.group + " " + a.hint + " " + a.id + " " + o + " " + i + " " + (a.keywords || "")).toLowerCase();
    return n.every((l) => s.includes(l));
  });
}
const _h = { slash: ["Blocks"], selection: ["Formatting", "Text color", "Highlight", "Writing"], toolbar: ["Blocks", "Formatting", "Text color", "Highlight", "Alignment", "Writing", "Symbols", "History", "Editor"], symbols: ["Symbols"] };
function ds(e, t = "", n = null) {
  const a = _h[e] || [];
  return vh(t, n).filter((o) => a.includes(o.group));
}
function zt(e, t = null) {
  return { bookmark: e.selection.getBookmark(), range: t ? { ...t } : null };
}
function Pr(e, t) {
  return !e || !t.docChanged ? e : { ...e, bookmark: e.bookmark.map(t.mapping), range: e.range ? { from: t.mapping.map(e.range.from, -1), to: t.mapping.map(e.range.to, 1) } : null };
}
function Eo(e, t) {
  return t ? e.command(({ tr: n }) => (n.setSelection(t.bookmark.resolve(n.doc)), t.range && t.range.to > t.range.from && n.delete(t.range.from, t.range.to), !0)) : e;
}
function Oa(e) {
  const t = e.selection.$anchorCell || e.selection.$from;
  let n, a, o;
  for (let r = t.depth; r > 0; r--)
    t.node(r).type.name === "table" && (n = t.before(r), a = t.node(r)), ["tableCell", "tableHeader"].includes(t.node(r).type.name) && (o = t.before(r));
  return e.selection.$anchorCell && (o = t.pos), a && o !== void 0 ? { table: a, tablePos: n, cellPos: o } : null;
}
function Eh(e) {
  return (t) => {
    const n = Oa(t.state);
    return !!n && hh(n.tablePos, e)(t);
  };
}
function Ch(e) {
  return (t) => {
    const n = Oa(t.state);
    return !!n && dh(n.tablePos, n.cellPos, e)(t);
  };
}
function Ah(e, t, n) {
  var a, o;
  if (e.id === "blockDuplicate") {
    const r = t.doc.maybeChild(t.selection.$from.index(0));
    if ((r == null ? void 0 : r.type.name) === "dynamicBlock" && !Jo(n, r.attrs.name, t.doc)) return !1;
  }
  if (e.requires === "table") {
    const r = Oa(t);
    if (!r || e.grow && !Ma(r.table, e.grow)) return !1;
  } else if (e.requires) {
    let r = ((a = t.selection.node) == null ? void 0 : a.type.name) === e.requires;
    for (let i = t.selection.$from.depth; i > 0; i--) t.selection.$from.node(i).type.name === e.requires && (r = !0);
    if (((o = t.doc.child(t.selection.$from.index(0))) == null ? void 0 : o.type.name) === e.requires && (r = !0), !r) return !1;
  }
  return !0;
}
function lt(e, t, n = null) {
  const a = qe(t, e);
  if (!e || !a || !e.isEditable) return !1;
  let o = Eo(e.can().chain(), n).command(({ state: r }) => Ah(a, r, e));
  return a.external === "link" ? a.apply(o, { href: "https://example.test" }).run() : a.external ? o.run() : a.apply(o, {}).run();
}
function xh(e, t, n = null) {
  if (lt(e, t, n)) return "";
  const a = qe(t, e);
  return t.startsWith("dynamic:") && Zt(e, t.slice(8)) && !Jo(e, t.slice(8)) ? "This document already contains the maximum number of " + a.label.toLowerCase() + " blocks" : (a == null ? void 0 : a.requires) === "table" ? "Select the relevant table cells first; grid limits also apply" : a != null && a.requires ? "Place the cursor in an " + a.requires + " block" : ["upperCase", "lowerCase", "titleCase"].includes(t) ? "Select text or place the cursor in text that can change case" : "Unavailable for this selection";
}
function Tt(e, t, n = null, a = {}, o = { focus: !0 }) {
  const r = qe(t, e);
  if (!lt(e, t, n) || r.external && !r.apply || r.external === "link" && !a.href) return !1;
  if (["undo", "redo"].includes(t) && (n != null && n.range) && n.range.to > n.range.from) {
    Eo(e.chain(), n).command(({ tr: h }) => (h.setMeta("addToHistory", !1), !0)).run();
    const s = e.state.doc, l = t === "undo" ? Vs : Js;
    let c = l(e.state), d = !1;
    for (; c-- > 0; ) {
      const h = l(e.state);
      if (!e.commands[t]() || (d = !0, !s.eq(e.state.doc) || l(e.state) >= h)) break;
    }
    return o.focus !== !1 && e.commands.focus(), d;
  }
  let i = Eo(e.chain(), n);
  return o.focus !== !1 && (i = i.focus()), r.apply(i, a).command(({ tr: s }) => (["undo", "redo"].includes(t) || Pe(s), !0)).run();
}
class Dh extends Qi {
  constructor(t, n, a, o, r, i) {
    super(t, n, a, o), this.view = a, this.editor = i, this.getPos = r, this.viewport = this.dom, this.viewport.className = "table-viewport", this.dom = document.createElement("div"), this.dom.className = "table-block", this.dom.append(this.viewport), this.row = 0, this.column = 0, this.rowHandle = this.button("Row actions", "⋮", "table-row-handle", () => this.openAxis("row")), this.colHandle = this.button("Column actions", "⋯", "table-column-handle", () => this.openAxis("column")), this.cellHandle = this.button("Cell actions", "⋯", "table-cell-handle", () => this.openCell()), this.cellPos = null, this.addRow = this.button("Add row to table", "＋", "table-add-row", () => this.grow("row")), this.addColumn = this.button("Add column to table", "＋", "table-add-column", () => this.grow("column")), this.addRow.title = "Add a row at the bottom", this.addColumn.title = "Add a column at the right", this.menu = document.createElement("div"), this.menu.className = "table-context-menu table-ui", this.menu.setAttribute("popover", "auto"), this.menu.setAttribute("role", "menu"), this.menu.contentEditable = "false";
    for (const s of [this.rowHandle, this.colHandle, this.cellHandle]) s.setAttribute("aria-haspopup", "menu");
    this.menu.ontoggle = (s) => {
      this.rowHandle.setAttribute("aria-expanded", String(s.newState === "open" && this.axis === "row")), this.colHandle.setAttribute("aria-expanded", String(s.newState === "open" && this.axis === "column")), this.cellHandle.setAttribute("aria-expanded", String(s.newState === "open" && this.axis === "cell"));
    }, this.dom.append(this.menu), this.onMove = (s) => {
      var d, h;
      const l = (h = (d = s.target).closest) == null ? void 0 : h.call(d, "td,th");
      if (!l || !this.table.contains(l) || this.menu.matches(":popover-open")) return;
      const c = this.getPos();
      if (typeof c == "number")
        try {
          const p = this.view.posAtDOM(l, 0) - 1;
          this.cellPos = p;
          const m = we.get(this.node).findCell(p - c - 1);
          this.row = m.top, this.column = m.left, this.positionHandles();
        } catch {
        }
    }, this.onScroll = (s) => {
      s.target !== this.menu && (this.menu.matches(":popover-open") && this.menu.hidePopover(), this.positionHandles());
    }, this.viewport.addEventListener("pointermove", this.onMove), this.onContext = (s) => {
      var c, d;
      const l = (d = (c = s.target).closest) == null ? void 0 : d.call(c, "td,th");
      !l || !this.table.contains(l) || !this.view.editable || (s.preventDefault(), this.cellPos = this.view.posAtDOM(l, 0) - 1, this.openCell({ left: s.clientX, bottom: s.clientY }));
    }, this.viewport.addEventListener("contextmenu", this.onContext), this.viewport.addEventListener("scroll", this.onScroll), window.addEventListener("scroll", this.onScroll, !0), window.addEventListener("resize", this.onScroll), this.observer = new ResizeObserver(() => this.positionHandles()), this.observer.observe(this.viewport), this.frame = requestAnimationFrame(() => this.positionHandles());
  }
  button(t, n, a, o) {
    const r = document.createElement("button");
    return r.type = "button", r.className = a + " table-ui", r.setAttribute("aria-label", t), r.title = t, r.textContent = n, r.contentEditable = "false", r.addEventListener("mousedown", (i) => i.preventDefault()), r.addEventListener("click", (i) => {
      i.preventDefault(), this.view.editable && o();
    }), this.dom.append(r), r;
  }
  positionHandles() {
    var c, d;
    if (!this.dom.isConnected) return;
    const t = we.get(this.node);
    this.row = Math.min(this.row, t.height - 1), this.column = Math.min(this.column, t.width - 1);
    const n = this.dom.getBoundingClientRect(), a = (c = this.table.rows[this.row]) == null ? void 0 : c.getBoundingClientRect();
    a && (this.rowHandle.style.top = a.top - n.top + Math.max(0, (a.height - 24) / 2) + "px");
    let o = 0;
    for (const h of ((d = this.table.rows[0]) == null ? void 0 : d.cells) || []) {
      const p = h.colSpan || 1;
      if (this.column >= o && this.column < o + p) {
        const m = h.getBoundingClientRect(), f = m.left + m.width * (this.column - o + 0.5) / p - n.left;
        this.colHandle.style.left = f - 12 + "px", this.colHandle.style.visibility = f < 0 || f > this.viewport.clientWidth ? "hidden" : "";
        break;
      }
      o += p;
    }
    const r = this.getPos(), i = this.view.state.selection.$from;
    let s = this.cellPos;
    s === null && i.depth >= 3 && i.node(1) === this.node && (s = i.before(3)), (s === null || !t.map.includes(s - r - 1)) && (s = r + 1 + t.map[0]), this.cellPos = s;
    const l = this.view.nodeDOM(s);
    if (l instanceof HTMLElement) {
      const h = l.getBoundingClientRect(), p = h.right - n.left - 27;
      this.cellHandle.style.left = p + "px", this.cellHandle.style.top = h.top - n.top + 3 + "px", this.cellHandle.style.visibility = p < 0 || p + 24 > this.viewport.clientWidth ? "hidden" : "";
    }
    this.rowHandle.disabled = this.colHandle.disabled = this.cellHandle.disabled = !this.view.editable, this.addRow.disabled = !this.view.editable || !Ma(this.node, "row"), this.addColumn.disabled = !this.view.editable || !Ma(this.node, "column");
  }
  grow(t) {
    const n = this.getPos();
    if (typeof n != "number") return;
    const a = _o(this.view.state, n, t, 0), o = zt({ ...this.view.state, selection: a });
    Tt(this.editor, "tableAppend:" + t, o);
  }
  openAxis(t) {
    this.axis = t;
    const n = this.getPos();
    if (typeof n != "number") return;
    const a = _o(this.view.state, n, t, t === "row" ? this.row : this.column);
    if (!a) return;
    this.view.dispatch(this.view.state.tr.setSelection(a));
    const o = t === "row" ? this.rowHandle : this.colHandle, r = t === "row" ? ["tableRowBefore", "tableRowAfter", "tableToggleHeading", "tableDeleteRow"] : ["tableColumnBefore", "tableColumnAfter", "tableToggleHeading", "tableDeleteColumn"];
    t === "column" && r.push("tablePin:auto", "tablePin:on", "tablePin:off"), this.openMenu(o, t === "row" ? "Row actions" : "Column actions", r, t);
  }
  openCell(t) {
    if (this.axis = "cell", typeof this.getPos() != "number") return;
    const a = ch(this.view.state, this.cellPos);
    a && (this.view.dispatch(this.view.state.tr.setSelection(a)), this.openMenu(this.cellHandle, "Cell actions", ["tableMerge", "tableMerge:right", "tableMerge:below", "tableSplit"], null, t));
  }
  openMenu(t, n, a, o, r) {
    var d;
    this.menu.replaceChildren(), this.menu.setAttribute("aria-label", n);
    const i = zt(this.view.state);
    for (const h of a) {
      const p = qe(h), m = document.createElement("button");
      if (m.type = "button", m.textContent = p.label, "pinFirstColumn" in p) {
        if (p.pinFirstColumn === null) {
          const f = document.createElement("span");
          f.className = "context-menu-label menu-section", f.textContent = "First column for readers", this.menu.append(f);
        }
        m.setAttribute("role", "menuitemradio"), m.setAttribute("aria-label", "First column for readers: " + p.label), m.setAttribute("aria-checked", String(this.node.attrs.pinFirstColumn === p.pinFirstColumn));
      } else m.setAttribute("role", "menuitem");
      m.className = p.danger ? "danger-action" : "", m.disabled = !lt(this.editor, h, i), m.addEventListener("click", () => {
        this.menu.hidePopover(), this.view.editable && (Tt(this.editor, h, i), this.view.focus());
      }), this.menu.append(m);
    }
    this.menu.onkeydown = (h) => {
      var f;
      const p = [...this.menu.querySelectorAll("button:not(:disabled)")], m = p.indexOf(document.activeElement);
      (h.key === "ArrowDown" || h.key === "ArrowUp") && (h.preventDefault(), (f = p[(m + (h.key === "ArrowDown" ? 1 : -1) + p.length) % p.length]) == null || f.focus()), h.key === "Escape" && (this.menu.hidePopover(), t.focus());
    };
    const s = r || t.getBoundingClientRect();
    this.menu.showPopover();
    const { x: l, y: c } = un(s, this.menu.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight });
    this.menu.style.left = l + "px", this.menu.style.top = c + "px", (d = this.menu.querySelector("button:not(:disabled)")) == null || d.focus();
  }
  update(t) {
    return super.update(t) ? (cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(() => this.positionHandles()), !0) : !1;
  }
  stopEvent(t) {
    var n, a;
    return !!((a = (n = t.target).closest) != null && a.call(n, ".table-ui"));
  }
  destroy() {
    cancelAnimationFrame(this.frame), this.observer.disconnect(), this.viewport.removeEventListener("pointermove", this.onMove), this.viewport.removeEventListener("contextmenu", this.onContext), this.viewport.removeEventListener("scroll", this.onScroll), window.removeEventListener("scroll", this.onScroll, !0), window.removeEventListener("resize", this.onScroll), this.menu.matches(":popover-open") && this.menu.hidePopover();
  }
}
const Bh = $i.extend({ addAttributes() {
  var e;
  return { ...(e = this.parent) == null ? void 0 : e.call(this), pinFirstColumn: { default: null, parseHTML: (t) => {
    const n = t.dataset.pinFirstColumn;
    return n === "true" || n === "false" ? n === "true" : null;
  }, renderHTML: ({ pinFirstColumn: t }) => typeof t == "boolean" ? { "data-pin-first-column": String(t) } : {} } };
}, addNodeView() {
  return ({ node: e, view: t, HTMLAttributes: n, getPos: a, editor: o }) => new Dh(e, this.options.cellMinWidth, t, n, a, o);
} }), Sh = Xe.create({ name: "tableInteraction", addProseMirrorPlugins() {
  return [new Oe({ props: { attributes: (e) => {
    var t;
    return { class: (t = st.getState(e)) != null && t.dragging ? "is-resizing-table" : "" };
  }, decorations: (e) => {
    const t = e.selection;
    if (!(t instanceof Fe) || !t.isRowSelection()) return null;
    const n = /* @__PURE__ */ new Map();
    return t.forEachCell((a, o) => {
      const r = e.doc.resolve(o), i = r.before(r.depth);
      n.set(i, r.parent);
    }), ft.create(e.doc, [...n].map(([a, o]) => Rt.node(a, a + o.nodeSize, { class: "table-selected-row" })));
  } } })];
} });
function $t(e, t = Do) {
  if (!e || !Array.isArray(e.images) || !e.images.length || e.images.length > jn || !["grid", "slideshow"].includes(e.layout ?? "grid") || ![2, 3, 4].includes(e.columns ?? 3) || typeof (e.lightbox ?? !0) != "boolean" || e.galleryId != null && (typeof e.galleryId != "string" || !/^[a-f0-9]{32}$/.test(e.galleryId))) return null;
  const n = [];
  for (const a of e.images) {
    if (!a || !t(a.src) || typeof (a.alt ?? "") != "string" || Array.from(a.alt ?? "").length > 500 || typeof (a.caption ?? "") != "string" || Array.from(a.caption ?? "").length > 1e3) return null;
    n.push({ src: a.src, alt: a.alt ?? "", caption: a.caption ?? "" });
  }
  return { images: n, layout: e.layout ?? "grid", columns: e.columns ?? 3, lightbox: e.lightbox ?? !0, ...e.galleryId != null ? { galleryId: e.galleryId } : {} };
}
function Mh(e, t, n) {
  const a = document.createElement("figure");
  a.className = "content-gallery editor-gallery", a.contentEditable = "false";
  let o = null, r = 0, i = !1, s = null;
  function l(d, h = "", p = !1) {
    if (a.replaceChildren(), !d) {
      a.textContent = "Gallery unavailable";
      return;
    }
    a.dataset.columns = d.columns, a.dataset.galleryLayout = d.layout, d.galleryId ? a.dataset.galleryId = d.galleryId : delete a.dataset.galleryId;
    const m = document.createElement("p");
    m.className = "editor-gallery-label", m.textContent = (h ? h + " · " : "") + (d.galleryId ? "Shared gallery · " : "") + d.images.length + " images · " + (d.layout === "slideshow" ? "Slideshow" : "Grid") + (d.lightbox ? " · Lightbox" : "") + (p ? " · Saved preview" : "");
    const f = document.createElement("div");
    f.className = "gallery-items";
    for (const F of d.images.slice(0, 6)) {
      const g = document.createElement("figure");
      g.className = "gallery-item";
      const y = document.createElement("img");
      y.src = F.src, y.alt = F.alt, y.loading = "lazy", y.decoding = "async", g.append(y), f.append(g);
    }
    if (d.images.length > 6) {
      const F = document.createElement("span");
      F.className = "editor-gallery-more", F.textContent = "+" + (d.images.length - 6) + " more images", f.append(F);
    }
    a.append(m, f);
  }
  function c(d) {
    const h = $t(d.attrs, t), p = JSON.stringify(h);
    if (p === o) return;
    o = p;
    const m = ++r;
    if (s == null || s.abort(), l(h), !(h != null && h.galleryId) || typeof n != "function") return;
    s = new AbortController();
    const f = s.signal;
    Promise.resolve().then(() => i || m !== r || f.aborted ? null : n(h.galleryId, { signal: f })).then((F) => {
      if (i || m !== r || f.aborted) return;
      const g = $t({ ...F, galleryId: h.galleryId }, t);
      g ? l(g, typeof F.name == "string" ? F.name : "") : l(h, "", !0);
    }).catch(() => {
      !i && m === r && !f.aborted && l(h, "", !0);
    });
  }
  return c(e), { dom: a, update(d) {
    return d.type !== e.type ? !1 : (e = d, c(d), !0);
  }, refresh(d) {
    return i || e.attrs.galleryId !== d ? !1 : (o = null, c(e), !0);
  }, destroy() {
    i = !0, ++r, s == null || s.abort();
  } };
}
const Th = Ce.create({ name: "gallery", group: "rootBlock", atom: !0, selectable: !0, addOptions() {
  return { isImageSource: Do, resolveGallery: null };
}, addStorage() {
  return { previews: /* @__PURE__ */ new Set() };
}, addAttributes() {
  return { images: { default: [] }, layout: { default: "grid" }, columns: { default: 3 }, lightbox: { default: !0 }, galleryId: { default: void 0 } };
}, parseHTML() {
  return [{ tag: "figure.content-gallery", getAttrs: (e) => {
    const t = Array.from(e.querySelectorAll(".gallery-item")).map((n) => {
      var a, o, r, i;
      return { src: n.dataset.gallerySource || ((a = n.querySelector("a")) == null ? void 0 : a.getAttribute("href")) || ((o = n.querySelector("img")) == null ? void 0 : o.getAttribute("src")) || "", alt: ((r = n.querySelector("img")) == null ? void 0 : r.getAttribute("alt")) || "", caption: ((i = n.querySelector("figcaption")) == null ? void 0 : i.textContent) || "" };
    });
    return $t({ images: t, layout: e.dataset.galleryLayout || "grid", columns: Number(e.dataset.columns || 3), lightbox: e.dataset.galleryLightbox !== "false", galleryId: e.dataset.galleryId || null }, this.options.isImageSource) || !1;
  } }];
}, renderHTML({ node: e }) {
  const t = $t(e.attrs, this.options.isImageSource);
  return ["figure", { class: "content-gallery", "data-type": "gallery", "data-columns": (t == null ? void 0 : t.columns) || 3, "data-gallery-layout": (t == null ? void 0 : t.layout) || "grid", "data-gallery-lightbox": String((t == null ? void 0 : t.lightbox) ?? !0), ...t != null && t.galleryId ? { "data-gallery-id": t.galleryId } : {} }, ["div", { class: "gallery-items" }, ...((t == null ? void 0 : t.images) || []).map((n, a) => ["figure", { class: "gallery-item", "data-gallery-source": n.src }, ...t.lightbox ? [["a", { href: n.src, "aria-label": n.alt ? "Open " + n.alt : "Open image " + (a + 1) }, ["img", { src: n.src, alt: n.alt, loading: "lazy", decoding: "async" }]]] : [["img", { src: n.src, alt: n.alt, loading: "lazy", decoding: "async" }]], ...n.caption ? [["figcaption", n.caption]] : []])]];
}, addNodeView() {
  return ({ node: e }) => {
    const t = Mh(e, this.options.isImageSource, this.options.resolveGallery), n = this.storage.previews;
    return n.add(t.refresh), { ...t, destroy() {
      n.delete(t.refresh), t.destroy();
    } };
  };
} });
function Lh(e, t) {
  var a;
  if (typeof t != "string" || !/^[a-f0-9]{32}$/.test(t)) return 0;
  let n = 0;
  for (const o of ((a = e == null ? void 0 : e.storage.gallery) == null ? void 0 : a.previews) || []) o(t) && n++;
  return n;
}
function hs(e, t) {
  var a;
  const n = ((a = e == null ? void 0 : e.extensionManager.extensions.find((o) => o.name === "gallery")) == null ? void 0 : a.options.isImageSource) || Do;
  return $t(t, n);
}
function Rh(e, t, n = null) {
  return ({ editor: a, state: o, tr: r, dispatch: i }) => {
    const s = hs(a, e);
    if ((a == null ? void 0 : a.isEditable) === !1 || !o.schema.nodes.gallery || !s || !t || !Number.isInteger(t.from) || !Number.isInteger(t.to) || t.from < 0 || t.to < t.from || t.to > o.doc.content.size) return !1;
    if (i) {
      const l = Zr.create({ schema: o.schema, doc: r.doc, selection: r.selection }).tr;
      l.delete(t.from, t.to);
      const c = o.schema.nodes.gallery.create(s), d = o.schema.nodes.paragraph.create();
      if (!En(l, [c, d]) || n && !n({ ...l.doc.toJSON(), version: 1 })) return !1;
      for (const h of l.steps) r.step(h);
      r.setSelection(l.selection.getBookmark().resolve(r.doc)).scrollIntoView(), i(Pe(r));
    }
    return !0;
  };
}
function Ph(e, t, n = null) {
  return (a) => {
    const o = Xs(a.state.doc, e);
    return o !== null && ps(o, t, n)(a);
  };
}
function ps(e, t, n = null) {
  return ({ editor: a, state: o, tr: r, dispatch: i }) => {
    const s = Number.isInteger(e) && e >= 0 && e < o.doc.content.size ? o.doc.nodeAt(e) : null;
    if ((a == null ? void 0 : a.isEditable) === !1 || (s == null ? void 0 : s.type.name) !== "gallery") return !1;
    const l = hs(a, { ...s.attrs, ...t });
    if (!l || JSON.stringify(l) === JSON.stringify(s.attrs)) return !1;
    if (i) {
      const c = new Qr(r.doc).setNodeMarkup(e, null, l);
      if (n && !n({ ...c.doc.toJSON(), version: 1 })) return !1;
      for (const d of c.steps) r.step(d);
      i(Pe(r));
    }
    return !0;
  };
}
const Jt = new ht("documentSearch");
function Hh(e, t, n = !1, a = !1) {
  const o = [];
  let r = !1;
  if (!t || t.length > 200) return { matches: o, limited: r };
  const i = t.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&"), s = new RegExp(i, n ? "gu" : "giu");
  return e.descendants((l, c) => {
    if (r) return !1;
    if (!l.isTextblock) return;
    const d = l.textBetween(0, l.content.size, "", "￼");
    for (const h of d.matchAll(s)) {
      const p = h.index, m = p + h[0].length;
      if (!(a && (/[\p{L}\p{M}\p{N}_]$/u.test(d.slice(Math.max(0, p - 2), p)) || /^[\p{L}\p{M}\p{N}_]/u.test(d.slice(m, m + 2))))) {
        if (o.length === 5e3) {
          r = !0;
          break;
        }
        o.push({ from: c + 1 + p, to: c + 1 + m });
      }
    }
    return !1;
  }), { matches: o, limited: r };
}
const Ih = Xe.create({ name: "documentSearch", addProseMirrorPlugins() {
  return [new Oe({ key: Jt, state: { init: () => ({ query: "", caseSensitive: !1, wholeWord: !1, index: 0, matches: [], limited: !1 }), apply(e, t) {
    const n = e.getMeta(Jt) ?? t;
    return e.docChanged ? ms(e.doc, n, {}, !0) : n;
  } }, props: { decorations(e) {
    const t = Jt.getState(e);
    return ft.create(e.doc, t.matches.map((n, a) => Rt.inline(n.from, n.to, { class: "search-match" + (a === t.index ? " search-current" : "") })));
  } } })];
} });
function ms(e, t, n, a = !1) {
  const o = { ...t, ...n };
  (a || o.query !== t.query || o.caseSensitive !== t.caseSensitive || o.wholeWord !== t.wholeWord) && Object.assign(o, Hh(e, o.query, o.caseSensitive, o.wholeWord));
  const r = o.matches.length;
  return o.index = r ? (o.index % r + r) % r : 0, o;
}
function Za(e, t = !1) {
  return ({ state: n, tr: a, dispatch: o }) => {
    const r = Jt.getState(n);
    if (!r) return !1;
    const i = ms(a.doc, r, e);
    if (a.setMeta(Jt, i).setMeta("addToHistory", !1), t) {
      const s = i.matches[i.index];
      s && a.setSelection(fe.create(a.doc, s.from, s.to)).scrollIntoView();
    }
    return o && o(a), !0;
  };
}
function Nh(e, t = !1) {
  return ({ state: n, tr: a, dispatch: o }) => {
    var s;
    const r = Jt.getState(n);
    if (!(r != null && r.matches.length) || r.limited || e.length > 1e3) return !1;
    const i = t ? r.matches : [r.matches[r.index]];
    if (o) {
      for (const l of [...i].reverse()) {
        const c = ((s = n.doc.resolve(l.from).nodeAfter) == null ? void 0 : s.marks) || [];
        a.replaceWith(l.from, l.to, e ? n.schema.text(e, c) : []);
      }
      a.setSelection(fe.near(a.doc.resolve(Math.min(i[0].from + e.length, a.doc.content.size)))).scrollIntoView(), o(Pe(a));
    }
    return !0;
  };
}
const Co = "(paragraph | heading | bulletList | orderedList | taskList | blockquote | codeBlock)+", Hr = "paragraph (paragraph | bulletList | orderedList | taskList)*", zh = Xe.create({ name: "trailingNodeOnEdit", addProseMirrorPlugins() {
  return [new Oe({ filterTransaction(e) {
    return e.docChanged || e.setMeta("skipTrailingNode", !0), !0;
  } })];
} }), Wh = Ce.create({ name: "callout", group: "block", content: Co, defining: !0, isolating: !0, addAttributes() {
  return { tone: { default: "info", parseHTML: (e) => Uo.includes(e.dataset.tone) ? e.dataset.tone : "info", renderHTML: (e) => ({ "data-tone": e.tone }) } };
}, parseHTML() {
  return [{ tag: "aside[data-tone]" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["aside", Se(e, { class: "content-callout" }), 0];
} });
function Oh({ isImageSource: e, isFileSource: t, resolveGallery: n, customBlocks: a = [], mediaDetailsKinds: o = [] } = {}) {
  return [Ce.create({ name: "doc", topNode: !0, content: "(block | rootBlock | composerRoot)+" }), Ac.configure({ document: !1, heading: { levels: [1, 2, 3, 4] }, listItem: !1, link: { openOnClick: !1, autolink: !1, defaultProtocol: "https" } }), zh, Wo.extend({ content: Hr }), Li, Ti.extend({ content: Hr }).configure({ nested: !0, HTMLAttributes: { "data-type": "taskItem" }, a11y: { checkboxLabel: (r) => "Complete task: " + (r.textContent || "Untitled task") } }), zd.configure({ table: !1, tableCell: !1, tableHeader: !1 }), Bh.configure({ resizable: !0, renderWrapper: !0, cellMinWidth: 100, handleWidth: 6 }), Sh, Xi.extend({ content: Co }), Yi.extend({ content: Co }), wh.configure({ customBlocks: a }), ...$d.map((r) => ["section", "column"].includes(r.name) ? r.configure({ mediaDetailsKinds: o }) : r), Qs.configure(t ? { isFileSource: t } : {}), Ys, Th.configure({ ...e ? { isImageSource: e } : {}, resolveGallery: n }), Wh, th, nh, ah, oh, Zs.configure(e ? { isImageSource: e } : {}), Ih, lh];
}
const qh = () => ({ version: 1, type: "doc", content: [{ type: "paragraph" }] });
function jh({ document: e = qh(), isImageSource: t, isFileSource: n, resolveGallery: a, customBlocks: o = [], mediaDetailsKinds: r = [], placeholder: i = "Write something, / for blocks, : for emoji…", ...s } = {}) {
  return new $s({ ...s, content: e, extensions: [...Oh({ isImageSource: t, isFileSource: n, resolveGallery: a, customBlocks: o, mediaDetailsKinds: r }), Tl.configure({ placeholder: i })] });
}
function Gh(e) {
  return { ...e.getJSON(), version: 1 };
}
const Ir = (e) => e.caption || e.alt || "[Image]", Uh = { image: ({ node: e }) => Ir(e.attrs), gallery: ({ node: e }) => e.attrs.images.map(Ir).join(`
`), file: ({ node: e }) => e.attrs.title || e.attrs.name || "[PDF document]", video: ({ node: e }) => e.attrs.caption || e.attrs.title || "[Video]", button: ({ node: e }) => e.attrs.label, linkCard: ({ node: e }) => [e.attrs.title, e.attrs.description].join(`
`), embed: ({ node: e }) => e.attrs.url ? e.attrs.title : "", dynamicBlock: () => "", hardBreak: () => `
` };
function Kh(e) {
  var o;
  const t = [];
  return e.state.doc.descendants((r, i) => {
    r.type.name === "heading" && t.push({ title: r.textContent || "Untitled heading", level: r.attrs.level, pos: i });
  }), { words: ((o = e.getText({ textSerializers: Uh }).match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)) == null ? void 0 : o.length) ?? 0, outline: t };
}
function Vh(e, t) {
  const n = e.findIndex((a) => t < (a.top + a.bottom) / 2);
  return n < 0 ? e.length : n;
}
class Jh {
  constructor(t, n, a, o) {
    Object.assign(this, { editor: t, host: n, update: a, announce: o }), this.move = (r) => {
      r.pointerId === this.pointerId && (this.x = r.clientX, this.y = r.clientY, !(!this.started && Math.hypot(this.x - this.startX, this.y - this.startY) < 6) && (r.preventDefault(), this.started || this.begin(), this.paint()));
    }, this.up = (r) => {
      r.pointerId === this.pointerId && this.finish(!0);
    }, this.cancel = () => this.finish(!1), this.key = (r) => {
      if (r.key === "Escape") {
        r.preventDefault(), this.finish(!1);
        return;
      }
      if (this.keyboard)
        if (r.key === "ArrowUp" || r.key === "ArrowDown") {
          r.preventDefault(), this.destination = Math.max(0, Math.min(this.editor.state.doc.childCount - 1, this.destination + (r.key === "ArrowUp" ? -1 : 1))), this.boundary = this.destination > this.source ? this.destination + 1 : this.destination, this.paint();
          const i = this.rects()[this.destination];
          (i == null ? void 0 : i.top) < 100 ? window.scrollBy(0, i.top - 120) : (i == null ? void 0 : i.bottom) > window.innerHeight - 70 && window.scrollBy(0, Math.min(i.top - 120, i.bottom - window.innerHeight + 90)), this.announce("Position " + (this.destination + 1) + " of " + this.editor.state.doc.childCount + ". Press Space to drop or Escape to cancel.");
        } else (r.key === " " || r.key === "Enter") && (r.preventDefault(), r.stopPropagation(), this.finish(!0));
    }, this.transaction = ({ transaction: r }) => {
      r.docChanged && this.finish(!1);
    }, this.tick = () => {
      if (!this.started || this.keyboard) return;
      const r = this.y < 90 ? -Math.ceil((90 - this.y) / 5) : this.y > window.innerHeight - 70 ? Math.ceil((this.y - window.innerHeight + 70) / 5) : 0;
      r && (window.scrollBy(0, Math.max(-22, Math.min(22, r))), this.paint()), this.frame = requestAnimationFrame(this.tick);
    };
  }
  rects() {
    const t = [];
    return this.editor.state.doc.forEach((n, a) => t.push(this.editor.view.nodeDOM(a).getBoundingClientRect())), t;
  }
  start(t, n, a, o = !1) {
    !this.editor.isEditable || this.handle || !o && t.button !== 0 || (t.preventDefault(), this.handle = t.currentTarget, this.suppressClick = !1, this.source = this.destination = n, this.label = a, this.keyboard = o, this.pointerId = t.pointerId, this.startX = this.x = t.clientX, this.startY = this.y = t.clientY, this.boundary = n, window.addEventListener("keydown", this.key, !0), window.addEventListener("blur", this.cancel), this.editor.on("transaction", this.transaction), o ? (this.begin(), this.paint()) : (this.handle.setPointerCapture(t.pointerId), window.addEventListener("pointermove", this.move, { passive: !1 }), window.addEventListener("pointerup", this.up), window.addEventListener("pointercancel", this.cancel)));
  }
  begin() {
    this.started = !0, document.body.classList.add("is-dragging-block");
    let t = 0;
    for (let n = 0; n < this.source; n++) t += this.editor.state.doc.child(n).nodeSize;
    this.element = this.editor.view.nodeDOM(t), this.element.classList.add("block-being-dragged"), this.announce(this.label + " picked up. Use arrow keys to choose a position, Space to drop, or Escape to cancel."), this.frame = requestAnimationFrame(this.tick);
  }
  paint() {
    const t = this.rects(), n = this.host.getBoundingClientRect(), a = this.keyboard || this.x >= n.left - 60 && this.x <= n.right + 40;
    this.keyboard || (this.boundary = Vh(t, this.y));
    const o = this.boundary, r = t[o - 1], i = t[o], s = r && i ? (r.bottom + i.top) / 2 : i ? i.top - 5 : r.bottom + 5;
    this.valid = a, this.update({ source: this.source, top: s - n.top, showLine: a && o !== this.source && o !== this.source + 1, label: this.label, x: this.x, y: this.y, keyboard: this.keyboard });
  }
  finish(t) {
    var l, c;
    if (!this.handle) return;
    const { source: n, boundary: a, started: o, valid: r, handle: i, keyboard: s } = this;
    if (this.editor.off("transaction", this.transaction), window.removeEventListener("pointermove", this.move), window.removeEventListener("pointerup", this.up), window.removeEventListener("pointercancel", this.cancel), window.removeEventListener("keydown", this.key, !0), window.removeEventListener("blur", this.cancel), cancelAnimationFrame(this.frame), !s && i.hasPointerCapture(this.pointerId) && i.releasePointerCapture(this.pointerId), (l = this.element) == null || l.classList.remove("block-being-dragged"), document.body.classList.remove("is-dragging-block"), this.handle = null, this.element = null, this.started = !1, this.update(null), this.suppressClick = o && !s, o) {
      const d = t && r && this.editor.isEditable && this.editor.commands.command(rh(n, a));
      this.announce(d ? "Block moved to position " + (a > n ? a : a + 1) + "." : "Block move cancelled."), s && ((c = this.host.querySelectorAll(".block-grip")[d ? a > n ? a - 1 : a : n]) == null || c.focus());
    }
  }
  destroy() {
    this.finish(!1);
  }
}
var Xh = G('<div class="block-drop-line" aria-hidden="true"></div>'), Yh = G('<div class="block-drag-preview" aria-hidden="true"> </div>'), Qh = G('<div><button type="button" class="block-add" title="Add a block">＋</button> <button type="button" class="block-grip" title="Drag to move · Click for settings" aria-haspopup="menu">⠿</button></div>'), qn = G('<button type="button" role="menuitem"> </button>'), Zh = G('<button type="button" role="menuitem">‹ Back</button> <span class="context-menu-label menu-section">Turn into</span> <!>', 1), $h = G('<button type="button" role="menuitem">Turn into<span aria-hidden="true">›</span></button>'), ep = G('<button type="button" role="menuitem">Save as pattern<span aria-hidden="true">▣</span></button>'), tp = G('<button type="button" role="menuitem"> <span aria-hidden="true"> </span></button>'), np = G('<span class="context-menu-label menu-section">Callout style</span> <!>', 1), ap = G('<span class="context-menu-label"> </span> <!> <!> <!> <!> <!> <!>', 1), op = G('<span class="block-announcement">Drag to move. Click for settings. Press Space to pick up, use arrow keys, then Space to drop. Escape cancels.</span> <span class="block-announcement" role="status" aria-live="polite"> </span> <!> <!> <!> <div class="block-context-menu" popover="auto" role="menu" aria-label="Block settings" tabindex="-1"><!></div>', 1);
function rp(e, t) {
  const n = Sn();
  ct(t, !0);
  let a = ke(t, "onmedia", 3, null), o = ke(t, "onpattern", 3, null);
  const r = n + "-block-drag-help";
  let i = q([]), s = q(-1), l = q(-1), c = q(!1), d = q(0), h = q(0), p = q(!1), m = q([]), f = q(null), F = q(""), g, y, b;
  const P = { section: "Section", columns: "Columns", button: "Button", linkCard: "Link card", embed: "Embed", image: "Image", file: "File", video: "Video", paragraph: "Text", heading: "Heading", table: "Table", callout: "Callout", bulletList: "Bullet list", orderedList: "Numbered list", taskList: "Checklist", blockquote: "Quote", codeBlock: "Code", horizontalRule: "Divider" }, _ = ["blockAfter", "blockDuplicate", "blockRemove"], x = le(() => u(i).find((N) => N.index === u(l)));
  function U(N) {
    let K = 0;
    for (let pe = 0; pe < N; pe++) K += t.editor.state.doc.child(pe).nodeSize;
    return zt({ ...t.editor.state, selection: hn.create(t.editor.state.doc, K) });
  }
  function j(N, K) {
    t.locked || (Tt(t.editor, "blockAfter", U(K.index)), t.onblocks(N));
  }
  async function D(N, K) {
    var pe;
    if (!(g != null && g.started)) {
      if (g != null && g.suppressClick) {
        g.suppressClick = !1;
        return;
      }
      w(l, K.index, !0), w(p, !1), w(m, ns.filter(([ye]) => lt(t.editor, "convert:" + ye, U(u(l))))), b = N.currentTarget.getBoundingClientRect(), await Qn(), y.showPopover(), ((ye) => {
        w(d, ye.x, !0), w(h, ye.y, !0);
      })(un(b, y.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight })), (pe = y.querySelector('[role="menuitem"]:not(:disabled)')) == null || pe.focus();
    }
  }
  async function C() {
    var N;
    w(p, !0), await Qn(), ((K) => {
      w(d, K.x, !0), w(h, K.y, !0);
    })(un(b, y.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight })), (N = y.querySelector('[role="menuitem"]')) == null || N.focus();
  }
  function R(N) {
    y.hidePopover(), t.locked || Tt(t.editor, "convert:" + N, U(u(l)));
  }
  function E(N, K) {
    N.key === " " && !(g != null && g.started) && !t.locked && (g == null || g.start(N, K.index, K.label, !0));
  }
  function ee(N) {
    y.hidePopover(), t.locked || Tt(t.editor, N, U(u(l)));
  }
  function I(N) {
    y.hidePopover(), !t.locked && u(x) && Tt(t.editor, "callout:" + N, U(u(l)));
  }
  function re(N) {
    var ye;
    const K = [...y.querySelectorAll('[role="menuitem"]:not(:disabled)')], pe = K.indexOf(window.document.activeElement);
    (N.key === "ArrowDown" || N.key === "ArrowUp") && (N.preventDefault(), (ye = K[(pe + (N.key === "ArrowDown" ? 1 : -1) + K.length) % K.length]) == null || ye.focus());
  }
  en(() => {
    const N = t.editor.view.dom.closest(".tiptap-host");
    g = new Jh(t.editor, N, (L) => {
      w(f, L);
    }, (L) => {
      w(F, L, !0);
    });
    let K;
    function pe() {
      const L = N.getBoundingClientRect(), W = [];
      t.editor.state.doc.forEach((v, H, V) => {
        const ie = t.editor.view.nodeDOM(H);
        if (!(ie instanceof HTMLElement)) return;
        const Ee = ie.getBoundingClientRect();
        W.push({ index: V, pos: H, type: v.type.name, label: v.type.name === "dynamicBlock" ? gh(t.editor, v) : P[v.type.name] || "Block", top: Ee.top - L.top + (v.type.name === "table" ? -24 : 1) });
      }), w(i, W);
    }
    const ye = () => {
      cancelAnimationFrame(K), K = requestAnimationFrame(pe);
    }, He = (L) => {
      var V;
      if (u(f) || u(c) || L.target.closest(".block-gutter")) return;
      const W = N.getBoundingClientRect(), v = L.clientY - W.top;
      let H = -1;
      for (let ie = 0; ie < u(i).length; ie++) {
        const Ee = ((V = u(i)[ie + 1]) == null ? void 0 : V.top) ?? N.offsetHeight;
        if (v >= u(i)[ie].top - 5 && v < Ee) {
          H = u(i)[ie].index;
          break;
        }
      }
      w(s, H, !0);
    }, Ie = () => {
      u(c) || w(s, -1);
    }, Me = (L) => {
      u(c) && !y.contains(L.target) && y.hidePopover();
    }, _e = new ResizeObserver(ye);
    return _e.observe(t.editor.view.dom), t.editor.on("transaction", ye), N.addEventListener("pointermove", He), N.addEventListener("pointerleave", Ie), window.addEventListener("resize", ye), window.addEventListener("scroll", Me, !0), ye(), () => {
      g.destroy(), _e.disconnect(), cancelAnimationFrame(K), t.editor.off("transaction", ye), N.removeEventListener("pointermove", He), N.removeEventListener("pointerleave", Ie), window.removeEventListener("resize", ye), window.removeEventListener("scroll", Me, !0);
    };
  });
  var ue = op(), de = Ye(ue), he = k(de, 2), ne = X(he, !0), ve = k(he, 2);
  {
    var $e = (N) => {
      var K = Xh();
      let pe;
      Y(() => pe = mt(K, "", pe, { top: `${u(f).top ?? ""}px` })), z(N, K);
    };
    ge(ve, (N) => {
      var K;
      (K = u(f)) != null && K.showLine && N($e);
    });
  }
  var tt = k(ve, 2);
  {
    var nt = (N) => {
      var K = Yh();
      let pe;
      var ye = X(K);
      Y((He) => {
        pe = mt(K, "", pe, { left: He, top: `${u(f).y + 16}px` }), J(ye, `⠿ ${u(f).label ?? ""}`);
      }, [() => `${Math.min(u(f).x + 16, window.innerWidth - 160)}px`]), z(N, K);
    };
    ge(tt, (N) => {
      u(f) && !u(f).keyboard && N(nt);
    });
  }
  var pt = k(tt, 2);
  Ve(pt, 17, () => u(i), (N) => N.index, (N, K) => {
    var pe = Qh();
    let ye, He;
    var Ie = M(pe), Me = k(Ie, 2);
    Y(() => {
      var _e;
      ye = Wt(pe, 1, "block-gutter", null, ye, { revealed: u(s) === u(K).index || u(c) && u(l) === u(K).index || ((_e = u(f)) == null ? void 0 : _e.source) === u(K).index }), He = mt(pe, "", He, { top: `${u(K).top ?? ""}px` }), Ie.disabled = t.locked, Q(Ie, "aria-label", "Add block after " + u(K).label + " " + (u(K).index + 1)), Me.disabled = t.locked, Q(Me, "aria-label", "Settings for " + u(K).label + " " + (u(K).index + 1)), Q(Me, "aria-describedby", r), Q(Me, "aria-expanded", u(c) && u(l) === u(K).index);
    }), S("pointerdown", Ie, (_e) => _e.preventDefault()), S("click", Ie, (_e) => j(_e, u(K))), S("keydown", Me, (_e) => E(_e, u(K))), S("pointerdown", Me, (_e) => {
      u(c) && y.hidePopover(), t.locked || g == null || g.start(_e, u(K).index, u(K).label);
    }), S("click", Me, (_e) => D(_e, u(K))), z(N, pe);
  });
  var xe = k(pt, 2);
  let Ge;
  var at = M(xe);
  {
    var ot = (N) => {
      var K = Zh(), pe = Ye(K), ye = k(pe, 4);
      Ve(ye, 17, () => u(m), ut, (He, Ie) => {
        var Me = le(() => xo(u(Ie), 1));
        let _e = () => u(Me)[0];
        var L = qn(), W = X(L, !0);
        Y((v) => {
          L.disabled = t.locked, J(W, v);
        }, [() => qe("convert:" + _e()).label]), S("click", L, () => R(_e())), z(He, L);
      }), S("click", pe, () => {
        w(p, !1);
      }), z(N, K);
    }, Et = (N) => {
      var K = ap(), pe = Ye(K), ye = X(pe), He = k(pe, 2);
      {
        var Ie = (te) => {
          var ae = qn(), Ae = X(ae, !0);
          Y((be) => {
            ae.disabled = t.locked, J(Ae, be);
          }, [() => qe("imageDetails").label]), S("click", ae, () => {
            var be;
            y.hidePopover(), (be = t.onimage) == null || be.call(t, u(l));
          }), z(te, ae);
        };
        ge(He, (te) => {
          var ae;
          ((ae = u(x)) == null ? void 0 : ae.type) === "image" && t.onimage && te(Ie);
        });
      }
      var Me = k(He, 2);
      {
        var _e = (te) => {
          var ae = qn(), Ae = X(ae, !0);
          Y((be) => {
            ae.disabled = t.locked, J(Ae, be);
          }, [() => qe(u(x).type + "Details").label]), S("click", ae, () => {
            y.hidePopover(), a()(u(x).type, u(l));
          }), z(te, ae);
        }, L = le(() => {
          var te;
          return ["file", "video", "gallery"].includes((te = u(x)) == null ? void 0 : te.type) && a();
        });
        ge(Me, (te) => {
          u(L) && te(_e);
        });
      }
      var W = k(Me, 2);
      {
        var v = (te) => {
          var ae = $h();
          S("click", ae, C), z(te, ae);
        };
        ge(W, (te) => {
          u(m).length && te(v);
        });
      }
      var H = k(W, 2);
      {
        var V = (te) => {
          var ae = ep();
          Y(() => ae.disabled = t.locked), S("click", ae, () => {
            y.hidePopover(), o()(u(l));
          }), z(te, ae);
        };
        ge(H, (te) => {
          o() && te(V);
        });
      }
      var ie = k(H, 2);
      Ve(ie, 17, () => _, ut, (te, ae) => {
        const Ae = le(() => qe(u(ae)));
        var be = tp();
        let Ne;
        var ze = M(be), yt = k(ze), Be = X(yt, !0);
        Y(() => {
          be.disabled = t.locked, Ne = Wt(be, 1, "", null, Ne, { "danger-action": u(Ae).danger }), J(ze, u(Ae).label), J(Be, u(Ae).glyph);
        }), S("click", be, () => ee(u(ae))), z(te, be);
      });
      var Ee = k(ie, 2);
      {
        var Ue = (te) => {
          var ae = np(), Ae = k(Ye(ae), 2);
          Ve(Ae, 17, () => Uo, ut, (be, Ne) => {
            var ze = qn(), yt = X(ze, !0);
            Y((Be) => {
              ze.disabled = t.locked, J(yt, Be);
            }, [() => qe("callout:" + u(Ne)).label]), S("click", ze, () => I(u(Ne))), z(be, ze);
          }), z(te, ae);
        };
        ge(Ee, (te) => {
          var ae;
          ((ae = u(x)) == null ? void 0 : ae.type) === "callout" && te(Ue);
        });
      }
      Y(() => {
        var te;
        return J(ye, `${(((te = u(x)) == null ? void 0 : te.label) || "Block") ?? ""} · Drag ⠿ to move`);
      }), z(N, K);
    };
    ge(at, (N) => {
      u(p) ? N(ot) : N(Et, -1);
    });
  }
  Qe(xe, (N) => y = N, () => y), Y(() => {
    Q(de, "id", r), J(ne, u(F)), Ge = mt(xe, "", Ge, { left: `${u(d) ?? ""}px`, top: `${u(h) ?? ""}px` });
  }), S("keydown", xe, re), Ke("toggle", xe, (N) => {
    w(c, N.newState === "open");
  }), z(e, ue), dt();
}
gt(["pointerdown", "click", "keydown"]);
function Xo(e, t, n = 1) {
  var i, s;
  const a = [...t.querySelectorAll("button:not(:disabled)")], o = a.indexOf(document.activeElement), r = { ArrowDown: n, ArrowUp: -n, ArrowRight: 1, ArrowLeft: -1 }[e.key];
  r !== void 0 ? (e.preventDefault(), (i = a[(o + r + a.length) % a.length]) == null || i.focus()) : (e.key === "Home" || e.key === "End") && (e.preventDefault(), (s = a[e.key === "Home" ? 0 : a.length - 1]) == null || s.focus());
}
const Nr = (e, t = Vt) => {
  var n = ip();
  Y(() => Wt(n, 1, `alignment-icon align-${t() ?? ""}`)), z(e, n);
};
var ip = G('<span aria-hidden="true"><i></i><i></i><i></i><i></i></span>'), sp = G('<button type="button" role="menuitemradio"> <!></button>'), lp = G('<button type="button" class="alignment-menu-trigger" title="Text alignment" aria-haspopup="menu"><!><span class="menu-caret" aria-hidden="true">▾</span></button> <div class="block-context-menu alignment-menu" popover="auto" role="menu" aria-label="Text alignment" tabindex="-1"></div>', 1);
function up(e, t) {
  ct(t, !0);
  let n, a = q(!1), o = q(0), r = q(0);
  const i = ["left", "center", "right", "justify"], s = (g) => {
    var y;
    return !!((y = t.editor) != null && y.isActive({ textAlign: g === "left" ? null : g }));
  }, l = le(() => (t.transaction, i.find((g) => g !== "left" && s(g)) || "left"));
  function c(g) {
    var b;
    const y = g.currentTarget.getBoundingClientRect();
    n.showPopover(), ((P) => {
      w(o, P.x, !0), w(r, P.y, !0);
    })(un(y, n.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight })), (b = n.querySelector('button[aria-checked="true"], button:not(:disabled)')) == null || b.focus();
  }
  function d(g) {
    n.hidePopover(), t.onaction(g);
  }
  var h = lp(), p = Ye(h), m = M(p);
  Nr(m, () => u(l));
  var f = k(p, 2);
  let F;
  Ve(f, 21, () => i, ut, (g, y) => {
    const b = le(() => qe("align:" + u(y)));
    var P = sp(), _ = M(P), x = k(_);
    Nr(x, () => u(y)), Y((U) => {
      Q(P, "aria-checked", u(l) === u(y)), P.disabled = U, J(_, u(b).label);
    }, [() => t.locked || t.transaction >= 0 && !lt(t.editor, u(b).id)]), S("click", P, () => d(u(b).id)), z(g, P);
  }), Qe(f, (g) => n = g, () => n), Y((g) => {
    Q(p, "aria-label", `Text alignment: ${g ?? ""}`), Q(p, "aria-expanded", u(a)), p.disabled = t.locked || !t.editor, F = mt(f, "", F, { left: `${u(o) ?? ""}px`, top: `${u(r) ?? ""}px` });
  }, [() => qe("align:" + u(l)).label]), S("pointerdown", p, (g) => g.preventDefault()), S("click", p, c), S("keydown", f, (g) => Xo(g, n)), Ke("toggle", f, (g) => {
    w(a, g.newState === "open");
  }), z(e, h), dt();
}
gt(["pointerdown", "click", "keydown"]);
var cp = G('<button type="button"><span></span></button>'), dp = G('<button type="button" class="color-menu-trigger" aria-haspopup="dialog"><span> </span></button> <div class="color-palette" popover="auto" role="dialog" tabindex="-1"><span class="context-menu-label"> </span> <div class="palette-grid"></div> <button type="button" class="palette-reset"> </button></div>', 1);
function zr(e, t) {
  ct(t, !0);
  let n = ke(t, "highlight", 3, !1), a, o = q(!1), r = q(0), i = q(0);
  const s = le(() => n() ? "highlight" : "textColor"), l = le(() => n() ? "Highlight" : "Text color"), c = le(() => n() ? Vo : Ko), d = le(() => {
    var E;
    return t.transaction >= 0 ? (E = t.editor) == null ? void 0 : E.getAttributes(u(s)).tone : null;
  }), h = le(() => {
    var E;
    return ((E = u(c).find(([ee]) => ee === u(d))) == null ? void 0 : E[2]) || (n() ? "#fff2ad" : "#53664e");
  });
  function p(E) {
    var I;
    const ee = E.currentTarget.getBoundingClientRect();
    a.showPopover(), ((re) => {
      w(r, re.x, !0), w(i, re.y, !0);
    })(un(ee, a.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight })), (I = a.querySelector("button")) == null || I.focus();
  }
  function m(E) {
    a.hidePopover(), t.locked || t.onaction(E ? u(s) + ":" + E : n() ? "removeHighlight" : "defaultTextColor");
  }
  var f = dp(), F = Ye(f), g = M(F);
  let y, b;
  var P = X(g, !0), _ = k(F, 2);
  let x;
  var U = M(_), j = X(U, !0), D = k(U, 2);
  Ve(D, 21, () => u(c), ut, (E, ee) => {
    var I = le(() => xo(u(ee), 3));
    let re = () => u(I)[0], ue = () => u(I)[1], de = () => u(I)[2];
    var he = cp(), ne = M(he);
    let ve;
    Y(($e) => {
      Q(he, "aria-label", $e), Q(he, "title", ue()), Q(he, "aria-pressed", u(d) === re()), he.disabled = t.locked, ve = mt(ne, "", ve, { background: de() });
    }, [() => qe(u(s) + ":" + re()).label]), S("click", he, () => m(re())), z(E, he);
  });
  var C = k(D, 2), R = X(C, !0);
  Qe(_, (E) => a = E, () => a), Y(() => {
    Q(F, "aria-label", u(l)), Q(F, "title", u(l)), F.disabled = t.locked, Q(F, "aria-expanded", u(o)), y = Wt(g, 1, "", null, y, { "highlight-swatch": n() }), b = mt(g, "", b, { "--swatch": u(h) }), J(P, n() ? "▰" : "A"), Q(_, "aria-label", u(l) + " palette"), x = mt(_, "", x, { left: `${u(r) ?? ""}px`, top: `${u(i) ?? ""}px` }), J(j, u(l)), C.disabled = t.locked, J(R, n() ? "Remove highlight" : "Default text color");
  }), S("pointerdown", F, (E) => E.preventDefault()), S("click", F, p), S("keydown", _, (E) => Xo(E, a, 4)), Ke("toggle", _, (E) => {
    w(o, E.newState === "open");
  }), S("click", C, () => m(null)), z(e, f), dt();
}
gt(["pointerdown", "click", "keydown"]);
var hp = G('<button type="button" role="menuitem"> <span> </span></button>'), pp = G('<span class="context-menu-label"> </span> <!>', 1), mp = G('<button type="button" aria-label="More text formatting" title="More text formatting" aria-haspopup="menu">···</button> <div class="block-context-menu text-options-menu" popover="auto" role="menu" aria-label="Text options" tabindex="-1"></div>', 1);
function fp(e, t) {
  ct(t, !0);
  let n, a = q(!1), o = q(0), r = q(0);
  const i = [["Text formatting", ["strike", "code", "superscript", "subscript", "unlink", "clearFormatting"]], ["Change case", ["upperCase", "lowerCase", "titleCase"]]];
  function s(m) {
    var F;
    const f = m.currentTarget.getBoundingClientRect();
    n.showPopover(), ((g) => {
      w(o, g.x, !0), w(r, g.y, !0);
    })(un(f, n.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight })), (F = n.querySelector("button:not(:disabled)")) == null || F.focus();
  }
  function l(m) {
    n.hidePopover(), t.onaction(m);
  }
  var c = mp(), d = Ye(c), h = k(d, 2);
  let p;
  Ve(h, 21, () => i, ut, (m, f) => {
    var F = le(() => xo(u(f), 2));
    let g = () => u(F)[0], y = () => u(F)[1];
    var b = pp(), P = Ye(b), _ = X(P, !0), x = k(P, 2);
    Ve(x, 17, y, ut, (U, j) => {
      const D = le(() => qe(u(j)));
      var C = hp(), R = M(C), E = k(R), ee = X(E, !0);
      Y((I) => {
        C.disabled = I, J(R, u(D).label), J(ee, u(D).glyph);
      }, [() => t.locked || t.transaction >= 0 && !lt(t.editor, u(j))]), S("click", C, () => l(u(j))), z(U, C);
    }), Y(() => J(_, g())), z(m, b);
  }), Qe(h, (m) => n = m, () => n), Y(() => {
    Q(d, "aria-expanded", u(a)), d.disabled = t.locked || !t.editor, p = mt(h, "", p, { left: `${u(o) ?? ""}px`, top: `${u(r) ?? ""}px` });
  }), S("pointerdown", d, (m) => m.preventDefault()), S("click", d, s), S("keydown", h, (m) => Xo(m, n)), Ke("toggle", h, (m) => {
    w(a, m.newState === "open");
  }), z(e, c), dt();
}
gt(["pointerdown", "click", "keydown"]);
var gp = G('<button type="button"> </button>'), Fp = G('<div class="toolbar-group shared-formatting"><!> <!> <!> <!></div>');
function fs(e, t) {
  ct(t, !0);
  const n = ["bold", "italic", "underline", "link"];
  var a = Fp(), o = M(a);
  Ve(o, 17, () => n, ut, (l, c) => {
    const d = le(() => qe(u(c)));
    var h = gp();
    let p;
    var m = X(h, !0);
    Y((f, F) => {
      Q(h, "aria-label", u(d).label), Q(h, "title", u(d).label), Q(h, "aria-pressed", f), h.disabled = F, p = Wt(h, 1, "", null, p, { "format-bold": u(c) === "bold", "format-italic": u(c) === "italic", "format-underline": u(c) === "underline" }), J(m, u(d).glyph);
    }, [() => {
      var f;
      return u(c) !== "link" ? t.transaction >= 0 && !!((f = t.editor) != null && f.isActive(u(c))) : void 0;
    }, () => t.locked || !t.editor || t.transaction >= 0 && !lt(t.editor, u(c))]), S("pointerdown", h, (f) => f.preventDefault()), S("click", h, () => t.onaction(u(c))), z(l, h);
  });
  var r = k(o, 2);
  zr(r, { get editor() {
    return t.editor;
  }, get transaction() {
    return t.transaction;
  }, get locked() {
    return t.locked;
  }, get onaction() {
    return t.onaction;
  } });
  var i = k(r, 2);
  zr(i, { get editor() {
    return t.editor;
  }, get transaction() {
    return t.transaction;
  }, get locked() {
    return t.locked;
  }, get onaction() {
    return t.onaction;
  }, highlight: !0 });
  var s = k(i, 2);
  fp(s, { get editor() {
    return t.editor;
  }, get transaction() {
    return t.transaction;
  }, get locked() {
    return t.locked;
  }, get onaction() {
    return t.onaction;
  } }), z(e, a), dt();
}
gt(["pointerdown", "click"]);
var Wr = G('<button type="button"> </button>'), bp = G("<option> </option>"), yp = G('<div class="writing-toolbar rich-writing-toolbar" role="toolbar" aria-label="Editor toolbar"><div class="toolbar-main-row"><div class="toolbar-group toolbar-history toolbar-wide" role="group" aria-label="History"></div> <span class="toolbar-rule"></span> <select class="text-style-select" aria-label="Text style"></select> <span class="toolbar-rule"></span> <!> <span class="toolbar-rule"></span> <div class="toolbar-group toolbar-wide" role="group" aria-label="Lists and alignment"><!> <!></div> <span class="toolbar-rule"></span> <div class="toolbar-group toolbar-insert" role="group" aria-label="Insert"><button type="button" class="toolbar-wide" aria-label="Image" title="Insert an image"> </button> <button type="button" class="toolbar-insert-button" aria-label="Insert block" title="Insert a table, gallery, video, quote, plugin block and more"><span aria-hidden="true">+</span> Insert</button></div> <span class="toolbar-spacer"></span> <div class="toolbar-group toolbar-wide" role="group" aria-label="Writing tools"><button type="button" aria-label="Special characters" title="Special characters and emoji">Ω</button> <button type="button" aria-label="Find and replace" title="Find and replace">⌕</button> <!></div> <div class="toolbar-compact-actions"><button type="button" aria-label="More editor tools" title="More editor tools">⋯</button></div></div></div>');
function wp(e, t) {
  ct(t, !0);
  let n = ke(t, "imageEnabled", 3, !0);
  const a = le(() => {
    var D;
    return t.transaction, (D = t.editor) != null && D.isActive("heading") ? "heading" + t.editor.getAttributes("heading").level : "paragraph";
  }), o = ["bulletList", "orderedList", "taskList"];
  var r = yp(), i = M(r), s = M(i);
  Ve(s, 20, () => ["undo", "redo"], ut, (D, C) => {
    const R = le(() => qe(C));
    var E = Wr(), ee = X(E, !0);
    Y((I) => {
      Q(E, "aria-label", u(R).label), Q(E, "title", u(R).label), E.disabled = I, J(ee, u(R).glyph);
    }, [() => t.locked || !t.editor || t.transaction >= 0 && !lt(t.editor, C)]), S("pointerdown", E, (I) => I.preventDefault()), S("click", E, () => t.onaction(C)), z(D, E);
  });
  var l = k(s, 4);
  Ve(l, 20, () => ["paragraph", "heading1", "heading2", "heading3", "heading4"], ut, (D, C) => {
    var R = bp(), E = X(R, !0), ee = {};
    Y((I, re) => {
      R.disabled = I, J(E, re), ee !== (ee = C) && (R.value = (R.__value = ee) ?? "");
    }, [() => t.transaction >= 0 && (!t.editor || !lt(t.editor, C)), () => qe(C).label]), z(D, R);
  });
  var c;
  $a(l);
  var d = k(l, 4);
  fs(d, { get editor() {
    return t.editor;
  }, get transaction() {
    return t.transaction;
  }, get locked() {
    return t.locked;
  }, get onaction() {
    return t.onaction;
  } });
  var h = k(d, 4), p = M(h);
  Ve(p, 17, () => o, ut, (D, C) => {
    const R = le(() => qe(u(C)));
    var E = Wr(), ee = X(E, !0);
    Y((I, re) => {
      Q(E, "aria-label", u(R).label), Q(E, "title", u(R).label), Q(E, "aria-pressed", I), E.disabled = re, J(ee, u(R).glyph);
    }, [() => {
      var I;
      return t.transaction >= 0 && !!((I = t.editor) != null && I.isActive(u(C)));
    }, () => t.locked || !t.editor || t.transaction >= 0 && !lt(t.editor, u(C))]), S("pointerdown", E, (I) => I.preventDefault()), S("click", E, () => t.onaction(u(C))), z(D, E);
  });
  var m = k(p, 2);
  up(m, { get editor() {
    return t.editor;
  }, get transaction() {
    return t.transaction;
  }, get locked() {
    return t.locked;
  }, get onaction() {
    return t.onaction;
  } });
  var f = k(h, 4), F = M(f), g = X(F, !0), y = k(F, 2), b = k(f, 4), P = M(b), _ = k(P, 2), x = k(_, 2);
  Gn(x, () => t.children ?? Vt);
  var U = k(b, 2), j = X(U);
  Y((D, C) => {
    l.disabled = t.locked || !t.editor, c !== (c = u(a)) && (l.value = (l.__value = c) ?? "", eo(l, c)), F.disabled = D, J(g, C), y.disabled = t.locked || !t.editor, P.disabled = t.locked || !t.editor, Q(_, "aria-pressed", t.findOpen), _.disabled = t.locked || !t.editor, j.disabled = t.locked || !t.editor;
  }, [() => t.locked || !t.editor || !n() || t.transaction >= 0 && !lt(t.editor, "image"), () => qe("image").glyph]), S("change", l, (D) => t.onaction(D.currentTarget.value)), S("pointerdown", F, (D) => D.preventDefault()), S("click", F, () => t.onaction("image")), S("pointerdown", y, (D) => D.preventDefault()), S("click", y, function(...D) {
    var C;
    (C = t.oninsert) == null || C.apply(this, D);
  }), S("pointerdown", P, (D) => D.preventDefault()), S("click", P, function(...D) {
    var C;
    (C = t.onsymbols) == null || C.apply(this, D);
  }), S("click", _, () => t.onaction("find")), S("pointerdown", j, (D) => D.preventDefault()), S("click", j, function(...D) {
    var C;
    (C = t.ontools) == null || C.apply(this, D);
  }), z(e, r), dt();
}
gt(["pointerdown", "click", "change"]);
var kp = G('<label class="sr-only"> </label> <input type="search" autocomplete="off"/> <span class="sr-only" role="status"> </span>', 1), vp = G("<strong>Block types <span> </span></strong>"), _p = G('<span class="action-picker-group"> </span>'), Ep = G('<!> <button type="button" role="menuitem"><span class="action-glyph"> </span><span><strong> </strong><small> </small></span></button>', 1), Cp = G('<p class="microcopy">No matches. Try a different search.</p>'), Ap = G('<div class="action-picker" role="dialog" tabindex="-1"><div class="action-picker-heading"><!></div> <div class="action-picker-list" role="menu"></div> <div class="action-picker-footer">↑ ↓ to choose · Enter to apply · Esc to close</div></div>');
function xp(e, t) {
  const n = Sn();
  ct(t, !0);
  let a = ke(t, "imageEnabled", 3, !0), o = ke(t, "mediaEnabled", 3, !1), r = ke(t, "patternsEnabled", 3, !1);
  const i = n + "-action-query", s = n + "-action-options";
  let l = q(null), c = q(""), d;
  const h = le(() => t.picker.surface === "symbols" ? "Special characters" : t.picker.surface === "toolbar" ? "Editor tools" : "Block types"), p = le(() => "Search " + (t.picker.surface === "symbols" ? "symbols and emoji" : u(h).toLowerCase())), m = le(() => {
    const C = ds(t.picker.surface || "slash", t.picker.query, t.editor).filter((E) => (t.picker.surface !== "toolbar" || E.group !== "Blocks") && (a() || !["image", "imageDetails"].includes(E.external)) && (o() || !["file", "fileDetails", "video", "videoDetails", "gallery", "galleryDetails"].includes(E.external)) && (r() || E.external !== "patterns"));
    if (t.picker.surface !== "toolbar") return C;
    const R = { History: 0, Editor: 1 };
    return C.sort((E, ee) => (R[E.group] ?? 2) - (R[ee.group] ?? 2));
  }), f = le(() => (t.transaction, u(m).map((C) => ({ action: C, enabled: !t.locked && lt(t.editor, C.id, t.picker.context), reason: xh(t.editor, C.id, t.picker.context) })))), F = le(() => {
    var C;
    return (C = u(f)[t.index]) != null && C.enabled ? t.index : u(f).findIndex((R) => R.enabled);
  });
  function g(C, R) {
    var E;
    if (u(F) !== -1)
      for (let ee = 1; ee <= u(f).length; ee++) {
        const I = (u(F) + C * ee + u(f).length) % u(f).length;
        if (u(f)[I].enabled) {
          t.onindex(I), R === u(l) ? w(c, u(f)[I].action.label, !0) : d.contains(R) && ((E = d.querySelector('[data-choice-index="' + I + '"]')) == null || E.focus());
          return;
        }
      }
  }
  function y(C) {
    C.isComposing || C.keyCode === 229 || ((C.key === "ArrowDown" || C.key === "ArrowUp") && (C.preventDefault(), g(C.key === "ArrowDown" ? 1 : -1, C.target)), C.key === "Enter" && C.target === u(l) && (C.preventDefault(), u(F) !== -1 && t.onchoose(u(f)[u(F)].action.id)), C.key === "Escape" && (C.preventDefault(), C.stopPropagation(), t.onclose()));
  }
  en(() => {
    var C;
    t.picker.manual && ((C = u(l)) == null || C.focus());
  }), gn(() => {
    const C = u(F);
    t.picker.query;
    const R = requestAnimationFrame(() => {
      const E = d == null ? void 0 : d.querySelector('[data-choice-index="' + C + '"]');
      !E || !d || (E.offsetTop < d.scrollTop ? d.scrollTop = E.offsetTop : E.offsetTop + E.offsetHeight > d.scrollTop + d.clientHeight && (d.scrollTop = E.offsetTop + E.offsetHeight - d.clientHeight));
    });
    return () => cancelAnimationFrame(R);
  });
  var b = Ap();
  let P;
  var _ = M(b), x = M(_);
  {
    var U = (C) => {
      var R = kp(), E = Ye(R), ee = X(E, !0), I = k(E, 2);
      Qe(I, (de) => w(l, de), () => u(l));
      var re = k(I, 2), ue = X(re, !0);
      Y(() => {
        Q(E, "for", i), J(ee, u(p)), Q(I, "id", i), qr(I, t.picker.query), Q(I, "aria-controls", s), Q(I, "placeholder", u(p) + "…"), J(ue, u(c));
      }), S("input", I, (de) => {
        w(c, ""), t.onquery(de.currentTarget.value);
      }), z(C, R);
    }, j = (C) => {
      var R = vp(), E = k(M(R)), ee = X(E);
      Y(() => J(ee, `/${t.picker.query ?? ""}`)), z(C, R);
    };
    ge(x, (C) => {
      t.picker.manual ? C(U) : C(j, -1);
    });
  }
  var D = k(_, 2);
  Ve(D, 21, () => u(f), ut, (C, R, E) => {
    var ee = Ep(), I = Ye(ee);
    {
      var re = (Ge) => {
        var at = _p(), ot = X(at, !0);
        Y(() => J(ot, u(R).action.group)), z(Ge, at);
      };
      ge(I, (Ge) => {
        (E === 0 || u(f)[E - 1].action.group !== u(R).action.group) && Ge(re);
      });
    }
    var ue = k(I, 2);
    Q(ue, "data-choice-index", E);
    let de;
    var he = M(ue);
    let ne;
    var ve = X(he, !0), $e = k(he), tt = M($e), nt = X(tt, !0), pt = k(tt), xe = X(pt, !0);
    Y(() => {
      Q(ue, "tabindex", E === u(F) ? 0 : -1), ue.disabled = !u(R).enabled, Q(ue, "title", u(R).enabled ? u(R).action.hint : u(R).reason), de = Wt(ue, 1, "", null, de, { chosen: E === u(F), "danger-action": u(R).action.danger }), ne = mt(he, "", ne, { "--action-color": u(R).action.color || "transparent" }), J(ve, u(R).action.glyph), J(nt, u(R).action.label), J(xe, u(R).enabled ? u(R).action.hint : u(R).reason);
    }), Ke("focus", ue, () => t.onindex(E)), S("pointerdown", ue, (Ge) => Ge.preventDefault()), S("click", ue, () => t.onchoose(u(R).action.id)), z(C, ee);
  }, (C) => {
    var R = Cp();
    z(C, R);
  }), Qe(D, (C) => d = C, () => d), Y(() => {
    Q(b, "aria-label", u(h)), P = mt(b, "", P, { left: `${t.picker.x ?? ""}px`, top: `${t.picker.y ?? ""}px` }), Q(D, "id", s), Q(D, "aria-label", t.picker.surface === "slash" ? "Available blocks" : u(h));
  }), S("keydown", b, y), z(e, b), dt();
}
gt(["keydown", "input", "pointerdown", "click"]);
var Dp = G('<button type="button" role="option" tabindex="-1"><span class="emoji-picker-glyph svelte-i2382q" aria-hidden="true"> </span> <span class="svelte-i2382q"><strong class="svelte-i2382q"> </strong><small class="svelte-i2382q"> </small></span></button>'), Bp = G('<p class="emoji-picker-empty svelte-i2382q" role="status">No matching emoji. Keep typing or press Esc.</p>'), Sp = G('<div class="emoji-picker svelte-i2382q"><div class="emoji-picker-heading svelte-i2382q"><strong class="svelte-i2382q">Emoji <span class="svelte-i2382q"> </span></strong> <button type="button" aria-label="Close emoji suggestions" title="Close · Escape" class="svelte-i2382q">×</button></div> <div class="emoji-picker-list svelte-i2382q" role="listbox" aria-label="Emoji suggestions"></div> <!> <div class="emoji-picker-footer svelte-i2382q" aria-hidden="true">↑ ↓ to choose · Enter or Tab to insert · Esc to close</div></div>');
function Mp(e, t) {
  const n = Sn();
  ct(t, !0);
  let a = ke(t, "id", 3, n), o = q(null);
  gn(() => {
    t.index, t.picker.query, Qn().then(() => {
      var g;
      const F = (g = u(o)) == null ? void 0 : g.querySelector('[data-emoji-index="' + t.index + '"]');
      !F || !u(o) || (F.offsetTop < u(o).scrollTop ? u(o).scrollTop = F.offsetTop : F.offsetTop + F.offsetHeight > u(o).scrollTop + u(o).clientHeight && (u(o).scrollTop = F.offsetTop + F.offsetHeight - u(o).clientHeight));
    });
  });
  var r = Sp();
  let i;
  var s = M(r), l = M(s), c = k(M(l)), d = X(c), h = k(l, 2), p = k(s, 2);
  Ve(p, 23, () => t.options, (F) => F.id, (F, g, y) => {
    var b = Dp();
    let P;
    var _ = M(b), x = X(_, !0), U = k(_, 2), j = M(U), D = X(j, !0), C = k(j), R = X(C);
    Y(() => {
      Q(b, "id", a() + "-option-" + u(y)), Q(b, "aria-selected", u(y) === t.index), Q(b, "aria-label", u(g).name + ", :" + u(g).id + ":"), Q(b, "data-emoji-index", u(y)), P = Wt(b, 1, "svelte-i2382q", null, P, { chosen: u(y) === t.index }), J(x, u(g).emoji), J(D, u(g).name), J(R, `:${u(g).id ?? ""}:`);
    }), S("pointerdown", b, (E) => E.preventDefault()), S("pointermove", b, () => t.onindex(u(y))), S("click", b, () => t.onchoose(u(g).id)), z(F, b);
  }), Qe(p, (F) => w(o, F), () => u(o));
  var m = k(p, 2);
  {
    var f = (F) => {
      var g = Bp();
      z(F, g);
    };
    ge(m, (F) => {
      t.options.length || F(f);
    });
  }
  Y(() => {
    i = mt(r, "", i, { left: `${t.picker.x ?? ""}px`, top: `${t.picker.y ?? ""}px` }), J(d, `:${t.picker.query ?? ""}${t.picker.complete ? ":" : ""}`), Q(p, "id", a() + "-list");
  }), S("pointerdown", h, (F) => F.preventDefault()), S("click", h, function(...F) {
    var g;
    (g = t.onclose) == null || g.apply(this, F);
  }), z(e, r), dt();
}
gt(["pointerdown", "click", "pointermove"]);
/*!
* Native emoji names, aliases and keywords derived from @emoji-mart/data@1.2.1
* https://github.com/missive/emoji-mart
* Regenerate: node frontend/editor/core/generate-emoji-data.mjs
* MIT License
* 
* Copyright (c) Missive.
* 
* Permission is hereby granted, free of charge, to any person obtaining a copy
* of this software and associated documentation files (the "Software"), to deal
* in the Software without restriction, including without limitation the rights
* to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
* copies of the Software, and to permit persons to whom the Software is
* furnished to do so, subject to the following conditions:
* 
* The above copyright notice and this permission notice shall be included in all
* copies or substantial portions of the Software.
* 
* THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
* IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
* FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
* AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
* LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
* OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
* SOFTWARE.
*/
const Tp = [["100", "Hundred Points", "💯", [], ["100", "score", "perfect", "numbers", "century", "exam", "quiz", "test", "pass"]], ["1234", "Input Numbers", "🔢", [], ["1234", "blue", "square", "1", "2", "3", "4"]], ["grinning", "Grinning Face", "😀", [], ["smile", "happy", "joy", ":D", "grin"]], ["smiley", "Grinning Face with Big Eyes", "😃", [], ["smiley", "happy", "joy", "haha", ":D", ":)", "smile", "funny"]], ["smile", "Grinning Face with Smiling Eyes", "😄", [], ["smile", "happy", "joy", "funny", "haha", "laugh", "like", ":D", ":)"]], ["grin", "Beaming Face with Smiling Eyes", "😁", [], ["grin", "happy", "smile", "joy", "kawaii"]], ["laughing", "Grinning Squinting Face", "😆", ["satisfied"], ["laughing", "satisfied", "happy", "joy", "lol", "haha", "glad", "XD", "laugh"]], ["sweat_smile", "Grinning Face with Sweat", "😅", [], ["smile", "hot", "happy", "laugh", "relief"]], ["rolling_on_the_floor_laughing", "Rolling on the Floor Laughing", "🤣", [], ["face", "lol", "haha", "rofl"]], ["joy", "Face with Tears of Joy", "😂", [], ["cry", "weep", "happy", "happytears", "haha"]], ["slightly_smiling_face", "Slightly Smiling Face", "🙂", [], ["smile"]], ["upside_down_face", "Upside-Down Face", "🙃", [], ["upside", "down", "flipped", "silly", "smile"]], ["melting_face", "Melting Face", "🫠", [], ["hot", "heat"]], ["wink", "Winking Face", "😉", [], ["wink", "happy", "mischievous", "secret", ";)", "smile", "eye"]], ["blush", "Smiling Face with Smiling Eyes", "😊", [], ["blush", "smile", "happy", "flushed", "crush", "embarrassed", "shy", "joy"]], ["innocent", "Smiling Face with Halo", "😇", [], ["innocent", "angel", "heaven"]], ["smiling_face_with_3_hearts", "Smiling Face with Hearts", "🥰", [], ["3", "love", "like", "affection", "valentines", "infatuation", "crush", "adore"]], ["heart_eyes", "Smiling Face with Heart-Eyes", "😍", [], ["heart", "eyes", "love", "like", "affection", "valentines", "infatuation", "crush"]], ["star-struck", "Star-Struck", "🤩", ["grinning_face_with_star_eyes"], ["star", "struck", "grinning", "face", "with", "eyes", "smile", "starry"]], ["kissing_heart", "Face Blowing a Kiss", "😘", [], ["kissing", "heart", "love", "like", "affection", "valentines", "infatuation"]], ["kissing", "Kissing Face", "😗", [], ["love", "like", "3", "valentines", "infatuation", "kiss"]], ["relaxed", "Smiling Face", "☺️", [], ["relaxed", "blush", "massage", "happiness"]], ["kissing_closed_eyes", "Kissing Face with Closed Eyes", "😚", [], ["love", "like", "affection", "valentines", "infatuation", "kiss"]], ["kissing_smiling_eyes", "Kissing Face with Smiling Eyes", "😙", [], ["affection", "valentines", "infatuation", "kiss"]], ["smiling_face_with_tear", "Smiling Face with Tear", "🥲", [], ["sad", "cry", "pretend"]], ["yum", "Face Savoring Food", "😋", [], ["yum", "happy", "joy", "tongue", "smile", "silly", "yummy", "nom", "delicious", "savouring"]], ["stuck_out_tongue", "Face with Tongue", "😛", [], ["stuck", "out", "prank", "childish", "playful", "mischievous", "smile"]], ["stuck_out_tongue_winking_eye", "Winking Face with Tongue", "😜", [], ["stuck", "out", "eye", "prank", "childish", "playful", "mischievous", "smile", "wink"]], ["zany_face", "Zany Face", "🤪", ["grinning_face_with_one_large_and_one_small_eye"], ["grinning", "with", "one", "large", "and", "small", "eye", "goofy", "crazy"]], ["stuck_out_tongue_closed_eyes", "Squinting Face with Tongue", "😝", [], ["stuck", "out", "closed", "eyes", "prank", "playful", "mischievous", "smile"]], ["money_mouth_face", "Money-Mouth Face", "🤑", [], ["money", "mouth", "rich", "dollar"]], ["hugging_face", "Hugging Face", "🤗", [], ["smile", "hug"]], ["face_with_hand_over_mouth", "Face with Hand over Mouth", "🤭", ["smiling_face_with_smiling_eyes_and_hand_covering_mouth"], ["smiling", "eyes", "and", "covering", "whoops", "shock", "surprise"]], ["face_with_open_eyes_and_hand_over_mouth", "Face with Open Eyes and Hand over Mouth", "🫢", [], ["silence", "secret", "shock", "surprise"]], ["face_with_peeking_eye", "Face with Peeking Eye", "🫣", [], ["scared", "frightening", "embarrassing", "shy"]], ["shushing_face", "Shushing Face", "🤫", ["face_with_finger_covering_closed_lips"], ["with", "finger", "covering", "closed", "lips", "quiet", "shhh"]], ["thinking_face", "Thinking Face", "🤔", [], ["hmmm", "think", "consider"]], ["saluting_face", "Saluting Face", "🫡", [], ["respect", "salute"]], ["zipper_mouth_face", "Zipper-Mouth Face", "🤐", [], ["zipper", "mouth", "sealed", "secret"]], ["face_with_raised_eyebrow", "Face with Raised Eyebrow", "🤨", ["face_with_one_eyebrow_raised"], ["one", "distrust", "scepticism", "disapproval", "disbelief", "surprise"]], ["neutral_face", "Neutral Face", "😐", [], ["indifference", "meh", ":", ""]], ["expressionless", "Expressionless Face", "😑", [], ["indifferent", "-", "", "meh", "deadpan"]], ["no_mouth", "Face Without Mouth", "😶", [], ["no", "hellokitty"]], ["dotted_line_face", "Dotted Line Face", "🫥", [], ["invisible", "lonely", "isolation", "depression"]], ["face_in_clouds", "Face in Clouds", "😶‍🌫️", [], ["shower", "steam", "dream"]], ["smirk", "Smirking Face", "😏", [], ["smirk", "smile", "mean", "prank", "smug", "sarcasm"]], ["unamused", "Unamused Face", "😒", [], ["indifference", "bored", "straight", "serious", "sarcasm", "unimpressed", "skeptical", "dubious", "side", "eye"]], ["face_with_rolling_eyes", "Face with Rolling Eyes", "🙄", [], ["eyeroll", "frustrated"]], ["grimacing", "Grimacing Face", "😬", [], ["grimace", "teeth"]], ["face_exhaling", "Face Exhaling", "😮‍💨", [], ["relieve", "relief", "tired", "sigh"]], ["lying_face", "Lying Face", "🤥", [], ["lie", "pinocchio"]], ["shaking_face", "Shaking Face", "🫨", [], ["dizzy", "shock", "blurry", "earthquake"]], ["relieved", "Relieved Face", "😌", [], ["relaxed", "phew", "massage", "happiness"]], ["pensive", "Pensive Face", "😔", [], ["sad", "depressed", "upset"]], ["sleepy", "Sleepy Face", "😪", [], ["tired", "rest", "nap"]], ["drooling_face", "Drooling Face", "🤤", [], []], ["sleeping", "Sleeping Face", "😴", [], ["tired", "sleepy", "night", "zzz"]], ["mask", "Face with Medical Mask", "😷", [], ["sick", "ill", "disease", "covid"]], ["face_with_thermometer", "Face with Thermometer", "🤒", [], ["sick", "temperature", "cold", "fever", "covid"]], ["face_with_head_bandage", "Face with Head-Bandage", "🤕", [], ["head", "bandage", "injured", "clumsy", "hurt"]], ["nauseated_face", "Nauseated Face", "🤢", [], ["vomit", "gross", "green", "sick", "throw", "up", "ill"]], ["face_vomiting", "Face Vomiting", "🤮", ["face_with_open_mouth_vomiting"], ["with", "open", "mouth", "sick"]], ["sneezing_face", "Sneezing Face", "🤧", [], ["gesundheit", "sneeze", "sick", "allergy"]], ["hot_face", "Hot Face", "🥵", [], ["feverish", "heat", "red", "sweating"]], ["cold_face", "Cold Face", "🥶", [], ["blue", "freezing", "frozen", "frostbite", "icicles"]], ["woozy_face", "Woozy Face", "🥴", [], ["dizzy", "intoxicated", "tipsy", "wavy"]], ["dizzy_face", "Dizzy Face", "😵", [], ["spent", "unconscious", "xox"]], ["face_with_spiral_eyes", "Face with Spiral Eyes", "😵‍💫", [], ["sick", "ill", "confused", "nauseous", "nausea"]], ["exploding_head", "Exploding Head", "🤯", ["shocked_face_with_exploding_head"], ["shocked", "face", "with", "mind", "blown"]], ["face_with_cowboy_hat", "Cowboy Hat Face", "🤠", [], ["with", "cowgirl"]], ["partying_face", "Partying Face", "🥳", [], ["celebration", "woohoo"]], ["disguised_face", "Disguised Face", "🥸", [], ["pretent", "brows", "glasses", "moustache"]], ["sunglasses", "Smiling Face with Sunglasses", "😎", [], ["cool", "smile", "summer", "beach", "sunglass"]], ["nerd_face", "Nerd Face", "🤓", [], ["nerdy", "geek", "dork"]], ["face_with_monocle", "Face with Monocle", "🧐", [], ["stuffy", "wealthy"]], ["confused", "Confused Face", "😕", [], ["indifference", "huh", "weird", "hmmm", ":/"]], ["face_with_diagonal_mouth", "Face with Diagonal Mouth", "🫤", [], ["skeptic", "confuse", "frustrated", "indifferent"]], ["worried", "Worried Face", "😟", [], ["concern", "nervous", ":("]], ["slightly_frowning_face", "Slightly Frowning Face", "🙁", [], ["disappointed", "sad", "upset"]], ["white_frowning_face", "Frowning Face", "☹️", [], ["white", "sad", "upset", "frown"]], ["open_mouth", "Face with Open Mouth", "😮", [], ["surprise", "impressed", "wow", "whoa", ":O"]], ["hushed", "Hushed Face", "😯", [], ["woo", "shh"]], ["astonished", "Astonished Face", "😲", [], ["xox", "surprised", "poisoned"]], ["flushed", "Flushed Face", "😳", [], ["blush", "shy", "flattered"]], ["pleading_face", "Pleading Face", "🥺", [], ["begging", "mercy", "cry", "tears", "sad", "grievance"]], ["face_holding_back_tears", "Face Holding Back Tears", "🥹", [], ["touched", "gratitude", "cry"]], ["frowning", "Frowning Face with Open Mouth", "😦", [], ["aw", "what"]], ["anguished", "Anguished Face", "😧", [], ["stunned", "nervous"]], ["fearful", "Fearful Face", "😨", [], ["scared", "terrified", "nervous"]], ["cold_sweat", "Anxious Face with Sweat", "😰", [], ["cold", "nervous"]], ["disappointed_relieved", "Sad but Relieved Face", "😥", [], ["disappointed", "phew", "sweat", "nervous"]], ["cry", "Crying Face", "😢", [], ["cry", "tears", "sad", "depressed", "upset", ":'("]], ["sob", "Loudly Crying Face", "😭", [], ["sob", "cry", "tears", "sad", "upset", "depressed"]], ["scream", "Face Screaming in Fear", "😱", [], ["scream", "munch", "scared", "omg"]], ["confounded", "Confounded Face", "😖", [], ["confused", "sick", "unwell", "oops", ":S"]], ["persevere", "Persevering Face", "😣", [], ["persevere", "sick", "no", "upset", "oops"]], ["disappointed", "Disappointed Face", "😞", [], ["sad", "upset", "depressed", ":("]], ["sweat", "Face with Cold Sweat", "😓", [], ["downcast", "hot", "sad", "tired", "exercise"]], ["weary", "Weary Face", "😩", [], ["tired", "sleepy", "sad", "frustrated", "upset"]], ["tired_face", "Tired Face", "😫", [], ["sick", "whine", "upset", "frustrated"]], ["yawning_face", "Yawning Face", "🥱", [], ["tired", "sleepy"]], ["triumph", "Face with Look of Triumph", "😤", [], ["steam", "from", "nose", "gas", "phew", "proud", "pride"]], ["rage", "Pouting Face", "😡", [], ["rage", "angry", "mad", "hate", "despise"]], ["angry", "Angry Face", "😠", [], ["mad", "annoyed", "frustrated"]], ["face_with_symbols_on_mouth", "Face with Symbols on Mouth", "🤬", ["serious_face_with_symbols_covering_mouth"], ["serious", "covering", "swearing", "cursing", "cussing", "profanity", "expletive"]], ["smiling_imp", "Smiling Face with Horns", "😈", [], ["imp", "devil"]], ["imp", "Imp", "👿", [], ["angry", "face", "with", "horns", "devil"]], ["skull", "Skull", "💀", [], ["dead", "skeleton", "creepy", "death"]], ["skull_and_crossbones", "Skull and Crossbones", "☠️", [], ["poison", "danger", "deadly", "scary", "death", "pirate", "evil"]], ["hankey", "Pile of Poo", "💩", ["poop", "shit"], ["hankey", "poop", "shit", "shitface", "fail", "turd"]], ["clown_face", "Clown Face", "🤡", [], []], ["japanese_ogre", "Ogre", "👹", [], ["japanese", "monster", "red", "mask", "halloween", "scary", "creepy", "devil", "demon"]], ["japanese_goblin", "Goblin", "👺", [], ["japanese", "red", "evil", "mask", "monster", "scary", "creepy"]], ["ghost", "Ghost", "👻", [], ["halloween", "spooky", "scary"]], ["alien", "Alien", "👽", [], ["UFO", "paul", "weird", "outer", "space"]], ["space_invader", "Alien Monster", "👾", [], ["space", "invader", "game", "arcade", "play"]], ["robot_face", "Robot", "🤖", [], ["face", "computer", "machine", "bot"]], ["smiley_cat", "Grinning Cat", "😺", [], ["smiley", "animal", "cats", "happy", "smile"]], ["smile_cat", "Grinning Cat with Smiling Eyes", "😸", [], ["smile", "animal", "cats"]], ["joy_cat", "Cat with Tears of Joy", "😹", [], ["animal", "cats", "haha", "happy"]], ["heart_eyes_cat", "Smiling Cat with Heart-Eyes", "😻", [], ["heart", "eyes", "animal", "love", "like", "affection", "cats", "valentines"]], ["smirk_cat", "Cat with Wry Smile", "😼", [], ["smirk", "animal", "cats"]], ["kissing_cat", "Kissing Cat", "😽", [], ["animal", "cats", "kiss"]], ["scream_cat", "Weary Cat", "🙀", [], ["scream", "animal", "cats", "munch", "scared"]], ["crying_cat_face", "Crying Cat", "😿", [], ["face", "animal", "tears", "weep", "sad", "cats", "upset", "cry"]], ["pouting_cat", "Pouting Cat", "😾", [], ["animal", "cats"]], ["see_no_evil", "See-No-Evil Monkey", "🙈", [], ["see", "no", "evil", "animal", "nature", "haha"]], ["hear_no_evil", "Hear-No-Evil Monkey", "🙉", [], ["hear", "no", "evil", "animal", "nature"]], ["speak_no_evil", "Speak-No-Evil Monkey", "🙊", [], ["speak", "no", "evil", "animal", "nature", "omg"]], ["love_letter", "Love Letter", "💌", [], ["email", "like", "affection", "envelope", "valentines"]], ["cupid", "Heart with Arrow", "💘", [], ["cupid", "love", "like", "affection", "valentines"]], ["gift_heart", "Heart with Ribbon", "💝", [], ["gift", "love", "valentines"]], ["sparkling_heart", "Sparkling Heart", "💖", [], ["love", "like", "affection", "valentines"]], ["heartpulse", "Growing Heart", "💗", [], ["heartpulse", "like", "love", "affection", "valentines", "pink"]], ["heartbeat", "Beating Heart", "💓", [], ["heartbeat", "love", "like", "affection", "valentines", "pink"]], ["revolving_hearts", "Revolving Hearts", "💞", [], ["love", "like", "affection", "valentines"]], ["two_hearts", "Two Hearts", "💕", [], ["love", "like", "affection", "valentines", "heart"]], ["heart_decoration", "Heart Decoration", "💟", [], ["purple", "square", "love", "like"]], ["heavy_heart_exclamation_mark_ornament", "Heart Exclamation", "❣️", [], ["heavy", "mark", "ornament", "decoration", "love"]], ["broken_heart", "Broken Heart", "💔", [], ["sad", "sorry", "break", "heartbreak"]], ["heart_on_fire", "Heart on Fire", "❤️‍🔥", [], ["passionate", "enthusiastic"]], ["mending_heart", "Mending Heart", "❤️‍🩹", [], ["broken", "bandage", "wounded"]], ["heart", "Red Heart", "❤️", [], ["love", "like", "valentines"]], ["pink_heart", "Pink Heart", "🩷", [], ["valentines"]], ["orange_heart", "Orange Heart", "🧡", [], ["love", "like", "affection", "valentines"]], ["yellow_heart", "Yellow Heart", "💛", [], ["love", "like", "affection", "valentines"]], ["green_heart", "Green Heart", "💚", [], ["love", "like", "affection", "valentines"]], ["blue_heart", "Blue Heart", "💙", [], ["love", "like", "affection", "valentines"]], ["light_blue_heart", "Light Blue Heart", "🩵", [], ["ice", "baby"]], ["purple_heart", "Purple Heart", "💜", [], ["love", "like", "affection", "valentines"]], ["brown_heart", "Brown Heart", "🤎", [], ["coffee"]], ["black_heart", "Black Heart", "🖤", [], ["evil"]], ["grey_heart", "Grey Heart", "🩶", [], ["silver", "monochrome"]], ["white_heart", "White Heart", "🤍", [], ["pure"]], ["kiss", "Kiss Mark", "💋", [], ["face", "lips", "love", "like", "affection", "valentines"]], ["anger", "Anger Symbol", "💢", [], ["angry", "mad"]], ["boom", "Collision", "💥", ["collision"], ["boom", "bomb", "explode", "explosion", "blown"]], ["dizzy", "Dizzy", "💫", [], ["star", "sparkle", "shoot", "magic"]], ["sweat_drops", "Sweat Droplets", "💦", [], ["drops", "water", "drip", "oops"]], ["dash", "Dash Symbol", "💨", [], ["dashing", "away", "wind", "air", "fast", "shoo", "fart", "smoke", "puff"]], ["hole", "Hole", "🕳️", [], ["embarrassing"]], ["speech_balloon", "Speech Balloon", "💬", [], ["bubble", "words", "message", "talk", "chatting"]], ["eye-in-speech-bubble", "Eye in Speech Bubble", "👁️‍🗨️", [], ["in-speech-bubble", "info"]], ["left_speech_bubble", "Left Speech Bubble", "🗨️", [], ["words", "message", "talk", "chatting"]], ["right_anger_bubble", "Right Anger Bubble", "🗯️", [], ["caption", "speech", "thinking", "mad"]], ["thought_balloon", "Thought Balloon", "💭", [], ["bubble", "cloud", "speech", "thinking", "dream"]], ["zzz", "Zzz", "💤", [], ["sleepy", "tired", "dream"]], ["wave", "Waving Hand", "👋", [], ["wave", "hands", "gesture", "goodbye", "solong", "farewell", "hello", "hi", "palm"]], ["raised_back_of_hand", "Raised Back of Hand", "🤚", [], ["fingers", "backhand"]], ["raised_hand_with_fingers_splayed", "Hand with Fingers Splayed", "🖐️", [], ["raised", "palm"]], ["hand", "Raised Hand", "✋", ["raised_hand"], ["fingers", "stop", "highfive", "high", "five", "palm", "ban"]], ["spock-hand", "Vulcan Salute", "🖖", [], ["spock", "hand", "fingers", "star", "trek"]], ["rightwards_hand", "Rightwards Hand", "🫱", [], ["palm", "offer"]], ["leftwards_hand", "Leftwards Hand", "🫲", [], ["palm", "offer"]], ["palm_down_hand", "Palm Down Hand", "🫳", [], ["drop"]], ["palm_up_hand", "Palm Up Hand", "🫴", [], ["lift", "offer", "demand"]], ["leftwards_pushing_hand", "Leftwards Pushing Hand", "🫷", [], ["highfive", "high", "five", "pressing", "stop"]], ["rightwards_pushing_hand", "Rightwards Pushing Hand", "🫸", [], ["highfive", "high", "five", "pressing", "stop"]], ["ok_hand", "Ok Hand", "👌", [], ["fingers", "limbs", "perfect", "okay"]], ["pinched_fingers", "Pinched Fingers", "🤌", [], ["size", "tiny", "small"]], ["pinching_hand", "Pinching Hand", "🤏", [], ["tiny", "small", "size"]], ["v", "Victory Hand", "✌️", [], ["v", "fingers", "ohyeah", "peace", "two"]], ["crossed_fingers", "Crossed Fingers", "🤞", ["hand_with_index_and_middle_fingers_crossed"], ["hand", "with", "index", "and", "middle", "good", "lucky"]], ["hand_with_index_finger_and_thumb_crossed", "Hand with Index Finger and Thumb Crossed", "🫰", [], ["heart", "love", "money", "expensive"]], ["i_love_you_hand_sign", "Love-You Gesture", "🤟", [], ["i", "love", "you", "hand", "sign", "fingers"]], ["the_horns", "Sign of the Horns", "🤘", ["sign_of_the_horns"], ["hand", "fingers", "evil", "eye", "rock", "on"]], ["call_me_hand", "Call Me Hand", "🤙", [], ["hands", "gesture", "shaka"]], ["point_left", "Backhand Index Pointing Left", "👈", [], ["point", "direction", "fingers", "hand"]], ["point_right", "Backhand Index Pointing Right", "👉", [], ["point", "fingers", "hand", "direction"]], ["point_up_2", "Backhand Index Pointing Up", "👆", [], ["point", "2", "fingers", "hand", "direction"]], ["middle_finger", "Middle Finger", "🖕", ["reversed_hand_with_middle_finger_extended"], ["reversed", "hand", "with", "extended", "fingers", "rude", "flipping"]], ["point_down", "Backhand Index Pointing Down", "👇", [], ["point", "fingers", "hand", "direction"]], ["point_up", "Index Pointing Up", "☝️", [], ["point", "hand", "fingers", "direction"]], ["index_pointing_at_the_viewer", "Index Pointing at the Viewer", "🫵", [], ["you", "recruit"]], ["+1", "Thumbs Up", "👍", ["thumbsup", "thumbs_up"], ["+1", "thumbsup", "yes", "awesome", "good", "agree", "accept", "cool", "hand", "like"]], ["-1", "Thumbs Down", "👎", ["thumbsdown", "thumbs_down"], ["-1", "thumbsdown", "no", "dislike", "hand"]], ["fist", "Raised Fist", "✊", [], ["fingers", "hand", "grasp"]], ["facepunch", "Oncoming Fist", "👊", ["punch"], ["facepunch", "punch", "angry", "violence", "hit", "attack", "hand"]], ["left-facing_fist", "Left-Facing Fist", "🤛", [], ["left", "facing", "hand", "fistbump"]], ["right-facing_fist", "Right-Facing Fist", "🤜", [], ["right", "facing", "hand", "fistbump"]], ["clap", "Clapping Hands", "👏", [], ["clap", "praise", "applause", "congrats", "yay"]], ["raised_hands", "Raising Hands", "🙌", [], ["raised", "gesture", "hooray", "yea", "celebration"]], ["heart_hands", "Heart Hands", "🫶", [], ["love", "appreciation", "support"]], ["open_hands", "Open Hands", "👐", [], ["fingers", "butterfly"]], ["palms_up_together", "Palms Up Together", "🤲", [], ["hands", "gesture", "cupped", "prayer"]], ["handshake", "Handshake", "🤝", [], ["agreement", "shake"]], ["pray", "Folded Hands", "🙏", [], ["pray", "please", "hope", "wish", "namaste", "highfive", "high", "five", "thank", "you", "thanks", "appreciate"]], ["writing_hand", "Writing Hand", "✍️", [], ["lower", "left", "ballpoint", "pen", "stationery", "write", "compose"]], ["nail_care", "Nail Polish", "💅", [], ["care", "beauty", "manicure", "finger", "fashion"]], ["selfie", "Selfie", "🤳", [], ["camera", "phone"]], ["muscle", "Flexed Biceps", "💪", [], ["muscle", "arm", "flex", "hand", "summer", "strong"]], ["mechanical_arm", "Mechanical Arm", "🦾", [], ["accessibility"]], ["mechanical_leg", "Mechanical Leg", "🦿", [], ["accessibility"]], ["leg", "Leg", "🦵", [], ["kick", "limb"]], ["foot", "Foot", "🦶", [], ["kick", "stomp"]], ["ear", "Ear", "👂", [], ["face", "hear", "sound", "listen"]], ["ear_with_hearing_aid", "Ear with Hearing Aid", "🦻", [], ["accessibility"]], ["nose", "Nose", "👃", [], ["smell", "sniff"]], ["brain", "Brain", "🧠", [], ["smart", "intelligent"]], ["anatomical_heart", "Anatomical Heart", "🫀", [], ["health", "heartbeat"]], ["lungs", "Lungs", "🫁", [], ["breathe"]], ["tooth", "Tooth", "🦷", [], ["teeth", "dentist"]], ["bone", "Bone", "🦴", [], ["skeleton"]], ["eyes", "Eyes", "👀", [], ["look", "watch", "stalk", "peek", "see"]], ["eye", "Eye", "👁️", [], ["face", "look", "see", "watch", "stare"]], ["tongue", "Tongue", "👅", [], ["mouth", "playful"]], ["lips", "Mouth", "👄", [], ["lips", "kiss"]], ["biting_lip", "Biting Lip", "🫦", [], ["flirt", "sexy", "pain", "worry"]], ["baby", "Baby", "👶", [], ["child", "boy", "girl", "toddler"]], ["child", "Child", "🧒", [], ["gender", "neutral", "young"]], ["boy", "Boy", "👦", [], ["man", "male", "guy", "teenager"]], ["girl", "Girl", "👧", [], ["female", "woman", "teenager"]], ["adult", "Adult", "🧑", [], ["person", "gender", "neutral"]], ["person_with_blond_hair", "Person Blond Hair", "👱", [], ["with", "hairstyle"]], ["man", "Man", "👨", [], ["mustache", "father", "dad", "guy", "classy", "sir", "moustache"]], ["bearded_person", "Person Beard", "🧔", [], ["bearded", "man", "bewhiskered"]], ["man_with_beard", "Man: Beard", "🧔‍♂️", [], ["man", "with", "facial", "hair"]], ["woman_with_beard", "Woman: Beard", "🧔‍♀️", [], ["woman", "with", "facial", "hair"]], ["red_haired_man", "Man: Red Hair", "👨‍🦰", [], ["haired", "man", "hairstyle"]], ["curly_haired_man", "Man: Curly Hair", "👨‍🦱", [], ["haired", "man", "hairstyle"]], ["white_haired_man", "Man: White Hair", "👨‍🦳", [], ["haired", "man", "old", "elder"]], ["bald_man", "Man: Bald", "👨‍🦲", [], ["man", "hairless"]], ["woman", "Woman", "👩", [], ["female", "girls", "lady"]], ["red_haired_woman", "Woman: Red Hair", "👩‍🦰", [], ["haired", "woman", "hairstyle"]], ["red_haired_person", "Person: Red Hair", "🧑‍🦰", [], ["haired", "person", "hairstyle"]], ["curly_haired_woman", "Woman: Curly Hair", "👩‍🦱", [], ["haired", "woman", "hairstyle"]], ["curly_haired_person", "Person: Curly Hair", "🧑‍🦱", [], ["haired", "person", "hairstyle"]], ["white_haired_woman", "Woman: White Hair", "👩‍🦳", [], ["haired", "woman", "old", "elder"]], ["white_haired_person", "Person: White Hair", "🧑‍🦳", [], ["haired", "person", "elder", "old"]], ["bald_woman", "Woman: Bald", "👩‍🦲", [], ["woman", "hairless"]], ["bald_person", "Person: Bald", "🧑‍🦲", [], ["person", "hairless"]], ["blond-haired-woman", "Woman: Blond Hair", "👱‍♀️", [], ["haired-woman", "woman", "female", "girl", "blonde", "person"]], ["blond-haired-man", "Man: Blond Hair", "👱‍♂️", [], ["haired-man", "man", "male", "boy", "blonde", "guy", "person"]], ["older_adult", "Older Adult", "🧓", [], ["person", "human", "elder", "senior", "gender", "neutral"]], ["older_man", "Old Man", "👴", [], ["older", "human", "male", "men", "elder", "senior"]], ["older_woman", "Old Woman", "👵", [], ["older", "human", "female", "women", "lady", "elder", "senior"]], ["person_frowning", "Person Frowning", "🙍", [], ["worried"]], ["man-frowning", "Man Frowning", "🙍‍♂️", [], ["male", "boy", "sad", "depressed", "discouraged", "unhappy"]], ["woman-frowning", "Woman Frowning", "🙍‍♀️", [], ["female", "girl", "sad", "depressed", "discouraged", "unhappy"]], ["person_with_pouting_face", "Person Pouting", "🙎", [], ["with", "face", "upset"]], ["man-pouting", "Man Pouting", "🙎‍♂️", [], ["male", "boy"]], ["woman-pouting", "Woman Pouting", "🙎‍♀️", [], ["female", "girl"]], ["no_good", "Person Gesturing No", "🙅", [], ["good", "decline"]], ["man-gesturing-no", "Man Gesturing No", "🙅‍♂️", [], ["gesturing-no", "male", "boy", "nope"]], ["woman-gesturing-no", "Woman Gesturing No", "🙅‍♀️", [], ["gesturing-no", "female", "girl", "nope"]], ["ok_woman", "Person Gesturing Ok", "🙆", [], ["woman", "agree"]], ["man-gesturing-ok", "Man Gesturing Ok", "🙆‍♂️", [], ["gesturing-ok", "men", "boy", "male", "blue", "human"]], ["woman-gesturing-ok", "Woman Gesturing Ok", "🙆‍♀️", [], ["gesturing-ok", "women", "girl", "female", "pink", "human"]], ["information_desk_person", "Person Tipping Hand", "💁", [], ["information", "desk"]], ["man-tipping-hand", "Man Tipping Hand", "💁‍♂️", [], ["tipping-hand", "male", "boy", "human", "information"]], ["woman-tipping-hand", "Woman Tipping Hand", "💁‍♀️", [], ["tipping-hand", "female", "girl", "human", "information"]], ["raising_hand", "Person Raising Hand", "🙋", [], ["question"]], ["man-raising-hand", "Man Raising Hand", "🙋‍♂️", [], ["raising-hand", "male", "boy"]], ["woman-raising-hand", "Woman Raising Hand", "🙋‍♀️", [], ["raising-hand", "female", "girl"]], ["deaf_person", "Deaf Person", "🧏", [], ["accessibility"]], ["deaf_man", "Deaf Man", "🧏‍♂️", [], ["accessibility"]], ["deaf_woman", "Deaf Woman", "🧏‍♀️", [], ["accessibility"]], ["bow", "Person Bowing", "🙇", [], ["bow", "respectiful"]], ["man-bowing", "Man Bowing", "🙇‍♂️", [], ["male", "boy"]], ["woman-bowing", "Woman Bowing", "🙇‍♀️", [], ["female", "girl"]], ["face_palm", "Face Palm", "🤦", [], ["person", "facepalming", "disappointed"]], ["man-facepalming", "Man Facepalming", "🤦‍♂️", [], ["male", "boy", "disbelief"]], ["woman-facepalming", "Woman Facepalming", "🤦‍♀️", [], ["female", "girl", "disbelief"]], ["shrug", "Shrug", "🤷", [], ["person", "shrugging", "regardless"]], ["man-shrugging", "Man Shrugging", "🤷‍♂️", [], ["male", "boy", "confused", "indifferent", "doubt"]], ["woman-shrugging", "Woman Shrugging", "🤷‍♀️", [], ["female", "girl", "confused", "indifferent", "doubt"]], ["health_worker", "Health Worker", "🧑‍⚕️", [], ["hospital"]], ["male-doctor", "Man Health Worker", "👨‍⚕️", [], ["male", "doctor", "nurse", "therapist", "healthcare", "human"]], ["female-doctor", "Woman Health Worker", "👩‍⚕️", [], ["female", "doctor", "nurse", "therapist", "healthcare", "human"]], ["student", "Student", "🧑‍🎓", [], ["learn"]], ["male-student", "Man Student", "👨‍🎓", [], ["male", "graduate", "human"]], ["female-student", "Woman Student", "👩‍🎓", [], ["female", "graduate", "human"]], ["teacher", "Teacher", "🧑‍🏫", [], ["professor"]], ["male-teacher", "Man Teacher", "👨‍🏫", [], ["male", "instructor", "professor", "human"]], ["female-teacher", "Woman Teacher", "👩‍🏫", [], ["female", "instructor", "professor", "human"]], ["judge", "Judge", "🧑‍⚖️", [], ["law"]], ["male-judge", "Man Judge", "👨‍⚖️", [], ["male", "justice", "court", "human"]], ["female-judge", "Woman Judge", "👩‍⚖️", [], ["female", "justice", "court", "human"]], ["farmer", "Farmer", "🧑‍🌾", [], ["crops"]], ["male-farmer", "Man Farmer", "👨‍🌾", [], ["male", "rancher", "gardener", "human"]], ["female-farmer", "Woman Farmer", "👩‍🌾", [], ["female", "rancher", "gardener", "human"]], ["cook", "Cook", "🧑‍🍳", [], ["food", "kitchen", "culinary"]], ["male-cook", "Man Cook", "👨‍🍳", [], ["male", "chef", "human"]], ["female-cook", "Woman Cook", "👩‍🍳", [], ["female", "chef", "human"]], ["mechanic", "Mechanic", "🧑‍🔧", [], ["worker", "technician"]], ["male-mechanic", "Man Mechanic", "👨‍🔧", [], ["male", "plumber", "human", "wrench"]], ["female-mechanic", "Woman Mechanic", "👩‍🔧", [], ["female", "plumber", "human", "wrench"]], ["factory_worker", "Factory Worker", "🧑‍🏭", [], ["labor"]], ["male-factory-worker", "Man Factory Worker", "👨‍🏭", [], ["male", "factory-worker", "assembly", "industrial", "human"]], ["female-factory-worker", "Woman Factory Worker", "👩‍🏭", [], ["female", "factory-worker", "assembly", "industrial", "human"]], ["office_worker", "Office Worker", "🧑‍💼", [], ["business"]], ["male-office-worker", "Man Office Worker", "👨‍💼", [], ["male", "office-worker", "business", "manager", "human"]], ["female-office-worker", "Woman Office Worker", "👩‍💼", [], ["female", "office-worker", "business", "manager", "human"]], ["scientist", "Scientist", "🧑‍🔬", [], ["chemistry"]], ["male-scientist", "Man Scientist", "👨‍🔬", [], ["male", "biologist", "chemist", "engineer", "physicist", "human"]], ["female-scientist", "Woman Scientist", "👩‍🔬", [], ["female", "biologist", "chemist", "engineer", "physicist", "human"]], ["technologist", "Technologist", "🧑‍💻", [], ["computer"]], ["male-technologist", "Man Technologist", "👨‍💻", ["man_technologist", "man-technologist"], ["male", "coder", "developer", "engineer", "programmer", "software", "human", "laptop", "computer"]], ["female-technologist", "Woman Technologist", "👩‍💻", ["woman_technologist", "woman-technologist"], ["female", "coder", "developer", "engineer", "programmer", "software", "human", "laptop", "computer"]], ["singer", "Singer", "🧑‍🎤", [], ["song", "artist", "performer"]], ["male-singer", "Man Singer", "👨‍🎤", [], ["male", "rockstar", "entertainer", "human"]], ["female-singer", "Woman Singer", "👩‍🎤", [], ["female", "rockstar", "entertainer", "human"]], ["artist", "Artist", "🧑‍🎨", [], ["painting", "draw", "creativity"]], ["male-artist", "Man Artist", "👨‍🎨", [], ["male", "painter", "human"]], ["female-artist", "Woman Artist", "👩‍🎨", [], ["female", "painter", "human"]], ["pilot", "Pilot", "🧑‍✈️", [], ["fly", "plane", "airplane"]], ["male-pilot", "Man Pilot", "👨‍✈️", [], ["male", "aviator", "plane", "human"]], ["female-pilot", "Woman Pilot", "👩‍✈️", [], ["female", "aviator", "plane", "human"]], ["astronaut", "Astronaut", "🧑‍🚀", [], ["outerspace"]], ["male-astronaut", "Man Astronaut", "👨‍🚀", [], ["male", "space", "rocket", "human"]], ["female-astronaut", "Woman Astronaut", "👩‍🚀", [], ["female", "space", "rocket", "human"]], ["firefighter", "Firefighter", "🧑‍🚒", [], ["fire"]], ["male-firefighter", "Man Firefighter", "👨‍🚒", [], ["male", "fireman", "human"]], ["female-firefighter", "Woman Firefighter", "👩‍🚒", [], ["female", "fireman", "human"]], ["cop", "Police Officer", "👮", [], ["cop"]], ["male-police-officer", "Man Police Officer", "👮‍♂️", [], ["male", "police-officer", "law", "legal", "enforcement", "arrest", "911"]], ["female-police-officer", "Woman Police Officer", "👮‍♀️", [], ["female", "police-officer", "law", "legal", "enforcement", "arrest", "911"]], ["sleuth_or_spy", "Detective", "🕵️", [], ["sleuth", "or", "spy", "human"]], ["male-detective", "Man Detective", "🕵️‍♂️", [], ["male", "crime"]], ["female-detective", "Woman Detective", "🕵️‍♀️", [], ["female", "human", "spy"]], ["guardsman", "Guard", "💂", [], ["guardsman", "protect"]], ["male-guard", "Man Guard", "💂‍♂️", [], ["male", "uk", "gb", "british", "guy", "royal"]], ["female-guard", "Woman Guard", "💂‍♀️", [], ["female", "uk", "gb", "british", "royal"]], ["ninja", "Ninja", "🥷", [], ["ninjutsu", "skills", "japanese"]], ["construction_worker", "Construction Worker", "👷", [], ["labor", "build"]], ["male-construction-worker", "Man Construction Worker", "👷‍♂️", [], ["male", "construction-worker", "human", "wip", "guy", "build", "labor"]], ["female-construction-worker", "Woman Construction Worker", "👷‍♀️", [], ["female", "construction-worker", "human", "wip", "build", "labor"]], ["person_with_crown", "Person with Crown", "🫅", [], ["royalty", "power"]], ["prince", "Prince", "🤴", [], ["boy", "man", "male", "crown", "royal", "king"]], ["princess", "Princess", "👸", [], ["girl", "woman", "female", "blond", "crown", "royal", "queen"]], ["man_with_turban", "Man with Turban", "👳", [], ["person", "wearing", "headdress"]], ["man-wearing-turban", "Man Wearing Turban", "👳‍♂️", [], ["wearing-turban", "male", "indian", "hinduism", "arabs"]], ["woman-wearing-turban", "Woman Wearing Turban", "👳‍♀️", [], ["wearing-turban", "female", "indian", "hinduism", "arabs"]], ["man_with_gua_pi_mao", "Man with Gua Pi Mao", "👲", [], ["skullcap", "male", "boy", "chinese"]], ["person_with_headscarf", "Woman with Headscarf", "🧕", [], ["person", "female", "hijab", "mantilla", "tichel"]], ["person_in_tuxedo", "Man in Tuxedo", "🤵", [], ["person", "couple", "marriage", "wedding", "groom"]], ["man_in_tuxedo", "Man in Tuxedo", "🤵‍♂️", [], ["formal", "fashion"]], ["woman_in_tuxedo", "Woman in Tuxedo", "🤵‍♀️", [], ["formal", "fashion"]], ["bride_with_veil", "Bride with Veil", "👰", [], ["couple", "marriage", "wedding", "woman"]], ["man_with_veil", "Man with Veil", "👰‍♂️", [], ["wedding", "marriage"]], ["woman_with_veil", "Woman with Veil", "👰‍♀️", [], ["wedding", "marriage"]], ["pregnant_woman", "Pregnant Woman", "🤰", [], ["baby"]], ["pregnant_man", "Pregnant Man", "🫃", [], ["baby", "belly"]], ["pregnant_person", "Pregnant Person", "🫄", [], ["baby", "belly"]], ["breast-feeding", "Breast-Feeding", "🤱", [], ["breast", "feeding", "nursing", "baby"]], ["woman_feeding_baby", "Woman Feeding Baby", "👩‍🍼", [], ["birth", "food"]], ["man_feeding_baby", "Man Feeding Baby", "👨‍🍼", [], ["birth", "food"]], ["person_feeding_baby", "Person Feeding Baby", "🧑‍🍼", [], ["birth", "food"]], ["angel", "Baby Angel", "👼", [], ["heaven", "wings", "halo"]], ["santa", "Santa Claus", "🎅", [], ["festival", "man", "male", "xmas", "father", "christmas"]], ["mrs_claus", "Mrs. Claus", "🤶", ["mother_christmas"], ["mrs", "mother", "christmas", "woman", "female", "xmas"]], ["mx_claus", "Mx Claus", "🧑‍🎄", [], ["christmas"]], ["superhero", "Superhero", "🦸", [], ["marvel"]], ["male_superhero", "Man Superhero", "🦸‍♂️", [], ["male", "good", "hero", "superpowers"]], ["female_superhero", "Woman Superhero", "🦸‍♀️", [], ["female", "good", "heroine", "superpowers"]], ["supervillain", "Supervillain", "🦹", [], ["marvel"]], ["male_supervillain", "Man Supervillain", "🦹‍♂️", [], ["male", "evil", "bad", "criminal", "hero", "superpowers"]], ["female_supervillain", "Woman Supervillain", "🦹‍♀️", [], ["female", "evil", "bad", "criminal", "heroine", "superpowers"]], ["mage", "Mage", "🧙", [], ["magic"]], ["male_mage", "Man Mage", "🧙‍♂️", [], ["male", "sorcerer"]], ["female_mage", "Woman Mage", "🧙‍♀️", [], ["female", "witch"]], ["fairy", "Fairy", "🧚", [], ["wings", "magical"]], ["male_fairy", "Man Fairy", "🧚‍♂️", [], ["male"]], ["female_fairy", "Woman Fairy", "🧚‍♀️", [], ["female"]], ["vampire", "Vampire", "🧛", [], ["blood", "twilight"]], ["male_vampire", "Man Vampire", "🧛‍♂️", [], ["male", "dracula"]], ["female_vampire", "Woman Vampire", "🧛‍♀️", [], ["female"]], ["merperson", "Merperson", "🧜", [], ["sea"]], ["merman", "Merman", "🧜‍♂️", [], ["man", "male", "triton"]], ["mermaid", "Mermaid", "🧜‍♀️", [], ["woman", "female", "merwoman", "ariel"]], ["elf", "Elf", "🧝", [], ["magical"]], ["male_elf", "Man Elf", "🧝‍♂️", [], ["male"]], ["female_elf", "Woman Elf", "🧝‍♀️", [], ["female"]], ["genie", "Genie", "🧞", [], ["magical", "wishes"]], ["male_genie", "Man Genie", "🧞‍♂️", [], ["male"]], ["female_genie", "Woman Genie", "🧞‍♀️", [], ["female"]], ["zombie", "Zombie", "🧟", [], ["dead"]], ["male_zombie", "Man Zombie", "🧟‍♂️", [], ["male", "dracula", "undead", "walking", "dead"]], ["female_zombie", "Woman Zombie", "🧟‍♀️", [], ["female", "undead", "walking", "dead"]], ["troll", "Troll", "🧌", [], ["mystical", "monster"]], ["massage", "Face Massage", "💆", [], ["person", "getting", "relax"]], ["man-getting-massage", "Man Getting Massage", "💆‍♂️", [], ["getting-massage", "male", "boy", "head"]], ["woman-getting-massage", "Woman Getting Massage", "💆‍♀️", [], ["getting-massage", "female", "girl", "head"]], ["haircut", "Haircut", "💇", [], ["person", "getting", "hairstyle"]], ["man-getting-haircut", "Man Getting Haircut", "💇‍♂️", [], ["getting-haircut", "male", "boy"]], ["woman-getting-haircut", "Woman Getting Haircut", "💇‍♀️", [], ["getting-haircut", "female", "girl"]], ["walking", "Pedestrian", "🚶", [], ["walking", "person", "move"]], ["man-walking", "Man Walking", "🚶‍♂️", [], ["human", "feet", "steps"]], ["woman-walking", "Woman Walking", "🚶‍♀️", [], ["human", "feet", "steps", "female"]], ["standing_person", "Standing Person", "🧍", [], ["still"]], ["man_standing", "Man Standing", "🧍‍♂️", [], ["still"]], ["woman_standing", "Woman Standing", "🧍‍♀️", [], ["still"]], ["kneeling_person", "Kneeling Person", "🧎", [], ["pray", "respectful"]], ["man_kneeling", "Man Kneeling", "🧎‍♂️", [], ["pray", "respectful"]], ["woman_kneeling", "Woman Kneeling", "🧎‍♀️", [], ["respectful", "pray"]], ["person_with_probing_cane", "Person with White Cane", "🧑‍🦯", [], ["probing", "blind"]], ["man_with_probing_cane", "Man with White Cane", "👨‍🦯", [], ["probing", "blind"]], ["woman_with_probing_cane", "Woman with White Cane", "👩‍🦯", [], ["probing", "blind"]], ["person_in_motorized_wheelchair", "Person in Motorized Wheelchair", "🧑‍🦼", [], ["disability", "accessibility"]], ["man_in_motorized_wheelchair", "Man in Motorized Wheelchair", "👨‍🦼", [], ["disability", "accessibility"]], ["woman_in_motorized_wheelchair", "Woman in Motorized Wheelchair", "👩‍🦼", [], ["disability", "accessibility"]], ["person_in_manual_wheelchair", "Person in Manual Wheelchair", "🧑‍🦽", [], ["disability", "accessibility"]], ["man_in_manual_wheelchair", "Man in Manual Wheelchair", "👨‍🦽", [], ["disability", "accessibility"]], ["woman_in_manual_wheelchair", "Woman in Manual Wheelchair", "👩‍🦽", [], ["disability", "accessibility"]], ["runner", "Runner", "🏃", ["running"], ["running", "person", "move"]], ["man-running", "Man Running", "🏃‍♂️", [], ["walking", "exercise", "race"]], ["woman-running", "Woman Running", "🏃‍♀️", [], ["walking", "exercise", "race", "female"]], ["dancer", "Dancer", "💃", [], ["woman", "dancing", "female", "girl", "fun"]], ["man_dancing", "Man Dancing", "🕺", [], ["male", "boy", "fun", "dancer"]], ["man_in_business_suit_levitating", "Person in Suit Levitating", "🕴️", [], ["man", "business", "levitate", "hover", "jump"]], ["dancers", "Woman with Bunny Ears", "👯", [], ["dancers", "people", "perform", "costume"]], ["men-with-bunny-ears-partying", "Men with Bunny Ears", "👯‍♂️", ["man-with-bunny-ears-partying"], ["with-bunny-ears-partying", "man", "male", "boys"]], ["women-with-bunny-ears-partying", "Women with Bunny Ears", "👯‍♀️", ["woman-with-bunny-ears-partying"], ["with-bunny-ears-partying", "woman", "female", "girls"]], ["person_in_steamy_room", "Person in Steamy Room", "🧖", [], ["relax", "spa"]], ["man_in_steamy_room", "Man in Steamy Room", "🧖‍♂️", [], ["male", "spa", "steamroom", "sauna"]], ["woman_in_steamy_room", "Woman in Steamy Room", "🧖‍♀️", [], ["female", "spa", "steamroom", "sauna"]], ["person_climbing", "Person Climbing", "🧗", [], ["sport"]], ["man_climbing", "Man Climbing", "🧗‍♂️", [], ["sports", "hobby", "male", "rock"]], ["woman_climbing", "Woman Climbing", "🧗‍♀️", [], ["sports", "hobby", "female", "rock"]], ["fencer", "Fencer", "🤺", [], ["person", "fencing", "sports", "sword"]], ["horse_racing", "Horse Racing", "🏇", [], ["animal", "betting", "competition", "gambling", "luck"]], ["skier", "Skier", "⛷️", [], ["sports", "winter", "snow"]], ["snowboarder", "Snowboarder", "🏂", [], ["sports", "winter"]], ["golfer", "Person Golfing", "🏌️", [], ["golfer", "sports", "business"]], ["man-golfing", "Man Golfing", "🏌️‍♂️", [], ["sport"]], ["woman-golfing", "Woman Golfing", "🏌️‍♀️", [], ["sports", "business", "female"]], ["surfer", "Surfer", "🏄", [], ["person", "surfing", "sport", "sea"]], ["man-surfing", "Man Surfing", "🏄‍♂️", [], ["sports", "ocean", "sea", "summer", "beach"]], ["woman-surfing", "Woman Surfing", "🏄‍♀️", [], ["sports", "ocean", "sea", "summer", "beach", "female"]], ["rowboat", "Rowboat", "🚣", [], ["person", "rowing", "boat", "sport", "move"]], ["man-rowing-boat", "Man Rowing Boat", "🚣‍♂️", [], ["rowing-boat", "sports", "hobby", "water", "ship"]], ["woman-rowing-boat", "Woman Rowing Boat", "🚣‍♀️", [], ["rowing-boat", "sports", "hobby", "water", "ship", "female"]], ["swimmer", "Swimmer", "🏊", [], ["person", "swimming", "sport", "pool"]], ["man-swimming", "Man Swimming", "🏊‍♂️", [], ["sports", "exercise", "human", "athlete", "water", "summer"]], ["woman-swimming", "Woman Swimming", "🏊‍♀️", [], ["sports", "exercise", "human", "athlete", "water", "summer", "female"]], ["person_with_ball", "Person Bouncing Ball", "⛹️", [], ["with", "sports", "human"]], ["man-bouncing-ball", "Man Bouncing Ball", "⛹️‍♂️", [], ["bouncing-ball", "sport"]], ["woman-bouncing-ball", "Woman Bouncing Ball", "⛹️‍♀️", [], ["bouncing-ball", "sports", "human", "female"]], ["weight_lifter", "Person Lifting Weights", "🏋️", [], ["weight", "lifter", "sports", "training", "exercise"]], ["man-lifting-weights", "Man Lifting Weights", "🏋️‍♂️", [], ["lifting-weights", "sport"]], ["woman-lifting-weights", "Woman Lifting Weights", "🏋️‍♀️", [], ["lifting-weights", "sports", "training", "exercise", "female"]], ["bicyclist", "Bicyclist", "🚴", [], ["person", "biking", "sport", "move"]], ["man-biking", "Man Biking", "🚴‍♂️", [], ["sports", "bike", "exercise", "hipster"]], ["woman-biking", "Woman Biking", "🚴‍♀️", [], ["sports", "bike", "exercise", "hipster", "female"]], ["mountain_bicyclist", "Mountain Bicyclist", "🚵", [], ["person", "biking", "sport", "move"]], ["man-mountain-biking", "Man Mountain Biking", "🚵‍♂️", [], ["mountain-biking", "transportation", "sports", "human", "race", "bike"]], ["woman-mountain-biking", "Woman Mountain Biking", "🚵‍♀️", [], ["mountain-biking", "transportation", "sports", "human", "race", "bike", "female"]], ["person_doing_cartwheel", "Person Cartwheeling", "🤸", [], ["doing", "cartwheel", "sport", "gymnastic"]], ["man-cartwheeling", "Man Cartwheeling", "🤸‍♂️", [], ["gymnastics"]], ["woman-cartwheeling", "Woman Cartwheeling", "🤸‍♀️", [], ["gymnastics"]], ["wrestlers", "Wrestlers", "🤼", [], ["people", "wrestling", "sport"]], ["man-wrestling", "Men Wrestling", "🤼‍♂️", [], ["man", "sports", "wrestlers"]], ["woman-wrestling", "Women Wrestling", "🤼‍♀️", [], ["woman", "sports", "wrestlers"]], ["water_polo", "Water Polo", "🤽", [], ["person", "playing", "sport"]], ["man-playing-water-polo", "Man Playing Water Polo", "🤽‍♂️", [], ["playing-water-polo", "sports", "pool"]], ["woman-playing-water-polo", "Woman Playing Water Polo", "🤽‍♀️", [], ["playing-water-polo", "sports", "pool"]], ["handball", "Handball", "🤾", [], ["person", "playing", "sport"]], ["man-playing-handball", "Man Playing Handball", "🤾‍♂️", [], ["playing-handball", "sports"]], ["woman-playing-handball", "Woman Playing Handball", "🤾‍♀️", [], ["playing-handball", "sports"]], ["juggling", "Juggling", "🤹", [], ["person", "performance", "balance"]], ["man-juggling", "Man Juggling", "🤹‍♂️", [], ["juggle", "balance", "skill", "multitask"]], ["woman-juggling", "Woman Juggling", "🤹‍♀️", [], ["juggle", "balance", "skill", "multitask"]], ["person_in_lotus_position", "Person in Lotus Position", "🧘", [], ["meditate"]], ["man_in_lotus_position", "Man in Lotus Position", "🧘‍♂️", [], ["male", "meditation", "yoga", "serenity", "zen", "mindfulness"]], ["woman_in_lotus_position", "Woman in Lotus Position", "🧘‍♀️", [], ["female", "meditation", "yoga", "serenity", "zen", "mindfulness"]], ["bath", "Bath", "🛀", [], ["person", "taking", "clean", "shower", "bathroom"]], ["sleeping_accommodation", "Person in Bed", "🛌", [], ["sleeping", "accommodation", "rest"]], ["people_holding_hands", "People Holding Hands", "🧑‍🤝‍🧑", [], ["friendship"]], ["two_women_holding_hands", "Women Holding Hands", "👭", ["women_holding_hands"], ["two", "pair", "friendship", "couple", "love", "like", "female", "people", "human"]], ["man_and_woman_holding_hands", "Man and Woman Holding Hands", "👫", ["woman_and_man_holding_hands", "couple"], ["couple", "pair", "people", "human", "love", "date", "dating", "like", "affection", "valentines", "marriage"]], ["two_men_holding_hands", "Men Holding Hands", "👬", ["men_holding_hands"], ["two", "pair", "couple", "love", "like", "bromance", "friendship", "people", "human"]], ["couplekiss", "Kiss", "💏", [], ["couplekiss", "pair", "valentines", "love", "like", "dating", "marriage"]], ["woman-kiss-man", "Kiss: Woman, Man", "👩‍❤️‍💋‍👨", [], ["woman", "kiss-man", "kiss", "love"]], ["man-kiss-man", "Kiss: Man, Man", "👨‍❤️‍💋‍👨", [], ["kiss-man", "kiss", "pair", "valentines", "love", "like", "dating", "marriage"]], ["woman-kiss-woman", "Kiss: Woman, Woman", "👩‍❤️‍💋‍👩", [], ["kiss-woman", "kiss", "pair", "valentines", "love", "like", "dating", "marriage"]], ["couple_with_heart", "Couple with Heart", "💑", [], ["pair", "love", "like", "affection", "human", "dating", "valentines", "marriage"]], ["woman-heart-man", "Couple with Heart: Woman, Man", "👩‍❤️‍👨", [], ["woman", "heart-man", "heart", "love"]], ["man-heart-man", "Couple with Heart: Man, Man", "👨‍❤️‍👨", [], ["heart-man", "heart", "pair", "love", "like", "affection", "human", "dating", "valentines", "marriage"]], ["woman-heart-woman", "Couple with Heart: Woman, Woman", "👩‍❤️‍👩", [], ["heart-woman", "heart", "pair", "love", "like", "affection", "human", "dating", "valentines", "marriage"]], ["family", "Family", "👪", [], ["home", "parents", "child", "mom", "dad", "father", "mother", "people", "human"]], ["man-woman-boy", "Family: Man, Woman, Boy", "👨‍👩‍👦", [], ["man", "woman-boy", "family", "woman", "love"]], ["man-woman-girl", "Family: Man, Woman, Girl", "👨‍👩‍👧", [], ["man", "woman-girl", "family", "woman", "home", "parents", "people", "human", "child"]], ["man-woman-girl-boy", "Family: Man, Woman, Girl, Boy", "👨‍👩‍👧‍👦", [], ["man", "woman-girl-boy", "family", "woman", "girl", "home", "parents", "people", "human", "children"]], ["man-woman-boy-boy", "Family: Man, Woman, Boy, Boy", "👨‍👩‍👦‍👦", [], ["man", "woman-boy-boy", "family", "woman", "home", "parents", "people", "human", "children"]], ["man-woman-girl-girl", "Family: Man, Woman, Girl, Girl", "👨‍👩‍👧‍👧", [], ["man", "woman-girl-girl", "family", "woman", "home", "parents", "people", "human", "children"]], ["man-man-boy", "Family: Man, Man, Boy", "👨‍👨‍👦", [], ["man", "man-boy", "family", "home", "parents", "people", "human", "children"]], ["man-man-girl", "Family: Man, Man, Girl", "👨‍👨‍👧", [], ["man", "man-girl", "family", "home", "parents", "people", "human", "children"]], ["man-man-girl-boy", "Family: Man, Man, Girl, Boy", "👨‍👨‍👧‍👦", [], ["man", "man-girl-boy", "family", "girl", "home", "parents", "people", "human", "children"]], ["man-man-boy-boy", "Family: Man, Man, Boy, Boy", "👨‍👨‍👦‍👦", [], ["man", "man-boy-boy", "family", "home", "parents", "people", "human", "children"]], ["man-man-girl-girl", "Family: Man, Man, Girl, Girl", "👨‍👨‍👧‍👧", [], ["man", "man-girl-girl", "family", "home", "parents", "people", "human", "children"]], ["woman-woman-boy", "Family: Woman, Woman, Boy", "👩‍👩‍👦", [], ["woman", "woman-boy", "family", "home", "parents", "people", "human", "children"]], ["woman-woman-girl", "Family: Woman, Woman, Girl", "👩‍👩‍👧", [], ["woman", "woman-girl", "family", "home", "parents", "people", "human", "children"]], ["woman-woman-girl-boy", "Family: Woman, Woman, Girl, Boy", "👩‍👩‍👧‍👦", [], ["woman", "woman-girl-boy", "family", "girl", "home", "parents", "people", "human", "children"]], ["woman-woman-boy-boy", "Family: Woman, Woman, Boy, Boy", "👩‍👩‍👦‍👦", [], ["woman", "woman-boy-boy", "family", "home", "parents", "people", "human", "children"]], ["woman-woman-girl-girl", "Family: Woman, Woman, Girl, Girl", "👩‍👩‍👧‍👧", [], ["woman", "woman-girl-girl", "family", "home", "parents", "people", "human", "children"]], ["man-boy", "Family: Man, Boy", "👨‍👦", [], ["man", "family", "home", "parent", "people", "human", "child"]], ["man-boy-boy", "Family: Man, Boy, Boy", "👨‍👦‍👦", [], ["man", "boy-boy", "family", "home", "parent", "people", "human", "children"]], ["man-girl", "Family: Man, Girl", "👨‍👧", [], ["man", "family", "home", "parent", "people", "human", "child"]], ["man-girl-boy", "Family: Man, Girl, Boy", "👨‍👧‍👦", [], ["man", "girl-boy", "family", "girl", "home", "parent", "people", "human", "children"]], ["man-girl-girl", "Family: Man, Girl, Girl", "👨‍👧‍👧", [], ["man", "girl-girl", "family", "home", "parent", "people", "human", "children"]], ["woman-boy", "Family: Woman, Boy", "👩‍👦", [], ["woman", "family", "home", "parent", "people", "human", "child"]], ["woman-boy-boy", "Family: Woman, Boy, Boy", "👩‍👦‍👦", [], ["woman", "boy-boy", "family", "home", "parent", "people", "human", "children"]], ["woman-girl", "Family: Woman, Girl", "👩‍👧", [], ["woman", "family", "home", "parent", "people", "human", "child"]], ["woman-girl-boy", "Family: Woman, Girl, Boy", "👩‍👧‍👦", [], ["woman", "girl-boy", "family", "girl", "home", "parent", "people", "human", "children"]], ["woman-girl-girl", "Family: Woman, Girl, Girl", "👩‍👧‍👧", [], ["woman", "girl-girl", "family", "home", "parent", "people", "human", "children"]], ["speaking_head_in_silhouette", "Speaking Head", "🗣️", [], ["in", "silhouette", "user", "person", "human", "sing", "say", "talk"]], ["bust_in_silhouette", "Bust in Silhouette", "👤", [], ["user", "person", "human"]], ["busts_in_silhouette", "Busts in Silhouette", "👥", [], ["user", "person", "human", "group", "team"]], ["people_hugging", "People Hugging", "🫂", [], ["care"]], ["footprints", "Footprints", "👣", [], ["feet", "tracking", "walking", "beach"]], ["monkey_face", "Monkey Face", "🐵", [], ["animal", "nature", "circus"]], ["monkey", "Monkey", "🐒", [], ["animal", "nature", "banana", "circus"]], ["gorilla", "Gorilla", "🦍", [], ["animal", "nature", "circus"]], ["orangutan", "Orangutan", "🦧", [], ["animal"]], ["dog", "Dog Face", "🐶", [], ["animal", "friend", "nature", "woof", "puppy", "pet", "faithful"]], ["dog2", "Dog", "🐕", [], ["dog2", "animal", "nature", "friend", "doge", "pet", "faithful"]], ["guide_dog", "Guide Dog", "🦮", [], ["animal", "blind"]], ["service_dog", "Service Dog", "🐕‍🦺", [], ["blind", "animal"]], ["poodle", "Poodle", "🐩", [], ["dog", "animal", "101", "nature", "pet"]], ["wolf", "Wolf", "🐺", [], ["animal", "nature", "wild"]], ["fox_face", "Fox", "🦊", [], ["face", "animal", "nature"]], ["raccoon", "Raccoon", "🦝", [], ["animal", "nature"]], ["cat", "Cat Face", "🐱", [], ["animal", "meow", "nature", "pet", "kitten"]], ["cat2", "Cat", "🐈", [], ["cat2", "animal", "meow", "pet", "cats"]], ["black_cat", "Black Cat", "🐈‍⬛", [], ["superstition", "luck"]], ["lion_face", "Lion", "🦁", [], ["face", "animal", "nature"]], ["tiger", "Tiger Face", "🐯", [], ["animal", "cat", "danger", "wild", "nature", "roar"]], ["tiger2", "Tiger", "🐅", [], ["tiger2", "animal", "nature", "roar"]], ["leopard", "Leopard", "🐆", [], ["animal", "nature"]], ["horse", "Horse Face", "🐴", [], ["animal", "brown", "nature"]], ["moose", "Moose", "🫎", [], ["shrek", "canada", "sweden", "sven", "cool"]], ["donkey", "Donkey", "🫏", [], ["eeyore", "mule"]], ["racehorse", "Horse", "🐎", [], ["racehorse", "animal", "gamble", "luck"]], ["unicorn_face", "Unicorn", "🦄", [], ["face", "animal", "nature", "mystical"]], ["zebra_face", "Zebra", "🦓", [], ["face", "animal", "nature", "stripes", "safari"]], ["deer", "Deer", "🦌", [], ["animal", "nature", "horns", "venison"]], ["bison", "Bison", "🦬", [], ["ox"]], ["cow", "Cow Face", "🐮", [], ["beef", "ox", "animal", "nature", "moo", "milk"]], ["ox", "Ox", "🐂", [], ["animal", "cow", "beef"]], ["water_buffalo", "Water Buffalo", "🐃", [], ["animal", "nature", "ox", "cow"]], ["cow2", "Cow", "🐄", [], ["cow2", "beef", "ox", "animal", "nature", "moo", "milk"]], ["pig", "Pig Face", "🐷", [], ["animal", "oink", "nature"]], ["pig2", "Pig", "🐖", [], ["pig2", "animal", "nature"]], ["boar", "Boar", "🐗", [], ["animal", "nature"]], ["pig_nose", "Pig Nose", "🐽", [], ["animal", "oink"]], ["ram", "Ram", "🐏", [], ["animal", "sheep", "nature"]], ["sheep", "Ewe", "🐑", [], ["sheep", "animal", "nature", "wool", "shipit"]], ["goat", "Goat", "🐐", [], ["animal", "nature"]], ["dromedary_camel", "Camel", "🐪", [], ["dromedary", "animal", "hot", "desert", "hump"]], ["camel", "Bactrian Camel", "🐫", [], ["two", "hump", "animal", "nature", "hot", "desert"]], ["llama", "Llama", "🦙", [], ["animal", "nature", "alpaca"]], ["giraffe_face", "Giraffe", "🦒", [], ["face", "animal", "nature", "spots", "safari"]], ["elephant", "Elephant", "🐘", [], ["animal", "nature", "nose", "th", "circus"]], ["mammoth", "Mammoth", "🦣", [], ["elephant", "tusks"]], ["rhinoceros", "Rhinoceros", "🦏", [], ["animal", "nature", "horn"]], ["hippopotamus", "Hippopotamus", "🦛", [], ["animal", "nature"]], ["mouse", "Mouse Face", "🐭", [], ["animal", "nature", "cheese", "wedge", "rodent"]], ["mouse2", "Mouse", "🐁", [], ["mouse2", "animal", "nature", "rodent"]], ["rat", "Rat", "🐀", [], ["animal", "mouse", "rodent"]], ["hamster", "Hamster", "🐹", [], ["animal", "nature"]], ["rabbit", "Rabbit Face", "🐰", [], ["animal", "nature", "pet", "spring", "magic", "bunny"]], ["rabbit2", "Rabbit", "🐇", [], ["rabbit2", "animal", "nature", "pet", "magic", "spring"]], ["chipmunk", "Chipmunk", "🐿️", [], ["animal", "nature", "rodent", "squirrel"]], ["beaver", "Beaver", "🦫", [], ["animal", "rodent"]], ["hedgehog", "Hedgehog", "🦔", [], ["animal", "nature", "spiny"]], ["bat", "Bat", "🦇", [], ["animal", "nature", "blind", "vampire"]], ["bear", "Bear", "🐻", [], ["animal", "nature", "wild"]], ["polar_bear", "Polar Bear", "🐻‍❄️", [], ["animal", "arctic"]], ["koala", "Koala", "🐨", [], ["animal", "nature"]], ["panda_face", "Panda", "🐼", [], ["face", "animal", "nature"]], ["sloth", "Sloth", "🦥", [], ["animal"]], ["otter", "Otter", "🦦", [], ["animal"]], ["skunk", "Skunk", "🦨", [], ["animal"]], ["kangaroo", "Kangaroo", "🦘", [], ["animal", "nature", "australia", "joey", "hop", "marsupial"]], ["badger", "Badger", "🦡", [], ["animal", "nature", "honey"]], ["feet", "Paw Prints", "🐾", ["paw_prints"], ["feet", "animal", "tracking", "footprints", "dog", "cat", "pet"]], ["turkey", "Turkey", "🦃", [], ["animal", "bird"]], ["chicken", "Chicken", "🐔", [], ["animal", "cluck", "nature", "bird"]], ["rooster", "Rooster", "🐓", [], ["animal", "nature", "chicken"]], ["hatching_chick", "Hatching Chick", "🐣", [], ["animal", "chicken", "egg", "born", "baby", "bird"]], ["baby_chick", "Baby Chick", "🐤", [], ["animal", "chicken", "bird"]], ["hatched_chick", "Front-Facing Baby Chick", "🐥", [], ["hatched", "front", "facing", "animal", "chicken", "bird"]], ["bird", "Bird", "🐦", [], ["animal", "nature", "fly", "tweet", "spring"]], ["penguin", "Penguin", "🐧", [], ["animal", "nature"]], ["dove_of_peace", "Dove", "🕊️", [], ["of", "peace", "animal", "bird"]], ["eagle", "Eagle", "🦅", [], ["animal", "nature", "bird"]], ["duck", "Duck", "🦆", [], ["animal", "nature", "bird", "mallard"]], ["swan", "Swan", "🦢", [], ["animal", "nature", "bird"]], ["owl", "Owl", "🦉", [], ["animal", "nature", "bird", "hoot"]], ["dodo", "Dodo", "🦤", [], ["animal", "bird"]], ["feather", "Feather", "🪶", [], ["bird", "fly"]], ["flamingo", "Flamingo", "🦩", [], ["animal"]], ["peacock", "Peacock", "🦚", [], ["animal", "nature", "peahen", "bird"]], ["parrot", "Parrot", "🦜", [], ["animal", "nature", "bird", "pirate", "talk"]], ["wing", "Wing", "🪽", [], ["angel", "birds", "flying"]], ["black_bird", "Black Bird", "🐦‍⬛", [], ["crow"]], ["goose", "Goose", "🪿", [], ["silly", "jemima", "goosebumps"]], ["frog", "Frog", "🐸", [], ["animal", "nature", "croak", "toad"]], ["crocodile", "Crocodile", "🐊", [], ["animal", "nature", "reptile", "lizard", "alligator"]], ["turtle", "Turtle", "🐢", [], ["animal", "slow", "nature", "tortoise"]], ["lizard", "Lizard", "🦎", [], ["animal", "nature", "reptile"]], ["snake", "Snake", "🐍", [], ["animal", "evil", "nature", "hiss", "python"]], ["dragon_face", "Dragon Face", "🐲", [], ["animal", "myth", "nature", "chinese", "green"]], ["dragon", "Dragon", "🐉", [], ["animal", "myth", "nature", "chinese", "green"]], ["sauropod", "Sauropod", "🦕", [], ["animal", "nature", "dinosaur", "brachiosaurus", "brontosaurus", "diplodocus", "extinct"]], ["t-rex", "T-Rex", "🦖", [], ["t", "rex", "animal", "nature", "dinosaur", "tyrannosaurus", "extinct"]], ["whale", "Spouting Whale", "🐳", [], ["animal", "nature", "sea", "ocean"]], ["whale2", "Whale", "🐋", [], ["whale2", "animal", "nature", "sea", "ocean"]], ["dolphin", "Dolphin", "🐬", ["flipper"], ["flipper", "animal", "nature", "fish", "sea", "ocean", "fins", "beach"]], ["seal", "Seal", "🦭", [], ["animal", "creature", "sea"]], ["fish", "Fish", "🐟", [], ["animal", "food", "nature"]], ["tropical_fish", "Tropical Fish", "🐠", [], ["animal", "swim", "ocean", "beach", "nemo"]], ["blowfish", "Blowfish", "🐡", [], ["animal", "nature", "food", "sea", "ocean"]], ["shark", "Shark", "🦈", [], ["animal", "nature", "fish", "sea", "ocean", "jaws", "fins", "beach"]], ["octopus", "Octopus", "🐙", [], ["animal", "creature", "ocean", "sea", "nature", "beach"]], ["shell", "Spiral Shell", "🐚", [], ["nature", "sea", "beach"]], ["coral", "Coral", "🪸", [], ["ocean", "sea", "reef"]], ["jellyfish", "Jellyfish", "🪼", [], ["sting", "tentacles"]], ["snail", "Snail", "🐌", [], ["slow", "animal", "shell"]], ["butterfly", "Butterfly", "🦋", [], ["animal", "insect", "nature", "caterpillar"]], ["bug", "Bug", "🐛", [], ["animal", "insect", "nature", "worm"]], ["ant", "Ant", "🐜", [], ["animal", "insect", "nature", "bug"]], ["bee", "Honeybee", "🐝", ["honeybee"], ["bee", "animal", "insect", "nature", "bug", "spring", "honey"]], ["beetle", "Beetle", "🪲", [], ["insect"]], ["ladybug", "Lady Beetle", "🐞", ["lady_beetle"], ["ladybug", "animal", "insect", "nature"]], ["cricket", "Cricket", "🦗", [], ["animal", "chirp"]], ["cockroach", "Cockroach", "🪳", [], ["insect", "pests"]], ["spider", "Spider", "🕷️", [], ["animal", "arachnid"]], ["spider_web", "Spider Web", "🕸️", [], ["animal", "insect", "arachnid", "silk"]], ["scorpion", "Scorpion", "🦂", [], ["animal", "arachnid"]], ["mosquito", "Mosquito", "🦟", [], ["animal", "nature", "insect", "malaria"]], ["fly", "Fly", "🪰", [], ["insect"]], ["worm", "Worm", "🪱", [], ["animal"]], ["microbe", "Microbe", "🦠", [], ["amoeba", "bacteria", "germs", "virus", "covid"]], ["bouquet", "Bouquet", "💐", [], ["flowers", "nature", "spring"]], ["cherry_blossom", "Cherry Blossom", "🌸", [], ["nature", "plant", "spring", "flower"]], ["white_flower", "White Flower", "💮", [], ["japanese", "spring"]], ["lotus", "Lotus", "🪷", [], ["flower", "calm", "meditation"]], ["rosette", "Rosette", "🏵️", [], ["flower", "decoration", "military"]], ["rose", "Rose", "🌹", [], ["flowers", "valentines", "love", "spring"]], ["wilted_flower", "Wilted Flower", "🥀", [], ["plant", "nature", "rose"]], ["hibiscus", "Hibiscus", "🌺", [], ["plant", "vegetable", "flowers", "beach"]], ["sunflower", "Sunflower", "🌻", [], ["nature", "plant", "fall"]], ["blossom", "Blossom", "🌼", [], ["nature", "flowers", "yellow"]], ["tulip", "Tulip", "🌷", [], ["flowers", "plant", "nature", "summer", "spring"]], ["hyacinth", "Hyacinth", "🪻", [], ["flower", "lavender"]], ["seedling", "Seedling", "🌱", [], ["plant", "nature", "grass", "lawn", "spring"]], ["potted_plant", "Potted Plant", "🪴", [], ["greenery", "house"]], ["evergreen_tree", "Evergreen Tree", "🌲", [], ["plant", "nature"]], ["deciduous_tree", "Deciduous Tree", "🌳", [], ["plant", "nature"]], ["palm_tree", "Palm Tree", "🌴", [], ["plant", "vegetable", "nature", "summer", "beach", "mojito", "tropical"]], ["cactus", "Cactus", "🌵", [], ["vegetable", "plant", "nature"]], ["ear_of_rice", "Ear of Rice", "🌾", [], ["sheaf", "nature", "plant"]], ["herb", "Herb", "🌿", [], ["vegetable", "plant", "medicine", "weed", "grass", "lawn"]], ["shamrock", "Shamrock", "☘️", [], ["vegetable", "plant", "nature", "irish", "clover"]], ["four_leaf_clover", "Four Leaf Clover", "🍀", [], ["vegetable", "plant", "nature", "lucky", "irish"]], ["maple_leaf", "Maple Leaf", "🍁", [], ["nature", "plant", "vegetable", "ca", "fall"]], ["fallen_leaf", "Fallen Leaf", "🍂", [], ["nature", "plant", "vegetable", "leaves"]], ["leaves", "Leaf Fluttering in Wind", "🍃", [], ["leaves", "nature", "plant", "tree", "vegetable", "grass", "lawn", "spring"]], ["empty_nest", "Empty Nest", "🪹", [], ["bird"]], ["nest_with_eggs", "Nest with Eggs", "🪺", [], ["bird"]], ["mushroom", "Mushroom", "🍄", [], ["plant", "vegetable"]], ["grapes", "Grapes", "🍇", [], ["fruit", "food", "wine"]], ["melon", "Melon", "🍈", [], ["fruit", "nature", "food"]], ["watermelon", "Watermelon", "🍉", [], ["fruit", "food", "picnic", "summer"]], ["tangerine", "Tangerine", "🍊", [], ["food", "fruit", "nature", "orange"]], ["lemon", "Lemon", "🍋", [], ["fruit", "nature"]], ["banana", "Banana", "🍌", [], ["fruit", "food", "monkey"]], ["pineapple", "Pineapple", "🍍", [], ["fruit", "nature", "food"]], ["mango", "Mango", "🥭", [], ["fruit", "food", "tropical"]], ["apple", "Red Apple", "🍎", [], ["fruit", "mac", "school"]], ["green_apple", "Green Apple", "🍏", [], ["fruit", "nature"]], ["pear", "Pear", "🍐", [], ["fruit", "nature", "food"]], ["peach", "Peach", "🍑", [], ["fruit", "nature", "food"]], ["cherries", "Cherries", "🍒", [], ["food", "fruit"]], ["strawberry", "Strawberry", "🍓", [], ["fruit", "food", "nature"]], ["blueberries", "Blueberries", "🫐", [], ["fruit"]], ["kiwifruit", "Kiwifruit", "🥝", [], ["kiwi", "fruit", "food"]], ["tomato", "Tomato", "🍅", [], ["fruit", "vegetable", "nature", "food"]], ["olive", "Olive", "🫒", [], ["fruit"]], ["coconut", "Coconut", "🥥", [], ["fruit", "nature", "food", "palm"]], ["avocado", "Avocado", "🥑", [], ["fruit", "food"]], ["eggplant", "Eggplant", "🍆", [], ["vegetable", "nature", "food", "aubergine"]], ["potato", "Potato", "🥔", [], ["food", "tuber", "vegatable", "starch"]], ["carrot", "Carrot", "🥕", [], ["vegetable", "food", "orange"]], ["corn", "Ear of Corn", "🌽", [], ["food", "vegetable", "plant"]], ["hot_pepper", "Hot Pepper", "🌶️", [], ["food", "spicy", "chilli", "chili"]], ["bell_pepper", "Bell Pepper", "🫑", [], ["fruit", "plant"]], ["cucumber", "Cucumber", "🥒", [], ["fruit", "food", "pickle"]], ["leafy_green", "Leafy Green", "🥬", [], ["food", "vegetable", "plant", "bok", "choy", "cabbage", "kale", "lettuce"]], ["broccoli", "Broccoli", "🥦", [], ["fruit", "food", "vegetable"]], ["garlic", "Garlic", "🧄", [], ["food", "spice", "cook"]], ["onion", "Onion", "🧅", [], ["cook", "food", "spice"]], ["peanuts", "Peanuts", "🥜", [], ["food", "nut"]], ["beans", "Beans", "🫘", [], ["food"]], ["chestnut", "Chestnut", "🌰", [], ["food", "squirrel"]], ["ginger_root", "Ginger Root", "🫚", [], ["spice", "yellow", "cooking", "gingerbread"]], ["pea_pod", "Pea Pod", "🫛", [], ["cozy", "green"]], ["bread", "Bread", "🍞", [], ["food", "wheat", "breakfast", "toast"]], ["croissant", "Croissant", "🥐", [], ["food", "bread", "french"]], ["baguette_bread", "Baguette Bread", "🥖", [], ["food", "french", "france", "bakery"]], ["flatbread", "Flatbread", "🫓", [], ["flour", "food", "bakery"]], ["pretzel", "Pretzel", "🥨", [], ["food", "bread", "twisted", "germany", "bakery"]], ["bagel", "Bagel", "🥯", [], ["food", "bread", "bakery", "schmear", "jewish"]], ["pancakes", "Pancakes", "🥞", [], ["food", "breakfast", "flapjacks", "hotcakes", "brunch"]], ["waffle", "Waffle", "🧇", [], ["food", "breakfast", "brunch"]], ["cheese_wedge", "Cheese Wedge", "🧀", [], ["food", "chadder", "swiss"]], ["meat_on_bone", "Meat on Bone", "🍖", [], ["good", "food", "drumstick"]], ["poultry_leg", "Poultry Leg", "🍗", [], ["food", "meat", "drumstick", "bird", "chicken", "turkey"]], ["cut_of_meat", "Cut of Meat", "🥩", [], ["food", "cow", "chop", "lambchop", "porkchop"]], ["bacon", "Bacon", "🥓", [], ["food", "breakfast", "pork", "pig", "meat", "brunch"]], ["hamburger", "Hamburger", "🍔", [], ["meat", "fast", "food", "beef", "cheeseburger", "mcdonalds", "burger", "king"]], ["fries", "French Fries", "🍟", [], ["chips", "snack", "fast", "food", "potato"]], ["pizza", "Pizza", "🍕", [], ["food", "party", "italy"]], ["hotdog", "Hot Dog", "🌭", [], ["hotdog", "food", "frankfurter", "america"]], ["sandwich", "Sandwich", "🥪", [], ["food", "lunch", "bread", "toast", "bakery"]], ["taco", "Taco", "🌮", [], ["food", "mexican"]], ["burrito", "Burrito", "🌯", [], ["food", "mexican"]], ["tamale", "Tamale", "🫔", [], ["food", "masa"]], ["stuffed_flatbread", "Stuffed Flatbread", "🥙", [], ["food", "gyro", "mediterranean"]], ["falafel", "Falafel", "🧆", [], ["food", "mediterranean"]], ["egg", "Egg", "🥚", [], ["food", "chicken", "breakfast"]], ["fried_egg", "Cooking", "🍳", ["cooking"], ["fried", "egg", "food", "breakfast", "kitchen", "skillet"]], ["shallow_pan_of_food", "Shallow Pan of Food", "🥘", [], ["cooking", "casserole", "paella", "skillet"]], ["stew", "Pot of Food", "🍲", [], ["stew", "meat", "soup", "hot"]], ["fondue", "Fondue", "🫕", [], ["cheese", "pot", "food"]], ["bowl_with_spoon", "Bowl with Spoon", "🥣", [], ["food", "breakfast", "cereal", "oatmeal", "porridge"]], ["green_salad", "Green Salad", "🥗", [], ["food", "healthy", "lettuce", "vegetable"]], ["popcorn", "Popcorn", "🍿", [], ["food", "movie", "theater", "films", "snack", "drama"]], ["butter", "Butter", "🧈", [], ["food", "cook"]], ["salt", "Salt", "🧂", [], ["condiment", "shaker"]], ["canned_food", "Canned Food", "🥫", [], ["soup", "tomatoes"]], ["bento", "Bento Box", "🍱", [], ["food", "japanese", "lunch"]], ["rice_cracker", "Rice Cracker", "🍘", [], ["food", "japanese", "snack"]], ["rice_ball", "Rice Ball", "🍙", [], ["food", "japanese"]], ["rice", "Cooked Rice", "🍚", [], ["food", "asian"]], ["curry", "Curry Rice", "🍛", [], ["food", "spicy", "hot", "indian"]], ["ramen", "Steaming Bowl", "🍜", [], ["ramen", "food", "japanese", "noodle", "chopsticks"]], ["spaghetti", "Spaghetti", "🍝", [], ["food", "italian", "pasta", "noodle"]], ["sweet_potato", "Roasted Sweet Potato", "🍠", [], ["food", "nature", "plant"]], ["oden", "Oden", "🍢", [], ["food", "japanese"]], ["sushi", "Sushi", "🍣", [], ["food", "fish", "japanese", "rice"]], ["fried_shrimp", "Fried Shrimp", "🍤", [], ["food", "animal", "appetizer", "summer"]], ["fish_cake", "Fish Cake with Swirl", "🍥", [], ["food", "japan", "sea", "beach", "narutomaki", "pink", "kamaboko", "surimi", "ramen"]], ["moon_cake", "Moon Cake", "🥮", [], ["food", "autumn", "dessert"]], ["dango", "Dango", "🍡", [], ["food", "dessert", "sweet", "japanese", "barbecue", "meat"]], ["dumpling", "Dumpling", "🥟", [], ["food", "empanada", "pierogi", "potsticker", "gyoza"]], ["fortune_cookie", "Fortune Cookie", "🥠", [], ["food", "prophecy", "dessert"]], ["takeout_box", "Takeout Box", "🥡", [], ["food", "leftovers"]], ["crab", "Crab", "🦀", [], ["animal", "crustacean"]], ["lobster", "Lobster", "🦞", [], ["animal", "nature", "bisque", "claws", "seafood"]], ["shrimp", "Shrimp", "🦐", [], ["animal", "ocean", "nature", "seafood"]], ["squid", "Squid", "🦑", [], ["animal", "nature", "ocean", "sea"]], ["oyster", "Oyster", "🦪", [], ["food"]], ["icecream", "Soft Ice Cream", "🍦", [], ["icecream", "food", "hot", "dessert", "summer"]], ["shaved_ice", "Shaved Ice", "🍧", [], ["hot", "dessert", "summer"]], ["ice_cream", "Ice Cream", "🍨", [], ["food", "hot", "dessert"]], ["doughnut", "Doughnut", "🍩", [], ["food", "dessert", "snack", "sweet", "donut"]], ["cookie", "Cookie", "🍪", [], ["food", "snack", "oreo", "chocolate", "sweet", "dessert"]], ["birthday", "Birthday Cake", "🎂", [], ["food", "dessert"]], ["cake", "Shortcake", "🍰", [], ["cake", "food", "dessert"]], ["cupcake", "Cupcake", "🧁", [], ["food", "dessert", "bakery", "sweet"]], ["pie", "Pie", "🥧", [], ["food", "dessert", "pastry"]], ["chocolate_bar", "Chocolate Bar", "🍫", [], ["food", "snack", "dessert", "sweet"]], ["candy", "Candy", "🍬", [], ["snack", "dessert", "sweet", "lolly"]], ["lollipop", "Lollipop", "🍭", [], ["food", "snack", "candy", "sweet"]], ["custard", "Custard", "🍮", [], ["dessert", "food"]], ["honey_pot", "Honey Pot", "🍯", [], ["bees", "sweet", "kitchen"]], ["baby_bottle", "Baby Bottle", "🍼", [], ["food", "container", "milk"]], ["glass_of_milk", "Glass of Milk", "🥛", [], ["beverage", "drink", "cow"]], ["coffee", "Hot Beverage", "☕", [], ["coffee", "caffeine", "latte", "espresso", "mug"]], ["teapot", "Teapot", "🫖", [], ["drink", "hot"]], ["tea", "Teacup Without Handle", "🍵", [], ["tea", "drink", "bowl", "breakfast", "green", "british"]], ["sake", "Sake", "🍶", [], ["wine", "drink", "drunk", "beverage", "japanese", "alcohol", "booze"]], ["champagne", "Bottle with Popping Cork", "🍾", [], ["champagne", "drink", "wine", "celebration"]], ["wine_glass", "Wine Glass", "🍷", [], ["drink", "beverage", "drunk", "alcohol", "booze"]], ["cocktail", "Cocktail Glass", "🍸", [], ["drink", "drunk", "alcohol", "beverage", "booze", "mojito"]], ["tropical_drink", "Tropical Drink", "🍹", [], ["beverage", "cocktail", "summer", "beach", "alcohol", "booze", "mojito"]], ["beer", "Beer Mug", "🍺", [], ["relax", "beverage", "drink", "drunk", "party", "pub", "summer", "alcohol", "booze"]], ["beers", "Clinking Beer Mugs", "🍻", [], ["beers", "relax", "beverage", "drink", "drunk", "party", "pub", "summer", "alcohol", "booze"]], ["clinking_glasses", "Clinking Glasses", "🥂", [], ["beverage", "drink", "party", "alcohol", "celebrate", "cheers", "wine", "champagne", "toast"]], ["tumbler_glass", "Tumbler Glass", "🥃", [], ["drink", "beverage", "drunk", "alcohol", "liquor", "booze", "bourbon", "scotch", "whisky", "shot"]], ["pouring_liquid", "Pouring Liquid", "🫗", [], ["cup", "water"]], ["cup_with_straw", "Cup with Straw", "🥤", [], ["drink", "soda"]], ["bubble_tea", "Bubble Tea", "🧋", [], ["taiwan", "boba", "milk", "straw"]], ["beverage_box", "Beverage Box", "🧃", [], ["drink"]], ["mate_drink", "Mate", "🧉", [], ["drink", "tea", "beverage"]], ["ice_cube", "Ice", "🧊", [], ["cube", "water", "cold"]], ["chopsticks", "Chopsticks", "🥢", [], ["food"]], ["knife_fork_plate", "Fork and Knife with Plate", "🍽️", [], ["food", "eat", "meal", "lunch", "dinner", "restaurant"]], ["fork_and_knife", "Fork and Knife", "🍴", [], ["cutlery", "kitchen"]], ["spoon", "Spoon", "🥄", [], ["cutlery", "kitchen", "tableware"]], ["hocho", "Hocho", "🔪", ["knife"], ["knife", "kitchen", "blade", "cutlery", "weapon"]], ["jar", "Jar", "🫙", [], ["container", "sauce"]], ["amphora", "Amphora", "🏺", [], ["vase", "jar"]], ["earth_africa", "Earth Globe Europe-Africa", "🌍", [], ["africa", "showing", "europe", "world", "international"]], ["earth_americas", "Earth Globe Americas", "🌎", [], ["showing", "world", "USA", "international"]], ["earth_asia", "Earth Globe Asia-Australia", "🌏", [], ["asia", "showing", "australia", "world", "east", "international"]], ["globe_with_meridians", "Globe with Meridians", "🌐", [], ["earth", "international", "world", "internet", "interweb", "i18n"]], ["world_map", "World Map", "🗺️", [], ["location", "direction"]], ["japan", "Map of Japan", "🗾", [], ["nation", "country", "japanese", "asia"]], ["compass", "Compass", "🧭", [], ["magnetic", "navigation", "orienteering"]], ["snow_capped_mountain", "Snow-Capped Mountain", "🏔️", [], ["snow", "capped", "photo", "nature", "environment", "winter", "cold"]], ["mountain", "Mountain", "⛰️", [], ["photo", "nature", "environment"]], ["volcano", "Volcano", "🌋", [], ["photo", "nature", "disaster"]], ["mount_fuji", "Mount Fuji", "🗻", [], ["photo", "mountain", "nature", "japanese"]], ["camping", "Camping", "🏕️", [], ["photo", "outdoors", "tent"]], ["beach_with_umbrella", "Beach with Umbrella", "🏖️", [], ["weather", "summer", "sunny", "sand", "mojito"]], ["desert", "Desert", "🏜️", [], ["photo", "warm", "saharah"]], ["desert_island", "Desert Island", "🏝️", [], ["photo", "tropical", "mojito"]], ["national_park", "National Park", "🏞️", [], ["photo", "environment", "nature"]], ["stadium", "Stadium", "🏟️", [], ["photo", "place", "sports", "concert", "venue"]], ["classical_building", "Classical Building", "🏛️", [], ["art", "culture", "history"]], ["building_construction", "Building Construction", "🏗️", [], ["wip", "working", "progress"]], ["bricks", "Brick", "🧱", [], ["bricks"]], ["rock", "Rock", "🪨", [], ["stone"]], ["wood", "Wood", "🪵", [], ["nature", "timber", "trunk"]], ["hut", "Hut", "🛖", [], ["house", "structure"]], ["house_buildings", "Houses", "🏘️", [], ["house", "buildings", "photo"]], ["derelict_house_building", "Derelict House", "🏚️", [], ["building", "abandon", "evict", "broken"]], ["house", "House", "🏠", [], ["building", "home"]], ["house_with_garden", "House with Garden", "🏡", [], ["home", "plant", "nature"]], ["office", "Office Building", "🏢", [], ["bureau", "work"]], ["post_office", "Japanese Post Office", "🏣", [], ["building", "envelope", "communication"]], ["european_post_office", "Post Office", "🏤", [], ["european", "building", "email"]], ["hospital", "Hospital", "🏥", [], ["building", "health", "surgery", "doctor"]], ["bank", "Bank", "🏦", [], ["building", "money", "sales", "cash", "business", "enterprise"]], ["hotel", "Hotel", "🏨", [], ["building", "accomodation", "checkin"]], ["love_hotel", "Love Hotel", "🏩", [], ["like", "affection", "dating"]], ["convenience_store", "Convenience Store", "🏪", [], ["building", "shopping", "groceries"]], ["school", "School", "🏫", [], ["building", "student", "education", "learn", "teach"]], ["department_store", "Department Store", "🏬", [], ["building", "shopping", "mall"]], ["factory", "Factory", "🏭", [], ["building", "industry", "pollution", "smoke"]], ["japanese_castle", "Japanese Castle", "🏯", [], ["photo", "building"]], ["european_castle", "Castle", "🏰", [], ["european", "building", "royalty", "history"]], ["wedding", "Wedding", "💒", [], ["love", "like", "affection", "couple", "marriage", "bride", "groom"]], ["tokyo_tower", "Tokyo Tower", "🗼", [], ["photo", "japanese"]], ["statue_of_liberty", "Statue of Liberty", "🗽", [], ["american", "newyork"]], ["church", "Church", "⛪", [], ["building", "religion", "christ"]], ["mosque", "Mosque", "🕌", [], ["islam", "worship", "minaret"]], ["hindu_temple", "Hindu Temple", "🛕", [], ["religion"]], ["synagogue", "Synagogue", "🕍", [], ["judaism", "worship", "temple", "jewish"]], ["shinto_shrine", "Shinto Shrine", "⛩️", [], ["temple", "japan", "kyoto"]], ["kaaba", "Kaaba", "🕋", [], ["mecca", "mosque", "islam"]], ["fountain", "Fountain", "⛲", [], ["photo", "summer", "water", "fresh"]], ["tent", "Tent", "⛺", [], ["photo", "camping", "outdoors"]], ["foggy", "Foggy", "🌁", [], ["photo", "mountain"]], ["night_with_stars", "Night with Stars", "🌃", [], ["evening", "city", "downtown"]], ["cityscape", "Cityscape", "🏙️", [], ["photo", "night", "life", "urban"]], ["sunrise_over_mountains", "Sunrise over Mountains", "🌄", [], ["view", "vacation", "photo"]], ["sunrise", "Sunrise", "🌅", [], ["morning", "view", "vacation", "photo"]], ["city_sunset", "Cityscape at Dusk", "🌆", [], ["city", "sunset", "photo", "evening", "sky", "buildings"]], ["city_sunrise", "Sunset", "🌇", [], ["city", "sunrise", "photo", "good", "morning", "dawn"]], ["bridge_at_night", "Bridge at Night", "🌉", [], ["photo", "sanfrancisco"]], ["hotsprings", "Hot Springs", "♨️", [], ["hotsprings", "bath", "warm", "relax"]], ["carousel_horse", "Carousel Horse", "🎠", [], ["photo", "carnival"]], ["playground_slide", "Playground Slide", "🛝", [], ["fun", "park"]], ["ferris_wheel", "Ferris Wheel", "🎡", [], ["photo", "carnival", "londoneye"]], ["roller_coaster", "Roller Coaster", "🎢", [], ["carnival", "playground", "photo", "fun"]], ["barber", "Barber Pole", "💈", [], ["hair", "salon", "style"]], ["circus_tent", "Circus Tent", "🎪", [], ["festival", "carnival", "party"]], ["steam_locomotive", "Locomotive", "🚂", [], ["steam", "transportation", "vehicle", "train"]], ["railway_car", "Railway Car", "🚃", [], ["transportation", "vehicle"]], ["bullettrain_side", "High-Speed Train", "🚄", [], ["bullettrain", "side", "high", "speed", "transportation", "vehicle"]], ["bullettrain_front", "Bullet Train", "🚅", [], ["bullettrain", "front", "transportation", "vehicle", "speed", "fast", "public", "travel"]], ["train2", "Train", "🚆", [], ["train2", "transportation", "vehicle"]], ["metro", "Metro", "🚇", [], ["transportation", "blue", "square", "mrt", "underground", "tube"]], ["light_rail", "Light Rail", "🚈", [], ["transportation", "vehicle"]], ["station", "Station", "🚉", [], ["transportation", "vehicle", "public"]], ["tram", "Tram", "🚊", [], ["transportation", "vehicle"]], ["monorail", "Monorail", "🚝", [], ["transportation", "vehicle"]], ["mountain_railway", "Mountain Railway", "🚞", [], ["transportation", "vehicle"]], ["train", "Tram Car", "🚋", [], ["train", "transportation", "vehicle", "carriage", "public", "travel"]], ["bus", "Bus", "🚌", [], ["car", "vehicle", "transportation"]], ["oncoming_bus", "Oncoming Bus", "🚍", [], ["vehicle", "transportation"]], ["trolleybus", "Trolleybus", "🚎", [], ["bart", "transportation", "vehicle"]], ["minibus", "Minibus", "🚐", [], ["vehicle", "car", "transportation"]], ["ambulance", "Ambulance", "🚑", [], ["health", "911", "hospital"]], ["fire_engine", "Fire Engine", "🚒", [], ["transportation", "cars", "vehicle"]], ["police_car", "Police Car", "🚓", [], ["vehicle", "cars", "transportation", "law", "legal", "enforcement"]], ["oncoming_police_car", "Oncoming Police Car", "🚔", [], ["vehicle", "law", "legal", "enforcement", "911"]], ["taxi", "Taxi", "🚕", [], ["uber", "vehicle", "cars", "transportation"]], ["oncoming_taxi", "Oncoming Taxi", "🚖", [], ["vehicle", "cars", "uber"]], ["car", "Automobile", "🚗", ["red_car"], ["car", "red", "transportation", "vehicle"]], ["oncoming_automobile", "Oncoming Automobile", "🚘", [], ["car", "vehicle", "transportation"]], ["blue_car", "Recreational Vehicle", "🚙", [], ["blue", "car", "sport", "utility", "transportation"]], ["pickup_truck", "Pickup Truck", "🛻", [], ["car", "transportation"]], ["truck", "Delivery Truck", "🚚", [], ["cars", "transportation"]], ["articulated_lorry", "Articulated Lorry", "🚛", [], ["vehicle", "cars", "transportation", "express"]], ["tractor", "Tractor", "🚜", [], ["vehicle", "car", "farming", "agriculture"]], ["racing_car", "Racing Car", "🏎️", [], ["sports", "race", "fast", "formula", "f1"]], ["racing_motorcycle", "Motorcycle", "🏍️", [], ["racing", "race", "sports", "fast"]], ["motor_scooter", "Motor Scooter", "🛵", [], ["vehicle", "vespa", "sasha"]], ["manual_wheelchair", "Manual Wheelchair", "🦽", [], ["accessibility"]], ["motorized_wheelchair", "Motorized Wheelchair", "🦼", [], ["accessibility"]], ["auto_rickshaw", "Auto Rickshaw", "🛺", [], ["move", "transportation"]], ["bike", "Bicycle", "🚲", [], ["bike", "sports", "exercise", "hipster"]], ["scooter", "Scooter", "🛴", [], ["kick", "vehicle", "razor"]], ["skateboard", "Skateboard", "🛹", [], ["board"]], ["roller_skate", "Roller Skate", "🛼", [], ["footwear", "sports"]], ["busstop", "Bus Stop", "🚏", [], ["busstop", "transportation", "wait"]], ["motorway", "Motorway", "🛣️", [], ["road", "cupertino", "interstate", "highway"]], ["railway_track", "Railway Track", "🛤️", [], ["train", "transportation"]], ["oil_drum", "Oil Drum", "🛢️", [], ["barrell"]], ["fuelpump", "Fuel Pump", "⛽", [], ["fuelpump", "gas", "station", "petroleum"]], ["wheel", "Wheel", "🛞", [], ["car", "transport"]], ["rotating_light", "Police Car Light", "🚨", [], ["rotating", "ambulance", "911", "emergency", "alert", "error", "pinged", "law", "legal"]], ["traffic_light", "Horizontal Traffic Light", "🚥", [], ["transportation", "signal"]], ["vertical_traffic_light", "Vertical Traffic Light", "🚦", [], ["transportation", "driving"]], ["octagonal_sign", "Stop Sign", "🛑", [], ["octagonal"]], ["construction", "Construction", "🚧", [], ["wip", "progress", "caution", "warning"]], ["anchor", "Anchor", "⚓", [], ["ship", "ferry", "sea", "boat"]], ["ring_buoy", "Ring Buoy", "🛟", [], ["life", "saver", "preserver"]], ["boat", "Sailboat", "⛵", ["sailboat"], ["boat", "ship", "summer", "transportation", "water", "sailing"]], ["canoe", "Canoe", "🛶", [], ["boat", "paddle", "water", "ship"]], ["speedboat", "Speedboat", "🚤", [], ["ship", "transportation", "vehicle", "summer"]], ["passenger_ship", "Passenger Ship", "🛳️", [], ["yacht", "cruise", "ferry"]], ["ferry", "Ferry", "⛴️", [], ["boat", "ship", "yacht"]], ["motor_boat", "Motor Boat", "🛥️", [], ["ship"]], ["ship", "Ship", "🚢", [], ["transportation", "titanic", "deploy"]], ["airplane", "Airplane", "✈️", [], ["vehicle", "transportation", "flight", "fly"]], ["small_airplane", "Small Airplane", "🛩️", [], ["flight", "transportation", "fly", "vehicle"]], ["airplane_departure", "Airplane Departure", "🛫", [], ["airport", "flight", "landing"]], ["airplane_arriving", "Airplane Arrival", "🛬", [], ["arriving", "airport", "flight", "boarding"]], ["parachute", "Parachute", "🪂", [], ["fly", "glide"]], ["seat", "Seat", "💺", [], ["sit", "airplane", "transport", "bus", "flight", "fly"]], ["helicopter", "Helicopter", "🚁", [], ["transportation", "vehicle", "fly"]], ["suspension_railway", "Suspension Railway", "🚟", [], ["vehicle", "transportation"]], ["mountain_cableway", "Mountain Cableway", "🚠", [], ["transportation", "vehicle", "ski"]], ["aerial_tramway", "Aerial Tramway", "🚡", [], ["transportation", "vehicle", "ski"]], ["satellite", "Satellite", "🛰️", [], ["communication", "gps", "orbit", "spaceflight", "NASA", "ISS"]], ["rocket", "Rocket", "🚀", [], ["launch", "ship", "staffmode", "NASA", "outer", "space", "fly"]], ["flying_saucer", "Flying Saucer", "🛸", [], ["transportation", "vehicle", "ufo"]], ["bellhop_bell", "Bellhop Bell", "🛎️", [], ["service"]], ["luggage", "Luggage", "🧳", [], ["packing", "travel"]], ["hourglass", "Hourglass", "⌛", [], ["done", "time", "clock", "oldschool", "limit", "exam", "quiz", "test"]], ["hourglass_flowing_sand", "Hourglass Not Done", "⏳", [], ["flowing", "sand", "oldschool", "time", "countdown"]], ["watch", "Watch", "⌚", [], ["time", "accessories"]], ["alarm_clock", "Alarm Clock", "⏰", [], ["time", "wake"]], ["stopwatch", "Stopwatch", "⏱️", [], ["time", "deadline"]], ["timer_clock", "Timer Clock", "⏲️", [], ["alarm"]], ["mantelpiece_clock", "Mantelpiece Clock", "🕰️", [], ["time"]], ["clock12", "Twelve O’clock", "🕛", [], ["clock12", "o", "clock", "12", "00:00", "0000", "12:00", "1200", "time", "noon", "midnight", "midday", "late", "early", "schedule"]], ["clock1230", "Twelve-Thirty", "🕧", [], ["clock1230", "twelve", "thirty", "00:30", "0030", "12:30", "1230", "time", "late", "early", "schedule"]], ["clock1", "One O’clock", "🕐", [], ["clock1", "o", "clock", "1", "1:00", "100", "13:00", "1300", "time", "late", "early", "schedule"]], ["clock130", "One-Thirty", "🕜", [], ["clock130", "one", "thirty", "1:30", "130", "13:30", "1330", "time", "late", "early", "schedule"]], ["clock2", "Two O’clock", "🕑", [], ["clock2", "o", "clock", "2", "2:00", "200", "14:00", "1400", "time", "late", "early", "schedule"]], ["clock230", "Two-Thirty", "🕝", [], ["clock230", "two", "thirty", "2:30", "230", "14:30", "1430", "time", "late", "early", "schedule"]], ["clock3", "Three O’clock", "🕒", [], ["clock3", "o", "clock", "3", "3:00", "300", "15:00", "1500", "time", "late", "early", "schedule"]], ["clock330", "Three-Thirty", "🕞", [], ["clock330", "three", "thirty", "3:30", "330", "15:30", "1530", "time", "late", "early", "schedule"]], ["clock4", "Four O’clock", "🕓", [], ["clock4", "o", "clock", "4", "4:00", "400", "16:00", "1600", "time", "late", "early", "schedule"]], ["clock430", "Four-Thirty", "🕟", [], ["clock430", "four", "thirty", "4:30", "430", "16:30", "1630", "time", "late", "early", "schedule"]], ["clock5", "Five O’clock", "🕔", [], ["clock5", "o", "clock", "5", "5:00", "500", "17:00", "1700", "time", "late", "early", "schedule"]], ["clock530", "Five-Thirty", "🕠", [], ["clock530", "five", "thirty", "5:30", "530", "17:30", "1730", "time", "late", "early", "schedule"]], ["clock6", "Six O’clock", "🕕", [], ["clock6", "o", "clock", "6", "6:00", "600", "18:00", "1800", "time", "late", "early", "schedule", "dawn", "dusk"]], ["clock630", "Six-Thirty", "🕡", [], ["clock630", "six", "thirty", "6:30", "630", "18:30", "1830", "time", "late", "early", "schedule"]], ["clock7", "Seven O’clock", "🕖", [], ["clock7", "o", "clock", "7", "7:00", "700", "19:00", "1900", "time", "late", "early", "schedule"]], ["clock730", "Seven-Thirty", "🕢", [], ["clock730", "seven", "thirty", "7:30", "730", "19:30", "1930", "time", "late", "early", "schedule"]], ["clock8", "Eight O’clock", "🕗", [], ["clock8", "o", "clock", "8", "8:00", "800", "20:00", "2000", "time", "late", "early", "schedule"]], ["clock830", "Eight-Thirty", "🕣", [], ["clock830", "eight", "thirty", "8:30", "830", "20:30", "2030", "time", "late", "early", "schedule"]], ["clock9", "Nine O’clock", "🕘", [], ["clock9", "o", "clock", "9", "9:00", "900", "21:00", "2100", "time", "late", "early", "schedule"]], ["clock930", "Nine-Thirty", "🕤", [], ["clock930", "nine", "thirty", "9:30", "930", "21:30", "2130", "time", "late", "early", "schedule"]], ["clock10", "Ten O’clock", "🕙", [], ["clock10", "o", "clock", "10", "10:00", "1000", "22:00", "2200", "time", "late", "early", "schedule"]], ["clock1030", "Ten-Thirty", "🕥", [], ["clock1030", "ten", "thirty", "10:30", "1030", "22:30", "2230", "time", "late", "early", "schedule"]], ["clock11", "Eleven O’clock", "🕚", [], ["clock11", "o", "clock", "11", "11:00", "1100", "23:00", "2300", "time", "late", "early", "schedule"]], ["clock1130", "Eleven-Thirty", "🕦", [], ["clock1130", "eleven", "thirty", "11:30", "1130", "23:30", "2330", "time", "late", "early", "schedule"]], ["new_moon", "New Moon", "🌑", [], ["nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["waxing_crescent_moon", "Waxing Crescent Moon", "🌒", [], ["nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["first_quarter_moon", "First Quarter Moon", "🌓", [], ["nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["moon", "Waxing Gibbous Moon", "🌔", ["waxing_gibbous_moon"], ["nature", "night", "sky", "gray", "twilight", "planet", "space", "evening", "sleep"]], ["full_moon", "Full Moon", "🌕", [], ["nature", "yellow", "twilight", "planet", "space", "night", "evening", "sleep"]], ["waning_gibbous_moon", "Waning Gibbous Moon", "🌖", [], ["nature", "twilight", "planet", "space", "night", "evening", "sleep", "waxing"]], ["last_quarter_moon", "Last Quarter Moon", "🌗", [], ["nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["waning_crescent_moon", "Waning Crescent Moon", "🌘", [], ["nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["crescent_moon", "Crescent Moon", "🌙", [], ["night", "sleep", "sky", "evening", "magic"]], ["new_moon_with_face", "New Moon Face", "🌚", [], ["with", "nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["first_quarter_moon_with_face", "First Quarter Moon Face", "🌛", [], ["with", "nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["last_quarter_moon_with_face", "Last Quarter Moon Face", "🌜", [], ["with", "nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["thermometer", "Thermometer", "🌡️", [], ["weather", "temperature", "hot", "cold"]], ["sunny", "Sun", "☀️", [], ["sunny", "weather", "nature", "brightness", "summer", "beach", "spring"]], ["full_moon_with_face", "Full Moon Face", "🌝", [], ["with", "nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["sun_with_face", "Sun with Face", "🌞", [], ["nature", "morning", "sky"]], ["ringed_planet", "Ringed Planet", "🪐", [], ["outerspace"]], ["star", "Star", "⭐", [], ["night", "yellow"]], ["star2", "Glowing Star", "🌟", [], ["star2", "night", "sparkle", "awesome", "good", "magic"]], ["stars", "Shooting Star", "🌠", [], ["stars", "night", "photo"]], ["milky_way", "Milky Way", "🌌", [], ["photo", "space", "stars"]], ["cloud", "Cloud", "☁️", [], ["weather", "sky"]], ["partly_sunny", "Sun Behind Cloud", "⛅", [], ["partly", "sunny", "weather", "nature", "cloudy", "morning", "fall", "spring"]], ["thunder_cloud_and_rain", "Cloud with Lightning and Rain", "⛈️", [], ["thunder", "weather"]], ["mostly_sunny", "Sun Behind Small Cloud", "🌤️", ["sun_small_cloud"], ["mostly", "sunny", "weather"]], ["barely_sunny", "Sun Behind Large Cloud", "🌥️", ["sun_behind_cloud"], ["barely", "sunny", "weather"]], ["partly_sunny_rain", "Sun Behind Rain Cloud", "🌦️", ["sun_behind_rain_cloud"], ["partly", "sunny", "weather"]], ["rain_cloud", "Cloud with Rain", "🌧️", [], ["weather"]], ["snow_cloud", "Cloud with Snow", "🌨️", [], ["weather"]], ["lightning", "Cloud with Lightning", "🌩️", ["lightning_cloud"], ["weather", "thunder"]], ["tornado", "Tornado", "🌪️", ["tornado_cloud"], ["cloud", "weather", "cyclone", "twister"]], ["fog", "Fog", "🌫️", [], ["weather"]], ["wind_blowing_face", "Wind Face", "🌬️", [], ["blowing", "gust", "air"]], ["cyclone", "Cyclone", "🌀", [], ["weather", "swirl", "blue", "cloud", "vortex", "spiral", "whirlpool", "spin", "tornado", "hurricane", "typhoon"]], ["rainbow", "Rainbow", "🌈", [], ["nature", "happy", "unicorn", "face", "photo", "sky", "spring"]], ["closed_umbrella", "Closed Umbrella", "🌂", [], ["weather", "rain", "drizzle"]], ["umbrella", "Umbrella", "☂️", [], ["weather", "spring"]], ["umbrella_with_rain_drops", "Umbrella with Rain Drops", "☔", [], ["rainy", "weather", "spring"]], ["umbrella_on_ground", "Umbrella on Ground", "⛱️", [], ["weather", "summer"]], ["zap", "High Voltage", "⚡", [], ["zap", "thunder", "weather", "lightning", "bolt", "fast"]], ["snowflake", "Snowflake", "❄️", [], ["winter", "season", "cold", "weather", "christmas", "xmas"]], ["snowman", "Snowman", "☃️", [], ["winter", "season", "cold", "weather", "christmas", "xmas", "frozen"]], ["snowman_without_snow", "Snowman Without Snow", "⛄", [], ["winter", "season", "cold", "weather", "christmas", "xmas", "frozen"]], ["comet", "Comet", "☄️", [], ["space"]], ["fire", "Fire", "🔥", [], ["hot", "cook", "flame"]], ["droplet", "Droplet", "💧", [], ["water", "drip", "faucet", "spring"]], ["ocean", "Water Wave", "🌊", [], ["ocean", "sea", "nature", "tsunami", "disaster"]], ["jack_o_lantern", "Jack-O-Lantern", "🎃", [], ["jack", "o", "lantern", "halloween", "light", "pumpkin", "creepy", "fall"]], ["christmas_tree", "Christmas Tree", "🎄", [], ["festival", "vacation", "december", "xmas", "celebration"]], ["fireworks", "Fireworks", "🎆", [], ["photo", "festival", "carnival", "congratulations"]], ["sparkler", "Sparkler", "🎇", [], ["stars", "night", "shine"]], ["firecracker", "Firecracker", "🧨", [], ["dynamite", "boom", "explode", "explosion", "explosive"]], ["sparkles", "Sparkles", "✨", [], ["stars", "shine", "shiny", "cool", "awesome", "good", "magic"]], ["balloon", "Balloon", "🎈", [], ["party", "celebration", "birthday", "circus"]], ["tada", "Party Popper", "🎉", ["party_popper"], ["tada", "congratulations", "birthday", "magic", "circus", "celebration"]], ["confetti_ball", "Confetti Ball", "🎊", [], ["festival", "party", "birthday", "circus"]], ["tanabata_tree", "Tanabata Tree", "🎋", [], ["plant", "nature", "branch", "summer", "bamboo", "wish", "star", "festival", "tanzaku"]], ["bamboo", "Pine Decoration", "🎍", [], ["bamboo", "japanese", "plant", "nature", "vegetable", "panda", "new", "years"]], ["dolls", "Japanese Dolls", "🎎", [], ["toy", "kimono"]], ["flags", "Carp Streamer", "🎏", [], ["flags", "fish", "japanese", "koinobori", "banner"]], ["wind_chime", "Wind Chime", "🎐", [], ["nature", "ding", "spring", "bell"]], ["rice_scene", "Moon Viewing Ceremony", "🎑", [], ["rice", "scene", "photo", "japan", "asia", "tsukimi"]], ["red_envelope", "Red Envelope", "🧧", [], ["gift"]], ["ribbon", "Ribbon", "🎀", [], ["decoration", "pink", "girl", "bowtie"]], ["gift", "Wrapped Gift", "🎁", [], ["present", "birthday", "christmas", "xmas"]], ["reminder_ribbon", "Reminder Ribbon", "🎗️", [], ["sports", "cause", "support", "awareness"]], ["admission_tickets", "Admission Tickets", "🎟️", [], ["sports", "concert", "entrance"]], ["ticket", "Ticket", "🎫", [], ["event", "concert", "pass"]], ["medal", "Military Medal", "🎖️", [], ["award", "winning", "army"]], ["trophy", "Trophy", "🏆", [], ["win", "award", "contest", "place", "ftw", "ceremony"]], ["sports_medal", "Sports Medal", "🏅", [], ["award", "winning"]], ["first_place_medal", "1st Place Medal", "🥇", [], ["first", "award", "winning"]], ["second_place_medal", "2nd Place Medal", "🥈", [], ["second", "award"]], ["third_place_medal", "3rd Place Medal", "🥉", [], ["third", "award"]], ["soccer", "Soccer Ball", "⚽", [], ["sports", "football"]], ["baseball", "Baseball", "⚾", [], ["sports", "balls"]], ["softball", "Softball", "🥎", [], ["sports", "balls"]], ["basketball", "Basketball", "🏀", [], ["sports", "balls", "NBA"]], ["volleyball", "Volleyball", "🏐", [], ["sports", "balls"]], ["football", "American Football", "🏈", [], ["sports", "balls", "NFL"]], ["rugby_football", "Rugby Football", "🏉", [], ["sports", "team"]], ["tennis", "Tennis", "🎾", [], ["sports", "balls", "green"]], ["flying_disc", "Flying Disc", "🥏", [], ["sports", "frisbee", "ultimate"]], ["bowling", "Bowling", "🎳", [], ["sports", "fun", "play"]], ["cricket_bat_and_ball", "Cricket Game", "🏏", [], ["bat", "and", "ball", "sports"]], ["field_hockey_stick_and_ball", "Field Hockey", "🏑", [], ["stick", "and", "ball", "sports"]], ["ice_hockey_stick_and_puck", "Ice Hockey", "🏒", [], ["stick", "and", "puck", "sports"]], ["lacrosse", "Lacrosse", "🥍", [], ["sports", "ball", "stick"]], ["table_tennis_paddle_and_ball", "Ping Pong", "🏓", [], ["table", "tennis", "paddle", "and", "ball", "sports", "pingpong"]], ["badminton_racquet_and_shuttlecock", "Badminton", "🏸", [], ["racquet", "and", "shuttlecock", "sports"]], ["boxing_glove", "Boxing Glove", "🥊", [], ["sports", "fighting"]], ["martial_arts_uniform", "Martial Arts Uniform", "🥋", [], ["judo", "karate", "taekwondo"]], ["goal_net", "Goal Net", "🥅", [], ["sports"]], ["golf", "Flag in Hole", "⛳", [], ["golf", "sports", "business", "summer"]], ["ice_skate", "Ice Skate", "⛸️", [], ["sports"]], ["fishing_pole_and_fish", "Fishing Pole", "🎣", [], ["and", "fish", "food", "hobby", "summer"]], ["diving_mask", "Diving Mask", "🤿", [], ["sport", "ocean"]], ["running_shirt_with_sash", "Running Shirt", "🎽", [], ["with", "sash", "play", "pageant"]], ["ski", "Skis", "🎿", [], ["ski", "sports", "winter", "cold", "snow"]], ["sled", "Sled", "🛷", [], ["sleigh", "luge", "toboggan"]], ["curling_stone", "Curling Stone", "🥌", [], ["sports"]], ["dart", "Bullseye", "🎯", [], ["dart", "direct", "hit", "game", "play", "bar", "target"]], ["yo-yo", "Yo-Yo", "🪀", [], ["yo", "toy"]], ["kite", "Kite", "🪁", [], ["wind", "fly"]], ["gun", "Pistol", "🔫", [], ["gun", "violence", "weapon", "revolver"]], ["8ball", "Billiards", "🎱", [], ["8ball", "pool", "8", "ball", "hobby", "game", "luck", "magic"]], ["crystal_ball", "Crystal Ball", "🔮", [], ["disco", "party", "magic", "circus", "fortune", "teller"]], ["magic_wand", "Magic Wand", "🪄", [], ["supernature", "power"]], ["video_game", "Video Game", "🎮", [], ["play", "console", "PS4", "controller"]], ["joystick", "Joystick", "🕹️", [], ["game", "play"]], ["slot_machine", "Slot Machine", "🎰", [], ["bet", "gamble", "vegas", "fruit", "luck", "casino"]], ["game_die", "Game Die", "🎲", [], ["dice", "random", "tabletop", "play", "luck"]], ["jigsaw", "Puzzle Piece", "🧩", [], ["jigsaw", "interlocking"]], ["teddy_bear", "Teddy Bear", "🧸", [], ["plush", "stuffed"]], ["pinata", "Pinata", "🪅", [], ["mexico", "candy", "celebration"]], ["mirror_ball", "Mirror Ball", "🪩", [], ["disco", "dance", "party"]], ["nesting_dolls", "Nesting Dolls", "🪆", [], ["matryoshka", "toy"]], ["spades", "Spade Suit", "♠️", [], ["spades", "poker", "cards", "suits", "magic"]], ["hearts", "Heart Suit", "♥️", [], ["hearts", "poker", "cards", "magic", "suits"]], ["diamonds", "Diamond Suit", "♦️", [], ["diamonds", "poker", "cards", "magic", "suits"]], ["clubs", "Club Suit", "♣️", [], ["clubs", "poker", "cards", "magic", "suits"]], ["chess_pawn", "Chess Pawn", "♟️", [], ["expendable"]], ["black_joker", "Joker", "🃏", [], ["black", "poker", "cards", "game", "play", "magic"]], ["mahjong", "Mahjong Red Dragon", "🀄", [], ["game", "play", "chinese", "kanji"]], ["flower_playing_cards", "Flower Playing Cards", "🎴", [], ["game", "sunset", "red"]], ["performing_arts", "Performing Arts", "🎭", [], ["acting", "theater", "drama"]], ["frame_with_picture", "Framed Picture", "🖼️", [], ["frame", "with", "photography"]], ["art", "Artist Palette", "🎨", [], ["art", "design", "paint", "draw", "colors"]], ["thread", "Thread", "🧵", [], ["needle", "sewing", "spool", "string"]], ["sewing_needle", "Sewing Needle", "🪡", [], ["stitches"]], ["yarn", "Yarn", "🧶", [], ["ball", "crochet", "knit"]], ["knot", "Knot", "🪢", [], ["rope", "scout"]], ["eyeglasses", "Glasses", "👓", [], ["eyeglasses", "fashion", "accessories", "eyesight", "nerdy", "dork", "geek"]], ["dark_sunglasses", "Sunglasses", "🕶️", [], ["dark", "face", "cool", "accessories"]], ["goggles", "Goggles", "🥽", [], ["eyes", "protection", "safety"]], ["lab_coat", "Lab Coat", "🥼", [], ["doctor", "experiment", "scientist", "chemist"]], ["safety_vest", "Safety Vest", "🦺", [], ["protection"]], ["necktie", "Necktie", "👔", [], ["shirt", "suitup", "formal", "fashion", "cloth", "business"]], ["shirt", "T-Shirt", "👕", ["tshirt"], ["shirt", "tshirt", "t", "fashion", "cloth", "casual", "tee"]], ["jeans", "Jeans", "👖", [], ["fashion", "shopping"]], ["scarf", "Scarf", "🧣", [], ["neck", "winter", "clothes"]], ["gloves", "Gloves", "🧤", [], ["hands", "winter", "clothes"]], ["coat", "Coat", "🧥", [], ["jacket"]], ["socks", "Socks", "🧦", [], ["stockings", "clothes"]], ["dress", "Dress", "👗", [], ["clothes", "fashion", "shopping"]], ["kimono", "Kimono", "👘", [], ["dress", "fashion", "women", "female", "japanese"]], ["sari", "Sari", "🥻", [], ["dress"]], ["one-piece_swimsuit", "One-Piece Swimsuit", "🩱", [], ["one", "piece", "fashion"]], ["briefs", "Briefs", "🩲", [], ["clothing"]], ["shorts", "Shorts", "🩳", [], ["clothing"]], ["bikini", "Bikini", "👙", [], ["swimming", "female", "woman", "girl", "fashion", "beach", "summer"]], ["womans_clothes", "Womans Clothes", "👚", [], ["woman", "s", "fashion", "shopping", "bags", "female"]], ["folding_hand_fan", "Folding Hand Fan", "🪭", [], ["flamenco", "hot"]], ["purse", "Purse", "👛", [], ["fashion", "accessories", "money", "sales", "shopping"]], ["handbag", "Handbag", "👜", [], ["fashion", "accessory", "accessories", "shopping"]], ["pouch", "Pouch", "👝", [], ["clutch", "bag", "accessories", "shopping"]], ["shopping_bags", "Shopping Bags", "🛍️", [], ["mall", "buy", "purchase"]], ["school_satchel", "Backpack", "🎒", [], ["school", "satchel", "student", "education", "bag"]], ["thong_sandal", "Thong Sandal", "🩴", [], ["footwear", "summer"]], ["mans_shoe", "Mans Shoe", "👞", ["shoe"], ["man", "s", "fashion", "male"]], ["athletic_shoe", "Running Shoe", "👟", [], ["athletic", "shoes", "sports", "sneakers"]], ["hiking_boot", "Hiking Boot", "🥾", [], ["backpacking", "camping"]], ["womans_flat_shoe", "Flat Shoe", "🥿", [], ["womans", "ballet", "slip", "on", "slipper"]], ["high_heel", "High-Heeled Shoe", "👠", [], ["high", "heel", "heeled", "fashion", "shoes", "female", "pumps", "stiletto"]], ["sandal", "Womans Sandal", "👡", [], ["woman", "s", "shoes", "fashion", "flip", "flops"]], ["ballet_shoes", "Ballet Shoes", "🩰", [], ["dance"]], ["boot", "Womans Boots", "👢", [], ["boot", "woman", "s", "shoes", "fashion"]], ["hair_pick", "Hair Pick", "🪮", [], ["afro", "comb"]], ["crown", "Crown", "👑", [], ["king", "kod", "leader", "royalty", "lord"]], ["womans_hat", "Womans Hat", "👒", [], ["woman", "s", "fashion", "accessories", "female", "lady", "spring"]], ["tophat", "Top Hat", "🎩", [], ["tophat", "magic", "gentleman", "classy", "circus"]], ["mortar_board", "Graduation Cap", "🎓", [], ["mortar", "board", "school", "college", "degree", "university", "hat", "legal", "learn", "education"]], ["billed_cap", "Billed Cap", "🧢", [], ["baseball"]], ["military_helmet", "Military Helmet", "🪖", [], ["army", "protection"]], ["helmet_with_white_cross", "Rescue Worker’s Helmet", "⛑️", [], ["with", "white", "cross", "worker", "s", "construction", "build"]], ["prayer_beads", "Prayer Beads", "📿", [], ["dhikr", "religious"]], ["lipstick", "Lipstick", "💄", [], ["female", "girl", "fashion", "woman"]], ["ring", "Ring", "💍", [], ["wedding", "propose", "marriage", "valentines", "diamond", "fashion", "jewelry", "gem", "engagement"]], ["gem", "Gem Stone", "💎", [], ["blue", "ruby", "diamond", "jewelry"]], ["mute", "Muted Speaker", "🔇", [], ["mute", "sound", "volume", "silence", "quiet"]], ["speaker", "Speaker", "🔈", [], ["low", "volume", "sound", "silence", "broadcast"]], ["sound", "Speaker Medium Volume", "🔉", [], ["sound", "broadcast"]], ["loud_sound", "Speaker High Volume", "🔊", [], ["loud", "sound", "noise", "noisy", "broadcast"]], ["loudspeaker", "Loudspeaker", "📢", [], ["volume", "sound"]], ["mega", "Megaphone", "📣", [], ["mega", "sound", "speaker", "volume"]], ["postal_horn", "Postal Horn", "📯", [], ["instrument", "music"]], ["bell", "Bell", "🔔", [], ["sound", "notification", "christmas", "xmas", "chime"]], ["no_bell", "Bell with Slash", "🔕", [], ["no", "sound", "volume", "mute", "quiet", "silent"]], ["musical_score", "Musical Score", "🎼", [], ["treble", "clef", "compose"]], ["musical_note", "Musical Note", "🎵", [], ["score", "tone", "sound"]], ["notes", "Musical Notes", "🎶", [], ["music", "score"]], ["studio_microphone", "Studio Microphone", "🎙️", [], ["sing", "recording", "artist", "talkshow"]], ["level_slider", "Level Slider", "🎚️", [], ["scale"]], ["control_knobs", "Control Knobs", "🎛️", [], ["dial"]], ["microphone", "Microphone", "🎤", [], ["sound", "music", "PA", "sing", "talkshow"]], ["headphones", "Headphone", "🎧", [], ["headphones", "music", "score", "gadgets"]], ["radio", "Radio", "📻", [], ["communication", "music", "podcast", "program"]], ["saxophone", "Saxophone", "🎷", [], ["music", "instrument", "jazz", "blues"]], ["accordion", "Accordion", "🪗", [], ["music"]], ["guitar", "Guitar", "🎸", [], ["music", "instrument"]], ["musical_keyboard", "Musical Keyboard", "🎹", [], ["piano", "instrument", "compose"]], ["trumpet", "Trumpet", "🎺", [], ["music", "brass"]], ["violin", "Violin", "🎻", [], ["music", "instrument", "orchestra", "symphony"]], ["banjo", "Banjo", "🪕", [], ["music", "instructment"]], ["drum_with_drumsticks", "Drum", "🥁", [], ["with", "drumsticks", "music", "instrument", "snare"]], ["long_drum", "Long Drum", "🪘", [], ["music"]], ["maracas", "Maracas", "🪇", [], ["music", "instrument", "percussion"]], ["flute", "Flute", "🪈", [], ["bamboo", "music", "instrument", "pied", "piper"]], ["iphone", "Mobile Phone", "📱", [], ["iphone", "technology", "apple", "gadgets", "dial"]], ["calling", "Mobile Phone with Arrow", "📲", [], ["calling", "iphone", "incoming"]], ["phone", "Telephone", "☎️", ["telephone"], ["phone", "technology", "communication", "dial"]], ["telephone_receiver", "Telephone Receiver", "📞", [], ["technology", "communication", "dial"]], ["pager", "Pager", "📟", [], ["bbcall", "oldschool", "90s"]], ["fax", "Fax Machine", "📠", [], ["communication", "technology"]], ["battery", "Battery", "🔋", [], ["power", "energy", "sustain"]], ["low_battery", "Low Battery", "🪫", [], ["drained", "dead"]], ["electric_plug", "Electric Plug", "🔌", [], ["charger", "power"]], ["computer", "Laptop", "💻", [], ["computer", "technology", "screen", "display", "monitor"]], ["desktop_computer", "Desktop Computer", "🖥️", [], ["technology", "computing", "screen"]], ["printer", "Printer", "🖨️", [], ["paper", "ink"]], ["keyboard", "Keyboard", "⌨️", [], ["technology", "computer", "type", "input", "text"]], ["three_button_mouse", "Computer Mouse", "🖱️", [], ["three", "button", "click"]], ["trackball", "Trackball", "🖲️", [], ["technology", "trackpad"]], ["minidisc", "Minidisc", "💽", [], ["computer", "disk", "technology", "record", "data", "90s"]], ["floppy_disk", "Floppy Disk", "💾", [], ["oldschool", "technology", "save", "90s", "80s"]], ["cd", "Optical Disc", "💿", [], ["cd", "disk", "technology", "dvd", "90s"]], ["dvd", "Dvd", "📀", [], ["cd", "disk", "disc"]], ["abacus", "Abacus", "🧮", [], ["calculation"]], ["movie_camera", "Movie Camera", "🎥", [], ["film", "record"]], ["film_frames", "Film Frames", "🎞️", [], ["movie"]], ["film_projector", "Film Projector", "📽️", [], ["video", "tape", "record", "movie"]], ["clapper", "Clapper Board", "🎬", [], ["movie", "film", "record"]], ["tv", "Television", "📺", [], ["tv", "technology", "program", "oldschool", "show"]], ["camera", "Camera", "📷", [], ["gadgets", "photography"]], ["camera_with_flash", "Camera with Flash", "📸", [], ["photography", "gadgets"]], ["video_camera", "Video Camera", "📹", [], ["film", "record"]], ["vhs", "Videocassette", "📼", [], ["vhs", "record", "video", "oldschool", "90s", "80s"]], ["mag", "Magnifying Glass Tilted Left", "🔍", [], ["mag", "search", "zoom", "find", "detective"]], ["mag_right", "Magnifying Glass Tilted Right", "🔎", [], ["mag", "search", "zoom", "find", "detective"]], ["candle", "Candle", "🕯️", [], ["fire", "wax"]], ["bulb", "Light Bulb", "💡", [], ["electricity", "idea"]], ["flashlight", "Flashlight", "🔦", [], ["dark", "camping", "sight", "night"]], ["izakaya_lantern", "Izakaya Lantern", "🏮", ["lantern"], ["red", "paper", "light", "halloween", "spooky"]], ["diya_lamp", "Diya Lamp", "🪔", [], ["lighting"]], ["notebook_with_decorative_cover", "Notebook with Decorative Cover", "📔", [], ["classroom", "notes", "record", "paper", "study"]], ["closed_book", "Closed Book", "📕", [], ["read", "library", "knowledge", "textbook", "learn"]], ["book", "Open Book", "📖", ["open_book"], ["read", "library", "knowledge", "literature", "learn", "study"]], ["green_book", "Green Book", "📗", [], ["read", "library", "knowledge", "study"]], ["blue_book", "Blue Book", "📘", [], ["read", "library", "knowledge", "learn", "study"]], ["orange_book", "Orange Book", "📙", [], ["read", "library", "knowledge", "textbook", "study"]], ["books", "Books", "📚", [], ["literature", "library", "study"]], ["notebook", "Notebook", "📓", [], ["stationery", "record", "notes", "paper", "study"]], ["ledger", "Ledger", "📒", [], ["notes", "paper"]], ["page_with_curl", "Page with Curl", "📃", [], ["documents", "office", "paper"]], ["scroll", "Scroll", "📜", [], ["documents", "ancient", "history", "paper"]], ["page_facing_up", "Page Facing Up", "📄", [], ["documents", "office", "paper", "information"]], ["newspaper", "Newspaper", "📰", [], ["press", "headline"]], ["rolled_up_newspaper", "Rolled-Up Newspaper", "🗞️", [], ["rolled", "up", "press", "headline"]], ["bookmark_tabs", "Bookmark Tabs", "📑", [], ["favorite", "save", "order", "tidy"]], ["bookmark", "Bookmark", "🔖", [], ["favorite", "label", "save"]], ["label", "Label", "🏷️", [], ["sale", "tag"]], ["moneybag", "Money Bag", "💰", [], ["moneybag", "dollar", "payment", "coins", "sale"]], ["coin", "Coin", "🪙", [], ["money", "currency"]], ["yen", "Yen Banknote", "💴", [], ["money", "sales", "japanese", "dollar", "currency"]], ["dollar", "Dollar Banknote", "💵", [], ["money", "sales", "bill", "currency"]], ["euro", "Euro Banknote", "💶", [], ["money", "sales", "dollar", "currency"]], ["pound", "Pound Banknote", "💷", [], ["british", "sterling", "money", "sales", "bills", "uk", "england", "currency"]], ["money_with_wings", "Money with Wings", "💸", [], ["dollar", "bills", "payment", "sale"]], ["credit_card", "Credit Card", "💳", [], ["money", "sales", "dollar", "bill", "payment", "shopping"]], ["receipt", "Receipt", "🧾", [], ["accounting", "expenses"]], ["chart", "Chart Increasing with Yen", "💹", [], ["green", "square", "graph", "presentation", "stats"]], ["email", "Envelope", "✉️", ["envelope"], ["email", "letter", "postal", "inbox", "communication"]], ["e-mail", "E-Mail", "📧", [], ["e", "mail", "communication", "inbox"]], ["incoming_envelope", "Incoming Envelope", "📨", [], ["email", "inbox"]], ["envelope_with_arrow", "Envelope with Arrow", "📩", [], ["email", "communication"]], ["outbox_tray", "Outbox Tray", "📤", [], ["inbox", "email"]], ["inbox_tray", "Inbox Tray", "📥", [], ["email", "documents"]], ["package", "Package", "📦", [], ["mail", "gift", "cardboard", "box", "moving"]], ["mailbox", "Closed Mailbox with Raised Flag", "📫", [], ["email", "inbox", "communication"]], ["mailbox_closed", "Closed Mailbox with Lowered Flag", "📪", [], ["email", "communication", "inbox"]], ["mailbox_with_mail", "Open Mailbox with Raised Flag", "📬", [], ["mail", "email", "inbox", "communication"]], ["mailbox_with_no_mail", "Open Mailbox with Lowered Flag", "📭", [], ["no", "mail", "email", "inbox"]], ["postbox", "Postbox", "📮", [], ["email", "letter", "envelope"]], ["ballot_box_with_ballot", "Ballot Box with Ballot", "🗳️", [], ["election", "vote"]], ["pencil2", "Pencil", "✏️", [], ["pencil2", "stationery", "write", "paper", "writing", "school", "study"]], ["black_nib", "Black Nib", "✒️", [], ["pen", "stationery", "writing", "write"]], ["lower_left_fountain_pen", "Fountain Pen", "🖋️", [], ["lower", "left", "stationery", "writing", "write"]], ["lower_left_ballpoint_pen", "Pen", "🖊️", [], ["lower", "left", "ballpoint", "stationery", "writing", "write"]], ["lower_left_paintbrush", "Paintbrush", "🖌️", [], ["lower", "left", "drawing", "creativity", "art"]], ["lower_left_crayon", "Crayon", "🖍️", [], ["lower", "left", "drawing", "creativity"]], ["memo", "Memo", "📝", ["pencil"], ["pencil", "write", "documents", "stationery", "paper", "writing", "legal", "exam", "quiz", "test", "study", "compose"]], ["briefcase", "Briefcase", "💼", [], ["business", "documents", "work", "law", "legal", "job", "career"]], ["file_folder", "File Folder", "📁", [], ["documents", "business", "office"]], ["open_file_folder", "Open File Folder", "📂", [], ["documents", "load"]], ["card_index_dividers", "Card Index Dividers", "🗂️", [], ["organizing", "business", "stationery"]], ["date", "Calendar", "📅", [], ["date", "schedule"]], ["calendar", "Tear-off Calendar", "📆", [], ["tear", "off", "schedule", "date", "planning"]], ["spiral_note_pad", "Spiral Notepad", "🗒️", [], ["note", "pad", "memo", "stationery"]], ["spiral_calendar_pad", "Spiral Calendar", "🗓️", [], ["pad", "date", "schedule", "planning"]], ["card_index", "Card Index", "📇", [], ["business", "stationery"]], ["chart_with_upwards_trend", "Chart Increasing", "📈", [], ["with", "upwards", "trend", "graph", "presentation", "stats", "recovery", "business", "economics", "money", "sales", "good", "success"]], ["chart_with_downwards_trend", "Chart Decreasing", "📉", [], ["with", "downwards", "trend", "graph", "presentation", "stats", "recession", "business", "economics", "money", "sales", "bad", "failure"]], ["bar_chart", "Bar Chart", "📊", [], ["graph", "presentation", "stats"]], ["clipboard", "Clipboard", "📋", [], ["stationery", "documents"]], ["pushpin", "Pushpin", "📌", [], ["stationery", "mark", "here"]], ["round_pushpin", "Round Pushpin", "📍", [], ["stationery", "location", "map", "here"]], ["paperclip", "Paperclip", "📎", [], ["documents", "stationery"]], ["linked_paperclips", "Linked Paperclips", "🖇️", [], ["documents", "stationery"]], ["straight_ruler", "Straight Ruler", "📏", [], ["stationery", "calculate", "length", "math", "school", "drawing", "architect", "sketch"]], ["triangular_ruler", "Triangular Ruler", "📐", [], ["stationery", "math", "architect", "sketch"]], ["scissors", "Scissors", "✂️", [], ["stationery", "cut"]], ["card_file_box", "Card File Box", "🗃️", [], ["business", "stationery"]], ["file_cabinet", "File Cabinet", "🗄️", [], ["filing", "organizing"]], ["wastebasket", "Wastebasket", "🗑️", [], ["bin", "trash", "rubbish", "garbage", "toss"]], ["lock", "Lock", "🔒", [], ["locked", "security", "password", "padlock"]], ["unlock", "Unlocked", "🔓", [], ["unlock", "privacy", "security"]], ["lock_with_ink_pen", "Locked with Pen", "🔏", [], ["lock", "ink", "security", "secret"]], ["closed_lock_with_key", "Locked with Key", "🔐", [], ["closed", "lock", "security", "privacy"]], ["key", "Key", "🔑", [], ["lock", "door", "password"]], ["old_key", "Old Key", "🗝️", [], ["lock", "door", "password"]], ["hammer", "Hammer", "🔨", [], ["tools", "build", "create"]], ["axe", "Axe", "🪓", [], ["tool", "chop", "cut"]], ["pick", "Pick", "⛏️", [], ["tools", "dig"]], ["hammer_and_pick", "Hammer and Pick", "⚒️", [], ["tools", "build", "create"]], ["hammer_and_wrench", "Hammer and Wrench", "🛠️", [], ["tools", "build", "create"]], ["dagger_knife", "Dagger", "🗡️", [], ["knife", "weapon"]], ["crossed_swords", "Crossed Swords", "⚔️", [], ["weapon"]], ["bomb", "Bomb", "💣", [], ["boom", "explode", "explosion", "terrorism"]], ["boomerang", "Boomerang", "🪃", [], ["weapon"]], ["bow_and_arrow", "Bow and Arrow", "🏹", [], ["sports"]], ["shield", "Shield", "🛡️", [], ["protection", "security"]], ["carpentry_saw", "Carpentry Saw", "🪚", [], ["cut", "chop"]], ["wrench", "Wrench", "🔧", [], ["tools", "diy", "ikea", "fix", "maintainer"]], ["screwdriver", "Screwdriver", "🪛", [], ["tools"]], ["nut_and_bolt", "Nut and Bolt", "🔩", [], ["handy", "tools", "fix"]], ["gear", "Gear", "⚙️", [], ["cog"]], ["compression", "Clamp", "🗜️", [], ["compression", "tool"]], ["scales", "Balance Scale", "⚖️", [], ["scales", "law", "fairness", "weight"]], ["probing_cane", "White Cane", "🦯", [], ["probing", "accessibility"]], ["link", "Link", "🔗", [], ["rings", "url"]], ["chains", "Chains", "⛓️", [], ["lock", "arrest"]], ["hook", "Hook", "🪝", [], ["tools"]], ["toolbox", "Toolbox", "🧰", [], ["tools", "diy", "fix", "maintainer", "mechanic"]], ["magnet", "Magnet", "🧲", [], ["attraction", "magnetic"]], ["ladder", "Ladder", "🪜", [], ["tools"]], ["alembic", "Alembic", "⚗️", [], ["distilling", "science", "experiment", "chemistry"]], ["test_tube", "Test Tube", "🧪", [], ["chemistry", "experiment", "lab", "science"]], ["petri_dish", "Petri Dish", "🧫", [], ["bacteria", "biology", "culture", "lab"]], ["dna", "Dna", "🧬", [], ["biologist", "genetics", "life"]], ["microscope", "Microscope", "🔬", [], ["laboratory", "experiment", "zoomin", "science", "study"]], ["telescope", "Telescope", "🔭", [], ["stars", "space", "zoom", "science", "astronomy"]], ["satellite_antenna", "Satellite Antenna", "📡", [], ["communication", "future", "radio", "space"]], ["syringe", "Syringe", "💉", [], ["health", "hospital", "drugs", "blood", "medicine", "needle", "doctor", "nurse"]], ["drop_of_blood", "Drop of Blood", "🩸", [], ["period", "hurt", "harm", "wound"]], ["pill", "Pill", "💊", [], ["health", "medicine", "doctor", "pharmacy", "drug"]], ["adhesive_bandage", "Adhesive Bandage", "🩹", [], ["heal"]], ["crutch", "Crutch", "🩼", [], ["accessibility", "assist"]], ["stethoscope", "Stethoscope", "🩺", [], ["health"]], ["x-ray", "X-Ray", "🩻", [], ["x", "ray", "skeleton", "medicine"]], ["door", "Door", "🚪", [], ["house", "entry", "exit"]], ["elevator", "Elevator", "🛗", [], ["lift"]], ["mirror", "Mirror", "🪞", [], ["reflection"]], ["window", "Window", "🪟", [], ["scenery"]], ["bed", "Bed", "🛏️", [], ["sleep", "rest"]], ["couch_and_lamp", "Couch and Lamp", "🛋️", [], ["read", "chill"]], ["chair", "Chair", "🪑", [], ["sit", "furniture"]], ["toilet", "Toilet", "🚽", [], ["restroom", "wc", "washroom", "bathroom", "potty"]], ["plunger", "Plunger", "🪠", [], ["toilet"]], ["shower", "Shower", "🚿", [], ["clean", "water", "bathroom"]], ["bathtub", "Bathtub", "🛁", [], ["clean", "shower", "bathroom"]], ["mouse_trap", "Mouse Trap", "🪤", [], ["cheese"]], ["razor", "Razor", "🪒", [], ["cut"]], ["lotion_bottle", "Lotion Bottle", "🧴", [], ["moisturizer", "sunscreen"]], ["safety_pin", "Safety Pin", "🧷", [], ["diaper"]], ["broom", "Broom", "🧹", [], ["cleaning", "sweeping", "witch"]], ["basket", "Basket", "🧺", [], ["laundry"]], ["roll_of_paper", "Roll of Paper", "🧻", [], []], ["bucket", "Bucket", "🪣", [], ["water", "container"]], ["soap", "Soap", "🧼", [], ["bar", "bathing", "cleaning", "lather"]], ["bubbles", "Bubbles", "🫧", [], ["soap", "fun", "carbonation", "sparkling"]], ["toothbrush", "Toothbrush", "🪥", [], ["hygiene", "dental"]], ["sponge", "Sponge", "🧽", [], ["absorbing", "cleaning", "porous"]], ["fire_extinguisher", "Fire Extinguisher", "🧯", [], ["quench"]], ["shopping_trolley", "Shopping Cart", "🛒", [], ["trolley"]], ["smoking", "Cigarette", "🚬", [], ["smoking", "kills", "tobacco", "joint", "smoke"]], ["coffin", "Coffin", "⚰️", [], ["vampire", "dead", "die", "death", "rip", "graveyard", "cemetery", "casket", "funeral", "box"]], ["headstone", "Headstone", "🪦", [], ["death", "rip", "grave"]], ["funeral_urn", "Funeral Urn", "⚱️", [], ["dead", "die", "death", "rip", "ashes"]], ["nazar_amulet", "Nazar Amulet", "🧿", [], ["bead", "charm"]], ["hamsa", "Hamsa", "🪬", [], ["religion", "protection"]], ["moyai", "Moai", "🗿", [], ["moyai", "rock", "easter", "island"]], ["placard", "Placard", "🪧", [], ["announcement"]], ["identification_card", "Identification Card", "🪪", [], ["document"]], ["atm", "Atm Sign", "🏧", [], ["money", "sales", "cash", "blue", "square", "payment", "bank"]], ["put_litter_in_its_place", "Litter in Bin Sign", "🚮", [], ["put", "its", "place", "blue", "square", "human", "info"]], ["potable_water", "Potable Water", "🚰", [], ["blue", "square", "liquid", "restroom", "cleaning", "faucet"]], ["wheelchair", "Wheelchair Symbol", "♿", [], ["blue", "square", "disabled", "accessibility"]], ["mens", "Men’s Room", "🚹", [], ["mens", "men", "s", "toilet", "restroom", "wc", "blue", "square", "gender", "male"]], ["womens", "Women’s Room", "🚺", [], ["womens", "women", "s", "purple", "square", "woman", "female", "toilet", "loo", "restroom", "gender"]], ["restroom", "Restroom", "🚻", [], ["blue", "square", "toilet", "refresh", "wc", "gender"]], ["baby_symbol", "Baby Symbol", "🚼", [], ["orange", "square", "child"]], ["wc", "Water Closet", "🚾", [], ["wc", "toilet", "restroom", "blue", "square"]], ["passport_control", "Passport Control", "🛂", [], ["custom", "blue", "square"]], ["customs", "Customs", "🛃", [], ["passport", "border", "blue", "square"]], ["baggage_claim", "Baggage Claim", "🛄", [], ["blue", "square", "airport", "transport"]], ["left_luggage", "Left Luggage", "🛅", [], ["blue", "square", "travel"]], ["warning", "Warning", "⚠️", [], ["exclamation", "wip", "alert", "error", "problem", "issue"]], ["children_crossing", "Children Crossing", "🚸", [], ["school", "warning", "danger", "sign", "driving", "yellow", "diamond"]], ["no_entry", "No Entry", "⛔", [], ["limit", "security", "privacy", "bad", "denied", "stop", "circle"]], ["no_entry_sign", "Prohibited", "🚫", [], ["no", "entry", "sign", "forbid", "stop", "limit", "denied", "disallow", "circle"]], ["no_bicycles", "No Bicycles", "🚳", [], ["cyclist", "prohibited", "circle"]], ["no_smoking", "No Smoking", "🚭", [], ["cigarette", "blue", "square", "smell", "smoke"]], ["do_not_litter", "No Littering", "🚯", [], ["do", "not", "litter", "trash", "bin", "garbage", "circle"]], ["non-potable_water", "Non-Potable Water", "🚱", [], ["non", "potable", "drink", "faucet", "tap", "circle"]], ["no_pedestrians", "No Pedestrians", "🚷", [], ["rules", "crossing", "walking", "circle"]], ["no_mobile_phones", "No Mobile Phones", "📵", [], ["iphone", "mute", "circle"]], ["underage", "No One Under Eighteen", "🔞", [], ["underage", "18", "drink", "pub", "night", "minor", "circle"]], ["radioactive_sign", "Radioactive", "☢️", [], ["sign", "nuclear", "danger"]], ["biohazard_sign", "Biohazard", "☣️", [], ["sign", "danger"]], ["arrow_up", "Up Arrow", "⬆️", [], ["blue", "square", "continue", "top", "direction"]], ["arrow_upper_right", "Up-Right Arrow", "↗️", [], ["upper", "right", "up", "blue", "square", "point", "direction", "diagonal", "northeast"]], ["arrow_right", "Right Arrow", "➡️", [], ["blue", "square", "next"]], ["arrow_lower_right", "South East Arrow", "↘️", [], ["lower", "right", "down", "blue", "square", "direction", "diagonal", "southeast"]], ["arrow_down", "Down Arrow", "⬇️", [], ["blue", "square", "direction", "bottom"]], ["arrow_lower_left", "Down-Left Arrow", "↙️", [], ["lower", "left", "down", "blue", "square", "direction", "diagonal", "southwest"]], ["arrow_left", "Left Arrow", "⬅️", [], ["blue", "square", "previous", "back"]], ["arrow_upper_left", "Up-Left Arrow", "↖️", [], ["upper", "left", "up", "blue", "square", "point", "direction", "diagonal", "northwest"]], ["arrow_up_down", "Up Down Arrow", "↕️", [], ["blue", "square", "direction", "way", "vertical"]], ["left_right_arrow", "Left Right Arrow", "↔️", [], ["shape", "direction", "horizontal", "sideways"]], ["leftwards_arrow_with_hook", "Right Arrow Curving Left", "↩️", [], ["leftwards", "with", "hook", "back", "return", "blue", "square", "undo", "enter"]], ["arrow_right_hook", "Left Arrow Curving Right", "↪️", [], ["hook", "blue", "square", "return", "rotate", "direction"]], ["arrow_heading_up", "Right Arrow Curving Up", "⤴️", [], ["heading", "blue", "square", "direction", "top"]], ["arrow_heading_down", "Right Arrow Curving Down", "⤵️", [], ["heading", "blue", "square", "direction", "bottom"]], ["arrows_clockwise", "Clockwise Vertical Arrows", "🔃", [], ["sync", "cycle", "round", "repeat"]], ["arrows_counterclockwise", "Counterclockwise Arrows Button", "🔄", [], ["blue", "square", "sync", "cycle"]], ["back", "Back Arrow", "🔙", [], ["words", "return"]], ["end", "End Arrow", "🔚", [], ["words"]], ["on", "On! Arrow", "🔛", [], ["on", "words"]], ["soon", "Soon Arrow", "🔜", [], ["words"]], ["top", "Top Arrow", "🔝", [], ["words", "blue", "square"]], ["place_of_worship", "Place of Worship", "🛐", [], ["religion", "church", "temple", "prayer"]], ["atom_symbol", "Atom Symbol", "⚛️", [], ["science", "physics", "chemistry"]], ["om_symbol", "Om", "🕉️", [], ["symbol", "hinduism", "buddhism", "sikhism", "jainism"]], ["star_of_david", "Star of David", "✡️", [], ["judaism"]], ["wheel_of_dharma", "Wheel of Dharma", "☸️", [], ["hinduism", "buddhism", "sikhism", "jainism"]], ["yin_yang", "Yin Yang", "☯️", [], ["balance"]], ["latin_cross", "Latin Cross", "✝️", [], ["christianity"]], ["orthodox_cross", "Orthodox Cross", "☦️", [], ["suppedaneum", "religion"]], ["star_and_crescent", "Star and Crescent", "☪️", [], ["islam"]], ["peace_symbol", "Peace Symbol", "☮️", [], ["hippie"]], ["menorah_with_nine_branches", "Menorah", "🕎", [], ["with", "nine", "branches", "hanukkah", "candles", "jewish"]], ["six_pointed_star", "Dotted Six-Pointed Star", "🔯", [], ["six", "pointed", "purple", "square", "religion", "jewish", "hexagram"]], ["khanda", "Khanda", "🪯", [], ["Sikhism", "religion"]], ["aries", "Aries", "♈", [], ["sign", "purple", "square", "zodiac", "astrology"]], ["taurus", "Taurus", "♉", [], ["purple", "square", "sign", "zodiac", "astrology"]], ["gemini", "Gemini", "♊", [], ["sign", "zodiac", "purple", "square", "astrology"]], ["cancer", "Cancer", "♋", [], ["sign", "zodiac", "purple", "square", "astrology"]], ["leo", "Leo", "♌", [], ["sign", "purple", "square", "zodiac", "astrology"]], ["virgo", "Virgo", "♍", [], ["sign", "zodiac", "purple", "square", "astrology"]], ["libra", "Libra", "♎", [], ["sign", "purple", "square", "zodiac", "astrology"]], ["scorpius", "Scorpio", "♏", [], ["scorpius", "sign", "zodiac", "purple", "square", "astrology"]], ["sagittarius", "Sagittarius", "♐", [], ["sign", "zodiac", "purple", "square", "astrology"]], ["capricorn", "Capricorn", "♑", [], ["sign", "zodiac", "purple", "square", "astrology"]], ["aquarius", "Aquarius", "♒", [], ["sign", "purple", "square", "zodiac", "astrology"]], ["pisces", "Pisces", "♓", [], ["purple", "square", "sign", "zodiac", "astrology"]], ["ophiuchus", "Ophiuchus", "⛎", [], ["sign", "purple", "square", "constellation", "astrology"]], ["twisted_rightwards_arrows", "Shuffle Tracks Button", "🔀", [], ["twisted", "rightwards", "arrows", "blue", "square", "music", "random"]], ["repeat", "Repeat Button", "🔁", [], ["loop", "record"]], ["repeat_one", "Repeat Single Button", "🔂", [], ["one", "blue", "square", "loop"]], ["arrow_forward", "Play Button", "▶️", [], ["arrow", "forward", "blue", "square", "right", "direction"]], ["fast_forward", "Fast-Forward Button", "⏩", [], ["fast", "forward", "blue", "square", "play", "speed", "continue"]], ["black_right_pointing_double_triangle_with_vertical_bar", "Next Track Button", "⏭️", [], ["black", "right", "pointing", "double", "triangle", "with", "vertical", "bar", "forward", "blue", "square"]], ["black_right_pointing_triangle_with_double_vertical_bar", "Play or Pause Button", "⏯️", [], ["black", "right", "pointing", "triangle", "with", "double", "vertical", "bar", "blue", "square"]], ["arrow_backward", "Reverse Button", "◀️", [], ["arrow", "backward", "blue", "square", "left", "direction"]], ["rewind", "Fast Reverse Button", "⏪", [], ["rewind", "play", "blue", "square"]], ["black_left_pointing_double_triangle_with_vertical_bar", "Last Track Button", "⏮️", [], ["black", "left", "pointing", "double", "triangle", "with", "vertical", "bar", "backward"]], ["arrow_up_small", "Upwards Button", "🔼", [], ["arrow", "up", "small", "blue", "square", "triangle", "direction", "point", "forward", "top"]], ["arrow_double_up", "Fast Up Button", "⏫", [], ["arrow", "double", "blue", "square", "direction", "top"]], ["arrow_down_small", "Downwards Button", "🔽", [], ["arrow", "down", "small", "blue", "square", "direction", "bottom"]], ["arrow_double_down", "Fast Down Button", "⏬", [], ["arrow", "double", "blue", "square", "direction", "bottom"]], ["double_vertical_bar", "Pause Button", "⏸️", [], ["double", "vertical", "bar", "blue", "square"]], ["black_square_for_stop", "Stop Button", "⏹️", [], ["black", "square", "for", "blue"]], ["black_circle_for_record", "Record Button", "⏺️", [], ["black", "circle", "for", "blue", "square"]], ["eject", "Eject Button", "⏏️", [], ["blue", "square"]], ["cinema", "Cinema", "🎦", [], ["blue", "square", "record", "film", "movie", "curtain", "stage", "theater"]], ["low_brightness", "Dim Button", "🔅", [], ["low", "brightness", "sun", "afternoon", "warm", "summer"]], ["high_brightness", "Bright Button", "🔆", [], ["high", "brightness", "sun", "light"]], ["signal_strength", "Antenna Bars", "📶", [], ["signal", "strength", "blue", "square", "reception", "phone", "internet", "connection", "wifi", "bluetooth"]], ["wireless", "Wireless", "🛜", [], ["wifi", "internet", "contactless", "signal"]], ["vibration_mode", "Vibration Mode", "📳", [], ["orange", "square", "phone"]], ["mobile_phone_off", "Mobile Phone off", "📴", [], ["mute", "orange", "square", "silence", "quiet"]], ["female_sign", "Female Sign", "♀️", [], ["woman", "women", "lady", "girl"]], ["male_sign", "Male Sign", "♂️", [], ["man", "boy", "men"]], ["transgender_symbol", "Transgender Symbol", "⚧️", [], ["lgbtq"]], ["heavy_multiplication_x", "Multiply", "✖️", [], ["heavy", "multiplication", "x", "sign", "math", "calculation"]], ["heavy_plus_sign", "Plus", "➕", [], ["heavy", "sign", "math", "calculation", "addition", "more", "increase"]], ["heavy_minus_sign", "Minus", "➖", [], ["heavy", "sign", "math", "calculation", "subtract", "less"]], ["heavy_division_sign", "Divide", "➗", [], ["heavy", "division", "sign", "math", "calculation"]], ["heavy_equals_sign", "Heavy Equals Sign", "🟰", [], ["math"]], ["infinity", "Infinity", "♾️", [], ["forever"]], ["bangbang", "Double Exclamation Mark", "‼️", [], ["bangbang", "surprise"]], ["interrobang", "Exclamation Question Mark", "⁉️", [], ["interrobang", "wat", "punctuation", "surprise"]], ["question", "Red Question Mark", "❓", [], ["doubt", "confused"]], ["grey_question", "White Question Mark", "❔", [], ["grey", "doubts", "gray", "huh", "confused"]], ["grey_exclamation", "White Exclamation Mark", "❕", [], ["grey", "surprise", "punctuation", "gray", "wow", "warning"]], ["exclamation", "Red Exclamation Mark", "❗", ["heavy_exclamation_mark"], ["heavy", "danger", "surprise", "punctuation", "wow", "warning"]], ["wavy_dash", "Wavy Dash", "〰️", [], ["draw", "line", "moustache", "mustache", "squiggle", "scribble"]], ["currency_exchange", "Currency Exchange", "💱", [], ["money", "sales", "dollar", "travel"]], ["heavy_dollar_sign", "Heavy Dollar Sign", "💲", [], ["money", "sales", "payment", "currency", "buck"]], ["medical_symbol", "Medical Symbol", "⚕️", ["staff_of_aesculapius"], ["staff", "of", "aesculapius", "health", "hospital"]], ["recycle", "Recycling Symbol", "♻️", [], ["recycle", "arrow", "environment", "garbage", "trash"]], ["fleur_de_lis", "Fleur-De-Lis", "⚜️", [], ["fleur", "de", "lis", "decorative", "scout"]], ["trident", "Trident Emblem", "🔱", [], ["weapon", "spear"]], ["name_badge", "Name Badge", "📛", [], ["fire", "forbid"]], ["beginner", "Japanese Symbol for Beginner", "🔰", [], ["badge", "shield"]], ["o", "Hollow Red Circle", "⭕", [], ["o", "round"]], ["white_check_mark", "Check Mark Button", "✅", [], ["white", "green", "square", "ok", "agree", "vote", "election", "answer", "tick"]], ["ballot_box_with_check", "Check Box with Check", "☑️", [], ["ballot", "ok", "agree", "confirm", "black", "square", "vote", "election", "yes", "tick"]], ["heavy_check_mark", "Check Mark", "✔️", [], ["heavy", "ok", "nike", "answer", "yes", "tick"]], ["x", "Cross Mark", "❌", [], ["x", "no", "delete", "remove", "cancel", "red"]], ["negative_squared_cross_mark", "Cross Mark Button", "❎", [], ["negative", "squared", "x", "green", "square", "no", "deny"]], ["curly_loop", "Curly Loop", "➰", [], ["scribble", "draw", "shape", "squiggle"]], ["loop", "Double Curly Loop", "➿", [], ["tape", "cassette"]], ["part_alternation_mark", "Part Alternation Mark", "〽️", [], ["graph", "presentation", "stats", "business", "economics", "bad"]], ["eight_spoked_asterisk", "Eight Spoked Asterisk", "✳️", [], ["star", "sparkle", "green", "square"]], ["eight_pointed_black_star", "Eight-Pointed Star", "✴️", [], ["eight", "pointed", "black", "orange", "square", "shape", "polygon"]], ["sparkle", "Sparkle", "❇️", [], ["stars", "green", "square", "awesome", "good", "fireworks"]], ["copyright", "Copyright", "©️", [], ["ip", "license", "circle", "law", "legal"]], ["registered", "Registered", "®️", [], ["alphabet", "circle"]], ["tm", "Trade Mark", "™️", [], ["tm", "trademark", "brand", "law", "legal"]], ["hash", "Hash Key", "#️⃣", [], ["keycap", "", "symbol", "blue", "square", "twitter"]], ["keycap_star", "Keycap: *", "*️⃣", [], ["keycap", "star", ""]], ["zero", "Keycap 0", "0️⃣", [], ["zero", "numbers", "blue", "square", "null"]], ["one", "Keycap 1", "1️⃣", [], ["one", "blue", "square", "numbers"]], ["two", "Keycap 2", "2️⃣", [], ["two", "numbers", "prime", "blue", "square"]], ["three", "Keycap 3", "3️⃣", [], ["three", "numbers", "prime", "blue", "square"]], ["four", "Keycap 4", "4️⃣", [], ["four", "numbers", "blue", "square"]], ["five", "Keycap 5", "5️⃣", [], ["five", "numbers", "blue", "square", "prime"]], ["six", "Keycap 6", "6️⃣", [], ["six", "numbers", "blue", "square"]], ["seven", "Keycap 7", "7️⃣", [], ["seven", "numbers", "blue", "square", "prime"]], ["eight", "Keycap 8", "8️⃣", [], ["eight", "blue", "square", "numbers"]], ["nine", "Keycap 9", "9️⃣", [], ["nine", "blue", "square", "numbers"]], ["keycap_ten", "Keycap 10", "🔟", [], ["ten", "numbers", "blue", "square"]], ["capital_abcd", "Input Latin Uppercase", "🔠", [], ["capital", "abcd", "alphabet", "words", "blue", "square"]], ["abcd", "Input Latin Lowercase", "🔡", [], ["abcd", "blue", "square", "alphabet"]], ["symbols", "Input Symbols", "🔣", [], ["blue", "square", "music", "note", "ampersand", "percent", "glyphs", "characters"]], ["abc", "Input Latin Letters", "🔤", [], ["abc", "blue", "square", "alphabet"]], ["a", "A Button (blood Type)", "🅰️", [], ["red", "square", "alphabet", "letter"]], ["ab", "Negative Squared Ab", "🆎", [], ["button", "red", "square", "alphabet"]], ["b", "B Button (blood Type)", "🅱️", [], ["red", "square", "alphabet", "letter"]], ["cl", "Cl Button", "🆑", [], ["alphabet", "words", "red", "square"]], ["cool", "Cool Button", "🆒", [], ["words", "blue", "square"]], ["free", "Free Button", "🆓", [], ["blue", "square", "words"]], ["information_source", "Information", "ℹ️", [], ["source", "blue", "square", "alphabet", "letter"]], ["id", "Id Button", "🆔", [], ["purple", "square", "words"]], ["m", "Circled M", "Ⓜ️", [], ["alphabet", "blue", "circle", "letter"]], ["new", "New Button", "🆕", [], ["blue", "square", "words", "start"]], ["ng", "Ng Button", "🆖", [], ["blue", "square", "words", "shape", "icon"]], ["o2", "O Button (blood Type)", "🅾️", [], ["o2", "alphabet", "red", "square", "letter"]], ["ok", "Ok Button", "🆗", [], ["good", "agree", "yes", "blue", "square"]], ["parking", "P Button", "🅿️", [], ["parking", "cars", "blue", "square", "alphabet", "letter"]], ["sos", "Sos Button", "🆘", [], ["help", "red", "square", "words", "emergency", "911"]], ["up", "Up! Button", "🆙", [], ["up", "blue", "square", "above", "high"]], ["vs", "Vs Button", "🆚", [], ["words", "orange", "square"]], ["koko", "Squared Katakana Koko", "🈁", [], ["japanese", "here", "button", "blue", "square", "destination"]], ["sa", "Squared Katakana Sa", "🈂️", [], ["japanese", "service", "charge", "button", "blue", "square"]], ["u6708", "Japanese “monthly Amount” Button", "🈷️", [], ["u6708", "monthly", "amount", "chinese", "month", "moon", "orange", "square", "kanji"]], ["u6709", "Squared Cjk Unified Ideograph-6709", "🈶", [], ["u6709", "japanese", "not", "free", "of", "charge", "button", "orange", "square", "chinese", "have", "kanji"]], ["u6307", "Japanese “reserved” Button", "🈯", [], ["u6307", "reserved", "chinese", "point", "green", "square", "kanji"]], ["ideograph_advantage", "Japanese “bargain” Button", "🉐", [], ["ideograph", "advantage", "bargain", "chinese", "kanji", "obtain", "get", "circle"]], ["u5272", "Japanese “discount” Button", "🈹", [], ["u5272", "discount", "cut", "divide", "chinese", "kanji", "pink", "square"]], ["u7121", "Japanese “free of Charge” Button", "🈚", [], ["u7121", "free", "charge", "nothing", "chinese", "kanji", "orange", "square"]], ["u7981", "Japanese “prohibited” Button", "🈲", [], ["u7981", "prohibited", "kanji", "chinese", "forbidden", "limit", "restricted", "red", "square"]], ["accept", "Circled Ideograph Accept", "🉑", [], ["japanese", "acceptable", "button", "ok", "good", "chinese", "kanji", "agree", "yes", "orange", "circle"]], ["u7533", "Japanese “application” Button", "🈸", [], ["u7533", "application", "chinese", "kanji", "orange", "square"]], ["u5408", "Japanese “passing Grade” Button", "🈴", [], ["u5408", "passing", "grade", "chinese", "join", "kanji", "red", "square"]], ["u7a7a", "Japanese “vacancy” Button", "🈳", [], ["u7a7a", "vacancy", "kanji", "chinese", "empty", "sky", "blue", "square"]], ["congratulations", "Circled Ideograph Congratulation", "㊗️", [], ["congratulations", "japanese", "button", "chinese", "kanji", "red", "circle"]], ["secret", "Circled Ideograph Secret", "㊙️", [], ["japanese", "button", "privacy", "chinese", "sshh", "kanji", "red", "circle"]], ["u55b6", "Squared Cjk Unified Ideograph-55b6", "🈺", [], ["u55b6", "japanese", "open", "for", "business", "button", "opening", "hours", "orange", "square"]], ["u6e80", "Japanese “no Vacancy” Button", "🈵", [], ["u6e80", "no", "vacancy", "full", "chinese", "red", "square", "kanji"]], ["red_circle", "Red Circle", "🔴", [], ["shape", "error", "danger"]], ["large_orange_circle", "Orange Circle", "🟠", [], ["large", "round"]], ["large_yellow_circle", "Yellow Circle", "🟡", [], ["large", "round"]], ["large_green_circle", "Green Circle", "🟢", [], ["large", "round"]], ["large_blue_circle", "Blue Circle", "🔵", [], ["large", "shape", "icon", "button"]], ["large_purple_circle", "Purple Circle", "🟣", [], ["large", "round"]], ["large_brown_circle", "Brown Circle", "🟤", [], ["large", "round"]], ["black_circle", "Black Circle", "⚫", [], ["shape", "button", "round"]], ["white_circle", "White Circle", "⚪", [], ["shape", "round"]], ["large_red_square", "Red Square", "🟥", [], ["large"]], ["large_orange_square", "Orange Square", "🟧", [], ["large"]], ["large_yellow_square", "Yellow Square", "🟨", [], ["large"]], ["large_green_square", "Green Square", "🟩", [], ["large"]], ["large_blue_square", "Blue Square", "🟦", [], ["large"]], ["large_purple_square", "Purple Square", "🟪", [], ["large"]], ["large_brown_square", "Brown Square", "🟫", [], ["large"]], ["black_large_square", "Black Large Square", "⬛", [], ["shape", "icon", "button"]], ["white_large_square", "White Large Square", "⬜", [], ["shape", "icon", "stone", "button"]], ["black_medium_square", "Black Medium Square", "◼️", [], ["shape", "button", "icon"]], ["white_medium_square", "White Medium Square", "◻️", [], ["shape", "stone", "icon"]], ["black_medium_small_square", "Black Medium Small Square", "◾", [], ["icon", "shape", "button"]], ["white_medium_small_square", "White Medium Small Square", "◽", [], ["shape", "stone", "icon", "button"]], ["black_small_square", "Black Small Square", "▪️", [], ["shape", "icon"]], ["white_small_square", "White Small Square", "▫️", [], ["shape", "icon"]], ["large_orange_diamond", "Large Orange Diamond", "🔶", [], ["shape", "jewel", "gem"]], ["large_blue_diamond", "Large Blue Diamond", "🔷", [], ["shape", "jewel", "gem"]], ["small_orange_diamond", "Small Orange Diamond", "🔸", [], ["shape", "jewel", "gem"]], ["small_blue_diamond", "Small Blue Diamond", "🔹", [], ["shape", "jewel", "gem"]], ["small_red_triangle", "Red Triangle Pointed Up", "🔺", [], ["small", "shape", "direction", "top"]], ["small_red_triangle_down", "Red Triangle Pointed Down", "🔻", [], ["small", "shape", "direction", "bottom"]], ["diamond_shape_with_a_dot_inside", "Diamond with a Dot", "💠", [], ["shape", "inside", "jewel", "blue", "gem", "crystal", "fancy"]], ["radio_button", "Radio Button", "🔘", [], ["input", "old", "music", "circle"]], ["white_square_button", "White Square Button", "🔳", [], ["shape", "input"]], ["black_square_button", "Black Square Button", "🔲", [], ["shape", "input", "frame"]], ["checkered_flag", "Chequered Flag", "🏁", [], ["checkered", "contest", "finishline", "race", "gokart"]], ["triangular_flag_on_post", "Triangular Flag", "🚩", [], ["on", "post", "mark", "milestone", "place"]], ["crossed_flags", "Crossed Flags", "🎌", [], ["japanese", "nation", "country", "border"]], ["waving_black_flag", "Black Flag", "🏴", [], ["waving", "pirate"]], ["waving_white_flag", "White Flag", "🏳️", [], ["waving", "losing", "loser", "lost", "surrender", "give", "up", "fail"]], ["rainbow-flag", "Rainbow Flag", "🏳️‍🌈", [], ["pride", "gay", "lgbt", "glbt", "queer", "homosexual", "lesbian", "bisexual", "transgender"]], ["transgender_flag", "Transgender Flag", "🏳️‍⚧️", [], ["lgbtq"]], ["pirate_flag", "Pirate Flag", "🏴‍☠️", [], ["skull", "crossbones", "banner"]], ["flag-ac", "Ascension Island Flag", "🇦🇨", [], ["ac"]], ["flag-ad", "Andorra Flag", "🇦🇩", [], ["ad", "nation", "country", "banner"]], ["flag-ae", "United Arab Emirates Flag", "🇦🇪", [], ["ae", "nation", "country", "banner"]], ["flag-af", "Afghanistan Flag", "🇦🇫", [], ["af", "nation", "country", "banner"]], ["flag-ag", "Antigua & Barbuda Flag", "🇦🇬", [], ["ag", "nation", "country", "banner"]], ["flag-ai", "Anguilla Flag", "🇦🇮", [], ["ai", "nation", "country", "banner"]], ["flag-al", "Albania Flag", "🇦🇱", [], ["al", "nation", "country", "banner"]], ["flag-am", "Armenia Flag", "🇦🇲", [], ["am", "nation", "country", "banner"]], ["flag-ao", "Angola Flag", "🇦🇴", [], ["ao", "nation", "country", "banner"]], ["flag-aq", "Antarctica Flag", "🇦🇶", [], ["aq", "nation", "country", "banner"]], ["flag-ar", "Argentina Flag", "🇦🇷", [], ["ar", "nation", "country", "banner"]], ["flag-as", "American Samoa Flag", "🇦🇸", [], ["as", "ws", "nation", "country", "banner"]], ["flag-at", "Austria Flag", "🇦🇹", [], ["at", "nation", "country", "banner"]], ["flag-au", "Australia Flag", "🇦🇺", [], ["au", "nation", "country", "banner"]], ["flag-aw", "Aruba Flag", "🇦🇼", [], ["aw", "nation", "country", "banner"]], ["flag-ax", "Åland Islands Flag", "🇦🇽", [], ["ax", "aland", "Aland", "nation", "country", "banner"]], ["flag-az", "Azerbaijan Flag", "🇦🇿", [], ["az", "nation", "country", "banner"]], ["flag-ba", "Bosnia & Herzegovina Flag", "🇧🇦", [], ["ba", "nation", "country", "banner"]], ["flag-bb", "Barbados Flag", "🇧🇧", [], ["bb", "nation", "country", "banner"]], ["flag-bd", "Bangladesh Flag", "🇧🇩", [], ["bd", "nation", "country", "banner"]], ["flag-be", "Belgium Flag", "🇧🇪", [], ["be", "nation", "country", "banner"]], ["flag-bf", "Burkina Faso Flag", "🇧🇫", [], ["bf", "nation", "country", "banner"]], ["flag-bg", "Bulgaria Flag", "🇧🇬", [], ["bg", "nation", "country", "banner"]], ["flag-bh", "Bahrain Flag", "🇧🇭", [], ["bh", "nation", "country", "banner"]], ["flag-bi", "Burundi Flag", "🇧🇮", [], ["bi", "nation", "country", "banner"]], ["flag-bj", "Benin Flag", "🇧🇯", [], ["bj", "nation", "country", "banner"]], ["flag-bl", "St. Barthélemy Flag", "🇧🇱", [], ["bl", "st", "barthelemy", "saint", "nation", "country", "banner"]], ["flag-bm", "Bermuda Flag", "🇧🇲", [], ["bm", "nation", "country", "banner"]], ["flag-bn", "Brunei Flag", "🇧🇳", [], ["bn", "darussalam", "nation", "country", "banner"]], ["flag-bo", "Bolivia Flag", "🇧🇴", [], ["bo", "nation", "country", "banner"]], ["flag-bq", "Caribbean Netherlands Flag", "🇧🇶", [], ["bq", "bonaire", "nation", "country", "banner"]], ["flag-br", "Brazil Flag", "🇧🇷", [], ["br", "nation", "country", "banner"]], ["flag-bs", "Bahamas Flag", "🇧🇸", [], ["bs", "nation", "country", "banner"]], ["flag-bt", "Bhutan Flag", "🇧🇹", [], ["bt", "nation", "country", "banner"]], ["flag-bv", "Bouvet Island Flag", "🇧🇻", [], ["bv", "norway"]], ["flag-bw", "Botswana Flag", "🇧🇼", [], ["bw", "nation", "country", "banner"]], ["flag-by", "Belarus Flag", "🇧🇾", [], ["by", "nation", "country", "banner"]], ["flag-bz", "Belize Flag", "🇧🇿", [], ["bz", "nation", "country", "banner"]], ["flag-ca", "Canada Flag", "🇨🇦", [], ["ca", "nation", "country", "banner"]], ["flag-cc", "Cocos (keeling) Islands Flag", "🇨🇨", [], ["cc", "keeling", "nation", "country", "banner"]], ["flag-cd", "Congo - Kinshasa Flag", "🇨🇩", [], ["cd", "democratic", "republic", "nation", "country", "banner"]], ["flag-cf", "Central African Republic Flag", "🇨🇫", [], ["cf", "nation", "country", "banner"]], ["flag-cg", "Congo - Brazzaville Flag", "🇨🇬", [], ["cg", "nation", "country", "banner"]], ["flag-ch", "Switzerland Flag", "🇨🇭", [], ["ch", "nation", "country", "banner"]], ["flag-ci", "Côte D’ivoire Flag", "🇨🇮", [], ["ci", "cote", "d", "ivoire", "ivory", "coast", "nation", "country", "banner"]], ["flag-ck", "Cook Islands Flag", "🇨🇰", [], ["ck", "nation", "country", "banner"]], ["flag-cl", "Chile Flag", "🇨🇱", [], ["cl", "nation", "country", "banner"]], ["flag-cm", "Cameroon Flag", "🇨🇲", [], ["cm", "nation", "country", "banner"]], ["cn", "China Flag", "🇨🇳", ["flag-cn"], ["cn", "chinese", "prc", "country", "nation", "banner"]], ["flag-co", "Colombia Flag", "🇨🇴", [], ["co", "nation", "country", "banner"]], ["flag-cp", "Clipperton Island Flag", "🇨🇵", [], ["cp"]], ["flag-cr", "Costa Rica Flag", "🇨🇷", [], ["cr", "nation", "country", "banner"]], ["flag-cu", "Cuba Flag", "🇨🇺", [], ["cu", "nation", "country", "banner"]], ["flag-cv", "Cape Verde Flag", "🇨🇻", [], ["cv", "cabo", "nation", "country", "banner"]], ["flag-cw", "Curaçao Flag", "🇨🇼", [], ["cw", "curacao", "nation", "country", "banner"]], ["flag-cx", "Christmas Island Flag", "🇨🇽", [], ["cx", "nation", "country", "banner"]], ["flag-cy", "Cyprus Flag", "🇨🇾", [], ["cy", "nation", "country", "banner"]], ["flag-cz", "Czechia Flag", "🇨🇿", [], ["cz", "nation", "country", "banner"]], ["de", "Germany Flag", "🇩🇪", ["flag-de"], ["de", "german", "nation", "country", "banner"]], ["flag-dg", "Diego Garcia Flag", "🇩🇬", [], ["dg"]], ["flag-dj", "Djibouti Flag", "🇩🇯", [], ["dj", "nation", "country", "banner"]], ["flag-dk", "Denmark Flag", "🇩🇰", [], ["dk", "nation", "country", "banner"]], ["flag-dm", "Dominica Flag", "🇩🇲", [], ["dm", "nation", "country", "banner"]], ["flag-do", "Dominican Republic Flag", "🇩🇴", [], ["do", "nation", "country", "banner"]], ["flag-dz", "Algeria Flag", "🇩🇿", [], ["dz", "nation", "country", "banner"]], ["flag-ea", "Ceuta & Melilla Flag", "🇪🇦", [], ["ea"]], ["flag-ec", "Ecuador Flag", "🇪🇨", [], ["ec", "nation", "country", "banner"]], ["flag-ee", "Estonia Flag", "🇪🇪", [], ["ee", "nation", "country", "banner"]], ["flag-eg", "Egypt Flag", "🇪🇬", [], ["eg", "nation", "country", "banner"]], ["flag-eh", "Western Sahara Flag", "🇪🇭", [], ["eh", "nation", "country", "banner"]], ["flag-er", "Eritrea Flag", "🇪🇷", [], ["er", "nation", "country", "banner"]], ["es", "Spain Flag", "🇪🇸", ["flag-es"], ["es", "nation", "country", "banner"]], ["flag-et", "Ethiopia Flag", "🇪🇹", [], ["et", "nation", "country", "banner"]], ["flag-eu", "European Union Flag", "🇪🇺", [], ["eu", "banner"]], ["flag-fi", "Finland Flag", "🇫🇮", [], ["fi", "nation", "country", "banner"]], ["flag-fj", "Fiji Flag", "🇫🇯", [], ["fj", "nation", "country", "banner"]], ["flag-fk", "Falkland Islands Flag", "🇫🇰", [], ["fk", "malvinas", "nation", "country", "banner"]], ["flag-fm", "Micronesia Flag", "🇫🇲", [], ["fm", "federated", "states", "nation", "country", "banner"]], ["flag-fo", "Faroe Islands Flag", "🇫🇴", [], ["fo", "nation", "country", "banner"]], ["fr", "France Flag", "🇫🇷", ["flag-fr"], ["fr", "banner", "nation", "french", "country"]], ["flag-ga", "Gabon Flag", "🇬🇦", [], ["ga", "nation", "country", "banner"]], ["gb", "United Kingdom Flag", "🇬🇧", ["uk", "flag-gb"], ["gb", "uk", "great", "britain", "northern", "ireland", "nation", "country", "banner", "british", "UK", "english", "england", "union", "jack"]], ["flag-gd", "Grenada Flag", "🇬🇩", [], ["gd", "nation", "country", "banner"]], ["flag-ge", "Georgia Flag", "🇬🇪", [], ["ge", "nation", "country", "banner"]], ["flag-gf", "French Guiana Flag", "🇬🇫", [], ["gf", "nation", "country", "banner"]], ["flag-gg", "Guernsey Flag", "🇬🇬", [], ["gg", "nation", "country", "banner"]], ["flag-gh", "Ghana Flag", "🇬🇭", [], ["gh", "nation", "country", "banner"]], ["flag-gi", "Gibraltar Flag", "🇬🇮", [], ["gi", "nation", "country", "banner"]], ["flag-gl", "Greenland Flag", "🇬🇱", [], ["gl", "nation", "country", "banner"]], ["flag-gm", "Gambia Flag", "🇬🇲", [], ["gm", "nation", "country", "banner"]], ["flag-gn", "Guinea Flag", "🇬🇳", [], ["gn", "nation", "country", "banner"]], ["flag-gp", "Guadeloupe Flag", "🇬🇵", [], ["gp", "nation", "country", "banner"]], ["flag-gq", "Equatorial Guinea Flag", "🇬🇶", [], ["gq", "gn", "nation", "country", "banner"]], ["flag-gr", "Greece Flag", "🇬🇷", [], ["gr", "nation", "country", "banner"]], ["flag-gs", "South Georgia & South Sandwich Islands Flag", "🇬🇸", [], ["gs", "nation", "country", "banner"]], ["flag-gt", "Guatemala Flag", "🇬🇹", [], ["gt", "nation", "country", "banner"]], ["flag-gu", "Guam Flag", "🇬🇺", [], ["gu", "nation", "country", "banner"]], ["flag-gw", "Guinea-Bissau Flag", "🇬🇼", [], ["gw", "guinea", "bissau", "nation", "country", "banner"]], ["flag-gy", "Guyana Flag", "🇬🇾", [], ["gy", "nation", "country", "banner"]], ["flag-hk", "Hong Kong Sar China Flag", "🇭🇰", [], ["hk", "nation", "country", "banner"]], ["flag-hm", "Heard & Mcdonald Islands Flag", "🇭🇲", [], ["hm"]], ["flag-hn", "Honduras Flag", "🇭🇳", [], ["hn", "nation", "country", "banner"]], ["flag-hr", "Croatia Flag", "🇭🇷", [], ["hr", "nation", "country", "banner"]], ["flag-ht", "Haiti Flag", "🇭🇹", [], ["ht", "nation", "country", "banner"]], ["flag-hu", "Hungary Flag", "🇭🇺", [], ["hu", "nation", "country", "banner"]], ["flag-ic", "Canary Islands Flag", "🇮🇨", [], ["ic", "nation", "country", "banner"]], ["flag-id", "Indonesia Flag", "🇮🇩", [], ["id", "nation", "country", "banner"]], ["flag-ie", "Ireland Flag", "🇮🇪", [], ["ie", "nation", "country", "banner"]], ["flag-il", "Israel Flag", "🇮🇱", [], ["il", "nation", "country", "banner"]], ["flag-im", "Isle of Man Flag", "🇮🇲", [], ["im", "nation", "country", "banner"]], ["flag-in", "India Flag", "🇮🇳", [], ["in", "nation", "country", "banner"]], ["flag-io", "British Indian Ocean Territory Flag", "🇮🇴", [], ["io", "nation", "country", "banner"]], ["flag-iq", "Iraq Flag", "🇮🇶", [], ["iq", "nation", "country", "banner"]], ["flag-ir", "Iran Flag", "🇮🇷", [], ["ir", "islamic", "republic", "nation", "country", "banner"]], ["flag-is", "Iceland Flag", "🇮🇸", [], ["is", "nation", "country", "banner"]], ["it", "Italy Flag", "🇮🇹", ["flag-it"], ["it", "nation", "country", "banner"]], ["flag-je", "Jersey Flag", "🇯🇪", [], ["je", "nation", "country", "banner"]], ["flag-jm", "Jamaica Flag", "🇯🇲", [], ["jm", "nation", "country", "banner"]], ["flag-jo", "Jordan Flag", "🇯🇴", [], ["jo", "nation", "country", "banner"]], ["jp", "Japan Flag", "🇯🇵", ["flag-jp"], ["jp", "japanese", "nation", "country", "banner", "ja"]], ["flag-ke", "Kenya Flag", "🇰🇪", [], ["ke", "nation", "country", "banner"]], ["flag-kg", "Kyrgyzstan Flag", "🇰🇬", [], ["kg", "nation", "country", "banner"]], ["flag-kh", "Cambodia Flag", "🇰🇭", [], ["kh", "nation", "country", "banner"]], ["flag-ki", "Kiribati Flag", "🇰🇮", [], ["ki", "nation", "country", "banner"]], ["flag-km", "Comoros Flag", "🇰🇲", [], ["km", "nation", "country", "banner"]], ["flag-kn", "St. Kitts & Nevis Flag", "🇰🇳", [], ["kn", "st", "saint", "nation", "country", "banner"]], ["flag-kp", "North Korea Flag", "🇰🇵", [], ["kp", "nation", "country", "banner"]], ["kr", "South Korea Flag", "🇰🇷", ["flag-kr"], ["kr", "nation", "country", "banner"]], ["flag-kw", "Kuwait Flag", "🇰🇼", [], ["kw", "nation", "country", "banner"]], ["flag-ky", "Cayman Islands Flag", "🇰🇾", [], ["ky", "nation", "country", "banner"]], ["flag-kz", "Kazakhstan Flag", "🇰🇿", [], ["kz", "nation", "country", "banner"]], ["flag-la", "Laos Flag", "🇱🇦", [], ["la", "lao", "democratic", "republic", "nation", "country", "banner"]], ["flag-lb", "Lebanon Flag", "🇱🇧", [], ["lb", "nation", "country", "banner"]], ["flag-lc", "St. Lucia Flag", "🇱🇨", [], ["lc", "st", "saint", "nation", "country", "banner"]], ["flag-li", "Liechtenstein Flag", "🇱🇮", [], ["li", "nation", "country", "banner"]], ["flag-lk", "Sri Lanka Flag", "🇱🇰", [], ["lk", "nation", "country", "banner"]], ["flag-lr", "Liberia Flag", "🇱🇷", [], ["lr", "nation", "country", "banner"]], ["flag-ls", "Lesotho Flag", "🇱🇸", [], ["ls", "nation", "country", "banner"]], ["flag-lt", "Lithuania Flag", "🇱🇹", [], ["lt", "nation", "country", "banner"]], ["flag-lu", "Luxembourg Flag", "🇱🇺", [], ["lu", "nation", "country", "banner"]], ["flag-lv", "Latvia Flag", "🇱🇻", [], ["lv", "nation", "country", "banner"]], ["flag-ly", "Libya Flag", "🇱🇾", [], ["ly", "nation", "country", "banner"]], ["flag-ma", "Morocco Flag", "🇲🇦", [], ["ma", "nation", "country", "banner"]], ["flag-mc", "Monaco Flag", "🇲🇨", [], ["mc", "nation", "country", "banner"]], ["flag-md", "Moldova Flag", "🇲🇩", [], ["md", "republic", "nation", "country", "banner"]], ["flag-me", "Montenegro Flag", "🇲🇪", [], ["me", "nation", "country", "banner"]], ["flag-mf", "St. Martin Flag", "🇲🇫", [], ["mf", "st"]], ["flag-mg", "Madagascar Flag", "🇲🇬", [], ["mg", "nation", "country", "banner"]], ["flag-mh", "Marshall Islands Flag", "🇲🇭", [], ["mh", "nation", "country", "banner"]], ["flag-mk", "North Macedonia Flag", "🇲🇰", [], ["mk", "nation", "country", "banner"]], ["flag-ml", "Mali Flag", "🇲🇱", [], ["ml", "nation", "country", "banner"]], ["flag-mm", "Myanmar (burma) Flag", "🇲🇲", [], ["mm", "nation", "country", "banner"]], ["flag-mn", "Mongolia Flag", "🇲🇳", [], ["mn", "nation", "country", "banner"]], ["flag-mo", "Macao Sar China Flag", "🇲🇴", [], ["mo", "nation", "country", "banner"]], ["flag-mp", "Northern Mariana Islands Flag", "🇲🇵", [], ["mp", "nation", "country", "banner"]], ["flag-mq", "Martinique Flag", "🇲🇶", [], ["mq", "nation", "country", "banner"]], ["flag-mr", "Mauritania Flag", "🇲🇷", [], ["mr", "nation", "country", "banner"]], ["flag-ms", "Montserrat Flag", "🇲🇸", [], ["ms", "nation", "country", "banner"]], ["flag-mt", "Malta Flag", "🇲🇹", [], ["mt", "nation", "country", "banner"]], ["flag-mu", "Mauritius Flag", "🇲🇺", [], ["mu", "nation", "country", "banner"]], ["flag-mv", "Maldives Flag", "🇲🇻", [], ["mv", "nation", "country", "banner"]], ["flag-mw", "Malawi Flag", "🇲🇼", [], ["mw", "nation", "country", "banner"]], ["flag-mx", "Mexico Flag", "🇲🇽", [], ["mx", "nation", "country", "banner"]], ["flag-my", "Malaysia Flag", "🇲🇾", [], ["my", "nation", "country", "banner"]], ["flag-mz", "Mozambique Flag", "🇲🇿", [], ["mz", "nation", "country", "banner"]], ["flag-na", "Namibia Flag", "🇳🇦", [], ["na", "nation", "country", "banner"]], ["flag-nc", "New Caledonia Flag", "🇳🇨", [], ["nc", "nation", "country", "banner"]], ["flag-ne", "Niger Flag", "🇳🇪", [], ["ne", "nation", "country", "banner"]], ["flag-nf", "Norfolk Island Flag", "🇳🇫", [], ["nf", "nation", "country", "banner"]], ["flag-ng", "Nigeria Flag", "🇳🇬", [], ["ng", "nation", "country", "banner"]], ["flag-ni", "Nicaragua Flag", "🇳🇮", [], ["ni", "nation", "country", "banner"]], ["flag-nl", "Netherlands Flag", "🇳🇱", [], ["nl", "nation", "country", "banner"]], ["flag-no", "Norway Flag", "🇳🇴", [], ["no", "nation", "country", "banner"]], ["flag-np", "Nepal Flag", "🇳🇵", [], ["np", "nation", "country", "banner"]], ["flag-nr", "Nauru Flag", "🇳🇷", [], ["nr", "nation", "country", "banner"]], ["flag-nu", "Niue Flag", "🇳🇺", [], ["nu", "nation", "country", "banner"]], ["flag-nz", "New Zealand Flag", "🇳🇿", [], ["nz", "nation", "country", "banner"]], ["flag-om", "Oman Flag", "🇴🇲", [], ["om", "symbol", "nation", "country", "banner"]], ["flag-pa", "Panama Flag", "🇵🇦", [], ["pa", "nation", "country", "banner"]], ["flag-pe", "Peru Flag", "🇵🇪", [], ["pe", "nation", "country", "banner"]], ["flag-pf", "French Polynesia Flag", "🇵🇫", [], ["pf", "nation", "country", "banner"]], ["flag-pg", "Papua New Guinea Flag", "🇵🇬", [], ["pg", "nation", "country", "banner"]], ["flag-ph", "Philippines Flag", "🇵🇭", [], ["ph", "nation", "country", "banner"]], ["flag-pk", "Pakistan Flag", "🇵🇰", [], ["pk", "nation", "country", "banner"]], ["flag-pl", "Poland Flag", "🇵🇱", [], ["pl", "nation", "country", "banner"]], ["flag-pm", "St. Pierre & Miquelon Flag", "🇵🇲", [], ["pm", "st", "saint", "nation", "country", "banner"]], ["flag-pn", "Pitcairn Islands Flag", "🇵🇳", [], ["pn", "nation", "country", "banner"]], ["flag-pr", "Puerto Rico Flag", "🇵🇷", [], ["pr", "nation", "country", "banner"]], ["flag-ps", "Palestinian Territories Flag", "🇵🇸", [], ["ps", "palestine", "nation", "country", "banner"]], ["flag-pt", "Portugal Flag", "🇵🇹", [], ["pt", "nation", "country", "banner"]], ["flag-pw", "Palau Flag", "🇵🇼", [], ["pw", "nation", "country", "banner"]], ["flag-py", "Paraguay Flag", "🇵🇾", [], ["py", "nation", "country", "banner"]], ["flag-qa", "Qatar Flag", "🇶🇦", [], ["qa", "nation", "country", "banner"]], ["flag-re", "Réunion Flag", "🇷🇪", [], ["re", "reunion", "nation", "country", "banner"]], ["flag-ro", "Romania Flag", "🇷🇴", [], ["ro", "nation", "country", "banner"]], ["flag-rs", "Serbia Flag", "🇷🇸", [], ["rs", "nation", "country", "banner"]], ["ru", "Russia Flag", "🇷🇺", ["flag-ru"], ["ru", "russian", "federation", "nation", "country", "banner"]], ["flag-rw", "Rwanda Flag", "🇷🇼", [], ["rw", "nation", "country", "banner"]], ["flag-sa", "Saudi Arabia Flag", "🇸🇦", [], ["sa", "nation", "country", "banner"]], ["flag-sb", "Solomon Islands Flag", "🇸🇧", [], ["sb", "nation", "country", "banner"]], ["flag-sc", "Seychelles Flag", "🇸🇨", [], ["sc", "nation", "country", "banner"]], ["flag-sd", "Sudan Flag", "🇸🇩", [], ["sd", "nation", "country", "banner"]], ["flag-se", "Sweden Flag", "🇸🇪", [], ["se", "nation", "country", "banner"]], ["flag-sg", "Singapore Flag", "🇸🇬", [], ["sg", "nation", "country", "banner"]], ["flag-sh", "St. Helena Flag", "🇸🇭", [], ["sh", "st", "saint", "ascension", "tristan", "cunha", "nation", "country", "banner"]], ["flag-si", "Slovenia Flag", "🇸🇮", [], ["si", "nation", "country", "banner"]], ["flag-sj", "Svalbard & Jan Mayen Flag", "🇸🇯", [], ["sj"]], ["flag-sk", "Slovakia Flag", "🇸🇰", [], ["sk", "nation", "country", "banner"]], ["flag-sl", "Sierra Leone Flag", "🇸🇱", [], ["sl", "nation", "country", "banner"]], ["flag-sm", "San Marino Flag", "🇸🇲", [], ["sm", "nation", "country", "banner"]], ["flag-sn", "Senegal Flag", "🇸🇳", [], ["sn", "nation", "country", "banner"]], ["flag-so", "Somalia Flag", "🇸🇴", [], ["so", "nation", "country", "banner"]], ["flag-sr", "Suriname Flag", "🇸🇷", [], ["sr", "nation", "country", "banner"]], ["flag-ss", "South Sudan Flag", "🇸🇸", [], ["ss", "sd", "nation", "country", "banner"]], ["flag-st", "São Tomé & Príncipe Flag", "🇸🇹", [], ["st", "sao", "tome", "principe", "nation", "country", "banner"]], ["flag-sv", "El Salvador Flag", "🇸🇻", [], ["sv", "nation", "country", "banner"]], ["flag-sx", "Sint Maarten Flag", "🇸🇽", [], ["sx", "dutch", "nation", "country", "banner"]], ["flag-sy", "Syria Flag", "🇸🇾", [], ["sy", "syrian", "arab", "republic", "nation", "country", "banner"]], ["flag-sz", "Eswatini Flag", "🇸🇿", [], ["sz", "nation", "country", "banner"]], ["flag-ta", "Tristan Da Cunha Flag", "🇹🇦", [], ["ta"]], ["flag-tc", "Turks & Caicos Islands Flag", "🇹🇨", [], ["tc", "nation", "country", "banner"]], ["flag-td", "Chad Flag", "🇹🇩", [], ["td", "nation", "country", "banner"]], ["flag-tf", "French Southern Territories Flag", "🇹🇫", [], ["tf", "nation", "country", "banner"]], ["flag-tg", "Togo Flag", "🇹🇬", [], ["tg", "nation", "country", "banner"]], ["flag-th", "Thailand Flag", "🇹🇭", [], ["th", "nation", "country", "banner"]], ["flag-tj", "Tajikistan Flag", "🇹🇯", [], ["tj", "nation", "country", "banner"]], ["flag-tk", "Tokelau Flag", "🇹🇰", [], ["tk", "nation", "country", "banner"]], ["flag-tl", "Timor-Leste Flag", "🇹🇱", [], ["tl", "timor", "leste", "nation", "country", "banner"]], ["flag-tm", "Turkmenistan Flag", "🇹🇲", [], ["tm", "nation", "country", "banner"]], ["flag-tn", "Tunisia Flag", "🇹🇳", [], ["tn", "nation", "country", "banner"]], ["flag-to", "Tonga Flag", "🇹🇴", [], ["to", "nation", "country", "banner"]], ["flag-tr", "Turkey Flag", "🇹🇷", [], ["tr", "nation", "country", "banner"]], ["flag-tt", "Trinidad & Tobago Flag", "🇹🇹", [], ["tt", "nation", "country", "banner"]], ["flag-tv", "Tuvalu Flag", "🇹🇻", [], ["tv", "nation", "country", "banner"]], ["flag-tw", "Taiwan Flag", "🇹🇼", [], ["tw", "nation", "country", "banner"]], ["flag-tz", "Tanzania Flag", "🇹🇿", [], ["tz", "united", "republic", "nation", "country", "banner"]], ["flag-ua", "Ukraine Flag", "🇺🇦", [], ["ua", "nation", "country", "banner"]], ["flag-ug", "Uganda Flag", "🇺🇬", [], ["ug", "nation", "country", "banner"]], ["flag-um", "U.s. Outlying Islands Flag", "🇺🇲", [], ["um", "u", "s"]], ["flag-un", "United Nations Flag", "🇺🇳", [], ["un", "banner"]], ["us", "United States Flag", "🇺🇸", ["flag-us"], ["us", "america", "nation", "country", "banner"]], ["flag-uy", "Uruguay Flag", "🇺🇾", [], ["uy", "nation", "country", "banner"]], ["flag-uz", "Uzbekistan Flag", "🇺🇿", [], ["uz", "nation", "country", "banner"]], ["flag-va", "Vatican City Flag", "🇻🇦", [], ["va", "nation", "country", "banner"]], ["flag-vc", "St. Vincent & Grenadines Flag", "🇻🇨", [], ["vc", "st", "saint", "nation", "country", "banner"]], ["flag-ve", "Venezuela Flag", "🇻🇪", [], ["ve", "bolivarian", "republic", "nation", "country", "banner"]], ["flag-vg", "British Virgin Islands Flag", "🇻🇬", [], ["vg", "bvi", "nation", "country", "banner"]], ["flag-vi", "U.s. Virgin Islands Flag", "🇻🇮", [], ["vi", "u", "s", "us", "nation", "country", "banner"]], ["flag-vn", "Vietnam Flag", "🇻🇳", [], ["vn", "viet", "nam", "nation", "country", "banner"]], ["flag-vu", "Vanuatu Flag", "🇻🇺", [], ["vu", "nation", "country", "banner"]], ["flag-wf", "Wallis & Futuna Flag", "🇼🇫", [], ["wf", "nation", "country", "banner"]], ["flag-ws", "Samoa Flag", "🇼🇸", [], ["ws", "nation", "country", "banner"]], ["flag-xk", "Kosovo Flag", "🇽🇰", [], ["xk", "nation", "country", "banner"]], ["flag-ye", "Yemen Flag", "🇾🇪", [], ["ye", "nation", "country", "banner"]], ["flag-yt", "Mayotte Flag", "🇾🇹", [], ["yt", "nation", "country", "banner"]], ["flag-za", "South Africa Flag", "🇿🇦", [], ["za", "nation", "country", "banner"]], ["flag-zm", "Zambia Flag", "🇿🇲", [], ["zm", "nation", "country", "banner"]], ["flag-zw", "Zimbabwe Flag", "🇿🇼", [], ["zw", "nation", "country", "banner"]], ["flag-england", "England Flag", "🏴󠁧󠁢󠁥󠁮󠁧󠁿", [], ["english"]], ["flag-scotland", "Scotland Flag", "🏴󠁧󠁢󠁳󠁣󠁴󠁿", [], ["scottish"]], ["flag-wales", "Wales Flag", "🏴󠁧󠁢󠁷󠁬󠁳󠁿", [], ["welsh"]]];
function Yn(e) {
  return typeof e == "string" ? e.toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim() : "";
}
const gs = Object.freeze(Tp.map(([e, t, n, a, o]) => Object.freeze({ id: e, name: t, emoji: n, aliases: Object.freeze(a), keywords: Object.freeze(o) }))), La = /* @__PURE__ */ new Map();
for (const e of gs)
  for (const t of [e.id, ...e.aliases])
    La.set(t.toLowerCase(), e), La.set(t.toLowerCase().replaceAll("-", "_"), e);
const Lp = ["smile", "joy", "heart", "+1", "tada", "rocket", "sparkles", "wave", "fire", "thinking_face", "eyes", "white_check_mark"], Rp = Lp.map((e) => La.get(e)).filter(Boolean), Pp = gs.map((e, t) => ({ entry: e, index: t, codes: [e.id, ...e.aliases].map(Yn), name: Yn(e.name), keywords: e.keywords.map(Yn) }));
function Fs(e) {
  return typeof e != "string" ? null : La.get(e.toLowerCase()) || null;
}
function Or(e = "", t = 8) {
  const n = Number.isInteger(t) ? Math.max(0, Math.min(50, t)) : 8;
  if (!n || typeof e != "string" || e.length > 100) return [];
  const a = Yn(e);
  if (!a) return Rp.slice(0, n);
  const o = a.split(" "), r = [];
  for (const i of Pp) {
    let s;
    if (i.codes.includes(a)) s = 0;
    else if (i.codes.some((l) => l.startsWith(a))) s = 1;
    else if (i.name.startsWith(a)) s = 2;
    else if (o.every((l) => [...i.codes, i.name, ...i.keywords].some((c) => c.startsWith(l)))) s = 3;
    else if (o.every((l) => [...i.codes, i.name, ...i.keywords].some((c) => c.includes(l)))) s = 4;
    else continue;
    r.push({ ...i, rank: s });
  }
  return r.sort((i, s) => i.rank - s.rank || i.index - s.index), r.slice(0, n).map((i) => i.entry);
}
function Ra(e) {
  var c;
  const t = e.selection;
  if (!(t instanceof fe) || !t.empty) return null;
  const { $from: n } = t;
  if (!n.parent.isTextblock || n.parent.type.spec.code || (c = e.storedMarks) != null && c.some((d) => d.type.name === "code" || d.type.name === "link")) return null;
  const a = (d) => d.type.name === "hardBreak" ? `
` : "￼", o = n.parent.textBetween(0, n.parentOffset, `
`, a), r = /(?:^|[\s([{“‘"'])(:([A-Za-z0-9_+-]{0,100})(:?)$)/.exec(o);
  if (!r || r[3] && !r[2]) return null;
  const i = n.parent.textBetween(n.parentOffset, n.parent.content.size, `
`, a);
  if (/^[A-Za-z0-9_+\-:]/.test(i)) return null;
  const s = t.from - r[1].length;
  let l = !1;
  return e.doc.nodesBetween(s, t.to, (d) => {
    d.isText && d.marks.some((h) => h.type.name === "code" || h.type.name === "link") && (l = !0);
  }), l ? null : { from: s, to: t.to, query: r[2], complete: r[3] === ":" };
}
function bs(e, t) {
  return ({ editor: n, state: a, tr: o, dispatch: r }) => {
    if (!n.isEditable || !e) return !1;
    const i = Fs(t), s = Ra(a);
    if (!i || !s || ["from", "to", "query", "complete"].some((l) => s[l] !== e[l])) return !1;
    if (r) {
      const l = a.storedMarks || a.selection.$from.marks();
      o.replaceWith(s.from, s.to, a.schema.text(i.emoji, l));
      const c = s.from + i.emoji.length;
      o.setSelection(fe.create(o.doc, c)).ensureMarks(l), r(Pe(o).scrollIntoView());
    }
    return !0;
  };
}
function Hp(e, t, n, a) {
  if (a !== ":" || !e.isEditable || e.view.composing) return !1;
  const o = e.state;
  if (!(o.selection instanceof fe) || !o.selection.empty || o.selection.from !== t || o.selection.to !== n) return !1;
  const r = o.tr.insertText(a, t, n), i = Ra({ doc: r.doc, selection: r.selection, storedMarks: r.storedMarks }), s = i != null && i.complete ? Fs(i.query) : null;
  return s ? (e.view.dispatch(r), e.commands.command(bs(i, s.id)), !0) : !1;
}
var Ip = G('<p role="status">More than 5,000 matches. Use a longer search before replacing.</p>'), Np = G('<section class="search-panel" aria-label="Find and replace"><div class="search-panel-heading"><strong>Find in page content</strong><button type="button" aria-label="Close find and replace">×</button></div> <div class="search-fields"><label>Find<input type="search" maxlength="200" placeholder="Search this page"/></label> <div class="search-navigation"><span role="status"> </span><button type="button" aria-label="Previous match">↑</button><button type="button" aria-label="Next match">↓</button></div> <label>Replace with<input maxlength="1000" placeholder="Replacement text"/></label> <div class="search-replace-actions"><button type="button">Replace</button><button type="button">Replace all</button></div></div> <div class="search-options"><label><input type="checkbox"/> Match case</label><label><input type="checkbox"/> Whole words</label><small>Enter: next · Shift+Enter: previous · Esc: close</small></div> <!></section>');
function zp(e, t) {
  ct(t, !0);
  let n = q(""), a = q(""), o = q(!1), r = q(!1), i = q({ matches: [], index: 0, limited: !1 }), s;
  function l() {
    t.editor.commands.command(Za({ query: u(n), caseSensitive: u(o), wholeWord: u(r), index: 0 }, !0));
  }
  function c(ne) {
    t.editor.commands.command(Za({ index: u(i).index + ne }, !0));
  }
  function d(ne) {
    t.locked || t.editor.commands.command(Nh(u(a), ne));
  }
  en(() => {
    const ne = t.editor.state.selection, ve = t.editor.state.doc.textBetween(ne.from, ne.to, " ");
    ve.length <= 200 && w(n, ve, !0);
    const $e = () => {
      w(i, Jt.getState(t.editor.state));
    };
    return t.editor.on("transaction", $e), l(), s.focus(), () => {
      t.editor.off("transaction", $e), t.editor.isDestroyed || t.editor.commands.command(Za({ query: "" }));
    };
  });
  var h = Np(), p = M(h), m = k(M(p)), f = k(p, 2), F = M(f), g = k(M(F));
  Qe(g, (ne) => s = ne, () => s);
  var y = k(F, 2), b = M(y), P = X(b, !0), _ = k(b), x = k(_), U = k(y, 2), j = k(M(U)), D = k(U, 2), C = M(D), R = k(C), E = k(f, 2), ee = M(E), I = M(ee), re = k(ee), ue = M(re), de = k(E, 2);
  {
    var he = (ne) => {
      var ve = Ip();
      z(ne, ve);
    };
    ge(de, (ne) => {
      u(i).limited && ne(he);
    });
  }
  Y(() => {
    J(P, u(i).matches.length ? u(i).index + 1 + " of " + u(i).matches.length : u(n) ? "No matches" : "Start typing"), _.disabled = !u(i).matches.length, x.disabled = !u(i).matches.length, j.disabled = t.locked, C.disabled = t.locked || !u(i).matches.length || u(i).limited, R.disabled = t.locked || !u(i).matches.length || u(i).limited;
  }), S("click", m, function(...ne) {
    var ve;
    (ve = t.onclose) == null || ve.apply(this, ne);
  }), S("input", g, (ne) => {
    w(n, ne.currentTarget.value, !0), l();
  }), S("keydown", g, (ne) => {
    ne.key === "Enter" && (ne.preventDefault(), c(ne.shiftKey ? -1 : 1)), ne.key === "Escape" && t.onclose();
  }), sn(g, () => u(n), (ne) => w(n, ne)), S("click", _, () => c(-1)), S("click", x, () => c(1)), sn(j, () => u(a), (ne) => w(a, ne)), S("click", C, () => d(!1)), S("click", R, () => d(!0)), S("change", I, (ne) => {
    w(o, ne.currentTarget.checked, !0), l();
  }), to(I, () => u(o), (ne) => w(o, ne)), S("change", ue, (ne) => {
    w(r, ne.currentTarget.checked, !0), l();
  }), to(ue, () => u(r), (ne) => w(r, ne)), z(e, h), dt();
}
gt(["click", "input", "keydown", "change"]);
var Wp = G('<div class="selection-tools" role="toolbar" aria-label="Selected text formatting"><!></div>'), Op = G('<p class="error" role="alert"> </p>'), qp = G('<div class="link-popover" role="dialog" aria-label="Edit link" tabindex="-1"><form><label>Link address</label><input type="text" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://example.com"/><!><div><button class="button button-small" type="submit">Apply link</button><button type="button" class="button button-secondary button-small">Remove</button><button class="text-link" type="button">Cancel</button></div></form></div>'), jp = G('<div class="rich-text-editor"><section class="writing-sheet" aria-label="Document editor"><div class="editor-toolbars"><!> <!></div> <div class="writing-surface"><!> <div class="tiptap-host"><div></div><!></div></div> <!></section> <!> <!> <!> <!></div>');
function Cm(e, t) {
  const n = Sn();
  ct(t, !0);
  let a = ke(t, "editable", 7, !0), o = ke(t, "ariaLabel", 3, "Rich text content"), r = ke(t, "resolveGallery", 3, null), i = ke(t, "customBlocks", 19, () => []), s = ke(t, "onChange", 3, () => {
  }), l = ke(t, "onReady", 3, () => {
  }), c = ke(t, "onRequestImage", 3, null), d = ke(t, "onRequestMedia", 3, null), h = ke(t, "onRequestPatterns", 3, null), p = ke(t, "onSavePattern", 3, null);
  const m = Lt(() => t.initialDocument), f = Lt(() => i()), F = n + "-emoji", g = n + "-link", y = le(() => !a());
  let b = q(null), P = q(0), _ = q(null), x = q(0), U = !1, j = q(null), D = q(0), C = null;
  const R = le(() => u(j) ? Or(u(j).query) : []);
  let E = q(null), ee = q(!1), I = null, re = q(null), ue = q(""), de = q(""), he = q(!1), ne, ve;
  gn(() => {
    const T = u(b), Z = a();
    T && Lt(() => {
      T.setEditable(Z, !1), Qo(P), Z || (w(_, null), w(j, null), w(E, null), w(ee, !1));
    });
  }), gn(() => {
    u(ee) && u(re) && u(re).focus();
  }), gn(() => {
    var Z;
    const T = (Z = u(b)) == null ? void 0 : Z.view.dom;
    T && (T.setAttribute("aria-autocomplete", "list"), u(j) && !u(y) ? (T.setAttribute("aria-controls", F + "-list"), u(R)[u(D)] ? T.setAttribute("aria-activedescendant", F + "-option-" + u(D)) : T.removeAttribute("aria-activedescendant")) : (T.removeAttribute("aria-controls"), T.removeAttribute("aria-activedescendant")));
  });
  function $e(T) {
    a(!!T);
  }
  function tt() {
    s()(Gh(u(b)), Kh(u(b)));
  }
  function nt(T, Z = "") {
    return ds(T, Z, u(b)).filter(($) => (c() || d() || !["image", "imageDetails"].includes($.external)) && (d() || !["file", "fileDetails", "video", "videoDetails", "gallery", "galleryDetails"].includes($.external)) && (h() || $.external !== "patterns"));
  }
  function pt() {
    var me, We, et;
    if (!u(b)) return;
    const { from: T, to: Z, empty: $, $from: ce } = u(b).state.selection;
    if (!$ && u(b).state.selection instanceof fe && u(b).isFocused) {
      const Re = u(b).view.coordsAtPos(T), wt = u(b).view.coordsAtPos(Z);
      w(E, { x: Math.max(16, Math.min(window.innerWidth - 340, (Re.left + wt.left) / 2 - 165)), y: Math.max(10, Re.top - 52) });
    } else w(E, null);
    if ((me = u(_)) != null && me.manual) {
      w(j, null);
      return;
    }
    const B = u(b).isFocused && u(b).isEditable && !u(y) && !u(b).view.composing ? Ra(u(b).state) : null;
    if (!B)
      w(j, null), C = null;
    else if (C !== B.from) {
      const Re = u(b).view.coordsAtPos(T), wt = ((We = u(j)) == null ? void 0 : We.from) === B.from && ((et = u(j)) == null ? void 0 : et.query) === B.query;
      w(D, wt ? Math.min(u(D), Math.max(0, Or(B.query).length - 1)) : 0, !0), w(j, { ...B, x: Math.max(8, Math.min(window.innerWidth - 348, Re.left)), y: Math.max(8, Math.min(window.innerHeight - 380, Re.bottom + 8)) }), w(E, null), w(_, null);
      return;
    } else w(j, null);
    const O = ce.parent.isTextblock ? ce.parent.textBetween(0, ce.parentOffset, `
`) : "", oe = /(?:^|\s)\/([^/\n]*)$/u.exec(O);
    if (oe && !U && $ && !u(b).isActive("codeBlock")) {
      const Re = u(b).view.coordsAtPos(T), wt = { from: T - oe[1].length - 1, to: T };
      w(_, { query: oe[1], ...wt, context: zt(u(b).state, wt), surface: "slash", manual: !1, x: Math.max(8, Math.min(window.innerWidth - 368, Re.left)), y: Math.max(8, Math.min(window.innerHeight - 430, Re.bottom + 8)) }), w(x, Math.min(u(x), Math.max(0, nt("slash", oe[1]).length - 1)), !0);
    } else
      w(_, null), oe || (U = !1);
  }
  function xe(T = !0) {
    T && u(j) && (C = u(j).from), w(j, null), w(D, 0);
  }
  function Ge(T) {
    if (!u(b) || u(y) || !u(j)) return;
    const Z = u(j);
    xe(!1), u(b).commands.command(bs(Z, T)) && u(b).commands.focus();
  }
  function at(T = !0) {
    var Z;
    w(_, null), U = !0, T && ((Z = u(b)) == null || Z.commands.focus());
  }
  function ot(T = null, Z = "slash") {
    var B, O;
    if (!u(b) || u(y)) return;
    xe();
    const $ = ((B = T == null ? void 0 : T.currentTarget) == null ? void 0 : B.getBoundingClientRect()) || u(b).view.coordsAtPos(u(b).state.selection.from), ce = ((O = u(_)) == null ? void 0 : O.context) || zt(u(b).state);
    w(_, { query: "", manual: !0, surface: Z, context: ce, x: Math.max(8, Math.min(window.innerWidth - 368, $.left)), y: Math.max(8, Math.min(window.innerHeight - 430, $.bottom + 8)) }), w(x, 0), w(E, null);
  }
  function Et(T, Z = null) {
    var B, O;
    if (!u(b) || u(y)) return;
    xe();
    const $ = qe(T, u(b)), ce = Z || ((B = u(_)) == null ? void 0 : B.context) || zt(u(b).state);
    if (!(!lt(u(b), T, ce) || ["image", "imageDetails"].includes($.external) && !c() && !d() || ["file", "fileDetails", "video", "videoDetails", "gallery", "galleryDetails"].includes($.external) && !d()))
      if (w(_, null), w(x, 0), U = !0, w(E, null), $.external === "link") {
        I = ce;
        const me = ce.bookmark.resolve(u(b).state.doc).$from.marks().find((We) => We.type.name === "link");
        w(ue, (me == null ? void 0 : me.attrs.href) || "", !0), w(de, ""), w(ee, !0);
      } else if (["image", "imageDetails", "file", "fileDetails", "video", "videoDetails", "gallery", "galleryDetails"].includes($.external)) {
        const oe = $.external.replace("Details", ""), me = ce.bookmark.resolve(u(b).state.doc);
        N(oe, { editor: u(b), index: $.external.endsWith("Details") ? me.$from.index(0) : null, ...$.external.endsWith("Details") ? { position: tl({ ...u(b).state, selection: me }, oe) } : {}, range: $.external.endsWith("Details") ? null : ce.range || { from: me.to, to: me.to } });
      } else $.external === "patterns" ? (O = h()) == null || O({ editor: u(b), context: ce }) : $.external === "find" ? w(he, !u(he)) : Tt(u(b), T, ce);
  }
  function N(T, Z) {
    const $ = T === "image" && c() ? c() : d();
    $ == null || $({ ...Z, kind: T });
  }
  function K(T) {
    ot(T);
  }
  function pe(T) {
    if (T.preventDefault(), !ko(u(ue))) {
      w(de, "Use https://, http://, mailto:, /path, or #section.");
      return;
    }
    Tt(u(b), "link", I, { href: u(ue) }) && (w(ee, !1), I = null);
  }
  en(() => {
    w(b, jh({ mediaDetailsKinds: [...c() || d() ? ["image"] : [], ...d() ? ["file", "video", "gallery"] : []], element: ne, document: m, editable: a(), isImageSource: t.isImageSource, isFileSource: t.isFileSource, resolveGallery: r(), customBlocks: f, editorProps: { attributes: { class: "tiptap writing-document", role: "textbox", "aria-label": o(), "aria-multiline": "true", spellcheck: "true" }, handleScrollToSelection: (B) => {
      if (!u(he)) return !1;
      const O = B.coordsAtPos(B.state.selection.from), oe = ve.querySelector(".editor-toolbars").getBoundingClientRect(), me = Math.max(16, oe.bottom + 16);
      return O.top < me ? window.scrollBy(0, O.top - me) : O.bottom > window.innerHeight - 30 && window.scrollBy(0, O.bottom - window.innerHeight + 30), !0;
    }, handlePaste: (B, O) => {
      var We, et;
      const oe = B.state.selection;
      if (!d() || u(y) || !oe.empty || !["doc", "section", "column"].includes((We = oe.$from.node(oe.$from.depth - 1)) == null ? void 0 : We.type.name) || oe.$from.parent.type.name !== "paragraph" || oe.$from.parent.content.size !== 0) return !1;
      const me = el(((et = O.clipboardData) == null ? void 0 : et.getData("text/plain")) || "");
      return me ? (N("video", { editor: u(b), index: null, range: { from: oe.from, to: oe.to }, sourceUrl: me.sourceUrl }), !0) : !1;
    }, handleDoubleClickOn: (B, O, oe, me, We, et) => {
      if (!et || u(y) || !["image", "file", "video", "gallery"].includes(oe.type.name)) return !1;
      const Re = oe.type.name;
      return (Re === "image" ? !c() && !d() : !d()) ? !1 : (N(Re, { editor: u(b), index: B.state.doc.resolve(me).index(0), position: me, range: null }), !0);
    }, handleTextInput: (B, O, oe, me) => {
      var et;
      if (!u(b) || u(y) || B.composing || (et = u(_)) != null && et.manual) return !1;
      const We = Ra(u(b).state);
      return We && C === We.from ? !1 : Hp(u(b), O, oe, me);
    }, handleKeyDown: (B, O) => {
      if (O.isComposing || O.keyCode === 229) return !1;
      if (u(j) && !u(y)) {
        if (O.key === "Escape")
          return xe(), !0;
        if (!O.shiftKey && !O.ctrlKey && !O.metaKey && !O.altKey && (O.key === "ArrowDown" || O.key === "ArrowUp"))
          return u(R).length ? (w(D, (u(D) + (O.key === "ArrowDown" ? 1 : -1) + u(R).length) % u(R).length), !0) : !1;
        if (!O.shiftKey && !O.ctrlKey && !O.metaKey && !O.altKey && (O.key === "Enter" || O.key === "Tab") && u(R)[u(D)])
          return Ge(u(R)[u(D)].id), !0;
      }
      if (!u(_)) return !1;
      const oe = nt(u(_).surface || "slash", u(_).query);
      if (O.key === "Escape")
        return at(!1), !0;
      if (O.key === "ArrowDown" || O.key === "ArrowUp") {
        const me = O.key === "ArrowDown" ? 1 : -1;
        for (let We = 0; We < oe.length && (w(x, (u(x) + me + oe.length) % oe.length), !lt(u(b), oe[u(x)].id, u(_).context)); We++)
          ;
        return !0;
      }
      return O.key === "Enter" && oe.length ? (Et(oe[u(x)].id), !0) : !1;
    } }, onUpdate: () => {
      tt(), pt();
    }, onSelectionUpdate: pt, onFocus: pt, onTransaction: ({ transaction: B }) => {
      var O;
      Qo(P), (O = u(_)) != null && O.context && w(_, { ...u(_), context: Pr(u(_).context, B) }), I && (I = Pr(I, B));
    }, onBlur: ({ event: B }) => {
      B.relatedTarget instanceof Element && B.relatedTarget.closest(".selection-tools") || w(E, null), xe(!1);
    } }));
    const T = ({ kind: B, position: O }) => {
      u(y) || !Number.isInteger(O) || N(B, { editor: u(b), index: u(b).state.doc.resolve(O).index(0), position: O, range: null });
    };
    u(b).on("mediaDetailsRequested", T), tt(), l()(u(b));
    const Z = (B) => {
      var O;
      B.target instanceof Element && B.target.closest(".action-picker, .emoji-picker") || (u(b).isFocused ? pt() : (w(E, null), w(j, null), (O = u(_)) != null && O.manual || w(_, null)));
    };
    window.addEventListener("scroll", Z, !0), window.addEventListener("resize", Z);
    const $ = (B) => {
      var O;
      u(j) && B.target instanceof Element && !B.target.closest(".emoji-picker") && !u(b).view.dom.contains(B.target) && xe(), (O = u(_)) != null && O.manual && B.target instanceof Element && !B.target.closest(".action-picker, .selection-tools, .writing-toolbar, .block-gutter") && at(!1);
    };
    window.addEventListener("pointerdown", $);
    const ce = (B) => {
      if (!(B.isComposing || B.keyCode === 229) && ((B.ctrlKey || B.metaKey) && B.key === "/" && B.target instanceof Element && ve.contains(B.target) && (B.preventDefault(), ot()), (B.ctrlKey || B.metaKey) && B.key.toLowerCase() === "f" && B.target instanceof Element && ve.contains(B.target) && (B.preventDefault(), w(he, !0)), B.key === "Escape")) {
        const O = u(he) || u(ee);
        w(he, !1), xe(), w(ee, !1), I = null, w(_, null), O && (B.preventDefault(), u(b).commands.focus());
      }
    };
    return ve.addEventListener("keydown", ce), () => {
      window.removeEventListener("scroll", Z, !0), window.removeEventListener("resize", Z), ve.removeEventListener("keydown", ce), window.removeEventListener("pointerdown", $), u(b).off("mediaDetailsRequested", T), u(b).destroy();
    };
  });
  var ye = { setEditable: $e }, He = jp(), Ie = M(He), Me = M(Ie), _e = M(Me);
  {
    let T = le(() => !!(c() || d()));
    wp(_e, { get editor() {
      return u(b);
    }, get transaction() {
      return u(P);
    }, get locked() {
      return u(y);
    }, get findOpen() {
      return u(he);
    }, get imageEnabled() {
      return u(T);
    }, onaction: (Z) => Et(Z, zt(u(b).state)), oninsert: K, ontools: (Z) => ot(Z, "toolbar"), onsymbols: (Z) => ot(Z, "symbols"), children: (Z, $) => {
      var ce = Ao(), B = Ye(ce);
      Gn(B, () => t.toolbarActions ?? Vt), z(Z, ce);
    }, $$slots: { default: !0 } });
  }
  var L = k(_e, 2);
  {
    var W = (T) => {
      zp(T, { get editor() {
        return u(b);
      }, get locked() {
        return u(y);
      }, onclose: () => {
        w(he, !1), u(b).commands.focus();
      } });
    };
    ge(L, (T) => {
      u(he) && u(b) && T(W);
    });
  }
  var v = k(Me, 2), H = M(v);
  Gn(H, () => t.header ?? Vt);
  var V = k(H, 2), ie = M(V);
  Qe(ie, (T) => ne = T, () => ne);
  var Ee = k(ie);
  {
    var Ue = (T) => {
      {
        let Z = le(() => p() ? (B) => p()({ editor: u(b), document: { version: 1, type: "doc", content: [u(b).state.doc.child(B).toJSON()] } }) : null), $ = le(() => c() || d() ? (B) => N("image", { editor: u(b), index: B, range: null }) : null), ce = le(() => d() ? (B, O) => N(B, { editor: u(b), index: O, range: null }) : null);
        rp(T, { get editor() {
          return u(b);
        }, get locked() {
          return u(y);
        }, onblocks: K, get onpattern() {
          return u(Z);
        }, get onimage() {
          return u($);
        }, get onmedia() {
          return u(ce);
        } });
      }
    };
    ge(Ee, (T) => {
      u(b) && T(Ue);
    });
  }
  var te = k(v, 2);
  Gn(te, () => t.footer ?? Vt);
  var ae = k(Ie, 2);
  {
    var Ae = (T) => {
      {
        let Z = le(() => !!(c() || d())), $ = le(() => !!d()), ce = le(() => !!h());
        xp(T, { get editor() {
          return u(b);
        }, get transaction() {
          return u(P);
        }, get locked() {
          return u(y);
        }, get picker() {
          return u(_);
        }, get index() {
          return u(x);
        }, get imageEnabled() {
          return u(Z);
        }, get mediaEnabled() {
          return u($);
        }, get patternsEnabled() {
          return u(ce);
        }, onquery: (B) => {
          w(_, { ...u(_), query: B }), w(x, 0);
        }, onindex: (B) => {
          w(x, B, !0);
        }, onchoose: (B) => Et(B), onclose: at });
      }
    };
    ge(ae, (T) => {
      u(_) && u(b) && T(Ae);
    });
  }
  var be = k(ae, 2);
  {
    var Ne = (T) => {
      Mp(T, { get id() {
        return F;
      }, get picker() {
        return u(j);
      }, get options() {
        return u(R);
      }, get index() {
        return u(D);
      }, onindex: (Z) => {
        w(D, Z, !0);
      }, onchoose: Ge, onclose: () => xe() });
    };
    ge(be, (T) => {
      u(j) && u(b) && !u(y) && T(Ne);
    });
  }
  var ze = k(be, 2);
  {
    var yt = (T) => {
      var Z = Wp();
      let $;
      var ce = M(Z);
      fs(ce, { get editor() {
        return u(b);
      }, get transaction() {
        return u(P);
      }, get locked() {
        return u(y);
      }, onaction: (B) => Et(B, zt(u(b).state)) }), Y(() => $ = mt(Z, "", $, { left: `${u(E).x ?? ""}px`, top: `${u(E).y ?? ""}px` })), z(T, Z);
    };
    ge(ze, (T) => {
      u(E) && u(b) && !u(y) && !u(_) && !u(j) && T(yt);
    });
  }
  var Be = k(ze, 2);
  {
    var je = (T) => {
      var Z = qp(), $ = M(Z), ce = M($), B = k(ce);
      Qe(B, (Re) => w(re, Re), () => u(re));
      var O = k(B);
      {
        var oe = (Re) => {
          var wt = Op(), qa = X(wt, !0);
          Y(() => J(qa, u(de))), z(Re, wt);
        };
        ge(O, (Re) => {
          u(de) && Re(oe);
        });
      }
      var me = k(O), We = k(M(me)), et = k(We);
      Y(() => {
        Q(ce, "for", g), Q(B, "id", g);
      }), Ke("submit", $, pe), sn(B, () => u(ue), (Re) => w(ue, Re)), S("click", We, () => {
        Tt(u(b), "unlink", I), w(ee, !1), I = null;
      }), S("click", et, () => {
        w(ee, !1), I = null, u(b).commands.focus();
      }), z(T, Z);
    };
    ge(Be, (T) => {
      u(ee) && T(je);
    });
  }
  return Qe(He, (T) => ve = T, () => ve), z(e, He), dt(ye);
}
gt(["click"]);
function Gp(e) {
  const { from: t, to: n, $from: a } = e.selection, o = [];
  return e.doc.forEach((r, i, s) => {
    (t === n ? s === a.index(0) : i < n && i + r.nodeSize > t) && o.push(r.toJSON());
  }), { version: 1, type: "doc", content: o };
}
function Up(e, t, n = null, a = () => !0) {
  var o, r;
  if (!(e != null && e.isEditable) || (t == null ? void 0 : t.version) !== 1 || t.type !== "doc" || !Array.isArray(t.content) || !t.content.length) return !1;
  try {
    const i = t.content.map((h) => e.schema.nodeFromJSON(h)), s = e.state.tr;
    n && (s.setSelection(n.bookmark.resolve(s.doc)), ((o = n.range) == null ? void 0 : o.to) > ((r = n.range) == null ? void 0 : r.from) && s.delete(n.range.from, n.range.to));
    const l = i.some((h) => h.type.name === "section") ? ["doc"] : i.some((h) => h.type.name === "columns") ? ["doc", "section"] : ["doc", "section", "column"];
    if (!En(s, i, { containers: l, selectInside: !0 }) || !a({ ...s.doc.toJSON(), version: 1 })) return !1;
    Pe(s);
    const c = e.state.doc;
    e.view.dispatch(s.scrollIntoView());
    const d = !e.state.doc.eq(c);
    return d && e.commands.focus(), d;
  } catch {
    return !1;
  }
}
function Yo(e, t = 25e4) {
  try {
    let n = function(i, s) {
      return s > 12 || ++o > 3e3 || i.type === "dynamicBlock" && ++r > 10 ? !1 : (i.content || []).every((l) => n(l, s + 1));
    };
    const a = JSON.stringify(e).replace(/[/\u0080-\uffff]/g, (i) => i === "/" ? "\\/" : "\\u" + i.charCodeAt(0).toString(16).padStart(4, "0"));
    if (new TextEncoder().encode(a).length > t) return !1;
    let o = 0, r = 0;
    return n(e, 0);
  } catch {
    return !1;
  }
}
function Am(e) {
  function t(n) {
    return n.type === "dynamicBlock" || (n.content || []).some(t);
  }
  return Yo(e, 25e3) && !t(e);
}
var Kp = G('<li class="svelte-7w0q8n"> </li>'), Vp = G('<p class="microcopy svelte-7w0q8n"> </p>'), Jp = G('<section class="pattern-preview svelte-7w0q8n"><h3 class="svelte-7w0q8n"> </h3> <ul class="svelte-7w0q8n"></ul> <!></section>'), Xp = G('<p class="form-alert" role="alert"> </p>'), Yp = G('<form class="pattern-save-form"><p> </p> <label for="pattern-name">Pattern name</label><input id="pattern-name" maxlength="120" required="" placeholder="For example, Newsletter invitation"/> <div class="dialog-actions"><button class="button" type="submit"> </button> <button class="button button-secondary" type="button">Replace a saved pattern</button> <button class="button button-secondary" type="button">Cancel</button></div></form>'), Qp = G('<p role="status"><strong> </strong> is ready to insert using the updated blocks.</p> <button class="button" type="button">Done</button>', 1), Zp = G('<button class="button" type="button">Review latest version</button>'), $p = G('<button class="button" type="submit"> </button>'), em = G('<button class="button button-secondary" type="button">Save as a new pattern</button>'), tm = G(`<form class="pattern-save-form"><p>Replace <strong> </strong> with the selected blocks. Future insertions use the updated pattern.
                Copies already inserted into pages or posts keep their content.</p> <div class="pattern-comparison svelte-7w0q8n"><!> <!></div> <div class="dialog-actions"><!> <button class="button button-secondary" type="button">Choose another pattern</button> <!></div></form>`), nm = G('<p role="status">Loading patterns…</p>'), am = G('<button class="pattern-choice" type="button"><span class="pattern-glyph" aria-hidden="true">▣</span><span><strong> </strong><small> </small></span><span aria-hidden="true"> </span></button>'), om = G('<p class="empty-state"> </p>'), rm = G('<div class="pattern-library-tools"><label class="sr-only" for="pattern-search">Search patterns</label><input id="pattern-search" type="search" maxlength="100" placeholder="Find a pattern…"/> <button class="button button-secondary button-small" type="button"> </button></div> <p class="microcopy"> </p> <div class="pattern-results"><!></div> <div class="pattern-library-footer"><a target="_blank" rel="noopener noreferrer">Manage patterns ↗</a><div><button type="button">Previous</button><span> </span><button type="button">Next</button></div></div>', 1), im = G('<dialog class="pattern-dialog"><div class="dialog-heading"><div><p class="eyebrow">Reusable blocks</p><h2 tabindex="-1"> </h2></div><button class="icon-button" type="button" aria-label="Close patterns">×</button></div> <!> <!></dialog>');
function xm(e, t) {
  ct(t, !0);
  const n = (L, W = Vt, v = Vt) => {
    var H = Jp(), V = M(H), ie = X(V, !0), Ee = k(V, 2);
    Ve(Ee, 21, () => v().slice(0, nt), ut, (ae, Ae) => {
      var be = Kp(), Ne = X(be, !0);
      Y((ze) => J(Ne, ze), [() => pt(u(Ae))]), z(ae, be);
    });
    var Ue = k(Ee, 2);
    {
      var te = (ae) => {
        var Ae = Vp(), be = X(Ae);
        Y(() => J(be, `And ${v().length - nt} more ${v().length - nt === 1 ? "block" : "blocks"}`)), z(ae, Ae);
      };
      ge(Ue, (ae) => {
        v().length > nt && ae(te);
      });
    }
    Y(() => J(ie, W())), z(L, H);
  };
  let a = ke(t, "validateDocument", 3, Yo), o, r;
  const i = Lt(() => t.request);
  let s = q(on(i.mode || "insert")), l = q(""), c = q(""), d = q(0), h = q(0), p = q([]), m = q(!1), f = q(!1), F = q(!1), g = q(""), y = q(null), b = q(null), P = le(() => ({ insert: "Your pattern library", save: "Save a pattern", replace: u(y) ? "Review replacement" : "Choose a pattern to replace", done: "Pattern replaced" })[u(s)]);
  const _ = Lt(() => i.document || Gp(t.editor.state)), x = 20;
  let U = 0, j, D = !1;
  const C = /* @__PURE__ */ new Set();
  function R() {
    D = !1, ++U, clearTimeout(j);
    for (const L of C) L.abort();
    C.clear();
  }
  function E() {
    u(F) || (R(), o.close());
  }
  function ee() {
    R(), t.onclose();
  }
  async function I(L, W = {}) {
    const v = new AbortController();
    C.add(v);
    const H = W.method === "PUT" ? setTimeout(() => v.abort(), 15e3) : void 0;
    try {
      const V = await fetch(L, { credentials: "same-origin", ...W, signal: v.signal, headers: { Accept: "application/json", ...W.headers } }), ie = await V.json().catch(() => ({}));
      if (!V.ok || V.redirected)
        throw Object.assign(new Error(ie.message || ie.detail || "Could not load patterns. Check your session and try again."), { status: V.status });
      return ie;
    } finally {
      clearTimeout(H), C.delete(v);
    }
  }
  async function re(L = 0) {
    if (!D) return;
    const W = ++U;
    w(d, L, !0), w(m, !0), w(g, "");
    try {
      const v = new URL(t.config.patternsUrl, window.location.origin);
      v.searchParams.set("search", u(c)), v.searchParams.set("offset", String(L)), v.searchParams.set("limit", String(x));
      const H = await I(v);
      if (!D || W !== U) return;
      w(p, H.items), w(h, H.total, !0);
    } catch (v) {
      D && W === U && w(g, v.message, !0);
    } finally {
      D && W === U && w(m, !1);
    }
  }
  function ue(L) {
    w(c, L, !0), clearTimeout(j), ++U, j = setTimeout(() => re(), 250);
  }
  async function de() {
    await Qn(), D && (r == null || r.focus());
  }
  function he(L) {
    ++U, clearTimeout(j);
    const W = u(s) === L;
    w(s, L, !0), w(g, ""), w(m, !1), w(y, null), w(b, null), L === "replace" && (W || w(c, ""), re(W ? u(d) : 0)), de();
  }
  async function ne(L) {
    var W;
    if (!(!D || u(f))) {
      w(f, !0), w(g, "");
      try {
        const v = await I(t.config.patternsUrl + "/" + L);
        if (!D) return;
        if (v.id !== L || typeof v.name != "string" || !Number.isInteger(v.version) || v.version < 1 || !Array.isArray((W = v.document) == null ? void 0 : W.content))
          throw new Error("Could not read this pattern. Check the library and try again.");
        w(y, v), w(b, null), await de();
      } catch (v) {
        D && (v.status === 404 ? (w(b, "removed"), u(y) || await re(u(p).length > 1 ? u(d) : Math.max(0, u(d) - x)), D && w(g, "This pattern was removed. Choose another pattern or create a new one.")) : w(g, v.message, !0));
      } finally {
        D && w(f, !1);
      }
    }
  }
  async function ve(L) {
    if (!(!D || u(f))) {
      w(f, !0), w(g, "");
      try {
        const W = await I(t.config.patternsUrl + "/" + L);
        if (!D) return;
        let v = !1;
        if (!Up(t.editor, W.document, i.context, (V) => (v = !a()(V), !v))) throw new Error(v ? "This pattern would make the document too large or complex to save. Try a smaller pattern or remove some existing blocks." : "This pattern cannot be inserted here. Check the document block limits and try another position.");
        E();
      } catch (W) {
        D && w(g, W.message, !0);
      } finally {
        D && w(f, !1);
      }
    }
  }
  async function $e(L) {
    L.preventDefault();
    const W = u(s) === "replace";
    if (!(!D || u(f) || W && (!u(y) || u(b)))) {
      w(f, !0), w(g, ""), w(F, W);
      try {
        const v = await I(W ? t.config.patternsUrl + "/" + u(y).id : t.config.patternsUrl, { method: W ? "PUT" : "POST", headers: { "Content-Type": "application/json", "X-CSRF-Token": t.config.csrf }, body: JSON.stringify({ name: W ? u(y).name : u(l), version: W ? u(y).version : 0, document: _ }) });
        if (!D) return;
        if (typeof (v == null ? void 0 : v.id) != "string" || !/^[a-f0-9]{32}$/.test(v.id) || !Number.isInteger(v.version) || v.version < 1 || W && (v.id !== u(y).id || v.version !== u(y).version + 1))
          throw new Error("The save could not be confirmed. Check the pattern library before trying again.");
        W ? (w(s, "done"), await de()) : E();
      } catch (v) {
        D && W && (v.status === 409 || v.status === void 0 || v.status >= 500) ? (w(b, "recheck"), w(g, v.status === 409 ? "This pattern changed since you opened it. Review the latest version before replacing it." : "The replacement could not be confirmed. Review the latest version before trying again.", !0)) : D && W && v.status === 404 ? (w(b, "removed"), w(g, "This pattern was removed. Choose another pattern or create a new one.")) : D && w(g, v.message, !0);
      } finally {
        D && (w(f, !1), w(F, !1));
      }
    }
  }
  function tt(L) {
    if (L.type === "text") return L.text ?? "";
    if (L.type === "hardBreak") return " ";
    if (Array.isArray(L.content) && L.content.length) return L.content.map(tt).join(L.type === "paragraph" || L.type === "heading" ? "" : " ");
    const { alt: W, caption: v, title: H } = L.attrs ?? {};
    return [W, v, H].find((V) => typeof V == "string" && V.trim()) ?? "";
  }
  const nt = 4;
  function pt(L) {
    const W = tt(L).replace(/\s+/g, " ").trim();
    if (W.length > 160) return W.slice(0, 157) + "…";
    const v = L.type.replace(/([a-z])([A-Z])/g, "$1 $2");
    return W || v.charAt(0).toUpperCase() + v.slice(1);
  }
  en(() => (D = !0, o.showModal(), u(s) === "insert" && re(), R));
  var xe = im(), Ge = M(xe), at = M(Ge), ot = k(M(at)), Et = X(ot, !0);
  Qe(ot, (L) => r = L, () => r);
  var N = k(at), K = k(Ge, 2);
  {
    var pe = (L) => {
      var W = Xp(), v = X(W, !0);
      Y(() => J(v, u(g))), z(L, W);
    };
    ge(K, (L) => {
      u(g) && L(pe);
    });
  }
  var ye = k(K, 2);
  {
    var He = (L) => {
      var W = Yp(), v = M(W), H = X(v), V = k(v, 3), ie = k(V, 2), Ee = M(ie), Ue = X(Ee, !0), te = k(Ee, 2), ae = k(te, 2);
      Y((Ae) => {
        J(H, `Save ${_.content.length ?? ""}
                ${_.content.length === 1 ? "block" : "blocks"} for everyone editing this site. Inserting a pattern makes
                an independent copy.`), V.disabled = u(f), Ee.disabled = Ae, J(Ue, u(f) ? "Saving…" : "Save pattern"), te.disabled = u(f);
      }, [() => u(f) || !u(l).trim()]), Ke("submit", W, $e), sn(V, () => u(l), (Ae) => w(l, Ae)), S("click", te, () => he("replace")), S("click", ae, E), z(L, W);
    }, Ie = (L) => {
      var W = Qp(), v = Ye(W), H = M(v), V = X(H, !0), ie = k(v, 2);
      Y(() => J(V, u(y).name)), S("click", ie, E), z(L, W);
    }, Me = (L) => {
      var W = tm(), v = M(W), H = k(M(v)), V = X(H, !0), ie = k(v, 2), Ee = M(ie);
      n(Ee, () => "Current pattern", () => u(y).document.content);
      var Ue = k(Ee, 2);
      n(Ue, () => "Selected blocks", () => _.content);
      var te = k(ie, 2), ae = M(te);
      {
        var Ae = (Be) => {
          var je = Zp();
          Y(() => je.disabled = u(f)), S("click", je, () => ne(u(y).id)), z(Be, je);
        }, be = (Be) => {
          var je = $p(), T = X(je, !0);
          Y(() => {
            je.disabled = u(f), J(T, u(f) ? "Replacing…" : "Replace pattern");
          }), z(Be, je);
        };
        ge(ae, (Be) => {
          u(b) === "recheck" ? Be(Ae) : u(b) || Be(be, 1);
        });
      }
      var Ne = k(ae, 2), ze = k(Ne, 2);
      {
        var yt = (Be) => {
          var je = em();
          Y(() => je.disabled = u(f)), S("click", je, () => he("save")), z(Be, je);
        };
        ge(ze, (Be) => {
          u(b) === "removed" && Be(yt);
        });
      }
      Y(() => {
        J(V, u(y).name), Ne.disabled = u(f);
      }), Ke("submit", W, $e), S("click", Ne, () => he("replace")), z(L, W);
    }, _e = (L) => {
      var W = rm(), v = Ye(W), H = k(M(v)), V = k(H, 2), ie = X(V, !0), Ee = k(v, 2), Ue = X(Ee, !0), te = k(Ee, 2), ae = M(te);
      {
        var Ae = ($) => {
          var ce = nm();
          z($, ce);
        }, be = ($) => {
          var ce = Ao(), B = Ye(ce);
          Ve(B, 17, () => u(p), ut, (O, oe) => {
            var me = am(), We = k(M(me)), et = M(We), Re = X(et, !0), wt = k(et), qa = X(wt), ys = k(We), ws = X(ys, !0);
            Y(() => {
              me.disabled = u(f), J(Re, u(oe).name), J(qa, `${u(oe).blocks ?? ""} ${u(oe).blocks === 1 ? "block" : "blocks"}`), J(ws, u(s) === "replace" ? "›" : "＋");
            }), S("click", me, () => u(s) === "replace" ? ne(u(oe).id) : ve(u(oe).id)), z(O, me);
          }, (O) => {
            var oe = om(), me = X(oe, !0);
            Y(() => J(me, u(c) ? "No patterns match your search." : u(s) === "replace" ? "There are no saved patterns to replace." : "Save your first pattern from a block’s ⋮ menu, or select blocks and save them here.")), z(O, oe);
          }), z($, ce);
        };
        ge(ae, ($) => {
          u(m) ? $(Ae) : $(be, -1);
        });
      }
      var Ne = k(te, 2), ze = M(Ne), yt = k(ze), Be = M(yt), je = k(Be), T = X(je), Z = k(je);
      Y(($) => {
        qr(H, u(c)), H.disabled = u(f), V.disabled = u(f), J(ie, u(s) === "replace" ? "Save as a new pattern" : "Save selected blocks"), J(Ue, u(s) === "replace" ? "Choose the pattern you want to replace with the selected blocks." : "Patterns insert a copy of saved blocks. Later edits stay local to this document."), Q(te, "aria-busy", u(m) || u(f)), Q(ze, "href", t.config.patternsAdminUrl), Be.disabled = u(m) || u(f) || u(d) === 0, J(T, `${u(h) ? u(d) + 1 : 0}–${$ ?? ""} of ${u(h) ?? ""}`), Z.disabled = u(m) || u(f) || u(d) + x >= u(h);
      }, [() => Math.min(u(d) + x, u(h))]), S("input", H, ($) => ue($.currentTarget.value)), S("click", V, () => he("save")), S("click", Be, () => re(Math.max(0, u(d) - x))), S("click", Z, () => re(u(d) + x)), z(L, W);
    };
    ge(ye, (L) => {
      u(s) === "save" ? L(He) : u(s) === "done" ? L(Ie, 1) : u(y) ? L(Me, 2) : L(_e, -1);
    });
  }
  Qe(xe, (L) => o = L, () => o), Y(() => {
    Q(xe, "aria-label", u(P)), J(Et, u(P)), N.disabled = u(F);
  }), Ke("close", xe, ee), Ke("cancel", xe, (L) => {
    L.preventDefault(), E();
  }), S("click", N, E), z(e, xe), dt();
}
gt(["click", "input"]);
var sm = G('<label class="svelte-1b2gbjc">Columns<select class="svelte-1b2gbjc"><option>2 columns</option><option>3 columns</option><option>4 columns</option></select></label>'), lm = G('<li><div class="gallery-editor-image-tools svelte-1b2gbjc"><button type="button" class="gallery-drag svelte-1b2gbjc" draggable="true">⠿</button><img alt="" loading="lazy" class="svelte-1b2gbjc"/><div class="svelte-1b2gbjc"><button type="button" class="svelte-1b2gbjc">↑</button><button type="button" class="svelte-1b2gbjc">↓</button><button type="button" class="danger-text svelte-1b2gbjc">Remove</button></div></div> <div class="gallery-image-text svelte-1b2gbjc"><label class="svelte-1b2gbjc">Alternative text <span class="svelte-1b2gbjc"> </span></label><input maxlength="500" placeholder="Describe the image; leave empty for decoration" class="svelte-1b2gbjc"/><label class="svelte-1b2gbjc">Caption</label><input maxlength="1000" placeholder="Optional context below this image" class="svelte-1b2gbjc"/></div></li>'), um = G('<p class="gallery-editor-empty svelte-1b2gbjc">Choose images from your library or upload new ones.</p>'), cm = G('<p class="form-alert" role="alert"> </p>'), dm = G('<button class="button button-secondary" type="button">Save as reusable gallery</button>'), hm = G('<dialog class="gallery-editor-dialog svelte-1b2gbjc" aria-label="Gallery settings"><form class="svelte-1b2gbjc"><header class="svelte-1b2gbjc"><div><p class="eyebrow svelte-1b2gbjc">Independent gallery</p><h2 class="svelte-1b2gbjc"> </h2><p class="svelte-1b2gbjc">Arrange these images here, or save a named gallery to reuse.</p></div><button class="icon-button" type="button" aria-label="Close gallery settings">×</button></header> <div class="gallery-editor-options svelte-1b2gbjc"><label class="svelte-1b2gbjc">Layout<select class="svelte-1b2gbjc"><option>Image grid</option><option>Slideshow</option></select></label> <!> <label class="gallery-lightbox-option svelte-1b2gbjc"><input type="checkbox"/> Open images in a lightbox</label></div> <div class="gallery-image-heading svelte-1b2gbjc"><h3 class="svelte-1b2gbjc">Images <span class="svelte-1b2gbjc"> </span></h3><button class="button button-secondary button-small" type="button">Add images</button></div> <p class="microcopy">Drag an image handle or use its arrow buttons to change the order. Slideshows advance manually.</p> <ol class="gallery-editor-images svelte-1b2gbjc"></ol> <!> <!> <footer class="svelte-1b2gbjc"><!><button class="button button-secondary" type="button">Cancel</button><button class="button" type="submit"> </button></footer></form></dialog> <!>', 1);
function pm(e, t) {
  const n = Sn();
  ct(t, !0);
  let a = ke(t, "onSaveToLibrary", 3, null), o = 0;
  const r = Lt(() => t.initialDraft);
  let i = q(on((r.images || []).map((v) => ({ ...v, key: String(o++) })))), s = q(on(r.layout || "grid")), l = q(on(r.columns || 3)), c = q(on(r.lightbox ?? !0)), d = q(!1), h, p = q(""), m = q(null);
  const f = le(() => u(i).map((v) => v.src.split("/").at(-1)));
  function F(v) {
    const H = ol(u(i), v, () => o++);
    w(i, [...u(i), ...H], !0), w(d, !1), w(p, "");
  }
  function g(v, H) {
    w(i, al(u(i), v, H), !0);
  }
  function y() {
    return { images: u(i).map(ei), layout: u(s), columns: u(l), lightbox: u(c) };
  }
  function b(v) {
    v.preventDefault();
    try {
      t.onapply(y());
    } catch (H) {
      w(p, H.message, !0);
    }
  }
  en(() => {
    h.showModal(), u(i).length || w(d, !0);
  });
  var P = hm(), _ = Ye(P), x = M(_), U = M(x), j = M(U), D = k(M(j)), C = X(D, !0), R = k(j), E = k(U, 2), ee = M(E), I = k(M(ee)), re = M(I);
  re.value = re.__value = "grid";
  var ue = k(re);
  ue.value = ue.__value = "slideshow";
  var de;
  $a(I);
  var he = k(ee, 2);
  {
    var ne = (v) => {
      var H = sm(), V = k(M(H)), ie = M(V);
      ie.value = ie.__value = 2;
      var Ee = k(ie);
      Ee.value = Ee.__value = 3;
      var Ue = k(Ee);
      Ue.value = Ue.__value = 4;
      var te;
      $a(V), Y(() => {
        te !== (te = u(l)) && (V.value = (V.__value = te) ?? "", eo(V, te));
      }), S("change", V, (ae) => {
        w(l, Number(ae.currentTarget.value), !0);
      }), z(v, H);
    };
    ge(he, (v) => {
      u(s) === "grid" && v(ne);
    });
  }
  var ve = k(he, 2), $e = M(ve), tt = k(E, 2), nt = M(tt), pt = k(M(nt)), xe = X(pt), Ge = k(nt), at = k(tt, 4);
  Ve(at, 23, () => u(i), (v) => v.key, (v, H, V) => {
    var ie = lm();
    let Ee;
    var Ue = M(ie), te = M(Ue), ae = k(te), Ae = k(ae), be = M(Ae), Ne = k(be), ze = k(Ne), yt = k(Ue, 2), Be = M(yt), je = k(M(Be)), T = X(je), Z = k(Be), $ = k(Z), ce = k($);
    Y(() => {
      Ee = Wt(ie, 1, "svelte-1b2gbjc", null, Ee, { "is-dragging": u(m) === u(V) }), Q(te, "aria-label", "Drag image " + (u(V) + 1) + " to reorder"), Q(ae, "src", u(H).src), Q(be, "aria-label", "Move image " + (u(V) + 1) + " earlier"), be.disabled = u(V) === 0, Q(Ne, "aria-label", "Move image " + (u(V) + 1) + " later"), Ne.disabled = u(V) === u(i).length - 1, Q(ze, "aria-label", "Remove image " + (u(V) + 1)), Q(Be, "for", n + "-alt-" + u(H).key), J(T, `Image ${u(V) + 1}`), Q(Z, "id", n + "-alt-" + u(H).key), Q($, "for", n + "-caption-" + u(H).key), Q(ce, "id", n + "-caption-" + u(H).key);
    }), Ke("dragover", ie, (B) => B.preventDefault()), Ke("drop", ie, (B) => {
      B.preventDefault(), u(m) !== null && g(u(m), u(V)), w(m, null);
    }), Ke("dragstart", te, (B) => {
      var O;
      w(m, u(V), !0), (O = B.dataTransfer) == null || O.setData("text/plain", String(u(V)));
    }), Ke("dragend", te, () => {
      w(m, null);
    }), S("click", be, () => g(u(V), u(V) - 1)), S("click", Ne, () => g(u(V), u(V) + 1)), S("click", ze, () => {
      w(i, u(i).filter((B) => B.key !== u(H).key), !0);
    }), sn(Z, () => u(H).alt, (B) => u(H).alt = B), sn(ce, () => u(H).caption, (B) => u(H).caption = B), z(v, ie);
  });
  var ot = k(at, 2);
  {
    var Et = (v) => {
      var H = um();
      z(v, H);
    };
    ge(ot, (v) => {
      u(i).length || v(Et);
    });
  }
  var N = k(ot, 2);
  {
    var K = (v) => {
      var H = cm(), V = X(H, !0);
      Y(() => J(V, u(p))), z(v, H);
    };
    ge(N, (v) => {
      u(p) && v(K);
    });
  }
  var pe = k(N, 2), ye = M(pe);
  {
    var He = (v) => {
      var H = dm();
      Y(() => H.disabled = !u(i).length), S("click", H, () => a()(y())), z(v, H);
    };
    ge(ye, (v) => {
      a() && v(He);
    });
  }
  var Ie = k(ye), Me = k(Ie), _e = X(Me, !0);
  Qe(_, (v) => h = v, () => h);
  var L = k(_, 2);
  {
    var W = (v) => {
      {
        let H = le(() => jn - u(i).length);
        nl(v, { get media() {
          return t.media;
        }, get config() {
          return t.config;
        }, kind: "image", onSelectImages: F, get maxSelection() {
          return u(H);
        }, get excludedIds() {
          return u(f);
        }, selectionLabel: "Add to gallery", onclose: () => {
          w(d, !1), u(i).length || t.onclose();
        } });
      }
    };
    ge(L, (v) => {
      u(d) && v(W);
    });
  }
  Y(() => {
    J(C, t.editing ? "Gallery settings" : "Create a gallery"), de !== (de = u(s)) && (I.value = (I.__value = de) ?? "", eo(I, de)), J(xe, `${u(i).length ?? ""} / ${jn}`), Ge.disabled = u(i).length >= jn, Me.disabled = !u(i).length, J(_e, t.editing ? "Save gallery" : "Insert gallery");
  }), Ke("cancel", _, (v) => {
    v.preventDefault(), t.onclose();
  }), Ke("submit", x, b), S("click", R, function(...v) {
    var H;
    (H = t.onclose) == null || H.apply(this, v);
  }), S("change", I, (v) => {
    w(s, v.currentTarget.value, !0);
  }), to($e, () => u(c), (v) => w(c, v)), S("click", Ge, () => {
    w(d, !0);
  }), S("click", Ie, function(...v) {
    var H;
    (H = t.onclose) == null || H.apply(this, v);
  }), z(e, P), dt();
}
gt(["click", "change"]);
var mm = G('<div class="gallery-picker-local"><button type="button" class="gallery-text-button">Create a page-only gallery</button><span class="gallery-note">For images you only want to arrange here.</span></div>'), fm = G('<dialog class="gallery-picker-dialog" aria-label="Choose a saved gallery"><div class="gallery-picker-close"><button type="button" class="icon-button" aria-label="Close gallery library">×</button></div> <!> <!></dialog>');
function gm(e, t) {
  ct(t, !0);
  let n = ke(t, "initialGalleryId", 3, null), a = ke(t, "initialGalleryDraft", 3, null), o = ke(t, "onlocal", 3, null), r = ke(t, "onchanged", 3, () => {
  }), i = q(void 0), s = q(void 0);
  function l() {
    var F;
    (F = u(s)) == null || F.requestClose(t.onclose);
  }
  en(() => {
    u(i).showModal();
  });
  var c = fm(), d = M(c), h = X(d), p = k(d, 2);
  Qe(rl(p, { get media() {
    return t.media;
  }, get config() {
    return t.config;
  }, get initialGalleryId() {
    return n();
  }, get initialGalleryDraft() {
    return a();
  }, selecting: !0, get onselect() {
    return t.onselect;
  }, get onclose() {
    return t.onclose;
  }, get onchanged() {
    return r();
  } }), (F) => w(s, F, !0), () => u(s));
  var m = k(p, 2);
  {
    var f = (F) => {
      var g = mm(), y = M(g);
      S("click", y, () => {
        var b;
        return (b = u(s)) == null ? void 0 : b.requestClose(o());
      }), z(F, g);
    };
    ge(m, (F) => {
      o() && !n() && F(f);
    });
  }
  Qe(c, (F) => w(i, F), () => u(i)), Ke("cancel", c, (F) => {
    F.preventDefault(), l();
  }), S("click", h, l), z(e, c), dt();
}
gt(["click"]);
function Dm(e, t) {
  ct(t, !0);
  let n = ke(t, "index", 3, null), a = ke(t, "position", 3, null), o = ke(t, "range", 3, null), r = ke(t, "validateDocument", 3, Yo);
  const i = Lt(() => a() !== null ? t.editor.state.doc.nodeAt(a()) : n() !== null ? t.editor.state.doc.maybeChild(n()) : null), s = Lt(() => a() !== null || n() !== null), l = (i == null ? void 0 : i.type.name) === "gallery" ? i.attrs : {}, c = l.galleryId, d = Lt(() => !!t.config.galleryLibraryUrl);
  let h = q(on(s && !c || !d ? "local" : "library")), p = q(l), m = q(null);
  function f(x, { linked: U = !0 } = {}) {
    F({ images: x.images.map(ei), layout: x.layout, columns: x.columns, lightbox: x.lightbox, galleryId: U ? x.id : null });
  }
  function F(x) {
    if (s && (a() !== null ? t.editor.state.doc.nodeAt(a()) : t.editor.state.doc.maybeChild(n())) !== i)
      throw new Error("This gallery placement changed. Close the dialog and reopen it.");
    if (s && JSON.stringify($t(l)) === JSON.stringify($t(x))) {
      t.onclose();
      return;
    }
    const U = s ? a() !== null ? ps(a(), x, r()) : Ph(n(), x, r()) : Rh(x, o(), r());
    if (!t.editor.chain().focus().command(U).run())
      throw new Error("The gallery could not be placed here. Keep the document within its size limit, or choose fewer images.");
    t.onclose();
  }
  function g(x) {
    w(p, x), w(m, { ...x, name: "" }), w(h, "library");
  }
  var y = Ao(), b = Ye(y);
  {
    var P = (x) => {
      {
        let U = le(() => c || null), j = le(() => c ? null : () => {
          w(h, "local");
        });
        gm(x, { get media() {
          return t.media;
        }, get config() {
          return t.config;
        }, onselect: f, get onclose() {
          return t.onclose;
        }, get initialGalleryId() {
          return u(U);
        }, get initialGalleryDraft() {
          return u(m);
        }, onchanged: (D) => Lh(t.editor, D.id), get onlocal() {
          return u(j);
        } });
      }
    }, _ = (x) => {
      {
        let U = le(() => d ? g : null);
        pm(x, { get media() {
          return t.media;
        }, get config() {
          return t.config;
        }, get editing() {
          return s;
        }, get onclose() {
          return t.onclose;
        }, onapply: F, get initialDraft() {
          return u(p);
        }, get onSaveToLibrary() {
          return u(U);
        } });
      }
    };
    ge(b, (x) => {
      u(h) === "library" ? x(P) : x(_, -1);
    });
  }
  z(e, y), dt();
}
export {
  Dm as G,
  xm as P,
  Cm as R,
  Gh as a,
  qh as e,
  Gn as s,
  Am as w
};
