import CodeBlock from '@/components/CodeBlock.jsx';
import Callout from '@/components/Callout.jsx';
import PrevNext from '@/components/PrevNext.jsx';
import { VERSION } from '@/lib/nav.js';

export const metadata = {
  title: 'Build a bot'
};

const layout = `mybot/
  package.json
  settings.js         # global config (loaded once)
  index.js            # connection + event wiring
  lib/
    handler.js        # command router
  command/
    ping.js
    menu.js
  auth_state/         # session — created at runtime, keep private`;

const pkgJson = `{
  "name": "mybot",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node index.js",
    "pair": "node index.js --pairing"
  },
  "dependencies": {
    "@chaeulso/baileys": "github:chaeulso/baileys#v${VERSION}",
    "qrcode-terminal": "^0.12.0"
  }
}`;

const settings = `// global config — every module reads these after ` + '`import \'./settings.js\'`' + `
global.botName = 'ChaeulsoBot'
global.prefix = '.'
global.ownerNumber = '6281111111111' // your number, digits only
global.sessionName = 'auth_state'`;

const indexJs = `import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@chaeulso/baileys'
import qrcode from 'qrcode-terminal'
import './settings.js'
import { handleMessage } from './lib/handler.js'

const usePairing = process.argv.includes('--pairing')
const phone = process.argv.find((a) => a.startsWith('--phone='))?.split('=')[1] ?? global.ownerNumber

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(global.sessionName)
  const sock = makeWASocket({
    auth: state,
    browser: [global.botName, 'Chrome', '1.0.0'],
    markOnlineOnConnect: false
  })

  sock.ev.on('creds.update', saveCreds)

  if (usePairing && !sock.authState.creds.registered) {
    const code = await sock.requestPairingCode(phone)
    console.log(\`\\npairing code for \${phone}: \${code}\\n\`)
  }

  sock.ev.on('connection.update', ({ connection, qr, lastDisconnect }) => {
    if (qr && !usePairing) qrcode.generate(qr, { small: true })

    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode
      if (code === DisconnectReason.loggedOut) {
        console.log('logged out — delete ' + global.sessionName + ' and re-link')
        process.exit(1)
      }
      console.log('disconnected, retrying in 3s')
      setTimeout(start, 3000)
    }

    if (connection === 'open') {
      console.log(\`\${global.botName} connected\`)
    }
  })

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return // history sync batches are not live chat
    for (const m of messages) {
      await handleMessage(sock, m).catch((e) => console.error('handler error', e))
    }
  })
}

start()`;

const handlerJs = `import { readdir } from 'fs/promises'
import { join, dirname } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'
import { normalizeMessageContent } from '@chaeulso/baileys'

const here = dirname(fileURLToPath(import.meta.url))

// --- command registry: every command/*.js registers itself -----------------
export const commands = new Map()

const dir = join(here, '..', 'command')
for (const f of await readdir(dir)) {
  if (!f.endsWith('.js')) continue
  const mod = await import(pathToFileURL(join(dir, f)).href)
  const cmd = mod.default
  if (cmd?.name && typeof cmd.run === 'function') {
    commands.set(cmd.name, cmd)
  }
}

// --- pull a command string out of any message shape ------------------------
function textOf(m) {
  const c = normalizeMessageContent(m.message) ?? {}

  if (c.conversation) return c.conversation
  if (c.extendedTextMessage?.text) return c.extendedTextMessage.text

  // a native-flow quick_reply was tapped — its id becomes a command
  if (c.interactiveResponseMessage) {
    try {
      const p = JSON.parse(
        c.interactiveResponseMessage.nativeFlowResponseMessage.paramsJson
      )
      if (p?.id) return global.prefix + p.id
    } catch {}
    return ''
  }

  // legacy buttons / list replies work the same way
  if (c.buttonsResponseMessage) return global.prefix + (c.buttonsResponseMessage.selectedButtonId ?? '')
  if (c.listResponseMessage) return global.prefix + (c.listResponseMessage.singleSelectReply?.selectedRowId ?? '')

  return ''
}

// --- router ----------------------------------------------------------------
export async function handleMessage(sock, m) {
  if (!m?.message || m.key.fromMe) return
  const jid = m.key.remoteJid
  if (!jid || jid === 'status@broadcast') return

  const text = textOf(m).trim()
  if (!text.startsWith(global.prefix)) return

  const [name, ...args] = text.slice(global.prefix.length).trim().split(/\\s+/)
  const cmd = commands.get(name.toLowerCase())
  if (!cmd) return

  const ctx = {
    sock,
    m,
    jid,
    sender: m.key.participant || jid,
    args,
    pushName: m.pushName || 'there',
    reply: (text) => sock.sendMessage(jid, { text }, { quoted: m }),
    isOwner: (m.key.participant || jid).startsWith(global.ownerNumber)
  }

  try {
    await cmd.run(ctx)
  } catch (err) {
    console.error(\`command "\${cmd.name}" failed\`, err)
    await ctx.reply('that command failed — check the console')
  }
}`;

