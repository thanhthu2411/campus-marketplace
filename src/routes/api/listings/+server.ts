import listingService from "#lib/server/services/listings.service.ts";
import createListingSchema from "#lib/server/schemas/createListing.schema.ts";
import { validate } from "#lib/utils.ts";
import type { RequestHandler } from "./$types";
import { error } from "@sveltejs/kit";

export const GET: RequestHandler = async ({ url }) => {
  const q = url.searchParams.get("q")?.trim() || undefined;
  const category = url.searchParams.get("category") || undefined;
  const condition = url.searchParams.get("condition") || undefined;
  const minPriceParam = url.searchParams.get("minPrice");
  const maxPriceParam = url.searchParams.get("maxPrice");
  const limitParam = url.searchParams.get("limit");

  const minPrice = minPriceParam === null ? undefined : Number(minPriceParam);
  const maxPrice = maxPriceParam === null ? undefined : Number(maxPriceParam);
  const limit = limitParam === null ? undefined : Number(limitParam);

  // validate price params
  if (
    (minPrice !== undefined && (!Number.isFinite(minPrice) || minPrice < 0)) ||
    (maxPrice !== undefined && (!Number.isFinite(maxPrice) || maxPrice < 0))
  ) {
    throw error(400, "minPrice and maxPrice must be non-negative numbers");
  }

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw error(400, "minPrice cannot be greater than maxPrice");
  }

  if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
    throw error(400, "limit must be a positive integer");
  }

  const filters = {
    q,
    category,
    condition,
    minPrice,
    maxPrice,
    limit
  }

  try {
    const listings = await listingService.getListings(filters);
    return Response.json(listings);
  } catch (err) {
    console.error(err);
    throw error(500, "Failed to get listings");
  }
};

export const POST: RequestHandler = async ({ request, locals }) => {
  const user = locals.authSession?.user;

  if (!user) {
    return Response.json(
      {
        error: { code: "UNAUTHORIZED", message: "Sign in required" },
      },
      { status: 401 },
    );
  }
  const sellerId = user.id;
  console.log(user);
  let data;
  try {
    data = await request.json();
  } catch {
    return Response.json(
      {
        error: { code: "INVALID_JSON", message: "Request body must be JSON." },
      },
      { status: 400 },
    );
  }

  // remove this when the form only sends fields in openapi.yaml
  const allowedFields = [
    "name",
    "description",
    "price",
    "category",
    "condition",
    "imageUrls",
    "status",
  ];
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
      { status: 400 },
    );
  }

  try {
    const listing = await listingService.createListing(sellerId, listingData);
    return Response.json(
      { listing },
      { status: 201, headers: { Location: `/api/listings/${listing.id}` } },
    );
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: { code: "SERVER_ERROR", message: "Failed to create listing." } },
      { status: 500 },
    );
  }
};
