import listingService from "#lib/server/services/listings.service.ts";
import type { RequestHandler } from "./$types";
import { error, isHttpError } from "@sveltejs/kit";
import { ObjectId } from "mongodb";
import updateListingSchema from "#lib/server/schemas/updateListing.schema.ts";
import { readListingFields, readListingPhotos } from "#lib/server/listing-form.ts";
import { validate } from "#lib/utils.ts";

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

export const PUT: RequestHandler = async ({ params, request, locals }) => {
  // user must be signed in
  const user = locals.authSession?.user;
  if (!user) {
    return Response.json(
      { error: { code: "UNAUTHORIZED", message: "Sign in required" } },
      { status: 401 },
    );
  }

  // listing ID must be a valid MongoDB ID
  const { id } = params;
  if (!/^[0-9a-fA-F]{24}$/.test(id) || !ObjectId.isValid(id)) {
    return Response.json(
      { error: { code: "INVALID_ID", message: "Invalid listing ID." } },
      { status: 400 },
    );
  }

  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  let data;
  let imageEntries: FormDataEntryValue[] = [];
  try {
    if (contentType === "multipart/form-data") {
      const form = await request.formData();
      data = readListingFields(form);
      imageEntries = form.getAll("images");
    } else {
      data = await request.json();
    }
  } catch (err) {
    if (isHttpError(err, 413)) throw err;
    return Response.json(
      {
        error: {
          code: contentType === "multipart/form-data" ? "INVALID_FORM_DATA" : "INVALID_JSON",
          message: "Request body must contain valid JSON or multipart form data.",
        },
      },
      { status: 400 },
    );
  }

  // check the fields that were sent
  const result = validate(
    imageEntries.length ? { ...updateListingSchema, minProperties: 0 } : updateListingSchema,
    data,
  );
  if (!result.valid) {
    const message = result.errors
      .map((e) => `${e.instancePath || "body"} ${e.message}`)
      .join(", ");
    return Response.json(
      { error: { code: "INVALID_LISTING", message } },
      { status: 400 },
    );
  }

  try {
    // find the listing
    const listing = await listingService.getListingById(id);
    if (!listing) {
      return Response.json(
        { error: { code: "NOT_FOUND", message: "Listing not found." } },
        { status: 404 },
      );
    }

    // only the owner can update it
    if (String(listing.sellerId) !== user.id) {
      return Response.json(
        {
          error: {
            code: "FORBIDDEN",
            message: "You can only edit your own listings.",
          },
        },
        { status: 403 },
      );
    }

    // available listing needs all the publish fields
    const merged: Record<string, unknown> = { ...listing, ...data };
    if (merged.status === "Available") {
      const required = ["name", "price", "category", "condition"];
      const missing = required.filter(
        (field) => merged[field] === undefined || merged[field] === "",
      );
      if (missing.length > 0) {
        return Response.json(
          {
            error: {
              code: "INVALID_LISTING",
              message: `An available listing needs: ${missing.join(", ")}`,
            },
          },
          { status: 400 },
        );
      }
    }

    // save and return the updated listing
    const photos = await readListingPhotos(imageEntries);
    const updated = await listingService.updateListing(listing._id, data, photos);
    if (!updated) {
      return Response.json(
        { error: { code: "NOT_FOUND", message: "Listing not found." } },
        { status: 404 },
      );
    }
    return Response.json({ listing: updated });
  } catch (err) {
    if (isHttpError(err)) throw err;
    console.error(err);
    return Response.json(
      { error: { code: "SERVER_ERROR", message: "Failed to update listing." } },
      { status: 500 },
    );
  }
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
  const user = locals.authSession?.user;
  if (!user) {
    return Response.json(
      {
        error: { code: "UNAUTHORIZED", message: "Sign in required" },
      },
      {
        status: 401,
      },
    );
  }

  const { id } = params;
  if (!/^[0-9a-fA-F]{24}$/.test(id) || !ObjectId.isValid(id)) {
    return Response.json(
      { error: { code: "INVALID_ID", message: "Invalid listing ID." } },
      { status: 400 },
    );
  }

  try {
    const listing = await listingService.getListingById(id);
    if (!listing) {
      return Response.json(
        { error: { code: "NOT_FOUND", message: "Listing not found." } },
        { status: 404 },
      );
    }


    //check seller
    if(String(listing.sellerId) !== user.id) {
      return Response.json(
        {error: {
            code: "FORBIDDEN",
            message: "You can only delete your own listings.",
          }},
        {status: 403}
      )
    }

    const isDeleted = await listingService.deleteListing(id, user.id)
    if (!isDeleted) {
      return Response.json(
        { error: { code: "NOT_FOUND", message: "Listing not found." } },
        { status: 404 },
      );
    }

    return new Response(null, { status: 204 });

  } catch (err) {
    console.error(err);
    return Response.json(
      {
        error: { code: "SERVER_ERROR", message: "Failed to delete listing" },
      },
      { status: 500 },
    );
  }
};
