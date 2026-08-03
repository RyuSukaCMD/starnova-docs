import CodeBlock from '@/components/CodeBlock.jsx';
import Callout from '@/components/Callout.jsx';
import PrevNext from '@/components/PrevNext.jsx';

export const metadata = {
  title: 'Sending messages'
};

const basics = `const jid = '6281111111111@s.whatsapp.net'

await sock.sendMessage(jid, { text: 'plain text' })
await sock.sendMessage(jid, { text: 'reply to you', mentions: [jid] }, { quoted: msg })
await sock.sendMessage(jid, { text: 'no preview today', linkPreview: false })`;

const media = `// url source
await sock.sendMessage(jid, { image: { url: 'https://example.com/p.jpg' }, caption: 'from a url' })
// buffer
await sock.sendMessage(jid, { image: fs.readFileSync('p.jpg'), caption: 'from a buffer' })

await sock.sendMessage(jid, { video: { url: './clip.mp4' }, caption: 'clip', gifPlayback: false })
await sock.sendMessage(jid, { video: { url: './note.mp4' }, ptv: true })            // round video note

await sock.sendMessage(jid, { audio: fs.readFileSync('voice.ogg'), ptt: true })    // voice note
await sock.sendMessage(jid, {
  audio: fs.readFileSync('song.mp3'),
  mimetype: 'audio/mpeg',
  fileName: 'song.mp3'
})

await sock.sendMessage(jid, {
  document: fs.readFileSync('report.pdf'),
  mimetype: 'application/pdf',
  fileName: 'report.pdf',
  caption: 'quarterly report'
})

await sock.sendMessage(jid, { sticker: fs.readFileSync('cat.webp') })`;

const others = `// reaction
await sock.sendMessage(jid, { react: { text: '👍', key: msg.key } })

// poll (creation)
await sock.sendMessage(jid, {
  poll: { name: 'Favorite color?', values: ['Purple', 'Pink', 'Black'], selectableCount: 1 }
})

// event
await sock.sendMessage(jid, {
  event: {
    name: 'Standup',
    description: 'daily',
    startDate: new Date('2026-08-04T09:00:00+07:00'),
    endDate: new Date('2026-08-04T09:30:00+07:00'),
    location: { degreesLatitude: -6.97, degreesLongitude: 107.63, name: 'Office' }
  }
})

// location & contacts
await sock.sendMessage(jid, { location: { degreesLatitude: -6.2, degreesLongitude: 106.8, name: 'Jakarta' } })
await sock.sendMessage(jid, {
  contacts: { displayName: 'Jane', contacts: [{ fullName: 'Jane Doe', waid: '6281111111111' }] }
})`;

const lifecycle = `// edit (must be your own message), delete, pin
await sock.sendMessage(jid, { edit: msg.key, text: 'corrected text' })
await sock.sendMessage(jid, { delete: msg.key })
await sock.sendMessage(jid, { pin: { key: msg.key, type: 1, time: 86400 } })  // 24h; type: 0 unpins

// forward — keeps the forward marker
await sock.sendMessage(jid, { forward: msg })

// disappearing for this message only
await sock.sendMessage(jid, { text: 'in a 7-day chat' }, { ephemeralExpiration: 604800 })

// view once (classic envelope)
await sock.sendMessage(jid, { image: fs.readFileSync('x.jpg'), viewOnce: true })`;

export default function Sending() {
  return (
    <>
      <h1>Sending messages</h1>
      <p className="lede">
        <code>sock.sendMessage(jid, content, options?)</code> takes a JID and a content object, and returns the
        sent <code>proto.WebMessageInfo</code>. This page is the everyday set; interactive shapes get their{' '}
        <a href="/interactive/">own page</a>.
      </p>

      <h2>Text</h2>
      <CodeBlock code={basics} lang="js" title="text, mentions, replies" />
      <p>
        Links in text generate a preview by default; <code>getUrlInfo</code> on the socket config controls (or
        disables) how those previews are built.
      </p>

      <h2>Media</h2>
      <p>
        Media sources accept a <code>{'{ url }'}</code>, a <code>Buffer</code>/<code>Uint8Array</code>, or a
        readable stream. The library takes care of AES keys, SHA-256 hashes, thumbnails and the upload.
      </p>
      <CodeBlock code={media} lang="js" title="images, video, audio, documents, stickers" />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>key</th>
              <th>produces</th>
              <th>notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>image</td>
              <td>imageMessage</td>
              <td>caption, blurHash-free JPEG thumbnail, dimensions when an image backend is available</td>
            </tr>
            <tr>
              <td>video</td>
              <td>videoMessage</td>
              <td>gifPlayback loops as GIF; ptv: true sends a round video note</td>
            </tr>
            <tr>
              <td>audio</td>
              <td>audioMessage</td>
              <td>ptt: true for a voice note; duration and waveform read from the file</td>
            </tr>
            <tr>
              <td>document</td>
              <td>documentMessage</td>
              <td>mimetype required, fileName shown in chat; caption supported</td>
            </tr>
            <tr>
              <td>sticker</td>
              <td>stickerMessage</td>
              <td>webp; isAnimated for animated stickers; see also isLottie</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Social shapes</h2>
      <CodeBlock code={others} lang="js" title="reactions, polls, events, location, contacts" />

      <h2>Lifecycle</h2>
      <CodeBlock code={lifecycle} lang="js" title="edit, delete, pin, forward, expiring, view-once" />

      <Callout type="warn" title="Quoted messages">
        <p>
          Pass <code>{'{ quoted: msg }'}</code> in the options to thread a reply. The quoted message must come
          from your own event history — either the current <code>messages.upsert</code> payload or a{' '}
          <a href="/store/">store</a> lookup.
        </p>
      </Callout>

      <PrevNext />
    </>
  );
}
