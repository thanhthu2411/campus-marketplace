import listingService from "#lib/server/services/listings.service.ts";
import type { RequestHandler } from "./$types";
import {error} from "@sveltejs/kit"


export const GET: RequestHandler = async({url}) => {
    const limit = Number(url.searchParams.get("limit") ?? 30);

    try {
        const listings = await listingService.getListings(limit)
        return Response.json(listings)
    } catch(err) {
        console.error(err)
        throw error(500, "Failed to get listings")
    }
}