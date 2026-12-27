import { Link } from '@tanstack/react-router';

import { translate } from '#/i18n/shared.i18n';

import { BrandLogo } from './BrandLogo';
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
          <BrandLogo size='sm' />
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
            to='/'
            hash='cli'
            className='text-mono-comment hover:text-mono-strawberry-light inline-flex min-h-6 items-center transition-colors'
          >
            {translate('footer.cli').to(locale)}
          </Link>
          <GithubLink />
        </div>

        <a
          href='https://beme-dev.vercel.app'
          target='_blank'
          rel='noreferrer'
          className='inline-flex min-h-6 items-center gap-1.5 font-mono text-xs tracking-wider transition-colors'
        >
          <span className='text-gray-100 lowercase'>
            {translate('footer.createdBy').to(locale)}
          </span>
          <span className='text-mono-orange-light font-bold underline-offset-4 transition-all duration-200 ease-out hover:scale-110 hover:underline'>
            beme.dev↗️
          </span>
        </a>
      </div>
    </footer>
  );
}
