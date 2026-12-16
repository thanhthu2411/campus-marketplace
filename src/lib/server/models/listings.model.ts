// This file contains database operations for marketplace listings.

import mongoDb from "#lib/server/db.js";
import { ObjectId } from "mongodb";
import type { Images, ListingCondition, ListingStatus } from "#lib/types/types.mts";

const legacyStatuses = new Map<string, ListingStatus>([
  ["available", "Available"],
  ["draft", "Pending"],
  ["sold", "Sold"],
]);

const legacyConditions = new Map<string, ListingCondition>([
  ["new", "New"],
  ["like-new", "Used: Like-new"],
  ["like new", "Used: Like-new"],
  ["good", "Used: Good"],
  ["fair", "Used: Fair"],
  ["poor", "Used: Poor"],
  ["broken/for parts", "Used: Broken/for parts"],
]);

// Return the current values even when a saved listing predates the new schemas.
function normalizeListing<T extends Record<string, unknown>>(listing: T) {
  const { status, condition } = listing;
  return {
    ...listing,
    ...(typeof status === "string" && {
      status: legacyStatuses.get(status) ?? status,
    }),
    ...(typeof condition === "string" && {
      condition: legacyConditions.get(condition) ?? condition,
    }),
  };
}

// get available listings
async function getAllListings({
  q,
  category,
  condition,
  minPrice,
  maxPrice,
  limit,
  sort,
}: {
  q?: string;
  category?: string;
  condition?: string;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
  sort?: string;
}) {
  const listingCollection = mongoDb.getDb().collection("listings");
  const match: Record<string, unknown> = {
    status: { $in: ["Available", "available"] },
  };

  if (category) {
    match.category = category;
  }

  if (condition) {
    const currentCondition = legacyConditions.get(condition) ?? condition;
    const matchingConditions = [currentCondition];
    for (const [legacyCondition, value] of legacyConditions) {
      if (value === currentCondition) matchingConditions.push(legacyCondition);
    }
    match.condition = { $in: matchingConditions };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    match.price = {
      ...(minPrice !== undefined && { $gte: minPrice }),
      ...(maxPrice !== undefined && { $lte: maxPrice }),
    };
  }

  if (q) {
    match.$or = [
      { name: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
    ];
  }

  let sortOrder: Record<string, 1 | -1> = { createdAt: -1 };
  if (sort === "oldest") {
    sortOrder = { createdAt: 1 };
  } else if (sort === "price_asc") {
    sortOrder = { price: 1, createdAt: -1 };
  } else if (sort === "price_desc") {
    sortOrder = { price: -1, createdAt: -1 };
  } else {
    sortOrder = { createdAt: -1 };
  }

  const pipeline: any[] = [
    {
      $match: match,
    },
    {
      $sort: sortOrder,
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
  const listings = await listingCollection.aggregate(pipeline).toArray();
  return listings.map(normalizeListing);
}

// Get one listing using its ID
async function getListingById(id: string) {
  const listingCollection = mongoDb.getDb().collection<{
    _id: string | ObjectId;
    sellerId: string | ObjectId;
    images?: Images;
  }>("listings");

  const listing = await listingCollection.findOne({
    _id: { $in: [id, new ObjectId(id)] },
  });

  return listing ? normalizeListing(listing) : null;
}

// Get all listings belonging to a seller, including available and sold
async function getListingsBySellerId(sellerId: string) {
  const listingCollection = mongoDb.getDb().collection("listings");

  const listings = await listingCollection
    .find({ sellerId })
    .sort({ createdAt: -1 })
    .toArray();
  return listings.map(normalizeListing);
}

async function createListing(listing: object) {
  const listingCollection = mongoDb.getDb().collection("listings");
  const result = await listingCollection.insertOne(listing);
  return result.insertedId;
}

async function updateListing(id: string | ObjectId, changes: object) {
  const listingCollection = mongoDb.getDb().collection<{
    _id: string | ObjectId;
    images?: Images;
    modifiedAt?: Date;
  }>("listings");

  const previous = await listingCollection.findOneAndUpdate(
    { _id: id },
    { $set: changes },
    { returnDocument: "before" },
  );
  return previous
    ? { listing: normalizeListing({ ...previous, ...changes }), previousImages: previous.images }
    : null;
}

const deleteListing = async (id: string, sellerId: string) => {
  const listingCollection = mongoDb.getDb().collection<{
    _id: string | ObjectId;
    sellerId: string | ObjectId;
    images?: Images;
  }>("listings");
  const sellerIds = ObjectId.isValid(sellerId)
    ? [sellerId, new ObjectId(sellerId)]
    : [sellerId];
  return listingCollection.findOneAndDelete({
    _id: { $in: [id, new ObjectId(id)] },
    sellerId: { $in: sellerIds },
  });
};

export default {
  getAllListings,
  getListingById,
  getListingsBySellerId,
  createListing,
  updateListing,
  deleteListing,
};
