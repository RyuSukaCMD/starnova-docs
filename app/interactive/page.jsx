import CodeBlock from '@/components/CodeBlock.jsx';
import Callout from '@/components/Callout.jsx';
import PrevNext from '@/components/PrevNext.jsx';

export const metadata = {
  title: 'Interactive messages'
};

const buttons = `await sock.sendMessage(jid, {
  text: 'Pick one',              // or: image/video/document + caption for a media header
  footer: 'optional footer',
  buttons: [
    { id: 'opt-1', text: 'Option 1' },   // response button: replies with id opt-1
    { id: 'opt-2', text: 'Option 2' },
    // native-flow single_select: a full list inside the third button
    {
      text: 'More…',
      sections: [
        { title: 'Section', rows: [
          { title: 'Row A', id: 'a' },
          { title: 'Row B', id: 'b' }
        ] }
      ]
    },
    // raw native-flow passthrough — sent as-is
    { name: 'cta_catalog', paramsJson: JSON.stringify({}) }
  ]
})`;

const buttonsMedia = `await sock.sendMessage(jid, {
  image: { url: './banner.jpg' },
  caption: 'Shown under the banner',
  buttons: [{ id: 'ok', text: 'Got it' }]
})
// header type is inferred from the media: IMAGE / VIDEO / DOCUMENT / LOCATION`;

const list = `await sock.sendMessage(jid, {
  text: 'Choose an action',
  title: 'Menu',
  footer: 'bot',
  buttonText: 'Open menu',
  sections: [
    {
      title: 'Main',
      rows: [
        { title: 'Profile', rowId: 'profile', description: 'Your profile' },
        { title: 'Settings', rowId: 'settings' }
      ]
    }
  ]
})`;

const template = `await sock.sendMessage(jid, {
  text: 'Verify your account',
  footer: 'template footer',
  templateButtons: [
    { id: 'verify', text: 'Verify' },                       // quick reply
    { url: 'https://example.com', text: 'Website' },        // URL button
    { call: '+6281111111111', text: 'Call us' }             // call button
  ]
})
// a templateId is generated as 'template-<timestamp>' when you don't set one: { id: 'tpl-1' }`;

const nativeFlow = `await sock.sendMessage(jid, {
  text: 'Your order is ready!',
  footer: 'Store bot',
  offerText: '🔥 20% off today',            // limited-time banner (+ offerUrl/offerCode/offerExpiration)
  optionText: 'See all options',            // bottom-sheet entry point
  nativeFlow: [
    { text: 'Copy code', copy: 'SALE20', icon: 'copy' },
    { text: 'Track order', url: 'https://shop.example/track', icon: 'url' },
    { text: 'Call courier', call: '+6281111111111', icon: 'call' },
    { text: 'I got it', id: 'ack', icon: 'reply' },
    { text: 'All menus', sections: [ /* same shape as a listMessage */ ] }
  ]
})`;

const nativeFlowMedia = `await sock.sendMessage(jid, {
  image: { url: './order.jpg' },      // or video/document/location/product
  caption: 'Order #42',
  title: 'Order update',
  thumbnail: fs.readFileSync('./thumb.jpg'),   // optional, when no media header
  nativeFlow: [{ text: 'Details', id: 'details' }],
  audioFooter: fs.readFileSync('note.ogg')     // optional audio footer
})`;

const catalog = `// product-collection header
await sock.sendMessage(jid, {
  text: 'See the collection',
  bizJid: '6281111111111@s.whatsapp.net',
  id: 'collection-1',
  nativeFlow: [{ name: 'cta_catalog', buttonParamsJson: '{}' }]
})

// storefront header
await sock.sendMessage(jid, {
  text: 'Visit the shop',
  shopSurface: 'surface-1',
  id: 'shop-1',
  nativeFlow: [{ text: 'Open', name: 'mpm', buttonParamsJson: '{}' }]
})`;

const carousel = `await sock.sendMessage(jid, {
  text: 'New arrivals',
  footer: 'swipe the cards',
  cards: [
    {
      image: { url: './p1.jpg' },
      caption: 'Sneakers X1',
      title: 'Rp 750.000',
      subtitle: 'sizes 40–45',
      nativeFlow: [
        { text: 'Buy', id: 'buy-x1' },
        { text: 'Details', url: 'https://shop.example/x1' }
      ]
    },
    {
      video: { url: './p2.mp4' },
      caption: 'Hoodie H2',
      nativeFlow: [{ text: 'Buy', id: 'buy-h2' }]
    }
  ]
})`;

const enums = `import { ButtonType, ButtonHeaderType, ListType, CarouselCardType } from '@chaeulso/baileys'

ButtonType.RESPONSE        // 1 — quick-response buttons
ButtonType.NATIVE_FLOW     // 2 — native-flow buttons (single_select, cta_*)
ButtonHeaderType.EMPTY     // text-only header
ListType.SINGLE_SELECT     // listMessage type
CarouselCardType.UNKNOWN   // the value WhatsApp accepts on carousels today`;

