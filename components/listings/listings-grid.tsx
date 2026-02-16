import { ListingCard } from "./listing-card";
import type { ListingWithProfile } from "@/types";

interface ListingsGridProps {
  listings: ListingWithProfile[];
}

export function ListingsGrid({ listings }: ListingsGridProps) {
  if (listings.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-lg text-muted-foreground">No listings found</p>
        <p className="text-sm text-muted-foreground mt-1">
          Be the first to create one!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
