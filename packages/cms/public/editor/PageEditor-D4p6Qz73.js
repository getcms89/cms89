import { p as Jt, i as y, a as ba, s as R, b as us, c as u, d as xt, e as Ut, f as v, g as Kt, t as Qt, h as za, j as $t } from "./disclose-version-DnKMrAoz.js";
import { b as Ge, a as ga, o as qa } from "./index-client-CjBQG26g.js";
import { r as ds, t as vs, d as Tt, p as Ct, u as ea, a as ta, g as e, s, c as m, b as r, e as _, f as k, h as D, i as It, j as h, k as K, l as Xe, o as O, m as gt, n as pa, q as yt, v as fs, w as ca } from "./main-_ERURwQ8.js";
import { k as Lr, M as Na } from "./MediaLibrary-CefCqSMI.js";
import { e as St, i as Nt } from "./each-Bpu6Cb45.js";
import { p as Ie } from "./props-BGxWWuyw.js";
import { R as gs, s as Or, P as ps, G as bs } from "./GalleryDialog-CLMsCkMj.js";
import { i as Fa, a as hs } from "./image-policy-dzrPpgfP.js";
function Fr(l, t, c, a, d) {
  var i = () => {
    a(c[l]);
  };
  c.addEventListener(t, i), d ? ds(() => {
    c[l] = d();
  }) : i(), (c === document.body || c === window || c === document) && vs(() => {
    c.removeEventListener(t, i);
  });
}
var ms = v('<small class="svelte-15nd7o5"> </small>'), ys = v('<small class="svelte-15nd7o5">Preview link active</small>'), _s = v('<p class="form-alert" role="alert"> </p> <button type="button" class="text-link">Refresh publication status</button>', 1), ws = v('<p class="settings-note" role="status">Loading publication status…</p>'), ks = v('<p class="form-alert" role="alert"> </p>'), jr = v('<p class="settings-note" role="status"> </p>'), xs = v('<strong class="svelte-15nd7o5"> </strong>'), Ss = v('<p class="danger-text"> </p>'), Ts = v('<p class="settings-note">A restore paused this schedule. Choose a future date and time to schedule your current draft.</p>'), Cs = v('<p class="settings-note">This publication needs a new schedule. Check your draft and choose a future date and time.</p>'), Is = v('<p class="settings-note">This is due and goes live in a moment.</p>'), Ps = v('<p class="settings-note">Your latest saved draft goes live at this time, including changes you save before then.</p>'), As = v('<p class="settings-note">Save your draft to include your latest changes.</p>'), Es = v('<div class="publication-summary svelte-15nd7o5"><span> </span> <!> <p class="svelte-15nd7o5"><time> </time> </p></div> <!> <!> <!>', 1), Rs = v(`<p class="settings-note">Choose when this goes live. Your latest saved draft is published at that time, so you can keep editing
                until then.</p>`), Ds = v('<button type="button" class="text-link">Cancel schedule</button>'), Us = v('<button type="button" class="text-link">Revoke link</button>'), Ls = v('<label class="svelte-15nd7o5">Preview link</label><input type="url" readonly="" class="svelte-15nd7o5"/> <p class="microcopy"> </p> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small">Copy link</button> <a class="text-link" target="_blank" rel="noopener noreferrer">Open shared preview ↗</a></div> <!>', 1), Os = v('<section id="publication" class="settings-section publication-panel svelte-15nd7o5" aria-label="Publication" tabindex="-1"><details class="svelte-15nd7o5"><summary class="svelte-15nd7o5"><span>Publication</span><!></summary> <!> <!> <!> <!> <label class="svelte-15nd7o5">Publish date and time</label> <input type="datetime-local" class="svelte-15nd7o5"/> <p class="microcopy"> </p> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small"> </button> <!></div> <div class="publication-sharing svelte-15nd7o5"><h3 class="svelte-15nd7o5">Share a draft preview</h3> <p class="microcopy">A read-only snapshot. Updating the link replaces it and revokes the previous link. Forms are disabled.</p> <label class="svelte-15nd7o5">Link expires after</label> <select class="svelte-15nd7o5"><option>1 day</option><option>7 days</option><option>30 days</option></select> <div class="publication-actions svelte-15nd7o5"><button type="button" class="button button-secondary button-small"> </button><!></div> <!></div></details></section>');
