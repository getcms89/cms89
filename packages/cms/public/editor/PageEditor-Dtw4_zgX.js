var Ds = Object.defineProperty;
var $r = (o) => {
  throw TypeError(o);
};
var Us = (o, t, i) => t in o ? Ds(o, t, { enumerable: !0, configurable: !0, writable: !0, value: i }) : o[t] = i;
var en = (o, t, i) => Us(o, typeof t != "symbol" ? t + "" : t, i), Qa = (o, t, i) => t.has(o) || $r("Cannot " + i);
var Ut = (o, t, i) => (Qa(o, t, "read from private field"), i ? i.call(o) : t.get(o)), na = (o, t, i) => t.has(o) ? $r("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(o) : t.set(o, i), $a = (o, t, i, a) => (Qa(o, t, "write to private field"), a ? a.call(o, i) : t.set(o, i), i), tn = (o, t, i) => (Qa(o, t, "access private method"), i);
import { p as Zt, i as w, a as Ta, s as E, b as Ls, c as u, d as Et, e as zt, f as v, g as Ft, t as sa, h as ar, j as ia, k as Os } from "./disclose-version-EelCp4jS.js";
import { b as Ge, a as ka, o as rr } from "./index-client-CgL0YA9m.js";
import { e as fn, u as Ht, r as js, t as zs, d as St, p as Tt, a as oa, g as e, s, c as k, b as r, f as x, h as P, i as R, j as Ct, k as m, l as J, m as Ze, o as j, n as Gt, q as ht, v as xt, w as Ns, $ as Bs, x as pa } from "./main-DjWZs5Hv.js";
import { k as an, M as er } from "./MediaLibrary-nfoReOxc.js";
import { p as we } from "./props-B0mcWBEh.js";
import { s as Ms, R as qs, a as rn, P as Fs, G as Vs } from "./GalleryDialog-CQpjd8QT.js";
import { e as Rt, i as Vt } from "./each-ombg8uRd.js";
import { i as nr, a as Ks } from "./image-policy-dzrPpgfP.js";
function nn(o, t, i) {
  fn(() => {
    var a = Ht(() => t(o, i == null ? void 0 : i()) || {});
    if (a != null && a.destroy)
      return () => a.destroy();
  });
}
var jt, Yt, la, xa, gn;
const Sa = class Sa {
  constructor(t) {
    na(this, xa);
    na(this, jt, /* @__PURE__ */ new WeakMap());
    na(this, Yt);
    na(this, la);
    $a(this, la, t);
  }
  observe(t, i) {
    var a = Ut(this, jt).get(t) || /* @__PURE__ */ new Set();
    return a.add(i), Ut(this, jt).set(t, a), tn(this, xa, gn).call(this).observe(t, Ut(this, la)), () => {
      var d = Ut(this, jt).get(t);
      d.delete(i), d.size === 0 && (Ut(this, jt).delete(t), Ut(this, Yt).unobserve(t));
    };
  }
};
jt = new WeakMap(), Yt = new WeakMap(), la = new WeakMap(), xa = new WeakSet(), gn = function() {
  return Ut(this, Yt) ?? $a(this, Yt, new ResizeObserver((t) => {
    for (var i of t) {
      Sa.entries.set(i.target, i);
      for (var a of Ut(this, jt).get(i.target) || [])
        a(i);
    }
  }));
}, en(Sa, "entries", /* @__PURE__ */ new WeakMap());
let tr = Sa;
var Js = new tr({ box: "border-box" });
function sn(o, t, i) {
  var a = Js.observe(o, () => i(o[t]));
  fn(() => (Ht(() => i(o[t])), a));
}
function bn(o, t, i, a, d) {
  var l = () => {
    a(i[o]);
  };
  i.addEventListener(t, l), d ? js(() => {
    i[o] = d();
  }) : l(), (i === document.body || i === window || i === document) && zs(() => {
    i.removeEventListener(t, l);
  });
}
var Ws = v('<small class="svelte-15nd7o5"> </small>'), Ys = v('<small class="svelte-15nd7o5">Preview link active</small>'), Hs = v('<p class="form-alert" role="alert"> </p> <button type="button" class="text-link">Refresh publication status</button>', 1), Gs = v('<p class="settings-note" role="status">Loading publication status…</p>'), Zs = v('<p class="form-alert" role="alert"> </p>'), on = v('<p class="settings-note" role="status"> </p>'), Xs = v('<strong class="svelte-15nd7o5"> </strong>'), Qs = v('<p class="danger-text"> </p>'), $s = v('<p class="settings-note">A restore paused this schedule. Choose a future date and time to schedule your current draft.</p>'), ei = v('<p class="settings-note">This publication needs a new schedule. Check your draft and choose a future date and time.</p>'), ti = v('<p class="settings-note">This is due and goes live in a moment.</p>'), ai = v('<p class="settings-note">Your latest saved draft goes live at this time, including changes you save before then.</p>'), ri = v('<p class="settings-note">Save your draft to include your latest changes.</p>'), ni = v('<div class="publication-summary svelte-15nd7o5"><span> </span> <!> <p class="svelte-15nd7o5"><time> </time> </p></div> <!> <!> <!>', 1), si = v(`<p class="settings-note">Choose when this goes live. Your latest saved draft is published at that time, so you can keep editing
                until then.</p>`), ii = v('<button type="button" class="text-link">Cancel schedule</button>'), oi = v('<button type="button" class="text-link">Revoke link</button>'), li = v('<label class="svelte-15nd7o5">Preview link</label><input type="url" readonly="" class="svelte-15nd7o5"/> <p class="microcopy"> </p> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small">Copy link</button> <a class="text-link" target="_blank" rel="noopener noreferrer">Open shared preview ↗</a></div> <!>', 1), ci = v('<section id="publication" class="settings-section publication-panel svelte-15nd7o5" aria-label="Publication" tabindex="-1"><details class="svelte-15nd7o5"><summary class="svelte-15nd7o5"><span>Publication</span><!></summary> <!> <!> <!> <!> <label class="svelte-15nd7o5">Publish date and time</label> <input type="datetime-local" class="svelte-15nd7o5"/> <p class="microcopy"> </p> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small"> </button> <!></div> <div class="publication-sharing svelte-15nd7o5"><h3 class="svelte-15nd7o5">Share a draft preview</h3> <p class="microcopy">A read-only snapshot. Updating the link replaces it and revokes the previous link. Forms are disabled.</p> <label class="svelte-15nd7o5">Link expires after</label> <select class="svelte-15nd7o5"><option>1 day</option><option>7 days</option><option>30 days</option></select> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small"> </button><!></div> <!></div></details></section>');
function ui(o, t) {
  const i = Zt();
  Tt(t, !0);
  let a = we(t, "timezone", 3, "UTC"), d = we(t, "version", 3, 0), l = we(t, "changed", 3, !1), g = we(t, "disabled", 3, !1), T = we(t, "draftBlocked", 3, !1), I = we(t, "refresh", 3, 0), U = we(t, "focusRequest", 3, null), b = we(t, "onbusy", 3, () => {
  }), L = we(t, "onstate", 3, () => {
  }), p = we(t, "onfocused", 3, () => {
  }), z = m({ schedule: null, preview: null }), N = m(""), X = m(7), F = m(!1), ne = m(!1), re = m(""), D = m(""), Y = m(""), A = m(""), G = m(null), se = m(null), W = m(null), K = m(null), le = 0, H = J(() => e(z).schedule), fe = J(() => {
    var y;
    return ((y = e(H)) == null ? void 0 : y.status) === "scheduled" && Date.parse(e(H).at) <= Date.now();
  }), ge = J(() => {
    var y;
    return e(fe) ? "Due" : { scheduled: "Scheduled", paused: "Paused", failed: "Failed", processing: "Publishing" }[(y = e(H)) == null ? void 0 : y.status] ?? "Needs attention";
  }), be = J(() => {
    var y, O;
    return e(fe) || ((y = e(H)) == null ? void 0 : y.status) === "paused" || ((O = e(H)) == null ? void 0 : O.status) === "failed";
  });
  function V(y) {
    if (!y) return "";
    const O = new Intl.DateTimeFormat("en-CA", { timeZone: a(), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(y)), he = Object.fromEntries(O.map((Pe) => [Pe.type, Pe.value]));
    return he.year + "-" + he.month + "-" + he.day + "T" + he.hour + ":" + he.minute;
  }
  function M(y) {
    return new Intl.DateTimeFormat(void 0, { timeZone: a(), dateStyle: "medium", timeStyle: "short" }).format(new Date(y));
  }
  function Q(y) {
    var he, Pe, ye, Ye, ve;
    const O = y.schedule;
    ((O == null ? void 0 : O.revision) !== ((he = e(H)) == null ? void 0 : he.revision) || (O == null ? void 0 : O.at) !== ((Pe = e(H)) == null ? void 0 : Pe.at) || (O == null ? void 0 : O.status) !== ((ye = e(H)) == null ? void 0 : ye.status)) && r(N, Date.parse(O == null ? void 0 : O.at) > Date.now() ? V(O.at) : "", !0), ((Ye = y.preview) == null ? void 0 : Ye.url) !== ((ve = e(z).preview) == null ? void 0 : ve.url) && r(A, ""), r(z, y), L()(y);
  }
  async function ke() {
    const y = ++le;
    r(re, "");
    try {
      const O = await t.load();
      if (y !== le) return;
      Q(O), r(ne, !0);
    } catch (O) {
      y === le && r(re, O.message, !0);
    }
  }
  oa(() => (I(), Ht(ke), () => {
    ++le;
  })), oa(() => {
    var he;
    if (!U() || !e(ne)) return;
    const y = U().field === "share" ? e(K) : e(W), O = y && !y.disabled ? y : e(se);
    O == null || O.focus({ preventScroll: !0 }), (he = O == null ? void 0 : O.scrollIntoView) == null || he.call(O, { block: "nearest" }), Ht(p());
  });
  async function Fe() {
    var O, he, Pe, ye, Ye;
    const y = (O = e(z).preview) == null ? void 0 : O.url;
    if (y)
      try {
        await navigator.clipboard.writeText(y), ((he = e(z).preview) == null ? void 0 : he.url) === y && r(A, "Preview link copied.");
      } catch {
        if (((Pe = e(z).preview) == null ? void 0 : Pe.url) !== y) return;
        r(A, "Copy the selected link."), (ye = e(G)) == null || ye.focus(), (Ye = e(G)) == null || Ye.select();
      }
  }
  async function Ce(y) {
    var Pe;
    const O = y === "schedule" || y === "share";
    if (!e(ne) || e(F) || g() || O && T()) return;
    const he = ((Pe = e(H)) == null ? void 0 : Pe.revision) ?? null;
    r(F, !0), r(Y, ""), r(D, ""), b()(!0);
    try {
      const ye = O ? { action: y, version: await t.prepare(), at: e(N), days: Number(e(X)) } : { action: y, version: d() };
      (y === "schedule" || y === "cancel") && (ye.scheduleRevision = he);
      const Ye = await t.submit(ye);
      ++le, Q(Ye), r(D, { schedule: "Scheduled. Your latest saved draft goes live at that time.", cancel: "Schedule cancelled. Your draft is kept.", share: "Preview link is ready. Anyone with this link can read this saved version.", revoke: "The preview link has been revoked." }[y], !0);
    } catch (ye) {
      ye.scheduleConflict && (++le, Q({ ...e(z), schedule: ye.schedule })), r(Y, ye.message, !0);
    } finally {
      r(F, !1), b()(!1);
    }
  }
  var Ne = ci(), h = k(Ne), C = k(h), f = s(k(C));
  {
    var q = (y) => {
      var O = Ws(), he = j(O, !0);
      x(() => P(he, e(ge))), u(y, O);
    }, ue = (y) => {
      var O = Ys();
      u(y, O);
    };
    w(f, (y) => {
      e(H) ? y(q) : e(z).preview && y(ue, 1);
    });
  }
  var Je = s(C, 2);
  {
    var We = (y) => {
      var O = Hs(), he = Ze(O), Pe = j(he, !0), ye = s(he, 2);
      x(() => {
        P(Pe, e(re)), ye.disabled = g() || e(F);
      }), R("click", ye, ke), u(y, O);
    }, st = (y) => {
      var O = Gs();
      u(y, O);
    };
    w(Je, (y) => {
      e(re) ? y(We) : e(ne) || y(st, 1);
    });
  }
  var et = s(Je, 2);
  {
    var pe = (y) => {
      var O = Zs(), he = j(O, !0);
      x(() => P(he, e(Y))), u(y, O);
    };
    w(et, (y) => {
      e(Y) && y(pe);
    });
  }
  var Ve = s(et, 2);
  {
    var ie = (y) => {
      var O = on(), he = j(O, !0);
      x(() => P(he, e(D))), u(y, O);
    };
    w(Ve, (y) => {
      e(D) && y(ie);
    });
  }
  var de = s(Ve, 2);
  {
    var Me = (y) => {
      var O = ni(), he = Ze(O), Pe = k(he);
      let ye;
      var Ye = j(Pe, !0), ve = s(Pe, 2);
      {
        var tt = (Ee) => {
          var rt = Xs(), wt = j(rt, !0);
          x(() => P(wt, e(H).title)), u(Ee, rt);
        };
        w(ve, (Ee) => {
          e(H).title && Ee(tt);
        });
      }
      var Pt = s(ve, 2), ut = k(Pt), at = j(ut, !0), ce = s(ut), At = s(he, 2);
      {
        var Nt = (Ee) => {
          var rt = Qs(), wt = j(rt, !0);
          x(() => P(wt, e(H).error)), u(Ee, rt);
        };
        w(At, (Ee) => {
          e(H).error && Ee(Nt);
        });
      }
      var xe = s(At, 2);
      {
        var _t = (Ee) => {
          var rt = $s();
          u(Ee, rt);
        }, ca = (Ee) => {
          var rt = ei();
          u(Ee, rt);
        }, ua = (Ee) => {
          var rt = ti();
          u(Ee, rt);
        }, da = (Ee) => {
          var rt = ai();
          u(Ee, rt);
        };
        w(xe, (Ee) => {
          e(H).status === "paused" ? Ee(_t) : e(H).status === "failed" ? Ee(ca, 1) : e(fe) ? Ee(ua, 2) : Ee(da, -1);
        });
      }
      var Bt = s(xe, 2);
      {
        var Ca = (Ee) => {
          var rt = ri();
          u(Ee, rt);
        };
        w(Bt, (Ee) => {
          !e(be) && l() && Ee(Ca);
        });
      }
      x((Ee) => {
        ye = Et(Pe, 1, "badge", null, ye, { "badge-draft": e(H).status === "paused" || e(H).status === "failed" }), P(Ye, e(ge)), E(ut, "datetime", e(H).at), P(at, Ee), P(ce, ` · ${a() ?? ""}`);
      }, [() => M(e(H).at)]), u(y, O);
    }, me = (y) => {
      var O = si();
      u(y, O);
    };
    w(de, (y) => {
      e(H) ? y(Me) : e(ne) && y(me, 1);
    });
  }
  var Ue = s(de, 2), _e = s(Ue, 2);
  Ge(_e, (y) => r(W, y), () => e(W));
  var B = s(_e, 2), Z = j(B), Le = s(B, 2), qe = k(Le), Oe = j(qe, !0), Qe = s(qe, 2);
  {
    var pt = (y) => {
      var O = ii();
      x(() => O.disabled = g() || e(F)), R("click", O, () => Ce("cancel")), u(y, O);
    };
    w(Qe, (y) => {
      e(H) && y(pt);
    });
  }
  var mt = s(Le, 2), It = s(k(mt), 4), ft = s(It, 2), Lt = k(ft);
  Lt.value = Lt.__value = 1;
  var ot = s(Lt);
  ot.value = ot.__value = 7;
  var _ = s(ot);
  _.value = _.__value = 30, Ge(ft, (y) => r(K, y), () => e(K)), Ta(ft);
  var ae = s(ft, 2), De = k(ae), Ie = j(De, !0), gt = s(De);
  {
    var bt = (y) => {
      var O = oi();
      x(() => O.disabled = g() || e(F)), R("click", O, () => Ce("revoke")), u(y, O);
    };
    w(gt, (y) => {
      e(z).preview && y(bt);
    });
  }
  var yt = s(ae, 2);
  {
    var je = (y) => {
      var O = li(), he = Ze(O), Pe = s(he);
      Ge(Pe, (ce) => r(G, ce), () => e(G));
      var ye = s(Pe, 2), Ye = j(ye), ve = s(ye, 2), tt = k(ve), Pt = s(tt, 2), ut = s(ve, 2);
      {
        var at = (ce) => {
          var At = on(), Nt = j(At, !0);
          x(() => P(Nt, e(A))), u(ce, At);
        };
        w(ut, (ce) => {
          e(A) && ce(at);
        });
      }
      x((ce) => {
        E(he, "for", i + "-link"), E(Pe, "id", i + "-link"), zt(Pe, e(z).preview.url), P(Ye, `Expires ${ce ?? ""}.`), tt.disabled = g() || e(F), E(Pt, "href", e(z).preview.url);
      }, [() => M(e(z).preview.expiresAt)]), R("click", Pe, (ce) => ce.currentTarget.select()), R("click", tt, Fe), u(y, O);
    };
    w(yt, (y) => {
      e(z).preview && y(je);
    });
  }
  Ge(Ne, (y) => r(se, y), () => e(se)), x(() => {
    E(Ue, "for", i + "-at"), E(_e, "id", i + "-at"), _e.disabled = !e(ne) || g() || e(F) || T(), P(Z, `Times use ${a() ?? ""}.`), qe.disabled = !e(ne) || g() || e(F) || T() || !e(N), P(Oe, e(be) ? "Schedule again" : e(H) ? "Change time" : "Schedule"), E(It, "for", i + "-days"), E(ft, "id", i + "-days"), ft.disabled = !e(ne) || g() || e(F) || T(), De.disabled = !e(ne) || g() || e(F) || T(), P(Ie, e(z).preview ? "Update preview link" : "Create preview link");
  }), ka(_e, () => e(N), (y) => r(N, y)), R("click", qe, () => Ce("schedule")), Ls(ft, () => e(X), (y) => r(X, y)), R("click", De, () => Ce("share")), u(o, Ne), Ct();
}
St(["click"]);
var di = v('<button type="button" class="button button-secondary button-small">Close settings</button>'), vi = v('<button type="button"> </button>'), fi = v('<p class="microcopy">Add headings to navigate your document.</p>'), gi = v('<div class="writing-settings-heading"><div role="group" aria-label="Document panel"><button type="button">Settings</button> <button type="button"> </button></div> <!></div> <div class="writing-settings-body"><!></div> <nav class="writing-settings-body" aria-label="Document outline"></nav>', 1), bi = v('<dialog class="writing-settings"><!></dialog>'), hi = v('<aside class="writing-settings" tabindex="-1"><!></aside>');
function pi(o, t) {
  Tt(t, !0);
  const i = (b) => {
    var L = gi(), p = Ze(L), z = k(p), N = k(z), X = s(N, 2), F = j(X), ne = s(z, 2);
    {
      var re = (G) => {
        var se = di();
        R("click", se, function(...W) {
          var K;
          (K = t.onclose) == null || K.apply(this, W);
        }), u(G, se);
      };
      w(ne, (G) => {
        t.compact && G(re);
      });
    }
    var D = s(p, 2), Y = k(D);
    Ms(Y, () => t.children);
    var A = s(D, 2);
    Rt(A, 21, () => t.outline, Vt, (G, se) => {
      var W = vi();
      let K;
      var le = j(W, !0);
      x(() => {
        K = Et(W, 1, "outline-item", null, K, { subheading: e(se).level > 2 }), P(le, e(se).title);
      }), R("click", W, () => t.onjump(e(se).pos)), u(G, W);
    }, (G) => {
      var se = fi();
      u(G, se);
    }), x(() => {
      E(N, "aria-pressed", !a()), E(X, "aria-pressed", a()), P(F, `Outline${t.outline.length ? " · " + t.outline.length : ""}`), E(D, "hidden", a()), E(A, "hidden", !a());
    }), R("click", N, () => a(!1)), R("click", X, () => a(!0)), u(b, L);
  };
  let a = we(t, "showOutline", 15, !1);
  function d(b) {
    const L = document.activeElement;
    return b.showModal(), { destroy() {
      b.close(), L != null && L.isConnected && L.focus({ preventScroll: !0 });
    } };
  }
  function l(b) {
    function L() {
      const z = window.innerHeight - b.getBoundingClientRect().top - 12;
      b.style.maxHeight = Math.max(180, Math.floor(z)) + "px";
    }
    const p = new ResizeObserver(L);
    return p.observe(b.closest(".block-editor-shell")), window.addEventListener("scroll", L), window.addEventListener("resize", L), L(), { destroy() {
      p.disconnect(), window.removeEventListener("scroll", L), window.removeEventListener("resize", L);
    } };
  }
  var g = Ft(), T = Ze(g);
  {
    var I = (b) => {
      var L = bi(), p = k(L);
      i(p), nn(L, (z) => d == null ? void 0 : d(z)), x(() => E(L, "aria-label", t.label)), Gt("cancel", L, function(...z) {
        var N;
        (N = t.onclose) == null || N.apply(this, z);
      }), u(b, L);
    }, U = (b) => {
      var L = hi(), p = k(L);
      i(p), nn(L, (z) => l == null ? void 0 : l(z)), x(() => E(L, "aria-label", t.label)), u(b, L);
    };
    w(T, (b) => {
      t.compact ? b(I) : b(U, -1);
    });
  }
  u(o, g), Ct();
}
St(["click"]);
var mi = v('<small class="svelte-ljisg"> </small>'), yi = v('<small class="svelte-ljisg">Review unavailable</small>'), _i = v('<p role="status" class="svelte-ljisg">Reviewing your saved draft…</p>'), wi = v('<p class="form-alert svelte-ljisg" role="alert"> </p>'), ki = v('<p class="svelte-ljisg">The draft has changed since this review. Choose <strong>Review draft</strong> for updated feedback.</p>'), xi = v('<p class="settings-note svelte-ljisg" role="status"> </p>'), Si = v('<button type="button" class="text-link svelte-ljisg">Find passage</button> <!>', 1), Ti = v('<li class="svelte-ljisg"><blockquote class="svelte-ljisg"> </blockquote> <p class="svelte-ljisg"> </p> <p class="svelte-ljisg"><strong>Suggestion</strong> </p> <!></li>'), Ci = v('<ol class="svelte-ljisg"></ol>'), Ii = v('<p class="svelte-ljisg"> </p>'), Pi = v("<!> <!>", 1), Ai = v('<details class="draft-review svelte-ljisg"><summary class="svelte-ljisg">Editorial review <!> <!></summary> <!> <!> <!></details>');
function Ei(o, t) {
  Tt(t, !0);
  let i = we(t, "busy", 15, !1), a = m(null), d = m(""), l = m(!1), g = m(!1), T = m(!1), I = m(null), U = J(() => t.version > 0), b = J(() => e(a) && (e(a).version !== t.version || t.changed || e(T)));
  function L(D, Y = null) {
    const A = D == null ? void 0 : D.review;
    if (A === null && Y === null) return null;
    if (!Number.isSafeInteger(A == null ? void 0 : A.version) || A.version < 1 || Y !== null && A.version !== Y || !Array.isArray(A.findings) || !A.findings.every((G) => G && ["quote", "reason", "suggestion"].every((se) => typeof G[se] == "string")))
      throw new Error("The review service returned unreadable feedback. Please retry.");
    return A;
  }
  oa(() => {
    if (!e(U) || e(g)) return;
    let D = !0;
    return t.request("GET").then((Y) => {
      D && !e(g) && r(a, L(Y));
    }).catch((Y) => {
      D && !e(g) && p(Y);
    }), () => {
      D = !1;
    };
  });
  function p(D) {
    if (D.status === 404) {
      t.onunavailable();
      return;
    }
    r(d, D.message, !0), D.draftChanged && r(T, !0);
  }
  async function z(D, Y) {
    r(I, null);
    const A = await t.locate(D.quote, e(a).version);
    A === "missing" ? r(I, { index: Y, text: "This quote could not be matched to a passage in the editor." }, !0) : A === "multiple" && r(I, { index: Y, text: "This quote appears in more than one place in the draft." }, !0);
  }
  async function N() {
    if (!i()) {
      i(!0), r(g, !0), r(d, ""), r(I, null), r(l, !0);
      try {
        const D = await t.prepare();
        r(a, L(await t.request("POST", { version: D }), D)), r(T, !1);
      } catch (D) {
        p(D);
      } finally {
        i(!1);
      }
    }
  }
  var X = { run: N }, F = Ft(), ne = Ze(F);
  {
    var re = (D) => {
      var Y = Ai(), A = k(Y), G = s(k(A));
      {
        var se = (M) => {
          var Q = mi(), ke = j(Q);
          x(() => P(ke, `Version ${e(a).version ?? ""}${e(b) ? " · Out of date" : ""}`)), u(M, Q);
        };
        w(G, (M) => {
          e(a) && M(se);
        });
      }
      var W = s(G, 2);
      {
        var K = (M) => {
          var Q = yi();
          u(M, Q);
        };
        w(W, (M) => {
          e(d) && M(K);
        });
      }
      var le = s(A, 2);
      {
        var H = (M) => {
          var Q = _i();
          u(M, Q);
        };
        w(le, (M) => {
          i() && M(H);
        });
      }
      var fe = s(le, 2);
      {
        var ge = (M) => {
          var Q = wi(), ke = j(Q, !0);
          x(() => P(ke, e(d))), u(M, Q);
        };
        w(fe, (M) => {
          e(d) && M(ge);
        });
      }
      var be = s(fe, 2);
      {
        var V = (M) => {
          var Q = Pi(), ke = Ze(Q);
          {
            var Fe = (C) => {
              var f = ki();
              u(C, f);
            };
            w(ke, (C) => {
              e(b) && C(Fe);
            });
          }
          var Ce = s(ke, 2);
          {
            var Ne = (C) => {
              var f = Ci();
              Rt(f, 21, () => e(a).findings, Vt, (q, ue, Je) => {
                var We = Ti(), st = k(We), et = j(st, !0), pe = s(st, 2), Ve = j(pe, !0), ie = s(pe, 2), de = s(k(ie)), Me = s(ie, 2);
                {
                  var me = (Ue) => {
                    var _e = Si(), B = Ze(_e), Z = s(B, 2);
                    {
                      var Le = (qe) => {
                        var Oe = xi(), Qe = j(Oe, !0);
                        x(() => P(Qe, e(I).text)), u(qe, Oe);
                      };
                      w(Z, (qe) => {
                        var Oe;
                        ((Oe = e(I)) == null ? void 0 : Oe.index) === Je && qe(Le);
                      });
                    }
                    R("click", B, () => z(e(ue), Je)), u(Ue, _e);
                  };
                  w(Me, (Ue) => {
                    !e(b) && !i() && t.locate && Ue(me);
                  });
                }
                x(() => {
                  P(et, e(ue).quote), P(Ve, e(ue).reason), P(de, ` ${e(ue).suggestion ?? ""}`);
                }), u(q, We);
              }), u(C, f);
            }, h = (C) => {
              var f = Ii(), q = j(f);
              x(() => P(q, `No suggestions for version ${e(a).version ?? ""}.`)), u(C, f);
            };
            w(Ce, (C) => {
              e(a).findings.length ? C(Ne) : C(h, -1);
            });
          }
          u(M, Q);
        };
        w(be, (M) => {
          e(a) && M(V);
        });
      }
      bn("open", "toggle", Y, (M) => r(l, M), () => e(l)), u(D, Y);
    };
    w(ne, (D) => {
      (e(a) || i() || e(d)) && D(re);
    });
  }
  return u(o, F), Ct(X);
}
St(["click"]);
var Ri = v("<option> </option>"), Di = v("<label>Browser draft</label> <select></select>", 1), Ui = v("<p> </p>"), Li = v('<section class="recovery-banner" aria-label="Local draft recovery"><strong> </strong> <p><!>Restore a browser copy to review it before saving.</p> <!> <!> <div><button class="button button-small" type="button">Restore local draft</button> <button class="button button-secondary button-small" type="button">Download local copy</button> <button class="button button-secondary button-small" type="button">Discard local copy</button> <button class="text-link" type="button">Continue editing</button></div></section>'), Oi = v('<section class="recovery-banner" aria-label="Review recovered draft"><strong>Reviewing your browser copy</strong> <p>Autosave resumes when you save this draft.<!></p> <div><button class="button button-small" type="button">Save recovered draft</button><button class="button button-secondary button-small" type="button">Review saved version</button></div></section>'), ji = v('<button class="button button-secondary button-small" type="button">Review browser drafts</button>');
function zi(o, t) {
  Tt(t, !0);
  function i(I) {
    const U = Date.parse(I.time), b = I.draft.title.trim() || "Untitled " + t.contentLabel;
    return Number.isFinite(U) ? b + " · " + new Date(U).toLocaleString() : b;
  }
  var a = Ft(), d = Ze(a);
  {
    var l = (I) => {
      var U = Li(), b = k(U), L = j(b, !0), p = s(b, 2), z = k(p);
      {
        var N = (W) => {
          var K = sa();
          x(() => P(K, `The editor shows the saved ${t.contentLabel ?? ""}.`)), u(W, K);
        };
        w(z, (W) => {
          t.savedVersion && W(N);
        });
      }
      var X = s(p, 2);
      {
        var F = (W) => {
          var K = Di(), le = Ze(K), H = s(le, 2);
          Rt(H, 21, () => t.recoveryCopies, (ge) => ge.key, (ge, be) => {
            var V = Ri(), M = j(V, !0), Q = {};
            x((ke) => {
              P(M, ke), Q !== (Q = e(be)) && (V.value = (V.__value = Q) ?? "");
            }, [() => i(e(be))]), u(ge, V);
          });
          var fe;
          Ta(H), x(() => {
            E(le, "for", t.idPrefix + "-recovery-copy"), E(H, "id", t.idPrefix + "-recovery-copy"), H.disabled = t.restoring, fe !== (fe = t.recovery) && (H.value = (H.__value = fe) ?? "", ar(H, fe));
          }), R("change", H, (ge) => t.onselect(t.recoveryCopies[ge.currentTarget.selectedIndex])), u(W, K);
        };
        w(X, (W) => {
          t.recoveryCopies.length > 1 && W(F);
        });
      }
      var ne = s(X, 2);
      {
        var re = (W) => {
          var K = Ui(), le = j(K);
          x(() => P(le, `The saved ${t.contentLabel ?? ""} has a different version.`)), u(W, K);
        };
        w(ne, (W) => {
          t.recovery.version !== t.savedVersion && W(re);
        });
      }
      var D = s(ne, 2), Y = k(D), A = s(Y, 2), G = s(A, 2), se = s(G, 2);
      x(() => {
        P(L, t.recoveryCopies.length > 1 ? "There are unsaved drafts on this browser." : "There is an unsaved draft on this browser."), Y.disabled = t.restoring, A.disabled = t.restoring, G.disabled = t.restoring, se.disabled = t.restoring;
      }), R("click", Y, function(...W) {
        var K;
        (K = t.onrestore) == null || K.apply(this, W);
      }), R("click", A, function(...W) {
        var K;
        (K = t.ondownload) == null || K.apply(this, W);
      }), R("click", G, function(...W) {
        var K;
        (K = t.ondiscard) == null || K.apply(this, W);
      }), R("click", se, function(...W) {
        var K;
        (K = t.oncontinue) == null || K.apply(this, W);
      }), u(I, U);
    }, g = (I) => {
      var U = Oi(), b = s(k(U), 2), L = s(k(b));
      {
        var p = (F) => {
          var ne = sa();
          x(() => P(ne, `Saving replaces server version ${t.savedVersion ?? ""} with the contents shown here.`)), u(F, ne);
        };
        w(L, (F) => {
          t.savedVersion && t.recoveryReview.version !== t.savedVersion && F(p);
        });
      }
      var z = s(b, 2), N = k(z), X = s(N);
      x(() => {
        N.disabled = t.saving || t.conflict, X.disabled = t.saving || t.conflict;
      }), R("click", N, function(...F) {
        var ne;
        (ne = t.onsave) == null || ne.apply(this, F);
      }), R("click", X, function(...F) {
        var ne;
        (ne = t.onreviewsaved) == null || ne.apply(this, F);
      }), u(I, U);
    }, T = (I) => {
      var U = ji();
      x(() => U.disabled = t.locked), R("click", U, function(...b) {
        var L;
        (L = t.onshowcopies) == null || L.apply(this, b);
      }), u(I, U);
    };
    w(d, (I) => {
      t.recovery ? I(l) : t.recoveryReview ? I(g, 1) : t.recoveryCopies.length && !t.dirty && !t.saving && !t.conflict && I(T, 2);
    });
  }
  u(o, a), Ct();
}
St(["change", "click"]);
var Ni = v('<p role="status"> </p>'), Bi = v("<strong> </strong> ·", 1), Mi = v('<h2 class="svelte-40q3by"> </h2> <!> <p>Publishing now saves your draft, makes it live straight away, and cancels the schedule.</p> <p><!> Scheduled for <time> </time> </p> <div class="publish-now-actions svelte-40q3by"><button type="button" class="button button-secondary button-small">Keep schedule</button> <button type="button" class="button button-small">Publish now and cancel schedule</button></div>', 1), qi = v('<dialog class="publish-now-dialog svelte-40q3by"><!></dialog>');
function Fi(o, t) {
  Tt(t, !0);
  let i = we(t, "dialog", 15);
  var a = qi(), d = k(a);
  {
    var l = (g) => {
      var T = Mi(), I = Ze(T), U = j(I), b = s(I, 2);
      {
        var L = (A) => {
          var G = Ni(), se = j(G, !0);
          x(() => P(se, t.proposal.message)), u(A, G);
        };
        w(b, (A) => {
          t.proposal.message && A(L);
        });
      }
      var p = s(b, 4), z = k(p);
      {
        var N = (A) => {
          var G = Bi(), se = Ze(G), W = j(se, !0);
          x(() => P(W, t.proposal.schedule.title)), u(A, G);
        };
        w(z, (A) => {
          t.proposal.schedule.title && A(N);
        });
      }
      var X = s(z, 2), F = j(X, !0), ne = s(X), re = s(p, 2), D = k(re), Y = s(D, 2);
      x((A) => {
        E(I, "id", t.idPrefix + "-publish-now-title"), P(U, `Publish this ${t.contentLabel ?? ""} now?`), E(X, "datetime", t.proposal.schedule.at), P(F, A), P(ne, ` · ${t.timezone ?? ""}`), Y.disabled = t.locked;
      }, [() => new Intl.DateTimeFormat(void 0, { timeZone: t.timezone, dateStyle: "medium", timeStyle: "short" }).format(new Date(t.proposal.schedule.at))]), R("click", D, () => i().close()), R("click", Y, function(...A) {
        var G;
        (G = t.onconfirm) == null || G.apply(this, A);
      }), u(g, T);
    };
    w(d, (g) => {
      t.proposal && g(l);
    });
  }
  Ge(a, (g) => i(g), () => i()), x(() => E(a, "aria-labelledby", t.idPrefix + "-publish-now-title")), u(o, a), Ct();
}
St(["click"]);
const Vi = /* @__PURE__ */ new Set(["paragraph", "heading", "codeBlock"]);
function qt(o) {
  return o.replace(/^[ \t\n\r\0\v]+|[ \t\n\r\0\v]+$/g, "");
}
function ma(...o) {
  return o.find((t) => typeof t == "string" && t !== "" && t !== "0") ?? "";
}
function Ki(o, t) {
  switch (o) {
    case "image":
      return ma(t.caption, t.alt, "[Image]");
    case "gallery":
      return (t.images ?? []).map((i) => ma(i.caption, i.alt, "[Image]")).join(`
`);
    case "file":
      return ma(t.title, t.name, "[PDF document]");
    case "video":
      return ma(t.caption, t.title, "[Video]");
    case "button":
      return qt(t.label);
    case "linkCard":
      return qt(qt(t.title) + `
` + qt(t.description));
    case "embed":
      return qt(t.url) === "" ? "" : qt(t.title);
    default:
      return null;
  }
}
function Ji(o, t, i) {
  const a = [], d = [];
  let l = 0;
  function g(b, L = null, p = 0, z = p + b.length) {
    if (b === "") return;
    a.push(b);
    const N = l + b.length;
    L && d.push({ start: l, end: N, field: L, from: p, to: z }), l = N;
  }
  for (const [b, L] of [["title", t], ["excerpt", i]])
    L !== "" && (l && g(`

`), g(L, b));
  const T = l > 0;
  T && g(`

`);
  const I = l;
  function U(b, L) {
    const p = b.type.name;
    if (b.isText || p === "hardBreak") {
      g(b.isText ? b.text : `
`, "body", L);
      return;
    }
    const z = Ki(p, b.attrs);
    if (z !== null) {
      g(z, "node", L, L + b.nodeSize);
      return;
    }
    b.forEach((N, X, F) => {
      F && !Vi.has(p) && g(`
`), U(N, L + 1 + X);
    });
  }
  return U(o, -1), T && l === I && a.pop(), { text: a.join(""), spans: d };
}
function Wi(o, t, i) {
  let a = null, d = null;
  for (const l of o) {
    if (l.end <= t) continue;
    if (l.start >= i) break;
    const g = Math.max(l.start, t), T = Math.min(l.end, i), I = l.field === "node" ? l.from : l.from + g - l.start, U = l.field === "node" ? l.to : l.from + T - l.start;
    (d == null ? void 0 : d.field) === l.field && l.field !== "node" ? (d.to = U, d.length += T - g) : d = { field: l.field, from: I, to: U, length: T - g }, (!a || d.length > a.length) && (a = d);
  }
  return a && { field: a.field, from: a.from, to: a.to };
}
function Yi(o, t, i = "", a = "") {
  if (t.length > 1200 || !qt(t)) return { status: "missing" };
  const { text: d, spans: l } = Ji(o, i, a);
  let g = d.indexOf(t);
  if (g === -1 && t.includes("\r") && (t = t.replace(/\r\n?/g, `
`), g = d.indexOf(t)), g === -1) return { status: "missing" };
  if (d.indexOf(t, g + 1) !== -1) return { status: "multiple" };
  const T = Wi(l, g, g + t.length);
  return T ? { status: "found", passage: T } : { status: "missing" };
}
var ln = v('<p class="form-alert" role="alert"> </p>'), Hi = v("<option> </option>"), Gi = v('<a class="text-link" target="_blank" rel="noopener noreferrer">Arrange series ↗</a>'), Zi = v('<details class="settings-section" aria-label="Reading settings"><summary>Reading</summary> <!> <label>Post series</label> <select><option>No series</option><!></select> <div class="series-field-actions svelte-z9265a"><button type="button" class="text-link">Create series</button><button type="button" class="text-link">Refresh list</button><!></div> <p class="microcopy">One ordered series per post. Series membership changes when you publish this post.</p> <label class="page-display-option"><input type="checkbox"/><span>Show table of contents</span></label> <p class="microcopy">Built from section headings when the post has at least two. Visitors can collapse it.</p></details> <dialog class="post-series-dialog svelte-z9265a" aria-label="Create a post series"><form><h2 class="svelte-z9265a">Create a series</h2><p class="microcopy">Create the name now. Add the introduction and arrange its posts in Series.</p> <!> <label>Series title</label><input required="" maxlength="100"/> <div class="series-field-actions svelte-z9265a"><button class="button button-small" type="submit"> </button><button class="button button-secondary button-small" type="button">Cancel</button></div></form></dialog>', 1);
function Xi(o, t) {
  const i = Zt();
  Tt(t, !0);
  let a = we(t, "value", 19, () => ({})), d = we(t, "options", 31, () => ht([])), l = we(t, "disabled", 3, !1), g = we(t, "onbusy", 3, () => {
  }), T = m(""), I = m(""), U = m(!1), b = m(void 0);
  const L = (f) => t.onchange({ seriesId: a().seriesId ?? null, showToc: a().showToc ?? !1, ...f });
  async function p() {
    r(I, "");
    try {
      d((await t.request("GET")).items);
    } catch (f) {
      r(I, f.message, !0);
    }
  }
  async function z(f) {
    var q;
    if (f.preventDefault(), !(e(U) || l())) {
      r(U, !0), g()(!0), r(I, "");
      try {
        const ue = await t.request("POST", { title: e(T) });
        d([...d(), ue].sort((Je, We) => Je.title.localeCompare(We.title))), L({ seriesId: ue.id }), r(T, ""), (q = e(b)) == null || q.close();
      } catch (ue) {
        r(I, ue.message, !0);
      } finally {
        r(U, !1), g()(!1);
      }
    }
  }
  var N = Zi(), X = Ze(N), F = s(k(X), 2);
  {
    var ne = (f) => {
      var q = ln(), ue = j(q, !0);
      x(() => P(ue, e(I))), u(f, q);
    };
    w(F, (f) => {
      var q;
      e(I) && !((q = e(b)) != null && q.open) && f(ne);
    });
  }
  var re = s(F, 2), D = s(re, 2), Y = k(D);
  Y.value = Y.__value = "";
  var A = s(Y);
  Rt(A, 17, d, Vt, (f, q) => {
    var ue = Hi(), Je = j(ue, !0), We = {};
    x(() => {
      P(Je, e(q).title), We !== (We = e(q).id) && (ue.value = (ue.__value = We) ?? "");
    }), u(f, ue);
  });
  var G;
  Ta(D);
  var se = s(D, 2), W = k(se), K = s(W), le = s(K);
  {
    var H = (f) => {
      var q = Gi();
      x(() => E(q, "href", t.manageUrl)), u(f, q);
    };
    w(le, (f) => {
      t.manageUrl && f(H);
    });
  }
  var fe = s(se, 4), ge = k(fe), be = s(X, 2), V = k(be), M = s(k(V), 3);
  {
    var Q = (f) => {
      var q = ln(), ue = j(q, !0);
      x(() => P(ue, e(I))), u(f, q);
    };
    w(M, (f) => {
      e(I) && f(Q);
    });
  }
  var ke = s(M, 2), Fe = s(ke), Ce = s(Fe, 2), Ne = k(Ce), h = j(Ne, !0), C = s(Ne);
  Ge(be, (f) => r(b, f), () => e(b)), x((f) => {
    E(re, "for", i + "-series"), E(D, "id", i + "-series"), D.disabled = l(), G !== (G = a().seriesId ?? "") && (D.value = (D.__value = G) ?? "", ar(D, G)), W.disabled = l(), K.disabled = l(), ia(ge, a().showToc ?? !1), ge.disabled = l(), E(ke, "for", i + "-new-title"), E(Fe, "id", i + "-new-title"), Fe.disabled = e(U), Ne.disabled = f, P(h, e(U) ? "Creating…" : "Create and select"), C.disabled = e(U);
  }, [() => e(U) || !e(T).trim()]), R("change", D, (f) => L({ seriesId: f.currentTarget.value || null })), R("click", W, () => {
    r(I, ""), e(b).showModal();
  }), R("click", K, p), R("change", ge, (f) => L({ showToc: f.currentTarget.checked })), Gt("cancel", be, (f) => {
    e(U) && f.preventDefault();
  }), Gt("submit", V, z), ka(Fe, () => e(T), (f) => r(T, f)), R("click", C, () => e(b).close()), u(o, N), Ct();
}
St(["change", "click"]);
function cn(o) {
  return o.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160).replace(/-$/g, "");
}
var Qi = v('<li class="tag-input-chip"><span> </span><button type="button">×</button></li>'), $i = v('<ul class="tag-input-selected" aria-label="Selected tags"></ul>'), eo = v("<span> </span><small>New tag</small>", 1), to = v("<span> </span>"), ao = v('<li role="option"><button type="button" tabindex="-1"><!></button></li>'), ro = v('<ul class="tag-input-options" role="listbox" aria-label="Available tags"></ul>'), no = v('<p class="microcopy" role="status">Creating tag…</p>'), so = v('<p class="microcopy" role="status">Finding tags…</p>'), io = v('<p class="microcopy" role="status"> </p>'), oo = v('<p class="tag-input-error" role="alert"> </p>'), lo = v('<div class="tag-input"><label>Tags</label> <!> <div class="tag-input-control"><input type="text" role="combobox" aria-autocomplete="list" autocomplete="off" spellcheck="false" maxlength="100" placeholder="Find or create a tag…"/> <!></div> <p class="microcopy"> </p> <!> <!></div>');
function co(o, t) {
  const i = Zt();
  Tt(t, !0);
  let a = we(t, "terms", 19, () => []), d = we(t, "selectedIds", 19, () => []), l = we(t, "disabled", 3, !1), g = we(t, "onsearch", 3, null), T = we(t, "oncreate", 3, null);
  const I = i + "-tags", U = i + "-choices", b = i + "-help", L = i + "-error";
  let p, z, N = m(""), X = m(!1), F = m(0), ne = m([]), re = m(!1), D = m(!1), Y = m(""), A = !1, G = 0, se = 0, W, K, le;
  const H = (_) => _.trim().replace(/\s+/gu, " "), fe = (_) => H(_).toLowerCase(), ge = J(() => d().length >= 50), be = J(() => l() || e(ge)), V = J(() => [...new Map([...a(), ...e(ne)].filter((_) => (_ == null ? void 0 : _.type) === "tag" && typeof _.id == "string" && typeof _.name == "string").map((_) => [_.id, _])).values()]), M = J(() => d().map((_) => e(V).find((ae) => ae.id === _)).filter(Boolean)), Q = J(() => e(V).find((_) => fe(_.name) === fe(e(N)))), ke = J(() => e(V).filter((_) => !d().includes(_.id) && fe(_.name).includes(fe(e(N)))).sort((_, ae) => fe(_.name) === fe(e(N)) ? -1 : fe(ae.name) === fe(e(N)) ? 1 : _.name.localeCompare(ae.name)).slice(0, 10)), Fe = J(() => !!T() && !!H(e(N)) && [...H(e(N))].length <= 100 && !e(Q) && !e(re)), Ce = J(() => [...e(ke).map((_) => ({ term: _ })), ...e(Fe) ? [{ create: !0 }] : []]), Ne = J(() => e(X) && !e(be) && !e(D) && e(Ce).length > 0), h = J(() => e(Ne) && e(Ce)[e(F)] ? U + "-" + e(F) : void 0);
  function C() {
    clearTimeout(W), ++G, K == null || K.abort(), K = null, r(re, !1);
  }
  function f() {
    r(X, !1), r(F, 0), C();
  }
  function q() {
    if (C(), !g() || e(be) || e(D) || !A) return;
    const _ = G, ae = H(e(N)), De = new AbortController();
    K = De, r(re, !0), W = setTimeout(async () => {
      try {
        const Ie = await g()(ae, { signal: De.signal });
        if (!A || _ !== G || l() || e(ge) || De.signal.aborted) return;
        r(ne, Array.isArray(Ie) ? Ie : []), r(F, 0);
      } catch (Ie) {
        A && _ === G && !De.signal.aborted && r(Y, Ie.message || "Could not find tags. Try again.", !0);
      } finally {
        A && _ === G && r(re, !1);
      }
    }, 200);
  }
  function ue(_) {
    r(N, _, !0), r(X, !0), r(F, 0), r(Y, ""), r(ne, []), q();
  }
  function Je() {
    e(be) || e(D) || (r(X, !0), r(F, 0), q());
  }
  async function We(_) {
    !A || e(be) || e(D) || d().includes(_.id) || (t.onadd(_), r(N, ""), r(Y, ""), f(), await xt(), A && !l() && !e(ge) && (p != null && p.contains(document.activeElement)) && (z == null || z.focus()));
  }
  async function st() {
    if (!A || e(be) || e(D) || !e(Fe)) return;
    const _ = H(e(N)), ae = ++se, De = new AbortController();
    le = De, r(D, !0), r(Y, ""), f();
    try {
      const Ie = await T()(_, { signal: De.signal });
      if (!A || ae !== se || l() || e(ge) || De.signal.aborted) return;
      if (!Ie || Ie.type !== "tag" || typeof Ie.id != "string" || typeof Ie.name != "string") throw new Error("The server returned an invalid tag. Try again.");
      d().includes(Ie.id) || t.onadd(Ie), r(N, "");
    } catch (Ie) {
      A && ae === se && !De.signal.aborted && (r(Y, Ie.message || "Could not create this tag. Try again.", !0), r(X, !!(p != null && p.contains(document.activeElement))));
    } finally {
      A && ae === se && (r(D, !1), le = null, await xt(), !l() && !e(ge) && (p != null && p.contains(document.activeElement)) && (z == null || z.focus()));
    }
  }
  async function et(_) {
    var ae;
    l() || (t.onremove(_), await xt(), !(!A || l()) && (e(ge) ? (ae = p == null ? void 0 : p.querySelector(".tag-input-chip button:not(:disabled)")) == null || ae.focus() : z == null || z.focus()));
  }
  function pe(_) {
    const ae = e(Ce)[_];
    ae != null && ae.term ? We(ae.term) : ae != null && ae.create && st();
  }
  function Ve(_) {
    if (!(_.isComposing || _.keyCode === 229 || _.ctrlKey || _.metaKey || _.altKey || _.shiftKey || e(be) || e(D))) {
      if (_.key === "Escape") {
        e(X) && (_.preventDefault(), _.stopPropagation(), f());
        return;
      }
      if (_.key === "ArrowDown" || _.key === "ArrowUp") {
        if (!e(Ce).length) return;
        _.preventDefault(), e(X) ? r(F, (e(F) + (_.key === "ArrowDown" ? 1 : -1) + e(Ce).length) % e(Ce).length) : (r(X, !0), r(F, _.key === "ArrowDown" ? 0 : e(Ce).length - 1, !0));
      } else _.key === "Enter" && e(X) && e(Ce).length && (_.preventDefault(), pe(Math.min(e(F), e(Ce).length - 1)));
    }
  }
  function ie(_) {
    p != null && p.contains(_.relatedTarget) || f();
  }
  oa(() => {
    e(be) && (f(), ++se, le == null || le.abort(), le = null, r(D, !1));
  }), rr(() => (A = !0, () => {
    A = !1, C(), ++se, le == null || le.abort();
  }));
  var de = lo(), Me = k(de), me = s(Me, 2);
  {
    var Ue = (_) => {
      var ae = $i();
      Rt(ae, 21, () => e(M), (De) => De.id, (De, Ie) => {
        var gt = Qi(), bt = k(gt), yt = j(bt, !0), je = s(bt);
        x(() => {
          P(yt, e(Ie).name), je.disabled = l(), E(je, "aria-label", "Remove tag " + e(Ie).name);
        }), R("click", je, () => et(e(Ie).id)), u(De, gt);
      }), u(_, ae);
    };
    w(me, (_) => {
      e(M).length && _(Ue);
    });
  }
  var _e = s(me, 2), B = k(_e);
  Ge(B, (_) => z = _, () => z);
  var Z = s(B, 2);
  {
    var Le = (_) => {
      var ae = ro();
      Rt(ae, 21, () => e(Ce), Vt, (De, Ie, gt) => {
        var bt = ao();
        let yt;
        var je = k(bt);
        let y;
        var O = k(je);
        {
          var he = (ye) => {
            var Ye = eo(), ve = Ze(Ye), tt = j(ve);
            x((Pt) => P(tt, `Create tag “${Pt ?? ""}”`), [() => H(e(N))]), u(ye, Ye);
          }, Pe = (ye) => {
            var Ye = to(), ve = j(Ye, !0);
            x(() => P(ve, e(Ie).term.name)), u(ye, Ye);
          };
          w(O, (ye) => {
            e(Ie).create ? ye(he) : ye(Pe, -1);
          });
        }
        x(() => {
          E(bt, "aria-selected", gt === e(F)), E(bt, "id", U + "-" + gt), yt = Et(bt, 1, "", null, yt, { chosen: gt === e(F) }), y = Et(je, 1, "", null, y, { "tag-input-create": e(Ie).create });
        }), R("pointerdown", je, (ye) => ye.preventDefault()), R("click", je, () => pe(gt)), u(De, bt);
      }), x(() => E(ae, "id", U)), u(_, ae);
    };
    w(Z, (_) => {
      e(Ne) && _(Le);
    });
  }
  var qe = s(_e, 2), Oe = j(qe, !0), Qe = s(qe, 2);
  {
    var pt = (_) => {
      var ae = no();
      u(_, ae);
    }, mt = (_) => {
      var ae = so();
      u(_, ae);
    }, It = (_) => {
      var ae = io(), De = j(ae, !0);
      x((Ie) => P(De, Ie), [() => e(Q) && d().includes(e(Q).id) ? "This tag is already selected." : "No matching tags."]), u(_, ae);
    }, ft = J(() => e(X) && !e(Ce).length && H(e(N)));
    w(Qe, (_) => {
      e(D) ? _(pt) : e(re) ? _(mt, 1) : e(ft) && _(It, 2);
    });
  }
  var Lt = s(Qe, 2);
  {
    var ot = (_) => {
      var ae = oo(), De = j(ae, !0);
      x(() => {
        E(ae, "id", L), P(De, e(Y));
      }), u(_, ae);
    };
    w(Lt, (_) => {
      e(Y) && _(ot);
    });
  }
  Ge(de, (_) => p = _, () => p), x(() => {
    E(Me, "for", I), E(B, "id", I), E(B, "aria-expanded", e(Ne)), E(B, "aria-controls", U), E(B, "aria-activedescendant", e(h)), E(B, "aria-describedby", b + (e(Y) ? " " + L : "")), zt(B, e(N)), B.disabled = e(be), B.readOnly = e(D), E(B, "aria-busy", e(D) || e(re)), E(qe, "id", b), P(Oe, e(ge) ? "Remove a topic to add another. Up to 50 topics per post." : "Choose a tag or type a new name. Press Enter to add it.");
  }), R("focusout", de, ie), Gt("focus", B, Je), R("input", B, (_) => ue(_.currentTarget.value)), R("keydown", B, Ve), u(o, de), Ct();
}
St(["focusout", "click", "input", "keydown", "pointerdown"]);
var uo = v('<label class="page-display-option"><input type="checkbox"/><span> </span></label>'), vo = v('<p class="microcopy">No categories yet. Create them in the workspace.</p>'), fo = v('<div class="page-display-option"><span> </span><button class="text-link danger-text" type="button">Remove</button></div>'), go = v('<fieldset><legend>Unavailable topics</legend> <p class="microcopy">These topics no longer exist. Remove them before saving.</p> <!></fieldset>'), bo = v('<p class="microcopy" role="status"> </p>'), ho = v('<details class="settings-section taxonomy-settings" open=""><summary>Categories and tags</summary> <fieldset><legend>Categories</legend> <!></fieldset> <!> <!> <!></details>'), po = v('<img class="featured-image-preview"/>'), mo = v('<button class="text-link danger-text" type="button">Remove sharing image</button>'), yo = v('<!> <section class="settings-section seo-settings"><details><summary>Search &amp; sharing</summary> <div class="metadata-fields"><p class="microcopy">Leave these empty to use the document title and summary.</p> <label>Search title</label><input maxlength="200"/> <label>Search description</label><textarea rows="3" maxlength="500"></textarea> <div class="search-result-preview" aria-label="Search result preview"><strong> </strong><p> </p></div> <label>Sharing title</label><input maxlength="200"/> <label>Sharing description</label><textarea rows="3" maxlength="500"></textarea> <p class="metadata-label">Sharing image</p> <!> <div class="featured-image-actions"><button class="button button-secondary button-small" type="button"> </button><!></div> <p class="microcopy">Posts use their featured image when no sharing image is selected.</p> <label class="page-display-option"><input type="checkbox"/><span>Hide from search engines</span></label> <p class="microcopy">Adds noindex and excludes this document from the sitemap. This does not make it private.</p></div></details></section>', 1);
function _o(o, t) {
  const i = Zt();
  Tt(t, !0);
  let a = we(t, "taxonomyIds", 19, () => []), d = we(t, "terms", 19, () => []), l = we(t, "excerpt", 3, ""), g = we(t, "onTagSearch", 3, null), T = we(t, "onTagCreate", 3, null), I = we(t, "onterms", 3, () => {
  });
  const U = J(() => a().filter((f) => !d().some((q) => q.id === f)));
  function b(f, q) {
    t.onchange({ seo: { ...t.seo, [f]: q } });
  }
  function L(f, q) {
    const ue = q.currentTarget;
    if (t.locked || ue.checked && (a().includes(f) || a().length >= 50)) {
      ue.checked = a().includes(f);
      return;
    }
    t.onchange({ taxonomyIds: ue.checked ? [...a(), f] : a().filter((Je) => Je !== f) });
  }
  var p = yo(), z = Ze(p);
  {
    var N = (f) => {
      var q = ho(), ue = s(k(q), 2), Je = s(k(ue), 2);
      Rt(Je, 17, () => d().filter((ie) => ie.type === "category"), Vt, (ie, de) => {
        var Me = uo(), me = k(Me), Ue = s(me), _e = j(Ue, !0);
        x((B, Z) => {
          ia(me, B), me.disabled = Z, P(_e, e(de).name);
        }, [() => a().includes(e(de).id), () => !a().includes(e(de).id) && a().length >= 50]), R("change", me, (B) => L(e(de).id, B)), u(ie, Me);
      }, (ie) => {
        var de = vo();
        u(ie, de);
      });
      var We = s(ue, 2);
      {
        let ie = J(() => d().filter((de) => de.type === "tag"));
        co(We, { get terms() {
          return e(ie);
        }, get selectedIds() {
          return a();
        }, get disabled() {
          return t.locked;
        }, get onsearch() {
          return g();
        }, get oncreate() {
          return T();
        }, onadd: (de) => {
          t.locked || a().includes(de.id) || a().length >= 50 || (I()([de]), t.onchange({ taxonomyIds: [...a(), de.id] }));
        }, onremove: (de) => {
          t.locked || t.onchange({ taxonomyIds: a().filter((Me) => Me !== de) });
        } });
      }
      var st = s(We, 2);
      {
        var et = (ie) => {
          var de = go(), Me = s(k(de), 4);
          Rt(Me, 17, () => e(U), Vt, (me, Ue) => {
            var _e = fo(), B = k(_e), Z = j(B), Le = s(B);
            x((qe, Oe) => {
              P(Z, `Topic ${qe ?? ""}`), Le.disabled = t.locked, E(Le, "aria-label", Oe);
            }, [() => e(Ue).slice(0, 8), () => "Remove unavailable topic " + e(Ue).slice(0, 8)]), R("click", Le, () => t.onchange({ taxonomyIds: a().filter((qe) => qe !== e(Ue)) })), u(me, _e);
          }), x(() => de.disabled = t.locked), u(ie, de);
        };
        w(st, (ie) => {
          e(U).length && ie(et);
        });
      }
      var pe = s(st, 2);
      {
        var Ve = (ie) => {
          var de = bo(), Me = j(de);
          x(() => P(Me, `${a().length ?? ""} terms selected. ${a().length > 50 ? "Choose up to 50 before saving." : "Remove one to choose another."}`)), u(ie, de);
        };
        w(pe, (ie) => {
          a().length >= 50 && ie(Ve);
        });
      }
      x(() => ue.disabled = t.locked), u(f, q);
    };
    w(z, (f) => {
      t.isPost && f(N);
    });
  }
  var X = s(z, 2), F = k(X), ne = s(k(F), 2), re = s(k(ne), 2), D = s(re), Y = s(D, 2), A = s(Y), G = s(A, 2), se = k(G), W = j(se, !0), K = s(se), le = j(K, !0), H = s(G, 2), fe = s(H), ge = s(fe, 2), be = s(ge), V = s(be, 4);
  {
    var M = (f) => {
      var q = po();
      x(() => {
        E(q, "src", t.seo.socialImage.src), E(q, "alt", t.seo.socialImage.alt || "");
      }), u(f, q);
    };
    w(V, (f) => {
      t.seo.socialImage && f(M);
    });
  }
  var Q = s(V, 2), ke = k(Q), Fe = j(ke, !0), Ce = s(ke);
  {
    var Ne = (f) => {
      var q = mo();
      x(() => q.disabled = t.locked), R("click", q, () => b("socialImage", null)), u(f, q);
    };
    w(Ce, (f) => {
      t.seo.socialImage && f(Ne);
    });
  }
  var h = s(Q, 4), C = k(h);
  x(() => {
    E(re, "for", i + "-seo-title"), E(D, "id", i + "-seo-title"), zt(D, t.seo.title), D.disabled = t.locked, E(Y, "for", i + "-description"), E(A, "id", i + "-description"), zt(A, t.seo.description), A.disabled = t.locked, P(W, t.seo.title || t.title || "Untitled"), P(le, t.seo.description || l() || "Your page summary will appear here."), E(H, "for", i + "-social-title"), E(fe, "id", i + "-social-title"), zt(fe, t.seo.socialTitle), fe.disabled = t.locked, E(ge, "for", i + "-social-description"), E(be, "id", i + "-social-description"), zt(be, t.seo.socialDescription), be.disabled = t.locked, ke.disabled = t.locked, P(Fe, t.seo.socialImage ? "Change sharing image" : "Choose sharing image"), ia(C, t.seo.noIndex), C.disabled = t.locked;
  }), R("input", D, (f) => b("title", f.currentTarget.value)), R("input", A, (f) => b("description", f.currentTarget.value)), R("input", fe, (f) => b("socialTitle", f.currentTarget.value)), R("input", be, (f) => b("socialDescription", f.currentTarget.value)), R("click", ke, function(...f) {
    var q;
    (q = t.onimage) == null || q.apply(this, f);
  }), R("change", C, (f) => b("noIndex", f.currentTarget.checked)), u(o, p), Ct();
}
St(["change", "click", "input"]);
const hn = /^[a-z][a-zA-Z0-9]{0,39}$/;
function vt(o) {
  if (!o || typeof o != "object" || Array.isArray(o)) return [];
  if (Object.hasOwn(o, "areas")) {
    if (Object.keys(o).length !== 1 || !o.areas || typeof o.areas != "object" || Array.isArray(o.areas) || Object.keys(o.areas).length > 8) return [];
    const t = {};
    for (const i of Object.keys(o.areas).sort()) {
      const a = un(o.areas[i]);
      if (!hn.test(i) || !a || a.area !== i) return [];
      t[i] = a;
    }
    return Object.keys(t).length ? { areas: t } : [];
  }
  return un(o) || [];
}
function un(o) {
  if (!o || typeof o != "object" || Array.isArray(o)) return null;
  const t = o.mode;
  if (t === "default" || !["none", "variation"].includes(t) || typeof o.theme != "string" || o.theme.length > 40 || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(o.theme) || typeof o.area != "string" || !hn.test(o.area)) return null;
  const i = t === "variation" ? ["mode", "theme", "area", "variationId"] : ["mode", "theme", "area"];
  if (Object.keys(o).some((d) => !i.includes(d))) return null;
  const a = { mode: t, theme: o.theme, area: o.area };
  if (t === "variation") {
    if (typeof o.variationId != "string" || !/^[a-f0-9]{32}$/.test(o.variationId)) return null;
    a.variationId = o.variationId;
  }
  return a;
}
function pn(o, t, i = !1) {
  const a = vt(o);
  if (Array.isArray(a)) return [];
  const d = [t.area, ...t.aliases || []];
  if (a.areas) {
    const l = d.find((g) => Object.hasOwn(a.areas, g));
    return l ? a.areas[l] : [];
  }
  return d.includes(a.area) || i ? a : [];
}
function wo(o, t, i, a = !1) {
  const d = vt(o), l = vt(i);
  if (!a && !d.areas) return l;
  const g = Array.isArray(d) ? {} : d.areas ? { ...d.areas } : { [d.area]: d };
  for (const T of [t.area, ...t.aliases || []]) delete g[T];
  if (!Array.isArray(l)) {
    if (Object.keys(g).length >= 8) throw new RangeError("Remove unavailable overrides before adding another sidebar exception.");
    g[t.area] = { ...l, area: t.area };
  }
  return vt({ areas: g });
}
function ko(o, t) {
  const i = vt(o);
  if (!i.areas) return [];
  const a = t.flatMap((d) => [d.area, ...d.aliases || []]);
  return Object.keys(i.areas).filter((d) => !a.includes(d));
}
function mn(o, t = {}) {
  const i = vt(o);
  return Array.isArray(i) ? "default" : i.areas ? mn(pn(i, t), t) : !t.supported || i.theme !== t.theme || ![t.area, ...t.aliases || []].includes(i.area) ? "unavailable" : i.mode === "none" ? t.allowNone ? "none" : "unavailable" : t.allowVariations && (t.variations || []).some((a) => a.id === i.variationId) ? i.variationId : "unavailable";
}
var xo = v('<h3 class="svelte-v8xtk7"> </h3>'), So = v('<span class="sidebar-override-badge svelte-v8xtk7"> </span>'), To = v('<option disabled="">Saved choice unavailable</option>'), Co = v("<option>No sidebar</option>"), Io = v("<option> </option>"), Po = v(`<p class="sidebar-choice-warning svelte-v8xtk7" role="status">The saved sidebar choice is unavailable in this theme. The website follows the site default.
                        Choose another option or reset this page.</p>`), Ao = v('<button class="text-link sidebar-choice-reset svelte-v8xtk7" type="button"> </button>'), Eo = v('<p class="microcopy"> </p>'), Ro = v('<details class="sidebar-override svelte-v8xtk7"><summary class="svelte-v8xtk7"> <!></summary> <div class="sidebar-override-fields svelte-v8xtk7"><label> </label> <select class="svelte-v8xtk7"><option>Follow site default</option><!><!><!></select> <!> <p class="microcopy">An exception changes this page when published. Shared sidebars are still edited in Appearance.</p> <!> <!></div></details>'), Do = v('<p class="microcopy">This theme uses its own layout and does not offer page sidebar overrides.</p>'), Uo = v('<div class="sidebar-region svelte-v8xtk7"><!> <div class="sidebar-inheritance svelte-v8xtk7"><span class="sidebar-inheritance-label svelte-v8xtk7"> </span> <strong class="svelte-v8xtk7"> </strong> <p class="microcopy svelte-v8xtk7"><!></p></div> <!></div>');
function Lo(o, t) {
  const i = Zt();
  Tt(t, !0);
  let a = we(t, "value", 19, () => []), d = we(t, "locked", 3, !1), l = we(t, "loading", 3, !1), g = we(t, "multiple", 3, !1);
  const T = i + "-sidebar", I = J(() => mn(a(), t.options)), U = J(() => t.options.inheritedLabel || "Theme layout"), b = J(() => t.options.contextLabel || "Pages");
  let L = J(() => e(I) !== "default"), p = m(void 0);
  function z(V) {
    if (d() || l()) return;
    const M = V.currentTarget.value;
    if (M === "default") {
      N();
      return;
    }
    if (!t.options.supported) return;
    let Q;
    if (M === "none" && t.options.allowNone) Q = { mode: "none", theme: t.options.theme, area: t.options.area };
    else {
      const ke = (t.options.variations || []).find((Fe) => Fe.id === M);
      t.options.allowVariations && ke && (Q = vt(ke.choice));
    }
    (!Q || t.onchange(Q) === !1) && (V.currentTarget.value = e(I));
  }
  async function N() {
    var V;
    d() || l() || (t.onchange([]), r(L, !1), await xt(), (V = e(p)) == null || V.focus());
  }
  var X = Uo(), F = k(X);
  {
    var ne = (V) => {
      var M = xo(), Q = j(M, !0);
      x(() => P(Q, t.options.label || "Sidebar")), u(V, M);
    };
    w(F, (V) => {
      g() && V(ne);
    });
  }
  var re = s(F, 2), D = k(re), Y = j(D, !0), A = s(D, 2), G = j(A, !0), se = s(A, 2), W = k(se);
  {
    var K = (V) => {
      var M = sa();
      x((Q) => P(M, `Follows the ${Q ?? ""} default in Appearance. Published sidebar
                changes apply automatically.`), [() => e(b).toLowerCase()]), u(V, M);
    }, le = (V) => {
      var M = sa(`The saved page override is unavailable,
                so this page follows the site default.`);
      u(V, M);
    }, H = (V) => {
      var M = sa();
      x((Q) => P(M, `The default for ${Q ?? ""} is managed in Appearance.
                This page uses an override below.`), [() => e(b).toLowerCase()]), u(V, M);
    };
    w(W, (V) => {
      e(I) === "default" ? V(K) : e(I) === "unavailable" ? V(le, 1) : V(H, -1);
    });
  }
  var fe = s(re, 2);
  {
    var ge = (V) => {
      var M = Ro(), Q = k(M), ke = k(Q), Fe = s(ke);
      {
        var Ce = (B) => {
          var Z = So(), Le = j(Z, !0);
          x(() => P(Le, e(I) === "unavailable" ? "Unavailable" : "Custom")), u(B, Z);
        };
        w(Fe, (B) => {
          e(I) !== "default" && B(Ce);
        });
      }
      Ge(Q, (B) => r(p, B), () => e(p));
      var Ne = s(Q, 2), h = k(Ne), C = j(h, !0), f = s(h, 2), q = k(f);
      q.value = q.__value = "default";
      var ue = s(q);
      {
        var Je = (B) => {
          var Z = To();
          Z.value = Z.__value = "unavailable", u(B, Z);
        };
        w(ue, (B) => {
          e(I) === "unavailable" && B(Je);
        });
      }
      var We = s(ue);
      {
        var st = (B) => {
          var Z = Co();
          Z.value = Z.__value = "none", u(B, Z);
        };
        w(We, (B) => {
          t.options.supported && t.options.allowNone && B(st);
        });
      }
      var et = s(We);
      {
        var pe = (B) => {
          var Z = Ft(), Le = Ze(Z);
          Rt(Le, 17, () => t.options.variations || [], Vt, (qe, Oe) => {
            var Qe = Io(), pt = j(Qe, !0), mt = {};
            x(() => {
              P(pt, e(Oe).name), mt !== (mt = e(Oe).id) && (Qe.value = (Qe.__value = mt) ?? "");
            }), u(qe, Qe);
          }), u(B, Z);
        };
        w(et, (B) => {
          t.options.supported && t.options.allowVariations && B(pe);
        });
      }
      var Ve;
      Ta(f);
      var ie = s(f, 2);
      {
        var de = (B) => {
          var Z = Po();
          u(B, Z);
        };
        w(ie, (B) => {
          e(I) === "unavailable" && B(de);
        });
      }
      var Me = s(ie, 4);
      {
        var me = (B) => {
          var Z = Ao(), Le = j(Z, !0);
          x(() => {
            Z.disabled = d() || l(), P(Le, g() ? "Reset this sidebar" : "Reset to site default");
          }), R("click", Z, N), u(B, Z);
        };
        w(Me, (B) => {
          e(I) !== "default" && B(me);
        });
      }
      var Ue = s(Me, 2);
      {
        var _e = (B) => {
          var Z = Eo(), Le = j(Z);
          x(() => P(Le, `No reusable sidebars have been published for this ${g() ? "region" : "theme"} yet.`)), u(B, Z);
        };
        w(Ue, (B) => {
          t.options.supported && t.options.allowVariations && !(t.options.variations || []).length && B(_e);
        });
      }
      x(() => {
        P(ke, g() ? "Override this sidebar" : "Override for this page"), E(h, "for", T), P(C, g() ? t.options.label : "This page's sidebar"), E(f, "id", T), f.disabled = d() || l(), Ve !== (Ve = e(I)) && (f.value = (f.__value = Ve) ?? "", ar(f, Ve));
      }), R("change", f, z), bn("open", "toggle", M, (B) => r(L, B), () => e(L)), u(V, M);
    }, be = (V) => {
      var M = Do();
      u(V, M);
    };
    w(fe, (V) => {
      t.options.supported || e(I) !== "default" ? V(ge) : V(be, -1);
    });
  }
  x(() => {
    E(X, "data-sidebar-region", t.options.area || "default"), P(Y, e(I) === "default" ? g() ? "Site default" : "Sidebar" : "Site default sidebar"), P(G, e(U));
  }), u(o, X), Ct();
}
St(["change", "click"]);
var Oo = v(`<div class="sidebar-choice-warning svelte-1pfn81n" role="status"><p class="svelte-1pfn81n">This page also has saved overrides for regions no longer offered by this theme. They are kept until you
                remove them.</p><button class="text-link svelte-1pfn81n" type="button">Remove unavailable overrides</button></div>`), jo = v('<button class="text-link sidebar-choice-reset-all svelte-1pfn81n" type="button">Reset all sidebars to site defaults</button>'), zo = v('<a class="text-link svelte-1pfn81n" target="_blank" rel="noopener noreferrer">Manage site sidebars <span aria-hidden="true">&#8599;</span></a>'), No = v('<button class="text-link svelte-1pfn81n" type="button"> </button>'), Bo = v('<p class="sidebar-choice-warning svelte-1pfn81n" role="alert"> </p>'), Mo = v('<section class="settings-section sidebar-selection svelte-1pfn81n"><p class="eyebrow">Site layout</p> <!> <!> <div class="sidebar-choice-actions svelte-1pfn81n"><!> <!> <!></div> <!></section>');
function qo(o, t) {
  Tt(t, !0);
  let i = we(t, "value", 19, () => []), a = we(t, "locked", 3, !1), d = m(void 0), l = m(Ht(() => t.options));
  const g = J(() => {
    var h;
    return (h = e(l).regions) != null && h.length ? e(l).regions : [e(l)];
  }), T = J(() => e(g).length > 1), I = J(() => ko(i(), e(g))), U = J(() => vt(i())), b = J(() => !Array.isArray(e(U))), L = J(() => e(b) && !e(U).areas && !e(g).some((h) => [h.area, ...h.aliases || []].includes(e(U).area)));
  let p = m(!1), z = m(""), N = !1, X = 0, F = null, ne;
  function re(h, C) {
    if (a() || e(p)) return !1;
    try {
      const f = e(L) && h === e(g)[0] ? [] : i(), q = wo(f, h, C, e(T));
      return r(z, ""), t.onchange(q), !0;
    } catch (f) {
      return r(z, f.message || "This sidebar exception could not be changed.", !0), !1;
    }
  }
  async function D() {
    var h, C;
    await xt(), (C = (h = e(d)) == null ? void 0 : h.querySelector("summary, .sidebar-choice-actions a, .sidebar-choice-actions button")) == null || C.focus();
  }
  function Y() {
    a() || e(p) || (r(z, ""), t.onchange([]), D());
  }
  function A() {
    if (a() || e(p) || !e(U).areas) return;
    const h = Object.fromEntries(Object.entries(e(U).areas).filter(([C]) => !e(I).includes(C)));
    r(z, ""), t.onchange(vt({ areas: h })), D();
  }
  function G(h) {
    return h && typeof h == "object" && !Array.isArray(h) && typeof h.supported == "boolean" && typeof h.theme == "string" && (h.area === null || typeof h.area == "string") && (h.label === void 0 || typeof h.label == "string") && (h.aliases === void 0 || Array.isArray(h.aliases) && h.aliases.every((C) => typeof C == "string")) && (h.contextLabel === void 0 || typeof h.contextLabel == "string") && (h.inheritedLabel === void 0 || typeof h.inheritedLabel == "string") && (h.inheritedMode === void 0 || ["theme", "none", "area", "variation"].includes(h.inheritedMode)) && typeof h.allowNone == "boolean" && typeof h.allowVariations == "boolean" && Array.isArray(h.variations) && h.variations.every((C) => C && typeof C == "object" && !Array.isArray(C) && typeof C.id == "string" && /^[a-f0-9]{32}$/.test(C.id) && typeof C.name == "string" && vt(C.choice).variationId === C.id && C.choice.theme === h.theme && [h.area, ...h.aliases || []].includes(C.choice.area));
  }
  function se(h) {
    return G(h) && (h.manageUrl === null || h.manageUrl === void 0 || typeof h.manageUrl == "string") && typeof h.refreshUrl == "string" && (h.regions === void 0 || Array.isArray(h.regions) && h.regions.length <= 8 && h.regions.every((C) => G(C) && C.theme === h.theme && typeof C.area == "string" && /^[a-z][a-zA-Z0-9]{0,39}$/.test(C.area)) && new Set(h.regions.map((C) => C.area)).size === h.regions.length);
  }
  async function W() {
    if (!N || a() || e(p) || !e(l).refreshUrl) return;
    const h = ++X;
    F = new AbortController();
    const C = F;
    r(p, !0), r(z, ""), ne = setTimeout(() => C.abort(), 1e4);
    try {
      if (new URL(e(l).refreshUrl, window.location.href).origin !== window.location.origin) throw new Error("Sidebar choices must be refreshed from this site.");
      const q = await fetch(e(l).refreshUrl, { credentials: "same-origin", headers: { Accept: "application/json" }, signal: C.signal }), ue = await q.json().catch(() => null);
      if (!N || h !== X) return;
      if (!q.ok || q.redirected) throw new Error("Sidebar choices could not be refreshed. Check your session and try again.");
      if (!se(ue)) throw new Error("Sidebar choices could not be read. Try refreshing them again.");
      r(l, ue);
    } catch (f) {
      N && h === X && r(z, f.name === "AbortError" ? "Refreshing sidebar choices took too long. Try again." : f.message || "Sidebar choices could not be refreshed. Try again.", !0);
    } finally {
      clearTimeout(ne), N && h === X && (r(p, !1), F = null);
    }
  }
  rr(() => {
    N = !0;
    const h = () => {
      W();
    };
    return window.addEventListener("focus", h), () => {
      N = !1, ++X, clearTimeout(ne), F == null || F.abort(), window.removeEventListener("focus", h);
    };
  });
  var K = Mo(), le = s(k(K), 2);
  Rt(le, 19, () => e(g), (h) => h.area || "default", (h, C, f) => {
    {
      let q = J(() => pn(i(), e(C), e(f) === 0 && e(L)));
      Lo(h, { get value() {
        return e(q);
      }, get options() {
        return e(C);
      }, get locked() {
        return a();
      }, get loading() {
        return e(p);
      }, get multiple() {
        return e(T);
      }, onchange: (ue) => re(e(C), ue) });
    }
  });
  var H = s(le, 2);
  {
    var fe = (h) => {
      var C = Oo(), f = s(k(C));
      x(() => f.disabled = a() || e(p)), R("click", f, A), u(h, C);
    };
    w(H, (h) => {
      e(I).length && h(fe);
    });
  }
  var ge = s(H, 2), be = k(ge);
  {
    var V = (h) => {
      var C = jo();
      x(() => C.disabled = a() || e(p)), R("click", C, Y), u(h, C);
    };
    w(be, (h) => {
      (e(T) || e(I).length) && e(b) && h(V);
    });
  }
  var M = s(be, 2);
  {
    var Q = (h) => {
      var C = zo();
      x(() => {
        E(C, "href", e(l).manageUrl), E(C, "aria-disabled", a() || e(p));
      }), R("click", C, (f) => {
        (a() || e(p)) && f.preventDefault();
      }), u(h, C);
    };
    w(M, (h) => {
      e(l).supported && e(l).manageUrl && h(Q);
    });
  }
  var ke = s(M, 2);
  {
    var Fe = (h) => {
      var C = No(), f = j(C, !0);
      x(() => {
        C.disabled = a() || e(p), P(f, e(p) ? "Refreshing…" : "Refresh choices");
      }), R("click", C, W), u(h, C);
    };
    w(ke, (h) => {
      e(l).refreshUrl && h(Fe);
    });
  }
  var Ce = s(ge, 2);
  {
    var Ne = (h) => {
      var C = Bo(), f = j(C, !0);
      x(() => P(f, e(z))), u(h, C);
    };
    w(Ce, (h) => {
      e(z) && h(Ne);
    });
  }
  Ge(K, (h) => r(d, h), () => e(d)), x(() => {
    E(K, "aria-label", e(T) ? "Page sidebars" : "Page sidebar"), E(K, "aria-busy", e(p));
  }), u(o, K), Ct();
}
St(["click"]);
function Fo(o) {
  if (!o.tagsUrl) return null;
  function t(a) {
    return a && /^[a-f0-9]{32}$/.test(a.id) && a.type === "tag" && typeof a.name == "string" && typeof a.slug == "string";
  }
  async function i(a, d) {
    const l = await fetch(a, { credentials: "same-origin", ...d, headers: { Accept: "application/json", ...d == null ? void 0 : d.headers } }).catch((T) => {
      throw T.name === "AbortError" ? T : new Error("Could not reach the tag library. Check your connection and try again.");
    }), g = await l.json().catch(() => ({}));
    if (!l.ok || l.redirected)
      throw l.redirected || [401, 403].includes(l.status) ? new Error("Your session may have expired. Sign in again before creating tags.") : new Error(g.message || g.detail || "Could not update tags. Try again.");
    return g;
  }
  return { async search(a, { signal: d } = {}) {
    const l = new URL(o.tagsUrl, window.location.origin);
    l.searchParams.set("search", a), l.searchParams.set("limit", "10");
    const g = await i(l, { signal: d });
    if (!Array.isArray(g.items) || !g.items.every(t)) throw new Error("The tag library returned an invalid response. Try again.");
    return g.items;
  }, async create(a, { signal: d } = {}) {
    const l = await i(o.tagsUrl, { method: "POST", signal: d, headers: { "Content-Type": "application/json", "X-CSRF-Token": o.csrf }, body: JSON.stringify({ name: a }) });
    if (!t(l)) throw new Error("The tag library returned an invalid response. Try again.");
    return l;
  } };
}
function ya(o) {
  const t = { title: "", description: "", socialTitle: "", socialDescription: "", socialImage: null, noIndex: !1 };
  if (!o || typeof o != "object" || Array.isArray(o)) return t;
  for (const a of ["title", "description", "socialTitle", "socialDescription"]) typeof o[a] == "string" && (t[a] = o[a]);
  t.noIndex = o.noIndex === !0;
  const i = o.socialImage;
  return t.socialImage = i && typeof i == "object" && !Array.isArray(i) && nr(i.src) && typeof i.alt == "string" ? { ...i } : null, t;
}
function _a(o) {
  return Array.isArray(o) ? [...new Set(o.filter((t) => typeof t == "string" && /^[a-f0-9]{32}$/.test(t)))] : [];
}
const wa = { name: "blog.posts", maxInstances: 10, pagesOnly: !0, defaultsForDocument({ document: o }) {
  let t = !1;
  return o.descendants((i) => {
    i.type.name === "dynamicBlock" && i.attrs.name === "blog.posts" && (t = !0);
  }), { showPagination: !t };
}, validateInstances: (o) => o.filter((t) => t.showPagination !== !1).length <= 1, help: "One feed can show pagination. Turn it off on the others to show a fixed selection.", label: "Blog posts", glyph: "▦", description: "A live list or grid of published posts", keywords: "blog posts feed query grid cards articles list", defaults: { layout: "grid", cardLayout: "theme", columns: 3, pageSize: 9, showPagination: !0, showImage: !0, showExcerpt: !0, showDate: !0 }, fields: [{ key: "layout", label: "Layout", type: "select", options: [{ value: "grid", label: "Grid" }, { value: "list", label: "List" }] }, { key: "cardLayout", label: "Card layout", type: "select", options: [{ value: "theme", label: "Theme default" }, { value: "equal", label: "Equal cards" }] }, { key: "columns", label: "Columns", type: "select", options: [{ value: 2, label: "Two" }, { value: 3, label: "Three" }] }, { key: "pageSize", label: "Posts to show", type: "number", min: 1, max: 24 }, { key: "showPagination", label: "Show pagination", type: "checkbox" }, { key: "showImage", label: "Show featured images", type: "checkbox" }, { key: "showExcerpt", label: "Show excerpts", type: "checkbox" }, { key: "showDate", label: "Show publication dates", type: "checkbox" }], renderPreview({ node: o, document: t }) {
  const i = { ...wa.defaults, ...o.attrs.settings }, a = t.createElement("div");
  a.className = "blog-feed-editor-preview", a.dataset.layout = i.layout, a.style.setProperty("--feed-columns", String(i.columns)), a.setAttribute("aria-label", "Example post cards");
  const d = i.layout === "list" ? Math.min(3, i.pageSize) : Math.min(i.columns, i.pageSize);
  for (let g = 0; g < d; g++) {
    const T = t.createElement("div");
    if (T.className = "blog-feed-example-card", i.showImage) {
      const b = t.createElement("span");
      b.className = "blog-feed-example-image", b.textContent = "▧", b.setAttribute("aria-hidden", "true"), T.append(b);
    }
    const I = t.createElement("div");
    if (i.showDate) {
      const b = t.createElement("span");
      b.className = "blog-feed-example-date", b.textContent = "Publication date", I.append(b);
    }
    const U = t.createElement("strong");
    if (U.textContent = "Post title", I.append(U), i.showExcerpt) {
      const b = t.createElement("span");
      b.className = "blog-feed-example-excerpt", b.textContent = "A short introduction to the story.", I.append(b);
    }
    T.append(I), a.append(T);
  }
  const l = t.createElement("p");
  return l.className = "blog-feed-example-note", l.textContent = "Example layout · Preview shows your live published posts.", i.cardLayout === "equal" && (l.textContent += " Equal cards; theme styling is shown in Preview."), i.showPagination || (l.textContent += ` Limited to the latest ${i.pageSize} ${i.pageSize === 1 ? "post" : "posts"}; pagination is off.`), a.append(l), a;
} };
function Vo(o = []) {
  return { ...wa, defaults: { ...wa.defaults, categoryId: null, tagId: null }, fields: [...wa.fields, ...["category", "tag"].map((t) => ({ key: t + "Id", label: t === "category" ? "Category filter" : "Tag filter", type: "select", options: [{ value: null, label: "All " + (t === "category" ? "categories" : "tags") }, ...o.filter((i) => i.type === t).map((i) => ({ value: i.id, label: i.name }))] }))] };
}
function Ko(o = {}) {
  const t = Vo(o.taxonomyTerms || []);
  return (Array.isArray(o.customBlocks) ? o.customBlocks : [t]).filter((a) => o.contentType !== "post" || !a.pagesOnly).map((a) => {
    if (a.name === "blog.posts") {
      const d = new Map(t.fields.map((l) => [l.key, l]));
      for (const l of a.fields || []) d.set(l.key, l);
      return { ...a, defaults: { ...t.defaults, ...a.defaults }, fields: [...d.values()], defaultsForDocument: t.defaultsForDocument, validateInstances: t.validateInstances, renderPreview: t.renderPreview };
    }
    return { ...a, renderPreview: ({ document: d }) => {
      const l = d.createElement("div"), g = d.createElement("p");
      g.textContent = a.description || "Live content supplied by an installed plugin.";
      const T = d.createElement("p");
      return T.className = "dynamic-block-help", T.textContent = "Open Preview to see this block on your page.", l.append(g, T), l;
    } };
  });
}
class Jo {
  constructor({ read: t, send: i, version: a, unsaved: d = !1, onSaving: l = () => {
  }, onSaved: g = () => {
  }, onError: T = () => {
  } }) {
    Object.assign(this, { read: t, send: i, version: a, onSaving: l, onSaved: g, onError: T }), this.saved = d ? null : JSON.stringify(t()), this.running = null, this.blocked = !1;
  }
  get dirty() {
    return JSON.stringify(this.read()) !== this.saved;
  }
  acceptCurrent() {
    this.saved = JSON.stringify(this.read());
  }
  flush() {
    return this.running ? this.running : (this.running = this.run().finally(() => {
      this.running = null;
    }), this.running);
  }
  async run() {
    if (this.blocked) throw new Error("Resolve the conflict before saving.");
    for (; this.dirty; ) {
      const t = structuredClone(this.read()), i = JSON.stringify(t);
      this.onSaving();
      try {
        const a = await this.send({ ...t, version: this.version });
        this.version = a.version, this.saved = i, this.onSaved(a, t);
      } catch (a) {
        throw (a.status === 409 || a.status === 404) && (this.blocked = !0), this.onError(a), a;
      }
    }
  }
}
const dn = (o) => o + ":copy:";
function Wo() {
  let o = null;
  const t = (a) => !!(a != null && a.key) && localStorage.getItem(a.key) === a.raw;
  function i(a) {
    t(a) && localStorage.removeItem(a.key), a === o && (o = null);
  }
  return { list(a, d) {
    const l = Array.from({ length: localStorage.length }, (T, I) => localStorage.key(I)), g = [];
    for (const T of l) {
      if (!T || ![a, d].some((U) => T === U || T.startsWith(dn(U)))) continue;
      const I = localStorage.getItem(T);
      if (I)
        try {
          const U = JSON.parse(I);
          U && typeof U == "object" && g.push({ ...U, key: T, raw: I });
        } catch {
        }
    }
    return g.sort((T, I) => (Date.parse(I.time) || 0) - (Date.parse(T.time) || 0));
  }, save(a, d) {
    const l = JSON.stringify(d);
    if ((o == null ? void 0 : o.scope) === a && o.serialized === l && t(o)) return;
    const g = Array.from(crypto.getRandomValues(new Uint32Array(4)), (b) => b.toString(16).padStart(8, "0")).join(""), T = { scope: a, serialized: l, key: dn(a) + g, raw: JSON.stringify({ ...d, time: (/* @__PURE__ */ new Date()).toISOString() }) }, { key: I } = T;
    localStorage.setItem(I, T.raw);
    const U = o;
    o = T, i(U);
  }, clear() {
    i(o);
  }, discard: i, has: t, release() {
    const a = o;
    return o = null, a ? { ...JSON.parse(a.raw), key: a.key, raw: a.raw } : null;
  } };
}
function Yo(o, { pageId: t, savedVersion: i, isPost: a, page: d }) {
  var T;
  const { draft: l } = o;
  if (typeof o.id != "string" || !/^[a-f0-9]{32}$/.test(o.id) || i > 0 && o.id !== t || ((T = l == null ? void 0 : l.document) == null ? void 0 : T.version) !== 1 || typeof l.title != "string" || typeof l.slug != "string" || l.showTitle !== void 0 && typeof l.showTitle != "boolean" || l.showDate !== void 0 && typeof l.showDate != "boolean" || a && l.excerpt !== void 0 && typeof l.excerpt != "string" || a && l.featuredImage != null && (typeof l.featuredImage != "object" || Array.isArray(l.featuredImage) || !nr(l.featuredImage.src) || typeof l.featuredImage.alt != "string"))
    return null;
  const g = { title: l.title, slug: l.slug, document: l.document, showTitle: l.showTitle ?? !0, showDate: l.showDate ?? !0, seo: ya(l.seo ?? d.seo), ...a ? { excerpt: l.excerpt ?? "", featuredImage: l.featuredImage ?? null, taxonomyIds: _a(l.taxonomyIds ?? d.taxonomyIds), reading: l.reading ?? d.reading ?? { seriesId: null, showToc: !1 } } : { sidebar: vt(l.sidebar ?? d.sidebar) } };
  return { ...o, draft: g };
}
const Ho = "Could not reach the server. Your writing is still in this tab. Check your connection and retry.", Go = "Your session may have expired. Keep this tab open and sign in again in another tab.";
function Zo({ csrf: o, contentLabel: t, pageId: i, fetch: a = (...d) => fetch(...d) }) {
  async function d(T, I, U, b = "Could not save. Check your connection and try again.") {
    const L = await a(T, { method: I, credentials: "same-origin", headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-Token": o }, body: U === void 0 ? void 0 : JSON.stringify(U) }).catch(() => {
      throw new Error(Ho);
    }), p = await L.json().catch(() => null);
    if (!L.ok || L.redirected) {
      const z = L.redirected || L.status === 401 || L.status === 403 ? Go : (p == null ? void 0 : p.message) || (p == null ? void 0 : p.detail) || b;
      throw Object.assign(new Error(z), { status: L.status, draftChanged: (p == null ? void 0 : p.draftChanged) === !0, scheduleConflict: (p == null ? void 0 : p.code) === "schedule_conflict", schedule: (p == null ? void 0 : p.schedule) ?? null });
    }
    return p;
  }
  async function l(T, I, U) {
    const b = await d(T, I, U);
    if (!b || typeof b != "object" || Array.isArray(b))
      throw new Error("The server returned unreadable settings. Please retry.");
    return b;
  }
  async function g(T, I, U) {
    const b = await d(T, I, U);
    if (!Xo(b, i()))
      throw new Error("The server returned an unreadable " + t + " response. Your writing is still in this tab. Please retry.");
    return b;
  }
  return { json: d, metadata: l, draft: g };
}
function Xo(o, t) {
  return !!o && !Array.isArray(o) && o.id === t && Number.isSafeInteger(o.version) && o.version >= 1 && typeof o.title == "string" && typeof o.slug == "string" && ["draft", "published"].includes(o.status) && typeof o.hasUnpublishedChanges == "boolean" && (o.publishedSlug === null || typeof o.publishedSlug == "string");
}
const yn = "cms89.editor.settings";
function Qo() {
  try {
    return globalThis.localStorage.getItem(yn) !== "hidden";
  } catch {
    return !0;
  }
}
function vn(o) {
  try {
    globalThis.localStorage.setItem(yn, o ? "shown" : "hidden");
  } catch {
  }
}
var $o = v('<button type="button" class="button button-secondary button-small">Exit focus</button>'), el = v('<a class="back-link"><span aria-hidden="true">←</span> </a>'), tl = v('<button type="button" class="text-link editor-menu-link"> </button>'), al = v('<a class="text-link editor-menu-link">Add to site menu</a>'), rl = v('<button type="button" class="button button-secondary button-small"> </button>'), nl = v("<a>History</a>"), sl = v('<a target="_blank" rel="noopener noreferrer"> </a>'), il = v('<button type="button">Focus</button>'), ol = v('<details class="editor-actions-menu publish-options"><summary class="button button-small" aria-label="More publishing options"><span aria-hidden="true">▾</span></summary> <div class="editor-actions-menu-items"><button type="button"> </button> <button type="button">Share a preview link</button></div></details>'), ll = v('<div><button type="button" class="button button-small"> </button> <!></div>'), cl = v('<a class="button button-small" target="_blank" rel="noopener noreferrer"> </a>'), ul = v('<section class="editor-home-setup svelte-19qm393" aria-label="Homepage setup"><p class="svelte-19qm393">No homepage is chosen yet. Choose this page as your homepage in Homepage & menu.</p> <a class="button button-secondary button-small">Use as homepage</a></section>'), dl = v('<button type="button" class="button button-secondary button-small">Retry save</button>'), vl = v("<a>Reload latest version</a>"), fl = v('<div><!><button type="button" class="button button-secondary button-small">Download local copy</button><!></div>'), gl = v('<div class="editor-error" role="alert"><strong> </strong><p> </p> <!></div>'), bl = v('<p class="editor-error">Browser recovery is unavailable. Keep this tab open until the draft is saved.</p>'), hl = v('<p class="settings-note" role="status">Editorial review is unavailable for this draft.</p>'), pl = v('<div class="document-kicker"><span class="status-dot"></span> </div> <label class="sr-only"> </label> <textarea class="document-title" rows="1" maxlength="200"></textarea>', 1), ml = v('<button class="text-link" type="button">Settings &amp; outline</button>'), yl = v('<button class="text-link" type="button">Keyboard shortcuts</button>'), _l = v('<div class="writing-footer"><span> <span>·</span> </span> <!></div>'), wl = v('<button type="button">☷</button>'), kl = v('<p class="settings-note">There are unpublished changes.</p>'), xl = v('<img class="featured-image-preview"/> <label>Alternative text</label> <input class="featured-image-alt" maxlength="500" placeholder="Describe the image, or leave empty for decoration"/>', 1), Sl = v('<button class="text-link danger-text" type="button">Remove featured image</button>'), Tl = v(`<details class="settings-section featured-image-settings"><summary>Featured image and excerpt</summary> <!> <div class="featured-image-actions"><button class="button button-secondary button-small" type="button"> </button><!></div> <p class="microcopy">Used as the post header and its thumbnail in blog cards. Choose an existing library image
                            or upload one to reuse.</p> <label>Excerpt</label> <textarea class="post-excerpt" rows="4" maxlength="500" placeholder="A short introduction to your post"></textarea> <p class="microcopy">Shown in the blog listing. Leave it empty to use a short summary of your content.</p></details>`), Cl = v('<button class="text-link danger-text unpublish-button" type="button"> </button>'), Il = v('<section class="settings-section"><span><span class="status-dot"></span> </span> <!> <label> </label><div class="document-slug"><span> </span><input maxlength="160"/></div> <p class="microcopy"> </p> <p class="microcopy">Saving keeps changes in your draft. Publishing updates the website.</p></section> <!> <!> <!> <!> <details class="settings-section"><summary>Display</summary> <label class="page-display-option"><input type="checkbox"/><span> </span></label> <label class="page-display-option"><input type="checkbox"/><span>Show publication date</span></label> <p class="microcopy"> </p></details> <!> <!>', 1), Pl = v('<p role="status">Preparing your preview…</p>'), Al = v('<div><p role="alert"> </p><button class="button button-secondary button-small" type="button">Retry preview</button></div>'), El = v('<iframe sandbox="allow-same-origin"></iframe>'), Rl = v('<div class="preview-frame-wrap"><!></div>'), Dl = v('<div><div class="editor-topbar"><div class="editor-context"><!> <span role="status"><span class="status-dot"></span> </span> <!> <!></div> <div class="editor-top-actions"><button type="button" class="button button-secondary button-small">Save draft</button> <button type="button" class="button button-secondary button-small">Preview</button> <!> <details class="editor-actions-menu"><summary class="button button-secondary button-small" aria-label="More editor actions">More <span aria-hidden="true">⋯</span></summary> <div class="editor-actions-menu-items"><button type="button">Document settings</button> <button type="button">Keyboard shortcuts</button> <!> <!> <!></div></details> <!></div></div> <!> <!> <!> <!> <!> <div><!> <!></div> <dialog class="writing-shortcuts" aria-label="Keyboard shortcuts"><h2>Keyboard shortcuts</h2> <p><kbd>/</kbd> Insert a block</p><p><kbd>:</kbd> Add an emoji</p> <p><kbd>Ctrl / ⌘ B</kbd> Make it bold</p><p><kbd>Ctrl / ⌘ Z</kbd> Undo a change</p> <p><kbd>Ctrl / ⌘ S</kbd> Save draft</p> <button type="button" class="button button-secondary button-small">Close</button></dialog> <!> <!> <!> <!> <dialog class="rich-preview-dialog"><div class="rich-preview-toolbar"><div><strong> </strong><small>Draft content · only visible to you</small></div><div class="preview-size-controls"><button type="button">Desktop</button><button type="button">Mobile</button></div><button type="button" class="icon-button" aria-label="Close preview">×</button></div> <!></dialog> <!></div>');
function Fl(o, t) {
  const i = Zt();
  Tt(t, !0);
  const a = Ht(() => t.config), d = a.contentType === "post", l = d ? "post" : "page", g = d ? "Post" : "Page", T = Ns(a), I = a.galleryItemUrl ? (n, c) => T.gallery(n, c) : null, U = Fo(a);
  let b = m(a.taxonomyTerms || []), L = m(a.seriesOptions || []), p = m(0);
  const z = Ko(a);
  let N;
  const X = i + "-title", F = i + "-slug", ne = i + "-excerpt";
  let re = m(ht(a.page.title)), D = m(ht(a.page.slug)), Y = m(ht(a.page.excerpt ?? "")), A = m(a.page.featuredImage ?? null), G = m(!1), se = m(!1), W = m(ya(a.page.seo)), K = m(vt(a.page.sidebar)), le = m(_a(a.page.taxonomyIds)), H = m(a.page.reading || { seriesId: null, showToc: !1 }), fe = m(ht(a.page.showTitle ?? !0)), ge = m(ht(a.page.showDate ?? !0)), be = m(a.page.document), V = m(ht(a.page.status)), M = m(ht(a.homepageSetupUrl ?? null)), Q = m({ id: a.page.id, schedule: a.initialSchedule ?? null }), ke = m(0), Fe = m(!1), Ce = m(null), Ne = m(void 0), h = m(null), C = m(null), f = m(null), q = m(null), ue = m(null), Je = m(!1), We = m(null), st = m(ht(a.page.publishedSlug)), et = m(ht(a.page.hasUnpublishedChanges)), pe = m(ht(a.page.version)), Ve = m(""), ie = m(!1), de = m(!1), Me = m(!1), me = m(!1), Ue = m(""), _e = m(null), B = m([]), Z = m(null), Le = m(!1), qe = m(!0), Oe = m(!1), Qe, pt, mt = m(null), It, ft = m(0), Lt = m(0), ot = m(window.innerWidth <= 950), _ = m(!1), ae = m(!1), De = m(ht(Qo()));
  const Ie = J(() => !e(Oe) && (e(ot) ? e(_) : e(De)));
  let gt = m(!1), bt = m([]), yt = m(0), je = m(null), y = m(null), O = m(!1), he = m(""), Pe = m(""), ye = m("desktop"), Ye = m(!1), ve = m(null), tt, Pt = m(null), ut, at, ce, At, Nt = !1, xe = m(ht(a.page.id)), _t = J(() => {
    var n;
    return ((n = e(Q)) == null ? void 0 : n.id) === e(xe) ? e(Q).schedule : null;
  }), ca = J(() => {
    var n;
    return { scheduled: e(V) === "published" ? "Published · update scheduled" : "Scheduled", paused: "Schedule paused", failed: "Schedule failed", processing: "Publishing scheduled draft" }[(n = e(_t)) == null ? void 0 : n.status];
  }), ua = J(() => a.reviewUrl && e(We) !== e(xe));
  const da = a.listLabel || (d ? "Posts" : "Pages"), Bt = J(() => e(V) === "published" && e(st) ? (a.publicBase || "/") + (a.isHomepage ? "" : e(st)) : null), Ca = J(() => e(Ve) || (e(pe) === 0 ? "New draft" : e(V) !== "published" ? "Draft saved" : e(et) ? "Draft saved · Live version unchanged" : "Live version up to date")), Ee = J(() => e(V) !== "published" || e(et) || e(ie) || !!e(_t)), rt = J(() => {
    var n;
    return (n = a.menuSetupUrl) == null ? void 0 : n.replace(a.page.id, e(xe));
  }), wt = Wo(), sr = a.recoveryKey.slice(0, a.recoveryKey.lastIndexOf(":") + 1), ir = sr + "new", Ia = () => e(pe) > 0 ? sr + e(xe) : a.recoveryKey;
  let Xt = a.page.version === 0, va = !1;
  const Qt = () => ({ title: e(re), slug: e(D), document: e(be), showTitle: e(fe), showDate: e(ge), seo: e(W), ...d ? { excerpt: e(Y), featuredImage: e(A), taxonomyIds: e(le), reading: e(H) } : { sidebar: e(K) } }), Pa = (n = "") => a.saveUrl.replace(a.page.id, e(xe)) + n, or = () => a.editUrl.replace(a.page.id, e(xe)), Ae = J(() => e(Me) || e(Fe) || !!e(_e));
  function _n() {
    const n = new URL(a.historyUrl.replace(a.page.id, e(xe)), window.location.href);
    return (window.location.hash === "#publication" || e(gt)) && n.searchParams.set("back[panel]", "publication"), n.pathname + n.search;
  }
  function wn() {
    tt && (tt.style.height = "auto", tt.style.height = tt.scrollHeight + "px");
  }
  oa(() => {
    e(re), e(Lt), requestAnimationFrame(wn);
  });
  const Aa = Zo({ csrf: a.csrf, contentLabel: l, pageId: () => e(xe) }), kn = Aa.json, Ea = Aa.metadata, Ra = Aa.draft;
  function Da() {
    var c, S;
    const n = Qt();
    try {
      const $ = (c = e(Z)) == null ? void 0 : c.source;
      return $ && JSON.stringify(n) === JSON.stringify($.draft) && wt.has($) ? (wt.clear(), !0) : (wt.save(Ia(), { id: e(xe), version: ((S = e(Z)) == null ? void 0 : S.version) ?? (ce == null ? void 0 : ce.version) ?? e(pe), draft: n }), !0);
    } catch {
      return r(qe, !1), !1;
    }
  }
  function lr() {
    try {
      wt.clear();
    } catch {
      r(qe, !1);
    }
  }
  function Ua(n) {
    try {
      wt.discard(n);
    } catch {
      r(qe, !1);
    }
  }
  function La() {
    if (e(pe) === 0) return;
    const n = new URL(or(), window.location.href);
    n.hash = window.location.hash, n.href !== window.location.href && history.replaceState(history.state, "", n), window.document.title = "Edit " + l + " · CMS89";
    const c = window.document.querySelector('.breadcrumbs [aria-current="page"]');
    c && (c.textContent = "Edit " + l);
  }
  function lt() {
    !ce || e(_e) || (r(ie, ce.dirty, !0), e(ie) ? (Da(), r(Ve, e(Z) ? "Reviewing local draft · autosave paused" : "Unsaved changes", !0), clearTimeout(At), !e(me) && !e(Z) && (At = setTimeout(() => Dt().catch(() => {
    }), 1100))) : (r(Z, null), lr(), r(Ve, "")));
  }
  async function Dt() {
    if (clearTimeout(At), !(!ce || e(_e)))
      return ce.flush();
  }
  async function xn(n) {
    if (n.defaultPrevented || n.button !== 0 || n.ctrlKey || n.metaKey || n.shiftKey || n.altKey) return;
    if (Nt) {
      n.preventDefault();
      return;
    }
    if (!ce || !ce.dirty && !ce.running || e(Ae) || e(me) || e(Z) || e(p)) return;
    n.preventDefault();
    const c = n.currentTarget.href;
    Nt = !0;
    try {
      await Dt(), va || window.location.assign(c);
    } catch {
    } finally {
      Nt = !1;
    }
  }
  async function Sn(n, c) {
    pa(p);
    try {
      return await U.create(n, c);
    } finally {
      pa(p, -1);
    }
  }
  function Tn(n) {
    return new Intl.DateTimeFormat(void 0, { timeZone: a.publishingTimezone || "UTC", dateStyle: "medium", timeStyle: "short" }).format(new Date(n));
  }
  function Oa(n) {
    r(Q, { id: e(xe), schedule: n });
  }
  async function cr(n, c = "") {
    r(Ce, { schedule: n, message: c }), await xt(), e(Ne).open || e(Ne).showModal();
  }
  function Cn() {
    e(_t) ? cr(e(_t)) : ja();
  }
  function In() {
    var c;
    const n = (c = e(Ce)) == null ? void 0 : c.schedule.revision;
    e(Ne).close(), ja("publish", n);
  }
  async function ja(n = "publish", c = null) {
    var $, ee, Se;
    if (e(Ae) || e(Z) || e(me) || e(p)) return;
    const S = window.document.activeElement === e(h);
    r(Me, !0), ($ = e(ve)) == null || $.setEditable(!1, !1), r(Ue, "");
    try {
      if (await Dt(), ce.version === 0) throw new Error("Write a title or some content and save the draft first.");
      const te = { version: ce.version };
      n === "publish" && a.publicationUrl && (te.scheduleRevision = c);
      const oe = await Ra(Pa("/" + n), "POST", te);
      ce.version = r(pe, oe.version, !0), r(V, oe.status, !0), r(et, oe.hasUnpublishedChanges, !0), r(st, oe.publishedSlug, !0), n === "publish" && (Xt = !1), r(M, oe.homepageSetupUrl ?? null, !0), Oa(null), pa(ke), r(Ve, n === "publish" ? "Published. Your website is up to date." : "Unpublished. Your draft is kept.", !0), n === "publish" && S && (await xt(), window.document.activeElement === window.document.body && ((ee = e(q)) == null || ee.focus({ preventScroll: !0 })));
    } catch (te) {
      te.scheduleConflict ? (Oa(te.schedule), pa(ke), te.schedule ? cr(te.schedule, te.message) : r(Ue, te.message, !0)) : (r(Ue, te.message, !0), te.status === 409 && (r(me, !0), ce.blocked = !0));
    } finally {
      r(Me, !1), (Se = e(ve)) == null || Se.setEditable(!e(_e), !1);
    }
  }
  function Pn(n) {
    var c;
    r(Fe, n, !0), (c = e(ve)) == null || c.setEditable(!n && !e(_e), !1);
  }
  async function An(n, c) {
    var Re;
    const S = () => e(ve) && !e(Ae) && !e(ie) && !e(me) && e(pe) === c;
    if (!S()) return null;
    const { status: $, passage: ee } = Yi(e(ve).state.doc, n, e(re), e(Y));
    if (!ee) return $;
    const { field: Se, from: te, to: oe } = ee;
    if (Se === "body" || Se === "node") {
      e(ve).view.focus();
      const ze = e(ve).chain();
      Se === "body" ? ze.setTextSelection({ from: te, to: oe }) : ze.setNodeSelection(te), ze.scrollIntoView().run();
    } else {
      if (Se === "excerpt") {
        await Ot();
        const Ke = (Re = e(Pt)) == null ? void 0 : Re.closest("details");
        Ke && (Ke.open = !0);
      }
      if (!S()) return null;
      const ze = Se === "title" ? tt : e(Pt);
      ze == null || ze.focus(), ze == null || ze.setSelectionRange(te, oe);
    }
    return $;
  }
  async function ur() {
    if (await Dt(), !(ce != null && ce.version)) throw new Error("Write a title or some content and save the draft first.");
    return ce.version;
  }
  async function dr() {
    var n;
    Qe.open = !1, r(Oe, !e(Oe)), await xt(), (n = e(Oe) ? e(mt) : pt) == null || n.focus({ preventScroll: !0 });
  }
  function En() {
    r(ot, window.innerWidth <= 950), e(ot) || r(_, !1);
  }
  function za() {
    e(ot) ? r(_, !1) : (r(De, !1), vn(!1)), r(gt, !1);
  }
  async function Ot(n = !1, c = null) {
    var ee;
    Qe.open && pt.focus({ preventScroll: !0 }), Qe.open = !1, (ee = e(C)) != null && ee.open && (e(C).querySelector("summary").focus({ preventScroll: !0 }), e(C).open = !1), e(ot) ? r(_, !0) : (r(De, !0), n || vn(!0)), r(ae, !1), r(gt, n, !0), r(Oe, !1), await xt();
    const S = N == null ? void 0 : N.querySelector(n ? ".publication-panel" : ".writing-settings"), $ = n ? S == null ? void 0 : S.querySelector("details") : null;
    $ && ($.open = !0), (n || !e(ot)) && (S == null || S.focus({ preventScroll: !0 })), n && (S == null || S.scrollIntoView({ block: "nearest" })), c && r(f, { field: c });
  }
  async function Rn(n) {
    if (e(ot) && (za(), await xt()), !e(ve) || e(ve).isDestroyed) return;
    e(ve).commands.focus(n + 1, { scrollIntoView: !1 });
    const c = e(ft) + N.querySelector(".editor-toolbars").offsetHeight + 16, S = e(ve).view.nodeDOM(n);
    S && window.scrollBy(0, S.getBoundingClientRect().top - c);
  }
  function vr() {
    at == null || at.abort(), at = null, r(O, !1), r(Ye, !1), ut.open && ut.close();
  }
  async function fr() {
    at == null || at.abort();
    const n = new AbortController(), c = () => at === n && ut.open;
    at = n, r(O, !0), r(Ye, !0), r(he, ""), r(Pe, ""), ut.open || ut.showModal();
    try {
      const S = await fetch(a.previewUrl, { method: "POST", credentials: "same-origin", signal: n.signal, headers: { "Content-Type": "application/json", "X-CSRF-Token": a.csrf }, body: JSON.stringify({ title: e(re), document: e(be), showTitle: e(fe), showDate: e(ge), seo: e(W), ...!d && e(pe) > 0 ? { pageId: e(xe) } : {}, ...d ? { excerpt: e(Y), featuredImage: e(A), taxonomyIds: e(le), reading: e(H), ...e(pe) > 0 ? { postId: e(xe) } : {} } : { sidebar: e(K) } }) });
      if (!c()) return;
      if (!S.ok || S.redirected) throw new Error("Preview could not be loaded.");
      const $ = await S.text();
      c() && r(he, $, !0);
    } catch {
      c() && r(Pe, "Preview could not be loaded. Your draft is still here.");
    } finally {
      c() && (r(Ye, !1), at = null);
    }
  }
  function Na(n) {
    r(re, n.title, !0), r(D, n.slug, !0), d ? (r(Y, n.excerpt ?? "", !0), r(A, n.featuredImage ?? null), r(le, _a(n.taxonomyIds)), r(H, n.reading ?? { seriesId: null, showToc: !1 })) : r(K, vt(n.sidebar)), r(W, ya(n.seo)), r(fe, n.showTitle ?? !0, !0), r(ge, n.showDate ?? !0, !0), e(ve).commands.setContent(n.document), r(be, rn(e(ve)));
  }
  async function gr(n) {
    if (!(n === e(xe) || e(pe) > 0)) {
      r(xe, n, !0);
      try {
        const c = await Ra(Pa(), "GET");
        Na(c), ce.acceptCurrent(), ce.version = r(pe, c.version, !0), r(V, c.status, !0), r(st, c.publishedSlug, !0), r(et, c.hasUnpublishedChanges, !0), Xt = !1;
      } catch (c) {
        if (c.status !== 404)
          throw r(xe, a.page.id, !0), c;
      }
    }
  }
  function Dn(n) {
    return Yo(n, { pageId: e(xe), savedVersion: e(pe), isPost: d, page: a.page });
  }
  function $t() {
    try {
      const n = ce.saved;
      r(B, wt.list(Ia(), ir).map(Dn).filter((c) => c ? c.id !== e(xe) || JSON.stringify(c.draft) !== n ? !0 : (Ua(c), !1) : !1));
    } catch {
      r(qe, !1);
    }
  }
  function fa(n) {
    var c;
    r(_e, n), r(Ue, ""), (c = e(ve)) == null || c.setEditable(!n, !1);
  }
  async function Ba() {
    var n;
    if (await xt(), e(_e)) {
      const c = N == null ? void 0 : N.querySelector('[aria-label="Local draft recovery"]');
      (n = (c == null ? void 0 : c.querySelector("select")) ?? (c == null ? void 0 : c.querySelector("button"))) == null || n.focus();
    } else tt == null || tt.focus();
  }
  function Ma(n = !1) {
    $t(), fa(e(B)[0] ?? null), n && Ba();
  }
  function br() {
    fa(null), Ba();
  }
  async function Un() {
    if (!e(_e) || e(Le)) return;
    const n = e(_e);
    r(Le, !0);
    try {
      await gr(n.id), r(Z, { version: n.version ?? 0, source: n }), Na(n.draft), br(), lt(), La(), e(ie) || $t();
    } catch (c) {
      r(Ue, c.message, !0);
    } finally {
      r(Le, !1);
    }
  }
  function Ln() {
    const c = { ...wt.release() ?? e(Z).source, id: e(xe), version: e(Z).version, draft: structuredClone(Qt()) };
    r(Z, null), r(_e, c), Na(JSON.parse(ce.saved)), r(ie, !1), fa(c), $t(), r(B, [c, ...e(B).filter((S) => S.key !== c.key)]), r(Ve, "Viewing saved version"), Ba();
  }
  async function On() {
    if (!e(_e) || e(Le)) return;
    const n = e(_e);
    r(Le, !0);
    try {
      await gr(n.id), e(pe) === 0 && r(xe, a.page.id, !0), Ua(n), La(), Ma(!0), r(Ve, "");
    } catch (c) {
      r(Ue, c.message, !0);
    } finally {
      r(Le, !1);
    }
  }
  function hr() {
    var ee;
    const n = ((ee = e(_e)) == null ? void 0 : ee.draft) ?? Qt(), c = new Blob([JSON.stringify(n, null, 2)], { type: "application/json" }), S = URL.createObjectURL(c), $ = window.document.createElement("a");
    $.href = S, $.download = (n.slug || l + "-draft") + ".json", $.click(), setTimeout(() => URL.revokeObjectURL(S), 1e3);
  }
  function jn(n) {
    r(ve, n), r(be, rn(n));
    const c = e(pe) === 0 && e(re).trim() !== "";
    c && Xt && e(D) === "" && r(D, cn(e(re)), !0), ce = new Jo({ read: Qt, version: e(pe), unsaved: c, send: (S) => Ra(Pa(), "PUT", S), onSaving: () => {
      r(de, !0), r(Ve, "Saving draft…"), r(Ue, "");
    }, onSaved: (S, $) => {
      var Se;
      if (va) return;
      r(de, !1);
      const ee = (Se = e(Z)) == null ? void 0 : Se.source;
      r(Z, null), ee && Ua(ee), r(pe, S.version, !0), r(V, S.status, !0), r(et, S.hasUnpublishedChanges, !0), r(st, S.publishedSlug, !0), JSON.stringify(Qt()) === JSON.stringify($) && (r(re, S.title, !0), r(D, S.slug, !0), d && (r(Y, S.excerpt ?? e(Y), !0), r(A, S.featuredImage ?? null), r(le, _a(S.taxonomyIds ?? e(le)))), r(W, ya(S.seo ?? e(W))), d || r(K, vt(S.sidebar ?? e(K))), r(fe, S.showTitle ?? e(fe), !0), r(ge, S.showDate ?? e(ge), !0), ce.acceptCurrent(), lr()), r(ie, ce.dirty, !0), r(Ve, e(ie) ? "Saving latest changes…" : "", !0), La(), e(ie) && Da(), (ee || e(B).length) && $t();
    }, onError: (S) => {
      if (va) return;
      r(de, !1), r(ie, ce.dirty, !0), r(me, ce.blocked, !0), r(Ue, S.message, !0);
      const $ = Da();
      r(Ve, e(me) ? $ ? "Conflict — draft kept locally" : "Conflict — draft kept in this tab" : "Not saved — retry when connected", !0);
    } }), Ma(), c && lt();
  }
  function zn(n, c) {
    r(be, n), r(yt, c.words, !0), r(bt, c.outline), lt();
  }
  rr(() => {
    const n = (ee) => {
      (ce != null && ce.dirty || e(de) || e(Me) || e(Fe) || e(p)) && (ee.preventDefault(), ee.returnValue = "");
    }, c = () => {
      !e(me) && !e(Z) && Dt().catch(() => {
      });
    }, S = (ee) => {
      var Se, te;
      !ce || e(_e) || e(Z) || e(ie) || e(de) || e(Le) || (ee.key === null || (Se = ee.key) != null && Se.startsWith(Ia()) || (te = ee.key) != null && te.startsWith(ir)) && $t();
    }, $ = (ee) => {
      if (ee.isComposing || ee.keyCode === 229 || ee.defaultPrevented) return;
      const Se = [Qe, e(C)].find((te) => (te == null ? void 0 : te.open) && te.contains(ee.target));
      ee.key === "Escape" && Se ? (ee.preventDefault(), Se.open = !1, Se.querySelector("summary").focus()) : (ee.ctrlKey || ee.metaKey) && ee.key.toLowerCase() === "s" && (ee.preventDefault(), Dt().catch(() => {
      }));
    };
    return window.addEventListener("beforeunload", n), window.addEventListener("online", c), window.addEventListener("storage", S), N.addEventListener("keydown", $), a.publicationUrl && window.location.hash === "#publication" && Ot(!0), () => {
      va = !0, at == null || at.abort(), at = null, clearTimeout(At), window.removeEventListener("beforeunload", n), window.removeEventListener("online", c), window.removeEventListener("storage", S), N.removeEventListener("keydown", $);
    };
  });
  var ea = Dl();
  Gt("resize", Bs, En);
  let pr, mr;
  var qa = k(ea), yr = k(qa), _r = k(yr);
  {
    var Nn = (n) => {
      var c = $o();
      Ge(c, (S) => r(mt, S), () => e(mt)), R("click", c, dr), u(n, c);
    }, Bn = (n) => {
      var c = el(), S = s(k(c));
      x(() => {
        E(c, "href", a.listUrl), E(c, "aria-label", "Back to " + da), P(S, ` ${da ?? ""}`);
      }), R("click", c, xn), u(n, c);
    };
    w(_r, (n) => {
      e(Oe) ? n(Nn) : n(Bn, -1);
    });
  }
  var Fa = s(_r, 2);
  let wr;
  var Mn = s(k(Fa), 1, !0), kr = s(Fa, 2);
  {
    var qn = (n) => {
      var c = tl(), S = j(c, !0);
      x(($) => P(S, $), [() => e(ca) + (e(_t).status === "scheduled" ? " · " + Tn(e(_t).at) : "")]), R("click", c, () => Ot(!0)), u(n, c);
    };
    w(kr, (n) => {
      e(_t) && !e(Oe) && n(qn);
    });
  }
  var Fn = s(kr, 2);
  {
    var Vn = (n) => {
      var c = al();
      x(() => E(c, "href", e(rt))), u(n, c);
    };
    w(Fn, (n) => {
      e(Bt) && e(rt) && !e(Oe) && n(Vn);
    });
  }
  var Kn = s(yr, 2), Va = k(Kn), Ka = s(Va, 2), xr = s(Ka, 2);
  {
    var Jn = (n) => {
      var c = rl(), S = j(c, !0);
      x(() => {
        c.disabled = e(Ae) || !e(ve) || e(Z) || e(me) || e(p) > 0 || e(Je), P(S, e(Je) ? "Reviewing…" : "Review draft");
      }), R("click", c, () => {
        var $;
        return ($ = e(ue)) == null ? void 0 : $.run();
      }), u(n, c);
    };
    w(xr, (n) => {
      e(ua) && n(Jn);
    });
  }
  var ga = s(xr, 2), Sr = k(ga);
  Ge(Sr, (n) => pt = n, () => pt);
  var Wn = s(Sr, 2), Ja = k(Wn), Tr = s(Ja, 2), Cr = s(Tr, 2);
  {
    var Yn = (n) => {
      var c = nl();
      x((S) => E(c, "href", S), [() => _n()]), u(n, c);
    };
    w(Cr, (n) => {
      e(pe) > 0 && a.historyUrl && n(Yn);
    });
  }
  var Ir = s(Cr, 2);
  {
    var Hn = (n) => {
      var c = sl(), S = j(c);
      x(() => {
        E(c, "href", e(Bt)), P(S, `View live ${l} ↗`);
      }), u(n, c);
    };
    w(Ir, (n) => {
      e(Bt) && e(Ee) && n(Hn);
    });
  }
  var Gn = s(Ir, 2);
  {
    var Zn = (n) => {
      var c = il();
      x(() => c.disabled = e(Ae)), R("click", c, dr), u(n, c);
    };
    w(Gn, (n) => {
      e(Oe) || n(Zn);
    });
  }
  Ge(ga, (n) => Qe = n, () => Qe);
  var Xn = s(ga, 2);
  {
    var Qn = (n) => {
      var c = ll();
      let S;
      var $ = k(c), ee = j($, !0);
      Ge($, (oe) => r(h, oe), () => e(h));
      var Se = s($, 2);
      {
        var te = (oe) => {
          var Re = ol(), ze = s(k(Re), 2), Ke = k(ze), ct = j(Ke, !0), $e = s(Ke, 2);
          Ge(Re, (Xe) => r(C, Xe), () => e(C)), x(() => {
            Ke.disabled = e(Ae) || !e(ve), P(ct, e(_t) ? "Change schedule" : "Schedule for later"), $e.disabled = e(Ae) || !e(ve);
          }), R("focusout", Re, (Xe) => {
            Xe.currentTarget.contains(Xe.relatedTarget) || (Xe.currentTarget.open = !1);
          }), R("click", Ke, () => Ot(!0, "schedule")), R("click", $e, () => Ot(!0, "share")), u(oe, Re);
        };
        w(Se, (oe) => {
          a.publicationUrl && oe(te);
        });
      }
      x(() => {
        S = Et(c, 1, "publish-control", null, S, { "has-options": !!a.publicationUrl }), $.disabled = e(Ae) || e(Z) || !e(ve) || e(me) || e(de) || e(p) > 0 || e(pe) === 0 && !e(ie), P(ee, e(Me) ? "Publishing…" : e(_t) ? "Publish now" : e(V) === "published" ? "Update live " + l : "Publish");
      }), R("click", $, Cn), u(n, c);
    }, $n = (n) => {
      var c = cl(), S = j(c);
      Ge(c, ($) => r(q, $), () => e(q)), x(() => {
        E(c, "href", e(Bt)), P(S, `View live ${l} ↗`);
      }), u(n, c);
    };
    w(Xn, (n) => {
      e(Ee) || !e(Bt) ? n(Qn) : n($n, -1);
    });
  }
  var Pr = s(qa, 2);
  {
    var es = (n) => {
      var c = ul(), S = s(k(c), 2);
      x(() => E(S, "href", e(M))), u(n, c);
    };
    w(Pr, (n) => {
      !d && e(V) === "published" && e(M) && n(es);
    });
  }
  var Ar = s(Pr, 2);
  zi(Ar, { get idPrefix() {
    return i;
  }, get contentLabel() {
    return l;
  }, get savedVersion() {
    return e(pe);
  }, get recovery() {
    return e(_e);
  }, get recoveryCopies() {
    return e(B);
  }, get recoveryReview() {
    return e(Z);
  }, get restoring() {
    return e(Le);
  }, get saving() {
    return e(de);
  }, get conflict() {
    return e(me);
  }, get dirty() {
    return e(ie);
  }, get locked() {
    return e(Ae);
  }, onselect: fa, onrestore: Un, ondownload: hr, ondiscard: On, oncontinue: br, onsave: () => Dt().catch(() => {
  }), onreviewsaved: Ln, onshowcopies: () => Ma(!0) });
  var Er = s(Ar, 2);
  {
    var ts = (n) => {
      var c = gl(), S = k(c), $ = j(S, !0), ee = s(S), Se = j(ee, !0), te = s(ee, 2);
      {
        var oe = (Re) => {
          var ze = fl(), Ke = k(ze);
          {
            var ct = (Be) => {
              var dt = dl();
              R("click", dt, () => Dt().catch(() => {
              })), u(Be, dt);
            };
            w(Ke, (Be) => {
              e(me) || Be(ct);
            });
          }
          var $e = s(Ke), Xe = s($e);
          {
            var it = (Be) => {
              var dt = vl();
              x((Ga) => E(dt, "href", Ga), [() => or()]), u(Be, dt);
            };
            w(Xe, (Be) => {
              e(me) && Be(it);
            });
          }
          R("click", $e, hr), u(Re, ze);
        };
        w(te, (Re) => {
          e(_e) || Re(oe);
        });
      }
      x(() => {
        P($, e(me) ? "Your work is still here." : "Something needs your attention."), P(Se, e(Ue));
      }), u(n, c);
    };
    w(Er, (n) => {
      e(Ue) && n(ts);
    });
  }
  var Rr = s(Er, 2);
  {
    var as = (n) => {
      var c = bl();
      u(n, c);
    };
    w(Rr, (n) => {
      e(qe) || n(as);
    });
  }
  var Dr = s(Rr, 2);
  {
    var rs = (n) => {
      var c = Ft(), S = Ze(c);
      an(S, () => e(xe), ($) => {
        {
          let ee = J(() => e(ie) || e(me)), Se = J(() => e(Ae) || !e(ve) ? null : An);
          Ge(Ei($, { get version() {
            return e(pe);
          }, get changed() {
            return e(ee);
          }, prepare: ur, get locate() {
            return e(Se);
          }, onunavailable: () => {
            r(We, e(xe), !0);
          }, request: (te, oe) => kn(a.reviewUrl.replace(a.page.id, e(xe)), te, oe, "The review service is unavailable. Please retry."), get busy() {
            return e(Je);
          }, set busy(te) {
            r(Je, te, !0);
          } }), (te) => r(ue, te), () => e(ue));
        }
      }), u(n, c);
    }, ns = (n) => {
      var c = hl();
      u(n, c);
    };
    w(Dr, (n) => {
      e(ua) ? n(rs) : e(We) === e(xe) && n(ns, 1);
    });
  }
  var Wa = s(Dr, 2);
  let Ur;
  var Lr = k(Wa);
  {
    const n = (oe) => {
      var Re = pl(), ze = Ze(Re), Ke = s(k(ze), 1, !0), ct = s(ze, 2), $e = j(ct), Xe = s(ct, 2);
      Ge(Xe, (it) => tt = it, () => tt), x(() => {
        P(Ke, e(V) === "published" ? e(et) || e(ie) ? "Published · draft changes" : "Published " + l : "Private draft"), E(ct, "for", X), P($e, `${g} title`), E(Xe, "id", X), E(Xe, "placeholder", "Untitled " + l), Xe.disabled = e(Ae);
      }), R("keydown", Xe, (it) => {
        var Be;
        it.key === "Enter" && (it.preventDefault(), (Be = e(ve)) == null || Be.commands.focus());
      }), R("input", Xe, (it) => {
        r(re, it.currentTarget.value.replace(/[\r\n]+/g, " "), !0), it.currentTarget.value = e(re), Xt && r(D, cn(e(re)), !0), lt();
      }), sn(Xe, "clientWidth", (it) => r(Lt, it)), ka(Xe, () => e(re), (it) => r(re, it)), u(oe, Re);
    }, c = (oe) => {
      var Re = _l(), ze = k(Re), Ke = k(ze), ct = s(Ke, 2), $e = s(ze, 2);
      {
        var Xe = (Be) => {
          var dt = ml();
          x(() => dt.disabled = e(Ae)), R("click", dt, () => Ot()), u(Be, dt);
        }, it = (Be) => {
          var dt = yl();
          R("click", dt, () => It.showModal()), u(Be, dt);
        };
        w($e, (Be) => {
          e(ot) && !e(Oe) ? Be(Xe) : Be(it, -1);
        });
      }
      x((Be) => {
        P(Ke, `${e(yt) ?? ""}
                        ${e(yt) === 1 ? "word" : "words"} `), P(ct, ` ${Be ?? ""} min read`);
      }, [() => Math.max(1, Math.ceil(e(yt) / 200))]), u(oe, Re);
    }, S = (oe) => {
      var Re = Ft(), ze = Ze(Re);
      {
        var Ke = (ct) => {
          var $e = wl();
          x(() => {
            E($e, "aria-label", g + " settings"), E($e, "title", g + " settings"), E($e, "aria-pressed", e(Ie)), $e.disabled = e(Ae);
          }), R("click", $e, () => e(Ie) ? za() : Ot()), u(ct, $e);
        };
        w(ze, (ct) => {
          e(Oe) || ct(Ke);
        });
      }
      u(oe, Re);
    };
    let $ = J(() => !e(Ae)), ee = J(() => g + " content"), Se = J(() => a.patternsUrl ? (oe) => {
      r(y, { ...oe, mode: "insert" });
    } : null), te = J(() => a.patternsUrl ? (oe) => {
      r(y, { ...oe, mode: "save" });
    } : null);
    qs(Lr, { get customBlocks() {
      return z;
    }, get resolveGallery() {
      return I;
    }, get initialDocument() {
      return a.page.document;
    }, get editable() {
      return e($);
    }, get ariaLabel() {
      return e(ee);
    }, get isImageSource() {
      return nr;
    }, get isFileSource() {
      return Ks;
    }, get onRequestPatterns() {
      return e(Se);
    }, get onSavePattern() {
      return e(te);
    }, onReady: jn, onChange: zn, onRequestImage: (oe) => {
      r(je, { ...oe, kind: "image" });
    }, onRequestMedia: (oe) => {
      r(je, oe);
    }, header: n, footer: c, toolbarActions: S, $$slots: { header: !0, footer: !0, toolbarActions: !0 } });
  }
  var ss = s(Lr, 2);
  {
    var is = (n) => {
      {
        let c = J(() => g + " settings");
        pi(n, { get label() {
          return e(c);
        }, get outline() {
          return e(bt);
        }, get compact() {
          return e(ot);
        }, onjump: Rn, onclose: za, get showOutline() {
          return e(ae);
        }, set showOutline(S) {
          r(ae, S, !0);
        }, children: (S, $) => {
          var ee = Il(), Se = Ze(ee), te = k(Se), oe = s(k(te), 1, !0), Re = s(te, 2);
          {
            var ze = (Te) => {
              var nt = kl();
              u(Te, nt);
            };
            w(Re, (Te) => {
              e(et) && Te(ze);
            });
          }
          var Ke = s(Re, 2), ct = j(Ke), $e = s(Ke), Xe = k($e), it = j(Xe, !0), Be = s(Xe), dt = s($e, 2), Ga = j(dt, !0), Vr = s(Se, 2);
          {
            var ys = (Te) => {
              var nt = Ft(), He = Ze(nt);
              an(He, () => e(xe), (Mt) => {
                {
                  let Kt = J(() => a.publishingTimezone || "UTC"), Jt = J(() => !!e(Z) || e(me) || e(p) > 0);
                  ui(Mt, { load: () => Ea(a.publicationUrl.replace(a.page.id, e(xe)), "GET"), submit: (aa) => Ea(a.publicationUrl.replace(a.page.id, e(xe)), "POST", aa), prepare: ur, get timezone() {
                    return e(Kt);
                  }, get version() {
                    return e(pe);
                  }, get changed() {
                    return e(ie);
                  }, get disabled() {
                    return e(Ae);
                  }, get draftBlocked() {
                    return e(Jt);
                  }, get refresh() {
                    return e(ke);
                  }, get focusRequest() {
                    return e(f);
                  }, onfocused: () => r(f, null), onbusy: Pn, onstate: (aa) => Oa(aa.schedule) });
                }
              }), u(Te, nt);
            };
            w(Vr, (Te) => {
              a.publicationUrl && Te(ys);
            });
          }
          var Kr = s(Vr, 2);
          {
            var _s = (Te) => {
              var nt = Tl(), He = s(k(nt), 2);
              {
                var Mt = (kt) => {
                  var Wt = xl(), Xa = Ze(Wt), Qr = s(Xa, 2), ha = s(Qr, 2);
                  x(() => {
                    E(Xa, "src", e(A).src), E(Xa, "alt", e(A).alt || ""), E(Qr, "for", i + "-featured-alt"), E(ha, "id", i + "-featured-alt"), zt(ha, e(A).alt || ""), ha.disabled = e(Ae);
                  }), R("input", ha, (Rs) => {
                    r(A, { ...e(A), alt: Rs.currentTarget.value }), lt();
                  }), u(kt, Wt);
                };
                w(He, (kt) => {
                  e(A) && kt(Mt);
                });
              }
              var Kt = s(He, 2), Jt = k(Kt), aa = j(Jt, !0), As = s(Jt);
              {
                var Es = (kt) => {
                  var Wt = Sl();
                  x(() => Wt.disabled = e(Ae)), R("click", Wt, () => {
                    r(A, null), lt();
                  }), u(kt, Wt);
                };
                w(As, (kt) => {
                  e(A) && kt(Es);
                });
              }
              var Xr = s(Kt, 4), ra = s(Xr, 2);
              Ge(ra, (kt) => r(Pt, kt), () => e(Pt)), x(() => {
                Jt.disabled = e(Ae), P(aa, e(A) ? "Change featured image" : "Choose featured image"), E(Xr, "for", ne), E(ra, "id", ne), zt(ra, e(Y)), ra.disabled = e(Ae);
              }), R("click", Jt, () => {
                r(G, !0);
              }), R("input", ra, (kt) => {
                r(Y, kt.currentTarget.value, !0), lt();
              }), u(Te, nt);
            };
            w(Kr, (Te) => {
              d && Te(_s);
            });
          }
          var Jr = s(Kr, 2);
          {
            var ws = (Te) => {
              {
                let nt = J(() => e(Ae) || e(me));
                Xi(Te, { get value() {
                  return e(H);
                }, request: (He, Mt) => Ea(a.seriesUrl, He, Mt), get manageUrl() {
                  return a.manageSeriesUrl;
                }, get disabled() {
                  return e(nt);
                }, onchange: (He) => {
                  r(H, He), lt();
                }, onbusy: (He) => {
                  r(p, e(p) + (He ? 1 : -1));
                }, get options() {
                  return e(L);
                }, set options(He) {
                  r(L, He);
                } });
              }
            };
            w(Jr, (Te) => {
              d && a.seriesUrl && Te(ws);
            });
          }
          var Wr = s(Jr, 2);
          {
            let Te = J(() => (U == null ? void 0 : U.search) || null), nt = J(() => U ? Sn : null);
            _o(Wr, { get seo() {
              return e(W);
            }, get taxonomyIds() {
              return e(le);
            }, get terms() {
              return e(b);
            }, get onTagSearch() {
              return e(Te);
            }, get onTagCreate() {
              return e(nt);
            }, onterms: (He) => {
              r(b, [...e(b).filter((Mt) => !He.some((Kt) => Kt.id === Mt.id)), ...He]);
            }, get isPost() {
              return d;
            }, get title() {
              return e(re);
            }, get excerpt() {
              return e(Y);
            }, get locked() {
              return e(Ae);
            }, onchange: (He) => {
              He.seo && r(W, He.seo), He.taxonomyIds && r(le, He.taxonomyIds), lt();
            }, onimage: () => {
              r(se, !0);
            } });
          }
          var Yr = s(Wr, 2), Hr = s(k(Yr), 2), ba = k(Hr), ks = s(ba), xs = j(ks), Gr = s(Hr, 2), Za = k(Gr), Ss = s(Gr, 2), Ts = j(Ss), Zr = s(Yr, 2);
          {
            var Cs = (Te) => {
              qo(Te, { get value() {
                return e(K);
              }, get options() {
                return a.sidebarOptions;
              }, get locked() {
                return e(Ae);
              }, onchange: (nt) => {
                r(K, nt), lt();
              } });
            };
            w(Zr, (Te) => {
              !d && a.sidebarOptions && Te(Cs);
            });
          }
          var Is = s(Zr, 2);
          {
            var Ps = (Te) => {
              var nt = Cl(), He = j(nt);
              x(() => {
                nt.disabled = e(Ae) || e(Z) || e(me) || e(p) > 0, P(He, `Unpublish ${l}`);
              }), R("click", nt, () => ja("unpublish")), u(Te, nt);
            };
            w(Is, (Te) => {
              e(V) === "published" && Te(Ps);
            });
          }
          x(() => {
            Et(te, 1, `badge badge-${e(V) ?? ""}`, "svelte-19qm393"), P(oe, e(ca) || (e(V) === "published" ? "Published" : "Draft")), E(Ke, "for", F), P(ct, `${g} URL`), P(it, a.publicBase || "/"), E(Be, "id", F), E(Be, "placeholder", "your-" + l + "-title"), Be.disabled = e(Ae), P(Ga, a.page.routeKey === "blog.index" ? "Posts, categories and tags follow this URL. Publishing a new one keeps old links working." : "Publishing a new URL keeps old links working."), ia(ba, e(fe)), ba.disabled = e(Ae), P(xs, `Show ${l} title`), ia(Za, e(ge)), Za.disabled = e(Ae), P(Ts, `Keep a title to find this ${l} in the admin, menus and browser tabs. You can hide it on
                        the website and add your own heading in the content.`);
          }), R("input", Be, () => {
            Xt = !1, lt();
          }), ka(Be, () => e(D), (Te) => r(D, Te)), R("change", ba, (Te) => {
            r(fe, Te.currentTarget.checked, !0), lt();
          }), R("change", Za, (Te) => {
            r(ge, Te.currentTarget.checked, !0), lt();
          }), u(S, ee);
        }, $$slots: { default: !0 } });
      }
    };
    w(ss, (n) => {
      e(Ie) && n(is);
    });
  }
  var Ya = s(Wa, 2), os = s(k(Ya), 10);
  Ge(Ya, (n) => It = n, () => It);
  var Or = s(Ya, 2);
  {
    var ls = (n) => {
      {
        let c = J(() => ({ ...a, page: { ...a.page, id: e(xe), version: e(pe) } }));
        er(n, { get media() {
          return T;
        }, get config() {
          return e(c);
        }, get initialImage() {
          return e(W).socialImage;
        }, onSelectImage: (S) => {
          r(W, { ...e(W), socialImage: S }), lt();
        }, onclose: () => {
          r(se, !1);
        } });
      }
    };
    w(Or, (n) => {
      e(se) && n(ls);
    });
  }
  var jr = s(Or, 2);
  {
    var cs = (n) => {
      {
        let c = J(() => ({ ...a, page: { ...a.page, id: e(xe), version: e(pe) } }));
        er(n, { get media() {
          return T;
        }, get config() {
          return e(c);
        }, get initialImage() {
          return e(A);
        }, onSelectImage: (S) => {
          r(A, S), lt();
        }, onclose: () => {
          r(G, !1);
        } });
      }
    };
    w(jr, (n) => {
      e(G) && n(cs);
    });
  }
  var zr = s(jr, 2);
  {
    var us = (n) => {
      Fs(n, { get config() {
        return a;
      }, get editor() {
        return e(ve);
      }, get request() {
        return e(y);
      }, onclose: () => {
        r(y, null);
      } });
    };
    w(zr, (n) => {
      e(y) && e(ve) && n(us);
    });
  }
  var Nr = s(zr, 2);
  {
    var ds = (n) => {
      {
        let c = J(() => ({ ...a, page: { ...a.page, id: e(xe), version: e(pe) } })), S = J(() => e(je).position ?? null);
        Vs(n, { get editor() {
          return e(ve);
        }, get media() {
          return T;
        }, get config() {
          return e(c);
        }, get index() {
          return e(je).index;
        }, get position() {
          return e(S);
        }, get range() {
          return e(je).range;
        }, onclose: () => {
          r(je, null);
        } });
      }
    }, vs = (n) => {
      {
        let c = J(() => ({ ...a, page: { ...a.page, id: e(xe), version: e(pe) } })), S = J(() => e(je).position ?? null), $ = J(() => e(je).kind || "image"), ee = J(() => e(je).sourceUrl || e(je).source || "");
        er(n, { get editor() {
          return e(ve);
        }, get media() {
          return T;
        }, get config() {
          return e(c);
        }, get index() {
          return e(je).index;
        }, get position() {
          return e(S);
        }, get range() {
          return e(je).range;
        }, get kind() {
          return e($);
        }, get initialSource() {
          return e(ee);
        }, onclose: () => {
          r(je, null);
        } });
      }
    };
    w(Nr, (n) => {
      e(je) && e(ve) && e(je).kind === "gallery" ? n(ds) : e(je) && e(ve) && n(vs, 1);
    });
  }
  var ta = s(Nr, 2), Br = k(ta), Mr = k(Br), fs = k(Mr), gs = j(fs), qr = s(Mr), Ha = k(qr), Fr = s(Ha), bs = s(qr), hs = s(Br, 2);
  {
    var ps = (n) => {
      var c = Rl(), S = k(c);
      {
        var $ = (te) => {
          var oe = Pl();
          u(te, oe);
        }, ee = (te) => {
          var oe = Al(), Re = k(oe), ze = j(Re, !0), Ke = s(Re);
          x(() => P(ze, e(Pe))), R("click", Ke, fr), u(te, oe);
        }, Se = (te) => {
          var oe = El();
          let Re;
          x(() => {
            E(oe, "title", "Private " + l + " preview"), E(oe, "srcdoc", e(he)), Re = Et(oe, 1, "", null, Re, { mobile: e(ye) === "mobile" });
          }), u(te, oe);
        };
        w(S, (te) => {
          e(Ye) ? te($) : e(Pe) ? te(ee, 1) : te(Se, -1);
        });
      }
      u(n, c);
    };
    w(hs, (n) => {
      e(O) && n(ps);
    });
  }
  Ge(ta, (n) => ut = n, () => ut);
  var ms = s(ta, 2);
  {
    let n = J(() => a.publishingTimezone || "UTC");
    Fi(ms, { get idPrefix() {
      return i;
    }, get contentLabel() {
      return l;
    }, get proposal() {
      return e(Ce);
    }, get timezone() {
      return e(n);
    }, get locked() {
      return e(Ae);
    }, onconfirm: In, get dialog() {
      return e(Ne);
    }, set dialog(c) {
      r(Ne, c, !0);
    } });
  }
  Ge(ea, (n) => N = n, () => N), x(() => {
    pr = Et(ea, 1, "block-editor-shell", null, pr, { "focus-mode": e(Oe) }), mr = Os(ea, "", mr, { "--editor-actions-height": e(ft) + "px" }), wr = Et(Fa, 1, "editor-save-status", null, wr, { "needs-attention": e(ie) || e(me) }), P(Mn, e(Ca)), Va.disabled = !e(ie) || e(de) || e(Ae) || e(me), Ka.disabled = e(Ae) || !e(ve), Ja.disabled = e(Ae) || !e(ve), Ur = Et(Wa, 1, "writing-layout", null, Ur, { "settings-hidden": !e(Ie) || e(ot) }), E(ta, "aria-label", g + " preview"), P(gs, `${g} preview`), E(Ha, "aria-pressed", e(ye) === "desktop"), E(Fr, "aria-pressed", e(ye) === "mobile");
  }), R("click", Va, () => Dt().catch(() => {
  })), R("click", Ka, () => fr()), R("focusout", ga, (n) => {
    n.currentTarget.contains(n.relatedTarget) || (n.currentTarget.open = !1);
  }), R("click", Ja, () => Ot()), R("click", Tr, () => {
    Qe.open = !1, pt.focus({ preventScroll: !0 }), It.showModal();
  }), sn(qa, "offsetHeight", (n) => r(ft, n)), R("click", os, () => It.close()), Gt("close", ta, () => {
    ut.open || vr();
  }), R("click", Ha, () => {
    r(ye, "desktop");
  }), R("click", Fr, () => {
    r(ye, "mobile");
  }), R("click", bs, vr), u(o, ea), Ct();
}
St(["click", "focusout", "keydown", "input", "change"]);
export {
  Fl as default
};