const pingJs = `export default {
  name: 'ping',
  run: async ({ sock, jid, m }) => {
    const start = Date.now()
    const sent = await sock.sendMessage(jid, { text: 'pong' }, { quoted: m })
    await sock.sendMessage(jid, {
      edit: sent.key,
      text: \`pong — \${Date.now() - start} ms\`
    })
  }
}`;

const menuJs = `import { commands } from '../lib/handler.js'

export default {
  name: 'menu',
  run: async ({ sock, jid, m, pushName }) => {
    const rows = [...commands.values()].map((c) => ({
      title: global.prefix + c.name,
      id: c.name,
      description: c.description || ''
    }))

    await sock.sendMessage(jid, {
      text: \`Hi \${pushName}, this is \${global.botName}. Pick a command below — or type one with \${global.prefix}\`,
      footer: \`${'${global.botName}'}\`,
      nativeFlow: [
        {
          text: 'All commands',
          sections: [{ title: 'General', rows }]
        },
        { text: 'Ping', id: 'ping', icon: 'reply' }
      ]
    }, { quoted: m })
  }
}`;

const addingCmd = `// command/echo.js
export default {
  name: 'echo',
  description: 'repeat what you said',
  run: async ({ reply, args }) => {
    await reply(args.join(' ') || 'nothing to echo')
  }
}`;

const run = `# first link, on a headless server (pairing code):
npm run pair

# same thing but show a QR in the terminal:
npm start
# option: node index.js --phone=6281111111111`;

const pm2 = `# with pm2 on a server:
npm i -g pm2
pm2 start index.js --name mybot --restart-delay 3000
pm2 save && pm2 startup

# on Termux (Android), keep it in the foreground of a tmux session;
# the process must stay alive for the socket to stay connected.`;

export default function Bot() {
  return (
    <>
      <h1>Build a bot</h1>
      <p className="lede">
        A complete command-based bot, file by file. It replies to <code>.ping</code>, shows an interactive{' '}
        <code>.menu</code> whose buttons execute commands, reconnects after drops, and survives restarts.
      </p>

      <h2>Layout</h2>
      <CodeBlock code={layout} lang="bash" title="mybot/" />

      <ol className="steps">
        <li>
          <strong>Scaffold the project</strong>
          <CodeBlock code={pkgJson} lang="json" title="package.json" />
          <p>
            The library is pinned to tag <code>v{VERSION}</code>, so every install of this bot runs the exact
            same code. <code>qrcode-terminal</code> is only used for the QR path — drop it if you always pair.
          </p>
        </li>

        <li>
          <strong>Config in one place: settings.js</strong>
          <CodeBlock code={settings} lang="js" title="settings.js" />
          <p>
            Globals keep config out of imports: every module that imports <code>./settings.js</code> reads the
            same values, and tests can override them before modules load.
          </p>
        </li>

        <li>
          <strong>Connection: index.js</strong>
          <CodeBlock code={indexJs} lang="js" title="index.js" />
          <p>
            Two auth paths from one file: pairing code for headless servers (
            <code>npm run pair</code>), terminal QR otherwise. Any close that isn't a genuine logout reconnects
            after 3 seconds.
          </p>
        </li>

        <li>
          <strong>Router: lib/handler.js</strong>
          <CodeBlock code={handlerJs} lang="js" title="lib/handler.js" />
          <p>
            Files in <code>command/</code> auto-register at startup. The router also turns native-flow button
            taps into commands — a quick_reply with <code>id: 'ping'</code> runs the <code>ping</code> command,
            which is what makes the menu below actually work.
          </p>
        </li>

        <li>
          <strong>Two commands</strong>
          <CodeBlock code={pingJs} lang="js" title="command/ping.js" />
          <CodeBlock code={menuJs} lang="js" title="command/menu.js" />
          <p>
            <code>menu</code> builds its option sheet from the live registry, so a command appears in the menu
            the moment its file exists.
          </p>
        </li>

        <li>
          <strong>Run it</strong>
          <CodeBlock code={run} lang="bash" title="first link" />
          <p>
            Scan the QR or type the pairing code. The session persists in <code>auth_state/</code> — keep it
            out of git, and out of screenshots.
          </p>
        </li>

        <li>
          <strong>Keep it alive</strong>
          <CodeBlock code={pm2} lang="bash" title="supervisors" />
        </li>
      </ol>

      <h2>Add a command</h2>
      <p>Drop a file into <code>command/</code> — no edits anywhere else:</p>
      <CodeBlock code={addingCmd} lang="js" title="command/echo.js" />

      <Callout title="Note on hosting">
        <p>
          A bot is a long-lived process holding a websocket. It does not fit serverless platforms — Vercel
          serves this documentation site, not the bot. Run the bot on a VPS, a panel, or under Termux with a
          wake lock.
        </p>
      </Callout>

      <Callout type="warn" title="Send like a person">
        <p>
          Unofficial clients that blast messages get flagged quickly. Add delays between bulk sends, respect
          opt-outs, and keep interactive spam out of strangers' chats.
        </p>
      </Callout>

      <PrevNext />
    </>
  );
}
