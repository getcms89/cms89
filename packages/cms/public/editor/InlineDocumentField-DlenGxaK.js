import { i as _, c as R, f as I } from "./disclose-version-DnKMrAoz.js";
import { o as N, b as O } from "./index-client-CjBQG26g.js";
import { a as f, j as v, m as T, i as j, p as z, v as V, b as i, g as t, k as l, c as H, s as D, e as Q, f as W, o as X } from "./main-_ERURwQ8.js";
import { p as Y } from "./props-BGxWWuyw.js";
import { R as Z, e as $, w as b, G as ee, P as te } from "./GalleryDialog-CLMsCkMj.js";
import { M as re } from "./MediaLibrary-CefCqSMI.js";
import { a as ne, i as ae } from "./image-policy-dzrPpgfP.js";
var ie = I('<p class="form-alert" role="alert"> </p>'), oe = I('<div class="inline-document-editor"><!> <!> <p class="microcopy">Use / for blocks or insert a saved pattern. Keep this area short and useful.</p> <!> <!></div>');
function fe(K, o) {
  z(o, !0);
  let u = Y(o, "field", 7);
  const p = f(() => V(o.config)), M = f(() => o.config.galleryItemUrl ? (e, r) => p.gallery(e, r) : null);
  let a = v(null);
  const y = "This content could not be read. Edit the content to replace it, or reload the saved version.";
  function k(e) {
    const r = JSON.parse(e);
    if (!r || Array.isArray(r) || r.version !== 1 || r.type !== "doc" || !Array.isArray(r.content)) throw new Error(y);
    return r;
  }
  const L = f(() => u().value), h = f(() => {
    try {
      return { document: k(L), error: "" };
    } catch {
      return { document: $(), error: y };
    }
  });
  let d, s = v(null), g = v(null), c = v(T(h.error)), S = !1, q;
  function U(e) {
    const r = JSON.stringify(e);
    if (!S) {
      if (S = !0, h.error) return;
      q = r;
    }
    const n = r === q ? L : r;
    u().value !== n && (u().value = n, u().dispatchEvent(new Event("change", { bubbles: !0 }))), i(c, b(e) ? "" : "Keep sidebar content below 25 KB and use static blocks.", !0);
  }
  N(() => {
    const e = d.closest("form"), r = (n) => {
      var m;
      try {
        if (b(k(u().value))) return;
        i(c, "Keep sidebar content below 25 KB and use static blocks.");
      } catch {
        i(c, y);
      }
      n.preventDefault(), (m = d.querySelector('[role="textbox"]')) == null || m.focus();
    };
    return e == null || e.addEventListener("submit", r), () => e == null ? void 0 : e.removeEventListener("submit", r);
  });
  var x = oe(), w = H(x);
  {
    let e = l(() => o.config.mediaLibraryUrl ? (n) => {
      i(a, { ...n, kind: "image" });
    } : null), r = l(() => o.config.mediaLibraryUrl ? (n) => {
      i(a, n);
    } : null);
    Z(w, { get resolveGallery() {
      return M;
    }, get initialDocument() {
      return h.document;
    }, ariaLabel: "Custom sidebar content", get isImageSource() {
      return ae;
    }, get isFileSource() {
      return ne;
    }, get onRequestImage() {
      return t(e);
    }, get onRequestMedia() {
      return t(r);
    }, onReady: (n) => {
      i(s, n);
    }, onChange: U, onRequestPatterns: (n) => {
      i(g, { ...n, mode: "insert" });
    } });
  }
  var C = D(w, 2);
  {
    var A = (e) => {
      var r = ie(), n = X(r, !0);
      Q(() => W(n, t(c))), R(e, r);
    };
    _(C, (e) => {
      t(c) && e(A);
    });
  }
  var E = D(C, 4);
  {
    var G = (e) => {
      {
        let r = l(() => ({ ...o.config, mediaContentLabel: "content area" })), n = l(() => t(a).position ?? null);
        ee(e, { get editor() {
          return t(s);
        }, get media() {
          return p;
        }, get config() {
          return t(r);
        }, get index() {
          return t(a).index;
        }, get position() {
          return t(n);
        }, get range() {
          return t(a).range;
        }, get validateDocument() {
          return b;
        }, onclose: () => {
          i(a, null);
        } });
      }
    }, F = (e) => {
      {
        let r = l(() => ({ ...o.config, mediaContentLabel: "content area" })), n = l(() => t(a).position ?? null), m = l(() => t(a).kind || "image"), J = l(() => t(a).sourceUrl || t(a).source || "");
        re(e, { get editor() {
          return t(s);
        }, get media() {
          return p;
        }, get config() {
          return t(r);
        }, get index() {
          return t(a).index;
        }, get position() {
          return t(n);
        }, get range() {
          return t(a).range;
        }, get kind() {
          return t(m);
        }, get initialSource() {
          return t(J);
        }, onclose: () => {
          i(a, null);
        } });
      }
    };
    _(E, (e) => {
      t(a) && t(s) && t(a).kind === "gallery" ? e(G) : t(a) && t(s) && e(F, 1);
    });
  }
  var P = D(E, 2);
  {
    var B = (e) => {
      te(e, { get config() {
        return o.config;
      }, get editor() {
        return t(s);
      }, get request() {
        return t(g);
      }, get validateDocument() {
        return b;
      }, onclose: () => {
        i(g, null);
      } });
    };
    _(P, (e) => {
      t(g) && t(s) && e(B);
    });
  }
  O(x, (e) => d = e, () => d), R(K, x), j();
}
export {
  fe as default
};
