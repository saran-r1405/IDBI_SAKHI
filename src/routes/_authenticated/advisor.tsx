import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { TrendingUp, Sparkles, PiggyBank, LineChart, Shield, Coins } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { generateInsight } from "@/lib/ai.functions";
import { customer, holdings, formatINR } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/advisor")({
  head: () => ({ meta: [{ title: "Wealth Advisor — Sakhi AI" }] }),
  component: Advisor,
});

const cards = [
  {
    icon: PiggyBank, title: "IDBI Suvidha Plus FD",
    subtitle: "Fixed Deposit · 3 years · 7.25%",
    amount: 50000, projected: 61780,
    tone: "primary",
  },
  {
    icon: LineChart, title: "Large-cap Equity SIP",
    subtitle: "₹5,000/month · 10 years @ 12% CAGR",
    amount: 5000, projected: 1160000,
    tone: "gold", monthly: true,
  },
  {
    icon: Shield, title: "Term Life Insurance",
    subtitle: "₹1 Cr cover · ₹950/month",
    amount: 950, projected: 10000000,
    tone: "primary", monthly: true, cover: true,
  },
  {
    icon: Coins, title: "Emergency Fund Top-up",
    subtitle: "Liquid Fund · Target ₹3.6L (6 months)",
    amount: 115000, projected: 360000,
    tone: "gold", gap: true,
  },
];

function Advisor() {
  const fn = useServerFn(generateInsight);
  const m = useMutation({
    mutationFn: () =>
      fn({
        data: {
          kind: "wealth",
          context: `Customer ${customer.name}, ${customer.age}, income ₹${customer.monthlyIncome}/mo, savings ₹${customer.monthlySavings}/mo. Holdings: Savings ₹${holdings.savings}, FD ₹${holdings.fd}, MF ₹${holdings.mutualFunds}, Loans ₹${holdings.loans}.`,
        },
      }),
  });

  return (
    <div>
      <PageHeader title="Wealth Advisor" description="AI-generated recommendations tuned to your profile." icon={TrendingUp} />

      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((c) => (
          <div key={c.title} className="glass rounded-2xl p-5">
            <div className="flex items-start justify-between">
              <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <c.icon className="size-5" />
              </div>
              <span className="text-xs font-medium rounded-full bg-primary/10 text-primary px-2 py-0.5">Recommended</span>
            </div>
            <div className="mt-4 font-semibold">{c.title}</div>
            <div className="text-xs text-muted-foreground">{c.subtitle}</div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{c.monthly ? "Monthly" : c.gap ? "Gap" : "Amount"}</div>
                <div className="font-bold money">{formatINR(c.amount)}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{c.cover ? "Cover" : c.gap ? "Target" : "Projected"}</div>
                <div className="font-bold money text-success">{formatINR(c.projected)}</div>
              </div>
            </div>
            <Button className="mt-4 w-full" variant="outline">Explore</Button>
          </div>
        ))}
      </div>

      <div className="mt-6 glass rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <div className="text-sm font-semibold">Personalised rebalance plan</div>
          </div>
          <Button size="sm" onClick={() => m.mutate()} disabled={m.isPending}>
            {m.isPending ? "Thinking…" : m.data ? "Regenerate" : "Generate plan"}
          </Button>
        </div>
        <div className="mt-4 text-sm min-h-[80px]">
          {m.data ? (
            <div className="prose prose-sm max-w-none"><ReactMarkdown>{m.data.text}</ReactMarkdown></div>
          ) : (
            <div className="text-muted-foreground">Get a specific 3-step rebalance recommendation from Sakhi AI.</div>
          )}
        </div>
      </div>
    </div>
  );
}
