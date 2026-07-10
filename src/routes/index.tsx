import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Sparkles, Wallet, Bot, LineChart, Languages } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "IDBI Sakhi AI — Meet your personal AI wealth advisor" },
      {
        name: "description",
        content:
          "An avatar-based multilingual AI assistant for IDBI Bank. Track wealth, invest smarter, plan goals — in your language.",
      },
    ],
  }),
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/dashboard" });
  },
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-dvh bg-gradient-to-br from-background via-accent/40 to-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="grid size-9 place-items-center rounded-xl brand-gradient text-primary-foreground font-bold">
            श
          </div>
          <div>
            <div className="text-sm font-bold leading-tight">IDBI Sakhi AI</div>
            <div className="text-xs text-muted-foreground leading-tight">Personal Wealth Advisor</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/auth" className="text-sm font-medium hover:text-primary">
            Sign in
          </Link>
          <Button asChild size="sm">
            <Link to="/auth">
              Get started <ArrowRight className="ml-1 size-4" />
            </Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pt-12 pb-20 md:pt-20 md:pb-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="grid gap-12 md:grid-cols-2 md:items-center"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="size-3.5" /> Built for the IDBI Banking App
            </div>
            <h1 className="mt-5 text-4xl font-bold leading-tight md:text-6xl">
              Your <span className="text-primary">wealth</span>.<br />
              In your <span className="text-primary">language</span>.
            </h1>
            <p className="mt-5 max-w-lg text-muted-foreground md:text-lg">
              Meet Sakhi — a multilingual AI wealth advisor that understands your spending,
              recommends smart investments, and coaches your financial wellness. From savings
              to SIPs, in Hindi, Tamil, Telugu, Kannada or English.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link to="/auth">
                  Open my dashboard <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="size-4 text-primary" /> Bank-grade privacy
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative"
          >
            <div className="glass rounded-3xl p-6">
              <div className="flex items-center gap-3">
                <SakhiOrb />
                <div>
                  <div className="text-sm font-semibold">Sakhi AI</div>
                  <div className="text-xs text-muted-foreground">Online · English</div>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                <ChatBubble side="left">
                  Namaste Rajesh! Your wellness score improved to <b>72</b> this month. Shall
                  I show your top saving opportunity?
                </ChatBubble>
                <ChatBubble side="right">Yes, and can you suggest an SIP?</ChatBubble>
                <ChatBubble side="left">
                  You spent 18% more on dining. A ₹5,000/month SIP in a large-cap fund could
                  grow to ~₹11.6L in 10 years. Want me to set it up?
                </ChatBubble>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <div className="mt-24 grid gap-6 md:grid-cols-4">
          {[
            { icon: Wallet, title: "Wealth at a glance", desc: "Savings, FD, MF, loans — unified." },
            { icon: Bot, title: "AI Avatar", desc: "Chat & voice in 5 Indian languages." },
            { icon: LineChart, title: "Wellness Score", desc: "0–100, personalised & explained." },
            { icon: Languages, title: "Accessible", desc: "Larger text, voice, one-tap actions." },
          ].map((f) => (
            <div key={f.title} className="glass rounded-2xl p-5">
              <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="size-5" />
              </div>
              <div className="mt-4 font-semibold">{f.title}</div>
              <div className="mt-1 text-sm text-muted-foreground">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ChatBubble({ side, children }: { side: "left" | "right"; children: React.ReactNode }) {
  return (
    <div className={side === "left" ? "flex justify-start" : "flex justify-end"}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
          side === "left"
            ? "bg-secondary text-secondary-foreground rounded-tl-sm"
            : "bg-primary text-primary-foreground rounded-tr-sm"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function SakhiOrb() {
  return (
    <motion.div
      animate={{ scale: [1, 1.05, 1] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      className="grid size-12 place-items-center rounded-full wealth-gradient text-white font-bold shadow-lg"
    >
      <span className="text-lg">श</span>
    </motion.div>
  );
}
