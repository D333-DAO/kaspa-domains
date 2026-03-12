import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, Gavel, Tag } from "lucide-react";
import type { Domain } from "@/lib/mock-data";

interface DomainCardProps {
  domain: Domain;
  index?: number;
}

export default function DomainCard({ domain, index = 0 }: DomainCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04, ease: [0.25, 0.1, 0.25, 1] }}
    >
      <Link
        to={`/domain/${domain.id}`}
        className="block rounded-xl bg-card p-4 card-shadow hover:card-shadow-hover transition-shadow duration-250 group"
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            {domain.isAuction ? (
              <Gavel className="h-4 w-4 text-accent" />
            ) : (
              <Tag className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
              {domain.isAuction ? "Auction" : "Fixed Price"}
            </span>
          </div>
          {domain.featured && (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">
              Featured
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors duration-150 mb-1">
          {domain.name}
        </h3>

        <p className="text-xs text-muted-foreground mb-4">
          {domain.length} chars · {domain.category}
        </p>

        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">
              {domain.isAuction ? "Current Bid" : "Price"}
            </p>
            <p className="text-base font-bold tabular-nums text-foreground">
              {(domain.isAuction ? domain.highestBid ?? domain.price : domain.price).toLocaleString()}{" "}
              <span className="text-xs font-medium text-muted-foreground">KAS</span>
            </p>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Eye className="h-3.5 w-3.5" />
            <span className="text-xs tabular-nums">{domain.views.toLocaleString()}</span>
          </div>
        </div>

        {domain.isAuction && domain.bids != null && (
          <p className="text-xs text-muted-foreground mt-2">
            {domain.bids} bid{domain.bids !== 1 ? "s" : ""}
          </p>
        )}
      </Link>
    </motion.div>
  );
}
