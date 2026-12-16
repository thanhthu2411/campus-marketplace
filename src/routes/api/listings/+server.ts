import listingService from "#lib/server/services/listings.service.ts";
import createListingSchema from "#lib/server/schemas/createListing.schema.ts";
import { readListingFields, readListingPhotos } from "#lib/server/listing-form.ts";
import { validate } from "#lib/utils.ts";
import type { RequestHandler } from "./$types";
import { error, isHttpError } from "@sveltejs/kit";

export const GET: RequestHandler = async ({ url }) => {
  const q = url.searchParams.get("q")?.trim() || undefined;
  const category = url.searchParams.get("category") || undefined;
  const condition = url.searchParams.get("condition") || undefined;
  const minPriceParam = url.searchParams.get("minPrice");
  const maxPriceParam = url.searchParams.get("maxPrice");
  const limitParam = url.searchParams.get("limit");
  const sortParam = url.searchParams.get("sort");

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

  let sort = "newest";
  if (sortParam !== null && sortParam !== "") {
    if (
      sortParam === "newest" ||
      sortParam === "oldest" ||
      sortParam === "price_asc" ||
      sortParam === "price_desc"
    ) {
      sort = sortParam;
    } else {
      throw error(
        400,
        "sort must be one of: newest, oldest, price_asc, price_desc",
      );
    }
  }

  const filters = {
    q,
    category,
    condition,
    minPrice,
    maxPrice,
    limit,
    sort,
  };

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
  let form: FormData;
  try {
    form = await request.formData();
  } catch (err) {
    if (isHttpError(err, 413)) throw err;
    return Response.json(
      {
        error: {
          code: "INVALID_FORM_DATA",
          message: "Request body must contain valid form data.",
        },
      },
      { status: 400 },
    );
  }

  const listingData = readListingFields(form);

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
    const photos = await readListingPhotos(form.getAll("images"));
    const listing = await listingService.createListing(sellerId, listingData, photos);
    return Response.json(
      { listing },
      { status: 201, headers: { Location: `/api/listings/${listing.id}` } },
    );
  } catch (err) {
    if (isHttpError(err)) throw err;
    console.error(err);
    return Response.json(
      { error: { code: "SERVER_ERROR", message: "Failed to create listing." } },
      { status: 500 },
    );
  }
};
