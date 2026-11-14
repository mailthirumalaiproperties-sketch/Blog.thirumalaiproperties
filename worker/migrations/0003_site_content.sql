-- Editable text and photos for the main website's pages ("Edit website" in the admin).
-- One row per page; value is a JSON object. Pages without a row show the
-- website's built-in content.
CREATE TABLE site_content (
  section    TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL
);
