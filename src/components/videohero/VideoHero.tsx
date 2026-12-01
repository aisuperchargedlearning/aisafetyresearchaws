import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

import logo from '@/assets/logo/aisafetyresearch-logo.svg';
import { HERO_VIDEO_POSTER, HERO_VIDEO_SRC } from '@/config/media';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

// Overlay lines, timed to the background video (seconds into the clip, which loops at ~41.7s):
// 0-4 the user types a prompt, 4-9 cables underground (the network), 9-15 datacenter building and
// rack, 16-22 the GB200 board slides out, 23-32 racks and the long hall, 33-41 aerial view of the campus.
// If the video is re-cut, only these times need to change.
type Cue = { id: string; start: number; end: number; text: string; eyebrow?: boolean; accent?: boolean };

const CUES: Cue[] = [
  { id: 'critical', start: 0.8, end: 4.2, text: 'AI safety is critical for our future.' },
  { id: 'network', start: 4.6, end: 12.5, text: 'Through the network,', eyebrow: true },
  { id: 'board', start: 14.5, end: 23, text: 'Into the NVIDIA board,', eyebrow: true },
  { id: 'datacenter', start: 24, end: 33, text: 'and through the data center.', eyebrow: true },
  { id: 'join', start: 34, end: 41.5, text: 'Join us and learn how a frontier AI system works.', accent: true },
];

const EYEBROW = 'We follow a prompt';
const FULL_COPY =
  'AI safety is critical for our future. We follow a prompt through the network, into the NVIDIA board, and through the data center. Join us and learn how a frontier AI system works.';

function cueAt(time: number): Cue | null {
  return CUES.find((c) => time >= c.start && time < c.end) ?? null;
}

// Full-screen looping background video with overlaid copy. The video is muted (required for
// autoplay), paused while off screen, and not played at all when the viewer prefers reduced motion.
// If the video cannot play (autoplay blocked, slow network, reduced motion) the copy is shown at once.
export default function VideoHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  const [cue, setCue] = useState<Cue | null>(null);
  const [started, setStarted] = useState(false);
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video || reduceMotion) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.15 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [reduceMotion]);

  // Follow the video's clock so the text stays in step through every loop.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduceMotion) return;
    let frame = 0;
    const tick = () => {
      if (!video.paused) {
        const next = cueAt(video.currentTime);
        setCue((prev) => (prev?.id === next?.id ? prev : next));
      }
      frame = requestAnimationFrame(tick);
    };
    const onPlaying = () => setStarted(true);
    video.addEventListener('playing', onPlaying);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      video.removeEventListener('playing', onPlaying);
    };
  }, [reduceMotion]);

  // Autoplay can be blocked (e.g. iOS Low Power Mode): after a few seconds show the copy statically.
  useEffect(() => {
    if (reduceMotion || started) return;
    const timer = window.setTimeout(() => setGaveUp(true), 4000);
    return () => window.clearTimeout(timer);
  }, [reduceMotion, started]);

  const showStatic = reduceMotion || (!started && gaveUp) || !HERO_VIDEO_SRC;

  const scrollToNext = () => {
    sectionRef.current?.nextElementSibling?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="video-hero-title"
      className="relative flex min-h-[100svh] w-full items-end overflow-hidden bg-[#060806] text-white"
    >
      {HERO_VIDEO_SRC && (
        <video
          ref={videoRef}
          src={HERO_VIDEO_SRC}
          poster={HERO_VIDEO_POSTER || undefined}
          autoPlay={!reduceMotion}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* Shades: top for the logo, bottom for the overlay text. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[65%] bg-gradient-to-t from-black/80 via-black/40 to-transparent"
      />
      <img
        src={logo}
        alt="AI Safety Research.com"
        className="absolute left-6 top-6 w-[clamp(150px,19vw,280px)] opacity-90 sm:left-10 sm:top-8 lg:left-[clamp(2rem,3vw,4.5rem)]"
      />

      <h2 id="video-hero-title" className="sr-only">
        The path of a prompt from the user to the datacenter
      </h2>
      <p className="sr-only">{FULL_COPY}</p>

      <div
        aria-hidden="true"
        className="relative w-full px-6 pb-28 [text-shadow:0_2px_14px_rgba(0,0,0,0.75)] sm:px-10 lg:pb-32 lg:pl-[clamp(2rem,3vw,4.5rem)]"
      >
        {showStatic ? (
          <div className="max-w-[760px]">
            <p className="text-[clamp(2rem,5.5vw,3.75rem)] font-bold leading-[1.08] tracking-[-0.02em]">
              AI safety is critical for our future.
            </p>
            <p className="mt-6 text-[clamp(1.0625rem,1.6vw,1.375rem)] leading-[1.45] text-neutral-200">
              We follow a prompt through the network, into the NVIDIA board, and through the data
              center. Join us and learn how a frontier AI system works.
            </p>
          </div>
        ) : (
          <div className="min-h-[9.5rem] max-w-[820px] sm:min-h-[11rem]">
            <div className="h-5 sm:h-6">
              <AnimatePresence>
                {cue?.eyebrow && (
                  <motion.p
                    key="eyebrow"
                    className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-neutral-300 sm:text-sm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <span className="h-4 w-[3px] rounded-full bg-lime-400" />
                    {EYEBROW}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              {cue && (
                <motion.p
                  key={cue.id}
                  className={`mt-4 text-[clamp(2rem,5.5vw,4rem)] font-bold leading-[1.08] tracking-[-0.02em] ${
                    cue.accent ? 'text-lime-400' : 'text-white'
                  }`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                >
                  {cue.text}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={scrollToNext}
        aria-label="Scroll to the next section"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full p-2 text-white/70 transition hover:text-lime-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300"
      >
        <ChevronDown className="h-7 w-7 motion-safe:animate-bounce" aria-hidden="true" />
      </button>
    </section>
  );
}
