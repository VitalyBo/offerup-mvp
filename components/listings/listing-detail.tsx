"use client";

import { useState } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { MapPin, Calendar, User, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { deleteListing } from "@/actions/listings";
import { useRouter } from "next/navigation";
import type { ListingDetailWithProfile } from "@/types";

interface ListingDetailProps {
  listing: ListingDetailWithProfile;
  isOwner: boolean;
}

export function ListingDetail({ listing, isOwner }: ListingDetailProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const images = listing.image_urls || [];

  async function handleDelete() {
    setIsDeleting(true);
    const result = await deleteListing(listing.id);
    if (result.error) {
      alert(result.error);
      setIsDeleting(false);
    } else {
      router.push("/listings");
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Images */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-lg overflow-hidden bg-muted">
            {images.length > 0 ? (
              <Image
                src={images[selectedImage]}
                alt={listing.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                No Image
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {images.map((url, index) => (
                <button
                  key={url}
                  onClick={() => setSelectedImage(index)}
                  className={`relative aspect-square rounded overflow-hidden ${
                    selectedImage === index
                      ? "ring-2 ring-primary"
                      : "opacity-60 hover:opacity-100"
                  } transition-all`}
                >
                  <Image
                    src={url}
                    alt={`Thumbnail ${index + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{listing.title}</h1>
            <p className="text-4xl font-bold text-primary">
              ${Number(listing.price).toFixed(2)}
            </p>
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
              {listing.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                  <span>{listing.location}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                <span>
                  Posted{" "}
                  {formatDistanceToNow(new Date(listing.created_at), {
                    addSuffix: true,
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                <span>{listing.profiles?.full_name || "Anonymous"}</span>
              </div>
            </CardContent>
          </Card>

          {isOwner ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  size="lg"
                  className="w-full"
                  disabled={isDeleting}
                >
                  <Trash2 className="mr-2 h-5 w-5" />
                  {isDeleting ? "Deleting..." : "Delete Listing"}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this listing?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete
                    your listing and all associated images.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : (
            <Button size="lg" className="w-full">
              Contact Seller
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
