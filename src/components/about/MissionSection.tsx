import logo from '@/assets/logo/aisafetyresearch-logo.svg';

// Short closing section. A fuller About Us section is planned to replace or follow this.
export default function MissionSection() {
  return (
    <section
      id="mission"
      aria-labelledby="mission-title"
      className="relative w-full border-t border-white/[0.08] bg-[#0a0d0a] px-6 py-24 text-white sm:px-10 sm:py-32"
    >
      <div className="mx-auto max-w-[700px]">
        <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-neutral-400 sm:text-sm">
          <span aria-hidden="true" className="h-4 w-[3px] rounded-full bg-lime-400" />
          About
        </p>

        <h2
          id="mission-title"
          className="mt-6 text-[clamp(1.875rem,4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.015em]"
        >
          Our Mission
        </h2>

        <div className="mt-8 space-y-6 text-[clamp(1.0625rem,1.5vw,1.25rem)] leading-[1.6] text-neutral-200">
          <p>
            AISafetyResearch is an independent, nonprofit initiative dedicated to advancing AI safety,
            public understanding, and responsible governance of artificial intelligence.
          </p>
          <p>
            Founded and funded exclusively by Eric Thompson, a career IT security architect with
            extensive experience developing secure communications systems for the U.S. and NATO, our
            research remains free from corporate funding, political affiliations, and special-interest
            influence.
          </p>
          <p className="font-medium text-white">
            Our purpose is to provide objective research and education that serve the interests of
            humanity.
          </p>
        </div>

        <img
          src={logo}
          alt="AI Safety Research.com"
          className="mt-14 w-[clamp(150px,22vw,240px)] opacity-90"
        />
      </div>
    </section>
  );
}
