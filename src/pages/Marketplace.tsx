import { useState, useMemo } from "react";
import { MOCK_DOMAINS } from "@/lib/mock-data";
import DomainCard from "@/components/DomainCard";
import SearchFilter from "@/components/SearchFilter";

export default function Marketplace() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("recent");

  const filtered = useMemo(() => {
    let results = MOCK_DOMAINS.filter((d) =>
      d.name.toLowerCase().includes(search.toLowerCase())
    );
    if (category !== "All") {
      results = results.filter((d) => d.category === category);
    }
    switch (sortBy) {
      case "price-asc":
        results.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        results.sort((a, b) => b.price - a.price);
        break;
      case "name":
        results.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "views":
        results.sort((a, b) => b.views - a.views);
        break;
      case "recent":
      default:
        results.sort((a, b) => new Date(b.listed).getTime() - new Date(a.listed).getTime());
    }
    return results;
  }, [search, category, sortBy]);

  return (
    <div className="pt-20 pb-20 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Marketplace</h1>
          <p className="text-muted-foreground">
            {filtered.length} domain{filtered.length !== 1 ? "s" : ""} available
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

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((d, i) => (
            <DomainCard key={d.id} domain={d} index={i} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No domains found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
