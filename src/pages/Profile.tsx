import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { useWallet } from "@/lib/wallet-context";
import { supabase } from "@/integrations/supabase/client";
import {
  User, Globe, ArrowRightLeft, Pencil, Check, X, LogIn, Loader2, Wallet, ExternalLink,
} from "lucide-react";
import { KasAddress } from "@/components/KasAddress";
import { Link } from "react-router-dom";
import { toast } from "sonner";

interface MyDomain {
  id: string;
  name: string;
  category: string;
  registered_at: string;
  expires_at: string | null;
}

interface Transaction {
  id: string;
  price: number;
  currency: string;
  status: string;
  created_at: string;
  buyer_id: string;
  seller_id: string;
  tx_hash: string | null;
  domains: { name: string } | null;
}

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const { connected, address, balance } = useWallet();
  const [domains, setDomains] = useState<MyDomain[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Display name editing
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      setLoading(true);
      const [domainsRes, txRes] = await Promise.all([
        supabase
          .from("domains")
          .select("id, name, category, registered_at, expires_at")
          .eq("owner_id", user.id)
          .order("registered_at", { ascending: false }),
        supabase
          .from("transactions")
          .select("*, domains(name)")
          .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
          .order("created_at", { ascending: false })
          .limit(50),
      ]);
      setDomains(domainsRes.data || []);
      setTransactions(txRes.data || []);
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const handleSaveName = async () => {
    if (!user || !newName.trim()) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: newName.trim() })
      .eq("user_id", user.id);
    if (error) {
      toast.error("Failed to update display name");
    } else {
      toast.success("Display name updated");
      await refreshProfile();
      setEditing(false);
    }
    setSaving(false);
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
            <p className="text-muted-foreground mb-8">Sign in to view your profile.</p>
            <Button asChild size="lg">
              <Link to="/auth">
                <LogIn className="h-4 w-4 mr-2" /> Sign In
              </Link>
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 pb-20 md:pb-8">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Profile Header */}
          <div className="rounded-2xl bg-card card-shadow p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                <User className="h-8 w-8 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                {editing ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Display name"
                      maxLength={50}
                      className="max-w-xs"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveName();
                        if (e.key === "Escape") setEditing(false);
                      }}
                    />
                    <Button size="icon" variant="ghost" onClick={handleSaveName} disabled={saving}>
                      {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 text-primary" />}
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => setEditing(false)}>
                      <X className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold text-foreground truncate">
                      {profile?.display_name || "Unnamed User"}
                    </h1>
                    <button
                      onClick={() => {
                        setNewName(profile?.display_name || "");
                        setEditing(true);
                      }}
                      className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>
                )}
                <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Member since {new Date(user.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Wallet Info */}
            {connected && (
              <div className="mt-6 pt-5 border-t border-border flex flex-col sm:flex-row sm:items-center gap-3">
                <Wallet className="h-4 w-4 text-muted-foreground shrink-0" />
                <KasAddress userId={user.id} address={address} truncate={16} className="text-sm font-mono" />
                <span className="text-sm font-semibold tabular-nums text-foreground sm:ml-auto">
                  {balance.toLocaleString()} KAS
                </span>
              </div>
            )}
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Domains", value: loading ? "—" : domains.length },
              { label: "Transactions", value: loading ? "—" : transactions.length },
              { label: "Balance", value: profile?.balance != null ? `${Number(profile.balance).toLocaleString()} KAS` : "—" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-card card-shadow p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                <p className="text-lg font-bold tabular-nums text-foreground">{s.value}</p>
              </div>
            ))}
          </div>

          {/* My Domains */}
          <div className="rounded-2xl bg-card card-shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" /> My Domains
              </h2>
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
                No domains yet.{" "}
                <Link to="/register" className="text-primary hover:underline">Register one</Link>.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-muted-foreground text-left">
                      <th className="pb-3 font-medium">Domain</th>
                      <th className="pb-3 font-medium">Category</th>
                      <th className="pb-3 font-medium">Registered</th>
                      <th className="pb-3 font-medium">Expires</th>
                    </tr>
                  </thead>
                  <tbody>
                    {domains.map((d) => (
                      <tr key={d.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                        <td className="py-3">
                          <Link to={`/domain/${d.id}`} className="font-medium text-foreground hover:text-primary transition-colors">
                            {d.name}
                          </Link>
                        </td>
                        <td className="py-3 text-muted-foreground">{d.category}</td>
                        <td className="py-3 text-muted-foreground">{new Date(d.registered_at).toLocaleDateString()}</td>
                        <td className="py-3 text-muted-foreground">
                          {d.expires_at ? new Date(d.expires_at).toLocaleDateString() : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Transaction History */}
          <div className="rounded-2xl bg-card card-shadow p-6">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2 mb-4">
              <ArrowRightLeft className="h-5 w-5 text-primary" /> Transaction History
            </h2>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : transactions.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">No transactions yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-muted-foreground text-left">
                      <th className="pb-3 font-medium">Domain</th>
                      <th className="pb-3 font-medium">Type</th>
                      <th className="pb-3 font-medium">Amount</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium">Tx</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                        <td className="py-3 font-medium text-foreground">{tx.domains?.name || "—"}</td>
                        <td className="py-3 text-muted-foreground">
                          {tx.buyer_id === user!.id ? "Purchase" : "Sale"}
                        </td>
                        <td className="py-3 tabular-nums text-foreground">
                          {Number(tx.price).toLocaleString()} {tx.currency}
                        </td>
                        <td className="py-3">
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                              tx.status === "completed"
                                ? "text-accent bg-accent/10"
                                : tx.status === "pending"
                                  ? "text-primary bg-primary/10"
                                  : "text-muted-foreground bg-secondary"
                            }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                        <td className="py-3 text-muted-foreground">
                          {new Date(tx.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3">
                          {tx.tx_hash ? (
                            <a
                              href={`https://explorer.kaspa.org/txs/${tx.tx_hash}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:text-accent transition-colors"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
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
