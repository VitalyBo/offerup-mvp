import { Card } from "@/components/ui/card";

export default function ProfileLoading() {
  return (
    <div className="space-y-8">
      <div>
        <div className="h-9 bg-muted rounded animate-pulse w-32 mb-2" />
        <div className="h-5 bg-muted rounded animate-pulse w-64" />
      </div>

      <Card className="p-6 space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i}>
            <div className="h-4 bg-muted rounded animate-pulse w-20 mb-1" />
            <div className="h-6 bg-muted rounded animate-pulse w-48" />
          </div>
        ))}
      </Card>

      <div>
        <div className="h-8 bg-muted rounded animate-pulse w-40 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="aspect-square bg-muted animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-5 bg-muted rounded animate-pulse w-3/4" />
                <div className="h-7 bg-muted rounded animate-pulse w-1/3" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
