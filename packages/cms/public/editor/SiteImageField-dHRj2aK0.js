import { B as G, p as ee, i as T, c as v, f as g, s as E, e as ae, g as J } from "./disclose-version-DTjTlxhX.js";
import { y as K, J as te, K as re, M as C, O as M, P as se, Q as ne, R as le, S as ie, T as P, U as oe, V as ve, E as ce, k as U, u as D, f as x, i as A, j as ue, p as de, w as me, b as R, c as O, s as I, d as ge, g as r, h as fe, o as H, m as L } from "./main-CQLw9ZEQ.js";
import { p as j } from "./props-Zh8xp_6c.js";
import { i as q } from "./image-policy-dzrPpgfP.js";
const pe = 0, z = 1, be = 2;
function _e(h, n, f, s, l) {
  var a = oe, p = P(a), d = P(a), c = new G(h);
  K(() => {
    var b = M, _ = n(), S = !1;
    if (te(_)) {
      var w = ve(), y = !1;
      const i = (m) => {
        if (!S) {
          y = !0, w(!1), M === b && b.deactivate(), se.ensure();
          try {
            m();
          } finally {
            ne(!1), le || ie();
          }
        }
      };
      _.then((m) => {
        i(() => {
          C(p, m), c.ensure(z, s && ((k) => s(k, p)));
        });
      }, (m) => {
        i(() => {
          if (C(d, m), c.ensure(be, l && ((k) => l(k, d))), !l)
            throw d.v;
        });
      }), re(() => {
        y || i(() => {
          c.ensure(pe, f);
        });
      });
    } else
      C(p, _), c.ensure(z, s && ((i) => s(i, p)));
    return () => {
      S = !0;
    };
  });
}
function he(h, n, f) {
  var s = new G(h);
  K(() => {
    var l = n() ?? null;
    s.ensure(l, l && ((a) => f(a, l)));
  }, ce);
}
var ye = g('<div class="site-image-preview svelte-1hnn1nd"><img loading="lazy" class="svelte-1hnn1nd"/></div>'), ke = g('<div class="site-image-empty svelte-1hnn1nd">No image selected</div>'), Ne = g('<button type="button" class="text-link">Remove</button>'), Ee = g('<label class="svelte-1hnn1nd">Alternative text<input type="text" maxlength="255" class="svelte-1hnn1nd"/></label>'), Ie = g('<p role="alert">The media library could not load. Reload the page to try again.</p>'), Se = g('<p role="status">Opening media library…</p>'), Te = g('<div class="site-image-field" role="group"><!> <div class="site-image-actions svelte-1hnn1nd"><button type="button" class="button button-secondary button-small"> </button><!></div> <!> <!></div>');
function Re(h, n) {
  const f = ee();
  de(n, !0);
  let s = j(n, "field", 7), l = j(n, "label", 3, "Site image"), a = U(D(() => {
    try {
      const e = JSON.parse(s().value);
      return q(e == null ? void 0 : e.src) ? e : null;
    } catch {
      return null;
    }
  }));
  const p = D(() => me(n.config));
  let d = U(!1);
  function c(e) {
    R(a, e && q(e.src) ? { src: e.src, alt: e.alt || "" } : null), s().value = JSON.stringify(r(a)), s().dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  var b = Te(), _ = O(b);
  {
    var S = (e) => {
      var t = ye(), u = H(t);
      x(() => {
        E(u, "src", r(a).src), E(u, "alt", r(a).alt);
      }), v(e, t);
    }, w = (e) => {
      var t = ke();
      v(e, t);
    };
    T(_, (e) => {
      r(a) ? e(S) : e(w, -1);
    });
  }
  var y = I(_, 2), i = O(y), m = H(i, !0), k = I(i);
  {
    var Q = (e) => {
      var t = Ne();
      A("click", t, () => c(null)), v(e, t);
    };
    T(k, (e) => {
      r(a) && e(Q);
    });
  }
  var B = I(y, 2);
  {
    var V = (e) => {
      var t = Ee(), u = I(O(t));
      x(() => {
        E(t, "for", f + "-alt"), E(u, "id", f + "-alt"), ae(u, r(a).alt);
      }), A("input", u, (o) => c({ ...r(a), alt: o.currentTarget.value })), v(e, t);
    };
    T(B, (e) => {
      r(a) && e(V);
    });
  }
  var Z = I(B, 2);
  {
    var W = (e) => {
      var t = J(), u = L(t);
      _e(u, () => import("./MediaLibrary-BSmLdZ_9.js").then((o) => o.ag), (o) => {
        var N = Se();
        v(o, N);
      }, (o, N) => {
        var F = J(), X = L(F);
        he(X, () => r(N).default, (Y, $) => {
          $(Y, { get config() {
            return n.config;
          }, get media() {
            return p;
          }, get initialImage() {
            return r(a);
          }, selectionLabel: "Use image", onSelectImage: c, onclose: () => {
            R(d, !1);
          } });
        }), v(o, F);
      }, (o) => {
        var N = Ie();
        v(o, N);
      }), v(e, t);
    };
    T(Z, (e) => {
      r(d) && e(W);
    });
  }
  x(() => {
    E(b, "aria-label", l()), fe(m, r(a) ? "Change image" : "Choose image");
  }), A("click", i, () => {
    R(d, !0);
  }), v(h, b), ue();
}
ge(["click", "input"]);
export {
  Re as default
};
