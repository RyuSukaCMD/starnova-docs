import CodeBlock from '@/components/CodeBlock.jsx';
import PrevNext from '@/components/PrevNext.jsx';
import { REPO, VERSION } from '@/lib/nav.js';

export const metadata = {
  title: 'Overview'
};

const quickCode = `import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@chaeulso/baileys'
import qrcode from 'qrcode-terminal'

const { state, saveCreds } = await useMultiFileAuthState('auth_state')
const sock = makeWASocket({ auth: state })

sock.ev.on('creds.update', saveCreds)
sock.ev.on('connection.update', ({ connection, qr, lastDisconnect }) => {
  if (qr) qrcode.generate(qr, { small: true })
  if (connection === 'close') {
    const code = lastDisconnect?.error?.output?.statusCode
    if (code !== DisconnectReason.loggedOut) console.log('reconnect…')
  }
  if (connection === 'open') console.log('connected')
})

sock.ev.on('messages.upsert', ({ messages, type }) => {
  if (type !== 'notify') return
  for (const m of messages) {
    if (!m.message || m.key.fromMe) continue
    console.log('new message from', m.key.remoteJid)
  }
})`;

const installCode = `npm install @chaeulso/baileys qrcode-terminal
# or pin an exact release from GitHub:
npm install "github:chaeulso/baileys#v${VERSION}"`;

export default function Home() {
  return (
    <>
      <section className="hero">
        <span className="eyebrow">CHAEULSO BAILEYS · v{VERSION}</span>
        <h1>
          WhatsApp, from <span className="accent">Node.js</span>.
        </h1>
        <p className="sub">
          A library for the WhatsApp multi-device protocol. Your code connects as a companion device and
          sends and receives messages directly — no browser and no automation layer involved.
        </p>
        <div className="actions">
          <a className="btn primary" href="/quick-start/">
            Get connected
          </a>
          <a className="btn" href={REPO} target="_blank" rel="noreferrer">
            View source
          </a>
        </div>
      </section>

      <div className="fact-strip">
        <div className="fact">
          <span className="n">v{VERSION}</span>
          <span className="l">current tag</span>
        </div>
        <div className="fact">
          <span className="n">91</span>
          <span className="l">tests, all passing</span>
        </div>
        <div className="fact">
          <span className="n">0</span>
          <span className="l">tsc errors, strict</span>
        </div>
        <div className="fact">
          <span className="n">20+</span>
          <span className="l">Node.js</span>
        </div>
        <div className="fact">
          <span className="n">ESM + CJS</span>
          <span className="l">one package, both loads</span>
        </div>
      </div>

      <h2>Install</h2>
      <CodeBlock code={installCode} lang="bash" title="terminal" />

      <h2>Connect in a few lines</h2>
      <p>
        The socket emits a QR code when it needs one. Scan it from WhatsApp → Linked devices, and the session
        persists in <code>auth_state/</code> until you log out.
      </p>
      <CodeBlock code={quickCode} lang="js" title="index.js" />

      <hr className="divider" />

      <h2>What the library covers</h2>
      <div className="card-grid">
        <a className="card" href="/sending/">
          <div className="card-title">Everyday sending</div>
          <p className="card-desc">
            Text, media with captions, stickers, polls, locations, contacts, reactions, edits, pins and forwards.
          </p>
        </a>
        <a className="card" href="/interactive/">
          <div className="card-title">Interactive messages</div>
          <p className="card-desc">
            Buttons, lists, template buttons, native flows and carousels — built from plain sendMessage content.
          </p>
        </a>
        <a className="card" href="/wrappers/">
          <div className="card-title">Wrapper flags</div>
          <p className="card-desc">
            One flag wraps any message: view-once variants, ephemeral, spoiler, group status, Lottie, AI label.
          </p>
        </a>
        <a className="card" href="/store/">
          <div className="card-title">Store & helpers</div>
          <p className="card-desc">
            makeInMemoryStore for chats/contacts/messages, PN↔LID resolution, and newsletter queries.
          </p>
        </a>
        <a className="card" href="/receiving/">
          <div className="card-title">Receiving & events</div>
          <p className="card-desc">
            A typed event map with helpers that unwrap and classify incoming messages without switched hardcoding.
          </p>
        </a>
        <a className="card" href="/bot/">
          <div className="card-title">Build a bot</div>
          <p className="card-desc">
            A complete command-based bot, file by file: settings, connection, handler, and two working commands.
          </p>
        </a>
      </div>

      <p>
        Chaeulso Baileys is a maintained fork of Baileys (WhiskeySockets), kept current with the v7 protocol line,
        packaged as a strict dual ESM/CommonJS build with complete TypeScript declarations.
      </p>

      <PrevNext />
    </>
  );
}
