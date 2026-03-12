import { useKasName } from "@/hooks/use-kas-name";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface KasAddressProps {
  /** The user ID (owner_id) to resolve */
  userId?: string | null;
  /** Raw wallet address to show as fallback / tooltip */
  address?: string | null;
  /** How many chars to show in truncated fallback */
  truncate?: number;
  className?: string;
}

/**
 * Displays a .kas domain name for a user, falling back to a truncated address or user ID.
 */
export function KasAddress({ userId, address, truncate = 8, className = "" }: KasAddressProps) {
  const { kasName, loading } = useKasName(userId);
  const raw = address || userId || "";
  const short = raw.length > truncate + 4
    ? `${raw.slice(0, truncate)}...${raw.slice(-4)}`
    : raw;

  if (loading) {
    return <span className={`text-muted-foreground ${className}`}>{short}</span>;
  }

  if (kasName) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className={`text-primary font-medium cursor-default ${className}`}>
            {kasName}
          </span>
        </TooltipTrigger>
        {raw && (
          <TooltipContent>
            <p className="font-mono text-xs">{raw}</p>
          </TooltipContent>
        )}
      </Tooltip>
    );
  }

  return <span className={`text-muted-foreground ${className}`}>{short}</span>;
}
