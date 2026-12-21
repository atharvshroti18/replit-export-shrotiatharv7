import { useMemo } from "react";
import { motion, useSpring, useTransform, animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { useHealthData } from "@/hooks/useHealthData";
import { Card, CardContent } from "@/components/ui/card";
import { BriefcaseBusiness } from "lucide-react";
import { getStressLevel } from "@/data/occupationalProfiles";

// Animated counter that smoothly rolls to its value
function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const controls = animate(0, value, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = String(Math.round(v)) + suffix;
      },
    });
    return controls.stop;
  }, [value, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

// SVG circular health meter
function HealthRing({ score }: { score: number }) {
  const radius = 44;
  const stroke = 8;
  const size = (radius + stroke) * 2;
  const circumference = 2 * Math.PI * radius;

  const color =
    score >= 70 ? "#10b981" : // emerald-500
    score >= 40 ? "#f59e0b" : // amber-500
    "#ef4444";                 // red-500

  const label =
    score >= 70 ? "Great" :
    score >= 40 ? "Fair" :
    "Low";

  const trackColor = score >= 70 ? "#d1fae5" : score >= 40 ? "#fef3c7" : "#fee2e2";

  const springScore = useSpring(0, { stiffness: 40, damping: 18 });
  const dashOffset = useTransform(springScore, (v) => circumference - (v / 100) * circumference);

  useEffect(() => {
    springScore.set(score);
  }, [score, springScore]);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={stroke}
          />
          {/* Progress arc */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            style={{ strokeDashoffset: dashOffset }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-2xl font-bold leading-none tabular-nums"
            style={{ color }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.5, type: "spring" }}
          >
            {score}
          </motion.span>
          <span className="text-[10px] font-semibold uppercase tracking-widest mt-0.5" style={{ color }}>
            {label}
          </span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-1 font-medium">Health Score</p>
    </div>
  );
}

// Mini macro bar
function MacroBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min(100, max > 0 ? (value / max) * 100 : 0);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        <span className="font-medium text-foreground">{value}{label === "Water" ? "L" : label === "Energy" ? "" : "g"}</span>
      </div>
      <div className="h-1.5 rounded-full bg-black/5 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.1, ease: "easeOut", delay: 0.2 }}
        />
      </div>
    </div>
  );
}

export function ProgressSummary() {
  const { goals, wellness, profile } = useHealthData();
  const stressLevel = getStressLevel(profile.stressCount);

  const score = useMemo(() => {
    let s = 0;
    // Water (0-25 pts)
    s += Math.min(25, Math.round((Math.min(wellness.water, 8) / 8) * 25));
    // Steps (0-25 pts)
    s += Math.min(25, Math.round((Math.min(wellness.steps, 8000) / 8000) * 25));
    // Sleep (0-25 pts)
    s += Math.min(25, Math.round((Math.min(wellness.sleep, 7) / 7) * 25));
    // Mood (0-15 pts)
    const moodPts: Record<string, number> = { great: 15, good: 12, okay: 7, bad: 2, "": 0 };
    s += moodPts[wellness.mood] ?? 0;
    // Stress level bonus (0-10 pts)
    s += profile.stressCount <= 3 ? 10 : profile.stressCount <= 7 ? 6 : 2;
    return Math.min(100, Math.round(s));
  }, [wellness, profile]);

  const macros = useMemo(() => [
    { label: "Energy",   value: goals.calories, max: 3000,  color: "#f97316" },
    { label: "Protein",  value: goals.protein,  max: 200,   color: "#8b5cf6" },
    { label: "Carbs",    value: goals.carbs,    max: 350,   color: "#3b82f6" },
    { label: "Fiber",    value: goals.fiber,    max: 40,    color: "#10b981" },
    { label: "Water",    value: goals.hydration,max: 4,     color: "#06b6d4" },
  ], [goals]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <Card className="border-none bg-gradient-to-br from-primary/10 to-secondary/10 shadow-sm overflow-hidden">
        <CardContent className="p-6 space-y-5">

          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                className="p-2 bg-white dark:bg-black/20 rounded-lg"
                whileHover={{ scale: 1.05 }}
              >
                <BriefcaseBusiness className="w-5 h-5 text-primary" />
              </motion.div>
              <div>
                <h3 className="font-semibold text-foreground">Corporate Focus</h3>
                <p className="text-xs text-muted-foreground">{goals.occupationLabel || "Desk-based corporate"}</p>
              </div>
            </div>
          </div>

          {/* Health ring + stats row */}
          <div className="flex items-center gap-6">
            <HealthRing score={score} />

            <div className="flex-1 grid grid-cols-2 gap-2 min-w-0">
              <motion.div
                className="bg-white/60 dark:bg-black/20 px-2 py-2.5 rounded-xl text-center min-w-0"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider mb-0.5">Energy</p>
                <p className="text-base font-bold text-foreground tabular-nums leading-tight">
                  <AnimatedNumber value={goals.calories} />
                </p>
                <p className="text-[9px] text-muted-foreground">kcal/day</p>
              </motion.div>

              <motion.div
                className="bg-white/60 dark:bg-black/20 px-2 py-2.5 rounded-xl text-center min-w-0"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider mb-0.5">Protein</p>
                <p className="text-base font-bold text-foreground tabular-nums leading-tight">
                  <AnimatedNumber value={goals.protein} suffix="g" />
                </p>
                <p className="text-[9px] text-muted-foreground">daily goal</p>
              </motion.div>

              <motion.div
                className="col-span-2 bg-white/60 dark:bg-black/20 px-3 py-2 rounded-xl"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.35 }}
              >
                <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">Stress level</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 rounded-full bg-black/5 overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${profile.stressCount <= 3 ? "bg-emerald-400" : profile.stressCount <= 7 ? "bg-amber-400" : "bg-red-400"}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${(profile.stressCount / 10) * 100}%` }}
                      transition={{ duration: 1, ease: "easeOut", delay: 0.4 }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-foreground">{profile.stressCount}/10</span>
                </div>
                <p className="text-[9px] text-muted-foreground mt-0.5 capitalize">{stressLevel} stress load</p>
              </motion.div>
            </div>
          </div>

          {/* Macro bars */}
          <motion.div
            className="space-y-2 pt-2 border-t border-black/5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Daily Targets</p>
            {macros.map((m) => (
              <MacroBar key={m.label} {...m} />
            ))}
          </motion.div>

          {/* Goal text */}
          <motion.div
            className="rounded-xl bg-white/60 dark:bg-black/20 p-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <p className="text-xs font-semibold text-foreground leading-relaxed">{goals.goal || "Set your occupation to generate a personalised plan."}</p>
            <p className="text-[10px] text-muted-foreground mt-1">Stress count {profile.stressCount}/10 treated as {stressLevel} stress.</p>
          </motion.div>

        </CardContent>
      </Card>
    </motion.div>
  );
}
