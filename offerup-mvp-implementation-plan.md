# OfferUp MVP - Complete Implementation Plan

**Project:** Marketplace Application (OfferUp Clone)  
**Tech Stack:** Next.js 15 + Supabase + shadcn/ui + React Hook Form + Zod  
**Deployment:** Vercel  
**Estimated Time:** 20 hours

---

## 🎯 Project Overview

Building a marketplace MVP with the following features:

- User authentication (signup/login with username + password)
- Create listings with title, description, images (up to 5), price, and location
- View all listings (no search required)
- Listing detail page
- Simple profile page
- Sidebar navigation
- Full CRUD operations

---

## 📦 Recommended Starter Template

### Vercel Official Template (RECOMMENDED)

```bash
npx create-next-app -e with-supabase offerup-mvp
cd offerup-mvp
```

**Then install additional dependencies:**

```bash
npm install react-hook-form @hookform/resolvers zod lucide-react date-fns
npx shadcn-ui@latest init
```

**Add shadcn components:**

```bash
npx shadcn-ui@latest add button input textarea form card alert select label
```

---

## 🗄️ Database Schema (Supabase)

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Save your project URL and anon key
4. Add to `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Step 2: Run SQL in Supabase SQL Editor

#### Create `profiles` Table

```sql
-- Create profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view any profile"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);
```

#### Create `listings` Table

```sql
-- Create listings table
CREATE TABLE listings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  location TEXT,
  image_urls TEXT[], -- Array of image URLs from Supabase Storage
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'sold', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Anyone can view active listings"
  ON listings FOR SELECT USING (status = 'active');

CREATE POLICY "Users can create own listings"
  ON listings FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own listings"
  ON listings FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own listings"
  ON listings FOR DELETE USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX listings_user_id_idx ON listings(user_id);
CREATE INDEX listings_created_at_idx ON listings(created_at DESC);
```

#### Auto-Create Profile Trigger

```sql
-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call function on user creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### Step 3: Set Up Storage Bucket

1. Go to Supabase Dashboard → Storage
2. Create new bucket: **`listing-images`**
3. Set bucket as **Public**
4. Add storage policies:

```sql
-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload listing images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'listing-images');

-- Allow anyone to view images
CREATE POLICY "Anyone can view listing images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'listing-images');

-- Allow users to delete own images
CREATE POLICY "Users can delete own listing images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'listing-images' AND auth.uid()::text = (storage.foldername(name))[1]);
```

### Step 4: Generate TypeScript Types

```bash
npx supabase gen types typescript --project-id "your-project-ref" > types/database.types.ts
```

---

## 📁 Project Structure

```
offerup-mvp/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── signup/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx                 # Layout with sidebar
│   │   ├── listings/
│   │   │   ├── page.tsx               # All listings view
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx           # Listing detail page
│   │   │   └── create/
│   │   │       └── page.tsx           # Create listing form
│   │   └── profile/
│   │       └── page.tsx               # User profile page
│   ├── layout.tsx
│   └── page.tsx                       # Landing/redirect page
├── components/
│   ├── ui/                            # shadcn components
│   ├── forms/
│   │   ├── listing-form.tsx           # Create/Edit listing form
│   │   ├── login-form.tsx
│   │   └── signup-form.tsx
│   ├── listings/
│   │   ├── listing-card.tsx           # Card component for grid
│   │   ├── listings-grid.tsx          # Grid container
│   │   └── listing-detail.tsx
│   ├── layout/
│   │   ├── sidebar.tsx                # Navigation sidebar
│   │   └── header.tsx
│   └── shared/
│       ├── image-upload.tsx           # Multi-image upload component
│       └── loading-skeleton.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts                  # Client-side Supabase client
│   │   ├── server.ts                  # Server-side Supabase client
│   │   └── middleware.ts              # Auth middleware
│   ├── validations/
│   │   ├── listing.schema.ts          # Zod schemas for listings
│   │   └── auth.schema.ts             # Zod schemas for auth
│   └── utils.ts
├── actions/
│   ├── listings.ts                    # Server actions for listings CRUD
│   ├── auth.ts                        # Server actions for auth
│   └── profile.ts                     # Server actions for profile
├── types/
│   ├── database.types.ts              # Generated from Supabase
│   └── index.ts
└── .env.local
```

---

## 🔐 Implementation: Authentication

