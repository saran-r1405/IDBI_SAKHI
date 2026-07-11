import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Headphones, PhoneCall, PhoneMissed, PhoneIncoming, Smile, Target } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/call-center")({
  head: () => ({ meta: [{ title: "Call Center — IDBI Sakhi AI" }] }),
  component: CallCenterPage,
});

type Call = {
  id: string;
  purpose: string;
  status: string;
  scheduled_at: string;
  duration_seconds: number | null;
  sentiment: string | null;
  summary: string | null;
  next_followup: string | null;
  language: string;
};

const kpis = [
  { label: "Active Calls", value: 1, icon: PhoneCall, tone: "text-primary" },
  { label: "Scheduled", value: 5, icon: PhoneIncoming, tone: "text-sky-600" },
  { label: "Missed", value: 2, icon: PhoneMissed, tone: "text-destructive" },
  { label: "Positive Sentiment", value: "82%", icon: Smile, tone: "text-emerald-600" },
  { label: "Recommendation Success", value: "64%", icon: Target, tone: "text-fuchsia-600" },
];

function CallCenterPage() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("voice_calls")
        .select("*")
        .order("scheduled_at", { ascending: false })
        .limit(50);
      setCalls((data as Call[]) ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <div>
      <PageHeader
        title="Call Center Dashboard"
        description="Live AI voice operations across your customer base"
        icon={Headphones}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {kpis.map((k) => (
          <div key={k.label} className="glass rounded-2xl p-4">
            <k.icon className={`size-5 ${k.tone}`} />
            <div className="mt-2 text-2xl font-bold">{k.value}</div>
            <div className="text-xs text-muted-foreground">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="glass mt-6 rounded-3xl p-6">
        <h2 className="font-bold text-lg mb-4">Call History</h2>
        {loading ? (
          <div className="text-sm text-muted-foreground">Loading…</div>
        ) : calls.length === 0 ? (
          <div className="text-sm text-muted-foreground">No calls yet. Place one from the Voice RM page.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th className="py-2 pr-3">When</th>
                  <th className="py-2 pr-3">Purpose</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Sentiment</th>
                  <th className="py-2 pr-3">Language</th>
                  <th className="py-2 pr-3">Duration</th>
                  <th className="py-2 pr-3">Follow-up</th>
                </tr>
              </thead>
              <tbody>
                {calls.map((c) => (
                  <tr key={c.id} className="border-t">
                    <td className="py-2 pr-3 whitespace-nowrap">{new Date(c.scheduled_at).toLocaleString()}</td>
                    <td className="py-2 pr-3 font-medium">{c.purpose}</td>
                    <td className="py-2 pr-3"><Badge variant="outline">{c.status}</Badge></td>
                    <td className="py-2 pr-3">
                      {c.sentiment ? <Badge className="bg-emerald-600 hover:bg-emerald-600">{c.sentiment}</Badge> : "—"}
                    </td>
                    <td className="py-2 pr-3 uppercase text-xs">{c.language}</td>
                    <td className="py-2 pr-3">{c.duration_seconds ? `${c.duration_seconds}s` : "—"}</td>
                    <td className="py-2 pr-3">{c.next_followup ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
