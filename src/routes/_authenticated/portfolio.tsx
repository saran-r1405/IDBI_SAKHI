import { createFileRoute } from "@tanstack/react-router";
import { PieChart, Pie, ResponsiveContainer, Cell, Tooltip, RadialBarChart, RadialBar } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { allocation, formatINR, holdings } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/portfolio")({
  head: () => ({ meta: [{ title: "Portfolio — Sakhi AI" }] }),
  component: Portfolio,
});

const risk = [
  { name: "Low risk", value: 60, fill: "#00843D" },
  { name: "Moderate", value: 30, fill: "#ca8a04" },
  { name: "High", value: 10, fill: "#dc2626" },
];

function Portfolio() {
  const total = allocation.reduce((s, a) => s + a.value, 0);
  return (
    <div>
      <PageHeader title="Investment Portfolio" description="Your assets, allocation and risk profile." icon={PieIcon} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="glass rounded-2xl p-6">
          <div className="text-sm font-semibold">Asset Allocation</div>
          <div className="mt-2 text-xs text-muted-foreground">Total {formatINR(total)}</div>
          <div className="mt-3 h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={allocation} innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={2}>
                  {allocation.map((a, i) => <Cell key={i} fill={a.color} />)}
                </Pie>
                <Tooltip formatter={(v: number) => formatINR(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="text-sm font-semibold">Risk Distribution</div>
          <div className="mt-3 h-64">
            <ResponsiveContainer>
              <RadialBarChart innerRadius="30%" outerRadius="100%" data={risk} startAngle={90} endAngle={-270}>
                <RadialBar background dataKey="value" cornerRadius={8} />
                <Tooltip />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
            {risk.map((r) => (
              <div key={r.name} className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: r.fill }} /> {r.name} · {r.value}%
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-2">
        {allocation.map((a) => (
          <div key={a.name} className="glass rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="size-3 rounded-full" style={{ background: a.color }} />
              <div>
                <div className="font-medium">{a.name}</div>
                <div className="text-xs text-muted-foreground">{((a.value / total) * 100).toFixed(1)}% of portfolio</div>
              </div>
            </div>
            <div className="font-bold money">{formatINR(a.value)}</div>
          </div>
        ))}
        <div className="glass rounded-2xl p-4 flex items-center justify-between border-destructive/30">
          <div>
            <div className="font-medium">Loans (liability)</div>
            <div className="text-xs text-muted-foreground">Reduces net worth</div>
          </div>
          <div className="font-bold money text-destructive">- {formatINR(holdings.loans)}</div>
        </div>
      </div>
    </div>
  );
}
