import { ListingForm } from "@/components/forms/listing-form";

export default function CreateListingPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Create New Listing</h1>
        <p className="text-muted-foreground mt-2">
          Fill in the details to list your item
        </p>
      </div>

      <ListingForm />
    </div>
  );
}
