'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';

import { getPath } from '@/utils/helper';

const VIMEO_SRC =
  'https://player.vimeo.com/video/1254279000?title=0&byline=0&portrait=0&autopause=0&player_id=0&app_id=58479';
/** A 1800px WebP made from "video background.png" (5 MB), so the section loads quickly. */
const POSTER_SRC = getPath('/products/video-background.webp');

/** Older Safari only has the prefixed Fullscreen API. */
type FullscreenTarget = HTMLDivElement & { webkitRequestFullscreen?: () => void };
type FullscreenDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => void;
};

/**
 * In full screen the video keeps its 16:9 shape inside a black frame: a bar across the top holds
 * the close button, the same space is left below, and whatever width is left over shows as black
 * bars at the sides.
 */
const FRAME_BAR = '4rem';
const EXPANDED_VIDEO_WIDTH = `min(100%, calc((100dvh - 2 * ${FRAME_BAR}) * 16 / 9))`;

/**
 * "Watch our video" with a short introduction beside it. The Vimeo player only loads once the
 * visitor presses play, so the page doesn't download it for everyone. Pressing play also opens the
 * player full screen; where a browser can't do that (iPhone Safari), it fills the window instead.
 */
export default function VideoSection() {
  const [playing, setPlaying] = useState(false);
  /** The player fills the window (the fallback for browsers without the Fullscreen API). */
  const [overlay, setOverlay] = useState(false);
  /** The player is in the browser's own full screen. */
  const [fullscreen, setFullscreen] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);
  const expanded = overlay || fullscreen;

  // Follow the browser's full screen, which also ends with Esc or the browser's own controls.
  useEffect(() => {
    const sync = () => {
      const doc = document as FullscreenDocument;
      setFullscreen((document.fullscreenElement ?? doc.webkitFullscreenElement ?? null) === playerRef.current);
    };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);

  /** Leaves full screen; the video carries on playing in the page. */
  const closeExpanded = () => {
    const doc = document as FullscreenDocument;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (doc.webkitFullscreenElement) doc.webkitExitFullscreen?.();
    setOverlay(false);
  };

  const play = () => {
    setPlaying(true);
    // Called during the click, as browsers only allow full screen in response to one.
    const player = playerRef.current as FullscreenTarget | null;
    const doc = document as FullscreenDocument;
    const canFullscreen = document.fullscreenEnabled || doc.webkitFullscreenEnabled;
    if (!player || !canFullscreen || !(player.requestFullscreen || player.webkitRequestFullscreen)) {
      setOverlay(true);
      return;
    }
    // The standard version returns a promise that rejects if the browser refuses; the prefixed one returns nothing.
    const opening = player.requestFullscreen ? player.requestFullscreen() : player.webkitRequestFullscreen?.();
    Promise.resolve(opening).catch(() => setOverlay(true));
  };

  // The window-filling player closes with Escape and stops the page scrolling behind it.
  useEffect(() => {
    if (!overlay) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOverlay(false);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [overlay]);

  return (
    <section className="bg-[#EBF1F8] px-4 py-16 sm:px-6 md:py-24 lg:px-20">
      <div className="mx-auto grid max-w-full gap-4 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] lg:gap-5">
        {/* The same elements in both layouts, so the video keeps playing when full screen opens or closes. */}
        <div
          ref={playerRef}
          className={
            expanded
              ? 'fixed inset-0 z-[100] flex flex-col bg-black'
              : 'relative aspect-video overflow-hidden rounded-2xl bg-slate-900 lg:min-h-[440px]'
          }
        >
          {expanded && (
            <div className="flex shrink-0 items-center justify-end px-3 sm:px-5" style={{ height: FRAME_BAR }}>
              <button
                type="button"
                onClick={closeExpanded}
                aria-label="Exit full screen"
                title="Exit full screen"
                className="flex size-10 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
              >
                <X className="size-6" aria-hidden />
              </button>
            </div>
          )}
          <div
            className={expanded ? 'flex min-h-0 flex-1 items-center justify-center px-3 sm:px-5' : 'absolute inset-0'}
            style={expanded ? { paddingBottom: FRAME_BAR } : undefined}
          >
          <div
            className={expanded ? 'relative aspect-video max-h-full' : 'absolute inset-0'}
            style={expanded ? { width: EXPANDED_VIDEO_WIDTH } : undefined}
          >
          {playing ? (
            <iframe
              src={`${VIMEO_SRC}&autoplay=1`}
              title="FintecConnect video"
              allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          ) : (
            <button
              type="button"
              onClick={play}
              aria-label="Play the FintecConnect video"
              className="group absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-5 text-white focus-visible:outline-none sm:gap-7"
            >
              <img
                src={POSTER_SRC}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none"
              />
              <span aria-hidden className="absolute inset-0 bg-slate-950/55" />
              <span className="relative text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                Watch our video
              </span>
              <span
                aria-hidden
                className="relative flex size-16 items-center justify-center rounded-full bg-[#5B8DF6] shadow-lg ring-white/70 transition-transform duration-300 group-hover:scale-110 group-focus-visible:ring-4 motion-reduce:transition-none sm:size-20 lg:size-24"
              >
                {/* Play triangle, nudged right so it looks centred */}
                <svg viewBox="0 0 24 24" className="ml-1 size-7 fill-slate-950 sm:size-8 lg:size-9">
                  <path d="M7 4.5v15a1 1 0 0 0 1.52.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z" />
                </svg>
              </span>
            </button>
          )}
          </div>
          </div>
        </div>

        <div className="flex flex-col justify-center rounded-2xl bg-[#0043E0] p-7 text-white sm:p-9">
          <h2 className="text-2xl leading-tight tracking-tight sm:text-[28px]">
            <span className="font-light">Building the infrastructure</span>
            <br />
            <span className="font-semibold">behind better financial products</span>
          </h2>
          <p className="mt-7 text-sm leading-6 text-white/90">
            FintecConnect brings together product, engineering, compliance and financial-services expertise to help
            institutions move from product idea to controlled operation.
          </p>
          <p className="mt-4 text-sm leading-6 text-white/90">
            We work alongside banks, fintechs, payment providers and other financial institutions to configure the right
            modules, connect the right partners and build the operational foundations required to launch and grow with
            confidence.
          </p>
          <Link
            href="/contact/"
            className="mt-9 self-start rounded-md bg-white px-6 py-2.5 text-sm font-semibold text-[#0043E0] transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Let’s chat
          </Link>
        </div>
      </div>
    </section>
  );
}
