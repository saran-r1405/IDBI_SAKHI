import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useAgentRecommendations(type: "policy" | "fd" | "scheme") {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        const table = `${type}_recommendations`;
        const { data, error } = await supabase
          .from(table)
          .select("*")
          .order("created_at", { ascending: false });

        if (!error && data) {
          setRecommendations(data);
        }
      } catch (err) {
        console.error(`Error fetching ${type} recommendations`, err);
      } finally {
        setLoading(false);
      }
    }

    fetchRecommendations();
  }, [type]);

  return { recommendations, loading };
}
