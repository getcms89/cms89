var Ms = Object.defineProperty;
var on = (o) => {
  throw TypeError(o);
};
var zs = (o, t, i) => t in o ? Ms(o, t, { enumerable: !0, configurable: !0, writable: !0, value: i }) : o[t] = i;
var ln = (o, t, i) => zs(o, typeof t != "symbol" ? t + "" : t, i), Qa = (o, t, i) => t.has(o) || on("Cannot " + i);
var Rt = (o, t, i) => (Qa(o, t, "read from private field"), i ? i.call(o) : t.get(o)), oa = (o, t, i) => t.has(o) ? on("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(o) : t.set(o, i), $a = (o, t, i, a) => (Qa(o, t, "write to private field"), a ? a.call(o, i) : t.set(o, i), i), cn = (o, t, i) => (Qa(o, t, "access private method"), i);
import { p as ea, i as k, a as Aa, s as O, b as qs, c as u, d as Ct, e as Bt, f as v, g as Vt, t as Ft, h as rr, j as la, k as Fs } from "./disclose-version-DTjTlxhX.js";
import { b as Ye, a as Ia, o as nr, c as Vs } from "./index-client-CjQAU8Jc.js";
import { e as yn, u as Qt, r as Js, t as Ks, d as kt, p as xt, a as ca, g as e, s, c as S, b as r, f as x, h as I, i as R, j as St, k as y, l as J, m as He, o as B, n as $t, q as pt, v as wt, w as Ws, $ as Ys, x as ka } from "./main-CQLw9ZEQ.js";
import { E as Hs, k as un, M as er } from "./MediaLibrary-BSmLdZ_9.js";
import { p as Te } from "./props-Zh8xp_6c.js";
import { s as Gs, R as Zs, a as dn, P as Xs, G as Qs } from "./GalleryDialog-DLMf5kNg.js";
import { e as It, i as Jt } from "./each-BwnJcx2A.js";
import { i as sr, a as $s } from "./image-policy-dzrPpgfP.js";
function vn(o, t, i) {
  yn(() => {
    var a = Qt(() => t(o, i == null ? void 0 : i()) || {});
    if (a != null && a.destroy)
      return () => a.destroy();
  });
}
var Nt, Xt, ua, Pa, _n;
const Ea = class Ea {
  constructor(t) {
    oa(this, Pa);
    oa(this, Nt, /* @__PURE__ */ new WeakMap());
    oa(this, Xt);
    oa(this, ua);
    $a(this, ua, t);
  }
  observe(t, i) {
    var a = Rt(this, Nt).get(t) || /* @__PURE__ */ new Set();
    return a.add(i), Rt(this, Nt).set(t, a), cn(this, Pa, _n).call(this).observe(t, Rt(this, ua)), () => {
      var d = Rt(this, Nt).get(t);
      d.delete(i), d.size === 0 && (Rt(this, Nt).delete(t), Rt(this, Xt).unobserve(t));
    };
  }
};
Nt = new WeakMap(), Xt = new WeakMap(), ua = new WeakMap(), Pa = new WeakSet(), _n = function() {
  return Rt(this, Xt) ?? $a(this, Xt, new ResizeObserver((t) => {
    for (var i of t) {
      Ea.entries.set(i.target, i);
      for (var a of Rt(this, Nt).get(i.target) || [])
        a(i);
    }
  }));
}, ln(Ea, "entries", /* @__PURE__ */ new WeakMap());
let ar = Ea;
var ei = new ar({ box: "border-box" });
function fn(o, t, i) {
  var a = ei.observe(o, () => i(o[t]));
  yn(() => (Qt(() => i(o[t])), a));
}
function wn(o, t, i, a, d) {
  var l = () => {
    a(i[o]);
  };
  i.addEventListener(t, l), d ? Js(() => {
    i[o] = d();
  }) : l(), (i === document.body || i === window || i === document) && Ks(() => {
    i.removeEventListener(t, l);
  });
}
var ti = v('<small class="svelte-15nd7o5"> </small>'), ai = v('<small class="svelte-15nd7o5">Preview link active</small>'), ri = v('<p class="form-alert" role="alert"> </p> <button type="button" class="text-link">Refresh publication status</button>', 1), ni = v('<p class="settings-note" role="status">Loading publication status…</p>'), si = v('<p class="form-alert" role="alert"> </p>'), gn = v('<p class="settings-note" role="status"> </p>'), ii = v('<strong class="svelte-15nd7o5"> </strong>'), oi = v('<p class="danger-text"> </p>'), li = v('<p class="settings-note">A restore paused this schedule. Choose a future date and time to schedule your current draft.</p>'), ci = v('<p class="settings-note">This publication needs a new schedule. Check your draft and choose a future date and time.</p>'), ui = v('<p class="settings-note">This is due and goes live in a moment.</p>'), di = v('<p class="settings-note">Your latest saved draft goes live at this time, including changes you save before then.</p>'), vi = v('<p class="settings-note">Save your draft to include your latest changes.</p>'), fi = v('<div class="publication-summary svelte-15nd7o5"><span> </span> <!> <p class="svelte-15nd7o5"><time> </time> </p></div> <!> <!> <!>', 1), gi = v(`<p class="settings-note">Choose when this goes live. Your latest saved draft is published at that time, so you can keep editing
                until then.</p>`), bi = v('<button type="button" class="text-link">Cancel schedule</button>'), hi = v('<button type="button" class="text-link">Revoke link</button>'), pi = v('<label class="svelte-15nd7o5">Preview link</label><input type="url" readonly="" class="svelte-15nd7o5"/> <p class="microcopy"> </p> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small">Copy link</button> <a class="text-link" target="_blank" rel="noopener noreferrer">Open shared preview ↗</a></div> <!>', 1), mi = v('<section id="publication" class="settings-section publication-panel svelte-15nd7o5" aria-label="Publication" tabindex="-1"><details class="svelte-15nd7o5"><summary class="svelte-15nd7o5"><span>Publication</span><!></summary> <!> <!> <!> <!> <label class="svelte-15nd7o5">Publish date and time</label> <input type="datetime-local" class="svelte-15nd7o5"/> <p class="microcopy"> </p> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small"> </button> <!></div> <div class="publication-sharing svelte-15nd7o5"><h3 class="svelte-15nd7o5">Share a draft preview</h3> <p class="microcopy">A read-only snapshot. Updating the link replaces it and revokes the previous link. Forms are disabled.</p> <label class="svelte-15nd7o5">Link expires after</label> <select class="svelte-15nd7o5"><option>1 day</option><option>7 days</option><option>30 days</option></select> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small"> </button><!></div> <!></div></details></section>');
function yi(o, t) {
  const i = ea();
  xt(t, !0);
  let a = Te(t, "timezone", 3, "UTC"), d = Te(t, "version", 3, 0), l = Te(t, "changed", 3, !1), h = Te(t, "disabled", 3, !1), T = Te(t, "draftBlocked", 3, !1), P = Te(t, "refresh", 3, 0), U = Te(t, "focusRequest", 3, null), m = Te(t, "onbusy", 3, () => {
  }), L = Te(t, "onstate", 3, () => {
  }), w = Te(t, "onfocused", 3, () => {
  }), M = y({ schedule: null, preview: null }), q = y(""), te = y(7), W = y(!1), ue = y(!1), Y = y(""), E = y(""), H = y(""), z = y(""), re = y(null), oe = y(null), ne = y(null), se = y(null), K = 0, C = J(() => e(M).schedule), F = J(() => {
    var g;
    return ((g = e(C)) == null ? void 0 : g.status) === "scheduled" && Date.parse(e(C).at) <= Date.now();
  }), he = J(() => {
    var g;
    return e(F) ? "Due" : { scheduled: "Scheduled", paused: "Paused", failed: "Failed", processing: "Publishing" }[(g = e(C)) == null ? void 0 : g.status] ?? "Needs attention";
  }), ie = J(() => {
    var g, N;
    return e(F) || ((g = e(C)) == null ? void 0 : g.status) === "paused" || ((N = e(C)) == null ? void 0 : N.status) === "failed";
  });
  function Z(g) {
    if (!g) return "";
    const N = new Intl.DateTimeFormat("en-CA", { timeZone: a(), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(g)), me = Object.fromEntries(N.map((De) => [De.type, De.value]));
    return me.year + "-" + me.month + "-" + me.day + "T" + me.hour + ":" + me.minute;
  }
  function j(g) {
    return new Intl.DateTimeFormat(void 0, { timeZone: a(), dateStyle: "medium", timeStyle: "short" }).format(new Date(g));
  }
  function $(g) {
    var me, De, Ie, Je, Ne;
    const N = g.schedule;
    ((N == null ? void 0 : N.revision) !== ((me = e(C)) == null ? void 0 : me.revision) || (N == null ? void 0 : N.at) !== ((De = e(C)) == null ? void 0 : De.at) || (N == null ? void 0 : N.status) !== ((Ie = e(C)) == null ? void 0 : Ie.status)) && r(q, Date.parse(N == null ? void 0 : N.at) > Date.now() ? Z(N.at) : "", !0), ((Je = g.preview) == null ? void 0 : Je.url) !== ((Ne = e(M).preview) == null ? void 0 : Ne.url) && r(z, ""), r(M, g), L()(g);
  }
  async function ye() {
    const g = ++K;
    r(Y, "");
    try {
      const N = await t.load();
      if (g !== K) return;
      $(N), r(ue, !0);
    } catch (N) {
      g === K && r(Y, N.message, !0);
    }
  }
  ca(() => (P(), Qt(ye), () => {
    ++K;
  })), ca(() => {
    var me;
    if (!U() || !e(ue)) return;
    const g = U().field === "share" ? e(se) : e(ne), N = g && !g.disabled ? g : e(oe);
    N == null || N.focus({ preventScroll: !0 }), (me = N == null ? void 0 : N.scrollIntoView) == null || me.call(N, { block: "nearest" }), Qt(w());
  });
  async function Me() {
    var N, me, De, Ie, Je;
    const g = (N = e(M).preview) == null ? void 0 : N.url;
    if (g)
      try {
        await navigator.clipboard.writeText(g), ((me = e(M).preview) == null ? void 0 : me.url) === g && r(z, "Preview link copied.");
      } catch {
        if (((De = e(M).preview) == null ? void 0 : De.url) !== g) return;
        r(z, "Copy the selected link."), (Ie = e(re)) == null || Ie.focus(), (Je = e(re)) == null || Je.select();
      }
  }
  async function xe(g) {
    var Ie, Je;
    const N = g === "schedule" || g === "share";
    if (!e(ue) || e(W) || h() || N && T()) return;
    const me = ((Ie = e(C)) == null ? void 0 : Ie.revision) ?? null, De = ((Je = e(M).preview) == null ? void 0 : Je.id) ?? null;
    r(W, !0), r(H, ""), r(E, ""), m()(!0);
    try {
      const Ne = N ? { action: g, version: await t.prepare(), at: e(q), days: Number(e(te)) } : { action: g, version: d() };
      g === "schedule" || g === "cancel" ? Ne.scheduleRevision = me : Ne.previewId = De, g === "schedule" && (Ne.timezone = a());
      const le = await t.submit(Ne);
      ++K, $(le), r(E, { schedule: "Scheduled. Your latest saved draft goes live at that time.", cancel: "Schedule cancelled. Your draft is kept.", share: "Preview link is ready. Anyone with this link can read this saved version.", revoke: "The preview link has been revoked." }[g], !0);
    } catch (Ne) {
      Ne.scheduleConflict && (++K, $({ ...e(M), schedule: Ne.schedule })), r(H, Ne.message, !0);
    } finally {
      r(W, !1), m()(!1);
    }
  }
  var ze = mi(), p = S(ze), A = S(p), f = s(S(A));
  {
    var V = (g) => {
      var N = ti(), me = B(N, !0);
      x(() => I(me, e(he))), u(g, N);
    }, de = (g) => {
      var N = ai();
      u(g, N);
    };
    k(f, (g) => {
      e(C) ? g(V) : e(M).preview && g(de, 1);
    });
  }
  var Ge = s(A, 2);
  {
    var Ke = (g) => {
      var N = ri(), me = He(N), De = B(me, !0), Ie = s(me, 2);
      x(() => {
        I(De, e(Y)), Ie.disabled = h() || e(W);
      }), R("click", Ie, ye), u(g, N);
    }, ot = (g) => {
      var N = ni();
      u(g, N);
    };
    k(Ge, (g) => {
      e(Y) ? g(Ke) : e(ue) || g(ot, 1);
    });
  }
  var st = s(Ge, 2);
  {
    var et = (g) => {
      var N = si(), me = B(N, !0);
      x(() => I(me, e(H))), u(g, N);
    };
    k(st, (g) => {
      e(H) && g(et);
    });
  }
  var ve = s(st, 2);
  {
    var _e = (g) => {
      var N = gn(), me = B(N, !0);
      x(() => I(me, e(E))), u(g, N);
    };
    k(ve, (g) => {
      e(E) && g(_e);
    });
  }
  var X = s(ve, 2);
  {
    var Ue = (g) => {
      var N = fi(), me = He(N), De = S(me);
      let Ie;
      var Je = B(De, !0), Ne = s(De, 2);
      {
        var le = (Ce) => {
          var at = ii(), Wt = B(at, !0);
          x(() => I(Wt, e(C).title)), u(Ce, at);
        };
        k(Ne, (Ce) => {
          e(C).title && Ce(le);
        });
      }
      var it = s(Ne, 2), Tt = S(it), mt = B(Tt, !0), Be = s(Tt), be = s(me, 2);
      {
        var Kt = (Ce) => {
          var at = oi(), Wt = B(at, !0);
          x(() => I(Wt, e(C).error)), u(Ce, at);
        };
        k(be, (Ce) => {
          e(C).error && Ce(Kt);
        });
      }
      var Mt = s(be, 2);
      {
        var ta = (Ce) => {
          var at = li();
          u(Ce, at);
        }, we = (Ce) => {
          var at = ci();
          u(Ce, at);
        }, yt = (Ce) => {
          var at = ui();
          u(Ce, at);
        }, da = (Ce) => {
          var at = di();
          u(Ce, at);
        };
        k(Mt, (Ce) => {
          e(C).status === "paused" ? Ce(ta) : e(C).status === "failed" ? Ce(we, 1) : e(F) ? Ce(yt, 2) : Ce(da, -1);
        });
      }
      var va = s(Mt, 2);
      {
        var fa = (Ce) => {
          var at = vi();
          u(Ce, at);
        };
        k(va, (Ce) => {
          !e(ie) && l() && Ce(fa);
        });
      }
      x((Ce) => {
        Ie = Ct(De, 1, "badge", null, Ie, { "badge-draft": e(C).status === "paused" || e(C).status === "failed" }), I(Je, e(he)), O(Tt, "datetime", e(C).at), I(mt, Ce), I(Be, ` · ${a() ?? ""}`);
      }, [() => j(e(C).at)]), u(g, N);
    }, Ze = (g) => {
      var N = gi();
      u(g, N);
    };
    k(X, (g) => {
      e(C) ? g(Ue) : e(ue) && g(Ze, 1);
    });
  }
  var pe = s(X, 2), Ee = s(pe, 2);
  Ye(Ee, (g) => r(ne, g), () => e(ne));
  var D = s(Ee, 2), fe = B(D), ge = s(D, 2), Le = S(ge), $e = B(Le, !0), Ve = s(Le, 2);
  {
    var bt = (g) => {
      var N = bi();
      x(() => N.disabled = h() || e(W)), R("click", N, () => xe("cancel")), u(g, N);
    };
    k(Ve, (g) => {
      e(C) && g(bt);
    });
  }
  var ht = s(ge, 2), Dt = s(S(ht), 4), lt = s(Dt, 2), Pt = S(lt);
  Pt.value = Pt.__value = 1;
  var Ut = s(Pt);
  Ut.value = Ut.__value = 7;
  var _ = s(Ut);
  _.value = _.__value = 30, Ye(lt, (g) => r(se, g), () => e(se)), Aa(lt);
  var ae = s(lt, 2), Re = S(ae), Ae = B(Re, !0), dt = s(Re);
  {
    var vt = (g) => {
      var N = hi();
      x(() => N.disabled = h() || e(W)), R("click", N, () => xe("revoke")), u(g, N);
    };
    k(dt, (g) => {
      e(M).preview && g(vt);
    });
  }
  var Et = s(ae, 2);
  {
    var ct = (g) => {
      var N = pi(), me = He(N), De = s(me);
      Ye(De, (Be) => r(re, Be), () => e(re));
      var Ie = s(De, 2), Je = B(Ie), Ne = s(Ie, 2), le = S(Ne), it = s(le, 2), Tt = s(Ne, 2);
      {
        var mt = (Be) => {
          var be = gn(), Kt = B(be, !0);
          x(() => I(Kt, e(z))), u(Be, be);
        };
        k(Tt, (Be) => {
          e(z) && Be(mt);
        });
      }
      x((Be) => {
        O(me, "for", i + "-link"), O(De, "id", i + "-link"), Bt(De, e(M).preview.url), I(Je, `Expires ${Be ?? ""}.`), le.disabled = h() || e(W), O(it, "href", e(M).preview.url);
      }, [() => j(e(M).preview.expiresAt)]), R("click", De, (Be) => Be.currentTarget.select()), R("click", le, Me), u(g, N);
    };
    k(Et, (g) => {
      e(M).preview && g(ct);
    });
  }
  Ye(ze, (g) => r(oe, g), () => e(oe)), x(() => {
    O(pe, "for", i + "-at"), O(Ee, "id", i + "-at"), Ee.disabled = !e(ue) || h() || e(W) || T(), I(fe, `Times use ${a() ?? ""}.`), Le.disabled = !e(ue) || h() || e(W) || T() || !e(q), I($e, e(ie) ? "Schedule again" : e(C) ? "Change time" : "Schedule"), O(Dt, "for", i + "-days"), O(lt, "id", i + "-days"), lt.disabled = !e(ue) || h() || e(W) || T(), Re.disabled = !e(ue) || h() || e(W) || T(), I(Ae, e(M).preview ? "Update preview link" : "Create preview link");
  }), Ia(Ee, () => e(q), (g) => r(q, g)), R("click", Le, () => xe("schedule")), qs(lt, () => e(te), (g) => r(te, g)), R("click", Re, () => xe("share")), u(o, ze), St();
}
kt(["click"]);
var _i = v('<button type="button" class="button button-secondary button-small">Close settings</button>'), wi = v('<button type="button"> </button>'), ki = v('<p class="microcopy">Add headings to navigate your document.</p>'), xi = v('<div class="writing-settings-heading"><div role="group" aria-label="Document panel"><button type="button">Settings</button> <button type="button"> </button></div> <!></div> <div class="writing-settings-body"><!></div> <nav class="writing-settings-body" aria-label="Document outline"></nav>', 1), Si = v('<dialog class="writing-settings"><!></dialog>'), Ti = v('<aside class="writing-settings" tabindex="-1"><!></aside>');
function Ci(o, t) {
  xt(t, !0);
  const i = (m) => {
    var L = xi(), w = He(L), M = S(w), q = S(M), te = s(q, 2), W = B(te), ue = s(M, 2);
    {
      var Y = (re) => {
        var oe = _i();
        R("click", oe, function(...ne) {
          var se;
          (se = t.onclose) == null || se.apply(this, ne);
        }), u(re, oe);
      };
      k(ue, (re) => {
        t.compact && re(Y);
      });
    }
    var E = s(w, 2), H = S(E);
    Gs(H, () => t.children);
    var z = s(E, 2);
    It(z, 21, () => t.outline, Jt, (re, oe) => {
      var ne = wi();
      let se;
      var K = B(ne, !0);
      x(() => {
        se = Ct(ne, 1, "outline-item", null, se, { subheading: e(oe).level > 2 }), I(K, e(oe).title);
      }), R("click", ne, () => t.onjump(e(oe).pos)), u(re, ne);
    }, (re) => {
      var oe = ki();
      u(re, oe);
    }), x(() => {
      O(q, "aria-pressed", !a()), O(te, "aria-pressed", a()), I(W, `Outline${t.outline.length ? " · " + t.outline.length : ""}`), O(E, "hidden", a()), O(z, "hidden", !a());
    }), R("click", q, () => a(!1)), R("click", te, () => a(!0)), u(m, L);
  };
  let a = Te(t, "showOutline", 15, !1);
  function d(m) {
    const L = document.activeElement;
    return m.showModal(), { destroy() {
      m.close(), L != null && L.isConnected && L.focus({ preventScroll: !0 });
    } };
  }
  function l(m) {
    function L() {
      const M = window.innerHeight - m.getBoundingClientRect().top - 12;
      m.style.maxHeight = Math.max(180, Math.floor(M)) + "px";
    }
    const w = new ResizeObserver(L);
    return w.observe(m.closest(".block-editor-shell")), window.addEventListener("scroll", L), window.addEventListener("resize", L), L(), { destroy() {
      w.disconnect(), window.removeEventListener("scroll", L), window.removeEventListener("resize", L);
    } };
  }
  var h = Vt(), T = He(h);
  {
    var P = (m) => {
      var L = Si(), w = S(L);
      i(w), vn(L, (M) => d == null ? void 0 : d(M)), x(() => O(L, "aria-label", t.label)), $t("cancel", L, function(...M) {
        var q;
        (q = t.onclose) == null || q.apply(this, M);
      }), u(m, L);
    }, U = (m) => {
      var L = Ti(), w = S(L);
      i(w), vn(L, (M) => l == null ? void 0 : l(M)), x(() => O(L, "aria-label", t.label)), u(m, L);
    };
    k(T, (m) => {
      t.compact ? m(P) : m(U, -1);
    });
  }
  u(o, h), St();
}
kt(["click"]);
var Ii = v('<small class="svelte-ljisg"> </small>'), Pi = v('<small class="svelte-ljisg">Review unavailable</small>'), Ei = v('<p role="status" class="svelte-ljisg">Reviewing your saved draft…</p>'), Ai = v('<p class="form-alert svelte-ljisg" role="alert"> </p>'), Oi = v('<p class="svelte-ljisg">The draft has changed since this review. Choose <strong>Review draft</strong> for updated feedback.</p>'), Ri = v('<p class="settings-note svelte-ljisg" role="status"> </p>'), Di = v('<button type="button" class="text-link svelte-ljisg">Find passage</button> <!>', 1), Ui = v('<li class="svelte-ljisg"><blockquote class="svelte-ljisg"> </blockquote> <p class="svelte-ljisg"> </p> <p class="svelte-ljisg"><strong>Suggestion</strong> </p> <!></li>'), Li = v('<ol class="svelte-ljisg"></ol>'), ji = v('<p class="svelte-ljisg"> </p>'), Ni = v("<!> <!>", 1), Bi = v('<details class="draft-review svelte-ljisg"><summary class="svelte-ljisg">Editorial review <!> <!></summary> <!> <!> <!></details>');
function Mi(o, t) {
  xt(t, !0);
  let i = Te(t, "busy", 15, !1), a = y(null), d = y(""), l = y(!1), h = y(!1), T = y(!1), P = y(null), U = J(() => t.version > 0), m = J(() => e(a) && (e(a).version !== t.version || t.changed || e(T)));
  function L(E, H = null) {
    const z = E == null ? void 0 : E.review;
    if (z === null && H === null) return null;
    if (!Number.isSafeInteger(z == null ? void 0 : z.version) || z.version < 1 || H !== null && z.version !== H || !Array.isArray(z.findings) || !z.findings.every((re) => re && ["quote", "reason", "suggestion"].every((oe) => typeof re[oe] == "string")))
      throw new Error("The review service returned unreadable feedback. Please retry.");
    return z;
  }
  ca(() => {
    if (!e(U) || e(h)) return;
    let E = !0;
    return t.request("GET").then((H) => {
      E && !e(h) && r(a, L(H));
    }).catch((H) => {
      E && !e(h) && w(H);
    }), () => {
      E = !1;
    };
  });
  function w(E) {
    if (E.status === 404) {
      t.onunavailable();
      return;
    }
    r(d, E.message, !0), E.draftChanged && r(T, !0);
  }
  async function M(E, H) {
    r(P, null);
    const z = await t.locate(E.quote, e(a).version);
    z === "missing" ? r(P, { index: H, text: "This quote could not be matched to a passage in the editor." }, !0) : z === "multiple" && r(P, { index: H, text: "This quote appears in more than one place in the draft." }, !0);
  }
  async function q() {
    if (!i()) {
      i(!0), r(h, !0), r(d, ""), r(P, null), r(l, !0);
      try {
        const E = await t.prepare();
        r(a, L(await t.request("POST", { version: E }), E)), r(T, !1);
      } catch (E) {
        w(E);
      } finally {
        i(!1);
      }
    }
  }
  var te = { run: q }, W = Vt(), ue = He(W);
  {
    var Y = (E) => {
      var H = Bi(), z = S(H), re = s(S(z));
      {
        var oe = (j) => {
          var $ = Ii(), ye = B($);
          x(() => I(ye, `Version ${e(a).version ?? ""}${e(m) ? " · Out of date" : ""}`)), u(j, $);
        };
        k(re, (j) => {
          e(a) && j(oe);
        });
      }
      var ne = s(re, 2);
      {
        var se = (j) => {
          var $ = Pi();
          u(j, $);
        };
        k(ne, (j) => {
          e(d) && j(se);
        });
      }
      var K = s(z, 2);
      {
        var C = (j) => {
          var $ = Ei();
          u(j, $);
        };
        k(K, (j) => {
          i() && j(C);
        });
      }
      var F = s(K, 2);
      {
        var he = (j) => {
          var $ = Ai(), ye = B($, !0);
          x(() => I(ye, e(d))), u(j, $);
        };
        k(F, (j) => {
          e(d) && j(he);
        });
      }
      var ie = s(F, 2);
      {
        var Z = (j) => {
          var $ = Ni(), ye = He($);
          {
            var Me = (A) => {
              var f = Oi();
              u(A, f);
            };
            k(ye, (A) => {
              e(m) && A(Me);
            });
          }
          var xe = s(ye, 2);
          {
            var ze = (A) => {
              var f = Li();
              It(f, 21, () => e(a).findings, Jt, (V, de, Ge) => {
                var Ke = Ui(), ot = S(Ke), st = B(ot, !0), et = s(ot, 2), ve = B(et, !0), _e = s(et, 2), X = s(S(_e)), Ue = s(_e, 2);
                {
                  var Ze = (pe) => {
                    var Ee = Di(), D = He(Ee), fe = s(D, 2);
                    {
                      var ge = (Le) => {
                        var $e = Ri(), Ve = B($e, !0);
                        x(() => I(Ve, e(P).text)), u(Le, $e);
                      };
                      k(fe, (Le) => {
                        var $e;
                        (($e = e(P)) == null ? void 0 : $e.index) === Ge && Le(ge);
                      });
                    }
                    R("click", D, () => M(e(de), Ge)), u(pe, Ee);
                  };
                  k(Ue, (pe) => {
                    !e(m) && !i() && t.locate && pe(Ze);
                  });
                }
                x(() => {
                  I(st, e(de).quote), I(ve, e(de).reason), I(X, ` ${e(de).suggestion ?? ""}`);
                }), u(V, Ke);
              }), u(A, f);
            }, p = (A) => {
              var f = ji(), V = B(f);
              x(() => I(V, `No suggestions for version ${e(a).version ?? ""}.`)), u(A, f);
            };
            k(xe, (A) => {
              e(a).findings.length ? A(ze) : A(p, -1);
            });
          }
          u(j, $);
        };
        k(ie, (j) => {
          e(a) && j(Z);
        });
      }
      wn("open", "toggle", H, (j) => r(l, j), () => e(l)), u(E, H);
    };
    k(ue, (E) => {
      (e(a) || i() || e(d)) && E(Y);
    });
  }
  return u(o, W), St(te);
}
kt(["click"]);
var zi = v("<option> </option>"), qi = v("<label>Browser draft</label> <select></select>", 1), Fi = v("<p> </p>"), Vi = v('<section class="recovery-banner" aria-label="Local draft recovery"><strong> </strong> <p><!><!></p> <!> <!> <div><button class="button button-small" type="button">Restore local draft</button> <button class="button button-secondary button-small" type="button">Download local copy</button> <button class="button button-secondary button-small" type="button">Discard local copy</button> <button class="text-link" type="button">Continue editing</button></div></section>'), Ji = v('<section class="recovery-banner" aria-label="Review recovered draft"><strong>Reviewing your browser copy</strong> <p>Autosave resumes when you save this draft.<!></p> <div><button class="button button-small" type="button">Save recovered draft</button><button class="button button-secondary button-small" type="button"> </button></div></section>'), Ki = v('<button class="button button-secondary button-small" type="button">Review browser drafts</button>');
function Wi(o, t) {
  xt(t, !0);
  function i(P) {
    const U = Date.parse(P.time), m = P.draft.title.trim() || "Untitled " + t.contentLabel;
    return Number.isFinite(U) ? m + " · " + new Date(U).toLocaleString() : m;
  }
  var a = Vt(), d = He(a);
  {
    var l = (P) => {
      var U = Vi(), m = S(U), L = B(m, !0), w = s(m, 2), M = S(w);
      {
        var q = (C) => {
          var F = Ft();
          x(() => I(F, `The editor shows the saved ${t.contentLabel ?? ""}.`)), u(C, F);
        };
        k(M, (C) => {
          t.savedVersion && C(q);
        });
      }
      var te = s(M);
      {
        var W = (C) => {
          var F = Ft(`This editor cannot restore all of this draft. Download the original copy to
                keep your changes.`);
          u(C, F);
        }, ue = (C) => {
          var F = Ft("Restore a browser copy to review it before saving.");
          u(C, F);
        };
        k(te, (C) => {
          t.recovery.downloadOnly ? C(W) : C(ue, -1);
        });
      }
      var Y = s(w, 2);
      {
        var E = (C) => {
          var F = qi(), he = He(F), ie = s(he, 2);
          It(ie, 21, () => t.recoveryCopies, (j) => j.key, (j, $) => {
            var ye = zi(), Me = B(ye, !0), xe = {};
            x((ze) => {
              I(Me, ze), xe !== (xe = e($)) && (ye.value = (ye.__value = xe) ?? "");
            }, [() => i(e($))]), u(j, ye);
          });
          var Z;
          Aa(ie), x(() => {
            O(he, "for", t.idPrefix + "-recovery-copy"), O(ie, "id", t.idPrefix + "-recovery-copy"), ie.disabled = t.restoring, Z !== (Z = t.recovery) && (ie.value = (ie.__value = Z) ?? "", rr(ie, Z));
          }), R("change", ie, (j) => t.onselect(t.recoveryCopies[j.currentTarget.selectedIndex])), u(C, F);
        };
        k(Y, (C) => {
          t.recoveryCopies.length > 1 && C(E);
        });
      }
      var H = s(Y, 2);
      {
        var z = (C) => {
          var F = Fi(), he = B(F);
          x(() => I(he, `The saved ${t.contentLabel ?? ""} has a different version.`)), u(C, F);
        };
        k(H, (C) => {
          t.recovery.version !== t.savedVersion && C(z);
        });
      }
      var re = s(H, 2), oe = S(re), ne = s(oe, 2), se = s(ne, 2), K = s(se, 2);
      x(() => {
        I(L, t.recoveryCopies.length > 1 ? "There are unsaved drafts on this browser." : "There is an unsaved draft on this browser."), oe.disabled = t.restoring || t.recovery.downloadOnly, ne.disabled = t.restoring, se.disabled = t.restoring, K.disabled = t.restoring;
      }), R("click", oe, function(...C) {
        var F;
        (F = t.onrestore) == null || F.apply(this, C);
      }), R("click", ne, function(...C) {
        var F;
        (F = t.ondownload) == null || F.apply(this, C);
      }), R("click", se, function(...C) {
        var F;
        (F = t.ondiscard) == null || F.apply(this, C);
      }), R("click", K, function(...C) {
        var F;
        (F = t.oncontinue) == null || F.apply(this, C);
      }), u(P, U);
    }, h = (P) => {
      var U = Ji(), m = s(S(U), 2), L = s(S(m));
      {
        var w = (ue) => {
          var Y = Ft();
          x(() => I(Y, `Saving replaces server version ${t.savedVersion ?? ""} with the contents shown here.`)), u(ue, Y);
        };
        k(L, (ue) => {
          t.savedVersion && t.recoveryReview.version !== t.savedVersion && ue(w);
        });
      }
      var M = s(m, 2), q = S(M), te = s(q), W = B(te, !0);
      x(() => {
        q.disabled = t.saving || t.conflict, te.disabled = t.saving || t.conflict, I(W, t.savedVersion ? "Review saved version" : "Back to browser drafts");
      }), R("click", q, function(...ue) {
        var Y;
        (Y = t.onsave) == null || Y.apply(this, ue);
      }), R("click", te, function(...ue) {
        var Y;
        (Y = t.onback) == null || Y.apply(this, ue);
      }), u(P, U);
    }, T = (P) => {
      var U = Ki();
      x(() => U.disabled = t.locked), R("click", U, function(...m) {
        var L;
        (L = t.onshowcopies) == null || L.apply(this, m);
      }), u(P, U);
    };
    k(d, (P) => {
      t.recovery ? P(l) : t.recoveryReview ? P(h, 1) : t.recoveryCopies.length && !t.dirty && !t.saving && !t.conflict && P(T, 2);
    });
  }
  u(o, a), St();
}
kt(["change", "click"]);
var Yi = v('<p role="status"> </p>'), Hi = v("<p> </p>"), Gi = v("<p>Publishing now saves your draft, makes it live straight away, and cancels the schedule.</p>"), Zi = v("<strong> </strong> ·", 1), Xi = v('<h2 class="svelte-40q3by"> </h2> <!> <!> <p><!> Scheduled for <time> </time> </p> <div class="publish-now-actions svelte-40q3by"><button type="button" class="button button-secondary button-small">Keep schedule</button> <button type="button" class="button button-small"> </button></div>', 1), Qi = v('<dialog class="publish-now-dialog svelte-40q3by"><!></dialog>');
function $i(o, t) {
  xt(t, !0);
  let i = Te(t, "dialog", 15);
  var a = Qi(), d = S(a);
  {
    var l = (h) => {
      const T = J(() => t.proposal.action === "unpublish");
      var P = Xi(), U = He(P), m = B(U), L = s(U, 2);
      {
        var w = (K) => {
          var C = Yi(), F = B(C, !0);
          x(() => I(F, t.proposal.message)), u(K, C);
        };
        k(L, (K) => {
          t.proposal.message && K(w);
        });
      }
      var M = s(L, 2);
      {
        var q = (K) => {
          var C = Hi(), F = B(C);
          x(() => I(F, `Unpublishing takes this ${t.contentLabel ?? ""} offline, keeps your draft and cancels the schedule.`)), u(K, C);
        }, te = (K) => {
          var C = Gi();
          u(K, C);
        };
        k(M, (K) => {
          e(T) ? K(q) : K(te, -1);
        });
      }
      var W = s(M, 2), ue = S(W);
      {
        var Y = (K) => {
          var C = Zi(), F = He(C), he = B(F, !0);
          x(() => I(he, t.proposal.schedule.title)), u(K, C);
        };
        k(ue, (K) => {
          t.proposal.schedule.title && K(Y);
        });
      }
      var E = s(ue, 2), H = B(E, !0), z = s(E), re = s(W, 2), oe = S(re), ne = s(oe, 2), se = B(ne);
      x((K) => {
        O(U, "id", t.idPrefix + "-publish-now-title"), I(m, `${e(T) ? "Unpublish" : "Publish"} this ${t.contentLabel ?? ""} now?`), O(E, "datetime", t.proposal.schedule.at), I(H, K), I(z, ` · ${t.timezone ?? ""}`), ne.disabled = t.locked, I(se, `${e(T) ? "Unpublish" : "Publish now"} and cancel schedule`);
      }, [() => new Intl.DateTimeFormat(void 0, { timeZone: t.timezone, dateStyle: "medium", timeStyle: "short" }).format(new Date(t.proposal.schedule.at))]), R("click", oe, () => i().close()), R("click", ne, function(...K) {
        var C;
        (C = t.onconfirm) == null || C.apply(this, K);
      }), u(h, P);
    };
    k(d, (h) => {
      t.proposal && h(l);
    });
  }
  Ye(a, (h) => i(h), () => i()), x(() => O(a, "aria-labelledby", t.idPrefix + "-publish-now-title")), u(o, a), St();
}
kt(["click"]);
const eo = /* @__PURE__ */ new Set(["paragraph", "heading", "codeBlock"]);
function qt(o) {
  return o.replace(/^[ \t\n\r\0\v]+|[ \t\n\r\0\v]+$/g, "");
}
function xa(...o) {
  return o.find((t) => typeof t == "string" && t !== "" && t !== "0") ?? "";
}
function to(o, t) {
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
function ao(o, t, i) {
  const a = [], d = [];
  let l = 0;
  function h(m, L = null, w = 0, M = w + m.length) {
    if (m === "") return;
    a.push(m);
    const q = l + m.length;
    L && d.push({ start: l, end: q, field: L, from: w, to: M }), l = q;
  }
  for (const [m, L] of [["title", t], ["excerpt", i]])
    L !== "" && (l && h(`

`), h(L, m));
  const T = l > 0;
  T && h(`

`);
  const P = l;
  function U(m, L) {
    const w = m.type.name;
    if (m.isText || w === "hardBreak") {
      h(m.isText ? m.text : `
`, "body", L);
      return;
    }
    const M = to(w, m.attrs);
    if (M !== null) {
      h(M, "node", L, L + m.nodeSize);
      return;
    }
    m.forEach((q, te, W) => {
      W && !eo.has(w) && h(`
`), U(q, L + 1 + te);
    });
  }
  return U(o, -1), T && l === P && a.pop(), { text: a.join(""), spans: d };
}
function ro(o, t, i) {
  let a = null, d = null;
  for (const l of o) {
    if (l.end <= t) continue;
    if (l.start >= i) break;
    const h = Math.max(l.start, t), T = Math.min(l.end, i), P = l.field === "node" ? l.from : l.from + h - l.start, U = l.field === "node" ? l.to : l.from + T - l.start;
    (d == null ? void 0 : d.field) === l.field && l.field !== "node" ? (d.to = U, d.length += T - h) : d = { field: l.field, from: P, to: U, length: T - h }, (!a || d.length > a.length) && (a = d);
  }
  return a && { field: a.field, from: a.from, to: a.to };
}
function no(o, t, i = "", a = "") {
  if (t.length > 1200 || !qt(t)) return { status: "missing" };
  const { text: d, spans: l } = ao(o, i, a);
  let h = d.indexOf(t);
  if (h === -1 && t.includes("\r") && (t = t.replace(/\r\n?/g, `
`), h = d.indexOf(t)), h === -1) return { status: "missing" };
  if (d.indexOf(t, h + 1) !== -1) return { status: "multiple" };
  const T = ro(l, h, h + t.length);
  return T ? { status: "found", passage: T } : { status: "missing" };
}
var bn = v('<p class="form-alert" role="alert"> </p>'), so = v("<option> </option>"), io = v('<a class="text-link" target="_blank" rel="noopener noreferrer">Arrange series ↗</a>'), oo = v('<details class="settings-section" aria-label="Reading settings"><summary>Reading</summary> <!> <label>Post series</label> <select><option>No series</option><!></select> <div class="series-field-actions svelte-z9265a"><button type="button" class="text-link">Create series</button><button type="button" class="text-link">Refresh list</button><!></div> <p class="microcopy">One ordered series per post. Series membership changes when you publish this post.</p> <label class="page-display-option"><input type="checkbox"/><span>Show table of contents</span></label> <p class="microcopy">Built from section headings when the post has at least two. Visitors can collapse it.</p></details> <dialog class="post-series-dialog svelte-z9265a" aria-label="Create a post series"><form><h2 class="svelte-z9265a">Create a series</h2><p class="microcopy">Create the name now. Add the introduction and arrange its posts in Series.</p> <!> <label>Series title</label><input required="" maxlength="100"/> <div class="series-field-actions svelte-z9265a"><button class="button button-small" type="submit"> </button><button class="button button-secondary button-small" type="button">Cancel</button></div></form></dialog>', 1);
function lo(o, t) {
  const i = ea();
  xt(t, !0);
  let a = Te(t, "value", 19, () => ({})), d = Te(t, "options", 31, () => pt([])), l = Te(t, "disabled", 3, !1), h = Te(t, "onbusy", 3, () => {
  }), T = y(""), P = y(""), U = y(!1), m = y(void 0);
  const L = (f) => t.onchange({ seriesId: a().seriesId ?? null, showToc: a().showToc ?? !1, ...f });
  async function w() {
    r(P, "");
    try {
      d((await t.request("GET")).items);
    } catch (f) {
      r(P, f.message, !0);
    }
  }
  async function M(f) {
    var V;
    if (f.preventDefault(), !(e(U) || l())) {
      r(U, !0), h()(!0), r(P, "");
      try {
        const de = await t.request("POST", { title: e(T) });
        d([...d(), de].sort((Ge, Ke) => Ge.title.localeCompare(Ke.title))), L({ seriesId: de.id }), r(T, ""), (V = e(m)) == null || V.close();
      } catch (de) {
        r(P, de.message, !0);
      } finally {
        r(U, !1), h()(!1);
      }
    }
  }
  var q = oo(), te = He(q), W = s(S(te), 2);
  {
    var ue = (f) => {
      var V = bn(), de = B(V, !0);
      x(() => I(de, e(P))), u(f, V);
    };
    k(W, (f) => {
      var V;
      e(P) && !((V = e(m)) != null && V.open) && f(ue);
    });
  }
  var Y = s(W, 2), E = s(Y, 2), H = S(E);
  H.value = H.__value = "";
  var z = s(H);
  It(z, 17, d, Jt, (f, V) => {
    var de = so(), Ge = B(de, !0), Ke = {};
    x(() => {
      I(Ge, e(V).title), Ke !== (Ke = e(V).id) && (de.value = (de.__value = Ke) ?? "");
    }), u(f, de);
  });
  var re;
  Aa(E);
  var oe = s(E, 2), ne = S(oe), se = s(ne), K = s(se);
  {
    var C = (f) => {
      var V = io();
      x(() => O(V, "href", t.manageUrl)), u(f, V);
    };
    k(K, (f) => {
      t.manageUrl && f(C);
    });
  }
  var F = s(oe, 4), he = S(F), ie = s(te, 2), Z = S(ie), j = s(S(Z), 3);
  {
    var $ = (f) => {
      var V = bn(), de = B(V, !0);
      x(() => I(de, e(P))), u(f, V);
    };
    k(j, (f) => {
      e(P) && f($);
    });
  }
  var ye = s(j, 2), Me = s(ye), xe = s(Me, 2), ze = S(xe), p = B(ze, !0), A = s(ze);
  Ye(ie, (f) => r(m, f), () => e(m)), x((f) => {
    O(Y, "for", i + "-series"), O(E, "id", i + "-series"), E.disabled = l(), re !== (re = a().seriesId ?? "") && (E.value = (E.__value = re) ?? "", rr(E, re)), ne.disabled = l(), se.disabled = l(), la(he, a().showToc ?? !1), he.disabled = l(), O(ye, "for", i + "-new-title"), O(Me, "id", i + "-new-title"), Me.disabled = e(U), ze.disabled = f, I(p, e(U) ? "Creating…" : "Create and select"), A.disabled = e(U);
  }, [() => e(U) || !e(T).trim()]), R("change", E, (f) => L({ seriesId: f.currentTarget.value || null })), R("click", ne, () => {
    r(P, ""), e(m).showModal();
  }), R("click", se, w), R("change", he, (f) => L({ showToc: f.currentTarget.checked })), $t("cancel", ie, (f) => {
    e(U) && f.preventDefault();
  }), $t("submit", Z, M), Ia(Me, () => e(T), (f) => r(T, f)), R("click", A, () => e(m).close()), u(o, q), St();
}
kt(["change", "click"]);
function tr(o) {
  return o.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160).replace(/-$/g, "");
}
var co = v('<li class="tag-input-chip"><span> </span><button type="button">×</button></li>'), uo = v('<ul class="tag-input-selected" aria-label="Selected tags"></ul>'), vo = v("<span> </span><small>New tag</small>", 1), fo = v("<span> </span>"), go = v('<li role="option"><button type="button" tabindex="-1"><!></button></li>'), bo = v('<ul class="tag-input-options" role="listbox" aria-label="Available tags"></ul>'), ho = v('<p class="microcopy" role="status">Creating tag…</p>'), po = v('<p class="microcopy" role="status">Finding tags…</p>'), mo = v('<p class="microcopy" role="status"> </p>'), yo = v('<p class="tag-input-error" role="alert"> </p>'), _o = v('<div class="tag-input"><label>Tags</label> <!> <div class="tag-input-control"><input type="text" role="combobox" aria-autocomplete="list" autocomplete="off" spellcheck="false" maxlength="100" placeholder="Find or create a tag…"/> <!></div> <p class="microcopy"> </p> <!> <!></div>');
function wo(o, t) {
  const i = ea();
  xt(t, !0);
  let a = Te(t, "terms", 19, () => []), d = Te(t, "selectedIds", 19, () => []), l = Te(t, "disabled", 3, !1), h = Te(t, "onsearch", 3, null), T = Te(t, "oncreate", 3, null);
  const P = i + "-tags", U = i + "-choices", m = i + "-help", L = i + "-error";
  let w, M, q = y(""), te = y(!1), W = y(0), ue = y([]), Y = y(!1), E = y(!1), H = y(""), z = !1, re = 0, oe = 0, ne, se, K;
  const C = (_) => _.trim().replace(/\s+/gu, " "), F = (_) => C(_).toLowerCase(), he = J(() => d().length >= 50), ie = J(() => l() || e(he)), Z = J(() => [...new Map([...a(), ...e(ue)].filter((_) => (_ == null ? void 0 : _.type) === "tag" && typeof _.id == "string" && typeof _.name == "string").map((_) => [_.id, _])).values()]), j = J(() => d().map((_) => e(Z).find((ae) => ae.id === _)).filter(Boolean)), $ = J(() => e(Z).find((_) => F(_.name) === F(e(q)))), ye = J(() => e(Z).filter((_) => !d().includes(_.id) && F(_.name).includes(F(e(q)))).sort((_, ae) => F(_.name) === F(e(q)) ? -1 : F(ae.name) === F(e(q)) ? 1 : _.name.localeCompare(ae.name)).slice(0, 10)), Me = J(() => !!T() && !!C(e(q)) && [...C(e(q))].length <= 100 && !e($) && !e(Y)), xe = J(() => [...e(ye).map((_) => ({ term: _ })), ...e(Me) ? [{ create: !0 }] : []]), ze = J(() => e(te) && !e(ie) && !e(E) && e(xe).length > 0), p = J(() => e(ze) && e(xe)[e(W)] ? U + "-" + e(W) : void 0);
  function A() {
    clearTimeout(ne), ++re, se == null || se.abort(), se = null, r(Y, !1);
  }
  function f() {
    r(te, !1), r(W, 0), A();
  }
  function V() {
    if (A(), !h() || e(ie) || e(E) || !z) return;
    const _ = re, ae = C(e(q)), Re = new AbortController();
    se = Re, r(Y, !0), ne = setTimeout(async () => {
      try {
        const Ae = await h()(ae, { signal: Re.signal });
        if (!z || _ !== re || l() || e(he) || Re.signal.aborted) return;
        r(ue, Array.isArray(Ae) ? Ae : []), r(W, 0);
      } catch (Ae) {
        z && _ === re && !Re.signal.aborted && r(H, Ae.message || "Could not find tags. Try again.", !0);
      } finally {
        z && _ === re && r(Y, !1);
      }
    }, 200);
  }
  function de(_) {
    r(q, _, !0), r(te, !0), r(W, 0), r(H, ""), r(ue, []), V();
  }
  function Ge() {
    e(ie) || e(E) || (r(te, !0), r(W, 0), V());
  }
  async function Ke(_) {
    !z || e(ie) || e(E) || d().includes(_.id) || (t.onadd(_), r(q, ""), r(H, ""), f(), await wt(), z && !l() && !e(he) && (w != null && w.contains(document.activeElement)) && (M == null || M.focus()));
  }
  async function ot() {
    if (!z || e(ie) || e(E) || !e(Me)) return;
    const _ = C(e(q)), ae = ++oe, Re = new AbortController();
    K = Re, r(E, !0), r(H, ""), f();
    try {
      const Ae = await T()(_, { signal: Re.signal });
      if (!z || ae !== oe || l() || e(he) || Re.signal.aborted) return;
      if (!Ae || Ae.type !== "tag" || typeof Ae.id != "string" || typeof Ae.name != "string") throw new Error("The server returned an invalid tag. Try again.");
      d().includes(Ae.id) || t.onadd(Ae), r(q, "");
    } catch (Ae) {
      z && ae === oe && !Re.signal.aborted && (r(H, Ae.message || "Could not create this tag. Try again.", !0), r(te, !!(w != null && w.contains(document.activeElement))));
    } finally {
      z && ae === oe && (r(E, !1), K = null, await wt(), !l() && !e(he) && (w != null && w.contains(document.activeElement)) && (M == null || M.focus()));
    }
  }
  async function st(_) {
    var ae;
    l() || (t.onremove(_), await wt(), !(!z || l()) && (e(he) ? (ae = w == null ? void 0 : w.querySelector(".tag-input-chip button:not(:disabled)")) == null || ae.focus() : M == null || M.focus()));
  }
  function et(_) {
    const ae = e(xe)[_];
    ae != null && ae.term ? Ke(ae.term) : ae != null && ae.create && ot();
  }
  function ve(_) {
    if (!(_.isComposing || _.keyCode === 229 || _.ctrlKey || _.metaKey || _.altKey || _.shiftKey || e(ie) || e(E))) {
      if (_.key === "Escape") {
        e(te) && (_.preventDefault(), _.stopPropagation(), f());
        return;
      }
      if (_.key === "ArrowDown" || _.key === "ArrowUp") {
        if (!e(xe).length) return;
        _.preventDefault(), e(te) ? r(W, (e(W) + (_.key === "ArrowDown" ? 1 : -1) + e(xe).length) % e(xe).length) : (r(te, !0), r(W, _.key === "ArrowDown" ? 0 : e(xe).length - 1, !0));
      } else _.key === "Enter" && e(te) && e(xe).length && (_.preventDefault(), et(Math.min(e(W), e(xe).length - 1)));
    }
  }
  function _e(_) {
    w != null && w.contains(_.relatedTarget) || f();
  }
  ca(() => {
    e(ie) && (f(), ++oe, K == null || K.abort(), K = null, r(E, !1));
  }), nr(() => (z = !0, () => {
    z = !1, A(), ++oe, K == null || K.abort();
  }));
  var X = _o(), Ue = S(X), Ze = s(Ue, 2);
  {
    var pe = (_) => {
      var ae = uo();
      It(ae, 21, () => e(j), (Re) => Re.id, (Re, Ae) => {
        var dt = co(), vt = S(dt), Et = B(vt, !0), ct = s(vt);
        x(() => {
          I(Et, e(Ae).name), ct.disabled = l(), O(ct, "aria-label", "Remove tag " + e(Ae).name);
        }), R("click", ct, () => st(e(Ae).id)), u(Re, dt);
      }), u(_, ae);
    };
    k(Ze, (_) => {
      e(j).length && _(pe);
    });
  }
  var Ee = s(Ze, 2), D = S(Ee);
  Ye(D, (_) => M = _, () => M);
  var fe = s(D, 2);
  {
    var ge = (_) => {
      var ae = bo();
      It(ae, 21, () => e(xe), Jt, (Re, Ae, dt) => {
        var vt = go();
        let Et;
        var ct = S(vt);
        let g;
        var N = S(ct);
        {
          var me = (Ie) => {
            var Je = vo(), Ne = He(Je), le = B(Ne);
            x((it) => I(le, `Create tag “${it ?? ""}”`), [() => C(e(q))]), u(Ie, Je);
          }, De = (Ie) => {
            var Je = fo(), Ne = B(Je, !0);
            x(() => I(Ne, e(Ae).term.name)), u(Ie, Je);
          };
          k(N, (Ie) => {
            e(Ae).create ? Ie(me) : Ie(De, -1);
          });
        }
        x(() => {
          O(vt, "aria-selected", dt === e(W)), O(vt, "id", U + "-" + dt), Et = Ct(vt, 1, "", null, Et, { chosen: dt === e(W) }), g = Ct(ct, 1, "", null, g, { "tag-input-create": e(Ae).create });
        }), R("pointerdown", ct, (Ie) => Ie.preventDefault()), R("click", ct, () => et(dt)), u(Re, vt);
      }), x(() => O(ae, "id", U)), u(_, ae);
    };
    k(fe, (_) => {
      e(ze) && _(ge);
    });
  }
  var Le = s(Ee, 2), $e = B(Le, !0), Ve = s(Le, 2);
  {
    var bt = (_) => {
      var ae = ho();
      u(_, ae);
    }, ht = (_) => {
      var ae = po();
      u(_, ae);
    }, Dt = (_) => {
      var ae = mo(), Re = B(ae, !0);
      x((Ae) => I(Re, Ae), [() => e($) && d().includes(e($).id) ? "This tag is already selected." : "No matching tags."]), u(_, ae);
    }, lt = J(() => e(te) && !e(xe).length && C(e(q)));
    k(Ve, (_) => {
      e(E) ? _(bt) : e(Y) ? _(ht, 1) : e(lt) && _(Dt, 2);
    });
  }
  var Pt = s(Ve, 2);
  {
    var Ut = (_) => {
      var ae = yo(), Re = B(ae, !0);
      x(() => {
        O(ae, "id", L), I(Re, e(H));
      }), u(_, ae);
    };
    k(Pt, (_) => {
      e(H) && _(Ut);
    });
  }
  Ye(X, (_) => w = _, () => w), x(() => {
    O(Ue, "for", P), O(D, "id", P), O(D, "aria-expanded", e(ze)), O(D, "aria-controls", U), O(D, "aria-activedescendant", e(p)), O(D, "aria-describedby", m + (e(H) ? " " + L : "")), Bt(D, e(q)), D.disabled = e(ie), D.readOnly = e(E), O(D, "aria-busy", e(E) || e(Y)), O(Le, "id", m), I($e, e(he) ? "Remove a topic to add another. Up to 50 topics per post." : "Choose a tag or type a new name. Press Enter to add it.");
  }), R("focusout", X, _e), $t("focus", D, Ge), R("input", D, (_) => de(_.currentTarget.value)), R("keydown", D, ve), u(o, X), St();
}
kt(["focusout", "click", "input", "keydown", "pointerdown"]);
var ko = v('<label class="page-display-option"><input type="checkbox"/><span> </span></label>'), xo = v('<p class="microcopy">No categories yet. Create them in the workspace.</p>'), So = v('<div class="page-display-option"><span> </span><button class="text-link danger-text" type="button">Remove</button></div>'), To = v('<fieldset><legend>Unavailable topics</legend> <p class="microcopy">These topics no longer exist. Remove them before saving.</p> <!></fieldset>'), Co = v('<p class="microcopy" role="status"> </p>'), Io = v('<details class="settings-section taxonomy-settings" open=""><summary>Categories and tags</summary> <fieldset><legend>Categories</legend> <!></fieldset> <!> <!> <!></details>'), Po = v('<img class="featured-image-preview"/>'), Eo = v('<button class="text-link danger-text" type="button">Remove sharing image</button>'), Ao = v('<!> <section class="settings-section seo-settings"><details><summary>Search &amp; sharing</summary> <div class="metadata-fields"><p class="microcopy">Leave these empty to use the document title and summary.</p> <label>Search title</label><input maxlength="200"/> <label>Search description</label><textarea rows="3" maxlength="500"></textarea> <div class="search-result-preview" aria-label="Search result preview"><strong> </strong><p> </p></div> <label>Sharing title</label><input maxlength="200"/> <label>Sharing description</label><textarea rows="3" maxlength="500"></textarea> <p class="metadata-label">Sharing image</p> <!> <div class="featured-image-actions"><button class="button button-secondary button-small" type="button"> </button><!></div> <p class="microcopy">Posts use their featured image when no sharing image is selected.</p> <label class="page-display-option"><input type="checkbox"/><span>Hide from search engines</span></label> <p class="microcopy">Adds noindex and excludes this document from the sitemap. This does not make it private.</p></div></details></section>', 1);
function Oo(o, t) {
  const i = ea();
  xt(t, !0);
  let a = Te(t, "taxonomyIds", 19, () => []), d = Te(t, "terms", 19, () => []), l = Te(t, "excerpt", 3, ""), h = Te(t, "onTagSearch", 3, null), T = Te(t, "onTagCreate", 3, null), P = Te(t, "onterms", 3, () => {
  });
  const U = J(() => a().filter((f) => !d().some((V) => V.id === f)));
  function m(f, V) {
    t.onchange({ seo: { ...t.seo, [f]: V } });
  }
  function L(f, V) {
    const de = V.currentTarget;
    if (t.locked || de.checked && (a().includes(f) || a().length >= 50)) {
      de.checked = a().includes(f);
      return;
    }
    t.onchange({ taxonomyIds: de.checked ? [...a(), f] : a().filter((Ge) => Ge !== f) });
  }
  var w = Ao(), M = He(w);
  {
    var q = (f) => {
      var V = Io(), de = s(S(V), 2), Ge = s(S(de), 2);
      It(Ge, 17, () => d().filter((_e) => _e.type === "category"), Jt, (_e, X) => {
        var Ue = ko(), Ze = S(Ue), pe = s(Ze), Ee = B(pe, !0);
        x((D, fe) => {
          la(Ze, D), Ze.disabled = fe, I(Ee, e(X).name);
        }, [() => a().includes(e(X).id), () => !a().includes(e(X).id) && a().length >= 50]), R("change", Ze, (D) => L(e(X).id, D)), u(_e, Ue);
      }, (_e) => {
        var X = xo();
        u(_e, X);
      });
      var Ke = s(de, 2);
      {
        let _e = J(() => d().filter((X) => X.type === "tag"));
        wo(Ke, { get terms() {
          return e(_e);
        }, get selectedIds() {
          return a();
        }, get disabled() {
          return t.locked;
        }, get onsearch() {
          return h();
        }, get oncreate() {
          return T();
        }, onadd: (X) => {
          t.locked || a().includes(X.id) || a().length >= 50 || (P()([X]), t.onchange({ taxonomyIds: [...a(), X.id] }));
        }, onremove: (X) => {
          t.locked || t.onchange({ taxonomyIds: a().filter((Ue) => Ue !== X) });
        } });
      }
      var ot = s(Ke, 2);
      {
        var st = (_e) => {
          var X = To(), Ue = s(S(X), 4);
          It(Ue, 17, () => e(U), Jt, (Ze, pe) => {
            var Ee = So(), D = S(Ee), fe = B(D), ge = s(D);
            x((Le, $e) => {
              I(fe, `Topic ${Le ?? ""}`), ge.disabled = t.locked, O(ge, "aria-label", $e);
            }, [() => e(pe).slice(0, 8), () => "Remove unavailable topic " + e(pe).slice(0, 8)]), R("click", ge, () => t.onchange({ taxonomyIds: a().filter((Le) => Le !== e(pe)) })), u(Ze, Ee);
          }), x(() => X.disabled = t.locked), u(_e, X);
        };
        k(ot, (_e) => {
          e(U).length && _e(st);
        });
      }
      var et = s(ot, 2);
      {
        var ve = (_e) => {
          var X = Co(), Ue = B(X);
          x(() => I(Ue, `${a().length ?? ""} terms selected. ${a().length > 50 ? "Choose up to 50 before saving." : "Remove one to choose another."}`)), u(_e, X);
        };
        k(et, (_e) => {
          a().length >= 50 && _e(ve);
        });
      }
      x(() => de.disabled = t.locked), u(f, V);
    };
    k(M, (f) => {
      t.isPost && f(q);
    });
  }
  var te = s(M, 2), W = S(te), ue = s(S(W), 2), Y = s(S(ue), 2), E = s(Y), H = s(E, 2), z = s(H), re = s(z, 2), oe = S(re), ne = B(oe, !0), se = s(oe), K = B(se, !0), C = s(re, 2), F = s(C), he = s(F, 2), ie = s(he), Z = s(ie, 4);
  {
    var j = (f) => {
      var V = Po();
      x(() => {
        O(V, "src", t.seo.socialImage.src), O(V, "alt", t.seo.socialImage.alt || "");
      }), u(f, V);
    };
    k(Z, (f) => {
      t.seo.socialImage && f(j);
    });
  }
  var $ = s(Z, 2), ye = S($), Me = B(ye, !0), xe = s(ye);
  {
    var ze = (f) => {
      var V = Eo();
      x(() => V.disabled = t.locked), R("click", V, () => m("socialImage", null)), u(f, V);
    };
    k(xe, (f) => {
      t.seo.socialImage && f(ze);
    });
  }
  var p = s($, 4), A = S(p);
  x(() => {
    O(Y, "for", i + "-seo-title"), O(E, "id", i + "-seo-title"), Bt(E, t.seo.title), E.disabled = t.locked, O(H, "for", i + "-description"), O(z, "id", i + "-description"), Bt(z, t.seo.description), z.disabled = t.locked, I(ne, t.seo.title || t.title || "Untitled"), I(K, t.seo.description || l() || "Your page summary will appear here."), O(C, "for", i + "-social-title"), O(F, "id", i + "-social-title"), Bt(F, t.seo.socialTitle), F.disabled = t.locked, O(he, "for", i + "-social-description"), O(ie, "id", i + "-social-description"), Bt(ie, t.seo.socialDescription), ie.disabled = t.locked, ye.disabled = t.locked, I(Me, t.seo.socialImage ? "Change sharing image" : "Choose sharing image"), la(A, t.seo.noIndex), A.disabled = t.locked;
  }), R("input", E, (f) => m("title", f.currentTarget.value)), R("input", z, (f) => m("description", f.currentTarget.value)), R("input", F, (f) => m("socialTitle", f.currentTarget.value)), R("input", ie, (f) => m("socialDescription", f.currentTarget.value)), R("click", ye, function(...f) {
    var V;
    (V = t.onimage) == null || V.apply(this, f);
  }), R("change", A, (f) => m("noIndex", f.currentTarget.checked)), u(o, w), St();
}
kt(["change", "click", "input"]);
const kn = /^[a-z][a-zA-Z0-9]{0,39}$/;
function gt(o) {
  if (!o || typeof o != "object" || Array.isArray(o)) return [];
  if (Object.hasOwn(o, "areas")) {
    if (Object.keys(o).length !== 1 || !o.areas || typeof o.areas != "object" || Array.isArray(o.areas) || Object.keys(o.areas).length > 8) return [];
    const t = {};
    for (const i of Object.keys(o.areas).sort()) {
      const a = hn(o.areas[i]);
      if (!kn.test(i) || !a || a.area !== i) return [];
      t[i] = a;
    }
    return Object.keys(t).length ? { areas: t } : [];
  }
  return hn(o) || [];
}
function hn(o) {
  if (!o || typeof o != "object" || Array.isArray(o)) return null;
  const t = o.mode;
  if (t === "default" || !["none", "variation"].includes(t) || typeof o.theme != "string" || o.theme.length > 40 || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(o.theme) || typeof o.area != "string" || !kn.test(o.area)) return null;
  const i = t === "variation" ? ["mode", "theme", "area", "variationId"] : ["mode", "theme", "area"];
  if (Object.keys(o).some((d) => !i.includes(d))) return null;
  const a = { mode: t, theme: o.theme, area: o.area };
  if (t === "variation") {
    if (typeof o.variationId != "string" || !/^[a-f0-9]{32}$/.test(o.variationId)) return null;
    a.variationId = o.variationId;
  }
  return a;
}
function xn(o, t, i = !1) {
  const a = gt(o);
  if (Array.isArray(a)) return [];
  const d = [t.area, ...t.aliases || []];
  if (a.areas) {
    const l = d.find((h) => Object.hasOwn(a.areas, h));
    return l ? a.areas[l] : [];
  }
  return d.includes(a.area) || i ? a : [];
}
function Ro(o, t, i, a = !1) {
  const d = gt(o), l = gt(i);
  if (!a && !d.areas) return l;
  const h = Array.isArray(d) ? {} : d.areas ? { ...d.areas } : { [d.area]: d };
  for (const T of [t.area, ...t.aliases || []]) delete h[T];
  if (!Array.isArray(l)) {
    if (Object.keys(h).length >= 8) throw new RangeError("Remove unavailable overrides before adding another sidebar exception.");
    h[t.area] = { ...l, area: t.area };
  }
  return gt({ areas: h });
}
function Do(o, t) {
  const i = gt(o);
  if (!i.areas) return [];
  const a = t.flatMap((d) => [d.area, ...d.aliases || []]);
  return Object.keys(i.areas).filter((d) => !a.includes(d));
}
function Sn(o, t = {}) {
  const i = gt(o);
  return Array.isArray(i) ? "default" : i.areas ? Sn(xn(i, t), t) : !t.supported || i.theme !== t.theme || ![t.area, ...t.aliases || []].includes(i.area) ? "unavailable" : i.mode === "none" ? t.allowNone ? "none" : "unavailable" : t.allowVariations && (t.variations || []).some((a) => a.id === i.variationId) ? i.variationId : "unavailable";
}
var Uo = v('<h3 class="svelte-v8xtk7"> </h3>'), Lo = v('<span class="sidebar-override-badge svelte-v8xtk7"> </span>'), jo = v('<option disabled="">Saved choice unavailable</option>'), No = v("<option>No sidebar</option>"), Bo = v("<option> </option>"), Mo = v(`<p class="sidebar-choice-warning svelte-v8xtk7" role="status">The saved sidebar choice is unavailable in this theme. The website follows the site default.
                        Choose another option or reset this page.</p>`), zo = v('<button class="text-link sidebar-choice-reset svelte-v8xtk7" type="button"> </button>'), qo = v('<p class="microcopy"> </p>'), Fo = v('<details class="sidebar-override svelte-v8xtk7"><summary class="svelte-v8xtk7"> <!></summary> <div class="sidebar-override-fields svelte-v8xtk7"><label> </label> <select class="svelte-v8xtk7"><option>Follow site default</option><!><!><!></select> <!> <p class="microcopy">An exception changes this page when published. Shared sidebars are still edited in Appearance.</p> <!> <!></div></details>'), Vo = v('<p class="microcopy">This theme uses its own layout and does not offer page sidebar overrides.</p>'), Jo = v('<div class="sidebar-region svelte-v8xtk7"><!> <div class="sidebar-inheritance svelte-v8xtk7"><span class="sidebar-inheritance-label svelte-v8xtk7"> </span> <strong class="svelte-v8xtk7"> </strong> <p class="microcopy svelte-v8xtk7"><!></p></div> <!></div>');
function Ko(o, t) {
  const i = ea();
  xt(t, !0);
  let a = Te(t, "value", 19, () => []), d = Te(t, "locked", 3, !1), l = Te(t, "loading", 3, !1), h = Te(t, "multiple", 3, !1);
  const T = i + "-sidebar", P = J(() => Sn(a(), t.options)), U = J(() => t.options.inheritedLabel || "Theme layout"), m = J(() => t.options.contextLabel || "Pages");
  let L = J(() => e(P) !== "default"), w = y(void 0);
  function M(Z) {
    if (d() || l()) return;
    const j = Z.currentTarget.value;
    if (j === "default") {
      q();
      return;
    }
    if (!t.options.supported) return;
    let $;
    if (j === "none" && t.options.allowNone) $ = { mode: "none", theme: t.options.theme, area: t.options.area };
    else {
      const ye = (t.options.variations || []).find((Me) => Me.id === j);
      t.options.allowVariations && ye && ($ = gt(ye.choice));
    }
    (!$ || t.onchange($) === !1) && (Z.currentTarget.value = e(P));
  }
  async function q() {
    var Z;
    d() || l() || (t.onchange([]), r(L, !1), await wt(), (Z = e(w)) == null || Z.focus());
  }
  var te = Jo(), W = S(te);
  {
    var ue = (Z) => {
      var j = Uo(), $ = B(j, !0);
      x(() => I($, t.options.label || "Sidebar")), u(Z, j);
    };
    k(W, (Z) => {
      h() && Z(ue);
    });
  }
  var Y = s(W, 2), E = S(Y), H = B(E, !0), z = s(E, 2), re = B(z, !0), oe = s(z, 2), ne = S(oe);
  {
    var se = (Z) => {
      var j = Ft();
      x(($) => I(j, `Follows the ${$ ?? ""} default in Appearance. Published sidebar
                changes apply automatically.`), [() => e(m).toLowerCase()]), u(Z, j);
    }, K = (Z) => {
      var j = Ft(`The saved page override is unavailable,
                so this page follows the site default.`);
      u(Z, j);
    }, C = (Z) => {
      var j = Ft();
      x(($) => I(j, `The default for ${$ ?? ""} is managed in Appearance.
                This page uses an override below.`), [() => e(m).toLowerCase()]), u(Z, j);
    };
    k(ne, (Z) => {
      e(P) === "default" ? Z(se) : e(P) === "unavailable" ? Z(K, 1) : Z(C, -1);
    });
  }
  var F = s(Y, 2);
  {
    var he = (Z) => {
      var j = Fo(), $ = S(j), ye = S($), Me = s(ye);
      {
        var xe = (D) => {
          var fe = Lo(), ge = B(fe, !0);
          x(() => I(ge, e(P) === "unavailable" ? "Unavailable" : "Custom")), u(D, fe);
        };
        k(Me, (D) => {
          e(P) !== "default" && D(xe);
        });
      }
      Ye($, (D) => r(w, D), () => e(w));
      var ze = s($, 2), p = S(ze), A = B(p, !0), f = s(p, 2), V = S(f);
      V.value = V.__value = "default";
      var de = s(V);
      {
        var Ge = (D) => {
          var fe = jo();
          fe.value = fe.__value = "unavailable", u(D, fe);
        };
        k(de, (D) => {
          e(P) === "unavailable" && D(Ge);
        });
      }
      var Ke = s(de);
      {
        var ot = (D) => {
          var fe = No();
          fe.value = fe.__value = "none", u(D, fe);
        };
        k(Ke, (D) => {
          t.options.supported && t.options.allowNone && D(ot);
        });
      }
      var st = s(Ke);
      {
        var et = (D) => {
          var fe = Vt(), ge = He(fe);
          It(ge, 17, () => t.options.variations || [], Jt, (Le, $e) => {
            var Ve = Bo(), bt = B(Ve, !0), ht = {};
            x(() => {
              I(bt, e($e).name), ht !== (ht = e($e).id) && (Ve.value = (Ve.__value = ht) ?? "");
            }), u(Le, Ve);
          }), u(D, fe);
        };
        k(st, (D) => {
          t.options.supported && t.options.allowVariations && D(et);
        });
      }
      var ve;
      Aa(f);
      var _e = s(f, 2);
      {
        var X = (D) => {
          var fe = Mo();
          u(D, fe);
        };
        k(_e, (D) => {
          e(P) === "unavailable" && D(X);
        });
      }
      var Ue = s(_e, 4);
      {
        var Ze = (D) => {
          var fe = zo(), ge = B(fe, !0);
          x(() => {
            fe.disabled = d() || l(), I(ge, h() ? "Reset this sidebar" : "Reset to site default");
          }), R("click", fe, q), u(D, fe);
        };
        k(Ue, (D) => {
          e(P) !== "default" && D(Ze);
        });
      }
      var pe = s(Ue, 2);
      {
        var Ee = (D) => {
          var fe = qo(), ge = B(fe);
          x(() => I(ge, `No reusable sidebars have been published for this ${h() ? "region" : "theme"} yet.`)), u(D, fe);
        };
        k(pe, (D) => {
          t.options.supported && t.options.allowVariations && !(t.options.variations || []).length && D(Ee);
        });
      }
      x(() => {
        I(ye, h() ? "Override this sidebar" : "Override for this page"), O(p, "for", T), I(A, h() ? t.options.label : "This page's sidebar"), O(f, "id", T), f.disabled = d() || l(), ve !== (ve = e(P)) && (f.value = (f.__value = ve) ?? "", rr(f, ve));
      }), R("change", f, M), wn("open", "toggle", j, (D) => r(L, D), () => e(L)), u(Z, j);
    }, ie = (Z) => {
      var j = Vo();
      u(Z, j);
    };
    k(F, (Z) => {
      t.options.supported || e(P) !== "default" ? Z(he) : Z(ie, -1);
    });
  }
  x(() => {
    O(te, "data-sidebar-region", t.options.area || "default"), I(H, e(P) === "default" ? h() ? "Site default" : "Sidebar" : "Site default sidebar"), I(re, e(U));
  }), u(o, te), St();
}
kt(["change", "click"]);
var Wo = v(`<div class="sidebar-choice-warning svelte-1pfn81n" role="status"><p class="svelte-1pfn81n">This page also has saved overrides for regions no longer offered by this theme. They are kept until you
                remove them.</p><button class="text-link svelte-1pfn81n" type="button">Remove unavailable overrides</button></div>`), Yo = v('<button class="text-link sidebar-choice-reset-all svelte-1pfn81n" type="button">Reset all sidebars to site defaults</button>'), Ho = v('<a class="text-link svelte-1pfn81n" target="_blank" rel="noopener noreferrer">Manage site sidebars <span aria-hidden="true">&#8599;</span></a>'), Go = v('<button class="text-link svelte-1pfn81n" type="button"> </button>'), Zo = v('<p class="sidebar-choice-warning svelte-1pfn81n" role="alert"> </p>'), Xo = v('<section class="settings-section sidebar-selection svelte-1pfn81n"><p class="eyebrow">Site layout</p> <!> <!> <div class="sidebar-choice-actions svelte-1pfn81n"><!> <!> <!></div> <!></section>');
function Qo(o, t) {
  xt(t, !0);
  let i = Te(t, "value", 19, () => []), a = Te(t, "locked", 3, !1), d = y(void 0), l = y(Qt(() => t.options));
  const h = J(() => {
    var p;
    return (p = e(l).regions) != null && p.length ? e(l).regions : [e(l)];
  }), T = J(() => e(h).length > 1), P = J(() => Do(i(), e(h))), U = J(() => gt(i())), m = J(() => !Array.isArray(e(U))), L = J(() => e(m) && !e(U).areas && !e(h).some((p) => [p.area, ...p.aliases || []].includes(e(U).area)));
  let w = y(!1), M = y(""), q = !1, te = 0, W = null, ue;
  function Y(p, A) {
    if (a() || e(w)) return !1;
    try {
      const f = e(L) && p === e(h)[0] ? [] : i(), V = Ro(f, p, A, e(T));
      return r(M, ""), t.onchange(V), !0;
    } catch (f) {
      return r(M, f.message || "This sidebar exception could not be changed.", !0), !1;
    }
  }
  async function E() {
    var p, A;
    await wt(), (A = (p = e(d)) == null ? void 0 : p.querySelector("summary, .sidebar-choice-actions a, .sidebar-choice-actions button")) == null || A.focus();
  }
  function H() {
    a() || e(w) || (r(M, ""), t.onchange([]), E());
  }
  function z() {
    if (a() || e(w) || !e(U).areas) return;
    const p = Object.fromEntries(Object.entries(e(U).areas).filter(([A]) => !e(P).includes(A)));
    r(M, ""), t.onchange(gt({ areas: p })), E();
  }
  function re(p) {
    return p && typeof p == "object" && !Array.isArray(p) && typeof p.supported == "boolean" && typeof p.theme == "string" && (p.area === null || typeof p.area == "string") && (p.label === void 0 || typeof p.label == "string") && (p.aliases === void 0 || Array.isArray(p.aliases) && p.aliases.every((A) => typeof A == "string")) && (p.contextLabel === void 0 || typeof p.contextLabel == "string") && (p.inheritedLabel === void 0 || typeof p.inheritedLabel == "string") && (p.inheritedMode === void 0 || ["theme", "none", "area", "variation"].includes(p.inheritedMode)) && typeof p.allowNone == "boolean" && typeof p.allowVariations == "boolean" && Array.isArray(p.variations) && p.variations.every((A) => A && typeof A == "object" && !Array.isArray(A) && typeof A.id == "string" && /^[a-f0-9]{32}$/.test(A.id) && typeof A.name == "string" && gt(A.choice).variationId === A.id && A.choice.theme === p.theme && [p.area, ...p.aliases || []].includes(A.choice.area));
  }
  function oe(p) {
    return re(p) && (p.manageUrl === null || p.manageUrl === void 0 || typeof p.manageUrl == "string") && typeof p.refreshUrl == "string" && (p.regions === void 0 || Array.isArray(p.regions) && p.regions.length <= 8 && p.regions.every((A) => re(A) && A.theme === p.theme && typeof A.area == "string" && /^[a-z][a-zA-Z0-9]{0,39}$/.test(A.area)) && new Set(p.regions.map((A) => A.area)).size === p.regions.length);
  }
  async function ne() {
    if (!q || a() || e(w) || !e(l).refreshUrl) return;
    const p = ++te;
    W = new AbortController();
    const A = W;
    r(w, !0), r(M, ""), ue = setTimeout(() => A.abort(), 1e4);
    try {
      if (new URL(e(l).refreshUrl, window.location.href).origin !== window.location.origin) throw new Error("Sidebar choices must be refreshed from this site.");
      const V = await fetch(e(l).refreshUrl, { credentials: "same-origin", headers: { Accept: "application/json" }, signal: A.signal }), de = await V.json().catch(() => null);
      if (!q || p !== te) return;
      if (!V.ok || V.redirected) throw new Error("Sidebar choices could not be refreshed. Check your session and try again.");
      if (!oe(de)) throw new Error("Sidebar choices could not be read. Try refreshing them again.");
      r(l, de);
    } catch (f) {
      q && p === te && r(M, f.name === "AbortError" ? "Refreshing sidebar choices took too long. Try again." : f.message || "Sidebar choices could not be refreshed. Try again.", !0);
    } finally {
      clearTimeout(ue), q && p === te && (r(w, !1), W = null);
    }
  }
  nr(() => {
    q = !0;
    const p = () => {
      ne();
    };
    return window.addEventListener("focus", p), () => {
      q = !1, ++te, clearTimeout(ue), W == null || W.abort(), window.removeEventListener("focus", p);
    };
  });
  var se = Xo(), K = s(S(se), 2);
  It(K, 19, () => e(h), (p) => p.area || "default", (p, A, f) => {
    {
      let V = J(() => xn(i(), e(A), e(f) === 0 && e(L)));
      Ko(p, { get value() {
        return e(V);
      }, get options() {
        return e(A);
      }, get locked() {
        return a();
      }, get loading() {
        return e(w);
      }, get multiple() {
        return e(T);
      }, onchange: (de) => Y(e(A), de) });
    }
  });
  var C = s(K, 2);
  {
    var F = (p) => {
      var A = Wo(), f = s(S(A));
      x(() => f.disabled = a() || e(w)), R("click", f, z), u(p, A);
    };
    k(C, (p) => {
      e(P).length && p(F);
    });
  }
  var he = s(C, 2), ie = S(he);
  {
    var Z = (p) => {
      var A = Yo();
      x(() => A.disabled = a() || e(w)), R("click", A, H), u(p, A);
    };
    k(ie, (p) => {
      (e(T) || e(P).length) && e(m) && p(Z);
    });
  }
  var j = s(ie, 2);
  {
    var $ = (p) => {
      var A = Ho();
      x(() => {
        O(A, "href", e(l).manageUrl), O(A, "aria-disabled", a() || e(w));
      }), R("click", A, (f) => {
        (a() || e(w)) && f.preventDefault();
      }), u(p, A);
    };
    k(j, (p) => {
      e(l).supported && e(l).manageUrl && p($);
    });
  }
  var ye = s(j, 2);
  {
    var Me = (p) => {
      var A = Go(), f = B(A, !0);
      x(() => {
        A.disabled = a() || e(w), I(f, e(w) ? "Refreshing…" : "Refresh choices");
      }), R("click", A, ne), u(p, A);
    };
    k(ye, (p) => {
      e(l).refreshUrl && p(Me);
    });
  }
  var xe = s(he, 2);
  {
    var ze = (p) => {
      var A = Zo(), f = B(A, !0);
      x(() => I(f, e(M))), u(p, A);
    };
    k(xe, (p) => {
      e(M) && p(ze);
    });
  }
  Ye(se, (p) => r(d, p), () => e(d)), x(() => {
    O(se, "aria-label", e(T) ? "Page sidebars" : "Page sidebar"), O(se, "aria-busy", e(w));
  }), u(o, se), St();
}
kt(["click"]);
function $o(o) {
  if (!o.tagsUrl) return null;
  function t(a) {
    return a && /^[a-f0-9]{32}$/.test(a.id) && a.type === "tag" && typeof a.name == "string" && typeof a.slug == "string";
  }
  async function i(a, d) {
    const l = await fetch(a, { credentials: "same-origin", ...d, headers: { Accept: "application/json", ...d == null ? void 0 : d.headers } }).catch((T) => {
      throw T.name === "AbortError" ? T : new Error("Could not reach the tag library. Check your connection and try again.");
    }), h = await l.json().catch(() => ({}));
    if (!l.ok || l.redirected)
      throw l.redirected || [401, 403].includes(l.status) ? new Error("Your session may have expired. Sign in again before creating tags.") : new Error(h.message || h.detail || "Could not update tags. Try again.");
    return h;
  }
  return { async search(a, { signal: d } = {}) {
    const l = new URL(o.tagsUrl, window.location.origin);
    l.searchParams.set("search", a), l.searchParams.set("limit", "10");
    const h = await i(l, { signal: d });
    if (!Array.isArray(h.items) || !h.items.every(t)) throw new Error("The tag library returned an invalid response. Try again.");
    return h.items;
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
  for (let h = 0; h < d; h++) {
    const T = t.createElement("div");
    if (T.className = "blog-feed-example-card", i.showImage) {
      const m = t.createElement("span");
      m.className = "blog-feed-example-image", m.textContent = "▧", m.setAttribute("aria-hidden", "true"), T.append(m);
    }
    const P = t.createElement("div");
    if (i.showDate) {
      const m = t.createElement("span");
      m.className = "blog-feed-example-date", m.textContent = "Publication date", P.append(m);
    }
    const U = t.createElement("strong");
    if (U.textContent = "Post title", P.append(U), i.showExcerpt) {
      const m = t.createElement("span");
      m.className = "blog-feed-example-excerpt", m.textContent = "A short introduction to the story.", P.append(m);
    }
    T.append(P), a.append(T);
  }
  const l = t.createElement("p");
  return l.className = "blog-feed-example-note", l.textContent = "Example layout · Preview shows your live published posts.", i.cardLayout === "equal" && (l.textContent += " Equal cards; theme styling is shown in Preview."), i.showPagination || (l.textContent += ` Limited to the latest ${i.pageSize} ${i.pageSize === 1 ? "post" : "posts"}; pagination is off.`), a.append(l), a;
} };
function el(o = []) {
  return { ...Ca, defaults: { ...Ca.defaults, categoryId: null, tagId: null }, fields: [...Ca.fields, ...["category", "tag"].map((t) => ({ key: t + "Id", label: t === "category" ? "Category filter" : "Tag filter", type: "select", options: [{ value: null, label: "All " + (t === "category" ? "categories" : "tags") }, ...o.filter((i) => i.type === t).map((i) => ({ value: i.id, label: i.name }))] }))] };
}
function tl(o = {}) {
  const t = el(o.taxonomyTerms || []);
  return (Array.isArray(o.customBlocks) ? o.customBlocks : [t]).filter((a) => o.contentType !== "post" || !a.pagesOnly).map((a) => {
    if (a.name === "blog.posts") {
      const d = new Map(t.fields.map((l) => [l.key, l]));
      for (const l of a.fields || []) d.set(l.key, l);
      return { ...a, defaults: { ...t.defaults, ...a.defaults }, fields: [...d.values()], defaultsForDocument: t.defaultsForDocument, validateInstances: t.validateInstances, renderPreview: t.renderPreview };
    }
    return { ...a, renderPreview: ({ document: d }) => {
      const l = d.createElement("div"), h = d.createElement("p");
      h.textContent = a.description || "Live content supplied by an installed plugin.";
      const T = d.createElement("p");
      return T.className = "dynamic-block-help", T.textContent = "Open Preview to see this block on your page.", l.append(h, T), l;
    } };
  });
}
function Tn(o, t) {
  if (o === t) return !0;
  if (!o || !t || typeof o != "object" || typeof t != "object" || Array.isArray(o) !== Array.isArray(t)) return !1;
  const i = Object.keys(o);
  return i.length === Object.keys(t).length && i.every((a) => Object.hasOwn(t, a) && Tn(o[a], t[a]));
}
class al {
  constructor({ read: t, send: i, reload: a, version: d, unsaved: l = !1, onSaving: h = () => {
  }, onSaved: T = () => {
  }, onError: P = () => {
  } }) {
    Object.assign(this, { read: t, send: i, reload: a, version: d, onSaving: h, onSaved: T, onError: P }), this.saved = l ? null : JSON.stringify(t()), this.running = null, this.blocked = !1, this.unconfirmed = null;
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
    if ((this.version === 0 ? !Number.isSafeInteger(i.version) || i.version < 1 : i.version !== this.version + 1) || !Object.keys(t).every((a) => Tn(i[a], t[a])))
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
const pn = (o) => o + ":copy:";
function rl() {
  let o = null;
  const t = (a) => !!(a != null && a.key) && localStorage.getItem(a.key) === a.raw;
  function i(a) {
    t(a) && localStorage.removeItem(a.key), a === o && (o = null);
  }
  return { list(a, d) {
    const l = Array.from({ length: localStorage.length }, (T, P) => localStorage.key(P)), h = [];
    for (const T of l) {
      if (!T || ![a, d].some((U) => T === U || T.startsWith(pn(U)))) continue;
      const P = localStorage.getItem(T);
      if (P)
        try {
          const U = JSON.parse(P);
          U && typeof U == "object" && h.push({ ...U, key: T, raw: P });
        } catch {
        }
    }
    return h.sort((T, P) => (Date.parse(P.time) || 0) - (Date.parse(T.time) || 0));
  }, save(a, d) {
    const l = JSON.stringify(d);
    if ((o == null ? void 0 : o.scope) === a && o.serialized === l && t(o)) return;
    const h = Array.from(crypto.getRandomValues(new Uint32Array(4)), (m) => m.toString(16).padStart(8, "0")).join(""), T = { scope: a, serialized: l, key: pn(a) + h, raw: JSON.stringify({ ...d, time: (/* @__PURE__ */ new Date()).toISOString() }) }, { key: P } = T;
    localStorage.setItem(P, T.raw);
    const U = o;
    o = T, i(U);
  }, clear() {
    i(o);
  }, discard: i, has: t, release() {
    const a = o;
    return o = null, a ? { ...JSON.parse(a.raw), key: a.key, raw: a.raw } : null;
  } };
}
function nl(o, { pageId: t, savedVersion: i, isPost: a, page: d }) {
  var T;
  const { draft: l } = o;
  if (typeof o.id != "string" || !/^[a-f0-9]{32}$/.test(o.id) || i > 0 && o.id !== t || ((T = l == null ? void 0 : l.document) == null ? void 0 : T.version) !== 1 || typeof l.title != "string" || typeof l.slug != "string" || l.showTitle !== void 0 && typeof l.showTitle != "boolean" || l.showDate !== void 0 && typeof l.showDate != "boolean" || a && l.excerpt !== void 0 && typeof l.excerpt != "string" || a && l.featuredImage != null && (typeof l.featuredImage != "object" || Array.isArray(l.featuredImage) || !sr(l.featuredImage.src) || typeof l.featuredImage.alt != "string"))
    return null;
  const h = { title: l.title, slug: l.slug, document: l.document, showTitle: l.showTitle ?? !0, showDate: l.showDate ?? !0, seo: Sa(l.seo ?? d.seo), ...a ? { excerpt: l.excerpt ?? "", featuredImage: l.featuredImage ?? null, taxonomyIds: Ta(l.taxonomyIds ?? d.taxonomyIds), reading: l.reading ?? d.reading ?? { seriesId: null, showToc: !1 } } : { sidebar: gt(l.sidebar ?? d.sidebar) } };
  return { ...o, draft: h };
}
const sl = "Could not reach the server. Your writing is still in this tab. Check your connection and retry.", il = "Your session may have expired. Keep this tab open and sign in again in another tab.";
function ol({ csrf: o, contentLabel: t, pageId: i, fetch: a = (...d) => fetch(...d) }) {
  async function d(T, P, U, m = "Could not save. Check your connection and try again.") {
    const L = await a(T, { method: P, credentials: "same-origin", headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-Token": o }, body: U === void 0 ? void 0 : JSON.stringify(U) }).catch(() => {
      throw new Error(sl);
    }), w = await L.json().catch(() => null);
    if (!L.ok || L.redirected) {
      const M = L.redirected || L.status === 401 || L.status === 403 ? il : (w == null ? void 0 : w.message) || (w == null ? void 0 : w.detail) || m;
      throw Object.assign(new Error(M), { status: L.status, draftChanged: (w == null ? void 0 : w.draftChanged) === !0, scheduleConflict: (w == null ? void 0 : w.code) === "schedule_conflict", schedule: (w == null ? void 0 : w.schedule) ?? null });
    }
    return w;
  }
  async function l(T, P, U) {
    const m = await d(T, P, U);
    if (!m || typeof m != "object" || Array.isArray(m))
      throw new Error("The server returned unreadable settings. Please retry.");
    return m;
  }
  async function h(T, P, U) {
    const m = await d(T, P, U);
    if (!ll(m, i()))
      throw new Error("The server returned an unreadable " + t + " response. Your writing is still in this tab. Please retry.");
    return m;
  }
  return { json: d, metadata: l, draft: h };
}
function ll(o, t) {
  return !!o && !Array.isArray(o) && o.id === t && Number.isSafeInteger(o.version) && o.version >= 1 && typeof o.title == "string" && typeof o.slug == "string" && ["draft", "published"].includes(o.status) && typeof o.hasUnpublishedChanges == "boolean" && (o.publishedSlug === null || typeof o.publishedSlug == "string");
}
const Cn = "cms89.editor.settings";
function cl() {
  try {
    return globalThis.localStorage.getItem(Cn) !== "hidden";
  } catch {
    return !0;
  }
}
function mn(o) {
  try {
    globalThis.localStorage.setItem(Cn, o ? "shown" : "hidden");
  } catch {
  }
}
var ul = v('<button type="button" class="button button-secondary button-small">Exit focus</button>'), dl = v('<a class="back-link"><span aria-hidden="true">←</span> </a>'), vl = v('<button type="button" class="text-link editor-menu-link"> </button>'), fl = v('<a class="text-link editor-menu-link">Add to site menu</a>'), gl = v('<button type="button" class="button button-secondary button-small"> </button>'), bl = v("<a>History</a>"), hl = v('<a target="_blank" rel="noopener noreferrer"> </a>'), pl = v('<button type="button">Focus</button>'), ml = v('<details class="editor-actions-menu publish-options"><summary class="button button-small" aria-label="More publishing options"><span aria-hidden="true">▾</span></summary> <div class="editor-actions-menu-items"><button type="button"> </button> <button type="button">Share a preview link</button></div></details>'), yl = v('<div><button type="button" class="button button-small"> </button> <!></div>'), _l = v('<a class="button button-small" target="_blank" rel="noopener noreferrer"> </a>'), wl = v('<section class="editor-home-setup svelte-19qm393" aria-label="Homepage setup"><p class="svelte-19qm393">No homepage is chosen yet. Choose this page as your homepage in Homepage & menu.</p> <a class="button button-secondary button-small">Use as homepage</a></section>'), kl = v('<button type="button" class="button button-secondary button-small">Retry save</button>'), xl = v("<a>Reload latest version</a>"), Sl = v('<div><!><button type="button" class="button button-secondary button-small">Download local copy</button><!></div>'), Tl = v('<div class="editor-error" role="alert"><strong> </strong><p> </p> <!></div>'), Cl = v('<p class="editor-error">Browser recovery is unavailable. Keep this tab open until the draft is saved.</p>'), Il = v('<p class="settings-note" role="status">Editorial review is unavailable for this draft.</p>'), Pl = v('<div class="document-kicker"><span class="status-dot"></span> </div> <label class="sr-only"> </label> <textarea class="document-title" rows="1" maxlength="200"></textarea>', 1), El = v('<button class="text-link" type="button">Settings &amp; outline</button>'), Al = v('<button class="text-link" type="button">Keyboard shortcuts</button>'), Ol = v('<div class="writing-footer"><span> <span>·</span> </span> <!></div>'), Rl = v('<button type="button">☷</button>'), Dl = v('<p class="settings-note">There are unpublished changes.</p>'), Ul = v('<img class="featured-image-preview"/> <label>Alternative text</label> <input class="featured-image-alt" maxlength="500" placeholder="Describe the image, or leave empty for decoration"/>', 1), Ll = v('<button class="text-link danger-text" type="button">Remove featured image</button>'), jl = v(`<details class="settings-section featured-image-settings"><summary>Featured image and excerpt</summary> <!> <div class="featured-image-actions"><button class="button button-secondary button-small" type="button"> </button><!></div> <p class="microcopy">Used as the post header and its thumbnail in blog cards. Choose an existing library image
                            or upload one to reuse.</p> <label>Excerpt</label> <textarea class="post-excerpt" rows="4" maxlength="500" placeholder="A short introduction to your post"></textarea> <p class="microcopy">Shown in the blog listing. Leave it empty to use a short summary of your content.</p></details>`), Nl = v('<label class="page-display-option"><input type="checkbox"/> <span>Minor correction · keep the current date when publishing now</span></label>'), Bl = v('<button class="text-link danger-text unpublish-button" type="button"> </button>'), Ml = v('<section class="settings-section"><span><span class="status-dot"></span> </span> <!> <label> </label><div class="document-slug"><span> </span><input maxlength="160"/></div> <p class="microcopy"> </p> <p class="microcopy">Saving keeps changes in your draft. Publishing updates the website.</p></section> <!> <!> <!> <!> <details class="settings-section"><summary>Display</summary> <label class="page-display-option"><input type="checkbox"/><span> </span></label> <label class="page-display-option"><input type="checkbox"/><span>Show publication date</span></label> <!> <p class="microcopy"> </p></details> <!> <!>', 1), zl = v('<p role="status">Preparing your preview…</p>'), ql = v('<div><p role="alert"> </p><button class="button button-secondary button-small" type="button">Retry preview</button></div>'), Fl = v('<iframe sandbox="allow-same-origin"></iframe>'), Vl = v('<div class="preview-frame-wrap"><!></div>'), Jl = v('<div><div class="editor-topbar"><div class="editor-context"><!> <span role="status"><span class="status-dot"></span> </span> <!> <!></div> <div class="editor-top-actions"><button type="button" class="button button-secondary button-small">Save draft</button> <button type="button" class="button button-secondary button-small">Preview</button> <!> <details class="editor-actions-menu"><summary class="button button-secondary button-small" aria-label="More editor actions">More <span aria-hidden="true">⋯</span></summary> <div class="editor-actions-menu-items"><button type="button">Document settings</button> <button type="button">Keyboard shortcuts</button> <!> <!> <!></div></details> <!></div></div> <!> <!> <!> <!> <!> <div><!> <!></div> <dialog class="writing-shortcuts" aria-label="Keyboard shortcuts"><h2>Keyboard shortcuts</h2> <p><kbd>/</kbd> Insert a block</p><p><kbd>:</kbd> Add an emoji</p> <p><kbd>Ctrl / ⌘ B</kbd> Make it bold</p><p><kbd>Ctrl / ⌘ Z</kbd> Undo a change</p> <p><kbd>Ctrl / ⌘ S</kbd> Save draft</p> <button type="button" class="button button-secondary button-small">Close</button></dialog> <!> <!> <!> <!> <dialog class="rich-preview-dialog"><div class="rich-preview-toolbar"><div><strong> </strong><small>Draft content · only visible to you</small></div><div class="preview-size-controls"><button type="button">Desktop</button><button type="button">Mobile</button></div><button type="button" class="icon-button" aria-label="Close preview">×</button></div> <!></dialog> <!></div>');
function ec(o, t) {
  const i = ea();
  xt(t, !0);
  const a = Qt(() => t.config), d = a.contentType === "post", l = d ? "post" : "page", h = d ? "Post" : "Page", T = Ws(a), P = a.galleryItemUrl ? (n, c) => T.gallery(n, c) : null, U = $o(a);
  let m = y(a.taxonomyTerms || []), L = y(a.seriesOptions || []), w = y(0);
  const M = tl(a);
  let q;
  const te = i + "-title", W = i + "-slug", ue = i + "-excerpt";
  let Y = y(pt(a.page.title)), E = y(pt(a.page.slug)), H = y(pt(a.page.excerpt ?? "")), z = y(a.page.featuredImage ?? null), re = y(!1), oe = y(!1), ne = y(Sa(a.page.seo)), se = y(gt(a.page.sidebar)), K = y(Ta(a.page.taxonomyIds)), C = y(a.page.reading || { seriesId: null, showToc: !1 }), F = y(pt(a.page.showTitle ?? !0)), he = y(!1), ie = y(pt(a.page.showDate ?? !0)), Z = y(a.page.document), j = y(pt(a.page.status)), $ = y(pt(a.homepageSetupUrl ?? null)), ye = y({ id: a.page.id, schedule: a.initialSchedule ?? null }), Me = y(0), xe = y(!1), ze = y(null), p = y(void 0), A = y(null), f = y(null), V = y(null), de = y(null), Ge = y(null), Ke = y(!1), ot = y(null), st = y(pt(a.page.publishedSlug)), et = y(pt(a.page.hasUnpublishedChanges)), ve = y(pt(a.page.version)), _e = y(""), X = y(!1), Ue = y(!1), Ze = y(!1), pe = y(!1), Ee = y(""), D = y(null), fe = y([]), ge = y(null), Le = y(!1), $e = y(!0), Ve = y(!1), bt, ht, Dt = y(null), lt, Pt = y(0), Ut = y(0), _ = y(window.innerWidth <= 950), ae = y(!1), Re = y(!1), Ae = y(pt(cl()));
  const dt = J(() => !e(Ve) && (e(_) ? e(ae) : e(Ae)));
  let vt = y(!1), Et = y([]), ct = y(0), g = y(null), N = y(null), me = y(!1), De = y(""), Ie = y(""), Je = y("desktop"), Ne = y(!1), le = y(null), it, Tt = y(null), mt, Be, be, Kt, Mt, ta = !1, we = y(pt(a.page.id)), yt = J(() => {
    var n;
    return ((n = e(ye)) == null ? void 0 : n.id) === e(we) ? e(ye).schedule : null;
  }), da = J(() => {
    var n;
    return { scheduled: e(j) === "published" ? "Published · update scheduled" : "Scheduled", paused: "Schedule paused", failed: "Schedule failed", processing: "Publishing scheduled draft" }[(n = e(yt)) == null ? void 0 : n.status];
  }), va = J(() => a.reviewUrl && e(ot) !== e(we));
  const fa = a.listLabel || (d ? "Posts" : "Pages"), Ce = J(() => e(j) === "published" && e(st) ? (a.publicBase || "/") + (a.isHomepage ? "" : e(st)) : null), at = J(() => e(_e) || (e(ve) === 0 ? "New draft" : e(j) !== "published" ? "Draft saved" : e(et) ? "Draft saved · Live version unchanged" : "Live version up to date")), Wt = J(() => e(j) !== "published" || e(et) || e(X) || !!e(yt)), ir = J(() => {
    var n;
    return (n = a.menuSetupUrl) == null ? void 0 : n.replace(a.page.id, e(we));
  }), zt = rl(), or = a.recoveryKey.slice(0, a.recoveryKey.lastIndexOf(":") + 1), lr = or + "new", Oa = () => e(ve) > 0 ? or + e(we) : a.recoveryKey;
  let Lt = a.page.version === 0, ga = !1;
  const Yt = () => ({ title: e(Y), slug: e(E), document: e(Z), showTitle: e(F), showDate: e(ie), seo: e(ne), ...d ? { excerpt: e(H), featuredImage: e(z), taxonomyIds: e(K), reading: e(C) } : { sidebar: e(se) } }), ba = (n = "") => a.saveUrl.replace(a.page.id, e(we)) + n, cr = () => a.editUrl.replace(a.page.id, e(we)), Pe = J(() => e(Ze) || e(xe) || !!e(D));
  function In() {
    const n = new URL(a.historyUrl.replace(a.page.id, e(we)), window.location.href);
    return (window.location.hash === "#publication" || e(vt)) && n.searchParams.set("back[panel]", "publication"), n.pathname + n.search;
  }
  function Pn() {
    it && (it.style.height = "auto", it.style.height = it.scrollHeight + "px");
  }
  ca(() => {
    e(Y), e(Ut), requestAnimationFrame(Pn);
  });
  const Ra = ol({ csrf: a.csrf, contentLabel: l, pageId: () => e(we) }), En = Ra.json, Da = Ra.metadata, ha = Ra.draft;
  function Ua() {
    var c, b;
    const n = Yt();
    try {
      const G = (c = e(ge)) == null ? void 0 : c.source;
      return G && JSON.stringify(n) === JSON.stringify(G.draft) && zt.has(G) ? (zt.clear(), !0) : (zt.save(Oa(), { id: e(we), suggestSlug: Lt, version: ((b = e(ge)) == null ? void 0 : b.version) ?? (be == null ? void 0 : be.version) ?? e(ve), draft: n }), !0);
    } catch {
      return r($e, !1), !1;
    }
  }
  function ur() {
    try {
      zt.clear();
    } catch {
      r($e, !1);
    }
  }
  function La(n) {
    try {
      zt.discard(n);
    } catch {
      r($e, !1);
    }
  }
  function pa() {
    if (e(ve) === 0) return;
    const n = new URL(cr(), window.location.href);
    n.hash = window.location.hash, n.href !== window.location.href && history.replaceState(history.state, "", n), window.document.title = "Edit " + l + " · CMS89";
    const c = window.document.querySelector('.breadcrumbs [aria-current="page"]');
    c && (c.textContent = "Edit " + l);
  }
  function rt() {
    !be || e(D) || (r(X, be.dirty, !0), e(X) ? (Ua(), r(_e, e(ge) ? "Reviewing local draft · autosave paused" : "Unsaved changes", !0), clearTimeout(Mt), !e(pe) && !e(ge) && (Mt = setTimeout(() => At().catch(() => {
    }), 1100))) : (r(ge, null), ur(), r(_e, "")));
  }
  async function At() {
    if (clearTimeout(Mt), !(!be || e(D)))
      return be.flush();
  }
  async function An(n) {
    if (n.defaultPrevented || n.button !== 0 || n.ctrlKey || n.metaKey || n.shiftKey || n.altKey) return;
    if (ta) {
      n.preventDefault();
      return;
    }
    if (!be || !be.dirty && !be.running || e(Pe) || e(pe) || e(ge) || e(w)) return;
    n.preventDefault();
    const c = n.currentTarget.href;
    ta = !0;
    try {
      await At(), ga || window.location.assign(c);
    } catch {
    } finally {
      ta = !1;
    }
  }
  async function On(n, c) {
    ka(w);
    try {
      return await U.create(n, c);
    } finally {
      ka(w, -1);
    }
  }
  function Rn(n) {
    return new Intl.DateTimeFormat(void 0, { timeZone: a.publishingTimezone || "UTC", dateStyle: "medium", timeStyle: "short" }).format(new Date(n));
  }
  function ja(n) {
    r(ye, { id: e(we), schedule: n });
  }
  async function dr(n, c, b = "") {
    r(ze, { action: n, schedule: c, message: b }), await wt(), e(p).open || e(p).showModal();
  }
  function vr(n) {
    e(yt) ? dr(n, e(yt)) : fr(n);
  }
  function Dn() {
    const { action: n, schedule: c } = e(ze);
    e(p).close(), fr(n, c.revision);
  }
  async function fr(n, c = null) {
    var G, ee, Se;
    if (e(Pe) || e(ge) || e(pe) || e(w)) return;
    const b = window.document.activeElement === e(A);
    r(Ze, !0), (G = e(le)) == null || G.setEditable(!1, !1), r(Ee, "");
    try {
      if (await At(), be.version === 0) throw new Error("Write a title or some content and save the draft first.");
      const Q = { version: be.version };
      d && n === "publish" && e(he) && (Q.minor = !0), a.publicationUrl && (Q.scheduleRevision = c);
      const ce = await ha(ba("/" + n), "POST", Q);
      be.version = r(ve, ce.version, !0), r(he, !1), r(j, ce.status, !0), r(et, ce.hasUnpublishedChanges, !0), r(st, ce.publishedSlug, !0), n === "publish" && (Lt = !1), r($, ce.homepageSetupUrl ?? null, !0), ja(null), ka(Me), r(_e, n === "publish" ? "Published. Your website is up to date." : "Unpublished. Your draft is kept.", !0), n === "publish" && b && (await wt(), window.document.activeElement === window.document.body && ((ee = e(de)) == null || ee.focus({ preventScroll: !0 })));
    } catch (Q) {
      Q.scheduleConflict ? (ja(Q.schedule), ka(Me), Q.schedule ? dr(n, Q.schedule, Q.message) : r(Ee, Q.message, !0)) : (r(Ee, Q.message, !0), Q.status === 409 && (r(pe, !0), be.blocked = !0));
    } finally {
      r(Ze, !1), (Se = e(le)) == null || Se.setEditable(!e(D), !1);
    }
  }
  function Un(n) {
    var c;
    r(xe, n, !0), (c = e(le)) == null || c.setEditable(!n && !e(D), !1);
  }
  async function Ln(n, c) {
    var Oe;
    const b = () => e(le) && !e(Pe) && !e(X) && !e(pe) && e(ve) === c;
    if (!b()) return null;
    const { status: G, passage: ee } = no(e(le).state.doc, n, e(Y), e(H));
    if (!ee) return G;
    const { field: Se, from: Q, to: ce } = ee;
    if (Se === "body" || Se === "node") {
      e(le).view.focus();
      const je = e(le).chain();
      Se === "body" ? je.setTextSelection({ from: Q, to: ce }) : je.setNodeSelection(Q), je.scrollIntoView().run();
    } else {
      if (Se === "excerpt") {
        await jt();
        const We = (Oe = e(Tt)) == null ? void 0 : Oe.closest("details");
        We && (We.open = !0);
      }
      if (!b()) return null;
      const je = Se === "title" ? it : e(Tt);
      je == null || je.focus(), je == null || je.setSelectionRange(Q, ce);
    }
    return G;
  }
  async function gr() {
    if (await At(), !(be != null && be.version)) throw new Error("Write a title or some content and save the draft first.");
    return be.version;
  }
  async function br() {
    var n;
    bt.open = !1, r(Ve, !e(Ve)), await wt(), (n = e(Ve) ? e(Dt) : ht) == null || n.focus({ preventScroll: !0 });
  }
  function jn() {
    r(_, window.innerWidth <= 950), e(_) || r(ae, !1);
  }
  function Na() {
    e(_) ? r(ae, !1) : (r(Ae, !1), mn(!1)), r(vt, !1);
  }
  async function jt(n = !1, c = null) {
    var ee;
    bt.open && ht.focus({ preventScroll: !0 }), bt.open = !1, (ee = e(f)) != null && ee.open && (e(f).querySelector("summary").focus({ preventScroll: !0 }), e(f).open = !1), e(_) ? r(ae, !0) : (r(Ae, !0), n || mn(!0)), r(Re, !1), r(vt, n, !0), r(Ve, !1), await wt();
    const b = q == null ? void 0 : q.querySelector(n ? ".publication-panel" : ".writing-settings"), G = n ? b == null ? void 0 : b.querySelector("details") : null;
    G && (G.open = !0), (n || !e(_)) && (b == null || b.focus({ preventScroll: !0 })), n && (b == null || b.scrollIntoView({ block: "nearest" })), c && r(V, { field: c });
  }
  async function Nn(n) {
    if (e(_) && (Na(), await wt()), !e(le) || e(le).isDestroyed) return;
    e(le).commands.focus(n + 1, { scrollIntoView: !1 });
    const c = e(Pt) + q.querySelector(".editor-toolbars").offsetHeight + 16, b = e(le).view.nodeDOM(n);
    b && window.scrollBy(0, b.getBoundingClientRect().top - c);
  }
  function hr() {
    Be == null || Be.abort(), Be = null, r(me, !1), r(Ne, !1), mt.open && mt.close();
  }
  async function pr() {
    Be == null || Be.abort();
    const n = new AbortController(), c = () => Be === n && mt.open;
    Be = n, r(me, !0), r(Ne, !0), r(De, ""), r(Ie, ""), mt.open || mt.showModal();
    try {
      const b = await fetch(a.previewUrl, { method: "POST", credentials: "same-origin", signal: n.signal, headers: { "Content-Type": "application/json", "X-CSRF-Token": a.csrf }, body: JSON.stringify({ title: e(Y), document: e(Z), showTitle: e(F), showDate: e(ie), seo: e(ne), ...!d && e(ve) > 0 ? { pageId: e(we) } : {}, ...d ? { excerpt: e(H), featuredImage: e(z), taxonomyIds: e(K), reading: e(C), ...e(ve) > 0 ? { postId: e(we), slug: e(E), minor: e(he) } : {} } : { sidebar: e(se) } }) });
      if (!c()) return;
      if (!b.ok || b.redirected) throw new Error("Preview could not be loaded.");
      const G = await b.text();
      c() && r(De, G, !0);
    } catch {
      c() && r(Ie, "Preview could not be loaded. Your draft is still here.");
    } finally {
      c() && (r(Ne, !1), Be = null);
    }
  }
  function Ba(n) {
    const c = e(le).schema.nodeFromJSON(n.document);
    if (e(le).chain().setMeta("skipTrailingNode", !0).setContent(c).run(), !e(le).state.doc.eq(c))
      throw new Error("This document cannot be restored with the current blocks. Download the local copy to keep your changes.");
    r(Y, n.title, !0), r(E, n.slug, !0), d ? (r(H, n.excerpt ?? "", !0), r(z, n.featuredImage ?? null), r(K, Ta(n.taxonomyIds)), r(C, n.reading ?? { seriesId: null, showToc: !1 })) : r(se, gt(n.sidebar)), r(ne, Sa(n.seo)), r(F, n.showTitle ?? !0, !0), r(ie, n.showDate ?? !0, !0);
    const { doc: b, plugins: G } = e(le).state;
    e(le).view.updateState(Hs.create({ doc: b, plugins: G })), r(Z, dn(e(le)));
  }
  async function mr(n) {
    if (!(n === e(we) || e(ve) > 0)) {
      r(we, n, !0);
      try {
        const c = await ha(ba(), "GET");
        Ba(c), be.acceptCurrent(), be.version = r(ve, c.version, !0), r(he, !1), r(j, c.status, !0), r(st, c.publishedSlug, !0), r(et, c.hasUnpublishedChanges, !0), Lt = !1;
      } catch (c) {
        if (c.status !== 404)
          throw r(we, a.page.id, !0), c;
      }
    }
  }
  function yr(n) {
    return { ...e(le).schema.nodeFromJSON(n).toJSON(), version: 1 };
  }
  function _r(n, c) {
    return n === c ? !0 : !n || !c || typeof n != "object" || typeof c != "object" ? !1 : Object.keys(n).every((b) => Object.hasOwn(c, b) && _r(n[b], c[b]));
  }
  function Bn(n) {
    const c = nl(n, { pageId: e(we), savedVersion: e(ve), isPost: d, page: a.page });
    if (!c) return null;
    try {
      const b = yr(c.draft.document);
      if (_r(c.draft.document, b))
        return c.draft.document = b, c;
    } catch {
    }
    return { ...c, downloadOnly: !0 };
  }
  function aa() {
    try {
      const n = be.saved;
      r(fe, zt.list(Oa(), lr).map(Bn).filter((c) => c ? c.downloadOnly || c.id !== e(we) || JSON.stringify(c.draft) !== n ? !0 : (La(c), !1) : !1));
    } catch {
      r($e, !1);
    }
  }
  function ma(n) {
    var c;
    r(D, n), r(Ee, ""), (c = e(le)) == null || c.setEditable(!n, !1);
  }
  async function Ma() {
    var n;
    if (await wt(), e(D)) {
      const c = q == null ? void 0 : q.querySelector('[aria-label="Local draft recovery"]');
      (n = (c == null ? void 0 : c.querySelector("select")) ?? (c == null ? void 0 : c.querySelector("button"))) == null || n.focus();
    } else it == null || it.focus();
  }
  function za(n = !1) {
    aa(), ma(e(fe)[0] ?? null), n && Ma();
  }
  function wr() {
    ma(null), rt(), Ma();
  }
  async function Mn() {
    if (!e(D) || e(D).downloadOnly || e(Le)) return;
    const n = e(D);
    r(Le, !0);
    try {
      await mr(n.id), Ba(n.draft), r(ge, { version: n.version ?? 0, source: n }), Lt = e(ve) === 0 && (n.suggestSlug ?? (!e(E) || e(E) === tr(e(Y)))), wr(), pa(), e(X) || aa();
    } catch (c) {
      e(ve) === 0 ? r(we, a.page.id, !0) : (pa(), r(fe, e(fe).filter((b) => b.id === e(we)))), r(Ee, c.message, !0);
    } finally {
      r(Le, !1);
    }
  }
  function zn() {
    const n = structuredClone(Yt());
    r(D, e(ge).source);
    try {
      Ba(be.saved === null ? Kt : JSON.parse(be.saved));
    } catch (G) {
      r(D, null), r(Ee, G.message, !0);
      return;
    }
    const b = { ...zt.release() ?? e(ge).source, id: e(we), version: e(ge).version, draft: n };
    r(ge, null), be.unconfirmed = null, e(ve) === 0 && (r(we, a.page.id, !0), Lt = !0), r(X, !1), ma(b), aa(), r(fe, [b, ...e(fe).filter((G) => G.key !== b.key)]), r(_e, e(ve) ? "Viewing saved version" : "", !0), Ma();
  }
  async function qn() {
    if (!e(D) || e(Le)) return;
    const n = e(D);
    r(Le, !0);
    try {
      await mr(n.id), e(ve) === 0 && r(we, a.page.id, !0), La(n), pa(), za(!0), r(_e, ""), !e(D) && be.dirty && rt();
    } catch (c) {
      r(Ee, c.message, !0);
    } finally {
      r(Le, !1);
    }
  }
  function kr() {
    var ee, Se;
    const n = (ee = e(D)) != null && ee.downloadOnly ? JSON.parse(e(D).raw).draft : ((Se = e(D)) == null ? void 0 : Se.draft) ?? Yt(), c = new Blob([JSON.stringify(n, null, 2)], { type: "application/json" }), b = URL.createObjectURL(c), G = window.document.createElement("a");
    G.href = b, G.download = (n.slug || l + "-draft") + ".json", G.click(), setTimeout(() => URL.revokeObjectURL(b), 1e3);
  }
  function Fn(n) {
    r(le, n), r(Z, dn(n));
    const c = e(ve) === 0 && e(Y).trim() !== "";
    c && (Lt && e(E) === "" && r(E, tr(e(Y)), !0), Kt = structuredClone(Yt())), be = new al({ read: Yt, version: e(ve), unsaved: c, send: (b) => ha(ba(), "PUT", b), reload: async () => {
      const b = await ha(ba(), "GET");
      return { ...b, document: yr(b.document) };
    }, onSaving: () => {
      r(Ue, !0), r(_e, "Saving draft…"), r(Ee, "");
    }, onSaved: (b, G) => {
      var Se;
      if (ga) return;
      if (r(Ue, !1), !b) {
        rt();
        return;
      }
      const ee = (Se = e(ge)) == null ? void 0 : Se.source;
      r(ge, null), ee && La(ee), r(ve, b.version, !0), r(j, b.status, !0), r(et, b.hasUnpublishedChanges, !0), r(st, b.publishedSlug, !0), JSON.stringify(Yt()) === JSON.stringify(G) && (r(Y, b.title, !0), r(E, b.slug, !0), d && (r(H, b.excerpt ?? e(H), !0), r(z, b.featuredImage ?? null), r(K, Ta(b.taxonomyIds ?? e(K)))), r(ne, Sa(b.seo ?? e(ne))), d || r(se, gt(b.sidebar ?? e(se))), r(F, b.showTitle ?? e(F), !0), r(ie, b.showDate ?? e(ie), !0), be.acceptCurrent(), ur()), r(X, be.dirty, !0), r(_e, e(X) ? "Saving latest changes…" : "", !0), pa(), e(X) && Ua(), (ee || e(fe).length) && aa();
    }, onError: (b) => {
      if (ga) return;
      r(Ue, !1), r(X, be.dirty, !0), r(pe, be.blocked, !0), r(Ee, b.message, !0);
      const G = Ua();
      r(_e, e(pe) ? G ? "Conflict — draft kept locally" : "Conflict — draft kept in this tab" : "Not saved — retry when connected", !0);
    } }), za(), c && rt();
  }
  function Vn(n, c) {
    r(Z, n), r(ct, c.words, !0), r(Et, c.outline), rt();
  }
  nr(() => {
    const n = (ee) => {
      (be != null && be.dirty || e(Ue) || e(Ze) || e(xe) || e(w)) && (ee.preventDefault(), ee.returnValue = "");
    }, c = () => {
      !e(pe) && !e(ge) && At().catch(() => {
      });
    }, b = (ee) => {
      var Se, Q;
      !be || e(D) || e(ge) || e(X) || e(Ue) || e(Le) || (ee.key === null || (Se = ee.key) != null && Se.startsWith(Oa()) || (Q = ee.key) != null && Q.startsWith(lr)) && aa();
    }, G = (ee) => {
      if (ee.isComposing || ee.keyCode === 229 || ee.defaultPrevented) return;
      const Se = [bt, e(f)].find((Q) => (Q == null ? void 0 : Q.open) && Q.contains(ee.target));
      ee.key === "Escape" && Se ? (ee.preventDefault(), Se.open = !1, Se.querySelector("summary").focus()) : (ee.ctrlKey || ee.metaKey) && ee.key.toLowerCase() === "s" && (ee.preventDefault(), At().catch(() => {
      }));
    };
    return window.addEventListener("beforeunload", n), window.addEventListener("online", c), window.addEventListener("storage", b), q.addEventListener("keydown", G), a.publicationUrl && window.location.hash === "#publication" && jt(!0), () => {
      ga = !0, Be == null || Be.abort(), Be = null, clearTimeout(Mt), window.removeEventListener("beforeunload", n), window.removeEventListener("online", c), window.removeEventListener("storage", b), q.removeEventListener("keydown", G);
    };
  });
  var ra = Jl();
  $t("resize", Ys, jn);
  let xr, Sr;
  var qa = S(ra), Tr = S(qa), Cr = S(Tr);
  {
    var Jn = (n) => {
      var c = ul();
      Ye(c, (b) => r(Dt, b), () => e(Dt)), R("click", c, br), u(n, c);
    }, Kn = (n) => {
      var c = dl(), b = s(S(c));
      x(() => {
        O(c, "href", a.listUrl), O(c, "aria-label", "Back to " + fa), I(b, ` ${fa ?? ""}`);
      }), R("click", c, An), u(n, c);
    };
    k(Cr, (n) => {
      e(Ve) ? n(Jn) : n(Kn, -1);
    });
  }
  var Fa = s(Cr, 2);
  let Ir;
  var Wn = s(S(Fa), 1, !0), Pr = s(Fa, 2);
  {
    var Yn = (n) => {
      var c = vl(), b = B(c, !0);
      x((G) => I(b, G), [() => e(da) + (e(yt).status === "scheduled" ? " · " + Rn(e(yt).at) : "")]), R("click", c, () => jt(!0)), u(n, c);
    };
    k(Pr, (n) => {
      e(yt) && !e(Ve) && n(Yn);
    });
  }
  var Hn = s(Pr, 2);
  {
    var Gn = (n) => {
      var c = fl();
      x(() => O(c, "href", e(ir))), u(n, c);
    };
    k(Hn, (n) => {
      e(Ce) && e(ir) && !e(Ve) && n(Gn);
    });
  }
  var Zn = s(Tr, 2), Va = S(Zn), Ja = s(Va, 2), Er = s(Ja, 2);
  {
    var Xn = (n) => {
      var c = gl(), b = B(c, !0);
      x(() => {
        c.disabled = e(Pe) || !e(le) || e(ge) || e(pe) || e(w) > 0 || e(Ke), I(b, e(Ke) ? "Reviewing…" : "Review draft");
      }), R("click", c, () => {
        var G;
        return (G = e(Ge)) == null ? void 0 : G.run();
      }), u(n, c);
    };
    k(Er, (n) => {
      e(va) && n(Xn);
    });
  }
  var ya = s(Er, 2), Ar = S(ya);
  Ye(Ar, (n) => ht = n, () => ht);
  var Qn = s(Ar, 2), Ka = S(Qn), Or = s(Ka, 2), Rr = s(Or, 2);
  {
    var $n = (n) => {
      var c = bl();
      x((b) => O(c, "href", b), [() => In()]), u(n, c);
    };
    k(Rr, (n) => {
      e(ve) > 0 && a.historyUrl && n($n);
    });
  }
  var Dr = s(Rr, 2);
  {
    var es = (n) => {
      var c = hl(), b = B(c);
      x(() => {
        O(c, "href", e(Ce)), I(b, `View live ${l} ↗`);
      }), u(n, c);
    };
    k(Dr, (n) => {
      e(Ce) && e(Wt) && n(es);
    });
  }
  var ts = s(Dr, 2);
  {
    var as = (n) => {
      var c = pl();
      x(() => c.disabled = e(Pe)), R("click", c, br), u(n, c);
    };
    k(ts, (n) => {
      e(Ve) || n(as);
    });
  }
  Ye(ya, (n) => bt = n, () => bt);
  var rs = s(ya, 2);
  {
    var ns = (n) => {
      var c = yl();
      let b;
      var G = S(c), ee = B(G, !0);
      Ye(G, (ce) => r(A, ce), () => e(A));
      var Se = s(G, 2);
      {
        var Q = (ce) => {
          var Oe = ml(), je = s(S(Oe), 2), We = S(je), ut = B(We, !0), tt = s(We, 2);
          Ye(Oe, (Xe) => r(f, Xe), () => e(f)), x(() => {
            We.disabled = e(Pe) || !e(le), I(ut, e(yt) ? "Change schedule" : "Schedule for later"), tt.disabled = e(Pe) || !e(le);
          }), R("focusout", Oe, (Xe) => {
            Xe.currentTarget.contains(Xe.relatedTarget) || (Xe.currentTarget.open = !1);
          }), R("click", We, () => jt(!0, "schedule")), R("click", tt, () => jt(!0, "share")), u(ce, Oe);
        };
        k(Se, (ce) => {
          a.publicationUrl && ce(Q);
        });
      }
      x(() => {
        b = Ct(c, 1, "publish-control", null, b, { "has-options": !!a.publicationUrl }), G.disabled = e(Pe) || e(ge) || !e(le) || e(pe) || e(Ue) || e(w) > 0 || e(ve) === 0 && !e(X), I(ee, e(Ze) ? "Publishing…" : e(yt) ? "Publish now" : e(j) === "published" ? "Update live " + l : "Publish");
      }), R("click", G, () => vr("publish")), u(n, c);
    }, ss = (n) => {
      var c = _l(), b = B(c);
      Ye(c, (G) => r(de, G), () => e(de)), x(() => {
        O(c, "href", e(Ce)), I(b, `View live ${l} ↗`);
      }), u(n, c);
    };
    k(rs, (n) => {
      e(Wt) || !e(Ce) ? n(ns) : n(ss, -1);
    });
  }
  var Ur = s(qa, 2);
  {
    var is = (n) => {
      var c = wl(), b = s(S(c), 2);
      x(() => O(b, "href", e($))), u(n, c);
    };
    k(Ur, (n) => {
      !d && e(j) === "published" && e($) && n(is);
    });
  }
  var Lr = s(Ur, 2);
  Wi(Lr, { get idPrefix() {
    return i;
  }, get contentLabel() {
    return l;
  }, get savedVersion() {
    return e(ve);
  }, get recovery() {
    return e(D);
  }, get recoveryCopies() {
    return e(fe);
  }, get recoveryReview() {
    return e(ge);
  }, get restoring() {
    return e(Le);
  }, get saving() {
    return e(Ue);
  }, get conflict() {
    return e(pe);
  }, get dirty() {
    return e(X);
  }, get locked() {
    return e(Pe);
  }, onselect: ma, onrestore: Mn, ondownload: kr, ondiscard: qn, oncontinue: wr, onsave: () => At().catch(() => {
  }), onback: zn, onshowcopies: () => za(!0) });
  var jr = s(Lr, 2);
  {
    var os = (n) => {
      var c = Tl(), b = S(c), G = B(b, !0), ee = s(b), Se = B(ee, !0), Q = s(ee, 2);
      {
        var ce = (Oe) => {
          var je = Sl(), We = S(je);
          {
            var ut = (qe) => {
              var ft = kl();
              R("click", ft, () => At().catch(() => {
              })), u(qe, ft);
            };
            k(We, (qe) => {
              e(pe) || qe(ut);
            });
          }
          var tt = s(We), Xe = s(tt);
          {
            var nt = (qe) => {
              var ft = xl();
              x((Ga) => O(ft, "href", Ga), [() => cr()]), u(qe, ft);
            };
            k(Xe, (qe) => {
              e(pe) && qe(nt);
            });
          }
          R("click", tt, kr), u(Oe, je);
        };
        k(Q, (Oe) => {
          e(D) || Oe(ce);
        });
      }
      x(() => {
        I(G, e(pe) ? "Your work is still here." : "Something needs your attention."), I(Se, e(Ee));
      }), u(n, c);
    };
    k(jr, (n) => {
      e(Ee) && n(os);
    });
  }
  var Nr = s(jr, 2);
  {
    var ls = (n) => {
      var c = Cl();
      u(n, c);
    };
    k(Nr, (n) => {
      e($e) || n(ls);
    });
  }
  var Br = s(Nr, 2);
  {
    var cs = (n) => {
      var c = Vt(), b = He(c);
      un(b, () => e(we), (G) => {
        {
          let ee = J(() => e(X) || e(pe)), Se = J(() => e(Pe) || !e(le) ? null : Ln);
          Ye(Mi(G, { get version() {
            return e(ve);
          }, get changed() {
            return e(ee);
          }, prepare: gr, get locate() {
            return e(Se);
          }, onunavailable: () => {
            r(ot, e(we), !0);
          }, request: (Q, ce) => En(a.reviewUrl.replace(a.page.id, e(we)), Q, ce, "The review service is unavailable. Please retry."), get busy() {
            return e(Ke);
          }, set busy(Q) {
            r(Ke, Q, !0);
          } }), (Q) => r(Ge, Q), () => e(Ge));
        }
      }), u(n, c);
    }, us = (n) => {
      var c = Il();
      u(n, c);
    };
    k(Br, (n) => {
      e(va) ? n(cs) : e(ot) === e(we) && n(us, 1);
    });
  }
  var Wa = s(Br, 2);
  let Mr;
  var zr = S(Wa);
  {
    const n = (ce) => {
      var Oe = Pl(), je = He(Oe), We = s(S(je), 1, !0), ut = s(je, 2), tt = B(ut), Xe = s(ut, 2);
      Ye(Xe, (nt) => it = nt, () => it), x(() => {
        I(We, e(j) === "published" ? e(et) || e(X) ? "Published · draft changes" : "Published " + l : "Private draft"), O(ut, "for", te), I(tt, `${h} title`), O(Xe, "id", te), O(Xe, "placeholder", "Untitled " + l), Xe.disabled = e(Pe);
      }), R("keydown", Xe, (nt) => {
        var qe;
        nt.key === "Enter" && (nt.preventDefault(), (qe = e(le)) == null || qe.commands.focus());
      }), R("input", Xe, (nt) => {
        r(Y, nt.currentTarget.value.replace(/[\r\n]+/g, " "), !0), nt.currentTarget.value = e(Y), Lt && r(E, tr(e(Y)), !0), rt();
      }), fn(Xe, "clientWidth", (nt) => r(Ut, nt)), Ia(Xe, () => e(Y), (nt) => r(Y, nt)), u(ce, Oe);
    }, c = (ce) => {
      var Oe = Ol(), je = S(Oe), We = S(je), ut = s(We, 2), tt = s(je, 2);
      {
        var Xe = (qe) => {
          var ft = El();
          x(() => ft.disabled = e(Pe)), R("click", ft, () => jt()), u(qe, ft);
        }, nt = (qe) => {
          var ft = Al();
          R("click", ft, () => lt.showModal()), u(qe, ft);
        };
        k(tt, (qe) => {
          e(_) && !e(Ve) ? qe(Xe) : qe(nt, -1);
        });
      }
      x((qe) => {
        I(We, `${e(ct) ?? ""}
                        ${e(ct) === 1 ? "word" : "words"} `), I(ut, ` ${qe ?? ""} min read`);
      }, [() => Math.max(1, Math.ceil(e(ct) / 200))]), u(ce, Oe);
    }, b = (ce) => {
      var Oe = Vt(), je = He(Oe);
      {
        var We = (ut) => {
          var tt = Rl();
          x(() => {
            O(tt, "aria-label", h + " settings"), O(tt, "title", h + " settings"), O(tt, "aria-pressed", e(dt)), tt.disabled = e(Pe);
          }), R("click", tt, () => e(dt) ? Na() : jt()), u(ut, tt);
        };
        k(je, (ut) => {
          e(Ve) || ut(We);
        });
      }
      u(ce, Oe);
    };
    let G = J(() => !e(Pe)), ee = J(() => h + " content"), Se = J(() => a.patternsUrl ? (ce) => {
      r(N, { ...ce, mode: "insert" });
    } : null), Q = J(() => a.patternsUrl ? (ce) => {
      r(N, { ...ce, mode: "save" });
    } : null);
    Zs(zr, { get customBlocks() {
      return M;
    }, get resolveGallery() {
      return P;
    }, get initialDocument() {
      return a.page.document;
    }, get editable() {
      return e(G);
    }, get ariaLabel() {
      return e(ee);
    }, get isImageSource() {
      return sr;
    }, get isFileSource() {
      return $s;
    }, get onRequestPatterns() {
      return e(Se);
    }, get onSavePattern() {
      return e(Q);
    }, onReady: Fn, onChange: Vn, onRequestImage: (ce) => {
      r(g, { ...ce, kind: "image" });
    }, onRequestMedia: (ce) => {
      r(g, ce);
    }, header: n, footer: c, toolbarActions: b, $$slots: { header: !0, footer: !0, toolbarActions: !0 } });
  }
  var ds = s(zr, 2);
  {
    var vs = (n) => {
      {
        let c = J(() => h + " settings");
        Ci(n, { get label() {
          return e(c);
        }, get outline() {
          return e(Et);
        }, get compact() {
          return e(_);
        }, onjump: Nn, onclose: Na, get showOutline() {
          return e(Re);
        }, set showOutline(b) {
          r(Re, b, !0);
        }, children: (b, G) => {
          var ee = Ml(), Se = He(ee), Q = S(Se), ce = s(S(Q), 1, !0), Oe = s(Q, 2);
          {
            var je = (ke) => {
              var Qe = Dl();
              u(ke, Qe);
            };
            k(Oe, (ke) => {
              e(et) && ke(je);
            });
          }
          var We = s(Oe, 2), ut = B(We), tt = s(We), Xe = S(tt), nt = B(Xe, !0), qe = s(Xe), ft = s(tt, 2), Ga = B(ft, !0), Gr = s(Se, 2);
          {
            var Ts = (ke) => {
              var Qe = Vt(), Fe = He(Qe);
              un(Fe, () => e(we), (Ot) => {
                {
                  let Ht = J(() => a.publishingTimezone || "UTC"), Gt = J(() => !!e(ge) || e(pe) || e(w) > 0);
                  yi(Ot, { load: () => Da(a.publicationUrl.replace(a.page.id, e(we)), "GET"), submit: (sa) => Da(a.publicationUrl.replace(a.page.id, e(we)), "POST", sa), prepare: gr, get timezone() {
                    return e(Ht);
                  }, get version() {
                    return e(ve);
                  }, get changed() {
                    return e(X);
                  }, get disabled() {
                    return e(Pe);
                  }, get draftBlocked() {
                    return e(Gt);
                  }, get refresh() {
                    return e(Me);
                  }, get focusRequest() {
                    return e(V);
                  }, onfocused: () => r(V, null), onbusy: Un, onstate: (sa) => ja(sa.schedule) });
                }
              }), u(ke, Qe);
            };
            k(Gr, (ke) => {
              a.publicationUrl && ke(Ts);
            });
          }
          var Zr = s(Gr, 2);
          {
            var Cs = (ke) => {
              var Qe = jl(), Fe = s(S(Qe), 2);
              {
                var Ot = (_t) => {
                  var Zt = Ul(), Xa = He(Zt), sn = s(Xa, 2), wa = s(sn, 2);
                  x(() => {
                    O(Xa, "src", e(z).src), O(Xa, "alt", e(z).alt || ""), O(sn, "for", i + "-featured-alt"), O(wa, "id", i + "-featured-alt"), Bt(wa, e(z).alt || ""), wa.disabled = e(Pe);
                  }), R("input", wa, (Bs) => {
                    r(z, { ...e(z), alt: Bs.currentTarget.value }), rt();
                  }), u(_t, Zt);
                };
                k(Fe, (_t) => {
                  e(z) && _t(Ot);
                });
              }
              var Ht = s(Fe, 2), Gt = S(Ht), sa = B(Gt, !0), js = s(Gt);
              {
                var Ns = (_t) => {
                  var Zt = Ll();
                  x(() => Zt.disabled = e(Pe)), R("click", Zt, () => {
                    r(z, null), rt();
                  }), u(_t, Zt);
                };
                k(js, (_t) => {
                  e(z) && _t(Ns);
                });
              }
              var nn = s(Ht, 4), ia = s(nn, 2);
              Ye(ia, (_t) => r(Tt, _t), () => e(Tt)), x(() => {
                Gt.disabled = e(Pe), I(sa, e(z) ? "Change featured image" : "Choose featured image"), O(nn, "for", ue), O(ia, "id", ue), Bt(ia, e(H)), ia.disabled = e(Pe);
              }), R("click", Gt, () => {
                r(re, !0);
              }), R("input", ia, (_t) => {
                r(H, _t.currentTarget.value, !0), rt();
              }), u(ke, Qe);
            };
            k(Zr, (ke) => {
              d && ke(Cs);
            });
          }
          var Xr = s(Zr, 2);
          {
            var Is = (ke) => {
              {
                let Qe = J(() => e(Pe) || e(pe));
                lo(ke, { get value() {
                  return e(C);
                }, request: (Fe, Ot) => Da(a.seriesUrl, Fe, Ot), get manageUrl() {
                  return a.manageSeriesUrl;
                }, get disabled() {
                  return e(Qe);
                }, onchange: (Fe) => {
                  r(C, Fe), rt();
                }, onbusy: (Fe) => {
                  r(w, e(w) + (Fe ? 1 : -1));
                }, get options() {
                  return e(L);
                }, set options(Fe) {
                  r(L, Fe);
                } });
              }
            };
            k(Xr, (ke) => {
              d && a.seriesUrl && ke(Is);
            });
          }
          var Qr = s(Xr, 2);
          {
            let ke = J(() => (U == null ? void 0 : U.search) || null), Qe = J(() => U ? On : null);
            Oo(Qr, { get seo() {
              return e(ne);
            }, get taxonomyIds() {
              return e(K);
            }, get terms() {
              return e(m);
            }, get onTagSearch() {
              return e(ke);
            }, get onTagCreate() {
              return e(Qe);
            }, onterms: (Fe) => {
              r(m, [...e(m).filter((Ot) => !Fe.some((Ht) => Ht.id === Ot.id)), ...Fe]);
            }, get isPost() {
              return d;
            }, get title() {
              return e(Y);
            }, get excerpt() {
              return e(H);
            }, get locked() {
              return e(Pe);
            }, onchange: (Fe) => {
              Fe.seo && r(ne, Fe.seo), Fe.taxonomyIds && r(K, Fe.taxonomyIds), rt();
            }, onimage: () => {
              r(oe, !0);
            } });
          }
          var $r = s(Qr, 2), en = s(S($r), 2), _a = S(en), Ps = s(_a), Es = B(Ps), tn = s(en, 2), Za = S(tn), an = s(tn, 2);
          {
            var As = (ke) => {
              var Qe = Nl(), Fe = S(Qe);
              x(() => Fe.disabled = e(Pe)), Vs(Fe, () => e(he), (Ot) => r(he, Ot)), u(ke, Qe);
            };
            k(an, (ke) => {
              d && a.supportsMinorCorrections && e(j) === "published" && ke(As);
            });
          }
          var Os = s(an, 2), Rs = B(Os), rn = s($r, 2);
          {
            var Ds = (ke) => {
              Qo(ke, { get value() {
                return e(se);
              }, get options() {
                return a.sidebarOptions;
              }, get locked() {
                return e(Pe);
              }, onchange: (Qe) => {
                r(se, Qe), rt();
              } });
            };
            k(rn, (ke) => {
              !d && a.sidebarOptions && ke(Ds);
            });
          }
          var Us = s(rn, 2);
          {
            var Ls = (ke) => {
              var Qe = Bl(), Fe = B(Qe);
              x(() => {
                Qe.disabled = e(Pe) || e(ge) || e(pe) || e(w) > 0, I(Fe, `Unpublish ${l}`);
              }), R("click", Qe, () => vr("unpublish")), u(ke, Qe);
            };
            k(Us, (ke) => {
              e(j) === "published" && ke(Ls);
            });
          }
          x(() => {
            Ct(Q, 1, `badge badge-${e(j) ?? ""}`, "svelte-19qm393"), I(ce, e(da) || (e(j) === "published" ? "Published" : "Draft")), O(We, "for", W), I(ut, `${h} URL`), I(nt, a.publicBase || "/"), O(qe, "id", W), O(qe, "placeholder", "your-" + l + "-title"), qe.disabled = e(Pe), I(Ga, a.page.routeKey === "blog.index" ? "Posts, categories and tags follow this URL. Publishing a new one keeps old links working." : "Publishing a new URL keeps old links working."), la(_a, e(F)), _a.disabled = e(Pe), I(Es, `Show ${l} title`), la(Za, e(ie)), Za.disabled = e(Pe), I(Rs, `Keep a title to find this ${l} in the admin, menus and browser tabs. You can hide it on
                        the website and add your own heading in the content.`);
          }), R("input", qe, () => {
            Lt = !1, rt();
          }), Ia(qe, () => e(E), (ke) => r(E, ke)), R("change", _a, (ke) => {
            r(F, ke.currentTarget.checked, !0), rt();
          }), R("change", Za, (ke) => {
            r(ie, ke.currentTarget.checked, !0), rt();
          }), u(b, ee);
        }, $$slots: { default: !0 } });
      }
    };
    k(ds, (n) => {
      e(dt) && n(vs);
    });
  }
  var Ya = s(Wa, 2), fs = s(S(Ya), 10);
  Ye(Ya, (n) => lt = n, () => lt);
  var qr = s(Ya, 2);
  {
    var gs = (n) => {
      {
        let c = J(() => ({ ...a, page: { ...a.page, id: e(we), version: e(ve) } }));
        er(n, { get media() {
          return T;
        }, get config() {
          return e(c);
        }, get initialImage() {
          return e(ne).socialImage;
        }, onSelectImage: (b) => {
          r(ne, { ...e(ne), socialImage: b }), rt();
        }, onclose: () => {
          r(oe, !1);
        } });
      }
    };
    k(qr, (n) => {
      e(oe) && n(gs);
    });
  }
  var Fr = s(qr, 2);
  {
    var bs = (n) => {
      {
        let c = J(() => ({ ...a, page: { ...a.page, id: e(we), version: e(ve) } }));
        er(n, { get media() {
          return T;
        }, get config() {
          return e(c);
        }, get initialImage() {
          return e(z);
        }, onSelectImage: (b) => {
          r(z, b), rt();
        }, onclose: () => {
          r(re, !1);
        } });
      }
    };
    k(Fr, (n) => {
      e(re) && n(bs);
    });
  }
  var Vr = s(Fr, 2);
  {
    var hs = (n) => {
      Xs(n, { get config() {
        return a;
      }, get editor() {
        return e(le);
      }, get request() {
        return e(N);
      }, onclose: () => {
        r(N, null);
      } });
    };
    k(Vr, (n) => {
      e(N) && e(le) && n(hs);
    });
  }
  var Jr = s(Vr, 2);
  {
    var ps = (n) => {
      {
        let c = J(() => ({ ...a, page: { ...a.page, id: e(we), version: e(ve) } })), b = J(() => e(g).position ?? null);
        Qs(n, { get editor() {
          return e(le);
        }, get media() {
          return T;
        }, get config() {
          return e(c);
        }, get index() {
          return e(g).index;
        }, get position() {
          return e(b);
        }, get range() {
          return e(g).range;
        }, onclose: () => {
          r(g, null);
        } });
      }
    }, ms = (n) => {
      {
        let c = J(() => ({ ...a, page: { ...a.page, id: e(we), version: e(ve) } })), b = J(() => e(g).position ?? null), G = J(() => e(g).kind || "image"), ee = J(() => e(g).sourceUrl || e(g).source || "");
        er(n, { get editor() {
          return e(le);
        }, get media() {
          return T;
        }, get config() {
          return e(c);
        }, get index() {
          return e(g).index;
        }, get position() {
          return e(b);
        }, get range() {
          return e(g).range;
        }, get kind() {
          return e(G);
        }, get initialSource() {
          return e(ee);
        }, onclose: () => {
          r(g, null);
        } });
      }
    };
    k(Jr, (n) => {
      e(g) && e(le) && e(g).kind === "gallery" ? n(ps) : e(g) && e(le) && n(ms, 1);
    });
  }
  var na = s(Jr, 2), Kr = S(na), Wr = S(Kr), ys = S(Wr), _s = B(ys), Yr = s(Wr), Ha = S(Yr), Hr = s(Ha), ws = s(Yr), ks = s(Kr, 2);
  {
    var xs = (n) => {
      var c = Vl(), b = S(c);
      {
        var G = (Q) => {
          var ce = zl();
          u(Q, ce);
        }, ee = (Q) => {
          var ce = ql(), Oe = S(ce), je = B(Oe, !0), We = s(Oe);
          x(() => I(je, e(Ie))), R("click", We, pr), u(Q, ce);
        }, Se = (Q) => {
          var ce = Fl();
          let Oe;
          x(() => {
            O(ce, "title", "Private " + l + " preview"), O(ce, "srcdoc", e(De)), Oe = Ct(ce, 1, "", null, Oe, { mobile: e(Je) === "mobile" });
          }), u(Q, ce);
        };
        k(b, (Q) => {
          e(Ne) ? Q(G) : e(Ie) ? Q(ee, 1) : Q(Se, -1);
        });
      }
      u(n, c);
    };
    k(ks, (n) => {
      e(me) && n(xs);
    });
  }
  Ye(na, (n) => mt = n, () => mt);
  var Ss = s(na, 2);
  {
    let n = J(() => a.publishingTimezone || "UTC");
    $i(Ss, { get idPrefix() {
      return i;
    }, get contentLabel() {
      return l;
    }, get proposal() {
      return e(ze);
    }, get timezone() {
      return e(n);
    }, get locked() {
      return e(Pe);
    }, onconfirm: Dn, get dialog() {
      return e(p);
    }, set dialog(c) {
      r(p, c, !0);
    } });
  }
  Ye(ra, (n) => q = n, () => q), x(() => {
    xr = Ct(ra, 1, "block-editor-shell", null, xr, { "focus-mode": e(Ve) }), Sr = Fs(ra, "", Sr, { "--editor-actions-height": e(Pt) + "px" }), Ir = Ct(Fa, 1, "editor-save-status", null, Ir, { "needs-attention": e(X) || e(pe) }), I(Wn, e(at)), Va.disabled = !e(X) || e(Ue) || e(Pe) || e(pe), Ja.disabled = e(Pe) || !e(le), Ka.disabled = e(Pe) || !e(le), Mr = Ct(Wa, 1, "writing-layout", null, Mr, { "settings-hidden": !e(dt) || e(_) }), O(na, "aria-label", h + " preview"), I(_s, `${h} preview`), O(Ha, "aria-pressed", e(Je) === "desktop"), O(Hr, "aria-pressed", e(Je) === "mobile");
  }), R("click", Va, () => At().catch(() => {
  })), R("click", Ja, () => pr()), R("focusout", ya, (n) => {
    n.currentTarget.contains(n.relatedTarget) || (n.currentTarget.open = !1);
  }), R("click", Ka, () => jt()), R("click", Or, () => {
    bt.open = !1, ht.focus({ preventScroll: !0 }), lt.showModal();
  }), fn(qa, "offsetHeight", (n) => r(Pt, n)), R("click", fs, () => lt.close()), $t("close", na, () => {
    mt.open || hr();
  }), R("click", Ha, () => {
    r(Je, "desktop");
  }), R("click", Hr, () => {
    r(Je, "mobile");
  }), R("click", ws, hr), u(o, ra), St();
}
kt(["click", "focusout", "keydown", "input", "change"]);
export {
  ec as default
};
