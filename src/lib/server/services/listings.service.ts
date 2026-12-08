// This file contains business logic for marketplace listings.

import listingModel from "#lib/server/models/listings.model.ts";
import sellerModel from "#lib/server/models/sellers.model.ts";

const getListings = async ({ limit }: { limit?: number } = {}) => {
  const allListings = await listingModel.getAllListings({ limit });
  return allListings;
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
    seller
  };
};

export default { getListings, getListingById };
