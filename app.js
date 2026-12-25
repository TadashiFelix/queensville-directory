/* Queensville Business Directory — front end.
   Data comes from /api/businesses (a Netlify Function that reads Airtable
   with a token stored safely on Netlify, never in this file). */

// ---- Settings you might change ------------------------------------------
const SUBMIT_URL = "https://tally.so/r/Me8d9M"; // "List your business" link
const DATA_URL = "/api/businesses";
const SITE_URL = "https://queensvilledirectory.ca"; // used in shared links, so they always point at the live site
// "Recommend a Queensville business" Tally form. The site adds ?business=<name>, which a hidden
// field uses to preselect that business in the form's dropdown.
const RECOMMEND_URL = "https://tally.so/r/o9Ok7M";
const QUICK_SEARCHES = ["Electrician", "House cleaning", "Snow removal", "Back pain", "Realtor", "Catering", "Junk removal", "Eye exam"];
// -------------------------------------------------------------------------

const $ = (sel, el = document) => el.querySelector(sel);
const state = { all: [], query: "", category: "All", neighboursOnly: false, loaded: false };

const FIELD_WEIGHTS = { name: 6, keywords: 5, category: 3, person: 2, description: 2, area: 0.5 };
const STOP = new Set((window.SEARCH_STOPWORDS || []).map(normalize));
const NEEDS = (window.SEARCH_NEEDS || []).map(n => ({
  ...n,
  triggersN: n.triggers.map(normalize),
  termsN: n.terms.map(normalize),
}));

const CATEGORY_HUES = {
  "Home Services": 210, "Real Estate & Mortgages": 190, "Professional Services": 165, "Health & Wellness": 140,
  "Beauty & Personal Care": 45, "Fitness & Recreation": 20, "Childcare & Family Services": 330,
  "Pet Services": 30, "Food & Catering": 280, "Retail & Shopping": 250,
  "Events & Entertainment": 300, "Tech & Marketing": 350, "Automotive": 0,
};

