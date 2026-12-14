import createListingSchema from "#lib/server/schemas/createListing.schema.ts";
import { LISTING_STATUSES } from "#lib/types/types.mts";

const updateListingSchema = {
  type: "object",
  additionalProperties: false,
  minProperties: 1,
  properties: {
    ...createListingSchema.properties,
    status: { type: "string", enum: LISTING_STATUSES },
  },
};

export default updateListingSchema;
