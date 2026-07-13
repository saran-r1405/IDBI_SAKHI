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
import { PhoneForwarded } from "lucide-react";

const mockReminders = [
  {
    id: "1",
    customer: "Suresh Menon",
    type: "EMI Due",
    amount: "₹8,500",
    dueIn: "3 Days",
    status: "Ignored Notification",
  },
  {
    id: "2",
    customer: "Anita Sharma",
    type: "FD Maturity",
    amount: "₹1,50,000",
    dueIn: "Today",
    status: "Call Scheduled",
  },
  {
    id: "3",
    customer: "Vikram Singh",
    type: "Credit Card Bill",
    amount: "₹24,300",
    dueIn: "1 Day",
    status: "Pending Notification",
  },
];

export function ReminderFlowTable() {
  return (
    <div className="rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Due In</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {mockReminders.map((reminder) => (
            <TableRow key={reminder.id}>
              <TableCell className="font-medium">{reminder.customer}</TableCell>
              <TableCell>{reminder.type}</TableCell>
              <TableCell>{reminder.amount}</TableCell>
              <TableCell>{reminder.dueIn}</TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={
                    reminder.status === "Ignored Notification"
                      ? "text-red-500 border-red-200 bg-red-50"
                      : reminder.status === "Call Scheduled"
                      ? "text-blue-500 border-blue-200 bg-blue-50"
                      : "text-orange-500 border-orange-200 bg-orange-50"
                  }
                >
                  {reminder.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button size="sm" variant="secondary" className="gap-2 text-xs">
                  <PhoneForwarded className="h-3 w-3" />
                  {reminder.status === "Call Scheduled" ? "Join Call" : "Initiate Call"}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
