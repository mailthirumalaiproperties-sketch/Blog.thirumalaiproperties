import { useEffect, useMemo, useState } from "react";
import MediaPicker from "../components/MediaPicker.jsx";
import { Button, Card, Field, Input, LoadingBlock, Modal, Notice, PageHeader, Select, Textarea } from "../components/ui.jsx";
import { api, mediaUrl, SITE_URL } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { formatDate } from "../lib/format.js";
import { useRouter, useUnsavedChangesGuard } from "../lib/router.jsx";
import { cleanForSave, DEFAULTS, formValues, newListItem, WEBSITE_PAGES } from "../lib/websiteSchema.js";

// The website publishes the paths of its original photos so they can be previewed here.
let defaultImagesPromise;
function useDefaultImages() {
  const [images, setImages] = useState({});
  useEffect(() => {
    defaultImagesPromise ??= fetch(`${SITE_URL}/site-default-images.json`)
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
    let alive = true;
    defaultImagesPromise.then((d) => alive && setImages(d));
    return () => {
      alive = false;
    };
  }, []);
  return images;
}

// Extra reviews reuse the original review photos in turn, like the website does.
const CYCLE = { "home.testimonials.items": 4 };
function originalImage(defaultImages, path) {
  if (defaultImages[path]) return defaultImages[path];
  const m = path.match(/^(.*)\.(\d+)\.image$/);
  return m && CYCLE[m[1]] ? defaultImages[`${m[1]}.${Number(m[2]) % CYCLE[m[1]]}.image`] : null;
}

const move = (list, from, to) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

function RowControls({ index, count, onMove, onRemove, removeLabel, canRemove }) {
  return (
    <div className="flex items-center gap-1 shrink-0">
      <Button size="sm" variant="ghost" disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label="Move up" title="Move up">
        ↑
      </Button>
      <Button size="sm" variant="ghost" disabled={index === count - 1} onClick={() => onMove(index, index + 1)} aria-label="Move down" title="Move down">
        ↓
      </Button>
      <Button size="sm" variant="ghost" disabled={!canRemove} onClick={() => onRemove(index)} aria-label={removeLabel} title={removeLabel} className="text-red-700 hover:bg-red-50">
        ✕
      </Button>
    </div>
  );
}

function ImageField({ field, value, path, onChange, defaultImages }) {
  const [open, setOpen] = useState(false);
  const originalPath = originalImage(defaultImages, path);
  const original = originalPath ? `${SITE_URL}${originalPath}` : null;
  const src = value ? mediaUrl(value) : original;
  return (
    <Field label={field.label} hint={field.hint}>
      <div className="flex flex-wrap items-center gap-3">
        {src ? (
          <img src={src} alt="" className="h-20 w-32 rounded-md object-cover border border-stone-200 bg-stone-100" />
        ) : (
          <span className="h-20 w-32 rounded-md border-2 border-dashed border-stone-200 flex items-center justify-center text-[11px] text-stone-400 text-center px-2">
            {field.hint?.startsWith("Optional") ? "No photo" : "Original photo"}
          </span>
        )}
        <div className="flex flex-col items-start gap-1">
          <span className="text-xs text-stone-500">{value ? "Your photo" : original ? "Website's original photo" : "None chosen"}</span>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setOpen(true)}>
              {value ? "Change" : "Choose photo"}
            </Button>
            {value && (
              <Button size="sm" variant="ghost" onClick={() => onChange("")}>
                {original ? "Use original" : "Remove"}
              </Button>
            )}
          </div>
        </div>
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} askAlt={false} title={field.label} onSelect={({ media }) => onChange(media.id)} />
    </Field>
  );
}

function StringsField({ field, value, onChange }) {
  const list = value || [];
  const set = (i, v) => onChange(list.map((x, j) => (j === i ? v : x)));
  const Control = field.multiline ? Textarea : Input;
  return (
    <Field label={field.label} hint={field.hint}>
      <div className="flex flex-col gap-2">
        {list.map((item, i) => (
          <div key={i} className="flex items-start gap-2">
            <Control
              value={item}
              rows={field.multiline ? 2 : undefined}
              maxLength={300}
              aria-label={`${field.itemLabel || "Item"} ${i + 1}`}
              onChange={(e) => set(i, e.target.value)}
            />
            {!field.fixed && (
              <RowControls
                index={i}
                count={list.length}
                canRemove
                removeLabel={`Remove ${(field.itemLabel || "item").toLowerCase()}`}
                onMove={(a, b) => onChange(move(list, a, b))}
                onRemove={(j) => onChange(list.filter((_, k) => k !== j))}
              />
            )}
          </div>
        ))}
        {!field.fixed && list.length < (field.max || 20) && (
          <Button size="sm" variant="ghost" className="self-start" onClick={() => onChange([...list, ""])}>
            + Add {(field.itemLabel || "item").toLowerCase()}
          </Button>
        )}
      </div>
    </Field>
  );
}

