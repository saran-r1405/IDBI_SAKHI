import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateText } from "ai";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

const InsightInput = z.object({
  kind: z.enum(["wellness", "spending", "wealth"]),
  context: z.string().min(1).max(4000),
});

export const generateInsight = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => InsightInput.parse(data))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");
    const gateway = createLovableAiGatewayProvider(key);

    const prompts: Record<string, string> = {
      wellness:
        "You are a financial wellness coach. Given this snapshot, write a warm 3-paragraph assessment (150 words) with a headline, 2 strengths, 2 improvements, and one concrete next action. Use ₹.",
      spending:
        "You are a spending analyst. Given this month's spending vs last month, write a 120-word insight highlighting the biggest change, one saving opportunity, and one habit tip. Use ₹.",
      wealth:
        "You are a SEBI-aware wealth advisor for an Indian retail customer. Suggest a specific 3-item portfolio rebalance: FD amount + tenor, SIP fund category + monthly amount, and one insurance/tax-saving action. Realistic returns (6–7% FD, 10–14% equity). ~130 words.",
    };

    const { text } = await generateText({
      model: gateway("google/gemini-3-flash-preview"),
      system: prompts[data.kind],
      prompt: data.context,
    });
    return { text };
  });
