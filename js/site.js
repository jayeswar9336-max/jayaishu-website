(function () {
  const C = window.JAYAISHU || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const digits = String(C.whatsapp || "").replace(/\D/g, "");
  const waLink = text => "https://wa.me/" + digits + (text ? "?text=" + encodeURIComponent(text) : "");
  const isWeb = u => /^https?:\/\//i.test(u || "");

  /* ---------- Business details from config.js ---------- */
  const values = {
    address: C.address, hours: C.hours, closed: C.closedText,
    phone: C.phoneDisplay || (digits ? "+" + digits : ""), email: C.email
  };
  $$("[data-fill]").forEach(el => { const v = values[el.dataset.fill]; if (v) el.textContent = v; else if (el.dataset.fill === "closed") el.hidden = true; });
  const links = {
    whatsapp: digits && waLink("Hello Jayaishu Boutique, I would like to ask about "),
    phone: digits && "tel:+" + digits,
    email: C.email && "mailto:" + C.email,
    map: isWeb(C.mapUrl) && C.mapUrl,
    instagram: isWeb(C.instagram) && C.instagram,
    facebook: isWeb(C.facebook) && C.facebook,
    tiktok: isWeb(C.tiktok) && C.tiktok
  };
  $$("[data-link]").forEach(el => { const u = links[el.dataset.link]; if (u) el.href = u; });
  $$("[data-if]").forEach(el => {
    const k = el.dataset.if;
    el.hidden = k === "hours-unconfirmed" ? !!C.hoursConfirmed : !links[k];
  });
  $$("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Reviews: only shown when real ones are added ---------- */
  const reviews = $("#reviews");
  if (reviews && (C.reviews || []).length) {
    C.reviews.forEach(r => {
      const f = document.createElement("figure"), q = document.createElement("blockquote"), c = document.createElement("figcaption");
      q.textContent = r.text; c.textContent = [r.name, r.detail].filter(Boolean).join(", ");
      f.append(q, c); $(".reviews", reviews).append(f);
    });
    reviews.hidden = false;
  }

  /* ---------- Menu ---------- */
  const burger = $("#menu-button"), nav = $("#nav");
  if (burger) {
    const set = open => { burger.setAttribute("aria-expanded", open); nav.classList.toggle("open", open); burger.textContent = open ? "Close" : "Menu"; };
    burger.addEventListener("click", () => set(burger.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { set(false); burger.focus(); } });
  }

  /* ---------- Home: try colours on the blouse ---------- */
  const teaser = $("#teaser");
  if (teaser) {
    const state = Object.assign({}, Blouse.DEFAULTS);
    const go = $("#teaser-link"), row = $("#teaser-colours");
    const render = () => { teaser.innerHTML = Blouse.draw(state); go.href = "design.html?" + Blouse.toQuery(state); };
    Blouse.OPTIONS.colour.slice(0, 10).forEach(([k, name, hex]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "swatch"; b.style.setProperty("--c", hex); b.title = name;
      b.setAttribute("aria-label", name); b.setAttribute("aria-pressed", k === state.colour);
      b.addEventListener("click", () => { state.colour = state.border = k; $$("button", row).forEach(x => x.setAttribute("aria-pressed", x === b)); render(); });
      row.append(b);
    });
    render();
  }

  /* ---------- Collection: filter and photo viewer ---------- */
  const grid = $("#pieces");
  if (grid) {
    const pieces = $$(".piece", grid), filters = $$("#filters button"), count = $("#count");
    const visible = () => pieces.filter(p => !p.hidden);
    const apply = cat => {
      if (!filters.some(b => b.dataset.cat === cat)) cat = "all";
      filters.forEach(b => b.setAttribute("aria-pressed", b.dataset.cat === cat));
      pieces.forEach(p => { p.hidden = cat !== "all" && p.dataset.cat !== cat; });
      const n = visible().length; count.textContent = n + (n === 1 ? " photo" : " photos");
    };
    filters.forEach(b => b.addEventListener("click", () => apply(b.dataset.cat)));
    apply(new URLSearchParams(location.search).get("show") || "all");

    const box = $("#viewer"), img = $("img", box);
    let at = 0;
    const show = i => {
      const list = visible(); at = (i + list.length) % list.length;
      const p = list[at], src = $("img", p);
      img.src = src.getAttribute("src"); img.alt = src.alt;
      $("h2", box).textContent = p.dataset.name; $("p", box).textContent = p.dataset.desc;
      $("#viewer-ask").href = "book.html?piece=" + encodeURIComponent(p.id);
      $$("[data-step]", box).forEach(b => { b.hidden = list.length < 2; });
    };
    pieces.forEach(p => $("button", p).addEventListener("click", () => { show(visible().indexOf(p)); box.showModal(); }));
    $$("[data-step]", box).forEach(b => b.addEventListener("click", () => show(at + Number(b.dataset.step))));
    $("#viewer-close").addEventListener("click", () => box.close());
    box.addEventListener("click", e => { if (e.target === box) box.close(); });
    box.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") show(at + 1);
      if (e.key === "ArrowLeft") show(at - 1);
    });
  }

  /* ---------- Blouse designer ---------- */
  const form = $("#designer");
  if (form) {
    let state = Blouse.fromQuery(location.search) || Object.assign({}, Blouse.DEFAULTS);
    let wantedSleeve = state.sleeve;
    const radios = (group, name, body) => {
      $("#opt-" + name).innerHTML = Blouse.OPTIONS[group].map(o =>
        `<label class="${body.cls}"${o[2] ? ` style="--c:${o[2]}" title="${o[1]}"` : ""}><input type="radio" name="${name}" value="${o[0]}">${body.html(o)}</label>`).join("");
    };
    radios("neck", "neck", { cls: "neck", html: o => `<span class="mini" data-neck="${o[0]}"></span><span>${o[1]}</span>` });
    radios("sleeve", "sleeve", { cls: "chip", html: o => `<span>${o[1]}</span>` });
    radios("work", "work", { cls: "chip", html: o => `<span>${o[1]}</span>` });
    radios("colour", "colour", { cls: "dot", html: o => `<span class="sr">${o[1]}</span>` });
    radios("colour", "border", { cls: "dot", html: o => `<span class="sr">${o[1]}</span>` });

    const sync = () => {
      state = Blouse.clean(state);
      ["neck", "sleeve", "work", "colour", "border"].forEach(k => { const r = $(`input[name=${k}][value=${state[k]}]`, form); if (r) r.checked = true; });
      ["princess", "padded", "piping", "latkan"].forEach(k => { form.elements[k].checked = state[k]; });
      const fixed = Blouse.NO_SLEEVE.includes(state.neck);
      $$("input[name=sleeve]", form).forEach(r => { r.disabled = fixed && r.value !== "none"; });
      $("#sleeve-note").hidden = !fixed;
      form.elements.princess.disabled = state.neck === "corset";
      $$(".mini", form).forEach(m => { m.innerHTML = Blouse.draw(Object.assign({}, state, { neck: m.dataset.neck, work: "plain", latkan: false, princess: false, padded: false, piping: false }), { mini: true }); });
      $("#canvas").innerHTML = Blouse.draw(state);
      $("#summary").textContent = Blouse.describe(state) + ".";
      const q = Blouse.toQuery(state);
      $("#send-design").href = "book.html?" + q;
      try { history.replaceState(null, "", "design.html?" + q); } catch (e) { /* opened straight from a folder */ }
    };
    form.addEventListener("change", e => {
      const t = e.target;
      if (t.type === "checkbox") state[t.name] = t.checked;
      else {
        if (t.name === "colour" && state.border === state.colour) state.border = t.value;
        state[t.name] = t.value;
        if (t.name === "sleeve") wantedSleeve = t.value;
        if (t.name === "neck") state.sleeve = wantedSleeve;
      }
      sync();
    });
    form.addEventListener("submit", e => e.preventDefault());
    $("#reset").addEventListener("click", () => { state = Object.assign({}, Blouse.DEFAULTS); wantedSleeve = state.sleeve; sync(); });
    $("#save-picture").addEventListener("click", () => {
      const svg = Blouse.draw(state).replace("<svg ", '<svg width="1092" height="972" '), pic = new Image();
      pic.onload = () => {
        const c = document.createElement("canvas"); c.width = 1172; c.height = 1130;
        const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(pic, 40, 40, 1092, 972);
        x.fillStyle = "#232226"; x.font = "28px sans-serif"; x.textAlign = "center";
        x.fillText("Jayaishu Boutique & Tailoring", 586, 1060);
        x.font = "22px sans-serif"; x.fillText(Blouse.describe(state), 586, 1096, 1100);
        c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "jayaishu-blouse-design.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
      };
      pic.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
    sync();
  }

  /* ---------- Booking / enquiry ---------- */
  const book = $("#enquiry");
  if (book) {
    const PIECES = {
      "temple-border-sarees": ["Temple border sarees", "sarees-temple-border.jpg"],
      "floral-zari-blouse": ["Floral zari blouse", "blouse-magenta-floral.jpg"],
      "emerald-sleeve-blouse": ["Magenta and emerald blouse", "blouse-magenta-emerald.jpg"],
      "sleeveless-blouses": ["Sleeveless designer blouses", "blouses-sleeveless.jpg"],
      "handloom-sarees": ["Handloom sarees", "sarees-handloom.jpg"],
      "ivory-gold-kurta": ["Ivory and gold kurta", "kurta-ivory-gold.jpg"],
      "cream-floral-kurta": ["Cream floral kurta", "kurta-cream-floral.jpg"]
    };
    const f = book.elements, q = new URLSearchParams(location.search), iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
    let design = Blouse.fromQuery(location.search), piece = Object.prototype.hasOwnProperty.call(PIECES, q.get("piece")) ? PIECES[q.get("piece")] : null;
    f.date.min = iso(new Date());

    const about = $("#about-item");
    const showItem = () => {
      about.hidden = !design && !piece;
      if (design) { $(".pic", about).innerHTML = Blouse.draw(design); $("strong", about).textContent = "Your blouse design"; $("p", about).textContent = Blouse.describe(design); }
      else if (piece) { $(".pic", about).innerHTML = `<img src="images/${piece[1]}" alt="">`; $("strong", about).textContent = "You are asking about"; $("p", about).textContent = piece[0]; }
    };
    $("#remove-item").addEventListener("click", () => { design = piece = null; showItem(); try { history.replaceState(null, "", "book.html"); } catch (e) {} f.name.focus(); });
    showItem();
    const wanted = design ? "blouse" : q.get("service");
    $$("option", f.service).forEach(o => { if (wanted && o.dataset.key === wanted) f.service.value = o.value; });

    const fail = (field, msg) => {
      const note = $("#" + field.id + "-error");
      note.textContent = msg; note.hidden = !msg;
      if (msg) field.setAttribute("aria-invalid", "true"); else field.removeAttribute("aria-invalid");
      return !msg;
    };
    const checks = {
      name: () => fail(f.name, f.name.value.trim() ? "" : "Please enter your name."),
      phone: () => { const n = f.phone.value.replace(/\D/g, "").length; return fail(f.phone, n >= 9 && n <= 15 && !/[a-z]/i.test(f.phone.value) ? "" : "Enter a phone number we can reach, for example 012 345 6789."); },
      service: () => fail(f.service, f.service.value ? "" : "Choose what you need help with."),
      date: () => {
        if (f.date.validity && f.date.validity.badInput) return fail(f.date, "That date isn't complete.");
        if (!f.date.value) return fail(f.date, "");
        if (f.date.value < f.date.min) return fail(f.date, "That date has passed. Choose today or later.");
        const [y, m, d] = f.date.value.split("-").map(Number);
        return fail(f.date, (C.closedDays || []).includes(new Date(y, m - 1, d).getDay()) ? "We are closed that day. Please choose another." : "");
      }
    };
    Object.keys(checks).forEach(k => f[k].addEventListener("change", checks[k]));

    const compose = () => {
      const date = f.date.value && new Date(f.date.value + "T00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      return ["Hello Jayaishu Boutique & Tailoring, I would like to make an enquiry.", "",
        "Name: " + f.name.value.trim(), "Phone: " + f.phone.value.trim(), "Service: " + f.service.value,
        date && "Preferred visit: " + date, design && "Blouse design: " + Blouse.describe(design), piece && "Piece: " + piece[0],
        f.notes.value.trim() && "Notes: " + f.notes.value.trim()].filter(x => x !== null && x !== false && x !== undefined && (x !== "" )).join("\n");
    };
    const done = $("#ready"), open = $("#open-message");
    book.addEventListener("submit", e => {
      e.preventDefault();
      const bad = Object.keys(checks).filter(k => !checks[k]());
      if (bad.length) { f[bad[0]].focus(); return; }
      const text = compose();
      $("#message-text").textContent = text;
      const url = digits ? waLink(text) : C.email ? `mailto:${C.email}?subject=${encodeURIComponent("Enquiry from the website")}&body=${encodeURIComponent(text)}` : "";
      open.hidden = !url;
      if (url) { open.href = url; open.textContent = digits ? "Open WhatsApp" : "Open email"; }
      $("#ready-note").textContent = digits ? "WhatsApp should open with this message. Press send there and it reaches the boutique."
        : C.email ? "Your email app should open with this message. Press send there and it reaches the boutique."
        : "Nothing has been sent yet. Copy this message and send it to the boutique, or bring it with you when you visit.";
      book.hidden = true; done.hidden = false; $("h2", done).focus();
      if (digits) { open.target = "_blank"; open.rel = "noopener"; window.open(url, "_blank", "noopener"); }
      else if (url) location.href = url;
    });
    $("#edit-message").addEventListener("click", () => { done.hidden = true; book.hidden = false; f.name.focus(); });
    $("#copy-message").addEventListener("click", async e => {
      const b = e.currentTarget, node = $("#message-text");
      let ok = false;
      try { await navigator.clipboard.writeText(node.textContent); ok = true; } catch (err) {
        getSelection().selectAllChildren(node); ok = document.execCommand("copy");
      }
      b.textContent = ok ? "Copied" : "Select the text to copy"; setTimeout(() => { b.textContent = "Copy message"; }, 2500);
    });
  }
})();
