import './globals.css';
import SiteHeader from '@/components/SiteHeader.jsx';
import SiteSidebar from '@/components/SiteSidebar.jsx';
import SiteFooter from '@/components/SiteFooter.jsx';

export const metadata = {
  title: {
    default: 'Chaeulso Baileys — Documentation',
    template: '%s · Chaeulso Baileys'
  },
  description:
    'Documentation for Chaeulso Baileys — a WhatsApp Web library for Node.js: install, messaging, interactive messages, wrapper flags, and building a complete bot.'
};

export const viewport = {
  themeColor: '#0a0612'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <div className="shell">
          <SiteSidebar />
          <main className="content">{children}</main>
        </div>
        <SiteFooter />
      </body>
    </html>
  );
}
