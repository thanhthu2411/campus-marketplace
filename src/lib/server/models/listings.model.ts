// This file contains database operations for marketplace listings.

import mongoDb from "#lib/server/db.js";

async function getAllListings() {
  const listingCollection = mongoDb.getDb().collection("listings");
  const listingResults = await listingCollection.find({}).toArray();
  return listingResults;
}

export default { getAllListings };
