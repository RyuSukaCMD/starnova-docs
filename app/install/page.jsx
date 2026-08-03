import CodeBlock from '@/components/CodeBlock.jsx';
import Callout from '@/components/Callout.jsx';
import PrevNext from '@/components/PrevNext.jsx';
import { VERSION } from '@/lib/nav.js';

export const metadata = {
  title: 'Install'
};

const pkgManagers = `# npm
npm install @chaeulso/baileys

# pnpm
pnpm add @chaeulso/baileys

# yarn
yarn add @chaeulso/baileys

# bun
bun add @chaeulso/baileys`;

const githubPin = `{
  "dependencies": {
    "@chaeulso/baileys": "github:chaeulso/baileys#v${VERSION}"
  }
}`;

const npmShorthand = `npm install "github:chaeulso/baileys#v${VERSION}"

# track a branch instead of a tag (not pinned — expect changes)
npm install "github:chaeulso/baileys#master"`;

const importWays = `// ESM (import) — lib/index.js
import makeWASocket from '@chaeulso/baileys'
import { DisconnectReason, useMultiFileAuthState } from '@chaeulso/baileys'

// CommonJS (require) — lib/index.cjs
const makeWASocket = require('@chaeulso/baileys').default
const { DisconnectReason } = require('@chaeulso/baileys')

// TypeScript gets full types from lib/index.d.ts in both cases.`;

export default function Install() {
  return (
    <>
      <h1>Install</h1>
      <p className="lede">
        One dependency, no browser, no native build steps. Requires Node.js 20 or newer.
      </p>

      <h2>With a package manager</h2>
      <CodeBlock code={pkgManagers} lang="bash" title="terminal" />

      <h2>Pin an exact release from GitHub</h2>
      <p>
        Tags on <code>github.com/chaeulso/baileys</code> are immutable. Pinning a tag in{' '}
        <code>package.json</code> is the recommended way to keep a bot reproducible across machines:
      </p>
      <CodeBlock code={githubPin} lang="json" title="package.json" />
      <p>The npm shorthand works too:</p>
      <CodeBlock code={npmShorthand} lang="bash" title="terminal" />

      <Callout title="Why pin?">
        <p>
          WhatsApp changes its protocol without notice. A pinned tag means exactly the code you tested is what
          runs in production; upgrades become a deliberate diff you can review and roll back.
        </p>
      </Callout>

      <h2>ESM, CommonJS and TypeScript</h2>
      <p>The package ships both module systems from the same source. Use whichever your project uses:</p>
      <CodeBlock code={importWays} lang="js" title="import / require" />
      <p>
        TypeScript consumers get complete declarations out of the box — the library's own type tests hold{' '}
        <code>tsc --noEmit</code> at zero errors, so your editor sees every signature this site documents.
      </p>

      <h2>Verify the install</h2>
      <CodeBlock
        code={`node -e "const b = require('@chaeulso/baileys'); console.log(typeof b.default)"\n# → function`}
        lang="bash"
        title="terminal"
      />
      <p>
        That prints <code>function</code> for both module systems. Next, connect a session.
      </p>

      <PrevNext />
    </>
  );
}
