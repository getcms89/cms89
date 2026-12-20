import { p as z, i as B, c as k, f as _, s as n, e as N } from "./disclose-version-MkTQMcCq.js";
import { k as C, q as D, u as G, f as O, i as u, j as H, p as K, s as r, g as t, b as y, c as i, d as P } from "./main-CU3_KTij.js";
import { e as Q } from "./each-BKEXfnP3.js";
import { p as V } from "./props-Dhu4MgII.js";
var X = _('<p class="microcopy">Add the contact or social links your visitors should see.</p>'), Y = _('<div class="site-link-row svelte-57owpx"><div><label class="svelte-57owpx">Label<input maxlength="60" placeholder="For example, Instagram" class="svelte-57owpx"/></label></div> <div><label class="svelte-57owpx">Web address<input type="url" maxlength="2048" placeholder="https://example.com/profile" class="svelte-57owpx"/></label></div> <div class="site-link-actions svelte-57owpx"><button type="button" class="icon-button svelte-57owpx">↑</button><button type="button" class="icon-button svelte-57owpx">↓</button><button type="button" class="text-link">Remove</button></div></div>'), Z = _('<div class="site-links-field"><!> <!> <button type="button" class="button button-secondary button-small">Add link</button> <p class="microcopy">Up to eight links, in the order shown. Themes choose their placement.</p></div>');
function lt(j, g) {
  const p = z();
  K(g, !0);
  let b = V(g, "field", 7), x = 0, l = C(D(G(() => {
    try {
      const a = JSON.parse(b().value);
      return Array.isArray(a) ? a.map((e) => ({ ...e, key: ++x })) : [];
    } catch {
      return [];
    }
  })));
  function c() {
    b().value = JSON.stringify(t(l).map(({ label: a, url: e }) => ({ label: a, url: e }))), b().dispatchEvent(new Event("change", { bubbles: !0 }));
  }
  function q() {
    t(l).length >= 8 || (y(l, [...t(l), { key: ++x, label: "", url: "" }], !0), c());
  }
  function I(a) {
    y(l, t(l).filter((e, s) => s !== a), !0), c();
  }
  function w(a, e) {
    const s = a + e;
    if (s < 0 || s >= t(l).length) return;
    const o = [...t(l)];
    [o[a], o[s]] = [o[s], o[a]], y(l, o, !0), c();
  }
  var A = Z(), S = i(A);
  {
    var R = (a) => {
      var e = X();
      k(a, e);
    };
    B(S, (a) => {
      t(l).length || a(R);
    });
  }
  var T = r(S, 2);
  Q(T, 19, () => t(l), (a) => a.key, (a, e, s) => {
    var o = Y(), F = i(o), J = i(F), f = r(i(J)), L = r(F, 2), M = i(L), m = r(i(M)), U = r(L, 2), v = i(U), d = r(v), W = r(d);
    O(() => {
      n(J, "for", p + "-label-" + t(e).key), n(f, "id", p + "-label-" + t(e).key), N(f, t(e).label), n(M, "for", p + "-url-" + t(e).key), n(m, "id", p + "-url-" + t(e).key), N(m, t(e).url), n(v, "aria-label", "Move " + (t(e).label || "link") + " up"), v.disabled = t(s) === 0, n(d, "aria-label", "Move " + (t(e).label || "link") + " down"), d.disabled = t(s) === t(l).length - 1;
    }), u("input", f, (h) => {
      t(e).label = h.currentTarget.value, c();
    }), u("input", m, (h) => {
      t(e).url = h.currentTarget.value, c();
    }), u("click", v, () => w(t(s), -1)), u("click", d, () => w(t(s), 1)), u("click", W, () => I(t(s))), k(a, o);
  });
  var E = r(T, 2);
  O(() => E.disabled = t(l).length >= 8), u("click", E, q), k(j, A), H();
}
P(["input", "click"]);
export {
  lt as default
};
