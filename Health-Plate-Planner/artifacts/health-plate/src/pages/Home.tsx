import { NutritionForm } from "@/components/NutritionForm";
import { MealSuggestions } from "@/components/MealSuggestions";
import { WellnessTracker } from "@/components/WellnessTracker";
import { ProgressSummary } from "@/components/ProgressSummary";
import { FamilyMemberSwitcher } from "@/components/FamilyMemberSwitcher";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ScanLine } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-[100dvh] bg-background selection:bg-primary/20">
      <header className="border-b border-border/40 bg-white/50 dark:bg-black/20 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo-icon.png" alt="Aarogya Chakra" className="h-9 w-9 object-contain flex-shrink-0" />
            <h1 className="text-xl font-serif font-semibold tracking-tight text-foreground">Aarogya Chakra</h1>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-sm font-medium text-muted-foreground hidden md:block">Corporate diet planning by role and stress load</p>
            <Link href="/scan">
              <Button size="sm" variant="outline" className="gap-1.5">
                <ScanLine className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Scan Plate</span>
              </Button>
            </Link>
            <FamilyMemberSwitcher />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-4 space-y-8">
            <ProgressSummary />
            <NutritionForm />
          </div>

          <div className="lg:col-span-8 space-y-8">
            <MealSuggestions />
            <WellnessTracker />
          </div>

        </div>
      </main>
    </div>
  );
}
