import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// Cache resolved names to avoid repeated queries
const nameCache = new Map<string, string | null>();

/**
 * Resolves a user ID (owner_id) to their primary .kas domain name.
 * Returns the shortest owned domain, or null if none found.
 */
export function useKasName(userId: string | null | undefined): {
  kasName: string | null;
  loading: boolean;
} {
  const [kasName, setKasName] = useState<string | null>(
    userId ? nameCache.get(userId) ?? null : null
  );
  const [loading, setLoading] = useState(!nameCache.has(userId ?? ""));

  useEffect(() => {
    if (!userId) {
      setKasName(null);
      setLoading(false);
      return;
    }

    if (nameCache.has(userId)) {
      setKasName(nameCache.get(userId)!);
      setLoading(false);
      return;
    }

    let cancelled = false;

    const resolve = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("domains")
        .select("name")
        .eq("owner_id", userId)
        .order("length", { ascending: true })
        .limit(1);

      if (cancelled) return;

      const name = data?.[0]?.name ?? null;
      nameCache.set(userId, name);
      setKasName(name);
      setLoading(false);
    };

    resolve();
    return () => { cancelled = true; };
  }, [userId]);

  return { kasName, loading };
}

/**
 * Batch-resolve multiple user IDs to .kas names.
 * Returns a map of userId -> kasName.
 */
export function useKasNames(userIds: string[]): {
  names: Map<string, string>;
  loading: boolean;
} {
  const [names, setNames] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const uniqueIds = [...new Set(userIds.filter(Boolean))];
    if (uniqueIds.length === 0) return;

    // Check which IDs we already have cached
    const uncached = uniqueIds.filter((id) => !nameCache.has(id));
    const cached = new Map<string, string>();
    uniqueIds.forEach((id) => {
      const val = nameCache.get(id);
      if (val) cached.set(id, val);
    });

    if (uncached.length === 0) {
      setNames(cached);
      return;
    }

    let cancelled = false;

    const resolve = async () => {
      setLoading(true);

      // Fetch all domains owned by these users, pick shortest per owner
      const { data } = await supabase
        .from("domains")
        .select("name, owner_id, length")
        .in("owner_id", uncached)
        .order("length", { ascending: true });

      if (cancelled) return;

      const result = new Map(cached);
      const seen = new Set<string>();

      (data || []).forEach((d) => {
        if (!seen.has(d.owner_id)) {
          seen.add(d.owner_id);
          nameCache.set(d.owner_id, d.name);
          result.set(d.owner_id, d.name);
        }
      });

      // Mark users with no domains
      uncached.forEach((id) => {
        if (!seen.has(id)) nameCache.set(id, null);
      });

      setNames(result);
      setLoading(false);
    };

    resolve();
    return () => { cancelled = true; };
  }, [userIds.join(",")]);

  return { names, loading };
}
