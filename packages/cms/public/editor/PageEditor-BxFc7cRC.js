var Os = Object.defineProperty;
var tn = (o) => {
  throw TypeError(o);
};
var js = (o, t, i) => t in o ? Os(o, t, { enumerable: !0, configurable: !0, writable: !0, value: i }) : o[t] = i;
var an = (o, t, i) => js(o, typeof t != "symbol" ? t + "" : t, i), $a = (o, t, i) => t.has(o) || tn("Cannot " + i);
var Dt = (o, t, i) => ($a(o, t, "read from private field"), i ? i.call(o) : t.get(o)), ia = (o, t, i) => t.has(o) ? tn("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(o) : t.set(o, i), er = (o, t, i, a) => ($a(o, t, "write to private field"), a ? a.call(o, i) : t.set(o, i), i), rn = (o, t, i) => ($a(o, t, "access private method"), i);
import { p as Qt, i as w, a as Ia, s as E, b as zs, c as u, d as Ct, e as Bt, f as v, g as Ft, t as oa, h as rr, j as la, k as Bs } from "./disclose-version-CnlG9XNs.js";
import { b as We, a as Sa, o as nr, c as Ns } from "./index-client-DFzcSHFW.js";
import { e as bn, u as Zt, r as Ms, t as qs, d as kt, p as xt, a as ca, g as e, s, c as k, b as r, f as x, h as I, i as R, j as St, k as m, l as K, m as Ye, o as B, n as Xt, q as pt, v as wt, w as Fs, $ as Vs, x as ya } from "./main-CgK37ROP.js";
import { k as nn, M as tr } from "./MediaLibrary-CCkRXCX7.js";
import { p as ke } from "./props-CAY96Zv3.js";
import { s as Ks, R as Js, a as sn, P as Ws, G as Ys } from "./GalleryDialog-u_R73ocW.js";
import { e as It, i as Vt } from "./each-CYLX-48P.js";
import { i as sr, a as Hs } from "./image-policy-dzrPpgfP.js";
function on(o, t, i) {
  bn(() => {
    var a = Zt(() => t(o, i == null ? void 0 : i()) || {});
    if (a != null && a.destroy)
      return () => a.destroy();
  });
}
var zt, Gt, ua, Ta, hn;
const Ca = class Ca {
  constructor(t) {
    ia(this, Ta);
    ia(this, zt, /* @__PURE__ */ new WeakMap());
    ia(this, Gt);
    ia(this, ua);
    er(this, ua, t);
  }
  observe(t, i) {
    var a = Dt(this, zt).get(t) || /* @__PURE__ */ new Set();
    return a.add(i), Dt(this, zt).set(t, a), rn(this, Ta, hn).call(this).observe(t, Dt(this, ua)), () => {
      var d = Dt(this, zt).get(t);
      d.delete(i), d.size === 0 && (Dt(this, zt).delete(t), Dt(this, Gt).unobserve(t));
    };
  }
};
zt = new WeakMap(), Gt = new WeakMap(), ua = new WeakMap(), Ta = new WeakSet(), hn = function() {
  return Dt(this, Gt) ?? er(this, Gt, new ResizeObserver((t) => {
    for (var i of t) {
      Ca.entries.set(i.target, i);
      for (var a of Dt(this, zt).get(i.target) || [])
        a(i);
    }
  }));
}, an(Ca, "entries", /* @__PURE__ */ new WeakMap());
let ar = Ca;
var Gs = new ar({ box: "border-box" });
function ln(o, t, i) {
  var a = Gs.observe(o, () => i(o[t]));
  bn(() => (Zt(() => i(o[t])), a));
}
function pn(o, t, i, a, d) {
  var l = () => {
    a(i[o]);
  };
  i.addEventListener(t, l), d ? Ms(() => {
    i[o] = d();
  }) : l(), (i === document.body || i === window || i === document) && qs(() => {
    i.removeEventListener(t, l);
  });
}
var Zs = v('<small class="svelte-15nd7o5"> </small>'), Xs = v('<small class="svelte-15nd7o5">Preview link active</small>'), Qs = v('<p class="form-alert" role="alert"> </p> <button type="button" class="text-link">Refresh publication status</button>', 1), $s = v('<p class="settings-note" role="status">Loading publication status…</p>'), ei = v('<p class="form-alert" role="alert"> </p>'), cn = v('<p class="settings-note" role="status"> </p>'), ti = v('<strong class="svelte-15nd7o5"> </strong>'), ai = v('<p class="danger-text"> </p>'), ri = v('<p class="settings-note">A restore paused this schedule. Choose a future date and time to schedule your current draft.</p>'), ni = v('<p class="settings-note">This publication needs a new schedule. Check your draft and choose a future date and time.</p>'), si = v('<p class="settings-note">This is due and goes live in a moment.</p>'), ii = v('<p class="settings-note">Your latest saved draft goes live at this time, including changes you save before then.</p>'), oi = v('<p class="settings-note">Save your draft to include your latest changes.</p>'), li = v('<div class="publication-summary svelte-15nd7o5"><span> </span> <!> <p class="svelte-15nd7o5"><time> </time> </p></div> <!> <!> <!>', 1), ci = v(`<p class="settings-note">Choose when this goes live. Your latest saved draft is published at that time, so you can keep editing
                until then.</p>`), ui = v('<button type="button" class="text-link">Cancel schedule</button>'), di = v('<button type="button" class="text-link">Revoke link</button>'), vi = v('<label class="svelte-15nd7o5">Preview link</label><input type="url" readonly="" class="svelte-15nd7o5"/> <p class="microcopy"> </p> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small">Copy link</button> <a class="text-link" target="_blank" rel="noopener noreferrer">Open shared preview ↗</a></div> <!>', 1), fi = v('<section id="publication" class="settings-section publication-panel svelte-15nd7o5" aria-label="Publication" tabindex="-1"><details class="svelte-15nd7o5"><summary class="svelte-15nd7o5"><span>Publication</span><!></summary> <!> <!> <!> <!> <label class="svelte-15nd7o5">Publish date and time</label> <input type="datetime-local" class="svelte-15nd7o5"/> <p class="microcopy"> </p> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small"> </button> <!></div> <div class="publication-sharing svelte-15nd7o5"><h3 class="svelte-15nd7o5">Share a draft preview</h3> <p class="microcopy">A read-only snapshot. Updating the link replaces it and revokes the previous link. Forms are disabled.</p> <label class="svelte-15nd7o5">Link expires after</label> <select class="svelte-15nd7o5"><option>1 day</option><option>7 days</option><option>30 days</option></select> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small"> </button><!></div> <!></div></details></section>');
function gi(o, t) {
  const i = Qt();
  xt(t, !0);
  let a = ke(t, "timezone", 3, "UTC"), d = ke(t, "version", 3, 0), l = ke(t, "changed", 3, !1), b = ke(t, "disabled", 3, !1), T = ke(t, "draftBlocked", 3, !1), C = ke(t, "refresh", 3, 0), U = ke(t, "focusRequest", 3, null), p = ke(t, "onbusy", 3, () => {
  }), L = ke(t, "onstate", 3, () => {
  }), y = ke(t, "onfocused", 3, () => {
  }), N = m({ schedule: null, preview: null }), M = m(""), X = m(7), F = m(!1), ne = m(!1), re = m(""), D = m(""), W = m(""), A = m(""), H = m(null), se = m(null), J = m(null), V = m(null), oe = 0, Y = K(() => e(N).schedule), ce = K(() => {
    var g;
    return ((g = e(Y)) == null ? void 0 : g.status) === "scheduled" && Date.parse(e(Y).at) <= Date.now();
  }), ge = K(() => {
    var g;
    return e(ce) ? "Due" : { scheduled: "Scheduled", paused: "Paused", failed: "Failed", processing: "Publishing" }[(g = e(Y)) == null ? void 0 : g.status] ?? "Needs attention";
  }), de = K(() => {
    var g, O;
    return e(ce) || ((g = e(Y)) == null ? void 0 : g.status) === "paused" || ((O = e(Y)) == null ? void 0 : O.status) === "failed";
  });
  function G(g) {
    if (!g) return "";
    const O = new Intl.DateTimeFormat("en-CA", { timeZone: a(), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(g)), he = Object.fromEntries(O.map((Ee) => [Ee.type, Ee.value]));
    return he.year + "-" + he.month + "-" + he.day + "T" + he.hour + ":" + he.minute;
  }
  function z(g) {
    return new Intl.DateTimeFormat(void 0, { timeZone: a(), dateStyle: "medium", timeStyle: "short" }).format(new Date(g));
  }
  function Q(g) {
    var he, Ee, _e, Ke, at;
    const O = g.schedule;
    ((O == null ? void 0 : O.revision) !== ((he = e(Y)) == null ? void 0 : he.revision) || (O == null ? void 0 : O.at) !== ((Ee = e(Y)) == null ? void 0 : Ee.at) || (O == null ? void 0 : O.status) !== ((_e = e(Y)) == null ? void 0 : _e.status)) && r(M, Date.parse(O == null ? void 0 : O.at) > Date.now() ? G(O.at) : "", !0), ((Ke = g.preview) == null ? void 0 : Ke.url) !== ((at = e(N).preview) == null ? void 0 : at.url) && r(A, ""), r(N, g), L()(g);
  }
  async function xe() {
    const g = ++oe;
    r(re, "");
    try {
      const O = await t.load();
      if (g !== oe) return;
      Q(O), r(ne, !0);
    } catch (O) {
      g === oe && r(re, O.message, !0);
    }
  }
  ca(() => (C(), Zt(xe), () => {
    ++oe;
  })), ca(() => {
    var he;
    if (!U() || !e(ne)) return;
    const g = U().field === "share" ? e(V) : e(J), O = g && !g.disabled ? g : e(se);
    O == null || O.focus({ preventScroll: !0 }), (he = O == null ? void 0 : O.scrollIntoView) == null || he.call(O, { block: "nearest" }), Zt(y());
  });
  async function qe() {
    var O, he, Ee, _e, Ke;
    const g = (O = e(N).preview) == null ? void 0 : O.url;
    if (g)
      try {
        await navigator.clipboard.writeText(g), ((he = e(N).preview) == null ? void 0 : he.url) === g && r(A, "Preview link copied.");
      } catch {
        if (((Ee = e(N).preview) == null ? void 0 : Ee.url) !== g) return;
        r(A, "Copy the selected link."), (_e = e(H)) == null || _e.focus(), (Ke = e(H)) == null || Ke.select();
      }
  }
  async function Ie(g) {
    var Ee;
    const O = g === "schedule" || g === "share";
    if (!e(ne) || e(F) || b() || O && T()) return;
    const he = ((Ee = e(Y)) == null ? void 0 : Ee.revision) ?? null;
    r(F, !0), r(W, ""), r(D, ""), p()(!0);
    try {
      const _e = O ? { action: g, version: await t.prepare(), at: e(M), days: Number(e(X)) } : { action: g, version: d() };
      (g === "schedule" || g === "cancel") && (_e.scheduleRevision = he);
      const Ke = await t.submit(_e);
      ++oe, Q(Ke), r(D, { schedule: "Scheduled. Your latest saved draft goes live at that time.", cancel: "Schedule cancelled. Your draft is kept.", share: "Preview link is ready. Anyone with this link can read this saved version.", revoke: "The preview link has been revoked." }[g], !0);
    } catch (_e) {
      _e.scheduleConflict && (++oe, Q({ ...e(N), schedule: _e.schedule })), r(W, _e.message, !0);
    } finally {
      r(F, !1), p()(!1);
    }
  }
  var Fe = fi(), h = k(Fe), P = k(h), f = s(k(P));
  {
    var q = (g) => {
      var O = Zs(), he = B(O, !0);
      x(() => I(he, e(ge))), u(g, O);
    }, le = (g) => {
      var O = Xs();
      u(g, O);
    };
    w(f, (g) => {
      e(Y) ? g(q) : e(N).preview && g(le, 1);
    });
  }
  var He = s(P, 2);
  {
    var Ve = (g) => {
      var O = Qs(), he = Ye(O), Ee = B(he, !0), _e = s(he, 2);
      x(() => {
        I(Ee, e(re)), _e.disabled = b() || e(F);
      }), R("click", _e, xe), u(g, O);
    }, it = (g) => {
      var O = $s();
      u(g, O);
    };
    w(He, (g) => {
      e(re) ? g(Ve) : e(ne) || g(it, 1);
    });
  }
  var nt = s(He, 2);
  {
    var $e = (g) => {
      var O = ei(), he = B(O, !0);
      x(() => I(he, e(W))), u(g, O);
    };
    w(nt, (g) => {
      e(W) && g($e);
    });
  }
  var fe = s(nt, 2);
  {
    var ye = (g) => {
      var O = cn(), he = B(O, !0);
      x(() => I(he, e(D))), u(g, O);
    };
    w(fe, (g) => {
      e(D) && g(ye);
    });
  }
  var Z = s(fe, 2);
  {
    var Le = (g) => {
      var O = li(), he = Ye(O), Ee = k(he);
      let _e;
      var Ke = B(Ee, !0), at = s(Ee, 2);
      {
        var pe = (Ue) => {
          var tt = ti(), Jt = B(tt, !0);
          x(() => I(Jt, e(Y).title)), u(Ue, tt);
        };
        w(at, (Ue) => {
          e(Y).title && Ue(pe);
        });
      }
      var st = s(at, 2), Tt = k(st), mt = B(Tt, !0), ze = s(Tt), me = s(he, 2);
      {
        var Ot = (Ue) => {
          var tt = ai(), Jt = B(tt, !0);
          x(() => I(Jt, e(Y).error)), u(Ue, tt);
        };
        w(me, (Ue) => {
          e(Y).error && Ue(Ot);
        });
      }
      var Kt = s(me, 2);
      {
        var Se = (Ue) => {
          var tt = ri();
          u(Ue, tt);
        }, yt = (Ue) => {
          var tt = ni();
          u(Ue, tt);
        }, da = (Ue) => {
          var tt = si();
          u(Ue, tt);
        }, va = (Ue) => {
          var tt = ii();
          u(Ue, tt);
        };
        w(Kt, (Ue) => {
          e(Y).status === "paused" ? Ue(Se) : e(Y).status === "failed" ? Ue(yt, 1) : e(ce) ? Ue(da, 2) : Ue(va, -1);
        });
      }
      var fa = s(Kt, 2);
      {
        var Nt = (Ue) => {
          var tt = oi();
          u(Ue, tt);
        };
        w(fa, (Ue) => {
          !e(de) && l() && Ue(Nt);
        });
      }
      x((Ue) => {
        _e = Ct(Ee, 1, "badge", null, _e, { "badge-draft": e(Y).status === "paused" || e(Y).status === "failed" }), I(Ke, e(ge)), E(Tt, "datetime", e(Y).at), I(mt, Ue), I(ze, ` · ${a() ?? ""}`);
      }, [() => z(e(Y).at)]), u(g, O);
    }, Ge = (g) => {
      var O = ci();
      u(g, O);
    };
    w(Z, (g) => {
      e(Y) ? g(Le) : e(ne) && g(Ge, 1);
    });
  }
  var be = s(Z, 2), Pe = s(be, 2);
  We(Pe, (g) => r(J, g), () => e(J));
  var j = s(Pe, 2), ue = B(j), ve = s(j, 2), Oe = k(ve), Qe = B(Oe, !0), Me = s(Oe, 2);
  {
    var bt = (g) => {
      var O = ui();
      x(() => O.disabled = b() || e(F)), R("click", O, () => Ie("cancel")), u(g, O);
    };
    w(Me, (g) => {
      e(Y) && g(bt);
    });
  }
  var ht = s(ve, 2), Ut = s(k(ht), 4), ot = s(Ut, 2), Pt = k(ot);
  Pt.value = Pt.__value = 1;
  var Lt = s(Pt);
  Lt.value = Lt.__value = 7;
  var _ = s(Lt);
  _.value = _.__value = 30, We(ot, (g) => r(V, g), () => e(V)), Ia(ot);
  var ae = s(ot, 2), De = k(ae), Ae = B(De, !0), dt = s(De);
  {
    var vt = (g) => {
      var O = di();
      x(() => O.disabled = b() || e(F)), R("click", O, () => Ie("revoke")), u(g, O);
    };
    w(dt, (g) => {
      e(N).preview && g(vt);
    });
  }
  var At = s(ae, 2);
  {
    var lt = (g) => {
      var O = vi(), he = Ye(O), Ee = s(he);
      We(Ee, (ze) => r(H, ze), () => e(H));
      var _e = s(Ee, 2), Ke = B(_e), at = s(_e, 2), pe = k(at), st = s(pe, 2), Tt = s(at, 2);
      {
        var mt = (ze) => {
          var me = cn(), Ot = B(me, !0);
          x(() => I(Ot, e(A))), u(ze, me);
        };
        w(Tt, (ze) => {
          e(A) && ze(mt);
        });
      }
      x((ze) => {
        E(he, "for", i + "-link"), E(Ee, "id", i + "-link"), Bt(Ee, e(N).preview.url), I(Ke, `Expires ${ze ?? ""}.`), pe.disabled = b() || e(F), E(st, "href", e(N).preview.url);
      }, [() => z(e(N).preview.expiresAt)]), R("click", Ee, (ze) => ze.currentTarget.select()), R("click", pe, qe), u(g, O);
    };
    w(At, (g) => {
      e(N).preview && g(lt);
    });
  }
  We(Fe, (g) => r(se, g), () => e(se)), x(() => {
    E(be, "for", i + "-at"), E(Pe, "id", i + "-at"), Pe.disabled = !e(ne) || b() || e(F) || T(), I(ue, `Times use ${a() ?? ""}.`), Oe.disabled = !e(ne) || b() || e(F) || T() || !e(M), I(Qe, e(de) ? "Schedule again" : e(Y) ? "Change time" : "Schedule"), E(Ut, "for", i + "-days"), E(ot, "id", i + "-days"), ot.disabled = !e(ne) || b() || e(F) || T(), De.disabled = !e(ne) || b() || e(F) || T(), I(Ae, e(N).preview ? "Update preview link" : "Create preview link");
  }), Sa(Pe, () => e(M), (g) => r(M, g)), R("click", Oe, () => Ie("schedule")), zs(ot, () => e(X), (g) => r(X, g)), R("click", De, () => Ie("share")), u(o, Fe), St();
}
kt(["click"]);
var bi = v('<button type="button" class="button button-secondary button-small">Close settings</button>'), hi = v('<button type="button"> </button>'), pi = v('<p class="microcopy">Add headings to navigate your document.</p>'), mi = v('<div class="writing-settings-heading"><div role="group" aria-label="Document panel"><button type="button">Settings</button> <button type="button"> </button></div> <!></div> <div class="writing-settings-body"><!></div> <nav class="writing-settings-body" aria-label="Document outline"></nav>', 1), yi = v('<dialog class="writing-settings"><!></dialog>'), _i = v('<aside class="writing-settings" tabindex="-1"><!></aside>');
function wi(o, t) {
  xt(t, !0);
  const i = (p) => {
    var L = mi(), y = Ye(L), N = k(y), M = k(N), X = s(M, 2), F = B(X), ne = s(N, 2);
    {
      var re = (H) => {
        var se = bi();
        R("click", se, function(...J) {
          var V;
          (V = t.onclose) == null || V.apply(this, J);
        }), u(H, se);
      };
      w(ne, (H) => {
        t.compact && H(re);
      });
    }
    var D = s(y, 2), W = k(D);
    Ks(W, () => t.children);
    var A = s(D, 2);
    It(A, 21, () => t.outline, Vt, (H, se) => {
      var J = hi();
      let V;
      var oe = B(J, !0);
      x(() => {
        V = Ct(J, 1, "outline-item", null, V, { subheading: e(se).level > 2 }), I(oe, e(se).title);
      }), R("click", J, () => t.onjump(e(se).pos)), u(H, J);
    }, (H) => {
      var se = pi();
      u(H, se);
    }), x(() => {
      E(M, "aria-pressed", !a()), E(X, "aria-pressed", a()), I(F, `Outline${t.outline.length ? " · " + t.outline.length : ""}`), E(D, "hidden", a()), E(A, "hidden", !a());
    }), R("click", M, () => a(!1)), R("click", X, () => a(!0)), u(p, L);
  };
  let a = ke(t, "showOutline", 15, !1);
  function d(p) {
    const L = document.activeElement;
    return p.showModal(), { destroy() {
      p.close(), L != null && L.isConnected && L.focus({ preventScroll: !0 });
    } };
  }
  function l(p) {
    function L() {
      const N = window.innerHeight - p.getBoundingClientRect().top - 12;
      p.style.maxHeight = Math.max(180, Math.floor(N)) + "px";
    }
    const y = new ResizeObserver(L);
    return y.observe(p.closest(".block-editor-shell")), window.addEventListener("scroll", L), window.addEventListener("resize", L), L(), { destroy() {
      y.disconnect(), window.removeEventListener("scroll", L), window.removeEventListener("resize", L);
    } };
  }
  var b = Ft(), T = Ye(b);
  {
    var C = (p) => {
      var L = yi(), y = k(L);
      i(y), on(L, (N) => d == null ? void 0 : d(N)), x(() => E(L, "aria-label", t.label)), Xt("cancel", L, function(...N) {
        var M;
        (M = t.onclose) == null || M.apply(this, N);
      }), u(p, L);
    }, U = (p) => {
      var L = _i(), y = k(L);
      i(y), on(L, (N) => l == null ? void 0 : l(N)), x(() => E(L, "aria-label", t.label)), u(p, L);
    };
    w(T, (p) => {
      t.compact ? p(C) : p(U, -1);
    });
  }
  u(o, b), St();
}
kt(["click"]);
var ki = v('<small class="svelte-ljisg"> </small>'), xi = v('<small class="svelte-ljisg">Review unavailable</small>'), Si = v('<p role="status" class="svelte-ljisg">Reviewing your saved draft…</p>'), Ti = v('<p class="form-alert svelte-ljisg" role="alert"> </p>'), Ci = v('<p class="svelte-ljisg">The draft has changed since this review. Choose <strong>Review draft</strong> for updated feedback.</p>'), Ii = v('<p class="settings-note svelte-ljisg" role="status"> </p>'), Pi = v('<button type="button" class="text-link svelte-ljisg">Find passage</button> <!>', 1), Ai = v('<li class="svelte-ljisg"><blockquote class="svelte-ljisg"> </blockquote> <p class="svelte-ljisg"> </p> <p class="svelte-ljisg"><strong>Suggestion</strong> </p> <!></li>'), Ei = v('<ol class="svelte-ljisg"></ol>'), Ri = v('<p class="svelte-ljisg"> </p>'), Di = v("<!> <!>", 1), Ui = v('<details class="draft-review svelte-ljisg"><summary class="svelte-ljisg">Editorial review <!> <!></summary> <!> <!> <!></details>');
function Li(o, t) {
  xt(t, !0);
  let i = ke(t, "busy", 15, !1), a = m(null), d = m(""), l = m(!1), b = m(!1), T = m(!1), C = m(null), U = K(() => t.version > 0), p = K(() => e(a) && (e(a).version !== t.version || t.changed || e(T)));
  function L(D, W = null) {
    const A = D == null ? void 0 : D.review;
    if (A === null && W === null) return null;
    if (!Number.isSafeInteger(A == null ? void 0 : A.version) || A.version < 1 || W !== null && A.version !== W || !Array.isArray(A.findings) || !A.findings.every((H) => H && ["quote", "reason", "suggestion"].every((se) => typeof H[se] == "string")))
      throw new Error("The review service returned unreadable feedback. Please retry.");
    return A;
  }
  ca(() => {
    if (!e(U) || e(b)) return;
    let D = !0;
    return t.request("GET").then((W) => {
      D && !e(b) && r(a, L(W));
    }).catch((W) => {
      D && !e(b) && y(W);
    }), () => {
      D = !1;
    };
  });
  function y(D) {
    if (D.status === 404) {
      t.onunavailable();
      return;
    }
    r(d, D.message, !0), D.draftChanged && r(T, !0);
  }
  async function N(D, W) {
    r(C, null);
    const A = await t.locate(D.quote, e(a).version);
    A === "missing" ? r(C, { index: W, text: "This quote could not be matched to a passage in the editor." }, !0) : A === "multiple" && r(C, { index: W, text: "This quote appears in more than one place in the draft." }, !0);
  }
  async function M() {
    if (!i()) {
      i(!0), r(b, !0), r(d, ""), r(C, null), r(l, !0);
      try {
        const D = await t.prepare();
        r(a, L(await t.request("POST", { version: D }), D)), r(T, !1);
      } catch (D) {
        y(D);
      } finally {
        i(!1);
      }
    }
  }
  var X = { run: M }, F = Ft(), ne = Ye(F);
  {
    var re = (D) => {
      var W = Ui(), A = k(W), H = s(k(A));
      {
        var se = (z) => {
          var Q = ki(), xe = B(Q);
          x(() => I(xe, `Version ${e(a).version ?? ""}${e(p) ? " · Out of date" : ""}`)), u(z, Q);
        };
        w(H, (z) => {
          e(a) && z(se);
        });
      }
      var J = s(H, 2);
      {
        var V = (z) => {
          var Q = xi();
          u(z, Q);
        };
        w(J, (z) => {
          e(d) && z(V);
        });
      }
      var oe = s(A, 2);
      {
        var Y = (z) => {
          var Q = Si();
          u(z, Q);
        };
        w(oe, (z) => {
          i() && z(Y);
        });
      }
      var ce = s(oe, 2);
      {
        var ge = (z) => {
          var Q = Ti(), xe = B(Q, !0);
          x(() => I(xe, e(d))), u(z, Q);
        };
        w(ce, (z) => {
          e(d) && z(ge);
        });
      }
      var de = s(ce, 2);
      {
        var G = (z) => {
          var Q = Di(), xe = Ye(Q);
          {
            var qe = (P) => {
              var f = Ci();
              u(P, f);
            };
            w(xe, (P) => {
              e(p) && P(qe);
            });
          }
          var Ie = s(xe, 2);
          {
            var Fe = (P) => {
              var f = Ei();
              It(f, 21, () => e(a).findings, Vt, (q, le, He) => {
                var Ve = Ai(), it = k(Ve), nt = B(it, !0), $e = s(it, 2), fe = B($e, !0), ye = s($e, 2), Z = s(k(ye)), Le = s(ye, 2);
                {
                  var Ge = (be) => {
                    var Pe = Pi(), j = Ye(Pe), ue = s(j, 2);
                    {
                      var ve = (Oe) => {
                        var Qe = Ii(), Me = B(Qe, !0);
                        x(() => I(Me, e(C).text)), u(Oe, Qe);
                      };
                      w(ue, (Oe) => {
                        var Qe;
                        ((Qe = e(C)) == null ? void 0 : Qe.index) === He && Oe(ve);
                      });
                    }
                    R("click", j, () => N(e(le), He)), u(be, Pe);
                  };
                  w(Le, (be) => {
                    !e(p) && !i() && t.locate && be(Ge);
                  });
                }
                x(() => {
                  I(nt, e(le).quote), I(fe, e(le).reason), I(Z, ` ${e(le).suggestion ?? ""}`);
                }), u(q, Ve);
              }), u(P, f);
            }, h = (P) => {
              var f = Ri(), q = B(f);
              x(() => I(q, `No suggestions for version ${e(a).version ?? ""}.`)), u(P, f);
            };
            w(Ie, (P) => {
              e(a).findings.length ? P(Fe) : P(h, -1);
            });
          }
          u(z, Q);
        };
        w(de, (z) => {
          e(a) && z(G);
        });
      }
      pn("open", "toggle", W, (z) => r(l, z), () => e(l)), u(D, W);
    };
    w(ne, (D) => {
      (e(a) || i() || e(d)) && D(re);
    });
  }
  return u(o, F), St(X);
}
kt(["click"]);
var Oi = v("<option> </option>"), ji = v("<label>Browser draft</label> <select></select>", 1), zi = v("<p> </p>"), Bi = v('<section class="recovery-banner" aria-label="Local draft recovery"><strong> </strong> <p><!>Restore a browser copy to review it before saving.</p> <!> <!> <div><button class="button button-small" type="button">Restore local draft</button> <button class="button button-secondary button-small" type="button">Download local copy</button> <button class="button button-secondary button-small" type="button">Discard local copy</button> <button class="text-link" type="button">Continue editing</button></div></section>'), Ni = v('<section class="recovery-banner" aria-label="Review recovered draft"><strong>Reviewing your browser copy</strong> <p>Autosave resumes when you save this draft.<!></p> <div><button class="button button-small" type="button">Save recovered draft</button><button class="button button-secondary button-small" type="button">Review saved version</button></div></section>'), Mi = v('<button class="button button-secondary button-small" type="button">Review browser drafts</button>');
function qi(o, t) {
  xt(t, !0);
  function i(C) {
    const U = Date.parse(C.time), p = C.draft.title.trim() || "Untitled " + t.contentLabel;
    return Number.isFinite(U) ? p + " · " + new Date(U).toLocaleString() : p;
  }
  var a = Ft(), d = Ye(a);
  {
    var l = (C) => {
      var U = Bi(), p = k(U), L = B(p, !0), y = s(p, 2), N = k(y);
      {
        var M = (J) => {
          var V = oa();
          x(() => I(V, `The editor shows the saved ${t.contentLabel ?? ""}.`)), u(J, V);
        };
        w(N, (J) => {
          t.savedVersion && J(M);
        });
      }
      var X = s(y, 2);
      {
        var F = (J) => {
          var V = ji(), oe = Ye(V), Y = s(oe, 2);
          It(Y, 21, () => t.recoveryCopies, (ge) => ge.key, (ge, de) => {
            var G = Oi(), z = B(G, !0), Q = {};
            x((xe) => {
              I(z, xe), Q !== (Q = e(de)) && (G.value = (G.__value = Q) ?? "");
            }, [() => i(e(de))]), u(ge, G);
          });
          var ce;
          Ia(Y), x(() => {
            E(oe, "for", t.idPrefix + "-recovery-copy"), E(Y, "id", t.idPrefix + "-recovery-copy"), Y.disabled = t.restoring, ce !== (ce = t.recovery) && (Y.value = (Y.__value = ce) ?? "", rr(Y, ce));
          }), R("change", Y, (ge) => t.onselect(t.recoveryCopies[ge.currentTarget.selectedIndex])), u(J, V);
        };
        w(X, (J) => {
          t.recoveryCopies.length > 1 && J(F);
        });
      }
      var ne = s(X, 2);
      {
        var re = (J) => {
          var V = zi(), oe = B(V);
          x(() => I(oe, `The saved ${t.contentLabel ?? ""} has a different version.`)), u(J, V);
        };
        w(ne, (J) => {
          t.recovery.version !== t.savedVersion && J(re);
        });
      }
      var D = s(ne, 2), W = k(D), A = s(W, 2), H = s(A, 2), se = s(H, 2);
      x(() => {
        I(L, t.recoveryCopies.length > 1 ? "There are unsaved drafts on this browser." : "There is an unsaved draft on this browser."), W.disabled = t.restoring, A.disabled = t.restoring, H.disabled = t.restoring, se.disabled = t.restoring;
      }), R("click", W, function(...J) {
        var V;
        (V = t.onrestore) == null || V.apply(this, J);
      }), R("click", A, function(...J) {
        var V;
        (V = t.ondownload) == null || V.apply(this, J);
      }), R("click", H, function(...J) {
        var V;
        (V = t.ondiscard) == null || V.apply(this, J);
      }), R("click", se, function(...J) {
        var V;
        (V = t.oncontinue) == null || V.apply(this, J);
      }), u(C, U);
    }, b = (C) => {
      var U = Ni(), p = s(k(U), 2), L = s(k(p));
      {
        var y = (F) => {
          var ne = oa();
          x(() => I(ne, `Saving replaces server version ${t.savedVersion ?? ""} with the contents shown here.`)), u(F, ne);
        };
        w(L, (F) => {
          t.savedVersion && t.recoveryReview.version !== t.savedVersion && F(y);
        });
      }
      var N = s(p, 2), M = k(N), X = s(M);
      x(() => {
        M.disabled = t.saving || t.conflict, X.disabled = t.saving || t.conflict;
      }), R("click", M, function(...F) {
        var ne;
        (ne = t.onsave) == null || ne.apply(this, F);
      }), R("click", X, function(...F) {
        var ne;
        (ne = t.onreviewsaved) == null || ne.apply(this, F);
      }), u(C, U);
    }, T = (C) => {
      var U = Mi();
      x(() => U.disabled = t.locked), R("click", U, function(...p) {
        var L;
        (L = t.onshowcopies) == null || L.apply(this, p);
      }), u(C, U);
    };
    w(d, (C) => {
      t.recovery ? C(l) : t.recoveryReview ? C(b, 1) : t.recoveryCopies.length && !t.dirty && !t.saving && !t.conflict && C(T, 2);
    });
  }
  u(o, a), St();
}
kt(["change", "click"]);
var Fi = v('<p role="status"> </p>'), Vi = v("<strong> </strong> ·", 1), Ki = v('<h2 class="svelte-40q3by"> </h2> <!> <p>Publishing now saves your draft, makes it live straight away, and cancels the schedule.</p> <p><!> Scheduled for <time> </time> </p> <div class="publish-now-actions svelte-40q3by"><button type="button" class="button button-secondary button-small">Keep schedule</button> <button type="button" class="button button-small">Publish now and cancel schedule</button></div>', 1), Ji = v('<dialog class="publish-now-dialog svelte-40q3by"><!></dialog>');
function Wi(o, t) {
  xt(t, !0);
  let i = ke(t, "dialog", 15);
  var a = Ji(), d = k(a);
  {
    var l = (b) => {
      var T = Ki(), C = Ye(T), U = B(C), p = s(C, 2);
      {
        var L = (A) => {
          var H = Fi(), se = B(H, !0);
          x(() => I(se, t.proposal.message)), u(A, H);
        };
        w(p, (A) => {
          t.proposal.message && A(L);
        });
      }
      var y = s(p, 4), N = k(y);
      {
        var M = (A) => {
          var H = Vi(), se = Ye(H), J = B(se, !0);
          x(() => I(J, t.proposal.schedule.title)), u(A, H);
        };
        w(N, (A) => {
          t.proposal.schedule.title && A(M);
        });
      }
      var X = s(N, 2), F = B(X, !0), ne = s(X), re = s(y, 2), D = k(re), W = s(D, 2);
      x((A) => {
        E(C, "id", t.idPrefix + "-publish-now-title"), I(U, `Publish this ${t.contentLabel ?? ""} now?`), E(X, "datetime", t.proposal.schedule.at), I(F, A), I(ne, ` · ${t.timezone ?? ""}`), W.disabled = t.locked;
      }, [() => new Intl.DateTimeFormat(void 0, { timeZone: t.timezone, dateStyle: "medium", timeStyle: "short" }).format(new Date(t.proposal.schedule.at))]), R("click", D, () => i().close()), R("click", W, function(...A) {
        var H;
        (H = t.onconfirm) == null || H.apply(this, A);
      }), u(b, T);
    };
    w(d, (b) => {
      t.proposal && b(l);
    });
  }
  We(a, (b) => i(b), () => i()), x(() => E(a, "aria-labelledby", t.idPrefix + "-publish-now-title")), u(o, a), St();
}
kt(["click"]);
const Yi = /* @__PURE__ */ new Set(["paragraph", "heading", "codeBlock"]);
function qt(o) {
  return o.replace(/^[ \t\n\r\0\v]+|[ \t\n\r\0\v]+$/g, "");
}
function _a(...o) {
  return o.find((t) => typeof t == "string" && t !== "" && t !== "0") ?? "";
}
function Hi(o, t) {
  switch (o) {
    case "image":
      return _a(t.caption, t.alt, "[Image]");
    case "gallery":
      return (t.images ?? []).map((i) => _a(i.caption, i.alt, "[Image]")).join(`
`);
    case "file":
      return _a(t.title, t.name, "[PDF document]");
    case "video":
      return _a(t.caption, t.title, "[Video]");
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
function Gi(o, t, i) {
  const a = [], d = [];
  let l = 0;
  function b(p, L = null, y = 0, N = y + p.length) {
    if (p === "") return;
    a.push(p);
    const M = l + p.length;
    L && d.push({ start: l, end: M, field: L, from: y, to: N }), l = M;
  }
  for (const [p, L] of [["title", t], ["excerpt", i]])
    L !== "" && (l && b(`

`), b(L, p));
  const T = l > 0;
  T && b(`

`);
  const C = l;
  function U(p, L) {
    const y = p.type.name;
    if (p.isText || y === "hardBreak") {
      b(p.isText ? p.text : `
`, "body", L);
      return;
    }
    const N = Hi(y, p.attrs);
    if (N !== null) {
      b(N, "node", L, L + p.nodeSize);
      return;
    }
    p.forEach((M, X, F) => {
      F && !Yi.has(y) && b(`
`), U(M, L + 1 + X);
    });
  }
  return U(o, -1), T && l === C && a.pop(), { text: a.join(""), spans: d };
}
function Zi(o, t, i) {
  let a = null, d = null;
  for (const l of o) {
    if (l.end <= t) continue;
    if (l.start >= i) break;
    const b = Math.max(l.start, t), T = Math.min(l.end, i), C = l.field === "node" ? l.from : l.from + b - l.start, U = l.field === "node" ? l.to : l.from + T - l.start;
    (d == null ? void 0 : d.field) === l.field && l.field !== "node" ? (d.to = U, d.length += T - b) : d = { field: l.field, from: C, to: U, length: T - b }, (!a || d.length > a.length) && (a = d);
  }
  return a && { field: a.field, from: a.from, to: a.to };
}
function Xi(o, t, i = "", a = "") {
  if (t.length > 1200 || !qt(t)) return { status: "missing" };
  const { text: d, spans: l } = Gi(o, i, a);
  let b = d.indexOf(t);
  if (b === -1 && t.includes("\r") && (t = t.replace(/\r\n?/g, `
`), b = d.indexOf(t)), b === -1) return { status: "missing" };
  if (d.indexOf(t, b + 1) !== -1) return { status: "multiple" };
  const T = Zi(l, b, b + t.length);
  return T ? { status: "found", passage: T } : { status: "missing" };
}
var un = v('<p class="form-alert" role="alert"> </p>'), Qi = v("<option> </option>"), $i = v('<a class="text-link" target="_blank" rel="noopener noreferrer">Arrange series ↗</a>'), eo = v('<details class="settings-section" aria-label="Reading settings"><summary>Reading</summary> <!> <label>Post series</label> <select><option>No series</option><!></select> <div class="series-field-actions svelte-z9265a"><button type="button" class="text-link">Create series</button><button type="button" class="text-link">Refresh list</button><!></div> <p class="microcopy">One ordered series per post. Series membership changes when you publish this post.</p> <label class="page-display-option"><input type="checkbox"/><span>Show table of contents</span></label> <p class="microcopy">Built from section headings when the post has at least two. Visitors can collapse it.</p></details> <dialog class="post-series-dialog svelte-z9265a" aria-label="Create a post series"><form><h2 class="svelte-z9265a">Create a series</h2><p class="microcopy">Create the name now. Add the introduction and arrange its posts in Series.</p> <!> <label>Series title</label><input required="" maxlength="100"/> <div class="series-field-actions svelte-z9265a"><button class="button button-small" type="submit"> </button><button class="button button-secondary button-small" type="button">Cancel</button></div></form></dialog>', 1);
function to(o, t) {
  const i = Qt();
  xt(t, !0);
  let a = ke(t, "value", 19, () => ({})), d = ke(t, "options", 31, () => pt([])), l = ke(t, "disabled", 3, !1), b = ke(t, "onbusy", 3, () => {
  }), T = m(""), C = m(""), U = m(!1), p = m(void 0);
  const L = (f) => t.onchange({ seriesId: a().seriesId ?? null, showToc: a().showToc ?? !1, ...f });
  async function y() {
    r(C, "");
    try {
      d((await t.request("GET")).items);
    } catch (f) {
      r(C, f.message, !0);
    }
  }
  async function N(f) {
    var q;
    if (f.preventDefault(), !(e(U) || l())) {
      r(U, !0), b()(!0), r(C, "");
      try {
        const le = await t.request("POST", { title: e(T) });
        d([...d(), le].sort((He, Ve) => He.title.localeCompare(Ve.title))), L({ seriesId: le.id }), r(T, ""), (q = e(p)) == null || q.close();
      } catch (le) {
        r(C, le.message, !0);
      } finally {
        r(U, !1), b()(!1);
      }
    }
  }
  var M = eo(), X = Ye(M), F = s(k(X), 2);
  {
    var ne = (f) => {
      var q = un(), le = B(q, !0);
      x(() => I(le, e(C))), u(f, q);
    };
    w(F, (f) => {
      var q;
      e(C) && !((q = e(p)) != null && q.open) && f(ne);
    });
  }
  var re = s(F, 2), D = s(re, 2), W = k(D);
  W.value = W.__value = "";
  var A = s(W);
  It(A, 17, d, Vt, (f, q) => {
    var le = Qi(), He = B(le, !0), Ve = {};
    x(() => {
      I(He, e(q).title), Ve !== (Ve = e(q).id) && (le.value = (le.__value = Ve) ?? "");
    }), u(f, le);
  });
  var H;
  Ia(D);
  var se = s(D, 2), J = k(se), V = s(J), oe = s(V);
  {
    var Y = (f) => {
      var q = $i();
      x(() => E(q, "href", t.manageUrl)), u(f, q);
    };
    w(oe, (f) => {
      t.manageUrl && f(Y);
    });
  }
  var ce = s(se, 4), ge = k(ce), de = s(X, 2), G = k(de), z = s(k(G), 3);
  {
    var Q = (f) => {
      var q = un(), le = B(q, !0);
      x(() => I(le, e(C))), u(f, q);
    };
    w(z, (f) => {
      e(C) && f(Q);
    });
  }
  var xe = s(z, 2), qe = s(xe), Ie = s(qe, 2), Fe = k(Ie), h = B(Fe, !0), P = s(Fe);
  We(de, (f) => r(p, f), () => e(p)), x((f) => {
    E(re, "for", i + "-series"), E(D, "id", i + "-series"), D.disabled = l(), H !== (H = a().seriesId ?? "") && (D.value = (D.__value = H) ?? "", rr(D, H)), J.disabled = l(), V.disabled = l(), la(ge, a().showToc ?? !1), ge.disabled = l(), E(xe, "for", i + "-new-title"), E(qe, "id", i + "-new-title"), qe.disabled = e(U), Fe.disabled = f, I(h, e(U) ? "Creating…" : "Create and select"), P.disabled = e(U);
  }, [() => e(U) || !e(T).trim()]), R("change", D, (f) => L({ seriesId: f.currentTarget.value || null })), R("click", J, () => {
    r(C, ""), e(p).showModal();
  }), R("click", V, y), R("change", ge, (f) => L({ showToc: f.currentTarget.checked })), Xt("cancel", de, (f) => {
    e(U) && f.preventDefault();
  }), Xt("submit", G, N), Sa(qe, () => e(T), (f) => r(T, f)), R("click", P, () => e(p).close()), u(o, M), St();
}
kt(["change", "click"]);
function dn(o) {
  return o.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160).replace(/-$/g, "");
}
var ao = v('<li class="tag-input-chip"><span> </span><button type="button">×</button></li>'), ro = v('<ul class="tag-input-selected" aria-label="Selected tags"></ul>'), no = v("<span> </span><small>New tag</small>", 1), so = v("<span> </span>"), io = v('<li role="option"><button type="button" tabindex="-1"><!></button></li>'), oo = v('<ul class="tag-input-options" role="listbox" aria-label="Available tags"></ul>'), lo = v('<p class="microcopy" role="status">Creating tag…</p>'), co = v('<p class="microcopy" role="status">Finding tags…</p>'), uo = v('<p class="microcopy" role="status"> </p>'), vo = v('<p class="tag-input-error" role="alert"> </p>'), fo = v('<div class="tag-input"><label>Tags</label> <!> <div class="tag-input-control"><input type="text" role="combobox" aria-autocomplete="list" autocomplete="off" spellcheck="false" maxlength="100" placeholder="Find or create a tag…"/> <!></div> <p class="microcopy"> </p> <!> <!></div>');
function go(o, t) {
  const i = Qt();
  xt(t, !0);
  let a = ke(t, "terms", 19, () => []), d = ke(t, "selectedIds", 19, () => []), l = ke(t, "disabled", 3, !1), b = ke(t, "onsearch", 3, null), T = ke(t, "oncreate", 3, null);
  const C = i + "-tags", U = i + "-choices", p = i + "-help", L = i + "-error";
  let y, N, M = m(""), X = m(!1), F = m(0), ne = m([]), re = m(!1), D = m(!1), W = m(""), A = !1, H = 0, se = 0, J, V, oe;
  const Y = (_) => _.trim().replace(/\s+/gu, " "), ce = (_) => Y(_).toLowerCase(), ge = K(() => d().length >= 50), de = K(() => l() || e(ge)), G = K(() => [...new Map([...a(), ...e(ne)].filter((_) => (_ == null ? void 0 : _.type) === "tag" && typeof _.id == "string" && typeof _.name == "string").map((_) => [_.id, _])).values()]), z = K(() => d().map((_) => e(G).find((ae) => ae.id === _)).filter(Boolean)), Q = K(() => e(G).find((_) => ce(_.name) === ce(e(M)))), xe = K(() => e(G).filter((_) => !d().includes(_.id) && ce(_.name).includes(ce(e(M)))).sort((_, ae) => ce(_.name) === ce(e(M)) ? -1 : ce(ae.name) === ce(e(M)) ? 1 : _.name.localeCompare(ae.name)).slice(0, 10)), qe = K(() => !!T() && !!Y(e(M)) && [...Y(e(M))].length <= 100 && !e(Q) && !e(re)), Ie = K(() => [...e(xe).map((_) => ({ term: _ })), ...e(qe) ? [{ create: !0 }] : []]), Fe = K(() => e(X) && !e(de) && !e(D) && e(Ie).length > 0), h = K(() => e(Fe) && e(Ie)[e(F)] ? U + "-" + e(F) : void 0);
  function P() {
    clearTimeout(J), ++H, V == null || V.abort(), V = null, r(re, !1);
  }
  function f() {
    r(X, !1), r(F, 0), P();
  }
  function q() {
    if (P(), !b() || e(de) || e(D) || !A) return;
    const _ = H, ae = Y(e(M)), De = new AbortController();
    V = De, r(re, !0), J = setTimeout(async () => {
      try {
        const Ae = await b()(ae, { signal: De.signal });
        if (!A || _ !== H || l() || e(ge) || De.signal.aborted) return;
        r(ne, Array.isArray(Ae) ? Ae : []), r(F, 0);
      } catch (Ae) {
        A && _ === H && !De.signal.aborted && r(W, Ae.message || "Could not find tags. Try again.", !0);
      } finally {
        A && _ === H && r(re, !1);
      }
    }, 200);
  }
  function le(_) {
    r(M, _, !0), r(X, !0), r(F, 0), r(W, ""), r(ne, []), q();
  }
  function He() {
    e(de) || e(D) || (r(X, !0), r(F, 0), q());
  }
  async function Ve(_) {
    !A || e(de) || e(D) || d().includes(_.id) || (t.onadd(_), r(M, ""), r(W, ""), f(), await wt(), A && !l() && !e(ge) && (y != null && y.contains(document.activeElement)) && (N == null || N.focus()));
  }
  async function it() {
    if (!A || e(de) || e(D) || !e(qe)) return;
    const _ = Y(e(M)), ae = ++se, De = new AbortController();
    oe = De, r(D, !0), r(W, ""), f();
    try {
      const Ae = await T()(_, { signal: De.signal });
      if (!A || ae !== se || l() || e(ge) || De.signal.aborted) return;
      if (!Ae || Ae.type !== "tag" || typeof Ae.id != "string" || typeof Ae.name != "string") throw new Error("The server returned an invalid tag. Try again.");
      d().includes(Ae.id) || t.onadd(Ae), r(M, "");
    } catch (Ae) {
      A && ae === se && !De.signal.aborted && (r(W, Ae.message || "Could not create this tag. Try again.", !0), r(X, !!(y != null && y.contains(document.activeElement))));
    } finally {
      A && ae === se && (r(D, !1), oe = null, await wt(), !l() && !e(ge) && (y != null && y.contains(document.activeElement)) && (N == null || N.focus()));
    }
  }
  async function nt(_) {
    var ae;
    l() || (t.onremove(_), await wt(), !(!A || l()) && (e(ge) ? (ae = y == null ? void 0 : y.querySelector(".tag-input-chip button:not(:disabled)")) == null || ae.focus() : N == null || N.focus()));
  }
  function $e(_) {
    const ae = e(Ie)[_];
    ae != null && ae.term ? Ve(ae.term) : ae != null && ae.create && it();
  }
  function fe(_) {
    if (!(_.isComposing || _.keyCode === 229 || _.ctrlKey || _.metaKey || _.altKey || _.shiftKey || e(de) || e(D))) {
      if (_.key === "Escape") {
        e(X) && (_.preventDefault(), _.stopPropagation(), f());
        return;
      }
      if (_.key === "ArrowDown" || _.key === "ArrowUp") {
        if (!e(Ie).length) return;
        _.preventDefault(), e(X) ? r(F, (e(F) + (_.key === "ArrowDown" ? 1 : -1) + e(Ie).length) % e(Ie).length) : (r(X, !0), r(F, _.key === "ArrowDown" ? 0 : e(Ie).length - 1, !0));
      } else _.key === "Enter" && e(X) && e(Ie).length && (_.preventDefault(), $e(Math.min(e(F), e(Ie).length - 1)));
    }
  }
  function ye(_) {
    y != null && y.contains(_.relatedTarget) || f();
  }
  ca(() => {
    e(de) && (f(), ++se, oe == null || oe.abort(), oe = null, r(D, !1));
  }), nr(() => (A = !0, () => {
    A = !1, P(), ++se, oe == null || oe.abort();
  }));
  var Z = fo(), Le = k(Z), Ge = s(Le, 2);
  {
    var be = (_) => {
      var ae = ro();
      It(ae, 21, () => e(z), (De) => De.id, (De, Ae) => {
        var dt = ao(), vt = k(dt), At = B(vt, !0), lt = s(vt);
        x(() => {
          I(At, e(Ae).name), lt.disabled = l(), E(lt, "aria-label", "Remove tag " + e(Ae).name);
        }), R("click", lt, () => nt(e(Ae).id)), u(De, dt);
      }), u(_, ae);
    };
    w(Ge, (_) => {
      e(z).length && _(be);
    });
  }
  var Pe = s(Ge, 2), j = k(Pe);
  We(j, (_) => N = _, () => N);
  var ue = s(j, 2);
  {
    var ve = (_) => {
      var ae = oo();
      It(ae, 21, () => e(Ie), Vt, (De, Ae, dt) => {
        var vt = io();
        let At;
        var lt = k(vt);
        let g;
        var O = k(lt);
        {
          var he = (_e) => {
            var Ke = no(), at = Ye(Ke), pe = B(at);
            x((st) => I(pe, `Create tag “${st ?? ""}”`), [() => Y(e(M))]), u(_e, Ke);
          }, Ee = (_e) => {
            var Ke = so(), at = B(Ke, !0);
            x(() => I(at, e(Ae).term.name)), u(_e, Ke);
          };
          w(O, (_e) => {
            e(Ae).create ? _e(he) : _e(Ee, -1);
          });
        }
        x(() => {
          E(vt, "aria-selected", dt === e(F)), E(vt, "id", U + "-" + dt), At = Ct(vt, 1, "", null, At, { chosen: dt === e(F) }), g = Ct(lt, 1, "", null, g, { "tag-input-create": e(Ae).create });
        }), R("pointerdown", lt, (_e) => _e.preventDefault()), R("click", lt, () => $e(dt)), u(De, vt);
      }), x(() => E(ae, "id", U)), u(_, ae);
    };
    w(ue, (_) => {
      e(Fe) && _(ve);
    });
  }
  var Oe = s(Pe, 2), Qe = B(Oe, !0), Me = s(Oe, 2);
  {
    var bt = (_) => {
      var ae = lo();
      u(_, ae);
    }, ht = (_) => {
      var ae = co();
      u(_, ae);
    }, Ut = (_) => {
      var ae = uo(), De = B(ae, !0);
      x((Ae) => I(De, Ae), [() => e(Q) && d().includes(e(Q).id) ? "This tag is already selected." : "No matching tags."]), u(_, ae);
    }, ot = K(() => e(X) && !e(Ie).length && Y(e(M)));
    w(Me, (_) => {
      e(D) ? _(bt) : e(re) ? _(ht, 1) : e(ot) && _(Ut, 2);
    });
  }
  var Pt = s(Me, 2);
  {
    var Lt = (_) => {
      var ae = vo(), De = B(ae, !0);
      x(() => {
        E(ae, "id", L), I(De, e(W));
      }), u(_, ae);
    };
    w(Pt, (_) => {
      e(W) && _(Lt);
    });
  }
  We(Z, (_) => y = _, () => y), x(() => {
    E(Le, "for", C), E(j, "id", C), E(j, "aria-expanded", e(Fe)), E(j, "aria-controls", U), E(j, "aria-activedescendant", e(h)), E(j, "aria-describedby", p + (e(W) ? " " + L : "")), Bt(j, e(M)), j.disabled = e(de), j.readOnly = e(D), E(j, "aria-busy", e(D) || e(re)), E(Oe, "id", p), I(Qe, e(ge) ? "Remove a topic to add another. Up to 50 topics per post." : "Choose a tag or type a new name. Press Enter to add it.");
  }), R("focusout", Z, ye), Xt("focus", j, He), R("input", j, (_) => le(_.currentTarget.value)), R("keydown", j, fe), u(o, Z), St();
}
kt(["focusout", "click", "input", "keydown", "pointerdown"]);
var bo = v('<label class="page-display-option"><input type="checkbox"/><span> </span></label>'), ho = v('<p class="microcopy">No categories yet. Create them in the workspace.</p>'), po = v('<div class="page-display-option"><span> </span><button class="text-link danger-text" type="button">Remove</button></div>'), mo = v('<fieldset><legend>Unavailable topics</legend> <p class="microcopy">These topics no longer exist. Remove them before saving.</p> <!></fieldset>'), yo = v('<p class="microcopy" role="status"> </p>'), _o = v('<details class="settings-section taxonomy-settings" open=""><summary>Categories and tags</summary> <fieldset><legend>Categories</legend> <!></fieldset> <!> <!> <!></details>'), wo = v('<img class="featured-image-preview"/>'), ko = v('<button class="text-link danger-text" type="button">Remove sharing image</button>'), xo = v('<!> <section class="settings-section seo-settings"><details><summary>Search &amp; sharing</summary> <div class="metadata-fields"><p class="microcopy">Leave these empty to use the document title and summary.</p> <label>Search title</label><input maxlength="200"/> <label>Search description</label><textarea rows="3" maxlength="500"></textarea> <div class="search-result-preview" aria-label="Search result preview"><strong> </strong><p> </p></div> <label>Sharing title</label><input maxlength="200"/> <label>Sharing description</label><textarea rows="3" maxlength="500"></textarea> <p class="metadata-label">Sharing image</p> <!> <div class="featured-image-actions"><button class="button button-secondary button-small" type="button"> </button><!></div> <p class="microcopy">Posts use their featured image when no sharing image is selected.</p> <label class="page-display-option"><input type="checkbox"/><span>Hide from search engines</span></label> <p class="microcopy">Adds noindex and excludes this document from the sitemap. This does not make it private.</p></div></details></section>', 1);
function So(o, t) {
  const i = Qt();
  xt(t, !0);
  let a = ke(t, "taxonomyIds", 19, () => []), d = ke(t, "terms", 19, () => []), l = ke(t, "excerpt", 3, ""), b = ke(t, "onTagSearch", 3, null), T = ke(t, "onTagCreate", 3, null), C = ke(t, "onterms", 3, () => {
  });
  const U = K(() => a().filter((f) => !d().some((q) => q.id === f)));
  function p(f, q) {
    t.onchange({ seo: { ...t.seo, [f]: q } });
  }
  function L(f, q) {
    const le = q.currentTarget;
    if (t.locked || le.checked && (a().includes(f) || a().length >= 50)) {
      le.checked = a().includes(f);
      return;
    }
    t.onchange({ taxonomyIds: le.checked ? [...a(), f] : a().filter((He) => He !== f) });
  }
  var y = xo(), N = Ye(y);
  {
    var M = (f) => {
      var q = _o(), le = s(k(q), 2), He = s(k(le), 2);
      It(He, 17, () => d().filter((ye) => ye.type === "category"), Vt, (ye, Z) => {
        var Le = bo(), Ge = k(Le), be = s(Ge), Pe = B(be, !0);
        x((j, ue) => {
          la(Ge, j), Ge.disabled = ue, I(Pe, e(Z).name);
        }, [() => a().includes(e(Z).id), () => !a().includes(e(Z).id) && a().length >= 50]), R("change", Ge, (j) => L(e(Z).id, j)), u(ye, Le);
      }, (ye) => {
        var Z = ho();
        u(ye, Z);
      });
      var Ve = s(le, 2);
      {
        let ye = K(() => d().filter((Z) => Z.type === "tag"));
        go(Ve, { get terms() {
          return e(ye);
        }, get selectedIds() {
          return a();
        }, get disabled() {
          return t.locked;
        }, get onsearch() {
          return b();
        }, get oncreate() {
          return T();
        }, onadd: (Z) => {
          t.locked || a().includes(Z.id) || a().length >= 50 || (C()([Z]), t.onchange({ taxonomyIds: [...a(), Z.id] }));
        }, onremove: (Z) => {
          t.locked || t.onchange({ taxonomyIds: a().filter((Le) => Le !== Z) });
        } });
      }
      var it = s(Ve, 2);
      {
        var nt = (ye) => {
          var Z = mo(), Le = s(k(Z), 4);
          It(Le, 17, () => e(U), Vt, (Ge, be) => {
            var Pe = po(), j = k(Pe), ue = B(j), ve = s(j);
            x((Oe, Qe) => {
              I(ue, `Topic ${Oe ?? ""}`), ve.disabled = t.locked, E(ve, "aria-label", Qe);
            }, [() => e(be).slice(0, 8), () => "Remove unavailable topic " + e(be).slice(0, 8)]), R("click", ve, () => t.onchange({ taxonomyIds: a().filter((Oe) => Oe !== e(be)) })), u(Ge, Pe);
          }), x(() => Z.disabled = t.locked), u(ye, Z);
        };
        w(it, (ye) => {
          e(U).length && ye(nt);
        });
      }
      var $e = s(it, 2);
      {
        var fe = (ye) => {
          var Z = yo(), Le = B(Z);
          x(() => I(Le, `${a().length ?? ""} terms selected. ${a().length > 50 ? "Choose up to 50 before saving." : "Remove one to choose another."}`)), u(ye, Z);
        };
        w($e, (ye) => {
          a().length >= 50 && ye(fe);
        });
      }
      x(() => le.disabled = t.locked), u(f, q);
    };
    w(N, (f) => {
      t.isPost && f(M);
    });
  }
  var X = s(N, 2), F = k(X), ne = s(k(F), 2), re = s(k(ne), 2), D = s(re), W = s(D, 2), A = s(W), H = s(A, 2), se = k(H), J = B(se, !0), V = s(se), oe = B(V, !0), Y = s(H, 2), ce = s(Y), ge = s(ce, 2), de = s(ge), G = s(de, 4);
  {
    var z = (f) => {
      var q = wo();
      x(() => {
        E(q, "src", t.seo.socialImage.src), E(q, "alt", t.seo.socialImage.alt || "");
      }), u(f, q);
    };
    w(G, (f) => {
      t.seo.socialImage && f(z);
    });
  }
  var Q = s(G, 2), xe = k(Q), qe = B(xe, !0), Ie = s(xe);
  {
    var Fe = (f) => {
      var q = ko();
      x(() => q.disabled = t.locked), R("click", q, () => p("socialImage", null)), u(f, q);
    };
    w(Ie, (f) => {
      t.seo.socialImage && f(Fe);
    });
  }
  var h = s(Q, 4), P = k(h);
  x(() => {
    E(re, "for", i + "-seo-title"), E(D, "id", i + "-seo-title"), Bt(D, t.seo.title), D.disabled = t.locked, E(W, "for", i + "-description"), E(A, "id", i + "-description"), Bt(A, t.seo.description), A.disabled = t.locked, I(J, t.seo.title || t.title || "Untitled"), I(oe, t.seo.description || l() || "Your page summary will appear here."), E(Y, "for", i + "-social-title"), E(ce, "id", i + "-social-title"), Bt(ce, t.seo.socialTitle), ce.disabled = t.locked, E(ge, "for", i + "-social-description"), E(de, "id", i + "-social-description"), Bt(de, t.seo.socialDescription), de.disabled = t.locked, xe.disabled = t.locked, I(qe, t.seo.socialImage ? "Change sharing image" : "Choose sharing image"), la(P, t.seo.noIndex), P.disabled = t.locked;
  }), R("input", D, (f) => p("title", f.currentTarget.value)), R("input", A, (f) => p("description", f.currentTarget.value)), R("input", ce, (f) => p("socialTitle", f.currentTarget.value)), R("input", de, (f) => p("socialDescription", f.currentTarget.value)), R("click", xe, function(...f) {
    var q;
    (q = t.onimage) == null || q.apply(this, f);
  }), R("change", P, (f) => p("noIndex", f.currentTarget.checked)), u(o, y), St();
}
kt(["change", "click", "input"]);
const mn = /^[a-z][a-zA-Z0-9]{0,39}$/;
function gt(o) {
  if (!o || typeof o != "object" || Array.isArray(o)) return [];
  if (Object.hasOwn(o, "areas")) {
    if (Object.keys(o).length !== 1 || !o.areas || typeof o.areas != "object" || Array.isArray(o.areas) || Object.keys(o.areas).length > 8) return [];
    const t = {};
    for (const i of Object.keys(o.areas).sort()) {
      const a = vn(o.areas[i]);
      if (!mn.test(i) || !a || a.area !== i) return [];
      t[i] = a;
    }
    return Object.keys(t).length ? { areas: t } : [];
  }
  return vn(o) || [];
}
function vn(o) {
  if (!o || typeof o != "object" || Array.isArray(o)) return null;
  const t = o.mode;
  if (t === "default" || !["none", "variation"].includes(t) || typeof o.theme != "string" || o.theme.length > 40 || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(o.theme) || typeof o.area != "string" || !mn.test(o.area)) return null;
  const i = t === "variation" ? ["mode", "theme", "area", "variationId"] : ["mode", "theme", "area"];
  if (Object.keys(o).some((d) => !i.includes(d))) return null;
  const a = { mode: t, theme: o.theme, area: o.area };
  if (t === "variation") {
    if (typeof o.variationId != "string" || !/^[a-f0-9]{32}$/.test(o.variationId)) return null;
    a.variationId = o.variationId;
  }
  return a;
}
function yn(o, t, i = !1) {
  const a = gt(o);
  if (Array.isArray(a)) return [];
  const d = [t.area, ...t.aliases || []];
  if (a.areas) {
    const l = d.find((b) => Object.hasOwn(a.areas, b));
    return l ? a.areas[l] : [];
  }
  return d.includes(a.area) || i ? a : [];
}
function To(o, t, i, a = !1) {
  const d = gt(o), l = gt(i);
  if (!a && !d.areas) return l;
  const b = Array.isArray(d) ? {} : d.areas ? { ...d.areas } : { [d.area]: d };
  for (const T of [t.area, ...t.aliases || []]) delete b[T];
  if (!Array.isArray(l)) {
    if (Object.keys(b).length >= 8) throw new RangeError("Remove unavailable overrides before adding another sidebar exception.");
    b[t.area] = { ...l, area: t.area };
  }
  return gt({ areas: b });
}
function Co(o, t) {
  const i = gt(o);
  if (!i.areas) return [];
  const a = t.flatMap((d) => [d.area, ...d.aliases || []]);
  return Object.keys(i.areas).filter((d) => !a.includes(d));
}
function _n(o, t = {}) {
  const i = gt(o);
  return Array.isArray(i) ? "default" : i.areas ? _n(yn(i, t), t) : !t.supported || i.theme !== t.theme || ![t.area, ...t.aliases || []].includes(i.area) ? "unavailable" : i.mode === "none" ? t.allowNone ? "none" : "unavailable" : t.allowVariations && (t.variations || []).some((a) => a.id === i.variationId) ? i.variationId : "unavailable";
}
var Io = v('<h3 class="svelte-v8xtk7"> </h3>'), Po = v('<span class="sidebar-override-badge svelte-v8xtk7"> </span>'), Ao = v('<option disabled="">Saved choice unavailable</option>'), Eo = v("<option>No sidebar</option>"), Ro = v("<option> </option>"), Do = v(`<p class="sidebar-choice-warning svelte-v8xtk7" role="status">The saved sidebar choice is unavailable in this theme. The website follows the site default.
                        Choose another option or reset this page.</p>`), Uo = v('<button class="text-link sidebar-choice-reset svelte-v8xtk7" type="button"> </button>'), Lo = v('<p class="microcopy"> </p>'), Oo = v('<details class="sidebar-override svelte-v8xtk7"><summary class="svelte-v8xtk7"> <!></summary> <div class="sidebar-override-fields svelte-v8xtk7"><label> </label> <select class="svelte-v8xtk7"><option>Follow site default</option><!><!><!></select> <!> <p class="microcopy">An exception changes this page when published. Shared sidebars are still edited in Appearance.</p> <!> <!></div></details>'), jo = v('<p class="microcopy">This theme uses its own layout and does not offer page sidebar overrides.</p>'), zo = v('<div class="sidebar-region svelte-v8xtk7"><!> <div class="sidebar-inheritance svelte-v8xtk7"><span class="sidebar-inheritance-label svelte-v8xtk7"> </span> <strong class="svelte-v8xtk7"> </strong> <p class="microcopy svelte-v8xtk7"><!></p></div> <!></div>');
function Bo(o, t) {
  const i = Qt();
  xt(t, !0);
  let a = ke(t, "value", 19, () => []), d = ke(t, "locked", 3, !1), l = ke(t, "loading", 3, !1), b = ke(t, "multiple", 3, !1);
  const T = i + "-sidebar", C = K(() => _n(a(), t.options)), U = K(() => t.options.inheritedLabel || "Theme layout"), p = K(() => t.options.contextLabel || "Pages");
  let L = K(() => e(C) !== "default"), y = m(void 0);
  function N(G) {
    if (d() || l()) return;
    const z = G.currentTarget.value;
    if (z === "default") {
      M();
      return;
    }
    if (!t.options.supported) return;
    let Q;
    if (z === "none" && t.options.allowNone) Q = { mode: "none", theme: t.options.theme, area: t.options.area };
    else {
      const xe = (t.options.variations || []).find((qe) => qe.id === z);
      t.options.allowVariations && xe && (Q = gt(xe.choice));
    }
    (!Q || t.onchange(Q) === !1) && (G.currentTarget.value = e(C));
  }
  async function M() {
    var G;
    d() || l() || (t.onchange([]), r(L, !1), await wt(), (G = e(y)) == null || G.focus());
  }
  var X = zo(), F = k(X);
  {
    var ne = (G) => {
      var z = Io(), Q = B(z, !0);
      x(() => I(Q, t.options.label || "Sidebar")), u(G, z);
    };
    w(F, (G) => {
      b() && G(ne);
    });
  }
  var re = s(F, 2), D = k(re), W = B(D, !0), A = s(D, 2), H = B(A, !0), se = s(A, 2), J = k(se);
  {
    var V = (G) => {
      var z = oa();
      x((Q) => I(z, `Follows the ${Q ?? ""} default in Appearance. Published sidebar
                changes apply automatically.`), [() => e(p).toLowerCase()]), u(G, z);
    }, oe = (G) => {
      var z = oa(`The saved page override is unavailable,
                so this page follows the site default.`);
      u(G, z);
    }, Y = (G) => {
      var z = oa();
      x((Q) => I(z, `The default for ${Q ?? ""} is managed in Appearance.
                This page uses an override below.`), [() => e(p).toLowerCase()]), u(G, z);
    };
    w(J, (G) => {
      e(C) === "default" ? G(V) : e(C) === "unavailable" ? G(oe, 1) : G(Y, -1);
    });
  }
  var ce = s(re, 2);
  {
    var ge = (G) => {
      var z = Oo(), Q = k(z), xe = k(Q), qe = s(xe);
      {
        var Ie = (j) => {
          var ue = Po(), ve = B(ue, !0);
          x(() => I(ve, e(C) === "unavailable" ? "Unavailable" : "Custom")), u(j, ue);
        };
        w(qe, (j) => {
          e(C) !== "default" && j(Ie);
        });
      }
      We(Q, (j) => r(y, j), () => e(y));
      var Fe = s(Q, 2), h = k(Fe), P = B(h, !0), f = s(h, 2), q = k(f);
      q.value = q.__value = "default";
      var le = s(q);
      {
        var He = (j) => {
          var ue = Ao();
          ue.value = ue.__value = "unavailable", u(j, ue);
        };
        w(le, (j) => {
          e(C) === "unavailable" && j(He);
        });
      }
      var Ve = s(le);
      {
        var it = (j) => {
          var ue = Eo();
          ue.value = ue.__value = "none", u(j, ue);
        };
        w(Ve, (j) => {
          t.options.supported && t.options.allowNone && j(it);
        });
      }
      var nt = s(Ve);
      {
        var $e = (j) => {
          var ue = Ft(), ve = Ye(ue);
          It(ve, 17, () => t.options.variations || [], Vt, (Oe, Qe) => {
            var Me = Ro(), bt = B(Me, !0), ht = {};
            x(() => {
              I(bt, e(Qe).name), ht !== (ht = e(Qe).id) && (Me.value = (Me.__value = ht) ?? "");
            }), u(Oe, Me);
          }), u(j, ue);
        };
        w(nt, (j) => {
          t.options.supported && t.options.allowVariations && j($e);
        });
      }
      var fe;
      Ia(f);
      var ye = s(f, 2);
      {
        var Z = (j) => {
          var ue = Do();
          u(j, ue);
        };
        w(ye, (j) => {
          e(C) === "unavailable" && j(Z);
        });
      }
      var Le = s(ye, 4);
      {
        var Ge = (j) => {
          var ue = Uo(), ve = B(ue, !0);
          x(() => {
            ue.disabled = d() || l(), I(ve, b() ? "Reset this sidebar" : "Reset to site default");
          }), R("click", ue, M), u(j, ue);
        };
        w(Le, (j) => {
          e(C) !== "default" && j(Ge);
        });
      }
      var be = s(Le, 2);
      {
        var Pe = (j) => {
          var ue = Lo(), ve = B(ue);
          x(() => I(ve, `No reusable sidebars have been published for this ${b() ? "region" : "theme"} yet.`)), u(j, ue);
        };
        w(be, (j) => {
          t.options.supported && t.options.allowVariations && !(t.options.variations || []).length && j(Pe);
        });
      }
      x(() => {
        I(xe, b() ? "Override this sidebar" : "Override for this page"), E(h, "for", T), I(P, b() ? t.options.label : "This page's sidebar"), E(f, "id", T), f.disabled = d() || l(), fe !== (fe = e(C)) && (f.value = (f.__value = fe) ?? "", rr(f, fe));
      }), R("change", f, N), pn("open", "toggle", z, (j) => r(L, j), () => e(L)), u(G, z);
    }, de = (G) => {
      var z = jo();
      u(G, z);
    };
    w(ce, (G) => {
      t.options.supported || e(C) !== "default" ? G(ge) : G(de, -1);
    });
  }
  x(() => {
    E(X, "data-sidebar-region", t.options.area || "default"), I(W, e(C) === "default" ? b() ? "Site default" : "Sidebar" : "Site default sidebar"), I(H, e(U));
  }), u(o, X), St();
}
kt(["change", "click"]);
var No = v(`<div class="sidebar-choice-warning svelte-1pfn81n" role="status"><p class="svelte-1pfn81n">This page also has saved overrides for regions no longer offered by this theme. They are kept until you
                remove them.</p><button class="text-link svelte-1pfn81n" type="button">Remove unavailable overrides</button></div>`), Mo = v('<button class="text-link sidebar-choice-reset-all svelte-1pfn81n" type="button">Reset all sidebars to site defaults</button>'), qo = v('<a class="text-link svelte-1pfn81n" target="_blank" rel="noopener noreferrer">Manage site sidebars <span aria-hidden="true">&#8599;</span></a>'), Fo = v('<button class="text-link svelte-1pfn81n" type="button"> </button>'), Vo = v('<p class="sidebar-choice-warning svelte-1pfn81n" role="alert"> </p>'), Ko = v('<section class="settings-section sidebar-selection svelte-1pfn81n"><p class="eyebrow">Site layout</p> <!> <!> <div class="sidebar-choice-actions svelte-1pfn81n"><!> <!> <!></div> <!></section>');
function Jo(o, t) {
  xt(t, !0);
  let i = ke(t, "value", 19, () => []), a = ke(t, "locked", 3, !1), d = m(void 0), l = m(Zt(() => t.options));
  const b = K(() => {
    var h;
    return (h = e(l).regions) != null && h.length ? e(l).regions : [e(l)];
  }), T = K(() => e(b).length > 1), C = K(() => Co(i(), e(b))), U = K(() => gt(i())), p = K(() => !Array.isArray(e(U))), L = K(() => e(p) && !e(U).areas && !e(b).some((h) => [h.area, ...h.aliases || []].includes(e(U).area)));
  let y = m(!1), N = m(""), M = !1, X = 0, F = null, ne;
  function re(h, P) {
    if (a() || e(y)) return !1;
    try {
      const f = e(L) && h === e(b)[0] ? [] : i(), q = To(f, h, P, e(T));
      return r(N, ""), t.onchange(q), !0;
    } catch (f) {
      return r(N, f.message || "This sidebar exception could not be changed.", !0), !1;
    }
  }
  async function D() {
    var h, P;
    await wt(), (P = (h = e(d)) == null ? void 0 : h.querySelector("summary, .sidebar-choice-actions a, .sidebar-choice-actions button")) == null || P.focus();
  }
  function W() {
    a() || e(y) || (r(N, ""), t.onchange([]), D());
  }
  function A() {
    if (a() || e(y) || !e(U).areas) return;
    const h = Object.fromEntries(Object.entries(e(U).areas).filter(([P]) => !e(C).includes(P)));
    r(N, ""), t.onchange(gt({ areas: h })), D();
  }
  function H(h) {
    return h && typeof h == "object" && !Array.isArray(h) && typeof h.supported == "boolean" && typeof h.theme == "string" && (h.area === null || typeof h.area == "string") && (h.label === void 0 || typeof h.label == "string") && (h.aliases === void 0 || Array.isArray(h.aliases) && h.aliases.every((P) => typeof P == "string")) && (h.contextLabel === void 0 || typeof h.contextLabel == "string") && (h.inheritedLabel === void 0 || typeof h.inheritedLabel == "string") && (h.inheritedMode === void 0 || ["theme", "none", "area", "variation"].includes(h.inheritedMode)) && typeof h.allowNone == "boolean" && typeof h.allowVariations == "boolean" && Array.isArray(h.variations) && h.variations.every((P) => P && typeof P == "object" && !Array.isArray(P) && typeof P.id == "string" && /^[a-f0-9]{32}$/.test(P.id) && typeof P.name == "string" && gt(P.choice).variationId === P.id && P.choice.theme === h.theme && [h.area, ...h.aliases || []].includes(P.choice.area));
  }
  function se(h) {
    return H(h) && (h.manageUrl === null || h.manageUrl === void 0 || typeof h.manageUrl == "string") && typeof h.refreshUrl == "string" && (h.regions === void 0 || Array.isArray(h.regions) && h.regions.length <= 8 && h.regions.every((P) => H(P) && P.theme === h.theme && typeof P.area == "string" && /^[a-z][a-zA-Z0-9]{0,39}$/.test(P.area)) && new Set(h.regions.map((P) => P.area)).size === h.regions.length);
  }
  async function J() {
    if (!M || a() || e(y) || !e(l).refreshUrl) return;
    const h = ++X;
    F = new AbortController();
    const P = F;
    r(y, !0), r(N, ""), ne = setTimeout(() => P.abort(), 1e4);
    try {
      if (new URL(e(l).refreshUrl, window.location.href).origin !== window.location.origin) throw new Error("Sidebar choices must be refreshed from this site.");
      const q = await fetch(e(l).refreshUrl, { credentials: "same-origin", headers: { Accept: "application/json" }, signal: P.signal }), le = await q.json().catch(() => null);
      if (!M || h !== X) return;
      if (!q.ok || q.redirected) throw new Error("Sidebar choices could not be refreshed. Check your session and try again.");
      if (!se(le)) throw new Error("Sidebar choices could not be read. Try refreshing them again.");
      r(l, le);
    } catch (f) {
      M && h === X && r(N, f.name === "AbortError" ? "Refreshing sidebar choices took too long. Try again." : f.message || "Sidebar choices could not be refreshed. Try again.", !0);
    } finally {
      clearTimeout(ne), M && h === X && (r(y, !1), F = null);
    }
  }
  nr(() => {
    M = !0;
    const h = () => {
      J();
    };
    return window.addEventListener("focus", h), () => {
      M = !1, ++X, clearTimeout(ne), F == null || F.abort(), window.removeEventListener("focus", h);
    };
  });
  var V = Ko(), oe = s(k(V), 2);
  It(oe, 19, () => e(b), (h) => h.area || "default", (h, P, f) => {
    {
      let q = K(() => yn(i(), e(P), e(f) === 0 && e(L)));
      Bo(h, { get value() {
        return e(q);
      }, get options() {
        return e(P);
      }, get locked() {
        return a();
      }, get loading() {
        return e(y);
      }, get multiple() {
        return e(T);
      }, onchange: (le) => re(e(P), le) });
    }
  });
  var Y = s(oe, 2);
  {
    var ce = (h) => {
      var P = No(), f = s(k(P));
      x(() => f.disabled = a() || e(y)), R("click", f, A), u(h, P);
    };
    w(Y, (h) => {
      e(C).length && h(ce);
    });
  }
  var ge = s(Y, 2), de = k(ge);
  {
    var G = (h) => {
      var P = Mo();
      x(() => P.disabled = a() || e(y)), R("click", P, W), u(h, P);
    };
    w(de, (h) => {
      (e(T) || e(C).length) && e(p) && h(G);
    });
  }
  var z = s(de, 2);
  {
    var Q = (h) => {
      var P = qo();
      x(() => {
        E(P, "href", e(l).manageUrl), E(P, "aria-disabled", a() || e(y));
      }), R("click", P, (f) => {
        (a() || e(y)) && f.preventDefault();
      }), u(h, P);
    };
    w(z, (h) => {
      e(l).supported && e(l).manageUrl && h(Q);
    });
  }
  var xe = s(z, 2);
  {
    var qe = (h) => {
      var P = Fo(), f = B(P, !0);
      x(() => {
        P.disabled = a() || e(y), I(f, e(y) ? "Refreshing…" : "Refresh choices");
      }), R("click", P, J), u(h, P);
    };
    w(xe, (h) => {
      e(l).refreshUrl && h(qe);
    });
  }
  var Ie = s(ge, 2);
  {
    var Fe = (h) => {
      var P = Vo(), f = B(P, !0);
      x(() => I(f, e(N))), u(h, P);
    };
    w(Ie, (h) => {
      e(N) && h(Fe);
    });
  }
  We(V, (h) => r(d, h), () => e(d)), x(() => {
    E(V, "aria-label", e(T) ? "Page sidebars" : "Page sidebar"), E(V, "aria-busy", e(y));
  }), u(o, V), St();
}
kt(["click"]);
function Wo(o) {
  if (!o.tagsUrl) return null;
  function t(a) {
    return a && /^[a-f0-9]{32}$/.test(a.id) && a.type === "tag" && typeof a.name == "string" && typeof a.slug == "string";
  }
  async function i(a, d) {
    const l = await fetch(a, { credentials: "same-origin", ...d, headers: { Accept: "application/json", ...d == null ? void 0 : d.headers } }).catch((T) => {
      throw T.name === "AbortError" ? T : new Error("Could not reach the tag library. Check your connection and try again.");
    }), b = await l.json().catch(() => ({}));
    if (!l.ok || l.redirected)
      throw l.redirected || [401, 403].includes(l.status) ? new Error("Your session may have expired. Sign in again before creating tags.") : new Error(b.message || b.detail || "Could not update tags. Try again.");
    return b;
  }
  return { async search(a, { signal: d } = {}) {
    const l = new URL(o.tagsUrl, window.location.origin);
    l.searchParams.set("search", a), l.searchParams.set("limit", "10");
    const b = await i(l, { signal: d });
    if (!Array.isArray(b.items) || !b.items.every(t)) throw new Error("The tag library returned an invalid response. Try again.");
    return b.items;
  }, async create(a, { signal: d } = {}) {
    const l = await i(o.tagsUrl, { method: "POST", signal: d, headers: { "Content-Type": "application/json", "X-CSRF-Token": o.csrf }, body: JSON.stringify({ name: a }) });
    if (!t(l)) throw new Error("The tag library returned an invalid response. Try again.");
    return l;
  } };
}
function wa(o) {
  const t = { title: "", description: "", socialTitle: "", socialDescription: "", socialImage: null, noIndex: !1 };
  if (!o || typeof o != "object" || Array.isArray(o)) return t;
  for (const a of ["title", "description", "socialTitle", "socialDescription"]) typeof o[a] == "string" && (t[a] = o[a]);
  t.noIndex = o.noIndex === !0;
  const i = o.socialImage;
  return t.socialImage = i && typeof i == "object" && !Array.isArray(i) && sr(i.src) && typeof i.alt == "string" ? { ...i } : null, t;
}
function ka(o) {
  return Array.isArray(o) ? [...new Set(o.filter((t) => typeof t == "string" && /^[a-f0-9]{32}$/.test(t)))] : [];
}
const xa = { name: "blog.posts", maxInstances: 10, pagesOnly: !0, defaultsForDocument({ document: o }) {
  let t = !1;
  return o.descendants((i) => {
    i.type.name === "dynamicBlock" && i.attrs.name === "blog.posts" && (t = !0);
  }), { showPagination: !t };
}, validateInstances: (o) => o.filter((t) => t.showPagination !== !1).length <= 1, help: "One feed can show pagination. Turn it off on the others to show a fixed selection.", label: "Blog posts", glyph: "▦", description: "A live list or grid of published posts", keywords: "blog posts feed query grid cards articles list", defaults: { layout: "grid", cardLayout: "theme", columns: 3, pageSize: 9, showPagination: !0, showImage: !0, showExcerpt: !0, showDate: !0 }, fields: [{ key: "layout", label: "Layout", type: "select", options: [{ value: "grid", label: "Grid" }, { value: "list", label: "List" }] }, { key: "cardLayout", label: "Card layout", type: "select", options: [{ value: "theme", label: "Theme default" }, { value: "equal", label: "Equal cards" }] }, { key: "columns", label: "Columns", type: "select", options: [{ value: 2, label: "Two" }, { value: 3, label: "Three" }] }, { key: "pageSize", label: "Posts to show", type: "number", min: 1, max: 24 }, { key: "showPagination", label: "Show pagination", type: "checkbox" }, { key: "showImage", label: "Show featured images", type: "checkbox" }, { key: "showExcerpt", label: "Show excerpts", type: "checkbox" }, { key: "showDate", label: "Show publication dates", type: "checkbox" }], renderPreview({ node: o, document: t }) {
  const i = { ...xa.defaults, ...o.attrs.settings }, a = t.createElement("div");
  a.className = "blog-feed-editor-preview", a.dataset.layout = i.layout, a.style.setProperty("--feed-columns", String(i.columns)), a.setAttribute("aria-label", "Example post cards");
  const d = i.layout === "list" ? Math.min(3, i.pageSize) : Math.min(i.columns, i.pageSize);
  for (let b = 0; b < d; b++) {
    const T = t.createElement("div");
    if (T.className = "blog-feed-example-card", i.showImage) {
      const p = t.createElement("span");
      p.className = "blog-feed-example-image", p.textContent = "▧", p.setAttribute("aria-hidden", "true"), T.append(p);
    }
    const C = t.createElement("div");
    if (i.showDate) {
      const p = t.createElement("span");
      p.className = "blog-feed-example-date", p.textContent = "Publication date", C.append(p);
    }
    const U = t.createElement("strong");
    if (U.textContent = "Post title", C.append(U), i.showExcerpt) {
      const p = t.createElement("span");
      p.className = "blog-feed-example-excerpt", p.textContent = "A short introduction to the story.", C.append(p);
    }
    T.append(C), a.append(T);
  }
  const l = t.createElement("p");
  return l.className = "blog-feed-example-note", l.textContent = "Example layout · Preview shows your live published posts.", i.cardLayout === "equal" && (l.textContent += " Equal cards; theme styling is shown in Preview."), i.showPagination || (l.textContent += ` Limited to the latest ${i.pageSize} ${i.pageSize === 1 ? "post" : "posts"}; pagination is off.`), a.append(l), a;
} };
function Yo(o = []) {
  return { ...xa, defaults: { ...xa.defaults, categoryId: null, tagId: null }, fields: [...xa.fields, ...["category", "tag"].map((t) => ({ key: t + "Id", label: t === "category" ? "Category filter" : "Tag filter", type: "select", options: [{ value: null, label: "All " + (t === "category" ? "categories" : "tags") }, ...o.filter((i) => i.type === t).map((i) => ({ value: i.id, label: i.name }))] }))] };
}
function Ho(o = {}) {
  const t = Yo(o.taxonomyTerms || []);
  return (Array.isArray(o.customBlocks) ? o.customBlocks : [t]).filter((a) => o.contentType !== "post" || !a.pagesOnly).map((a) => {
    if (a.name === "blog.posts") {
      const d = new Map(t.fields.map((l) => [l.key, l]));
      for (const l of a.fields || []) d.set(l.key, l);
      return { ...a, defaults: { ...t.defaults, ...a.defaults }, fields: [...d.values()], defaultsForDocument: t.defaultsForDocument, validateInstances: t.validateInstances, renderPreview: t.renderPreview };
    }
    return { ...a, renderPreview: ({ document: d }) => {
      const l = d.createElement("div"), b = d.createElement("p");
      b.textContent = a.description || "Live content supplied by an installed plugin.";
      const T = d.createElement("p");
      return T.className = "dynamic-block-help", T.textContent = "Open Preview to see this block on your page.", l.append(b, T), l;
    } };
  });
}
class Go {
  constructor({ read: t, send: i, version: a, unsaved: d = !1, onSaving: l = () => {
  }, onSaved: b = () => {
  }, onError: T = () => {
  } }) {
    Object.assign(this, { read: t, send: i, version: a, onSaving: l, onSaved: b, onError: T }), this.saved = d ? null : JSON.stringify(t()), this.running = null, this.blocked = !1;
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
const fn = (o) => o + ":copy:";
function Zo() {
  let o = null;
  const t = (a) => !!(a != null && a.key) && localStorage.getItem(a.key) === a.raw;
  function i(a) {
    t(a) && localStorage.removeItem(a.key), a === o && (o = null);
  }
  return { list(a, d) {
    const l = Array.from({ length: localStorage.length }, (T, C) => localStorage.key(C)), b = [];
    for (const T of l) {
      if (!T || ![a, d].some((U) => T === U || T.startsWith(fn(U)))) continue;
      const C = localStorage.getItem(T);
      if (C)
        try {
          const U = JSON.parse(C);
          U && typeof U == "object" && b.push({ ...U, key: T, raw: C });
        } catch {
        }
    }
    return b.sort((T, C) => (Date.parse(C.time) || 0) - (Date.parse(T.time) || 0));
  }, save(a, d) {
    const l = JSON.stringify(d);
    if ((o == null ? void 0 : o.scope) === a && o.serialized === l && t(o)) return;
    const b = Array.from(crypto.getRandomValues(new Uint32Array(4)), (p) => p.toString(16).padStart(8, "0")).join(""), T = { scope: a, serialized: l, key: fn(a) + b, raw: JSON.stringify({ ...d, time: (/* @__PURE__ */ new Date()).toISOString() }) }, { key: C } = T;
    localStorage.setItem(C, T.raw);
    const U = o;
    o = T, i(U);
  }, clear() {
    i(o);
  }, discard: i, has: t, release() {
    const a = o;
    return o = null, a ? { ...JSON.parse(a.raw), key: a.key, raw: a.raw } : null;
  } };
}
function Xo(o, { pageId: t, savedVersion: i, isPost: a, page: d }) {
  var T;
  const { draft: l } = o;
  if (typeof o.id != "string" || !/^[a-f0-9]{32}$/.test(o.id) || i > 0 && o.id !== t || ((T = l == null ? void 0 : l.document) == null ? void 0 : T.version) !== 1 || typeof l.title != "string" || typeof l.slug != "string" || l.showTitle !== void 0 && typeof l.showTitle != "boolean" || l.showDate !== void 0 && typeof l.showDate != "boolean" || a && l.excerpt !== void 0 && typeof l.excerpt != "string" || a && l.featuredImage != null && (typeof l.featuredImage != "object" || Array.isArray(l.featuredImage) || !sr(l.featuredImage.src) || typeof l.featuredImage.alt != "string"))
    return null;
  const b = { title: l.title, slug: l.slug, document: l.document, showTitle: l.showTitle ?? !0, showDate: l.showDate ?? !0, seo: wa(l.seo ?? d.seo), ...a ? { excerpt: l.excerpt ?? "", featuredImage: l.featuredImage ?? null, taxonomyIds: ka(l.taxonomyIds ?? d.taxonomyIds), reading: l.reading ?? d.reading ?? { seriesId: null, showToc: !1 } } : { sidebar: gt(l.sidebar ?? d.sidebar) } };
  return { ...o, draft: b };
}
const Qo = "Could not reach the server. Your writing is still in this tab. Check your connection and retry.", $o = "Your session may have expired. Keep this tab open and sign in again in another tab.";
function el({ csrf: o, contentLabel: t, pageId: i, fetch: a = (...d) => fetch(...d) }) {
  async function d(T, C, U, p = "Could not save. Check your connection and try again.") {
    const L = await a(T, { method: C, credentials: "same-origin", headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-Token": o }, body: U === void 0 ? void 0 : JSON.stringify(U) }).catch(() => {
      throw new Error(Qo);
    }), y = await L.json().catch(() => null);
    if (!L.ok || L.redirected) {
      const N = L.redirected || L.status === 401 || L.status === 403 ? $o : (y == null ? void 0 : y.message) || (y == null ? void 0 : y.detail) || p;
      throw Object.assign(new Error(N), { status: L.status, draftChanged: (y == null ? void 0 : y.draftChanged) === !0, scheduleConflict: (y == null ? void 0 : y.code) === "schedule_conflict", schedule: (y == null ? void 0 : y.schedule) ?? null });
    }
    return y;
  }
  async function l(T, C, U) {
    const p = await d(T, C, U);
    if (!p || typeof p != "object" || Array.isArray(p))
      throw new Error("The server returned unreadable settings. Please retry.");
    return p;
  }
  async function b(T, C, U) {
    const p = await d(T, C, U);
    if (!tl(p, i()))
      throw new Error("The server returned an unreadable " + t + " response. Your writing is still in this tab. Please retry.");
    return p;
  }
  return { json: d, metadata: l, draft: b };
}
function tl(o, t) {
  return !!o && !Array.isArray(o) && o.id === t && Number.isSafeInteger(o.version) && o.version >= 1 && typeof o.title == "string" && typeof o.slug == "string" && ["draft", "published"].includes(o.status) && typeof o.hasUnpublishedChanges == "boolean" && (o.publishedSlug === null || typeof o.publishedSlug == "string");
}
const wn = "cms89.editor.settings";
function al() {
  try {
    return globalThis.localStorage.getItem(wn) !== "hidden";
  } catch {
    return !0;
  }
}
function gn(o) {
  try {
    globalThis.localStorage.setItem(wn, o ? "shown" : "hidden");
  } catch {
  }
}
var rl = v('<button type="button" class="button button-secondary button-small">Exit focus</button>'), nl = v('<a class="back-link"><span aria-hidden="true">←</span> </a>'), sl = v('<button type="button" class="text-link editor-menu-link"> </button>'), il = v('<a class="text-link editor-menu-link">Add to site menu</a>'), ol = v('<button type="button" class="button button-secondary button-small"> </button>'), ll = v("<a>History</a>"), cl = v('<a target="_blank" rel="noopener noreferrer"> </a>'), ul = v('<button type="button">Focus</button>'), dl = v('<details class="editor-actions-menu publish-options"><summary class="button button-small" aria-label="More publishing options"><span aria-hidden="true">▾</span></summary> <div class="editor-actions-menu-items"><button type="button"> </button> <button type="button">Share a preview link</button></div></details>'), vl = v('<div><button type="button" class="button button-small"> </button> <!></div>'), fl = v('<a class="button button-small" target="_blank" rel="noopener noreferrer"> </a>'), gl = v('<section class="editor-home-setup svelte-19qm393" aria-label="Homepage setup"><p class="svelte-19qm393">No homepage is chosen yet. Choose this page as your homepage in Homepage & menu.</p> <a class="button button-secondary button-small">Use as homepage</a></section>'), bl = v('<button type="button" class="button button-secondary button-small">Retry save</button>'), hl = v("<a>Reload latest version</a>"), pl = v('<div><!><button type="button" class="button button-secondary button-small">Download local copy</button><!></div>'), ml = v('<div class="editor-error" role="alert"><strong> </strong><p> </p> <!></div>'), yl = v('<p class="editor-error">Browser recovery is unavailable. Keep this tab open until the draft is saved.</p>'), _l = v('<p class="settings-note" role="status">Editorial review is unavailable for this draft.</p>'), wl = v('<div class="document-kicker"><span class="status-dot"></span> </div> <label class="sr-only"> </label> <textarea class="document-title" rows="1" maxlength="200"></textarea>', 1), kl = v('<button class="text-link" type="button">Settings &amp; outline</button>'), xl = v('<button class="text-link" type="button">Keyboard shortcuts</button>'), Sl = v('<div class="writing-footer"><span> <span>·</span> </span> <!></div>'), Tl = v('<button type="button">☷</button>'), Cl = v('<p class="settings-note">There are unpublished changes.</p>'), Il = v('<img class="featured-image-preview"/> <label>Alternative text</label> <input class="featured-image-alt" maxlength="500" placeholder="Describe the image, or leave empty for decoration"/>', 1), Pl = v('<button class="text-link danger-text" type="button">Remove featured image</button>'), Al = v(`<details class="settings-section featured-image-settings"><summary>Featured image and excerpt</summary> <!> <div class="featured-image-actions"><button class="button button-secondary button-small" type="button"> </button><!></div> <p class="microcopy">Used as the post header and its thumbnail in blog cards. Choose an existing library image
                            or upload one to reuse.</p> <label>Excerpt</label> <textarea class="post-excerpt" rows="4" maxlength="500" placeholder="A short introduction to your post"></textarea> <p class="microcopy">Shown in the blog listing. Leave it empty to use a short summary of your content.</p></details>`), El = v('<label class="page-display-option"><input type="checkbox"/> <span>Minor correction · keep the current date when publishing now</span></label>'), Rl = v('<button class="text-link danger-text unpublish-button" type="button"> </button>'), Dl = v('<section class="settings-section"><span><span class="status-dot"></span> </span> <!> <label> </label><div class="document-slug"><span> </span><input maxlength="160"/></div> <p class="microcopy"> </p> <p class="microcopy">Saving keeps changes in your draft. Publishing updates the website.</p></section> <!> <!> <!> <!> <details class="settings-section"><summary>Display</summary> <label class="page-display-option"><input type="checkbox"/><span> </span></label> <label class="page-display-option"><input type="checkbox"/><span>Show publication date</span></label> <!> <p class="microcopy"> </p></details> <!> <!>', 1), Ul = v('<p role="status">Preparing your preview…</p>'), Ll = v('<div><p role="alert"> </p><button class="button button-secondary button-small" type="button">Retry preview</button></div>'), Ol = v('<iframe sandbox="allow-same-origin"></iframe>'), jl = v('<div class="preview-frame-wrap"><!></div>'), zl = v('<div><div class="editor-topbar"><div class="editor-context"><!> <span role="status"><span class="status-dot"></span> </span> <!> <!></div> <div class="editor-top-actions"><button type="button" class="button button-secondary button-small">Save draft</button> <button type="button" class="button button-secondary button-small">Preview</button> <!> <details class="editor-actions-menu"><summary class="button button-secondary button-small" aria-label="More editor actions">More <span aria-hidden="true">⋯</span></summary> <div class="editor-actions-menu-items"><button type="button">Document settings</button> <button type="button">Keyboard shortcuts</button> <!> <!> <!></div></details> <!></div></div> <!> <!> <!> <!> <!> <div><!> <!></div> <dialog class="writing-shortcuts" aria-label="Keyboard shortcuts"><h2>Keyboard shortcuts</h2> <p><kbd>/</kbd> Insert a block</p><p><kbd>:</kbd> Add an emoji</p> <p><kbd>Ctrl / ⌘ B</kbd> Make it bold</p><p><kbd>Ctrl / ⌘ Z</kbd> Undo a change</p> <p><kbd>Ctrl / ⌘ S</kbd> Save draft</p> <button type="button" class="button button-secondary button-small">Close</button></dialog> <!> <!> <!> <!> <dialog class="rich-preview-dialog"><div class="rich-preview-toolbar"><div><strong> </strong><small>Draft content · only visible to you</small></div><div class="preview-size-controls"><button type="button">Desktop</button><button type="button">Mobile</button></div><button type="button" class="icon-button" aria-label="Close preview">×</button></div> <!></dialog> <!></div>');
function Yl(o, t) {
  const i = Qt();
  xt(t, !0);
  const a = Zt(() => t.config), d = a.contentType === "post", l = d ? "post" : "page", b = d ? "Post" : "Page", T = Fs(a), C = a.galleryItemUrl ? (n, c) => T.gallery(n, c) : null, U = Wo(a);
  let p = m(a.taxonomyTerms || []), L = m(a.seriesOptions || []), y = m(0);
  const N = Ho(a);
  let M;
  const X = i + "-title", F = i + "-slug", ne = i + "-excerpt";
  let re = m(pt(a.page.title)), D = m(pt(a.page.slug)), W = m(pt(a.page.excerpt ?? "")), A = m(a.page.featuredImage ?? null), H = m(!1), se = m(!1), J = m(wa(a.page.seo)), V = m(gt(a.page.sidebar)), oe = m(ka(a.page.taxonomyIds)), Y = m(a.page.reading || { seriesId: null, showToc: !1 }), ce = m(pt(a.page.showTitle ?? !0)), ge = m(!1), de = m(pt(a.page.showDate ?? !0)), G = m(a.page.document), z = m(pt(a.page.status)), Q = m(pt(a.homepageSetupUrl ?? null)), xe = m({ id: a.page.id, schedule: a.initialSchedule ?? null }), qe = m(0), Ie = m(!1), Fe = m(null), h = m(void 0), P = m(null), f = m(null), q = m(null), le = m(null), He = m(null), Ve = m(!1), it = m(null), nt = m(pt(a.page.publishedSlug)), $e = m(pt(a.page.hasUnpublishedChanges)), fe = m(pt(a.page.version)), ye = m(""), Z = m(!1), Le = m(!1), Ge = m(!1), be = m(!1), Pe = m(""), j = m(null), ue = m([]), ve = m(null), Oe = m(!1), Qe = m(!0), Me = m(!1), bt, ht, Ut = m(null), ot, Pt = m(0), Lt = m(0), _ = m(window.innerWidth <= 950), ae = m(!1), De = m(!1), Ae = m(pt(al()));
  const dt = K(() => !e(Me) && (e(_) ? e(ae) : e(Ae)));
  let vt = m(!1), At = m([]), lt = m(0), g = m(null), O = m(null), he = m(!1), Ee = m(""), _e = m(""), Ke = m("desktop"), at = m(!1), pe = m(null), st, Tt = m(null), mt, ze, me, Ot, Kt = !1, Se = m(pt(a.page.id)), yt = K(() => {
    var n;
    return ((n = e(xe)) == null ? void 0 : n.id) === e(Se) ? e(xe).schedule : null;
  }), da = K(() => {
    var n;
    return { scheduled: e(z) === "published" ? "Published · update scheduled" : "Scheduled", paused: "Schedule paused", failed: "Schedule failed", processing: "Publishing scheduled draft" }[(n = e(yt)) == null ? void 0 : n.status];
  }), va = K(() => a.reviewUrl && e(it) !== e(Se));
  const fa = a.listLabel || (d ? "Posts" : "Pages"), Nt = K(() => e(z) === "published" && e(nt) ? (a.publicBase || "/") + (a.isHomepage ? "" : e(nt)) : null), Ue = K(() => e(ye) || (e(fe) === 0 ? "New draft" : e(z) !== "published" ? "Draft saved" : e($e) ? "Draft saved · Live version unchanged" : "Live version up to date")), tt = K(() => e(z) !== "published" || e($e) || e(Z) || !!e(yt)), Jt = K(() => {
    var n;
    return (n = a.menuSetupUrl) == null ? void 0 : n.replace(a.page.id, e(Se));
  }), Mt = Zo(), ir = a.recoveryKey.slice(0, a.recoveryKey.lastIndexOf(":") + 1), or = ir + "new", Pa = () => e(fe) > 0 ? ir + e(Se) : a.recoveryKey;
  let $t = a.page.version === 0, ga = !1;
  const ea = () => ({ title: e(re), slug: e(D), document: e(G), showTitle: e(ce), showDate: e(de), seo: e(J), ...d ? { excerpt: e(W), featuredImage: e(A), taxonomyIds: e(oe), reading: e(Y) } : { sidebar: e(V) } }), Aa = (n = "") => a.saveUrl.replace(a.page.id, e(Se)) + n, lr = () => a.editUrl.replace(a.page.id, e(Se)), Te = K(() => e(Ge) || e(Ie) || !!e(j));
  function kn() {
    const n = new URL(a.historyUrl.replace(a.page.id, e(Se)), window.location.href);
    return (window.location.hash === "#publication" || e(vt)) && n.searchParams.set("back[panel]", "publication"), n.pathname + n.search;
  }
  function xn() {
    st && (st.style.height = "auto", st.style.height = st.scrollHeight + "px");
  }
  ca(() => {
    e(re), e(Lt), requestAnimationFrame(xn);
  });
  const Ea = el({ csrf: a.csrf, contentLabel: l, pageId: () => e(Se) }), Sn = Ea.json, Ra = Ea.metadata, Da = Ea.draft;
  function Ua() {
    var c, S;
    const n = ea();
    try {
      const ee = (c = e(ve)) == null ? void 0 : c.source;
      return ee && JSON.stringify(n) === JSON.stringify(ee.draft) && Mt.has(ee) ? (Mt.clear(), !0) : (Mt.save(Pa(), { id: e(Se), version: ((S = e(ve)) == null ? void 0 : S.version) ?? (me == null ? void 0 : me.version) ?? e(fe), draft: n }), !0);
    } catch {
      return r(Qe, !1), !1;
    }
  }
  function cr() {
    try {
      Mt.clear();
    } catch {
      r(Qe, !1);
    }
  }
  function La(n) {
    try {
      Mt.discard(n);
    } catch {
      r(Qe, !1);
    }
  }
  function Oa() {
    if (e(fe) === 0) return;
    const n = new URL(lr(), window.location.href);
    n.hash = window.location.hash, n.href !== window.location.href && history.replaceState(history.state, "", n), window.document.title = "Edit " + l + " · CMS89";
    const c = window.document.querySelector('.breadcrumbs [aria-current="page"]');
    c && (c.textContent = "Edit " + l);
  }
  function ct() {
    !me || e(j) || (r(Z, me.dirty, !0), e(Z) ? (Ua(), r(ye, e(ve) ? "Reviewing local draft · autosave paused" : "Unsaved changes", !0), clearTimeout(Ot), !e(be) && !e(ve) && (Ot = setTimeout(() => Et().catch(() => {
    }), 1100))) : (r(ve, null), cr(), r(ye, "")));
  }
  async function Et() {
    if (clearTimeout(Ot), !(!me || e(j)))
      return me.flush();
  }
  async function Tn(n) {
    if (n.defaultPrevented || n.button !== 0 || n.ctrlKey || n.metaKey || n.shiftKey || n.altKey) return;
    if (Kt) {
      n.preventDefault();
      return;
    }
    if (!me || !me.dirty && !me.running || e(Te) || e(be) || e(ve) || e(y)) return;
    n.preventDefault();
    const c = n.currentTarget.href;
    Kt = !0;
    try {
      await Et(), ga || window.location.assign(c);
    } catch {
    } finally {
      Kt = !1;
    }
  }
  async function Cn(n, c) {
    ya(y);
    try {
      return await U.create(n, c);
    } finally {
      ya(y, -1);
    }
  }
  function In(n) {
    return new Intl.DateTimeFormat(void 0, { timeZone: a.publishingTimezone || "UTC", dateStyle: "medium", timeStyle: "short" }).format(new Date(n));
  }
  function ja(n) {
    r(xe, { id: e(Se), schedule: n });
  }
  async function ur(n, c = "") {
    r(Fe, { schedule: n, message: c }), await wt(), e(h).open || e(h).showModal();
  }
  function Pn() {
    e(yt) ? ur(e(yt)) : za();
  }
  function An() {
    var c;
    const n = (c = e(Fe)) == null ? void 0 : c.schedule.revision;
    e(h).close(), za("publish", n);
  }
  async function za(n = "publish", c = null) {
    var ee, te, Ce;
    if (e(Te) || e(ve) || e(be) || e(y)) return;
    const S = window.document.activeElement === e(P);
    r(Ge, !0), (ee = e(pe)) == null || ee.setEditable(!1, !1), r(Pe, "");
    try {
      if (await Et(), me.version === 0) throw new Error("Write a title or some content and save the draft first.");
      const $ = { version: me.version };
      d && n === "publish" && e(ge) && ($.minor = !0), n === "publish" && a.publicationUrl && ($.scheduleRevision = c);
      const ie = await Da(Aa("/" + n), "POST", $);
      me.version = r(fe, ie.version, !0), r(ge, !1), r(z, ie.status, !0), r($e, ie.hasUnpublishedChanges, !0), r(nt, ie.publishedSlug, !0), n === "publish" && ($t = !1), r(Q, ie.homepageSetupUrl ?? null, !0), ja(null), ya(qe), r(ye, n === "publish" ? "Published. Your website is up to date." : "Unpublished. Your draft is kept.", !0), n === "publish" && S && (await wt(), window.document.activeElement === window.document.body && ((te = e(le)) == null || te.focus({ preventScroll: !0 })));
    } catch ($) {
      $.scheduleConflict ? (ja($.schedule), ya(qe), $.schedule ? ur($.schedule, $.message) : r(Pe, $.message, !0)) : (r(Pe, $.message, !0), $.status === 409 && (r(be, !0), me.blocked = !0));
    } finally {
      r(Ge, !1), (Ce = e(pe)) == null || Ce.setEditable(!e(j), !1);
    }
  }
  function En(n) {
    var c;
    r(Ie, n, !0), (c = e(pe)) == null || c.setEditable(!n && !e(j), !1);
  }
  async function Rn(n, c) {
    var Re;
    const S = () => e(pe) && !e(Te) && !e(Z) && !e(be) && e(fe) === c;
    if (!S()) return null;
    const { status: ee, passage: te } = Xi(e(pe).state.doc, n, e(re), e(W));
    if (!te) return ee;
    const { field: Ce, from: $, to: ie } = te;
    if (Ce === "body" || Ce === "node") {
      e(pe).view.focus();
      const je = e(pe).chain();
      Ce === "body" ? je.setTextSelection({ from: $, to: ie }) : je.setNodeSelection($), je.scrollIntoView().run();
    } else {
      if (Ce === "excerpt") {
        await jt();
        const Je = (Re = e(Tt)) == null ? void 0 : Re.closest("details");
        Je && (Je.open = !0);
      }
      if (!S()) return null;
      const je = Ce === "title" ? st : e(Tt);
      je == null || je.focus(), je == null || je.setSelectionRange($, ie);
    }
    return ee;
  }
  async function dr() {
    if (await Et(), !(me != null && me.version)) throw new Error("Write a title or some content and save the draft first.");
    return me.version;
  }
  async function vr() {
    var n;
    bt.open = !1, r(Me, !e(Me)), await wt(), (n = e(Me) ? e(Ut) : ht) == null || n.focus({ preventScroll: !0 });
  }
  function Dn() {
    r(_, window.innerWidth <= 950), e(_) || r(ae, !1);
  }
  function Ba() {
    e(_) ? r(ae, !1) : (r(Ae, !1), gn(!1)), r(vt, !1);
  }
  async function jt(n = !1, c = null) {
    var te;
    bt.open && ht.focus({ preventScroll: !0 }), bt.open = !1, (te = e(f)) != null && te.open && (e(f).querySelector("summary").focus({ preventScroll: !0 }), e(f).open = !1), e(_) ? r(ae, !0) : (r(Ae, !0), n || gn(!0)), r(De, !1), r(vt, n, !0), r(Me, !1), await wt();
    const S = M == null ? void 0 : M.querySelector(n ? ".publication-panel" : ".writing-settings"), ee = n ? S == null ? void 0 : S.querySelector("details") : null;
    ee && (ee.open = !0), (n || !e(_)) && (S == null || S.focus({ preventScroll: !0 })), n && (S == null || S.scrollIntoView({ block: "nearest" })), c && r(q, { field: c });
  }
  async function Un(n) {
    if (e(_) && (Ba(), await wt()), !e(pe) || e(pe).isDestroyed) return;
    e(pe).commands.focus(n + 1, { scrollIntoView: !1 });
    const c = e(Pt) + M.querySelector(".editor-toolbars").offsetHeight + 16, S = e(pe).view.nodeDOM(n);
    S && window.scrollBy(0, S.getBoundingClientRect().top - c);
  }
  function fr() {
    ze == null || ze.abort(), ze = null, r(he, !1), r(at, !1), mt.open && mt.close();
  }
  async function gr() {
    ze == null || ze.abort();
    const n = new AbortController(), c = () => ze === n && mt.open;
    ze = n, r(he, !0), r(at, !0), r(Ee, ""), r(_e, ""), mt.open || mt.showModal();
    try {
      const S = await fetch(a.previewUrl, { method: "POST", credentials: "same-origin", signal: n.signal, headers: { "Content-Type": "application/json", "X-CSRF-Token": a.csrf }, body: JSON.stringify({ title: e(re), document: e(G), showTitle: e(ce), showDate: e(de), seo: e(J), ...!d && e(fe) > 0 ? { pageId: e(Se) } : {}, ...d ? { excerpt: e(W), featuredImage: e(A), taxonomyIds: e(oe), reading: e(Y), ...e(fe) > 0 ? { postId: e(Se), slug: e(D), minor: e(ge) } : {} } : { sidebar: e(V) } }) });
      if (!c()) return;
      if (!S.ok || S.redirected) throw new Error("Preview could not be loaded.");
      const ee = await S.text();
      c() && r(Ee, ee, !0);
    } catch {
      c() && r(_e, "Preview could not be loaded. Your draft is still here.");
    } finally {
      c() && (r(at, !1), ze = null);
    }
  }
  function Na(n) {
    r(re, n.title, !0), r(D, n.slug, !0), d ? (r(W, n.excerpt ?? "", !0), r(A, n.featuredImage ?? null), r(oe, ka(n.taxonomyIds)), r(Y, n.reading ?? { seriesId: null, showToc: !1 })) : r(V, gt(n.sidebar)), r(J, wa(n.seo)), r(ce, n.showTitle ?? !0, !0), r(de, n.showDate ?? !0, !0), e(pe).commands.setContent(n.document), r(G, sn(e(pe)));
  }
  async function br(n) {
    if (!(n === e(Se) || e(fe) > 0)) {
      r(Se, n, !0);
      try {
        const c = await Da(Aa(), "GET");
        Na(c), me.acceptCurrent(), me.version = r(fe, c.version, !0), r(ge, !1), r(z, c.status, !0), r(nt, c.publishedSlug, !0), r($e, c.hasUnpublishedChanges, !0), $t = !1;
      } catch (c) {
        if (c.status !== 404)
          throw r(Se, a.page.id, !0), c;
      }
    }
  }
  function Ln(n) {
    return Xo(n, { pageId: e(Se), savedVersion: e(fe), isPost: d, page: a.page });
  }
  function ta() {
    try {
      const n = me.saved;
      r(ue, Mt.list(Pa(), or).map(Ln).filter((c) => c ? c.id !== e(Se) || JSON.stringify(c.draft) !== n ? !0 : (La(c), !1) : !1));
    } catch {
      r(Qe, !1);
    }
  }
  function ba(n) {
    var c;
    r(j, n), r(Pe, ""), (c = e(pe)) == null || c.setEditable(!n, !1);
  }
  async function Ma() {
    var n;
    if (await wt(), e(j)) {
      const c = M == null ? void 0 : M.querySelector('[aria-label="Local draft recovery"]');
      (n = (c == null ? void 0 : c.querySelector("select")) ?? (c == null ? void 0 : c.querySelector("button"))) == null || n.focus();
    } else st == null || st.focus();
  }
  function qa(n = !1) {
    ta(), ba(e(ue)[0] ?? null), n && Ma();
  }
  function hr() {
    ba(null), Ma();
  }
  async function On() {
    if (!e(j) || e(Oe)) return;
    const n = e(j);
    r(Oe, !0);
    try {
      await br(n.id), r(ve, { version: n.version ?? 0, source: n }), Na(n.draft), hr(), ct(), Oa(), e(Z) || ta();
    } catch (c) {
      r(Pe, c.message, !0);
    } finally {
      r(Oe, !1);
    }
  }
  function jn() {
    const c = { ...Mt.release() ?? e(ve).source, id: e(Se), version: e(ve).version, draft: structuredClone(ea()) };
    r(ve, null), r(j, c), Na(JSON.parse(me.saved)), r(Z, !1), ba(c), ta(), r(ue, [c, ...e(ue).filter((S) => S.key !== c.key)]), r(ye, "Viewing saved version"), Ma();
  }
  async function zn() {
    if (!e(j) || e(Oe)) return;
    const n = e(j);
    r(Oe, !0);
    try {
      await br(n.id), e(fe) === 0 && r(Se, a.page.id, !0), La(n), Oa(), qa(!0), r(ye, "");
    } catch (c) {
      r(Pe, c.message, !0);
    } finally {
      r(Oe, !1);
    }
  }
  function pr() {
    var te;
    const n = ((te = e(j)) == null ? void 0 : te.draft) ?? ea(), c = new Blob([JSON.stringify(n, null, 2)], { type: "application/json" }), S = URL.createObjectURL(c), ee = window.document.createElement("a");
    ee.href = S, ee.download = (n.slug || l + "-draft") + ".json", ee.click(), setTimeout(() => URL.revokeObjectURL(S), 1e3);
  }
  function Bn(n) {
    r(pe, n), r(G, sn(n));
    const c = e(fe) === 0 && e(re).trim() !== "";
    c && $t && e(D) === "" && r(D, dn(e(re)), !0), me = new Go({ read: ea, version: e(fe), unsaved: c, send: (S) => Da(Aa(), "PUT", S), onSaving: () => {
      r(Le, !0), r(ye, "Saving draft…"), r(Pe, "");
    }, onSaved: (S, ee) => {
      var Ce;
      if (ga) return;
      r(Le, !1);
      const te = (Ce = e(ve)) == null ? void 0 : Ce.source;
      r(ve, null), te && La(te), r(fe, S.version, !0), r(z, S.status, !0), r($e, S.hasUnpublishedChanges, !0), r(nt, S.publishedSlug, !0), JSON.stringify(ea()) === JSON.stringify(ee) && (r(re, S.title, !0), r(D, S.slug, !0), d && (r(W, S.excerpt ?? e(W), !0), r(A, S.featuredImage ?? null), r(oe, ka(S.taxonomyIds ?? e(oe)))), r(J, wa(S.seo ?? e(J))), d || r(V, gt(S.sidebar ?? e(V))), r(ce, S.showTitle ?? e(ce), !0), r(de, S.showDate ?? e(de), !0), me.acceptCurrent(), cr()), r(Z, me.dirty, !0), r(ye, e(Z) ? "Saving latest changes…" : "", !0), Oa(), e(Z) && Ua(), (te || e(ue).length) && ta();
    }, onError: (S) => {
      if (ga) return;
      r(Le, !1), r(Z, me.dirty, !0), r(be, me.blocked, !0), r(Pe, S.message, !0);
      const ee = Ua();
      r(ye, e(be) ? ee ? "Conflict — draft kept locally" : "Conflict — draft kept in this tab" : "Not saved — retry when connected", !0);
    } }), qa(), c && ct();
  }
  function Nn(n, c) {
    r(G, n), r(lt, c.words, !0), r(At, c.outline), ct();
  }
  nr(() => {
    const n = (te) => {
      (me != null && me.dirty || e(Le) || e(Ge) || e(Ie) || e(y)) && (te.preventDefault(), te.returnValue = "");
    }, c = () => {
      !e(be) && !e(ve) && Et().catch(() => {
      });
    }, S = (te) => {
      var Ce, $;
      !me || e(j) || e(ve) || e(Z) || e(Le) || e(Oe) || (te.key === null || (Ce = te.key) != null && Ce.startsWith(Pa()) || ($ = te.key) != null && $.startsWith(or)) && ta();
    }, ee = (te) => {
      if (te.isComposing || te.keyCode === 229 || te.defaultPrevented) return;
      const Ce = [bt, e(f)].find(($) => ($ == null ? void 0 : $.open) && $.contains(te.target));
      te.key === "Escape" && Ce ? (te.preventDefault(), Ce.open = !1, Ce.querySelector("summary").focus()) : (te.ctrlKey || te.metaKey) && te.key.toLowerCase() === "s" && (te.preventDefault(), Et().catch(() => {
      }));
    };
    return window.addEventListener("beforeunload", n), window.addEventListener("online", c), window.addEventListener("storage", S), M.addEventListener("keydown", ee), a.publicationUrl && window.location.hash === "#publication" && jt(!0), () => {
      ga = !0, ze == null || ze.abort(), ze = null, clearTimeout(Ot), window.removeEventListener("beforeunload", n), window.removeEventListener("online", c), window.removeEventListener("storage", S), M.removeEventListener("keydown", ee);
    };
  });
  var aa = zl();
  Xt("resize", Vs, Dn);
  let mr, yr;
  var Fa = k(aa), _r = k(Fa), wr = k(_r);
  {
    var Mn = (n) => {
      var c = rl();
      We(c, (S) => r(Ut, S), () => e(Ut)), R("click", c, vr), u(n, c);
    }, qn = (n) => {
      var c = nl(), S = s(k(c));
      x(() => {
        E(c, "href", a.listUrl), E(c, "aria-label", "Back to " + fa), I(S, ` ${fa ?? ""}`);
      }), R("click", c, Tn), u(n, c);
    };
    w(wr, (n) => {
      e(Me) ? n(Mn) : n(qn, -1);
    });
  }
  var Va = s(wr, 2);
  let kr;
  var Fn = s(k(Va), 1, !0), xr = s(Va, 2);
  {
    var Vn = (n) => {
      var c = sl(), S = B(c, !0);
      x((ee) => I(S, ee), [() => e(da) + (e(yt).status === "scheduled" ? " · " + In(e(yt).at) : "")]), R("click", c, () => jt(!0)), u(n, c);
    };
    w(xr, (n) => {
      e(yt) && !e(Me) && n(Vn);
    });
  }
  var Kn = s(xr, 2);
  {
    var Jn = (n) => {
      var c = il();
      x(() => E(c, "href", e(Jt))), u(n, c);
    };
    w(Kn, (n) => {
      e(Nt) && e(Jt) && !e(Me) && n(Jn);
    });
  }
  var Wn = s(_r, 2), Ka = k(Wn), Ja = s(Ka, 2), Sr = s(Ja, 2);
  {
    var Yn = (n) => {
      var c = ol(), S = B(c, !0);
      x(() => {
        c.disabled = e(Te) || !e(pe) || e(ve) || e(be) || e(y) > 0 || e(Ve), I(S, e(Ve) ? "Reviewing…" : "Review draft");
      }), R("click", c, () => {
        var ee;
        return (ee = e(He)) == null ? void 0 : ee.run();
      }), u(n, c);
    };
    w(Sr, (n) => {
      e(va) && n(Yn);
    });
  }
  var ha = s(Sr, 2), Tr = k(ha);
  We(Tr, (n) => ht = n, () => ht);
  var Hn = s(Tr, 2), Wa = k(Hn), Cr = s(Wa, 2), Ir = s(Cr, 2);
  {
    var Gn = (n) => {
      var c = ll();
      x((S) => E(c, "href", S), [() => kn()]), u(n, c);
    };
    w(Ir, (n) => {
      e(fe) > 0 && a.historyUrl && n(Gn);
    });
  }
  var Pr = s(Ir, 2);
  {
    var Zn = (n) => {
      var c = cl(), S = B(c);
      x(() => {
        E(c, "href", e(Nt)), I(S, `View live ${l} ↗`);
      }), u(n, c);
    };
    w(Pr, (n) => {
      e(Nt) && e(tt) && n(Zn);
    });
  }
  var Xn = s(Pr, 2);
  {
    var Qn = (n) => {
      var c = ul();
      x(() => c.disabled = e(Te)), R("click", c, vr), u(n, c);
    };
    w(Xn, (n) => {
      e(Me) || n(Qn);
    });
  }
  We(ha, (n) => bt = n, () => bt);
  var $n = s(ha, 2);
  {
    var es = (n) => {
      var c = vl();
      let S;
      var ee = k(c), te = B(ee, !0);
      We(ee, (ie) => r(P, ie), () => e(P));
      var Ce = s(ee, 2);
      {
        var $ = (ie) => {
          var Re = dl(), je = s(k(Re), 2), Je = k(je), ut = B(Je, !0), et = s(Je, 2);
          We(Re, (Ze) => r(f, Ze), () => e(f)), x(() => {
            Je.disabled = e(Te) || !e(pe), I(ut, e(yt) ? "Change schedule" : "Schedule for later"), et.disabled = e(Te) || !e(pe);
          }), R("focusout", Re, (Ze) => {
            Ze.currentTarget.contains(Ze.relatedTarget) || (Ze.currentTarget.open = !1);
          }), R("click", Je, () => jt(!0, "schedule")), R("click", et, () => jt(!0, "share")), u(ie, Re);
        };
        w(Ce, (ie) => {
          a.publicationUrl && ie($);
        });
      }
      x(() => {
        S = Ct(c, 1, "publish-control", null, S, { "has-options": !!a.publicationUrl }), ee.disabled = e(Te) || e(ve) || !e(pe) || e(be) || e(Le) || e(y) > 0 || e(fe) === 0 && !e(Z), I(te, e(Ge) ? "Publishing…" : e(yt) ? "Publish now" : e(z) === "published" ? "Update live " + l : "Publish");
      }), R("click", ee, Pn), u(n, c);
    }, ts = (n) => {
      var c = fl(), S = B(c);
      We(c, (ee) => r(le, ee), () => e(le)), x(() => {
        E(c, "href", e(Nt)), I(S, `View live ${l} ↗`);
      }), u(n, c);
    };
    w($n, (n) => {
      e(tt) || !e(Nt) ? n(es) : n(ts, -1);
    });
  }
  var Ar = s(Fa, 2);
  {
    var as = (n) => {
      var c = gl(), S = s(k(c), 2);
      x(() => E(S, "href", e(Q))), u(n, c);
    };
    w(Ar, (n) => {
      !d && e(z) === "published" && e(Q) && n(as);
    });
  }
  var Er = s(Ar, 2);
  qi(Er, { get idPrefix() {
    return i;
  }, get contentLabel() {
    return l;
  }, get savedVersion() {
    return e(fe);
  }, get recovery() {
    return e(j);
  }, get recoveryCopies() {
    return e(ue);
  }, get recoveryReview() {
    return e(ve);
  }, get restoring() {
    return e(Oe);
  }, get saving() {
    return e(Le);
  }, get conflict() {
    return e(be);
  }, get dirty() {
    return e(Z);
  }, get locked() {
    return e(Te);
  }, onselect: ba, onrestore: On, ondownload: pr, ondiscard: zn, oncontinue: hr, onsave: () => Et().catch(() => {
  }), onreviewsaved: jn, onshowcopies: () => qa(!0) });
  var Rr = s(Er, 2);
  {
    var rs = (n) => {
      var c = ml(), S = k(c), ee = B(S, !0), te = s(S), Ce = B(te, !0), $ = s(te, 2);
      {
        var ie = (Re) => {
          var je = pl(), Je = k(je);
          {
            var ut = (Be) => {
              var ft = bl();
              R("click", ft, () => Et().catch(() => {
              })), u(Be, ft);
            };
            w(Je, (Be) => {
              e(be) || Be(ut);
            });
          }
          var et = s(Je), Ze = s(et);
          {
            var rt = (Be) => {
              var ft = hl();
              x((Za) => E(ft, "href", Za), [() => lr()]), u(Be, ft);
            };
            w(Ze, (Be) => {
              e(be) && Be(rt);
            });
          }
          R("click", et, pr), u(Re, je);
        };
        w($, (Re) => {
          e(j) || Re(ie);
        });
      }
      x(() => {
        I(ee, e(be) ? "Your work is still here." : "Something needs your attention."), I(Ce, e(Pe));
      }), u(n, c);
    };
    w(Rr, (n) => {
      e(Pe) && n(rs);
    });
  }
  var Dr = s(Rr, 2);
  {
    var ns = (n) => {
      var c = yl();
      u(n, c);
    };
    w(Dr, (n) => {
      e(Qe) || n(ns);
    });
  }
  var Ur = s(Dr, 2);
  {
    var ss = (n) => {
      var c = Ft(), S = Ye(c);
      nn(S, () => e(Se), (ee) => {
        {
          let te = K(() => e(Z) || e(be)), Ce = K(() => e(Te) || !e(pe) ? null : Rn);
          We(Li(ee, { get version() {
            return e(fe);
          }, get changed() {
            return e(te);
          }, prepare: dr, get locate() {
            return e(Ce);
          }, onunavailable: () => {
            r(it, e(Se), !0);
          }, request: ($, ie) => Sn(a.reviewUrl.replace(a.page.id, e(Se)), $, ie, "The review service is unavailable. Please retry."), get busy() {
            return e(Ve);
          }, set busy($) {
            r(Ve, $, !0);
          } }), ($) => r(He, $), () => e(He));
        }
      }), u(n, c);
    }, is = (n) => {
      var c = _l();
      u(n, c);
    };
    w(Ur, (n) => {
      e(va) ? n(ss) : e(it) === e(Se) && n(is, 1);
    });
  }
  var Ya = s(Ur, 2);
  let Lr;
  var Or = k(Ya);
  {
    const n = (ie) => {
      var Re = wl(), je = Ye(Re), Je = s(k(je), 1, !0), ut = s(je, 2), et = B(ut), Ze = s(ut, 2);
      We(Ze, (rt) => st = rt, () => st), x(() => {
        I(Je, e(z) === "published" ? e($e) || e(Z) ? "Published · draft changes" : "Published " + l : "Private draft"), E(ut, "for", X), I(et, `${b} title`), E(Ze, "id", X), E(Ze, "placeholder", "Untitled " + l), Ze.disabled = e(Te);
      }), R("keydown", Ze, (rt) => {
        var Be;
        rt.key === "Enter" && (rt.preventDefault(), (Be = e(pe)) == null || Be.commands.focus());
      }), R("input", Ze, (rt) => {
        r(re, rt.currentTarget.value.replace(/[\r\n]+/g, " "), !0), rt.currentTarget.value = e(re), $t && r(D, dn(e(re)), !0), ct();
      }), ln(Ze, "clientWidth", (rt) => r(Lt, rt)), Sa(Ze, () => e(re), (rt) => r(re, rt)), u(ie, Re);
    }, c = (ie) => {
      var Re = Sl(), je = k(Re), Je = k(je), ut = s(Je, 2), et = s(je, 2);
      {
        var Ze = (Be) => {
          var ft = kl();
          x(() => ft.disabled = e(Te)), R("click", ft, () => jt()), u(Be, ft);
        }, rt = (Be) => {
          var ft = xl();
          R("click", ft, () => ot.showModal()), u(Be, ft);
        };
        w(et, (Be) => {
          e(_) && !e(Me) ? Be(Ze) : Be(rt, -1);
        });
      }
      x((Be) => {
        I(Je, `${e(lt) ?? ""}
                        ${e(lt) === 1 ? "word" : "words"} `), I(ut, ` ${Be ?? ""} min read`);
      }, [() => Math.max(1, Math.ceil(e(lt) / 200))]), u(ie, Re);
    }, S = (ie) => {
      var Re = Ft(), je = Ye(Re);
      {
        var Je = (ut) => {
          var et = Tl();
          x(() => {
            E(et, "aria-label", b + " settings"), E(et, "title", b + " settings"), E(et, "aria-pressed", e(dt)), et.disabled = e(Te);
          }), R("click", et, () => e(dt) ? Ba() : jt()), u(ut, et);
        };
        w(je, (ut) => {
          e(Me) || ut(Je);
        });
      }
      u(ie, Re);
    };
    let ee = K(() => !e(Te)), te = K(() => b + " content"), Ce = K(() => a.patternsUrl ? (ie) => {
      r(O, { ...ie, mode: "insert" });
    } : null), $ = K(() => a.patternsUrl ? (ie) => {
      r(O, { ...ie, mode: "save" });
    } : null);
    Js(Or, { get customBlocks() {
      return N;
    }, get resolveGallery() {
      return C;
    }, get initialDocument() {
      return a.page.document;
    }, get editable() {
      return e(ee);
    }, get ariaLabel() {
      return e(te);
    }, get isImageSource() {
      return sr;
    }, get isFileSource() {
      return Hs;
    }, get onRequestPatterns() {
      return e(Ce);
    }, get onSavePattern() {
      return e($);
    }, onReady: Bn, onChange: Nn, onRequestImage: (ie) => {
      r(g, { ...ie, kind: "image" });
    }, onRequestMedia: (ie) => {
      r(g, ie);
    }, header: n, footer: c, toolbarActions: S, $$slots: { header: !0, footer: !0, toolbarActions: !0 } });
  }
  var os = s(Or, 2);
  {
    var ls = (n) => {
      {
        let c = K(() => b + " settings");
        wi(n, { get label() {
          return e(c);
        }, get outline() {
          return e(At);
        }, get compact() {
          return e(_);
        }, onjump: Un, onclose: Ba, get showOutline() {
          return e(De);
        }, set showOutline(S) {
          r(De, S, !0);
        }, children: (S, ee) => {
          var te = Dl(), Ce = Ye(te), $ = k(Ce), ie = s(k($), 1, !0), Re = s($, 2);
          {
            var je = (we) => {
              var Xe = Cl();
              u(we, Xe);
            };
            w(Re, (we) => {
              e($e) && we(je);
            });
          }
          var Je = s(Re, 2), ut = B(Je), et = s(Je), Ze = k(et), rt = B(Ze, !0), Be = s(Ze), ft = s(et, 2), Za = B(ft, !0), Kr = s(Ce, 2);
          {
            var ws = (we) => {
              var Xe = Ft(), Ne = Ye(Xe);
              nn(Ne, () => e(Se), (Rt) => {
                {
                  let Wt = K(() => a.publishingTimezone || "UTC"), Yt = K(() => !!e(ve) || e(be) || e(y) > 0);
                  gi(Rt, { load: () => Ra(a.publicationUrl.replace(a.page.id, e(Se)), "GET"), submit: (na) => Ra(a.publicationUrl.replace(a.page.id, e(Se)), "POST", na), prepare: dr, get timezone() {
                    return e(Wt);
                  }, get version() {
                    return e(fe);
                  }, get changed() {
                    return e(Z);
                  }, get disabled() {
                    return e(Te);
                  }, get draftBlocked() {
                    return e(Yt);
                  }, get refresh() {
                    return e(qe);
                  }, get focusRequest() {
                    return e(q);
                  }, onfocused: () => r(q, null), onbusy: En, onstate: (na) => ja(na.schedule) });
                }
              }), u(we, Xe);
            };
            w(Kr, (we) => {
              a.publicationUrl && we(ws);
            });
          }
          var Jr = s(Kr, 2);
          {
            var ks = (we) => {
              var Xe = Al(), Ne = s(k(Xe), 2);
              {
                var Rt = (_t) => {
                  var Ht = Il(), Qa = Ye(Ht), en = s(Qa, 2), ma = s(en, 2);
                  x(() => {
                    E(Qa, "src", e(A).src), E(Qa, "alt", e(A).alt || ""), E(en, "for", i + "-featured-alt"), E(ma, "id", i + "-featured-alt"), Bt(ma, e(A).alt || ""), ma.disabled = e(Te);
                  }), R("input", ma, (Ls) => {
                    r(A, { ...e(A), alt: Ls.currentTarget.value }), ct();
                  }), u(_t, Ht);
                };
                w(Ne, (_t) => {
                  e(A) && _t(Rt);
                });
              }
              var Wt = s(Ne, 2), Yt = k(Wt), na = B(Yt, !0), Ds = s(Yt);
              {
                var Us = (_t) => {
                  var Ht = Pl();
                  x(() => Ht.disabled = e(Te)), R("click", Ht, () => {
                    r(A, null), ct();
                  }), u(_t, Ht);
                };
                w(Ds, (_t) => {
                  e(A) && _t(Us);
                });
              }
              var $r = s(Wt, 4), sa = s($r, 2);
              We(sa, (_t) => r(Tt, _t), () => e(Tt)), x(() => {
                Yt.disabled = e(Te), I(na, e(A) ? "Change featured image" : "Choose featured image"), E($r, "for", ne), E(sa, "id", ne), Bt(sa, e(W)), sa.disabled = e(Te);
              }), R("click", Yt, () => {
                r(H, !0);
              }), R("input", sa, (_t) => {
                r(W, _t.currentTarget.value, !0), ct();
              }), u(we, Xe);
            };
            w(Jr, (we) => {
              d && we(ks);
            });
          }
          var Wr = s(Jr, 2);
          {
            var xs = (we) => {
              {
                let Xe = K(() => e(Te) || e(be));
                to(we, { get value() {
                  return e(Y);
                }, request: (Ne, Rt) => Ra(a.seriesUrl, Ne, Rt), get manageUrl() {
                  return a.manageSeriesUrl;
                }, get disabled() {
                  return e(Xe);
                }, onchange: (Ne) => {
                  r(Y, Ne), ct();
                }, onbusy: (Ne) => {
                  r(y, e(y) + (Ne ? 1 : -1));
                }, get options() {
                  return e(L);
                }, set options(Ne) {
                  r(L, Ne);
                } });
              }
            };
            w(Wr, (we) => {
              d && a.seriesUrl && we(xs);
            });
          }
          var Yr = s(Wr, 2);
          {
            let we = K(() => (U == null ? void 0 : U.search) || null), Xe = K(() => U ? Cn : null);
            So(Yr, { get seo() {
              return e(J);
            }, get taxonomyIds() {
              return e(oe);
            }, get terms() {
              return e(p);
            }, get onTagSearch() {
              return e(we);
            }, get onTagCreate() {
              return e(Xe);
            }, onterms: (Ne) => {
              r(p, [...e(p).filter((Rt) => !Ne.some((Wt) => Wt.id === Rt.id)), ...Ne]);
            }, get isPost() {
              return d;
            }, get title() {
              return e(re);
            }, get excerpt() {
              return e(W);
            }, get locked() {
              return e(Te);
            }, onchange: (Ne) => {
              Ne.seo && r(J, Ne.seo), Ne.taxonomyIds && r(oe, Ne.taxonomyIds), ct();
            }, onimage: () => {
              r(se, !0);
            } });
          }
          var Hr = s(Yr, 2), Gr = s(k(Hr), 2), pa = k(Gr), Ss = s(pa), Ts = B(Ss), Zr = s(Gr, 2), Xa = k(Zr), Xr = s(Zr, 2);
          {
            var Cs = (we) => {
              var Xe = El(), Ne = k(Xe);
              x(() => Ne.disabled = e(Te)), Ns(Ne, () => e(ge), (Rt) => r(ge, Rt)), u(we, Xe);
            };
            w(Xr, (we) => {
              d && a.supportsMinorCorrections && e(z) === "published" && we(Cs);
            });
          }
          var Is = s(Xr, 2), Ps = B(Is), Qr = s(Hr, 2);
          {
            var As = (we) => {
              Jo(we, { get value() {
                return e(V);
              }, get options() {
                return a.sidebarOptions;
              }, get locked() {
                return e(Te);
              }, onchange: (Xe) => {
                r(V, Xe), ct();
              } });
            };
            w(Qr, (we) => {
              !d && a.sidebarOptions && we(As);
            });
          }
          var Es = s(Qr, 2);
          {
            var Rs = (we) => {
              var Xe = Rl(), Ne = B(Xe);
              x(() => {
                Xe.disabled = e(Te) || e(ve) || e(be) || e(y) > 0, I(Ne, `Unpublish ${l}`);
              }), R("click", Xe, () => za("unpublish")), u(we, Xe);
            };
            w(Es, (we) => {
              e(z) === "published" && we(Rs);
            });
          }
          x(() => {
            Ct($, 1, `badge badge-${e(z) ?? ""}`, "svelte-19qm393"), I(ie, e(da) || (e(z) === "published" ? "Published" : "Draft")), E(Je, "for", F), I(ut, `${b} URL`), I(rt, a.publicBase || "/"), E(Be, "id", F), E(Be, "placeholder", "your-" + l + "-title"), Be.disabled = e(Te), I(Za, a.page.routeKey === "blog.index" ? "Posts, categories and tags follow this URL. Publishing a new one keeps old links working." : "Publishing a new URL keeps old links working."), la(pa, e(ce)), pa.disabled = e(Te), I(Ts, `Show ${l} title`), la(Xa, e(de)), Xa.disabled = e(Te), I(Ps, `Keep a title to find this ${l} in the admin, menus and browser tabs. You can hide it on
                        the website and add your own heading in the content.`);
          }), R("input", Be, () => {
            $t = !1, ct();
          }), Sa(Be, () => e(D), (we) => r(D, we)), R("change", pa, (we) => {
            r(ce, we.currentTarget.checked, !0), ct();
          }), R("change", Xa, (we) => {
            r(de, we.currentTarget.checked, !0), ct();
          }), u(S, te);
        }, $$slots: { default: !0 } });
      }
    };
    w(os, (n) => {
      e(dt) && n(ls);
    });
  }
  var Ha = s(Ya, 2), cs = s(k(Ha), 10);
  We(Ha, (n) => ot = n, () => ot);
  var jr = s(Ha, 2);
  {
    var us = (n) => {
      {
        let c = K(() => ({ ...a, page: { ...a.page, id: e(Se), version: e(fe) } }));
        tr(n, { get media() {
          return T;
        }, get config() {
          return e(c);
        }, get initialImage() {
          return e(J).socialImage;
        }, onSelectImage: (S) => {
          r(J, { ...e(J), socialImage: S }), ct();
        }, onclose: () => {
          r(se, !1);
        } });
      }
    };
    w(jr, (n) => {
      e(se) && n(us);
    });
  }
  var zr = s(jr, 2);
  {
    var ds = (n) => {
      {
        let c = K(() => ({ ...a, page: { ...a.page, id: e(Se), version: e(fe) } }));
        tr(n, { get media() {
          return T;
        }, get config() {
          return e(c);
        }, get initialImage() {
          return e(A);
        }, onSelectImage: (S) => {
          r(A, S), ct();
        }, onclose: () => {
          r(H, !1);
        } });
      }
    };
    w(zr, (n) => {
      e(H) && n(ds);
    });
  }
  var Br = s(zr, 2);
  {
    var vs = (n) => {
      Ws(n, { get config() {
        return a;
      }, get editor() {
        return e(pe);
      }, get request() {
        return e(O);
      }, onclose: () => {
        r(O, null);
      } });
    };
    w(Br, (n) => {
      e(O) && e(pe) && n(vs);
    });
  }
  var Nr = s(Br, 2);
  {
    var fs = (n) => {
      {
        let c = K(() => ({ ...a, page: { ...a.page, id: e(Se), version: e(fe) } })), S = K(() => e(g).position ?? null);
        Ys(n, { get editor() {
          return e(pe);
        }, get media() {
          return T;
        }, get config() {
          return e(c);
        }, get index() {
          return e(g).index;
        }, get position() {
          return e(S);
        }, get range() {
          return e(g).range;
        }, onclose: () => {
          r(g, null);
        } });
      }
    }, gs = (n) => {
      {
        let c = K(() => ({ ...a, page: { ...a.page, id: e(Se), version: e(fe) } })), S = K(() => e(g).position ?? null), ee = K(() => e(g).kind || "image"), te = K(() => e(g).sourceUrl || e(g).source || "");
        tr(n, { get editor() {
          return e(pe);
        }, get media() {
          return T;
        }, get config() {
          return e(c);
        }, get index() {
          return e(g).index;
        }, get position() {
          return e(S);
        }, get range() {
          return e(g).range;
        }, get kind() {
          return e(ee);
        }, get initialSource() {
          return e(te);
        }, onclose: () => {
          r(g, null);
        } });
      }
    };
    w(Nr, (n) => {
      e(g) && e(pe) && e(g).kind === "gallery" ? n(fs) : e(g) && e(pe) && n(gs, 1);
    });
  }
  var ra = s(Nr, 2), Mr = k(ra), qr = k(Mr), bs = k(qr), hs = B(bs), Fr = s(qr), Ga = k(Fr), Vr = s(Ga), ps = s(Fr), ms = s(Mr, 2);
  {
    var ys = (n) => {
      var c = jl(), S = k(c);
      {
        var ee = ($) => {
          var ie = Ul();
          u($, ie);
        }, te = ($) => {
          var ie = Ll(), Re = k(ie), je = B(Re, !0), Je = s(Re);
          x(() => I(je, e(_e))), R("click", Je, gr), u($, ie);
        }, Ce = ($) => {
          var ie = Ol();
          let Re;
          x(() => {
            E(ie, "title", "Private " + l + " preview"), E(ie, "srcdoc", e(Ee)), Re = Ct(ie, 1, "", null, Re, { mobile: e(Ke) === "mobile" });
          }), u($, ie);
        };
        w(S, ($) => {
          e(at) ? $(ee) : e(_e) ? $(te, 1) : $(Ce, -1);
        });
      }
      u(n, c);
    };
    w(ms, (n) => {
      e(he) && n(ys);
    });
  }
  We(ra, (n) => mt = n, () => mt);
  var _s = s(ra, 2);
  {
    let n = K(() => a.publishingTimezone || "UTC");
    Wi(_s, { get idPrefix() {
      return i;
    }, get contentLabel() {
      return l;
    }, get proposal() {
      return e(Fe);
    }, get timezone() {
      return e(n);
    }, get locked() {
      return e(Te);
    }, onconfirm: An, get dialog() {
      return e(h);
    }, set dialog(c) {
      r(h, c, !0);
    } });
  }
  We(aa, (n) => M = n, () => M), x(() => {
    mr = Ct(aa, 1, "block-editor-shell", null, mr, { "focus-mode": e(Me) }), yr = Bs(aa, "", yr, { "--editor-actions-height": e(Pt) + "px" }), kr = Ct(Va, 1, "editor-save-status", null, kr, { "needs-attention": e(Z) || e(be) }), I(Fn, e(Ue)), Ka.disabled = !e(Z) || e(Le) || e(Te) || e(be), Ja.disabled = e(Te) || !e(pe), Wa.disabled = e(Te) || !e(pe), Lr = Ct(Ya, 1, "writing-layout", null, Lr, { "settings-hidden": !e(dt) || e(_) }), E(ra, "aria-label", b + " preview"), I(hs, `${b} preview`), E(Ga, "aria-pressed", e(Ke) === "desktop"), E(Vr, "aria-pressed", e(Ke) === "mobile");
  }), R("click", Ka, () => Et().catch(() => {
  })), R("click", Ja, () => gr()), R("focusout", ha, (n) => {
    n.currentTarget.contains(n.relatedTarget) || (n.currentTarget.open = !1);
  }), R("click", Wa, () => jt()), R("click", Cr, () => {
    bt.open = !1, ht.focus({ preventScroll: !0 }), ot.showModal();
  }), ln(Fa, "offsetHeight", (n) => r(Pt, n)), R("click", cs, () => ot.close()), Xt("close", ra, () => {
    mt.open || fr();
  }), R("click", Ga, () => {
    r(Ke, "desktop");
  }), R("click", Vr, () => {
    r(Ke, "mobile");
  }), R("click", ps, fr), u(o, aa), St();
}
kt(["click", "focusout", "keydown", "input", "change"]);
export {
  Yl as default
};
