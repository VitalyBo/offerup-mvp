import { getListing } from "@/actions/listings";
import { ListingDetail } from "@/components/listings/listing-detail";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getListing(id);

  if (result.error || !result.data) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isOwner = user?.id === result.data.user_id;

  return <ListingDetail listing={result.data} isOwner={isOwner} />;
}
