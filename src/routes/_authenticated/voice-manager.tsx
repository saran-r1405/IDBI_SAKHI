import { createFileRoute } from "@tanstack/react-router";
import { VoiceDashboardCards } from "@/components/voice-manager/VoiceDashboardCards";
import { ReminderFlowTable } from "@/components/voice-manager/ReminderFlowTable";
import { EngagementScoreChart } from "@/components/voice-manager/EngagementScoreChart";
import { CallerIdentityCard } from "@/components/voice-manager/CallerIdentityCard";
import { Mic } from "lucide-react";

export const Route = createFileRoute("/_authenticated/voice-manager")({
  component: VoiceManagerPage,
});

function VoiceManagerPage() {
  const { user } = Route.useRouteContext();
  const userName = user?.user_metadata?.full_name || "Customer";

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Mic className="h-8 w-8 text-primary" />
            Voice Relationship Manager
          </h2>
          <p className="text-muted-foreground">
            Manage AI phone calling assistant and monitor customer interactions.
          </p>
        </div>
      </div>

      <VoiceDashboardCards />

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-1 lg:col-span-4">
          <h3 className="text-xl font-bold tracking-tight mb-4">Pending Reminders</h3>
          <ReminderFlowTable />
        </div>
        
        <div className="col-span-1 lg:col-span-3 space-y-4">
          <EngagementScoreChart />
          
          <div className="mt-4">
            <h3 className="text-lg font-bold tracking-tight mb-2">Caller Identity Preview</h3>
            <CallerIdentityCard 
              customerName={userName}
              purpose="EMI Reminder - ₹8,500 due in 3 days"
              duration="2 Minutes"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
