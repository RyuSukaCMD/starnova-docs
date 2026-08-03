import CodeBlock from '@/components/CodeBlock.jsx';
import Callout from '@/components/Callout.jsx';
import PrevNext from '@/components/PrevNext.jsx';

export const metadata = {
  title: 'Store & helpers'
};

const store = `import { makeInMemoryStore } from '@chaeulso/baileys'

const store = makeInMemoryStore({})
store.bind(sock.ev) // keeps itself current off the event stream

// persist across restarts:
store.readFromFile('./baileys_store.json')
setInterval(() => store.writeToFile('./baileys_store.json'), 60_000)`;

const queries = `// messages
const msg = await store.loadMessage(jid, id)
const last = await store.mostRecentMessage(jid)
const history = await store.loadMessages(jid, 25, undefined) // newest-first cap

// labels (business accounts)
store.getLabels()              // all labels
store.getChatLabels(jid)       // label associations of one chat
store.getMessageLabels(id)     // label ids on one message

// live maps, safe to read anywhere:
store.chats         // KeyedDB ordered by pin/archive/recency
store.contacts      // { [jid]: Contact }
store.messages      // { [jid]: OrderedDictionary of WAMessage }
store.groupMetadata // { [jid]: GroupMetadata }
store.presences
store.labels        // ObjectRepository
store.labelAssociations`;

const participants = `const meta = store.groupMetadata[gid] // kept in sync by group-participants.update
const adminIds = meta.participants.filter(p => p.admin).map(p => p.id)`;

const findId = `const { phoneNumber, lid } = await sock.findUserId('43411111111111@lid')
// → {
//   phoneNumber: '6281111111111@s.whatsapp.net',
//   lid: '43411111111111@lid'
// }
// the unresolved side is undefined until the mapping is known locally`;

const nl = `const newsletters = await sock.newsletterSubscribed()
for (const n of newsletters) {
  console.log(n.id, n.name, n.subscribers)
}`;

export default function Store() {
  return (
    <>
      <h1>Store & helpers</h1>
      <p className="lede">
        Local state for your bot: an in-memory store that listens to the event stream, plus the identity and
        newsletter lookups that round out the socket API.
      </p>

      <h2>makeInMemoryStore</h2>
      <p>
        The store binds to <code>sock.ev</code> and maintains chats, contacts, messages, group metadata,
        presences and labels as events arrive:
      </p>
      <CodeBlock code={store} lang="js" title="create, bind, persist" />
      <p>
        <code>writeToFile</code>/<code>readFromFile</code> serialize the whole store; a one-minute interval
        keeps restarts cheap without turning the file into a database.
      </p>

      <h2>Queries</h2>
      <CodeBlock code={queries} lang="js" title="query methods" />

      <h3>Example: resolve admins from stored metadata</h3>
      <CodeBlock code={participants} lang="js" title="group-participants.update keeps it current" />

      <Callout title="What it listens to">
        <p>
          <code>messaging-history.set</code>, <code>messages.upsert</code>/<code>.update</code>/
          <code>.delete</code>, <code>message-receipt.update</code>, <code>messages.reaction</code>,{' '}
          <code>chats.*</code>, <code>contacts.*</code>, <code>groups.update</code>,{' '}
          <code>group-participants.update</code>, <code>presence.update</code> and <code>labels.*</code>. No
          polling, no extra sockets.
        </p>
      </Callout>

      <h2>Resolve PN ↔ LID</h2>
      <p>
        WhatsApp now routes through both phone-number JIDs (<code>…@s.whatsapp.net</code>) and LIDs (
        <code>…@lid</code>). <code>findUserId</code> resolves one from the other against the local mapping
        store:
      </p>
      <CodeBlock code={findId} lang="js" title="sock.findUserId" />

      <h2>List subscribed newsletters</h2>
      <p>
        The newsletter analogue of <code>groupFetchAllParticipating()</code>:
      </p>
      <CodeBlock code={nl} lang="js" title="sock.newsletterSubscribed" />

      <h2>Intentionally not implemented</h2>
      <p>
        To keep the library lean, a few niche features from other forks are left out: payment messages (
        <code>requestPaymentFrom</code>, <code>orderText</code>, <code>invoiceNote</code>), sticker-pack
        sending, <code>richResponseMessage</code> formatting helpers (code blocks, tables, inline entities),
        poll-result send helpers and keep-chat extras. Every primitive needed to hand-roll those payloads (
        <a href="/wrappers/">raw passthrough</a>, <code>additionalNodes</code> on send, the full WAProto
        surface) is exported.
      </p>

      <PrevNext />
    </>
  );
}
