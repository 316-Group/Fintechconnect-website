'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Clock3, Palette } from 'lucide-react';

/** Animated loading steps shown in sequence under the progress bar */
const STEPS = [
  'Preparing your workspace…',
  'Loading design tokens…',
  'Wiring theme canvas…',
  'Initialising component library…',
  'Almost ready…',
];

/** Duration in ms the full loading animation takes before onDone fires */
const TOTAL_MS = 6000;

export type LoadingFailure = {
  title: string;
  message: string;
  actions: { label: string; onClick: () => void; primary?: boolean }[];
};

/**
 * Shown while the Studio opens. On its own it plays a timed animation and then calls onDone.
 * Given `progress`, it shows that instead (0–100, with `status` under the bar), for work whose
 * length isn't known, like generating a project with AI; `failure` replaces the bar with an
 * error and its buttons. Given `screens`, it shows each app screen as a card being designed
 * (in the dashboard's outline), for builds that go screen by screen.
 */
export default function StudioLoadingScreen({
  onDone,
  progress: progressFromProps,
  status,
  heading = 'Preparing your design workspace',
  message = 'We’re getting White-label Studio ready. Your design tools, theme tokens, and dynamic canvas will be loaded in a moment.',
  failure,
  screens,
}: {
  onDone?: () => void;
  progress?: number;
  status?: string;
  heading?: string;
  message?: string;
  failure?: LoadingFailure | null;
  /** The screens being built, in order (empty while they are still unknown). */
  screens?: LoadingScreenCard[];
}) {
  const [timedProgress, setProgress] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const controlled = progressFromProps !== undefined;
  const progress = controlled ? Math.min(Math.max(progressFromProps, 0), 100) : timedProgress;
  const statusText = controlled ? status ?? '' : STEPS[stepIdx];

  useEffect(() => {
    if (controlled || !onDone) return;
    const stepInterval = TOTAL_MS / STEPS.length;

    // Drive progress bar with rAF for a smooth fill
    const tick = (now: number) => {
      if (!startRef.current) startRef.current = now;
      const elapsed = now - startRef.current;
      const pct = Math.min((elapsed / TOTAL_MS) * 100, 100);
      setProgress(pct);

      const nextStep = Math.min(Math.floor(elapsed / stepInterval), STEPS.length - 1);
      setStepIdx(nextStep);

      if (pct < 100) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        // Small pause at 100% so the user sees it complete, then call onDone
        setTimeout(onDone, 200);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [onDone, controlled]);

  if (screens) {
    return (
      <ScreensLoadingLayout
        screens={screens}
        progress={progress}
        status={statusText}
        heading={heading}
        message={message}
        failure={failure ?? null}
      />
    );
  }

  return (
    /**
     * Full-screen overlay that sits on top of the blurred dashboard behind it.
     * The background exactly matches the reference screenshot: a very light
     * indigo-tinted white with a large soft circle decoration in the bottom-right.
     */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      style={{ background: 'var(--studio-loading-bg, rgba(240, 242, 255, 0.97))' }}
      aria-live="polite"
      aria-label={heading}
      role="status"
    >
      {/* ── decorative blurred circle (bottom-right, matches reference) ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 h-[520px] w-[520px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(165,180,252,0.28) 0%, rgba(199,210,254,0.12) 60%, transparent 80%)',
        }}
      />

      {/* ── content card ── */}
      <div className="relative z-10 flex flex-col items-center text-center px-6" style={{ maxWidth: 480 }}>

        <LoadingLogo />

        {/* Heading */}
        <h1 className="text-[22px] font-bold text-slate-900 mb-2 leading-snug">
          {failure ? failure.title : heading}
        </h1>

        {/* Sub-copy */}
        <p className="text-sm text-slate-500 leading-relaxed mb-8" style={{ maxWidth: 360 }}>
          {failure ? failure.message : message}
        </p>

        {failure ? (
          <FailureActions failure={failure} />
        ) : (
        <>
        {/* Progress bar */}
        <div
          className="w-full rounded-full overflow-hidden mb-3"
          style={{ height: 5, background: 'var(--studio-loading-track, #E0E7FF)', maxWidth: 380 }}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div
            className="h-full rounded-full transition-none"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #3B5BDB 0%, #4C6EF5 100%)',
            }}
          />
        </div>

        {/* Animated status text */}
        <p
          key={statusText}
          className="min-h-5 text-sm font-medium text-indigo-600 animate-in fade-in duration-300"
        >
          {statusText}
        </p>
        </>
        )}
      </div>

      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
      `}</style>
    </div>
  );
}

/** The FintechConnect logo with its rays lighting up in turn. */
function LoadingLogo({
  className = "relative flex items-center justify-center mb-8",
  svgClassName = "w-auto h-20 sm:h-24",
}: { className?: string; svgClassName?: string }) {
  return (
    <>
        {/* Sequential Fade Keyframe Animation */}
      <style>{`
  @keyframes raySequence {
    0% {
      opacity: 0;
    }
    30%, 60% {
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }

  .ray-animated {
    opacity: 0; /* Ensures elements stay hidden before animation starts */
    animation: raySequence 1.6s infinite ease-in-out;
  }

  .ray-animated:nth-child(1) { animation-delay: 0.0s; }
  .ray-animated:nth-child(2) { animation-delay: 0.2s; }
  .ray-animated:nth-child(3) { animation-delay: 0.4s; }
  .ray-animated:nth-child(4) { animation-delay: 0.5s; }
  .ray-animated:nth-child(5) { animation-delay: 0.8s; }
  .ray-animated:nth-child(6) { animation-delay: 1.0s; }
  .ray-animated:nth-child(7) { animation-delay: 1.2s; }
  .ray-animated:nth-child(8) { animation-delay: 1.4s; }
`}</style>

        {/* Logo & Animated Burst Group */}
        <div className={className}>
          <div className="relative flex items-center justify-center">
            <svg
              width="220"
              height="80"
              viewBox="200 0 150 201"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={svgClassName}
            >
              {/* Logo Text Paths */}
              <path
                d="M49.302 120.528C45.9887 120.528 42.8654 119.937 39.9321 118.755C36.9987 117.552 34.4874 115.928 32.3982 113.88C30.3089 111.833 28.6629 109.385 27.46 106.537C26.2571 103.666 25.6556 100.606 25.6556 97.3565C25.6556 94.1066 26.2571 91.0572 27.46 88.2082C28.6629 85.3382 30.3089 82.8796 32.3982 80.8326C34.4874 78.7856 36.9987 77.1712 39.9321 75.9894C42.8654 74.8076 45.9887 74.2167 49.302 74.2167C53.4593 74.2167 57.2579 75.1136 60.6978 76.9074C64.1587 78.68 66.9549 81.1386 69.0864 84.283L60.3812 89.6644C59.1572 87.8706 57.5745 86.4566 55.633 85.4226C53.6915 84.3885 51.5811 83.8715 49.302 83.8715C45.5034 83.8715 42.3273 85.1588 39.7738 87.7334C37.2203 90.2869 35.9435 93.4946 35.9435 97.3565C35.9435 101.218 37.2203 104.437 39.7738 107.011C42.3273 109.565 45.5034 110.842 49.302 110.842C51.6022 110.842 53.7126 110.335 55.633 109.322C57.5745 108.288 59.1572 106.874 60.3812 105.08L69.0864 110.462C66.9549 113.606 64.1587 116.075 60.6978 117.869C57.2579 119.642 53.4593 120.528 49.302 120.528ZM89.3773 120.528C84.2914 120.528 80.039 118.871 76.6203 115.558C73.2226 112.245 71.5238 108.13 71.5238 103.213C71.5238 98.2956 73.2226 94.1805 76.6203 90.8672C80.039 87.554 84.2914 85.8974 89.3773 85.8974C92.7327 85.8974 95.7716 86.6571 98.4939 88.1766C101.216 89.6749 103.348 91.7536 104.888 94.4126C106.429 97.0505 107.199 99.9839 107.199 103.213C107.199 106.442 106.429 109.385 104.888 112.044C103.348 114.682 101.216 116.761 98.4939 118.281C95.7716 119.779 92.7327 120.528 89.3773 120.528ZM83.5844 109.037C85.1249 110.599 87.0559 111.38 89.3773 111.38C91.6987 111.38 93.6296 110.599 95.1702 109.037C96.7107 107.476 97.481 105.534 97.481 103.213C97.481 100.891 96.7107 98.9498 95.1702 97.3882C93.6296 95.8265 91.6987 95.0457 89.3773 95.0457C87.0559 95.0457 85.1249 95.8265 83.5844 97.3882C82.0439 98.9498 81.2736 100.891 81.2736 103.213C81.2736 105.534 82.0439 107.476 83.5844 109.037ZM132.302 85.8974C136.1 85.8974 139.16 87.0475 141.482 89.3478C143.803 91.627 144.964 94.6659 144.964 98.4645V119.737H135.499V101.662C135.499 99.6568 134.908 98.0529 133.726 96.8501C132.565 95.6472 131.014 95.0457 129.073 95.0457C127.047 95.0457 125.401 95.6683 124.135 96.9134C122.889 98.1374 122.267 99.7623 122.267 101.788V119.737H112.802V86.6888H122.267V89.9809C124.926 87.2586 128.271 85.8974 132.302 85.8974ZM171.364 85.8974C175.162 85.8974 178.222 87.0475 180.544 89.3478C182.865 91.627 184.026 94.6659 184.026 98.4645V119.737H174.561V101.662C174.561 99.6568 173.97 98.0529 172.788 96.8501C171.628 95.6472 170.077 95.0457 168.135 95.0457C166.109 95.0457 164.463 95.6683 163.197 96.9134C161.952 98.1374 161.329 99.7623 161.329 101.788V119.737H151.864V86.6888H161.329V89.9809C163.988 87.2586 167.333 85.8974 171.364 85.8974ZM223.975 103.339C223.975 104.479 223.911 105.471 223.785 106.315H199.157C199.748 108.172 200.793 109.628 202.291 110.683C203.789 111.738 205.572 112.266 207.641 112.266C209.413 112.266 211.028 111.918 212.484 111.221C213.94 110.525 215.09 109.649 215.934 108.594L222.297 114.102C220.503 116.128 218.319 117.711 215.744 118.85C213.17 119.969 210.384 120.528 207.387 120.528C202.133 120.528 197.743 118.861 194.219 115.527C190.716 112.171 188.964 108.003 188.964 103.023C188.964 99.8362 189.724 96.9345 191.243 94.3176C192.784 91.7008 194.905 89.6433 197.606 88.1449C200.307 86.6466 203.304 85.8974 206.596 85.8974C211.555 85.8974 215.692 87.554 219.005 90.8672C222.318 94.1805 223.975 98.3378 223.975 103.339ZM206.469 94.0644C204.697 94.0644 203.146 94.6025 201.816 95.6788C200.487 96.734 199.579 98.1796 199.094 100.016H213.94C213.412 98.1585 212.484 96.7023 211.154 95.6472C209.825 94.592 208.263 94.0644 206.469 94.0644ZM245.31 120.528C240.224 120.528 235.972 118.871 232.553 115.558C229.155 112.245 227.457 108.13 227.457 103.213C227.457 98.2956 229.155 94.1805 232.553 90.8672C235.972 87.554 240.224 85.8974 245.31 85.8974C248.602 85.8974 251.588 86.636 254.268 88.1133C256.949 89.5694 259.059 91.5742 260.6 94.1277L252.369 99.1292C251.673 97.8841 250.702 96.8923 249.457 96.1536C248.212 95.415 246.83 95.0457 245.31 95.0457C242.989 95.0457 241.058 95.8265 239.517 97.3882C237.977 98.9498 237.206 100.891 237.206 103.213C237.206 105.534 237.977 107.476 239.517 109.037C241.058 110.599 242.989 111.38 245.31 111.38C246.83 111.38 248.212 111.01 249.457 110.272C250.702 109.533 251.673 108.541 252.369 107.296L260.6 112.266C259.059 114.841 256.949 116.867 254.268 118.344C251.588 119.8 248.602 120.528 245.31 120.528ZM285.987 95.299H277.503V107.423C277.503 110.061 278.886 111.38 281.65 111.38C283.022 111.38 284.467 110.989 285.987 110.208V119.104C284.109 120.053 281.998 120.528 279.656 120.528C275.773 120.528 272.861 119.494 270.919 117.426C268.999 115.337 268.038 112.519 268.038 108.974V95.299H263.037V86.6888H268.038V78.4901H277.503V86.6888H285.987V95.299Z"
                fill="black"
              />
              <path
                d="M3.88977 62.0001V16.6194H30.4375V21.1574H8.42784V35.4199H27.3257V39.958H8.42784V62.0001H3.88977ZM33.1391 29.5853H37.6771V62.0001H33.1391V29.5853ZM35.4405 23.9127C34.7058 23.9127 34.0791 23.675 33.5604 23.1996C33.0634 22.7025 32.8149 22.0867 32.8149 21.3519C32.8149 20.6172 33.0634 20.0121 33.5604 19.5367C34.0791 19.0397 34.7058 18.7912 35.4405 18.7912C36.1536 18.7912 36.7587 19.0397 37.2557 19.5367C37.7744 20.0121 38.0337 20.6172 38.0337 21.3519C38.0337 22.0867 37.7852 22.7025 37.2881 23.1996C36.7911 23.675 36.1752 23.9127 35.4405 23.9127ZM73.6236 41.9353V62.0001H69.0855V42.8429C69.0855 41.0709 68.6533 39.461 67.7889 38.0131C66.9245 36.5653 65.7684 35.4091 64.3206 34.5447C62.8727 33.6803 61.2628 33.2481 59.4908 33.2481C57.7404 33.2481 56.1304 33.6803 54.6609 34.5447C53.2131 35.4091 52.057 36.5653 51.1926 38.0131C50.3282 39.461 49.896 41.0709 49.896 42.8429V62.0001H45.3579V29.5853H49.896V34.0585C51.0413 32.4162 52.5324 31.1088 54.3692 30.1363C56.2061 29.1639 58.205 28.6777 60.366 28.6777C62.8079 28.6777 65.0337 29.2719 67.0434 30.4605C69.0531 31.649 70.6522 33.2481 71.8408 35.2579C73.0293 37.2676 73.6236 39.4934 73.6236 41.9353ZM96.6791 34.1233H88.932L88.8996 62.0001H84.3615L84.3939 34.1233H78.5268V29.5853H84.3939L84.3615 19.407H88.8996L88.932 29.5853H96.6791V34.1233ZM115.84 62.8428C112.858 62.8428 110.135 62.0757 107.671 60.5414C105.229 59.0071 103.274 56.9542 101.804 54.3826C100.356 51.7894 99.6324 48.9261 99.6324 45.7927C99.6324 43.4156 100.054 41.2006 100.897 39.1476C101.739 37.0731 102.895 35.2579 104.365 33.702C105.856 32.1244 107.585 30.8927 109.551 30.0067C111.518 29.1207 113.614 28.6777 115.84 28.6777C118.238 28.6777 120.443 29.1531 122.452 30.1039C124.484 31.0547 126.223 32.3838 127.671 34.0909C129.141 35.7981 130.243 37.797 130.978 40.0877C131.734 42.3783 132.047 44.8526 131.918 47.5107H104.43C104.689 49.5636 105.337 51.4004 106.375 53.0212C107.434 54.6419 108.773 55.9277 110.394 56.8785C112.036 57.8077 113.852 58.3048 115.84 58.3048C118.001 58.3048 119.946 57.7429 121.674 56.6192C123.425 55.4955 124.83 53.9504 125.888 51.9839L130.491 53.0536C129.195 55.9277 127.239 58.2832 124.624 60.12C122.009 61.9352 119.081 62.8428 115.84 62.8428ZM104.3 43.8478H127.347C127.196 41.8381 126.58 40.0012 125.499 38.3373C124.441 36.6517 123.068 35.3119 121.383 34.3178C119.697 33.3022 117.85 32.7943 115.84 32.7943C113.83 32.7943 111.993 33.2914 110.329 34.2854C108.665 35.2579 107.304 36.5869 106.245 38.2724C105.186 39.9364 104.538 41.7948 104.3 43.8478ZM160.302 53.8639L164.354 56.0682C162.884 58.1211 161.015 59.7634 158.746 60.9952C156.498 62.227 154.056 62.8428 151.42 62.8428C148.438 62.8428 145.715 62.0757 143.252 60.5414C140.81 59.0071 138.854 56.9542 137.384 54.3826C135.937 51.7894 135.213 48.9261 135.213 45.7927C135.213 43.4156 135.634 41.2006 136.477 39.1476C137.32 37.0731 138.476 35.2579 139.945 33.702C141.436 32.1244 143.165 30.8927 145.132 30.0067C147.098 29.1207 149.194 28.6777 151.42 28.6777C154.056 28.6777 156.498 29.2935 158.746 30.5253C161.015 31.7571 162.884 33.4102 164.354 35.4848L160.302 37.6566C159.178 36.2303 157.827 35.139 156.25 34.3827C154.672 33.6047 153.062 33.2157 151.42 33.2157C149.237 33.2157 147.26 33.7992 145.488 34.9661C143.716 36.1115 142.312 37.6349 141.274 39.5366C140.259 41.4383 139.751 43.5236 139.751 45.7927C139.751 48.0617 140.269 50.1471 141.307 52.0487C142.366 53.9504 143.781 55.4739 145.553 56.6192C147.325 57.7429 149.281 58.3048 151.42 58.3048C153.192 58.3048 154.856 57.8942 156.412 57.073C157.968 56.2518 159.264 55.1822 160.302 53.8639ZM198.028 41.9353V62.0001H193.49V42.8429C193.49 41.0709 193.058 39.461 192.193 38.0131C191.329 36.5653 190.173 35.4091 188.725 34.5447C187.277 33.6803 185.667 33.2481 183.895 33.2481C182.145 33.2481 180.535 33.6803 179.065 34.5447C177.617 35.4091 176.461 36.5653 175.597 38.0131C174.733 39.461 174.3 41.0709 174.3 42.8429V62.0001H169.762V13.3779H174.3V34.0585C175.446 32.4162 176.937 31.1088 178.774 30.1363C180.61 29.1639 182.609 28.6777 184.77 28.6777C187.212 28.6777 189.438 29.2719 191.448 30.4605C193.458 31.649 195.057 33.2481 196.245 35.2579C197.434 37.2676 198.028 39.4934 198.028 41.9353Z"
                fill="black"
              />

              {/* Grouped Blue Rays (Stationary position, sequential animation) */}
              <g>
                <rect
                  className="ray-animated"
                  width="7.24888"
                  height="52.7191"
                  rx="3.62444"
                  transform="matrix(0.0129111 -0.999917 -0.999917 -0.0129111 353.906 103.367)"
                  fill="#0A63F8"
                />
                <rect
                  className="ray-animated"
                  width="7.24888"
                  height="52.7191"
                  rx="3.62444"
                  transform="matrix(-0.999793 -0.0203619 -0.0203619 0.999793 253.736 21.9693)"
                  fill="#0A63F8"
                />
                <rect
                  className="ray-animated"
                  width="7.24888"
                  height="52.7191"
                  rx="3.62444"
                  transform="matrix(-0.849868 -0.526995 -0.526995 0.849868 302.125 28.4821)"
                  fill="#0A63F8"
                />
                <rect
                  className="ray-animated"
                  width="7.24888"
                  height="52.7191"
                  rx="3.62444"
                  transform="matrix(-0.480664 -0.876905 -0.876905 0.480664 337.863 59.1159)"
                  fill="#0A63F8"
                />
                <rect
                  className="ray-animated"
                  width="7.24888"
                  height="52.7191"
                  rx="3.62444"
                  transform="matrix(0.503146 -0.864202 -0.864202 -0.503146 346.105 149.786)"
                  fill="#0A63F8"
                />
                <rect
                  className="ray-animated"
                  width="7.24888"
                  height="52.7191"
                  rx="3.62444"
                  transform="matrix(0.721529 -0.692385 -0.692385 -0.721529 324.629 178.293)"
                  fill="#0A63F8"
                />
                <rect
                  className="ray-animated"
                  width="7.24888"
                  height="52.7191"
                  rx="3.62444"
                  transform="matrix(0.900044 -0.435799 -0.435799 -0.900044 288.037 194.412)"
                  fill="#0A63F8"
                />
                <rect
                  className="ray-animated"
                  width="7.24888"
                  height="52.7191"
                  rx="3.62444"
                  transform="matrix(0.999533 -0.0305672 -0.0305672 -0.999533 248.223 200.014)"
                  fill="#0A63F8"
                />
              </g>
            </svg>
          </div>
        </div>
    </>
  );
}

function FailureActions({ failure }: { failure: LoadingFailure }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-center gap-2.5">
      {failure.actions.map((action) => (
        <button
          key={action.label}
          type="button"
          onClick={action.onClick}
          className={action.primary
            ? 'inline-flex h-10 items-center rounded-lg bg-[#0040DF] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0036bd] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0040DF]/40'
            : 'inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0040DF]/30'}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}

/* ───────────────────────── screen-by-screen build ───────────────────────── */

/** One app screen on the loading screen. */
export type LoadingScreenCard = {
  id: string;
  label: string;
  /** A short identifier under the card, e.g. "pulse.home.v2". */
  code: string;
  state: 'queued' | 'active' | 'done';
  /** How far the screen is designed, 0–100 (shown while active). */
  percent: number;
  /** The finished screen, revealed in the card as it is designed (decorative). */
  preview?: React.ReactNode;
};

const CARD_WIDTH = 216;
const CARD_PADDING = 12;
const CARD_GAP = 14;
const MAX_CARDS_SHOWN = 4;
/** The scale screen previews are drawn at to fill a card (a 320×640 screen → 192×384). */
export const LOADING_PREVIEW_SCALE = (CARD_WIDTH - 2 * CARD_PADDING) / 320;
const PANEL_WIDTH = 320 * LOADING_PREVIEW_SCALE;
const PANEL_HEIGHT = 640 * LOADING_PREVIEW_SCALE;
const PANEL_RADIUS = 28 * LOADING_PREVIEW_SCALE;

/** Cards shown before the screens are known. */
const PLACEHOLDER_CARDS: LoadingScreenCard[] = Array.from({ length: MAX_CARDS_SHOWN }, (_, index) => ({
  id: `placeholder-${index}`, label: '', code: '', state: 'queued', percent: 0,
}));

/** The dashboard's outline (sidebar and top bar) as placeholders, with the screens in the middle. */
function ScreensLoadingLayout({
  screens, progress, status, heading, message, failure,
}: {
  screens: LoadingScreenCard[];
  progress: number;
  status: string;
  heading: string;
  message: string;
  failure: LoadingFailure | null;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex overflow-hidden"
      style={{ background: 'var(--studio-loading-page, #F4F5FC)' }}
      aria-busy={!failure}
    >
      <SkeletonSidebar />
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Outside the scrolling area, so the circle doesn't make it scroll. */}
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-56 -right-40 h-[680px] w-[680px] rounded-full"
          style={{ background: 'var(--studio-loading-circle, rgba(225, 228, 250, 0.55))' }}
        />
        <SkeletonTopbar />
        <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          {/* Short windows (under 820px) get a smaller logo and tighter gaps, so nothing scrolls. */}
          <div className="relative flex min-h-full flex-col items-center justify-center px-4 py-6 text-center [@media(max-height:820px)]:py-3">
            <LoadingLogo className="relative mb-2 flex items-center justify-center" svgClassName="h-14 w-auto [@media(max-height:820px)]:h-10" />
            <h1 className="text-[22px] font-bold leading-snug text-slate-900">{failure ? failure.title : heading}</h1>
            <p className="mt-1 max-w-lg text-sm leading-relaxed text-slate-500">{failure ? failure.message : message}</p>
            {failure ? (
              <div className="mt-8"><FailureActions failure={failure} /></div>
            ) : (
              <>
                <ScreenCardStrip screens={screens.length ? screens : PLACEHOLDER_CARDS} />
                <div
                  className="mt-8 w-full max-w-[330px] overflow-hidden rounded-full [@media(max-height:820px)]:mt-5"
                  style={{ height: 5, background: 'var(--studio-loading-track, #E0E7FF)' }}
                  role="progressbar"
                  aria-label="Build progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress)}
                >
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #3B5BDB 0%, #4C6EF5 100%)' }}
                  />
                </div>
                <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm font-medium text-indigo-600">{status}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** As many cards as fit (up to four), sliding along so the screen being designed stays in view. */
function ScreenCardStrip({ screens }: { screens: LoadingScreenCard[] }) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(MAX_CARDS_SHOWN);
  useEffect(() => {
    const area = areaRef.current;
    if (!area || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      const fits = Math.floor((entry.contentRect.width + CARD_GAP) / (CARD_WIDTH + CARD_GAP));
      setRoom(Math.max(1, Math.min(MAX_CARDS_SHOWN, fits)));
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  const shown = Math.min(room, screens.length);
  const working = screens.findIndex((screen) => screen.state !== 'done');
  const current = working < 0 ? screens.length - 1 : working;
  // The current screen sits second from the left (first when only one or two fit).
  const first = Math.max(0, Math.min(screens.length - shown, current - (shown >= 3 ? 1 : 0)));
  const step = CARD_WIDTH + CARD_GAP;
  // Up next: the first queued screen after the one being designed (or the very first, before any starts).
  const active = screens.findIndex((screen) => screen.state === 'active');
  const upNext = screens.findIndex((screen, index) => screen.state === 'queued' && index > active);

  return (
    <div ref={areaRef} className="mt-7 w-full max-w-[920px] [@media(max-height:820px)]:mt-5">
      <div className="mx-auto" style={{ width: shown * CARD_WIDTH + (shown - 1) * CARD_GAP, clipPath: 'inset(-28px 0px -28px 0px)' }}>
        <ol
          className="m-0 flex list-none p-0"
          style={{ gap: CARD_GAP, transform: `translateX(${-first * step}px)`, transition: 'transform 700ms cubic-bezier(0.22, 0.7, 0.2, 1)' }}
        >
          {screens.map((screen, index) => (
            <ScreenCard key={screen.id} card={screen} index={index} upNext={index === upNext} hidden={index < first || index >= first + shown} />
          ))}
        </ol>
      </div>
    </div>
  );
}

function ScreenCard({ card, index, upNext, hidden }: { card: LoadingScreenCard; index: number; upNext: boolean; hidden: boolean }) {
  const active = card.state === 'active';
  const done = card.state === 'done';
  const percent = Math.round(Math.min(100, Math.max(0, card.percent)));
  const footer = done ? 'Ready' : active ? 'In progress' : upNext ? 'Waiting slot' : 'Standby';
  return (
    <li
      aria-hidden={hidden || !card.label || undefined}
      className={`shrink-0 rounded-xl bg-white text-left ring-1 transition-shadow duration-500 ${
        active ? 'shadow-[0_10px_28px_rgba(59,91,219,0.14)] ring-indigo-200' : 'shadow-[0_4px_16px_rgba(30,40,90,0.06)] ring-slate-200/70'
      }`}
      style={{ width: CARD_WIDTH, padding: CARD_PADDING }}
    >
      <div className="flex items-center justify-between gap-1.5">
        <p className="m-0 flex min-w-0 items-baseline gap-1" title={card.label || undefined}>
          <span className={`text-[10.5px] font-medium tabular-nums ${active ? 'text-blue-600' : 'text-slate-400'}`}>
            {String(index + 1).padStart(2, '0')}
          </span>
          {card.label
            ? <span className="truncate text-[12px] font-medium text-slate-800">{card.label}</span>
            : <span className="h-2 w-16 self-center rounded-full bg-slate-100" />}
        </p>
        <StatusPill state={card.state} percent={percent} />
      </div>

      <div
        className="relative mt-2.5 overflow-hidden bg-slate-50 ring-1 ring-slate-100"
        style={{ width: PANEL_WIDTH, height: PANEL_HEIGHT, borderRadius: PANEL_RADIUS }}
      >
        <PanelSkeleton variant={index % 2 === 0 ? 'overview' : 'form'} />
        {card.preview && !(card.state === 'queued') && (
          <div
            className="absolute inset-0"
            style={done ? undefined : { clipPath: `inset(0 0 ${100 - percent}% 0)` }}
          >
            {card.preview}
          </div>
        )}
        {active && (
          <div aria-hidden className="pointer-events-none absolute inset-x-0 h-10" style={{ top: `calc(${percent}% - 40px)` }}>
            <div className="h-full bg-gradient-to-b from-transparent to-blue-500/20" />
            <div className="h-px bg-blue-500/70" />
          </div>
        )}
        <span
          className={`absolute left-1/2 top-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-md bg-white px-2 py-1 text-[10px] font-medium text-slate-500 shadow-sm ring-1 ring-slate-100 transition-opacity duration-500 ${
            done ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {active ? <Palette className="h-3 w-3" aria-hidden /> : <Clock3 className="h-3 w-3" aria-hidden />}
          {active ? 'Tokenizing Design' : 'Pending Pipeline'}
        </span>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px] text-slate-400">
        <span className="truncate">{card.code}</span>
        <span className="shrink-0">{footer}</span>
      </div>
    </li>
  );
}

function StatusPill({ state, percent }: { state: LoadingScreenCard['state']; percent: number }) {
  const base = 'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[9.5px] font-medium';
  if (state === 'done') {
    return <span className={`${base} bg-blue-50 text-blue-600`}><span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden /> Done</span>;
  }
  if (state === 'active') {
    return (
      <span className={`${base} bg-blue-50 tabular-nums text-blue-600`}>
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" aria-hidden /> {percent}% Active
      </span>
    );
  }
  return <span className={`${base} bg-slate-100 text-slate-500`}><span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" aria-hidden /> Queued</span>;
}

/** Placeholder blocks inside a card until its screen is drawn. */
function PanelSkeleton({ variant }: { variant: 'overview' | 'form' }) {
  const bar = 'block rounded-full bg-slate-100';
  const block = 'rounded-lg bg-white shadow-[0_1px_2px_rgba(30,40,90,0.05)]';
  return (
    <div aria-hidden className="absolute inset-0 flex flex-col gap-2.5 p-3">
      {variant === 'overview' ? (
        <>
          <div className={`${block} p-3`}>
            <div className="flex items-center justify-between"><span className={`${bar} h-1.5 w-14`} /><span className={`${bar} h-1.5 w-5`} /></div>
            <span className="mt-4 block h-5 w-5 rounded-md bg-slate-100" />
            <span className={`${bar} mt-5 h-1.5 w-24`} />
            <span className={`${bar} mt-1.5 h-1.5 w-12`} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((item) => (
              <div key={item} className={`${block} grid h-9 place-items-center`}><span className="h-2.5 w-2.5 rounded-full bg-slate-100" /></div>
            ))}
          </div>
        </>
      ) : (
        <>
          {[0, 1].map((item) => (
            <React.Fragment key={item}>
              {item === 1 && <span className="mx-auto block h-3 w-3 rounded-full bg-slate-100" />}
              <div className={`${block} p-3`}>
                <div className="flex items-center justify-between"><span className={`${bar} h-1.5 w-10`} /><span className={`${bar} h-1.5 w-8`} /></div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="h-5 w-20 rounded-md bg-slate-100" /><span className="h-5 w-12 rounded-md bg-slate-100" />
                </div>
              </div>
            </React.Fragment>
          ))}
        </>
      )}
      <div className="flex-1" />
      <div className={`${block} flex items-center justify-between px-3 py-2.5`}>
        <span className={`${bar} h-1.5 w-16`} /><span className={`${bar} h-1.5 w-6`} />
      </div>
    </div>
  );
}

