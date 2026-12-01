import IntroSequence from '@/components/intro/IntroSequence';

export default function IntroSection() {
  return (
    <section
      id="introduction"
      aria-labelledby="introduction-text"
      className="relative w-full bg-[#0a0d0a] px-6 py-28 text-white sm:px-10 sm:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[700px]">
        <p
          id="introduction-text"
          className="text-[clamp(1.5rem,3.2vw,2.25rem)] font-light leading-[1.45] tracking-[-0.01em] text-white"
        >
          We are rapidly advancing AI. But building the machinery does not mean we fully understand the
          intelligence it produces, or what it will do next.
        </p>
      </div>

      <div className="mt-16 sm:mt-20">
        <IntroSequence />
      </div>
    </section>
  );
}
