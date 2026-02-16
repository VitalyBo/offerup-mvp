import { getListings } from "@/actions/listings";
import { ListingsGrid } from "@/components/listings/listings-grid";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default async function ListingsPage() {
  const result = await getListings();

  if (result.error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">All Listings</h1>
        <p className="text-muted-foreground mt-2">
          Browse all available items
        </p>
      </div>

      <ListingsGrid listings={result.data || []} />
    </div>
  );
}