/** The dashboard sidebar as placeholders. */
function SkeletonSidebar() {
  const bar = 'block rounded-full bg-slate-100';
  const items = [true, false, false, false, false];
  return (
    <div aria-hidden className="hidden w-[260px] shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-100 px-5">
        <span className="h-9 w-9 rounded-lg bg-slate-100" />
        <span className="flex flex-col gap-1.5"><span className={`${bar} h-2.5 w-24`} /><span className={`${bar} h-2 w-14`} /></span>
      </div>
      <div className="flex-1 px-3 pt-4">
        <div className="flex h-9 items-center justify-between rounded-lg bg-slate-100/80 px-3">
          <span className="h-2 w-28 rounded-full bg-slate-200/70" /><span className="h-3 w-3 rounded bg-slate-200/70" />
        </div>
        <span className={`${bar} mx-2 mt-6 h-2 w-14`} />
        <div className="mt-3 space-y-1.5">
          {items.map((highlight, index) => (
            <div key={index} className={`flex h-9 items-center gap-3 rounded-lg px-3 ${highlight ? 'bg-indigo-50' : ''}`}>
              <span className={`h-3.5 w-3.5 rounded ${highlight ? 'bg-indigo-100' : 'bg-slate-100'}`} />
              <span className={`h-2 rounded-full ${highlight ? 'bg-indigo-100' : 'bg-slate-100'}`} style={{ width: [72, 96, 110, 70, 84][index] }} />
            </div>
          ))}
        </div>
        <span className={`${bar} mx-2 mt-6 h-2 w-16`} />
        <div className="mt-3 space-y-1.5">
          {[76, 98, 60].map((width, index) => (
            <div key={index} className="flex h-9 items-center gap-3 rounded-lg px-3">
              <span className="h-3.5 w-3.5 rounded bg-slate-100" /><span className="h-2 rounded-full bg-slate-100" style={{ width }} />
            </div>
          ))}
        </div>
      </div>
      <div className="m-3 flex h-9 items-center justify-between rounded-lg bg-slate-100/80 px-3">
        <span className="h-2 w-16 rounded-full bg-slate-200/70" /><span className="h-2 w-12 rounded-full bg-slate-200/70" />
      </div>
    </div>
  );
}

/** The dashboard top bar as placeholders. */
function SkeletonTopbar() {
  const bar = 'block rounded-full bg-slate-100';
  return (
    <div aria-hidden className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-100 bg-white px-4 md:px-8">
      <div className="flex items-center gap-2">
        <span className={`${bar} h-2.5 w-32`} />
        <span className={`${bar} hidden h-2.5 w-14 sm:block`} />
        <span className="ml-1 hidden h-6 items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-200" /><span className="h-1.5 w-20 rounded-full bg-indigo-100" />
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="hidden h-8 w-44 items-center justify-between rounded-lg bg-slate-100/80 px-3 md:flex">
          <span className="h-1.5 w-20 rounded-full bg-slate-200/70" /><span className="h-3 w-7 rounded bg-slate-200/70" />
        </span>
        <span className="hidden h-8 w-8 rounded-lg bg-slate-100 sm:block" />
        <span className="hidden flex-col items-end gap-1.5 sm:flex"><span className={`${bar} h-2 w-20`} /><span className={`${bar} h-1.5 w-28`} /></span>
        <span className="h-8 w-8 rounded-full bg-slate-100" />
      </div>
    </div>
  );
}
