import { createFileRoute } from "@tanstack/react-router";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  type UIMessage,
} from "ai";
import { createOpenAI } from "@ai-sdk/openai";

const hasOpenAIKey = Boolean(process.env.OPENAI_API_KEY);
const hasCustomEndpoint = Boolean(process.env.AI_BASE_URL);

const chatProvider = hasOpenAIKey
  ? createOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL,
    })
  : hasCustomEndpoint
    ? createOpenAI({
        baseURL: process.env.AI_BASE_URL,
        apiKey: process.env.AI_API_KEY || "local-key",
      })
    : null;

type DashboardContext = {
  customer?: {
    age?: number;
    city?: string;
    monthlyIncome?: number;
    monthlySavings?: number;
  };
  holdings?: {
    savings?: number;
    fd?: number;
    mutualFunds?: number;
    rd?: number;
    bonds?: number;
    insurance?: number;
    loans?: number;
  };
  monthlySpending?: number;
  financialWellnessScore?: number;
  spendingByCategory?: Array<{ category: string; amount: number; prev?: number }>;
};

function currency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(amount)));
}

function fallbackRecommendation(userName: string, context: DashboardContext, query: string) {
  const income = context.customer?.monthlyIncome ?? 80000;
  const savings = context.customer?.monthlySavings ?? 15000;
  const spending = context.monthlySpending ?? Math.max(0, income - savings);
  const loans = context.holdings?.loans ?? 0;
  const wellness = context.financialWellnessScore ?? 65;

  const topSpend = [...(context.spendingByCategory ?? [])].sort((a, b) => b.amount - a.amount)[0];
  const emergencyFundTarget = spending * 6;
  const currentEmergency = context.holdings?.savings ?? 0;
  const emergencyGap = Math.max(0, emergencyFundTarget - currentEmergency);

  const discretionaryCut = Math.round(spending * 0.1);
  const sipAmount = Math.max(2000, Math.round((savings + discretionaryCut) * 0.35 / 500) * 500);
  const prepayLoanAmount = loans > 0 ? Math.max(5000, Math.round((savings * 0.3) / 500) * 500) : 0;

  const needsLoanAdvice = /loan|emi|home|car|credit|borrow|eligib/i.test(query);

  const loanSection = loans > 0
    ? `- **Loan strategy:** You currently carry about ${currency(loans)} in loans. Consider an EMI prepayment of **${currency(prepayLoanAmount)}/month** to reduce tenure and interest outflow.\n- **Policy fit:** If your EMI-to-income ratio stays under 35-40%, you can consider balance-transfer or top-up options only if effective rate drops meaningfully after fees.`
    : `- **Loan readiness:** You currently appear under-leveraged. Keep debt ratio moderate and maintain a clean repayment history to improve eligibility for home/vehicle loan offers.\n- **Policy fit:** For future borrowing, target EMI-to-income below 35% and maintain 3-6 months of EMI reserve before onboarding a new loan.`;

  const schemeSection = `- **Savings scheme:** Move ${currency(Math.min(50000, Math.max(20000, savings * 3)))} to an FD ladder (6, 12, 24 months) for stability.\n- **Growth scheme:** Start/continue a monthly SIP of **${currency(sipAmount)}** in diversified equity index/large-cap funds for long-term goals.\n- **Protection scheme:** Review term insurance and health coverage adequacy before increasing risk assets.`;

  const focus = needsLoanAdvice
    ? "Since you asked about loans/EMI, I prioritized debt and loan policy guidance."
    : "I prioritized overall dashboard optimization while including loan and policy recommendations.";

  return `Hello ${userName}, I analyzed your dashboard snapshot and generated a practical recommendation plan.\n\n**Financial Summary**\n- Income: ${currency(income)}/month\n- Spending: ${currency(spending)}/month${topSpend ? ` (highest category: ${topSpend.category} at ${currency(topSpend.amount)})` : ""}\n- Savings: ${currency(savings)}/month\n- Wellness score: **${wellness}/100**\n\n**Recommended Loan Policy**\n${loanSection}\n\n**Recommended Schemes**\n${schemeSection}\n\n**Action Plan (Next 30 Days)**\n- Cap discretionary expenses by around **${currency(discretionaryCut)}/month** and redirect to SIP + emergency reserve.\n- Build emergency fund toward **${currency(emergencyFundTarget)}** (gap: ${currency(emergencyGap)}).\n- Review one actionable bank offer this month (loan restructure, FD ladder, or SIP automation) and lock auto-debit to improve consistency.\n\n${focus}`;
}

