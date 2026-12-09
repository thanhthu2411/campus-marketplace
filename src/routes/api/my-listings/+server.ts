import listingService from "#lib/server/services/listings.service.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ locals }) => {
  const user = locals.authSession?.user;

  // Only signed-in users can view their listings
  if (!user) {
    return Response.json(
      {
        error: {
          code: "UNAUTHORIZED",
          message: "Sign in required",
        },
      },
      { status: 401 },
    );
  }

  try {
    // Get listings belonging to the signed-in user
    const listings = await listingService.getListingsBySellerId(user.id);

    return Response.json(listings);
  } catch (err) {
    console.error(err);

    return Response.json(
      {
        error: {
          code: "SERVER_ERROR",
          message: "Failed to get your listings.",
        },
      },
      { status: 500 },
    );
  }
};