export default function Interactive() {
  return (
    <>
      <h1>Interactive messages</h1>
      <p className="lede">
        Buttons, lists, templates, native flows and carousels — all built from the content object of{' '}
        <code>sendMessage()</code>. Media headers are prepared and uploaded for you, and the required{' '}
        <code>&lt;biz&gt;</code> stanza node is attached automatically at send time.
      </p>

      <h2>Buttons</h2>
      <p>
        The <code>buttons</code> key produces a <code>buttonsMessage</code>. Three rows answer with quick
        responses; a row with <code>sections</code> becomes a native-flow single-select; a row with{' '}
        <code>name</code>/<code>paramsJson</code> is relayed untouched:
      </p>
      <CodeBlock code={buttons} lang="js" title="buttonsMessage" />
      <p>Attach media and the header type is inferred:</p>
      <CodeBlock code={buttonsMedia} lang="js" title="buttonsMessage with a media header" />

      <h2>List</h2>
      <p>
        The <code>sections</code> key produces a <code>listMessage</code> with one opening button:
      </p>
      <CodeBlock code={list} lang="js" title="listMessage" />
      <Callout title="rowId vs id">
        <p>
          Proto <code>listMessage</code> rows use <code>rowId</code> — it's the field the wire format serializes.
          Rows inside a native-flow single-select travel as JSON (<code>paramsJson</code>) and use{' '}
          <code>id</code>. The runtime accepts both, but pick the one that matches the destination.
        </p>
      </Callout>

      <h2>Template buttons</h2>
      <p>
        The <code>templateButtons</code> key produces a <code>templateMessage</code> with hydrated buttons:
      </p>
      <CodeBlock code={template} lang="js" title="templateMessage" />

      <h2>Native flow</h2>
      <p>
        The <code>nativeFlow</code> key produces an <code>interactiveMessage</code>. Each button is a shorthand
        the library converts into a native-flow row:
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>shorthand</th>
              <th>native-flow row</th>
              <th>behavior</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'{ id }'}</td>
              <td>quick_reply</td>
              <td>replies with the id as a response</td>
            </tr>
            <tr>
              <td>{'{ copy }'}</td>
              <td>cta_copy</td>
              <td>copies the code to the clipboard</td>
            </tr>
            <tr>
              <td>{'{ url }'}</td>
              <td>cta_url</td>
              <td>opens the link (merchant_url mirrors it)</td>
            </tr>
            <tr>
              <td>{'{ call }'}</td>
              <td>cta_call</td>
              <td>dials the number</td>
            </tr>
            <tr>
              <td>{'{ sections }'}</td>
              <td>single_select</td>
              <td>opens the option sheet</td>
            </tr>
            <tr>
              <td>{'{ name, buttonParamsJson }'}</td>
              <td>—</td>
              <td>relayed untouched</td>
            </tr>
          </tbody>
        </table>
      </div>
      <CodeBlock code={nativeFlow} lang="js" title="interactiveMessage with extras" />
      <p>
        Optional extras: <code>offerText</code> draws a limited-time-offer banner (
        <code>offerUrl</code>/<code>offerCode</code>/<code>offerExpiration</code> refine it), and{' '}
        <code>optionText</code> moves the buttons into a bottom sheet (<code>optionTitle</code> names it).{' '}
        <code>icon</code> is upper-cased automatically.
      </p>
      <p>With media, a title, a thumbnail or an audio footer:</p>
      <CodeBlock code={nativeFlowMedia} lang="js" title="interactiveMessage with media header" />
      <p>Catalog and storefront headers use dedicated keys:</p>
      <CodeBlock code={catalog} lang="js" title="collection / storefront headers" />

      <Callout type="warn" title="Header validation">
        <p>
          Interactive headers accept <code>image</code>, <code>video</code>, <code>document</code>,{' '}
          <code>location</code> or <code>product</code>. Anything else throws{' '}
          <code>Invalid media type for interactive message header</code> before anything is sent.
        </p>
      </Callout>

      <h2>Carousel</h2>
      <p>
        The <code>cards</code> key produces an <code>interactiveMessage</code> with a{' '}
        <code>carouselMessage</code>. Card headers accept <code>image</code>, <code>video</code> or{' '}
        <code>product</code>; every card carries its own native-flow buttons:
      </p>
      <CodeBlock code={carousel} lang="js" title="carouselMessage" />
      <p>
        Per-card <code>title</code>, <code>subtitle</code>, <code>footer</code>, <code>thumbnail</code> and{' '}
        <code>audioFooter</code> are supported. Top-level <code>text</code> and <code>footer</code> become the
        carousel body and footer.
      </p>

      <h2>Rendering notes</h2>
      <ul>
        <li>Delivery and rendering depend on the recipient's app version; this is true of every interactive type on WhatsApp, not specific to this library.</li>
        <li>Template messages render on WhatsApp Web/Desktop and iOS; on Android they currently appear in newsletters.</li>
        <li>The carousel <code>carouselCardType</code> is sent as <code>UNKNOWN</code> — the value current clients accept. It is exported if WhatsApp starts requiring another.</li>
      </ul>

      <h2>Enum exports</h2>
      <CodeBlock code={enums} lang="js" title="enum aliases" />

      <PrevNext />
    </>
  );
}
