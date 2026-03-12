import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/lib/wallet-context";
import { Wallet, Tag, Eye, TrendingUp, Gavel, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const MY_LISTINGS = [
  { id: "1", name: "protocol.kas", price: 15000, views: 1243, type: "Fixed", status: "Active" },
  { id: "6", name: "moon.kas", price: 8500, views: 987, type: "Fixed", status: "Active" },
];

const MY_OFFERS = [
  { domain: "defi.kas", amount: 22000, status: "Pending", date: "2026-03-10" },
  { domain: "nft.kas", amount: 24000, status: "Outbid", date: "2026-03-08" },
];

export default function Dashboard() {
  const { connected, connect, address, balance } = useWallet();

  if (!connected) {
    return (
      <div className="pt-20 pb-20 md:pb-8">
        <div className="mx-auto max-w-lg px-4 sm:px-6 lg:px-8 py-24 text-center">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-6">
              <Wallet className="h-8 w-8 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-3">Connect Your Wallet</h1>
            <p className="text-muted-foreground mb-8">
              View your listings, offers, and transaction history.
            </p>
            <Button onClick={connect} size="xl" variant="hero">
              <Wallet className="h-4 w-4" /> Connect Wallet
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
          <p className="text-muted-foreground mb-8">Manage your .kas portfolio.</p>

          {/* Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { icon: Wallet, label: "Balance", value: `${balance.toLocaleString()} KAS` },
              { icon: Tag, label: "Active Listings", value: MY_LISTINGS.length.toString() },
              { icon: TrendingUp, label: "Total Views", value: MY_LISTINGS.reduce((s, l) => s + l.views, 0).toLocaleString() },
              { icon: Gavel, label: "Open Offers", value: MY_OFFERS.filter((o) => o.status === "Pending").length.toString() },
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

          {/* Wallet */}
          <div className="rounded-2xl bg-card card-shadow p-6 mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-3">Wallet</h2>
            <p className="text-sm text-muted-foreground font-mono break-all">{address}</p>
          </div>

          {/* My Listings */}
          <div className="rounded-2xl bg-card card-shadow p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">Your Listings</h2>
              <Button asChild variant="outline" size="sm">
                <Link to="/sell">New Listing</Link>
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-muted-foreground text-left">
                    <th className="pb-3 font-medium">Domain</th>
                    <th className="pb-3 font-medium">Price</th>
                    <th className="pb-3 font-medium">Type</th>
                    <th className="pb-3 font-medium">Views</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {MY_LISTINGS.map((listing) => (
                    <tr key={listing.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                      <td className="py-3 font-medium text-foreground">
                        <Link to={`/domain/${listing.id}`} className="hover:text-primary transition-colors">
                          {listing.name}
                        </Link>
                      </td>
                      <td className="py-3 tabular-nums text-foreground">{listing.price.toLocaleString()} KAS</td>
                      <td className="py-3 text-muted-foreground">{listing.type}</td>
                      <td className="py-3 tabular-nums text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" /> {listing.views.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                          {listing.status}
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
                            onClick={() => toast.info("Listing would be removed.")}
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
          </div>

          {/* My Offers */}
          <div className="rounded-2xl bg-card card-shadow p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Your Offers</h2>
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
                  {MY_OFFERS.map((offer, i) => (
                    <tr key={i} className="border-t border-border hover:bg-muted/50 transition-colors">
                      <td className="py-3 font-medium text-foreground">{offer.domain}</td>
                      <td className="py-3 tabular-nums text-foreground">{offer.amount.toLocaleString()} KAS</td>
                      <td className="py-3">
                        <span
                          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            offer.status === "Pending"
                              ? "text-primary bg-primary/10"
                              : "text-muted-foreground bg-secondary"
                          }`}
                        >
                          {offer.status}
                        </span>
                      </td>
                      <td className="py-3 text-muted-foreground">{offer.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
