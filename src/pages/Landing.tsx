import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Shield, Zap, Globe, TrendingUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import DomainCard from "@/components/DomainCard";
import HeroGlow from "@/components/HeroGlow";
import { useFeaturedListings, useMarketplaceStats } from "@/hooks/use-listings";

const FEATURES = [
  {
    icon: Zap,
    title: "Instant Transfers",
    description: "Domains transfer on-chain in seconds via the Kaspa BlockDAG.",
  },
  {
    icon: Shield,
    title: "Verified Ownership",
    description: "Every listing is verified against the Kaspa blockchain before display.",
  },
  {
    icon: Globe,
    title: "True Ownership",
    description: "Your .kas domain is yours. No centralized authority can revoke it.",
  },
  {
    icon: TrendingUp,
    title: "Price Discovery",
    description: "Auctions and offers create transparent, market-driven pricing.",
  },
];

export default function Landing() {
  const { data: featured, isLoading: featuredLoading } = useFeaturedListings();
  const { data: stats } = useMarketplaceStats();

  return (
    <div className="pt-16 pb-20 md:pb-0">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <HeroGlow />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
            className="max-w-3xl"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1]">
              The Premier Marketplace for{" "}
              <span className="text-gradient">Kaspa Domains</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl">
              Buy, sell, and manage your .kas assets with confidence. Powered by the fastest proof-of-work blockchain.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild size="xl" variant="hero">
                <Link to="/marketplace">
                  Browse Marketplace
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="xl" variant="outline">
                <Link to="/sell">List a Domain</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: "Domains Listed", value: stats ? stats.listed.toLocaleString() : "—" },
              { label: "Total Volume", value: stats ? `${(stats.volume / 1000).toFixed(0)}K KAS` : "—" },
              { label: "Total Views", value: stats ? stats.views.toLocaleString() : "—" },
              { label: "Avg. Sale Price", value: stats ? `${stats.avgPrice.toLocaleString()} KAS` : "—" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl font-bold tabular-nums text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Featured Domains</h2>
            <p className="text-muted-foreground mt-1">Premium names selected by our team.</p>
          </div>
          <Button asChild variant="ghost" className="hidden sm:inline-flex gap-1">
            <Link to="/marketplace">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        {featuredLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured?.map((listing, i) => (
              <DomainCard key={listing.id} listing={listing} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground text-center mb-12">
          Why <span className="text-gradient">KasDomains</span>?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 + i * 0.06 }}
              className="rounded-xl bg-card p-6 card-shadow"
            >
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="rounded-2xl bg-card card-shadow p-8 sm:p-12 text-center glow-primary">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">
            Ready to claim your identity on Kaspa?
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto mb-8">
            Connect your wallet and start trading .kas domains in minutes.
          </p>
          <Button asChild size="xl" variant="hero">
            <Link to="/marketplace">
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">© 2026 KasDomains. All rights reserved.</p>
          <div className="flex gap-6">
            {["Terms", "Privacy", "Docs"].map((link) => (
              <a key={link} href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {link}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
