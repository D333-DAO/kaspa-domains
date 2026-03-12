import { Link, useLocation, useNavigate } from "react-router-dom";
import { Wallet, Menu, X, LayoutDashboard, Store, Tag, Home, PlusCircle, LogIn, LogOut, User, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/lib/wallet-context";
import { useAuth } from "@/lib/auth-context";
import { KasAddress } from "@/components/KasAddress";
import { useState } from "react";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/register", label: "Register", icon: PlusCircle },
  { to: "/marketplace", label: "Marketplace", icon: Store },
  { to: "/sell", label: "Sell", icon: Tag },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/profile", label: "Profile", icon: UserCircle },
];

export default function Navbar() {
  const { connected, address, balance, connect, disconnect, connecting } = useWallet();
  const { user, profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    disconnect();
    await signOut();
    navigate("/");
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">.K</span>
            </div>
            <span className="font-bold text-lg text-foreground tracking-tight hidden sm:block">KasNames</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === item.to
                    ? "text-primary bg-secondary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                {connected && (
                  <div className="hidden sm:flex flex-col items-end">
                    <span className="text-xs text-muted-foreground">Balance</span>
                    <span className="text-sm font-semibold tabular-nums text-foreground">
                      {balance.toLocaleString()} KAS
                    </span>
                  </div>
                )}
                {connected ? (
                  <Button variant="outline" size="sm" onClick={disconnect} className="gap-2">
                    <Wallet className="h-4 w-4" />
                    <span className="hidden sm:inline">{address?.slice(0, 10)}...{address?.slice(-4)}</span>
                    <span className="sm:hidden">Wallet</span>
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" onClick={connect} disabled={connecting} className="gap-2">
                    <Wallet className="h-4 w-4" />
                    <span className="hidden sm:inline">{connecting ? "Connecting..." : "Connect Wallet"}</span>
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={handleSignOut} className="gap-2 text-muted-foreground">
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Button>
              </div>
            ) : (
              <Button asChild size="sm" className="gap-2">
                <Link to="/auth">
                  <LogIn className="h-4 w-4" />
                  Sign In
                </Link>
              </Button>
            )}
            <button
              className="md:hidden p-2 text-muted-foreground hover:text-foreground"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-background px-4 py-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === item.to
                    ? "text-primary bg-secondary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </nav>

      {/* Mobile bottom nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur-xl">
        <div className="flex items-center justify-around h-14">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs font-medium transition-colors ${
                location.pathname === item.to
                  ? "text-primary"
                  : "text-muted-foreground"
              }`}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
