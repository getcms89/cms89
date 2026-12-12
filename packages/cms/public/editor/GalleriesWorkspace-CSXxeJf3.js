import { B as at, l as tt, p as rt, i as _, a as Pa, s as w, h as Oa, c as i, d as Ia, k as lt, f as d, m as ja, t as za, e as nt } from "./disclose-version-DnKMrAoz.js";
import { o as Ka, a as Ua, c as st, b as Ra } from "./index-client-CjBQG26g.js";
import { x as it, E as ot, A as ut, B as dt, C as ct, t as vt, N as gt, D as yt, F as bt, G as ft, d as Ha, p as Ja, a as ca, j as k, m as Ae, u as Ma, g as e, l as va, s as l, c as o, e as b, f as m, h as p, n as da, b as t, i as Va, k as ce, o as S, L as qa, H as ht, q as Fa, y as _t } from "./main-_ERURwQ8.js";
import { M as pt, k as mt } from "./MediaLibrary-CefCqSMI.js";
import { e as He, i as Ca } from "./each-Bpu6Cb45.js";
import { p as ee } from "./props-BGxWWuyw.js";
let kt = !1;
function Wa(y, s, L, C, Je, Ve) {
  var I = null, We = y, Le = new at(We, !1);
  it(() => {
    const ae = s() || null;
    var Qe = ae === "svg" ? gt : void 0;
    if (ae === null) {
      Le.ensure(null, null);
      return;
    }
    return Le.ensure(ae, (Pe) => {
      if (ae) {
        var ye = kt;
        if (I = ut(ae, Qe), tt(I, I), C) {
          var f = null, ne = I.appendChild(dt());
          C(I, ne), f == null || f.remove();
        }
        ct.nodes.end = I, ye || Pe.before(I);
      }
    }), () => {
    };
  }, ot), vt(() => {
  });
}
function Qa(y) {
  return { src: y.src, alt: typeof y.alt == "string" ? y.alt : "", caption: typeof y.caption == "string" ? y.caption : "" };
}
function Cr(y) {
  if (!Array.isArray(y) || !y.length || y.length > 20 || y.some((s) => ft(s) !== "image" || s.archived))
    throw new Error("Choose 1 to 20 active images to create a gallery.");
  return { name: "", images: y.map(Qa), layout: "grid", columns: 3, lightbox: !0 };
}
function Na(y, s = {}) {
  if (y.thumbnailSrc) return y.thumbnailSrc;
  const L = yt(y.src);
  return L && s.mediaThumbnailUrl ? bt(s.mediaThumbnailUrl, L) : y.src;
}
const Sa = 20;
function Xa(y = {}) {
  return { name: y.name || "", images: (y.images || []).map(({ src: s, alt: L = "", caption: C = "" }) => ({ src: s, alt: L, caption: C })), layout: y.layout || "grid", columns: y.columns || 3, lightbox: y.lightbox ?? !0 };
}
function Ya(y, s) {
  const L = y.type === "page" ? s.pageEditUrl : y.type === "post" ? s.postEditUrl : y.type === "pattern" ? s.patternEditUrl : y.type === "theme" ? s.themeAreasUrl : null;
  return L ? L.replace("{id}", encodeURIComponent(y.id)) : null;
}
function xt(y) {
  return ({ page: "Page", post: "Post", pattern: "Pattern", theme: "Theme area" }[y.type] || "Content") + " · " + (y.published ? y.draft ? "Draft and live" : "Live" : "Draft");
}
var wt = d('<span class="badge"> </span>'), St = d('<button class="button button-small button-secondary" type="button"> </button>'), Ct = d('<div class="gallery-notice" role="status"><span>This gallery is archived. Existing pages keep displaying it.</span><!></div>'), Tt = d('<p class="gallery-notice"> </p>'), Gt = d('<p class="gallery-note">Save a named gallery to reuse across pages and posts. Its images stay in your media library.</p>'), At = d('<label>Columns<select aria-label="Columns"><option>2 columns</option><option>3 columns</option><option>4 columns</option></select></label>'), Dt = d('<span class="gallery-image-has-text" title="Has a caption" aria-label="Has a caption">≡</span>'), Et = d('<li><button type="button" class="gallery-image-select"><img alt="" loading="lazy" decoding="async"/><span class="gallery-image-number"> </span><!></button> <div class="gallery-image-actions"><button type="button" class="gallery-drag">⠿</button> <button type="button">←</button> <button type="button">→</button> <button type="button" class="danger-text">×</button></div></li>'), Lt = d('<aside class="gallery-image-inspector" aria-label="Selected image text"><h3> </h3> <label>Alternative text<input maxlength="500" placeholder="Describe what matters in the image"/></label> <p class="gallery-note">Leave empty for a decorative image.</p> <label>Caption<textarea rows="3" maxlength="1000" placeholder="Optional context below this image"></textarea></label> <p class="gallery-note">This text is shared wherever the gallery is used.</p></aside>'), Ut = d("<figcaption> </figcaption>"), It = d('<figure><img loading="lazy" decoding="async"/><!></figure>'), Rt = d('<p class="gallery-note"> </p>'), Mt = d('<div class="gallery-edit-content"><ol class="gallery-image-order" aria-label="Gallery image order"></ol> <!></div> <details class="gallery-layout-preview"><summary>Preview layout</summary><div class="gallery-preview-images"></div><!><p class="gallery-note">Your theme styles the gallery on the website.</p></details>', 1), Nt = d('<div class="galleries-empty"><span aria-hidden="true">▧</span><h3>Start with your images</h3><p>Choose reusable images from the library or upload new ones.</p><button class="button button-secondary" type="button">Choose images</button></div>'), Bt = d('<button class="button button-secondary button-small" type="button">Reload latest</button>'), Pt = d('<div><button class="button button-secondary button-small" type="button">Download draft</button><!></div>'), Ot = d('<div class="gallery-error" role="alert"><p> </p><!></div>'), qt = d('<div class="gallery-discard" role="alert"><strong>Discard unsaved changes?</strong><p>Your saved gallery will stay as it is.</p><div><button class="button button-secondary button-small" type="button">Keep editing</button><button class="button button-small" type="button">Discard changes</button></div></div>'), Ft = d('<div class="gallery-discard" role="alert"><strong>Archive this gallery?</strong><p>It will be hidden from the gallery picker. Existing pages and images stay in place.</p><div><button class="button button-secondary button-small" type="button">Keep gallery</button><button class="button button-small" type="button">Archive gallery</button></div></div>'), Yt = d('<button class="gallery-text-button" type="button">Archive</button>'), jt = d('<button class="button" type="submit"> </button>'), zt = d('<a target="_blank" rel="noopener noreferrer"> </a>'), Kt = d("<strong> </strong>"), Ht = d("<li><!><small> </small></li>"), Jt = d('<details class="gallery-usages"><summary> </summary><ul></ul></details>'), Vt = d('<section class="gallery-editor"><header class="gallery-editor-heading"><div><button type="button" class="gallery-back">← Galleries</button><!></div> <!></header> <!> <form><fieldset class="gallery-fields"><div class="gallery-editor-basics"><label class="gallery-name">Gallery name<input maxlength="120" required="" placeholder="For example, A weekend in Paris"/></label> <label>Layout<select aria-label="Layout"><option>Image grid</option><option>Slideshow</option></select></label> <!> <label class="gallery-choice"><input type="checkbox"/> Enlarge on click</label></div> <div class="gallery-images-heading"><div><h3>Images <span> </span></h3><p class="gallery-note">Drag a handle or use the arrows to arrange images. Select an image to edit its text.</p></div><button class="button button-secondary button-small" type="button">Add images</button></div> <!></fieldset> <!> <!> <!> <footer class="gallery-editor-footer"><!> <span> </span> <button class="button button-secondary" type="button">Back to galleries</button> <!></footer></form> <!></section> <!>', 1);
function Wt(y, s) {
  const L = rt();
  Ja(s, !0);
  let C = ee(s, "gallery", 3, null), Je = ee(s, "onarchive", 3, null), Ve = ee(s, "onrestore", 3, null), I = ee(s, "onreload", 3, null), We = ee(s, "headingLevel", 3, 2), Le = ee(s, "ondirtychange", 3, () => {
  });
  const ae = ca(() => Xa(C() || {})), Qe = JSON.stringify(ae);
  let Pe = 0, ye = k(Ae(ae.name)), f = k(Ae(ae.images.map((a) => ({ ...a, key: String(Pe++) })))), ne = k(Ae(ae.layout)), se = k(Ae(ae.columns)), De = k(Ae(ae.lightbox)), ie = k(Ae(ae.images.length ? "0" : null)), ve = k(!1), T = k(!1), te = k(""), be = k(!1), X = k(null), G = k(null), q = k(!1), D = k(void 0);
  const Z = ce(() => {
    var a;
    return ((a = C()) == null ? void 0 : a.archived) === !0;
  }), Ue = ce(() => ({ name: e(ye), images: e(f).map(({ src: a, alt: r, caption: n }) => ({ src: a, alt: r, caption: n })), layout: e(ne), columns: e(se), lightbox: e(De) })), oe = ce(() => JSON.stringify(e(Ue)) !== Qe), xe = ce(() => e(f).find((a) => a.key === e(ie)) || null), $ = ce(() => e(f).findIndex((a) => a.key === e(ie))), we = ce(() => e(f).map((a) => a.src.split("/").at(-1)));
  Ma(() => {
    Le()(e(oe));
  }), Ka(() => {
    var r;
    (r = e(D)) == null || r.focus();
    const a = (n) => {
      e(oe) && (n.preventDefault(), n.returnValue = "");
    };
    return window.addEventListener("beforeunload", a), () => window.removeEventListener("beforeunload", a);
  });
  function Te(a = s.oncancel) {
    return e(T) ? !1 : e(oe) ? (t(G, a, !0), !1) : (a == null || a(), !0);
  }
  function Oe(a) {
    var g;
    const r = new Set(e(f).map((h) => h.src)), n = a.filter((h) => !r.has(h.src)).slice(0, Sa - e(f).length).map((h) => ({ ...Qa(h), key: String(Pe++) }));
    t(f, [...e(f), ...n], !0), t(ie, ((g = n[0]) == null ? void 0 : g.key) ?? e(ie), !0), t(ve, !1), t(te, "");
  }
  function J(a, r) {
    if (e(T) || e(Z) || a === r || r < 0 || r >= e(f).length) return;
    const n = [...e(f)], [g] = n.splice(a, 1);
    n.splice(r, 0, g), t(f, n, !0);
  }
  function qe(a) {
    var n;
    const r = e(f).findIndex((g) => g.key === a.key);
    t(f, e(f).filter((g) => g.key !== a.key), !0), e(ie) === a.key && t(ie, ((n = e(f)[Math.min(r, e(f).length - 1)]) == null ? void 0 : n.key) ?? null, !0);
  }
  async function Xe(a) {
    var r;
    if (a.preventDefault(), !(e(T) || e(Z) || e(be))) {
      if (!e(ye).trim()) {
        t(te, "Give this gallery a name.");
        return;
      }
      if (!e(f).length) {
        t(te, "Add at least one image.");
        return;
      }
      t(T, !0), t(te, "");
      try {
        await s.onsave({ ...e(Ue), name: e(ye).trim(), ...(r = C()) != null && r.id ? { version: C().version } : {} });
      } catch (n) {
        t(be, n.status === 409), t(te, e(be) ? "This gallery changed elsewhere. Your edits are still here. Reload the latest version before saving again." : n.message || "The gallery could not be saved. Your edits are still here.", !0);
      } finally {
        t(T, !1);
      }
    }
  }
  async function Ze() {
    var a, r;
    if (!(e(T) || e(oe))) {
      t(T, !0), t(te, "");
      try {
        await (e(Z) ? (a = Ve()) == null ? void 0 : a(C()) : (r = Je()) == null ? void 0 : r(C())), t(q, !1);
      } catch (n) {
        t(be, n.status === 409), t(te, n.message || "The gallery could not be updated.", !0);
      } finally {
        t(T, !1);
      }
    }
  }
  function Se() {
    const a = URL.createObjectURL(new Blob([JSON.stringify(e(Ue), null, 2)], { type: "application/json" })), r = document.createElement("a");
    r.href = a, r.download = "gallery-draft.json", r.click(), setTimeout(() => URL.revokeObjectURL(a), 1e3);
  }
  var $e = { requestCancel: Te }, ea = Vt(), aa = va(ea), ta = o(aa), ga = o(ta), Fe = o(ga), Ta = l(Fe);
  Wa(Ta, () => We() === 1 ? "h1" : "h2", !1, (a, r) => {
    Ra(a, (g) => t(D, g, !0), () => e(D)), ja(a, () => ({ tabindex: "-1" }));
    var n = za();
    b(() => {
      var g;
      return m(n, (g = C()) != null && g.id ? "Edit gallery" : "Create a gallery");
    }), i(r, n);
  });
  var ra = l(ga, 2);
  {
    var ya = (a) => {
      var r = wt(), n = S(r, !0);
      b(() => m(n, e(Z) ? "Archived" : "Shared gallery")), i(a, r);
    };
    _(ra, (a) => {
      var r;
      (r = C()) != null && r.id && a(ya);
    });
  }
  var ba = l(ta, 2);
  {
    var Ye = (a) => {
      var r = Ct(), n = l(o(r));
      {
        var g = (h) => {
          var R = St(), M = S(R, !0);
          b(() => {
            R.disabled = e(T), m(M, e(T) ? "Restoring…" : "Restore gallery");
          }), p("click", R, Ze), i(h, R);
        };
        _(n, (h) => {
          Ve() && h(g);
        });
      }
      i(a, r);
    }, fa = (a) => {
      var r = Tt(), n = S(r);
      b(() => m(n, `Saving updates this gallery in ${C().publishedUsageCount ?? ""} live ${C().publishedUsageCount === 1 ? "place" : "places"}.`)), i(a, r);
    }, Ga = (a) => {
      var r = Gt();
      i(a, r);
    };
    _(ba, (a) => {
      var r;
      e(Z) ? a(Ye) : (r = C()) != null && r.publishedUsageCount ? a(fa, 1) : a(Ga, -1);
    });
  }
  var je = l(ba, 2), la = o(je), u = o(la), x = o(u), A = l(o(x)), B = l(x, 2), V = l(o(B)), Ie = o(V);
  Ie.value = Ie.__value = "grid";
  var Re = l(Ie);
  Re.value = Re.__value = "slideshow";
  var Ge;
  Pa(V);
  var Me = l(B, 2);
  {
    var K = (a) => {
      var r = At(), n = l(o(r)), g = o(n);
      g.value = g.__value = 2;
      var h = l(g);
      h.value = h.__value = 3;
      var R = l(h);
      R.value = R.__value = 4;
      var M;
      Pa(n), b(() => {
        w(r, "for", L + "-columns"), w(n, "id", L + "-columns"), M !== (M = e(se)) && (n.value = (n.__value = M) ?? "", Oa(n, M));
      }), p("change", n, (Q) => {
        t(se, Number(Q.currentTarget.value), !0);
      }), i(a, r);
    };
    _(Me, (a) => {
      e(ne) === "grid" && a(K);
    });
  }
  var ue = l(Me, 2), fe = o(ue), Ce = l(u, 2), re = o(Ce), Ne = o(re), ze = l(o(Ne)), na = S(ze), he = l(re), pe = l(Ce, 2);
  {
    var ha = (a) => {
      var r = Mt(), n = va(r), g = o(n);
      He(g, 23, () => e(f), (z) => z.key, (z, N, E) => {
        var Y = Et();
        let le;
        var de = o(Y), ge = o(de), Ee = l(ge), Be = S(Ee, !0), Za = l(Ee);
        {
          var $a = (ke) => {
            var wa = Dt();
            i(ke, wa);
          };
          _(Za, (ke) => {
            e(N).caption && ke($a);
          });
        }
        var et = l(de, 2), ua = o(et), ka = l(ua, 2), xa = l(ka, 2), Ba = l(xa, 2);
        b((ke) => {
          le = Ia(Y, 1, "", null, le, { "is-dragging": e(X) === e(E), "is-selected": e(ie) === e(N).key }), w(de, "aria-label", "Edit text for image " + (e(E) + 1)), w(de, "aria-pressed", e(ie) === e(N).key), w(ge, "src", ke), m(Be, e(E) + 1), w(ua, "draggable", !e(T) && !e(Z)), w(ua, "aria-label", "Drag image " + (e(E) + 1) + " to reorder"), w(ka, "aria-label", "Move image " + (e(E) + 1) + " earlier"), ka.disabled = e(E) === 0, w(xa, "aria-label", "Move image " + (e(E) + 1) + " later"), xa.disabled = e(E) === e(f).length - 1, w(Ba, "aria-label", "Remove image " + (e(E) + 1));
        }, [() => Na(e(N), s.config)]), da("dragover", Y, (ke) => {
          !e(Z) && !e(T) && ke.preventDefault();
        }), da("drop", Y, (ke) => {
          ke.preventDefault(), e(X) !== null && J(e(X), e(E)), t(X, null);
        }), p("click", de, () => {
          t(ie, e(N).key, !0);
        }), da("dragstart", ua, (ke) => {
          var wa;
          t(X, e(E), !0), (wa = ke.dataTransfer) == null || wa.setData("text/plain", String(e(E)));
        }), da("dragend", ua, () => {
          t(X, null);
        }), p("click", ka, () => J(e(E), e(E) - 1)), p("click", xa, () => J(e(E), e(E) + 1)), p("click", Ba, () => qe(e(N))), i(z, Y);
      });
      var h = l(g, 2);
      {
        var R = (z) => {
          var N = Lt(), E = o(N), Y = S(E), le = l(E, 2), de = l(o(le)), ge = l(le, 4), Ee = l(o(ge));
          b(() => {
            m(Y, `Image ${e($) + 1}`), w(le, "for", L + "-alt"), w(de, "id", L + "-alt"), w(ge, "for", L + "-caption"), w(Ee, "id", L + "-caption");
          }), Ua(de, () => e(xe).alt, (Be) => e(xe).alt = Be), Ua(Ee, () => e(xe).caption, (Be) => e(xe).caption = Be), i(z, N);
        };
        _(h, (z) => {
          e(xe) && z(R);
        });
      }
      var M = l(n, 2), Q = l(o(M));
      let me;
      He(Q, 21, () => e(ne) === "slideshow" ? e(f).slice(0, 1) : e(f), Ca, (z, N) => {
        var E = It(), Y = o(E), le = l(Y);
        {
          var de = (ge) => {
            var Ee = Ut(), Be = S(Ee, !0);
            b(() => m(Be, e(N).caption)), i(ge, Ee);
          };
          _(le, (ge) => {
            e(N).caption && ge(de);
          });
        }
        b((ge) => {
          w(Y, "src", ge), w(Y, "alt", e(N).alt);
        }, [() => Na(e(N), s.config)]), i(z, E);
      });
      var ia = l(Q);
      {
        var oa = (z) => {
          var N = Rt(), E = S(N);
          b(() => m(E, `Slide 1 of ${e(f).length ?? ""} · Readers advance manually.`)), i(z, N);
        };
        _(ia, (z) => {
          e(ne) === "slideshow" && z(oa);
        });
      }
      b(() => {
        w(Q, "data-layout", e(ne)), me = lt(Q, "", me, { "--gallery-preview-columns": e(se) });
      }), i(a, r);
    }, Aa = (a) => {
      var r = Nt(), n = l(o(r), 3);
      p("click", n, () => {
        t(ve, !0);
      }), i(a, r);
    };
    _(pe, (a) => {
      e(f).length ? a(ha) : a(Aa, -1);
    });
  }
  var sa = l(la, 2);
  {
    var _a = (a) => {
      var r = Ot(), n = o(r), g = S(n, !0), h = l(n);
      {
        var R = (M) => {
          var Q = Pt(), me = o(Q), ia = l(me);
          {
            var oa = (z) => {
              var N = Bt();
              b(() => N.disabled = e(T)), p("click", N, () => Te(I())), i(z, N);
            };
            _(ia, (z) => {
              I() && z(oa);
            });
          }
          p("click", me, Se), i(M, Q);
        };
        _(h, (M) => {
          e(be) && M(R);
        });
      }
      b(() => m(g, e(te))), i(a, r);
    };
    _(sa, (a) => {
      e(te) && a(_a);
    });
  }
  var pa = l(sa, 2);
  {
    var Da = (a) => {
      var r = qt(), n = l(o(r), 2), g = o(n), h = l(g);
      p("click", g, () => {
        t(G, null);
      }), p("click", h, () => {
        const R = e(G);
        t(G, null), R == null || R();
      }), i(a, r);
    };
    _(pa, (a) => {
      e(G) && a(Da);
    });
  }
  var ma = l(pa, 2);
  {
    var Ea = (a) => {
      var r = Ft(), n = l(o(r), 2), g = o(n), h = l(g);
      b(() => h.disabled = e(T)), p("click", g, () => {
        t(q, !1);
      }), p("click", h, Ze), i(a, r);
    };
    _(ma, (a) => {
      e(q) && a(Ea);
    });
  }
  var v = l(ma, 2), c = o(v);
  {
    var P = (a) => {
      var r = Yt();
      b(() => {
        r.disabled = e(T) || e(oe), w(r, "title", e(oe) ? "Save or discard changes before archiving" : void 0);
      }), p("click", r, () => {
        t(q, !0);
      }), i(a, r);
    };
    _(c, (a) => {
      var r;
      (r = C()) != null && r.id && !e(Z) && Je() && a(P);
    });
  }
  var O = l(c, 2), W = S(O, !0), H = l(O, 2), j = l(H, 2);
  {
    var U = (a) => {
      var r = jt(), n = S(r, !0);
      b((g) => {
        var h;
        r.disabled = g, m(n, e(T) ? "Saving…" : (h = C()) != null && h.id ? "Save gallery" : "Create gallery");
      }, [() => {
        var g;
        return e(T) || e(be) || !e(ye).trim() || !e(f).length || !!((g = C()) != null && g.id) && !e(oe);
      }]), i(a, r);
    };
    _(j, (a) => {
      e(Z) || a(U);
    });
  }
  var F = l(je, 2);
  {
    var _e = (a) => {
      var r = Jt(), n = o(r), g = S(n), h = l(n);
      He(h, 21, () => C().usages, Ca, (R, M) => {
        var Q = Ht(), me = o(Q);
        {
          var ia = (Y) => {
            var le = zt(), de = S(le);
            b((ge) => {
              w(le, "href", ge), m(de, `${e(M).title ?? ""} ↗`);
            }, [() => Ya(e(M), s.config)]), i(Y, le);
          }, oa = ce(() => Ya(e(M), s.config)), z = (Y) => {
            var le = Kt(), de = S(le, !0);
            b(() => m(de, e(M).title)), i(Y, le);
          };
          _(me, (Y) => {
            e(oa) ? Y(ia) : Y(z, -1);
          });
        }
        var N = l(me), E = S(N, !0);
        b((Y) => m(E, Y), [() => xt(e(M))]), i(R, Q);
      }), b(() => m(g, `Used in ${C().usageCount ?? C().usages.length ?? ""}
                ${C().usages.length === 1 ? "place" : "places"}`)), i(a, r);
    };
    _(F, (a) => {
      var r, n;
      (n = (r = C()) == null ? void 0 : r.usages) != null && n.length && a(_e);
    });
  }
  var Ke = l(aa, 2);
  {
    var La = (a) => {
      {
        let r = ce(() => Sa - e(f).length);
        pt(a, { get media() {
          return s.media;
        }, get config() {
          return s.config;
        }, kind: "image", onSelectImages: Oe, get maxSelection() {
          return e(r);
        }, get excludedIds() {
          return e(we);
        }, selectionLabel: "Add to gallery", onclose: () => {
          t(ve, !1);
        } });
      }
    };
    _(Ke, (a) => {
      e(ve) && a(La);
    });
  }
  return b(() => {
    var a, r;
    w(aa, "aria-label", (a = C()) != null && a.id ? "Edit gallery" : "Create gallery"), Fe.disabled = e(T), w(je, "aria-busy", e(T)), la.disabled = e(T) || e(Z), w(x, "for", L + "-name"), w(A, "id", L + "-name"), w(B, "for", L + "-layout"), w(V, "id", L + "-layout"), Ge !== (Ge = e(ne)) && (V.value = (V.__value = Ge) ?? "", Oa(V, Ge)), m(na, `${e(f).length ?? ""} / ${Sa}`), he.disabled = e(f).length >= Sa, m(W, e(oe) ? "Unsaved changes" : (r = C()) != null && r.id ? "Saved gallery" : ""), H.disabled = e(T);
  }), p("click", Fe, () => Te()), da("submit", je, Xe), Ua(A, () => e(ye), (a) => t(ye, a)), p("change", V, (a) => {
    t(ne, a.currentTarget.value, !0);
  }), st(fe, () => e(De), (a) => t(De, a)), p("click", he, () => {
    t(ve, !0);
  }), p("click", H, () => Te()), i(y, ea), Va($e);
}
Ha(["click", "change"]);
var Qt = d('<p class="gallery-notice" role="status"> </p>'), Xt = d('<div class="gallery-error" role="alert"> </div>'), Zt = d('<button type="button" class="button">Done</button>'), $t = d('<button type="button" class="button">Use this gallery</button>'), er = d('<div class="gallery-use-created"><!><button type="button" class="gallery-text-button">Insert an independent copy</button><p class="gallery-note"> </p></div>'), ar = d("<!> <!> <!> <!>", 1), tr = d('<button type="button"> </button>'), rr = d('<div class="galleries-status" role="group" aria-label="Gallery status"></div>'), lr = d('<button type="button" class="button button-secondary button-small">Retry opening gallery</button> <button type="button" class="button button-secondary button-small">Browse galleries</button>', 1), nr = d('<button type="button" class="button button-secondary button-small">Retry loading galleries</button>'), sr = d('<div class="gallery-error" role="alert"><p> </p><!></div>'), ir = d('<p class="gallery-loading" role="status">Opening gallery…</p>'), or = d('<p class="gallery-loading" role="status">Loading galleries…</p>'), ur = d('<button type="button" class="button">Create your first gallery</button>'), dr = d('<div class="galleries-empty"><span aria-hidden="true">▧</span><h3> </h3><p> </p><!></div>'), cr = d('<img alt="" loading="lazy" decoding="async"/>'), vr = d('<span class="gallery-cover-empty" aria-hidden="true">▧</span>'), gr = d('<li><button type="button"><span class="gallery-contact-sheet"><!><!></span> <span class="galleries-card-copy"><strong> </strong><span> </span><small> </small></span></button></li>'), yr = d('<aside class="gallery-selection"><h3> </h3><p> </p><p class="gallery-note">This gallery stays linked. Changes saved in Media appear in every linked placement.</p><button type="button" class="button"> </button><button type="button" class="gallery-text-button">Insert an independent copy</button></aside>'), br = d('<button type="button" class="button button-secondary button-small"> </button>'), fr = d('<footer class="galleries-pagination"><span> </span><!></footer>'), hr = d('<header class="galleries-heading"><div><!><p class="gallery-note"> </p></div><button type="button" class="button button-small">Create gallery</button></header> <div class="galleries-toolbar"><!> <label class="galleries-search"><span class="sr-only">Search galleries</span><input type="search" placeholder="Search galleries"/></label></div> <!> <!> <!> <!> <div class="galleries-browser"><ul class="galleries-grid" aria-label="Saved galleries"></ul> <!></div> <!>', 1), _r = d("<div><!></div>");
function Tr(y, s) {
  Ja(s, !0);
  let L = ee(s, "initialGalleryId", 3, null), C = ee(s, "initialGalleryDraft", 3, null), Je = ee(s, "initialSearch", 3, ""), Ve = ee(s, "initialStatus", 3, "active"), I = ee(s, "selecting", 3, !1), We = ee(s, "onselect", 3, null), Le = ee(s, "onclose", 3, () => {
  }), ae = ee(s, "oneditingchange", 3, () => {
  }), Qe = ee(s, "onchanged", 3, () => {
  }), Pe = ee(s, "onlocationchange", 3, null);
  const ye = ca(() => C() ? Xa(C()) : null), f = new qa(), ne = new qa();
  let se = k([]), De = k(0), ie = k(0), ve = k(Ae(ca(() => Je()))), T = k(Ae(ca(() => Ve()))), te = k(Ae(ca(() => L()))), be = k(null), X = k(!1), G = k(!1), q = k(""), D = k(null), Z = k(!!ye), Ue = k(ye), oe = k(!1), xe = k(void 0), $ = k(null), we = k(""), Te = k(void 0), Oe, J = !1;
  const qe = ce(() => e(Z) || !!e(D)), Xe = ce(() => {
    var u;
    return I() && !!L() && ((u = e(D)) == null ? void 0 : u.id) === L();
  });
  Ma(() => {
    ae()(e(qe));
  }), Ma(() => {
    var u, x;
    (x = Pe()) == null || x({ gallery: ((u = e(D)) == null ? void 0 : u.id) ?? e(te), search: e(ve), status: e(T) });
  });
  function Ze(u = Le()) {
    e(G) && (ne.cancel(), t(G, !1)), e(qe) && e(xe) ? e(xe).requestCancel(u) : u == null || u();
  }
  async function Se(u = !0) {
    clearTimeout(Oe), t(X, !0), t(q, ""), t(be, null), e(qe) || t(te, null);
    const x = u ? 0 : e(ie);
    u && (t(se, []), t(De, 0), t(ie, 0), t($, null));
    try {
      const A = await f.run((V) => s.media.galleries({ search: e(ve).trim(), status: e(T), offset: x, limit: 24 }, { signal: V }));
      if (A.stale || J) return;
      const B = A.value;
      t(se, u ? B.items : ht(e(se), B.items)), t(De, B.total, !0), t(ie, B.offset + B.items.length), t(X, !1);
    } catch (A) {
      J || (t(q, A.message || "Galleries could not be loaded.", !0), t(X, !1));
    }
  }
  async function $e(u, x = !1) {
    var A;
    if (!e(G)) {
      if (I() && !x) {
        t($, u);
        return;
      }
      t(G, !0), t(q, ""), t(we, ""), t(be, null);
      try {
        const B = await ne.run((V) => s.media.gallery(u.id, { signal: V }));
        if (B.stale || J) return;
        t(D, B.value), t(Z, !1), t(te, B.value.id, !0), await Fa(), (A = e(Te)) == null || A.focus();
      } catch (B) {
        J || (t(be, u.id, !0), t(q, B.status === 404 ? "This gallery is no longer in the library." : "This gallery could not be opened.", !0));
      } finally {
        J || t(G, !1);
      }
    }
  }
  async function ea() {
    var u;
    t(D, null), t(Z, !1), t(Ue, null), t(we, ""), t(te, null), await Se(!0), await Fa(), (u = e(Te)) == null || u.focus();
  }
  async function aa(u) {
    var A;
    const x = (A = e(D)) != null && A.id ? await s.media.updateGallery(e(D).id, u) : await s.media.createGallery(u);
    if (!J)
      return t(D, x), t(Z, !1), t($, x), t(we, "Gallery saved."), Qe()(x), x;
  }
  async function ta(u, x = !1) {
    const A = x ? await s.media.restoreGallery(u.id, u.version) : await s.media.archiveGallery(u.id, u.version);
    if (!J)
      return t(D, A), t(we, x ? "Gallery restored." : "Gallery archived. Existing pages keep displaying it.", !0), A;
  }
  async function ga() {
    var u;
    if ((u = e(D)) != null && u.id) {
      t(q, "");
      try {
        const x = await s.media.gallery(e(D).id);
        J || (t(D, x), t(we, "Latest gallery loaded."));
      } catch (x) {
        J || t(q, x.message || "The latest gallery could not be loaded. Your edits are still here.", !0);
      }
    }
  }
  async function Fe(u) {
    !e(D) || e(oe) || e(G) || (t($, e(D)), await ra(u));
  }
  function Ta(u) {
    t(ve, u.currentTarget.value, !0), f.cancel(), t(X, !0), clearTimeout(Oe), Oe = setTimeout(() => Se(!0), 250);
  }
  async function ra(u = !0) {
    var x;
    if (!(!e($) || e(G))) {
      t(G, !0), t(q, "");
      try {
        const A = await ne.run((B) => s.media.gallery(e($).id, { signal: B }));
        if (A.stale || J) return;
        if (u && A.value.archived) {
          t($, null), await Se(!0), t(q, "This gallery was archived. Choose another gallery.");
          return;
        }
        await ((x = We()) == null ? void 0 : x(A.value, { linked: u }));
      } catch (A) {
        J || t(q, A.message || "This gallery could not be selected.", !0);
      } finally {
        J || t(G, !1);
      }
    }
  }
  function ya() {
    t(Z, !0), t(D, null), t(Ue, null), t(we, ""), t(q, ""), t(te, null);
  }
  Ka(() => (L() ? $e({ id: L() }, !0) : ye || Se(!0), () => {
    J = !0, clearTimeout(Oe), f.cancel(), ne.cancel();
  }));
  var ba = { requestClose: Ze }, Ye = _r();
  let fa;
  var Ga = o(Ye);
  {
    var je = (u) => {
      var x = ar(), A = va(x);
      {
        var B = (K) => {
          var ue = Qt(), fe = S(ue, !0);
          b(() => m(fe, e(we))), i(K, ue);
        };
        _(A, (K) => {
          e(we) && K(B);
        });
      }
      var V = l(A, 2);
      {
        var Ie = (K) => {
          var ue = Xt(), fe = S(ue, !0);
          b(() => m(fe, e(q))), i(K, ue);
        };
        _(V, (K) => {
          e(q) && K(Ie);
        });
      }
      var Re = l(V, 2);
      mt(Re, () => e(D) ? e(D).id + ":" + e(D).version : "new", (K) => {
        {
          let ue = ce(() => e(D) || e(Ue)), fe = ce(() => I() ? 2 : 1), Ce = ce(() => I() ? null : (re) => ta(re));
          Ra(Wt(K, { get gallery() {
            return e(ue);
          }, get media() {
            return s.media;
          }, get config() {
            return s.config;
          }, get headingLevel() {
            return e(fe);
          }, onsave: aa, get onarchive() {
            return e(Ce);
          }, onrestore: (re) => ta(re, !0), onreload: ga, oncancel: ea, ondirtychange: (re) => {
            t(oe, re, !0);
          } }), (re) => t(xe, re, !0), () => e(xe));
        }
      });
      var Ge = l(Re, 2);
      {
        var Me = (K) => {
          var ue = er(), fe = o(ue);
          {
            var Ce = (he) => {
              var pe = Zt();
              b(() => pe.disabled = e(G)), p("click", pe, () => Ze(Le())), i(he, pe);
            }, re = (he) => {
              var pe = $t();
              b(() => pe.disabled = e(oe) || e(G)), p("click", pe, () => Fe(!0)), i(he, pe);
            };
            _(fe, (he) => {
              e(Xe) ? he(Ce) : e(D).archived || he(re, 1);
            });
          }
          var Ne = l(fe), ze = l(Ne), na = S(ze, !0);
          b(() => {
            Ne.disabled = e(oe) || e(G), m(na, e(oe) ? e(Xe) ? "Save your gallery changes, or discard them when you finish." : "Save gallery changes before inserting." : e(Xe) ? "This page stays linked. Saved gallery changes appear everywhere it is used." : e(D).archived ? "An independent copy can be edited on this page without restoring the shared gallery." : "Use a linked gallery, or a copy you can edit only on this page.");
          }), p("click", Ne, () => Fe(!1)), i(K, ue);
        };
        _(Ge, (K) => {
          I() && e(D) && K(Me);
        });
      }
      i(u, x);
    }, la = (u) => {
      var x = hr(), A = va(x), B = o(A), V = o(B);
      Wa(V, () => I() ? "h2" : "h1", !1, (v, c) => {
        Ra(v, (O) => t(Te, O, !0), () => e(Te)), ja(v, () => ({ tabindex: "-1" }));
        var P = za();
        b(() => m(P, I() ? "Choose a gallery" : "Galleries")), i(c, P);
      });
      var Ie = l(V), Re = S(Ie, !0), Ge = l(B), Me = l(A, 2), K = o(Me);
      {
        var ue = (v) => {
          var c = rr();
          He(c, 20, () => [["active", "Active"], ["archived", "Archived"]], Ca, (P, O) => {
            var W = ce(() => _t(O, 2));
            let H = () => e(W)[0], j = () => e(W)[1];
            var U = tr(), F = S(U, !0);
            b(() => {
              w(U, "aria-pressed", e(T) === H()), U.disabled = e(G), m(F, j());
            }), p("click", U, () => {
              t(T, H(), !0), Se(!0);
            }), i(P, U);
          }), i(v, c);
        };
        _(K, (v) => {
          I() || v(ue);
        });
      }
      var fe = l(K, 2), Ce = l(o(fe)), re = l(Me, 2);
      {
        var Ne = (v) => {
          var c = sr(), P = o(c), O = S(P, !0), W = l(P);
          {
            var H = (U) => {
              var F = lr(), _e = va(F), Ke = l(_e, 2);
              p("click", _e, () => $e({ id: e(be) }, !0)), p("click", Ke, ea), i(U, F);
            }, j = (U) => {
              var F = nr();
              p("click", F, () => Se(!0)), i(U, F);
            };
            _(W, (U) => {
              e(be) ? U(H) : U(j, -1);
            });
          }
          b(() => m(O, e(q))), i(v, c);
        };
        _(re, (v) => {
          e(q) && v(Ne);
        });
      }
      var ze = l(re, 2);
      {
        var na = (v) => {
          var c = ir();
          i(v, c);
        };
        _(ze, (v) => {
          e(G) && !e(se).length && v(na);
        });
      }
      var he = l(ze, 2);
      {
        var pe = (v) => {
          var c = or();
          i(v, c);
        };
        _(he, (v) => {
          e(X) && !e(se).length && v(pe);
        });
      }
      var ha = l(he, 2);
      {
        var Aa = (v) => {
          var c = dr(), P = l(o(c)), O = S(P, !0), W = l(P), H = S(W, !0), j = l(W);
          {
            var U = (F) => {
              var _e = ur();
              p("click", _e, ya), i(F, _e);
            };
            _(j, (F) => {
              !e(ve) && e(T) === "active" && F(U);
            });
          }
          b(() => {
            m(O, e(ve) ? "No matching galleries" : e(T) === "archived" ? "No archived galleries" : "Your first gallery starts here"), m(H, e(ve) ? "Try a different name." : e(T) === "archived" ? "Archived galleries keep working on existing pages." : "Choose images, arrange them once, then reuse the gallery on any page or post.");
          }), i(v, c);
        };
        _(ha, (v) => {
          !e(X) && !e(G) && !e(q) && !e(se).length && v(Aa);
        });
      }
      var sa = l(ha, 2), _a = o(sa);
      He(_a, 21, () => e(se), (v) => v.id, (v, c) => {
        var P = gr(), O = o(P);
        let W;
        var H = o(O), j = o(H);
        He(j, 17, () => (e(c).images || []).slice(0, 4), Ca, (h, R) => {
          var M = cr();
          b((Q) => w(M, "src", Q), [() => Na(e(R), s.config)]), i(h, M);
        });
        var U = l(j);
        {
          var F = (h) => {
            var R = vr();
            i(h, R);
          };
          _(U, (h) => {
            (e(c).images || []).length || h(F);
          });
        }
        var _e = l(H, 2), Ke = o(_e), La = S(Ke, !0), a = l(Ke), r = S(a), n = l(a), g = S(n);
        b((h) => {
          var R, M, Q, me;
          W = Ia(O, 1, "galleries-card", null, W, { "is-selected": ((R = e($)) == null ? void 0 : R.id) === e(c).id }), w(O, "aria-label", (I() ? "Choose " : "Edit ") + e(c).name), w(O, "aria-pressed", I() ? ((M = e($)) == null ? void 0 : M.id) === e(c).id : void 0), O.disabled = e(G), w(H, "data-count", h), m(La, e(c).name), m(r, `${e(c).imageCount ?? ((Q = e(c).images) == null ? void 0 : Q.length) ?? 0 ?? ""}
                                    ${(e(c).imageCount ?? ((me = e(c).images) == null ? void 0 : me.length) ?? 0) === 1 ? "image" : "images"} · ${e(c).layout === "slideshow" ? "Slideshow" : "Grid"}`), m(g, `${e(c).usageCount ? "Used in " + e(c).usageCount + " " + (e(c).usageCount === 1 ? "place" : "places") : "Not placed yet"}${e(c).archived ? " · Archived" : ""}`);
        }, [() => Math.min(4, (e(c).images || []).length)]), p("click", O, () => $e(e(c))), i(v, P);
      });
      var pa = l(_a, 2);
      {
        var Da = (v) => {
          var c = yr(), P = o(c), O = S(P, !0), W = l(P), H = S(W), j = l(W, 2), U = S(j, !0), F = l(j);
          b(() => {
            var _e;
            m(O, e($).name), m(H, `${e($).imageCount ?? ((_e = e($).images) == null ? void 0 : _e.length) ?? 0 ?? ""} images · ${e($).layout === "slideshow" ? "Slideshow" : "Image grid"}`), j.disabled = e(G), m(U, e(G) ? "Opening…" : "Use gallery"), F.disabled = e(G);
          }), p("click", j, () => ra(!0)), p("click", F, () => ra(!1)), i(v, c);
        };
        _(pa, (v) => {
          I() && e($) && v(Da);
        });
      }
      var ma = l(sa, 2);
      {
        var Ea = (v) => {
          var c = fr(), P = o(c), O = S(P), W = l(P);
          {
            var H = (j) => {
              var U = br(), F = S(U, !0);
              b(() => {
                U.disabled = e(X) || e(G), m(F, e(X) ? "Loading…" : "Load more galleries");
              }), p("click", U, () => Se(!1)), i(j, U);
            };
            _(W, (j) => {
              e(ie) < e(De) && j(H);
            });
          }
          b(() => m(O, `${e(se).length ?? ""} of ${e(De) ?? ""} galleries`)), i(v, c);
        };
        _(ma, (v) => {
          e(se).length && v(Ea);
        });
      }
      b(() => {
        m(Re, I() ? "Reuse a saved gallery. Later gallery updates appear wherever it is linked." : "Named image galleries to reuse across your site. Collections organize files; galleries are ready to display."), Ge.disabled = e(G), nt(Ce, e(ve));
      }), p("click", Ge, ya), p("input", Ce, Ta), p("keydown", Ce, (v) => {
        v.key === "Enter" && (v.preventDefault(), Se(!0));
      }), i(u, x);
    };
    _(Ga, (u) => {
      e(qe) ? u(je) : u(la, -1);
    });
  }
  return b(() => {
    fa = Ia(Ye, 1, "galleries-workspace", null, fa, { "is-selecting": I() }), w(Ye, "aria-busy", e(X) || e(G));
  }), i(y, Ye), Va(ba);
}
Ha(["click", "input", "keydown"]);
export {
  Tr as G,
  Cr as g,
  Qa as i
};