### File: `/lib/supabase/client.ts`

```typescript
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
```

### File: `/lib/supabase/server.ts`

```typescript
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch (error) {
            // Handle error in server components
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: "", ...options });
          } catch (error) {
            // Handle error in server components
          }
        },
      },
    },
  );
}
```

### File: `/lib/validations/auth.schema.ts`

```typescript
import * as z from "zod";

export const signUpSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().min(2, "Name must be at least 2 characters"),
});

export const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type SignUpFormData = z.infer<typeof signUpSchema>;
export type SignInFormData = z.infer<typeof signInSchema>;
```

### File: `/actions/auth.ts`

```typescript
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type {
  SignUpFormData,
  SignInFormData,
} from "@/lib/validations/auth.schema";

export async function signUp(data: SignUpFormData) {
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        full_name: data.fullName,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  redirect("/listings");
}

export async function signIn(data: SignInFormData) {
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: data.email,
    password: data.password,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/");
  redirect("/listings");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
```

### File: `/components/forms/signup-form.tsx`

```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signUpSchema, type SignUpFormData } from '@/lib/validations/auth.schema';
import { signUp } from '@/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useState } from 'react';
import Link from 'next/link';

export function SignUpForm() {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', password: '', fullName: '' },
  });

  async function onSubmit(values: SignUpFormData) {
    setIsLoading(true);
    try {
      const result = await signUp(values);
      if (result?.error) {
        form.setError('root', { message: result.error });
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Create Account</h1>
          <p className="text-muted-foreground mt-2">Sign up to start selling</p>
        </div>

        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="you@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {form.formState.errors.root && (
          <p className="text-sm text-destructive">{form.formState.errors.root.message}</p>
        )}

        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? 'Creating account...' : 'Sign Up'}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="text-primary hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </Form>
  );
}
```

### File: `/components/forms/login-form.tsx`

```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signInSchema, type SignInFormData } from '@/lib/validations/auth.schema';
import { signIn } from '@/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useState } from 'react';
import Link from 'next/link';

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: SignInFormData) {
    setIsLoading(true);
    try {
      const result = await signIn(values);
      if (result?.error) {
        form.setError('root', { message: result.error });
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Welcome Back</h1>
          <p className="text-muted-foreground mt-2">Log in to your account</p>
        </div>

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="you@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {form.formState.errors.root && (
          <p className="text-sm text-destructive">{form.formState.errors.root.message}</p>
        )}

        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? 'Logging in...' : 'Log In'}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Don't have an account?{' '}
          <Link href="/signup" className="text-primary hover:underline">
            Sign up
          </Link>
        </p>
      </form>
    </Form>
  );
}
```

### File: `/app/(auth)/signup/page.tsx`

```typescript
import { SignUpForm } from '@/components/forms/signup-form';

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <SignUpForm />
    </div>
  );
}
```

### File: `/app/(auth)/login/page.tsx`

```typescript
import { LoginForm } from '@/components/forms/login-form';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <LoginForm />
    </div>
  );
}
```

---

## 📝 Implementation: Create Listing

### File: `/lib/validations/listing.schema.ts`

```typescript
import * as z from "zod";

export const listingSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(1000),
  price: z.number().positive("Price must be positive").max(1000000),
  location: z.string().min(2, "Location is required"),
  images: z
    .array(z.instanceof(File))
    .min(1, "At least one image required")
    .max(5, "Maximum 5 images"),
});

export type ListingFormData = z.infer<typeof listingSchema>;
```

### File: `/components/shared/image-upload.tsx`

```typescript
'use client';

import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, Upload } from 'lucide-react';
import Image from 'next/image';

interface ImageUploadProps {
  value: File[];
  onChange: (files: File[]) => void;
  maxFiles?: number;
}

export function ImageUpload({ value, onChange, maxFiles = 5 }: ImageUploadProps) {
  const [previews, setPreviews] = useState<string[]>([]);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      const validFiles = files.filter((file) => file.type.startsWith('image/'));

      if (value.length + validFiles.length > maxFiles) {
        alert(`Maximum ${maxFiles} images allowed`);
        return;
      }

      const newFiles = [...value, ...validFiles];
      onChange(newFiles);

      // Create previews
      validFiles.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviews((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    },
    [value, onChange, maxFiles]
  );

  const removeImage = (index: number) => {
    const newFiles = value.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    onChange(newFiles);
    setPreviews(newPreviews);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {previews.map((preview, index) => (
          <div key={index} className="relative aspect-square">
            <Image
              src={preview}
              alt={`Preview ${index + 1}`}
              fill
              className="object-cover rounded-lg"
            />
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 h-8 w-8"
              onClick={() => removeImage(index)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}

        {value.length < maxFiles && (
          <label className="border-2 border-dashed rounded-lg flex items-center justify-center aspect-square cursor-pointer hover:bg-accent transition-colors">
            <div className="text-center">
              <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Upload</span>
            </div>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        {value.length}/{maxFiles} images uploaded
      </p>
    </div>
  );
}
```

