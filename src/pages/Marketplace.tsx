import { useState, useMemo } from "react";
import { useListings } from "@/hooks/use-listings";
import DomainCard from "@/components/DomainCard";
import SearchFilter from "@/components/SearchFilter";
import { Loader2 } from "lucide-react";

export default function Marketplace() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("recent");
  const { data: listings, isLoading, error } = useListings();

  const filtered = useMemo(() => {
    if (!listings) return [];
    let results = listings.filter((l) =>
      l.domains?.name.toLowerCase().includes(search.toLowerCase())
    );
    if (category !== "All") {
      results = results.filter((l) => l.domains?.category === category);
    }
    switch (sortBy) {
      case "price-asc":
        results.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case "price-desc":
        results.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case "name":
        results.sort((a, b) => (a.domains?.name ?? "").localeCompare(b.domains?.name ?? ""));
        break;
      case "views":
        results.sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
        break;
      case "recent":
      default:
        results.sort((a, b) => new Date(b.listed_at).getTime() - new Date(a.listed_at).getTime());
    }
    return results;
  }, [listings, search, category, sortBy]);

  return (
    <div className="pt-20 pb-20 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Marketplace</h1>
          <p className="text-muted-foreground">
            {isLoading ? "Loading..." : `${filtered.length} domain${filtered.length !== 1 ? "s" : ""} available`}
          </p>
        </div>

        <SearchFilter
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-destructive text-lg">Failed to load listings. Please try again.</p>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((listing, i) => (
                <DomainCard key={listing.id} listing={listing} index={i} />
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-20">
                <p className="text-muted-foreground text-lg">No domains found matching your criteria.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
