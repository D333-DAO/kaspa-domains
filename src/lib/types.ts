// Shared types for listing data from the database

export interface ListingWithDomain {
  id: string;
  domain_id: string;
  seller_id: string;
  price: number;
  is_auction: boolean;
  highest_bid: number | null;
  bids_count: number | null;
  views: number | null;
  featured: boolean | null;
  active: boolean | null;
  listed_at: string;
  currency: string;
  expires_at: string | null;
  domains: {
    id: string;
    name: string;
    category: string;
    length: number;
    owner_id: string;
    resolved_address: string | null;
  } | null;
}

export const CATEGORIES = ["All", "Premium", "Short", "Numbers", "Dictionary", "Brandable", "Crypto"] as const;
export type Category = (typeof CATEGORIES)[number];