function js(l, t) {
  const c = Jt();
  Ct(t, !0);
  let a = Ie(t, "timezone", 3, "UTC"), d = Ie(t, "version", 3, 0), i = Ie(t, "changed", 3, !1), g = Ie(t, "disabled", 3, !1), x = Ie(t, "draftBlocked", 3, !1), P = Ie(t, "refresh", 3, 0), U = Ie(t, "focusRequest", 3, null), w = Ie(t, "onbusy", 3, () => {
  }), q = Ie(t, "onstate", 3, () => {
  }), I = Ie(t, "onfocused", 3, () => {
  }), B = h({ schedule: null, preview: null }), H = h(""), ae = h(7), V = h(!1), Y = h(!1), be = h(""), j = h(""), z = h(""), N = h(""), le = h(null), oe = h(null), $ = h(null), G = h(null), de = 0, M = K(() => e(B).schedule), ve = K(() => {
    var p;
    return ((p = e(M)) == null ? void 0 : p.status) === "scheduled" && Date.parse(e(M).at) <= Date.now();
  }), ke = K(() => {
    var p;
    return e(ve) ? "Due" : { scheduled: "Scheduled", paused: "Paused", failed: "Failed", processing: "Publishing" }[(p = e(M)) == null ? void 0 : p.status] ?? "Needs attention";
  }), ie = K(() => {
    var p, E;
    return e(ve) || ((p = e(M)) == null ? void 0 : p.status) === "paused" || ((E = e(M)) == null ? void 0 : E.status) === "failed";
  });
  function W(p) {
    if (!p) return "";
    const E = new Intl.DateTimeFormat("en-CA", { timeZone: a(), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(p)), ee = Object.fromEntries(E.map((J) => [J.type, J.value]));
    return ee.year + "-" + ee.month + "-" + ee.day + "T" + ee.hour + ":" + ee.minute;
  }
  function F(p) {
    return new Intl.DateTimeFormat(void 0, { timeZone: a(), dateStyle: "medium", timeStyle: "short" }).format(new Date(p));
  }
  function Z(p) {
    var ee, J, we, Ye, ce;
    const E = p.schedule;
    ((E == null ? void 0 : E.revision) !== ((ee = e(M)) == null ? void 0 : ee.revision) || (E == null ? void 0 : E.at) !== ((J = e(M)) == null ? void 0 : J.at) || (E == null ? void 0 : E.status) !== ((we = e(M)) == null ? void 0 : we.status)) && r(H, Date.parse(E == null ? void 0 : E.at) > Date.now() ? W(E.at) : "", !0), ((Ye = p.preview) == null ? void 0 : Ye.url) !== ((ce = e(B).preview) == null ? void 0 : ce.url) && r(N, ""), r(B, p), q()(p);
  }
  async function Pe() {
    const p = ++de;
    r(be, "");
    try {
      const E = await t.load();
      if (p !== de) return;
      Z(E), r(Y, !0);
    } catch (E) {
      p === de && r(be, E.message, !0);
    }
  }
  ea(() => (P(), ta(Pe), () => {
    ++de;
  })), ea(() => {
    var ee;
    if (!U() || !e(Y)) return;
    const p = U().field === "share" ? e(G) : e($), E = p && !p.disabled ? p : e(oe);
    E == null || E.focus({ preventScroll: !0 }), (ee = E == null ? void 0 : E.scrollIntoView) == null || ee.call(E, { block: "nearest" }), ta(I());
  });
  async function Me() {
    var E, ee, J, we, Ye;
    const p = (E = e(B).preview) == null ? void 0 : E.url;
    if (p)
      try {
        await navigator.clipboard.writeText(p), ((ee = e(B).preview) == null ? void 0 : ee.url) === p && r(N, "Preview link copied.");
      } catch {
        if (((J = e(B).preview) == null ? void 0 : J.url) !== p) return;
        r(N, "Copy the selected link."), (we = e(le)) == null || we.focus(), (Ye = e(le)) == null || Ye.select();
      }
  }
  async function ye(p) {
    var J;
    const E = p === "schedule" || p === "share";
    if (!e(Y) || e(V) || g() || E && x()) return;
    const ee = ((J = e(M)) == null ? void 0 : J.revision) ?? null;
    r(V, !0), r(z, ""), r(j, ""), w()(!0);
    try {
      const we = E ? { action: p, version: await t.prepare(), at: e(H), days: Number(e(ae)) } : { action: p, version: d() };
      (p === "schedule" || p === "cancel") && (we.scheduleRevision = ee);
      const Ye = await t.submit(we);
      ++de, Z(Ye), r(j, { schedule: "Scheduled. Your latest saved draft goes live at that time.", cancel: "Schedule cancelled. Your draft is kept.", share: "Preview link is ready. Anyone with this link can read this saved version.", revoke: "The preview link has been revoked." }[p], !0);
    } catch (we) {
      we.scheduleConflict && (++de, Z({ ...e(B), schedule: we.schedule })), r(z, we.message, !0);
    } finally {
      r(V, !1), w()(!1);
    }
  }
  var Ve = Os(), f = m(Ve), C = m(f), T = s(m(C));
  {
    var L = (p) => {
      var E = ms(), ee = O(E, !0);
      _(() => k(ee, e(ke))), u(p, E);
    }, Q = (p) => {
      var E = ys();
      u(p, E);
    };
    y(T, (p) => {
      e(M) ? p(L) : e(B).preview && p(Q, 1);
    });
  }
  var Ue = s(C, 2);
  {
    var qe = (p) => {
      var E = _s(), ee = Xe(E), J = O(ee, !0), we = s(ee, 2);
      _(() => {
        k(J, e(be)), we.disabled = g() || e(V);
      }), D("click", we, Pe), u(p, E);
    }, Be = (p) => {
      var E = ws();
      u(p, E);
    };
    y(Ue, (p) => {
      e(be) ? p(qe) : e(Y) || p(Be, 1);
    });
  }
  var _e = s(Ue, 2);
  {
    var Ke = (p) => {
      var E = ks(), ee = O(E, !0);
      _(() => k(ee, e(z))), u(p, E);
    };
    y(_e, (p) => {
      e(z) && p(Ke);
    });
  }
  var xe = s(_e, 2);
  {
    var he = (p) => {
      var E = jr(), ee = O(E, !0);
      _(() => k(ee, e(j))), u(p, E);
    };
    y(xe, (p) => {
      e(j) && p(he);
    });
  }
  var ge = s(xe, 2);
  {
    var fe = (p) => {
      var E = Es(), ee = Xe(E), J = m(ee);
      let we;
      var Ye = O(J, !0), ce = s(J, 2);
      {
        var at = (Ae) => {
          var Qe = xs(), Ft = O(Qe, !0);
          _(() => k(Ft, e(M).title)), u(Ae, Qe);
        };
        y(ce, (Ae) => {
          e(M).title && Ae(at);
        });
      }
      var Rt = s(ce, 2), Dt = m(Rt), Bt = O(Dt, !0), rt = s(Dt), Lt = s(ee, 2);
      {
        var zt = (Ae) => {
          var Qe = Ss(), Ft = O(Qe, !0);
          _(() => k(Ft, e(M).error)), u(Ae, Qe);
        };
        y(Lt, (Ae) => {
          e(M).error && Ae(zt);
        });
      }
      var Yt = s(Lt, 2);
      {
        var At = (Ae) => {
          var Qe = Ts();
          u(Ae, Qe);
        }, aa = (Ae) => {
          var Qe = Cs();
          u(Ae, Qe);
        }, ra = (Ae) => {
          var Qe = Is();
          u(Ae, Qe);
        }, Gt = (Ae) => {
          var Qe = Ps();
          u(Ae, Qe);
        };
        y(Yt, (Ae) => {
          e(M).status === "paused" ? Ae(At) : e(M).status === "failed" ? Ae(aa, 1) : e(ve) ? Ae(ra, 2) : Ae(Gt, -1);
        });
      }
      var Ot = s(Yt, 2);
      {
        var qt = (Ae) => {
          var Qe = As();
          u(Ae, Qe);
        };
        y(Ot, (Ae) => {
          !e(ie) && i() && Ae(qt);
        });
      }
      _((Ae) => {
        we = xt(J, 1, "badge", null, we, { "badge-draft": e(M).status === "paused" || e(M).status === "failed" }), k(Ye, e(ke)), R(Dt, "datetime", e(M).at), k(Bt, Ae), k(rt, ` · ${a() ?? ""}`);
      }, [() => F(e(M).at)]), u(p, E);
    }, Oe = (p) => {
      var E = Rs();
      u(p, E);
    };
    y(ge, (p) => {
      e(M) ? p(fe) : e(Y) && p(Oe, 1);
    });
  }
  var Se = s(ge, 2), je = s(Se, 2);
  Ge(je, (p) => r($, p), () => e($));
  var A = s(je, 2), ue = O(A), Ne = s(A, 2), Te = m(Ne), He = O(Te, !0), it = s(Te, 2);
  {
    var Pt = (p) => {
      var E = Ds();
      _(() => E.disabled = g() || e(V)), D("click", E, () => ye("cancel")), u(p, E);
    };
    y(it, (p) => {
      e(M) && p(Pt);
    });
  }
  var $e = s(Ne, 2), Et = s(m($e), 4), ft = s(Et, 2), _t = m(ft);
  _t.value = _t.__value = 1;
  var Fe = s(_t);
  Fe.value = Fe.__value = 7;
  var b = s(Fe);
  b.value = b.__value = 30, Ge(ft, (p) => r(G, p), () => e(G)), ba(ft);
  var re = s(ft, 2), Le = m(re), Ee = O(Le, !0), ct = s(Le);
  {
    var ut = (p) => {
      var E = Us();
      _(() => E.disabled = g() || e(V)), D("click", E, () => ye("revoke")), u(p, E);
    };
    y(ct, (p) => {
      e(B).preview && p(ut);
    });
  }
  var Ce = s(re, 2);
  {
    var Je = (p) => {
      var E = Ls(), ee = Xe(E), J = s(ee);
      Ge(J, (rt) => r(le, rt), () => e(le));
      var we = s(J, 2), Ye = O(we), ce = s(we, 2), at = m(ce), Rt = s(at, 2), Dt = s(ce, 2);
      {
        var Bt = (rt) => {
          var Lt = jr(), zt = O(Lt, !0);
          _(() => k(zt, e(N))), u(rt, Lt);
        };
        y(Dt, (rt) => {
          e(N) && rt(Bt);
        });
      }
      _((rt) => {
        R(ee, "for", c + "-link"), R(J, "id", c + "-link"), Ut(J, e(B).preview.url), k(Ye, `Expires ${rt ?? ""}.`), at.disabled = g() || e(V), R(Rt, "href", e(B).preview.url);
      }, [() => F(e(B).preview.expiresAt)]), D("click", J, (rt) => rt.currentTarget.select()), D("click", at, Me), u(p, E);
    };
    y(Ce, (p) => {
      e(B).preview && p(Je);
    });
  }
  Ge(Ve, (p) => r(oe, p), () => e(oe)), _(() => {
    R(Se, "for", c + "-at"), R(je, "id", c + "-at"), je.disabled = !e(Y) || g() || e(V) || x(), k(ue, `Times use ${a() ?? ""}.`), Te.disabled = !e(Y) || g() || e(V) || x() || !e(H), k(He, e(ie) ? "Schedule again" : e(M) ? "Change time" : "Schedule"), R(Et, "for", c + "-days"), R(ft, "id", c + "-days"), ft.disabled = !e(Y) || g() || e(V) || x(), Le.disabled = !e(Y) || g() || e(V) || x(), k(Ee, e(B).preview ? "Update preview link" : "Create preview link");
  }), ga(je, () => e(H), (p) => r(H, p)), D("click", Te, () => ye("schedule")), us(ft, () => e(ae), (p) => r(ae, p)), D("click", Le, () => ye("share")), u(l, Ve), It();
}
Tt(["click"]);
var Ns = v('<small class="svelte-ljisg"> </small>'), Bs = v('<small class="svelte-ljisg">Review unavailable</small>'), zs = v('<p role="status" class="svelte-ljisg">Reviewing your saved draft…</p>'), qs = v('<p class="form-alert svelte-ljisg" role="alert"> </p>'), Fs = v('<p class="svelte-ljisg">The draft has changed since this review. Choose <strong>Review draft</strong> for updated feedback.</p>'), Ms = v('<p class="settings-note svelte-ljisg" role="status"> </p>'), Vs = v('<button type="button" class="text-link svelte-ljisg">Find passage</button> <!>', 1), Ks = v('<li class="svelte-ljisg"><blockquote class="svelte-ljisg"> </blockquote> <p class="svelte-ljisg"> </p> <p class="svelte-ljisg"><strong>Suggestion</strong> </p> <!></li>'), Js = v('<ol class="svelte-ljisg"></ol>'), Ys = v('<p class="svelte-ljisg"> </p>'), Gs = v("<!> <!>", 1), Hs = v('<details class="draft-review svelte-ljisg"><summary class="svelte-ljisg">Editorial review <!> <!></summary> <!> <!> <!></details>');
function Ws(l, t) {
  Ct(t, !0);
  let c = Ie(t, "busy", 15, !1), a = h(null), d = h(""), i = h(!1), g = h(!1), x = h(!1), P = h(null), U = K(() => t.version > 0), w = K(() => e(a) && (e(a).version !== t.version || t.changed || e(x)));
  function q(j, z = null) {
    const N = j == null ? void 0 : j.review;
    if (N === null && z === null) return null;
    if (!Number.isSafeInteger(N == null ? void 0 : N.version) || N.version < 1 || z !== null && N.version !== z || !Array.isArray(N.findings) || !N.findings.every((le) => le && ["quote", "reason", "suggestion"].every((oe) => typeof le[oe] == "string")))
      throw new Error("The review service returned unreadable feedback. Please retry.");
    return N;
  }
  ea(() => {
    if (!e(U) || e(g)) return;
    let j = !0;
    return t.request("GET").then((z) => {
      j && !e(g) && r(a, q(z));
    }).catch((z) => {
      j && !e(g) && I(z);
    }), () => {
      j = !1;
    };
  });
  function I(j) {
    if (j.status === 404) {
      t.onunavailable();
      return;
    }
    r(d, j.message, !0), j.draftChanged && r(x, !0);
  }
  async function B(j, z) {
    r(P, null);
    const N = await t.locate(j.quote, e(a).version);
    N === "missing" ? r(P, { index: z, text: "This quote could not be matched to a passage in the editor." }, !0) : N === "multiple" && r(P, { index: z, text: "This quote appears in more than one place in the draft." }, !0);
  }
  async function H() {
    if (!c()) {
      c(!0), r(g, !0), r(d, ""), r(P, null), r(i, !0);
      try {
        const j = await t.prepare();
        r(a, q(await t.request("POST", { version: j }), j)), r(x, !1);
      } catch (j) {
        I(j);
      } finally {
        c(!1);
      }
    }
  }
  var ae = { run: H }, V = Kt(), Y = Xe(V);
  {
    var be = (j) => {
      var z = Hs(), N = m(z), le = s(m(N));
      {
        var oe = (F) => {
          var Z = Ns(), Pe = O(Z);
          _(() => k(Pe, `Version ${e(a).version ?? ""}${e(w) ? " · Out of date" : ""}`)), u(F, Z);
        };
        y(le, (F) => {
          e(a) && F(oe);
        });
      }
      var $ = s(le, 2);
      {
        var G = (F) => {
          var Z = Bs();
          u(F, Z);
        };
        y($, (F) => {
          e(d) && F(G);
        });
      }
      var de = s(N, 2);
      {
        var M = (F) => {
          var Z = zs();
          u(F, Z);
        };
        y(de, (F) => {
          c() && F(M);
        });
      }
      var ve = s(de, 2);
      {
        var ke = (F) => {
          var Z = qs(), Pe = O(Z, !0);
          _(() => k(Pe, e(d))), u(F, Z);
        };
        y(ve, (F) => {
          e(d) && F(ke);
        });
      }
      var ie = s(ve, 2);
      {
        var W = (F) => {
          var Z = Gs(), Pe = Xe(Z);
          {
            var Me = (C) => {
              var T = Fs();
              u(C, T);
            };
            y(Pe, (C) => {
              e(w) && C(Me);
            });
          }
          var ye = s(Pe, 2);
          {
            var Ve = (C) => {
              var T = Js();
              St(T, 21, () => e(a).findings, Nt, (L, Q, Ue) => {
                var qe = Ks(), Be = m(qe), _e = O(Be, !0), Ke = s(Be, 2), xe = O(Ke, !0), he = s(Ke, 2), ge = s(m(he)), fe = s(he, 2);
                {
                  var Oe = (Se) => {
                    var je = Vs(), A = Xe(je), ue = s(A, 2);
                    {
                      var Ne = (Te) => {
                        var He = Ms(), it = O(He, !0);
                        _(() => k(it, e(P).text)), u(Te, He);
                      };
                      y(ue, (Te) => {
                        var He;
                        ((He = e(P)) == null ? void 0 : He.index) === Ue && Te(Ne);
                      });
                    }
                    D("click", A, () => B(e(Q), Ue)), u(Se, je);
                  };
                  y(fe, (Se) => {
                    !e(w) && !c() && t.locate && Se(Oe);
                  });
                }
                _(() => {
                  k(_e, e(Q).quote), k(xe, e(Q).reason), k(ge, ` ${e(Q).suggestion ?? ""}`);
                }), u(L, qe);
              }), u(C, T);
            }, f = (C) => {
              var T = Ys(), L = O(T);
              _(() => k(L, `No suggestions for version ${e(a).version ?? ""}.`)), u(C, T);
            };
            y(ye, (C) => {
              e(a).findings.length ? C(Ve) : C(f, -1);
            });
          }
          u(F, Z);
        };
        y(ie, (F) => {
          e(a) && F(W);
        });
      }
      Fr("open", "toggle", z, (F) => r(i, F), () => e(i)), u(j, z);
    };
    y(Y, (j) => {
      (e(a) || c() || e(d)) && j(be);
    });
  }
  return u(l, V), It(ae);
}
Tt(["click"]);
var Zs = v("<option> </option>"), Xs = v("<label>Browser draft</label> <select></select>", 1), Qs = v("<p> </p>"), $s = v('<section class="recovery-banner" aria-label="Local draft recovery"><strong> </strong> <p><!>Restore a browser copy to review it before saving.</p> <!> <!> <div><button class="button button-small" type="button">Restore local draft</button> <button class="button button-secondary button-small" type="button">Download local copy</button> <button class="button button-secondary button-small" type="button">Discard local copy</button> <button class="text-link" type="button">Continue editing</button></div></section>'), ei = v('<section class="recovery-banner" aria-label="Review recovered draft"><strong>Reviewing your browser copy</strong> <p>Autosave resumes when you save this draft.<!></p> <div><button class="button button-small" type="button">Save recovered draft</button><button class="button button-secondary button-small" type="button">Review saved version</button></div></section>'), ti = v('<button class="button button-secondary button-small" type="button">Review browser drafts</button>');
function ai(l, t) {
  Ct(t, !0);
  function c(P) {
    const U = Date.parse(P.time), w = P.draft.title.trim() || "Untitled " + t.contentLabel;
    return Number.isFinite(U) ? w + " · " + new Date(U).toLocaleString() : w;
  }
  var a = Kt(), d = Xe(a);
  {
    var i = (P) => {
      var U = $s(), w = m(U), q = O(w, !0), I = s(w, 2), B = m(I);
      {
        var H = ($) => {
          var G = Qt();
          _(() => k(G, `The editor shows the saved ${t.contentLabel ?? ""}.`)), u($, G);
        };
        y(B, ($) => {
          t.savedVersion && $(H);
        });
      }
      var ae = s(I, 2);
      {
        var V = ($) => {
          var G = Xs(), de = Xe(G), M = s(de, 2);
          St(M, 21, () => t.recoveryCopies, (ke) => ke.key, (ke, ie) => {
            var W = Zs(), F = O(W, !0), Z = {};
            _((Pe) => {
              k(F, Pe), Z !== (Z = e(ie)) && (W.value = (W.__value = Z) ?? "");
            }, [() => c(e(ie))]), u(ke, W);
          });
          var ve;
          ba(M), _(() => {
            R(de, "for", t.idPrefix + "-recovery-copy"), R(M, "id", t.idPrefix + "-recovery-copy"), M.disabled = t.restoring, ve !== (ve = t.recovery) && (M.value = (M.__value = ve) ?? "", za(M, ve));
          }), D("change", M, (ke) => t.onselect(t.recoveryCopies[ke.currentTarget.selectedIndex])), u($, G);
        };
        y(ae, ($) => {
          t.recoveryCopies.length > 1 && $(V);
        });
      }
      var Y = s(ae, 2);
      {
        var be = ($) => {
          var G = Qs(), de = O(G);
          _(() => k(de, `The saved ${t.contentLabel ?? ""} has a different version.`)), u($, G);
        };
        y(Y, ($) => {
          t.recovery.version !== t.savedVersion && $(be);
        });
      }
      var j = s(Y, 2), z = m(j), N = s(z, 2), le = s(N, 2), oe = s(le, 2);
      _(() => {
        k(q, t.recoveryCopies.length > 1 ? "There are unsaved drafts on this browser." : "There is an unsaved draft on this browser."), z.disabled = t.restoring, N.disabled = t.restoring, le.disabled = t.restoring, oe.disabled = t.restoring;
      }), D("click", z, function(...$) {
        var G;
        (G = t.onrestore) == null || G.apply(this, $);
      }), D("click", N, function(...$) {
        var G;
        (G = t.ondownload) == null || G.apply(this, $);
      }), D("click", le, function(...$) {
        var G;
        (G = t.ondiscard) == null || G.apply(this, $);
      }), D("click", oe, function(...$) {
        var G;
        (G = t.oncontinue) == null || G.apply(this, $);
      }), u(P, U);
    }, g = (P) => {
      var U = ei(), w = s(m(U), 2), q = s(m(w));
      {
        var I = (V) => {
          var Y = Qt();
          _(() => k(Y, `Saving replaces server version ${t.savedVersion ?? ""} with the contents shown here.`)), u(V, Y);
        };
        y(q, (V) => {
          t.savedVersion && t.recoveryReview.version !== t.savedVersion && V(I);
        });
      }
      var B = s(w, 2), H = m(B), ae = s(H);
      _(() => {
        H.disabled = t.saving || t.conflict, ae.disabled = t.saving || t.conflict;
      }), D("click", H, function(...V) {
        var Y;
        (Y = t.onsave) == null || Y.apply(this, V);
      }), D("click", ae, function(...V) {
        var Y;
        (Y = t.onreviewsaved) == null || Y.apply(this, V);
      }), u(P, U);
    }, x = (P) => {
      var U = ti();
      _(() => U.disabled = t.locked), D("click", U, function(...w) {
        var q;
        (q = t.onshowcopies) == null || q.apply(this, w);
      }), u(P, U);
    };
    y(d, (P) => {
      t.recovery ? P(i) : t.recoveryReview ? P(g, 1) : t.recoveryCopies.length && !t.dirty && !t.saving && !t.conflict && P(x, 2);
    });
  }
  u(l, a), It();
}
Tt(["change", "click"]);
var ri = v('<p role="status"> </p>'), ni = v("<strong> </strong> ·", 1), si = v('<h2 class="svelte-40q3by"> </h2> <!> <p>Publishing now saves your draft, makes it live straight away, and cancels the schedule.</p> <p><!> Scheduled for <time> </time> </p> <div class="publish-now-actions svelte-40q3by"><button type="button" class="button button-secondary button-small">Keep schedule</button> <button type="button" class="button button-small">Publish now and cancel schedule</button></div>', 1), ii = v('<dialog class="publish-now-dialog svelte-40q3by"><!></dialog>');
function oi(l, t) {
  Ct(t, !0);
  let c = Ie(t, "dialog", 15);
  var a = ii(), d = m(a);
  {
    var i = (g) => {
      var x = si(), P = Xe(x), U = O(P), w = s(P, 2);
      {
        var q = (N) => {
          var le = ri(), oe = O(le, !0);
          _(() => k(oe, t.proposal.message)), u(N, le);
        };
        y(w, (N) => {
          t.proposal.message && N(q);
        });
      }
      var I = s(w, 4), B = m(I);
      {
        var H = (N) => {
          var le = ni(), oe = Xe(le), $ = O(oe, !0);
          _(() => k($, t.proposal.schedule.title)), u(N, le);
        };
        y(B, (N) => {
          t.proposal.schedule.title && N(H);
        });
      }
      var ae = s(B, 2), V = O(ae, !0), Y = s(ae), be = s(I, 2), j = m(be), z = s(j, 2);
      _((N) => {
        R(P, "id", t.idPrefix + "-publish-now-title"), k(U, `Publish this ${t.contentLabel ?? ""} now?`), R(ae, "datetime", t.proposal.schedule.at), k(V, N), k(Y, ` · ${t.timezone ?? ""}`), z.disabled = t.locked;
      }, [() => new Intl.DateTimeFormat(void 0, { timeZone: t.timezone, dateStyle: "medium", timeStyle: "short" }).format(new Date(t.proposal.schedule.at))]), D("click", j, () => c().close()), D("click", z, function(...N) {
        var le;
        (le = t.onconfirm) == null || le.apply(this, N);
      }), u(g, x);
    };
    y(d, (g) => {
      t.proposal && g(i);
    });
  }
  Ge(a, (g) => c(g), () => c()), _(() => R(a, "aria-labelledby", t.idPrefix + "-publish-now-title")), u(l, a), It();
}
Tt(["click"]);
const li = /* @__PURE__ */ new Set(["paragraph", "heading", "codeBlock"]);
function jt(l) {
  return l.replace(/^[ \t\n\r\0\v]+|[ \t\n\r\0\v]+$/g, "");
}
function ua(...l) {
  return l.find((t) => typeof t == "string" && t !== "" && t !== "0") ?? "";
}
function ci(l, t) {
  switch (l) {
    case "image":
      return ua(t.caption, t.alt, "[Image]");
    case "gallery":
      return (t.images ?? []).map((c) => ua(c.caption, c.alt, "[Image]")).join(`
`);
    case "file":
      return ua(t.title, t.name, "[PDF document]");
    case "video":
      return ua(t.caption, t.title, "[Video]");
    case "button":
      return jt(t.label);
    case "linkCard":
      return jt(jt(t.title) + `
` + jt(t.description));
    case "embed":
      return jt(t.url) === "" ? "" : jt(t.title);
    default:
      return null;
  }
}
function ui(l, t, c) {
  const a = [], d = [];
  let i = 0;
  function g(w, q = null, I = 0, B = I + w.length) {
    if (w === "") return;
    a.push(w);
    const H = i + w.length;
    q && d.push({ start: i, end: H, field: q, from: I, to: B }), i = H;
  }
  for (const [w, q] of [["title", t], ["excerpt", c]])
    q !== "" && (i && g(`

`), g(q, w));
  const x = i > 0;
  x && g(`

`);
  const P = i;
  function U(w, q) {
    const I = w.type.name;
    if (w.isText || I === "hardBreak") {
      g(w.isText ? w.text : `
`, "body", q);
      return;
    }
    const B = ci(I, w.attrs);
    if (B !== null) {
      g(B, "node", q, q + w.nodeSize);
      return;
    }
    w.forEach((H, ae, V) => {
      V && !li.has(I) && g(`
`), U(H, q + 1 + ae);
    });
  }
  return U(l, -1), x && i === P && a.pop(), { text: a.join(""), spans: d };
}
function di(l, t, c) {
  let a = null, d = null;
  for (const i of l) {
    if (i.end <= t) continue;
    if (i.start >= c) break;
    const g = Math.max(i.start, t), x = Math.min(i.end, c), P = i.field === "node" ? i.from : i.from + g - i.start, U = i.field === "node" ? i.to : i.from + x - i.start;
    (d == null ? void 0 : d.field) === i.field && i.field !== "node" ? (d.to = U, d.length += x - g) : d = { field: i.field, from: P, to: U, length: x - g }, (!a || d.length > a.length) && (a = d);
  }
  return a && { field: a.field, from: a.from, to: a.to };
}
function vi(l, t, c = "", a = "") {
  if (t.length > 1200 || !jt(t)) return { status: "missing" };
  const { text: d, spans: i } = ui(l, c, a);
  let g = d.indexOf(t);
  if (g === -1 && t.includes("\r") && (t = t.replace(/\r\n?/g, `
`), g = d.indexOf(t)), g === -1) return { status: "missing" };
  if (d.indexOf(t, g + 1) !== -1) return { status: "multiple" };
  const x = di(i, g, g + t.length);
  return x ? { status: "found", passage: x } : { status: "missing" };
}
var Nr = v('<p class="form-alert" role="alert"> </p>'), fi = v("<option> </option>"), gi = v('<a class="text-link" target="_blank" rel="noopener noreferrer">Arrange series ↗</a>'), pi = v('<section class="settings-section" aria-label="Reading settings"><p class="eyebrow">Reading</p> <!> <label>Post series</label> <select><option>No series</option><!></select> <div class="series-field-actions svelte-z9265a"><button type="button" class="text-link">Create series</button><button type="button" class="text-link">Refresh list</button><!></div> <p class="microcopy">One ordered series per post. Series membership changes when you publish this post.</p> <label class="page-display-option"><input type="checkbox"/><span>Show table of contents</span></label> <p class="microcopy">Built from section headings when the post has at least two. Visitors can collapse it.</p></section> <dialog class="post-series-dialog svelte-z9265a" aria-label="Create a post series"><form><h2 class="svelte-z9265a">Create a series</h2><p class="microcopy">Create the name now. Add the introduction and arrange its posts in Series.</p> <!> <label>Series title</label><input required="" maxlength="100"/> <div class="series-field-actions svelte-z9265a"><button class="button button-small" type="submit"> </button><button class="button button-secondary button-small" type="button">Cancel</button></div></form></dialog>', 1);
function bi(l, t) {
  const c = Jt();
  Ct(t, !0);
  let a = Ie(t, "value", 19, () => ({})), d = Ie(t, "options", 19, () => []), i = Ie(t, "disabled", 3, !1), g = Ie(t, "onbusy", 3, () => {
  }), x = h(gt(ta(() => d()))), P = h(""), U = h(""), w = h(!1), q = h(void 0);
  const I = (L) => t.onchange({ seriesId: a().seriesId ?? null, showToc: a().showToc ?? !1, ...L });
  async function B() {
    r(U, "");
    try {
      r(x, (await t.request("GET")).items, !0);
    } catch (L) {
      r(U, L.message, !0);
    }
  }
  async function H(L) {
    if (L.preventDefault(), !(e(w) || i())) {
      r(w, !0), g()(!0), r(U, "");
      try {
        const Q = await t.request("POST", { title: e(P) });
        r(x, [...e(x), Q].sort((Ue, qe) => Ue.title.localeCompare(qe.title)), !0), I({ seriesId: Q.id }), r(P, ""), e(q).close();
      } catch (Q) {
        r(U, Q.message, !0);
      } finally {
        r(w, !1), g()(!1);
      }
    }
  }
  var ae = pi(), V = Xe(ae), Y = s(m(V), 2);
  {
    var be = (L) => {
      var Q = Nr(), Ue = O(Q, !0);
      _(() => k(Ue, e(U))), u(L, Q);
    };
    y(Y, (L) => {
      var Q;
      e(U) && !((Q = e(q)) != null && Q.open) && L(be);
    });
  }
  var j = s(Y, 2), z = s(j, 2), N = m(z);
  N.value = N.__value = "";
  var le = s(N);
  St(le, 17, () => e(x), Nt, (L, Q) => {
    var Ue = fi(), qe = O(Ue, !0), Be = {};
    _(() => {
      k(qe, e(Q).title), Be !== (Be = e(Q).id) && (Ue.value = (Ue.__value = Be) ?? "");
    }), u(L, Ue);
  });
  var oe;
  ba(z);
  var $ = s(z, 2), G = m($), de = s(G), M = s(de);
  {
    var ve = (L) => {
      var Q = gi();
      _(() => R(Q, "href", t.manageUrl)), u(L, Q);
    };
    y(M, (L) => {
      t.manageUrl && L(ve);
    });
  }
  var ke = s($, 4), ie = m(ke), W = s(V, 2), F = m(W), Z = s(m(F), 3);
  {
    var Pe = (L) => {
      var Q = Nr(), Ue = O(Q, !0);
      _(() => k(Ue, e(U))), u(L, Q);
    };
    y(Z, (L) => {
      e(U) && L(Pe);
    });
  }
  var Me = s(Z, 2), ye = s(Me), Ve = s(ye, 2), f = m(Ve), C = O(f, !0), T = s(f);
  Ge(W, (L) => r(q, L), () => e(q)), _((L) => {
    R(j, "for", c + "-series"), R(z, "id", c + "-series"), z.disabled = i(), oe !== (oe = a().seriesId ?? "") && (z.value = (z.__value = oe) ?? "", za(z, oe)), G.disabled = i(), de.disabled = i(), $t(ie, a().showToc ?? !1), ie.disabled = i(), R(Me, "for", c + "-new-title"), R(ye, "id", c + "-new-title"), ye.disabled = e(w), f.disabled = L, k(C, e(w) ? "Creating…" : "Create and select"), T.disabled = e(w);
  }, [() => e(w) || !e(P).trim()]), D("change", z, (L) => I({ seriesId: L.currentTarget.value || null })), D("click", G, () => {
    r(U, ""), e(q).showModal();
  }), D("click", de, B), D("change", ie, (L) => I({ showToc: L.currentTarget.checked })), pa("cancel", W, (L) => {
    e(w) && L.preventDefault();
  }), pa("submit", F, H), ga(ye, () => e(P), (L) => r(P, L)), D("click", T, () => e(q).close()), u(l, ae), It();
}
Tt(["change", "click"]);
function Br(l) {
  return l.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160).replace(/-$/g, "");
}
var hi = v('<li class="tag-input-chip"><span> </span><button type="button">×</button></li>'), mi = v('<ul class="tag-input-selected" aria-label="Selected tags"></ul>'), yi = v("<span> </span><small>New tag</small>", 1), _i = v("<span> </span>"), wi = v('<li role="option"><button type="button" tabindex="-1"><!></button></li>'), ki = v('<ul class="tag-input-options" role="listbox" aria-label="Available tags"></ul>'), xi = v('<p class="microcopy" role="status">Creating tag…</p>'), Si = v('<p class="microcopy" role="status">Finding tags…</p>'), Ti = v('<p class="microcopy" role="status"> </p>'), Ci = v('<p class="tag-input-error" role="alert"> </p>'), Ii = v('<div class="tag-input"><label>Tags</label> <!> <div class="tag-input-control"><input type="text" role="combobox" aria-autocomplete="list" autocomplete="off" spellcheck="false" maxlength="100" placeholder="Find or create a tag…"/> <!></div> <p class="microcopy"> </p> <!> <!></div>');
function Pi(l, t) {
  const c = Jt();
  Ct(t, !0);
  let a = Ie(t, "terms", 19, () => []), d = Ie(t, "selectedIds", 19, () => []), i = Ie(t, "disabled", 3, !1), g = Ie(t, "onsearch", 3, null), x = Ie(t, "oncreate", 3, null);
  const P = c + "-tags", U = c + "-choices", w = c + "-help", q = c + "-error";
  let I, B, H = h(""), ae = h(!1), V = h(0), Y = h([]), be = h(!1), j = h(!1), z = h(""), N = !1, le = 0, oe = 0, $, G, de;
  const M = (b) => b.trim().replace(/\s+/gu, " "), ve = (b) => M(b).toLowerCase(), ke = K(() => d().length >= 50), ie = K(() => i() || e(ke)), W = K(() => [...new Map([...a(), ...e(Y)].filter((b) => (b == null ? void 0 : b.type) === "tag" && typeof b.id == "string" && typeof b.name == "string").map((b) => [b.id, b])).values()]), F = K(() => d().map((b) => e(W).find((re) => re.id === b)).filter(Boolean)), Z = K(() => e(W).find((b) => ve(b.name) === ve(e(H)))), Pe = K(() => e(W).filter((b) => !d().includes(b.id) && ve(b.name).includes(ve(e(H)))).sort((b, re) => ve(b.name) === ve(e(H)) ? -1 : ve(re.name) === ve(e(H)) ? 1 : b.name.localeCompare(re.name)).slice(0, 10)), Me = K(() => !!x() && !!M(e(H)) && [...M(e(H))].length <= 100 && !e(Z) && !e(be)), ye = K(() => [...e(Pe).map((b) => ({ term: b })), ...e(Me) ? [{ create: !0 }] : []]), Ve = K(() => e(ae) && !e(ie) && !e(j) && e(ye).length > 0), f = K(() => e(Ve) && e(ye)[e(V)] ? U + "-" + e(V) : void 0);
  function C() {
    clearTimeout($), ++le, G == null || G.abort(), G = null, r(be, !1);
  }
  function T() {
    r(ae, !1), r(V, 0), C();
  }
  function L() {
    if (C(), !g() || e(ie) || e(j) || !N) return;
    const b = le, re = M(e(H)), Le = new AbortController();
    G = Le, r(be, !0), $ = setTimeout(async () => {
      try {
        const Ee = await g()(re, { signal: Le.signal });
        if (!N || b !== le || i() || e(ke) || Le.signal.aborted) return;
        r(Y, Array.isArray(Ee) ? Ee : []), r(V, 0);
      } catch (Ee) {
        N && b === le && !Le.signal.aborted && r(z, Ee.message || "Could not find tags. Try again.", !0);
      } finally {
        N && b === le && r(be, !1);
      }
    }, 200);
  }
  function Q(b) {
    r(H, b, !0), r(ae, !0), r(V, 0), r(z, ""), r(Y, []), L();
  }
  function Ue() {
    e(ie) || e(j) || (r(ae, !0), r(V, 0), L());
  }
  async function qe(b) {
    !N || e(ie) || e(j) || d().includes(b.id) || (t.onadd(b), r(H, ""), r(z, ""), T(), await yt(), N && !i() && !e(ke) && (I != null && I.contains(document.activeElement)) && (B == null || B.focus()));
  }
  async function Be() {
    if (!N || e(ie) || e(j) || !e(Me)) return;
    const b = M(e(H)), re = ++oe, Le = new AbortController();
    de = Le, r(j, !0), r(z, ""), T();
    try {
      const Ee = await x()(b, { signal: Le.signal });
      if (!N || re !== oe || i() || e(ke) || Le.signal.aborted) return;
      if (!Ee || Ee.type !== "tag" || typeof Ee.id != "string" || typeof Ee.name != "string") throw new Error("The server returned an invalid tag. Try again.");
      d().includes(Ee.id) || t.onadd(Ee), r(H, "");
    } catch (Ee) {
      N && re === oe && !Le.signal.aborted && (r(z, Ee.message || "Could not create this tag. Try again.", !0), r(ae, !!(I != null && I.contains(document.activeElement))));
    } finally {
      N && re === oe && (r(j, !1), de = null, await yt(), !i() && !e(ke) && (I != null && I.contains(document.activeElement)) && (B == null || B.focus()));
    }
  }
  async function _e(b) {
    var re;
    i() || (t.onremove(b), await yt(), !(!N || i()) && (e(ke) ? (re = I == null ? void 0 : I.querySelector(".tag-input-chip button:not(:disabled)")) == null || re.focus() : B == null || B.focus()));
  }
  function Ke(b) {
    const re = e(ye)[b];
    re != null && re.term ? qe(re.term) : re != null && re.create && Be();
  }
  function xe(b) {
    if (!(b.isComposing || b.keyCode === 229 || b.ctrlKey || b.metaKey || b.altKey || b.shiftKey || e(ie) || e(j))) {
      if (b.key === "Escape") {
        e(ae) && (b.preventDefault(), b.stopPropagation(), T());
        return;
      }
      if (b.key === "ArrowDown" || b.key === "ArrowUp") {
        if (!e(ye).length) return;
        b.preventDefault(), e(ae) ? r(V, (e(V) + (b.key === "ArrowDown" ? 1 : -1) + e(ye).length) % e(ye).length) : (r(ae, !0), r(V, b.key === "ArrowDown" ? 0 : e(ye).length - 1, !0));
      } else b.key === "Enter" && e(ae) && e(ye).length && (b.preventDefault(), Ke(Math.min(e(V), e(ye).length - 1)));
    }
  }
  function he(b) {
    I != null && I.contains(b.relatedTarget) || T();
  }
  ea(() => {
    e(ie) && (T(), ++oe, de == null || de.abort(), de = null, r(j, !1));
  }), qa(() => (N = !0, () => {
    N = !1, C(), ++oe, de == null || de.abort();
  }));
  var ge = Ii(), fe = m(ge), Oe = s(fe, 2);
  {
    var Se = (b) => {
      var re = mi();
      St(re, 21, () => e(F), (Le) => Le.id, (Le, Ee) => {
        var ct = hi(), ut = m(ct), Ce = O(ut, !0), Je = s(ut);
        _(() => {
          k(Ce, e(Ee).name), Je.disabled = i(), R(Je, "aria-label", "Remove tag " + e(Ee).name);
        }), D("click", Je, () => _e(e(Ee).id)), u(Le, ct);
      }), u(b, re);
    };
    y(Oe, (b) => {
      e(F).length && b(Se);
    });
  }
  var je = s(Oe, 2), A = m(je);
  Ge(A, (b) => B = b, () => B);
  var ue = s(A, 2);
  {
    var Ne = (b) => {
      var re = ki();
      St(re, 21, () => e(ye), Nt, (Le, Ee, ct) => {
        var ut = wi();
        let Ce;
        var Je = m(ut);
        let p;
        var E = m(Je);
        {
          var ee = (we) => {
            var Ye = yi(), ce = Xe(Ye), at = O(ce);
            _((Rt) => k(at, `Create tag “${Rt ?? ""}”`), [() => M(e(H))]), u(we, Ye);
          }, J = (we) => {
            var Ye = _i(), ce = O(Ye, !0);
            _(() => k(ce, e(Ee).term.name)), u(we, Ye);
          };
          y(E, (we) => {
            e(Ee).create ? we(ee) : we(J, -1);
          });
        }
        _(() => {
          R(ut, "aria-selected", ct === e(V)), R(ut, "id", U + "-" + ct), Ce = xt(ut, 1, "", null, Ce, { chosen: ct === e(V) }), p = xt(Je, 1, "", null, p, { "tag-input-create": e(Ee).create });
        }), D("pointerdown", Je, (we) => we.preventDefault()), D("click", Je, () => Ke(ct)), u(Le, ut);
      }), _(() => R(re, "id", U)), u(b, re);
    };
    y(ue, (b) => {
      e(Ve) && b(Ne);
    });
  }
  var Te = s(je, 2), He = O(Te, !0), it = s(Te, 2);
  {
    var Pt = (b) => {
      var re = xi();
      u(b, re);
    }, $e = (b) => {
      var re = Si();
      u(b, re);
    }, Et = (b) => {
      var re = Ti(), Le = O(re, !0);
      _((Ee) => k(Le, Ee), [() => e(Z) && d().includes(e(Z).id) ? "This tag is already selected." : "No matching tags."]), u(b, re);
    }, ft = K(() => e(ae) && !e(ye).length && M(e(H)));
    y(it, (b) => {
      e(j) ? b(Pt) : e(be) ? b($e, 1) : e(ft) && b(Et, 2);
    });
  }
  var _t = s(it, 2);
  {
    var Fe = (b) => {
      var re = Ci(), Le = O(re, !0);
      _(() => {
        R(re, "id", q), k(Le, e(z));
      }), u(b, re);
    };
    y(_t, (b) => {
      e(z) && b(Fe);
    });
  }
  Ge(ge, (b) => I = b, () => I), _(() => {
    R(fe, "for", P), R(A, "id", P), R(A, "aria-expanded", e(Ve)), R(A, "aria-controls", U), R(A, "aria-activedescendant", e(f)), R(A, "aria-describedby", w + (e(z) ? " " + q : "")), Ut(A, e(H)), A.disabled = e(ie), A.readOnly = e(j), R(A, "aria-busy", e(j) || e(be)), R(Te, "id", w), k(He, e(ke) ? "Remove a topic to add another. Up to 50 topics per post." : "Choose a tag or type a new name. Press Enter to add it.");
  }), D("focusout", ge, he), pa("focus", A, Ue), D("input", A, (b) => Q(b.currentTarget.value)), D("keydown", A, xe), u(l, ge), It();
}
Tt(["focusout", "click", "input", "keydown", "pointerdown"]);
var Ai = v('<label class="page-display-option"><input type="checkbox"/><span> </span></label>'), Ei = v('<p class="microcopy">No categories yet. Create them in the workspace.</p>'), Ri = v('<div class="page-display-option"><span> </span><button class="text-link danger-text" type="button">Remove</button></div>'), Di = v('<fieldset><legend>Unavailable topics</legend> <p class="microcopy">These topics no longer exist. Remove them before saving.</p> <!></fieldset>'), Ui = v('<p class="microcopy" role="status"> </p>'), Li = v('<section class="settings-section taxonomy-settings"><p class="eyebrow">Organize</p> <fieldset><legend>Categories</legend> <!></fieldset> <!> <!> <!></section>'), Oi = v('<img class="featured-image-preview"/>'), ji = v('<button class="text-link danger-text" type="button">Remove sharing image</button>'), Ni = v('<!> <section class="settings-section seo-settings"><details><summary>Search &amp; sharing</summary> <div class="metadata-fields"><p class="microcopy">Leave these empty to use the document title and summary.</p> <label>Search title</label><input maxlength="200"/> <label>Search description</label><textarea rows="3" maxlength="500"></textarea> <div class="search-result-preview" aria-label="Search result preview"><strong> </strong><p> </p></div> <label>Sharing title</label><input maxlength="200"/> <label>Sharing description</label><textarea rows="3" maxlength="500"></textarea> <p class="metadata-label">Sharing image</p> <!> <div class="featured-image-actions"><button class="button button-secondary button-small" type="button"> </button><!></div> <p class="microcopy">Posts use their featured image when no sharing image is selected.</p> <label class="page-display-option"><input type="checkbox"/><span>Hide from search engines</span></label> <p class="microcopy">Adds noindex and excludes this document from the sitemap. This does not make it private.</p></div></details></section>', 1);
function Bi(l, t) {
  const c = Jt();
  Ct(t, !0);
  let a = Ie(t, "taxonomyIds", 19, () => []), d = Ie(t, "terms", 19, () => []), i = Ie(t, "excerpt", 3, ""), g = Ie(t, "onTagSearch", 3, null), x = Ie(t, "onTagCreate", 3, null), P = Ie(t, "onterms", 3, () => {
  });
  const U = K(() => a().filter((T) => !d().some((L) => L.id === T)));
  function w(T, L) {
    t.onchange({ seo: { ...t.seo, [T]: L } });
  }
  function q(T, L) {
    const Q = L.currentTarget;
    if (t.locked || Q.checked && (a().includes(T) || a().length >= 50)) {
      Q.checked = a().includes(T);
      return;
    }
    t.onchange({ taxonomyIds: Q.checked ? [...a(), T] : a().filter((Ue) => Ue !== T) });
  }
  var I = Ni(), B = Xe(I);
  {
    var H = (T) => {
      var L = Li(), Q = s(m(L), 2), Ue = s(m(Q), 2);
      St(Ue, 17, () => d().filter((he) => he.type === "category"), Nt, (he, ge) => {
        var fe = Ai(), Oe = m(fe), Se = s(Oe), je = O(Se, !0);
        _((A, ue) => {
          $t(Oe, A), Oe.disabled = ue, k(je, e(ge).name);
        }, [() => a().includes(e(ge).id), () => !a().includes(e(ge).id) && a().length >= 50]), D("change", Oe, (A) => q(e(ge).id, A)), u(he, fe);
      }, (he) => {
        var ge = Ei();
        u(he, ge);
      });
      var qe = s(Q, 2);
      {
        let he = K(() => d().filter((ge) => ge.type === "tag"));
        Pi(qe, { get terms() {
          return e(he);
        }, get selectedIds() {
          return a();
        }, get disabled() {
          return t.locked;
        }, get onsearch() {
          return g();
        }, get oncreate() {
          return x();
        }, onadd: (ge) => {
          t.locked || a().includes(ge.id) || a().length >= 50 || (P()([ge]), t.onchange({ taxonomyIds: [...a(), ge.id] }));
        }, onremove: (ge) => {
          t.locked || t.onchange({ taxonomyIds: a().filter((fe) => fe !== ge) });
        } });
      }
      var Be = s(qe, 2);
      {
        var _e = (he) => {
          var ge = Di(), fe = s(m(ge), 4);
          St(fe, 17, () => e(U), Nt, (Oe, Se) => {
            var je = Ri(), A = m(je), ue = O(A), Ne = s(A);
            _((Te, He) => {
              k(ue, `Topic ${Te ?? ""}`), Ne.disabled = t.locked, R(Ne, "aria-label", He);
            }, [() => e(Se).slice(0, 8), () => "Remove unavailable topic " + e(Se).slice(0, 8)]), D("click", Ne, () => t.onchange({ taxonomyIds: a().filter((Te) => Te !== e(Se)) })), u(Oe, je);
          }), _(() => ge.disabled = t.locked), u(he, ge);
        };
        y(Be, (he) => {
          e(U).length && he(_e);
        });
      }
      var Ke = s(Be, 2);
      {
        var xe = (he) => {
          var ge = Ui(), fe = O(ge);
          _(() => k(fe, `${a().length ?? ""} terms selected. ${a().length > 50 ? "Choose up to 50 before saving." : "Remove one to choose another."}`)), u(he, ge);
        };
        y(Ke, (he) => {
          a().length >= 50 && he(xe);
        });
      }
      _(() => Q.disabled = t.locked), u(T, L);
    };
    y(B, (T) => {
      t.isPost && T(H);
    });
  }
  var ae = s(B, 2), V = m(ae), Y = s(m(V), 2), be = s(m(Y), 2), j = s(be), z = s(j, 2), N = s(z), le = s(N, 2), oe = m(le), $ = O(oe, !0), G = s(oe), de = O(G, !0), M = s(le, 2), ve = s(M), ke = s(ve, 2), ie = s(ke), W = s(ie, 4);
  {
    var F = (T) => {
      var L = Oi();
      _(() => {
        R(L, "src", t.seo.socialImage.src), R(L, "alt", t.seo.socialImage.alt || "");
      }), u(T, L);
    };
    y(W, (T) => {
      t.seo.socialImage && T(F);
    });
  }
  var Z = s(W, 2), Pe = m(Z), Me = O(Pe, !0), ye = s(Pe);
  {
    var Ve = (T) => {
      var L = ji();
      _(() => L.disabled = t.locked), D("click", L, () => w("socialImage", null)), u(T, L);
    };
    y(ye, (T) => {
      t.seo.socialImage && T(Ve);
    });
  }
  var f = s(Z, 4), C = m(f);
  _(() => {
    R(be, "for", c + "-seo-title"), R(j, "id", c + "-seo-title"), Ut(j, t.seo.title), j.disabled = t.locked, R(z, "for", c + "-description"), R(N, "id", c + "-description"), Ut(N, t.seo.description), N.disabled = t.locked, k($, t.seo.title || t.title || "Untitled"), k(de, t.seo.description || i() || "Your page summary will appear here."), R(M, "for", c + "-social-title"), R(ve, "id", c + "-social-title"), Ut(ve, t.seo.socialTitle), ve.disabled = t.locked, R(ke, "for", c + "-social-description"), R(ie, "id", c + "-social-description"), Ut(ie, t.seo.socialDescription), ie.disabled = t.locked, Pe.disabled = t.locked, k(Me, t.seo.socialImage ? "Change sharing image" : "Choose sharing image"), $t(C, t.seo.noIndex), C.disabled = t.locked;
  }), D("input", j, (T) => w("title", T.currentTarget.value)), D("input", N, (T) => w("description", T.currentTarget.value)), D("input", ve, (T) => w("socialTitle", T.currentTarget.value)), D("input", ie, (T) => w("socialDescription", T.currentTarget.value)), D("click", Pe, function(...T) {
    var L;
    (L = t.onimage) == null || L.apply(this, T);
  }), D("change", C, (T) => w("noIndex", T.currentTarget.checked)), u(l, I), It();
}
Tt(["change", "click", "input"]);
const Mr = /^[a-z][a-zA-Z0-9]{0,39}$/;
function vt(l) {
  if (!l || typeof l != "object" || Array.isArray(l)) return [];
  if (Object.hasOwn(l, "areas")) {
    if (Object.keys(l).length !== 1 || !l.areas || typeof l.areas != "object" || Array.isArray(l.areas) || Object.keys(l.areas).length > 8) return [];
    const t = {};
    for (const c of Object.keys(l.areas).sort()) {
      const a = zr(l.areas[c]);
      if (!Mr.test(c) || !a || a.area !== c) return [];
      t[c] = a;
    }
    return Object.keys(t).length ? { areas: t } : [];
  }
  return zr(l) || [];
}
function zr(l) {
  if (!l || typeof l != "object" || Array.isArray(l)) return null;
  const t = l.mode;
  if (t === "default" || !["none", "variation"].includes(t) || typeof l.theme != "string" || l.theme.length > 40 || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(l.theme) || typeof l.area != "string" || !Mr.test(l.area)) return null;
  const c = t === "variation" ? ["mode", "theme", "area", "variationId"] : ["mode", "theme", "area"];
  if (Object.keys(l).some((d) => !c.includes(d))) return null;
  const a = { mode: t, theme: l.theme, area: l.area };
  if (t === "variation") {
    if (typeof l.variationId != "string" || !/^[a-f0-9]{32}$/.test(l.variationId)) return null;
    a.variationId = l.variationId;
  }
  return a;
}
function Vr(l, t, c = !1) {
  const a = vt(l);
  if (Array.isArray(a)) return [];
  const d = [t.area, ...t.aliases || []];
  if (a.areas) {
    const i = d.find((g) => Object.hasOwn(a.areas, g));
    return i ? a.areas[i] : [];
  }
  return d.includes(a.area) || c ? a : [];
}
function zi(l, t, c, a = !1) {
  const d = vt(l), i = vt(c);
  if (!a && !d.areas) return i;
  const g = Array.isArray(d) ? {} : d.areas ? { ...d.areas } : { [d.area]: d };
  for (const x of [t.area, ...t.aliases || []]) delete g[x];
  if (!Array.isArray(i)) {
    if (Object.keys(g).length >= 8) throw new RangeError("Remove unavailable overrides before adding another sidebar exception.");
    g[t.area] = { ...i, area: t.area };
  }
  return vt({ areas: g });
}
function qi(l, t) {
  const c = vt(l);
  if (!c.areas) return [];
  const a = t.flatMap((d) => [d.area, ...d.aliases || []]);
  return Object.keys(c.areas).filter((d) => !a.includes(d));
}
function Kr(l, t = {}) {
  const c = vt(l);
  return Array.isArray(c) ? "default" : c.areas ? Kr(Vr(c, t), t) : !t.supported || c.theme !== t.theme || ![t.area, ...t.aliases || []].includes(c.area) ? "unavailable" : c.mode === "none" ? t.allowNone ? "none" : "unavailable" : t.allowVariations && (t.variations || []).some((a) => a.id === c.variationId) ? c.variationId : "unavailable";
}
var Fi = v('<h3 class="svelte-v8xtk7"> </h3>'), Mi = v('<span class="sidebar-override-badge svelte-v8xtk7"> </span>'), Vi = v('<option disabled="">Saved choice unavailable</option>'), Ki = v("<option>No sidebar</option>"), Ji = v("<option> </option>"), Yi = v(`<p class="sidebar-choice-warning svelte-v8xtk7" role="status">The saved sidebar choice is unavailable in this theme. The website follows the site default.
                        Choose another option or reset this page.</p>`), Gi = v('<button class="text-link sidebar-choice-reset svelte-v8xtk7" type="button"> </button>'), Hi = v('<p class="microcopy"> </p>'), Wi = v('<details class="sidebar-override svelte-v8xtk7"><summary class="svelte-v8xtk7"> <!></summary> <div class="sidebar-override-fields svelte-v8xtk7"><label> </label> <select class="svelte-v8xtk7"><option>Follow site default</option><!><!><!></select> <!> <p class="microcopy">An exception changes this page when published. Shared sidebars are still edited in Appearance.</p> <!> <!></div></details>'), Zi = v('<p class="microcopy">This theme uses its own layout and does not offer page sidebar overrides.</p>'), Xi = v('<div class="sidebar-region svelte-v8xtk7"><!> <div class="sidebar-inheritance svelte-v8xtk7"><span class="sidebar-inheritance-label svelte-v8xtk7"> </span> <strong class="svelte-v8xtk7"> </strong> <p class="microcopy svelte-v8xtk7"><!></p></div> <!></div>');
