import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { useWallet } from "@/lib/wallet-context";
import { supabase } from "@/integrations/supabase/client";
import { KasAddress } from "@/components/KasAddress";
import { Wallet, Tag, Eye, TrendingUp, Gavel, Pencil, Trash2, LogIn, Globe, Loader2, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { getAssetsByOwner, type KnsAsset } from "@/lib/kns-api";

interface KnsDomain {
  id: string;
  name: string;
  owner: string;
  verified?: boolean;
  status?: string;
}

interface MyListing {
  id: string;
  price: number;
  views: number;
  is_auction: boolean;
  active: boolean;
  domains: { name: string } | null;
}

interface MyOffer {
  id: string;
  amount: number;
  status: string;
  created_at: string;
  domains: { name: string } | null;
}

export default function Dashboard() {
  const { user, profile, updateWallet } = useAuth();
  const { connected, connect, balance, address, connecting } = useWallet();
  const [domains, setDomains] = useState<KnsDomain[]>([]);
  const [listings, setListings] = useState<MyListing[]>([]);
  const [offers, setOffers] = useState<MyOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [domainsLoading, setDomainsLoading] = useState(false);

  // Sync wallet address to profile
  useEffect(() => {
    if (connected && address && user && profile?.wallet_address !== address) {
      updateWallet(address);
    }
  }, [connected, address, user, profile?.wallet_address]);

  // Fetch listings and offers from local DB
  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      setLoading(true);
      const [listingsRes, offersRes] = await Promise.all([
        supabase.from("listings").select("*, domains(name)").eq("seller_id", user.id).order("created_at", { ascending: false }),
        supabase.from("offers").select("*, domains(name)").eq("offerer_id", user.id).order("created_at", { ascending: false }),
      ]);
      setListings(listingsRes.data || []);
      setOffers(offersRes.data || []);
      setLoading(false);
    };
    fetchData();
  }, [user]);

  // Fetch domains from KNS when wallet is connected
  useEffect(() => {
    if (!connected || !address) {
      setDomains([]);
      return;
    }

    const fetchKnsDomains = async () => {
      setDomainsLoading(true);
      try {
        const assets = await getAssetsByOwner(address);
        const knsDomains: KnsDomain[] = (assets || [])
          .filter((a: KnsAsset) => a.domain || a.name || a.asset)
          .map((a: KnsAsset) => ({
            id: a.id,
            name: a.domain || a.name || a.asset || "",
            owner: a.owner || address,
            verified: a.verified,
            status: a.status,
          }));
        setDomains(knsDomains);
      } catch (err) {
        console.error("Failed to fetch KNS domains:", err);
      }
      setDomainsLoading(false);
    };

    fetchKnsDomains();
  }, [connected, address]);

  if (!user) {
    return (
      <div className="pt-20 pb-20 md:pb-8">
        <div className="mx-auto max-w-lg px-4 sm:px-6 lg:px-8 py-24 text-center">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-6">
              <LogIn className="h-8 w-8 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-3">Sign In Required</h1>
            <p className="text-muted-foreground mb-8">
              Sign in to view your domains, listings, and transaction history.
            </p>
            <Button asChild size="xl" variant="hero">
              <Link to="/auth">
                <LogIn className="h-4 w-4" /> Sign In
              </Link>
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 pb-20 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground mb-8">
            Welcome, {profile?.display_name || "trader"}.
          </p>

          {/* Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { icon: Globe, label: "My Domains", value: loading ? "—" : domains.length.toString() },
              { icon: Tag, label: "Active Listings", value: loading ? "—" : listings.filter((l) => l.active).length.toString() },
              { icon: TrendingUp, label: "Total Views", value: loading ? "—" : listings.reduce((s, l) => s + (l.views || 0), 0).toLocaleString() },
              { icon: Gavel, label: "Open Offers", value: loading ? "—" : offers.filter((o) => o.status === "pending").length.toString() },
            ].map((card) => (
              <div key={card.label} className="rounded-xl bg-card card-shadow p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-9 w-9 rounded-lg bg-secondary flex items-center justify-center">
                    <card.icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <span className="text-xs text-muted-foreground">{card.label}</span>
                </div>
                <p className="text-xl font-bold tabular-nums text-foreground">{card.value}</p>
              </div>
            ))}
          </div>

          {/* Wallet Connection */}
          <div className="rounded-2xl bg-card card-shadow p-6 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-1">Wallet</h2>
                {connected ? (
                  <div>
                    <p className="text-sm text-muted-foreground font-mono break-all">
                      <KasAddress address={address} truncate={16} />
                    </p>
                    <p className="text-sm font-semibold tabular-nums text-foreground mt-1">
                      {balance.toLocaleString()} KAS
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Connect your KasWare wallet to enable transactions.</p>
                )}
              </div>
              {!connected && (
                <Button onClick={connect} size="sm" className="gap-2" disabled={connecting}>
                  {connecting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
                  Connect
                </Button>
              )}
            </div>
          </div>

          {/* My Domains */}
          <div className="rounded-2xl bg-card card-shadow p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">Your Domains</h2>
              <Button asChild variant="outline" size="sm">
                <Link to="/register">Register New</Link>
              </Button>
            </div>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : domains.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">
                You haven't registered any domains yet.{" "}
                <Link to="/register" className="text-primary hover:underline">Register one now</Link>.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-muted-foreground text-left">
                      <th className="pb-3 font-medium">Domain</th>
                      <th className="pb-3 font-medium">Category</th>
                      <th className="pb-3 font-medium">Resolves To</th>
                      <th className="pb-3 font-medium">Registered</th>
                      <th className="pb-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {domains.map((d) => (
                      <tr key={d.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                        <td className="py-3 font-medium text-foreground">{d.name}</td>
                        <td className="py-3 text-muted-foreground">{d.category}</td>
                        <td className="py-3">
                          {editingDomainId === d.id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={editAddress}
                                onChange={(e) => setEditAddress(e.target.value)}
                                placeholder="kaspa:qr..."
                                className="h-8 px-2 w-40 rounded-md bg-input text-foreground placeholder:text-muted-foreground text-xs focus:outline-none focus:ring-1 focus:ring-ring font-mono"
                              />
                              <button
                                className="p-1 rounded-md hover:bg-secondary text-primary"
                                onClick={async () => {
                                  const { error } = await supabase
                                    .from("domains")
                                    .update({ resolved_address: editAddress || null } as any)
                                    .eq("id", d.id);
                                  if (error) {
                                    toast.error("Failed to update address");
                                  } else {
                                    setDomains((prev) =>
                                      prev.map((dom) =>
                                        dom.id === d.id ? { ...dom, resolved_address: editAddress || null } : dom
                                      )
                                    );
                                    toast.success(`${d.name} now resolves to ${editAddress || "nothing"}`);
                                  }
                                  setEditingDomainId(null);
                                }}
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                className="p-1 rounded-md hover:bg-secondary text-muted-foreground"
                                onClick={() => setEditingDomainId(null)}
                              >
                                <XIcon className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-muted-foreground font-mono text-xs">
                              {d.resolved_address
                                ? `${d.resolved_address.slice(0, 12)}...${d.resolved_address.slice(-6)}`
                                : "Not set"}
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-muted-foreground">
                          {new Date(d.registered_at).toLocaleDateString()}
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                              title="Edit resolved address"
                              onClick={() => {
                                setEditingDomainId(d.id);
                                setEditAddress(d.resolved_address || "");
                              }}
                            >
                              <Link2 className="h-3.5 w-3.5" />
                            </button>
                            {connected && !d.resolved_address && (
                              <button
                                className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-primary transition-colors"
                                title="Link current wallet"
                                onClick={async () => {
                                  const { error } = await supabase
                                    .from("domains")
                                    .update({ resolved_address: address } as any)
                                    .eq("id", d.id);
                                  if (error) {
                                    toast.error("Failed to link wallet");
                                  } else {
                                    setDomains((prev) =>
                                      prev.map((dom) =>
                                        dom.id === d.id ? { ...dom, resolved_address: address } : dom
                                      )
                                    );
                                    toast.success(`${d.name} linked to your wallet`);
                                  }
                                }}
                              >
                                <Wallet className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Active Listings */}
          <div className="rounded-2xl bg-card card-shadow p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">Your Listings</h2>
              <Button asChild variant="outline" size="sm">
                <Link to="/sell">New Listing</Link>
              </Button>
            </div>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : listings.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">No active listings.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-muted-foreground text-left">
                      <th className="pb-3 font-medium">Domain</th>
                      <th className="pb-3 font-medium">Price</th>
                      <th className="pb-3 font-medium">Type</th>
                      <th className="pb-3 font-medium">Views</th>
                      <th className="pb-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listings.map((listing) => (
                      <tr key={listing.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                        <td className="py-3 font-medium text-foreground">
                          {listing.domains?.name || "—"}
                        </td>
                        <td className="py-3 tabular-nums text-foreground">
                          {Number(listing.price).toLocaleString()} KAS
                        </td>
                        <td className="py-3 text-muted-foreground">
                          {listing.is_auction ? "Auction" : "Fixed"}
                        </td>
                        <td className="py-3 tabular-nums text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3.5 w-3.5" /> {(listing.views || 0).toLocaleString()}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                              onClick={() => toast.info("Edit listing dialog would open.")}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-destructive transition-colors"
                              onClick={async () => {
                                await supabase.from("listings").delete().eq("id", listing.id);
                                setListings((prev) => prev.filter((l) => l.id !== listing.id));
                                toast.success("Listing removed.");
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Offers */}
          <div className="rounded-2xl bg-card card-shadow p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Your Offers</h2>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : offers.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">No offers made yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-muted-foreground text-left">
                      <th className="pb-3 font-medium">Domain</th>
                      <th className="pb-3 font-medium">Amount</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {offers.map((offer) => (
                      <tr key={offer.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                        <td className="py-3 font-medium text-foreground">{offer.domains?.name || "—"}</td>
                        <td className="py-3 tabular-nums text-foreground">{Number(offer.amount).toLocaleString()} KAS</td>
                        <td className="py-3">
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                              offer.status === "pending"
                                ? "text-primary bg-primary/10"
                                : "text-muted-foreground bg-secondary"
                            }`}
                          >
                            {offer.status}
                          </span>
                        </td>
                        <td className="py-3 text-muted-foreground">
                          {new Date(offer.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
