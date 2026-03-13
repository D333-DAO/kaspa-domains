import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, CheckCircle2, XCircle, Loader2, Sparkles, ArrowRight, LogIn, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { useWallet } from "@/lib/wallet-context";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { checkDomainAvailability, getDomainOwner, KNS_PRICING_TIERS, getKnsPrice } from "@/lib/kns-api";

type Status = "idle" | "searching" | "available" | "taken" | "registering" | "registered";

const POPULAR_SUGGESTIONS = [
  "satoshi", "crypto", "web3", "alpha", "genesis", "rocket", "diamond", "whale",
];

export default function Register() {
  const { user } = useAuth();
  const { connected, connect, address, kaswareInstalled, connecting } = useWallet();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [checkedName, setCheckedName] = useState("");
  const [ownerAddress, setOwnerAddress] = useState<string | null>(null);

  const cleanName = query.trim().toLowerCase().replace(/\.kas$/, "").replace(/[^a-z0-9]/g, "");

  const checkAvailability = async (name: string) => {
    setStatus("searching");
    setCheckedName(name);
    setOwnerAddress(null);

    try {
      const results = await checkDomainAvailability([name]);
      const result = results?.[0];

      if (result && result.available === true) {
        setStatus("available");
      } else {
        // Domain is taken, try to get owner
        try {
          const ownerData = await getDomainOwner(name);
          if (ownerData?.data) {
            setOwnerAddress(ownerData.data.owner ?? ownerData.data.address ?? null);
          }
        } catch {
          // ignore owner lookup failure
        }
        setStatus("taken");
      }
    } catch (err: any) {
      toast.error("Failed to check availability", { description: err.message });
      setStatus("idle");
    }
  };

  const handleSearch = () => {
    if (!cleanName || cleanName.length < 1) return;
    checkAvailability(cleanName);
  };

  const handleRegister = async () => {
    if (!window.kasware || !connected) {
      toast.error("Connect your KasWare wallet first");
      return;
    }

    setStatus("registering");
    try {
      // Build the KNS inscription script via KasWare
      const inscriptionData = JSON.stringify({
        p: "kns",
        op: "create",
        name: checkedName,
      });

      const { script, p2shAddress } = await window.kasware.buildScript("KNS", inscriptionData);

      // Calculate the KNS fee in sompi
      const tier = getKnsPrice(checkedName);
      const feeSompi = tier.price * 100_000_000; // Convert KAS to sompi

      // Send the inscription transaction
      const txId = await window.kasware.sendKaspa(p2shAddress, feeSompi);

      toast.success(`${checkedName}.kas inscription submitted!`, {
        description: `TX: ${txId.slice(0, 12)}...${txId.slice(-6)}. It may take a few minutes to confirm.`,
      });
      setStatus("registered");
    } catch (err: any) {
      if (err.message?.includes("rejected") || err.message?.includes("cancel")) {
        toast.error("Transaction rejected by user");
      } else {
        toast.error(err.message || "Registration failed");
      }
      setStatus("available");
    }
  };

  const handleSuggestion = (name: string) => {
    setQuery(name);
    checkAvailability(name);
  };

  const tier = checkedName ? getKnsPrice(checkedName) : null;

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
            Kaspa Name Service
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
            Claim Your <span className="text-primary">.kas</span> Domain
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Search and inscribe your .kas identity on the Kaspa blockchain using KNS. Your name, on-chain — forever.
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
                maxLength={63}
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
          {(status === "available" || status === "taken" || status === "registering" || status === "registered") && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="rounded-2xl bg-card card-shadow p-6 sm:p-8"
            >
              {(status === "available" || status === "registering") && tier && (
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
                        This domain is unclaimed and ready to be inscribed on Kaspa.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-secondary/50 p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">KNS Inscription Fee</p>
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
                    <p>• Inscribed permanently on the Kaspa blockchain via KNS</p>
                    <p>• Requires KasWare wallet to sign the inscription transaction</p>
                  </div>

                  {!kaswareInstalled ? (
                    <Button
                      size="lg"
                      variant="hero"
                      className="w-full h-12 rounded-xl gap-2"
                      onClick={() => window.open("https://kasware.xyz", "_blank")}
                    >
                      <Wallet className="h-4 w-4" />
                      Install KasWare Wallet
                    </Button>
                  ) : !connected ? (
                    <Button
                      size="lg"
                      variant="hero"
                      className="w-full h-12 rounded-xl gap-2"
                      onClick={connect}
                      disabled={connecting}
                    >
                      {connecting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Wallet className="h-4 w-4" />
                          Connect Wallet to Register
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      variant="hero"
                      className="w-full h-12 rounded-xl gap-2"
                      onClick={handleRegister}
                      disabled={status === "registering"}
                    >
                      {status === "registering" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          Inscribe {checkedName}.kas
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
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
                        This domain is already inscribed on the Kaspa blockchain.
                      </p>
                      {ownerAddress && (
                        <p className="text-xs text-muted-foreground mt-2 font-mono">
                          Owner: {ownerAddress.slice(0, 16)}...{ownerAddress.slice(-8)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground mb-3 font-medium">Try a similar name:</p>
                    <div className="flex flex-wrap gap-2">
                      {[`${checkedName}x`, `the${checkedName}`, `${checkedName}dao`]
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
                    <h2 className="text-2xl font-bold text-foreground">{checkedName}.kas inscription submitted!</h2>
                    <p className="text-muted-foreground mt-2">
                      Your domain inscription has been sent to the Kaspa network. It may take a few minutes to confirm and appear in your KasWare wallet.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                    <Button asChild variant="outline">
                      <Link to="/dashboard">View Dashboard</Link>
                    </Button>
                    <Button
                      variant="hero"
                      className="gap-2"
                      onClick={() => {
                        setCheckedName("");
                        setQuery("");
                        setStatus("idle");
                      }}
                    >
                      Register Another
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
          <h3 className="text-lg font-semibold text-foreground mb-4 text-center">KNS Registration Pricing</h3>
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
                {KNS_PRICING_TIERS.map((t, i) => (
                  <tr key={i} className="border-b border-border last:border-0">
                    <td className="px-5 py-3 text-foreground">
                      {t.maxLength === Infinity
                        ? "5+ characters"
                        : t.maxLength <= 2
                        ? "1–2 characters"
                        : i === 0
                        ? `1–${t.maxLength} characters`
                        : `${KNS_PRICING_TIERS[i - 1].maxLength + 1}–${t.maxLength} characters`}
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
          <p className="text-xs text-muted-foreground text-center mt-3">
            Pricing set by the official <a href="https://app.knsdomains.org" target="_blank" rel="noreferrer" className="text-primary hover:underline">KNS protocol</a>. Plus 1 KAS text inscription fee.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
