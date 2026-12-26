import { Link } from '@tanstack/react-router';
import { Languages } from 'lucide-react';

import { translate } from '#/i18n/shared.i18n';

import { GithubLink } from './Github';
import { useLocale } from './locale';

export function Footer() {
  const year = new Date().getFullYear();
  const { locale } = useLocale();

  return (
    <footer className='bg-mono-panel text-mono-comment backdrop-blur-xl'>
      <div aria-hidden='true' className='ichimatsu-trim h-0.75 w-full opacity-85' />
      <div className='mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-4 text-center font-sans sm:flex-row sm:text-left'>
        <p className='m-0 flex items-center gap-2 text-sm'>
          <span aria-hidden='true' className='hanko-seal size-6'>
            <Languages className='h-3.5 w-3.5' />
          </span>
          <span>
            &copy; {year} {translate('footer.copyrightLead').to(locale)}
            <span className='text-mono-strawberry-light font-mono font-semibold'>
              @bemedev/i18n*
            </span>
            {translate('footer.copyrightTail').to(locale)}
          </span>
        </p>

        <div className='flex items-center gap-4 text-sm'>
          <Link
            to='/playground'
            className='text-mono-comment hover:text-mono-strawberry-light inline-flex min-h-6 items-center transition-colors'
          >
            {translate('footer.playground').to(locale)}
          </Link>
          <Link
            to='/cli'
            className='text-mono-comment hover:text-mono-strawberry-light inline-flex min-h-6 items-center transition-colors'
          >
            {translate('footer.cli').to(locale)}
          </Link>
          <GithubLink />
        </div>

        <p className='text-mono-strawberry-light m-0 font-mono text-xs font-bold tracking-wider uppercase'>
          {translate('footer.builtWith').to(locale)}
        </p>
      </div>
    </footer>
  );
}
