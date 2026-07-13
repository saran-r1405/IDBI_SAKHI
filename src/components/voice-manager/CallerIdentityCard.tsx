import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Phone, ShieldCheck, Clock } from "lucide-react";

interface CallerIdentityCardProps {
  purpose: string;
  duration: string;
  status?: string;
  customerName?: string;
}

export function CallerIdentityCard({
  purpose,
  duration,
  status = "Verified Bank Call",
  customerName = "Customer",
}: CallerIdentityCardProps) {
  return (
    <Card className="w-full max-w-sm border-2 border-primary/20 shadow-md bg-gradient-to-br from-background to-secondary/10">
      <CardHeader className="flex flex-row items-center gap-4 pb-2 border-b border-primary/10">
        <div className="bg-primary/10 p-3 rounded-full flex-shrink-0">
          <Phone className="h-6 w-6 text-primary" />
        </div>
        <div className="flex flex-col">
          <CardTitle className="text-lg font-bold leading-tight">
            IDBI Sakhi AI
          </CardTitle>
          <span className="text-sm text-muted-foreground font-medium">
            Relationship Manager
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-4 grid gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-green-500" />
          <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-100 border-green-200">
            {status}
          </Badge>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm mt-2">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground">Calling:</span>
            <span className="font-medium">{customerName}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground">Purpose:</span>
            <span className="font-medium truncate" title={purpose}>{purpose}</span>
          </div>
          <div className="flex flex-col gap-1 col-span-2">
            <span className="text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Est. Duration:
            </span>
            <span className="font-medium">{duration}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
