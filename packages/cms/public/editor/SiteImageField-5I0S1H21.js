import { B as G, p as ee, i as T, c as v, f, s as k, e as ae, g as J } from "./disclose-version-DnKMrAoz.js";
import { x as K, I as te, J as re, K as w, M, O as se, P as ne, Q as le, R as ie, S as P, U as oe, T as ve, E as ce, j as U, a as D, e as x, h as A, i as ue, p as de, v as me, b as R, c as O, s as E, d as fe, g as r, f as ge, o as H, l as L } from "./main-_ERURwQ8.js";
import { p as j } from "./props-BGxWWuyw.js";
import { i as q } from "./image-policy-dzrPpgfP.js";
const pe = 0, z = 1, be = 2;
function _e(h, n, g, s, l) {
  var a = oe, p = P(a), d = P(a), c = new G(h);
  K(() => {
    var b = M, _ = n(), S = !1;
    if (te(_)) {
      var C = ve(), y = !1;
      const i = (m) => {
        if (!S) {
          y = !0, C(!1), M === b && b.deactivate(), se.ensure();
          try {
            m();
          } finally {
            ne(!1), le || ie();
          }
        }
      };
      _.then((m) => {
        i(() => {
          w(p, m), c.ensure(z, s && ((I) => s(I, p)));
        });
      }, (m) => {
        i(() => {
          if (w(d, m), c.ensure(be, l && ((I) => l(I, d))), !l)
            throw d.v;
        });
      }), re(() => {
        y || i(() => {
          c.ensure(pe, g);
        });
      });
    } else
      w(p, _), c.ensure(z, s && ((i) => s(i, p)));
    return () => {
      S = !0;
    };
  });
}
function he(h, n, g) {
  var s = new G(h);
  K(() => {
    var l = n() ?? null;
    s.ensure(l, l && ((a) => g(a, l)));
  }, ce);
}
var ye = f('<div class="site-image-preview svelte-1hnn1nd"><img loading="lazy" class="svelte-1hnn1nd"/></div>'), Ie = f('<div class="site-image-empty svelte-1hnn1nd">No image selected</div>'), Ne = f('<button type="button" class="text-link">Remove</button>'), ke = f('<label class="svelte-1hnn1nd">Alternative text<input type="text" maxlength="255" class="svelte-1hnn1nd"/></label>'), Ee = f('<p role="alert">The media library could not load. Reload the page to try again.</p>'), Se = f('<p role="status">Opening media library…</p>'), Te = f('<div class="site-image-field" role="group"><!> <div class="site-image-actions svelte-1hnn1nd"><button type="button" class="button button-secondary button-small"> </button><!></div> <!> <!></div>');
function Re(h, n) {
  const g = ee();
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
        k(u, "src", r(a).src), k(u, "alt", r(a).alt);
      }), v(e, t);
    }, C = (e) => {
      var t = Ie();
      v(e, t);
    };
    T(_, (e) => {
      r(a) ? e(S) : e(C, -1);
    });
  }
  var y = E(_, 2), i = O(y), m = H(i, !0), I = E(i);
  {
    var Q = (e) => {
      var t = Ne();
      A("click", t, () => c(null)), v(e, t);
    };
    T(I, (e) => {
      r(a) && e(Q);
    });
  }
  var B = E(y, 2);
  {
    var Z = (e) => {
      var t = ke(), u = E(O(t));
      x(() => {
        k(t, "for", g + "-alt"), k(u, "id", g + "-alt"), ae(u, r(a).alt);
      }), A("input", u, (o) => c({ ...r(a), alt: o.currentTarget.value })), v(e, t);
    };
    T(B, (e) => {
      r(a) && e(Z);
    });
  }
  var V = E(B, 2);
  {
    var W = (e) => {
      var t = J(), u = L(t);
      _e(u, () => import("./MediaLibrary-CefCqSMI.js").then((o) => o.af), (o) => {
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
        var N = Ee();
        v(o, N);
      }), v(e, t);
    };
    T(V, (e) => {
      r(d) && e(W);
    });
  }
  x(() => {
    k(b, "aria-label", l()), ge(m, r(a) ? "Change image" : "Choose image");
  }), A("click", i, () => {
    R(d, !0);
  }), v(h, b), ue();
}
fe(["click", "input"]);
export {
  Re as default
};
