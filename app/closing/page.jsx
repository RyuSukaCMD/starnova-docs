import CodeBlock from '@/components/CodeBlock.jsx';
import PrevNext from '@/components/PrevNext.jsx';
import { REPO, VERSION } from '@/lib/nav.js';

export const metadata = {
  title: 'Notes & closing'
};

const upgrade = `# bump the tag, reinstall, retest
npm install "github:chaeulso/baileys#v<newer-tag>"
npm test        # your own smoke tests / dry-runs
pm2 restart mybot`;

export default function Closing() {
  return (
    <>
      <h1>Notes & closing</h1>
      <p className="lede">
        The honest part: what this library is, what it isn't, and how to live with a protocol that doesn't
        stand still.
      </p>

      <h2>Protocol reality</h2>
      <p>
        WhatsApp ships client updates that occasionally change the wire format — a version number, an
        interactive payload shape, an encryption detail. When sending starts failing for everyone at once, it
        is usually protocol drift, not your code. The fix is an upstream schema update; watch{' '}
        <a href={REPO + '/releases'}>the releases</a> and bump your tag:
      </p>
      <CodeBlock code={upgrade} lang="bash" title="upgrading" />
      <p>
        This site tracks <code>v{VERSION}</code>. Newer tags may add API surface — the changelog on the tag is
        the source of truth when this page and the release disagree.
      </p>

      <h2>Limits</h2>
      <ul>
        <li>The library is unofficial. Aggressive automation can get a number restricted; pace your sends and honor opt-outs.</li>
        <li>Interactive rendering is WhatsApp's call — clients decide what they draw, and that varies by platform and app version.</li>
        <li>Some niche features other forks ship (payments, sticker packs, rich-response formatting) are intentionally absent. The primitives to build them are exported.</li>
      </ul>

      <h2>Where the docs end</h2>
      <p>
        Everything not covered here is in the repository: the <a href={REPO}>README</a> for the full API map,{' '}
        <code>WAProto/WAProto.proto</code> for the message schema, and <code>test/</code> for executable
        examples that are guaranteed to run against the exact code you installed.
      </p>

      <h2>Attribution</h2>
      <p>
        Chaeulso Baileys builds on Baileys by <a href="https://github.com/WhiskeySockets/Baileys">WhiskeySockets</a>{' '}
        and community forks that pushed the interactive feature set forward. The MIT license covers this fork;
        upstream attribution stays in the repository.
      </p>

      <h2>Disclaimer</h2>
      <p>
        This library is not affiliated with WhatsApp or Meta in any way. You are responsible for how you use
        it and for complying with WhatsApp's terms and the law in your jurisdiction.
      </p>

      <hr className="divider" />

      <p>
        That's the whole picture — install, connect, build, ship. If something is wrong or missing in these
        docs, <a href={REPO + '/issues'}>open an issue</a>.
      </p>

      <PrevNext />
    </>
  );
}
