import { useHealthData } from "@/hooks/useHealthData";
import { recipes } from "@/data/recipes";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMemo } from "react";
import { Flame, Leaf, ShieldCheck, Utensils } from "lucide-react";
import { getStressLevel } from "@/data/occupationalProfiles";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

// Small inline macro bar for meal cards
function MiniBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(100, max > 0 ? (value / max) * 100 : 0);
  return (
    <div className="h-1 rounded-full bg-black/8 overflow-hidden flex-1">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
    </div>
  );
}

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0 },
};

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

export function MealSuggestions() {
  const { goals, profile, generateTargets } = useHealthData();
  const { toast } = useToast();

  const suggestedMeals = useMemo(() => {
    const stressLevel = getStressLevel(profile.stressCount);
    const mealGoals = {
      Breakfast: { calories: goals.calories * 0.25, protein: goals.protein * 0.25, carbs: goals.carbs * 0.25, fat: goals.fat * 0.22 },
      Lunch:     { calories: goals.calories * 0.35, protein: goals.protein * 0.35, carbs: goals.carbs * 0.35, fat: goals.fat * 0.35 },
      Snack:     { calories: goals.calories * 0.12, protein: goals.protein * 0.15, carbs: goals.carbs * 0.12, fat: goals.fat * 0.12 },
      Dinner:    { calories: goals.calories * 0.28, protein: goals.protein * 0.25, carbs: goals.carbs * 0.28, fat: goals.fat * 0.31 },
    };

    return (["Breakfast", "Lunch", "Snack", "Dinner"] as const).map((mealType) => {
      const target = mealGoals[mealType];
      const eligible = recipes.filter((recipe) => {
        const dietMatch =
          profile.dietPreference === "flexible" ||
          recipe.dietType === profile.dietPreference ||
          (profile.dietPreference === "non-vegetarian" && recipe.dietType === "vegetarian");
        return recipe.mealType === mealType && dietMatch;
      });

      const scored = eligible.map((recipe) => {
        const cDiff = Math.abs(recipe.calories - target.calories) / 100;
        const pDiff = Math.abs(recipe.protein - target.protein) / 10;
        const fDiff = Math.abs(recipe.fat - target.fat) / 5;
        const cbDiff = Math.abs(recipe.carbs - target.carbs) / 20;
        const occupationBonus = recipe.bestFor?.includes(profile.occupation) ? -1.2 : 0;
        const stressBonus = recipe.stressSupport?.includes(stressLevel) ? -0.8 : 0;
        const score = cDiff + pDiff + fDiff + cbDiff + occupationBonus + stressBonus;

        let matchReason = "Balanced for your workday requirement.";
        if (recipe.bestFor?.includes(profile.occupation) && recipe.stressSupport?.includes(stressLevel))
          matchReason = "Fits both your role and current stress load.";
        else if (recipe.protein > target.protein * 1.1)
          matchReason = "Adds protein for steadier energy.";
        else if (recipe.fiber >= 9)
          matchReason = "High fiber for slow-release energy.";

        return { ...recipe, score, matchReason };
      });

      return scored.sort((a, b) => a.score - b.score)[0] ?? recipes.find((r) => r.mealType === mealType)!;
    });
  }, [goals, profile]);

  const planTotals = useMemo(() =>
    suggestedMeals.reduce(
      (t, m) => ({
        calories: t.calories + m.calories,
        protein:  t.protein  + m.protein,
        carbs:    t.carbs    + m.carbs,
        fat:      t.fat      + m.fat,
        fiber:    t.fiber    + m.fiber,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
    ),
    [suggestedMeals],
  );

  const calorieMatch = goals.calories > 0
    ? Math.min(100, Math.round((planTotals.calories / goals.calories) * 100))
    : 0;

  const generatePlan = () => {
    generateTargets(profile);
    toast({ title: "Diet plan generated", description: "Requirements and meals are refreshed below." });
  };

  const copyPlan = async () => {
    const text = [
      "Aarogya Chakra Corporate Diet Plan",
      `Occupation: ${goals.occupationLabel}`,
      `Requirement: ${goals.calories} kcal, ${goals.protein}g protein, ${goals.carbs}g carbs, ${goals.fat}g fat, ${goals.fiber}g fiber, ${goals.hydration}L water`,
      `Vitamin focus: ${goals.vitamins?.join(", ")}`,
      `Mineral focus: ${goals.minerals?.join(", ")}`,
      `Stress support: ${goals.stressSupport?.join(", ")}`,
      "",
      ...suggestedMeals.map(
        (m) => `${m.mealType}: ${m.name} — ${m.calories} kcal, ${m.protein}g protein, ${m.fiber}g fiber. ${m.prepIdea}`,
      ),
    ].join("\n");
    await navigator.clipboard.writeText(text);
    toast({ title: "Diet plan copied", description: "Requirements and meal plan are ready to paste." });
  };

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <h2 className="text-2xl font-serif text-secondary-foreground mb-1">Corporate Diet Plan</h2>
        <p className="text-muted-foreground text-sm">A practical Indian workday plan matched to occupation, energy, protein, micronutrients, and stress count.</p>
      </motion.div>

      {/* Summary card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1, ease: "easeOut" }}
      >
        <Card className="border-none bg-gradient-to-br from-primary/10 via-card to-secondary/10 shadow-sm">
          <CardContent className="p-5">
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-primary">Generated requirement</p>
                <h3 className="mt-1 font-serif text-2xl text-foreground">{goals.occupationLabel}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{goals.goal}</p>
                <p className="mt-1 text-xs text-muted-foreground">Choose a profile and press Generate Diet Plan to refresh.</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <motion.div whileTap={{ scale: 0.96 }}>
                  <Button onClick={generatePlan} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    Generate Diet Plan
                  </Button>
                </motion.div>
                <Button onClick={copyPlan} variant="outline">Copy plan</Button>
              </div>
            </div>

            {/* Macro tiles */}
            <div className="mt-5 grid grid-cols-3 gap-2 md:grid-cols-6">
              {[
                { label: "Energy",  value: `${goals.calories}`,      color: "#f97316" },
                { label: "Protein", value: `${goals.protein}g`,      color: "#8b5cf6" },
                { label: "Carbs",   value: `${goals.carbs}g`,        color: "#3b82f6" },
                { label: "Fat",     value: `${goals.fat}g`,          color: "#ec4899" },
                { label: "Fiber",   value: `${goals.fiber}g`,        color: "#10b981" },
                { label: "Water",   value: `${goals.hydration}L`,    color: "#06b6d4" },
              ].map((m, i) => (
                <motion.div
                  key={m.label}
                  className="rounded-xl bg-white/70 dark:bg-black/20 p-3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.06 }}
                >
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                  <p className="font-serif text-lg" style={{ color: m.color }}>{m.value}</p>
                </motion.div>
              ))}
            </div>

            {/* Plan coverage meter */}
            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Plan covers your daily calorie goal</span>
                <span className="font-semibold text-foreground">{calorieMatch}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-black/8 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: calorieMatch >= 85
                      ? "linear-gradient(90deg, #10b981, #34d399)"
                      : calorieMatch >= 60
                      ? "linear-gradient(90deg, #f59e0b, #fbbf24)"
                      : "linear-gradient(90deg, #ef4444, #f87171)",
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${calorieMatch}%` }}
                  transition={{ duration: 1.1, ease: "easeOut", delay: 0.3 }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>{planTotals.calories} kcal planned · {planTotals.protein}g protein · {planTotals.fiber}g fiber</span>
                <span>{goals.stressSupport?.slice(0, 2).join(", ")}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Micronutrient card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <Card className="border-none bg-accent/10 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-1 h-5 w-5 text-accent shrink-0" />
              <div>
                <p className="font-semibold text-foreground">Micronutrient focus for {goals.occupationLabel}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Vitamins: {goals.vitamins?.join(", ")}. Minerals: {goals.minerals?.join(", ")}. Hydration target: {goals.hydration}L.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Meal cards */}
      <motion.div
        className="grid gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {suggestedMeals.map((meal) => (
          <motion.div key={meal.id} variants={cardVariants} transition={{ duration: 0.4, ease: "easeOut" }}>
            <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow duration-300 group">
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row">
                  <div className="p-6 flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-serif text-xl mb-2 text-foreground group-hover:text-primary transition-colors duration-200">{meal.name}</h3>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {meal.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="bg-secondary/20 text-secondary-foreground hover:bg-secondary/30">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{meal.prepIdea}</p>

                    <div className="flex items-center gap-4 text-sm font-medium text-foreground/80">
                      <div className="flex items-center gap-1">
                        <Flame className="w-4 h-4 text-orange-500" /> {meal.calories} kcal
                      </div>
                      <div className="flex items-center gap-1">
                        <Utensils className="w-4 h-4 text-primary" /> {meal.protein}g Protein
                      </div>
                      <div className="flex items-center gap-1">
                        <Leaf className="w-4 h-4 text-accent" /> {meal.fiber}g Fiber
                      </div>
                    </div>

                    {/* Mini macro bars */}
                    <div className="mt-4 grid grid-cols-3 gap-x-4 gap-y-2">
                      {[
                        { label: "Calories", value: meal.calories, max: goals.calories * 0.35, color: "#f97316" },
                        { label: "Protein",  value: meal.protein,  max: goals.protein  * 0.35, color: "#8b5cf6" },
                        { label: "Fiber",    value: meal.fiber,    max: goals.fiber    * 0.35, color: "#10b981" },
                      ].map((bar) => (
                        <div key={bar.label} className="space-y-0.5">
                          <p className="text-[10px] text-muted-foreground">{bar.label}</p>
                          <MiniBar value={bar.value} max={bar.max} color={bar.color} />
                        </div>
                      ))}
                    </div>

                    <p className="mt-3 text-xs text-muted-foreground">
                      Supports: {meal.vitamins?.slice(0, 2).join(", ")} · {meal.minerals?.slice(0, 2).join(", ")}
                    </p>
                  </div>

                  <div className="bg-primary/5 p-6 md:w-48 flex flex-col justify-center border-t md:border-t-0 md:border-l border-primary/10">
                    <p className="text-xs font-medium text-primary uppercase tracking-wider mb-1">{meal.mealType}</p>
                    <p className="text-sm text-foreground/80">{meal.matchReason}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