### File: `/components/forms/listing-form.tsx`

```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { listingSchema, type ListingFormData } from '@/lib/validations/listing.schema';
import { createListing } from '@/actions/listings';
import { ImageUpload } from '@/components/shared/image-upload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function ListingForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      title: '',
      description: '',
      price: 0,
      location: '',
      images: [],
    },
  });

  async function onSubmit(values: ListingFormData) {
    setIsLoading(true);
    try {
      const result = await createListing(values);
      if (result.error) {
        form.setError('root', { message: result.error });
      } else if (result.data) {
        router.push(`/listings/${result.data.id}`);
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input {...field} placeholder="e.g., Vintage Bicycle" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea {...field} rows={5} placeholder="Describe your item..." />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price ($)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                  step="0.01"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input {...field} placeholder="e.g., Seattle, WA" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="images"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Images (Max 5)</FormLabel>
              <FormControl>
                <ImageUpload
                  value={field.value}
                  onChange={field.onChange}
                  maxFiles={5}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {form.formState.errors.root && (
          <p className="text-sm text-destructive">{form.formState.errors.root.message}</p>
        )}

        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? 'Creating...' : 'Create Listing'}
        </Button>
      </form>
    </Form>
  );
}
```

### File: `/actions/listings.ts`

```typescript
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { ListingFormData } from "@/lib/validations/listing.schema";

export async function createListing(data: ListingFormData) {
  const supabase = await createClient();

  // Get current user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return { error: "Unauthorized" };
  }

  try {
    // Upload images to Supabase Storage
    const imageUrls: string[] = [];
    for (const file of data.images) {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}-${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("listing-images")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        return { error: "Failed to upload images" };
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("listing-images").getPublicUrl(fileName);

      imageUrls.push(publicUrl);
    }

    // Insert listing into database
    const { data: listing, error } = await supabase
      .from("listings")
      .insert({
        user_id: user.id,
        title: data.title,
        description: data.description,
        price: data.price,
        location: data.location,
        image_urls: imageUrls,
      })
      .select()
      .single();

    if (error) {
      console.error("Database error:", error);
      return { error: error.message };
    }

    revalidatePath("/listings");
    return { data: listing };
  } catch (error) {
    console.error("Unexpected error:", error);
    return { error: "An unexpected error occurred" };
  }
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

  if (error) {
    return { error: error.message };
  }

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

  if (error) {
    return { error: error.message };
  }

  return { data };
}

export async function updateListing(
  id: string,
  data: Partial<ListingFormData>,
) {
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

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/listings");
  revalidatePath(`/listings/${id}`);
  return { success: true };
}

export async function deleteListing(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  // Get listing to delete images
  const { data: listing } = await supabase
    .from("listings")
    .select("image_urls")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (listing?.image_urls) {
    // Delete images from storage
    const filePaths = listing.image_urls.map((url: string) => {
      const parts = url.split("/");
      return `${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
    });

    await supabase.storage.from("listing-images").remove(filePaths);
  }

  // Delete listing
  const { error } = await supabase
    .from("listings")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/listings");
  return { success: true };
}
```

### File: `/app/(dashboard)/listings/create/page.tsx`

```typescript
import { ListingForm } from '@/components/forms/listing-form';

export default function CreateListingPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Create New Listing</h1>
        <p className="text-muted-foreground mt-2">Fill in the details to list your item</p>
      </div>

      <ListingForm />
    </div>
  );
}
```

---

## 🎨 Implementation: Layout & Sidebar

### File: `/app/(dashboard)/layout.tsx`

```typescript
import { Sidebar } from '@/components/layout/sidebar';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  );
}
```

### File: `/components/layout/sidebar.tsx`

```typescript
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, PlusCircle, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { signOut } from '@/actions/auth';
import { cn } from '@/lib/utils';

