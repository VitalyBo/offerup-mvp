"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { ActionResponse } from "@/types";
import type { Listing } from "@/types";

interface CreateListingInput {
  title: string;
  description: string;
  price: number;
  location: string;
  imageUrls: string[];
}

export async function createListing(
  data: CreateListingInput,
): Promise<ActionResponse<Listing>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return { error: "Unauthorized" };

  const { data: listing, error } = await supabase
    .from("listings")
    .insert({
      user_id: user.id,
      title: data.title,
      description: data.description,
      price: data.price,
      location: data.location,
      image_urls: data.imageUrls,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  revalidatePath("/listings");
  return { data: listing };
}

export async function getListings() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("listings")
    .select(
      `
      *,
      profiles:user_id (
        full_name,
        avatar_url
      )
    `,
    )
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };

  return { data };
}

export async function getListing(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("listings")
    .select(
      `
      *,
      profiles:user_id (
        full_name,
        avatar_url,
        email
      )
    `,
    )
    .eq("id", id)
    .single();

  if (error) return { error: error.message };

  return { data };
}

export async function getUserListings() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };

  return { data };
}

export async function updateListing(
  id: string,
  data: Partial<CreateListingInput>,
): Promise<ActionResponse> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("listings")
    .update({
      title: data.title,
      description: data.description,
      price: data.price,
      location: data.location,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/listings");
  revalidatePath(`/listings/${id}`);
  return { success: true };
}

export async function deleteListing(id: string): Promise<ActionResponse> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { data: listing } = await supabase
    .from("listings")
    .select("image_urls")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (listing?.image_urls) {
    const filePaths = listing.image_urls.map((url: string) => {
      const parts = url.split("/listing-images/");
      return parts[1] || "";
    }).filter(Boolean);

    if (filePaths.length > 0) {
      await supabase.storage.from("listing-images").remove(filePaths);
    }
  }

  const { error } = await supabase
    .from("listings")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/listings");
  return { success: true };
}
