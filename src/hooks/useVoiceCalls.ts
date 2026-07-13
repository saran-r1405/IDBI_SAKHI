import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useVoiceCalls() {
  const [calls, setCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCalls() {
      try {
        const { data, error } = await supabase
          .from("voice_calls")
          .select("*")
          .order("created_at", { ascending: false });

        if (!error && data) {
          setCalls(data);
        }
      } catch (err) {
        console.error("Error fetching voice calls", err);
      } finally {
        setLoading(false);
      }
    }

    fetchCalls();
  }, []);

  return { calls, loading };
}
