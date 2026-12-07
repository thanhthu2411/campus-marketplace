// This file contains database operations for marketplace listings.

import mongoDb from "#lib/server/db.js";
import { ObjectId } from "mongodb";

async function getAllListings({limit}: {limit: number}) {
  const listingCollection = mongoDb.getDb().collection("listings");
  const listingResults = await listingCollection.find({}).limit(limit).toArray();
  return listingResults;
}

// Get one listing using its ID
async function getListingById(id: string) {
  const listingCollection = mongoDb.getDb().collection<{
    _id: string | ObjectId;
    sellerId: string | ObjectId;
  }>("listings");

  const listing = await listingCollection.findOne({
    _id: { $in: [id, new ObjectId(id)] }
  });

  return listing;
}

export default { getAllListings, getListingById };
