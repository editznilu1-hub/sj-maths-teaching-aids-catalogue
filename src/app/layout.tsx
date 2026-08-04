import type { Metadata } from 'next';
import './globals.css';

export const dynamic = 'force-dynamic';

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
  'https://sj-maths-teaching-aids-catalogue.vercel.app'
).replace(/\/$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: 'SJ Science & Maths Institution | Tuition Classes & Educational Teaching Aids Store',
  description: 'SJ Science & Maths Institution - Premier Mathematics & Science Tuition Center and Manufacturer of LED Function Graph Boards, Wooden Geometry Kits & Educational Aids. Contact: 078 9095038.',
  icons: {
    icon: '/images/Logo.png',
  },
  verification: {
    google: 'dug5-hLKK_qcVDuyDfG3vfI63dEsN_I-02NkhG0i-wU',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" type="image/png" href="/images/Logo.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
      </head>
      <body style={{ backgroundColor: '#0B0F19', color: '#F8FAFC', margin: 0, minHeight: '100vh' }}>
        {children}
      </body>
    </html>
  );
}
