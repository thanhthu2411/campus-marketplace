// This file contains business logic for marketplace listings.

import listingModel from "#lib/server/models/listings.model.ts";

const getListings = async (limit: number) => {
  const allListings = await listingModel.getAllListings({limit});
  return allListings;
};

export default { getListings };
