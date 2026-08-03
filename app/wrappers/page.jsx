import CodeBlock from '@/components/CodeBlock.jsx';
import Callout from '@/components/Callout.jsx';
import PrevNext from '@/components/PrevNext.jsx';

export const metadata = {
  title: 'Wrapper flags'
};

const basics = `await sock.sendMessage(jid, { text: 'spoilers!', spoiler: true })
await sock.sendMessage(jid, { image: { url: './x.jpg' }, caption: 'one view', viewOnceV2: true })
await sock.sendMessage(jid, { audio: buf, ptt: true, viewOnceV2Extension: true })
await sock.sendMessage(jid, { text: 'inside an ephemeral chat', ephemeral: true })
await sock.sendMessage(jid, { sticker: fs.readFileSync('party.json.webp'), isLottie: true })
await sock.sendMessage(gid, { text: 'group status post', groupStatus: true })`;

const asTemplate = `await sock.sendMessage(jid, {
  interactiveAsTemplate: true,
  text: 'render me as a template',
  nativeFlow: [{ text: 'Yes', id: 'yes' }]
})
// needs an interactiveMessage — anything else throws 'Invalid message type for template'`;

const adReply = `await sock.sendMessage(jid, {
  text: 'Sponsored pick',
  externalAdReply: {
    title: 'Awesome product',
    body: 'Check this out',
    url: 'https://shop.example/item',          // required — there is intentionally no default
    thumbnail: fs.readFileSync('./thumb.jpg'), // must be a Buffer
    largeThumbnail: true
  }
})`;

const labels = `// AI label — private chats only
await sock.sendMessage(jid, { text: 'This answer was written by a model', ai: true })

// force the biz attributes node (secureMetaServiceLabel shelf)
await sock.sendMessage(jid, { text: 'labelled', secureMetaServiceLabel: true })`;

const rawExample = `// raw bypasses content generation entirely — the object is relayed as-is:
const shaped = {
  raw: true,
  buttonsMessage: myHandBuiltButtons
}
await sock.sendMessage(jid, shaped)`;

const compose = `// wrappers compose with any builder, mentions, contextInfo and edit:
await sock.sendMessage(jid, {
  nativeFlow: [{ text: 'Vote', id: 'vote' }],
  text: 'poll!',
  spoiler: true,
  mentions: ['6281111111111@s.whatsapp.net'],
  edit: previousKey      // becomes a MESSAGE_EDIT protocol wrapper
})`;

export default function Wrappers() {
  return (
    <>
      <h1>Wrapper flags</h1>
      <p className="lede">
        Booleans that wrap whatever the builder produced. Add the flag to the content object and the message
        goes out in the matching envelope; the wrapping order is handled internally.
      </p>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>flag</th>
              <th>envelope</th>
              <th>effect</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>viewOnce</td>
              <td>viewOnceMessage</td>
              <td>classic view-once</td>
            </tr>
            <tr>
              <td>viewOnceV2</td>
              <td>viewOnceMessageV2</td>
              <td>newer view-once envelope</td>
            </tr>
            <tr>
              <td>viewOnceV2Extension</td>
              <td>viewOnceMessageV2Extension</td>
              <td>view-once that also works for voice notes</td>
            </tr>
            <tr>
              <td>ephemeral</td>
              <td>ephemeralMessage</td>
              <td>renders only in an ephemeral chat</td>
            </tr>
            <tr>
              <td>spoiler</td>
              <td>spoilerMessage</td>
              <td>blur-til-tap; also sets contextInfo.isSpoiler</td>
            </tr>
            <tr>
              <td>groupStatus</td>
              <td>groupStatusMessageV2</td>
              <td>posts to a group status; sets contextInfo.isGroupStatus</td>
            </tr>
            <tr>
              <td>isLottie</td>
              <td>lottieStickerMessage</td>
              <td>sticker content rendered as a Lottie animation</td>
            </tr>
            <tr>
              <td>interactiveAsTemplate</td>
              <td>templateMessage</td>
              <td>moves a built interactiveMessage into a template</td>
            </tr>
            <tr>
              <td>raw</td>
              <td>—</td>
              <td>skips content generation, relays the object untouched</td>
            </tr>
            <tr>
              <td>ai</td>
              <td>—</td>
              <td>AI label on the message (private chats only)</td>
            </tr>
            <tr>
              <td>secureMetaServiceLabel</td>
              <td>—</td>
              <td>forces the biz attributes node on the stanza</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>In practice</h2>
      <CodeBlock code={basics} lang="js" title="one flag per envelope" />

      <h3>Interactive as template</h3>
      <CodeBlock code={asTemplate} lang="js" title="template wrap" />

      <h3>Link-ad preview</h3>
      <p>
        <code>externalAdReply</code> builds the <code>contextInfo.externalAdReply</code> for you. Unlike some
        forks, this library does not default the click-through URL — pass your own or drop the key:
      </p>
      <CodeBlock code={adReply} lang="js" title="externalAdReply shortcut" />
      <p>The thumbnail must be a <code>Buffer</code>; anything else is rejected before sending.</p>

      <h3>Send-level labels</h3>
      <CodeBlock code={labels} lang="js" title="ai / secureMetaServiceLabel" />
      <Callout type="warn" title="ai is private-only">
        <p>
          WhatsApp only renders the AI label in 1:1 chats. Asking for it anywhere else raises{' '}
          <code>AI icon on message are only allowed in private chat</code> before send.
        </p>
      </Callout>

      <h3>The escape hatch</h3>
      <CodeBlock code={rawExample} lang="js" title="raw passthrough" />

      <h2>Composition rules</h2>
      <ul>
        <li>
          <code>spoiler</code> and <code>interactiveAsTemplate</code> are mutually exclusive — the spoiler
          envelope wins when both are present.
        </li>
        <li>
          <code>isLottie</code>, <code>viewOnce</code>, <code>viewOnceV2</code> and{' '}
          <code>viewOnceV2Extension</code> form one chain — the first truthy flag applies.
        </li>
        <li>
          Wrappers stack after mentions, contextInfo and externalAdReply, and before <code>edit</code> — an
          edited message stays an interactive message after a wrapper has been applied.
        </li>
      </ul>
      <CodeBlock code={compose} lang="js" title="composed example" />

      <PrevNext />
    </>
  );
}
