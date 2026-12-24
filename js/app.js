{
const $ = id => document.getElementById(id);
const byId = id => GEMS.find(g => g.id === id);
// 200000 becomes ₹2,00,000 (Indian comma style)
const rupees = n => "₹" + n.toLocaleString("en-IN");
const priceText = g => `${rupees(g.price[0])} – ${rupees(g.price[1])}`;

/* ---------- 1. Drawing the gems as SVG ---------- */
// Mix two hex colours. t = 0 gives the first, t = 1 gives the second.
function mix(a, b, t) {
  const part = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  return "rgb(" + [1, 3, 5].map(i => Math.round(part(a, i) + (part(b, i) - part(a, i)) * t)).join() + ")";
}
// Light comes from the top left, so facets facing that way are lighter.
function shade(g, x, y, extra = 0) {
  const [dark, mid, light] = g.shades;
  const t = Math.max(0, Math.min(1, 0.5 - (x + y) / 170 + extra));
  return t < 0.5 ? mix(dark, mid, t * 2) : mix(mid, light, t * 2 - 1);
}
function ring(n, r, turn) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i + turn) / n * 2 * Math.PI;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
}
function poly(points, fill) {
  return `<polygon points="${points.map(p => p.map(v => v.toFixed(1)).join()).join(" ")}" fill="${fill}" stroke="${fill}" stroke-width=".4"/>`;
}
const middle = ps => [0, 1].map(k => ps.reduce((s, p) => s + p[k], 0) / ps.length);
function facet(g, points, extra) { return poly(points, shade(g, ...middle(points), extra)); }

function faceted(g) {
  let out = "";
  if (g.shape === "round") {
    const a = ring(16, 48, 0), b = ring(16, 36, .5), c = ring(8, 25, .5);
    for (let i = 0; i < 16; i++) {
      const j = (i + 1) % 16;
      out += facet(g, [a[i], a[j], b[i]], i % 2 ? .12 : -.08) + facet(g, [b[i], b[j], a[j]], i % 2 ? -.15 : .1);
    }
    out += poly(b, g.shades[1]);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      out += facet(g, [b[i * 2], b[i * 2 + 1], c[i]], .18) + facet(g, [b[i * 2 + 1], b[(i * 2 + 2) % 16], c[j], c[i]], i % 2 ? .05 : -.18);
    }
    out += poly(c, shade(g, -12, -12));
    return out + poly([c[4], c[5], c[6], [0, 0]], shade(g, -40, -40));
  }
  // Step cuts: the same outline drawn smaller and smaller
  const w = g.shape === "step" ? 37 : 43, h = 47, cut = 14;
  const outline = s => [[-w+cut,-h],[w-cut,-h],[w,-h+cut],[w,h-cut],[w-cut,h],[-w+cut,h],[-w,h-cut],[-w,-h+cut]].map(p => p.map(v => v * s));
  const sizes = [1, .8, .6];
  for (let k = 0; k < 2; k++) {
    const o = outline(sizes[k]), n = outline(sizes[k + 1]);
    for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; out += facet(g, [o[i], o[j], n[j], n[i]], k ? .1 : -.06); }
  }
  const t = outline(.6);
  return out + poly(t, shade(g, -8, -8)) + poly([t[7], t[0], t[1], [-w * .5, h * .35]], shade(g, -38, -38));
}
function rounded(g) {
  const [dark, mid, light] = g.shades, id = "grad-" + g.id;
  const rx = g.shape === "ball" ? 45 : 37, ry = g.shape === "ball" ? 45 : 47;
  const body = `<ellipse rx="${rx}" ry="${ry}" `;
  let extra = "";
  if (g.shape === "eye") extra = `<path d="M0-45Q7 0 0 45Q-7 0 0-45Z" fill="#fffde0"/>`;
  if (g.shape === "opal") {
    const colours = ["#12c2a9","#ff5a4f","#2f6bff","#ffbe1a","#63d13e","#c94fe0","#18b4f0"];
    // Many small overlapping flakes give the "play of colour"
    let flakes = "";
    for (let i = 0; i < 70; i++) {
      const a = i * 2.4, r = 5.6 * Math.sqrt(i), x = r * Math.cos(a) * .85, y = r * Math.sin(a), s = 5 + (i * 7) % 6;
      flakes += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${s}" ry="${s * .45}" transform="rotate(${i * 47 % 180} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${colours[i * 3 % 7]}" opacity="${.35 + (i % 4) * .15}"/>`;
    }
    extra = `<clipPath id="clip-opal">${body}/></clipPath><g clip-path="url(#clip-opal)">${flakes}</g>`;
  }
  return `<radialGradient id="${id}" cx=".35" cy=".28" r=".8"><stop stop-color="${light}"/><stop offset=".45" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>` +
    body + `fill="url(#${id})"/>` + extra + `<ellipse cx="-13" cy="-24" rx="10" ry="6" transform="rotate(-35 -13 -24)" fill="#fff" opacity=".75"/>`;
}
const drawing = g => ["round", "step", "oct"].includes(g.shape) ? faceted(g) : rounded(g);
// Every gem is drawn once as a <symbol>, then reused with <use>.
document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">` +
  GEMS.map(g => `<symbol id="gem-${g.id}" viewBox="-50 -50 100 100">${drawing(g)}</symbol>`).join("") + "</svg>");
