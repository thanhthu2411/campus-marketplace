// This file contains business logic for marketplace listings.

import listingModel from "#lib/server/models/listings.model.ts";

const getListings = async () => {
  const allListings = await listingModel.getAllListings();
  return allListings;
};

export default { getListings };
