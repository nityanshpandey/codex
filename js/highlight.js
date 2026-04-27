// js/highlight.js — Syntax highlighting engine

/**
 * Tokenize and highlight source code for the active language.
 * Returns an HTML string safe to inject into .code-display.
 */
function highlight(code, lang) {
  const langDef = LANGUAGES[lang] || LANGUAGES.python;
  const rules   = langDef.tokens || [];

  // HTML-escape first
  let escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // We use placeholder tokens to avoid re-matching replaced spans.
  // Each match is temporarily replaced with a unique marker.
  const spans   = [];
  let   idx     = 0;

  for (const [regex, cls] of rules) {
    regex.lastIndex = 0;
    escaped = escaped.replace(regex, (match) => {
      const id = `\x00${idx++}\x00`;
      spans.push({ id, html: `<span class="token-${cls}">${match}</span>` });
      return id;
    });
  }

  // Restore placeholders → real spans
  for (const { id, html } of spans) {
    escaped = escaped.split(id).join(html);
  }

  return escaped;
}
