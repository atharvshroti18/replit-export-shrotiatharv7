export interface FamilyMember {
  id: string;
  name: string;
  color: string;
}

export type OccupationCategory = "desk" | "client-facing" | "field" | "shift" | "leadership";

export type StressLevel = "low" | "moderate" | "high";

export type DietPreference = "vegetarian" | "non-vegetarian" | "vegan" | "flexible";

export interface CorporateProfile {
  occupation: OccupationCategory;
  stressCount: number;
  workHours: number;
  dietPreference: DietPreference;
}

export interface NutritionGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  goal?: string;
  occupationLabel?: string;
  vitamins?: string[];
  minerals?: string[];
  hydration?: number;
  stressSupport?: string[];
}

export interface WellnessData {
  water: number; // glasses
  steps: number;
  sleep: number; // hours
  mood: "great" | "good" | "okay" | "bad" | "";
  weightNotes: string;
  date: string;
}

export interface Recipe {
  id: string;
  name: string;
  prepIdea: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  tags: string[];
  mealType?: "Breakfast" | "Lunch" | "Snack" | "Dinner";
  dietType?: DietPreference;
  vitamins?: string[];
  minerals?: string[];
  bestFor?: OccupationCategory[];
  stressSupport?: StressLevel[];
}
