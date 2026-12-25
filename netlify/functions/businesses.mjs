// GET /api/businesses
// Reads Active businesses from Airtable and returns only public fields.
// The Airtable token lives in Netlify's environment variables, never in the page.
//
// Required Netlify environment variables:
//   AIRTABLE_TOKEN   - personal access token, scope data.records:read, access to this base only
// Optional (defaults match the current base):
//   AIRTABLE_BASE_ID - appIO3mRZ5iyhd5pw
//   AIRTABLE_TABLE   - Businesses table id

const BASE_ID = process.env.AIRTABLE_BASE_ID || "appIO3mRZ5iyhd5pw";
const TABLE = process.env.AIRTABLE_TABLE || "tblTn2dyPGLeJoM4V";

// Only these fields ever leave Airtable. Vetting Notes, Status, dates etc. stay private.
const FIELDS = {
  name: "Business Name",
  contactPerson: "Contact Person",
  category: "Category",
  description: "Business Description",
  serviceArea: "Service Area",
  phone: "Phone Number",
  email: "Email",
  website: "Website/Social Media",
  offer: "Community Offer",
  reviewsUrl: "Google Reviews Link",
  logo: "Logo/Photo",
  preferred: "Preferred Contact Method",
  contactFormUrl: "Contact Form URL",
  keywords: "Search Keywords",
  neighbour: "Neighbour Verified",        // checkbox: owner confirmed to live in Queensville
  residentSince: "Resident Since",        // optional year, only sent for verified neighbours
  recCount: "Recommendation Count",      // count of Approved rows in the Recommendations table
  recComments: "Recommendation Comments", // latest 3 approved comments (lookup)
  recNames: "Recommendation Names",       // first names for those comments, same order (lookup)
};

export default async () => {
  const token = process.env.AIRTABLE_TOKEN;
  if (!token) return json({ error: "AIRTABLE_TOKEN is not set" }, 500);

  try {
    const businesses = [];
    let offset;
    do {
      const params = new URLSearchParams({ filterByFormula: "{Status} = 'Active'", pageSize: "100" });
      Object.values(FIELDS).forEach(f => params.append("fields[]", f));
      if (offset) params.set("offset", offset);

      const res = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${TABLE}?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        console.error("Airtable error", res.status, await res.text());
        return json({ error: "Could not load businesses" }, 502);
      }
      const data = await res.json();
      for (const r of data.records) businesses.push(toPublic(r));
      offset = data.offset;
    } while (offset);

    return json({ businesses, updated: new Date().toISOString() }, 200, {
      // Browsers re-check each visit; Netlify's CDN caches for 5 min so Airtable
      // is called rarely and the site stays fast. New approvals show up within ~5 min.
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Netlify-CDN-Cache-Control": "public, durable, s-maxage=300, stale-while-revalidate=3600",
    });
  } catch (err) {
    console.error(err);
    return json({ error: "Could not load businesses" }, 502);
  }
};

function toPublic(r) {
  const f = r.fields || {};
  const out = { id: r.id };
  for (const [key, field] of Object.entries(FIELDS)) {
    if (key.startsWith("rec")) continue; // handled below
    let v = f[field];
    if (key === "logo") v = Array.isArray(v) && v[0] ? (v[0].thumbnails?.large?.url || v[0].url) : "";
    else if (v && typeof v === "object" && "name" in v) v = v.name; // select fields
    out[key] = typeof v === "string" ? v.trim() : v ?? "";
  }
  out.neighbour = f[FIELDS.neighbour] === true;
  if (!out.neighbour) out.residentSince = "";
  // Neighbour recommendations: only approved ones are counted/looked up in Airtable.
  // Only the first word of the name leaves Airtable, never the private contact field.
  out.recommendations = Number(f[FIELDS.recCount]) || 0;
  const comments = Array.isArray(f[FIELDS.recComments]) ? f[FIELDS.recComments] : [];
  const names = Array.isArray(f[FIELDS.recNames]) ? f[FIELDS.recNames] : [];
  out.quotes = comments.length === names.length
    ? comments.map((c, i) => ({
        text: String(c || "").trim().slice(0, 280),
        name: String(names[i] || "").trim().split(/\s+/)[0] || "",
      })).filter(q => q.text)
    : []; // lists out of step: show the count only rather than mismatched names
  return out;
}

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

export const config = { path: "/api/businesses" };