function ListField({ field, value, path, defList, onChange, defaultImages }) {
  const list = value || [];
  const set = (i, v) => onChange(list.map((x, j) => (j === i ? v : x)));
  const min = field.min ?? 0;
  return (
    <div>
      <p className="text-sm font-semibold text-stone-700 mb-2">{field.label}</p>
      <div className="flex flex-col gap-3">
        {list.map((item, i) => {
          const name = field.itemTitle?.(item);
          return (
            <div key={i} className="rounded-lg border border-stone-200 bg-stone-50/60">
              <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-stone-200">
                <span className="text-sm font-bold text-stone-700 truncate">
                  {field.itemName} {i + 1}
                  {name ? <span className="font-normal text-stone-500"> · {name}</span> : null}
                </span>
                {!field.fixed && (
                  <RowControls
                    index={i}
                    count={list.length}
                    canRemove={list.length > min}
                    removeLabel={`Remove ${field.itemName.toLowerCase()}`}
                    onMove={(a, b) => onChange(move(list, a, b))}
                    onRemove={(j) => onChange(list.filter((_, k) => k !== j))}
                  />
                )}
              </div>
              <div className="p-4 flex flex-col gap-4">
                <Fields fields={field.fields} value={item} path={`${path}.${i}`} onChange={(v) => set(i, v)} defaultImages={defaultImages} />
              </div>
            </div>
          );
        })}
      </div>
      {!field.fixed && list.length < (field.max || 20) && (
        <Button size="sm" className="mt-3" onClick={() => onChange([...list, newListItem(defList)])}>
          + Add {field.itemName.toLowerCase()}
        </Button>
      )}
    </div>
  );
}

function Fields({ fields, value, path, onChange, defaults, defaultImages }) {
  return fields.map((field) => {
    const v = value?.[field.key];
    const p = `${path}.${field.key}`;
    const set = (next) => onChange({ ...value, [field.key]: next });
    switch (field.type) {
      case "image":
        return <ImageField key={field.key} field={field} value={v} path={p} onChange={set} defaultImages={defaultImages} />;
      case "strings":
        return <StringsField key={field.key} field={field} value={v} onChange={set} />;
      case "list":
        return <ListField key={field.key} field={field} value={v} path={p} defList={defaults?.[field.key] ?? []} onChange={set} defaultImages={defaultImages} />;
      case "stars":
        return (
          <Field key={field.key} label={field.label} className="max-w-[10rem]">
            {(id) => (
              <Select id={id} value={v ?? 5} onChange={(e) => set(Number(e.target.value))}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {"★".repeat(n)} ({n})
                  </option>
                ))}
              </Select>
            )}
          </Field>
        );
      case "textarea":
        return (
          <Field key={field.key} label={field.label} hint={field.hint}>
            {(id) => <Textarea id={id} rows={3} maxLength={2000} value={v ?? ""} onChange={(e) => set(e.target.value)} />}
          </Field>
        );
      default:
        return (
          <Field key={field.key} label={field.label} hint={field.hint}>
            {(id) => <Input id={id} maxLength={300} value={v ?? ""} onChange={(e) => set(e.target.value)} />}
          </Field>
        );
    }
  });
}

