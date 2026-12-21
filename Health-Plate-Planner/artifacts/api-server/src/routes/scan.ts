import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.post("/scan-plate", async (req, res) => {
  const {
    imageBase64,
    age,
    height,
    weight,
    gender,
    occupation,
    workHours,
    stressCount,
    dietPreference,
  } = req.body;

  if (!imageBase64 || !age || !height || !weight || !gender || !occupation) {
    res.status(400).json({ error: "Missing required fields." });
    return;
  }

  const bmr =
    gender === "male"
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;

  const activityMultiplier =
    occupation === "field" ? 1.725 : occupation === "shift" ? 1.55 : 1.375;

  const tdee = Math.round(bmr * activityMultiplier);
  const protein = Math.round(weight * 1.6);
  const fat = Math.round((tdee * 0.27) / 9);
  const carbs = Math.round((tdee - protein * 4 - fat * 9) / 4);
  const fiber = gender === "male" ? 38 : 25;
  const hydration = (weight * 0.033 + (workHours > 9 ? 0.5 : 0)).toFixed(1);

  const occupationLabels: Record<string, string> = {
    desk: "Desk-based corporate",
    "client-facing": "Client-facing professional",
    field: "Field worker / on-site",
    shift: "Shift worker",
    leadership: "Leadership / executive",
  };

  const stressLabel =
    stressCount <= 3 ? "low" : stressCount <= 7 ? "moderate" : "high";

  const dietLabel =
    dietPreference === "non-vegetarian"
      ? "non-vegetarian (can include chicken, fish, eggs)"
      : dietPreference === "vegan"
        ? "vegan (no dairy, no eggs, no meat)"
        : dietPreference === "flexible"
          ? "flexible (any food)"
          : "vegetarian (includes dairy and eggs, no meat)";

  const systemPrompt = `You are a certified Indian dietitian specialising in corporate employee nutrition. 
You analyse divided meal plates and provide practical Indian meal suggestions.
Always respond with valid JSON only — no markdown, no explanation outside JSON.`;

  const userPrompt = `A user has scanned their divided plate. Analyse the plate image, suggest Indian meals for each compartment, and assess overall meal balance.

USER PROFILE:
- Age: ${age}, Gender: ${gender}
- Height: ${height} cm, Weight: ${weight} kg
- Occupation: ${occupationLabels[occupation] ?? occupation}
- Work hours/day: ${workHours}
- Stress count: ${stressCount}/10 (${stressLabel} stress)
- Diet preference: ${dietLabel}

CALCULATED DAILY TARGETS:
- Energy: ${tdee} kcal
- Protein: ${protein}g, Carbs: ${carbs}g, Fat: ${fat}g
- Fiber: ${fiber}g, Hydration: ${hydration}L

Look at the plate image. Identify any compartments or sections (breakfast, lunch, snack, dinner or custom labels visible on the plate). If no sections are clearly visible, assume a standard 4-compartment Indian workday plate: Breakfast, Lunch, Snack, Dinner.

For each compartment, suggest ONE Indian dish that:
1. Suits the user's diet preference
2. Matches their calorie/protein targets for that meal
3. Is practical to prepare for office workers
4. Provides good micronutrient coverage

BALANCE RATING RULES:
- "balanced": The suggested meals together meet 85-115% of the daily calorie target, provide adequate protein (≥${Math.round(protein * 0.85)}g), include fiber-rich foods, and avoid excessive processed/fried items.
- "moderate": Meals partially meet targets — calories within 70-84% or 116-130%, some protein gap, or 1-2 less-than-ideal meal choices.
- "unbalanced": Significant deficit or excess (outside 70-130% calories), very low protein, heavy on fried/high-sugar foods, or nutritionally one-dimensional.

Respond ONLY with this JSON:
{
  "plateAnalysis": "brief description of what you see in the plate image (compartments, any food visible)",
  "dailyTarget": "${tdee} kcal/day — ${protein}g protein, ${carbs}g carbs, ${fat}g fat, ${fiber}g fiber, ${hydration}L water",
  "balanceRating": "balanced",
  "balanceSummary": "One sentence explaining why you chose this rating based on the meals and the user's targets.",
  "meals": [
    {
      "compartment": "Breakfast",
      "suggestion": "Moong Dal Chilla",
      "reason": "High protein, light on digestion, suits moderate stress morning energy needs",
      "nutrients": "~280 kcal, 18g protein, 32g carbs, 6g fat",
      "prepIdea": "Prepare batter the night before, cook fresh in 10 minutes"
    }
  ]
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      max_completion_tokens: 1800,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`,
                detail: "low",
              },
            },
            { type: "text", text: userPrompt },
          ],
        },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "{}";
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = {
        plateAnalysis: "Could not parse plate.",
        meals: [],
        dailyTarget: "",
        balanceRating: "moderate",
        balanceSummary: "Unable to assess balance from this image.",
      };
    }

    res.json(parsed);
  } catch (err) {
    req.log.error({ err }, "scan-plate OpenAI error");
    res.status(500).json({ error: "AI analysis failed. Please try again." });
  }
});

export default router;
