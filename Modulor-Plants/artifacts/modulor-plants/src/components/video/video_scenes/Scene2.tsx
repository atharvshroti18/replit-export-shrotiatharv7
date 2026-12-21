import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { elementAnimations, sceneTransitions, easings } from '../../../lib/video/animations';

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 400),  // Image slides in
      setTimeout(() => setPhase(2), 1200), // Text reveals
      setTimeout(() => setPhase(3), 2000), // Decorative blocks
      setTimeout(() => setPhase(4), 5000), // Exit
    ];
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  return (
    <motion.div
      className="absolute inset-0 w-full h-full flex items-center justify-start bg-[#1c1c1c] text-[#e8e8e4] overflow-hidden"
      variants={sceneTransitions.clipPolygon as any}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Decorative Text */}
      <div className="absolute top-[10vh] left-[5vw] font-mono text-sm tracking-widest opacity-30">
        MODULOR.SYS // 02
      </div>

      {/* Hero Image */}
      <motion.div
        className="absolute right-0 top-0 w-3/5 h-full"
        initial={{ x: "100%", opacity: 0 }}
        animate={phase >= 1 ? { x: 0, opacity: 1 } : { x: "100%", opacity: 0 }}
        transition={{ duration: 1.2, ease: easings.expoOut.ease }}
      >
        <motion.div 
          className="w-full h-full bg-cover bg-center"
          style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/brutalist_planter.png)` }}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          transition={{ duration: 6, ease: 'linear' }}
        />
        {/* Overlay gradient for text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1c1c1c] via-transparent to-transparent opacity-90" />
      </motion.div>

      {/* Typography */}
      <div className="relative z-10 ml-[10vw] flex flex-col gap-6 max-w-[40vw]">
        <motion.h2
          className="font-display text-[6vw] font-bold leading-[0.9] tracking-tighter"
          initial={{ opacity: 0, y: 50, rotateX: 45 }}
          animate={phase >= 2 ? { opacity: 1, y: 0, rotateX: 0 } : { opacity: 0, y: 50, rotateX: 45 }}
          transition={{ duration: 0.8, ease: easings.backOut.ease }}
          style={{ perspective: 1000 }}
        >
          NATURE <br />
          <span className="text-[#4a5d23]">TAMED BY</span> <br />
          GEOMETRY.
        </motion.h2>

        <motion.p
          className="font-body text-[1.5vw] text-white/70 font-light leading-relaxed max-w-md"
          initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
          animate={phase >= 2 ? { opacity: 1, clipPath: 'inset(0 0% 0 0)' } : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
          transition={{ duration: 1, delay: 0.3, ease: easings.circOut.ease }}
        >
          Concrete boundaries provide the structural discipline required for organic forms to thrive.
        </motion.p>
      </div>

      {/* Architectural Blocks Midground */}
      <motion.div
        className="absolute left-[5vw] bottom-[15vh] w-[15vw] h-[15vw] bg-[#d35400]/20 mix-blend-screen"
        initial={{ y: "100%", opacity: 0 }}
        animate={phase >= 3 ? { y: 0, opacity: 1 } : { y: "100%", opacity: 0 }}
        transition={{ duration: 1.5, type: 'spring', bounce: 0.3 }}
      />
      <motion.div
        className="absolute left-[15vw] bottom-[10vh] w-[10vw] h-[20vw] bg-[#e8e8e4]/10 mix-blend-overlay"
        initial={{ y: "100%", opacity: 0 }}
        animate={phase >= 3 ? { y: 0, opacity: 1 } : { y: "100%", opacity: 0 }}
        transition={{ duration: 1.2, type: 'spring', bounce: 0.2, delay: 0.1 }}
      />
    </motion.div>
  );
}