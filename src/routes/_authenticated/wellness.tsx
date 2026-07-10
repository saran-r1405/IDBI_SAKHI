import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { HeartPulse, Sparkles, TrendingUp, ShieldCheck, PiggyBank, Wallet } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { PageHeader } from "@/components/app-shell";
import { WellnessGauge } from "@/components/wellness-gauge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { generateInsight } from "@/lib/ai.functions";
import { computeWellnessScore, customer, holdings, formatINR } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/wellness")({
  head: () => ({ meta: [{ title: "Financial Wellness — Sakhi AI" }] }),
  component: WellnessPage,
});

function WellnessPage() {
  const { score, parts, savingsRate, emergencyMonths, debtRatio } = computeWellnessScore();
  const fn = useServerFn(generateInsight);
  const m = useMutation({
    mutationFn: () =>
      fn({
        data: {
          kind: "wellness",
          context: `Customer: ${customer.name}, ${customer.age}yo. Income ₹${customer.monthlyIncome}/mo. Savings ₹${customer.monthlySavings}/mo. Savings rate ${(savingsRate * 100).toFixed(0)}%. Emergency fund covers ${emergencyMonths.toFixed(1)} months. Debt ratio ${(debtRatio * 100).toFixed(0)}%. Holdings ₹${holdings.savings + holdings.fd + holdings.mutualFunds}. Loans ₹${holdings.loans}. Wellness score ${score}/100.`,
        },
      }),
  });

  const factors = [
    { label: "Savings rate", value: parts.savings, icon: PiggyBank, hint: `${(savingsRate * 100).toFixed(0)}% of income` },
    { label: "Emergency fund", value: parts.emergency, icon: ShieldCheck, hint: `${emergencyMonths.toFixed(1)} months covered` },
    { label: "Debt health", value: parts.debt, icon: Wallet, hint: `${(debtRatio * 100).toFixed(0)}% debt ratio` },
    { label: "Diversification", value: parts.diversification, icon: TrendingUp, hint: `Across ${holdings ? 6 : 0} categories` },
    { label: "Investment discipline", value: parts.investment, icon: TrendingUp, hint: "FD + MF + RD + Bonds" },
  ];

  const risk = score >= 75 ? "Low" : score >= 60 ? "Moderate" : "High";

  return (
    <div>
      <PageHeader title="Financial Wellness" description="A holistic view of your money health." icon={HeartPulse} />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="glass rounded-2xl p-6 flex flex-col items-center md:col-span-1">
          <WellnessGauge score={score} size={220} />
          <div className="mt-4 text-center">
            <div className="text-sm text-muted-foreground">Risk level</div>
            <div className={`text-lg font-semibold ${score >= 75 ? "text-success" : score >= 60 ? "text-warning" : "text-destructive"}`}>{risk}</div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 md:col-span-2">
          <div className="text-sm font-semibold mb-4">Score breakdown</div>
          <div className="space-y-4">
            {factors.map((f) => (
              <div key={f.label}>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <f.icon className="size-4 text-primary" /> {f.label}
                    <span className="text-xs text-muted-foreground">· {f.hint}</span>
                  </div>
                  <span className="font-semibold money">{Math.round(f.value)}</span>
                </div>
                <Progress value={f.value} className="mt-1.5 h-2" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 glass rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <div className="text-sm font-semibold">Sakhi's assessment</div>
          </div>
          <Button onClick={() => m.mutate()} disabled={m.isPending} size="sm">
            {m.isPending ? "Analysing…" : m.data ? "Regenerate" : "Generate insight"}
          </Button>
        </div>
        <div className="mt-4 min-h-[80px] text-sm">
          {m.data ? (
            <div className="prose prose-sm max-w-none">
              <ReactMarkdown>{m.data.text}</ReactMarkdown>
            </div>
          ) : (
            <div className="text-muted-foreground">Tap "Generate insight" to get a personalised assessment from Sakhi AI.</div>
          )}
        </div>
      </div>
    </div>
  );
}
