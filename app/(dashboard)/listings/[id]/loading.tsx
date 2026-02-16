export default function ListingDetailLoading() {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="aspect-square bg-muted rounded-lg animate-pulse" />
        <div className="space-y-6">
          <div>
            <div className="h-9 bg-muted rounded animate-pulse w-3/4 mb-3" />
            <div className="h-10 bg-muted rounded animate-pulse w-1/3" />
          </div>
          <div className="h-40 bg-muted rounded-lg animate-pulse" />
          <div className="h-32 bg-muted rounded-lg animate-pulse" />
          <div className="h-12 bg-muted rounded-lg animate-pulse" />
        </div>
      </div>
    </div>
  );
}
