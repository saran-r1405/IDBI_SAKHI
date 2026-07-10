import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { ArrowUp, ArrowDown, Sparkles, ChartLine } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { generateInsight } from "@/lib/ai.functions";
import { spending, monthlySpending, formatINR } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/spending")({
  head: () => ({ meta: [{ title: "Spending Insights — Sakhi AI" }] }),
  component: SpendingPage,
});

function SpendingPage() {
  const fn = useServerFn(generateInsight);
  const m = useMutation({
    mutationFn: () =>
      fn({
        data: {
          kind: "spending",
          context: `Monthly spending vs last month: ${spending.map((s) => `${s.category} ₹${s.amount} (was ₹${s.prev})`).join(", ")}. Total ₹${monthlySpending}.`,
        },
      }),
  });

  return (
    <div>
      <PageHeader title="Spending Insights" description="Where your money goes, month over month." icon={ChartLine} />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="glass rounded-2xl p-5">
          <div className="text-sm text-muted-foreground">This month</div>
          <div className="mt-1 text-3xl font-bold money">{formatINR(monthlySpending)}</div>
          <div className="mt-1 text-xs text-warning">+12% vs last month</div>
        </div>
        <div className="glass rounded-2xl p-5 md:col-span-2">
          <div className="text-sm font-semibold">By category</div>
          <div className="mt-3 h-40">
            <ResponsiveContainer>
              <BarChart data={spending} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="category" type="category" width={110} tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Bar dataKey="amount" radius={[0, 8, 8, 0]}>
                  {spending.map((s, i) => <Cell key={i} fill={s.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        {spending.map((s) => {
          const diff = s.amount - s.prev;
          const pct = ((diff / s.prev) * 100).toFixed(0);
          const up = diff > 0;
          return (
            <div key={s.category} className="glass rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="size-2.5 rounded-full" style={{ background: s.color }} />
                <div>
                  <div className="font-medium">{s.category}</div>
                  <div className="text-xs text-muted-foreground">Last month {formatINR(s.prev)}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold money">{formatINR(s.amount)}</div>
                <div className={`inline-flex items-center gap-1 text-xs font-medium ${up ? "text-destructive" : "text-success"}`}>
                  {up ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />}{pct}%
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 glass rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2"><Sparkles className="size-4 text-primary" /><div className="text-sm font-semibold">AI insight</div></div>
          <Button size="sm" onClick={() => m.mutate()} disabled={m.isPending}>
            {m.isPending ? "Analysing…" : m.data ? "Regenerate" : "Generate"}
          </Button>
        </div>
        <div className="mt-4 text-sm min-h-[70px]">
          {m.data ? <div className="prose prose-sm max-w-none"><ReactMarkdown>{m.data.text}</ReactMarkdown></div> : <div className="text-muted-foreground">Tap Generate for a personalised spending insight.</div>}
        </div>
      </div>
    </div>
  );
}