// ---------- text helpers ----------
function normalize(s) {
  return String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim();
}
function stem(w) {
  if (w.length > 4) return w.replace(/(ings|ing|ers|er|es|s|ed)$/, "");
  return w.length > 3 ? w.replace(/s$/, "") : w;
}
function tokens(s) { return normalize(s).split(" ").filter(Boolean); }
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function safeUrl(u) {
  if (!u) return "";
  let s = String(u).trim();
  if (!/^https?:\/\//i.test(s)) s = "https://" + s.replace(/^\/+/, "");
  try { const url = new URL(s); return /^https?:$/.test(url.protocol) ? url.href : ""; } catch { return ""; }
}
function phoneE164(p) {
  let d = String(p || "").replace(/\D/g, "");
  if (d.length === 10) return "+1" + d;
  if (d.length === 11 && d[0] === "1") return "+" + d;
  return d ? "+" + d : "";
}
function prettyPhone(p) {
  const d = phoneE164(p).replace(/^\+1/, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : String(p || "");
}
function initials(name) {
  return (name || "?").replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase() || "?";
}
function websiteLabel(u) {
  let h = "", p = "";
  try { const url = new URL(u); h = url.hostname.replace(/^www\./, ""); p = url.pathname.replace(/\/+$/, ""); } catch {}
  const handle = p.split("/").filter(Boolean)[0];
  if (/instagram\.com$/.test(h)) return { label: "Instagram", host: handle ? "@" + handle : "instagram.com" };
  if (/facebook\.com$/.test(h)) return { label: "Facebook", host: "facebook.com" };
  if (/linktr\.ee$/.test(h)) return { label: "Links", host: "linktr.ee" + p };
  return { label: "Website", host: h };
}

// ---------- contact logic ----------
const FALLBACK_ORDER = ["Contact form", "Phone call", "Email", "Website"];
const PREFERS = {
  "Contact form": "Prefers their contact form", "Phone call": "Prefers a phone call",
  "Text message": "Prefers a text", "Email": "Prefers email", "Website": "Prefers you reach out online",
};

function contactOptions(b) {
  const opts = [];
  const tel = phoneE164(b.phone);
  const form = safeUrl(b.contactFormUrl);
  const web = safeUrl(b.website);
  if (form) opts.push({ key: "Contact form", label: "Send a message", sub: "Contact form", href: form, icon: "form", ext: true });
  if (tel) opts.push({ key: "Phone call", label: "Call", sub: prettyPhone(b.phone), href: "tel:" + tel, icon: "phone" });
  if (tel && b.preferred === "Text message") opts.push({ key: "Text message", label: "Text", sub: prettyPhone(b.phone), href: "sms:" + tel, icon: "sms" });
  if (b.email) opts.push({
    key: "Email", label: "Email", sub: b.email, icon: "mail",
    href: "mailto:" + encodeURIComponent(b.email).replace("%40", "@") + "?subject=" + encodeURIComponent("Found you on the Queensville Business Directory"),
  });
  if (web) { const w = websiteLabel(web); opts.push({ key: "Website", label: w.label === "Website" ? "Visit website" : w.label, sub: w.host, href: web, icon: "web", ext: true }); }
  return opts;
}
function primaryContact(b, opts = contactOptions(b)) {
  return opts.find(o => o.key === b.preferred) || FALLBACK_ORDER.map(k => opts.find(o => o.key === k)).find(Boolean) || null;
}

const ICONS = {
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  sms: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  web: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
  form: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2L7 14.2 2 9.3l6.9-1z"/>',
  gift: '<path d="M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
};
ICONS.thumb = '<path d="M7 10v12"/><path d="M15 5.9 14 10h5.8a2 2 0 0 1 1.9 2.6l-2.3 8a2 2 0 0 1-1.9 1.4H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.8a2 2 0 0 0 1.8-1.1L12 2a3.1 3.1 0 0 1 3 3.9z"/>';
ICONS.home = '<path d="M3 11 12 3l9 8"/><path d="M5 9.5V21h14V9.5"/><path d="M12 17.5s-3-1.8-3-3.9a1.6 1.6 0 0 1 3-.7 1.6 1.6 0 0 1 3 .7c0 2.1-3 3.9-3 3.9z"/>';
const NEIGHBOUR_LABEL = "Your Queensville neighbour";
const icon = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;
// WhatsApp logo (filled, unlike the outline icons above).
const WA_ICON = '<svg class="ic ic-wa" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.42-.08-.12-.27-.2-.57-.34m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41z"/></svg>';

// ---------- sharing + recommendations ----------
function businessUrl(b) { return `${SITE_URL}/#b/${encodeURIComponent(b.id)}`; }
function recLabel(n) { return `Recommended by ${n} ${n === 1 ? "neighbour" : "neighbours"}`; }
function whatsappHref(b) {
  const n = b.recommendations || 0;
  const lines = [
    `*${b.name}*${b.category ? ` (${b.category})` : ""}`,
    n ? `👍 Recommended by ${n} Queensville ${n === 1 ? "neighbour" : "neighbours"}` : "",
    businessUrl(b),
  ].filter(Boolean);
  return "https://wa.me/?text=" + encodeURIComponent(lines.join("\n"));
}
function recommendHref(b) {
  return `${RECOMMEND_URL}?business=${encodeURIComponent(b.name)}`;
}

// ---------- search ----------
// Extra words that count as part of a category's name in search. Not shown on the site.
const CATEGORY_SEARCH_WORDS = { "Food & Catering": "restaurants cafes" };

function buildIndex(b) {
  const fields = {
    name: b.name, keywords: b.keywords, person: b.contactPerson,
    category: [b.category, CATEGORY_SEARCH_WORDS[b.category]].filter(Boolean).join(" "),
    description: b.description, area: b.serviceArea,
  };
  const idx = {};
  for (const [k, v] of Object.entries(fields)) {
    const n = normalize(v);
    idx[k] = { text: ` ${n} `, stems: [...new Set(n.split(" ").filter(Boolean).map(stem))] };
  }
  return idx;
}

function matchedNeeds(qn) {
  const padded = ` ${qn} `;
  const qStems = new Set(qn.split(" ").map(stem));
  return NEEDS.filter(n => n.triggersN.some(t =>
    padded.includes(` ${t} `) || (!t.includes(" ") && qStems.has(stem(t)))
  ));
}

function termScore(term, f) {
  if (term.includes(" ")) return f.text.includes(` ${term} `) ? 1 : 0;
  const s = stem(term);
  if (f.stems.includes(s)) return 1;
  if (s.length >= 3 && f.stems.some(w => w.startsWith(s))) return 0.7;
  return 0;
}

function neighboursFirst(a, z) { return Number(!!z.neighbour) - Number(!!a.neighbour); }

function search(query) {
  const qn = normalize(query);
  if (!qn) return { results: null, needs: [] };
  const needs = matchedNeeds(qn);
  const terms = [];
  const seen = new Set();
  const add = (text, weight) => { if (text && !seen.has(text)) { seen.add(text); terms.push({ text, weight }); } };
  qn.split(" ").filter(w => w && !STOP.has(w)).forEach(w => add(w, 1));
  needs.forEach(n => n.termsN.forEach(t => add(t, 0.8)));
  // The whole query was filler words (e.g. "help"): nothing meaningful to match.
  if (!terms.length) return { results: [], needs };

  const scored = [];
  for (const b of state.all) {
    let score = 0;
    for (const t of terms) {
      let best = 0;
      for (const [field, w] of Object.entries(FIELD_WEIGHTS)) best = Math.max(best, w * termScore(t.text, b._idx[field]));
      score += best * t.weight;
    }
    if (score > 0) scored.push({ b, score });
  }
  // Equal scores: verified neighbours first, then businesses with more recommendations.
  scored.sort((a, z) => z.score - a.score || neighboursFirst(a.b, z.b) ||(z.b.recommendations || 0) - (a.b.recommendations || 0) || a.b.name.localeCompare(z.b.name));
  const top = scored[0]?.score || 0;
  // Drop weak, incidental matches (e.g. "house" matching realtors when searching "house cleaning").
  const cutoff = needs.length ? 0.4 : 0.25;
  const results = scored.filter(s => s.score >= top * cutoff).map(s => s.b);
  return { results, needs };
}

// ---------- rendering ----------
function avatar(b, cls = "avatar") {
  const hue = CATEGORY_HUES[b.category] ?? 160;
  const fallback = `<span class="${cls}" style="--h:${hue}" aria-hidden="true">${esc(initials(b.name))}</span>`;
  const logo = safeUrl(b.logo);
  if (!logo) return fallback;
  return `<span class="${cls} has-img" style="--h:${hue}" aria-hidden="true"><img src="${esc(logo)}" alt="" loading="lazy" onerror="this.parentNode.classList.remove('has-img');this.replaceWith(document.createTextNode('${esc(initials(b.name))}'))"></span>`;
}

function contactButton(opt, cls) {
  if (!opt) return "";
  const ext = opt.ext ? ' target="_blank" rel="noopener"' : "";
  return `<a class="${cls}" href="${esc(opt.href)}"${ext}>${icon(opt.icon)}<span>${esc(opt.label)}</span></a>`;
}

function cardHTML(b) {
  const primary = primaryContact(b);
  const hue = CATEGORY_HUES[b.category] ?? 160;
  return `
  <article class="card" data-id="${esc(b.id)}">
    ${b.neighbour ? `<p class="neighbour-banner">${icon("home")}<span>${NEIGHBOUR_LABEL}</span></p>` : ""}
    <div class="card-head">
      ${avatar(b)}
      <div class="card-title">
        <h3><button class="linklike" data-open="${esc(b.id)}">${esc(b.name)}</button></h3>
        ${b.category ? `<span class="badge" style="--h:${hue}">${esc(b.category)}</span>` : ""}
      </div>
    </div>
    ${b.recommendations ? `<p class="rec-pill">${icon("thumb")}<span>${recLabel(b.recommendations)}</span></p>` : ""}
    ${b.description ? `<p class="desc">${esc(b.description)}</p>` : ""}
    ${b.offer ? `<p class="offer-pill">${icon("gift")}<span>Neighbour offer available</span></p>` : ""}
    ${b.serviceArea ? `<p class="area">${icon("pin")}<span>${esc(b.serviceArea)}</span></p>` : ""}
    <div class="card-actions">
      ${contactButton(primary, "btn btn-primary")}
      <button class="btn btn-ghost" data-open="${esc(b.id)}">Details</button>
      <a class="btn btn-wa btn-icon" href="${esc(whatsappHref(b))}" target="_blank" rel="noopener" aria-label="Share ${esc(b.name)} on WhatsApp" title="Share on WhatsApp">${WA_ICON}</a>
    </div>
  </article>`;
}

// Built once after loading: buttons for wider screens, a dropdown for phones (CSS shows one of them).
function buildCategories() {
  const counts = state.all.reduce((m, b) => (b.category && (m[b.category] = (m[b.category] || 0) + 1), m), {});
  const cats = [["All", state.all.length], ...Object.keys(counts).sort().map(c => [c, counts[c]])];
  $("#categories").innerHTML = cats.map(([c, n]) => `<button class="chip" data-cat="${esc(c)}">${esc(c)} <span>${n}</span></button>`).join("");
  $("#categorySelect").innerHTML = cats.map(([c, n]) => `<option value="${esc(c)}">${esc(c === "All" ? "All categories" : c)} (${n})</option>`).join("");
  $("#catFilter").hidden = false;
  $("#neighbourFilter").innerHTML = `${icon("home")}Neighbour-owned only`;
  $("#neighbourFilter").hidden = !state.all.some(b => b.neighbour);
}

// Keeps both versions showing the selected category.
function syncCategories() {
  document.querySelectorAll("#categories .chip").forEach(el => {
    const on = el.dataset.cat === state.category;
    el.classList.toggle("active", on);
    el.setAttribute("aria-pressed", on);
  });
  $("#categorySelect").value = state.category;
  $("#neighbourFilter").classList.toggle("active", state.neighboursOnly);
  $("#neighbourFilter").setAttribute("aria-pressed", state.neighboursOnly);
}

function render() {
  if (!state.loaded) return;
  syncCategories();
  const { results, needs } = search(state.query);
  let list = results || [...state.all].sort((a, z) => neighboursFirst(a, z) || a.name.localeCompare(z.name));
  if (state.category !== "All") list = list.filter(b => b.category === state.category);
  const hiddenByNeighbourFilter = state.neighboursOnly ? list.filter(b => !b.neighbour).length : 0;
  if (state.neighboursOnly) list = list.filter(b => b.neighbour);

  const meta = $("#meta");
  const needNames = needs.map(n => n.need);
  const resultsEl = $("#results");

  if (!list.length) {
    meta.textContent = "";
    // Nearby businesses do match: offer those instead of saying nothing was found.
    if (hiddenByNeighbourFilter) {
      const n = hiddenByNeighbourFilter;
      resultsEl.innerHTML = `
      <div class="empty">
        <h2>No neighbour-owned matches yet</h2>
        <p>${n} other local ${n === 1 ? "business matches" : "businesses match"} what you're looking for.</p>
        <div class="empty-actions"><button class="btn btn-primary" data-all-owners>Show all matches</button></div>
      </div>`;
      return;
    }
    const what = needNames.length ? needNames.join(" or ") : `“${state.query}”`;
    const inCat = state.category !== "All" ? ` in ${state.category}` : "";
    resultsEl.innerHTML = `
      <div class="empty">
        <h2>${needNames.length ? `No ${esc(what)} businesses listed yet${esc(inCat)}` : `No matches for ${esc(what)}${esc(inCat)}`}</h2>
        <p>${needNames.length
          ? "We're still growing. Know a great local one? Suggest them so your neighbours can find them too."
          : "Try a simpler word (like “painter” instead of “painting my living room”), or browse by category."}</p>
        <div class="empty-actions">
          <a class="btn btn-primary" href="${esc(SUBMIT_URL)}" target="_blank" rel="noopener">Suggest a business</a>
          <button class="btn btn-ghost" data-reset>See all businesses</button>
        </div>
      </div>`;
    return;
  }

  const count = `${list.length} ${list.length === 1 ? "business" : "businesses"}`;
  meta.innerHTML = state.query
    ? `${count} for <strong>${esc(state.query)}</strong>${needNames.length ? ` <span class="muted">· matched ${esc(needNames.join(", "))}</span>` : ""}`
    : count;
  resultsEl.innerHTML = list.map(cardHTML).join("");
}

// ---------- detail dialog ----------
const dialog = $("#detail");

function openDetail(id, push = true) {
  const b = state.all.find(x => x.id === id);
  if (!b) return;
  const opts = contactOptions(b);
  const primary = primaryContact(b, opts);
  const others = opts.filter(o => o !== primary);
  const reviews = safeUrl(b.reviewsUrl);
  const hue = CATEGORY_HUES[b.category] ?? 160;

  $("#detailBody").innerHTML = `
    <button class="close" data-close aria-label="Close">×</button>
    <div class="detail-head">
      ${avatar(b, "avatar avatar-lg")}
      <div>
        <h2 id="detailName">${esc(b.name)}</h2>
        ${b.category ? `<span class="badge" style="--h:${hue}">${esc(b.category)}</span>` : ""}
      </div>
    </div>

    ${b.neighbour ? `<div class="neighbour-note">${icon("home")}<div>
      <strong>${NEIGHBOUR_LABEL}</strong>
      ${b.residentSince ? `<p>Queensville resident since ${esc(b.residentSince)}.</p>` : ""}
      <p class="small">We've confirmed this owner lives in Queensville. This isn't a check of their licence, insurance or work.</p>
    </div></div>` : ""}

    ${primary ? `<div class="primary-contact">
      ${contactButton(primary, "btn btn-primary btn-lg")}
      <p class="muted small">${esc(primary.sub)}${b.preferred ? ` · ${esc(PREFERS[primary.key] || "Preferred contact")}` : ""}</p>
    </div>` : ""}

    ${others.length || reviews ? `<ul class="contact-list">
      ${others.map(o => `<li><a href="${esc(o.href)}"${o.ext ? ' target="_blank" rel="noopener"' : ""}>${icon(o.icon)}<span><strong>${esc(o.label)}</strong><small>${esc(o.sub)}</small></span></a></li>`).join("")}
      ${reviews ? `<li><a href="${esc(reviews)}" target="_blank" rel="noopener">${icon("star")}<span><strong>Google reviews</strong><small>See what others say</small></span></a></li>` : ""}
    </ul>` : ""}

    ${b.offer ? `<div class="offer">${icon("gift")}<div><strong>Neighbour offer</strong><p>${esc(b.offer)}</p></div></div>` : ""}

    <section class="recs">
      <h3>${icon("thumb")}${b.recommendations ? recLabel(b.recommendations) : "Neighbour recommendations"}</h3>
      ${(b.quotes || []).length
        ? `<ul class="quotes">${b.quotes.map(q => `<li><p>“${esc(q.text)}”</p>${q.name ? `<small>${esc(q.name)}</small>` : ""}</li>`).join("")}</ul>`
        : (b.recommendations ? "" : `<p class="muted small">No recommendations yet. Used them? Be the first.</p>`)}
      <a class="recommend-link" href="${esc(recommendHref(b))}" target="_blank" rel="noopener">Recommend this business</a>
    </section>

    ${b.description ? `<h3>About</h3><p class="full-desc">${esc(b.description)}</p>` : ""}

    <dl class="facts">
      ${b.contactPerson ? `<div><dt>${icon("user")}Contact</dt><dd>${esc(b.contactPerson)}</dd></div>` : ""}
      ${b.serviceArea ? `<div><dt>${icon("pin")}Serves</dt><dd>${esc(b.serviceArea)}</dd></div>` : ""}
    </dl>

    <a class="btn btn-wa btn-lg" href="${esc(whatsappHref(b))}" target="_blank" rel="noopener">${WA_ICON}<span>Share on WhatsApp</span></a>
  `;
  if (!dialog.open) dialog.showModal();
  if (push) history.replaceState(null, "", `${location.pathname}${location.search}#b/${encodeURIComponent(id)}`);
}

function closeDetail() {
  if (dialog.open) dialog.close();
}
dialog.addEventListener("close", () => {
  if (location.hash.startsWith("#b/")) history.replaceState(null, "", location.pathname + location.search);
});
dialog.addEventListener("click", e => {
  if (e.target === dialog || e.target.closest("[data-close]")) closeDetail();
});

// ---------- wiring ----------
const input = $("#q");
let urlTimer;
function setQuery(q, { updateInput = false } = {}) {
  state.query = q;
  if (updateInput) input.value = q;
  $("#clearBtn").hidden = !q;
  render();
  clearTimeout(urlTimer);
  urlTimer = setTimeout(() => {
    const url = new URL(location.href);
    q ? url.searchParams.set("q", q) : url.searchParams.delete("q");
    history.replaceState(null, "", url);
  }, 400);
}

input.addEventListener("input", e => setQuery(e.target.value));
$("#searchForm").addEventListener("submit", e => { e.preventDefault(); input.blur(); $("#meta").scrollIntoView({ behavior: "smooth", block: "start" }); });
$("#clearBtn").addEventListener("click", () => { setQuery("", { updateInput: true }); input.focus(); });

document.addEventListener("click", e => {
  const open = e.target.closest("[data-open]");
  if (open) return openDetail(open.dataset.open);
  const cat = e.target.closest("[data-cat]");
  if (cat) { state.category = cat.dataset.cat; return render(); }
  const quick = e.target.closest("[data-quick]");
  if (quick) { state.category = "All"; return setQuery(quick.dataset.quick, { updateInput: true }); }
  if (e.target.closest("#neighbourFilter")) { state.neighboursOnly = !state.neighboursOnly; return render(); }
  if (e.target.closest("[data-all-owners]")) { state.neighboursOnly = false; return render(); }
  if (e.target.closest("[data-reset]")) { state.category = "All"; state.neighboursOnly = false; setQuery("", { updateInput: true }); }
});

$("#categorySelect").addEventListener("change", e => { state.category = e.target.value; render(); });

document.querySelectorAll("[data-submit-link]").forEach(a => (a.href = SUBMIT_URL));
$("#quickSearches").innerHTML = QUICK_SEARCHES.map(q => `<button class="quick-chip" data-quick="${esc(q)}">${esc(q)}</button>`).join("");

function skeleton() {
  $("#results").innerHTML = Array.from({ length: 6 }, () => `<div class="card skeleton"><div class="sk sk-head"></div><div class="sk"></div><div class="sk short"></div></div>`).join("");
}

async function load() {
  skeleton();
  try {
    const res = await fetch(DATA_URL, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.all = (data.businesses || []).filter(b => b.name).map(b => ({ ...b, name: b.name.trim(), _idx: buildIndex(b) }));
    state.loaded = true;
    buildCategories();
    const q = new URL(location.href).searchParams.get("q");
    if (q) input.value = q;
    setQuery(q || "");
    const m = location.hash.match(/^#b\/(.+)$/);
    if (m) openDetail(decodeURIComponent(m[1]), false);
  } catch (err) {
    console.error("Could not load businesses:", err);
    $("#results").innerHTML = `
      <div class="empty">
        <h2>We couldn't load the directory right now</h2>
        <p>Please try again in a moment.</p>
        <div class="empty-actions"><button class="btn btn-primary" id="retry">Try again</button></div>
      </div>`;
    $("#retry").addEventListener("click", load);
  }
}
load();