function Qi(l, t) {
  const c = Jt();
  Ct(t, !0);
  let a = Ie(t, "value", 19, () => []), d = Ie(t, "locked", 3, !1), i = Ie(t, "loading", 3, !1), g = Ie(t, "multiple", 3, !1);
  const x = c + "-sidebar", P = K(() => Kr(a(), t.options)), U = K(() => t.options.inheritedLabel || "Theme layout"), w = K(() => t.options.contextLabel || "Pages");
  let q = K(() => e(P) !== "default"), I = h(void 0);
  function B(W) {
    if (d() || i()) return;
    const F = W.currentTarget.value;
    if (F === "default") {
      H();
      return;
    }
    if (!t.options.supported) return;
    let Z;
    if (F === "none" && t.options.allowNone) Z = { mode: "none", theme: t.options.theme, area: t.options.area };
    else {
      const Pe = (t.options.variations || []).find((Me) => Me.id === F);
      t.options.allowVariations && Pe && (Z = vt(Pe.choice));
    }
    (!Z || t.onchange(Z) === !1) && (W.currentTarget.value = e(P));
  }
  async function H() {
    var W;
    d() || i() || (t.onchange([]), r(q, !1), await yt(), (W = e(I)) == null || W.focus());
  }
  var ae = Xi(), V = m(ae);
  {
    var Y = (W) => {
      var F = Fi(), Z = O(F, !0);
      _(() => k(Z, t.options.label || "Sidebar")), u(W, F);
    };
    y(V, (W) => {
      g() && W(Y);
    });
  }
  var be = s(V, 2), j = m(be), z = O(j, !0), N = s(j, 2), le = O(N, !0), oe = s(N, 2), $ = m(oe);
  {
    var G = (W) => {
      var F = Qt();
      _((Z) => k(F, `Follows the ${Z ?? ""} default in Appearance. Published sidebar
                changes apply automatically.`), [() => e(w).toLowerCase()]), u(W, F);
    }, de = (W) => {
      var F = Qt(`The saved page override is unavailable,
                so this page follows the site default.`);
      u(W, F);
    }, M = (W) => {
      var F = Qt();
      _((Z) => k(F, `The default for ${Z ?? ""} is managed in Appearance.
                This page uses an override below.`), [() => e(w).toLowerCase()]), u(W, F);
    };
    y($, (W) => {
      e(P) === "default" ? W(G) : e(P) === "unavailable" ? W(de, 1) : W(M, -1);
    });
  }
  var ve = s(be, 2);
  {
    var ke = (W) => {
      var F = Wi(), Z = m(F), Pe = m(Z), Me = s(Pe);
      {
        var ye = (A) => {
          var ue = Mi(), Ne = O(ue, !0);
          _(() => k(Ne, e(P) === "unavailable" ? "Unavailable" : "Custom")), u(A, ue);
        };
        y(Me, (A) => {
          e(P) !== "default" && A(ye);
        });
      }
      Ge(Z, (A) => r(I, A), () => e(I));
      var Ve = s(Z, 2), f = m(Ve), C = O(f, !0), T = s(f, 2), L = m(T);
      L.value = L.__value = "default";
      var Q = s(L);
      {
        var Ue = (A) => {
          var ue = Vi();
          ue.value = ue.__value = "unavailable", u(A, ue);
        };
        y(Q, (A) => {
          e(P) === "unavailable" && A(Ue);
        });
      }
      var qe = s(Q);
      {
        var Be = (A) => {
          var ue = Ki();
          ue.value = ue.__value = "none", u(A, ue);
        };
        y(qe, (A) => {
          t.options.supported && t.options.allowNone && A(Be);
        });
      }
      var _e = s(qe);
      {
        var Ke = (A) => {
          var ue = Kt(), Ne = Xe(ue);
          St(Ne, 17, () => t.options.variations || [], Nt, (Te, He) => {
            var it = Ji(), Pt = O(it, !0), $e = {};
            _(() => {
              k(Pt, e(He).name), $e !== ($e = e(He).id) && (it.value = (it.__value = $e) ?? "");
            }), u(Te, it);
          }), u(A, ue);
        };
        y(_e, (A) => {
          t.options.supported && t.options.allowVariations && A(Ke);
        });
      }
      var xe;
      ba(T);
      var he = s(T, 2);
      {
        var ge = (A) => {
          var ue = Yi();
          u(A, ue);
        };
        y(he, (A) => {
          e(P) === "unavailable" && A(ge);
        });
      }
      var fe = s(he, 4);
      {
        var Oe = (A) => {
          var ue = Gi(), Ne = O(ue, !0);
          _(() => {
            ue.disabled = d() || i(), k(Ne, g() ? "Reset this sidebar" : "Reset to site default");
          }), D("click", ue, H), u(A, ue);
        };
        y(fe, (A) => {
          e(P) !== "default" && A(Oe);
        });
      }
      var Se = s(fe, 2);
      {
        var je = (A) => {
          var ue = Hi(), Ne = O(ue);
          _(() => k(Ne, `No reusable sidebars have been published for this ${g() ? "region" : "theme"} yet.`)), u(A, ue);
        };
        y(Se, (A) => {
          t.options.supported && t.options.allowVariations && !(t.options.variations || []).length && A(je);
        });
      }
      _(() => {
        k(Pe, g() ? "Override this sidebar" : "Override for this page"), R(f, "for", x), k(C, g() ? t.options.label : "This page's sidebar"), R(T, "id", x), T.disabled = d() || i(), xe !== (xe = e(P)) && (T.value = (T.__value = xe) ?? "", za(T, xe));
      }), D("change", T, B), Fr("open", "toggle", F, (A) => r(q, A), () => e(q)), u(W, F);
    }, ie = (W) => {
      var F = Zi();
      u(W, F);
    };
    y(ve, (W) => {
      t.options.supported || e(P) !== "default" ? W(ke) : W(ie, -1);
    });
  }
  _(() => {
    R(ae, "data-sidebar-region", t.options.area || "default"), k(z, e(P) === "default" ? g() ? "Site default" : "Sidebar" : "Site default sidebar"), k(le, e(U));
  }), u(l, ae), It();
}
Tt(["change", "click"]);
var $i = v(`<div class="sidebar-choice-warning svelte-1pfn81n" role="status"><p class="svelte-1pfn81n">This page also has saved overrides for regions no longer offered by this theme. They are kept until you
                remove them.</p><button class="text-link svelte-1pfn81n" type="button">Remove unavailable overrides</button></div>`), eo = v('<button class="text-link sidebar-choice-reset-all svelte-1pfn81n" type="button">Reset all sidebars to site defaults</button>'), to = v('<a class="text-link svelte-1pfn81n" target="_blank" rel="noopener noreferrer">Manage site sidebars <span aria-hidden="true">&#8599;</span></a>'), ao = v('<button class="text-link svelte-1pfn81n" type="button"> </button>'), ro = v('<p class="sidebar-choice-warning svelte-1pfn81n" role="alert"> </p>'), no = v('<section class="settings-section sidebar-selection svelte-1pfn81n"><p class="eyebrow">Site layout</p> <!> <!> <div class="sidebar-choice-actions svelte-1pfn81n"><!> <!> <!></div> <!></section>');
