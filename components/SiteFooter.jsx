import { REPO } from '@/lib/nav.js';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="inner">
        <span>Chaeulso Baileys — MIT.</span>
        <span>
          Docs for <a href={REPO}>github.com/chaeulso/baileys</a>. Not affiliated with WhatsApp or Meta.
        </span>
        <span className="foot-right">
          <a href={REPO + '/issues'} target="_blank" rel="noreferrer">
            Issues
          </a>
          <a href={REPO + '/releases'} target="_blank" rel="noreferrer">
            Releases
          </a>
        </span>
      </div>
    </footer>
  );
}