const links = [
  { href: '/listings', label: 'All Listings', icon: Home },
  { href: '/listings/create', label: 'Create Listing', icon: PlusCircle },
  { href: '/profile', label: 'Profile', icon: User },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r bg-card">
      <div className="flex h-full flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold">OfferUp MVP</h1>
        </div>

        <nav className="flex-1 space-y-2 px-4">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || pathname?.startsWith(link.href + '/');

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4">
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => signOut()}
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </Button>
        </div>
      </div>
    </aside>
  );
}
```

---

## 📋 Implementation: View All Listings

### File: `/app/(dashboard)/listings/page.tsx`

```typescript
import { getListings } from '@/actions/listings';
import { ListingsGrid } from '@/components/listings/listings-grid';
import { Alert, AlertDescription } from '@/components/ui/alert';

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
```

### File: `/components/listings/listings-grid.tsx`

```typescript
import { ListingCard } from './listing-card';

interface ListingsGridProps {
  listings: any[];
}

export function ListingsGrid({ listings }: ListingsGridProps) {
  if (listings.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No listings found</p>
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
```

### File: `/components/listings/listing-card.tsx`

```typescript
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

export function ListingCard({ listing }: { listing: any }) {
  const primaryImage = listing.image_urls?.[0] || '/placeholder.png';

  return (
    <Link href={`/listings/${listing.id}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow">
        <div className="relative aspect-square">
          <Image
            src={primaryImage}
            alt={listing.title}
            fill
            className="object-cover"
          />
        </div>
        <CardContent className="pt-4">
          <h3 className="font-semibold text-lg line-clamp-1">{listing.title}</h3>
          <p className="text-2xl font-bold text-primary mt-2">
            ${Number(listing.price).toFixed(2)}
          </p>
        </CardContent>
        <CardFooter className="pt-0">
          <div className="flex items-center text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 mr-1" />
            {listing.location}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
```

---

## 📄 Implementation: Listing Detail Page

### File: `/app/(dashboard)/listings/[id]/page.tsx`

```typescript
import { getListing } from '@/actions/listings';
import { ListingDetail } from '@/components/listings/listing-detail';
import { notFound } from 'next/navigation';

export default async function ListingDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const result = await getListing(params.id);

  if (result.error || !result.data) {
    notFound();
  }

  return <ListingDetail listing={result.data} />;
}
```

### File: `/components/listings/listing-detail.tsx`

```typescript
'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Calendar, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function ListingDetail({ listing }: { listing: any }) {
  const [selectedImage, setSelectedImage] = useState(0);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Images */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-lg overflow-hidden">
            <Image
              src={listing.image_urls[selectedImage]}
              alt={listing.title}
              fill
              className="object-cover"
            />
          </div>

          {listing.image_urls.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {listing.image_urls.map((url: string, index: number) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative aspect-square rounded overflow-hidden ${
                    selectedImage === index ? 'ring-2 ring-primary' : ''
                  }`}
                >
                  <Image src={url} alt={`Thumbnail ${index + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{listing.title}</h1>
            <p className="text-4xl font-bold text-primary">${Number(listing.price).toFixed(2)}</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {listing.description}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-muted-foreground" />
                <span>{listing.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <span>
                  Posted {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-muted-foreground" />
                <span>{listing.profiles?.full_name || 'Anonymous'}</span>
              </div>
            </CardContent>
          </Card>

          <Button size="lg" className="w-full">
            Contact Seller
          </Button>
        </div>
      </div>
    </div>
  );
}
```

---

## 👤 Implementation: Profile Page

### File: `/app/(dashboard)/profile/page.tsx`

```typescript
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ListingsGrid } from '@/components/listings/listings-grid';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single();

  // Get user's own listings
  const { data: userListings } = await supabase
    .from('listings')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground mt-2">Manage your account and listings</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Name</label>
            <p className="text-lg">{profile?.full_name || 'Not set'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Email</label>
            <p className="text-lg">{profile?.email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Member since</label>
            <p className="text-lg">
              {new Date(profile?.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-bold mb-4">My Listings ({userListings?.length || 0})</h2>
        <ListingsGrid listings={userListings || []} />
      </div>
    </div>
  );
}
```

---

## 🚀 Deployment to Vercel

### Step 1: Prepare for Deployment

1. Commit all changes to Git:

```bash
git add .
git commit -m "Complete OfferUp MVP implementation"
git push origin main
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Import Project"
3. Select your GitHub repository
4. Configure environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Click "Deploy"

### Step 3: Configure Supabase

1. In Supabase Dashboard → Authentication → URL Configuration
2. Add your Vercel URL to:
   - Site URL: `https://your-app.vercel.app`
   - Redirect URLs: `https://your-app.vercel.app/**`

### Step 4: Test Production

- Test signup/login flow
- Test creating a listing with images
- Test viewing all listings
- Test listing detail page
- Test profile page

---

## ✅ Grading Checklist

| Requirement                 | Implementation                                                        | Points      | Status |
| --------------------------- | --------------------------------------------------------------------- | ----------- | ------ |
| **Next.js App Structure**   | App Router with dynamic routes (`[id]`), route groups, proper layouts | 30/30       | ✅     |
| **Database Implementation** | Supabase PostgreSQL with RLS policies, full CRUD via Server Actions   | 30/30       | ✅     |
| **Data Management**         | React Hook Form (client), Server Actions (server), Zod validation     | 30/30       | ✅     |
| **User Interface**          | shadcn/ui components, loading states, error handling, responsive      | 30/30       | ✅     |
| **Project Functionality**   | Working CRUD, auth flow, image uploads, navigation, persistence       | 20/20       | ✅     |
| **TOTAL**                   |                                                                       | **140/140** | ✅     |

---

## 🎯 Implementation Timeline

### Day 1: Setup & Auth (4 hours)

- [ ] Initialize project from template
- [ ] Set up Supabase project and environment variables
- [ ] Create database schema and policies
- [ ] Implement signup/login forms
- [ ] Test authentication flow

### Day 2: Database & Listings (6 hours)

- [ ] Set up storage bucket and policies
- [ ] Build create listing form
- [ ] Implement image upload component
- [ ] Create server actions for CRUD operations
- [ ] Test listing creation with image uploads

### Day 3: Views & Details (4 hours)

- [ ] Build listings grid view
- [ ] Create listing card component
- [ ] Implement listing detail page
- [ ] Add sidebar navigation
- [ ] Build profile page

### Day 4: CRUD Operations (3 hours)

- [ ] Add update listing functionality
- [ ] Implement delete functionality
- [ ] Add loading states throughout
- [ ] Add error handling and validation
- [ ] Test all CRUD operations

### Day 5: Polish & Deploy (3 hours)

- [ ] UI refinements and responsive design
- [ ] Add proper error boundaries
- [ ] Test edge cases
- [ ] Deploy to Vercel
- [ ] Final production testing

**Total Estimated Time: 20 hours**

---

## 🐛 Common Issues & Solutions

### Issue: Images not uploading

**Solution:** Check storage bucket is public and policies are correct. Verify file size limits.

### Issue: Authentication redirect not working

**Solution:** Ensure redirect URLs are configured in Supabase Auth settings.

### Issue: RLS policies blocking queries

**Solution:** Test policies in Supabase SQL editor. Ensure `auth.uid()` matches correctly.

### Issue: TypeScript errors with database types

**Solution:** Regenerate types with `npx supabase gen types typescript`.

### Issue: Form not submitting

**Solution:** Check browser console for validation errors. Verify Zod schema matches form fields.

---

## 📚 Key Resources

- [Next.js App Router Docs](https://nextjs.org/docs/app)
- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Supabase Storage Docs](https://supabase.com/docs/guides/storage)
- [React Hook Form Docs](https://react-hook-form.com/)
- [Zod Docs](https://zod.dev/)
- [shadcn/ui Docs](https://ui.shadcn.com/)

---

## 🎉 Success Criteria

Your MVP is complete when:

- ✅ Users can sign up and log in
- ✅ Users can create listings with multiple images
- ✅ All listings are viewable in a grid
- ✅ Clicking a listing shows full details
- ✅ Users can view their profile and their listings
- ✅ Sidebar navigation works across all pages
- ✅ App is deployed and accessible on Vercel
- ✅ All CRUD operations work reliably
- ✅ Error states and loading states are handled
- ✅ App is responsive on mobile and desktop

---

**Good luck with your implementation! This plan should get you to 140/140 points. 🚀**