const picture = g => `<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#gem-${g.id}"/></svg>`;

/* ---------- 2. The pendant at the top ---------- */
{
  const around = ["yellow-sapphire","emerald","diamond","pearl","coral","hessonite","blue-sapphire","cats-eye"];
  const cx = 250, cy = 225;
  const fit = id => ["step", "oct"].includes(byId(id).shape) ? .86 : 1; // keep the corners inside the gold ring
  const setting = (id, x, y, r) => `<g role="button" tabindex="0" data-open="${id}" aria-label="Open ${byId(id).name}">
    <circle cx="${x}" cy="${y}" r="${r + 9}" fill="#a86c08"/><circle cx="${x - 2}" cy="${y - 2}" r="${r + 7}" fill="#f2b632"/>
    <circle cx="${x}" cy="${y}" r="${r + 1}" fill="#5a0a2c"/><use href="#gem-${id}" x="${x - r * fit(id)}" y="${y - r * fit(id)}" width="${r * 2 * fit(id)}" height="${r * 2 * fit(id)}"/></g>`;
  let s = `<path d="M60-10Q120 45 238 40M440-10Q380 45 262 40" fill="none" stroke="#f2b632" stroke-width="7" stroke-dasharray="1 10" stroke-linecap="round"/>
    <circle cx="250" cy="40" r="15" fill="none" stroke="#f2b632" stroke-width="7"/>
    <circle cx="255" cy="232" r="178" fill="#5a0a2c"/><circle cx="${cx}" cy="${cy}" r="175" fill="#d6951a"/><circle cx="${cx}" cy="${cy}" r="166" fill="#b80f56"/>`;
  s += ring(40, 171, 0).map(([x, y]) => `<circle cx="${cx + x}" cy="${cy + y}" r="4.5" fill="#ffe08a"/>`).join("");
  around.forEach((id, i) => { const a = (i * 45 - 90) * Math.PI / 180; s += setting(id, cx + 119 * Math.cos(a), cy + 119 * Math.sin(a), 32); });
  s += setting("ruby", cx, cy, 53) + `<path d="M250 400V425" stroke="#f2b632" stroke-width="7"/>` + setting("opal", 250, 470, 38);
  $("pendant").innerHTML = `<svg viewBox="40 0 420 522" role="group" aria-label="Pendant set with the ten stones">${s}</svg>`;
}

