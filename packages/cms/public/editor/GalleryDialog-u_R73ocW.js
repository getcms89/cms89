import { B as vs, p as Tn, i as be, d as qt, k as Ft, s as $, c as N, f as U, a as to, h as no, e as Ur, g as Do } from "./disclose-version-CnlG9XNs.js";
import { o as tn, b as et, a as ln, c as ao } from "./index-client-DFzcSHFW.js";
import { y as _s, E as Es, d as yt, p as dt, b as w, g as u, m as $e, s as k, f as Z, i as B, c as L, h as X, n as Ve, j as ht, k as G, v as $n, o as Y, l as le, z as Bo, A as Yt, a as bn, u as vt, x as er, q as rn } from "./main-CgK37ROP.js";
import { p as fe } from "./props-CAY96Zv3.js";
import { P as je, d as Cs, F as Xe, S as Et, T as ge, a as Kr, N as pn, D as bt, b as Pt, c as st, E as Ye, e as pt, f as Vr, g as Jr, h as As, i as xs, u as Ds, j as Xr, l as Yr, m as Qr, n as xe, o as un, p as Te, q as Ht, s as jt, t as Qt, v as oo, x as Bs, y as Ss, z as Ms, A as Ts, R as Ls, B as Rs, C as Zr, G as Ps, H as Hs, I as Is, J as tr, K as $r, L as Ns, O as ea, Q as zs, U as Os, V as Ws, W as qs, X as js, Y as Gs, Z as Us, _ as Ks, $ as So, a0 as ta, a1 as Vs, a2 as ze, a3 as ei, a4 as An, a5 as ti, a6 as Js, a7 as Xs, a8 as Mo, a9 as Ys, aa as Qs, ab as Zs, ac as $s, ad as el, ae as tl, M as nl } from "./MediaLibrary-CCkRXCX7.js";
import { e as Je, i as ct } from "./each-CYLX-48P.js";
import { i as al, G as ol } from "./GalleriesWorkspace-C5HiAPNw.js";
function Kn(e, t, ...n) {
  var a = new vs(e);
  _s(() => {
    const o = t() ?? null;
    a.ensure(o, o && ((r) => o(r, ...n)));
  }, Es);
}
function rl(e = {}) {
  return new je({ view(t) {
    return new il(t, e);
  } });
}
class il {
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
        let f = this.editorView.nodeDOM(this.cursorPos - (h ? h.nodeSize : 0));
        if (f) {
          let m = f.getBoundingClientRect(), F = h ? m.bottom : m.top;
          h && p && (F = (F + this.editorView.nodeDOM(this.cursorPos).getBoundingClientRect().top) / 2);
          let g = this.width / 2 * s;
          a = { left: m.left, right: m.right, top: F - g, bottom: F + g };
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
      let h = l.getBoundingClientRect(), p = h.width / l.offsetWidth, f = h.height / l.offsetHeight;
      c = h.left - l.scrollLeft * p, d = h.top - l.scrollTop * f;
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
      let s = Cs(this.editorView.state.doc, i, this.editorView.dragging.slice);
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
class Ne extends st {
  constructor(t) {
    super(t, t);
  }
  map(t, n) {
    let a = t.resolve(n.map(this.head));
    return Ne.valid(a) ? new Ne(a) : st.near(a);
  }
  content() {
    return Et.empty;
  }
  eq(t) {
    return t instanceof Ne && t.head == this.head;
  }
  toJSON() {
    return { type: "gapcursor", pos: this.head };
  }
  static fromJSON(t, n) {
    if (typeof n.pos != "number") throw new RangeError("Invalid input for GapCursor.fromJSON");
    return new Ne(t.resolve(n.pos));
  }
  getBookmark() {
    return new To(this.anchor);
  }
  static valid(t) {
    let n = t.parent;
    if (n.inlineContent || !sl(t) || !ll(t)) return !1;
    let a = n.type.spec.allowGapCursor;
    if (a != null) return a;
    let o = n.contentMatchAt(t.index()).defaultType;
    return o && o.isTextblock;
  }
  static findGapCursorFrom(t, n, a = !1) {
    e: for (; ; ) {
      if (!a && Ne.valid(t)) return t;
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
        if (Ne.valid(l)) return l;
      }
      for (; ; ) {
        let i = n > 0 ? r.firstChild : r.lastChild;
        if (!i) {
          if (r.isAtom && !r.isText && !pn.isSelectable(r)) {
            t = t.doc.resolve(o + r.nodeSize * n), a = !1;
            continue e;
          }
          break;
        }
        r = i, o += n;
        let s = t.doc.resolve(o);
        if (Ne.valid(s)) return s;
      }
      return null;
    }
  }
}
Ne.prototype.visible = !1;
Ne.findFrom = Ne.findGapCursorFrom;
st.jsonID("gapcursor", Ne);
class To {
  constructor(t) {
    this.pos = t;
  }
  map(t) {
    return new To(t.map(this.pos));
  }
  resolve(t) {
    let n = t.resolve(this.pos);
    return Ne.valid(n) ? new Ne(n) : st.near(n);
  }
}
function ni(e) {
  return e.isAtom || e.spec.isolating || e.spec.createGapCursor;
}
function sl(e) {
  for (let t = e.depth; t >= 0; t--) {
    let n = e.index(t), a = e.node(t);
    if (n == 0) {
      if (a.type.spec.isolating) return !0;
      continue;
    }
    for (let o = a.child(n - 1); ; o = o.lastChild) {
      if (o.childCount == 0 && !o.inlineContent || ni(o.type)) return !0;
      if (o.inlineContent) return !1;
    }
  }
  return !0;
}
function ll(e) {
  for (let t = e.depth; t >= 0; t--) {
    let n = e.indexAfter(t), a = e.node(t);
    if (n == a.childCount) {
      if (a.type.spec.isolating) return !0;
      continue;
    }
    for (let o = a.child(n); ; o = o.firstChild) {
      if (o.childCount == 0 && !o.inlineContent || ni(o.type)) return !0;
      if (o.inlineContent) return !1;
    }
  }
  return !0;
}
function ul() {
  return new je({ props: { decorations: pl, createSelectionBetween(e, t, n) {
    return t.pos == n.pos && Ne.valid(n) ? new Ne(n) : null;
  }, handleClick: dl, handleKeyDown: cl, handleDOMEvents: { beforeinput: hl } } });
}
const cl = Kr({ ArrowLeft: Rn("horiz", -1), ArrowRight: Rn("horiz", 1), ArrowUp: Rn("vert", -1), ArrowDown: Rn("vert", 1) });
function Rn(e, t) {
  const n = e == "vert" ? t > 0 ? "down" : "up" : t > 0 ? "right" : "left";
  return function(a, o, r) {
    let i = a.selection, s = t > 0 ? i.$to : i.$from, l = i.empty;
    if (i instanceof ge) {
      if (!r.endOfTextblock(n) || s.depth == 0) return !1;
      l = !1, s = a.doc.resolve(t > 0 ? s.after() : s.before());
    }
    let c = Ne.findGapCursorFrom(s, t, l);
    return c ? (o && o(a.tr.setSelection(new Ne(c))), !0) : !1;
  };
}
function dl(e, t, n) {
  if (!e || !e.editable) return !1;
  let a = e.state.doc.resolve(t);
  if (!Ne.valid(a)) return !1;
  let o = e.posAtCoords({ left: n.clientX, top: n.clientY });
  return o && o.inside > -1 && pn.isSelectable(e.state.doc.nodeAt(o.inside)) ? !1 : (e.dispatch(e.state.tr.setSelection(new Ne(a))), !0);
}
function hl(e, t) {
  if (t.inputType != "insertCompositionText" || !(e.state.selection instanceof Ne)) return !1;
  let { $from: n } = e.state.selection, a = n.parent.contentMatchAt(n.index()).findWrapping(e.state.schema.nodes.text);
  if (!a) return !1;
  let o = Xe.empty;
  for (let i = a.length - 1; i >= 0; i--) o = Xe.from(a[i].createAndFill(null, o));
  let r = e.state.tr.replace(n.pos, n.pos, new Et(o, 0, 0));
  return r.setSelection(ge.near(r.doc.resolve(n.pos + 1))), e.dispatch(r), !1;
}
function pl(e) {
  if (!(e.selection instanceof Ne)) return null;
  let t = document.createElement("div");
  return t.className = "ProseMirror-gapcursor", bt.create(e.doc, [Pt.widget(e.selection.head, t, { key: "gapcursor" })]);
}
Ye.create({ name: "characterCount", addOptions() {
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
  return [new je({ key: new pt("characterCount"), appendTransaction: (t, n, a) => {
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
const ml = Ye.create({ name: "dropCursor", addOptions() {
  return { color: "currentColor", width: 1, class: void 0 };
}, addProseMirrorPlugins() {
  return [rl(this.options)];
} });
Ye.create({ name: "focus", addOptions() {
  return { className: "has-focus", mode: "all" };
}, addProseMirrorPlugins() {
  return [new je({ key: new pt("focus"), props: { decorations: ({ doc: e, selection: t }) => {
    const { isEditable: n, isFocused: a } = this.editor, { anchor: o } = t, r = [];
    if (!n || !a) return bt.create(e, []);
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
      r.push(Pt.node(c, c + l.nodeSize, { class: this.options.className }));
    }), bt.create(e, r);
  } } })];
} });
const fl = Ye.create({ name: "gapCursor", addProseMirrorPlugins() {
  return [ul()];
}, extendNodeSchema(e) {
  var t;
  const n = { name: e.name, options: e.options, storage: e.storage };
  return { allowGapCursor: (t = Vr(Jr(e, "allowGapCursor", n))) !== null && t !== void 0 ? t : null };
} }), ai = "placeholder", nr = new pt("tiptap__placeholder");
function oi(e) {
  const { editor: t, placeholder: n, dataAttribute: a, pos: o, node: r, isEmptyDoc: i, hasAnchor: s, classes: { emptyNode: l, emptyEditor: c } } = e, d = [l];
  return i && d.push(c), Pt.node(o, o + r.nodeSize, { class: d.join(" "), [a]: typeof n == "function" ? n({ editor: t, node: r, pos: o, hasAnchor: s }) : n });
}
function ri(e, t) {
  return typeof e == "function" ? e(t) : e;
}
function ii({ editor: e, options: t, dataAttribute: n, doc: a, selection: o, from: r, to: i }) {
  const { anchor: s } = o, l = [], c = e.isEmpty;
  return a.nodesBetween(r, i, (d, h) => {
    const p = s >= h && s <= h + d.nodeSize, f = !d.isLeaf && Xr(d);
    return d.type.isTextblock && (p || !t.showOnlyCurrent) && f && l.push(oi({ editor: e, isEmptyDoc: c, dataAttribute: n, hasAnchor: p, placeholder: t.placeholder, classes: { emptyEditor: t.emptyEditorClass, emptyNode: ri(t.emptyNodeClass, { editor: e, node: d, pos: h, hasAnchor: p }) }, node: d, pos: h })), t.includeChildren;
  }), l;
}
function si({ editor: e, options: t, dataAttribute: n, doc: a, selection: o }) {
  if (!(e.isEditable || !t.showOnlyWhenEditable)) return null;
  const { anchor: r } = o, i = [], s = e.isEmpty;
  if (t.showOnlyCurrent && !t.includeChildren) {
    const l = a.resolve(r), c = l.depth > 0 ? l.node(1) : l.nodeAfter, d = l.depth > 0 ? l.before(1) : r;
    if (c && c.type.isTextblock && Xr(c)) {
      const h = r >= d && r <= d + c.nodeSize;
      i.push(oi({ editor: e, isEmptyDoc: s, dataAttribute: n, hasAnchor: h, placeholder: t.placeholder, classes: { emptyEditor: t.emptyEditorClass, emptyNode: ri(t.emptyNodeClass, { editor: e, node: c, pos: d, hasAnchor: h }) }, node: c, pos: d }));
    }
  } else i.push(...ii({ editor: e, options: t, dataAttribute: n, doc: a, selection: o, from: 0, to: a.content.size }));
  return bt.create(a, i);
}
function yn(e, t) {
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
function wn(e, t) {
  return { from: Math.max(0, t.from - 1), to: Math.min(e.content.size, t.to - 1) };
}
function gl(e, t, n) {
  const a = [];
  return e.forEach((o, r) => {
    const i = r, s = i + o.nodeSize, l = i + 1, c = s + 1;
    l < n && c > t && a.push({ from: i, to: s });
  }), a;
}
function Fl(e) {
  if (e.length === 0) return [];
  const t = [...e].sort((a, o) => a.from - o.from), n = [{ ...t[0] }];
  for (let a = 1; a < t.length; a += 1) {
    const o = n[n.length - 1], r = t[a];
    r.from <= o.to ? o.to = Math.max(o.to, r.to) : n.push({ ...r });
  }
  return n;
}
function bl(e, t) {
  const n = gl(e, t.from, t.to);
  return n.push(wn(e, yn(e, t.from))), t.to > t.from ? n.push(wn(e, yn(e, Math.min(t.to, e.content.size + 1) - 1))) : t.from < e.content.size + 1 && n.push(wn(e, yn(e, Math.min(t.from + 1, e.content.size)))), n;
}
function yl(e, t, n) {
  const a = [];
  if (e.docChanged) {
    const o = Yr(e);
    for (const r of o) a.push(...bl(n.doc, r.newRange));
  }
  return e.selectionSet && (a.push(wn(n.doc, yn(n.doc, e.mapping.map(t.selection.anchor)))), a.push(wn(n.doc, yn(n.doc, n.selection.anchor)))), Fl(a);
}
function wl(e, t, n) {
  const a = Math.max(0, Math.min(e, n.content.size));
  return { from: a, to: Math.max(a, Math.min(t, n.content.size)) };
}
function kl({ decorations: e, ranges: t, editor: n, options: a, dataAttribute: o, doc: r, selection: i }) {
  let s = e;
  for (const l of t) {
    const { from: c, to: d } = wl(l.from, l.to, r), h = s.find(c, d).filter((f) => f.from >= c && f.to <= d);
    h.length && (s = s.remove(h));
    const p = ii({ editor: n, options: a, dataAttribute: o, doc: r, selection: i, from: c, to: d });
    p.length && (s = s.add(r, p));
  }
  return s;
}
function vl({ editor: e, options: t, dataAttribute: n }) {
  return { init(a, o) {
    const r = si({ editor: e, options: t, dataAttribute: n, doc: o.doc, selection: o.selection });
    return r ?? bt.empty;
  }, apply(a, o, r, i) {
    return !a.docChanged && !a.selectionSet ? o : kl({ decorations: o.map(a.mapping, a.doc), ranges: yl(a, r, i), editor: e, options: t, dataAttribute: n, doc: i.doc, selection: i.selection });
  } };
}
function _l(e) {
  return e.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9-]/g, "").replace(/^[0-9-]+/, "").replace(/^-+/, "").toLowerCase();
}
function El({ editor: e, options: t }) {
  const n = t.dataAttribute ? `data-${_l(t.dataAttribute)}` : `data-${ai}`, a = t.showOnlyCurrent && !t.includeChildren;
  return new je({ key: nr, ...a ? {} : { state: vl({ editor: e, options: t, dataAttribute: n }) }, props: { decorations: a ? ({ doc: o, selection: r }) => si({ editor: e, options: t, dataAttribute: n, doc: o, selection: r }) : (o) => {
    var r;
    return t.showOnlyWhenEditable && !e.isEditable ? bt.empty : (r = nr.getState(o)) !== null && r !== void 0 ? r : bt.empty;
  } } });
}
const Cl = Ye.create({ name: "placeholder", addOptions() {
  return { emptyEditorClass: "is-editor-empty", emptyNodeClass: "is-empty", dataAttribute: ai, placeholder: "Write something …", showOnlyWhenEditable: !0, showOnlyCurrent: !0, includeChildren: !1 };
}, addProseMirrorPlugins() {
  return [El({ editor: this.editor, options: this.options })];
} });
function ro(e, t) {
  return !e.selection.empty && !Qr(e.selection) && t.isEditable;
}
function Al(e, t) {
  return ro(e, t) && !t.isFocused && !t.view.dragging;
}
function xl() {
  var e;
  (e = window.getSelection()) === null || e === void 0 || e.removeAllRanges();
}
function Dl(e) {
  e.focus();
}
Ye.create({ name: "selection", addOptions() {
  return { className: "selection" };
}, addProseMirrorPlugins() {
  const { editor: e, options: t } = this;
  return [new je({ key: new pt("selection"), props: { decorations(n) {
    return Al(n, e) ? bt.create(n.doc, [Pt.inline(n.selection.from, n.selection.to, { class: t.className })]) : null;
  }, handleDOMEvents: { blur(n) {
    return ro(n.state, e) && xl(), !1;
  }, focus(n) {
    return ro(n.state, e) && requestAnimationFrame(() => {
      !e.isDestroyed && n.hasFocus() && Dl(n);
    }), !1;
  } } } })];
} });
function ar({ types: e, node: t }) {
  return t && Array.isArray(e) && e.includes(t.type) || (t == null ? void 0 : t.type) === e;
}
const Bl = Ye.create({ name: "trailingNode", addOptions() {
  return { node: void 0, notAfter: [] };
}, addProseMirrorPlugins() {
  var e;
  const t = new pt(this.name), n = this.options.node || ((e = this.editor.schema.topNodeType.contentMatch.defaultType) === null || e === void 0 ? void 0 : e.name) || "paragraph", a = Object.entries(this.editor.schema.nodes).map(([, o]) => o).filter((o) => (this.options.notAfter || []).concat(n).includes(o.name));
  return [new je({ key: t, appendTransaction: (o, r, i) => {
    const { doc: s, tr: l, schema: c } = i, d = t.getState(i), h = s.content.size, p = c.nodes[n];
    if (!o.some((f) => f.getMeta("skipTrailingNode")) && d)
      return l.insert(h, p.create());
  }, state: { init: (o, r) => {
    const i = r.tr.doc.lastChild;
    return !ar({ node: i, types: a });
  }, apply: (o, r) => {
    if (!o.docChanged || o.getMeta("__uniqueIDTransaction")) return r;
    const i = o.doc.lastChild;
    return !ar({ node: i, types: a });
  } } })];
} }), Sl = Ye.create({ name: "undoRedo", addOptions() {
  return { depth: 100, newGroupDelay: 500 };
}, addCommands() {
  return { undo: () => ({ state: e, dispatch: t }) => Ds(e, t), redo: () => ({ state: e, dispatch: t }) => xs(e, t) };
}, addProseMirrorPlugins() {
  return [As(this.options)];
}, addKeyboardShortcuts() {
  return { "Mod-z": () => this.editor.commands.undo(), "Shift-Mod-z": () => this.editor.commands.redo(), "Mod-y": () => this.editor.commands.redo(), "Mod-я": () => this.editor.commands.undo(), "Shift-Mod-я": () => this.editor.commands.redo() };
} });
var Ml = Cl;
const li = /* @__PURE__ */ new WeakSet(), ui = /* @__PURE__ */ new WeakSet();
function Ut(e) {
  const t = e;
  return li.add(t), t;
}
function io(e) {
  return Array.isArray(e) && li.has(e);
}
function ci(e) {
  return e.flatMap((t) => t == null ? [] : Array.isArray(t) && ui.has(t) && !io(t) ? ci(t) : [t]);
}
function Tl(e, t) {
  if (e === "slot") return 0;
  if (e instanceof Function) {
    const o = e(t);
    return Array.isArray(o) && !io(o) && !ui.has(o) ? Ut(o) : o;
  }
  const { children: n, ...a } = t ?? {};
  if (e === "svg") throw new Error("SVG elements are not supported in the JSX syntax, use the array syntax instead");
  if (Array.isArray(n)) {
    if (io(n)) return Ut([e, a, n]);
    if (n.length === 0) return Ut([e, a]);
    const o = ci(n);
    return o.length === 0 ? Ut([e, a]) : Ut([e, a, ...o]);
  }
  return n != null ? Ut([e, a, n]) : Ut([e, a]);
}
const na = (e, t) => Tl(e, t), Ll = (e, t) => {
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
    const f = r.parent.content, m = new Et(f, 0, 0);
    return h.replace(d, r.after(), m), h.setSelection(ge.create(h.doc, d + f.size)), h.scrollIntoView(), p(h), !0;
  });
}, Rl = /^\s*>\s$/, Pl = xe.create({ name: "blockquote", addOptions() {
  return { HTMLAttributes: {} };
}, content: "block+", group: "block", defining: !0, parseHTML() {
  return [{ tag: "blockquote" }];
}, renderHTML({ HTMLAttributes: e }) {
  return na("blockquote", { ...Te(this.options.HTMLAttributes, e), children: na("slot", {}) });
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
  return { "Mod-Shift-b": () => this.editor.commands.toggleBlockquote(), Backspace: () => Ll(this.editor, this.type) };
}, addInputRules() {
  return [un({ find: Rl, type: this.type })];
} }), Hl = /(?:^|\s)(\*\*(?!\s+\*\*)((?:[^*]+))\*\*(?!\s+\*\*))$/, Il = /(?:^|\s)(\*\*(?!\s+\*\*)((?:[^*]+))\*\*(?!\s+\*\*))/g, Nl = /(?:^|\s)(__(?!\s+__)((?:[^_]+))__(?!\s+__))$/, zl = /(?:^|\s)(__(?!\s+__)((?:[^_]+))__(?!\s+__))/g, Ol = Ht.create({ name: "bold", addOptions() {
  return { HTMLAttributes: {} };
}, parseHTML() {
  return [{ tag: "strong" }, { tag: "b", getAttrs: (e) => e.style.fontWeight !== "normal" && null }, { style: "font-weight=400", clearMark: (e) => e.type.name === this.name }, { style: "font-weight", getAttrs: (e) => /^(bold(er)?|[5-9]\d{2,})$/.test(e) && null }];
}, renderHTML({ HTMLAttributes: e }) {
  return na("strong", { ...Te(this.options.HTMLAttributes, e), children: na("slot", {}) });
}, markdownTokenName: "strong", parseMarkdown: (e, t) => t.applyMark("bold", t.parseInline(e.tokens || [])), markdownOptions: { htmlReopen: { open: "<strong>", close: "</strong>" } }, renderMarkdown: (e, t) => `**${t.renderChildren(e)}**`, addCommands() {
  return { setBold: () => ({ commands: e }) => e.setMark(this.name), toggleBold: () => ({ commands: e }) => e.toggleMark(this.name), unsetBold: () => ({ commands: e }) => e.unsetMark(this.name) };
}, addKeyboardShortcuts() {
  return { "Mod-b": () => this.editor.commands.toggleBold(), "Mod-B": () => this.editor.commands.toggleBold() };
}, addInputRules() {
  return [Qt({ find: Hl, type: this.type }), Qt({ find: Nl, type: this.type })];
}, addPasteRules() {
  return [jt({ find: Il, type: this.type }), jt({ find: zl, type: this.type })];
} }), Wl = (e) => {
  const t = /`([^`]+)`(?!`)$/.exec(e);
  return !t || t.index > 0 && e[t.index - 1] === "`" ? null : { index: t.index, text: t[0], replaceWith: t[1] };
}, ql = (e) => {
  const t = /`([^`]+)`(?!`)/g, n = [];
  let a;
  for (; (a = t.exec(e)) !== null; )
    a.index > 0 && e[a.index - 1] === "`" || n.push({ index: a.index, text: a[0], replaceWith: a[1] });
  return n;
};
function jl(e) {
  const t = new Set((e.match(/`+/g) || []).map((a) => a.length));
  let n = 1;
  for (; t.has(n); ) n += 1;
  return n;
}
const Gl = Ht.create({ name: "code", addOptions() {
  return { HTMLAttributes: {} };
}, excludes: "_", code: !0, exitable: !0, parseHTML() {
  return [{ tag: "code" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["code", Te(this.options.HTMLAttributes, e), 0];
}, markdownTokenName: "codespan", parseMarkdown: (e, t) => t.applyMark("code", [{ type: "text", text: e.text || "" }]), renderMarkdown: (e, t, n) => {
  var a;
  if (!e.content) return "";
  const o = typeof (n == null || (a = n.meta) === null || a === void 0 ? void 0 : a.markText) == "string" ? n.meta.markText : "", r = "`".repeat(jl(o)), i = o.startsWith("`") || o.endsWith("`") ? " " : "";
  return `${r}${i}${t.renderChildren(e.content)}${i}${r}`;
}, addCommands() {
  return { setCode: () => ({ commands: e }) => e.setMark(this.name), toggleCode: () => ({ commands: e }) => e.toggleMark(this.name), unsetCode: () => ({ commands: e }) => e.unsetMark(this.name) };
}, addKeyboardShortcuts() {
  return { "Mod-e": () => this.editor.commands.toggleCode() };
}, addInputRules() {
  return [Qt({ find: Wl, type: this.type })];
}, addPasteRules() {
  return [jt({ find: ql, type: this.type })];
} }), Ua = 4, Ul = /^```([a-z]+)?[\s\n]$/, Kl = /^~~~([a-z]+)?[\s\n]$/, Vl = xe.create({ name: "codeBlock", addOptions() {
  return { languageClassPrefix: "language-", exitOnTripleEnter: !0, exitOnArrowDown: !0, exitOnArrowUp: !0, defaultLanguage: null, enableTabIndentation: !1, tabSize: Ua, HTMLAttributes: {} };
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
  return ["pre", Te(this.options.HTMLAttributes, t), ["code", { class: e.attrs.language ? this.options.languageClassPrefix + e.attrs.language : null }, 0]];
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
    const n = (t = this.options.tabSize) !== null && t !== void 0 ? t : Ua, { state: a } = e, { selection: o } = a, { $from: r, empty: i } = o;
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
    const n = (t = this.options.tabSize) !== null && t !== void 0 ? t : Ua, { state: a } = e, { selection: o } = a, { $from: r, empty: i } = o;
    return r.parent.type !== this.type ? !1 : i ? e.commands.command(({ tr: s }) => {
      var l;
      const { pos: c } = r, d = r.start(), h = r.end(), p = a.doc.textBetween(d, h, `
`, `
`).split(`
`);
      let f = 0, m = 0;
      const F = c - d;
      for (let x = 0; x < p.length; x += 1) {
        if (m + p[x].length >= F) {
          f = x;
          break;
        }
        m += p[x].length + 1;
      }
      const g = ((l = p[f].match(/^ */)) === null || l === void 0 ? void 0 : l[0]) || "", y = Math.min(g.length, n);
      if (y === 0) return !0;
      let b = d;
      for (let x = 0; x < f; x += 1) b += p[x].length + 1;
      return s.delete(b, b + y), c - b <= y && s.setSelection(ge.create(s.doc, b)), !0;
    }) : e.commands.command(({ tr: s }) => {
      const { from: l, to: c } = o, d = a.doc.textBetween(l, c, `
`, `
`).split(`
`).map((h) => {
        var p;
        const f = ((p = h.match(/^ */)) === null || p === void 0 ? void 0 : p[0]) || "", m = Math.min(f.length, n);
        return h.slice(m);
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
    return i === void 0 ? !1 : a.nodeAt(i) ? e.commands.command(({ tr: s }) => (s.setSelection(st.near(a.resolve(i))), !0)) : e.commands.exitCode();
  } };
}, addInputRules() {
  return [oo({ find: Ul, type: this.type, getAttributes: (e) => ({ language: e[1] }) }), oo({ find: Kl, type: this.type, getAttributes: (e) => ({ language: e[1] }) })];
}, addProseMirrorPlugins() {
  return [new je({ key: new pt("codeBlockVSCodeHandler"), props: { handlePaste: (e, t) => {
    if (!t.clipboardData || this.editor.isActive(this.type.name)) return !1;
    const n = t.clipboardData.getData("text/plain"), a = t.clipboardData.getData("vscode-editor-data"), o = a ? JSON.parse(a) : void 0, r = o == null ? void 0 : o.mode;
    if (!n || !r) return !1;
    const { tr: i, schema: s } = e.state, l = s.text(n.replace(/\r\n?/g, `
`));
    return i.replaceSelectionWith(this.type.create({ language: r }, l)), i.selection.$from.parent.type !== this.type && i.setSelection(ge.near(i.doc.resolve(Math.max(0, i.selection.from - 2)))), i.setMeta("paste", !0), e.dispatch(i), !0;
  } } })];
} }), Jl = xe.create({ name: "doc", topNode: !0, content: "block+", renderMarkdown: (e, t) => e.content ? t.renderChildren(e.content, `

`) : "" }), Xl = xe.create({ name: "hardBreak", markdownTokenName: "br", addOptions() {
  return { keepMarks: !0, HTMLAttributes: {} };
}, inline: !0, group: "inline", selectable: !1, linebreakReplacement: !0, parseHTML() {
  return [{ tag: "br" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["br", Te(this.options.HTMLAttributes, e)];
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
} }), Yl = xe.create({ name: "heading", addOptions() {
  return { levels: [1, 2, 3, 4, 5, 6], HTMLAttributes: {} };
}, content: "inline*", group: "block", defining: !0, addAttributes() {
  return { level: { default: 1, rendered: !1 } };
}, parseHTML() {
  return this.options.levels.map((e) => ({ tag: `h${e}`, attrs: { level: e } }));
}, renderHTML({ node: e, HTMLAttributes: t }) {
  return [`h${this.options.levels.includes(e.attrs.level) ? e.attrs.level : this.options.levels[0]}`, Te(this.options.HTMLAttributes, t), 0];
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
  return this.options.levels.map((e) => oo({ find: new RegExp(`^(#{${Math.min(...this.options.levels)},${e}})\\s$`), type: this.type, getAttributes: { level: e } }));
} }), Ql = xe.create({ name: "horizontalRule", addOptions() {
  return { HTMLAttributes: {}, nextNodeType: "paragraph" };
}, group: "block", parseHTML() {
  return [{ tag: "hr" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["hr", Te(this.options.HTMLAttributes, e)];
}, markdownTokenName: "hr", parseMarkdown: (e, t) => t.createNode("horizontalRule"), renderMarkdown: () => "---", addCommands() {
  return { setHorizontalRule: () => ({ chain: e, state: t }) => {
    if (!Ss(t, t.schema.nodes[this.name])) return !1;
    const { selection: n } = t, { $to: a } = n, o = e();
    return Qr(n) ? o.insertContentAt(a.pos, { type: this.name }) : o.insertContent({ type: this.name }), o.command(({ state: r, tr: i, dispatch: s }) => {
      if (s) {
        const { $to: l } = i.selection, c = l.end();
        if (l.nodeAfter)
          l.nodeAfter.isTextblock ? i.setSelection(ge.create(i.doc, l.pos + 1)) : l.nodeAfter.isBlock ? i.setSelection(pn.create(i.doc, l.pos)) : i.setSelection(ge.create(i.doc, l.pos));
        else {
          const d = r.schema.nodes[this.options.nextNodeType] || l.parent.type.contentMatch.defaultType, h = d == null ? void 0 : d.create();
          h && (i.insert(c, h), i.setSelection(ge.create(i.doc, c + 1)));
        }
        i.scrollIntoView();
      }
      return !0;
    }).run();
  } };
}, addInputRules() {
  return [Bs({ find: /^(?:---|—-|___\s|\*\*\*\s)$/, type: this.type })];
} }), Zl = /(?:^|\s)(\*(?!\s+\*)((?:[^*]+))\*(?!\s+\*))$/, $l = /(?:^|\s)(\*(?!\s+\*)((?:[^*]+))\*(?!\s+\*))/g, eu = /(?:^|\s)(_(?!\s+_)((?:[^_]+))_(?!\s+_))$/, tu = /(?:^|\s)(_(?!\s+_)((?:[^_]+))_(?!\s+_))/g, nu = Ht.create({ name: "italic", addOptions() {
  return { HTMLAttributes: {} };
}, parseHTML() {
  return [{ tag: "em" }, { tag: "i", getAttrs: (e) => e.style.fontStyle !== "normal" && null }, { style: "font-style=normal", clearMark: (e) => e.type.name === this.name }, { style: "font-style=italic" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["em", Te(this.options.HTMLAttributes, e), 0];
}, addCommands() {
  return { setItalic: () => ({ commands: e }) => e.setMark(this.name), toggleItalic: () => ({ commands: e }) => e.toggleMark(this.name), unsetItalic: () => ({ commands: e }) => e.unsetMark(this.name) };
}, markdownTokenName: "em", parseMarkdown: (e, t) => t.applyMark("italic", t.parseInline(e.tokens || [])), markdownOptions: { htmlReopen: { open: "<em>", close: "</em>" } }, renderMarkdown: (e, t) => `*${t.renderChildren(e)}*`, addKeyboardShortcuts() {
  return { "Mod-i": () => this.editor.commands.toggleItalic(), "Mod-I": () => this.editor.commands.toggleItalic() };
}, addInputRules() {
  return [Qt({ find: Zl, type: this.type }), Qt({ find: eu, type: this.type })];
}, addPasteRules() {
  return [jt({ find: $l, type: this.type }), jt({ find: tu, type: this.type })];
} }), au = "aaa1rp3bb0ott3vie4c1le2ogado5udhabi7c0ademy5centure6ountant0s9o1tor4d0s1ult4e0g1ro2tna4f0l1rica5g0akhan5ency5i0g1rbus3force5tel5kdn3l0ibaba4pay4lfinanz6state5y2sace3tom5m0azon4ericanexpress7family11x2fam3ica3sterdam8nalytics7droid5quan4z2o0l2partments8p0le4q0uarelle8r0ab1mco4chi3my2pa2t0e3s0da2ia2sociates9t0hleta5torney7u0ction5di0ble3o3spost5thor3o0s4w0s2x0a2z0ure5ba0by2idu3namex4d1k2r0celona5laycard4s5efoot5gains6seball5ketball8uhaus5yern5b0c1t1va3cg1n2d1e0ats2uty4er2rlin4st0buy5t2f1g1h0arti5i0ble3d1ke2ng0o3o1z2j1lack0friday9ockbuster8g1omberg7ue3m0s1w2n0pparibas9o0ats3ehringer8fa2m1nd2o0k0ing5sch2tik2on4t1utique6x2r0adesco6idgestone9oadway5ker3ther5ussels7s1t1uild0ers6siness6y1zz3v1w1y1z0h3ca0b1fe2l0l1vinklein9m0era3p2non3petown5ital0one8r0avan4ds2e0er0s4s2sa1e1h1ino4t0ering5holic7ba1n1re3c1d1enter4o1rn3f0a1d2g1h0anel2nel4rity4se2t2eap3intai5ristmas6ome4urch5i0priani6rcle4sco3tadel4i0c2y3k1l0aims4eaning6ick2nic1que6othing5ud3ub0med6m1n1o0ach3des3ffee4llege4ogne5m0mbank4unity6pany2re3uter5sec4ndos3struction8ulting7tact3ractors9oking4l1p2rsica5untry4pon0s4rses6pa2r0edit0card4union9icket5own3s1uise0s6u0isinella9v1w1x1y0mru3ou3z2dad1nce3ta1e1ing3sun4y2clk3ds2e0al0er2s3gree4livery5l1oitte5ta3mocrat6ntal2ist5si0gn4v2hl2iamonds6et2gital5rect0ory7scount3ver5h2y2j1k1m1np2o0cs1tor4g1mains5t1wnload7rive4tv2ubai3pont4rban5vag2r2z2earth3t2c0o2deka3u0cation8e1g1mail3erck5nergy4gineer0ing9terprises10pson4quipment8r0icsson6ni3s0q1tate5t1u0rovision8s2vents5xchange6pert3osed4ress5traspace10fage2il1rwinds6th3mily4n0s2rm0ers5shion4t3edex3edback6rrari3ero6i0delity5o2lm2nal1nce1ial7re0stone6mdale6sh0ing5t0ness6j1k1lickr3ghts4r2orist4wers5y2m1o0o0d1tball6rd1ex2sale4um3undation8x2r0ee1senius7l1ogans4ntier7tr2ujitsu5n0d2rniture7tbol5yi3ga0l0lery3o1up4me0s3p1rden4y2b0iz3d0n2e0a1nt0ing5orge5f1g0ee3h1i0ft0s3ves2ing5l0ass3e1obal2o4m0ail3bh2o1x2n1odaddy5ld0point6f2odyear5g0le4p1t1v2p1q1r0ainger5phics5tis4een3ipe3ocery4up4s1t1u0cci3ge2ide2tars5ru3w1y2hair2mburg5ngout5us3bo2dfc0bank7ealth0care8lp1sinki6re1mes5iphop4samitsu7tachi5v2k0t2m1n1ockey4ldings5iday5medepot5goods5s0ense7nda3rse3spital5t0ing5t0els3mail5use3w2r1sbc3t1u0ghes5yatt3undai7ibm2cbc2e1u2d1e0ee3fm2kano4l1m0amat4db2mo0bilien9n0c1dustries8finiti5o2g1k1stitute6urance4e4t0ernational10uit4vestments10o1piranga7q1r0ish4s0maili5t0anbul7t0au2v3jaguar4va3cb2e0ep2tzt3welry6io2ll2m0p2nj2o0bs1urg4t1y2p0morgan6rs3uegos6kaufen5ddi3e0rryhotels6properties14fh2g1h1i0a1ds2m1ndle4tchen5wi3m1n1oeln3matsu5sher5p0mg2n2r0d1ed3uokgroup8w1y0oto4z2la0caixa5mborghini8er3nd0rover6xess5salle5t0ino3robe5w0yer5b1c1ds2ease3clerc5frak4gal2o2xus4gbt3i0dl2fe0insurance9style7ghting6ke2lly3mited4o2ncoln4k2ve1ing5k1lc1p2oan0s3cker3us3l1ndon4tte1o3ve3pl0financial11r1s1t0d0a3u0ndbeck6xe1ury5v1y2ma0drid4if1son4keup4n0agement7go3p1rket0ing3s4riott5shalls7ttel5ba2c0kinsey7d1e0d0ia3et2lbourne7me1orial6n0u2rck0msd7g1h1iami3crosoft7l1ni1t2t0subishi9k1l0b1s2m0a2n1o0bi0le4da2e1i1m1nash3ey2ster5rmon3tgage6scow4to0rcycles9v0ie4p1q1r1s0d2t0n1r2u0seum3ic4v1w1x1y1z2na0b1goya4me2vy3ba2c1e0c1t0bank4flix4work5ustar5w0s2xt0direct7us4f0l2g0o2hk2i0co2ke1on3nja3ssan1y5l1o0kia3rton4w0ruz3tv4p1r0a1w2tt2u1yc2z2obi1server7ffice5kinawa6layan0group9lo3m0ega4ne1g1l0ine5oo2pen3racle3nge4g0anic5igins6saka4tsuka4t2vh3pa0ge2nasonic7ris2s1tners4s1y3y2ccw3e0t2f0izer5g1h0armacy6d1ilips5one2to0graphy6s4ysio5ics1tet2ures6d1n0g1k2oneer5zza4k1l0ace2y0station9umbing5s3m1n0c2ohl2ker3litie5rn2st3r0axi3ess3ime3o0d0uctions8f1gressive8mo2perties3y5tection8u0dential9s1t1ub2w0c2y2qa1pon3uebec3st5racing4dio4e0ad1lestate6tor2y4cipes5d0umbrella9hab3ise0n3t2liance6n0t0als5pair3ort3ublican8st0aurant8view0s5xroth6ich0ardli6oh3l1o1p2o0cks3deo3gers4om3s0vp3u0gby3hr2n2w0e2yukyu6sa0arland6fe0ty4kura4le1on3msclub4ung5ndvik0coromant12ofi4p1rl2s1ve2xo3b0i1s2c0b1haeffler7midt4olarships8ol3ule3warz5ience5ot3d1e0arch3t2cure1ity6ek2lect4ner3rvices6ven3w1x0y3fr2g1h0angrila6rp3ell3ia1ksha5oes2p0ping5uji3w3i0lk2na1gles5te3j1k0i0n2y0pe4l0ing4m0art3ile4n0cf3o0ccer3ial4ftbank4ware6hu2lar2utions7ng1y2y2pa0ce3ort2t3r0l2s1t0ada2ples4r1tebank4farm7c0group6ockholm6rage3e3ream4udio2y3yle4u0cks3pplies3y2ort5rf1gery5zuki5v1watch4iss4x1y0dney4stems6z2tab1ipei4lk2obao4rget4tamotors6r2too4x0i3c0i2d0k2eam2ch0nology8l1masek5nnis4va3f1g1h0d1eater2re6iaa2ckets5enda4ps2res2ol4j0maxx4x2k0maxx5l1m0all4n1o0day3kyo3ols3p1ray3shiba5tal3urs3wn2yota3s3r0ade1ing4ining5vel0ers0insurance16ust3v2t1ube2i1nes3shu4v0s2w1z2ua1bank3s2g1k1nicom3versity8o2ol2ps2s1y1z2va0cations7na1guard7c1e0gas3ntures6risign5mögensberater2ung14sicherung10t2g1i0ajes4deo3g1king4llas4n1p1rgin4sa1ion4va1o3laanderen9n1odka3lvo3te1ing3o2yage5u2wales2mart4ter4ng0gou5tch0es6eather0channel12b0cam3er2site5d0ding5ibo2r3f1hoswho6ien2ki2lliamhill9n0dows4e1ners6me2oodside6rk0s2ld3w2s1tc1f3xbox3erox4ihuan4n2xx2yz3yachts4hoo3maxun5ndex5e1odobashi7ga2kohama6u0tube6t1un3za0ppos4ra3ero3ip2m1one3uerich6w2", ou = "ελ1υ2бг1ел3дети4ею2католик6ом3мкд2он1сква6онлайн5рг3рус2ф2сайт3рб3укр3қаз3հայ3ישראל5קום3ابوظبي5رامكو5لاردن4بحرين5جزائر5سعودية6عليان5مغرب5مارات5یران5بارت2زار4يتك3ھارت5تونس4سودان3رية5شبكة4عراق2ب2مان4فلسطين6قطر3كاثوليك6وم3مصر2ليسيا5وريتانيا7قع4همراه5پاکستان7ڀارت4कॉम3नेट3भारत0म्3ोत5संगठन5বাংলা5ভারত2ৰত4ਭਾਰਤ4ભારત4ଭାରତ4இந்தியா6லங்கை6சிங்கப்பூர்11భారత్5ಭಾರತ4ഭാരതം5ලංකා4คอม3ไทย3ລາວ3გე2みんな3アマゾン4クラウド4グーグル4コム2ストア3セール3ファッション6ポイント4世界2中信1国1國1文网3亚马逊3企业2佛山2信息2健康2八卦2公司1益2台湾1灣2商城1店1标2嘉里0大酒店5在线2大拿2天主教3娱乐2家電2广东2微博2慈善2我爱你3手机2招聘2政务1府2新加坡2闻2时尚2書籍2机构2淡马锡3游戏2澳門2点看2移动2组织机构4网址1店1站1络2联通2谷歌2购物2通販2集团2電訊盈科4飞利浦3食品2餐厅2香格里拉3港2닷넷1컴2삼성2한국2", so = "numeric", lo = "ascii", uo = "alpha", kn = "asciinumeric", gn = "alphanumeric", co = "domain", di = "emoji", ru = "scheme", iu = "slashscheme", Ka = "whitespace";
function su(e, t) {
  return e in t || (t[e] = []), t[e];
}
function Jt(e, t, n) {
  t[so] && (t[kn] = !0, t[gn] = !0), t[lo] && (t[kn] = !0, t[uo] = !0), t[kn] && (t[gn] = !0), t[uo] && (t[gn] = !0), t[gn] && (t[co] = !0), t[di] && (t[co] = !0);
  for (const a in t) {
    const o = su(a, n);
    o.indexOf(e) < 0 && o.push(e);
  }
}
function lu(e, t) {
  const n = {};
  for (const a in t)
    t[a].indexOf(e) >= 0 && (n[a] = !0);
  return n;
}
function it(e = null) {
  this.j = {}, this.jr = [], this.jd = null, this.t = e;
}
it.groups = {};
it.prototype = { accepts() {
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
  a = a || it.groups;
  let o;
  return t && t.j ? o = t : (o = new it(t), n && a && Jt(t, n, a)), this.jr.push([e, o]), o;
}, ts(e, t, n, a) {
  let o = this;
  const r = e.length;
  if (!r)
    return o;
  for (let i = 0; i < r - 1; i++)
    o = o.tt(e[i]);
  return o.tt(e[r - 1], t, n, a);
}, tt(e, t, n, a) {
  a = a || it.groups;
  const o = this;
  if (t && t.j)
    return o.j[e] = t, t;
  const r = t;
  let i, s = o.go(e);
  if (s ? (i = new it(), Object.assign(i.j, s.j), i.jr.push.apply(i.jr, s.jr), i.jd = s.jd, i.t = s.t) : i = new it(), r) {
    if (a)
      if (i.t && typeof i.t == "string") {
        const l = Object.assign(lu(i.t, a), n);
        Jt(r, l, a);
      } else n && Jt(r, n, a);
    i.t = r;
  }
  return o.j[e] = i, i;
} };
const re = (e, t, n, a, o) => e.ta(t, n, a, o), Ie = (e, t, n, a, o) => e.tr(t, n, a, o), or = (e, t, n, a, o) => e.ts(t, n, a, o), C = (e, t, n, a, o) => e.tt(t, n, a, o), Tt = "WORD", ho = "UWORD", hi = "ASCIINUMERICAL", pi = "ALPHANUMERICAL", xn = "LOCALHOST", po = "TLD", mo = "UTLD", Vn = "SCHEME", nn = "SLASH_SCHEME", Lo = "NUM", fo = "WS", Ro = "NL", vn = "OPENBRACE", _n = "CLOSEBRACE", aa = "OPENBRACKET", oa = "CLOSEBRACKET", ra = "OPENPAREN", ia = "CLOSEPAREN", sa = "OPENANGLEBRACKET", la = "CLOSEANGLEBRACKET", ua = "FULLWIDTHLEFTPAREN", ca = "FULLWIDTHRIGHTPAREN", da = "LEFTCORNERBRACKET", ha = "RIGHTCORNERBRACKET", pa = "LEFTWHITECORNERBRACKET", ma = "RIGHTWHITECORNERBRACKET", fa = "FULLWIDTHLESSTHAN", ga = "FULLWIDTHGREATERTHAN", Fa = "AMPERSAND", ba = "APOSTROPHE", ya = "ASTERISK", Nt = "AT", wa = "BACKSLASH", ka = "BACKTICK", va = "CARET", Xt = "COLON", Po = "COMMA", _a = "DOLLAR", xt = "DOT", Ea = "EQUALS", Ho = "EXCLAMATION", kt = "HYPHEN", En = "PERCENT", Ca = "PIPE", Aa = "PLUS", sn = "POUND", Vt = "QUERY", Io = "QUOTE", mi = "FULLWIDTHMIDDLEDOT", No = "SEMI", Dt = "SLASH", Cn = "TILDE", xa = "UNDERSCORE", fi = "EMOJI", Da = "SYM";
var gi = Object.freeze({ __proto__: null, ALPHANUMERICAL: pi, AMPERSAND: Fa, APOSTROPHE: ba, ASCIINUMERICAL: hi, ASTERISK: ya, AT: Nt, BACKSLASH: wa, BACKTICK: ka, CARET: va, CLOSEANGLEBRACKET: la, CLOSEBRACE: _n, CLOSEBRACKET: oa, CLOSEPAREN: ia, COLON: Xt, COMMA: Po, DOLLAR: _a, DOT: xt, EMOJI: fi, EQUALS: Ea, EXCLAMATION: Ho, FULLWIDTHGREATERTHAN: ga, FULLWIDTHLEFTPAREN: ua, FULLWIDTHLESSTHAN: fa, FULLWIDTHMIDDLEDOT: mi, FULLWIDTHRIGHTPAREN: ca, HYPHEN: kt, LEFTCORNERBRACKET: da, LEFTWHITECORNERBRACKET: pa, LOCALHOST: xn, NL: Ro, NUM: Lo, OPENANGLEBRACKET: sa, OPENBRACE: vn, OPENBRACKET: aa, OPENPAREN: ra, PERCENT: En, PIPE: Ca, PLUS: Aa, POUND: sn, QUERY: Vt, QUOTE: Io, RIGHTCORNERBRACKET: ha, RIGHTWHITECORNERBRACKET: ma, SCHEME: Vn, SEMI: No, SLASH: Dt, SLASH_SCHEME: nn, SYM: Da, TILDE: Cn, TLD: po, UNDERSCORE: xa, UTLD: mo, UWORD: ho, WORD: Tt, WS: fo });
const Bt = /[a-z]/;
let an = /[a-z]/i, Jn = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]|\u{FE0F}/u;
try {
  an = new RegExp("\\p{L}", "u"), Jn = new RegExp("\\p{Emoji}", "u");
} catch {
}
const St = /\d/, Va = /\s/, rr = "\r", Ja = `
`, uu = "️", cu = "‍", Xa = "￼";
let Pn = null, Hn = null;
function du(e = []) {
  const t = {};
  it.groups = t;
  const n = new it();
  Pn == null && (Pn = ir(au)), Hn == null && (Hn = ir(ou)), C(n, "'", ba), C(n, "{", vn), C(n, "}", _n), C(n, "[", aa), C(n, "]", oa), C(n, "(", ra), C(n, ")", ia), C(n, "<", sa), C(n, ">", la), C(n, "（", ua), C(n, "）", ca), C(n, "「", da), C(n, "」", ha), C(n, "『", pa), C(n, "』", ma), C(n, "＜", fa), C(n, "＞", ga), C(n, "&", Fa), C(n, "*", ya), C(n, "@", Nt), C(n, "`", ka), C(n, "^", va), C(n, ":", Xt), C(n, ",", Po), C(n, "$", _a), C(n, ".", xt), C(n, "=", Ea), C(n, "!", Ho), C(n, "-", kt), C(n, "%", En), C(n, "|", Ca), C(n, "+", Aa), C(n, "#", sn), C(n, "?", Vt), C(n, '"', Io), C(n, "/", Dt), C(n, ";", No), C(n, "~", Cn), C(n, "_", xa), C(n, "\\", wa), C(n, "・", mi);
  const a = Ie(n, St, Lo, { [so]: !0 });
  Ie(a, St, a);
  const o = Ie(a, Bt, hi, { [kn]: !0 }), r = Ie(a, an, pi, { [gn]: !0 }), i = Ie(n, Bt, Tt, { [lo]: !0 });
  Ie(i, St, o), Ie(i, Bt, i), Ie(o, St, o), Ie(o, Bt, o);
  const s = Ie(n, an, ho, { [uo]: !0 });
  Ie(s, Bt), Ie(s, St, r), Ie(s, an, s), Ie(r, St, r), Ie(r, Bt), Ie(r, an, r);
  const l = C(n, Ja, Ro, { [Ka]: !0 }), c = C(n, rr, fo, { [Ka]: !0 }), d = Ie(n, Va, fo, { [Ka]: !0 });
  C(n, Xa, d), C(c, Ja, l), C(c, Xa, d), Ie(c, Va, d), C(d, rr), C(d, Ja), Ie(d, Va, d), C(d, Xa, d);
  const h = Ie(n, Jn, fi, { [di]: !0 });
  C(h, "#"), Ie(h, Jn, h), C(h, uu, h);
  const p = C(h, cu);
  C(p, "#"), Ie(p, Jn, h);
  const f = [[Bt, i], [St, o]], m = [[Bt, null], [an, s], [St, r]];
  for (let F = 0; F < Pn.length; F++)
    It(n, Pn[F], po, Tt, f);
  for (let F = 0; F < Hn.length; F++)
    It(n, Hn[F], mo, ho, m);
  Jt(po, { tld: !0, ascii: !0 }, t), Jt(mo, { utld: !0, alpha: !0 }, t), It(n, "file", Vn, Tt, f), It(n, "mailto", Vn, Tt, f), It(n, "http", nn, Tt, f), It(n, "https", nn, Tt, f), It(n, "ftp", nn, Tt, f), It(n, "ftps", nn, Tt, f), Jt(Vn, { scheme: !0, ascii: !0 }, t), Jt(nn, { slashscheme: !0, ascii: !0 }, t), e = e.sort((F, g) => F[0] > g[0] ? 1 : -1);
  for (let F = 0; F < e.length; F++) {
    const g = e[F][0], b = e[F][1] ? { [ru]: !0 } : { [iu]: !0 };
    g.indexOf("-") >= 0 ? b[co] = !0 : Bt.test(g) ? St.test(g) ? b[kn] = !0 : b[lo] = !0 : b[so] = !0, or(n, g, g, b);
  }
  return or(n, "localhost", xn, { ascii: !0 }), n.jd = new it(Da), { start: n, tokens: Object.assign({ groups: t }, gi) };
}
function Fi(e, t) {
  const n = hu(t.replace(/[A-Z]/g, (s) => s.toLowerCase())), a = n.length, o = [];
  let r = 0, i = 0;
  for (; i < a; ) {
    let s = e, l = null, c = 0, d = null, h = -1, p = -1;
    for (; i < a && (l = s.go(n[i])); )
      s = l, s.accepts() ? (h = 0, p = 0, d = s) : h >= 0 && (h += n[i].length, p++), c += n[i].length, r += n[i].length, i++;
    r -= h, i -= p, c -= h, o.push({ t: d.t, v: t.slice(r - c, r), s: r - c, e: r });
  }
  return o;
}
function hu(e) {
  const t = [], n = e.length;
  let a = 0;
  for (; a < n; ) {
    let o = e.charCodeAt(a), r, i = o < 55296 || o > 56319 || a + 1 === n || (r = e.charCodeAt(a + 1)) < 56320 || r > 57343 ? e[a] : e.slice(a, a + 2);
    t.push(i), a += i.length;
  }
  return t;
}
function It(e, t, n, a, o) {
  let r;
  const i = t.length;
  for (let s = 0; s < i - 1; s++) {
    const l = t[s];
    e.j[l] ? r = e.j[l] : (r = new it(a), r.jr = o.slice(), e.j[l] = r), e = r;
  }
  return r = new it(n), r.jr = o.slice(), e.j[t[i - 1]] = r, r;
}
function ir(e) {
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
const Dn = { defaultProtocol: "http", events: null, format: sr, formatHref: sr, nl2br: !1, tagName: "a", target: null, rel: null, validate: !0, truncate: 1 / 0, className: null, attributes: null, ignoreTags: [], ignoreClasses: [], render: null };
function zo(e, t = null) {
  let n = Object.assign({}, Dn);
  e && (n = Object.assign(n, e instanceof zo ? e.o : e));
  const a = n.ignoreTags, o = [];
  for (let r = 0; r < a.length; r++)
    o.push(a[r].toUpperCase());
  this.o = n, t && (this.defaultRender = t), this.ignoreTags = o, this.ignoreClasses = n.ignoreClasses.slice();
}
zo.prototype = { o: Dn, ignoreTags: [], ignoreClasses: [], isIgnoredClass(e) {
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
  return o && (typeof o == "object" ? (o = n.t in o ? o[n.t] : Dn[e], typeof o == "function" && a && (o = o(t, n))) : typeof o == "function" && a && (o = o(t, n.t, n)), o);
}, getObj(e, t, n) {
  let a = this.o[e];
  return typeof a == "function" && t != null && (a = a(t, n.t, n)), a;
}, render(e) {
  const t = e.render(this);
  return (this.get("render", null, e) || this.defaultRender)(t, e.t, e);
} };
function sr(e) {
  return e;
}
function bi(e, t) {
  this.t = "token", this.v = e, this.tk = t;
}
bi.prototype = { isLink: !1, toString() {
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
}, toObject(e = Dn.defaultProtocol) {
  return { type: this.t, value: this.toString(), isLink: this.isLink, href: this.toHref(e), start: this.startIndex(), end: this.endIndex() };
}, toFormattedObject(e) {
  return { type: this.t, value: this.toFormattedString(e), isLink: this.isLink, href: this.toFormattedHref(e), start: this.startIndex(), end: this.endIndex() };
}, validate(e) {
  return e.get("validate", this.toString(), this);
}, render(e) {
  const t = this, n = this.toHref(e.get("defaultProtocol")), a = e.get("formatHref", n, this), o = e.get("tagName", n, t), r = this.toFormattedString(e), i = {}, s = e.get("className", n, t), l = e.get("target", n, t), c = e.get("rel", n, t), d = e.getObj("attributes", n, t), h = e.getObj("events", n, t);
  return i.href = a, s && (i.class = s), l && (i.target = l), c && (i.rel = c), d && Object.assign(i, d), { tagName: o, attributes: i, content: r, eventListeners: h };
} };
function Ia(e, t) {
  class n extends bi {
    constructor(o, r) {
      super(o, r), this.t = e;
    }
  }
  for (const a in t)
    n.prototype[a] = t[a];
  return n.t = e, n;
}
const pu = Ia("email", { isLink: !0, toHref() {
  return "mailto:" + this.toString();
} }), lr = Ia("text"), mu = Ia("nl"), In = Ia("url", { isLink: !0, toHref(e = Dn.defaultProtocol) {
  return this.hasProtocol() ? this.v : `${e}://${this.v}`;
}, hasProtocol() {
  const e = this.tk;
  return e.length >= 2 && e[0].t !== xn && e[1].t === Xt;
} }), wt = (e) => new it(e);
function fu({ groups: e }) {
  const t = e.domain.concat([Fa, ya, Nt, wa, ka, va, _a, Ea, kt, Lo, En, Ca, Aa, sn, Dt, Da, Cn, xa]), n = [ba, Xt, Po, xt, Ho, En, Vt, Io, No, sa, la, vn, _n, oa, aa, ra, ia, ua, ca, da, ha, pa, ma, fa, ga], a = [Fa, ba, ya, wa, ka, va, _a, Ea, kt, vn, _n, En, Ca, Aa, sn, Vt, Dt, Da, Cn, xa], o = wt(), r = C(o, Cn);
  re(r, a, r), re(r, e.domain, r);
  const i = wt(), s = wt(), l = wt();
  re(o, e.domain, i), re(o, e.scheme, s), re(o, e.slashscheme, l), re(i, a, r), re(i, e.domain, i);
  const c = C(i, Nt);
  C(r, Nt, c), C(s, Nt, c), C(l, Nt, c);
  const d = C(r, xt);
  re(d, a, r), re(d, e.domain, r);
  const h = wt();
  re(c, e.domain, h), re(h, e.domain, h);
  const p = C(h, xt);
  re(p, e.domain, h);
  const f = wt(pu);
  re(p, e.tld, f), re(p, e.utld, f), C(c, xn, f);
  const m = C(h, kt);
  C(m, kt, m), re(m, e.domain, h), re(f, e.domain, h), C(f, xt, p), C(f, kt, m);
  const F = C(i, kt), g = C(i, xt);
  C(F, kt, F), re(F, e.domain, i), re(g, a, r), re(g, e.domain, i);
  const y = wt(In);
  re(g, e.tld, y), re(g, e.utld, y), re(y, e.domain, i), re(y, a, r), C(y, xt, g), C(y, kt, F), C(y, Nt, c);
  const b = C(y, Xt), x = wt(In);
  re(b, e.numeric, x);
  const v = wt(In), S = wt();
  re(v, t, v), re(v, n, S), re(S, t, v), re(S, n, S), C(y, Dt, v), C(x, Dt, v), C(y, Vt, S), C(y, sn, v), C(x, Vt, S), C(x, sn, v);
  const J = C(s, Xt), K = C(l, Xt), A = C(K, Dt), E = C(A, Dt);
  re(s, e.domain, i), C(s, xt, g), C(s, kt, F), re(l, e.domain, i), C(l, xt, g), C(l, kt, F), re(J, e.domain, v), C(J, Dt, v), C(J, Vt, v), re(E, e.domain, v), re(E, t, v), C(E, Dt, v);
  const R = [[vn, _n], [aa, oa], [ra, ia], [sa, la], [ua, ca], [da, ha], [pa, ma], [fa, ga]];
  for (let _ = 0; _ < R.length; _++) {
    const [ee, W] = R[_], ie = C(v, ee);
    C(S, ee, ie);
    const ue = wt(In);
    re(ie, t, ue);
    const we = wt();
    re(ie, n, we), C(ie, W, v), re(ue, t, ue), re(ue, n, we), re(we, t, ue), re(we, n, we), C(ue, W, v), C(we, W, v);
  }
  return C(o, xn, y), C(o, Ro, mu), { start: o, tokens: gi };
}
function gu(e, t, n) {
  let a = n.length, o = 0, r = [], i = [];
  const s = [];
  for (; o < a; ) {
    let l = e, c = null, d = null, h = 0, p = null, f = -1, m = [];
    for (; o < a && !(c = l.go(n[o].t)); )
      i.push(n[o++]);
    for (; o < a && (d = c || l.go(n[o].t)); )
      if (c = null, l = d, o++, h++, l.accepts())
        f = 0, p = l, m = [];
      else if (f >= 0 && f++, m.push(l), s[o] && s[o].has(l))
        break;
    for (let F = 0, g = o - m.length + 1; F < m.length; F++, g++)
      (s[g] || (s[g] = /* @__PURE__ */ new Set())).add(m[F]);
    if (f < 0)
      o -= h, o < a && (i.push(n[o]), o++);
    else {
      i.length > 0 && (r.push(Ya(lr, t, i)), i = []), o -= f, h -= f;
      const F = p.t, g = n.slice(o - h, o);
      r.push(Ya(F, t, g));
    }
  }
  return i.length > 0 && r.push(Ya(lr, t, i)), r;
}
function Ya(e, t, n) {
  const a = n[0].s, o = n[n.length - 1].e, r = t.slice(a, o);
  return new e(r, n);
}
const Fu = typeof console < "u" && console && console.warn || (() => {
}), bu = "until manual call of linkify.init(). Register all schemes and plugins before invoking linkify the first time.", Se = { scanner: null, parser: null, tokenQueue: [], pluginQueue: [], customSchemes: [], initialized: !1 };
function yu() {
  return it.groups = {}, Se.scanner = null, Se.parser = null, Se.tokenQueue = [], Se.pluginQueue = [], Se.customSchemes = [], Se.initialized = !1, Se;
}
function ur(e, t = !1) {
  if (Se.initialized && Fu(`linkifyjs: already initialized - will not register custom scheme "${e}" ${bu}`), !/^[0-9a-z]+(-[0-9a-z]+)*$/.test(e))
    throw new Error(`linkifyjs: incorrect scheme format.
1. Must only contain digits, lowercase ASCII letters or "-"
2. Cannot start or end with "-"
3. "-" cannot repeat`);
  Se.customSchemes.push([e, t]);
}
function wu() {
  Se.scanner = du(Se.customSchemes);
  for (let e = 0; e < Se.tokenQueue.length; e++)
    Se.tokenQueue[e][1]({ scanner: Se.scanner });
  Se.parser = fu(Se.scanner.tokens);
  for (let e = 0; e < Se.pluginQueue.length; e++)
    Se.pluginQueue[e][1]({ scanner: Se.scanner, parser: Se.parser });
  return Se.initialized = !0, Se;
}
function Oo(e) {
  return Se.initialized || wu(), gu(Se.parser.start, e, Fi(Se.scanner.start, e));
}
Oo.scan = Fi;
function yi(e, t = null, n = null) {
  if (t && typeof t == "object") {
    if (n)
      throw Error(`linkifyjs: Invalid link type ${t}; must be a string`);
    n = t, t = null;
  }
  const a = new zo(n), o = Oo(e), r = [];
  for (let i = 0; i < o.length; i++) {
    const s = o[i];
    s.isLink && (!t || s.t === t) && a.check(s) && r.push(s.toFormattedObject(a));
  }
  return r;
}
const Na = "[\0-   ᠎ -\u2029 　]", ku = new RegExp(Na), vu = new RegExp(`${Na}$`), _u = new RegExp(`${Na}+$`), Eu = new RegExp(Na, "g");
function Cu(e, t, n) {
  var a, o;
  const r = e.doc.resolve(t.to);
  if (!(!((a = r.nodeBefore) === null || a === void 0) && a.isText)) return;
  const i = (o = e.doc.textBetween(t.from, t.to, "￼", "￼").match(_u)) === null || o === void 0 ? void 0 : o[0];
  if (!i) return;
  const s = t.to - i.length, l = Zr(s, t.to, e.doc).filter((h) => h.mark.type === n);
  if (!l.length) return;
  const { nodeAfter: c } = r;
  if (c && l.some((h) => h.mark.isInSet(c.marks))) return;
  const d = e.storedMarks;
  e.removeMark(s, t.to, n), e.setStoredMarks(d), e.selection.empty && e.selection.from === t.to && e.removeStoredMark(n);
}
function Au(e) {
  return e.length === 1 ? e[0].isLink : e.length === 3 && e[1].isLink ? ["()", "[]"].includes(e[0].value + e[2].value) : !1;
}
function xu(e) {
  return new je({ key: new pt("autolink"), appendTransaction: (t, n, a) => {
    const o = t.some((l) => l.docChanged) && !n.doc.eq(a.doc), r = t.some((l) => l.getMeta("preventAutolink"));
    if (!o || r) return;
    const { tr: i } = a, s = Ms(n.doc, [...t]);
    if (!t.some(Ts)) {
      const l = [];
      s.steps.forEach((c, d) => {
        if (!(c instanceof Ls) || !c.slice.size) return;
        const h = s.mapping.slice(d + 1), p = h.map(c.from, 1), f = h.map(c.from + c.slice.size, -1);
        p < f && l.push({ from: p, to: f });
      }), l.sort((c, d) => d.to - c.to), l.forEach((c) => Cu(i, c, e.type));
    }
    if (Yr(s).forEach(({ newRange: l }) => {
      const c = Rs(a.doc, l, (p) => p.isTextblock);
      let d, h;
      if (c.length > 1)
        d = c[0], h = a.doc.textBetween(d.pos, d.pos + d.node.nodeSize, void 0, " ");
      else if (c.length) {
        const p = a.doc.textBetween(l.from, l.to, " ", " ");
        if (!vu.test(p)) return;
        d = c[0], h = a.doc.textBetween(d.pos, l.to, void 0, " ");
      }
      if (d && h) {
        const p = h.split(ku).filter(Boolean);
        if (p.length <= 0) return !1;
        const f = p[p.length - 1], m = d.pos + h.lastIndexOf(f);
        if (!f) return !1;
        const F = Oo(f).map((g) => g.toObject(e.defaultProtocol));
        if (!Au(F)) return !1;
        F.filter((g) => g.isLink).map((g) => ({ ...g, from: m + g.start + 1, to: m + g.end + 1 })).filter((g) => a.schema.marks.code ? !a.doc.rangeHasMark(g.from, g.to, a.schema.marks.code) : !0).filter((g) => e.validate(g.value)).filter((g) => e.shouldAutoLink(g.value)).forEach((g) => {
          Zr(g.from, g.to, a.doc).some((y) => y.mark.type === e.type) || i.addMark(g.from, g.to, e.type.create({ href: g.href }));
        });
      }
    }), !!i.steps.length)
      return i;
  } });
}
function Du(e) {
  return new je({ key: new pt("handleClickLink"), props: { handleClick: (t, n, a) => {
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
      const l = Ps(t.state, e.type.name), c = (i = o.href) !== null && i !== void 0 ? i : l.href, d = (s = o.target) !== null && s !== void 0 ? s : l.target;
      c && (window.open(c, d), r = !0);
    }
    return r;
  } } });
}
const Bu = /\[([^[\]]+)\]\(((?:[^\s()]|\([^\s()]*\))+)(?:\s+(?:(["'])(.*?)\3|“(.*?)”|‘(.*?)’))?\)$/, Su = /\[([^[\]]+)\]\(((?:[^\s()]|\([^\s()]*\))+)(?:\s+(?:(["'])(.*?)\3|“(.*?)”|‘(.*?)’))?\)/g;
function wi(e, t) {
  let n = 0;
  for (let a = t - 1; a >= 0 && e[a] === "\\"; a -= 1) n += 1;
  return n % 2 === 1;
}
function Mu(e, t) {
  let n = 0, a = 0;
  for (; a < t; ) {
    if (e[a] !== "`") {
      a += 1;
      continue;
    }
    if (n === 0 && wi(e, a)) {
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
function ki(e, t, n) {
  var a, o;
  const [, r, i] = t;
  return (t.index ? e[t.index - 1] : void 0) === "!" || wi(e, (a = t.index) !== null && a !== void 0 ? a : 0) || Mu(e, (o = t.index) !== null && o !== void 0 ? o : 0) ? !1 : !!r.trim() && n(i);
}
function vi(e) {
  var t, n;
  const [a, o, r, , i, s, l] = e, c = (t = i ?? s) !== null && t !== void 0 ? t : l;
  return { index: (n = e.index) !== null && n !== void 0 ? n : 0, text: a, replaceWith: o, data: { href: r, title: c || null, markdown: !0 } };
}
function Tu(e, t) {
  return e.index < t.index + t.text.length && t.index < e.index + e.text.length;
}
function _i(e) {
  var t, n, a;
  return { href: (t = e.data) === null || t === void 0 ? void 0 : t.href, title: (n = (a = e.data) === null || a === void 0 ? void 0 : a.title) !== null && n !== void 0 ? n : null };
}
function Lu(e) {
  const t = Qt({ find: (n) => {
    const a = Bu.exec(n);
    return !a || !ki(n, a, e.isAllowedHref) ? null : vi(a);
  }, type: e.type, getAttributes: _i });
  return new Is({ find: t.find, handler: (n) => {
    const a = t.handler(n);
    return a !== null && n.state.tr.steps.length && n.state.tr.setMeta("preventAutolink", !0), a;
  } });
}
function Ru(e) {
  const t = jt({ find: (n) => {
    var a, o;
    const r = [];
    for (const s of n.matchAll(Su)) ki(n, s, e.isAllowedHref) && r.push(vi(s));
    const i = ((a = (o = e.findPlainUrls) === null || o === void 0 ? void 0 : o.call(e, n)) !== null && a !== void 0 ? a : []).filter((s) => !r.some((l) => Tu(l, s)));
    return [...r, ...i];
  }, type: e.type, getAttributes: _i });
  return new Hs({ find: t.find, handler: (n) => {
    var a;
    const o = t.handler(n);
    return o !== null && n.state.tr.steps.length && (!((a = n.match.data) === null || a === void 0) && a.markdown) && n.state.tr.setMeta("preventAutolink", !0), o;
  } });
}
function Pu(e) {
  return new je({ key: new pt("handlePasteLink"), props: { handlePaste: (t, n, a) => {
    const { shouldAutoLink: o } = e, { state: r } = t, { selection: i } = r, { empty: s } = i;
    if (s) return !1;
    let l = "";
    a.content.forEach((d) => {
      l += d.textContent;
    });
    const c = yi(l, { defaultProtocol: e.defaultProtocol }).find((d) => d.isLink && d.value === l);
    return !l || !c || o !== void 0 && !o(c.value) ? !1 : e.editor.commands.setMark(e.type, { href: c.href });
  } } });
}
function Mt(e, t) {
  const n = ["http", "https", "ftp", "ftps", "mailto", "tel", "callto", "sms", "cid", "xmpp"];
  return t && t.forEach((a) => {
    const o = typeof a == "string" ? a : a.scheme;
    o && n.push(o);
  }), !e || e.replace(Eu, "").match(new RegExp(`^(?:(?:${n.map((a) => a.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")).join("|")}):|[^a-z]|[a-z0-9+.\\-]+(?:[^a-z+.\\-:]|$))`, "i"));
}
const Hu = Ht.create({ name: "link", priority: 1e3, keepOnSplit: !1, exitable: !0, onCreate() {
  this.options.validate && !this.options.shouldAutoLink && (this.options.shouldAutoLink = this.options.validate, console.warn("The `validate` option is deprecated. Rename to the `shouldAutoLink` option instead.")), this.options.protocols.forEach((e) => {
    if (typeof e == "string") {
      ur(e);
      return;
    }
    ur(e.scheme, e.optionalSlashes);
  });
}, onDestroy() {
  yu();
}, inclusive() {
  return this.options.autolink;
}, addOptions() {
  return { openOnClick: !0, enableClickSelection: !1, linkOnPaste: !0, markdownLinks: !1, autolink: !0, protocols: [], defaultProtocol: "http", HTMLAttributes: { target: "_blank", rel: "noopener noreferrer nofollow", class: null }, isAllowedUri: (e, t) => !!Mt(e, t.protocols), validate: (e) => !!e, shouldAutoLink: (e) => {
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
    return !t || !this.options.isAllowedUri(t, { defaultValidate: (n) => !!Mt(n, this.options.protocols), protocols: this.options.protocols, defaultProtocol: this.options.defaultProtocol }) ? !1 : null;
  } }];
}, renderHTML({ HTMLAttributes: e }) {
  return this.options.isAllowedUri(e.href, { defaultValidate: (t) => !!Mt(t, this.options.protocols), protocols: this.options.protocols, defaultProtocol: this.options.defaultProtocol }) ? ["a", Te(this.options.HTMLAttributes, e), 0] : ["a", Te(this.options.HTMLAttributes, { ...e, href: "" }), 0];
}, markdownTokenName: "link", parseMarkdown: (e, t) => t.applyMark("link", t.parseInline(e.tokens || []), { href: e.href, title: e.title || null }), renderMarkdown: (e, t) => {
  var n, a, o, r;
  const i = (n = (a = e.attrs) === null || a === void 0 ? void 0 : a.href) !== null && n !== void 0 ? n : "", s = (o = (r = e.attrs) === null || r === void 0 ? void 0 : r.title) !== null && o !== void 0 ? o : "", l = t.renderChildren(e);
  return s ? `[${l}](${i} "${s}")` : `[${l}](${i})`;
}, addCommands() {
  return { setLink: (e) => ({ chain: t }) => {
    const { href: n } = e;
    return this.options.isAllowedUri(n, { defaultValidate: (a) => !!Mt(a, this.options.protocols), protocols: this.options.protocols, defaultProtocol: this.options.defaultProtocol }) ? t().setMark(this.name, e).setMeta("preventAutolink", !0).run() : !1;
  }, toggleLink: (e) => ({ chain: t }) => {
    const { href: n } = e || {};
    return n && !this.options.isAllowedUri(n, { defaultValidate: (a) => !!Mt(a, this.options.protocols), protocols: this.options.protocols, defaultProtocol: this.options.defaultProtocol }) ? !1 : t().toggleMark(this.name, e, { extendEmptyMarkRange: !0 }).setMeta("preventAutolink", !0).run();
  }, unsetLink: () => ({ chain: e }) => e().unsetMark(this.name, { extendEmptyMarkRange: !0 }).setMeta("preventAutolink", !0).run() };
}, addInputRules() {
  return this.options.markdownLinks ? [Lu({ type: this.type, isAllowedHref: (e) => this.options.isAllowedUri(e, { defaultValidate: (t) => !!Mt(t, this.options.protocols), protocols: this.options.protocols, defaultProtocol: this.options.defaultProtocol }) })] : [];
}, addPasteRules() {
  const e = (t) => {
    const n = [];
    if (t) {
      const { protocols: a, defaultProtocol: o } = this.options;
      yi(t).filter((r) => r.isLink && this.options.isAllowedUri(r.value, { defaultValidate: (i) => !!Mt(i, a), protocols: a, defaultProtocol: o })).forEach((r) => {
        this.options.shouldAutoLink(r.value) && n.push({ text: r.value, data: { href: r.href }, index: r.start });
      });
    }
    return n;
  };
  return this.options.markdownLinks ? [Ru({ type: this.type, isAllowedHref: (t) => this.options.isAllowedUri(t, { defaultValidate: (n) => !!Mt(n, this.options.protocols), protocols: this.options.protocols, defaultProtocol: this.options.defaultProtocol }), findPlainUrls: e })] : [jt({ find: e, type: this.type, getAttributes: (t) => {
    var n;
    return { href: (n = t.data) === null || n === void 0 ? void 0 : n.href };
  } })];
}, addProseMirrorPlugins() {
  const e = [], { protocols: t, defaultProtocol: n } = this.options;
  return this.options.autolink && e.push(xu({ type: this.type, defaultProtocol: this.options.defaultProtocol, validate: (a) => this.options.isAllowedUri(a, { defaultValidate: (o) => !!Mt(o, t), protocols: t, defaultProtocol: n }), shouldAutoLink: this.options.shouldAutoLink })), e.push(Du({ type: this.type, editor: this.editor, openOnClick: this.options.openOnClick === "whenNotEditable" ? !0 : this.options.openOnClick, enableClickSelection: this.options.enableClickSelection })), this.options.linkOnPaste && e.push(Pu({ editor: this.editor, defaultProtocol: this.options.defaultProtocol, type: this.type, shouldAutoLink: this.options.shouldAutoLink })), e;
} }), Iu = "listItem", cr = "textStyle", dr = /^\s*([-+*])\s$/, Ei = xe.create({ name: "bulletList", addOptions() {
  return { itemTypeName: "listItem", HTMLAttributes: {}, keepMarks: !1, keepAttributes: !1 };
}, group: "block list", content() {
  return `${this.options.itemTypeName}+`;
}, parseHTML() {
  return [{ tag: "ul" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["ul", Te(this.options.HTMLAttributes, e), 0];
}, markdownTokenName: "list", parseMarkdown: (e, t) => e.type !== "list" || e.ordered ? [] : { type: "bulletList", content: e.items ? t.parseChildren(e.items) : [] }, renderMarkdown: (e, t) => e.content ? t.renderChildren(e.content, `
`) : "", markdownOptions: { indentsContent: !0 }, addCommands() {
  return { toggleBulletList: () => ({ commands: e, chain: t }) => this.options.keepAttributes ? t().toggleList(this.name, this.options.itemTypeName, this.options.keepMarks).updateAttributes(Iu, this.editor.getAttributes(cr)).run() : e.toggleList(this.name, this.options.itemTypeName, this.options.keepMarks) };
}, addKeyboardShortcuts() {
  return { "Mod-Shift-8": () => this.editor.commands.toggleBulletList() };
}, addInputRules() {
  let e = un({ find: dr, type: this.type });
  return (this.options.keepMarks || this.options.keepAttributes) && (e = un({ find: dr, type: this.type, keepMarks: this.options.keepMarks, keepAttributes: this.options.keepAttributes, getAttributes: () => this.editor.getAttributes(cr), editor: this.editor })), [e];
} }), Nu = (e, t, n) => {
  const { selection: a } = e;
  if (!a.empty) return null;
  const { $from: o } = a;
  if (!o.parent.isTextblock || o.parentOffset !== o.parent.content.size) return null;
  let r = -1;
  for (let f = o.depth; f > 0; f -= 1) if (o.node(f).type.name === t) {
    r = f;
    break;
  }
  if (r < 0) return null;
  const i = o.node(r), s = o.index(r);
  if (s + 1 >= i.childCount) return null;
  const l = i.child(s + 1);
  if (!n.includes(l.type.name)) return null;
  const c = e.schema.nodes[t];
  let d = !1;
  if (l.forEach((f) => {
    f.type === c && f.childCount > 1 && (d = !0);
  }), !d) return null;
  const h = e.doc.resolve(o.after()).nodeAfter;
  if (!h || !n.includes(h.type.name)) return null;
  const p = [];
  return h.forEach((f) => {
    p.push(f);
  }), p.length === 0 ? null : { listItemDepth: r, nestedList: h, nestedListPos: o.after(), insertPos: o.after(r), items: p };
}, zu = (e, t, n, a) => {
  const o = Nu(e, n, a);
  if (!o) return !1;
  const { selection: r } = e, { nestedList: i, nestedListPos: s, insertPos: l, items: c } = o, d = e.tr;
  d.delete(s, s + i.nodeSize);
  const h = d.mapping.map(l);
  return d.insert(h, Xe.from(c)), d.setSelection(r.map(d.doc, d.mapping)), t && t(d), !0;
}, Ou = (e, t, n) => zu(e.state, e.view.dispatch, t, n), Ci = (e, t) => Ye.create({ name: `${e}BranchingDeleteKeymap`, priority: 101, addKeyboardShortcuts() {
  const n = () => Ou(this.editor, e, t);
  return { Delete: n, "Mod-Delete": n };
} }), Ai = [[1e3, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]], Nn = "abcdefghijklmnopqrstuvwxyz", xi = String.raw`\d+|[ivxlcdmIVXLCDM]+|${"[a-zA-Z]{1,2}"}`;
function za(e) {
  let t = e, n = "";
  for (const [a, o] of Ai) for (; t >= a; )
    n += o, t -= a;
  return n;
}
function Wo(e) {
  return za(e).toUpperCase();
}
function Di(e) {
  const t = e.toLowerCase();
  let n = 0, a = 0;
  for (; n < t.length; ) {
    let o = !1;
    for (const [r, i] of Ai) if (t.startsWith(i, n)) {
      a += r, n += i.length, o = !0;
      break;
    }
    if (!o) return 0;
  }
  return a;
}
function Wu(e) {
  if (!/^[ivxlcdmIVXLCDM]+$/.test(e)) return !1;
  const t = Di(e);
  return t <= 0 ? !1 : (e === e.toLowerCase() ? za(t) : Wo(t)) === e;
}
function qu(e) {
  const t = e.toLowerCase();
  if (t.length === 1) return t.charCodeAt(0) - 97 + 1;
  if (t.length === 2) {
    const n = t.charCodeAt(0) - 97, a = t.charCodeAt(1) - 97;
    return (n + 1) * 26 + a + 1;
  }
  return 0;
}
function Ba(e) {
  if (e <= 26) return Nn[e - 1];
  const t = Math.floor((e - 1) / 26) - 1, n = (e - 1) % 26;
  return t < 0 ? Nn[n] : Nn[t] + Nn[n];
}
function Oa(e) {
  if (!(!e || /^\d+$/.test(e))) {
    if (Wu(e)) return e === e.toLowerCase() ? "i" : "I";
    if (/^[a-z]{1,2}$/.test(e)) return "a";
    if (/^[A-Z]{1,2}$/.test(e)) return "A";
  }
}
function qo(e) {
  if (/^\d+$/.test(e)) return parseInt(e, 10);
  const t = Oa(e);
  if (t === "i" || t === "I") return Di(e);
  if (t === "a" || t === "A") {
    const a = qu(e);
    return a > 0 ? a : 1;
  }
  const n = parseInt(e, 10);
  return Number.isNaN(n) ? 1 : n;
}
function ju(e, t) {
  if (e === "numeric") return String(t);
  switch (e) {
    case "a":
      return Ba(t);
    case "A":
      return Ba(t).toUpperCase();
    case "i":
      return za(t);
    case "I":
      return Wo(t);
    default:
      return String(t);
  }
}
function Gu(e) {
  var t;
  if (e.length === 0) return !1;
  const n = (t = Oa(e[0])) !== null && t !== void 0 ? t : "numeric", a = qo(e[0]);
  if (a < 1) return !1;
  for (let o = 0; o < e.length; o++) {
    const r = ju(n, a + o);
    if (e[o] !== r) return !1;
  }
  return !0;
}
function Uu(e) {
  return { type: Oa(e), start: qo(e) };
}
function Ku(e) {
  const { type: t, start: n } = Uu(e), a = {};
  return t && (a.type = t), n !== 1 && (a.start = n), a;
}
function Vu(e, t, n = ". ") {
  const a = t + 1;
  if (!e || e === "1") return `${a}${n}`;
  switch (e) {
    case "a":
      return `${Ba(a)}${n}`;
    case "A":
      return `${Ba(a).toUpperCase()}${n}`;
    case "i":
      return `${za(a)}${n}`;
    case "I":
      return `${Wo(a)}${n}`;
    default:
      return `${a}${n}`;
  }
}
function Ju(e) {
  return !e[0] || e[0].type === "paragraph" ? e : [{ type: "paragraph", content: [] }, ...e];
}
function Xu(e) {
  var t, n;
  const a = (t = e.content) === null || t === void 0 ? void 0 : t[0];
  return (a == null ? void 0 : a.type) === "paragraph" && !(!((n = a.content) === null || n === void 0) && n.length);
}
const Yu = "&nbsp;", hr = 1, Qu = (e) => {
  var t;
  return ((t = e == null ? void 0 : e.level) !== null && t !== void 0 ? t : hr) > hr;
};
function Zu(e) {
  var t, n;
  const a = (t = e.tokens) === null || t === void 0 ? void 0 : t[0];
  return !!(e.text && ((n = e.tokens) === null || n === void 0 ? void 0 : n.length) === 1 && (a == null ? void 0 : a.type) === "list" && a.ordered && a.raw === e.text);
}
function $u(e, t) {
  return t.tokenizeInline ? t.parseInline(t.tokenizeInline(e)) : t.parseInline([{ type: "text", raw: e, text: e }]);
}
const jo = xe.create({ name: "listItem", addOptions() {
  return { HTMLAttributes: {}, bulletListTypeName: "bulletList", orderedListTypeName: "orderedList" };
}, content: "paragraph block*", defining: !0, parseHTML() {
  return [{ tag: "li" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["li", Te(this.options.HTMLAttributes, e), 0];
}, markdownTokenName: "list_item", parseMarkdown: (e, t) => {
  var n;
  if (e.type !== "list_item") return [];
  const a = (n = t.parseBlockChildren) !== null && n !== void 0 ? n : t.parseChildren;
  let o = [];
  if (e.tokens && e.tokens.length > 0) {
    if (Zu(e)) return { type: "listItem", content: [{ type: "paragraph", content: $u(e.text || "", t) }] };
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
  return o.length === 0 && (o = [{ type: "paragraph", content: [] }]), { type: "listItem", content: Ju(o) };
}, renderMarkdown: (e, t, n) => {
  const a = (i) => {
    if (i.parentType === "bulletList") return "- ";
    if (i.parentType === "orderedList") {
      var s, l;
      const c = ((s = i.meta) === null || s === void 0 || (s = s.parentAttrs) === null || s === void 0 ? void 0 : s.start) || 1;
      return Vu((l = i.meta) === null || l === void 0 || (l = l.parentAttrs) === null || l === void 0 ? void 0 : l.type, c - 1 + (i.index || 0), ". ");
    }
    return "- ";
  }, o = $r(e, t, a, n, { alignNestedToPrefix: (n == null ? void 0 : n.parentType) === "orderedList" });
  if (!Xu(e) || !Qu(n)) return o;
  const r = a(n);
  return `${r}${Yu}${o.slice(r.length)}`;
}, addExtensions() {
  return [Ci(this.name, [this.options.bulletListTypeName, this.options.orderedListTypeName])];
}, addKeyboardShortcuts() {
  return { Enter: () => this.editor.commands.splitListItem(this.name), Tab: () => this.editor.commands.sinkListItem(this.name), "Shift-Tab": () => this.editor.commands.liftListItem(this.name) };
} }), Go = (e, t) => {
  const { $from: n } = t.selection, a = Us(e, t.schema);
  let o = null, r = n.depth, i = n.pos, s = null;
  for (; r > 0 && s === null; )
    o = n.node(r), o.type === a ? s = r : (r -= 1, i -= 1);
  return s === null ? null : { $pos: t.doc.resolve(i), depth: s };
}, Bi = (e, t) => {
  const n = Go(e, t);
  if (!n) return !1;
  const [, a] = Gs(t, e, n.$pos.pos + 4);
  return a;
}, ec = (e, t, n) => {
  const { $anchor: a } = e.selection, o = Math.max(0, a.pos - 2), r = e.doc.resolve(o).node();
  return !(!r || !n.includes(r.type.name));
}, pr = (e, t, n) => {
  if (e.commands.undoInputRule()) return !0;
  if (e.state.selection.from !== e.state.selection.to) return !1;
  if (!ea(e.state, t) && ec(e.state, t, n)) {
    const { $anchor: r } = e.state.selection, i = e.state.doc.resolve(r.before() - 1), s = [];
    i.node().descendants((d, h) => {
      d.type.name === t && s.push({ node: d, pos: h });
    });
    const l = s.at(-1);
    if (!l) return !1;
    const c = e.state.doc.resolve(i.start() + l.pos + 1);
    return e.chain().command(({ tr: d }) => {
      const h = c.end();
      return d.delete(r.before(), r.after()).insert(h, r.parent), d.setSelection(ge.create(d.doc, h + 1)), !0;
    }).command(({ state: d, dispatch: h }) => (Os(d, h), !0)).run();
  }
  if (!ea(e.state, t) || !Ws(e.state)) return !1;
  const { $from: a } = e.state.selection, o = a.depth - 1;
  return a.node(o).type !== e.schema.nodes[t] || a.index(o) !== 0 ? !1 : e.chain().liftListItem(t).run();
}, tc = (e, t) => {
  const n = Bi(e, t), a = Go(e, t);
  return !a || !n ? !1 : n > a.depth;
}, nc = (e, t) => {
  const n = Bi(e, t), a = Go(e, t);
  return !a || !n ? !1 : n < a.depth;
}, mr = (e, t) => !ea(e.state, t) || !qs(e.state, t) || !e.state.selection.empty ? !1 : tc(t, e.state) ? e.chain().focus(e.state.selection.from + 4).lift(t).joinBackward().run() : nc(t, e.state) ? e.commands.command(({ state: n, dispatch: a }) => js(n, a)) : e.commands.joinItemForward(), ac = (e, t, n) => {
  const { state: a } = e, { selection: o } = a;
  if (!o.empty) return !1;
  const { $from: r } = o;
  if (r.parentOffset !== 0 || !r.parent.isTextblock || ea(a, t)) return !1;
  const i = zs(r);
  if (!i || !n.includes(i.type.name)) return !1;
  const s = i.lastChild;
  if (!s || s.type.name !== t) return !1;
  const l = r.parent;
  if (!s.canReplace(s.childCount, s.childCount, Xe.from(l))) return !1;
  const c = r.before(), d = r.after(), h = c - 2;
  return e.commands.command(({ tr: p, dispatch: f }) => (f && (p.delete(c, d).insert(h, Xe.from(l)), p.setSelection(ge.create(p.doc, h + 1)), p.scrollIntoView()), !0));
}, Si = Ye.create({ name: "listKeymap", addOptions() {
  return { listTypes: [{ itemName: "listItem", wrapperNames: ["bulletList", "orderedList"] }, { itemName: "taskItem", wrapperNames: ["taskList"] }] };
}, addKeyboardShortcuts() {
  return { Delete: ({ editor: e }) => {
    let t = !1;
    return this.options.listTypes.forEach(({ itemName: n }) => {
      e.state.schema.nodes[n] !== void 0 && mr(e, n) && (t = !0);
    }), t;
  }, "Mod-Delete": ({ editor: e }) => {
    let t = !1;
    return this.options.listTypes.forEach(({ itemName: n }) => {
      e.state.schema.nodes[n] !== void 0 && mr(e, n) && (t = !0);
    }), t;
  }, Backspace: ({ editor: e }) => {
    let t = !1;
    return this.options.listTypes.forEach(({ itemName: n, wrapperNames: a }) => {
      e.state.schema.nodes[n] !== void 0 && pr(e, n, a) && (t = !0);
    }), t;
  }, "Mod-Backspace": ({ editor: e }) => {
    let t = !1;
    return this.options.listTypes.forEach(({ itemName: n, wrapperNames: a }) => {
      e.state.schema.nodes[n] !== void 0 && pr(e, n, a) && (t = !0);
    }), t;
  }, Tab: ({ editor: e }) => {
    for (const { itemName: t, wrapperNames: n } of this.options.listTypes)
      if (e.state.schema.nodes[t] !== void 0 && ac(e, t, n))
        return !0;
    return !1;
  } };
} }), Sa = new RegExp(`^(\\s*)(${xi})([.)])\\s+(.*)$`), oc = /^\s/, on = { heading: /^#{1,6}(?:\s|$)/, bulletItem: /^[-+*]\s+/, codeFence: /^(?:```|~~~)/, blockMath: /^\$\$/, thematicBreak: /^(?:(?:-[ \t]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})$/ };
function rc(e) {
  return Sa.test(e.trimStart());
}
function ic(e) {
  const t = e.trimStart();
  return on.bulletItem.test(t) || rc(t) || on.heading.test(t) || on.thematicBreak.test(t) && !t.startsWith("-") || /^>\s?/.test(t) || on.codeFence.test(t) || on.blockMath.test(t);
}
function sc(e) {
  return Object.values(on).some((t) => t.test(e));
}
function lc(e) {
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
    if (t.length > 0 && ic(o)) {
      a = !0, n.push(o);
      return;
    }
    t.push(o);
  }), { paragraphLines: t, blockLines: n };
}
function fr(e) {
  const t = [];
  let n = 0, a = 0;
  for (; n < e.length; ) {
    const o = e[n], r = o.match(Sa);
    if (!r) break;
    const [, i, s, l, c] = r, d = i.length, h = parseInt(s, 10), p = isNaN(h) ? Oa(s) : void 0, f = isNaN(h) ? qo(s) : h, m = [c];
    let F = n + 1;
    const g = [o];
    let y = !1;
    for (; F < e.length; ) {
      const b = e[F];
      if (b.match(Sa)) break;
      if (b.trim() === "")
        g.push(b), m.push(""), y = !0, F += 1;
      else if (b.match(oc)) {
        const x = b.length - b.trimStart().length, v = d + s.length + 1;
        g.push(b), m.push(b.slice(Math.min(x, v))), F += 1;
      } else {
        if (y || sc(b)) break;
        g.push(b), m.push(b), F += 1;
      }
    }
    t.push({ indent: d, number: f, type: p, content: m.join(`
`).trim(), contentLines: m, raw: g.join(`
`) }), a = F, n = F;
  }
  return [t, a];
}
const uc = new RegExp(`^(${xi})([.)])\\s+(.+)$`);
function cc(e) {
  const t = e.split(`
`).filter((a) => a.trim().length > 0);
  if (t.length === 0) return null;
  const n = [];
  for (const a of t) {
    const o = a.trim().match(uc);
    if (!o) return null;
    n.push({ marker: o[1], content: o[3] });
  }
  return Gu(n.map((a) => a.marker)) ? { type: "orderedList", attrs: Ku(n[0].marker), content: n.map((a) => ({ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: a.content }] }] })) } : null;
}
function Mi(e, t, n) {
  const a = [];
  let o = 0;
  for (; o < e.length; ) {
    const r = e[o];
    if (r.indent === t) {
      const { paragraphLines: i, blockLines: s } = lc(r.contentLines), l = i.join(`
`).trim(), c = [];
      l && c.push({ type: "paragraph", raw: l, tokens: n.inlineTokens(l) });
      const d = s.join(`
`).trim();
      if (d) {
        const f = n.blockTokens(d);
        c.push(...f);
      }
      let h = o + 1;
      const p = [];
      for (; h < e.length && e[h].indent > t; )
        p.push(e[h]), h += 1;
      if (p.length > 0) {
        const f = Mi(p, Math.min(...p.map((m) => m.indent)), n);
        c.push({ type: "list", ordered: !0, start: p[0].number, typeMarker: p[0].type, items: f, raw: p.map((m) => m.raw).join(`
`) });
      }
      a.push({ type: "list_item", raw: r.raw, tokens: c }), o = h;
    } else o += 1;
  }
  return a;
}
function dc(e, t) {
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
const hc = 64;
function gr(e, t) {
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
function pc(e) {
  const t = e.indexOf(`
`), n = t === -1 ? e : e.slice(0, t);
  if (!Sa.test(n)) return [[], 0, []];
  let a = hc, o = gr(e, a), r = fr(o);
  for (; r[1] === o.length && o.length === a; )
    a *= 2, o = gr(e, a), r = fr(o);
  return [r[0], r[1], o];
}
const mc = "listItem", Fr = "textStyle", br = /^(\d+)\.\s$/;
function yr(e) {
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
const Ti = xe.create({ name: "orderedList", addOptions() {
  return { itemTypeName: "listItem", HTMLAttributes: {}, keepMarks: !1, keepAttributes: !1 };
}, group: "block list", content() {
  return `${this.options.itemTypeName}+`;
}, addAttributes() {
  return { start: { default: 1, parseHTML: (e) => e.hasAttribute("start") ? parseInt(e.getAttribute("start") || "", 10) : 1 }, type: { default: null, parseHTML: (e) => {
    const t = e.getAttribute("type");
    if (t) return t;
    const n = e.getAttribute("style");
    if (n) {
      const o = yr(n);
      if (o) return o;
    }
    const a = e.querySelector("li");
    if (a) {
      const o = a.getAttribute("style");
      if (o) {
        const r = yr(o);
        if (r) return r;
      }
    }
    return null;
  } } };
}, parseHTML() {
  return [{ tag: "ol" }];
}, renderHTML({ HTMLAttributes: e }) {
  const { start: t, type: n, ...a } = e, o = Te(this.options.HTMLAttributes, a);
  return t !== 1 && (o.start = t), n && n !== "1" && (o.type = n), ["ol", o, 0];
}, markdownTokenName: "list", parseMarkdown: (e, t) => {
  if (e.type !== "list" || !e.ordered) return [];
  const n = e.start || 1, a = e.typeMarker, o = e.items ? dc(e.items, t) : [], r = {};
  return n !== 1 && (r.start = n), a && (r.type = a), Object.keys(r).length > 0 ? { type: "orderedList", attrs: r, content: o } : { type: "orderedList", content: o };
}, renderMarkdown: (e, t) => e.content ? t.renderChildren(e.content, `
`) : "", markdownTokenizer: { name: "orderedList", level: "block", start: () => -1, tokenize: (e, t, n) => {
  var a, o;
  const [r, i, s] = pc(e);
  if (r.length === 0) return;
  const l = Mi(r, r[0].indent, n);
  if (l.length !== 0)
    return { type: "list", ordered: !0, start: ((a = r[0]) === null || a === void 0 ? void 0 : a.number) || 1, typeMarker: (o = r[0]) === null || o === void 0 ? void 0 : o.type, items: l, raw: s.slice(0, i).join(`
`) };
} }, markdownOptions: { indentsContent: !0 }, addCommands() {
  return { toggleOrderedList: () => ({ commands: e, chain: t }) => this.options.keepAttributes ? t().toggleList(this.name, this.options.itemTypeName, this.options.keepMarks).updateAttributes(mc, this.editor.getAttributes(Fr)).run() : e.toggleList(this.name, this.options.itemTypeName, this.options.keepMarks) };
}, addKeyboardShortcuts() {
  return { "Mod-Shift-7": () => this.editor.commands.toggleOrderedList() };
}, addProseMirrorPlugins() {
  return [new je({ props: { handlePaste: (e, t) => {
    var n, a;
    const o = (n = t.clipboardData) === null || n === void 0 ? void 0 : n.getData("text/html");
    if (o != null && o.trim()) return !1;
    const r = (a = t.clipboardData) === null || a === void 0 ? void 0 : a.getData("text/plain");
    if (!r) return !1;
    const i = cc(r);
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
  let t = un({ find: br, type: this.type, getAttributes: (n) => ({ start: +n[1] }), joinPredicate: e });
  return (this.options.keepMarks || this.options.keepAttributes) && (t = un({ find: br, type: this.type, keepMarks: this.options.keepMarks, keepAttributes: this.options.keepAttributes, getAttributes: (n) => ({ start: +n[1], ...this.editor.getAttributes(Fr) }), joinPredicate: e, editor: this.editor })), [t];
} }), fc = /^\s*(\[([( |x])?\])\s$/, gc = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0", Fc = (e, t, n) => {
  var a;
  return (n == null || (a = n.checkboxLabel) === null || a === void 0 ? void 0 : a.call(n, e, t)) || `Task item checkbox for ${e.textContent || "empty task item"}`;
}, Li = xe.create({ name: "taskItem", addOptions() {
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
  return ["li", Te(this.options.HTMLAttributes, t, { "data-type": this.name }), ["label", ["input", { type: "checkbox", checked: e.attrs.checked ? "checked" : null }], ["span"]], ["div", 0]];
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
  return $r(e, t, a, void 0, { indentMainContent: !0 });
}, addExtensions() {
  return this.options.nested ? [Ci(this.name, [this.options.taskListTypeName])] : [];
}, addKeyboardShortcuts() {
  const e = { Enter: () => this.editor.commands.splitListItem(this.name), "Shift-Tab": () => this.editor.commands.liftListItem(this.name) };
  return this.options.nested ? { ...e, Tab: () => this.editor.commands.sinkListItem(this.name) } : e;
}, addNodeView() {
  return ({ node: e, HTMLAttributes: t, getPos: n, editor: a }) => {
    const o = document.createElement("li"), r = document.createElement("label"), i = document.createElement("span"), s = document.createElement("input"), l = document.createElement("div");
    i.style.cssText = gc;
    const c = (h) => {
      const p = Fc(h, h.attrs.checked, this.options.a11y);
      s.setAttribute("aria-label", p), i.textContent = p;
    };
    c(e), r.contentEditable = "false", s.type = "checkbox", s.addEventListener("mousedown", (h) => h.preventDefault()), s.addEventListener("change", (h) => {
      if (!a.isEditable && !this.options.onReadOnlyChecked) {
        s.checked = !s.checked;
        return;
      }
      const { checked: p } = h.target;
      a.isEditable && typeof n == "function" && a.chain().focus(void 0, { scrollIntoView: !1 }).command(({ tr: f }) => {
        const m = n();
        if (typeof m != "number") return !1;
        const F = f.doc.nodeAt(m);
        return f.setNodeMarkup(m, void 0, { ...F == null ? void 0 : F.attrs, checked: p }), !0;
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
      const p = a.extensionManager.attributes, f = Ns(h, p), m = new Set(Object.keys(f)), F = this.options.HTMLAttributes;
      return d.forEach((g) => {
        m.has(g) || (g in F ? o.setAttribute(g, F[g]) : o.removeAttribute(g));
      }), Object.entries(f).forEach(([g, y]) => {
        y == null ? g in F ? o.setAttribute(g, F[g]) : o.removeAttribute(g) : o.setAttribute(g, y);
      }), d = m, !0;
    } };
  };
}, addInputRules() {
  return [un({ find: fc, type: this.type, getAttributes: (e) => ({ checked: e[e.length - 1] === "x" }) })];
} }), Ri = xe.create({ name: "taskList", addOptions() {
  return { itemTypeName: "taskItem", HTMLAttributes: {} };
}, group: "block list", content() {
  return `${this.options.itemTypeName}+`;
}, parseHTML() {
  return [{ tag: `ul[data-type="${this.name}"]`, priority: 51 }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["ul", Te(this.options.HTMLAttributes, e, { "data-type": this.name }), 0];
}, parseMarkdown: (e, t) => t.createNode("taskList", {}, t.parseChildren(e.items || [])), renderMarkdown: (e, t) => e.content ? t.renderChildren(e.content, `
`) : "", markdownTokenizer: { name: "taskList", level: "block", start(e) {
  var t;
  const n = (t = e.match(/^\s*[-+*]\s+\[([ xX])\]\s+/)) === null || t === void 0 ? void 0 : t.index;
  return n !== void 0 ? n : -1;
}, tokenize(e, t, n) {
  const a = (r) => {
    const i = tr(r, { itemPattern: /^(\s*)([-+*])\s+\[([ xX])\]\s+(.*)$/, extractItemData: (s) => ({ indentLevel: s[1].length, mainContent: s[4], checked: s[3].toLowerCase() === "x" }), createToken: (s, l) => ({ type: "taskItem", raw: "", mainContent: s.mainContent, indentLevel: s.indentLevel, checked: s.checked, text: s.mainContent, tokens: n.inlineTokens(s.mainContent), nestedTokens: l }), customNestedParser: a }, n);
    if (i) {
      const s = { type: "taskList", raw: i.raw, items: i.items }, l = r.slice(i.raw.length);
      return l.trim() ? [s, ...n.blockTokens(l)] : [s];
    }
    return n.blockTokens(r);
  }, o = tr(e, { itemPattern: /^(\s*)([-+*])\s+\[([ xX])\]\s+(.*)$/, extractItemData: (r) => ({ indentLevel: r[1].length, mainContent: r[4], checked: r[3].toLowerCase() === "x" }), createToken: (r, i) => ({ type: "taskItem", raw: "", mainContent: r.mainContent, indentLevel: r.indentLevel, checked: r.checked, text: r.mainContent, tokens: n.inlineTokens(r.mainContent), nestedTokens: i }), customNestedParser: a }, n);
  if (o)
    return { type: "taskList", raw: o.raw, items: o.items };
} }, markdownOptions: { indentsContent: !0 }, addCommands() {
  return { toggleTaskList: () => ({ commands: e }) => e.toggleList(this.name, this.options.itemTypeName) };
}, addKeyboardShortcuts() {
  return { "Mod-Shift-9": () => this.editor.commands.toggleTaskList() };
} });
Ye.create({ name: "listKit", addExtensions() {
  const e = [];
  return this.options.bulletList !== !1 && e.push(Ei.configure(this.options.bulletList)), this.options.listItem !== !1 && e.push(jo.configure(this.options.listItem)), this.options.listKeymap !== !1 && e.push(Si.configure(this.options.listKeymap)), this.options.orderedList !== !1 && e.push(Ti.configure(this.options.orderedList)), this.options.taskItem !== !1 && e.push(Li.configure(this.options.taskItem)), this.options.taskList !== !1 && e.push(Ri.configure(this.options.taskList)), e;
} });
const zn = "&nbsp;", Qa = " ", bc = xe.create({ name: "paragraph", priority: 1e3, addOptions() {
  return { HTMLAttributes: {} };
}, group: "block", content: "inline*", parseHTML() {
  return [{ tag: "p" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["p", Te(this.options.HTMLAttributes, e), 0];
}, parseMarkdown: (e, t) => {
  const n = e.tokens || [];
  if (n.length === 1 && n[0].type === "image") return t.parseChildren([n[0]]);
  const a = t.parseInline(n);
  return n.length === 1 && n[0].type === "text" && (n[0].raw === zn || n[0].text === zn || n[0].raw === Qa || n[0].text === Qa) && a.length === 1 && a[0].type === "text" && (a[0].text === zn || a[0].text === Qa) ? t.createNode("paragraph", void 0, []) : t.createNode("paragraph", void 0, a);
}, renderMarkdown: (e, t, n) => {
  if (!e) return "";
  const a = Array.isArray(e.content) ? e.content : [];
  if (a.length === 0) {
    var o, r;
    const i = Array.isArray(n == null || (o = n.previousNode) === null || o === void 0 ? void 0 : o.content) ? n.previousNode.content : [];
    return (n == null || (r = n.previousNode) === null || r === void 0 ? void 0 : r.type) === "paragraph" && i.length === 0 ? zn : "";
  }
  return t.renderChildren(a);
}, addCommands() {
  return { setParagraph: () => ({ commands: e }) => e.setNode(this.name) };
}, addKeyboardShortcuts() {
  return { "Mod-Alt-0": () => this.editor.commands.setParagraph() };
} }), yc = /(?:^|\s)(~~(?!\s+~~)((?:[^~]+))~~(?!\s+~~))$/, wc = /(?:^|\s)(~~(?!\s+~~)((?:[^~]+))~~(?!\s+~~))/g, kc = Ht.create({ name: "strike", addOptions() {
  return { HTMLAttributes: {} };
}, parseHTML() {
  return [{ tag: "s" }, { tag: "del" }, { tag: "strike" }, { style: "text-decoration", consuming: !1, getAttrs: (e) => e.includes("line-through") ? {} : !1 }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["s", Te(this.options.HTMLAttributes, e), 0];
}, markdownTokenName: "del", parseMarkdown: (e, t) => t.applyMark("strike", t.parseInline(e.tokens || [])), renderMarkdown: (e, t) => `~~${t.renderChildren(e)}~~`, addCommands() {
  return { setStrike: () => ({ commands: e }) => e.setMark(this.name), toggleStrike: () => ({ commands: e }) => e.toggleMark(this.name), unsetStrike: () => ({ commands: e }) => e.unsetMark(this.name) };
}, addKeyboardShortcuts() {
  return { "Mod-Shift-s": () => this.editor.commands.toggleStrike() };
}, addInputRules() {
  return [Qt({ find: yc, type: this.type })];
}, addPasteRules() {
  return [jt({ find: wc, type: this.type })];
} }), vc = xe.create({ name: "text", group: "inline", parseMarkdown: (e) => ({ type: "text", text: e.text || "" }), renderMarkdown: (e) => e.text || "" }), _c = Ht.create({ name: "underline", addOptions() {
  return { HTMLAttributes: {} };
}, parseHTML() {
  return [{ tag: "u" }, { style: "text-decoration", consuming: !1, getAttrs: (e) => e.includes("underline") ? {} : !1 }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["u", Te(this.options.HTMLAttributes, e), 0];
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
} }), Ec = Ye.create({ name: "starterKit", addExtensions() {
  const e = [];
  if (this.options.bold !== !1 && e.push(Ol.configure(this.options.bold)), this.options.blockquote !== !1 && e.push(Pl.configure(this.options.blockquote)), this.options.bulletList !== !1 && e.push(Ei.configure(this.options.bulletList)), this.options.code !== !1 && e.push(Gl.configure(this.options.code)), this.options.codeBlock !== !1 && e.push(Vl.configure(this.options.codeBlock)), this.options.document !== !1 && e.push(Jl.configure(this.options.document)), this.options.dropcursor !== !1 && e.push(ml.configure(this.options.dropcursor)), this.options.gapcursor !== !1 && e.push(fl.configure(this.options.gapcursor)), this.options.hardBreak !== !1 && e.push(Xl.configure(this.options.hardBreak)), this.options.heading !== !1 && e.push(Yl.configure(this.options.heading)), this.options.undoRedo !== !1 && e.push(Sl.configure(this.options.undoRedo)), this.options.horizontalRule !== !1 && e.push(Ql.configure(this.options.horizontalRule)), this.options.italic !== !1 && e.push(nu.configure(this.options.italic)), this.options.listItem !== !1 && e.push(jo.configure(this.options.listItem)), this.options.listKeymap !== !1) {
    var t;
    e.push(Si.configure((t = this.options) === null || t === void 0 ? void 0 : t.listKeymap));
  }
  if (this.options.link !== !1) {
    var n;
    e.push(Hu.configure((n = this.options) === null || n === void 0 ? void 0 : n.link));
  }
  if (this.options.orderedList !== !1 && e.push(Ti.configure(this.options.orderedList)), this.options.paragraph !== !1 && e.push(bc.configure(this.options.paragraph)), this.options.strike !== !1 && e.push(kc.configure(this.options.strike)), this.options.text !== !1 && e.push(vc.configure(this.options.text)), this.options.underline !== !1) {
    var a;
    e.push(_c.configure((a = this.options) === null || a === void 0 ? void 0 : a.underline));
  }
  if (this.options.trailingNode !== !1) {
    var o;
    e.push(Bl.configure((o = this.options) === null || o === void 0 ? void 0 : o.trailingNode));
  }
  return e;
} });
var Cc = Ec;
let go, Fo;
if (typeof WeakMap < "u") {
  let e = /* @__PURE__ */ new WeakMap();
  go = (t) => e.get(t), Fo = (t, n) => (e.set(t, n), n);
} else {
  const e = [];
  let n = 0;
  go = (a) => {
    for (let o = 0; o < e.length; o += 2) if (e[o] == a) return e[o + 1];
  }, Fo = (a, o) => (n == 10 && (n = 0), e[n++] = a, e[n++] = o);
}
var _e = class {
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
    return go(e) || Fo(e, Ac(e));
  }
};
function Ac(e) {
  if (e.type.spec.tableRole != "table") throw new RangeError("Not a table node: " + e.type.name);
  const t = xc(e), n = e.childCount, a = [];
  let o = 0, r = null;
  const i = [];
  for (let c = 0, d = t * n; c < d; c++) a[c] = 0;
  for (let c = 0, d = 0; c < n; c++) {
    const h = e.child(c);
    d++;
    for (let m = 0; ; m++) {
      for (; o < a.length && a[o] != 0; ) o++;
      if (m == h.childCount) break;
      const F = h.child(m), { colspan: g, rowspan: y, colwidth: b } = F.attrs;
      for (let x = 0; x < y; x++) {
        if (x + c >= n) {
          (r || (r = [])).push({ type: "overlong_rowspan", pos: d, n: y - x });
          break;
        }
        const v = o + x * t;
        for (let S = 0; S < g; S++) {
          a[v + S] == 0 ? a[v + S] = d : (r || (r = [])).push({ type: "collision", row: c, pos: d, n: g - S });
          const J = b && b[S];
          if (J) {
            const K = (v + S) % t * 2, A = i[K];
            A == null || A != J && i[K + 1] == 1 ? (i[K] = J, i[K + 1] = 1) : A == J && i[K + 1]++;
          }
        }
      }
      o += g, d += F.nodeSize;
    }
    const p = (c + 1) * t;
    let f = 0;
    for (; o < p; ) a[o++] == 0 && f++;
    f && (r || (r = [])).push({ type: "missing", row: c, n: f }), d++;
  }
  (t === 0 || n === 0) && (r || (r = [])).push({ type: "zero_sized" });
  const s = new _e(t, n, a, r);
  let l = !1;
  for (let c = 0; !l && c < i.length; c += 2) i[c] != null && i[c + 1] < n && (l = !0);
  return l && Dc(s, i, e), s;
}
function xc(e) {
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
function Dc(e, t, n) {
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
      d != null && (!l.colwidth || l.colwidth[c] != d) && ((s || (s = Bc(l)))[c] = d);
    }
    s && e.problems.unshift({ type: "colwidth mismatch", pos: r, colwidth: s });
  }
}
function Bc(e) {
  if (e.colwidth) return e.colwidth.slice();
  const t = [];
  for (let n = 0; n < e.colspan; n++) t.push(0);
  return t;
}
function tt(e) {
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
const zt = new pt("selectingCells");
function Zt(e) {
  for (let t = e.depth - 1; t > 0; t--) if (e.node(t).type.spec.tableRole == "row") return e.node(0).resolve(e.before(t + 1));
  return null;
}
function Sc(e) {
  for (let t = e.depth; t > 0; t--) {
    const n = e.node(t).type.spec.tableRole;
    if (n === "cell" || n === "header_cell") return e.node(t);
  }
  return null;
}
function Ct(e) {
  const t = e.selection.$head;
  for (let n = t.depth; n > 0; n--) if (t.node(n).type.spec.tableRole == "row") return !0;
  return !1;
}
function Wa(e) {
  const t = e.selection;
  if ("$anchorCell" in t && t.$anchorCell) return t.$anchorCell.pos > t.$headCell.pos ? t.$anchorCell : t.$headCell;
  if ("node" in t && t.node && t.node.type.spec.tableRole == "cell") return t.$anchor;
  const n = Zt(t.$head) || Mc(t.$head);
  if (n) return n;
  throw new RangeError(`No cell found around position ${t.head}`);
}
function Mc(e) {
  for (let t = e.nodeAfter, n = e.pos; t; t = t.firstChild, n++) {
    const a = t.type.spec.tableRole;
    if (a == "cell" || a == "header_cell") return e.doc.resolve(n);
  }
  for (let t = e.nodeBefore, n = e.pos; t; t = t.lastChild, n--) {
    const a = t.type.spec.tableRole;
    if (a == "cell" || a == "header_cell") return e.doc.resolve(n - t.nodeSize);
  }
}
function bo(e) {
  return e.parent.type.spec.tableRole == "row" && !!e.nodeAfter;
}
function Tc(e) {
  return e.node(0).resolve(e.pos + e.nodeAfter.nodeSize);
}
function Uo(e, t) {
  return e.depth == t.depth && e.pos >= t.start(-1) && e.pos <= t.end(-1);
}
function Pi(e, t, n) {
  const a = e.node(-1), o = _e.get(a), r = e.start(-1), i = o.nextCell(e.pos - r, t, n);
  return i == null ? null : e.node(0).resolve(r + i);
}
function $t(e, t, n = 1) {
  const a = { ...e, colspan: e.colspan - n };
  return a.colwidth && (a.colwidth = a.colwidth.slice(), a.colwidth.splice(t, n), a.colwidth.some((o) => o > 0) || (a.colwidth = null)), a;
}
function Hi(e, t, n = 1) {
  const a = { ...e, colspan: e.colspan + n };
  if (a.colwidth) {
    a.colwidth = a.colwidth.slice();
    for (let o = 0; o < n; o++) a.colwidth.splice(t, 0, 0);
  }
  return a;
}
function Lc(e, t, n) {
  const a = tt(t.type.schema).header_cell;
  for (let o = 0; o < e.height; o++) if (t.nodeAt(e.map[n + o * e.width]).type != a) return !1;
  return !0;
}
var ye = class Lt extends st {
  constructor(t, n = t) {
    const a = t.node(-1), o = _e.get(a), r = t.start(-1), i = o.rectBetween(t.pos - r, n.pos - r), s = t.node(0), l = o.cellsInRect(i).filter((d) => d != n.pos - r);
    l.unshift(n.pos - r);
    const c = l.map((d) => {
      const h = a.nodeAt(d);
      if (!h) throw new RangeError(`No cell with offset ${d} found`);
      const p = r + d + 1;
      return new Ks(s.resolve(p), s.resolve(p + h.content.size));
    });
    super(c[0].$from, c[0].$to, c), this.$anchorCell = t, this.$headCell = n;
  }
  map(t, n) {
    const a = t.resolve(n.map(this.$anchorCell.pos)), o = t.resolve(n.map(this.$headCell.pos));
    if (bo(a) && bo(o) && Uo(a, o)) {
      const r = this.$anchorCell.node(-1) != a.node(-1);
      return r && this.isRowSelection() ? Lt.rowSelection(a, o) : r && this.isColSelection() ? Lt.colSelection(a, o) : new Lt(a, o);
    }
    return ge.between(a, o);
  }
  content() {
    const t = this.$anchorCell.node(-1), n = _e.get(t), a = this.$anchorCell.start(-1), o = n.rectBetween(this.$anchorCell.pos - a, this.$headCell.pos - a), r = {}, i = [];
    for (let l = o.top; l < o.bottom; l++) {
      const c = [];
      for (let d = l * n.width + o.left, h = o.left; h < o.right; h++, d++) {
        const p = n.map[d];
        if (r[p]) continue;
        r[p] = !0;
        const f = n.findCell(p);
        let m = t.nodeAt(p);
        if (!m) throw new RangeError(`No cell with offset ${p} found`);
        const F = o.left - f.left, g = f.right - o.right;
        if (F > 0 || g > 0) {
          let y = m.attrs;
          if (F > 0 && (y = $t(y, 0, F)), g > 0 && (y = $t(y, y.colspan - g, g)), f.left < o.left) {
            if (m = m.type.createAndFill(y), !m) throw new RangeError(`Could not create cell with attrs ${JSON.stringify(y)}`);
          } else m = m.type.create(y, m.content);
        }
        if (f.top < o.top || f.bottom > o.bottom) {
          const y = { ...m.attrs, rowspan: Math.min(f.bottom, o.bottom) - Math.max(f.top, o.top) };
          f.top < o.top ? m = m.type.createAndFill(y) : m = m.type.create(y, m.content);
        }
        c.push(m);
      }
      i.push(t.child(l).copy(Xe.from(c)));
    }
    const s = this.isColSelection() && this.isRowSelection() ? t : i;
    return new Et(Xe.from(s), 1, 1);
  }
  replace(t, n = Et.empty) {
    const a = t.steps.length, o = this.ranges;
    for (let i = 0; i < o.length; i++) {
      const { $from: s, $to: l } = o[i], c = t.mapping.slice(a);
      t.replace(c.map(s.pos), c.map(l.pos), i ? Et.empty : n);
    }
    const r = st.findFrom(t.doc.resolve(t.mapping.slice(a).map(this.to)), -1);
    r && t.setSelection(r);
  }
  replaceWith(t, n) {
    this.replace(t, new Et(Xe.from(n), 0, 0));
  }
  forEachCell(t) {
    const n = this.$anchorCell.node(-1), a = _e.get(n), o = this.$anchorCell.start(-1), r = a.cellsInRect(a.rectBetween(this.$anchorCell.pos - o, this.$headCell.pos - o));
    for (let i = 0; i < r.length; i++) t(n.nodeAt(r[i]), o + r[i]);
  }
  isColSelection() {
    const t = this.$anchorCell.index(-1), n = this.$headCell.index(-1);
    if (Math.min(t, n) > 0) return !1;
    const a = t + this.$anchorCell.nodeAfter.attrs.rowspan, o = n + this.$headCell.nodeAfter.attrs.rowspan;
    return Math.max(a, o) == this.$headCell.node(-1).childCount;
  }
  static colSelection(t, n = t) {
    const a = t.node(-1), o = _e.get(a), r = t.start(-1), i = o.findCell(t.pos - r), s = o.findCell(n.pos - r), l = t.node(0);
    return i.top <= s.top ? (i.top > 0 && (t = l.resolve(r + o.map[i.left])), s.bottom < o.height && (n = l.resolve(r + o.map[o.width * (o.height - 1) + s.right - 1]))) : (s.top > 0 && (n = l.resolve(r + o.map[s.left])), i.bottom < o.height && (t = l.resolve(r + o.map[o.width * (o.height - 1) + i.right - 1]))), new Lt(t, n);
  }
  isRowSelection() {
    const t = this.$anchorCell.node(-1), n = _e.get(t), a = this.$anchorCell.start(-1), o = n.colCount(this.$anchorCell.pos - a), r = n.colCount(this.$headCell.pos - a);
    if (Math.min(o, r) > 0) return !1;
    const i = o + this.$anchorCell.nodeAfter.attrs.colspan, s = r + this.$headCell.nodeAfter.attrs.colspan;
    return Math.max(i, s) == n.width;
  }
  eq(t) {
    return t instanceof Lt && t.$anchorCell.pos == this.$anchorCell.pos && t.$headCell.pos == this.$headCell.pos;
  }
  static rowSelection(t, n = t) {
    const a = t.node(-1), o = _e.get(a), r = t.start(-1), i = o.findCell(t.pos - r), s = o.findCell(n.pos - r), l = t.node(0);
    return i.left <= s.left ? (i.left > 0 && (t = l.resolve(r + o.map[i.top * o.width])), s.right < o.width && (n = l.resolve(r + o.map[o.width * (s.top + 1) - 1]))) : (s.left > 0 && (n = l.resolve(r + o.map[s.top * o.width])), i.right < o.width && (t = l.resolve(r + o.map[o.width * (i.top + 1) - 1]))), new Lt(t, n);
  }
  toJSON() {
    return { type: "cell", anchor: this.$anchorCell.pos, head: this.$headCell.pos };
  }
  static fromJSON(t, n) {
    return new Lt(t.resolve(n.anchor), t.resolve(n.head));
  }
  static create(t, n, a = n) {
    return new Lt(t.resolve(n), t.resolve(a));
  }
  getBookmark() {
    return new Rc(this.$anchorCell.pos, this.$headCell.pos);
  }
};
ye.prototype.visible = !1;
st.jsonID("cell", ye);
var Rc = class Ii {
  constructor(t, n) {
    this.anchor = t, this.head = n;
  }
  map(t) {
    return new Ii(t.map(this.anchor), t.map(this.head));
  }
  resolve(t) {
    const n = t.resolve(this.anchor), a = t.resolve(this.head);
    return n.parent.type.spec.tableRole == "row" && a.parent.type.spec.tableRole == "row" && n.index() < n.parent.childCount && a.index() < a.parent.childCount && Uo(n, a) ? new ye(n, a) : st.near(a, 1);
  }
};
function Pc(e) {
  if (!(e.selection instanceof ye)) return null;
  const t = [];
  return e.selection.forEachCell((n, a) => {
    t.push(Pt.node(a, a + n.nodeSize, { class: "selectedCell" }));
  }), bt.create(e.doc, t);
}
function Hc({ $from: e, $to: t }) {
  if (e.pos == t.pos || e.pos < t.pos - 6) return !1;
  let n = e.pos, a = t.pos, o = e.depth;
  for (; o >= 0 && !(e.after(o + 1) < e.end(o)); o--, n++) ;
  for (let r = t.depth; r >= 0 && !(t.before(r + 1) > t.start(r)); r--, a--) ;
  return n == a && /row|table/.test(e.node(o).type.spec.tableRole);
}
function Ic({ $from: e, $to: t }) {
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
function Nc(e, t, n) {
  const a = (t || e).selection, o = (t || e).doc;
  let r, i;
  if (a instanceof pn && (i = a.node.type.spec.tableRole)) {
    if (i == "cell" || i == "header_cell") r = ye.create(o, a.from);
    else if (i == "row") {
      const s = o.resolve(a.from + 1);
      r = ye.rowSelection(s, s);
    } else if (!n) {
      const s = _e.get(a.node), l = a.from + 1, c = l + s.map[s.width * s.height - 1];
      r = ye.create(o, l + 1, c);
    }
  } else a instanceof ge && Hc(a) ? r = ge.create(o, a.from) : a instanceof ge && Ic(a) && (r = ge.create(o, a.$from.start(), a.$from.end()));
  return r && (t || (t = e.tr)).setSelection(r), t;
}
const zc = new pt("fix-tables");
function Ni(e, t, n, a) {
  const o = e.childCount, r = t.childCount;
  e: for (let i = 0, s = 0; i < r; i++) {
    const l = t.child(i);
    for (let c = s, d = Math.min(o, i + 3); c < d; c++) if (e.child(c) == l) {
      s = c + 1, n += l.nodeSize;
      continue e;
    }
    a(l, n), s < o && e.child(s).sameMarkup(l) ? Ni(e.child(s), l, n + 1, a) : l.nodesBetween(0, l.content.size, a, n + 1), n += l.nodeSize;
  }
}
function zi(e, t) {
  let n;
  const a = (o, r) => {
    o.type.spec.tableRole == "table" && (n = Oc(e, o, r, n));
  };
  return t ? t.doc != e.doc && Ni(t.doc, e.doc, 0, a) : e.doc.descendants(a), n;
}
function Oc(e, t, n, a) {
  const o = _e.get(t);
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
      a.setNodeMarkup(a.mapping.map(n + 1 + c.pos), null, $t(h, h.colspan - c.n, c.n));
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
      let f = "cell";
      d.firstChild && (f = d.firstChild.type.spec.tableRole);
      const m = [];
      for (let g = 0; g < p; g++) {
        const y = tt(e.schema)[f].createAndFill();
        y && m.push(y);
      }
      const F = (l == 0 || i == l - 1) && s == l ? c + 1 : h - 1;
      a.insert(a.mapping.map(F), m);
    }
    c = h;
  }
  return a.setMeta(zc, { fixTables: !0 });
}
function At(e) {
  const t = e.selection, n = Wa(e), a = n.node(-1), o = n.start(-1), r = _e.get(a);
  return { ...t instanceof ye ? r.rectBetween(t.$anchorCell.pos - o, t.$headCell.pos - o) : r.findCell(n.pos - o), tableStart: o, map: r, table: a };
}
function Oi(e, { map: t, tableStart: n, table: a }, o) {
  let r = o > 0 ? -1 : 0;
  Lc(t, a, o + r) && (r = o == 0 || o == t.width ? null : 0);
  for (let i = 0; i < t.height; i++) {
    const s = i * t.width + o;
    if (o > 0 && o < t.width && t.map[s - 1] == t.map[s]) {
      const l = t.map[s], c = a.nodeAt(l);
      e.setNodeMarkup(e.mapping.map(n + l), null, Hi(c.attrs, o - t.colCount(l))), i += c.attrs.rowspan - 1;
    } else {
      const l = r == null ? tt(a.type.schema).cell : a.nodeAt(t.map[s + r]).type, c = t.positionAt(i, o, a);
      e.insert(e.mapping.map(n + c), l.createAndFill());
    }
  }
  return e;
}
function Wc(e, t) {
  if (!Ct(e)) return !1;
  if (t) {
    const n = At(e);
    t(Oi(e.tr, n, n.left));
  }
  return !0;
}
function Wi(e, t) {
  if (!Ct(e)) return !1;
  if (t) {
    const n = At(e);
    t(Oi(e.tr, n, n.right));
  }
  return !0;
}
function qc(e, { map: t, table: n, tableStart: a }, o) {
  const r = e.mapping.maps.length;
  for (let i = 0; i < t.height; ) {
    const s = i * t.width + o, l = t.map[s], c = n.nodeAt(l), d = c.attrs;
    if (o > 0 && t.map[s - 1] == l || o < t.width - 1 && t.map[s + 1] == l) e.setNodeMarkup(e.mapping.slice(r).map(a + l), null, $t(d, o - t.colCount(l)));
    else {
      const h = e.mapping.slice(r).map(a + l);
      e.delete(h, h + c.nodeSize);
    }
    i += d.rowspan;
  }
}
function jc(e, t) {
  if (!Ct(e)) return !1;
  if (t) {
    const n = At(e), a = e.tr;
    if (n.left == 0 && n.right == n.map.width) return !1;
    for (let o = n.right - 1; qc(a, n, o), o != n.left; o--) {
      const r = n.tableStart ? a.doc.nodeAt(n.tableStart - 1) : a.doc;
      if (!r) throw new RangeError("No table found");
      n.table = r, n.map = _e.get(r);
    }
    t(a);
  }
  return !0;
}
function Gc(e, t, n) {
  var a;
  const o = tt(t.type.schema).header_cell;
  for (let r = 0; r < e.width; r++) if (((a = t.nodeAt(e.map[r + n * e.width])) === null || a === void 0 ? void 0 : a.type) != o) return !1;
  return !0;
}
function qi(e, { map: t, tableStart: n, table: a }, o) {
  let r = n;
  for (let c = 0; c < o; c++) r += a.child(c).nodeSize;
  const i = [];
  let s = o > 0 ? -1 : 0;
  Gc(t, a, o + s) && (s = o == 0 || o == t.height ? null : 0);
  for (let c = 0, d = t.width * o; c < t.width; c++, d++) if (o > 0 && o < t.height && t.map[d] == t.map[d - t.width]) {
    const h = t.map[d], p = a.nodeAt(h).attrs;
    e.setNodeMarkup(n + h, null, { ...p, rowspan: p.rowspan + 1 }), c += p.colspan - 1;
  } else {
    var l;
    const h = s == null ? tt(a.type.schema).cell : (l = a.nodeAt(t.map[d + s * t.width])) === null || l === void 0 ? void 0 : l.type, p = h == null ? void 0 : h.createAndFill();
    p && i.push(p);
  }
  return e.insert(r, tt(a.type.schema).row.create(null, i)), e;
}
function Uc(e, t) {
  if (!Ct(e)) return !1;
  if (t) {
    const n = At(e);
    t(qi(e.tr, n, n.top));
  }
  return !0;
}
function ji(e, t) {
  if (!Ct(e)) return !1;
  if (t) {
    const n = At(e);
    t(qi(e.tr, n, n.bottom));
  }
  return !0;
}
function Kc(e, { map: t, table: n, tableStart: a }, o) {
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
        const p = n.nodeAt(h), f = p.attrs, m = p.type.create({ ...f, rowspan: p.attrs.rowspan - 1 }, p.content), F = t.positionAt(o + 1, c, n);
        e.insert(e.mapping.slice(s).map(a + F), m), c += f.colspan - 1;
      }
    }
  }
}
function Vc(e, t) {
  if (!Ct(e)) return !1;
  if (t) {
    const n = At(e), a = e.tr;
    if (n.top == 0 && n.bottom == n.map.height) return !1;
    for (let o = n.bottom - 1; Kc(a, n, o), o != n.top; o--) {
      const r = n.tableStart ? a.doc.nodeAt(n.tableStart - 1) : a.doc;
      if (!r) throw new RangeError("No table found");
      n.table = r, n.map = _e.get(n.table);
    }
    t(a);
  }
  return !0;
}
function wr(e) {
  const t = e.content;
  return t.childCount == 1 && t.child(0).isTextblock && t.child(0).childCount == 0;
}
function Jc({ width: e, height: t, map: n }, a) {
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
function Ma(e, t) {
  const n = e.selection;
  if (!(n instanceof ye) || n.$anchorCell.pos == n.$headCell.pos) return !1;
  const a = At(e), { map: o } = a;
  if (Jc(o, a)) return !1;
  if (t) {
    const r = e.tr, i = {};
    let s = Xe.empty, l, c;
    for (let d = a.top; d < a.bottom; d++) for (let h = a.left; h < a.right; h++) {
      const p = o.map[d * o.width + h], f = a.table.nodeAt(p);
      if (!(i[p] || !f))
        if (i[p] = !0, l == null)
          l = p, c = f;
        else {
          wr(f) || (s = s.append(f.content));
          const m = r.mapping.map(p + a.tableStart);
          r.delete(m, m + f.nodeSize);
        }
    }
    if (l == null || c == null) return !0;
    if (r.setNodeMarkup(l + a.tableStart, null, { ...Hi(c.attrs, c.attrs.colspan, a.right - a.left - c.attrs.colspan), rowspan: a.bottom - a.top }), s.size > 0) {
      const d = l + 1 + c.content.size, h = wr(c) ? l + 1 : d;
      r.replaceWith(h + a.tableStart, d + a.tableStart, s);
    }
    r.setSelection(new ye(r.doc.resolve(l + a.tableStart))), t(r);
  }
  return !0;
}
function kr(e, t) {
  const n = tt(e.schema);
  return Xc(({ node: a }) => n[a.type.spec.tableRole])(e, t);
}
function Xc(e) {
  return (t, n) => {
    const a = t.selection;
    let o, r;
    if (a instanceof ye) {
      if (a.$anchorCell.pos != a.$headCell.pos) return !1;
      o = a.$anchorCell.nodeAfter, r = a.$anchorCell.pos;
    } else {
      var i;
      if (o = Sc(a.$from), !o) return !1;
      r = (i = Zt(a.$from)) === null || i === void 0 ? void 0 : i.pos;
    }
    if (o == null || r == null || o.attrs.colspan == 1 && o.attrs.rowspan == 1) return !1;
    if (n) {
      let s = o.attrs;
      const l = [], c = s.colwidth;
      s.rowspan > 1 && (s = { ...s, rowspan: 1 }), s.colspan > 1 && (s = { ...s, colspan: 1 });
      const d = At(t), h = t.tr;
      for (let f = 0; f < d.right - d.left; f++) l.push(c ? { ...s, colwidth: c && c[f] ? [c[f]] : null } : s);
      let p;
      for (let f = d.top; f < d.bottom; f++) {
        let m = d.map.positionAt(f, d.left, d.table);
        f == d.top && (m += o.nodeSize);
        for (let F = d.left, g = 0; F < d.right; F++, g++)
          F == d.left && f == d.top || h.insert(p = h.mapping.map(m + d.tableStart, 1), e({ node: o, row: f, col: F }).createAndFill(l[g]));
      }
      h.setNodeMarkup(r, e({ node: o, row: d.top, col: d.left }), l[0]), a instanceof ye && h.setSelection(new ye(h.doc.resolve(a.$anchorCell.pos), p ? h.doc.resolve(p) : void 0)), n(h);
    }
    return !0;
  };
}
function Yc(e, t) {
  return function(n, a) {
    if (!Ct(n)) return !1;
    const o = Wa(n);
    if (o.nodeAfter.attrs[e] === t) return !1;
    if (a) {
      const r = n.tr;
      n.selection instanceof ye ? n.selection.forEachCell((i, s) => {
        i.attrs[e] !== t && r.setNodeMarkup(s, null, { ...i.attrs, [e]: t });
      }) : r.setNodeMarkup(o.pos, null, { ...o.nodeAfter.attrs, [e]: t }), a(r);
    }
    return !0;
  };
}
function Qc(e) {
  return function(t, n) {
    if (!Ct(t)) return !1;
    if (n) {
      const a = tt(t.schema), o = At(t), r = t.tr, i = o.map.cellsInRect(e == "column" ? { left: o.left, top: 0, right: o.right, bottom: o.map.height } : e == "row" ? { left: 0, top: o.top, right: o.map.width, bottom: o.bottom } : o), s = i.map((l) => o.table.nodeAt(l));
      for (let l = 0; l < i.length; l++) s[l].type == a.header_cell && r.setNodeMarkup(o.tableStart + i[l], a.cell, s[l].attrs);
      if (r.steps.length === 0) for (let l = 0; l < i.length; l++) r.setNodeMarkup(o.tableStart + i[l], a.header_cell, s[l].attrs);
      n(r);
    }
    return !0;
  };
}
function vr(e, t, n) {
  const a = t.map.cellsInRect({ left: 0, top: 0, right: e == "row" ? t.map.width : 1, bottom: e == "column" ? t.map.height : 1 });
  for (let o = 0; o < a.length; o++) {
    const r = t.table.nodeAt(a[o]);
    if (r && r.type !== n.header_cell) return !1;
  }
  return !0;
}
function Bn(e, t) {
  return t = t || { useDeprecatedLogic: !1 }, t.useDeprecatedLogic ? Qc(e) : function(n, a) {
    if (!Ct(n)) return !1;
    if (a) {
      const o = tt(n.schema), r = At(n), i = n.tr, s = vr("row", r, o), l = vr("column", r, o), c = (e === "column" ? s : e === "row" && l) ? 1 : 0, d = e == "column" ? { left: 0, top: c, right: 1, bottom: r.map.height } : e == "row" ? { left: c, top: 0, right: r.map.width, bottom: 1 } : r, h = e == "column" ? l ? o.cell : o.header_cell : e == "row" ? s ? o.cell : o.header_cell : o.cell;
      r.map.cellsInRect(d).forEach((p) => {
        const f = p + r.tableStart, m = i.doc.nodeAt(f);
        m && i.setNodeMarkup(f, h, m.attrs);
      }), a(i);
    }
    return !0;
  };
}
Bn("row", { useDeprecatedLogic: !0 });
Bn("column", { useDeprecatedLogic: !0 });
const Zc = Bn("cell", { useDeprecatedLogic: !0 });
function $c(e, t) {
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
function _r(e) {
  return function(t, n) {
    if (!Ct(t)) return !1;
    const a = $c(Wa(t), e);
    if (a == null) return !1;
    if (n) {
      const o = t.doc.resolve(a);
      n(t.tr.setSelection(ge.between(o, Tc(o))).scrollIntoView());
    }
    return !0;
  };
}
function ed(e, t) {
  const n = e.selection.$anchor;
  for (let a = n.depth; a > 0; a--) if (n.node(a).type.spec.tableRole == "table")
    return t && t(e.tr.delete(n.before(a), n.after(a)).scrollIntoView()), !0;
  return !1;
}
function On(e, t) {
  const n = e.selection;
  if (!(n instanceof ye)) return !1;
  if (t) {
    const a = e.tr, o = tt(e.schema).cell.createAndFill().content;
    n.forEachCell((r, i) => {
      r.content.eq(o) || a.replace(a.mapping.map(i + 1), a.mapping.map(i + r.nodeSize - 1), new Et(o, 0, 0));
    }), a.docChanged && t(a);
  }
  return !0;
}
function td(e) {
  if (e.size === 0) return null;
  let { content: t, openStart: n, openEnd: a } = e;
  for (; t.childCount == 1 && (n > 0 && a > 0 || t.child(0).type.spec.tableRole == "table"); )
    n--, a--, t = t.child(0).content;
  const o = t.child(0), r = o.type.spec.tableRole, i = o.type.schema, s = [];
  if (r == "row") for (let l = 0; l < t.childCount; l++) {
    let c = t.child(l).content;
    const d = l ? 0 : Math.max(0, n - 1), h = l < t.childCount - 1 ? 0 : Math.max(0, a - 1);
    (d || h) && (c = yo(tt(i).row, new Et(c, d, h)).content), s.push(c);
  }
  else if (r == "cell" || r == "header_cell") s.push(n || a ? yo(tt(i).row, new Et(t, n, a)).content : t);
  else return null;
  return nd(i, s);
}
function nd(e, t) {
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
    if (o >= t.length && t.push(Xe.empty), n[o] < a) {
      const r = tt(e).cell.createAndFill(), i = [];
      for (let s = n[o]; s < a; s++) i.push(r);
      t[o] = t[o].append(Xe.from(i));
    }
  return { height: t.length, width: a, rows: t };
}
function yo(e, t) {
  const n = e.createAndFill();
  return new So(n).replace(0, n.content.size, t).doc;
}
function ad({ width: e, height: t, rows: n }, a, o) {
  if (e != a) {
    const r = [], i = [];
    for (let s = 0; s < n.length; s++) {
      const l = n[s], c = [];
      for (let d = r[s] || 0, h = 0; d < a; h++) {
        let p = l.child(h % l.childCount);
        d + p.attrs.colspan > a && (p = p.type.createChecked($t(p.attrs, p.attrs.colspan, d + p.attrs.colspan - a), p.content)), c.push(p), d += p.attrs.colspan;
        for (let f = 1; f < p.attrs.rowspan; f++) r[s + f] = (r[s + f] || 0) + p.attrs.colspan;
      }
      i.push(Xe.from(c));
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
      r.push(Xe.from(l));
    }
    n = r, t = o;
  }
  return { width: e, height: t, rows: n };
}
function od(e, t, n, a, o, r, i) {
  const s = e.doc.type.schema, l = tt(s);
  let c, d;
  if (o > t.width) for (let h = 0, p = 0; h < t.height; h++) {
    const f = n.child(h);
    p += f.nodeSize;
    const m = [];
    let F;
    f.lastChild == null || f.lastChild.type == l.cell ? F = c || (c = l.cell.createAndFill()) : F = d || (d = l.header_cell.createAndFill());
    for (let g = t.width; g < o; g++) m.push(F);
    e.insert(e.mapping.slice(i).map(p - 1 + a), m);
  }
  if (r > t.height) {
    const h = [];
    for (let m = 0, F = (t.height - 1) * t.width; m < Math.max(t.width, o); m++) {
      const g = m >= t.width ? !1 : n.nodeAt(t.map[F + m]).type == l.header_cell;
      h.push(g ? d || (d = l.header_cell.createAndFill()) : c || (c = l.cell.createAndFill()));
    }
    const p = l.row.create(null, Xe.from(h)), f = [];
    for (let m = t.height; m < r; m++) f.push(p);
    e.insert(e.mapping.slice(i).map(a + n.nodeSize - 2), f);
  }
  return !!(c || d);
}
function Er(e, t, n, a, o, r, i, s) {
  if (i == 0 || i == t.height) return !1;
  let l = !1;
  for (let c = o; c < r; c++) {
    const d = i * t.width + c, h = t.map[d];
    if (t.map[d - t.width] == h) {
      l = !0;
      const p = n.nodeAt(h), { top: f, left: m } = t.findCell(h);
      e.setNodeMarkup(e.mapping.slice(s).map(h + a), null, { ...p.attrs, rowspan: i - f }), e.insert(e.mapping.slice(s).map(t.positionAt(i, m, n)), p.type.createAndFill({ ...p.attrs, rowspan: f + p.attrs.rowspan - i })), c += p.attrs.colspan - 1;
    }
  }
  return l;
}
function Cr(e, t, n, a, o, r, i, s) {
  if (i == 0 || i == t.width) return !1;
  let l = !1;
  for (let c = o; c < r; c++) {
    const d = c * t.width + i, h = t.map[d];
    if (t.map[d - 1] == h) {
      l = !0;
      const p = n.nodeAt(h), f = t.colCount(h), m = e.mapping.slice(s).map(h + a);
      e.setNodeMarkup(m, null, $t(p.attrs, i - f, p.attrs.colspan - (i - f))), e.insert(m + p.nodeSize, p.type.createAndFill($t(p.attrs, 0, i - f))), c += p.attrs.rowspan - 1;
    }
  }
  return l;
}
function Ar(e, t, n, a, o) {
  let r = n ? e.doc.nodeAt(n - 1) : e.doc;
  if (!r) throw new Error("No table found");
  let i = _e.get(r);
  const { top: s, left: l } = a, c = l + o.width, d = s + o.height, h = e.tr;
  let p = 0;
  function f() {
    if (r = n ? h.doc.nodeAt(n - 1) : h.doc, !r) throw new Error("No table found");
    i = _e.get(r), p = h.mapping.maps.length;
  }
  od(h, i, r, n, c, d, p) && f(), Er(h, i, r, n, l, c, s, p) && f(), Er(h, i, r, n, l, c, d, p) && f(), Cr(h, i, r, n, s, d, l, p) && f(), Cr(h, i, r, n, s, d, c, p) && f();
  for (let m = s; m < d; m++) {
    const F = i.positionAt(m, l, r), g = i.positionAt(m, c, r);
    h.replace(h.mapping.slice(p).map(F + n), h.mapping.slice(p).map(g + n), new Et(o.rows[m - s], 0, 0));
  }
  f(), h.setSelection(new ye(h.doc.resolve(n + i.positionAt(s, l, r)), h.doc.resolve(n + i.positionAt(d - 1, c - 1, r)))), t(h);
}
const rd = Kr({ ArrowLeft: Wn("horiz", -1), ArrowRight: Wn("horiz", 1), ArrowUp: Wn("vert", -1), ArrowDown: Wn("vert", 1), "Shift-ArrowLeft": qn("horiz", -1), "Shift-ArrowRight": qn("horiz", 1), "Shift-ArrowUp": qn("vert", -1), "Shift-ArrowDown": qn("vert", 1), Backspace: On, "Mod-Backspace": On, Delete: On, "Mod-Delete": On });
function Xn(e, t, n) {
  return n.eq(e.selection) ? !1 : (t && t(e.tr.setSelection(n).scrollIntoView()), !0);
}
function Wn(e, t) {
  return (n, a, o) => {
    if (!o) return !1;
    const r = n.selection;
    if (r instanceof ye) return Xn(n, a, st.near(r.$headCell, t));
    if (e != "horiz" && !r.empty) return !1;
    const i = Gi(o, e, t);
    if (i == null) return !1;
    if (e == "horiz") return Xn(n, a, st.near(n.doc.resolve(r.head + t), t));
    {
      const s = n.doc.resolve(i), l = Pi(s, e, t);
      let c;
      return l ? c = st.near(l, 1) : t < 0 ? c = st.near(n.doc.resolve(s.before(-1)), -1) : c = st.near(n.doc.resolve(s.after(-1)), 1), Xn(n, a, c);
    }
  };
}
function qn(e, t) {
  return (n, a, o) => {
    if (!o) return !1;
    const r = n.selection;
    let i;
    if (r instanceof ye) i = r;
    else {
      const l = Gi(o, e, t);
      if (l == null) return !1;
      i = new ye(n.doc.resolve(l));
    }
    const s = Pi(i.$headCell, e, t);
    return s ? Xn(n, a, new ye(i.$anchorCell, s)) : !1;
  };
}
function id(e, t) {
  const n = e.state.doc, a = Zt(n.resolve(t));
  return a ? (e.dispatch(e.state.tr.setSelection(new ye(a))), !0) : !1;
}
function sd(e, t, n) {
  if (!Ct(e.state)) return !1;
  let a = td(n);
  const o = e.state.selection;
  if (o instanceof ye) {
    a || (a = { width: 1, height: 1, rows: [Xe.from(yo(tt(e.state.schema).cell, n))] });
    const r = o.$anchorCell.node(-1), i = o.$anchorCell.start(-1), s = _e.get(r).rectBetween(o.$anchorCell.pos - i, o.$headCell.pos - i);
    return a = ad(a, s.right - s.left, s.bottom - s.top), Ar(e.state, e.dispatch, i, s, a), !0;
  } else if (a) {
    const r = Wa(e.state), i = r.start(-1);
    return Ar(e.state, e.dispatch, i, _e.get(r.node(-1)).findCell(r.pos - i), a), !0;
  } else return !1;
}
function ld(e, t) {
  var n;
  if (t.button != 0 || t.ctrlKey || t.metaKey) return;
  const a = xr(e, t.target);
  let o;
  if (t.shiftKey && e.state.selection instanceof ye)
    r(e.state.selection.$anchorCell, t), t.preventDefault();
  else if (t.shiftKey && a && (o = Zt(e.state.selection.$anchor)) != null && ((n = Za(e, t)) === null || n === void 0 ? void 0 : n.pos) != o.pos)
    r(o, t), t.preventDefault();
  else if (!a) return;
  function r(l, c) {
    let d = Za(e, c);
    const h = zt.getState(e.state) == null;
    if (!d || !Uo(l, d)) if (h) d = l;
    else return;
    const p = new ye(l, d);
    if (h || !e.state.selection.eq(p)) {
      const f = e.state.tr.setSelection(p);
      h && f.setMeta(zt, l.pos), e.dispatch(f);
    }
  }
  function i() {
    e.root.removeEventListener("mouseup", i), e.root.removeEventListener("dragstart", i), e.root.removeEventListener("mousemove", s), zt.getState(e.state) != null && e.dispatch(e.state.tr.setMeta(zt, -1));
  }
  function s(l) {
    const c = l, d = zt.getState(e.state);
    let h;
    if (d != null) h = e.state.doc.resolve(d);
    else if (xr(e, c.target) != a && (h = Za(e, t), !h))
      return i();
    h && r(h, c);
  }
  e.root.addEventListener("mouseup", i), e.root.addEventListener("dragstart", i), e.root.addEventListener("mousemove", s);
}
function Gi(e, t, n) {
  if (!(e.state.selection instanceof ge)) return null;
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
function xr(e, t) {
  for (; t && t != e.dom; t = t.parentNode) if (t.nodeName == "TD" || t.nodeName == "TH") return t;
  return null;
}
function Za(e, t) {
  const n = e.posAtCoords({ left: t.clientX, top: t.clientY });
  if (!n) return null;
  let { inside: a, pos: o } = n;
  return a >= 0 && Zt(e.state.doc.resolve(a)) || Zt(e.state.doc.resolve(o));
}
var ud = class {
  constructor(t, n) {
    this.node = t, this.defaultCellMinWidth = n, this.dom = document.createElement("div"), this.dom.className = "tableWrapper", this.table = this.dom.appendChild(document.createElement("table")), this.table.style.setProperty("--default-cell-min-width", `${n}px`), this.colgroup = this.table.appendChild(document.createElement("colgroup")), wo(t, this.colgroup, this.table, n), this.contentDOM = this.table.appendChild(document.createElement("tbody"));
  }
  update(t) {
    return t.type != this.node.type ? !1 : (this.node = t, wo(t, this.colgroup, this.table, this.defaultCellMinWidth), !0);
  }
  ignoreMutation(t) {
    return t.type == "attributes" && (t.target == this.table || this.colgroup.contains(t.target));
  }
};
function wo(e, t, n, a, o, r) {
  let i = 0, s = !0, l = t.firstChild;
  const c = e.firstChild;
  if (c) {
    for (let h = 0, p = 0; h < c.childCount; h++) {
      const { colspan: f, colwidth: m } = c.child(h).attrs;
      for (let F = 0; F < f; F++, p++) {
        const g = o == p ? r : m && m[F], y = g ? g + "px" : "";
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
const lt = new pt("tableColumnResizing");
function cd({ handleWidth: e = 5, cellMinWidth: t = 25, defaultCellMinWidth: n = 100, View: a = ud, lastColumnResizable: o = !0 } = {}) {
  const r = new je({ key: lt, state: { init(i, s) {
    var l;
    const c = (l = r.spec) === null || l === void 0 || (l = l.props) === null || l === void 0 ? void 0 : l.nodeViews, d = tt(s.schema).table.name;
    return a && c && (c[d] = (h, p) => new a(h, n, p)), new dd(-1, !1);
  }, apply(i, s) {
    return s.apply(i);
  } }, props: { attributes: (i) => {
    const s = lt.getState(i);
    return s && s.activeHandle > -1 ? { class: "resize-cursor" } : {};
  }, handleDOMEvents: { mousemove: (i, s) => {
    hd(i, s, e, o);
  }, mouseleave: (i) => {
    pd(i);
  }, mousedown: (i, s) => {
    md(i, s, t, n);
  } }, decorations: (i) => {
    const s = lt.getState(i);
    if (s && s.activeHandle > -1) return yd(i, s.activeHandle);
  }, nodeViews: {} } });
  return r;
}
var dd = class Yn {
  constructor(t, n) {
    this.activeHandle = t, this.dragging = n;
  }
  apply(t) {
    const n = this, a = t.getMeta(lt);
    if (a && a.setHandle != null) return new Yn(a.setHandle, !1);
    if (a && a.setDragging !== void 0) return new Yn(n.activeHandle, a.setDragging);
    if (n.activeHandle > -1 && t.docChanged) {
      let o = t.mapping.map(n.activeHandle, -1);
      return bo(t.doc.resolve(o)) || (o = -1), new Yn(o, n.dragging);
    }
    return n;
  }
};
function hd(e, t, n, a) {
  if (!e.editable) return;
  const o = lt.getState(e.state);
  if (o && !o.dragging) {
    const r = gd(t.target);
    let i = -1;
    if (r) {
      const { left: s, right: l } = r.getBoundingClientRect();
      t.clientX - s <= n ? i = Dr(e, t, "left", n) : l - t.clientX <= n && (i = Dr(e, t, "right", n));
    }
    if (i != o.activeHandle) {
      if (!a && i !== -1) {
        const s = e.state.doc.resolve(i), l = s.node(-1), c = _e.get(l), d = s.start(-1);
        if (c.colCount(s.pos - d) + s.nodeAfter.attrs.colspan - 1 == c.width - 1) return;
      }
      Ui(e, i);
    }
  }
}
function pd(e) {
  if (!e.editable) return;
  const t = lt.getState(e.state);
  t && t.activeHandle > -1 && !t.dragging && Ui(e, -1);
}
function md(e, t, n, a) {
  var o;
  if (!e.editable) return !1;
  const r = (o = e.dom.ownerDocument.defaultView) !== null && o !== void 0 ? o : window, i = lt.getState(e.state);
  if (!i || i.activeHandle == -1 || i.dragging) return !1;
  const s = e.state.doc.nodeAt(i.activeHandle), l = fd(e, i.activeHandle, s.attrs);
  e.dispatch(e.state.tr.setMeta(lt, { setDragging: { startX: t.clientX, startWidth: l } }));
  function c(h) {
    r.removeEventListener("mouseup", c), r.removeEventListener("mousemove", d);
    const p = lt.getState(e.state);
    p != null && p.dragging && (Fd(e, p.activeHandle, Br(p.dragging, h, n)), e.dispatch(e.state.tr.setMeta(lt, { setDragging: null })));
  }
  function d(h) {
    if (!h.which) return c(h);
    const p = lt.getState(e.state);
    if (p && p.dragging) {
      const f = Br(p.dragging, h, n);
      Sr(e, p.activeHandle, f, a);
    }
  }
  return Sr(e, i.activeHandle, l, a), r.addEventListener("mouseup", c), r.addEventListener("mousemove", d), t.preventDefault(), !0;
}
function fd(e, t, { colspan: n, colwidth: a }) {
  const o = a && a[a.length - 1];
  if (o) return o;
  const r = e.domAtPos(t);
  let i = r.node.childNodes[r.offset].offsetWidth, s = n;
  if (a)
    for (let l = 0; l < n; l++) a[l] && (i -= a[l], s--);
  return i / s;
}
function gd(e) {
  for (; e && e.nodeName != "TD" && e.nodeName != "TH"; ) e = e.classList && e.classList.contains("ProseMirror") ? null : e.parentNode;
  return e;
}
function Dr(e, t, n, a) {
  const o = n == "right" ? -a : a, r = e.posAtCoords({ left: t.clientX + o, top: t.clientY });
  if (!r) return -1;
  const { pos: i } = r, s = Zt(e.state.doc.resolve(i));
  if (!s) return -1;
  if (n == "right") return s.pos;
  const l = _e.get(s.node(-1)), c = s.start(-1), d = l.map.indexOf(s.pos - c);
  return d % l.width == 0 ? -1 : c + l.map[d - 1];
}
function Br(e, t, n) {
  const a = t.clientX - e.startX;
  return Math.max(n, e.startWidth + a);
}
function Ui(e, t) {
  e.dispatch(e.state.tr.setMeta(lt, { setHandle: t }));
}
function Fd(e, t, n) {
  const a = e.state.doc.resolve(t), o = a.node(-1), r = _e.get(o), i = a.start(-1), s = r.colCount(a.pos - i) + a.nodeAfter.attrs.colspan - 1, l = e.state.tr;
  for (let c = 0; c < r.height; c++) {
    const d = c * r.width + s;
    if (c && r.map[d] == r.map[d - r.width]) continue;
    const h = r.map[d], p = o.nodeAt(h).attrs, f = p.colspan == 1 ? 0 : s - r.colCount(h);
    if (p.colwidth && p.colwidth[f] == n) continue;
    const m = p.colwidth ? p.colwidth.slice() : bd(p.colspan);
    m[f] = n, l.setNodeMarkup(i + h, null, { ...p, colwidth: m });
  }
  l.docChanged && e.dispatch(l);
}
function Sr(e, t, n, a) {
  const o = e.state.doc.resolve(t), r = o.node(-1), i = o.start(-1), s = _e.get(r).colCount(o.pos - i) + o.nodeAfter.attrs.colspan - 1;
  let l = e.domAtPos(o.start(-1)).node;
  for (; l && l.nodeName != "TABLE"; ) l = l.parentNode;
  l && wo(r, l.firstChild, l, a, s, n);
}
function bd(e) {
  return Array(e).fill(0);
}
function yd(e, t) {
  const n = [], a = e.doc.resolve(t), o = a.node(-1);
  if (!o) return bt.empty;
  const r = _e.get(o), i = a.start(-1), s = r.colCount(a.pos - i) + a.nodeAfter.attrs.colspan - 1;
  for (let c = 0; c < r.height; c++) {
    const d = s + c * r.width;
    if ((s == r.width - 1 || r.map[d] != r.map[d + 1]) && (c == 0 || r.map[d] != r.map[d - r.width])) {
      var l;
      const h = r.map[d], p = i + h + o.nodeAt(h).nodeSize - 1, f = document.createElement("div");
      f.className = "column-resize-handle", !((l = lt.getState(e)) === null || l === void 0) && l.dragging && n.push(Pt.node(i + h, i + h + o.nodeAt(h).nodeSize, { class: "column-resize-dragging" })), n.push(Pt.widget(p, f));
    }
  }
  return bt.create(e.doc, n);
}
function wd({ allowTableNodeSelection: e = !1 } = {}) {
  return new je({ key: zt, state: { init() {
    return null;
  }, apply(t, n) {
    const a = t.getMeta(zt);
    if (a != null) return a == -1 ? null : a;
    if (n == null || !t.docChanged) return n;
    const { deleted: o, pos: r } = t.mapping.mapResult(n);
    return o ? null : r;
  } }, props: { decorations: Pc, handleDOMEvents: { mousedown: ld }, createSelectionBetween(t) {
    return zt.getState(t.state) != null ? t.state.selection : null;
  }, handleTripleClick: id, handleKeyDown: rd, handlePaste: sd }, appendTransaction(t, n, a) {
    return Nc(a, zi(a, n), e);
  } });
}
function Sn(e) {
  return e === "left" || e === "right" || e === "center" ? e : null;
}
function kd(e) {
  const t = (e.style.textAlign || "").trim().toLowerCase(), n = (e.getAttribute("align") || "").trim().toLowerCase();
  return Sn(t || n);
}
function vd(e) {
  return Sn(e == null ? void 0 : e.align);
}
function Ki() {
  return { default: null, parseHTML: (e) => kd(e), renderHTML: (e) => {
    const t = Sn(e.align);
    return Vs(t) ? { style: `text-align: ${t}` } : {};
  } };
}
function _d(e) {
  var t;
  const n = e.parentElement, a = e.closest("table");
  if (!n || !a) return null;
  const o = Array.from(n.children).indexOf(e), r = (t = a.querySelectorAll("colgroup > col")[o]) === null || t === void 0 ? void 0 : t.getAttribute("width");
  return r ? [parseInt(r, 10)] : null;
}
function Vi(e) {
  const t = e.getAttribute("colwidth");
  return t ? t.split(",").map((n) => parseInt(n, 10)) : _d(e);
}
const Ed = /[ \t\r\n\f]+/g;
function Ji(e) {
  var t;
  return e.children.length > 0 ? !1 : ((t = e.textContent) !== null && t !== void 0 ? t : "").replace(Ed, "") === "";
}
function Xi(e) {
  const t = e.createAndFill();
  if (!t) throw new Error(`[tiptap error]: "${e.name}" has no default content to backfill.`);
  return t.content;
}
function Ta(e, t, n) {
  if (!(n in t)) return;
  const a = t[n];
  (a === 1 || a === "1" || a === null || a === void 0) && delete e[n];
}
const Yi = xe.create({ name: "tableCell", addOptions() {
  return { HTMLAttributes: {} };
}, content: "block+", addAttributes() {
  return { colspan: { default: 1 }, rowspan: { default: 1 }, colwidth: { default: null, parseHTML: Vi }, align: Ki() };
}, tableRole: "cell", isolating: !0, parseHTML() {
  return [{ tag: "td", getAttrs: (e) => Ji(e) ? {} : !1, getContent: (e, t) => Xi(t.nodes[this.name]) }, { tag: "td" }];
}, renderHTML({ HTMLAttributes: e }) {
  const t = Te(this.options.HTMLAttributes, e);
  return Ta(t, e, "colspan"), Ta(t, e, "rowspan"), ["td", t, 0];
} }), Qi = xe.create({ name: "tableHeader", addOptions() {
  return { HTMLAttributes: {} };
}, content: "block+", addAttributes() {
  return { colspan: { default: 1 }, rowspan: { default: 1 }, colwidth: { default: null, parseHTML: Vi }, align: Ki() };
}, tableRole: "header_cell", isolating: !0, parseHTML() {
  return [{ tag: "th", getAttrs: (e) => Ji(e) ? {} : !1, getContent: (e, t) => Xi(t.nodes[this.name]) }, { tag: "th" }];
}, renderHTML({ HTMLAttributes: e }) {
  const t = Te(this.options.HTMLAttributes, e);
  return Ta(t, e, "colspan"), Ta(t, e, "rowspan"), ["th", t, 0];
} }), Cd = xe.create({ name: "tableRow", addOptions() {
  return { HTMLAttributes: {} };
}, content: "(tableCell | tableHeader)*", tableRole: "row", parseHTML() {
  return [{ tag: "tr" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["tr", Te(this.options.HTMLAttributes, e), 0];
} });
function ko(e, t) {
  return t ? ["width", `${Math.max(t, e)}px`] : ["min-width", `${e}px`];
}
function Mr(e, t, n, a, o, r) {
  let i = 0, s = !0, l = t.firstChild;
  const c = e.firstChild;
  if (c !== null) for (let p = 0, f = 0; p < c.childCount; p += 1) {
    const { colspan: m, colwidth: F } = c.child(p).attrs;
    for (let g = 0; g < m; g += 1, f += 1) {
      const y = o === f ? r : F && F[g], b = y ? `${y}px` : "";
      if (i += y || a, y || (s = !1), l) {
        if (l.style.width !== b) {
          const [x, v] = ko(a, y);
          l.style.setProperty(x, v);
        }
        l = l.nextSibling;
      } else {
        const x = document.createElement("col"), [v, S] = ko(a, y);
        x.style.setProperty(v, S), t.appendChild(x);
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
var Zi = class {
  constructor(e, t, n, a = {}) {
    this.node = e, this.cellMinWidth = t, this.dom = document.createElement("div"), this.dom.className = "tableWrapper", this.table = this.dom.appendChild(document.createElement("table"));
    for (const [o, r] of Object.entries(a)) r != null && (o === "style" ? this.table.style.cssText = String(r) : this.table.setAttribute(o, String(r)));
    e.attrs.style && (this.table.style.cssText = e.attrs.style), this.colgroup = this.table.appendChild(document.createElement("colgroup")), Mr(e, this.colgroup, this.table, t), this.contentDOM = this.table.appendChild(document.createElement("tbody"));
  }
  update(e) {
    return e.sameMarkup(this.node) ? (this.node = e, Mr(e, this.colgroup, this.table, this.cellMinWidth), !0) : !1;
  }
  ignoreMutation(e) {
    const t = e.target, n = this.dom.contains(t), a = this.contentDOM.contains(t);
    return !!(n && !a && (e.type === "attributes" || e.type === "childList" || e.type === "characterData"));
  }
};
function Ad(e, t, n, a) {
  let o = 0, r = !0;
  const i = [], s = e.firstChild;
  if (!s) return {};
  for (let d = 0, h = 0; d < s.childCount; d += 1) {
    const { colspan: p, colwidth: f } = s.child(d).attrs;
    for (let m = 0; m < p; m += 1, h += 1) {
      const F = n === h ? a : f && f[m];
      o += F || t, F || (r = !1);
      const [g, y] = ko(t, F);
      i.push(["col", { style: `${g}: ${y}` }]);
    }
  }
  const l = r ? `${o}px` : "", c = r ? "" : `${o}px`;
  return { colgroup: ["colgroup", {}, ...i], tableWidth: l, tableMinWidth: c };
}
function Tr(e, t) {
  return e.createAndFill();
}
function xd(e) {
  if (e.cached.tableNodeTypes) return e.cached.tableNodeTypes;
  const t = {};
  return Object.keys(e.nodes).forEach((n) => {
    const a = e.nodes[n];
    a.spec.tableRole && (t[a.spec.tableRole] = a);
  }), e.cached.tableNodeTypes = t, t;
}
function Dd(e, t, n, a, o) {
  const r = xd(e), i = [], s = [];
  for (let c = 0; c < n; c += 1) {
    const d = Tr(r.cell);
    if (d && s.push(d), a) {
      const h = Tr(r.header_cell);
      h && i.push(h);
    }
  }
  const l = [];
  for (let c = 0; c < t; c += 1) l.push(r.row.createChecked(null, a && c === 0 ? i : s));
  return r.table.createChecked(null, l);
}
function $i(e) {
  return e instanceof ye;
}
const jn = ({ editor: e }) => {
  const { selection: t } = e.state;
  if (!$i(t)) return !1;
  let n = 0;
  const a = ta(t.ranges[0].$from, (o) => o.type.name === "table");
  return a == null || a.node.descendants((o) => {
    if (o.type.name === "table") return !1;
    ["tableCell", "tableHeader"].includes(o.type.name) && (n += 1);
  }), n !== t.ranges.length ? !1 : (e.commands.deleteTable(), !0);
};
function Lr(e, t) {
  const n = e.mapping.map(t), a = ta(e.selection.$from, (i) => i.type.name === "table");
  if ((a == null ? void 0 : a.pos) === n) return;
  const o = e.doc.nodeAt(n);
  if (!o) return;
  const r = n + o.nodeSize - 1;
  e.setSelection(ge.near(e.doc.resolve(r), -1));
}
function Bd(e) {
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
function Sd(e) {
  return e.split(`
`).map((t) => !t.includes("|") || !t.includes("`") ? t : Bd(t)).join(`
`);
}
function Md(e) {
  return (e || "").replaceAll("", " ").replace(/\s+/g, " ").trim();
}
function Rr(e, t) {
  return t ? e.split(t).join(`
`) : e;
}
function Td(e) {
  return e.replace(/\\.|\|/g, (t) => t === "|" ? "\\|" : t);
}
function Ld(e, t, n = {}) {
  if (!e || !e.content || e.content.length === 0) return "";
  const a = [];
  e.content.forEach((p) => {
    const f = [];
    p.content && p.content.forEach((m) => {
      let F = "";
      m.content && Array.isArray(m.content) && m.content.length > 1 ? F = m.content.map((x) => Rr(t.renderChildren(x), n.cellLineSeparator)).join(`
`) : F = Rr(m.content ? t.renderChildren(m.content) : "", n.cellLineSeparator);
      const g = Td(Md(F.replace(/[ \t]*\r?\n[ \t]*/g, "<br>"))), y = m.type === "tableHeader", b = vd(m.attrs);
      f.push({ text: g, isHeader: y, align: b });
    }), a.push(f);
  });
  const o = a.reduce((p, f) => Math.max(p, f.length), 0);
  if (o === 0) return "";
  const r = Array.from({ length: o }).fill(0);
  a.forEach((p) => {
    for (let m = 0; m < o; m += 1) {
      var f;
      const F = (((f = p[m]) === null || f === void 0 ? void 0 : f.text) || "").length;
      F > r[m] && (r[m] = F), r[m] < 3 && (r[m] = 3);
    }
  });
  const i = (p, f) => p + " ".repeat(Math.max(0, f - p.length)), s = a[0], l = s.some((p) => p.isHeader), c = Array.from({ length: o }).fill(null);
  a.forEach((p) => {
    for (let m = 0; m < o; m += 1) {
      var f;
      !c[m] && (!((f = p[m]) === null || f === void 0) && f.align) && (c[m] = p[m].align);
    }
  });
  let d = `
`;
  const h = Array.from({ length: o }).map((p, f) => l && s[f] && s[f].text || "");
  return d += `| ${h.map((p, f) => i(p, r[f])).join(" | ")} |
`, d += `| ${r.map((p, f) => {
    const m = Math.max(3, p), F = c[f];
    return F === "left" ? `:${"-".repeat(m)}` : F === "right" ? `${"-".repeat(m)}:` : F === "center" ? `:${"-".repeat(m)}:` : "-".repeat(m);
  }).join(" | ")} |
`, (l ? a.slice(1) : a).forEach((p) => {
    d += `| ${Array.from({ length: o }).fill(0).map((f, m) => i(p[m] && p[m].text || "", r[m])).join(" | ")} |
`;
  }), d;
}
const Rd = new pt("preserveCellSelectionOnContextMenu");
function Pd(e, t) {
  const n = e.posAtCoords({ left: t.clientX, top: t.clientY });
  if (n) return n.pos;
  if (!(t.target instanceof Node)) return null;
  try {
    return e.posAtDOM(t.target, 0);
  } catch {
    return null;
  }
}
function Hd(e, t) {
  let n = !1;
  return e.forEachCell((a, o) => {
    t >= o && t < o + a.nodeSize && (n = !0);
  }), n;
}
function Id() {
  return new je({ key: Rd, props: { handleDOMEvents: { mousedown(e, t) {
    if (t.button !== 2) return !1;
    const { selection: n } = e.state;
    if (!$i(n) || n.ranges.length < 2) return !1;
    const a = Pd(e, t);
    return a == null || !Hd(n, a) ? !1 : (t.preventDefault(), !0);
  } } } });
}
const es = xe.create({ name: "table", addOptions() {
  return { HTMLAttributes: {}, resizable: !1, renderWrapper: !1, handleWidth: 5, cellMinWidth: 25, View: Zi, lastColumnResizable: !0, allowTableNodeSelection: !1 };
}, content: "tableRow+", tableRole: "table", isolating: !0, group: "block", parseHTML() {
  return [{ tag: "table" }];
}, renderHTML({ node: e, HTMLAttributes: t }) {
  const { colgroup: n, tableWidth: a, tableMinWidth: o } = Ad(e, this.options.cellMinWidth), r = t.style;
  function i() {
    return r || (a ? `width: ${a}` : `min-width: ${o}`);
  }
  const s = ["table", Te(this.options.HTMLAttributes, t, { style: i() }), n, ["tbody", 0]];
  return this.options.renderWrapper ? ["div", { class: "tableWrapper" }, s] : s;
}, parseMarkdown: (e, t) => {
  const n = [], a = Array.isArray(e.align) ? e.align : [];
  if (e.header) {
    const o = [];
    e.header.forEach((r, i) => {
      var s;
      const l = Sn((s = a[i]) !== null && s !== void 0 ? s : r.align), c = l ? { align: l } : {};
      o.push(t.createNode("tableHeader", c, [{ type: "paragraph", content: t.parseInline(r.tokens) }]));
    }), n.push(t.createNode("tableRow", {}, o));
  }
  return e.rows && e.rows.forEach((o) => {
    const r = [];
    o.forEach((i, s) => {
      var l;
      const c = Sn((l = a[s]) !== null && l !== void 0 ? l : i.align), d = c ? { align: c } : {};
      r.push(t.createNode("tableCell", d, [{ type: "paragraph", content: t.parseInline(i.tokens) }]));
    }), n.push(t.createNode("tableRow", {}, r));
  }), t.createNode("table", void 0, n);
}, renderMarkdown: (e, t) => Ld(e, t), markdownTokenizer: { name: "table", level: "block", start: (e) => {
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
  const s = Sd(o);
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
    const i = Dd(r.schema, e, t, n);
    if (o) {
      const s = a.selection.from + 1;
      a.replaceSelectionWith(i).scrollIntoView().setSelection(ge.near(a.doc.resolve(s)));
    }
    return !0;
  }, addColumnBefore: () => ({ state: e, dispatch: t }) => Wc(e, t), addColumnAfter: () => ({ state: e, dispatch: t }) => Wi(e, t), deleteColumn: () => ({ state: e, dispatch: t }) => {
    const n = ta(e.selection.$from, (a) => a.type.name === "table");
    return jc(e, t && ((a) => {
      n && Lr(a, n.pos), t(a);
    }));
  }, addRowBefore: () => ({ state: e, dispatch: t }) => Uc(e, t), addRowAfter: () => ({ state: e, dispatch: t }) => ji(e, t), deleteRow: () => ({ state: e, dispatch: t }) => {
    const n = ta(e.selection.$from, (a) => a.type.name === "table");
    return Vc(e, t && ((a) => {
      n && Lr(a, n.pos), t(a);
    }));
  }, deleteTable: () => ({ state: e, dispatch: t }) => ed(e, t), mergeCells: () => ({ state: e, dispatch: t }) => Ma(e, t), splitCell: () => ({ state: e, dispatch: t }) => kr(e, t), toggleHeaderColumn: () => ({ state: e, dispatch: t }) => Bn("column")(e, t), toggleHeaderRow: () => ({ state: e, dispatch: t }) => Bn("row")(e, t), toggleHeaderCell: () => ({ state: e, dispatch: t }) => Zc(e, t), mergeOrSplit: () => ({ state: e, dispatch: t }) => Ma(e, t) ? !0 : kr(e, t), setCellAttribute: (e, t) => ({ state: n, dispatch: a }) => Yc(e, t)(n, a), goToNextCell: () => ({ state: e, dispatch: t }) => _r(1)(e, t), goToPreviousCell: () => ({ state: e, dispatch: t }) => _r(-1)(e, t), fixTables: () => ({ state: e, dispatch: t }) => (t && zi(e), !0), setCellSelection: (e) => ({ tr: t, dispatch: n }) => {
    if (n) {
      const a = ye.create(t.doc, e.anchorCell, e.headCell);
      t.setSelection(a);
    }
    return !0;
  } };
}, addKeyboardShortcuts() {
  return { Tab: () => this.editor.commands.goToNextCell() ? !0 : this.editor.can().addRowAfter() ? this.editor.chain().addRowAfter().goToNextCell().run() : !1, "Shift-Tab": () => this.editor.commands.goToPreviousCell(), Backspace: jn, "Mod-Backspace": jn, Delete: jn, "Mod-Delete": jn };
}, addProseMirrorPlugins() {
  return [...this.options.resizable && this.editor.isEditable ? [cd({ handleWidth: this.options.handleWidth, cellMinWidth: this.options.cellMinWidth, defaultCellMinWidth: this.options.cellMinWidth, View: null, lastColumnResizable: this.options.lastColumnResizable })] : [], wd({ allowTableNodeSelection: this.options.allowTableNodeSelection }), Id()];
}, addNodeView() {
  const e = this.options.View;
  return e ? ({ node: t, view: n, HTMLAttributes: a }) => {
    const o = Te(this.options.HTMLAttributes, a);
    return new e(t, this.options.cellMinWidth, n, o);
  } : null;
}, extendNodeSchema(e) {
  const t = { name: e.name, options: e.options, storage: e.storage };
  return { tableRole: Vr(Jr(e, "tableRole", t)) };
} }), Nd = Ye.create({ name: "tableKit", addExtensions() {
  const e = [];
  return this.options.table !== !1 && e.push(es.configure(this.options.table)), this.options.tableCell !== !1 && e.push(Yi.configure(this.options.tableCell)), this.options.tableHeader !== !1 && e.push(Qi.configure(this.options.tableHeader)), this.options.tableRow !== !1 && e.push(Cd.configure(this.options.tableRow)), e;
} });
function cn(e, t, n, a = 6) {
  const r = Math.min(t.width, Math.max(0, n.width - 16)), i = Math.min(t.height, Math.max(0, n.height - 16)), s = e.bottom + a, l = s + i <= n.height - 8 ? s : e.top - i - a;
  return { x: Math.max(8, Math.min(n.width - r - 8, e.left)), y: Math.max(8, Math.min(n.height - i - 8, l)) };
}
const Pr = (e, t) => {
  if (typeof e != "string") return !1;
  const n = e.split(",");
  if (n.length !== t || n.some((o) => !/^-?[0-9]+(?:\.[0-9]+)?$/.test(o))) return !1;
  const a = n.map(Number);
  return t === 2 ? Math.abs(a[0]) <= 90 && Math.abs(a[1]) <= 180 : Math.abs(a[0]) <= 180 && Math.abs(a[2]) <= 180 && Math.abs(a[1]) <= 90 && Math.abs(a[3]) <= 90 && a[0] < a[2] && a[1] < a[3];
};
function Mn(e) {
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
  return ["openstreetmap.org", "www.openstreetmap.org"].includes(o) && r === "/export/embed.html" && Pr(a.searchParams.get("bbox"), 4) && (!a.searchParams.has("marker") || Pr(a.searchParams.get("marker"), 2)) ? { sourceUrl: s, embedUrl: s, provider: "openstreetmap" } : o === "eepurl.com" && /^\/[a-zA-Z0-9_-]+\/?$/.test(r) || /^[a-z0-9-]+(?:\.us[0-9]+)?\.list-manage\.com$/.test(o) && r.replace(/\/$/, "") === "/subscribe" && a.searchParams.has("u") && a.searchParams.has("id") || ["mailchi.mp", "www.mailchi.mp"].includes(o) && /^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)?\/?$/.test(r) ? { sourceUrl: s, embedUrl: null, provider: "mailchimp" } : null;
}
const zd = { section: [["tone", "Background", [["default", "Default"], ["subtle", "Subtle"], ["accent", "Accent"]]], ["width", "Width", [["content", "Content"], ["wide", "Wide"]]], ["spacing", "Spacing", [["compact", "Compact"], ["normal", "Normal"], ["spacious", "Spacious"]]]], columns: [["layout", "Layout", [["two", "Two equal columns"], ["left-wide", "Wide left column"], ["right-wide", "Wide right column"], ["three", "Three equal columns"]]]], button: [["label", "Button text", 120], ["href", "Link", 2e3], ["variant", "Style", [["primary", "Primary"], ["secondary", "Secondary"]]], ["align", "Alignment", [["left", "Left"], ["center", "Center"], ["right", "Right"]]]], linkCard: [["title", "Title", 160], ["description", "Description", 500], ["href", "Link", 2e3]], embed: [["title", "Accessible title", 160], ["url", "Provider link or embed code", 8e3]] };
class Ko {
  constructor({ node: t, editor: n, view: a, getPos: o, mediaDetailsKinds: r = [] }) {
    if (Object.assign(this, { node: t, editor: n, view: a, getPos: o, mediaDetailsKinds: r }), this.document = a.dom.ownerDocument, this.dom = this.document.createElement(t.type.name === "section" ? "section" : "div"), this.dom.className = "composer-" + (t.type.name === "linkCard" ? "link-card" : t.type.name) + " editor-composer-node", this.container = ["section", "columns", "column"].includes(t.type.name), this.inputs = [], t.type.name !== "column" && this.createControls(), this.container) {
      if (this.contentDOM = this.document.createElement("div"), this.contentDOM.className = t.type.name === "section" ? "composer-section-inner" : t.type.name === "columns" ? "composer-columns-content" : "composer-column-content", this.dom.append(this.contentDOM), t.type.name === "column" || t.type.name === "section") {
        const i = this.document.createElement("button");
        i.className = "composer-add-content", i.type = "button", i.contentEditable = "false", i.textContent = "+ Add content", i.addEventListener("click", () => {
          this.editor.commands.command(Gd(this.position())) && this.editor.commands.focus();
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
    t.textContent = Vo[this.node.type.name] + " settings", this.options.append(t);
    const n = this.document.createElement("div");
    n.className = "composer-settings-panel";
    for (const [r, i, s] of zd[this.node.type.name] || []) {
      const l = this.document.createElement("label"), c = this.document.createElement("span");
      c.textContent = i;
      const d = this.document.createElement(Array.isArray(s) ? "select" : r === "description" ? "textarea" : "input");
      if (d.dataset.composerSetting = r, Array.isArray(s)) for (const [h, p] of s) {
        const f = this.document.createElement("option");
        f.value = h, f.textContent = p, d.append(f);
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
          const m = this.document.createElement("template");
          m.innerHTML = h;
          const F = m.content.querySelectorAll("iframe");
          F.length === 1 && F[0].getAttribute("src") && (h = F[0].getAttribute("src"));
        }
        if (r === "url" && h.trim()) {
          const m = Mn(h);
          m && (h = m.sourceUrl);
        }
        const p = this.node.attrs[r] === h, f = this.editor.commands.command(qd(this.position(), { [r]: h }));
        this.error.textContent = f || p ? "" : r === "url" ? "Paste a supported Google Calendar, HelloAsso, OpenStreetMap or Mailchimp link or embed code." : "Enter valid text and an http, https, mailto, /path or #anchor link.", d.setAttribute("aria-invalid", String(!f && !p));
      }), l.append(c, d), n.append(l), this.inputs.push({ key: r, input: d });
    }
    this.error = this.document.createElement("p"), this.error.className = "composer-setting-error", this.error.setAttribute("role", "status"), n.append(this.error);
    const a = this.document.createElement("div");
    if (a.className = "composer-local-actions", this.container) {
      const r = this.document.createElement("button");
      r.type = "button", r.textContent = this.node.type.name === "columns" ? "Stack content" : "Ungroup section", r.addEventListener("click", () => this.editor.commands.command(jd(this.position()))), a.append(r);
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
    n.setSelection(pn.create(n.doc, t + this.node.nodeSize)), this.view.dispatch(ze(n));
  }
  remove() {
    const t = this.position();
    if (!this.editor.isEditable || t === null) return;
    const n = this.editor.state.tr;
    n.doc.resolve(t).parent.childCount === 1 ? n.replaceWith(t, t + this.node.nodeSize, this.editor.schema.nodes.paragraph.create()) : n.delete(t, t + this.node.nodeSize), n.setSelection(ge.near(n.doc.resolve(Math.min(t, n.doc.content.size)))), this.view.dispatch(ze(n));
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
        const r = Mn(t.url);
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
const vo = ["two", "three", "left-wide", "right-wide"], ts = "paragraph | heading | bulletList | orderedList | taskList | blockquote | codeBlock | horizontalRule | callout | table | image | gallery | file | video | dynamicBlock | button | linkCard | embed", Qn = (e, t, n) => t.includes(e) ? e : n, Od = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/, Kt = (e, t) => typeof e == "string" && Array.from(e).length <= t && !Od.test(e), Vo = { section: "Section", columns: "Columns", button: "Button", linkCard: "Link card", embed: "Embed" };
function dn(e, t) {
  return e === "section" ? ["default", "subtle", "accent"].includes(t.tone) && ["content", "wide"].includes(t.width) && ["compact", "normal", "spacious"].includes(t.spacing) : e === "columns" ? vo.includes(t.layout) : e === "button" ? Kt(t.label, 120) && t.label.trim() !== "" && Kt(t.href, 2e3) && _o(t.href) && ["primary", "secondary"].includes(t.variant) && ["left", "center", "right"].includes(t.align) : e === "linkCard" ? Kt(t.title, 160) && t.title.trim() !== "" && Kt(t.description, 500) && Kt(t.href, 2e3) && _o(t.href) : e === "embed" && Kt(t.title, 160) && t.title.trim() !== "" && Kt(t.url, 2e3) && (t.url === "" || !!Mn(t.url));
}
function Wd(e) {
  return ({ editor: t, state: n, tr: a, dispatch: o }) => {
    if (!(t != null && t.isEditable) || !n.schema.nodes[e] || !Vo[e]) return !1;
    const r = () => n.schema.nodes.paragraph.create();
    let i;
    e === "section" ? i = n.schema.nodes.section.create(null, [r()]) : e === "columns" ? i = n.schema.nodes.columns.create(null, [n.schema.nodes.column.create(null, [r()]), n.schema.nodes.column.create(null, [r()])]) : i = n.schema.nodes[e].create();
    const s = e === "section" ? ["doc"] : e === "columns" ? ["doc", "section"] : ["doc", "section", "column"];
    if (!o) {
      const l = ei.create({ schema: n.schema, doc: a.doc, selection: a.selection }).tr;
      return !!An(l, [i, r()], { containers: s, selectInside: e === "section" || e === "columns" });
    }
    return An(a, [i, r()], { containers: s, selectInside: e === "section" || e === "columns" }) ? (o(ze(a.scrollIntoView())), !0) : !1;
  };
}
function qd(e, t) {
  return ({ editor: n, state: a, tr: o, dispatch: r }) => {
    if (!(n != null && n.isEditable) || !Number.isInteger(e) || e < 0 || e >= o.doc.content.size) return !1;
    const i = o.doc.nodeAt(e);
    if (!i || !Vo[i.type.name]) return !1;
    const s = { ...i.attrs, ...t };
    if (!dn(i.type.name, s) || (i.type.name === "embed" && s.url && (s.url = Mn(s.url).sourceUrl), JSON.stringify(s) === JSON.stringify(i.attrs))) return !1;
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
      r(ze(o));
    }
    return !0;
  };
}
function jd(e) {
  return ({ editor: t, tr: n, dispatch: a }) => {
    const o = Number.isInteger(e) ? n.doc.nodeAt(e) : null;
    if (!(t != null && t.isEditable) || !o || !["section", "columns"].includes(o.type.name)) return !1;
    const r = [];
    o.forEach((l) => {
      o.type.name === "columns" ? l.forEach((c) => r.push(c)) : r.push(l);
    });
    const i = n.doc.resolve(e).parent, s = n.doc.resolve(e).index();
    return i.canReplace(s, s + 1, Xe.fromArray(r)) ? (a && (n.replaceWith(e, e + o.nodeSize, r), n.setSelection(ge.near(n.doc.resolve(e + 1))), a(ze(n))), !0) : !1;
  };
}
function Gd(e) {
  return ({ editor: t, tr: n, state: a, dispatch: o }) => {
    const r = Number.isInteger(e) ? n.doc.nodeAt(e) : null;
    if (!(t != null && t.isEditable) || !r || !["section", "column"].includes(r.type.name)) return !1;
    const i = r.lastChild;
    let s = e + r.nodeSize - 1;
    return (i == null ? void 0 : i.type.name) === "paragraph" && !i.content.size ? s -= i.nodeSize : o && n.insert(s, a.schema.nodes.paragraph.create()), o && (n.setSelection(ge.near(n.doc.resolve(s + 1))).scrollIntoView(), o(ze(n))), !0;
  };
}
function Ud(e, t) {
  return Object.fromEntries(Object.entries(t).map(([n, a]) => [n, e.dataset[n] || a]));
}
const qa = (e) => new Ko(e), Kd = xe.create({ addOptions() {
  return { mediaDetailsKinds: [] };
}, name: "section", group: "composerRoot", content: "(" + ts + " | columns)+", defining: !0, isolating: !0, addAttributes() {
  return { tone: { default: "default" }, width: { default: "content" }, spacing: { default: "normal" } };
}, parseHTML() {
  return [{ tag: "section.composer-section", contentElement: ".composer-section-inner", getAttrs: (e) => ({ tone: Qn(e.dataset.tone, ["default", "subtle", "accent"], "default"), width: Qn(e.dataset.width, ["content", "wide"], "content"), spacing: Qn(e.dataset.spacing, ["compact", "normal", "spacious"], "normal") }) }];
}, renderHTML({ node: e }) {
  return ["section", { class: "composer-section", "data-tone": e.attrs.tone, "data-width": e.attrs.width, "data-spacing": e.attrs.spacing }, ["div", { class: "composer-section-inner" }, 0]];
}, addNodeView() {
  return (e) => new Ko({ ...e, mediaDetailsKinds: this.options.mediaDetailsKinds });
} }), Vd = xe.create({ name: "columns", group: "composerRoot", content: "column{2,3}", defining: !0, isolating: !0, addAttributes() {
  return { layout: { default: "two" } };
}, parseHTML() {
  return [{ tag: "div.composer-columns", getAttrs: (e) => ({ layout: Qn(e.dataset.layout, vo, e.children.length === 3 ? "three" : "two") }) }];
}, renderHTML({ node: e }) {
  return ["div", { class: "composer-columns", "data-layout": e.attrs.layout }, 0];
}, addNodeView() {
  return qa;
}, addProseMirrorPlugins() {
  return [new je({ filterTransaction: (e) => {
    if (!e.docChanged) return !0;
    let t = !0;
    return e.doc.descendants((n) => {
      n.type.name === "columns" && (!vo.includes(n.attrs.layout) || n.childCount !== (n.attrs.layout === "three" ? 3 : 2)) && (t = !1);
    }), t;
  } })];
} }), Jd = xe.create({ addOptions() {
  return { mediaDetailsKinds: [] };
}, name: "column", content: "(" + ts + ")+", defining: !0, isolating: !0, parseHTML() {
  return [{ tag: "div.composer-column" }];
}, renderHTML() {
  return ["div", { class: "composer-column" }, 0];
}, addNodeView() {
  return (e) => new Ko({ ...e, mediaDetailsKinds: this.options.mediaDetailsKinds });
} }), Xd = xe.create({ name: "button", group: "rootBlock", atom: !0, selectable: !0, addAttributes() {
  return { label: { default: "Button" }, href: { default: "/" }, variant: { default: "primary" }, align: { default: "left" } };
}, parseHTML() {
  return [{ tag: "div.composer-button", getAttrs: (e) => {
    const t = e.querySelector("a"), n = { label: (t == null ? void 0 : t.textContent) || "Button", href: (t == null ? void 0 : t.getAttribute("href")) || "/", variant: (t == null ? void 0 : t.dataset.variant) || "primary", align: e.dataset.align || "left" };
    return dn("button", n) ? n : !1;
  } }];
}, renderHTML({ node: e }) {
  return ["div", { class: "composer-button", "data-align": e.attrs.align }, ["a", { class: "composer-button-link", "data-variant": e.attrs.variant, href: dn("button", e.attrs) ? e.attrs.href : null }, e.attrs.label]];
}, addNodeView() {
  return qa;
} }), Yd = xe.create({ name: "linkCard", group: "rootBlock", atom: !0, selectable: !0, addAttributes() {
  return { title: { default: "Useful link" }, description: { default: "" }, href: { default: "/" } };
}, parseHTML() {
  return [{ tag: "a.composer-link-card", priority: 100, getAttrs: (e) => {
    var n, a;
    const t = { title: ((n = e.querySelector(".composer-link-card-title")) == null ? void 0 : n.textContent) || e.textContent || "Useful link", description: ((a = e.querySelector(".composer-link-card-description")) == null ? void 0 : a.textContent) || "", href: e.getAttribute("href") || "/" };
    return dn("linkCard", t) ? t : !1;
  } }];
}, renderHTML({ node: e }) {
  return ["a", { class: "composer-link-card", href: dn("linkCard", e.attrs) ? e.attrs.href : null }, ["strong", { class: "composer-link-card-title" }, e.attrs.title], ["span", { class: "composer-link-card-description" }, e.attrs.description]];
}, addNodeView() {
  return qa;
} }), Qd = xe.create({ name: "embed", group: "rootBlock", atom: !0, selectable: !0, addAttributes() {
  return { url: { default: "" }, title: { default: "Embedded content" } };
}, parseHTML() {
  return [{ tag: "figure.composer-embed", getAttrs: (e) => {
    const t = Ud(e, { url: "", title: "Embedded content" });
    return dn("embed", t) ? t : !1;
  } }];
}, renderHTML({ node: e }) {
  const t = Mn(e.attrs.url);
  return ["figure", { class: "composer-embed", "data-url": (t == null ? void 0 : t.sourceUrl) || "", "data-title": e.attrs.title }, ["a", { href: (t == null ? void 0 : t.sourceUrl) || null }, e.attrs.title || "Embedded content"]];
}, addNodeView() {
  return qa;
} }), Zd = [Kd, Vd, Jd, Xd, Yd, Qd], Jo = ["info", "tip", "warning", "success"], $d = [...[["section", "Section", "Group content with theme-controlled spacing and background", "▤"], ["columns", "Columns", "Arrange content side by side", "▥"], ["button", "Button", "Add a clear call to action", "↗"], ["linkCard", "Link card", "Present a useful link with a description", "▣"], ["embed", "Embed", "Add a calendar, membership widget, map or signup link", "◫"]].map(([e, t, n, a]) => ({ id: e, label: t, hint: n, glyph: a, apply: (o) => o.command(Wd(e)) })), { id: "paragraph", label: "Text", hint: "Just start writing", glyph: "T", apply: (e) => e.setParagraph() }, { id: "heading1", label: "Display heading", hint: "The main title of a landing page", glyph: "H₁", apply: (e) => e.setHeading({ level: 1 }) }, { id: "heading2", label: "Heading", hint: "Start a new section", glyph: "H₂", apply: (e) => e.setHeading({ level: 2 }) }, { id: "heading3", label: "Subheading", hint: "A little more structure", glyph: "H₃", apply: (e) => e.setHeading({ level: 3 }) }, { id: "bulletList", label: "Bullet list", hint: "A list without an order", glyph: "•", apply: (e) => e.toggleBulletList() }, { id: "orderedList", label: "Numbered list", hint: "One thing after another", glyph: "1.", apply: (e) => e.toggleOrderedList() }, { id: "taskList", label: "Checklist", hint: "Tasks you can tick off", glyph: "☑", apply: (e) => e.toggleTaskList() }, { id: "image", label: "Image", hint: "Upload a picture with a caption", glyph: "▧", action: "image" }, { id: "gallery", label: "Gallery", hint: "Arrange reusable images in a grid or slideshow", glyph: "▥", action: "gallery" }, { id: "file", label: "File", hint: "Upload or reuse a PDF document", glyph: "⇩", action: "file" }, { id: "video", label: "Video", hint: "Embed a YouTube or Vimeo video", glyph: "▶", action: "video" }, { id: "patterns", label: "Patterns", hint: "Insert saved blocks from your library", glyph: "▣", action: "patterns" }, { id: "table", label: "Table", hint: "Compare ideas in rows and columns", glyph: "▦", apply: (e) => e.insertTable({ rows: 3, cols: 3, withHeaderRow: !0 }) }, { id: "callout", label: "Callout", hint: "Highlight a note, tip, or warning", glyph: "!", apply: (e) => e.toggleWrap("callout", { tone: "info" }) }, { id: "blockquote", label: "Quote", hint: "Make a thought stand out", glyph: "“", apply: (e) => e.toggleBlockquote() }, { id: "codeBlock", label: "Code", hint: "Keep code as code", glyph: "</>", apply: (e) => e.toggleCodeBlock() }, { id: "horizontalRule", label: "Divider", hint: "Give your ideas some space", glyph: "—", apply: (e) => e.setHorizontalRule() }];
function _o(e) {
  return !e || e.length > 2e3 || /[\x00-\x20\x7f\\\\]/.test(e) ? !1 : e.startsWith("#") || e.startsWith("/") && !e.startsWith("//") || /^(https?:\/\/[^/]+|mailto:[^@]+@[^@]+)/i.test(e);
}
const Xo = [["gray", "Gray", "#687466"], ["brown", "Brown", "#8b6244"], ["orange", "Orange", "#a95b26"], ["green", "Green", "#2f704c"], ["blue", "Blue", "#3169a4"], ["purple", "Purple", "#7952a1"], ["red", "Red", "#b54040"], ["pink", "Pink", "#a5437e"]], Yo = [["gray", "Gray", "#edf0ea"], ["brown", "Brown", "#efe2d4"], ["orange", "Orange", "#fff0d5"], ["yellow", "Yellow", "#fff2ad"], ["green", "Green", "#e0f1df"], ["blue", "Blue", "#dfedfb"], ["purple", "Purple", "#ece4f7"], ["pink", "Pink", "#fae2ef"]];
function ns(e, t, n, a) {
  return Ht.create({ name: e, addAttributes() {
    return { tone: { default: n[0][0], parseHTML: (o) => n.some(([r]) => r === o.getAttribute(t)) ? o.getAttribute(t) : n[0][0], renderHTML: (o) => ({ [t]: o.tone }) } };
  }, parseHTML() {
    return [{ tag: a + "[" + t + "]" }];
  }, renderHTML({ HTMLAttributes: o }) {
    return [a, o, 0];
  } });
}
const eh = ns("textColor", "data-text-color", Xo, "span"), th = ns("highlight", "data-highlight", Yo, "mark"), nh = Ht.create({ name: "superscript", excludes: "subscript", parseHTML() {
  return [{ tag: "sup" }];
}, renderHTML() {
  return ["sup", 0];
} }), ah = Ht.create({ name: "subscript", excludes: "superscript", parseHTML() {
  return [{ tag: "sub" }];
}, renderHTML() {
  return ["sub", 0];
} });
function oh(e, t) {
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
      a.replaceWith(0, n.doc.content.size, s), a.setSelection(ge.near(a.doc.resolve(l + 1))).scrollIntoView(), o(ze(a));
    }
    return !0;
  };
}
function $a(e, t = null) {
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
      a.replaceWith(0, n.doc.content.size, i), a.setSelection(ge.near(a.doc.resolve(l + 1))).scrollIntoView(), o(ze(a));
    }
    return !0;
  };
}
const as = [["paragraph", "Text"], ["heading2", "Heading"], ["heading3", "Subheading"], ["bulletList", "Bullet list"], ["orderedList", "Numbered list"], ["taskList", "Checklist"], ["blockquote", "Quote"], ["callout", "Callout"]], mn = ["bulletList", "orderedList", "taskList"], Hr = (e) => ["paragraph", "heading"].includes(e.type.name), Gn = (e) => Array.from({ length: e.childCount }, (t, n) => e.child(n));
function rh(e, t, n) {
  const a = e.type.name;
  if (!["paragraph", "heading", "blockquote", "callout", ...mn].includes(a)) return null;
  let o = mn.includes(a) ? Gn(e).flatMap(Gn) : ["blockquote", "callout"].includes(a) ? Gn(e) : [e], r;
  if (t === "paragraph" || t.startsWith("heading")) {
    if (!o.every(Hr)) return null;
    r = o.map((i) => t === "paragraph" ? n.nodes.paragraph.create({ textAlign: i.attrs.textAlign ?? null }, i.content) : n.nodes.heading.create({ level: Number(t.slice(-1)), textAlign: i.attrs.textAlign ?? null }, i.content));
  } else if (mn.includes(t)) {
    const i = t === "taskList" ? "taskItem" : "listItem";
    let s;
    if (mn.includes(a))
      s = Gn(e).map((l) => n.nodes[i].create(t === "taskList" ? { checked: l.attrs.checked === !0 } : null, l.content));
    else {
      if (!o.every(Hr)) return null;
      s = o.map((l) => n.nodes[i].create(t === "taskList" ? { checked: !1 } : null, n.nodes.paragraph.create({ textAlign: l.attrs.textAlign ?? null }, l.content)));
    }
    r = [n.nodes[t].create(null, s)];
  } else if (t === "blockquote" || t === "callout") {
    mn.includes(a) && (o = [e]);
    const i = Xe.from(o);
    if (!n.nodes[t].validContent(i)) return null;
    r = [n.nodes[t].create(t === "callout" ? { tone: e.attrs.tone || "info" } : null, i)];
  } else return null;
  return r.length === 1 && r[0].eq(e) ? null : r;
}
function ih(e, t) {
  return ({ state: n, tr: a, dispatch: o }) => {
    if (e < 0 || e >= n.doc.childCount) return !1;
    const r = n.doc.child(e), i = rh(r, t, n.schema);
    if (!i) return !1;
    if (o) {
      let s = 0;
      for (let l = 0; l < e; l++) s += n.doc.child(l).nodeSize;
      a.replaceWith(s, s + r.nodeSize, i), a.setSelection(ge.near(a.doc.resolve(s + 1))).scrollIntoView(), o(ze(a));
    }
    return !0;
  };
}
const Eo = ["left", "center", "right", "justify"], sh = Ye.create({ name: "textAlignment", addGlobalAttributes() {
  return [{ types: ["paragraph", "heading"], attributes: { textAlign: { default: null, parseHTML: (e) => {
    const t = e.getAttribute("data-text-align") || e.style.textAlign;
    return Eo.includes(t) && t !== "left" ? t : null;
  }, renderHTML: (e) => Eo.includes(e.textAlign) && e.textAlign !== "left" ? { "data-text-align": e.textAlign } : {} } } }];
} });
function lh(e) {
  return ({ state: t, tr: n, dispatch: a }) => {
    if (!Eo.includes(e)) return !1;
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
      n.docChanged && a(ze(n));
    }
    return !0;
  };
}
function uh(e, t) {
  var a;
  if (!Number.isInteger(t) || t < 0 || t >= e.doc.content.size || !["tableCell", "tableHeader"].includes((a = e.doc.nodeAt(t)) == null ? void 0 : a.type.name)) return null;
  const n = e.selection;
  if (n instanceof ye) {
    let o = !1;
    if (n.forEachCell((r, i) => {
      i === t && (o = !0);
    }), o) return n;
  }
  return ye.create(e.doc, t);
}
function os(e, t) {
  var o;
  if (!Ma(e)) return !1;
  if (!t) return !0;
  const n = At(e), a = [];
  for (let r = n.left; r < n.right; r++) {
    let i = 0;
    for (let s = 0; s < n.map.height && !i; s++) {
      const l = n.map.map[s * n.map.width + r];
      i = ((o = n.table.nodeAt(l).attrs.colwidth) == null ? void 0 : o[r - n.map.findCell(l).left]) || 0;
    }
    a.push(i);
  }
  return Ma(e, (r) => {
    const i = r.selection.$anchorCell.pos, s = r.doc.nodeAt(i);
    r.setNodeMarkup(i, null, { ...s.attrs, colwidth: a.some(Boolean) ? a : null }), t(r);
  });
}
function ch(e, t, n) {
  return ({ editor: a, state: o, tr: r, dispatch: i }) => {
    if ((a == null ? void 0 : a.isEditable) === !1 || !Number.isInteger(e) || e < 0 || e >= r.doc.content.size || !Number.isInteger(t)) return !1;
    const s = r.doc.nodeAt(e);
    if ((s == null ? void 0 : s.type.name) !== "table" || !["right", "below"].includes(n)) return !1;
    const l = _e.get(s), c = t - e - 1;
    if (!l.map.includes(c)) return !1;
    const d = l.findCell(c), h = n === "below" ? d.bottom : d.top, p = n === "right" ? d.right : d.left;
    if (h >= l.height || p >= l.width) return !1;
    r.setSelection(ye.create(r.doc, t, e + 1 + l.map[h * l.width + p]));
    const f = ti({ state: o, transaction: r });
    return os(f, i ? (m) => i(ze(m)) : void 0);
  };
}
function Co(e, t, n, a) {
  if (!Number.isInteger(t) || t < 0 || t >= e.doc.content.size || !["row", "column"].includes(n) || !Number.isInteger(a)) return null;
  const o = e.doc.nodeAt(t);
  if ((o == null ? void 0 : o.type.name) !== "table") return null;
  const r = _e.get(o);
  if (a < 0 || a >= (n === "row" ? r.height : r.width)) return null;
  const i = r.map[n === "row" ? a * r.width : a], s = e.doc.resolve(t + 1 + i);
  return n === "row" ? ye.rowSelection(s) : ye.colSelection(s);
}
function La(e, t) {
  if ((e == null ? void 0 : e.type.name) !== "table" || !["row", "column"].includes(t)) return !1;
  const n = _e.get(e);
  return t === "row" ? n.height < 100 && n.width * (n.height + 1) <= 1e3 : n.width < 20 && (n.width + 1) * n.height <= 1e3;
}
function dh(e, t) {
  return ({ editor: n, state: a, tr: o, dispatch: r }) => {
    if ((n == null ? void 0 : n.isEditable) === !1 || !Number.isInteger(e) || e < 0 || e >= o.doc.content.size) return !1;
    const i = o.doc.nodeAt(e);
    if (!La(i, t)) return !1;
    const s = _e.get(i), l = Co({ doc: o.doc }, e, t, (t === "row" ? s.height : s.width) - 1);
    o.setSelection(l);
    const c = ti({ state: a, transaction: o }), h = (t === "row" ? ji : Wi)(c, r ? () => {
    } : void 0);
    if (h && r) {
      const p = _e.get(o.doc.nodeAt(e)), f = p.map[t === "row" ? (p.height - 1) * p.width : p.width - 1];
      o.setSelection(ge.near(o.doc.resolve(e + 2 + f))), r(ze(o));
    }
    return h;
  };
}
function hh(e) {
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
        const p = t.doc.textBetween(d, h, "", "￼"), f = p.toLowerCase(), m = p.toUpperCase(), F = new Set(e === "title" ? [...new Intl.Segmenter("en", { granularity: "word" }).segment(p)].filter((v) => v.isWordLike).map((v) => v.index) : []), g = /* @__PURE__ */ new Map();
        let y = 0, b = 0, x = 0;
        for (const v of p) {
          const S = v.toLowerCase().length, J = v.toUpperCase().length;
          g.set(y, e === "upper" ? m.slice(x, x + J) : e === "title" && F.has(y) ? v.toUpperCase() : f.slice(b, b + S)), y += v.length, b += S, x += J;
        }
        return t.doc.nodesBetween(d, h, (v, S) => {
          if (!v.isText) return;
          const J = Math.max(d, S), K = Math.min(h, S + v.nodeSize), A = v.text.slice(J - S, K - S);
          let E = "", R = J - d;
          for (const _ of A)
            E += g.get(R) ?? _, R += _.length;
          E !== A && i.push({ from: J, to: K, text: E, marks: v.marks });
        }), !1;
      });
    if (!i.length) return !1;
    if (a) {
      for (const l of i.reverse()) n.replaceWith(l.from, l.to, t.schema.text(l.text, l.marks));
      const s = r[0];
      n.setSelection(ge.create(n.doc, n.mapping.map(s.from, -1), n.mapping.map(r.at(-1).to, 1))), a(ze(n));
    }
    return !0;
  };
}
const ph = [["em-dash", "Em dash", "—", "dash punctuation"], ["en-dash", "En dash", "–", "range dash punctuation"], ["ellipsis", "Ellipsis", "…", "dots punctuation"], ["copyright", "Copyright", "©", "copyright legal"], ["trademark", "Trademark", "™", "brand legal"], ["degree", "Degree sign", "°", "temperature angle"], ["arrow", "Right arrow", "→", "arrow direction"], ["check", "Check mark", "✓", "tick done"], ["sparkles", "Sparkles", "✨", "emoji sparkle"], ["lightbulb", "Light bulb", "💡", "emoji idea"], ["warning", "Warning sign", "⚠", "emoji warning"], ["heart", "Heart", "♥", "emoji love"]], rs = (e) => typeof e == "string" && /^[a-z][a-z0-9_.-]{0,79}$/.test(e), is = (e) => typeof e == "string" && /^[a-z][a-zA-Z0-9_]{0,39}$/.test(e), Ir = (e) => e === null ? "" : String(e);
function hn(e) {
  return !e || typeof e != "object" || Array.isArray(e) ? {} : Object.fromEntries(Object.entries(e).slice(0, 20).filter(([t, n]) => is(t) && (n === null || typeof n == "boolean" || typeof n == "string" && n.length <= 500 || typeof n == "number" && Number.isFinite(n))));
}
function mh(e) {
  const t = /* @__PURE__ */ new Set();
  return e.map((n) => {
    if (!rs(n == null ? void 0 : n.name) || !n.label || t.has(n.name)) throw new Error("Custom blocks need unique names and labels.");
    return t.add(n.name), { ...n, maxInstances: Number.isInteger(n.maxInstances) ? Math.max(1, Math.min(10, n.maxInstances)) : 10, defaults: hn(n.defaults), fields: (n.fields || []).filter((a) => is(a.key) && ["select", "number", "checkbox", "text", "textarea"].includes(a.type)) };
  });
}
const ss = (e) => {
  var t;
  return ((t = e == null ? void 0 : e.storage.dynamicBlock) == null ? void 0 : t.definitions) || [];
}, en = (e, t) => ss(e).find((n) => n.name === t);
function Ra(e, t) {
  const n = [];
  return e.descendants((a) => {
    a.type.name === "dynamicBlock" && a.attrs.name === t.name && n.push({ ...t.defaults, ...a.attrs.settings });
  }), n;
}
function ls(e, t, n = {}) {
  var a;
  return { ...e.defaults, ...hn((a = e.defaultsForDocument) == null ? void 0 : a.call(e, { document: t })), ...hn(n) };
}
function us(e, t) {
  const n = Ra(e, t);
  let a = 0;
  return e.descendants((o) => {
    o.type.name === "dynamicBlock" && a++;
  }), a <= 10 && n.length <= t.maxInstances && (!t.validateInstances || t.validateInstances(n));
}
function Qo(e, t, n = e == null ? void 0 : e.state.doc) {
  const a = en(e, t);
  if (!a || !n) return !1;
  const o = Ra(n, a);
  let r = 0;
  return n.descendants((i) => {
    i.type.name === "dynamicBlock" && r++;
  }), r < 10 && o.length < a.maxInstances && (!a.validateInstances || a.validateInstances([...o, ls(a, n)]));
}
const fh = (e, t) => {
  var n;
  return ((n = en(e, t.attrs.name)) == null ? void 0 : n.label) || "Unavailable block";
};
function gh(e, t = {}) {
  return ({ editor: n, state: a, tr: o, dispatch: r }) => {
    const i = en(n, e);
    if (!(n != null && n.isEditable) || !i || !a.schema.nodes.dynamicBlock || !Qo(n, e, o.doc)) return !1;
    const s = a.schema.nodes.dynamicBlock.create({ name: e, settings: ls(i, o.doc, t) }), l = a.schema.nodes.paragraph.create();
    return !An(o, [s, l]) || !us(o.doc, i) ? !1 : (r && r(ze(o.scrollIntoView())), !0);
  };
}
function Fh(e, t) {
  return ({ editor: n, state: a, tr: o, dispatch: r }) => {
    if (!(n != null && n.isEditable) || !Number.isInteger(e) || e < 0 || e >= a.doc.content.size || !["doc", "section", "column"].includes(a.doc.resolve(e).parent.type.name)) return !1;
    const i = a.doc.nodeAt(e);
    if ((i == null ? void 0 : i.type.name) !== "dynamicBlock" || !en(n, i.attrs.name)) return !1;
    const s = { ...i.attrs.settings, ...hn(t) };
    return JSON.stringify(s) === JSON.stringify(i.attrs.settings) || (o.setNodeMarkup(e, null, { ...i.attrs, settings: s }), !us(o.doc, en(n, i.attrs.name))) ? !1 : (r && r(ze(o)), !0);
  };
}
class bh {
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
    return en(this.editor, this.node.attrs.name);
  }
  renderFields() {
    const t = this.definition();
    for (const n of (t == null ? void 0 : t.fields) || []) {
      const a = this.document.createElement("label"), o = this.document.createElement("span");
      o.textContent = n.label;
      const r = this.document.createElement(n.type === "select" ? "select" : n.type === "textarea" ? "textarea" : "input");
      if (n.type === "select") for (const i of n.options || []) {
        const s = this.document.createElement("option");
        s.value = Ir(i.value), s.textContent = i.label, r.append(s);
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
          const l = (n.options || []).find((c) => Ir(c.value) === i);
          if (!l) return;
          i = l.value;
        }
        const s = this.getPos();
        typeof s == "number" && this.editor.commands.command(Fh(s, { [n.key]: i })), this.refreshControls();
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
const yh = xe.create({ name: "dynamicBlock", group: "rootBlock", atom: !0, selectable: !0, draggable: !0, addOptions() {
  return { customBlocks: [] };
}, addStorage() {
  return { definitions: mh(this.options.customBlocks), views: /* @__PURE__ */ new Set() };
}, addAttributes() {
  return { name: { default: "" }, settings: { default: {} } };
}, parseHTML() {
  return [{ tag: 'section[data-type="dynamicBlock"]', getAttrs: (e) => {
    if (!rs(e.dataset.blockName)) return !1;
    try {
      return { name: e.dataset.blockName, settings: hn(JSON.parse(e.dataset.blockSettings || "{}")) };
    } catch {
      return !1;
    }
  } }];
}, renderHTML({ node: e }) {
  return ["section", { "data-type": "dynamicBlock", "data-block-name": e.attrs.name, "data-block-settings": JSON.stringify(hn(e.attrs.settings)) }, "Live content: " + e.attrs.name];
}, addNodeView() {
  return (e) => new bh({ ...e, storage: this.storage });
}, addProseMirrorPlugins() {
  const e = this.storage;
  return [new je({ filterTransaction: (t, n) => {
    if (!t.docChanged) return !0;
    let a = 0;
    return t.doc.descendants((o) => {
      o.type.name === "dynamicBlock" && a++;
    }), a > 10 ? !1 : e.definitions.every((o) => {
      const r = Ra(t.doc, o), i = Ra(n.doc, o);
      return (r.length <= o.maxInstances || r.length <= i.length) && (!o.validateInstances || o.validateInstances(r));
    });
  }, view: () => ({ update: () => {
    for (const t of e.views) t.refreshControls();
  } }) })];
} }), fn = (e, t, n, a, o = "") => ({ id: e, label: t, glyph: n, group: "Formatting", hint: "Format selected text or what you type next", keywords: o, apply: (r) => r[a]() }), cs = [...$d.map((e) => ({ ...e, group: "Blocks", external: e.action || null })), { id: "heading4", label: "Small heading", glyph: "H₄", group: "Blocks", hint: "Heading level 4", apply: (e) => e.setHeading({ level: 4 }) }, fn("bold", "Bold", "B", "toggleBold", "strong"), fn("italic", "Italic", "I", "toggleItalic", "emphasis"), fn("underline", "Underline", "U", "toggleUnderline"), fn("strike", "Strikethrough", "S", "toggleStrike", "strike crossed out"), fn("code", "Inline code", "‹›", "toggleCode", "monospace"), { id: "link", label: "Link", glyph: "↗", group: "Formatting", hint: "Add or edit a link", external: "link", apply: (e, t) => e.extendMarkRange("link").setLink({ href: t.href }) }, { id: "unlink", label: "Remove link", glyph: "↗", group: "Formatting", hint: "Keep the text and remove its link", apply: (e) => e.extendMarkRange("link").unsetLink() }, ...[["superscript", "Superscript", "x²"], ["subscript", "Subscript", "x₂"]].map(([e, t, n]) => ({ id: e, label: t, glyph: n, group: "Formatting", hint: "Format selected text or what you type next", apply: (a) => a.toggleMark(e) })), { id: "clearFormatting", label: "Clear formatting", glyph: "Tx", group: "Formatting", hint: "Remove inline styles and links", keywords: "reset plain", apply: (e) => e.unsetAllMarks() }, ...Xo.map(([e, t, n]) => ({ id: "textColor:" + e, label: t + " text", glyph: "A", color: n, group: "Text color", hint: "Set text color to " + t.toLowerCase(), apply: (a) => a.setMark("textColor", { tone: e }) })), { id: "defaultTextColor", label: "Default text color", glyph: "A", group: "Text color", hint: "Reset text color", apply: (e) => e.unsetMark("textColor") }, ...Yo.map(([e, t, n]) => ({ id: "highlight:" + e, label: t + " highlight", glyph: "▰", color: n, group: "Highlight", hint: "Highlight text in " + t.toLowerCase(), apply: (a) => a.setMark("highlight", { tone: e }) })), { id: "removeHighlight", label: "Remove highlight", glyph: "▱", group: "Highlight", hint: "Remove the highlight background", apply: (e) => e.unsetMark("highlight") }, ...["left", "center", "right", "justify"].map((e) => ({ id: "align:" + e, label: e === "justify" ? "Justify text" : "Align " + e, glyph: { left: "≡", center: "≡", right: "≡", justify: "☰" }[e], group: "Alignment", hint: "Align selected paragraphs and headings", apply: (t) => t.command(lh(e)) })), ...[["upperCase", "Uppercase", "upper"], ["lowerCase", "Lowercase", "lower"], ["titleCase", "Title case", "title"]].map(([e, t, n]) => ({ id: e, label: t, glyph: "Aa", group: "Writing", hint: "Change selected text, or the current paragraph", keywords: "case transform", apply: (a) => a.command(hh(n)) })), ...ph.map(([e, t, n, a]) => ({ id: "symbol:" + e, label: t, glyph: n, group: "Symbols", hint: "Insert " + n, keywords: "special character " + a, apply: (o) => o.insertContent({ type: "text", text: n }) })), { id: "blockAfter", label: "Add text below", glyph: "＋", group: "Block actions", hint: "Add a paragraph below the whole block", apply: (e) => e.command($a("after")) }, { id: "blockDuplicate", label: "Duplicate block", glyph: "⧉", group: "Block actions", hint: "Duplicate the whole block", apply: (e) => e.command($a("duplicate")) }, { id: "blockRemove", label: "Delete block", glyph: "×", group: "Block actions", hint: "Delete the whole block · Undo to restore", danger: !0, apply: (e) => e.command($a("remove")) }, ...as.map(([e, t]) => ({ id: "convert:" + e, label: "Convert to " + t.toLowerCase(), glyph: "↪", group: "Turn into", hint: "Convert the whole block while preserving its content", apply: (n) => n.command((a) => ih(a.state.selection.$from.index(0), e)(a)) })), ...[["row", "Append row"], ["column", "Append column"]].map(([e, t]) => ({ id: "tableAppend:" + e, label: t, glyph: "＋", group: "Table", hint: "Add at the bottom or right edge of this table", requires: "table", grow: e, apply: (n) => n.command(_h(e)) })), ...Jo.map((e) => ({ id: "callout:" + e, label: e[0].toUpperCase() + e.slice(1) + " callout", glyph: "!", group: "Block actions", hint: "Change this callout’s style", requires: "callout", apply: (t) => t.updateAttributes("callout", { tone: e }) })), ...[["tableRowBefore", "Insert row above", "addRowBefore", "row"], ["tableRowAfter", "Insert row below", "addRowAfter", "row"], ["tableColumnBefore", "Insert column before", "addColumnBefore", "column"], ["tableColumnAfter", "Insert column after", "addColumnAfter", "column"], ["tableDeleteRow", "Delete row", "deleteRow"], ["tableDeleteColumn", "Delete column", "deleteColumn"], ["tableToggleHeading", "Toggle heading cells", "toggleHeaderCell"], ["tableSplit", "Split cell", "splitCell"]].map(([e, t, n, a]) => ({ id: e, label: t, glyph: "▦", group: "Table", hint: "Edit the table at the cursor", requires: "table", grow: a, danger: t.startsWith("Delete"), apply: (o) => o[n]() })), ...[["auto", "Automatic", null], ["on", "Pin when possible", !0], ["off", "Scroll with the table", !1]].map(([e, t, n]) => ({ id: "tablePin:" + e, label: t, glyph: "▦", group: "Table", hint: "Pin the first column for readers on small screens", requires: "table", pinFirstColumn: n, apply: (a) => a.command(({ state: o, tr: r, dispatch: i }) => {
  const s = ja(o);
  return s ? (i && s.table.attrs.pinFirstColumn !== n && r.setNodeAttribute(s.tablePos, "pinFirstColumn", n), !0) : !1;
}) })), { id: "tableMerge", label: "Merge selected cells", glyph: "▦", group: "Table", hint: "Merge a rectangular cell selection", requires: "table", apply: (e) => e.command(({ state: t, dispatch: n }) => os(t, n)) }, ...[["right", "Merge with cell to right"], ["below", "Merge with cell below"]].map(([e, t]) => ({ id: "tableMerge:" + e, label: t, glyph: "▦", group: "Table", hint: "Merge an adjacent cell and keep all text", requires: "table", apply: (n) => n.command(Eh(e)) })), { id: "imageDetails", label: "Image details", glyph: "▧", group: "Block actions", hint: "Edit image, alternative text, caption, and size", requires: "image", external: "imageDetails" }, ...["file", "video", "gallery"].map((e) => ({ id: e + "Details", label: e === "file" ? "File details" : e === "gallery" ? "Gallery details" : "Video details", glyph: e === "file" ? "⇩" : e === "gallery" ? "▥" : "▶", group: "Block actions", hint: "Replace this " + e + " or edit its details", requires: e, external: e + "Details" })), { id: "undo", label: "Undo", glyph: "↶", group: "History", hint: "Undo your last edit", apply: (e) => e.undo() }, { id: "redo", label: "Redo", glyph: "↷", group: "History", hint: "Redo your last undone edit", apply: (e) => e.redo() }, { id: "find", label: "Find and replace", glyph: "⌕", group: "Editor", hint: "Search and replace document content", keywords: "search", external: "find" }], wh = new Map(cs.map((e) => [e.id, e]));
function ds(e) {
  return ss(e).map((t) => ({ id: "dynamic:" + t.name, label: t.label, glyph: t.glyph || "▦", group: "Blocks", hint: t.description || "Insert live content", keywords: t.keywords || "", apply: (n) => n.command(gh(t.name)) }));
}
const Ue = (e, t = null) => wh.get(e) || ds(t).find((n) => n.id === e);
function kh(e = "", t = null) {
  const n = e.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return [...cs, ...ds(t)].filter((a) => {
    const o = a.id.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[:_-]/g, " "), r = /^heading([234])$/.exec(a.id), i = r ? " h" + r[1] + " heading " + r[1] : "", s = (a.label + " " + a.group + " " + a.hint + " " + a.id + " " + o + " " + i + " " + (a.keywords || "")).toLowerCase();
    return n.every((l) => s.includes(l));
  });
}
const vh = { slash: ["Blocks"], selection: ["Formatting", "Text color", "Highlight", "Writing"], toolbar: ["Blocks", "Formatting", "Text color", "Highlight", "Alignment", "Writing", "Symbols", "History", "Editor"], symbols: ["Symbols"] };
function hs(e, t = "", n = null) {
  const a = vh[e] || [];
  return kh(t, n).filter((o) => a.includes(o.group));
}
function Ot(e, t = null) {
  return { bookmark: e.selection.getBookmark(), range: t ? { ...t } : null };
}
function Nr(e, t) {
  return !e || !t.docChanged ? e : { ...e, bookmark: e.bookmark.map(t.mapping), range: e.range ? { from: t.mapping.map(e.range.from, -1), to: t.mapping.map(e.range.to, 1) } : null };
}
function Ao(e, t) {
  return t ? e.command(({ tr: n }) => (n.setSelection(t.bookmark.resolve(n.doc)), t.range && t.range.to > t.range.from && n.delete(t.range.from, t.range.to), !0)) : e;
}
function ja(e) {
  const t = e.selection.$anchorCell || e.selection.$from;
  let n, a, o;
  for (let r = t.depth; r > 0; r--)
    t.node(r).type.name === "table" && (n = t.before(r), a = t.node(r)), ["tableCell", "tableHeader"].includes(t.node(r).type.name) && (o = t.before(r));
  return e.selection.$anchorCell && (o = t.pos), a && o !== void 0 ? { table: a, tablePos: n, cellPos: o } : null;
}
function _h(e) {
  return (t) => {
    const n = ja(t.state);
    return !!n && dh(n.tablePos, e)(t);
  };
}
function Eh(e) {
  return (t) => {
    const n = ja(t.state);
    return !!n && ch(n.tablePos, n.cellPos, e)(t);
  };
}
function Ch(e, t, n) {
  var a, o;
  if (e.id === "blockDuplicate") {
    const r = t.doc.maybeChild(t.selection.$from.index(0));
    if ((r == null ? void 0 : r.type.name) === "dynamicBlock" && !Qo(n, r.attrs.name, t.doc)) return !1;
  }
  if (e.requires === "table") {
    const r = ja(t);
    if (!r || e.grow && !La(r.table, e.grow)) return !1;
  } else if (e.requires) {
    let r = ((a = t.selection.node) == null ? void 0 : a.type.name) === e.requires;
    for (let i = t.selection.$from.depth; i > 0; i--) t.selection.$from.node(i).type.name === e.requires && (r = !0);
    if (((o = t.doc.child(t.selection.$from.index(0))) == null ? void 0 : o.type.name) === e.requires && (r = !0), !r) return !1;
  }
  return !0;
}
function ut(e, t, n = null) {
  const a = Ue(t, e);
  if (!e || !a || !e.isEditable) return !1;
  let o = Ao(e.can().chain(), n).command(({ state: r }) => Ch(a, r, e));
  return a.external === "link" ? a.apply(o, { href: "https://example.test" }).run() : a.external ? o.run() : a.apply(o, {}).run();
}
function Ah(e, t, n = null) {
  if (ut(e, t, n)) return "";
  const a = Ue(t, e);
  return t.startsWith("dynamic:") && en(e, t.slice(8)) && !Qo(e, t.slice(8)) ? "This document already contains the maximum number of " + a.label.toLowerCase() + " blocks" : (a == null ? void 0 : a.requires) === "table" ? "Select the relevant table cells first; grid limits also apply" : a != null && a.requires ? "Place the cursor in an " + a.requires + " block" : ["upperCase", "lowerCase", "titleCase"].includes(t) ? "Select text or place the cursor in text that can change case" : "Unavailable for this selection";
}
function Rt(e, t, n = null, a = {}, o = { focus: !0 }) {
  const r = Ue(t, e);
  if (!ut(e, t, n) || r.external && !r.apply || r.external === "link" && !a.href) return !1;
  if (["undo", "redo"].includes(t) && (n != null && n.range) && n.range.to > n.range.from) {
    Ao(e.chain(), n).command(({ tr: h }) => (h.setMeta("addToHistory", !1), !0)).run();
    const s = e.state.doc, l = t === "undo" ? Js : Xs;
    let c = l(e.state), d = !1;
    for (; c-- > 0; ) {
      const h = l(e.state);
      if (!e.commands[t]() || (d = !0, !s.eq(e.state.doc) || l(e.state) >= h)) break;
    }
    return o.focus !== !1 && e.commands.focus(), d;
  }
  let i = Ao(e.chain(), n);
  return o.focus !== !1 && (i = i.focus()), r.apply(i, a).command(({ tr: s }) => (["undo", "redo"].includes(t) || ze(s), !0)).run();
}
class xh extends Zi {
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
          const f = _e.get(this.node).findCell(p - c - 1);
          this.row = f.top, this.column = f.left, this.positionHandles();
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
    const t = _e.get(this.node);
    this.row = Math.min(this.row, t.height - 1), this.column = Math.min(this.column, t.width - 1);
    const n = this.dom.getBoundingClientRect(), a = (c = this.table.rows[this.row]) == null ? void 0 : c.getBoundingClientRect();
    a && (this.rowHandle.style.top = a.top - n.top + Math.max(0, (a.height - 24) / 2) + "px");
    let o = 0;
    for (const h of ((d = this.table.rows[0]) == null ? void 0 : d.cells) || []) {
      const p = h.colSpan || 1;
      if (this.column >= o && this.column < o + p) {
        const f = h.getBoundingClientRect(), m = f.left + f.width * (this.column - o + 0.5) / p - n.left;
        this.colHandle.style.left = m - 12 + "px", this.colHandle.style.visibility = m < 0 || m > this.viewport.clientWidth ? "hidden" : "";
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
    this.rowHandle.disabled = this.colHandle.disabled = this.cellHandle.disabled = !this.view.editable, this.addRow.disabled = !this.view.editable || !La(this.node, "row"), this.addColumn.disabled = !this.view.editable || !La(this.node, "column");
  }
  grow(t) {
    const n = this.getPos();
    if (typeof n != "number") return;
    const a = Co(this.view.state, n, t, 0), o = Ot({ ...this.view.state, selection: a });
    Rt(this.editor, "tableAppend:" + t, o);
  }
  openAxis(t) {
    this.axis = t;
    const n = this.getPos();
    if (typeof n != "number") return;
    const a = Co(this.view.state, n, t, t === "row" ? this.row : this.column);
    if (!a) return;
    this.view.dispatch(this.view.state.tr.setSelection(a));
    const o = t === "row" ? this.rowHandle : this.colHandle, r = t === "row" ? ["tableRowBefore", "tableRowAfter", "tableToggleHeading", "tableDeleteRow"] : ["tableColumnBefore", "tableColumnAfter", "tableToggleHeading", "tableDeleteColumn"];
    t === "column" && r.push("tablePin:auto", "tablePin:on", "tablePin:off"), this.openMenu(o, t === "row" ? "Row actions" : "Column actions", r, t);
  }
  openCell(t) {
    if (this.axis = "cell", typeof this.getPos() != "number") return;
    const a = uh(this.view.state, this.cellPos);
    a && (this.view.dispatch(this.view.state.tr.setSelection(a)), this.openMenu(this.cellHandle, "Cell actions", ["tableMerge", "tableMerge:right", "tableMerge:below", "tableSplit"], null, t));
  }
  openMenu(t, n, a, o, r) {
    var d;
    this.menu.replaceChildren(), this.menu.setAttribute("aria-label", n);
    const i = Ot(this.view.state);
    for (const h of a) {
      const p = Ue(h), f = document.createElement("button");
      if (f.type = "button", f.textContent = p.label, "pinFirstColumn" in p) {
        if (p.pinFirstColumn === null) {
          const m = document.createElement("span");
          m.className = "context-menu-label menu-section", m.textContent = "First column for readers", this.menu.append(m);
        }
        f.setAttribute("role", "menuitemradio"), f.setAttribute("aria-label", "First column for readers: " + p.label), f.setAttribute("aria-checked", String(this.node.attrs.pinFirstColumn === p.pinFirstColumn));
      } else f.setAttribute("role", "menuitem");
      f.className = p.danger ? "danger-action" : "", f.disabled = !ut(this.editor, h, i), f.addEventListener("click", () => {
        this.menu.hidePopover(), this.view.editable && (Rt(this.editor, h, i), this.view.focus());
      }), this.menu.append(f);
    }
    this.menu.onkeydown = (h) => {
      var m;
      const p = [...this.menu.querySelectorAll("button:not(:disabled)")], f = p.indexOf(document.activeElement);
      (h.key === "ArrowDown" || h.key === "ArrowUp") && (h.preventDefault(), (m = p[(f + (h.key === "ArrowDown" ? 1 : -1) + p.length) % p.length]) == null || m.focus()), h.key === "Escape" && (this.menu.hidePopover(), t.focus());
    };
    const s = r || t.getBoundingClientRect();
    this.menu.showPopover();
    const { x: l, y: c } = cn(s, this.menu.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight });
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
const Dh = es.extend({ addAttributes() {
  var e;
  return { ...(e = this.parent) == null ? void 0 : e.call(this), pinFirstColumn: { default: null, parseHTML: (t) => {
    const n = t.dataset.pinFirstColumn;
    return n === "true" || n === "false" ? n === "true" : null;
  }, renderHTML: ({ pinFirstColumn: t }) => typeof t == "boolean" ? { "data-pin-first-column": String(t) } : {} } };
}, addNodeView() {
  return ({ node: e, view: t, HTMLAttributes: n, getPos: a, editor: o }) => new xh(e, this.options.cellMinWidth, t, n, a, o);
} }), Bh = Ye.create({ name: "tableInteraction", addProseMirrorPlugins() {
  return [new je({ props: { attributes: (e) => {
    var t;
    return { class: (t = lt.getState(e)) != null && t.dragging ? "is-resizing-table" : "" };
  }, decorations: (e) => {
    const t = e.selection;
    if (!(t instanceof ye) || !t.isRowSelection()) return null;
    const n = /* @__PURE__ */ new Map();
    return t.forEachCell((a, o) => {
      const r = e.doc.resolve(o), i = r.before(r.depth);
      n.set(i, r.parent);
    }), bt.create(e.doc, [...n].map(([a, o]) => Pt.node(a, a + o.nodeSize, { class: "table-selected-row" })));
  } } })];
} }), Fn = 20;
function Gt(e, t = Mo) {
  if (!e || !Array.isArray(e.images) || !e.images.length || e.images.length > Fn || !["grid", "slideshow"].includes(e.layout ?? "grid") || ![2, 3, 4].includes(e.columns ?? 3) || typeof (e.lightbox ?? !0) != "boolean" || e.galleryId != null && (typeof e.galleryId != "string" || !/^[a-f0-9]{32}$/.test(e.galleryId))) return null;
  const n = [];
  for (const a of e.images) {
    if (!a || !t(a.src) || typeof (a.alt ?? "") != "string" || Array.from(a.alt ?? "").length > 500 || typeof (a.caption ?? "") != "string" || Array.from(a.caption ?? "").length > 1e3) return null;
    n.push({ src: a.src, alt: a.alt ?? "", caption: a.caption ?? "" });
  }
  return { images: n, layout: e.layout ?? "grid", columns: e.columns ?? 3, lightbox: e.lightbox ?? !0, ...e.galleryId != null ? { galleryId: e.galleryId } : {} };
}
function Sh(e, t, n) {
  const a = document.createElement("figure");
  a.className = "content-gallery editor-gallery", a.contentEditable = "false";
  let o = null, r = 0, i = !1, s = null;
  function l(d, h = "", p = !1) {
    if (a.replaceChildren(), !d) {
      a.textContent = "Gallery unavailable";
      return;
    }
    a.dataset.columns = d.columns, a.dataset.galleryLayout = d.layout, d.galleryId ? a.dataset.galleryId = d.galleryId : delete a.dataset.galleryId;
    const f = document.createElement("p");
    f.className = "editor-gallery-label", f.textContent = (h ? h + " · " : "") + (d.galleryId ? "Shared gallery · " : "") + d.images.length + " images · " + (d.layout === "slideshow" ? "Slideshow" : "Grid") + (d.lightbox ? " · Lightbox" : "") + (p ? " · Saved preview" : "");
    const m = document.createElement("div");
    m.className = "gallery-items";
    for (const F of d.images.slice(0, 6)) {
      const g = document.createElement("figure");
      g.className = "gallery-item";
      const y = document.createElement("img");
      y.src = F.src, y.alt = F.alt, y.loading = "lazy", y.decoding = "async", g.append(y), m.append(g);
    }
    if (d.images.length > 6) {
      const F = document.createElement("span");
      F.className = "editor-gallery-more", F.textContent = "+" + (d.images.length - 6) + " more images", m.append(F);
    }
    a.append(f, m);
  }
  function c(d) {
    const h = Gt(d.attrs, t), p = JSON.stringify(h);
    if (p === o) return;
    o = p;
    const f = ++r;
    if (s == null || s.abort(), l(h), !(h != null && h.galleryId) || typeof n != "function") return;
    s = new AbortController();
    const m = s.signal;
    Promise.resolve().then(() => i || f !== r || m.aborted ? null : n(h.galleryId, { signal: m })).then((F) => {
      if (i || f !== r || m.aborted) return;
      const g = Gt({ ...F, galleryId: h.galleryId }, t);
      g ? l(g, typeof F.name == "string" ? F.name : "") : l(h, "", !0);
    }).catch(() => {
      !i && f === r && !m.aborted && l(h, "", !0);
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
const Mh = xe.create({ name: "gallery", group: "rootBlock", atom: !0, selectable: !0, addOptions() {
  return { isImageSource: Mo, resolveGallery: null };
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
    return Gt({ images: t, layout: e.dataset.galleryLayout || "grid", columns: Number(e.dataset.columns || 3), lightbox: e.dataset.galleryLightbox !== "false", galleryId: e.dataset.galleryId || null }, this.options.isImageSource) || !1;
  } }];
}, renderHTML({ node: e }) {
  const t = Gt(e.attrs, this.options.isImageSource);
  return ["figure", { class: "content-gallery", "data-type": "gallery", "data-columns": (t == null ? void 0 : t.columns) || 3, "data-gallery-layout": (t == null ? void 0 : t.layout) || "grid", "data-gallery-lightbox": String((t == null ? void 0 : t.lightbox) ?? !0), ...t != null && t.galleryId ? { "data-gallery-id": t.galleryId } : {} }, ["div", { class: "gallery-items" }, ...((t == null ? void 0 : t.images) || []).map((n, a) => ["figure", { class: "gallery-item", "data-gallery-source": n.src }, ...t.lightbox ? [["a", { href: n.src, "aria-label": n.alt ? "Open " + n.alt : "Open image " + (a + 1) }, ["img", { src: n.src, alt: n.alt, loading: "lazy", decoding: "async" }]]] : [["img", { src: n.src, alt: n.alt, loading: "lazy", decoding: "async" }]], ...n.caption ? [["figcaption", n.caption]] : []])]];
}, addNodeView() {
  return ({ node: e }) => {
    const t = Sh(e, this.options.isImageSource, this.options.resolveGallery), n = this.storage.previews;
    return n.add(t.refresh), { ...t, destroy() {
      n.delete(t.refresh), t.destroy();
    } };
  };
} });
function Th(e, t) {
  var a;
  if (typeof t != "string" || !/^[a-f0-9]{32}$/.test(t)) return 0;
  let n = 0;
  for (const o of ((a = e == null ? void 0 : e.storage.gallery) == null ? void 0 : a.previews) || []) o(t) && n++;
  return n;
}
function Zo(e, t) {
  var a;
  const n = ((a = e == null ? void 0 : e.extensionManager.extensions.find((o) => o.name === "gallery")) == null ? void 0 : a.options.isImageSource) || Mo;
  return Gt(t, n);
}
function ps(e, t, n = null) {
  return ({ editor: a, state: o, tr: r, dispatch: i }) => {
    const s = Zo(a, e);
    if ((a == null ? void 0 : a.isEditable) === !1 || !o.schema.nodes.gallery || !s || !t || !Number.isInteger(t.from) || !Number.isInteger(t.to) || t.from < 0 || t.to < t.from || t.to > o.doc.content.size) return !1;
    if (i) {
      const l = ei.create({ schema: o.schema, doc: r.doc, selection: r.selection }).tr;
      l.delete(t.from, t.to);
      const c = o.schema.nodes.gallery.create(s), d = o.schema.nodes.paragraph.create();
      if (!An(l, [c, d]) || n && !n({ ...l.doc.toJSON(), version: 1 })) return !1;
      for (const h of l.steps) r.step(h);
      r.setSelection(l.selection.getBookmark().resolve(r.doc)).scrollIntoView(), i(ze(r));
    }
    return !0;
  };
}
function ms(e, t, n = null) {
  return ({ editor: a, state: o, tr: r, dispatch: i }) => {
    if ((a == null ? void 0 : a.isEditable) === !1 || !Number.isInteger(e) || e < 0 || e >= o.doc.childCount || o.doc.child(e).type.name !== "gallery") return !1;
    const s = Zo(a, { ...o.doc.child(e).attrs, ...t });
    if (!s || JSON.stringify(s) === JSON.stringify(o.doc.child(e).attrs)) return !1;
    if (i) {
      let l = 0;
      for (let d = 0; d < e; d++) l += o.doc.child(d).nodeSize;
      const c = new So(r.doc).setNodeMarkup(l, null, s);
      if (n && !n({ ...c.doc.toJSON(), version: 1 })) return !1;
      for (const d of c.steps) r.step(d);
      i(ze(r));
    }
    return !0;
  };
}
function fs(e, t, n = null) {
  return ({ editor: a, state: o, tr: r, dispatch: i }) => {
    const s = Number.isInteger(e) && e >= 0 && e < o.doc.content.size ? o.doc.nodeAt(e) : null;
    if ((a == null ? void 0 : a.isEditable) === !1 || (s == null ? void 0 : s.type.name) !== "gallery") return !1;
    const l = Zo(a, { ...s.attrs, ...t });
    if (!l || JSON.stringify(l) === JSON.stringify(s.attrs)) return !1;
    if (i) {
      const c = new So(r.doc).setNodeMarkup(e, null, l);
      if (n && !n({ ...c.doc.toJSON(), version: 1 })) return !1;
      for (const d of c.steps) r.step(d);
      i(ze(r));
    }
    return !0;
  };
}
const Wt = new pt("documentSearch");
function gs(e, t, n = !1, a = !1) {
  const o = [];
  let r = !1;
  if (!t || t.length > 200) return { matches: o, limited: r };
  const i = t.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&"), s = new RegExp(i, n ? "gu" : "giu");
  return e.descendants((l, c) => {
    if (r) return !1;
    if (!l.isTextblock) return;
    const d = l.textBetween(0, l.content.size, "", "￼");
    for (const h of d.matchAll(s)) {
      const p = h.index, f = p + h[0].length;
      if (!(a && (/[\p{L}\p{M}\p{N}_]$/u.test(d.slice(Math.max(0, p - 2), p)) || /^[\p{L}\p{M}\p{N}_]/u.test(d.slice(f, f + 2))))) {
        if (o.length === 5e3) {
          r = !0;
          break;
        }
        o.push({ from: c + 1 + p, to: c + 1 + f });
      }
    }
    return !1;
  }), { matches: o, limited: r };
}
const Lh = Ye.create({ name: "documentSearch", addProseMirrorPlugins() {
  return [new je({ key: Wt, state: { init: () => ({ query: "", caseSensitive: !1, wholeWord: !1, index: 0, matches: [], limited: !1 }), apply(e, t) {
    const n = e.getMeta(Wt);
    if (!e.docChanged && !n) return t;
    const a = { ...t, ...n };
    return (e.docChanged || (n == null ? void 0 : n.query) !== void 0 || (n == null ? void 0 : n.caseSensitive) !== void 0 || (n == null ? void 0 : n.wholeWord) !== void 0) && Object.assign(a, gs(e.doc, a.query, a.caseSensitive, a.wholeWord)), a.index = a.matches.length ? (a.index % a.matches.length + a.matches.length) % a.matches.length : 0, a;
  } }, props: { decorations(e) {
    const t = Wt.getState(e);
    return bt.create(e.doc, t.matches.map((n, a) => Pt.inline(n.from, n.to, { class: "search-match" + (a === t.index ? " search-current" : "") })));
  } } })];
} });
function eo(e, t = !1) {
  return ({ state: n, tr: a, dispatch: o }) => {
    if (!Wt.getState(n)) return !1;
    if (a.setMeta(Wt, e).setMeta("addToHistory", !1), t) {
      const r = { ...Wt.getState(n), ...e }, { matches: i } = gs(n.doc, r.query, r.caseSensitive, r.wholeWord), s = i.length ? (r.index % i.length + i.length) % i.length : 0, l = i[s];
      l && a.setSelection(ge.create(a.doc, l.from, l.to)).scrollIntoView();
    }
    return o && o(a), !0;
  };
}
function Rh(e, t = !1) {
  return ({ state: n, tr: a, dispatch: o }) => {
    var s;
    const r = Wt.getState(n);
    if (!(r != null && r.matches.length) || r.limited || e.length > 1e3) return !1;
    const i = t ? r.matches : [r.matches[r.index]];
    if (o) {
      for (const l of [...i].reverse()) {
        const c = ((s = n.doc.resolve(l.from).nodeAfter) == null ? void 0 : s.marks) || [];
        a.replaceWith(l.from, l.to, e ? n.schema.text(e, c) : []);
      }
      a.setSelection(ge.near(a.doc.resolve(Math.min(i[0].from + e.length, a.doc.content.size)))).scrollIntoView(), o(ze(a));
    }
    return !0;
  };
}
const xo = "(paragraph | heading | bulletList | orderedList | taskList | blockquote | codeBlock)+", zr = "paragraph (paragraph | bulletList | orderedList | taskList)*", Ph = Ye.create({ name: "trailingNodeOnEdit", addProseMirrorPlugins() {
  return [new je({ filterTransaction(e) {
    return e.docChanged || e.setMeta("skipTrailingNode", !0), !0;
  } })];
} }), Hh = xe.create({ name: "callout", group: "block", content: xo, defining: !0, isolating: !0, addAttributes() {
  return { tone: { default: "info", parseHTML: (e) => Jo.includes(e.dataset.tone) ? e.dataset.tone : "info", renderHTML: (e) => ({ "data-tone": e.tone }) } };
}, parseHTML() {
  return [{ tag: "aside[data-tone]" }];
}, renderHTML({ HTMLAttributes: e }) {
  return ["aside", Te(e, { class: "content-callout" }), 0];
} });
function Ih({ isImageSource: e, isFileSource: t, resolveGallery: n, customBlocks: a = [], mediaDetailsKinds: o = [] } = {}) {
  return [xe.create({ name: "doc", topNode: !0, content: "(block | rootBlock | composerRoot)+" }), Cc.configure({ document: !1, heading: { levels: [1, 2, 3, 4] }, listItem: !1, link: { openOnClick: !1, autolink: !1, defaultProtocol: "https" } }), Ph, jo.extend({ content: zr }), Ri, Li.extend({ content: zr }).configure({ nested: !0, HTMLAttributes: { "data-type": "taskItem" }, a11y: { checkboxLabel: (r) => "Complete task: " + (r.textContent || "Untitled task") } }), Nd.configure({ table: !1, tableCell: !1, tableHeader: !1 }), Dh.configure({ resizable: !0, renderWrapper: !0, cellMinWidth: 100, handleWidth: 6 }), Bh, Yi.extend({ content: xo }), Qi.extend({ content: xo }), yh.configure({ customBlocks: a }), ...Zd.map((r) => ["section", "column"].includes(r.name) ? r.configure({ mediaDetailsKinds: o }) : r), Qs.configure(t ? { isFileSource: t } : {}), Ys, Mh.configure({ ...e ? { isImageSource: e } : {}, resolveGallery: n }), Hh, eh, th, nh, ah, Zs.configure(e ? { isImageSource: e } : {}), Lh, sh];
}
const Nh = () => ({ version: 1, type: "doc", content: [{ type: "paragraph" }] });
function zh({ document: e = Nh(), isImageSource: t, isFileSource: n, resolveGallery: a, customBlocks: o = [], mediaDetailsKinds: r = [], placeholder: i = "Write something, / for blocks, : for emoji…", ...s } = {}) {
  return new $s({ ...s, content: e, extensions: [...Ih({ isImageSource: t, isFileSource: n, resolveGallery: a, customBlocks: o, mediaDetailsKinds: r }), Ml.configure({ placeholder: i })] });
}
function Oh(e) {
  return { ...e.getJSON(), version: 1 };
}
const Or = (e) => e.caption || e.alt || "[Image]", Wh = { image: ({ node: e }) => Or(e.attrs), gallery: ({ node: e }) => e.attrs.images.map(Or).join(`
`), file: ({ node: e }) => e.attrs.title || e.attrs.name || "[PDF document]", video: ({ node: e }) => e.attrs.caption || e.attrs.title || "[Video]", button: ({ node: e }) => e.attrs.label, linkCard: ({ node: e }) => [e.attrs.title, e.attrs.description].join(`
`), embed: ({ node: e }) => e.attrs.url ? e.attrs.title : "", dynamicBlock: () => "", hardBreak: () => `
` };
function qh(e) {
  var o;
  const t = [];
  return e.state.doc.descendants((r, i) => {
    r.type.name === "heading" && t.push({ title: r.textContent || "Untitled heading", level: r.attrs.level, pos: i });
  }), { words: ((o = e.getText({ textSerializers: Wh }).match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)) == null ? void 0 : o.length) ?? 0, outline: t };
}
function jh(e, t) {
  const n = e.findIndex((a) => t < (a.top + a.bottom) / 2);
  return n < 0 ? e.length : n;
}
class Gh {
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
    this.keyboard || (this.boundary = jh(t, this.y));
    const o = this.boundary, r = t[o - 1], i = t[o], s = r && i ? (r.bottom + i.top) / 2 : i ? i.top - 5 : r.bottom + 5;
    this.valid = a, this.update({ source: this.source, top: s - n.top, showLine: a && o !== this.source && o !== this.source + 1, label: this.label, x: this.x, y: this.y, keyboard: this.keyboard });
  }
  finish(t) {
    var l, c;
    if (!this.handle) return;
    const { source: n, boundary: a, started: o, valid: r, handle: i, keyboard: s } = this;
    if (this.editor.off("transaction", this.transaction), window.removeEventListener("pointermove", this.move), window.removeEventListener("pointerup", this.up), window.removeEventListener("pointercancel", this.cancel), window.removeEventListener("keydown", this.key, !0), window.removeEventListener("blur", this.cancel), cancelAnimationFrame(this.frame), !s && i.hasPointerCapture(this.pointerId) && i.releasePointerCapture(this.pointerId), (l = this.element) == null || l.classList.remove("block-being-dragged"), document.body.classList.remove("is-dragging-block"), this.handle = null, this.element = null, this.started = !1, this.update(null), this.suppressClick = o && !s, o) {
      const d = t && r && this.editor.isEditable && this.editor.commands.command(oh(n, a));
      this.announce(d ? "Block moved to position " + (a > n ? a : a + 1) + "." : "Block move cancelled."), s && ((c = this.host.querySelectorAll(".block-grip")[d ? a > n ? a - 1 : a : n]) == null || c.focus());
    }
  }
  destroy() {
    this.finish(!1);
  }
}
var Uh = U('<div class="block-drop-line" aria-hidden="true"></div>'), Kh = U('<div class="block-drag-preview" aria-hidden="true"> </div>'), Vh = U('<div><button type="button" class="block-add" title="Add a block">＋</button> <button type="button" class="block-grip" title="Drag to move · Click for settings" aria-haspopup="menu">⠿</button></div>'), Un = U('<button type="button" role="menuitem"> </button>'), Jh = U('<button type="button" role="menuitem">‹ Back</button> <span class="context-menu-label menu-section">Turn into</span> <!>', 1), Xh = U('<button type="button" role="menuitem">Turn into<span aria-hidden="true">›</span></button>'), Yh = U('<button type="button" role="menuitem">Save as pattern<span aria-hidden="true">▣</span></button>'), Qh = U('<button type="button" role="menuitem"> <span aria-hidden="true"> </span></button>'), Zh = U('<span class="context-menu-label menu-section">Callout style</span> <!>', 1), $h = U('<span class="context-menu-label"> </span> <!> <!> <!> <!> <!> <!>', 1), ep = U('<span class="block-announcement">Drag to move. Click for settings. Press Space to pick up, use arrow keys, then Space to drop. Escape cancels.</span> <span class="block-announcement" role="status" aria-live="polite"> </span> <!> <!> <!> <div class="block-context-menu" popover="auto" role="menu" aria-label="Block settings" tabindex="-1"><!></div>', 1);
function tp(e, t) {
  const n = Tn();
  dt(t, !0);
  let a = fe(t, "onmedia", 3, null), o = fe(t, "onpattern", 3, null);
  const r = n + "-block-drag-help";
  let i = G([]), s = G(-1), l = G(-1), c = G(!1), d = G(0), h = G(0), p = G(!1), f = G([]), m = G(null), F = G(""), g, y, b;
  const x = { section: "Section", columns: "Columns", button: "Button", linkCard: "Link card", embed: "Embed", image: "Image", file: "File", video: "Video", paragraph: "Text", heading: "Heading", table: "Table", callout: "Callout", bulletList: "Bullet list", orderedList: "Numbered list", taskList: "Checklist", blockquote: "Quote", codeBlock: "Code", horizontalRule: "Divider" }, v = ["blockAfter", "blockDuplicate", "blockRemove"], S = le(() => u(i).find((I) => I.index === u(l)));
  function J(I) {
    let V = 0;
    for (let me = 0; me < I; me++) V += t.editor.state.doc.child(me).nodeSize;
    return Ot({ ...t.editor.state, selection: pn.create(t.editor.state.doc, V) });
  }
  function K(I, V) {
    t.locked || (Rt(t.editor, "blockAfter", J(V.index)), t.onblocks(I));
  }
  async function A(I, V) {
    var me;
    if (!(g != null && g.started)) {
      if (g != null && g.suppressClick) {
        g.suppressClick = !1;
        return;
      }
      w(l, V.index, !0), w(p, !1), w(f, as.filter(([ve]) => ut(t.editor, "convert:" + ve, J(u(l))))), b = I.currentTarget.getBoundingClientRect(), await $n(), y.showPopover(), ((ve) => {
        w(d, ve.x, !0), w(h, ve.y, !0);
      })(cn(b, y.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight })), (me = y.querySelector('[role="menuitem"]:not(:disabled)')) == null || me.focus();
    }
  }
  async function E() {
    var I;
    w(p, !0), await $n(), ((V) => {
      w(d, V.x, !0), w(h, V.y, !0);
    })(cn(b, y.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight })), (I = y.querySelector('[role="menuitem"]')) == null || I.focus();
  }
  function R(I) {
    y.hidePopover(), t.locked || Rt(t.editor, "convert:" + I, J(u(l)));
  }
  function _(I, V) {
    I.key === " " && !(g != null && g.started) && !t.locked && (g == null || g.start(I, V.index, V.label, !0));
  }
  function ee(I) {
    y.hidePopover(), t.locked || Rt(t.editor, I, J(u(l)));
  }
  function W(I) {
    y.hidePopover(), !t.locked && u(S) && Rt(t.editor, "callout:" + I, J(u(l)));
  }
  function ie(I) {
    var ve;
    const V = [...y.querySelectorAll('[role="menuitem"]:not(:disabled)')], me = V.indexOf(window.document.activeElement);
    (I.key === "ArrowDown" || I.key === "ArrowUp") && (I.preventDefault(), (ve = V[(me + (I.key === "ArrowDown" ? 1 : -1) + V.length) % V.length]) == null || ve.focus());
  }
  tn(() => {
    const I = t.editor.view.dom.closest(".tiptap-host");
    g = new Gh(t.editor, I, (P) => {
      w(m, P);
    }, (P) => {
      w(F, P, !0);
    });
    let V;
    function me() {
      const P = I.getBoundingClientRect(), O = [];
      t.editor.state.doc.forEach((H, de, ce) => {
        const Fe = t.editor.view.nodeDOM(de);
        if (!(Fe instanceof HTMLElement)) return;
        const Pe = Fe.getBoundingClientRect();
        O.push({ index: ce, pos: de, type: H.type.name, label: H.type.name === "dynamicBlock" ? fh(t.editor, H) : x[H.type.name] || "Block", top: Pe.top - P.top + (H.type.name === "table" ? -24 : 1) });
      }), w(i, O);
    }
    const ve = () => {
      cancelAnimationFrame(V), V = requestAnimationFrame(me);
    }, Oe = (P) => {
      var ce;
      if (u(m) || u(c) || P.target.closest(".block-gutter")) return;
      const O = I.getBoundingClientRect(), H = P.clientY - O.top;
      let de = -1;
      for (let Fe = 0; Fe < u(i).length; Fe++) {
        const Pe = ((ce = u(i)[Fe + 1]) == null ? void 0 : ce.top) ?? I.offsetHeight;
        if (H >= u(i)[Fe].top - 5 && H < Pe) {
          de = u(i)[Fe].index;
          break;
        }
      }
      w(s, de, !0);
    }, qe = () => {
      u(c) || w(s, -1);
    }, Re = (P) => {
      u(c) && !y.contains(P.target) && y.hidePopover();
    }, Ce = new ResizeObserver(ve);
    return Ce.observe(t.editor.view.dom), t.editor.on("transaction", ve), I.addEventListener("pointermove", Oe), I.addEventListener("pointerleave", qe), window.addEventListener("resize", ve), window.addEventListener("scroll", Re, !0), ve(), () => {
      g.destroy(), Ce.disconnect(), cancelAnimationFrame(V), t.editor.off("transaction", ve), I.removeEventListener("pointermove", Oe), I.removeEventListener("pointerleave", qe), window.removeEventListener("resize", ve), window.removeEventListener("scroll", Re, !0);
    };
  });
  var ue = ep(), we = $e(ue), pe = k(we, 2), ne = Y(pe, !0), Ee = k(pe, 2);
  {
    var We = (I) => {
      var V = Uh();
      let me;
      Z(() => me = Ft(V, "", me, { top: `${u(m).top ?? ""}px` })), N(I, V);
    };
    be(Ee, (I) => {
      var V;
      (V = u(m)) != null && V.showLine && I(We);
    });
  }
  var nt = k(Ee, 2);
  {
    var ot = (I) => {
      var V = Kh();
      let me;
      var ve = Y(V);
      Z((Oe) => {
        me = Ft(V, "", me, { left: Oe, top: `${u(m).y + 16}px` }), X(ve, `⠿ ${u(m).label ?? ""}`);
      }, [() => `${Math.min(u(m).x + 16, window.innerWidth - 160)}px`]), N(I, V);
    };
    be(nt, (I) => {
      u(m) && !u(m).keyboard && I(ot);
    });
  }
  var Qe = k(nt, 2);
  Je(Qe, 17, () => u(i), (I) => I.index, (I, V) => {
    var me = Vh();
    let ve, Oe;
    var qe = L(me), Re = k(qe, 2);
    Z(() => {
      var Ce;
      ve = qt(me, 1, "block-gutter", null, ve, { revealed: u(s) === u(V).index || u(c) && u(l) === u(V).index || ((Ce = u(m)) == null ? void 0 : Ce.source) === u(V).index }), Oe = Ft(me, "", Oe, { top: `${u(V).top ?? ""}px` }), qe.disabled = t.locked, $(qe, "aria-label", "Add block after " + u(V).label + " " + (u(V).index + 1)), Re.disabled = t.locked, $(Re, "aria-label", "Settings for " + u(V).label + " " + (u(V).index + 1)), $(Re, "aria-describedby", r), $(Re, "aria-expanded", u(c) && u(l) === u(V).index);
    }), B("pointerdown", qe, (Ce) => Ce.preventDefault()), B("click", qe, (Ce) => K(Ce, u(V))), B("keydown", Re, (Ce) => _(Ce, u(V))), B("pointerdown", Re, (Ce) => {
      u(c) && y.hidePopover(), t.locked || g == null || g.start(Ce, u(V).index, u(V).label);
    }), B("click", Re, (Ce) => A(Ce, u(V))), N(I, me);
  });
  var De = k(Qe, 2);
  let Ze;
  var mt = L(De);
  {
    var ft = (I) => {
      var V = Jh(), me = $e(V), ve = k(me, 4);
      Je(ve, 17, () => u(f), ct, (Oe, qe) => {
        var Re = le(() => Bo(u(qe), 1));
        let Ce = () => u(Re)[0];
        var P = Un(), O = Y(P, !0);
        Z((H) => {
          P.disabled = t.locked, X(O, H);
        }, [() => Ue("convert:" + Ce()).label]), B("click", P, () => R(Ce())), N(Oe, P);
      }), B("click", me, () => {
        w(p, !1);
      }), N(I, V);
    }, _t = (I) => {
      var V = $h(), me = $e(V), ve = Y(me), Oe = k(me, 2);
      {
        var qe = (oe) => {
          var D = Un(), z = Y(D, !0);
          Z((q) => {
            D.disabled = t.locked, X(z, q);
          }, [() => Ue("imageDetails").label]), B("click", D, () => {
            var q;
            y.hidePopover(), (q = t.onimage) == null || q.call(t, u(l));
          }), N(oe, D);
        };
        be(Oe, (oe) => {
          var D;
          ((D = u(S)) == null ? void 0 : D.type) === "image" && t.onimage && oe(qe);
        });
      }
      var Re = k(Oe, 2);
      {
        var Ce = (oe) => {
          var D = Un(), z = Y(D, !0);
          Z((q) => {
            D.disabled = t.locked, X(z, q);
          }, [() => Ue(u(S).type + "Details").label]), B("click", D, () => {
            y.hidePopover(), a()(u(S).type, u(l));
          }), N(oe, D);
        }, P = le(() => {
          var oe;
          return ["file", "video", "gallery"].includes((oe = u(S)) == null ? void 0 : oe.type) && a();
        });
        be(Re, (oe) => {
          u(P) && oe(Ce);
        });
      }
      var O = k(Re, 2);
      {
        var H = (oe) => {
          var D = Xh();
          B("click", D, E), N(oe, D);
        };
        be(O, (oe) => {
          u(f).length && oe(H);
        });
      }
      var de = k(O, 2);
      {
        var ce = (oe) => {
          var D = Yh();
          Z(() => D.disabled = t.locked), B("click", D, () => {
            y.hidePopover(), o()(u(l));
          }), N(oe, D);
        };
        be(de, (oe) => {
          o() && oe(ce);
        });
      }
      var Fe = k(de, 2);
      Je(Fe, 17, () => v, ct, (oe, D) => {
        const z = le(() => Ue(u(D)));
        var q = Qh();
        let Be;
        var ke = L(q), Ke = k(ke), Ae = Y(Ke, !0);
        Z(() => {
          q.disabled = t.locked, Be = qt(q, 1, "", null, Be, { "danger-action": u(z).danger }), X(ke, u(z).label), X(Ae, u(z).glyph);
        }), B("click", q, () => ee(u(D))), N(oe, q);
      });
      var Pe = k(Fe, 2);
      {
        var gt = (oe) => {
          var D = Zh(), z = k($e(D), 2);
          Je(z, 17, () => Jo, ct, (q, Be) => {
            var ke = Un(), Ke = Y(ke, !0);
            Z((Ae) => {
              ke.disabled = t.locked, X(Ke, Ae);
            }, [() => Ue("callout:" + u(Be)).label]), B("click", ke, () => W(u(Be))), N(q, ke);
          }), N(oe, D);
        };
        be(Pe, (oe) => {
          var D;
          ((D = u(S)) == null ? void 0 : D.type) === "callout" && oe(gt);
        });
      }
      Z(() => {
        var oe;
        return X(ve, `${(((oe = u(S)) == null ? void 0 : oe.label) || "Block") ?? ""} · Drag ⠿ to move`);
      }), N(I, V);
    };
    be(mt, (I) => {
      u(p) ? I(ft) : I(_t, -1);
    });
  }
  et(De, (I) => y = I, () => y), Z(() => {
    $(we, "id", r), X(ne, u(F)), Ze = Ft(De, "", Ze, { left: `${u(d) ?? ""}px`, top: `${u(h) ?? ""}px` });
  }), B("keydown", De, ie), Ve("toggle", De, (I) => {
    w(c, I.newState === "open");
  }), N(e, ue), ht();
}
yt(["pointerdown", "click", "keydown"]);
function $o(e, t, n = 1) {
  var i, s;
  const a = [...t.querySelectorAll("button:not(:disabled)")], o = a.indexOf(document.activeElement), r = { ArrowDown: n, ArrowUp: -n, ArrowRight: 1, ArrowLeft: -1 }[e.key];
  r !== void 0 ? (e.preventDefault(), (i = a[(o + r + a.length) % a.length]) == null || i.focus()) : (e.key === "Home" || e.key === "End") && (e.preventDefault(), (s = a[e.key === "Home" ? 0 : a.length - 1]) == null || s.focus());
}
const Wr = (e, t = Yt) => {
  var n = np();
  Z(() => qt(n, 1, `alignment-icon align-${t() ?? ""}`)), N(e, n);
};
var np = U('<span aria-hidden="true"><i></i><i></i><i></i><i></i></span>'), ap = U('<button type="button" role="menuitemradio"> <!></button>'), op = U('<button type="button" class="alignment-menu-trigger" title="Text alignment" aria-haspopup="menu"><!><span class="menu-caret" aria-hidden="true">▾</span></button> <div class="block-context-menu alignment-menu" popover="auto" role="menu" aria-label="Text alignment" tabindex="-1"></div>', 1);
function rp(e, t) {
  dt(t, !0);
  let n, a = G(!1), o = G(0), r = G(0);
  const i = ["left", "center", "right", "justify"], s = (g) => {
    var y;
    return !!((y = t.editor) != null && y.isActive({ textAlign: g === "left" ? null : g }));
  }, l = le(() => (t.transaction, i.find((g) => g !== "left" && s(g)) || "left"));
  function c(g) {
    var b;
    const y = g.currentTarget.getBoundingClientRect();
    n.showPopover(), ((x) => {
      w(o, x.x, !0), w(r, x.y, !0);
    })(cn(y, n.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight })), (b = n.querySelector('button[aria-checked="true"], button:not(:disabled)')) == null || b.focus();
  }
  function d(g) {
    n.hidePopover(), t.onaction(g);
  }
  var h = op(), p = $e(h), f = L(p);
  Wr(f, () => u(l));
  var m = k(p, 2);
  let F;
  Je(m, 21, () => i, ct, (g, y) => {
    const b = le(() => Ue("align:" + u(y)));
    var x = ap(), v = L(x), S = k(v);
    Wr(S, () => u(y)), Z((J) => {
      $(x, "aria-checked", u(l) === u(y)), x.disabled = J, X(v, u(b).label);
    }, [() => t.locked || t.transaction >= 0 && !ut(t.editor, u(b).id)]), B("click", x, () => d(u(b).id)), N(g, x);
  }), et(m, (g) => n = g, () => n), Z((g) => {
    $(p, "aria-label", `Text alignment: ${g ?? ""}`), $(p, "aria-expanded", u(a)), p.disabled = t.locked || !t.editor, F = Ft(m, "", F, { left: `${u(o) ?? ""}px`, top: `${u(r) ?? ""}px` });
  }, [() => Ue("align:" + u(l)).label]), B("pointerdown", p, (g) => g.preventDefault()), B("click", p, c), B("keydown", m, (g) => $o(g, n)), Ve("toggle", m, (g) => {
    w(a, g.newState === "open");
  }), N(e, h), ht();
}
yt(["pointerdown", "click", "keydown"]);
var ip = U('<button type="button"><span></span></button>'), sp = U('<button type="button" class="color-menu-trigger" aria-haspopup="dialog"><span> </span></button> <div class="color-palette" popover="auto" role="dialog" tabindex="-1"><span class="context-menu-label"> </span> <div class="palette-grid"></div> <button type="button" class="palette-reset"> </button></div>', 1);
function qr(e, t) {
  dt(t, !0);
  let n = fe(t, "highlight", 3, !1), a, o = G(!1), r = G(0), i = G(0);
  const s = le(() => n() ? "highlight" : "textColor"), l = le(() => n() ? "Highlight" : "Text color"), c = le(() => n() ? Yo : Xo), d = le(() => {
    var _;
    return t.transaction >= 0 ? (_ = t.editor) == null ? void 0 : _.getAttributes(u(s)).tone : null;
  }), h = le(() => {
    var _;
    return ((_ = u(c).find(([ee]) => ee === u(d))) == null ? void 0 : _[2]) || (n() ? "#fff2ad" : "#53664e");
  });
  function p(_) {
    var W;
    const ee = _.currentTarget.getBoundingClientRect();
    a.showPopover(), ((ie) => {
      w(r, ie.x, !0), w(i, ie.y, !0);
    })(cn(ee, a.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight })), (W = a.querySelector("button")) == null || W.focus();
  }
  function f(_) {
    a.hidePopover(), t.locked || t.onaction(_ ? u(s) + ":" + _ : n() ? "removeHighlight" : "defaultTextColor");
  }
  var m = sp(), F = $e(m), g = L(F);
  let y, b;
  var x = Y(g, !0), v = k(F, 2);
  let S;
  var J = L(v), K = Y(J, !0), A = k(J, 2);
  Je(A, 21, () => u(c), ct, (_, ee) => {
    var W = le(() => Bo(u(ee), 3));
    let ie = () => u(W)[0], ue = () => u(W)[1], we = () => u(W)[2];
    var pe = ip(), ne = L(pe);
    let Ee;
    Z((We) => {
      $(pe, "aria-label", We), $(pe, "title", ue()), $(pe, "aria-pressed", u(d) === ie()), pe.disabled = t.locked, Ee = Ft(ne, "", Ee, { background: we() });
    }, [() => Ue(u(s) + ":" + ie()).label]), B("click", pe, () => f(ie())), N(_, pe);
  });
  var E = k(A, 2), R = Y(E, !0);
  et(v, (_) => a = _, () => a), Z(() => {
    $(F, "aria-label", u(l)), $(F, "title", u(l)), F.disabled = t.locked, $(F, "aria-expanded", u(o)), y = qt(g, 1, "", null, y, { "highlight-swatch": n() }), b = Ft(g, "", b, { "--swatch": u(h) }), X(x, n() ? "▰" : "A"), $(v, "aria-label", u(l) + " palette"), S = Ft(v, "", S, { left: `${u(r) ?? ""}px`, top: `${u(i) ?? ""}px` }), X(K, u(l)), E.disabled = t.locked, X(R, n() ? "Remove highlight" : "Default text color");
  }), B("pointerdown", F, (_) => _.preventDefault()), B("click", F, p), B("keydown", v, (_) => $o(_, a, 4)), Ve("toggle", v, (_) => {
    w(o, _.newState === "open");
  }), B("click", E, () => f(null)), N(e, m), ht();
}
yt(["pointerdown", "click", "keydown"]);
var lp = U('<button type="button" role="menuitem"> <span> </span></button>'), up = U('<span class="context-menu-label"> </span> <!>', 1), cp = U('<button type="button" aria-label="More text formatting" title="More text formatting" aria-haspopup="menu">···</button> <div class="block-context-menu text-options-menu" popover="auto" role="menu" aria-label="Text options" tabindex="-1"></div>', 1);
function dp(e, t) {
  dt(t, !0);
  let n, a = G(!1), o = G(0), r = G(0);
  const i = [["Text formatting", ["strike", "code", "superscript", "subscript", "unlink", "clearFormatting"]], ["Change case", ["upperCase", "lowerCase", "titleCase"]]];
  function s(f) {
    var F;
    const m = f.currentTarget.getBoundingClientRect();
    n.showPopover(), ((g) => {
      w(o, g.x, !0), w(r, g.y, !0);
    })(cn(m, n.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight })), (F = n.querySelector("button:not(:disabled)")) == null || F.focus();
  }
  function l(f) {
    n.hidePopover(), t.onaction(f);
  }
  var c = cp(), d = $e(c), h = k(d, 2);
  let p;
  Je(h, 21, () => i, ct, (f, m) => {
    var F = le(() => Bo(u(m), 2));
    let g = () => u(F)[0], y = () => u(F)[1];
    var b = up(), x = $e(b), v = Y(x, !0), S = k(x, 2);
    Je(S, 17, y, ct, (J, K) => {
      const A = le(() => Ue(u(K)));
      var E = lp(), R = L(E), _ = k(R), ee = Y(_, !0);
      Z((W) => {
        E.disabled = W, X(R, u(A).label), X(ee, u(A).glyph);
      }, [() => t.locked || t.transaction >= 0 && !ut(t.editor, u(K))]), B("click", E, () => l(u(K))), N(J, E);
    }), Z(() => X(v, g())), N(f, b);
  }), et(h, (f) => n = f, () => n), Z(() => {
    $(d, "aria-expanded", u(a)), d.disabled = t.locked || !t.editor, p = Ft(h, "", p, { left: `${u(o) ?? ""}px`, top: `${u(r) ?? ""}px` });
  }), B("pointerdown", d, (f) => f.preventDefault()), B("click", d, s), B("keydown", h, (f) => $o(f, n)), Ve("toggle", h, (f) => {
    w(a, f.newState === "open");
  }), N(e, c), ht();
}
yt(["pointerdown", "click", "keydown"]);
var hp = U('<button type="button"> </button>'), pp = U('<div class="toolbar-group shared-formatting"><!> <!> <!> <!></div>');
function Fs(e, t) {
  dt(t, !0);
  const n = ["bold", "italic", "underline", "link"];
  var a = pp(), o = L(a);
  Je(o, 17, () => n, ct, (l, c) => {
    const d = le(() => Ue(u(c)));
    var h = hp();
    let p;
    var f = Y(h, !0);
    Z((m, F) => {
      $(h, "aria-label", u(d).label), $(h, "title", u(d).label), $(h, "aria-pressed", m), h.disabled = F, p = qt(h, 1, "", null, p, { "format-bold": u(c) === "bold", "format-italic": u(c) === "italic", "format-underline": u(c) === "underline" }), X(f, u(d).glyph);
    }, [() => {
      var m;
      return u(c) !== "link" ? t.transaction >= 0 && !!((m = t.editor) != null && m.isActive(u(c))) : void 0;
    }, () => t.locked || !t.editor || t.transaction >= 0 && !ut(t.editor, u(c))]), B("pointerdown", h, (m) => m.preventDefault()), B("click", h, () => t.onaction(u(c))), N(l, h);
  });
  var r = k(o, 2);
  qr(r, { get editor() {
    return t.editor;
  }, get transaction() {
    return t.transaction;
  }, get locked() {
    return t.locked;
  }, get onaction() {
    return t.onaction;
  } });
  var i = k(r, 2);
  qr(i, { get editor() {
    return t.editor;
  }, get transaction() {
    return t.transaction;
  }, get locked() {
    return t.locked;
  }, get onaction() {
    return t.onaction;
  }, highlight: !0 });
  var s = k(i, 2);
  dp(s, { get editor() {
    return t.editor;
  }, get transaction() {
    return t.transaction;
  }, get locked() {
    return t.locked;
  }, get onaction() {
    return t.onaction;
  } }), N(e, a), ht();
}
yt(["pointerdown", "click"]);
var jr = U('<button type="button"> </button>'), mp = U("<option> </option>"), fp = U('<div class="writing-toolbar rich-writing-toolbar" role="toolbar" aria-label="Editor toolbar"><div class="toolbar-main-row"><div class="toolbar-group toolbar-history toolbar-wide" role="group" aria-label="History"></div> <span class="toolbar-rule"></span> <select class="text-style-select" aria-label="Text style"></select> <span class="toolbar-rule"></span> <!> <span class="toolbar-rule"></span> <div class="toolbar-group toolbar-wide" role="group" aria-label="Lists and alignment"><!> <!></div> <span class="toolbar-rule"></span> <div class="toolbar-group toolbar-insert" role="group" aria-label="Insert"><button type="button" class="toolbar-wide" aria-label="Image" title="Insert an image"> </button> <button type="button" class="toolbar-insert-button" aria-label="Insert block" title="Insert a table, gallery, video, quote, plugin block and more"><span aria-hidden="true">+</span> Insert</button></div> <span class="toolbar-spacer"></span> <div class="toolbar-group toolbar-wide" role="group" aria-label="Writing tools"><button type="button" aria-label="Special characters" title="Special characters and emoji">Ω</button> <button type="button" aria-label="Find and replace" title="Find and replace">⌕</button> <!></div> <div class="toolbar-compact-actions"><button type="button" aria-label="More editor tools" title="More editor tools">⋯</button></div></div></div>');
function gp(e, t) {
  dt(t, !0);
  let n = fe(t, "imageEnabled", 3, !0);
  const a = le(() => {
    var A;
    return t.transaction, (A = t.editor) != null && A.isActive("heading") ? "heading" + t.editor.getAttributes("heading").level : "paragraph";
  }), o = ["bulletList", "orderedList", "taskList"];
  var r = fp(), i = L(r), s = L(i);
  Je(s, 20, () => ["undo", "redo"], ct, (A, E) => {
    const R = le(() => Ue(E));
    var _ = jr(), ee = Y(_, !0);
    Z((W) => {
      $(_, "aria-label", u(R).label), $(_, "title", u(R).label), _.disabled = W, X(ee, u(R).glyph);
    }, [() => t.locked || !t.editor || t.transaction >= 0 && !ut(t.editor, E)]), B("pointerdown", _, (W) => W.preventDefault()), B("click", _, () => t.onaction(E)), N(A, _);
  });
  var l = k(s, 4);
  Je(l, 20, () => ["paragraph", "heading1", "heading2", "heading3", "heading4"], ct, (A, E) => {
    var R = mp(), _ = Y(R, !0), ee = {};
    Z((W, ie) => {
      R.disabled = W, X(_, ie), ee !== (ee = E) && (R.value = (R.__value = ee) ?? "");
    }, [() => t.transaction >= 0 && (!t.editor || !ut(t.editor, E)), () => Ue(E).label]), N(A, R);
  });
  var c;
  to(l);
  var d = k(l, 4);
  Fs(d, { get editor() {
    return t.editor;
  }, get transaction() {
    return t.transaction;
  }, get locked() {
    return t.locked;
  }, get onaction() {
    return t.onaction;
  } });
  var h = k(d, 4), p = L(h);
  Je(p, 17, () => o, ct, (A, E) => {
    const R = le(() => Ue(u(E)));
    var _ = jr(), ee = Y(_, !0);
    Z((W, ie) => {
      $(_, "aria-label", u(R).label), $(_, "title", u(R).label), $(_, "aria-pressed", W), _.disabled = ie, X(ee, u(R).glyph);
    }, [() => {
      var W;
      return t.transaction >= 0 && !!((W = t.editor) != null && W.isActive(u(E)));
    }, () => t.locked || !t.editor || t.transaction >= 0 && !ut(t.editor, u(E))]), B("pointerdown", _, (W) => W.preventDefault()), B("click", _, () => t.onaction(u(E))), N(A, _);
  });
  var f = k(p, 2);
  rp(f, { get editor() {
    return t.editor;
  }, get transaction() {
    return t.transaction;
  }, get locked() {
    return t.locked;
  }, get onaction() {
    return t.onaction;
  } });
  var m = k(h, 4), F = L(m), g = Y(F, !0), y = k(F, 2), b = k(m, 4), x = L(b), v = k(x, 2), S = k(v, 2);
  Kn(S, () => t.children ?? Yt);
  var J = k(b, 2), K = Y(J);
  Z((A, E) => {
    l.disabled = t.locked || !t.editor, c !== (c = u(a)) && (l.value = (l.__value = c) ?? "", no(l, c)), F.disabled = A, X(g, E), y.disabled = t.locked || !t.editor, x.disabled = t.locked || !t.editor, $(v, "aria-pressed", t.findOpen), v.disabled = t.locked || !t.editor, K.disabled = t.locked || !t.editor;
  }, [() => t.locked || !t.editor || !n() || t.transaction >= 0 && !ut(t.editor, "image"), () => Ue("image").glyph]), B("change", l, (A) => t.onaction(A.currentTarget.value)), B("pointerdown", F, (A) => A.preventDefault()), B("click", F, () => t.onaction("image")), B("pointerdown", y, (A) => A.preventDefault()), B("click", y, function(...A) {
    var E;
    (E = t.oninsert) == null || E.apply(this, A);
  }), B("pointerdown", x, (A) => A.preventDefault()), B("click", x, function(...A) {
    var E;
    (E = t.onsymbols) == null || E.apply(this, A);
  }), B("click", v, () => t.onaction("find")), B("pointerdown", K, (A) => A.preventDefault()), B("click", K, function(...A) {
    var E;
    (E = t.ontools) == null || E.apply(this, A);
  }), N(e, r), ht();
}
yt(["pointerdown", "click", "change"]);
var Fp = U('<label class="sr-only"> </label> <input type="search" autocomplete="off"/> <span class="sr-only" role="status"> </span>', 1), bp = U("<strong>Block types <span> </span></strong>"), yp = U('<span class="action-picker-group"> </span>'), wp = U('<!> <button type="button" role="menuitem"><span class="action-glyph"> </span><span><strong> </strong><small> </small></span></button>', 1), kp = U('<p class="microcopy">No matches. Try a different search.</p>'), vp = U('<div class="action-picker" role="dialog" tabindex="-1"><div class="action-picker-heading"><!></div> <div class="action-picker-list" role="menu"></div> <div class="action-picker-footer">↑ ↓ to choose · Enter to apply · Esc to close</div></div>');
function _p(e, t) {
  const n = Tn();
  dt(t, !0);
  let a = fe(t, "imageEnabled", 3, !0), o = fe(t, "mediaEnabled", 3, !1), r = fe(t, "patternsEnabled", 3, !1);
  const i = n + "-action-query", s = n + "-action-options";
  let l = G(null), c = G(""), d;
  const h = le(() => t.picker.surface === "symbols" ? "Special characters" : t.picker.surface === "toolbar" ? "Editor tools" : "Block types"), p = le(() => "Search " + (t.picker.surface === "symbols" ? "symbols and emoji" : u(h).toLowerCase())), f = le(() => {
    const E = hs(t.picker.surface || "slash", t.picker.query, t.editor).filter((_) => (t.picker.surface !== "toolbar" || _.group !== "Blocks") && (a() || !["image", "imageDetails"].includes(_.external)) && (o() || !["file", "fileDetails", "video", "videoDetails", "gallery", "galleryDetails"].includes(_.external)) && (r() || _.external !== "patterns"));
    if (t.picker.surface !== "toolbar") return E;
    const R = { History: 0, Editor: 1 };
    return E.sort((_, ee) => (R[_.group] ?? 2) - (R[ee.group] ?? 2));
  }), m = le(() => (t.transaction, u(f).map((E) => ({ action: E, enabled: !t.locked && ut(t.editor, E.id, t.picker.context), reason: Ah(t.editor, E.id, t.picker.context) })))), F = le(() => {
    var E;
    return (E = u(m)[t.index]) != null && E.enabled ? t.index : u(m).findIndex((R) => R.enabled);
  });
  function g(E, R) {
    var _;
    if (u(F) !== -1)
      for (let ee = 1; ee <= u(m).length; ee++) {
        const W = (u(F) + E * ee + u(m).length) % u(m).length;
        if (u(m)[W].enabled) {
          t.onindex(W), R === u(l) ? w(c, u(m)[W].action.label, !0) : d.contains(R) && ((_ = d.querySelector('[data-choice-index="' + W + '"]')) == null || _.focus());
          return;
        }
      }
  }
  function y(E) {
    E.isComposing || E.keyCode === 229 || ((E.key === "ArrowDown" || E.key === "ArrowUp") && (E.preventDefault(), g(E.key === "ArrowDown" ? 1 : -1, E.target)), E.key === "Enter" && E.target === u(l) && (E.preventDefault(), u(F) !== -1 && t.onchoose(u(m)[u(F)].action.id)), E.key === "Escape" && (E.preventDefault(), E.stopPropagation(), t.onclose()));
  }
  tn(() => {
    var E;
    t.picker.manual && ((E = u(l)) == null || E.focus());
  }), bn(() => {
    const E = u(F);
    t.picker.query;
    const R = requestAnimationFrame(() => {
      const _ = d == null ? void 0 : d.querySelector('[data-choice-index="' + E + '"]');
      !_ || !d || (_.offsetTop < d.scrollTop ? d.scrollTop = _.offsetTop : _.offsetTop + _.offsetHeight > d.scrollTop + d.clientHeight && (d.scrollTop = _.offsetTop + _.offsetHeight - d.clientHeight));
    });
    return () => cancelAnimationFrame(R);
  });
  var b = vp();
  let x;
  var v = L(b), S = L(v);
  {
    var J = (E) => {
      var R = Fp(), _ = $e(R), ee = Y(_, !0), W = k(_, 2);
      et(W, (we) => w(l, we), () => u(l));
      var ie = k(W, 2), ue = Y(ie, !0);
      Z(() => {
        $(_, "for", i), X(ee, u(p)), $(W, "id", i), Ur(W, t.picker.query), $(W, "aria-controls", s), $(W, "placeholder", u(p) + "…"), X(ue, u(c));
      }), B("input", W, (we) => {
        w(c, ""), t.onquery(we.currentTarget.value);
      }), N(E, R);
    }, K = (E) => {
      var R = bp(), _ = k(L(R)), ee = Y(_);
      Z(() => X(ee, `/${t.picker.query ?? ""}`)), N(E, R);
    };
    be(S, (E) => {
      t.picker.manual ? E(J) : E(K, -1);
    });
  }
  var A = k(v, 2);
  Je(A, 21, () => u(m), ct, (E, R, _) => {
    var ee = wp(), W = $e(ee);
    {
      var ie = (Ze) => {
        var mt = yp(), ft = Y(mt, !0);
        Z(() => X(ft, u(R).action.group)), N(Ze, mt);
      };
      be(W, (Ze) => {
        (_ === 0 || u(m)[_ - 1].action.group !== u(R).action.group) && Ze(ie);
      });
    }
    var ue = k(W, 2);
    $(ue, "data-choice-index", _);
    let we;
    var pe = L(ue);
    let ne;
    var Ee = Y(pe, !0), We = k(pe), nt = L(We), ot = Y(nt, !0), Qe = k(nt), De = Y(Qe, !0);
    Z(() => {
      $(ue, "tabindex", _ === u(F) ? 0 : -1), ue.disabled = !u(R).enabled, $(ue, "title", u(R).enabled ? u(R).action.hint : u(R).reason), we = qt(ue, 1, "", null, we, { chosen: _ === u(F), "danger-action": u(R).action.danger }), ne = Ft(pe, "", ne, { "--action-color": u(R).action.color || "transparent" }), X(Ee, u(R).action.glyph), X(ot, u(R).action.label), X(De, u(R).enabled ? u(R).action.hint : u(R).reason);
    }), Ve("focus", ue, () => t.onindex(_)), B("pointerdown", ue, (Ze) => Ze.preventDefault()), B("click", ue, () => t.onchoose(u(R).action.id)), N(E, ee);
  }, (E) => {
    var R = kp();
    N(E, R);
  }), et(A, (E) => d = E, () => d), Z(() => {
    $(b, "aria-label", u(h)), x = Ft(b, "", x, { left: `${t.picker.x ?? ""}px`, top: `${t.picker.y ?? ""}px` }), $(A, "id", s), $(A, "aria-label", t.picker.surface === "slash" ? "Available blocks" : u(h));
  }), B("keydown", b, y), N(e, b), ht();
}
yt(["keydown", "input", "pointerdown", "click"]);
var Ep = U('<button type="button" role="option" tabindex="-1"><span class="emoji-picker-glyph svelte-i2382q" aria-hidden="true"> </span> <span class="svelte-i2382q"><strong class="svelte-i2382q"> </strong><small class="svelte-i2382q"> </small></span></button>'), Cp = U('<p class="emoji-picker-empty svelte-i2382q" role="status">No matching emoji. Keep typing or press Esc.</p>'), Ap = U('<div class="emoji-picker svelte-i2382q"><div class="emoji-picker-heading svelte-i2382q"><strong class="svelte-i2382q">Emoji <span class="svelte-i2382q"> </span></strong> <button type="button" aria-label="Close emoji suggestions" title="Close · Escape" class="svelte-i2382q">×</button></div> <div class="emoji-picker-list svelte-i2382q" role="listbox" aria-label="Emoji suggestions"></div> <!> <div class="emoji-picker-footer svelte-i2382q" aria-hidden="true">↑ ↓ to choose · Enter or Tab to insert · Esc to close</div></div>');
function xp(e, t) {
  const n = Tn();
  dt(t, !0);
  let a = fe(t, "id", 3, n), o = G(null);
  bn(() => {
    t.index, t.picker.query, $n().then(() => {
      var g;
      const F = (g = u(o)) == null ? void 0 : g.querySelector('[data-emoji-index="' + t.index + '"]');
      !F || !u(o) || (F.offsetTop < u(o).scrollTop ? u(o).scrollTop = F.offsetTop : F.offsetTop + F.offsetHeight > u(o).scrollTop + u(o).clientHeight && (u(o).scrollTop = F.offsetTop + F.offsetHeight - u(o).clientHeight));
    });
  });
  var r = Ap();
  let i;
  var s = L(r), l = L(s), c = k(L(l)), d = Y(c), h = k(l, 2), p = k(s, 2);
  Je(p, 23, () => t.options, (F) => F.id, (F, g, y) => {
    var b = Ep();
    let x;
    var v = L(b), S = Y(v, !0), J = k(v, 2), K = L(J), A = Y(K, !0), E = k(K), R = Y(E);
    Z(() => {
      $(b, "id", a() + "-option-" + u(y)), $(b, "aria-selected", u(y) === t.index), $(b, "aria-label", u(g).name + ", :" + u(g).id + ":"), $(b, "data-emoji-index", u(y)), x = qt(b, 1, "svelte-i2382q", null, x, { chosen: u(y) === t.index }), X(S, u(g).emoji), X(A, u(g).name), X(R, `:${u(g).id ?? ""}:`);
    }), B("pointerdown", b, (_) => _.preventDefault()), B("pointermove", b, () => t.onindex(u(y))), B("click", b, () => t.onchoose(u(g).id)), N(F, b);
  }), et(p, (F) => w(o, F), () => u(o));
  var f = k(p, 2);
  {
    var m = (F) => {
      var g = Cp();
      N(F, g);
    };
    be(f, (F) => {
      t.options.length || F(m);
    });
  }
  Z(() => {
    i = Ft(r, "", i, { left: `${t.picker.x ?? ""}px`, top: `${t.picker.y ?? ""}px` }), X(d, `:${t.picker.query ?? ""}${t.picker.complete ? ":" : ""}`), $(p, "id", a() + "-list");
  }), B("pointerdown", h, (F) => F.preventDefault()), B("click", h, function(...F) {
    var g;
    (g = t.onclose) == null || g.apply(this, F);
  }), N(e, r), ht();
}
yt(["pointerdown", "click", "pointermove"]);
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
const Dp = [["100", "Hundred Points", "💯", [], ["100", "score", "perfect", "numbers", "century", "exam", "quiz", "test", "pass"]], ["1234", "Input Numbers", "🔢", [], ["1234", "blue", "square", "1", "2", "3", "4"]], ["grinning", "Grinning Face", "😀", [], ["smile", "happy", "joy", ":D", "grin"]], ["smiley", "Grinning Face with Big Eyes", "😃", [], ["smiley", "happy", "joy", "haha", ":D", ":)", "smile", "funny"]], ["smile", "Grinning Face with Smiling Eyes", "😄", [], ["smile", "happy", "joy", "funny", "haha", "laugh", "like", ":D", ":)"]], ["grin", "Beaming Face with Smiling Eyes", "😁", [], ["grin", "happy", "smile", "joy", "kawaii"]], ["laughing", "Grinning Squinting Face", "😆", ["satisfied"], ["laughing", "satisfied", "happy", "joy", "lol", "haha", "glad", "XD", "laugh"]], ["sweat_smile", "Grinning Face with Sweat", "😅", [], ["smile", "hot", "happy", "laugh", "relief"]], ["rolling_on_the_floor_laughing", "Rolling on the Floor Laughing", "🤣", [], ["face", "lol", "haha", "rofl"]], ["joy", "Face with Tears of Joy", "😂", [], ["cry", "weep", "happy", "happytears", "haha"]], ["slightly_smiling_face", "Slightly Smiling Face", "🙂", [], ["smile"]], ["upside_down_face", "Upside-Down Face", "🙃", [], ["upside", "down", "flipped", "silly", "smile"]], ["melting_face", "Melting Face", "🫠", [], ["hot", "heat"]], ["wink", "Winking Face", "😉", [], ["wink", "happy", "mischievous", "secret", ";)", "smile", "eye"]], ["blush", "Smiling Face with Smiling Eyes", "😊", [], ["blush", "smile", "happy", "flushed", "crush", "embarrassed", "shy", "joy"]], ["innocent", "Smiling Face with Halo", "😇", [], ["innocent", "angel", "heaven"]], ["smiling_face_with_3_hearts", "Smiling Face with Hearts", "🥰", [], ["3", "love", "like", "affection", "valentines", "infatuation", "crush", "adore"]], ["heart_eyes", "Smiling Face with Heart-Eyes", "😍", [], ["heart", "eyes", "love", "like", "affection", "valentines", "infatuation", "crush"]], ["star-struck", "Star-Struck", "🤩", ["grinning_face_with_star_eyes"], ["star", "struck", "grinning", "face", "with", "eyes", "smile", "starry"]], ["kissing_heart", "Face Blowing a Kiss", "😘", [], ["kissing", "heart", "love", "like", "affection", "valentines", "infatuation"]], ["kissing", "Kissing Face", "😗", [], ["love", "like", "3", "valentines", "infatuation", "kiss"]], ["relaxed", "Smiling Face", "☺️", [], ["relaxed", "blush", "massage", "happiness"]], ["kissing_closed_eyes", "Kissing Face with Closed Eyes", "😚", [], ["love", "like", "affection", "valentines", "infatuation", "kiss"]], ["kissing_smiling_eyes", "Kissing Face with Smiling Eyes", "😙", [], ["affection", "valentines", "infatuation", "kiss"]], ["smiling_face_with_tear", "Smiling Face with Tear", "🥲", [], ["sad", "cry", "pretend"]], ["yum", "Face Savoring Food", "😋", [], ["yum", "happy", "joy", "tongue", "smile", "silly", "yummy", "nom", "delicious", "savouring"]], ["stuck_out_tongue", "Face with Tongue", "😛", [], ["stuck", "out", "prank", "childish", "playful", "mischievous", "smile"]], ["stuck_out_tongue_winking_eye", "Winking Face with Tongue", "😜", [], ["stuck", "out", "eye", "prank", "childish", "playful", "mischievous", "smile", "wink"]], ["zany_face", "Zany Face", "🤪", ["grinning_face_with_one_large_and_one_small_eye"], ["grinning", "with", "one", "large", "and", "small", "eye", "goofy", "crazy"]], ["stuck_out_tongue_closed_eyes", "Squinting Face with Tongue", "😝", [], ["stuck", "out", "closed", "eyes", "prank", "playful", "mischievous", "smile"]], ["money_mouth_face", "Money-Mouth Face", "🤑", [], ["money", "mouth", "rich", "dollar"]], ["hugging_face", "Hugging Face", "🤗", [], ["smile", "hug"]], ["face_with_hand_over_mouth", "Face with Hand over Mouth", "🤭", ["smiling_face_with_smiling_eyes_and_hand_covering_mouth"], ["smiling", "eyes", "and", "covering", "whoops", "shock", "surprise"]], ["face_with_open_eyes_and_hand_over_mouth", "Face with Open Eyes and Hand over Mouth", "🫢", [], ["silence", "secret", "shock", "surprise"]], ["face_with_peeking_eye", "Face with Peeking Eye", "🫣", [], ["scared", "frightening", "embarrassing", "shy"]], ["shushing_face", "Shushing Face", "🤫", ["face_with_finger_covering_closed_lips"], ["with", "finger", "covering", "closed", "lips", "quiet", "shhh"]], ["thinking_face", "Thinking Face", "🤔", [], ["hmmm", "think", "consider"]], ["saluting_face", "Saluting Face", "🫡", [], ["respect", "salute"]], ["zipper_mouth_face", "Zipper-Mouth Face", "🤐", [], ["zipper", "mouth", "sealed", "secret"]], ["face_with_raised_eyebrow", "Face with Raised Eyebrow", "🤨", ["face_with_one_eyebrow_raised"], ["one", "distrust", "scepticism", "disapproval", "disbelief", "surprise"]], ["neutral_face", "Neutral Face", "😐", [], ["indifference", "meh", ":", ""]], ["expressionless", "Expressionless Face", "😑", [], ["indifferent", "-", "", "meh", "deadpan"]], ["no_mouth", "Face Without Mouth", "😶", [], ["no", "hellokitty"]], ["dotted_line_face", "Dotted Line Face", "🫥", [], ["invisible", "lonely", "isolation", "depression"]], ["face_in_clouds", "Face in Clouds", "😶‍🌫️", [], ["shower", "steam", "dream"]], ["smirk", "Smirking Face", "😏", [], ["smirk", "smile", "mean", "prank", "smug", "sarcasm"]], ["unamused", "Unamused Face", "😒", [], ["indifference", "bored", "straight", "serious", "sarcasm", "unimpressed", "skeptical", "dubious", "side", "eye"]], ["face_with_rolling_eyes", "Face with Rolling Eyes", "🙄", [], ["eyeroll", "frustrated"]], ["grimacing", "Grimacing Face", "😬", [], ["grimace", "teeth"]], ["face_exhaling", "Face Exhaling", "😮‍💨", [], ["relieve", "relief", "tired", "sigh"]], ["lying_face", "Lying Face", "🤥", [], ["lie", "pinocchio"]], ["shaking_face", "Shaking Face", "🫨", [], ["dizzy", "shock", "blurry", "earthquake"]], ["relieved", "Relieved Face", "😌", [], ["relaxed", "phew", "massage", "happiness"]], ["pensive", "Pensive Face", "😔", [], ["sad", "depressed", "upset"]], ["sleepy", "Sleepy Face", "😪", [], ["tired", "rest", "nap"]], ["drooling_face", "Drooling Face", "🤤", [], []], ["sleeping", "Sleeping Face", "😴", [], ["tired", "sleepy", "night", "zzz"]], ["mask", "Face with Medical Mask", "😷", [], ["sick", "ill", "disease", "covid"]], ["face_with_thermometer", "Face with Thermometer", "🤒", [], ["sick", "temperature", "cold", "fever", "covid"]], ["face_with_head_bandage", "Face with Head-Bandage", "🤕", [], ["head", "bandage", "injured", "clumsy", "hurt"]], ["nauseated_face", "Nauseated Face", "🤢", [], ["vomit", "gross", "green", "sick", "throw", "up", "ill"]], ["face_vomiting", "Face Vomiting", "🤮", ["face_with_open_mouth_vomiting"], ["with", "open", "mouth", "sick"]], ["sneezing_face", "Sneezing Face", "🤧", [], ["gesundheit", "sneeze", "sick", "allergy"]], ["hot_face", "Hot Face", "🥵", [], ["feverish", "heat", "red", "sweating"]], ["cold_face", "Cold Face", "🥶", [], ["blue", "freezing", "frozen", "frostbite", "icicles"]], ["woozy_face", "Woozy Face", "🥴", [], ["dizzy", "intoxicated", "tipsy", "wavy"]], ["dizzy_face", "Dizzy Face", "😵", [], ["spent", "unconscious", "xox"]], ["face_with_spiral_eyes", "Face with Spiral Eyes", "😵‍💫", [], ["sick", "ill", "confused", "nauseous", "nausea"]], ["exploding_head", "Exploding Head", "🤯", ["shocked_face_with_exploding_head"], ["shocked", "face", "with", "mind", "blown"]], ["face_with_cowboy_hat", "Cowboy Hat Face", "🤠", [], ["with", "cowgirl"]], ["partying_face", "Partying Face", "🥳", [], ["celebration", "woohoo"]], ["disguised_face", "Disguised Face", "🥸", [], ["pretent", "brows", "glasses", "moustache"]], ["sunglasses", "Smiling Face with Sunglasses", "😎", [], ["cool", "smile", "summer", "beach", "sunglass"]], ["nerd_face", "Nerd Face", "🤓", [], ["nerdy", "geek", "dork"]], ["face_with_monocle", "Face with Monocle", "🧐", [], ["stuffy", "wealthy"]], ["confused", "Confused Face", "😕", [], ["indifference", "huh", "weird", "hmmm", ":/"]], ["face_with_diagonal_mouth", "Face with Diagonal Mouth", "🫤", [], ["skeptic", "confuse", "frustrated", "indifferent"]], ["worried", "Worried Face", "😟", [], ["concern", "nervous", ":("]], ["slightly_frowning_face", "Slightly Frowning Face", "🙁", [], ["disappointed", "sad", "upset"]], ["white_frowning_face", "Frowning Face", "☹️", [], ["white", "sad", "upset", "frown"]], ["open_mouth", "Face with Open Mouth", "😮", [], ["surprise", "impressed", "wow", "whoa", ":O"]], ["hushed", "Hushed Face", "😯", [], ["woo", "shh"]], ["astonished", "Astonished Face", "😲", [], ["xox", "surprised", "poisoned"]], ["flushed", "Flushed Face", "😳", [], ["blush", "shy", "flattered"]], ["pleading_face", "Pleading Face", "🥺", [], ["begging", "mercy", "cry", "tears", "sad", "grievance"]], ["face_holding_back_tears", "Face Holding Back Tears", "🥹", [], ["touched", "gratitude", "cry"]], ["frowning", "Frowning Face with Open Mouth", "😦", [], ["aw", "what"]], ["anguished", "Anguished Face", "😧", [], ["stunned", "nervous"]], ["fearful", "Fearful Face", "😨", [], ["scared", "terrified", "nervous"]], ["cold_sweat", "Anxious Face with Sweat", "😰", [], ["cold", "nervous"]], ["disappointed_relieved", "Sad but Relieved Face", "😥", [], ["disappointed", "phew", "sweat", "nervous"]], ["cry", "Crying Face", "😢", [], ["cry", "tears", "sad", "depressed", "upset", ":'("]], ["sob", "Loudly Crying Face", "😭", [], ["sob", "cry", "tears", "sad", "upset", "depressed"]], ["scream", "Face Screaming in Fear", "😱", [], ["scream", "munch", "scared", "omg"]], ["confounded", "Confounded Face", "😖", [], ["confused", "sick", "unwell", "oops", ":S"]], ["persevere", "Persevering Face", "😣", [], ["persevere", "sick", "no", "upset", "oops"]], ["disappointed", "Disappointed Face", "😞", [], ["sad", "upset", "depressed", ":("]], ["sweat", "Face with Cold Sweat", "😓", [], ["downcast", "hot", "sad", "tired", "exercise"]], ["weary", "Weary Face", "😩", [], ["tired", "sleepy", "sad", "frustrated", "upset"]], ["tired_face", "Tired Face", "😫", [], ["sick", "whine", "upset", "frustrated"]], ["yawning_face", "Yawning Face", "🥱", [], ["tired", "sleepy"]], ["triumph", "Face with Look of Triumph", "😤", [], ["steam", "from", "nose", "gas", "phew", "proud", "pride"]], ["rage", "Pouting Face", "😡", [], ["rage", "angry", "mad", "hate", "despise"]], ["angry", "Angry Face", "😠", [], ["mad", "annoyed", "frustrated"]], ["face_with_symbols_on_mouth", "Face with Symbols on Mouth", "🤬", ["serious_face_with_symbols_covering_mouth"], ["serious", "covering", "swearing", "cursing", "cussing", "profanity", "expletive"]], ["smiling_imp", "Smiling Face with Horns", "😈", [], ["imp", "devil"]], ["imp", "Imp", "👿", [], ["angry", "face", "with", "horns", "devil"]], ["skull", "Skull", "💀", [], ["dead", "skeleton", "creepy", "death"]], ["skull_and_crossbones", "Skull and Crossbones", "☠️", [], ["poison", "danger", "deadly", "scary", "death", "pirate", "evil"]], ["hankey", "Pile of Poo", "💩", ["poop", "shit"], ["hankey", "poop", "shit", "shitface", "fail", "turd"]], ["clown_face", "Clown Face", "🤡", [], []], ["japanese_ogre", "Ogre", "👹", [], ["japanese", "monster", "red", "mask", "halloween", "scary", "creepy", "devil", "demon"]], ["japanese_goblin", "Goblin", "👺", [], ["japanese", "red", "evil", "mask", "monster", "scary", "creepy"]], ["ghost", "Ghost", "👻", [], ["halloween", "spooky", "scary"]], ["alien", "Alien", "👽", [], ["UFO", "paul", "weird", "outer", "space"]], ["space_invader", "Alien Monster", "👾", [], ["space", "invader", "game", "arcade", "play"]], ["robot_face", "Robot", "🤖", [], ["face", "computer", "machine", "bot"]], ["smiley_cat", "Grinning Cat", "😺", [], ["smiley", "animal", "cats", "happy", "smile"]], ["smile_cat", "Grinning Cat with Smiling Eyes", "😸", [], ["smile", "animal", "cats"]], ["joy_cat", "Cat with Tears of Joy", "😹", [], ["animal", "cats", "haha", "happy"]], ["heart_eyes_cat", "Smiling Cat with Heart-Eyes", "😻", [], ["heart", "eyes", "animal", "love", "like", "affection", "cats", "valentines"]], ["smirk_cat", "Cat with Wry Smile", "😼", [], ["smirk", "animal", "cats"]], ["kissing_cat", "Kissing Cat", "😽", [], ["animal", "cats", "kiss"]], ["scream_cat", "Weary Cat", "🙀", [], ["scream", "animal", "cats", "munch", "scared"]], ["crying_cat_face", "Crying Cat", "😿", [], ["face", "animal", "tears", "weep", "sad", "cats", "upset", "cry"]], ["pouting_cat", "Pouting Cat", "😾", [], ["animal", "cats"]], ["see_no_evil", "See-No-Evil Monkey", "🙈", [], ["see", "no", "evil", "animal", "nature", "haha"]], ["hear_no_evil", "Hear-No-Evil Monkey", "🙉", [], ["hear", "no", "evil", "animal", "nature"]], ["speak_no_evil", "Speak-No-Evil Monkey", "🙊", [], ["speak", "no", "evil", "animal", "nature", "omg"]], ["love_letter", "Love Letter", "💌", [], ["email", "like", "affection", "envelope", "valentines"]], ["cupid", "Heart with Arrow", "💘", [], ["cupid", "love", "like", "affection", "valentines"]], ["gift_heart", "Heart with Ribbon", "💝", [], ["gift", "love", "valentines"]], ["sparkling_heart", "Sparkling Heart", "💖", [], ["love", "like", "affection", "valentines"]], ["heartpulse", "Growing Heart", "💗", [], ["heartpulse", "like", "love", "affection", "valentines", "pink"]], ["heartbeat", "Beating Heart", "💓", [], ["heartbeat", "love", "like", "affection", "valentines", "pink"]], ["revolving_hearts", "Revolving Hearts", "💞", [], ["love", "like", "affection", "valentines"]], ["two_hearts", "Two Hearts", "💕", [], ["love", "like", "affection", "valentines", "heart"]], ["heart_decoration", "Heart Decoration", "💟", [], ["purple", "square", "love", "like"]], ["heavy_heart_exclamation_mark_ornament", "Heart Exclamation", "❣️", [], ["heavy", "mark", "ornament", "decoration", "love"]], ["broken_heart", "Broken Heart", "💔", [], ["sad", "sorry", "break", "heartbreak"]], ["heart_on_fire", "Heart on Fire", "❤️‍🔥", [], ["passionate", "enthusiastic"]], ["mending_heart", "Mending Heart", "❤️‍🩹", [], ["broken", "bandage", "wounded"]], ["heart", "Red Heart", "❤️", [], ["love", "like", "valentines"]], ["pink_heart", "Pink Heart", "🩷", [], ["valentines"]], ["orange_heart", "Orange Heart", "🧡", [], ["love", "like", "affection", "valentines"]], ["yellow_heart", "Yellow Heart", "💛", [], ["love", "like", "affection", "valentines"]], ["green_heart", "Green Heart", "💚", [], ["love", "like", "affection", "valentines"]], ["blue_heart", "Blue Heart", "💙", [], ["love", "like", "affection", "valentines"]], ["light_blue_heart", "Light Blue Heart", "🩵", [], ["ice", "baby"]], ["purple_heart", "Purple Heart", "💜", [], ["love", "like", "affection", "valentines"]], ["brown_heart", "Brown Heart", "🤎", [], ["coffee"]], ["black_heart", "Black Heart", "🖤", [], ["evil"]], ["grey_heart", "Grey Heart", "🩶", [], ["silver", "monochrome"]], ["white_heart", "White Heart", "🤍", [], ["pure"]], ["kiss", "Kiss Mark", "💋", [], ["face", "lips", "love", "like", "affection", "valentines"]], ["anger", "Anger Symbol", "💢", [], ["angry", "mad"]], ["boom", "Collision", "💥", ["collision"], ["boom", "bomb", "explode", "explosion", "blown"]], ["dizzy", "Dizzy", "💫", [], ["star", "sparkle", "shoot", "magic"]], ["sweat_drops", "Sweat Droplets", "💦", [], ["drops", "water", "drip", "oops"]], ["dash", "Dash Symbol", "💨", [], ["dashing", "away", "wind", "air", "fast", "shoo", "fart", "smoke", "puff"]], ["hole", "Hole", "🕳️", [], ["embarrassing"]], ["speech_balloon", "Speech Balloon", "💬", [], ["bubble", "words", "message", "talk", "chatting"]], ["eye-in-speech-bubble", "Eye in Speech Bubble", "👁️‍🗨️", [], ["in-speech-bubble", "info"]], ["left_speech_bubble", "Left Speech Bubble", "🗨️", [], ["words", "message", "talk", "chatting"]], ["right_anger_bubble", "Right Anger Bubble", "🗯️", [], ["caption", "speech", "thinking", "mad"]], ["thought_balloon", "Thought Balloon", "💭", [], ["bubble", "cloud", "speech", "thinking", "dream"]], ["zzz", "Zzz", "💤", [], ["sleepy", "tired", "dream"]], ["wave", "Waving Hand", "👋", [], ["wave", "hands", "gesture", "goodbye", "solong", "farewell", "hello", "hi", "palm"]], ["raised_back_of_hand", "Raised Back of Hand", "🤚", [], ["fingers", "backhand"]], ["raised_hand_with_fingers_splayed", "Hand with Fingers Splayed", "🖐️", [], ["raised", "palm"]], ["hand", "Raised Hand", "✋", ["raised_hand"], ["fingers", "stop", "highfive", "high", "five", "palm", "ban"]], ["spock-hand", "Vulcan Salute", "🖖", [], ["spock", "hand", "fingers", "star", "trek"]], ["rightwards_hand", "Rightwards Hand", "🫱", [], ["palm", "offer"]], ["leftwards_hand", "Leftwards Hand", "🫲", [], ["palm", "offer"]], ["palm_down_hand", "Palm Down Hand", "🫳", [], ["drop"]], ["palm_up_hand", "Palm Up Hand", "🫴", [], ["lift", "offer", "demand"]], ["leftwards_pushing_hand", "Leftwards Pushing Hand", "🫷", [], ["highfive", "high", "five", "pressing", "stop"]], ["rightwards_pushing_hand", "Rightwards Pushing Hand", "🫸", [], ["highfive", "high", "five", "pressing", "stop"]], ["ok_hand", "Ok Hand", "👌", [], ["fingers", "limbs", "perfect", "okay"]], ["pinched_fingers", "Pinched Fingers", "🤌", [], ["size", "tiny", "small"]], ["pinching_hand", "Pinching Hand", "🤏", [], ["tiny", "small", "size"]], ["v", "Victory Hand", "✌️", [], ["v", "fingers", "ohyeah", "peace", "two"]], ["crossed_fingers", "Crossed Fingers", "🤞", ["hand_with_index_and_middle_fingers_crossed"], ["hand", "with", "index", "and", "middle", "good", "lucky"]], ["hand_with_index_finger_and_thumb_crossed", "Hand with Index Finger and Thumb Crossed", "🫰", [], ["heart", "love", "money", "expensive"]], ["i_love_you_hand_sign", "Love-You Gesture", "🤟", [], ["i", "love", "you", "hand", "sign", "fingers"]], ["the_horns", "Sign of the Horns", "🤘", ["sign_of_the_horns"], ["hand", "fingers", "evil", "eye", "rock", "on"]], ["call_me_hand", "Call Me Hand", "🤙", [], ["hands", "gesture", "shaka"]], ["point_left", "Backhand Index Pointing Left", "👈", [], ["point", "direction", "fingers", "hand"]], ["point_right", "Backhand Index Pointing Right", "👉", [], ["point", "fingers", "hand", "direction"]], ["point_up_2", "Backhand Index Pointing Up", "👆", [], ["point", "2", "fingers", "hand", "direction"]], ["middle_finger", "Middle Finger", "🖕", ["reversed_hand_with_middle_finger_extended"], ["reversed", "hand", "with", "extended", "fingers", "rude", "flipping"]], ["point_down", "Backhand Index Pointing Down", "👇", [], ["point", "fingers", "hand", "direction"]], ["point_up", "Index Pointing Up", "☝️", [], ["point", "hand", "fingers", "direction"]], ["index_pointing_at_the_viewer", "Index Pointing at the Viewer", "🫵", [], ["you", "recruit"]], ["+1", "Thumbs Up", "👍", ["thumbsup", "thumbs_up"], ["+1", "thumbsup", "yes", "awesome", "good", "agree", "accept", "cool", "hand", "like"]], ["-1", "Thumbs Down", "👎", ["thumbsdown", "thumbs_down"], ["-1", "thumbsdown", "no", "dislike", "hand"]], ["fist", "Raised Fist", "✊", [], ["fingers", "hand", "grasp"]], ["facepunch", "Oncoming Fist", "👊", ["punch"], ["facepunch", "punch", "angry", "violence", "hit", "attack", "hand"]], ["left-facing_fist", "Left-Facing Fist", "🤛", [], ["left", "facing", "hand", "fistbump"]], ["right-facing_fist", "Right-Facing Fist", "🤜", [], ["right", "facing", "hand", "fistbump"]], ["clap", "Clapping Hands", "👏", [], ["clap", "praise", "applause", "congrats", "yay"]], ["raised_hands", "Raising Hands", "🙌", [], ["raised", "gesture", "hooray", "yea", "celebration"]], ["heart_hands", "Heart Hands", "🫶", [], ["love", "appreciation", "support"]], ["open_hands", "Open Hands", "👐", [], ["fingers", "butterfly"]], ["palms_up_together", "Palms Up Together", "🤲", [], ["hands", "gesture", "cupped", "prayer"]], ["handshake", "Handshake", "🤝", [], ["agreement", "shake"]], ["pray", "Folded Hands", "🙏", [], ["pray", "please", "hope", "wish", "namaste", "highfive", "high", "five", "thank", "you", "thanks", "appreciate"]], ["writing_hand", "Writing Hand", "✍️", [], ["lower", "left", "ballpoint", "pen", "stationery", "write", "compose"]], ["nail_care", "Nail Polish", "💅", [], ["care", "beauty", "manicure", "finger", "fashion"]], ["selfie", "Selfie", "🤳", [], ["camera", "phone"]], ["muscle", "Flexed Biceps", "💪", [], ["muscle", "arm", "flex", "hand", "summer", "strong"]], ["mechanical_arm", "Mechanical Arm", "🦾", [], ["accessibility"]], ["mechanical_leg", "Mechanical Leg", "🦿", [], ["accessibility"]], ["leg", "Leg", "🦵", [], ["kick", "limb"]], ["foot", "Foot", "🦶", [], ["kick", "stomp"]], ["ear", "Ear", "👂", [], ["face", "hear", "sound", "listen"]], ["ear_with_hearing_aid", "Ear with Hearing Aid", "🦻", [], ["accessibility"]], ["nose", "Nose", "👃", [], ["smell", "sniff"]], ["brain", "Brain", "🧠", [], ["smart", "intelligent"]], ["anatomical_heart", "Anatomical Heart", "🫀", [], ["health", "heartbeat"]], ["lungs", "Lungs", "🫁", [], ["breathe"]], ["tooth", "Tooth", "🦷", [], ["teeth", "dentist"]], ["bone", "Bone", "🦴", [], ["skeleton"]], ["eyes", "Eyes", "👀", [], ["look", "watch", "stalk", "peek", "see"]], ["eye", "Eye", "👁️", [], ["face", "look", "see", "watch", "stare"]], ["tongue", "Tongue", "👅", [], ["mouth", "playful"]], ["lips", "Mouth", "👄", [], ["lips", "kiss"]], ["biting_lip", "Biting Lip", "🫦", [], ["flirt", "sexy", "pain", "worry"]], ["baby", "Baby", "👶", [], ["child", "boy", "girl", "toddler"]], ["child", "Child", "🧒", [], ["gender", "neutral", "young"]], ["boy", "Boy", "👦", [], ["man", "male", "guy", "teenager"]], ["girl", "Girl", "👧", [], ["female", "woman", "teenager"]], ["adult", "Adult", "🧑", [], ["person", "gender", "neutral"]], ["person_with_blond_hair", "Person Blond Hair", "👱", [], ["with", "hairstyle"]], ["man", "Man", "👨", [], ["mustache", "father", "dad", "guy", "classy", "sir", "moustache"]], ["bearded_person", "Person Beard", "🧔", [], ["bearded", "man", "bewhiskered"]], ["man_with_beard", "Man: Beard", "🧔‍♂️", [], ["man", "with", "facial", "hair"]], ["woman_with_beard", "Woman: Beard", "🧔‍♀️", [], ["woman", "with", "facial", "hair"]], ["red_haired_man", "Man: Red Hair", "👨‍🦰", [], ["haired", "man", "hairstyle"]], ["curly_haired_man", "Man: Curly Hair", "👨‍🦱", [], ["haired", "man", "hairstyle"]], ["white_haired_man", "Man: White Hair", "👨‍🦳", [], ["haired", "man", "old", "elder"]], ["bald_man", "Man: Bald", "👨‍🦲", [], ["man", "hairless"]], ["woman", "Woman", "👩", [], ["female", "girls", "lady"]], ["red_haired_woman", "Woman: Red Hair", "👩‍🦰", [], ["haired", "woman", "hairstyle"]], ["red_haired_person", "Person: Red Hair", "🧑‍🦰", [], ["haired", "person", "hairstyle"]], ["curly_haired_woman", "Woman: Curly Hair", "👩‍🦱", [], ["haired", "woman", "hairstyle"]], ["curly_haired_person", "Person: Curly Hair", "🧑‍🦱", [], ["haired", "person", "hairstyle"]], ["white_haired_woman", "Woman: White Hair", "👩‍🦳", [], ["haired", "woman", "old", "elder"]], ["white_haired_person", "Person: White Hair", "🧑‍🦳", [], ["haired", "person", "elder", "old"]], ["bald_woman", "Woman: Bald", "👩‍🦲", [], ["woman", "hairless"]], ["bald_person", "Person: Bald", "🧑‍🦲", [], ["person", "hairless"]], ["blond-haired-woman", "Woman: Blond Hair", "👱‍♀️", [], ["haired-woman", "woman", "female", "girl", "blonde", "person"]], ["blond-haired-man", "Man: Blond Hair", "👱‍♂️", [], ["haired-man", "man", "male", "boy", "blonde", "guy", "person"]], ["older_adult", "Older Adult", "🧓", [], ["person", "human", "elder", "senior", "gender", "neutral"]], ["older_man", "Old Man", "👴", [], ["older", "human", "male", "men", "elder", "senior"]], ["older_woman", "Old Woman", "👵", [], ["older", "human", "female", "women", "lady", "elder", "senior"]], ["person_frowning", "Person Frowning", "🙍", [], ["worried"]], ["man-frowning", "Man Frowning", "🙍‍♂️", [], ["male", "boy", "sad", "depressed", "discouraged", "unhappy"]], ["woman-frowning", "Woman Frowning", "🙍‍♀️", [], ["female", "girl", "sad", "depressed", "discouraged", "unhappy"]], ["person_with_pouting_face", "Person Pouting", "🙎", [], ["with", "face", "upset"]], ["man-pouting", "Man Pouting", "🙎‍♂️", [], ["male", "boy"]], ["woman-pouting", "Woman Pouting", "🙎‍♀️", [], ["female", "girl"]], ["no_good", "Person Gesturing No", "🙅", [], ["good", "decline"]], ["man-gesturing-no", "Man Gesturing No", "🙅‍♂️", [], ["gesturing-no", "male", "boy", "nope"]], ["woman-gesturing-no", "Woman Gesturing No", "🙅‍♀️", [], ["gesturing-no", "female", "girl", "nope"]], ["ok_woman", "Person Gesturing Ok", "🙆", [], ["woman", "agree"]], ["man-gesturing-ok", "Man Gesturing Ok", "🙆‍♂️", [], ["gesturing-ok", "men", "boy", "male", "blue", "human"]], ["woman-gesturing-ok", "Woman Gesturing Ok", "🙆‍♀️", [], ["gesturing-ok", "women", "girl", "female", "pink", "human"]], ["information_desk_person", "Person Tipping Hand", "💁", [], ["information", "desk"]], ["man-tipping-hand", "Man Tipping Hand", "💁‍♂️", [], ["tipping-hand", "male", "boy", "human", "information"]], ["woman-tipping-hand", "Woman Tipping Hand", "💁‍♀️", [], ["tipping-hand", "female", "girl", "human", "information"]], ["raising_hand", "Person Raising Hand", "🙋", [], ["question"]], ["man-raising-hand", "Man Raising Hand", "🙋‍♂️", [], ["raising-hand", "male", "boy"]], ["woman-raising-hand", "Woman Raising Hand", "🙋‍♀️", [], ["raising-hand", "female", "girl"]], ["deaf_person", "Deaf Person", "🧏", [], ["accessibility"]], ["deaf_man", "Deaf Man", "🧏‍♂️", [], ["accessibility"]], ["deaf_woman", "Deaf Woman", "🧏‍♀️", [], ["accessibility"]], ["bow", "Person Bowing", "🙇", [], ["bow", "respectiful"]], ["man-bowing", "Man Bowing", "🙇‍♂️", [], ["male", "boy"]], ["woman-bowing", "Woman Bowing", "🙇‍♀️", [], ["female", "girl"]], ["face_palm", "Face Palm", "🤦", [], ["person", "facepalming", "disappointed"]], ["man-facepalming", "Man Facepalming", "🤦‍♂️", [], ["male", "boy", "disbelief"]], ["woman-facepalming", "Woman Facepalming", "🤦‍♀️", [], ["female", "girl", "disbelief"]], ["shrug", "Shrug", "🤷", [], ["person", "shrugging", "regardless"]], ["man-shrugging", "Man Shrugging", "🤷‍♂️", [], ["male", "boy", "confused", "indifferent", "doubt"]], ["woman-shrugging", "Woman Shrugging", "🤷‍♀️", [], ["female", "girl", "confused", "indifferent", "doubt"]], ["health_worker", "Health Worker", "🧑‍⚕️", [], ["hospital"]], ["male-doctor", "Man Health Worker", "👨‍⚕️", [], ["male", "doctor", "nurse", "therapist", "healthcare", "human"]], ["female-doctor", "Woman Health Worker", "👩‍⚕️", [], ["female", "doctor", "nurse", "therapist", "healthcare", "human"]], ["student", "Student", "🧑‍🎓", [], ["learn"]], ["male-student", "Man Student", "👨‍🎓", [], ["male", "graduate", "human"]], ["female-student", "Woman Student", "👩‍🎓", [], ["female", "graduate", "human"]], ["teacher", "Teacher", "🧑‍🏫", [], ["professor"]], ["male-teacher", "Man Teacher", "👨‍🏫", [], ["male", "instructor", "professor", "human"]], ["female-teacher", "Woman Teacher", "👩‍🏫", [], ["female", "instructor", "professor", "human"]], ["judge", "Judge", "🧑‍⚖️", [], ["law"]], ["male-judge", "Man Judge", "👨‍⚖️", [], ["male", "justice", "court", "human"]], ["female-judge", "Woman Judge", "👩‍⚖️", [], ["female", "justice", "court", "human"]], ["farmer", "Farmer", "🧑‍🌾", [], ["crops"]], ["male-farmer", "Man Farmer", "👨‍🌾", [], ["male", "rancher", "gardener", "human"]], ["female-farmer", "Woman Farmer", "👩‍🌾", [], ["female", "rancher", "gardener", "human"]], ["cook", "Cook", "🧑‍🍳", [], ["food", "kitchen", "culinary"]], ["male-cook", "Man Cook", "👨‍🍳", [], ["male", "chef", "human"]], ["female-cook", "Woman Cook", "👩‍🍳", [], ["female", "chef", "human"]], ["mechanic", "Mechanic", "🧑‍🔧", [], ["worker", "technician"]], ["male-mechanic", "Man Mechanic", "👨‍🔧", [], ["male", "plumber", "human", "wrench"]], ["female-mechanic", "Woman Mechanic", "👩‍🔧", [], ["female", "plumber", "human", "wrench"]], ["factory_worker", "Factory Worker", "🧑‍🏭", [], ["labor"]], ["male-factory-worker", "Man Factory Worker", "👨‍🏭", [], ["male", "factory-worker", "assembly", "industrial", "human"]], ["female-factory-worker", "Woman Factory Worker", "👩‍🏭", [], ["female", "factory-worker", "assembly", "industrial", "human"]], ["office_worker", "Office Worker", "🧑‍💼", [], ["business"]], ["male-office-worker", "Man Office Worker", "👨‍💼", [], ["male", "office-worker", "business", "manager", "human"]], ["female-office-worker", "Woman Office Worker", "👩‍💼", [], ["female", "office-worker", "business", "manager", "human"]], ["scientist", "Scientist", "🧑‍🔬", [], ["chemistry"]], ["male-scientist", "Man Scientist", "👨‍🔬", [], ["male", "biologist", "chemist", "engineer", "physicist", "human"]], ["female-scientist", "Woman Scientist", "👩‍🔬", [], ["female", "biologist", "chemist", "engineer", "physicist", "human"]], ["technologist", "Technologist", "🧑‍💻", [], ["computer"]], ["male-technologist", "Man Technologist", "👨‍💻", ["man_technologist", "man-technologist"], ["male", "coder", "developer", "engineer", "programmer", "software", "human", "laptop", "computer"]], ["female-technologist", "Woman Technologist", "👩‍💻", ["woman_technologist", "woman-technologist"], ["female", "coder", "developer", "engineer", "programmer", "software", "human", "laptop", "computer"]], ["singer", "Singer", "🧑‍🎤", [], ["song", "artist", "performer"]], ["male-singer", "Man Singer", "👨‍🎤", [], ["male", "rockstar", "entertainer", "human"]], ["female-singer", "Woman Singer", "👩‍🎤", [], ["female", "rockstar", "entertainer", "human"]], ["artist", "Artist", "🧑‍🎨", [], ["painting", "draw", "creativity"]], ["male-artist", "Man Artist", "👨‍🎨", [], ["male", "painter", "human"]], ["female-artist", "Woman Artist", "👩‍🎨", [], ["female", "painter", "human"]], ["pilot", "Pilot", "🧑‍✈️", [], ["fly", "plane", "airplane"]], ["male-pilot", "Man Pilot", "👨‍✈️", [], ["male", "aviator", "plane", "human"]], ["female-pilot", "Woman Pilot", "👩‍✈️", [], ["female", "aviator", "plane", "human"]], ["astronaut", "Astronaut", "🧑‍🚀", [], ["outerspace"]], ["male-astronaut", "Man Astronaut", "👨‍🚀", [], ["male", "space", "rocket", "human"]], ["female-astronaut", "Woman Astronaut", "👩‍🚀", [], ["female", "space", "rocket", "human"]], ["firefighter", "Firefighter", "🧑‍🚒", [], ["fire"]], ["male-firefighter", "Man Firefighter", "👨‍🚒", [], ["male", "fireman", "human"]], ["female-firefighter", "Woman Firefighter", "👩‍🚒", [], ["female", "fireman", "human"]], ["cop", "Police Officer", "👮", [], ["cop"]], ["male-police-officer", "Man Police Officer", "👮‍♂️", [], ["male", "police-officer", "law", "legal", "enforcement", "arrest", "911"]], ["female-police-officer", "Woman Police Officer", "👮‍♀️", [], ["female", "police-officer", "law", "legal", "enforcement", "arrest", "911"]], ["sleuth_or_spy", "Detective", "🕵️", [], ["sleuth", "or", "spy", "human"]], ["male-detective", "Man Detective", "🕵️‍♂️", [], ["male", "crime"]], ["female-detective", "Woman Detective", "🕵️‍♀️", [], ["female", "human", "spy"]], ["guardsman", "Guard", "💂", [], ["guardsman", "protect"]], ["male-guard", "Man Guard", "💂‍♂️", [], ["male", "uk", "gb", "british", "guy", "royal"]], ["female-guard", "Woman Guard", "💂‍♀️", [], ["female", "uk", "gb", "british", "royal"]], ["ninja", "Ninja", "🥷", [], ["ninjutsu", "skills", "japanese"]], ["construction_worker", "Construction Worker", "👷", [], ["labor", "build"]], ["male-construction-worker", "Man Construction Worker", "👷‍♂️", [], ["male", "construction-worker", "human", "wip", "guy", "build", "labor"]], ["female-construction-worker", "Woman Construction Worker", "👷‍♀️", [], ["female", "construction-worker", "human", "wip", "build", "labor"]], ["person_with_crown", "Person with Crown", "🫅", [], ["royalty", "power"]], ["prince", "Prince", "🤴", [], ["boy", "man", "male", "crown", "royal", "king"]], ["princess", "Princess", "👸", [], ["girl", "woman", "female", "blond", "crown", "royal", "queen"]], ["man_with_turban", "Man with Turban", "👳", [], ["person", "wearing", "headdress"]], ["man-wearing-turban", "Man Wearing Turban", "👳‍♂️", [], ["wearing-turban", "male", "indian", "hinduism", "arabs"]], ["woman-wearing-turban", "Woman Wearing Turban", "👳‍♀️", [], ["wearing-turban", "female", "indian", "hinduism", "arabs"]], ["man_with_gua_pi_mao", "Man with Gua Pi Mao", "👲", [], ["skullcap", "male", "boy", "chinese"]], ["person_with_headscarf", "Woman with Headscarf", "🧕", [], ["person", "female", "hijab", "mantilla", "tichel"]], ["person_in_tuxedo", "Man in Tuxedo", "🤵", [], ["person", "couple", "marriage", "wedding", "groom"]], ["man_in_tuxedo", "Man in Tuxedo", "🤵‍♂️", [], ["formal", "fashion"]], ["woman_in_tuxedo", "Woman in Tuxedo", "🤵‍♀️", [], ["formal", "fashion"]], ["bride_with_veil", "Bride with Veil", "👰", [], ["couple", "marriage", "wedding", "woman"]], ["man_with_veil", "Man with Veil", "👰‍♂️", [], ["wedding", "marriage"]], ["woman_with_veil", "Woman with Veil", "👰‍♀️", [], ["wedding", "marriage"]], ["pregnant_woman", "Pregnant Woman", "🤰", [], ["baby"]], ["pregnant_man", "Pregnant Man", "🫃", [], ["baby", "belly"]], ["pregnant_person", "Pregnant Person", "🫄", [], ["baby", "belly"]], ["breast-feeding", "Breast-Feeding", "🤱", [], ["breast", "feeding", "nursing", "baby"]], ["woman_feeding_baby", "Woman Feeding Baby", "👩‍🍼", [], ["birth", "food"]], ["man_feeding_baby", "Man Feeding Baby", "👨‍🍼", [], ["birth", "food"]], ["person_feeding_baby", "Person Feeding Baby", "🧑‍🍼", [], ["birth", "food"]], ["angel", "Baby Angel", "👼", [], ["heaven", "wings", "halo"]], ["santa", "Santa Claus", "🎅", [], ["festival", "man", "male", "xmas", "father", "christmas"]], ["mrs_claus", "Mrs. Claus", "🤶", ["mother_christmas"], ["mrs", "mother", "christmas", "woman", "female", "xmas"]], ["mx_claus", "Mx Claus", "🧑‍🎄", [], ["christmas"]], ["superhero", "Superhero", "🦸", [], ["marvel"]], ["male_superhero", "Man Superhero", "🦸‍♂️", [], ["male", "good", "hero", "superpowers"]], ["female_superhero", "Woman Superhero", "🦸‍♀️", [], ["female", "good", "heroine", "superpowers"]], ["supervillain", "Supervillain", "🦹", [], ["marvel"]], ["male_supervillain", "Man Supervillain", "🦹‍♂️", [], ["male", "evil", "bad", "criminal", "hero", "superpowers"]], ["female_supervillain", "Woman Supervillain", "🦹‍♀️", [], ["female", "evil", "bad", "criminal", "heroine", "superpowers"]], ["mage", "Mage", "🧙", [], ["magic"]], ["male_mage", "Man Mage", "🧙‍♂️", [], ["male", "sorcerer"]], ["female_mage", "Woman Mage", "🧙‍♀️", [], ["female", "witch"]], ["fairy", "Fairy", "🧚", [], ["wings", "magical"]], ["male_fairy", "Man Fairy", "🧚‍♂️", [], ["male"]], ["female_fairy", "Woman Fairy", "🧚‍♀️", [], ["female"]], ["vampire", "Vampire", "🧛", [], ["blood", "twilight"]], ["male_vampire", "Man Vampire", "🧛‍♂️", [], ["male", "dracula"]], ["female_vampire", "Woman Vampire", "🧛‍♀️", [], ["female"]], ["merperson", "Merperson", "🧜", [], ["sea"]], ["merman", "Merman", "🧜‍♂️", [], ["man", "male", "triton"]], ["mermaid", "Mermaid", "🧜‍♀️", [], ["woman", "female", "merwoman", "ariel"]], ["elf", "Elf", "🧝", [], ["magical"]], ["male_elf", "Man Elf", "🧝‍♂️", [], ["male"]], ["female_elf", "Woman Elf", "🧝‍♀️", [], ["female"]], ["genie", "Genie", "🧞", [], ["magical", "wishes"]], ["male_genie", "Man Genie", "🧞‍♂️", [], ["male"]], ["female_genie", "Woman Genie", "🧞‍♀️", [], ["female"]], ["zombie", "Zombie", "🧟", [], ["dead"]], ["male_zombie", "Man Zombie", "🧟‍♂️", [], ["male", "dracula", "undead", "walking", "dead"]], ["female_zombie", "Woman Zombie", "🧟‍♀️", [], ["female", "undead", "walking", "dead"]], ["troll", "Troll", "🧌", [], ["mystical", "monster"]], ["massage", "Face Massage", "💆", [], ["person", "getting", "relax"]], ["man-getting-massage", "Man Getting Massage", "💆‍♂️", [], ["getting-massage", "male", "boy", "head"]], ["woman-getting-massage", "Woman Getting Massage", "💆‍♀️", [], ["getting-massage", "female", "girl", "head"]], ["haircut", "Haircut", "💇", [], ["person", "getting", "hairstyle"]], ["man-getting-haircut", "Man Getting Haircut", "💇‍♂️", [], ["getting-haircut", "male", "boy"]], ["woman-getting-haircut", "Woman Getting Haircut", "💇‍♀️", [], ["getting-haircut", "female", "girl"]], ["walking", "Pedestrian", "🚶", [], ["walking", "person", "move"]], ["man-walking", "Man Walking", "🚶‍♂️", [], ["human", "feet", "steps"]], ["woman-walking", "Woman Walking", "🚶‍♀️", [], ["human", "feet", "steps", "female"]], ["standing_person", "Standing Person", "🧍", [], ["still"]], ["man_standing", "Man Standing", "🧍‍♂️", [], ["still"]], ["woman_standing", "Woman Standing", "🧍‍♀️", [], ["still"]], ["kneeling_person", "Kneeling Person", "🧎", [], ["pray", "respectful"]], ["man_kneeling", "Man Kneeling", "🧎‍♂️", [], ["pray", "respectful"]], ["woman_kneeling", "Woman Kneeling", "🧎‍♀️", [], ["respectful", "pray"]], ["person_with_probing_cane", "Person with White Cane", "🧑‍🦯", [], ["probing", "blind"]], ["man_with_probing_cane", "Man with White Cane", "👨‍🦯", [], ["probing", "blind"]], ["woman_with_probing_cane", "Woman with White Cane", "👩‍🦯", [], ["probing", "blind"]], ["person_in_motorized_wheelchair", "Person in Motorized Wheelchair", "🧑‍🦼", [], ["disability", "accessibility"]], ["man_in_motorized_wheelchair", "Man in Motorized Wheelchair", "👨‍🦼", [], ["disability", "accessibility"]], ["woman_in_motorized_wheelchair", "Woman in Motorized Wheelchair", "👩‍🦼", [], ["disability", "accessibility"]], ["person_in_manual_wheelchair", "Person in Manual Wheelchair", "🧑‍🦽", [], ["disability", "accessibility"]], ["man_in_manual_wheelchair", "Man in Manual Wheelchair", "👨‍🦽", [], ["disability", "accessibility"]], ["woman_in_manual_wheelchair", "Woman in Manual Wheelchair", "👩‍🦽", [], ["disability", "accessibility"]], ["runner", "Runner", "🏃", ["running"], ["running", "person", "move"]], ["man-running", "Man Running", "🏃‍♂️", [], ["walking", "exercise", "race"]], ["woman-running", "Woman Running", "🏃‍♀️", [], ["walking", "exercise", "race", "female"]], ["dancer", "Dancer", "💃", [], ["woman", "dancing", "female", "girl", "fun"]], ["man_dancing", "Man Dancing", "🕺", [], ["male", "boy", "fun", "dancer"]], ["man_in_business_suit_levitating", "Person in Suit Levitating", "🕴️", [], ["man", "business", "levitate", "hover", "jump"]], ["dancers", "Woman with Bunny Ears", "👯", [], ["dancers", "people", "perform", "costume"]], ["men-with-bunny-ears-partying", "Men with Bunny Ears", "👯‍♂️", ["man-with-bunny-ears-partying"], ["with-bunny-ears-partying", "man", "male", "boys"]], ["women-with-bunny-ears-partying", "Women with Bunny Ears", "👯‍♀️", ["woman-with-bunny-ears-partying"], ["with-bunny-ears-partying", "woman", "female", "girls"]], ["person_in_steamy_room", "Person in Steamy Room", "🧖", [], ["relax", "spa"]], ["man_in_steamy_room", "Man in Steamy Room", "🧖‍♂️", [], ["male", "spa", "steamroom", "sauna"]], ["woman_in_steamy_room", "Woman in Steamy Room", "🧖‍♀️", [], ["female", "spa", "steamroom", "sauna"]], ["person_climbing", "Person Climbing", "🧗", [], ["sport"]], ["man_climbing", "Man Climbing", "🧗‍♂️", [], ["sports", "hobby", "male", "rock"]], ["woman_climbing", "Woman Climbing", "🧗‍♀️", [], ["sports", "hobby", "female", "rock"]], ["fencer", "Fencer", "🤺", [], ["person", "fencing", "sports", "sword"]], ["horse_racing", "Horse Racing", "🏇", [], ["animal", "betting", "competition", "gambling", "luck"]], ["skier", "Skier", "⛷️", [], ["sports", "winter", "snow"]], ["snowboarder", "Snowboarder", "🏂", [], ["sports", "winter"]], ["golfer", "Person Golfing", "🏌️", [], ["golfer", "sports", "business"]], ["man-golfing", "Man Golfing", "🏌️‍♂️", [], ["sport"]], ["woman-golfing", "Woman Golfing", "🏌️‍♀️", [], ["sports", "business", "female"]], ["surfer", "Surfer", "🏄", [], ["person", "surfing", "sport", "sea"]], ["man-surfing", "Man Surfing", "🏄‍♂️", [], ["sports", "ocean", "sea", "summer", "beach"]], ["woman-surfing", "Woman Surfing", "🏄‍♀️", [], ["sports", "ocean", "sea", "summer", "beach", "female"]], ["rowboat", "Rowboat", "🚣", [], ["person", "rowing", "boat", "sport", "move"]], ["man-rowing-boat", "Man Rowing Boat", "🚣‍♂️", [], ["rowing-boat", "sports", "hobby", "water", "ship"]], ["woman-rowing-boat", "Woman Rowing Boat", "🚣‍♀️", [], ["rowing-boat", "sports", "hobby", "water", "ship", "female"]], ["swimmer", "Swimmer", "🏊", [], ["person", "swimming", "sport", "pool"]], ["man-swimming", "Man Swimming", "🏊‍♂️", [], ["sports", "exercise", "human", "athlete", "water", "summer"]], ["woman-swimming", "Woman Swimming", "🏊‍♀️", [], ["sports", "exercise", "human", "athlete", "water", "summer", "female"]], ["person_with_ball", "Person Bouncing Ball", "⛹️", [], ["with", "sports", "human"]], ["man-bouncing-ball", "Man Bouncing Ball", "⛹️‍♂️", [], ["bouncing-ball", "sport"]], ["woman-bouncing-ball", "Woman Bouncing Ball", "⛹️‍♀️", [], ["bouncing-ball", "sports", "human", "female"]], ["weight_lifter", "Person Lifting Weights", "🏋️", [], ["weight", "lifter", "sports", "training", "exercise"]], ["man-lifting-weights", "Man Lifting Weights", "🏋️‍♂️", [], ["lifting-weights", "sport"]], ["woman-lifting-weights", "Woman Lifting Weights", "🏋️‍♀️", [], ["lifting-weights", "sports", "training", "exercise", "female"]], ["bicyclist", "Bicyclist", "🚴", [], ["person", "biking", "sport", "move"]], ["man-biking", "Man Biking", "🚴‍♂️", [], ["sports", "bike", "exercise", "hipster"]], ["woman-biking", "Woman Biking", "🚴‍♀️", [], ["sports", "bike", "exercise", "hipster", "female"]], ["mountain_bicyclist", "Mountain Bicyclist", "🚵", [], ["person", "biking", "sport", "move"]], ["man-mountain-biking", "Man Mountain Biking", "🚵‍♂️", [], ["mountain-biking", "transportation", "sports", "human", "race", "bike"]], ["woman-mountain-biking", "Woman Mountain Biking", "🚵‍♀️", [], ["mountain-biking", "transportation", "sports", "human", "race", "bike", "female"]], ["person_doing_cartwheel", "Person Cartwheeling", "🤸", [], ["doing", "cartwheel", "sport", "gymnastic"]], ["man-cartwheeling", "Man Cartwheeling", "🤸‍♂️", [], ["gymnastics"]], ["woman-cartwheeling", "Woman Cartwheeling", "🤸‍♀️", [], ["gymnastics"]], ["wrestlers", "Wrestlers", "🤼", [], ["people", "wrestling", "sport"]], ["man-wrestling", "Men Wrestling", "🤼‍♂️", [], ["man", "sports", "wrestlers"]], ["woman-wrestling", "Women Wrestling", "🤼‍♀️", [], ["woman", "sports", "wrestlers"]], ["water_polo", "Water Polo", "🤽", [], ["person", "playing", "sport"]], ["man-playing-water-polo", "Man Playing Water Polo", "🤽‍♂️", [], ["playing-water-polo", "sports", "pool"]], ["woman-playing-water-polo", "Woman Playing Water Polo", "🤽‍♀️", [], ["playing-water-polo", "sports", "pool"]], ["handball", "Handball", "🤾", [], ["person", "playing", "sport"]], ["man-playing-handball", "Man Playing Handball", "🤾‍♂️", [], ["playing-handball", "sports"]], ["woman-playing-handball", "Woman Playing Handball", "🤾‍♀️", [], ["playing-handball", "sports"]], ["juggling", "Juggling", "🤹", [], ["person", "performance", "balance"]], ["man-juggling", "Man Juggling", "🤹‍♂️", [], ["juggle", "balance", "skill", "multitask"]], ["woman-juggling", "Woman Juggling", "🤹‍♀️", [], ["juggle", "balance", "skill", "multitask"]], ["person_in_lotus_position", "Person in Lotus Position", "🧘", [], ["meditate"]], ["man_in_lotus_position", "Man in Lotus Position", "🧘‍♂️", [], ["male", "meditation", "yoga", "serenity", "zen", "mindfulness"]], ["woman_in_lotus_position", "Woman in Lotus Position", "🧘‍♀️", [], ["female", "meditation", "yoga", "serenity", "zen", "mindfulness"]], ["bath", "Bath", "🛀", [], ["person", "taking", "clean", "shower", "bathroom"]], ["sleeping_accommodation", "Person in Bed", "🛌", [], ["sleeping", "accommodation", "rest"]], ["people_holding_hands", "People Holding Hands", "🧑‍🤝‍🧑", [], ["friendship"]], ["two_women_holding_hands", "Women Holding Hands", "👭", ["women_holding_hands"], ["two", "pair", "friendship", "couple", "love", "like", "female", "people", "human"]], ["man_and_woman_holding_hands", "Man and Woman Holding Hands", "👫", ["woman_and_man_holding_hands", "couple"], ["couple", "pair", "people", "human", "love", "date", "dating", "like", "affection", "valentines", "marriage"]], ["two_men_holding_hands", "Men Holding Hands", "👬", ["men_holding_hands"], ["two", "pair", "couple", "love", "like", "bromance", "friendship", "people", "human"]], ["couplekiss", "Kiss", "💏", [], ["couplekiss", "pair", "valentines", "love", "like", "dating", "marriage"]], ["woman-kiss-man", "Kiss: Woman, Man", "👩‍❤️‍💋‍👨", [], ["woman", "kiss-man", "kiss", "love"]], ["man-kiss-man", "Kiss: Man, Man", "👨‍❤️‍💋‍👨", [], ["kiss-man", "kiss", "pair", "valentines", "love", "like", "dating", "marriage"]], ["woman-kiss-woman", "Kiss: Woman, Woman", "👩‍❤️‍💋‍👩", [], ["kiss-woman", "kiss", "pair", "valentines", "love", "like", "dating", "marriage"]], ["couple_with_heart", "Couple with Heart", "💑", [], ["pair", "love", "like", "affection", "human", "dating", "valentines", "marriage"]], ["woman-heart-man", "Couple with Heart: Woman, Man", "👩‍❤️‍👨", [], ["woman", "heart-man", "heart", "love"]], ["man-heart-man", "Couple with Heart: Man, Man", "👨‍❤️‍👨", [], ["heart-man", "heart", "pair", "love", "like", "affection", "human", "dating", "valentines", "marriage"]], ["woman-heart-woman", "Couple with Heart: Woman, Woman", "👩‍❤️‍👩", [], ["heart-woman", "heart", "pair", "love", "like", "affection", "human", "dating", "valentines", "marriage"]], ["family", "Family", "👪", [], ["home", "parents", "child", "mom", "dad", "father", "mother", "people", "human"]], ["man-woman-boy", "Family: Man, Woman, Boy", "👨‍👩‍👦", [], ["man", "woman-boy", "family", "woman", "love"]], ["man-woman-girl", "Family: Man, Woman, Girl", "👨‍👩‍👧", [], ["man", "woman-girl", "family", "woman", "home", "parents", "people", "human", "child"]], ["man-woman-girl-boy", "Family: Man, Woman, Girl, Boy", "👨‍👩‍👧‍👦", [], ["man", "woman-girl-boy", "family", "woman", "girl", "home", "parents", "people", "human", "children"]], ["man-woman-boy-boy", "Family: Man, Woman, Boy, Boy", "👨‍👩‍👦‍👦", [], ["man", "woman-boy-boy", "family", "woman", "home", "parents", "people", "human", "children"]], ["man-woman-girl-girl", "Family: Man, Woman, Girl, Girl", "👨‍👩‍👧‍👧", [], ["man", "woman-girl-girl", "family", "woman", "home", "parents", "people", "human", "children"]], ["man-man-boy", "Family: Man, Man, Boy", "👨‍👨‍👦", [], ["man", "man-boy", "family", "home", "parents", "people", "human", "children"]], ["man-man-girl", "Family: Man, Man, Girl", "👨‍👨‍👧", [], ["man", "man-girl", "family", "home", "parents", "people", "human", "children"]], ["man-man-girl-boy", "Family: Man, Man, Girl, Boy", "👨‍👨‍👧‍👦", [], ["man", "man-girl-boy", "family", "girl", "home", "parents", "people", "human", "children"]], ["man-man-boy-boy", "Family: Man, Man, Boy, Boy", "👨‍👨‍👦‍👦", [], ["man", "man-boy-boy", "family", "home", "parents", "people", "human", "children"]], ["man-man-girl-girl", "Family: Man, Man, Girl, Girl", "👨‍👨‍👧‍👧", [], ["man", "man-girl-girl", "family", "home", "parents", "people", "human", "children"]], ["woman-woman-boy", "Family: Woman, Woman, Boy", "👩‍👩‍👦", [], ["woman", "woman-boy", "family", "home", "parents", "people", "human", "children"]], ["woman-woman-girl", "Family: Woman, Woman, Girl", "👩‍👩‍👧", [], ["woman", "woman-girl", "family", "home", "parents", "people", "human", "children"]], ["woman-woman-girl-boy", "Family: Woman, Woman, Girl, Boy", "👩‍👩‍👧‍👦", [], ["woman", "woman-girl-boy", "family", "girl", "home", "parents", "people", "human", "children"]], ["woman-woman-boy-boy", "Family: Woman, Woman, Boy, Boy", "👩‍👩‍👦‍👦", [], ["woman", "woman-boy-boy", "family", "home", "parents", "people", "human", "children"]], ["woman-woman-girl-girl", "Family: Woman, Woman, Girl, Girl", "👩‍👩‍👧‍👧", [], ["woman", "woman-girl-girl", "family", "home", "parents", "people", "human", "children"]], ["man-boy", "Family: Man, Boy", "👨‍👦", [], ["man", "family", "home", "parent", "people", "human", "child"]], ["man-boy-boy", "Family: Man, Boy, Boy", "👨‍👦‍👦", [], ["man", "boy-boy", "family", "home", "parent", "people", "human", "children"]], ["man-girl", "Family: Man, Girl", "👨‍👧", [], ["man", "family", "home", "parent", "people", "human", "child"]], ["man-girl-boy", "Family: Man, Girl, Boy", "👨‍👧‍👦", [], ["man", "girl-boy", "family", "girl", "home", "parent", "people", "human", "children"]], ["man-girl-girl", "Family: Man, Girl, Girl", "👨‍👧‍👧", [], ["man", "girl-girl", "family", "home", "parent", "people", "human", "children"]], ["woman-boy", "Family: Woman, Boy", "👩‍👦", [], ["woman", "family", "home", "parent", "people", "human", "child"]], ["woman-boy-boy", "Family: Woman, Boy, Boy", "👩‍👦‍👦", [], ["woman", "boy-boy", "family", "home", "parent", "people", "human", "children"]], ["woman-girl", "Family: Woman, Girl", "👩‍👧", [], ["woman", "family", "home", "parent", "people", "human", "child"]], ["woman-girl-boy", "Family: Woman, Girl, Boy", "👩‍👧‍👦", [], ["woman", "girl-boy", "family", "girl", "home", "parent", "people", "human", "children"]], ["woman-girl-girl", "Family: Woman, Girl, Girl", "👩‍👧‍👧", [], ["woman", "girl-girl", "family", "home", "parent", "people", "human", "children"]], ["speaking_head_in_silhouette", "Speaking Head", "🗣️", [], ["in", "silhouette", "user", "person", "human", "sing", "say", "talk"]], ["bust_in_silhouette", "Bust in Silhouette", "👤", [], ["user", "person", "human"]], ["busts_in_silhouette", "Busts in Silhouette", "👥", [], ["user", "person", "human", "group", "team"]], ["people_hugging", "People Hugging", "🫂", [], ["care"]], ["footprints", "Footprints", "👣", [], ["feet", "tracking", "walking", "beach"]], ["monkey_face", "Monkey Face", "🐵", [], ["animal", "nature", "circus"]], ["monkey", "Monkey", "🐒", [], ["animal", "nature", "banana", "circus"]], ["gorilla", "Gorilla", "🦍", [], ["animal", "nature", "circus"]], ["orangutan", "Orangutan", "🦧", [], ["animal"]], ["dog", "Dog Face", "🐶", [], ["animal", "friend", "nature", "woof", "puppy", "pet", "faithful"]], ["dog2", "Dog", "🐕", [], ["dog2", "animal", "nature", "friend", "doge", "pet", "faithful"]], ["guide_dog", "Guide Dog", "🦮", [], ["animal", "blind"]], ["service_dog", "Service Dog", "🐕‍🦺", [], ["blind", "animal"]], ["poodle", "Poodle", "🐩", [], ["dog", "animal", "101", "nature", "pet"]], ["wolf", "Wolf", "🐺", [], ["animal", "nature", "wild"]], ["fox_face", "Fox", "🦊", [], ["face", "animal", "nature"]], ["raccoon", "Raccoon", "🦝", [], ["animal", "nature"]], ["cat", "Cat Face", "🐱", [], ["animal", "meow", "nature", "pet", "kitten"]], ["cat2", "Cat", "🐈", [], ["cat2", "animal", "meow", "pet", "cats"]], ["black_cat", "Black Cat", "🐈‍⬛", [], ["superstition", "luck"]], ["lion_face", "Lion", "🦁", [], ["face", "animal", "nature"]], ["tiger", "Tiger Face", "🐯", [], ["animal", "cat", "danger", "wild", "nature", "roar"]], ["tiger2", "Tiger", "🐅", [], ["tiger2", "animal", "nature", "roar"]], ["leopard", "Leopard", "🐆", [], ["animal", "nature"]], ["horse", "Horse Face", "🐴", [], ["animal", "brown", "nature"]], ["moose", "Moose", "🫎", [], ["shrek", "canada", "sweden", "sven", "cool"]], ["donkey", "Donkey", "🫏", [], ["eeyore", "mule"]], ["racehorse", "Horse", "🐎", [], ["racehorse", "animal", "gamble", "luck"]], ["unicorn_face", "Unicorn", "🦄", [], ["face", "animal", "nature", "mystical"]], ["zebra_face", "Zebra", "🦓", [], ["face", "animal", "nature", "stripes", "safari"]], ["deer", "Deer", "🦌", [], ["animal", "nature", "horns", "venison"]], ["bison", "Bison", "🦬", [], ["ox"]], ["cow", "Cow Face", "🐮", [], ["beef", "ox", "animal", "nature", "moo", "milk"]], ["ox", "Ox", "🐂", [], ["animal", "cow", "beef"]], ["water_buffalo", "Water Buffalo", "🐃", [], ["animal", "nature", "ox", "cow"]], ["cow2", "Cow", "🐄", [], ["cow2", "beef", "ox", "animal", "nature", "moo", "milk"]], ["pig", "Pig Face", "🐷", [], ["animal", "oink", "nature"]], ["pig2", "Pig", "🐖", [], ["pig2", "animal", "nature"]], ["boar", "Boar", "🐗", [], ["animal", "nature"]], ["pig_nose", "Pig Nose", "🐽", [], ["animal", "oink"]], ["ram", "Ram", "🐏", [], ["animal", "sheep", "nature"]], ["sheep", "Ewe", "🐑", [], ["sheep", "animal", "nature", "wool", "shipit"]], ["goat", "Goat", "🐐", [], ["animal", "nature"]], ["dromedary_camel", "Camel", "🐪", [], ["dromedary", "animal", "hot", "desert", "hump"]], ["camel", "Bactrian Camel", "🐫", [], ["two", "hump", "animal", "nature", "hot", "desert"]], ["llama", "Llama", "🦙", [], ["animal", "nature", "alpaca"]], ["giraffe_face", "Giraffe", "🦒", [], ["face", "animal", "nature", "spots", "safari"]], ["elephant", "Elephant", "🐘", [], ["animal", "nature", "nose", "th", "circus"]], ["mammoth", "Mammoth", "🦣", [], ["elephant", "tusks"]], ["rhinoceros", "Rhinoceros", "🦏", [], ["animal", "nature", "horn"]], ["hippopotamus", "Hippopotamus", "🦛", [], ["animal", "nature"]], ["mouse", "Mouse Face", "🐭", [], ["animal", "nature", "cheese", "wedge", "rodent"]], ["mouse2", "Mouse", "🐁", [], ["mouse2", "animal", "nature", "rodent"]], ["rat", "Rat", "🐀", [], ["animal", "mouse", "rodent"]], ["hamster", "Hamster", "🐹", [], ["animal", "nature"]], ["rabbit", "Rabbit Face", "🐰", [], ["animal", "nature", "pet", "spring", "magic", "bunny"]], ["rabbit2", "Rabbit", "🐇", [], ["rabbit2", "animal", "nature", "pet", "magic", "spring"]], ["chipmunk", "Chipmunk", "🐿️", [], ["animal", "nature", "rodent", "squirrel"]], ["beaver", "Beaver", "🦫", [], ["animal", "rodent"]], ["hedgehog", "Hedgehog", "🦔", [], ["animal", "nature", "spiny"]], ["bat", "Bat", "🦇", [], ["animal", "nature", "blind", "vampire"]], ["bear", "Bear", "🐻", [], ["animal", "nature", "wild"]], ["polar_bear", "Polar Bear", "🐻‍❄️", [], ["animal", "arctic"]], ["koala", "Koala", "🐨", [], ["animal", "nature"]], ["panda_face", "Panda", "🐼", [], ["face", "animal", "nature"]], ["sloth", "Sloth", "🦥", [], ["animal"]], ["otter", "Otter", "🦦", [], ["animal"]], ["skunk", "Skunk", "🦨", [], ["animal"]], ["kangaroo", "Kangaroo", "🦘", [], ["animal", "nature", "australia", "joey", "hop", "marsupial"]], ["badger", "Badger", "🦡", [], ["animal", "nature", "honey"]], ["feet", "Paw Prints", "🐾", ["paw_prints"], ["feet", "animal", "tracking", "footprints", "dog", "cat", "pet"]], ["turkey", "Turkey", "🦃", [], ["animal", "bird"]], ["chicken", "Chicken", "🐔", [], ["animal", "cluck", "nature", "bird"]], ["rooster", "Rooster", "🐓", [], ["animal", "nature", "chicken"]], ["hatching_chick", "Hatching Chick", "🐣", [], ["animal", "chicken", "egg", "born", "baby", "bird"]], ["baby_chick", "Baby Chick", "🐤", [], ["animal", "chicken", "bird"]], ["hatched_chick", "Front-Facing Baby Chick", "🐥", [], ["hatched", "front", "facing", "animal", "chicken", "bird"]], ["bird", "Bird", "🐦", [], ["animal", "nature", "fly", "tweet", "spring"]], ["penguin", "Penguin", "🐧", [], ["animal", "nature"]], ["dove_of_peace", "Dove", "🕊️", [], ["of", "peace", "animal", "bird"]], ["eagle", "Eagle", "🦅", [], ["animal", "nature", "bird"]], ["duck", "Duck", "🦆", [], ["animal", "nature", "bird", "mallard"]], ["swan", "Swan", "🦢", [], ["animal", "nature", "bird"]], ["owl", "Owl", "🦉", [], ["animal", "nature", "bird", "hoot"]], ["dodo", "Dodo", "🦤", [], ["animal", "bird"]], ["feather", "Feather", "🪶", [], ["bird", "fly"]], ["flamingo", "Flamingo", "🦩", [], ["animal"]], ["peacock", "Peacock", "🦚", [], ["animal", "nature", "peahen", "bird"]], ["parrot", "Parrot", "🦜", [], ["animal", "nature", "bird", "pirate", "talk"]], ["wing", "Wing", "🪽", [], ["angel", "birds", "flying"]], ["black_bird", "Black Bird", "🐦‍⬛", [], ["crow"]], ["goose", "Goose", "🪿", [], ["silly", "jemima", "goosebumps"]], ["frog", "Frog", "🐸", [], ["animal", "nature", "croak", "toad"]], ["crocodile", "Crocodile", "🐊", [], ["animal", "nature", "reptile", "lizard", "alligator"]], ["turtle", "Turtle", "🐢", [], ["animal", "slow", "nature", "tortoise"]], ["lizard", "Lizard", "🦎", [], ["animal", "nature", "reptile"]], ["snake", "Snake", "🐍", [], ["animal", "evil", "nature", "hiss", "python"]], ["dragon_face", "Dragon Face", "🐲", [], ["animal", "myth", "nature", "chinese", "green"]], ["dragon", "Dragon", "🐉", [], ["animal", "myth", "nature", "chinese", "green"]], ["sauropod", "Sauropod", "🦕", [], ["animal", "nature", "dinosaur", "brachiosaurus", "brontosaurus", "diplodocus", "extinct"]], ["t-rex", "T-Rex", "🦖", [], ["t", "rex", "animal", "nature", "dinosaur", "tyrannosaurus", "extinct"]], ["whale", "Spouting Whale", "🐳", [], ["animal", "nature", "sea", "ocean"]], ["whale2", "Whale", "🐋", [], ["whale2", "animal", "nature", "sea", "ocean"]], ["dolphin", "Dolphin", "🐬", ["flipper"], ["flipper", "animal", "nature", "fish", "sea", "ocean", "fins", "beach"]], ["seal", "Seal", "🦭", [], ["animal", "creature", "sea"]], ["fish", "Fish", "🐟", [], ["animal", "food", "nature"]], ["tropical_fish", "Tropical Fish", "🐠", [], ["animal", "swim", "ocean", "beach", "nemo"]], ["blowfish", "Blowfish", "🐡", [], ["animal", "nature", "food", "sea", "ocean"]], ["shark", "Shark", "🦈", [], ["animal", "nature", "fish", "sea", "ocean", "jaws", "fins", "beach"]], ["octopus", "Octopus", "🐙", [], ["animal", "creature", "ocean", "sea", "nature", "beach"]], ["shell", "Spiral Shell", "🐚", [], ["nature", "sea", "beach"]], ["coral", "Coral", "🪸", [], ["ocean", "sea", "reef"]], ["jellyfish", "Jellyfish", "🪼", [], ["sting", "tentacles"]], ["snail", "Snail", "🐌", [], ["slow", "animal", "shell"]], ["butterfly", "Butterfly", "🦋", [], ["animal", "insect", "nature", "caterpillar"]], ["bug", "Bug", "🐛", [], ["animal", "insect", "nature", "worm"]], ["ant", "Ant", "🐜", [], ["animal", "insect", "nature", "bug"]], ["bee", "Honeybee", "🐝", ["honeybee"], ["bee", "animal", "insect", "nature", "bug", "spring", "honey"]], ["beetle", "Beetle", "🪲", [], ["insect"]], ["ladybug", "Lady Beetle", "🐞", ["lady_beetle"], ["ladybug", "animal", "insect", "nature"]], ["cricket", "Cricket", "🦗", [], ["animal", "chirp"]], ["cockroach", "Cockroach", "🪳", [], ["insect", "pests"]], ["spider", "Spider", "🕷️", [], ["animal", "arachnid"]], ["spider_web", "Spider Web", "🕸️", [], ["animal", "insect", "arachnid", "silk"]], ["scorpion", "Scorpion", "🦂", [], ["animal", "arachnid"]], ["mosquito", "Mosquito", "🦟", [], ["animal", "nature", "insect", "malaria"]], ["fly", "Fly", "🪰", [], ["insect"]], ["worm", "Worm", "🪱", [], ["animal"]], ["microbe", "Microbe", "🦠", [], ["amoeba", "bacteria", "germs", "virus", "covid"]], ["bouquet", "Bouquet", "💐", [], ["flowers", "nature", "spring"]], ["cherry_blossom", "Cherry Blossom", "🌸", [], ["nature", "plant", "spring", "flower"]], ["white_flower", "White Flower", "💮", [], ["japanese", "spring"]], ["lotus", "Lotus", "🪷", [], ["flower", "calm", "meditation"]], ["rosette", "Rosette", "🏵️", [], ["flower", "decoration", "military"]], ["rose", "Rose", "🌹", [], ["flowers", "valentines", "love", "spring"]], ["wilted_flower", "Wilted Flower", "🥀", [], ["plant", "nature", "rose"]], ["hibiscus", "Hibiscus", "🌺", [], ["plant", "vegetable", "flowers", "beach"]], ["sunflower", "Sunflower", "🌻", [], ["nature", "plant", "fall"]], ["blossom", "Blossom", "🌼", [], ["nature", "flowers", "yellow"]], ["tulip", "Tulip", "🌷", [], ["flowers", "plant", "nature", "summer", "spring"]], ["hyacinth", "Hyacinth", "🪻", [], ["flower", "lavender"]], ["seedling", "Seedling", "🌱", [], ["plant", "nature", "grass", "lawn", "spring"]], ["potted_plant", "Potted Plant", "🪴", [], ["greenery", "house"]], ["evergreen_tree", "Evergreen Tree", "🌲", [], ["plant", "nature"]], ["deciduous_tree", "Deciduous Tree", "🌳", [], ["plant", "nature"]], ["palm_tree", "Palm Tree", "🌴", [], ["plant", "vegetable", "nature", "summer", "beach", "mojito", "tropical"]], ["cactus", "Cactus", "🌵", [], ["vegetable", "plant", "nature"]], ["ear_of_rice", "Ear of Rice", "🌾", [], ["sheaf", "nature", "plant"]], ["herb", "Herb", "🌿", [], ["vegetable", "plant", "medicine", "weed", "grass", "lawn"]], ["shamrock", "Shamrock", "☘️", [], ["vegetable", "plant", "nature", "irish", "clover"]], ["four_leaf_clover", "Four Leaf Clover", "🍀", [], ["vegetable", "plant", "nature", "lucky", "irish"]], ["maple_leaf", "Maple Leaf", "🍁", [], ["nature", "plant", "vegetable", "ca", "fall"]], ["fallen_leaf", "Fallen Leaf", "🍂", [], ["nature", "plant", "vegetable", "leaves"]], ["leaves", "Leaf Fluttering in Wind", "🍃", [], ["leaves", "nature", "plant", "tree", "vegetable", "grass", "lawn", "spring"]], ["empty_nest", "Empty Nest", "🪹", [], ["bird"]], ["nest_with_eggs", "Nest with Eggs", "🪺", [], ["bird"]], ["mushroom", "Mushroom", "🍄", [], ["plant", "vegetable"]], ["grapes", "Grapes", "🍇", [], ["fruit", "food", "wine"]], ["melon", "Melon", "🍈", [], ["fruit", "nature", "food"]], ["watermelon", "Watermelon", "🍉", [], ["fruit", "food", "picnic", "summer"]], ["tangerine", "Tangerine", "🍊", [], ["food", "fruit", "nature", "orange"]], ["lemon", "Lemon", "🍋", [], ["fruit", "nature"]], ["banana", "Banana", "🍌", [], ["fruit", "food", "monkey"]], ["pineapple", "Pineapple", "🍍", [], ["fruit", "nature", "food"]], ["mango", "Mango", "🥭", [], ["fruit", "food", "tropical"]], ["apple", "Red Apple", "🍎", [], ["fruit", "mac", "school"]], ["green_apple", "Green Apple", "🍏", [], ["fruit", "nature"]], ["pear", "Pear", "🍐", [], ["fruit", "nature", "food"]], ["peach", "Peach", "🍑", [], ["fruit", "nature", "food"]], ["cherries", "Cherries", "🍒", [], ["food", "fruit"]], ["strawberry", "Strawberry", "🍓", [], ["fruit", "food", "nature"]], ["blueberries", "Blueberries", "🫐", [], ["fruit"]], ["kiwifruit", "Kiwifruit", "🥝", [], ["kiwi", "fruit", "food"]], ["tomato", "Tomato", "🍅", [], ["fruit", "vegetable", "nature", "food"]], ["olive", "Olive", "🫒", [], ["fruit"]], ["coconut", "Coconut", "🥥", [], ["fruit", "nature", "food", "palm"]], ["avocado", "Avocado", "🥑", [], ["fruit", "food"]], ["eggplant", "Eggplant", "🍆", [], ["vegetable", "nature", "food", "aubergine"]], ["potato", "Potato", "🥔", [], ["food", "tuber", "vegatable", "starch"]], ["carrot", "Carrot", "🥕", [], ["vegetable", "food", "orange"]], ["corn", "Ear of Corn", "🌽", [], ["food", "vegetable", "plant"]], ["hot_pepper", "Hot Pepper", "🌶️", [], ["food", "spicy", "chilli", "chili"]], ["bell_pepper", "Bell Pepper", "🫑", [], ["fruit", "plant"]], ["cucumber", "Cucumber", "🥒", [], ["fruit", "food", "pickle"]], ["leafy_green", "Leafy Green", "🥬", [], ["food", "vegetable", "plant", "bok", "choy", "cabbage", "kale", "lettuce"]], ["broccoli", "Broccoli", "🥦", [], ["fruit", "food", "vegetable"]], ["garlic", "Garlic", "🧄", [], ["food", "spice", "cook"]], ["onion", "Onion", "🧅", [], ["cook", "food", "spice"]], ["peanuts", "Peanuts", "🥜", [], ["food", "nut"]], ["beans", "Beans", "🫘", [], ["food"]], ["chestnut", "Chestnut", "🌰", [], ["food", "squirrel"]], ["ginger_root", "Ginger Root", "🫚", [], ["spice", "yellow", "cooking", "gingerbread"]], ["pea_pod", "Pea Pod", "🫛", [], ["cozy", "green"]], ["bread", "Bread", "🍞", [], ["food", "wheat", "breakfast", "toast"]], ["croissant", "Croissant", "🥐", [], ["food", "bread", "french"]], ["baguette_bread", "Baguette Bread", "🥖", [], ["food", "french", "france", "bakery"]], ["flatbread", "Flatbread", "🫓", [], ["flour", "food", "bakery"]], ["pretzel", "Pretzel", "🥨", [], ["food", "bread", "twisted", "germany", "bakery"]], ["bagel", "Bagel", "🥯", [], ["food", "bread", "bakery", "schmear", "jewish"]], ["pancakes", "Pancakes", "🥞", [], ["food", "breakfast", "flapjacks", "hotcakes", "brunch"]], ["waffle", "Waffle", "🧇", [], ["food", "breakfast", "brunch"]], ["cheese_wedge", "Cheese Wedge", "🧀", [], ["food", "chadder", "swiss"]], ["meat_on_bone", "Meat on Bone", "🍖", [], ["good", "food", "drumstick"]], ["poultry_leg", "Poultry Leg", "🍗", [], ["food", "meat", "drumstick", "bird", "chicken", "turkey"]], ["cut_of_meat", "Cut of Meat", "🥩", [], ["food", "cow", "chop", "lambchop", "porkchop"]], ["bacon", "Bacon", "🥓", [], ["food", "breakfast", "pork", "pig", "meat", "brunch"]], ["hamburger", "Hamburger", "🍔", [], ["meat", "fast", "food", "beef", "cheeseburger", "mcdonalds", "burger", "king"]], ["fries", "French Fries", "🍟", [], ["chips", "snack", "fast", "food", "potato"]], ["pizza", "Pizza", "🍕", [], ["food", "party", "italy"]], ["hotdog", "Hot Dog", "🌭", [], ["hotdog", "food", "frankfurter", "america"]], ["sandwich", "Sandwich", "🥪", [], ["food", "lunch", "bread", "toast", "bakery"]], ["taco", "Taco", "🌮", [], ["food", "mexican"]], ["burrito", "Burrito", "🌯", [], ["food", "mexican"]], ["tamale", "Tamale", "🫔", [], ["food", "masa"]], ["stuffed_flatbread", "Stuffed Flatbread", "🥙", [], ["food", "gyro", "mediterranean"]], ["falafel", "Falafel", "🧆", [], ["food", "mediterranean"]], ["egg", "Egg", "🥚", [], ["food", "chicken", "breakfast"]], ["fried_egg", "Cooking", "🍳", ["cooking"], ["fried", "egg", "food", "breakfast", "kitchen", "skillet"]], ["shallow_pan_of_food", "Shallow Pan of Food", "🥘", [], ["cooking", "casserole", "paella", "skillet"]], ["stew", "Pot of Food", "🍲", [], ["stew", "meat", "soup", "hot"]], ["fondue", "Fondue", "🫕", [], ["cheese", "pot", "food"]], ["bowl_with_spoon", "Bowl with Spoon", "🥣", [], ["food", "breakfast", "cereal", "oatmeal", "porridge"]], ["green_salad", "Green Salad", "🥗", [], ["food", "healthy", "lettuce", "vegetable"]], ["popcorn", "Popcorn", "🍿", [], ["food", "movie", "theater", "films", "snack", "drama"]], ["butter", "Butter", "🧈", [], ["food", "cook"]], ["salt", "Salt", "🧂", [], ["condiment", "shaker"]], ["canned_food", "Canned Food", "🥫", [], ["soup", "tomatoes"]], ["bento", "Bento Box", "🍱", [], ["food", "japanese", "lunch"]], ["rice_cracker", "Rice Cracker", "🍘", [], ["food", "japanese", "snack"]], ["rice_ball", "Rice Ball", "🍙", [], ["food", "japanese"]], ["rice", "Cooked Rice", "🍚", [], ["food", "asian"]], ["curry", "Curry Rice", "🍛", [], ["food", "spicy", "hot", "indian"]], ["ramen", "Steaming Bowl", "🍜", [], ["ramen", "food", "japanese", "noodle", "chopsticks"]], ["spaghetti", "Spaghetti", "🍝", [], ["food", "italian", "pasta", "noodle"]], ["sweet_potato", "Roasted Sweet Potato", "🍠", [], ["food", "nature", "plant"]], ["oden", "Oden", "🍢", [], ["food", "japanese"]], ["sushi", "Sushi", "🍣", [], ["food", "fish", "japanese", "rice"]], ["fried_shrimp", "Fried Shrimp", "🍤", [], ["food", "animal", "appetizer", "summer"]], ["fish_cake", "Fish Cake with Swirl", "🍥", [], ["food", "japan", "sea", "beach", "narutomaki", "pink", "kamaboko", "surimi", "ramen"]], ["moon_cake", "Moon Cake", "🥮", [], ["food", "autumn", "dessert"]], ["dango", "Dango", "🍡", [], ["food", "dessert", "sweet", "japanese", "barbecue", "meat"]], ["dumpling", "Dumpling", "🥟", [], ["food", "empanada", "pierogi", "potsticker", "gyoza"]], ["fortune_cookie", "Fortune Cookie", "🥠", [], ["food", "prophecy", "dessert"]], ["takeout_box", "Takeout Box", "🥡", [], ["food", "leftovers"]], ["crab", "Crab", "🦀", [], ["animal", "crustacean"]], ["lobster", "Lobster", "🦞", [], ["animal", "nature", "bisque", "claws", "seafood"]], ["shrimp", "Shrimp", "🦐", [], ["animal", "ocean", "nature", "seafood"]], ["squid", "Squid", "🦑", [], ["animal", "nature", "ocean", "sea"]], ["oyster", "Oyster", "🦪", [], ["food"]], ["icecream", "Soft Ice Cream", "🍦", [], ["icecream", "food", "hot", "dessert", "summer"]], ["shaved_ice", "Shaved Ice", "🍧", [], ["hot", "dessert", "summer"]], ["ice_cream", "Ice Cream", "🍨", [], ["food", "hot", "dessert"]], ["doughnut", "Doughnut", "🍩", [], ["food", "dessert", "snack", "sweet", "donut"]], ["cookie", "Cookie", "🍪", [], ["food", "snack", "oreo", "chocolate", "sweet", "dessert"]], ["birthday", "Birthday Cake", "🎂", [], ["food", "dessert"]], ["cake", "Shortcake", "🍰", [], ["cake", "food", "dessert"]], ["cupcake", "Cupcake", "🧁", [], ["food", "dessert", "bakery", "sweet"]], ["pie", "Pie", "🥧", [], ["food", "dessert", "pastry"]], ["chocolate_bar", "Chocolate Bar", "🍫", [], ["food", "snack", "dessert", "sweet"]], ["candy", "Candy", "🍬", [], ["snack", "dessert", "sweet", "lolly"]], ["lollipop", "Lollipop", "🍭", [], ["food", "snack", "candy", "sweet"]], ["custard", "Custard", "🍮", [], ["dessert", "food"]], ["honey_pot", "Honey Pot", "🍯", [], ["bees", "sweet", "kitchen"]], ["baby_bottle", "Baby Bottle", "🍼", [], ["food", "container", "milk"]], ["glass_of_milk", "Glass of Milk", "🥛", [], ["beverage", "drink", "cow"]], ["coffee", "Hot Beverage", "☕", [], ["coffee", "caffeine", "latte", "espresso", "mug"]], ["teapot", "Teapot", "🫖", [], ["drink", "hot"]], ["tea", "Teacup Without Handle", "🍵", [], ["tea", "drink", "bowl", "breakfast", "green", "british"]], ["sake", "Sake", "🍶", [], ["wine", "drink", "drunk", "beverage", "japanese", "alcohol", "booze"]], ["champagne", "Bottle with Popping Cork", "🍾", [], ["champagne", "drink", "wine", "celebration"]], ["wine_glass", "Wine Glass", "🍷", [], ["drink", "beverage", "drunk", "alcohol", "booze"]], ["cocktail", "Cocktail Glass", "🍸", [], ["drink", "drunk", "alcohol", "beverage", "booze", "mojito"]], ["tropical_drink", "Tropical Drink", "🍹", [], ["beverage", "cocktail", "summer", "beach", "alcohol", "booze", "mojito"]], ["beer", "Beer Mug", "🍺", [], ["relax", "beverage", "drink", "drunk", "party", "pub", "summer", "alcohol", "booze"]], ["beers", "Clinking Beer Mugs", "🍻", [], ["beers", "relax", "beverage", "drink", "drunk", "party", "pub", "summer", "alcohol", "booze"]], ["clinking_glasses", "Clinking Glasses", "🥂", [], ["beverage", "drink", "party", "alcohol", "celebrate", "cheers", "wine", "champagne", "toast"]], ["tumbler_glass", "Tumbler Glass", "🥃", [], ["drink", "beverage", "drunk", "alcohol", "liquor", "booze", "bourbon", "scotch", "whisky", "shot"]], ["pouring_liquid", "Pouring Liquid", "🫗", [], ["cup", "water"]], ["cup_with_straw", "Cup with Straw", "🥤", [], ["drink", "soda"]], ["bubble_tea", "Bubble Tea", "🧋", [], ["taiwan", "boba", "milk", "straw"]], ["beverage_box", "Beverage Box", "🧃", [], ["drink"]], ["mate_drink", "Mate", "🧉", [], ["drink", "tea", "beverage"]], ["ice_cube", "Ice", "🧊", [], ["cube", "water", "cold"]], ["chopsticks", "Chopsticks", "🥢", [], ["food"]], ["knife_fork_plate", "Fork and Knife with Plate", "🍽️", [], ["food", "eat", "meal", "lunch", "dinner", "restaurant"]], ["fork_and_knife", "Fork and Knife", "🍴", [], ["cutlery", "kitchen"]], ["spoon", "Spoon", "🥄", [], ["cutlery", "kitchen", "tableware"]], ["hocho", "Hocho", "🔪", ["knife"], ["knife", "kitchen", "blade", "cutlery", "weapon"]], ["jar", "Jar", "🫙", [], ["container", "sauce"]], ["amphora", "Amphora", "🏺", [], ["vase", "jar"]], ["earth_africa", "Earth Globe Europe-Africa", "🌍", [], ["africa", "showing", "europe", "world", "international"]], ["earth_americas", "Earth Globe Americas", "🌎", [], ["showing", "world", "USA", "international"]], ["earth_asia", "Earth Globe Asia-Australia", "🌏", [], ["asia", "showing", "australia", "world", "east", "international"]], ["globe_with_meridians", "Globe with Meridians", "🌐", [], ["earth", "international", "world", "internet", "interweb", "i18n"]], ["world_map", "World Map", "🗺️", [], ["location", "direction"]], ["japan", "Map of Japan", "🗾", [], ["nation", "country", "japanese", "asia"]], ["compass", "Compass", "🧭", [], ["magnetic", "navigation", "orienteering"]], ["snow_capped_mountain", "Snow-Capped Mountain", "🏔️", [], ["snow", "capped", "photo", "nature", "environment", "winter", "cold"]], ["mountain", "Mountain", "⛰️", [], ["photo", "nature", "environment"]], ["volcano", "Volcano", "🌋", [], ["photo", "nature", "disaster"]], ["mount_fuji", "Mount Fuji", "🗻", [], ["photo", "mountain", "nature", "japanese"]], ["camping", "Camping", "🏕️", [], ["photo", "outdoors", "tent"]], ["beach_with_umbrella", "Beach with Umbrella", "🏖️", [], ["weather", "summer", "sunny", "sand", "mojito"]], ["desert", "Desert", "🏜️", [], ["photo", "warm", "saharah"]], ["desert_island", "Desert Island", "🏝️", [], ["photo", "tropical", "mojito"]], ["national_park", "National Park", "🏞️", [], ["photo", "environment", "nature"]], ["stadium", "Stadium", "🏟️", [], ["photo", "place", "sports", "concert", "venue"]], ["classical_building", "Classical Building", "🏛️", [], ["art", "culture", "history"]], ["building_construction", "Building Construction", "🏗️", [], ["wip", "working", "progress"]], ["bricks", "Brick", "🧱", [], ["bricks"]], ["rock", "Rock", "🪨", [], ["stone"]], ["wood", "Wood", "🪵", [], ["nature", "timber", "trunk"]], ["hut", "Hut", "🛖", [], ["house", "structure"]], ["house_buildings", "Houses", "🏘️", [], ["house", "buildings", "photo"]], ["derelict_house_building", "Derelict House", "🏚️", [], ["building", "abandon", "evict", "broken"]], ["house", "House", "🏠", [], ["building", "home"]], ["house_with_garden", "House with Garden", "🏡", [], ["home", "plant", "nature"]], ["office", "Office Building", "🏢", [], ["bureau", "work"]], ["post_office", "Japanese Post Office", "🏣", [], ["building", "envelope", "communication"]], ["european_post_office", "Post Office", "🏤", [], ["european", "building", "email"]], ["hospital", "Hospital", "🏥", [], ["building", "health", "surgery", "doctor"]], ["bank", "Bank", "🏦", [], ["building", "money", "sales", "cash", "business", "enterprise"]], ["hotel", "Hotel", "🏨", [], ["building", "accomodation", "checkin"]], ["love_hotel", "Love Hotel", "🏩", [], ["like", "affection", "dating"]], ["convenience_store", "Convenience Store", "🏪", [], ["building", "shopping", "groceries"]], ["school", "School", "🏫", [], ["building", "student", "education", "learn", "teach"]], ["department_store", "Department Store", "🏬", [], ["building", "shopping", "mall"]], ["factory", "Factory", "🏭", [], ["building", "industry", "pollution", "smoke"]], ["japanese_castle", "Japanese Castle", "🏯", [], ["photo", "building"]], ["european_castle", "Castle", "🏰", [], ["european", "building", "royalty", "history"]], ["wedding", "Wedding", "💒", [], ["love", "like", "affection", "couple", "marriage", "bride", "groom"]], ["tokyo_tower", "Tokyo Tower", "🗼", [], ["photo", "japanese"]], ["statue_of_liberty", "Statue of Liberty", "🗽", [], ["american", "newyork"]], ["church", "Church", "⛪", [], ["building", "religion", "christ"]], ["mosque", "Mosque", "🕌", [], ["islam", "worship", "minaret"]], ["hindu_temple", "Hindu Temple", "🛕", [], ["religion"]], ["synagogue", "Synagogue", "🕍", [], ["judaism", "worship", "temple", "jewish"]], ["shinto_shrine", "Shinto Shrine", "⛩️", [], ["temple", "japan", "kyoto"]], ["kaaba", "Kaaba", "🕋", [], ["mecca", "mosque", "islam"]], ["fountain", "Fountain", "⛲", [], ["photo", "summer", "water", "fresh"]], ["tent", "Tent", "⛺", [], ["photo", "camping", "outdoors"]], ["foggy", "Foggy", "🌁", [], ["photo", "mountain"]], ["night_with_stars", "Night with Stars", "🌃", [], ["evening", "city", "downtown"]], ["cityscape", "Cityscape", "🏙️", [], ["photo", "night", "life", "urban"]], ["sunrise_over_mountains", "Sunrise over Mountains", "🌄", [], ["view", "vacation", "photo"]], ["sunrise", "Sunrise", "🌅", [], ["morning", "view", "vacation", "photo"]], ["city_sunset", "Cityscape at Dusk", "🌆", [], ["city", "sunset", "photo", "evening", "sky", "buildings"]], ["city_sunrise", "Sunset", "🌇", [], ["city", "sunrise", "photo", "good", "morning", "dawn"]], ["bridge_at_night", "Bridge at Night", "🌉", [], ["photo", "sanfrancisco"]], ["hotsprings", "Hot Springs", "♨️", [], ["hotsprings", "bath", "warm", "relax"]], ["carousel_horse", "Carousel Horse", "🎠", [], ["photo", "carnival"]], ["playground_slide", "Playground Slide", "🛝", [], ["fun", "park"]], ["ferris_wheel", "Ferris Wheel", "🎡", [], ["photo", "carnival", "londoneye"]], ["roller_coaster", "Roller Coaster", "🎢", [], ["carnival", "playground", "photo", "fun"]], ["barber", "Barber Pole", "💈", [], ["hair", "salon", "style"]], ["circus_tent", "Circus Tent", "🎪", [], ["festival", "carnival", "party"]], ["steam_locomotive", "Locomotive", "🚂", [], ["steam", "transportation", "vehicle", "train"]], ["railway_car", "Railway Car", "🚃", [], ["transportation", "vehicle"]], ["bullettrain_side", "High-Speed Train", "🚄", [], ["bullettrain", "side", "high", "speed", "transportation", "vehicle"]], ["bullettrain_front", "Bullet Train", "🚅", [], ["bullettrain", "front", "transportation", "vehicle", "speed", "fast", "public", "travel"]], ["train2", "Train", "🚆", [], ["train2", "transportation", "vehicle"]], ["metro", "Metro", "🚇", [], ["transportation", "blue", "square", "mrt", "underground", "tube"]], ["light_rail", "Light Rail", "🚈", [], ["transportation", "vehicle"]], ["station", "Station", "🚉", [], ["transportation", "vehicle", "public"]], ["tram", "Tram", "🚊", [], ["transportation", "vehicle"]], ["monorail", "Monorail", "🚝", [], ["transportation", "vehicle"]], ["mountain_railway", "Mountain Railway", "🚞", [], ["transportation", "vehicle"]], ["train", "Tram Car", "🚋", [], ["train", "transportation", "vehicle", "carriage", "public", "travel"]], ["bus", "Bus", "🚌", [], ["car", "vehicle", "transportation"]], ["oncoming_bus", "Oncoming Bus", "🚍", [], ["vehicle", "transportation"]], ["trolleybus", "Trolleybus", "🚎", [], ["bart", "transportation", "vehicle"]], ["minibus", "Minibus", "🚐", [], ["vehicle", "car", "transportation"]], ["ambulance", "Ambulance", "🚑", [], ["health", "911", "hospital"]], ["fire_engine", "Fire Engine", "🚒", [], ["transportation", "cars", "vehicle"]], ["police_car", "Police Car", "🚓", [], ["vehicle", "cars", "transportation", "law", "legal", "enforcement"]], ["oncoming_police_car", "Oncoming Police Car", "🚔", [], ["vehicle", "law", "legal", "enforcement", "911"]], ["taxi", "Taxi", "🚕", [], ["uber", "vehicle", "cars", "transportation"]], ["oncoming_taxi", "Oncoming Taxi", "🚖", [], ["vehicle", "cars", "uber"]], ["car", "Automobile", "🚗", ["red_car"], ["car", "red", "transportation", "vehicle"]], ["oncoming_automobile", "Oncoming Automobile", "🚘", [], ["car", "vehicle", "transportation"]], ["blue_car", "Recreational Vehicle", "🚙", [], ["blue", "car", "sport", "utility", "transportation"]], ["pickup_truck", "Pickup Truck", "🛻", [], ["car", "transportation"]], ["truck", "Delivery Truck", "🚚", [], ["cars", "transportation"]], ["articulated_lorry", "Articulated Lorry", "🚛", [], ["vehicle", "cars", "transportation", "express"]], ["tractor", "Tractor", "🚜", [], ["vehicle", "car", "farming", "agriculture"]], ["racing_car", "Racing Car", "🏎️", [], ["sports", "race", "fast", "formula", "f1"]], ["racing_motorcycle", "Motorcycle", "🏍️", [], ["racing", "race", "sports", "fast"]], ["motor_scooter", "Motor Scooter", "🛵", [], ["vehicle", "vespa", "sasha"]], ["manual_wheelchair", "Manual Wheelchair", "🦽", [], ["accessibility"]], ["motorized_wheelchair", "Motorized Wheelchair", "🦼", [], ["accessibility"]], ["auto_rickshaw", "Auto Rickshaw", "🛺", [], ["move", "transportation"]], ["bike", "Bicycle", "🚲", [], ["bike", "sports", "exercise", "hipster"]], ["scooter", "Scooter", "🛴", [], ["kick", "vehicle", "razor"]], ["skateboard", "Skateboard", "🛹", [], ["board"]], ["roller_skate", "Roller Skate", "🛼", [], ["footwear", "sports"]], ["busstop", "Bus Stop", "🚏", [], ["busstop", "transportation", "wait"]], ["motorway", "Motorway", "🛣️", [], ["road", "cupertino", "interstate", "highway"]], ["railway_track", "Railway Track", "🛤️", [], ["train", "transportation"]], ["oil_drum", "Oil Drum", "🛢️", [], ["barrell"]], ["fuelpump", "Fuel Pump", "⛽", [], ["fuelpump", "gas", "station", "petroleum"]], ["wheel", "Wheel", "🛞", [], ["car", "transport"]], ["rotating_light", "Police Car Light", "🚨", [], ["rotating", "ambulance", "911", "emergency", "alert", "error", "pinged", "law", "legal"]], ["traffic_light", "Horizontal Traffic Light", "🚥", [], ["transportation", "signal"]], ["vertical_traffic_light", "Vertical Traffic Light", "🚦", [], ["transportation", "driving"]], ["octagonal_sign", "Stop Sign", "🛑", [], ["octagonal"]], ["construction", "Construction", "🚧", [], ["wip", "progress", "caution", "warning"]], ["anchor", "Anchor", "⚓", [], ["ship", "ferry", "sea", "boat"]], ["ring_buoy", "Ring Buoy", "🛟", [], ["life", "saver", "preserver"]], ["boat", "Sailboat", "⛵", ["sailboat"], ["boat", "ship", "summer", "transportation", "water", "sailing"]], ["canoe", "Canoe", "🛶", [], ["boat", "paddle", "water", "ship"]], ["speedboat", "Speedboat", "🚤", [], ["ship", "transportation", "vehicle", "summer"]], ["passenger_ship", "Passenger Ship", "🛳️", [], ["yacht", "cruise", "ferry"]], ["ferry", "Ferry", "⛴️", [], ["boat", "ship", "yacht"]], ["motor_boat", "Motor Boat", "🛥️", [], ["ship"]], ["ship", "Ship", "🚢", [], ["transportation", "titanic", "deploy"]], ["airplane", "Airplane", "✈️", [], ["vehicle", "transportation", "flight", "fly"]], ["small_airplane", "Small Airplane", "🛩️", [], ["flight", "transportation", "fly", "vehicle"]], ["airplane_departure", "Airplane Departure", "🛫", [], ["airport", "flight", "landing"]], ["airplane_arriving", "Airplane Arrival", "🛬", [], ["arriving", "airport", "flight", "boarding"]], ["parachute", "Parachute", "🪂", [], ["fly", "glide"]], ["seat", "Seat", "💺", [], ["sit", "airplane", "transport", "bus", "flight", "fly"]], ["helicopter", "Helicopter", "🚁", [], ["transportation", "vehicle", "fly"]], ["suspension_railway", "Suspension Railway", "🚟", [], ["vehicle", "transportation"]], ["mountain_cableway", "Mountain Cableway", "🚠", [], ["transportation", "vehicle", "ski"]], ["aerial_tramway", "Aerial Tramway", "🚡", [], ["transportation", "vehicle", "ski"]], ["satellite", "Satellite", "🛰️", [], ["communication", "gps", "orbit", "spaceflight", "NASA", "ISS"]], ["rocket", "Rocket", "🚀", [], ["launch", "ship", "staffmode", "NASA", "outer", "space", "fly"]], ["flying_saucer", "Flying Saucer", "🛸", [], ["transportation", "vehicle", "ufo"]], ["bellhop_bell", "Bellhop Bell", "🛎️", [], ["service"]], ["luggage", "Luggage", "🧳", [], ["packing", "travel"]], ["hourglass", "Hourglass", "⌛", [], ["done", "time", "clock", "oldschool", "limit", "exam", "quiz", "test"]], ["hourglass_flowing_sand", "Hourglass Not Done", "⏳", [], ["flowing", "sand", "oldschool", "time", "countdown"]], ["watch", "Watch", "⌚", [], ["time", "accessories"]], ["alarm_clock", "Alarm Clock", "⏰", [], ["time", "wake"]], ["stopwatch", "Stopwatch", "⏱️", [], ["time", "deadline"]], ["timer_clock", "Timer Clock", "⏲️", [], ["alarm"]], ["mantelpiece_clock", "Mantelpiece Clock", "🕰️", [], ["time"]], ["clock12", "Twelve O’clock", "🕛", [], ["clock12", "o", "clock", "12", "00:00", "0000", "12:00", "1200", "time", "noon", "midnight", "midday", "late", "early", "schedule"]], ["clock1230", "Twelve-Thirty", "🕧", [], ["clock1230", "twelve", "thirty", "00:30", "0030", "12:30", "1230", "time", "late", "early", "schedule"]], ["clock1", "One O’clock", "🕐", [], ["clock1", "o", "clock", "1", "1:00", "100", "13:00", "1300", "time", "late", "early", "schedule"]], ["clock130", "One-Thirty", "🕜", [], ["clock130", "one", "thirty", "1:30", "130", "13:30", "1330", "time", "late", "early", "schedule"]], ["clock2", "Two O’clock", "🕑", [], ["clock2", "o", "clock", "2", "2:00", "200", "14:00", "1400", "time", "late", "early", "schedule"]], ["clock230", "Two-Thirty", "🕝", [], ["clock230", "two", "thirty", "2:30", "230", "14:30", "1430", "time", "late", "early", "schedule"]], ["clock3", "Three O’clock", "🕒", [], ["clock3", "o", "clock", "3", "3:00", "300", "15:00", "1500", "time", "late", "early", "schedule"]], ["clock330", "Three-Thirty", "🕞", [], ["clock330", "three", "thirty", "3:30", "330", "15:30", "1530", "time", "late", "early", "schedule"]], ["clock4", "Four O’clock", "🕓", [], ["clock4", "o", "clock", "4", "4:00", "400", "16:00", "1600", "time", "late", "early", "schedule"]], ["clock430", "Four-Thirty", "🕟", [], ["clock430", "four", "thirty", "4:30", "430", "16:30", "1630", "time", "late", "early", "schedule"]], ["clock5", "Five O’clock", "🕔", [], ["clock5", "o", "clock", "5", "5:00", "500", "17:00", "1700", "time", "late", "early", "schedule"]], ["clock530", "Five-Thirty", "🕠", [], ["clock530", "five", "thirty", "5:30", "530", "17:30", "1730", "time", "late", "early", "schedule"]], ["clock6", "Six O’clock", "🕕", [], ["clock6", "o", "clock", "6", "6:00", "600", "18:00", "1800", "time", "late", "early", "schedule", "dawn", "dusk"]], ["clock630", "Six-Thirty", "🕡", [], ["clock630", "six", "thirty", "6:30", "630", "18:30", "1830", "time", "late", "early", "schedule"]], ["clock7", "Seven O’clock", "🕖", [], ["clock7", "o", "clock", "7", "7:00", "700", "19:00", "1900", "time", "late", "early", "schedule"]], ["clock730", "Seven-Thirty", "🕢", [], ["clock730", "seven", "thirty", "7:30", "730", "19:30", "1930", "time", "late", "early", "schedule"]], ["clock8", "Eight O’clock", "🕗", [], ["clock8", "o", "clock", "8", "8:00", "800", "20:00", "2000", "time", "late", "early", "schedule"]], ["clock830", "Eight-Thirty", "🕣", [], ["clock830", "eight", "thirty", "8:30", "830", "20:30", "2030", "time", "late", "early", "schedule"]], ["clock9", "Nine O’clock", "🕘", [], ["clock9", "o", "clock", "9", "9:00", "900", "21:00", "2100", "time", "late", "early", "schedule"]], ["clock930", "Nine-Thirty", "🕤", [], ["clock930", "nine", "thirty", "9:30", "930", "21:30", "2130", "time", "late", "early", "schedule"]], ["clock10", "Ten O’clock", "🕙", [], ["clock10", "o", "clock", "10", "10:00", "1000", "22:00", "2200", "time", "late", "early", "schedule"]], ["clock1030", "Ten-Thirty", "🕥", [], ["clock1030", "ten", "thirty", "10:30", "1030", "22:30", "2230", "time", "late", "early", "schedule"]], ["clock11", "Eleven O’clock", "🕚", [], ["clock11", "o", "clock", "11", "11:00", "1100", "23:00", "2300", "time", "late", "early", "schedule"]], ["clock1130", "Eleven-Thirty", "🕦", [], ["clock1130", "eleven", "thirty", "11:30", "1130", "23:30", "2330", "time", "late", "early", "schedule"]], ["new_moon", "New Moon", "🌑", [], ["nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["waxing_crescent_moon", "Waxing Crescent Moon", "🌒", [], ["nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["first_quarter_moon", "First Quarter Moon", "🌓", [], ["nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["moon", "Waxing Gibbous Moon", "🌔", ["waxing_gibbous_moon"], ["nature", "night", "sky", "gray", "twilight", "planet", "space", "evening", "sleep"]], ["full_moon", "Full Moon", "🌕", [], ["nature", "yellow", "twilight", "planet", "space", "night", "evening", "sleep"]], ["waning_gibbous_moon", "Waning Gibbous Moon", "🌖", [], ["nature", "twilight", "planet", "space", "night", "evening", "sleep", "waxing"]], ["last_quarter_moon", "Last Quarter Moon", "🌗", [], ["nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["waning_crescent_moon", "Waning Crescent Moon", "🌘", [], ["nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["crescent_moon", "Crescent Moon", "🌙", [], ["night", "sleep", "sky", "evening", "magic"]], ["new_moon_with_face", "New Moon Face", "🌚", [], ["with", "nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["first_quarter_moon_with_face", "First Quarter Moon Face", "🌛", [], ["with", "nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["last_quarter_moon_with_face", "Last Quarter Moon Face", "🌜", [], ["with", "nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["thermometer", "Thermometer", "🌡️", [], ["weather", "temperature", "hot", "cold"]], ["sunny", "Sun", "☀️", [], ["sunny", "weather", "nature", "brightness", "summer", "beach", "spring"]], ["full_moon_with_face", "Full Moon Face", "🌝", [], ["with", "nature", "twilight", "planet", "space", "night", "evening", "sleep"]], ["sun_with_face", "Sun with Face", "🌞", [], ["nature", "morning", "sky"]], ["ringed_planet", "Ringed Planet", "🪐", [], ["outerspace"]], ["star", "Star", "⭐", [], ["night", "yellow"]], ["star2", "Glowing Star", "🌟", [], ["star2", "night", "sparkle", "awesome", "good", "magic"]], ["stars", "Shooting Star", "🌠", [], ["stars", "night", "photo"]], ["milky_way", "Milky Way", "🌌", [], ["photo", "space", "stars"]], ["cloud", "Cloud", "☁️", [], ["weather", "sky"]], ["partly_sunny", "Sun Behind Cloud", "⛅", [], ["partly", "sunny", "weather", "nature", "cloudy", "morning", "fall", "spring"]], ["thunder_cloud_and_rain", "Cloud with Lightning and Rain", "⛈️", [], ["thunder", "weather"]], ["mostly_sunny", "Sun Behind Small Cloud", "🌤️", ["sun_small_cloud"], ["mostly", "sunny", "weather"]], ["barely_sunny", "Sun Behind Large Cloud", "🌥️", ["sun_behind_cloud"], ["barely", "sunny", "weather"]], ["partly_sunny_rain", "Sun Behind Rain Cloud", "🌦️", ["sun_behind_rain_cloud"], ["partly", "sunny", "weather"]], ["rain_cloud", "Cloud with Rain", "🌧️", [], ["weather"]], ["snow_cloud", "Cloud with Snow", "🌨️", [], ["weather"]], ["lightning", "Cloud with Lightning", "🌩️", ["lightning_cloud"], ["weather", "thunder"]], ["tornado", "Tornado", "🌪️", ["tornado_cloud"], ["cloud", "weather", "cyclone", "twister"]], ["fog", "Fog", "🌫️", [], ["weather"]], ["wind_blowing_face", "Wind Face", "🌬️", [], ["blowing", "gust", "air"]], ["cyclone", "Cyclone", "🌀", [], ["weather", "swirl", "blue", "cloud", "vortex", "spiral", "whirlpool", "spin", "tornado", "hurricane", "typhoon"]], ["rainbow", "Rainbow", "🌈", [], ["nature", "happy", "unicorn", "face", "photo", "sky", "spring"]], ["closed_umbrella", "Closed Umbrella", "🌂", [], ["weather", "rain", "drizzle"]], ["umbrella", "Umbrella", "☂️", [], ["weather", "spring"]], ["umbrella_with_rain_drops", "Umbrella with Rain Drops", "☔", [], ["rainy", "weather", "spring"]], ["umbrella_on_ground", "Umbrella on Ground", "⛱️", [], ["weather", "summer"]], ["zap", "High Voltage", "⚡", [], ["zap", "thunder", "weather", "lightning", "bolt", "fast"]], ["snowflake", "Snowflake", "❄️", [], ["winter", "season", "cold", "weather", "christmas", "xmas"]], ["snowman", "Snowman", "☃️", [], ["winter", "season", "cold", "weather", "christmas", "xmas", "frozen"]], ["snowman_without_snow", "Snowman Without Snow", "⛄", [], ["winter", "season", "cold", "weather", "christmas", "xmas", "frozen"]], ["comet", "Comet", "☄️", [], ["space"]], ["fire", "Fire", "🔥", [], ["hot", "cook", "flame"]], ["droplet", "Droplet", "💧", [], ["water", "drip", "faucet", "spring"]], ["ocean", "Water Wave", "🌊", [], ["ocean", "sea", "nature", "tsunami", "disaster"]], ["jack_o_lantern", "Jack-O-Lantern", "🎃", [], ["jack", "o", "lantern", "halloween", "light", "pumpkin", "creepy", "fall"]], ["christmas_tree", "Christmas Tree", "🎄", [], ["festival", "vacation", "december", "xmas", "celebration"]], ["fireworks", "Fireworks", "🎆", [], ["photo", "festival", "carnival", "congratulations"]], ["sparkler", "Sparkler", "🎇", [], ["stars", "night", "shine"]], ["firecracker", "Firecracker", "🧨", [], ["dynamite", "boom", "explode", "explosion", "explosive"]], ["sparkles", "Sparkles", "✨", [], ["stars", "shine", "shiny", "cool", "awesome", "good", "magic"]], ["balloon", "Balloon", "🎈", [], ["party", "celebration", "birthday", "circus"]], ["tada", "Party Popper", "🎉", ["party_popper"], ["tada", "congratulations", "birthday", "magic", "circus", "celebration"]], ["confetti_ball", "Confetti Ball", "🎊", [], ["festival", "party", "birthday", "circus"]], ["tanabata_tree", "Tanabata Tree", "🎋", [], ["plant", "nature", "branch", "summer", "bamboo", "wish", "star", "festival", "tanzaku"]], ["bamboo", "Pine Decoration", "🎍", [], ["bamboo", "japanese", "plant", "nature", "vegetable", "panda", "new", "years"]], ["dolls", "Japanese Dolls", "🎎", [], ["toy", "kimono"]], ["flags", "Carp Streamer", "🎏", [], ["flags", "fish", "japanese", "koinobori", "banner"]], ["wind_chime", "Wind Chime", "🎐", [], ["nature", "ding", "spring", "bell"]], ["rice_scene", "Moon Viewing Ceremony", "🎑", [], ["rice", "scene", "photo", "japan", "asia", "tsukimi"]], ["red_envelope", "Red Envelope", "🧧", [], ["gift"]], ["ribbon", "Ribbon", "🎀", [], ["decoration", "pink", "girl", "bowtie"]], ["gift", "Wrapped Gift", "🎁", [], ["present", "birthday", "christmas", "xmas"]], ["reminder_ribbon", "Reminder Ribbon", "🎗️", [], ["sports", "cause", "support", "awareness"]], ["admission_tickets", "Admission Tickets", "🎟️", [], ["sports", "concert", "entrance"]], ["ticket", "Ticket", "🎫", [], ["event", "concert", "pass"]], ["medal", "Military Medal", "🎖️", [], ["award", "winning", "army"]], ["trophy", "Trophy", "🏆", [], ["win", "award", "contest", "place", "ftw", "ceremony"]], ["sports_medal", "Sports Medal", "🏅", [], ["award", "winning"]], ["first_place_medal", "1st Place Medal", "🥇", [], ["first", "award", "winning"]], ["second_place_medal", "2nd Place Medal", "🥈", [], ["second", "award"]], ["third_place_medal", "3rd Place Medal", "🥉", [], ["third", "award"]], ["soccer", "Soccer Ball", "⚽", [], ["sports", "football"]], ["baseball", "Baseball", "⚾", [], ["sports", "balls"]], ["softball", "Softball", "🥎", [], ["sports", "balls"]], ["basketball", "Basketball", "🏀", [], ["sports", "balls", "NBA"]], ["volleyball", "Volleyball", "🏐", [], ["sports", "balls"]], ["football", "American Football", "🏈", [], ["sports", "balls", "NFL"]], ["rugby_football", "Rugby Football", "🏉", [], ["sports", "team"]], ["tennis", "Tennis", "🎾", [], ["sports", "balls", "green"]], ["flying_disc", "Flying Disc", "🥏", [], ["sports", "frisbee", "ultimate"]], ["bowling", "Bowling", "🎳", [], ["sports", "fun", "play"]], ["cricket_bat_and_ball", "Cricket Game", "🏏", [], ["bat", "and", "ball", "sports"]], ["field_hockey_stick_and_ball", "Field Hockey", "🏑", [], ["stick", "and", "ball", "sports"]], ["ice_hockey_stick_and_puck", "Ice Hockey", "🏒", [], ["stick", "and", "puck", "sports"]], ["lacrosse", "Lacrosse", "🥍", [], ["sports", "ball", "stick"]], ["table_tennis_paddle_and_ball", "Ping Pong", "🏓", [], ["table", "tennis", "paddle", "and", "ball", "sports", "pingpong"]], ["badminton_racquet_and_shuttlecock", "Badminton", "🏸", [], ["racquet", "and", "shuttlecock", "sports"]], ["boxing_glove", "Boxing Glove", "🥊", [], ["sports", "fighting"]], ["martial_arts_uniform", "Martial Arts Uniform", "🥋", [], ["judo", "karate", "taekwondo"]], ["goal_net", "Goal Net", "🥅", [], ["sports"]], ["golf", "Flag in Hole", "⛳", [], ["golf", "sports", "business", "summer"]], ["ice_skate", "Ice Skate", "⛸️", [], ["sports"]], ["fishing_pole_and_fish", "Fishing Pole", "🎣", [], ["and", "fish", "food", "hobby", "summer"]], ["diving_mask", "Diving Mask", "🤿", [], ["sport", "ocean"]], ["running_shirt_with_sash", "Running Shirt", "🎽", [], ["with", "sash", "play", "pageant"]], ["ski", "Skis", "🎿", [], ["ski", "sports", "winter", "cold", "snow"]], ["sled", "Sled", "🛷", [], ["sleigh", "luge", "toboggan"]], ["curling_stone", "Curling Stone", "🥌", [], ["sports"]], ["dart", "Bullseye", "🎯", [], ["dart", "direct", "hit", "game", "play", "bar", "target"]], ["yo-yo", "Yo-Yo", "🪀", [], ["yo", "toy"]], ["kite", "Kite", "🪁", [], ["wind", "fly"]], ["gun", "Pistol", "🔫", [], ["gun", "violence", "weapon", "revolver"]], ["8ball", "Billiards", "🎱", [], ["8ball", "pool", "8", "ball", "hobby", "game", "luck", "magic"]], ["crystal_ball", "Crystal Ball", "🔮", [], ["disco", "party", "magic", "circus", "fortune", "teller"]], ["magic_wand", "Magic Wand", "🪄", [], ["supernature", "power"]], ["video_game", "Video Game", "🎮", [], ["play", "console", "PS4", "controller"]], ["joystick", "Joystick", "🕹️", [], ["game", "play"]], ["slot_machine", "Slot Machine", "🎰", [], ["bet", "gamble", "vegas", "fruit", "luck", "casino"]], ["game_die", "Game Die", "🎲", [], ["dice", "random", "tabletop", "play", "luck"]], ["jigsaw", "Puzzle Piece", "🧩", [], ["jigsaw", "interlocking"]], ["teddy_bear", "Teddy Bear", "🧸", [], ["plush", "stuffed"]], ["pinata", "Pinata", "🪅", [], ["mexico", "candy", "celebration"]], ["mirror_ball", "Mirror Ball", "🪩", [], ["disco", "dance", "party"]], ["nesting_dolls", "Nesting Dolls", "🪆", [], ["matryoshka", "toy"]], ["spades", "Spade Suit", "♠️", [], ["spades", "poker", "cards", "suits", "magic"]], ["hearts", "Heart Suit", "♥️", [], ["hearts", "poker", "cards", "magic", "suits"]], ["diamonds", "Diamond Suit", "♦️", [], ["diamonds", "poker", "cards", "magic", "suits"]], ["clubs", "Club Suit", "♣️", [], ["clubs", "poker", "cards", "magic", "suits"]], ["chess_pawn", "Chess Pawn", "♟️", [], ["expendable"]], ["black_joker", "Joker", "🃏", [], ["black", "poker", "cards", "game", "play", "magic"]], ["mahjong", "Mahjong Red Dragon", "🀄", [], ["game", "play", "chinese", "kanji"]], ["flower_playing_cards", "Flower Playing Cards", "🎴", [], ["game", "sunset", "red"]], ["performing_arts", "Performing Arts", "🎭", [], ["acting", "theater", "drama"]], ["frame_with_picture", "Framed Picture", "🖼️", [], ["frame", "with", "photography"]], ["art", "Artist Palette", "🎨", [], ["art", "design", "paint", "draw", "colors"]], ["thread", "Thread", "🧵", [], ["needle", "sewing", "spool", "string"]], ["sewing_needle", "Sewing Needle", "🪡", [], ["stitches"]], ["yarn", "Yarn", "🧶", [], ["ball", "crochet", "knit"]], ["knot", "Knot", "🪢", [], ["rope", "scout"]], ["eyeglasses", "Glasses", "👓", [], ["eyeglasses", "fashion", "accessories", "eyesight", "nerdy", "dork", "geek"]], ["dark_sunglasses", "Sunglasses", "🕶️", [], ["dark", "face", "cool", "accessories"]], ["goggles", "Goggles", "🥽", [], ["eyes", "protection", "safety"]], ["lab_coat", "Lab Coat", "🥼", [], ["doctor", "experiment", "scientist", "chemist"]], ["safety_vest", "Safety Vest", "🦺", [], ["protection"]], ["necktie", "Necktie", "👔", [], ["shirt", "suitup", "formal", "fashion", "cloth", "business"]], ["shirt", "T-Shirt", "👕", ["tshirt"], ["shirt", "tshirt", "t", "fashion", "cloth", "casual", "tee"]], ["jeans", "Jeans", "👖", [], ["fashion", "shopping"]], ["scarf", "Scarf", "🧣", [], ["neck", "winter", "clothes"]], ["gloves", "Gloves", "🧤", [], ["hands", "winter", "clothes"]], ["coat", "Coat", "🧥", [], ["jacket"]], ["socks", "Socks", "🧦", [], ["stockings", "clothes"]], ["dress", "Dress", "👗", [], ["clothes", "fashion", "shopping"]], ["kimono", "Kimono", "👘", [], ["dress", "fashion", "women", "female", "japanese"]], ["sari", "Sari", "🥻", [], ["dress"]], ["one-piece_swimsuit", "One-Piece Swimsuit", "🩱", [], ["one", "piece", "fashion"]], ["briefs", "Briefs", "🩲", [], ["clothing"]], ["shorts", "Shorts", "🩳", [], ["clothing"]], ["bikini", "Bikini", "👙", [], ["swimming", "female", "woman", "girl", "fashion", "beach", "summer"]], ["womans_clothes", "Womans Clothes", "👚", [], ["woman", "s", "fashion", "shopping", "bags", "female"]], ["folding_hand_fan", "Folding Hand Fan", "🪭", [], ["flamenco", "hot"]], ["purse", "Purse", "👛", [], ["fashion", "accessories", "money", "sales", "shopping"]], ["handbag", "Handbag", "👜", [], ["fashion", "accessory", "accessories", "shopping"]], ["pouch", "Pouch", "👝", [], ["clutch", "bag", "accessories", "shopping"]], ["shopping_bags", "Shopping Bags", "🛍️", [], ["mall", "buy", "purchase"]], ["school_satchel", "Backpack", "🎒", [], ["school", "satchel", "student", "education", "bag"]], ["thong_sandal", "Thong Sandal", "🩴", [], ["footwear", "summer"]], ["mans_shoe", "Mans Shoe", "👞", ["shoe"], ["man", "s", "fashion", "male"]], ["athletic_shoe", "Running Shoe", "👟", [], ["athletic", "shoes", "sports", "sneakers"]], ["hiking_boot", "Hiking Boot", "🥾", [], ["backpacking", "camping"]], ["womans_flat_shoe", "Flat Shoe", "🥿", [], ["womans", "ballet", "slip", "on", "slipper"]], ["high_heel", "High-Heeled Shoe", "👠", [], ["high", "heel", "heeled", "fashion", "shoes", "female", "pumps", "stiletto"]], ["sandal", "Womans Sandal", "👡", [], ["woman", "s", "shoes", "fashion", "flip", "flops"]], ["ballet_shoes", "Ballet Shoes", "🩰", [], ["dance"]], ["boot", "Womans Boots", "👢", [], ["boot", "woman", "s", "shoes", "fashion"]], ["hair_pick", "Hair Pick", "🪮", [], ["afro", "comb"]], ["crown", "Crown", "👑", [], ["king", "kod", "leader", "royalty", "lord"]], ["womans_hat", "Womans Hat", "👒", [], ["woman", "s", "fashion", "accessories", "female", "lady", "spring"]], ["tophat", "Top Hat", "🎩", [], ["tophat", "magic", "gentleman", "classy", "circus"]], ["mortar_board", "Graduation Cap", "🎓", [], ["mortar", "board", "school", "college", "degree", "university", "hat", "legal", "learn", "education"]], ["billed_cap", "Billed Cap", "🧢", [], ["baseball"]], ["military_helmet", "Military Helmet", "🪖", [], ["army", "protection"]], ["helmet_with_white_cross", "Rescue Worker’s Helmet", "⛑️", [], ["with", "white", "cross", "worker", "s", "construction", "build"]], ["prayer_beads", "Prayer Beads", "📿", [], ["dhikr", "religious"]], ["lipstick", "Lipstick", "💄", [], ["female", "girl", "fashion", "woman"]], ["ring", "Ring", "💍", [], ["wedding", "propose", "marriage", "valentines", "diamond", "fashion", "jewelry", "gem", "engagement"]], ["gem", "Gem Stone", "💎", [], ["blue", "ruby", "diamond", "jewelry"]], ["mute", "Muted Speaker", "🔇", [], ["mute", "sound", "volume", "silence", "quiet"]], ["speaker", "Speaker", "🔈", [], ["low", "volume", "sound", "silence", "broadcast"]], ["sound", "Speaker Medium Volume", "🔉", [], ["sound", "broadcast"]], ["loud_sound", "Speaker High Volume", "🔊", [], ["loud", "sound", "noise", "noisy", "broadcast"]], ["loudspeaker", "Loudspeaker", "📢", [], ["volume", "sound"]], ["mega", "Megaphone", "📣", [], ["mega", "sound", "speaker", "volume"]], ["postal_horn", "Postal Horn", "📯", [], ["instrument", "music"]], ["bell", "Bell", "🔔", [], ["sound", "notification", "christmas", "xmas", "chime"]], ["no_bell", "Bell with Slash", "🔕", [], ["no", "sound", "volume", "mute", "quiet", "silent"]], ["musical_score", "Musical Score", "🎼", [], ["treble", "clef", "compose"]], ["musical_note", "Musical Note", "🎵", [], ["score", "tone", "sound"]], ["notes", "Musical Notes", "🎶", [], ["music", "score"]], ["studio_microphone", "Studio Microphone", "🎙️", [], ["sing", "recording", "artist", "talkshow"]], ["level_slider", "Level Slider", "🎚️", [], ["scale"]], ["control_knobs", "Control Knobs", "🎛️", [], ["dial"]], ["microphone", "Microphone", "🎤", [], ["sound", "music", "PA", "sing", "talkshow"]], ["headphones", "Headphone", "🎧", [], ["headphones", "music", "score", "gadgets"]], ["radio", "Radio", "📻", [], ["communication", "music", "podcast", "program"]], ["saxophone", "Saxophone", "🎷", [], ["music", "instrument", "jazz", "blues"]], ["accordion", "Accordion", "🪗", [], ["music"]], ["guitar", "Guitar", "🎸", [], ["music", "instrument"]], ["musical_keyboard", "Musical Keyboard", "🎹", [], ["piano", "instrument", "compose"]], ["trumpet", "Trumpet", "🎺", [], ["music", "brass"]], ["violin", "Violin", "🎻", [], ["music", "instrument", "orchestra", "symphony"]], ["banjo", "Banjo", "🪕", [], ["music", "instructment"]], ["drum_with_drumsticks", "Drum", "🥁", [], ["with", "drumsticks", "music", "instrument", "snare"]], ["long_drum", "Long Drum", "🪘", [], ["music"]], ["maracas", "Maracas", "🪇", [], ["music", "instrument", "percussion"]], ["flute", "Flute", "🪈", [], ["bamboo", "music", "instrument", "pied", "piper"]], ["iphone", "Mobile Phone", "📱", [], ["iphone", "technology", "apple", "gadgets", "dial"]], ["calling", "Mobile Phone with Arrow", "📲", [], ["calling", "iphone", "incoming"]], ["phone", "Telephone", "☎️", ["telephone"], ["phone", "technology", "communication", "dial"]], ["telephone_receiver", "Telephone Receiver", "📞", [], ["technology", "communication", "dial"]], ["pager", "Pager", "📟", [], ["bbcall", "oldschool", "90s"]], ["fax", "Fax Machine", "📠", [], ["communication", "technology"]], ["battery", "Battery", "🔋", [], ["power", "energy", "sustain"]], ["low_battery", "Low Battery", "🪫", [], ["drained", "dead"]], ["electric_plug", "Electric Plug", "🔌", [], ["charger", "power"]], ["computer", "Laptop", "💻", [], ["computer", "technology", "screen", "display", "monitor"]], ["desktop_computer", "Desktop Computer", "🖥️", [], ["technology", "computing", "screen"]], ["printer", "Printer", "🖨️", [], ["paper", "ink"]], ["keyboard", "Keyboard", "⌨️", [], ["technology", "computer", "type", "input", "text"]], ["three_button_mouse", "Computer Mouse", "🖱️", [], ["three", "button", "click"]], ["trackball", "Trackball", "🖲️", [], ["technology", "trackpad"]], ["minidisc", "Minidisc", "💽", [], ["computer", "disk", "technology", "record", "data", "90s"]], ["floppy_disk", "Floppy Disk", "💾", [], ["oldschool", "technology", "save", "90s", "80s"]], ["cd", "Optical Disc", "💿", [], ["cd", "disk", "technology", "dvd", "90s"]], ["dvd", "Dvd", "📀", [], ["cd", "disk", "disc"]], ["abacus", "Abacus", "🧮", [], ["calculation"]], ["movie_camera", "Movie Camera", "🎥", [], ["film", "record"]], ["film_frames", "Film Frames", "🎞️", [], ["movie"]], ["film_projector", "Film Projector", "📽️", [], ["video", "tape", "record", "movie"]], ["clapper", "Clapper Board", "🎬", [], ["movie", "film", "record"]], ["tv", "Television", "📺", [], ["tv", "technology", "program", "oldschool", "show"]], ["camera", "Camera", "📷", [], ["gadgets", "photography"]], ["camera_with_flash", "Camera with Flash", "📸", [], ["photography", "gadgets"]], ["video_camera", "Video Camera", "📹", [], ["film", "record"]], ["vhs", "Videocassette", "📼", [], ["vhs", "record", "video", "oldschool", "90s", "80s"]], ["mag", "Magnifying Glass Tilted Left", "🔍", [], ["mag", "search", "zoom", "find", "detective"]], ["mag_right", "Magnifying Glass Tilted Right", "🔎", [], ["mag", "search", "zoom", "find", "detective"]], ["candle", "Candle", "🕯️", [], ["fire", "wax"]], ["bulb", "Light Bulb", "💡", [], ["electricity", "idea"]], ["flashlight", "Flashlight", "🔦", [], ["dark", "camping", "sight", "night"]], ["izakaya_lantern", "Izakaya Lantern", "🏮", ["lantern"], ["red", "paper", "light", "halloween", "spooky"]], ["diya_lamp", "Diya Lamp", "🪔", [], ["lighting"]], ["notebook_with_decorative_cover", "Notebook with Decorative Cover", "📔", [], ["classroom", "notes", "record", "paper", "study"]], ["closed_book", "Closed Book", "📕", [], ["read", "library", "knowledge", "textbook", "learn"]], ["book", "Open Book", "📖", ["open_book"], ["read", "library", "knowledge", "literature", "learn", "study"]], ["green_book", "Green Book", "📗", [], ["read", "library", "knowledge", "study"]], ["blue_book", "Blue Book", "📘", [], ["read", "library", "knowledge", "learn", "study"]], ["orange_book", "Orange Book", "📙", [], ["read", "library", "knowledge", "textbook", "study"]], ["books", "Books", "📚", [], ["literature", "library", "study"]], ["notebook", "Notebook", "📓", [], ["stationery", "record", "notes", "paper", "study"]], ["ledger", "Ledger", "📒", [], ["notes", "paper"]], ["page_with_curl", "Page with Curl", "📃", [], ["documents", "office", "paper"]], ["scroll", "Scroll", "📜", [], ["documents", "ancient", "history", "paper"]], ["page_facing_up", "Page Facing Up", "📄", [], ["documents", "office", "paper", "information"]], ["newspaper", "Newspaper", "📰", [], ["press", "headline"]], ["rolled_up_newspaper", "Rolled-Up Newspaper", "🗞️", [], ["rolled", "up", "press", "headline"]], ["bookmark_tabs", "Bookmark Tabs", "📑", [], ["favorite", "save", "order", "tidy"]], ["bookmark", "Bookmark", "🔖", [], ["favorite", "label", "save"]], ["label", "Label", "🏷️", [], ["sale", "tag"]], ["moneybag", "Money Bag", "💰", [], ["moneybag", "dollar", "payment", "coins", "sale"]], ["coin", "Coin", "🪙", [], ["money", "currency"]], ["yen", "Yen Banknote", "💴", [], ["money", "sales", "japanese", "dollar", "currency"]], ["dollar", "Dollar Banknote", "💵", [], ["money", "sales", "bill", "currency"]], ["euro", "Euro Banknote", "💶", [], ["money", "sales", "dollar", "currency"]], ["pound", "Pound Banknote", "💷", [], ["british", "sterling", "money", "sales", "bills", "uk", "england", "currency"]], ["money_with_wings", "Money with Wings", "💸", [], ["dollar", "bills", "payment", "sale"]], ["credit_card", "Credit Card", "💳", [], ["money", "sales", "dollar", "bill", "payment", "shopping"]], ["receipt", "Receipt", "🧾", [], ["accounting", "expenses"]], ["chart", "Chart Increasing with Yen", "💹", [], ["green", "square", "graph", "presentation", "stats"]], ["email", "Envelope", "✉️", ["envelope"], ["email", "letter", "postal", "inbox", "communication"]], ["e-mail", "E-Mail", "📧", [], ["e", "mail", "communication", "inbox"]], ["incoming_envelope", "Incoming Envelope", "📨", [], ["email", "inbox"]], ["envelope_with_arrow", "Envelope with Arrow", "📩", [], ["email", "communication"]], ["outbox_tray", "Outbox Tray", "📤", [], ["inbox", "email"]], ["inbox_tray", "Inbox Tray", "📥", [], ["email", "documents"]], ["package", "Package", "📦", [], ["mail", "gift", "cardboard", "box", "moving"]], ["mailbox", "Closed Mailbox with Raised Flag", "📫", [], ["email", "inbox", "communication"]], ["mailbox_closed", "Closed Mailbox with Lowered Flag", "📪", [], ["email", "communication", "inbox"]], ["mailbox_with_mail", "Open Mailbox with Raised Flag", "📬", [], ["mail", "email", "inbox", "communication"]], ["mailbox_with_no_mail", "Open Mailbox with Lowered Flag", "📭", [], ["no", "mail", "email", "inbox"]], ["postbox", "Postbox", "📮", [], ["email", "letter", "envelope"]], ["ballot_box_with_ballot", "Ballot Box with Ballot", "🗳️", [], ["election", "vote"]], ["pencil2", "Pencil", "✏️", [], ["pencil2", "stationery", "write", "paper", "writing", "school", "study"]], ["black_nib", "Black Nib", "✒️", [], ["pen", "stationery", "writing", "write"]], ["lower_left_fountain_pen", "Fountain Pen", "🖋️", [], ["lower", "left", "stationery", "writing", "write"]], ["lower_left_ballpoint_pen", "Pen", "🖊️", [], ["lower", "left", "ballpoint", "stationery", "writing", "write"]], ["lower_left_paintbrush", "Paintbrush", "🖌️", [], ["lower", "left", "drawing", "creativity", "art"]], ["lower_left_crayon", "Crayon", "🖍️", [], ["lower", "left", "drawing", "creativity"]], ["memo", "Memo", "📝", ["pencil"], ["pencil", "write", "documents", "stationery", "paper", "writing", "legal", "exam", "quiz", "test", "study", "compose"]], ["briefcase", "Briefcase", "💼", [], ["business", "documents", "work", "law", "legal", "job", "career"]], ["file_folder", "File Folder", "📁", [], ["documents", "business", "office"]], ["open_file_folder", "Open File Folder", "📂", [], ["documents", "load"]], ["card_index_dividers", "Card Index Dividers", "🗂️", [], ["organizing", "business", "stationery"]], ["date", "Calendar", "📅", [], ["date", "schedule"]], ["calendar", "Tear-off Calendar", "📆", [], ["tear", "off", "schedule", "date", "planning"]], ["spiral_note_pad", "Spiral Notepad", "🗒️", [], ["note", "pad", "memo", "stationery"]], ["spiral_calendar_pad", "Spiral Calendar", "🗓️", [], ["pad", "date", "schedule", "planning"]], ["card_index", "Card Index", "📇", [], ["business", "stationery"]], ["chart_with_upwards_trend", "Chart Increasing", "📈", [], ["with", "upwards", "trend", "graph", "presentation", "stats", "recovery", "business", "economics", "money", "sales", "good", "success"]], ["chart_with_downwards_trend", "Chart Decreasing", "📉", [], ["with", "downwards", "trend", "graph", "presentation", "stats", "recession", "business", "economics", "money", "sales", "bad", "failure"]], ["bar_chart", "Bar Chart", "📊", [], ["graph", "presentation", "stats"]], ["clipboard", "Clipboard", "📋", [], ["stationery", "documents"]], ["pushpin", "Pushpin", "📌", [], ["stationery", "mark", "here"]], ["round_pushpin", "Round Pushpin", "📍", [], ["stationery", "location", "map", "here"]], ["paperclip", "Paperclip", "📎", [], ["documents", "stationery"]], ["linked_paperclips", "Linked Paperclips", "🖇️", [], ["documents", "stationery"]], ["straight_ruler", "Straight Ruler", "📏", [], ["stationery", "calculate", "length", "math", "school", "drawing", "architect", "sketch"]], ["triangular_ruler", "Triangular Ruler", "📐", [], ["stationery", "math", "architect", "sketch"]], ["scissors", "Scissors", "✂️", [], ["stationery", "cut"]], ["card_file_box", "Card File Box", "🗃️", [], ["business", "stationery"]], ["file_cabinet", "File Cabinet", "🗄️", [], ["filing", "organizing"]], ["wastebasket", "Wastebasket", "🗑️", [], ["bin", "trash", "rubbish", "garbage", "toss"]], ["lock", "Lock", "🔒", [], ["locked", "security", "password", "padlock"]], ["unlock", "Unlocked", "🔓", [], ["unlock", "privacy", "security"]], ["lock_with_ink_pen", "Locked with Pen", "🔏", [], ["lock", "ink", "security", "secret"]], ["closed_lock_with_key", "Locked with Key", "🔐", [], ["closed", "lock", "security", "privacy"]], ["key", "Key", "🔑", [], ["lock", "door", "password"]], ["old_key", "Old Key", "🗝️", [], ["lock", "door", "password"]], ["hammer", "Hammer", "🔨", [], ["tools", "build", "create"]], ["axe", "Axe", "🪓", [], ["tool", "chop", "cut"]], ["pick", "Pick", "⛏️", [], ["tools", "dig"]], ["hammer_and_pick", "Hammer and Pick", "⚒️", [], ["tools", "build", "create"]], ["hammer_and_wrench", "Hammer and Wrench", "🛠️", [], ["tools", "build", "create"]], ["dagger_knife", "Dagger", "🗡️", [], ["knife", "weapon"]], ["crossed_swords", "Crossed Swords", "⚔️", [], ["weapon"]], ["bomb", "Bomb", "💣", [], ["boom", "explode", "explosion", "terrorism"]], ["boomerang", "Boomerang", "🪃", [], ["weapon"]], ["bow_and_arrow", "Bow and Arrow", "🏹", [], ["sports"]], ["shield", "Shield", "🛡️", [], ["protection", "security"]], ["carpentry_saw", "Carpentry Saw", "🪚", [], ["cut", "chop"]], ["wrench", "Wrench", "🔧", [], ["tools", "diy", "ikea", "fix", "maintainer"]], ["screwdriver", "Screwdriver", "🪛", [], ["tools"]], ["nut_and_bolt", "Nut and Bolt", "🔩", [], ["handy", "tools", "fix"]], ["gear", "Gear", "⚙️", [], ["cog"]], ["compression", "Clamp", "🗜️", [], ["compression", "tool"]], ["scales", "Balance Scale", "⚖️", [], ["scales", "law", "fairness", "weight"]], ["probing_cane", "White Cane", "🦯", [], ["probing", "accessibility"]], ["link", "Link", "🔗", [], ["rings", "url"]], ["chains", "Chains", "⛓️", [], ["lock", "arrest"]], ["hook", "Hook", "🪝", [], ["tools"]], ["toolbox", "Toolbox", "🧰", [], ["tools", "diy", "fix", "maintainer", "mechanic"]], ["magnet", "Magnet", "🧲", [], ["attraction", "magnetic"]], ["ladder", "Ladder", "🪜", [], ["tools"]], ["alembic", "Alembic", "⚗️", [], ["distilling", "science", "experiment", "chemistry"]], ["test_tube", "Test Tube", "🧪", [], ["chemistry", "experiment", "lab", "science"]], ["petri_dish", "Petri Dish", "🧫", [], ["bacteria", "biology", "culture", "lab"]], ["dna", "Dna", "🧬", [], ["biologist", "genetics", "life"]], ["microscope", "Microscope", "🔬", [], ["laboratory", "experiment", "zoomin", "science", "study"]], ["telescope", "Telescope", "🔭", [], ["stars", "space", "zoom", "science", "astronomy"]], ["satellite_antenna", "Satellite Antenna", "📡", [], ["communication", "future", "radio", "space"]], ["syringe", "Syringe", "💉", [], ["health", "hospital", "drugs", "blood", "medicine", "needle", "doctor", "nurse"]], ["drop_of_blood", "Drop of Blood", "🩸", [], ["period", "hurt", "harm", "wound"]], ["pill", "Pill", "💊", [], ["health", "medicine", "doctor", "pharmacy", "drug"]], ["adhesive_bandage", "Adhesive Bandage", "🩹", [], ["heal"]], ["crutch", "Crutch", "🩼", [], ["accessibility", "assist"]], ["stethoscope", "Stethoscope", "🩺", [], ["health"]], ["x-ray", "X-Ray", "🩻", [], ["x", "ray", "skeleton", "medicine"]], ["door", "Door", "🚪", [], ["house", "entry", "exit"]], ["elevator", "Elevator", "🛗", [], ["lift"]], ["mirror", "Mirror", "🪞", [], ["reflection"]], ["window", "Window", "🪟", [], ["scenery"]], ["bed", "Bed", "🛏️", [], ["sleep", "rest"]], ["couch_and_lamp", "Couch and Lamp", "🛋️", [], ["read", "chill"]], ["chair", "Chair", "🪑", [], ["sit", "furniture"]], ["toilet", "Toilet", "🚽", [], ["restroom", "wc", "washroom", "bathroom", "potty"]], ["plunger", "Plunger", "🪠", [], ["toilet"]], ["shower", "Shower", "🚿", [], ["clean", "water", "bathroom"]], ["bathtub", "Bathtub", "🛁", [], ["clean", "shower", "bathroom"]], ["mouse_trap", "Mouse Trap", "🪤", [], ["cheese"]], ["razor", "Razor", "🪒", [], ["cut"]], ["lotion_bottle", "Lotion Bottle", "🧴", [], ["moisturizer", "sunscreen"]], ["safety_pin", "Safety Pin", "🧷", [], ["diaper"]], ["broom", "Broom", "🧹", [], ["cleaning", "sweeping", "witch"]], ["basket", "Basket", "🧺", [], ["laundry"]], ["roll_of_paper", "Roll of Paper", "🧻", [], []], ["bucket", "Bucket", "🪣", [], ["water", "container"]], ["soap", "Soap", "🧼", [], ["bar", "bathing", "cleaning", "lather"]], ["bubbles", "Bubbles", "🫧", [], ["soap", "fun", "carbonation", "sparkling"]], ["toothbrush", "Toothbrush", "🪥", [], ["hygiene", "dental"]], ["sponge", "Sponge", "🧽", [], ["absorbing", "cleaning", "porous"]], ["fire_extinguisher", "Fire Extinguisher", "🧯", [], ["quench"]], ["shopping_trolley", "Shopping Cart", "🛒", [], ["trolley"]], ["smoking", "Cigarette", "🚬", [], ["smoking", "kills", "tobacco", "joint", "smoke"]], ["coffin", "Coffin", "⚰️", [], ["vampire", "dead", "die", "death", "rip", "graveyard", "cemetery", "casket", "funeral", "box"]], ["headstone", "Headstone", "🪦", [], ["death", "rip", "grave"]], ["funeral_urn", "Funeral Urn", "⚱️", [], ["dead", "die", "death", "rip", "ashes"]], ["nazar_amulet", "Nazar Amulet", "🧿", [], ["bead", "charm"]], ["hamsa", "Hamsa", "🪬", [], ["religion", "protection"]], ["moyai", "Moai", "🗿", [], ["moyai", "rock", "easter", "island"]], ["placard", "Placard", "🪧", [], ["announcement"]], ["identification_card", "Identification Card", "🪪", [], ["document"]], ["atm", "Atm Sign", "🏧", [], ["money", "sales", "cash", "blue", "square", "payment", "bank"]], ["put_litter_in_its_place", "Litter in Bin Sign", "🚮", [], ["put", "its", "place", "blue", "square", "human", "info"]], ["potable_water", "Potable Water", "🚰", [], ["blue", "square", "liquid", "restroom", "cleaning", "faucet"]], ["wheelchair", "Wheelchair Symbol", "♿", [], ["blue", "square", "disabled", "accessibility"]], ["mens", "Men’s Room", "🚹", [], ["mens", "men", "s", "toilet", "restroom", "wc", "blue", "square", "gender", "male"]], ["womens", "Women’s Room", "🚺", [], ["womens", "women", "s", "purple", "square", "woman", "female", "toilet", "loo", "restroom", "gender"]], ["restroom", "Restroom", "🚻", [], ["blue", "square", "toilet", "refresh", "wc", "gender"]], ["baby_symbol", "Baby Symbol", "🚼", [], ["orange", "square", "child"]], ["wc", "Water Closet", "🚾", [], ["wc", "toilet", "restroom", "blue", "square"]], ["passport_control", "Passport Control", "🛂", [], ["custom", "blue", "square"]], ["customs", "Customs", "🛃", [], ["passport", "border", "blue", "square"]], ["baggage_claim", "Baggage Claim", "🛄", [], ["blue", "square", "airport", "transport"]], ["left_luggage", "Left Luggage", "🛅", [], ["blue", "square", "travel"]], ["warning", "Warning", "⚠️", [], ["exclamation", "wip", "alert", "error", "problem", "issue"]], ["children_crossing", "Children Crossing", "🚸", [], ["school", "warning", "danger", "sign", "driving", "yellow", "diamond"]], ["no_entry", "No Entry", "⛔", [], ["limit", "security", "privacy", "bad", "denied", "stop", "circle"]], ["no_entry_sign", "Prohibited", "🚫", [], ["no", "entry", "sign", "forbid", "stop", "limit", "denied", "disallow", "circle"]], ["no_bicycles", "No Bicycles", "🚳", [], ["cyclist", "prohibited", "circle"]], ["no_smoking", "No Smoking", "🚭", [], ["cigarette", "blue", "square", "smell", "smoke"]], ["do_not_litter", "No Littering", "🚯", [], ["do", "not", "litter", "trash", "bin", "garbage", "circle"]], ["non-potable_water", "Non-Potable Water", "🚱", [], ["non", "potable", "drink", "faucet", "tap", "circle"]], ["no_pedestrians", "No Pedestrians", "🚷", [], ["rules", "crossing", "walking", "circle"]], ["no_mobile_phones", "No Mobile Phones", "📵", [], ["iphone", "mute", "circle"]], ["underage", "No One Under Eighteen", "🔞", [], ["underage", "18", "drink", "pub", "night", "minor", "circle"]], ["radioactive_sign", "Radioactive", "☢️", [], ["sign", "nuclear", "danger"]], ["biohazard_sign", "Biohazard", "☣️", [], ["sign", "danger"]], ["arrow_up", "Up Arrow", "⬆️", [], ["blue", "square", "continue", "top", "direction"]], ["arrow_upper_right", "Up-Right Arrow", "↗️", [], ["upper", "right", "up", "blue", "square", "point", "direction", "diagonal", "northeast"]], ["arrow_right", "Right Arrow", "➡️", [], ["blue", "square", "next"]], ["arrow_lower_right", "South East Arrow", "↘️", [], ["lower", "right", "down", "blue", "square", "direction", "diagonal", "southeast"]], ["arrow_down", "Down Arrow", "⬇️", [], ["blue", "square", "direction", "bottom"]], ["arrow_lower_left", "Down-Left Arrow", "↙️", [], ["lower", "left", "down", "blue", "square", "direction", "diagonal", "southwest"]], ["arrow_left", "Left Arrow", "⬅️", [], ["blue", "square", "previous", "back"]], ["arrow_upper_left", "Up-Left Arrow", "↖️", [], ["upper", "left", "up", "blue", "square", "point", "direction", "diagonal", "northwest"]], ["arrow_up_down", "Up Down Arrow", "↕️", [], ["blue", "square", "direction", "way", "vertical"]], ["left_right_arrow", "Left Right Arrow", "↔️", [], ["shape", "direction", "horizontal", "sideways"]], ["leftwards_arrow_with_hook", "Right Arrow Curving Left", "↩️", [], ["leftwards", "with", "hook", "back", "return", "blue", "square", "undo", "enter"]], ["arrow_right_hook", "Left Arrow Curving Right", "↪️", [], ["hook", "blue", "square", "return", "rotate", "direction"]], ["arrow_heading_up", "Right Arrow Curving Up", "⤴️", [], ["heading", "blue", "square", "direction", "top"]], ["arrow_heading_down", "Right Arrow Curving Down", "⤵️", [], ["heading", "blue", "square", "direction", "bottom"]], ["arrows_clockwise", "Clockwise Vertical Arrows", "🔃", [], ["sync", "cycle", "round", "repeat"]], ["arrows_counterclockwise", "Counterclockwise Arrows Button", "🔄", [], ["blue", "square", "sync", "cycle"]], ["back", "Back Arrow", "🔙", [], ["words", "return"]], ["end", "End Arrow", "🔚", [], ["words"]], ["on", "On! Arrow", "🔛", [], ["on", "words"]], ["soon", "Soon Arrow", "🔜", [], ["words"]], ["top", "Top Arrow", "🔝", [], ["words", "blue", "square"]], ["place_of_worship", "Place of Worship", "🛐", [], ["religion", "church", "temple", "prayer"]], ["atom_symbol", "Atom Symbol", "⚛️", [], ["science", "physics", "chemistry"]], ["om_symbol", "Om", "🕉️", [], ["symbol", "hinduism", "buddhism", "sikhism", "jainism"]], ["star_of_david", "Star of David", "✡️", [], ["judaism"]], ["wheel_of_dharma", "Wheel of Dharma", "☸️", [], ["hinduism", "buddhism", "sikhism", "jainism"]], ["yin_yang", "Yin Yang", "☯️", [], ["balance"]], ["latin_cross", "Latin Cross", "✝️", [], ["christianity"]], ["orthodox_cross", "Orthodox Cross", "☦️", [], ["suppedaneum", "religion"]], ["star_and_crescent", "Star and Crescent", "☪️", [], ["islam"]], ["peace_symbol", "Peace Symbol", "☮️", [], ["hippie"]], ["menorah_with_nine_branches", "Menorah", "🕎", [], ["with", "nine", "branches", "hanukkah", "candles", "jewish"]], ["six_pointed_star", "Dotted Six-Pointed Star", "🔯", [], ["six", "pointed", "purple", "square", "religion", "jewish", "hexagram"]], ["khanda", "Khanda", "🪯", [], ["Sikhism", "religion"]], ["aries", "Aries", "♈", [], ["sign", "purple", "square", "zodiac", "astrology"]], ["taurus", "Taurus", "♉", [], ["purple", "square", "sign", "zodiac", "astrology"]], ["gemini", "Gemini", "♊", [], ["sign", "zodiac", "purple", "square", "astrology"]], ["cancer", "Cancer", "♋", [], ["sign", "zodiac", "purple", "square", "astrology"]], ["leo", "Leo", "♌", [], ["sign", "purple", "square", "zodiac", "astrology"]], ["virgo", "Virgo", "♍", [], ["sign", "zodiac", "purple", "square", "astrology"]], ["libra", "Libra", "♎", [], ["sign", "purple", "square", "zodiac", "astrology"]], ["scorpius", "Scorpio", "♏", [], ["scorpius", "sign", "zodiac", "purple", "square", "astrology"]], ["sagittarius", "Sagittarius", "♐", [], ["sign", "zodiac", "purple", "square", "astrology"]], ["capricorn", "Capricorn", "♑", [], ["sign", "zodiac", "purple", "square", "astrology"]], ["aquarius", "Aquarius", "♒", [], ["sign", "purple", "square", "zodiac", "astrology"]], ["pisces", "Pisces", "♓", [], ["purple", "square", "sign", "zodiac", "astrology"]], ["ophiuchus", "Ophiuchus", "⛎", [], ["sign", "purple", "square", "constellation", "astrology"]], ["twisted_rightwards_arrows", "Shuffle Tracks Button", "🔀", [], ["twisted", "rightwards", "arrows", "blue", "square", "music", "random"]], ["repeat", "Repeat Button", "🔁", [], ["loop", "record"]], ["repeat_one", "Repeat Single Button", "🔂", [], ["one", "blue", "square", "loop"]], ["arrow_forward", "Play Button", "▶️", [], ["arrow", "forward", "blue", "square", "right", "direction"]], ["fast_forward", "Fast-Forward Button", "⏩", [], ["fast", "forward", "blue", "square", "play", "speed", "continue"]], ["black_right_pointing_double_triangle_with_vertical_bar", "Next Track Button", "⏭️", [], ["black", "right", "pointing", "double", "triangle", "with", "vertical", "bar", "forward", "blue", "square"]], ["black_right_pointing_triangle_with_double_vertical_bar", "Play or Pause Button", "⏯️", [], ["black", "right", "pointing", "triangle", "with", "double", "vertical", "bar", "blue", "square"]], ["arrow_backward", "Reverse Button", "◀️", [], ["arrow", "backward", "blue", "square", "left", "direction"]], ["rewind", "Fast Reverse Button", "⏪", [], ["rewind", "play", "blue", "square"]], ["black_left_pointing_double_triangle_with_vertical_bar", "Last Track Button", "⏮️", [], ["black", "left", "pointing", "double", "triangle", "with", "vertical", "bar", "backward"]], ["arrow_up_small", "Upwards Button", "🔼", [], ["arrow", "up", "small", "blue", "square", "triangle", "direction", "point", "forward", "top"]], ["arrow_double_up", "Fast Up Button", "⏫", [], ["arrow", "double", "blue", "square", "direction", "top"]], ["arrow_down_small", "Downwards Button", "🔽", [], ["arrow", "down", "small", "blue", "square", "direction", "bottom"]], ["arrow_double_down", "Fast Down Button", "⏬", [], ["arrow", "double", "blue", "square", "direction", "bottom"]], ["double_vertical_bar", "Pause Button", "⏸️", [], ["double", "vertical", "bar", "blue", "square"]], ["black_square_for_stop", "Stop Button", "⏹️", [], ["black", "square", "for", "blue"]], ["black_circle_for_record", "Record Button", "⏺️", [], ["black", "circle", "for", "blue", "square"]], ["eject", "Eject Button", "⏏️", [], ["blue", "square"]], ["cinema", "Cinema", "🎦", [], ["blue", "square", "record", "film", "movie", "curtain", "stage", "theater"]], ["low_brightness", "Dim Button", "🔅", [], ["low", "brightness", "sun", "afternoon", "warm", "summer"]], ["high_brightness", "Bright Button", "🔆", [], ["high", "brightness", "sun", "light"]], ["signal_strength", "Antenna Bars", "📶", [], ["signal", "strength", "blue", "square", "reception", "phone", "internet", "connection", "wifi", "bluetooth"]], ["wireless", "Wireless", "🛜", [], ["wifi", "internet", "contactless", "signal"]], ["vibration_mode", "Vibration Mode", "📳", [], ["orange", "square", "phone"]], ["mobile_phone_off", "Mobile Phone off", "📴", [], ["mute", "orange", "square", "silence", "quiet"]], ["female_sign", "Female Sign", "♀️", [], ["woman", "women", "lady", "girl"]], ["male_sign", "Male Sign", "♂️", [], ["man", "boy", "men"]], ["transgender_symbol", "Transgender Symbol", "⚧️", [], ["lgbtq"]], ["heavy_multiplication_x", "Multiply", "✖️", [], ["heavy", "multiplication", "x", "sign", "math", "calculation"]], ["heavy_plus_sign", "Plus", "➕", [], ["heavy", "sign", "math", "calculation", "addition", "more", "increase"]], ["heavy_minus_sign", "Minus", "➖", [], ["heavy", "sign", "math", "calculation", "subtract", "less"]], ["heavy_division_sign", "Divide", "➗", [], ["heavy", "division", "sign", "math", "calculation"]], ["heavy_equals_sign", "Heavy Equals Sign", "🟰", [], ["math"]], ["infinity", "Infinity", "♾️", [], ["forever"]], ["bangbang", "Double Exclamation Mark", "‼️", [], ["bangbang", "surprise"]], ["interrobang", "Exclamation Question Mark", "⁉️", [], ["interrobang", "wat", "punctuation", "surprise"]], ["question", "Red Question Mark", "❓", [], ["doubt", "confused"]], ["grey_question", "White Question Mark", "❔", [], ["grey", "doubts", "gray", "huh", "confused"]], ["grey_exclamation", "White Exclamation Mark", "❕", [], ["grey", "surprise", "punctuation", "gray", "wow", "warning"]], ["exclamation", "Red Exclamation Mark", "❗", ["heavy_exclamation_mark"], ["heavy", "danger", "surprise", "punctuation", "wow", "warning"]], ["wavy_dash", "Wavy Dash", "〰️", [], ["draw", "line", "moustache", "mustache", "squiggle", "scribble"]], ["currency_exchange", "Currency Exchange", "💱", [], ["money", "sales", "dollar", "travel"]], ["heavy_dollar_sign", "Heavy Dollar Sign", "💲", [], ["money", "sales", "payment", "currency", "buck"]], ["medical_symbol", "Medical Symbol", "⚕️", ["staff_of_aesculapius"], ["staff", "of", "aesculapius", "health", "hospital"]], ["recycle", "Recycling Symbol", "♻️", [], ["recycle", "arrow", "environment", "garbage", "trash"]], ["fleur_de_lis", "Fleur-De-Lis", "⚜️", [], ["fleur", "de", "lis", "decorative", "scout"]], ["trident", "Trident Emblem", "🔱", [], ["weapon", "spear"]], ["name_badge", "Name Badge", "📛", [], ["fire", "forbid"]], ["beginner", "Japanese Symbol for Beginner", "🔰", [], ["badge", "shield"]], ["o", "Hollow Red Circle", "⭕", [], ["o", "round"]], ["white_check_mark", "Check Mark Button", "✅", [], ["white", "green", "square", "ok", "agree", "vote", "election", "answer", "tick"]], ["ballot_box_with_check", "Check Box with Check", "☑️", [], ["ballot", "ok", "agree", "confirm", "black", "square", "vote", "election", "yes", "tick"]], ["heavy_check_mark", "Check Mark", "✔️", [], ["heavy", "ok", "nike", "answer", "yes", "tick"]], ["x", "Cross Mark", "❌", [], ["x", "no", "delete", "remove", "cancel", "red"]], ["negative_squared_cross_mark", "Cross Mark Button", "❎", [], ["negative", "squared", "x", "green", "square", "no", "deny"]], ["curly_loop", "Curly Loop", "➰", [], ["scribble", "draw", "shape", "squiggle"]], ["loop", "Double Curly Loop", "➿", [], ["tape", "cassette"]], ["part_alternation_mark", "Part Alternation Mark", "〽️", [], ["graph", "presentation", "stats", "business", "economics", "bad"]], ["eight_spoked_asterisk", "Eight Spoked Asterisk", "✳️", [], ["star", "sparkle", "green", "square"]], ["eight_pointed_black_star", "Eight-Pointed Star", "✴️", [], ["eight", "pointed", "black", "orange", "square", "shape", "polygon"]], ["sparkle", "Sparkle", "❇️", [], ["stars", "green", "square", "awesome", "good", "fireworks"]], ["copyright", "Copyright", "©️", [], ["ip", "license", "circle", "law", "legal"]], ["registered", "Registered", "®️", [], ["alphabet", "circle"]], ["tm", "Trade Mark", "™️", [], ["tm", "trademark", "brand", "law", "legal"]], ["hash", "Hash Key", "#️⃣", [], ["keycap", "", "symbol", "blue", "square", "twitter"]], ["keycap_star", "Keycap: *", "*️⃣", [], ["keycap", "star", ""]], ["zero", "Keycap 0", "0️⃣", [], ["zero", "numbers", "blue", "square", "null"]], ["one", "Keycap 1", "1️⃣", [], ["one", "blue", "square", "numbers"]], ["two", "Keycap 2", "2️⃣", [], ["two", "numbers", "prime", "blue", "square"]], ["three", "Keycap 3", "3️⃣", [], ["three", "numbers", "prime", "blue", "square"]], ["four", "Keycap 4", "4️⃣", [], ["four", "numbers", "blue", "square"]], ["five", "Keycap 5", "5️⃣", [], ["five", "numbers", "blue", "square", "prime"]], ["six", "Keycap 6", "6️⃣", [], ["six", "numbers", "blue", "square"]], ["seven", "Keycap 7", "7️⃣", [], ["seven", "numbers", "blue", "square", "prime"]], ["eight", "Keycap 8", "8️⃣", [], ["eight", "blue", "square", "numbers"]], ["nine", "Keycap 9", "9️⃣", [], ["nine", "blue", "square", "numbers"]], ["keycap_ten", "Keycap 10", "🔟", [], ["ten", "numbers", "blue", "square"]], ["capital_abcd", "Input Latin Uppercase", "🔠", [], ["capital", "abcd", "alphabet", "words", "blue", "square"]], ["abcd", "Input Latin Lowercase", "🔡", [], ["abcd", "blue", "square", "alphabet"]], ["symbols", "Input Symbols", "🔣", [], ["blue", "square", "music", "note", "ampersand", "percent", "glyphs", "characters"]], ["abc", "Input Latin Letters", "🔤", [], ["abc", "blue", "square", "alphabet"]], ["a", "A Button (blood Type)", "🅰️", [], ["red", "square", "alphabet", "letter"]], ["ab", "Negative Squared Ab", "🆎", [], ["button", "red", "square", "alphabet"]], ["b", "B Button (blood Type)", "🅱️", [], ["red", "square", "alphabet", "letter"]], ["cl", "Cl Button", "🆑", [], ["alphabet", "words", "red", "square"]], ["cool", "Cool Button", "🆒", [], ["words", "blue", "square"]], ["free", "Free Button", "🆓", [], ["blue", "square", "words"]], ["information_source", "Information", "ℹ️", [], ["source", "blue", "square", "alphabet", "letter"]], ["id", "Id Button", "🆔", [], ["purple", "square", "words"]], ["m", "Circled M", "Ⓜ️", [], ["alphabet", "blue", "circle", "letter"]], ["new", "New Button", "🆕", [], ["blue", "square", "words", "start"]], ["ng", "Ng Button", "🆖", [], ["blue", "square", "words", "shape", "icon"]], ["o2", "O Button (blood Type)", "🅾️", [], ["o2", "alphabet", "red", "square", "letter"]], ["ok", "Ok Button", "🆗", [], ["good", "agree", "yes", "blue", "square"]], ["parking", "P Button", "🅿️", [], ["parking", "cars", "blue", "square", "alphabet", "letter"]], ["sos", "Sos Button", "🆘", [], ["help", "red", "square", "words", "emergency", "911"]], ["up", "Up! Button", "🆙", [], ["up", "blue", "square", "above", "high"]], ["vs", "Vs Button", "🆚", [], ["words", "orange", "square"]], ["koko", "Squared Katakana Koko", "🈁", [], ["japanese", "here", "button", "blue", "square", "destination"]], ["sa", "Squared Katakana Sa", "🈂️", [], ["japanese", "service", "charge", "button", "blue", "square"]], ["u6708", "Japanese “monthly Amount” Button", "🈷️", [], ["u6708", "monthly", "amount", "chinese", "month", "moon", "orange", "square", "kanji"]], ["u6709", "Squared Cjk Unified Ideograph-6709", "🈶", [], ["u6709", "japanese", "not", "free", "of", "charge", "button", "orange", "square", "chinese", "have", "kanji"]], ["u6307", "Japanese “reserved” Button", "🈯", [], ["u6307", "reserved", "chinese", "point", "green", "square", "kanji"]], ["ideograph_advantage", "Japanese “bargain” Button", "🉐", [], ["ideograph", "advantage", "bargain", "chinese", "kanji", "obtain", "get", "circle"]], ["u5272", "Japanese “discount” Button", "🈹", [], ["u5272", "discount", "cut", "divide", "chinese", "kanji", "pink", "square"]], ["u7121", "Japanese “free of Charge” Button", "🈚", [], ["u7121", "free", "charge", "nothing", "chinese", "kanji", "orange", "square"]], ["u7981", "Japanese “prohibited” Button", "🈲", [], ["u7981", "prohibited", "kanji", "chinese", "forbidden", "limit", "restricted", "red", "square"]], ["accept", "Circled Ideograph Accept", "🉑", [], ["japanese", "acceptable", "button", "ok", "good", "chinese", "kanji", "agree", "yes", "orange", "circle"]], ["u7533", "Japanese “application” Button", "🈸", [], ["u7533", "application", "chinese", "kanji", "orange", "square"]], ["u5408", "Japanese “passing Grade” Button", "🈴", [], ["u5408", "passing", "grade", "chinese", "join", "kanji", "red", "square"]], ["u7a7a", "Japanese “vacancy” Button", "🈳", [], ["u7a7a", "vacancy", "kanji", "chinese", "empty", "sky", "blue", "square"]], ["congratulations", "Circled Ideograph Congratulation", "㊗️", [], ["congratulations", "japanese", "button", "chinese", "kanji", "red", "circle"]], ["secret", "Circled Ideograph Secret", "㊙️", [], ["japanese", "button", "privacy", "chinese", "sshh", "kanji", "red", "circle"]], ["u55b6", "Squared Cjk Unified Ideograph-55b6", "🈺", [], ["u55b6", "japanese", "open", "for", "business", "button", "opening", "hours", "orange", "square"]], ["u6e80", "Japanese “no Vacancy” Button", "🈵", [], ["u6e80", "no", "vacancy", "full", "chinese", "red", "square", "kanji"]], ["red_circle", "Red Circle", "🔴", [], ["shape", "error", "danger"]], ["large_orange_circle", "Orange Circle", "🟠", [], ["large", "round"]], ["large_yellow_circle", "Yellow Circle", "🟡", [], ["large", "round"]], ["large_green_circle", "Green Circle", "🟢", [], ["large", "round"]], ["large_blue_circle", "Blue Circle", "🔵", [], ["large", "shape", "icon", "button"]], ["large_purple_circle", "Purple Circle", "🟣", [], ["large", "round"]], ["large_brown_circle", "Brown Circle", "🟤", [], ["large", "round"]], ["black_circle", "Black Circle", "⚫", [], ["shape", "button", "round"]], ["white_circle", "White Circle", "⚪", [], ["shape", "round"]], ["large_red_square", "Red Square", "🟥", [], ["large"]], ["large_orange_square", "Orange Square", "🟧", [], ["large"]], ["large_yellow_square", "Yellow Square", "🟨", [], ["large"]], ["large_green_square", "Green Square", "🟩", [], ["large"]], ["large_blue_square", "Blue Square", "🟦", [], ["large"]], ["large_purple_square", "Purple Square", "🟪", [], ["large"]], ["large_brown_square", "Brown Square", "🟫", [], ["large"]], ["black_large_square", "Black Large Square", "⬛", [], ["shape", "icon", "button"]], ["white_large_square", "White Large Square", "⬜", [], ["shape", "icon", "stone", "button"]], ["black_medium_square", "Black Medium Square", "◼️", [], ["shape", "button", "icon"]], ["white_medium_square", "White Medium Square", "◻️", [], ["shape", "stone", "icon"]], ["black_medium_small_square", "Black Medium Small Square", "◾", [], ["icon", "shape", "button"]], ["white_medium_small_square", "White Medium Small Square", "◽", [], ["shape", "stone", "icon", "button"]], ["black_small_square", "Black Small Square", "▪️", [], ["shape", "icon"]], ["white_small_square", "White Small Square", "▫️", [], ["shape", "icon"]], ["large_orange_diamond", "Large Orange Diamond", "🔶", [], ["shape", "jewel", "gem"]], ["large_blue_diamond", "Large Blue Diamond", "🔷", [], ["shape", "jewel", "gem"]], ["small_orange_diamond", "Small Orange Diamond", "🔸", [], ["shape", "jewel", "gem"]], ["small_blue_diamond", "Small Blue Diamond", "🔹", [], ["shape", "jewel", "gem"]], ["small_red_triangle", "Red Triangle Pointed Up", "🔺", [], ["small", "shape", "direction", "top"]], ["small_red_triangle_down", "Red Triangle Pointed Down", "🔻", [], ["small", "shape", "direction", "bottom"]], ["diamond_shape_with_a_dot_inside", "Diamond with a Dot", "💠", [], ["shape", "inside", "jewel", "blue", "gem", "crystal", "fancy"]], ["radio_button", "Radio Button", "🔘", [], ["input", "old", "music", "circle"]], ["white_square_button", "White Square Button", "🔳", [], ["shape", "input"]], ["black_square_button", "Black Square Button", "🔲", [], ["shape", "input", "frame"]], ["checkered_flag", "Chequered Flag", "🏁", [], ["checkered", "contest", "finishline", "race", "gokart"]], ["triangular_flag_on_post", "Triangular Flag", "🚩", [], ["on", "post", "mark", "milestone", "place"]], ["crossed_flags", "Crossed Flags", "🎌", [], ["japanese", "nation", "country", "border"]], ["waving_black_flag", "Black Flag", "🏴", [], ["waving", "pirate"]], ["waving_white_flag", "White Flag", "🏳️", [], ["waving", "losing", "loser", "lost", "surrender", "give", "up", "fail"]], ["rainbow-flag", "Rainbow Flag", "🏳️‍🌈", [], ["pride", "gay", "lgbt", "glbt", "queer", "homosexual", "lesbian", "bisexual", "transgender"]], ["transgender_flag", "Transgender Flag", "🏳️‍⚧️", [], ["lgbtq"]], ["pirate_flag", "Pirate Flag", "🏴‍☠️", [], ["skull", "crossbones", "banner"]], ["flag-ac", "Ascension Island Flag", "🇦🇨", [], ["ac"]], ["flag-ad", "Andorra Flag", "🇦🇩", [], ["ad", "nation", "country", "banner"]], ["flag-ae", "United Arab Emirates Flag", "🇦🇪", [], ["ae", "nation", "country", "banner"]], ["flag-af", "Afghanistan Flag", "🇦🇫", [], ["af", "nation", "country", "banner"]], ["flag-ag", "Antigua & Barbuda Flag", "🇦🇬", [], ["ag", "nation", "country", "banner"]], ["flag-ai", "Anguilla Flag", "🇦🇮", [], ["ai", "nation", "country", "banner"]], ["flag-al", "Albania Flag", "🇦🇱", [], ["al", "nation", "country", "banner"]], ["flag-am", "Armenia Flag", "🇦🇲", [], ["am", "nation", "country", "banner"]], ["flag-ao", "Angola Flag", "🇦🇴", [], ["ao", "nation", "country", "banner"]], ["flag-aq", "Antarctica Flag", "🇦🇶", [], ["aq", "nation", "country", "banner"]], ["flag-ar", "Argentina Flag", "🇦🇷", [], ["ar", "nation", "country", "banner"]], ["flag-as", "American Samoa Flag", "🇦🇸", [], ["as", "ws", "nation", "country", "banner"]], ["flag-at", "Austria Flag", "🇦🇹", [], ["at", "nation", "country", "banner"]], ["flag-au", "Australia Flag", "🇦🇺", [], ["au", "nation", "country", "banner"]], ["flag-aw", "Aruba Flag", "🇦🇼", [], ["aw", "nation", "country", "banner"]], ["flag-ax", "Åland Islands Flag", "🇦🇽", [], ["ax", "aland", "Aland", "nation", "country", "banner"]], ["flag-az", "Azerbaijan Flag", "🇦🇿", [], ["az", "nation", "country", "banner"]], ["flag-ba", "Bosnia & Herzegovina Flag", "🇧🇦", [], ["ba", "nation", "country", "banner"]], ["flag-bb", "Barbados Flag", "🇧🇧", [], ["bb", "nation", "country", "banner"]], ["flag-bd", "Bangladesh Flag", "🇧🇩", [], ["bd", "nation", "country", "banner"]], ["flag-be", "Belgium Flag", "🇧🇪", [], ["be", "nation", "country", "banner"]], ["flag-bf", "Burkina Faso Flag", "🇧🇫", [], ["bf", "nation", "country", "banner"]], ["flag-bg", "Bulgaria Flag", "🇧🇬", [], ["bg", "nation", "country", "banner"]], ["flag-bh", "Bahrain Flag", "🇧🇭", [], ["bh", "nation", "country", "banner"]], ["flag-bi", "Burundi Flag", "🇧🇮", [], ["bi", "nation", "country", "banner"]], ["flag-bj", "Benin Flag", "🇧🇯", [], ["bj", "nation", "country", "banner"]], ["flag-bl", "St. Barthélemy Flag", "🇧🇱", [], ["bl", "st", "barthelemy", "saint", "nation", "country", "banner"]], ["flag-bm", "Bermuda Flag", "🇧🇲", [], ["bm", "nation", "country", "banner"]], ["flag-bn", "Brunei Flag", "🇧🇳", [], ["bn", "darussalam", "nation", "country", "banner"]], ["flag-bo", "Bolivia Flag", "🇧🇴", [], ["bo", "nation", "country", "banner"]], ["flag-bq", "Caribbean Netherlands Flag", "🇧🇶", [], ["bq", "bonaire", "nation", "country", "banner"]], ["flag-br", "Brazil Flag", "🇧🇷", [], ["br", "nation", "country", "banner"]], ["flag-bs", "Bahamas Flag", "🇧🇸", [], ["bs", "nation", "country", "banner"]], ["flag-bt", "Bhutan Flag", "🇧🇹", [], ["bt", "nation", "country", "banner"]], ["flag-bv", "Bouvet Island Flag", "🇧🇻", [], ["bv", "norway"]], ["flag-bw", "Botswana Flag", "🇧🇼", [], ["bw", "nation", "country", "banner"]], ["flag-by", "Belarus Flag", "🇧🇾", [], ["by", "nation", "country", "banner"]], ["flag-bz", "Belize Flag", "🇧🇿", [], ["bz", "nation", "country", "banner"]], ["flag-ca", "Canada Flag", "🇨🇦", [], ["ca", "nation", "country", "banner"]], ["flag-cc", "Cocos (keeling) Islands Flag", "🇨🇨", [], ["cc", "keeling", "nation", "country", "banner"]], ["flag-cd", "Congo - Kinshasa Flag", "🇨🇩", [], ["cd", "democratic", "republic", "nation", "country", "banner"]], ["flag-cf", "Central African Republic Flag", "🇨🇫", [], ["cf", "nation", "country", "banner"]], ["flag-cg", "Congo - Brazzaville Flag", "🇨🇬", [], ["cg", "nation", "country", "banner"]], ["flag-ch", "Switzerland Flag", "🇨🇭", [], ["ch", "nation", "country", "banner"]], ["flag-ci", "Côte D’ivoire Flag", "🇨🇮", [], ["ci", "cote", "d", "ivoire", "ivory", "coast", "nation", "country", "banner"]], ["flag-ck", "Cook Islands Flag", "🇨🇰", [], ["ck", "nation", "country", "banner"]], ["flag-cl", "Chile Flag", "🇨🇱", [], ["cl", "nation", "country", "banner"]], ["flag-cm", "Cameroon Flag", "🇨🇲", [], ["cm", "nation", "country", "banner"]], ["cn", "China Flag", "🇨🇳", ["flag-cn"], ["cn", "chinese", "prc", "country", "nation", "banner"]], ["flag-co", "Colombia Flag", "🇨🇴", [], ["co", "nation", "country", "banner"]], ["flag-cp", "Clipperton Island Flag", "🇨🇵", [], ["cp"]], ["flag-cr", "Costa Rica Flag", "🇨🇷", [], ["cr", "nation", "country", "banner"]], ["flag-cu", "Cuba Flag", "🇨🇺", [], ["cu", "nation", "country", "banner"]], ["flag-cv", "Cape Verde Flag", "🇨🇻", [], ["cv", "cabo", "nation", "country", "banner"]], ["flag-cw", "Curaçao Flag", "🇨🇼", [], ["cw", "curacao", "nation", "country", "banner"]], ["flag-cx", "Christmas Island Flag", "🇨🇽", [], ["cx", "nation", "country", "banner"]], ["flag-cy", "Cyprus Flag", "🇨🇾", [], ["cy", "nation", "country", "banner"]], ["flag-cz", "Czechia Flag", "🇨🇿", [], ["cz", "nation", "country", "banner"]], ["de", "Germany Flag", "🇩🇪", ["flag-de"], ["de", "german", "nation", "country", "banner"]], ["flag-dg", "Diego Garcia Flag", "🇩🇬", [], ["dg"]], ["flag-dj", "Djibouti Flag", "🇩🇯", [], ["dj", "nation", "country", "banner"]], ["flag-dk", "Denmark Flag", "🇩🇰", [], ["dk", "nation", "country", "banner"]], ["flag-dm", "Dominica Flag", "🇩🇲", [], ["dm", "nation", "country", "banner"]], ["flag-do", "Dominican Republic Flag", "🇩🇴", [], ["do", "nation", "country", "banner"]], ["flag-dz", "Algeria Flag", "🇩🇿", [], ["dz", "nation", "country", "banner"]], ["flag-ea", "Ceuta & Melilla Flag", "🇪🇦", [], ["ea"]], ["flag-ec", "Ecuador Flag", "🇪🇨", [], ["ec", "nation", "country", "banner"]], ["flag-ee", "Estonia Flag", "🇪🇪", [], ["ee", "nation", "country", "banner"]], ["flag-eg", "Egypt Flag", "🇪🇬", [], ["eg", "nation", "country", "banner"]], ["flag-eh", "Western Sahara Flag", "🇪🇭", [], ["eh", "nation", "country", "banner"]], ["flag-er", "Eritrea Flag", "🇪🇷", [], ["er", "nation", "country", "banner"]], ["es", "Spain Flag", "🇪🇸", ["flag-es"], ["es", "nation", "country", "banner"]], ["flag-et", "Ethiopia Flag", "🇪🇹", [], ["et", "nation", "country", "banner"]], ["flag-eu", "European Union Flag", "🇪🇺", [], ["eu", "banner"]], ["flag-fi", "Finland Flag", "🇫🇮", [], ["fi", "nation", "country", "banner"]], ["flag-fj", "Fiji Flag", "🇫🇯", [], ["fj", "nation", "country", "banner"]], ["flag-fk", "Falkland Islands Flag", "🇫🇰", [], ["fk", "malvinas", "nation", "country", "banner"]], ["flag-fm", "Micronesia Flag", "🇫🇲", [], ["fm", "federated", "states", "nation", "country", "banner"]], ["flag-fo", "Faroe Islands Flag", "🇫🇴", [], ["fo", "nation", "country", "banner"]], ["fr", "France Flag", "🇫🇷", ["flag-fr"], ["fr", "banner", "nation", "french", "country"]], ["flag-ga", "Gabon Flag", "🇬🇦", [], ["ga", "nation", "country", "banner"]], ["gb", "United Kingdom Flag", "🇬🇧", ["uk", "flag-gb"], ["gb", "uk", "great", "britain", "northern", "ireland", "nation", "country", "banner", "british", "UK", "english", "england", "union", "jack"]], ["flag-gd", "Grenada Flag", "🇬🇩", [], ["gd", "nation", "country", "banner"]], ["flag-ge", "Georgia Flag", "🇬🇪", [], ["ge", "nation", "country", "banner"]], ["flag-gf", "French Guiana Flag", "🇬🇫", [], ["gf", "nation", "country", "banner"]], ["flag-gg", "Guernsey Flag", "🇬🇬", [], ["gg", "nation", "country", "banner"]], ["flag-gh", "Ghana Flag", "🇬🇭", [], ["gh", "nation", "country", "banner"]], ["flag-gi", "Gibraltar Flag", "🇬🇮", [], ["gi", "nation", "country", "banner"]], ["flag-gl", "Greenland Flag", "🇬🇱", [], ["gl", "nation", "country", "banner"]], ["flag-gm", "Gambia Flag", "🇬🇲", [], ["gm", "nation", "country", "banner"]], ["flag-gn", "Guinea Flag", "🇬🇳", [], ["gn", "nation", "country", "banner"]], ["flag-gp", "Guadeloupe Flag", "🇬🇵", [], ["gp", "nation", "country", "banner"]], ["flag-gq", "Equatorial Guinea Flag", "🇬🇶", [], ["gq", "gn", "nation", "country", "banner"]], ["flag-gr", "Greece Flag", "🇬🇷", [], ["gr", "nation", "country", "banner"]], ["flag-gs", "South Georgia & South Sandwich Islands Flag", "🇬🇸", [], ["gs", "nation", "country", "banner"]], ["flag-gt", "Guatemala Flag", "🇬🇹", [], ["gt", "nation", "country", "banner"]], ["flag-gu", "Guam Flag", "🇬🇺", [], ["gu", "nation", "country", "banner"]], ["flag-gw", "Guinea-Bissau Flag", "🇬🇼", [], ["gw", "guinea", "bissau", "nation", "country", "banner"]], ["flag-gy", "Guyana Flag", "🇬🇾", [], ["gy", "nation", "country", "banner"]], ["flag-hk", "Hong Kong Sar China Flag", "🇭🇰", [], ["hk", "nation", "country", "banner"]], ["flag-hm", "Heard & Mcdonald Islands Flag", "🇭🇲", [], ["hm"]], ["flag-hn", "Honduras Flag", "🇭🇳", [], ["hn", "nation", "country", "banner"]], ["flag-hr", "Croatia Flag", "🇭🇷", [], ["hr", "nation", "country", "banner"]], ["flag-ht", "Haiti Flag", "🇭🇹", [], ["ht", "nation", "country", "banner"]], ["flag-hu", "Hungary Flag", "🇭🇺", [], ["hu", "nation", "country", "banner"]], ["flag-ic", "Canary Islands Flag", "🇮🇨", [], ["ic", "nation", "country", "banner"]], ["flag-id", "Indonesia Flag", "🇮🇩", [], ["id", "nation", "country", "banner"]], ["flag-ie", "Ireland Flag", "🇮🇪", [], ["ie", "nation", "country", "banner"]], ["flag-il", "Israel Flag", "🇮🇱", [], ["il", "nation", "country", "banner"]], ["flag-im", "Isle of Man Flag", "🇮🇲", [], ["im", "nation", "country", "banner"]], ["flag-in", "India Flag", "🇮🇳", [], ["in", "nation", "country", "banner"]], ["flag-io", "British Indian Ocean Territory Flag", "🇮🇴", [], ["io", "nation", "country", "banner"]], ["flag-iq", "Iraq Flag", "🇮🇶", [], ["iq", "nation", "country", "banner"]], ["flag-ir", "Iran Flag", "🇮🇷", [], ["ir", "islamic", "republic", "nation", "country", "banner"]], ["flag-is", "Iceland Flag", "🇮🇸", [], ["is", "nation", "country", "banner"]], ["it", "Italy Flag", "🇮🇹", ["flag-it"], ["it", "nation", "country", "banner"]], ["flag-je", "Jersey Flag", "🇯🇪", [], ["je", "nation", "country", "banner"]], ["flag-jm", "Jamaica Flag", "🇯🇲", [], ["jm", "nation", "country", "banner"]], ["flag-jo", "Jordan Flag", "🇯🇴", [], ["jo", "nation", "country", "banner"]], ["jp", "Japan Flag", "🇯🇵", ["flag-jp"], ["jp", "japanese", "nation", "country", "banner", "ja"]], ["flag-ke", "Kenya Flag", "🇰🇪", [], ["ke", "nation", "country", "banner"]], ["flag-kg", "Kyrgyzstan Flag", "🇰🇬", [], ["kg", "nation", "country", "banner"]], ["flag-kh", "Cambodia Flag", "🇰🇭", [], ["kh", "nation", "country", "banner"]], ["flag-ki", "Kiribati Flag", "🇰🇮", [], ["ki", "nation", "country", "banner"]], ["flag-km", "Comoros Flag", "🇰🇲", [], ["km", "nation", "country", "banner"]], ["flag-kn", "St. Kitts & Nevis Flag", "🇰🇳", [], ["kn", "st", "saint", "nation", "country", "banner"]], ["flag-kp", "North Korea Flag", "🇰🇵", [], ["kp", "nation", "country", "banner"]], ["kr", "South Korea Flag", "🇰🇷", ["flag-kr"], ["kr", "nation", "country", "banner"]], ["flag-kw", "Kuwait Flag", "🇰🇼", [], ["kw", "nation", "country", "banner"]], ["flag-ky", "Cayman Islands Flag", "🇰🇾", [], ["ky", "nation", "country", "banner"]], ["flag-kz", "Kazakhstan Flag", "🇰🇿", [], ["kz", "nation", "country", "banner"]], ["flag-la", "Laos Flag", "🇱🇦", [], ["la", "lao", "democratic", "republic", "nation", "country", "banner"]], ["flag-lb", "Lebanon Flag", "🇱🇧", [], ["lb", "nation", "country", "banner"]], ["flag-lc", "St. Lucia Flag", "🇱🇨", [], ["lc", "st", "saint", "nation", "country", "banner"]], ["flag-li", "Liechtenstein Flag", "🇱🇮", [], ["li", "nation", "country", "banner"]], ["flag-lk", "Sri Lanka Flag", "🇱🇰", [], ["lk", "nation", "country", "banner"]], ["flag-lr", "Liberia Flag", "🇱🇷", [], ["lr", "nation", "country", "banner"]], ["flag-ls", "Lesotho Flag", "🇱🇸", [], ["ls", "nation", "country", "banner"]], ["flag-lt", "Lithuania Flag", "🇱🇹", [], ["lt", "nation", "country", "banner"]], ["flag-lu", "Luxembourg Flag", "🇱🇺", [], ["lu", "nation", "country", "banner"]], ["flag-lv", "Latvia Flag", "🇱🇻", [], ["lv", "nation", "country", "banner"]], ["flag-ly", "Libya Flag", "🇱🇾", [], ["ly", "nation", "country", "banner"]], ["flag-ma", "Morocco Flag", "🇲🇦", [], ["ma", "nation", "country", "banner"]], ["flag-mc", "Monaco Flag", "🇲🇨", [], ["mc", "nation", "country", "banner"]], ["flag-md", "Moldova Flag", "🇲🇩", [], ["md", "republic", "nation", "country", "banner"]], ["flag-me", "Montenegro Flag", "🇲🇪", [], ["me", "nation", "country", "banner"]], ["flag-mf", "St. Martin Flag", "🇲🇫", [], ["mf", "st"]], ["flag-mg", "Madagascar Flag", "🇲🇬", [], ["mg", "nation", "country", "banner"]], ["flag-mh", "Marshall Islands Flag", "🇲🇭", [], ["mh", "nation", "country", "banner"]], ["flag-mk", "North Macedonia Flag", "🇲🇰", [], ["mk", "nation", "country", "banner"]], ["flag-ml", "Mali Flag", "🇲🇱", [], ["ml", "nation", "country", "banner"]], ["flag-mm", "Myanmar (burma) Flag", "🇲🇲", [], ["mm", "nation", "country", "banner"]], ["flag-mn", "Mongolia Flag", "🇲🇳", [], ["mn", "nation", "country", "banner"]], ["flag-mo", "Macao Sar China Flag", "🇲🇴", [], ["mo", "nation", "country", "banner"]], ["flag-mp", "Northern Mariana Islands Flag", "🇲🇵", [], ["mp", "nation", "country", "banner"]], ["flag-mq", "Martinique Flag", "🇲🇶", [], ["mq", "nation", "country", "banner"]], ["flag-mr", "Mauritania Flag", "🇲🇷", [], ["mr", "nation", "country", "banner"]], ["flag-ms", "Montserrat Flag", "🇲🇸", [], ["ms", "nation", "country", "banner"]], ["flag-mt", "Malta Flag", "🇲🇹", [], ["mt", "nation", "country", "banner"]], ["flag-mu", "Mauritius Flag", "🇲🇺", [], ["mu", "nation", "country", "banner"]], ["flag-mv", "Maldives Flag", "🇲🇻", [], ["mv", "nation", "country", "banner"]], ["flag-mw", "Malawi Flag", "🇲🇼", [], ["mw", "nation", "country", "banner"]], ["flag-mx", "Mexico Flag", "🇲🇽", [], ["mx", "nation", "country", "banner"]], ["flag-my", "Malaysia Flag", "🇲🇾", [], ["my", "nation", "country", "banner"]], ["flag-mz", "Mozambique Flag", "🇲🇿", [], ["mz", "nation", "country", "banner"]], ["flag-na", "Namibia Flag", "🇳🇦", [], ["na", "nation", "country", "banner"]], ["flag-nc", "New Caledonia Flag", "🇳🇨", [], ["nc", "nation", "country", "banner"]], ["flag-ne", "Niger Flag", "🇳🇪", [], ["ne", "nation", "country", "banner"]], ["flag-nf", "Norfolk Island Flag", "🇳🇫", [], ["nf", "nation", "country", "banner"]], ["flag-ng", "Nigeria Flag", "🇳🇬", [], ["ng", "nation", "country", "banner"]], ["flag-ni", "Nicaragua Flag", "🇳🇮", [], ["ni", "nation", "country", "banner"]], ["flag-nl", "Netherlands Flag", "🇳🇱", [], ["nl", "nation", "country", "banner"]], ["flag-no", "Norway Flag", "🇳🇴", [], ["no", "nation", "country", "banner"]], ["flag-np", "Nepal Flag", "🇳🇵", [], ["np", "nation", "country", "banner"]], ["flag-nr", "Nauru Flag", "🇳🇷", [], ["nr", "nation", "country", "banner"]], ["flag-nu", "Niue Flag", "🇳🇺", [], ["nu", "nation", "country", "banner"]], ["flag-nz", "New Zealand Flag", "🇳🇿", [], ["nz", "nation", "country", "banner"]], ["flag-om", "Oman Flag", "🇴🇲", [], ["om", "symbol", "nation", "country", "banner"]], ["flag-pa", "Panama Flag", "🇵🇦", [], ["pa", "nation", "country", "banner"]], ["flag-pe", "Peru Flag", "🇵🇪", [], ["pe", "nation", "country", "banner"]], ["flag-pf", "French Polynesia Flag", "🇵🇫", [], ["pf", "nation", "country", "banner"]], ["flag-pg", "Papua New Guinea Flag", "🇵🇬", [], ["pg", "nation", "country", "banner"]], ["flag-ph", "Philippines Flag", "🇵🇭", [], ["ph", "nation", "country", "banner"]], ["flag-pk", "Pakistan Flag", "🇵🇰", [], ["pk", "nation", "country", "banner"]], ["flag-pl", "Poland Flag", "🇵🇱", [], ["pl", "nation", "country", "banner"]], ["flag-pm", "St. Pierre & Miquelon Flag", "🇵🇲", [], ["pm", "st", "saint", "nation", "country", "banner"]], ["flag-pn", "Pitcairn Islands Flag", "🇵🇳", [], ["pn", "nation", "country", "banner"]], ["flag-pr", "Puerto Rico Flag", "🇵🇷", [], ["pr", "nation", "country", "banner"]], ["flag-ps", "Palestinian Territories Flag", "🇵🇸", [], ["ps", "palestine", "nation", "country", "banner"]], ["flag-pt", "Portugal Flag", "🇵🇹", [], ["pt", "nation", "country", "banner"]], ["flag-pw", "Palau Flag", "🇵🇼", [], ["pw", "nation", "country", "banner"]], ["flag-py", "Paraguay Flag", "🇵🇾", [], ["py", "nation", "country", "banner"]], ["flag-qa", "Qatar Flag", "🇶🇦", [], ["qa", "nation", "country", "banner"]], ["flag-re", "Réunion Flag", "🇷🇪", [], ["re", "reunion", "nation", "country", "banner"]], ["flag-ro", "Romania Flag", "🇷🇴", [], ["ro", "nation", "country", "banner"]], ["flag-rs", "Serbia Flag", "🇷🇸", [], ["rs", "nation", "country", "banner"]], ["ru", "Russia Flag", "🇷🇺", ["flag-ru"], ["ru", "russian", "federation", "nation", "country", "banner"]], ["flag-rw", "Rwanda Flag", "🇷🇼", [], ["rw", "nation", "country", "banner"]], ["flag-sa", "Saudi Arabia Flag", "🇸🇦", [], ["sa", "nation", "country", "banner"]], ["flag-sb", "Solomon Islands Flag", "🇸🇧", [], ["sb", "nation", "country", "banner"]], ["flag-sc", "Seychelles Flag", "🇸🇨", [], ["sc", "nation", "country", "banner"]], ["flag-sd", "Sudan Flag", "🇸🇩", [], ["sd", "nation", "country", "banner"]], ["flag-se", "Sweden Flag", "🇸🇪", [], ["se", "nation", "country", "banner"]], ["flag-sg", "Singapore Flag", "🇸🇬", [], ["sg", "nation", "country", "banner"]], ["flag-sh", "St. Helena Flag", "🇸🇭", [], ["sh", "st", "saint", "ascension", "tristan", "cunha", "nation", "country", "banner"]], ["flag-si", "Slovenia Flag", "🇸🇮", [], ["si", "nation", "country", "banner"]], ["flag-sj", "Svalbard & Jan Mayen Flag", "🇸🇯", [], ["sj"]], ["flag-sk", "Slovakia Flag", "🇸🇰", [], ["sk", "nation", "country", "banner"]], ["flag-sl", "Sierra Leone Flag", "🇸🇱", [], ["sl", "nation", "country", "banner"]], ["flag-sm", "San Marino Flag", "🇸🇲", [], ["sm", "nation", "country", "banner"]], ["flag-sn", "Senegal Flag", "🇸🇳", [], ["sn", "nation", "country", "banner"]], ["flag-so", "Somalia Flag", "🇸🇴", [], ["so", "nation", "country", "banner"]], ["flag-sr", "Suriname Flag", "🇸🇷", [], ["sr", "nation", "country", "banner"]], ["flag-ss", "South Sudan Flag", "🇸🇸", [], ["ss", "sd", "nation", "country", "banner"]], ["flag-st", "São Tomé & Príncipe Flag", "🇸🇹", [], ["st", "sao", "tome", "principe", "nation", "country", "banner"]], ["flag-sv", "El Salvador Flag", "🇸🇻", [], ["sv", "nation", "country", "banner"]], ["flag-sx", "Sint Maarten Flag", "🇸🇽", [], ["sx", "dutch", "nation", "country", "banner"]], ["flag-sy", "Syria Flag", "🇸🇾", [], ["sy", "syrian", "arab", "republic", "nation", "country", "banner"]], ["flag-sz", "Eswatini Flag", "🇸🇿", [], ["sz", "nation", "country", "banner"]], ["flag-ta", "Tristan Da Cunha Flag", "🇹🇦", [], ["ta"]], ["flag-tc", "Turks & Caicos Islands Flag", "🇹🇨", [], ["tc", "nation", "country", "banner"]], ["flag-td", "Chad Flag", "🇹🇩", [], ["td", "nation", "country", "banner"]], ["flag-tf", "French Southern Territories Flag", "🇹🇫", [], ["tf", "nation", "country", "banner"]], ["flag-tg", "Togo Flag", "🇹🇬", [], ["tg", "nation", "country", "banner"]], ["flag-th", "Thailand Flag", "🇹🇭", [], ["th", "nation", "country", "banner"]], ["flag-tj", "Tajikistan Flag", "🇹🇯", [], ["tj", "nation", "country", "banner"]], ["flag-tk", "Tokelau Flag", "🇹🇰", [], ["tk", "nation", "country", "banner"]], ["flag-tl", "Timor-Leste Flag", "🇹🇱", [], ["tl", "timor", "leste", "nation", "country", "banner"]], ["flag-tm", "Turkmenistan Flag", "🇹🇲", [], ["tm", "nation", "country", "banner"]], ["flag-tn", "Tunisia Flag", "🇹🇳", [], ["tn", "nation", "country", "banner"]], ["flag-to", "Tonga Flag", "🇹🇴", [], ["to", "nation", "country", "banner"]], ["flag-tr", "Turkey Flag", "🇹🇷", [], ["tr", "nation", "country", "banner"]], ["flag-tt", "Trinidad & Tobago Flag", "🇹🇹", [], ["tt", "nation", "country", "banner"]], ["flag-tv", "Tuvalu Flag", "🇹🇻", [], ["tv", "nation", "country", "banner"]], ["flag-tw", "Taiwan Flag", "🇹🇼", [], ["tw", "nation", "country", "banner"]], ["flag-tz", "Tanzania Flag", "🇹🇿", [], ["tz", "united", "republic", "nation", "country", "banner"]], ["flag-ua", "Ukraine Flag", "🇺🇦", [], ["ua", "nation", "country", "banner"]], ["flag-ug", "Uganda Flag", "🇺🇬", [], ["ug", "nation", "country", "banner"]], ["flag-um", "U.s. Outlying Islands Flag", "🇺🇲", [], ["um", "u", "s"]], ["flag-un", "United Nations Flag", "🇺🇳", [], ["un", "banner"]], ["us", "United States Flag", "🇺🇸", ["flag-us"], ["us", "america", "nation", "country", "banner"]], ["flag-uy", "Uruguay Flag", "🇺🇾", [], ["uy", "nation", "country", "banner"]], ["flag-uz", "Uzbekistan Flag", "🇺🇿", [], ["uz", "nation", "country", "banner"]], ["flag-va", "Vatican City Flag", "🇻🇦", [], ["va", "nation", "country", "banner"]], ["flag-vc", "St. Vincent & Grenadines Flag", "🇻🇨", [], ["vc", "st", "saint", "nation", "country", "banner"]], ["flag-ve", "Venezuela Flag", "🇻🇪", [], ["ve", "bolivarian", "republic", "nation", "country", "banner"]], ["flag-vg", "British Virgin Islands Flag", "🇻🇬", [], ["vg", "bvi", "nation", "country", "banner"]], ["flag-vi", "U.s. Virgin Islands Flag", "🇻🇮", [], ["vi", "u", "s", "us", "nation", "country", "banner"]], ["flag-vn", "Vietnam Flag", "🇻🇳", [], ["vn", "viet", "nam", "nation", "country", "banner"]], ["flag-vu", "Vanuatu Flag", "🇻🇺", [], ["vu", "nation", "country", "banner"]], ["flag-wf", "Wallis & Futuna Flag", "🇼🇫", [], ["wf", "nation", "country", "banner"]], ["flag-ws", "Samoa Flag", "🇼🇸", [], ["ws", "nation", "country", "banner"]], ["flag-xk", "Kosovo Flag", "🇽🇰", [], ["xk", "nation", "country", "banner"]], ["flag-ye", "Yemen Flag", "🇾🇪", [], ["ye", "nation", "country", "banner"]], ["flag-yt", "Mayotte Flag", "🇾🇹", [], ["yt", "nation", "country", "banner"]], ["flag-za", "South Africa Flag", "🇿🇦", [], ["za", "nation", "country", "banner"]], ["flag-zm", "Zambia Flag", "🇿🇲", [], ["zm", "nation", "country", "banner"]], ["flag-zw", "Zimbabwe Flag", "🇿🇼", [], ["zw", "nation", "country", "banner"]], ["flag-england", "England Flag", "🏴󠁧󠁢󠁥󠁮󠁧󠁿", [], ["english"]], ["flag-scotland", "Scotland Flag", "🏴󠁧󠁢󠁳󠁣󠁴󠁿", [], ["scottish"]], ["flag-wales", "Wales Flag", "🏴󠁧󠁢󠁷󠁬󠁳󠁿", [], ["welsh"]]];
function Zn(e) {
  return typeof e == "string" ? e.toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim() : "";
}
const bs = Object.freeze(Dp.map(([e, t, n, a, o]) => Object.freeze({ id: e, name: t, emoji: n, aliases: Object.freeze(a), keywords: Object.freeze(o) }))), Pa = /* @__PURE__ */ new Map();
for (const e of bs)
  for (const t of [e.id, ...e.aliases])
    Pa.set(t.toLowerCase(), e), Pa.set(t.toLowerCase().replaceAll("-", "_"), e);
const Bp = ["smile", "joy", "heart", "+1", "tada", "rocket", "sparkles", "wave", "fire", "thinking_face", "eyes", "white_check_mark"], Sp = Bp.map((e) => Pa.get(e)).filter(Boolean), Mp = bs.map((e, t) => ({ entry: e, index: t, codes: [e.id, ...e.aliases].map(Zn), name: Zn(e.name), keywords: e.keywords.map(Zn) }));
function ys(e) {
  return typeof e != "string" ? null : Pa.get(e.toLowerCase()) || null;
}
function Gr(e = "", t = 8) {
  const n = Number.isInteger(t) ? Math.max(0, Math.min(50, t)) : 8;
  if (!n || typeof e != "string" || e.length > 100) return [];
  const a = Zn(e);
  if (!a) return Sp.slice(0, n);
  const o = a.split(" "), r = [];
  for (const i of Mp) {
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
function Ha(e) {
  var c;
  const t = e.selection;
  if (!(t instanceof ge) || !t.empty) return null;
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
function ws(e, t) {
  return ({ editor: n, state: a, tr: o, dispatch: r }) => {
    if (!n.isEditable || !e) return !1;
    const i = ys(t), s = Ha(a);
    if (!i || !s || ["from", "to", "query", "complete"].some((l) => s[l] !== e[l])) return !1;
    if (r) {
      const l = a.storedMarks || a.selection.$from.marks();
      o.replaceWith(s.from, s.to, a.schema.text(i.emoji, l));
      const c = s.from + i.emoji.length;
      o.setSelection(ge.create(o.doc, c)).ensureMarks(l), r(ze(o).scrollIntoView());
    }
    return !0;
  };
}
function Tp(e, t, n, a) {
  if (a !== ":" || !e.isEditable || e.view.composing) return !1;
  const o = e.state;
  if (!(o.selection instanceof ge) || !o.selection.empty || o.selection.from !== t || o.selection.to !== n) return !1;
  const r = o.tr.insertText(a, t, n), i = Ha({ doc: r.doc, selection: r.selection, storedMarks: r.storedMarks }), s = i != null && i.complete ? ys(i.query) : null;
  return s ? (e.view.dispatch(r), e.commands.command(ws(i, s.id)), !0) : !1;
}
var Lp = U('<p role="status">More than 5,000 matches. Use a longer search before replacing.</p>'), Rp = U('<section class="search-panel" aria-label="Find and replace"><div class="search-panel-heading"><strong>Find in page content</strong><button type="button" aria-label="Close find and replace">×</button></div> <div class="search-fields"><label>Find<input type="search" maxlength="200" placeholder="Search this page"/></label> <div class="search-navigation"><span role="status"> </span><button type="button" aria-label="Previous match">↑</button><button type="button" aria-label="Next match">↓</button></div> <label>Replace with<input maxlength="1000" placeholder="Replacement text"/></label> <div class="search-replace-actions"><button type="button">Replace</button><button type="button">Replace all</button></div></div> <div class="search-options"><label><input type="checkbox"/> Match case</label><label><input type="checkbox"/> Whole words</label><small>Enter: next · Shift+Enter: previous · Esc: close</small></div> <!></section>');
function Pp(e, t) {
  dt(t, !0);
  let n = G(""), a = G(""), o = G(!1), r = G(!1), i = G({ matches: [], index: 0, limited: !1 }), s;
  function l() {
    t.editor.commands.command(eo({ query: u(n), caseSensitive: u(o), wholeWord: u(r), index: 0 }, !0));
  }
  function c(ne) {
    t.editor.commands.command(eo({ index: u(i).index + ne }, !0));
  }
  function d(ne) {
    t.locked || t.editor.commands.command(Rh(u(a), ne));
  }
  tn(() => {
    const ne = t.editor.state.selection, Ee = t.editor.state.doc.textBetween(ne.from, ne.to, " ");
    Ee.length <= 200 && w(n, Ee, !0);
    const We = () => {
      w(i, Wt.getState(t.editor.state));
    };
    return t.editor.on("transaction", We), l(), s.focus(), () => {
      t.editor.off("transaction", We), t.editor.isDestroyed || t.editor.commands.command(eo({ query: "" }));
    };
  });
  var h = Rp(), p = L(h), f = k(L(p)), m = k(p, 2), F = L(m), g = k(L(F));
  et(g, (ne) => s = ne, () => s);
  var y = k(F, 2), b = L(y), x = Y(b, !0), v = k(b), S = k(v), J = k(y, 2), K = k(L(J)), A = k(J, 2), E = L(A), R = k(E), _ = k(m, 2), ee = L(_), W = L(ee), ie = k(ee), ue = L(ie), we = k(_, 2);
  {
    var pe = (ne) => {
      var Ee = Lp();
      N(ne, Ee);
    };
    be(we, (ne) => {
      u(i).limited && ne(pe);
    });
  }
  Z(() => {
    X(x, u(i).matches.length ? u(i).index + 1 + " of " + u(i).matches.length : u(n) ? "No matches" : "Start typing"), v.disabled = !u(i).matches.length, S.disabled = !u(i).matches.length, K.disabled = t.locked, E.disabled = t.locked || !u(i).matches.length || u(i).limited, R.disabled = t.locked || !u(i).matches.length || u(i).limited;
  }), B("click", f, function(...ne) {
    var Ee;
    (Ee = t.onclose) == null || Ee.apply(this, ne);
  }), B("input", g, (ne) => {
    w(n, ne.currentTarget.value, !0), l();
  }), B("keydown", g, (ne) => {
    ne.key === "Enter" && (ne.preventDefault(), c(ne.shiftKey ? -1 : 1)), ne.key === "Escape" && t.onclose();
  }), ln(g, () => u(n), (ne) => w(n, ne)), B("click", v, () => c(-1)), B("click", S, () => c(1)), ln(K, () => u(a), (ne) => w(a, ne)), B("click", E, () => d(!1)), B("click", R, () => d(!0)), B("change", W, (ne) => {
    w(o, ne.currentTarget.checked, !0), l();
  }), ao(W, () => u(o), (ne) => w(o, ne)), B("change", ue, (ne) => {
    w(r, ne.currentTarget.checked, !0), l();
  }), ao(ue, () => u(r), (ne) => w(r, ne)), N(e, h), ht();
}
yt(["click", "input", "keydown", "change"]);
var Hp = U('<div class="selection-tools" role="toolbar" aria-label="Selected text formatting"><!></div>'), Ip = U('<p class="error" role="alert"> </p>'), Np = U('<div class="link-popover" role="dialog" aria-label="Edit link" tabindex="-1"><form><label>Link address</label><input type="text" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://example.com"/><!><div><button class="button button-small" type="submit">Apply link</button><button type="button" class="button button-secondary button-small">Remove</button><button class="text-link" type="button">Cancel</button></div></form></div>'), zp = U('<div class="rich-text-editor"><section class="writing-sheet" aria-label="Document editor"><div class="editor-toolbars"><!> <!></div> <div class="writing-surface"><!> <div class="tiptap-host"><div></div><!></div></div> <!></section> <!> <!> <!> <!></div>');
function km(e, t) {
  const n = Tn();
  dt(t, !0);
  let a = fe(t, "editable", 7, !0), o = fe(t, "ariaLabel", 3, "Rich text content"), r = fe(t, "resolveGallery", 3, null), i = fe(t, "customBlocks", 19, () => []), s = fe(t, "onChange", 3, () => {
  }), l = fe(t, "onReady", 3, () => {
  }), c = fe(t, "onRequestImage", 3, null), d = fe(t, "onRequestMedia", 3, null), h = fe(t, "onRequestPatterns", 3, null), p = fe(t, "onSavePattern", 3, null);
  const f = vt(() => t.initialDocument), m = vt(() => i()), F = n + "-emoji", g = n + "-link", y = le(() => !a());
  let b = G(null), x = G(0), v = G(null), S = G(0), J = !1, K = G(null), A = G(0), E = null;
  const R = le(() => u(K) ? Gr(u(K).query) : []);
  let _ = G(null), ee = G(!1), W = null, ie = G(null), ue = G(""), we = G(""), pe = G(!1), ne, Ee;
  bn(() => {
    const T = u(b), te = a();
    T && vt(() => {
      T.setEditable(te, !1), er(x), te || (w(v, null), w(K, null), w(_, null), w(ee, !1));
    });
  }), bn(() => {
    u(ee) && u(ie) && u(ie).focus();
  }), bn(() => {
    var te;
    const T = (te = u(b)) == null ? void 0 : te.view.dom;
    T && (T.setAttribute("aria-autocomplete", "list"), u(K) && !u(y) ? (T.setAttribute("aria-controls", F + "-list"), u(R)[u(A)] ? T.setAttribute("aria-activedescendant", F + "-option-" + u(A)) : T.removeAttribute("aria-activedescendant")) : (T.removeAttribute("aria-controls"), T.removeAttribute("aria-activedescendant")));
  });
  function We(T) {
    a(!!T);
  }
  function nt() {
    s()(Oh(u(b)), qh(u(b)));
  }
  function ot(T, te = "") {
    return hs(T, te, u(b)).filter((Q) => (c() || d() || !["image", "imageDetails"].includes(Q.external)) && (d() || !["file", "fileDetails", "video", "videoDetails", "gallery", "galleryDetails"].includes(Q.external)) && (h() || Q.external !== "patterns"));
  }
  function Qe() {
    var he, He, Ge;
    if (!u(b)) return;
    const { from: T, to: te, empty: Q, $from: se } = u(b).state.selection;
    if (!Q && u(b).state.selection instanceof ge && u(b).isFocused) {
      const Me = u(b).view.coordsAtPos(T), rt = u(b).view.coordsAtPos(te);
      w(_, { x: Math.max(16, Math.min(window.innerWidth - 340, (Me.left + rt.left) / 2 - 165)), y: Math.max(10, Me.top - 52) });
    } else w(_, null);
    if ((he = u(v)) != null && he.manual) {
      w(K, null);
      return;
    }
    const M = u(b).isFocused && u(b).isEditable && !u(y) && !u(b).view.composing ? Ha(u(b).state) : null;
    if (!M)
      w(K, null), E = null;
    else if (E !== M.from) {
      const Me = u(b).view.coordsAtPos(T), rt = ((He = u(K)) == null ? void 0 : He.from) === M.from && ((Ge = u(K)) == null ? void 0 : Ge.query) === M.query;
      w(A, rt ? Math.min(u(A), Math.max(0, Gr(M.query).length - 1)) : 0, !0), w(K, { ...M, x: Math.max(8, Math.min(window.innerWidth - 348, Me.left)), y: Math.max(8, Math.min(window.innerHeight - 380, Me.bottom + 8)) }), w(_, null), w(v, null);
      return;
    } else w(K, null);
    const j = se.parent.isTextblock ? se.parent.textBetween(0, se.parentOffset, `
`) : "", ae = /(?:^|\s)\/([^/\n]*)$/u.exec(j);
    if (ae && !J && Q && !u(b).isActive("codeBlock")) {
      const Me = u(b).view.coordsAtPos(T), rt = { from: T - ae[1].length - 1, to: T };
      w(v, { query: ae[1], ...rt, context: Ot(u(b).state, rt), surface: "slash", manual: !1, x: Math.max(8, Math.min(window.innerWidth - 368, Me.left)), y: Math.max(8, Math.min(window.innerHeight - 430, Me.bottom + 8)) }), w(S, Math.min(u(S), Math.max(0, ot("slash", ae[1]).length - 1)), !0);
    } else
      w(v, null), ae || (J = !1);
  }
  function De(T = !0) {
    T && u(K) && (E = u(K).from), w(K, null), w(A, 0);
  }
  function Ze(T) {
    if (!u(b) || u(y) || !u(K)) return;
    const te = u(K);
    De(!1), u(b).commands.command(ws(te, T)) && u(b).commands.focus();
  }
  function mt(T = !0) {
    var te;
    w(v, null), J = !0, T && ((te = u(b)) == null || te.commands.focus());
  }
  function ft(T = null, te = "slash") {
    var M, j;
    if (!u(b) || u(y)) return;
    De();
    const Q = ((M = T == null ? void 0 : T.currentTarget) == null ? void 0 : M.getBoundingClientRect()) || u(b).view.coordsAtPos(u(b).state.selection.from), se = ((j = u(v)) == null ? void 0 : j.context) || Ot(u(b).state);
    w(v, { query: "", manual: !0, surface: te, context: se, x: Math.max(8, Math.min(window.innerWidth - 368, Q.left)), y: Math.max(8, Math.min(window.innerHeight - 430, Q.bottom + 8)) }), w(S, 0), w(_, null);
  }
  function _t(T, te = null) {
    var M, j;
    if (!u(b) || u(y)) return;
    De();
    const Q = Ue(T, u(b)), se = te || ((M = u(v)) == null ? void 0 : M.context) || Ot(u(b).state);
    if (!(!ut(u(b), T, se) || ["image", "imageDetails"].includes(Q.external) && !c() && !d() || ["file", "fileDetails", "video", "videoDetails", "gallery", "galleryDetails"].includes(Q.external) && !d()))
      if (w(v, null), w(S, 0), J = !0, w(_, null), Q.external === "link") {
        W = se;
        const he = se.bookmark.resolve(u(b).state.doc).$from.marks().find((He) => He.type.name === "link");
        w(ue, (he == null ? void 0 : he.attrs.href) || "", !0), w(we, ""), w(ee, !0);
      } else if (["image", "imageDetails", "file", "fileDetails", "video", "videoDetails", "gallery", "galleryDetails"].includes(Q.external)) {
        const ae = Q.external.replace("Details", ""), he = se.bookmark.resolve(u(b).state.doc);
        I(ae, { editor: u(b), index: Q.external.endsWith("Details") ? he.$from.index(0) : null, ...Q.external.endsWith("Details") ? { position: tl({ ...u(b).state, selection: he }, ae) } : {}, range: Q.external.endsWith("Details") ? null : se.range || { from: he.to, to: he.to } });
      } else Q.external === "patterns" ? (j = h()) == null || j({ editor: u(b), context: se }) : Q.external === "find" ? w(pe, !u(pe)) : Rt(u(b), T, se);
  }
  function I(T, te) {
    const Q = T === "image" && c() ? c() : d();
    Q == null || Q({ ...te, kind: T });
  }
  function V(T) {
    ft(T);
  }
  function me(T) {
    if (T.preventDefault(), !_o(u(ue))) {
      w(we, "Use https://, http://, mailto:, /path, or #section.");
      return;
    }
    Rt(u(b), "link", W, { href: u(ue) }) && (w(ee, !1), W = null);
  }
  tn(() => {
    w(b, zh({ mediaDetailsKinds: [...c() || d() ? ["image"] : [], ...d() ? ["file", "video", "gallery"] : []], element: ne, document: f, editable: a(), isImageSource: t.isImageSource, isFileSource: t.isFileSource, resolveGallery: r(), customBlocks: m, editorProps: { attributes: { class: "tiptap writing-document", role: "textbox", "aria-label": o(), "aria-multiline": "true", spellcheck: "true" }, handleScrollToSelection: (M) => {
      if (!u(pe)) return !1;
      const j = M.coordsAtPos(M.state.selection.from), ae = Ee.querySelector(".editor-toolbars").getBoundingClientRect(), he = Math.max(16, ae.bottom + 16);
      return j.top < he ? window.scrollBy(0, j.top - he) : j.bottom > window.innerHeight - 30 && window.scrollBy(0, j.bottom - window.innerHeight + 30), !0;
    }, handlePaste: (M, j) => {
      var He, Ge;
      const ae = M.state.selection;
      if (!d() || u(y) || !ae.empty || !["doc", "section", "column"].includes((He = ae.$from.node(ae.$from.depth - 1)) == null ? void 0 : He.type.name) || ae.$from.parent.type.name !== "paragraph" || ae.$from.parent.content.size !== 0) return !1;
      const he = el(((Ge = j.clipboardData) == null ? void 0 : Ge.getData("text/plain")) || "");
      return he ? (I("video", { editor: u(b), index: null, range: { from: ae.from, to: ae.to }, sourceUrl: he.sourceUrl }), !0) : !1;
    }, handleDoubleClickOn: (M, j, ae, he, He, Ge) => {
      if (!Ge || u(y) || !["image", "file", "video", "gallery"].includes(ae.type.name)) return !1;
      const Me = ae.type.name;
      return (Me === "image" ? !c() && !d() : !d()) ? !1 : (I(Me, { editor: u(b), index: M.state.doc.resolve(he).index(0), position: he, range: null }), !0);
    }, handleTextInput: (M, j, ae, he) => {
      var Ge;
      if (!u(b) || u(y) || M.composing || (Ge = u(v)) != null && Ge.manual) return !1;
      const He = Ha(u(b).state);
      return He && E === He.from ? !1 : Tp(u(b), j, ae, he);
    }, handleKeyDown: (M, j) => {
      if (j.isComposing || j.keyCode === 229) return !1;
      if (u(K) && !u(y)) {
        if (j.key === "Escape")
          return De(), !0;
        if (!j.shiftKey && !j.ctrlKey && !j.metaKey && !j.altKey && (j.key === "ArrowDown" || j.key === "ArrowUp"))
          return u(R).length ? (w(A, (u(A) + (j.key === "ArrowDown" ? 1 : -1) + u(R).length) % u(R).length), !0) : !1;
        if (!j.shiftKey && !j.ctrlKey && !j.metaKey && !j.altKey && (j.key === "Enter" || j.key === "Tab") && u(R)[u(A)])
          return Ze(u(R)[u(A)].id), !0;
      }
      if (!u(v)) return !1;
      const ae = ot(u(v).surface || "slash", u(v).query);
      if (j.key === "Escape")
        return mt(!1), !0;
      if (j.key === "ArrowDown" || j.key === "ArrowUp") {
        const he = j.key === "ArrowDown" ? 1 : -1;
        for (let He = 0; He < ae.length && (w(S, (u(S) + he + ae.length) % ae.length), !ut(u(b), ae[u(S)].id, u(v).context)); He++)
          ;
        return !0;
      }
      return j.key === "Enter" && ae.length ? (_t(ae[u(S)].id), !0) : !1;
    } }, onUpdate: () => {
      nt(), Qe();
    }, onSelectionUpdate: Qe, onFocus: Qe, onTransaction: ({ transaction: M }) => {
      var j;
      er(x), (j = u(v)) != null && j.context && w(v, { ...u(v), context: Nr(u(v).context, M) }), W && (W = Nr(W, M));
    }, onBlur: ({ event: M }) => {
      M.relatedTarget instanceof Element && M.relatedTarget.closest(".selection-tools") || w(_, null), De(!1);
    } }));
    const T = ({ kind: M, position: j }) => {
      u(y) || !Number.isInteger(j) || I(M, { editor: u(b), index: u(b).state.doc.resolve(j).index(0), position: j, range: null });
    };
    u(b).on("mediaDetailsRequested", T), nt(), l()(u(b));
    const te = (M) => {
      var j;
      M.target instanceof Element && M.target.closest(".action-picker, .emoji-picker") || (u(b).isFocused ? Qe() : (w(_, null), w(K, null), (j = u(v)) != null && j.manual || w(v, null)));
    };
    window.addEventListener("scroll", te, !0), window.addEventListener("resize", te);
    const Q = (M) => {
      var j;
      u(K) && M.target instanceof Element && !M.target.closest(".emoji-picker") && !u(b).view.dom.contains(M.target) && De(), (j = u(v)) != null && j.manual && M.target instanceof Element && !M.target.closest(".action-picker, .selection-tools, .writing-toolbar, .block-gutter") && mt(!1);
    };
    window.addEventListener("pointerdown", Q);
    const se = (M) => {
      if (!(M.isComposing || M.keyCode === 229) && ((M.ctrlKey || M.metaKey) && M.key === "/" && M.target instanceof Element && Ee.contains(M.target) && (M.preventDefault(), ft()), (M.ctrlKey || M.metaKey) && M.key.toLowerCase() === "f" && M.target instanceof Element && Ee.contains(M.target) && (M.preventDefault(), w(pe, !0)), M.key === "Escape")) {
        const j = u(pe) || u(ee);
        w(pe, !1), De(), w(ee, !1), W = null, w(v, null), j && (M.preventDefault(), u(b).commands.focus());
      }
    };
    return Ee.addEventListener("keydown", se), () => {
      window.removeEventListener("scroll", te, !0), window.removeEventListener("resize", te), Ee.removeEventListener("keydown", se), window.removeEventListener("pointerdown", Q), u(b).off("mediaDetailsRequested", T), u(b).destroy();
    };
  });
  var ve = { setEditable: We }, Oe = zp(), qe = L(Oe), Re = L(qe), Ce = L(Re);
  {
    let T = le(() => !!(c() || d()));
    gp(Ce, { get editor() {
      return u(b);
    }, get transaction() {
      return u(x);
    }, get locked() {
      return u(y);
    }, get findOpen() {
      return u(pe);
    }, get imageEnabled() {
      return u(T);
    }, onaction: (te) => _t(te, Ot(u(b).state)), oninsert: V, ontools: (te) => ft(te, "toolbar"), onsymbols: (te) => ft(te, "symbols"), children: (te, Q) => {
      var se = Do(), M = $e(se);
      Kn(M, () => t.toolbarActions ?? Yt), N(te, se);
    }, $$slots: { default: !0 } });
  }
  var P = k(Ce, 2);
  {
    var O = (T) => {
      Pp(T, { get editor() {
        return u(b);
      }, get locked() {
        return u(y);
      }, onclose: () => {
        w(pe, !1), u(b).commands.focus();
      } });
    };
    be(P, (T) => {
      u(pe) && u(b) && T(O);
    });
  }
  var H = k(Re, 2), de = L(H);
  Kn(de, () => t.header ?? Yt);
  var ce = k(de, 2), Fe = L(ce);
  et(Fe, (T) => ne = T, () => ne);
  var Pe = k(Fe);
  {
    var gt = (T) => {
      {
        let te = le(() => p() ? (M) => p()({ editor: u(b), document: { version: 1, type: "doc", content: [u(b).state.doc.child(M).toJSON()] } }) : null), Q = le(() => c() || d() ? (M) => I("image", { editor: u(b), index: M, range: null }) : null), se = le(() => d() ? (M, j) => I(M, { editor: u(b), index: j, range: null }) : null);
        tp(T, { get editor() {
          return u(b);
        }, get locked() {
          return u(y);
        }, onblocks: V, get onpattern() {
          return u(te);
        }, get onimage() {
          return u(Q);
        }, get onmedia() {
          return u(se);
        } });
      }
    };
    be(Pe, (T) => {
      u(b) && T(gt);
    });
  }
  var oe = k(H, 2);
  Kn(oe, () => t.footer ?? Yt);
  var D = k(qe, 2);
  {
    var z = (T) => {
      {
        let te = le(() => !!(c() || d())), Q = le(() => !!d()), se = le(() => !!h());
        _p(T, { get editor() {
          return u(b);
        }, get transaction() {
          return u(x);
        }, get locked() {
          return u(y);
        }, get picker() {
          return u(v);
        }, get index() {
          return u(S);
        }, get imageEnabled() {
          return u(te);
        }, get mediaEnabled() {
          return u(Q);
        }, get patternsEnabled() {
          return u(se);
        }, onquery: (M) => {
          w(v, { ...u(v), query: M }), w(S, 0);
        }, onindex: (M) => {
          w(S, M, !0);
        }, onchoose: (M) => _t(M), onclose: mt });
      }
    };
    be(D, (T) => {
      u(v) && u(b) && T(z);
    });
  }
  var q = k(D, 2);
  {
    var Be = (T) => {
      xp(T, { get id() {
        return F;
      }, get picker() {
        return u(K);
      }, get options() {
        return u(R);
      }, get index() {
        return u(A);
      }, onindex: (te) => {
        w(A, te, !0);
      }, onchoose: Ze, onclose: () => De() });
    };
    be(q, (T) => {
      u(K) && u(b) && !u(y) && T(Be);
    });
  }
  var ke = k(q, 2);
  {
    var Ke = (T) => {
      var te = Hp();
      let Q;
      var se = L(te);
      Fs(se, { get editor() {
        return u(b);
      }, get transaction() {
        return u(x);
      }, get locked() {
        return u(y);
      }, onaction: (M) => _t(M, Ot(u(b).state)) }), Z(() => Q = Ft(te, "", Q, { left: `${u(_).x ?? ""}px`, top: `${u(_).y ?? ""}px` })), N(T, te);
    };
    be(ke, (T) => {
      u(_) && u(b) && !u(y) && !u(v) && !u(K) && T(Ke);
    });
  }
  var Ae = k(ke, 2);
  {
    var Le = (T) => {
      var te = Np(), Q = L(te), se = L(Q), M = k(se);
      et(M, (Me) => w(ie, Me), () => u(ie));
      var j = k(M);
      {
        var ae = (Me) => {
          var rt = Ip(), at = Y(rt, !0);
          Z(() => X(at, u(we))), N(Me, rt);
        };
        be(j, (Me) => {
          u(we) && Me(ae);
        });
      }
      var he = k(j), He = k(L(he)), Ge = k(He);
      Z(() => {
        $(se, "for", g), $(M, "id", g);
      }), Ve("submit", Q, me), ln(M, () => u(ue), (Me) => w(ue, Me)), B("click", He, () => {
        Rt(u(b), "unlink", W), w(ee, !1), W = null;
      }), B("click", Ge, () => {
        w(ee, !1), W = null, u(b).commands.focus();
      }), N(T, te);
    };
    be(Ae, (T) => {
      u(ee) && T(Le);
    });
  }
  return et(Oe, (T) => Ee = T, () => Ee), N(e, Oe), ht(ve);
}
yt(["click"]);
function Op(e) {
  const { from: t, to: n, $from: a } = e.selection, o = [];
  return e.doc.forEach((r, i, s) => {
    (t === n ? s === a.index(0) : i < n && i + r.nodeSize > t) && o.push(r.toJSON());
  }), { version: 1, type: "doc", content: o };
}
function Wp(e, t, n = null, a = () => !0) {
  var o, r;
  if (!(e != null && e.isEditable) || (t == null ? void 0 : t.version) !== 1 || t.type !== "doc" || !Array.isArray(t.content) || !t.content.length) return !1;
  try {
    const i = t.content.map((h) => e.schema.nodeFromJSON(h)), s = e.state.tr;
    n && (s.setSelection(n.bookmark.resolve(s.doc)), ((o = n.range) == null ? void 0 : o.to) > ((r = n.range) == null ? void 0 : r.from) && s.delete(n.range.from, n.range.to));
    const l = i.some((h) => h.type.name === "section") ? ["doc"] : i.some((h) => h.type.name === "columns") ? ["doc", "section"] : ["doc", "section", "column"];
    if (!An(s, i, { containers: l, selectInside: !0 }) || !a({ ...s.doc.toJSON(), version: 1 })) return !1;
    ze(s);
    const c = e.state.doc;
    e.view.dispatch(s.scrollIntoView());
    const d = !e.state.doc.eq(c);
    return d && e.commands.focus(), d;
  } catch {
    return !1;
  }
}
function Ga(e, t = 25e4) {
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
function vm(e) {
  function t(n) {
    return n.type === "dynamicBlock" || (n.content || []).some(t);
  }
  return Ga(e, 25e3) && !t(e);
}
var qp = U('<li class="svelte-7w0q8n"> </li>'), jp = U('<p class="microcopy svelte-7w0q8n"> </p>'), Gp = U('<section class="pattern-preview svelte-7w0q8n"><h3 class="svelte-7w0q8n"> </h3> <ul class="svelte-7w0q8n"></ul> <!></section>'), Up = U('<p class="form-alert" role="alert"> </p>'), Kp = U('<form class="pattern-save-form"><p> </p> <label for="pattern-name">Pattern name</label><input id="pattern-name" maxlength="120" required="" placeholder="For example, Newsletter invitation"/> <div class="dialog-actions"><button class="button" type="submit"> </button> <button class="button button-secondary" type="button">Replace a saved pattern</button> <button class="button button-secondary" type="button">Cancel</button></div></form>'), Vp = U('<p role="status"><strong> </strong> is ready to insert using the updated blocks.</p> <button class="button" type="button">Done</button>', 1), Jp = U('<button class="button" type="button">Review latest version</button>'), Xp = U('<button class="button" type="submit"> </button>'), Yp = U('<button class="button button-secondary" type="button">Save as a new pattern</button>'), Qp = U(`<form class="pattern-save-form"><p>Replace <strong> </strong> with the selected blocks. Future insertions use the updated pattern.
                Copies already inserted into pages or posts keep their content.</p> <div class="pattern-comparison svelte-7w0q8n"><!> <!></div> <div class="dialog-actions"><!> <button class="button button-secondary" type="button">Choose another pattern</button> <!></div></form>`), Zp = U('<p role="status">Loading patterns…</p>'), $p = U('<button class="pattern-choice" type="button"><span class="pattern-glyph" aria-hidden="true">▣</span><span><strong> </strong><small> </small></span><span aria-hidden="true"> </span></button>'), em = U('<p class="empty-state"> </p>'), tm = U('<div class="pattern-library-tools"><label class="sr-only" for="pattern-search">Search patterns</label><input id="pattern-search" type="search" maxlength="100" placeholder="Find a pattern…"/> <button class="button button-secondary button-small" type="button"> </button></div> <p class="microcopy"> </p> <div class="pattern-results"><!></div> <div class="pattern-library-footer"><a target="_blank" rel="noopener noreferrer">Manage patterns ↗</a><div><button type="button">Previous</button><span> </span><button type="button">Next</button></div></div>', 1), nm = U('<dialog class="pattern-dialog"><div class="dialog-heading"><div><p class="eyebrow">Reusable blocks</p><h2 tabindex="-1"> </h2></div><button class="icon-button" type="button" aria-label="Close patterns">×</button></div> <!> <!></dialog>');
function _m(e, t) {
  dt(t, !0);
  const n = (P, O = Yt, H = Yt) => {
    var de = Gp(), ce = L(de), Fe = Y(ce, !0), Pe = k(ce, 2);
    Je(Pe, 21, () => H().slice(0, ot), ct, (D, z) => {
      var q = qp(), Be = Y(q, !0);
      Z((ke) => X(Be, ke), [() => Qe(u(z))]), N(D, q);
    });
    var gt = k(Pe, 2);
    {
      var oe = (D) => {
        var z = jp(), q = Y(z);
        Z(() => X(q, `And ${H().length - ot} more ${H().length - ot === 1 ? "block" : "blocks"}`)), N(D, z);
      };
      be(gt, (D) => {
        H().length > ot && D(oe);
      });
    }
    Z(() => X(Fe, O())), N(P, de);
  };
  let a = fe(t, "validateDocument", 3, Ga), o, r;
  const i = vt(() => t.request);
  let s = G(rn(i.mode || "insert")), l = G(""), c = G(""), d = G(0), h = G(0), p = G([]), f = G(!1), m = G(!1), F = G(!1), g = G(""), y = G(null), b = G(null), x = le(() => ({ insert: "Your pattern library", save: "Save a pattern", replace: u(y) ? "Review replacement" : "Choose a pattern to replace", done: "Pattern replaced" })[u(s)]);
  const v = vt(() => i.document || Op(t.editor.state)), S = 20;
  let J = 0, K, A = !1;
  const E = /* @__PURE__ */ new Set();
  function R() {
    A = !1, ++J, clearTimeout(K);
    for (const P of E) P.abort();
    E.clear();
  }
  function _() {
    u(F) || (R(), o.close());
  }
  function ee() {
    R(), t.onclose();
  }
  async function W(P, O = {}) {
    const H = new AbortController();
    E.add(H);
    const de = O.method === "PUT" ? setTimeout(() => H.abort(), 15e3) : void 0;
    try {
      const ce = await fetch(P, { credentials: "same-origin", ...O, signal: H.signal, headers: { Accept: "application/json", ...O.headers } }), Fe = await ce.json().catch(() => ({}));
      if (!ce.ok || ce.redirected)
        throw Object.assign(new Error(Fe.message || Fe.detail || "Could not load patterns. Check your session and try again."), { status: ce.status });
      return Fe;
    } finally {
      clearTimeout(de), E.delete(H);
    }
  }
  async function ie(P = 0) {
    if (!A) return;
    const O = ++J;
    w(d, P, !0), w(f, !0), w(g, "");
    try {
      const H = new URL(t.config.patternsUrl, window.location.origin);
      H.searchParams.set("search", u(c)), H.searchParams.set("offset", String(P)), H.searchParams.set("limit", String(S));
      const de = await W(H);
      if (!A || O !== J) return;
      w(p, de.items), w(h, de.total, !0);
    } catch (H) {
      A && O === J && w(g, H.message, !0);
    } finally {
      A && O === J && w(f, !1);
    }
  }
  function ue(P) {
    w(c, P, !0), clearTimeout(K), ++J, K = setTimeout(() => ie(), 250);
  }
  async function we() {
    await $n(), A && (r == null || r.focus());
  }
  function pe(P) {
    ++J, clearTimeout(K);
    const O = u(s) === P;
    w(s, P, !0), w(g, ""), w(f, !1), w(y, null), w(b, null), P === "replace" && (O || w(c, ""), ie(O ? u(d) : 0)), we();
  }
  async function ne(P) {
    var O;
    if (!(!A || u(m))) {
      w(m, !0), w(g, "");
      try {
        const H = await W(t.config.patternsUrl + "/" + P);
        if (!A) return;
        if (H.id !== P || typeof H.name != "string" || !Number.isInteger(H.version) || H.version < 1 || !Array.isArray((O = H.document) == null ? void 0 : O.content))
          throw new Error("Could not read this pattern. Check the library and try again.");
        w(y, H), w(b, null), await we();
      } catch (H) {
        A && (H.status === 404 ? (w(b, "removed"), u(y) || await ie(u(p).length > 1 ? u(d) : Math.max(0, u(d) - S)), A && w(g, "This pattern was removed. Choose another pattern or create a new one.")) : w(g, H.message, !0));
      } finally {
        A && w(m, !1);
      }
    }
  }
  async function Ee(P) {
    if (!(!A || u(m))) {
      w(m, !0), w(g, "");
      try {
        const O = await W(t.config.patternsUrl + "/" + P);
        if (!A) return;
        let H = !1;
        if (!Wp(t.editor, O.document, i.context, (ce) => (H = !a()(ce), !H))) throw new Error(H ? "This pattern would make the document too large or complex to save. Try a smaller pattern or remove some existing blocks." : "This pattern cannot be inserted here. Check the document block limits and try another position.");
        _();
      } catch (O) {
        A && w(g, O.message, !0);
      } finally {
        A && w(m, !1);
      }
    }
  }
  async function We(P) {
    P.preventDefault();
    const O = u(s) === "replace";
    if (!(!A || u(m) || O && (!u(y) || u(b)))) {
      w(m, !0), w(g, ""), w(F, O);
      try {
        if (await W(O ? t.config.patternsUrl + "/" + u(y).id : t.config.patternsUrl, { method: O ? "PUT" : "POST", headers: { "Content-Type": "application/json", "X-CSRF-Token": t.config.csrf }, body: JSON.stringify({ name: O ? u(y).name : u(l), version: O ? u(y).version : 0, document: v }) }), !A) return;
        O ? (w(s, "done"), await we()) : _();
      } catch (H) {
        A && O && (H.status === 409 || H.status === void 0 || H.status >= 500) ? (w(b, "recheck"), w(g, H.status === 409 ? "This pattern changed since you opened it. Review the latest version before replacing it." : "The replacement could not be confirmed. Review the latest version before trying again.", !0)) : A && O && H.status === 404 ? (w(b, "removed"), w(g, "This pattern was removed. Choose another pattern or create a new one.")) : A && w(g, H.message, !0);
      } finally {
        A && (w(m, !1), w(F, !1));
      }
    }
  }
  function nt(P) {
    if (P.type === "text") return P.text ?? "";
    if (P.type === "hardBreak") return " ";
    if (Array.isArray(P.content) && P.content.length) return P.content.map(nt).join(P.type === "paragraph" || P.type === "heading" ? "" : " ");
    const { alt: O, caption: H, title: de } = P.attrs ?? {};
    return [O, H, de].find((ce) => typeof ce == "string" && ce.trim()) ?? "";
  }
  const ot = 4;
  function Qe(P) {
    const O = nt(P).replace(/\s+/g, " ").trim();
    if (O.length > 160) return O.slice(0, 157) + "…";
    const H = P.type.replace(/([a-z])([A-Z])/g, "$1 $2");
    return O || H.charAt(0).toUpperCase() + H.slice(1);
  }
  tn(() => (A = !0, o.showModal(), u(s) === "insert" && ie(), R));
  var De = nm(), Ze = L(De), mt = L(Ze), ft = k(L(mt)), _t = Y(ft, !0);
  et(ft, (P) => r = P, () => r);
  var I = k(mt), V = k(Ze, 2);
  {
    var me = (P) => {
      var O = Up(), H = Y(O, !0);
      Z(() => X(H, u(g))), N(P, O);
    };
    be(V, (P) => {
      u(g) && P(me);
    });
  }
  var ve = k(V, 2);
  {
    var Oe = (P) => {
      var O = Kp(), H = L(O), de = Y(H), ce = k(H, 3), Fe = k(ce, 2), Pe = L(Fe), gt = Y(Pe, !0), oe = k(Pe, 2), D = k(oe, 2);
      Z((z) => {
        X(de, `Save ${v.content.length ?? ""}
                ${v.content.length === 1 ? "block" : "blocks"} for everyone editing this site. Inserting a pattern makes
                an independent copy.`), ce.disabled = u(m), Pe.disabled = z, X(gt, u(m) ? "Saving…" : "Save pattern"), oe.disabled = u(m);
      }, [() => u(m) || !u(l).trim()]), Ve("submit", O, We), ln(ce, () => u(l), (z) => w(l, z)), B("click", oe, () => pe("replace")), B("click", D, _), N(P, O);
    }, qe = (P) => {
      var O = Vp(), H = $e(O), de = L(H), ce = Y(de, !0), Fe = k(H, 2);
      Z(() => X(ce, u(y).name)), B("click", Fe, _), N(P, O);
    }, Re = (P) => {
      var O = Qp(), H = L(O), de = k(L(H)), ce = Y(de, !0), Fe = k(H, 2), Pe = L(Fe);
      n(Pe, () => "Current pattern", () => u(y).document.content);
      var gt = k(Pe, 2);
      n(gt, () => "Selected blocks", () => v.content);
      var oe = k(Fe, 2), D = L(oe);
      {
        var z = (Ae) => {
          var Le = Jp();
          Z(() => Le.disabled = u(m)), B("click", Le, () => ne(u(y).id)), N(Ae, Le);
        }, q = (Ae) => {
          var Le = Xp(), T = Y(Le, !0);
          Z(() => {
            Le.disabled = u(m), X(T, u(m) ? "Replacing…" : "Replace pattern");
          }), N(Ae, Le);
        };
        be(D, (Ae) => {
          u(b) === "recheck" ? Ae(z) : u(b) || Ae(q, 1);
        });
      }
      var Be = k(D, 2), ke = k(Be, 2);
      {
        var Ke = (Ae) => {
          var Le = Yp();
          Z(() => Le.disabled = u(m)), B("click", Le, () => pe("save")), N(Ae, Le);
        };
        be(ke, (Ae) => {
          u(b) === "removed" && Ae(Ke);
        });
      }
      Z(() => {
        X(ce, u(y).name), Be.disabled = u(m);
      }), Ve("submit", O, We), B("click", Be, () => pe("replace")), N(P, O);
    }, Ce = (P) => {
      var O = tm(), H = $e(O), de = k(L(H)), ce = k(de, 2), Fe = Y(ce, !0), Pe = k(H, 2), gt = Y(Pe, !0), oe = k(Pe, 2), D = L(oe);
      {
        var z = (Q) => {
          var se = Zp();
          N(Q, se);
        }, q = (Q) => {
          var se = Do(), M = $e(se);
          Je(M, 17, () => u(p), ct, (j, ae) => {
            var he = $p(), He = k(L(he)), Ge = L(He), Me = Y(Ge, !0), rt = k(Ge), at = Y(rt), Ln = k(He), ks = Y(Ln, !0);
            Z(() => {
              he.disabled = u(m), X(Me, u(ae).name), X(at, `${u(ae).blocks ?? ""} ${u(ae).blocks === 1 ? "block" : "blocks"}`), X(ks, u(s) === "replace" ? "›" : "＋");
            }), B("click", he, () => u(s) === "replace" ? ne(u(ae).id) : Ee(u(ae).id)), N(j, he);
          }, (j) => {
            var ae = em(), he = Y(ae, !0);
            Z(() => X(he, u(c) ? "No patterns match your search." : u(s) === "replace" ? "There are no saved patterns to replace." : "Save your first pattern from a block’s ⋮ menu, or select blocks and save them here.")), N(j, ae);
          }), N(Q, se);
        };
        be(D, (Q) => {
          u(f) ? Q(z) : Q(q, -1);
        });
      }
      var Be = k(oe, 2), ke = L(Be), Ke = k(ke), Ae = L(Ke), Le = k(Ae), T = Y(Le), te = k(Le);
      Z((Q) => {
        Ur(de, u(c)), de.disabled = u(m), ce.disabled = u(m), X(Fe, u(s) === "replace" ? "Save as a new pattern" : "Save selected blocks"), X(gt, u(s) === "replace" ? "Choose the pattern you want to replace with the selected blocks." : "Patterns insert a copy of saved blocks. Later edits stay local to this document."), $(oe, "aria-busy", u(f) || u(m)), $(ke, "href", t.config.patternsAdminUrl), Ae.disabled = u(f) || u(m) || u(d) === 0, X(T, `${u(h) ? u(d) + 1 : 0}–${Q ?? ""} of ${u(h) ?? ""}`), te.disabled = u(f) || u(m) || u(d) + S >= u(h);
      }, [() => Math.min(u(d) + S, u(h))]), B("input", de, (Q) => ue(Q.currentTarget.value)), B("click", ce, () => pe("save")), B("click", Ae, () => ie(Math.max(0, u(d) - S))), B("click", te, () => ie(u(d) + S)), N(P, O);
    };
    be(ve, (P) => {
      u(s) === "save" ? P(Oe) : u(s) === "done" ? P(qe, 1) : u(y) ? P(Re, 2) : P(Ce, -1);
    });
  }
  et(De, (P) => o = P, () => o), Z(() => {
    $(De, "aria-label", u(x)), X(_t, u(x)), I.disabled = u(F);
  }), Ve("close", De, ee), Ve("cancel", De, (P) => {
    P.preventDefault(), _();
  }), B("click", I, _), N(e, De), ht();
}
yt(["click", "input"]);
var am = U('<label class="svelte-1b2gbjc">Columns<select class="svelte-1b2gbjc"><option>2 columns</option><option>3 columns</option><option>4 columns</option></select></label>'), om = U('<li><div class="gallery-editor-image-tools svelte-1b2gbjc"><button type="button" class="gallery-drag svelte-1b2gbjc" draggable="true">⠿</button><img alt="" loading="lazy" class="svelte-1b2gbjc"/><div class="svelte-1b2gbjc"><button type="button" class="svelte-1b2gbjc">↑</button><button type="button" class="svelte-1b2gbjc">↓</button><button type="button" class="danger-text svelte-1b2gbjc">Remove</button></div></div> <div class="gallery-image-text svelte-1b2gbjc"><label class="svelte-1b2gbjc">Alternative text <span class="svelte-1b2gbjc"> </span></label><input maxlength="500" placeholder="Describe the image; leave empty for decoration" class="svelte-1b2gbjc"/><label class="svelte-1b2gbjc">Caption</label><input maxlength="1000" placeholder="Optional context below this image" class="svelte-1b2gbjc"/></div></li>'), rm = U('<p class="gallery-editor-empty svelte-1b2gbjc">Choose images from your library or upload new ones.</p>'), im = U('<p class="form-alert" role="alert"> </p>'), sm = U('<button class="button button-secondary" type="button">Save as reusable gallery</button>'), lm = U('<dialog class="gallery-editor-dialog svelte-1b2gbjc" aria-label="Gallery settings"><form class="svelte-1b2gbjc"><header class="svelte-1b2gbjc"><div><p class="eyebrow svelte-1b2gbjc">Independent gallery</p><h2 class="svelte-1b2gbjc"> </h2><p class="svelte-1b2gbjc">Arrange these images here, or save a named gallery to reuse.</p></div><button class="icon-button" type="button" aria-label="Close gallery settings">×</button></header> <div class="gallery-editor-options svelte-1b2gbjc"><label class="svelte-1b2gbjc">Layout<select class="svelte-1b2gbjc"><option>Image grid</option><option>Slideshow</option></select></label> <!> <label class="gallery-lightbox-option svelte-1b2gbjc"><input type="checkbox"/> Open images in a lightbox</label></div> <div class="gallery-image-heading svelte-1b2gbjc"><h3 class="svelte-1b2gbjc">Images <span class="svelte-1b2gbjc"> </span></h3><button class="button button-secondary button-small" type="button">Add images</button></div> <p class="microcopy">Drag an image handle or use its arrow buttons to change the order. Slideshows advance manually.</p> <ol class="gallery-editor-images svelte-1b2gbjc"></ol> <!> <!> <footer class="svelte-1b2gbjc"><!><button class="button button-secondary" type="button">Cancel</button><button class="button" type="submit"> </button></footer></form></dialog> <!>', 1);
function um(e, t) {
  const n = Tn();
  dt(t, !0);
  let a = fe(t, "index", 3, null), o = fe(t, "position", 3, null), r = fe(t, "range", 3, null), i = fe(t, "validateDocument", 3, Ga), s = fe(t, "initialDraft", 3, null), l = fe(t, "onSaveToLibrary", 3, null), c = 0;
  const d = vt(() => o() !== null ? t.editor.state.doc.nodeAt(o()) : a() !== null ? t.editor.state.doc.maybeChild(a()) : null), h = vt(() => o() !== null || a() !== null), p = (d == null ? void 0 : d.type.name) === "gallery" ? d.attrs : {}, f = vt(() => s() || p);
  let m = G(rn((f.images || []).map((D) => ({ ...D, key: String(c++) })))), F = G(rn(f.layout || "grid")), g = G(rn(f.columns || 3)), y = G(rn(f.lightbox ?? !0)), b = G(!1), x, v = G(""), S = G(null);
  const J = le(() => u(m).map((D) => D.src.split("/").at(-1)));
  function K(D) {
    const z = new Set(u(m).map((q) => q.src));
    w(m, [...u(m), ...D.filter((q) => !z.has(q.src)).slice(0, Fn - u(m).length).map((q) => ({ ...al(q), key: String(c++) }))], !0), w(b, !1), w(v, "");
  }
  function A(D, z) {
    if (D === z || z < 0 || z >= u(m).length) return;
    const q = [...u(m)], [Be] = q.splice(D, 1);
    q.splice(z, 0, Be), w(m, q, !0);
  }
  async function E(D) {
    D.preventDefault();
    const z = { images: u(m).map(({ src: Be, alt: ke, caption: Ke }) => ({ src: Be, alt: ke, caption: Ke })), layout: u(F), columns: u(g), lightbox: u(y) };
    if (h && (o() !== null ? t.editor.state.doc.nodeAt(o()) : t.editor.state.doc.maybeChild(a())) !== d) {
      w(v, "This gallery changed. Close these settings and reopen them.");
      return;
    }
    if (h && JSON.stringify(Gt(p)) === JSON.stringify(z)) {
      t.onclose();
      return;
    }
    const q = h ? o() !== null ? fs(o(), z, i()) : ms(a(), z, i()) : ps(z, r(), i());
    if (!t.editor.chain().focus().command(q).run()) {
      w(v, "The gallery could not be saved. Check the image count and keep the document within its size limit.");
      return;
    }
    t.onclose();
  }
  tn(() => {
    x.showModal(), u(m).length || w(b, !0);
  });
  var R = lm(), _ = $e(R), ee = L(_), W = L(ee), ie = L(W), ue = k(L(ie)), we = Y(ue, !0), pe = k(ie), ne = k(W, 2), Ee = L(ne), We = k(L(Ee)), nt = L(We);
  nt.value = nt.__value = "grid";
  var ot = k(nt);
  ot.value = ot.__value = "slideshow";
  var Qe;
  to(We);
  var De = k(Ee, 2);
  {
    var Ze = (D) => {
      var z = am(), q = k(L(z)), Be = L(q);
      Be.value = Be.__value = 2;
      var ke = k(Be);
      ke.value = ke.__value = 3;
      var Ke = k(ke);
      Ke.value = Ke.__value = 4;
      var Ae;
      to(q), Z(() => {
        Ae !== (Ae = u(g)) && (q.value = (q.__value = Ae) ?? "", no(q, Ae));
      }), B("change", q, (Le) => {
        w(g, Number(Le.currentTarget.value), !0);
      }), N(D, z);
    };
    be(De, (D) => {
      u(F) === "grid" && D(Ze);
    });
  }
  var mt = k(De, 2), ft = L(mt), _t = k(ne, 2), I = L(_t), V = k(L(I)), me = Y(V), ve = k(I), Oe = k(_t, 4);
  Je(Oe, 23, () => u(m), (D) => D.key, (D, z, q, Be) => {
    var ke = om();
    let Ke;
    var Ae = L(ke), Le = L(Ae), T = k(Le), te = k(T), Q = L(te), se = k(Q), M = k(se), j = k(Ae, 2), ae = L(j), he = k(L(ae)), He = Y(he), Ge = k(ae), Me = k(Ge), rt = k(Me);
    Z(() => {
      Ke = qt(ke, 1, "svelte-1b2gbjc", null, Ke, { "is-dragging": u(S) === u(q) }), $(Le, "aria-label", "Drag image " + (u(q) + 1) + " to reorder"), $(T, "src", u(z).src), $(Q, "aria-label", "Move image " + (u(q) + 1) + " earlier"), Q.disabled = u(q) === 0, $(se, "aria-label", "Move image " + (u(q) + 1) + " later"), se.disabled = u(q) === u(m).length - 1, $(M, "aria-label", "Remove image " + (u(q) + 1)), $(ae, "for", n + "-alt-" + u(z).key), X(He, `Image ${u(q) + 1}`), $(Ge, "id", n + "-alt-" + u(z).key), $(Me, "for", n + "-caption-" + u(z).key), $(rt, "id", n + "-caption-" + u(z).key);
    }), Ve("dragover", ke, (at) => at.preventDefault()), Ve("drop", ke, (at) => {
      at.preventDefault(), u(S) !== null && A(u(S), u(q)), w(S, null);
    }), Ve("dragstart", Le, (at) => {
      var Ln;
      w(S, u(q), !0), (Ln = at.dataTransfer) == null || Ln.setData("text/plain", String(u(q)));
    }), Ve("dragend", Le, () => {
      w(S, null);
    }), B("click", Q, () => A(u(q), u(q) - 1)), B("click", se, () => A(u(q), u(q) + 1)), B("click", M, () => {
      w(m, u(m).filter((at) => at.key !== u(z).key), !0);
    }), ln(Ge, () => u(z).alt, (at) => u(z).alt = at), ln(rt, () => u(z).caption, (at) => u(z).caption = at), N(D, ke);
  });
  var qe = k(Oe, 2);
  {
    var Re = (D) => {
      var z = rm();
      N(D, z);
    };
    be(qe, (D) => {
      u(m).length || D(Re);
    });
  }
  var Ce = k(qe, 2);
  {
    var P = (D) => {
      var z = im(), q = Y(z, !0);
      Z(() => X(q, u(v))), N(D, z);
    };
    be(Ce, (D) => {
      u(v) && D(P);
    });
  }
  var O = k(Ce, 2), H = L(O);
  {
    var de = (D) => {
      var z = sm();
      Z(() => z.disabled = !u(m).length), B("click", z, () => l()({ images: u(m).map(({ src: q, alt: Be, caption: ke }) => ({ src: q, alt: Be, caption: ke })), layout: u(F), columns: u(g), lightbox: u(y) })), N(D, z);
    };
    be(H, (D) => {
      l() && D(de);
    });
  }
  var ce = k(H), Fe = k(ce), Pe = Y(Fe, !0);
  et(_, (D) => x = D, () => x);
  var gt = k(_, 2);
  {
    var oe = (D) => {
      {
        let z = le(() => Fn - u(m).length);
        nl(D, { get media() {
          return t.media;
        }, get config() {
          return t.config;
        }, kind: "image", onSelectImages: K, get maxSelection() {
          return u(z);
        }, get excludedIds() {
          return u(J);
        }, selectionLabel: "Add to gallery", onclose: () => {
          w(b, !1), u(m).length || t.onclose();
        } });
      }
    };
    be(gt, (D) => {
      u(b) && D(oe);
    });
  }
  Z(() => {
    X(we, h ? "Gallery settings" : "Create a gallery"), Qe !== (Qe = u(F)) && (We.value = (We.__value = Qe) ?? "", no(We, Qe)), X(me, `${u(m).length ?? ""} / ${Fn}`), ve.disabled = u(m).length >= Fn, Fe.disabled = !u(m).length, X(Pe, h ? "Save gallery" : "Insert gallery");
  }), Ve("cancel", _, (D) => {
    D.preventDefault(), t.onclose();
  }), Ve("submit", ee, E), B("click", pe, function(...D) {
    var z;
    (z = t.onclose) == null || z.apply(this, D);
  }), B("change", We, (D) => {
    w(F, D.currentTarget.value, !0);
  }), ao(ft, () => u(y), (D) => w(y, D)), B("click", ve, () => {
    w(b, !0);
  }), B("click", ce, function(...D) {
    var z;
    (z = t.onclose) == null || z.apply(this, D);
  }), N(e, R), ht();
}
yt(["click", "change"]);
var cm = U('<div class="gallery-picker-local"><button type="button" class="gallery-text-button">Create a page-only gallery</button><span class="gallery-note">For images you only want to arrange here.</span></div>'), dm = U('<dialog class="gallery-picker-dialog" aria-label="Choose a saved gallery"><div class="gallery-picker-close"><button type="button" class="icon-button" aria-label="Close gallery library">×</button></div> <!> <!></dialog>');
function hm(e, t) {
  dt(t, !0);
  let n = fe(t, "initialGalleryId", 3, null), a = fe(t, "initialGalleryDraft", 3, null), o = fe(t, "onlocal", 3, null), r = fe(t, "onchanged", 3, () => {
  }), i = G(void 0), s = G(void 0);
  function l() {
    var F;
    (F = u(s)) == null || F.requestClose(t.onclose);
  }
  tn(() => {
    u(i).showModal();
  });
  var c = dm(), d = L(c), h = Y(d), p = k(d, 2);
  et(ol(p, { get media() {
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
  var f = k(p, 2);
  {
    var m = (F) => {
      var g = cm(), y = L(g);
      B("click", y, () => {
        var b;
        return (b = u(s)) == null ? void 0 : b.requestClose(o());
      }), N(F, g);
    };
    be(f, (F) => {
      o() && !n() && F(m);
    });
  }
  et(c, (F) => w(i, F), () => u(i)), Ve("cancel", c, (F) => {
    F.preventDefault(), l();
  }), B("click", h, l), N(e, c), ht();
}
yt(["click"]);
function Em(e, t) {
  dt(t, !0);
  let n = fe(t, "index", 3, null), a = fe(t, "position", 3, null), o = fe(t, "range", 3, null), r = fe(t, "validateDocument", 3, Ga);
  const i = vt(() => a() !== null ? t.editor.state.doc.nodeAt(a()) : n() !== null ? t.editor.state.doc.maybeChild(n()) : null), s = vt(() => a() !== null || n() !== null), l = vt(() => (i == null ? void 0 : i.type.name) === "gallery" ? i.attrs.galleryId : null), c = vt(() => !!t.config.galleryLibraryUrl);
  let d = G(rn(s && !l || !c ? "local" : "library")), h = G(null), p = G(null);
  function f(x, { linked: v = !0 } = {}) {
    if (s && (a() !== null ? t.editor.state.doc.nodeAt(a()) : t.editor.state.doc.maybeChild(n())) !== i)
      throw new Error("This gallery placement changed. Close the gallery library and reopen it.");
    const S = { images: x.images.map(({ src: K, alt: A = "", caption: E = "" }) => ({ src: K, alt: A, caption: E })), layout: x.layout, columns: x.columns, lightbox: x.lightbox, galleryId: v ? x.id : null };
    if (s && JSON.stringify(Gt(i.attrs)) === JSON.stringify(Gt(S))) {
      t.onclose();
      return;
    }
    const J = s ? a() !== null ? fs(a(), S, r()) : ms(n(), S, r()) : ps(S, o(), r());
    if (!t.editor.chain().focus().command(J).run())
      throw new Error("The gallery could not be placed here. Keep the document within its size limit, or choose fewer images.");
    t.onclose();
  }
  function m(x) {
    w(h, x), w(p, { ...x, name: "" }), w(d, "library");
  }
  var F = Do(), g = $e(F);
  {
    var y = (x) => {
      {
        let v = le(() => l || null), S = le(() => l ? null : () => {
          w(d, "local");
        });
        hm(x, { get media() {
          return t.media;
        }, get config() {
          return t.config;
        }, onselect: f, get onclose() {
          return t.onclose;
        }, get initialGalleryId() {
          return u(v);
        }, get initialGalleryDraft() {
          return u(p);
        }, onchanged: (J) => Th(t.editor, J.id), get onlocal() {
          return u(S);
        } });
      }
    }, b = (x) => {
      {
        let v = le(() => c ? m : null);
        um(x, { get editor() {
          return t.editor;
        }, get media() {
          return t.media;
        }, get config() {
          return t.config;
        }, get index() {
          return n();
        }, get position() {
          return a();
        }, get range() {
          return o();
        }, get onclose() {
          return t.onclose;
        }, get validateDocument() {
          return r();
        }, get initialDraft() {
          return u(h);
        }, get onSaveToLibrary() {
          return u(v);
        } });
      }
    };
    be(g, (x) => {
      u(d) === "library" ? x(y) : x(b, -1);
    });
  }
  N(e, F), ht();
}
export {
  Em as G,
  _m as P,
  km as R,
  Oh as a,
  Nh as e,
  Kn as s,
  vm as w
};
