import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Wallet, PiggyBank, TrendingUp, CreditCard, ArrowUpRight, ArrowDownRight, Sparkles, Phone, PhoneForwarded, X, Check } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, BarChart, Bar } from "recharts";
import { PageHeader } from "@/components/app-shell";
import { customer, holdings, totalWealth, monthlySpending, wealthGrowth, allocation, spending, computeWellnessScore, formatINR } from "@/lib/mock-data";
import { WellnessGauge } from "@/components/wellness-gauge";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { CallRequestModal } from "@/components/call-request-modal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — IDBI Sakhi AI" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = Route.useRouteContext();
  const [isCallModalOpen, setCallModalOpen] = useState(false);
  const [permissionVisible, setPermissionVisible] = useState(true);

  const { score } = computeWellnessScore();
  const stats = [
    { label: "Total Wealth", value: totalWealth, icon: Wallet, tone: "primary", delta: "+4.2%" },
    { label: "Savings", value: holdings.savings, icon: PiggyBank, tone: "success", delta: "+1.8%" },
    { label: "Investments", value: holdings.mutualFunds + holdings.fd + holdings.rd + holdings.bonds, icon: TrendingUp, tone: "gold", delta: "+3.6%" },
    { label: "Loans", value: holdings.loans, icon: CreditCard, tone: "muted", delta: "-1.2%", down: true },
  ];

  const userName = user?.user_metadata?.full_name || "Customer";
  const fakeAccountNo = "IDBI **** 4821";

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm text-muted-foreground">Welcome back</div>
          <h1 className="text-3xl font-bold">{userName} <span className="text-lg font-normal text-muted-foreground">· {fakeAccountNo}</span></h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full shadow-sm gap-2" onClick={() => setCallModalOpen(true)}>
            <Phone className="size-4" /> Request Call
          </Button>
          <Link to="/sakhi" preload="intent" className="inline-flex items-center gap-2 rounded-full brand-gradient px-4 py-2 text-sm font-medium text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95">
            <Sparkles className="size-4" /> Ask Sakhi AI
          </Link>
        </div>
      </div>

      {permissionVisible && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="mb-6 rounded-2xl border border-primary/20 bg-primary/5 p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/20 text-primary">
              <PhoneForwarded className="size-5" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Incoming Call Request from Sakhi AI</h3>
              <p className="text-sm text-muted-foreground">
                Sakhi AI would like to discuss your upcoming Home Loan EMI and potential tax savings.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={() => setPermissionVisible(false)}>
              <X className="size-4 mr-1" /> Decline
            </Button>
            <Button size="sm" variant="secondary" onClick={() => { setPermissionVisible(false); setCallModalOpen(true); }}>
              Schedule
            </Button>
            <Button size="sm" className="brand-gradient border-0 text-white" onClick={() => { setPermissionVisible(false); setCallModalOpen(true); }}>
              <Check className="size-4 mr-1" /> Accept
            </Button>
          </div>
        </motion.div>
      )}

      <div className="grid gap-4 md:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl p-5"
          >
            <div className="flex items-center justify-between">
              <div className={`grid size-10 place-items-center rounded-xl bg-primary/10 text-primary`}>
                <s.icon className="size-5" />
              </div>
              <div className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${s.down ? "bg-success/10 text-success" : "bg-success/10 text-success"}`}>
                {s.down ? <ArrowDownRight className="size-3" /> : <ArrowUpRight className="size-3" />} {s.delta}
              </div>
            </div>
            <div className="mt-4 text-sm text-muted-foreground">{s.label}</div>
            <div className="mt-1 text-2xl font-bold money">{formatINR(s.value)}</div>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="glass rounded-2xl p-5 md:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground">Wealth Growth</div>
              <div className="mt-1 text-lg font-semibold">Last 6 months</div>
            </div>
            <div className="text-sm text-success font-medium">+25% YTD</div>
          </div>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={wealthGrowth}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00843D" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#00843D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => formatINR(v)} contentStyle={{ borderRadius: 12, border: "1px solid var(--border)" }} />
                <Area type="monotone" dataKey="value" stroke="#00843D" strokeWidth={2.5} fill="url(#g1)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="text-sm text-muted-foreground">Financial Wellness</div>
          <div className="mt-2 flex flex-col items-center">
            <WellnessGauge score={score} size={160} />
            <Link to="/wellness" className="mt-3 text-sm font-medium text-primary hover:underline">
              See breakdown →
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Spending this month</div>
            <div className="text-sm text-muted-foreground money">{formatINR(monthlySpending)}</div>
          </div>
          <div className="mt-3 h-56">
            <ResponsiveContainer>
              <BarChart data={spending}>
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} interval={0} angle={-20} textAnchor="end" height={60} />
                <YAxis hide />
                <Tooltip formatter={(v: number) => formatINR(v)} contentStyle={{ borderRadius: 12 }} />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {spending.map((s, i) => <Cell key={i} fill={s.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="text-sm font-semibold">Investment Allocation</div>
          <div className="mt-3 flex items-center gap-4">
            <div className="h-48 w-48">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={allocation} innerRadius={45} outerRadius={80} dataKey="value" paddingAngle={2}>
                    {allocation.map((a, i) => <Cell key={i} fill={a.color} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatINR(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-1.5">
              {allocation.map((a) => (
                <div key={a.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ background: a.color }} />
                    <span>{a.name}</span>
                  </div>
                  <span className="money font-medium">{formatINR(a.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      <CallRequestModal 
        open={isCallModalOpen} 
        onOpenChange={setCallModalOpen} 
        userId={user?.id || ""} 
      />
    </div>
  );
}
