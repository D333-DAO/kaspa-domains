import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/lib/wallet-context";
import { Wallet, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function Sell() {
  const { connected, connect } = useWallet();
  const [domainName, setDomainName] = useState("");
  const [price, setPrice] = useState("");
  const [listingType, setListingType] = useState<"fixed" | "auction">("fixed");
  const [verified, setVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const handleVerify = async () => {
    if (!domainName.endsWith(".kas")) {
      toast.error("Domain must end with .kas");
      return;
    }
    setVerifying(true);
    await new Promise((r) => setTimeout(r, 1500));
    setVerified(true);
    setVerifying(false);
    toast.success(`Ownership of ${domainName} verified.`);
  };

  const handleList = () => {
    if (!price || Number(price) <= 0) {
      toast.error("Enter a valid price.");
      return;
    }
    toast.success(`${domainName} listed for ${Number(price).toLocaleString()} KAS`, {
      description: listingType === "auction" ? "Auction is now live." : "Your domain is now on the marketplace.",
    });
    setDomainName("");
    setPrice("");
    setVerified(false);
  };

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
              Connect your Kaspa wallet to verify domain ownership and create listings.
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
      <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-foreground mb-2">List a Domain</h1>
          <p className="text-muted-foreground mb-8">Verify ownership and set your price.</p>

          <div className="rounded-2xl bg-card card-shadow p-6 sm:p-8 space-y-6">
            {/* Domain Name */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Domain Name</label>
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="yourdomain.kas"
                  value={domainName}
                  onChange={(e) => {
                    setDomainName(e.target.value);
                    setVerified(false);
                  }}
                  className="flex-1 h-11 px-4 rounded-lg bg-input text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
                />
                <Button
                  onClick={handleVerify}
                  variant="outline"
                  disabled={!domainName || verifying}
                >
                  {verifying ? "Verifying..." : "Verify"}
                </Button>
              </div>
              {verified && (
                <p className="flex items-center gap-1.5 text-sm text-primary mt-2">
                  <CheckCircle className="h-4 w-4" /> Ownership verified
                </p>
              )}
            </div>

            {/* Listing Type */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Listing Type</label>
              <div className="flex gap-3">
                {(["fixed", "auction"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setListingType(type)}
                    className={`flex-1 h-11 rounded-lg text-sm font-medium transition-colors ${
                      listingType === type
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {type === "fixed" ? "Fixed Price" : "Auction"}
                  </button>
                ))}
              </div>
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {listingType === "auction" ? "Starting Price" : "Price"} (KAS)
              </label>
              <input
                type="number"
                placeholder="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full h-11 px-4 rounded-lg bg-input text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background tabular-nums"
              />
            </div>

            {/* Info */}
            <div className="flex items-start gap-2 p-3 rounded-lg bg-secondary">
              <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground">
                A small gas fee will be charged when creating the listing. Your domain will remain in your wallet until sold.
              </p>
            </div>

            {/* Submit */}
            <Button
              onClick={handleList}
              disabled={!verified || !price}
              className="w-full"
              size="lg"
            >
              {listingType === "auction" ? "Start Auction" : "List for Sale"}
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
