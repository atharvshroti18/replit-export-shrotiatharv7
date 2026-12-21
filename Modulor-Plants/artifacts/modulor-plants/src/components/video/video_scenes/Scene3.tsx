import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { charContainerVariants, charVariants, sceneTransitions, easings } from '../../../lib/video/animations';

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),  // Start splits
      setTimeout(() => setPhase(2), 1000), // Text appears
      setTimeout(() => setPhase(3), 1800), // Subtext
      setTimeout(() => setPhase(4), 5000), // Exit
    ];
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  const headline = "THE GRID.".split(" ");

  return (
    <motion.div
      className="absolute inset-0 w-full h-full flex flex-col justify-center items-center bg-[#4a5d23] text-[#e8e8e4] overflow-hidden"
      variants={sceneTransitions.splitHorizontal as any}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Background Image with Parallax */}
      <motion.div
        className="absolute inset-0 opacity-40 mix-blend-multiply"
        initial={{ scale: 1.1, y: "10%" }}
        animate={{ scale: 1.1, y: "-10%" }}
        transition={{ duration: 7, ease: "linear" }}
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}images/modular_grid.png)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Grid Lines Overlay */}
      <div className="absolute inset-0 grid grid-cols-4 grid-rows-3 opacity-20 pointer-events-none">
        {Array.from({ length: 12 }).map((_, i) => (
          <motion.div
            key={i}
            className="border-r border-b border-[#e8e8e4]"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={phase >= 1 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.5, delay: i * 0.05 }}
          />
        ))}
      </div>

      {/* Center Box */}
      <motion.div
        className="relative z-10 bg-[#1c1c1c] p-[4vw] border-t-4 border-[#d35400] flex flex-col items-center shadow-2xl"
        initial={{ scaleY: 0, opacity: 0 }}
        animate={phase >= 1 ? { scaleY: 1, opacity: 1 } : { scaleY: 0, opacity: 0 }}
        transition={{ duration: 0.8, ease: easings.expoOut.ease }}
        style={{ originY: 1 }}
      >
        <div className="overflow-hidden mb-2">
          <motion.h2
            className="font-display text-[7vw] font-bold tracking-tight text-white leading-none"
            initial={{ y: "100%" }}
            animate={phase >= 2 ? { y: 0 } : { y: "100%" }}
            transition={{ duration: 0.6, ease: easings.circOut.ease }}
          >
            THE GRID.
          </motion.h2>
        </div>
        
        <div className="overflow-hidden mt-4">
          <motion.p
            className="font-body text-[1.5vw] font-light tracking-[0.2em] text-[#d35400] uppercase"
            initial={{ y: "-100%", opacity: 0 }}
            animate={phase >= 3 ? { y: 0, opacity: 1 } : { y: "-100%", opacity: 0 }}
            transition={{ duration: 0.6, ease: easings.easeOut.ease }}
          >
            Infinite expansion.
          </motion.p>
        </div>
      </motion.div>

      {/* Accent Circles */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-[2vw] h-[2vw] rounded-full bg-[#d35400]"
        initial={{ scale: 0 }}
        animate={phase >= 3 ? { scale: 1 } : { scale: 0 }}
        transition={{ type: 'spring', delay: 0.2 }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-[1.5vw] h-[1.5vw] rounded-full bg-[#e8e8e4]"
        initial={{ scale: 0 }}
        animate={phase >= 3 ? { scale: 1 } : { scale: 0 }}
        transition={{ type: 'spring', delay: 0.4 }}
      />
    </motion.div>
  );
}