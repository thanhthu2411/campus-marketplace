// This file contains business logic for marketplace listings.

import listingModel from "#lib/server/models/listings.model.ts";
import sellerModel from "#lib/server/models/sellers.model.ts";

const getListings = async (filters: {
  q?: string;
  category?: string;
  condition?: string;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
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
) => {
  const now = new Date();

  const newListing = {
    ...data,
    sellerId,
    status: data.status ?? "available",
    createdAt: now,
    updatedAt: now,
    modifiedAt: now,
  };

  const newId = await listingModel.createListing({ ...newListing });

  const { modifiedAt, ...listing } = newListing;
  return {
    ...listing,
    id: newId.toString(),
    sellerId: sellerId.toString(),
  };
};

const updateListing = async (id: string, data: Record<string, unknown>) => {
  const now = new Date();

  const updated = await listingModel.updateListing(id, {
    ...data,
    updatedAt: now,
    modifiedAt: now,
  });

  if (!updated) {
    return null;
  }

  const { _id, modifiedAt, ...listing } = updated;
  return {
    ...listing,
    id: _id.toString(),
  };
};

const deleteListing = async (id: string, sellerId: string) => {
  return await listingModel.deleteListing(id, sellerId);
};

export default {
  getListings,
  getListingsBySellerId,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
};
