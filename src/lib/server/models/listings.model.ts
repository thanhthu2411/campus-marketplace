// This file contains database operations for marketplace listings.

import mongoDb from "#lib/server/db.js";

async function getAllListings({limit}: {limit: number}) {
  const listingCollection = mongoDb.getDb().collection("listings");
  // const listingResults = await listingCollection.find({}).limit(limit).toArray();
  const listingResults = listingCollection.aggregate([
    {
      $sort: {createdAt: -1}
    },
    {
      $limit: limit
    },
    {
      $lookup: {
        from: "users",
        localField: "sellerId",
        foreignField: "_id",
        as: "seller",
      }
    }, {
      $unwind: "$seller",
    }
  ]).toArray();
  return listingResults;
}

export default { getAllListings };
