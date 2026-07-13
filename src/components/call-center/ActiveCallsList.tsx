import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mic, PhoneOff, Phone } from "lucide-react";

const activeCalls = [
  {
    id: "CALL-1029",
    customer: "Amit Patel",
    purpose: "FD Recommendation",
    duration: "01:24",
    status: "In Progress",
    sentiment: "Positive",
  },
  {
    id: "CALL-1030",
    customer: "Sneha Gupta",
    purpose: "Welfare Scheme - APY",
    duration: "00:45",
    status: "In Progress",
    sentiment: "Neutral",
  }
];

export function ActiveCallsList() {
  return (
    <div className="rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Call ID</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Purpose</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Sentiment</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {activeCalls.map((call) => (
            <TableRow key={call.id}>
              <TableCell className="font-medium">{call.id}</TableCell>
              <TableCell>{call.customer}</TableCell>
              <TableCell>{call.purpose}</TableCell>
              <TableCell className="font-mono">{call.duration}</TableCell>
              <TableCell>
                <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mr-1.5 inline-block"></span>
                  {call.status}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={call.sentiment === "Positive" ? "default" : "secondary"}>
                  {call.sentiment}
                </Badge>
              </TableCell>
              <TableCell className="text-right space-x-2">
                <Button size="icon" variant="outline" className="h-8 w-8 text-blue-600" title="Listen In">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="outline" className="h-8 w-8 text-primary" title="AI Intervention">
                  <Mic className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="outline" className="h-8 w-8 text-destructive" title="Terminate">
                  <PhoneOff className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {activeCalls.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                No active calls right now.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
