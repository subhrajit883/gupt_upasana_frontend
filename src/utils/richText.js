const ALLOWED_TAGS = new Set([
    "p",
    "br",
    "div",
    "span",
    "b",
    "strong",
    "i",
    "em",
    "u",
    "s",
    "strike",
    "h1",
    "h2",
    "h3",
    "h4",
    "ul",
    "ol",
    "li",
    "blockquote",
    "a",
]);

const DROP_WITH_CHILDREN = new Set(["script", "style", "iframe", "object", "embed", "noscript"]);
const ALLOWED_ALIGNMENTS = new Set(["left", "center", "right", "justify"]);
const HAS_HTML_TAG = /<\/?[a-z][\s\S]*>/i;

const escapeHtml = (text = "") =>
    String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const isSafeHref = (href = "") => {
    const trimmed = href.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith("/")) return true;
    return /^(https?:|mailto:)/i.test(trimmed);
};

const sanitizeNode = (node, doc) => {
    if (node.nodeType === Node.TEXT_NODE) {
        return doc.createTextNode(node.textContent || "");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
        return null;
    }

    const tag = node.tagName.toLowerCase();
    if (DROP_WITH_CHILDREN.has(tag)) {
        return null;
    }

    const fragment = doc.createDocumentFragment();
    Array.from(node.childNodes).forEach((child) => {
        const cleanChild = sanitizeNode(child, doc);
        if (cleanChild) fragment.appendChild(cleanChild);
    });

    if (!ALLOWED_TAGS.has(tag)) {
        return fragment;
    }

    const el = doc.createElement(tag);

    // Preserve safe text alignment only
    const textAlign = node.style?.textAlign?.toLowerCase();
    if (textAlign && ALLOWED_ALIGNMENTS.has(textAlign)) {
        el.style.textAlign = textAlign;
    }

    if (tag === "a") {
        const href = node.getAttribute("href") || "";
        if (isSafeHref(href)) {
            el.setAttribute("href", href.trim());
            el.setAttribute("target", "_blank");
            el.setAttribute("rel", "noopener noreferrer");
        }
    }

    el.appendChild(fragment);
    return el;
};

export const sanitizeRichHtml = (html = "") => {
    if (!html || typeof html !== "string") return "";
    if (typeof window === "undefined" || typeof DOMParser === "undefined") {
        return html;
    }

    const parser = new DOMParser();
    const parsed = parser.parseFromString(html, "text/html");
    const container = parsed.createElement("div");

    Array.from(parsed.body.childNodes).forEach((node) => {
        const clean = sanitizeNode(node, parsed);
        if (clean) container.appendChild(clean);
    });

    return container.innerHTML;
};

/**
 * Converts legacy plain text (with newlines) to safe HTML,
 * or sanitizes existing rich HTML for both the editor and display.
 */
export const normalizeRichHtml = (value = "") => {
    if (!value || typeof value !== "string") return "";
    const trimmed = value.trim();
    if (!trimmed) return "";

    if (!HAS_HTML_TAG.test(trimmed)) {
        return escapeHtml(value).replace(/\r?\n/g, "<br>");
    }

    return sanitizeRichHtml(value);
};

/**
 * Extracts plain text from HTML for search indexing and compact card previews.
 */
export const stripHtml = (value = "") => {
    if (!value || typeof value !== "string") return "";
    if (!HAS_HTML_TAG.test(value)) return value.trim();

    if (typeof window !== "undefined" && typeof DOMParser !== "undefined") {
        const doc = new DOMParser().parseFromString(value, "text/html");
        doc.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
        doc.querySelectorAll("p, div, li, h1, h2, h3, h4, blockquote").forEach((el) => {
            el.append(" ");
        });
        return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
    }

    return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
};

export const isEmptyRichHtml = (value = "") => stripHtml(value).length === 0;
