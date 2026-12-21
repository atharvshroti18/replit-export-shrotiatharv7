import { useHealthData } from "@/hooks/useHealthData";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { calculateCorporateTargets, occupationalPresets } from "@/data/occupationalProfiles";
import { CorporateProfile } from "@/lib/types";

export function NutritionForm() {
  const { profile, updateProfile, generateTargets } = useHealthData();
  const [localProfile, setLocalProfile] = useState<CorporateProfile>(profile);
  const { toast } = useToast();
  const previewTargets = calculateCorporateTargets(localProfile);

  const updateProfileDraft = (nextProfile: CorporateProfile) => {
    setLocalProfile(nextProfile);
    updateProfile(nextProfile);
  };

  const handleSave = () => {
    generateTargets(localProfile);
    toast({
      title: "Corporate diet profile updated",
      description: "Energy, protein, vitamins, minerals, and stress support have been calculated.",
    });
  };

  return (
    <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-xl text-primary">Corporate Diet Setup</CardTitle>
        <CardDescription>Choose the work pattern. Aarogya Chakra calculates targets automatically.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="occupation">Occupation category</Label>
            <select
              id="occupation"
              value={localProfile.occupation}
              onChange={(e) => updateProfileDraft({ ...localProfile, occupation: e.target.value as CorporateProfile["occupation"] })}
              className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm outline-none transition-colors focus-visible:ring-1 focus-visible:ring-ring dark:bg-black/20"
            >
              {Object.entries(occupationalPresets).map(([key, preset]) => (
                <option key={key} value={key}>{preset.label}</option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">{occupationalPresets[localProfile.occupation].description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workHours">Work hours/day</Label>
              <Input
                id="workHours"
                type="number"
                min={4}
                max={16}
                value={localProfile.workHours}
                onChange={(e) => updateProfileDraft({ ...localProfile, workHours: Number(e.target.value) })}
                className="bg-white dark:bg-black/20"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dietPreference">Food preference</Label>
              <select
                id="dietPreference"
                value={localProfile.dietPreference}
                onChange={(e) => updateProfileDraft({ ...localProfile, dietPreference: e.target.value as CorporateProfile["dietPreference"] })}
                className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm outline-none transition-colors focus-visible:ring-1 focus-visible:ring-ring dark:bg-black/20"
              >
                <option value="vegetarian">Vegetarian</option>
                <option value="non-vegetarian">Non-vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 rounded-xl bg-primary/5 p-4">
            <div className="flex items-center justify-between">
              <Label>Stress count</Label>
              <span className="rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">{localProfile.stressCount}/10</span>
            </div>
            <input
              type="range"
              value={localProfile.stressCount}
              min={1}
              max={10}
              step={1}
              onChange={(e) => updateProfileDraft({ ...localProfile, stressCount: Number(e.target.value) })}
              className="w-full accent-primary"
            />
            <p className="text-xs text-muted-foreground">Used to adjust magnesium, B vitamins, hydration, fiber, and meal timing support.</p>
          </div>

          <div className="rounded-xl border border-primary/10 bg-white/70 p-4 dark:bg-black/20">
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-primary">Calculated requirement</p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Energy</p>
                <p className="font-serif text-xl">{previewTargets.calories} kcal</p>
              </div>
              <div>
                <p className="text-muted-foreground">Protein</p>
                <p className="font-serif text-xl">{previewTargets.protein}g</p>
              </div>
              <div>
                <p className="text-muted-foreground">Fiber</p>
                <p className="font-serif text-xl">{previewTargets.fiber}g</p>
              </div>
              <div>
                <p className="text-muted-foreground">Hydration</p>
                <p className="font-serif text-xl">{previewTargets.hydration}L</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Vitamin focus</p>
              <p className="text-sm text-foreground">{previewTargets.vitamins?.join(", ")}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Mineral focus</p>
              <p className="text-sm text-foreground">{previewTargets.minerals?.join(", ")}</p>
            </div>
          </div>
        </div>
        <Button onClick={handleSave} className="w-full mt-4 bg-primary hover:bg-primary/90 text-primary-foreground">
          Generate Diet Plan
        </Button>
      </CardContent>
    </Card>
  );
}
