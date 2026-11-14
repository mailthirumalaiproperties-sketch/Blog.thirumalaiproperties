// What can be edited on each page of thirumalaiproperties.com ("Edit website").
// The current website text lives in website-defaults.json, a copy of
// src/content/defaults.json in the main site repo. Keep both files identical.
//
// Field types:
//   text      one line            textarea  a paragraph (Enter = new line)
//   image     photo from the library (empty = the website's original photo)
//   stars     1–5 rating          strings   a list of short lines
//   list      repeated cards; `fixed: true` = the design has exactly this many
//             (each has its own icon), so cards can be edited but not added/removed.
import DEFAULTS from "./website-defaults.json";

export { DEFAULTS };

const t = (key, label, hint) => ({ key, label, type: "text", hint });
const area = (key, label, hint) => ({ key, label, type: "textarea", hint });
const img = (key = "image", label = "Photo", hint) => ({ key, label, type: "image", hint });
const titleDesc = [t("title", "Title"), area("desc", "Description")];
const statFields = [t("value", "Number", "For example 500+"), t("label", "Label")];

const fixedCards = (key, label, fields, itemName) => ({ key, label, type: "list", fixed: true, fields, itemName });

export const WEBSITE_PAGES = [
  {
    key: "home",
    label: "Home",
    path: "/",
    sections: [
      {
        key: "hero",
        title: "Top banner",
        fields: [
          t("tag", "Small heading above the title"),
          t("titleLine1", "Title – line 1"),
          t("titleLine2", "Title – line 2 (gold)"),
          t("titleLine3", "Title – line 3"),
          { key: "highlights", label: "Services line (shown with • between them)", type: "strings", max: 6, itemLabel: "Item" },
          t("subline", "Second line under the services"),
          t("primaryButton", "Gold button text"),
          t("secondaryButton", "White button text"),
          img("image", "Banner photo", "A wide photo works best (landscape, at least 1600 px wide)."),
        ],
      },
      {
        key: "services",
        title: "Our services",
        fields: [
          t("tag", "Small heading"),
          t("title", "Section title"),
          t("linkText", "Link text on each card"),
          fixedCards(
            "items",
            "Service cards",
            [t("title", "Title"), { key: "points", label: "Points", type: "strings", max: 8, itemLabel: "Point" }, img("image", "Card photo")],
            "Service"
          ),
        ],
      },
      {
        key: "whyChoose",
        title: "Why choose us",
        fields: [t("tag", "Small heading"), fixedCards("items", "Reasons", titleDesc, "Reason")],
      },
      { key: "stats", title: "Numbers bar (gold)", fields: [fixedCards("items", "Numbers", statFields, "Number")] },
      {
        key: "process",
        title: "Our process",
        fields: [t("tag", "Small heading"), t("title", "Section title"), fixedCards("steps", "Steps", titleDesc, "Step")],
      },
      {
        key: "testimonials",
        title: "Customer reviews",
        fields: [
          {
            key: "items",
            label: "Reviews",
            type: "list",
            min: 1,
            max: 12,
            itemName: "Review",
            itemTitle: (item) => item.author,
            fields: [area("quote", "Review text"), t("author", "Customer name"), { key: "stars", label: "Stars", type: "stars" }, img("image", "Photo shown beside the review")],
          },
        ],
      },
    ],
  },
  {
    key: "properties",
    label: "Properties",
    path: "/properties/",
    sections: [
      {
        key: "hero",
        title: "Top banner",
        fields: [
          t("tag", "Small heading"),
          t("titleStart", "Title – first word(s)"),
          t("titleHighlight", "Title – gold word(s)"),
          area("text", "Text under the title"),
          t("buyButton", "Buy button text"),
          t("sellButton", "Sell button text"),
          img("image", "Banner photo"),
        ],
      },
      { key: "whyChoose", title: "Why choose us", fields: [t("title", "Section title"), fixedCards("items", "Reasons", titleDesc, "Reason")] },
      {
        key: "buySell",
        title: "Buying or selling",
        fields: [
          t("title", "Section title"),
          t("buyTitle", "Buying card – title"),
          area("buyText", "Buying card – text"),
          t("buyButton", "Buying card – button"),
          t("sellTitle", "Selling card – title"),
          area("sellText", "Selling card – text"),
          t("sellButton", "Selling card – button"),
        ],
      },
      {
        key: "types",
        title: "Property types",
        fields: [t("title", "Section title"), fixedCards("items", "Types", [t("name", "Name"), img("image", "Photo")], "Type")],
      },
      { key: "stats", title: "Numbers bar (gold)", fields: [fixedCards("items", "Numbers", statFields, "Number")] },
      {
        key: "cta",
        title: "Contact banner at the bottom",
        fields: [area("title", "Title", "Press Enter to start a new line."), area("text", "Text"), t("button", "Button text"), img("image", "Photo")],
      },
    ],
  },
  {
    key: "documents",
    label: "Documents",
    path: "/documents/",
    sections: [
      {
        key: "hero",
        title: "Top banner",
        fields: [
          t("tag", "Small heading"),
          t("titleLine1", "Title – line 1"),
          t("titleLine2", "Title – line 2 (gold)"),
          t("titleLine3", "Title – line 3"),
          area("text", "Text under the title"),
          t("primaryButton", "Gold button text"),
          t("secondaryButton", "White button text"),
          img("image", "Banner photo"),
        ],
      },
      { key: "whyChoose", title: "Why choose us", fields: [t("title", "Section title"), fixedCards("items", "Reasons", titleDesc, "Reason")] },
      { key: "services", title: "Our document services", fields: [t("title", "Section title"), fixedCards("items", "Services", titleDesc, "Service")] },
      {
        key: "handled",
        title: "Documents we handle",
        fields: [t("title", "Section title"), { key: "items", label: "Documents", type: "strings", fixed: true, itemLabel: "Document" }],
      },
      { key: "process", title: "Our process", fields: [t("title", "Section title"), fixedCards("steps", "Steps", titleDesc, "Step")] },
      { key: "cta", title: "Contact banner at the bottom", fields: [t("title", "Title"), area("text", "Text"), t("button", "Button text")] },
    ],
  },
  {
    key: "nri",
    label: "NRI Property",
    path: "/nri-property/",
    sections: [
      {
        key: "hero",
        title: "Top banner",
        fields: [
          t("tag", "Small heading"),
          t("titleLine1", "Title – line 1"),
          t("titleLine2", "Title – line 2 (gold)"),
          area("text", "Text under the title", "Press Enter to start a new line."),
          { key: "highlights", label: "Four highlights", type: "strings", fixed: true, multiline: true, itemLabel: "Highlight", hint: "Press Enter to split a highlight over two lines." },
          t("primaryButton", "Gold button text"),
          t("secondaryButton", "White button text"),
          img("image", "Banner photo"),
        ],
      },
      { key: "whyChoose", title: "Why choose us", fields: [t("title", "Section title"), fixedCards("items", "Reasons", titleDesc, "Reason")] },
      { key: "services", title: "Our NRI services", fields: [t("title", "Section title"), fixedCards("items", "Services", titleDesc, "Service")] },
      { key: "process", title: "Our management process", fields: [t("title", "Section title"), fixedCards("steps", "Steps", titleDesc, "Step")] },
      {
        key: "audience",
        title: "Who is this for",
        fields: [t("title", "Section title"), { key: "items", label: "Groups", type: "strings", fixed: true, itemLabel: "Group" }],
      },
      { key: "cta", title: "Contact banner at the bottom", fields: [t("title", "Title"), area("text", "Text"), t("button", "Button text")] },
    ],
  },
  {
    key: "about",
    label: "About Us",
    path: "/about-us/",
    sections: [
      {
        key: "hero",
        title: "Top banner",
        fields: [
          t("tag", "Small heading"),
          t("titleLine1", "Title – line 1"),
          t("titleLine2", "Title – line 2 (gold)"),
          area("paragraph1", "First paragraph"),
          area("paragraph2", "Second paragraph"),
          t("button", "Button text"),
          img("image", "Banner photo"),
        ],
      },
      { key: "stats", title: "Numbers", fields: [fixedCards("items", "Numbers", statFields, "Number")] },
      {
        key: "story",
        title: "Our story",
        fields: [
          t("tag", "Small heading"),
          t("title", "Title"),
          area("paragraph1", "First paragraph"),
          area("paragraph2", "Second paragraph"),
          img("image", "Photo"),
          fixedCards("items", "Three qualities", titleDesc, "Quality"),
        ],
      },
      { key: "values", title: "Our values", fields: [t("title", "Section title"), fixedCards("items", "Values", titleDesc, "Value")] },
      {
        key: "team",
        title: "Meet our team",
        fields: [
          t("tag", "Small heading"),
          t("title", "Title"),
          area("intro", "Introduction"),
          {
            key: "members",
            label: "Team members",
            type: "list",
            min: 1,
            max: 12,
            itemName: "Team member",
            itemTitle: (item) => item.name,
            fields: [
              t("name", "Name (with qualifications)"),
              t("role", "Job title"),
              area("bio", "About this person"),
              { key: "badges", label: "Skills (small labels)", type: "strings", max: 6, itemLabel: "Skill" },
              img("image", "Photo", "Optional. Without a photo, the initials of the name are shown in a gold circle."),
            ],
          },
        ],
      },
      {
        key: "whyUs",
        title: "Why choose us",
        fields: [
          t("tag", "Small heading"),
          t("title", "Title"),
          area("text", "Text"),
          { key: "bullets", label: "Checklist", type: "strings", max: 10, itemLabel: "Point" },
          img("image", "Drawing on the right"),
        ],
      },
    ],
  },
  {
    key: "contact",
    label: "Contact",
    path: "/contact/",
    note: "Phone numbers, WhatsApp, email and address come from Site settings → Business details, so they are the same everywhere on the website.",
    sections: [
      {
        key: "hero",
        title: "Top banner",
        fields: [
          t("tag", "Small heading"),
          t("titleLine1", "Title – line 1"),
          t("titleLine2", "Title – line 2 (start)"),
          t("titleHighlight", "Title – line 2 (gold end)"),
          area("paragraph1", "First paragraph"),
          area("paragraph2", "Second paragraph"),
          fixedCards("items", "Three promises", titleDesc, "Promise"),
          img("image", "Banner photo"),
        ],
      },
      {
        key: "details",
        title: "Contact details box",
        fields: [t("title", "Title"), t("line1", "First line"), t("line2", "Second line"), t("hours", "Working hours"), t("hoursNote", "Working hours – note")],
      },
      {
        key: "form",
        title: "Message form",
        fields: [
          t("title", "Title"),
          area("text", "Text above the form"),
          t("button", "Send button text"),
          t("privacyNote", "Note beside the button"),
          t("successTitle", "After sending – title"),
          area("successText", "After sending – text"),
          area("errorText", "If sending fails – text"),
        ],
      },
      {
        key: "connect",
        title: "Other ways to connect",
        fields: [
          t("title", "Section title"),
          t("whatsappTitle", "WhatsApp card – title"),
          t("whatsappText", "WhatsApp card – text"),
          t("callTitle", "Call card – title"),
          t("callText", "Call card – text"),
          t("emailTitle", "Email card – title"),
          t("emailText", "Email card – text"),
          t("visitTitle", "Office card – title"),
          t("visitText", "Office card – text"),
          t("visitLink", "Office card – link text"),
        ],
      },
    ],
  },
  {
    key: "footer",
    label: "Footer",
    path: "/",
    note: "The footer appears on every page. Phone numbers, email, address and social media links come from Site settings → Business details.",
    sections: [
      {
        key: "cta",
        title: "Gold banner above the footer",
        fields: [t("title", "Title"), t("callButton", "Call button text"), t("whatsappButton", "WhatsApp button text")],
      },
      { key: "about", title: "Company description", fields: [area("text", "Text under the logo")] },
      {
        key: "columns",
        title: "Column headings",
        fields: [t("quickLinksTitle", "Links column"), t("servicesTitle", "Services column", "The service names come from Home → Our services."), t("contactTitle", "Contact column")],
      },
      { key: "_root", title: "Copyright line", fields: [t("copyright", "Copyright text")] },
    ],
  },
];

