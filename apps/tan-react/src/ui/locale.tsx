import { createIsomorphicFn } from '@tanstack/react-start';
import { getCookie, getRequestHeader } from '@tanstack/react-start/server';
import { Check, ChevronDown, Globe } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import { translate } from '#/i18n/shared.i18n';
import { cn } from '#/lib/cn';

export const LOCALES = ['en', 'fr-FR', 'es-ES'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_COOKIE = 'i18n_showcase_locale';
const ONE_YEAR = 31536000;

const LOCALE_LABELS: ReadonlyArray<{ value: Locale; short: string; label: string }> =
  [
    { value: 'en', short: 'EN', label: 'English' },
    { value: 'fr-FR', short: 'FR', label: 'Français' },
    { value: 'es-ES', short: 'ES', label: 'Español' },
  ];

const matchLocale = (value: string | null | undefined): Locale | undefined => {
  if (!value) return undefined;

  const tag = value.trim().toLowerCase();
  if (!tag || tag === '*') return undefined;

  const exact = LOCALES.find(locale => locale.toLowerCase() === tag);
  if (exact) return exact;

  const [language] = tag.split('-');
  return LOCALES.find(locale => locale.toLowerCase().split('-')[0] === language);
};

const parseAcceptLanguage = (header: string | null | undefined): string[] => {
  if (!header) return [];

  return header
    .split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(';');
      const quality = params
        .map(param => param.trim())
        .find(param => param.startsWith('q='));
      const weight = quality ? Number(quality.slice(2)) : 1;

      return {
        index,
        tag: tag.trim(),
        weight: Number.isFinite(weight) ? weight : 0,
      };
    })
    .filter(item => item.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index)
    .map(item => item.tag);
};

const firstSupported = (tags: Iterable<string>): Locale | undefined => {
  for (const tag of tags) {
    const locale = matchLocale(tag);
    if (locale) return locale;
  }
  return undefined;
};

const detectBrowserLocale = (): Locale | undefined => {
  if (typeof navigator === 'undefined') return undefined;

  const languages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  return firstSupported(languages);
};

const readStoredLocale = (): Locale => {
  if (typeof document === 'undefined') return DEFAULT_LOCALE;

  const pattern = new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=([^;]+)`);
  const match = document.cookie.match(pattern);
  const value = match?.[1] ? decodeURIComponent(match[1]) : undefined;
  return matchLocale(value) ?? detectBrowserLocale() ?? DEFAULT_LOCALE;
};

export const readLocaleCookie = createIsomorphicFn()
  .server((): Locale => {
    const stored = matchLocale(getCookie(LOCALE_COOKIE));
    if (stored) return stored;

    const header = getRequestHeader('accept-language');
    return firstSupported(parseAcceptLanguage(header)) ?? DEFAULT_LOCALE;
  })
  .client((): Locale => readStoredLocale());

const persistLocale = (locale: Locale): void => {
  if (typeof document === 'undefined') return;

  document.documentElement.lang = locale;
  const value = encodeURIComponent(locale);
  document.cookie = `${LOCALE_COOKIE}=${value}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
};

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
});

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    persistLocale(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export const useLocale = () => useContext(LocaleContext);

export function LocaleSwitcher() {
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listboxId = useId();

  const current =
    LOCALE_LABELS.find(item => item.value === locale) ?? LOCALE_LABELS[0];
  const currentIndex = Math.max(
    0,
    LOCALE_LABELS.findIndex(item => item.value === locale),
  );

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      optionRefs.current[focusedIndex]?.focus();
    }
  }, [open, focusedIndex]);

  const openMenu = (startIndex = currentIndex) => {
    setFocusedIndex(startIndex);
    setOpen(true);
  };

  const selectLocale = (next: Locale) => {
    setLocale(next);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openMenu(currentIndex);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openMenu(LOCALE_LABELS.length - 1);
    }
  };

  const onOptionKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setFocusedIndex((index + 1) % LOCALE_LABELS.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setFocusedIndex((index - 1 + LOCALE_LABELS.length) % LOCALE_LABELS.length);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setFocusedIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setFocusedIndex(LOCALE_LABELS.length - 1);
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className='relative inline-block'>
      <button
        ref={triggerRef}
        type='button'
        aria-label={translate('language.label').to(locale)}
        aria-haspopup='listbox'
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => (open ? setOpen(false) : openMenu(currentIndex))}
        onKeyDown={onTriggerKeyDown}
        className={cn(
          'border-mono-line bg-mono-panel text-mono-fg hover:border-mono-strawberry-light focus-visible:outline-mono-strawberry-light inline-flex cursor-pointer items-center gap-2 rounded-sm border-2 px-2.5 py-1 font-mono text-xs font-semibold shadow-[2px_2px_0_#191a15] transition-all focus-visible:outline-2 focus-visible:outline-offset-2',
          open && 'border-mono-strawberry-light shadow-[3px_3px_0_#e6395645]',
        )}
      >
        <Globe className='text-mono-strawberry-light h-3.5 w-3.5 shrink-0' />
        <span className='text-mono-strawberry-soft font-bold'>{current.short}</span>
        <span className='text-mono-dim hidden sm:inline'>{current.label}</span>
        <ChevronDown
          aria-hidden='true'
          className={cn(
            'text-mono-comment h-3.5 w-3.5 shrink-0 transition-transform duration-150',
            open && 'text-mono-strawberry-light rotate-180',
          )}
        />
      </button>

      {open ? (
        <div
          id={listboxId}
          role='listbox'
          aria-label={translate('language.label').to(locale)}
          className='border-mono-strawberry-light/65 bg-mono-panel absolute right-0 z-50 mt-2 min-w-40 overflow-hidden rounded-sm border-2 shadow-[5px_5px_0_#191a15]'
        >
          <div
            aria-hidden='true'
            className='ichimatsu-trim h-0.5 w-full opacity-90'
          />
          <div className='p-1'>
            {LOCALE_LABELS.map((item, index) => {
              const selected = item.value === locale;
              return (
                <button
                  key={item.value}
                  ref={el => {
                    optionRefs.current[index] = el;
                  }}
                  type='button'
                  role='option'
                  aria-selected={selected}
                  onClick={() => selectLocale(item.value)}
                  onKeyDown={event => onOptionKeyDown(event, index)}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between gap-3 rounded-xs px-2.5 py-2 text-left font-mono text-xs transition-colors outline-none',
                    selected
                      ? 'bg-mono-strawberry/20 text-mono-fg font-bold'
                      : 'text-mono-dim hover:bg-mono-raise hover:text-mono-fg focus-visible:bg-mono-raise focus-visible:text-mono-fg',
                  )}
                >
                  <span className='inline-flex items-center gap-2'>
                    <span
                      className={cn(
                        'inline-flex w-6 justify-center rounded-xs border px-1 py-0.5 text-[10px] leading-none font-bold',
                        selected
                          ? 'border-mono-strawberry-light bg-mono-strawberry/25 text-mono-strawberry-light'
                          : 'border-mono-line bg-mono-bg text-mono-comment',
                      )}
                    >
                      {item.short}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {selected ? (
                    <Check className='text-mono-strawberry-light h-3.5 w-3.5 shrink-0' />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
