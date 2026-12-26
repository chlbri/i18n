import { Link } from '@tanstack/react-router';
import { Languages } from 'lucide-react';

import { translate } from '#/i18n/shared.i18n';

import { GithubLink } from './Github';
import { LocaleSwitcher, useLocale } from './locale';

export function Header() {
  const { locale } = useLocale();

  return (
    <header className='bg-mono-bg/92 sticky top-0 z-50 backdrop-blur-xl'>
      <div className='px-4'>
        <nav
          aria-label={translate('header.navAria').to(locale)}
          className='mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3.5'
        >
          <Link
            to='/'
            className='border-mono-strawberry-light/65 bg-mono-strawberry/15 hover:bg-mono-strawberry/25 flex items-center gap-2.5 rounded-sm border-2 px-3.5 py-1.5 font-mono text-sm font-bold no-underline shadow-[3px_3px_0_#191a15] transition-all hover:translate-x-px hover:translate-y-px hover:shadow-[4px_4px_0_#e6395655]'
          >
            <span
              aria-hidden='true'
              className='border-mono-strawberry-light bg-mono-strawberry text-mono-fg inline-flex size-5 items-center justify-center rounded-xs border'
            >
              <Languages className='h-3.5 w-3.5' />
            </span>
            <span>
              <span className='text-mono-green'>bemedev</span>
              <span className='text-mono-strawberry-light'>/i18n*</span>
              <span className='text-mono-comment ml-2 hidden font-sans text-xs font-medium sm:inline'>
                {translate('header.tagline').to(locale)}
              </span>
            </span>
          </Link>

          <div className='flex flex-wrap items-center gap-4 text-sm font-medium'>
            <Link
              to='/'
              className='text-mono-dim hover:text-mono-fg inline-flex min-h-6 items-center border-b-2 border-transparent pb-0.5 transition-colors'
              activeProps={{
                className:
                  'font-bold text-mono-strawberry-light border-mono-strawberry-light',
              }}
              activeOptions={{ exact: true }}
            >
              {translate('header.nav.home').to(locale)}
            </Link>
            <Link
              to='/playground'
              className='text-mono-dim hover:text-mono-fg inline-flex min-h-6 items-center border-b-2 border-transparent pb-0.5 transition-colors'
              activeProps={{
                className:
                  'font-bold text-mono-strawberry-light border-mono-strawberry-light',
              }}
            >
              {translate('header.nav.playground').to(locale)}
            </Link>
            <Link
              to='/cli'
              className='text-mono-dim hover:text-mono-fg inline-flex min-h-6 items-center border-b-2 border-transparent pb-0.5 transition-colors'
              activeProps={{
                className:
                  'font-bold text-mono-strawberry-light border-mono-strawberry-light',
              }}
            >
              {translate('header.nav.cli').to(locale)}
            </Link>

            <LocaleSwitcher />

            <GithubLink />
          </div>
        </nav>
      </div>
      {/* Tanjiro-inspired Ichimatsu haori trim strip */}
      <div aria-hidden='true' className='ichimatsu-trim h-0.75 w-full opacity-85' />
    </header>
  );
}
