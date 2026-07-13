import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import {
  LayoutDashboard, Bot, HeartPulse, TrendingUp, PieChart, Target, Bell, Settings, LogOut, Wallet, ChartLine, PhoneCall, Headphones,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUIStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/sakhi", label: "Sakhi AI", icon: Bot },
  { to: "/voice-manager", label: "Voice RM", icon: PhoneCall },
  { to: "/call-center", label: "Call Center", icon: Headphones },
  { to: "/wellness", label: "Wellness", icon: HeartPulse },
  { to: "/advisor", label: "Advisor", icon: TrendingUp },
  { to: "/spending", label: "Spending", icon: ChartLine },
  { to: "/portfolio", label: "Portfolio", icon: PieChart },
  { to: "/goals", label: "Goals", icon: Target },
  { to: "/reminders", label: "Reminders", icon: Bell },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const accessibility = useUIStore((s) => s.accessibility);
  useEffect(() => {
    document.documentElement.dataset.accessibility = accessibility ? "true" : "false";
  }, [accessibility]);

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-dvh bg-gradient-to-br from-background via-accent/20 to-background">
      {/* Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-card/60 backdrop-blur-xl p-4 md:flex">
        <Link to="/dashboard" className="flex items-center gap-2 px-2 py-2">
          <div className="grid size-9 place-items-center rounded-xl brand-gradient text-primary-foreground font-bold">श</div>
          <div>
            <div className="text-sm font-bold leading-tight">IDBI Sakhi AI</div>
            <div className="text-[10px] text-muted-foreground leading-tight">Wealth Advisor</div>
          </div>
        </Link>
        <nav className="mt-6 flex-1 space-y-1">
          {nav.map((i) => <NavItem key={i.to} {...i} />)}
        </nav>
        <Button variant="ghost" onClick={signOut} className="justify-start">
          <LogOut className="size-4" /> Sign out
        </Button>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b bg-card/70 backdrop-blur-xl px-4 py-3 md:hidden">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="grid size-8 place-items-center rounded-lg brand-gradient text-primary-foreground font-bold text-sm">श</div>
          <span className="text-sm font-bold">Sakhi AI</span>
        </Link>
        <Button variant="ghost" size="icon" onClick={signOut} aria-label="Sign out">
          <LogOut className="size-4" />
        </Button>
      </header>

      {/* Content */}
      <div className="pb-24 md:pb-6 md:pl-64">
        <div className="mx-auto max-w-6xl p-4 md:p-8">{children}</div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 inset-x-0 z-40 border-t bg-card/85 backdrop-blur-xl md:hidden">
        <div className="grid grid-cols-5">
          {nav.slice(0, 5).map((i) => <MobileNavItem key={i.to} {...i} />)}
        </div>
      </nav>

      {/* Floating Sakhi AI Assistant Button */}
      <Link 
        to="/sakhi"
        preload="intent"
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-50 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
        aria-label="Chat with Sakhi AI Wealth Advisor"
      >
        <Bot className="size-6 animate-pulse" />
      </Link>
    </div>
  );
}

function NavItem({ to, label, icon: Icon }: { to: string; label: string; icon: any }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const active = pathname === to;
  return (
    <Link
      to={to}
      preload="intent"
      className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
        active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-accent hover:text-foreground"
      }`}
    >
      <Icon className="size-4" /> {label}
    </Link>
  );
}

function MobileNavItem({ to, label, icon: Icon }: { to: string; label: string; icon: any }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const active = pathname === to;
  return (
    <Link
      to={to}
      preload="intent"
      className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${active ? "text-primary" : "text-muted-foreground"}`}
    >
      <Icon className="size-5" /> {label}
    </Link>
  );
}

export function PageHeader({ title, description, icon: Icon }: { title: string; description?: string; icon?: any }) {
  return (
    <div className="mb-6 flex items-start gap-3">
      {Icon && (
        <div className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" />
        </div>
      )}
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
    </div>
  );
}

export { Wallet };
