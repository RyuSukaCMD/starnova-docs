// Tiny syntax highlighter for JS/TS/bash. Deliberately minimal: it does not
// parse, it tokenizes with a single regex pass. Good enough for docs code.

const JS_KW = new Set([
  'import', 'export', 'from', 'default', 'const', 'let', 'var', 'function',
  'return', 'if', 'else', 'for', 'of', 'in', 'while', 'do', 'break', 'continue',
  'new', 'class', 'extends', 'super', 'this', 'await', 'async', 'try', 'catch',
  'finally', 'throw', 'switch', 'case', 'typeof', 'instanceof', 'delete', 'void',
  'yield', 'static', 'get', 'set', 'null', 'undefined', 'true', 'false'
]);

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const esc = (s) => s.replace(/[&<>"]/g, (c) => ESC[c]);

function tokenize(code, lang) {
  const patterns = [];
  if (lang === 'bash' || lang === 'sh' || lang === 'shell') {
    patterns.push({ re: /#[^\n]*/y, cls: 'tok-com' });
  } else {
    patterns.push({ re: /\/\/[^\n]*/y, cls: 'tok-com' });
    patterns.push({ re: /\/\*[\s\S]*?\*\//y, cls: 'tok-com' });
  }
  patterns.push(
    { re: /'(?:\\.|[^'\\\n])*'/y, cls: 'tok-str' },
    { re: /"(?:\\.|[^"\\\n])*"/y, cls: 'tok-str' },
    { re: /`(?:\\.|[^`\\])*`/y, cls: 'tok-str' },
    { re: /\b\d[\d_]*(?:\.\d+)?\b/y, cls: 'tok-num' },
    { re: /[A-Za-z_$][\w$]*/y, cls: null }, // identifier/keyword — resolved below
    { re: /[{}()[\].,;:!?&|=+\-*/%<>~^]/y, cls: 'tok-op' },
    { re: /\s+/y, cls: null },
    { re: /./y, cls: null }
  );

  const out = [];
  let pos = 0;
  while (pos < code.length) {
    let matched = false;
    for (const p of patterns) {
      p.re.lastIndex = pos;
      const m = p.re.exec(code);
      if (!m) continue;
      const text = m[0];
      if (p.cls) {
        out.push({ text, cls: p.cls });
      } else if (/^[A-Za-z_$][\w$]*$/.test(text)) {
        if (JS_KW.has(text) && lang !== 'bash' && lang !== 'sh' && lang !== 'shell') {
          out.push({ text, cls: 'tok-kw' });
        } else {
          // object property followed by ':' -> attr; followed by '(' -> fn
          const next = code.slice(pos + text.length).match(/^\s*(.)/);
          const after = next ? next[1] : '';
          out.push({
            text,
            cls: after === ':' ? 'tok-attr' : after === '(' ? 'tok-fn' : null
          });
        }
      } else {
        out.push({ text, cls: p.cls });
      }
      pos += text.length;
      matched = true;
      break;
    }
    if (!matched) {
      out.push({ text: code[pos], cls: null });
      pos += 1;
    }
  }
  return out;
}

/** returns HTML with syntax span wrappers (safe: everything escaped) */
export function highlightHTML(code, lang = 'js') {
  const tokens = tokenize(code, lang);
  return tokens
    .map((t) => (t.cls ? `<span class="${t.cls}">${esc(t.text)}</span>` : esc(t.text)))
    .join('');
}

/** returns token list for React rendering (no HTML involved) */
export function highlightTokens(code, lang = 'js') {
  return tokenize(code, lang);
}
