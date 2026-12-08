import listingService from "#lib/server/services/listings.service.ts";
import createListingSchema from "#lib/server/schemas/createListing.schema.ts";
import { validate } from "#lib/server/utils.ts";
import type { RequestHandler } from "./$types";
import {error} from "@sveltejs/kit"
import { ObjectId } from "mongodb";

export const GET: RequestHandler = async ({ url }) => {
  const limitParam = url.searchParams.get("limit");
  const limit = limitParam === null ? undefined : Number(limitParam);

  if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
    throw error(400, "limit must be a positive integer");
  }

  try {
    const listings = await listingService.getListings({ limit });
    return Response.json(listings);
  } catch (err) {
    console.error(err);
    throw error(500, "Failed to get listings");
  }
};

}

export const POST: RequestHandler = async ({ request }) => {
    //  get the seller from the logged-in user when auth (P2-04) is done
    const sellerId = new ObjectId("507f1f77bcf86cd799439011");

    let data;
    try {
        data = await request.json();
    } catch {
        return Response.json(
            { error: { code: "INVALID_JSON", message: "Request body must be JSON." } },
            { status: 400 }
        );
    }

    // remove this when the form only sends fields in openapi.yaml
    const allowedFields = ["name", "description", "price", "category", "condition", "imageUrls", "status"];
    const listingData: Record<string, unknown> = {};
    for (const field of allowedFields) {
        if (data && data[field] !== undefined) {
            listingData[field] = data[field];
        }
    }

    const result = validate(createListingSchema, listingData);
    if (!result.valid) {
        const message = result.errors
            .filter((e) => e.keyword !== "if")
            .map((e) => `${e.instancePath || "body"} ${e.message}`)
            .join(", ");
        return Response.json(
            { error: { code: "INVALID_LISTING", message } },
            { status: 400 }
        );
    }

    try {
        const listing = await listingService.createListing(sellerId, listingData);
        return Response.json(
            { listing },
            { status: 201, headers: { Location: `/api/listings/${listing.id}` } }
        );
    } catch (err) {
        console.error(err);
        return Response.json(
            { error: { code: "SERVER_ERROR", message: "Failed to create listing." } },
            { status: 500 }
        );
    }
}