// ---------------------------------------------------------------------------

const isObject = (v) => v && typeof v === "object" && !Array.isArray(v);

function blank(def) {
  if (Array.isArray(def)) return [];
  if (isObject(def)) return Object.fromEntries(Object.entries(def).map(([k, v]) => [k, blank(v)]));
  return typeof def === "string" ? "" : def;
}

/**
 * The values to show in the form: saved content over the website's current text,
 * using the same rules as the website (src/content/index.js there): empty text
 * shows the original, a saved list replaces the original list.
 */
export function formValues(def, saved) {
  if (Array.isArray(def)) {
    if (!Array.isArray(saved)) return structuredClone(def);
    if (!isObject(def[0])) return saved.filter((s) => typeof s === "string");
    return saved.map((s) => itemValues(blank(def[0]), s));
  }
  if (isObject(def)) {
    const src = isObject(saved) ? saved : {};
    return Object.fromEntries(
      Object.keys(def).map((k) => [k, k === "image" ? (typeof src.image === "string" ? src.image : "") : formValues(def[k], src[k])])
    );
  }
  if (typeof def === "string") return typeof saved === "string" && saved.trim() ? saved : def;
  return typeof saved === typeof def ? saved : def;
}

function itemValues(shape, saved) {
  const src = isObject(saved) ? saved : {};
  return Object.fromEntries(
    Object.entries(shape).map(([k, d]) => {
      const v = src[k];
      if (Array.isArray(d)) return [k, Array.isArray(v) ? v.filter((s) => typeof s === "string") : []];
      if (typeof d === "string") return [k, typeof v === "string" ? v : ""];
      return [k, typeof v === typeof d ? v : d];
    })
  );
}

/** Removes empty lines from text lists before saving. */
export function cleanForSave(value) {
  if (Array.isArray(value)) return value.filter((v) => !(typeof v === "string" && !v.trim())).map(cleanForSave);
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, cleanForSave(v)]));
  return typeof value === "string" ? value.trim() : value;
}

/** A blank item for a list, shaped like the first original item. */
export const newListItem = (defList) => {
  const item = blank(defList[0]);
  if ("stars" in item) item.stars = 5;
  return item;
};
