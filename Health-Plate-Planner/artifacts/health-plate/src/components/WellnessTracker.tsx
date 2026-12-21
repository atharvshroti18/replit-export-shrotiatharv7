import { useHealthData } from "@/hooks/useHealthData";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Droplet, Footprints, Moon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

interface TrackCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  target: number;
  unit: string;
  color: string;
  trackBg: string;
  barColor: string;
  children: React.ReactNode;
  index: number;
}

function TrackCard({ icon, label, value, target, unit, color, trackBg, barColor, children, index }: TrackCardProps) {
  const pct = Math.min(100, target > 0 ? (value / target) * 100 : 0);
  const done = pct >= 100;

  return (
    <motion.div
      className={`p-4 rounded-xl ${trackBg} flex flex-col items-center text-center space-y-2 relative overflow-hidden`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1 + index * 0.08, ease: "easeOut" }}
      whileHover={{ scale: 1.02 }}
    >
      {/* Done flash overlay */}
      <AnimatePresence>
        {done && (
          <motion.div
            key="done"
            className="absolute inset-0 rounded-xl pointer-events-none"
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
            style={{ backgroundColor: barColor, mixBlendMode: "multiply" }}
          />
        )}
      </AnimatePresence>

      <div className={color}>{icon}</div>
      <Label className={`font-semibold text-sm ${color.replace("text-", "text-").replace("-500", "-900")}`}>{label}</Label>

      {children}

      {/* Progress bar */}
      <div className="w-full space-y-1">
        <div className="h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: barColor }}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          />
        </div>
        <p className="text-[10px] opacity-60 text-center">
          {value} / {target} {unit}
          {done && <span className="ml-1 font-semibold">Target hit!</span>}
        </p>
      </div>
    </motion.div>
  );
}

const MOOD_CONFIG = {
  great: { emoji: "Excellent", color: "bg-emerald-500 text-white border-emerald-500" },
  good:  { emoji: "Good",      color: "bg-blue-500 text-white border-blue-500" },
  okay:  { emoji: "Okay",      color: "bg-amber-400 text-white border-amber-400" },
  bad:   { emoji: "Low",       color: "bg-red-400 text-white border-red-400" },
} as const;

export function WellnessTracker() {
  const { wellness, updateWellness } = useHealthData();
  const { toast } = useToast();

  const handleMoodSelect = (mood: "great" | "good" | "okay" | "bad") => {
    updateWellness({ mood });
    toast({ title: "Mood noted", description: "Glad you're checking in with yourself." });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
    >
      <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl text-accent">Daily Pulse</CardTitle>
          <CardDescription>Track the small habits that make a big difference.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            <TrackCard
              icon={<Droplet className="w-6 h-6" />}
              label="Water"
              value={wellness.water}
              target={8}
              unit="glasses"
              color="text-blue-500"
              trackBg="bg-blue-50 dark:bg-blue-950/30"
              barColor="#3b82f6"
              index={0}
            >
              <div className="flex items-center gap-2">
                <Button
                  size="icon"
                  variant="outline"
                  className="h-8 w-8 rounded-full"
                  onClick={() => updateWellness({ water: Math.max(0, wellness.water - 1) })}
                >-</Button>
                <motion.span
                  key={wellness.water}
                  className="w-8 font-bold text-lg text-blue-700"
                  initial={{ scale: 1.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.25 }}
                >
                  {wellness.water}
                </motion.span>
                <Button
                  size="icon"
                  variant="outline"
                  className="h-8 w-8 rounded-full"
                  onClick={() => updateWellness({ water: wellness.water + 1 })}
                >+</Button>
              </div>
            </TrackCard>

            <TrackCard
              icon={<Footprints className="w-6 h-6" />}
              label="Steps"
              value={wellness.steps}
              target={8000}
              unit="steps"
              color="text-orange-500"
              trackBg="bg-orange-50 dark:bg-orange-950/30"
              barColor="#f97316"
              index={1}
            >
              <Input
                type="number"
                className="h-8 text-center bg-white/50 text-orange-900 font-semibold"
                value={wellness.steps || ""}
                onChange={(e) => updateWellness({ steps: Number(e.target.value) })}
                placeholder="0"
              />
            </TrackCard>

            <TrackCard
              icon={<Moon className="w-6 h-6" />}
              label="Sleep"
              value={wellness.sleep}
              target={7}
              unit="hrs"
              color="text-indigo-500"
              trackBg="bg-indigo-50 dark:bg-indigo-950/30"
              barColor="#6366f1"
              index={2}
            >
              <Input
                type="number"
                className="h-8 text-center bg-white/50 text-indigo-900 font-semibold"
                value={wellness.sleep || ""}
                onChange={(e) => updateWellness({ sleep: Number(e.target.value) })}
                placeholder="0 hrs"
              />
            </TrackCard>

          </div>

          {/* Mood selector */}
          <motion.div
            className="space-y-3 pt-2 border-t border-border/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Label>How are you feeling today?</Label>
            <div className="flex gap-2">
              {(["great", "good", "okay", "bad"] as const).map((m) => {
                const cfg = MOOD_CONFIG[m];
                const active = wellness.mood === m;
                return (
                  <motion.button
                    key={m}
                    className={`capitalize flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors duration-150
                      ${active ? cfg.color : "border-border text-muted-foreground hover:border-primary hover:text-primary"}`}
                    onClick={() => handleMoodSelect(m)}
                    whileTap={{ scale: 0.93 }}
                    animate={active ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                    transition={{ duration: 0.25 }}
                  >
                    {cfg.emoji}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Notes */}
          <motion.div
            className="space-y-3 pt-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Label>Daily Notes</Label>
            <Textarea
              placeholder="Any reflections on energy, meals, or progress today?"
              value={wellness.weightNotes}
              onChange={(e) => updateWellness({ weightNotes: e.target.value })}
              className="resize-none bg-white dark:bg-black/20"
            />
          </motion.div>

        </CardContent>
      </Card>
    </motion.div>
  );
}
