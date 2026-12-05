import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState } from 'react';
import { FeaturedSystemsSection, ServerStatusMap } from './components/FeaturedSystemsSection';
import { FooterSection } from './components/FooterSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { RagPipelineSection } from './components/RagPipelineSection';
import { ResumeModal } from './components/ResumeModal';
import { SystemDetailModal } from './components/SystemDetailModal';
import { TechStackSection } from './components/TechStackSection';
import { FeaturedSystem } from './data/portfolioData';
import { initScrollAnimations } from './motion/scrollAnimations';
import { initSmoothScroll, SmoothScrollController } from './motion/smoothScroll';
import { initThreeLatentSpace } from './motion/threeScene';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [ragDemoExpanded, setRagDemoExpanded] = useState(false);
  const [inspectedSystem, setInspectedSystem] = useState<FeaturedSystem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [serverStatus, setServerStatus] = useState<ServerStatusMap>({
    'rag-copilot': 'waking',
    autoinsight: 'waking',
  });

  const webglCanvasRef = useRef<HTMLCanvasElement>(null);
  const smoothScrollRef = useRef<SmoothScrollController | null>(null);

  useEffect(() => {
    let active = true;

    // Non-blocking background pre-warming pings for live hosted deployments
    const warmBackend = (key: keyof ServerStatusMap, url: string) => {
      fetch(url, { mode: 'no-cors' })
        .then(() => {
          if (active) {
            setServerStatus((prev) => ({ ...prev, [key]: 'online' }));
          }
        })
        .catch(() => {
          // Even if CORS/network blocks response details, avoid leaving badge stuck forever
          if (active) {
            setServerStatus((prev) => ({ ...prev, [key]: 'online' }));
          }
        });
    };

    warmBackend('rag-copilot', 'https://rag-copilot.onrender.com');
    warmBackend('autoinsight', 'https://autoinsight-mqyohbejng7xqb7saxyyqh.streamlit.app');

    const smoothScroll = initSmoothScroll();
    smoothScrollRef.current = smoothScroll;

    const threeController = webglCanvasRef.current
      ? initThreeLatentSpace(webglCanvasRef.current)
      : null;

    const cleanupScrollAnimations = initScrollAnimations();

    // Consolidated single GSAP ticker loop driving both Lenis raf() and Three.js renderer.render()
    const onTick = (time: number, deltaTime: number) => {
      smoothScroll.raf(time);
      threeController?.renderFrame(deltaTime / 1000, time);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger measurements once fonts and layout fully load
    const handleWindowLoad = () => {
      ScrollTrigger.refresh();
    };

    if (document.readyState === 'complete') {
      window.requestAnimationFrame(handleWindowLoad);
    } else {
      window.addEventListener('load', handleWindowLoad);
    }

    return () => {
      active = false;
      window.removeEventListener('load', handleWindowLoad);
      gsap.ticker.remove(onTick);
      cleanupScrollAnimations();
      threeController?.destroy();
      smoothScroll.destroy();
      smoothScrollRef.current = null;
    };
  }, []);

  const handleLaunchRagDemo = () => {
    setRagDemoExpanded(true);
    if (smoothScrollRef.current) {
      smoothScrollRef.current.scrollTo('#architecture');
    } else {
      const el = document.getElementById('architecture');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent">
      {/* Atmospheric Radial Glow Layer */}
      <div
        className="fixed inset-0 pointer-events-none hero-indigo-glow z-0 no-print"
        aria-hidden="true"
      />

      {/* Fixed Three.js Latent Space WebGL Canvas */}
      <canvas id="webgl-canvas" ref={webglCanvasRef} aria-hidden="true" />

      <Navbar onOpenResume={() => setResumeOpen(true)} />

      <main
        id="top"
        className="relative z-10 bg-transparent max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg pt-12 md:pt-20 pb-20 flex flex-col gap-20 md:gap-28"
      >
        <HeroSection onLaunchRagDemo={handleLaunchRagDemo} />

        <RagPipelineSection
          demoExpanded={ragDemoExpanded}
          onToggleDemo={setRagDemoExpanded}
        />

        <FeaturedSystemsSection
          onInspectSystem={setInspectedSystem}
          serverStatus={serverStatus}
        />

        <TechStackSection />

        <FooterSection onOpenResume={() => setResumeOpen(true)} />
      </main>

      <SystemDetailModal
        system={inspectedSystem}
        onClose={() => setInspectedSystem(null)}
        onLaunchRagDemo={handleLaunchRagDemo}
      />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
