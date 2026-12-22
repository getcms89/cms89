import { B as rt, l as lt, p as nt, i as f, a as Fa, s as S, h as Ya, c as o, d as Ma, k as st, f as c, m as Ha, t as Ja, e as it } from "./disclose-version-U2U7M-yh.js";
import { o as Va, a as Ra, c as ot, b as Na } from "./index-client-BvQ-slnX.js";
import { y as ut, E as ct, B as dt, C as vt, D as gt, t as yt, N as bt, F as ft, G as ht, H as pt, d as Wa, p as Qa, u as ga, k as w, q as Ie, a as Ba, g as e, m as ya, s as l, c as u, f as y, h as _, i as p, n as va, b as t, j as Xa, l as re, o as C, L as ja, I as _t, v as za, z as mt } from "./main-p--Y49vd.js";
import { a9 as Qe, M as kt, k as xt } from "./MediaLibrary-CcbUZnUh.js";
import { e as Xe, i as Ga } from "./each-DHnf6b9g.js";
import { p as te } from "./props-Ddt3fRGt.js";
let wt = !1;
function Za(d, n, m, b, we, he) {
  var R = null, je = d, Be = new rt(je, !1);
  ut(() => {
    const Ae = n() || null;
    var pe = Ae === "svg" ? bt : void 0;
    if (Ae === null) {
      Be.ensure(null, null);
      return;
    }
    return Be.ensure(Ae, (Ze) => {
      if (Ae) {
        var Re = wt;
        if (R = dt(Ae, pe), lt(R, R), b) {
          var se = null, k = R.appendChild(vt());
          b(R, k), se == null || se.remove();
        }
        gt.nodes.end = R, Re || Ze.before(R);
      }
    }), () => {
    };
  }, ct), yt(() => {
  });
}
function Oa(d) {
  return { src: d.src, alt: typeof d.alt == "string" ? d.alt : "", caption: typeof d.caption == "string" ? d.caption : "" };
}
function Dr(d) {
  if (!Array.isArray(d) || !d.length || d.length > Qe || d.some((n) => pt(n) !== "image" || n.archived))
    throw new Error("Choose 1 to " + Qe + " active images to create a gallery.");
  return { name: "", images: d.map(Oa), layout: "grid", columns: 3, lightbox: !0 };
}
function Pa(d, n = {}) {
  if (d.thumbnailSrc) return d.thumbnailSrc;
  const m = ft(d.src);
  return m && n.mediaThumbnailUrl ? ht(n.mediaThumbnailUrl, m) : d.src;
}
function St(d, n, m) {
  const b = new Set(d.map((he) => he.src)), we = [];
  for (const he of n) {
    if (d.length + we.length >= Qe) break;
    b.has(he.src) || (b.add(he.src), we.push({ ...Oa(he), key: String(m()) }));
  }
  return we;
}
function Ct(d, n, m) {
  if (n === m || n < 0 || n >= d.length || m < 0 || m >= d.length) return d;
  const b = [...d], [we] = b.splice(n, 1);
  return b.splice(m, 0, we), b;
}
function $a(d = {}) {
  return { name: d.name || "", images: (d.images || []).map(({ src: n, alt: m = "", caption: b = "" }) => ({ src: n, alt: m, caption: b })), layout: d.layout || "grid", columns: d.columns || 3, lightbox: d.lightbox ?? !0 };
}
function Ka(d, n) {
  const m = d.type === "page" ? n.pageEditUrl : d.type === "post" ? n.postEditUrl : d.type === "pattern" ? n.patternEditUrl : d.type === "theme" ? n.themeAreasUrl : null;
  return m ? m.replace("{id}", encodeURIComponent(d.id)) : null;
}
function Tt(d) {
  return ({ page: "Page", post: "Post", pattern: "Pattern", theme: "Theme area" }[d.type] || "Content") + " · " + (d.published ? d.draft ? "Draft and live" : "Live" : "Draft");
}
var Gt = c('<span class="badge"> </span>'), At = c('<button class="button button-small button-secondary" type="button"> </button>'), Dt = c('<div class="gallery-notice" role="status"><span>This gallery is archived. Existing pages keep displaying it.</span><!></div>'), Et = c('<p class="gallery-notice"> </p>'), Lt = c('<p class="gallery-note">Save a named gallery to reuse across pages and posts. Its images stay in your media library.</p>'), Ut = c('<label>Columns<select aria-label="Columns"><option>2 columns</option><option>3 columns</option><option>4 columns</option></select></label>'), It = c('<span class="gallery-image-has-text" title="Has a caption" aria-label="Has a caption">≡</span>'), Rt = c('<li><button type="button" class="gallery-image-select"><img alt="" loading="lazy" decoding="async"/><span class="gallery-image-number"> </span><!></button> <div class="gallery-image-actions"><button type="button" class="gallery-drag">⠿</button> <button type="button">←</button> <button type="button">→</button> <button type="button" class="danger-text">×</button></div></li>'), Mt = c('<aside class="gallery-image-inspector" aria-label="Selected image text"><h3> </h3> <label>Alternative text<input maxlength="500" placeholder="Describe what matters in the image"/></label> <p class="gallery-note">Leave empty for a decorative image.</p> <label>Caption<textarea rows="3" maxlength="1000" placeholder="Optional context below this image"></textarea></label> <p class="gallery-note">This text is shared wherever the gallery is used.</p></aside>'), Nt = c("<figcaption> </figcaption>"), Bt = c('<figure><img loading="lazy" decoding="async"/><!></figure>'), Pt = c('<p class="gallery-note"> </p>'), Ot = c('<div class="gallery-edit-content"><ol class="gallery-image-order" aria-label="Gallery image order"></ol> <!></div> <details class="gallery-layout-preview"><summary>Preview layout</summary><div class="gallery-preview-images"></div><!><p class="gallery-note">Your theme styles the gallery on the website.</p></details>', 1), qt = c('<div class="galleries-empty"><span aria-hidden="true">▧</span><h3>Start with your images</h3><p>Choose reusable images from the library or upload new ones.</p><button class="button button-secondary" type="button">Choose images</button></div>'), Ft = c('<button class="button button-secondary button-small" type="button">Reload latest</button>'), Yt = c('<div><button class="button button-secondary button-small" type="button">Download draft</button><!></div>'), jt = c('<div class="gallery-error" role="alert"><p> </p><!></div>'), zt = c('<div class="gallery-discard" role="alert"><strong>Discard unsaved changes?</strong><p>Your saved gallery will stay as it is.</p><div><button class="button button-secondary button-small" type="button">Keep editing</button><button class="button button-small" type="button">Discard changes</button></div></div>'), Kt = c('<div class="gallery-discard" role="alert"><strong>Archive this gallery?</strong><p>It will be hidden from the gallery picker. Existing pages and images stay in place.</p><div><button class="button button-secondary button-small" type="button">Keep gallery</button><button class="button button-small" type="button">Archive gallery</button></div></div>'), Ht = c('<button class="gallery-text-button" type="button">Archive</button>'), Jt = c('<button class="button" type="submit"> </button>'), Vt = c('<a target="_blank" rel="noopener noreferrer"> </a>'), Wt = c("<strong> </strong>"), Qt = c("<li><!><small> </small></li>"), Xt = c('<details class="gallery-usages"><summary> </summary><ul></ul></details>'), Zt = c('<section class="gallery-editor"><header class="gallery-editor-heading"><div><button type="button" class="gallery-back">← Galleries</button><!></div> <!></header> <!> <form><fieldset class="gallery-fields"><div class="gallery-editor-basics"><label class="gallery-name">Gallery name<input maxlength="120" required="" placeholder="For example, A weekend in Paris"/></label> <label>Layout<select aria-label="Layout"><option>Image grid</option><option>Slideshow</option></select></label> <!> <label class="gallery-choice"><input type="checkbox"/> Enlarge on click</label></div> <div class="gallery-images-heading"><div><h3>Images <span> </span></h3><p class="gallery-note">Drag a handle or use the arrows to arrange images. Select an image to edit its text.</p></div><button class="button button-secondary button-small" type="button">Add images</button></div> <!></fieldset> <!> <!> <!> <footer class="gallery-editor-footer"><!> <span> </span> <button class="button button-secondary" type="button">Back to galleries</button> <!></footer></form> <!></section> <!>', 1);
function $t(d, n) {
  const m = nt();
  Qa(n, !0);
  let b = te(n, "gallery", 3, null), we = te(n, "pending", 3, !1), he = te(n, "onarchive", 3, null), R = te(n, "onrestore", 3, null), je = te(n, "onreload", 3, null), Be = te(n, "headingLevel", 3, 2), Ae = te(n, "ondirtychange", 3, () => {
  });
  const pe = ga(() => $a(b() || {})), Ze = JSON.stringify(pe);
  let Re = 0, se = w(Ie(pe.name)), k = w(Ie(pe.images.map((a) => ({ ...a, key: String(Re++) })))), X = w(Ie(pe.layout)), De = w(Ie(pe.columns)), Me = w(Ie(pe.lightbox)), Z = w(Ie(pe.images.length ? "0" : null)), ce = w(!1), J = w(!1);
  const $ = re(() => e(J) || we());
  let z = w(""), V = w(!1), L = w(null), M = w(null), x = w(!1), Ee = w(void 0);
  const ie = re(() => {
    var a;
    return ((a = b()) == null ? void 0 : a.archived) === !0;
  }), Se = re(() => ({ name: e(se), images: e(k).map(Oa), layout: e(X), columns: e(De), lightbox: e(Me) })), de = re(() => JSON.stringify(e(Se)) !== Ze), O = re(() => e(k).find((a) => a.key === e(Z)) || null), Ce = re(() => e(k).findIndex((a) => a.key === e(Z))), ze = re(() => e(k).map((a) => a.src.split("/").at(-1)));
  Ba(() => {
    Ae()(e(de));
  }), Va(() => {
    var r;
    (r = e(Ee)) == null || r.focus();
    const a = (i) => {
      e(de) && (i.preventDefault(), i.returnValue = "");
    };
    return window.addEventListener("beforeunload", a), () => window.removeEventListener("beforeunload", a);
  });
  function Le(a = n.oncancel) {
    return e(J) ? !1 : e(de) ? (t(M, a, !0), !1) : (a == null || a(), !0);
  }
  function ve(a) {
    var i;
    const r = St(e(k), a, () => Re++);
    t(k, [...e(k), ...r], !0), t(Z, ((i = r[0]) == null ? void 0 : i.key) ?? e(Z), !0), t(ce, !1), t(z, "");
  }
  function Te(a, r) {
    e($) || e(ie) || t(k, Ct(e(k), a, r), !0);
  }
  function $e(a) {
    var i;
    const r = e(k).findIndex((h) => h.key === a.key);
    t(k, e(k).filter((h) => h.key !== a.key), !0), e(Z) === a.key && t(Z, ((i = e(k)[Math.min(r, e(k).length - 1)]) == null ? void 0 : i.key) ?? null, !0);
  }
  async function ba(a) {
    var r;
    if (a.preventDefault(), !(e($) || e(ie) || e(V))) {
      if (!e(se).trim()) {
        t(z, "Give this gallery a name.");
        return;
      }
      if (!e(k).length) {
        t(z, "Add at least one image.");
        return;
      }
      t(M, null), t(J, !0), t(z, "");
      try {
        await n.onsave({ ...e(Se), name: e(se).trim(), ...(r = b()) != null && r.id ? { version: b().version } : {} });
      } catch (i) {
        t(V, i.status === 409), t(z, e(V) ? "This gallery changed elsewhere. Your edits are still here. Reload the latest version before saving again." : i.message || "The gallery could not be saved. Your edits are still here.", !0);
      } finally {
        t(J, !1);
      }
    }
  }
  async function _e() {
    var a, r;
    if (!(e($) || e(de))) {
      t(M, null), t(J, !0), t(z, "");
      try {
        await (e(ie) ? (a = R()) == null ? void 0 : a(b()) : (r = he()) == null ? void 0 : r(b())), t(x, !1);
      } catch (i) {
        t(V, i.status === 409), t(z, i.message || "The gallery could not be updated.", !0);
      } finally {
        t(J, !1);
      }
    }
  }
  function ea() {
    const a = URL.createObjectURL(new Blob([JSON.stringify(e(Se), null, 2)], { type: "application/json" })), r = document.createElement("a");
    r.href = a, r.download = "gallery-draft.json", r.click(), setTimeout(() => URL.revokeObjectURL(a), 1e3);
  }
  var aa = { requestCancel: Le }, ta = Zt(), ra = ya(ta), la = u(ra), fa = u(la), Ke = u(fa), Aa = l(Ke);
  Za(Aa, () => Be() === 1 ? "h1" : "h2", !1, (a, r) => {
    Na(a, (h) => t(Ee, h, !0), () => e(Ee)), Ha(a, () => ({ tabindex: "-1" }));
    var i = Ja();
    y(() => {
      var h;
      return _(i, (h = b()) != null && h.id ? "Edit gallery" : "Create a gallery");
    }), o(r, i);
  });
  var na = l(fa, 2);
  {
    var ha = (a) => {
      var r = Gt(), i = C(r, !0);
      y(() => _(i, e(ie) ? "Archived" : "Shared gallery")), o(a, r);
    };
    f(na, (a) => {
      var r;
      (r = b()) != null && r.id && a(ha);
    });
  }
  var pa = l(la, 2);
  {
    var He = (a) => {
      var r = Dt(), i = l(u(r));
      {
        var h = (A) => {
          var N = At(), B = C(N, !0);
          y(() => {
            N.disabled = e($), _(B, e(J) ? "Restoring…" : "Restore gallery");
          }), p("click", N, _e), o(A, N);
        };
        f(i, (A) => {
          R() && A(h);
        });
      }
      o(a, r);
    }, _a = (a) => {
      var r = Et(), i = C(r);
      y(() => _(i, `Saving updates this gallery in ${b().publishedUsageCount ?? ""} live ${b().publishedUsageCount === 1 ? "place" : "places"}.`)), o(a, r);
    }, Da = (a) => {
      var r = Lt();
      o(a, r);
    };
    f(pa, (a) => {
      var r;
      e(ie) ? a(He) : (r = b()) != null && r.publishedUsageCount ? a(_a, 1) : a(Da, -1);
    });
  }
  var Je = l(pa, 2), sa = u(Je), s = u(sa), G = u(s), T = l(u(G)), D = l(G, 2), E = l(u(D)), Pe = u(E);
  Pe.value = Pe.__value = "grid";
  var Oe = l(Pe);
  Oe.value = Oe.__value = "slideshow";
  var Ue;
  Fa(E);
  var qe = l(D, 2);
  {
    var W = (a) => {
      var r = Ut(), i = l(u(r)), h = u(i);
      h.value = h.__value = 2;
      var A = l(h);
      A.value = A.__value = 3;
      var N = l(A);
      N.value = N.__value = 4;
      var B;
      Fa(i), y(() => {
        S(r, "for", m + "-columns"), S(i, "id", m + "-columns"), B !== (B = e(De)) && (i.value = (i.__value = B) ?? "", Ya(i, B));
      }), p("change", i, (ae) => {
        t(De, Number(ae.currentTarget.value), !0);
      }), o(a, r);
    };
    f(qe, (a) => {
      e(X) === "grid" && a(W);
    });
  }
  var oe = l(qe, 2), ye = u(oe), Ge = l(s, 2), le = u(Ge), Fe = u(le), Ve = l(u(Fe)), ia = C(Ve), be = l(le), me = l(Ge, 2);
  {
    var ma = (a) => {
      var r = Ot(), i = ya(r), h = u(i);
      Xe(h, 23, () => e(k), (H) => H.key, (H, P, U) => {
        var j = Rt();
        let ne;
        var ue = u(j), ge = u(ue), Ne = l(ge), Ye = C(Ne, !0), et = l(Ne);
        {
          var at = (xe) => {
            var Ta = It();
            o(xe, Ta);
          };
          f(et, (xe) => {
            e(P).caption && xe(at);
          });
        }
        var tt = l(ue, 2), da = u(tt), Sa = l(da, 2), Ca = l(Sa, 2), qa = l(Ca, 2);
        y((xe) => {
          ne = Ma(j, 1, "", null, ne, { "is-dragging": e(L) === e(U), "is-selected": e(Z) === e(P).key }), S(ue, "aria-label", "Edit text for image " + (e(U) + 1)), S(ue, "aria-pressed", e(Z) === e(P).key), S(ge, "src", xe), _(Ye, e(U) + 1), S(da, "draggable", !e($) && !e(ie)), S(da, "aria-label", "Drag image " + (e(U) + 1) + " to reorder"), S(Sa, "aria-label", "Move image " + (e(U) + 1) + " earlier"), Sa.disabled = e(U) === 0, S(Ca, "aria-label", "Move image " + (e(U) + 1) + " later"), Ca.disabled = e(U) === e(k).length - 1, S(qa, "aria-label", "Remove image " + (e(U) + 1));
        }, [() => Pa(e(P), n.config)]), va("dragover", j, (xe) => {
          !e(ie) && !e($) && xe.preventDefault();
        }), va("drop", j, (xe) => {
          xe.preventDefault(), e(L) !== null && Te(e(L), e(U)), t(L, null);
        }), p("click", ue, () => {
          t(Z, e(P).key, !0);
        }), va("dragstart", da, (xe) => {
          var Ta;
          t(L, e(U), !0), (Ta = xe.dataTransfer) == null || Ta.setData("text/plain", String(e(U)));
        }), va("dragend", da, () => {
          t(L, null);
        }), p("click", Sa, () => Te(e(U), e(U) - 1)), p("click", Ca, () => Te(e(U), e(U) + 1)), p("click", qa, () => $e(e(P))), o(H, j);
      });
      var A = l(h, 2);
      {
        var N = (H) => {
          var P = Mt(), U = u(P), j = C(U), ne = l(U, 2), ue = l(u(ne)), ge = l(ne, 4), Ne = l(u(ge));
          y(() => {
            _(j, `Image ${e(Ce) + 1}`), S(ne, "for", m + "-alt"), S(ue, "id", m + "-alt"), S(ge, "for", m + "-caption"), S(Ne, "id", m + "-caption");
          }), Ra(ue, () => e(O).alt, (Ye) => e(O).alt = Ye), Ra(Ne, () => e(O).caption, (Ye) => e(O).caption = Ye), o(H, P);
        };
        f(A, (H) => {
          e(O) && H(N);
        });
      }
      var B = l(i, 2), ae = l(u(B));
      let ke;
      Xe(ae, 21, () => e(X) === "slideshow" ? e(k).slice(0, 1) : e(k), Ga, (H, P) => {
        var U = Bt(), j = u(U), ne = l(j);
        {
          var ue = (ge) => {
            var Ne = Nt(), Ye = C(Ne, !0);
            y(() => _(Ye, e(P).caption)), o(ge, Ne);
          };
          f(ne, (ge) => {
            e(P).caption && ge(ue);
          });
        }
        y((ge) => {
          S(j, "src", ge), S(j, "alt", e(P).alt);
        }, [() => Pa(e(P), n.config)]), o(H, U);
      });
      var ua = l(ae);
      {
        var ca = (H) => {
          var P = Pt(), U = C(P);
          y(() => _(U, `Slide 1 of ${e(k).length ?? ""} · Readers advance manually.`)), o(H, P);
        };
        f(ua, (H) => {
          e(X) === "slideshow" && H(ca);
        });
      }
      y(() => {
        S(ae, "data-layout", e(X)), ke = st(ae, "", ke, { "--gallery-preview-columns": e(De) });
      }), o(a, r);
    }, Ea = (a) => {
      var r = qt(), i = l(u(r), 3);
      p("click", i, () => {
        t(ce, !0);
      }), o(a, r);
    };
    f(me, (a) => {
      e(k).length ? a(ma) : a(Ea, -1);
    });
  }
  var oa = l(sa, 2);
  {
    var ka = (a) => {
      var r = jt(), i = u(r), h = C(i, !0), A = l(i);
      {
        var N = (B) => {
          var ae = Yt(), ke = u(ae), ua = l(ke);
          {
            var ca = (H) => {
              var P = Ft();
              y(() => P.disabled = e($)), p("click", P, () => Le(je())), o(H, P);
            };
            f(ua, (H) => {
              je() && H(ca);
            });
          }
          p("click", ke, ea), o(B, ae);
        };
        f(A, (B) => {
          e(V) && B(N);
        });
      }
      y(() => _(h, e(z))), o(a, r);
    };
    f(oa, (a) => {
      e(z) && a(ka);
    });
  }
  var xa = l(oa, 2);
  {
    var La = (a) => {
      var r = zt(), i = l(u(r), 2), h = u(i), A = l(h);
      p("click", h, () => {
        t(M, null);
      }), p("click", A, () => {
        if (e(J) || !e(M)) return;
        const N = e(M);
        t(M, null), N == null || N();
      }), o(a, r);
    };
    f(xa, (a) => {
      e(M) && a(La);
    });
  }
  var wa = l(xa, 2);
  {
    var Ua = (a) => {
      var r = Kt(), i = l(u(r), 2), h = u(i), A = l(h);
      y(() => A.disabled = e(J)), p("click", h, () => {
        t(x, !1);
      }), p("click", A, _e), o(a, r);
    };
    f(wa, (a) => {
      e(x) && a(Ua);
    });
  }
  var g = l(wa, 2), v = u(g);
  {
    var q = (a) => {
      var r = Ht();
      y(() => {
        r.disabled = e($) || e(de), S(r, "title", e(de) ? "Save or discard changes before archiving" : void 0);
      }), p("click", r, () => {
        t(x, !0);
      }), o(a, r);
    };
    f(v, (a) => {
      var r;
      (r = b()) != null && r.id && !e(ie) && he() && a(q);
    });
  }
  var F = l(v, 2), ee = C(F, !0), Q = l(F, 2), K = l(Q, 2);
  {
    var I = (a) => {
      var r = Jt(), i = C(r, !0);
      y((h) => {
        var A;
        r.disabled = h, _(i, e(J) ? "Saving…" : (A = b()) != null && A.id ? "Save gallery" : "Create gallery");
      }, [() => {
        var h;
        return e($) || e(V) || !e(se).trim() || !e(k).length || !!((h = b()) != null && h.id) && !e(de);
      }]), o(a, r);
    };
    f(K, (a) => {
      e(ie) || a(I);
    });
  }
  var Y = l(Je, 2);
  {
    var fe = (a) => {
      var r = Xt(), i = u(r), h = C(i), A = l(i);
      Xe(A, 21, () => b().usages, Ga, (N, B) => {
        var ae = Qt(), ke = u(ae);
        {
          var ua = (j) => {
            var ne = Vt(), ue = C(ne);
            y((ge) => {
              S(ne, "href", ge), _(ue, `${e(B).title ?? ""} ↗`);
            }, [() => Ka(e(B), n.config)]), o(j, ne);
          }, ca = re(() => Ka(e(B), n.config)), H = (j) => {
            var ne = Wt(), ue = C(ne, !0);
            y(() => _(ue, e(B).title)), o(j, ne);
          };
          f(ke, (j) => {
            e(ca) ? j(ua) : j(H, -1);
          });
        }
        var P = l(ke), U = C(P, !0);
        y((j) => _(U, j), [() => Tt(e(B))]), o(N, ae);
      }), y(() => _(h, `Used in ${b().usageCount ?? b().usages.length ?? ""}
                ${b().usages.length === 1 ? "place" : "places"}`)), o(a, r);
    };
    f(Y, (a) => {
      var r, i;
      (i = (r = b()) == null ? void 0 : r.usages) != null && i.length && a(fe);
    });
  }
  var We = l(ra, 2);
  {
    var Ia = (a) => {
      {
        let r = re(() => Qe - e(k).length);
        kt(a, { get media() {
          return n.media;
        }, get config() {
          return n.config;
        }, kind: "image", onSelectImages: ve, get maxSelection() {
          return e(r);
        }, get excludedIds() {
          return e(ze);
        }, selectionLabel: "Add to gallery", onclose: () => {
          t(ce, !1);
        } });
      }
    };
    f(We, (a) => {
      e(ce) && a(Ia);
    });
  }
  return y(() => {
    var a, r;
    S(ra, "aria-label", (a = b()) != null && a.id ? "Edit gallery" : "Create gallery"), Ke.disabled = e(J), S(Je, "aria-busy", e($)), sa.disabled = e($) || e(ie), S(G, "for", m + "-name"), S(T, "id", m + "-name"), S(D, "for", m + "-layout"), S(E, "id", m + "-layout"), Ue !== (Ue = e(X)) && (E.value = (E.__value = Ue) ?? "", Ya(E, Ue)), _(ia, `${e(k).length ?? ""} / ${Qe}`), be.disabled = e(k).length >= Qe, _(ee, e(de) ? "Unsaved changes" : (r = b()) != null && r.id ? "Saved gallery" : ""), Q.disabled = e(J);
  }), p("click", Ke, () => Le()), va("submit", Je, ba), Ra(T, () => e(se), (a) => t(se, a)), p("change", E, (a) => {
    t(X, a.currentTarget.value, !0);
  }), ot(ye, () => e(Me), (a) => t(Me, a)), p("click", be, () => {
    t(ce, !0);
  }), p("click", Q, () => Le()), o(d, ta), Xa(aa);
}
Wa(["click", "change"]);
var er = c('<p class="gallery-notice" role="status"> </p>'), ar = c('<div class="gallery-error" role="alert"> </div>'), tr = c('<button type="button" class="button">Done</button>'), rr = c('<button type="button" class="button">Use this gallery</button>'), lr = c('<div class="gallery-use-created"><!><button type="button" class="gallery-text-button">Insert an independent copy</button><p class="gallery-note"> </p></div>'), nr = c("<!> <!> <!> <!>", 1), sr = c('<button type="button"> </button>'), ir = c('<div class="galleries-status" role="group" aria-label="Gallery status"></div>'), or = c('<button type="button" class="button button-secondary button-small">Retry opening gallery</button> <button type="button" class="button button-secondary button-small">Browse galleries</button>', 1), ur = c('<button type="button" class="button button-secondary button-small">Retry loading galleries</button>'), cr = c('<div class="gallery-error" role="alert"><p> </p><!></div>'), dr = c('<p class="gallery-loading" role="status">Opening gallery…</p>'), vr = c('<p class="gallery-loading" role="status">Loading galleries…</p>'), gr = c('<button type="button" class="button">Create your first gallery</button>'), yr = c('<div class="galleries-empty"><span aria-hidden="true">▧</span><h3> </h3><p> </p><!></div>'), br = c('<img alt="" loading="lazy" decoding="async"/>'), fr = c('<span class="gallery-cover-empty" aria-hidden="true">▧</span>'), hr = c('<li><button type="button"><span class="gallery-contact-sheet"><!><!></span> <span class="galleries-card-copy"><strong> </strong><span> </span><small> </small></span></button></li>'), pr = c('<aside class="gallery-selection"><h3> </h3><p> </p><p class="gallery-note">This gallery stays linked. Changes saved in Media appear in every linked placement.</p><button type="button" class="button"> </button><button type="button" class="gallery-text-button">Insert an independent copy</button></aside>'), _r = c('<button type="button" class="button button-secondary button-small"> </button>'), mr = c('<footer class="galleries-pagination"><span> </span><!></footer>'), kr = c('<header class="galleries-heading"><div><!><p class="gallery-note"> </p></div><button type="button" class="button button-small">Create gallery</button></header> <div class="galleries-toolbar"><!> <label class="galleries-search"><span class="sr-only">Search galleries</span><input type="search" placeholder="Search galleries"/></label></div> <!> <!> <!> <!> <div class="galleries-browser"><ul class="galleries-grid" aria-label="Saved galleries"></ul> <!></div> <!>', 1), xr = c("<div><!></div>");
function Er(d, n) {
  Qa(n, !0);
  let m = te(n, "initialGalleryId", 3, null), b = te(n, "initialGalleryDraft", 3, null), we = te(n, "initialSearch", 3, ""), he = te(n, "initialStatus", 3, "active"), R = te(n, "selecting", 3, !1), je = te(n, "onselect", 3, null), Be = te(n, "onclose", 3, () => {
  }), Ae = te(n, "oneditingchange", 3, () => {
  }), pe = te(n, "onchanged", 3, () => {
  }), Ze = te(n, "onlocationchange", 3, null);
  const Re = ga(() => b() ? $a(b()) : null), se = new ja(), k = new ja();
  let X = w([]), De = w(0), Me = w(0), Z = w(Ie(ga(() => we()))), ce = w(Ie(ga(() => he()))), J = w(Ie(ga(() => m()))), $ = w(null), z = w(!1), V = w(null);
  const L = re(() => e(V) !== null);
  let M = w(""), x = w(null), Ee = w(!!Re), ie = w(Re), Se = w(!1), de = w(void 0), O = w(null), Ce = w(""), ze = w(void 0), Le, ve = !1;
  const Te = re(() => e(Ee) || !!e(x)), $e = re(() => {
    var s;
    return R() && !!m() && ((s = e(x)) == null ? void 0 : s.id) === m();
  });
  Ba(() => {
    Ae()(e(Te));
  }), Ba(() => {
    var s, G;
    (G = Ze()) == null || G({ gallery: ((s = e(x)) == null ? void 0 : s.id) ?? e(J), search: e(Z), status: e(ce) });
  });
  function ba(s = Be()) {
    e(L) && (k.cancel(), t(V, null)), e(Te) && e(de) ? e(de).requestCancel(s) : s == null || s();
  }
  async function _e(s = !0) {
    clearTimeout(Le), t(z, !0), t(M, ""), t($, null), e(Te) || t(J, null);
    const G = s ? 0 : e(Me);
    s && (t(X, []), t(De, 0), t(Me, 0), t(O, null));
    try {
      const T = await se.run((E) => n.media.galleries({ search: e(Z).trim(), status: e(ce), offset: G, limit: 24 }, { signal: E }));
      if (T.stale || ve) return;
      const D = T.value;
      t(X, s ? D.items : _t(e(X), D.items)), t(De, D.total, !0), t(Me, D.offset + D.items.length), t(z, !1);
    } catch (T) {
      ve || (t(M, T.message || "Galleries could not be loaded.", !0), t(z, !1));
    }
  }
  function ea(s) {
    return t(V, k.run((G) => n.media.gallery(s, { signal: G }))), e(V);
  }
  async function aa(s, G = !1) {
    var D;
    if (e(L)) return;
    if (R() && !G) {
      t(O, s);
      return;
    }
    const T = ea(s.id);
    t(M, ""), t(Ce, ""), t($, null);
    try {
      const E = await T;
      if (E.stale || ve) return;
      t(x, E.value), t(Ee, !1), t(J, E.value.id, !0), await za(), (D = e(ze)) == null || D.focus();
    } catch (E) {
      ve || (t($, s.id, !0), t(M, E.status === 404 ? "This gallery is no longer in the library." : "This gallery could not be opened.", !0));
    } finally {
      e(V) === T && t(V, null);
    }
  }
  async function ta() {
    var s;
    k.cancel(), t(V, null), t(x, null), t(Ee, !1), t(ie, null), t(Ce, ""), t(J, null), await _e(!0), await za(), (s = e(ze)) == null || s.focus();
  }
  async function ra(s) {
    var D;
    const G = e(x), T = (D = e(x)) != null && D.id ? await n.media.updateGallery(e(x).id, s) : await n.media.createGallery(s);
    if (!(ve || !e(Te) || e(x) !== G))
      return t(x, T), t(Ee, !1), t(O, T), t(Ce, "Gallery saved."), pe()(T), T;
  }
  async function la(s, G = !1) {
    const T = G ? await n.media.restoreGallery(s.id, s.version) : await n.media.archiveGallery(s.id, s.version);
    if (!(ve || e(x) !== s))
      return t(x, T), t(Ce, G ? "Gallery restored." : "Gallery archived. Existing pages keep displaying it.", !0), T;
  }
  async function fa() {
    var T;
    if (!((T = e(x)) != null && T.id) || e(L)) return;
    const s = e(x), G = ea(s.id);
    t(M, "");
    try {
      const D = await G;
      if (D.stale || ve || e(x) !== s) return;
      t(x, D.value), t(Ce, "Latest gallery loaded.");
    } catch (D) {
      !ve && e(x) === s && t(M, D.message || "The latest gallery could not be loaded. Your edits are still here.", !0);
    } finally {
      e(V) === G && t(V, null);
    }
  }
  async function Ke(s) {
    !e(x) || e(Se) || e(L) || (t(O, e(x)), await na(s));
  }
  function Aa(s) {
    t(Z, s.currentTarget.value, !0), se.cancel(), t(z, !0), clearTimeout(Le), Le = setTimeout(() => _e(!0), 250);
  }
  async function na(s = !0) {
    var D;
    if (!e(O) || e(L)) return;
    const G = e(O), T = ea(G.id);
    t(M, "");
    try {
      const E = await T;
      if (E.stale || ve || G !== e(O) || e(Te) && e(Se)) return;
      if (s && E.value.archived) {
        t(O, null), await _e(!0), t(M, "This gallery was archived. Choose another gallery.");
        return;
      }
      await ((D = je()) == null ? void 0 : D(E.value, { linked: s }));
    } catch (E) {
      ve || t(M, E.message || "This gallery could not be selected.", !0);
    } finally {
      e(V) === T && t(V, null);
    }
  }
  function ha() {
    t(Ee, !0), t(x, null), t(ie, null), t(Ce, ""), t(M, ""), t(J, null);
  }
  Va(() => (m() ? aa({ id: m() }, !0) : Re || _e(!0), () => {
    ve = !0, clearTimeout(Le), se.cancel(), k.cancel();
  }));
  var pa = { requestClose: ba }, He = xr();
  let _a;
  var Da = u(He);
  {
    var Je = (s) => {
      var G = nr(), T = ya(G);
      {
        var D = (W) => {
          var oe = er(), ye = C(oe, !0);
          y(() => _(ye, e(Ce))), o(W, oe);
        };
        f(T, (W) => {
          e(Ce) && W(D);
        });
      }
      var E = l(T, 2);
      {
        var Pe = (W) => {
          var oe = ar(), ye = C(oe, !0);
          y(() => _(ye, e(M))), o(W, oe);
        };
        f(E, (W) => {
          e(M) && W(Pe);
        });
      }
      var Oe = l(E, 2);
      xt(Oe, () => e(x) ? e(x).id + ":" + e(x).version : "new", (W) => {
        {
          let oe = re(() => e(x) || e(ie)), ye = re(() => R() ? 2 : 1), Ge = re(() => R() ? null : (le) => la(le));
          Na($t(W, { get gallery() {
            return e(oe);
          }, get pending() {
            return e(L);
          }, get media() {
            return n.media;
          }, get config() {
            return n.config;
          }, get headingLevel() {
            return e(ye);
          }, onsave: ra, get onarchive() {
            return e(Ge);
          }, onrestore: (le) => la(le, !0), onreload: fa, oncancel: ta, ondirtychange: (le) => {
            t(Se, le, !0);
          } }), (le) => t(de, le, !0), () => e(de));
        }
      });
      var Ue = l(Oe, 2);
      {
        var qe = (W) => {
          var oe = lr(), ye = u(oe);
          {
            var Ge = (be) => {
              var me = tr();
              y(() => me.disabled = e(L)), p("click", me, () => ba(Be())), o(be, me);
            }, le = (be) => {
              var me = rr();
              y(() => me.disabled = e(Se) || e(L)), p("click", me, () => Ke(!0)), o(be, me);
            };
            f(ye, (be) => {
              e($e) ? be(Ge) : e(x).archived || be(le, 1);
            });
          }
          var Fe = l(ye), Ve = l(Fe), ia = C(Ve, !0);
          y(() => {
            Fe.disabled = e(Se) || e(L), _(ia, e(Se) ? e($e) ? "Save your gallery changes, or discard them when you finish." : "Save gallery changes before inserting." : e($e) ? "This page stays linked. Saved gallery changes appear everywhere it is used." : e(x).archived ? "An independent copy can be edited on this page without restoring the shared gallery." : "Use a linked gallery, or a copy you can edit only on this page.");
          }), p("click", Fe, () => Ke(!1)), o(W, oe);
        };
        f(Ue, (W) => {
          R() && e(x) && W(qe);
        });
      }
      o(s, G);
    }, sa = (s) => {
      var G = kr(), T = ya(G), D = u(T), E = u(D);
      Za(E, () => R() ? "h2" : "h1", !1, (g, v) => {
        Na(g, (F) => t(ze, F, !0), () => e(ze)), Ha(g, () => ({ tabindex: "-1" }));
        var q = Ja();
        y(() => _(q, R() ? "Choose a gallery" : "Galleries")), o(v, q);
      });
      var Pe = l(E), Oe = C(Pe, !0), Ue = l(D), qe = l(T, 2), W = u(qe);
      {
        var oe = (g) => {
          var v = ir();
          Xe(v, 20, () => [["active", "Active"], ["archived", "Archived"]], Ga, (q, F) => {
            var ee = re(() => mt(F, 2));
            let Q = () => e(ee)[0], K = () => e(ee)[1];
            var I = sr(), Y = C(I, !0);
            y(() => {
              S(I, "aria-pressed", e(ce) === Q()), I.disabled = e(L), _(Y, K());
            }), p("click", I, () => {
              t(ce, Q(), !0), _e(!0);
            }), o(q, I);
          }), o(g, v);
        };
        f(W, (g) => {
          R() || g(oe);
        });
      }
      var ye = l(W, 2), Ge = l(u(ye)), le = l(qe, 2);
      {
        var Fe = (g) => {
          var v = cr(), q = u(v), F = C(q, !0), ee = l(q);
          {
            var Q = (I) => {
              var Y = or(), fe = ya(Y), We = l(fe, 2);
              p("click", fe, () => aa({ id: e($) }, !0)), p("click", We, ta), o(I, Y);
            }, K = (I) => {
              var Y = ur();
              p("click", Y, () => _e(!0)), o(I, Y);
            };
            f(ee, (I) => {
              e($) ? I(Q) : I(K, -1);
            });
          }
          y(() => _(F, e(M))), o(g, v);
        };
        f(le, (g) => {
          e(M) && g(Fe);
        });
      }
      var Ve = l(le, 2);
      {
        var ia = (g) => {
          var v = dr();
          o(g, v);
        };
        f(Ve, (g) => {
          e(L) && !e(X).length && g(ia);
        });
      }
      var be = l(Ve, 2);
      {
        var me = (g) => {
          var v = vr();
          o(g, v);
        };
        f(be, (g) => {
          e(z) && !e(X).length && g(me);
        });
      }
      var ma = l(be, 2);
      {
        var Ea = (g) => {
          var v = yr(), q = l(u(v)), F = C(q, !0), ee = l(q), Q = C(ee, !0), K = l(ee);
          {
            var I = (Y) => {
              var fe = gr();
              p("click", fe, ha), o(Y, fe);
            };
            f(K, (Y) => {
              !e(Z) && e(ce) === "active" && Y(I);
            });
          }
          y(() => {
            _(F, e(Z) ? "No matching galleries" : e(ce) === "archived" ? "No archived galleries" : "Your first gallery starts here"), _(Q, e(Z) ? "Try a different name." : e(ce) === "archived" ? "Archived galleries keep working on existing pages." : "Choose images, arrange them once, then reuse the gallery on any page or post.");
          }), o(g, v);
        };
        f(ma, (g) => {
          !e(z) && !e(L) && !e(M) && !e(X).length && g(Ea);
        });
      }
      var oa = l(ma, 2), ka = u(oa);
      Xe(ka, 21, () => e(X), (g) => g.id, (g, v) => {
        var q = hr(), F = u(q);
        let ee;
        var Q = u(F), K = u(Q);
        Xe(K, 17, () => (e(v).images || []).slice(0, 4), Ga, (A, N) => {
          var B = br();
          y((ae) => S(B, "src", ae), [() => Pa(e(N), n.config)]), o(A, B);
        });
        var I = l(K);
        {
          var Y = (A) => {
            var N = fr();
            o(A, N);
          };
          f(I, (A) => {
            (e(v).images || []).length || A(Y);
          });
        }
        var fe = l(Q, 2), We = u(fe), Ia = C(We, !0), a = l(We), r = C(a), i = l(a), h = C(i);
        y((A) => {
          var N, B, ae, ke;
          ee = Ma(F, 1, "galleries-card", null, ee, { "is-selected": ((N = e(O)) == null ? void 0 : N.id) === e(v).id }), S(F, "aria-label", (R() ? "Choose " : "Edit ") + e(v).name), S(F, "aria-pressed", R() ? ((B = e(O)) == null ? void 0 : B.id) === e(v).id : void 0), F.disabled = e(L), S(Q, "data-count", A), _(Ia, e(v).name), _(r, `${e(v).imageCount ?? ((ae = e(v).images) == null ? void 0 : ae.length) ?? 0 ?? ""}
                                    ${(e(v).imageCount ?? ((ke = e(v).images) == null ? void 0 : ke.length) ?? 0) === 1 ? "image" : "images"} · ${e(v).layout === "slideshow" ? "Slideshow" : "Grid"}`), _(h, `${e(v).usageCount ? "Used in " + e(v).usageCount + " " + (e(v).usageCount === 1 ? "place" : "places") : "Not placed yet"}${e(v).archived ? " · Archived" : ""}`);
        }, [() => Math.min(4, (e(v).images || []).length)]), p("click", F, () => aa(e(v))), o(g, q);
      });
      var xa = l(ka, 2);
      {
        var La = (g) => {
          var v = pr(), q = u(v), F = C(q, !0), ee = l(q), Q = C(ee), K = l(ee, 2), I = C(K, !0), Y = l(K);
          y(() => {
            var fe;
            _(F, e(O).name), _(Q, `${e(O).imageCount ?? ((fe = e(O).images) == null ? void 0 : fe.length) ?? 0 ?? ""} images · ${e(O).layout === "slideshow" ? "Slideshow" : "Image grid"}`), K.disabled = e(L), _(I, e(L) ? "Opening…" : "Use gallery"), Y.disabled = e(L);
          }), p("click", K, () => na(!0)), p("click", Y, () => na(!1)), o(g, v);
        };
        f(xa, (g) => {
          R() && e(O) && g(La);
        });
      }
      var wa = l(oa, 2);
      {
        var Ua = (g) => {
          var v = mr(), q = u(v), F = C(q), ee = l(q);
          {
            var Q = (K) => {
              var I = _r(), Y = C(I, !0);
              y(() => {
                I.disabled = e(z) || e(L), _(Y, e(z) ? "Loading…" : "Load more galleries");
              }), p("click", I, () => _e(!1)), o(K, I);
            };
            f(ee, (K) => {
              e(Me) < e(De) && K(Q);
            });
          }
          y(() => _(F, `${e(X).length ?? ""} of ${e(De) ?? ""} galleries`)), o(g, v);
        };
        f(wa, (g) => {
          e(X).length && g(Ua);
        });
      }
      y(() => {
        _(Oe, R() ? "Reuse a saved gallery. Later gallery updates appear wherever it is linked." : "Named image galleries to reuse across your site. Collections organize files; galleries are ready to display."), Ue.disabled = e(L), it(Ge, e(Z));
      }), p("click", Ue, ha), p("input", Ge, Aa), p("keydown", Ge, (g) => {
        g.key === "Enter" && (g.preventDefault(), _e(!0));
      }), o(s, G);
    };
    f(Da, (s) => {
      e(Te) ? s(Je) : s(sa, -1);
    });
  }
  return y(() => {
    _a = Ma(He, 1, "galleries-workspace", null, _a, { "is-selecting": R() }), S(He, "aria-busy", e(z) || e(L));
  }), o(d, He), Xa(pa);
}
Wa(["click", "input", "keydown"]);
export {
  Er as G,
  St as a,
  Dr as g,
  Oa as i,
  Ct as r
};
