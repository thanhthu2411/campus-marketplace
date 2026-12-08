// This file contains database operations for marketplace listings.

import mongoDb from "#lib/server/db.js";
import { ObjectId } from "mongodb";
import type {Address, Images, ListingCondition, ListingStatus} from "#lib/types/types.mts";

async function getAllListings({limit}: { limit: number }) {
    const listingCollection = mongoDb.getDb().collection("listings");
    // const listingResults = await listingCollection.find({}).limit(limit).toArray();
    const listingResults = listingCollection.aggregate([
        {
            $match: {status: "available"}
        },
        {
            $sort: {createdAt: -1}
        },
        {
            $lookup: {
                from: "users",
                localField: "sellerId",
                foreignField: "_id",
                as: "seller",
            }
        },
        {
            $unwind: "$seller",
        },
        {
            $limit: limit
        },
        {
            $project: {
                "seller._id": 1,
                "seller.name": 1,
                name: 1,
                category: 1,
                images: 1,
                description: 1,
                price: 1,
                address: 1,
                condition: 1,
                status: 1,
                createdAt: 1,
                modifiedAt: 1,
            }
        }
    ]).toArray();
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

async function createListing(listing: object) {
  const listingCollection = mongoDb.getDb().collection("listings");
  const result = await listingCollection.insertOne(listing);
  return result.insertedId;
}

export default { getAllListings, getListingById, createListing };
