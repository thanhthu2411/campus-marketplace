import createListingSchema from "#lib/server/schemas/createListing.schema.ts";

const updateListingSchema = {
  type: "object",
  additionalProperties: false,
  minProperties: 1,
  properties: {
    ...createListingSchema.properties,
    status: { type: "string", enum: ["draft", "available", "sold"] },
  },
};

export default updateListingSchema;