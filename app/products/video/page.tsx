'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Volume2, VolumeX } from 'lucide-react';

import OrbitCarousel from '@/app/products/mobile-app/orbitCarousel';
import { getPath } from '@/utils/helper';

/** One run of the sequence, rendered to a file with its music (1920 x 1080, 30 fps). */
const VIDEO_SRC = getPath('/products/video/fintechconnect-video.mp4');
/** The sequence's background music: an original track made for it, so no licence applies. */
const MUSIC_SRC = getPath('/products/video/fintechconnect-music.m4a');
/** Seconds of silence at the start of the music file, before the track's first beat. */
const MUSIC_LEAD = 0.347;
/** Length of one run of the sequence (and of the music), in seconds. */
const SEQUENCE_SECONDS = 49.5;
/** The controls fade out after this long without the pointer moving. */
const IDLE_MS = 2500;

export default function VideoPage() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const loopStartRef = useRef(0);
  const soundOnRef = useRef(false);
  const [soundOn, setSoundOn] = useState(false);
  const [idle, setIdle] = useState(false);

  // Puts the music at the sequence's current point, or stops it.
  const syncMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const elapsed = (performance.now() - loopStartRef.current) / 1000;
    if (!soundOnRef.current || elapsed >= SEQUENCE_SECONDS) {
      audio.pause();
      return;
    }
    audio.currentTime = MUSIC_LEAD + elapsed;
    audio.play().catch(() => {
      soundOnRef.current = false;
      setSoundOn(false);
    });
  }, []);

  // The sequence restarts the music each time it starts a run.
  const handleLoopStart = useCallback(() => {
    loopStartRef.current = performance.now();
    syncMusic();
  }, [syncMusic]);

  // Browsers only play sound after the visitor interacts, so the music starts off.
  const toggleSound = () => {
    soundOnRef.current = !soundOnRef.current;
    setSoundOn(soundOnRef.current);
    syncMusic();
  };

  // Hide the controls while the pointer is still, so they don't sit over the video.
  useEffect(() => {
    let timer = window.setTimeout(() => setIdle(true), IDLE_MS);
    const wake = () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(true), IDLE_MS);
    };
    window.addEventListener('pointermove', wake);
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
    };
  }, []);

  const buttonClass =
    'flex items-center gap-2 rounded-full bg-[#1a1f36]/80 px-4 py-2.5 text-sm font-medium text-white shadow-lg backdrop-blur transition-colors hover:bg-[#1a1f36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A63F8]';

  return (
    <div className="bg-white">
      <OrbitCarousel onLoopStart={handleLoopStart} />

      <audio ref={audioRef} src={MUSIC_SRC} preload="metadata" />

      <div
        className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 transition-opacity duration-300 has-[:focus-visible]:opacity-100 ${
          idle ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <button type="button" onClick={toggleSound} aria-pressed={soundOn} className={buttonClass}>
          {soundOn ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
          {soundOn ? 'Sound on' : 'Sound off'}
        </button>
        <a href={VIDEO_SRC} download="fintechconnect-video.mp4" className={buttonClass}>
          <Download className="size-4" aria-hidden />
          Download video
        </a>
      </div>
    </div>
  );
}
