import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router';
/// <reference types="vite/client" />
import type { ReactNode } from 'react';

import { translate } from '#/i18n/shared.i18n';
import { Footer } from '#/ui/Footer';
import { Header } from '#/ui/Header';
import {
  LocaleProvider,
  readLocaleCookie,
  useLocale,
  type Locale,
} from '#/ui/locale';

import appCss from '../styles.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#272822' },
      { title: '@bemedev/i18n & @bemedev/i18n-cli — Showcase' },
      {
        name: 'description',
        content:
          'Interactive showcase for @bemedev/i18n and @bemedev/i18n-cli: type-safe internationalization runtime and pre-computed CLI type generator.',
      },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Manrope:wght@400;500;600;700;800&family=Shippori+Mincho:wght@600;700;800&display=swap',
      },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
      { rel: 'apple-touch-icon', href: '/images/logo.png' },
    ],
  }),

  beforeLoad: () => ({ initialLocale: readLocaleCookie() }),

  component: RootComponent,
});

function RootComponent() {
  const { initialLocale } = Route.useRouteContext();

  return (
    <LocaleProvider initialLocale={initialLocale}>
      <RootDocument initialLocale={initialLocale}>
        <Outlet />
      </RootDocument>
    </LocaleProvider>
  );
}

function RootDocument({
  initialLocale,
  children,
}: Readonly<{ initialLocale: Locale; children: ReactNode }>) {
  const { locale } = useLocale();

  return (
    <html lang={locale || initialLocale} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className='bg-mono-bg bg-asanoha text-mono-fg selection:bg-mono-strawberry/35 selection:text-mono-fg flex min-h-screen flex-col font-sans antialiased'>
        <a href='#main-content' className='skip-link'>
          {translate('skipLink').to(locale)}
        </a>
        <Header />
        <div id='main-content' tabIndex={-1} className='flex flex-1 flex-col'>
          {children}
        </div>
        <Footer />
        <Scripts />
      </body>
    </html>
  );
}
