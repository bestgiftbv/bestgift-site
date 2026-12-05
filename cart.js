(function () {
  "use strict";
  // ==== SETARE EMAIL COMENZI: adresa unde vin comenzile (schimb-o aici dacă e nevoie) ====
  var ORDER_EMAIL = "bestgift.bv1@gmail.com";
  // =========================================================================================
  var FORM_ACTION = "https://formsubmit.co/" + ORDER_EMAIL;
  var KEY = "bestgift_cart_v1";
  // fields: t = text, i = image (req = required)
  var P = {
    "pix": { n: "Pix", p: 8, f: [{ k: "text", l: "Text pix", t: "t" }] },
    "creion": { n: "Creion", p: 6, f: [{ k: "text", l: "Text creion", t: "t" }] },
    "breloc": { n: "Breloc", p: 6, f: [{ k: "f1", l: "Fața 1", t: "t" }, { k: "f2", l: "Fața 2", t: "t" }] },
    "semn-de-carte": { n: "Semn de carte", p: 8, f: [{ k: "text", l: "Text semn de carte", t: "t" }] },
    "inima-mare": { s: "inima", n: "Inimă mare (10×12 cm)", p: 20, f: [{ k: "text", l: "Text (opțional)", t: "t" }, { k: "img", l: "Imagine (opțional)", t: "i" }] },
    "tablou-a4": { s: "A4", n: "Tablou A4", p: 35, f: [{ k: "img", l: "Imagine pentru tablou", t: "i", req: 1 }, { k: "text", l: "Text (opțional)", t: "t" }] },
    "glob": { n: "Glob", p: 6, f: [{ k: "text", l: "Text glob", t: "t" }] },
    "martisor": { n: "Mărțișor", p: 6, f: [{ k: "text", l: "Text mărțișor", t: "t" }] },
    "pachet-semn-magnet": { s: "magnet", n: "Pachet Semn de carte + magnet", p: 15, f: [{ k: "semn", l: "Text semn de carte", t: "t" }, { k: "mag", l: "Imagine magnet", t: "i", req: 1 }] },
    "pachet-glob-pix": { n: "Pachet Glob + pix", p: 12, f: [{ k: "glob", l: "Text glob", t: "t" }, { k: "pix", l: "Text pix", t: "t" }] },
    "pachet-pix-breloc": { n: "Pachet Pix + breloc", p: 12, f: [{ k: "pix", l: "Text pix", t: "t" }, { k: "f1", l: "Breloc fața 1", t: "t" }, { k: "f2", l: "Breloc fața 2", t: "t" }] },
    "pix-bradut": { n: "Pix personalizat cu brăduț", p: 10, f: [{ k: "text", l: "Urare / nume", t: "t" }] },
    "ornament-isabela": { n: "Glob cu figurine", p: 12, f: [{ k: "text", l: "Nume / mesaj", t: "t" }] },
    "ornament-elena": { n: "Brad „Bonnes fêtes!”", p: 10, f: [{ k: "text", l: "Nume / mesaj", t: "t" }] },
    "ornament-mariana": { n: "Stea personalizată", p: 10, f: [{ k: "text", l: "Nume / mesaj", t: "t" }] },
    "ornament-ioana": { n: "Glob cu fulgi", p: 12, f: [{ k: "text", l: "Nume / mesaj", t: "t" }] },
    "ornament-maria": { n: "Glob cu vâsc", p: 12, f: [{ k: "text", l: "Nume / mesaj", t: "t" }] },
    "ornament-aldi": { n: "Glob „Cea mai bună bunică!”", p: 12, f: [{ k: "text", l: "Nume / mesaj", t: "t" }] },
    "ornament-iza": { n: "Glob fulg", p: 12, f: [{ k: "text", l: "Nume / mesaj", t: "t" }] },
    "ornament-criss": { n: "Glob fulg geometric", p: 12, f: [{ k: "text", l: "Nume / mesaj", t: "t" }] },
    "ornament-lacramioara": { n: "Glob mare cu fundă", p: 15, f: [{ k: "text", l: "Nume / mesaj", t: "t" }] },
    "ornament-portret": { s: "portret", n: "Glob cu poza voastră", p: 30, f: [{ k: "img", l: "Fotografia pentru gravură", t: "i", req: 1 }, { k: "text", l: "Nume / mesaj (opțional)", t: "t" }] }
  };
  var cart = [], info = { name: "", phone: "", email: "", city: "", address: "" }, previews = {}, fileInputs = {};
  try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) { cart = (s.cart || []).filter(function (l) { return P[l.id]; }); info = s.info || info; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ cart: cart, info: info })); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fixUnits(l) { while (l.units.length < l.qty) l.units.push({}); l.units.length = l.qty; }
  function count() { return cart.reduce(function (a, l) { return a + l.qty; }, 0); }
  function total() { return cart.reduce(function (a, l) { return a + l.qty * P[l.id].p; }, 0); }

  var SUGGEST = [
    "pix-bradut", "creion", "ornament-mariana", "pix", "ornament-isabela", "breloc", "ornament-ioana",
    "glob", "ornament-elena", "martisor", "ornament-iza", "semn-de-carte", "ornament-aldi",
    "pachet-glob-pix", "ornament-criss", "pachet-pix-breloc", "ornament-maria",
    "ornament-lacramioara", "pachet-semn-magnet", "inima-mare", "ornament-portret", "tablou-a4"
  ];
  function pickSuggest() {
    var have = {}, out = [];
    cart.forEach(function (l) { have[l.id] = 1; });
    SUGGEST.forEach(function (id) {
      if (out.length < 3 && !have[id] && P[id]) out.push(id);
    });
    return out;
  }
  function renderSuggest() {
    var box = ov.querySelector(".cart-suggest");
    if (!box) return;
    var ids = pickSuggest();
    if (!ids.length) { box.hidden = true; box.innerHTML = ""; return; }
    box.hidden = false;
    box.innerHTML = "<h3>Te-ar putea interesa și</h3><div class=\"cart-suggest-list\">" + ids.map(function (id) {
      var p = P[id];
      var card = document.getElementById(id);
      var img = card && card.querySelector(".tile-media img");
      var src = img ? img.getAttribute("src") : "";
      var alt = (img && img.getAttribute("alt")) || p.n;
      return '<article class="cart-suggest-card">' +
        (src ? '<img src="' + esc(src) + '" alt="' + esc(alt) + '">' : "") +
        '<div class="cart-suggest-copy"><strong>' + esc(p.n) + '</strong><span class="cart-suggest-price">' + p.p + " lei</span></div>" +
        '<button type="button" class="btn btn-primary cart-suggest-add" data-add="' + esc(id) + '">Adaugă în coș</button>' +
        "</article>";
    }).join("") + "</div>";
  }

  // UI
  var fab = document.createElement("button");
  fab.type = "button"; fab.className = "cart-fab"; fab.setAttribute("aria-label", "Deschide coșul");
  fab.innerHTML = '🛒 <span class="cart-count">0</span>';
  var ov = document.createElement("div");
  ov.className = "cart-overlay"; ov.hidden = true;
  var thanks = new URL("multumesc.html", location.href).href;
  ov.innerHTML = '<form class="cart-drawer" role="dialog" aria-modal="true" aria-label="Coșul tău" method="POST" enctype="multipart/form-data" action="' + FORM_ACTION + '">' +
    '<input type="hidden" name="_subject" value="Comandă nouă bestgift">' +
    '<input type="hidden" name="_template" value="table">' +
    '<input type="hidden" name="_captcha" value="false">' +
    '<input type="hidden" name="_next" value="' + esc(thanks) + '">' +
    '<input type="hidden" name="Total" class="cart-total-field">' +
    '<header class="cart-head"><h2>Coșul tău</h2><button type="button" class="cart-close" aria-label="Închide">&times;</button></header>' +
    '<div class="cart-body"><div class="cart-lines"></div>' +
    '<section class="cart-suggest" aria-label="Te-ar putea interesa și"></section>' +
    '<div class="cart-info"><h3>Datele tale</h3>' +
    '<input data-info="name" name="Nume" placeholder="Nume *" required autocomplete="name">' +
    '<input data-info="phone" name="Telefon" placeholder="Telefon *" type="tel" required autocomplete="tel">' +
    '<input data-info="email" name="email" placeholder="Email (opțional)" type="email" autocomplete="email">' +
    '<input data-info="city" name="Oras" placeholder="Oraș" autocomplete="address-level2">' +
    '<input data-info="address" name="Adresa" placeholder="Adresă (pentru curier)" autocomplete="street-address"></div>' +
    '<p class="cart-note">Livrare: predare personală în Brașov sau curier ~19 lei. Pozele alese se trimit împreună cu comanda.</p>' +
    '<details class="cart-fallback"><summary>Vezi rezumatul comenzii</summary><textarea name="Comanda" readonly rows="10"></textarea></details></div>' +
    '<footer class="cart-foot"><p class="cart-total">Total: <strong>0 lei</strong></p>' +
    '<div class="cart-foot-actions">' +
    '<button type="button" class="btn btn-secondary cart-continue">Continuă cumpărăturile</button>' +
    '<button type="submit" class="btn btn-primary cart-send">Trimite comanda</button>' +
    '</div></footer></form>';
  var toast = document.createElement("div"); toast.className = "cart-toast"; toast.setAttribute("role", "status");
  document.body.appendChild(fab); document.body.appendChild(ov); document.body.appendChild(toast);
  var linesEl = ov.querySelector(".cart-lines"), ta = ov.querySelector(".cart-fallback textarea");

  Object.keys(P).forEach(function (id) {
    var card = document.getElementById(id); if (!card) return;
    var body = card.querySelector(".tile-body") || card;
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn btn-primary add-to-cart"; b.textContent = "Adaugă în coș";
    b.addEventListener("click", function () { add(id); });
    body.appendChild(b);
  });

  function add(id) {
    var l = cart.filter(function (x) { return x.id === id; })[0];
    if (l) l.qty++; else { l = { id: id, qty: 1, units: [] }; cart.push(l); }
    fixUnits(l); save(); render(); showToast(P[id].n + " a fost adăugat în coș");
    var line = linesEl.querySelector('.cart-line:last-child');
    if (line) line.scrollIntoView({ block: "nearest" });
  }

  function render() {
    fab.querySelector(".cart-count").textContent = count();
    fab.classList.toggle("has-items", count() > 0);
    ov.querySelector(".cart-total strong").textContent = total() + " lei";
    ov.querySelector(".cart-send").disabled = !cart.length;
    ov.querySelectorAll("[data-info]").forEach(function (i) { i.value = info[i.dataset.info] || ""; });
    if (!cart.length) {
      linesEl.innerHTML = '<p class="cart-empty">Coșul este gol. Adaugă produse din catalog.</p>';
      ta.value = "";
      ov.querySelector(".cart-total-field").value = "0 lei";
      renderSuggest();
      return;
    }
    linesEl.innerHTML = cart.map(function (l, li) {
      var p = P[l.id];
      var units = l.units.map(function (u, ui) {
        var f = p.f.map(function (fd) {
          if (fd.t === "t") return '<label>' + esc(fd.l) + '<input type="text" maxlength="80" data-l="' + li + '" data-u="' + ui + '" data-k="' + fd.k + '" value="' + esc(u[fd.k]) + '"></label>';
          var pk = l.id + "|" + ui + "|" + fd.k, pv = previews[pk];
          return '<label class="cart-file">' + esc(fd.l) + (fd.req ? " *" : "") +
            '<span class="file-slot" data-pk="' + pk + '" data-name="imagine_' + p.s + '_' + (ui + 1) + '" data-req="' + (fd.req ? 1 : "") + '" data-l="' + li + '" data-u="' + ui + '" data-k="' + fd.k + '"></span>' +
            (pv ? '<img class="cart-thumb" src="' + pv + '" alt="">' : "") +
            (u[fd.k] ? '<span class="cart-fname">📎 ' + esc(u[fd.k]) + '</span>' : "") +
            '</label>';
        }).join("");
        return '<fieldset class="cart-unit"><legend>' + esc(p.n) + " #" + (ui + 1) + '</legend>' + f + '</fieldset>';
      }).join("");
      return '<div class="cart-line"><div class="cart-line-top"><div><strong>' + esc(p.n) + '</strong><br><small>' + p.p + ' lei / buc · ' + (p.p * l.qty) + ' lei</small></div>' +
        '<div class="cart-qty"><button type="button" data-act="dec" data-l="' + li + '" aria-label="Scade">−</button><span>' + l.qty + '</span><button type="button" data-act="inc" data-l="' + li + '" aria-label="Crește">+</button></div>' +
        '<button type="button" class="cart-remove" data-act="rm" data-l="' + li + '">Șterge</button></div>' + units + '</div>';
    }).join("");
    linesEl.querySelectorAll(".file-slot").forEach(function (sl) {
      var inp = fileInputs[sl.dataset.pk];
      if (!inp) { inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; fileInputs[sl.dataset.pk] = inp; }
      inp.name = sl.dataset.name; inp.required = !!sl.dataset.req;
      inp.dataset.l = sl.dataset.l; inp.dataset.u = sl.dataset.u; inp.dataset.k = sl.dataset.k;
      sl.replaceWith(inp);
    });
    ta.value = summary();
    ov.querySelector(".cart-total-field").value = total() + " lei";
    renderSuggest();
  }

  function summary() {
    var out = ["Comandă nouă — bestgift.bv", ""];
    cart.forEach(function (l) {
      var p = P[l.id];
      out.push("• " + p.n + " × " + l.qty + " = " + (p.p * l.qty) + " lei");
      l.units.forEach(function (u, ui) {
        var parts = p.f.map(function (fd) {
          var v = u[fd.k]; if (fd.t === "i") return fd.l + ": " + (v ? "poză " + v : (fd.req ? "(lipsă)" : "—"));
          return fd.l + ": " + (v ? "„" + v + "”" : "—");
        });
        out.push("   #" + (ui + 1) + " " + parts.join("; "));
      });
    });
    out.push("", "Total: " + total() + " lei (fără livrare)");
    out.push("Livrare: predare personală în Brașov sau curier ~19 lei");
    if (info.name || info.phone || info.email || info.city || info.address) {
      out.push("");
      if (info.name) out.push("Nume: " + info.name);
      if (info.phone) out.push("Telefon: " + info.phone);
      if (info.email) out.push("Email: " + info.email);
      if (info.city) out.push("Oraș: " + info.city);
      if (info.address) out.push("Adresă: " + info.address);
    }
    return out.join("\n");
  }

  linesEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b) return;
    var l = cart[+b.dataset.l]; if (!l) return;
    if (b.dataset.act === "inc") l.qty++;
    else if (b.dataset.act === "dec") l.qty--;
    if (b.dataset.act === "rm" || l.qty < 1) { cart.splice(+b.dataset.l, 1); l.qty = 0; }
    else fixUnits(l);
    Object.keys(fileInputs).forEach(function (pk) { var a = pk.split("|"); if (a[0] === l.id && +a[1] >= l.qty) { delete fileInputs[pk]; if (previews[pk]) { URL.revokeObjectURL(previews[pk]); delete previews[pk]; } } });
    save(); render();
  });
  linesEl.addEventListener("input", function (e) {
    var t = e.target; if (t.type !== "text") return;
    cart[+t.dataset.l].units[+t.dataset.u][t.dataset.k] = t.value; save(); ta.value = summary();
  });
  linesEl.addEventListener("change", function (e) {
    var t = e.target; if (t.type !== "file" || !t.files[0]) return;
    var l = cart[+t.dataset.l], f = t.files[0];
    l.units[+t.dataset.u][t.dataset.k] = f.name;
    var pk = l.id + "|" + t.dataset.u + "|" + t.dataset.k;
    if (previews[pk]) URL.revokeObjectURL(previews[pk]);
    previews[pk] = URL.createObjectURL(f); save(); render();
  });
  ov.querySelector(".cart-info").addEventListener("input", function (e) {
    var k = e.target.dataset.info; if (!k) return; info[k] = e.target.value; save(); ta.value = summary();
  });

  function open() {
    toast.classList.remove("show");
    clearTimeout(tt);
    render(); ov.hidden = false; document.body.style.overflow = "hidden";
  }
  function close() { ov.hidden = true; document.body.style.overflow = ""; }
  fab.addEventListener("click", open);
  ov.querySelector(".cart-close").addEventListener("click", close);
  ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !ov.hidden) close(); });
  ov.querySelector(".cart-suggest").addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]"); if (!b) return;
    e.preventDefault();
    add(b.getAttribute("data-add"));
  });
  ov.querySelector(".cart-continue").addEventListener("click", function () {
    close();
    var t = document.getElementById("produse");
    if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  var tt;
  function showToast(m) {
    if (!ov.hidden) return;
    toast.textContent = m; toast.classList.add("show"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("show"); }, 4000);
  }

  var form = ov.querySelector("form");
  form.addEventListener("submit", function (e) {
    if (!cart.length) { e.preventDefault(); return; }
    ta.value = summary();
    ov.querySelector(".cart-total-field").value = total() + " lei";
    form.querySelector(".cart-send").disabled = true;
    form.querySelector(".cart-send").textContent = "Se trimite…";
    // Golește coșul (formularul pleacă cu datele deja completate)
    cart = []; try { localStorage.setItem(KEY, JSON.stringify({ cart: [], info: info })); } catch (err) {}
  });
  form.addEventListener("invalid", function () { showToast("Completează câmpurile obligatorii (*)"); }, true);
  render();
})();
