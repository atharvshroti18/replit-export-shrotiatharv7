import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { sceneTransitions, easings } from '../../../lib/video/animations';

export function Scene4() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),  // Image reveals
      setTimeout(() => setPhase(2), 1200), // Text slides in
      setTimeout(() => setPhase(3), 2000), // Accent line
      setTimeout(() => setPhase(4), 4500), // Exit
    ];
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  return (
    <motion.div
      className="absolute inset-0 w-full h-full flex bg-[#e8e8e4] text-[#1c1c1c] overflow-hidden"
      variants={sceneTransitions.slideUp as any}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Left Side: Typography */}
      <div className="w-1/2 h-full flex flex-col justify-center pl-[10vw] pr-[5vw] relative z-10">
        <div className="overflow-hidden mb-6">
          <motion.h2
            className="font-display text-[5.5vw] font-bold leading-[0.9] tracking-tighter"
            initial={{ y: "100%", opacity: 0 }}
            animate={phase >= 2 ? { y: 0, opacity: 1 } : { y: "100%", opacity: 0 }}
            transition={{ duration: 0.8, ease: easings.expoOut.ease }}
          >
            FORM <br/>
            DEFINED BY <br/>
            <span className="text-[#d35400] italic">MATERIAL.</span>
          </motion.h2>
        </div>

        <motion.div
          className="w-[10vw] h-[2px] bg-[#4a5d23] mb-8"
          initial={{ scaleX: 0, originX: 0 }}
          animate={phase >= 3 ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: 0.8, ease: easings.circOut.ease }}
        />

        <motion.p
          className="font-body text-[1.2vw] text-[#444444] font-light max-w-[25vw]"
          initial={{ opacity: 0, x: -20 }}
          animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          Terracotta breathes. Concrete holds. Both serve the geometry of growth.
        </motion.p>
      </div>

      {/* Right Side: Image with Clip Path Reveal */}
      <div className="w-1/2 h-full relative">
        <motion.div
          className="absolute inset-0 bg-cover bg-center origin-left"
          style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/terracotta_pot.png)` }}
          initial={{ clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)' }}
          animate={phase >= 1 ? { clipPath: 'polygon(0% 0, 100% 0, 100% 100%, 0% 100%)' } : { clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)' }}
          transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1] }}
        />
        
        {/* Subtle overlay */}
        <div className="absolute inset-0 bg-[#d35400]/10 mix-blend-overlay" />
      </div>

      {/* Abstract floating shapes over the junction */}
      <motion.div
        className="absolute top-[20vh] left-[48vw] w-[8vw] h-[8vw] border border-[#1c1c1c] rounded-full z-20 pointer-events-none"
        initial={{ scale: 0, opacity: 0 }}
        animate={phase >= 3 ? { scale: 1, opacity: 0.3 } : { scale: 0, opacity: 0 }}
        transition={{ duration: 1, type: "spring" }}
      />
      
      <motion.div
        className="absolute bottom-[30vh] left-[45vw] w-[12vw] h-[12vw] border border-[#4a5d23] z-20 pointer-events-none mix-blend-difference"
        initial={{ rotate: -45, scale: 0, opacity: 0 }}
        animate={phase >= 3 ? { rotate: 45, scale: 1, opacity: 0.5 } : { rotate: -45, scale: 0, opacity: 0 }}
        transition={{ duration: 1.5, type: "spring", delay: 0.2 }}
      />
    </motion.div>
  );
}