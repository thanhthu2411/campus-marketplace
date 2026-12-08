// This file contains database operations for marketplace listings.

import mongodb from "#lib/server/db.js";

async function getAllListings() {
  const listingCollection = mongodb.getDb().collection("listings");
  const listingResults = await listingCollection.find({}).toArray();
  return listingResults;
}

export { getAllListings };
