export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Listing {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  price: number;
  location: string | null;
  image_urls: string[] | null;
  status: "active" | "sold" | "archived";
  created_at: string;
  updated_at: string;
}

export interface ListingWithProfile extends Listing {
  profiles: Pick<Profile, "full_name" | "avatar_url"> | null;
}

export interface ListingDetailWithProfile extends Listing {
  profiles: Pick<Profile, "full_name" | "avatar_url" | "email"> | null;
}

export interface ActionResponse<T = unknown> {
  data?: T;
  error?: string;
  success?: boolean;
}
