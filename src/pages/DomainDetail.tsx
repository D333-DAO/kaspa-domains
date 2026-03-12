import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ExternalLink, Eye, Gavel, Tag, Clock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MOCK_DOMAINS } from "@/lib/mock-data";
import { useWallet } from "@/lib/wallet-context";
import { toast } from "sonner";
import { useState } from "react";

export default function DomainDetail() {
  const { id } = useParams();
  const domain = MOCK_DOMAINS.find((d) => d.id === id);
  const { connected, connect } = useWallet();
  const [bidAmount, setBidAmount] = useState("");

  if (!domain) {
    return (
      <div className="pt-20 pb-20 md:pb-8 text-center">
        <p className="text-muted-foreground text-lg">Domain not found.</p>
        <Button asChild variant="ghost" className="mt-4">
          <Link to="/marketplace">Back to Marketplace</Link>
        </Button>
      </div>
    );
  }

  const handleBuy = async () => {
    if (!connected) {
      await connect();
      return;
    }
    toast.success(`Purchase initiated for ${domain.name}`, {
      description: "Confirm the transaction in your wallet.",
    });
  };

  const handleBid = () => {
    if (!connected) {
      connect();
      return;
    }
    const amount = Number(bidAmount);
    if (!amount || amount <= (domain.highestBid ?? 0)) {
      toast.error("Bid must be higher than the current highest bid.");
      return;
    }
    toast.success(`Bid of ${amount.toLocaleString()} KAS placed on ${domain.name}`);
    setBidAmount("");
  };

  const handleOffer = () => {
    if (!connected) {
      connect();
      return;
    }
    toast.info("Offer dialog would open here.");
  };

  return (
    <div className="pt-20 pb-20 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Marketplace
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {/* Main */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl bg-card card-shadow p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-2">
                {domain.isAuction ? (
                  <Gavel className="h-5 w-5 text-accent" />
                ) : (
                  <Tag className="h-5 w-5 text-muted-foreground" />
                )}
                <span className="text-sm text-muted-foreground font-medium uppercase tracking-wide">
                  {domain.isAuction ? "Auction" : "Fixed Price"}
                </span>
                {domain.featured && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    Featured
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
                {domain.name}
              </h1>

              <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <User className="h-4 w-4" /> {domain.owner}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" /> Listed {domain.listed}
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="h-4 w-4" /> {domain.views.toLocaleString()} views
                </span>
              </div>
            </div>

            {/* History */}
            <div className="rounded-2xl bg-card card-shadow p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-foreground mb-4">History</h2>
              <div className="space-y-0">
                {domain.history.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-3 border-b border-border last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{h.event}</p>
                      <p className="text-xs text-muted-foreground">
                        {h.from}
                        {h.to && ` → ${h.to}`}
                      </p>
                    </div>
                    <div className="text-right">
                      {h.price && (
                        <p className="text-sm font-semibold tabular-nums text-foreground">
                          {h.price.toLocaleString()} KAS
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">{h.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Details */}
            <div className="rounded-2xl bg-card card-shadow p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-foreground mb-4">Details</h2>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Name Length", value: `${domain.length} characters` },
                  { label: "Category", value: domain.category },
                  { label: "Currency", value: domain.currency },
                  { label: "Blockchain", value: "Kaspa" },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-xs text-muted-foreground mb-0.5">{item.label}</p>
                    <p className="text-sm font-medium text-foreground">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="rounded-2xl bg-card card-shadow p-6 sticky top-20">
              <p className="text-xs text-muted-foreground mb-1">
                {domain.isAuction ? "Current Bid" : "Price"}
              </p>
              <p className="text-3xl font-bold tabular-nums text-foreground mb-1">
                {(domain.isAuction ? domain.highestBid ?? domain.price : domain.price).toLocaleString()}
                <span className="text-base font-medium text-muted-foreground ml-2">KAS</span>
              </p>
              {domain.isAuction && domain.bids != null && (
                <p className="text-sm text-muted-foreground mb-4">
                  {domain.bids} bid{domain.bids !== 1 ? "s" : ""}
                </p>
              )}

              <div className="space-y-3 mt-6">
                {domain.isAuction ? (
                  <>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Your bid (KAS)"
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        className="flex-1 h-11 px-4 rounded-lg bg-input text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background tabular-nums"
                      />
                    </div>
                    <Button onClick={handleBid} className="w-full" size="lg">
                      <Gavel className="h-4 w-4" />
                      Place Bid
                    </Button>
                  </>
                ) : (
                  <Button onClick={handleBuy} className="w-full" size="lg">
                    Buy Now
                  </Button>
                )}
                <Button onClick={handleOffer} variant="outline" className="w-full" size="lg">
                  Make Offer
                </Button>
              </div>

              <div className="mt-6 pt-4 border-t border-border">
                <a
                  href="#"
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  View on Kaspa Explorer <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