function so(l, t) {
  Ct(t, !0);
  let c = Ie(t, "value", 19, () => []), a = Ie(t, "locked", 3, !1), d = h(void 0), i = h(ta(() => t.options));
  const g = K(() => {
    var f;
    return (f = e(i).regions) != null && f.length ? e(i).regions : [e(i)];
  }), x = K(() => e(g).length > 1), P = K(() => qi(c(), e(g))), U = K(() => vt(c())), w = K(() => !Array.isArray(e(U))), q = K(() => e(w) && !e(U).areas && !e(g).some((f) => [f.area, ...f.aliases || []].includes(e(U).area)));
  let I = h(!1), B = h(""), H = !1, ae = 0, V = null, Y;
  function be(f, C) {
    if (a() || e(I)) return !1;
    try {
      const T = e(q) && f === e(g)[0] ? [] : c(), L = zi(T, f, C, e(x));
      return r(B, ""), t.onchange(L), !0;
    } catch (T) {
      return r(B, T.message || "This sidebar exception could not be changed.", !0), !1;
    }
  }
  async function j() {
    var f, C;
    await yt(), (C = (f = e(d)) == null ? void 0 : f.querySelector("summary, .sidebar-choice-actions a, .sidebar-choice-actions button")) == null || C.focus();
  }
  function z() {
    a() || e(I) || (r(B, ""), t.onchange([]), j());
  }
  function N() {
    if (a() || e(I) || !e(U).areas) return;
    const f = Object.fromEntries(Object.entries(e(U).areas).filter(([C]) => !e(P).includes(C)));
    r(B, ""), t.onchange(vt({ areas: f })), j();
  }
  function le(f) {
    return f && typeof f == "object" && !Array.isArray(f) && typeof f.supported == "boolean" && typeof f.theme == "string" && (f.area === null || typeof f.area == "string") && (f.label === void 0 || typeof f.label == "string") && (f.aliases === void 0 || Array.isArray(f.aliases) && f.aliases.every((C) => typeof C == "string")) && (f.contextLabel === void 0 || typeof f.contextLabel == "string") && (f.inheritedLabel === void 0 || typeof f.inheritedLabel == "string") && (f.inheritedMode === void 0 || ["theme", "none", "area", "variation"].includes(f.inheritedMode)) && typeof f.allowNone == "boolean" && typeof f.allowVariations == "boolean" && Array.isArray(f.variations) && f.variations.every((C) => C && typeof C == "object" && !Array.isArray(C) && typeof C.id == "string" && /^[a-f0-9]{32}$/.test(C.id) && typeof C.name == "string" && vt(C.choice).variationId === C.id && C.choice.theme === f.theme && [f.area, ...f.aliases || []].includes(C.choice.area));
  }
  function oe(f) {
    return le(f) && (f.manageUrl === null || f.manageUrl === void 0 || typeof f.manageUrl == "string") && typeof f.refreshUrl == "string" && (f.regions === void 0 || Array.isArray(f.regions) && f.regions.length <= 8 && f.regions.every((C) => le(C) && C.theme === f.theme && typeof C.area == "string" && /^[a-z][a-zA-Z0-9]{0,39}$/.test(C.area)) && new Set(f.regions.map((C) => C.area)).size === f.regions.length);
  }
  async function $() {
    if (!H || a() || e(I) || !e(i).refreshUrl) return;
    const f = ++ae;
    V = new AbortController();
    const C = V;
    r(I, !0), r(B, ""), Y = setTimeout(() => C.abort(), 1e4);
    try {
      if (new URL(e(i).refreshUrl, window.location.href).origin !== window.location.origin) throw new Error("Sidebar choices must be refreshed from this site.");
      const L = await fetch(e(i).refreshUrl, { credentials: "same-origin", headers: { Accept: "application/json" }, signal: C.signal }), Q = await L.json().catch(() => null);
      if (!H || f !== ae) return;
      if (!L.ok || L.redirected) throw new Error("Sidebar choices could not be refreshed. Check your session and try again.");
      if (!oe(Q)) throw new Error("Sidebar choices could not be read. Try refreshing them again.");
      r(i, Q);
    } catch (T) {
      H && f === ae && r(B, T.name === "AbortError" ? "Refreshing sidebar choices took too long. Try again." : T.message || "Sidebar choices could not be refreshed. Try again.", !0);
    } finally {
      clearTimeout(Y), H && f === ae && (r(I, !1), V = null);
    }
  }
  qa(() => {
    H = !0;
    const f = () => {
      $();
    };
    return window.addEventListener("focus", f), () => {
      H = !1, ++ae, clearTimeout(Y), V == null || V.abort(), window.removeEventListener("focus", f);
    };
  });
  var G = no(), de = s(m(G), 2);
  St(de, 19, () => e(g), (f) => f.area || "default", (f, C, T) => {
    {
      let L = K(() => Vr(c(), e(C), e(T) === 0 && e(q)));
      Qi(f, { get value() {
        return e(L);
      }, get options() {
        return e(C);
      }, get locked() {
        return a();
      }, get loading() {
        return e(I);
      }, get multiple() {
        return e(x);
      }, onchange: (Q) => be(e(C), Q) });
    }
  });
  var M = s(de, 2);
  {
    var ve = (f) => {
      var C = $i(), T = s(m(C));
      _(() => T.disabled = a() || e(I)), D("click", T, N), u(f, C);
    };
    y(M, (f) => {
      e(P).length && f(ve);
    });
  }
  var ke = s(M, 2), ie = m(ke);
  {
    var W = (f) => {
      var C = eo();
      _(() => C.disabled = a() || e(I)), D("click", C, z), u(f, C);
    };
    y(ie, (f) => {
      (e(x) || e(P).length) && e(w) && f(W);
    });
  }
  var F = s(ie, 2);
  {
    var Z = (f) => {
      var C = to();
      _(() => {
        R(C, "href", e(i).manageUrl), R(C, "aria-disabled", a() || e(I));
      }), D("click", C, (T) => {
        (a() || e(I)) && T.preventDefault();
      }), u(f, C);
    };
    y(F, (f) => {
      e(i).supported && e(i).manageUrl && f(Z);
    });
  }
  var Pe = s(F, 2);
  {
    var Me = (f) => {
      var C = ao(), T = O(C, !0);
      _(() => {
        C.disabled = a() || e(I), k(T, e(I) ? "Refreshing…" : "Refresh choices");
      }), D("click", C, $), u(f, C);
    };
    y(Pe, (f) => {
      e(i).refreshUrl && f(Me);
    });
  }
  var ye = s(ke, 2);
  {
    var Ve = (f) => {
      var C = ro(), T = O(C, !0);
      _(() => k(T, e(B))), u(f, C);
    };
    y(ye, (f) => {
      e(B) && f(Ve);
    });
  }
  Ge(G, (f) => r(d, f), () => e(d)), _(() => {
    R(G, "aria-label", e(x) ? "Page sidebars" : "Page sidebar"), R(G, "aria-busy", e(I));
  }), u(l, G), It();
}
Tt(["click"]);
function io(l) {
  if (!l.tagsUrl) return null;
  function t(a) {
    return a && /^[a-f0-9]{32}$/.test(a.id) && a.type === "tag" && typeof a.name == "string" && typeof a.slug == "string";
  }
  async function c(a, d) {
    const i = await fetch(a, { credentials: "same-origin", ...d, headers: { Accept: "application/json", ...d == null ? void 0 : d.headers } }).catch((x) => {
      throw x.name === "AbortError" ? x : new Error("Could not reach the tag library. Check your connection and try again.");
    }), g = await i.json().catch(() => ({}));
    if (!i.ok || i.redirected)
      throw i.redirected || [401, 403].includes(i.status) ? new Error("Your session may have expired. Sign in again before creating tags.") : new Error(g.message || g.detail || "Could not update tags. Try again.");
    return g;
  }
  return { async search(a, { signal: d } = {}) {
    const i = new URL(l.tagsUrl, window.location.origin);
    i.searchParams.set("search", a), i.searchParams.set("limit", "10");
    const g = await c(i, { signal: d });
    if (!Array.isArray(g.items) || !g.items.every(t)) throw new Error("The tag library returned an invalid response. Try again.");
    return g.items;
  }, async create(a, { signal: d } = {}) {
    const i = await c(l.tagsUrl, { method: "POST", signal: d, headers: { "Content-Type": "application/json", "X-CSRF-Token": l.csrf }, body: JSON.stringify({ name: a }) });
    if (!t(i)) throw new Error("The tag library returned an invalid response. Try again.");
    return i;
  } };
}
function da(l) {
  const t = { title: "", description: "", socialTitle: "", socialDescription: "", socialImage: null, noIndex: !1 };
  if (!l || typeof l != "object" || Array.isArray(l)) return t;
  for (const a of ["title", "description", "socialTitle", "socialDescription"]) typeof l[a] == "string" && (t[a] = l[a]);
  t.noIndex = l.noIndex === !0;
  const c = l.socialImage;
  return t.socialImage = c && typeof c == "object" && !Array.isArray(c) && Fa(c.src) && typeof c.alt == "string" ? { ...c } : null, t;
}
function va(l) {
  return Array.isArray(l) ? [...new Set(l.filter((t) => typeof t == "string" && /^[a-f0-9]{32}$/.test(t)))] : [];
}
const fa = { name: "blog.posts", maxInstances: 10, pagesOnly: !0, defaultsForDocument({ document: l }) {
  let t = !1;
  return l.descendants((c) => {
    c.type.name === "dynamicBlock" && c.attrs.name === "blog.posts" && (t = !0);
  }), { showPagination: !t };
}, validateInstances: (l) => l.filter((t) => t.showPagination !== !1).length <= 1, help: "One feed can show pagination. Turn it off on the others to show a fixed selection.", label: "Blog posts", glyph: "▦", description: "A live list or grid of published posts", keywords: "blog posts feed query grid cards articles list", defaults: { layout: "grid", cardLayout: "theme", columns: 3, pageSize: 9, showPagination: !0, showImage: !0, showExcerpt: !0, showDate: !0 }, fields: [{ key: "layout", label: "Layout", type: "select", options: [{ value: "grid", label: "Grid" }, { value: "list", label: "List" }] }, { key: "cardLayout", label: "Card layout", type: "select", options: [{ value: "theme", label: "Theme default" }, { value: "equal", label: "Equal cards" }] }, { key: "columns", label: "Columns", type: "select", options: [{ value: 2, label: "Two" }, { value: 3, label: "Three" }] }, { key: "pageSize", label: "Posts to show", type: "number", min: 1, max: 24 }, { key: "showPagination", label: "Show pagination", type: "checkbox" }, { key: "showImage", label: "Show featured images", type: "checkbox" }, { key: "showExcerpt", label: "Show excerpts", type: "checkbox" }, { key: "showDate", label: "Show publication dates", type: "checkbox" }], renderPreview({ node: l, document: t }) {
  const c = { ...fa.defaults, ...l.attrs.settings }, a = t.createElement("div");
  a.className = "blog-feed-editor-preview", a.dataset.layout = c.layout, a.style.setProperty("--feed-columns", String(c.columns)), a.setAttribute("aria-label", "Example post cards");
  const d = c.layout === "list" ? Math.min(3, c.pageSize) : Math.min(c.columns, c.pageSize);
  for (let g = 0; g < d; g++) {
    const x = t.createElement("div");
    if (x.className = "blog-feed-example-card", c.showImage) {
      const w = t.createElement("span");
      w.className = "blog-feed-example-image", w.textContent = "▧", w.setAttribute("aria-hidden", "true"), x.append(w);
    }
    const P = t.createElement("div");
    if (c.showDate) {
      const w = t.createElement("span");
      w.className = "blog-feed-example-date", w.textContent = "Publication date", P.append(w);
    }
    const U = t.createElement("strong");
    if (U.textContent = "Post title", P.append(U), c.showExcerpt) {
      const w = t.createElement("span");
      w.className = "blog-feed-example-excerpt", w.textContent = "A short introduction to the story.", P.append(w);
    }
    x.append(P), a.append(x);
  }
  const i = t.createElement("p");
  return i.className = "blog-feed-example-note", i.textContent = "Example layout · Preview shows your live published posts.", c.cardLayout === "equal" && (i.textContent += " Equal cards; theme styling is shown in Preview."), c.showPagination || (i.textContent += ` Limited to the latest ${c.pageSize} ${c.pageSize === 1 ? "post" : "posts"}; pagination is off.`), a.append(i), a;
} };
function oo(l = []) {
  return { ...fa, defaults: { ...fa.defaults, categoryId: null, tagId: null }, fields: [...fa.fields, ...["category", "tag"].map((t) => ({ key: t + "Id", label: t === "category" ? "Category filter" : "Tag filter", type: "select", options: [{ value: null, label: "All " + (t === "category" ? "categories" : "tags") }, ...l.filter((c) => c.type === t).map((c) => ({ value: c.id, label: c.name }))] }))] };
}
function lo(l = {}) {
  const t = oo(l.taxonomyTerms || []);
  return (Array.isArray(l.customBlocks) ? l.customBlocks : [t]).filter((a) => l.contentType !== "post" || !a.pagesOnly).map((a) => {
    if (a.name === "blog.posts") {
      const d = new Map(t.fields.map((i) => [i.key, i]));
      for (const i of a.fields || []) d.set(i.key, i);
      return { ...a, defaults: { ...t.defaults, ...a.defaults }, fields: [...d.values()], defaultsForDocument: t.defaultsForDocument, validateInstances: t.validateInstances, renderPreview: t.renderPreview };
    }
    return { ...a, renderPreview: ({ document: d }) => {
      const i = d.createElement("div"), g = d.createElement("p");
      g.textContent = a.description || "Live content supplied by an installed plugin.";
      const x = d.createElement("p");
      return x.className = "dynamic-block-help", x.textContent = "Open Preview to see this block on your page.", i.append(g, x), i;
    } };
  });
}
class co {
  constructor({ read: t, send: c, version: a, unsaved: d = !1, onSaving: i = () => {
  }, onSaved: g = () => {
  }, onError: x = () => {
  } }) {
    Object.assign(this, { read: t, send: c, version: a, onSaving: i, onSaved: g, onError: x }), this.saved = d ? null : JSON.stringify(t()), this.running = null, this.blocked = !1;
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
      const t = structuredClone(this.read()), c = JSON.stringify(t);
      this.onSaving();
      try {
        const a = await this.send({ ...t, version: this.version });
        this.version = a.version, this.saved = c, this.onSaved(a, t);
      } catch (a) {
        throw (a.status === 409 || a.status === 404) && (this.blocked = !0), this.onError(a), a;
      }
    }
  }
}
const qr = (l) => l + ":copy:";
function uo() {
  let l = null;
  const t = (a) => !!(a != null && a.key) && localStorage.getItem(a.key) === a.raw;
  function c(a) {
    t(a) && localStorage.removeItem(a.key), a === l && (l = null);
  }
  return { list(a, d) {
    const i = Array.from({ length: localStorage.length }, (x, P) => localStorage.key(P)), g = [];
    for (const x of i) {
      if (!x || ![a, d].some((U) => x === U || x.startsWith(qr(U)))) continue;
      const P = localStorage.getItem(x);
      if (P)
        try {
          const U = JSON.parse(P);
          U && typeof U == "object" && g.push({ ...U, key: x, raw: P });
        } catch {
        }
    }
    return g.sort((x, P) => (Date.parse(P.time) || 0) - (Date.parse(x.time) || 0));
  }, save(a, d) {
    const i = JSON.stringify(d);
    if ((l == null ? void 0 : l.scope) === a && l.serialized === i && t(l)) return;
    const g = Array.from(crypto.getRandomValues(new Uint32Array(4)), (w) => w.toString(16).padStart(8, "0")).join(""), x = { scope: a, serialized: i, key: qr(a) + g, raw: JSON.stringify({ ...d, time: (/* @__PURE__ */ new Date()).toISOString() }) }, { key: P } = x;
    localStorage.setItem(P, x.raw);
    const U = l;
    l = x, c(U);
  }, clear() {
    c(l);
  }, discard: c, has: t, release() {
    const a = l;
    return l = null, a ? { ...JSON.parse(a.raw), key: a.key, raw: a.raw } : null;
  } };
}
function vo(l, { pageId: t, savedVersion: c, isPost: a, page: d }) {
  var x;
  const { draft: i } = l;
  if (typeof l.id != "string" || !/^[a-f0-9]{32}$/.test(l.id) || c > 0 && l.id !== t || ((x = i == null ? void 0 : i.document) == null ? void 0 : x.version) !== 1 || typeof i.title != "string" || typeof i.slug != "string" || i.showTitle !== void 0 && typeof i.showTitle != "boolean" || i.showDate !== void 0 && typeof i.showDate != "boolean" || a && i.excerpt !== void 0 && typeof i.excerpt != "string" || a && i.featuredImage != null && (typeof i.featuredImage != "object" || Array.isArray(i.featuredImage) || !Fa(i.featuredImage.src) || typeof i.featuredImage.alt != "string"))
    return null;
  const g = { title: i.title, slug: i.slug, document: i.document, showTitle: i.showTitle ?? !0, showDate: i.showDate ?? !0, seo: da(i.seo ?? d.seo), ...a ? { excerpt: i.excerpt ?? "", featuredImage: i.featuredImage ?? null, taxonomyIds: va(i.taxonomyIds ?? d.taxonomyIds), reading: i.reading ?? d.reading ?? { seriesId: null, showToc: !1 } } : { sidebar: vt(i.sidebar ?? d.sidebar) } };
  return { ...l, draft: g };
}
const fo = "Could not reach the server. Your writing is still in this tab. Check your connection and retry.", go = "Your session may have expired. Keep this tab open and sign in again in another tab.";
function po({ csrf: l, contentLabel: t, pageId: c, fetch: a = (...d) => fetch(...d) }) {
  async function d(x, P, U, w = "Could not save. Check your connection and try again.") {
    const q = await a(x, { method: P, credentials: "same-origin", headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-Token": l }, body: U === void 0 ? void 0 : JSON.stringify(U) }).catch(() => {
      throw new Error(fo);
    }), I = await q.json().catch(() => null);
    if (!q.ok || q.redirected) {
      const B = q.redirected || q.status === 401 || q.status === 403 ? go : (I == null ? void 0 : I.message) || (I == null ? void 0 : I.detail) || w;
      throw Object.assign(new Error(B), { status: q.status, draftChanged: (I == null ? void 0 : I.draftChanged) === !0, scheduleConflict: (I == null ? void 0 : I.code) === "schedule_conflict", schedule: (I == null ? void 0 : I.schedule) ?? null });
    }
    return I;
  }
  async function i(x, P, U) {
    const w = await d(x, P, U);
    if (!w || typeof w != "object" || Array.isArray(w))
      throw new Error("The server returned unreadable settings. Please retry.");
    return w;
  }
  async function g(x, P, U) {
    const w = await d(x, P, U);
    if (!bo(w, c()))
      throw new Error("The server returned an unreadable " + t + " response. Your writing is still in this tab. Please retry.");
    return w;
  }
  return { json: d, metadata: i, draft: g };
}
function bo(l, t) {
  return !!l && !Array.isArray(l) && l.id === t && Number.isSafeInteger(l.version) && l.version >= 1 && typeof l.title == "string" && typeof l.slug == "string" && ["draft", "published"].includes(l.status) && typeof l.hasUnpublishedChanges == "boolean" && (l.publishedSlug === null || typeof l.publishedSlug == "string");
}
const Jr = "cms89.editor.settings";
function ho() {
  try {
    return globalThis.localStorage.getItem(Jr) !== "hidden";
  } catch {
    return !0;
  }
}
function Ba(l) {
  try {
    globalThis.localStorage.setItem(Jr, l ? "shown" : "hidden");
  } catch {
  }
}
var mo = v('<button type="button" class="button button-secondary button-small">Exit focus</button>'), yo = v('<a class="back-link"><span aria-hidden="true">←</span> </a>'), _o = v('<button type="button" class="text-link editor-menu-link"> </button>'), wo = v('<a class="text-link editor-menu-link">Add to site menu</a>'), ko = v('<button type="button" class="button button-secondary button-small"> </button>'), xo = v("<a>History</a>"), So = v('<a target="_blank" rel="noopener noreferrer"> </a>'), To = v('<button type="button">Focus</button>'), Co = v('<details class="editor-actions-menu publish-options"><summary class="button button-small" aria-label="More publishing options"><span aria-hidden="true">▾</span></summary> <div class="editor-actions-menu-items"><button type="button"> </button> <button type="button">Share a preview link</button></div></details>'), Io = v('<div><button type="button" class="button button-small"> </button> <!></div>'), Po = v('<a class="button button-small" target="_blank" rel="noopener noreferrer"> </a>'), Ao = v('<section class="editor-home-setup svelte-19qm393" aria-label="Homepage setup"><p class="svelte-19qm393">No homepage is chosen yet. Choose this page as your homepage in Homepage & menu.</p> <a class="button button-secondary button-small">Use as homepage</a></section>'), Eo = v('<button type="button" class="button button-secondary button-small">Retry save</button>'), Ro = v("<a>Reload latest version</a>"), Do = v('<div><!><button type="button" class="button button-secondary button-small">Download local copy</button><!></div>'), Uo = v('<div class="editor-error" role="alert"><strong> </strong><p> </p> <!></div>'), Lo = v('<p class="editor-error">Browser recovery is unavailable. Keep this tab open until the draft is saved.</p>'), Oo = v('<p class="settings-note" role="status">Editorial review is unavailable for this draft.</p>'), jo = v('<div class="document-kicker"><span class="status-dot"></span> </div> <label class="sr-only"> </label> <textarea class="document-title" rows="1" maxlength="200"></textarea>', 1), No = v('<div class="writing-footer"><span> <span>·</span> </span><button class="text-link" type="button"> </button></div>'), Bo = v('<button type="button">☷</button>'), zo = v('<p class="settings-note">There are unpublished changes.</p>'), qo = v('<img class="featured-image-preview"/> <label>Alternative text</label> <input class="featured-image-alt" maxlength="500" placeholder="Describe the image, or leave empty for decoration"/>', 1), Fo = v('<button class="text-link danger-text" type="button">Remove featured image</button>'), Mo = v(`<section class="settings-section featured-image-settings"><p class="eyebrow">Featured image</p> <!> <div class="featured-image-actions"><button class="button button-secondary button-small" type="button"> </button><!></div> <p class="microcopy">Used as the post header and its thumbnail in blog cards. Choose an existing library image
                            or upload one to reuse.</p></section> <section class="settings-section"><label>Excerpt</label> <textarea class="post-excerpt" rows="4" maxlength="500" placeholder="A short introduction to your post"></textarea> <p class="microcopy">Shown in the blog listing. Leave it empty to use a short summary of your content.</p></section>`, 1), Vo = v('<button type="button"> </button>'), Ko = v('<nav aria-label="Document outline"></nav>'), Jo = v('<p class="microcopy">Headings will appear here as your page takes shape.</p>'), Yo = v('<button class="text-link danger-text unpublish-button" type="button"> </button>'), Go = v('<aside class="writing-settings" tabindex="-1"><section class="settings-section"><div class="writing-settings-heading"><h2> </h2> <button type="button" class="button button-secondary button-small">Close settings</button></div> <span><span class="status-dot"></span> </span> <!> <label> </label><div class="document-slug"><span> </span><input maxlength="160"/></div> <p class="microcopy"> </p> <p class="microcopy">Saving keeps changes in your draft. Publishing updates the website.</p></section> <!> <!> <!> <!> <section class="settings-section"><p class="eyebrow">Display</p> <label class="page-display-option"><input type="checkbox"/><span> </span></label> <label class="page-display-option"><input type="checkbox"/><span>Show publication date</span></label> <p class="microcopy"> </p></section> <!> <section class="settings-section"><p class="eyebrow"> </p> <!></section> <section class="settings-section writing-shortcuts"><p class="eyebrow">A little help</p><p><kbd>/</kbd> Insert a block</p><p><kbd>:</kbd> Add an emoji</p><p><kbd>Ctrl / ⌘ B</kbd> Make it bold</p><p><kbd>Ctrl / ⌘ Z</kbd> Undo a change</p><p><kbd>Ctrl / ⌘ S</kbd> Save draft</p></section> <!></aside>'), Ho = v('<p role="status">Preparing your preview…</p>'), Wo = v('<div><p role="alert"> </p><button class="button button-secondary button-small" type="button">Retry preview</button></div>'), Zo = v('<iframe sandbox="allow-same-origin"></iframe>'), Xo = v('<div class="preview-frame-wrap"><!></div>'), Qo = v('<div><div class="editor-topbar"><div class="editor-context"><!> <span role="status"><span class="status-dot"></span> </span> <!> <!></div> <div class="editor-top-actions"><button type="button" class="button button-secondary button-small">Save draft</button> <button type="button" class="button button-secondary button-small">Preview</button> <!> <details class="editor-actions-menu"><summary class="button button-secondary button-small" aria-label="More editor actions">More <span aria-hidden="true">⋯</span></summary> <div class="editor-actions-menu-items"><button type="button">Document settings</button> <!> <!> <!></div></details> <!></div></div> <!> <!> <!> <!> <!> <div><!> <!></div> <!> <!> <!> <!> <dialog class="rich-preview-dialog"><div class="rich-preview-toolbar"><div><strong> </strong><small>Draft content · only visible to you</small></div><div class="preview-size-controls"><button type="button">Desktop</button><button type="button">Mobile</button></div><button type="button" class="icon-button" aria-label="Close preview">×</button></div> <!></dialog> <!></div>');
