import { i as B, c as I, f as R, s as G } from "./disclose-version-DnKMrAoz.js";
import { a as U, j as s, m as x, e as z, h as L, i as A, p as E, g as e, c as M, s as _, b as i, d as H } from "./main-_ERURwQ8.js";
import { b as C } from "./index-client-CjBQG26g.js";
import { r as J, w as m, M as K } from "./MediaLibrary-CefCqSMI.js";
import { G as N, g as O } from "./GalleriesWorkspace-CSXxeJf3.js";
var P = R('<div class="media-workspace"><nav class="media-workspace-tabs" aria-label="Media views"><button type="button">Files</button><button type="button">Galleries</button></nav> <!></div>');
function Z(q, c) {
  E(c, !0);
  const r = U(() => J(new URL(window.location.href)));
  let f = s(r.galleries ? null : r), l = s(x(r.galleries ? "galleries" : "files")), n = s(r.galleries ? { gallery: r.gallery, search: r.search, status: r.status } : {}), u = s(void 0), o = s(void 0), d = s(!1), b = s(null);
  function D(a) {
    i(f, a), e(l) === "files" && m(a);
  }
  function y(a) {
    i(n, a), e(l) === "galleries" && m({ tab: "galleries", ...a });
  }
  function v(a) {
    if (a === e(l)) return;
    const t = () => {
      i(l, a, !0), i(b, null), m(a === "galleries" ? { tab: "galleries", ...e(n) } : e(f) || { tab: "library" });
    };
    e(l) === "galleries" && e(u) ? e(u).requestClose(t) : e(l) === "files" && e(o) ? e(o).requestClose(t) : t();
  }
  function F(a) {
    const t = O(a), w = () => {
      i(l, "galleries"), i(b, t), y({ ...e(n), gallery: null });
    };
    e(o) ? e(o).requestClose(w) : w();
  }
  var h = P(), k = M(h), g = M(k), p = _(g), S = _(k, 2);
  {
    var W = (a) => {
      C(N(a, { get media() {
        return c.media;
      }, get config() {
        return c.config;
      }, get initialGalleryId() {
        return e(n).gallery;
      }, get initialSearch() {
        return e(n).search;
      }, get initialStatus() {
        return e(n).status;
      }, get initialGalleryDraft() {
        return e(b);
      }, onlocationchange: y }), (t) => i(u, t, !0), () => e(u));
    }, j = (a) => {
      C(K(a, { get media() {
        return c.media;
      }, get config() {
        return c.config;
      }, standalone: !0, get initialLocation() {
        return e(f);
      }, onlocationchange: D, oninspectorbusychange: (t) => {
        i(d, t, !0);
      }, onCreateGallery: F }), (t) => i(o, t, !0), () => e(o));
    };
    B(S, (a) => {
      e(l) === "galleries" ? a(W) : a(j, -1);
    });
  }
  z(() => {
    g.disabled = e(d), G(g, "aria-pressed", e(l) === "files"), p.disabled = e(d), G(p, "aria-pressed", e(l) === "galleries");
  }), L("click", g, () => v("files")), L("click", p, () => v("galleries")), I(q, h), A();
}
H(["click"]);
export {
  Z as default
};
