import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Target, Plus, Trash2, GraduationCap, Home, Car, Palmtree } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { formatINR } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/goals")({
  head: () => ({ meta: [{ title: "Goal Planner — Sakhi AI" }] }),
  component: GoalsPage,
});

const types: Record<string, { icon: any; label: string }> = {
  retirement: { icon: Palmtree, label: "Retirement" },
  education: { icon: GraduationCap, label: "Education" },
  home: { icon: Home, label: "Home" },
  vehicle: { icon: Car, label: "Vehicle" },
};

function GoalsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const goals = useQuery({
    queryKey: ["goals"],
    queryFn: async () => {
      const { data, error } = await supabase.from("goals").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const add = useMutation({
    mutationFn: async (payload: any) => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase.from("goals").insert({ ...payload, user_id: u.user!.id });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["goals"] });
      setOpen(false);
      toast.success("Goal added");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("goals").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["goals"] }),
  });

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-3">
        <PageHeader title="Goal Planner" description="Turn dreams into monthly SIPs." icon={Target} />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="size-4" /> New goal</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create a goal</DialogTitle></DialogHeader>
            <GoalForm onSubmit={(p) => add.mutate(p)} pending={add.isPending} />
          </DialogContent>
        </Dialog>
      </div>

      {goals.isLoading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : goals.data?.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center">
          <Target className="mx-auto size-10 text-primary" />
          <div className="mt-3 font-semibold">No goals yet</div>
          <div className="text-sm text-muted-foreground">Create your first financial goal to see monthly investment suggestions.</div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {goals.data?.map((g: any) => {
            const T = types[g.type] ?? types.retirement;
            const pct = Math.min(100, (Number(g.current_amount) / Number(g.target_amount)) * 100);
            const months = g.target_date ? Math.max(1, Math.round((new Date(g.target_date).getTime() - Date.now()) / (1000 * 3600 * 24 * 30))) : 60;
            const needed = Math.max(0, Number(g.target_amount) - Number(g.current_amount));
            // rough SIP assuming 12% annual
            const r = 0.12 / 12;
            const sip = needed / (((Math.pow(1 + r, months) - 1) / r) * (1 + r));
            return (
              <div key={g.id} className="glass rounded-2xl p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><T.icon className="size-5" /></div>
                    <div>
                      <div className="font-semibold">{g.title}</div>
                      <div className="text-xs text-muted-foreground">{T.label} · target {g.target_date ?? "no date"}</div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => del.mutate(g.id)} aria-label="Delete"><Trash2 className="size-4" /></Button>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div className="text-lg font-bold money">{formatINR(Number(g.current_amount))}</div>
                  <div className="text-xs text-muted-foreground">of {formatINR(Number(g.target_amount))}</div>
                </div>
                <Progress value={pct} className="mt-2 h-2" />
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-secondary/60 p-2.5">
                    <div className="text-muted-foreground">Suggested SIP</div>
                    <div className="font-bold money">{formatINR(Math.round(sip))} /mo</div>
                  </div>
                  <div className="rounded-lg bg-secondary/60 p-2.5">
                    <div className="text-muted-foreground">Timeline</div>
                    <div className="font-bold">{months} months</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function GoalForm({ onSubmit, pending }: { onSubmit: (p: any) => void; pending: boolean }) {
  const [type, setType] = useState("retirement");
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [current, setCurrent] = useState("0");
  const [date, setDate] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ type, title, target_amount: Number(target), current_amount: Number(current), target_date: date || null });
      }}
      className="space-y-3"
    >
      <div>
        <Label>Type</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {Object.entries(types).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div><Label>Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Retire at 55" required /></div>
      <div className="grid grid-cols-2 gap-2">
        <div><Label>Target ₹</Label><Input type="number" value={target} onChange={(e) => setTarget(e.target.value)} required /></div>
        <div><Label>Current ₹</Label><Input type="number" value={current} onChange={(e) => setCurrent(e.target.value)} /></div>
      </div>
      <div><Label>Target date</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "Saving…" : "Save goal"}</Button>
    </form>
  );
}
