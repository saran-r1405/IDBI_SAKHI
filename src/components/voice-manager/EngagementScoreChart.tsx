import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MessageSquare, Phone, Smartphone, Mail } from "lucide-react";

export function EngagementScoreChart() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Customer Engagement</CardTitle>
        <CardDescription>AI-learned communication behavior</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-sm font-medium">Average Score</span>
            <div className="text-3xl font-bold text-primary">84/100</div>
          </div>
          <div className="h-16 w-16 rounded-full border-4 border-primary/20 flex items-center justify-center bg-primary/5">
            <span className="text-lg font-bold text-primary">High</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-blue-500" />
                <span>Voice Calls</span>
              </div>
              <span className="font-medium">45%</span>
            </div>
            <Progress value={45} className="bg-blue-100" indicatorClassName="bg-blue-500" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-green-500" />
                <span>App Notifications</span>
              </div>
              <span className="font-medium">35%</span>
            </div>
            <Progress value={35} className="bg-green-100" indicatorClassName="bg-green-500" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-purple-500" />
                <span>SMS</span>
              </div>
              <span className="font-medium">15%</span>
            </div>
            <Progress value={15} className="bg-purple-100" indicatorClassName="bg-purple-500" />
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-orange-500" />
                <span>Email</span>
              </div>
              <span className="font-medium">5%</span>
            </div>
            <Progress value={5} className="bg-orange-100" indicatorClassName="bg-orange-500" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
