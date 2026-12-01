import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { RotateCcw } from 'lucide-react';

import boardSvg from '@/assets/hardware/gb200-board.svg';
import itSvg from '@/assets/intro/traditional-it-systems.svg';
import itSvgSource from '@/assets/intro/traditional-it-systems.svg?raw';
import stackSvg from '@/assets/svg/Software-Security-AI-Stack-Vertical.svg';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

// Scene timing (ms after the section scrolls into view).
const SHOW_INTERSTITIAL_AT = 8500;
const SHOW_FRONTIER_AT = 13000;

const IT_ALT =
  "A traditional IT system: a user's query goes across the network to a server and a response comes back";

// Draws the query out to the server, then the response back to the laptop, by animating the
// element ids in traditional-it-systems.svg. Inline SVG (no scripts in the source file).
function ItScene() {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const el = (id: string) => root.querySelector<SVGElement>(`#${id}`);
    const animations: Animation[] = [];

    const fadeIn = (id: string, delay: number, duration = 500) => {
      const node = el(id);
      if (!node) return;
      node.style.opacity = '0';
      animations.push(
        node.animate([{ opacity: 0 }, { opacity: 1 }], { delay, duration, fill: 'forwards', easing: 'ease-out' }),
      );
    };

    const draw = (id: string, delay: number, duration: number) => {
      const node = el(id);
      if (!node) return;
      node.setAttribute('pathLength', '1');
      node.style.strokeDasharray = '1';
      node.style.strokeDashoffset = '1';
      node.style.opacity = '0';
      animations.push(
        node.animate(
          [
            { strokeDashoffset: 1, opacity: 0, offset: 0 },
            { strokeDashoffset: 0.99, opacity: 1, offset: 0.02 },
            { strokeDashoffset: 0, opacity: 1, offset: 1 },
          ],
          { delay, duration, fill: 'forwards', easing: 'ease-in-out' },
        ),
      );
    };

    // 1. The query goes out to the server.
    fadeIn('query_badge', 600);
    fadeIn('link_query_badge_to_flow', 600);
    draw('link_laptop_to_server_query', 1000, 1800);
    fadeIn('arrow_query_head', 2700, 300);
    // 2. The server answers.
    fadeIn('arrow_response_start', 3600, 300);
    draw('link_server_to_laptop_response', 3800, 2000);
    fadeIn('response_flow_chevrons', 4200, 600);
    fadeIn('response_badge', 4000);
    fadeIn('link_response_badge_to_flow', 4000);
    fadeIn('arrow_response_head', 5600, 300);

    return () => animations.forEach((a) => a.cancel());
  }, []);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={IT_ALT}
      className="w-full [&>svg]:h-auto [&>svg]:w-full"
      dangerouslySetInnerHTML={{ __html: itSvgSource }}
    />
  );
}

type Stage = 0 | 1 | 2 | 3; // 0 waiting, 1 traditional IT, 2 "And then there is this!", 3 frontier AI

const FRONTIER_ALT_BOARD = 'The GB200 hardware board: the physical computer that runs a frontier AI model';
const FRONTIER_ALT_STACK = 'The software and security stack that sits on top of the hardware';

function FrontierPair({ animate }: { animate: boolean }) {
  const enter = (x: number, delay: number) =>
    animate
      ? { initial: { opacity: 0, x }, animate: { opacity: 1, x: 0 }, transition: { duration: 1, delay, ease: 'easeOut' as const } }
      : {};

  return (
    <div className="flex w-full items-start justify-center gap-3 sm:gap-6">
      <motion.figure className="w-[46%] max-w-[480px]" {...enter(-70, 0.3)}>
        <img src={boardSvg} alt={FRONTIER_ALT_BOARD} className="h-auto w-full rounded-md" />
        <figcaption className="mt-3 text-center text-xs font-medium uppercase tracking-[0.2em] text-neutral-400">
          Hardware
        </figcaption>
      </motion.figure>
      <motion.figure className="w-[46%] max-w-[480px]" {...enter(70, 1.1)}>
        <img src={stackSvg} alt={FRONTIER_ALT_STACK} className="h-auto w-full rounded-md" />
        <figcaption className="mt-3 text-center text-xs font-medium uppercase tracking-[0.2em] text-neutral-400">
          Software
        </figcaption>
      </motion.figure>
    </div>
  );
}

