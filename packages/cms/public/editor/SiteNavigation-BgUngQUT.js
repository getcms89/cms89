import { p as Jt, i as U, a as Je, b as Pa, c as b, s as h, d as wa, f as _, k as Yt, e as Ba, h as Ht, j as qt } from "./disclose-version-DnKMrAoz.js";
import { o as Xt, b as ue, a as Se } from "./index-client-CjBQG26g.js";
import { a as zt, j as C, m as Ie, e as S, h as E, g as e, i as Gt, p as Kt, s as i, c, f as A, b as o, o as D, q as Ye, k as B, d as Qt, n as ve, l as Wt } from "./main-_ERURwQ8.js";
import { e as Te, i as He } from "./each-Bpu6Cb45.js";
const Ke = 3, ze = 100;
function Zt(p) {
  const g = /* @__PURE__ */ new Set();
  function d(r, I) {
    return !Array.isArray(r) || r.length > 0 && I > Ke ? !1 : r.every((m) => !m || typeof m.id != "string" || typeof m.label != "string" || typeof m.type != "string" || m.breadcrumbOnly !== void 0 && typeof m.breadcrumbOnly != "boolean" || m.target !== null && typeof m.target != "string" || g.has(m.id) || g.size >= ze ? !1 : (g.add(m.id), d(m.children, I + 1)));
  }
  return d(p, 1);
}
function q(p, g = null, d = 0) {
  return p.flatMap((r) => [{ ...r, parentId: g, depth: d }, ...q(r.children || [], r.id, d + 1)]);
}
function Qe(p) {
  return p.length ? 1 + Math.max(...p.map((g) => Qe(g.children || []))) : 0;
}
function Fa(p, g, d) {
  return p.map((r) => r.id === g ? { ...r, ...d } : { ...r, children: Fa(r.children || [], g, d) });
}
function We(p, g) {
  return p.filter((d) => d.id !== g).map((d) => ({ ...d, children: We(d.children || [], g) }));
}
function Ge(p, g, d = null, r = null) {
  const I = q(p), m = I.find((k) => k.id === g);
  if (!m || d === g || q(m.children || []).some((k) => k.id === d) || d !== null && !I.some((k) => k.id === d)) return p;
  const y = { ...m };
  delete y.parentId, delete y.depth;
  const R = We(p, g);
  function N(k) {
    const f = r === null ? k.length : k.findIndex((x) => x.id === r);
    return f < 0 ? null : [...k.slice(0, f), y, ...k.slice(f)];
  }
  let T;
  if (d === null) T = N(R);
  else {
    let k = !1;
    if (T = R.map(function f(x) {
      if (x.id === d) {
        const X = N(x.children || []);
        return X ? (k = !0, { ...x, children: X }) : x;
      }
      return { ...x, children: (x.children || []).map(f) };
    }), !k) return p;
  }
  return T && Qe(T) <= Ke ? T : p;
}
function qe(p, g, d) {
  var T;
  const r = q(p), I = r.find((k) => k.id === g);
  if (!I || ![-1, 1].includes(d)) return p;
  const m = r.filter((k) => k.parentId === I.parentId), R = m.findIndex((k) => k.id === g) + d;
  if (R < 0 || R >= m.length) return p;
  const N = d === -1 ? m[R].id : ((T = m[R + 1]) == null ? void 0 : T.id) || null;
  return Ge(p, g, I.parentId, N);
}
function $t(p, g) {
  const d = q(p), r = d.find((y) => y.id === g);
  if (!r) return [];
  const I = new Set(q(r.children || []).map((y) => y.id)), m = 1 + Qe(r.children || []);
  return [{ id: "", label: "Top level" }, ...d.filter((y) => y.id !== g && !I.has(y.id) && y.depth + 1 + m <= Ke).map((y) => ({ id: y.id, label: "  ".repeat(y.depth) + y.label }))];
}
function Xe(p, g, d) {
  const r = new Uint8Array(16);
  return globalThis.crypto.getRandomValues(r), { id: Array.from(r, (I) => I.toString(16).padStart(2, "0")).join(""), type: p, target: g, label: d, children: [] };
}
var en = _('<a class="text-link">Back to page editor</a>'), an = _('<p>Another administrator saved first. Download your changes before reloading the latest version.</p><button type="button" class="button button-secondary button-small">Download your changes</button><button type="button" class="button button-secondary button-small">Reload saved navigation</button>', 1), tn = _('<div class="form-alert navigation-alert" role="alert" tabindex="-1"><p> </p><!></div>'), nn = _('<button type="button" class="button button-secondary button-small">Undo removal</button>'), rn = _('<div class="notice navigation-notice" role="status"><span> </span><!></div>'), Ue = _("<option> </option>"), Va = _('<p class="navigation-warning" role="status"> </p>'), ln = _('<p class="settings-note"> </p>'), on = _(`<p class="navigation-warning">This page is unpublished or unavailable. Visitors see your latest posts, or a short welcome, until
                    a published homepage is selected.</p>`), sn = _('<p class="microcopy">Visitors see your latest posts, or a short welcome, until you select a published page.</p>'), dn = _('<a class="text-link">Edit homepage ↗</a>'), un = _('<p class="navigation-candidate" role="status"> </p>'), vn = _('<p class="navigation-candidate"><a> </a>.</p>'), cn = _('<p class="navigation-candidate"> </p>'), pn = _('<div class="navigation-empty"><span aria-hidden="true">☷</span><h3>Make the first connection.</h3><p>Add a page, a link, or a heading from the panel to build your site’s navigation.</p></div>'), gn = _('<span class="navigation-hidden-badge">Breadcrumbs only</span>'), bn = _('<span class="navigation-hidden-badge">Hidden until published</span>'), hn = _('<p class="microcopy">This item and its submenu stay out of the primary menu.</p>'), fn = _('<label class="navigation-item-url">Link address<input type="text" maxlength="2000"/></label>'), mn = _("<a>Edit ↗</a>"), _n = _('<p class="navigation-item-destination"> <!></p>'), yn = _('<p class="navigation-warning">This item and its submenu are hidden while this destination is unavailable.</p>'), kn = _(`<p class="microcopy">Choose this heading as another item’s parent to create a submenu. Empty headings stay
                                hidden.</p>`), xn = _('<li><div class="navigation-item-top"><button class="navigation-grip" type="button" title="Drag to reorder">⠿</button> <span class="navigation-item-type"> </span> <!> <div class="navigation-item-actions"><button type="button" title="Move up">↑</button> <button type="button" title="Move down">↓</button> <button type="button" class="navigation-remove">×</button></div></div> <div class="navigation-item-fields"><label>Menu label<input type="text" maxlength="100"/></label> <label>Parent<select></select></label></div> <label class="navigation-visibility"><input type="checkbox"/> <span>Show only in breadcrumbs</span></label> <!> <!> <!> <!></li>'), Mn = _('<div class="site-navigation-admin"><div class="page-heading"><div><h1>Homepage & menu</h1><p class="muted">Choose your homepage and the links visitors see in the site menu.</p></div></div> <div class="site-navigation-toolbar"><div class="site-navigation-links"><!> <a class="text-link" target="_blank" rel="noopener noreferrer">View site ↗</a></div> <div class="site-navigation-save"><span role="status"> </span><button class="button" type="button"> </button></div></div> <!> <!> <section class="navigation-home-panel" id="homepage"><div><h2>Homepage</h2><p>Choose the published page visitors see when they open your site.</p></div> <div class="navigation-home-choice"><label>Page shown at /</label> <select><option>No homepage selected</option><!><!></select> <!> <!> <div class="navigation-home-links"><!><a class="text-link">Create a page ↗</a></div></div></section> <div class="navigation-workspace"><aside class="navigation-add-panel" id="add-to-menu" tabindex="-1"><h2>Add to menu</h2> <div class="navigation-add-section"><!> <label>Pages and destinations</label> <input type="search" aria-label="Search destinations" placeholder="Search destinations…"/> <select><option>Choose a destination</option><!></select> <button type="button" class="button button-secondary button-small">Add destination</button> <p class="microcopy">Page links follow URL changes automatically. Unpublished destinations stay hidden.</p></div> <div class="navigation-add-section"><label>Custom link</label> <input maxlength="100" placeholder="Menu label"/> <label class="sr-only">Link address</label><input type="text" maxlength="2000" placeholder="/contact or https://…"/> <button type="button" class="button button-secondary button-small">Add custom link</button></div> <div class="navigation-add-section"><label>Submenu heading</label><input maxlength="100" placeholder="For example, Resources"/> <button type="button" class="button button-secondary button-small">Add heading</button> <p class="microcopy">A heading opens a submenu without linking to a page.</p></div> <!></aside> <section class="navigation-tree-panel"><div class="navigation-tree-heading"><div><p class="eyebrow">Primary menu</p><h2>Your menu, in order.</h2></div><span> </span></div> <p class="navigation-tree-help">Use the arrows or drag a grip to reorder. Choose a parent to organize pages in up to three levels.</p> <!> <ol class="navigation-tree" aria-label="Menu structure"></ol> <div class="navigation-publish-note"><strong>Save when you’re ready.</strong><p>Saved navigation is visible on your site immediately. Page drafts must be published separately.</p></div></section></div></div>');