/* ---------- 3. Search, filters and cards ---------- */
$("colour").insertAdjacentHTML("beforeend", [...new Set(GEMS.map(g => g.colour))].map(c => `<option>${c}</option>`).join(""));
function showCards() {
  const text = $("search").value.trim().toLowerCase(), colour = $("colour").value, hard = $("hard").value;
  const found = GEMS.filter(g =>
    [g.name, g.hindi, g.script, g.family, g.sources].join(" ").toLowerCase().includes(text) &&
    (!colour || g.colour === colour) &&
    (!hard || (hard === "high" ? g.min >= 8 : hard === "mid" ? g.min >= 7 && g.min < 8 : g.min < 7)));
  const order = { cheap: (a, b) => a.price[0] - b.price[0], costly: (a, b) => b.price[1] - a.price[1], tough: (a, b) => b.min - a.min }[$("sort").value];
  if (order) found.sort(order);
  $("count").textContent = found.length ? `Showing ${found.length} of ${GEMS.length}` : "No stone matches. Try clearing a filter.";
  $("cards").innerHTML = found.map(g => `<button class="card" data-open="${g.id}">${picture(g)}<h3>${g.name}</h3>
    <span class="hindi">${g.hindi} · ${g.script}</span><span>${g.family}, hardness ${g.hardness}</span><b>${priceText(g)}</b><small>per carat, approx.</small></button>`).join("");
}
["search", "colour", "hard", "sort"].forEach(id => $(id).addEventListener("input", showCards));

/* ---------- 4. Details pop-up ---------- */
const ROWS = [["Family","family"],["Formula","formula"],["Hardness","hardness"],["Refractive index","ri"],["Specific gravity","sg"],
  ["Colour from","cause"],["Known sources","sources"],["Traditional planet","planet"]];
function openGem(id) {
  const g = byId(id);
  $("dbody").innerHTML = `<div class="dhead">${picture(g)}<div><h2 id="dname">${g.name}</h2><span class="hindi">${g.hindi} · ${g.script}</span><p class="price">${priceText(g)}<small> per carat, approx.</small></p></div></div>
    <dl>${ROWS.map(([label, key]) => `<dt>${label}</dt><dd>${g[key]}</dd>`).join("")}<dt>In jewellery</dt><dd>${g.jewellery}</dd><dt>Other uses</dt><dd>${g.other}</dd><dt>How to spot it</dt><dd>${g.spot}</dd><dt>Common fakes</dt><dd>${g.fakes}</dd><dt>Warning signs</dt><dd>${g.warning}</dd><dt>Care</dt><dd>${g.care}</dd></dl>
    <button class="btn" id="close">Close</button>`;
  $("close").onclick = () => $("detail").close();
  $("detail").showModal();
  $("detail").focus(); $("detail").scrollTop = 0;
}
document.addEventListener("click", e => { const el = e.target.closest("[data-open]"); if (el) openGem(el.dataset.open); });
$("pendant").addEventListener("keydown", e => {
  const el = e.target.closest("[data-open]");
  if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openGem(el.dataset.open); }
});
$("detail").addEventListener("click", e => { if (e.target === $("detail")) $("detail").close(); });

/* ---------- 5. Prices, uses, fakes and hardness ---------- */
// Log scale from ₹100 to ₹10,00,000, because prices differ by thousands of times.
const place = n => (Math.log10(n) - 2) / 4 * 100;
$("pricebars").innerHTML = `<div class="prow scale" aria-hidden="true"><span></span><div>${[["₹100",0],["₹1,000",25],["₹10,000",50],["₹1 lakh",75],["₹10 lakh",100]].map(([t, p]) => `<em style="left:${p}%">${t}</em>`).join("")}</div></div>` +
  [...GEMS].sort((a, b) => a.price[1] - b.price[1]).map(g => `<div class="prow"><span>${g.name}</span><div class="track"><i style="left:${place(g.price[0])}%;width:${place(g.price[1]) - place(g.price[0])}%;background:${g.shades[1]}"></i></div><b>${priceText(g)}</b></div>`).join("");
