import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, CheckCircle2, XCircle, Loader2, Sparkles, ArrowRight, Wallet, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { MOCK_DOMAINS } from "@/lib/mock-data";
import { Link } from "react-router-dom";
import { toast } from "sonner";

type Status = "idle" | "searching" | "available" | "taken" | "registered";

const PRICING_TIERS = [
  { maxLength: 2, price: 50000, label: "Ultra Premium" },
  { maxLength: 3, price: 20000, label: "Premium" },
  { maxLength: 4, price: 5000, label: "Standard" },
  { maxLength: 6, price: 1500, label: "Basic" },
  { maxLength: Infinity, price: 500, label: "Economy" },
];

function getPrice(name: string) {
  return PRICING_TIERS.find((t) => name.length <= t.maxLength)!;
}

function categorize(name: string): string {
  if (/^\d+$/.test(name)) return "Numbers";
  if (name.length <= 3) return "Short";
  if (name.length <= 4) return "Brandable";
  return "Dictionary";
}

const POPULAR_SUGGESTIONS = [
  "satoshi", "crypto", "web3", "alpha", "genesis", "rocket", "diamond", "whale",
];

export default function Register() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [checkedName, setCheckedName] = useState("");
  const [registering, setRegistering] = useState(false);

  // Also track listings from mock data for marketplace links
  const mockListed = MOCK_DOMAINS.find(
    (d) => status === "taken" && d.name.replace(".kas", "").toLowerCase() === checkedName
  );

  const cleanName = query.trim().toLowerCase().replace(/\.kas$/, "").replace(/[^a-z0-9]/g, "");

  const handleSearch = async () => {
    if (!cleanName || cleanName.length < 1) return;
    setStatus("searching");
    setCheckedName(cleanName);

    // Check database first
    const { data } = await supabase
      .from("domains")
      .select("id")
      .eq("name", `${cleanName}.kas`)
      .maybeSingle();

    if (data) {
      setStatus("taken");
    } else {
      // Also check mock data
      const inMock = MOCK_DOMAINS.some(
        (d) => d.name.replace(".kas", "").toLowerCase() === cleanName
      );
      setStatus(inMock ? "taken" : "available");
    }
  };

  const handleRegister = async () => {
    if (!user) return;
    setRegistering(true);
    try {
      const { error } = await supabase.from("domains").insert({
        name: `${checkedName}.kas`,
        owner_id: user.id,
        category: categorize(checkedName),
        length: checkedName.length,
      });
      if (error) throw error;
      const tier = getPrice(checkedName);
      toast.success(`${checkedName}.kas registered!`, {
        description: `You minted ${checkedName}.kas for ${tier.price.toLocaleString()} KAS.`,
      });
      setStatus("registered");
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
    } finally {
      setRegistering(false);
    }
  };

  const handleSuggestion = (name: string) => {
    setQuery(name);
    setCheckedName(name);
    setStatus("searching");
    // Quick check
    const inMock = MOCK_DOMAINS.some(
      (d) => d.name.replace(".kas", "").toLowerCase() === name
    );
    if (inMock) {
      setStatus("taken");
      return;
    }
    supabase
      .from("domains")
      .select("id")
      .eq("name", `${name}.kas`)
      .maybeSingle()
      .then(({ data }) => setStatus(data ? "taken" : "available"));
  };

  const tier = checkedName ? getPrice(checkedName) : null;

  return (
    <div className="pt-20 pb-20 md:pb-8 min-h-screen">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            Register Your Identity
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
            Claim Your <span className="text-primary">.kas</span> Domain
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Search for any name and register it on the Kaspa blockchain. Your domain, your identity — forever.
          </p>
        </motion.div>

        {/* Search Box */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="relative mb-8"
        >
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (status !== "idle") setStatus("idle");
                }}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                placeholder="Search for a .kas domain..."
                className="w-full h-14 pl-12 pr-20 rounded-xl bg-card text-foreground placeholder:text-muted-foreground text-base focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background card-shadow"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                .kas
              </span>
            </div>
            <Button
              size="lg"
              onClick={handleSearch}
              disabled={!cleanName || status === "searching"}
              className="h-14 px-6 rounded-xl"
            >
              {status === "searching" ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                "Search"
              )}
            </Button>
          </div>
        </motion.div>

        {/* Suggestions (when idle) */}
        <AnimatePresence mode="wait">
          {status === "idle" && !checkedName && (
            <motion.div
              key="suggestions"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mb-8"
            >
              <p className="text-xs text-muted-foreground mb-3 font-medium uppercase tracking-wide">
                Popular Ideas
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSuggestion(s)}
                    className="px-4 py-2 rounded-lg bg-secondary text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    {s}.kas
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Result Card */}
          {(status === "available" || status === "taken" || status === "registered") && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="rounded-2xl bg-card card-shadow p-6 sm:p-8"
            >
              {status === "available" && tier && (
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">
                        {checkedName}.kas
                        <span className="ml-2 text-sm font-medium text-primary">Available!</span>
                      </h2>
                      <p className="text-sm text-muted-foreground mt-1">
                        This domain is unclaimed and ready to be registered.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-secondary/50 p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Registration Price</p>
                      <p className="text-2xl font-bold tabular-nums text-foreground">
                        {tier.price.toLocaleString()}{" "}
                        <span className="text-sm font-medium text-muted-foreground">KAS</span>
                      </p>
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                      {tier.label}
                    </span>
                  </div>

                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>• {checkedName.length} character{checkedName.length !== 1 ? "s" : ""} — {tier.label} tier</p>
                    <p>• Domain is yours permanently on the Kaspa blockchain</p>
                    <p>• Can be listed for sale on the marketplace after registration</p>
                  </div>

                  {user ? (
                    <Button
                      size="lg"
                      variant="hero"
                      className="w-full h-12 rounded-xl gap-2"
                      onClick={handleRegister}
                      disabled={registering}
                    >
                      {registering ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          Register {checkedName}.kas
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button asChild size="lg" variant="hero" className="w-full h-12 rounded-xl gap-2">
                      <Link to="/auth">
                        <LogIn className="h-4 w-4" />
                        Sign In to Register
                      </Link>
                    </Button>
                  )}
                </div>
              )}

              {status === "taken" && (
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                      <XCircle className="h-6 w-6 text-destructive" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">
                        {checkedName}.kas
                        <span className="ml-2 text-sm font-medium text-destructive">Taken</span>
                      </h2>
                      <p className="text-sm text-muted-foreground mt-1">
                        This domain is already registered.
                        {mockListed && " But it's available on the marketplace!"}
                      </p>
                    </div>
                  </div>

                  {mockListed && (
                    <div className="rounded-xl bg-secondary/50 p-4 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Marketplace Price</p>
                        <p className="text-2xl font-bold tabular-nums text-foreground">
                          {(mockListed.isAuction
                            ? mockListed.highestBid ?? mockListed.price
                            : mockListed.price
                          ).toLocaleString()}{" "}
                          <span className="text-sm font-medium text-muted-foreground">KAS</span>
                        </p>
                      </div>
                      <Button asChild size="sm" className="gap-2">
                        <Link to={`/domain/${mockListed.id}`}>
                          View Listing <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>
                  )}

                  <div>
                    <p className="text-xs text-muted-foreground mb-3 font-medium">Try a similar name:</p>
                    <div className="flex flex-wrap gap-2">
                      {[`${checkedName}x`, `the${checkedName}`, `${checkedName}dao`, `my${checkedName}`]
                        .slice(0, 3)
                        .map((s) => (
                          <button
                            key={s}
                            onClick={() => handleSuggestion(s)}
                            className="px-4 py-2 rounded-lg bg-secondary text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          >
                            {s}.kas
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              )}

              {status === "registered" && (
                <div className="text-center space-y-4 py-4">
                  <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">{checkedName}.kas is yours!</h2>
                    <p className="text-muted-foreground mt-2">
                      Your domain has been minted on the Kaspa blockchain.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                    <Button asChild variant="outline">
                      <Link to="/dashboard">View in Dashboard</Link>
                    </Button>
                    <Button asChild variant="hero" className="gap-2">
                      <Link to="/sell">
                        List for Sale <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pricing Table */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mt-12"
        >
          <h3 className="text-lg font-semibold text-foreground mb-4 text-center">Registration Pricing</h3>
          <div className="rounded-xl bg-card card-shadow overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Length</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Tier</th>
                  <th className="text-right px-5 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">Price</th>
                </tr>
              </thead>
              <tbody>
                {PRICING_TIERS.map((t, i) => (
                  <tr key={i} className="border-b border-border last:border-0">
                    <td className="px-5 py-3 text-foreground">
                      {t.maxLength === Infinity
                        ? "7+ characters"
                        : t.maxLength === 2
                        ? "1–2 characters"
                        : i === 0
                        ? `1–${t.maxLength} characters`
                        : `${PRICING_TIERS[i - 1].maxLength + 1}–${t.maxLength} characters`}
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                        {t.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-semibold tabular-nums text-foreground">
                      {t.price.toLocaleString()} KAS
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
