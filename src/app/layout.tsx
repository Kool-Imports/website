import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { SITE_CONFIG } from '@/config/site';
import { QuoteProvider } from '@/context/QuoteContext';
import { PublicChrome } from '@/components/PublicChrome';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  icons: {
    icon: { url: '/brand/Favicon-Kool.png', type: 'image/png', sizes: '500x500' },
  },
  title: {
    default: 'KOOL IMPORTS | Importadores Directos y Mayoristas de Tecnología en Colombia',
    template: '%s | KOOL IMPORTS',
  },
  description:
    'Importación directa y distribución mayorista B2B desde Cartagena para toda Colombia: monitores, componentes de PC, periféricos, mobiliario ergonómico y gadgets diferenciadores.',
  keywords: [
    'importadores directos en Colombia',
    'mayoristas de tecnología en Colombia',
    'distribuidores de tecnología',
    'proveedores de tecnología al por mayor',
    'componentes de computadores al por mayor',
    'importadores de monitores',
    'distribuidores de sillas gamer',
    'importadores de gadgets tecnológicos',
    'proveedores para comerciantes en Colombia',
  ],
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    title: 'KOOL IMPORTS — Del mundo a tu inventario comercial en Colombia',
    description:
      'Viajamos, descubrimos, seleccionamos y traemos productos con potencial comercial para tiendas, distribuidores y emprendedores B2B en Colombia.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { ga4MeasurementId, gtmContainerId } = SITE_CONFIG.analytics;

  return (
    <html lang="es-CO">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {gtmContainerId ? (
          <Script id="gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmContainerId}');`}
          </Script>
        ) : null}

        {ga4MeasurementId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${ga4MeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${ga4MeasurementId}');`}
            </Script>
          </>
        ) : null}

        <QuoteProvider>
          <PublicChrome>{children}</PublicChrome>
        </QuoteProvider>
      </body>
    </html>
  );
}
