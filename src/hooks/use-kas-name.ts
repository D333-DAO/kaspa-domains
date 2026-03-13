import { useEffect, useState } from "react";
import { getPrimaryName } from "@/lib/kns-api";

// Cache resolved names to avoid repeated API calls
const nameCache = new Map<string, string | null>();

/**
 * Resolves a wallet address to their primary .kas domain name via KNS API.
 */
export function useKasName(walletAddress: string | null | undefined): {
  kasName: string | null;
  loading: boolean;
} {
  const [kasName, setKasName] = useState<string | null>(
    walletAddress ? nameCache.get(walletAddress) ?? null : null
  );
  const [loading, setLoading] = useState(!nameCache.has(walletAddress ?? ""));

  useEffect(() => {
    if (!walletAddress) {
      setKasName(null);
      setLoading(false);
      return;
    }

    if (nameCache.has(walletAddress)) {
      setKasName(nameCache.get(walletAddress)!);
      setLoading(false);
      return;
    }

    let cancelled = false;

    const resolve = async () => {
      setLoading(true);
      try {
        const result = await getPrimaryName(walletAddress);
        if (cancelled) return;

        const name = result?.primaryName ?? result?.domain ?? result?.name ?? null;
        nameCache.set(walletAddress, name);
        setKasName(name);
      } catch {
        if (cancelled) return;
        nameCache.set(walletAddress, null);
        setKasName(null);
      }
      setLoading(false);
    };

    resolve();
    return () => { cancelled = true; };
  }, [walletAddress]);

  return { kasName, loading };
}

/**
 * Batch-resolve multiple wallet addresses to .kas names.
 */
export function useKasNames(addresses: string[]): {
  names: Map<string, string>;
  loading: boolean;
} {
  const [names, setNames] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const uniqueAddrs = [...new Set(addresses.filter(Boolean))];
    if (uniqueAddrs.length === 0) return;

    const uncached = uniqueAddrs.filter((a) => !nameCache.has(a));
    const cached = new Map<string, string>();
    uniqueAddrs.forEach((a) => {
      const val = nameCache.get(a);
      if (val) cached.set(a, val);
    });

    if (uncached.length === 0) {
      setNames(cached);
      return;
    }

    let cancelled = false;

    const resolve = async () => {
      setLoading(true);
      const result = new Map(cached);

      // Resolve each address via KNS Primary Name API
      await Promise.allSettled(
        uncached.map(async (addr) => {
          try {
            const data = await getPrimaryName(addr);
            const name = data?.primaryName ?? data?.domain ?? data?.name ?? null;
            nameCache.set(addr, name);
            if (name) result.set(addr, name);
          } catch {
            nameCache.set(addr, null);
          }
        })
      );

      if (cancelled) return;
      setNames(result);
      setLoading(false);
    };

    resolve();
    return () => { cancelled = true; };
  }, [addresses.join(",")]);

  return { names, loading };
}
