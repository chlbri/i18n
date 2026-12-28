import { X } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { translate } from '#/i18n/playground.i18n';
import type { Locale } from '#/ui/locale';

const VIDEO_EMBED_URL =
  'https://www.youtube.com/embed/Cb8qFSXvZ-8?autoplay=1&mute=1&playsinline=1';
const FRAME_SHADOW_PADDING = 8;
const ENTER_DURATION = 280;
const EXIT_DURATION = 150;

interface ClipPaths {
  start: string;
  end: string;
}

const clampInset = (value: number) => Math.max(0, value);

const computeClipPaths = (anchor: DOMRect, frame: DOMRect): ClipPaths => {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const side = Math.max(anchor.width, anchor.height);
  const centerX = anchor.left + anchor.width / 2;
  const centerY = anchor.top + anchor.height / 2;

  const startLeft = clampInset(centerX - side / 2);
  const startTop = clampInset(centerY - side / 2);
  const startRight = clampInset(viewportWidth - (centerX + side / 2));
  const startBottom = clampInset(viewportHeight - (centerY + side / 2));

  const endLeft = clampInset(frame.left - FRAME_SHADOW_PADDING);
  const endTop = clampInset(frame.top - FRAME_SHADOW_PADDING);
  const endRight = clampInset(viewportWidth - frame.right - FRAME_SHADOW_PADDING);
  const endBottom = clampInset(viewportHeight - frame.bottom - FRAME_SHADOW_PADDING);

  return {
    start: `inset(${startTop}px ${startRight}px ${startBottom}px ${startLeft}px)`,
    end: `inset(${endTop}px ${endRight}px ${endBottom}px ${endLeft}px)`,
  };
};

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface HowItWorksVideoProps {
  locale: Locale;
}

export function HowItWorksVideo({ locale }: HowItWorksVideoProps) {
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const anchorRectRef = useRef<DOMRect | null>(null);
  const clipPathsRef = useRef<ClipPaths | null>(null);
  const closingRef = useRef(false);
  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    anchorRectRef.current = trigger.getBoundingClientRect();
    closingRef.current = false;
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    const reveal = revealRef.current;
    const frame = frameRef.current;
    const anchor = anchorRectRef.current;
    if (!dialog || !reveal || !frame || !anchor) return;

    if (!dialog.open) dialog.showModal();
    closeButtonRef.current?.focus();

    const paths = computeClipPaths(anchor, frame.getBoundingClientRect());
    clipPathsRef.current = paths;

    if (prefersReducedMotion()) {
      reveal.style.clipPath = paths.end;
      return;
    }

    reveal.style.clipPath = paths.start;
    const animation = reveal.animate(
      [{ clipPath: paths.start }, { clipPath: paths.end }],
      {
        duration: ENTER_DURATION,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'both',
      },
    );

    return () => {
      animation.cancel();
    };
  }, [open]);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    const dialog = dialogRef.current;
    const reveal = revealRef.current;
    if (!dialog || !reveal) return;
    closingRef.current = true;

    const finish = () => {
      if (dialog.open) dialog.close();
      setOpen(false);
      closingRef.current = false;
    };

    const paths = clipPathsRef.current;
    if (!paths || prefersReducedMotion()) {
      finish();
      return;
    }

    dialog.setAttribute('data-closing', '');
    reveal.style.clipPath = paths.end;
    const animation = reveal.animate(
      [{ clipPath: paths.end }, { clipPath: paths.start }],
      {
        duration: EXIT_DURATION,
        easing: 'cubic-bezier(0.4, 0, 1, 1)',
        fill: 'both',
      },
    );
    void animation.finished.then(finish, finish);
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type='button'
        onClick={handleOpen}
        aria-haspopup='dialog'
        aria-label='Youtube explanation'
        className='bg-mono-bg text-mono-dim hover:text-mono-fg inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm border-2 border-red-400/50 px-3 py-1 font-mono text-xs font-semibold transition-colors hover:border-red-400/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 pointer-coarse:min-h-10'
      >
        <svg
          aria-hidden='true'
          viewBox='0 0 24 24'
          fill='currentColor'
          className='size-5 text-red-400'
        >
          <path d='M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM8.71 17V7L17.49 12l-8.78 5z' />
        </svg>
        <span>{translate('toolbar.howItWorks').to(locale)}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: 'any' } as Record<string, string>)}
        onCancel={event => {
          event.preventDefault();
          requestClose();
        }}
        onClose={() => {
          dialogRef.current?.removeAttribute('data-closing');
          closingRef.current = false;
          setOpen(false);
        }}
        onClick={event => {
          if (frameRef.current?.contains(event.target as Node)) return;
          requestClose();
        }}
        className='video-dialog'
      >
        <div
          ref={revealRef}
          className='flex h-full w-full items-center justify-center'
        >
          <div
            ref={frameRef}
            className='border-mono-line bg-mono-bg relative h-[70dvh] w-[70vw] overflow-hidden rounded-md border-2 shadow-[8px_8px_0_#191a15]'
          >
            <h2 id={titleId} className='sr-only'>
              {translate('videoTitle').to(locale)}
            </h2>
            {open ? (
              <iframe
                src={VIDEO_EMBED_URL}
                title={translate('videoTitle').to(locale)}
                className='h-full w-full'
                allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
                allowFullScreen
                loading='lazy'
              />
            ) : null}
            <button
              ref={closeButtonRef}
              type='button'
              onClick={requestClose}
              aria-label={translate('videoCloseAria').to(locale)}
              title={translate('videoCloseAria').to(locale)}
              className='border-mono-line bg-mono-ink/80 text-mono-fg hover:border-mono-strawberry-light hover:text-mono-strawberry-light focus-visible:outline-mono-strawberry-light absolute top-2 right-2 inline-flex size-4 cursor-pointer items-center justify-center rounded-sm border backdrop-blur-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2'
            >
              <X aria-hidden='true' className='size-3' />
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
