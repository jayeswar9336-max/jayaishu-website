/* Draws a saree blouse from a set of choices. Used on Home, Design and Book. */
(function () {
  const OPTIONS = {
    neck: [
      ["v", "V-neck"], ["boat", "Boat neck"], ["high", "High neck"],
      ["halter", "Halter"], ["backless", "Backless"], ["corset", "Corset"]
    ],
    sleeve: [["none", "Sleeveless"], ["short", "Short"], ["elbow", "Elbow length"]],
    work: [
      ["plain", "Plain"], ["aari", "Aari"], ["maggam", "Maggam"], ["zardozi", "Zardozi"],
      ["mirror", "Mirror work"], ["pearl", "Pearl work"], ["cutdana", "Cut-dana"]
    ],
    colour: [
      ["magenta", "Magenta", "#b5124c"], ["red", "Red", "#c01d2b"], ["orange", "Burnt orange", "#d2571a"],
      ["marigold", "Marigold", "#e0a11b"], ["olive", "Olive green", "#6f8632"], ["emerald", "Emerald", "#17624a"],
      ["teal", "Teal", "#0f6470"], ["navy", "Navy", "#1e2450"], ["plum", "Plum", "#4b1c50"],
      ["pink", "Rose pink", "#cf6d82"], ["cream", "Cream", "#e6dcc0"], ["black", "Black", "#232326"]
    ]
  };
  const DEFAULTS = { neck: "v", sleeve: "elbow", work: "maggam", colour: "magenta", border: "magenta", princess: true, padded: false, piping: false, latkan: true };
  const NO_SLEEVE = ["halter", "corset"];

  const SIDES = "C 276,100 274,140 284,165 L 270,285 Q 200,298 130,285 L 116,165 C 126,140 124,100 112,72 Z";
  const HEM = "M 130,285 Q 200,298 270,285";
  const NECKS = {
    v:        { body: "M 154,58 C 158,100 180,145 200,172 C 220,145 242,100 246,58 L 288,72 " + SIDES, line: "M 154,58 C 158,100 180,145 200,172 C 220,145 242,100 246,58", back: "M 154,58 Q 200,84 246,58 C 242,100 220,145 200,172 C 180,145 158,100 154,58 Z" },
    boat:     { body: "M 134,64 Q 200,108 266,64 L 288,72 " + SIDES, line: "M 134,64 Q 200,108 266,64", back: "M 134,64 Q 200,78 266,64 Q 200,108 134,64 Z" },
    high:     { body: "M 166,56 Q 200,76 234,56 L 288,72 " + SIDES, line: "M 166,56 Q 200,76 234,56", collar: "M 166,56 L 169,30 Q 200,42 231,30 L 234,56 Q 200,76 166,56 Z", collarLine: "M 169,30 Q 200,42 231,30" },
    halter:   { body: "M 172,48 Q 200,66 228,48 C 238,92 258,132 284,165 L 270,285 Q 200,298 130,285 L 116,165 C 142,132 162,92 172,48 Z", line: "M 172,48 Q 200,66 228,48 C 238,92 258,132 284,165 M 172,48 C 162,92 142,132 116,165", back: "M 172,48 Q 200,30 228,48 Q 200,66 172,48 Z" },
    backless: { body: "M 150,60 C 142,150 148,232 200,236 C 252,232 258,150 250,60 L 288,72 " + SIDES, line: "M 150,60 C 142,150 148,232 200,236 C 252,232 258,150 250,60" },
    corset:   { body: "M 122,130 C 138,98 186,104 200,138 C 214,104 262,98 278,130 L 284,170 L 268,278 L 200,314 L 132,278 L 116,170 Z", line: "M 122,130 C 138,98 186,104 200,138 C 214,104 262,98 278,130", hem: "M 132,278 L 200,314 L 268,278" }
  };
  // Left sleeves; the right one is mirrored.
  const SLEEVES = {
    short: { shape: "M 112,72 C 88,84 72,116 60,154 L 102,178 L 116,165 C 126,140 124,100 112,72 Z", hem: "M 60,154 L 102,178", inner: "M 62,147 L 106,172" },
    elbow: { shape: "M 112,72 C 84,86 58,140 34,208 L 84,232 L 116,165 C 126,140 124,100 112,72 Z", hem: "M 34,208 L 84,232", inner: "M 38,197 L 89,221" }
  };

  const ring = (n, r, fn) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return fn(+(Math.cos(a) * r).toFixed(2), +(Math.sin(a) * r).toFixed(2)); }).join("");
  const MOTIFS = {
    aari: g => ring(5, 3.4, (x, y) => `<circle cx="${x}" cy="${y}" r="2.1" fill="none" stroke="${g}" stroke-width="1.1"/>`) + `<path d="M0,5 Q3,9 1,12" fill="none" stroke="${g}" stroke-width="1"/>`,
    maggam: g => ring(6, 3.9, (x, y) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${g}"/>`) + `<circle r="2" fill="#fff3cf"/>`,
    zardozi: g => `<path d="M0,-6 C6,-4 6,5 0,6 C-5,6 -6,0 -2,-1 C1,-1 1,3 -1,3" fill="none" stroke="${g}" stroke-width="1.7" stroke-linecap="round"/>`,
    mirror: g => `<circle r="4.6" fill="${g}"/><circle r="3.1" fill="#e9f1f4"/><path d="M-1.8,.8 L.8,-1.8" stroke="#fff" stroke-width="1.2"/>`,
    pearl: () => `<circle cy="-2.6" r="2.2" fill="#fbf6ec"/><circle cx="-2.5" cy="1.8" r="2.2" fill="#f1e8d8"/><circle cx="2.5" cy="1.8" r="2.2" fill="#fbf6ec"/>`,
    cutdana: g => ring(8, 5.4, (x, y) => `<path d="M${x * .35},${y * .35} L${x},${y}" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/>`)
  };

  const label = (group, key) => (OPTIONS[group].find(o => o[0] === key) || [, ""])[1];
  const hex = key => (OPTIONS.colour.find(c => c[0] === key) || OPTIONS.colour[0])[2];
  const valid = (group, key) => OPTIONS[group].some(o => o[0] === key);
  let serial = 0;

  function clean(input) {
    const s = Object.assign({}, DEFAULTS, input);
    ["neck", "sleeve", "work", "colour"].forEach(k => { if (!valid(k, s[k])) s[k] = DEFAULTS[k]; });
    if (!valid("colour", s.border)) s.border = s.colour;
    if (NO_SLEEVE.includes(s.neck)) s.sleeve = "none";
    return s;
  }

  function scatter(x0, x1, y0, y1, dx, dy, ref, scale) {
    let out = "", row = 0;
    for (let y = y0; y <= y1; y += dy, row++)
      for (let x = x0 + (row % 2 ? dx / 2 : 0); x <= x1; x += dx)
        out += `<use href="#${ref}" transform="translate(${x},${y}) scale(${scale})"/>`;
    return out;
  }

  function tassel(x, y, fill, gold) {
    return `<g transform="translate(${x},${y})"><path d="M0,0 L9,22 Q0,27 -9,22 Z" fill="${fill}"/><path d="M-3,8 L3,8 M-6,15 L6,15 M-9,22 Q0,27 9,22" stroke="${gold}" stroke-width="2" fill="none"/><circle r="2.6" fill="${gold}"/></g>`;
  }

  function draw(input, opts) {
    const s = clean(input), mini = opts && opts.mini, id = "bl" + (++serial);
    const n = NECKS[s.neck], base = hex(s.colour), trim = hex(s.border);
    const light = s.colour === "cream" || s.colour === "marigold";
    const gold = light ? "#93661a" : "#e3bd6a";
    const sl = s.sleeve !== "none" ? SLEEVES[s.sleeve] : null;
    const worked = s.work !== "plain", hem = n.hem || HEM;
    const mirror = inner => inner + `<g transform="translate(400,0) scale(-1,1)">${inner}</g>`;

    const edge = (d, w) => `<path d="${d}" fill="none" stroke="${trim}" stroke-width="${w}"/>` +
      (worked
        ? `<path d="${d}" fill="none" stroke="${gold}" stroke-width="${w * .62}" stroke-dasharray="2.4 2.6"/><path d="${d}" fill="none" stroke="${gold}" stroke-width="${w * .16}"/>`
        : "") ;

    let g = `<defs>
      <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".55" stop-color="#000" stop-opacity=".06"/><stop offset=".72" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
      <linearGradient id="${id}a" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
      <clipPath id="${id}b"><path d="${n.body}"/></clipPath>${sl ? `<clipPath id="${id}c"><path d="${sl.shape}"/></clipPath>` : ""}
      ${worked ? `<g id="${id}m">${MOTIFS[s.work](gold)}</g>` : ""}</defs>`;

    if (n.back) g += `<path d="${n.back}" fill="${base}"/><path d="${n.back}" fill="#000" opacity=".42"/>`;

    if (sl) {
      g += mirror(`<path d="${sl.shape}" fill="${base}"/>` +
        (worked && !mini ? `<g clip-path="url(#${id}c)">${scatter(36, 126, 84, 232, 17, 15, id + "m", .8)}</g>` : "") +
        `<path d="${sl.shape}" fill="url(#${id}a)"/>` +
        (worked ? `<g clip-path="url(#${id}c)">${edge(sl.inner, 13)}</g>` : `<path d="${sl.hem}" stroke="${trim}" stroke-width="5"/>`) +
        (s.piping ? `<path d="${sl.hem}" stroke="${gold}" stroke-width="3" stroke-linecap="round"/>` : ""));
    }

    g += `<path d="${n.body}" fill="${base}"/><path d="${n.body}" fill="url(#${id}s)"/>`;
    if (worked && !mini) g += `<g clip-path="url(#${id}b)">${scatter(104, 300, 92, 262, 32, 25, id + "m", 1)}</g>`;

    const seam = `fill="none" stroke="#000" stroke-opacity=".38" stroke-width="1.6"`;
    if (s.neck === "corset") g += `<g clip-path="url(#${id}b)"><path d="M146,100 L158,300 M172,100 L180,310 M200,130 V316 M228,100 L220,310 M254,100 L242,300" ${seam}/></g>`;
    else if (s.princess) g += `<g clip-path="url(#${id}b)"><path d="M119,128 C152,150 160,200 158,296 M281,128 C248,150 240,200 242,296" ${seam}/></g>`;
    if (s.padded && s.neck !== "backless") g += `<g clip-path="url(#${id}b)"><path d="M132,190 Q160,222 192,196 M268,190 Q240,222 208,196" ${seam} stroke-dasharray="4 3"/></g>`;
    if (!mini) g += `<path d="M 112,72 C 124,100 126,140 116,165 M 288,72 C 276,100 274,140 284,165" ${seam} ${NO_SLEEVE.includes(s.neck) ? 'opacity="0"' : ""}/>`;

    g += `<g clip-path="url(#${id}b)">${edge(hem, 30)}</g>`;
    if (n.collar) g += `<path d="${n.collar}" fill="${base}"/><path d="${n.collar}" fill="#000" opacity=".12"/>` + edge(n.collarLine, 7);
    g += `<g clip-path="url(#${id}b)">${edge(n.line, worked ? 20 : 7)}</g>`;
    if (s.piping) g += `<path d="${n.line}" fill="none" stroke="${gold}" stroke-width="3"/><path d="${hem}" fill="none" stroke="${gold}" stroke-width="3"/>`;

    if (s.neck === "backless") {
      const a = s.latkan ? 168 : 138;
      g += `<path d="M148,96 Q176,112 200,106 Q224,112 252,96 M200,106 C178,84 170,108 200,106 C222,84 230,108 200,106 M200,106 Q190,134 186,${a - 18} M200,106 Q212,136 216,${a}" fill="none" stroke="${trim}" stroke-width="3.4" stroke-linecap="round"/>`;
      if (s.latkan) g += tassel(186, a - 18, trim, gold) + tassel(216, a, trim, gold);
    } else if (s.latkan && !mini) {
      const start = s.neck === "corset" ? "278,130" : s.neck === "boat" ? "266,64" : s.neck === "v" ? "246,58" : "230,48";
      const low = s.neck === "corset" ? 44 : 0;
      g += `<path d="M${start} C 268,${14 + low} 322,${10 + low} 338,${54 + low} M${start} C 276,${26 + low} 346,${6 + low} 366,${82 + low}" fill="none" stroke="${trim}" stroke-width="3" stroke-linecap="round"/>` + tassel(338, 54 + low, trim, gold) + tassel(366, 82 + low, trim, gold);
    }

    const name = describe(s).replace(/&/g, "&amp;");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 0 364 324" ${mini ? 'aria-hidden="true"' : `role="img" aria-label="${name}"`}>${g}</svg>`;
  }

  function describe(input) {
    const s = clean(input), parts = [];
    const sleeve = NO_SLEEVE.includes(s.neck) ? "" : ", " + (s.sleeve === "none" ? "sleeveless" : label("sleeve", s.sleeve).toLowerCase() + " sleeves");
    parts.push(`${label("colour", s.colour)} ${s.neck === "v" ? "V-neck" : label("neck", s.neck).toLowerCase()} blouse${sleeve}`);
    if (s.border !== s.colour) parts.push(`${label("colour", s.border).toLowerCase()} borders`);
    parts.push(s.work === "plain" ? "no handwork" : /work$/.test(label("work", s.work)) ? label("work", s.work).toLowerCase() : label("work", s.work) + " handwork");
    if (s.princess && s.neck !== "corset") parts.push("princess cut");
    if (s.padded) parts.push("padded");
    if (s.piping) parts.push("piping");
    if (s.latkan) parts.push("latkans (tassels)");
    return parts.join(", ");
  }

  const KEYS = ["neck", "sleeve", "work", "colour", "border"], FLAGS = ["princess", "padded", "piping", "latkan"];
  function toQuery(s) {
    const q = new URLSearchParams();
    KEYS.forEach(k => q.set(k, s[k]));
    FLAGS.forEach(k => q.set(k, s[k] ? "1" : "0"));
    return q.toString();
  }
  function fromQuery(text) {
    const q = new URLSearchParams(text);
    if (!q.has("neck")) return null;
    const s = {};
    KEYS.forEach(k => { if (q.has(k)) s[k] = q.get(k); });
    FLAGS.forEach(k => { if (q.has(k)) s[k] = q.get(k) === "1"; });
    return clean(s);
  }

  window.Blouse = { OPTIONS, DEFAULTS, NO_SLEEVE, draw, describe, clean, toQuery, fromQuery };
})();