$("fakelist").innerHTML = GEMS.map(g => `<div class="use">${picture(g)}<div><h3>${g.name}</h3><p><b>${g.fakes}.</b></p><p>${g.warning}</p></div></div>`).join("");
$("uselist").innerHTML = GEMS.map(g => `<div class="use">${picture(g)}<div><h3>${g.name}</h3><p>${g.jewellery}.</p><p class="other">${g.other}</p></div></div>`).join("");
$("bars").innerHTML = [...GEMS].sort((a, b) => a.min - b.min).map(g =>
  `<div class="bar"><span>${g.name}</span><div><i style="width:${g.min * 10}%;background:${g.shades[1]};box-shadow:inset 0 0 0 1px ${g.shades[0]}"></i></div><b>${g.hardness}</b></div>`).join("");

/* ---------- 6. Compare ---------- */
["first", "second"].forEach(id => {
  $(id).innerHTML = GEMS.map(g => `<option value="${g.id}">${g.name}</option>`).join("");
  $(id).addEventListener("input", showCompare);
});
$("first").value = "ruby"; $("second").value = "blue-sapphire";
function showCompare() {
  const a = byId($("first").value), b = byId($("second").value);
  const verdict = a === b ? "Pick two different stones to compare them."
    : a.family === b.family ? `${a.name} and ${b.name} are the same mineral. Trace elements make the colour different.`
    : a.min === b.min ? "Different materials with similar hardness."
    : `${a.min > b.min ? a.name : b.name} is harder, so it can scratch ${a.min > b.min ? b.name : a.name}.`;
  $("table").innerHTML = `<table><thead><tr><td></td><th scope="col">${picture(a)}${a.name}</th><th scope="col">${picture(b)}${b.name}</th></tr></thead><tbody>` +
    [["Price per carat", g => priceText(g)], ["In jewellery", g => g.jewellery]].map(([label, f]) => `<tr><th scope="row">${label}</th><td>${f(a)}</td><td>${f(b)}</td></tr>`).join("") +
    ROWS.map(([label, key]) => `<tr><th scope="row">${label}</th><td>${a[key]}</td><td>${b[key]}</td></tr>`).join("") + `</tbody></table><p>${verdict}</p>`;
}

/* ---------- 7. Quiz ---------- */
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
let quiz;
function newQuiz() {
  quiz = { n: 0, score: 0, picked: null, questions: shuffle(GEMS).map(g => ({ answer: g.id,
    options: shuffle([g, ...shuffle(GEMS.filter(x => x !== g)).slice(0, 3)]).map(x => x.id) })) };
}
function showQuiz() {
  const q = quiz.questions[quiz.n];
  if (!q) {
    $("quizbox").innerHTML = `<p class="clue">You scored ${quiz.score} out of ${GEMS.length}.</p><button class="btn" id="again">Play again</button>`;
    $("again").onclick = () => { newQuiz(); showQuiz(); };
    return;
  }
  const g = byId(q.answer), done = quiz.picked !== null;
  $("quizbox").innerHTML = `<p>Question ${quiz.n + 1} of ${GEMS.length}. Score: ${quiz.score}</p><p class="clue">${g.clue}</p>
    <div class="options">${q.options.map(id => `<button data-pick="${id}" ${done ? "disabled" : ""} class="${done && id === q.answer ? "right" : done && id === quiz.picked ? "wrong" : ""}">${byId(id).name}</button>`).join("")}</div>` +
    (done ? `<p>${quiz.picked === q.answer ? "Correct." : `Not quite. The answer is ${g.name}.`} ${g.spot}</p><button class="btn" id="next">${quiz.n + 1 < GEMS.length ? "Next question" : "See my score"}</button>` : "");
  if (done) $("next").onclick = () => { quiz.n++; quiz.picked = null; showQuiz(); };
}
$("quizbox").addEventListener("click", e => {
  const pick = e.target.dataset.pick;
  if (!pick || quiz.picked !== null) return;
  quiz.picked = pick;
  if (pick === quiz.questions[quiz.n].answer) quiz.score++;
  showQuiz();
});

/* ---------- 8. Start ---------- */
newQuiz();
showCards();
showCompare();
showQuiz();
}