function Cn(p, g) {
  const d = Jt();
  Kt(g, !0);
  const r = zt(() => g.config), I = d + "-homepage", m = d + "-target", y = d + "-url", R = r.targets.filter((a) => a.type === "page" && a.status === "published" && a.url), N = R.find((a) => a.id === r.homepageCandidate), T = R.find((a) => a.id === r.menuCandidate && a.selectable !== !1), k = (a) => a.type === "page" && a.target === (T == null ? void 0 : T.id);
  let f = C(r.site.items), x = C(Ie((N == null ? void 0 : N.id) || r.site.homepageId || "")), X = C(Ie(r.site.version)), Ze = C(Ie(JSON.stringify({ homepageId: r.site.homepageId || null, items: r.site.items }))), v = C(!1), ce = C(!1), J = C(""), V = C(""), z = C(null), Ce = C(null), Y = C(Ie(T && !q(r.site.items).some(k) ? "page:" + T.id : "")), pe = C(""), $ = C(""), ee = C(""), ae = C(""), G = C(null), te = C(null), K, le, Ae, Ee, De = C(null);
  const ne = B(() => q(e(f))), Le = B(() => T ? e(ne).find(k) : null), ie = B(() => JSON.stringify({ homepageId: e(x) || null, items: e(f) }) !== e(Ze)), O = B(() => e(ne).length >= ze), ge = B(() => r.targets.find((a) => a.type === "page" && a.id === e(x))), $e = B(() => r.targets.filter((a) => a.selectable !== !1 && (!e(pe).trim() || (a.label + " " + a.type).toLowerCase().includes(e(pe).trim().toLowerCase()))));
  function Ja(a) {
    return r.targets.find((t) => t.type === a.type && t.id === a.target);
  }
  function w(a) {
    e(v) || a === e(f) || (o(f, a), o(J, ""), o(V, ""), o(z, null));
  }
  function Re(a, t) {
    w(Fa(e(f), a, t));
  }
  async function Ya(a) {
    var s;
    if (e(v)) return;
    const t = e(f), n = We(e(f), a.id);
    n !== t && (w(n), o(z, { items: t, id: a.id }), o(V, "Removed " + a.label + (a.children.length ? " and its submenu." : ".")), await Ye(), (s = e(Ce)) == null || s.focus());
  }
  async function Ha() {
    var t, n;
    if (e(v) || !e(z)) return;
    const a = e(z);
    w(a.items), o(V, "Menu item restored."), await Ye(), (n = (t = document.getElementById(d + "-item-" + a.id)) == null ? void 0 : t.querySelector("input")) == null || n.focus();
  }
  function qa() {
    const a = e($e).find((s) => s.type + ":" + s.id === e(Y));
    if (!a || e(O) || e(v)) return;
    const t = a.label.replace(/[\u0000-\u001f\u007f]/g, " ").trim(), n = Array.from(t).slice(0, 100).join("").trimEnd() || "Menu link";
    w([...e(f), Xe(a.type, a.id, n)]), o(Y, ""), o(V, n + " added. " + (a.url ? "Save navigation to show it on your site." : "Visitors will see it after you publish the destination and save navigation."));
  }
  function Xa() {
    !e($).trim() || !e(ee).trim() || e(O) || e(v) || (w([...e(f), Xe("url", e(ee).trim(), e($).trim())]), o($, ""), o(ee, ""));
  }
  function za() {
    !e(ae).trim() || e(O) || e(v) || (w([...e(f), Xe("group", null, e(ae).trim())]), o(ae, ""));
  }
  function Ga(a, t) {
    const n = Ge(e(f), a.id, t || null);
    if (n === e(f)) {
      o(J, "That would make the menu deeper than three levels.");
      return;
    }
    w(n);
  }
  function ea(a, t) {
    return qe(e(f), a.id, t) !== e(f);
  }
  function Ka(a, t) {
    if (e(v)) {
      a.preventDefault();
      return;
    }
    o(G, t, !0), a.dataTransfer.effectAllowed = "move", a.dataTransfer.setData("application/x-cms-menu-item", t);
  }
  function Qa(a, t) {
    a.preventDefault();
    const n = a.dataTransfer.getData("application/x-cms-menu-item");
    if (n && e(G) === n && n !== t.id) {
      const s = Ge(e(f), n, t.parentId, t.id);
      s === e(f) ? o(J, "This item cannot move there. Menus support three levels.") : w(s);
    }
    o(G, null), o(te, null);
  }
  function Wa() {
    const a = URL.createObjectURL(new Blob([JSON.stringify({ version: e(X), homepageId: e(x) || null, items: e(f) }, null, 2)], { type: "application/json" })), t = document.createElement("a");
    t.href = a, t.download = "site-navigation.json", t.click(), setTimeout(() => URL.revokeObjectURL(a), 1e3);
  }
  async function Za() {
    var t, n;
    if (e(v) || e(ce) || !e(ie)) return;
    o(v, !0), o(J, ""), o(V, ""), o(z, null), K = new AbortController();
    const a = setTimeout(() => K.abort(), 2e4);
    try {
      const s = await fetch(r.saveUrl, { method: "PUT", credentials: "same-origin", signal: K.signal, headers: { Accept: "application/json", "Content-Type": "application/json", "X-CSRF-Token": r.csrf }, body: JSON.stringify({ version: e(X), homepageId: e(x) || null, items: e(f) }) }), u = await s.json().catch(() => null);
      if (s.redirected || s.status === 401 || s.status === 403) throw new Error("Your session expired. Keep this tab open and sign in again.");
      if (!s.ok)
        throw s.status === 409 && o(ce, !0), new Error((u == null ? void 0 : u.message) || ((t = u == null ? void 0 : u.violations) == null ? void 0 : t.map((F) => F.title || F.message).join(" ")) || (u == null ? void 0 : u.detail) || "Navigation could not be saved.");
      if (!Zt(u == null ? void 0 : u.items) || !Number.isSafeInteger(u.version) || u.version < e(X) || u.homepageId !== null && typeof u.homepageId != "string")
        throw new Error("The server could not confirm the save. Your changes are still here.");
      o(f, u.items), o(x, u.homepageId || "", !0), o(X, u.version, !0), o(Ze, JSON.stringify({ homepageId: u.homepageId || null, items: u.items }), !0), o(V, "Saved. Your site navigation is up to date.");
    } catch (s) {
      o(J, s.name === "AbortError" ? "The request took too long. Your changes are still here. Check the saved version before retrying." : s.message, !0), await Ye(), (n = e(De)) == null || n.focus();
    } finally {
      clearTimeout(a), K = null, o(v, !1);
    }
  }
  Xt(() => {
    var t;
    window.location.hash === "#homepage" && (le == null || le.focus()), window.location.hash === "#add-to-menu" && ((t = e(Y) && !e(O) ? Ee : Ae) == null || t.focus());
    const a = (n) => {
      e(ie) && (n.preventDefault(), n.returnValue = "");
    };
    return window.addEventListener("beforeunload", a), () => {
      window.removeEventListener("beforeunload", a), K == null || K.abort();
    };
  });
  var aa = Mn(), ta = i(c(aa), 2), na = c(ta), ia = c(na);
  {
    var $a = (a) => {
      var t = en();
      S(() => h(t, "href", r.menuCandidateEditUrl)), b(a, t);
    };
    U(ia, (a) => {
      r.menuCandidateEditUrl && a($a);
    });
  }
  var et = i(ia, 2), at = i(na, 2), Oe = c(at);
  let ra;
  var tt = D(Oe, !0), je = i(Oe), nt = D(je, !0), la = i(ta, 2);
  {
    var it = (a) => {
      var t = tn(), n = c(t), s = D(n, !0), u = i(n);
      {
        var F = (j) => {
          var L = an(), W = i(Wt(L)), Be = i(W);
          E("click", W, Wa), E("click", Be, () => window.location.reload()), b(j, L);
        };
        U(u, (j) => {
          e(ce) && j(F);
        });
      }
      ue(t, (j) => o(De, j), () => e(De)), S(() => A(s, e(J))), b(a, t);
    };
    U(la, (a) => {
      e(J) && a(it);
    });
  }
  var oa = i(la, 2);
  {
    var rt = (a) => {
      var t = rn(), n = c(t), s = D(n, !0), u = i(n);
      {
        var F = (j) => {
          var L = nn();
          ue(L, (W) => o(Ce, W), () => e(Ce)), S(() => L.disabled = e(v)), E("click", L, Ha), b(j, L);
        };
        U(u, (j) => {
          e(z) && j(F);
        });
      }
      S(() => A(s, e(V))), b(a, t);
    };
    U(oa, (a) => {
      e(V) && a(rt);
    });
  }
  var Ne = i(oa, 2), sa = c(Ne), lt = c(sa), ot = i(sa, 2), da = c(ot), H = i(da, 2), Pe = c(H);
  Pe.value = Pe.__value = "";
  var ua = i(Pe);
  {
    var st = (a) => {
      var t = Ue(), n = D(t), s = {};
      S(() => {
        var u;
        A(n, `${(((u = e(ge)) == null ? void 0 : u.label) || "Unavailable page") ?? ""} — not currently published`), s !== (s = e(x)) && (t.value = (t.__value = s) ?? "");
      }), b(a, t);
    }, dt = B(() => e(x) && !R.some((a) => a.id === e(x)));
    U(ua, (a) => {
      e(dt) && a(st);
    });
  }
  var ut = i(ua);
  Te(ut, 17, () => R, He, (a, t) => {
    var n = Ue(), s = D(n, !0), u = {};
    S(() => {
      A(s, e(t).label), u !== (u = e(t).id) && (n.value = (n.__value = u) ?? "");
    }), b(a, n);
  }), ue(H, (a) => le = a, () => le), Je(H);
  var va = i(H, 2);
  {
    var vt = (a) => {
      var t = Va(), n = D(t, !0);
      S(() => A(n, r.homepageCandidateMessage)), b(a, t);
    };
    U(va, (a) => {
      r.homepageCandidateMessage && a(vt);
    });
  }
  var ca = i(va, 2);
  {
    var ct = (a) => {
      var t = ln(), n = D(t);
      S(() => A(n, `Save navigation to make ${N.label ?? ""} your homepage.`)), b(a, t);
    }, pt = (a) => {
      var t = on();
      b(a, t);
    }, gt = (a) => {
      var t = sn();
      b(a, t);
    };
    U(ca, (a) => {
      var t;
      N && e(x) === N.id && e(ie) ? a(ct) : e(x) && !((t = e(ge)) != null && t.url) ? a(pt, 1) : e(x) || a(gt, 2);
    });
  }
  var bt = i(ca, 2), pa = c(bt);
  {
    var ht = (a) => {
      var t = dn();
      S(() => h(t, "href", e(ge).editUrl)), b(a, t);
    };
    U(pa, (a) => {
      var t;
      (t = e(ge)) != null && t.editUrl && a(ht);
    });
  }
  var ft = i(pa), mt = i(Ne, 2), be = c(mt), ga = c(be), ba = i(ga, 2), ha = c(ba);
  {
    var _t = (a) => {
      var t = un(), n = D(t, !0);
      S(() => A(n, r.menuCandidateMessage)), b(a, t);
    }, yt = (a) => {
      var t = vn(), n = c(t), s = D(n);
      S(() => {
        h(n, "href", "#" + d + "-item-" + e(Le).id), A(s, `Find ${e(Le).label ?? ""} in this menu`);
      }), b(a, t);
    }, kt = (a) => {
      var t = cn(), n = D(t);
      S(() => A(n, `Add ${T.label ?? ""}, then save navigation to show it on your site.`)), b(a, t);
    };
    U(ha, (a) => {
      r.menuCandidateMessage ? a(_t) : e(Le) ? a(yt, 1) : T && e(Y) === "page:" + T.id && a(kt, 2);
    });
  }
  var fa = i(ha, 2), he = i(fa, 2), Q = i(he, 2), we = c(Q);
  we.value = we.__value = "";
  var xt = i(we);
  Te(xt, 17, () => e($e), He, (a, t) => {
    var n = Ue(), s = D(n), u = {};
    S(() => {
      A(s, `${e(t).label ?? ""} · ${e(t).type ?? ""}${e(t).url ? "" : " · not published"}`), u !== (u = e(t).type + ":" + e(t).id) && (n.value = n.__value = u);
    }), b(a, n);
  }), ue(Q, (a) => Ee = a, () => Ee), Je(Q);
  var ma = i(Q, 2), _a = i(ba, 2), ya = c(_a), fe = i(ya, 2), ka = i(fe, 2), me = i(ka), xa = i(me, 2), Ma = i(_a, 2), Sa = c(Ma), _e = i(Sa), Ia = i(_e, 2), Mt = i(Ma, 2);
  {
    var St = (a) => {
      var t = Va(), n = D(t);
      S(() => A(n, `This menu has reached its limit of ${ze} items.`)), b(a, t);
    };
    U(Mt, (a) => {
      e(O) && a(St);
    });
  }
  ue(be, (a) => Ae = a, () => Ae);
  var Ta = i(be, 2), Ua = c(Ta), Ca = c(Ua), It = i(c(Ca)), Tt = i(Ca), Ut = D(Tt), Aa = i(Ua, 4);
  {
    var Ct = (a) => {
      var t = pn();
      b(a, t);
    };
    U(Aa, (a) => {
      e(ne).length || a(Ct);
    });
  }
  var At = i(Aa, 2);
  Te(At, 21, () => e(ne), (a) => a.id, (a, t) => {
    const n = B(() => Ja(e(t)));
    var s = xn();
    let u, F;
    var j = c(s), L = c(j), W = i(L, 2), Be = D(W, !0), Ea = i(W, 2);
    {
      var Et = (l) => {
        var M = gn();
        b(l, M);
      }, Dt = (l) => {
        var M = bn();
        b(l, M);
      }, Lt = B(() => {
        var l;
        return !["url", "group"].includes(e(t).type) && !((l = e(n)) != null && l.url);
      });
      U(Ea, (l) => {
        e(t).breadcrumbOnly ? l(Et) : e(Lt) && l(Dt, 1);
      });
    }
    var Rt = i(Ea, 2), ye = c(Rt), ke = i(ye, 2), xe = i(ke, 2), Da = i(j, 2), La = c(Da), Ve = i(c(La)), Ot = i(La, 2), Z = i(c(Ot));
    Te(Z, 21, () => $t(e(f), e(t).id), He, (l, M) => {
      var P = Ue(), oe = D(P, !0), se = {};
      S(() => {
        A(oe, e(M).label), se !== (se = e(M).id) && (P.value = (P.__value = se) ?? "");
      }), b(l, P);
    });
    var Me;
    Je(Z);
    var Ra = i(Da, 2), Fe = c(Ra), Oa = i(Ra, 2);
    {
      var jt = (l) => {
        var M = hn();
        b(l, M);
      };
      U(Oa, (l) => {
        e(t).breadcrumbOnly && e(t).children.length && l(jt);
      });
    }
    var ja = i(Oa, 2);
    {
      var Nt = (l) => {
        var M = fn(), P = i(c(M));
        S(() => {
          Ba(P, e(t).target), P.disabled = e(v);
        }), E("input", P, (oe) => Re(e(t).id, { target: oe.currentTarget.value })), b(l, M);
      }, Pt = (l) => {
        var M = _n(), P = c(M), oe = i(P);
        {
          var se = (re) => {
            var de = mn();
            S(() => h(de, "href", e(n).editUrl)), b(re, de);
          };
          U(oe, (re) => {
            var de;
            (de = e(n)) != null && de.editUrl && re(se);
          });
        }
        S(() => {
          var re;
          return A(P, ((re = e(n)) == null ? void 0 : re.label) || "Destination no longer available");
        }), b(l, M);
      };
      U(ja, (l) => {
        e(t).type === "url" ? l(Nt) : e(t).type !== "group" && l(Pt, 1);
      });
    }
    var Na = i(ja, 2);
    {
      var wt = (l) => {
        var M = yn();
        b(l, M);
      }, Bt = B(() => {
        var l;
        return !["url", "group"].includes(e(t).type) && !((l = e(n)) != null && l.url) && e(t).children.length;
      });
      U(Na, (l) => {
        e(Bt) && l(wt);
      });
    }
    var Vt = i(Na, 2);
    {
      var Ft = (l) => {
        var M = kn();
        b(l, M);
      };
      U(Vt, (l) => {
        e(t).type === "group" && !e(t).children.length && l(Ft);
      });
    }
    S((l, M) => {
      h(s, "id", d + "-item-" + e(t).id), u = wa(s, 1, "navigation-item", null, u, { "drop-target": e(te) === e(t).id, "being-dragged": e(G) === e(t).id }), F = Yt(s, "", F, { "--menu-depth": e(t).depth }), h(L, "draggable", !e(v)), L.disabled = e(v), h(L, "aria-label", "Drag " + e(t).label + " to reorder"), A(Be, e(t).type === "url" ? "Custom link" : e(t).type === "group" ? "Heading" : e(t).type), h(ye, "aria-label", "Move " + e(t).label + " up"), ye.disabled = l, h(ke, "aria-label", "Move " + e(t).label + " down"), ke.disabled = M, h(xe, "title", e(t).children.length ? "Remove item and its submenu" : "Remove item"), h(xe, "aria-label", "Remove " + e(t).label + (e(t).children.length ? " and its submenu" : "")), xe.disabled = e(v), Ba(Ve, e(t).label), Ve.disabled = e(v), Z.disabled = e(v), Me !== (Me = e(t).parentId || "") && (Z.value = (Z.__value = Me) ?? "", Ht(Z, Me)), qt(Fe, e(t).breadcrumbOnly === !0), Fe.disabled = e(v);
    }, [() => e(v) || !ea(e(t), -1), () => e(v) || !ea(e(t), 1)]), ve("dragover", s, (l) => {
      e(G) && e(G) !== e(t).id && (l.preventDefault(), o(te, e(t).id, !0));
    }), ve("dragleave", s, () => {
      e(te) === e(t).id && o(te, null);
    }), ve("drop", s, (l) => Qa(l, e(t))), ve("dragstart", L, (l) => Ka(l, e(t).id)), ve("dragend", L, () => {
      o(G, null), o(te, null);
    }), E("click", ye, () => w(qe(e(f), e(t).id, -1))), E("click", ke, () => w(qe(e(f), e(t).id, 1))), E("click", xe, () => Ya(e(t))), E("input", Ve, (l) => Re(e(t).id, { label: l.currentTarget.value })), E("change", Z, (l) => Ga(e(t), l.currentTarget.value)), E("change", Fe, (l) => Re(e(t).id, { breadcrumbOnly: l.currentTarget.checked ? !0 : void 0 })), b(a, s);
  }), S((a, t) => {
    h(et, "href", r.siteUrl), ra = wa(Oe, 1, "", null, ra, { unsaved: e(ie) }), A(tt, e(v) ? "Saving…" : e(ie) ? "Unsaved changes" : "All changes saved"), je.disabled = e(v) || e(ce) || !e(ie), A(nt, e(v) ? "Saving…" : "Save navigation"), h(Ne, "aria-labelledby", I + "-heading"), h(lt, "id", I + "-heading"), h(da, "for", I), h(H, "id", I), H.disabled = e(v), h(ft, "href", r.createPageUrl), h(be, "aria-labelledby", d + "-add-heading"), h(ga, "id", d + "-add-heading"), h(fa, "for", m), he.disabled = e(v), h(Q, "id", m), Q.disabled = e(v) || e(O), ma.disabled = e(v) || e(O) || !e(Y), h(ya, "for", y + "-label"), h(fe, "id", y + "-label"), fe.disabled = e(v) || e(O), h(ka, "for", y), h(me, "id", y), me.disabled = e(v) || e(O), xa.disabled = a, h(Sa, "for", y + "-group"), h(_e, "id", y + "-group"), _e.disabled = e(v) || e(O), Ia.disabled = t, h(Ta, "aria-labelledby", d + "-menu-heading"), h(It, "id", d + "-menu-heading"), A(Ut, `${e(ne).length ?? ""} ${e(ne).length === 1 ? "item" : "items"}`);
  }, [() => e(v) || e(O) || !e($).trim() || !e(ee).trim(), () => e(v) || e(O) || !e(ae).trim()]), E("click", je, Za), E("change", H, () => {
    o(V, ""), o(J, ""), o(z, null);
  }), Pa(H, () => e(x), (a) => o(x, a)), E("input", he, () => {
    o(Y, "");
  }), Se(he, () => e(pe), (a) => o(pe, a)), Pa(Q, () => e(Y), (a) => o(Y, a)), E("click", ma, qa), Se(fe, () => e($), (a) => o($, a)), Se(me, () => e(ee), (a) => o(ee, a)), E("click", xa, Xa), Se(_e, () => e(ae), (a) => o(ae, a)), E("click", Ia, za), b(p, aa), Gt();
}
Qt(["click", "change", "input"]);
export {
  Cn as default
};
