import * as z from "zod";

export const listingSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(1000),
  price: z.number().positive("Price must be positive").max(1000000000),
  location: z.string().min(2, "Location is required"),
});

export type ListingFormData = z.infer<typeof listingSchema>;

export const listingWithImagesSchema = listingSchema.extend({
  imageUrls: z
    .array(z.string().url())
    .min(1, "At least one image is required")
    .max(5, "Maximum 5 images allowed"),
});

export type ListingWithImagesData = z.infer<typeof listingWithImagesSchema>;