// Closing call to action, shown under the hardware and software diagrams.
function ClosingMessage({ animate }: { animate: boolean }) {
  const reveal = (delay: number) =>
    animate
      ? {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: 'easeOut' as const },
        }
      : {};

  return (
    <div className="mx-auto mt-12 max-w-[820px] text-center sm:mt-16">
      <motion.p
        className="text-[clamp(1rem,1.8vw,1.375rem)] leading-[1.5] text-neutral-200"
        {...reveal(2.8)}
      >
        Citizens, Policy Makers and Leaders: invest a few minutes below to grasp this complexity.
      </motion.p>
      <motion.p
        className="mt-6 text-[clamp(1.75rem,5vw,3.5rem)] font-bold leading-[1.1] tracking-[-0.02em] text-lime-400"
        {...reveal(4.2)}
      >
        Understanding cannot be outsourced!
      </motion.p>
    </div>
  );
}

function FrontierHeading() {
  return (
    <p className="mb-6 text-center text-[clamp(1.25rem,2.6vw,1.875rem)] font-bold text-lime-400">
      The frontier AI system
    </p>
  );
}

export default function IntroSequence() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = usePrefersReducedMotion();
  const [stage, setStage] = useState<Stage>(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!inView || reduceMotion) return;
    setStage(1);
    const t2 = window.setTimeout(() => setStage(2), SHOW_INTERSTITIAL_AT);
    const t3 = window.setTimeout(() => setStage(3), SHOW_FRONTIER_AT);
    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [inView, reduceMotion, run]);

  const frame =
    'relative mx-auto w-full max-w-[1100px] overflow-hidden rounded-lg border border-white/[0.08] bg-[#060806] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]';

  // Reduced motion: no timeline, just both ideas shown one after the other.
  if (reduceMotion) {
    return (
      <div ref={ref} className={`${frame} px-4 py-8 sm:px-8`}>
        <img src={itSvg} alt={IT_ALT} className="h-auto w-full" />
        <p className="mt-4 text-center text-lg text-neutral-200">This is the IT we are all familiar with.</p>
        <p className="mb-6 mt-12 text-center text-2xl font-bold text-white">And then there is this!</p>
        <FrontierHeading />
        <FrontierPair animate={false} />
        <ClosingMessage animate={false} />
      </div>
    );
  }

  return (
    <div ref={ref} className={frame}>
      <div className="grid min-h-[520px] place-items-center px-4 py-8 sm:px-8 sm:py-10">
        <AnimatePresence mode="wait">
          {stage === 1 && (
            <motion.div
              key="it"
              className="relative col-start-1 row-start-1 w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              <ItScene />
              <motion.p
                className="mt-4 text-center text-[clamp(1.0625rem,2vw,1.5rem)] font-medium text-neutral-100"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.9 }}
              >
                This is the IT we are all familiar with.
              </motion.p>
            </motion.div>
          )}

          {stage === 2 && (
            <motion.div
              key="and-then"
              className="col-start-1 row-start-1 flex flex-col items-center px-4 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              <p className="text-[clamp(1.75rem,5vw,3.5rem)] font-bold leading-tight tracking-[-0.02em] text-white">
                And then there is this!
              </p>
              <motion.p
                className="mt-4 text-[clamp(1.25rem,3.4vw,2.25rem)] font-bold text-lime-400"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 1.4 }}
              >
                The frontier AI system.
              </motion.p>
            </motion.div>
          )}

          {stage === 3 && (
            <motion.div
              key="frontier"
              className="col-start-1 row-start-1 w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <FrontierHeading />
              <FrontierPair animate />
              <ClosingMessage animate />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {stage === 3 && (
        <button
          type="button"
          onClick={() => {
            setStage(0);
            setRun((n) => n + 1);
          }}
          className="absolute right-3 top-3 flex items-center gap-2 rounded-md bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-neutral-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Replay
        </button>
      )}
    </div>
  );
}
