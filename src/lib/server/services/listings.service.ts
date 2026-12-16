// This file contains business logic for marketplace listings.

import listingModel from "#lib/server/models/listings.model.ts";
import sellerModel from "#lib/server/models/sellers.model.ts";
import {
  removeListingPhotos,
  saveListingPhotos,
  type ListingPhoto,
} from "#lib/server/models/listing-images.model.ts";
import type { Images } from "#lib/types/types.mts";
import { ObjectId } from "mongodb";

const getListings = async (filters: {
  q?: string;
  category?: string;
  condition?: string;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
  sort?: string;
}) => {
  const allListings = await listingModel.getAllListings(filters);
  return allListings;
};

// Get listings belonging to a specific seller
const getListingsBySellerId = async (sellerId: string) => {
  return await listingModel.getListingsBySellerId(sellerId);
};

// Get a single listing by its ID
const getListingById = async (id: string) => {
  const listing = await listingModel.getListingById(id);

  if (!listing) {
    return null;
  }

  const seller = await sellerModel.getSellerById(listing.sellerId);

  return {
    ...listing,
    seller,
  };
};

const createListing = async (
  sellerId: string,
  data: Record<string, unknown>,
  photos: ListingPhoto[] = [],
) => {
  const id = new ObjectId();
  const now = new Date();
  const images = photos.length ? await saveListingPhotos(id.toHexString(), photos) : undefined;
  const newListing = {
    ...data,
    ...(images && { images }),
    sellerId,
    status: data.status ?? "Available",
    createdAt: now,
    updatedAt: now,
    modifiedAt: now,
  };

  try {
    await listingModel.createListing({ ...newListing, _id: id });
  } catch (error) {
    if (images) await removeUnattachedPhotos(id.toHexString(), images).catch(console.error);
    throw error;
  }

  const { modifiedAt, ...listing } = newListing;
  return {
    ...listing,
    id: id.toHexString(),
    sellerId: sellerId.toString(),
  };
};

// Check the saved listing before rolling back files: the write may have succeeded
// even if the connection failed before the driver received the response.
async function removeUnattachedPhotos(id: string, images: Images) {
  const listing = await listingModel.getListingById(id);
  if (listing?.images?.primaryMedium !== images.primaryMedium) {
    await removeListingPhotos(id, images);
  }
}

const updateListing = async (
  id: string | ObjectId,
  data: Record<string, unknown>,
  photos: ListingPhoto[] = [],
) => {
  const listingId = String(id);
  const now = new Date();
  const images = photos.length ? await saveListingPhotos(listingId, photos) : undefined;
  const changes = {
    ...data,
    ...(images && { images }),
    updatedAt: now,
    modifiedAt: now,
  };

  let updated;
  try {
    updated = await listingModel.updateListing(id, changes);
  } catch (error) {
    if (images) await removeUnattachedPhotos(listingId, images).catch(console.error);
    throw error;
  }

  if (!updated) {
    if (images) await removeListingPhotos(listingId, images).catch(console.error);
    return null;
  }

  if (images && updated.previousImages) {
    await removeListingPhotos(listingId, updated.previousImages).catch(console.error);
  }

  const { _id, modifiedAt, ...listing } = updated.listing;
  return {
    ...listing,
    id: _id.toString(),
  };
};

const deleteListing = async (id: string, sellerId: string) => {
  const deleted = await listingModel.deleteListing(id, sellerId);
  if (deleted?.images) {
    await removeListingPhotos(String(deleted._id), deleted.images).catch(console.error);
  }
  return deleted !== null;
};

export default {
  getListings,
  getListingsBySellerId,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
};
