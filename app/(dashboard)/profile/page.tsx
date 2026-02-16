import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ListingsGrid } from "@/components/listings/listings-grid";
import { Badge } from "@/components/ui/badge";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .single();

  const { data: userListings } = await supabase
    .from("listings")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const activeCount =
    userListings?.filter((l) => l.status === "active").length || 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground mt-2">
          Manage your account and listings
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Name
            </label>
            <p className="text-lg">{profile?.full_name || "Not set"}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Email
            </label>
            <p className="text-lg">{profile?.email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Member since
            </label>
            <p className="text-lg">
              {profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "Unknown"}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Active Listings
            </label>
            <div className="mt-1">
              <Badge variant="secondary">{activeCount} active</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-bold mb-4">
          My Listings ({userListings?.length || 0})
        </h2>
        <ListingsGrid listings={userListings || []} />
      </div>
    </div>
  );
}
