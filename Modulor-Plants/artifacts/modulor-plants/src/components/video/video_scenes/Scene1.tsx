import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { charVariants, charContainerVariants, elementAnimations, sceneTransitions, easings } from '../../../lib/video/animations';

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500), // Lines start drawing
      setTimeout(() => setPhase(2), 1200), // Modulor Plants text
      setTimeout(() => setPhase(3), 2500), // Brutalism meets botany
      setTimeout(() => setPhase(4), 4500), // Exit transition starts
    ];
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  const titleText = "MODULOR".split("");
  const titleText2 = "PLANTS".split("");

  return (
    <motion.div
      className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-[#e8e8e4]"
      variants={sceneTransitions.wipe as any}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Background Architectural Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#000" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Hero Lines */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[1px] bg-[#d35400]"
        initial={{ scaleX: 0 }}
        animate={phase >= 1 ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 1.5, ease: easings.circOut.ease }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1px] h-[80vh] bg-[#4a5d23]"
        initial={{ scaleY: 0 }}
        animate={phase >= 1 ? { scaleY: 1 } : { scaleY: 0 }}
        transition={{ duration: 1.5, ease: easings.circOut.ease, delay: 0.2 }}
      />

      {/* Title */}
      <div className="relative z-10 flex flex-col items-center gap-2">
        <motion.div
          className="flex font-display text-[8vw] font-bold tracking-tighter text-[#1c1c1c] uppercase"
          variants={charContainerVariants}
          initial="hidden"
          animate={phase >= 2 ? "visible" : "hidden"}
        >
          {titleText.map((char, i) => (
            <motion.span key={`title1-${i}`} variants={charVariants}>
              {char}
            </motion.span>
          ))}
        </motion.div>
        
        <motion.div
          className="flex font-display text-[8vw] font-bold tracking-tighter text-[#4a5d23] uppercase leading-none -mt-4"
          variants={charContainerVariants}
          initial="hidden"
          animate={phase >= 2 ? "visible" : "hidden"}
        >
          {titleText2.map((char, i) => (
            <motion.span key={`title2-${i}`} variants={charVariants}>
              {char}
            </motion.span>
          ))}
        </motion.div>

        {/* Subtitle */}
        <motion.p
          className="mt-8 font-mono text-[1.5vw] text-[#444444] uppercase tracking-[0.3em]"
          initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
          animate={phase >= 3 ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: 20, filter: 'blur(10px)' }}
          transition={{ duration: 1, ease: easings.easeOut.ease }}
        >
          Brutalism meets botany
        </motion.p>
      </div>

      {/* Decorative Golden Ratio Box */}
      <motion.div
        className="absolute bottom-[10vh] right-[10vw] border-2 border-[#1c1c1c] p-4 font-mono text-xs"
        initial={{ opacity: 0, rotate: 15, scale: 0.8 }}
        animate={phase >= 2 ? { opacity: 0.4, rotate: 0, scale: 1 } : { opacity: 0, rotate: 15, scale: 0.8 }}
        transition={{ duration: 1.5, type: "spring" }}
      >
        FIG. 01 <br/>
        1 : 1.618
      </motion.div>
    </motion.div>
  );
}