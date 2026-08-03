import CopyButton from './CopyButton.jsx';
import { highlightTokens } from '@/lib/highlight.js';

export default function CodeBlock({ code, lang = 'js', title }) {
  const trimmed = code.replace(/^\n+/, '').replace(/\n+$/, '');
  const tokens = highlightTokens(trimmed, lang);
  return (
    <div className="codeblock">
      <div className="cb-head">
        {title ? <span className="cb-file">{title}</span> : <span className="cb-file" />}
        <span className="cb-lang">{lang}</span>
        <CopyButton code={trimmed} />
      </div>
      <pre>
        <code>
          {tokens.map((t, i) =>
            t.cls ? (
              <span key={i} className={t.cls}>
                {t.text}
              </span>
            ) : (
              <span key={i}>{t.text}</span>
            )
          )}
        </code>
      </pre>
    </div>
  );
}
