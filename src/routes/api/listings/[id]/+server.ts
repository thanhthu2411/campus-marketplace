import listingService from "#lib/server/services/listings.service.ts";
import type { RequestHandler } from "./$types";
import { error } from "@sveltejs/kit";
import { ObjectId } from "mongodb";

export const GET: RequestHandler = async ({ params }) => {
  const { id } = params;

  // Validate the MongoDB listing ID
  if (!/^[0-9a-fA-F]{24}$/.test(id) || !ObjectId.isValid(id)) {
    throw error(400, "Invalid listing ID");
  }

  try {
    const listing = await listingService.getListingById(id);

    if (!listing) {
      throw error(404, "Listing not found");
    }

    return Response.json(listing);
  } catch (err) {
    if (err && typeof err === "object" && "status" in err) {
      throw err;
    }

    console.error(err);
    throw error(500, "Failed to get listing");
  }
};