function ol(l, t) {
  const c = Jt();
  Ct(t, !0);
  const a = ta(() => t.config), d = a.contentType === "post", i = d ? "post" : "page", g = d ? "Post" : "Page", x = fs(a), P = a.galleryItemUrl ? (n, o) => x.gallery(n, o) : null, U = io(a);
  let w = h(a.taxonomyTerms || []), q = h(0);
  const I = lo(a);
  let B;
  const H = c + "-title", ae = c + "-slug", V = c + "-excerpt";
  let Y = h(gt(a.page.title)), be = h(gt(a.page.slug)), j = h(gt(a.page.excerpt ?? "")), z = h(a.page.featuredImage ?? null), N = h(!1), le = h(!1), oe = h(da(a.page.seo)), $ = h(vt(a.page.sidebar)), G = h(va(a.page.taxonomyIds)), de = h(a.page.reading || { seriesId: null, showToc: !1 }), M = h(gt(a.page.showTitle ?? !0)), ve = h(gt(a.page.showDate ?? !0)), ke = h(a.page.document), ie = h(gt(a.page.status)), W = h(gt(a.homepageSetupUrl ?? null)), F = h({ id: a.page.id, schedule: a.initialSchedule ?? null }), Z = h(0), Pe = h(!1), Me = h(null), ye = h(void 0), Ve = h(null), f = h(null), C = h(null), T = h(null), L = h(null), Q = h(!1), Ue = h(null), qe = h(gt(a.page.publishedSlug)), Be = h(gt(a.page.hasUnpublishedChanges)), _e = h(gt(a.page.version)), Ke = h(""), xe = h(!1), he = h(!1), ge = h(!1), fe = h(!1), Oe = h(""), Se = h(null), je = h([]), A = h(null), ue = h(!1), Ne = h(!0), Te = h(!1), He, it, Pt = h(null), $e = h(gt(ho())), Et = h(!1), ft = h([]), _t = h(0), Fe = h(null), b = h(null), re = h(!1), Le = h(""), Ee = h(""), ct = h("desktop"), ut = h(!1), Ce = h(null), Je, p = h(null), E, ee, J, we, Ye = !1, ce = h(gt(a.page.id)), at = K(() => {
    var n;
    return ((n = e(F)) == null ? void 0 : n.id) === e(ce) ? e(F).schedule : null;
  }), Rt = K(() => {
    var n;
    return { scheduled: e(ie) === "published" ? "Published · update scheduled" : "Scheduled", paused: "Schedule paused", failed: "Schedule failed", processing: "Publishing scheduled draft" }[(n = e(at)) == null ? void 0 : n.status];
  }), Dt = K(() => a.reviewUrl && e(Ue) !== e(ce));
  const Bt = a.listLabel || (d ? "Posts" : "Pages"), rt = K(() => e(ie) === "published" && e(qe) ? (a.publicBase || "/") + (a.isHomepage ? "" : e(qe)) : null), Lt = K(() => e(Ke) || (e(_e) === 0 ? "New draft" : e(ie) !== "published" ? "Draft saved" : e(Be) ? "Draft saved · Live version unchanged" : "Live version up to date")), zt = K(() => e(ie) !== "published" || e(Be) || e(xe) || !!e(at)), Yt = K(() => {
    var n;
    return (n = a.menuSetupUrl) == null ? void 0 : n.replace(a.page.id, e(ce));
  }), At = uo(), aa = a.recoveryKey.slice(0, a.recoveryKey.lastIndexOf(":") + 1), ra = aa + "new", Gt = () => e(_e) > 0 ? aa + e(ce) : a.recoveryKey;
  let Ot = a.page.version === 0, qt = !1;
  const Ae = () => ({ title: e(Y), slug: e(be), document: e(ke), showTitle: e(M), showDate: e(ve), seo: e(oe), ...d ? { excerpt: e(j), featuredImage: e(z), taxonomyIds: e(G), reading: e(de) } : { sidebar: e($) } }), Qe = (n = "") => a.saveUrl.replace(a.page.id, e(ce)) + n, Ft = () => a.editUrl.replace(a.page.id, e(ce)), Re = K(() => e(ge) || e(Pe) || !!e(Se));
  function Yr() {
    const n = new URL(a.historyUrl.replace(a.page.id, e(ce)), window.location.href);
    return (window.location.hash === "#publication" || e(Et)) && n.searchParams.set("back[panel]", "publication"), n.pathname + n.search;
  }
  function Gr() {
    Je && (Je.style.height = "auto", Je.style.height = Je.scrollHeight + "px");
  }
  ea(() => {
    e(Y), requestAnimationFrame(Gr);
  });
  const ha = po({ csrf: a.csrf, contentLabel: i, pageId: () => e(ce) }), Hr = ha.json, ma = ha.metadata, ya = ha.draft;
  function _a() {
    var o, S;
    const n = Ae();
    try {
      const X = (o = e(A)) == null ? void 0 : o.source;
      return X && JSON.stringify(n) === JSON.stringify(X.draft) && At.has(X) ? (At.clear(), !0) : (At.save(Gt(), { id: e(ce), version: ((S = e(A)) == null ? void 0 : S.version) ?? (J == null ? void 0 : J.version) ?? e(_e), draft: n }), !0);
    } catch {
      return r(Ne, !1), !1;
    }
  }
  function Ma() {
    try {
      At.clear();
    } catch {
      r(Ne, !1);
    }
  }
  function wa(n) {
    try {
      At.discard(n);
    } catch {
      r(Ne, !1);
    }
  }
  function ka() {
    if (e(_e) === 0) return;
    const n = new URL(Ft(), window.location.href);
    n.hash = window.location.hash, n.href !== window.location.href && history.replaceState(history.state, "", n), window.document.title = "Edit " + i + " · CMS89";
    const o = window.document.querySelector('.breadcrumbs [aria-current="page"]');
    o && (o.textContent = "Edit " + i);
  }
  function dt() {
    !J || e(Se) || (r(xe, J.dirty, !0), e(xe) ? (_a(), r(Ke, e(A) ? "Reviewing local draft · autosave paused" : "Unsaved changes", !0), clearTimeout(we), !e(fe) && !e(A) && (we = setTimeout(() => wt().catch(() => {
    }), 1100))) : (r(A, null), Ma(), r(Ke, "")));
  }
  async function wt() {
    if (clearTimeout(we), !(!J || e(Se)))
      return J.flush();
  }
  async function Wr(n) {
    if (n.defaultPrevented || n.button !== 0 || n.ctrlKey || n.metaKey || n.shiftKey || n.altKey) return;
    if (Ye) {
      n.preventDefault();
      return;
    }
    if (!J || !J.dirty && !J.running || e(Re) || e(fe) || e(A) || e(q)) return;
    n.preventDefault();
    const o = n.currentTarget.href;
    Ye = !0;
    try {
      await wt(), qt || window.location.assign(o);
    } catch {
    } finally {
      Ye = !1;
    }
  }
  async function Zr(n, o) {
    ca(q);
    try {
      return await U.create(n, o);
    } finally {
      ca(q, -1);
    }
  }
  function Xr(n) {
    return new Intl.DateTimeFormat(void 0, { timeZone: a.publishingTimezone || "UTC", dateStyle: "medium", timeStyle: "short" }).format(new Date(n));
  }
  function xa(n) {
    r(F, { id: e(ce), schedule: n });
  }
  async function Va(n, o = "") {
    r(Me, { schedule: n, message: o }), await yt(), e(ye).open || e(ye).showModal();
  }
  function Qr() {
    e(at) ? Va(e(at)) : Sa();
  }
  function $r() {
    var o;
    const n = (o = e(Me)) == null ? void 0 : o.schedule.revision;
    e(ye).close(), Sa("publish", n);
  }
  async function Sa(n = "publish", o = null) {
    var X, ne, De;
    if (e(Re) || e(A) || e(fe) || e(q)) return;
    const S = window.document.activeElement === e(Ve);
    r(ge, !0), (X = e(Ce)) == null || X.setEditable(!1, !1), r(Oe, "");
    try {
      if (await wt(), J.version === 0) throw new Error("Write a title or some content and save the draft first.");
      const te = { version: J.version };
      n === "publish" && a.publicationUrl && (te.scheduleRevision = o);
      const se = await ya(Qe("/" + n), "POST", te);
      J.version = r(_e, se.version, !0), r(ie, se.status, !0), r(Be, se.hasUnpublishedChanges, !0), r(qe, se.publishedSlug, !0), n === "publish" && (Ot = !1), r(W, se.homepageSetupUrl ?? null, !0), xa(null), ca(Z), r(Ke, n === "publish" ? "Published. Your website is up to date." : "Unpublished. Your draft is kept.", !0), n === "publish" && S && (await yt(), window.document.activeElement === window.document.body && ((ne = e(T)) == null || ne.focus({ preventScroll: !0 })));
    } catch (te) {
      te.scheduleConflict ? (xa(te.schedule), ca(Z), te.schedule ? Va(te.schedule, te.message) : r(Oe, te.message, !0)) : (r(Oe, te.message, !0), te.status === 409 && (r(fe, !0), J.blocked = !0));
    } finally {
      r(ge, !1), (De = e(Ce)) == null || De.setEditable(!e(Se), !1);
    }
  }
  function en(n) {
    var o;
    r(Pe, n, !0), (o = e(Ce)) == null || o.setEditable(!n && !e(Se), !1);
  }
  async function tn(n, o) {
    const S = () => e(Ce) && !e(Re) && !e(xe) && !e(fe) && e(_e) === o;
    if (!S()) return null;
    const { status: X, passage: ne } = vi(e(Ce).state.doc, n, e(Y), e(j));
    if (!ne) return X;
    const { field: De, from: te, to: se } = ne;
    if (De === "body" || De === "node") {
      e(Ce).view.focus();
      const me = e(Ce).chain();
      De === "body" ? me.setTextSelection({ from: te, to: se }) : me.setNodeSelection(te), me.scrollIntoView().run();
    } else {
      if (De === "excerpt" && (!e($e) || e(Te)) && (r($e, !0), r(Te, !1), await yt()), !S()) return null;
      const me = De === "title" ? Je : e(p);
      me == null || me.focus(), me == null || me.setSelectionRange(te, se);
    }
    return X;
  }
  async function Ka() {
    if (await wt(), !(J != null && J.version)) throw new Error("Write a title or some content and save the draft first.");
    return J.version;
  }
  async function Ja() {
    var n;
    He.open = !1, r(Te, !e(Te)), await yt(), (n = e(Te) ? e(Pt) : it) == null || n.focus({ preventScroll: !0 });
  }
  function an() {
    r($e, !1), r(Et, !1), Ba(!1), it.focus();
  }
  async function Ht(n = !1, o = null) {
    He.open = !1, e(f) && (e(f).open = !1), r($e, !0), r(Et, n, !0), n || Ba(!0), r(Te, !1), await yt();
    const S = B == null ? void 0 : B.querySelector(n ? ".publication-panel" : ".writing-settings"), X = n ? S == null ? void 0 : S.querySelector("details") : null;
    X && (X.open = !0), S == null || S.focus({ preventScroll: !0 }), S == null || S.scrollIntoView({ block: "nearest" }), o && r(C, { field: o });
  }
  function Ya() {
    ee == null || ee.abort(), ee = null, r(re, !1), r(ut, !1), E.open && E.close();
  }
  async function Ga() {
    ee == null || ee.abort();
    const n = new AbortController(), o = () => ee === n && E.open;
    ee = n, r(re, !0), r(ut, !0), r(Le, ""), r(Ee, ""), E.open || E.showModal();
    try {
      const S = await fetch(a.previewUrl, { method: "POST", credentials: "same-origin", signal: n.signal, headers: { "Content-Type": "application/json", "X-CSRF-Token": a.csrf }, body: JSON.stringify({ title: e(Y), document: e(ke), showTitle: e(M), showDate: e(ve), seo: e(oe), ...!d && e(_e) > 0 ? { pageId: e(ce) } : {}, ...d ? { excerpt: e(j), featuredImage: e(z), taxonomyIds: e(G), reading: e(de), ...e(_e) > 0 ? { postId: e(ce) } : {} } : { sidebar: e($) } }) });
      if (!o()) return;
      if (!S.ok || S.redirected) throw new Error("Preview could not be loaded.");
      const X = await S.text();
      o() && r(Le, X, !0);
    } catch {
      o() && r(Ee, "Preview could not be loaded. Your draft is still here.");
    } finally {
      o() && (r(ut, !1), ee = null);
    }
  }
  function Ta(n) {
    r(Y, n.title, !0), r(be, n.slug, !0), d ? (r(j, n.excerpt ?? "", !0), r(z, n.featuredImage ?? null), r(G, va(n.taxonomyIds)), r(de, n.reading ?? { seriesId: null, showToc: !1 })) : r($, vt(n.sidebar)), r(oe, da(n.seo)), r(M, n.showTitle ?? !0, !0), r(ve, n.showDate ?? !0, !0), e(Ce).commands.setContent(n.document), r(ke, Or(e(Ce)));
  }
  async function Ha(n) {
    if (!(n === e(ce) || e(_e) > 0)) {
      r(ce, n, !0);
      try {
        const o = await ya(Qe(), "GET");
        Ta(o), J.acceptCurrent(), J.version = r(_e, o.version, !0), r(ie, o.status, !0), r(qe, o.publishedSlug, !0), r(Be, o.hasUnpublishedChanges, !0), Ot = !1;
      } catch (o) {
        if (o.status !== 404)
          throw r(ce, a.page.id, !0), o;
      }
    }
  }
  function rn(n) {
    return vo(n, { pageId: e(ce), savedVersion: e(_e), isPost: d, page: a.page });
  }
  function Wt() {
    try {
      const n = J.saved;
      r(je, At.list(Gt(), ra).map(rn).filter((o) => o ? o.id !== e(ce) || JSON.stringify(o.draft) !== n ? !0 : (wa(o), !1) : !1));
    } catch {
      r(Ne, !1);
    }
  }
  function na(n) {
    var o;
    r(Se, n), r(Oe, ""), (o = e(Ce)) == null || o.setEditable(!n, !1);
  }
  async function Ca() {
    var n;
    if (await yt(), e(Se)) {
      const o = B == null ? void 0 : B.querySelector('[aria-label="Local draft recovery"]');
      (n = (o == null ? void 0 : o.querySelector("select")) ?? (o == null ? void 0 : o.querySelector("button"))) == null || n.focus();
    } else Je == null || Je.focus();
  }
  function Ia(n = !1) {
    Wt(), na(e(je)[0] ?? null), n && Ca();
  }
  function Wa() {
    na(null), Ca();
  }
  async function nn() {
    if (!e(Se) || e(ue)) return;
    const n = e(Se);
    r(ue, !0);
    try {
      await Ha(n.id), r(A, { version: n.version ?? 0, source: n }), Ta(n.draft), Wa(), dt(), ka(), e(xe) || Wt();
    } catch (o) {
      r(Oe, o.message, !0);
    } finally {
      r(ue, !1);
    }
  }
  function sn() {
    const o = { ...At.release() ?? e(A).source, id: e(ce), version: e(A).version, draft: structuredClone(Ae()) };
    r(A, null), r(Se, o), Ta(JSON.parse(J.saved)), r(xe, !1), na(o), Wt(), r(je, [o, ...e(je).filter((S) => S.key !== o.key)]), r(Ke, "Viewing saved version"), Ca();
  }
  async function on() {
    if (!e(Se) || e(ue)) return;
    const n = e(Se);
    r(ue, !0);
    try {
      await Ha(n.id), e(_e) === 0 && r(ce, a.page.id, !0), wa(n), ka(), Ia(!0), r(Ke, "");
    } catch (o) {
      r(Oe, o.message, !0);
    } finally {
      r(ue, !1);
    }
  }
  function Za() {
    var ne;
    const n = ((ne = e(Se)) == null ? void 0 : ne.draft) ?? Ae(), o = new Blob([JSON.stringify(n, null, 2)], { type: "application/json" }), S = URL.createObjectURL(o), X = window.document.createElement("a");
    X.href = S, X.download = (n.slug || i + "-draft") + ".json", X.click(), setTimeout(() => URL.revokeObjectURL(S), 1e3);
  }
  function ln(n) {
    r(Ce, n), r(ke, Or(n));
    const o = e(_e) === 0 && e(Y).trim() !== "";
    o && Ot && e(be) === "" && r(be, Br(e(Y)), !0), J = new co({ read: Ae, version: e(_e), unsaved: o, send: (S) => ya(Qe(), "PUT", S), onSaving: () => {
      r(he, !0), r(Ke, "Saving draft…"), r(Oe, "");
    }, onSaved: (S, X) => {
      var De;
      if (qt) return;
      r(he, !1);
      const ne = (De = e(A)) == null ? void 0 : De.source;
      r(A, null), ne && wa(ne), r(_e, S.version, !0), r(ie, S.status, !0), r(Be, S.hasUnpublishedChanges, !0), r(qe, S.publishedSlug, !0), JSON.stringify(Ae()) === JSON.stringify(X) && (r(Y, S.title, !0), r(be, S.slug, !0), d && (r(j, S.excerpt ?? e(j), !0), r(z, S.featuredImage ?? null), r(G, va(S.taxonomyIds ?? e(G)))), r(oe, da(S.seo ?? e(oe))), d || r($, vt(S.sidebar ?? e($))), r(M, S.showTitle ?? e(M), !0), r(ve, S.showDate ?? e(ve), !0), J.acceptCurrent(), Ma()), r(xe, J.dirty, !0), r(Ke, e(xe) ? "Saving latest changes…" : "", !0), ka(), e(xe) && _a(), (ne || e(je).length) && Wt();
    }, onError: (S) => {
      if (qt) return;
      r(he, !1), r(xe, J.dirty, !0), r(fe, J.blocked, !0), r(Oe, S.message, !0);
      const X = _a();
      r(Ke, e(fe) ? X ? "Conflict — draft kept locally" : "Conflict — draft kept in this tab" : "Not saved — retry when connected", !0);
    } }), Ia(), o && dt();
  }
  function cn(n, o) {
    r(ke, n), r(_t, o.words, !0), r(ft, o.outline), dt();
  }
  qa(() => {
    const n = (ne) => {
      (J != null && J.dirty || e(he) || e(ge) || e(Pe) || e(q)) && (ne.preventDefault(), ne.returnValue = "");
    }, o = () => {
      !e(fe) && !e(A) && wt().catch(() => {
      });
    }, S = (ne) => {
      var De, te;
      !J || e(Se) || e(A) || e(xe) || e(he) || e(ue) || (ne.key === null || (De = ne.key) != null && De.startsWith(Gt()) || (te = ne.key) != null && te.startsWith(ra)) && Wt();
    }, X = (ne) => {
      if (ne.isComposing || ne.keyCode === 229 || ne.defaultPrevented) return;
      const De = [He, e(f)].find((te) => (te == null ? void 0 : te.open) && te.contains(ne.target));
      ne.key === "Escape" && De ? (ne.preventDefault(), De.open = !1, De.querySelector("summary").focus()) : (ne.ctrlKey || ne.metaKey) && ne.key.toLowerCase() === "s" && (ne.preventDefault(), wt().catch(() => {
      }));
    };
    return window.addEventListener("beforeunload", n), window.addEventListener("online", o), window.addEventListener("storage", S), B.addEventListener("keydown", X), a.publicationUrl && window.location.hash === "#publication" && Ht(!0), () => {
      qt = !0, ee == null || ee.abort(), ee = null, clearTimeout(we), window.removeEventListener("beforeunload", n), window.removeEventListener("online", o), window.removeEventListener("storage", S), B.removeEventListener("keydown", X);
    };
  });
  var sa = Qo();
  let Xa;
  var Qa = m(sa), $a = m(Qa), er = m($a);
  {
    var un = (n) => {
      var o = mo();
      Ge(o, (S) => r(Pt, S), () => e(Pt)), D("click", o, Ja), u(n, o);
    }, dn = (n) => {
      var o = yo(), S = s(m(o));
      _(() => {
        R(o, "href", a.listUrl), R(o, "aria-label", "Back to " + Bt), k(S, ` ${Bt ?? ""}`);
      }), D("click", o, Wr), u(n, o);
    };
    y(er, (n) => {
      e(Te) ? n(un) : n(dn, -1);
    });
  }
  var Pa = s(er, 2);
  let tr;
  var vn = s(m(Pa), 1, !0), ar = s(Pa, 2);
  {
    var fn = (n) => {
      var o = _o(), S = O(o, !0);
      _((X) => k(S, X), [() => e(Rt) + (e(at).status === "scheduled" ? " · " + Xr(e(at).at) : "")]), D("click", o, () => Ht(!0)), u(n, o);
    };
    y(ar, (n) => {
      e(at) && !e(Te) && n(fn);
    });
  }
  var gn = s(ar, 2);
  {
    var pn = (n) => {
      var o = wo();
      _(() => R(o, "href", e(Yt))), u(n, o);
    };
    y(gn, (n) => {
      e(rt) && e(Yt) && !e(Te) && n(pn);
    });
  }
  var bn = s($a, 2), Aa = m(bn), Ea = s(Aa, 2), rr = s(Ea, 2);
  {
    var hn = (n) => {
      var o = ko(), S = O(o, !0);
      _(() => {
        o.disabled = e(Re) || !e(Ce) || e(A) || e(fe) || e(q) > 0 || e(Q), k(S, e(Q) ? "Reviewing…" : "Review draft");
      }), D("click", o, () => {
        var X;
        return (X = e(L)) == null ? void 0 : X.run();
      }), u(n, o);
    };
    y(rr, (n) => {
      e(Dt) && n(hn);
    });
  }
  var ia = s(rr, 2), nr = m(ia);
  Ge(nr, (n) => it = n, () => it);
  var mn = s(nr, 2), Ra = m(mn), sr = s(Ra, 2);
  {
    var yn = (n) => {
      var o = xo();
      _((S) => R(o, "href", S), [() => Yr()]), u(n, o);
    };
    y(sr, (n) => {
      e(_e) > 0 && a.historyUrl && n(yn);
    });
  }
  var ir = s(sr, 2);
  {
    var _n = (n) => {
      var o = So(), S = O(o);
      _(() => {
        R(o, "href", e(rt)), k(S, `View live ${i} ↗`);
      }), u(n, o);
    };
    y(ir, (n) => {
      e(rt) && e(zt) && n(_n);
    });
  }
  var wn = s(ir, 2);
  {
    var kn = (n) => {
      var o = To();
      _(() => o.disabled = e(Re)), D("click", o, Ja), u(n, o);
    };
    y(wn, (n) => {
      e(Te) || n(kn);
    });
  }
  Ge(ia, (n) => He = n, () => He);
  var xn = s(ia, 2);
  {
    var Sn = (n) => {
      var o = Io();
      let S;
      var X = m(o), ne = O(X, !0);
      Ge(X, (se) => r(Ve, se), () => e(Ve));
      var De = s(X, 2);
      {
        var te = (se) => {
          var me = Co(), nt = s(m(me), 2), et = m(nt), st = O(et, !0), We = s(et, 2);
          Ge(me, (Ze) => r(f, Ze), () => e(f)), _(() => {
            et.disabled = e(Re) || !e(Ce), k(st, e(at) ? "Change schedule" : "Schedule for later"), We.disabled = e(Re) || !e(Ce);
          }), D("focusout", me, (Ze) => {
            Ze.currentTarget.contains(Ze.relatedTarget) || (Ze.currentTarget.open = !1);
          }), D("click", et, () => Ht(!0, "schedule")), D("click", We, () => Ht(!0, "share")), u(se, me);
        };
        y(De, (se) => {
          a.publicationUrl && se(te);
        });
      }
      _(() => {
        S = xt(o, 1, "publish-control", null, S, { "has-options": !!a.publicationUrl }), X.disabled = e(Re) || e(A) || !e(Ce) || e(fe) || e(he) || e(q) > 0 || e(_e) === 0 && !e(xe), k(ne, e(ge) ? "Publishing…" : e(at) ? "Publish now" : e(ie) === "published" ? "Update live " + i : "Publish");
      }), D("click", X, Qr), u(n, o);
    }, Tn = (n) => {
      var o = Po(), S = O(o);
      Ge(o, (X) => r(T, X), () => e(T)), _(() => {
        R(o, "href", e(rt)), k(S, `View live ${i} ↗`);
      }), u(n, o);
    };
    y(xn, (n) => {
      e(zt) || !e(rt) ? n(Sn) : n(Tn, -1);
    });
  }
  var or = s(Qa, 2);
  {
    var Cn = (n) => {
      var o = Ao(), S = s(m(o), 2);
      _(() => R(S, "href", e(W))), u(n, o);
    };
    y(or, (n) => {
      !d && e(ie) === "published" && e(W) && n(Cn);
    });
  }
  var lr = s(or, 2);
  ai(lr, { get idPrefix() {
    return c;
  }, get contentLabel() {
    return i;
  }, get savedVersion() {
    return e(_e);
  }, get recovery() {
    return e(Se);
  }, get recoveryCopies() {
    return e(je);
  }, get recoveryReview() {
    return e(A);
  }, get restoring() {
    return e(ue);
  }, get saving() {
    return e(he);
  }, get conflict() {
    return e(fe);
  }, get dirty() {
    return e(xe);
  }, get locked() {
    return e(Re);
  }, onselect: na, onrestore: nn, ondownload: Za, ondiscard: on, oncontinue: Wa, onsave: () => wt().catch(() => {
  }), onreviewsaved: sn, onshowcopies: () => Ia(!0) });
  var cr = s(lr, 2);
  {
    var In = (n) => {
      var o = Uo(), S = m(o), X = O(S, !0), ne = s(S), De = O(ne, !0), te = s(ne, 2);
      {
        var se = (me) => {
          var nt = Do(), et = m(nt);
          {
            var st = (pt) => {
              var ht = Eo();
              D("click", ht, () => wt().catch(() => {
              })), u(pt, ht);
            };
            y(et, (pt) => {
              e(fe) || pt(st);
            });
          }
          var We = s(et), Ze = s(We);
          {
            var ot = (pt) => {
              var ht = Ro();
              _((La) => R(ht, "href", La), [() => Ft()]), u(pt, ht);
            };
            y(Ze, (pt) => {
              e(fe) && pt(ot);
            });
          }
          D("click", We, Za), u(me, nt);
        };
        y(te, (me) => {
          e(Se) || me(se);
        });
      }
      _(() => {
        k(X, e(fe) ? "Your work is still here." : "Something needs your attention."), k(De, e(Oe));
      }), u(n, o);
    };
    y(cr, (n) => {
      e(Oe) && n(In);
    });
  }
  var ur = s(cr, 2);
  {
    var Pn = (n) => {
      var o = Lo();
      u(n, o);
    };
    y(ur, (n) => {
      e(Ne) || n(Pn);
    });
  }
  var dr = s(ur, 2);
  {
    var An = (n) => {
      var o = Kt(), S = Xe(o);
      Lr(S, () => e(ce), (X) => {
        {
          let ne = K(() => e(xe) || e(fe)), De = K(() => e(Re) || !e(Ce) ? null : tn);
          Ge(Ws(X, { get version() {
            return e(_e);
          }, get changed() {
            return e(ne);
          }, prepare: Ka, get locate() {
            return e(De);
          }, onunavailable: () => {
            r(Ue, e(ce), !0);
          }, request: (te, se) => Hr(a.reviewUrl.replace(a.page.id, e(ce)), te, se, "The review service is unavailable. Please retry."), get busy() {
            return e(Q);
          }, set busy(te) {
            r(Q, te, !0);
          } }), (te) => r(L, te), () => e(L));
        }
      }), u(n, o);
    }, En = (n) => {
      var o = Oo();
      u(n, o);
    };
    y(dr, (n) => {
      e(Dt) ? n(An) : e(Ue) === e(ce) && n(En, 1);
    });
  }
  var Da = s(dr, 2);
  let vr;
  var fr = m(Da);
  {
    const n = (se) => {
      var me = jo(), nt = Xe(me), et = s(m(nt), 1, !0), st = s(nt, 2), We = O(st), Ze = s(st, 2);
      Ge(Ze, (ot) => Je = ot, () => Je), _(() => {
        k(et, e(ie) === "published" ? e(Be) || e(xe) ? "Published · draft changes" : "Published " + i : "Private draft"), R(st, "for", H), k(We, `${g} title`), R(Ze, "id", H), R(Ze, "placeholder", "Untitled " + i), Ze.disabled = e(Re);
      }), D("keydown", Ze, (ot) => {
        var pt;
        ot.key === "Enter" && (ot.preventDefault(), (pt = e(Ce)) == null || pt.commands.focus());
      }), D("input", Ze, (ot) => {
        r(Y, ot.currentTarget.value.replace(/[\r\n]+/g, " "), !0), ot.currentTarget.value = e(Y), Ot && r(be, Br(e(Y)), !0), dt();
      }), ga(Ze, () => e(Y), (ot) => r(Y, ot)), u(se, me);
    }, o = (se) => {
      var me = No(), nt = m(me), et = m(nt), st = s(et, 2), We = s(nt), Ze = O(We, !0);
      _((ot) => {
        k(et, `${e(_t) ?? ""}
                        ${e(_t) === 1 ? "word" : "words"} `), k(st, ` ${ot ?? ""} min read`), We.disabled = !e(xe) || e(he) || e(Re) || e(fe), k(Ze, e(he) ? "Saving…" : "Save draft");
      }, [() => Math.max(1, Math.ceil(e(_t) / 220))]), D("click", We, () => wt().catch(() => {
      })), u(se, me);
    }, S = (se) => {
      var me = Kt(), nt = Xe(me);
      {
        var et = (st) => {
          var We = Bo();
          _(() => {
            R(We, "aria-label", g + " settings"), R(We, "title", g + " settings"), R(We, "aria-pressed", e($e)), We.disabled = e(Re);
          }), D("click", We, () => {
            r($e, !e($e)), Ba(e($e));
          }), u(st, We);
        };
        y(nt, (st) => {
          e(Te) || st(et);
        });
      }
      u(se, me);
    };
    let X = K(() => !e(Re)), ne = K(() => g + " content"), De = K(() => a.patternsUrl ? (se) => {
      r(b, { ...se, mode: "insert" });
    } : null), te = K(() => a.patternsUrl ? (se) => {
      r(b, { ...se, mode: "save" });
    } : null);
    gs(fr, { get customBlocks() {
      return I;
    }, get resolveGallery() {
      return P;
    }, get initialDocument() {
      return a.page.document;
    }, get editable() {
      return e(X);
    }, get ariaLabel() {
      return e(ne);
    }, get isImageSource() {
      return Fa;
    }, get isFileSource() {
      return hs;
    }, get onRequestPatterns() {
      return e(De);
    }, get onSavePattern() {
      return e(te);
    }, onReady: ln, onChange: cn, onRequestImage: (se) => {
      r(Fe, { ...se, kind: "image" });
    }, onRequestMedia: (se) => {
      r(Fe, se);
    }, header: n, footer: o, toolbarActions: S, $$slots: { header: !0, footer: !0, toolbarActions: !0 } });
  }
  var Rn = s(fr, 2);
  {
    var Dn = (n) => {
      var o = Go(), S = m(o), X = m(S), ne = m(X), De = O(ne), te = s(ne, 2), se = s(X, 2), me = s(m(se), 1, !0), nt = s(se, 2);
      {
        var et = (pe) => {
          var ze = zo();
          u(pe, ze);
        };
        y(nt, (pe) => {
          e(Be) && pe(et);
        });
      }
      var st = s(nt, 2), We = O(st), Ze = s(st), ot = m(Ze), pt = O(ot, !0), ht = s(ot), La = s(Ze, 2), Kn = O(La, !0), kr = s(S, 2);
      {
        var Jn = (pe) => {
          var ze = Kt(), tt = Xe(ze);
          Lr(tt, () => e(ce), (lt) => {
            {
              let bt = K(() => a.publishingTimezone || "UTC"), Mt = K(() => !!e(A) || e(fe) || e(q) > 0);
              js(lt, { load: () => ma(a.publicationUrl.replace(a.page.id, e(ce)), "GET"), submit: (kt) => ma(a.publicationUrl.replace(a.page.id, e(ce)), "POST", kt), prepare: Ka, get timezone() {
                return e(bt);
              }, get version() {
                return e(_e);
              }, get changed() {
                return e(xe);
              }, get disabled() {
                return e(Re);
              }, get draftBlocked() {
                return e(Mt);
              }, get refresh() {
                return e(Z);
              }, get focusRequest() {
                return e(C);
              }, onfocused: () => r(C, null), onbusy: en, onstate: (kt) => xa(kt.schedule) });
            }
          }), u(pe, ze);
        };
        y(kr, (pe) => {
          a.publicationUrl && pe(Jn);
        });
      }
      var xr = s(kr, 2);
      {
        var Yn = (pe) => {
          var ze = Mo(), tt = Xe(ze), lt = s(m(tt), 2);
          {
            var bt = (mt) => {
              var Vt = qo(), ja = Xe(Vt), Ur = s(ja, 2), la = s(Ur, 2);
              _(() => {
                R(ja, "src", e(z).src), R(ja, "alt", e(z).alt || ""), R(Ur, "for", c + "-featured-alt"), R(la, "id", c + "-featured-alt"), Ut(la, e(z).alt || ""), la.disabled = e(Re);
              }), D("input", la, (cs) => {
                r(z, { ...e(z), alt: cs.currentTarget.value }), dt();
              }), u(mt, Vt);
            };
            y(lt, (mt) => {
              e(z) && mt(bt);
            });
          }
          var Mt = s(lt, 2), kt = m(Mt), ss = O(kt, !0), is = s(kt);
          {
            var os = (mt) => {
              var Vt = Fo();
              _(() => Vt.disabled = e(Re)), D("click", Vt, () => {
                r(z, null), dt();
              }), u(mt, Vt);
            };
            y(is, (mt) => {
              e(z) && mt(os);
            });
          }
          var ls = s(tt, 2), Dr = m(ls), Xt = s(Dr, 2);
          Ge(Xt, (mt) => r(p, mt), () => e(p)), _(() => {
            kt.disabled = e(Re), k(ss, e(z) ? "Change featured image" : "Choose featured image"), R(Dr, "for", V), R(Xt, "id", V), Ut(Xt, e(j)), Xt.disabled = e(Re);
          }), D("click", kt, () => {
            r(N, !0);
          }), D("input", Xt, (mt) => {
            r(j, mt.currentTarget.value, !0), dt();
          }), u(pe, ze);
        };
        y(xr, (pe) => {
          d && pe(Yn);
        });
      }
      var Sr = s(xr, 2);
      {
        var Gn = (pe) => {
          {
            let ze = K(() => a.seriesOptions || []), tt = K(() => e(Re) || e(fe));
            bi(pe, { get value() {
              return e(de);
            }, get options() {
              return e(ze);
            }, request: (lt, bt) => ma(a.seriesUrl, lt, bt), get manageUrl() {
              return a.manageSeriesUrl;
            }, get disabled() {
              return e(tt);
            }, onchange: (lt) => {
              r(de, lt), dt();
            }, onbusy: (lt) => {
              r(q, e(q) + (lt ? 1 : -1));
            } });
          }
        };
        y(Sr, (pe) => {
          d && a.seriesUrl && pe(Gn);
        });
      }
      var Tr = s(Sr, 2);
      {
        let pe = K(() => (U == null ? void 0 : U.search) || null), ze = K(() => U ? Zr : null);
        Bi(Tr, { get seo() {
          return e(oe);
        }, get taxonomyIds() {
          return e(G);
        }, get terms() {
          return e(w);
        }, get onTagSearch() {
          return e(pe);
        }, get onTagCreate() {
          return e(ze);
        }, onterms: (tt) => {
          r(w, [...e(w).filter((lt) => !tt.some((bt) => bt.id === lt.id)), ...tt]);
        }, get isPost() {
          return d;
        }, get title() {
          return e(Y);
        }, get excerpt() {
          return e(j);
        }, get locked() {
          return e(Re);
        }, onchange: (tt) => {
          tt.seo && r(oe, tt.seo), tt.taxonomyIds && r(G, tt.taxonomyIds), dt();
        }, onimage: () => {
          r(le, !0);
        } });
      }
      var Cr = s(Tr, 2), Ir = s(m(Cr), 2), oa = m(Ir), Hn = s(oa), Wn = O(Hn), Pr = s(Ir, 2), Oa = m(Pr), Zn = s(Pr, 2), Xn = O(Zn), Ar = s(Cr, 2);
      {
        var Qn = (pe) => {
          so(pe, { get value() {
            return e($);
          }, get options() {
            return a.sidebarOptions;
          }, get locked() {
            return e(Re);
          }, onchange: (ze) => {
            r($, ze), dt();
          } });
        };
        y(Ar, (pe) => {
          !d && a.sidebarOptions && pe(Qn);
        });
      }
      var Er = s(Ar, 2), Rr = m(Er), $n = O(Rr), es = s(Rr, 2);
      {
        var ts = (pe) => {
          var ze = Ko();
          St(ze, 21, () => e(ft), Nt, (tt, lt) => {
            var bt = Vo();
            let Mt;
            var kt = O(bt, !0);
            _(() => {
              Mt = xt(bt, 1, "outline-item", null, Mt, { subheading: e(lt).level > 2 }), k(kt, e(lt).title);
            }), D("click", bt, () => e(Ce).chain().focus(e(lt).pos + 1).scrollIntoView().run()), u(tt, bt);
          }), u(pe, ze);
        }, as = (pe) => {
          var ze = Jo();
          u(pe, ze);
        };
        y(es, (pe) => {
          e(ft).length ? pe(ts) : pe(as, -1);
        });
      }
      var rs = s(Er, 4);
      {
        var ns = (pe) => {
          var ze = Yo(), tt = O(ze);
          _(() => {
            ze.disabled = e(Re) || e(A) || e(fe) || e(q) > 0, k(tt, `Unpublish ${i}`);
          }), D("click", ze, () => Sa("unpublish")), u(pe, ze);
        };
        y(rs, (pe) => {
          e(ie) === "published" && pe(ns);
        });
      }
      _(() => {
        R(o, "aria-label", g + " settings"), k(De, `${g} settings`), xt(se, 1, `badge badge-${e(ie) ?? ""}`, "svelte-19qm393"), k(me, e(Rt) || (e(ie) === "published" ? "Published" : "Draft")), R(st, "for", ae), k(We, `${g} URL`), k(pt, a.publicBase || "/"), R(ht, "id", ae), R(ht, "placeholder", "your-" + i + "-title"), ht.disabled = e(Re), k(Kn, a.page.routeKey === "blog.index" ? "Posts, categories and tags follow this URL. Publishing a new one keeps old links working." : "Publishing a new URL keeps old links working."), $t(oa, e(M)), oa.disabled = e(Re), k(Wn, `Show ${i} title`), $t(Oa, e(ve)), Oa.disabled = e(Re), k(Xn, `Keep a title to find this ${i} in the admin, menus and browser tabs. You can hide it on
                        the website and add your own heading in the content.`), k($n, `On this ${i}`);
      }), D("click", te, an), D("input", ht, () => {
        Ot = !1, dt();
      }), ga(ht, () => e(be), (pe) => r(be, pe)), D("change", oa, (pe) => {
        r(M, pe.currentTarget.checked, !0), dt();
      }), D("change", Oa, (pe) => {
        r(ve, pe.currentTarget.checked, !0), dt();
      }), u(n, o);
    };
    y(Rn, (n) => {
      e($e) && !e(Te) && n(Dn);
    });
  }
  var gr = s(Da, 2);
  {
    var Un = (n) => {
      {
        let o = K(() => ({ ...a, page: { ...a.page, id: e(ce), version: e(_e) } }));
        Na(n, { get media() {
          return x;
        }, get config() {
          return e(o);
        }, get initialImage() {
          return e(oe).socialImage;
        }, onSelectImage: (S) => {
          r(oe, { ...e(oe), socialImage: S }), dt();
        }, onclose: () => {
          r(le, !1);
        } });
      }
    };
    y(gr, (n) => {
      e(le) && n(Un);
    });
  }
  var pr = s(gr, 2);
  {
    var Ln = (n) => {
      {
        let o = K(() => ({ ...a, page: { ...a.page, id: e(ce), version: e(_e) } }));
        Na(n, { get media() {
          return x;
        }, get config() {
          return e(o);
        }, get initialImage() {
          return e(z);
        }, onSelectImage: (S) => {
          r(z, S), dt();
        }, onclose: () => {
          r(N, !1);
        } });
      }
    };
    y(pr, (n) => {
      e(N) && n(Ln);
    });
  }
  var br = s(pr, 2);
  {
    var On = (n) => {
      ps(n, { get config() {
        return a;
      }, get editor() {
        return e(Ce);
      }, get request() {
        return e(b);
      }, onclose: () => {
        r(b, null);
      } });
    };
    y(br, (n) => {
      e(b) && e(Ce) && n(On);
    });
  }
  var hr = s(br, 2);
  {
    var jn = (n) => {
      {
        let o = K(() => ({ ...a, page: { ...a.page, id: e(ce), version: e(_e) } })), S = K(() => e(Fe).position ?? null);
        bs(n, { get editor() {
          return e(Ce);
        }, get media() {
          return x;
        }, get config() {
          return e(o);
        }, get index() {
          return e(Fe).index;
        }, get position() {
          return e(S);
        }, get range() {
          return e(Fe).range;
        }, onclose: () => {
          r(Fe, null);
        } });
      }
    }, Nn = (n) => {
      {
        let o = K(() => ({ ...a, page: { ...a.page, id: e(ce), version: e(_e) } })), S = K(() => e(Fe).position ?? null), X = K(() => e(Fe).kind || "image"), ne = K(() => e(Fe).sourceUrl || e(Fe).source || "");
        Na(n, { get editor() {
          return e(Ce);
        }, get media() {
          return x;
        }, get config() {
          return e(o);
        }, get index() {
          return e(Fe).index;
        }, get position() {
          return e(S);
        }, get range() {
          return e(Fe).range;
        }, get kind() {
          return e(X);
        }, get initialSource() {
          return e(ne);
        }, onclose: () => {
          r(Fe, null);
        } });
      }
    };
    y(hr, (n) => {
      e(Fe) && e(Ce) && e(Fe).kind === "gallery" ? n(jn) : e(Fe) && e(Ce) && n(Nn, 1);
    });
  }
  var Zt = s(hr, 2), mr = m(Zt), yr = m(mr), Bn = m(yr), zn = O(Bn), _r = s(yr), Ua = m(_r), wr = s(Ua), qn = s(_r), Fn = s(mr, 2);
  {
    var Mn = (n) => {
      var o = Xo(), S = m(o);
      {
        var X = (te) => {
          var se = Ho();
          u(te, se);
        }, ne = (te) => {
          var se = Wo(), me = m(se), nt = O(me, !0), et = s(me);
          _(() => k(nt, e(Ee))), D("click", et, Ga), u(te, se);
        }, De = (te) => {
          var se = Zo();
          let me;
          _(() => {
            R(se, "title", "Private " + i + " preview"), R(se, "srcdoc", e(Le)), me = xt(se, 1, "", null, me, { mobile: e(ct) === "mobile" });
          }), u(te, se);
        };
        y(S, (te) => {
          e(ut) ? te(X) : e(Ee) ? te(ne, 1) : te(De, -1);
        });
      }
      u(n, o);
    };
    y(Fn, (n) => {
      e(re) && n(Mn);
    });
  }
  Ge(Zt, (n) => E = n, () => E);
  var Vn = s(Zt, 2);
  {
    let n = K(() => a.publishingTimezone || "UTC");
    oi(Vn, { get idPrefix() {
      return c;
    }, get contentLabel() {
      return i;
    }, get proposal() {
      return e(Me);
    }, get timezone() {
      return e(n);
    }, get locked() {
      return e(Re);
    }, onconfirm: $r, get dialog() {
      return e(ye);
    }, set dialog(o) {
      r(ye, o, !0);
    } });
  }
  Ge(sa, (n) => B = n, () => B), _(() => {
    Xa = xt(sa, 1, "block-editor-shell", null, Xa, { "focus-mode": e(Te) }), tr = xt(Pa, 1, "editor-save-status", null, tr, { "needs-attention": e(xe) || e(fe) }), k(vn, e(Lt)), Aa.disabled = !e(xe) || e(he) || e(Re) || e(fe), Ea.disabled = e(Re) || !e(Ce), Ra.disabled = e(Re) || !e(Ce), vr = xt(Da, 1, "writing-layout", null, vr, { "settings-hidden": !e($e) || e(Te) }), R(Zt, "aria-label", g + " preview"), k(zn, `${g} preview`), R(Ua, "aria-pressed", e(ct) === "desktop"), R(wr, "aria-pressed", e(ct) === "mobile");
  }), D("click", Aa, () => wt().catch(() => {
  })), D("click", Ea, () => Ga()), D("focusout", ia, (n) => {
    n.currentTarget.contains(n.relatedTarget) || (n.currentTarget.open = !1);
  }), D("click", Ra, () => Ht()), pa("close", Zt, () => {
    E.open || Ya();
  }), D("click", Ua, () => {
    r(ct, "desktop");
  }), D("click", wr, () => {
    r(ct, "mobile");
  }), D("click", qn, Ya), u(l, sa), It();
}
Tt(["click", "focusout", "keydown", "input", "change"]);
export {
  ol as default
};
