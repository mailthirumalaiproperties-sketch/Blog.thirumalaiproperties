import { Hono } from "hono";
import { requireAuth, requirePermission } from "../lib/auth.js";
import { scheduleSiteBuild } from "../lib/deploy.js";
import { fail, logActivity, nowIso } from "../lib/util.js";

// Text and photos of the main website's pages, edited on the admin's
// "Edit website" page. The admin defines the fields (admin/src/lib/websiteSchema.js);
// this API only checks that the data is a reasonable, small JSON object and
// that every `image` field points at an uploaded image.
const content = new Hono();
content.use("*", requireAuth);

export const CONTENT_SECTIONS = {
  home: "Home",
  properties: "Properties",
  documents: "Documents",
  nri: "NRI Property",
  about: "About Us",
  contact: "Contact",
  footer: "Header & footer",
};

const MAX_JSON_CHARS = 60_000;
const MAX_STRING = 2_000;
const MAX_ARRAY = 30;
const MAX_DEPTH = 6;
const KEY = /^[A-Za-z][A-Za-z0-9_]{0,39}$/;

/** Validates and copies a content value; collects image ids along the way. */
function clean(value, path, depth, imageIds) {
  if (depth > MAX_DEPTH) fail(400, "Content is nested too deeply.");
  if (typeof value === "string") {
    const v = value.trim();
    if (v.length > MAX_STRING) fail(400, `"${path}" is too long (max ${MAX_STRING} characters).`);
    return v;
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) fail(400, `"${path}" is not a valid number.`);
    return value;
  }
  if (typeof value === "boolean" || value === null) return value;
  if (Array.isArray(value)) {
    if (value.length > MAX_ARRAY) fail(400, `"${path}" has too many items (max ${MAX_ARRAY}).`);
    return value.map((v, i) => clean(v, `${path}.${i + 1}`, depth + 1, imageIds));
  }
  if (typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (!KEY.test(k)) fail(400, `Invalid field name "${k}".`);
      out[k] = clean(v, path ? `${path}.${k}` : k, depth + 1, imageIds);
      if (k === "image") {
        if (out[k] !== "" && out[k] !== null && (typeof out[k] !== "string" || !/^[A-Za-z0-9_-]{1,40}$/.test(out[k]))) {
          fail(400, `"${path}.image" must be an uploaded image.`);
        }
        if (out[k]) imageIds.add(out[k]);
      }
    }
    return out;
  }
  fail(400, `"${path}" has an unsupported value.`);
}

/** All media ids used by `image` fields anywhere in a content value. */
export function contentImageIds(value, ids = new Set()) {
  if (Array.isArray(value)) value.forEach((v) => contentImageIds(v, ids));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (k === "image" && typeof v === "string" && v) ids.add(v);
      else contentImageIds(v, ids);
    }
  }
  return ids;
}

export async function readSiteContent(db) {
  const { results } = await db.prepare("SELECT section, value FROM site_content").all();
  return Object.fromEntries(results.filter((r) => CONTENT_SECTIONS[r.section]).map((r) => [r.section, JSON.parse(r.value)]));
}

content.get("/", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT s.section, s.value, s.updated_at, u.name AS updated_by_name FROM site_content s LEFT JOIN users u ON u.id = s.updated_by"
  ).all();
  const sections = {};
  for (const r of results) {
    if (!CONTENT_SECTIONS[r.section]) continue;
    sections[r.section] = { value: JSON.parse(r.value), updatedAt: r.updated_at, updatedByName: r.updated_by_name ?? null };
  }
  return c.json({ sections });
});

content.put("/:section", requirePermission("website.edit"), async (c) => {
  const section = c.req.param("section");
  const label = CONTENT_SECTIONS[section];
  if (!label) fail(404, "Unknown page.");
  const body = await c.req.json();
  if (!body || typeof body.value !== "object" || Array.isArray(body.value) || body.value === null) fail(400, "Invalid content.");

  const imageIds = new Set();
  const value = clean(body.value, "", 0, imageIds);
  const json = JSON.stringify(value);
  if (json.length > MAX_JSON_CHARS) fail(400, "This page has too much content to save. Shorten some text.");

  if (imageIds.size) {
    const ids = [...imageIds];
    const { results } = await c.env.DB.prepare(`SELECT id FROM media WHERE mime LIKE 'image/%' AND id IN (${ids.map(() => "?").join(",")})`)
      .bind(...ids)
      .all();
    if (results.length !== ids.length) fail(400, "One of the chosen photos no longer exists or isn't an image. Choose it again.");
  }

  await c.env.DB.prepare(
    `INSERT INTO site_content (section, value, updated_at, updated_by) VALUES (?, ?, ?, ?)
     ON CONFLICT(section) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by`
  )
    .bind(section, json, nowIso(), c.get("user").id)
    .run();
  await logActivity(c, "website.update", "page", section, label);
  scheduleSiteBuild(c, `website content ${section}`);
  return c.json({ ok: true });
});

// "Reset to original": the page goes back to the website's built-in content.
content.delete("/:section", requirePermission("website.edit"), async (c) => {
  const section = c.req.param("section");
  const label = CONTENT_SECTIONS[section];
  if (!label) fail(404, "Unknown page.");
  await c.env.DB.prepare("DELETE FROM site_content WHERE section = ?").bind(section).run();
  await logActivity(c, "website.reset", "page", section, label);
  scheduleSiteBuild(c, `website content reset ${section}`);
  return c.json({ ok: true });
});

export default content;
