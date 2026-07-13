import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface CallRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  defaultPurpose?: string;
}

export function CallRequestModal({ open, onOpenChange, userId, defaultPurpose }: CallRequestModalProps) {
  const [phone, setPhone] = useState("");
  const [purpose, setPurpose] = useState(defaultPurpose || "General Inquiry");
  const [timePref, setTimePref] = useState("now");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) {
      toast.error("Please enter a valid phone number");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from("call_requests").insert({
        customer_id: userId,
        phone_number: phone,
        purpose: purpose,
        status: timePref === "now" ? "Pending (Immediate)" : "Scheduled",
      });

      if (error) throw error;
      
      toast.success(
        timePref === "now" 
          ? "Call requested! Sakhi AI will call you shortly." 
          : "Call scheduled successfully!"
      );
      onOpenChange(false);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to request call.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Request a Call from Sakhi AI</DialogTitle>
          <DialogDescription>
            Provide your details below and our AI Relationship Manager will call you.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input 
              id="phone" 
              placeholder="+91 98765 43210" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="purpose">Call Purpose</Label>
            <Input 
              id="purpose" 
              placeholder="e.g. Investment Advice, FD Enquiry" 
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="time">Preferred Time</Label>
            <Select value={timePref} onValueChange={setTimePref}>
              <SelectTrigger id="time">
                <SelectValue placeholder="Select a time" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="now">Call me right now</SelectItem>
                <SelectItem value="later">Schedule for later</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Requesting..." : "Confirm Request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
