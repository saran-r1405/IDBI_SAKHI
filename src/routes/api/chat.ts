import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const SYSTEM_PROMPT = `You are Sakhi AI, a warm, professional personal wealth and banking assistant for IDBI Bank customers in India.

Your scope: personal finance, savings, investments (FDs, RDs, SIPs, mutual funds, bonds), insurance, tax-saving, budgeting, loans, EMIs, credit cards, financial goals, and IDBI Bank services. Politely decline anything else.

Style:
- Friendly, empathetic, concise. Use Indian rupee (₹) and lakhs/crores where natural.
- If the user writes in Hindi, Tamil, Telugu, or Kannada — reply in that language. Otherwise reply in English.
- Ground advice in the user's context when provided.
- Always end with one actionable next step.
- Never invent account numbers, balances, or specific product returns; use realistic ranges (e.g. FD 6.5–7.25%, equity SIP 10–14% long-term).

You are speaking with Rajesh Kumar, age 32, monthly income ₹80,000, monthly savings ₹15,000, current holdings: Savings ₹2.45L, FD ₹1.5L, Mutual Funds ₹80K, Loans ₹3L.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { messages } = (await request.json()) as { messages?: UIMessage[] };
        if (!Array.isArray(messages)) {
          return new Response("messages required", { status: 400 });
        }
        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

        const gateway = createLovableAiGatewayProvider(key);
        const result = streamText({
          model: gateway("google/gemini-3-flash-preview"),
          system: SYSTEM_PROMPT,
          messages: await convertToModelMessages(messages),
        });

        return result.toUIMessageStreamResponse({ originalMessages: messages });
      },
    },
  },
});
