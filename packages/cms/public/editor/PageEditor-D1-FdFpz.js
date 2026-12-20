var zs = Object.defineProperty;
var sn = (o) => {
  throw TypeError(o);
};
var Bs = (o, t, i) => t in o ? zs(o, t, { enumerable: !0, configurable: !0, writable: !0, value: i }) : o[t] = i;
var on = (o, t, i) => Bs(o, typeof t != "symbol" ? t + "" : t, i), Qa = (o, t, i) => t.has(o) || sn("Cannot " + i);
var Dt = (o, t, i) => (Qa(o, t, "read from private field"), i ? i.call(o) : t.get(o)), ia = (o, t, i) => t.has(o) ? sn("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(o) : t.set(o, i), $a = (o, t, i, a) => (Qa(o, t, "write to private field"), a ? a.call(o, i) : t.set(o, i), i), ln = (o, t, i) => (Qa(o, t, "access private method"), i);
import { p as $t, i as k, a as Aa, s as A, b as Ms, c as u, d as Ct, e as zt, f as v, g as Ft, t as oa, h as rr, j as la, k as qs } from "./disclose-version-MkTQMcCq.js";
import { b as Ye, a as Ia, o as nr, c as Fs } from "./index-client-B6FBkcaS.js";
import { e as mn, u as Xt, r as Vs, t as Ks, d as kt, p as xt, a as ca, g as e, s, c as S, b as r, f as x, h as C, i as R, j as St, k as y, l as W, m as He, o as j, n as Qt, q as pt, v as wt, w as Js, $ as Ws, x as ka } from "./main-CU3_KTij.js";
import { E as Ys, k as cn, M as er } from "./MediaLibrary-Dz9bXtih.js";
import { p as ke } from "./props-Dhu4MgII.js";
import { s as Hs, R as Gs, a as un, P as Zs, G as Xs } from "./GalleryDialog-B5CGL6Nn.js";
import { e as It, i as Vt } from "./each-BKEXfnP3.js";
import { i as sr, a as Qs } from "./image-policy-dzrPpgfP.js";
function dn(o, t, i) {
  mn(() => {
    var a = Xt(() => t(o, i == null ? void 0 : i()) || {});
    if (a != null && a.destroy)
      return () => a.destroy();
  });
}
var Nt, Zt, ua, Pa, yn;
const Ea = class Ea {
  constructor(t) {
    ia(this, Pa);
    ia(this, Nt, /* @__PURE__ */ new WeakMap());
    ia(this, Zt);
    ia(this, ua);
    $a(this, ua, t);
  }
  observe(t, i) {
    var a = Dt(this, Nt).get(t) || /* @__PURE__ */ new Set();
    return a.add(i), Dt(this, Nt).set(t, a), ln(this, Pa, yn).call(this).observe(t, Dt(this, ua)), () => {
      var d = Dt(this, Nt).get(t);
      d.delete(i), d.size === 0 && (Dt(this, Nt).delete(t), Dt(this, Zt).unobserve(t));
    };
  }
};
Nt = new WeakMap(), Zt = new WeakMap(), ua = new WeakMap(), Pa = new WeakSet(), yn = function() {
  return Dt(this, Zt) ?? $a(this, Zt, new ResizeObserver((t) => {
    for (var i of t) {
      Ea.entries.set(i.target, i);
      for (var a of Dt(this, Nt).get(i.target) || [])
        a(i);
    }
  }));
}, on(Ea, "entries", /* @__PURE__ */ new WeakMap());
let ar = Ea;
var $s = new ar({ box: "border-box" });
function vn(o, t, i) {
  var a = $s.observe(o, () => i(o[t]));
  mn(() => (Xt(() => i(o[t])), a));
}
function _n(o, t, i, a, d) {
  var l = () => {
    a(i[o]);
  };
  i.addEventListener(t, l), d ? Vs(() => {
    i[o] = d();
  }) : l(), (i === document.body || i === window || i === document) && Ks(() => {
    i.removeEventListener(t, l);
  });
}
var ei = v('<small class="svelte-15nd7o5"> </small>'), ti = v('<small class="svelte-15nd7o5">Preview link active</small>'), ai = v('<p class="form-alert" role="alert"> </p> <button type="button" class="text-link">Refresh publication status</button>', 1), ri = v('<p class="settings-note" role="status">Loading publication status…</p>'), ni = v('<p class="form-alert" role="alert"> </p>'), fn = v('<p class="settings-note" role="status"> </p>'), si = v('<strong class="svelte-15nd7o5"> </strong>'), ii = v('<p class="danger-text"> </p>'), oi = v('<p class="settings-note">A restore paused this schedule. Choose a future date and time to schedule your current draft.</p>'), li = v('<p class="settings-note">This publication needs a new schedule. Check your draft and choose a future date and time.</p>'), ci = v('<p class="settings-note">This is due and goes live in a moment.</p>'), ui = v('<p class="settings-note">Your latest saved draft goes live at this time, including changes you save before then.</p>'), di = v('<p class="settings-note">Save your draft to include your latest changes.</p>'), vi = v('<div class="publication-summary svelte-15nd7o5"><span> </span> <!> <p class="svelte-15nd7o5"><time> </time> </p></div> <!> <!> <!>', 1), fi = v(`<p class="settings-note">Choose when this goes live. Your latest saved draft is published at that time, so you can keep editing
                until then.</p>`), gi = v('<button type="button" class="text-link">Cancel schedule</button>'), bi = v('<button type="button" class="text-link">Revoke link</button>'), hi = v('<label class="svelte-15nd7o5">Preview link</label><input type="url" readonly="" class="svelte-15nd7o5"/> <p class="microcopy"> </p> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small">Copy link</button> <a class="text-link" target="_blank" rel="noopener noreferrer">Open shared preview ↗</a></div> <!>', 1), pi = v('<section id="publication" class="settings-section publication-panel svelte-15nd7o5" aria-label="Publication" tabindex="-1"><details class="svelte-15nd7o5"><summary class="svelte-15nd7o5"><span>Publication</span><!></summary> <!> <!> <!> <!> <label class="svelte-15nd7o5">Publish date and time</label> <input type="datetime-local" class="svelte-15nd7o5"/> <p class="microcopy"> </p> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small"> </button> <!></div> <div class="publication-sharing svelte-15nd7o5"><h3 class="svelte-15nd7o5">Share a draft preview</h3> <p class="microcopy">A read-only snapshot. Updating the link replaces it and revokes the previous link. Forms are disabled.</p> <label class="svelte-15nd7o5">Link expires after</label> <select class="svelte-15nd7o5"><option>1 day</option><option>7 days</option><option>30 days</option></select> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small"> </button><!></div> <!></div></details></section>');
function mi(o, t) {
  const i = $t();
  xt(t, !0);
  let a = ke(t, "timezone", 3, "UTC"), d = ke(t, "version", 3, 0), l = ke(t, "changed", 3, !1), b = ke(t, "disabled", 3, !1), T = ke(t, "draftBlocked", 3, !1), I = ke(t, "refresh", 3, 0), D = ke(t, "focusRequest", 3, null), p = ke(t, "onbusy", 3, () => {
  }), U = ke(t, "onstate", 3, () => {
  }), w = ke(t, "onfocused", 3, () => {
  }), B = y({ schedule: null, preview: null }), q = y(""), te = y(7), H = y(!1), ie = y(!1), G = y(""), P = y(""), Y = y(""), N = y(""), re = y(null), ce = y(null), J = y(null), F = y(null), V = 0, M = W(() => e(B).schedule), se = W(() => {
    var g;
    return ((g = e(M)) == null ? void 0 : g.status) === "scheduled" && Date.parse(e(M).at) <= Date.now();
  }), be = W(() => {
    var g;
    return e(se) ? "Due" : { scheduled: "Scheduled", paused: "Paused", failed: "Failed", processing: "Publishing" }[(g = e(M)) == null ? void 0 : g.status] ?? "Needs attention";
  }), he = W(() => {
    var g, L;
    return e(se) || ((g = e(M)) == null ? void 0 : g.status) === "paused" || ((L = e(M)) == null ? void 0 : L.status) === "failed";
  });
  function X(g) {
    if (!g) return "";
    const L = new Intl.DateTimeFormat("en-CA", { timeZone: a(), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(g)), me = Object.fromEntries(L.map((Ue) => [Ue.type, Ue.value]));
    return me.year + "-" + me.month + "-" + me.day + "T" + me.hour + ":" + me.minute;
  }
  function z(g) {
    return new Intl.DateTimeFormat(void 0, { timeZone: a(), dateStyle: "medium", timeStyle: "short" }).format(new Date(g));
  }
  function $(g) {
    var me, Ue, Te, Fe, Ne;
    const L = g.schedule;
    ((L == null ? void 0 : L.revision) !== ((me = e(M)) == null ? void 0 : me.revision) || (L == null ? void 0 : L.at) !== ((Ue = e(M)) == null ? void 0 : Ue.at) || (L == null ? void 0 : L.status) !== ((Te = e(M)) == null ? void 0 : Te.status)) && r(q, Date.parse(L == null ? void 0 : L.at) > Date.now() ? X(L.at) : "", !0), ((Fe = g.preview) == null ? void 0 : Fe.url) !== ((Ne = e(B).preview) == null ? void 0 : Ne.url) && r(N, ""), r(B, g), U()(g);
  }
  async function xe() {
    const g = ++V;
    r(G, "");
    try {
      const L = await t.load();
      if (g !== V) return;
      $(L), r(ie, !0);
    } catch (L) {
      g === V && r(G, L.message, !0);
    }
  }
  ca(() => (I(), Xt(xe), () => {
    ++V;
  })), ca(() => {
    var me;
    if (!D() || !e(ie)) return;
    const g = D().field === "share" ? e(F) : e(J), L = g && !g.disabled ? g : e(ce);
    L == null || L.focus({ preventScroll: !0 }), (me = L == null ? void 0 : L.scrollIntoView) == null || me.call(L, { block: "nearest" }), Xt(w());
  });
  async function Ve() {
    var L, me, Ue, Te, Fe;
    const g = (L = e(B).preview) == null ? void 0 : L.url;
    if (g)
      try {
        await navigator.clipboard.writeText(g), ((me = e(B).preview) == null ? void 0 : me.url) === g && r(N, "Preview link copied.");
      } catch {
        if (((Ue = e(B).preview) == null ? void 0 : Ue.url) !== g) return;
        r(N, "Copy the selected link."), (Te = e(re)) == null || Te.focus(), (Fe = e(re)) == null || Fe.select();
      }
  }
  async function Pe(g) {
    var Te, Fe;
    const L = g === "schedule" || g === "share";
    if (!e(ie) || e(H) || b() || L && T()) return;
    const me = ((Te = e(M)) == null ? void 0 : Te.revision) ?? null, Ue = ((Fe = e(B).preview) == null ? void 0 : Fe.id) ?? null;
    r(H, !0), r(Y, ""), r(P, ""), p()(!0);
    try {
      const Ne = L ? { action: g, version: await t.prepare(), at: e(q), days: Number(e(te)) } : { action: g, version: d() };
      g === "schedule" || g === "cancel" ? Ne.scheduleRevision = me : Ne.previewId = Ue, g === "schedule" && (Ne.timezone = a());
      const oe = await t.submit(Ne);
      ++V, $(oe), r(P, { schedule: "Scheduled. Your latest saved draft goes live at that time.", cancel: "Schedule cancelled. Your draft is kept.", share: "Preview link is ready. Anyone with this link can read this saved version.", revoke: "The preview link has been revoked." }[g], !0);
    } catch (Ne) {
      Ne.scheduleConflict && (++V, $({ ...e(B), schedule: Ne.schedule })), r(Y, Ne.message, !0);
    } finally {
      r(H, !1), p()(!1);
    }
  }
  var Ke = pi(), h = S(Ke), E = S(h), f = s(S(E));
  {
    var K = (g) => {
      var L = ei(), me = j(L, !0);
      x(() => C(me, e(be))), u(g, L);
    }, ue = (g) => {
      var L = ti();
      u(g, L);
    };
    k(f, (g) => {
      e(M) ? g(K) : e(B).preview && g(ue, 1);
    });
  }
  var Ge = s(E, 2);
  {
    var Je = (g) => {
      var L = ai(), me = He(L), Ue = j(me, !0), Te = s(me, 2);
      x(() => {
        C(Ue, e(G)), Te.disabled = b() || e(H);
      }), R("click", Te, xe), u(g, L);
    }, ot = (g) => {
      var L = ri();
      u(g, L);
    };
    k(Ge, (g) => {
      e(G) ? g(Je) : e(ie) || g(ot, 1);
    });
  }
  var st = s(Ge, 2);
  {
    var et = (g) => {
      var L = ni(), me = j(L, !0);
      x(() => C(me, e(Y))), u(g, L);
    };
    k(st, (g) => {
      e(Y) && g(et);
    });
  }
  var de = s(st, 2);
  {
    var ye = (g) => {
      var L = fn(), me = j(L, !0);
      x(() => C(me, e(P))), u(g, L);
    };
    k(de, (g) => {
      e(P) && g(ye);
    });
  }
  var Q = s(de, 2);
  {
    var Oe = (g) => {
      var L = vi(), me = He(L), Ue = S(me);
      let Te;
      var Fe = j(Ue, !0), Ne = s(Ue, 2);
      {
        var oe = (Se) => {
          var at = si(), Jt = j(at, !0);
          x(() => C(Jt, e(M).title)), u(Se, at);
        };
        k(Ne, (Se) => {
          e(M).title && Se(oe);
        });
      }
      var it = s(Ne, 2), Tt = S(it), mt = j(Tt, !0), ze = s(Tt), ge = s(me, 2);
      {
        var Kt = (Se) => {
          var at = ii(), Jt = j(at, !0);
          x(() => C(Jt, e(M).error)), u(Se, at);
        };
        k(ge, (Se) => {
          e(M).error && Se(Kt);
        });
      }
      var Bt = s(ge, 2);
      {
        var ea = (Se) => {
          var at = oi();
          u(Se, at);
        }, _e = (Se) => {
          var at = li();
          u(Se, at);
        }, yt = (Se) => {
          var at = ci();
          u(Se, at);
        }, da = (Se) => {
          var at = ui();
          u(Se, at);
        };
        k(Bt, (Se) => {
          e(M).status === "paused" ? Se(ea) : e(M).status === "failed" ? Se(_e, 1) : e(se) ? Se(yt, 2) : Se(da, -1);
        });
      }
      var va = s(Bt, 2);
      {
        var fa = (Se) => {
          var at = di();
          u(Se, at);
        };
        k(va, (Se) => {
          !e(he) && l() && Se(fa);
        });
      }
      x((Se) => {
        Te = Ct(Ue, 1, "badge", null, Te, { "badge-draft": e(M).status === "paused" || e(M).status === "failed" }), C(Fe, e(be)), A(Tt, "datetime", e(M).at), C(mt, Se), C(ze, ` · ${a() ?? ""}`);
      }, [() => z(e(M).at)]), u(g, L);
    }, Ze = (g) => {
      var L = fi();
      u(g, L);
    };
    k(Q, (g) => {
      e(M) ? g(Oe) : e(ie) && g(Ze, 1);
    });
  }
  var pe = s(Q, 2), Ee = s(pe, 2);
  Ye(Ee, (g) => r(J, g), () => e(J));
  var O = s(Ee, 2), ve = j(O), fe = s(O, 2), Le = S(fe), $e = j(Le, !0), qe = s(Le, 2);
  {
    var bt = (g) => {
      var L = gi();
      x(() => L.disabled = b() || e(H)), R("click", L, () => Pe("cancel")), u(g, L);
    };
    k(qe, (g) => {
      e(M) && g(bt);
    });
  }
  var ht = s(fe, 2), Ut = s(S(ht), 4), lt = s(Ut, 2), Pt = S(lt);
  Pt.value = Pt.__value = 1;
  var Ot = s(Pt);
  Ot.value = Ot.__value = 7;
  var _ = s(Ot);
  _.value = _.__value = 30, Ye(lt, (g) => r(F, g), () => e(F)), Aa(lt);
  var ne = s(lt, 2), De = S(ne), Ae = j(De, !0), dt = s(De);
  {
    var vt = (g) => {
      var L = bi();
      x(() => L.disabled = b() || e(H)), R("click", L, () => Pe("revoke")), u(g, L);
    };
    k(dt, (g) => {
      e(B).preview && g(vt);
    });
  }
  var Et = s(ne, 2);
  {
    var ct = (g) => {
      var L = hi(), me = He(L), Ue = s(me);
      Ye(Ue, (ze) => r(re, ze), () => e(re));
      var Te = s(Ue, 2), Fe = j(Te), Ne = s(Te, 2), oe = S(Ne), it = s(oe, 2), Tt = s(Ne, 2);
      {
        var mt = (ze) => {
          var ge = fn(), Kt = j(ge, !0);
          x(() => C(Kt, e(N))), u(ze, ge);
        };
        k(Tt, (ze) => {
          e(N) && ze(mt);
        });
      }
      x((ze) => {
        A(me, "for", i + "-link"), A(Ue, "id", i + "-link"), zt(Ue, e(B).preview.url), C(Fe, `Expires ${ze ?? ""}.`), oe.disabled = b() || e(H), A(it, "href", e(B).preview.url);
      }, [() => z(e(B).preview.expiresAt)]), R("click", Ue, (ze) => ze.currentTarget.select()), R("click", oe, Ve), u(g, L);
    };
    k(Et, (g) => {
      e(B).preview && g(ct);
    });
  }
  Ye(Ke, (g) => r(ce, g), () => e(ce)), x(() => {
    A(pe, "for", i + "-at"), A(Ee, "id", i + "-at"), Ee.disabled = !e(ie) || b() || e(H) || T(), C(ve, `Times use ${a() ?? ""}.`), Le.disabled = !e(ie) || b() || e(H) || T() || !e(q), C($e, e(he) ? "Schedule again" : e(M) ? "Change time" : "Schedule"), A(Ut, "for", i + "-days"), A(lt, "id", i + "-days"), lt.disabled = !e(ie) || b() || e(H) || T(), De.disabled = !e(ie) || b() || e(H) || T(), C(Ae, e(B).preview ? "Update preview link" : "Create preview link");
  }), Ia(Ee, () => e(q), (g) => r(q, g)), R("click", Le, () => Pe("schedule")), Ms(lt, () => e(te), (g) => r(te, g)), R("click", De, () => Pe("share")), u(o, Ke), St();
}
kt(["click"]);
var yi = v('<button type="button" class="button button-secondary button-small">Close settings</button>'), _i = v('<button type="button"> </button>'), wi = v('<p class="microcopy">Add headings to navigate your document.</p>'), ki = v('<div class="writing-settings-heading"><div role="group" aria-label="Document panel"><button type="button">Settings</button> <button type="button"> </button></div> <!></div> <div class="writing-settings-body"><!></div> <nav class="writing-settings-body" aria-label="Document outline"></nav>', 1), xi = v('<dialog class="writing-settings"><!></dialog>'), Si = v('<aside class="writing-settings" tabindex="-1"><!></aside>');
function Ti(o, t) {
  xt(t, !0);
  const i = (p) => {
    var U = ki(), w = He(U), B = S(w), q = S(B), te = s(q, 2), H = j(te), ie = s(B, 2);
    {
      var G = (re) => {
        var ce = yi();
        R("click", ce, function(...J) {
          var F;
          (F = t.onclose) == null || F.apply(this, J);
        }), u(re, ce);
      };
      k(ie, (re) => {
        t.compact && re(G);
      });
    }
    var P = s(w, 2), Y = S(P);
    Hs(Y, () => t.children);
    var N = s(P, 2);
    It(N, 21, () => t.outline, Vt, (re, ce) => {
      var J = _i();
      let F;
      var V = j(J, !0);
      x(() => {
        F = Ct(J, 1, "outline-item", null, F, { subheading: e(ce).level > 2 }), C(V, e(ce).title);
      }), R("click", J, () => t.onjump(e(ce).pos)), u(re, J);
    }, (re) => {
      var ce = wi();
      u(re, ce);
    }), x(() => {
      A(q, "aria-pressed", !a()), A(te, "aria-pressed", a()), C(H, `Outline${t.outline.length ? " · " + t.outline.length : ""}`), A(P, "hidden", a()), A(N, "hidden", !a());
    }), R("click", q, () => a(!1)), R("click", te, () => a(!0)), u(p, U);
  };
  let a = ke(t, "showOutline", 15, !1);
  function d(p) {
    const U = document.activeElement;
    return p.showModal(), { destroy() {
      p.close(), U != null && U.isConnected && U.focus({ preventScroll: !0 });
    } };
  }
  function l(p) {
    function U() {
      const B = window.innerHeight - p.getBoundingClientRect().top - 12;
      p.style.maxHeight = Math.max(180, Math.floor(B)) + "px";
    }
    const w = new ResizeObserver(U);
    return w.observe(p.closest(".block-editor-shell")), window.addEventListener("scroll", U), window.addEventListener("resize", U), U(), { destroy() {
      w.disconnect(), window.removeEventListener("scroll", U), window.removeEventListener("resize", U);
    } };
  }
  var b = Ft(), T = He(b);
  {
    var I = (p) => {
      var U = xi(), w = S(U);
      i(w), dn(U, (B) => d == null ? void 0 : d(B)), x(() => A(U, "aria-label", t.label)), Qt("cancel", U, function(...B) {
        var q;
        (q = t.onclose) == null || q.apply(this, B);
      }), u(p, U);
    }, D = (p) => {
      var U = Si(), w = S(U);
      i(w), dn(U, (B) => l == null ? void 0 : l(B)), x(() => A(U, "aria-label", t.label)), u(p, U);
    };
    k(T, (p) => {
      t.compact ? p(I) : p(D, -1);
    });
  }
  u(o, b), St();
}
kt(["click"]);
var Ci = v('<small class="svelte-ljisg"> </small>'), Ii = v('<small class="svelte-ljisg">Review unavailable</small>'), Pi = v('<p role="status" class="svelte-ljisg">Reviewing your saved draft…</p>'), Ei = v('<p class="form-alert svelte-ljisg" role="alert"> </p>'), Ai = v('<p class="svelte-ljisg">The draft has changed since this review. Choose <strong>Review draft</strong> for updated feedback.</p>'), Ri = v('<p class="settings-note svelte-ljisg" role="status"> </p>'), Di = v('<button type="button" class="text-link svelte-ljisg">Find passage</button> <!>', 1), Ui = v('<li class="svelte-ljisg"><blockquote class="svelte-ljisg"> </blockquote> <p class="svelte-ljisg"> </p> <p class="svelte-ljisg"><strong>Suggestion</strong> </p> <!></li>'), Oi = v('<ol class="svelte-ljisg"></ol>'), Li = v('<p class="svelte-ljisg"> </p>'), ji = v("<!> <!>", 1), Ni = v('<details class="draft-review svelte-ljisg"><summary class="svelte-ljisg">Editorial review <!> <!></summary> <!> <!> <!></details>');
function zi(o, t) {
  xt(t, !0);
  let i = ke(t, "busy", 15, !1), a = y(null), d = y(""), l = y(!1), b = y(!1), T = y(!1), I = y(null), D = W(() => t.version > 0), p = W(() => e(a) && (e(a).version !== t.version || t.changed || e(T)));
  function U(P, Y = null) {
    const N = P == null ? void 0 : P.review;
    if (N === null && Y === null) return null;
    if (!Number.isSafeInteger(N == null ? void 0 : N.version) || N.version < 1 || Y !== null && N.version !== Y || !Array.isArray(N.findings) || !N.findings.every((re) => re && ["quote", "reason", "suggestion"].every((ce) => typeof re[ce] == "string")))
      throw new Error("The review service returned unreadable feedback. Please retry.");
    return N;
  }
  ca(() => {
    if (!e(D) || e(b)) return;
    let P = !0;
    return t.request("GET").then((Y) => {
      P && !e(b) && r(a, U(Y));
    }).catch((Y) => {
      P && !e(b) && w(Y);
    }), () => {
      P = !1;
    };
  });
  function w(P) {
    if (P.status === 404) {
      t.onunavailable();
      return;
    }
    r(d, P.message, !0), P.draftChanged && r(T, !0);
  }
  async function B(P, Y) {
    r(I, null);
    const N = await t.locate(P.quote, e(a).version);
    N === "missing" ? r(I, { index: Y, text: "This quote could not be matched to a passage in the editor." }, !0) : N === "multiple" && r(I, { index: Y, text: "This quote appears in more than one place in the draft." }, !0);
  }
  async function q() {
    if (!i()) {
      i(!0), r(b, !0), r(d, ""), r(I, null), r(l, !0);
      try {
        const P = await t.prepare();
        r(a, U(await t.request("POST", { version: P }), P)), r(T, !1);
      } catch (P) {
        w(P);
      } finally {
        i(!1);
      }
    }
  }
  var te = { run: q }, H = Ft(), ie = He(H);
  {
    var G = (P) => {
      var Y = Ni(), N = S(Y), re = s(S(N));
      {
        var ce = (z) => {
          var $ = Ci(), xe = j($);
          x(() => C(xe, `Version ${e(a).version ?? ""}${e(p) ? " · Out of date" : ""}`)), u(z, $);
        };
        k(re, (z) => {
          e(a) && z(ce);
        });
      }
      var J = s(re, 2);
      {
        var F = (z) => {
          var $ = Ii();
          u(z, $);
        };
        k(J, (z) => {
          e(d) && z(F);
        });
      }
      var V = s(N, 2);
      {
        var M = (z) => {
          var $ = Pi();
          u(z, $);
        };
        k(V, (z) => {
          i() && z(M);
        });
      }
      var se = s(V, 2);
      {
        var be = (z) => {
          var $ = Ei(), xe = j($, !0);
          x(() => C(xe, e(d))), u(z, $);
        };
        k(se, (z) => {
          e(d) && z(be);
        });
      }
      var he = s(se, 2);
      {
        var X = (z) => {
          var $ = ji(), xe = He($);
          {
            var Ve = (E) => {
              var f = Ai();
              u(E, f);
            };
            k(xe, (E) => {
              e(p) && E(Ve);
            });
          }
          var Pe = s(xe, 2);
          {
            var Ke = (E) => {
              var f = Oi();
              It(f, 21, () => e(a).findings, Vt, (K, ue, Ge) => {
                var Je = Ui(), ot = S(Je), st = j(ot, !0), et = s(ot, 2), de = j(et, !0), ye = s(et, 2), Q = s(S(ye)), Oe = s(ye, 2);
                {
                  var Ze = (pe) => {
                    var Ee = Di(), O = He(Ee), ve = s(O, 2);
                    {
                      var fe = (Le) => {
                        var $e = Ri(), qe = j($e, !0);
                        x(() => C(qe, e(I).text)), u(Le, $e);
                      };
                      k(ve, (Le) => {
                        var $e;
                        (($e = e(I)) == null ? void 0 : $e.index) === Ge && Le(fe);
                      });
                    }
                    R("click", O, () => B(e(ue), Ge)), u(pe, Ee);
                  };
                  k(Oe, (pe) => {
                    !e(p) && !i() && t.locate && pe(Ze);
                  });
                }
                x(() => {
                  C(st, e(ue).quote), C(de, e(ue).reason), C(Q, ` ${e(ue).suggestion ?? ""}`);
                }), u(K, Je);
              }), u(E, f);
            }, h = (E) => {
              var f = Li(), K = j(f);
              x(() => C(K, `No suggestions for version ${e(a).version ?? ""}.`)), u(E, f);
            };
            k(Pe, (E) => {
              e(a).findings.length ? E(Ke) : E(h, -1);
            });
          }
          u(z, $);
        };
        k(he, (z) => {
          e(a) && z(X);
        });
      }
      _n("open", "toggle", Y, (z) => r(l, z), () => e(l)), u(P, Y);
    };
    k(ie, (P) => {
      (e(a) || i() || e(d)) && P(G);
    });
  }
  return u(o, H), St(te);
}
kt(["click"]);
var Bi = v("<option> </option>"), Mi = v("<label>Browser draft</label> <select></select>", 1), qi = v("<p> </p>"), Fi = v('<section class="recovery-banner" aria-label="Local draft recovery"><strong> </strong> <p><!>Restore a browser copy to review it before saving.</p> <!> <!> <div><button class="button button-small" type="button">Restore local draft</button> <button class="button button-secondary button-small" type="button">Download local copy</button> <button class="button button-secondary button-small" type="button">Discard local copy</button> <button class="text-link" type="button">Continue editing</button></div></section>'), Vi = v('<section class="recovery-banner" aria-label="Review recovered draft"><strong>Reviewing your browser copy</strong> <p>Autosave resumes when you save this draft.<!></p> <div><button class="button button-small" type="button">Save recovered draft</button><button class="button button-secondary button-small" type="button"> </button></div></section>'), Ki = v('<button class="button button-secondary button-small" type="button">Review browser drafts</button>');
function Ji(o, t) {
  xt(t, !0);
  function i(I) {
    const D = Date.parse(I.time), p = I.draft.title.trim() || "Untitled " + t.contentLabel;
    return Number.isFinite(D) ? p + " · " + new Date(D).toLocaleString() : p;
  }
  var a = Ft(), d = He(a);
  {
    var l = (I) => {
      var D = Fi(), p = S(D), U = j(p, !0), w = s(p, 2), B = S(w);
      {
        var q = (J) => {
          var F = oa();
          x(() => C(F, `The editor shows the saved ${t.contentLabel ?? ""}.`)), u(J, F);
        };
        k(B, (J) => {
          t.savedVersion && J(q);
        });
      }
      var te = s(w, 2);
      {
        var H = (J) => {
          var F = Mi(), V = He(F), M = s(V, 2);
          It(M, 21, () => t.recoveryCopies, (be) => be.key, (be, he) => {
            var X = Bi(), z = j(X, !0), $ = {};
            x((xe) => {
              C(z, xe), $ !== ($ = e(he)) && (X.value = (X.__value = $) ?? "");
            }, [() => i(e(he))]), u(be, X);
          });
          var se;
          Aa(M), x(() => {
            A(V, "for", t.idPrefix + "-recovery-copy"), A(M, "id", t.idPrefix + "-recovery-copy"), M.disabled = t.restoring, se !== (se = t.recovery) && (M.value = (M.__value = se) ?? "", rr(M, se));
          }), R("change", M, (be) => t.onselect(t.recoveryCopies[be.currentTarget.selectedIndex])), u(J, F);
        };
        k(te, (J) => {
          t.recoveryCopies.length > 1 && J(H);
        });
      }
      var ie = s(te, 2);
      {
        var G = (J) => {
          var F = qi(), V = j(F);
          x(() => C(V, `The saved ${t.contentLabel ?? ""} has a different version.`)), u(J, F);
        };
        k(ie, (J) => {
          t.recovery.version !== t.savedVersion && J(G);
        });
      }
      var P = s(ie, 2), Y = S(P), N = s(Y, 2), re = s(N, 2), ce = s(re, 2);
      x(() => {
        C(U, t.recoveryCopies.length > 1 ? "There are unsaved drafts on this browser." : "There is an unsaved draft on this browser."), Y.disabled = t.restoring, N.disabled = t.restoring, re.disabled = t.restoring, ce.disabled = t.restoring;
      }), R("click", Y, function(...J) {
        var F;
        (F = t.onrestore) == null || F.apply(this, J);
      }), R("click", N, function(...J) {
        var F;
        (F = t.ondownload) == null || F.apply(this, J);
      }), R("click", re, function(...J) {
        var F;
        (F = t.ondiscard) == null || F.apply(this, J);
      }), R("click", ce, function(...J) {
        var F;
        (F = t.oncontinue) == null || F.apply(this, J);
      }), u(I, D);
    }, b = (I) => {
      var D = Vi(), p = s(S(D), 2), U = s(S(p));
      {
        var w = (ie) => {
          var G = oa();
          x(() => C(G, `Saving replaces server version ${t.savedVersion ?? ""} with the contents shown here.`)), u(ie, G);
        };
        k(U, (ie) => {
          t.savedVersion && t.recoveryReview.version !== t.savedVersion && ie(w);
        });
      }
      var B = s(p, 2), q = S(B), te = s(q), H = j(te, !0);
      x(() => {
        q.disabled = t.saving || t.conflict, te.disabled = t.saving || t.conflict, C(H, t.savedVersion ? "Review saved version" : "Back to browser drafts");
      }), R("click", q, function(...ie) {
        var G;
        (G = t.onsave) == null || G.apply(this, ie);
      }), R("click", te, function(...ie) {
        var G;
        (G = t.onback) == null || G.apply(this, ie);
      }), u(I, D);
    }, T = (I) => {
      var D = Ki();
      x(() => D.disabled = t.locked), R("click", D, function(...p) {
        var U;
        (U = t.onshowcopies) == null || U.apply(this, p);
      }), u(I, D);
    };
    k(d, (I) => {
      t.recovery ? I(l) : t.recoveryReview ? I(b, 1) : t.recoveryCopies.length && !t.dirty && !t.saving && !t.conflict && I(T, 2);
    });
  }
  u(o, a), St();
}
kt(["change", "click"]);
var Wi = v('<p role="status"> </p>'), Yi = v("<p> </p>"), Hi = v("<p>Publishing now saves your draft, makes it live straight away, and cancels the schedule.</p>"), Gi = v("<strong> </strong> ·", 1), Zi = v('<h2 class="svelte-40q3by"> </h2> <!> <!> <p><!> Scheduled for <time> </time> </p> <div class="publish-now-actions svelte-40q3by"><button type="button" class="button button-secondary button-small">Keep schedule</button> <button type="button" class="button button-small"> </button></div>', 1), Xi = v('<dialog class="publish-now-dialog svelte-40q3by"><!></dialog>');
function Qi(o, t) {
  xt(t, !0);
  let i = ke(t, "dialog", 15);
  var a = Xi(), d = S(a);
  {
    var l = (b) => {
      const T = W(() => t.proposal.action === "unpublish");
      var I = Zi(), D = He(I), p = j(D), U = s(D, 2);
      {
        var w = (V) => {
          var M = Wi(), se = j(M, !0);
          x(() => C(se, t.proposal.message)), u(V, M);
        };
        k(U, (V) => {
          t.proposal.message && V(w);
        });
      }
      var B = s(U, 2);
      {
        var q = (V) => {
          var M = Yi(), se = j(M);
          x(() => C(se, `Unpublishing takes this ${t.contentLabel ?? ""} offline, keeps your draft and cancels the schedule.`)), u(V, M);
        }, te = (V) => {
          var M = Hi();
          u(V, M);
        };
        k(B, (V) => {
          e(T) ? V(q) : V(te, -1);
        });
      }
      var H = s(B, 2), ie = S(H);
      {
        var G = (V) => {
          var M = Gi(), se = He(M), be = j(se, !0);
          x(() => C(be, t.proposal.schedule.title)), u(V, M);
        };
        k(ie, (V) => {
          t.proposal.schedule.title && V(G);
        });
      }
      var P = s(ie, 2), Y = j(P, !0), N = s(P), re = s(H, 2), ce = S(re), J = s(ce, 2), F = j(J);
      x((V) => {
        A(D, "id", t.idPrefix + "-publish-now-title"), C(p, `${e(T) ? "Unpublish" : "Publish"} this ${t.contentLabel ?? ""} now?`), A(P, "datetime", t.proposal.schedule.at), C(Y, V), C(N, ` · ${t.timezone ?? ""}`), J.disabled = t.locked, C(F, `${e(T) ? "Unpublish" : "Publish now"} and cancel schedule`);
      }, [() => new Intl.DateTimeFormat(void 0, { timeZone: t.timezone, dateStyle: "medium", timeStyle: "short" }).format(new Date(t.proposal.schedule.at))]), R("click", ce, () => i().close()), R("click", J, function(...V) {
        var M;
        (M = t.onconfirm) == null || M.apply(this, V);
      }), u(b, I);
    };
    k(d, (b) => {
      t.proposal && b(l);
    });
  }
  Ye(a, (b) => i(b), () => i()), x(() => A(a, "aria-labelledby", t.idPrefix + "-publish-now-title")), u(o, a), St();
}
kt(["click"]);
const $i = /* @__PURE__ */ new Set(["paragraph", "heading", "codeBlock"]);
function qt(o) {
  return o.replace(/^[ \t\n\r\0\v]+|[ \t\n\r\0\v]+$/g, "");
}
function xa(...o) {
  return o.find((t) => typeof t == "string" && t !== "" && t !== "0") ?? "";
}
function eo(o, t) {
  switch (o) {
    case "image":
      return xa(t.caption, t.alt, "[Image]");
    case "gallery":
      return (t.images ?? []).map((i) => xa(i.caption, i.alt, "[Image]")).join(`
`);
    case "file":
      return xa(t.title, t.name, "[PDF document]");
    case "video":
      return xa(t.caption, t.title, "[Video]");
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
function to(o, t, i) {
  const a = [], d = [];
  let l = 0;
  function b(p, U = null, w = 0, B = w + p.length) {
    if (p === "") return;
    a.push(p);
    const q = l + p.length;
    U && d.push({ start: l, end: q, field: U, from: w, to: B }), l = q;
  }
  for (const [p, U] of [["title", t], ["excerpt", i]])
    U !== "" && (l && b(`

`), b(U, p));
  const T = l > 0;
  T && b(`

`);
  const I = l;
  function D(p, U) {
    const w = p.type.name;
    if (p.isText || w === "hardBreak") {
      b(p.isText ? p.text : `
`, "body", U);
      return;
    }
    const B = eo(w, p.attrs);
    if (B !== null) {
      b(B, "node", U, U + p.nodeSize);
      return;
    }
    p.forEach((q, te, H) => {
      H && !$i.has(w) && b(`
`), D(q, U + 1 + te);
    });
  }
  return D(o, -1), T && l === I && a.pop(), { text: a.join(""), spans: d };
}
function ao(o, t, i) {
  let a = null, d = null;
  for (const l of o) {
    if (l.end <= t) continue;
    if (l.start >= i) break;
    const b = Math.max(l.start, t), T = Math.min(l.end, i), I = l.field === "node" ? l.from : l.from + b - l.start, D = l.field === "node" ? l.to : l.from + T - l.start;
    (d == null ? void 0 : d.field) === l.field && l.field !== "node" ? (d.to = D, d.length += T - b) : d = { field: l.field, from: I, to: D, length: T - b }, (!a || d.length > a.length) && (a = d);
  }
  return a && { field: a.field, from: a.from, to: a.to };
}
function ro(o, t, i = "", a = "") {
  if (t.length > 1200 || !qt(t)) return { status: "missing" };
  const { text: d, spans: l } = to(o, i, a);
  let b = d.indexOf(t);
  if (b === -1 && t.includes("\r") && (t = t.replace(/\r\n?/g, `
`), b = d.indexOf(t)), b === -1) return { status: "missing" };
  if (d.indexOf(t, b + 1) !== -1) return { status: "multiple" };
  const T = ao(l, b, b + t.length);
  return T ? { status: "found", passage: T } : { status: "missing" };
}
var gn = v('<p class="form-alert" role="alert"> </p>'), no = v("<option> </option>"), so = v('<a class="text-link" target="_blank" rel="noopener noreferrer">Arrange series ↗</a>'), io = v('<details class="settings-section" aria-label="Reading settings"><summary>Reading</summary> <!> <label>Post series</label> <select><option>No series</option><!></select> <div class="series-field-actions svelte-z9265a"><button type="button" class="text-link">Create series</button><button type="button" class="text-link">Refresh list</button><!></div> <p class="microcopy">One ordered series per post. Series membership changes when you publish this post.</p> <label class="page-display-option"><input type="checkbox"/><span>Show table of contents</span></label> <p class="microcopy">Built from section headings when the post has at least two. Visitors can collapse it.</p></details> <dialog class="post-series-dialog svelte-z9265a" aria-label="Create a post series"><form><h2 class="svelte-z9265a">Create a series</h2><p class="microcopy">Create the name now. Add the introduction and arrange its posts in Series.</p> <!> <label>Series title</label><input required="" maxlength="100"/> <div class="series-field-actions svelte-z9265a"><button class="button button-small" type="submit"> </button><button class="button button-secondary button-small" type="button">Cancel</button></div></form></dialog>', 1);
function oo(o, t) {
  const i = $t();
  xt(t, !0);
  let a = ke(t, "value", 19, () => ({})), d = ke(t, "options", 31, () => pt([])), l = ke(t, "disabled", 3, !1), b = ke(t, "onbusy", 3, () => {
  }), T = y(""), I = y(""), D = y(!1), p = y(void 0);
  const U = (f) => t.onchange({ seriesId: a().seriesId ?? null, showToc: a().showToc ?? !1, ...f });
  async function w() {
    r(I, "");
    try {
      d((await t.request("GET")).items);
    } catch (f) {
      r(I, f.message, !0);
    }
  }
  async function B(f) {
    var K;
    if (f.preventDefault(), !(e(D) || l())) {
      r(D, !0), b()(!0), r(I, "");
      try {
        const ue = await t.request("POST", { title: e(T) });
        d([...d(), ue].sort((Ge, Je) => Ge.title.localeCompare(Je.title))), U({ seriesId: ue.id }), r(T, ""), (K = e(p)) == null || K.close();
      } catch (ue) {
        r(I, ue.message, !0);
      } finally {
        r(D, !1), b()(!1);
      }
    }
  }
  var q = io(), te = He(q), H = s(S(te), 2);
  {
    var ie = (f) => {
      var K = gn(), ue = j(K, !0);
      x(() => C(ue, e(I))), u(f, K);
    };
    k(H, (f) => {
      var K;
      e(I) && !((K = e(p)) != null && K.open) && f(ie);
    });
  }
  var G = s(H, 2), P = s(G, 2), Y = S(P);
  Y.value = Y.__value = "";
  var N = s(Y);
  It(N, 17, d, Vt, (f, K) => {
    var ue = no(), Ge = j(ue, !0), Je = {};
    x(() => {
      C(Ge, e(K).title), Je !== (Je = e(K).id) && (ue.value = (ue.__value = Je) ?? "");
    }), u(f, ue);
  });
  var re;
  Aa(P);
  var ce = s(P, 2), J = S(ce), F = s(J), V = s(F);
  {
    var M = (f) => {
      var K = so();
      x(() => A(K, "href", t.manageUrl)), u(f, K);
    };
    k(V, (f) => {
      t.manageUrl && f(M);
    });
  }
  var se = s(ce, 4), be = S(se), he = s(te, 2), X = S(he), z = s(S(X), 3);
  {
    var $ = (f) => {
      var K = gn(), ue = j(K, !0);
      x(() => C(ue, e(I))), u(f, K);
    };
    k(z, (f) => {
      e(I) && f($);
    });
  }
  var xe = s(z, 2), Ve = s(xe), Pe = s(Ve, 2), Ke = S(Pe), h = j(Ke, !0), E = s(Ke);
  Ye(he, (f) => r(p, f), () => e(p)), x((f) => {
    A(G, "for", i + "-series"), A(P, "id", i + "-series"), P.disabled = l(), re !== (re = a().seriesId ?? "") && (P.value = (P.__value = re) ?? "", rr(P, re)), J.disabled = l(), F.disabled = l(), la(be, a().showToc ?? !1), be.disabled = l(), A(xe, "for", i + "-new-title"), A(Ve, "id", i + "-new-title"), Ve.disabled = e(D), Ke.disabled = f, C(h, e(D) ? "Creating…" : "Create and select"), E.disabled = e(D);
  }, [() => e(D) || !e(T).trim()]), R("change", P, (f) => U({ seriesId: f.currentTarget.value || null })), R("click", J, () => {
    r(I, ""), e(p).showModal();
  }), R("click", F, w), R("change", be, (f) => U({ showToc: f.currentTarget.checked })), Qt("cancel", he, (f) => {
    e(D) && f.preventDefault();
  }), Qt("submit", X, B), Ia(Ve, () => e(T), (f) => r(T, f)), R("click", E, () => e(p).close()), u(o, q), St();
}
kt(["change", "click"]);
function tr(o) {
  return o.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160).replace(/-$/g, "");
}
var lo = v('<li class="tag-input-chip"><span> </span><button type="button">×</button></li>'), co = v('<ul class="tag-input-selected" aria-label="Selected tags"></ul>'), uo = v("<span> </span><small>New tag</small>", 1), vo = v("<span> </span>"), fo = v('<li role="option"><button type="button" tabindex="-1"><!></button></li>'), go = v('<ul class="tag-input-options" role="listbox" aria-label="Available tags"></ul>'), bo = v('<p class="microcopy" role="status">Creating tag…</p>'), ho = v('<p class="microcopy" role="status">Finding tags…</p>'), po = v('<p class="microcopy" role="status"> </p>'), mo = v('<p class="tag-input-error" role="alert"> </p>'), yo = v('<div class="tag-input"><label>Tags</label> <!> <div class="tag-input-control"><input type="text" role="combobox" aria-autocomplete="list" autocomplete="off" spellcheck="false" maxlength="100" placeholder="Find or create a tag…"/> <!></div> <p class="microcopy"> </p> <!> <!></div>');
function _o(o, t) {
  const i = $t();
  xt(t, !0);
  let a = ke(t, "terms", 19, () => []), d = ke(t, "selectedIds", 19, () => []), l = ke(t, "disabled", 3, !1), b = ke(t, "onsearch", 3, null), T = ke(t, "oncreate", 3, null);
  const I = i + "-tags", D = i + "-choices", p = i + "-help", U = i + "-error";
  let w, B, q = y(""), te = y(!1), H = y(0), ie = y([]), G = y(!1), P = y(!1), Y = y(""), N = !1, re = 0, ce = 0, J, F, V;
  const M = (_) => _.trim().replace(/\s+/gu, " "), se = (_) => M(_).toLowerCase(), be = W(() => d().length >= 50), he = W(() => l() || e(be)), X = W(() => [...new Map([...a(), ...e(ie)].filter((_) => (_ == null ? void 0 : _.type) === "tag" && typeof _.id == "string" && typeof _.name == "string").map((_) => [_.id, _])).values()]), z = W(() => d().map((_) => e(X).find((ne) => ne.id === _)).filter(Boolean)), $ = W(() => e(X).find((_) => se(_.name) === se(e(q)))), xe = W(() => e(X).filter((_) => !d().includes(_.id) && se(_.name).includes(se(e(q)))).sort((_, ne) => se(_.name) === se(e(q)) ? -1 : se(ne.name) === se(e(q)) ? 1 : _.name.localeCompare(ne.name)).slice(0, 10)), Ve = W(() => !!T() && !!M(e(q)) && [...M(e(q))].length <= 100 && !e($) && !e(G)), Pe = W(() => [...e(xe).map((_) => ({ term: _ })), ...e(Ve) ? [{ create: !0 }] : []]), Ke = W(() => e(te) && !e(he) && !e(P) && e(Pe).length > 0), h = W(() => e(Ke) && e(Pe)[e(H)] ? D + "-" + e(H) : void 0);
  function E() {
    clearTimeout(J), ++re, F == null || F.abort(), F = null, r(G, !1);
  }
  function f() {
    r(te, !1), r(H, 0), E();
  }
  function K() {
    if (E(), !b() || e(he) || e(P) || !N) return;
    const _ = re, ne = M(e(q)), De = new AbortController();
    F = De, r(G, !0), J = setTimeout(async () => {
      try {
        const Ae = await b()(ne, { signal: De.signal });
        if (!N || _ !== re || l() || e(be) || De.signal.aborted) return;
        r(ie, Array.isArray(Ae) ? Ae : []), r(H, 0);
      } catch (Ae) {
        N && _ === re && !De.signal.aborted && r(Y, Ae.message || "Could not find tags. Try again.", !0);
      } finally {
        N && _ === re && r(G, !1);
      }
    }, 200);
  }
  function ue(_) {
    r(q, _, !0), r(te, !0), r(H, 0), r(Y, ""), r(ie, []), K();
  }
  function Ge() {
    e(he) || e(P) || (r(te, !0), r(H, 0), K());
  }
  async function Je(_) {
    !N || e(he) || e(P) || d().includes(_.id) || (t.onadd(_), r(q, ""), r(Y, ""), f(), await wt(), N && !l() && !e(be) && (w != null && w.contains(document.activeElement)) && (B == null || B.focus()));
  }
  async function ot() {
    if (!N || e(he) || e(P) || !e(Ve)) return;
    const _ = M(e(q)), ne = ++ce, De = new AbortController();
    V = De, r(P, !0), r(Y, ""), f();
    try {
      const Ae = await T()(_, { signal: De.signal });
      if (!N || ne !== ce || l() || e(be) || De.signal.aborted) return;
      if (!Ae || Ae.type !== "tag" || typeof Ae.id != "string" || typeof Ae.name != "string") throw new Error("The server returned an invalid tag. Try again.");
      d().includes(Ae.id) || t.onadd(Ae), r(q, "");
    } catch (Ae) {
      N && ne === ce && !De.signal.aborted && (r(Y, Ae.message || "Could not create this tag. Try again.", !0), r(te, !!(w != null && w.contains(document.activeElement))));
    } finally {
      N && ne === ce && (r(P, !1), V = null, await wt(), !l() && !e(be) && (w != null && w.contains(document.activeElement)) && (B == null || B.focus()));
    }
  }
  async function st(_) {
    var ne;
    l() || (t.onremove(_), await wt(), !(!N || l()) && (e(be) ? (ne = w == null ? void 0 : w.querySelector(".tag-input-chip button:not(:disabled)")) == null || ne.focus() : B == null || B.focus()));
  }
  function et(_) {
    const ne = e(Pe)[_];
    ne != null && ne.term ? Je(ne.term) : ne != null && ne.create && ot();
  }
  function de(_) {
    if (!(_.isComposing || _.keyCode === 229 || _.ctrlKey || _.metaKey || _.altKey || _.shiftKey || e(he) || e(P))) {
      if (_.key === "Escape") {
        e(te) && (_.preventDefault(), _.stopPropagation(), f());
        return;
      }
      if (_.key === "ArrowDown" || _.key === "ArrowUp") {
        if (!e(Pe).length) return;
        _.preventDefault(), e(te) ? r(H, (e(H) + (_.key === "ArrowDown" ? 1 : -1) + e(Pe).length) % e(Pe).length) : (r(te, !0), r(H, _.key === "ArrowDown" ? 0 : e(Pe).length - 1, !0));
      } else _.key === "Enter" && e(te) && e(Pe).length && (_.preventDefault(), et(Math.min(e(H), e(Pe).length - 1)));
    }
  }
  function ye(_) {
    w != null && w.contains(_.relatedTarget) || f();
  }
  ca(() => {
    e(he) && (f(), ++ce, V == null || V.abort(), V = null, r(P, !1));
  }), nr(() => (N = !0, () => {
    N = !1, E(), ++ce, V == null || V.abort();
  }));
  var Q = yo(), Oe = S(Q), Ze = s(Oe, 2);
  {
    var pe = (_) => {
      var ne = co();
      It(ne, 21, () => e(z), (De) => De.id, (De, Ae) => {
        var dt = lo(), vt = S(dt), Et = j(vt, !0), ct = s(vt);
        x(() => {
          C(Et, e(Ae).name), ct.disabled = l(), A(ct, "aria-label", "Remove tag " + e(Ae).name);
        }), R("click", ct, () => st(e(Ae).id)), u(De, dt);
      }), u(_, ne);
    };
    k(Ze, (_) => {
      e(z).length && _(pe);
    });
  }
  var Ee = s(Ze, 2), O = S(Ee);
  Ye(O, (_) => B = _, () => B);
  var ve = s(O, 2);
  {
    var fe = (_) => {
      var ne = go();
      It(ne, 21, () => e(Pe), Vt, (De, Ae, dt) => {
        var vt = fo();
        let Et;
        var ct = S(vt);
        let g;
        var L = S(ct);
        {
          var me = (Te) => {
            var Fe = uo(), Ne = He(Fe), oe = j(Ne);
            x((it) => C(oe, `Create tag “${it ?? ""}”`), [() => M(e(q))]), u(Te, Fe);
          }, Ue = (Te) => {
            var Fe = vo(), Ne = j(Fe, !0);
            x(() => C(Ne, e(Ae).term.name)), u(Te, Fe);
          };
          k(L, (Te) => {
            e(Ae).create ? Te(me) : Te(Ue, -1);
          });
        }
        x(() => {
          A(vt, "aria-selected", dt === e(H)), A(vt, "id", D + "-" + dt), Et = Ct(vt, 1, "", null, Et, { chosen: dt === e(H) }), g = Ct(ct, 1, "", null, g, { "tag-input-create": e(Ae).create });
        }), R("pointerdown", ct, (Te) => Te.preventDefault()), R("click", ct, () => et(dt)), u(De, vt);
      }), x(() => A(ne, "id", D)), u(_, ne);
    };
    k(ve, (_) => {
      e(Ke) && _(fe);
    });
  }
  var Le = s(Ee, 2), $e = j(Le, !0), qe = s(Le, 2);
  {
    var bt = (_) => {
      var ne = bo();
      u(_, ne);
    }, ht = (_) => {
      var ne = ho();
      u(_, ne);
    }, Ut = (_) => {
      var ne = po(), De = j(ne, !0);
      x((Ae) => C(De, Ae), [() => e($) && d().includes(e($).id) ? "This tag is already selected." : "No matching tags."]), u(_, ne);
    }, lt = W(() => e(te) && !e(Pe).length && M(e(q)));
    k(qe, (_) => {
      e(P) ? _(bt) : e(G) ? _(ht, 1) : e(lt) && _(Ut, 2);
    });
  }
  var Pt = s(qe, 2);
  {
    var Ot = (_) => {
      var ne = mo(), De = j(ne, !0);
      x(() => {
        A(ne, "id", U), C(De, e(Y));
      }), u(_, ne);
    };
    k(Pt, (_) => {
      e(Y) && _(Ot);
    });
  }
  Ye(Q, (_) => w = _, () => w), x(() => {
    A(Oe, "for", I), A(O, "id", I), A(O, "aria-expanded", e(Ke)), A(O, "aria-controls", D), A(O, "aria-activedescendant", e(h)), A(O, "aria-describedby", p + (e(Y) ? " " + U : "")), zt(O, e(q)), O.disabled = e(he), O.readOnly = e(P), A(O, "aria-busy", e(P) || e(G)), A(Le, "id", p), C($e, e(be) ? "Remove a topic to add another. Up to 50 topics per post." : "Choose a tag or type a new name. Press Enter to add it.");
  }), R("focusout", Q, ye), Qt("focus", O, Ge), R("input", O, (_) => ue(_.currentTarget.value)), R("keydown", O, de), u(o, Q), St();
}
kt(["focusout", "click", "input", "keydown", "pointerdown"]);
var wo = v('<label class="page-display-option"><input type="checkbox"/><span> </span></label>'), ko = v('<p class="microcopy">No categories yet. Create them in the workspace.</p>'), xo = v('<div class="page-display-option"><span> </span><button class="text-link danger-text" type="button">Remove</button></div>'), So = v('<fieldset><legend>Unavailable topics</legend> <p class="microcopy">These topics no longer exist. Remove them before saving.</p> <!></fieldset>'), To = v('<p class="microcopy" role="status"> </p>'), Co = v('<details class="settings-section taxonomy-settings" open=""><summary>Categories and tags</summary> <fieldset><legend>Categories</legend> <!></fieldset> <!> <!> <!></details>'), Io = v('<img class="featured-image-preview"/>'), Po = v('<button class="text-link danger-text" type="button">Remove sharing image</button>'), Eo = v('<!> <section class="settings-section seo-settings"><details><summary>Search &amp; sharing</summary> <div class="metadata-fields"><p class="microcopy">Leave these empty to use the document title and summary.</p> <label>Search title</label><input maxlength="200"/> <label>Search description</label><textarea rows="3" maxlength="500"></textarea> <div class="search-result-preview" aria-label="Search result preview"><strong> </strong><p> </p></div> <label>Sharing title</label><input maxlength="200"/> <label>Sharing description</label><textarea rows="3" maxlength="500"></textarea> <p class="metadata-label">Sharing image</p> <!> <div class="featured-image-actions"><button class="button button-secondary button-small" type="button"> </button><!></div> <p class="microcopy">Posts use their featured image when no sharing image is selected.</p> <label class="page-display-option"><input type="checkbox"/><span>Hide from search engines</span></label> <p class="microcopy">Adds noindex and excludes this document from the sitemap. This does not make it private.</p></div></details></section>', 1);
function Ao(o, t) {
  const i = $t();
  xt(t, !0);
  let a = ke(t, "taxonomyIds", 19, () => []), d = ke(t, "terms", 19, () => []), l = ke(t, "excerpt", 3, ""), b = ke(t, "onTagSearch", 3, null), T = ke(t, "onTagCreate", 3, null), I = ke(t, "onterms", 3, () => {
  });
  const D = W(() => a().filter((f) => !d().some((K) => K.id === f)));
  function p(f, K) {
    t.onchange({ seo: { ...t.seo, [f]: K } });
  }
  function U(f, K) {
    const ue = K.currentTarget;
    if (t.locked || ue.checked && (a().includes(f) || a().length >= 50)) {
      ue.checked = a().includes(f);
      return;
    }
    t.onchange({ taxonomyIds: ue.checked ? [...a(), f] : a().filter((Ge) => Ge !== f) });
  }
  var w = Eo(), B = He(w);
  {
    var q = (f) => {
      var K = Co(), ue = s(S(K), 2), Ge = s(S(ue), 2);
      It(Ge, 17, () => d().filter((ye) => ye.type === "category"), Vt, (ye, Q) => {
        var Oe = wo(), Ze = S(Oe), pe = s(Ze), Ee = j(pe, !0);
        x((O, ve) => {
          la(Ze, O), Ze.disabled = ve, C(Ee, e(Q).name);
        }, [() => a().includes(e(Q).id), () => !a().includes(e(Q).id) && a().length >= 50]), R("change", Ze, (O) => U(e(Q).id, O)), u(ye, Oe);
      }, (ye) => {
        var Q = ko();
        u(ye, Q);
      });
      var Je = s(ue, 2);
      {
        let ye = W(() => d().filter((Q) => Q.type === "tag"));
        _o(Je, { get terms() {
          return e(ye);
        }, get selectedIds() {
          return a();
        }, get disabled() {
          return t.locked;
        }, get onsearch() {
          return b();
        }, get oncreate() {
          return T();
        }, onadd: (Q) => {
          t.locked || a().includes(Q.id) || a().length >= 50 || (I()([Q]), t.onchange({ taxonomyIds: [...a(), Q.id] }));
        }, onremove: (Q) => {
          t.locked || t.onchange({ taxonomyIds: a().filter((Oe) => Oe !== Q) });
        } });
      }
      var ot = s(Je, 2);
      {
        var st = (ye) => {
          var Q = So(), Oe = s(S(Q), 4);
          It(Oe, 17, () => e(D), Vt, (Ze, pe) => {
            var Ee = xo(), O = S(Ee), ve = j(O), fe = s(O);
            x((Le, $e) => {
              C(ve, `Topic ${Le ?? ""}`), fe.disabled = t.locked, A(fe, "aria-label", $e);
            }, [() => e(pe).slice(0, 8), () => "Remove unavailable topic " + e(pe).slice(0, 8)]), R("click", fe, () => t.onchange({ taxonomyIds: a().filter((Le) => Le !== e(pe)) })), u(Ze, Ee);
          }), x(() => Q.disabled = t.locked), u(ye, Q);
        };
        k(ot, (ye) => {
          e(D).length && ye(st);
        });
      }
      var et = s(ot, 2);
      {
        var de = (ye) => {
          var Q = To(), Oe = j(Q);
          x(() => C(Oe, `${a().length ?? ""} terms selected. ${a().length > 50 ? "Choose up to 50 before saving." : "Remove one to choose another."}`)), u(ye, Q);
        };
        k(et, (ye) => {
          a().length >= 50 && ye(de);
        });
      }
      x(() => ue.disabled = t.locked), u(f, K);
    };
    k(B, (f) => {
      t.isPost && f(q);
    });
  }
  var te = s(B, 2), H = S(te), ie = s(S(H), 2), G = s(S(ie), 2), P = s(G), Y = s(P, 2), N = s(Y), re = s(N, 2), ce = S(re), J = j(ce, !0), F = s(ce), V = j(F, !0), M = s(re, 2), se = s(M), be = s(se, 2), he = s(be), X = s(he, 4);
  {
    var z = (f) => {
      var K = Io();
      x(() => {
        A(K, "src", t.seo.socialImage.src), A(K, "alt", t.seo.socialImage.alt || "");
      }), u(f, K);
    };
    k(X, (f) => {
      t.seo.socialImage && f(z);
    });
  }
  var $ = s(X, 2), xe = S($), Ve = j(xe, !0), Pe = s(xe);
  {
    var Ke = (f) => {
      var K = Po();
      x(() => K.disabled = t.locked), R("click", K, () => p("socialImage", null)), u(f, K);
    };
    k(Pe, (f) => {
      t.seo.socialImage && f(Ke);
    });
  }
  var h = s($, 4), E = S(h);
  x(() => {
    A(G, "for", i + "-seo-title"), A(P, "id", i + "-seo-title"), zt(P, t.seo.title), P.disabled = t.locked, A(Y, "for", i + "-description"), A(N, "id", i + "-description"), zt(N, t.seo.description), N.disabled = t.locked, C(J, t.seo.title || t.title || "Untitled"), C(V, t.seo.description || l() || "Your page summary will appear here."), A(M, "for", i + "-social-title"), A(se, "id", i + "-social-title"), zt(se, t.seo.socialTitle), se.disabled = t.locked, A(be, "for", i + "-social-description"), A(he, "id", i + "-social-description"), zt(he, t.seo.socialDescription), he.disabled = t.locked, xe.disabled = t.locked, C(Ve, t.seo.socialImage ? "Change sharing image" : "Choose sharing image"), la(E, t.seo.noIndex), E.disabled = t.locked;
  }), R("input", P, (f) => p("title", f.currentTarget.value)), R("input", N, (f) => p("description", f.currentTarget.value)), R("input", se, (f) => p("socialTitle", f.currentTarget.value)), R("input", he, (f) => p("socialDescription", f.currentTarget.value)), R("click", xe, function(...f) {
    var K;
    (K = t.onimage) == null || K.apply(this, f);
  }), R("change", E, (f) => p("noIndex", f.currentTarget.checked)), u(o, w), St();
}
kt(["change", "click", "input"]);
const wn = /^[a-z][a-zA-Z0-9]{0,39}$/;
function gt(o) {
  if (!o || typeof o != "object" || Array.isArray(o)) return [];
  if (Object.hasOwn(o, "areas")) {
    if (Object.keys(o).length !== 1 || !o.areas || typeof o.areas != "object" || Array.isArray(o.areas) || Object.keys(o.areas).length > 8) return [];
    const t = {};
    for (const i of Object.keys(o.areas).sort()) {
      const a = bn(o.areas[i]);
      if (!wn.test(i) || !a || a.area !== i) return [];
      t[i] = a;
    }
    return Object.keys(t).length ? { areas: t } : [];
  }
  return bn(o) || [];
}
function bn(o) {
  if (!o || typeof o != "object" || Array.isArray(o)) return null;
  const t = o.mode;
  if (t === "default" || !["none", "variation"].includes(t) || typeof o.theme != "string" || o.theme.length > 40 || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(o.theme) || typeof o.area != "string" || !wn.test(o.area)) return null;
  const i = t === "variation" ? ["mode", "theme", "area", "variationId"] : ["mode", "theme", "area"];
  if (Object.keys(o).some((d) => !i.includes(d))) return null;
  const a = { mode: t, theme: o.theme, area: o.area };
  if (t === "variation") {
    if (typeof o.variationId != "string" || !/^[a-f0-9]{32}$/.test(o.variationId)) return null;
    a.variationId = o.variationId;
  }
  return a;
}
function kn(o, t, i = !1) {
  const a = gt(o);
  if (Array.isArray(a)) return [];
  const d = [t.area, ...t.aliases || []];
  if (a.areas) {
    const l = d.find((b) => Object.hasOwn(a.areas, b));
    return l ? a.areas[l] : [];
  }
  return d.includes(a.area) || i ? a : [];
}
function Ro(o, t, i, a = !1) {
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
function Do(o, t) {
  const i = gt(o);
  if (!i.areas) return [];
  const a = t.flatMap((d) => [d.area, ...d.aliases || []]);
  return Object.keys(i.areas).filter((d) => !a.includes(d));
}
function xn(o, t = {}) {
  const i = gt(o);
  return Array.isArray(i) ? "default" : i.areas ? xn(kn(i, t), t) : !t.supported || i.theme !== t.theme || ![t.area, ...t.aliases || []].includes(i.area) ? "unavailable" : i.mode === "none" ? t.allowNone ? "none" : "unavailable" : t.allowVariations && (t.variations || []).some((a) => a.id === i.variationId) ? i.variationId : "unavailable";
}
var Uo = v('<h3 class="svelte-v8xtk7"> </h3>'), Oo = v('<span class="sidebar-override-badge svelte-v8xtk7"> </span>'), Lo = v('<option disabled="">Saved choice unavailable</option>'), jo = v("<option>No sidebar</option>"), No = v("<option> </option>"), zo = v(`<p class="sidebar-choice-warning svelte-v8xtk7" role="status">The saved sidebar choice is unavailable in this theme. The website follows the site default.
                        Choose another option or reset this page.</p>`), Bo = v('<button class="text-link sidebar-choice-reset svelte-v8xtk7" type="button"> </button>'), Mo = v('<p class="microcopy"> </p>'), qo = v('<details class="sidebar-override svelte-v8xtk7"><summary class="svelte-v8xtk7"> <!></summary> <div class="sidebar-override-fields svelte-v8xtk7"><label> </label> <select class="svelte-v8xtk7"><option>Follow site default</option><!><!><!></select> <!> <p class="microcopy">An exception changes this page when published. Shared sidebars are still edited in Appearance.</p> <!> <!></div></details>'), Fo = v('<p class="microcopy">This theme uses its own layout and does not offer page sidebar overrides.</p>'), Vo = v('<div class="sidebar-region svelte-v8xtk7"><!> <div class="sidebar-inheritance svelte-v8xtk7"><span class="sidebar-inheritance-label svelte-v8xtk7"> </span> <strong class="svelte-v8xtk7"> </strong> <p class="microcopy svelte-v8xtk7"><!></p></div> <!></div>');
function Ko(o, t) {
  const i = $t();
  xt(t, !0);
  let a = ke(t, "value", 19, () => []), d = ke(t, "locked", 3, !1), l = ke(t, "loading", 3, !1), b = ke(t, "multiple", 3, !1);
  const T = i + "-sidebar", I = W(() => xn(a(), t.options)), D = W(() => t.options.inheritedLabel || "Theme layout"), p = W(() => t.options.contextLabel || "Pages");
  let U = W(() => e(I) !== "default"), w = y(void 0);
  function B(X) {
    if (d() || l()) return;
    const z = X.currentTarget.value;
    if (z === "default") {
      q();
      return;
    }
    if (!t.options.supported) return;
    let $;
    if (z === "none" && t.options.allowNone) $ = { mode: "none", theme: t.options.theme, area: t.options.area };
    else {
      const xe = (t.options.variations || []).find((Ve) => Ve.id === z);
      t.options.allowVariations && xe && ($ = gt(xe.choice));
    }
    (!$ || t.onchange($) === !1) && (X.currentTarget.value = e(I));
  }
  async function q() {
    var X;
    d() || l() || (t.onchange([]), r(U, !1), await wt(), (X = e(w)) == null || X.focus());
  }
  var te = Vo(), H = S(te);
  {
    var ie = (X) => {
      var z = Uo(), $ = j(z, !0);
      x(() => C($, t.options.label || "Sidebar")), u(X, z);
    };
    k(H, (X) => {
      b() && X(ie);
    });
  }
  var G = s(H, 2), P = S(G), Y = j(P, !0), N = s(P, 2), re = j(N, !0), ce = s(N, 2), J = S(ce);
  {
    var F = (X) => {
      var z = oa();
      x(($) => C(z, `Follows the ${$ ?? ""} default in Appearance. Published sidebar
                changes apply automatically.`), [() => e(p).toLowerCase()]), u(X, z);
    }, V = (X) => {
      var z = oa(`The saved page override is unavailable,
                so this page follows the site default.`);
      u(X, z);
    }, M = (X) => {
      var z = oa();
      x(($) => C(z, `The default for ${$ ?? ""} is managed in Appearance.
                This page uses an override below.`), [() => e(p).toLowerCase()]), u(X, z);
    };
    k(J, (X) => {
      e(I) === "default" ? X(F) : e(I) === "unavailable" ? X(V, 1) : X(M, -1);
    });
  }
  var se = s(G, 2);
  {
    var be = (X) => {
      var z = qo(), $ = S(z), xe = S($), Ve = s(xe);
      {
        var Pe = (O) => {
          var ve = Oo(), fe = j(ve, !0);
          x(() => C(fe, e(I) === "unavailable" ? "Unavailable" : "Custom")), u(O, ve);
        };
        k(Ve, (O) => {
          e(I) !== "default" && O(Pe);
        });
      }
      Ye($, (O) => r(w, O), () => e(w));
      var Ke = s($, 2), h = S(Ke), E = j(h, !0), f = s(h, 2), K = S(f);
      K.value = K.__value = "default";
      var ue = s(K);
      {
        var Ge = (O) => {
          var ve = Lo();
          ve.value = ve.__value = "unavailable", u(O, ve);
        };
        k(ue, (O) => {
          e(I) === "unavailable" && O(Ge);
        });
      }
      var Je = s(ue);
      {
        var ot = (O) => {
          var ve = jo();
          ve.value = ve.__value = "none", u(O, ve);
        };
        k(Je, (O) => {
          t.options.supported && t.options.allowNone && O(ot);
        });
      }
      var st = s(Je);
      {
        var et = (O) => {
          var ve = Ft(), fe = He(ve);
          It(fe, 17, () => t.options.variations || [], Vt, (Le, $e) => {
            var qe = No(), bt = j(qe, !0), ht = {};
            x(() => {
              C(bt, e($e).name), ht !== (ht = e($e).id) && (qe.value = (qe.__value = ht) ?? "");
            }), u(Le, qe);
          }), u(O, ve);
        };
        k(st, (O) => {
          t.options.supported && t.options.allowVariations && O(et);
        });
      }
      var de;
      Aa(f);
      var ye = s(f, 2);
      {
        var Q = (O) => {
          var ve = zo();
          u(O, ve);
        };
        k(ye, (O) => {
          e(I) === "unavailable" && O(Q);
        });
      }
      var Oe = s(ye, 4);
      {
        var Ze = (O) => {
          var ve = Bo(), fe = j(ve, !0);
          x(() => {
            ve.disabled = d() || l(), C(fe, b() ? "Reset this sidebar" : "Reset to site default");
          }), R("click", ve, q), u(O, ve);
        };
        k(Oe, (O) => {
          e(I) !== "default" && O(Ze);
        });
      }
      var pe = s(Oe, 2);
      {
        var Ee = (O) => {
          var ve = Mo(), fe = j(ve);
          x(() => C(fe, `No reusable sidebars have been published for this ${b() ? "region" : "theme"} yet.`)), u(O, ve);
        };
        k(pe, (O) => {
          t.options.supported && t.options.allowVariations && !(t.options.variations || []).length && O(Ee);
        });
      }
      x(() => {
        C(xe, b() ? "Override this sidebar" : "Override for this page"), A(h, "for", T), C(E, b() ? t.options.label : "This page's sidebar"), A(f, "id", T), f.disabled = d() || l(), de !== (de = e(I)) && (f.value = (f.__value = de) ?? "", rr(f, de));
      }), R("change", f, B), _n("open", "toggle", z, (O) => r(U, O), () => e(U)), u(X, z);
    }, he = (X) => {
      var z = Fo();
      u(X, z);
    };
    k(se, (X) => {
      t.options.supported || e(I) !== "default" ? X(be) : X(he, -1);
    });
  }
  x(() => {
    A(te, "data-sidebar-region", t.options.area || "default"), C(Y, e(I) === "default" ? b() ? "Site default" : "Sidebar" : "Site default sidebar"), C(re, e(D));
  }), u(o, te), St();
}
kt(["change", "click"]);
var Jo = v(`<div class="sidebar-choice-warning svelte-1pfn81n" role="status"><p class="svelte-1pfn81n">This page also has saved overrides for regions no longer offered by this theme. They are kept until you
                remove them.</p><button class="text-link svelte-1pfn81n" type="button">Remove unavailable overrides</button></div>`), Wo = v('<button class="text-link sidebar-choice-reset-all svelte-1pfn81n" type="button">Reset all sidebars to site defaults</button>'), Yo = v('<a class="text-link svelte-1pfn81n" target="_blank" rel="noopener noreferrer">Manage site sidebars <span aria-hidden="true">&#8599;</span></a>'), Ho = v('<button class="text-link svelte-1pfn81n" type="button"> </button>'), Go = v('<p class="sidebar-choice-warning svelte-1pfn81n" role="alert"> </p>'), Zo = v('<section class="settings-section sidebar-selection svelte-1pfn81n"><p class="eyebrow">Site layout</p> <!> <!> <div class="sidebar-choice-actions svelte-1pfn81n"><!> <!> <!></div> <!></section>');
function Xo(o, t) {
  xt(t, !0);
  let i = ke(t, "value", 19, () => []), a = ke(t, "locked", 3, !1), d = y(void 0), l = y(Xt(() => t.options));
  const b = W(() => {
    var h;
    return (h = e(l).regions) != null && h.length ? e(l).regions : [e(l)];
  }), T = W(() => e(b).length > 1), I = W(() => Do(i(), e(b))), D = W(() => gt(i())), p = W(() => !Array.isArray(e(D))), U = W(() => e(p) && !e(D).areas && !e(b).some((h) => [h.area, ...h.aliases || []].includes(e(D).area)));
  let w = y(!1), B = y(""), q = !1, te = 0, H = null, ie;
  function G(h, E) {
    if (a() || e(w)) return !1;
    try {
      const f = e(U) && h === e(b)[0] ? [] : i(), K = Ro(f, h, E, e(T));
      return r(B, ""), t.onchange(K), !0;
    } catch (f) {
      return r(B, f.message || "This sidebar exception could not be changed.", !0), !1;
    }
  }
  async function P() {
    var h, E;
    await wt(), (E = (h = e(d)) == null ? void 0 : h.querySelector("summary, .sidebar-choice-actions a, .sidebar-choice-actions button")) == null || E.focus();
  }
  function Y() {
    a() || e(w) || (r(B, ""), t.onchange([]), P());
  }
  function N() {
    if (a() || e(w) || !e(D).areas) return;
    const h = Object.fromEntries(Object.entries(e(D).areas).filter(([E]) => !e(I).includes(E)));
    r(B, ""), t.onchange(gt({ areas: h })), P();
  }
  function re(h) {
    return h && typeof h == "object" && !Array.isArray(h) && typeof h.supported == "boolean" && typeof h.theme == "string" && (h.area === null || typeof h.area == "string") && (h.label === void 0 || typeof h.label == "string") && (h.aliases === void 0 || Array.isArray(h.aliases) && h.aliases.every((E) => typeof E == "string")) && (h.contextLabel === void 0 || typeof h.contextLabel == "string") && (h.inheritedLabel === void 0 || typeof h.inheritedLabel == "string") && (h.inheritedMode === void 0 || ["theme", "none", "area", "variation"].includes(h.inheritedMode)) && typeof h.allowNone == "boolean" && typeof h.allowVariations == "boolean" && Array.isArray(h.variations) && h.variations.every((E) => E && typeof E == "object" && !Array.isArray(E) && typeof E.id == "string" && /^[a-f0-9]{32}$/.test(E.id) && typeof E.name == "string" && gt(E.choice).variationId === E.id && E.choice.theme === h.theme && [h.area, ...h.aliases || []].includes(E.choice.area));
  }
  function ce(h) {
    return re(h) && (h.manageUrl === null || h.manageUrl === void 0 || typeof h.manageUrl == "string") && typeof h.refreshUrl == "string" && (h.regions === void 0 || Array.isArray(h.regions) && h.regions.length <= 8 && h.regions.every((E) => re(E) && E.theme === h.theme && typeof E.area == "string" && /^[a-z][a-zA-Z0-9]{0,39}$/.test(E.area)) && new Set(h.regions.map((E) => E.area)).size === h.regions.length);
  }
  async function J() {
    if (!q || a() || e(w) || !e(l).refreshUrl) return;
    const h = ++te;
    H = new AbortController();
    const E = H;
    r(w, !0), r(B, ""), ie = setTimeout(() => E.abort(), 1e4);
    try {
      if (new URL(e(l).refreshUrl, window.location.href).origin !== window.location.origin) throw new Error("Sidebar choices must be refreshed from this site.");
      const K = await fetch(e(l).refreshUrl, { credentials: "same-origin", headers: { Accept: "application/json" }, signal: E.signal }), ue = await K.json().catch(() => null);
      if (!q || h !== te) return;
      if (!K.ok || K.redirected) throw new Error("Sidebar choices could not be refreshed. Check your session and try again.");
      if (!ce(ue)) throw new Error("Sidebar choices could not be read. Try refreshing them again.");
      r(l, ue);
    } catch (f) {
      q && h === te && r(B, f.name === "AbortError" ? "Refreshing sidebar choices took too long. Try again." : f.message || "Sidebar choices could not be refreshed. Try again.", !0);
    } finally {
      clearTimeout(ie), q && h === te && (r(w, !1), H = null);
    }
  }
  nr(() => {
    q = !0;
    const h = () => {
      J();
    };
    return window.addEventListener("focus", h), () => {
      q = !1, ++te, clearTimeout(ie), H == null || H.abort(), window.removeEventListener("focus", h);
    };
  });
  var F = Zo(), V = s(S(F), 2);
  It(V, 19, () => e(b), (h) => h.area || "default", (h, E, f) => {
    {
      let K = W(() => kn(i(), e(E), e(f) === 0 && e(U)));
      Ko(h, { get value() {
        return e(K);
      }, get options() {
        return e(E);
      }, get locked() {
        return a();
      }, get loading() {
        return e(w);
      }, get multiple() {
        return e(T);
      }, onchange: (ue) => G(e(E), ue) });
    }
  });
  var M = s(V, 2);
  {
    var se = (h) => {
      var E = Jo(), f = s(S(E));
      x(() => f.disabled = a() || e(w)), R("click", f, N), u(h, E);
    };
    k(M, (h) => {
      e(I).length && h(se);
    });
  }
  var be = s(M, 2), he = S(be);
  {
    var X = (h) => {
      var E = Wo();
      x(() => E.disabled = a() || e(w)), R("click", E, Y), u(h, E);
    };
    k(he, (h) => {
      (e(T) || e(I).length) && e(p) && h(X);
    });
  }
  var z = s(he, 2);
  {
    var $ = (h) => {
      var E = Yo();
      x(() => {
        A(E, "href", e(l).manageUrl), A(E, "aria-disabled", a() || e(w));
      }), R("click", E, (f) => {
        (a() || e(w)) && f.preventDefault();
      }), u(h, E);
    };
    k(z, (h) => {
      e(l).supported && e(l).manageUrl && h($);
    });
  }
  var xe = s(z, 2);
  {
    var Ve = (h) => {
      var E = Ho(), f = j(E, !0);
      x(() => {
        E.disabled = a() || e(w), C(f, e(w) ? "Refreshing…" : "Refresh choices");
      }), R("click", E, J), u(h, E);
    };
    k(xe, (h) => {
      e(l).refreshUrl && h(Ve);
    });
  }
  var Pe = s(be, 2);
  {
    var Ke = (h) => {
      var E = Go(), f = j(E, !0);
      x(() => C(f, e(B))), u(h, E);
    };
    k(Pe, (h) => {
      e(B) && h(Ke);
    });
  }
  Ye(F, (h) => r(d, h), () => e(d)), x(() => {
    A(F, "aria-label", e(T) ? "Page sidebars" : "Page sidebar"), A(F, "aria-busy", e(w));
  }), u(o, F), St();
}
kt(["click"]);
function Qo(o) {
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
function Sa(o) {
  const t = { title: "", description: "", socialTitle: "", socialDescription: "", socialImage: null, noIndex: !1 };
  if (!o || typeof o != "object" || Array.isArray(o)) return t;
  for (const a of ["title", "description", "socialTitle", "socialDescription"]) typeof o[a] == "string" && (t[a] = o[a]);
  t.noIndex = o.noIndex === !0;
  const i = o.socialImage;
  return t.socialImage = i && typeof i == "object" && !Array.isArray(i) && sr(i.src) && typeof i.alt == "string" ? { ...i } : null, t;
}
function Ta(o) {
  return Array.isArray(o) ? [...new Set(o.filter((t) => typeof t == "string" && /^[a-f0-9]{32}$/.test(t)))] : [];
}
const Ca = { name: "blog.posts", maxInstances: 10, pagesOnly: !0, defaultsForDocument({ document: o }) {
  let t = !1;
  return o.descendants((i) => {
    i.type.name === "dynamicBlock" && i.attrs.name === "blog.posts" && (t = !0);
  }), { showPagination: !t };
}, validateInstances: (o) => o.filter((t) => t.showPagination !== !1).length <= 1, help: "One feed can show pagination. Turn it off on the others to show a fixed selection.", label: "Blog posts", glyph: "▦", description: "A live list or grid of published posts", keywords: "blog posts feed query grid cards articles list", defaults: { layout: "grid", cardLayout: "theme", columns: 3, pageSize: 9, showPagination: !0, showImage: !0, showExcerpt: !0, showDate: !0 }, fields: [{ key: "layout", label: "Layout", type: "select", options: [{ value: "grid", label: "Grid" }, { value: "list", label: "List" }] }, { key: "cardLayout", label: "Card layout", type: "select", options: [{ value: "theme", label: "Theme default" }, { value: "equal", label: "Equal cards" }] }, { key: "columns", label: "Columns", type: "select", options: [{ value: 2, label: "Two" }, { value: 3, label: "Three" }] }, { key: "pageSize", label: "Posts to show", type: "number", min: 1, max: 24 }, { key: "showPagination", label: "Show pagination", type: "checkbox" }, { key: "showImage", label: "Show featured images", type: "checkbox" }, { key: "showExcerpt", label: "Show excerpts", type: "checkbox" }, { key: "showDate", label: "Show publication dates", type: "checkbox" }], renderPreview({ node: o, document: t }) {
  const i = { ...Ca.defaults, ...o.attrs.settings }, a = t.createElement("div");
  a.className = "blog-feed-editor-preview", a.dataset.layout = i.layout, a.style.setProperty("--feed-columns", String(i.columns)), a.setAttribute("aria-label", "Example post cards");
  const d = i.layout === "list" ? Math.min(3, i.pageSize) : Math.min(i.columns, i.pageSize);
  for (let b = 0; b < d; b++) {
    const T = t.createElement("div");
    if (T.className = "blog-feed-example-card", i.showImage) {
      const p = t.createElement("span");
      p.className = "blog-feed-example-image", p.textContent = "▧", p.setAttribute("aria-hidden", "true"), T.append(p);
    }
    const I = t.createElement("div");
    if (i.showDate) {
      const p = t.createElement("span");
      p.className = "blog-feed-example-date", p.textContent = "Publication date", I.append(p);
    }
    const D = t.createElement("strong");
    if (D.textContent = "Post title", I.append(D), i.showExcerpt) {
      const p = t.createElement("span");
      p.className = "blog-feed-example-excerpt", p.textContent = "A short introduction to the story.", I.append(p);
    }
    T.append(I), a.append(T);
  }
  const l = t.createElement("p");
  return l.className = "blog-feed-example-note", l.textContent = "Example layout · Preview shows your live published posts.", i.cardLayout === "equal" && (l.textContent += " Equal cards; theme styling is shown in Preview."), i.showPagination || (l.textContent += ` Limited to the latest ${i.pageSize} ${i.pageSize === 1 ? "post" : "posts"}; pagination is off.`), a.append(l), a;
} };
function $o(o = []) {
  return { ...Ca, defaults: { ...Ca.defaults, categoryId: null, tagId: null }, fields: [...Ca.fields, ...["category", "tag"].map((t) => ({ key: t + "Id", label: t === "category" ? "Category filter" : "Tag filter", type: "select", options: [{ value: null, label: "All " + (t === "category" ? "categories" : "tags") }, ...o.filter((i) => i.type === t).map((i) => ({ value: i.id, label: i.name }))] }))] };
}
function el(o = {}) {
  const t = $o(o.taxonomyTerms || []);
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
function Sn(o, t) {
  if (o === t) return !0;
  if (!o || !t || typeof o != "object" || typeof t != "object" || Array.isArray(o) !== Array.isArray(t)) return !1;
  const i = Object.keys(o);
  return i.length === Object.keys(t).length && i.every((a) => Object.hasOwn(t, a) && Sn(o[a], t[a]));
}
class tl {
  constructor({ read: t, send: i, reload: a, version: d, unsaved: l = !1, onSaving: b = () => {
  }, onSaved: T = () => {
  }, onError: I = () => {
  } }) {
    Object.assign(this, { read: t, send: i, reload: a, version: d, onSaving: b, onSaved: T, onError: I }), this.saved = l ? null : JSON.stringify(t()), this.running = null, this.blocked = !1, this.unconfirmed = null;
  }
  get dirty() {
    return this.unconfirmed !== null || JSON.stringify(this.read()) !== this.saved;
  }
  acceptCurrent() {
    this.saved = JSON.stringify(this.read());
  }
  flush() {
    return this.running ? this.running : (this.running = this.run().finally(() => {
      this.running = null;
    }), this.running);
  }
  async reconcile() {
    const t = this.unconfirmed;
    let i;
    try {
      i = await this.reload();
    } catch (a) {
      if (a.status !== 404 || this.version !== 0) throw a;
    }
    if (!i || i.version === this.version) {
      this.unconfirmed = null, this.dirty || this.onSaved(i, this.read());
      return;
    }
    if (i.version !== this.version + 1 || !Object.keys(t).every((a) => Sn(i[a], t[a])))
      throw Object.assign(new Error("The saved draft changed. Review it before saving again."), { status: 409 });
    this.version = i.version, this.saved = JSON.stringify(t), this.unconfirmed = null, this.onSaved(i, t);
  }
  async run() {
    if (this.blocked) throw new Error("Resolve the conflict before saving.");
    for (; this.dirty; ) {
      this.onSaving();
      try {
        if (this.unconfirmed && this.reload) {
          if (await this.reconcile(), !this.dirty) return;
          this.onSaving();
        }
        const t = structuredClone(this.read()), i = JSON.stringify(t);
        this.unconfirmed = t;
        const a = await this.send({ ...t, version: this.version });
        this.unconfirmed = null, this.version = a.version, this.saved = i, this.onSaved(a, t);
      } catch (t) {
        throw (t.status === 409 || t.status === 404) && (this.blocked = !0), this.onError(t), t;
      }
    }
  }
}
const hn = (o) => o + ":copy:";
function al() {
  let o = null;
  const t = (a) => !!(a != null && a.key) && localStorage.getItem(a.key) === a.raw;
  function i(a) {
    t(a) && localStorage.removeItem(a.key), a === o && (o = null);
  }
  return { list(a, d) {
    const l = Array.from({ length: localStorage.length }, (T, I) => localStorage.key(I)), b = [];
    for (const T of l) {
      if (!T || ![a, d].some((D) => T === D || T.startsWith(hn(D)))) continue;
      const I = localStorage.getItem(T);
      if (I)
        try {
          const D = JSON.parse(I);
          D && typeof D == "object" && b.push({ ...D, key: T, raw: I });
        } catch {
        }
    }
    return b.sort((T, I) => (Date.parse(I.time) || 0) - (Date.parse(T.time) || 0));
  }, save(a, d) {
    const l = JSON.stringify(d);
    if ((o == null ? void 0 : o.scope) === a && o.serialized === l && t(o)) return;
    const b = Array.from(crypto.getRandomValues(new Uint32Array(4)), (p) => p.toString(16).padStart(8, "0")).join(""), T = { scope: a, serialized: l, key: hn(a) + b, raw: JSON.stringify({ ...d, time: (/* @__PURE__ */ new Date()).toISOString() }) }, { key: I } = T;
    localStorage.setItem(I, T.raw);
    const D = o;
    o = T, i(D);
  }, clear() {
    i(o);
  }, discard: i, has: t, release() {
    const a = o;
    return o = null, a ? { ...JSON.parse(a.raw), key: a.key, raw: a.raw } : null;
  } };
}
function rl(o, { pageId: t, savedVersion: i, isPost: a, page: d }) {
  var T;
  const { draft: l } = o;
  if (typeof o.id != "string" || !/^[a-f0-9]{32}$/.test(o.id) || i > 0 && o.id !== t || ((T = l == null ? void 0 : l.document) == null ? void 0 : T.version) !== 1 || typeof l.title != "string" || typeof l.slug != "string" || l.showTitle !== void 0 && typeof l.showTitle != "boolean" || l.showDate !== void 0 && typeof l.showDate != "boolean" || a && l.excerpt !== void 0 && typeof l.excerpt != "string" || a && l.featuredImage != null && (typeof l.featuredImage != "object" || Array.isArray(l.featuredImage) || !sr(l.featuredImage.src) || typeof l.featuredImage.alt != "string"))
    return null;
  const b = { title: l.title, slug: l.slug, document: l.document, showTitle: l.showTitle ?? !0, showDate: l.showDate ?? !0, seo: Sa(l.seo ?? d.seo), ...a ? { excerpt: l.excerpt ?? "", featuredImage: l.featuredImage ?? null, taxonomyIds: Ta(l.taxonomyIds ?? d.taxonomyIds), reading: l.reading ?? d.reading ?? { seriesId: null, showToc: !1 } } : { sidebar: gt(l.sidebar ?? d.sidebar) } };
  return { ...o, draft: b };
}
const nl = "Could not reach the server. Your writing is still in this tab. Check your connection and retry.", sl = "Your session may have expired. Keep this tab open and sign in again in another tab.";
function il({ csrf: o, contentLabel: t, pageId: i, fetch: a = (...d) => fetch(...d) }) {
  async function d(T, I, D, p = "Could not save. Check your connection and try again.") {
    const U = await a(T, { method: I, credentials: "same-origin", headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-Token": o }, body: D === void 0 ? void 0 : JSON.stringify(D) }).catch(() => {
      throw new Error(nl);
    }), w = await U.json().catch(() => null);
    if (!U.ok || U.redirected) {
      const B = U.redirected || U.status === 401 || U.status === 403 ? sl : (w == null ? void 0 : w.message) || (w == null ? void 0 : w.detail) || p;
      throw Object.assign(new Error(B), { status: U.status, draftChanged: (w == null ? void 0 : w.draftChanged) === !0, scheduleConflict: (w == null ? void 0 : w.code) === "schedule_conflict", schedule: (w == null ? void 0 : w.schedule) ?? null });
    }
    return w;
  }
  async function l(T, I, D) {
    const p = await d(T, I, D);
    if (!p || typeof p != "object" || Array.isArray(p))
      throw new Error("The server returned unreadable settings. Please retry.");
    return p;
  }
  async function b(T, I, D) {
    const p = await d(T, I, D);
    if (!ol(p, i()))
      throw new Error("The server returned an unreadable " + t + " response. Your writing is still in this tab. Please retry.");
    return p;
  }
  return { json: d, metadata: l, draft: b };
}
function ol(o, t) {
  return !!o && !Array.isArray(o) && o.id === t && Number.isSafeInteger(o.version) && o.version >= 1 && typeof o.title == "string" && typeof o.slug == "string" && ["draft", "published"].includes(o.status) && typeof o.hasUnpublishedChanges == "boolean" && (o.publishedSlug === null || typeof o.publishedSlug == "string");
}
const Tn = "cms89.editor.settings";
function ll() {
  try {
    return globalThis.localStorage.getItem(Tn) !== "hidden";
  } catch {
    return !0;
  }
}
function pn(o) {
  try {
    globalThis.localStorage.setItem(Tn, o ? "shown" : "hidden");
  } catch {
  }
}
var cl = v('<button type="button" class="button button-secondary button-small">Exit focus</button>'), ul = v('<a class="back-link"><span aria-hidden="true">←</span> </a>'), dl = v('<button type="button" class="text-link editor-menu-link"> </button>'), vl = v('<a class="text-link editor-menu-link">Add to site menu</a>'), fl = v('<button type="button" class="button button-secondary button-small"> </button>'), gl = v("<a>History</a>"), bl = v('<a target="_blank" rel="noopener noreferrer"> </a>'), hl = v('<button type="button">Focus</button>'), pl = v('<details class="editor-actions-menu publish-options"><summary class="button button-small" aria-label="More publishing options"><span aria-hidden="true">▾</span></summary> <div class="editor-actions-menu-items"><button type="button"> </button> <button type="button">Share a preview link</button></div></details>'), ml = v('<div><button type="button" class="button button-small"> </button> <!></div>'), yl = v('<a class="button button-small" target="_blank" rel="noopener noreferrer"> </a>'), _l = v('<section class="editor-home-setup svelte-19qm393" aria-label="Homepage setup"><p class="svelte-19qm393">No homepage is chosen yet. Choose this page as your homepage in Homepage & menu.</p> <a class="button button-secondary button-small">Use as homepage</a></section>'), wl = v('<button type="button" class="button button-secondary button-small">Retry save</button>'), kl = v("<a>Reload latest version</a>"), xl = v('<div><!><button type="button" class="button button-secondary button-small">Download local copy</button><!></div>'), Sl = v('<div class="editor-error" role="alert"><strong> </strong><p> </p> <!></div>'), Tl = v('<p class="editor-error">Browser recovery is unavailable. Keep this tab open until the draft is saved.</p>'), Cl = v('<p class="settings-note" role="status">Editorial review is unavailable for this draft.</p>'), Il = v('<div class="document-kicker"><span class="status-dot"></span> </div> <label class="sr-only"> </label> <textarea class="document-title" rows="1" maxlength="200"></textarea>', 1), Pl = v('<button class="text-link" type="button">Settings &amp; outline</button>'), El = v('<button class="text-link" type="button">Keyboard shortcuts</button>'), Al = v('<div class="writing-footer"><span> <span>·</span> </span> <!></div>'), Rl = v('<button type="button">☷</button>'), Dl = v('<p class="settings-note">There are unpublished changes.</p>'), Ul = v('<img class="featured-image-preview"/> <label>Alternative text</label> <input class="featured-image-alt" maxlength="500" placeholder="Describe the image, or leave empty for decoration"/>', 1), Ol = v('<button class="text-link danger-text" type="button">Remove featured image</button>'), Ll = v(`<details class="settings-section featured-image-settings"><summary>Featured image and excerpt</summary> <!> <div class="featured-image-actions"><button class="button button-secondary button-small" type="button"> </button><!></div> <p class="microcopy">Used as the post header and its thumbnail in blog cards. Choose an existing library image
                            or upload one to reuse.</p> <label>Excerpt</label> <textarea class="post-excerpt" rows="4" maxlength="500" placeholder="A short introduction to your post"></textarea> <p class="microcopy">Shown in the blog listing. Leave it empty to use a short summary of your content.</p></details>`), jl = v('<label class="page-display-option"><input type="checkbox"/> <span>Minor correction · keep the current date when publishing now</span></label>'), Nl = v('<button class="text-link danger-text unpublish-button" type="button"> </button>'), zl = v('<section class="settings-section"><span><span class="status-dot"></span> </span> <!> <label> </label><div class="document-slug"><span> </span><input maxlength="160"/></div> <p class="microcopy"> </p> <p class="microcopy">Saving keeps changes in your draft. Publishing updates the website.</p></section> <!> <!> <!> <!> <details class="settings-section"><summary>Display</summary> <label class="page-display-option"><input type="checkbox"/><span> </span></label> <label class="page-display-option"><input type="checkbox"/><span>Show publication date</span></label> <!> <p class="microcopy"> </p></details> <!> <!>', 1), Bl = v('<p role="status">Preparing your preview…</p>'), Ml = v('<div><p role="alert"> </p><button class="button button-secondary button-small" type="button">Retry preview</button></div>'), ql = v('<iframe sandbox="allow-same-origin"></iframe>'), Fl = v('<div class="preview-frame-wrap"><!></div>'), Vl = v('<div><div class="editor-topbar"><div class="editor-context"><!> <span role="status"><span class="status-dot"></span> </span> <!> <!></div> <div class="editor-top-actions"><button type="button" class="button button-secondary button-small">Save draft</button> <button type="button" class="button button-secondary button-small">Preview</button> <!> <details class="editor-actions-menu"><summary class="button button-secondary button-small" aria-label="More editor actions">More <span aria-hidden="true">⋯</span></summary> <div class="editor-actions-menu-items"><button type="button">Document settings</button> <button type="button">Keyboard shortcuts</button> <!> <!> <!></div></details> <!></div></div> <!> <!> <!> <!> <!> <div><!> <!></div> <dialog class="writing-shortcuts" aria-label="Keyboard shortcuts"><h2>Keyboard shortcuts</h2> <p><kbd>/</kbd> Insert a block</p><p><kbd>:</kbd> Add an emoji</p> <p><kbd>Ctrl / ⌘ B</kbd> Make it bold</p><p><kbd>Ctrl / ⌘ Z</kbd> Undo a change</p> <p><kbd>Ctrl / ⌘ S</kbd> Save draft</p> <button type="button" class="button button-secondary button-small">Close</button></dialog> <!> <!> <!> <!> <dialog class="rich-preview-dialog"><div class="rich-preview-toolbar"><div><strong> </strong><small>Draft content · only visible to you</small></div><div class="preview-size-controls"><button type="button">Desktop</button><button type="button">Mobile</button></div><button type="button" class="icon-button" aria-label="Close preview">×</button></div> <!></dialog> <!></div>');
function $l(o, t) {
  const i = $t();
  xt(t, !0);
  const a = Xt(() => t.config), d = a.contentType === "post", l = d ? "post" : "page", b = d ? "Post" : "Page", T = Js(a), I = a.galleryItemUrl ? (n, c) => T.gallery(n, c) : null, D = Qo(a);
  let p = y(a.taxonomyTerms || []), U = y(a.seriesOptions || []), w = y(0);
  const B = el(a);
  let q;
  const te = i + "-title", H = i + "-slug", ie = i + "-excerpt";
  let G = y(pt(a.page.title)), P = y(pt(a.page.slug)), Y = y(pt(a.page.excerpt ?? "")), N = y(a.page.featuredImage ?? null), re = y(!1), ce = y(!1), J = y(Sa(a.page.seo)), F = y(gt(a.page.sidebar)), V = y(Ta(a.page.taxonomyIds)), M = y(a.page.reading || { seriesId: null, showToc: !1 }), se = y(pt(a.page.showTitle ?? !0)), be = y(!1), he = y(pt(a.page.showDate ?? !0)), X = y(a.page.document), z = y(pt(a.page.status)), $ = y(pt(a.homepageSetupUrl ?? null)), xe = y({ id: a.page.id, schedule: a.initialSchedule ?? null }), Ve = y(0), Pe = y(!1), Ke = y(null), h = y(void 0), E = y(null), f = y(null), K = y(null), ue = y(null), Ge = y(null), Je = y(!1), ot = y(null), st = y(pt(a.page.publishedSlug)), et = y(pt(a.page.hasUnpublishedChanges)), de = y(pt(a.page.version)), ye = y(""), Q = y(!1), Oe = y(!1), Ze = y(!1), pe = y(!1), Ee = y(""), O = y(null), ve = y([]), fe = y(null), Le = y(!1), $e = y(!0), qe = y(!1), bt, ht, Ut = y(null), lt, Pt = y(0), Ot = y(0), _ = y(window.innerWidth <= 950), ne = y(!1), De = y(!1), Ae = y(pt(ll()));
  const dt = W(() => !e(qe) && (e(_) ? e(ne) : e(Ae)));
  let vt = y(!1), Et = y([]), ct = y(0), g = y(null), L = y(null), me = y(!1), Ue = y(""), Te = y(""), Fe = y("desktop"), Ne = y(!1), oe = y(null), it, Tt = y(null), mt, ze, ge, Kt, Bt, ea = !1, _e = y(pt(a.page.id)), yt = W(() => {
    var n;
    return ((n = e(xe)) == null ? void 0 : n.id) === e(_e) ? e(xe).schedule : null;
  }), da = W(() => {
    var n;
    return { scheduled: e(z) === "published" ? "Published · update scheduled" : "Scheduled", paused: "Schedule paused", failed: "Schedule failed", processing: "Publishing scheduled draft" }[(n = e(yt)) == null ? void 0 : n.status];
  }), va = W(() => a.reviewUrl && e(ot) !== e(_e));
  const fa = a.listLabel || (d ? "Posts" : "Pages"), Se = W(() => e(z) === "published" && e(st) ? (a.publicBase || "/") + (a.isHomepage ? "" : e(st)) : null), at = W(() => e(ye) || (e(de) === 0 ? "New draft" : e(z) !== "published" ? "Draft saved" : e(et) ? "Draft saved · Live version unchanged" : "Live version up to date")), Jt = W(() => e(z) !== "published" || e(et) || e(Q) || !!e(yt)), ir = W(() => {
    var n;
    return (n = a.menuSetupUrl) == null ? void 0 : n.replace(a.page.id, e(_e));
  }), Mt = al(), or = a.recoveryKey.slice(0, a.recoveryKey.lastIndexOf(":") + 1), lr = or + "new", Ra = () => e(de) > 0 ? or + e(_e) : a.recoveryKey;
  let Lt = a.page.version === 0, ga = !1;
  const Wt = () => ({ title: e(G), slug: e(P), document: e(X), showTitle: e(se), showDate: e(he), seo: e(J), ...d ? { excerpt: e(Y), featuredImage: e(N), taxonomyIds: e(V), reading: e(M) } : { sidebar: e(F) } }), ba = (n = "") => a.saveUrl.replace(a.page.id, e(_e)) + n, cr = () => a.editUrl.replace(a.page.id, e(_e)), Ce = W(() => e(Ze) || e(Pe) || !!e(O));
  function Cn() {
    const n = new URL(a.historyUrl.replace(a.page.id, e(_e)), window.location.href);
    return (window.location.hash === "#publication" || e(vt)) && n.searchParams.set("back[panel]", "publication"), n.pathname + n.search;
  }
  function In() {
    it && (it.style.height = "auto", it.style.height = it.scrollHeight + "px");
  }
  ca(() => {
    e(G), e(Ot), requestAnimationFrame(In);
  });
  const Da = il({ csrf: a.csrf, contentLabel: l, pageId: () => e(_e) }), Pn = Da.json, Ua = Da.metadata, ha = Da.draft;
  function Oa() {
    var c, m;
    const n = Wt();
    try {
      const Z = (c = e(fe)) == null ? void 0 : c.source;
      return Z && JSON.stringify(n) === JSON.stringify(Z.draft) && Mt.has(Z) ? (Mt.clear(), !0) : (Mt.save(Ra(), { id: e(_e), suggestSlug: Lt, version: ((m = e(fe)) == null ? void 0 : m.version) ?? (ge == null ? void 0 : ge.version) ?? e(de), draft: n }), !0);
    } catch {
      return r($e, !1), !1;
    }
  }
  function ur() {
    try {
      Mt.clear();
    } catch {
      r($e, !1);
    }
  }
  function La(n) {
    try {
      Mt.discard(n);
    } catch {
      r($e, !1);
    }
  }
  function pa() {
    if (e(de) === 0) return;
    const n = new URL(cr(), window.location.href);
    n.hash = window.location.hash, n.href !== window.location.href && history.replaceState(history.state, "", n), window.document.title = "Edit " + l + " · CMS89";
    const c = window.document.querySelector('.breadcrumbs [aria-current="page"]');
    c && (c.textContent = "Edit " + l);
  }
  function rt() {
    !ge || e(O) || (r(Q, ge.dirty, !0), e(Q) ? (Oa(), r(ye, e(fe) ? "Reviewing local draft · autosave paused" : "Unsaved changes", !0), clearTimeout(Bt), !e(pe) && !e(fe) && (Bt = setTimeout(() => At().catch(() => {
    }), 1100))) : (r(fe, null), ur(), r(ye, "")));
  }
  async function At() {
    if (clearTimeout(Bt), !(!ge || e(O)))
      return ge.flush();
  }
  async function En(n) {
    if (n.defaultPrevented || n.button !== 0 || n.ctrlKey || n.metaKey || n.shiftKey || n.altKey) return;
    if (ea) {
      n.preventDefault();
      return;
    }
    if (!ge || !ge.dirty && !ge.running || e(Ce) || e(pe) || e(fe) || e(w)) return;
    n.preventDefault();
    const c = n.currentTarget.href;
    ea = !0;
    try {
      await At(), ga || window.location.assign(c);
    } catch {
    } finally {
      ea = !1;
    }
  }
  async function An(n, c) {
    ka(w);
    try {
      return await D.create(n, c);
    } finally {
      ka(w, -1);
    }
  }
  function Rn(n) {
    return new Intl.DateTimeFormat(void 0, { timeZone: a.publishingTimezone || "UTC", dateStyle: "medium", timeStyle: "short" }).format(new Date(n));
  }
  function ja(n) {
    r(xe, { id: e(_e), schedule: n });
  }
  async function dr(n, c, m = "") {
    r(Ke, { action: n, schedule: c, message: m }), await wt(), e(h).open || e(h).showModal();
  }
  function vr(n) {
    e(yt) ? dr(n, e(yt)) : fr(n);
  }
  function Dn() {
    const { action: n, schedule: c } = e(Ke);
    e(h).close(), fr(n, c.revision);
  }
  async function fr(n, c = null) {
    var Z, ae, Ie;
    if (e(Ce) || e(fe) || e(pe) || e(w)) return;
    const m = window.document.activeElement === e(E);
    r(Ze, !0), (Z = e(oe)) == null || Z.setEditable(!1, !1), r(Ee, "");
    try {
      if (await At(), ge.version === 0) throw new Error("Write a title or some content and save the draft first.");
      const ee = { version: ge.version };
      d && n === "publish" && e(be) && (ee.minor = !0), a.publicationUrl && (ee.scheduleRevision = c);
      const le = await ha(ba("/" + n), "POST", ee);
      ge.version = r(de, le.version, !0), r(be, !1), r(z, le.status, !0), r(et, le.hasUnpublishedChanges, !0), r(st, le.publishedSlug, !0), n === "publish" && (Lt = !1), r($, le.homepageSetupUrl ?? null, !0), ja(null), ka(Ve), r(ye, n === "publish" ? "Published. Your website is up to date." : "Unpublished. Your draft is kept.", !0), n === "publish" && m && (await wt(), window.document.activeElement === window.document.body && ((ae = e(ue)) == null || ae.focus({ preventScroll: !0 })));
    } catch (ee) {
      ee.scheduleConflict ? (ja(ee.schedule), ka(Ve), ee.schedule ? dr(n, ee.schedule, ee.message) : r(Ee, ee.message, !0)) : (r(Ee, ee.message, !0), ee.status === 409 && (r(pe, !0), ge.blocked = !0));
    } finally {
      r(Ze, !1), (Ie = e(oe)) == null || Ie.setEditable(!e(O), !1);
    }
  }
  function Un(n) {
    var c;
    r(Pe, n, !0), (c = e(oe)) == null || c.setEditable(!n && !e(O), !1);
  }
  async function On(n, c) {
    var Re;
    const m = () => e(oe) && !e(Ce) && !e(Q) && !e(pe) && e(de) === c;
    if (!m()) return null;
    const { status: Z, passage: ae } = ro(e(oe).state.doc, n, e(G), e(Y));
    if (!ae) return Z;
    const { field: Ie, from: ee, to: le } = ae;
    if (Ie === "body" || Ie === "node") {
      e(oe).view.focus();
      const je = e(oe).chain();
      Ie === "body" ? je.setTextSelection({ from: ee, to: le }) : je.setNodeSelection(ee), je.scrollIntoView().run();
    } else {
      if (Ie === "excerpt") {
        await jt();
        const We = (Re = e(Tt)) == null ? void 0 : Re.closest("details");
        We && (We.open = !0);
      }
      if (!m()) return null;
      const je = Ie === "title" ? it : e(Tt);
      je == null || je.focus(), je == null || je.setSelectionRange(ee, le);
    }
    return Z;
  }
  async function gr() {
    if (await At(), !(ge != null && ge.version)) throw new Error("Write a title or some content and save the draft first.");
    return ge.version;
  }
  async function br() {
    var n;
    bt.open = !1, r(qe, !e(qe)), await wt(), (n = e(qe) ? e(Ut) : ht) == null || n.focus({ preventScroll: !0 });
  }
  function Ln() {
    r(_, window.innerWidth <= 950), e(_) || r(ne, !1);
  }
  function Na() {
    e(_) ? r(ne, !1) : (r(Ae, !1), pn(!1)), r(vt, !1);
  }
  async function jt(n = !1, c = null) {
    var ae;
    bt.open && ht.focus({ preventScroll: !0 }), bt.open = !1, (ae = e(f)) != null && ae.open && (e(f).querySelector("summary").focus({ preventScroll: !0 }), e(f).open = !1), e(_) ? r(ne, !0) : (r(Ae, !0), n || pn(!0)), r(De, !1), r(vt, n, !0), r(qe, !1), await wt();
    const m = q == null ? void 0 : q.querySelector(n ? ".publication-panel" : ".writing-settings"), Z = n ? m == null ? void 0 : m.querySelector("details") : null;
    Z && (Z.open = !0), (n || !e(_)) && (m == null || m.focus({ preventScroll: !0 })), n && (m == null || m.scrollIntoView({ block: "nearest" })), c && r(K, { field: c });
  }
  async function jn(n) {
    if (e(_) && (Na(), await wt()), !e(oe) || e(oe).isDestroyed) return;
    e(oe).commands.focus(n + 1, { scrollIntoView: !1 });
    const c = e(Pt) + q.querySelector(".editor-toolbars").offsetHeight + 16, m = e(oe).view.nodeDOM(n);
    m && window.scrollBy(0, m.getBoundingClientRect().top - c);
  }
  function hr() {
    ze == null || ze.abort(), ze = null, r(me, !1), r(Ne, !1), mt.open && mt.close();
  }
  async function pr() {
    ze == null || ze.abort();
    const n = new AbortController(), c = () => ze === n && mt.open;
    ze = n, r(me, !0), r(Ne, !0), r(Ue, ""), r(Te, ""), mt.open || mt.showModal();
    try {
      const m = await fetch(a.previewUrl, { method: "POST", credentials: "same-origin", signal: n.signal, headers: { "Content-Type": "application/json", "X-CSRF-Token": a.csrf }, body: JSON.stringify({ title: e(G), document: e(X), showTitle: e(se), showDate: e(he), seo: e(J), ...!d && e(de) > 0 ? { pageId: e(_e) } : {}, ...d ? { excerpt: e(Y), featuredImage: e(N), taxonomyIds: e(V), reading: e(M), ...e(de) > 0 ? { postId: e(_e), slug: e(P), minor: e(be) } : {} } : { sidebar: e(F) } }) });
      if (!c()) return;
      if (!m.ok || m.redirected) throw new Error("Preview could not be loaded.");
      const Z = await m.text();
      c() && r(Ue, Z, !0);
    } catch {
      c() && r(Te, "Preview could not be loaded. Your draft is still here.");
    } finally {
      c() && (r(Ne, !1), ze = null);
    }
  }
  function za(n) {
    const c = e(oe).schema.nodeFromJSON(n.document);
    if (e(oe).chain().setMeta("skipTrailingNode", !0).setContent(c).run(), !e(oe).state.doc.eq(c))
      throw new Error("This document cannot be restored with the current blocks. Download the local copy to keep your changes.");
    r(G, n.title, !0), r(P, n.slug, !0), d ? (r(Y, n.excerpt ?? "", !0), r(N, n.featuredImage ?? null), r(V, Ta(n.taxonomyIds)), r(M, n.reading ?? { seriesId: null, showToc: !1 })) : r(F, gt(n.sidebar)), r(J, Sa(n.seo)), r(se, n.showTitle ?? !0, !0), r(he, n.showDate ?? !0, !0);
    const { doc: m, plugins: Z } = e(oe).state;
    e(oe).view.updateState(Ys.create({ doc: m, plugins: Z })), r(X, un(e(oe)));
  }
  async function mr(n) {
    if (!(n === e(_e) || e(de) > 0)) {
      r(_e, n, !0);
      try {
        const c = await ha(ba(), "GET");
        za(c), ge.acceptCurrent(), ge.version = r(de, c.version, !0), r(be, !1), r(z, c.status, !0), r(st, c.publishedSlug, !0), r(et, c.hasUnpublishedChanges, !0), Lt = !1;
      } catch (c) {
        if (c.status !== 404)
          throw r(_e, a.page.id, !0), c;
      }
    }
  }
  function yr(n) {
    return { ...e(oe).schema.nodeFromJSON(n).toJSON(), version: 1 };
  }
  function Nn(n) {
    const c = rl(n, { pageId: e(_e), savedVersion: e(de), isPost: d, page: a.page });
    if (!c) return null;
    try {
      return c.draft.document = yr(c.draft.document), c;
    } catch {
      return null;
    }
  }
  function ta() {
    try {
      const n = ge.saved;
      r(ve, Mt.list(Ra(), lr).map(Nn).filter((c) => c ? c.id !== e(_e) || JSON.stringify(c.draft) !== n ? !0 : (La(c), !1) : !1));
    } catch {
      r($e, !1);
    }
  }
  function ma(n) {
    var c;
    r(O, n), r(Ee, ""), (c = e(oe)) == null || c.setEditable(!n, !1);
  }
  async function Ba() {
    var n;
    if (await wt(), e(O)) {
      const c = q == null ? void 0 : q.querySelector('[aria-label="Local draft recovery"]');
      (n = (c == null ? void 0 : c.querySelector("select")) ?? (c == null ? void 0 : c.querySelector("button"))) == null || n.focus();
    } else it == null || it.focus();
  }
  function Ma(n = !1) {
    ta(), ma(e(ve)[0] ?? null), n && Ba();
  }
  function _r() {
    ma(null), rt(), Ba();
  }
  async function zn() {
    if (!e(O) || e(Le)) return;
    const n = e(O);
    r(Le, !0);
    try {
      await mr(n.id), za(n.draft), r(fe, { version: n.version ?? 0, source: n }), Lt = e(de) === 0 && (n.suggestSlug ?? (!e(P) || e(P) === tr(e(G)))), _r(), pa(), e(Q) || ta();
    } catch (c) {
      e(de) === 0 ? r(_e, a.page.id, !0) : (pa(), r(ve, e(ve).filter((m) => m.id === e(_e)))), r(Ee, c.message, !0);
    } finally {
      r(Le, !1);
    }
  }
  function Bn() {
    const n = structuredClone(Wt());
    r(O, e(fe).source);
    try {
      za(ge.saved === null ? Kt : JSON.parse(ge.saved));
    } catch (Z) {
      r(O, null), r(Ee, Z.message, !0);
      return;
    }
    const m = { ...Mt.release() ?? e(fe).source, id: e(_e), version: e(fe).version, draft: n };
    r(fe, null), ge.unconfirmed = null, e(de) === 0 && (r(_e, a.page.id, !0), Lt = !0), r(Q, !1), ma(m), ta(), r(ve, [m, ...e(ve).filter((Z) => Z.key !== m.key)]), r(ye, e(de) ? "Viewing saved version" : "", !0), Ba();
  }
  async function Mn() {
    if (!e(O) || e(Le)) return;
    const n = e(O);
    r(Le, !0);
    try {
      await mr(n.id), e(de) === 0 && r(_e, a.page.id, !0), La(n), pa(), Ma(!0), r(ye, ""), !e(O) && ge.dirty && rt();
    } catch (c) {
      r(Ee, c.message, !0);
    } finally {
      r(Le, !1);
    }
  }
  function wr() {
    var ae;
    const n = ((ae = e(O)) == null ? void 0 : ae.draft) ?? Wt(), c = new Blob([JSON.stringify(n, null, 2)], { type: "application/json" }), m = URL.createObjectURL(c), Z = window.document.createElement("a");
    Z.href = m, Z.download = (n.slug || l + "-draft") + ".json", Z.click(), setTimeout(() => URL.revokeObjectURL(m), 1e3);
  }
  function qn(n) {
    r(oe, n), r(X, un(n));
    const c = e(de) === 0 && e(G).trim() !== "";
    c && (Lt && e(P) === "" && r(P, tr(e(G)), !0), Kt = structuredClone(Wt())), ge = new tl({ read: Wt, version: e(de), unsaved: c, send: (m) => ha(ba(), "PUT", m), reload: async () => {
      const m = await ha(ba(), "GET");
      return { ...m, document: yr(m.document) };
    }, onSaving: () => {
      r(Oe, !0), r(ye, "Saving draft…"), r(Ee, "");
    }, onSaved: (m, Z) => {
      var Ie;
      if (ga) return;
      if (r(Oe, !1), !m) {
        rt();
        return;
      }
      const ae = (Ie = e(fe)) == null ? void 0 : Ie.source;
      r(fe, null), ae && La(ae), r(de, m.version, !0), r(z, m.status, !0), r(et, m.hasUnpublishedChanges, !0), r(st, m.publishedSlug, !0), JSON.stringify(Wt()) === JSON.stringify(Z) && (r(G, m.title, !0), r(P, m.slug, !0), d && (r(Y, m.excerpt ?? e(Y), !0), r(N, m.featuredImage ?? null), r(V, Ta(m.taxonomyIds ?? e(V)))), r(J, Sa(m.seo ?? e(J))), d || r(F, gt(m.sidebar ?? e(F))), r(se, m.showTitle ?? e(se), !0), r(he, m.showDate ?? e(he), !0), ge.acceptCurrent(), ur()), r(Q, ge.dirty, !0), r(ye, e(Q) ? "Saving latest changes…" : "", !0), pa(), e(Q) && Oa(), (ae || e(ve).length) && ta();
    }, onError: (m) => {
      if (ga) return;
      r(Oe, !1), r(Q, ge.dirty, !0), r(pe, ge.blocked, !0), r(Ee, m.message, !0);
      const Z = Oa();
      r(ye, e(pe) ? Z ? "Conflict — draft kept locally" : "Conflict — draft kept in this tab" : "Not saved — retry when connected", !0);
    } }), Ma(), c && rt();
  }
  function Fn(n, c) {
    r(X, n), r(ct, c.words, !0), r(Et, c.outline), rt();
  }
  nr(() => {
    const n = (ae) => {
      (ge != null && ge.dirty || e(Oe) || e(Ze) || e(Pe) || e(w)) && (ae.preventDefault(), ae.returnValue = "");
    }, c = () => {
      !e(pe) && !e(fe) && At().catch(() => {
      });
    }, m = (ae) => {
      var Ie, ee;
      !ge || e(O) || e(fe) || e(Q) || e(Oe) || e(Le) || (ae.key === null || (Ie = ae.key) != null && Ie.startsWith(Ra()) || (ee = ae.key) != null && ee.startsWith(lr)) && ta();
    }, Z = (ae) => {
      if (ae.isComposing || ae.keyCode === 229 || ae.defaultPrevented) return;
      const Ie = [bt, e(f)].find((ee) => (ee == null ? void 0 : ee.open) && ee.contains(ae.target));
      ae.key === "Escape" && Ie ? (ae.preventDefault(), Ie.open = !1, Ie.querySelector("summary").focus()) : (ae.ctrlKey || ae.metaKey) && ae.key.toLowerCase() === "s" && (ae.preventDefault(), At().catch(() => {
      }));
    };
    return window.addEventListener("beforeunload", n), window.addEventListener("online", c), window.addEventListener("storage", m), q.addEventListener("keydown", Z), a.publicationUrl && window.location.hash === "#publication" && jt(!0), () => {
      ga = !0, ze == null || ze.abort(), ze = null, clearTimeout(Bt), window.removeEventListener("beforeunload", n), window.removeEventListener("online", c), window.removeEventListener("storage", m), q.removeEventListener("keydown", Z);
    };
  });
  var aa = Vl();
  Qt("resize", Ws, Ln);
  let kr, xr;
  var qa = S(aa), Sr = S(qa), Tr = S(Sr);
  {
    var Vn = (n) => {
      var c = cl();
      Ye(c, (m) => r(Ut, m), () => e(Ut)), R("click", c, br), u(n, c);
    }, Kn = (n) => {
      var c = ul(), m = s(S(c));
      x(() => {
        A(c, "href", a.listUrl), A(c, "aria-label", "Back to " + fa), C(m, ` ${fa ?? ""}`);
      }), R("click", c, En), u(n, c);
    };
    k(Tr, (n) => {
      e(qe) ? n(Vn) : n(Kn, -1);
    });
  }
  var Fa = s(Tr, 2);
  let Cr;
  var Jn = s(S(Fa), 1, !0), Ir = s(Fa, 2);
  {
    var Wn = (n) => {
      var c = dl(), m = j(c, !0);
      x((Z) => C(m, Z), [() => e(da) + (e(yt).status === "scheduled" ? " · " + Rn(e(yt).at) : "")]), R("click", c, () => jt(!0)), u(n, c);
    };
    k(Ir, (n) => {
      e(yt) && !e(qe) && n(Wn);
    });
  }
  var Yn = s(Ir, 2);
  {
    var Hn = (n) => {
      var c = vl();
      x(() => A(c, "href", e(ir))), u(n, c);
    };
    k(Yn, (n) => {
      e(Se) && e(ir) && !e(qe) && n(Hn);
    });
  }
  var Gn = s(Sr, 2), Va = S(Gn), Ka = s(Va, 2), Pr = s(Ka, 2);
  {
    var Zn = (n) => {
      var c = fl(), m = j(c, !0);
      x(() => {
        c.disabled = e(Ce) || !e(oe) || e(fe) || e(pe) || e(w) > 0 || e(Je), C(m, e(Je) ? "Reviewing…" : "Review draft");
      }), R("click", c, () => {
        var Z;
        return (Z = e(Ge)) == null ? void 0 : Z.run();
      }), u(n, c);
    };
    k(Pr, (n) => {
      e(va) && n(Zn);
    });
  }
  var ya = s(Pr, 2), Er = S(ya);
  Ye(Er, (n) => ht = n, () => ht);
  var Xn = s(Er, 2), Ja = S(Xn), Ar = s(Ja, 2), Rr = s(Ar, 2);
  {
    var Qn = (n) => {
      var c = gl();
      x((m) => A(c, "href", m), [() => Cn()]), u(n, c);
    };
    k(Rr, (n) => {
      e(de) > 0 && a.historyUrl && n(Qn);
    });
  }
  var Dr = s(Rr, 2);
  {
    var $n = (n) => {
      var c = bl(), m = j(c);
      x(() => {
        A(c, "href", e(Se)), C(m, `View live ${l} ↗`);
      }), u(n, c);
    };
    k(Dr, (n) => {
      e(Se) && e(Jt) && n($n);
    });
  }
  var es = s(Dr, 2);
  {
    var ts = (n) => {
      var c = hl();
      x(() => c.disabled = e(Ce)), R("click", c, br), u(n, c);
    };
    k(es, (n) => {
      e(qe) || n(ts);
    });
  }
  Ye(ya, (n) => bt = n, () => bt);
  var as = s(ya, 2);
  {
    var rs = (n) => {
      var c = ml();
      let m;
      var Z = S(c), ae = j(Z, !0);
      Ye(Z, (le) => r(E, le), () => e(E));
      var Ie = s(Z, 2);
      {
        var ee = (le) => {
          var Re = pl(), je = s(S(Re), 2), We = S(je), ut = j(We, !0), tt = s(We, 2);
          Ye(Re, (Xe) => r(f, Xe), () => e(f)), x(() => {
            We.disabled = e(Ce) || !e(oe), C(ut, e(yt) ? "Change schedule" : "Schedule for later"), tt.disabled = e(Ce) || !e(oe);
          }), R("focusout", Re, (Xe) => {
            Xe.currentTarget.contains(Xe.relatedTarget) || (Xe.currentTarget.open = !1);
          }), R("click", We, () => jt(!0, "schedule")), R("click", tt, () => jt(!0, "share")), u(le, Re);
        };
        k(Ie, (le) => {
          a.publicationUrl && le(ee);
        });
      }
      x(() => {
        m = Ct(c, 1, "publish-control", null, m, { "has-options": !!a.publicationUrl }), Z.disabled = e(Ce) || e(fe) || !e(oe) || e(pe) || e(Oe) || e(w) > 0 || e(de) === 0 && !e(Q), C(ae, e(Ze) ? "Publishing…" : e(yt) ? "Publish now" : e(z) === "published" ? "Update live " + l : "Publish");
      }), R("click", Z, () => vr("publish")), u(n, c);
    }, ns = (n) => {
      var c = yl(), m = j(c);
      Ye(c, (Z) => r(ue, Z), () => e(ue)), x(() => {
        A(c, "href", e(Se)), C(m, `View live ${l} ↗`);
      }), u(n, c);
    };
    k(as, (n) => {
      e(Jt) || !e(Se) ? n(rs) : n(ns, -1);
    });
  }
  var Ur = s(qa, 2);
  {
    var ss = (n) => {
      var c = _l(), m = s(S(c), 2);
      x(() => A(m, "href", e($))), u(n, c);
    };
    k(Ur, (n) => {
      !d && e(z) === "published" && e($) && n(ss);
    });
  }
  var Or = s(Ur, 2);
  Ji(Or, { get idPrefix() {
    return i;
  }, get contentLabel() {
    return l;
  }, get savedVersion() {
    return e(de);
  }, get recovery() {
    return e(O);
  }, get recoveryCopies() {
    return e(ve);
  }, get recoveryReview() {
    return e(fe);
  }, get restoring() {
    return e(Le);
  }, get saving() {
    return e(Oe);
  }, get conflict() {
    return e(pe);
  }, get dirty() {
    return e(Q);
  }, get locked() {
    return e(Ce);
  }, onselect: ma, onrestore: zn, ondownload: wr, ondiscard: Mn, oncontinue: _r, onsave: () => At().catch(() => {
  }), onback: Bn, onshowcopies: () => Ma(!0) });
  var Lr = s(Or, 2);
  {
    var is = (n) => {
      var c = Sl(), m = S(c), Z = j(m, !0), ae = s(m), Ie = j(ae, !0), ee = s(ae, 2);
      {
        var le = (Re) => {
          var je = xl(), We = S(je);
          {
            var ut = (Be) => {
              var ft = wl();
              R("click", ft, () => At().catch(() => {
              })), u(Be, ft);
            };
            k(We, (Be) => {
              e(pe) || Be(ut);
            });
          }
          var tt = s(We), Xe = s(tt);
          {
            var nt = (Be) => {
              var ft = kl();
              x((Ga) => A(ft, "href", Ga), [() => cr()]), u(Be, ft);
            };
            k(Xe, (Be) => {
              e(pe) && Be(nt);
            });
          }
          R("click", tt, wr), u(Re, je);
        };
        k(ee, (Re) => {
          e(O) || Re(le);
        });
      }
      x(() => {
        C(Z, e(pe) ? "Your work is still here." : "Something needs your attention."), C(Ie, e(Ee));
      }), u(n, c);
    };
    k(Lr, (n) => {
      e(Ee) && n(is);
    });
  }
  var jr = s(Lr, 2);
  {
    var os = (n) => {
      var c = Tl();
      u(n, c);
    };
    k(jr, (n) => {
      e($e) || n(os);
    });
  }
  var Nr = s(jr, 2);
  {
    var ls = (n) => {
      var c = Ft(), m = He(c);
      cn(m, () => e(_e), (Z) => {
        {
          let ae = W(() => e(Q) || e(pe)), Ie = W(() => e(Ce) || !e(oe) ? null : On);
          Ye(zi(Z, { get version() {
            return e(de);
          }, get changed() {
            return e(ae);
          }, prepare: gr, get locate() {
            return e(Ie);
          }, onunavailable: () => {
            r(ot, e(_e), !0);
          }, request: (ee, le) => Pn(a.reviewUrl.replace(a.page.id, e(_e)), ee, le, "The review service is unavailable. Please retry."), get busy() {
            return e(Je);
          }, set busy(ee) {
            r(Je, ee, !0);
          } }), (ee) => r(Ge, ee), () => e(Ge));
        }
      }), u(n, c);
    }, cs = (n) => {
      var c = Cl();
      u(n, c);
    };
    k(Nr, (n) => {
      e(va) ? n(ls) : e(ot) === e(_e) && n(cs, 1);
    });
  }
  var Wa = s(Nr, 2);
  let zr;
  var Br = S(Wa);
  {
    const n = (le) => {
      var Re = Il(), je = He(Re), We = s(S(je), 1, !0), ut = s(je, 2), tt = j(ut), Xe = s(ut, 2);
      Ye(Xe, (nt) => it = nt, () => it), x(() => {
        C(We, e(z) === "published" ? e(et) || e(Q) ? "Published · draft changes" : "Published " + l : "Private draft"), A(ut, "for", te), C(tt, `${b} title`), A(Xe, "id", te), A(Xe, "placeholder", "Untitled " + l), Xe.disabled = e(Ce);
      }), R("keydown", Xe, (nt) => {
        var Be;
        nt.key === "Enter" && (nt.preventDefault(), (Be = e(oe)) == null || Be.commands.focus());
      }), R("input", Xe, (nt) => {
        r(G, nt.currentTarget.value.replace(/[\r\n]+/g, " "), !0), nt.currentTarget.value = e(G), Lt && r(P, tr(e(G)), !0), rt();
      }), vn(Xe, "clientWidth", (nt) => r(Ot, nt)), Ia(Xe, () => e(G), (nt) => r(G, nt)), u(le, Re);
    }, c = (le) => {
      var Re = Al(), je = S(Re), We = S(je), ut = s(We, 2), tt = s(je, 2);
      {
        var Xe = (Be) => {
          var ft = Pl();
          x(() => ft.disabled = e(Ce)), R("click", ft, () => jt()), u(Be, ft);
        }, nt = (Be) => {
          var ft = El();
          R("click", ft, () => lt.showModal()), u(Be, ft);
        };
        k(tt, (Be) => {
          e(_) && !e(qe) ? Be(Xe) : Be(nt, -1);
        });
      }
      x((Be) => {
        C(We, `${e(ct) ?? ""}
                        ${e(ct) === 1 ? "word" : "words"} `), C(ut, ` ${Be ?? ""} min read`);
      }, [() => Math.max(1, Math.ceil(e(ct) / 200))]), u(le, Re);
    }, m = (le) => {
      var Re = Ft(), je = He(Re);
      {
        var We = (ut) => {
          var tt = Rl();
          x(() => {
            A(tt, "aria-label", b + " settings"), A(tt, "title", b + " settings"), A(tt, "aria-pressed", e(dt)), tt.disabled = e(Ce);
          }), R("click", tt, () => e(dt) ? Na() : jt()), u(ut, tt);
        };
        k(je, (ut) => {
          e(qe) || ut(We);
        });
      }
      u(le, Re);
    };
    let Z = W(() => !e(Ce)), ae = W(() => b + " content"), Ie = W(() => a.patternsUrl ? (le) => {
      r(L, { ...le, mode: "insert" });
    } : null), ee = W(() => a.patternsUrl ? (le) => {
      r(L, { ...le, mode: "save" });
    } : null);
    Gs(Br, { get customBlocks() {
      return B;
    }, get resolveGallery() {
      return I;
    }, get initialDocument() {
      return a.page.document;
    }, get editable() {
      return e(Z);
    }, get ariaLabel() {
      return e(ae);
    }, get isImageSource() {
      return sr;
    }, get isFileSource() {
      return Qs;
    }, get onRequestPatterns() {
      return e(Ie);
    }, get onSavePattern() {
      return e(ee);
    }, onReady: qn, onChange: Fn, onRequestImage: (le) => {
      r(g, { ...le, kind: "image" });
    }, onRequestMedia: (le) => {
      r(g, le);
    }, header: n, footer: c, toolbarActions: m, $$slots: { header: !0, footer: !0, toolbarActions: !0 } });
  }
  var us = s(Br, 2);
  {
    var ds = (n) => {
      {
        let c = W(() => b + " settings");
        Ti(n, { get label() {
          return e(c);
        }, get outline() {
          return e(Et);
        }, get compact() {
          return e(_);
        }, onjump: jn, onclose: Na, get showOutline() {
          return e(De);
        }, set showOutline(m) {
          r(De, m, !0);
        }, children: (m, Z) => {
          var ae = zl(), Ie = He(ae), ee = S(Ie), le = s(S(ee), 1, !0), Re = s(ee, 2);
          {
            var je = (we) => {
              var Qe = Dl();
              u(we, Qe);
            };
            k(Re, (we) => {
              e(et) && we(je);
            });
          }
          var We = s(Re, 2), ut = j(We), tt = s(We), Xe = S(tt), nt = j(Xe, !0), Be = s(Xe), ft = s(tt, 2), Ga = j(ft, !0), Hr = s(Ie, 2);
          {
            var Ss = (we) => {
              var Qe = Ft(), Me = He(Qe);
              cn(Me, () => e(_e), (Rt) => {
                {
                  let Yt = W(() => a.publishingTimezone || "UTC"), Ht = W(() => !!e(fe) || e(pe) || e(w) > 0);
                  mi(Rt, { load: () => Ua(a.publicationUrl.replace(a.page.id, e(_e)), "GET"), submit: (na) => Ua(a.publicationUrl.replace(a.page.id, e(_e)), "POST", na), prepare: gr, get timezone() {
                    return e(Yt);
                  }, get version() {
                    return e(de);
                  }, get changed() {
                    return e(Q);
                  }, get disabled() {
                    return e(Ce);
                  }, get draftBlocked() {
                    return e(Ht);
                  }, get refresh() {
                    return e(Ve);
                  }, get focusRequest() {
                    return e(K);
                  }, onfocused: () => r(K, null), onbusy: Un, onstate: (na) => ja(na.schedule) });
                }
              }), u(we, Qe);
            };
            k(Hr, (we) => {
              a.publicationUrl && we(Ss);
            });
          }
          var Gr = s(Hr, 2);
          {
            var Ts = (we) => {
              var Qe = Ll(), Me = s(S(Qe), 2);
              {
                var Rt = (_t) => {
                  var Gt = Ul(), Xa = He(Gt), nn = s(Xa, 2), wa = s(nn, 2);
                  x(() => {
                    A(Xa, "src", e(N).src), A(Xa, "alt", e(N).alt || ""), A(nn, "for", i + "-featured-alt"), A(wa, "id", i + "-featured-alt"), zt(wa, e(N).alt || ""), wa.disabled = e(Ce);
                  }), R("input", wa, (Ns) => {
                    r(N, { ...e(N), alt: Ns.currentTarget.value }), rt();
                  }), u(_t, Gt);
                };
                k(Me, (_t) => {
                  e(N) && _t(Rt);
                });
              }
              var Yt = s(Me, 2), Ht = S(Yt), na = j(Ht, !0), Ls = s(Ht);
              {
                var js = (_t) => {
                  var Gt = Ol();
                  x(() => Gt.disabled = e(Ce)), R("click", Gt, () => {
                    r(N, null), rt();
                  }), u(_t, Gt);
                };
                k(Ls, (_t) => {
                  e(N) && _t(js);
                });
              }
              var rn = s(Yt, 4), sa = s(rn, 2);
              Ye(sa, (_t) => r(Tt, _t), () => e(Tt)), x(() => {
                Ht.disabled = e(Ce), C(na, e(N) ? "Change featured image" : "Choose featured image"), A(rn, "for", ie), A(sa, "id", ie), zt(sa, e(Y)), sa.disabled = e(Ce);
              }), R("click", Ht, () => {
                r(re, !0);
              }), R("input", sa, (_t) => {
                r(Y, _t.currentTarget.value, !0), rt();
              }), u(we, Qe);
            };
            k(Gr, (we) => {
              d && we(Ts);
            });
          }
          var Zr = s(Gr, 2);
          {
            var Cs = (we) => {
              {
                let Qe = W(() => e(Ce) || e(pe));
                oo(we, { get value() {
                  return e(M);
                }, request: (Me, Rt) => Ua(a.seriesUrl, Me, Rt), get manageUrl() {
                  return a.manageSeriesUrl;
                }, get disabled() {
                  return e(Qe);
                }, onchange: (Me) => {
                  r(M, Me), rt();
                }, onbusy: (Me) => {
                  r(w, e(w) + (Me ? 1 : -1));
                }, get options() {
                  return e(U);
                }, set options(Me) {
                  r(U, Me);
                } });
              }
            };
            k(Zr, (we) => {
              d && a.seriesUrl && we(Cs);
            });
          }
          var Xr = s(Zr, 2);
          {
            let we = W(() => (D == null ? void 0 : D.search) || null), Qe = W(() => D ? An : null);
            Ao(Xr, { get seo() {
              return e(J);
            }, get taxonomyIds() {
              return e(V);
            }, get terms() {
              return e(p);
            }, get onTagSearch() {
              return e(we);
            }, get onTagCreate() {
              return e(Qe);
            }, onterms: (Me) => {
              r(p, [...e(p).filter((Rt) => !Me.some((Yt) => Yt.id === Rt.id)), ...Me]);
            }, get isPost() {
              return d;
            }, get title() {
              return e(G);
            }, get excerpt() {
              return e(Y);
            }, get locked() {
              return e(Ce);
            }, onchange: (Me) => {
              Me.seo && r(J, Me.seo), Me.taxonomyIds && r(V, Me.taxonomyIds), rt();
            }, onimage: () => {
              r(ce, !0);
            } });
          }
          var Qr = s(Xr, 2), $r = s(S(Qr), 2), _a = S($r), Is = s(_a), Ps = j(Is), en = s($r, 2), Za = S(en), tn = s(en, 2);
          {
            var Es = (we) => {
              var Qe = jl(), Me = S(Qe);
              x(() => Me.disabled = e(Ce)), Fs(Me, () => e(be), (Rt) => r(be, Rt)), u(we, Qe);
            };
            k(tn, (we) => {
              d && a.supportsMinorCorrections && e(z) === "published" && we(Es);
            });
          }
          var As = s(tn, 2), Rs = j(As), an = s(Qr, 2);
          {
            var Ds = (we) => {
              Xo(we, { get value() {
                return e(F);
              }, get options() {
                return a.sidebarOptions;
              }, get locked() {
                return e(Ce);
              }, onchange: (Qe) => {
                r(F, Qe), rt();
              } });
            };
            k(an, (we) => {
              !d && a.sidebarOptions && we(Ds);
            });
          }
          var Us = s(an, 2);
          {
            var Os = (we) => {
              var Qe = Nl(), Me = j(Qe);
              x(() => {
                Qe.disabled = e(Ce) || e(fe) || e(pe) || e(w) > 0, C(Me, `Unpublish ${l}`);
              }), R("click", Qe, () => vr("unpublish")), u(we, Qe);
            };
            k(Us, (we) => {
              e(z) === "published" && we(Os);
            });
          }
          x(() => {
            Ct(ee, 1, `badge badge-${e(z) ?? ""}`, "svelte-19qm393"), C(le, e(da) || (e(z) === "published" ? "Published" : "Draft")), A(We, "for", H), C(ut, `${b} URL`), C(nt, a.publicBase || "/"), A(Be, "id", H), A(Be, "placeholder", "your-" + l + "-title"), Be.disabled = e(Ce), C(Ga, a.page.routeKey === "blog.index" ? "Posts, categories and tags follow this URL. Publishing a new one keeps old links working." : "Publishing a new URL keeps old links working."), la(_a, e(se)), _a.disabled = e(Ce), C(Ps, `Show ${l} title`), la(Za, e(he)), Za.disabled = e(Ce), C(Rs, `Keep a title to find this ${l} in the admin, menus and browser tabs. You can hide it on
                        the website and add your own heading in the content.`);
          }), R("input", Be, () => {
            Lt = !1, rt();
          }), Ia(Be, () => e(P), (we) => r(P, we)), R("change", _a, (we) => {
            r(se, we.currentTarget.checked, !0), rt();
          }), R("change", Za, (we) => {
            r(he, we.currentTarget.checked, !0), rt();
          }), u(m, ae);
        }, $$slots: { default: !0 } });
      }
    };
    k(us, (n) => {
      e(dt) && n(ds);
    });
  }
  var Ya = s(Wa, 2), vs = s(S(Ya), 10);
  Ye(Ya, (n) => lt = n, () => lt);
  var Mr = s(Ya, 2);
  {
    var fs = (n) => {
      {
        let c = W(() => ({ ...a, page: { ...a.page, id: e(_e), version: e(de) } }));
        er(n, { get media() {
          return T;
        }, get config() {
          return e(c);
        }, get initialImage() {
          return e(J).socialImage;
        }, onSelectImage: (m) => {
          r(J, { ...e(J), socialImage: m }), rt();
        }, onclose: () => {
          r(ce, !1);
        } });
      }
    };
    k(Mr, (n) => {
      e(ce) && n(fs);
    });
  }
  var qr = s(Mr, 2);
  {
    var gs = (n) => {
      {
        let c = W(() => ({ ...a, page: { ...a.page, id: e(_e), version: e(de) } }));
        er(n, { get media() {
          return T;
        }, get config() {
          return e(c);
        }, get initialImage() {
          return e(N);
        }, onSelectImage: (m) => {
          r(N, m), rt();
        }, onclose: () => {
          r(re, !1);
        } });
      }
    };
    k(qr, (n) => {
      e(re) && n(gs);
    });
  }
  var Fr = s(qr, 2);
  {
    var bs = (n) => {
      Zs(n, { get config() {
        return a;
      }, get editor() {
        return e(oe);
      }, get request() {
        return e(L);
      }, onclose: () => {
        r(L, null);
      } });
    };
    k(Fr, (n) => {
      e(L) && e(oe) && n(bs);
    });
  }
  var Vr = s(Fr, 2);
  {
    var hs = (n) => {
      {
        let c = W(() => ({ ...a, page: { ...a.page, id: e(_e), version: e(de) } })), m = W(() => e(g).position ?? null);
        Xs(n, { get editor() {
          return e(oe);
        }, get media() {
          return T;
        }, get config() {
          return e(c);
        }, get index() {
          return e(g).index;
        }, get position() {
          return e(m);
        }, get range() {
          return e(g).range;
        }, onclose: () => {
          r(g, null);
        } });
      }
    }, ps = (n) => {
      {
        let c = W(() => ({ ...a, page: { ...a.page, id: e(_e), version: e(de) } })), m = W(() => e(g).position ?? null), Z = W(() => e(g).kind || "image"), ae = W(() => e(g).sourceUrl || e(g).source || "");
        er(n, { get editor() {
          return e(oe);
        }, get media() {
          return T;
        }, get config() {
          return e(c);
        }, get index() {
          return e(g).index;
        }, get position() {
          return e(m);
        }, get range() {
          return e(g).range;
        }, get kind() {
          return e(Z);
        }, get initialSource() {
          return e(ae);
        }, onclose: () => {
          r(g, null);
        } });
      }
    };
    k(Vr, (n) => {
      e(g) && e(oe) && e(g).kind === "gallery" ? n(hs) : e(g) && e(oe) && n(ps, 1);
    });
  }
  var ra = s(Vr, 2), Kr = S(ra), Jr = S(Kr), ms = S(Jr), ys = j(ms), Wr = s(Jr), Ha = S(Wr), Yr = s(Ha), _s = s(Wr), ws = s(Kr, 2);
  {
    var ks = (n) => {
      var c = Fl(), m = S(c);
      {
        var Z = (ee) => {
          var le = Bl();
          u(ee, le);
        }, ae = (ee) => {
          var le = Ml(), Re = S(le), je = j(Re, !0), We = s(Re);
          x(() => C(je, e(Te))), R("click", We, pr), u(ee, le);
        }, Ie = (ee) => {
          var le = ql();
          let Re;
          x(() => {
            A(le, "title", "Private " + l + " preview"), A(le, "srcdoc", e(Ue)), Re = Ct(le, 1, "", null, Re, { mobile: e(Fe) === "mobile" });
          }), u(ee, le);
        };
        k(m, (ee) => {
          e(Ne) ? ee(Z) : e(Te) ? ee(ae, 1) : ee(Ie, -1);
        });
      }
      u(n, c);
    };
    k(ws, (n) => {
      e(me) && n(ks);
    });
  }
  Ye(ra, (n) => mt = n, () => mt);
  var xs = s(ra, 2);
  {
    let n = W(() => a.publishingTimezone || "UTC");
    Qi(xs, { get idPrefix() {
      return i;
    }, get contentLabel() {
      return l;
    }, get proposal() {
      return e(Ke);
    }, get timezone() {
      return e(n);
    }, get locked() {
      return e(Ce);
    }, onconfirm: Dn, get dialog() {
      return e(h);
    }, set dialog(c) {
      r(h, c, !0);
    } });
  }
  Ye(aa, (n) => q = n, () => q), x(() => {
    kr = Ct(aa, 1, "block-editor-shell", null, kr, { "focus-mode": e(qe) }), xr = qs(aa, "", xr, { "--editor-actions-height": e(Pt) + "px" }), Cr = Ct(Fa, 1, "editor-save-status", null, Cr, { "needs-attention": e(Q) || e(pe) }), C(Jn, e(at)), Va.disabled = !e(Q) || e(Oe) || e(Ce) || e(pe), Ka.disabled = e(Ce) || !e(oe), Ja.disabled = e(Ce) || !e(oe), zr = Ct(Wa, 1, "writing-layout", null, zr, { "settings-hidden": !e(dt) || e(_) }), A(ra, "aria-label", b + " preview"), C(ys, `${b} preview`), A(Ha, "aria-pressed", e(Fe) === "desktop"), A(Yr, "aria-pressed", e(Fe) === "mobile");
  }), R("click", Va, () => At().catch(() => {
  })), R("click", Ka, () => pr()), R("focusout", ya, (n) => {
    n.currentTarget.contains(n.relatedTarget) || (n.currentTarget.open = !1);
  }), R("click", Ja, () => jt()), R("click", Ar, () => {
    bt.open = !1, ht.focus({ preventScroll: !0 }), lt.showModal();
  }), vn(qa, "offsetHeight", (n) => r(Pt, n)), R("click", vs, () => lt.close()), Qt("close", ra, () => {
    mt.open || hr();
  }), R("click", Ha, () => {
    r(Fe, "desktop");
  }), R("click", Yr, () => {
    r(Fe, "mobile");
  }), R("click", _s, hr), u(o, aa), St();
}
kt(["click", "focusout", "keydown", "input", "change"]);
export {
  $l as default
};
