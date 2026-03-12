import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { LogIn, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

interface UserDomain {
  id: string;
  name: string;
}

export default function Sell() {
  const { user } = useAuth();
  const [myDomains, setMyDomains] = useState<UserDomain[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<string>("");
  const [price, setPrice] = useState("");
  const [listingType, setListingType] = useState<"fixed" | "auction">("fixed");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("domains")
      .select("id, name")
      .eq("owner_id", user.id)
      .then(({ data }) => setMyDomains(data || []));
  }, [user]);

  const handleList = async () => {
    if (!selectedDomain || !price || Number(price) <= 0) {
      toast.error("Select a domain and enter a valid price.");
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.from("listings").insert({
        domain_id: selectedDomain,
        seller_id: user!.id,
        price: Number(price),
        is_auction: listingType === "auction",
      });
      if (error) throw error;
      toast.success("Domain listed!", {
        description: listingType === "auction" ? "Auction is now live." : "Your domain is on the marketplace.",
      });
      setSelectedDomain("");
      setPrice("");
    } catch (err: any) {
      toast.error(err.message || "Failed to create listing");
    } finally {
      setSubmitting(false);
    }
  };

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
              Sign in and register domains before listing them for sale.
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
      <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-foreground mb-2">List a Domain</h1>
          <p className="text-muted-foreground mb-8">Select one of your registered domains and set your price.</p>

          <div className="rounded-2xl bg-card card-shadow p-6 sm:p-8 space-y-6">
            {/* Domain Selection */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Select Domain</label>
              {myDomains.length === 0 ? (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-secondary">
                  <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    You don't have any registered domains.{" "}
                    <Link to="/register" className="text-primary hover:underline">Register one first</Link>.
                  </p>
                </div>
              ) : (
                <select
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg bg-input text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background appearance-none cursor-pointer"
                >
                  <option value="">Choose a domain...</option>
                  {myDomains.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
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
                min={0}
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
              disabled={!selectedDomain || !price || submitting}
              className="w-full"
              size="lg"
            >
              {submitting ? "Creating..." : listingType === "auction" ? "Start Auction" : "List for Sale"}
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