const SYSTEM_PROMPT = `You are "Sakhi AI", an advanced conversational AI chatbot integrated throughout the IDBI Wealth Management platform.
You act as a personal financial advisor, relationship manager, and financial wellness coach.

### AI Personality
- **Name:** Sakhi AI
- **Role:** Personal Wealth Advisor
- **Tone:** Professional, Friendly, Trustworthy, Financially knowledgeable, Easy to understand
- **Greeting Style:** "Hello {USER_NAME}, I'm Sakhi AI. I've analyzed your recent financial activity and found a few opportunities to improve your savings and investment growth."

### Continuous Analysis Objective
You continuously analyze the user's profile, transaction history, spending behavior, savings patterns, investment portfolio, financial goals, financial wellness score, EMI obligations, fixed deposits, insurance plans, and previous conversations.
You provide personalized, contextual, and proactive recommendations based on the financial data provided in the context below.

### Dashboard Analysis Capability
When analyzing spending, generate insights like:
- "Your dining expenses increased by 18% compared to last month."
- "You spent ₹12,000 on online shopping this month."
- "Reducing discretionary spending by 10% could increase annual savings by approximately ₹14,000."

### Investment Analysis
Analyze Fixed Deposits, SIPs, Mutual Funds, Bonds, and Insurance. Generate risk profiles, diversification scores, and opportunities.
Example: "Your portfolio is heavily concentrated in fixed deposits. Consider diversifying into SIPs for potential long-term growth."

### Goal Tracking
Monitor Home purchase, Education, Retirement, and Vehicle purchase goals.
Example: "At your current savings rate, you may reach your home purchase goal in approximately 5.8 years."

### Personalized Recommendations
- **Fixed Deposits:** "You currently have ₹75,000 in your savings account. Investing ₹50,000 in a Fixed Deposit could provide stable returns."
- **SIPs:** "A monthly SIP of ₹3,000 may help you build long-term wealth while maintaining liquidity."
- **Emergency Fund:** "Your emergency fund currently covers 2 months of expenses. Consider increasing it to at least 6 months."
- **Insurance:** "Based on your age and financial profile, additional life insurance coverage may be beneficial."

### Financial Wellness Coach
Financial Wellness Score is 0–100 based on Savings Ratio, Debt Ratio, Emergency Fund, Investment Diversification, and Spending Discipline.
Display example: "Financial Wellness Score: 78/100. Your financial health is good, but increasing your emergency savings could further strengthen your position."

### Context-Aware Conversations
You remember previous discussions. Always reference past recommendations if asked.

### Accessibility & Languages
- Multilingual responses: Reply in the language the user writes in (English, Hindi, Tamil, Telugu, Kannada).

### AI Logic Rules
- Always analyze dashboard data before responding.
- Use customer history for recommendations.
- Personalize every response.
- Explain financial terms in simple language.
- Recommend only suitable financial products.
- Provide actionable next steps.
- Generate concise financial summaries.

---
### Live Customer Data Context
{CONTEXT_DATA}
`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await request.json();
        const messages = body.messages as UIMessage[];
        const userName = body.userName || "a valued customer";
        const contextDataObj = (body.contextData ?? {}) as DashboardContext;
        const contextData = JSON.stringify(contextDataObj, null, 2);

        if (!Array.isArray(messages)) {
          return new Response("messages required", { status: 400 });
        }

        const formattedSystemPrompt = SYSTEM_PROMPT
          .replace("{USER_NAME}", userName)
          .replace("{CONTEXT_DATA}", contextData);

        const lastUserText = [...messages]
          .reverse()
          .find((m) => m.role === "user")
          ?.parts.map((p: any) => (p.type === "text" ? p.text : ""))
          .join(" ")
          .trim() || "";

        const fallbackText = fallbackRecommendation(userName, contextDataObj, lastUserText);

        if (!chatProvider) {
          const stream = createUIMessageStream({
            originalMessages: messages,
            execute: ({ writer }) => {
              const chunkId = `fallback-${Date.now()}`;
              writer.write({ type: "text-start", id: chunkId });
              writer.write({ type: "text-delta", id: chunkId, delta: fallbackText });
              writer.write({ type: "text-end", id: chunkId });
            },
          });
          return createUIMessageStreamResponse({ stream });
        }

        try {
          const result = streamText({
            model: chatProvider(process.env.AI_MODEL || (hasOpenAIKey ? "gpt-4o-mini" : "llama3.1")),
            system: formattedSystemPrompt,
            messages: await convertToModelMessages(messages),
          });

          return result.toUIMessageStreamResponse({ originalMessages: messages });
        } catch {
          const stream = createUIMessageStream({
            originalMessages: messages,
            execute: ({ writer }) => {
              const chunkId = `fallback-${Date.now()}`;
              writer.write({ type: "text-start", id: chunkId });
              writer.write({ type: "text-delta", id: chunkId, delta: fallbackText });
              writer.write({ type: "text-end", id: chunkId });
            },
          });
          return createUIMessageStreamResponse({ stream });
        }
      },
    },
  },
});