/** Collapsible card for one section of a page. */
function SectionCard({ title, open, onToggle, children }) {
  return (
    <section className="bg-white rounded-xl border border-stone-200 shadow-sm">
      <button type="button" onClick={onToggle} aria-expanded={open} className="w-full flex items-center justify-between gap-3 px-5 py-3.5 text-left">
        <h2 className="text-sm font-bold text-stone-800">{title}</h2>
        <span className={`text-stone-400 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true">
          ▾
        </span>
      </button>
      {open && <div className="px-5 pb-5 pt-1 border-t border-stone-100 flex flex-col gap-4">{children}</div>}
    </section>
  );
}

function PageEditor({ page, saved, onSaved, onDirtyChange }) {
  const defaults = DEFAULTS[page.key];
  const initial = useMemo(() => formValues(defaults, saved?.value), [defaults, saved]);
  const [form, setForm] = useState(initial);
  const [openSection, setOpenSection] = useState(page.sections[0].key);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const defaultImages = useDefaultImages();
  const { user } = useAuth();

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);
  useUnsavedChangesGuard(dirty);

  async function save() {
    setBusy(true);
    setNotice(null);
    try {
      const value = cleanForSave(form);
      await api(`/api/content/${page.key}`, { method: "PUT", body: { value } });
      onSaved(page.key, { value, updatedAt: new Date().toISOString(), updatedByName: user.name });
      setNotice({ tone: "success", text: "Saved. The website will show your changes in about 2 minutes." });
    } catch (err) {
      setNotice({ tone: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    setBusy(true);
    setNotice(null);
    try {
      await api(`/api/content/${page.key}`, { method: "DELETE" });
      onSaved(page.key, null);
      setConfirmReset(false);
      setNotice({ tone: "success", text: "This page is back to its original text and photos. The website will update in about 2 minutes." });
    } catch (err) {
      setNotice({ tone: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  // After saving or resetting, the new saved value becomes the starting point.
  useEffect(() => setForm(initial), [initial]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-stone-500">
          {saved ? (
            <>
              Last saved {formatDate(saved.updatedAt)}
              {saved.updatedByName ? ` by ${saved.updatedByName}` : ""}.
            </>
          ) : (
            "Showing the website's original text. Nothing changed yet."
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href={`${SITE_URL}${page.path}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold text-stone-600 border border-stone-300 hover:border-brand-gold hover:bg-brand-cream"
          >
            View page on website ↗
          </a>
          {saved && (
            <Button size="sm" variant="danger" onClick={() => setConfirmReset(true)}>
              Reset to original
            </Button>
          )}
        </div>
      </div>

      {page.note && <Notice tone="info">{page.note}</Notice>}
      {notice && (
        <Notice tone={notice.tone} onClose={() => setNotice(null)}>
          {notice.text}
        </Notice>
      )}

      {page.sections.map((section) => {
        const isRoot = section.key === "_root";
        return (
          <SectionCard key={section.key} title={section.title} open={openSection === section.key} onToggle={() => setOpenSection(openSection === section.key ? null : section.key)}>
            <Fields
              fields={section.fields}
              value={isRoot ? form : form[section.key]}
              defaults={isRoot ? defaults : defaults[section.key]}
              path={isRoot ? page.key : `${page.key}.${section.key}`}
              onChange={(v) => setForm(isRoot ? v : { ...form, [section.key]: v })}
              defaultImages={defaultImages}
            />
          </SectionCard>
        );
      })}

      {/* Save bar */}
      <div className="sticky bottom-0 z-30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-white/95 backdrop-blur border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-stone-500">{dirty ? "You have unsaved changes." : "All changes saved."}</span>
        <div className="flex gap-2">
          <Button variant="ghost" disabled={!dirty || busy} onClick={() => setForm(initial)}>
            Undo changes
          </Button>
          <Button variant="primary" busy={busy} disabled={!dirty} onClick={save}>
            Save {page.label} page
          </Button>
        </div>
      </div>

      <Modal
        title="Reset to original?"
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button variant="destructive" busy={busy} onClick={reset}>
              Reset page
            </Button>
          </>
        }
      >
        <p className="text-sm text-stone-600">
          All your changes to the <b>{page.label}</b> page are removed and it goes back to the website's original text and photos. Photos you uploaded stay in Images &amp; files.
        </p>
      </Modal>
    </div>
  );
}

export default function Website() {
  const { query, navigate } = useRouter();
  const [sections, setSections] = useState(null);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const current = WEBSITE_PAGES.find((p) => p.key === query.get("page")) ?? WEBSITE_PAGES[0];

  useEffect(() => {
    api("/api/content")
      .then((d) => setSections(d.sections))
      .catch((e) => setError(e.message));
  }, []);

  function openPage(key) {
    if (key === current.key) return;
    if (dirty && !window.confirm("You have unsaved changes on this page. Leave without saving?")) return;
    setDirty(false);
    navigate(`/website?page=${key}`, { replace: true });
  }

  return (
    <>
      <PageHeader
        title="Edit website"
        description="Change the text and photos on thirumalaiproperties.com. Pick a page, edit, then save. The website updates about 2 minutes after you save."
      />
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-1 px-1" role="tablist" aria-label="Website pages">
        {WEBSITE_PAGES.map((p) => (
          <button
            key={p.key}
            type="button"
            role="tab"
            aria-selected={p.key === current.key}
            onClick={() => openPage(p.key)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              p.key === current.key ? "bg-brand-dark text-white" : "bg-white text-stone-700 border border-stone-200 hover:border-brand-gold"
            }`}
          >
            {p.label}
            {sections?.[p.key] && <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-brand-yellow align-middle" title="Changed" />}
          </button>
        ))}
      </div>

      {error ? (
        <Notice tone="error">{error}</Notice>
      ) : !sections ? (
        <LoadingBlock />
      ) : (
        <PageEditor
          key={current.key}
          page={current}
          saved={sections[current.key] ?? null}
          onDirtyChange={setDirty}
          onSaved={(key, value) =>
            setSections((prev) => {
              const next = { ...prev };
              if (value) next[key] = value;
              else delete next[key];
              return next;
            })
          }
        />
      )}
      <Card className="mt-8" title="Good to know">
        <ul className="text-sm text-stone-600 list-disc pl-5 space-y-1.5">
          <li>If you empty a heading or paragraph, the website shows its original text there. Text inside cards and lists (reviews, team members, points) is shown exactly as you type it.</li>
          <li>Cards with their own icon (for example the four reasons in “Why choose us”) can be edited but not added or removed, so the design stays intact.</li>
          <li>Photos are resized automatically. Wide (landscape) photos work best for banners.</li>
          <li>Page titles and Google descriptions are edited on the SEO page; phone numbers, email and address in Site settings.</li>
        </ul>
      </Card>
    </>
  );
}
