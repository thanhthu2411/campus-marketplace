// This file contains business logic for marketplace listings.

import { getAllListings } from "#lib/server/models/listings.model.ts";

const getRecentListings = async () => {
  const allListings = await getAllListings();
  return allListings.slice(0, 40);
};

export { getRecentListings };
