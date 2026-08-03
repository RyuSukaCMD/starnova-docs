import CodeBlock from '@/components/CodeBlock.jsx';
import Callout from '@/components/Callout.jsx';
import PrevNext from '@/components/PrevNext.jsx';

export const metadata = {
  title: 'Receiving & events'
};

const parse = `import {
  getContentType, normalizeMessageContent, extractMessageContent, getMessageTypeInfo
} from '@chaeulso/baileys'

sock.ev.on('messages.upsert', ({ messages, type }) => {
  if (type !== 'notify') return // 'append'/'replace' are history sync chunks

  for (const m of messages) {
    if (!m.message) continue

    const outer = getContentType(m.message)                          // e.g. 'viewOnceMessage'
    const inner = extractMessageContent(normalizeMessageContent(m.message))
    const info = getMessageTypeInfo(m.message)
    // { outerType, innerType, isMedia, isViewOnce, isEphemeral, isEdited, protocol }

    const type2 = getContentType(inner)                              // e.g. 'imageMessage'
    const text = m.message.conversation ?? inner?.extendedTextMessage?.text
    console.log({ from: m.key.remoteJid, type: type2, text })
  }
})`;

const download = `import { downloadMediaMessage } from '@chaeulso/baileys'
import { writeFile } from 'fs/promises'

// buffer mode — whole file in memory
const buffer = await downloadMediaMessage(m, 'buffer', {}, {
  logger: sock.logger,
  reuploadRequest: sock.updateMediaMessage
})
await writeFile('photo.jpg', buffer)

// re-upload an expired media message back to WhatsApp servers:
const fresh = await sock.updateMediaMessage(m)`;

const stubUnits = `import { isWAMessage } from '@chaeulso/baileys'

if (!isWAMessage(payload)) return // filters protocol noise / malformed entries`;

export default function Receiving() {
  return (
    <>
      <h1>Receiving & events</h1>
      <p className="lede">
        Incoming traffic arrives on <code>sock.ev</code> as a typed event map. Helpers unwrap nested envelopes
        (view-once, ephemeral, document-with-caption) so you read the real content instead of writing shape checks.
      </p>

      <h2>Unpack a message</h2>
      <CodeBlock code={parse} lang="js" title="messages.upsert — the main entry point" />
      <p>
        These helpers read the schema rather than a hand-maintained switch, so message types WhatsApp adds next
        quarter parse the same way.
      </p>

      <h2>Download media</h2>
      <CodeBlock code={download} lang="js" title="downloadMediaMessage, updateMediaMessage" />
      <p>
        Signed media URLs expire and decrypt tokens rotate. <code>updateMediaMessage</code> re-uploads the
        decrypted file and returns a message whose media fields are fresh; pass it as{' '}
        <code>reuploadRequest</code> so downloads retry through it automatically.
      </p>

      <h2>Guard the payload</h2>
      <CodeBlock code={stubUnits} lang="js" title="isWAMessage" />

      <h2>Event map</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>event</th>
              <th>fires when</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>connection.update</td>
              <td>connection state changes — <code>open</code> / <code>connecting</code> / <code>close</code>, plus the <code>qr</code> payload</td>
            </tr>
            <tr>
              <td>creds.update</td>
              <td>credentials change — persist with <code>saveCreds</code></td>
            </tr>
            <tr>
              <td>messaging-history.set</td>
              <td>initial sync delivers chats/contacts/messages chunks</td>
            </tr>
            <tr>
              <td>messages.upsert</td>
              <td>new messages — <code>notify</code> real-time, <code>append</code>/<code>replace</code> history</td>
            </tr>
            <tr>
              <td>messages.update</td>
              <td>message state changes (status, edited/revoked flags)</td>
            </tr>
            <tr>
              <td>messages.reaction</td>
              <td>a reaction lands on a message</td>
            </tr>
            <tr>
              <td>message-receipt.update</td>
              <td>delivery/read receipts arrive</td>
            </tr>
            <tr>
              <td>chats.upsert / chats.update / chats.delete</td>
              <td>chat list changes</td>
            </tr>
            <tr>
              <td>contacts.upsert / contacts.update</td>
              <td>contacts are added or changed</td>
            </tr>
            <tr>
              <td>presence.update</td>
              <td>a user comes online, types, records</td>
            </tr>
            <tr>
              <td>groups.upsert / groups.update</td>
              <td>group metadata changes (subject, settings, picture)</td>
            </tr>
            <tr>
              <td>group-participants.update</td>
              <td>add / remove / promote / demote</td>
            </tr>
            <tr>
              <td>call</td>
              <td>incoming call offer — <code>sock.rejectCall(callId, callFrom)</code> to decline</td>
            </tr>
            <tr>
              <td>newsletter.*</td>
              <td>channel reactions, views, settings changes</td>
            </tr>
            <tr>
              <td>labels.edit / labels.association</td>
              <td>business label changes</td>
            </tr>
            <tr>
              <td>lid-mapping.update</td>
              <td>a PN↔LID mapping is learned or corrected</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout title="History vs live">
        <p>
          The first minutes after linking a long-lived account are dominated by history sync: hundreds of{' '}
          <code>messaging-history.set</code> and <code>messages.upsert</code> batches with{' '}
          <code>type !== 'notify'</code>. Filter for <code>notify</code> before you answer anything, and gate
          commands behind a ready flag if history is heavy.
        </p>
      </Callout>

      <PrevNext />
    </>
  );
}
