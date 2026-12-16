import { error } from "@sveltejs/kit";
import { ObjectId } from "mongodb";
import listingModel from "#lib/server/models/listings.model.ts";
import {
  getListingPhoto,
  imageUrl,
  imageUrls,
} from "#lib/server/models/listing-images.model.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params, locals, request }) => {
  if (!ObjectId.isValid(params.id)) error(404, "Photo not found.");

  const photo = await getListingPhoto(new ObjectId(params.id));
  if (!photo) error(404, "Photo not found.");

  const listing = await listingModel.getListingById(photo.listingId);
  if (!listing || !imageUrls(listing.images).includes(imageUrl(photo._id))) {
    error(404, "Photo not found.");
  }
  if (listing.status !== "Available" && String(listing.sellerId) !== locals.authSession?.user.id) {
    error(404, "Photo not found.");
  }

  const etag = `"${photo._id.toHexString()}"`;
  const headers = {
    "Cache-Control": "private, no-cache",
    ETag: etag,
  };
  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers });
  }

  return new Response(new Uint8Array(photo.bytes.value()), {
    headers: {
      ...headers,
      "Content-Type": photo.contentType,
      "X-Content-Type-Options": "nosniff",
    },
  });
};
