import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ActiveCallsList } from "@/components/call-center/ActiveCallsList";
import { CallSummaryModal } from "@/components/call-center/CallSummaryModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Headset, History, BarChart3 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/call-center")({
  component: CallCenterPage,
});

function CallCenterPage() {
  const [selectedCall, setSelectedCall] = useState<any>(null);

  // Mock call data for demonstration of the modal
  const mockCallData = {
    id: "CALL-1028",
    customer: "Vikram Singh",
    purpose: "Term Insurance Recommendation",
    recommendations: ["Max Life Term Plan (₹1Cr Cover)", "ICICI Pru iProtect Smart"],
    followUpDate: "Tomorrow at 10:00 AM"
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Headset className="h-8 w-8 text-primary" />
            AI Call Center Dashboard
          </h2>
          <p className="text-muted-foreground">
            Monitor live AI calls, view history, and intervene if necessary.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => setSelectedCall(mockCallData)}>
            <History className="mr-2 h-4 w-4" />
            View Last Summary
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Live Active Calls</CardTitle>
            <div className="h-4 w-4 rounded-full bg-blue-500 animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-muted-foreground">Currently in progress</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg Recommendation Success</CardTitle>
            <BarChart3 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">42%</div>
            <p className="text-xs text-muted-foreground">Accepted or Requested More Info</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg Customer Sentiment</CardTitle>
            <span className="text-lg">😊</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Positive</div>
            <p className="text-xs text-muted-foreground">Based on last 50 calls</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4 mt-8">
        <h3 className="text-xl font-bold tracking-tight">Active Calls Map</h3>
        <ActiveCallsList />
      </div>

      <CallSummaryModal 
        isOpen={!!selectedCall} 
        onClose={() => setSelectedCall(null)}
        callData={selectedCall}
      />
    </div>
  );
}
