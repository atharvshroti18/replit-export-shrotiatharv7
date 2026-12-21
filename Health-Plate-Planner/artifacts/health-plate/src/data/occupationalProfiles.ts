import { CorporateProfile, NutritionGoals, OccupationCategory, StressLevel } from "@/lib/types";

type OccupationalPreset = {
  label: string;
  description: string;
  goals: NutritionGoals;
  stressSupport: string[];
};

export const occupationalPresets: Record<OccupationCategory, OccupationalPreset> = {
  desk: {
    label: "Desk-based corporate",
    description: "Long sitting hours, screen fatigue, meetings, low movement",
    goals: {
      calories: 1900,
      protein: 65,
      carbs: 220,
      fat: 60,
      fiber: 32,
      goal: "Steady energy and posture support",
      occupationLabel: "Desk-based corporate",
      vitamins: ["Vitamin D", "B12", "B-complex"],
      minerals: ["Magnesium", "Calcium", "Iron"],
      hydration: 2.6,
      stressSupport: ["Midday protein", "High-fiber lunch", "Screen-break hydration"]
    },
    stressSupport: ["Magnesium-rich foods", "Even caffeine timing", "Light evening dinner"]
  },
  "client-facing": {
    label: "Sales, consulting, client-facing",
    description: "Travel, irregular meals, high talking load, unpredictable lunch",
    goals: {
      calories: 2150,
      protein: 78,
      carbs: 255,
      fat: 68,
      fiber: 34,
      goal: "Portable meals and stable energy",
      occupationLabel: "Sales, consulting, client-facing",
      vitamins: ["Vitamin C", "B-complex", "B12"],
      minerals: ["Zinc", "Magnesium", "Iron"],
      hydration: 3,
      stressSupport: ["Portable snacks", "Electrolyte support", "Protein before travel"]
    },
    stressSupport: ["Chana or sprouts snack", "Curd-based meals", "Hydration before meetings"]
  },
  field: {
    label: "Field operations and active work",
    description: "Higher movement, heat exposure, commute load, physical fatigue",
    goals: {
      calories: 2450,
      protein: 90,
      carbs: 300,
      fat: 78,
      fiber: 36,
      goal: "Higher energy and recovery",
      occupationLabel: "Field operations and active work",
      vitamins: ["Vitamin C", "B1", "B6"],
      minerals: ["Potassium", "Sodium", "Magnesium", "Iron"],
      hydration: 3.6,
      stressSupport: ["Electrolytes", "Recovery protein", "Complex carbs"]
    },
    stressSupport: ["Lemon water with salt", "Banana or chana snack", "Protein-heavy dinner"]
  },
  shift: {
    label: "Night shift or rotating shift",
    description: "Sleep disruption, late meals, digestion stress, caffeine dependence",
    goals: {
      calories: 2100,
      protein: 82,
      carbs: 240,
      fat: 72,
      fiber: 35,
      goal: "Sleep-friendly fuel",
      occupationLabel: "Night shift or rotating shift",
      vitamins: ["Vitamin D", "B12", "Folate"],
      minerals: ["Magnesium", "Calcium", "Potassium"],
      hydration: 3,
      stressSupport: ["Lighter late meals", "Magnesium-rich dinner", "Caffeine cut-off"]
    },
    stressSupport: ["Curd rice or dalia before shift", "Avoid heavy fried food late", "Warm protein snack"]
  },
  leadership: {
    label: "Leadership and high-responsibility roles",
    description: "Decision fatigue, stress load, long calls, inconsistent meal timing",
    goals: {
      calories: 2050,
      protein: 80,
      carbs: 235,
      fat: 70,
      fiber: 36,
      goal: "Stress resilience and focus",
      occupationLabel: "Leadership and high-responsibility roles",
      vitamins: ["B-complex", "Vitamin D", "Vitamin C"],
      minerals: ["Magnesium", "Zinc", "Iron"],
      hydration: 3.1,
      stressSupport: ["Anti-crash breakfast", "Magnesium-rich foods", "Consistent dinner timing"]
    },
    stressSupport: ["Protein-first breakfast", "Nuts and fruit snack", "Low-spike lunch"]
  }
};

export function getStressLevel(stressCount: number): StressLevel {
  if (stressCount >= 8) return "high";
  if (stressCount >= 5) return "moderate";
  return "low";
}

export function calculateCorporateTargets(profile: CorporateProfile): NutritionGoals {
  const preset = occupationalPresets[profile.occupation];
  const stressLevel = getStressLevel(profile.stressCount);
  const extraHours = Math.max(0, profile.workHours - 8);
  const stressCalories = stressLevel === "high" ? 180 : stressLevel === "moderate" ? 90 : 0;
  const hourCalories = extraHours * 45;
  const stressProtein = stressLevel === "high" ? 10 : stressLevel === "moderate" ? 5 : 0;
  const stressFiber = stressLevel === "high" ? 4 : stressLevel === "moderate" ? 2 : 0;
  const vitamins = Array.from(new Set([
    ...(preset.goals.vitamins ?? []),
    ...(stressLevel === "high" ? ["Vitamin C", "B6"] : [])
  ]));
  const minerals = Array.from(new Set([
    ...(preset.goals.minerals ?? []),
    ...(stressLevel === "high" ? ["Magnesium", "Zinc"] : [])
  ]));

  return {
    ...preset.goals,
    calories: preset.goals.calories + stressCalories + hourCalories,
    protein: preset.goals.protein + stressProtein,
    carbs: preset.goals.carbs + Math.round((stressCalories + hourCalories) * 0.12),
    fat: preset.goals.fat + (stressLevel === "high" ? 5 : 0),
    fiber: preset.goals.fiber + stressFiber,
    vitamins,
    minerals,
    hydration: Number(((preset.goals.hydration ?? 3) + extraHours * 0.15 + (stressLevel === "high" ? 0.35 : 0)).toFixed(1)),
    goal: `${preset.goals.goal} (${stressLevel} stress)`,
    occupationLabel: preset.label,
    stressSupport: Array.from(new Set([...(preset.goals.stressSupport ?? []), ...preset.stressSupport]))
  };
}