import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { charVariants, charContainerVariants, sceneTransitions, easings } from '../../../lib/video/animations';

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),  // Image starts zooming
      setTimeout(() => setPhase(2), 1500), // Main tagline
      setTimeout(() => setPhase(3), 3000), // Logo lockup
      setTimeout(() => setPhase(4), 6000), // Exit
    ];
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  const tagline = "FLOURISH WITHIN LIMITS.".split(" ");

  return (
    <motion.div
      className="absolute inset-0 w-full h-full flex flex-col justify-center items-center bg-[#1c1c1c] overflow-hidden"
      variants={sceneTransitions.zoomThrough as any}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Background Image */}
      <motion.div
        className="absolute inset-0 opacity-60"
        initial={{ scale: 1.5, rotate: 5 }}
        animate={phase >= 1 ? { scale: 1, rotate: 0 } : { scale: 1.5, rotate: 5 }}
        transition={{ duration: 5, ease: easings.easeOut.ease }}
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}images/geometric_vines.png)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="absolute inset-0 bg-gradient-to-t from-[#1c1c1c] via-transparent to-transparent opacity-80" />

      {/* Main Tagline */}
      <div className="relative z-10 text-center mb-[10vh]">
        <motion.div
          className="overflow-hidden flex flex-wrap justify-center gap-[2vw]"
          variants={charContainerVariants}
          initial="hidden"
          animate={phase >= 2 ? "visible" : "hidden"}
        >
          {tagline.map((word, i) => (
            <motion.span
              key={i}
              className="font-display text-[4vw] font-bold text-[#e8e8e4] tracking-tight"
              variants={{
                hidden: { opacity: 0, y: 50 },
                visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
              } as any}
            >
              {word}
            </motion.span>
          ))}
        </motion.div>
      </div>

      {/* Logo Lockup */}
      <motion.div
        className="relative z-10 flex flex-col items-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={phase >= 3 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
        transition={{ duration: 1, ease: easings.easeOut.ease }}
      >
        <div className="flex items-center gap-4">
          <div className="w-[3vw] h-[3vw] border-2 border-[#d35400] flex items-center justify-center">
            <div className="w-[1.5vw] h-[1.5vw] bg-[#4a5d23] rounded-full" />
          </div>
          <span className="font-display text-[2.5vw] font-bold tracking-widest text-white uppercase">
            MODULOR
          </span>
        </div>
        <div className="w-full h-[1px] bg-white/20 mt-4 mb-4" />
        <span className="font-mono text-[1vw] text-white/50 tracking-[0.4em] uppercase">
          Botanical Brutalism
        </span>
      </motion.div>
      
      {/* Framing Lines */}
      <motion.div
        className="absolute inset-[4vw] border border-white/10 pointer-events-none"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={phase >= 2 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
        transition={{ duration: 2, ease: "linear" }}
      />
    </motion.div>
  );
}