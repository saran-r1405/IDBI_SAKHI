import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Bell, Plus, Trash2, Check, CreditCard, Landmark, ShieldCheck, PiggyBank, TrendingUp } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { formatINR } from "@/lib/mock-data";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/reminders")({
  head: () => ({ meta: [{ title: "Smart Reminders — Sakhi AI" }] }),
  component: RemindersPage,
});

const types: Record<string, { icon: any; label: string; color: string }> = {
  emi: { icon: Landmark, label: "EMI Due", color: "text-destructive" },
  credit: { icon: CreditCard, label: "Credit Card", color: "text-warning" },
  insurance: { icon: ShieldCheck, label: "Insurance", color: "text-primary" },
  fd: { icon: PiggyBank, label: "FD Maturity", color: "text-success" },
  investment: { icon: TrendingUp, label: "Investment", color: "text-gold" },
};

function RemindersPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const list = useQuery({
    queryKey: ["reminders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("reminders").select("*").order("due_date");
      if (error) throw error;
      return data ?? [];
    },
  });
  const add = useMutation({
    mutationFn: async (p: any) => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase.from("reminders").insert({ ...p, user_id: u.user!.id });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["reminders"] }); setOpen(false); toast.success("Reminder added"); },
    onError: (e: any) => toast.error(e.message),
  });
  const toggle = useMutation({
    mutationFn: async ({ id, done }: { id: string; done: boolean }) => {
      const { error } = await supabase.from("reminders").update({ done }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reminders"] }),
  });
  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("reminders").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reminders"] }),
  });

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-3">
        <PageHeader title="Smart Reminders" description="Never miss an EMI, renewal or opportunity." icon={Bell} />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="size-4" /> New</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Schedule a reminder</DialogTitle></DialogHeader>
            <ReminderForm onSubmit={(p) => add.mutate(p)} pending={add.isPending} />
          </DialogContent>
        </Dialog>
      </div>

      {list.isLoading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : list.data?.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center">
          <Bell className="mx-auto size-10 text-primary" />
          <div className="mt-3 font-semibold">No reminders yet</div>
          <div className="text-sm text-muted-foreground">Add EMIs, credit card dues, insurance renewals, and FD maturities.</div>
        </div>
      ) : (
        <div className="space-y-2">
          {list.data?.map((r: any) => {
            const T = types[r.type] ?? types.investment;
            return (
              <div key={r.id} className={`glass rounded-2xl p-4 flex items-center gap-3 ${r.done ? "opacity-50" : ""}`}>
                <div className={`grid size-10 place-items-center rounded-xl bg-secondary ${T.color}`}><T.icon className="size-5" /></div>
                <div className="flex-1 min-w-0">
                  <div className={`font-medium ${r.done ? "line-through" : ""}`}>{r.title}</div>
                  <div className="text-xs text-muted-foreground">{T.label} · due {r.due_date}{r.amount ? ` · ${formatINR(Number(r.amount))}` : ""}</div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => toggle.mutate({ id: r.id, done: !r.done })} aria-label="Toggle"><Check className={`size-4 ${r.done ? "text-success" : ""}`} /></Button>
                <Button variant="ghost" size="icon" onClick={() => del.mutate(r.id)} aria-label="Delete"><Trash2 className="size-4" /></Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ReminderForm({ onSubmit, pending }: { onSubmit: (p: any) => void; pending: boolean }) {
  const [type, setType] = useState("emi");
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [amount, setAmount] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit({ type, title, due_date: due, amount: amount ? Number(amount) : null }); }} className="space-y-3">
      <div>
        <Label>Type</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>{Object.entries(types).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div><Label>Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Home loan EMI" /></div>
      <div className="grid grid-cols-2 gap-2">
        <div><Label>Due date</Label><Input type="date" value={due} onChange={(e) => setDue(e.target.value)} required /></div>
        <div><Label>Amount ₹</Label><Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
      </div>
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "Saving…" : "Schedule reminder"}</Button>
    </form>
  );
}
