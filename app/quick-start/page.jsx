import CodeBlock from '@/components/CodeBlock.jsx';
import Callout from '@/components/Callout.jsx';
import PrevNext from '@/components/PrevNext.jsx';

export const metadata = {
  title: 'Quick start'
};

const structure = `my-app/
  index.js
  auth_state/        # created on first connect — DO NOT commit this
  package.json`;

const qrCode = `import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@chaeulso/baileys'
import qrcode from 'qrcode-terminal'

async function main() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_state')
  const sock = makeWASocket({ auth: state })

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', ({ connection, qr, lastDisconnect }) => {
    if (qr) {
      qrcode.generate(qr, { small: true })
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode
      const loggedOut = code === DisconnectReason.loggedOut
      console.log(loggedOut ? 'logged out — delete auth_state and re-link' : 'connection closed, retrying')
      if (!loggedOut) main() // reconnect on anything but a real logout
    }
    if (connection === 'open') {
      console.log('connected as', sock.user?.id)
    }
  })

  sock.ev.on('messages.upsert', ({ messages, type }) => {
    if (type !== 'notify') return
    for (const m of messages) {
      const text = m.message?.conversation || m.message?.extendedTextMessage?.text
      if (!text || m.key.fromMe) continue
      console.log(\`[\${m.key.remoteJid}] \${text}\`)
    }
  })
}

main()`;

const pairCode = `import makeWASocket, { useMultiFileAuthState } from '@chaeulso/baileys'

const phone = '6281111111111' // the number you will open WhatsApp with, digits only

async function main() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_state')
  const sock = makeWASocket({ auth: state })
  sock.ev.on('creds.update', saveCreds)

  if (!sock.authState.creds.registered) {
    // call BEFORE the connection opens; then enter the code on the phone
    const code = await sock.requestPairingCode(phone)
    console.log('pairing code:', code)
  }

  sock.ev.on('connection.update', ({ connection }) => {
    if (connection === 'open') console.log('connected')
  })
}

main()`;

const customPair = `// an 8-character custom code of your own (optional second argument)
const code = await sock.requestPairingCode(phone, 'MYB0T123')`;

export default function QuickStart() {
  return (
    <>
      <h1>Quick start</h1>
      <p className="lede">
        From an empty folder to a connected WhatsApp session in two files. Everything here is copy-paste runnable.
      </p>

      <h2>Project layout</h2>
      <CodeBlock code={structure} lang="bash" title="layout" />

      <h2>Option A — QR code</h2>
      <p>
        On first connect the socket emits a <code>qr</code> string. Render it in the terminal and scan it from
        WhatsApp (<em>Settings → Linked devices → Link a device</em>):
      </p>
      <CodeBlock code={qrCode} lang="js" title="index.js — QR auth" />
      <p>Run it:</p>
      <CodeBlock code="node index.js" lang="bash" title="terminal" />

      <Callout title="auth_state is the session">
        <p>
          <code>auth_state/</code> holds the device's keys and credentials. Keep it private, keep it out of git,
          and reuse it between restarts — that's how the session survives. Lose it and you re-link.
        </p>
      </Callout>

      <h2>Option B — pairing code</h2>
      <p>
        On a headless server you can't scan a QR. Pair by phone number instead — the code is typed into
        WhatsApp on the phone (same Linked devices screen → <em>Link with phone number instead</em>):
      </p>
      <CodeBlock code={pairCode} lang="js" title="index.js — pairing code auth" />
      <p>A custom 8-character code is accepted as an optional second argument:</p>
      <CodeBlock code={customPair} lang="js" title="custom pairing code" />

      <h2>The reconnect rule</h2>
      <p>
        The only close that should stop the process is a real logout (<code>DisconnectReason.loggedOut</code>,
        401). Everything else — network drops, stream errors, restarts — gets retried, usually with a fresh{' '}
        <code>main()</code> call or an exponential backoff. The handler in the QR example shows the pattern.
      </p>

      <h2>Next</h2>
      <p>
        With a live socket, learn the content shapes for{' '}
        <a href="/sending/">sending messages</a> and the interactive builders on the{' '}
        <a href="/interactive/">interactive messages</a> page — or jump straight to a full project in{' '}
        <a href="/bot/">Build a bot</a>.
      </p>

      <PrevNext />
    </>
  );
}
