import { MotionConfig } from 'framer-motion';
import VideoHero from '@/components/videohero/VideoHero';
import Hero from '@/components/hero/Hero';
import IntroSection from '@/components/intro/IntroSection';
import MissionSection from '@/components/about/MissionSection';
import { InsideTheMachine } from '@/components/inside/InsideTheMachine';

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-[#0a0d0a]">
        <VideoHero />
        <Hero />
        <IntroSection />
        <InsideTheMachine />
        <MissionSection />
      </main>
    </MotionConfig>
  );
}

export default App;
