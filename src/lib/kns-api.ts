import { supabase } from "@/integrations/supabase/client";

/**
 * KNS (Kaspa Name Service) API client.
 * All requests go through the kns-proxy edge function to avoid CORS.
 */

async function knsCall<T = any>(action: string, params: Record<string, any>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("kns-proxy", {
    body: { action, params },
  });
  if (error) throw new Error(error.message || "KNS API call failed");
  return data as T;
}

// ---------- Domain availability ----------

export interface DomainCheckResult {
  domain: string;
  available: boolean;
  isReservedDomain?: boolean;
}

/**
 * Check if one or more .kas domains are available via KNS.
 * Pass domain names WITHOUT the .kas suffix.
 */
export async function checkDomainAvailability(names: string[]): Promise<DomainCheckResult[]> {
  const domainNames = names.map((n) => (n.endsWith(".kas") ? n : `${n}.kas`));
  
  try {
    // Try the batch check endpoint first
    const result = await knsCall<{ success: boolean; data: { domains: DomainCheckResult[] } }>(
      "check-domain",
      { domainNames }
    );
    if (result?.data?.domains) return result.data.domains;
  } catch {
    // Fallback: check each domain individually via owner lookup
  }

  // Fallback: use owner endpoint for each domain
  const results: DomainCheckResult[] = [];
  for (const domain of domainNames) {
    try {
      const ownerResult = await knsCall("domain-owner", { domain });
      const isTaken = ownerResult?.success !== false && ownerResult?.data != null;
      results.push({ domain, available: !isTaken });
    } catch {
      // If owner lookup fails with "not found", domain is available
      results.push({ domain, available: true });
    }
  }
  return results;
}

// ---------- Domain owner lookup ----------

export interface DomainOwnerResult {
  owner?: string;
  address?: string;
  [key: string]: any;
}

/**
 * Get the owner of a .kas domain.
 */
export async function getDomainOwner(domain: string): Promise<DomainOwnerResult> {
  const name = domain.endsWith(".kas") ? domain : `${domain}.kas`;
  return knsCall("domain-owner", { domain: name });
}

// ---------- Assets (domains owned by address) ----------

export interface KnsAsset {
  id: string;
  domain?: string;
  name?: string;
  asset?: string;
  owner?: string;
  [key: string]: any;
}

/**
 * Get all KNS assets (domains) owned by a wallet address.
 */
export async function getAssetsByOwner(ownerAddress: string): Promise<KnsAsset[]> {
  const result = await knsCall("assets", { owner: ownerAddress });
  return result?.assets ?? result ?? [];
}

// ---------- Asset detail ----------

export interface KnsAssetDetail {
  id: string;
  domain?: string;
  name?: string;
  owner?: string;
  status?: string;
  verified?: boolean;
  [key: string]: any;
}

export async function getAssetDetail(assetId: string): Promise<KnsAssetDetail> {
  return knsCall("asset-detail", { assetId });
}

// ---------- Primary name ----------

export interface PrimaryNameResult {
  primaryName?: string;
  domain?: string;
  name?: string;
  [key: string]: any;
}

/**
 * Get the primary .kas name for a wallet address.
 */
export async function getPrimaryName(ownerAddress: string): Promise<PrimaryNameResult> {
  return knsCall("primary-name", { ownerAddress });
}

// ---------- Profile ----------

export interface KnsProfile {
  website?: string;
  avatar?: string;
  banner?: string;
  bio?: string;
  twitter?: string;
  telegram?: string;
  discord?: string;
  github?: string;
  email?: string;
  [key: string]: any;
}

export async function getDomainProfile(assetId: string): Promise<KnsProfile> {
  return knsCall("profile", { assetId });
}

// ---------- KNS Pricing (official) ----------

export const KNS_PRICING_TIERS = [
  { maxLength: 2, price: 4200, label: "Ultra Premium" },
  { maxLength: 3, price: 2100, label: "Premium" },
  { maxLength: 4, price: 525, label: "Standard" },
  { maxLength: Infinity, price: 35, label: "Economy" },
];

export function getKnsPrice(name: string) {
  const len = name.replace(/\.kas$/, "").length;
  return KNS_PRICING_TIERS.find((t) => len <= t.maxLength)!;
}
