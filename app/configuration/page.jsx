import CodeBlock from '@/components/CodeBlock.jsx';
import PrevNext from '@/components/PrevNext.jsx';

export const metadata = {
  title: 'Configuration'
};

const example = `const sock = makeWASocket({
  auth: state,
  browser: ['Chaeulso Bot', 'Chrome', '1.0.0'],
  printQRInTerminal: false,       // render the qr yourself from connection.update
  markOnlineOnConnect: false,     // stay "offline" while connected
  syncFullHistory: false,         // lighter first sync for a long-lived account
  emitOwnEvents: false,           // don't receive echoes of your own sends
  shouldIgnoreJid: (jid) => jid.endsWith('@broadcast'),
  cachedGroupMetadata: async (jid) => store.groupMetadata[jid]
})`;

export default function Configuration() {
  return (
    <>
      <h1>Configuration</h1>
      <p className="lede">
        <code>makeWASocket(config)</code> merges your options over <code>DEFAULT_CONNECTION_CONFIG</code>.
        These are the settings worth knowing; anything not listed is safe at its default.
      </p>

      <CodeBlock code={example} lang="js" title="a typical bot config" />

      <h2>Options</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>key</th>
              <th>default</th>
              <th>what it does</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>auth</td>
              <td>undefined</td>
              <td>authentication state — the only required option (see <a href="/quick-start/">Quick start</a>)</td>
            </tr>
            <tr>
              <td>browser</td>
              <td>Browsers.macOS('Chrome')</td>
              <td>the fingerprint shown to linked devices; <code>[name, client, version]</code> or a Browsers helper</td>
            </tr>
            <tr>
              <td>version</td>
              <td>current WA Web version</td>
              <td>protocol version to negotiate; leave default</td>
            </tr>
            <tr>
              <td>printQRInTerminal</td>
              <td>false</td>
              <td>renders a QR to stdout; usually you consume <code>qr</code> from connection.update instead</td>
            </tr>
            <tr>
              <td>markOnlineOnConnect</td>
              <td>true</td>
              <td>appears online while connected</td>
            </tr>
            <tr>
              <td>syncFullHistory</td>
              <td>true</td>
              <td>full message history on first link; false keeps initial sync light</td>
            </tr>
            <tr>
              <td>emitOwnEvents</td>
              <td>true</td>
              <td>echo your own sends into messages.upsert (useful for keeping a store honest)</td>
            </tr>
            <tr>
              <td>connectTimeoutMs</td>
              <td>20000</td>
              <td>websocket connect timeout</td>
            </tr>
            <tr>
              <td>keepAliveIntervalMs</td>
              <td>30000</td>
              <td>ping cadence</td>
            </tr>
            <tr>
              <td>defaultQueryTimeoutMs</td>
              <td>60000</td>
              <td>per-request timeout (IQ queries, uploads)</td>
            </tr>
            <tr>
              <td>retryRequestDelayMs</td>
              <td>250</td>
              <td>delay between failed request retries</td>
            </tr>
            <tr>
              <td>maxMsgRetryCount</td>
              <td>5</td>
              <td>times to retry an undelivered outgoing message</td>
            </tr>
            <tr>
              <td>transactionOpts</td>
              <td>{'{ maxCommitRetries: 10, delayBetweenTriesMs: 3000 }'}</td>
              <td>app-state transaction behavior</td>
            </tr>
            <tr>
              <td>generateHighQualityLinkPreview</td>
              <td>false</td>
              <td>uploads a JPEG for link previews (slower, looks better)</td>
            </tr>
            <tr>
              <td>linkPreviewImageThumbnailWidth</td>
              <td>192</td>
              <td>preview thumbnail width in px</td>
            </tr>
            <tr>
              <td>cachedGroupMetadata</td>
              <td>async () =&gt; undefined</td>
              <td>fast group lookup used while publishing to groups — point it at your store</td>
            </tr>
            <tr>
              <td>shouldIgnoreJid</td>
              <td>() =&gt; false</td>
              <td>drop events for matching JIDs before they reach your handlers</td>
            </tr>
            <tr>
              <td>shouldSyncHistoryMessage</td>
              <td>skips FULL history type</td>
              <td>filter which history sync chunks are processed</td>
            </tr>
            <tr>
              <td>getMessage</td>
              <td>async () =&gt; undefined</td>
              <td>fetch a message by key (retry/decrypt paths); back it with the store</td>
            </tr>
            <tr>
              <td>patchMessageBeforeSending</td>
              <td>msg =&gt; msg</td>
              <td>last hook to transform outgoing content (e.g. address-mode fixes)</td>
            </tr>
            <tr>
              <td>enableRecentMessageCache</td>
              <td>true</td>
              <td>dedupe cache for repeated message receipts</td>
            </tr>
            <tr>
              <td>countryCode</td>
              <td>'US'</td>
              <td>pairing locale hint</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Environment notes</h2>
      <ul>
        <li>Node 20+ is required; Bun runs the ESM build directly.</li>
        <li>The process must outlive reconnect loops — use a supervisor (systemd, pm2) on servers rather than a bare foreground process.</li>
        <li>Media work (thumbnails, video thumbs) is graceful-degrading: an image backend such as sharp/jimp improves thumbnails when present but isn't a dependency.</li>
      </ul>

      <PrevNext />
    </>
  );
}
