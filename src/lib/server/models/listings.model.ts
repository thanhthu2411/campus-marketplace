// This file contains database operations for marketplace listings.

import mongoDb from "#lib/server/db.js";
import { ObjectId } from "mongodb";
import type {
  Address,
  Images,
  ListingCondition,
  ListingStatus,
} from "#lib/types/types.mts";

async function getAllListings({ limit }: { limit?: number }) {
  const listingCollection = mongoDb.getDb().collection("listings");
  const pipeline: any[] = [
    {
      $match: { status: "available" },
    },
    {
      $sort: { createdAt: -1 },
    },
    {
      $lookup: {
        from: "user",
        let: { sellerId: "$sellerId" },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: [{ $toString: "$_id" }, "$$sellerId"],
              },
            },
          },
        ],
        as: "seller",
      },
    },
    {
      $unwind: "$seller",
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
      },
    },
  ];

  if (limit !== undefined) {
    pipeline.push({ $limit: limit });
  }
  return listingCollection.aggregate(pipeline).toArray();
}

// Get one listing using its ID
async function getListingById(id: string) {
  const listingCollection = mongoDb.getDb().collection<{
    _id: string | ObjectId;
    sellerId: string | ObjectId;
  }>("listings");

  const listing = await listingCollection.findOne({
    _id: { $in: [id, new ObjectId(id)] },
  });

  return listing;
}

// Get all listings belonging to a seller, including available and sold
async function getListingsBySellerId(sellerId: string) {
  const listingCollection = mongoDb.getDb().collection("listings");

  return listingCollection
    .find({ sellerId })
    .sort({ createdAt: -1 })
    .toArray();
}


async function createListing(listing: object) {
  const listingCollection = mongoDb.getDb().collection("listings");
  const result = await listingCollection.insertOne(listing);
  return result.insertedId;
}

async function updateListing(id: string, changes: object) {
  const listingCollection = mongoDb.getDb().collection<{
    _id: string | ObjectId;
    modifiedAt?: Date;
  }>("listings");

  return listingCollection.findOneAndUpdate(
    { _id: { $in: [id, new ObjectId(id)] } },
    { $set: changes },
    { returnDocument: "after" },
  );
}

const deleteListing = async (id: string, sellerId: string) => {
  const listingCollection = mongoDb.getDb().collection("listings")
  const deletedListing = await listingCollection.deleteOne({_id: new ObjectId(id), sellerId})
  return deletedListing.deletedCount === 1
}

export default {
  getAllListings,
  getListingById,
  getListingsBySellerId,
  createListing,
  updateListing,
  deleteListing
};
