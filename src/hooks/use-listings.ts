import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { ListingWithDomain } from "@/lib/types";

export function useListings() {
  return useQuery({
    queryKey: ["listings"],
    queryFn: async (): Promise<ListingWithDomain[]> => {
      const { data, error } = await supabase
        .from("listings")
        .select("*, domains(id, name, category, length, owner_id, resolved_address)")
        .eq("active", true)
        .order("listed_at", { ascending: false });
      if (error) throw error;
      return (data as ListingWithDomain[]) || [];
    },
    staleTime: 30_000,
  });
}

export function useListing(listingId: string | undefined) {
  return useQuery({
    queryKey: ["listing", listingId],
    queryFn: async (): Promise<ListingWithDomain | null> => {
      if (!listingId) return null;
      const { data, error } = await supabase
        .from("listings")
        .select("*, domains(id, name, category, length, owner_id, resolved_address)")
        .eq("id", listingId)
        .single();
      if (error) throw error;
      return data as ListingWithDomain;
    },
    enabled: !!listingId,
  });
}

export function useFeaturedListings() {
  return useQuery({
    queryKey: ["listings", "featured"],
    queryFn: async (): Promise<ListingWithDomain[]> => {
      const { data, error } = await supabase
        .from("listings")
        .select("*, domains(id, name, category, length, owner_id, resolved_address)")
        .eq("active", true)
        .eq("featured", true)
        .order("views", { ascending: false })
        .limit(4);
      if (error) throw error;
      return (data as ListingWithDomain[]) || [];
    },
    staleTime: 60_000,
  });
}

export function useMarketplaceStats() {
  return useQuery({
    queryKey: ["marketplace-stats"],
    queryFn: async () => {
      const { count: listingsCount } = await supabase
        .from("listings")
        .select("*", { count: "exact", head: true })
        .eq("active", true);

      const { data: volumeData } = await supabase
        .from("listings")
        .select("price, views")
        .eq("active", true);

      const totalVolume = volumeData?.reduce((s, l) => s + Number(l.price), 0) ?? 0;
      const totalViews = volumeData?.reduce((s, l) => s + (l.views ?? 0), 0) ?? 0;
      const avgPrice = volumeData?.length ? Math.round(totalVolume / volumeData.length) : 0;

      return {
        listed: listingsCount ?? 0,
        volume: totalVolume,
        avgPrice,
        views: totalViews,
      };
    },
    staleTime: 60_000,
  });
}
