import listingService from "#lib/server/services/listings.service.ts";
import type { RequestHandler } from "./$types";
import { error } from "@sveltejs/kit";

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
